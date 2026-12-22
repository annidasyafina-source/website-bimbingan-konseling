/* Ruang Pulih — Artikel BK: Pencarian, Filter, Status Dibaca & Akordeon Halus */
(function () {
  const { $ } = window.RP;

  const artDetails = Array.from(document.querySelectorAll('#arts details'));
  const artSearch = $('#art-search');
  const artFilters = $('#art-filters');
  const artCount = $('#art-count');
  const artEmpty = $('#art-empty');

  if (!artDetails.length) return;

  const validKeys = new Set(artDetails.map((d, i) => d.dataset.key || 'art-' + i));
  let artFilter = 'Semua';

  function artReadKeys() {
    try {
      const raw = localStorage.getItem('rp_baca');
      const keys = raw === null ? [] : JSON.parse(raw);
      if (!Array.isArray(keys)) return [];
      return [...new Set(keys.filter((k) => validKeys.has(k)))];
    } catch (error) {
      return [];
    }
  }

  function artSaveKeys(keys) {
    try {
      localStorage.setItem('rp_baca', JSON.stringify(keys));
    } catch (error) {
      // Penyimpanan tidak tersedia
    }
  }

  function artRenderBadges() {
    const keys = artReadKeys();
    artDetails.forEach((detail, index) => {
      const key = detail.dataset.key || 'art-' + index;
      const title = detail.querySelector('.art-title');
      if (!title) return;
      let badge = title.querySelector('.read-badge');
      const read = keys.includes(key);
      if (read && !badge) {
        badge = document.createElement('span');
        badge.className = 'read-badge';
        badge.textContent = '✓ Dibaca';
        title.appendChild(badge);
      } else if (!read && badge) {
        badge.remove();
      }
    });
    if (artCount) {
      artCount.textContent = keys.length + ' dari ' + artDetails.length + ' artikel dibaca';
    }
  }

  function artMarkRead(detail, index) {
    const key = detail.dataset.key || 'art-' + index;
    const keys = artReadKeys();
    if (!keys.includes(key)) {
      keys.push(key);
      artSaveKeys(keys);
    }
    artRenderBadges();
  }

  function artApplyFilter() {
    const q = artSearch ? artSearch.value.trim().toLowerCase() : '';
    let visible = 0;

    artDetails.forEach((detail) => {
      const topicEl = detail.querySelector('.article-topic');
      const topic = topicEl ? topicEl.textContent.trim() : '';
      const text = detail.textContent.toLowerCase();
      const matchTopic = artFilter === 'Semua' || topic === artFilter;
      const matchQuery = !q || text.includes(q);
      const show = matchTopic && matchQuery;

      detail.hidden = !show;
      if (show) {
        visible += 1;
        const numEl = detail.querySelector('.art-num');
        if (numEl) numEl.textContent = String(visible).padStart(2, '0');
        detail.dataset.alt = visible % 2 === 0 ? 'even' : 'odd';
      }
    });

    if (artEmpty) artEmpty.hidden = visible !== 0;
  }

  // Animasi buka-tutup akordeon halus (tetap aksesibel & hormati reduced motion)
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setupSmoothAccordion(detail, index) {
    const summary = detail.querySelector('summary');
    const body = detail.querySelector('.art-body');
    if (!summary || !body) return;

    let anim = null;

    summary.addEventListener('click', (event) => {
      if (reducedMotion || !body.animate) return;
      event.preventDefault();

      if (anim) anim.cancel();

      if (!detail.open) {
        detail.open = true;
        artMarkRead(detail, index);
        const endHeight = body.scrollHeight;
        anim = body.animate(
          [
            { height: '0px', opacity: 0 },
            { height: endHeight + 'px', opacity: 1 }
          ],
          { duration: 280, easing: 'cubic-bezier(.22, 1, .36, 1)' }
        );
        anim.onfinish = () => { anim = null; };
      } else {
        const startHeight = body.scrollHeight;
        anim = body.animate(
          [
            { height: startHeight + 'px', opacity: 1 },
            { height: '0px', opacity: 0 }
          ],
          { duration: 220, easing: 'cubic-bezier(.4, 0, .2, 1)' }
        );
        anim.onfinish = () => {
          detail.open = false;
          anim = null;
        };
      }
    });

    detail.addEventListener('toggle', () => {
      if (detail.open) artMarkRead(detail, index);
    });
  }

  artDetails.forEach((detail, index) => setupSmoothAccordion(detail, index));

  if (artSearch) artSearch.addEventListener('input', artApplyFilter);

  if (artFilters) {
    artFilters.addEventListener('click', (ev) => {
      const button = ev.target.closest('button[data-filter]');
      if (!button) return;
      artFilter = button.getAttribute('data-filter') || 'Semua';
      artFilters.querySelectorAll('.chip').forEach((chip) => {
        chip.setAttribute('aria-pressed', String(chip === button));
      });
      artApplyFilter();
    });
  }

  artRenderBadges();
  artApplyFilter();

  // Deep-link artikel (#bacaan-stres atau #bacaan-komunikasi)
  function openHashArticle() {
    const id = location.hash.slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (target && target.matches('#arts details')) {
      const idx = artDetails.indexOf(target);
      target.hidden = false;
      target.open = true;
      if (idx !== -1) artMarkRead(target, idx);
      setTimeout(() => {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
        target.querySelector('summary')?.focus({ preventScroll: true });
      }, 60);
    }
  }

  openHashArticle();
  window.addEventListener('hashchange', openHashArticle);
})();
