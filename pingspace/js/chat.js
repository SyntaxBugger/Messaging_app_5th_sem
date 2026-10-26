/**
 * PingSpace - Chat Room & Matching Engine (chat.js)
 * 
 * College Project Requirement:
 * Demonstrates:
 * - document.querySelector(), document.getElementById()
 * - addEventListener() for click, submit, input, keydown, change
 * - DOM manipulation: createElement(), appendChild(), textContent, classList
 * - Array methods: filter(), find(), map(), forEach(), some(), includes()
 * - Functions, parameters, return values, and state management
 * - Safe DOM creation and textContent to prevent XSS
 * - localStorage persistence for interests and session
 * - setTimeout() and clearTimeout() for matching delays & simulated replies
 * - Cancellation of pending timeouts on disconnect/next match
 * 
 * Required Functions Implemented:
 * - renderInterests()
 * - findSomeone()
 * - selectMatch()
 * - startChat()
 * - sendMessage()
 * - renderMessage()
 * - simulateReply()
 * - nextMatch()
 * - disconnectChat()
 * - handleLogout()
 */

// ============================================================================
// 1. GLOBAL STATE & CONSTANTS
// ============================================================================

// All available platform interest topics
const AVAILABLE_INTERESTS = [
  'Gaming', 'Music', 'Anime', 'Movies',
  'Technology', 'Sports', 'Books', 'Coding',
  'Travel', 'Art', 'Fitness', 'Photography'
];

// Rich predefined database of simulated personas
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

// Active Application State Object
const AppState = {
  currentUser: null,
  selectedInterests: [],
  currentMatch: null,
  connectionState: 'ready', // 'ready' | 'searching' | 'connected' | 'disconnected'
  messageHistory: [],
  replyIndex: 0,
  pendingReplyTimer: null,
  searchTimer: null,
  chatDurationSeconds: 0,
  timerInterval: null,
  soundEnabled: true
};

// ============================================================================
// 2. INITIALIZATION ON DOM CONTENT LOADED
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
  // Guard check: User session must exist
  initSessionGuard();

  // Load user saved interests from localStorage
  loadSavedInterests();

  // Render interest chips in sidebar
  renderInterests();

  // Setup DOM Event Listeners for all controls
  initEventListeners();

  // Update UI with Current User Profile info
  updateUserProfileDisplay();

  // Initialize Lucide icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  console.log('[PingSpace] Chat Room initialized successfully.');
});

/**
 * Ensures user is authenticated or has a guest session.
 * Redirects to auth.html if unauthenticated.
 */
function initSessionGuard() {
  if (!window.Storage) return;

  const user = window.Storage.getCurrentUser();
  if (!user) {
    console.warn('[PingSpace] No active session found. Redirecting to auth.html...');
    window.location.href = 'auth.html';
    return;
  }

  AppState.currentUser = user;
}

/**
 * Loads user interests from storage or fallback defaults.
 */
function loadSavedInterests() {
  if (window.Storage) {
    AppState.selectedInterests = window.Storage.getSavedInterests();
  }
  if (!AppState.selectedInterests || AppState.selectedInterests.length === 0) {
    AppState.selectedInterests = ['Gaming', 'Technology', 'Music'];
  }
}

/**
 * Populates current user's avatar, display name, and dropdown info.
 */
function updateUserProfileDisplay() {
  const user = AppState.currentUser;
  if (!user) return;

  const avatar = document.getElementById('user-avatar');
  const name = document.getElementById('user-name');
  const guestBadge = document.getElementById('user-guest-badge');
  const dropdownName = document.getElementById('dropdown-name');
  const dropdownEmail = document.getElementById('dropdown-email');

  if (avatar) {
    avatar.textContent = user.avatarInitials || 'AR';
    if (user.avatarColor) avatar.style.backgroundColor = user.avatarColor;
  }

  if (name) {
    name.textContent = user.displayName;
  }

  if (guestBadge) {
    guestBadge.style.display = user.isGuest ? 'inline-block' : 'none';
  }

  if (dropdownName) dropdownName.textContent = user.displayName;
  if (dropdownEmail) {
    dropdownEmail.textContent = user.isGuest ? 'Guest Session' : (user.email || '@' + user.username);
  }
}

