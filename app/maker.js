// The maker page. Its texts are in the page itself, see tools/build.py.
const PAGE = JSON.parse(document.getElementById('texts').textContent), w = PAGE.ui, lang = PAGE.lang;
const $ = id => document.getElementById(id), KEY = 'gedicht';
const FIELDS = ['title', 'to', 'closing', 'name'], SWITCHES = ['caps', 'signs', 'symbols', 'wrap'];
const blank = () => ({ text: '', title: '', to: '', closing: '', name: '', theme: '', art: [], caps: true, signs: true, symbols: true, wrap: false });
let s = blank(), ready = false, row = 0, timer, noteTimer;
const put = (text, values) => text.replace(/\{(\w+)\}/g, (m, k) => values[k]);

// Words that give away the occasion. The mood follows them until somebody picks one.
const OCCASION = [
  ['memory', /overleden|overlijden|begrafenis|afscheid van|in memoriam|rust zacht|we missen je|wij missen je|passed away|funeral|rest in peace|we miss you|verstorben|gestorben|beerdigung|ruhe in frieden|wir vermissen|décédé|enterrement|repose en paix|tu nous manques|falleci|funeral|descansa en paz|te echamos de menos/],
  ['newyear', /nieuwjaar|nieuw jaar|oud en nieuw|jaarwisseling|new year|neujahr|neues jahr|silvester|bonne année|nouvel an|nouvelle année|año nuevo|nochevieja/],
  ['sinterklaas', /sint(?!\p{L})|sinterklaas|pepernoot|pepernoten|stoomboot|mijter|schimmel|saint nicholas|nikolaus|saint[ -]nicolas|san nicolás/u],
  ['christmas', /kerst|rendier|santa|christmas|xmas|reindeer|weihnacht|christkind|rentier|noël|navidad|reyes magos/],
  ['birthday', /jarig|verjaardag|gefeliciteerd|hoera|birthday|geburtstag|alles gute|glückwunsch|anniversaire|cumpleaños|felicidades/],
  ['love', /liefste|verliefd|valentijn|hou van|houd van|bruiloft|bruid|valentine|love you|in love|wedding|liebe dich|verliebt|valentinstag|hochzeit|je t'aime|je t’aime|amoureu|mariage|saint-valentin|te quiero|te amo|enamorad|boda/],
  ['night', /droom|dromen|slaap|slapen|welterusten|sterren|dream|sleep|good ?night|lullaby|stars|schlaf|gute nacht|träum|sterne|bonne nuit|dors |rêve|étoiles|buenas noches|duerm|sueñ|estrellas/],
  ['spring', /lente|bloem|tuin|moeder|mama|bedankt|zomer|vakantie|spring|flower|garden|mother|summer|thank|frühling|blume|garten|mutter|danke|sommer|printemps|fleur|jardin|maman|merci|été|primavera|flor|mamá|gracias|verano/]];
const own = () => chunks(s.text).length > 0;
const words = () => [s.title, s.text, s.closing, s.name].join(' ').toLowerCase();
const mood = () => s.theme || (OCCASION.find(o => o[1].test(words())) || ['christmas'])[0];
const tongue = () => detect(s.text.slice(0, 5000), lang) || lang;

// What the preview shows: your poem, or the example as long as there is none.
function current() {
  if (!own()) return { ...PAGE.example, theme: s.theme || 'christmas', to: s.to, wrap: s.wrap };
  const l = tongue(), fix = t => t.split('\n').map(x => neat(x, l, s)).join('\n');
  const verses = chunks(s.text).slice(0, MAX_SCREENS).map((lines, i) => ({ lines: lines.map(x => neat(x, l, s)), ...(typeof s.art[i] === 'string' ? { drawing: s.art[i] } : {}) }));
  return tidy({ title: fix(s.title), theme: mood(), lang: l, verses, closing: fix(s.closing), name: s.signs ? signs(s.name, l) : s.name, to: s.to, wrap: s.wrap, symbols: s.symbols });
}
// Chosen drawings stay with their verse when one is added or removed above it, and go when a verse is replaced by another.
const alike = (x, y) => { const a = new Set(simple(x).match(/[\p{L}\p{N}]+/gu)), b = simple(y).match(/[\p{L}\p{N}]+/gu) || []; return b.filter(k => a.has(k)).length * 3 >= Math.min(a.size, b.length); };
function follow(before, after) {
  const a = chunks(before).map(String), b = chunks(after).map(String), art = Array(b.length).fill(null);
  let top = 0, end = 0;
  while (top < a.length && top < b.length && a[top] === b[top]) top++;
  while (end < a.length - top && end < b.length - top && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
  for (let i = 0; i < b.length; i++) {
    const old = i >= b.length - end ? i - b.length + a.length : i;
    if (i < top || i >= b.length - end || old < a.length - end && alike(a[old], b[i])) art[i] = s.art[old] ?? null;
  }
  return art;
}

function note(text, action, run) {
  $('note').textContent = text; clearTimeout(noteTimer);
  if (action) { const b = document.createElement('button'); b.type = 'button'; b.textContent = action; b.onclick = () => { $('note').textContent = ''; run(); }; $('note').append(b); }
  noteTimer = setTimeout(() => $('note').textContent = '', action ? 9000 : 3500);
}
const tell = data => { if (ready) $('view').contentWindow.postMessage(data, location.origin === 'null' ? '*' : location.origin); };
const undo = old => () => { s = old; fields(); paint(); };
function fields() { FIELDS.forEach(k => $(k).value = s[k]); SWITCHES.forEach(k => $(k).checked = s[k]); $('poem').value = s.text; }

function paint() {
  const p = tidy(current()), t = THEMES[p.theme], root = document.documentElement.style, mine = own(), count = chunks(s.text).length;
  root.colorScheme = p.theme === 'spring' ? 'light' : 'dark';
  root.setProperty('--sky', t.sky[0]); root.setProperty('--ink', t.ink); root.setProperty('--accent', t.accent);
  document.querySelector('meta[name=theme-color]').content = t.sky[0];
  document.querySelector(`#themes [value=${p.theme}]`).checked = true;
  $('art-set').hidden = !mine; $('example').hidden = mine; $('clear').hidden = !(mine || FIELDS.some(k => s[k]));
  $('screens').textContent = !mine ? '' : count > MAX_SCREENS ? put(w.cut, { n: count, max: MAX_SCREENS }) : count > 1 ? put(w.screens, { n: count }) : '';
  $('title').placeholder = mine ? heading({ ...p, title: '' }) : PAGE.example.title;
  $('closing').placeholder = mine ? '' : PAGE.example.closing; $('name').placeholder = mine ? '' : PAGE.example.name;
  // Keep the rows themselves, so the keyboard focus stays where it is.
  const list = $('verses');
  while (list.children.length > p.verses.length) list.lastChild.remove();
  p.verses.forEach((v, i) => {
    let li = list.children[i];
    if (!li) {
      li = document.createElement('li'); li.innerHTML = '<button type="button"><span class="thumb"></span><span class="words"></span><span class="change"></span></button>';
      li.firstChild.onclick = () => choose(i); list.append(li);
    }
    const [thumb, text, change] = li.firstChild.children;
    if (thumb.dataset.is !== v.drawing) { thumb.dataset.is = v.drawing; thumb.innerHTML = v.drawing ? picture(v.drawing, 'row' + i) : ''; }
    text.textContent = v.lines[0]; change.textContent = w.change;
  });
  tell({ poem: p }); warn();
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
}
const soon = () => { clearTimeout(timer); timer = setTimeout(paint, 200); };

// All drawings, in groups, found by any of their words in any language.
function gallery(search, now) {
  const want = simple(search.trim()), box = $('drawings'), groups = {};
  const fits = id => !want || simple(DRAWINGS[id].words.replace(/\*/g, '')).split(/[|,]/).some(x => x.startsWith(want) || want.length > 3 && want.startsWith(x) && x.length > 3);
  Object.keys(DRAWINGS).filter(fits).forEach(id => (groups[DRAWINGS[id].kind] ??= []).push(id));
  const button = id => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', id === now);
    b.innerHTML = `<span class="thumb" aria-hidden="true">${id ? picture(id, 'pick' + id) : ''}</span>${id ? esc(nameOf(id, lang)) : w.none}`;
    b.onclick = () => take(id); return b;
  };
  box.replaceChildren(...Object.entries(groups).flatMap(([kind, ids]) => { const h = document.createElement('h3'); h.textContent = w.kinds[kind]; return [h, ...ids.map(button)]; }));
  if (!want) box.prepend(button(''));
  if (!box.children.length) box.textContent = w.nothing;
}
function choose(i) {
  row = i; tell({ go: i });
  const now = tidy(current()).verses[i].drawing;
  $('search').value = ''; gallery('', now);
  $('emoji').value = has(DRAWINGS, now) ? '' : now;
  $('pick').showModal();
}
function take(drawing) {
  // Choosing one fixes the others too, so nothing else suddenly changes.
  s.art = tidy(current()).verses.map(v => v.drawing); s.art[row] = drawing;
  $('pick').close(); paint(); tell({ go: row });
}

function fill(raw) {
  const p = tidy(raw), old = s, had = own();
  s = { ...blank(), text: p.verses.map(v => v.lines.join('\n')).join('\n\n'), title: p.title, to: p.to, closing: p.closing, name: p.name, theme: p.theme, art: p.verses.map(v => v.drawing), symbols: p.symbols, wrap: p.wrap };
  fields(); paint(); tell({ go: -1 });
  if (had) note(w.replaced, w.back, undo(old)); else $('note').textContent = '';
}
function save(name, blob) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 9000);
}
const fileName = p => simple(heading(p)).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'gedicht';

