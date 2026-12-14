import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  MessageSquare,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  User,
  Key,
  AtSign,
  CheckCheck,
  UserPlus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Auth = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, login, register, loginAsGuest } = useAuth();
  const isRedirectingRef = useRef(false);
  const guestHandledRef = useRef(false);

  // Mode: 'login' | 'register'
  const [mode, setMode] = useState('login');

  // If already authenticated (and not mid-transition toast), redirect to /chat
  useEffect(() => {
    if (user && !isRedirectingRef.current) {
      navigate('/chat', { replace: true });
    }
  }, [user, navigate]);

  // Read URL query parameters (?mode=register, ?mode=guest, ?mode=login)
  useEffect(() => {
    const urlMode = searchParams.get('mode');
    if (urlMode === 'register') {
      setMode('register');
    } else if (urlMode === 'guest') {
      // Guard against React StrictMode double-invocation creating duplicate guest IDs
      if (!user && !guestHandledRef.current) {
        guestHandledRef.current = true;
        handleGuestLogin();
      }
    } else {
      setMode('login');
    }
  }, [searchParams, user]);

  // Global Alert State
  const [alert, setAlert] = useState(null); // { type: 'success'|'error', message: '' }

  // Field errors
  const [errors, setErrors] = useState({});

  // Password visibility states
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);

  // Login Form State
  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
    remember: true
  });
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  // Register Form State
  const [regForm, setRegForm] = useState({
    displayName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    termsAccepted: false
  });
  const [regSubmitting, setRegSubmitting] = useState(false);

  // Password Strength State
  const [passStrength, setPassStrength] = useState({ score: 0, text: 'Password strength', fill: '0%', color: '#E2E8F0' });

  // Calculate password strength
  const handleRegPasswordChange = (e) => {
    const val = e.target.value;
    setRegForm((prev) => ({ ...prev, password: val }));

    if (errors['reg-password']) {
      setErrors((prev) => ({ ...prev, 'reg-password': '' }));
    }

    if (!val) {
      setPassStrength({ score: 0, text: 'Password strength', fill: '0%', color: '#E2E8F0' });
      return;
    }

    let score = 0;
    if (val.length >= 6) score++;
    if (val.length >= 10) score++;
    if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;

    if (score <= 1) {
      setPassStrength({ score, text: 'Weak password (try adding numbers or symbols)', fill: '25%', color: '#EF4444' });
    } else if (score <= 3) {
      setPassStrength({ score, text: 'Moderate password', fill: '60%', color: '#F59E0B' });
    } else {
      setPassStrength({ score, text: 'Strong password! 🔒', fill: '100%', color: '#22C55E' });
    }
  };

  // Autofill demo accounts
  const autofillDemoAccount = (email, pass) => {
    setLoginForm((prev) => ({ ...prev, email, password: pass }));
    setErrors({});
    setAlert({
      type: 'info',
      message: `Populated test credentials for ${email}. Click Sign In!`
    });
  };

  // Guest login
  const handleGuestLogin = () => {
    setAlert(null);
    isRedirectingRef.current = true;
    const guestUser = loginAsGuest();
    setAlert({
      type: 'success',
      message: `Guest session initialized as ${guestUser.displayName}! Entering chat...`
    });
    setTimeout(() => {
      navigate('/chat?auto=true', { replace: true });
    }, 650);
  };

  // Validate Login Form
  const validateLogin = () => {
    const errs = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!loginForm.email.trim()) {
      errs['login-email'] = 'Email address is required.';
    } else if (!emailRegex.test(loginForm.email.trim())) {
      errs['login-email'] = 'Please enter a valid email address.';
    }

    if (!loginForm.password) {
      errs['login-password'] = 'Password is required.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Handle Login Submit
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setAlert(null);

    if (!validateLogin()) return;

    setLoginSubmitting(true);
    isRedirectingRef.current = true;
    const result = await login(loginForm.email, loginForm.password);
    setLoginSubmitting(false);

    if (result.success) {
      setAlert({
        type: 'success',
        message: `Welcome back, ${result.user.displayName || result.user.username}! Redirecting to chat...`
      });
      setTimeout(() => {
        navigate('/chat?auto=true', { replace: true });
      }, 700);
    } else {
      isRedirectingRef.current = false;
      setAlert({
        type: 'error',
        message: result.message || 'Invalid email or password.'
      });
      setErrors((prev) => ({ ...prev, 'login-password': 'Incorrect credentials.' }));
    }
  };

  // Validate Register Form
  const validateRegister = () => {
    const errs = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;

    if (!regForm.displayName.trim()) {
      errs['reg-displayname'] = 'Display name is required.';
    } else if (regForm.displayName.trim().length < 2) {
      errs['reg-displayname'] = 'Display name must be at least 2 characters.';
    }

    if (!regForm.username.trim()) {
      errs['reg-username'] = 'Username is required.';
    } else if (!usernameRegex.test(regForm.username.trim())) {
      errs['reg-username'] = 'Username must be 3-20 characters (letters, numbers, underscore).';
    }

    if (!regForm.email.trim()) {
      errs['reg-email'] = 'Email address is required.';
    } else if (!emailRegex.test(regForm.email.trim())) {
      errs['reg-email'] = 'Please enter a valid email address.';
    }

    if (!regForm.password) {
      errs['reg-password'] = 'Password is required.';
    } else if (regForm.password.length < 6) {
      errs['reg-password'] = 'Password must be at least 6 characters.';
    }

    if (!regForm.confirmPassword) {
      errs['reg-confirm-password'] = 'Please confirm your password.';
    } else if (regForm.password !== regForm.confirmPassword) {
      errs['reg-confirm-password'] = 'Passwords do not match.';
    }

    if (!regForm.termsAccepted) {
      errs['reg-terms'] = 'You must accept the Community Guidelines to continue.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Handle Register Submit
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setAlert(null);

    if (!validateRegister()) return;

    let pendingInterests;
    try {
      const parsed = JSON.parse(localStorage.getItem('pingspace_pending_interests') || 'null');
      if (Array.isArray(parsed) && parsed.length > 0) pendingInterests = parsed;
    } catch {}

    setRegSubmitting(true);
    isRedirectingRef.current = true;
    const result = await register({
      displayName: regForm.displayName.trim(),
      username: regForm.username.trim(),
      email: regForm.email.trim(),
      password: regForm.password,
      ...(pendingInterests ? { interests: pendingInterests } : {})
    });
    setRegSubmitting(false);

    if (result.success) {
      setAlert({
        type: 'success',
        message: 'Account created successfully! Preparing your chat space...'
      });
      setTimeout(() => {
        navigate('/chat?auto=true', { replace: true });
      }, 700);
    } else {
      isRedirectingRef.current = false;
      setAlert({
        type: 'error',
        message: result.message || 'Unable to register account.'
      });
      if (result.message?.toLowerCase().includes('email')) {
        setErrors((prev) => ({ ...prev, 'reg-email': result.message }));
      } else if (result.message?.toLowerCase().includes('username')) {
        setErrors((prev) => ({ ...prev, 'reg-username': result.message }));
      }
    }
  };

  return (
    <div className="auth-page">
      {/* Top Simple Brand Header */}
      <header className="auth-header">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Link to="/" className="brand-logo" aria-label="PingSpace Home">
            <div className="brand-icon">
              <MessageSquare size={20} />
            </div>
            <div className="brand-text">Ping<span>Space</span></div>
          </Link>
          <Link to="/" className="btn btn-ghost btn-sm" id="auth-back-home-btn">
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      {/* Main Auth Container */}
      <main className="auth-main">
        <div className="auth-card-container">
          <div className="auth-card">
            {/* Tab Navigation: Sign In vs Create Account */}
            <div className="auth-tabs" role="tablist">
              <button
                type="button"
                className={`auth-tab-btn ${mode === 'login' ? 'active' : ''}`}
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => {
                  setMode('login');
                  setAlert(null);
                  setErrors({});
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`auth-tab-btn ${mode === 'register' ? 'active' : ''}`}
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => {
                  setMode('register');
                  setAlert(null);
                  setErrors({});
                }}
              >
                Create Account
              </button>
            </div>

            {/* Global Inline Feedback Alert */}
            {alert && (
              <div
                className={`auth-alert-banner ${alert.type}`}
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                role="alert"
                aria-live="polite"
              >
                {alert.type === 'success' ? (
                  <CheckCircle2 size={18} style={{ flexShrink: 0, color: '#22C55E' }} />
                ) : (
                  <AlertCircle size={18} style={{ flexShrink: 0, color: '#EF4444' }} />
                )}
                <span>{alert.message}</span>
              </div>
            )}

            {/* ================================================================
                 LOGIN FORM PANEL
                 ================================================================ */}
            {mode === 'login' && (
              <div id="login-form-panel" role="tabpanel">
                <h1 className="auth-title">Welcome back</h1>
                <p className="auth-subtitle">Sign in to your account or jump in as a guest.</p>

                <form onSubmit={handleLoginSubmit} noValidate>
                  {/* Email Field */}
                  <div className="form-group">
                    <label htmlFor="login-email" className="form-label">Email Address</label>
                    <div className="input-wrapper">
                      <span className="input-icon-prefix">
                        <Mail size={16} />
                      </span>
                      <input
                        type="email"
                        id="login-email"
                        className={`form-input ${errors['login-email'] ? 'is-invalid' : ''}`}
                        placeholder="e.g. alex@example.com"
                        value={loginForm.email}
                        onChange={(e) => {
                          setLoginForm((prev) => ({ ...prev, email: e.target.value }));
                          if (errors['login-email']) setErrors((prev) => ({ ...prev, 'login-email': '' }));
                        }}
                        autoComplete="email"
                        required
                      />
                    </div>
                    {errors['login-email'] && (
                      <span className="field-error-msg">{errors['login-email']}</span>
                    )}
                  </div>

                  {/* Password Field with Show/Hide Toggle */}
                  <div className="form-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label htmlFor="login-password" className="form-label">Password</label>
                    </div>
                    <div className="input-wrapper">
                      <span className="input-icon-prefix">
                        <Lock size={16} />
                      </span>
                      <input
                        type={showLoginPassword ? 'text' : 'password'}
                        id="login-password"
                        className={`form-input ${errors['login-password'] ? 'is-invalid' : ''}`}
                        placeholder="Enter your password"
                        value={loginForm.password}
                        onChange={(e) => {
                          setLoginForm((prev) => ({ ...prev, password: e.target.value }));
                          if (errors['login-password']) setErrors((prev) => ({ ...prev, 'login-password': '' }));
                        }}
                        autoComplete="current-password"
                        required
                      />
                      <button
                        type="button"
                        className="password-toggle-btn"
                        aria-label="Toggle password visibility"
                        onClick={() => setShowLoginPassword((prev) => !prev)}
                      >
                        {showLoginPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {errors['login-password'] && (
                      <span className="field-error-msg">{errors['login-password']}</span>
                    )}
                  </div>

                  {/* Remember me checkbox */}
                  <label className="checkbox-group">
                    <input
                      type="checkbox"
                      id="login-remember"
                      checked={loginForm.remember}
                      onChange={(e) => setLoginForm((prev) => ({ ...prev, remember: e.target.checked }))}
                    />
                    <span>Remember me on this browser</span>
                  </label>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="btn btn-primary auth-submit-btn"
                    disabled={loginSubmitting}
                  >
                    <span>{loginSubmitting ? 'Signing In...' : 'Sign In to PingSpace'}</span>
                    <LogIn size={18} />
                  </button>
                </form>

                {/* Divider */}
                <div className="auth-divider">Or continue with</div>

                {/* Continue as Guest Button */}
                <button
                  type="button"
                  className="guest-access-btn"
                  onClick={handleGuestLogin}
                >
                  <User size={18} style={{ color: 'var(--primary)' }} />
                  <span>Continue as Guest (No Sign Up Needed)</span>
                </button>

                {/* Pre-filled Demo Accounts for viva evaluation */}
                <div className="demo-accounts-helper">
                  <div className="demo-helper-title">
                    <Key size={14} />
                    <span>One-Click Test Accounts</span>
                  </div>
                  <div className="demo-chips-row">
                    <button
                      type="button"
                      className="demo-chip"
                      onClick={() => autofillDemoAccount('alex@example.com', 'password123')}
                    >
                      <span>👤 Alex (Gaming/Tech)</span>
                    </button>
                    <button
                      type="button"
                      className="demo-chip"
                      onClick={() => autofillDemoAccount('sarah@example.com', 'pingspace2026')}
                    >
                      <span>👤 Sarah (Movies/Books)</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ================================================================
                 REGISTRATION FORM PANEL
                 ================================================================ */}
            {mode === 'register' && (
              <div id="register-form-panel" role="tabpanel">
                <h1 className="auth-title">Create your account</h1>
                <p className="auth-subtitle">Join PingSpace to save your tags and chat preferences.</p>

                <form onSubmit={handleRegisterSubmit} noValidate>
                  {/* Display Name */}
                  <div className="form-group">
                    <label htmlFor="reg-displayname" className="form-label">Display Name</label>
                    <div className="input-wrapper">
                      <span className="input-icon-prefix">
                        <User size={16} />
                      </span>
                      <input
                        type="text"
                        id="reg-displayname"
                        className={`form-input ${errors['reg-displayname'] ? 'is-invalid' : ''}`}
                        placeholder="e.g. Jordan Blake"
                        value={regForm.displayName}
                        onChange={(e) => {
                          setRegForm((prev) => ({ ...prev, displayName: e.target.value }));
                          if (errors['reg-displayname']) setErrors((prev) => ({ ...prev, 'reg-displayname': '' }));
                        }}
                        autoComplete="name"
                        required
                      />
                    </div>
                    {errors['reg-displayname'] && (
                      <span className="field-error-msg">{errors['reg-displayname']}</span>
                    )}
                  </div>

                  {/* Username */}
                  <div className="form-group">
                    <label htmlFor="reg-username" className="form-label">Username</label>
                    <div className="input-wrapper">
                      <span className="input-icon-prefix">
                        <AtSign size={16} />
                      </span>
                      <input
                        type="text"
                        id="reg-username"
                        className={`form-input ${errors['reg-username'] ? 'is-invalid' : ''}`}
                        placeholder="e.g. jordan_b (letters, numbers, _)"
                        value={regForm.username}
                        onChange={(e) => {
                          setRegForm((prev) => ({ ...prev, username: e.target.value }));
                          if (errors['reg-username']) setErrors((prev) => ({ ...prev, 'reg-username': '' }));
                        }}
                        autoComplete="username"
                        required
                      />
                    </div>
                    {errors['reg-username'] && (
                      <span className="field-error-msg">{errors['reg-username']}</span>
                    )}
                  </div>

                  {/* Email */}
                  <div className="form-group">
                    <label htmlFor="reg-email" className="form-label">Email Address</label>
                    <div className="input-wrapper">
                      <span className="input-icon-prefix">
                        <Mail size={16} />
                      </span>
                      <input
                        type="email"
                        id="reg-email"
                        className={`form-input ${errors['reg-email'] ? 'is-invalid' : ''}`}
                        placeholder="e.g. jordan@example.com"
                        value={regForm.email}
                        onChange={(e) => {
                          setRegForm((prev) => ({ ...prev, email: e.target.value }));
                          if (errors['reg-email']) setErrors((prev) => ({ ...prev, 'reg-email': '' }));
                        }}
                        autoComplete="email"
                        required
                      />
                    </div>
                    {errors['reg-email'] && (
                      <span className="field-error-msg">{errors['reg-email']}</span>
                    )}
                  </div>

                  {/* Password */}
                  <div className="form-group">
                    <label htmlFor="reg-password" className="form-label">Password</label>
                    <div className="input-wrapper">
                      <span className="input-icon-prefix">
                        <Lock size={16} />
                      </span>
                      <input
                        type={showRegPassword ? 'text' : 'password'}
                        id="reg-password"
                        className={`form-input ${errors['reg-password'] ? 'is-invalid' : ''}`}
                        placeholder="At least 6 characters"
                        value={regForm.password}
                        onChange={handleRegPasswordChange}
                        autoComplete="new-password"
                        required
                      />
                      <button
                        type="button"
                        className="password-toggle-btn"
                        aria-label="Toggle password visibility"
                        onClick={() => setShowRegPassword((prev) => !prev)}
                      >
                        {showRegPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>

                    {/* Strength meter bar */}
                    <div className="password-strength-container">
                      <div className="password-strength-bar">
                        <div
                          className="password-strength-fill"
                          style={{
                            width: passStrength.fill,
                            backgroundColor: passStrength.color
                          }}
                        />
                      </div>
                      <span className="password-strength-text">{passStrength.text}</span>
                    </div>

                    {errors['reg-password'] && (
                      <span className="field-error-msg">{errors['reg-password']}</span>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div className="form-group">
                    <label htmlFor="reg-confirm-password" className="form-label">Confirm Password</label>
                    <div className="input-wrapper">
                      <span className="input-icon-prefix">
                        <CheckCheck size={16} />
                      </span>
                      <input
                        type={showRegConfirmPassword ? 'text' : 'password'}
                        id="reg-confirm-password"
                        className={`form-input ${errors['reg-confirm-password'] ? 'is-invalid' : ''}`}
                        placeholder="Re-type your password"
                        value={regForm.confirmPassword}
                        onChange={(e) => {
                          setRegForm((prev) => ({ ...prev, confirmPassword: e.target.value }));
                          if (errors['reg-confirm-password']) setErrors((prev) => ({ ...prev, 'reg-confirm-password': '' }));
                        }}
                        autoComplete="new-password"
                        required
                      />
                      <button
                        type="button"
                        className="password-toggle-btn"
                        aria-label="Toggle confirm password visibility"
                        onClick={() => setShowRegConfirmPassword((prev) => !prev)}
                      >
                        {showRegConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {errors['reg-confirm-password'] && (
                      <span className="field-error-msg">{errors['reg-confirm-password']}</span>
                    )}
                  </div>

                  {/* Terms acceptance checkbox */}
                  <label className="checkbox-group">
                    <input
                      type="checkbox"
                      id="reg-terms"
                      checked={regForm.termsAccepted}
                      onChange={(e) => {
                        setRegForm((prev) => ({ ...prev, termsAccepted: e.target.checked }));
                        if (errors['reg-terms']) setErrors((prev) => ({ ...prev, 'reg-terms': '' }));
                      }}
                      required
                    />
                    <span>I agree to the Community Guidelines and Terms of Friendly Use.</span>
                  </label>
                  {errors['reg-terms'] && (
                    <span className="field-error-msg" style={{ marginTop: '-1rem', marginBottom: '0.8rem' }}>
                      {errors['reg-terms']}
                    </span>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="btn btn-primary auth-submit-btn"
                    disabled={regSubmitting}
                  >
                    <span>{regSubmitting ? 'Creating Account...' : 'Create Account'}</span>
                    <UserPlus size={18} />
                  </button>
                </form>

                <p style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--navy-700)' }}>
                  Already have an account?{' '}
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ color: 'var(--primary)', fontWeight: 600, padding: '0 4px', cursor: 'pointer' }}
                    onClick={() => {
                      setMode('login');
                      setAlert(null);
                      setErrors({});
                    }}
                  >
                    Sign In
                  </button>
                </p>
              </div>
            )}

            {/* Academic Notice */}
            <p className="edu-notice">
              <strong>Notice:</strong> Authentication is powered by MongoDB + JWT backend API. Chats are isolated client-side via namespaced <code>localStorage</code>.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Auth;
