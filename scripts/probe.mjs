/* Debug helper: prints the shape of a page (status, type, links, embedded JSON) so new sources can be wired up. */
for (const u of process.argv.slice(2)) {
  try {
    const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36', 'accept-language': 'en' } });
    const t = await r.text();
    console.log('\n=====', u, r.status, r.headers.get('content-type'), t.length);
    const nd = /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/.exec(t);
    if (nd) console.log('NEXT_DATA', nd[1].length, nd[1].slice(0, 2500));
    const links = [...new Set([...t.matchAll(/href="([^"]*(?:article|news|\/rugby\/|\/football\/)[^"]*)"/g)].map((m) => m[1]))].slice(0, 25);
    console.log('LINKS', links.join('\n'));
    const apis = [...new Set([...t.matchAll(/["'](\/?api[x]?\/[^"'\s]{3,120})["']/g)].map((m) => m[1]))].slice(0, 30);
    console.log('APIS', apis.join('\n'));
    if (!nd) console.log('HEAD', t.slice(0, 3000));
  } catch (e) { console.log('ERR', u, e.message); }
}
