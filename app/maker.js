const TEXT = {
  nl: {
    head: 'Maak een gedicht om te geven', poem: 'Je gedicht', hint: 'Laat een regel leeg voor een nieuw scherm. De tekeningen en de sfeer kiezen zichzelf uit je woorden.',
    example: 'Begin met dit voorbeeld', load: 'Open een bewaard gedicht', clear: 'Maak leeg', title: 'Titel', closing: 'Groet', name: 'Van', theme: 'Sfeer', art: 'Tekeningen',
    private: 'Je gedicht blijft in deze browser en in de link die je deelt. Het wordt nergens opgeslagen.', give: 'Geef je gedicht', look: 'Bekijk', edit: 'Schrijf verder',
    pick: 'Kies een tekening', none: 'Geen', emoji: 'Of een emoji', use: 'Gebruik', gift: 'Klaar om te geven', saveCode: 'Bewaar QR-code', link: 'Link', copy: 'Kopieer link', send: 'Verstuur',
    open: 'Bekijk het', inside: 'Het hele gedicht zit in de link. Verander je iets, deel dan de nieuwe link.', files: 'Als bestand', savePage: 'Webpagina', saveFile: 'Gedicht om later te bewerken',
    copied: 'Link gekopieerd', first: 'Schrijf eerst een regel, of begin met het voorbeeld', cleared: 'Leeggemaakt.', back: 'Terughalen', wrong: 'Dit is geen gedichtbestand', long: 'Te lang voor een QR-code. De link werkt wel.', change: 'Wijzig', scan: 'QR-code met je gedicht', close: 'Sluit', preview: 'Voorbeeld van je gedicht', from: 'kerstman',
    stop: { link: 'Een link of mailadres kan niet in een gedicht', pay: 'Een kaart- of rekeningnummer kan niet in een gedicht', phone: 'Een telefoonnummer kan niet in een gedicht', scam: 'Dit lijkt op oplichting', threat: 'Een bedreiging kan niet in een gedicht', terror: 'Haat en geweld kunnen niet in een gedicht', adult: '18+ kan niet in een gedicht' }, alter: 'Verander dat stukje, dan kun je het delen.', big: n => `Print hem minstens ${n} cm breed, dan leest elke telefoon hem.`
  },
  en: {
    head: 'Make a poem to give away', poem: 'Your poem', hint: 'Leave a line empty for a new screen. The drawings and the mood pick themselves from your words.',
    example: 'Start with this example', load: 'Open a saved poem', clear: 'Clear', title: 'Title', closing: 'Greeting', name: 'From', theme: 'Mood', art: 'Drawings',
    private: 'Your poem stays in this browser and in the link you share. It is not stored anywhere.', give: 'Give your poem', look: 'Look', edit: 'Keep writing',
    pick: 'Choose a drawing', none: 'None', emoji: 'Or an emoji', use: 'Use', gift: 'Ready to give', saveCode: 'Save QR code', link: 'Link', copy: 'Copy link', send: 'Send',
    open: 'Look at it', inside: 'The whole poem is inside the link. If you change something, share the new link.', files: 'As a file', savePage: 'Web page', saveFile: 'Poem to edit later',
    copied: 'Link copied', first: 'Write a line first, or start with the example', cleared: 'Cleared.', back: 'Bring back', wrong: 'This is not a poem file', long: 'Too long for a QR code. The link does work.', change: 'Change', scan: 'QR code with your poem', close: 'Close', preview: 'Preview of your poem', from: 'santa',
    stop: { link: 'A link or email address can’t be in a poem', pay: 'A card or account number can’t be in a poem', phone: 'A phone number can’t be in a poem', scam: 'This looks like a scam', threat: 'A threat can’t be in a poem', terror: 'Hate and violence can’t be in a poem', adult: 'Adult content can’t be in a poem' }, alter: 'Change that bit and you can share it.', big: n => `Print it at least ${n} cm wide, so every phone can read it.`
  }
};
// Words that give away the occasion. The mood follows them until somebody picks one.
const OCCASION = [
  ['sinterklaas', /sint|sinterklaas|pepernoot|pepernoten|stoomboot|mijter|schimmel|saint nicholas/], ['christmas', /kerst|kerstman|kerstboom|rendier|santa|christmas|xmas|reindeer/],
  ['birthday', /jarig|verjaardag|gefeliciteerd|hoera|birthday|happy \w+teenth/], ['love', /liefste|verliefd|valentijn|hou van|houd van|trouw|bruid|valentine|love you|in love|wedding/],
  ['night', /droom|dromen|slaap|slapen|welterusten|sterren|dream|sleep|good ?night|lullaby|stars/], ['spring', /lente|bloem|tuin|moeder|mama|bedankt|zomer|vakantie|spring|flower|garden|mother|summer|thank/]];
