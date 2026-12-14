import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MessageSquare,
  ArrowRight,
  Menu,
  X,
  Sparkles,
  Compass,
  ShieldCheck,
  Zap,
  Sliders,
  MessageCircle,
  Lock,
  HelpCircle,
  UserCheck,
  Send,
  ArrowUp
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLocalChats } from '../hooks/useLocalChats';

const INITIAL_CHIPS = [
  'Gaming', 'Technology', 'Music', 'Anime',
  'Movies', 'Sports', 'Books', 'Coding',
  'Travel', 'Art', 'Fitness', 'Photography'
];

export const Landing = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { selectedInterests: savedInterests, saveInterests } = useLocalChats(user?.id, user?.interests);

  // Mobile menu state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Active users count ticker
  const [activeUsers, setActiveUsers] = useState(1482);

  // Selected topics in interactive topic cloud (hydrated from saved/pending interests)
  const [selectedTopics, setSelectedTopics] = useState(
    () => (Array.isArray(savedInterests) && savedInterests.length > 0 ? savedInterests : ['Gaming', 'Technology', 'Music'])
  );

  // Toast notification state
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  // Hero Chat Mockup State
  const [mockupMessages, setMockupMessages] = useState([
    {
      id: 1,
      sender: 'partner',
      text: 'Hey there! Saw we both have Gaming and Music checked off. What are you playing lately? 🎧',
      time: '10:41 AM'
    },
    {
      id: 2,
      sender: 'user',
      text: 'Hey Sarah! Mostly RPGs and indie soundtracks. What kind of music do you listen to while gaming?',
      time: '10:42 AM'
    },
    {
      id: 3,
      sender: 'partner',
      text: 'Synthwave and lofi beats! It keeps the focus high during boss fights haha 👾',
      time: '10:42 AM'
    }
  ]);
  const [mockupInput, setMockupInput] = useState('');
  const [isSarahTyping, setIsSarahTyping] = useState(false);

  // Sync topic cloud if savedInterests loads asynchronously (e.g. after /auth/me)
  useEffect(() => {
    if (Array.isArray(savedInterests) && savedInterests.length > 0) {
      setSelectedTopics(savedInterests);
    }
  }, [savedInterests]);

  // Helper to show toast
  const showToast = (message, type = 'info') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Live active users ticker
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveUsers((prev) => {
        const delta = Math.floor(Math.random() * 6) - 2;
        return Math.max(1200, prev + delta);
      });
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  // Format current time
  const getCurrentTimeString = () => {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Handle Mockup Chat message send
  const handleMockupSend = (textToSend) => {
    const text = (textToSend || mockupInput).trim();
    if (!text) return;

    const time = getCurrentTimeString();
    const newUserMsg = {
      id: Date.now(),
      sender: 'user',
      text,
      time
    };

    setMockupMessages((prev) => [...prev, newUserMsg]);
    setMockupInput('');
    setIsSarahTyping(true);

    // Dynamic canned response from Sarah
    setTimeout(() => {
      setIsSarahTyping(false);
      const lower = text.toLowerCase();
      let replyText = "That's awesome! I completely agree. Random chat makes it so easy to discover interesting people! 💫";

      if (lower.includes('movie') || lower.includes('film') || lower.includes('recommend')) {
        replyText = "Ooh! Check out Interstellar or Spider-Verse if you haven't yet. Both have phenomenal sound design! 🍿";
      } else if (lower.includes('cs') || lower.includes('computer') || lower.includes('code') || lower.includes('student')) {
        replyText = "Yes, 3rd year! Currently building web apps with pure JavaScript. Super satisfying when everything clicks! 🚀";
      } else if (lower.includes('meet') || lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
        replyText = "Great to meet you too! Glad PingSpace matched us so quickly! ✨";
      }

      setMockupMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'partner',
          text: replyText,
          time: getCurrentTimeString()
        }
      ]);
    }, 1400);
  };

  // Handle topic cloud chip click
  const toggleTopic = (topic) => {
    setSelectedTopics((prev) => {
      let next;
      if (prev.includes(topic)) {
        if (prev.length <= 1) {
          showToast('Keep at least 1 topic selected!', 'info');
          return prev;
        }
        next = prev.filter((t) => t !== topic);
      } else {
        next = [...prev, topic];
      }
      saveInterests(next);
      return next;
    });
  };

  // "Start Chatting with Selected Topics" button
  const handleStartWithTopics = () => {
    if (selectedTopics.length === 0) {
      showToast('Please select at least 1 topic to start matching!', 'info');
      return;
    }

    saveInterests(selectedTopics);

    if (user) {
      showToast('Topics saved! Entering your chat room...', 'success');
      setTimeout(() => navigate('/chat?auto=true'), 500);
    } else {
      showToast('Topics saved! Directing to authentication...', 'success');
      setTimeout(() => navigate('/auth?mode=guest'), 500);
    }
  };

  return (
    <div>
      {/* ======================================================================
           NAVIGATION BAR
           ====================================================================== */}
      <header className="navbar" id="top">
        <div className="container nav-container">
          {/* Brand Logo */}
          <Link to="/" className="brand-logo" aria-label="PingSpace Home">
            <div className="brand-icon">
              <MessageSquare size={20} />
            </div>
            <div className="brand-text">Ping<span>Space</span></div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="nav-links" aria-label="Main Navigation">
            <a href="#features" className="nav-link">Features</a>
            <a href="#how-it-works" className="nav-link">How It Works</a>
            <a href="#topics" className="nav-link">Interests</a>
          </nav>

          {/* Nav Action Buttons */}
          <div className="nav-actions">
            {user ? (
              <Link to="/chat" className="btn btn-primary btn-sm">
                <span>Enter Chat</span>
                <ArrowRight size={16} />
              </Link>
            ) : (
              <>
                <Link to="/auth?mode=login" className="btn btn-secondary btn-sm" id="nav-login-btn">
                  Log In
                </Link>
                <Link to="/auth?mode=register" className="btn btn-primary btn-sm" id="nav-getstarted-btn">
                  <span>Get Started</span>
                  <ArrowRight size={16} />
                </Link>
              </>
            )}

            {/* Mobile Menu Toggle Button */}
            <button
              className="nav-toggle"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        <div className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`} aria-label="Mobile Navigation">
          <a href="#features" className="nav-link mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
            Features
          </a>
          <a href="#how-it-works" className="nav-link mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
            How It Works
          </a>
          <a href="#topics" className="nav-link mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
            Interests
          </a>
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
            {user ? (
              <Link
                to="/chat"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => setMobileMenuOpen(false)}
              >
                Go to Chat
              </Link>
            ) : (
              <>
                <Link
                  to="/auth?mode=login"
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Log In
                </Link>
                <Link
                  to="/auth?mode=register"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ======================================================================
           HERO SECTION
           ====================================================================== */}
      <main>
        <section className="hero-section">
          <div className="container">
            <div className="hero-grid">
              {/* Hero Copy Left Column */}
              <div className="hero-content">
                <h1 className="hero-headline">
                  Meet Someone New. <br />
                  <span className="gradient-text">Start Something Interesting.</span>
                </h1>

                <p className="hero-subtext">
                  PingSpace pairs you instantly with friendly people who share your passions.
                  Enjoy distraction-free, private, zero-fuss conversations in real time — completely free and secure.
                </p>

                <div className="hero-ctas">
                  <Link to={user ? "/chat" : "/auth?mode=register"} className="btn btn-primary btn-lg" id="hero-start-btn">
                    <Sparkles size={20} />
                    <span>Start Chatting</span>
                  </Link>
                  <a href="#how-it-works" className="btn btn-secondary btn-lg" id="hero-how-btn">
                    <Compass size={20} />
                    <span>Discover How It Works</span>
                  </a>
                </div>

                {/* Hero Stats Ticker */}
                <div className="hero-stats">
                  <div className="stat-item">
                    <span className="stat-value">{activeUsers.toLocaleString()}+</span>
                    <span className="stat-label">Online Right Now</span>
                  </div>

                  <div className="stat-item">
                    <span className="stat-value">100%</span>
                    <span className="stat-label">Anonymous &amp; Client-Side</span>
                  </div>
                </div>
              </div>

              {/* Hero Interactive Chat Preview Right Column */}
              <div className="hero-preview">
                <div className="chat-mockup-wrapper">
                  <div className="chat-mockup" id="landing-mockup">
                    {/* Mockup Window Header */}
                    <div className="mockup-header">
                      <div className="mockup-window-controls">
                        <span className="window-dot red"></span>
                        <span className="window-dot yellow"></span>
                        <span className="window-dot green"></span>
                      </div>
                      <div className="mockup-user-info">
                        <div className="mockup-avatar">
                          <span>SM</span>
                          <span className="status-indicator"></span>
                        </div>
                        <div className="mockup-name-wrap">
                          <div className="mockup-name">Sarah Miller</div>
                          <div className="mockup-status">Shared: 🎮 Gaming, 🎵 Music</div>
                        </div>
                      </div>
                      <div className="mockup-badge">Connected</div>
                    </div>

                    {/* Mockup Messages Body */}
                    <div className="mockup-messages" id="mockup-messages-list">
                      <div className="mockup-system-notice">
                        🎉 You've been randomly paired with Sarah!
                      </div>

                      {mockupMessages.map((msg) => (
                        <div key={msg.id} className={`mockup-msg ${msg.sender === 'user' ? 'outgoing' : 'incoming'}`}>
                          <div className="mockup-bubble">{msg.text}</div>
                          <span className="mockup-time">{msg.time}</span>
                        </div>
                      ))}

                      {/* Typing Indicator */}
                      {isSarahTyping && (
                        <div className="mockup-typing" style={{ display: 'flex' }}>
                          <span className="typing-dot"></span>
                          <span className="typing-dot"></span>
                          <span className="typing-dot"></span>
                        </div>
                      )}
                    </div>

                    {/* Mockup Interactive Prompt Chips */}
                    <div className="mockup-interactive-bar">
                      <span style={{ fontSize: '0.7rem', color: '#94A3B8', marginRight: '2px' }}>Try:</span>
                      <button
                        type="button"
                        className="mockup-prompt-chip"
                        onClick={() => handleMockupSend('Any movie recommendations? 🍿')}
                      >
                        Any movie recommendations? 🍿
                      </button>
                      <button
                        type="button"
                        className="mockup-prompt-chip"
                        onClick={() => handleMockupSend('Are you studying Computer Science too? 💻')}
                      >
                        CS student? 💻
                      </button>
                      <button
                        type="button"
                        className="mockup-prompt-chip"
                        onClick={() => handleMockupSend('Nice to meet you! 😄')}
                      >
                        Nice to meet you! 😄
                      </button>
                    </div>

                    {/* Mockup Input Footer */}
                    <form
                      className="mockup-footer"
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleMockupSend();
                      }}
                    >
                      <input
                        type="text"
                        className="mockup-input"
                        placeholder="Click a chip above or type..."
                        value={mockupInput}
                        onChange={(e) => setMockupInput(e.target.value)}
                        autoComplete="off"
                      />
                      <button type="submit" className="mockup-send-btn" aria-label="Send preview message">
                        <Send size={16} />
                      </button>
                    </form>
                  </div>
                </div>

                {/* Floating Trust Badge */}
                <div className="preview-floating-card">
                  <div className="floating-icon">
                    <ShieldCheck size={22} />
                  </div>
                  <div>
                    <div className="floating-text-main">Instant Safe Match</div>
                    <div className="floating-text-sub">Filtered by common topics</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ======================================================================
             FEATURES SECTION
             ====================================================================== */}
        <section className="section features-section" id="features">
          <div className="container">
            <div className="section-title-wrap">
              <div className="section-badge">
                <Zap size={14} />
                <span>Core Capabilities</span>
              </div>
              <h2 className="section-title">Built for Delightful Conversations</h2>
              <p className="section-desc">
                Discover four pillars that make PingSpace smooth, respectful, and genuinely fun for everyone on campus.
              </p>
            </div>

            <div className="features-grid">
              {/* Feature 1: Instant Connections */}
              <article className="feature-card">
                <div className="feature-icon-box">
                  <Zap size={26} />
                </div>
                <h3 className="feature-title">Instant Connections</h3>
                <p className="feature-desc">
                  Zero waiting rooms and no tedious questionnaires. Jump directly into a room and connect with an active
                  person in under three seconds.
                </p>
              </article>

              {/* Feature 2: Interest-Based Matching */}
              <article className="feature-card">
                <div className="feature-icon-box">
                  <Sliders size={26} />
                </div>
                <h3 className="feature-title">Interest-Based Matching</h3>
                <p className="feature-desc">
                  Select what excites you — Gaming, Coding, Music, Anime, Movies, or Books. Our matching logic prioritizes
                  folks who share your passions.
                </p>
              </article>

              {/* Feature 3: Simple Messaging */}
              <article className="feature-card">
                <div className="feature-icon-box">
                  <MessageCircle size={26} />
                </div>
                <h3 className="feature-title">Simple Messaging</h3>
                <p className="feature-desc">
                  A distraction-free dark navy workspace featuring real-time typing feedback, clean message bubbles,
                  timestamps, and fluid keyboard shortcuts.
                </p>
              </article>

              {/* Feature 4: Privacy-Focused Experience */}
              <article className="feature-card">
                <div className="feature-icon-box">
                  <Lock size={26} />
                </div>
                <h3 className="feature-title">Privacy-Focused Experience</h3>
                <p className="feature-desc">
                  Your real personal info is never broadcasted. Enjoy guest access or lightweight demo profiles with full
                  client-side control and instant disconnect.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* ======================================================================
             HOW IT WORKS SECTION
             ====================================================================== */}
        <section className="section how-section" id="how-it-works">
          <div className="container">
            <div className="section-title-wrap">
              <div className="section-badge">
                <HelpCircle size={14} />
                <span>Three Simple Steps</span>
              </div>
              <h2 className="section-title">How PingSpace Works</h2>
              <p className="section-desc">
                No friction, no paywalls. Just three straightforward steps to spark a great chat.
              </p>
            </div>

            <div className="how-steps-grid">
              {/* Step 1 */}
              <div className="how-step-card">
                <div className="step-number-badge">1</div>
                <h3 className="step-title">Choose Your Passions</h3>
                <p className="step-desc">
                  Pick one or multiple interest tags such as Technology, Music, Gaming, or Anime. You can customize them
                  anytime in your sidebar.
                </p>
              </div>

              {/* Step 2 */}
              <div className="how-step-card">
                <div className="step-number-badge">2</div>
                <h3 className="step-title">One-Click Smart Match</h3>
                <p className="step-desc">
                  Hit "Find Someone". PingSpace scans available rooms and matches you with a partner with complementary
                  topics.
                </p>
              </div>

              {/* Step 3 */}
              <div className="how-step-card">
                <div className="step-number-badge">3</div>
                <h3 className="step-title">Chat &amp; Connect Freely</h3>
                <p className="step-desc">
                  Exchange thoughts, share favorite tracks, or discover new perspectives. Move to the next person whenever
                  you want with "Next Match".
                </p>
              </div>
            </div>

            {/* Central Action Link */}
            <div style={{ textAlign: 'center', marginTop: '3.5rem' }}>
              <Link to="/auth?mode=guest" className="btn btn-navy btn-lg" id="how-try-guest-btn">
                <UserCheck size={20} />
                <span>Try Instantly as Guest</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ======================================================================
             INTERACTIVE INTERESTS PLAYGROUND SECTION
             ====================================================================== */}
        <section className="section topics-section" id="topics">
          <div className="container">
            <div className="topics-interactive-box">
              <div className="section-badge">
                <Sparkles size={14} />
                <span>Interactive Topic Cloud</span>
              </div>
              <h2 className="section-title" style={{ marginBottom: '0.75rem' }}>
                Pick Topics You Want to Chat About
              </h2>
              <p className="section-desc" style={{ maxWidth: '600px', margin: '0 auto' }}>
                Select some topics below right now. We will carry them directly into your chat session!
              </p>

              {/* Interactive Chips Container */}
              <div className="topics-chips-cloud">
                {INITIAL_CHIPS.map((topic) => {
                  const isActive = selectedTopics.includes(topic);
                  return (
                    <button
                      key={topic}
                      type="button"
                      className={`chip ${isActive ? 'active' : ''}`}
                      onClick={() => toggleTopic(topic)}
                    >
                      {topic === 'Gaming' && '🎮 '}
                      {topic === 'Technology' && '💻 '}
                      {topic === 'Music' && '🎵 '}
                      {topic === 'Anime' && '✨ '}
                      {topic === 'Movies' && '🎬 '}
                      {topic === 'Sports' && '⚽ '}
                      {topic === 'Books' && '📚 '}
                      {topic === 'Coding' && '⚡ '}
                      {topic === 'Travel' && '✈️ '}
                      {topic === 'Art' && '🎨 '}
                      {topic === 'Fitness' && '💪 '}
                      {topic === 'Photography' && '📷 '}
                      {topic}
                    </button>
                  );
                })}
              </div>

              <div className="topic-selection-cta">
                <div className="selection-counter-text">
                  {selectedTopics.length} {selectedTopics.length === 1 ? 'topic' : 'topics'} selected
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={handleStartWithTopics}
                >
                  <span>Start Chatting with Selected Topics</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ======================================================================
           FOOTER
           ====================================================================== */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            {/* Brand Column */}
            <div className="footer-brand">
              <div className="brand-logo">
                <div className="brand-icon">
                  <MessageSquare size={20} />
                </div>
                <div className="brand-text">Ping<span>Space</span></div>
              </div>
              <p>
                A modern, privacy-focused random chat web application refactored to React (Vite) and Node.js + Express + MongoDB.
              </p>
            </div>

            {/* Navigation Links Column */}
            <div>
              <h4 className="footer-heading">Navigation</h4>
              <div className="footer-links">
                <Link to="/" className="footer-link">Home</Link>
                <a href="#features" className="footer-link">Features</a>
                <a href="#how-it-works" className="footer-link">How It Works</a>
                <a href="#topics" className="footer-link">Topic Cloud</a>
              </div>
            </div>

            {/* App Pages Column */}
            <div>
              <h4 className="footer-heading">Application</h4>
              <div className="footer-links">
                <Link to="/chat" className="footer-link">Chat Room</Link>
                <Link to="/auth?mode=login" className="footer-link">Log In</Link>
                <Link to="/auth?mode=register" className="footer-link">Create Account</Link>
                <Link to="/auth?mode=guest" className="footer-link">Guest Session</Link>
              </div>
            </div>

            {/* Project Info Column */}
            <div>
              <h4 className="footer-heading">Technologies</h4>
              <div className="footer-links">
                <span className="footer-link">React (Vite) Frontend</span>
                <span className="footer-link">Node.js &amp; Express API</span>
                <span className="footer-link">MongoDB Authentication</span>
                <span className="footer-link">LocalStorage Chat Isolation</span>
              </div>
            </div>
          </div>

          {/* Footer Bottom Bar */}
          <div className="footer-bottom">
            <div>
              &copy; 2026 PingSpace Project. Built with React, Node.js &amp; MongoDB.
            </div>
            <div>
              <a href="#top" className="btn btn-ghost btn-sm" style={{ color: '#94A3B8' }}>
                <span>Back to top</span>
                <ArrowUp size={14} />
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Toast Notification */}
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

export default Landing;
