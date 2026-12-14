import { useState, useEffect, useCallback } from 'react';

const DEFAULT_INTERESTS = ['Gaming', 'Technology', 'Music'];
export const PENDING_INTERESTS_KEY = 'pingspace_pending_interests';

const parseInterestArray = (raw) => {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
};

const resolveInitialInterests = (userId, interestsKey, fallbackInterests) => {
  const saved = parseInterestArray(localStorage.getItem(interestsKey));
  if (saved) return saved;

  const pending = parseInterestArray(localStorage.getItem(PENDING_INTERESTS_KEY));
  if (pending) {
    if (userId) {
      try {
        localStorage.setItem(interestsKey, JSON.stringify(pending));
        localStorage.removeItem(PENDING_INTERESTS_KEY);
      } catch {}
    }
    return pending;
  }

  if (Array.isArray(fallbackInterests) && fallbackInterests.length > 0) {
    return fallbackInterests;
  }

  return DEFAULT_INTERESTS;
};

/**
 * Custom hook to isolate and manage chat message history and interest preferences
 * in browser localStorage namespaced by the active user's ID.
 *
 * @param {string|number} userId - Logged-in user's identifier
 * @param {string[]} [fallbackInterests] - Optional user profile interests fallback
 */
export const useLocalChats = (userId, fallbackInterests) => {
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

  // Load initial interests from localStorage -> pending -> profile -> default
  const [selectedInterests, setSelectedInterestsState] = useState(() =>
    resolveInitialInterests(userId, INTERESTS_KEY, fallbackInterests)
  );

  // Re-sync when userId changes
  useEffect(() => {
    try {
      const storedMessages = localStorage.getItem(CHATS_KEY);
      setMessagesState(storedMessages ? JSON.parse(storedMessages) : []);

      setSelectedInterestsState(
        resolveInitialInterests(userId, INTERESTS_KEY, fallbackInterests)
      );
    } catch (err) {
      console.warn(`[useLocalChats] Error switching user context to ${safeId}:`, err);
    }
  }, [userId, safeId, CHATS_KEY, INTERESTS_KEY]);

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
   * Update selected interests and save to namespaced key (and pending key if unauthenticated)
   */
  const saveInterests = useCallback((interests) => {
    setSelectedInterestsState(interests);
    try {
      localStorage.setItem(INTERESTS_KEY, JSON.stringify(interests));
      if (!userId) {
        localStorage.setItem(PENDING_INTERESTS_KEY, JSON.stringify(interests));
      }
    } catch (err) {
      console.error(`[useLocalChats] Error saving interests to ${INTERESTS_KEY}:`, err);
    }
  }, [userId, INTERESTS_KEY]);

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
