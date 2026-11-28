/* ==========================================================================
   Hearthwood — main.js
   Global UI: theme, header, dropdowns, mobile nav, search, wishlist,
   bag placeholder, modals, lightbox, toasts, back-to-top, small widgets.
   Exposes window.HW helpers used by products.js, filters.js, validation.js.
   ========================================================================== */
(() => {
  'use strict';

  const KEYS = { theme: 'hearthwood-theme', dir: 'hearthwood-dir', wish: 'hearthwood-wishlist', bag: 'hearthwood-bag' };
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;

  /* Safe storage (private mode / blocked storage never breaks the page) */
  const store = {
    get(k, fallback = null) { try { const v = localStorage.getItem(k); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };

  /* ---------------------------------------------------------------- Toast */
  let toastTimer;
  function toast(msg) {
    let el = $('#hwToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'hwToast'; el.className = 'toast-c'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 3200);
  }

  /* ---------------------------------------------------------------- Theme */
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-bs-theme', theme);
    $$('[data-theme-toggle]').forEach(btn => {
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      const label = btn.querySelector('.toggle-label');
      if (label) label.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
    });
  }
  function initTheme() {
    const saved = store.get(KEYS.theme);
    const sys = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
    applyTheme(saved || (sys && sys.matches ? 'dark' : 'light'));
    $$('[data-theme-toggle]').forEach(btn => btn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next); store.set(KEYS.theme, next);
    }));
    if (sys && sys.addEventListener) sys.addEventListener('change', e => { if (!store.get(KEYS.theme)) applyTheme(e.matches ? 'dark' : 'light'); });
  }

  /* ---------------------------------------------------------------- RTL */
  function applyDir(dir) {
    root.setAttribute('dir', dir);
    const bs = $('#bootstrap-css');
    if (bs) {
      const ltr = bs.dataset.ltr, rtl = bs.dataset.rtl;
      const want = dir === 'rtl' ? rtl : ltr;
      if (want && bs.getAttribute('href') !== want) bs.setAttribute('href', want);
    }
    $$('[data-dir-toggle]').forEach(btn => {
      btn.setAttribute('aria-pressed', dir === 'rtl' ? 'true' : 'false');
      const label = btn.querySelector('.toggle-label');
      if (label) label.textContent = dir === 'rtl' ? 'LTR' : 'RTL';
      btn.setAttribute('aria-label', dir === 'rtl' ? 'Switch to left-to-right layout' : 'Switch to right-to-left layout');
    });
  }
  function initDir() {
    applyDir(store.get(KEYS.dir) || root.getAttribute('dir') || 'ltr');
    $$('[data-dir-toggle]').forEach(btn => btn.addEventListener('click', () => {
      const next = root.getAttribute('dir') === 'rtl' ? 'ltr' : 'rtl';
      applyDir(next); store.set(KEYS.dir, next);
      toast(next === 'rtl' ? 'Right-to-left layout enabled' : 'Left-to-right layout enabled');
    }));
  }

  /* ---------------------------------------------------------------- Focus trap & overlays */
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select, textarea, [tabindex]:not([tabindex="-1"])';
  const openStack = [];
  function trap(e) {
    const top = openStack[openStack.length - 1];
    if (!top) return;
    if (e.key === 'Escape') { e.preventDefault(); top.close(); return; }
    if (e.key !== 'Tab') return;
    const items = $$(FOCUSABLE, top.el).filter(n => n.offsetParent !== null || n === document.activeElement);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  document.addEventListener('keydown', trap);
  let backdrop;
  function getBackdrop() {
    if (!backdrop) {
      backdrop = document.createElement('div'); backdrop.className = 'backdrop';
      backdrop.addEventListener('click', () => { const top = openStack[openStack.length - 1]; if (top) top.close(); });
      document.body.appendChild(backdrop);
    }
    return backdrop;
  }
  /** Generic overlay controller. opts: {useBackdrop, focus} */
  function overlay(el, opts = {}) {
    const api = {
      el, returnTo: null,
      open(trigger) {
        if (el.classList.contains('is-open')) return;
        api.returnTo = trigger || document.activeElement;
        el.classList.add('is-open'); el.removeAttribute('hidden'); el.setAttribute('aria-hidden', 'false');
        if (opts.useBackdrop) getBackdrop().classList.add('is-visible');
        document.body.classList.add('no-scroll');
        openStack.push(api);
        const f = (opts.focus && $(opts.focus, el)) || $(FOCUSABLE, el);
        setTimeout(() => f && f.focus(), 60);
        if (opts.onOpen) opts.onOpen(api);
      },
      close() {
        el.classList.remove('is-open'); el.setAttribute('aria-hidden', 'true');
        const i = openStack.indexOf(api); if (i > -1) openStack.splice(i, 1);
        if (opts.useBackdrop && !openStack.some(o => o.useBackdrop)) getBackdrop().classList.remove('is-visible');
        if (!openStack.length) document.body.classList.remove('no-scroll');
        if (api.returnTo && api.returnTo.focus) api.returnTo.focus();
        if (opts.onClose) opts.onClose(api);
      },
      useBackdrop: !!opts.useBackdrop
    };
    $$('[data-close]', el).forEach(b => b.addEventListener('click', () => api.close()));
    if (!opts.useBackdrop) el.addEventListener('click', e => { if (e.target === el) api.close(); });
    return api;
  }

  /* ---------------------------------------------------------------- Header */
  function initHeader() {
    const header = $('.site-header');
    const btt = $('.back-to-top');
    const topBar = header && header.querySelector('.hx-top');
    const measure = () => { if (topBar) header.style.setProperty('--hx-top-h', topBar.offsetHeight + 'px'); };
    measure(); window.addEventListener('resize', measure);
    const onScroll = () => {
      const y = window.scrollY;
      if (header) header.classList.toggle('is-scrolled', y > 10);
      if (btt) btt.classList.toggle('is-visible', y > 600);
    };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    if (btt) btt.addEventListener('click', () => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      const target = $('#main'); if (target) target.focus({ preventScroll: true });
    });
  }

  /* Accessible dropdowns: click/Enter/Space toggles, Arrow keys move, Esc closes, hover on desktop */
  function initDropdowns() {
    $$('.has-dropdown').forEach(item => {
      const btn = $('[aria-haspopup]', item), menu = $('.dropdown-c', item);
      if (!btn || !menu) return;
      const links = () => $$('a', menu);
      const open = (focusFirst) => {
        closeAll(item); btn.setAttribute('aria-expanded', 'true'); menu.classList.add('is-open');
        if (focusFirst) { let n = 0; const f = () => { const l = links()[0]; if (!l) return; l.focus(); if (document.activeElement !== l && n++ < 6) setTimeout(f, 40); }; requestAnimationFrame(f); }
      };
      const close = () => { btn.setAttribute('aria-expanded', 'false'); menu.classList.remove('is-open'); };
      item._close = close;
      btn.addEventListener('click', e => { e.preventDefault(); btn.getAttribute('aria-expanded') === 'true' ? close() : open(false); });
      btn.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); open(true); } });
      menu.addEventListener('keydown', e => {
        const l = links(), i = l.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') { e.preventDefault(); l[(i + 1) % l.length].focus(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); l[(i - 1 + l.length) % l.length].focus(); }
        if (e.key === 'Escape') { close(); btn.focus(); }
      });
      const hover = window.matchMedia('(hover: hover) and (min-width: 1024px)');
      item.addEventListener('mouseenter', () => { if (hover.matches) open(false); });
      item.addEventListener('mouseleave', () => { if (hover.matches) close(); });
      item.addEventListener('focusout', e => { if (!item.contains(e.relatedTarget)) close(); });
    });
    function closeAll(except) { $$('.has-dropdown').forEach(i => { if (i !== except && i._close) i._close(); }); }
    document.addEventListener('click', e => { if (!e.target.closest('.has-dropdown')) closeAll(); });
  }

  function initMobileNav() {
    const nav = $('#mobileNav'); if (!nav) return;
    const ctl = overlay(nav, { useBackdrop: true });
    $$('[data-open-nav]').forEach(b => b.addEventListener('click', () => { ctl.open(b); b.setAttribute('aria-expanded', 'true'); }));
    const baseClose = ctl.close;
    ctl.close = () => { baseClose(); $$('[data-open-nav]').forEach(b => b.setAttribute('aria-expanded', 'false')); };
    $$('.m-sub-toggle', nav).forEach(t => t.addEventListener('click', () => {
      const sub = document.getElementById(t.getAttribute('aria-controls'));
      const exp = t.getAttribute('aria-expanded') === 'true';
      t.setAttribute('aria-expanded', exp ? 'false' : 'true'); sub.classList.toggle('is-open', !exp);
    }));
    window.addEventListener('resize', () => { if (window.innerWidth >= 1024 && nav.classList.contains('is-open')) ctl.close(); });
  }

  function initSearch() {
    const el = $('#searchOverlay'); if (!el) return;
    const ctl = overlay(el, { focus: 'input[type=search]' });
    $$('[data-open-search]').forEach(b => b.addEventListener('click', () => ctl.open(b)));
  }

  /* ---------------------------------------------------------------- Wishlist */
  const wish = {
    all() { return store.get(KEYS.wish, []) || []; },
    has(id) { return this.all().some(i => i.id === id); },
    toggle(item) {
      let list = this.all(); const exists = list.some(i => i.id === item.id);
      list = exists ? list.filter(i => i.id !== item.id) : list.concat(item);
      store.set(KEYS.wish, list); sync(); return !exists;
    },
    remove(id) { store.set(KEYS.wish, this.all().filter(i => i.id !== id)); sync(); }
  };
  function itemFrom(btn) {
    const card = btn.closest('[data-id]') || btn;
    const img = $('img', card);
    const link = $('.product-title a, a[href]', card);
    return {
      id: btn.dataset.wish || card.dataset.id,
      name: card.dataset.name || (img && img.alt) || 'Item',
      price: card.dataset.price ? Number(card.dataset.price) : null,
      img: card.dataset.img || (img && img.getAttribute('src')) || '',
      fb: card.dataset.imgFallback || (img && img.dataset.fallback) || '',
      url: card.dataset.url || (link && link.getAttribute('href')) || '#'
    };
  }
  function money(n) { return n == null ? '' : '$' + Number(n).toLocaleString('en-US'); }
  function sync() {
    const list = wish.all();
    $$('[data-wish-count]').forEach(c => { c.textContent = list.length || ''; c.dataset.count = list.length; });
    $$('[data-wish]').forEach(b => {
      const on = list.some(i => i.id === b.dataset.wish);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      const name = (b.closest('[data-name]') || {}).dataset ? (b.closest('[data-name]') || { dataset: {} }).dataset.name : '';
      if (name) b.setAttribute('aria-label', (on ? 'Remove ' : 'Add ') + name + (on ? ' from wishlist' : ' to wishlist'));
      const label = b.querySelector('.wish-label'); if (label) label.textContent = on ? 'Saved to Wishlist' : 'Add to Wishlist';
    });
    renderWishDrawer();
  }
  function renderWishDrawer() {
    const body = $('#wishlistItems'); if (!body) return;
    const list = wish.all();
    if (!list.length) {
      body.innerHTML = '<div class="empty-state"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.6 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2Z"/></svg><p>Your wishlist is empty.<br>Tap the heart on any piece to save it here.</p><a class="btn-c btn-sm-c" href="furniture.html">Explore Furniture</a></div>';
      return;
    }
    body.innerHTML = '';
    list.forEach(i => {
      const row = document.createElement('div'); row.className = 'wish-item';
      const img = document.createElement('img'); if (i.fb) img.dataset.fallback = i.fb; img.src = i.img; img.alt = ''; img.width = 72; img.height = 56;
      const info = document.createElement('div');
      const h = document.createElement('h4'); const a = document.createElement('a'); a.href = i.url; a.textContent = i.name; h.appendChild(a);
      const p = document.createElement('div'); p.className = 'price'; p.textContent = money(i.price);
      info.append(h, p);
      const rm = document.createElement('button'); rm.className = 'icon-btn'; rm.type = 'button'; rm.setAttribute('aria-label', 'Remove ' + i.name + ' from wishlist');
      rm.innerHTML = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
      rm.addEventListener('click', () => { wish.remove(i.id); toast(i.name + ' removed from wishlist'); });
      row.append(img, info, rm); body.appendChild(row);
    });
  }
  function initWishlist() {
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-wish]'); if (!b) return;
      e.preventDefault();
      const item = itemFrom(b); const added = wish.toggle(item);
      toast(added ? item.name + ' added to your wishlist' : item.name + ' removed from wishlist');
    });
    const drawer = $('#wishlistDrawer');
    if (drawer) {
      const ctl = overlay(drawer, { useBackdrop: true });
      $$('[data-open-wishlist]').forEach(b => b.addEventListener('click', () => ctl.open(b)));
    }
    sync();
  }

  /* ---------------------------------------------------------------- Bag (visual placeholder) */
  function bagCount() { return Number(store.get(KEYS.bag, 0)) || 0; }
  function syncBag() { const n = bagCount(); $$('[data-bag-count]').forEach(c => { c.textContent = n || ''; c.dataset.count = n; }); }
  function addToBag(name, qty = 1) {
    store.set(KEYS.bag, bagCount() + qty); syncBag();
    toast((qty > 1 ? qty + ' × ' : '') + name + ' added to bag (demo — connect your store platform to enable checkout)');
  }
  function initBag() {
    syncBag();
    $$('[data-open-bag]').forEach(b => b.addEventListener('click', () => {
      const n = bagCount();
      toast(n ? 'Your bag has ' + n + ' item' + (n > 1 ? 's' : '') + '. Checkout is a placeholder in this template.' : 'Your bag is empty. The shopping bag is a visual placeholder in this template.');
    }));
  }

  /* ---------------------------------------------------------------- Lightbox */
  function initLightbox() {
    const triggers = $$('[data-lightbox]'); if (!triggers.length) return;
    const lb = document.createElement('div');
    lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Image viewer'); lb.setAttribute('aria-hidden', 'true');
    lb.innerHTML = '<button type="button" class="icon-btn lb-close" data-close aria-label="Close image viewer"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
      '<button type="button" class="icon-btn lb-prev" aria-label="Previous image"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button>' +
      '<figure><img alt=""><figcaption aria-live="polite"></figcaption></figure>' +
      '<button type="button" class="icon-btn lb-next" aria-label="Next image"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button>';
    document.body.appendChild(lb);
    const ctl = overlay(lb, { focus: '.lb-close' });
    let group = [], idx = 0;
    const img = $('img', lb), cap = $('figcaption', lb);
    const show = i => {
      idx = (i + group.length) % group.length; const t = group[idx];
      img.dataset.fallback = t.dataset.fallback || ''; img.src = t.getAttribute('href') || t.dataset.src; img.alt = t.dataset.caption || '';
      cap.textContent = (t.dataset.caption || '') + (group.length > 1 ? '  (' + (idx + 1) + ' / ' + group.length + ')' : '');
      $('.lb-prev', lb).hidden = $('.lb-next', lb).hidden = group.length < 2;
    };
    triggers.forEach(t => t.addEventListener('click', e => {
      e.preventDefault(); group = $$('[data-lightbox="' + t.dataset.lightbox + '"]'); show(group.indexOf(t)); ctl.open(t);
    }));
    $('.lb-prev', lb).addEventListener('click', () => show(idx - 1));
    $('.lb-next', lb).addEventListener('click', () => show(idx + 1));
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('is-open')) return;
      const rtl = root.getAttribute('dir') === 'rtl';
      if (e.key === 'ArrowLeft') show(idx + (rtl ? 1 : -1));
      if (e.key === 'ArrowRight') show(idx + (rtl ? -1 : 1));
    });
  }

  /* ---------------------------------------------------------------- Article preview modals (blog — no details page) */
  function initArticles() {
    const modal = $('#articleModal'); if (!modal) return;
    const ctl = overlay(modal, { focus: '.modal-close' });
    const box = $('[data-article-body]', modal);
    $$('[data-article]').forEach(btn => btn.addEventListener('click', e => {
      e.preventDefault();
      const tpl = document.getElementById('article-' + btn.dataset.article); if (!tpl) return;
      box.innerHTML = ''; box.appendChild(tpl.content.cloneNode(true));
      const h = $('h2', box); if (h) { h.id = 'articleModalTitle'; }
      ctl.open(btn);
    }));
  }

  /* ---------------------------------------------------------------- Widgets */
  function initBeforeAfter() {
    $$('.ba-slider').forEach(s => {
      const r = $('input[type=range]', s); if (!r) return;
      const set = () => s.style.setProperty('--pos', r.value + '%');
      r.addEventListener('input', set); set();
    });
  }
  function initRoomTabs() {
    $$('[data-room-tabs]').forEach(wrap => {
      const tabs = $$('[role=tab]', wrap);
      const activate = t => {
        tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.classList.toggle('is-active', on); x.tabIndex = on ? 0 : -1;
          const p = document.getElementById(x.getAttribute('aria-controls')); if (p) { p.classList.toggle('is-active', on); p.hidden = !on; } });
      };
      tabs.forEach((t, i) => {
        t.addEventListener('click', () => activate(t));
        t.addEventListener('keydown', e => {
          const rtl = root.getAttribute('dir') === 'rtl';
          let n = null;
          if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) n = tabs[(i + 1) % tabs.length];
          if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) n = tabs[(i - 1 + tabs.length) % tabs.length];
          if (n) { e.preventDefault(); n.focus(); activate(n); }
        });
      });
    });
  }
  function initCountdown() {
    const el = $('[data-countdown]'); if (!el) return;
    let target = new Date(el.dataset.countdown).getTime();
    if (isNaN(target) || target < Date.now()) target = Date.now() + 30 * 864e5; // keeps the demo alive after the date passes
    const parts = { d: $('[data-d]', el), h: $('[data-h]', el), m: $('[data-m]', el), s: $('[data-s]', el) };
    const pad = n => String(n).padStart(2, '0');
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      parts.d.textContent = pad(Math.floor(diff / 864e5));
      parts.h.textContent = pad(Math.floor(diff / 36e5) % 24);
      parts.m.textContent = pad(Math.floor(diff / 6e4) % 60);
      parts.s.textContent = pad(Math.floor(diff / 1e3) % 60);
    };
    tick(); setInterval(tick, 1000);
  }
  function initSmoothAnchors() {
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]'); if (!a) return;
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const t = document.querySelector(id); if (!t) return;
      e.preventDefault();
      t.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
      t.focus({ preventScroll: true });
      history.replaceState(null, '', id);
    });
  }
  function initYear() { $$('[data-year]').forEach(y => { y.textContent = new Date().getFullYear(); }); }
  function initGoBack() {
    $$('[data-go-back]').forEach(b => b.addEventListener('click', () => {
      if (history.length > 1 && document.referrer && new URL(document.referrer).origin === location.origin) history.back();
      else location.href = 'index.html';
    }));
  }

  /* ---------------------------------------------------------------- Boot */
  window.HW = { $, $$, store, toast, overlay, addToBag, money, wish };
  document.addEventListener('DOMContentLoaded', () => {
    initTheme(); initDir(); initHeader(); initDropdowns(); initMobileNav(); initSearch(); initWishlist(); initBag();
    initLightbox(); initArticles(); initBeforeAfter(); initRoomTabs(); initCountdown(); initSmoothAnchors(); initYear(); initGoBack();
  });
})();
