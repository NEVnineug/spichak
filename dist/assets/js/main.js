/* SPICHAK — інтерфейсна логіка без залежностей */
(() => {
  'use strict';
  const d = document;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));
  const CFG = window.SPICHAK_CONFIG || {};
  const ROOT = d.documentElement.dataset.root || './';
  d.documentElement.classList.add('js');
  window.dataLayer = window.dataLayer || [];

  /* ---------- GTM (лише якщо задано ID) ---------- */
  if (CFG.gtm) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const s = d.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(CFG.gtm);
    d.head.appendChild(s);
  }

  /* ---------- UTM збереження (як на оригіналі) ---------- */
  const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  try {
    const q = new URLSearchParams(location.search);
    UTM_KEYS.forEach(k => { if (q.get(k)) sessionStorage.setItem(k, q.get(k)); });
  } catch (e) { /* private mode */ }
  const utm = () => { const o = {}; try { UTM_KEYS.forEach(k => { const v = sessionStorage.getItem(k); if (v) o[k] = v; }); } catch (e) {} return o; };

  /* ---------- Scroll lock helper ---------- */
  let locks = 0;
  const lock = on => {
    locks = Math.max(0, locks + (on ? 1 : -1));
    d.documentElement.style.overflow = locks ? 'hidden' : '';
  };

  /* ---------- Focus trap ---------- */
  const FOCUSABLE = 'a[href],button:not([disabled]),input:not([type=hidden]):not([disabled]),textarea,select,iframe,[tabindex]:not([tabindex="-1"])';
  const trap = (root, e) => {
    if (e.key !== 'Tab') return;
    const f = $$(FOCUSABLE, root).filter(el => el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && d.activeElement === first) { last.focus(); e.preventDefault(); }
    else if (!e.shiftKey && d.activeElement === last) { first.focus(); e.preventDefault(); }
  };

  /* ---------- Mega menu ---------- */
  const megaBtn = $('[data-mega-btn]');
  const mega = $('#mega');
  if (megaBtn && mega) {
    let t;
    const set = open => {
      mega.classList.toggle('is-open', open);
      megaBtn.setAttribute('aria-expanded', String(open));
    };
    megaBtn.addEventListener('click', e => { e.preventDefault(); set(!mega.classList.contains('is-open')); });
    const wrap = megaBtn.closest('.header');
    const hoverable = matchMedia('(hover:hover) and (min-width:1181px)');
    megaBtn.addEventListener('mouseenter', () => { if (hoverable.matches) { clearTimeout(t); set(true); } });
    wrap.addEventListener('mouseleave', () => { if (hoverable.matches) t = setTimeout(() => set(false), 180); });
    mega.addEventListener('mouseenter', () => clearTimeout(t));
    $$('.nav__link:not([data-mega-btn])').forEach(a => a.addEventListener('mouseenter', () => { if (hoverable.matches) set(false); }));
    d.addEventListener('keydown', e => { if (e.key === 'Escape' && mega.classList.contains('is-open')) { set(false); megaBtn.focus(); } });
    d.addEventListener('click', e => { if (!wrap.contains(e.target)) set(false); });
  }

  /* ---------- Mobile drawer ---------- */
  const drawer = $('#drawer');
  const burger = $('[data-burger]');
  if (drawer && burger) {
    const panel = $('.drawer__panel', drawer);
    const open = on => {
      drawer.classList.toggle('is-open', on);
      drawer.setAttribute('aria-hidden', String(!on));
      burger.setAttribute('aria-expanded', String(on));
      lock(on);
      if (on) setTimeout(() => $('.drawer__close', drawer).focus(), 50); else burger.focus();
    };
    burger.addEventListener('click', () => open(true));
    $$('[data-drawer-close]', drawer).forEach(b => b.addEventListener('click', () => open(false)));
    drawer.addEventListener('keydown', e => { if (e.key === 'Escape') open(false); trap(panel, e); });
    $$('a', drawer).forEach(a => a.addEventListener('click', () => { if (drawer.classList.contains('is-open')) open(false); }));
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(el => io.observe(el));
  } else reveals.forEach(el => el.classList.add('is-in'));

  /* ---------- Rails (горизонтальні галереї) ---------- */
  $$('[data-rail-nav]').forEach(nav => {
    const rail = d.getElementById(nav.dataset.railNav);
    if (!rail) return;
    const step = () => (rail.firstElementChild?.getBoundingClientRect().width || 300) + 16;
    $('[data-dir="prev"]', nav).addEventListener('click', () => rail.scrollBy({ left: -step() * 2, behavior: 'smooth' }));
    $('[data-dir="next"]', nav).addEventListener('click', () => rail.scrollBy({ left: step() * 2, behavior: 'smooth' }));
  });

  /* ---------- Gallery filters + "show more" ---------- */
  $$('[data-gallery]').forEach(g => {
    const items = $$('.masonry__item', g);
    const more = $('[data-more]', g.parentElement);
    const page = +g.dataset.page || 12;
    let shown = page, filter = 'all';
    const apply = () => {
      let n = 0;
      items.forEach(it => {
        const ok = filter === 'all' || (it.dataset.tags || '').split(' ').includes(filter);
        const vis = ok && n < shown;
        if (ok) n++;
        it.hidden = !vis;
      });
      const total = items.filter(it => filter === 'all' || (it.dataset.tags || '').split(' ').includes(filter)).length;
      if (more) {
        more.hidden = total <= shown;
        const left = total - shown;
        const c = $('[data-left]', more); if (c) c.textContent = left > 0 ? left : '';
      }
    };
    const filters = $$('[data-filter]', g.parentElement);
    filters.forEach(b => b.addEventListener('click', () => {
      filter = b.dataset.filter; shown = page;
      filters.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      apply();
      try { const u = new URL(location.href); filter === 'all' ? u.searchParams.delete('style') : u.searchParams.set('style', filter); history.replaceState(null, '', u); } catch (e) {}
    }));
    if (more) $('button', more).addEventListener('click', () => { shown += page; apply(); });
    // preselect from ?style=
    try {
      const st = new URLSearchParams(location.search).get('style');
      const b = st && filters.find(x => x.dataset.filter === st);
      if (b) { b.click(); }
    } catch (e) {}
    apply();
  });

  /* ---------- Tabs ---------- */
  $$('[role="tablist"]').forEach(list => {
    const tabs = $$('[role="tab"]', list);
    const select = t => {
      tabs.forEach(x => {
        const on = x === t;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        const p = d.getElementById(x.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (k) { const n = tabs[(i + k + tabs.length) % tabs.length]; n.focus(); select(n); }
      });
    });
    const h = location.hash.slice(1);
    const pre = h && tabs.find(t => t.dataset.hash === h);
    if (pre) select(pre);
  });

  /* ---------- Lightbox ---------- */
  const lb = $('#lb');
  if (lb) {
    const img = $('img', lb), count = $('.lb__count', lb), cta = $('[data-lb-cta]', lb);
    let list = [], idx = 0, lastFocus = null;
    const show = i => {
      idx = (i + list.length) % list.length;
      const a = list[idx];
      img.classList.add('is-loading');
      const n = new Image();
      n.onload = () => { img.src = a.href; img.classList.remove('is-loading'); };
      n.src = a.href;
      img.alt = a.querySelector('img')?.alt || '';
      count.textContent = (idx + 1) + ' / ' + list.length;
      if (cta) cta.dataset.ctx = (a.dataset.ctx || 'Портфоліо') + ' — фото ' + (idx + 1);
      // preload neighbours
      [1, -1].forEach(o => { const nb = list[(idx + o + list.length) % list.length]; if (nb) (new Image()).src = nb.href; });
    };
    const open = (group, a) => {
      list = $$('[data-lb="' + group + '"]').filter(x => !x.closest('[hidden]'));
      lastFocus = a;
      lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); lock(true);
      show(list.indexOf(a));
      setTimeout(() => $('.lb__close', lb).focus(), 30);
    };
    const close = () => { lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); lock(false); lastFocus && lastFocus.focus(); };
    d.addEventListener('click', e => {
      const a = e.target.closest('[data-lb]');
      if (!a) return;
      e.preventDefault(); open(a.dataset.lb, a);
    });
    $('.lb__close', lb).addEventListener('click', close);
    $('.lb__prev', lb).addEventListener('click', () => show(idx - 1));
    $('.lb__next', lb).addEventListener('click', () => show(idx + 1));
    lb.addEventListener('keydown', e => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
      trap(lb, e);
    });
    $('.lb__stage', lb).addEventListener('click', e => { if (e.target === e.currentTarget) close(); });
    let x0 = null;
    lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 45) show(idx + (dx < 0 ? 1 : -1));
      x0 = null;
    });
    if (cta) cta.addEventListener('click', () => close());
  }

  /* ---------- Modals ---------- */
  const modals = {};
  $$('.modal').forEach(m => { modals[m.id] = m; });
  let modalReturn = null;
  const openModal = (id, opts = {}) => {
    const m = modals[id]; if (!m) return;
    modalReturn = d.activeElement;
    if (id === 'm-video') {
      const box = $('.modal__frame', m);
      box.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(opts.video) + '?autoplay=1&rel=0" title="Відеовідгук клієнта Spichak" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    }
    const mf = $('form[data-lead]', m);
    if (mf && mf.hidden) { // повторне відкриття після успішної заявки — показуємо форму знову
      mf.hidden = false; mf.reset();
      $$('.hide-on-success', m).forEach(x => { x.hidden = false; });
      const s = $('.success', m); if (s) s.classList.remove('is-on');
    }
    const ctx = $('[data-ctx-out]', m);
    const ctxIn = $('input[name="context"]', m);
    if (ctx) { ctx.textContent = opts.ctx || ''; ctx.hidden = !opts.ctx; }
    if (ctxIn) ctxIn.value = opts.ctx || '';
    const t = $('[data-title-out]', m);
    if (t && opts.title) t.textContent = opts.title;
    m.classList.add('is-open'); m.setAttribute('aria-hidden', 'false'); lock(true);
    setTimeout(() => { const f = $('input:not([type=hidden]),textarea', m) || $('.modal__x', m); f && f.focus(); }, 60);
  };
  const closeModal = m => {
    if (!m.classList.contains('is-open')) return;
    m.classList.remove('is-open'); m.setAttribute('aria-hidden', 'true'); lock(false);
    if (m.id === 'm-video') setTimeout(() => { $('.modal__frame', m).innerHTML = ''; }, 250);
    modalReturn && modalReturn.focus();
  };
  Object.values(modals).forEach(m => {
    $$('[data-close]', m).forEach(b => b.addEventListener('click', () => closeModal(m)));
    m.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(m); trap($('.modal__box', m), e); });
  });
  d.addEventListener('click', e => {
    const b = e.target.closest('[data-modal]');
    if (!b) return;
    e.preventDefault();
    openModal(b.dataset.modal, { ctx: b.dataset.ctx, title: b.dataset.title, video: b.dataset.video });
  });

  /* ---------- Map facade ---------- */
  $$('[data-map]').forEach(btn => btn.addEventListener('click', () => {
    const box = btn.closest('.map');
    box.insertAdjacentHTML('beforeend', '<iframe src="' + btn.dataset.map + '" title="Карта: ' + (btn.dataset.title || 'офіс Spichak') + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>');
    btn.remove();
  }));

  /* ---------- Phone mask ---------- */
  const fmtPhone = v => {
    let digits = v.replace(/\D/g, '');
    if (digits.startsWith('380')) digits = digits.slice(2);
    else if (digits.startsWith('38')) digits = digits.slice(2);
    else if (digits.startsWith('80')) digits = digits.slice(1);
    if (digits && digits[0] !== '0') digits = '0' + digits;
    digits = digits.slice(0, 10);
    let out = '+38';
    if (digits.length) out += ' (' + digits.slice(0, 3);
    if (digits.length >= 3) out += ')';
    if (digits.length > 3) out += ' ' + digits.slice(3, 6);
    if (digits.length > 6) out += '-' + digits.slice(6, 8);
    if (digits.length > 8) out += '-' + digits.slice(8, 10);
    return out;
  };
  const phoneOk = v => v.replace(/\D/g, '').length === 12;
  d.addEventListener('input', e => {
    const el = e.target;
    if (el.matches('input[type="tel"]')) {
      const atEnd = el.selectionStart === el.value.length;
      el.value = el.value ? fmtPhone(el.value) : '';
      if (atEnd) el.setSelectionRange(el.value.length, el.value.length);
      const f = el.closest('.field'); if (f && phoneOk(el.value)) f.classList.remove('is-invalid');
    } else if (el.closest('.field.is-invalid') && el.value.trim()) el.closest('.field').classList.remove('is-invalid');
  });
  d.addEventListener('focusin', e => { if (e.target.matches('input[type="tel"]') && !e.target.value) e.target.value = '+38 (0'; });
  d.addEventListener('focusout', e => { if (e.target.matches('input[type="tel"]') && e.target.value.replace(/\D/g, '').length <= 3) e.target.value = ''; });

  /* ---------- Lead submission ---------- */
  const resolveEndpoint = ep => (!ep || /^https?:/.test(ep) || ep.startsWith('/')) ? ep : ROOT + ep;
  const send = async payload => {
    const data = Object.assign({ page: location.href, title: d.title, ts: new Date().toISOString() }, utm(), payload);
    window.dataLayer.push({ event: 'lead_submit', lead_type: data.type, lead_form: data.form });
    const ep = resolveEndpoint(CFG.endpoint);
    if (!ep) {
      console.info('[Spichak] Демо-режим: заявку не відправлено (endpoint не налаштовано в assets/js/config.js).', data);
      await new Promise(r => setTimeout(r, 700));
      return true;
    }
    const fd = new FormData();
    Object.entries(data).forEach(([k, v]) => fd.append(k, typeof v === 'object' ? JSON.stringify(v) : v));
    const res = await fetch(ep, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return true;
  };
  window.SpichakSend = send;
  window.SpichakPhoneOk = phoneOk;

  const validate = form => {
    let ok = true, firstBad = null;
    $$('[required]', form).forEach(el => {
      const f = el.closest('.field');
      const bad = el.type === 'tel' ? !phoneOk(el.value) : !el.value.trim();
      if (f) f.classList.toggle('is-invalid', bad);
      if (bad) { ok = false; firstBad = firstBad || el; }
    });
    if (firstBad) firstBad.focus();
    return ok;
  };
  window.SpichakValidate = validate;

  $$('form[data-lead]').forEach(form => {
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (form.website && form.website.value) return; // honeypot
      if (!validate(form)) return;
      const btn = $('button[type="submit"]', form);
      const status = $('.form__status', form);
      btn.classList.add('is-loading'); btn.disabled = true;
      if (status) status.className = 'form__status';
      const payload = { type: form.dataset.lead, form: form.dataset.form || form.dataset.lead };
      new FormData(form).forEach((v, k) => { if (k !== 'website') payload[k] = v; });
      try {
        await send(payload);
        const wrap = form.parentElement;
        form.hidden = true;
        const s = $('.success', wrap); if (s) { s.classList.add('is-on'); s.setAttribute('tabindex', '-1'); s.focus(); }
        $$('.hide-on-success', wrap).forEach(x => { x.hidden = true; });
      } catch (err) {
        if (status) { status.className = 'form__status is-error'; status.innerHTML = 'Не вдалося відправити заявку. Будь ласка, зателефонуйте нам: <a href="tel:+380934046748"><b>(093) 404-67-48</b></a>'; }
      } finally { btn.classList.remove('is-loading'); btn.disabled = false; }
    });
  });

  /* ---------- Mobile bar: ховаємо під час введення ---------- */
  const mbar = $('.mbar');
  if (mbar) {
    d.addEventListener('focusin', e => { if (e.target.matches('input,textarea')) mbar.classList.add('is-hidden'); });
    d.addEventListener('focusout', () => mbar.classList.remove('is-hidden'));
  }

  /* ---------- Videos: show all ---------- */
  $$('[data-videos-more]').forEach(b => b.addEventListener('click', () => {
    const v = d.getElementById(b.dataset.videosMore); v.classList.add('is-all'); b.parentElement.remove();
  }));
})();
