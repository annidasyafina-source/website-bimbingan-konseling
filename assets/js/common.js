/* Ruang Pulih — Shared UI, Theme, Navigation, Scroll Progress & Reveal */
(function () {
  const $ = (selector, root = document) => root.querySelector(selector);

  const emotionIcons = {
    'Senang': '<svg class="emo-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M7.5 10.5c.8-1.2 2.2-1.2 3 0"/><path d="M13.5 10.5c.8-1.2 2.2-1.2 3 0"/><path d="M8 14.2c1.2 1.6 2.6 2.4 4 2.4s2.8-.8 4-2.4"/></svg>',
    'Sedih': '<svg class="emo-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M7.5 10h.01"/><path d="M16.5 10h.01"/><path d="M17.6 12.2c.7 1 1.1 1.7 1.1 2.3a1.1 1.1 0 1 1-2.2 0c0-.6.4-1.3 1.1-2.3"/><path d="M8 16.5c1.3-1.2 2.6-1.8 4-1.8s2.7.6 4 1.8"/></svg>',
    'Cemas': '<svg class="emo-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M7 8.2 10 9.4"/><path d="M17 8.2 14 9.4"/><path d="M7.5 11.5h.01"/><path d="M16.5 11.5h.01"/><path d="M8 15.5c1-1.2 2-1.2 3 0s2 1.2 3 0 1.5-1 2-.5"/><path d="M18.8 5.2c.6.9 1 1.5 1 2.1a1 1 0 1 1-2 0c0-.6.4-1.2 1-2.1"/></svg>',
    'Marah': '<svg class="emo-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M6.8 8.2 10.2 9.8"/><path d="M17.2 8.2 13.8 9.8"/><path d="M7.5 11.5h.01"/><path d="M16.5 11.5h.01"/><path d="M8.5 16.8c1.2-1.4 2.3-2 3.5-2s2.3.6 3.5 2"/></svg>',
    'Lelah': '<svg class="emo-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M7 10.5h3"/><path d="M14 10.5h3"/><ellipse cx="12" cy="15.8" rx="1.7" ry="1.2"/></svg>',
    'Malu': '<svg class="emo-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 10.5h.01"/><path d="M16 10.5h.01"/><path d="M6.8 13.2h2"/><path d="M15.2 13.2h2"/><path d="M9.8 15.5c.7.9 1.4 1.3 2.2 1.3s1.5-.4 2.2-1.3"/></svg>',
    'Tenang': '<svg class="emo-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M7.5 10.5c.8 1.2 2.2 1.2 3 0"/><path d="M13.5 10.5c.8 1.2 2.2 1.2 3 0"/><path d="M9.5 15c.8.8 1.6 1.2 2.5 1.2s1.7-.4 2.5-1.2"/></svg>',
    'Kesal': '<svg class="emo-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M7 8.5h3"/><path d="M14.5 7.8l2.5.7"/><path d="M7.5 11.5h.01"/><path d="M16.5 11.5h.01"/><path d="M8.5 15.8h7"/></svg>'
  };

  function esc(str) {
    const d = document.createElement('div');
    d.textContent = str == null ? '' : String(str);
    return d.innerHTML;
  }

  function escAttr(str) {
    return esc(str).replace(/"/g, '&quot;');
  }

  function emotionIcon(label) {
    return emotionIcons[label] || '';
  }

  window.RP = { $, esc, escAttr, emotionIcon, emotionIcons };

  // ===== Tema =====
  const darkScheme = window.matchMedia('(prefers-color-scheme: dark)');
  const themeToggleButton = $('#theme-toggle');

  function readStoredTheme() {
    try {
      const stored = localStorage.getItem('rp_tema');
      return stored === 'light' || stored === 'dark' ? stored : null;
    } catch (error) {
      return null;
    }
  }

  function syncThemeMeta(theme) {
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#151311' : '#2F5D50');
    if (themeToggleButton) {
      themeToggleButton.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'
      );
      themeToggleButton.setAttribute('aria-pressed', String(theme === 'dark'));
    }
  }

  function applyTheme() {
    const stored = readStoredTheme();
    const theme = stored || (darkScheme.matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = theme;
    syncThemeMeta(theme);
  }

  applyTheme();
  darkScheme.addEventListener('change', applyTheme);

  if (themeToggleButton) {
    themeToggleButton.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('rp_tema', next);
      } catch (error) {
        // Tema tetap aktif di sesi ini
      }
      applyTheme();
    });
  }

  // ===== Navigasi Mobile "Lainnya" =====
  const menuToggle = $('#nav-toggle');
  const navMore = $('#nav-more');

  if (navMore && navMore.querySelector('a[aria-current="page"]')) {
    menuToggle?.setAttribute('data-active', '');
  }

  function closeMenu() {
    menuToggle?.setAttribute('aria-expanded', 'false');
  }

  menuToggle?.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!open));
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle?.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuToggle.focus();
    }
  });

  window.addEventListener('click', (event) => {
    if (!event.target.closest('#nav')) closeMenu();
  });

  window.addEventListener('focusin', (event) => {
    if (!event.target.closest('#nav-toggle, #nav-more')) closeMenu();
  });

  window.matchMedia('(max-width: 58rem)').addEventListener('change', closeMenu);

  // ===== Skip link =====
  $('.skip')?.addEventListener('click', (event) => {
    event.preventDefault();
    const main = $('#main');
    if (main) {
      main.focus();
      main.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  // ===== Scroll progress, header elevation & tombol kembali ke atas =====
  const header = $('header');
  const readProgressFill = $('#read-progress i');
  const toTopButton = $('#toTop');

  function onScroll() {
    const doc = document.documentElement;
    const scrollTop = window.scrollY || doc.scrollTop || 0;
    const max = doc.scrollHeight - doc.clientHeight;
    const pct = max > 0 ? Math.min(100, (scrollTop / max) * 100) : 0;
    if (readProgressFill) readProgressFill.style.width = pct + '%';
    if (toTopButton) toTopButton.classList.toggle('show', scrollTop > 400);
    if (header) header.classList.toggle('is-scrolled', scrollTop > 16);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  if (toTopButton) {
    toTopButton.addEventListener('click', () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  // ===== Progressive Scroll Reveal =====
  const revealTargets = Array.from(document.querySelectorAll('.reveal'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealTargets.length && !reducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('has-reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }
})();
