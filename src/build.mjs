// Генератор статичного сайту Spichak. Запуск: node src/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, ADVANTAGES, STEPS, GROUPS, CATEGORIES, PRICES, STAIRS_ARTICLE, HOME_INTRO } from './data/site.mjs';
import { ICONS, icon, SPRITE } from './icons.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const IMG = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/images.json'), 'utf8'));
const BLOG = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/blog.json'), 'utf8'));
const PRIVACY = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/privacy.json'), 'utf8'));
const VIDEO_POSTER = [1, 2, 3, 0, 4, 5, 6, 7, 8]; // відповідність відео → постер з оригіналу
const ASSET_V = Date.now().toString(36);

// Видаляємо дублікати кадрів у галереї кухонь (18 і 19 однакові)
IMG.kuhni = IMG.kuhni.filter((_, i) => i !== 19);

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const catBySlug = Object.fromEntries(CATEGORIES.map(c => [c.slug, c]));
const telHref = t => 'tel:' + t;

/* ---------------- Paths ---------------- */
let DEPTH = 0;
const u = p => {
  const pre = DEPTH ? '../'.repeat(DEPTH) : './';
  if (!p) return pre;
  return pre + p;
};
const catUrl = slug => `ua/${slug}/`;
const canon = p => SITE.origin + (p ? '/' + p.replace(/\/$/, '') : '/');

