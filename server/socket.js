/**
 * PingSpace - Real-Time Socket.io Matchmaking & Messaging Service
 */

function setupSocketIO(io) {
  // In-memory queue of users looking for a match: [{ socketId, user }]
  let waitingQueue = [];

  // Map of active rooms: roomId -> { sockets: [socketId1, socketId2], users: [user1, user2] }
  const activeRooms = new Map();

  // Map of socket ID to room ID: socketId -> roomId
  const socketToRoom = new Map();

  // Helper to remove a socket from waiting queue
  const removeFromQueue = (socketId) => {
    waitingQueue = waitingQueue.filter((item) => item.socketId !== socketId);
  };

  // Helper to clean up room
  const cleanupRoom = (roomId, leavingSocketId) => {
    const room = activeRooms.get(roomId);
    if (!room) return;

    room.sockets.forEach((sId) => {
      socketToRoom.delete(sId);
      if (sId !== leavingSocketId) {
        io.to(sId).emit('partner_disconnected');
      }
    });

    activeRooms.delete(roomId);
  };

  io.on('connection', (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);

    // Emit live user count
    io.emit('live_users_count', io.engine.clientsCount);

    /**
     * Client requests to find a match
     * data: { user: { id, displayName, username, interests, avatarInitials, avatarColor } }
     */
    socket.on('find_match', (data) => {
      const currentUser = data?.user || {
        id: socket.id,
        displayName: 'Anonymous',
        interests: ['Gaming', 'Music'],
        avatarInitials: 'AN',
        avatarColor: '#7566F5'
      };

      // Clean up previous room if any
      const existingRoomId = socketToRoom.get(socket.id);
      if (existingRoomId) {
        cleanupRoom(existingRoomId, socket.id);
      }

      // Ensure user is not already queued
      removeFromQueue(socket.id);

      // Find compatible candidate in waiting queue (different socket)
      const candidateIndex = waitingQueue.findIndex(
        (candidate) => candidate.socketId !== socket.id
      );

      if (candidateIndex !== -1) {
        // Match found!
        const matchedCandidate = waitingQueue.splice(candidateIndex, 1)[0];
        const partnerSocket = io.sockets.sockets.get(matchedCandidate.socketId);

        if (!partnerSocket) {
          // Candidate disconnected, re-add current user to queue
          waitingQueue.push({ socketId: socket.id, user: currentUser });
          socket.emit('match_searching', { queueSize: waitingQueue.length });
          return;
        }

        // Create unique room ID
        const roomId = `room_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

        // Join both sockets to the room
        socket.join(roomId);
        partnerSocket.join(roomId);

        // Store active room mapping
        activeRooms.set(roomId, {
          sockets: [socket.id, partnerSocket.id],
          users: [currentUser, matchedCandidate.user]
        });

        socketToRoom.set(socket.id, roomId);
        socketToRoom.set(partnerSocket.id, roomId);

        // Compute shared interests
        const currentInterests = Array.isArray(currentUser.interests) ? currentUser.interests : [];
        const candidateInterests = Array.isArray(matchedCandidate.user.interests) ? matchedCandidate.user.interests : [];
        const shared = currentInterests.filter((tag) => candidateInterests.includes(tag));
        const finalShared = shared.length > 0 ? shared : [currentInterests[0] || 'General'];

        console.log(`[Socket] Match paired: ${socket.id} (${currentUser.displayName}) <-> ${partnerSocket.id} (${matchedCandidate.user.displayName}) in ${roomId}`);

        // Notify socket
        socket.emit('match_found', {
          roomId,
          partner: {
            ...matchedCandidate.user,
            sharedInterests: finalShared
          },
          isLive: true
        });

        // Notify partner
        partnerSocket.emit('match_found', {
          roomId,
          partner: {
            ...currentUser,
            sharedInterests: finalShared
          },
          isLive: true
        });
      } else {
        // No match found yet, place in waiting queue
        waitingQueue.push({ socketId: socket.id, user: currentUser });
        console.log(`[Socket] User queued for match: ${socket.id} (Queue length: ${waitingQueue.length})`);
        socket.emit('match_searching', { queueSize: waitingQueue.length });
      }
    });

    /**
     * Cancel match search
     */
    socket.on('cancel_search', () => {
      removeFromQueue(socket.id);
      console.log(`[Socket] User cancelled search: ${socket.id}`);
      socket.emit('search_cancelled');
    });

    /**
     * Send message to room partner
     * data: { roomId, text, timestamp }
     */
    socket.on('send_message', (data) => {
      const { roomId, text, timestamp } = data;
      if (!roomId || !text) return;

      // Broadcast to partner in the room
      socket.to(roomId).emit('receive_message', {
        id: Date.now(),
        sender: 'partner',
        text,
        timestamp: timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    });

    /**
     * Live typing indicators
     */
    socket.on('typing_start', (data) => {
      const { roomId } = data;
      if (roomId) {
        socket.to(roomId).emit('partner_typing_start');
      }
    });

    socket.on('typing_stop', (data) => {
      const { roomId } = data;
      if (roomId) {
        socket.to(roomId).emit('partner_typing_stop');
      }
    });

    /**
     * Leave or disconnect active chat room
     */
    socket.on('leave_chat', (data) => {
      const roomId = data?.roomId || socketToRoom.get(socket.id);
      if (roomId) {
        socket.leave(roomId);
        cleanupRoom(roomId, socket.id);
      }
    });

    /**
     * On socket disconnect
     */
    socket.on('disconnect', () => {
      console.log(`[Socket] Client disconnected: ${socket.id}`);
      removeFromQueue(socket.id);

      const roomId = socketToRoom.get(socket.id);
      if (roomId) {
        cleanupRoom(roomId, socket.id);
      }

      io.emit('live_users_count', io.engine.clientsCount);
    });
  });
}

module.exports = setupSocketIO;
