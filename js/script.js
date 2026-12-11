(() => {
  const stage = document.getElementById('stage');
  const progressTrack = document.getElementById('progress-track');
  const progressFill = document.getElementById('progress-fill');
  const stepScrubber = document.getElementById('step-scrubber');
  const stepDots = Array.from(document.querySelectorAll('.step-dot'));
  const scrollCue = document.getElementById('scroll-cue');
  const decorLayer = document.getElementById('decor-layer');
  const cursorGlow = document.getElementById('cursor-glow');

  const layerNext = document.getElementById('layer-next');
  const layerWelcome = document.getElementById('layer-welcome');
  const welcomeTrack = document.getElementById('welcome-track');
  const wordTo = document.getElementById('word-to');
  const pillarRow = document.getElementById('pillar-row');

  const mainHomeFeed = document.getElementById('main-home-feed');
  const eyebrowWelcome = document.getElementById('eyebrow-welcome');
  const titlePartLeft = document.getElementById('title-part-left');
  const titlePartX = document.getElementById('title-part-x');
  const titlePartRight = document.getElementById('title-part-right');
  const subCandidate = document.getElementById('sub-candidate');
  const teamBackdrop = document.getElementById('team-backdrop');
  const feedItems = Array.from(document.querySelectorAll('.feed-item'));

  // Popover Menu Elements
  const menuTrigger = document.getElementById('menu-trigger');
  const menuPopover = document.getElementById('menu-popover');
  const jumpLinks = Array.from(document.querySelectorAll('[data-jump]'));

  // Intro Scroll State (0.0 -> 1.0 = เข้าสู่หน้าหลัก)
  let targetProgress = 0;
  let currentProgress = 0;
  const STEP_TARGETS = [0, 0.34, 0.64, 1.0];

  // Pointer Parallax State
  let targetMouseX = 0;
  let targetMouseY = 0;
  let currentMouseX = 0;
  let currentMouseY = 0;

  const clamp = (val, min = 0, max = 1) => Math.min(max, Math.max(min, val));
  const segment = (p, start, end) => clamp((p - start) / (end - start));
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOutBack = (t) => {
    const c1 = 1.65;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };

  // Toggle Popover Menu
  const setMenuOpen = (open) => {
    menuPopover.classList.toggle('open', open);
    menuTrigger.setAttribute('aria-expanded', String(open));
    menuPopover.setAttribute('aria-hidden', String(!open));
  };

  menuTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    setMenuOpen(!menuPopover.classList.contains('open'));
  });

  document.addEventListener('click', (e) => {
    if (!menuPopover.contains(e.target) && e.target !== menuTrigger) {
      setMenuOpen(false);
    }
  });

  // Jump via Menu Links or Right-Edge Scrubber
  jumpLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const idx = Number(link.dataset.jump) || 0;
      targetProgress = STEP_TARGETS[idx];
      mainHomeFeed.scrollTop = 0;
      setMenuOpen(false);
    });
  });

  stepDots.forEach((dot) => {
    dot.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = Number(dot.dataset.step) || 0;
      targetProgress = STEP_TARGETS[idx];
      mainHomeFeed.scrollTop = 0;
    });
  });

  // Intro Wheel -> พอจบ Intro ปล่อยให้ #main-home-feed สกอร์ลเหมือนฟีด Facebook ปกติทันที
  window.addEventListener('wheel', (e) => {
    if (targetProgress >= 1) {
      if (mainHomeFeed.scrollTop <= 0 && e.deltaY < -45) {
        e.preventDefault();
        targetProgress = 0.72;
      }
      return;
    }

    e.preventDefault();
    targetProgress = clamp(targetProgress + e.deltaY * 0.0008);
  }, { passive: false });

  // Touch & Mouse Drag Input (เฉพาะช่วง Intro)
  let isDragging = false;
  let lastY = 0;

  stage.addEventListener('touchstart', (e) => {
    if (targetProgress >= 1 || e.target.closest('a, button')) return;
    isDragging = true;
    lastY = e.touches[0].clientY;
  }, { passive: true });

  stage.addEventListener('touchmove', (e) => {
    if (targetProgress >= 1 || !isDragging) return;
    e.preventDefault();
    const y = e.touches[0].clientY;
    const deltaY = lastY - y;
    lastY = y;
    targetProgress = clamp(targetProgress + deltaY * 0.003);
  }, { passive: false });

  stage.addEventListener('touchend', () => {
    isDragging = false;
  });

  stage.addEventListener('mousedown', (e) => {
    if (targetProgress >= 1 || e.target.closest('a, button')) return;
    isDragging = true;
    lastY = e.clientY;
  });

  window.addEventListener('mousemove', (e) => {
    targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    if (cursorGlow) {
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    }

    if (targetProgress >= 1 || !isDragging) return;
    const deltaY = lastY - e.clientY;
    lastY = e.clientY;
    targetProgress = clamp(targetProgress + deltaY * 0.0025);
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
  });

  // Keyboard Navigation
  window.addEventListener('keydown', (e) => {
    if (targetProgress >= 1) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault();
      targetProgress = clamp(targetProgress + 0.2);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      targetProgress = clamp(targetProgress - 0.2);
    }
  });

  // สังเกตการเลื่อนในหน้าหลัก (เหมือนฟีด Facebook)
  const checkFeedVisibility = () => {
    const viewH = window.innerHeight;
    feedItems.forEach((item) => {
      const rect = item.getBoundingClientRect();
      if (rect.top < viewH * 0.88) {
        item.classList.add('in-view');
      } else if (mainHomeFeed.scrollTop <= 10) {
        item.classList.remove('in-view');
      }
    });

    const scrollRatio = clamp(mainHomeFeed.scrollTop / 240);
    teamBackdrop.style.opacity = (scrollRatio * 0.88).toFixed(3);
    teamBackdrop.style.transform = `scale(${(1.06 - scrollRatio * 0.06).toFixed(4)})`;
  };

  mainHomeFeed.addEventListener('scroll', checkFeedVisibility, { passive: true });

  // Render Loop (Intro Choreography)
  const render = () => {
    currentProgress += (targetProgress - currentProgress) * 0.1;
    if (Math.abs(targetProgress - currentProgress) < 0.0005) {
      currentProgress = targetProgress;
    }

    currentMouseX += (targetMouseX - currentMouseX) * 0.08;
    currentMouseY += (targetMouseY - currentMouseY) * 0.08;

    const p = currentProgress;

    progressFill.style.width = `${(p * 100).toFixed(2)}%`;
    const activeStep = Math.min(3, Math.floor(p * 3.99));
    stepDots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === activeStep);
    });

    if (decorLayer) {
      const rot = (p * 24).toFixed(2);
      const scaleDecor = (1 + p * 0.1).toFixed(4);
      const mx = (-currentMouseX * 18).toFixed(1);
      const my = (-currentMouseY * 14).toFixed(1);
      decorLayer.style.transform = `translate3d(${mx}px, ${my}px, 0) scale(${scaleDecor}) rotate(${rot}deg)`;
    }

    scrollCue.style.opacity = String(clamp(1 - p * 10));

    // Intro Step 1: NEXT
    const nextOut = segment(p, 0.10, 0.28);
    const nextEase = easeInOutCubic(nextOut);
    const nextScale = 1 + nextEase * 0.42;
    const nextOpacity = 1 - nextOut;
    const nextBlur = (nextEase * 8).toFixed(2);
    layerNext.style.opacity = nextOpacity.toFixed(3);
    layerNext.style.filter = nextBlur > 0.1 ? `blur(${nextBlur}px)` : 'none';
    layerNext.style.transform = `translate3d(${(currentMouseX * 8).toFixed(1)}px, ${(-nextEase * 28).toFixed(1)}px, 0) scale(${nextScale.toFixed(4)})`;

    // Intro Step 2 & 3: WELCOME -> WELCOME TO
    const welIn = easeOutBack(segment(p, 0.18, 0.36));
    const shiftLeft = easeInOutCubic(segment(p, 0.42, 0.60));
    const toIn = easeOutBack(segment(p, 0.46, 0.64));
    const welOut = segment(p, 0.68, 0.80);

    const welOpacity = clamp(segment(p, 0.18, 0.30)) * (1 - welOut);
    layerWelcome.style.opacity = welOpacity.toFixed(3);

    const trackStyle = getComputedStyle(welcomeTrack);
    const gapPx = parseFloat(trackStyle.columnGap || trackStyle.gap) || 18;
    const toWidth = wordTo.offsetWidth || 64;
    const centerOffset = (toWidth + gapPx) * 0.5;
    const currentShiftX = centerOffset * (1 - shiftLeft);

    const welScale = 0.86 + welIn * 0.14 - welOut * 0.16;
    const welY = (1 - clamp(welIn)) * 32 - welOut * 36;
    welcomeTrack.style.transform = `translate3d(${currentShiftX.toFixed(2)}px, ${welY.toFixed(1)}px, 0) scale(${welScale.toFixed(4)})`;

    wordTo.style.opacity = clamp(toIn).toFixed(3);
    wordTo.style.transform = `translate3d(${((1 - toIn) * 36).toFixed(1)}px, ${((1 - toIn) * 10).toFixed(1)}px, 0) scale(${(0.82 + toIn * 0.18).toFixed(4)}) rotate(${((1 - toIn) * -8).toFixed(1)}deg)`;

    const pillarEase = easeOutCubic(segment(p, 0.25, 0.40));
    pillarRow.style.opacity = pillarEase.toFixed(3);
    pillarRow.style.transform = `translate3d(0, ${((1 - pillarEase) * 18).toFixed(1)}px, 0)`;

    // จบ Intro -> เปิดหน้าหลักจริงๆ (`NEW ERA X TOGETHER` บรรทัดเดียวกันกลางจอ) พร้อมสกอร์ลแบบฟีดปกติ
    const finalIn = segment(p, 0.74, 0.96);
    const leftSpring = easeOutBack(segment(p, 0.76, 0.97));
    const xPop = easeOutBack(segment(p, 0.80, 0.99));
    const rightSpring = easeOutBack(segment(p, 0.78, 0.98));
    const subIn = easeOutCubic(segment(p, 0.85, 1.0));

    mainHomeFeed.style.opacity = clamp(finalIn * 1.4).toFixed(3);

    const unlocked = targetProgress >= 1 || p >= 0.96;
    mainHomeFeed.classList.toggle('is-active', unlocked);
    mainHomeFeed.setAttribute('aria-hidden', String(!unlocked));
    if (progressTrack) progressTrack.style.opacity = unlocked ? '0' : '1';
    if (stepScrubber) stepScrubber.style.opacity = unlocked ? '0.45' : '1';

    const eyebrowEase = easeOutCubic(segment(p, 0.74, 0.90));
    eyebrowWelcome.style.opacity = eyebrowEase.toFixed(3);
    eyebrowWelcome.style.transform = `translate3d(0, ${((1 - eyebrowEase) * 18).toFixed(1)}px, 0)`;

    titlePartLeft.style.opacity = clamp(segment(p, 0.76, 0.90)).toFixed(3);
    titlePartLeft.style.transform = `translate3d(${((1 - leftSpring) * -42).toFixed(1)}px, ${((1 - leftSpring) * 18).toFixed(1)}px, 0) scale(${(0.9 + leftSpring * 0.1).toFixed(4)})`;

    titlePartX.style.opacity = clamp(segment(p, 0.80, 0.94)).toFixed(3);
    titlePartX.style.transform = `scale(${(0.4 + xPop * 0.74).toFixed(4)}) rotate(${((1 - xPop) * -28).toFixed(1)}deg)`;

    titlePartRight.style.opacity = clamp(segment(p, 0.78, 0.92)).toFixed(3);
    titlePartRight.style.transform = `translate3d(${((1 - rightSpring) * 42).toFixed(1)}px, ${((1 - rightSpring) * 18).toFixed(1)}px, 0) scale(${(0.9 + rightSpring * 0.1).toFixed(4)})`;

    subCandidate.style.opacity = subIn.toFixed(3);
    subCandidate.style.transform = `translate3d(0, ${((1 - subIn) * 20).toFixed(1)}px, 0)`;

    requestAnimationFrame(render);
  };

  requestAnimationFrame(render);
})();