// ============================================================================
// 3. INTEREST SELECTION COMPONENT (renderInterests)
// ============================================================================

/**
 * Renders the interest chips into the sidebar using safe DOM creation.
 * Demonstrates: document.createElement, appendChild, classList, event delegation.
 */
function renderInterests() {
  const container = document.getElementById('sidebar-interests-container');
  if (!container) return;

  // Clear existing items
  container.textContent = '';

  AVAILABLE_INTERESTS.forEach(interestName => {
    const isSelected = AppState.selectedInterests.includes(interestName);

    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `interest-chip ${isSelected ? 'selected' : ''}`;
    chip.setAttribute('data-interest', interestName);
    chip.textContent = interestName;

    container.appendChild(chip);
  });
}

/**
 * Handles interest chip toggle with persistence in localStorage.
 * @param {string} interestName
 */
function toggleInterest(interestName) {
  const index = AppState.selectedInterests.indexOf(interestName);
  if (index === -1) {
    AppState.selectedInterests.push(interestName);
  } else {
    // Keep at least 1 interest
    if (AppState.selectedInterests.length <= 1) {
      showToast('Please keep at least 1 interest selected for matching!', 'info');
      return;
    }
    AppState.selectedInterests.splice(index, 1);
  }

  // Persist to storage
  if (window.Storage) {
    window.Storage.saveInterests(AppState.selectedInterests);
  }

  renderInterests();
}

// ============================================================================
// 4. MATCHING ENGINE (findSomeone, selectMatch, startChat)
// ============================================================================

/**
 * Begins the matching process.
 * Displays radar animation, updates state, and sets up simulated match selection.
 */
function findSomeone() {
  // Prevent overlapping matching operations
  if (AppState.connectionState === 'searching') return;

  // Cancel any lingering timeouts or chats
  clearPendingTimers();

  // Update State
  setConnectionState('searching');

  // Play subtle matching search start sound
  playSynthChime('searching');

  // Cycle searching messages to give a lively feel
  const searchStatusText = document.getElementById('searching-status-text');
  const topicsSample = AppState.selectedInterests.slice(0, 2).join(' & ');

  if (searchStatusText) {
    searchStatusText.textContent = `Scanning active rooms for ${topicsSample || 'common interests'}...`;
  }

  const step1 = setTimeout(() => {
    if (AppState.connectionState !== 'searching') return;
    if (searchStatusText) {
      searchStatusText.textContent = 'Found potential partner! Verifying mutual tags...';
    }
  }, 1000);

  // Select match after 2 seconds
  AppState.searchTimer = setTimeout(() => {
    if (AppState.connectionState !== 'searching') return;
    const match = selectMatch();
    startChat(match);
  }, 2200);
}

/**
 * Selects a sample profile.
 * Prioritizes profiles sharing interests with current user.
 * Avoids picking the currently connected partner.
 * Demonstrates: Array.prototype.filter, Array.prototype.some, Array.prototype.includes
 * @returns {Object} Selected partner profile
 */
function selectMatch() {
  // Filter out current match to guarantee a fresh person
  let candidatePool = SAMPLE_PROFILES.filter(profile => {
    if (!AppState.currentMatch) return true;
    return profile.id !== AppState.currentMatch.id;
  });

  if (candidatePool.length === 0) {
    candidatePool = SAMPLE_PROFILES;
  }

  // Calculate shared interests for each candidate
  const userInterests = AppState.selectedInterests;
  const candidatesWithShared = candidatePool.map(profile => {
    const shared = profile.interests.filter(item => userInterests.includes(item));
    return {
      profile,
      sharedCount: shared.length,
      sharedList: shared
    };
  });

  // Sort candidates by highest shared interests first
  candidatesWithShared.sort((a, b) => b.sharedCount - a.sharedCount);

  // Take top candidate or random pick from top 3
  const topTier = candidatesWithShared.filter(c => c.sharedCount === candidatesWithShared[0].sharedCount);
  const picked = topTier[Math.floor(Math.random() * topTier.length)];

  // Attach dynamic shared interests property to matched profile
  const matchedUser = { ...picked.profile };
  matchedUser.sharedInterests = picked.sharedList.length > 0
    ? picked.sharedList
    : [matchedUser.interests[0]];

  return matchedUser;
}

