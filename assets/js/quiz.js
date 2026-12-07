/* Покроковий калькулятор вартості. Питання та варіанти — з оригінальних форм
   /ua/form, /ua/form-shkaf, /ua/form-garderob, /ua/form-kids, /ua/rasschitat-druguyu-mebel */
(() => {
  'use strict';
  const root = document.getElementById('quiz');
  if (!root) return;
  const $ = (s, c = root) => c.querySelector(s);
  const $$ = (s, c = root) => Array.from(c.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const SHAPES = {
    'Пряма': '<rect x="14" y="22" width="92" height="20" rx="2"/>',
    'Кутова': '<path d="M14 12h20v32h72v20H14z" transform="translate(0 -6)"/>',
    'П-подібна': '<path d="M14 6h20v34h52V6h20v52H14z"/>',
    'З островом': '<rect x="14" y="8" width="92" height="16" rx="2"/><rect x="34" y="38" width="52" height="18" rx="2"/>',
  };
  const shapeSvg = n => SHAPES[n] ? '<svg class="shape" viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor" opacity=".9">' + SHAPES[n] + '</g></svg>' : '';
  const FITTINGS = ['Преміум', 'Стандарт', 'Економ'];
  const FACADE = ['ДСП', 'МДФ', 'Розсувна система, дзеркало, піскоструй, фотодрук', 'Не знаю'];
  const TYPES = {
    kitchen: { label: 'Кухня', noun: 'кухні', icon: 'kitchen',
      shapes: ['Пряма', 'З островом', 'Кутова', 'П-подібна'], dims: ['Довжина сторони A', 'Довжина сторони B', 'Довжина сторони C'],
      material: { label: 'Матеріал кухні', opts: ['ЛДСП', 'МДФ', 'Пластик', 'Не знаю'] },
      budget: ['50 000 – 80 000 грн', '80 000 – 120 000 грн', '120 000 грн і більше'] },
    wardrobe: { label: 'Шафа', noun: 'шафи', icon: 'wardrobe',
      shapes: ['Пряма', 'Кутова'], dims: ['Довжина сторони A', 'Довжина сторони B', 'Висота'],
      material: { label: 'Наповнення фасадів', opts: FACADE },
      budget: ['30 000 – 60 000 грн', '60 000 – 110 000 грн', '110 000 грн і більше'] },
    dressing: { label: 'Гардеробна', noun: 'гардеробної', icon: 'dressing',
      shapes: ['Пряма', 'Кутова', 'П-подібна'], dims: ['Довжина сторони A', 'Довжина сторони B', 'Довжина сторони C', 'Висота'],
      material: { label: 'Розсувна система буде у вашій гардеробній?', opts: ['Так', 'Ні'] },
      budget: ['25 000 – 50 000 грн', '50 000 – 75 000 грн', '75 000 грн і більше'] },
    kids: { label: 'Дитяча', noun: 'дитячої', icon: 'kids',
      shapes: ['Пряма', 'Кутова'], dims: ['Довжина сторони A', 'Довжина сторони B', 'Висота'],
      material: { label: 'Наповнення фасадів', opts: FACADE },
      budget: ['30 000 – 60 000 грн', '60 000 – 110 000 грн', '110 000 грн і більше'] },
    other: { label: 'Інші меблі', noun: 'меблів', icon: 'other' },
  };
  const OTHER_KINDS = ['Вітальня', 'Розсувні двері', 'Міжкімнатні двері МДФ', 'Сходи', 'Стільниця', 'Фасади', 'Фрезерування та фарбування', 'ЛОФТ меблі', 'Параметричні меблі', 'Меблі ХоРеКа', 'Інше'];
  const TIMING = ['Цього місяця', 'Протягом 3-х місяців', 'Протягом 6-ти місяців', 'Протягом року', 'Не планую нічого замовляти, просто сподобалася реклама :)'];
  const PAY = ['Готівковий розрахунок', 'Розрахунковий рахунок', 'Оплата з ПДВ'];
  const CHANNEL = ['Дзвінок на телефон', 'Viber', 'Telegram', 'WhatsApp'];
  const SALONS = (window.QUIZ_SALONS || []);
  const ICONS = window.QUIZ_ICONS || {};

  const qs = new URLSearchParams(location.search);
  const state = { type: qs.get('type') || root.dataset.type || 'kitchen', kind: qs.get('kind') || root.dataset.kind || '' };
  if (!TYPES[state.type]) state.type = 'kitchen';
  let step = 0;

  const radio = (name, opts, cls = 'opts', withShape = false, icons = null) =>
    '<div class="' + cls + '" role="radiogroup">' + opts.map((o, i) => {
      const id = name + '-' + i;
      return '<label class="opt" for="' + id + '"><input type="radio" id="' + id + '" name="' + name + '" value="' + esc(o) + '"' + (state[name] === o ? ' checked' : '') + '><span class="opt__box">' + (withShape ? shapeSvg(o) : '') + (icons && icons[i] ? icons[i] : '') + '<span>' + esc(o) + '</span></span></label>';
    }).join('') + '</div>';
  const group = (label, html) => '<div class="qgroup"><span class="label">' + label + '</span>' + html + '</div>';

  const stepsFor = t => {
    const T = TYPES[t];
    const s = [];
    s.push({ id: 'type', title: 'Що будемо розраховувати?', sub: 'Оберіть тип меблів — підлаштуємо питання саме під них.',
      html: () => radio('type', Object.keys(TYPES).map(k => TYPES[k].label), 'opts', false, Object.keys(TYPES).map(k => ICONS[TYPES[k].icon] || '')) });
    if (t === 'other') {
      s.push({ id: 'what', title: 'Що потрібно виготовити?', sub: 'Опишіть побажання — розміри, матеріали, посилання на фото, що подобаються.',
        html: () => group('Тип виробу', radio('kind', OTHER_KINDS, 'opts')) +
          '<div class="qgroup"><label class="label" for="q-wish">Ваші побажання</label><textarea class="input" id="q-wish" name="wish" rows="4" placeholder="Наприклад: ТВ-зона 3,2 м, фасади МДФ матові, підсвітка">' + esc(state.wish || '') + '</textarea></div>' });
    } else {
      s.push({ id: 'shape', title: 'Проєкт і форма ' + T.noun, sub: 'Якщо проєкту ще немає — не страшно: дизайнер підготує його після заміру.',
        html: () => group('Чи є вже готовий проєкт ' + T.noun + '?', radio('project', ['Є дизайн-проєкт', 'Дизайн-проєкту немає'], 'opts opts--wide')) +
          group('Оберіть форму ' + T.noun, radio('shape', T.shapes, 'opts', true)) });
      s.push({ id: 'spec', title: 'Розміри та комплектація', sub: 'Орієнтовні розміри достатньо — точні виміряє замірник. Поля можна пропустити.',
        html: () => '<div class="qgroup"><span class="label">Розміри, см</span><div class="dims">' + T.dims.map((dm, i) => '<div class="field"><label for="q-dim' + i + '" style="font-weight:500;font-size:.85rem">' + dm + '</label><input class="input" id="q-dim' + i + '" name="dim' + i + '" inputmode="numeric" pattern="[0-9]*" placeholder="см" value="' + esc(state['dim' + i] || '') + '"></div>').join('') + '</div></div>' +
          group(T.material.label, radio('material', T.material.opts, 'opts opts--wide')) +
          group('Тип фурнітури', radio('fittings', FITTINGS, 'opts')) });
    }
    s.push({ id: 'plan', title: 'Бюджет і терміни', sub: 'Це допоможе менеджеру одразу запропонувати оптимальні матеріали.',
      html: () => (T.budget ? group('На яку суму розраховуєте?', radio('budget', T.budget, 'opts opts--wide')) : '') +
        group('Коли плануєте покупку?', radio('timing', TIMING, 'opts opts--wide')) +
        group('Спосіб оплати', radio('payment', PAY, 'opts')) });
    s.push({ id: 'contact', title: 'Куди надіслати розрахунок?', sub: 'Менеджер зв’яжеться з вами найближчим часом у зручний спосіб.',
      html: () => summaryHtml() +
        '<div class="form__row"><div class="field"><label for="q-phone">Телефон <span class="req">*</span></label><input class="input" type="tel" id="q-phone" name="phone" required autocomplete="tel" placeholder="+38 (0__) ___-__-__" value="' + esc(state.phone || '') + '"><span class="field__err">Введіть номер телефону повністю</span></div>' +
        '<div class="field"><label for="q-name">Ім’я</label><input class="input" id="q-name" name="name" autocomplete="name" placeholder="Як до вас звертатися" value="' + esc(state.name || '') + '"></div></div>' +
        group('Зручний спосіб зв’язку', radio('channel', CHANNEL, 'seg-like opts')) +
        (SALONS.length ? group('Найближчий салон', radio('salon', SALONS, 'opts opts--wide')) : '') +
        '<p class="form__note" style="margin-top:1.25rem">Натискаючи кнопку, ви погоджуєтеся з <a href="' + (root.dataset.privacy || '#') + '">політикою конфіденційності</a>.</p>' });
    return s;
  };

  const LABELS = { type: 'Тип', kind: 'Виріб', project: 'Проєкт', shape: 'Форма', material: 'Матеріал / наповнення', fittings: 'Фурнітура', budget: 'Бюджет', timing: 'Терміни', payment: 'Оплата' };
  const summaryHtml = () => {
    const rows = Object.keys(LABELS).filter(k => k === 'type' || state[k]).map(k =>
      '<div><dt>' + LABELS[k] + '</dt><dd>' + esc(k === 'type' ? TYPES[state.type].label : state[k]) + '</dd></div>');
    const dims = (TYPES[state.type].dims || []).map((dm, i) => state['dim' + i] ? dm.replace('Довжина сторони ', '') + ' ' + state['dim' + i] : '').filter(Boolean);
    if (dims.length) rows.push('<div><dt>Розміри, см</dt><dd>' + esc(dims.join(' · ')) + '</dd></div>');
    return '<dl class="summary">' + rows.join('') + '</dl>';
  };

  // defaults (як на оригіналі — перший варіант обраний)
  const setDefaults = () => {
    const T = TYPES[state.type];
    if (T.shapes) {
      state.project = state.project || 'Дизайн-проєкту немає';
      if (!T.shapes.includes(state.shape)) state.shape = T.shapes[0];
      if (!T.material.opts.includes(state.material)) state.material = T.material.opts[T.material.opts.length - 1] === 'Ні' ? 'Так' : T.material.opts[0];
      state.fittings = state.fittings || 'Стандарт';
      if (!T.budget.includes(state.budget)) state.budget = T.budget[0];
    } else {
      state.kind = OTHER_KINDS.includes(state.kind) ? state.kind : OTHER_KINDS[0];
    }
    state.timing = state.timing || TIMING[0];
    state.payment = state.payment || PAY[0];
    state.channel = state.channel || CHANNEL[0];
    if (SALONS.length && !SALONS.includes(state.salon)) state.salon = SALONS[0];
  };

  const body = $('.quiz__body');
  const bar = $('.progress span');
  const cur = $('[data-cur]'), tot = $('[data-tot]'), ttl = $('[data-step-title]');
  const prev = $('[data-prev]'), next = $('[data-next]');
  let steps = [];

  const collect = () => {
    $$('input,textarea', body).forEach(el => {
      if (el.type === 'radio') { if (el.checked) state[el.name] = el.value; }
      else state[el.name] = el.value.trim();
    });
    if (state.type && !TYPES[state.type]) {
      const k = Object.keys(TYPES).find(k => TYPES[k].label === state.type);
      if (k) state.type = k;
    }
  };

  const render = () => {
    setDefaults();
    steps = stepsFor(state.type);
    const s = steps[step];
    body.innerHTML = '<div class="qstep is-on" data-step="' + s.id + '"><h2 tabindex="-1">' + s.title + '</h2><p>' + s.sub + '</p>' + s.html() + '</div>';
    // type radio uses labels; map checked
    if (s.id === 'type') $$('input[name="type"]', body).forEach(r => { r.checked = r.value === TYPES[state.type].label; });
    cur.textContent = step + 1; tot.textContent = steps.length;
    ttl.textContent = s.title;
    bar.style.width = ((step + 1) / steps.length * 100) + '%';
    prev.hidden = step === 0;
    const last = step === steps.length - 1;
    next.innerHTML = last ? 'Отримати розрахунок' : 'Далі <svg class="i i--arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    next.classList.toggle('btn--lg', last);
    // auto-advance on type pick
    if (s.id === 'type') $$('input[name="type"]', body).forEach(r => r.addEventListener('change', () => { collect(); setTimeout(go.bind(null, 1), 180); }));
  };

  const go = dir => {
    collect();
    if (dir > 0 && step === steps.length - 1) return submit();
    step = Math.max(0, Math.min(steps.length - 1, step + dir));
    render();
    const h = $('h2', body); h && h.focus({ preventScroll: true });
    const top = root.getBoundingClientRect().top + scrollY - 100;
    if (scrollY > top) scrollTo({ top, behavior: 'smooth' });
    window.dataLayer && window.dataLayer.push({ event: 'quiz_step', quiz_step: step + 1, quiz_type: state.type });
  };

  const submit = async () => {
    const phone = $('#q-phone', body);
    const f = phone.closest('.field');
    if (!window.SpichakPhoneOk(phone.value)) { f.classList.add('is-invalid'); phone.focus(); return; }
    next.classList.add('is-loading'); next.disabled = true;
    const T = TYPES[state.type];
    const answers = {};
    Object.keys(LABELS).forEach(k => { if (k !== 'type' && state[k]) answers[LABELS[k]] = state[k]; });
    (T.dims || []).forEach((dm, i) => { if (state['dim' + i]) answers[dm + ', см'] = state['dim' + i]; });
    if (state.wish) answers['Побажання'] = state.wish;
    if (state.salon) answers['Найближчий салон'] = state.salon;
    try {
      await window.SpichakSend({ type: 'quiz', form: 'Калькулятор: ' + T.label, phone: state.phone, name: state.name || '', channel: state.channel, answers });
      $('.quiz__top').hidden = true; $('.quiz__foot').hidden = true;
      body.innerHTML = '<div class="success is-on" tabindex="-1"><span class="success__ico"><svg class="i" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><h3>Дякуємо за заявку!</h3><p>Наш менеджер зв’яжеться з вами найближчим часом' + (state.channel && state.channel !== 'Дзвінок на телефон' ? ' у ' + esc(state.channel) : '') + ' і надішле розрахунок.</p><a class="btn btn--ghost" href="' + (root.dataset.home || '/') + '">На головну</a></div>';
      $('.success', body).focus({ preventScroll: true });
      root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (e) {
      next.classList.remove('is-loading'); next.disabled = false;
      const err = document.createElement('p');
      err.className = 'form__status is-error'; err.style.marginTop = '1rem';
      err.innerHTML = 'Не вдалося відправити заявку. Зателефонуйте нам: <a href="tel:+380934046748"><b>(093) 404-67-48</b></a>';
      body.appendChild(err);
    }
  };

  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  body.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'radio') { e.preventDefault(); go(1); } });
  // Якщо тип задано сторінкою — починаємо одразу з 2-го кроку (менше кліків)
  if (root.dataset.type || qs.get('type')) step = 1;
  render();
})();
