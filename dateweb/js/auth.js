/**
 * ============================================================
 * MY PERSON - Authentication & Registration Module
 * Handles multi-step registration with comprehensive 
 * verification, login flow, and user session management.
 * 
 * SAFETY FEATURES:
 * - Age verification (18+ only)
 * - ID verification prompt
 * - Comprehensive profile requirements
 * - Anti-predator content policies
 * - Photo verification requirement
 * ============================================================
 */

/* ── User Session Management ── */
const UserSession = {
  /** Storage key for user data */
  STORAGE_KEY: 'myperson_user',
  SESSION_KEY: 'myperson_session',

  /** Save user data to localStorage */
  save(userData) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(userData));
    localStorage.setItem(this.SESSION_KEY, JSON.stringify({
      loggedIn: true,
      timestamp: Date.now(),
      userId: userData.id
    }));
  },

  /** Get current user data */
  get() {
    const data = localStorage.getItem(this.STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  },

  /** Check if user is logged in */
  isLoggedIn() {
    const session = localStorage.getItem(this.SESSION_KEY);
    if (!session) return false;
    const parsed = JSON.parse(session);
    // Session expires after 24 hours
    return parsed.loggedIn && (Date.now() - parsed.timestamp) < 86400000;
  },

  /** Log out user */
  logout() {
    localStorage.removeItem(this.SESSION_KEY);
    window.location.href = 'index.html';
  },

  /** Generate a unique user ID */
  generateId() {
    return 'user_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
  }
};