/**
 * Transitions into the active chat conversation view.
 * @param {Object} partner - The matched profile
 */
function startChat(partner) {
  AppState.currentMatch = partner;
  AppState.messageHistory = [];
  AppState.replyIndex = 0;
  AppState.chatDurationSeconds = 0;

  // Set Connection state to connected
  setConnectionState('connected');

  // Start duration timer
  startChatTimer();

  // Update Matched Partner UI in Sidebar & Active Chat Header
  updatePartnerUI(partner);

  // Reset Message scroll area
  const messagesArea = document.getElementById('messages-scroll-area');
  const typingRow = document.getElementById('chat-typing-indicator');
  const welcomePill = document.getElementById('chat-welcome-pill');

  if (messagesArea) {
    // Keep only welcome pill and typing row
    messagesArea.textContent = '';
    if (welcomePill) messagesArea.appendChild(welcomePill);
    if (typingRow) messagesArea.appendChild(typingRow);
  }

  // Play connection success chime
  playSynthChime('connected');

  // Trigger partner's initial greeting message after a natural delay
  AppState.pendingReplyTimer = setTimeout(() => {
    if (AppState.connectionState !== 'connected') return;

    // Show typing
    showTypingIndicator(partner.displayName);

    AppState.pendingReplyTimer = setTimeout(() => {
      if (AppState.connectionState !== 'connected') return;
      hideTypingIndicator();

      const initialGreeting = partner.conversationHistory[0] ||
        `Hey there! Nice to meet you. I see we both like ${partner.sharedInterests.join(', ')}! 👋`;

      renderMessage(initialGreeting, false);
      playSynthChime('incoming');
    }, 1200);
  }, 900);
}

/**
 * Updates UI elements with the matched partner's info.
 * @param {Object} partner
 */
function updatePartnerUI(partner) {
  // Sidebar partner card
  const partnerSection = document.getElementById('sidebar-partner-section');
  const partnerInitials = document.getElementById('sidebar-partner-initials');
  const partnerAvatar = document.getElementById('sidebar-partner-avatar');
  const partnerName = document.getElementById('sidebar-partner-name');
  const partnerBio = document.getElementById('sidebar-partner-bio');
  const sharedBadges = document.getElementById('sidebar-shared-badges');

  if (partnerSection) partnerSection.style.display = 'block';
  if (partnerInitials) partnerInitials.textContent = partner.avatarInitials;
  if (partnerAvatar && partner.avatarColor) partnerAvatar.style.background = partner.avatarColor;
  if (partnerName) partnerName.textContent = partner.displayName;
  if (partnerBio) partnerBio.textContent = partner.bio;

  // Render shared interest tags
  if (sharedBadges) {
    sharedBadges.textContent = '';
    partner.sharedInterests.forEach(tag => {
      const badge = document.createElement('span');
      badge.className = 'shared-badge';
      badge.textContent = `★ ${tag}`;
      sharedBadges.appendChild(badge);
    });
  }

  // Active chat header info
  const activeInitials = document.getElementById('active-partner-initials');
  const activeAvatar = document.getElementById('active-partner-avatar');
  const activeName = document.getElementById('active-partner-name');
  const activeSharedSummary = document.getElementById('active-shared-summary');

  if (activeInitials) activeInitials.textContent = partner.avatarInitials;
  if (activeAvatar && partner.avatarColor) activeAvatar.style.background = partner.avatarColor;
  if (activeName) activeName.textContent = partner.displayName;
  if (activeSharedSummary) {
    activeSharedSummary.textContent = `Shared topics: ${partner.sharedInterests.join(', ')}`;
  }
}

// ============================================================================
// 5. MESSAGING INTERFACE (sendMessage, renderMessage, simulateReply)
// ============================================================================

/**
 * Handles sending a message from the current user.
 * Validates text, renders outgoing bubble, and schedules simulated response.
 */