const $ = id => document.getElementById(id), KEY = 'gedicht';
const blank = () => ({ text: '', title: '', closing: '', name: '', theme: '', art: [] });
const examples = {};
let s = blank(), lang = navigator.language.startsWith('nl') ? 'nl' : 'en', ready = false, row = 0, timer, noteTimer;

const chunks = text => text.split(/\n\s*\n/).map(c => c.split('\n').map(l => l.trim()).filter(Boolean)).filter(c => c.length);
const own = () => chunks(s.text).length > 0;
const mood = () => {
  if (s.theme) return s.theme;
  const words = (s.title + ' ' + s.text + ' ' + s.closing + ' ' + s.name).toLowerCase(), hit = OCCASION.find(o => o[1].test(words));
  return hit ? hit[0] : 'christmas';
};
// What the preview shows: your poem, or the example as long as there is none.
function current() {
  if (!own()) return { ...(examples[lang] || { verses: [] }), theme: s.theme || 'christmas' };
  const verses = chunks(s.text).map((lines, i) => typeof s.art[i] === 'string' ? { lines, drawing: s.art[i] } : { lines });
  return tidy({ title: s.title, theme: mood(), lang, verses, closing: s.closing, name: s.name });
}
// Chosen drawings stay with their verse when one is added or removed above it.
function follow(before, after) {
  const a = chunks(before).map(String), b = chunks(after).map(String), art = Array(b.length).fill(null);
  let top = 0, end = 0;
  while (top < a.length && top < b.length && a[top] === b[top]) top++;
  while (end < a.length - top && end < b.length - top && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
  for (let i = 0; i < b.length; i++) {
    const old = i >= b.length - end ? i - b.length + a.length : i;
    if (i < top || i >= b.length - end || old < a.length - end) art[i] = s.art[old] ?? null;
  }
  return art;
}

function note(text, action, run) {
  $('note').textContent = text; clearTimeout(noteTimer);
  if (action) { const b = document.createElement('button'); b.textContent = action; b.onclick = () => { $('note').textContent = ''; run(); }; $('note').append(b); }
  noteTimer = setTimeout(() => $('note').textContent = '', action ? 9000 : 3500);
}
const tell = data => { if (ready) $('view').contentWindow.postMessage(data, location.origin === 'null' ? '*' : location.origin); };

function words() {
  const w = TEXT[lang];
  document.documentElement.lang = lang; document.title = w.head;
  document.querySelectorAll('[data-t]').forEach(x => x.textContent = w[x.dataset.t]);
  document.querySelectorAll('[data-close]').forEach(x => x.setAttribute('aria-label', w.close));
  document.querySelectorAll('[data-lang]').forEach(x => x.setAttribute('aria-pressed', x.dataset.lang === lang));
  $('look').textContent = document.body.classList.contains('looking') ? w.edit : w.look;
  $('view').title = w.preview; $('code').setAttribute('aria-label', w.scan);
  $('themes').replaceChildren(...Object.entries(THEMES).map(([id, t]) => {
    const l = document.createElement('label');
    l.innerHTML = `<input type="radio" name="theme" value="${id}"><i style="background:radial-gradient(circle at 42% 38%,${t.moon})"><svg viewBox="0 0 320 330" aria-hidden="true">${FACE[t.face]}</svg></i><span>${t[lang]}</span>`;
    return l;
  }));
  const e = examples[lang];
  if (e) $('poem').placeholder = e.verses.map(v => v.lines.join('\n')).join('\n\n');
}
function fields() { ['title', 'closing', 'name'].forEach(k => $(k).value = s[k]); $('poem').value = s.text; }

function paint() {
  const p = tidy(current()), t = THEMES[p.theme], w = TEXT[lang], root = document.documentElement.style;
  root.colorScheme = p.theme === 'spring' ? 'light' : 'dark';
  root.setProperty('--sky', t.sky[0]); root.setProperty('--ink', t.ink); root.setProperty('--accent', t.accent);
  document.querySelector('meta[name=theme-color]').content = t.sky[0];
  document.querySelector(`#themes [value=${p.theme}]`).checked = true;
  $('art-set').hidden = !own(); $('example').hidden = own(); $('clear').hidden = !(own() || s.title || s.closing || s.name);
  const e = examples[lang];
  if (e) { $('title').placeholder = own() ? chunks(s.text)[0][0] : e.title; $('closing').placeholder = own() ? '' : e.closing; $('name').placeholder = own() ? '' : e.name; }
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
  try { localStorage.setItem(KEY, JSON.stringify({ ...s, lang })); } catch {}
}
const soon = () => { clearTimeout(timer); timer = setTimeout(paint, 200); };

function choose(i) {
  row = i; tell({ go: i });
  const now = tidy(current()).verses[i].drawing;
  $('drawings').replaceChildren(...['', ...Object.keys(DRAWINGS)].map(n => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', n === now);
    b.innerHTML = `<span class="thumb" aria-hidden="true">${n ? picture(n, 'pick' + n) : ''}</span>${n ? DRAWINGS[n][lang] : TEXT[lang].none}`;
    b.onclick = () => take(n); return b;
  }));
  $('emoji').value = has(DRAWINGS, now) ? '' : now;
  $('pick').showModal();
}
function take(drawing) {
  // Choosing one fixes the others too, so nothing else suddenly changes.
  s.art = tidy(current()).verses.map(v => v.drawing); s.art[row] = drawing;
  $('pick').close(); paint(); tell({ go: row });
}

