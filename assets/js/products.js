/* ==========================================================================
   Hearthwood — products.js
   Quick View (reads product data from the card's HTML), Add-to-Bag
   placeholder, and Product Details interactions (gallery, colours,
   quantity, tabs). Product content always lives in the HTML markup.
   ========================================================================== */
(() => {
  'use strict';
  const { $, $$, overlay, addToBag, money } = window.HW;

  function initQuickView() {
    const modal = $('#quickViewModal'); if (!modal) return;
    const ctl = overlay(modal, { focus: '.modal-close' });
    const f = {
      img: $('[data-qv-img]', modal), cat: $('[data-qv-cat]', modal), title: $('[data-qv-title]', modal), price: $('[data-qv-price]', modal),
      desc: $('[data-qv-desc]', modal), material: $('[data-qv-material]', modal), dims: $('[data-qv-dims]', modal),
      wish: $('[data-qv-wish]', modal), add: $('[data-qv-add]', modal), link: $('[data-qv-link]', modal), badges: $('[data-qv-badges]', modal)
    };
    let current = null;
    document.addEventListener('click', e => {
      const btn = e.target.closest('[data-quick-view]'); if (!btn) return;
      e.preventDefault();
      const card = btn.closest('[data-id]'); if (!card) return;
      current = card;
      const img = $('img', card);
      f.img.dataset.fallback = img.dataset.fallback || ''; f.img.src = img.getAttribute('src'); f.img.alt = img.alt;
      f.cat.textContent = ($('.product-cat', card) || {}).textContent || '';
      f.title.textContent = card.dataset.name;
      f.price.innerHTML = $('.price', card).innerHTML;
      f.desc.textContent = ($('.product-desc', card) || {}).textContent || '';
      f.material.textContent = card.dataset.material || '—';
      f.dims.textContent = card.dataset.dims || '—';
      f.badges.innerHTML = ($('.product-badges', card) || { innerHTML: '' }).innerHTML;
      // Mirror the card's wishlist identity so main.js toggles the same item.
      ['id', 'name', 'price', 'url'].forEach(k => { if (card.dataset[k]) modal.querySelector('[data-qv-scope]').dataset[k] = card.dataset[k]; });
      modal.querySelector('[data-qv-scope]').dataset.img = img.getAttribute('src');
      f.wish.dataset.wish = card.dataset.id;
      f.wish.setAttribute('aria-pressed', window.HW.wish.has(card.dataset.id) ? 'true' : 'false');
      const label = $('.wish-label', f.wish); if (label) label.textContent = window.HW.wish.has(card.dataset.id) ? 'Saved to Wishlist' : 'Add to Wishlist';
      f.link.href = card.dataset.url || 'product-details.html';
      ctl.open(btn);
    });
    f.add.addEventListener('click', () => { if (current) addToBag(current.dataset.name); });
  }

  function initAddToBag() {
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-add-bag]'); if (!b) return;
      e.preventDefault();
      const card = b.closest('[data-name]');
      const qtyInput = document.getElementById(b.dataset.qty || '');
      addToBag(card ? card.dataset.name : 'Item', qtyInput ? Math.max(1, parseInt(qtyInput.value, 10) || 1) : 1);
    });
  }

  function initProductDetails() {
    const pd = $('[data-product-details]'); if (!pd) return;
    // Gallery
    const main = $('[data-pd-main]');
    const thumbs = $$('[data-pd-thumb]');
    thumbs.forEach(t => t.addEventListener('click', () => {
      thumbs.forEach(x => x.setAttribute('aria-pressed', x === t ? 'true' : 'false'));
      main.dataset.fallback = t.dataset.fullFallback || ''; main.src = t.dataset.full; main.alt = $('img', t).alt;
      const zoom = $('[data-pd-zoom]'); if (zoom) { zoom.setAttribute('href', t.dataset.full.replace(/&h=\d+/, '').replace(/w=\d+/, 'w=1600')); zoom.dataset.fallback = t.dataset.fullFallback || ''; zoom.dataset.caption = $('img', t).alt; }
    }));
    // Colour swatches (radio group semantics)
    const sw = $$('[role=radio]', $('[data-swatches]', pd) || pd);
    const out = $('[data-color-name]', pd);
    const select = s => {
      sw.forEach(x => { x.setAttribute('aria-checked', x === s ? 'true' : 'false'); x.tabIndex = x === s ? 0 : -1; });
      if (out) out.textContent = s.dataset.color;
    };
    sw.forEach((s, i) => {
      s.addEventListener('click', () => select(s));
      s.addEventListener('keydown', e => {
        let n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = sw[(i + 1) % sw.length];
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = sw[(i - 1 + sw.length) % sw.length];
        if (n) { e.preventDefault(); n.focus(); select(n); }
      });
    });
    // Quantity
    $$('[data-qty-step]', pd).forEach(b => b.addEventListener('click', () => {
      const input = document.getElementById(b.getAttribute('aria-controls'));
      const v = Math.min(20, Math.max(1, (parseInt(input.value, 10) || 1) + Number(b.dataset.qtyStep)));
      input.value = v;
      const total = $('[data-line-total]', pd);
      if (total) total.textContent = money(v * Number(pd.dataset.price));
    }));
    // Tabs
    const tabs = $$('.tabs-c [role=tab]');
    tabs.forEach((t, i) => {
      const act = () => tabs.forEach(x => {
        const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
      t.addEventListener('click', act);
      t.addEventListener('keydown', e => {
        let n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (n) { e.preventDefault(); n.focus(); n.click(); }
      });
    });
    // Delivery estimate (simple placeholder logic)
    const pin = $('[data-delivery-form]');
    if (pin) pin.addEventListener('submit', e => {
      e.preventDefault();
      const input = $('input', pin), msg = $('[data-delivery-msg]', pin);
      if (!/^[A-Za-z0-9 -]{3,10}$/.test(input.value.trim())) {
        input.classList.add('is-invalid'); msg.className = 'form-status error is-visible'; msg.textContent = 'Please enter a valid postcode or PIN code.'; return;
      }
      input.classList.remove('is-invalid');
      msg.className = 'form-status info is-visible';
      msg.textContent = 'Estimated delivery to ' + input.value.trim().toUpperCase() + ': 7–14 working days. Exact dates are confirmed by our team after ordering.';
    });
  }

  document.addEventListener('DOMContentLoaded', () => { initQuickView(); initAddToBag(); initProductDetails(); });
})();
