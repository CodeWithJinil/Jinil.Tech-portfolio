/* ============================================
   JINIL.TECH — Portfolio JavaScript
   Interactions, Animations, and Logic
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // ---------- Dynamic Year ----------
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Check Reduced Motion ----------
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ============================================
  // CUSTOM CURSOR
  // ============================================
  const cursor = document.getElementById('cursorGlow');
  if (cursor && window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion) {
    let cursorX = 0, cursorY = 0;
    let currentX = 0, currentY = 0;

    document.addEventListener('mousemove', (e) => {
      cursorX = e.clientX;
      cursorY = e.clientY;
    });

    function animateCursor() {
      currentX += (cursorX - currentX) * 0.15;
      currentY += (cursorY - currentY) * 0.15;
      cursor.style.left = currentX - 12 + 'px';
      cursor.style.top = currentY - 12 + 'px';
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover effect on interactive elements
    const interactives = document.querySelectorAll('a, button, .project-card, .glass-card, input, textarea');
    interactives.forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
    });
  } else if (cursor) {
    cursor.style.display = 'none';
  }

  // ============================================
  // PARTICLES CANVAS
  // ============================================
  const canvas = document.getElementById('particles-canvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animFrame;

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 1.5 + 0.3;
        this.speedX = (Math.random() - 0.5) * 0.3;
        this.speedY = (Math.random() - 0.5) * 0.3;
        this.opacity = Math.random() * 0.4 + 0.1;
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
          this.reset();
        }
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 229, 255, ${this.opacity})`;
        ctx.fill();
      }
    }

    // Create particles (lightweight count)
    const particleCount = Math.min(60, Math.floor(window.innerWidth / 20));
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    function drawConnections() {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(0, 229, 255, ${0.04 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
    }

    function animateParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => { p.update(); p.draw(); });
      drawConnections();
      animFrame = requestAnimationFrame(animateParticles);
    }
    animateParticles();

    // Pause when tab is hidden
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(animFrame);
      } else {
        animateParticles();
      }
    });
  }

  // ============================================
  // NAVBAR
  // ============================================
  const navbar = document.getElementById('navbar');
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const navLinks = document.querySelectorAll('.nav-link');

  // Scroll effect
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    if (scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    lastScroll = scrollY;
  }, { passive: true });

  // Mobile menu toggle
  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      mobileToggle.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close mobile menu on link click
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        mobileToggle.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  // Active section indicator
  const sections = document.querySelectorAll('section[id]');
  function updateActiveNav() {
    const scrollY = window.scrollY + 150;
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      const links = document.querySelectorAll(`.nav-link[data-section="${id}"]`);
      if (scrollY >= top && scrollY < top + height) {
        navLinks.forEach(l => l.classList.remove('active'));
        links.forEach(l => l.classList.add('active'));
      }
    });
  }
  window.addEventListener('scroll', updateActiveNav, { passive: true });

  // ============================================
  // SCROLL REVEAL ANIMATION
  // ============================================
  const revealElements = document.querySelectorAll('.reveal');

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    // Show all immediately if reduced motion
    revealElements.forEach(el => el.classList.add('visible'));
  }

  // ============================================
  // SKILLS FILTER
  // ============================================
  const skillTabs = document.querySelectorAll('.skill-tab');
  const skillCards = document.querySelectorAll('.skill-category-card');

  skillTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;

      skillTabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      skillCards.forEach(card => {
        const category = card.dataset.category;
        if (filter === 'all' || category === filter) {
          card.style.display = '';
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          requestAnimationFrame(() => {
            card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          });
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // ============================================
  // PROJECTS FILTER
  // ============================================
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      projectCards.forEach(card => {
        const categories = card.dataset.categories ? card.dataset.categories.split(',') : [];
        if (filter === 'all' || categories.includes(filter)) {
          card.style.display = '';
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          requestAnimationFrame(() => {
            card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          });
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // ============================================
  // PROJECT MODAL
  // ============================================
  const modal = document.getElementById('projectModal');
  const modalClose = document.getElementById('modalClose');
  const modalCategory = document.getElementById('modalCategory');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');

  const projectData = {
    vocab: {
      category: 'AI-Assisted Education',
      title: 'VocabWithJoy',
      description: 'A full-stack gamified IELTS & English vocabulary platform built with Flask, Google Gemini AI, and Firebase Firestore — combining an AI IELTS Writing Assistant, 11 interactive word games, 3D flashcards, personalized starter packs, and installable PWA support across desktop, mobile, and Android. <a href="https://vocabwithjoy.onrender.com/" target="_blank" rel="noopener noreferrer" style="color: var(--accent-cyan); text-decoration: underline;">Visit Live App ↗</a>',
      screens: [
        { title: 'Loading Screen', file: 'assets/projects/Voc1.jpg' },
        { title: 'Vocabularies List', file: 'assets/projects/Voc2.jpg' },
        { title: 'Important Notes', file: 'assets/projects/Vob3.jpg' },
        { title: 'Add New Vocabulary With AI', file: 'assets/projects/Voc4.jpg' }
      ],
      features: [
        'AI Auto-Fill engine generating IPA pronunciation, English/Hindi/Gujarati meanings, synonyms, collocations, IELTS bands, and memory tricks',
        'VocabWithJoy AI IELTS Writing Assistant (Band 6.0–9.0 target selector) supporting Task 1 chart image analysis & Task 2 brainstorming',
        'Gamified Game Zone with 11 IELTS games including 60-Second Speed Quiz, LexiGrid Spelling Arena, 4x4/6x6 Word Search, Listening Challenge & Grammar Detective',
        'XP progression, 10 achievement levels, daily streaks, Smart Revision weak-word mastery, and role-isolated EEC vs General leaderboards',
        'Personalized per-user Word Packs, AI Topic Pack Generator & Word of the Day for General learners, plus 3D Flashcards, Quill.js Notes & UK/US audio',
        'Installable PWA (Manifest & Root Service Worker), Light/Dark themes, Admin Trash & Analytics console, and PDF/Excel/CSV export'
      ],
      tech: [
        'Python',
        'Flask',
        'Google Gemini AI',
        'Firebase Auth & Firestore',
        'HTML5 / CSS3 / JavaScript',
        'Bootstrap 5',
        'PWA & Service Worker',
        'Quill.js & ReportLab'
      ],
      contribution: 'Led end-to-end full-stack engineering including Flask REST APIs, Google Gemini AI tutor & word-generation pipelines, role-isolated Firebase Firestore & Admin console architecture, gamified XP/leaderboard & drag-grid game engines, responsive Light/Dark UI, PWA packaging, and SEO deployment.'
    },
    cab: {
      category: 'Transportation Technology',
      title: 'Cab Booking System',
      description: 'A digital ride-booking application designed to connect passengers and drivers, with functionality focused on ride booking, driver tracking, and payment management.',
      screens: [
        { title: 'Home Page', file: 'assets/projects/Cab1.JPG' },
        { title: 'Driver Tracking & Passenger Flow', file: 'assets/projects/Cab2.JPG' },
        { title: 'About Us', file: 'assets/projects/Cab3.JPG' },
        { title: 'Ride Booking & Map Interface', file: 'assets/projects/Cab4.JPG' }
      ],
      features: [
        'Ride booking and scheduling interface',
        'Driver and passenger account management',
        'Ride tracking functionality',
        'Payment management system',
        'Booking history and receipts'
      ],
      tech: ['Web Application', 'Booking System', 'Driver Management', 'Payment Integration'],
      contribution: 'Application architecture, booking system logic, user interface development, and driver-passenger connection workflow.'
    },
    healthcare: {
      category: 'AI-Assisted Healthcare',
      title: 'AI-Integrated Healthcare System',
      description: 'A healthcare application combining patient services with AI-oriented functionality, including chatbot assistance, appointment booking, patient management, and feedback collection.',
      screens: [
        { title: 'Login & Signup Page', file: 'assets/projects/Health4.JPG' },
        { title: 'AI Medical Chatbot Assistant', file: 'assets/projects/Health1.JPG' },
        { title: 'Home page', file: 'assets/projects/Health2.JPG' },
        { title: 'Patient Portal & Appointments', file: 'assets/projects/Health3.JPG' }
      ],
      features: [
        'AI chatbot for patient assistance',
        'Appointment booking and management',
        'Patient record management',
        'Feedback collection system',
        'Health information resources'
      ],
      tech: ['Login & Signup Page', 'AI Chatbot', 'Patient Management', 'Appointment Booking'],
      contribution: 'AI chatbot integration, appointment booking system, patient management interface, and feedback collection module development.'
    },
    sporto: {
      category: 'E-commerce & Inventory Management',
      title: 'Sporto',
      description: 'A sports e-commerce platform featuring product browsing, shopping cart functionality, inventory management, role-based access, and order tracking.',
      screens: [
        { title: 'Admin Panel', file: 'assets/projects/spo2.JPG' },
        { title: 'Super Admin Panel', file: 'assets/projects/Spo1.JPG' },
        { title: 'Seller Panel Inventory Management Dashboard', file: 'assets/projects/spo3.JPG' },
        { title: 'Customer Panel, Order Tracking & Delivery Status', file: 'assets/projects/spo4.jpg' }
      ],
      features: [
        'Product catalog with browsing and search',
        'Shopping cart and checkout flow',
        'Inventory management dashboard',
        'Role-based access control (admin, super admin, staff, customer)',
        'Order tracking and history'
      ],
      tech: ['E-commerce', 'Inventory Management', 'Role-Based Access', 'Order Tracking'],
      contribution: 'E-commerce platform development including product management, shopping cart implementation, role-based access control, and inventory tracking.'
    },
    student: {
      category: 'Education Technology',
      title: 'Student Management System',
      description: 'A student management website designed to centralize student, faculty, and administrative records for educational institutions.',
      screens: [
        { title: 'Central Administrative Dashboard', file: 'assets/projects/Studentweb1.png' },
        { title: 'Student Enrollment & Records', file: 'assets/projects/Studentweb2.png' },
        { title: 'Faculty & Course Allocation', file: 'assets/projects/Studentweb3.png' },
        { title: 'Academic Reports & Attendance', file: 'assets/projects/Studentweb4.png' }
      ],
      features: [
        'Student record management',
        'Faculty information system',
        'Administrative dashboard',
        'Data centralization and reporting',
        'Search and filter capabilities'
      ],
      tech: ['Web Application', 'Data Management', 'Admin Dashboard', 'Reporting'],
      contribution: 'Full-stack development of the web application including database design, admin dashboard, student/faculty management modules, and reporting features.'
    },
    stc: {
      category: 'Android & AI-Assisted Education',
      title: 'STC Data Management',
      description: 'A mobile application combining educational assistance for students in Standards 7–12 with student data management, image-based problem solving, and voice interaction.',
      screens: [
        { title: 'Main Dashboard', file: 'assets/projects/Dashboard.jpeg' },
        { title: 'Chatbot', file: 'assets/projects/chatbot.jpeg' },
        { title: 'Student List', file: 'assets/projects/Student list.jpeg' },
        { title: 'Student Records & Performance', file: 'assets/projects/Student profile.jpeg' }
      ],
      features: [
        'Educational assistance for Standards 7–12',
        'Student data management system',
        'Image-based problem solving using AI',
        'Voice interaction capabilities',
        'Mobile-first responsive design'
      ],
      tech: ['Android', 'Java', 'XML', 'AI Integration', 'Voice Interaction', 'Image Recognition'],
      contribution: 'Android application development using Java and XML, AI integration for image-based problem solving and voice interaction, and student data management system.'
    }
  };

  // ============================================
  // FULLSCREEN LIGHTBOX CONTROLLER
  // ============================================
  const lightbox = document.getElementById('imageLightbox');
  const lightboxProjectName = document.getElementById('lightboxProjectName');
  const lightboxScreenTitle = document.getElementById('lightboxScreenTitle');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  let activeScreens = [];
  let activeProjectTitle = '';
  let activeLightboxIndex = 0;

  function updateLightboxView() {
    if (!activeScreens || activeScreens.length === 0) return;
    const current = activeScreens[activeLightboxIndex];
    if (lightboxImg) lightboxImg.src = current.file;
    if (lightboxScreenTitle) lightboxScreenTitle.textContent = current.title;
    if (lightboxProjectName) lightboxProjectName.textContent = activeProjectTitle;
    if (lightboxCounter) lightboxCounter.textContent = `Screen ${activeLightboxIndex + 1} of ${activeScreens.length}`;
  }

  function openLightbox(projectTitle, screens, startIndex = 0) {
    if (!lightbox || !screens || screens.length === 0) return;
    activeScreens = screens;
    activeProjectTitle = projectTitle;
    activeLightboxIndex = startIndex;
    updateLightboxView();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', (e) => {
      e.stopPropagation();
      activeLightboxIndex = (activeLightboxIndex - 1 + activeScreens.length) % activeScreens.length;
      updateLightboxView();
    });
  }
  if (lightboxNext) {
    lightboxNext.addEventListener('click', (e) => {
      e.stopPropagation();
      activeLightboxIndex = (activeLightboxIndex + 1) % activeScreens.length;
      updateLightboxView();
    });
  }

  // Open modal
  document.querySelectorAll('[data-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.modal;
      const data = projectData[key];
      if (!data) return;

      modalCategory.textContent = data.category;
      modalTitle.textContent = data.title;

      const hasScreens = data.screens && data.screens.length > 0;

      let bodyHTML = `
        ${hasScreens ? `
          <div class="modal-gallery-section">
            <button type="button" class="modal-gallery-toggle-btn" id="modalGalleryToggle" aria-expanded="false">
              <div class="gallery-toggle-left">
                <span class="gallery-toggle-icon">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>
                    <circle cx="9" cy="9" r="2"/>
                    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
                  </svg>
                </span>
                <span class="gallery-toggle-text">
                  <strong>Project Screenshots (${data.screens.length} Screens)</strong>
                  <small>Click to view interactive screens</small>
                </span>
              </div>
              <div class="gallery-toggle-right">
                <span class="gallery-badge" id="galleryToggleBadge">Show Previews</span>
                <svg class="gallery-chevron" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m6 9 6 6 6-6"/>
                </svg>
              </div>
            </button>

            <div class="modal-gallery-collapse" id="modalGalleryCollapse">
              <div class="modal-gallery-inner">
                <div class="gallery-hint-banner">
                  <div class="hint-pill">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 15l6 6m-6-6a8 8 0 110-16 8 8 0 010 16z"/></svg>
                    <span><strong>1 Click:</strong> Next Image</span>
                  </div>
                  <div class="hint-divider">•</div>
                  <div class="hint-pill">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
                    <span><strong>Double Click:</strong> Open Full Screen</span>
                  </div>
                </div>

                <div class="interactive-screen-card" id="interactiveScreenCard" tabindex="0" role="button" aria-label="Project screen preview. Click for next, double click for full screen">
                  <button type="button" class="card-fullscreen-trigger" id="cardFullscreenBtn" title="Double click card or click here for full screen">
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>
                    </svg>
                  </button>

                  <div class="screen-panels-wrap">
                    ${data.screens.map((scr, idx) => `
                      <div class="screen-panel ${idx === 0 ? 'active' : ''}" data-index="${idx}">
                        <img src="${scr.file}" alt="${data.title} - ${scr.title}" loading="lazy" />
                      </div>
                    `).join('')}
                  </div>

                  <div class="card-bottom-bar">
                    <div class="screen-info">
                      <span class="screen-counter-badge" id="screenCounterBadge">01 / 0${data.screens.length}</span>
                      <span class="screen-name-label" id="screenNameLabel">${data.screens[0].title}</span>
                    </div>
                    <div class="screen-dots">
                      ${data.screens.map((_, idx) => `
                        <button type="button" class="screen-dot ${idx === 0 ? 'active' : ''}" data-index="${idx}" aria-label="Go to screen ${idx + 1}"></button>
                      `).join('')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ` : ''}

        <div class="modal-section">
          <h4 class="modal-section-title">Overview</h4>
          <p>${data.description}</p>
        </div>
        <div class="modal-section">
          <h4 class="modal-section-title">Key Features</h4>
          <div class="modal-features">
            ${data.features.map(f => `<div class="modal-feature">${f}</div>`).join('')}
          </div>
        </div>
        <div class="modal-section">
          <h4 class="modal-section-title">Technology Stack</h4>
          <div class="modal-tech-tags">
            ${data.tech.map(t => `<span class="project-tag">${t}</span>`).join('')}
          </div>
        </div>
        <div class="modal-section">
          <h4 class="modal-section-title">My Contribution</h4>
          <p>${data.contribution}</p>
        </div>
      `;

      modalBody.innerHTML = bodyHTML;

      // Attach Interactive Screenshot listeners
      if (hasScreens) {
        const galleryToggle = modalBody.querySelector('#modalGalleryToggle');
        const galleryCollapse = modalBody.querySelector('#modalGalleryCollapse');
        const galleryBadge = modalBody.querySelector('#galleryToggleBadge');
        const screenCard = modalBody.querySelector('#interactiveScreenCard');
        const panels = modalBody.querySelectorAll('.screen-panel');
        const dots = modalBody.querySelectorAll('.screen-dot');
        const counterBadge = modalBody.querySelector('#screenCounterBadge');
        const nameLabel = modalBody.querySelector('#screenNameLabel');
        const fullscreenBtn = modalBody.querySelector('#cardFullscreenBtn');

        let currentScreenIdx = 0;

        function setScreen(idx) {
          currentScreenIdx = idx;
          panels.forEach((p, i) => p.classList.toggle('active', i === idx));
          dots.forEach((d, i) => d.classList.toggle('active', i === idx));
          if (counterBadge) counterBadge.textContent = `0${idx + 1} / 0${data.screens.length}`;
          if (nameLabel) nameLabel.textContent = data.screens[idx].title;
        }

        if (galleryToggle && galleryCollapse) {
          galleryToggle.addEventListener('click', () => {
            const isOpen = galleryCollapse.classList.toggle('open');
            galleryToggle.classList.toggle('open', isOpen);
            galleryToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            if (galleryBadge) galleryBadge.textContent = isOpen ? 'Hide Previews' : 'Show Previews';
          });
        }

        dots.forEach(dot => {
          dot.addEventListener('click', (e) => {
            e.stopPropagation();
            const targetIdx = parseInt(dot.dataset.index, 10);
            setScreen(targetIdx);
          });
        });

        let cardClickTimeout = null;
        if (screenCard) {
          screenCard.addEventListener('click', (e) => {
            if (e.target.closest('#cardFullscreenBtn') || e.target.closest('.screen-dot')) return;

            if (cardClickTimeout) {
              clearTimeout(cardClickTimeout);
              cardClickTimeout = null;
            }
            cardClickTimeout = setTimeout(() => {
              const nextIdx = (currentScreenIdx + 1) % data.screens.length;
              setScreen(nextIdx);
              cardClickTimeout = null;
            }, 220);
          });

          screenCard.addEventListener('dblclick', (e) => {
            if (e.target.closest('.screen-dot')) return;
            if (cardClickTimeout) {
              clearTimeout(cardClickTimeout);
              cardClickTimeout = null;
            }
            openLightbox(data.title, data.screens, currentScreenIdx);
          });

          screenCard.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              const nextIdx = (currentScreenIdx + 1) % data.screens.length;
              setScreen(nextIdx);
            }
          });
        }

        if (fullscreenBtn) {
          fullscreenBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openLightbox(data.title, data.screens, currentScreenIdx);
          });
        }
      }

      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      modalClose.focus();
    });
  });

  // Close modal
  function closeModal() {
    closeLightbox();
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (lightbox && lightbox.classList.contains('open')) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        activeLightboxIndex = (activeLightboxIndex + 1) % activeScreens.length;
        updateLightboxView();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        activeLightboxIndex = (activeLightboxIndex - 1 + activeScreens.length) % activeScreens.length;
        updateLightboxView();
        return;
      }
    }
    if (e.key === 'Escape' && modal.classList.contains('open')) {
      closeModal();
    }
  });

  // ============================================
  // CONTACT FORM (mailto-based)
  // ============================================
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('contactName').value.trim();
      const email = document.getElementById('contactEmail').value.trim();
      const message = document.getElementById('contactMessage').value.trim();

      if (!name || !email || !message) return;

      const subject = encodeURIComponent(`Portfolio Contact from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
      const mailtoLink = `mailto:jiniltailor06@gmail.com?subject=${subject}&body=${body}`;

      window.location.href = mailtoLink;
    });
  }

  // ============================================
  // SMOOTH SCROLL FOR ANCHOR LINKS
  // ============================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 80; // navbar height
        const targetPos = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({
          top: targetPos,
          behavior: 'smooth'
        });
      }
    });
  });

  // ============================================
  // PROJECT CARD TILT EFFECT (Desktop only)
  // ============================================
  if (window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion) {
    document.querySelectorAll('.project-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = (y - centerY) / centerY * -3;
        const rotateY = (x - centerX) / centerX * 3;
        card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // ============================================
  // EMAILJS CONTACT FORM
  // ============================================
  (function initContactForm() {
    // ⚠️ REPLACE THESE WITH YOUR ACTUAL EMAILJS CREDENTIALS
    const EMAILJS_PUBLIC_KEY = 'UbJ5IuUbrFVBD5nIk';
    const EMAILJS_SERVICE_ID = 'service_dy5k9xe';
    const EMAILJS_TEMPLATE_ID = 'template_kyavngl';

    // Initialize EmailJS
    if (typeof emailjs !== 'undefined') {
      emailjs.init(EMAILJS_PUBLIC_KEY);
    }

    const contactForm = document.getElementById('contactForm');
    const toast = document.getElementById('toast');
    const toastIcon = document.getElementById('toastIcon');
    const toastMessage = document.getElementById('toastMessage');

    // Toast notification helper
    function showToast(type, message) {
      toast.className = 'toast';
      toast.classList.add('toast-' + type, 'show');

      if (type === 'success') {
        toastIcon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>';
      } else {
        toastIcon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>';
      }

      toastMessage.textContent = message;

      // Auto-hide after 5 seconds
      setTimeout(() => {
        toast.classList.remove('show');
      }, 5000);
    }

    if (contactForm) {
      contactForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalBtnHTML = submitBtn.innerHTML;

        // Set loading state
        submitBtn.classList.add('btn-loading');
        submitBtn.innerHTML = '<span class="btn-spinner"></span> Sending...';

        // Get form data
        const name = document.getElementById('contactName').value.trim();
        const email = document.getElementById('contactEmail').value.trim();
        const message = document.getElementById('contactMessage').value.trim();

        // Send email via EmailJS
        emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
          from_name: name,
          from_email: email,
          message: message,
          to_name: 'Jinil Tailor',
        })
          .then(function () {
            showToast('success', '✅ Message sent successfully! I\'ll get back to you soon.');
            contactForm.reset();
          })
          .catch(function (error) {
            console.error('EmailJS Error:', error);
            showToast('error', '❌ Failed to send message. Please try emailing directly.');
          })
          .finally(function () {
            submitBtn.classList.remove('btn-loading');
            submitBtn.innerHTML = originalBtnHTML;
          });
      });
    }
  })();

  console.log('%c🚀 JINIL.TECH Portfolio loaded', 'color: #00E5FF; font-size: 14px; font-weight: bold;');
});
