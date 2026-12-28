(function () {
  'use strict';

  const root = document.documentElement;
  const body = document.body;

  // ---------- 1. Theme Toggle (Dark Warm default / Light Warm toggle) ----------
  const THEME_KEY = 'madani-portfolio-theme-v2';
  const themeBtn = document.getElementById('themeToggle');
  const themeLabel = document.getElementById('themeLabel');
  const iconSun = document.getElementById('iconSun');
  const iconMoon = document.getElementById('iconMoon');

  function applyTheme(theme) {
    const resolved = theme === 'light' ? 'light' : 'dark';
    root.setAttribute('data-theme', resolved);
    const isLight = resolved === 'light';
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(isLight));
      themeBtn.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
    }
    if (themeLabel) themeLabel.textContent = isLight ? 'Dark' : 'Light';
    if (iconSun) iconSun.style.display = isLight ? 'none' : 'block';
    if (iconMoon) iconMoon.style.display = isLight ? 'block' : 'none';
  }

  const savedTheme = (() => {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch {
      return null;
    }
  })();
  applyTheme(savedTheme === 'light' ? 'light' : 'dark');

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // Ignore storage restrictions
      }
    });
  }

  // ---------- 2. Scroll Progress Hairline + Active Nav Location ----------
  const progressBar = document.getElementById('scrollProgress');
  const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
  const observedSections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  function updateScrollProgress() {
    if (!progressBar) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;
  }

  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  window.addEventListener('resize', updateScrollProgress, { passive: true });
  updateScrollProgress();

  if ('IntersectionObserver' in window && observedSections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            if (link.getAttribute('href') === id) {
              link.setAttribute('aria-current', 'location');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        });
      },
      { rootMargin: '-25% 0px -60% 0px' }
    );
    observedSections.forEach((sec) => navObserver.observe(sec));
  }

  // ---------- 3. Subtle Section Reveal (MOTION 2) ----------
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && revealEls.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // ---------- 4. Mobile Navigation Drawer ----------
  const menuBtn = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  function setMenuOpen(open) {
    if (!menuBtn || !mobileDrawer) return;
    mobileDrawer.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  }

  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener('click', () => {
      setMenuOpen(!mobileDrawer.classList.contains('open'));
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });
  }

  // ---------- 5. Kinetic Moving Text (Hero Role Roller + Ticker Pause/Play) ----------
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const roleItems = Array.from(document.querySelectorAll('.role-item'));
  const motionToggle = document.getElementById('motionToggle');
  const motionLabel = document.getElementById('motionLabel');
  const iconPause = document.getElementById('iconPause');
  const iconPlay = document.getElementById('iconPlay');

  let motionPaused = reducedMotion;
  let activeRoleIdx = 0;
  let roleTimer = null;

  function renderMotionButton() {
    body.classList.toggle('motion-paused', motionPaused);
    if (motionToggle) {
      motionToggle.setAttribute('aria-pressed', String(motionPaused));
      motionToggle.setAttribute('aria-label', motionPaused ? 'Play text motion' : 'Pause text motion');
    }
    if (motionLabel) motionLabel.textContent = motionPaused ? 'Play' : 'Pause';
    if (iconPause) iconPause.style.display = motionPaused ? 'none' : 'block';
    if (iconPlay) iconPlay.style.display = motionPaused ? 'block' : 'none';
  }

  function advanceRole() {
    if (roleItems.length < 2 || motionPaused) return;
    const prevIdx = activeRoleIdx;
    activeRoleIdx = (activeRoleIdx + 1) % roleItems.length;

    roleItems[prevIdx].classList.remove('is-active');
    roleItems[prevIdx].classList.add('is-exit');

    const nextEl = roleItems[activeRoleIdx];
    nextEl.classList.remove('is-exit');
    void nextEl.offsetWidth;
    nextEl.classList.add('is-active');

    window.setTimeout(() => {
      roleItems[prevIdx].classList.remove('is-exit');
    }, 450);
  }

  function startRoleTimer() {
    stopRoleTimer();
    if (!motionPaused && roleItems.length > 1) {
      roleTimer = window.setInterval(advanceRole, 3200);
    }
  }

  function stopRoleTimer() {
    if (roleTimer) {
      window.clearInterval(roleTimer);
      roleTimer = null;
    }
  }

  renderMotionButton();
  startRoleTimer();

  if (motionToggle) {
    motionToggle.addEventListener('click', () => {
      motionPaused = !motionPaused;
      renderMotionButton();
      if (motionPaused) {
        stopRoleTimer();
      } else {
        startRoleTimer();
      }
    });
  }

  // ---------- 6. Render Portfolio Data ----------
  const techStack = window.PORTFOLIO_STACK || [];
  const expertise = window.PORTFOLIO_EXPERTISE || [];
  const timeline = window.PORTFOLIO_TIMELINE || [];
  const projects = window.PORTFOLIO_PROJECTS || [];

  const partsList = document.getElementById('partsList');
  if (partsList) {
    partsList.innerHTML = techStack
      .map(
        (item, idx) =>
          `<div class="stack-cell"><span class="stack-idx mono">${String(idx + 1).padStart(2, '0')}</span><span>${item}</span></div>`
      )
      .join('');
  }

  const legendList = document.getElementById('legendList');
  if (legendList) {
    legendList.innerHTML = expertise
      .map(
        (item, idx) =>
          `<div class="expertise-row">
            <div class="expertise-num mono">${String(idx + 1).padStart(2, '0')}</div>
            <div>
              <div class="expertise-title">${item.title}</div>
              <div class="expertise-tags">${item.tags}</div>
            </div>
          </div>`
      )
      .join('');
  }

  const journeyList = document.getElementById('dimTimeline');
  if (journeyList) {
    journeyList.innerHTML = timeline
      .map(
        (item) =>
          `<article class="journey-row">
            <div>
              <div class="journey-period mono">${item.period}</div>
              <div class="journey-org">${item.org}</div>
            </div>
            <div>
              <h3 class="journey-role">${item.role}</h3>
              <p class="journey-desc">${item.desc}</p>
              <ul class="journey-bullets">${item.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>
            </div>
          </article>`
      )
      .join('');
  }

  // ---------- 7. Projects + Category Filter ----------
  const sheetGrid = document.getElementById('sheetGrid');
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));

  const externalSvg =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7"/><path d="M7 7h10v10"/></svg>';

  function renderProjects(filterKey) {
    if (!sheetGrid) return;

    const indexed = projects
      .map((p, origIdx) => ({ p, origIdx }))
      .filter(({ p }) => filterKey === 'all' || p.category === filterKey);

    if (indexed.length === 0) {
      sheetGrid.innerHTML =
        '<div class="empty-state">No projects match this category yet. Select All to view the full portfolio.</div>';
      return;
    }

    sheetGrid.innerHTML = indexed
      .map(({ p, origIdx }) => {
        const isFeatured = filterKey === 'all' && origIdx < 2;
        const hasImages = Array.isArray(p.images) && p.images.length > 0;
        const maxThumbs = 4;
        const shownImgs = hasImages ? p.images.slice(0, maxThumbs) : [];
        const extraCount = hasImages ? Math.max(0, p.images.length - maxThumbs) : 0;

        const metricsHtml =
          Array.isArray(p.metrics) && p.metrics.length > 0
            ? `<div class="project-metrics">${p.metrics
                .map((m) => `<span class="metric-chip mono">${m}</span>`)
                .join('')}</div>`
            : '';

        const actionsHtml = [
          p.github
            ? `<a class="text-action is-accent" href="${p.github}" target="_blank" rel="noopener noreferrer">GitHub Repo ${externalSvg}</a>`
            : '',
          hasImages
            ? `<button type="button" class="text-action" data-proj="${origIdx}" data-img="0">Open Gallery (${p.images.length})</button>`
            : '',
        ]
          .filter(Boolean)
          .join('');

        const thumbsHtml = hasImages
          ? `<div class="project-thumbs">` +
            shownImgs
              .map(
                (img, ii) =>
                  `<button type="button" class="thumb-btn" data-proj="${origIdx}" data-img="${ii}" aria-label="View screenshot ${ii + 1}: ${img.caption}">
                    <img src="${img.src}" alt="${img.caption}" width="88" height="56" loading="lazy">
                  </button>`
              )
              .join('') +
            (extraCount > 0
              ? `<button type="button" class="thumb-more mono" data-proj="${origIdx}" data-img="${maxThumbs}" aria-label="View ${extraCount} more screenshots">+${extraCount}</button>`
              : '') +
            `</div>`
          : '';

        const contentCol = `
          <div>
            <div class="project-top">
              <span class="project-num-group">
                <span class="project-num mono">${String(origIdx + 1).padStart(2, '0')}</span>
                ${isFeatured ? '<span class="featured-tag">Featured</span>' : ''}
              </span>
              <span>${p.meta}</span>
            </div>
            <h3 class="project-title">${p.title}</h3>
            <p class="project-desc">${p.desc}</p>
            ${metricsHtml}
            <div class="project-spec mono">${p.spec}</div>
            ${!isFeatured ? thumbsHtml : ''}
            ${actionsHtml ? `<div class="project-actions">${actionsHtml}</div>` : ''}
          </div>
        `;

        if (isFeatured && hasImages) {
          const lead = p.images[0];
          return `
            <article class="project-card is-featured">
              ${contentCol}
              <div class="project-media">
                <button type="button" class="project-hero-shot" data-proj="${origIdx}" data-img="0" aria-label="Expand primary screenshot: ${lead.caption}">
                  <img src="${lead.src}" alt="${lead.caption}" width="640" height="400" loading="lazy">
                  <span class="shot-cue" aria-hidden="true">Expand (${p.images.length})</span>
                </button>
                ${thumbsHtml}
              </div>
            </article>
          `;
        }

        return `<article class="project-card">${contentCol}</article>`;
      })
      .join('');
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderProjects(filter);
    });
  });

  renderProjects('all');

  // ---------- 8. Lightbox Gallery (Accessible + Keyboard + Focus Return) ----------
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxMeta = document.getElementById('lightboxMeta');
  const lightboxCount = document.getElementById('lightboxCount');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  let currentProj = 0;
  let currentImg = 0;
  let lastTrigger = null;

  function renderLightbox() {
    const proj = projects[currentProj];
    if (!proj || !proj.images || !proj.images[currentImg]) return;
    const img = proj.images[currentImg];
    lightboxImg.src = img.src;
    lightboxImg.alt = img.caption;
    lightboxMeta.textContent = `${proj.title} : ${img.caption}`;
    if (lightboxCount) {
      lightboxCount.textContent = `${currentImg + 1} / ${proj.images.length}`;
    }
  }

  function openLightbox(pIdx, iIdx, triggerEl) {
    currentProj = pIdx;
    currentImg = iIdx;
    lastTrigger = triggerEl || null;
    renderLightbox();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox.classList.contains('open')) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  if (sheetGrid) {
    sheetGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-proj]');
      if (!btn) return;
      openLightbox(parseInt(btn.dataset.proj, 10), parseInt(btn.dataset.img, 10), btn);
    });
  }

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', () => {
      const proj = projects[currentProj];
      currentImg = (currentImg - 1 + proj.images.length) % proj.images.length;
      renderLightbox();
    });
  }
  if (lightboxNext) {
    lightboxNext.addEventListener('click', () => {
      const proj = projects[currentProj];
      currentImg = (currentImg + 1) % proj.images.length;
      renderLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight' && lightboxNext) lightboxNext.click();
    if (e.key === 'ArrowLeft' && lightboxPrev) lightboxPrev.click();
  });

  // ---------- 9. Contact Form + Copy Email ----------
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('f-name').value.trim();
      const email = document.getElementById('f-email').value.trim();
      const subject = document.getElementById('f-subject').value.trim() || 'Portfolio Inquiry';
      const message = document.getElementById('f-message').value.trim();

      if (!name || !email || !message) {
        if (formStatus) {
          formStatus.textContent = 'Please fill in your name, email, and message before sending.';
          formStatus.className = 'form-status is-visible is-error';
        }
        return;
      }

      const bodyText = `Name: ${name}\nEmail: ${email}\n\n${message}`;
      if (formStatus) {
        formStatus.textContent = 'Opening your email app with this draft. You can also write directly to dimasmadani44@gmail.com.';
        formStatus.className = 'form-status is-visible is-success';
      }
      window.location.href = `mailto:dimasmadani44@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
    });
  }

  const copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const emailText = 'dimasmadani44@gmail.com';
      try {
        await navigator.clipboard.writeText(emailText);
        copyEmailBtn.textContent = 'Copied';
      } catch {
        copyEmailBtn.textContent = emailText;
      }
      window.setTimeout(() => {
        copyEmailBtn.textContent = 'Copy';
      }, 2200);
    });
  }
})();
