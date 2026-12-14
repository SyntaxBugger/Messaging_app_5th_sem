import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create configured axios instance
export const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach Authorization header if token exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pingspace_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('pingspace_token'));
  const [loading, setLoading] = useState(true);

  // Auto-fetch profile on initial mount
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('pingspace_token');
      const guestSession = localStorage.getItem('pingspace_guest_user');

      if (storedToken) {
        try {
          const res = await api.get('/auth/me');
          if (res.data?.success && res.data?.user) {
            setUser(res.data.user);
          } else {
            // Token invalid or failed
            localStorage.removeItem('pingspace_token');
            setToken(null);
            setUser(null);
          }
        } catch (error) {
          console.warn('[AuthContext] Failed to restore session from token:', error.response?.data?.message || error.message);
          localStorage.removeItem('pingspace_token');
          setToken(null);
          setUser(null);
        }
      } else if (guestSession) {
        try {
          const parsedGuest = JSON.parse(guestSession);
          setUser(parsedGuest);
        } catch (err) {
          localStorage.removeItem('pingspace_guest_user');
          setUser(null);
        }
      }

      setLoading(false);
    };

    initAuth();
  }, []);

  /**
   * Log in user with credentials
   */
  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data?.success) {
        const receivedToken = res.data.token;
        const receivedUser = res.data.user;

        localStorage.setItem('pingspace_token', receivedToken);
        localStorage.removeItem('pingspace_guest_user');

        // Carry over topics picked on Landing before login
        const pendingRaw = localStorage.getItem('pingspace_pending_interests');
        if (pendingRaw) {
          try {
            const parsed = JSON.parse(pendingRaw);
            if (Array.isArray(parsed) && parsed.length > 0 && receivedUser?.id) {
              localStorage.setItem(`pingspace_interests_${receivedUser.id}`, JSON.stringify(parsed));
              localStorage.removeItem('pingspace_pending_interests');
            }
          } catch {}
        }

        setToken(receivedToken);
        setUser(receivedUser);

        return { success: true, user: receivedUser };
      } else {
        return { success: false, message: res.data?.message || 'Login failed.' };
      }
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Network error during login.';
      return { success: false, message };
    }
  };

  /**
   * Register new user account
   */
  const register = async (userData) => {
    try {
      const res = await api.post('/auth/register', userData);
      if (res.data?.success) {
        const receivedToken = res.data.token;
        const receivedUser = res.data.user;

        localStorage.setItem('pingspace_token', receivedToken);
        localStorage.removeItem('pingspace_guest_user');
        if (Array.isArray(receivedUser?.interests) && receivedUser.interests.length > 0 && receivedUser?.id) {
          localStorage.setItem(`pingspace_interests_${receivedUser.id}`, JSON.stringify(receivedUser.interests));
        }
        localStorage.removeItem('pingspace_pending_interests');
        setToken(receivedToken);
        setUser(receivedUser);

        return { success: true, user: receivedUser };
      } else {
        return { success: false, message: res.data?.message || 'Registration failed.' };
      }
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Network error during registration.';
      return { success: false, message };
    }
  };

  /**
   * Initialize instant guest session
   */
  const loginAsGuest = () => {
    const adjectives = ['Cosmic', 'Swift', 'Chill', 'Curious', 'Sunny', 'Neon', 'Lunar', 'Breezy'];
    const animals = ['Panda', 'Falcon', 'Fox', 'Koala', 'Otter', 'Dolphin', 'Tiger', 'Owl'];
    const randomNum = Math.floor(100 + Math.random() * 900);
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const animal = animals[Math.floor(Math.random() * animals.length)];

    const guestNickname = `Guest_${adj}${animal}${randomNum}`;
    const initials = (adj[0] + animal[0]).toUpperCase();

    // Preserve any topics picked on Landing before creating the guest profile
    let initialInterests = ['Gaming', 'Technology', 'Music'];
    const pendingRaw = localStorage.getItem('pingspace_pending_interests') || localStorage.getItem('pingspace_interests_anonymous');
    if (pendingRaw) {
      try {
        const parsed = JSON.parse(pendingRaw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          initialInterests = parsed;
        }
      } catch {}
    }

    const guestId = 'guest_' + Date.now();
    const guestUser = {
      id: guestId,
      displayName: guestNickname,
      username: guestNickname.toLowerCase(),
      email: '',
      interests: initialInterests,
      avatarInitials: initials,
      avatarColor: '#7566F5',
      isGuest: true,
      createdAt: new Date().toISOString()
    };

    localStorage.removeItem('pingspace_token');
    localStorage.removeItem('pingspace_pending_interests');
    localStorage.setItem(`pingspace_interests_${guestId}`, JSON.stringify(initialInterests));
    localStorage.setItem('pingspace_guest_user', JSON.stringify(guestUser));
    setToken(null);
    setUser(guestUser);

    return guestUser;
  };

  /**
   * Update active user profile
   */
  const updateProfile = async (profileData) => {
    try {
      if (user?.isGuest) {
        // Guest mode update locally
        const updated = {
          ...user,
          ...profileData
        };
        if (profileData.displayName) {
          const initials = profileData.displayName
            .trim()
            .split(' ')
            .filter((p) => p.length > 0)
            .map((p) => p[0].toUpperCase())
            .slice(0, 2)
            .join('');
          if (initials) updated.avatarInitials = initials;
        }
        localStorage.setItem('pingspace_guest_user', JSON.stringify(updated));
        setUser(updated);
        return { success: true, user: updated };
      }

      // MongoDB API update for authenticated user
      const res = await api.put('/auth/profile', profileData);
      if (res.data?.success) {
        setUser(res.data.user);
        return { success: true, user: res.data.user };
      } else {
        return { success: false, message: res.data?.message || 'Failed to update profile.' };
      }
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Error updating profile.';
      return { success: false, message };
    }
  };

  /**
   * Terminate active session
   */
  const logout = () => {
    localStorage.removeItem('pingspace_token');
    localStorage.removeItem('pingspace_guest_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        loginAsGuest,
        updateProfile,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
