/**
 * ============================================================
 *  ULIS Digital Portfolio — Main JavaScript
 *  Vanilla ES6 · No build tools · GitHub Pages ready
 * ============================================================
 *  Features:
 *   1. Loading screen          12. Back to top
 *   2. Custom cursor            13. Ambient music (Web Audio)
 *   3. Particle system          14. PDF modal
 *   4. Typing effect            15. 3D card tilt
 *   5. Scroll progress bar      16. Parallax
 *   6. Scroll spy               17. Easter egg (Konami)
 *   7. Mobile menu              18. Navbar scroll class
 *   8. Theme toggle             19. Achievement badges
 *   9. Scroll animations        20. Lazy loading
 *  10. Counter animation        21. Floating elements
 *  11. Skill bars               22. Section stagger
 * ============================================================
 */

;(function () {
  'use strict';

  /* ──────────────────────────────────────────────
   *  0. UTILITY HELPERS
   * ────────────────────────────────────────────── */

  /** Safely query a single element */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);

  /** Safely query all matching elements */
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /** Throttle helper – limits fn calls to once per `delay` ms */
  function throttle(fn, delay = 16) {
    let last = 0;
    return function (...args) {
      const now = performance.now();
      if (now - last >= delay) {
        last = now;
        fn.apply(this, args);
      }
    };
  }

  /** Debounce helper */
  function debounce(fn, wait = 200) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  /** Check if device has a coarse pointer (touch device) */
  const isTouchDevice = () =>
    'ontouchstart' in window || navigator.maxTouchPoints > 0;

  /** Linear interpolation */
  const lerp = (a, b, t) => a + (b - a) * t;

  /** Clamp a number between min and max */
  const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

  /** Random float in range */
  const rand = (min, max) => Math.random() * (max - min) + min;

  /** Random integer in range (inclusive) */
  const randInt = (min, max) => Math.floor(rand(min, max + 1));


  /* ──────────────────────────────────────────────
   *  1. LOADING SCREEN
   *  Shows for at least 2 seconds, then fades out.
   * ────────────────────────────────────────────── */
  const LoadingScreen = (() => {
    const el = $('#loading-screen');
    if (!el) return { init() {} };

    let readyAt = null;
    const MIN_DISPLAY_MS = 1200;

    function hide() {
      el.style.opacity = '0';
      el.style.pointerEvents = 'none';
      setTimeout(() => {
        el.style.display = 'none';
        document.body.classList.add('loaded');
      }, 600);
    }

    function tryHide() {
      const elapsed = performance.now() - readyAt;
      if (elapsed >= MIN_DISPLAY_MS) {
        hide();
      } else {
        setTimeout(hide, MIN_DISPLAY_MS - elapsed);
      }
    }

    return {
      init() {
        readyAt = performance.now();
        // Hide once the page is fully loaded (images, fonts, etc.)
        if (document.readyState === 'complete') {
          tryHide();
        } else {
          window.addEventListener('load', tryHide);
        }
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  2. CUSTOM CURSOR
   *  Two-element cursor with glow & grow on hover.
   *  Disabled on touch devices.
   * ────────────────────────────────────────────── */
  const CustomCursor = (() => {
    const cursor = $('.cursor');
    const follower = $('.cursor-follower');
    if (!cursor || !follower || isTouchDevice()) return { init() {} };

    let mx = -100, my = -100;   // mouse position
    let fx = -100, fy = -100;   // follower position (lerped)

    // Interactive selectors that trigger the "grow" effect
    const INTERACTIVE = 'a, button, [role="button"], input, textarea, select, .project-card, .nav-link, .btn, #theme-toggle, #music-toggle, #back-to-top, .modal-close, .achievement-badge';

    function onMouseMove(e) {
      mx = e.clientX;
      my = e.clientY;
      cursor.style.transform = `translate(${mx}px, ${my}px)`;
    }

    function animate() {
      fx = lerp(fx, mx, 0.15);
      fy = lerp(fy, my, 0.15);
      follower.style.transform = `translate(${fx}px, ${fy}px)`;
      requestAnimationFrame(animate);
    }

    function grow() {
      cursor.classList.add('cursor--active');
      follower.classList.add('cursor-follower--active');
    }

    function shrink() {
      cursor.classList.remove('cursor--active');
      follower.classList.remove('cursor-follower--active');
    }

    return {
      init() {
        document.addEventListener('mousemove', onMouseMove);
        // Event delegation for grow / shrink
        document.addEventListener('mouseover', (e) => {
          if (e.target.closest(INTERACTIVE)) grow();
        });
        document.addEventListener('mouseout', (e) => {
          if (e.target.closest(INTERACTIVE)) shrink();
        });
        animate();
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  3. PARTICLE SYSTEM
   *  Lightweight canvas particles in the hero.
   * ────────────────────────────────────────────── */
  const Particles = (() => {
    const canvas = $('#particles-canvas');
    if (!canvas) return { init() {} };

    const ctx = canvas.getContext('2d');
    let width, height;
    const particles = [];
    const PARTICLE_COUNT = 60;
    const MAX_CONNECT_DIST = 120;

    class Particle {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = rand(0, width);
        this.y = rand(0, height);
        this.r = rand(1.2, 3);
        this.vx = rand(-0.4, 0.4);
        this.vy = rand(-0.4, 0.4);
        this.alpha = rand(0.3, 0.8);
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        // Wrap around edges
        if (this.x < -10) this.x = width + 10;
        if (this.x > width + 10) this.x = -10;
        if (this.y < -10) this.y = height + 10;
        if (this.y > height + 10) this.y = -10;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
        ctx.fill();
      }
    }

    function resize() {
      const hero = $('#hero');
      width = canvas.width = hero ? hero.offsetWidth : window.innerWidth;
      height = canvas.height = hero ? hero.offsetHeight : window.innerHeight;
    }

    function drawConnections() {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < MAX_CONNECT_DIST) {
            const alpha = (1 - dist / MAX_CONNECT_DIST) * 0.25;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }
    }

    function loop() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.update();
        p.draw();
      }
      drawConnections();
      requestAnimationFrame(loop);
    }

    return {
      init() {
        resize();
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          particles.push(new Particle());
        }
        loop();
        window.addEventListener('resize', debounce(resize, 250));
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  4. TYPING EFFECT
   *  Cycles through Vietnamese phrases with a
   *  type-then-delete animation loop.
   * ────────────────────────────────────────────── */
  const TypingEffect = (() => {
    const el = $('#typed-text');
    if (!el) return { init() {} };

    const PHRASES = [
      'Sinh viên ULIS - ĐHQGHN',
      'Khám phá Công nghệ số',
      'Ứng dụng Trí tuệ nhân tạo',
      'Sáng tạo & Liêm chính'
    ];

    const TYPE_SPEED   = 80;   // ms per character typed
    const DELETE_SPEED  = 40;   // ms per character deleted
    const PAUSE_AFTER   = 2000; // pause after full phrase
    const PAUSE_BEFORE  = 500;  // pause before typing next

    let phraseIdx = 0;
    let charIdx   = 0;
    let isDeleting = false;

    function tick() {
      const current = PHRASES[phraseIdx];

      if (isDeleting) {
        charIdx--;
        el.textContent = current.substring(0, charIdx);
        if (charIdx === 0) {
          isDeleting = false;
          phraseIdx = (phraseIdx + 1) % PHRASES.length;
          setTimeout(tick, PAUSE_BEFORE);
          return;
        }
        setTimeout(tick, DELETE_SPEED);
      } else {
        charIdx++;
        el.textContent = current.substring(0, charIdx);
        if (charIdx === current.length) {
          isDeleting = true;
          setTimeout(tick, PAUSE_AFTER);
          return;
        }
        setTimeout(tick, TYPE_SPEED);
      }
    }

    return {
      init() {
        setTimeout(tick, 800); // slight delay so loading screen settles
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  5. SCROLL PROGRESS BAR
   *  Updates the width of #scroll-progress to
   *  reflect how far the user has scrolled.
   * ────────────────────────────────────────────── */
  const ScrollProgress = (() => {
    const bar = $('#scroll-progress');
    if (!bar) return { init() {} };

    function update() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      bar.style.width = `${pct}%`;
    }

    return {
      init() {
        window.addEventListener('scroll', throttle(update), { passive: true });
        update();
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  6. SCROLL SPY
   *  Highlights the nav link whose section is
   *  currently in the viewport centre.
   * ────────────────────────────────────────────── */
  const ScrollSpy = (() => {
    const navLinks = $$('.nav-links a[href^="#"]');
    if (!navLinks.length) return { init() {} };

    const sections = navLinks
      .map(link => $(link.getAttribute('href')))
      .filter(Boolean);

    function update() {
      const scrollY = window.scrollY + window.innerHeight / 3;

      let activeId = '';
      for (const sec of sections) {
        if (sec.offsetTop <= scrollY) {
          activeId = sec.id;
        }
      }

      navLinks.forEach(link => {
        link.classList.toggle(
          'active',
          link.getAttribute('href') === `#${activeId}`
        );
      });
    }

    return {
      init() {
        window.addEventListener('scroll', throttle(update), { passive: true });
        update();
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  7. MOBILE HAMBURGER MENU
   *  Toggles the visibility of .nav-links on
   *  small screens.
   * ────────────────────────────────────────────── */
  const MobileMenu = (() => {
    const btn = $('#mobile-menu-btn');
    const nav = $('.nav-links');
    if (!btn || !nav) return { init() {} };

    function toggle() {
      nav.classList.toggle('nav-open');
      btn.classList.toggle('menu-active');
      // Toggle aria attribute
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
    }

    function closeOnLinkClick(e) {
      if (e.target.closest('.nav-links a')) {
        nav.classList.remove('nav-open');
        btn.classList.remove('menu-active');
        btn.setAttribute('aria-expanded', 'false');
      }
    }

    return {
      init() {
        btn.addEventListener('click', toggle);
        nav.addEventListener('click', closeOnLinkClick);
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  8. DARK / LIGHT MODE TOGGLE
   *  Persists preference in localStorage.
   * ────────────────────────────────────────────── */
  const ThemeToggle = (() => {
    return {
      init() {
        document.body.classList.add('light-mode');
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  9. SCROLL ANIMATIONS (AOS-like)
   *  Uses IntersectionObserver to add .visible
   *  when elements enter the viewport.
   * ────────────────────────────────────────────── */
  const ScrollAnimations = (() => {
    const ANIM_CLASSES = [
      '.fade-in',
      '.slide-up',
      '.slide-left',
      '.slide-right',
      '.zoom-in'
    ];

    const elements = $$(ANIM_CLASSES.join(', '));
    if (!elements.length) return { init() {} };

    return {
      init() {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // only animate once
              }
            });
          },
          { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
        );

        elements.forEach(el => observer.observe(el));
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  10. NUMBER COUNTER ANIMATION
   *  Counts from 0 to the target when .counter
   *  elements scroll into view.
   * ────────────────────────────────────────────── */
  const CounterAnimation = (() => {
    const counters = $$('.counter');
    if (!counters.length) return { init() {} };

    function animateCounter(el) {
      const target = parseInt(el.getAttribute('data-target') || el.textContent, 10);
      if (isNaN(target)) return;
      const duration = 2000; // ms
      const start = performance.now();

      function step(now) {
        const progress = clamp((now - start) / duration, 0, 1);
        // ease-out quad
        const eased = 1 - (1 - progress) * (1 - progress);
        el.textContent = Math.round(eased * target);
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = target;
        }
      }
      requestAnimationFrame(step);
    }

    return {
      init() {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.5 }
        );
        counters.forEach(c => observer.observe(c));
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  11. SKILL BARS ANIMATION
   *  Animates the width of .skill-bar elements
   *  when they enter the viewport.
   * ────────────────────────────────────────────── */
  const SkillBars = (() => {
    const bars = $$('.skill-bar');
    if (!bars.length) return { init() {} };

    return {
      init() {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                const fill = entry.target.querySelector('.skill-fill') || entry.target;
                const pct = fill.getAttribute('data-percent') || fill.dataset.width || '0';
                // Apply the width – triggers CSS transition
                fill.style.width = pct.includes('%') ? pct : `${pct}%`;
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.3 }
        );
        bars.forEach(b => observer.observe(b));
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  12. BACK TO TOP BUTTON
   *  Appears after 300px of scroll.
   * ────────────────────────────────────────────── */
  const BackToTop = (() => {
    const btn = $('#back-to-top');
    if (!btn) return { init() {} };

    function toggleVisibility() {
      if (window.scrollY > 300) {
        btn.classList.add('show');
      } else {
        btn.classList.remove('show');
      }
    }

    function scrollToTop() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    return {
      init() {
        window.addEventListener('scroll', throttle(toggleVisibility), { passive: true });
        btn.addEventListener('click', scrollToTop);
        toggleVisibility();
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  13. AMBIENT MUSIC (Web Audio API)
   *  Generates a calm drone / pad tone.
   *  Toggle play / pause — never auto-plays.
   * ────────────────────────────────────────────── */
  const AmbientMusic = (() => {
    const btn = $('#music-toggle');
    if (!btn) return { init() {} };

    let audioCtx  = null;
    let isPlaying = false;
    let masterGain = null;
    let oscillators = [];

    /** Create a gentle ambient pad using stacked sine waves */
    function createPad() {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.08;  // keep it quiet
      masterGain.connect(audioCtx.destination);

      // Stack of detuned sine waves for a lush pad
      const freqs = [130.81, 196.00, 261.63, 329.63]; // C3 G3 C4 E4 (C major)

      freqs.forEach(freq => {
        const osc = audioCtx.createOscillator();
        const oscGain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        oscGain.gain.value = 0.25;
        osc.connect(oscGain);
        oscGain.connect(masterGain);
        osc.start();
        oscillators.push(osc);

        // Add slight detuned copy for width
        const osc2 = audioCtx.createOscillator();
        const osc2Gain = audioCtx.createGain();
        osc2.type = 'sine';
        osc2.frequency.value = freq + rand(-1.5, 1.5);
        osc2Gain.gain.value = 0.15;
        osc2.connect(osc2Gain);
        osc2Gain.connect(masterGain);
        osc2.start();
        oscillators.push(osc2);
      });
    }

    function play() {
      if (!audioCtx) createPad();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      masterGain.gain.setTargetAtTime(0.08, audioCtx.currentTime, 0.3);
      isPlaying = true;
      btn.classList.add('playing');
      btn.setAttribute('aria-label', 'Pause ambient music');
    }

    function pause() {
      if (!audioCtx || !masterGain) return;
      masterGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.3);
      isPlaying = false;
      btn.classList.remove('playing');
      btn.setAttribute('aria-label', 'Play ambient music');
    }

    function toggle() {
      isPlaying ? pause() : play();
    }

    return {
      init() {
        btn.setAttribute('aria-label', 'Play ambient music');
        btn.addEventListener('click', toggle);
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  14. PDF MODAL
   *  Opens a modal with an iframe to display
   *  project PDFs. Close on backdrop / X / Escape.
   * ────────────────────────────────────────────── */
  const PDFModal = (() => {
    const modal = $('#pdf-modal');
    const frame = $('#pdf-frame');
    const closeBtn = modal ? modal.querySelector('.modal-close') : null;
    if (!modal || !frame) return { init() {} };

    function open(pdfPath) {
      frame.src = pdfPath;
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
      // Focus trap
      if (closeBtn) closeBtn.focus();
    }

    function close() {
      modal.classList.remove('active');
      frame.src = '';
      document.body.style.overflow = '';
    }

    return {
      init() {
        // Delegate click on any element with data-pdf
        document.addEventListener('click', (e) => {
          const trigger = e.target.closest('[data-pdf]');
          if (trigger) {
            e.preventDefault();
            open(trigger.getAttribute('data-pdf'));
          }
        });

        // Close button
        if (closeBtn) closeBtn.addEventListener('click', close);

        // Click on backdrop (outside modal content)
        modal.addEventListener('click', (e) => {
          if (e.target === modal || e.target.classList.contains('pdf-modal-overlay')) close();
        });

        // Escape key
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && modal.classList.contains('active')) {
            close();
          }
        });
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  15. 3D CARD TILT EFFECT
   *  Subtle perspective transform when hovering
   *  over .project-card elements.
   * ────────────────────────────────────────────── */
  const CardTilt = (() => {
    const cards = $$('.project-card');
    if (!cards.length || isTouchDevice()) return { init() {} };

    const MAX_TILT = 8; // degrees

    function handleMove(e) {
      const card = e.currentTarget;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;   // cursor pos inside card
      const y = e.clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const rotateX = ((y - cy) / cy) * -MAX_TILT;
      const rotateY = ((x - cx) / cx) *  MAX_TILT;

      card.style.transform =
        `perspective(800px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.03, 1.03, 1.03)`;
    }

    function handleLeave(e) {
      e.currentTarget.style.transform =
        'perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    }

    return {
      init() {
        cards.forEach(card => {
          card.style.transition = 'transform 0.4s ease';
          card.addEventListener('mousemove', handleMove);
          card.addEventListener('mouseleave', handleLeave);
        });
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  16. PARALLAX EFFECT
   *  Moves elements with [data-parallax-speed]
   *  at different rates on scroll.
   * ────────────────────────────────────────────── */
  const Parallax = (() => {
    const elements = $$('[data-parallax-speed]');
    if (!elements.length) return { init() {} };

    function update() {
      const scrollY = window.scrollY;
      elements.forEach(el => {
        const speed = parseFloat(el.dataset.parallaxSpeed) || 0.3;
        const yOffset = scrollY * speed;
        el.style.transform = `translateY(${yOffset}px)`;
      });
    }

    return {
      init() {
        window.addEventListener('scroll', throttle(update), { passive: true });
        update();
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  17. EASTER EGG — KONAMI CODE
   *  ↑↑↓↓←→←→BA triggers a confetti burst.
   * ────────────────────────────────────────────── */
  const EasterEgg = (() => {
    const KONAMI = [
      'ArrowUp', 'ArrowUp',
      'ArrowDown', 'ArrowDown',
      'ArrowLeft', 'ArrowRight',
      'ArrowLeft', 'ArrowRight',
      'b', 'a'
    ];
    let pos = 0;

    /** Create a simple confetti effect using DOM elements */
    function confetti() {
      const COLORS = ['#ff6b6b', '#feca57', '#48dbfb', '#ff9ff3', '#54a0ff', '#5f27cd'];
      const COUNT = 120;
      const container = document.createElement('div');
      container.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        pointer-events: none; z-index: 99999; overflow: hidden;
      `;
      document.body.appendChild(container);

      for (let i = 0; i < COUNT; i++) {
        const piece = document.createElement('div');
        const size = rand(6, 12);
        const color = COLORS[randInt(0, COLORS.length - 1)];
        const startX = rand(0, window.innerWidth);
        const drift = rand(-150, 150);
        const duration = rand(2000, 4000);
        const rotation = rand(0, 720);

        piece.style.cssText = `
          position: absolute;
          top: -20px;
          left: ${startX}px;
          width: ${size}px;
          height: ${size * rand(0.5, 1.5)}px;
          background: ${color};
          border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
          opacity: 1;
          transform: rotate(0deg);
          animation: confetti-fall ${duration}ms ease-out forwards;
        `;

        // Inject unique keyframes per piece
        const animName = `confetti-fall-${i}`;
        const keyframes = `
          @keyframes ${animName} {
            0%   { transform: translateY(0) translateX(0) rotate(0deg); opacity: 1; }
            100% { transform: translateY(${window.innerHeight + 40}px) translateX(${drift}px) rotate(${rotation}deg); opacity: 0; }
          }
        `;
        const style = document.createElement('style');
        style.textContent = keyframes;
        document.head.appendChild(style);
        piece.style.animationName = animName;

        container.appendChild(piece);

        // Clean up individual style tags after animation
        setTimeout(() => style.remove(), duration + 100);
      }

      // Remove container after longest animation
      setTimeout(() => container.remove(), 4500);
    }

    return {
      init() {
        document.addEventListener('keydown', (e) => {
          if (e.key === KONAMI[pos]) {
            pos++;
            if (pos === KONAMI.length) {
              confetti();
              pos = 0;
            }
          } else {
            pos = 0;
          }
        });
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  18. NAVBAR SCROLL CLASS
   *  Adds .scrolled to #navbar after scrolling
   *  past 50px to make it opaque.
   * ────────────────────────────────────────────── */
  const NavbarScroll = (() => {
    const navbar = $('#navbar');
    if (!navbar) return { init() {} };

    function update() {
      navbar.classList.toggle('scrolled', window.scrollY > 50);
    }

    return {
      init() {
        window.addEventListener('scroll', throttle(update), { passive: true });
        update();
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  19. ACHIEVEMENT BADGES
   *  Adds .unlocked class when badges scroll
   *  into view, triggering CSS animations.
   * ────────────────────────────────────────────── */
  const AchievementBadges = (() => {
    const badges = $$('.achievement-badge');
    if (!badges.length) return { init() {} };

    return {
      init() {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry, i) => {
              if (entry.isIntersecting) {
                // Stagger the unlock animation
                setTimeout(() => {
                  entry.target.classList.add('unlocked');
                }, i * 200);
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.4 }
        );
        badges.forEach(b => observer.observe(b));
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  20. LAZY LOADING IMAGES
   *  Loads images with data-src when they enter
   *  the viewport (native fallback supported).
   * ────────────────────────────────────────────── */
  const LazyLoad = (() => {
    const images = $$('img[data-src]');
    if (!images.length) return { init() {} };

    return {
      init() {
        // Use native lazy loading if the browser supports it
        if ('loading' in HTMLImageElement.prototype) {
          images.forEach(img => {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
            if (img.dataset.srcset) {
              img.srcset = img.dataset.srcset;
              img.removeAttribute('data-srcset');
            }
            img.loading = 'lazy';
          });
          return;
        }

        // Fallback: IntersectionObserver
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                if (img.dataset.srcset) {
                  img.srcset = img.dataset.srcset;
                  img.removeAttribute('data-srcset');
                }
                img.addEventListener('load', () => img.classList.add('loaded'));
                observer.unobserve(img);
              }
            });
          },
          { rootMargin: '200px' }  // start loading before visible
        );
        images.forEach(img => observer.observe(img));
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  21. FLOATING ELEMENTS ANIMATION
   *  Applies a gentle infinite float to elements
   *  with the .floating class via JS-controlled
   *  CSS custom properties.
   * ────────────────────────────────────────────── */
  const FloatingElements = (() => {
    const elements = $$('.floating');
    if (!elements.length) return { init() {} };

    return {
      init() {
        elements.forEach((el, i) => {
          // Randomise the animation parameters per element
          const duration = rand(3, 6).toFixed(1);
          const delay = rand(0, 2).toFixed(1);
          const distance = rand(8, 20).toFixed(0);

          el.style.setProperty('--float-duration', `${duration}s`);
          el.style.setProperty('--float-delay', `${delay}s`);
          el.style.setProperty('--float-distance', `${distance}px`);

          // Inject a float animation if not already in CSS
          el.style.animation = `float-y ${duration}s ease-in-out ${delay}s infinite alternate`;
        });

        // Inject keyframes once
        if (!$('#float-keyframes')) {
          const style = document.createElement('style');
          style.id = 'float-keyframes';
          style.textContent = `
            @keyframes float-y {
              0%   { transform: translateY(0); }
              100% { transform: translateY(calc(var(--float-distance, 12px) * -1)); }
            }
          `;
          document.head.appendChild(style);
        }
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  22. SECTION STAGGER ANIMATIONS
   *  Children of [data-stagger] containers animate
   *  in one-by-one when the container is visible.
   * ────────────────────────────────────────────── */
  const SectionStagger = (() => {
    const containers = $$('[data-stagger]');
    if (!containers.length) return { init() {} };

    return {
      init() {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                const children = [...entry.target.children];
                const delayStep = parseInt(entry.target.dataset.stagger, 10) || 100;
                children.forEach((child, i) => {
                  setTimeout(() => {
                    child.classList.add('visible');
                  }, i * delayStep);
                });
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.2 }
        );
        containers.forEach(c => observer.observe(c));
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  23. SMOOTH SCROLL FOR ANCHOR LINKS
   *  Intercepts clicks on in-page #hash links
   *  and scrolls smoothly.
   * ────────────────────────────────────────────── */
  const SmoothScroll = (() => {
    return {
      init() {
        document.addEventListener('click', (e) => {
          const link = e.target.closest('a[href^="#"]');
          if (!link) return;
          const targetId = link.getAttribute('href');
          if (targetId === '#') return;
          const target = $(targetId);
          if (!target) return;
          e.preventDefault();
          const navbar = $('#navbar');
          const offset = navbar ? navbar.offsetHeight : 0;
          const top = target.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({ top, behavior: 'smooth' });
        });
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  24. PROJECT CARD EXPAND / DETAIL TOGGLE
   *  Clicking a project card opens a detail panel.
   * ────────────────────────────────────────────── */
  const ProjectDetails = (() => {
    const cards = $$('.project-card[data-project]');
    const details = $$('.project-detail');
    if (!cards.length || !details.length) return { init() {} };

    function openDetail(projectId) {
      // Close all first
      details.forEach(d => d.classList.remove('active'));
      // Open matching
      const target = details.find(
        d => d.getAttribute('data-project') === projectId ||
             d.id === `detail-${projectId}`
      );
      if (target) {
        target.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    }

    function closeDetail(e) {
      const closeBtn = e.target.closest('.detail-close');
      const isBackdrop = e.target.classList.contains('project-detail');
      if (closeBtn || isBackdrop) {
        const panel = closeBtn ? closeBtn.closest('.project-detail') : e.target;
        if (panel) {
          panel.classList.remove('active');
          const anyActive = $$('.project-detail.active').length > 0;
          if (!anyActive) {
            document.body.style.overflow = '';
          }
        }
      }
    }

    return {
      init() {
        cards.forEach(card => {
          card.addEventListener('click', () => {
            const id = card.getAttribute('data-project');
            if (id) openDetail(id);
          });
        });

        // Delegate close buttons and backdrop clicks inside details
        document.addEventListener('click', closeDetail);

        // Escape key to close active detail
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') {
            const activePanel = $('.project-detail.active');
            if (activePanel) {
              activePanel.classList.remove('active');
              document.body.style.overflow = '';
            }
          }
        });
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  25. TIMELINE ANIMATION
   *  Animates .timeline children on scroll with
   *  alternating left / right slide-in.
   * ────────────────────────────────────────────── */
  const TimelineAnimation = (() => {
    const items = $$('.timeline .timeline-item, .timeline > *');
    if (!items.length) return { init() {} };

    return {
      init() {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.2, rootMargin: '0px 0px -50px 0px' }
        );
        items.forEach(item => observer.observe(item));
      }
    };
  })();

  const AITerminal = (() => {
    const screen = $('#terminal-screen');
    const buttons = $$('.terminal-btn');
    if (!screen || !buttons.length) return { init() {} };

    const responses = {
      translate: 'K-AI-Agent > [Tác vụ Dịch thuật AI]\nTiếng Việt: "Chào mừng thầy cô và các bạn đến với Cyber Library của tôi!"\nTiếng Hàn: "저의 사이버 라이브러리에 오신 선생님들과 친구들을 환영합니다!"\n-> Phân tích: Sử dụng đuôi câu kính ngữ trang trọng cao nhất (하십시오체) thể hiện sự tôn kính và lịch sự.',
      grammar: 'K-AI-Agent > [Tác vụ Phân tích Ngữ pháp AI]\nNgữ pháp nghiên cứu: "-아/어/여야 하다" (Thể hiện nghĩa vụ hoặc bắt buộc phải làm)\nVí dụ thực tế: "AI 시대에는 디지털 윤리를 준수해야 합니다." (Trong kỷ nguyên AI, chúng ta phải tuân thủ đạo đức số.)',
      dialogue: 'K-AI-Agent > [Tác vụ Đàm thoại AI]\nA: "요즘 AI 도구를 한국어 공부에 어떻게 활용해?" (Dạo này cậu dùng công cụ AI học tiếng Hàn thế nào?)\nB: "Gemini로 작문을 연습하고 피ด백을 받아. 진짜 유용해!" (Tớ luyện viết với Gemini rồi nhận nhận xét. Tiện lợi cực kỳ!)'
    };

    let typingTimer = null;

    function typeText(text) {
      if (typingTimer) clearInterval(typingTimer);

      const line = document.createElement('div');
      line.className = 'terminal-line typing-active';
      screen.appendChild(line);
      screen.scrollTop = screen.scrollHeight;

      let idx = 0;
      typingTimer = setInterval(() => {
        if (idx < text.length) {
          line.textContent += text.charAt(idx);
          idx++;
          screen.scrollTop = screen.scrollHeight;
        } else {
          clearInterval(typingTimer);
          line.classList.remove('typing-active');
        }
      }, 15);
    }

    return {
      init() {
        buttons.forEach(btn => {
          btn.addEventListener('click', () => {
            const questionType = btn.getAttribute('data-question');
            const responseText = responses[questionType];
            if (responseText) {
              typeText(responseText);
            }
          });
        });
      }
    };
  })();

  const DirectPDFDownload = (() => {
    return {
      init() {
        document.addEventListener('click', async (e) => {
          const downloadLink = e.target.closest('a[download]');
          if (downloadLink) {
            e.preventDefault();
            const url = downloadLink.getAttribute('href');
            const filename = downloadLink.getAttribute('download') || url.split('/').pop();
            try {
              const response = await fetch(url);
              const blob = await response.blob();
              const blobUrl = URL.createObjectURL(blob);
              const tempLink = document.createElement('a');
              tempLink.href = blobUrl;
              tempLink.download = filename;
              document.body.appendChild(tempLink);
              tempLink.click();
              document.body.removeChild(tempLink);
              URL.revokeObjectURL(blobUrl);
            } catch (err) {
              window.open(url, '_blank');
            }
          }
        });
      }
    };
  })();


  /* ──────────────────────────────────────────────
   *  INITIALISE EVERYTHING
   *  Modules are self-contained; if the required
   *  DOM element is missing the module silently
   *  returns a no-op.
   * ────────────────────────────────────────────── */
  function init() {
    DirectPDFDownload.init();
    AITerminal.init();
    LoadingScreen.init();
    CustomCursor.init();
    Particles.init();
    TypingEffect.init();
    ScrollProgress.init();
    ScrollSpy.init();
    MobileMenu.init();
    ThemeToggle.init();
    ScrollAnimations.init();
    CounterAnimation.init();
    SkillBars.init();
    BackToTop.init();
    AmbientMusic.init();
    PDFModal.init();
    CardTilt.init();
    Parallax.init();
    EasterEgg.init();
    NavbarScroll.init();
    AchievementBadges.init();
    LazyLoad.init();
    FloatingElements.init();
    SectionStagger.init();
    SmoothScroll.init();
    ProjectDetails.init();
    TimelineAnimation.init();

    console.log(
      '%c✨ ULIS Digital Portfolio loaded successfully!',
      'color: #48dbfb; font-size: 14px; font-weight: bold;'
    );
  }

  // Boot when the DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