function fill(raw) {
  $('note').textContent = '';
  const p = tidy(raw);
  s = { text: p.verses.map(v => v.lines.join('\n')).join('\n\n'), title: p.title, closing: p.closing, name: p.name, theme: p.theme, art: p.verses.map(v => v.drawing) };
  fields(); paint(); tell({ go: -1 });
}
function save(name, blob) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 9000);
}
const fileName = p => heading(p).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'gedicht';

// Says what can't be shared, while typing and before giving.
function warn() {
  const bad = own() && guard(current()), w = TEXT[lang], text = bad ? `${w.stop[bad.kind]}: “${bad.found}”. ${w.alter}` : '';
  if ($('stop').textContent !== text) $('stop').textContent = text;
  return bad;
}

async function give() {
  if (!own()) { note(TEXT[lang].first); $('poem').focus(); return; }
  clearTimeout(timer); paint();
  if (warn()) { $('stop').scrollIntoView({ block: 'center' }); $('poem').focus({ preventScroll: true }); return; }
  const p = tidy(current()), url = new URL('../g/#' + await toLink(p), location.href).href, c = $('code'), pen = c.getContext('2d');
  $('link').value = url; $('open').href = url; $('send').hidden = !navigator.share;
  pen.fillStyle = '#fff'; pen.fillRect(0, 0, c.width, c.height);
  const fits = url.length < 2300; $('size').textContent = '';
  if (fits) {
    const m = qr(url), dot = Math.max(4, Math.floor(900 / (m.length + 8)));
    c.width = c.height = dot * (m.length + 8);
    pen.fillStyle = '#fff'; pen.fillRect(0, 0, c.width, c.height); pen.fillStyle = '#081522';
    $('size').textContent = TEXT[lang].big(Math.max(3, Math.ceil(m.length * .06 + .5)));
    m.forEach((r, y) => r.forEach((on, x) => { if (on) pen.fillRect((x + 4) * dot, (y + 4) * dot, dot, dot); }));
  }
  c.hidden = $('save-code').hidden = !fits;
  if (!$('gift').open) $('gift').showModal();
  if (!fits) note(TEXT[lang].long);
}