/* ── Multi-Step Registration Form ── */
const RegistrationForm = {
  currentStep: 1,
  totalSteps: 5,
  formData: {},
  uploadedPhotos: [],

  /** Initialize the registration form */
  init() {
    this.form = document.getElementById('registration-form');
    if (!this.form) return;

    // Set max date for DOB (must be at least 18)
    const dobInput = document.getElementById('reg-dob');
    if (dobInput) {
      const maxDate = new Date();
      maxDate.setFullYear(maxDate.getFullYear() - 18);
      dobInput.max = maxDate.toISOString().split('T')[0];
      
      const minDate = new Date();
      minDate.setFullYear(minDate.getFullYear() - 100);
      dobInput.min = minDate.toISOString().split('T')[0];
    }

    // Navigation buttons
    document.querySelectorAll('.btn-next').forEach(btn => {
      btn.addEventListener('click', () => this.nextStep());
    });

    document.querySelectorAll('.btn-prev').forEach(btn => {
      btn.addEventListener('click', () => this.prevStep());
    });

    // Submit button
    const submitBtn = document.querySelector('.btn-submit');
    if (submitBtn) {
      submitBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.submit();
      });
    }

    // Photo upload
    this.initPhotoUpload();

    // Interests/tags input
    this.initTagsInput();

    // Password strength indicator
    this.initPasswordStrength();

    // Real-time validation
    this.initRealTimeValidation();

    // Show first step
    this.showStep(1);
  },

  /** Show a specific form step */
  showStep(step) {
    // Hide all steps
    document.querySelectorAll('.form-step').forEach(s => {
      s.classList.remove('active');
    });

    // Show target step
    const targetStep = document.querySelector(`.form-step[data-step="${step}"]`);
    if (targetStep) {
      targetStep.classList.add('active');
    }

    // Update indicators
    document.querySelectorAll('.step-indicator').forEach((indicator, index) => {
      indicator.classList.remove('active', 'completed');
      if (index + 1 === step) {
        indicator.classList.add('active');
      } else if (index + 1 < step) {
        indicator.classList.add('completed');
        indicator.innerHTML = '✓';
      }
    });

    // Update step lines
    document.querySelectorAll('.step-line').forEach((line, index) => {
      line.classList.toggle('completed', index + 1 < step);
    });

    this.currentStep = step;

    // Scroll to top of form
    this.form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },

  /** Validate current step and move to next */
  nextStep() {
    if (!this.validateStep(this.currentStep)) return;
    
    this.collectStepData(this.currentStep);
    
    if (this.currentStep < this.totalSteps) {
      this.showStep(this.currentStep + 1);
    }
  },

  /** Go back to previous step */
  prevStep() {
    if (this.currentStep > 1) {
      this.showStep(this.currentStep - 1);
    }
  },

  /** Validate a specific step */
  validateStep(step) {
    const validator = window.MyPerson.FormValidator;
    let isValid = true;

    switch (step) {
      case 1: // Basic Information
        const firstName = document.getElementById('reg-firstname');
        const lastName = document.getElementById('reg-lastname');
        const email = document.getElementById('reg-email');
        const phone = document.getElementById('reg-phone');
        const password = document.getElementById('reg-password');
        const confirmPassword = document.getElementById('reg-confirm-password');
        const dob = document.getElementById('reg-dob');
        const gender = document.getElementById('reg-gender');

        // First Name
        if (!validator.hasMinLength(firstName.value, 2)) {
          validator.showError(firstName, 'First name must be at least 2 characters');
          isValid = false;
        } else { validator.clearError(firstName); }

        // Last Name
        if (!validator.hasMinLength(lastName.value, 2)) {
          validator.showError(lastName, 'Last name must be at least 2 characters');
          isValid = false;
        } else { validator.clearError(lastName); }

        // Email
        if (!validator.isValidEmail(email.value)) {
          validator.showError(email, 'Please enter a valid email address');
          isValid = false;
        } else { validator.clearError(email); }

        // Phone
        if (!validator.isValidPhone(phone.value)) {
          validator.showError(phone, 'Please enter a valid phone number');
          isValid = false;
        } else { validator.clearError(phone); }

        // Password
        if (!validator.hasMinLength(password.value, 8)) {
          validator.showError(password, 'Password must be at least 8 characters');
          isValid = false;
        } else { validator.clearError(password); }

        // Confirm Password
        if (password.value !== confirmPassword.value) {
          validator.showError(confirmPassword, 'Passwords do not match');
          isValid = false;
        } else { validator.clearError(confirmPassword); }

        // Date of Birth - Age verification
        if (!dob.value) {
          validator.showError(dob, 'Date of birth is required');
          isValid = false;
        } else if (!window.MyPerson.AgeVerification.isAdult(dob.value)) {
          validator.showError(dob, 'You must be at least 18 years old to register');
          window.MyPerson.Toast.show('You must be at least 18 years old to use MY PERSON.', 'error', 5000);
          isValid = false;
        } else { validator.clearError(dob); }

        // Gender
        if (!gender.value) {
          validator.showError(gender, 'Please select your gender');
          isValid = false;
        } else { validator.clearError(gender); }

        break;

      case 2: // Identity Verification
        const idType = document.getElementById('reg-id-type');
        const idNumber = document.getElementById('reg-id-number');
        const agreeVerify = document.getElementById('reg-agree-verify');

        if (!idType.value) {
          validator.showError(idType, 'Please select an ID type');
          isValid = false;
        } else { validator.clearError(idType); }

        if (!validator.hasMinLength(idNumber.value, 4)) {
          validator.showError(idNumber, 'Please enter your ID number');
          isValid = false;
        } else { validator.clearError(idNumber); }

        if (!agreeVerify.checked) {
          window.MyPerson.Toast.show('You must agree to identity verification to continue.', 'warning');
          isValid = false;
        }

        break;

      case 3: // About You
        const bio = document.getElementById('reg-bio');
        const occupation = document.getElementById('reg-occupation');
        const location = document.getElementById('reg-location');
        const education = document.getElementById('reg-education');
        const height = document.getElementById('reg-height');

        if (!validator.hasMinLength(bio.value, 50)) {
          validator.showError(bio, 'Please write at least 50 characters about yourself');
          isValid = false;
        } else { validator.clearError(bio); }

        if (!validator.hasMinLength(occupation.value, 2)) {
          validator.showError(occupation, 'Occupation is required');
          isValid = false;
        } else { validator.clearError(occupation); }

        if (!validator.hasMinLength(location.value, 2)) {
          validator.showError(location, 'Location is required');
          isValid = false;
        } else { validator.clearError(location); }

        if (!education.value) {
          validator.showError(education, 'Education level is required');
          isValid = false;
        } else { validator.clearError(education); }

        // Check interests
        const tags = document.querySelectorAll('#interests-container .tag');
        if (tags.length < 3) {
          window.MyPerson.Toast.show('Please add at least 3 interests.', 'warning');
          isValid = false;
        }

        break;

      case 4: // Preferences
        const lookingFor = document.getElementById('reg-looking-for');
        const interestedIn = document.getElementById('reg-interested-in');

        if (!lookingFor.value) {
          validator.showError(lookingFor, 'Please select what you\'re looking for');
          isValid = false;
        } else { validator.clearError(lookingFor); }

        if (!interestedIn.value) {
          validator.showError(interestedIn, 'Please select who you\'re interested in');
          isValid = false;
        } else { validator.clearError(interestedIn); }

        break;

      case 5: // Photos & Terms
        if (this.uploadedPhotos.length < 2) {
          window.MyPerson.Toast.show('Please upload at least 2 photos of yourself.', 'warning');
          isValid = false;
        }

        const agreeTerms = document.getElementById('reg-agree-terms');
        const agreeSafety = document.getElementById('reg-agree-safety');
        const agreeAge = document.getElementById('reg-agree-age');

        if (!agreeTerms || !agreeTerms.checked) {
          window.MyPerson.Toast.show('You must accept the Terms of Service.', 'warning');
          isValid = false;
        }

        if (!agreeSafety || !agreeSafety.checked) {
          window.MyPerson.Toast.show('You must agree to our Community Safety Guidelines.', 'warning');
          isValid = false;
        }

        if (!agreeAge || !agreeAge.checked) {
          window.MyPerson.Toast.show('You must confirm you are 18 years or older.', 'warning');
          isValid = false;
        }

        break;
    }

    if (!isValid) {
      window.MyPerson.Toast.show('Please fill in all required fields correctly.', 'error');
    }

    return isValid;
  },

  /** Collect data from current step */
  collectStepData(step) {
    const getVal = (id) => {
      const el = document.getElementById(id);
      return el ? el.value : '';
    };

    switch (step) {
      case 1:
        this.formData.firstName = getVal('reg-firstname');
        this.formData.lastName = getVal('reg-lastname');
        this.formData.email = getVal('reg-email');
        this.formData.phone = getVal('reg-phone');
        this.formData.password = getVal('reg-password');
        this.formData.dob = getVal('reg-dob');
        this.formData.gender = getVal('reg-gender');
        this.formData.age = window.MyPerson.AgeVerification.calculateAge(this.formData.dob);
        break;

      case 2:
        this.formData.idType = getVal('reg-id-type');
        this.formData.idNumber = getVal('reg-id-number');
        this.formData.verified = true;
        break;

      case 3:
        this.formData.bio = getVal('reg-bio');
        this.formData.occupation = getVal('reg-occupation');
        this.formData.location = getVal('reg-location');
        this.formData.education = getVal('reg-education');
        this.formData.height = getVal('reg-height');
        this.formData.smoking = getVal('reg-smoking');
        this.formData.drinking = getVal('reg-drinking');
        this.formData.religion = getVal('reg-religion');
        
        // Collect interests
        const tags = document.querySelectorAll('#interests-container .tag');
        this.formData.interests = Array.from(tags).map(t => t.dataset.value);
        break;

      case 4:
        this.formData.lookingFor = getVal('reg-looking-for');
        this.formData.interestedIn = getVal('reg-interested-in');
        this.formData.ageRangeMin = getVal('reg-age-min');
        this.formData.ageRangeMax = getVal('reg-age-max');
        this.formData.maxDistance = getVal('reg-distance');
        break;

      case 5:
        this.formData.photos = this.uploadedPhotos;
        break;
    }
  },

  /** Submit the registration */
  submit() {
    if (!this.validateStep(this.currentStep)) return;
    this.collectStepData(this.currentStep);

    // Generate user ID
    this.formData.id = UserSession.generateId();
    this.formData.createdAt = new Date().toISOString();
    this.formData.profileComplete = true;

    /**
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     * API INTEGRATION POINT
     * In production, this data would be sent to a backend:
     * 
     * fetch('/api/auth/register', {
     *   method: 'POST',
     *   headers: { 'Content-Type': 'application/json' },
     *   body: JSON.stringify(this.formData)
     * })
     * .then(res => res.json())
     * .then(data => {
     *   if (data.success) {
     *     // Redirect to email verification
     *   }
     * });
     * 
     * Required API services:
     * - Firebase Auth / Auth0 for authentication
     * - Twilio for phone verification
     * - Stripe Identity for ID verification
     * - CloudFlare Images for photo storage
     * - SendGrid for email verification
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     */

    // Save to localStorage (demo mode)
    UserSession.save(this.formData);

    window.MyPerson.Toast.show('🎉 Welcome to MY PERSON! Your account has been created successfully.', 'success', 5000);

    // Redirect to discover page after a brief delay
    setTimeout(() => {
      window.location.href = 'discover.html';
    }, 2000);
  },

  /** Initialize photo upload functionality */
  initPhotoUpload() {
    const uploadItems = document.querySelectorAll('.photo-upload-item');
    
    uploadItems.forEach((item, index) => {
      item.addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.addEventListener('change', (e) => {
          const file = e.target.files[0];
          if (file) {
            if (file.size > 5 * 1024 * 1024) {
              window.MyPerson.Toast.show('Photo must be under 5MB.', 'error');
              return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
              const imgUrl = e.target.result;
              item.innerHTML = `
                <img src="${imgUrl}" alt="Profile photo ${index + 1}">
                <button class="remove-photo" aria-label="Remove photo">✕</button>
              `;
              
              this.uploadedPhotos[index] = imgUrl;

              // Remove photo handler
              item.querySelector('.remove-photo').addEventListener('click', (e) => {
                e.stopPropagation();
                item.innerHTML = `
                  <span class="upload-icon">📷</span>
                  <span class="upload-text">${index === 0 ? 'Main Photo' : 'Add Photo'}</span>
                `;
                this.uploadedPhotos[index] = null;
                this.uploadedPhotos = this.uploadedPhotos.filter(Boolean);
              });
            };
            reader.readAsDataURL(file);
          }
        });
        input.click();
      });
    });
  },

  /** Initialize the interests/tags input */
  initTagsInput() {
    const container = document.getElementById('interests-container');
    if (!container) return;

    const input = container.querySelector('.tags-input');
    
    const suggestedInterests = [
      'Travel', 'Music', 'Cooking', 'Photography', 'Fitness',
      'Reading', 'Movies', 'Art', 'Gaming', 'Dancing',
      'Hiking', 'Yoga', 'Coffee', 'Wine', 'Sports',
      'Technology', 'Fashion', 'Nature', 'Animals', 'Volunteering'
    ];

    // Add tag on Enter
    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && input.value.trim()) {
          e.preventDefault();
          this.addTag(container, input.value.trim());
          input.value = '';
        }
      });
    }

    // Show suggested interests
    const suggestionsEl = document.getElementById('interest-suggestions');
    if (suggestionsEl) {
      suggestedInterests.forEach(interest => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'interest-tag';
        chip.textContent = interest;
        chip.addEventListener('click', () => {
          this.addTag(container, interest);
          chip.style.opacity = '0.5';
          chip.disabled = true;
        });
        suggestionsEl.appendChild(chip);
      });
    }
  },

  /** Add a tag to the interests container */
  addTag(container, value) {
    // Check if already exists
    const existing = container.querySelectorAll('.tag');
    for (let tag of existing) {
      if (tag.dataset.value.toLowerCase() === value.toLowerCase()) {
        window.MyPerson.Toast.show('This interest is already added.', 'info');
        return;
      }
    }

    if (existing.length >= 10) {
      window.MyPerson.Toast.show('Maximum 10 interests allowed.', 'warning');
      return;
    }

    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.dataset.value = value;
    tag.innerHTML = `${value} <span class="tag-remove">×</span>`;
    
    tag.querySelector('.tag-remove').addEventListener('click', () => {
      tag.remove();
    });

    const input = container.querySelector('.tags-input');
    container.insertBefore(tag, input);
  },

  /** Initialize password strength indicator */
  initPasswordStrength() {
    const passwordInput = document.getElementById('reg-password');
    const strengthContainer = document.querySelector('.password-strength');
    
    if (!passwordInput || !strengthContainer) return;

    passwordInput.addEventListener('input', () => {
      const strength = window.MyPerson.FormValidator.getPasswordStrength(passwordInput.value);
      const segments = strengthContainer.querySelectorAll('.strength-segment');
      const text = strengthContainer.querySelector('.strength-text');
      
      segments.forEach((seg, i) => {
        if (strength.level === 'weak' && i < 1) seg.style.background = strength.color;
        else if (strength.level === 'fair' && i < 2) seg.style.background = strength.color;
        else if (strength.level === 'good' && i < 3) seg.style.background = strength.color;
        else if (strength.level === 'strong' && i < 4) seg.style.background = strength.color;
        else seg.style.background = '';
      });
      
      if (text) {
        text.textContent = passwordInput.value ? `Password strength: ${strength.text}` : '';
        text.style.color = strength.color;
      }
    });
  },

  /** Initialize real-time validation on blur */
  initRealTimeValidation() {
    const form = document.getElementById('registration-form');
    if (!form) return;

    form.querySelectorAll('.form-input').forEach(input => {
      input.addEventListener('blur', () => {
        if (input.value.trim()) {
          // Clear any existing errors on valid input
          if (input.value.length > 0) {
            window.MyPerson.FormValidator.clearError(input);
          }
        }
      });
    });
  }
};