/* ---------------- Images ---------------- */
const smW = it => { const r = Math.min(1, 720 / it.w, 960 / it.h); return Math.round(it.w * r); };
const smH = it => { const r = Math.min(1, 720 / it.w, 960 / it.h); return Math.round(it.h * r); };
function img(key, i, { alt = '', cls = '', eager = false, sizes = '(max-width: 640px) 100vw, 50vw', large = false } = {}) {
  const it = IMG[key]?.[i];
  if (!it) throw new Error('No image ' + key + ':' + i);
  const sm = u('assets/img/' + it.sm), lg = u('assets/img/' + it.lg);
  const srcset = it.sm === it.lg ? '' : ` srcset="${sm} ${smW(it)}w, ${lg} ${it.w}w" sizes="${sizes}"`;
  return `<img src="${large ? lg : sm}"${srcset} width="${large ? it.w : smW(it)}" height="${large ? it.h : smH(it)}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}
const imgUrl = (key, i, size = 'lg') => u('assets/img/' + IMG[key][i][size]);
const absImg = (key, i) => SITE.origin + '/assets/img/' + IMG[key][i].lg;

/* ---------------- Shared fragments ---------------- */
const btnArrow = icon('arrow', 'i i--arrow');
const FACTS = [['ruler', 'Замір за 1 годину'], ['factory', 'Власне виробництво'], ['shield', '2 роки гарантії']];

function header(active) {
  const groups = GROUPS.map(g => `
        <div class="mega__col">
          <h3>${g.title}</h3>
          <ul>${CATEGORIES.filter(c => c.group === g.id).map(c => `<li><a href="${u(catUrl(c.slug))}">${c.nav}</a></li>`).join('')}</ul>
        </div>`).join('');
  const nav = [
    ['ua/portfolio/', 'Портфоліо', 'portfolio'],
    ['#how', 'Як ми працюємо', 'how'],
    ['ua/blog/', 'Блог', 'blog'],
    ['ua/contacts/', 'Контакти', 'contacts'],
  ];
  const isCat = CATEGORIES.some(c => c.slug === active);
  return `
<a class="skip" href="#main">Перейти до змісту</a>
<div class="announce" role="region" aria-label="Оголошення">
  <div class="container"><span>${SITE.showroomNews.text}:</span> <a href="${SITE.showroomNews.map}" target="_blank" rel="noopener">${SITE.showroomNews.address}</a></div>
</div>
<header class="header">
  <div class="container header__in">
    <a class="logo" href="${u('')}" aria-label="Spichak — на головну"><img src="${u('assets/img/logo.svg')}" alt="Spichak" width="234" height="27"></a>
    <nav class="nav" aria-label="Головне меню">
      <button class="nav__link" type="button" data-mega-btn aria-expanded="false" aria-controls="mega"${isCat ? ' aria-current="page"' : ''}>Каталог ${icon('chev')}</button>
      ${nav.map(([href, label, id]) => `<a class="nav__link" href="${href.startsWith('#') ? u('') + href : u(href)}"${active === id ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
    </nav>
    <div class="header__actions">
      <div class="header__phone"><a href="${telHref(SITE.mainPhone.tel)}">${SITE.mainPhone.label}</a><span>${SITE.hours}</span></div>
      <a class="btn btn--sm" href="${u('ua/form/')}">Розрахувати вартість</a>
      <button class="burger" type="button" data-burger aria-expanded="false" aria-controls="drawer" aria-label="Відкрити меню"><span></span></button>
    </div>
  </div>
  <div class="mega" id="mega">
    <div class="container mega__in">
      ${groups}
      <a class="mega__promo" href="${u('ua/form/')}">
        ${img('home', 2, { alt: '', sizes: '320px' })}
        <div><p>Розрахуйте вартість ваших меблів за 5 кроків</p><span class="btn btn--sm">Розрахувати ${btnArrow}</span></div>
      </a>
    </div>
  </div>
</header>
<div class="drawer" id="drawer" aria-hidden="true">
  <div class="drawer__bg" data-drawer-close></div>
  <div class="drawer__panel" role="dialog" aria-modal="true" aria-label="Меню">
    <div class="drawer__top">
      <img src="${u('assets/img/logo.svg')}" alt="Spichak" width="150" height="17">
      <button class="drawer__close" type="button" data-drawer-close aria-label="Закрити меню">${icon('close')}</button>
    </div>
    <div class="drawer__body">
      <div class="drawer__group drawer__main"><ul>
        <li><a href="${u('')}">Головна ${icon('arrow')}</a></li>
        <li><a href="${u('ua/portfolio/')}">Портфоліо ${icon('arrow')}</a></li>
        <li><a href="${u('ua/blog/')}">Блог ${icon('arrow')}</a></li>
        <li><a href="${u('ua/contacts/')}">Контакти ${icon('arrow')}</a></li>
      </ul></div>
      ${GROUPS.map(g => `<div class="drawer__group"><h3>${g.title}</h3><ul>${CATEGORIES.filter(c => c.group === g.id).map(c => `<li><a href="${u(catUrl(c.slug))}">${c.nav} ${icon('arrow')}</a></li>`).join('')}</ul></div>`).join('')}
      <div class="drawer__contacts">
        <a class="btn" href="${u('ua/form/')}">Розрахувати вартість</a>
        <a class="btn btn--ghost-light" href="${telHref(SITE.mainPhone.tel)}">${icon('phone')} ${SITE.mainPhone.label}</a>
        <a class="btn btn--ghost-light" href="${SITE.telegram}" target="_blank" rel="noopener">${icon('telegram')} Написати в Telegram</a>
      </div>
    </div>
  </div>
</div>`;
}

function footer() {
  return `
<footer class="footer">
  <div class="container">
    <div class="footer__top">
      <div class="footer__brand">
        <a href="${u('')}" aria-label="Spichak — на головну"><img src="${u('assets/img/logo.svg')}" alt="Spichak" width="190" height="22" loading="lazy"></a>
        <p>Меблева фабрика Spichak — корпусні меблі на замовлення від українського виробника. Власне виробництво, 2 роки гарантії.</p>
        <div class="socials">${SITE.socials.map(s => `<a href="${s.url}" target="_blank" rel="noopener" aria-label="${s.label}">${icon(s.id, 'i i--fill')}</a>`).join('')}</div>
      </div>
      <div>
        <h3>Меблі для дому</h3>
        <ul>${CATEGORIES.filter(c => c.group === 'home').map(c => `<li><a href="${u(catUrl(c.slug))}">${c.nav}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h3>Ще в каталозі</h3>
        <ul>${CATEGORIES.filter(c => c.group !== 'home').map(c => `<li><a href="${u(catUrl(c.slug))}">${c.short}</a></li>`).join('')}</ul>
      </div>
      <div class="footer__contacts">
        <h3>Контакти</h3>
        <ul>
          <li><a class="big" href="${telHref(SITE.mainPhone.tel)}">${SITE.mainPhone.label}</a></li>
          <li><a href="${telHref(SITE.landline.tel)}">${SITE.landline.label}</a></li>
          <li><a href="mailto:${SITE.email}">${SITE.email}</a></li>
          <li><a href="${SITE.telegram}" target="_blank" rel="noopener">Telegram</a></li>
          <li style="color:var(--on-dark-muted);font-size:.92rem;margin-top:.4rem">${SITE.hours}<br>${SITE.hoursWeekend}</li>
          <li><a href="${u('ua/contacts/')}">Адреси офісів →</a></li>
        </ul>
      </div>
    </div>
    <div class="footer__bottom">
      <span>© ${new Date().getFullYear()} Spichak — меблева фабрика. Всі права захищені.</span>
      <span><a href="${u('ua/privacy/')}">Політика конфіденційності</a> · <a href="${u('ua/blog/')}">Блог</a></span>
    </div>
  </div>
  <div class="container footer__wordmark" aria-hidden="true"><img src="${u('assets/img/logo.svg')}" alt="" width="234" height="27" loading="lazy"></div>
</footer>
<nav class="mbar" aria-label="Швидкі дії">
  <a href="${telHref(SITE.mainPhone.tel)}">${icon('phone')} Дзвінок</a>
  <a href="${SITE.telegram}" target="_blank" rel="noopener">${icon('telegram')} Telegram</a>
  <a class="is-primary" href="${u('ua/form/')}">${icon('calc')} Розрахунок</a>
</nav>`;
}

const privacyNote = () => `<p class="form__note">Натискаючи кнопку, ви погоджуєтеся з <a href="${u('ua/privacy/')}">політикою конфіденційності</a>.</p>`;
const hp = `<input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;opacity:0">`;
const successBlock = (title = 'Дякуємо за заявку!', text = 'Наш менеджер зв’яжеться з вами найближчим часом.') => `
  <div class="success" role="status"><span class="success__ico">${icon('check')}</span><h3>${title}</h3><p>${text}</p></div>`;

let fid = 0;
function leadForm({ form = 'Консультація', btn = 'Отримати консультацію', email = false, message = false, ctx = '' } = {}) {
  fid++;
  return `
  <form class="form" data-lead="lead" data-form="${esc(form)}">
    ${hp}<input type="hidden" name="context" value="${esc(ctx)}">
    <div class="form__row">
      <div class="field"><label for="n${fid}">Ім’я</label><input class="input" id="n${fid}" name="name" autocomplete="name" placeholder="Як до вас звертатися"></div>
      <div class="field"><label for="p${fid}">Телефон <span class="req">*</span></label><input class="input" type="tel" id="p${fid}" name="phone" required autocomplete="tel" placeholder="+38 (0__) ___-__-__"><span class="field__err">Введіть номер телефону повністю</span></div>
    </div>
    ${email ? `<div class="field"><label for="e${fid}">Email</label><input class="input" type="email" id="e${fid}" name="email" autocomplete="email" placeholder="example@gmail.com"></div>` : ''}
    ${message ? `<div class="field"><label for="m${fid}">Що потрібно виготовити?</label><textarea class="input" id="m${fid}" name="message" rows="3" placeholder="Коротко опишіть задачу — розміри, матеріали, побажання"></textarea></div>` : ''}
    <div class="field"><span class="label">Як з вами зв’язатися?</span><div class="seg">${['Дзвінок', 'Viber', 'Telegram', 'WhatsApp'].map((c, i) => `<label><input type="radio" name="channel" value="${c}"${i === 0 ? ' checked' : ''}><span>${c}</span></label>`).join('')}</div></div>
    <div class="form__status" role="alert"></div>
    <button class="btn btn--lg btn--block" type="submit">${btn} ${btnArrow}</button>
    ${privacyNote()}
  </form>
  ${successBlock()}`;
}

function modals() {
  return `
<div class="modal" id="m-lead" aria-hidden="true">
  <div class="modal__bg" data-close></div>
  <div class="modal__box" role="dialog" aria-modal="true" aria-labelledby="m-lead-t">
    <button class="modal__x" type="button" data-close aria-label="Закрити">${icon('close')}</button>
    <span class="modal__ctx hide-on-success" data-ctx-out hidden></span>
    <h2 id="m-lead-t" data-title-out class="hide-on-success">Безкоштовна консультація</h2>
    <p class="sub hide-on-success">Залиште номер — менеджер передзвонить, відповість на питання та запише на замір.</p>
    ${leadForm({ form: 'Зворотний дзвінок (модальне вікно)', btn: 'Чекаю дзвінка' })}
  </div>
</div>
<div class="modal" id="m-review" aria-hidden="true">
  <div class="modal__bg" data-close></div>
  <div class="modal__box" role="dialog" aria-modal="true" aria-labelledby="m-review-t">
    <button class="modal__x" type="button" data-close aria-label="Закрити">${icon('close')}</button>
    <h2 id="m-review-t" class="hide-on-success">Написати відгук</h2>
    <p class="sub hide-on-success">Напишіть ваш відгук, і ми розмістимо його на нашому сайті.</p>
    <form class="form" data-lead="review" data-form="Відгук">
      ${hp}
      <div class="field"><label for="rv-n">Ім’я <span class="req">*</span></label><input class="input" id="rv-n" name="name" required autocomplete="name" placeholder="Ваше ім’я"><span class="field__err">Вкажіть ім’я</span></div>
      <div class="field"><label for="rv-t">Ваш відгук <span class="req">*</span></label><textarea class="input" id="rv-t" name="message" required rows="4" placeholder="Що сподобалося, що варто покращити"></textarea><span class="field__err">Напишіть відгук</span></div>
      <div class="form__status" role="alert"></div>
      <button class="btn btn--lg btn--block" type="submit">Відправити відгук</button>
      ${privacyNote()}
    </form>
    ${successBlock('Дякуємо за відгук!', 'Ми цінуємо вашу думку і завжди прагнемо стати кращими для вас.')}
  </div>
</div>
<div class="modal modal--video" id="m-video" aria-hidden="true">
  <div class="modal__bg" data-close></div>
  <div class="modal__box" role="dialog" aria-modal="true" aria-label="Відеовідгук">
    <button class="modal__x" type="button" data-close aria-label="Закрити відео">${icon('close')}</button>
    <div class="modal__frame" style="width:100%;height:100%"></div>
  </div>
</div>
<div class="lb" id="lb" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Перегляд фото">
  <div class="lb__top"><span class="lb__count"></span><button class="lb__btn lb__close" type="button" aria-label="Закрити">${icon('close')}</button></div>
  <div class="lb__stage">
    <img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">
    <button class="lb__btn lb__prev" type="button" aria-label="Попереднє фото">${icon('chevl')}</button>
    <button class="lb__btn lb__next" type="button" aria-label="Наступне фото">${icon('chevr')}</button>
  </div>
  <div class="lb__bar"><span>Хочете так само?</span><button class="btn btn--sm" type="button" data-modal="m-lead" data-lb-cta data-title="Хочу такі меблі">Прорахувати схожий проєкт</button></div>
</div>`;
}

function layout({ title, desc, path: p = '', active = '', body, schema = [], og = null, scripts = '', noindex = false }) {
  const canonical = canon(p);
  const ogImg = og || absImg('home', 6);
  const ld = [{
    '@context': 'https://schema.org', '@type': 'FurnitureStore', name: 'Spichak — меблева фабрика', url: SITE.origin + '/',
    logo: SITE.origin + '/assets/img/logo.svg', image: absImg('home', 6), email: SITE.email, telephone: SITE.mainPhone.tel,
    priceRange: '₴₴', sameAs: SITE.socials.map(s => s.url),
    address: SITE.offices.map(o => ({ '@type': 'PostalAddress', streetAddress: o.address.replace(/^Київ, /, ''), addressLocality: 'Київ', addressCountry: 'UA' })),
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '10:00', closes: '19:00' }],
  }, ...schema];
  return `<!DOCTYPE html>
<html lang="uk" data-root="${u('')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta name="theme-color" content="#1A1A1A">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Меблева фабрика Spichak">
<meta property="og:locale" content="uk_UA">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ogImg}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${u('assets/img/favicon.svg')}" type="image/svg+xml">
<link rel="icon" href="${u('assets/img/favicon-48x48.png')}" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="${u('assets/img/apple-touch-icon.png')}">
<link rel="preload" href="${u('assets/fonts/manrope-cyrillic-wght-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${u('assets/fonts/onest-cyrillic-wght-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${u('assets/css/main.css')}?v=${ASSET_V}">
<script type="application/ld+json">${JSON.stringify(ld.length === 1 ? ld[0] : ld)}</script>
</head>
<body>
${SPRITE}
${header(active)}
<main id="main">
${body}
</main>
${footer()}
${modals()}
<script src="${u('assets/js/config.js')}?v=${ASSET_V}"></script>
<script src="${u('assets/js/main.js')}?v=${ASSET_V}" defer></script>
${scripts}
</body>
</html>`;
}

/* ---------------- Section builders ---------------- */
const secHead = ({ eyebrow, title, text = '', side = '', cls = '' }) => `
  <div class="sec-head ${side ? 'sec-head--split' : ''} ${cls} reveal">
    <div style="display:grid;gap:1.1rem">${eyebrow ? `<span class="eyebrow">${eyebrow}</span>` : ''}<h2>${title}</h2>${text ? `<p>${text}</p>` : ''}</div>
    ${side}
  </div>`;

const advantages = (dark = false) => `
  <div class="adv">${ADVANTAGES.map((a, i) => `
    <div class="adv__item reveal" data-d="${i}"><span class="adv__icon">${icon(a.icon)}</span><h3>${a.title}</h3><p>${a.text}</p></div>`).join('')}
  </div>`;

const steps = () => `
<section class="section dark" id="how" aria-labelledby="how-t">
  <div class="container">
    ${secHead({ eyebrow: 'Як ми працюємо', title: '<span id="how-t">Від заявки до монтажу за 5 зрозумілих кроків</span>', text: 'Ви завжди знаєте, що відбувається з вашим замовленням і хто за нього відповідає.' })}
    <ol class="steps">${STEPS.map((s, i) => `
      <li class="step reveal" data-d="${i}"><div class="step__num"><b>0${i + 1}</b></div><h3>${s.title}</h3><p>${s.text}</p></li>`).join('')}
    </ol>
    <div class="reveal" style="display:flex;gap:.75rem;flex-wrap:wrap;margin-top:3.5rem">
      <a class="btn btn--lg" href="${u('ua/form/')}">Почати з розрахунку ${btnArrow}</a>
      <button class="btn btn--lg btn--ghost" type="button" data-modal="m-lead" data-ctx="Блок «Як ми працюємо»">Замовити замір</button>
    </div>
  </div>
</section>`;

const videos = () => `
<section class="section" aria-labelledby="rev-t">
  <div class="container">
    ${secHead({ eyebrow: 'Відгуки клієнтів', title: '<span id="rev-t">Говорять ті, хто вже живе з нашими меблями</span>', side: `<button class="btn btn--ghost" type="button" data-modal="m-review">${icon('pen')} Написати відгук</button>` })}
    <div class="videos" id="videos">${SITE.videos.map((v, i) => `
      <button class="video reveal${i >= 3 ? ' video--more' : ''}" data-d="${i % 3}" type="button" data-modal="m-video" data-video="${v}" aria-label="Дивитися відеовідгук ${i + 1}">
        ${img('video', VIDEO_POSTER[i], { alt: '', sizes: '(max-width: 640px) 100vw, 33vw' })}
        <span class="video__play">${icon('play', 'i i--fill')}</span>
        <span class="video__label">Відеовідгук · ${String(i + 1).padStart(2, '0')}</span>
      </button>`).join('')}
    </div>
    <div style="display:flex;justify-content:center;margin-top:1.75rem"><button class="btn btn--ghost" type="button" data-videos-more="videos">Показати всі ${SITE.videos.length} відгуків</button></div>
  </div>
</section>`;

function leadSection({ title = 'Замовте прорахунок ваших меблів прямо зараз', text = 'Залиште заявку — менеджер проконсультує, підкаже матеріали та запише на замір у зручний для вас час.', form = 'Консультація', ctx = '' } = {}) {
  return `
<section class="section" id="lead" aria-labelledby="lead-t">
  <div class="container">
    <div class="lead reveal">
      <div class="lead__info">
        <span class="eyebrow">Консультація</span>
        <h2 id="lead-t">${title}</h2>
        <p>${text}</p>
        <ul class="lead__list">
          ${['Замір за 1 годину — фахівець зробить усі необхідні виміри', 'Дизайн-проєкт і вартість — до підписання договору', 'Власне виробництво та 2 роки гарантії'].map(t => `<li>${icon('check')}<span>${t}</span></li>`).join('')}
        </ul>
        <div class="lead__alt"><span>Або зв’яжіться напряму:</span><a href="${telHref(SITE.mainPhone.tel)}">${icon('phone')} ${SITE.mainPhone.label}</a><a href="${SITE.telegram}" target="_blank" rel="noopener">${icon('telegram')} Telegram</a></div>
      </div>
      <div class="lead__form">
        <h3 class="hide-on-success">Отримати консультацію</h3>
        <p class="hide-on-success">Передзвонимо найближчим часом у робочі години (${SITE.hours}).</p>
        ${leadForm({ form, email: true, ctx })}
      </div>
    </div>
  </div>
</section>`;
}

const tile = (c, size = 's', dSeq = 0, desc = '', extra = '') => `
  <a class="tile tile--${size}${extra} reveal" data-d="${dSeq % 4}" href="${u(catUrl(c.slug))}">
    ${img(c.cover.key, c.cover.i, { alt: c.nav + ' на замовлення — Spichak', sizes: size === 'xl' ? '(max-width: 960px) 100vw, 50vw' : '(max-width: 640px) 50vw, 25vw' })}
    <div class="tile__body"><div><h3>${c.nav}</h3>${desc ? `<p>${desc}</p>` : ''}</div><span class="tile__go">${icon('arrowUR')}</span></div>
  </a>`;

function related(current) {
  const pool = CATEGORIES.filter(c => c.slug !== current.slug);
  const same = pool.filter(c => c.group === current.group);
  const rest = pool.filter(c => c.group !== current.group);
  const pick = [...same, ...rest].slice(0, 4);
  return `
<section class="section section--tight" aria-labelledby="rel-t">
  <div class="container">
    ${secHead({ eyebrow: 'Каталог', title: '<span id="rel-t">Також виготовляємо</span>', side: `<a class="link" href="${u('')}#catalog">Весь каталог ${icon('arrow')}</a>` })}
    <div class="related">${pick.map((c, i) => tile(c, 's', i)).join('')}</div>
  </div>
</section>`;
}

const crumbs = items => `
  <nav aria-label="Хлібні крихти"><ol class="crumbs">${items.map((it, i) => i === items.length - 1
    ? `<li><span aria-current="page">${it[0]}</span></li>` : `<li><a href="${u(it[1])}">${it[0]}</a></li>`).join('')}</ol></nav>`;
const crumbsLd = items => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: canon(it[1]) })),
});

