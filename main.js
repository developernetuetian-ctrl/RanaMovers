/* =========================================================
   RANA MOVERS – main.js  (vanilla JS, no build step)
   Sections:
   1. CONFIG        – business details  (EDIT ME)
   2. RATES         – estimator price list (EDIT ME)
   3. Helpers, icons, storage
   4. Language (EN / UR) + layout injection (header, footer, floating buttons)
   5. UI behaviour (reveal, counters, carousel)
   6. Forms (WhatsApp + mailto + Formspree hook)
   7. Estimator, Booking, Tracking, Reviews, Admin
   ========================================================= */
'use strict';

/* =========================================================
   1. CONFIG  – replace every [PLACEHOLDER]
   ========================================================= */
const CONFIG = {
  brand: 'Rana Movers',
  owner: 'Rana Tanveer Ahmed',
  phoneDisplay: '+92 304 4332105',
  phoneTel: '+923044332105',          // used in tel: links
  whatsapp: '923044332105',           // digits only, with country code, no "+"
  email: 'rana.movers.lhr@gmail.com',
  address: 'Dharampura, Lahore, Pakistan',
  domain: 'https://www.ranamovers.pk',// [PLACEHOLDER] your real domain
  social: {                           // [PLACEHOLDER] replace with your real pages
    facebook: 'https://facebook.com/ranamovers',
    instagram: 'https://instagram.com/ranamovers',
    youtube: 'https://youtube.com/@ranamovers'
  },

  /* ---- FORMSPREE / BACKEND HOOK ----------------------------------------
     Paste a Formspree (or similar) endpoint, e.g. 'https://formspree.io/f/abcdwxyz'.
     When set, every form submission is ALSO POSTed there as JSON, so you get
     an email even if the customer closes WhatsApp. Leave '' to disable.     */
  formEndpoint: ''
};

/* =========================================================
   2. RATES – ALL PRICES IN ONE PLACE (PKR). Owner: edit freely.
   -----------------------------------------------------------------------
   base      : typical price for a move in the same city, average distance
   perKm     : added per kilometre for inter-city moves
   floorRate : extra per floor (above ground) when there is NO lift
   Final estimate = (move cost + floors + extras) shown as a range using
   rangeLow / rangeHigh. Rounded to the nearest `roundTo`.
   ========================================================= */
const RATES = {
  rangeLow: 0.92,
  rangeHigh: 1.18,
  roundTo: 500,
  sizes: {
    home: {
      '1bed':   { label: '1 Bed Flat',     base: 13000, perKm: 45,  floorRate: 400 },
      '2bed':   { label: '2 Bed Flat',     base: 20000, perKm: 60,  floorRate: 600 },
      '3bed':   { label: '3 Bed Flat',     base: 30000, perKm: 80,  floorRate: 800 },
      '5marla': { label: '5 Marla House',  base: 38000, perKm: 95,  floorRate: 900 },
      '10marla':{ label: '10 Marla House', base: 55000, perKm: 130, floorRate: 1200 },
      '1kanal': { label: '1 Kanal House',  base: 85000, perKm: 180, floorRate: 1500 }
    },
    office: {
      'officeS':{ label: 'Small Office (up to 8 desks)', base: 28000, perKm: 90,  floorRate: 800 },
      'officeL':{ label: 'Large Office (9+ desks)',      base: 80000, perKm: 220, floorRate: 1800 }
    }
  },
  // Multiplier on base price for moves inside one city
  localDistance: { same: 0.85, city: 1.0, far: 1.25 },   // same area / across city / outskirts
  intercityBaseFactor: 0.8,       // inter-city = base * factor + km * perKm
  liftFlat: 500,                  // flat fee per address when a lift is used above ground floor
  extras: {
    packingPct: 0.18, packingMin: 3000,       // % of move cost
    dismantle: { home: 3500, office: 9000 },  // flat
    storageWeeklyPct: 0.12, storageWeeklyMin: 2500,  // per week, % of base
    insurancePct: 0.02, insuranceMin: 1500    // % of subtotal
  }
};

// Approximate road distances in km between cities (edit if you wish).
const CITIES = ['Lahore','Islamabad','Rawalpindi','Faisalabad','Multan','Gujranwala','Sialkot','Karachi','Peshawar','Quetta'];
const CITY_KM = {
  'Lahore|Islamabad':380,'Lahore|Rawalpindi':375,'Lahore|Faisalabad':150,'Lahore|Multan':340,'Lahore|Gujranwala':70,
  'Lahore|Sialkot':125,'Lahore|Karachi':1210,'Lahore|Peshawar':500,'Lahore|Quetta':1050,
  'Islamabad|Rawalpindi':15,'Islamabad|Peshawar':180,'Rawalpindi|Peshawar':170,'Islamabad|Karachi':1450,'Rawalpindi|Karachi':1445,
  'Multan|Karachi':900,'Faisalabad|Islamabad':300,'Faisalabad|Rawalpindi':295,'Faisalabad|Multan':240,'Sialkot|Islamabad':250,
  'Gujranwala|Islamabad':310,'Multan|Islamabad':540,'Multan|Quetta':700,'Karachi|Quetta':690,'Faisalabad|Karachi':1100
};
const KM_FROM_LAHORE = {Lahore:0,Islamabad:380,Rawalpindi:375,Faisalabad:150,Multan:340,Gujranwala:70,Sialkot:125,Karachi:1210,Peshawar:500,Quetta:1050};
function cityDistance(a, b){
  if (a === b) return 0;
  return CITY_KM[a+'|'+b] || CITY_KM[b+'|'+a] || Math.round((KM_FROM_LAHORE[a] + KM_FROM_LAHORE[b]) * 0.8);
}

/* Sample reviews – [PLACEHOLDER]: these are SAMPLE texts so the carousel is not empty.
   Replace with real, permission-granted customer reviews before going live. */
const SAMPLE_REVIEWS = [
  { name: 'Ayesha K.', area: 'Johar Town', stars: 5, text: 'They arrived exactly on time, wrapped the furniture like it was made of glass and the price matched the quote. Nothing broken.' },
  { name: 'Usman R.', area: 'DHA Phase 5', stars: 5, text: 'We moved our office over a weekend and were open on Monday morning. The team labelled every desk and cable box.' },
  { name: 'Sana M.', area: 'Model Town', stars: 5, text: 'Honest staff. The supervisor called before arriving and kept me updated on WhatsApp the whole way to Islamabad.' },
  { name: 'Bilal A.', area: 'Gulberg', stars: 4, text: 'Good packing and polite crew. The lift was out of order so the third-floor carry took a bit longer, but they handled it well.' },
  { name: 'Hina S.', area: 'Bahria Town', stars: 5, text: 'Booking online took two minutes and the estimator was close to the final price. Very clear, no last-minute surprises.' }
];

/* =========================================================
   3. HELPERS
   ========================================================= */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const digits = s => String(s || '').replace(/\D/g, '');
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
const KEYS = { bookings: 'rm_bookings', leads: 'rm_leads', reviews: 'rm_reviews', lang: 'rm_lang' };
const pageName = () => (location.pathname.split('/').pop() || 'index.html').toLowerCase();