function sendMessage() {
  if (AppState.connectionState !== 'connected') {
    showToast('You must be connected to a match to send messages.', 'info');
    return;
  }

  const inputField = document.getElementById('chat-message-input');
  if (!inputField) return;

  const text = inputField.value.trim();
  if (!text) return; // Prevent empty or whitespace-only messages

  // Render Outgoing User message
  renderMessage(text, true);

  // Clear input field and refocus
  inputField.value = '';
  inputField.focus();

  // Play subtle outgoing pop chime
  playSynthChime('outgoing');

  // Trigger partner simulated reply
  simulateReply(text);
}

/**
 * Renders a message bubble in the conversation view safely using textContent.
 * Demonstrates safe DOM creation to prevent untrusted HTML execution.
 * @param {string} text - Message text
 * @param {boolean} isOutgoing - True if user's own message, false for partner
 */
function renderMessage(text, isOutgoing) {
  const scrollArea = document.getElementById('messages-scroll-area');
  const typingIndicator = document.getElementById('chat-typing-indicator');
  if (!scrollArea) return;

  const rowDiv = document.createElement('div');
  rowDiv.className = `chat-message-row ${isOutgoing ? 'outgoing' : 'incoming'}`;

  // Avatar for incoming partner
  if (!isOutgoing && AppState.currentMatch) {
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar-small';
    avatar.textContent = AppState.currentMatch.avatarInitials || 'P';
    if (AppState.currentMatch.avatarColor) {
      avatar.style.backgroundColor = AppState.currentMatch.avatarColor;
    }
    rowDiv.appendChild(avatar);
  }

  const bodyWrap = document.createElement('div');
  bodyWrap.className = 'message-body-wrap';

  // Sender name label
  const senderLabel = document.createElement('span');
  senderLabel.className = 'message-sender-name';
  senderLabel.textContent = isOutgoing ? 'You' : (AppState.currentMatch ? AppState.currentMatch.displayName : 'Partner');
  bodyWrap.appendChild(senderLabel);

  // Bubble content
  const bubble = document.createElement('div');
  bubble.className = 'message-bubble';
  bubble.textContent = text; // Safe textContent preventing XSS
  bodyWrap.appendChild(bubble);

  // Timestamp & Read receipt
  const footerMeta = document.createElement('div');
  footerMeta.className = 'message-footer-meta';

  const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const timeSpan = document.createElement('span');
  timeSpan.textContent = timeString;
  footerMeta.appendChild(timeSpan);

  if (isOutgoing) {
    const checkmarks = document.createElement('span');
    checkmarks.className = 'read-checkmarks';
    checkmarks.textContent = '✓✓';
    footerMeta.appendChild(checkmarks);
  }

  bodyWrap.appendChild(footerMeta);
  rowDiv.appendChild(bodyWrap);

  // Insert before typing indicator if present
  if (typingIndicator && typingIndicator.parentNode === scrollArea) {
    scrollArea.insertBefore(rowDiv, typingIndicator);
  } else {
    scrollArea.appendChild(rowDiv);
  }

  // Save to current session message history
  AppState.messageHistory.push({
    sender: isOutgoing ? 'user' : 'partner',
    text,
    timestamp: timeString
  });

  // Smooth scroll to bottom
  scrollArea.scrollTop = scrollArea.scrollHeight;
}

/**
 * Simulates a natural reply from the matched profile after a delay.
 * Detects keywords in user's prompt or walks through character's conversation tree.
 * Cancels pending replies if user disconnects or matches next.
 * @param {string} userMessage
 */
