/**
 * ============================================================
 * MY PERSON - Cinematic Video-Style Loader
 * Creates a premium 4K video-like loading experience with
 * canvas-based particle effects, heart animations, and
 * cinematic brand reveal.
 * ============================================================
 */

class CinematicLoader {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.particles = [];
    this.hearts = [];
    this.progress = 0;
    this.targetProgress = 0;
    this.isComplete = false;
    this.animationFrame = null;
    this.startTime = Date.now();
    this.duration = 4500; // 4.5 seconds loading time
    
    // Check if loader was already shown this session
    if (sessionStorage.getItem('myperson_loader_shown')) {
      this.skipLoader();
      return;
    }
    
    this.init();
  }

  /**
   * Skip the loader if already shown
   */
  skipLoader() {
    const loader = document.getElementById('video-loader');
    if (loader) {
      loader.style.display = 'none';
    }
    document.body.classList.remove('loading');
  }

  /**
   * Initialize the loader canvas and animations
   */
  init() {
    document.body.classList.add('loading');
    
    const loader = document.getElementById('video-loader');
    if (!loader) return;

    // Create canvas element for particle effects
    this.canvas = document.createElement('canvas');
    this.canvas.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;';
    loader.insertBefore(this.canvas, loader.firstChild);
    
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    
    // Create initial particles
    this.createParticles();
    this.createHearts();
    
    // Start animation loop
    this.animate();
    
    // Listen for window resize
    window.addEventListener('resize', () => this.resize());
    
    // Start progress simulation
    this.simulateProgress();
  }

  /**
   * Handle canvas resize
   */
  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  /**
   * Create floating particles for cinematic effect
   */
  createParticles() {
    const count = Math.min(100, Math.floor(window.innerWidth / 15));
    
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: Math.random() * 3 + 0.5,
        speedX: (Math.random() - 0.5) * 0.5,
        speedY: (Math.random() - 0.5) * 0.5,
        opacity: Math.random() * 0.5 + 0.1,
        color: Math.random() > 0.5 ? '196, 30, 58' : '245, 230, 211', // Red or Beige
        pulseSpeed: Math.random() * 0.02 + 0.01,
        pulseOffset: Math.random() * Math.PI * 2,
      });
    }
  }

  /**
   * Create floating heart shapes
   */
  createHearts() {
    const count = 15;
    
    for (let i = 0; i < count; i++) {
      this.hearts.push({
        x: Math.random() * window.innerWidth,
        y: window.innerHeight + Math.random() * 200,
        size: Math.random() * 15 + 8,
        speedY: -(Math.random() * 1.5 + 0.5),
        speedX: (Math.random() - 0.5) * 0.3,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.02,
        opacity: Math.random() * 0.3 + 0.1,
        delay: Math.random() * 3000,
      });
    }
  }

  /**
   * Draw a heart shape on canvas
   */
  drawHeart(x, y, size, rotation, opacity) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = opacity;
    ctx.fillStyle = `rgba(196, 30, 58, ${opacity})`;
    ctx.beginPath();
    
    const topCurveHeight = size * 0.3;
    ctx.moveTo(0, topCurveHeight);
    
    // Top left curve
    ctx.bezierCurveTo(0, -topCurveHeight, -size, -topCurveHeight, -size, topCurveHeight);
    // Bottom left
    ctx.bezierCurveTo(-size, size * 0.6, 0, size * 0.9, 0, size * 1.2);
    // Bottom right
    ctx.bezierCurveTo(0, size * 0.9, size, size * 0.6, size, topCurveHeight);
    // Top right curve
    ctx.bezierCurveTo(size, -topCurveHeight, 0, -topCurveHeight, 0, topCurveHeight);
    
    ctx.fill();
    ctx.restore();
  }

  /**
   * Main animation loop
   */
  animate() {
    if (this.isComplete) return;
    
    const ctx = this.ctx;
    const elapsed = Date.now() - this.startTime;
    
    // Clear canvas with fade effect
    ctx.fillStyle = 'rgba(10, 10, 10, 0.15)';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Draw radial gradient overlay
    const gradient = ctx.createRadialGradient(
      this.canvas.width / 2, this.canvas.height / 2, 0,
      this.canvas.width / 2, this.canvas.height / 2, this.canvas.width * 0.6
    );
    gradient.addColorStop(0, 'rgba(196, 30, 58, 0.03)');
    gradient.addColorStop(0.5, 'rgba(10, 10, 10, 0)');
    gradient.addColorStop(1, 'rgba(10, 10, 10, 0.1)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Update and draw particles
    this.particles.forEach(p => {
      p.x += p.speedX;
      p.y += p.speedY;
      
      // Wrap around
      if (p.x < 0) p.x = this.canvas.width;
      if (p.x > this.canvas.width) p.x = 0;
      if (p.y < 0) p.y = this.canvas.height;
      if (p.y > this.canvas.height) p.y = 0;
      
      // Pulsing opacity
      const pulse = Math.sin(elapsed * p.pulseSpeed + p.pulseOffset) * 0.3 + 0.7;
      
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * pulse, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color}, ${p.opacity * pulse})`;
      ctx.fill();
      
      // Add glow effect for larger particles
      if (p.size > 1.5) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.opacity * 0.1})`;
        ctx.fill();
      }
    });

    // Update and draw hearts
    this.hearts.forEach(h => {
      if (elapsed < h.delay) return;
      
      h.y += h.speedY;
      h.x += h.speedX;
      h.rotation += h.rotationSpeed;
      
      // Reset heart when it goes off screen
      if (h.y < -50) {
        h.y = this.canvas.height + 50;
        h.x = Math.random() * this.canvas.width;
      }
      
      this.drawHeart(h.x, h.y, h.size, h.rotation, h.opacity);
    });

    // Draw connecting lines between nearby particles
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const dx = this.particles[i].x - this.particles[j].x;
        const dy = this.particles[i].y - this.particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(this.particles[i].x, this.particles[i].y);
          ctx.lineTo(this.particles[j].x, this.particles[j].y);
          ctx.strokeStyle = `rgba(196, 30, 58, ${0.05 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    
    this.animationFrame = requestAnimationFrame(() => this.animate());
  }

  /**
   * Simulate loading progress
   */
  simulateProgress() {
    const progressFill = document.querySelector('.loader-progress-fill');
    const progressText = document.querySelector('.loader-progress-text');
    
    const updateProgress = () => {
      const elapsed = Date.now() - this.startTime;
      const normalizedProgress = Math.min(elapsed / this.duration, 1);
      
      // Eased progress curve (fast start, slow middle, fast end)
      this.progress = this.easeInOutCubic(normalizedProgress) * 100;
      
      if (progressFill) {
        progressFill.style.width = `${this.progress}%`;
      }
      
      if (progressText) {
        progressText.textContent = `${Math.round(this.progress)}%`;
      }
      
      if (this.progress < 100) {
        requestAnimationFrame(updateProgress);
      } else {
        this.complete();
      }
    };
    
    requestAnimationFrame(updateProgress);
  }

  /**
   * Easing function for smooth progress
   */
  easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  /**
   * Complete the loading sequence
   */
  complete() {
    this.isComplete = true;
    
    // Mark as shown in session
    sessionStorage.setItem('myperson_loader_shown', 'true');
    
    const loader = document.getElementById('video-loader');
    if (loader) {
      loader.classList.add('fade-out');
      
      setTimeout(() => {
        loader.style.display = 'none';
        document.body.classList.remove('loading');
        
        // Cancel animation frame
        if (this.animationFrame) {
          cancelAnimationFrame(this.animationFrame);
        }
        
        // Trigger page entrance animations
        document.dispatchEvent(new CustomEvent('loaderComplete'));
      }, 800);
    }
  }
}

// Initialize loader when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new CinematicLoader();
});