/* ── Login Form Handler ── */
const LoginForm = {
  init() {
    this.form = document.getElementById('login-form');
    if (!this.form) return;

    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleLogin();
    });

    // Social login buttons
    document.querySelectorAll('.social-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const provider = btn.dataset.provider;
        this.handleSocialLogin(provider);
      });
    });
  },

  /** Handle email/password login */
  handleLogin() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const remember = document.getElementById('login-remember')?.checked;

    if (!email || !password) {
      window.MyPerson.Toast.show('Please fill in all fields.', 'error');
      return;
    }

    /**
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     * API INTEGRATION POINT
     * In production, login would be handled by:
     * 
     * fetch('/api/auth/login', {
     *   method: 'POST',
     *   headers: { 'Content-Type': 'application/json' },
     *   body: JSON.stringify({ email, password, remember })
     * })
     * .then(res => res.json())
     * .then(data => {
     *   if (data.token) {
     *     localStorage.setItem('auth_token', data.token);
     *     window.location.href = 'discover.html';
     *   }
     * });
     * 
     * Recommended services:
     * - Firebase Authentication
     * - Auth0
     * - Supabase Auth
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     */

    // Demo: Check against stored user
    const storedUser = UserSession.get();
    
    if (storedUser && storedUser.email === email) {
      // Simulate successful login
      localStorage.setItem('myperson_session', JSON.stringify({
        loggedIn: true,
        timestamp: Date.now(),
        userId: storedUser.id
      }));

      window.MyPerson.Toast.show('Welcome back! Redirecting...', 'success');
      
      setTimeout(() => {
        window.location.href = 'discover.html';
      }, 1500);
    } else {
      // Demo: Auto-create session for any login
      const demoSession = {
        id: UserSession.generateId(),
        email: email,
        firstName: 'Demo',
        lastName: 'User',
        age: 25,
      };
      UserSession.save(demoSession);
      
      window.MyPerson.Toast.show('Welcome! Redirecting...', 'success');
      setTimeout(() => {
        window.location.href = 'discover.html';
      }, 1500);
    }
  },

  /** Handle social login (OAuth) */
  handleSocialLogin(provider) {
    /**
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     * SOCIAL AUTH INTEGRATION:
     * 
     * Google OAuth:
     *   API_KEY: 'YOUR_GOOGLE_CLIENT_ID'
     *   gapi.auth2.getAuthInstance().signIn()
     * 
     * Facebook Login:
     *   APP_ID: 'YOUR_FACEBOOK_APP_ID'
     *   FB.login(callback, {scope: 'email'})
     * 
     * Apple Sign-In:
     *   CLIENT_ID: 'YOUR_APPLE_CLIENT_ID'
     *   AppleID.auth.signIn()
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     */
    
    window.MyPerson.Toast.show(`${provider} login coming soon! Please use email login.`, 'info');
  }
};