function simulateReply(userMessage) {
  const partner = AppState.currentMatch;
  if (!partner) return;

  // Clear any existing pending reply timer
  if (AppState.pendingReplyTimer) {
    clearTimeout(AppState.pendingReplyTimer);
  }

  // 1. Natural delay before partner begins typing (800ms)
  AppState.pendingReplyTimer = setTimeout(() => {
    if (AppState.connectionState !== 'connected') return;

    showTypingIndicator(partner.displayName);

    // 2. Typing duration based on message length (1.2s - 2.2s)
    const typingDuration = Math.min(2200, Math.max(1200, userMessage.length * 40));

    AppState.pendingReplyTimer = setTimeout(() => {
      if (AppState.connectionState !== 'connected') return;

      hideTypingIndicator();

      // Determine reply content
      let replyText = '';
      const lower = userMessage.toLowerCase();

      // Keyword matching from persona's custom responses
      if (partner.keywordReplies) {
        for (const [key, cannedReply] of Object.entries(partner.keywordReplies)) {
          if (lower.includes(key)) {
            replyText = cannedReply;
            break;
          }
        }
      }

      // Fallback to conversation history sequence
      if (!replyText) {
        AppState.replyIndex++;
        if (partner.conversationHistory && AppState.replyIndex < partner.conversationHistory.length) {
          replyText = partner.conversationHistory[AppState.replyIndex];
        } else {
          // Dynamic thoughtful fallback
          const genericReplies = [
            `I totally agree with that! What other hobbies do you enjoy when you're free?`,
            `That's awesome. I'm really glad PingSpace paired us up!`,
            `Haha true! Tell me more about what you like in ${partner.sharedInterests[0] || 'your interests'}.`,
            `Spot on! You have great conversation energy.`
          ];
          replyText = genericReplies[Math.floor(Math.random() * genericReplies.length)];
        }
      }

      renderMessage(replyText, false);
      playSynthChime('incoming');
    }, typingDuration);

  }, 800);
}

/**
 * Shows the typing indicator banner.
 * @param {string} partnerName
 */
function showTypingIndicator(partnerName) {
  const indicator = document.getElementById('chat-typing-indicator');
  const nameSpan = document.getElementById('typing-partner-name');
  const scrollArea = document.getElementById('messages-scroll-area');

  if (indicator && nameSpan) {
    nameSpan.textContent = partnerName || 'Partner';
    indicator.style.display = 'flex';
    if (scrollArea) scrollArea.scrollTop = scrollArea.scrollHeight;
  }
}

/**
 * Hides the typing indicator.
 */
function hideTypingIndicator() {
  const indicator = document.getElementById('chat-typing-indicator');
  if (indicator) {
    indicator.style.display = 'none';
  }
}

// ============================================================================
// 6. SESSION CONTROLS (nextMatch, disconnectChat, handleLogout)
// ============================================================================

/**
 * Disconnects from current match and starts matching with another user.
 * Explicitly cancels pending simulated replies.
 */
function nextMatch() {
  // Cancel pending timers to prevent ghost messages
  clearPendingTimers();

  showToast('Searching for next match...', 'info');
  findSomeone();
}

/**
 * Disconnects the active conversation and shows the disconnected banner/state.
 * Explicitly cancels pending timers.
 */
function disconnectChat() {
  clearPendingTimers();

  setConnectionState('disconnected');

  // Display disconnected banner
  const banner = document.getElementById('chat-disconnected-banner');
  if (banner) {
    banner.style.display = 'flex';
  }

  showToast('You disconnected from the chat.', 'info');
}

/**
 * Clears active session and redirects to auth.html.
 * Preserves registered accounts and saved interest settings.
 */
function handleLogout() {
  clearPendingTimers();

  if (window.Storage) {
    window.Storage.logout();
  }

  showToast('Signed out successfully. Returning to login...', 'info');

  setTimeout(() => {
    window.location.href = 'auth.html';
  }, 600);
}

/**
 * Clears all active timeouts and duration intervals.
 */
function clearPendingTimers() {
  if (AppState.pendingReplyTimer) {
    clearTimeout(AppState.pendingReplyTimer);
    AppState.pendingReplyTimer = null;
  }

  if (AppState.searchTimer) {
    clearTimeout(AppState.searchTimer);
    AppState.searchTimer = null;
  }

  if (AppState.timerInterval) {
    clearInterval(AppState.timerInterval);
    AppState.timerInterval = null;
  }

  hideTypingIndicator();
}

/**
 * Tracks and displays connection duration (e.g. 02:45)
 */
function startChatTimer() {
  if (AppState.timerInterval) clearInterval(AppState.timerInterval);

  AppState.chatDurationSeconds = 0;
  const display = document.getElementById('chat-timer-display');

  AppState.timerInterval = setInterval(() => {
    AppState.chatDurationSeconds++;
    const mins = String(Math.floor(AppState.chatDurationSeconds / 60)).padStart(2, '0');
    const secs = String(AppState.chatDurationSeconds % 60).padStart(2, '0');

    if (display) {
      display.textContent = `${mins}:${secs}`;
    }
  }, 1000);
}