function masonry(entries, { group, page = 12, filters = null, id = 'g' } = {}) {
  const items = entries.map((e, n) => {
    const it = IMG[e.key][e.i];
    return `<a class="masonry__item zoom" href="${u('assets/img/' + it.lg)}" data-lb="${group}" data-ctx="${esc(e.ctx)}" data-tags="${e.tags || ''}"${n >= page ? ' hidden' : ''}>${img(e.key, e.i, { alt: e.alt, sizes: '(max-width: 640px) 50vw, 25vw' })}<span class="zoom__ico">${icon('zoom')}</span></a>`;
  }).join('');
  return `
  ${filters ? `<div class="filters" role="group" aria-label="Фільтр робіт">${filters.map((f, i) => `<button class="chip" type="button" data-filter="${f.id}" aria-pressed="${i === 0}">${f.label}${f.count ? ` <sup>${f.count}</sup>` : ''}</button>`).join('')}</div>` : ''}
  <div class="masonry" data-gallery id="${id}" data-page="${page}">${items}</div>
  <div class="gallery-more" data-more${entries.length <= page ? ' hidden' : ''}><button class="btn btn--ghost" type="button">Показати ще <span data-left></span></button></div>`;
}

/* ---------------- Pages ---------------- */
const pages = [];
const addPage = (p, html) => pages.push([p, html]);

