document.addEventListener('DOMContentLoaded', () => {
  /* =========================================================
     1. Default Light Mode + Theme Toggle
     ========================================================= */
  const STORAGE_KEY = 'next-party-theme-v2';
  const rootEl = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');

  function applyTheme(theme) {
    const validTheme = theme === 'dark' ? 'dark' : 'light';
    rootEl.setAttribute('data-theme', validTheme);
    try {
      sessionStorage.setItem(STORAGE_KEY, validTheme);
    } catch (_) {}

    if (themeLabel) {
      themeLabel.textContent = validTheme === 'dark' ? 'สว่าง' : 'มืด';
    }
    if (themeBtn) {
      themeBtn.setAttribute(
        'aria-label',
        validTheme === 'dark' ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด'
      );
    }
  }

  let initialTheme = 'light';
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      initialTheme = saved;
    }
  } catch (_) {}
  applyTheme(initialTheme);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const current = rootEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  /* =========================================================
     2. Mobile & Tablet Drawer Navigation
     ========================================================= */
  const hamburger = document.getElementById('nav-hamburger');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');

  function toggleDrawer(forceState) {
    if (!hamburger || !mobileDrawer) return;
    const isOpen =
      typeof forceState === 'boolean'
        ? forceState
        : !mobileDrawer.classList.contains('open');

    mobileDrawer.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    document.body.classList.toggle('drawer-open', isOpen);
  }

  if (hamburger && mobileDrawer) {
    hamburger.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleDrawer();
    });

    mobileDrawer.addEventListener('click', (e) => {
      if (
        e.target === mobileDrawer ||
        e.target.closest('a') ||
        e.target.closest('[data-close-drawer]')
      ) {
        toggleDrawer(false);
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
        toggleDrawer(false);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1024 && mobileDrawer.classList.contains('open')) {
        toggleDrawer(false);
      }
    });
  }

  /* =========================================================
     3. Desktop Sliding Pill Indicator
     ========================================================= */
  const pillBar = document.querySelector('.nav-pill-bar');
  const pillLinks = Array.from(document.querySelectorAll('.nav-pill-link'));
  const sliderEl = document.querySelector('.nav-sliding-indicator');

  if (pillBar && pillLinks.length > 0 && sliderEl) {
    const activeLink = pillBar.querySelector('.nav-pill-link.is-active') || pillLinks[0];

    function moveSliderTo(targetLink) {
      if (!targetLink || pillBar.offsetParent === null) return;
      pillLinks.forEach((link) => {
        link.classList.toggle('is-highlighted', link === targetLink);
      });
      sliderEl.style.width = `${targetLink.offsetWidth}px`;
      sliderEl.style.transform = `translateX(${targetLink.offsetLeft}px)`;
      sliderEl.style.opacity = '1';
    }

    const syncSlider = () => moveSliderTo(activeLink);

    requestAnimationFrame(syncSlider);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncSlider);
    }
    window.addEventListener('resize', syncSlider);

    pillLinks.forEach((link) => {
      link.addEventListener('mouseenter', () => moveSliderTo(link));
      link.addEventListener('focus', () => moveSliderTo(link));
    });

    pillBar.addEventListener('mouseleave', syncSlider);
  }

  /* =========================================================
     4. Home Cinematic Intro Sequence (60fps GPU Transitions)
     ========================================================= */
  const stage = document.getElementById('stage');
  if (!stage) return;

  const progressTrack = document.getElementById('progress-track');
  const progressFill = document.getElementById('progress-fill');
  const stepScrubber = document.getElementById('step-scrubber');
  const dots = Array.from(document.querySelectorAll('.step-dot'));
  const scrollCue = document.getElementById('scroll-cue');
  const cursorGlow = document.getElementById('cursor-glow');

  const layerNext = document.getElementById('layer-next');
  const nextMaskedWrap = document.querySelector('.next-masked-wrap');
  const layerWelcome = document.getElementById('layer-welcome');
  const wordTo = document.getElementById('word-to');
  const teamBackdrop = document.getElementById('team-backdrop');
  const mainHomeFeed = document.getElementById('main-home-feed');

  const navEntry = performance.getEntriesByType('navigation')[0];
  const isReload = navEntry && navEntry.type === 'reload';
  const cameFromHomeHash = window.location.hash === '#home' && !isReload;

  if (window.location.hash === '#home') {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }

  let currentStep = cameFromHomeHash ? 3 : 0;
  let isTransitioning = false;
  let touchStartY = 0;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  function updateStep(stepIndex) {
    currentStep = clamp(stepIndex, 0, 3);

    const pct = (currentStep / 3) * 100;
    if (progressFill) progressFill.style.width = `${pct}%`;
    if (progressTrack) progressTrack.style.opacity = currentStep === 3 ? '0' : '1';
    if (stepScrubber) stepScrubber.style.opacity = currentStep === 3 ? '0.45' : '1';
    if (scrollCue) scrollCue.classList.toggle('is-visible', currentStep === 0);

    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentStep);
    });

    // Step 0: NEXT
    if (layerNext) {
      layerNext.classList.toggle('is-active', currentStep === 0);
      layerNext.classList.toggle('is-exited', currentStep > 0);
    }

    // Step 1 & 2: WELCOME / WELCOME to
    if (layerWelcome) {
      layerWelcome.classList.toggle('is-active', currentStep === 1 || currentStep === 2);
      layerWelcome.classList.toggle('is-exited', currentStep > 2);
    }

    if (wordTo) {
      wordTo.classList.toggle('is-revealed', currentStep >= 2);
    }

    // Step 3: Main Home Feed
    if (teamBackdrop) {
      teamBackdrop.classList.toggle('is-visible', currentStep === 3);
    }

    if (mainHomeFeed) {
      const isMain = currentStep === 3;
      mainHomeFeed.classList.toggle('is-active', isMain);
      mainHomeFeed.setAttribute('aria-hidden', String(!isMain));
      if (isMain) {
        revealFeedItems();
      }
    }
  }

  function goStep(next) {
    const target = clamp(next, 0, 3);
    if (isTransitioning || target === currentStep) return;
    isTransitioning = true;
    updateStep(target);
    setTimeout(() => {
      isTransitioning = false;
    }, 640);
  }

  // คลิก "หน้าหลัก" บนหน้าแรก -> ถ้าอยู่หน้าหลักอยู่แล้วให้เลื่อนกลับบนสุด, ถ้าอยู่อินโทรให้ไปหน้าหลัก
  document.querySelectorAll('[data-nav="home"]').forEach((homeLink) => {
    homeLink.addEventListener('click', (e) => {
      e.preventDefault();
      if (currentStep !== 3) {
        updateStep(3);
      }
      if (mainHomeFeed) {
        mainHomeFeed.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  });

  // Mouse Wheel Control (กรอง Trackpad inertia ให้ลื่นไม่ข้ามสเต็ป)
  let wheelLockUntil = 0;
  window.addEventListener(
    'wheel',
    (e) => {
      if (mobileDrawer && mobileDrawer.classList.contains('open')) return;

      if (currentStep === 3 && mainHomeFeed) {
        if (mainHomeFeed.scrollTop <= 0 && e.deltaY < -30) {
          goStep(2);
        }
        return;
      }

      const now = Date.now();
      if (now < wheelLockUntil || Math.abs(e.deltaY) < 16) return;

      wheelLockUntil = now + 720;
      if (e.deltaY > 0) goStep(currentStep + 1);
      else goStep(currentStep - 1);
    },
    { passive: true }
  );

  // Touch Swipe Control
  window.addEventListener(
    'touchstart',
    (e) => {
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  window.addEventListener(
    'touchend',
    (e) => {
      if (mobileDrawer && mobileDrawer.classList.contains('open')) return;

      const diffY = touchStartY - e.changedTouches[0].clientY;
      if (Math.abs(diffY) < 36) return;

      if (currentStep === 3 && mainHomeFeed) {
        if (mainHomeFeed.scrollTop <= 0 && diffY < 0) {
          goStep(2);
        }
        return;
      }

      if (diffY > 0) goStep(currentStep + 1);
      else goStep(currentStep - 1);
    },
    { passive: true }
  );

  // Keyboard Arrow Up / Down / Space Control
  window.addEventListener('keydown', (e) => {
    if (mobileDrawer && mobileDrawer.classList.contains('open')) return;
    if (currentStep < 3) {
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        goStep(currentStep + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        goStep(currentStep - 1);
      }
    }
  });

  // Step Scrubber Dots
  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const target = Number(dot.dataset.step);
      if (!Number.isNaN(target)) goStep(target);
    });
  });

  // Scroll targets inside poster
  document.querySelectorAll('[data-scroll-target]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetEl = document.getElementById(link.dataset.scrollTarget);
      if (targetEl && mainHomeFeed) {
        e.preventDefault();
        if (currentStep !== 3) updateStep(3);
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Reveal feed items
  const feedItems = Array.from(document.querySelectorAll('.feed-item'));
  function revealFeedItems() {
    feedItems.forEach((item, idx) => {
      const rect = item.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94) {
        item.style.transitionDelay = `${idx * 100}ms`;
        item.classList.add('in-view');
      }
    });
  }

  if (mainHomeFeed) {
    mainHomeFeed.addEventListener('scroll', revealFeedItems, { passive: true });
  }

  // Magnetic 3D Parallax & Cursor Glow
  let rafPending = false;
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;

  window.addEventListener(
    'mousemove',
    (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (rafPending) return;
      rafPending = true;

      requestAnimationFrame(() => {
        if (cursorGlow) {
          cursorGlow.style.left = `${mouseX}px`;
          cursorGlow.style.top = `${mouseY}px`;
        }
        if (nextMaskedWrap && currentStep === 0) {
          const normX = (mouseX / window.innerWidth - 0.5) * 2;
          const normY = (mouseY / window.innerHeight - 0.5) * 2;
          nextMaskedWrap.style.transform = `translate3d(${normX * -12}px, ${normY * -8}px, 0) rotateY(${normX * 3.5}deg) rotateX(${normY * -2.5}deg)`;
        }
        rafPending = false;
      });
    },
    { passive: true }
  );

  // Trigger Cinematic Entrance on Boot
  updateStep(currentStep);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      stage.classList.add('is-intro-ready');
    });
  });
});