const ICONS = {
  home:'<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  building:'<path d="M5 21V3h10v18M15 9h4v12M9 7h2M9 11h2M9 15h2M2 21h20"/>',
  box:'<path d="M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>',
  truck:'<path d="M1 6h13v10H1zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  car:'<path d="M3 16v-4l2-5h14l2 5v4zM3 12h18"/><circle cx="7.5" cy="16.5" r="1.7"/><circle cx="16.5" cy="16.5" r="1.7"/>',
  warehouse:'<path d="M3 21V9l9-5 9 5v12M7 21v-8h10v8M7 17h10"/>',
  pin:'<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  route:'<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  users:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 3-6 6-6s6 2.5 6 6M17 11a3 3 0 0 0 0-6M21 20c0-2.5-1.5-4.5-4-5.5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
  phone:'<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  whatsapp:'<path d="M3 21l1.6-4.8A9 9 0 1 1 8 19.5z"/><path d="M9 9c0 3 3 6 6 6l1.5-1.5-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2z"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  check:'<path d="M5 12l5 5 9-10"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  'arrow-back':'<path d="M19 12H5M11 6l-6 6 6 6"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M12 12h2M8 16h2M12 16h2M16 12v4"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  file:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"/>',
  star:'<path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  tool:'<path d="M14 6a4 4 0 0 0 5 5l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 0-2-2z"/>',
  heart:'<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
  award:'<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/>',
  fb:'<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>',
  ig:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/>',
  yt:'<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z"/>',
  download:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'
};
function icon(name) { return '<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">' + (ICONS[name] || '') + '</svg></span>'; }
function paintIcons(root = document) {
  $$('[data-icon]', root).forEach(el => { if (!el.dataset.painted) { el.innerHTML = icon(el.dataset.icon).replace(/^<span class="ico" aria-hidden="true">|<\/span>$/g, ''); el.classList.add('ico'); el.setAttribute('aria-hidden', 'true'); el.dataset.painted = '1'; } });
}

const waLink   = msg => 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(msg);
const mailLink = (subject, body) => 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
const fmtPKR   = n => 'PKR ' + Math.round(n).toLocaleString('en-US');
const todayISO = () => new Date().toISOString().slice(0, 10);

/* =========================================================
   4. LANGUAGE + LAYOUT
   ========================================================= */
let LANG = 'en';
try { LANG = localStorage.getItem(KEYS.lang) === 'en' ? 'en' : 'ur'; } catch (e) {}
function t(key) {
  const d = (window.I18N || {});
  if (LANG === 'ur' && d.ur && d.ur[key] != null) return d.ur[key];
  return (d.en && d.en[key] != null) ? d.en[key] : key;
}
function applyI18n(root = document) {
  const ur = LANG === 'ur', dict = (window.I18N && window.I18N.ur) || {};
  $$('[data-i18n]', root).forEach(el => {
    if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
    const k = el.dataset.i18n;
    el.innerHTML = (ur && dict[k] != null) ? dict[k] : el.dataset.en;
  });
  [['data-i18n-ph', 'placeholder'], ['data-i18n-aria', 'aria-label'], ['data-i18n-alt', 'alt'], ['data-i18n-title', 'title']].forEach(([attr, target]) => {
    $$('[' + attr + ']', root).forEach(el => {
      const store0 = 'en' + target.replace(/-/g, '');
      if (el.dataset[store0] === undefined) el.dataset[store0] = el.getAttribute(target) || '';
      const k = el.getAttribute(attr);
      el.setAttribute(target, (ur && dict[k] != null) ? dict[k] : el.dataset[store0]);
    });
  });
  // translate <title> and meta description if page provides keys
  const tt = document.documentElement.dataset.titleKey;
  if (tt) { if (!document.documentElement.dataset.enTitle) document.documentElement.dataset.enTitle = document.title; document.title = (ur && dict[tt]) ? dict[tt] : document.documentElement.dataset.enTitle; }
}
function setLang(l) {
  LANG = l === 'ur' ? 'ur' : 'en';
  try { localStorage.setItem(KEYS.lang, LANG); } catch (e) {}
  document.documentElement.lang = LANG;
  document.documentElement.dir = LANG === 'ur' ? 'rtl' : 'ltr';
  applyI18n();
  const b = $('#lang-toggle'); if (b) { b.querySelector('span').textContent = LANG === 'ur' ? 'English' : 'اردو'; b.setAttribute('aria-label', LANG === 'ur' ? 'Switch to English' : 'اردو میں دیکھیں'); }
  document.dispatchEvent(new CustomEvent('langchange'));
}