/* HOME */
function home() {
  DEPTH = 0;
  const T = (slug, size, d, desc, extra = '') => tile(catBySlug[slug], size, d, desc, extra);
  const body = `
<section class="hero dark" aria-labelledby="hero-t">
  <div class="blueprint" aria-hidden="true"></div>
  <div class="container hero__grid">
    <div>
      <span class="eyebrow reveal">Меблева фабрика · Київ</span>
      <h1 id="hero-t" class="reveal" data-d="1">Якісні корпусні меблі <em>на&nbsp;замовлення</em> для вашого дому</h1>
      <p class="hero__lead reveal" data-d="2">Кухні, шафи-купе, гардеробні та інші меблі за індивідуальним проєктом — від бюджетних до елітних моделей. Українське виробництво.</p>
      <div class="hero__pick reveal" data-d="3">
        <div class="hero__pick-label"><b>Що бажаєте замовити?</b><span>Розрахунок за 5 кроків</span></div>
        <div class="pick">
          ${[['kitchen', 'Кухню', 'ua/form/'], ['wardrobe', 'Шафу-купе', 'ua/form-shkaf/'], ['dressing', 'Гардеробну', 'ua/form-garderob/'], ['kids', 'Дитячу', 'ua/form-kids/'], ['other', 'Інші меблі', 'ua/rasschitat-druguyu-mebel/']]
            .map(([ic, l, href]) => `<a href="${u(href)}">${icon(ic)} ${l}</a>`).join('')}
        </div>
      </div>
      <div class="hero__cta reveal" data-d="4">
        <a class="btn btn--lg" href="${u('ua/form/')}">Розрахувати вартість ${btnArrow}</a>
        <button class="btn btn--lg btn--ghost" type="button" data-modal="m-lead" data-ctx="Головний екран">Безкоштовна консультація</button>
      </div>
      <ul class="hero__facts reveal" data-d="4">${FACTS.map(([i, t]) => `<li>${icon(i)}${t}</li>`).join('')}</ul>
    </div>
    <div class="hero__visual reveal" data-d="2" aria-hidden="true">
      <div class="hero__img hero__img--a">${img('home', 6, { alt: 'Кухня з дерев’яними фасадами від Spichak', eager: true, sizes: '(max-width: 1180px) 90vw, 45vw', large: false })}</div>
      <div class="hero__img hero__img--c">${img('home', 2, { alt: '', sizes: '20vw' })}</div>
      <div class="hero__img hero__img--b">${img('home', 13, { alt: '', sizes: '(max-width: 640px) 50vw, 25vw' })}</div>
      <div class="hero__badge"><b>2</b><span>роки гарантії на всі меблі та комплектуючі</span></div>
    </div>
  </div>
</section>

<section class="section--tight white" aria-label="Наші переваги">
  <div class="container">${advantages()}</div>
</section>

<section class="section" id="catalog" aria-labelledby="cat-t">
  <div class="container">
    ${secHead({ eyebrow: 'Каталог', title: '<span id="cat-t">Що ми виготовляємо</span>', text: 'Повний цикл виробництва корпусних меблів: від кухні та гардеробної до сходів, фасадів і меблів для ресторанів.' })}
    <div class="bento">
      ${T('kuhni', 'xl', 0, 'Прямі, кутові, П-подібні та з островом — від маленьких до великих')}
      ${T('shkafy', 's', 1)}${T('garderobnie', 's', 2)}${T('detskie', 's', 1)}${T('gostinaya', 's', 2)}
      ${T('dveri', 'm', 0)}${T('shody', 'm', 1)}${T('stoleshnitsi', 'm', 2, '', ' tile--wide-m')}
      ${T('fasad', 's', 0)}${T('frezerovka-i-pokraska', 's', 1)}${T('mezhkomnatnyie-dveri-mdf', 's', 2)}${T('loft-mebel-i-metallokonstrukczii', 's', 3)}
      ${T('parametricheskaya-mebel-i-paneli', 'm', 0)}${T('mebel-horeca', 'm', 1)}
      <a class="tile tile--m tile--cta reveal" data-d="2" href="${u('ua/rasschitat-druguyu-mebel/')}">
        <div><h3>Не знайшли потрібне?</h3><p>Виготовимо меблі за вашим ескізом або фото</p></div>
        <div class="tile__body" style="padding:0"><span style="font-weight:600">Розрахувати інші меблі</span><span class="tile__go">${icon('arrowUR')}</span></div>
      </a>
    </div>
  </div>
</section>

<section class="section white" aria-labelledby="works-t" style="overflow:hidden">
  <div class="container">
    ${secHead({ eyebrow: 'Наші роботи', title: '<span id="works-t">Реальні проєкти, виготовлені на нашому виробництві</span>', side: `<div style="display:flex;gap:1rem;align-items:center;flex-wrap:wrap"><div class="rail-nav" data-rail-nav="rail-home"><button type="button" data-dir="prev" aria-label="Гортати назад">${icon('chevl')}</button><button type="button" data-dir="next" aria-label="Гортати вперед">${icon('chevr')}</button></div><a class="link" href="${u('ua/portfolio/')}">Усе портфоліо ${icon('arrow')}</a></div>` })}
    <div class="rail" id="rail-home">${IMG.home.map((it, i) => `
      <a class="rail__item zoom" href="${u('assets/img/' + it.lg)}" data-lb="home" data-ctx="Головна: наші роботи">${img('home', i, { alt: 'Меблі на замовлення Spichak — реалізований проєкт ' + (i + 1), sizes: '(max-width: 640px) 70vw, 26vw' })}<span class="zoom__ico">${icon('zoom')}</span></a>`).join('')}
    </div>
  </div>
</section>

${steps()}

<section class="section" aria-labelledby="hook-t">
  <div class="container hook">
    <div class="hook__visual reveal" aria-hidden="true">
      <div class="ph ph--1">${img('home', 9, { alt: '', sizes: '(max-width: 960px) 70vw, 35vw' })}<span class="hook__tag">Ваше фото</span></div>
      <div class="ph ph--2">${img('home', 14, { alt: '', sizes: '(max-width: 960px) 50vw, 25vw' })}<span class="hook__tag" style="background:var(--red);color:#fff">Проєкт Spichak</span></div>
    </div>
    <div class="reveal" data-d="1">
      <span class="eyebrow">Замовлення будь-якої складності</span>
      <h2 id="hook-t">Побачили меблі мрії на фото? Покажіть їх нам</h2>
      <p>Просто знайдіть фотографію меблів, які вам дуже подобаються, і надішліть нам. Ми прагнемо втілити всі ваші задуми у життя — з урахуванням розмірів вашого приміщення.</p>
      <div class="hook__btns">
        <a class="btn btn--lg" href="${SITE.telegram}" target="_blank" rel="noopener">${icon('telegram')} Надіслати фото в Telegram</a>
        <button class="btn btn--lg btn--ghost" type="button" data-modal="m-lead" data-ctx="Блок «Покажіть фото»">Замовити консультацію</button>
      </div>
    </div>
  </div>
</section>

${videos()}

<section class="section white" aria-labelledby="about-t">
  <div class="container intro">
    <div class="reveal">
      <span class="eyebrow">Про фабрику</span>
      <h2 id="about-t" class="sr-only">Про меблеву фабрику Spichak</h2>
      <p class="intro__quote" style="margin-top:1.25rem">Люди не хочуть купувати стандартні магазинні варіанти — вони хочуть <mark>ексклюзивну обстановку</mark> своїх квартир і будинків.</p>
    </div>
    <div class="intro__text reveal" data-d="1">
      <p>${HOME_INTRO}</p>
      <p>Ми контролюємо процес і гарантуємо якість на всіх етапах виробництва, а на всі меблі та комплектуючі даємо 2 роки гарантії.</p>
      <div class="btns"><a class="btn" href="${u('ua/contacts/')}">Приїхати в шоу-рум ${btnArrow}</a><a class="btn btn--ghost" href="${u('ua/portfolio/')}">Дивитися роботи</a></div>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="blog-t">
  <div class="container">
    ${secHead({ eyebrow: 'Блог', title: '<span id="blog-t">Корисне перед замовленням</span>', side: `<a class="link" href="${u('ua/blog/')}">Усі статті ${icon('arrow')}</a>` })}
    <div class="posts">${BLOG.slice(0, 3).map((b, i) => postCard(b, i)).join('')}</div>
  </div>
</section>

${leadSection({ form: 'Консультація — головна' })}
${contactsStrip()}`;
  addPage('', layout({
    title: 'Меблі на замовлення від українського виробника — меблева фабрика Spichak',
    desc: 'Корпусні меблі на замовлення в Києві: кухні, шафи-купе, гардеробні, дитячі. Власне виробництво, замір за 1 годину, індивідуальний дизайн, 2 роки гарантії. ☎ (093) 404-67-48.',
    path: '', body,
  }));
}

function postCard(b, i, feature = false) {
  const idx = BLOG.indexOf(b);
  return `
  <a class="post${feature ? ' post--feature' : ''} reveal" data-d="${i % 3}" href="${u('ua/' + b.slug + '/')}">
    <div class="post__img">${img('blog', idx, { alt: b.alt || b.title, sizes: feature ? '(max-width: 960px) 100vw, 55vw' : '(max-width: 640px) 100vw, 33vw' })}</div>
    <div style="display:grid;gap:.6rem">
      <span class="post__meta">Стаття · ${Math.max(2, Math.round(b.body.reduce((n, x) => n + (x.x || (x.items || []).join(' ')).split(/\s+/).length, 0) / 180))} хв</span>
      <h3>${esc(b.title)}</h3>
      <p>${esc(b.excerpt)}</p>
    </div>
  </a>`;
}

function contactsStrip() {
  return `
<section class="section--tight" aria-label="Наші офіси" style="padding-top:0">
  <div class="container">
    <div class="offices">${SITE.offices.map((o, i) => officeCard(o, i)).join('')}</div>
  </div>
</section>`;
}

function officeCard(o, i, withMap = false) {
  return `
  <article class="office reveal" data-d="${i}">
    <div class="office__head"><h3>${o.title}</h3><span class="office__tag">${o.short}</span></div>
    <div class="office__addr">${icon('pin')}<div>${o.address}${o.metro ? `<small>${o.metro}</small>` : ''}</div></div>
    <ul class="phones">${o.phones.map(p => `<li><a href="${telHref(p.tel)}"><small>${p.op}</small><b>${p.label}</b></a></li>`).join('')}</ul>
    <div class="office__hours">${icon('clock')}<span>${SITE.hours}<br>${SITE.hoursWeekend}</span></div>
    ${withMap ? `<div class="map"><div class="map__grid"></div><svg class="map__pin" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg><button class="btn btn--white map__btn" type="button" data-map="${o.embed}" data-title="${esc(o.title)}" style="margin-top:6rem;box-shadow:var(--shadow-1)">Показати карту</button></div>` : ''}
    <div class="office__btns">
      <a class="btn btn--sm" href="${o.map}" target="_blank" rel="noopener">${icon('route')} Прокласти маршрут</a>
      <a class="btn btn--sm btn--ghost" href="${SITE.telegram}" target="_blank" rel="noopener">${icon('telegram')} Telegram</a>
    </div>
  </article>`;
}