// ============================================================================
// 7. VIEW STATE MANAGER
// ============================================================================

/**
 * Central state machine updating UI views based on connection status.
 * @param {'ready'|'searching'|'connected'|'disconnected'} state
 */
function setConnectionState(state) {
  AppState.connectionState = state;

  const viewWelcome = document.getElementById('view-welcome');
  const viewSearching = document.getElementById('view-searching');
  const viewActive = document.getElementById('view-active');

  const connectionBadge = document.getElementById('connection-badge');
  const statusText = document.getElementById('connection-status-text');

  // Sidebar controls
  const findBtn = document.getElementById('sidebar-find-btn');
  const nextBtn = document.getElementById('sidebar-next-btn');
  const disconnectBtn = document.getElementById('sidebar-disconnect-btn');
  const reportBtn = document.getElementById('sidebar-report-btn');
  const partnerSection = document.getElementById('sidebar-partner-section');
  const disconnectBanner = document.getElementById('chat-disconnected-banner');

  // Reset view displays
  if (viewWelcome) viewWelcome.style.display = 'none';
  if (viewSearching) viewSearching.style.display = 'none';
  if (viewActive) viewActive.style.display = 'none';
  if (disconnectBanner) disconnectBanner.style.display = 'none';

  // Remove existing badge classes
  if (connectionBadge) {
    connectionBadge.className = 'connection-status-pill';
  }

  switch (state) {
    case 'ready':
      if (viewWelcome) viewWelcome.style.display = 'flex';
      if (connectionBadge) {
        connectionBadge.classList.add('status-ready');
        if (statusText) statusText.textContent = 'Ready to Match';
      }
      if (findBtn) findBtn.style.display = 'block';
      if (nextBtn) nextBtn.style.display = 'none';
      if (disconnectBtn) disconnectBtn.style.display = 'none';
      if (reportBtn) reportBtn.style.display = 'none';
      if (partnerSection) partnerSection.style.display = 'none';
      break;

    case 'searching':
      if (viewSearching) viewSearching.style.display = 'flex';
      if (connectionBadge) {
        connectionBadge.classList.add('status-searching');
        if (statusText) statusText.textContent = 'Searching...';
      }
      if (findBtn) findBtn.style.display = 'none';
      if (nextBtn) nextBtn.style.display = 'none';
      if (disconnectBtn) disconnectBtn.style.display = 'none';
      if (reportBtn) reportBtn.style.display = 'none';
      if (partnerSection) partnerSection.style.display = 'none';
      break;

    case 'connected':
      if (viewActive) viewActive.style.display = 'flex';
      if (connectionBadge) {
        connectionBadge.classList.add('status-connected');
        if (statusText) {
          statusText.textContent = `Connected with ${AppState.currentMatch ? AppState.currentMatch.displayName : 'Partner'}`;
        }
      }
      if (findBtn) findBtn.style.display = 'none';
      if (nextBtn) nextBtn.style.display = 'block';
      if (disconnectBtn) disconnectBtn.style.display = 'block';
      if (reportBtn) reportBtn.style.display = 'block';
      if (partnerSection) partnerSection.style.display = 'block';
      break;

    case 'disconnected':
      if (viewActive) viewActive.style.display = 'flex';
      if (connectionBadge) {
        connectionBadge.classList.add('status-disconnected');
        if (statusText) statusText.textContent = 'Disconnected';
      }
      if (findBtn) findBtn.style.display = 'block';
      if (nextBtn) nextBtn.style.display = 'none';
      if (disconnectBtn) disconnectBtn.style.display = 'none';
      if (reportBtn) reportBtn.style.display = 'none';
      break;
  }
}

// ============================================================================
// 8. EVENT LISTENERS INITIALIZATION
// ============================================================================

