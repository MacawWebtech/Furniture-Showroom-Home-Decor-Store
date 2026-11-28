/* ==========================================================================
   Hearthwood — filters.js
   Reusable collection controller for Furniture, Decor and Blog listings:
   search, category filters (checkboxes or pills), label filters, price
   range, sorting, grid/list view and pagination. Items are static HTML
   elements marked with data-item; this script only shows/hides/reorders.
   URL parameters supported: ?category=bedroom&q=sofa&sort=price-asc
   ========================================================================== */
(() => {
  'use strict';
  const { $, $$, overlay, store } = window.HW;

  function initCollection(scope) {
    const grid = $('[data-collection]', scope);
    if (!grid) return;
    const items = $$('[data-item]', grid);
    const original = items.slice();
    const perPage = Number(grid.dataset.perPage || 0);
    const search = $('[data-filter-search]', scope);
    const catChecks = $$('[data-filter-cat]', scope);
    const pills = $$('[data-filter-pill]', scope);
    const labelChecks = $$('[data-filter-label]', scope);
    const minR = $('[data-price-min]', scope), maxR = $('[data-price-max]', scope);
    const sortSel = $('[data-sort]', scope);
    const countEl = $('[data-result-count]', scope);
    const empty = $('[data-no-results]', scope);
    const pager = $('[data-pagination]', scope);
    let page = 1;

    // ---- URL params -> initial state
    const params = new URLSearchParams(location.search);
    const qp = params.get('q'), cp = params.get('category'), sp = params.get('sort');
    if (qp && search) search.value = qp;
    if (cp) {
      catChecks.forEach(c => { c.checked = c.value === cp; });
      if (pills.length && pills.some(p => p.dataset.filterPill === cp)) pills.forEach(p => p.setAttribute('aria-pressed', p.dataset.filterPill === cp ? 'true' : 'false'));
    }
    if (sp && sortSel && $$('option', sortSel).some(o => o.value === sp)) sortSel.value = sp;

    // ---- Price range
    const fill = $('[data-range-fill]', scope);
    const outMin = $('[data-price-out-min]', scope), outMax = $('[data-price-out-max]', scope);
    function syncRange(e) {
      if (!minR || !maxR) return;
      let a = Number(minR.value), b = Number(maxR.value);
      const gap = Number(minR.step || 10) * 5;
      if (b - a < gap) { if (e && e.target === minR) { a = b - gap; minR.value = a; } else { b = a + gap; maxR.value = b; } }
      const lo = Number(minR.min), hi = Number(minR.max);
      if (fill) { fill.style.insetInlineStart = ((a - lo) / (hi - lo) * 100) + '%'; fill.style.insetInlineEnd = (100 - (b - lo) / (hi - lo) * 100) + '%'; }
      if (outMin) outMin.textContent = '$' + a.toLocaleString('en-US');
      if (outMax) outMax.textContent = '$' + b.toLocaleString('en-US') + (b >= hi ? '+' : '');
      minR.setAttribute('aria-valuetext', '$' + a); maxR.setAttribute('aria-valuetext', '$' + b);
    }

    // ---- Core
    function matches(el) {
      const q = search ? search.value.trim().toLowerCase() : '';
      if (q && !(el.dataset.search || el.textContent).toLowerCase().includes(q)) return false;
      const cats = catChecks.filter(c => c.checked).map(c => c.value);
      if (cats.length && !cats.includes(el.dataset.category)) return false;
      const pill = pills.find(p => p.getAttribute('aria-pressed') === 'true');
      if (pill && pill.dataset.filterPill !== 'all' && el.dataset.category !== pill.dataset.filterPill) return false;
      const labels = labelChecks.filter(c => c.checked).map(c => c.value);
      if (labels.length && !labels.some(l => (el.dataset.labels || '').split(' ').includes(l))) return false;
      if (minR && maxR) {
        const p = Number(el.dataset.price), hi = Number(maxR.max);
        if (p < Number(minR.value)) return false;
        if (Number(maxR.value) < hi && p > Number(maxR.value)) return false;
      }
      return true;
    }
    function sorted(list) {
      const v = sortSel ? sortSel.value : 'featured';
      const by = {
        'price-asc': (a, b) => a.dataset.price - b.dataset.price,
        'price-desc': (a, b) => b.dataset.price - a.dataset.price,
        'name-asc': (a, b) => a.dataset.name.localeCompare(b.dataset.name),
        'newest': (a, b) => Number(b.dataset.date) - Number(a.dataset.date),
        'rating': (a, b) => Number(b.dataset.rating) - Number(a.dataset.rating)
      }[v];
      return by ? list.slice().sort(by) : original.filter(i => list.includes(i));
    }
    function render(resetPage = true) {
      if (resetPage) page = 1;
      const visible = sorted(items.filter(matches));
      visible.forEach(el => grid.appendChild(el)); // reorder in DOM so keyboard order matches visual order
      const pages = perPage ? Math.max(1, Math.ceil(visible.length / perPage)) : 1;
      page = Math.min(page, pages);
      items.forEach(el => { el.hidden = true; });
      visible.forEach((el, i) => { el.hidden = perPage ? !(i >= (page - 1) * perPage && i < page * perPage) : false; });
      if (countEl) {
        const from = visible.length ? (perPage ? (page - 1) * perPage + 1 : 1) : 0;
        const to = perPage ? Math.min(page * perPage, visible.length) : visible.length;
        countEl.textContent = visible.length ? 'Showing ' + from + '–' + to + ' of ' + visible.length + ' ' + (grid.dataset.noun || 'items') : 'No ' + (grid.dataset.noun || 'items') + ' found';
      }
      if (empty) empty.hidden = visible.length > 0;
      renderPager(pages, visible.length);
    }
    function renderPager(pages, total) {
      if (!pager) return;
      pager.innerHTML = '';
      if (pages < 2 || !total) return;
      const mk = (label, p, opts = {}) => {
        const li = document.createElement('li'); const b = document.createElement('button');
        b.type = 'button'; b.innerHTML = label; if (opts.aria) b.setAttribute('aria-label', opts.aria);
        if (p === page && !opts.nav) b.setAttribute('aria-current', 'page');
        if (opts.disabled) b.disabled = true;
        b.addEventListener('click', () => {
          page = p; render(false);
          const top = scope.querySelector('[data-scroll-anchor]') || grid;
          top.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        });
        li.appendChild(b); pager.appendChild(li);
      };
      const chev = d => '<svg class="icon flip-rtl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="' + (d < 0 ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6') + '"/></svg>';
      mk(chev(-1), page - 1, { nav: true, disabled: page === 1, aria: 'Previous page' });
      for (let p = 1; p <= pages; p++) mk(String(p), p, { aria: 'Page ' + p });
      mk(chev(1), page + 1, { nav: true, disabled: page === pages, aria: 'Next page' });
    }

    // ---- Events
    let t;
    if (search) {
      search.addEventListener('input', () => { clearTimeout(t); t = setTimeout(render, 160); });
      const form = search.closest('form'); if (form) form.addEventListener('submit', e => { e.preventDefault(); render(); });
    }
    catChecks.concat(labelChecks).forEach(c => c.addEventListener('change', () => render()));
    pills.forEach(p => p.addEventListener('click', () => { pills.forEach(x => x.setAttribute('aria-pressed', x === p ? 'true' : 'false')); render(); }));
    if (minR && maxR) [minR, maxR].forEach(r => r.addEventListener('input', e => { syncRange(e); clearTimeout(t); t = setTimeout(render, 120); }));
    if (sortSel) sortSel.addEventListener('change', () => render());
    $$('[data-filter-reset]', scope).forEach(b => b.addEventListener('click', () => {
      if (search) search.value = '';
      catChecks.concat(labelChecks).forEach(c => { c.checked = false; });
      pills.forEach(p => p.setAttribute('aria-pressed', p.dataset.filterPill === 'all' ? 'true' : 'false'));
      if (minR && maxR) { minR.value = minR.min; maxR.value = maxR.max; syncRange(); }
      if (sortSel) sortSel.value = sortSel.options[0].value;
      history.replaceState(null, '', location.pathname);
      render();
    }));

    // Category links inside the page (e.g. nav dropdown while already on furniture.html)
    $$('a[href*="furniture.html?category="]').forEach(a => a.addEventListener('click', e => {
      if (!location.pathname.endsWith('furniture.html') || !catChecks.length) return;
      e.preventDefault();
      const c = new URL(a.href).searchParams.get('category');
      catChecks.forEach(x => { x.checked = x.value === c; });
      history.replaceState(null, '', '?category=' + c);
      render();
      grid.scrollIntoView({ block: 'start' });
    }));

    // Grid / List view
    const viewBtns = $$('[data-view]', scope);
    const setView = v => {
      grid.classList.toggle('is-list', v === 'list');
      viewBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.view === v ? 'true' : 'false'));
      store.set('hearthwood-view', v);
    };
    viewBtns.forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
    if (viewBtns.length) setView(store.get('hearthwood-view', 'grid'));

    // Mobile filter drawer
    const panel = $('.filters', scope);
    if (panel) {
      const ctl = overlay(panel, { useBackdrop: true, onClose: () => panel.removeAttribute('aria-hidden') });
      $$('[data-open-filters]', scope).forEach(b => b.addEventListener('click', () => ctl.open(b)));
      window.addEventListener('resize', () => { if (window.innerWidth >= 1024 && panel.classList.contains('is-open')) ctl.close(); });
    }

    syncRange();
    render();
  }

  document.addEventListener('DOMContentLoaded', () => { $$('[data-collection-scope]').forEach(initCollection); });
})();