// Says what can't be shared, while typing and before giving, and offers to take it out.
function warn() {
  const bad = own() && guard(current()), text = bad ? `${w.stop[bad.kind]}: “${bad.found}”. ` : '';
  if ($('stop-text').textContent !== text) $('stop-text').textContent = text;
  $('stop').hidden = !bad;
  return bad;
}
function mend() {
  const old = s; s = { ...s };
  const text = repair(s.text); s.art = follow(s.text, text); s.text = text;
  FIELDS.forEach(k => { if (inspect(s[k])) s[k] = repair(s[k]); });
  // Still wrong when put together, such as half a sentence in the title: drop the small fields.
  for (const k of ['title', 'closing', 'name', 'to']) if (own() && guard(current())) s[k] = '';
  fields(); paint(); $('poem').focus({ preventScroll: true });
  note(w.fixed, w.back, undo(old));
}

async function give() {
  if (!own()) { note(w.first); $('poem').focus(); return; }
  clearTimeout(timer); paint();
  if (warn()) { $('stop').scrollIntoView({ block: 'center' }); $('fix').focus({ preventScroll: true }); return; }
  const p = tidy(current()), code = await toLink(p), url = new URL('../g/#' + code, location.href).href, c = $('code'), pen = c.getContext('2d');
  const linked = code.length <= MAX_LINK, fits = url.length < 2300;
  $('link-set').hidden = !linked; $('too-long').hidden = linked;
  $('link').value = url; $('open').href = url; $('send').hidden = !navigator.share; $('size').textContent = !linked ? '' : w.long;
  if (fits) {
    const m = qr(url), dot = Math.max(4, Math.floor(900 / (m.length + 8)));
    c.width = c.height = dot * (m.length + 8);
    pen.fillStyle = '#fff'; pen.fillRect(0, 0, c.width, c.height); pen.fillStyle = '#081522';
    $('size').textContent = put(w.big, { n: Math.max(3, Math.ceil(m.length * .06 + .5)) });
    m.forEach((r, y) => r.forEach((on, x) => { if (on) pen.fillRect((x + 4) * dot, (y + 4) * dot, dot, dot); }));
  }
  c.hidden = $('save-code').hidden = !fits;
  if (!$('gift').open) $('gift').showModal();
}

