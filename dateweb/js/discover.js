/**
 * ============================================================
 * MY PERSON - Discover / Browse Module
 * Handles: Profile browsing, filtering, matching, and
 * interactive card actions (like, pass, super-like).
 * ============================================================
 */

/* ── Demo Profile Data ── */
const DEMO_PROFILES = [
  {
    id: 'p1', firstName: 'Amara', lastName: 'W.', age: 26,
    gender: 'female', location: 'Nairobi, Kenya', distance: '3 km',
    bio: 'Adventure seeker & coffee enthusiast. Love exploring new places and trying exotic cuisines. Looking for someone genuine who enjoys deep conversations under the stars.',
    occupation: 'UX Designer', education: "Bachelor's Degree",
    interests: ['Travel', 'Coffee', 'Photography', 'Art', 'Yoga'],
    verified: true, looking: 'relationship',
    gradient: 'linear-gradient(135deg, #C41E3A, #E74C6F)',
    initials: 'AW'
  },
  {
    id: 'p2', firstName: 'James', lastName: 'K.', age: 29,
    gender: 'male', location: 'Westlands, Nairobi', distance: '5 km',
    bio: 'Software engineer by day, guitarist by night. I believe in authentic connections and genuine conversations. Life is too short for small talk.',
    occupation: 'Software Engineer', education: "Master's Degree",
    interests: ['Music', 'Technology', 'Hiking', 'Gaming', 'Cooking'],
    verified: true, looking: 'relationship',
    gradient: 'linear-gradient(135deg, #1a1a2e, #3d3d5c)',
    initials: 'JK'
  },
  {
    id: 'p3', firstName: 'Lina', lastName: 'M.', age: 24,
    gender: 'female', location: 'Karen, Nairobi', distance: '8 km',
    bio: 'Medical student with a passion for salsa dancing. I love sunset walks, good books, and meaningful conversations. Looking for my person! 💫',
    occupation: 'Medical Student', education: "Master's Degree",
    interests: ['Dancing', 'Reading', 'Fitness', 'Nature', 'Volunteering'],
    verified: true, looking: 'relationship',
    gradient: 'linear-gradient(135deg, #8B0000, #C41E3A)',
    initials: 'LM'
  },
  {
    id: 'p4', firstName: 'David', lastName: 'O.', age: 31,
    gender: 'male', location: 'Kilimani, Nairobi', distance: '4 km',
    bio: 'Entrepreneur building the future. When I\'m not working, you\'ll find me at the gym or exploring hidden gems around the city. Let\'s create memories together.',
    occupation: 'Entrepreneur', education: "Bachelor's Degree",
    interests: ['Fitness', 'Travel', 'Technology', 'Wine', 'Sports'],
    verified: true, looking: 'relationship',
    gradient: 'linear-gradient(135deg, #2C2C2E, #48484A)',
    initials: 'DO'
  },
  {
    id: 'p5', firstName: 'Grace', lastName: 'N.', age: 27,
    gender: 'female', location: 'Lavington, Nairobi', distance: '6 km',
    bio: 'Creative soul working in fashion design. I love art galleries, farmers markets, and spontaneous road trips. Looking for someone who appreciates the little things.',
    occupation: 'Fashion Designer', education: "Bachelor's Degree",
    interests: ['Fashion', 'Art', 'Photography', 'Coffee', 'Movies'],
    verified: true, looking: 'relationship',
    gradient: 'linear-gradient(135deg, #C41E3A, #D4B896)',
    initials: 'GN'
  },
  {
    id: 'p6', firstName: 'Kevin', lastName: 'L.', age: 28,
    gender: 'male', location: 'Hurlingham, Nairobi', distance: '3 km',
    bio: 'Architect designing dreams. Music lover, amateur chef, and eternal optimist. I believe great relationships are built on trust, laughter, and shared desserts.',
    occupation: 'Architect', education: "Master's Degree",
    interests: ['Music', 'Cooking', 'Sports', 'Reading', 'Nature'],
    verified: true, looking: 'relationship',
    gradient: 'linear-gradient(135deg, #4A3C30, #8A7058)',
    initials: 'KL'
  },
  {
    id: 'p7', firstName: 'Sarah', lastName: 'A.', age: 25,
    gender: 'female', location: 'Kileleshwa, Nairobi', distance: '7 km',
    bio: 'Journalist with an insatiable curiosity about the world. I thrive on deep conversations, late-night brainstorming, and authentic human connections.',
    occupation: 'Journalist', education: "Bachelor's Degree",
    interests: ['Travel', 'Reading', 'Photography', 'Dancing', 'Coffee'],
    verified: true, looking: 'relationship',
    gradient: 'linear-gradient(135deg, #E74C6F, #F7A8B8)',
    initials: 'SA'
  },
  {
    id: 'p8', firstName: 'Brian', lastName: 'T.', age: 30,
    gender: 'male', location: 'South B, Nairobi', distance: '10 km',
    bio: 'Fitness coach with a love for the outdoors. Weekends are for hiking, camping, and trying out new restaurants. Seeking someone with a zest for life.',
    occupation: 'Fitness Coach', education: 'Diploma',
    interests: ['Fitness', 'Hiking', 'Nature', 'Cooking', 'Animals'],
    verified: false, looking: 'casual',
    gradient: 'linear-gradient(135deg, #6B0020, #C41E3A)',
    initials: 'BT'
  },
  {
    id: 'p9', firstName: 'Diana', lastName: 'R.', age: 23,
    gender: 'female', location: 'Runda, Nairobi', distance: '12 km',
    bio: 'Law student and debate champion. I love intellectual discussions, poetry, and weekend brunches. Looking for someone who challenges me to grow every day.',
    occupation: 'Law Student', education: "Bachelor's Degree",
    interests: ['Reading', 'Movies', 'Art', 'Travel', 'Volunteering'],
    verified: true, looking: 'relationship',
    gradient: 'linear-gradient(135deg, #C41E3A, #FF6B6B)',
    initials: 'DR'
  }
];

