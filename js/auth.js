/**
 * PingSpace - Authentication Script (auth.js)
 * 
 * Handles:
 * 1. Form switching (Login vs Register)
 * 2. Form validation (required fields, regex email, password strength, match, terms)
 * 3. Inline error feedback and global alert banners (No browser alert popups)
 * 4. Password visibility toggling
 * 5. Registration with duplicate email/username checking
 * 6. Login validation against demo accounts
 * 7. Guest session creation
 * 8. Redirection to chat.html
 * 
 * Demonstrates: document.getElementById, addEventListener, form validation,
 * regex matching, classList manipulation, and Storage module interaction.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Check if user is already authenticated
  checkExistingSession();

  // Initialize tabs and form switching
  initAuthTabs();

  // Initialize password visibility toggles
  initPasswordToggles();

  // Initialize password strength listener
  initPasswordStrengthMeter();

  // Initialize form submission handlers
  initAuthForms();

  // Initialize demo accounts quick autofill chips
  initDemoAutofill();

  // Check URL query parameters (e.g., ?mode=register or ?mode=guest)
  handleUrlMode();
});

/**
 * Check if user already has an active session. If so, offer to go to chat.
 */
function checkExistingSession() {
  if (!window.Storage) return;
  const currentUser = window.Storage.getCurrentUser();
  if (currentUser) {
    console.log('[Auth] Active session detected:', currentUser.displayName);
    // Note: User can still re-login or switch accounts if they landed on auth.html intentionally
  }
}

/**
 * --------------------------------------------------------------------------
 * 1. Tab Switching: Sign In vs Create Account
 * --------------------------------------------------------------------------
 */
function initAuthTabs() {
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');
  const loginPanel = document.getElementById('login-form-panel');
  const registerPanel = document.getElementById('register-form-panel');
  const switchToLoginBtn = document.getElementById('switch-to-login-link');

  if (!tabLogin || !tabRegister || !loginPanel || !registerPanel) return;

  function setMode(mode) {
    clearAlert();
    clearAllFieldErrors();

    if (mode === 'register') {
      tabRegister.classList.add('active');
      tabRegister.setAttribute('aria-selected', 'true');
      tabLogin.classList.remove('active');
      tabLogin.setAttribute('aria-selected', 'false');

      registerPanel.style.display = 'block';
      loginPanel.style.display = 'none';

      const firstInput = document.getElementById('reg-displayname');
      if (firstInput) firstInput.focus();
    } else {
      tabLogin.classList.add('active');
      tabLogin.setAttribute('aria-selected', 'true');
      tabRegister.classList.remove('active');
      tabRegister.setAttribute('aria-selected', 'false');

      loginPanel.style.display = 'block';
      registerPanel.style.display = 'none';

      const firstInput = document.getElementById('login-email');
      if (firstInput) firstInput.focus();
    }
  }

  tabLogin.addEventListener('click', () => setMode('login'));
  tabRegister.addEventListener('click', () => setMode('register'));
  if (switchToLoginBtn) {
    switchToLoginBtn.addEventListener('click', () => setMode('login'));
  }

  // Expose switch function
  window.switchAuthMode = setMode;
}

/**
 * --------------------------------------------------------------------------
 * 2. Password Visibility Toggling
 * --------------------------------------------------------------------------
 */
function initPasswordToggles() {
  const toggleButtons = document.querySelectorAll('.password-toggle-btn');

  toggleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const input = document.getElementById(targetId);
      if (!input) return;

      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';

      // Update button state / icon
      btn.innerHTML = isPassword 
        ? '<i data-lucide="eye-off" style="width: 18px; height: 18px;"></i>' 
        : '<i data-lucide="eye" style="width: 18px; height: 18px;"></i>';

      if (window.lucide) {
        window.lucide.createIcons();
      }
    });
  });
}

/**
 * --------------------------------------------------------------------------
 * 3. Password Strength Real-time Meter
 * --------------------------------------------------------------------------
 */
function initPasswordStrengthMeter() {
  const passInput = document.getElementById('reg-password');
  const fill = document.getElementById('pass-strength-fill');
  const text = document.getElementById('pass-strength-text');

  if (!passInput || !fill || !text) return;

  passInput.addEventListener('input', () => {
    const val = passInput.value;
    if (!val) {
      fill.style.width = '0%';
      fill.style.backgroundColor = '#E2E8F0';
      text.textContent = 'Password strength';
      return;
    }

    let score = 0;
    if (val.length >= 6) score++;
    if (val.length >= 10) score++;
    if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;

    if (score <= 1) {
      fill.style.width = '25%';
      fill.style.backgroundColor = '#EF4444';
      text.textContent = 'Weak password (try adding numbers or symbols)';
    } else if (score <= 3) {
      fill.style.width = '60%';
      fill.style.backgroundColor = '#F59E0B';
      text.textContent = 'Moderate password';
    } else {
      fill.style.width = '100%';
      fill.style.backgroundColor = '#22C55E';
      text.textContent = 'Strong password! 🔒';
    }
  });
}

