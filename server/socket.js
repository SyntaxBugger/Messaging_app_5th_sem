/**
 * PingSpace - Real-Time Socket.IO Matchmaking, Anti-Spam & Messaging Service
 * Backed by Redis (with seamless in-memory fallback via config/redis.js)
 */

const {
  isRedisConnected,
  incrWithTTL,
  setWithTTL,
  existsKey,
  getTTL,
  hsetKey,
  hgetKey,
  hgetallKey,
  hdelKey
} = require('./config/redis');

const QUEUE_KEY = 'pingspace:queue';
const ROOMS_KEY = 'pingspace:rooms';
const SOCKET_ROOM_KEY = 'pingspace:socket_room';

const ALLOWED_REACTIONS = new Set(['👍', '❤️', '😂', '🔥', '😮']);

// Rate limit thresholds
const MSG_LIMIT_COUNT = 8;
const MSG_LIMIT_WINDOW_SEC = 5;
const MATCH_LIMIT_COUNT = 6;
const MATCH_LIMIT_WINDOW_SEC = 30;
const REPORT_BLOCK_TTL_SEC = 15 * 60; // 15 minutes pair block
const REPORT_STRIKE_WINDOW_SEC = 60 * 60; // 1 hour window
const REPORT_COOLDOWN_TTL_SEC = 10 * 60; // 10 minutes matchmaking cooldown after 3+ reports

