import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  MessageSquare,
  Menu,
  ChevronDown,
  Volume2,
  VolumeX,
  Trash2,
  LogOut,
  User
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLocalChats } from '../hooks/useLocalChats';
import { socket } from '../services/socket';
import Sidebar, { AVAILABLE_INTERESTS } from '../components/chat/Sidebar';
import MessageList from '../components/chat/MessageList';
import MessageInput from '../components/chat/MessageInput';
import ReportModal from '../components/chat/ReportModal';
import ProfileModal from '../components/chat/ProfileModal';

// Rich predefined database of simulated personas for standalone companion matching
const SAMPLE_PROFILES = [
  {
    id: 'p_sarah',
    displayName: 'Sarah Miller',
    bio: 'Film student & music producer 🎧',
    interests: ['Music', 'Movies', 'Gaming', 'Art'],
    avatarInitials: 'SM',
    avatarColor: '#10B981',
    conversationHistory: [
      "Hey there! Saw we both share some great topics. What are you up to today?",
      "Synthwave and lofi beats are usually my daily jam while studying. How about you?",
      "That's super cool! Have you watched any great movies or shows lately?",
      "Haha I totally get that! Always nice discovering someone with similar tastes here."
    ],
    keywordReplies: {
      'game': "I'm obsessed with Zelda and indie roguelikes right now! What games do you play?",
      'music': "Mostly synthwave, neo-soul, and game soundtracks. Any artist you love?",
      'movie': "Interstellar and Everything Everywhere All At Once are easily top tier for me! 🍿",
      'code': "I do some creative coding for visual synthesizers in JavaScript and GLSL! 💻",
      'hi': "Hey hey! How's your week going so far? 😄",
      'where': "Chatting from Bangalore, Karnataka! Where in the world are you from?"
    }
  },
  {
    id: 'p_kai',
    displayName: 'Kai Tanaka',
    bio: 'Competitive gamer & tech hobbyist 🎮',
    interests: ['Gaming', 'Technology', 'Anime', 'Coding'],
    avatarInitials: 'KT',
    avatarColor: '#7566F5',
    conversationHistory: [
      "Yo! Ready for a quick chat? Always looking for tech & anime fans.",
      "Just finished rebuilding my mechanical keyboard. Typing feels like heaven right now lol.",
      "Are you watching this anime season? Jujutsu Kaisen and Frieren blew me away.",
      "Nice! Good connections make random chat platforms actually worthwhile."
    ],
    keywordReplies: {
      'game': "Maining tactical shooters and rhythm games! What platform do you game on? PC or console?",
      'anime': "Frieren is a masterpiece of pacing. What anime is your all-time favorite?",
      'code': "Building a Discord bot in Node.js and a mini portfolio in vanilla CSS. ⚡",
      'hi': "What's up! Glad we matched. What interests brought you here today?",
      'where': "Logging in from Tokyo timezone! The internet brings everyone together."
    }
  },
  {
    id: 'p_maya',
    displayName: 'Maya Chen',
    bio: 'CS student & coffee addict ☕',
    interests: ['Technology', 'Coding', 'Books', 'Fitness'],
    avatarInitials: 'MC',
    avatarColor: '#3B82F6',
    conversationHistory: [
      "Hello! Great to connect with you. How's your day treating you?",
      "Currently debugging a tricky algorithm problem while sipping cold brew.",
      "Do you prefer working late at night or early in the morning?",
      "Finding people who understand the developer struggle is always refreshing haha!"
    ],
    keywordReplies: {
      'code': "Vanilla JavaScript and Python are my go-tos! Are you studying software engineering as well?",
      'coffee': "Can't function without at least two cups of espresso every morning ☕",
      'book': "Currently reading 'Atomic Habits' and some classic sci-fi. Love a good book recommendation!",
      'hi': "Hi there! What are you working on or enjoying today?",
      'gym': "Lifting weights after sitting in front of code for 8 hours is mandatory for sanity! 💪"
    }
  },
  {
    id: 'p_leo',
    displayName: 'Leo Santos',
    bio: 'Street photographer & traveler 📷',
    interests: ['Photography', 'Travel', 'Art', 'Music'],
    avatarInitials: 'LS',
    avatarColor: '#EC4899',
    conversationHistory: [
      "Hey stranger! Love meeting people with creative hobbies.",
      "Was just editing some golden hour shots from my weekend walk around the city.",
      "What is your dream travel destination if money was no object?",
      "Always great talking to fellow explorers! Time flies fast in good conversation."
    ],
    keywordReplies: {
      'travel': "I'd love to backpack across Iceland and Kyoto. What places are on your bucket list?",
      'photo': "Shooting on a 35mm prime lens! Love catching candid moments on city streets. 📷",
      'music': "Acoustic folk and ambient indie help me edit photos with good energy.",
      'hi': "Hey! How's your day going so far? Excited we got paired up."
    }
  },
  {
    id: 'p_zara',
    displayName: 'Zara Khan',
    bio: 'Sports fanatic & football enthusiast ⚽',
    interests: ['Sports', 'Fitness', 'Movies', 'Gaming'],
    avatarInitials: 'ZK',
    avatarColor: '#F59E0B',
    conversationHistory: [
      "Hey! Awesome to meet someone who likes being active and chatting.",
      "Did you catch the match last night? The final ten minutes were pure adrenaline!",
      "Are you into playing any outdoor sports or mostly following tournaments?",
      "Keep that great energy! Loving the vibe in this room."
    ],
    keywordReplies: {
      'sport': "Football and badminton are my favorites! Do you play or follow any teams?",
      'fitness': "Morning runs and high-intensity interval training keep me energized! 🔥",
      'movie': "Sports documentaries and psychological thrillers are my favorite genres.",
      'hi': "Hey there! Ready to kick off a fun conversation? 😄"
    }
  },
  {
    id: 'p_oliver',
    displayName: 'Oliver Vance',
    bio: 'Sci-fi reader & synth enthusiast 📚',
    interests: ['Books', 'Music', 'Technology', 'Movies'],
    avatarInitials: 'OV',
    avatarColor: '#8B5CF6',
    conversationHistory: [
      "Greetings! Always exciting to see what the random matching algorithm brings.",
      "I'm in the middle of a phenomenal cyberpunk novel right now.",
      "Do you listen to instrumental music when you study or read?",
      "It is always a pleasure finding thoughtful conversationalists here."
    ],
    keywordReplies: {
      'book': "Dune and Neuromancer are staples on my shelf! What books have you enjoyed?",
      'tech': "The speed at which AI and web standards are evolving is genuinely fascinating.",
      'music': "Ambient synth and modern classical piano are on repeat in my headphones.",
      'hi': "Hello! Wonderful to connect. What brings you to PingSpace today?"
    }
  }
];