function initEventListeners() {
  // 1. Sidebar Interest Chips Toggle (Event Delegation)
  const interestsContainer = document.getElementById('sidebar-interests-container');
  if (interestsContainer) {
    interestsContainer.addEventListener('click', (event) => {
      const chip = event.target.closest('.interest-chip');
      if (!chip) return;
      const interestName = chip.getAttribute('data-interest');
      if (interestName) toggleInterest(interestName);
    });
  }

  // 2. Interest Selection Helpers: Select All & Clear All
  const selectAllBtn = document.getElementById('select-all-interests-btn');
  const clearAllBtn = document.getElementById('clear-all-interests-btn');

  if (selectAllBtn) {
    selectAllBtn.addEventListener('click', () => {
      AppState.selectedInterests = [...AVAILABLE_INTERESTS];
      if (window.Storage) window.Storage.saveInterests(AppState.selectedInterests);
      renderInterests();
      showToast('All 12 topics selected!', 'info');
    });
  }

  if (clearAllBtn) {
    clearAllBtn.addEventListener('click', () => {
      AppState.selectedInterests = ['Gaming']; // Keep at least one
      if (window.Storage) window.Storage.saveInterests(AppState.selectedInterests);
      renderInterests();
      showToast('Reset to default topic.', 'info');
    });
  }

  // 3. Matching Buttons
  const sidebarFindBtn = document.getElementById('sidebar-find-btn');
  const welcomeFindBtn = document.getElementById('welcome-find-btn');
  const cancelSearchBtn = document.getElementById('cancel-search-btn');
  const sidebarNextBtn = document.getElementById('sidebar-next-btn');
  const activeNextBtn = document.getElementById('active-next-btn');
  const sidebarDisconnectBtn = document.getElementById('sidebar-disconnect-btn');
  const activeDisconnectBtn = document.getElementById('active-disconnect-btn');
  const disconnectedFindNewBtn = document.getElementById('disconnected-find-new-btn');

  if (sidebarFindBtn) sidebarFindBtn.addEventListener('click', findSomeone);
  if (welcomeFindBtn) welcomeFindBtn.addEventListener('click', findSomeone);

  if (cancelSearchBtn) {
    cancelSearchBtn.addEventListener('click', () => {
      clearPendingTimers();
      setConnectionState('ready');
      showToast('Matching cancelled.', 'info');
    });
  }

  if (sidebarNextBtn) sidebarNextBtn.addEventListener('click', nextMatch);
  if (activeNextBtn) activeNextBtn.addEventListener('click', nextMatch);
  if (sidebarDisconnectBtn) sidebarDisconnectBtn.addEventListener('click', disconnectChat);
  if (activeDisconnectBtn) activeDisconnectBtn.addEventListener('click', disconnectChat);
  if (disconnectedFindNewBtn) disconnectedFindNewBtn.addEventListener('click', findSomeone);

  // 4. Message Form Submission & Enter Key Handling
  const messageForm = document.getElementById('chat-message-form');
  const messageInput = document.getElementById('chat-message-input');

  if (messageForm) {
    messageForm.addEventListener('submit', (e) => {
      e.preventDefault();
      sendMessage();
    });
  }

  if (messageInput) {
    messageInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });
  }

  // 5. Quick Conversation Starter Pills
  const quickStartersContainer = document.getElementById('active-quick-starters');
  if (quickStartersContainer) {
    quickStartersContainer.addEventListener('click', (e) => {
      const pill = e.target.closest('.starter-pill');
      if (!pill) return;
      const msg = pill.getAttribute('data-msg');
      if (msg && messageInput) {
        messageInput.value = msg;
        sendMessage();
      }
    });
  }

  // 6. Emoji Drawer Popover
  const emojiToggleBtn = document.getElementById('emoji-toggle-btn');
  const emojiDrawer = document.getElementById('emoji-picker-drawer');

  if (emojiToggleBtn && emojiDrawer) {
    emojiToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      emojiDrawer.classList.toggle('open');
    });

    emojiDrawer.addEventListener('click', (e) => {
      const emojiBtn = e.target.closest('.emoji-item');
      if (!emojiBtn) return;
      if (messageInput) {
        messageInput.value += emojiBtn.textContent;
        messageInput.focus();
      }
    });

    // Close emoji drawer when clicking outside
    document.addEventListener('click', (e) => {
      if (!emojiDrawer.contains(e.target) && !emojiToggleBtn.contains(e.target)) {
        emojiDrawer.classList.remove('open');
      }
    });
  }

  // 7. User Profile Dropdown Toggle
  const userProfileBtn = document.getElementById('user-profile-btn');
  const userDropdown = document.getElementById('user-dropdown');

  if (userProfileBtn && userDropdown) {
    userProfileBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isExpanded = userProfileBtn.getAttribute('aria-expanded') === 'true';
      userProfileBtn.setAttribute('aria-expanded', String(!isExpanded));
      userDropdown.classList.toggle('show');
    });

    document.addEventListener('click', (e) => {
      if (!userDropdown.contains(e.target) && !userProfileBtn.contains(e.target)) {
        userDropdown.classList.remove('show');
        userProfileBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // 8. Sound Effects Toggle
  const soundToggleBtn = document.getElementById('sound-toggle-btn');
  const soundIcon = document.getElementById('sound-icon');
  const soundText = document.getElementById('sound-toggle-text');

  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
      AppState.soundEnabled = !AppState.soundEnabled;
      if (soundText) soundText.textContent = `Sound Effects: ${AppState.soundEnabled ? 'On' : 'Off'}`;
      if (soundIcon) {
        soundIcon.setAttribute('data-lucide', AppState.soundEnabled ? 'volume-2' : 'volume-x');
        if (window.lucide) window.lucide.createIcons();
      }
      showToast(`Sound effects ${AppState.soundEnabled ? 'enabled' : 'disabled'}.`, 'info');
    });
  }

  // 9. Clear Chat Action
  const clearChatBtn = document.getElementById('clear-chat-btn');
  if (clearChatBtn) {
    clearChatBtn.addEventListener('click', () => {
      const messagesArea = document.getElementById('messages-scroll-area');
      const welcomePill = document.getElementById('chat-welcome-pill');
      const typingRow = document.getElementById('chat-typing-indicator');

      if (messagesArea) {
        messagesArea.textContent = '';
        if (welcomePill) messagesArea.appendChild(welcomePill);
        if (typingRow) messagesArea.appendChild(typingRow);
      }
      AppState.messageHistory = [];
      showToast('Room chat history cleared.', 'info');
    });
  }

  // 10. Logout Button
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', handleLogout);
  }

  // 11. Report User Modal & Actions
  const reportBtn = document.getElementById('sidebar-report-btn');
  const reportModal = document.getElementById('report-modal');
  const reportCancelBtn = document.getElementById('report-cancel-btn');
  const reportConfirmBtn = document.getElementById('report-confirm-btn');

  if (reportBtn && reportModal) {
    reportBtn.addEventListener('click', () => {
      reportModal.classList.add('active');
    });
  }

  if (reportCancelBtn && reportModal) {
    reportCancelBtn.addEventListener('click', () => {
      reportModal.classList.remove('active');
    });
  }

  if (reportConfirmBtn && reportModal) {
    reportConfirmBtn.addEventListener('click', () => {
      reportModal.classList.remove('active');
      showToast('Profile reported and skipped. Matching new partner...', 'success');
      nextMatch();
    });
  }

  // 12. Mobile Sidebar Drawer Toggle
  const sidebarToggle = document.getElementById('sidebar-toggle-btn');
  const sidebar = document.getElementById('chat-sidebar');

  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener('click', () => {
      sidebar.classList.toggle('mobile-open');
    });
  }
}

// ============================================================================
// 9. WEB AUDIO API SYNTHESIZER (Gentle audio feedback without external files)
// ============================================================================

/**
 * Plays lightweight audio cues generated on-the-fly using browser Web Audio API.
 * Guaranteed never to fail due to missing audio assets or network latency.
 * @param {'searching'|'connected'|'outgoing'|'incoming'} type
 */
function playSynthChime(type) {
  if (!AppState.soundEnabled) return;

  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    const ctx = new AudioContext();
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
      osc.frequency.setValueAtTime(659.25, now); // E5
      osc.frequency.setValueAtTime(880, now + 0.08); // A5
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (type === 'connected') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.1); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.2); // G5
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.36);
    }
  } catch (err) {
    // AudioContext autoplay restrictions are handled gracefully
    console.debug('[Audio] Web Audio cue skipped:', err);
  }
}
