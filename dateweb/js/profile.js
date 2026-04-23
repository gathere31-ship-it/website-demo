/**
 * ============================================================
 * MY PERSON - Profile Page Module
 * Handles: User profile display, editing, photo management,
 * and profile completion tracking.
 * ============================================================
 */

const ProfilePage = {
  /** Initialize the profile page */
  init() {
    const profileContainer = document.querySelector('.profile-container');
    if (!profileContainer) return;

    this.loadProfile();
    this.initEditMode();
    this.initPhotoGallery();
    this.updateCompletionBar();
  },

  /** Load and display user profile */
  loadProfile() {
    const user = window.MyPerson?.UserSession?.get();
    
    // Update profile display elements
    if (user) {
      this.updateElement('profile-display-name', `${user.firstName || 'Your'} ${user.lastName || 'Name'}`);
      this.updateElement('profile-display-age', user.age ? `, ${user.age}` : '');
      this.updateElement('profile-display-location', user.location || 'Add your location');
      this.updateElement('profile-display-bio', user.bio || 'Add a bio to help others get to know you...');
      this.updateElement('profile-display-occupation', user.occupation || 'Add occupation');
      this.updateElement('profile-display-education', user.education || 'Add education');

      // Profile photo initials
      const photoPlaceholder = document.querySelector('.profile-photo-placeholder');
      if (photoPlaceholder && user.firstName) {
        photoPlaceholder.textContent = (user.firstName[0] || '') + (user.lastName?.[0] || '');
        photoPlaceholder.style.background = 'linear-gradient(135deg, #C41E3A, #E74C6F)';
      }

      // Profile photos
      if (user.photos && user.photos.length > 0) {
        const mainPhoto = document.querySelector('.profile-photo-main img');
        if (mainPhoto && user.photos[0]) {
          mainPhoto.src = user.photos[0];
          mainPhoto.style.display = 'block';
          const placeholder = document.querySelector('.profile-photo-placeholder');
          if (placeholder) placeholder.style.display = 'none';
        }
      }

      // Interests/tags
      const interestsContainer = document.getElementById('profile-interests');
      if (interestsContainer && user.interests) {
        interestsContainer.innerHTML = user.interests.map(i => 
          `<span class="interest-tag">${i}</span>`
        ).join('');
      }

      // Profile details grid
      this.updateDetailItem('detail-occupation', '💼', 'Occupation', user.occupation);
      this.updateDetailItem('detail-education', '🎓', 'Education', user.education);
      this.updateDetailItem('detail-height', '📏', 'Height', user.height ? `${user.height} cm` : null);
      this.updateDetailItem('detail-smoking', '🚬', 'Smoking', user.smoking);
      this.updateDetailItem('detail-drinking', '🍷', 'Drinking', user.drinking);
      this.updateDetailItem('detail-religion', '🙏', 'Religion', user.religion);
      this.updateDetailItem('detail-looking', '💕', 'Looking For', user.lookingFor);
      this.updateDetailItem('detail-interested', '👤', 'Interested In', user.interestedIn);

      // Verified status
      if (user.verified) {
        const badge = document.querySelector('.verified-badge');
        if (badge) badge.style.display = 'inline-flex';
      }
    } else {
      // Show empty state / prompt to create profile
      this.showEmptyState();
    }
  },

  /** Helper to update text content */
  updateElement(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  },

  /** Update a detail item in the profile grid */
  updateDetailItem(id, icon, label, value) {
    const el = document.getElementById(id);
    if (el && value) {
      el.innerHTML = `
        <span class="profile-detail-icon">${icon}</span>
        <div>
          <div class="profile-detail-label">${label}</div>
          <div class="profile-detail-value">${value}</div>
        </div>
      `;
      el.style.display = 'flex';
    } else if (el) {
      el.style.display = 'none';
    }
  },

  /** Show empty state for users without a profile */
  showEmptyState() {
    const container = document.querySelector('.profile-container');
    if (!container) return;

    container.innerHTML = `
      <div style="text-align: center; padding: 6rem 2rem;">
        <div style="font-size: 5rem; margin-bottom: 1.5rem;">💝</div>
        <h2 style="font-family: var(--font-heading); font-size: var(--fs-3xl); margin-bottom: 1rem;">
          Create Your Profile
        </h2>
        <p style="color: var(--text-secondary); font-size: var(--fs-lg); max-width: 500px; margin: 0 auto 2rem;">
          Complete your profile to start discovering amazing people. The more details you share, the better your matches will be.
        </p>
        <a href="register.html" class="btn btn--primary btn--xl">
          Get Started →
        </a>
      </div>
    `;
  },

  /** Initialize edit mode functionality */
  initEditMode() {
    const editBtn = document.getElementById('edit-profile-btn');
    const saveBtn = document.getElementById('save-profile-btn');
    const cancelBtn = document.getElementById('cancel-edit-btn');

    if (editBtn) {
      editBtn.addEventListener('click', () => this.enableEditMode());
    }

    if (saveBtn) {
      saveBtn.addEventListener('click', () => this.saveProfile());
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => this.disableEditMode());
    }
  },

  /** Enable profile edit mode */
  enableEditMode() {
    const user = window.MyPerson?.UserSession?.get();
    if (!user) return;

    // Show edit fields, hide display fields
    document.querySelectorAll('.profile-edit-field').forEach(el => el.style.display = 'block');
    document.querySelectorAll('.profile-display-field').forEach(el => el.style.display = 'none');

    // Pre-fill edit fields
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val || '';
    };

    setVal('edit-bio', user.bio);
    setVal('edit-occupation', user.occupation);
    setVal('edit-location', user.location);
    setVal('edit-education', user.education);

    // Toggle buttons
    const editBtn = document.getElementById('edit-profile-btn');
    const saveBtn = document.getElementById('save-profile-btn');
    const cancelBtn = document.getElementById('cancel-edit-btn');
    
    if (editBtn) editBtn.style.display = 'none';
    if (saveBtn) saveBtn.style.display = 'inline-flex';
    if (cancelBtn) cancelBtn.style.display = 'inline-flex';
  },

  /** Save profile changes */
  saveProfile() {
    const user = window.MyPerson?.UserSession?.get();
    if (!user) return;

    const getVal = (id) => {
      const el = document.getElementById(id);
      return el ? el.value : '';
    };

    user.bio = getVal('edit-bio');
    user.occupation = getVal('edit-occupation');
    user.location = getVal('edit-location');
    user.education = getVal('edit-education');

    window.MyPerson.UserSession.save(user);
    window.MyPerson.Toast.show('Profile updated successfully!', 'success');
    
    this.disableEditMode();
    this.loadProfile();
    this.updateCompletionBar();
  },

  /** Disable edit mode */
  disableEditMode() {
    document.querySelectorAll('.profile-edit-field').forEach(el => el.style.display = 'none');
    document.querySelectorAll('.profile-display-field').forEach(el => el.style.display = '');

    const editBtn = document.getElementById('edit-profile-btn');
    const saveBtn = document.getElementById('save-profile-btn');
    const cancelBtn = document.getElementById('cancel-edit-btn');
    
    if (editBtn) editBtn.style.display = 'inline-flex';
    if (saveBtn) saveBtn.style.display = 'none';
    if (cancelBtn) cancelBtn.style.display = 'none';
  },

  /** Initialize photo gallery */
  initPhotoGallery() {
    const galleryItems = document.querySelectorAll('.gallery-upload-item');
    
    galleryItems.forEach((item, index) => {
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
            reader.onload = (ev) => {
              item.innerHTML = `<img src="${ev.target.result}" alt="Gallery photo ${index + 1}">`;
              
              // Save to user data
              const user = window.MyPerson?.UserSession?.get();
              if (user) {
                if (!user.photos) user.photos = [];
                user.photos[index] = ev.target.result;
                window.MyPerson.UserSession.save(user);
              }
            };
            reader.readAsDataURL(file);
          }
        });
        input.click();
      });
    });
  },

  /** Update profile completion progress bar */
  updateCompletionBar() {
    const user = window.MyPerson?.UserSession?.get();
    const progressBar = document.getElementById('profile-completion-bar');
    const progressText = document.getElementById('profile-completion-text');
    
    if (!user || !progressBar) return;

    const fields = [
      'firstName', 'lastName', 'email', 'dob', 'gender',
      'bio', 'occupation', 'location', 'education',
      'interests', 'photos', 'lookingFor'
    ];

    let completed = 0;
    fields.forEach(field => {
      if (user[field]) {
        if (Array.isArray(user[field]) && user[field].length > 0) completed++;
        else if (typeof user[field] === 'string' && user[field].trim()) completed++;
      }
    });

    const percentage = Math.round((completed / fields.length) * 100);
    progressBar.style.width = `${percentage}%`;
    
    if (progressText) {
      progressText.textContent = `${percentage}% Complete`;
    }

    // Color based on completion
    if (percentage < 50) {
      progressBar.style.background = 'var(--error)';
    } else if (percentage < 80) {
      progressBar.style.background = 'var(--warning)';
    } else {
      progressBar.style.background = 'var(--success)';
    }
  },

  /** Logout user */
  logout() {
    if (confirm('Are you sure you want to log out?')) {
      window.MyPerson.UserSession.logout();
    }
  },

  /** Delete account */
  deleteAccount() {
    if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      localStorage.removeItem('myperson_user');
      localStorage.removeItem('myperson_session');
      localStorage.removeItem('myperson_likes');
      localStorage.removeItem('myperson_passes');
      window.MyPerson.Toast.show('Account deleted. Redirecting...', 'info');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 2000);
    }
  }
};

/* ── Initialize ── */
document.addEventListener('DOMContentLoaded', () => {
  ProfilePage.init();
});
