import React, { useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  Sliders,
  Search,
  MessageCircle,
  Radar,
  X,
  SkipForward,
  AlertTriangle,
  ShieldCheck,
  SmilePlus
} from 'lucide-react';

const REACTION_EMOJIS = ['👍', '❤️', '😂', '🔥', '😮'];

export const MessageList = ({
  connectionState,
  currentMatch,
  isLiveMatch,
  messages,
  isPartnerTyping,
  searchStatusText,
  showDisconnectedBanner,
  liveUsersCount,
  onFindSomeone,
  onCancelSearch,
  onInstantCompanion,
  onNextMatch,
  onLeaveChat,
  onToggleReaction
}) => {
  const scrollRef = useRef(null);
  const [openPickerMsgId, setOpenPickerMsgId] = useState(null);

  // Auto-scroll to bottom on new messages or typing state change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isPartnerTyping, connectionState]);

  return (
    <main className="chat-main-area">
      {/* ==================================================================
          VIEW 1: IDLE / WELCOME ONBOARDING STATE
          ================================================================== */}
      {connectionState === 'ready' && (
        <div className="chat-welcome-state" id="view-welcome">
          <div className="welcome-card">
            <div className="welcome-icon-ring">
              <Sparkles size={36} />
            </div>

            <h1 className="welcome-title">Ready to meet someone new?</h1>
            <p className="welcome-desc">
              Select what you love in the sidebar and click <strong>Find Someone</strong>. PingSpace will pair you with another user who shares your passions.
              {typeof liveUsersCount === 'number' && liveUsersCount > 0 && (
                <span style={{ display: 'block', marginTop: '0.5rem', color: '#4ADE80', fontSize: '0.825rem', fontWeight: 600 }}>
                  ● {liveUsersCount} {liveUsersCount === 1 ? 'person' : 'people'} currently online
                </span>
              )}
            </p>

            <div className="welcome-steps-summary">
              <div className="welcome-step-item">
                <div className="welcome-step-item-title">
                  <Sliders size={14} style={{ color: 'var(--primary)' }} />
                  <span>1. Pick Topics</span>
                </div>
                <div className="welcome-step-item-desc">Choose one or more interests from the sidebar.</div>
              </div>

              <div className="welcome-step-item">
                <div className="welcome-step-item-title">
                  <Search size={14} style={{ color: '#38BDF8' }} />
                  <span>2. Match Instantly</span>
                </div>
                <div className="welcome-step-item-desc">Smart matching pairs you in seconds.</div>
              </div>

              <div className="welcome-step-item">
                <div className="welcome-step-item-title">
                  <MessageCircle size={14} style={{ color: 'var(--success-accent)' }} />
                  <span>3. Chat Freely</span>
                </div>
                <div className="welcome-step-item-desc">Talk anonymously, skip to the next, or leave anytime.</div>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', maxWidth: '320px' }}
              onClick={onFindSomeone}
            >
              <Sparkles size={20} />
              <span>Start Matching Now</span>
            </button>
          </div>
        </div>
      )}

      {/* ==================================================================
          VIEW 2: SEARCHING / ANIMATED RADAR STATE
          ================================================================== */}
      {connectionState === 'searching' && (
        <div className="chat-searching-state" id="view-searching">
          <div className="radar-wrapper">
            <div className="radar-circle"></div>
            <div className="radar-circle"></div>
            <div className="radar-circle"></div>
            <div className="radar-pulse-wave"></div>
            <div className="radar-pulse-wave"></div>
            <div className="radar-center-node">
              <Radar size={26} />
            </div>
          </div>

          <h2 className="searching-title">Finding Someone Interesting...</h2>
          <p className="searching-subtitle">{searchStatusText}</p>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancelSearch}
            >
              <X size={16} />
              <span>Cancel Search</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={onInstantCompanion}
            >
              <Sparkles size={16} />
              <span>Match Now</span>
            </button>
          </div>
        </div>
      )}

      {/* ==================================================================
          VIEW 3: CONNECTED / ACTIVE CHAT OR DISCONNECTED VIEW
          ================================================================== */}
      {(connectionState === 'connected' || connectionState === 'disconnected') && currentMatch && (
        <div className="chat-active-state" id="view-active">
          {/* Active Chat Header Bar */}
          <div className="active-chat-header">
            <div className="active-chat-partner-info">
              <div
                className="mockup-avatar"
                style={{
                  width: '36px',
                  height: '36px',
                  fontSize: '0.85rem',
                  backgroundColor: currentMatch.avatarColor || '#10B981'
                }}
              >
                <span>{currentMatch.avatarInitials}</span>
                <span className="status-indicator"></span>
              </div>
              <div>
                <div className="active-chat-name">{currentMatch.displayName}</div>
                <div className="active-chat-meta">
                  Shared topics: {(currentMatch.sharedInterests || []).join(', ')}
                </div>
              </div>
            </div>

            <div className="active-chat-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onNextMatch}
              >
                <SkipForward size={14} />
                <span>Next Match</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ color: '#F87171' }}
                onClick={onLeaveChat}
              >
                <X size={14} />
                <span>Leave</span>
              </button>
            </div>
          </div>

          {/* Disconnected Notification Banner */}
          {showDisconnectedBanner && (
            <div className="chat-disconnected-banner" style={{ display: 'flex' }}>
              <div className="disconnect-text-wrap">
                <AlertTriangle size={18} />
                <span>Chat ended. You or your partner disconnected.</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={onFindSomeone}
                >
                  <span>Find New Match</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={onLeaveChat}
                >
                  <span>Leave</span>
                </button>
              </div>
            </div>
          )}

          {/* Message History Scroll Area */}
          <div className="messages-scroll-area" ref={scrollRef}>
            {/* System Welcome Pill */}
            <div className="chat-system-pill">
              <ShieldCheck size={14} style={{ color: 'var(--success-accent)' }} />
              <span>
                {isLiveMatch
                  ? 'Connected to a live peer! Messages are ephemeral and private.'
                  : 'Connected with a smart companion! Respect community guidelines.'}
              </span>
            </div>

            {/* Render Messages */}
            {messages.map((msg, index) => {
              const isOutgoing = msg.sender === 'user';
              const reactionEntries = Object.entries(msg.reactions || {}).filter(
                ([, state]) => state && (state.user || state.partner)
              );

              return (
                <div
                  key={msg.id || index}
                  className={`chat-message-row ${isOutgoing ? 'outgoing' : 'incoming'}`}
                >
                  {!isOutgoing && (
                    <div
                      className="message-avatar-small"
                      style={{ backgroundColor: currentMatch.avatarColor || '#10B981' }}
                    >
                      {currentMatch.avatarInitials || 'P'}
                    </div>
                  )}

                  <div className="message-body-wrap">
                    <span className="message-sender-name">
                      {isOutgoing ? 'You' : currentMatch.displayName}
                    </span>

                    <div className="message-bubble-wrap">
                      <div className="message-bubble">{msg.text}</div>

                      {connectionState === 'connected' && onToggleReaction && (
                        <>
                          <button
                            type="button"
                            className="reaction-trigger-btn"
                            aria-label="Add emoji reaction"
                            title="React to message"
                            onClick={() =>
                              setOpenPickerMsgId((prev) => (prev === msg.id ? null : msg.id))
                            }
                          >
                            <SmilePlus size={14} />
                          </button>

                          <div
                            className={`reaction-picker-hover ${openPickerMsgId === msg.id ? 'open' : ''}`}
                            role="toolbar"
                            aria-label="Message reactions"
                          >
                            {REACTION_EMOJIS.map((emoji) => (
                              <button
                                key={emoji}
                                type="button"
                                className="reaction-btn-mini"
                                onClick={() => {
                                  onToggleReaction(msg.id, emoji);
                                  setOpenPickerMsgId(null);
                                }}
                                title={`React with ${emoji}`}
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>

                    {reactionEntries.length > 0 && (
                      <div className="message-reactions-row">
                        {reactionEntries.map(([emoji, state]) => {
                          const count = (state.user ? 1 : 0) + (state.partner ? 1 : 0);
                          return (
                            <button
                              key={emoji}
                              type="button"
                              className={`reaction-pill ${state.user ? 'active' : ''}`}
                              disabled={connectionState !== 'connected'}
                              onClick={() => onToggleReaction && onToggleReaction(msg.id, emoji)}
                            >
                              <span>{emoji}</span>
                              {count > 1 && <span>{count}</span>}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="message-footer-meta">
                      <span>{msg.timestamp}</span>
                      {isOutgoing && <span className="read-checkmarks">✓✓</span>}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Simulated Typing Indicator */}
            {isPartnerTyping && (
              <div className="chat-typing-row" style={{ display: 'flex' }}>
                <span>{currentMatch.displayName}</span> is typing
                <div className="chat-typing-dots">
                  <span className="typing-dot"></span>
                  <span className="typing-dot"></span>
                  <span className="typing-dot"></span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
};

export default MessageList;