export const Chat = () => {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Custom hook for isolated localStorage chats
  const {
    messages,
    addMessage,
    clearMessages,
    toggleReaction,
    selectedInterests,
    saveInterests
  } = useLocalChats(user?.id, user?.interests);

  // Application State
  const [connectionState, setConnectionState] = useState('ready');
  const [currentMatch, setCurrentMatch] = useState(null);
  const [isLiveMatch, setIsLiveMatch] = useState(false);
  const [roomId, setRoomId] = useState(null);
  const [isPartnerTyping, setIsPartnerTyping] = useState(false);
  const [searchStatusText, setSearchStatusText] = useState('Scanning active rooms for matching topics...');
  const [showDisconnectedBanner, setShowDisconnectedBanner] = useState(false);
  const [liveUsersCount, setLiveUsersCount] = useState(1);
  const [strictMatch, setStrictMatch] = useState(false);

  // Synchronized state references to prevent stale closures
  const connectionStateRef = useRef('ready');
  const currentMatchRef = useRef(null);
  const isLiveMatchRef = useRef(false);
  const roomIdRef = useRef(null);
  const replyIndexRef = useRef(0);
  const hasAutoStartedRef = useRef(false);

  const updateConnectionState = (newState) => {
    connectionStateRef.current = newState;
    setConnectionState(newState);
  };

  // UI toggles
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [toast, setToast] = useState(null);

  // Chat Duration Timer
  const [chatTimerDisplay, setChatTimerDisplay] = useState('00:00');
  const timerIntervalRef = useRef(null);
  const chatDurationSecondsRef = useRef(0);

  // Timers references
  const pendingReplyTimerRef = useRef(null);
  const searchTimerRef = useRef(null);
  const stepTimerRef = useRef(null);
  const fallbackSearchTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const dropdownRef = useRef(null);

  // Toast feedback helper
  const showToast = (message, type = 'info') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  const clearAllTimers = () => {
    if (pendingReplyTimerRef.current) {
      clearTimeout(pendingReplyTimerRef.current);
      pendingReplyTimerRef.current = null;
    }
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
    if (stepTimerRef.current) {
      clearTimeout(stepTimerRef.current);
      stepTimerRef.current = null;
    }
    if (fallbackSearchTimerRef.current) {
      clearTimeout(fallbackSearchTimerRef.current);
      fallbackSearchTimerRef.current = null;
    }
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    setIsPartnerTyping(false);
  };

  // Web Audio API Synthesizer
  const playSynthChime = (type) => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;

      if (type === 'outgoing') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (type === 'incoming') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(659.25, now);
        osc.frequency.setValueAtTime(880, now + 0.08);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.22);
      } else if (type === 'connected') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.1);
        osc.frequency.setValueAtTime(783.99, now + 0.2);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.36);
      }
    } catch (err) {
      console.debug('[Audio] Synthesizer cue skipped:', err);
    }
  };

  // Start chat session duration timer
  const startTimer = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    chatDurationSecondsRef.current = 0;
    setChatTimerDisplay('00:00');

    timerIntervalRef.current = setInterval(() => {
      chatDurationSecondsRef.current += 1;
      const mins = String(Math.floor(chatDurationSecondsRef.current / 60)).padStart(2, '0');
      const secs = String(chatDurationSecondsRef.current % 60).padStart(2, '0');
      setChatTimerDisplay(`${mins}:${secs}`);
    }, 1000);
  };

  // Start a simulated companion session
  const startSimulatedSession = useCallback((partner) => {
    clearAllTimers();
    clearMessages();

    currentMatchRef.current = partner;
    isLiveMatchRef.current = false;
    roomIdRef.current = null;

    setCurrentMatch(partner);
    setIsLiveMatch(false);
    setRoomId(null);
    replyIndexRef.current = 0;
    updateConnectionState('connected');
    setShowDisconnectedBanner(false);
    startTimer();
    playSynthChime('connected');

    // Trigger initial greeting from partner
    pendingReplyTimerRef.current = setTimeout(() => {
      if (connectionStateRef.current !== 'connected') return;
      setIsPartnerTyping(true);

      pendingReplyTimerRef.current = setTimeout(() => {
        if (connectionStateRef.current !== 'connected') return;
        setIsPartnerTyping(false);

        const greeting =
          partner.conversationHistory[0] ||
          `Hey there! Nice to meet you. I see we both like ${(partner.sharedInterests || []).join(', ')}! 👋`;

        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        addMessage({
          id: Date.now(),
          sender: 'partner',
          text: greeting,
          timestamp: time
        });
        playSynthChime('incoming');
      }, 1000);
    }, 600);
  }, [clearMessages, addMessage]);

  // Connect socket on mount and handle events
  useEffect(() => {
    if (!socket.connected) {
      socket.connect();
    }

    // Socket.io match found event (Real Live Peer!)
    const onMatchFound = (data) => {
      console.log('[Chat] Live match received from Socket.io:', data);
      if (fallbackSearchTimerRef.current) {
        clearTimeout(fallbackSearchTimerRef.current);
        fallbackSearchTimerRef.current = null;
      }

      clearAllTimers();
      clearMessages();

      const livePartner = {
        ...data.partner,
        bio: data.partner.bio || 'Connected in live real-time session 🟢'
      };

      currentMatchRef.current = livePartner;
      isLiveMatchRef.current = true;
      roomIdRef.current = data.roomId;

      setRoomId(data.roomId);
      setIsLiveMatch(true);
      setCurrentMatch(livePartner);
      updateConnectionState('connected');
      setShowDisconnectedBanner(false);
      startTimer();
      playSynthChime('connected');
      showToast(`Connected with live peer: ${data.partner.displayName}!`, 'success');
    };

    // Real-time message received from live partner
    const onReceiveMessage = (data) => {
      addMessage(data);
      playSynthChime('incoming');
    };

    // Real-time partner typing indicators
    const onTypingStart = () => setIsPartnerTyping(true);
    const onTypingStop = () => setIsPartnerTyping(false);

    // Partner left or disconnected
    const onPartnerDisconnected = () => {
      clearAllTimers();
      updateConnectionState('disconnected');
      setShowDisconnectedBanner(true);
      showToast('Live partner left the chat.', 'info');
    };

    // Live online users counter
    const onLiveUsersCount = (count) => {
      if (typeof count === 'number' && count >= 0) {
        setLiveUsersCount(count);
      }
    };

    // Real-time emoji reaction from partner
    const onReceiveReaction = (data) => {
      if (data?.messageId && data?.emoji) {
        toggleReaction(data.messageId, data.emoji, 'partner');
      }
    };

    // Redis rate-limiting warning from server
    const onRateLimited = (data) => {
      if (data?.type === 'match') {
        clearAllTimers();
        updateConnectionState(currentMatchRef.current ? 'connected' : 'ready');
      }
      showToast(data?.message || 'Rate limit reached. Please slow down.', 'error');
    };

    // Temporary moderation block from server
    const onMatchBlocked = (data) => {
      clearAllTimers();
      updateConnectionState('ready');
      showToast(data?.message || 'Matching is temporarily paused.', 'error');
    };

    socket.on('match_found', onMatchFound);
    socket.on('receive_message', onReceiveMessage);
    socket.on('receive_reaction', onReceiveReaction);
    socket.on('partner_typing_start', onTypingStart);
    socket.on('partner_typing_stop', onTypingStop);
    socket.on('partner_disconnected', onPartnerDisconnected);
    socket.on('live_users_count', onLiveUsersCount);
    socket.on('rate_limited', onRateLimited);
    socket.on('match_blocked', onMatchBlocked);

    return () => {
      socket.off('match_found', onMatchFound);
      socket.off('receive_message', onReceiveMessage);
      socket.off('receive_reaction', onReceiveReaction);
      socket.off('partner_typing_start', onTypingStart);
      socket.off('partner_typing_stop', onTypingStop);
      socket.off('partner_disconnected', onPartnerDisconnected);
      socket.off('live_users_count', onLiveUsersCount);
      socket.off('rate_limited', onRateLimited);
      socket.off('match_blocked', onMatchBlocked);
      clearAllTimers();
    };
  }, [clearMessages, addMessage, toggleReaction]);

  // Close user dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Sync updated interests to localStorage and guest profile
  const applyInterestUpdate = (nextInterests) => {
    saveInterests(nextInterests);
    if (user?.isGuest) {
      updateProfile({ interests: nextInterests });
    }
  };

  // Toggle interest in sidebar
  const handleToggleInterest = (interestName) => {
    const index = selectedInterests.indexOf(interestName);
    let next;
    if (index === -1) {
      next = [...selectedInterests, interestName];
    } else {
      if (selectedInterests.length <= 1) {
        showToast('Please keep at least 1 interest selected for matching!', 'info');
        return;
      }
      next = selectedInterests.filter((i) => i !== interestName);
    }
    applyInterestUpdate(next);
  };

  const handleSelectAllInterests = () => {
    applyInterestUpdate([...AVAILABLE_INTERESTS]);
    showToast('All 12 topics selected!', 'info');
  };

  const handleClearAllInterests = () => {
    const primary = selectedInterests[0] || 'Gaming';
    applyInterestUpdate([primary]);
    showToast(`Kept primary topic: ${primary}`, 'info');
  };

  // Fallback candidate profile generator
  const selectFallbackMatch = (previousPartnerId) => {
    let candidatePool = SAMPLE_PROFILES.filter((p) => p.id !== previousPartnerId);
    if (candidatePool.length === 0) candidatePool = SAMPLE_PROFILES;

    const scored = candidatePool.map((profile) => {
      const shared = profile.interests.filter((item) => selectedInterests.includes(item));
      return {
        profile,
        sharedCount: shared.length,
        sharedList: shared
      };
    });

    scored.sort((a, b) => b.sharedCount - a.sharedCount);
    const topTier = scored.filter((c) => c.sharedCount === scored[0].sharedCount);
    const picked = topTier[Math.floor(Math.random() * topTier.length)];

    return {
      ...picked.profile,
      sharedInterests: picked.sharedList.length > 0 ? picked.sharedList : [picked.profile.interests[0]]
    };
  };

  // Find Someone handler (Socket.IO Real-time with smart fallback)
  const handleFindSomeone = useCallback(() => {
    if (connectionStateRef.current === 'searching') return;
    clearAllTimers();
    setMobileSidebarOpen(false);

    updateConnectionState('searching');
    setShowDisconnectedBanner(false);
    setIsLiveMatch(false);
    setRoomId(null);
    currentMatchRef.current = null;
    isLiveMatchRef.current = false;
    roomIdRef.current = null;

    playSynthChime('searching');

    const topicsSample = selectedInterests.slice(0, 2).join(' & ');
    setSearchStatusText(`Scanning live network rooms for ${topicsSample || 'common interests'}...`);

    // Ensure socket is connected and emit match request
    if (!socket.connected) {
      socket.connect();
    }

    socket.emit('find_match', {
      user: {
        id: user?.id || `user_${Date.now()}`,
        displayName: user?.displayName || user?.username || 'Peer',
        username: user?.username || 'peer',
        interests: selectedInterests,
        avatarInitials: user?.avatarInitials || 'P',
        avatarColor: user?.avatarColor || '#7566F5'
      },
      strictMatch
    });

    stepTimerRef.current = setTimeout(() => {
      if (connectionStateRef.current === 'searching') {
        setSearchStatusText('Checking active socket peers and queue depth...');
      }
    }, 1200);

    // Fallback: If no other live user pairs within 2.5s, pair with a companion persona
    fallbackSearchTimerRef.current = setTimeout(() => {
      if (stepTimerRef.current) {
        clearTimeout(stepTimerRef.current);
        stepTimerRef.current = null;
      }
      if (connectionStateRef.current === 'searching') {
        console.log('[Chat] Pairing with companion partner...');
        socket.emit('cancel_search');
        const fallbackPartner = selectFallbackMatch(currentMatchRef.current?.id);
        startSimulatedSession(fallbackPartner);
      }
    }, 2500);
  }, [selectedInterests, strictMatch, user, startSimulatedSession]);

  // Instant companion match button (skips search wait immediately)
  const handleInstantCompanion = () => {
    clearAllTimers();
    socket.emit('cancel_search');
    const fallbackPartner = selectFallbackMatch(currentMatchRef.current?.id);
    startSimulatedSession(fallbackPartner);
  };

  // Auto-start match once if arriving with ?auto=true
  useEffect(() => {
    if (searchParams.get('auto') === 'true' && !hasAutoStartedRef.current) {
      hasAutoStartedRef.current = true;
      setSearchParams({}, { replace: true });
      if (connectionStateRef.current === 'ready') {
        handleFindSomeone();
      }
    }
  }, [searchParams, setSearchParams, handleFindSomeone]);

  // Cancel search
  const handleCancelSearch = () => {
    clearAllTimers();
    socket.emit('cancel_search');
    updateConnectionState('ready');
    showToast('Matching cancelled.', 'info');
  };

  // Next match
  const handleNextMatch = () => {
    if (roomIdRef.current && socket.connected) {
      socket.emit('leave_chat', { roomId: roomIdRef.current });
    }
    handleFindSomeone();
  };

  // Disconnect active chat
  const handleDisconnect = () => {
    clearAllTimers();
    setMobileSidebarOpen(false);
    if (roomIdRef.current && socket.connected) {
      socket.emit('leave_chat', { roomId: roomIdRef.current });
    }
    updateConnectionState('disconnected');
    setShowDisconnectedBanner(true);
    showToast('Chat ended.', 'info');
  };

  // Leave chat back to lobby / ready
  const handleLeaveChat = () => {
    clearAllTimers();
    if (roomIdRef.current && socket.connected) {
      socket.emit('leave_chat', { roomId: roomIdRef.current });
    }
    currentMatchRef.current = null;
    isLiveMatchRef.current = false;
    roomIdRef.current = null;

    setCurrentMatch(null);
    setIsLiveMatch(false);
    setRoomId(null);
    updateConnectionState('ready');
    setShowDisconnectedBanner(false);
    setChatTimerDisplay('00:00');
    showToast('You left the chat.', 'info');
  };

  // Send message
  const handleSendMessage = (text) => {
    if (connectionStateRef.current !== 'connected' || !currentMatchRef.current) {
      showToast('You must be connected to a match to send messages.', 'info');
      return;
    }

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const msgId = Date.now();
    const userMsg = {
      id: msgId,
      sender: 'user',
      text,
      timestamp: time
    };

    addMessage(userMsg);
    playSynthChime('outgoing');

    if (isLiveMatchRef.current && roomIdRef.current && socket.connected) {
      // Live peer transmission via Socket.io!
      socket.emit('send_message', {
        id: msgId,
        roomId: roomIdRef.current,
        text,
        timestamp: time
      });
      socket.emit('typing_stop', { roomId: roomIdRef.current });
    } else {
      // Simulated companion reply + contextual emoji reaction
      simulatePartnerReply(text, msgId);
    }
  };

  // Toggle emoji reaction on a message
  const handleToggleReaction = (messageId, emoji) => {
    if (connectionStateRef.current !== 'connected') return;
    toggleReaction(messageId, emoji, 'user');

    if (isLiveMatchRef.current && roomIdRef.current && socket.connected) {
      socket.emit('send_reaction', {
        roomId: roomIdRef.current,
        messageId,
        emoji
      });
    }
  };

  // Real-time typing triggers
  const handleTypingStart = () => {
    if (isLiveMatchRef.current && roomIdRef.current && socket.connected) {
      socket.emit('typing_start', { roomId: roomIdRef.current });
    }
  };

  const handleTypingStop = () => {
    if (isLiveMatchRef.current && roomIdRef.current && socket.connected) {
      socket.emit('typing_stop', { roomId: roomIdRef.current });
    }
  };

  // Simulate partner reply (and occasional contextual emoji reaction) for companion
  const simulatePartnerReply = (userMessage, userMsgId) => {
    const partner = currentMatchRef.current;
    if (!partner) return;
    if (pendingReplyTimerRef.current) clearTimeout(pendingReplyTimerRef.current);

    pendingReplyTimerRef.current = setTimeout(() => {
      if (connectionStateRef.current !== 'connected') return;

      // Context-aware emoji reaction on the user's message
      if (userMsgId) {
        const lowerMsg = userMessage.toLowerCase();
        let reactEmoji = '👍';
        if (lowerMsg.includes('haha') || lowerMsg.includes('lol') || lowerMsg.includes('funny')) {
          reactEmoji = '😂';
        } else if (lowerMsg.includes('love') || lowerMsg.includes('awesome') || lowerMsg.includes('thanks')) {
          reactEmoji = '❤️';
        } else if (lowerMsg.includes('game') || lowerMsg.includes('music') || lowerMsg.includes('fire') || lowerMsg.includes('cool')) {
          reactEmoji = '🔥';
        } else if (lowerMsg.includes('whoa') || lowerMsg.includes('wow') || lowerMsg.includes('really')) {
          reactEmoji = '😮';
        }
        toggleReaction(userMsgId, reactEmoji, 'partner');
      }

      setIsPartnerTyping(true);

      const typingDuration = Math.min(2200, Math.max(1200, userMessage.length * 40));

      pendingReplyTimerRef.current = setTimeout(() => {
        if (connectionStateRef.current !== 'connected') return;
        setIsPartnerTyping(false);

        let replyText = '';
        const lower = userMessage.toLowerCase();

        if (partner.keywordReplies) {
          for (const [key, cannedReply] of Object.entries(partner.keywordReplies)) {
            if (lower.includes(key)) {
              replyText = cannedReply;
              break;
            }
          }
        }

        if (!replyText) {
          replyIndexRef.current += 1;
          const nextIndex = replyIndexRef.current;
          if (partner.conversationHistory && nextIndex < partner.conversationHistory.length) {
            replyText = partner.conversationHistory[nextIndex];
          } else {
            const genericReplies = [
              "I totally agree with that! What other hobbies do you enjoy when you're free?",
              "That's awesome. I'm really glad PingSpace paired us up!",
              `Haha true! Tell me more about what you like in ${(partner.sharedInterests || [])[0] || 'your interests'}.`,
              "Spot on! You have great conversation energy."
            ];
            replyText = genericReplies[Math.floor(Math.random() * genericReplies.length)];
          }
        }

        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        addMessage({
          id: Date.now(),
          sender: 'partner',
          text: replyText || "That's awesome! Tell me more.",
          timestamp: time
        });
        playSynthChime('incoming');
      }, typingDuration);
    }, 700);
  };

  // Clear room chat
  const handleClearRoomChat = () => {
    clearMessages();
    showToast('Room chat history cleared.', 'info');
    setUserDropdownOpen(false);
  };

  // Sound toggle
  const handleToggleSound = () => {
    setSoundEnabled((prev) => !prev);
    showToast(`Sound effects ${!soundEnabled ? 'enabled' : 'disabled'}.`, 'info');
  };

  // Sign out
  const handleSignOut = () => {
    clearAllTimers();
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    if (roomIdRef.current && socket.connected) {
      socket.emit('leave_chat', { roomId: roomIdRef.current });
    }
    if (socket.connected) {
      socket.disconnect();
    }
    logout();
    navigate('/auth?mode=login');
  };

  // Report modal confirm
  const handleReportConfirm = () => {
    setReportModalOpen(false);
    if (isLiveMatchRef.current && roomIdRef.current && socket.connected) {
      socket.emit('report_user', { roomId: roomIdRef.current });
    }
    showToast('Profile reported and skipped. Matching new partner...', 'success');
    handleNextMatch();
  };

  // Profile modal save
  const handleProfileSave = async (profileData) => {
    const res = await updateProfile(profileData);
    if (res.success) {
      showToast('Profile updated successfully!', 'success');
    } else {
      showToast(res.message || 'Failed to update profile.', 'error');
    }
  };

  return (
    <div className="chat-app">
      {/* ======================================================================
           CHAT TOP NAVIGATION BAR
           ====================================================================== */}
      <header className="chat-navbar">
        <div className="chat-navbar-left">
          {/* Mobile Sidebar Toggle */}
          <button
            type="button"
            className="mobile-sidebar-toggle"
            aria-label="Toggle interests sidebar"
            onClick={() => setMobileSidebarOpen((prev) => !prev)}
          >
            <Menu size={20} />
          </button>

          {/* Brand Logo */}
          <Link to="/" className="brand-logo" aria-label="PingSpace Home">
            <div className="brand-icon">
              <MessageSquare size={18} />
            </div>
            <div className="brand-text">Ping<span>Space</span></div>
          </Link>
        </div>

        {/* Center Connection Status & Live Online Counter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div
            className={`connection-status-pill status-${connectionState}`}
            aria-live="polite"
          >
            <span className="status-dot-indicator"></span>
            <span>
              {connectionState === 'ready' && 'Ready to Match'}
              {connectionState === 'searching' && 'Searching for live peer...'}
              {connectionState === 'connected' &&
                `Connected with ${currentMatch ? currentMatch.displayName : 'Partner'}${isLiveMatch ? ' (Live Peer 🟢)' : ''}`}
              {connectionState === 'disconnected' && 'Disconnected'}
            </span>
          </div>
          <div className="online-users-badge" title="Active users connected to PingSpace">
            <span className="online-dot-pulse"></span>
            <span>{liveUsersCount} Online</span>
          </div>
        </div>

        {/* Right User Profile Widget & Dropdown Menu */}
        <div className="user-profile-widget" ref={dropdownRef}>
          <button
            type="button"
            className="user-profile-button"
            aria-haspopup="true"
            aria-expanded={userDropdownOpen}
            onClick={() => setUserDropdownOpen((prev) => !prev)}
          >
            <div
              className="user-avatar-initials"
              style={{ backgroundColor: user?.avatarColor || '#7566F5' }}
            >
              {user?.avatarInitials || (user?.displayName ? user.displayName.slice(0, 2).toUpperCase() : 'PS')}
            </div>
            <span className="user-display-name">{user?.displayName || user?.username || 'Guest'}</span>
            {user?.isGuest && <span className="user-guest-badge">Guest</span>}
            <ChevronDown size={14} style={{ color: '#94A3B8' }} />
          </button>

          {/* Dropdown Menu */}
          <div className={`user-dropdown-menu ${userDropdownOpen ? 'show' : ''}`} role="menu">
            <div className="dropdown-user-header">
              <div className="dropdown-user-name">{user?.displayName || user?.username}</div>
              <div className="dropdown-user-email">
                {user?.isGuest ? 'Guest Session' : (user?.email || `@${user?.username}`)}
              </div>
            </div>

            <button
              type="button"
              className="dropdown-item"
              onClick={() => {
                setUserDropdownOpen(false);
                setProfileModalOpen(true);
              }}
              role="menuitem"
            >
              <User size={16} />
              <span>Edit Profile</span>
            </button>

            <button
              type="button"
              className="dropdown-item"
              onClick={handleToggleSound}
              role="menuitem"
            >
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              <span>Sound Effects: {soundEnabled ? 'On' : 'Off'}</span>
            </button>

            <button
              type="button"
              className="dropdown-item"
              onClick={handleClearRoomChat}
              role="menuitem"
            >
              <Trash2 size={16} />
              <span>Clear Room Chat</span>
            </button>

            <div style={{ height: '1px', backgroundColor: 'var(--navy-700)', margin: '4px 0' }} />

            <button
              type="button"
              className="dropdown-item danger"
              onClick={handleSignOut}
              role="menuitem"
            >
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* ======================================================================
           MAIN CHAT WORKSPACE
           ====================================================================== */}
      <div className="chat-workspace">
        {/* Left Sidebar */}
        <Sidebar
          isOpen={mobileSidebarOpen}
          selectedInterests={selectedInterests}
          onToggleInterest={handleToggleInterest}
          onSelectAllInterests={handleSelectAllInterests}
          onClearAllInterests={handleClearAllInterests}
          strictMatch={strictMatch}
          onToggleStrictMatch={setStrictMatch}
          connectionState={connectionState}
          currentMatch={currentMatch}
          chatTimer={chatTimerDisplay}
          onFindSomeone={handleFindSomeone}
          onNextMatch={handleNextMatch}
          onDisconnect={handleDisconnect}
          onOpenReportModal={() => {
            setMobileSidebarOpen(false);
            setReportModalOpen(true);
          }}
        />

        {/* Central Messages Conversation Area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
          <MessageList
            connectionState={connectionState}
            currentMatch={currentMatch}
            isLiveMatch={isLiveMatch}
            messages={messages}
            isPartnerTyping={isPartnerTyping}
            searchStatusText={searchStatusText}
            showDisconnectedBanner={showDisconnectedBanner}
            liveUsersCount={liveUsersCount}
            onFindSomeone={handleFindSomeone}
            onCancelSearch={handleCancelSearch}
            onInstantCompanion={handleInstantCompanion}
            onNextMatch={handleNextMatch}
            onLeaveChat={handleLeaveChat}
            onToggleReaction={handleToggleReaction}
          />

          {/* Footer Input Bar (Shown when connected) */}
          {connectionState === 'connected' && currentMatch && (
            <MessageInput
              onSendMessage={handleSendMessage}
              onTypingStart={handleTypingStart}
              onTypingStop={handleTypingStop}
              disabled={connectionState !== 'connected'}
            />
          )}
        </div>
      </div>

      {/* Report User Modal */}
      <ReportModal
        isOpen={reportModalOpen}
        onCancel={() => setReportModalOpen(false)}
        onConfirm={handleReportConfirm}
      />

      {/* Edit Profile Modal */}
      <ProfileModal
        isOpen={profileModalOpen}
        user={user}
        onSave={handleProfileSave}
        onClose={() => setProfileModalOpen(false)}
      />

      {/* Toast Notification Container */}
      {toast && (
        <div className="toast-container" aria-live="polite">
          <div className={`toast toast-${toast.type}`}>
            <span style={{
              color: toast.type === 'success' ? '#22C55E' : toast.type === 'error' ? '#EF4444' : '#7566F5',
              fontWeight: 'bold',
              marginRight: '6px'
            }}>
              {toast.type === 'success' ? '✓ ' : toast.type === 'error' ? '✕ ' : 'ℹ '}
            </span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chat;