const NAV = [
  ['index.html', 'n_home', 'Home'], ['services.html', 'n_services', 'Services'], ['estimator.html', 'n_estimator', 'Price Estimator'],
  ['booking.html', 'n_booking', 'Book Now'], ['track.html', 'n_track', 'Track'], ['areas.html', 'n_areas', 'Areas'],
  ['about.html', 'n_about', 'About'], ['blog.html', 'n_blog', 'Blog'], ['contact.html', 'n_contact', 'Contact']
];
function buildLayout() {
  const cur = pageName();
  const links = (cls) => NAV.map(([href, key, label]) =>
    `<a class="nav-link ${cls}" href="${href}" ${cur === href ? 'aria-current="page"' : ''}><span data-i18n="${key}">${label}</span></a>`).join('');

  const header = `
  <a class="skip-link" href="#main" data-i18n="n_skip">Skip to content</a>
  <div class="topbar hidden md:block"><div class="container-x flex items-center justify-between py-1.5">
    <span class="flex items-center gap-2">${icon('pin')}<span data-i18n="n_addr">Dharampura, Lahore</span> · <span data-i18n="n_hours_short">Mon–Sat 8 AM–9 PM · Sun 10 AM–6 PM</span></span>
    <span class="flex items-center gap-4"><a href="mailto:${CONFIG.email}" class="hover:underline">${esc(CONFIG.email)}</a><a href="tel:${CONFIG.phoneTel}" class="font-semibold hover:underline ltr-num">${CONFIG.phoneDisplay}</a></span>
  </div></div>
  <header class="site-header" id="top"><div class="container-x flex items-center justify-between gap-2 py-2.5">
    <a href="index.html" class="flex items-center gap-2.5 no-underline" aria-label="${CONFIG.brand} – home">
      <span class="logo-mark" aria-hidden="true"><svg viewBox="0 0 64 64" width="30" height="30" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 40V20h28v20M36 27h11l9 9v4H36"/><circle cx="19" cy="44" r="4.5"/><circle cx="46" cy="44" r="4.5"/></svg></span>
      <span class="leading-tight"><span class="block font-head font-extrabold text-navy text-lg">Rana <span class="text-accent">Movers</span></span><span class="block text-[11px] text-muted hidden sm:block" data-i18n="n_tag">Shift Easy. Shift Safe. Shift Lahore.</span></span>
    </a>
    <nav class="hidden xl:flex items-center gap-0.5" aria-label="Main">${links('')}</nav>
    <div class="flex items-center gap-2">
      <button type="button" class="lang-btn" id="lang-toggle" aria-label="اردو میں دیکھیں"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${ICONS.globe}</svg><span>اردو</span></button>
      <a class="btn btn-outline btn-sm hidden sm:inline-flex" href="tel:${CONFIG.phoneTel}" aria-label="Call ${CONFIG.phoneDisplay}">${icon('phone')}<span class="hidden lg:inline ltr-num">${CONFIG.phoneDisplay}</span></a>
      <a class="btn btn-primary btn-sm hidden sm:inline-flex" href="estimator.html"><span data-i18n="btn_quote">Free Quote</span></a>
      <button type="button" class="xl:hidden btn btn-outline btn-sm" id="menu-toggle" aria-expanded="false" aria-controls="mobile-menu" data-i18n-aria="n_menu" aria-label="Menu">${icon('menu')}</button>
    </div></div>
    <div class="mobile-menu xl:hidden" id="mobile-menu"><nav class="container-x py-2" aria-label="Mobile">${links('')}
      <a class="btn btn-primary btn-block my-3" href="estimator.html"><span data-i18n="btn_quote">Free Quote</span></a></nav></div>
  </header>`;

  const footer = `
  <footer class="footer mt-0"><div class="container-x py-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
    <div><div class="font-head font-extrabold text-white text-xl mb-2">Rana <span class="text-accent-light">Movers</span></div>
      <p class="text-sm leading-relaxed" data-i18n="ft_about">Lahore's fixed-price packers and movers. Careful packing, trained crews and honest quotes for homes, offices and inter-city moves.</p>
      <div class="flex gap-3 mt-4">
        <a href="${CONFIG.social.facebook}" aria-label="Facebook" rel="noopener" target="_blank" class="icon-bubble !w-10 !h-10 !rounded-full">${icon('fb')}</a>
        <a href="${CONFIG.social.instagram}" aria-label="Instagram" rel="noopener" target="_blank" class="icon-bubble !w-10 !h-10 !rounded-full">${icon('ig')}</a>
        <a href="${CONFIG.social.youtube}" aria-label="YouTube" rel="noopener" target="_blank" class="icon-bubble !w-10 !h-10 !rounded-full">${icon('yt')}</a></div></div>
    <div><h3 data-i18n="ft_links">Quick links</h3><ul class="text-sm">${NAV.map(([h, k, l]) => `<li><a href="${h}" data-i18n="${k}">${l}</a></li>`).join('')}</ul></div>
    <div><h3 data-i18n="ft_services">Services</h3><ul class="text-sm">
      <li><a href="services.html#house" data-i18n="sv_house">House Shifting</a></li><li><a href="services.html#office" data-i18n="sv_office">Office Relocation</a></li>
      <li><a href="services.html#packing" data-i18n="sv_packing">Packing & Unpacking</a></li><li><a href="services.html#car" data-i18n="sv_car">Car Carrier</a></li>
      <li><a href="services.html#storage" data-i18n="sv_storage">Storage & Warehousing</a></li><li><a href="services.html#intercity" data-i18n="sv_intercity">Inter-city Shifting</a></li></ul></div>
    <div><h3 data-i18n="ft_contact">Contact</h3><ul class="text-sm">
      <li class="flex gap-2">${icon('pin')}<span data-i18n="ft_addr">Dharampura, Lahore, Pakistan</span></li>
      <li class="flex gap-2">${icon('users')}<span><span data-i18n="c_person">Contact person</span>: <span data-i18n="c_person_name">${esc(CONFIG.owner)}</span></span></li>
      <li class="flex gap-2">${icon('phone')}<a href="tel:${CONFIG.phoneTel}" class="ltr-num">${CONFIG.phoneDisplay}</a></li>
      <li class="flex gap-2">${icon('whatsapp')}<a href="${waLink('Hello Rana Movers, I need help with a move.')}" target="_blank" rel="noopener">WhatsApp</a></li>
      <li class="flex gap-2">${icon('mail')}<a href="mailto:${CONFIG.email}">${esc(CONFIG.email)}</a></li>
      <li class="flex gap-2">${icon('clock')}<span><span data-i18n="ft_h1">Mon–Sat: 8:00 AM – 9:00 PM</span><br><span data-i18n="ft_h2">Sunday: 10:00 AM – 6:00 PM</span></span></li></ul></div>
  </div>
  <div class="border-t border-white/10"><div class="container-x py-5 text-xs flex flex-wrap gap-3 justify-between">
    <span>© <span id="yr"></span> Rana Movers. <span data-i18n="ft_rights">All rights reserved.</span></span>
    <span><a href="admin.html">Admin</a> · <a href="sitemap.xml">Sitemap</a></span></div></div></footer>`;

  const floats = `
  <a class="wa-float" href="${waLink('Hello Rana Movers, I would like a quote for shifting.')}" target="_blank" rel="noopener" data-i18n-aria="btn_whatsapp_us" aria-label="Chat on WhatsApp">${icon('whatsapp')}</a>
  <nav class="mobile-bar" aria-label="Quick contact">
    <a href="tel:${CONFIG.phoneTel}">${icon('phone')}<span data-i18n="bar_call">Call</span></a>
    <a class="w" href="${waLink('Hello Rana Movers, I would like a quote for shifting.')}" target="_blank" rel="noopener">${icon('whatsapp')}<span>WhatsApp</span></a>
    <a class="q" href="estimator.html">${icon('calc')}<span data-i18n="bar_quote">Quote</span></a>
  </nav>`;

  const h = $('#site-header'), f = $('#site-footer');
  if (h) h.innerHTML = header;
  if (f) f.innerHTML = footer;
  document.body.insertAdjacentHTML('beforeend', floats);
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  const mt = $('#menu-toggle'), mm = $('#mobile-menu');
  if (mt && mm) {
    mt.addEventListener('click', () => { const o = mm.classList.toggle('open'); mt.setAttribute('aria-expanded', o); mt.innerHTML = icon(o ? 'x' : 'menu'); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && mm.classList.contains('open')) { mm.classList.remove('open'); mt.setAttribute('aria-expanded', 'false'); mt.innerHTML = icon('menu'); mt.focus(); } });
  }
  const lt = $('#lang-toggle'); if (lt) lt.addEventListener('click', () => setLang(LANG === 'ur' ? 'en' : 'ur'));
  const hd = $('.site-header');
  const onScroll = () => hd && hd.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
}

/* =========================================================
   5. UI BEHAVIOUR
   ========================================================= */
