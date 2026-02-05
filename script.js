// Theme Toggle System
(function () {
  // Check for saved theme preference or default to 'dark'
  const currentTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', currentTheme);
})();

// Mobile Menu Toggle
document.addEventListener('DOMContentLoaded', () => {
  // Theme Toggle Button
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

      // Add transition class to body for smooth color changes
      document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';

      // Update theme
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);

      // Add bounce animation to button
      themeToggle.style.transform = 'scale(0.9)';
      setTimeout(() => {
        themeToggle.style.transform = 'scale(1)';
      }, 150);
    });
  }

  // Back to Top Button
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    // Show/hide button based on scroll position
    window.addEventListener('scroll', () => {
      if (window.pageYOffset > 300) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    });

    // Scroll to top on click
    backToTop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  const hamburger = document.querySelector('.hamburger');
  const navUl = document.querySelector('nav ul');

  if (hamburger && navUl) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navUl.classList.toggle('active');
    });

    document.addEventListener('click', (e) => {
      if (!navUl.contains(e.target) && !hamburger.contains(e.target) && navUl.classList.contains('active')) {
        navUl.classList.remove('active');
        hamburger.classList.remove('active');
      }
    });

    navUl.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navUl.classList.remove('active');
        hamburger.classList.remove('active');
      });
    });
  }

  // --- CAROUSEL & LIGHTBOX LOGIC ---
  // Only run if we are on a product page with #slides
  const sliderContainer = document.querySelector('.slider');
  const slidesContainer = document.getElementById('slides');

  if (sliderContainer && slidesContainer) {
    const images = Array.from(slidesContainer.querySelectorAll('img'));

    // 1. Create Thumbnails Container
    const thumbContainer = document.createElement('div');
    thumbContainer.className = 'thumbnails-row';
    const wrapper = document.createElement('div');
    wrapper.className = 'slider-wrapper';
    sliderContainer.parentNode.insertBefore(wrapper, sliderContainer);
    wrapper.appendChild(sliderContainer);
    wrapper.appendChild(thumbContainer);

    // 2. Generate Thumbnails
    images.forEach((img, index) => {
      const thumb = document.createElement('img');
      thumb.src = img.src;
      thumb.className = index === 0 ? 'thumb active' : 'thumb';
      thumb.onclick = () => {
        // Update specific page slide index if it exists in global scope or manage locally
        // The pages use 'move(d)' or 'moveSlide(d)' which rely on global 'i' or 'slideIndex'
        // We will try to update the existing global variables if possible, or just force the transform.

        // Try to find which variable is being used. DOT KNIT uses 'i'.
        // To be safe, we will just manually update the transform and the index.
        if (typeof i !== 'undefined') i = index;
        if (typeof slideIndex !== 'undefined') slideIndex = index;

        slidesContainer.style.transform = `translateX(-${index * 100}%)`;

        // Update active thumb
        document.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
      };
      thumbContainer.appendChild(thumb);
    });

    // 3. Lightbox (Zoom)
    // Create Lightbox Elements
    const lightbox = document.createElement('div');
    lightbox.id = 'lightbox';
    lightbox.className = 'lightbox';
    lightbox.innerHTML = `
            <span class="close-lightbox">&times;</span>
            <img class="lightbox-content" id="lightbox-img">
        `;
    document.body.appendChild(lightbox);

    const lightboxImg = document.getElementById('lightbox-img');
    const closeBtn = document.querySelector('.close-lightbox');

    // Open Lightbox on Main Image Click
    images.forEach(img => {
      img.style.cursor = 'zoom-in';
      img.addEventListener('click', () => {
        lightbox.style.display = 'block';
        lightboxImg.src = img.src;
      });
    });

    // Close Logic
    closeBtn.onclick = () => {
      lightbox.style.display = 'none';
    }

    lightbox.onclick = (e) => {
      if (e.target === lightbox) {
        lightbox.style.display = 'none';
      }
    }
  }
});

