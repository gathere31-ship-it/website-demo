/**
 * ============================================================
 * MY PERSON - Core JavaScript
 * Handles: Navigation, Theme Toggle, Help Panel, Scroll
 * Animations, Toast Notifications, and Page Interactions
 * ============================================================
 */

/* ── Theme Management ── */
const ThemeManager = {
  /** Initialize theme from localStorage or system preference */
  init() {
    const savedTheme = localStorage.getItem('myperson_theme');
    if (savedTheme) {
      this.setTheme(savedTheme);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      this.setTheme('dark');
    } else {
      this.setTheme('light');
    }
    
    // Listen for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem('myperson_theme')) {
        this.setTheme(e.matches ? 'dark' : 'light');
      }
    });
  },

  /** Set the theme and update UI */
  setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('myperson_theme', theme);
    this.updateToggleIcon(theme);
  },

  /** Toggle between light and dark themes */
  toggle() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    this.setTheme(next);
  },

  /** Update the toggle button icon */
  updateToggleIcon(theme) {
    const toggleBtns = document.querySelectorAll('.theme-toggle');
    toggleBtns.forEach(btn => {
      btn.innerHTML = theme === 'dark' ? '☀️' : '🌙';
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    });
  }
};

/* ── Navigation ── */
const Navigation = {
  /** Initialize navigation functionality */
  init() {
    this.navbar = document.querySelector('.navbar');
    this.mobileBtn = document.querySelector('.mobile-menu-btn');
    this.navLinks = document.querySelector('.nav-links');
    
    if (!this.navbar) return;

    // Scroll effect
    this.handleScroll();
    window.addEventListener('scroll', () => this.handleScroll(), { passive: true });

    // Mobile menu toggle
    if (this.mobileBtn) {
      this.mobileBtn.addEventListener('click', () => this.toggleMobile());
    }

    // Close mobile menu on link click
    if (this.navLinks) {
      this.navLinks.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => this.closeMobile());
      });
    }

    // Close mobile menu on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeMobile();
    });

    // Mark active nav link
    this.markActiveLink();
  },

  /** Handle scroll state for navbar */
  handleScroll() {
    if (window.scrollY > 50) {
      this.navbar.classList.add('scrolled');
    } else {
      this.navbar.classList.remove('scrolled');
    }
  },

  /** Toggle mobile menu */
  toggleMobile() {
    const isActive = this.mobileBtn.classList.toggle('active');
    this.navLinks.classList.toggle('active');
    document.body.style.overflow = isActive ? 'hidden' : '';
  },

  /** Close mobile menu */
  closeMobile() {
    if (this.mobileBtn) this.mobileBtn.classList.remove('active');
    if (this.navLinks) this.navLinks.classList.remove('active');
    document.body.style.overflow = '';
  },

  /** Mark the active navigation link based on current page */
  markActiveLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href === currentPage || (currentPage === '' && href === 'index.html')) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }
};

/* ── Help Panel ── */
const HelpPanel = {
  /** Initialize help button and panel */
  init() {
    this.btn = document.querySelector('.help-btn');
    this.panel = document.querySelector('.help-panel');
    this.closeBtn = document.querySelector('.help-panel-close');
    
    if (!this.btn || !this.panel) return;

    this.btn.addEventListener('click', () => this.toggle());
    
    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', () => this.close());
    }

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!this.panel.contains(e.target) && !this.btn.contains(e.target)) {
        this.close();
      }
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.close();
    });
  },

  /** Toggle help panel visibility */
  toggle() {
    this.panel.classList.toggle('active');
    this.btn.setAttribute('aria-expanded', this.panel.classList.contains('active'));
  },

  /** Close help panel */
  close() {
    this.panel.classList.remove('active');
    if (this.btn) this.btn.setAttribute('aria-expanded', 'false');
  }
};

/* ── Scroll Animations ── */
const ScrollAnimations = {
  /** Initialize intersection observer for scroll-triggered animations */
  init() {
    const options = {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    };
    
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Optionally unobserve for one-time animations
          this.observer.unobserve(entry.target);
        }
      });
    }, options);

    // Observe all elements with animation classes
    document.querySelectorAll('.fade-in, .fade-in-left, .fade-in-right, .stagger-children').forEach(el => {
      this.observer.observe(el);
    });
  }
};

