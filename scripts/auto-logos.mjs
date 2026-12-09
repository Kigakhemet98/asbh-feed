/* Finds crests / logos for teams and competitions that the apps show without one, so missing logos
 * fix themselves instead of waiting for a release.
 *  1. loads the apps' own team and logo lists (app-src branch, APP_DIR) plus what is already sent over the air
 *  2. walks feed.json: every team / competition the apps cannot draw a logo for
 *  3. looks each one up on Wikipedia (search → the article's lead image), keeping only images whose file name
 *     says logo / crest / badge / emblem (so a stadium photo is never used)
 *  4. saves a 256 px PNG in logos/auto/ and records it in state/auto-logos.json; build-feed.mjs sends it to
 *     the apps (feed.teams / feed.compLogos). Misses are retried after 7 days.
 * Runs from .github/workflows/auto-logos.yml. Individual sports (fighters, golfers, players) are skipped. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const APP = process.env.APP_DIR || path.join(ROOT, '..', 'app-src', 'app');
const STATE = path.join(ROOT, 'state', 'auto-logos.json');
const OUT = path.join(ROOT, 'logos', 'auto'); fs.mkdirSync(OUT, { recursive: true });
const UA = 'asbh-feed-auto-logos/1.0 (https://github.com/Kigakhemet98/asbh-feed; non-commercial)';
const MAX = +(process.env.MAX || 60);
const state = (() => { try { return JSON.parse(fs.readFileSync(STATE, 'utf8')); } catch (e) { return {}; } })();
state.teams = state.teams || []; state.block = state.block || [];   // block: wrong matches removed by hand, never looked up again
 state.comps = state.comps || []; state.misses = state.misses || {};

/* ---------- the apps' registry, run as the apps run it ---------- */
const store = {};
const ctx = { console, setTimeout, clearTimeout, URL, URLSearchParams, Date, Math, JSON, Promise,
  localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = String(v); } },
  document: { addEventListener() {}, createElement: () => ({ style: {} }), head: { appendChild() {} }, documentElement: { style: {} } },
  navigator: { onLine: true, userAgent: 'node' }, matchMedia: () => ({ matches: false, addEventListener() {} }) };
ctx.window = ctx; ctx.globalThis = ctx; ctx.window.ASBH = {};
vm.createContext(ctx);
for (const f of ['core', 'data-countries', 'data-sports', 'data-channels', 'data-teams', 'logos', 'clean']) {
  try { vm.runInContext(fs.readFileSync(path.join(APP, 'js', f + '.js'), 'utf8'), ctx, { filename: f + '.js' }); } catch (e) { console.log('load', f, e.message); }
}
const A = ctx.ASBH;
(A.TEAMS || []).forEach((t) => A.addTeam && A.addTeam(t));
const feed = JSON.parse(fs.readFileSync(path.join(ROOT, 'feed.json'), 'utf8'));
for (const t of [].concat(feed.teams || [], state.teams)) if (A.addTeam) A.addTeam({ ...t, logo: t.logo || 'x' });
const remote = [].concat(feed.compLogos || [], state.comps.map((c) => ({ comp: c.comp, logo: 'x' })));
A.COMP_LOGOS_REMOTE = remote.map((l) => { try { return [new RegExp(l.comp, 'i'), l.logo]; } catch (e) { return null; } }).filter(Boolean);
if (feed.rules && A.addCleanRules) A.addCleanRules(feed.rules);

/* ---------- what is missing ---------- */
const PEOPLE = /^(ufc|mma|boxing|wwe|golf|tennis|darts|athletics|cycling|motorsport|f1|formula1|snooker|horse-?racing|swimming|other|esports|chess)$/i;
const PLACEHOLDER = /^(tbd|tbc|team|winner|loser|home|away|session|day|sf\d|qf\d|r\d|match|game|group|pool|heat|leg)\b|\/| & |^\d/i;
const slug = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const teams = new Map(); const comps = new Map();
for (const e0 of feed.events || []) {
  const e = { ...e0 }; try { A.cleanEvent(e); } catch (err) { /* keep raw */ }
  const comp = A.canonComp ? A.canonComp(e.comp || '') : e.comp;
  const c0 = String(comp || '').split('·')[0].trim();
  if (c0 && !/^(football|basketball|volleyball|handball|rugby|cricket|hockey|other)$/i.test(c0) && !A.compLogo(comp)) comps.set(slug(c0), { name: c0, sport: e.sport });
  if (PEOPLE.test(e.sport || '')) continue;
  for (const n of [e.home, e.away]) {
    if (!n || PLACEHOLDER.test(n) || /^[A-Z0-9]{2,5}$/.test(n) || n.length < 3) continue;   // codes are resolved by name, not guessed
    if (A.teamLogo(n, 'light', e.sport) || (A.guessTeam && A.guessTeam(n, e.sport, c0))) continue;
    const k = e.sport + ':' + slug(n); const t = teams.get(k) || { name: n, sport: e.sport, comps: new Set() }; t.comps.add(c0); teams.set(k, t);
  }
}
/* teams the apps read on the device only (DAZN, NBA…) never reach feed.json: state/auto-logos-seed.json lists them */
try { for (const t of JSON.parse(fs.readFileSync(path.join(ROOT, 'state', 'auto-logos-seed.json'), 'utf8')).teams || []) {
  if (A.teamLogo(t.name, 'light', t.sport)) continue; const k = t.sport + ':' + slug(t.name); if (!teams.has(k)) teams.set(k, { name: t.name, sport: t.sport, q: t.q, comps: new Set([t.comp].filter(Boolean)) }); } } catch (e) { /* no seed */ }