function initReveal() {
  const els = $$('.reveal');
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0, rootMargin: '0px 0px 0px 0px' });
  els.forEach(e => io.observe(e));
  // Failsafe: never leave content invisible (fast scrolls, tall blocks, background tabs)
  setTimeout(() => els.forEach(e => e.classList.add('in')), 2500);
  window.addEventListener('scroll', () => els.forEach(e => { if (e.getBoundingClientRect().top < innerHeight) e.classList.add('in'); }), { passive: true });
}
function initCounters() {
  const els = $$('.count'); if (!els.length) return;
  const run = el => {
    const target = parseFloat(el.dataset.target), suf = el.dataset.suffix || '', dur = 1600, t0 = performance.now();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = target.toLocaleString('en-US') + suf; return; }
    const tick = now => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(target * e).toLocaleString('en-US') + suf; if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  if (!('IntersectionObserver' in window)) { els.forEach(run); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: 0.4 });
  els.forEach(e => io.observe(e));
}
function initDates() { $$('input[type="date"]').forEach(i => { i.min = todayISO(); }); }

/* ---- Reviews carousel (+ local reviews from localStorage) ---- */
function renderReviews() {
  const track = $('#reviews-track'); if (!track) return;
  const all = store.get(KEYS.reviews, []).concat(SAMPLE_REVIEWS);
  track.innerHTML = all.map(r => `
    <article class="card" tabindex="0" aria-label="${esc(r.name)}">
      <div class="stars" aria-label="${r.stars} / 5">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</div>
      <p class="mt-3 text-body">“${esc(r.text)}”</p>
      <div class="mt-4 flex items-center gap-3"><span class="icon-bubble !w-10 !h-10 !rounded-full font-bold" aria-hidden="true">${esc(r.name.charAt(0))}</span>
      <div><div class="font-bold text-navy text-sm">${esc(r.name)}</div><div class="text-xs text-muted">${esc(r.area || 'Lahore')}</div></div></div>
    </article>`).join('');
}
function initCarousel() {
  const track = $('#reviews-track'); if (!track) return;
  const step = () => (track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width + 16 : 300) * (LANG === 'ur' ? -1 : 1);
  const move = dir => { const max = track.scrollWidth - track.clientWidth; const atEnd = Math.abs(track.scrollLeft) >= max - 4; if (dir > 0 && atEnd) track.scrollTo({ left: 0 }); else track.scrollBy({ left: step() * dir }); };
  $('#rev-next') && $('#rev-next').addEventListener('click', () => move(1));
  $('#rev-prev') && $('#rev-prev').addEventListener('click', () => move(-1));
  let paused = false;
  ['mouseenter', 'focusin', 'touchstart'].forEach(ev => track.addEventListener(ev, () => paused = true, { passive: true }));
  ['mouseleave', 'focusout'].forEach(ev => track.addEventListener(ev, () => paused = false));
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => { if (!paused && !document.hidden) move(1); }, 6000);
}

/* =========================================================
   6. FORMS
   ========================================================= */
function fieldOf(el) { return el.closest('.field') || el.parentElement; }
function setErr(el, msgKey) {
  const f = fieldOf(el); let e = $('.err', f);
  if (!e) { e = document.createElement('span'); e.className = 'err'; e.setAttribute('role', 'alert'); f.appendChild(e); }
  if (msgKey) { e.textContent = t(msgKey); f.classList.add('has-err'); el.classList.add('invalid'); el.setAttribute('aria-invalid', 'true'); }
  else { f.classList.remove('has-err'); el.classList.remove('invalid'); el.removeAttribute('aria-invalid'); }
}
function validate(scope) {
  let ok = true, first = null;
  $$('input,select,textarea', scope).forEach(el => {
    if (el.closest('[hidden]') || el.disabled || el.type === 'radio' || el.type === 'checkbox') return;
    let k = '';
    const v = (el.value || '').trim();
    if (el.required && !v) k = 'v_required';
    else if (v && el.type === 'tel' && digits(v).length < 10) k = 'v_phone';
    else if (v && el.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) k = 'v_email';
    setErr(el, k);
    if (k) { ok = false; if (!first) first = el; }
  });
  if (first) first.focus();
  return ok;
}
document.addEventListener('input', e => { if (e.target.classList && e.target.classList.contains('invalid')) setErr(e.target, ''); });

