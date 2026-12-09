/* Debug helper: prints the shape of a page so new sources can be wired up. PROBE_MARK=text prints the HTML around it. */
const mark = process.env.PROBE_MARK || '';
for (const u of process.argv.slice(2)) {
  try {
    const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36', 'accept-language': 'en' } });
    const t = await r.text();
    console.log('\n=====', u, r.status, t.length);
    console.log('META', [...t.matchAll(/<meta[^>]+(?:property|name)="(og:[a-z:_]+|article:[a-z_]+|twitter:[a-z]+|description)"[^>]*>/g)].map((m) => m[0].slice(0, 260)).join('\n'));
    console.log('TIME', [...t.matchAll(/"(datePublished|publishedAt|publishDate|published_at|createdAt)"\s*:\s*"([^"]+)"/g)].slice(0, 3).map((m) => m[1] + '=' + m[2]).join(' '));
    for (const k of mark.split('|').filter(Boolean)) { const i = t.indexOf(k); if (i >= 0) console.log('MARK', k, '\n' + t.slice(Math.max(0, i - 2500), i + 4000)); else console.log('MARK', k, 'not found'); }
  } catch (e) { console.log('ERR', u, e.message); }
}