/**
 * --------------------------------------------------------------------------
 * 4. Form Validation Helper Functions
 * --------------------------------------------------------------------------
 */
function setFieldError(fieldId, errorMsg) {
  const input = document.getElementById(fieldId);
  const errorElement = document.getElementById(`${fieldId}-error`);

  if (input) {
    input.classList.add('is-invalid');
    input.classList.remove('is-valid');
  }

  if (errorElement) {
    errorElement.textContent = errorMsg;
  }
}

function clearFieldError(fieldId) {
  const input = document.getElementById(fieldId);
  const errorElement = document.getElementById(`${fieldId}-error`);

  if (input) {
    input.classList.remove('is-invalid');
    input.classList.add('is-valid');
  }

  if (errorElement) {
    errorElement.textContent = '';
  }
}

function clearAllFieldErrors() {
  const invalidInputs = document.querySelectorAll('.form-input');
  invalidInputs.forEach(input => {
    input.classList.remove('is-invalid');
    input.classList.remove('is-valid');
  });

  const errorMessages = document.querySelectorAll('.field-error-msg');
  errorMessages.forEach(msg => {
    msg.textContent = '';
  });
}

function showAlert(message, type = 'error') {
  const alertBanner = document.getElementById('auth-alert');
  const alertText = document.getElementById('auth-alert-text');
  const alertIcon = document.getElementById('auth-alert-icon');

  if (!alertBanner || !alertText) return;

  alertBanner.className = `auth-alert-banner ${type}`;
  alertText.textContent = message;

  if (alertIcon) {
    if (type === 'success') {
      alertIcon.setAttribute('data-lucide', 'check-circle-2');
    } else {
      alertIcon.setAttribute('data-lucide', 'alert-circle');
    }
    if (window.lucide) window.lucide.createIcons();
  }
}

function clearAlert() {
  const alertBanner = document.getElementById('auth-alert');
  if (alertBanner) {
    alertBanner.className = 'auth-alert-banner';
    alertBanner.style.display = 'none';
  }
}

/**
 * Validates form fields and returns an object of errors
 * @param {'login'|'register'} formType
 * @param {Object} data
 * @returns {{ isValid: boolean, errors: Object }}
 */
function validateForm(formType, data) {
  const errors = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (formType === 'login') {
    // Email Validation
    if (!data.email || !data.email.trim()) {
      errors['login-email'] = 'Email address is required.';
    } else if (!emailRegex.test(data.email.trim())) {
      errors['login-email'] = 'Please enter a valid email address.';
    }

    // Password Validation
    if (!data.password) {
      errors['login-password'] = 'Password is required.';
    }
  }

  if (formType === 'register') {
    // Display Name
    if (!data.displayName || !data.displayName.trim()) {
      errors['reg-displayname'] = 'Display name is required.';
    } else if (data.displayName.trim().length < 2) {
      errors['reg-displayname'] = 'Display name must be at least 2 characters.';
    }

    // Username
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    if (!data.username || !data.username.trim()) {
      errors['reg-username'] = 'Username is required.';
    } else if (!usernameRegex.test(data.username.trim())) {
      errors['reg-username'] = 'Username must be 3-20 characters (letters, numbers, underscore).';
    }

    // Email
    if (!data.email || !data.email.trim()) {
      errors['reg-email'] = 'Email address is required.';
    } else if (!emailRegex.test(data.email.trim())) {
      errors['reg-email'] = 'Please enter a valid email address.';
    }

    // Password
    if (!data.password) {
      errors['reg-password'] = 'Password is required.';
    } else if (data.password.length < 6) {
      errors['reg-password'] = 'Password must be at least 6 characters.';
    }

    // Confirm Password
    if (!data.confirmPassword) {
      errors['reg-confirm-password'] = 'Please confirm your password.';
    } else if (data.password !== data.confirmPassword) {
      errors['reg-confirm-password'] = 'Passwords do not match.';
    }

    // Terms Acceptance
    if (!data.termsAccepted) {
      errors['reg-terms'] = 'You must accept the Community Guidelines to continue.';
    }
  }

  const isValid = Object.keys(errors).length === 0;
  return { isValid, errors };
}

/**
 * --------------------------------------------------------------------------
 * 5. Handle Login Submission
 * --------------------------------------------------------------------------
 */
function handleLogin(event) {
  event.preventDefault();
  clearAlert();
  clearAllFieldErrors();

  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  const validation = validateForm('login', { email, password });

  if (!validation.isValid) {
    // Display inline errors for each invalid field
    Object.keys(validation.errors).forEach(fieldId => {
      setFieldError(fieldId, validation.errors[fieldId]);
    });
    return;
  }

  // Validate credentials with Storage module
  const result = window.Storage.validateLogin(email, password);

  if (!result.success) {
    showAlert(result.message || 'Invalid email or password.', 'error');
    setFieldError('login-password', 'Incorrect credentials.');
    return;
  }

  // Successful login
  window.Storage.setCurrentUser(result.user);
  showAlert(`Welcome back, ${result.user.displayName}! Redirecting to chat...`, 'success');

  const submitBtn = document.getElementById('login-submit-btn');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>Signing In...</span>';
  }

  setTimeout(() => {
    window.location.href = 'chat.html';
  }, 800);
}