$('themes').innerHTML = Object.entries(THEMES).map(([id, t]) => `<label><input type="radio" name="theme" value="${id}"><i style="background:radial-gradient(circle at 42% 38%,${t.moon})"><svg viewBox="0 0 320 330" aria-hidden="true">${FACE[t.face]}</svg></i><span>${esc(t.name[LANGS.indexOf(lang)])}</span></label>`).join('');
document.querySelectorAll('[data-face]').forEach(x => { const t = THEMES[x.dataset.face]; x.style.background = `radial-gradient(circle at 42% 38%,${t.moon})`; x.innerHTML = `<svg viewBox="0 0 320 330">${FACE[t.face]}</svg>`; });
document.querySelectorAll('[data-draw]').forEach(x => x.innerHTML = picture(x.dataset.draw, 'show' + x.dataset.draw));
$('poem').placeholder = PAGE.example.verses.map(v => v.lines.join('\n')).join('\n\n');

$('poem').addEventListener('input', e => { s.art = follow(s.text, e.target.value); s.text = e.target.value; soon(); });
$('poem').addEventListener('click', e => { if (own()) tell({ go: Math.max(0, chunks(s.text.slice(0, e.target.selectionStart) + 'x').length - 1) }); });
FIELDS.forEach(k => $(k).addEventListener('input', e => { s[k] = e.target.value; soon(); }));
SWITCHES.forEach(k => $(k).addEventListener('change', e => { s[k] = e.target.checked; paint(); if (k === 'wrap' && s.wrap) tell({ poem: tidy(current()), unwrap: true }); }));
$('form').addEventListener('submit', e => e.preventDefault());
$('themes').addEventListener('change', e => { s.theme = e.target.value; paint(); });
$('example').onclick = () => fill(PAGE.example);
$('clear').onclick = () => { const old = s; s = blank(); fields(); paint(); tell({ go: -1 }); note(w.cleared, w.back, undo(old)); };
$('fix').onclick = mend;
$('load').onclick = () => $('file').click();
$('file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    if (f.size > 200000) throw 0;
    const p = JSON.parse(await f.text()); if (!tidy(p).verses.length) throw 0;
    fill(p);
  } catch { note(w.wrong); }
};
document.querySelectorAll('[data-use]').forEach(b => b.onclick = () => { fill(b.dataset.use === 'main' ? PAGE.example : { ...PAGE.poems[b.dataset.use], symbols: true }); $('maker').scrollIntoView(); });
$('search').addEventListener('input', e => gallery(e.target.value, s.art[row]));
$('own').onsubmit = () => { const e = $('emoji').value.trim(); if (e) take(e); };
$('give').onclick = give;
const looking = on => { document.body.classList.toggle('looking', on); $('look').setAttribute('aria-expanded', on); $('look').textContent = on ? w.edit : w.look; };
$('look').onclick = () => looking(!document.body.classList.contains('looking'));
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('link').value); } catch { $('link').select(); document.execCommand('copy'); } $('copy').textContent = w.copied; setTimeout(() => $('copy').textContent = w.copy, 2500); };
$('send').onclick = () => navigator.share({ title: heading(tidy(current())), url: $('link').value }).catch(() => {});
$('save-code').onclick = () => $('code').toBlob(b => save(fileName(tidy(current())) + '-qr.png', b));
$('save-page').onclick = () => { const p = tidy(current()); save(fileName(p) + '.html', new Blob([page(p)], { type: 'text/html' })); };
$('save-file').onclick = () => { const p = tidy(current()); save(fileName(p) + '.json', new Blob([JSON.stringify(p, null, 2)], { type: 'application/json' })); };
$('menu').onclick = () => { const on = $('nav').classList.toggle('open'); $('menu').setAttribute('aria-expanded', on); };
$('nav').addEventListener('click', e => { if (e.target.closest('a')) { $('nav').classList.remove('open'); $('menu').setAttribute('aria-expanded', false); looking(false); } });
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
addEventListener('message', e => { if (e.source === $('view').contentWindow && e.data === 'ready') { ready = true; paint(); } });

try { const old = JSON.parse(localStorage.getItem(KEY)); if (old) for (const k in s) if (typeof old[k] === typeof s[k]) s[k] = old[k]; if (!Array.isArray(s.art)) s.art = []; } catch {}
fields(); paint();
// The preview may have been ready before this script was listening.
if (!ready && $('view').contentDocument && $('view').contentDocument.readyState === 'complete') { ready = true; paint(); }
