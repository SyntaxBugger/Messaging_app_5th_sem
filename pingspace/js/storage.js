/**
 * PingSpace - Browser Storage Management Module (storage.js)
 * 
 * Provides a clean, error-resilient abstraction layer over browser localStorage.
 * Handles user persistence, authentication sessions, interest preferences,
 * and demo accounts initialization.
 * 
 * College Project Requirement: Demonstrates JSON.stringify(), JSON.parse(),
 * localStorage API, error handling with try/catch, and modular JavaScript objects.
 */

// Keys used in localStorage
const STORAGE_KEYS = {
  USERS: 'pingspace_users',
  CURRENT_USER: 'pingspace_current_user',
  SAVED_INTERESTS: 'pingspace_saved_interests',
  SETTINGS: 'pingspace_settings'
};

// Initial demo accounts seeded for testing and viva presentation
const DEFAULT_DEMO_ACCOUNTS = [
  {
    id: 'user_alex_demo',
    displayName: 'Alex Rivers',
    username: 'alex_rivers',
    email: 'alex@example.com',
    password: 'password123',
    interests: ['Gaming', 'Technology', 'Music', 'Anime'],
    avatarInitials: 'AR',
    avatarColor: '#7566F5',
    createdAt: '2026-01-15T10:00:00.000Z',
    isGuest: false
  },
  {
    id: 'user_sarah_demo',
    displayName: 'Sarah Miller',
    username: 'sarah_m',
    email: 'sarah@example.com',
    password: 'pingspace2026',
    interests: ['Movies', 'Books', 'Music', 'Art'],
    avatarInitials: 'SM',
    avatarColor: '#10B981',
    createdAt: '2026-02-01T14:30:00.000Z',
    isGuest: false
  }
];