/* Save a lead (quote / estimate / contact) for the admin panel. */
function saveLead(lead) {
  const leads = store.get(KEYS.leads, []);
  lead.id = 'L' + Date.now().toString(36).toUpperCase();
  lead.createdAt = new Date().toISOString();
  lead.status = 'New';
  leads.unshift(lead);
  store.set(KEYS.leads, leads);
  return lead;
}
/* Optional Formspree / backend hook – see CONFIG.formEndpoint */
function sendToBackend(payload) {
  if (!CONFIG.formEndpoint) return Promise.resolve(false);
  return fetch(CONFIG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) })
    .then(r => r.ok).catch(() => false);
}
/* Opens WhatsApp (must run inside the click/submit handler to avoid popup blockers) + renders fallbacks */
function dispatchMessage(container, { subject, message, payload }) {
  sendToBackend(Object.assign({ subject }, payload));
  const wa = waLink(message), mail = mailLink(subject, message);
  window.open(wa, '_blank', 'noopener');
  if (container) {
    container.hidden = false;
    container.innerHTML = `<div class="notice notice-ok" role="status"><strong>${t('sent_ok')}</strong><p class="mt-1">${t('sent_hint')}</p>
      <div class="flex flex-wrap gap-2 mt-3"><a class="btn btn-wa btn-sm" href="${wa}" target="_blank" rel="noopener">${icon('whatsapp')} ${t('btn_open_wa')}</a>
      <a class="btn btn-outline btn-sm" href="${mail}">${icon('mail')} ${t('btn_send_email')}</a></div></div>`;
    container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}
const val = (form, n) => ((form.elements[n] && form.elements[n].value) || '').trim();

function initForms() {
  // ---- Quick quote (home hero) ----
  $$('form[data-form="quote"]').forEach(form => form.addEventListener('submit', e => {
    e.preventDefault(); if (!validate(form)) return;
    const d = { name: val(form, 'name'), phone: val(form, 'phone'), service: val(form, 'service'), from: val(form, 'from'), to: val(form, 'to'), date: val(form, 'date') };
    saveLead({ type: 'Quote', name: d.name, phone: d.phone, details: `${d.service}: ${d.from} → ${d.to}${d.date ? ' on ' + d.date : ''}` });
    const msg = `Hello Rana Movers 👋\nI'd like a FREE QUOTE.\n\nName: ${d.name}\nPhone: ${d.phone}\nService: ${d.service}\nFrom: ${d.from}\nTo: ${d.to}\nPreferred date: ${d.date || 'Flexible'}`;
    dispatchMessage($('.form-result', form), { subject: 'Free quote request – ' + d.name, message: msg, payload: Object.assign({ form: 'quote' }, d) });
    form.reset();
  }));
  // ---- Contact ----
  $$('form[data-form="contact"]').forEach(form => form.addEventListener('submit', e => {
    e.preventDefault(); if (!validate(form)) return;
    const d = { name: val(form, 'name'), phone: val(form, 'phone'), email: val(form, 'email'), message: val(form, 'message') };
    saveLead({ type: 'Contact', name: d.name, phone: d.phone, details: d.message });
    const msg = `Hello Rana Movers 👋\n\nName: ${d.name}\nPhone: ${d.phone}\nEmail: ${d.email || '-'}\n\n${d.message}`;
    dispatchMessage($('.form-result', form), { subject: 'Website enquiry – ' + d.name, message: msg, payload: Object.assign({ form: 'contact' }, d) });
    form.reset();
  }));
  // ---- Review ----
  $$('form[data-form="review"]').forEach(form => form.addEventListener('submit', e => {
    e.preventDefault(); if (!validate(form)) return;
    const list = store.get(KEYS.reviews, []);
    list.unshift({ name: val(form, 'name'), area: val(form, 'area') || 'Lahore', stars: parseInt(val(form, 'stars'), 10) || 5, text: val(form, 'text') });
    store.set(KEYS.reviews, list); renderReviews(); form.reset();
    const r = $('.form-result', form); if (r) { r.hidden = false; r.innerHTML = `<div class="notice notice-ok" role="status">${t('review_thanks')}</div>`; }
  }));
}

/* =========================================================
   7a. ESTIMATOR
   ========================================================= */
function readEstimate(form) {
  const g = n => (form.elements[n] ? form.elements[n].value : '');
  const c = n => form.elements[n] && form.elements[n].checked;
  return { mtype: g('mtype'), size: g('size'), fromCity: g('fromCity'), toCity: g('toCity'), fromArea: g('fromArea').trim(), toArea: g('toArea').trim(),
    localDist: g('localDist') || 'city', floorFrom: Math.max(0, parseInt(g('floorFrom'), 10) || 0), liftFrom: g('liftFrom'),
    floorTo: Math.max(0, parseInt(g('floorTo'), 10) || 0), liftTo: g('liftTo'), packing: c('ex_packing'), dismantle: c('ex_dismantle'),
    storage: c('ex_storage'), weeks: Math.max(1, parseInt(g('weeks'), 10) || 1), insurance: c('ex_insurance'), moveDate: g('moveDate') };
}
function calcEstimate(d) {
  const S = RATES.sizes[d.mtype] && RATES.sizes[d.mtype][d.size]; if (!S) return null;
  const inter = d.fromCity !== d.toCity, km = inter ? cityDistance(d.fromCity, d.toCity) : 0;
  const move = inter ? S.base * RATES.intercityBaseFactor + km * S.perKm : S.base * (RATES.localDistance[d.localDist] || 1);
  const floorCost = (f, lift) => f > 0 ? (lift === 'yes' ? RATES.liftFlat : f * S.floorRate) : 0;
  const floors = floorCost(d.floorFrom, d.liftFrom) + floorCost(d.floorTo, d.liftTo);
  const X = RATES.extras;
  const packing = d.packing ? Math.max(X.packingMin, move * X.packingPct) : 0;
  const dismantle = d.dismantle ? X.dismantle[d.mtype] : 0;
  const storage = d.storage ? Math.max(X.storageWeeklyMin, S.base * X.storageWeeklyPct) * d.weeks : 0;
  const subtotal = move + floors + packing + dismantle + storage;
  const insurance = d.insurance ? Math.max(X.insuranceMin, subtotal * X.insurancePct) : 0;
  const mid = subtotal + insurance, r = RATES.roundTo;
  return { inter, km, low: Math.round(mid * RATES.rangeLow / r) * r, high: Math.round(mid * RATES.rangeHigh / r) * r, label: S.label };
}
function estimateText(d, est) {
  const ex = [d.packing && 'Packing', d.dismantle && 'Dismantling', d.storage && `Storage (${d.weeks} wk)`, d.insurance && 'Insurance'].filter(Boolean).join(', ') || 'None';
  return `Property: ${est.label} (${d.mtype})\nFrom: ${d.fromArea ? d.fromArea + ', ' : ''}${d.fromCity} (floor ${d.floorFrom}, lift: ${d.liftFrom})\nTo: ${d.toArea ? d.toArea + ', ' : ''}${d.toCity} (floor ${d.floorTo}, lift: ${d.liftTo})${est.inter ? `\nDistance: approx ${est.km} km` : ''}\nExtras: ${ex}${d.moveDate ? '\nPreferred date: ' + d.moveDate : ''}`;
}
function initEstimator() {
  const form = $('#est-form'); if (!form) return;
  const steps = $$('.wiz-step', form), total = steps.length; let cur = 1;
  const bar = $('#est-bar'), dots = $$('#est-dots span');
  const show = n => {
    cur = n; steps.forEach((s, i) => s.classList.toggle('active', i + 1 === n));
    if (bar) bar.style.width = (n / total * 100) + '%';
    $('#est-progress').setAttribute('aria-valuenow', n);
    dots.forEach((d, i) => d.classList.toggle('on', i + 1 <= n));
    $('#est-back').hidden = n === 1; $('#est-next').hidden = n === total;
    if (n === total) renderResult();
    $('#est-wrap').scrollIntoView({ behavior: 'smooth', block: 'start' });
    const h = steps[n - 1].querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  };
  const stepErr = msg => { const e = $('#est-err'); e.hidden = !msg; e.textContent = msg ? t(msg) : ''; return !msg; };
  const check = n => {
    const d = readEstimate(form);
    if (n === 1) return stepErr(!d.mtype ? 'e_err_type' : !d.size ? 'e_err_size' : '');
    if (n === 2) return stepErr(!d.fromCity || !d.toCity ? 'e_err_city' : '');
    return stepErr('');
  };
  $('#est-next').addEventListener('click', () => { if (check(cur)) show(cur + 1); });
  $('#est-back').addEventListener('click', () => { stepErr(''); show(cur - 1); });

  // dynamic bits
  $$('input[name="mtype"]', form).forEach(r => r.addEventListener('change', () => {
    $('#sizes-home').hidden = r.value !== 'home'; $('#sizes-office').hidden = r.value !== 'office';
    $$('input[name="size"]', form).forEach(s => s.checked = false); stepErr('');
  }));
  const route = () => {
    const a = form.elements.fromCity.value, b = form.elements.toCity.value, same = a && b && a === b;
    $('#local-dist').hidden = !same;
    const note = $('#inter-note'); note.hidden = !(a && b && !same);
    if (a && b && !same) note.textContent = t('e_inter_note').replace('{km}', cityDistance(a, b));
  };
  form.elements.fromCity.addEventListener('change', route); form.elements.toCity.addEventListener('change', route);
  form.elements.ex_storage.addEventListener('change', e => { $('#weeks-wrap').hidden = !e.target.checked; });

  function renderResult() {
    const d = readEstimate(form), est = calcEstimate(d); if (!est) return;
    $('#est-amt').textContent = fmtPKR(est.low) + ' – ' + fmtPKR(est.high).replace('PKR ', '');
    $('#est-sum').innerHTML = [
      `<li>${icon('box')} <span>${esc(est.label)}</span></li>`,
      `<li>${icon('route')} <span>${esc(d.fromCity)} → ${esc(d.toCity)}${est.inter ? ` (~${est.km} km)` : ''}</span></li>`,
      `<li>${icon('building')} <span>${t('e_floor_from')}: ${d.floorFrom} (${d.liftFrom === 'yes' ? t('e_lift') : t('e_nolift')}) · ${t('e_floor_to')}: ${d.floorTo} (${d.liftTo === 'yes' ? t('e_lift') : t('e_nolift')})</span></li>`,
      `<li>${icon('check')} <span>${[d.packing && t('e_x_pack'), d.dismantle && t('e_x_dis'), d.storage && t('e_x_stor'), d.insurance && t('e_x_ins')].filter(Boolean).join(' · ') || t('e_no_extras')}</span></li>`
    ].join('');
    form.dataset.est = JSON.stringify({ d, est });
  }
  document.addEventListener('langchange', () => { route(); if (cur === total) renderResult(); });

  // Enter key: next step (or send on the last step) instead of reloading the page
  form.addEventListener('submit', e => { e.preventDefault(); if (cur === total) $('#est-send-btn').click(); else $('#est-next').click(); });
  $('#est-send-btn').addEventListener('click', () => {
    const f = $('#est-send'); if (!validate(f)) return;
    const { d, est } = JSON.parse(form.dataset.est || '{}'); if (!est) return;
    const name = val(form, 'cname'), phone = val(form, 'cphone');
    const range = `${fmtPKR(est.low)} – ${fmtPKR(est.high)}`;
    saveLead({ type: 'Estimate', name, phone, details: `${est.label}, ${d.fromCity} → ${d.toCity}, ${range}` });
    const msg = `Hello Rana Movers 👋\nI used your online ESTIMATOR.\n\nName: ${name}\nPhone: ${phone}\n\n${estimateText(d, est)}\n\nEstimated range: ${range}\n(Estimate only – I'd like a free survey to confirm.)`;
    dispatchMessage($('#est-sent'), { subject: 'Price estimate – ' + name, message: msg, payload: { form: 'estimate', name, phone, range, detail: estimateText(d, est) } });
  });
  show(1); route();
}

/* =========================================================
   7b. BOOKING
   ========================================================= */
function makeRef() {
  const used = new Set(store.get(KEYS.bookings, []).map(b => b.ref)); let ref;
  do { ref = 'BK-' + todayISO().replace(/-/g, '') + '-' + String(Math.floor(1000 + Math.random() * 9000)); } while (used.has(ref));
  return ref;
}
function initBooking() {
  const form = $('#booking-form'); if (!form) return;
  const svc = new URLSearchParams(location.search).get('service'); if (svc && form.elements.service) { const m = [...form.elements.service.options].find(o => o.value.toLowerCase().startsWith(svc.toLowerCase())); if (m) form.elements.service.value = m.value; }
  form.addEventListener('submit', e => {
    e.preventDefault(); if (!validate(form)) return;
    const b = { ref: makeRef(), name: val(form, 'name'), phone: val(form, 'phone'), email: val(form, 'email'), service: val(form, 'service'), date: val(form, 'date'), slot: val(form, 'slot'),
      from: val(form, 'from'), to: val(form, 'to'), notes: val(form, 'notes'), status: 'New', createdAt: new Date().toISOString() };
    b.timeline = [{ stage: 'Confirmed', ts: b.createdAt }];
    const list = store.get(KEYS.bookings, []); list.unshift(b); store.set(KEYS.bookings, list);
    const msg = `Hello Rana Movers 👋\nNEW BOOKING – Ref ${b.ref}\n\nName: ${b.name}\nPhone: ${b.phone}\nService: ${b.service}\nDate: ${b.date}\nTime slot: ${b.slot}\nFrom: ${b.from}\nTo: ${b.to}\nInventory / notes: ${b.notes || '-'}`;
    sendToBackend({ form: 'booking', ref: b.ref, message: msg });
    const wa = waLink(msg), mail = mailLink('Booking ' + b.ref, msg);
    form.hidden = true;
    const c = $('#booking-done'); c.hidden = false;
    c.innerHTML = `
      <div class="text-center"><div class="icon-bubble mx-auto !w-16 !h-16 !rounded-full !bg-soft !text-ok">${icon('check')}</div>
      <h2 class="h-lg mt-4" data-i18n-dyn>${t('b_done_title')}</h2><p class="text-muted mt-1">${t('b_done_sub')}</p>
      <div class="my-6 inline-block rounded-[var(--radius)] bg-soft border border-dashed border-[var(--line-2)] px-6 py-4"><div class="text-sm text-muted">${t('b_ref')}</div><div class="font-head font-extrabold text-2xl text-navy ltr-num" id="ref-val">${b.ref}</div></div></div>
      <dl class="grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm card !bg-soft">
        <div><dt class="text-muted">${t('b_name')}</dt><dd class="font-semibold">${esc(b.name)}</dd></div><div><dt class="text-muted">${t('b_phone')}</dt><dd class="font-semibold ltr-num">${esc(b.phone)}</dd></div>
        <div><dt class="text-muted">${t('b_service')}</dt><dd class="font-semibold">${esc(b.service)}</dd></div><div><dt class="text-muted">${t('b_when')}</dt><dd class="font-semibold">${esc(b.date)} · ${esc(b.slot)}</dd></div>
        <div class="sm:col-span-2"><dt class="text-muted">${t('b_from')} → ${t('b_to')}</dt><dd class="font-semibold">${esc(b.from)} → ${esc(b.to)}</dd></div></dl>
      <div class="flex flex-wrap gap-3 justify-center mt-6">
        <a class="btn btn-wa" href="${wa}" target="_blank" rel="noopener">${icon('whatsapp')} ${t('b_send_wa')}</a>
        <a class="btn btn-outline" href="${mail}">${icon('mail')} ${t('btn_send_email')}</a>
        <a class="btn btn-navy" href="track.html?ref=${encodeURIComponent(b.ref)}">${icon('search')} ${t('b_track_it')}</a>
        <button type="button" class="btn btn-outline no-print" onclick="window.print()">${t('b_print')}</button></div>
      <p class="form-note text-center mt-4">${t('b_save_note')}</p>`;
    window.open(wa, '_blank', 'noopener');
    c.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

/* =========================================================
   7c. TRACKING
   ========================================================= */
const STAGES = ['Confirmed', 'Packing', 'In Transit', 'Delivered'];
const stageKey = s => 'st_' + s.replace(/\s/g, '');
function fmtTs(iso) { try { return new Date(iso).toLocaleString(LANG === 'ur' ? 'ur-PK' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return iso; } }
function seedDemoBooking() {
  const list = store.get(KEYS.bookings, []); if (list.some(b => b.ref === 'BK-DEMO-1001')) return;
  const now = Date.now(), h = x => new Date(now - x * 3600e3).toISOString();
  list.push({ ref: 'BK-DEMO-1001', name: 'Demo Customer', phone: '03001234567', email: '', service: 'House Shifting', date: todayISO(), slot: 'Morning (8–11 AM)', from: 'Johar Town, Lahore', to: 'DHA Phase 6, Lahore', notes: 'Demo record for testing tracking', status: 'Confirmed', demo: true, createdAt: h(30),
    timeline: [{ stage: 'Confirmed', ts: h(30) }, { stage: 'Packing', ts: h(5) }, { stage: 'In Transit', ts: h(1) }] });
  store.set(KEYS.bookings, list);
}
function renderTrack(b) {
  const done = {}; (b.timeline || []).forEach(x => done[x.stage] = x.ts);
  const idx = Math.max(-1, ...STAGES.map((s, i) => done[s] ? i : -1));
  const li = STAGES.map((s, i) => {
    const cls = i < idx || (i === idx && s === 'Delivered') ? 'done' : (i === idx ? 'current' : '');
    const mark = cls === 'done' ? icon('check') : (i + 1);
    return `<li class="${cls}"><span class="dot">${mark}</span><div><div class="font-bold text-navy">${t(stageKey(s))}</div><div class="ts">${done[s] ? fmtTs(done[s]) : t('t_pending')}</div></div></li>`;
  }).join('');
  return `<div class="card"><div class="flex flex-wrap justify-between gap-2 mb-5"><div><div class="text-sm text-muted">${t('b_ref')}</div><div class="font-head font-extrabold text-xl text-navy ltr-num">${esc(b.ref)}</div></div>
    <div class="text-sm text-muted sm:text-end"><div>${esc(b.service)} · ${esc(b.date)}</div><div>${esc(b.from)} → ${esc(b.to)}</div></div></div>
    ${b.status === 'Cancelled' ? `<div class="notice notice-err mb-4">${t('t_cancelled')}</div>` : ''}<ol class="tracker" aria-label="${t('t_progress')}">${li}</ol>
    <p class="form-note mt-5">${t('t_help')} <a class="underline font-semibold" href="tel:${CONFIG.phoneTel}">${CONFIG.phoneDisplay}</a></p></div>`;
}
function initTrack() {
  const form = $('#track-form'); if (!form) return;
  seedDemoBooking();
  const out = $('#track-result');
  const run = () => {
    if (!validate(form)) return;
    const ref = val(form, 'ref').toUpperCase().replace(/\s/g, ''), ph = digits(val(form, 'phone')).slice(-10);
    const b = store.get(KEYS.bookings, []).find(x => x.ref.toUpperCase() === ref && digits(x.phone).slice(-10) === ph);
    out.hidden = false;
    out.innerHTML = b ? renderTrack(b) : `<div class="notice notice-err" role="alert">${t('t_notfound')}</div>`;
    out.dataset.ref = b ? b.ref : '';
  };
  form.addEventListener('submit', e => { e.preventDefault(); run(); });
  document.addEventListener('langchange', () => { if (!out.hidden && out.dataset.ref !== undefined) run(); });
  const q = new URLSearchParams(location.search).get('ref'); if (q) { form.elements.ref.value = q; const bk = store.get(KEYS.bookings, []).find(x => x.ref === q); if (bk) form.elements.phone.value = bk.phone; }
}

/* =========================================================
   7d. ADMIN (DEMO ONLY – NOT SECURE)
   The password sits in this file, so anyone can read it via "View source".
   Real admin = server-side login. Change this value, but treat it as a toy.
   ========================================================= */
const ADMIN_PASSWORD = 'rana@2026';   // DEMO ONLY – change me

function csvCell(v) { let s = String(v == null ? '' : v); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }
function downloadCSV(name, rows) {
  const blob = new Blob(['﻿' + rows.map(r => r.map(csvCell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function initAdmin() {
  const gate = $('#admin-gate'); if (!gate) return;
  const panel = $('#admin-panel');
  const unlock = () => { gate.hidden = true; panel.hidden = false; renderAdmin(); };
  if (sessionStorage.getItem('rm_admin') === '1') unlock();
  $('#admin-form').addEventListener('submit', e => {
    e.preventDefault();
    if ($('#admin-pass').value === ADMIN_PASSWORD) { try { sessionStorage.setItem('rm_admin', '1'); } catch (x) {} unlock(); }
    else { const er = $('#admin-err'); er.hidden = false; er.textContent = 'Wrong password.'; }
  });
  $('#admin-logout').addEventListener('click', () => { try { sessionStorage.removeItem('rm_admin'); } catch (x) {} location.reload(); });
  $$('.tab-btn').forEach(b => b.addEventListener('click', () => { $$('.tab-btn').forEach(x => x.setAttribute('aria-selected', x === b)); $$('.tab-panel').forEach(p => p.hidden = p.id !== b.dataset.tab); }));
  $('#csv-bookings').addEventListener('click', () => { const l = store.get(KEYS.bookings, []); downloadCSV('bookings.csv', [['Ref', 'Created', 'Name', 'Phone', 'Email', 'Service', 'Move date', 'Slot', 'From', 'To', 'Notes', 'Status', 'Tracking']].concat(l.map(b => [b.ref, b.createdAt, b.name, b.phone, b.email, b.service, b.date, b.slot, b.from, b.to, b.notes, b.status, (b.timeline || []).map(x => x.stage + ' @ ' + x.ts).join(' | ')]))); });
  $('#csv-leads').addEventListener('click', () => { const l = store.get(KEYS.leads, []); downloadCSV('leads.csv', [['ID', 'Created', 'Type', 'Name', 'Phone', 'Details', 'Status']].concat(l.map(x => [x.id, x.createdAt, x.type, x.name, x.phone, x.details, x.status]))); });
  $('#clear-demo').addEventListener('click', () => { if (confirm('Delete ALL demo bookings, leads and reviews stored in this browser?')) { [KEYS.bookings, KEYS.leads, KEYS.reviews].forEach(k => localStorage.removeItem(k)); renderAdmin(); } });

  function renderAdmin() {
    const bk = store.get(KEYS.bookings, []), ld = store.get(KEYS.leads, []);
    $('#cnt-b').textContent = bk.length; $('#cnt-l').textContent = ld.length;
    const bs = ['New', 'Contacted', 'Confirmed', 'Completed', 'Cancelled'], ls = ['New', 'Contacted', 'Won', 'Lost'];
    const opts = (arr, cur) => arr.map(s => `<option ${s === cur ? 'selected' : ''}>${s}</option>`).join('');
    $('#tb-bookings').innerHTML = bk.length ? bk.map((b, i) => {
      const last = (b.timeline || []).slice(-1)[0];
      return `<tr><td class="font-mono text-xs">${esc(b.ref)}${b.demo ? ' <span class="pill">demo</span>' : ''}<div class="text-muted">${esc(fmtTs(b.createdAt))}</div></td>
      <td><strong>${esc(b.name)}</strong><br><a class="underline" href="tel:${esc(b.phone)}">${esc(b.phone)}</a></td>
      <td>${esc(b.service)}<br><span class="text-muted">${esc(b.date)} · ${esc(b.slot)}</span></td><td>${esc(b.from)}<br>→ ${esc(b.to)}</td>
      <td class="max-w-[180px]">${esc(b.notes || '-')}</td>
      <td><select data-bs="${i}" aria-label="Booking status">${opts(bs, b.status)}</select></td>
      <td><select data-ts="${i}" aria-label="Tracking stage">${opts(STAGES, last ? last.stage : 'Confirmed')}</select> <button class="btn btn-navy btn-sm !py-1" data-tu="${i}">Update</button>
      <div class="text-muted text-xs mt-1">${last ? esc(last.stage + ' · ' + fmtTs(last.ts)) : ''}</div></td></tr>`;
    }).join('') : '<tr><td colspan="7" class="text-center text-muted py-8">No bookings yet. Make one on the Booking page.</td></tr>';
    $('#tb-leads').innerHTML = ld.length ? ld.map((x, i) => `<tr><td class="text-xs">${esc(fmtTs(x.createdAt))}</td><td><span class="pill">${esc(x.type)}</span></td><td><strong>${esc(x.name)}</strong></td>
      <td><a class="underline" href="tel:${esc(x.phone)}">${esc(x.phone)}</a></td><td class="max-w-[320px]">${esc(x.details)}</td>
      <td><select data-ls="${i}" aria-label="Lead status">${opts(ls, x.status)}</select></td></tr>`).join('') : '<tr><td colspan="6" class="text-center text-muted py-8">No leads yet.</td></tr>';
    $$('[data-bs]').forEach(s => s.onchange = () => { const l = store.get(KEYS.bookings, []); l[s.dataset.bs].status = s.value; store.set(KEYS.bookings, l); });
    $$('[data-ls]').forEach(s => s.onchange = () => { const l = store.get(KEYS.leads, []); l[s.dataset.ls].status = s.value; store.set(KEYS.leads, l); });
    $$('[data-tu]').forEach(btn => btn.onclick = () => {
      const i = btn.dataset.tu, stage = $(`[data-ts="${i}"]`).value, l = store.get(KEYS.bookings, []), b = l[i];
      b.timeline = (b.timeline || []).filter(x => x.stage !== stage);
      // keep earlier stages stamped so the customer sees a full history
      STAGES.slice(0, STAGES.indexOf(stage)).forEach(s => { if (!b.timeline.some(x => x.stage === s)) b.timeline.push({ stage: s, ts: new Date().toISOString() }); });
      b.timeline.push({ stage, ts: new Date().toISOString() });
      b.timeline.sort((a, c) => STAGES.indexOf(a.stage) - STAGES.indexOf(c.stage));
      store.set(KEYS.bookings, l); renderAdmin();
    });
  }
}

/* =========================================================
   INIT
   ========================================================= */

/* ---------- 7. Interactive touches: scroll progress, cursor-lit cards ---------- */
/* Small side-view truck, reused by every road strip, the route and the scroll bar. Motion is CSS (style.css). */
function truckSVG() {
  const wheel = cx => `<circle cx="${cx}" cy="46" r="8.5" fill="var(--tyre)"/><g class="wh"><circle cx="${cx}" cy="46" r="4" fill="var(--hub)"/><path d="M${cx} 42.5v7M${cx - 3.5} 46h7" stroke="var(--tyre)" stroke-width="1.6"/></g>`;
  return '<svg viewBox="0 0 112 58" aria-hidden="true" focusable="false"><g class="rb">' +
    '<rect x="1" y="6" width="70" height="36" rx="4" fill="var(--truck-body)" stroke="var(--head)" stroke-width="2"/>' +
    '<rect x="1" y="30" width="70" height="6" fill="var(--accent)"/>' +
    '<path d="M71 16h20l15 14v12H71z" fill="var(--accent-hover)"/><path d="M77 21h11l9 9H77z" fill="var(--glass)"/>' +
    '<rect x="68" y="42" width="40" height="4" rx="2" fill="var(--head)"/></g>' + wheel(20) + wheel(52) + wheel(90) + '</svg>';
}
function initTrucks() { $$('[data-truck]').forEach(el => { if (!el.firstChild) el.innerHTML = truckSVG(); }); }

/* How it works: scroll drives the truck along the route and lights each stop */
function initRoute() {
  const route = $('#route'); if (!route) return;
  const truck = $('.route-truck', route), stops = $$('.stop', route), cards = $$('.steps > li');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tick = false;
  const paint = () => {
    tick = false;
    const r = route.getBoundingClientRect(), w = r.width; if (!w) return;
    let p = (innerHeight * 0.85 - r.top) / (innerHeight * 0.55); p = Math.max(0, Math.min(1, p));
    if (still) p = 1;
    const centre = 0.125 + 0.75 * p;                       // 0..1 across the route, from stop one to stop four
    route.style.setProperty('--p', p);
    route.style.setProperty('--tx', (centre * w - 48) * (document.documentElement.dir === 'rtl' ? -1 : 1) + 'px');
    stops.forEach((s, i) => { const on = centre >= (parseFloat(s.style.getPropertyValue('--at')) / 100) - 0.005; s.classList.toggle('on', on); if (cards[i]) cards[i].classList.toggle('on', on); });
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(paint); } }, { passive: true });
  addEventListener('resize', paint); paint();
}

/* Inner page heroes get the same road */
function initHeroRoads() {
  $$('.page-hero').forEach(h => { if (h.querySelector('.road-strip')) return; h.insertAdjacentHTML('beforeend', '<div class="road-strip" aria-hidden="true"><span class="lane"></span><span class="rt" data-truck></span></div>'); });
}

function initFx() {
  const bar = document.createElement('div'); bar.className = 'scroll-progress'; bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<i class="fill"></i><span class="sp-truck">' + truckSVG() + '</span>'; document.body.appendChild(bar);
  let tick = false;
  const paint = () => {
    const h = document.documentElement.scrollHeight - innerHeight, p = h > 0 ? Math.min(1, scrollY / h) : 0, rtl = document.documentElement.dir === 'rtl';
    bar.classList.add('moving'); clearTimeout(bar._t); bar._t = setTimeout(() => bar.classList.remove('moving'), 160); bar.style.setProperty('--sp', p); bar.style.setProperty('--sx', (p * (innerWidth - 34) * (rtl ? -1 : 1)) + 'px'); tick = false;
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(paint); } }, { passive: true }); paint();
  document.addEventListener('pointermove', e => {
    const c = e.target.closest && e.target.closest('.card-hover'); if (!c) return;
    const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
}

document.addEventListener('DOMContentLoaded', () => {
  buildLayout(); paintIcons(); initDates();
  renderReviews(); initCarousel(); initForms(); initEstimator(); initBooking(); initTrack(); initAdmin();
  setLang(LANG);            // applies translations + dir
  paintIcons(); initReveal(); initCounters(); initHeroRoads(); initTrucks(); initFx(); initRoute();
});