/* CATEGORY */
function category(c) {
  DEPTH = 2;
  const p = catUrl(c.slug);
  const crumbItems = [['Головна', ''], ['Каталог', '#catalog'], [c.nav, p]];
  const crumbHtml = crumbs([['Головна', ''], [c.nav, p]]);
  const calcHref = { kitchen: 'ua/form/', wardrobe: 'ua/form-shkaf/', dressing: 'ua/form-garderob/', kids: 'ua/form-kids/' }[c.calc] || `ua/rasschitat-druguyu-mebel/?kind=${encodeURIComponent(otherKind(c))}`;
  const ctx = c.nav;
  let galleryHtml = '';
  let galleryCount = 0;
  if (c.gallery) {
    let entries = IMG[c.gallery].map((_, i) => ({ key: c.gallery, i, alt: `${c.nav} на замовлення — робота Spichak №${i + 1}`, ctx: c.nav }));
    let filters = null;
    if (c.styles) {
      entries = entries.map(e => ({ ...e, tags: 'all' }));
      c.styles.forEach(s => {
        (IMG['kuhni-' + s.id] || []).forEach((_, i) => entries.push({ key: 'kuhni-' + s.id, i, tags: s.id, alt: `${s.label} кухні на замовлення — Spichak`, ctx: 'Кухні: ' + s.label }));
      });
      const styled = c.styles.filter(s => (IMG['kuhni-' + s.id] || []).length);
      filters = [{ id: 'all', label: 'Усі кухні' }, ...styled.map(s => ({ id: s.id, label: s.label, count: IMG['kuhni-' + s.id].length }))];
      // в «Усі» показуємо основні роботи + стильові
      entries = entries.map(e => ({ ...e, tags: e.tags === 'all' ? 'main' : e.tags }));
    }
    galleryCount = entries.length;
    galleryHtml = `
<section class="section white" id="works" aria-labelledby="works-t">
  <div class="container">
    ${secHead({ eyebrow: 'Портфоліо', title: `<span id="works-t">Наші роботи: ${c.short.toLowerCase()}</span>`, text: c.styles ? 'Оберіть стиль, щоб побачити схожі проєкти. Натисніть на фото, щоб переглянути його у повному розмірі.' : 'Реальні проєкти з нашого виробництва. Натисніть на фото, щоб переглянути його у повному розмірі.' })}
    ${masonry(entries, { group: c.slug, page: 12, filters })}
  </div>
</section>`;
  }
  let extra = '';
  if (c.tabs) {
    extra = `
<section class="section white" id="works" aria-labelledby="works-t">
  <div class="container">
    ${secHead({ eyebrow: 'Матеріали', title: '<span id="works-t">Кварц чи акрил — оберіть свою стільницю</span>', text: 'Дивіться приклади наших стільниць. Менеджер допоможе обрати матеріал під ваш інтер’єр і бюджет.' })}
    <div class="tabs" role="tablist" aria-label="Тип стільниць">${c.tabs.map((t, i) => `<button class="chip" role="tab" id="tab-${t.id}" data-hash="${t.id}" aria-selected="${i === 0}" aria-controls="panel-${t.id}" tabindex="${i === 0 ? 0 : -1}">${t.label}</button>`).join('')}</div>
    ${c.tabs.map((t, i) => `<div role="tabpanel" id="panel-${t.id}" aria-labelledby="tab-${t.id}"${i ? ' hidden' : ''}>${masonry(IMG[t.gallery].map((_, k) => ({ key: t.gallery, i: k, alt: `${t.label} на замовлення — Spichak, приклад ${k + 1}`, ctx: t.label })), { group: 'tab-' + t.id, page: 12, id: 'g-' + t.id })}</div>`).join('')}
  </div>
</section>`;
  }
  if (c.prices) {
    const grp = g => `<div class="price-group"><h3 class="pg">${g.title}</h3><div class="prices">${g.items.map(it => `
        <div class="price reveal">${img('fasad', it.img, { alt: it.title + ' — фарбування фасадів', sizes: '76px' })}<div><h3>${it.title}</h3><b>${it.price}</b></div></div>`).join('')}</div></div>`;
    extra += `
<section class="section white" id="prices" aria-labelledby="pr-t">
  <div class="container" style="display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:clamp(2rem,5vw,5rem)" data-grid>
    <div>
      ${secHead({ eyebrow: 'Ціни', title: '<span id="pr-t">Послуги фарбування фасадів</span>', text: 'Фарбування будь-якої складності за каталогами RAL і NCS.' })}
      ${grp(PRICES.smooth)}${grp(PRICES.milled)}
    </div>
    <div class="reveal" style="align-self:start;background:var(--paper);border-radius:var(--r-m);padding:clamp(1.5rem,3vw,2.25rem);display:grid;gap:1.25rem">
      <h3 style="font-size:1.3rem">Нам можна довіряти</h3>
      <ul class="checks">${PRICES.trust.map(t => `<li>${icon('check')}<span>${t}</span></li>`).join('')}</ul>
      <button class="btn btn--block" type="button" data-modal="m-lead" data-ctx="${esc(c.nav)}: прорахунок фарбування">Прорахувати мої фасади</button>
    </div>
  </div>
</section>`;
  }
  let article = '';
  if (c.slug === 'shody') {
    article = `
<section class="section white" aria-label="Про дерев’яні сходи">
  <div class="container article">
    <div class="prose reveal">${renderBlocks(STAIRS_ARTICLE)}</div>
    <aside class="aside">${asideCard(c, calcHref)}</aside>
  </div>
</section>`;
  }
  const heroImg = c.hero;
  const body = `
<section class="phero dark" aria-labelledby="h1">
  <div class="blueprint" aria-hidden="true"></div>
  <div class="container phero__grid">
    <div>
      ${crumbHtml}
      <h1 id="h1" class="reveal">${c.h1}</h1>
      <p class="phero__lead reveal" data-d="1">${c.lead}</p>
      <div class="phero__cta reveal" data-d="2">
        <a class="btn btn--lg" href="${u(calcHref)}">${c.calcLabel} ${btnArrow}</a>
        <button class="btn btn--lg btn--ghost" type="button" data-modal="m-lead" data-ctx="${esc(ctx)}">Консультація дизайнера</button>
      </div>
      <ul class="phero__facts reveal" data-d="3">${FACTS.map(([i, t]) => `<li>${icon(i)}${t}</li>`).join('')}</ul>
    </div>
    <figure class="phero__img reveal" data-d="1" style="margin:0">
      ${img(heroImg.key, heroImg.i, { alt: c.nav + ' на замовлення від фабрики Spichak', eager: true, sizes: '(max-width: 960px) 100vw, 48vw' })}
      ${galleryCount ? `<figcaption>${galleryCount} реальних робіт нижче ↓</figcaption>` : ''}
    </figure>
  </div>
</section>
<section class="section--tight white" aria-label="Переваги"><div class="container">${advantages()}</div></section>
${galleryHtml}
${extra}
<section class="section--tight" aria-label="Розрахунок вартості">
  <div class="container">
    <div class="band reveal">
      <div><h2>${calcTeaser(c)}</h2><p>Відповідайте на кілька запитань — менеджер підготує розрахунок і зв’яжеться у зручний для вас спосіб.</p></div>
      <div class="btns"><a class="btn btn--white btn--lg" href="${u(calcHref)}">${c.calcLabel} ${btnArrow}</a><a class="btn btn--ghost-light btn--lg" href="${telHref(SITE.mainPhone.tel)}">${icon('phone')} ${SITE.mainPhone.label}</a></div>
    </div>
  </div>
</section>
${article}
${steps()}
${videos()}
${related(c)}
${leadSection({ form: 'Консультація — ' + c.nav, ctx: c.nav })}`;
  const ld = [crumbsLd([['Головна', ''], [c.nav, p]])];
  addPage(p, layout({ title: c.metaTitle, desc: c.metaDesc, path: p.replace(/\/$/, ''), active: c.slug, body, schema: ld, og: absImg(heroImg.key, heroImg.i) }));
}

function otherKind(c) {
  return ({ gostinaya: 'Вітальня', dveri: 'Розсувні двері', 'mezhkomnatnyie-dveri-mdf': 'Міжкімнатні двері МДФ', shody: 'Сходи', stoleshnitsi: 'Стільниця', fasad: 'Фасади', 'frezerovka-i-pokraska': 'Фрезерування та фарбування', 'loft-mebel-i-metallokonstrukczii': 'ЛОФТ меблі', 'parametricheskaya-mebel-i-paneli': 'Параметричні меблі', 'mebel-horeca': 'Меблі ХоРеКа' })[c.slug] || 'Інше';
}
function calcTeaser(c) {
  return ({ kitchen: 'Скільки коштуватиме ваша кухня?', wardrobe: 'Скільки коштуватиме ваша шафа-купе?', dressing: 'Скільки коштуватиме ваша гардеробна?', kids: 'Скільки коштуватиме дитяча кімната?' })[c.calc] || 'Дізнайтеся вартість вашого проєкту';
}
function asideCard(c, calcHref) {
  return `<div class="aside__card"><span class="eyebrow">Розрахунок</span><h3>${calcTeaser(c)}</h3><p>Замір за 1 годину, проєкт і вартість — до підписання договору.</p><a class="btn btn--block" href="${u(calcHref)}">${c.calcLabel}</a><a class="btn btn--block btn--ghost-light" href="${telHref(SITE.mainPhone.tel)}">${SITE.mainPhone.label}</a></div>`;
}
function renderBlocks(blocks) {
  return blocks.map(b => b.t === 'ul' ? `<ul>${b.items.map(i => `<li>${i}</li>`).join('')}</ul>` : b.t === 'li' ? `<ul><li>${esc(b.x)}</li></ul>` : `<${b.t}>${b.t === 'p' ? b.x : esc(b.x)}</${b.t}>`).join('\n').replace(/<\/ul>\n<ul>/g, '');
}