// Reusable storage helper object
const Storage = {
  /**
   * Safely retrieve and parse a JSON item from localStorage.
   * @param {string} key - localStorage key
   * @param {*} defaultValue - Fallback value if key doesn't exist or error occurs
   * @returns {*} Parsed value or defaultValue
   */
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      if (item === null || item === undefined) {
        return defaultValue;
      }
      return JSON.parse(item);
    } catch (error) {
      console.warn(`[Storage.get] Error reading "${key}":`, error);
      return defaultValue;
    }
  },

  /**
   * Safely stringify and write a value to localStorage.
   * @param {string} key - localStorage key
   * @param {*} value - Data to serialize and store
   * @returns {boolean} True on success, false on error (e.g. quota exceeded)
   */
  set(key, value) {
    try {
      const serialized = JSON.stringify(value);
      localStorage.setItem(key, serialized);
      return true;
    } catch (error) {
      console.error(`[Storage.set] Error writing "${key}":`, error);
      return false;
    }
  },

  /**
   * Remove an item from localStorage.
   * @param {string} key - localStorage key
   */
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`[Storage.remove] Error removing "${key}":`, error);
    }
  },

  /**
   * Initialize default seed accounts if this is the first visit.
   * Preserves any existing user accounts.
   */
  initDefaultData() {
    const existingUsers = this.getUsers();
    if (!existingUsers || existingUsers.length === 0) {
      this.set(STORAGE_KEYS.USERS, DEFAULT_DEMO_ACCOUNTS);
      console.log('[Storage] Seeded default demo accounts for viva presentation.');
    }
  },

  /**
   * Get all registered accounts array.
   * @returns {Array<Object>} List of registered users
   */
  getUsers() {
    return this.get(STORAGE_KEYS.USERS, []);
  },

  /**
   * Find a user by their registered email address.
   * Demonstrates Array.prototype.find() and case-insensitive string matching.
   * @param {string} email
   * @returns {Object|null}
   */
  findUserByEmail(email) {
    if (!email) return null;
    const cleanEmail = email.trim().toLowerCase();
    const users = this.getUsers();
    return users.find(u => u.email && u.email.toLowerCase() === cleanEmail) || null;
  },

  /**
   * Find a user by their registered username.
   * @param {string} username
   * @returns {Object|null}
   */
  findUserByUsername(username) {
    if (!username) return null;
    const cleanUsername = username.trim().toLowerCase();
    const users = this.getUsers();
    return users.find(u => u.username && u.username.toLowerCase() === cleanUsername) || null;
  },

  /**
   * Register a new user into localStorage.
   * Checks for duplicate email or username.
   * @param {Object} userData - User details (displayName, username, email, password)
   * @returns {{ success: boolean, message?: string, user?: Object }}
   */
  registerUser(userData) {
    const users = this.getUsers();

    // Check duplicate email
    if (this.findUserByEmail(userData.email)) {
      return { success: false, message: 'An account with this email address already exists.' };
    }

    // Check duplicate username
    if (this.findUserByUsername(userData.username)) {
      return { success: false, message: 'This username is already taken. Please choose another.' };
    }

    // Generate avatar initials from display name
    const initials = userData.displayName
      .trim()
      .split(' ')
      .filter(part => part.length > 0)
      .map(part => part[0].toUpperCase())
      .slice(0, 2)
      .join('') || 'PS';

    // Curated pleasing avatar colors
    const avatarPalette = ['#7566F5', '#3B82F6', '#10B981', '#EC4899', '#F59E0B', '#8B5CF6'];
    const chosenColor = avatarPalette[Math.floor(Math.random() * avatarPalette.length)];

    const newUser = {
      id: 'user_' + Date.now(),
      displayName: userData.displayName.trim(),
      username: userData.username.trim().toLowerCase(),
      email: userData.email.trim().toLowerCase(),
      password: userData.password, // Frontend demo only
      interests: userData.interests || ['Technology', 'Music'],
      avatarInitials: initials,
      avatarColor: chosenColor,
      createdAt: new Date().toISOString(),
      isGuest: false
    };

    // Add to users array and save
    users.push(newUser);
    this.set(STORAGE_KEYS.USERS, users);

    return { success: true, user: newUser };
  },

  /**
   * Validate credentials against stored demo users.
   * @param {string} email
   * @param {string} password
   * @returns {{ success: boolean, user?: Object, message?: string }}
   */
  validateLogin(email, password) {
    const user = this.findUserByEmail(email);
    if (!user) {
      return { success: false, message: 'No registered account found with this email address.' };
    }

    if (user.password !== password) {
      return { success: false, message: 'Incorrect password. Please verify and try again.' };
    }

    return { success: true, user };
  },

  /**
   * Get the currently logged-in user or guest session.
   * @returns {Object|null}
   */
  getCurrentUser() {
    return this.get(STORAGE_KEYS.CURRENT_USER, null);
  },

  /**
   * Save the active user session.
   * @param {Object} user
   */
  setCurrentUser(user) {
    if (!user) {
      this.remove(STORAGE_KEYS.CURRENT_USER);
      return;
    }
    // Store safe user snapshot (exclude password)
    const sessionData = {
      id: user.id,
      displayName: user.displayName,
      username: user.username,
      email: user.email || '',
      interests: user.interests || [],
      avatarInitials: user.avatarInitials || 'PS',
      avatarColor: user.avatarColor || '#7566F5',
      isGuest: Boolean(user.isGuest),
      loggedInAt: new Date().toISOString()
    };
    this.set(STORAGE_KEYS.CURRENT_USER, sessionData);
  },

  /**
   * Create an instant guest session without registration.
   * Generates a random friendly nickname like "Guest_Cosmic42"
   * @returns {Object} Newly created guest session
   */
  createGuestSession() {
    const adjectives = ['Cosmic', 'Swift', 'Chill', 'Curious', 'Sunny', 'Neon', 'Lunar', 'Breezy'];
    const animals = ['Panda', 'Falcon', 'Fox', 'Koala', 'Otter', 'Dolphin', 'Tiger', 'Owl'];
    const randomNum = Math.floor(100 + Math.random() * 900);
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const animal = animals[Math.floor(Math.random() * animals.length)];

    const guestNickname = `Guest_${adj}${animal}${randomNum}`;
    const initials = (adj[0] + animal[0]).toUpperCase();

    const guestUser = {
      id: 'guest_' + Date.now(),
      displayName: guestNickname,
      username: guestNickname.toLowerCase(),
      email: '',
      interests: ['Gaming', 'Music'],
      avatarInitials: initials,
      avatarColor: '#7566F5',
      isGuest: true,
      createdAt: new Date().toISOString()
    };

    this.setCurrentUser(guestUser);
    return guestUser;
  },

  /**
   * Terminate active user session while keeping registered accounts intact.
   */
  logout() {
    this.remove(STORAGE_KEYS.CURRENT_USER);
    console.log('[Storage] Active user session cleared.');
  },

  /**
   * Retrieve saved interests for the current user or guest.
   * @returns {Array<string>}
   */
  getSavedInterests() {
    const currentUser = this.getCurrentUser();
    if (currentUser && Array.isArray(currentUser.interests) && currentUser.interests.length > 0) {
      return currentUser.interests;
    }
    return this.get(STORAGE_KEYS.SAVED_INTERESTS, ['Gaming', 'Music', 'Technology']);
  },

  /**
   * Persist user's selected interests.
   * Updates both global preference and current user session.
   * @param {Array<string>} interests
   */
  saveInterests(interests) {
    if (!Array.isArray(interests)) return;
    this.set(STORAGE_KEYS.SAVED_INTERESTS, interests);

    const currentUser = this.getCurrentUser();
    if (currentUser) {
      currentUser.interests = interests;
      this.setCurrentUser(currentUser);

      // If registered user, update in user list as well
      if (!currentUser.isGuest) {
        const users = this.getUsers();
        const idx = users.findIndex(u => u.id === currentUser.id);
        if (idx !== -1) {
          users[idx].interests = interests;
          this.set(STORAGE_KEYS.USERS, users);
        }
      }
    }
  }
};

// Auto-seed default accounts on module load
Storage.initDefaultData();

// Export to window scope for non-module script tag usage
window.Storage = Storage;
