/* ==========================================================================
   Hearthwood — validation.js
   Client-side validation + submission for every form marked [data-validate].
   Works with Formspree (default) or Netlify Forms — see documentation.md.
   While the Formspree ID is still the placeholder "your-form-id", forms run
   in demo mode: they validate fully, then say clearly that nothing was sent.
   ========================================================================== */
(() => {
  'use strict';
  const { $, $$ } = window.HW;

  const MSG = {
    required: 'This field is required.',
    email: 'Please enter a valid email address, e.g. name@example.com.',
    tel: 'Please enter a valid phone number (at least 7 digits).',
    minlength: n => 'Please enter at least ' + n + ' characters.',
    date: 'Please choose a date from today onwards.',
    number: (a, b) => 'Please enter a number between ' + a + ' and ' + b + '.',
    consent: 'Please accept to continue.'
  };
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function today() { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); }

  function errorEl(field) {
    let el = document.getElementById(field.id + '-error');
    if (!el) {
      el = document.createElement('div'); el.className = 'field-error'; el.id = field.id + '-error';
      (field.type === 'checkbox' ? field.closest('label') : field).insertAdjacentElement('afterend', el);
    }
    return el;
  }

  function check(field) {
    const v = field.type === 'checkbox' ? field.checked : field.value.trim();
    let msg = '';
    if (field.required && !v) msg = field.dataset.msgRequired || (field.type === 'checkbox' ? MSG.consent : MSG.required);
    else if (v && field.type === 'email' && !EMAIL.test(v)) msg = MSG.email;
    else if (v && field.type === 'tel' && (v.replace(/\D/g, '').length < 7 || !/^[+\d\s().-]+$/.test(v))) msg = MSG.tel;
    else if (v && field.minLength > 0 && v.length < field.minLength) msg = MSG.minlength(field.minLength);
    else if (v && field.type === 'date' && v < today()) msg = MSG.date;
    else if (v && field.type === 'number') {
      const n = Number(v), lo = Number(field.min || 1), hi = Number(field.max || 99);
      if (!Number.isInteger(n) || n < lo || n > hi) msg = MSG.number(lo, hi);
    }
    const err = errorEl(field);
    err.textContent = msg;
    field.classList.toggle('is-invalid', !!msg);
    field.classList.toggle('is-valid', !msg && !!v && field.type !== 'checkbox');
    field.setAttribute('aria-invalid', msg ? 'true' : 'false');
    const ids = new Set((field.getAttribute('aria-describedby') || '').split(' ').filter(Boolean)); ids.add(err.id);
    field.setAttribute('aria-describedby', Array.from(ids).join(' '));
    err.classList.toggle('is-visible', !!msg);
    return !msg;
  }

  function status(form, type, text) {
    const box = $('[data-form-status]', form); if (!box) return;
    box.className = 'form-status ' + type + ' is-visible';
    box.setAttribute('role', type === 'error' ? 'alert' : 'status');
    box.textContent = text;
  }

  async function send(form) {
    const provider = form.dataset.provider || 'formspree';
    const action = form.getAttribute('action') || '';
    if (provider === 'formspree' && (!action || action.includes('your-form-id'))) return 'demo';
    const data = new FormData(form);
    let res;
    if (provider === 'netlify') {
      res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(data).toString() });
    } else {
      res = await fetch(action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
    }
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return 'sent';
  }

  function init(form) {
    form.setAttribute('novalidate', '');
    const fields = $$('input:not([type=hidden]):not(.hp-field), select, textarea', form).filter(f => f.name && f.name !== '_gotcha');
    $$('input[type=date]', form).forEach(d => { d.min = today(); });
    let attempted = false;
    fields.forEach(f => {
      f.addEventListener('blur', () => { if (attempted || f.value) check(f); });
      f.addEventListener(f.tagName === 'SELECT' || f.type === 'checkbox' ? 'change' : 'input', () => { if (attempted || f.classList.contains('is-invalid')) check(f); });
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      attempted = true;
      const bad = fields.filter(f => !check(f));
      if (bad.length) {
        status(form, 'error', 'Please correct the ' + (bad.length === 1 ? 'highlighted field' : bad.length + ' highlighted fields') + ' and try again.');
        bad[0].focus();
        return;
      }
      const hp = $('.hp-field', form);
      if (hp && hp.value) return; // spam bot
      const btn = $('[type=submit]', form), label = btn ? btn.innerHTML : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
      try {
        const r = await send(form);
        if (r === 'demo') {
          status(form, 'info', form.dataset.demoMsg || 'Everything looks good! This is a template demo, so nothing was sent. Connect Formspree or Netlify Forms (see documentation) to receive submissions.');
        } else {
          status(form, 'success', form.dataset.successMsg || 'Thank you! Your message has been sent. We will get back to you within one business day.');
          form.reset(); attempted = false;
          fields.forEach(f => { f.classList.remove('is-valid', 'is-invalid'); f.removeAttribute('aria-invalid'); });
        }
      } catch (err) {
        status(form, 'error', 'Sorry, something went wrong while sending. Please try again or call us on +1 (555) 214-7788.');
      } finally {
        if (btn) { btn.disabled = false; btn.innerHTML = label; }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => $$('form[data-validate]').forEach(init));
})();