$('poem').addEventListener('input', e => { s.art = follow(s.text, e.target.value); s.text = e.target.value; soon(); });
$('poem').addEventListener('click', e => { if (own()) tell({ go: Math.max(0, chunks(s.text.slice(0, e.target.selectionStart) + 'x').length - 1) }); });
['title', 'closing', 'name'].forEach(k => $(k).addEventListener('input', e => { s[k] = e.target.value; soon(); }));
$('form').addEventListener('submit', e => e.preventDefault());
$('themes').addEventListener('change', e => { s.theme = e.target.value; paint(); });
document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { lang = b.dataset.lang; words(); paint(); });
$('example').onclick = () => { if (examples[lang]) fill(examples[lang]); };
$('clear').onclick = () => { const old = s; s = blank(); fields(); paint(); tell({ go: -1 }); note(TEXT[lang].cleared, TEXT[lang].back, () => { s = old; fields(); paint(); }); };
$('load').onclick = () => $('file').click();
$('file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    if (f.size > 200000) throw 0;
    const p = JSON.parse(await f.text()); if (!tidy(p).verses.length) throw 0;
    if (p.lang === 'nl' || p.lang === 'en') { lang = p.lang; words(); }
    fill(p);
  } catch { note(TEXT[lang].wrong); }
};
$('own').onsubmit = () => { const e = $('emoji').value.trim(); if (e) take(e); };
$('give').onclick = give;
$('look').onclick = () => { const on = document.body.classList.toggle('looking'); $('look').setAttribute('aria-expanded', on); $('look').textContent = TEXT[lang][on ? 'edit' : 'look']; };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('link').value); } catch { $('link').select(); document.execCommand('copy'); } $('copy').textContent = TEXT[lang].copied; setTimeout(() => $('copy').textContent = TEXT[lang].copy, 2500); };
$('send').onclick = () => navigator.share({ title: heading(tidy(current())), url: $('link').value }).catch(() => {});
$('save-code').onclick = () => $('code').toBlob(b => save(fileName(tidy(current())) + '-qr.png', b));
$('save-page').onclick = () => { const p = tidy(current()); save(fileName(p) + '.html', new Blob([page(p)], { type: 'text/html' })); };
$('save-file').onclick = () => { const p = tidy(current()); save(fileName(p) + '.json', new Blob([JSON.stringify(p, null, 2)], { type: 'application/json' })); };
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
addEventListener('message', e => { if (e.source === $('view').contentWindow && e.data === 'ready') { ready = true; paint(); } });

(async () => {
  try { const old = JSON.parse(localStorage.getItem(KEY)); if (old) { if (TEXT[old.lang]) lang = old.lang; for (const k in s) if (typeof old[k] === typeof s[k]) s[k] = old[k]; if (!Array.isArray(s.art)) s.art = []; } } catch {}
  words(); fields();
  await Promise.all(['nl', 'en'].map(async l => { try { examples[l] = tidy(await (await fetch(`../poems/${TEXT[l].from}.json`)).json()); } catch {} }));
  words(); paint();
  // The preview may have been ready before this script was listening.
  if (!ready && $('view').contentDocument && $('view').contentDocument.readyState === 'complete') { ready = true; paint(); }
})();