function setupSocketIO(io) {
  const safeParse = (raw) => {
    if (!raw) return null;
    if (typeof raw === 'object') return raw;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  };

  const broadcastOnlineCount = async () => {
    try {
      const sockets = await io.fetchSockets();
      io.emit('live_users_count', sockets.length);
    } catch {
      io.emit('live_users_count', io.engine.clientsCount);
    }
  };

  const isSocketAlive = async (socketId) => {
    if (io.sockets.sockets.get(socketId)) return true;
    if (isRedisConnected()) {
      try {
        const remote = await io.in(socketId).fetchSockets();
        return remote.length > 0;
      } catch {
        return false;
      }
    }
    return false;
  };

  const removeFromQueue = async (socketId) => {
    await hdelKey(QUEUE_KEY, socketId);
  };

  const cleanupRoom = async (roomId, leavingSocketId) => {
    if (!roomId) return;
    const rawRoom = await hgetKey(ROOMS_KEY, roomId);
    const room = safeParse(rawRoom);
    if (!room) {
      await hdelKey(SOCKET_ROOM_KEY, leavingSocketId);
      return;
    }

    await Promise.all(
      (room.sockets || []).map(async (sId) => {
        await hdelKey(SOCKET_ROOM_KEY, sId);
        if (sId !== leavingSocketId) {
          io.to(sId).emit('partner_disconnected');
        }
      })
    );

    await hdelKey(ROOMS_KEY, roomId);
  };

  const computeSharedInterests = (interestsA, interestsB) => {
    const a = Array.isArray(interestsA) ? interestsA : [];
    const b = Array.isArray(interestsB) ? interestsB : [];
    const setB = new Set(b.map((t) => String(t).toLowerCase()));
    return a.filter((tag) => setB.has(String(tag).toLowerCase()));
  };

  io.on('connection', (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);
    broadcastOnlineCount();

    /**
     * Client requests to find a match (interest-weighted + report-block aware + rate-limited)
     * data: { user: { id, displayName, username, interests, avatarInitials, avatarColor } }
     */
    socket.on('find_match', async (data) => {
      try {
        const currentUser = data?.user || {
          id: socket.id,
          displayName: 'Anonymous',
          interests: ['Gaming', 'Music'],
          avatarInitials: 'AN',
          avatarColor: '#7566F5'
        };
        const strictMatch = Boolean(data?.strictMatch);

        const userKeyId = currentUser.id || socket.id;

        // 1. Check temporary moderation cooldown
        const cooldownKey = `pingspace:cooldown:${userKeyId}`;
        if (await existsKey(cooldownKey)) {
          const ttl = await getTTL(cooldownKey);
          socket.emit('match_blocked', {
            message: `Matching temporarily paused due to multiple reports. Try again in ${Math.max(1, Math.ceil(ttl / 60))}m.`,
            retryAfter: ttl
          });
          return;
        }

        // 2. Check search / skip rate limit
        const matchRl = await incrWithTTL(`pingspace:rl:match:${socket.id}`, MATCH_LIMIT_WINDOW_SEC);
        if (matchRl.count > MATCH_LIMIT_COUNT) {
          socket.emit('rate_limited', {
            type: 'match',
            message: `Too many match searches. Please wait ${matchRl.ttlRemaining}s before trying again.`,
            retryAfter: matchRl.ttlRemaining
          });
          return;
        }

        // 3. Clean up previous room & any stale queue entry
        const existingRoomId = await hgetKey(SOCKET_ROOM_KEY, socket.id);
        if (existingRoomId) {
          await cleanupRoom(existingRoomId, socket.id);
        }
        await removeFromQueue(socket.id);

        // 4. Inspect waiting queue and score candidates by shared interests
        const allQueued = await hgetallKey(QUEUE_KEY);
        const candidates = [];

        for (const [candidateSocketId, rawCandidate] of Object.entries(allQueued)) {
          if (candidateSocketId === socket.id) continue;
          const candidate = safeParse(rawCandidate);
          if (!candidate || !candidate.user) {
            await removeFromQueue(candidateSocketId);
            continue;
          }

          const alive = await isSocketAlive(candidateSocketId);
          if (!alive) {
            await removeFromQueue(candidateSocketId);
            continue;
          }

          // Skip if either party recently reported the other
          const candUserId = candidate.user.id || candidateSocketId;
          const isBlocked =
            (await existsKey(`pingspace:block:${userKeyId}:${candUserId}`)) ||
            (await existsKey(`pingspace:block:${candUserId}:${userKeyId}`));
          if (isBlocked) continue;

          const shared = computeSharedInterests(currentUser.interests, candidate.user.interests);

          // Enforce strict matching if either user requires at least 1 shared interest
          if ((strictMatch || candidate.strictMatch) && shared.length === 0) {
            continue;
          }

          // Weighted score:
          // - +10 per overlapping topic
          // - +5 bonus if candidate shares the incoming user's primary (1st) interest
          // - +1 per 3s waiting (capped at +10) to prevent queue starvation
          const primaryTag = Array.isArray(currentUser.interests) && currentUser.interests[0]
            ? String(currentUser.interests[0]).toLowerCase()
            : null;
          const sharesPrimary = primaryTag
            ? shared.some((tag) => String(tag).toLowerCase() === primaryTag)
            : false;
          const waitSeconds = Math.max(0, Math.floor((Date.now() - (candidate.joinedAt || Date.now())) / 1000));
          const waitBonus = Math.min(10, Math.floor(waitSeconds / 3));
          const weightedScore = shared.length * 10 + (sharesPrimary ? 5 : 0) + waitBonus;

          candidates.push({
            ...candidate,
            shared,
            score: weightedScore
          });
        }

        // Sort highest weighted compatibility score first, then longest wait time
        candidates.sort((a, b) => {
          if (b.score !== a.score) return b.score - a.score;
          return (a.joinedAt || 0) - (b.joinedAt || 0);
        });

        let matchedCandidate = null;
        for (const candidate of candidates) {
          // Atomic claim via HDEL so concurrent callers cannot grab the same partner
          const claimed = await hdelKey(QUEUE_KEY, candidate.socketId);
          if (claimed === 1) {
            matchedCandidate = candidate;
            break;
          }
        }

        if (matchedCandidate) {
          const roomId = `room_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

          socket.join(roomId);
          io.in(matchedCandidate.socketId).socketsJoin(roomId);

          await hsetKey(ROOMS_KEY, roomId, {
            sockets: [socket.id, matchedCandidate.socketId],
            users: [currentUser, matchedCandidate.user],
            createdAt: Date.now()
          });

          await hsetKey(SOCKET_ROOM_KEY, socket.id, roomId);
          await hsetKey(SOCKET_ROOM_KEY, matchedCandidate.socketId, roomId);

          const currentInterests = Array.isArray(currentUser.interests) ? currentUser.interests : [];
          const finalShared =
            matchedCandidate.shared.length > 0
              ? matchedCandidate.shared
              : [currentInterests[0] || 'General'];

          console.log(
            `[Socket] Match paired (${matchedCandidate.shared.length} shared tags): ${socket.id} (${currentUser.displayName}) <-> ${matchedCandidate.socketId} (${matchedCandidate.user.displayName}) in ${roomId}`
          );

          socket.emit('match_found', {
            roomId,
            partner: {
              ...matchedCandidate.user,
              sharedInterests: finalShared
            },
            isLive: true
          });

          io.to(matchedCandidate.socketId).emit('match_found', {
            roomId,
            partner: {
              ...currentUser,
              sharedInterests: finalShared
            },
            isLive: true
          });
        } else {
          await hsetKey(QUEUE_KEY, socket.id, {
            socketId: socket.id,
            user: currentUser,
            strictMatch,
            joinedAt: Date.now()
          });
          const updatedQueue = await hgetallKey(QUEUE_KEY);
          const queueSize = Object.keys(updatedQueue).length;
          console.log(`[Socket] User queued for match: ${socket.id} (Queue length: ${queueSize})`);
          socket.emit('match_searching', { queueSize });
        }
      } catch (err) {
        console.error('[Socket] find_match error:', err);
      }
    });

    /**
     * Cancel match search
     */
    socket.on('cancel_search', async () => {
      await removeFromQueue(socket.id);
      console.log(`[Socket] User cancelled search: ${socket.id}`);
      socket.emit('search_cancelled');
    });

    /**
     * Send message to room partner (flood rate-limited)
     * data: { id, roomId, text, timestamp }
     */
    socket.on('send_message', async (data) => {
      try {
        const { id, roomId, text, timestamp } = data || {};
        if (!roomId || !text || !String(text).trim()) return;

        const msgRl = await incrWithTTL(`pingspace:rl:msg:${socket.id}`, MSG_LIMIT_WINDOW_SEC);
        if (msgRl.count > MSG_LIMIT_COUNT) {
          socket.emit('rate_limited', {
            type: 'message',
            message: `Slow down! You can send more messages in ${msgRl.ttlRemaining}s.`,
            retryAfter: msgRl.ttlRemaining
          });
          return;
        }

        const cleanText = String(text).slice(0, 500);
        socket.to(roomId).emit('receive_message', {
          id: id || Date.now(),
          sender: 'partner',
          text: cleanText,
          timestamp: timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
      } catch (err) {
        console.error('[Socket] send_message error:', err);
      }
    });

    /**
     * Toggle an emoji reaction on a message in real time
     * data: { roomId, messageId, emoji }
     */
    socket.on('send_reaction', async (data) => {
      try {
        const { roomId, messageId, emoji } = data || {};
        if (!roomId || !messageId || !ALLOWED_REACTIONS.has(emoji)) return;

        const msgRl = await incrWithTTL(`pingspace:rl:msg:${socket.id}`, MSG_LIMIT_WINDOW_SEC);
        if (msgRl.count > MSG_LIMIT_COUNT) {
          socket.emit('rate_limited', {
            type: 'reaction',
            message: `Slow down! Please wait ${msgRl.ttlRemaining}s.`,
            retryAfter: msgRl.ttlRemaining
          });
          return;
        }

        socket.to(roomId).emit('receive_reaction', {
          messageId,
          emoji
        });
      } catch (err) {
        console.error('[Socket] send_reaction error:', err);
      }
    });

    /**
     * Report current match partner (records blocklist + strike counter with Redis TTL)
     * data: { roomId }
     */
    socket.on('report_user', async (data) => {
      try {
        const roomId = data?.roomId || (await hgetKey(SOCKET_ROOM_KEY, socket.id));
        if (!roomId) return;

        const room = safeParse(await hgetKey(ROOMS_KEY, roomId));
        if (!room || !Array.isArray(room.sockets) || !Array.isArray(room.users)) return;

        const reporterIndex = room.sockets.indexOf(socket.id);
        if (reporterIndex === -1) return;

        const targetIndex = reporterIndex === 0 ? 1 : 0;
        const reporterUser = room.users[reporterIndex];
        const targetUser = room.users[targetIndex];
        const targetSocketId = room.sockets[targetIndex];

        const reporterId = reporterUser?.id || socket.id;
        const targetId = targetUser?.id || targetSocketId;

        if (reporterId && targetId && reporterId !== targetId) {
          await setWithTTL(`pingspace:block:${reporterId}:${targetId}`, '1', REPORT_BLOCK_TTL_SEC);
        }

        if (targetId) {
          const strikes = await incrWithTTL(`pingspace:reports:${targetId}`, REPORT_STRIKE_WINDOW_SEC);
          if (strikes.count >= 3) {
            await setWithTTL(`pingspace:cooldown:${targetId}`, '1', REPORT_COOLDOWN_TTL_SEC);
            console.warn(`[Moderation] Applied temporary cooldown to user ${targetId} (${strikes.count} reports).`);
          }
        }
      } catch (err) {
        console.error('[Socket] report_user error:', err);
      }
    });

    /**
     * Live typing indicators
     */
    socket.on('typing_start', (data) => {
      const { roomId } = data || {};
      if (roomId) {
        socket.to(roomId).emit('partner_typing_start');
      }
    });

    socket.on('typing_stop', (data) => {
      const { roomId } = data || {};
      if (roomId) {
        socket.to(roomId).emit('partner_typing_stop');
      }
    });

    /**
     * Leave or disconnect active chat room
     */
    socket.on('leave_chat', async (data) => {
      const roomId = data?.roomId || (await hgetKey(SOCKET_ROOM_KEY, socket.id));
      if (roomId) {
        socket.leave(roomId);
        await cleanupRoom(roomId, socket.id);
      }
    });

    /**
     * On socket disconnect
     */
    socket.on('disconnect', async () => {
      console.log(`[Socket] Client disconnected: ${socket.id}`);
      await removeFromQueue(socket.id);

      const roomId = await hgetKey(SOCKET_ROOM_KEY, socket.id);
      if (roomId) {
        await cleanupRoom(roomId, socket.id);
      }

      broadcastOnlineCount();
    });
  });
}

module.exports = setupSocketIO;
