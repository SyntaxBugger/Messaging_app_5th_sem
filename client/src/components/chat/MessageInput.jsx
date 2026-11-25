import React, { useState, useEffect, useRef } from 'react';
import { Smile, Send, Dices } from 'lucide-react';

const EMOJI_LIST = ['👋', '😄', '🎮', '🎧', '✨', '🔥', '💻', '🚀', '☕', '📚', '🍿', '👾'];

const QUICK_STARTERS = [
  { label: 'Hey! Great to connect 👋', text: 'Hey! Great to connect with you 👋' },
  { label: 'What are you into lately? 🎮', text: 'What are you working on or playing recently? 🎮' },
  { label: 'Music recommendation? 🎧', text: "Favorite song or album you'd recommend? 🎧" },
  { label: 'Where are you from? 🌍', text: 'Where are you chatting in from? 🌍' }
];

const ICEBREAKER_QUESTIONS = [
  "If you could teleport anywhere in the world right now for 1 hour, where would you go? 🌍",
  "Are you more productive at 2 AM or 8 AM? ☕",
  "What is the best movie, anime, or video game soundtrack you've ever heard? 🎧",
  "What’s a hobby or skill you’ve always wanted to try but never had the time? ✨",
  "What’s a controversial opinion or food debate you’re willing to defend? 🍕",
  "What is the most binge-worthy show you couldn't stop watching recently? 🎬",
  "Do you prefer cozy rainy days indoors or sunny adventures outside? 🌧️",
  "If you were given $10,000 that you had to spend in 24 hours, what would you buy? 💳",
  "What video game or movie world would you want to live in for a week? 👾",
  "What’s something that made you genuinely laugh or smile today? 😄",
  "What was the first video game or PC game you ever played? 🎮",
  "If you could instantly master any programming language or instrument, which one? ⚡",
  "What’s your go-to comfort food when you have a long day? 🍜",
  "Cats, dogs, or exotic animals — which do you prefer? 🐾",
  "What is your dream travel destination if budget wasn’t a factor? ✈️"
];

export const MessageInput = ({ onSendMessage, onTypingStart, onTypingStop, disabled }) => {
  const [inputText, setInputText] = useState('');
  const [isEmojiOpen, setIsEmojiOpen] = useState(false);
  const emojiDrawerRef = useRef(null);
  const emojiToggleRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Close emoji popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        emojiDrawerRef.current &&
        !emojiDrawerRef.current.contains(e.target) &&
        emojiToggleRef.current &&
        !emojiToggleRef.current.contains(e.target)
      ) {
        setIsEmojiOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Handle typing detection
  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputText(val);

    if (onTypingStart) {
      onTypingStart();
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      if (onTypingStop) {
        onTypingStop();
      }
    }, 1200);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || disabled) return;

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    if (onTypingStop) {
      onTypingStop();
    }

    onSendMessage(trimmed);
    setInputText('');
    setIsEmojiOpen(false);
    if (inputRef.current) inputRef.current.focus();
  };

  const handleQuickStarter = (starterText) => {
    if (disabled) return;
    onSendMessage(starterText);
    if (inputRef.current) inputRef.current.focus();
  };

  // Roll a random icebreaker into the input box
  const handleRollIcebreaker = () => {
    if (disabled) return;
    let pool = ICEBREAKER_QUESTIONS.filter((q) => q !== inputText);
    if (pool.length === 0) pool = ICEBREAKER_QUESTIONS;
    const randomQuestion = pool[Math.floor(Math.random() * pool.length)];

    setInputText(randomQuestion);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleEmojiClick = (emoji) => {
    setInputText((prev) => prev + emoji);
    if (inputRef.current) inputRef.current.focus();
  };

  return (
    <>
      {/* Quick Conversation Starters Pill Bar + Icebreaker Dice */}
      <div className="active-quick-starters">
        <span style={{ fontSize: '0.725rem', color: '#94A3B8' }}>Ideas:</span>
        <button
          type="button"
          className="starter-pill"
          style={{
            backgroundColor: 'rgba(117, 102, 245, 0.2)',
            color: '#A5B4FC',
            borderColor: 'rgba(117, 102, 245, 0.4)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            fontWeight: 600
          }}
          disabled={disabled}
          onClick={handleRollIcebreaker}
          title="Click to generate a fun random anonymous icebreaker prompt"
        >
          <Dices size={14} style={{ color: 'var(--primary)' }} />
          <span>Roll Icebreaker 🎲</span>
        </button>

        {QUICK_STARTERS.map((item, idx) => (
          <button
            key={idx}
            type="button"
            className="starter-pill"
            disabled={disabled}
            onClick={() => handleQuickStarter(item.text)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Chat Input Form */}
      <form className="chat-input-bar" onSubmit={handleSubmit}>
        {/* Emoji Toggle Button */}
        <button
          ref={emojiToggleRef}
          type="button"
          className="emoji-toggle-btn"
          aria-label="Insert Emoji"
          disabled={disabled}
          onClick={() => setIsEmojiOpen((prev) => !prev)}
        >
          <Smile size={20} />
        </button>

        {/* Emoji Popover Drawer */}
        <div
          ref={emojiDrawerRef}
          className={`emoji-picker-drawer ${isEmojiOpen ? 'open' : ''}`}
        >
          <div className="emoji-grid">
            {EMOJI_LIST.map((emoji) => (
              <button
                key={emoji}
                type="button"
                className="emoji-item"
                onClick={() => handleEmojiClick(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Text Input */}
        <input
          ref={inputRef}
          type="text"
          className="chat-input-field"
          placeholder="Type your message... (Press Enter to send)"
          value={inputText}
          onChange={handleInputChange}
          disabled={disabled}
          maxLength={400}
          autoComplete="off"
        />

        {/* Send Button */}
        <button
          type="submit"
          className="chat-send-btn"
          aria-label="Send message"
          disabled={disabled || !inputText.trim()}
        >
          <Send size={18} />
        </button>
      </form>
    </>
  );
};

export default MessageInput;
