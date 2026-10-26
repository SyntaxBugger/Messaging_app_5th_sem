/**
 * PingSpace - Landing Page Script (main.js)
 * 
 * Handles interactive landing page behaviors:
 * 1. Mobile menu toggle with accessibility ARIA updates
 * 2. Hero chat interface interactive preview (sending messages, simulated typing, dynamic replies)
 * 3. Topic cloud interactive selection and persistence via Storage
 * 4. Toast notifications for feedback
 * 5. Dynamic online users counter
 * 
 * College Project: Demonstrates document.querySelector, addEventListener,
 * DOM creation, event delegation, setTimeout, and Storage module interaction.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Menu Drawer Toggle
  initMobileMenu();

  // 2. Interactive Chat Mockup in Hero Section
  initHeroChatMockup();

  // 3. Interactive Topic Cloud Playground
  initTopicCloud();

  // 4. Live Active Users Simulation Ticker
  initActiveUsersTicker();
});

/**
 * --------------------------------------------------------------------------
 * 1. Mobile Menu Drawer Toggle
 * --------------------------------------------------------------------------
 */
function initMobileMenu() {
  const toggleBtn = document.getElementById('mobile-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  if (!toggleBtn || !mobileMenu) return;

  toggleBtn.addEventListener('click', () => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    toggleBtn.setAttribute('aria-expanded', String(!isExpanded));
    mobileMenu.classList.toggle('open');
  });

  // Close mobile menu when clicking any mobile nav link
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    });
  });

  // Close menu when clicking outside
  document.addEventListener('click', (event) => {
    if (!mobileMenu.contains(event.target) && !toggleBtn.contains(event.target)) {
      mobileMenu.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }
  });
}

/**
 * --------------------------------------------------------------------------
 * 2. Hero Interactive Chat Mockup
 * Demonstrates simulated messaging directly on the landing page!
 * --------------------------------------------------------------------------
 */
function initHeroChatMockup() {
  const mockupForm = document.getElementById('mockup-chat-form');
  const mockupInput = document.getElementById('mockup-input-field');
  const messagesList = document.getElementById('mockup-messages-list');
  const typingIndicator = document.getElementById('mockup-typing-indicator');
  const quickChips = document.querySelectorAll('.mockup-prompt-chip');

  if (!mockupForm || !mockupInput || !messagesList) return;

  // Predefined smart responses from Sarah Miller
  const mockResponses = {
    'movie': "Ooh! Check out Interstellar or Spider-Verse if you haven't yet. Both have phenomenal sound design! 🍿",
    'cs': "Yes, 3rd year! Currently building web apps with pure JavaScript. Super satisfying when everything clicks! 🚀",
    'meet': "Great to meet you too! Glad PingSpace matched us so quickly! ✨",
    'default': "That's awesome! I completely agree. Random chat makes it so easy to discover interesting people! 💫"
  };

  // Helper: Format current time (e.g. "10:45 AM")
  function getCurrentTimeString() {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  // Helper: Render message bubble safely using textContent to prevent XSS
  function appendMockupMessage(text, isOutgoing) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `mockup-msg ${isOutgoing ? 'outgoing' : 'incoming'}`;

    const bubbleDiv = document.createElement('div');
    bubbleDiv.className = 'mockup-bubble';
    bubbleDiv.textContent = text;

    const timeSpan = document.createElement('span');
    timeSpan.className = 'mockup-time';
    timeSpan.textContent = getCurrentTimeString();

    msgDiv.appendChild(bubbleDiv);
    msgDiv.appendChild(timeSpan);

    // Insert before typing indicator
    if (typingIndicator && typingIndicator.parentNode === messagesList) {
      messagesList.insertBefore(msgDiv, typingIndicator);
    } else {
      messagesList.appendChild(msgDiv);
    }

    // Scroll to bottom
    messagesList.scrollTop = messagesList.scrollHeight;
  }

  // Simulate Sarah's reply after typing delay
  function triggerMockupReply(userText) {
    if (!typingIndicator) return;

    // Show typing indicator
    typingIndicator.style.display = 'flex';
    messagesList.scrollTop = messagesList.scrollHeight;

    // Determine relevant response based on keywords
    const lower = userText.toLowerCase();
    let replyText = mockResponses.default;
    if (lower.includes('movie') || lower.includes('film') || lower.includes('recommend')) {
      replyText = mockResponses.movie;
    } else if (lower.includes('cs') || lower.includes('computer') || lower.includes('code') || lower.includes('student')) {
      replyText = mockResponses.cs;
    } else if (lower.includes('meet') || lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
      replyText = mockResponses.meet;
    }

    // Realistic typing delay
    setTimeout(() => {
      typingIndicator.style.display = 'none';
      appendMockupMessage(replyText, false);
    }, 1400);
  }

  // Handle Form Submission
  mockupForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = mockupInput.value.trim();
    if (!text) return;

    // Render outgoing user message
    appendMockupMessage(text, true);
    mockupInput.value = '';

    // Trigger partner reply
    triggerMockupReply(text);
  });

  // Handle Quick Chips Click
  quickChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const promptText = chip.getAttribute('data-prompt') || chip.textContent.trim();
      appendMockupMessage(promptText, true);
      triggerMockupReply(promptText);
    });
  });
}