/* PORTFOLIO */
function portfolio() {
  DEPTH = 2;
  const p = 'ua/portfolio/';
  const groups = CATEGORIES.filter(c => c.gallery || c.tabs);
  const entries = [];
  const filters = [{ id: 'all', label: 'Усі роботи' }];
  groups.forEach(c => {
    const keys = c.tabs ? c.tabs.map(t => t.gallery) : [c.gallery];
    let n = 0;
    keys.forEach(k => IMG[k].forEach((_, i) => { entries.push({ key: k, i, tags: 'all ' + c.slug, alt: `${c.nav} на замовлення — робота Spichak`, ctx: 'Портфоліо: ' + c.nav }); n++; }));
    filters.push({ id: c.slug, label: c.short, count: n });
  });
  // перемішуємо по-черзі категорії для «Усі»
  const byCat = groups.map(c => entries.filter(e => e.tags.includes(c.slug)));
  const mixed = []; let k = 0;
  while (byCat.some(a => a.length)) { const a = byCat[k % byCat.length]; if (a.length) mixed.push(a.shift()); k++; }
  const body = `
<section class="phero dark phero--simple" aria-labelledby="h1">
  <div class="blueprint" aria-hidden="true"></div>
  <div class="container phero__grid">
    <div>
      ${crumbs([['Головна', ''], ['Портфоліо', p]])}
      <h1 id="h1" class="reveal">Портфоліо робіт</h1>
      <p class="phero__lead reveal" data-d="1">Фото робіт з нашого виробництва: кухні, шафи, гардеробні, дитячі, сходи та інші меблі. Сподобався проєкт — натисніть «Прорахувати схожий».</p>
    </div>
  </div>
</section>
<section class="section white" aria-label="Галерея робіт">
  <div class="container">${masonry(mixed, { group: 'portfolio', page: 24, filters })}</div>
</section>
${leadSection({ title: 'Хочете так само? Розрахуємо ваш проєкт', form: 'Консультація — портфоліо' })}`;
  addPage(p, layout({ title: 'Портфоліо — реальні роботи меблевої фабрики Spichak', desc: 'Фото реальних проєктів Spichak: кухні, шафи-купе, гардеробні, дитячі, вітальні, сходи, стільниці, ЛОФТ і ХоРеКа. Власне виробництво в Києві.', path: 'ua/portfolio', active: 'portfolio', body, schema: [crumbsLd([['Головна', ''], ['Портфоліо', p]])] }));
}

/* QUIZ */
function quizPage({ slug, type, title, metaTitle, desc, kind = '', side }) {
  DEPTH = 2;
  const p = `ua/${slug}/`;
  const tabs = [['ua/form/', 'Кухня'], ['ua/form-shkaf/', 'Шафа'], ['ua/form-garderob/', 'Гардеробна'], ['ua/form-kids/', 'Дитяча'], ['ua/rasschitat-druguyu-mebel/', 'Інші меблі']];
  const iconMap = { kitchen: icon('kitchen'), wardrobe: icon('wardrobe'), dressing: icon('dressing'), kids: icon('kids'), other: icon('other') };
  const body = `
<section class="phero dark phero--simple" aria-labelledby="h1">
  <div class="blueprint" aria-hidden="true"></div>
  <div class="container phero__grid">
    <div>
      ${crumbs([['Головна', ''], ['Розрахунок вартості', p]])}
      <h1 id="h1" class="reveal">${title}</h1>
      <p class="phero__lead reveal" data-d="1">Дайте відповідь на кілька запитань — менеджер підготує розрахунок і надішле його у зручний для вас спосіб: дзвінком, у Viber, Telegram чи WhatsApp.</p>
      <nav class="filters reveal" data-d="2" aria-label="Тип меблів" style="margin:1.75rem 0 0">${tabs.map(([h, l]) => `<a class="chip" href="${u(h)}"${h === p ? ' aria-current="page"' : ''} style="${h === p ? '' : 'background:transparent;color:#fff;border-color:rgba(255,255,255,.25)'}">${l}</a>`).join('')}</nav>
    </div>
  </div>
</section>
<section class="section" aria-label="Калькулятор">
  <div class="container quiz-wrap">
    <div class="quiz" id="quiz" data-type="${type}" data-kind="${esc(kind)}" data-privacy="${u('ua/privacy/')}" data-home="${u('')}">
      <div class="quiz__top">
        <div class="quiz__meta"><span data-step-title></span><span>Крок <b data-cur>1</b> з <b data-tot>5</b></span></div>
        <div class="progress" aria-hidden="true"><span></span></div>
      </div>
      <div class="quiz__body" aria-live="polite"><noscript><p>Для роботи калькулятора увімкніть JavaScript або зателефонуйте нам: ${SITE.mainPhone.label}</p></noscript></div>
      <div class="quiz__foot">
        <button class="btn btn--ghost" type="button" data-prev hidden>${icon('chevl')} Назад</button>
        <span class="hint">Усі поля, крім телефону, — за бажанням</span>
        <button class="btn" type="button" data-next>Далі ${btnArrow}</button>
      </div>
    </div>
    <aside class="quiz-side">
      <div class="quiz-side__img">${img(side.key, side.i, { alt: '', sizes: '360px' })}</div>
      <div class="quiz-side__card">
        <h3>Що ви отримаєте</h3>
        <ul class="checks">${['Попередній розрахунок вартості', 'Консультацію щодо матеріалів і фурнітури', 'Замір за 1 годину у зручний час', 'Дизайн-проєкт до підписання договору'].map(t => `<li>${icon('check')}<span>${t}</span></li>`).join('')}</ul>
        <a class="btn btn--ghost-light btn--block" href="${telHref(SITE.mainPhone.tel)}">${icon('phone')} ${SITE.mainPhone.label}</a>
      </div>
    </aside>
  </div>
</section>`;
  const salons = JSON.stringify(SITE.offices.map(o => o.title.replace('Офіс на ', '').replace(/^./, m => m.toUpperCase()) + ': ' + o.address.replace('Київ, ', '')).concat(['Шоу-рум: ' + SITE.showroomNews.address]));
  const icons = JSON.stringify(iconMap);
  addPage(p, layout({
    title: metaTitle, desc, path: p.replace(/\/$/, ''), active: '', body,
    scripts: `<script>window.QUIZ_SALONS=${salons};window.QUIZ_ICONS=${icons};</script>\n<script src="${u('assets/js/quiz.js')}?v=${ASSET_V}" defer></script>`,
  }));
}

/* CONTACTS */
function contacts() {
  DEPTH = 2;
  const p = 'ua/contacts/';
  const body = `
<section class="phero dark phero--simple" aria-labelledby="h1">
  <div class="blueprint" aria-hidden="true"></div>
  <div class="container phero__grid">
    <div>
      ${crumbs([['Головна', ''], ['Контакти', p]])}
      <h1 id="h1" class="reveal">Контакти</h1>
      <p class="phero__lead reveal" data-d="1">Два офіси в Києві — на Лівому та Правому березі — і новий шоу-рум на Васильківській. ${SITE.hours}, ${SITE.hoursWeekend.toLowerCase()}.</p>
      <div class="phero__cta reveal" data-d="2">
        <a class="btn btn--lg" href="${telHref(SITE.mainPhone.tel)}">${icon('phone')} ${SITE.mainPhone.label}</a>
        <a class="btn btn--lg btn--ghost" href="${SITE.telegram}" target="_blank" rel="noopener">${icon('telegram')} Написати в Telegram</a>
        <a class="btn btn--lg btn--ghost" href="mailto:${SITE.email}">${icon('mail')} ${SITE.email}</a>
      </div>
    </div>
  </div>
</section>
<section class="section" aria-label="Офіси">
  <div class="container">
    <div class="band reveal" style="background:var(--ink);margin-bottom:clamp(1rem,2vw,1.5rem)">
      <div><span class="eyebrow" style="color:var(--on-dark-muted)">Новинка</span><h2 style="margin-top:.75rem">Новий шоу-рум на Васильківській</h2><p>Чекаємо на вас за адресою: Київ, ${SITE.showroomNews.address}.</p></div>
      <div class="btns"><a class="btn btn--lg" href="${SITE.showroomNews.map}" target="_blank" rel="noopener">${icon('route')} Прокласти маршрут</a><button class="btn btn--lg btn--ghost-light" type="button" data-modal="m-lead" data-ctx="Візит у шоу-рум">Записатися на візит</button></div>
    </div>
    <div class="offices">${SITE.offices.map((o, i) => officeCard(o, i, true)).join('')}</div>
  </div>
</section>
<section class="section--tight white" aria-label="Соцмережі">
  <div class="container" style="display:flex;flex-wrap:wrap;gap:1.5rem 3rem;align-items:center;justify-content:space-between">
    <div><span class="eyebrow">Що у нас нового</span><h2 style="font-size:var(--fs-h3);margin-top:.75rem">Свіжі проєкти щодня — у наших соцмережах</h2></div>
    <div style="display:flex;flex-wrap:wrap;gap:.5rem">${SITE.socials.map(s => `<a class="btn btn--ghost" href="${s.url}" target="_blank" rel="noopener">${icon(s.id, 'i i--fill')} ${s.label}</a>`).join('')}</div>
  </div>
</section>
${leadSection({ title: 'Залиште заявку — ми передзвонимо', form: 'Консультація — контакти' })}`;
  const ld = [crumbsLd([['Головна', ''], ['Контакти', p]])];
  addPage(p, layout({ title: 'Контакти — меблева фабрика Spichak, Київ', desc: 'Офіси Spichak у Києві: вул. В. Шимановського, 2/1 (Дарниця) та вул. Максимовича, 3г. ☎ (093) 404-67-48, spichakmebli@gmail.com. Пн–Пт 10:00–19:00.', path: 'ua/contacts', active: 'contacts', body, schema: ld }));
}