/* ── Discover Page Controller ── */
const DiscoverPage = {
  profiles: [...DEMO_PROFILES],
  filteredProfiles: [],
  likedProfiles: [],
  passedProfiles: [],

  /** Initialize the discover page */
  init() {
    const container = document.getElementById('discover-cards');
    if (!container) return;

    // Load saved interactions
    this.likedProfiles = JSON.parse(localStorage.getItem('myperson_likes') || '[]');
    this.passedProfiles = JSON.parse(localStorage.getItem('myperson_passes') || '[]');

    // Apply any saved filters
    this.filteredProfiles = [...this.profiles];
    
    // Initialize filters
    this.initFilters();
    
    // Render profiles
    this.renderProfiles();
    
    // Initialize match overlay
    this.initMatchOverlay();
  },

  /** Initialize filter controls */
  initFilters() {
    // Age range filter
    const ageMin = document.getElementById('filter-age-min');
    const ageMax = document.getElementById('filter-age-max');
    const ageValue = document.getElementById('filter-age-value');
    
    if (ageMin) {
      ageMin.addEventListener('input', () => {
        if (ageValue) ageValue.textContent = `${ageMin.value} - ${ageMax ? ageMax.value : '50'}`;
        this.applyFilters();
      });
    }
    
    if (ageMax) {
      ageMax.addEventListener('input', () => {
        if (ageValue) ageValue.textContent = `${ageMin ? ageMin.value : '18'} - ${ageMax.value}`;
        this.applyFilters();
      });
    }

    // Distance filter
    const distance = document.getElementById('filter-distance');
    const distValue = document.getElementById('filter-distance-value');
    if (distance) {
      distance.addEventListener('input', () => {
        if (distValue) distValue.textContent = `${distance.value} km`;
        this.applyFilters();
      });
    }

    // Gender filter
    const genderFilter = document.getElementById('filter-gender');
    if (genderFilter) {
      genderFilter.addEventListener('change', () => this.applyFilters());
    }

    // Looking for filter
    const lookingFilter = document.getElementById('filter-looking');
    if (lookingFilter) {
      lookingFilter.addEventListener('change', () => this.applyFilters());
    }

    // Reset filters
    const resetBtn = document.getElementById('filter-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => this.resetFilters());
    }
  },

  /** Apply all active filters */
  applyFilters() {
    const ageMin = parseInt(document.getElementById('filter-age-min')?.value || 18);
    const ageMax = parseInt(document.getElementById('filter-age-max')?.value || 50);
    const maxDist = parseInt(document.getElementById('filter-distance')?.value || 50);
    const gender = document.getElementById('filter-gender')?.value || 'all';
    const looking = document.getElementById('filter-looking')?.value || 'all';

    this.filteredProfiles = this.profiles.filter(profile => {
      // Filter by age
      if (profile.age < ageMin || profile.age > ageMax) return false;
      
      // Filter by gender
      if (gender !== 'all' && profile.gender !== gender) return false;
      
      // Filter by what they're looking for
      if (looking !== 'all' && profile.looking !== looking) return false;
      
      // Filter by distance
      const profileDist = parseInt(profile.distance);
      if (profileDist > maxDist) return false;

      // Filter out already interacted profiles
      if (this.likedProfiles.includes(profile.id) || this.passedProfiles.includes(profile.id)) return false;

      return true;
    });

    this.renderProfiles();
  },

  /** Reset all filters */
  resetFilters() {
    const ageMin = document.getElementById('filter-age-min');
    const ageMax = document.getElementById('filter-age-max');
    const distance = document.getElementById('filter-distance');
    const gender = document.getElementById('filter-gender');
    const looking = document.getElementById('filter-looking');
    
    if (ageMin) ageMin.value = 18;
    if (ageMax) ageMax.value = 50;
    if (distance) distance.value = 50;
    if (gender) gender.value = 'all';
    if (looking) looking.value = 'all';

    const ageValue = document.getElementById('filter-age-value');
    const distValue = document.getElementById('filter-distance-value');
    if (ageValue) ageValue.textContent = '18 - 50';
    if (distValue) distValue.textContent = '50 km';

    this.filteredProfiles = this.profiles.filter(p => 
      !this.likedProfiles.includes(p.id) && !this.passedProfiles.includes(p.id)
    );
    this.renderProfiles();
  },

  /** Render profile cards */
  renderProfiles() {
    const container = document.getElementById('discover-cards');
    if (!container) return;

    if (this.filteredProfiles.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 4rem 2rem;">
          <div style="font-size: 4rem; margin-bottom: 1rem;">💔</div>
          <h3 style="font-family: var(--font-heading); font-size: var(--fs-2xl); margin-bottom: 0.5rem;">
            No More Profiles
          </h3>
          <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">
            Try adjusting your filters or check back later for new matches.
          </p>
          <button class="btn btn--primary" onclick="DiscoverPage.resetFilters()">
            Reset Filters
          </button>
        </div>
      `;
      return;
    }

    container.innerHTML = this.filteredProfiles.map(profile => this.createProfileCard(profile)).join('');

    // Add event listeners to action buttons
    container.querySelectorAll('.action-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const action = btn.dataset.action;
        const profileId = btn.closest('.profile-card').dataset.id;
        
        if (action === 'like') this.likeProfile(profileId);
        else if (action === 'pass') this.passProfile(profileId);
        else if (action === 'superlike') this.superLikeProfile(profileId);
      });
    });

    // Add click to view detail
    container.querySelectorAll('.profile-card').forEach(card => {
      card.addEventListener('click', () => {
        const profileId = card.dataset.id;
        this.showProfileDetail(profileId);
      });
    });
  },

  /** Create HTML for a profile card */
  createProfileCard(profile) {
    const tagsHtml = profile.interests.slice(0, 3).map(i => 
      `<span class="profile-card-tag">${i}</span>`
    ).join('');

    return `
      <article class="profile-card fade-in" data-id="${profile.id}" aria-label="Profile of ${profile.firstName}">
        <div class="profile-card-image">
          <div class="profile-card-avatar" style="background: ${profile.gradient}">
            ${profile.initials}
          </div>
          <span class="profile-card-badge">📍 ${profile.distance}</span>
          ${profile.verified ? '<span class="profile-card-verified" title="Verified Profile">✓</span>' : ''}
        </div>
        <div class="profile-card-info">
          <h3 class="profile-card-name">
            ${profile.firstName} ${profile.lastName} 
            <span class="profile-card-age">, ${profile.age}</span>
          </h3>
          <p class="profile-card-location">📍 ${profile.location}</p>
          <p class="profile-card-bio">${profile.bio}</p>
          <div class="profile-card-tags">${tagsHtml}</div>
        </div>
        <div class="profile-card-actions">
          <button class="action-btn action-btn--pass" data-action="pass" aria-label="Pass on ${profile.firstName}" title="Pass">
            ✕
          </button>
          <button class="action-btn action-btn--like" data-action="like" aria-label="Like ${profile.firstName}" title="Like">
            ❤️
          </button>
          <button class="action-btn action-btn--superlike" data-action="superlike" aria-label="Super like ${profile.firstName}" title="Super Like">
            ⭐
          </button>
        </div>
      </article>
    `;
  },

  /** Handle liking a profile */
  likeProfile(profileId) {
    this.likedProfiles.push(profileId);
    localStorage.setItem('myperson_likes', JSON.stringify(this.likedProfiles));
    
    const card = document.querySelector(`.profile-card[data-id="${profileId}"]`);
    if (card) {
      card.style.transform = 'translateX(100%) rotate(15deg)';
      card.style.opacity = '0';
      card.style.transition = 'all 0.5s ease';
      
      setTimeout(() => {
        this.filteredProfiles = this.filteredProfiles.filter(p => p.id !== profileId);
        this.renderProfiles();
        
        // Random match chance (30%)
        if (Math.random() < 0.3) {
          const profile = this.profiles.find(p => p.id === profileId);
          this.showMatch(profile);
        }
      }, 500);
    }

    window.MyPerson.Toast.show('❤️ Liked!', 'success', 2000);
  },

  /** Handle passing on a profile */
  passProfile(profileId) {
    this.passedProfiles.push(profileId);
    localStorage.setItem('myperson_passes', JSON.stringify(this.passedProfiles));
    
    const card = document.querySelector(`.profile-card[data-id="${profileId}"]`);
    if (card) {
      card.style.transform = 'translateX(-100%) rotate(-15deg)';
      card.style.opacity = '0';
      card.style.transition = 'all 0.5s ease';
      
      setTimeout(() => {
        this.filteredProfiles = this.filteredProfiles.filter(p => p.id !== profileId);
        this.renderProfiles();
      }, 500);
    }
  },

  /** Handle super-liking a profile */
  superLikeProfile(profileId) {
    this.likedProfiles.push(profileId);
    localStorage.setItem('myperson_likes', JSON.stringify(this.likedProfiles));
    
    const card = document.querySelector(`.profile-card[data-id="${profileId}"]`);
    if (card) {
      card.style.transform = 'translateY(-100%) scale(1.1)';
      card.style.opacity = '0';
      card.style.transition = 'all 0.6s ease';
      
      setTimeout(() => {
        this.filteredProfiles = this.filteredProfiles.filter(p => p.id !== profileId);
        this.renderProfiles();
        
        // Higher match chance for super likes (60%)
        if (Math.random() < 0.6) {
          const profile = this.profiles.find(p => p.id === profileId);
          this.showMatch(profile);
        }
      }, 600);
    }

    window.MyPerson.Toast.show('⭐ Super Liked!', 'success', 2000);
  },

  /** Show match popup */
  showMatch(profile) {
    const overlay = document.getElementById('match-overlay');
    if (!overlay || !profile) return;

    const user = window.MyPerson.UserSession?.get();
    const userName = user ? user.firstName?.[0] || '?' : '?';

    overlay.querySelector('.match-avatar-them').textContent = profile.initials;
    overlay.querySelector('.match-avatar-them').style.background = profile.gradient;
    overlay.querySelector('.match-avatar-you').textContent = userName;
    overlay.querySelector('.match-text').textContent = `You and ${profile.firstName} liked each other!`;

    overlay.classList.add('active');

    /**
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     * API INTEGRATION POINT - Real-time Matching
     * 
     * In production, matching would use:
     * - WebSocket connections for real-time notifications
     * - Push notifications via Firebase Cloud Messaging
     * - Match algorithm on the backend
     * 
     * WebSocket example:
     * const ws = new WebSocket('wss://api.myperson.com/matches');
     * ws.onmessage = (event) => {
     *   const match = JSON.parse(event.data);
     *   if (match.type === 'new_match') {
     *     this.showMatch(match.profile);
     *   }
     * };
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     */
  },

  /** Initialize match overlay */
  initMatchOverlay() {
    const overlay = document.getElementById('match-overlay');
    if (!overlay) return;

    const closeBtn = overlay.querySelector('.match-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        overlay.classList.remove('active');
      });
    }

    const messageBtn = overlay.querySelector('.match-message-btn');
    if (messageBtn) {
      messageBtn.addEventListener('click', () => {
        overlay.classList.remove('active');
        window.MyPerson.Toast.show('💬 Messaging coming soon!', 'info');
      });
    }
  },

  /** Show full profile detail (modal) */
  showProfileDetail(profileId) {
    const profile = this.profiles.find(p => p.id === profileId);
    if (!profile) return;

    // For now, navigate to a profile view or show inline detail
    window.MyPerson.Toast.show(`Viewing ${profile.firstName}'s full profile...`, 'info', 2000);
  }
};

/* ── Initialize ── */
document.addEventListener('DOMContentLoaded', () => {
  DiscoverPage.init();
  
  // Re-init scroll animations for dynamically added cards
  setTimeout(() => {
    if (window.MyPerson?.ScrollAnimations) {
      window.MyPerson.ScrollAnimations?.init?.();
    }
    // Manual trigger for fade-in cards
    document.querySelectorAll('.discover-cards .fade-in').forEach(el => {
      el.classList.add('visible');
    });
  }, 300);
});