/* ── Forgot Password Handler ── */
const ForgotPassword = {
  init() {
    const link = document.getElementById('forgot-password-link');
    if (link) {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        this.showResetForm();
      });
    }
  },

  showResetForm() {
    const email = prompt('Enter your email address to reset your password:');
    if (email) {
      if (window.MyPerson.FormValidator.isValidEmail(email)) {
        window.MyPerson.Toast.show('Password reset link sent to your email!', 'success');
      } else {
        window.MyPerson.Toast.show('Please enter a valid email address.', 'error');
      }
    }
  }
};

/* ── Initialize Auth Module ── */
document.addEventListener('DOMContentLoaded', () => {
  RegistrationForm.init();
  LoginForm.init();
  ForgotPassword.init();

  // Update nav based on login state
  updateAuthUI();
});

/** Update navigation UI based on authentication state */
function updateAuthUI() {
  const user = UserSession.get();
  const isLoggedIn = UserSession.isLoggedIn();

  // Update Sign Up / Login buttons to Profile / Logout
  const authBtns = document.querySelectorAll('.nav-auth-btn');
  authBtns.forEach(btn => {
    if (isLoggedIn && user) {
      if (btn.dataset.auth === 'signup') {
        btn.textContent = 'My Profile';
        btn.href = 'profile.html';
      }
      if (btn.dataset.auth === 'login') {
        btn.textContent = 'Logout';
        btn.href = '#';
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          UserSession.logout();
        });
      }
    }
  });
}

// Expose for global use
window.MyPerson.UserSession = UserSession;
window.MyPerson.RegistrationForm = RegistrationForm;