/* BLOG */
function blogList() {
  DEPTH = 2;
  const p = 'ua/blog/';
  const body = `
<section class="phero dark phero--simple" aria-labelledby="h1">
  <div class="blueprint" aria-hidden="true"></div>
  <div class="container phero__grid">
    <div>
      ${crumbs([['Головна', ''], ['Блог', p]])}
      <h1 id="h1" class="reveal">Блог</h1>
      <p class="phero__lead reveal" data-d="1">Поради з планування кухні, вибору матеріалів, фасадів і систем зберігання — щоб замовити меблі без помилок.</p>
    </div>
  </div>
</section>
<section class="section" aria-label="Статті">
  <div class="container">
    <div class="posts">${postCard(BLOG[0], 0, true)}${BLOG.slice(1).map((b, i) => postCard(b, i)).join('')}</div>
  </div>
</section>
${leadSection({ form: 'Консультація — блог' })}`;
  addPage(p, layout({ title: 'Блог — поради щодо меблів на замовлення | Spichak', desc: 'Статті меблевої фабрики Spichak: як спланувати кухню, обрати матеріали, фасади, стільниці та системи зберігання.', path: 'ua/blog', active: 'blog', body, schema: [crumbsLd([['Головна', ''], ['Блог', p]])] }));
}

function blogPost(b, idx) {
  DEPTH = 2;
  const p = `ua/${b.slug}/`;
  const prev = BLOG[idx - 1], next = BLOG[idx + 1];
  const kitchen = /кух/i.test(b.title + b.h1);
  const wardrobe = /шаф|гардероб|зберіган|речі/i.test(b.title + b.h1);
  const cat = kitchen ? catBySlug.kuhni : wardrobe ? catBySlug.garderobnie : catBySlug.kuhni;
  const calcHref = cat.slug === 'kuhni' ? 'ua/form/' : 'ua/form-garderob/';
  const body = `
<section class="phero dark phero--simple" aria-labelledby="h1">
  <div class="blueprint" aria-hidden="true"></div>
  <div class="container phero__grid">
    <div>
      ${crumbs([['Головна', ''], ['Блог', 'ua/blog/'], [b.title, p]])}
      <h1 id="h1" class="reveal" style="max-width:24ch">${esc(b.h1)}</h1>
    </div>
  </div>
</section>
<section class="section white">
  <div class="container article">
    <article>
      <div class="article__cover">${img('blog', idx, { alt: b.alt || b.h1, eager: true, sizes: '(max-width: 1180px) 100vw, 60vw', large: true })}</div>
      <div class="prose">${renderBlocks(b.body)}</div>
      <nav class="pn" aria-label="Інші статті">
        ${prev ? `<a href="${u('ua/' + prev.slug + '/')}"><small>← Попередня</small><b>${esc(prev.title)}</b></a>` : '<span></span>'}
        ${next ? `<a href="${u('ua/' + next.slug + '/')}"><small>Наступна →</small><b>${esc(next.title)}</b></a>` : '<span></span>'}
      </nav>
    </article>
    <aside class="aside">${asideCard(cat, calcHref)}
      <a class="tile" href="${u(catUrl(cat.slug))}" style="min-height:220px">${img(cat.cover.key, cat.cover.i, { alt: cat.nav, sizes: '340px' })}<div class="tile__body"><div><h3>${cat.nav}</h3><p>Дивитися роботи</p></div><span class="tile__go">${icon('arrowUR')}</span></div></a>
    </aside>
  </div>
</section>
${leadSection({ form: 'Консультація — блог: ' + b.title })}`;
  const ld = [crumbsLd([['Головна', ''], ['Блог', 'ua/blog/'], [b.title, p]]), {
    '@context': 'https://schema.org', '@type': 'Article', headline: b.h1, description: b.description, image: absImg('blog', idx),
    author: { '@type': 'Organization', name: 'Spichak' }, publisher: { '@type': 'Organization', name: 'Spichak', logo: { '@type': 'ImageObject', url: SITE.origin + '/assets/img/logo.svg' } },
    mainEntityOfPage: canon(p),
  }];
  const t = b.metaTitle.replace(/\s*[—-]\s*меблева фабрика Spichak\.?$/i, '');
  addPage(p, layout({ title: `${t} — блог Spichak`, desc: b.description.replace(/[⭐✈️☝☎️⏩⚒]/gu, '').replace(/\s+/g, ' ').trim(), path: p.replace(/\/$/, ''), active: 'blog', body, schema: ld, og: absImg('blog', idx) }));
}

/* PRIVACY */
function privacy() {
  DEPTH = 2;
  const p = 'ua/privacy/';
  const blocks = [];
  PRIVACY.forEach(b => {
    if (b.t === 'li') { const last = blocks[blocks.length - 1]; if (last && last.t === 'ul') last.items.push(esc(b.x)); else blocks.push({ t: 'ul', items: [esc(b.x)] }); }
    else blocks.push({ t: b.t, x: b.t === 'p' ? esc(b.x) : b.x });
  });
  const body = `
<section class="phero dark phero--simple" aria-labelledby="h1">
  <div class="container phero__grid"><div>${crumbs([['Головна', ''], ['Політика конфіденційності', p]])}<h1 id="h1">Політика конфіденційності</h1></div></div>
</section>
<section class="section white"><div class="container"><div class="prose">${renderBlocks(blocks)}</div></div></section>`;
  addPage(p, layout({ title: 'Політика конфіденційності — Spichak', desc: 'Політика конфіденційності меблевої фабрики Spichak: які дані ми збираємо та як їх використовуємо.', path: 'ua/privacy', body }));
}