console.log('missing teams', teams.size, 'competitions', comps.size);

/* ---------- Wikipedia lookup ---------- */
const WORD = { football: 'football club', basketball: 'basketball team', rugby: 'rugby team', cricket: 'cricket team', volleyball: 'volleyball club',
  handball: 'handball club', hockey: 'hockey team', nfl: 'American football team', mlb: 'baseball team', netball: 'netball team', futsal: 'futsal club' };
const LOGO = /logo|crest|badge|emblem|escudo|wappen|insignia|shield|\.svg$/i;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function lookup(q, name) {
  const p = new URLSearchParams({ action: 'query', format: 'json', generator: 'search', gsrsearch: q, gsrlimit: '4', prop: 'pageimages', piprop: 'thumbnail|name', pithumbsize: '256', pilicense: 'any', redirects: '1' });
  const j = await (await fetch('https://en.wikipedia.org/w/api.php?' + p, { headers: { 'user-agent': UA } })).json();
  const pages = Object.values((j.query || {}).pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
  const words = slug(name).split('-').filter((w) => w.length > 2 && !/^(fc|club|the|sports|sc)$/.test(w));
  for (const pg of pages) {
    const title = slug(pg.title);
    if (!pg.thumbnail || !LOGO.test(pg.pageimage || '') || !words.some((w) => title.includes(w))) continue;
    const r = await fetch(pg.thumbnail.source, { headers: { 'user-agent': UA } }); if (!r.ok) continue;
    const buf = Buffer.from(await r.arrayBuffer()); if (buf.length < 400) continue;
    return { buf, page: pg.title, image: pg.pageimage, ext: /\.jpe?g$/i.test(pg.thumbnail.source) ? 'jpg' : 'png' };
  }
  return null;
}
const recent = (k) => state.misses[k] && Date.now() - state.misses[k] < 7 * 864e5;
if (process.env.LIST) { for (const [k] of teams) console.log("T", k); for (const [k, c] of comps) console.log("C", c.name); }
let done = 0;
for (const [k, t] of teams) {
  if (done >= MAX) break; if (state.block.includes(k) || recent(k) || state.teams.some((x) => x.key === k)) continue; done++;
  try {
    const hit = await lookup(t.q || `${t.name} ${WORD[t.sport] || t.sport}`, t.name);
    if (!hit) { state.misses[k] = Date.now(); console.log('miss', k); continue; }
    const file = `auto/${slug(t.sport)}-${slug(t.name)}.${hit.ext}`; fs.writeFileSync(path.join(ROOT, 'logos', file), hit.buf);
    state.teams.push({ key: k, id: 'auto-' + slug(t.sport) + '-' + slug(t.name), name: t.name, sport: t.sport, aliases: [slug(t.name)], comps: [...t.comps].filter(Boolean), file, source: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(hit.page.replace(/ /g, '_')), image: hit.image });
    console.log('team', t.name, '→', hit.page);
  } catch (e) { console.log('error', k, e.message); }
  await wait(250);
}
for (const [k, c] of comps) {
  if (done >= MAX) break; const key = 'comp:' + k; if (recent(key) || state.comps.some((x) => x.key === key)) continue; done++;
  try {
    const hit = await lookup(c.name.replace(/\b(\d{2}\/\d{2}|\d{4})\b/g, '') + ' ' + (c.sport === 'football' ? 'football' : c.sport || ''), c.name);
    if (!hit) { state.misses[key] = Date.now(); console.log('miss', key); continue; }
    const file = `auto/comp-${k}.${hit.ext}`; fs.writeFileSync(path.join(ROOT, 'logos', file), hit.buf);
    state.comps.push({ key, comp: '^' + c.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', name: c.name, file, source: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(hit.page.replace(/ /g, '_')), image: hit.image });
    console.log('comp', c.name, '→', hit.page);
  } catch (e) { console.log('error', key, e.message); }
  await wait(250);
}
fs.writeFileSync(STATE, JSON.stringify(state, null, 1));
console.log('looked up', done, '· teams', state.teams.length, '· competitions', state.comps.length);