/* ── Toast Notifications ── */
const Toast = {
  container: null,

  /** Initialize toast container */
  init() {
    this.container = document.createElement('div');
    this.container.className = 'toast-container';
    this.container.setAttribute('role', 'alert');
    this.container.setAttribute('aria-live', 'polite');
    document.body.appendChild(this.container);
  },

  /**
   * Show a toast notification
   * @param {string} message - The message to display
   * @param {string} type - Type: 'success', 'error', 'warning', 'info'
   * @param {number} duration - Duration in ms (default: 4000)
   */
  show(message, type = 'info', duration = 4000) {
    if (!this.container) this.init();

    const icons = {
      success: '✅',
      error: '❌',
      warning: '⚠️',
      info: 'ℹ️'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type]}</span>
      <span class="toast-message">${message}</span>
      <button class="toast-close" aria-label="Close notification">✕</button>
    `;

    // Close button handler
    toast.querySelector('.toast-close').addEventListener('click', () => {
      this.dismiss(toast);
    });

    this.container.appendChild(toast);

    // Auto-dismiss
    setTimeout(() => this.dismiss(toast), duration);
  },

  /** Dismiss a toast with animation */
  dismiss(toast) {
    if (!toast.parentNode) return;
    toast.classList.add('removing');
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  }
};

/* ── Counter Animation ── */
const CounterAnimation = {
  /** Animate a number from 0 to target */
  animateValue(element, target, duration = 2000) {
    const startTime = performance.now();
    const format = element.dataset.format || 'number';
    
    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = this.easeOutExpo(progress);
      const current = Math.floor(eased * target);
      
      if (format === 'k') {
        element.textContent = current >= 1000 ? Math.floor(current / 1000) + 'K+' : current + '+';
      } else if (format === 'percent') {
        element.textContent = current + '%';
      } else {
        element.textContent = current.toLocaleString() + '+';
      }
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  },

  easeOutExpo(x) {
    return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
  },

  /** Initialize counter animations with intersection observer */
  init() {
    const counters = document.querySelectorAll('[data-counter]');
    if (counters.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.dataset.animated) {
          entry.target.dataset.animated = 'true';
          const target = parseInt(entry.target.dataset.counter);
          this.animateValue(entry.target, target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(el => observer.observe(el));
  }
};

/* ── Smooth Scroll ── */
const SmoothScroll = {
  init() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const target = document.querySelector(anchor.getAttribute('href'));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      });
    });
  }
};

/* ── Lazy Loading ── */
const LazyLoader = {
  init() {
    // Native lazy loading fallback with intersection observer
    if ('loading' in HTMLImageElement.prototype) {
      // Browser supports native lazy loading
      document.querySelectorAll('img[data-src]').forEach(img => {
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
      });
    } else {
      // Fallback with Intersection Observer
      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
            imageObserver.unobserve(img);
          }
        });
      });

      document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
      });
    }
  }
};

/* ── Floating Hearts (Hero) ── */
const FloatingHearts = {
  init() {
    const container = document.querySelector('.hero-particles');
    if (!container) return;

    const hearts = ['❤️', '💕', '💖', '💗', '💓', '♥️', '🤍', '💘'];
    const count = window.innerWidth > 768 ? 20 : 10;

    for (let i = 0; i < count; i++) {
      const heart = document.createElement('span');
      heart.className = 'floating-heart';
      heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
      heart.style.left = Math.random() * 100 + '%';
      heart.style.fontSize = (Math.random() * 1.5 + 0.8) + 'rem';
      heart.style.animationDuration = (Math.random() * 10 + 10) + 's';
      heart.style.animationDelay = (Math.random() * 10) + 's';
      heart.style.opacity = Math.random() * 0.2 + 0.05;
      container.appendChild(heart);
    }
  }
};

/* ── Age Verification Utility ── */
const AgeVerification = {
  /**
   * Calculate age from date of birth
   * @param {string} dob - Date of birth in YYYY-MM-DD format
   * @returns {number} Age in years
   */
  calculateAge(dob) {
    const today = new Date();
    const birth = new Date(dob);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  },

  /**
   * Verify user is at least 18 years old
   * @param {string} dob - Date of birth
   * @returns {boolean}
   */
  isAdult(dob) {
    return this.calculateAge(dob) >= 18;
  }
};

/* ── Form Validation Utilities ── */
const FormValidator = {
  /** Validate email format */
  isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  },

  /** Validate password strength */
  getPasswordStrength(password) {
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^a-zA-Z\d]/.test(password)) score++;
    
    if (score <= 1) return { level: 'weak', text: 'Weak', color: '#FF3B30' };
    if (score <= 2) return { level: 'fair', text: 'Fair', color: '#FF9500' };
    if (score <= 3) return { level: 'good', text: 'Good', color: '#5AC8FA' };
    return { level: 'strong', text: 'Strong', color: '#34C759' };
  },

  /** Validate phone number (basic) */
  isValidPhone(phone) {
    const re = /^[\+]?[\d\s\-\(\)]{7,15}$/;
    return re.test(phone);
  },

  /** Check if string has minimum length */
  hasMinLength(str, min) {
    return str && str.trim().length >= min;
  },

  /** Show field error */
  showError(input, message) {
    input.classList.add('form-input--error');
    let errEl = input.parentNode.querySelector('.form-error');
    if (!errEl) {
      errEl = document.createElement('span');
      errEl.className = 'form-error';
      input.parentNode.appendChild(errEl);
    }
    errEl.textContent = message;
    errEl.style.display = 'block';
  },

  /** Clear field error */
  clearError(input) {
    input.classList.remove('form-input--error');
    const errEl = input.parentNode.querySelector('.form-error');
    if (errEl) errEl.style.display = 'none';
  }
};

/* ── Initialize Everything ── */
document.addEventListener('DOMContentLoaded', () => {
  ThemeManager.init();
  Navigation.init();
  HelpPanel.init();
  ScrollAnimations.init();
  CounterAnimation.init();
  SmoothScroll.init();
  LazyLoader.init();
  FloatingHearts.init();
  Toast.init();
});

/**
 * After loader completes, trigger entrance animations
 * for elements that should animate in after the intro
 */
document.addEventListener('loaderComplete', () => {
  // Re-initialize scroll animations in case some were missed
  setTimeout(() => {
    ScrollAnimations.init();
    CounterAnimation.init();
  }, 100);
});

// Expose modules globally for use in other scripts
window.MyPerson = {
  ThemeManager,
  Navigation,
  HelpPanel,
  Toast,
  AgeVerification,
  FormValidator,
  CounterAnimation
};