/* 404 */
function notFound() {
  DEPTH = 0;
  const body = `
<style>
.sp404{position:relative;isolation:isolate;overflow:hidden;padding-block:clamp(2.5rem,1.5rem + 4vw,5rem) clamp(3.5rem,2rem + 5vw,6.5rem);text-align:center}
.sp404__in{display:grid;justify-items:center;gap:1.15rem}
.sp404__stage{position:relative;width:min(600px,100%);margin-bottom:.25rem}
.sp404__stage::before{content:"";position:absolute;inset:-6% -4% 2%;z-index:-1;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:24px 24px;-webkit-mask-image:radial-gradient(closest-side,#000 35%,transparent);mask-image:radial-gradient(closest-side,#000 35%,transparent);opacity:.75}
.sp404__stage svg{display:block;width:100%;height:auto;overflow:visible}
.sp404__num{font-family:var(--f-display);font-weight:800;font-size:236px;letter-spacing:-.04em;fill:var(--graphite)}
.sp404__door{animation:sp404Door 7s var(--ease) infinite;transform:translateX(72px)}
.sp404__hanger{transform-box:view-box;animation:sp404Swing 3.4s ease-in-out infinite}
.sp404__hanger--a{transform-origin:246px 108px}
.sp404__hanger--b{transform-origin:304px 108px;animation-delay:-1.3s;animation-duration:3.9s}
.sp404__dim{fill:none;stroke:var(--muted-2);stroke-width:1.2}
.sp404__dimtxt{font-family:var(--f-display);font-weight:700;font-size:13px;letter-spacing:.06em;fill:var(--red-text)}
.sp404 h1{font-size:var(--fs-h2);max-width:20ch}
.sp404 h1 span{color:var(--red-text)}
.sp404__txt{max-width:36rem;color:var(--muted);font-size:var(--fs-lead)}
.sp404__cta{display:flex;flex-wrap:wrap;justify-content:center;gap:.75rem;margin-top:.35rem}
.sp404__label{margin-top:1.4rem}
.sp404__chips{display:flex;flex-wrap:wrap;justify-content:center;gap:.5rem;max-width:780px}
.sp404__call{display:flex;align-items:center;gap:1rem;margin-top:1.6rem;padding:1rem 1.35rem 1rem 1rem;text-align:left;border-radius:var(--r-l);background:var(--white);border:1px solid var(--line);box-shadow:var(--shadow-1);transition:transform .25s var(--ease),box-shadow .25s var(--ease)}
.sp404__call:hover{transform:translateY(-2px);box-shadow:var(--shadow-2)}
.sp404__call-ic{display:grid;place-items:center;flex:none;width:3rem;height:3rem;border-radius:var(--r-m);background:var(--red-soft);color:var(--red-text)}
.sp404__call-ic .i{width:1.4rem;height:1.4rem}
.sp404__call strong{display:block;font-family:var(--f-display);font-size:1.25rem;letter-spacing:-.01em}
.sp404__call strong b{color:var(--red-text)}
.sp404__call small{display:block;color:var(--muted);font-size:.9rem;line-height:1.4}
@keyframes sp404Door{0%,8%{transform:translateX(0)}22%,78%{transform:translateX(72px)}92%,100%{transform:translateX(0)}}
@keyframes sp404Swing{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
@media (max-width:560px){.sp404__cta .btn{flex:1 1 100%}.sp404__call{width:100%}}
@media (prefers-reduced-motion:reduce){.sp404 *{animation:none!important;transition:none!important}.sp404__door{transform:translateX(72px)}}
</style>
<section class="sp404" aria-labelledby="h1"><div class="container sp404__in">
  <div class="sp404__stage"><svg viewBox="0 0 560 320" aria-hidden="true" focusable="false">
    <ellipse cx="280" cy="298" rx="230" ry="9" fill="#1A1A1A" opacity=".07"/>
    <text class="sp404__num" x="106" y="284" text-anchor="middle">4</text>
    <text class="sp404__num" x="454" y="284" text-anchor="middle">4</text>
    <g class="sp404__dim"><path d="M204 44h152M204 37v14M356 37v14"/><path d="M204 44l8-3v6zM356 44l-8-3v6z" fill="#6E6A64" stroke="none"/></g>
    <rect x="262" y="34" width="36" height="18" fill="#F4F2EE"/>
    <text class="sp404__dimtxt" x="280" y="48" text-anchor="middle">404</text>
    <rect x="200" y="58" width="160" height="230" rx="3" fill="#fff" stroke="#2F2F2F" stroke-width="3"/>
    <rect x="208" y="66" width="144" height="206" fill="#ECE9E3"/>
    <path d="M208 98h144" stroke="#DEDAD3" stroke-width="4"/>
    <path d="M212 108h136" stroke="#8C877F" stroke-width="3" stroke-linecap="round"/>
    <g class="sp404__hanger sp404__hanger--a" fill="none" stroke="#5D5A55" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M246 108c0-4 4-5 4-8.5a4 4 0 0 0-8 0"/><path d="M246 112l-22 14h44z"/></g>
    <g class="sp404__hanger sp404__hanger--b" fill="none" stroke="#5D5A55" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M304 108c0-4 4-5 4-8.5a4 4 0 0 0-8 0"/><path d="M304 112l-22 14h44z"/></g>
    <rect x="212" y="232" width="136" height="18" rx="2" fill="#fff" stroke="#DEDAD3"/>
    <rect x="212" y="252" width="136" height="18" rx="2" fill="#fff" stroke="#DEDAD3"/>
    <path d="M270 241h20M270 261h20" stroke="#8C877F" stroke-width="2.5" stroke-linecap="round"/>
    <g><rect x="280" y="66" width="72" height="206" fill="#DCE1E4"/><path d="M292 66l-12 22M320 66l-40 72M352 92l-72 130M352 150l-46 82" stroke="#fff" stroke-opacity=".75" stroke-width="5"/><rect x="280" y="66" width="72" height="206" fill="none" stroke="#B9BEC1" stroke-width="2"/></g>
    <g class="sp404__door"><rect x="208" y="66" width="72" height="206" fill="#2F2F2F"/><rect x="214" y="72" width="60" height="194" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="1.5"/><rect x="268" y="140" width="4" height="58" rx="2" fill="#E30613"/></g>
    <rect x="200" y="272" width="160" height="16" fill="#2F2F2F"/>
    <rect x="200" y="58" width="160" height="8" fill="#2F2F2F"/>
    <g transform="translate(372 294) rotate(-9)"><rect x="0" y="-4" width="76" height="8" rx="1.5" fill="#E30613"/><path d="M76-4l14 4-14 4z" fill="#E8D2B0"/><path d="M86-1.2l4 1.2-4 1.2z" fill="#2F2F2F"/></g>
  </svg></div>
  <p class="eyebrow">Помилка 404</p>
  <h1 id="h1">Зазирнули в шафу — <span>а сторінки тут немає</span></h1>
  <p class="sp404__txt">Можливо, сторінку перенесли під час оновлення сайту або в посиланні закралася помилка. Меблі, які ви шукали, на місці — оберіть розділ або розрахуйте вартість своїх.</p>
  <div class="sp404__cta"><a class="btn btn--lg" href="${u('')}">На головну ${btnArrow}</a><a class="btn btn--lg btn--ghost" href="${u('ua/form/')}">${icon('calc')} Розрахувати вартість</a></div>
  <p class="eyebrow sp404__label">Популярні розділи</p>
  <nav class="sp404__chips" aria-label="Популярні розділи">${['kuhni', 'shkafy', 'garderobnie', 'detskie', 'gostinaya', 'dveri'].map(s => `<a class="chip" href="${u(catUrl(s))}">${catBySlug[s].nav}</a>`).join('')}<a class="chip" href="${u('ua/portfolio/')}">Портфоліо</a><a class="chip" href="${u('ua/blog/')}">Блог</a></nav>
  <a class="sp404__call" href="${telHref(SITE.mainPhone.tel)}"><span class="sp404__call-ic">${icon('phone')}</span><span><strong>${SITE.mainPhone.label.replace('404', '<b>404</b>')}</strong><small>Єдине 404 на сайті, яке варто запам’ятати. ${SITE.hours}</small></span></a>
</div></section>`;
  // 404 використовує абсолютні шляхи, бо може відображатися з будь-якої глибини
  let html = layout({ title: 'Сторінку не знайдено — Spichak', desc: 'Сторінку не знайдено.', path: '404', body, noindex: true });
  // BASE_PATH — для розміщення в підпапці (напр. GitHub Pages: BASE_PATH=/spichak/)
  const BASE = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');
  html = html.replace(/(href|src|srcset)="\.\/([^"]*)"/g, `$1="${BASE}$2"`).replace(/data-root="\.\/"/, `data-root="${BASE}"`).replace(/, \.\/assets/g, `, ${BASE}assets`);
  pages.push(['404.html', html]);
}

/* Redirect stubs for merged pages */
function redirect(from, to, label) {
  DEPTH = 2;
  const target = u(to);
  pages.push([`ua/${from}/`, `<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8"><title>${esc(label)} — Spichak</title><link rel="canonical" href="${canon(to.split('?')[0].split('#')[0])}"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${target}"><script>location.replace(${JSON.stringify(target)})</script></head><body><p><a href="${target}">${esc(label)}</a></p></body></html>`]);
}

/* ---------------- Build ---------------- */
home();
CATEGORIES.forEach(category);
portfolio();
quizPage({ slug: 'form', type: 'kitchen', title: 'Розрахунок вартості кухні', metaTitle: 'Розрахувати вартість кухні онлайн — меблева фабрика Spichak', desc: 'Дізнайтеся вартість кухні на замовлення: оберіть форму, розміри, матеріали та фурнітуру — менеджер надішле розрахунок.', side: { key: 'home', i: 6 } });
quizPage({ slug: 'form-shkaf', type: 'wardrobe', title: 'Розрахунок вартості шафи', metaTitle: 'Розрахувати вартість шафи-купе онлайн — Spichak', desc: 'Дізнайтеся вартість шафи-купе на замовлення: форма, розміри, наповнення фасадів і фурнітура.', side: { key: 'covers', i: 1 } });
quizPage({ slug: 'form-garderob', type: 'dressing', title: 'Розрахунок вартості гардеробної', metaTitle: 'Розрахувати вартість гардеробної онлайн — Spichak', desc: 'Дізнайтеся вартість гардеробної на замовлення: форма, розміри, розсувна система та фурнітура.', side: { key: 'covers', i: 2 } });
quizPage({ slug: 'form-kids', type: 'kids', title: 'Розрахунок вартості дитячої', metaTitle: 'Розрахувати вартість дитячої кімнати онлайн — Spichak', desc: 'Дізнайтеся вартість меблів для дитячої на замовлення: форма, розміри, наповнення фасадів і фурнітура.', side: { key: 'home', i: 12 } });
quizPage({ slug: 'rasschitat-druguyu-mebel', type: 'other', title: 'Розрахунок вартості меблів', metaTitle: 'Розрахувати вартість корпусних меблів — меблева фабрика Spichak', desc: 'Розрахуйте вартість будь-яких меблів на замовлення: вітальні, двері, сходи, стільниці, фасади, ЛОФТ, ХоРеКа.', side: { key: 'covers', i: 3 } });
contacts();
blogList();
BLOG.forEach(blogPost);
privacy();
notFound();
catBySlug.kuhni.styles.forEach(s => redirect(s.old, `ua/kuhni/?style=${s.id}#works`, s.label + ' кухні'));
catBySlug.kuhni.extraOld.forEach(s => redirect(s.old, 'ua/kuhni/#works', 'Кухні ' + s.label));
catBySlug.stoleshnitsi.tabs.forEach(t => redirect(t.old, `ua/stoleshnitsi/#${t.id}`, t.label));

// write
fs.rmSync(DIST, { recursive: true, force: true });
for (const [p, html] of pages) {
  const file = p.endsWith('.html') ? path.join(DIST, p) : path.join(DIST, p, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html.replace(/\n\s*\n+/g, '\n'));
}
// /ua/ → home
fs.mkdirSync(path.join(DIST, 'ua'), { recursive: true });
fs.writeFileSync(path.join(DIST, 'ua/index.html'), `<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8"><title>Spichak</title><link rel="canonical" href="${SITE.origin}/"><meta http-equiv="refresh" content="0; url=../"><script>location.replace('../')</script></head><body><a href="../">Spichak</a></body></html>`);
// assets
fs.cpSync(path.join(ROOT, 'assets'), path.join(DIST, 'assets'), { recursive: true });
fs.cpSync(path.join(ROOT, 'api'), path.join(DIST, 'api'), { recursive: true });
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');
// sitemap & robots
const today = new Date().toISOString().slice(0, 10);
const urls = pages.filter(([p, h]) => !h.includes('noindex') && !p.endsWith('.html')).map(([p]) => canon(p.replace(/\/$/, '')));
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(l => `  <url><loc>${l}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE.origin}/sitemap.xml\n`);
console.log(`Built ${pages.length} pages → dist/`);