/**
 * --------------------------------------------------------------------------
 * 6. Handle Registration Submission
 * --------------------------------------------------------------------------
 */
function handleRegistration(event) {
  event.preventDefault();
  clearAlert();
  clearAllFieldErrors();

  const displayName = document.getElementById('reg-displayname').value;
  const username = document.getElementById('reg-username').value;
  const email = document.getElementById('reg-email').value;
  const password = document.getElementById('reg-password').value;
  const confirmPassword = document.getElementById('reg-confirm-password').value;
  const termsAccepted = document.getElementById('reg-terms').checked;

  const formData = { displayName, username, email, password, confirmPassword, termsAccepted };
  const validation = validateForm('register', formData);

  if (!validation.isValid) {
    Object.keys(validation.errors).forEach(fieldId => {
      setFieldError(fieldId, validation.errors[fieldId]);
    });
    return;
  }

  // Attempt registration via Storage module
  const result = window.Storage.registerUser({
    displayName,
    username,
    email,
    password
  });

  if (!result.success) {
    showAlert(result.message || 'Unable to register account.', 'error');
    if (result.message.includes('email')) {
      setFieldError('reg-email', result.message);
    } else if (result.message.includes('username')) {
      setFieldError('reg-username', result.message);
    }
    return;
  }

  // Set active session for the newly registered user
  window.Storage.setCurrentUser(result.user);
  showAlert('Account created successfully! Preparing your chat space...', 'success');

  const submitBtn = document.getElementById('reg-submit-btn');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>Creating Account...</span>';
  }

  setTimeout(() => {
    window.location.href = 'chat.html';
  }, 900);
}

/**
 * --------------------------------------------------------------------------
 * 7. Continue as Guest Handler
 * --------------------------------------------------------------------------
 */
function handleGuestAccess() {
  clearAlert();
  const guestUser = window.Storage.createGuestSession();

  showAlert(`Guest session initialized as ${guestUser.displayName}! Entering chat...`, 'success');

  const guestBtn = document.getElementById('guest-access-btn');
  if (guestBtn) {
    guestBtn.disabled = true;
    guestBtn.innerHTML = '<span>Connecting as Guest...</span>';
  }

  setTimeout(() => {
    window.location.href = 'chat.html';
  }, 750);
}

/**
 * --------------------------------------------------------------------------
 * 8. Initialize Forms & Listeners
 * --------------------------------------------------------------------------
 */
function initAuthForms() {
  const loginForm = document.getElementById('login-form');
  const regForm = document.getElementById('register-form');
  const guestBtn = document.getElementById('guest-access-btn');

  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  if (regForm) {
    regForm.addEventListener('submit', handleRegistration);
  }

  if (guestBtn) {
    guestBtn.addEventListener('click', handleGuestAccess);
  }

  // Clear field errors as user interacts
  const inputs = document.querySelectorAll('.form-input');
  inputs.forEach(input => {
    input.addEventListener('input', () => {
      if (input.classList.contains('is-invalid')) {
        clearFieldError(input.id);
      }
    });
  });

  const termsCheckbox = document.getElementById('reg-terms');
  if (termsCheckbox) {
    termsCheckbox.addEventListener('change', () => {
      clearFieldError('reg-terms');
    });
  }
}

/**
 * --------------------------------------------------------------------------
 * 9. Demo Autofill Chips Helper
 * --------------------------------------------------------------------------
 */
function initDemoAutofill() {
  const demoChips = document.querySelectorAll('.demo-chip');
  demoChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const email = chip.getAttribute('data-fill-email');
      const pass = chip.getAttribute('data-fill-pass');

      const emailInput = document.getElementById('login-email');
      const passInput = document.getElementById('login-password');

      if (emailInput && passInput) {
        emailInput.value = email;
        passInput.value = pass;
        clearAllFieldErrors();
        clearAlert();
        showAlert(`Demo credentials loaded for ${email}. Click Sign In!`, 'success');
      }
    });
  });
}

/**
 * --------------------------------------------------------------------------
 * 10. URL Query Parameter Router
 * --------------------------------------------------------------------------
 */
function handleUrlMode() {
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('mode');

  if (mode === 'register') {
    if (window.switchAuthMode) window.switchAuthMode('register');
  } else if (mode === 'guest') {
    // If guest was explicitly passed, prompt guest access or auto-initialize
    handleGuestAccess();
  } else {
    if (window.switchAuthMode) window.switchAuthMode('login');
  }
}
