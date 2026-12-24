// The service worker: makes the app start fast and work without internet. tools/build.py writes it to sw.js, with a new version when something changes.
const VERSION = '14bfd7f1b5', FILES = ["app/app.js?v=3f6ae0a3", "app/core.js?v=2d173034", "app/drawings.js?v=b64d447d", "app/engine.js?v=89e6d02f", "app/give.js?v=224084fd", "app/guard.js?v=fe7e1d78", "app/maker.css?v=279e2ede", "app/maker.js?v=3ddb907b", "app/mp4.js?v=b0181e2d", "app/polish.js?v=483f100a", "app/qr.js?v=7a4078e7", "app/rhyme.js?v=f1b4c621", "app/rhymebox.js?v=c1fda31e", "app/show.js?v=71c7e0c6", "app/speaker.js?v=eaba197d", "app/voice.js?v=7611eaad", "rhymes/de.csv?v=0b2e40d7", "rhymes/en.csv?v=0df64569", "rhymes/es.csv?v=efe4c550", "rhymes/fr.csv?v=029a539f", "rhymes/nl.csv?v=6f7ea6d7"], NAME = 'gedicht', HERE = new URL('./', self.location).href;
const fresh = new Set(FILES.map(f => HERE + f));

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  // Old versions of files go, everything that stayed the same is kept.
  const box = await caches.open(NAME);
  for (const r of await box.keys()) if (new URL(r.url).searchParams.has('v') && !fresh.has(r.url)) await box.delete(r);
  await self.clients.claim();
})()));

const keep = async (request, answer) => { if (answer.ok && answer.type === 'basic') { const copy = answer.clone(); (await caches.open(NAME)).put(request, copy).catch(() => {}); } return answer; };
const stored = (request, loose) => caches.open(NAME).then(box => box.match(request, { ignoreSearch: loose }));
// Pages: the newest one, or the stored one when the network is slow or gone.
async function newest(request) {
  const plain = new Request(request.url.split(/[?#]/)[0]);
  const net = fetch(request).then(a => keep(plain, a)), old = stored(plain, true);
  try { return await Promise.race([net, new Promise((_, no) => setTimeout(no, 3000))]); }
  catch { return await old || net; }
}
// Files with a version never change.
const once = async request => await stored(request) || keep(request, await fetch(request));
// The rest: the stored one now, a newer one for next time.
async function soon(request) {
  const old = await stored(request), net = fetch(request).then(a => keep(request, a));
  if (!old) return net;
  net.catch(() => {}); return old;
}
// Text shared from another app stays on the phone: it goes from here straight into the part of the address after the #.
async function shared(request) {
  const form = await request.formData(), q = new URLSearchParams();
  for (const k of ['title', 'text']) if (form.get(k)) q.set(k, form.get(k));
  return Response.redirect(new URL('./#' + q, request.url), 303);
}

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (!r.url.startsWith(HERE)) return;
  if (r.method === 'POST' && u.pathname.endsWith('/shared')) return e.respondWith(shared(r));
  if (r.method !== 'GET' || r.headers.has('range')) return;
  e.respondWith(r.mode === 'navigate' ? newest(r) : u.searchParams.has('v') || /\/(fonts|voices)\//.test(u.pathname) ? once(r) : soon(r));
});

// The page asks for the rest when it has nothing better to do: one file at a time, so nobody notices.
self.addEventListener('message', e => {
  if (!e.data || !Array.isArray(e.data.fetch)) return;
  e.waitUntil((async () => {
    const box = await caches.open(NAME); let done = 0;
    for (const f of e.data.fetch) {
      const u = new URL(f, HERE).href;
      try { if (u.startsWith(HERE) && !await box.match(u)) { const a = await fetch(u, { priority: 'low' }); if (a.ok) await box.put(u, a); } done++; } catch {}
    }
    if (e.source) e.source.postMessage({ ready: done === e.data.fetch.length });
  })());
});
