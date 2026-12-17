/* one-off diagnostics: saves what each guide currently serves to probe/ (uploaded as a workflow artifact, not committed) */
import fs from 'node:fs';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36';
fs.mkdirSync('probe', { recursive: true });
const save = (n, s) => fs.writeFileSync('probe/' + n, typeof s === 'string' ? s : JSON.stringify(s, null, 1));
const tryit = async (n, f) => { try { await f(); } catch (e) { save(n + '.error.txt', String(e.stack || e)); } };
await tryit('ssm', async () => { const r = await fetch('https://wsd.supersport.com/media/ms_schedule.asp', { headers: { 'user-agent': UA } }); save('ssm0.html', r.status + '\n' + new TextDecoder('latin1').decode(await r.arrayBuffer())); });
await tryit('lst', async () => { const r = await fetch('https://www.livesoccertv.com/competitions/uganda/super-league/', { headers: { 'user-agent': UA, 'accept-language': 'en' } }); save('lst.html', r.status + '\n' + await r.text()); });
await tryit('azam', async () => { const d = new Date(Date.now() + 3 * 3600e3); const mid = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - 3 * 3600e3; const out = [];
  for (const o of [0, 1]) for (let off = 0; off < 400; off += 100) { const r = await fetch(`https://api.aztv.videoready.tv/content-detail-service/pub/v1/mybox/${mid + o * 864e5}?offset=${off}&limit=100`, { headers: { platform: 'WEBAPP', language: 'en', local: 'WEBAPP' } }); const j = await r.json(); const m = (j.data && j.data.meta && j.data.meta.meta) || []; if (!m.length) break;
    for (const ch of m) if (/sport/i.test(ch.title || '')) out.push({ ch: ch.title, rows: (ch.channelDay || []).map((e) => [new Date(e.eventStartUtc).toISOString(), e.title]) }); }
  save('azam.json', out); });
await tryit('st', async () => { const { chromium } = await import('playwright'); const b = await chromium.launch();
  const ctx = await b.newContext({ userAgent: UA, timezoneId: 'Africa/Nairobi', locale: 'en-GB', viewport: { width: 480, height: 900 } }); const pg = await ctx.newPage();
  await pg.goto('https://m.startimestv.com/browser/liveDetail?channelId=649', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await pg.waitForSelector('.tv-guide li', { timeout: 30000 }); await pg.waitForTimeout(3000);
  save('st-guide.html', await pg.$eval('.tv-guide', (e) => e.outerHTML).catch(() => 'none'));
  save('st-body.html', (await pg.content()).slice(0, 300000)); await pg.screenshot({ path: 'probe/st.png', fullPage: false });
  const tabs = await pg.$$eval('.tv-guide li', (s) => s.map((x) => ({ t: x.textContent.trim(), vis: !!x.offsetParent, r: x.getBoundingClientRect().toJSON() }))); save('st-tabs.json', tabs);
  const res = [];
  for (let i = 0; i < tabs.length; i++) { try { await pg.$$eval('.tv-guide li', (s, i) => { s[i].scrollIntoView(); (s[i].querySelector('span') || s[i]).click(); }, i); await pg.waitForTimeout(2500);
    res.push({ tab: tabs[i].t, rows: await pg.$$eval('.epg', (els) => els.map((e) => e.innerText.replace(/\s+/g, ' ').trim())) }); } catch (e) { res.push({ tab: tabs[i].t, err: e.message }); } }
  save('st-days.json', res); await b.close(); });
