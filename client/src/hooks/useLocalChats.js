import { useState, useEffect, useCallback } from 'react';

const DEFAULT_INTERESTS = ['Gaming', 'Technology', 'Music'];

/**
 * Custom hook to isolate and manage chat message history and interest preferences
 * in browser localStorage namespaced by the active user's ID.
 *
 * @param {string|number} userId - Logged-in user's identifier
 */
export const useLocalChats = (userId) => {
  const safeId = userId || 'anonymous';
  const CHATS_KEY = `pingspace_chats_${safeId}`;
  const INTERESTS_KEY = `pingspace_interests_${safeId}`;

  // Load initial messages from localStorage
  const [messages, setMessagesState] = useState(() => {
    try {
      const stored = localStorage.getItem(CHATS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (err) {
      console.warn(`[useLocalChats] Error loading chats for ${safeId}:`, err);
      return [];
    }
  });

  // Load initial interests from localStorage
  const [selectedInterests, setSelectedInterestsState] = useState(() => {
    try {
      const stored = localStorage.getItem(INTERESTS_KEY);
      return stored ? JSON.parse(stored) : DEFAULT_INTERESTS;
    } catch (err) {
      console.warn(`[useLocalChats] Error loading interests for ${safeId}:`, err);
      return DEFAULT_INTERESTS;
    }
  });

  // Re-sync when userId changes
  useEffect(() => {
    try {
      const storedMessages = localStorage.getItem(CHATS_KEY);
      setMessagesState(storedMessages ? JSON.parse(storedMessages) : []);

      const storedInterests = localStorage.getItem(INTERESTS_KEY);
      setSelectedInterestsState(storedInterests ? JSON.parse(storedInterests) : DEFAULT_INTERESTS);
    } catch (err) {
      console.warn(`[useLocalChats] Error switching user context to ${safeId}:`, err);
    }
  }, [safeId, CHATS_KEY, INTERESTS_KEY]);

  /**
   * Save a single message and update localStorage
   */
  const addMessage = useCallback((msg) => {
    setMessagesState((prev) => {
      const next = [...prev, msg];
      try {
        localStorage.setItem(CHATS_KEY, JSON.stringify(next));
      } catch (err) {
        console.error(`[useLocalChats] Error saving message to ${CHATS_KEY}:`, err);
      }
      return next;
    });
  }, [CHATS_KEY]);

  /**
   * Batch update messages
   */
  const setMessages = useCallback((newMessages) => {
    setMessagesState(newMessages);
    try {
      localStorage.setItem(CHATS_KEY, JSON.stringify(newMessages));
    } catch (err) {
      console.error(`[useLocalChats] Error writing messages to ${CHATS_KEY}:`, err);
    }
  }, [CHATS_KEY]);

  /**
   * Clear all persisted messages for the active user
   */
  const clearMessages = useCallback(() => {
    setMessagesState([]);
    try {
      localStorage.removeItem(CHATS_KEY);
    } catch (err) {
      console.error(`[useLocalChats] Error clearing ${CHATS_KEY}:`, err);
    }
  }, [CHATS_KEY]);

  /**
   * Toggle an emoji reaction on a specific message for an actor ('user' | 'partner')
   */
  const toggleReaction = useCallback((messageId, emoji, actor = 'user') => {
    setMessagesState((prev) => {
      const next = prev.map((msg) => {
        if (msg.id !== messageId) return msg;
        const currentReactions = { ...(msg.reactions || {}) };
        const entry = { user: false, partner: false, ...(currentReactions[emoji] || {}) };
        entry[actor] = !entry[actor];

        if (!entry.user && !entry.partner) {
          delete currentReactions[emoji];
        } else {
          currentReactions[emoji] = entry;
        }

        return { ...msg, reactions: currentReactions };
      });

      try {
        localStorage.setItem(CHATS_KEY, JSON.stringify(next));
      } catch (err) {
        console.error(`[useLocalChats] Error saving reaction to ${CHATS_KEY}:`, err);
      }
      return next;
    });
  }, [CHATS_KEY]);

  /**
   * Update selected interests and save to namespaced key
   */
  const saveInterests = useCallback((interests) => {
    setSelectedInterestsState(interests);
    try {
      localStorage.setItem(INTERESTS_KEY, JSON.stringify(interests));
    } catch (err) {
      console.error(`[useLocalChats] Error saving interests to ${INTERESTS_KEY}:`, err);
    }
  }, [INTERESTS_KEY]);

  return {
    messages,
    addMessage,
    setMessages,
    clearMessages,
    toggleReaction,
    selectedInterests,
    saveInterests
  };
};

export default useLocalChats;
