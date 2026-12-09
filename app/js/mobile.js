/* App shell for Android (phones, tablets, foldables, Chromebooks) and narrow screens – 2.4.
 * Material 3 (m3.material.io): navigation bar on compact windows, navigation rail on medium and expanded
 * windows, and a list–detail layout on expanded windows (match details open beside the list instead of in a
 * bottom sheet). Light and dark colour schemes (System / Light / Dark in More → Appearance).
 * Look and feel leans on the Sky Sports app: centred brand bar, pill day selector, white rounded competition
 * cards with crests and the time on the right, live cards with "LIVE · 32m remaining".
 * No ads, no purchases, no tracking. */
(function (A) {
  'use strict';
  const E = A.esc;
  const root = document.documentElement;
  const mq = window.matchMedia('(max-width: 760px)');
  const isPhone = () => mq.matches || root.classList.contains('android');
  const TZ = 'Africa/Nairobi';
  const M = Object.assign({ tab: 'home', day: null, sport: '', open: {}, favOnly: false, q: '', comp: '', team: '', channel: '', browse: 'leagues', sel: '', homeSport: '', sportTab: 'latest', newsLeague: '' }, A.store.get('mobile', {}));
  if (!['home', 'matches', 'live', 'browse', 'more'].includes(M.tab)) M.tab = 'home';
  M.q = ''; M.searching = false;
  const FAV = Object.assign({ teams: [], comps: [] }, A.store.get('fav', {}));
  FAV.sports = FAV.sports || [];
  const save = () => { A.store.set('mobile', Object.assign({}, M, { day: null, sel: '', searching: false, q: '' })); A.store.set('fav', FAV); };
  const today = () => A.dayKey(A.now(), TZ);
  const dk = (e) => A.dayKey(new Date(e.start), TZ);
  const t = (e) => A.fmtTime(new Date(e.start), TZ);

  /* ---------- window size classes (M3): compact < 600 dp ≤ medium < 840 dp ≤ expanded ---------- */
  const wsc = () => { const w = window.innerWidth; return w >= 840 ? 'expanded' : w >= 600 ? 'medium' : 'compact'; };
  let size = '';
  function sizeClass() {
    const s = wsc(); if (s === size) return false;
    ['compact', 'medium', 'expanded'].forEach((k) => root.classList.toggle('ws-' + k, k === s)); size = s; return true;
  }

  /* ---------- colour scheme ---------- */
  const darkMq = window.matchMedia('(prefers-color-scheme: dark)');
  A.themeChoice = () => A.store.get('theme', 'system');
  const isDark = () => { const c = A.themeChoice(); return c === 'dark' || (c === 'system' && darkMq.matches); };
  function applyTheme() {
    const d = isDark();
    root.classList.toggle('theme-dark', d); root.classList.toggle('theme-light', !d);
    const bar = d ? '#121318' : '#f6f7fe';
    let m = document.querySelector('meta[name=theme-color]'); if (m) m.content = bar;
    m = document.querySelector('meta[name=color-scheme]'); if (m) m.content = d ? 'dark' : 'light';
    root.style.colorScheme = d ? 'dark' : 'light';
    try { if (window.ASBHNative && window.ASBHNative.bars) window.ASBHNative.bars(bar, !d); } catch (e) { /* older app shell */ }
  }
  A.setTheme = (c) => { A.store.set('theme', c); applyTheme(); if (isPhone()) draw(); };
  (darkMq.addEventListener ? darkMq.addEventListener('change', () => { if (A.themeChoice() === 'system') { applyTheme(); if (isPhone()) draw(); } }) : 0);
  applyTheme();

  /* ---------- icons (Material Symbols, rounded, drawn inline) ---------- */
  const I = (d, fill) => `<svg viewBox="0 0 24 24" aria-hidden="true"${fill ? ' class="f"' : ''}>${d}</svg>`;
  const ICON = {
    home: I('<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>'),
    homeF: I('<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>', 1),
    matches: I('<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M8 12h2.5l1.5-3 1.5 6 1.5-3H16"/>'),
    matchesF: I('<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M8 12h2.5l1.5-3 1.5 6 1.5-3H16" class="k"/>', 1),
    live: I('<circle cx="12" cy="12" r="8.5"/><path d="M10 8.8v6.4l5.2-3.2z"/>'),
    liveF: I('<circle cx="12" cy="12" r="8.5"/><path d="M10 8.8v6.4l5.2-3.2z" class="k"/>', 1),
    browse: I('<rect x="4" y="4" width="7" height="7" rx="1.8"/><rect x="13" y="4" width="7" height="7" rx="1.8"/><rect x="4" y="13" width="7" height="7" rx="1.8"/><circle cx="16.5" cy="16.5" r="3.5"/>'),
    browseF: I('<rect x="4" y="4" width="7" height="7" rx="1.8"/><rect x="13" y="4" width="7" height="7" rx="1.8"/><rect x="4" y="13" width="7" height="7" rx="1.8"/><circle cx="16.5" cy="16.5" r="3.5"/>', 1),
    more: I('<circle cx="12" cy="8" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/>'),
    moreF: I('<circle cx="12" cy="8" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0z"/>', 1),
    search: I('<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>'),
    star: I('<path d="m12 3.8 2.5 5.1 5.6.8-4 3.9 1 5.6L12 16.6l-5.1 2.6 1-5.6-4-3.9 5.6-.8z"/>'),
    starOn: '<svg viewBox="0 0 24 24" aria-hidden="true" class="star-on"><path d="m12 3.8 2.5 5.1 5.6.8-4 3.9 1 5.6L12 16.6l-5.1 2.6 1-5.6-4-3.9 5.6-.8z"/></svg>',
    cal: I('<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>'),
    filter: I('<path d="M4 6h16M7 12h10M10 18h4"/>'),
    right: I('<path d="m9.5 6 6 6-6 6"/>'),
    left: I('<path d="m14.5 6-6 6 6 6"/>'),
    down: I('<path d="m6 9.5 6 6 6-6"/>'),
    close: I('<path d="M6 6l12 12M18 6 6 18"/>'),
    back: I('<path d="M19 12H5m6-6-6 6 6 6"/>'),
    share: I('<path d="M12 15V4m-4.5 4.5L12 4l4.5 4.5M5 13v5.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V13"/>'),
    gear: I('<circle cx="12" cy="12" r="3"/><path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.5-2-3.4-2.3 1a7.7 7.7 0 0 0-2.6-1.5L14.1 2.5h-4.2l-.4 2.6a7.7 7.7 0 0 0-2.6 1.5l-2.3-1-2 3.4 2 1.5a7.6 7.6 0 0 0 0 3l-2 1.5 2 3.4 2.3-1a7.7 7.7 0 0 0 2.6 1.5l.4 2.6h4.2l.4-2.6a7.7 7.7 0 0 0 2.6-1.5l2.3 1 2-3.4z"/>'),
    info: I('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.4"/>'),
    palette: I('<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.2-1-1.6-1-2.6 0-1 .8-1.7 1.8-1.7H17a3.5 3.5 0 0 0 3.5-3.5c0-4.2-3.8-7.5-8.5-7.5z"/><circle cx="7.8" cy="11" r="1.1" class="d"/><circle cx="10" cy="7.6" r="1.1" class="d"/><circle cx="14.2" cy="7.6" r="1.1" class="d"/>'),
    tv: I('<rect x="3" y="6.5" width="18" height="12.5" rx="2.5"/><path d="m8.5 3 3.5 3.5L15.5 3"/>'),
    trophy: I('<path d="M7.5 4h9v4.5a4.5 4.5 0 0 1-9 0zM7.5 6H4.5a3 3 0 0 0 3 4M16.5 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7"/>'),
    shirt: I('<path d="M8.5 4 4 6.5l1.8 4L8 9.5V20h8V9.5l2.2 1 1.8-4L15.5 4a3.5 3.5 0 0 1-7 0z"/>'),
    bell: I('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/>'),
    plus: I('<path d="M12 5v14M5 12h14"/>'),
    check: I('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    shareAlt: I('<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1"/>'),
    link: I('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
    news: I('<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M7 9h6M7 12.5h10M7 16h10"/><rect x="14.5" y="8" width="3" height="2.5" class="d"/>'),
    globe: I('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 2.5 14.4 0 17M12 3.5c-2.5 2.6-2.5 14.4 0 17"/>')
  };
  const BRAND = '<svg class="m-brand-mark" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#e10a17"/><path d="M24 18v28l23-14z" fill="#fff"/></svg>';

  /* ---------- data helpers ---------- */
  const base = () => A.data.events.filter((e) => A.matchesFilters(e, { date: true, sport: true, comp: true }));
  /* a team is its name plus its sport: Real Madrid football ≠ Real Madrid basketball, Sharks rugby ≠ San Jose Sharks */
  const tkey = (name, sport) => `${name}|${sport || 'football'}`;
  const tsplit = (k) => { const i = String(k).lastIndexOf('|'); return i > 0 ? [k.slice(0, i), k.slice(i + 1)] : [k, '']; };
  const isFavTeam = (n, sp) => FAV.teams.indexOf(tkey(n, sp)) >= 0;
  const isFavEv = (e) => FAV.comps.indexOf(e.comp) >= 0 || (FAV.sports || []).indexOf(e.sport) >= 0 || [e.home, e.away].some((n) => n && isFavTeam(n, e.sport));
  const qMatch = (e) => `${e.comp} ${e.detail} ${e.channels.map((c) => A.channel(c).name).join(' ')}`.toLowerCase().indexOf(M.q.toLowerCase()) >= 0;
  function dayEvents() {
    const d = M.day || today();
    return base().filter((e) => (dk(e) === d || (d === today() && A.isLive(e, A.now()))) && (!M.sport || e.sport === M.sport)
      && (!M.favOnly || isFavEv(e)) && (!M.comp || e.comp === M.comp) && (!M.channel || e.channels.indexOf(M.channel) >= 0)
      && (!M.team || ([e.home, e.away].indexOf(M.team) >= 0 && (!M.teamSport || e.sport === M.teamSport))))
      .sort((a, b) => new Date(a.start) - new Date(b.start));
  }
  const upcoming = () => base().filter((e) => new Date(e.end) > A.now());
  const COMP_SPORT = {}; const sportOf = (comp) => COMP_SPORT[comp] || (COMP_SPORT[comp] = ((A.data && A.data.events || []).find((e) => e.comp === comp) || {}).sport || 'other');
  const initials = (x) => { const w = String(x || '?').replace(/[·()\-–]/g, ' ').split(/\s+/).filter((y) => y && !/^(the|of|de|la|le|and|presented|by)$/i.test(y));
    const n = w.find((y) => /\d/.test(y) && y.length <= 4); return (w.length > 1 ? w.slice(0, 3).map((y) => y[0]).join('') : (w[0] || '?').slice(0, 3)).toUpperCase().slice(0, n ? 2 : 3) + (n && !w.slice(0, 3).join('').includes(n) ? n : ''); };
  /* a logo with a light- and a dark-background version: both are in the page, CSS shows the one for the scheme */
  const dual = (light, dark, cls, alt, style = '') => {
    const img = (src, extra) => `<img class="${cls}${extra}" loading="lazy" decoding="async" src="${E(A.LOGO_BASE + src)}" alt="${E(alt || '')}"${alt ? ` title="${E(alt)}"` : ''}${style ? ` style="${style}"` : ''}>`;
    return dark && light && dark !== light ? img(light, ' on-light') + img(dark, ' on-dark') : img(light || dark, '');
  };
  const compLogo = (comp, h = 28) => { const L = A.compLogo(comp, 'light'); const D = A.compLogo(comp, 'dark');
    return L || D ? `<span class="m-cl" style="--s:${h}px">${dual(L, D, 'm-cl-img', '')}</span>` : `<span class="m-cl-txt" style="--s:${h}px;--c:${(A.sport(sportOf(comp)) || {}).color || '#3a3f4b'}">${E(initials(comp))}</span>`; };
  const chLogo = (id, big) => { const c = A.channel(id); const ok = A.hasLogo(c); const L = ok && A.logoFor(c, 'light'); const D = ok && A.logoFor(c, 'dark');
    const img = L || D ? dual(L, D, 'm-chimg' + (big ? ' big' : ''), c.name) : '';
    if (img && /-tbc$/.test(id)) return `<span class="m-tbc">${img}<b>TBA</b></span>`;
    return img || `<span class="m-ch-txt">${E(c.short || c.name)}</span>`; };
  const chNum = (id) => { const c = A.channel(id); return c.no ? String(c.no) : ''; };
  const sportName = (id) => A.sport(id).name;
  const minsLeft = (e) => Math.max(0, Math.round((new Date(e.end) - A.now()) / 60000));
  const leftLabel = (e) => { const m = minsLeft(e); return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m remaining` : `${m}m remaining`; };
  const dayLabel = (k) => { if (k === today()) return 'Today'; if (k === A.addDaysKey(today(), 1)) return 'Tomorrow'; if (k === A.addDaysKey(today(), -1)) return 'Yesterday';
    const d = new Date(k + 'T12:00:00+03:00'); return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', timeZone: TZ }); };
  const shortComp = (c) => String(c || '').split('·')[0].trim();

  /* ---------- shell ---------- */
  const TABS = [['home', 'Home'], ['matches', 'Matches'], ['live', 'Live'], ['browse', 'Browse'], ['more', 'More']];
  const navBtns = () => TABS.map(([k, label]) => `<button type="button" data-tab="${k}" aria-label="${label}"><span class="m-ind">${ICON[k]}${ICON[k + 'F']}</span><span class="m-lbl">${label}</span></button>`).join('');
  function mount() {
    if (document.getElementById('m-app')) return;
    const app = document.createElement('div'); app.id = 'm-app';
    app.innerHTML = `<nav id="m-rail" aria-label="Main">${BRAND}${navBtns()}</nav>
      <div id="m-body"><header id="m-top"></header><div id="m-sub"></div><main id="m-main"></main></div>
      <aside id="m-detail" aria-label="Match details"></aside>
      <nav id="m-nav" aria-label="Main">${navBtns()}</nav>
      <div id="m-sheet" hidden><div class="m-sheet-in" role="dialog" aria-modal="true"></div></div>`;
    document.body.appendChild(app);
    app.addEventListener('click', onClick);
    app.addEventListener('input', onInput);
    app.querySelector('#m-sheet').addEventListener('click', (e) => { if (e.target.id === 'm-sheet') closeSheet(); });
    /* the top bar lifts (surface-container) once the list scrolls under it */
    window.addEventListener('scroll', () => root.classList.toggle('m-scrolled', window.scrollY > 4), { passive: true });
  }
  function apply() {
    const on = isPhone();
    root.classList.toggle('m-on', on); root.classList.toggle('m3', on);
    sizeClass();
    if (on) mount();
    if (A.render) A.render(); else if (on) draw();
  }
  window.addEventListener('resize', () => { if (sizeClass() && isPhone()) { if (size !== 'expanded' && M.sel) { M.sel = ''; } draw(); } }, { passive: true });

  function bar(title, { left = '', right = '', center = false, sub = '' } = {}) {
    return `<div class="m-bar${center ? ' center' : ''}"><div class="m-l">${left}</div><div class="m-title">${center ? title : `<h1>${E(title)}</h1>`}${sub ? `<small>${E(sub)}</small>` : ''}</div><div class="m-r">${right}</div></div>`;
  }
  const iconBtn = (act, icon, label, extra = '') => `<button class="m-ic" data-act="${act}" aria-label="${label}" title="${label}" ${extra}>${icon}</button>`;
  /* favourites saved before 2.4.1 were names only: attach the sport from the schedule */
  function migrateFav() { let ch = false;
    FAV.teams = FAV.teams.map((k) => { if (String(k).includes('|')) return k; const e = A.data.events.find((x) => x.home === k || x.away === k); if (!e) return k; ch = true; return tkey(k, e.sport); });
    if (ch) save(); }
  function draw() {
    if (isPhone()) syncTabLayer();
    if (A.data && A.data.events && A.data.events.length) migrateFav();
    document.querySelectorAll('#m-nav button, #m-rail button').forEach((b) => b.classList.toggle('on', b.dataset.tab === M.tab));
    root.dataset.tab = M.tab;
    ({ home: drawHome, matches: drawMatches, live: drawLive, browse: drawBrowse, more: drawMore })[M.tab]();
    drawDetail();
    save();
  }

  /* ---------- rows & cards ---------- */
  function row(e, opt = {}) {
    const now = A.now(); const live = A.isLive(e, now); const id = E(e.id);
    const teams = e.home && e.away
      ? `<span class="m-tm">${A.crest(e.home, 24, e.sport)}<span>${E(e.home)}</span></span><span class="m-tm">${A.crest(e.away, 24, e.sport)}<span>${E(e.away)}</span></span>`
      : `<span class="m-tm single"><span>${E(e.detail)}</span></span>`;
    const chs = e.channels.slice(0, 2).map((c) => chLogo(c)).join('') + (e.channels.length > 2 ? `<span class="m-more">+${e.channels.length - 2}</span>` : '');
    const rem = A.reminderFor && A.reminderFor(e) ? `<i class="m-remdot" title="Reminder set">${ICON.bell}</i>` : '';
    const st = e.status && e.status !== 'L' ? `<small class="m-st">${E(e.status === 'D' ? 'Delayed' : e.status === 'R' ? 'Repeat' : e.status === 'H' ? 'Highlights' : e.status)}</small>` : '';
    const when = live ? '<b class="m-live">LIVE</b>' : `<b class="m-time">${E(t(e))}</b>`;
    return `<button class="m-row ${live ? 'live' : ''} ${M.sel === e.id ? 'sel' : ''}" data-act="open" data-id="${id}">
      <span class="m-teams">${opt.day ? `<small class="m-rowday">${E(dayLabel(dk(e)))}</small>` : ''}${teams}</span>
      <span class="m-side"><span class="m-when">${when}${rem}${st}</span><span class="m-chs">${chs}</span></span></button>`;
  }
  /* one competition card (Sky Sports scores style): title row → matches */
  function compCard(k, list, { limit = 0, collapsible = true, day = false } = {}) {
    const e0 = list[0]; const open = !collapsible || M.open[k] !== false; const shown = limit ? list.slice(0, limit) : list;
    return `<section class="m-card m-grp ${open ? 'open' : ''}">
      <div class="m-gh">${compLogo(e0.comp, 28)}<button class="m-gt" data-act="gocomp" data-c="${E(e0.comp)}"><span>${E(shortComp(e0.comp))}</span><small>${E(sportName(e0.sport))}${String(e0.comp).includes('·') ? ' · ' + E(String(e0.comp).split('·').slice(1).join('·').trim()) : ''}</small></button>
        ${collapsible ? `<button class="m-ic sm m-chev" data-act="toggle" data-k="${E(k)}" aria-label="${open ? 'Fold' : 'Unfold'}" aria-expanded="${open}">${ICON.down}</button>` : `<span class="m-count">${list.length}</span>`}</div>
      ${open ? `<div class="m-rows">${shown.map((e) => row(e, { day })).join('')}</div>` : ''}
      ${limit && list.length > limit ? `<button class="m-seeall" data-act="gocomp" data-c="${E(e0.comp)}">See all ${list.length}${ICON.right}</button>` : ''}</section>`;
  }
  const groupByComp = (evs) => { const g = new Map(); evs.forEach((e) => { const k = e.sport + '|' + e.comp; if (!g.has(k)) g.set(k, []); g.get(k).push(e); }); return g; };
  const rankGroups = (groups) => { const now = A.now(); return [...groups.entries()].sort((a, b) => (b[1].some((e) => A.isLive(e, now)) - a[1].some((e) => A.isLive(e, now)))
    || ((FAV.comps.indexOf(b[1][0].comp) >= 0) - (FAV.comps.indexOf(a[1][0].comp) >= 0)) || (!!A.compLogo(b[1][0].comp) - !!A.compLogo(a[1][0].comp)) || (new Date(a[1][0].start) - new Date(b[1][0].start))); };
  /* big "live & upcoming" card (SuperSport home / Sky live rail) */
  function heroCard(e) {
    const live = A.isLive(e, A.now()); const sp = A.sport(e.sport) || {}; const c0 = e.channels[0]; const num = c0 ? chNum(c0) : '';
    const art = e.home && e.away
      ? `<span class="m-hc-crest">${A.crest(e.home, 56, e.sport)}</span><span class="m-hc-mid">${compLogo(e.comp, 34)}</span><span class="m-hc-crest">${A.crest(e.away, 56, e.sport)}</span>`
      : `<span class="m-hc-mid solo">${compLogo(e.comp, 52)}</span>`;
    return `<button class="m-hero" data-act="open" data-id="${E(e.id)}" style="--sc:${sp.color || '#3346d3'}">
      <span class="m-hc-art">${art}${num ? `<span class="m-hc-num">${E(num)}</span>` : ''}${live ? `<span class="m-hc-live"><i></i>LIVE</span>` : `<span class="m-hc-time">${E(dayLabel(dk(e)))} · ${E(t(e))}</span>`}</span>
      <span class="m-hc-txt"><b>${E(e.home && e.away ? `${e.home} v ${e.away}` : e.detail)}</b><small>${E(shortComp(e.comp))}${c0 ? ' · ' + E(A.channel(c0).name) : ''}</small></span></button>`;
  }

  /* ---------- news (SuperSport and beIN SPORTS MENA, from the feed) ---------- */
  const ago = (d) => { const m = Math.round((A.now() - new Date(d)) / 60000); if (m < 60) return `${Math.max(1, m)}m ago`; const h = Math.round(m / 60); if (h < 24) return `${h}h ago`;
    const dd = Math.round(h / 24); return dd === 1 ? 'Yesterday' : new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: TZ }); };
  /* one card per story: the same article under two links (or in two sections) shows once */
  const newsKey = (n) => A.slug(n.title || '').slice(0, 42);
  const uniq = (list) => { const seen = new Set(); return list.filter((n) => { const k = newsKey(n); if (seen.has(k)) return false; seen.add(k); return true; }); };
  const newsFor = (sport, league) => uniq((A.NEWS || []).filter((n) => (!sport || n.sport === sport) && (!league || n.league === league)));
  const newsTag = (n) => `<span class="m-nw-tag"><b class="${n.source === 'SuperSport' ? 'ss' : 'bn'}">${E(n.source)}</b>${n.league ? ` · ${E(n.league)}` : n.sport ? ` · ${E(sportName(n.sport))}` : ''}</span>`;
  const shareBtn = (n) => `<button class="m-ic sm m-nw-share" data-act="share" data-u="${E(n.url)}" data-t="${E(n.title)}" aria-label="Share">${ICON.shareAlt}</button>`;
  function newsHero(n) {
    return `<article class="m-nw hero"><button class="m-nw-link" data-golink="${E(n.url)}">${n.image ? `<span class="m-nw-img"><img loading="lazy" src="${E(n.image)}" alt="" onerror="this.parentNode.classList.add('none')">${n.video ? '<i class="m-nw-play"></i>' : ''}</span>` : ''}
      <span class="m-nw-body">${newsTag(n)}<b class="m-nw-title">${E(n.title)}</b><small>${E(ago(n.date))}</small></span></button>${shareBtn(n)}</article>`;
  }
  function newsRow(n) {
    return `<article class="m-nw row"><button class="m-nw-link" data-golink="${E(n.url)}">${n.image ? `<span class="m-nw-img"><img loading="lazy" src="${E(n.image)}" alt="" onerror="this.parentNode.classList.add('none')">${n.video ? '<i class="m-nw-play"></i>' : ''}</span>` : ''}
      <span class="m-nw-body">${newsTag(n)}<b class="m-nw-title">${E(n.title)}</b><small>${E(ago(n.date))}</small></span></button>${shareBtn(n)}</article>`;
  }
  const newsBlock = (list, title, more) => list.length ? `<section class="m-sec"><div class="m-sh"><h2>${E(title)}</h2>${more || ''}</div><div class="m-card m-news">${newsHero(list[0])}${list.slice(1).map(newsRow).join('')}</div></section>` : '';
  function shareSheet(url, title) {
    const u = encodeURIComponent(url), t = encodeURIComponent(title);
    const opt = (label, href, cls) => `<button class="m-share-opt ${cls}" data-golink="${E(href)}"><i></i><span>${label}</span></button>`;
    sheet(`<h2 class="m-sh-title2">Share</h2><p class="m-share-t">${E(title)}</p><div class="m-share">
      ${opt('WhatsApp', `https://wa.me/?text=${t}%20${u}`, 'wa')}${opt('X', `https://twitter.com/intent/tweet?url=${u}&text=${t}`, 'x')}
      ${opt('Facebook', `https://www.facebook.com/sharer/sharer.php?u=${u}`, 'fb')}${opt('Telegram', `https://t.me/share/url?url=${u}&text=${t}`, 'tg')}
      <button class="m-share-opt copy" data-act="copylink" data-u="${E(url)}"><i>${ICON.link}</i><span>Copy link</span></button></div>`);
  }
  async function share(url, title) {
    try { if (navigator.share && !root.classList.contains('android')) { await navigator.share({ title, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    shareSheet(url, title);
  }
  function copyLink(u) {
    const done = () => { if (A.toast) A.toast('Link copied'); closeSheet(); };
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(u).then(done, () => fallback()); return; } } catch (e) { /* */ }
    fallback(); function fallback() { const ta = document.createElement('textarea'); ta.value = u; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) { /* */ } ta.remove(); done(); }
  }

  /* ---------- sports picker + follow favourites (Sky Sports style, floating above the navigation bar) ---------- */
  const sportsOnOffer = () => { const n = {}; upcoming().forEach((e) => (n[e.sport] = (n[e.sport] || 0) + 1)); (A.NEWS || []).forEach((x) => (n[x.sport] = (n[x.sport] || 0) + 0.01));
    return A.SPORTS.filter((sp) => n[sp.id] && sp.id !== 'other').sort((a, b) => ((FAV.sports || []).includes(b.id) - (FAV.sports || []).includes(a.id)) || (n[b.id] - n[a.id])); };
  function fabBar() {
    const sp = M.homeSport ? A.sport(M.homeSport) : null;
    return `<div id="m-fab"><button class="m-fabbtn ${sp ? 'on' : ''}" data-act="sportsmenu" aria-haspopup="menu">${sp ? E(sp.name) : 'Sports'}${ICON.down}</button><button class="m-fabbtn" data-act="follow">${ICON.plus}Follow favourites</button></div>`;
  }
  function sportsMenu() {
    const list = sportsOnOffer();
    sheet(`<h2 class="m-sh-title2">Sports</h2><div class="m-menu">
      <button class="m-menu-it ${!M.homeSport ? 'on' : ''}" data-act="pick" data-s=""><span class="m-dot" style="--c:var(--md-primary)"></span><span>All sports</span></button>
      ${list.map((sp) => `<div class="m-menu-row"><button class="m-menu-it ${M.homeSport === sp.id ? 'on' : ''}" data-act="pick" data-s="${sp.id}"><span class="m-dot" style="--c:${sp.color}"></span><span>${E(sp.name)}</span></button>${favBtn((FAV.sports || []).includes(sp.id), 'favsport', `data-s="${sp.id}"`)}</div>`).join('')}</div>`);
  }
  /* Follow your favourites: search + suggested sports, leagues and teams with + buttons */
  function followScreen(q = '') {
    const ev = upcoming(); const comps = {}; const teams = {};
    ev.forEach((e) => { comps[e.comp] = (comps[e.comp] || 0) + 1; COMP_SPORT[e.comp] = e.sport; [e.home, e.away].forEach((x) => { if (x && A.teamLogo(x, 'light', e.sport)) { const k = tkey(x, e.sport); teams[k] = (teams[k] || 0) + 1; } }); });
    const ql = q.toLowerCase(); const hit = (x) => !ql || x.toLowerCase().includes(ql);
    const rowF = (lead, name, sub, on, act, data) => `<div class="m-fl-row"><span class="m-lead">${lead}</span><span class="m-li-t">${E(name)}<small>${E(sub)}</small></span><button class="m-fl-add ${on ? 'on' : ''}" data-act="${act}" ${data} aria-label="${on ? 'Unfollow' : 'Follow'}">${on ? ICON.check : ICON.plus}</button></div>`;
    const sp = sportsOnOffer().filter((x) => hit(x.name)).slice(0, q ? 20 : 6).map((x) => rowF(`<span class="m-dot big" style="--c:${x.color}"></span>`, x.name, 'Sport', (FAV.sports || []).includes(x.id), 'favsport', `data-s="${x.id}"`));
    const lg = Object.keys(comps).filter(hit).sort((a, b) => comps[b] - comps[a]).slice(0, q ? 40 : 10).map((c) => rowF(compLogo(c, 30), shortComp(c), sportName(COMP_SPORT[c]), FAV.comps.includes(c), 'favcomp', `data-c="${E(c)}"`));
    const tm = Object.keys(teams).filter((k) => hit(tsplit(k)[0])).sort((a, b) => teams[b] - teams[a]).slice(0, q ? 60 : 14).map((k) => { const [x, s2] = tsplit(k); return rowF(A.crest(x, 30, s2), x, sportName(s2), FAV.teams.includes(k), 'favteam', `data-t="${E(x)}" data-s="${E(s2)}"`); });
    const body = `<div class="m-fl-list">${sp.join('')}${lg.join('')}${tm.join('')}${!sp.length && !lg.length && !tm.length ? '<p class="m-hint">Nothing found.</p>' : ''}</div>`;
    const s0 = document.getElementById('m-sheet');
    if (s0 && !s0.hidden && s0.querySelector('#m-flq')) { s0.querySelector('.m-fl-list').outerHTML = body; return; }
    sheet(`<div class="m-fl"><h2 class="m-sh-title2">Follow your favourites</h2><p class="m-hint0">Add your favourites to Home and see more of what matters to you.</p>
      <div class="m-search inset">${ICON.search}<input id="m-flq" type="search" placeholder="Search for a team, competition or sport" autocomplete="off"></div>
      <h3 class="m-sh-h">Suggested</h3>${body}<button class="m-btn wide" data-act="closesheet">Continue</button></div>`, 'full');
  }

  /* ---------- a sport's page (Sky: FOOTBALL · Latest · Scores & Fixtures) ---------- */
  function drawSport() {
    const sp = A.sport(M.homeSport) || { name: M.homeSport };
    const on = (FAV.sports || []).includes(M.homeSport);
    document.getElementById('m-top').innerHTML = bar(sp.name.toUpperCase(), { left: iconBtn('pick', ICON.back, 'All sports', 'data-s=""'),
      right: `<button class="m-btn ${on ? 'tonal' : ''} sm" data-act="favsport" data-s="${E(M.homeSport)}">${on ? ICON.check + 'Following' : ICON.plus + 'Follow'}</button>` });
    document.getElementById('m-sub').innerHTML = `<div class="m-tabs" role="tablist">${[['latest', 'Latest'], ['fixtures', 'Scores & Fixtures'], ['leagues', 'Leagues']].map(([k, l]) => `<button class="m-tab ${M.sportTab === k ? 'on' : ''}" data-act="sporttab" data-v="${k}">${l}</button>`).join('')}</div>`;
    const ev = upcoming().filter((e) => e.sport === M.homeSport);
    let html = '';
    if (M.sportTab === 'fixtures') {
      const g = groupByComp(ev.filter((e) => +new Date(e.start) - +A.now() < 4 * 864e5));
      html = g.size ? `<div class="m-cards">${rankGroups(g).map(([k, l]) => compCard(k, l, { collapsible: false, day: true })).join('')}</div>` : `<div class="m-empty">${ICON.tv}<p>Nothing scheduled in the next few days.</p></div>`;
    } else if (M.sportTab === 'leagues') {
      const n = {}; ev.forEach((e) => (n[e.comp] = (n[e.comp] || 0) + 1));
      html = `<div class="m-cards"><section class="m-card m-list">${Object.keys(n).sort((a, b) => n[b] - n[a]).map((c) => `<div class="m-li-wrap">${listItem(compLogo(c, 32), shortComp(c), 'gocomp', `data-c="${E(c)}"`, `${n[c]} upcoming`, '')}${favBtn(FAV.comps.includes(c), 'favcomp', `data-c="${E(c)}"`)}</div>`).join('') || '<p class="m-hint">No leagues on TV this week.</p>'}</section></div>`;
    } else {
      const leagues = [...new Set(newsFor(M.homeSport).map((n) => n.league).filter(Boolean))];
      const nw = newsFor(M.homeSport, M.newsLeague);
      const live = ev.filter((e) => +new Date(e.start) - +A.now() < 10 * 3600e3).sort((a, b) => (A.isLive(b, A.now()) - A.isLive(a, A.now())) || (new Date(a.start) - new Date(b.start))).slice(0, 10);
      html = (live.length ? `<section class="m-sec"><div class="m-sh"><h2>Live &amp; upcoming</h2><button class="m-link" data-act="sporttab" data-v="fixtures">All fixtures${ICON.right}</button></div><div class="m-rail-x">${live.map(heroCard).join('')}</div></section>` : '')
        + (leagues.length > 1 ? `<div class="m-rail-x chips m-nwchips"><button class="m-fchip ${!M.newsLeague ? 'sel' : ''}" data-act="newsleague" data-v="">All news</button>${leagues.map((l) => `<button class="m-fchip ${M.newsLeague === l ? 'sel' : ''}" data-act="newsleague" data-v="${E(l)}">${compLogo(l, 20)}<span>${E(l)}</span></button>`).join('')}</div>` : '')
        + (nw.length ? newsBlock(nw.slice(0, 30), M.newsLeague || 'Latest news') : `<div class="m-empty">${ICON.news}<p>No ${E(sp.name.toLowerCase())} news yet.</p></div>`);
    }
    document.getElementById('m-main').innerHTML = html + fabBar();
  }

  /* ---------- Home ---------- */
  function drawHome() {
    if (M.homeSport) { drawSport(); return; }
    document.getElementById('m-top').innerHTML = bar(`<span class="m-wordmark">${BRAND}<span><b>Sports</b> Hub</span></span>`, { center: true,
      left: iconBtn('favonly', M.favOnly ? ICON.starOn : ICON.star, 'Favourites only'), right: iconBtn('search', ICON.search, 'Search') });
    document.getElementById('m-sub').innerHTML = '';
    const now = +A.now(); const ev = upcoming().filter((e) => !M.favOnly || isFavEv(e));
    const soon = ev.filter((e) => +new Date(e.start) - now < 10 * 3600e3)
      .sort((a, b) => (A.isLive(b, A.now()) - A.isLive(a, A.now())) || (isFavEv(b) - isFavEv(a)) || ((!!(b.home && A.teamLogo(b.home, 'light', b.sport)) + !!A.compLogo(b.comp)) - (!!(a.home && A.teamLogo(a.home, 'light', a.sport)) + !!A.compLogo(a.comp))) || (new Date(a.start) - new Date(b.start)))
      .slice(0, 12);
    let html = '';
    html += `<section class="m-sec"><div class="m-sh"><h2>Live &amp; upcoming</h2><button class="m-link" data-act="tab" data-t="live">See all${ICON.right}</button></div>
      ${soon.length ? `<div class="m-rail-x">${soon.map(heroCard).join('')}</div>` : '<p class="m-hint">Nothing on air in the next few hours.</p>'}</section>`;
    const favSp = FAV.sports || [];
    const top = uniq(A.NEWS || []).filter((n) => !favSp.length || favSp.includes(n.sport) || isFavEv({ comp: n.league, sport: n.sport }));
    html += newsBlock((top.length >= 3 ? top : uniq(A.NEWS || [])).slice(0, 6), 'Top stories');
    const shown = new Set((top.length >= 3 ? top : uniq(A.NEWS || [])).slice(0, 6).map(newsKey));
    /* favourites (Sky: "+ Follow favourites") */
    const favItems = FAV.comps.map((c) => `<button class="m-fchip" data-act="gocomp" data-c="${E(c)}">${compLogo(c, 22)}<span>${E(shortComp(c))}</span></button>`)
      .concat(FAV.teams.map((k) => { const [x, sp] = tsplit(k); return `<button class="m-fchip" data-act="goteam" data-t="${E(x)}" data-s="${E(sp)}">${A.crest(x, 22, sp)}<span>${E(x)}</span></button>`; })).join('');
    html += `<section class="m-sec"><div class="m-sh"><h2>Your favourites</h2></div>${favItems ? `<div class="m-rail-x chips">${favItems}<button class="m-fchip add" data-act="browse" data-b="leagues">${ICON.plus}<span>Follow more</span></button></div>`
      : `<div class="m-card m-follow"><span class="m-follow-ic">${ICON.trophy}${ICON.shirt}${ICON.tv}</span><p>Follow leagues and teams to see their matches first.</p><button class="m-btn tonal" data-act="browse" data-b="leagues">${ICON.plus}Follow favourites</button></div>`}</section>`;
    /* today's competitions */
    const todays = base().filter((e) => dk(e) === today() && new Date(e.end) > A.now() && (!M.favOnly || isFavEv(e)));
    const order = rankGroups(groupByComp(todays)).slice(0, 8);
    html += `<section class="m-sec"><div class="m-sh"><h2>Today</h2><button class="m-link" data-act="tab" data-t="matches">All matches${ICON.right}</button></div>
      <div class="m-cards">${order.length ? order.map(([k, l]) => compCard(k, l, { limit: 4, collapsible: false })).join('') : '<p class="m-hint">No more broadcasts today.</p>'}</div></section>`;
    /* more news by sport, after the day's matches (Sky: one block per sport) */
    const bySport = {}; uniq(A.NEWS || []).filter((n) => !shown.has(newsKey(n))).forEach((n) => { (bySport[n.sport] = bySport[n.sport] || []).push(n); });
    Object.keys(bySport).sort((a, b) => (favSp.includes(b) - favSp.includes(a)) || bySport[b].length - bySport[a].length).slice(0, 4)
      .forEach((sp) => { html += newsBlock(bySport[sp].slice(0, 4), sportName(sp), `<button class="m-link" data-act="pick" data-s="${E(sp)}">More${ICON.right}</button>`); });
    document.getElementById('m-main').innerHTML = html + fabBar();
  }

  /* ---------- Matches (Sky Sports "Scores") ---------- */
  function drawMatches() {
    const d = M.day || today(); const dt = new Date(d + 'T12:00:00+03:00');
    const month = dt.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: TZ });
    const filt = [M.comp, M.team, M.channel].filter(Boolean)[0];
    document.getElementById('m-top').innerHTML = M.searching ? searchBar() : bar('Matches', {
      right: iconBtn('search', ICON.search, 'Search') + iconBtn('favonly', M.favOnly ? ICON.starOn : ICON.star, 'Favourites only')
        + `<button class="m-ic" data-act="pickdate" aria-label="Pick a date">${ICON.cal}<input type="date" id="m-date" value="${d}" tabindex="-1"></button>` + iconBtn('filters', ICON.filter, 'Filters') });
    if (M.q) { drawSearchResults(); return; }
    const counts = {}; base().filter((e) => dk(e) === d).forEach((e) => (counts[e.sport] = (counts[e.sport] || 0) + 1));
    const tabs = `<button class="m-tab ${!M.sport ? 'on' : ''}" data-act="sport" data-s="">All</button>` + A.SPORTS.filter((s) => counts[s.id]).map((s) => `<button class="m-tab ${M.sport === s.id ? 'on' : ''}" data-act="sport" data-s="${s.id}">${E(s.name)}<span>${counts[s.id]}</span></button>`).join('');
    let days = ''; for (let i = -3; i <= 10; i++) { const k = A.addDaysKey(today(), i); days += `<button class="m-dpill ${k === d ? 'on' : ''}" data-act="day" data-d="${k}">${E(dayLabel(k))}</button>`; }
    document.getElementById('m-sub').innerHTML = `<div class="m-tabs" role="tablist">${tabs}</div>
      <div class="m-datebar"><button class="m-today ${d === today() ? 'dim' : ''}" data-act="day" data-d="${today()}">Today</button><b>${E(month)}</b><span></span></div>
      <div class="m-days" id="m-days">${days}</div>`
      + (filt ? `<div class="m-active">${M.comp ? compLogo(M.comp, 20) : ''}<span>${E(M.comp || M.team || A.channel(M.channel).name)}</span><button class="m-ic sm" data-act="clear" data-k="${M.comp ? 'comp' : M.team ? 'team' : 'channel'}" aria-label="Clear">${ICON.close}</button></div>` : '');
    const sel = document.querySelector('#m-days .on'); if (sel) sel.scrollIntoView({ inline: 'center', block: 'nearest' });
    const order = rankGroups(groupByComp(dayEvents()));
    document.getElementById('m-main').innerHTML = order.length ? `<div class="m-cards">${order.map(([k, l]) => compCard(k, l)).join('')}</div>`
      : `<div class="m-empty">${ICON.tv}<p>No broadcasts ${M.favOnly ? 'for your favourites ' : ''}on ${E(dayLabel(d).toLowerCase() === 'today' ? 'this day' : dayLabel(d))}.</p><button class="m-btn tonal" data-act="day" data-d="${today()}">Go to today</button></div>`;
  }
  function searchBar() {
    return `<div class="m-search">${iconBtn('endsearch', ICON.back, 'Close search')}<input id="m-q" type="search" placeholder="Search teams, leagues, channels" value="${E(M.q)}" autocomplete="off" enterkeyhint="search">${M.q ? iconBtn('clearq', ICON.close, 'Clear') : ''}</div>`;
  }
  function drawSearchResults() {
    document.getElementById('m-sub').innerHTML = '';
    const evs = upcoming().filter(qMatch).sort((a, b) => new Date(a.start) - new Date(b.start)).slice(0, 150);
    const order = [...groupByComp(evs).entries()];
    document.getElementById('m-main').innerHTML = order.length ? `<div class="m-cards">${order.map(([k, l]) => compCard(k, l, { collapsible: false, day: true })).join('')}</div>`
      : `<div class="m-empty">${ICON.search}<p>Nothing coming up for “${E(M.q)}”.</p></div>`;
  }

  /* ---------- Live ---------- */
  function drawLive() {
    document.getElementById('m-top').innerHTML = bar('Live', { right: iconBtn('search', ICON.search, 'Search') });
    document.getElementById('m-sub').innerHTML = '';
    const now = A.now(); const ev = base();
    const on = ev.filter((e) => A.isLive(e, now)).sort((a, b) => (isFavEv(b) - isFavEv(a)) || (new Date(a.end) - new Date(b.end)));
    const soon = ev.filter((e) => !A.isLive(e, now) && +new Date(e.start) > +now && +new Date(e.start) - +now < 3 * 3600e3).sort((a, b) => new Date(a.start) - new Date(b.start));
    const card = (e) => { const sp = A.sport(e.sport) || {};
      return `<button class="m-livecard" data-act="open" data-id="${E(e.id)}" style="--sc:${sp.color || '#3346d3'}">
        <span class="m-lc-art">${e.home && e.away ? `${A.crest(e.home, 48, e.sport)}<span class="m-lc-v">v</span>${A.crest(e.away, 48, e.sport)}` : compLogo(e.comp, 48)}</span>
        <span class="m-lc-body"><span class="m-lc-meta"><b class="m-live">LIVE</b><span>· ${E(leftLabel(e))}</span></span>
          <b class="m-lc-title">${E(e.home && e.away ? `${shortComp(e.comp)}: ${e.home} v ${e.away}` : `${shortComp(e.comp)}: ${e.detail}`)}</b>
          <span class="m-lc-chs">${e.channels.slice(0, 3).map((c) => chLogo(c, true)).join('')}${e.channels.length > 3 ? `<span class="m-more">+${e.channels.length - 3}</span>` : ''}</span></span></button>`; };
    let html = `<section class="m-sec"><div class="m-sh"><h2>On now</h2><span class="m-count">${on.length}</span></div>${on.length ? `<div class="m-livegrid">${on.map(card).join('')}</div>` : '<p class="m-hint">Nothing live right now.</p>'}</section>`;
    if (soon.length) html += `<section class="m-sec"><div class="m-sh"><h2>Starting soon</h2></div><div class="m-cards">${rankGroups(groupByComp(soon)).map(([k, l]) => compCard(k, l, { collapsible: false })).join('')}</div></section>`;
    document.getElementById('m-main').innerHTML = html;
  }

  /* ---------- Browse: leagues · teams · channels ---------- */
  function listItem(icon, label, act, data, sub = '', trail = ICON.right) { return `<button class="m-li" data-act="${act}" ${data}><span class="m-lead">${icon}</span><span class="m-li-t">${E(label)}${sub ? `<small>${E(sub)}</small>` : ''}</span><i class="m-trail">${trail}</i></button>`; }
  function drawBrowse() {
    document.getElementById('m-top').innerHTML = bar('Browse', { right: iconBtn('search', ICON.search, 'Search') });
    document.getElementById('m-sub').innerHTML = `<div class="m-seg" role="tablist">${[['leagues', 'Leagues'], ['teams', 'Teams'], ['channels', 'Channels']].map(([k, l]) => `<button class="${M.browse === k ? 'on' : ''}" data-act="browse" data-b="${k}">${M.browse === k ? ICON.check : ''}${l}</button>`).join('')}</div>`;
    ({ leagues: browseLeagues, teams: browseTeams, channels: browseChannels })[M.browse] ? ({ leagues: browseLeagues, teams: browseTeams, channels: browseChannels })[M.browse]() : browseLeagues();
  }
  const favBtn = (on, act, data) => `<button class="m-ic sm m-favbtn ${on ? 'on' : ''}" data-act="${act}" ${data} aria-label="${on ? 'Unfollow' : 'Follow'}">${on ? ICON.starOn : ICON.star}</button>`;
  function browseLeagues() {
    const ev = upcoming(); const n = {}; ev.forEach((e) => { n[e.comp] = (n[e.comp] || 0) + 1; COMP_SPORT[e.comp] = e.sport; });
    const bySport = {}; Object.keys(n).forEach((c) => (bySport[COMP_SPORT[c]] = bySport[COMP_SPORT[c]] || []).push(c));
    M.lgOpen = M.lgOpen || {};
    const item = (c) => `<div class="m-li-wrap">${listItem(compLogo(c, 32), shortComp(c), 'gocomp', `data-c="${E(c)}"`, n[c] ? `${n[c]} upcoming` : 'nothing scheduled', '')}${favBtn(FAV.comps.indexOf(c) >= 0, 'favcomp', `data-c="${E(c)}"`)}</div>`;
    let html = FAV.comps.length ? `<section class="m-card m-list"><h3 class="m-ch">Following</h3>${FAV.comps.map(item).join('')}</section>` : '';
    A.SPORTS.forEach((sp) => {
      const list = (bySport[sp.id] || []).sort((a, b) => n[b] - n[a] || a.localeCompare(b)); if (!list.length) return;
      const open = !!M.lgOpen[sp.id]; const total = list.reduce((x, c) => x + n[c], 0);
      html += `<section class="m-card m-list m-fold ${open ? 'open' : ''}"><button class="m-foldh" data-act="lgfold" data-s="${E(sp.id)}"><span class="m-dot" style="--c:${sp.color}"></span><span class="m-li-t">${E(sp.name)}<small>${list.length} league${list.length > 1 ? 's' : ''} · ${total} upcoming</small></span><i class="m-trail">${ICON.down}</i></button>${open ? list.map(item).join('') : ''}</section>`;
    });
    document.getElementById('m-main').innerHTML = `<div class="m-cards">${html}</div>`;
  }
  function browseTeams() {
    const ev = upcoming(); const n = {};
    ev.forEach((e) => [e.home, e.away].forEach((x) => { if (x && A.teamLogo(x, 'light', e.sport)) { const k = tkey(x, e.sport); n[k] = (n[k] || 0) + 1; } }));
    const item = (k) => { const [x, sp] = tsplit(k); return `<div class="m-li-wrap">${listItem(A.crest(x, 32, sp), x, 'goteam', `data-t="${E(x)}" data-s="${E(sp)}"`, `${n[k] ? n[k] + ' upcoming · ' : ''}${sportName(sp || 'football')}`, '')}${favBtn(FAV.teams.indexOf(k) >= 0, 'favteam', `data-t="${E(x)}" data-s="${E(sp)}"`)}</div>`; };
    const pop = Object.keys(n).sort((a, b) => n[b] - n[a] || a.localeCompare(b)).slice(0, 150);
    document.getElementById('m-main').innerHTML = `<div class="m-cards">${FAV.teams.length ? `<section class="m-card m-list"><h3 class="m-ch">Following</h3>${FAV.teams.map(item).join('')}</section>` : ''}
      <section class="m-card m-list"><h3 class="m-ch">On TV this week</h3>${pop.map(item).join('') || '<p class="m-hint">No teams listed yet.</p>'}</section></div>`;
  }
  function browseChannels() {
    const ev = upcoming(); const n = {}; ev.forEach((e) => e.channels.forEach((c) => (n[c] = (n[c] || 0) + 1)));
    M.chOpen = M.chOpen || {};
    const ORDER = ['supersport', 'espn', 'canalplus', 'startimes', 'azam', 'bein', 'zap'];
    const provs = ORDER.map((id) => A.provider(id)).filter(Boolean).concat(A.PROVIDERS.filter((p) => ORDER.indexOf(p.id) < 0));
    let html = '';
    provs.forEach((p) => {
      const list = A.channelsOf ? A.channelsOf(p.id) : A.CHANNELS.filter((c) => c.provider === p.id); if (!list.length) return;
      const live = list.reduce((x, c) => x + (n[c.id] || 0), 0); const open = M.chOpen[p.id] !== false && (M.chOpen[p.id] || ORDER.indexOf(p.id) >= 0);
      html += `<section class="m-card m-list m-fold ${open ? 'open' : ''}"><button class="m-foldh" data-act="chfold" data-p="${E(p.id)}"><span class="m-li-t">${E(p.name)}<small>${list.length} channel${list.length > 1 ? 's' : ''} · ${live} upcoming</small></span><i class="m-trail">${ICON.down}</i></button>`
        + (open && A.providerLinks(p.id).length ? `<div class="m-sites">${A.providerLinks(p.id).map((l) => `<button type="button" class="m-assist" data-golink="${E(l.url)}">${E(l.label)} ↗</button>`).join('')}</div>` : '')
        + (open ? list.map((c) => listItem(`<span class="m-chlogo">${chLogo(c.id)}</span>`, c.name, 'gochannel', `data-c="${E(c.id)}"`, `${c.num ? c.num + ' · ' : ''}${n[c.id] ? n[c.id] + ' upcoming' : 'nothing listed this week'}`)).join('') : '') + '</section>';
    });
    document.getElementById('m-main').innerHTML = `<div class="m-cards">${html}</div>`;
  }

  /* ---------- More (Sky "Profile") ---------- */
  function drawMore() {
    document.getElementById('m-top').innerHTML = bar('More');
    document.getElementById('m-sub').innerHTML = '';
    const it = (icon, label, act, sub) => listItem(`<span class="m-ico">${icon}</span>`, label, act, '', sub);
    const th = A.themeChoice();
    const nf = FAV.comps.length + FAV.teams.length;
    document.getElementById('m-main').innerHTML = `<div class="m-cards narrow">
      <section class="m-card m-following"><h3 class="m-ch">Following</h3>
        ${nf ? `<div class="m-rail-x chips">${FAV.comps.map((c) => `<button class="m-fchip" data-act="gocomp" data-c="${E(c)}">${compLogo(c, 22)}<span>${E(shortComp(c))}</span></button>`).join('')}${FAV.teams.map((k) => { const [x, sp] = tsplit(k); return `<button class="m-fchip" data-act="goteam" data-t="${E(x)}" data-s="${E(sp)}">${A.crest(x, 22, sp)}<span>${E(x)}</span></button>`; }).join('')}</div>`
          : `<div class="m-follow"><span class="m-follow-ic">${ICON.trophy}${ICON.shirt}${ICON.tv}</span><p>You're not following anything yet</p></div>`}
        <button class="m-btn text" data-act="browse" data-b="leagues">${nf ? 'Manage' : 'Get started'}</button></section>
      <section class="m-card m-list"><h3 class="m-ch">Appearance</h3>
        <div class="m-seg full" role="radiogroup" aria-label="Theme">${[['system', 'System'], ['light', 'Light'], ['dark', 'Dark']].map(([k, l]) => `<button role="radio" aria-checked="${th === k}" class="${th === k ? 'on' : ''}" data-act="theme" data-v="${k}">${th === k ? ICON.check : ''}${l}</button>`).join('')}</div></section>
      <section class="m-card m-list"><h3 class="m-ch">What you can watch</h3>
        ${it(ICON.globe, 'Region, broadcaster & platform', 'filters', 'Show only what you can watch')}
        ${it(ICON.bell, 'Reminders', 'reminders', 'Matches you asked to be reminded about')}</section>
      <section class="m-card m-list"><h3 class="m-ch">Share</h3>
        ${it(ICON.share, 'Export poster', 'export', 'Day, week, month, sport, league or broadcaster')}</section>
      <section class="m-card m-list"><h3 class="m-ch">About</h3>
        ${it(ICON.gear, 'Settings, updates & plugins', 'settings', 'Feeds, auto-update, plugins')}
        ${it(ICON.info, 'About the app', 'about', 'Free, open source, no ads')}</section>
      <p class="m-version">Version ${E(A.version)}</p></div>`;
  }
  function about() {
    const g = A.store.get('liveGuides', null);
    sheet(`<h2 class="m-sh-title2">African Sports Broadcast Hub</h2>
      <p>Version ${E(A.version)} · times in East Africa Time (EAT, GMT+3).</p>
      <p>Free and open source (MIT). <b>No ads, no subscriptions, no tracking.</b></p>
      <p>Guides update in the background${g ? ` · last check ${E(A.fmtTime(new Date(g.at), TZ))} EAT` : ''}. Rights and schedules can change — check with your broadcaster.</p>`);
  }
  function reminders() {
    const evs = A.data.events.filter((e) => A.reminderFor && A.reminderFor(e) && new Date(e.end) > A.now()).sort((a, b) => new Date(a.start) - new Date(b.start));
    sheet(`<h2 class="m-sh-title2">Reminders</h2>${evs.length ? `<div class="m-rows boxed">${evs.map((e) => row(e, { day: true })).join('')}</div>` : '<p class="m-hint">No reminders set. Open a match and tap Set reminder.</p>'}`);
  }

  /* ---------- match details: bottom sheet (compact / medium) or the detail pane (expanded) ---------- */
  function matchHtml(e) {
    const r = A.reminderFor && A.reminderFor(e);
    const remBtn = +new Date(e.start) <= Date.now() && !r ? `<button class="m-rembtn" disabled>${ICON.bell}<span>Started</span></button>`
      : `<button class="m-rembtn ${r ? 'on' : ''}" data-act="remind" data-id="${E(e.id)}">${ICON.bell}<span>${r ? 'Cancel reminder' : 'Set reminder'}</span></button>`;
    const live = A.isLive(e, A.now());
    return `<div class="m-sh-head">${compLogo(e.comp, 36)}<div><b>${E(shortComp(e.comp))}</b><small>${E(sportName(e.sport))} · ${E(A.dayTitle(dk(e), 'en'))} · ${E(t(e))} EAT</small></div></div>
      <div class="m-score">${e.home && e.away ? `<span class="m-sc-t">${A.crest(e.home, 64, e.sport)}<b>${E(e.home)}</b></span><span class="m-sc-mid">${live ? `<b class="m-live">LIVE</b><small>${E(leftLabel(e))}</small>` : `<b>${E(t(e))}</b><small>${E(dayLabel(dk(e)))}</small>`}</span><span class="m-sc-t">${A.crest(e.away, 64, e.sport)}<b>${E(e.away)}</b></span>`
        : `<span class="m-sc-solo"><b>${E(e.detail)}</b>${live ? `<b class="m-live">LIVE</b>` : `<small>${E(dayLabel(dk(e)))} · ${E(t(e))}</small>`}</span>`}</div>
      <div class="m-sh-rem">${remBtn}<button class="m-rembtn" data-act="calsheet" data-id="${E(e.id)}">${ICON.cal}<span>Add to calendar</span></button></div>
      <h3 class="m-sh-h">Where to watch</h3><div class="m-sh-chs">${e.channels.map((c) => { const u = (A.providerLinks(A.channel(c).provider)[0] || {}).url;
        return `<${u ? `button type="button" data-golink="${E(u)}"` : 'div'} class="m-sh-ch">${chLogo(c, true)}<span>${E(A.channel(c).name)}${A.channel(c).num ? `<small>${E(A.channel(c).num)}</small>` : ''}</span>${u ? '<i class="m-go">↗</i>' : ''}</${u ? 'button' : 'div'}>`; }).join('')}</div>
      ${A.siteChips(e)}
      ${A.platformRow(e)}
      <div class="m-sh-acts">
        <button class="m-btn" data-act="exportmatch" data-id="${E(e.id)}">${ICON.share}Export poster</button>
        <button class="m-btn outline" data-act="favcomp" data-c="${E(e.comp)}">${FAV.comps.indexOf(e.comp) >= 0 ? ICON.starOn + 'Following league' : ICON.star + 'Follow league'}</button>
        ${e.home ? `<button class="m-btn outline" data-act="favteam" data-t="${E(e.home)}" data-s="${E(e.sport)}">${isFavTeam(e.home, e.sport) ? ICON.starOn : ICON.star}${E(e.home)}</button>` : ''}
        ${e.away ? `<button class="m-btn outline" data-act="favteam" data-t="${E(e.away)}" data-s="${E(e.sport)}">${isFavTeam(e.away, e.sport) ? ICON.starOn : ICON.star}${E(e.away)}</button>` : ''}
        ${A.orderOfPlay && A.orderOfPlay(e) ? `<a class="m-btn outline" href="${E(A.orderOfPlay(e))}" target="_blank" rel="noopener">Order of play</a>` : ''}
      </div>`;
  }
  function openMatch(id) {
    const e = A.data.events.find((x) => x.id === id); if (!e) return;
    if (size === 'expanded') { M.sel = id; draw(); return; }
    sheet(matchHtml(e));
  }
  function drawDetail() {
    const pane = document.getElementById('m-detail'); if (!pane) return;
    const on = size === 'expanded' && isPhone();
    root.classList.toggle('m-has-detail', on);
    if (!on) { pane.innerHTML = ''; return; }
    let e = M.sel && A.data.events.find((x) => x.id === M.sel);
    if (!e) { e = A.data.events.filter((x) => A.isLive(x, A.now()))[0]; }
    pane.innerHTML = e ? `<div class="m-detail-in">${M.sel ? '' : '<p class="m-pane-hint">On now · tap any match for its details</p>'}${matchHtml(e)}</div>`
      : `<div class="m-detail-empty">${ICON.tv}<p>Select a match to see where to watch it.</p></div>`;
    document.querySelectorAll('.m-row.sel').forEach((b) => b.classList.toggle('sel', b.dataset.id === M.sel));
  }
  A.mMatchRefresh = (id) => { if (!isPhone()) return; if (size === 'expanded') drawDetail(); else if (id) { const s = document.getElementById('m-sheet'); if (s && !s.hidden && s.querySelector('[data-act=remind]')) openMatch(id); } };

  /* ---------- sheet ---------- */
  /* Android back button / browser back: every sheet, dialog and non-home tab is one history step */
  let skipPop = 0; const layer = () => history.pushState({ asbh: Date.now() }, '');
  const unlayer = () => { skipPop++; history.back(); };
  let sheetLayer = false, tabLayer = false, sportLayer = false;
  const syncTabLayer = () => { if (M.tab !== 'home' && !tabLayer) { layer(); tabLayer = true; } else if (M.tab === 'home' && tabLayer) { tabLayer = false; unlayer(); } };
  function sheet(html, kind) { const s = document.getElementById('m-sheet'); s.classList.toggle('full', kind === 'full'); s.querySelector('.m-sheet-in').innerHTML = `<div class="m-grab"></div><button class="m-ic sm m-sheet-x" data-act="closesheet" aria-label="Close">${ICON.close}</button>${html}`;
    if (s.hidden && !sheetLayer) { layer(); sheetLayer = true; }
    s.hidden = false; requestAnimationFrame(() => s.classList.add('show')); }
  function closeSheet(fromBack) { const s = document.getElementById('m-sheet'); if (!s || s.hidden) return;
    s.classList.remove('show'); setTimeout(() => (s.hidden = true), 220);
    if (sheetLayer) { sheetLayer = false; if (!fromBack) unlayer(); } }
  A.mSheet = { active: () => isPhone(), open: (html) => sheet(html), close: () => closeSheet() };   // used by calendar-reminders.js
  const dlgLayers = new Set();
  new MutationObserver((ms) => ms.forEach((m) => { const d = m.target; if (!isPhone() || d.tagName !== 'DIALOG') return;
    if (d.open && !dlgLayers.has(d)) { dlgLayers.add(d); layer(); }
    else if (!d.open && dlgLayers.has(d)) { dlgLayers.delete(d); if (!d.__byBack) unlayer(); d.__byBack = false; } }))
    .observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['open'] });
  function filtersSheet() {
    const sel = (id) => document.getElementById(id);
    const form = sel('filter-form'); sheet('<h2 class="m-sh-title2">Filters</h2><div id="m-filters"></div><button class="m-btn wide" data-act="closesheet">Show matches</button>');
    sel('m-filters').appendChild(form); form.classList.add('in-sheet');
    const back = () => { sel('filters').appendChild(form); form.classList.remove('in-sheet'); };
    const s = sel('m-sheet'); const obs = new MutationObserver(() => { if (s.hidden) { back(); obs.disconnect(); draw(); } }); obs.observe(s, { attributes: true, attributeFilter: ['hidden'] });
  }

  /* ---------- events ---------- */
  let qTimer = 0;
  function onInput(ev) {
    if (ev.target.id === 'm-flq') { clearTimeout(qTimer); const v = ev.target.value; qTimer = setTimeout(() => followScreen(v), 150); return; }
    if (ev.target.id !== 'm-q') return;
    clearTimeout(qTimer); qTimer = setTimeout(() => { M.q = ev.target.value.trim(); if (M.tab !== 'matches') M.tab = 'matches';
      const pos = ev.target.selectionStart; drawMatches(); const i = document.getElementById('m-q'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (e) { /* */ } } }, 180);
  }
  function goTab(tab) { if (M.tab === tab && tab !== 'home') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; } M.tab = tab; M.searching = false; M.q = ''; draw(); window.scrollTo(0, 0); }
  function onClick(ev) {
    const b = ev.target.closest('[data-act],[data-tab]'); if (!b) return;
    if (b.dataset.tab) { goTab(b.dataset.tab); return; }
    const a = b.dataset.act;
    if (a === 'tab') { goTab(b.dataset.t); return; }
    if (a === 'day') { M.day = b.dataset.d; if (M.tab !== 'matches') M.tab = 'matches'; closeSheet(); draw(); return; }
    if (a === 'pickdate') { const i = document.getElementById('m-date'); if (ev.target === i) return; if (i.showPicker) try { i.showPicker(); } catch (e) { i.click(); } else i.click(); i.onchange = () => { if (i.value) { M.day = i.value; draw(); } }; return; }
    if (a === 'sport') { M.sport = b.dataset.s; draw(); return; }
    if (a === 'toggle') { M.open[b.dataset.k] = !(M.open[b.dataset.k] !== false); draw(); return; }
    if (a === 'favonly') { M.favOnly = !M.favOnly; draw(); return; }
    if (a === 'clear') { M[b.dataset.k] = ''; if (b.dataset.k === 'team') M.teamSport = ''; draw(); return; }
    if (a === 'search') { M.tab = 'matches'; M.searching = true; draw(); const i = document.getElementById('m-q'); if (i) i.focus(); return; }
    if (a === 'endsearch') { M.searching = false; M.q = ''; draw(); return; }
    if (a === 'clearq') { M.q = ''; draw(); const i = document.getElementById('m-q'); if (i) i.focus(); return; }
    if (a === 'open') { openMatch(b.dataset.id); return; }
    if (a === 'closesheet') { closeSheet(); return; }
    if (a === 'exportmatch') { closeSheet(); A.openExport({ scope: 'match', match: b.dataset.id, style: 'featured' }); return; }
    if (a === 'remind') { const e = A.data.events.find((x) => x.id === b.dataset.id); if (!e) return; if (A.reminderFor(e)) { A.cancelReminder(e); refreshMatch(e.id); } else A.openReminder(e); return; }
    if (a === 'calsheet') { const e = A.data.events.find((x) => x.id === b.dataset.id); if (e) A.openCalendar(e); return; }
    if (a === 'favcomp') { const c = b.dataset.c; const i = FAV.comps.indexOf(c); i >= 0 ? FAV.comps.splice(i, 1) : FAV.comps.push(c); save(); refreshAfterFav(b); return; }
    if (a === 'favteam') { const x = tkey(b.dataset.t, b.dataset.s); const i = FAV.teams.indexOf(x); i >= 0 ? FAV.teams.splice(i, 1) : FAV.teams.push(x); save(); refreshAfterFav(b); return; }
    if (a === 'lgfold') { M.lgOpen = M.lgOpen || {}; M.lgOpen[b.dataset.s] = !M.lgOpen[b.dataset.s]; save(); draw(); return; }
    if (a === 'chfold') { M.chOpen = M.chOpen || {}; const id = b.dataset.p; const was = b.parentNode.classList.contains('open'); M.chOpen[id] = !was; save(); draw(); return; }
    if (a === 'browse') { M.browse = b.dataset.b || 'leagues'; M.tab = 'browse'; closeSheet(); draw(); window.scrollTo(0, 0); return; }
    if (a === 'gocomp') { M.comp = b.dataset.c; M.team = M.channel = ''; M.tab = 'matches'; M.searching = false; M.q = ''; M.day = nextDay((e) => e.comp === M.comp); closeSheet(); draw(); window.scrollTo(0, 0); return; }
    if (a === 'goteam') { M.team = b.dataset.t; M.teamSport = b.dataset.s || ''; M.comp = M.channel = ''; M.tab = 'matches'; M.searching = false; M.q = ''; M.day = nextDay((e) => [e.home, e.away].indexOf(M.team) >= 0 && (!M.teamSport || e.sport === M.teamSport)); closeSheet(); draw(); window.scrollTo(0, 0); return; }
    if (a === 'gochannel') { M.channel = b.dataset.c; M.comp = M.team = ''; M.tab = 'matches'; M.day = nextDay((e) => e.channels.indexOf(M.channel) >= 0); draw(); window.scrollTo(0, 0); return; }
    if (a === 'theme') { A.setTheme(b.dataset.v); return; }
    if (a === 'sportsmenu') { sportsMenu(); return; }
    if (a === 'pick') { if (b.dataset.s && !sportLayer) { layer(); sportLayer = true; } else if (!b.dataset.s && sportLayer) { sportLayer = false; unlayer(); } M.homeSport = b.dataset.s || ''; M.sportTab = 'latest'; M.newsLeague = ''; M.tab = 'home'; closeSheet(); draw(); window.scrollTo(0, 0); return; }
    if (a === 'sporttab') { M.sportTab = b.dataset.v; draw(); window.scrollTo(0, 0); return; }
    if (a === 'newsleague') { M.newsLeague = b.dataset.v; draw(); return; }
    if (a === 'favsport') { FAV.sports = FAV.sports || []; const x = b.dataset.s; const i = FAV.sports.indexOf(x); i >= 0 ? FAV.sports.splice(i, 1) : FAV.sports.push(x); save();
      const sh = document.getElementById('m-sheet'); if (sh && !sh.hidden && sh.querySelector('#m-flq')) followScreen(sh.querySelector('#m-flq').value); else if (sh && !sh.hidden && sh.querySelector('.m-menu')) sportsMenu(); else draw(); return; }
    if (a === 'follow') { followScreen(); return; }
    if (a === 'share') { share(b.dataset.u, b.dataset.t); return; }
    if (a === 'copylink') { copyLink(b.dataset.u); return; }
    if (a === 'export') { A.openExport(); return; }
    if (a === 'filters') { filtersSheet(); return; }
    if (a === 'settings') { A.openSettings(); return; }
    if (a === 'about') { about(); return; }
    if (a === 'reminders') { reminders(); return; }
  }
  function refreshMatch(id) { if (size === 'expanded') drawDetail(); else openMatch(id); }
  function refreshAfterFav(b) {
    const fq = document.getElementById('m-flq'); if (fq && b.closest('#m-sheet')) { followScreen(fq.value); return; }
    const inSheet = b.closest('#m-sheet'); const inPane = b.closest('#m-detail');
    if (inSheet) { const id = (inSheet.querySelector('[data-act=exportmatch]') || {}).dataset; if (id && id.id) openMatch(id.id); else draw(); }
    else if (inPane) drawDetail(); else draw();
  }
  const nextDay = (fn) => { const e = upcoming().filter(fn).sort((x, y) => new Date(x.start) - new Date(y.start))[0]; return e ? dk(e) : today(); };

  /* redraw whenever the schedule or filters change */
  A.mobileRefresh = () => { if (isPhone()) { if (M.searching && document.activeElement && document.activeElement.id === 'm-q') return; draw(); } };
  mq.addEventListener ? mq.addEventListener('change', apply) : mq.addListener(apply);
  window.addEventListener('popstate', () => {
    if (skipPop) { skipPop--; return; }
    const d = [...dlgLayers].pop(); if (d) { d.__byBack = true; d.close(); return; }
    const s = document.getElementById('m-sheet'); if (s && !s.hidden) { closeSheet(true); return; }
    if (M.searching) { M.searching = false; M.q = ''; }
    if (M.tab === 'home' && M.homeSport) { sportLayer = false; M.homeSport = ''; draw(); window.scrollTo(0, 0); return; }
    if (M.tab !== 'home') { tabLayer = false; M.tab = 'home'; draw(); window.scrollTo(0, 0); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isPhone()) { const s = document.getElementById('m-sheet'); if (s && !s.hidden) closeSheet(); else if (M.searching) { M.searching = false; M.q = ''; draw(); } } });
  /* the "LIVE · 32m remaining" labels and live rows stay current */
  setInterval(() => { if (isPhone() && !document.hidden && (M.tab === 'live' || M.tab === 'home') && !(document.activeElement && document.activeElement.id === 'm-q')) draw(); }, 60000);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(apply, 0)); else setTimeout(apply, 0);
})(window.ASBH);
