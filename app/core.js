// Shared by all pages: texts, loading scripts when they are needed, messages, installing, and working without internet.
const PAGE = JSON.parse(document.getElementById('texts').textContent), w = PAGE.ui, lang = PAGE.lang, root = document.documentElement;
const $ = id => document.getElementById(id), put = (text, values) => text.replace(/\{(\w+)\}/g, (m, k) => values[k] ?? m);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, props = {}, ...inside) => { const x = document.createElement(tag); for (const k in props) k in x ? x[k] = props[k] : x.setAttribute(k, props[k]); x.append(...inside); return x; };

const loaded = {};
const load = name => loaded[name] ??= [...document.scripts].some(x => x.getAttribute('src') === PAGE.files[name]) ? Promise.resolve() : new Promise((yes, no) => { const x = el('script', { src: PAGE.files[name], onload: yes, onerror: () => { delete loaded[name]; x.remove(); no(new Error('no ' + name)); } }); document.head.append(x); });
const need = (...names) => names.reduce((before, n) => before.then(() => load(n)), Promise.resolve());
// The same, for a button: tells it when a part of the app can't be fetched.
const want = (...names) => need(...names).then(() => true, () => { note(w.noNet); return false; });
const book = async l => { await need('rhyme'); return openBook(l, PAGE.files['book-' + l]); };
const whenIdle = f => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 2500 }) : setTimeout(f, 400);

// A message at the bottom. With a button it stays longer, and as long as somebody is pointing at it.
let noteTimer, noteAt = 0;
function note(text, action, run) {
  noteAt = performance.now();
  const n = $('note'), leave = () => { clearTimeout(noteTimer); noteTimer = setTimeout(() => n.matches(':hover, :focus-within') ? leave() : n.textContent = '', action ? 12000 : 3600); };
  n.textContent = text;
  if (action) n.append(el('button', { type: 'button', textContent: action, onclick: () => { n.textContent = ''; run(); } }));
  leave();
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); } catch { const t = el('textarea', { value: text }); (document.querySelector('dialog[open]') || document.body).append(t); t.select(); document.execCommand('copy'); t.remove(); }
}

// Installing. Each browser does it in its own way.
const agent = navigator.userAgent, installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ios = /iPhone|iPad|iPod/.test(agent) || /Macintosh/.test(agent) && navigator.maxTouchPoints > 1;
let invite;
const place = () => installed ? 'done' : invite ? 'ready' : ios ? 'ios' : /Macintosh/.test(agent) && /Version\/.*Safari/.test(agent) ? 'mac' : /Firefox/.test(agent) ? /Android/.test(agent) ? 'firefoxAndroid' : /Windows/.test(agent) ? 'firefoxWin' : 'other' : /Android/.test(agent) ? 'android' : 'other';
function offer() {
  const how = place();
  if ($('install')) $('install').hidden = !(how === 'ready' || how === 'ios');
  if ($('install2')) $('install2').hidden = how !== 'ready';
  if ($('app-how') && w.appHow) $('app-how').textContent = w.appHow[how];
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; offer(); });
addEventListener('appinstalled', () => { invite = null; offer(); $('install') && ($('install').hidden = true); });
for (const id of ['install', 'install2']) if ($(id)) $(id).onclick = async () => {
  if (!invite) { location.href = PAGE.app + '#help'; setTimeout(() => $('as-app') && $('as-app').scrollIntoView(), 60); return; }
  const ask = invite; invite = null; await ask.prompt(); offer();
};
offer();

// Work without internet. The current language comes first, the rest follows in the background, but not for people who are saving data.
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const had = !!navigator.serviceWorker.controller, link = navigator.connection || {};
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) note(w.fresh, w.reload, () => location.reload()); });
  navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.ready) root.classList.add('ready-offline'); });
  addEventListener('load', () => whenIdle(async () => {
    try {
      await navigator.serviceWorker.register(PAGE.up + 'sw.js', { updateViaCache: 'none' });
      const worker = (await navigator.serviceWorker.ready).active, away = f => f.replace(PAGE.up, '');
      const books = Object.keys(PAGE.files).filter(k => k.startsWith('book-')), mine = 'book-' + lang, page = PAGE.app.replace(PAGE.up, '');
      const first = [PAGE.files[mine], ...Object.keys(PAGE.files).filter(k => !k.startsWith('book-')).map(k => PAGE.files[k])].map(away).concat(page, 'fonts/hand.woff2', 'fonts/book.woff2', 'fonts/ui.woff2', 'img/icon.svg');
      const rest = [...books.filter(k => k !== mine).map(k => away(PAGE.files[k])), 'fonts/play.woff2', 'fonts/fairy.woff2', 'fonts/type.woff2', 'g/', 'g/en/', 'g/de/', 'g/fr/', 'g/es/', '', 'maak/', 'en/', 'de/', 'fr/', 'es/'];
      worker.postMessage({ fetch: link.saveData || /2g/.test(link.effectiveType || '') ? first : [...first, ...rest] });
    } catch {}
  }));
}
addEventListener('offline', () => note(w.offline));
document.addEventListener('click', e => document.querySelectorAll('.langs[open]').forEach(d => { if (!d.contains(e.target)) d.open = false; }));