/**
 * --------------------------------------------------------------------------
 * 3. Interactive Topic Cloud Playground
 * Allows selecting topics on the landing page and transferring to chat!
 * --------------------------------------------------------------------------
 */
function initTopicCloud() {
  const chipsContainer = document.getElementById('landing-topic-chips');
  const countDisplay = document.getElementById('landing-topic-count');
  const startBtn = document.getElementById('start-with-topics-btn');

  if (!chipsContainer || !countDisplay || !startBtn) return;

  // Use event delegation for clicking topic chips
  chipsContainer.addEventListener('click', (event) => {
    const chip = event.target.closest('.chip');
    if (!chip) return;

    chip.classList.toggle('active');
    updateSelectedTopicsCount();
  });

  // Count active topics
  function getSelectedTopics() {
    const activeChips = chipsContainer.querySelectorAll('.chip.active');
    const topics = [];
    activeChips.forEach(chip => {
      const topicName = chip.getAttribute('data-topic') || chip.textContent.trim();
      topics.push(topicName);
    });
    return topics;
  }

  function updateSelectedTopicsCount() {
    const count = getSelectedTopics().length;
    countDisplay.textContent = `${count} ${count === 1 ? 'topic' : 'topics'} selected`;
  }

  // Button action: Save selected topics and move to chat or guest auth
  startBtn.addEventListener('click', () => {
    const selected = getSelectedTopics();
    if (selected.length === 0) {
      showToast('Please select at least 1 topic to start matching!', 'info');
      return;
    }

    // Save in storage
    if (window.Storage) {
      window.Storage.saveInterests(selected);
      const currentUser = window.Storage.getCurrentUser();

      if (currentUser) {
        showToast('Topics saved! Entering your chat room...', 'success');
        setTimeout(() => {
          window.location.href = 'chat.html';
        }, 500);
      } else {
        // Direct to guest mode or auth
        showToast('Topics saved! Initializing instant session...', 'success');
        setTimeout(() => {
          window.location.href = 'auth.html?mode=guest';
        }, 500);
      }
    } else {
      window.location.href = 'auth.html';
    }
  });

  // Initial count update
  updateSelectedTopicsCount();
}

/**
 * --------------------------------------------------------------------------
 * 4. Dynamic Online Users Counter
 * Gives a realistic lively feel with subtle micro-fluctuations.
 * --------------------------------------------------------------------------
 */
function initActiveUsersTicker() {
  const statElement = document.getElementById('stat-active-users');
  if (!statElement) return;

  let currentCount = 1482;

  setInterval(() => {
    // Add random jitter of -2 to +3 users
    const delta = Math.floor(Math.random() * 6) - 2;
    currentCount = Math.max(1200, currentCount + delta);
    statElement.textContent = currentCount.toLocaleString() + '+';
  }, 4500);
}

/**
 * --------------------------------------------------------------------------
 * 5. Reusable Toast Notification Utility
 * --------------------------------------------------------------------------
 * @param {string} message - Text to display
 * @param {'success'|'error'|'info'} type - Toast type
 */
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  // Safe text insertion
  const textSpan = document.createElement('span');
  textSpan.textContent = message;

  // Icon based on type
  const iconSpan = document.createElement('span');
  if (type === 'success') {
    iconSpan.innerHTML = '✓ ';
    iconSpan.style.color = '#22C55E';
    iconSpan.style.fontWeight = 'bold';
  } else if (type === 'error') {
    iconSpan.innerHTML = '✕ ';
    iconSpan.style.color = '#EF4444';
    iconSpan.style.fontWeight = 'bold';
  } else {
    iconSpan.innerHTML = 'ℹ ';
    iconSpan.style.color = '#7566F5';
    iconSpan.style.fontWeight = 'bold';
  }

  toast.appendChild(iconSpan);
  toast.appendChild(textSpan);
  container.appendChild(toast);

  // Auto remove after 3.5 seconds
  setTimeout(() => {
    toast.classList.add('toast-out');
    setTimeout(() => {
      if (toast.parentNode === container) {
        container.removeChild(toast);
      }
    }, 250);
  }, 3500);
}

// Export toast globally
window.showToast = showToast;