// Slider logic for fabric pages
let slideIndex = 0;
function moveSlide(dir) {
  const slides = document.querySelector('.slides');
  if (!slides) return;
  const total = slides.children.length;
  slideIndex = (slideIndex + dir + total) % total;
  slides.style.transform = `translateX(-${slideIndex * 100}%)`;
}

// --- LIQUID FABRIC CURSOR ANIMATION ---
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('fabricCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];
  let mouse = { x: 0, y: 0, px: 0, py: 0 };
  let animationId;

  // Resize canvas
  function resize() {
    width = canvas.width = canvas.offsetWidth;
    height = canvas.height = canvas.offsetHeight;
    initParticles();
  }

  // Particle class for liquid fabric effect
  class Particle {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.baseX = x;
      this.baseY = y;
      this.vx = 0;
      this.vy = 0;
      this.size = Math.random() * 2 + 1;
    }

    update() {
      // Calculate distance from mouse
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const maxDist = 150;

      if (dist < maxDist) {
        const force = (maxDist - dist) / maxDist;
        const angle = Math.atan2(dy, dx);
        this.vx += Math.cos(angle) * force * 0.6;
        this.vy += Math.sin(angle) * force * 0.6;
      }

      // Spring back to base position
      this.vx += (this.baseX - this.x) * 0.05;
      this.vy += (this.baseY - this.y) * 0.05;

      // Damping
      this.vx *= 0.85;
      this.vy *= 0.85;

      // Update position
      this.x += this.vx;
      this.y += this.vy;
    }

    draw() {
      ctx.fillStyle = getComputedStyle(document.documentElement)
        .getPropertyValue('--accent-primary').trim() || '#3b82f6';
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Initialize particles in a grid
  function initParticles() {
    particles = [];
    const spacing = 40;
    const cols = Math.ceil(width / spacing);
    const rows = Math.ceil(height / spacing);

    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const x = i * spacing + (j % 2) * (spacing / 2);
        const y = j * spacing;
        particles.push(new Particle(x, y));
      }
    }
  }

  // Draw connections between nearby particles (fabric mesh)
  function drawConnections() {
    ctx.globalAlpha = 0.15;
    ctx.strokeStyle = getComputedStyle(document.documentElement)
      .getPropertyValue('--accent-primary').trim() || '#3b82f6';
    ctx.lineWidth = 0.5;

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 50) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  // Animation loop
  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Update and draw particles
    particles.forEach(p => {
      p.update();
      p.draw();
    });

    // Draw fabric mesh
    drawConnections();

    animationId = requestAnimationFrame(animate);
  }

  // Track mouse movement
  window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.px = mouse.x;
    mouse.py = mouse.y;
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  // Initialize
  resize();
  window.addEventListener('resize', resize);
  animate();

  // Cleanup on page unload
  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(animationId);
  });
});


// Scroll Reveal
document.addEventListener('DOMContentLoaded', () => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

  document.querySelectorAll('section, .card, h2, p, footer, .announcement-box').forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });

  // Scroll Progress Bar
  const scrollProgress = document.getElementById('scrollProgress');
  if (scrollProgress) {
    window.addEventListener('scroll', () => {
      const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = (winScroll / height) * 100;
      scrollProgress.style.width = scrolled + '%';
    });
  }

  // Statistics Counter Animation
  const statNumbers = document.querySelectorAll('.stat-number');
  if (statNumbers.length) {
    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const target = parseInt(entry.target.getAttribute('data-target'));
          const duration = 2000; // 2 seconds
          const increment = target / (duration / 16); // 60fps
          let current = 0;

          const updateCounter = () => {
            current += increment;
            if (current < target) {
              entry.target.textContent = Math.ceil(current) + (target >= 100 ? '+' : '');
              requestAnimationFrame(updateCounter);
            } else {
              entry.target.textContent = target + (target >= 100 ? '+' : '');
            }
          };

          updateCounter();
          statsObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    statNumbers.forEach(stat => statsObserver.observe(stat));
  }
});
