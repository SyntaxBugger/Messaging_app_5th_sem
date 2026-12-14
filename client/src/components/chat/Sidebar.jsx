import React from 'react';
import { Sliders, UserCheck, Sparkles, SkipForward, PhoneOff, Flag } from 'lucide-react';

export const AVAILABLE_INTERESTS = [
  'Gaming', 'Music', 'Anime', 'Movies',
  'Technology', 'Sports', 'Books', 'Coding',
  'Travel', 'Art', 'Fitness', 'Photography'
];

export const Sidebar = ({
  isOpen,
  selectedInterests,
  onToggleInterest,
  onSelectAllInterests,
  onClearAllInterests,
  strictMatch,
  onToggleStrictMatch,
  connectionState,
  currentMatch,
  chatTimer,
  onFindSomeone,
  onNextMatch,
  onDisconnect,
  onOpenReportModal
}) => {
  return (
    <aside className={`chat-sidebar ${isOpen ? 'mobile-open' : ''}`} id="chat-sidebar">
      {/* Section A: Interest Selection */}
      <div className="sidebar-section">
        <div className="sidebar-title-row">
          <span className="sidebar-title">
            <Sliders size={14} style={{ color: 'var(--primary)' }} />
            <span>Your Interests</span>
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className="sidebar-title-btn"
              onClick={onSelectAllInterests}
              title="Select all interests"
            >
              All
            </button>
            <span style={{ color: 'var(--navy-700)' }}>|</span>
            <button
              type="button"
              className="sidebar-title-btn"
              onClick={onClearAllInterests}
              title="Clear interests"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Dynamic Interest Chips Container */}
        <div className="interests-grid" id="sidebar-interests-container">
          {AVAILABLE_INTERESTS.map((interestName) => {
            const isSelected = selectedInterests.includes(interestName);
            return (
              <button
                key={interestName}
                type="button"
                className={`interest-chip ${isSelected ? 'selected' : ''}`}
                onClick={() => onToggleInterest(interestName)}
              >
                {interestName}
              </button>
            );
          })}
        </div>

        <p className="interests-help-text">
          Weighted matching prioritizes shared topics (1st tag carries extra weight).
        </p>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginTop: '0.65rem',
            fontSize: '0.775rem',
            color: '#CBD5E1',
            cursor: 'pointer',
            userSelect: 'none'
          }}
        >
          <input
            type="checkbox"
            checked={Boolean(strictMatch)}
            onChange={(e) => onToggleStrictMatch && onToggleStrictMatch(e.target.checked)}
            style={{ accentColor: 'var(--primary)', width: '14px', height: '14px', cursor: 'pointer' }}
          />
          <span>Shared topics only (strict mode)</span>
        </label>
      </div>

      {/* Section B: Matched Partner Details Card (Shown when connected) */}
      {connectionState === 'connected' && currentMatch && (
        <div className="sidebar-section" id="sidebar-partner-section">
          <div className="sidebar-title-row">
            <span className="sidebar-title">
              <UserCheck size={14} style={{ color: 'var(--success-accent)' }} />
              <span>Current Match</span>
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: '#94A3B8' }}>
              {chatTimer}
            </span>
          </div>

          <div className="matched-partner-card">
            <div className="partner-header">
              <div
                className="partner-avatar"
                style={{ backgroundColor: currentMatch.avatarColor || '#10B981' }}
              >
                <span>{currentMatch.avatarInitials}</span>
                <span className="avatar-online-dot"></span>
              </div>
              <div>
                <div className="partner-name">{currentMatch.displayName}</div>
                <div className="partner-bio">{currentMatch.bio}</div>
              </div>
            </div>

            <div className="shared-interests-wrap">
              <span className="shared-interests-label">Shared Topics:</span>
              <div className="shared-badges-row">
                {(currentMatch.sharedInterests || []).map((tag) => (
                  <span key={tag} className="shared-badge">
                    ★ {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Section C: Session Control Action Buttons */}
      <div className="sidebar-controls">
        {/* Find Someone (Shown in idle/ready or disconnected state) */}
        {(connectionState === 'ready' || connectionState === 'disconnected') && (
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={onFindSomeone}
          >
            <Sparkles size={18} />
            <span>Find Someone</span>
          </button>
        )}

        {/* Next Match (Shown when connected) */}
        {connectionState === 'connected' && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onNextMatch}
          >
            <SkipForward size={16} />
            <span>Next Match</span>
          </button>
        )}

        {/* Disconnect (Shown when connected) */}
        {connectionState === 'connected' && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onDisconnect}
          >
            <PhoneOff size={16} style={{ color: '#EF4444' }} />
            <span>Disconnect</span>
          </button>
        )}

        {/* Report (Shown when connected) */}
        {connectionState === 'connected' && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ color: '#94A3B8' }}
            onClick={onOpenReportModal}
          >
            <Flag size={14} />
            <span>Report User</span>
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
