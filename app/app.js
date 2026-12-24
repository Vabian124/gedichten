// The app around the maker: moving between its parts, the first page, the saved poems, and what this browser can do.
const VIEWS = ['start', 'make', 'ideas', 'rhymes', 'poems', 'help'], STEPS = ['occasion', 'who', 'write', 'finish', 'give', 'all'], KEY = 'gedichten';
const MAKING = ['drawings', 'engine', 'guard', 'polish', 'rhyme', 'maker'];
const reading = f => { try { return f(); } catch { return null; } };

// Saved poems live in this browser only: { now, mood, list: [{ id, at, mood, title, s }] }
let shelf = reading(() => JSON.parse(localStorage.getItem(KEY))) || { now: '', mood: '', list: [] };
if (!Array.isArray(shelf.list)) shelf.list = [];
const older = reading(() => JSON.parse(localStorage.getItem('gedicht')));
if (older && older.text && !shelf.list.length) shelf = { now: 'a', mood: older.theme || '', list: [{ id: 'a', at: Date.now(), mood: older.theme || 'christmas', title: older.title || older.text.split('\n')[0], s: older }] };
const keepShelf = () => { try { localStorage.setItem(KEY, JSON.stringify(shelf)); if (older) localStorage.removeItem('gedicht'); } catch {} };
const working = () => shelf.list.find(x => x.id === shelf.now);

// Moving around. The address after the # says where you are, so the back button of the browser works.
let went = false, now = '', heights = {};
const go = (place, replace) => { went = true; if (location.hash === '#' + place) return show(); replace ? (history.replaceState(null, '', '#' + place), show()) : location.hash = place; };
function show(first) {
  const h = location.hash.slice(1);
  if (h.includes('=')) return command(new URLSearchParams(h));
  const cut = h.indexOf('-'), old = { maker: 'make', examples: 'ideas', top: 'start' };
  let view = cut < 0 ? h : h.slice(0, cut), step = cut < 0 ? '' : h.slice(cut + 1);
  view = old[view] || view;
  if (!VIEWS.includes(view)) { if (h && !first) return; view = 'start'; }
  if (!STEPS.includes(step)) step = 'occasion';
  const place = view === 'make' ? view + step : view, back = !went && !first; went = false;
  if (now && now !== place) heights[now] = scrollY;
  const change = () => {
    root.dataset.view = view; root.dataset.step = step;
    document.querySelectorAll('[data-nav]').forEach(a => a.dataset.nav === view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.body.classList.remove('looking');
    if (view === 'poems') shelves();
    if (view === 'start') greet();
    if (view === 'make' && window.enter) enter(step);
    if (now !== place) scrollTo({ top: back ? heights[place] || 0 : 0, behavior: 'instant' });
    now = place;
  };
  if (!first && document.startViewTransition && !calm && !document.hidden) { const t = document.startViewTransition(change); t.finished.catch(() => {}); t.ready.catch(() => {}); } else change();
  if (view === 'make' && !window.enter) need(...MAKING).then(() => enter(step)).catch(() => note(w.rhymeFail));
  if (view === 'rhymes') need('rhyme', 'rhymebox').then(() => { takeRhyme = async word => { await copy(word); const x = working(); note(put(w.wordCopied, { w: word }), x ? put(w.again, { title: x.title || w.untitled }) : w.newPoem, () => go(x ? 'make-write' : 'make')); }; if (!first && matchMedia('(hover: hover)').matches) $('rhyme-word').focus(); }).catch(() => {});
}
// Addresses that do something: #use=birthday, #add=love-2, #mood=night, #new=1, #to=Ann, or a whole poem from another app or an AI assistant.
async function command(q) {
  root.dataset.view = 'make';
  await need(...MAKING);
  const get = k => (q.get(k) || '').slice(0, 60000);
  if (q.has('use')) fill({ ...(PAGE.poems.find(p => p.theme === get('use')) || PAGE.example), symbols: true });
  else if (q.has('add')) { const [m, i] = get('add').split('-'), c = PAGE.lines[m] && PAGE.lines[m][i]; if (c) addLines(c, m); }
  else if (q.has('text')) take_in({ text: get('text'), title: get('title'), to: get('to'), name: get('from'), closing: get('closing'), theme: get('theme'), wrap: get('wrap') === '1', music: get('music') === '1' });
  else take_in({ text: get('line'), to: get('to'), theme: get('mood') });
  go(q.has('add') || q.has('use') || q.has('text') || q.has('line') ? 'make-write' : q.has('mood') ? 'make-who' : 'make', true);
}
addEventListener('hashchange', () => show());
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) went = true; });

// The first page: what you type comes to life at once.
function greet() {
  const x = working(), a = $('again');
  a.hidden = !x; if (x) a.textContent = put(w.again, { title: x.title || w.untitled });
}
let cast = '';
async function play() {
  await need('drawings', 'engine', 'polish');
  const line = $('try-line').value, l = detect(line, lang) || lang;
  const found = [...new Set(spot(line, l).sort((a, b) => a.at - b.at).map(h => h.id))].slice(0, 4);
  if (found.join() !== cast) {
    const old = cast.split(','); cast = found.join();
    $('cast').replaceChildren(...found.map(id => { const i = el('span', { className: old.includes(id) ? '' : 'new' }); i.innerHTML = picture(id, 'cast' + id); return i; }));
  }
  root.dataset.mood = moodOf(line) || root.dataset.season;
}
$('try-line').addEventListener('input', play);
$('try-line').addEventListener('focus', e => { need('drawings', 'engine', 'polish'); if (e.target.value === w.tryText) e.target.select(); });
$('try').addEventListener('submit', async e => { e.preventDefault(); const line = $('try-line').value.trim(); await need(...MAKING); take_in({ text: line }); go('make-write'); });
document.querySelectorAll('[data-start]').forEach(a => a.addEventListener('click', async e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); await need(...MAKING); take_in({ theme: a.dataset.start }); go('make-who'); }));

// Ideas: show one occasion, or all.
$('filter').addEventListener('click', e => {
  const b = e.target.closest('[data-only]'); if (!b) return;
  const on = b.getAttribute('aria-pressed') !== 'true', m = b.dataset.only;
  document.querySelectorAll('[data-only]').forEach(x => x.setAttribute('aria-pressed', on && x === b));
  document.querySelectorAll('#v-ideas .card').forEach(x => x.hidden = on && x.dataset.mood !== m);
  document.querySelectorAll('.loose').forEach(x => x.hidden = on && x.dataset.for !== m);
});
$('v-ideas').addEventListener('click', async e => {
  const a = e.target.closest('[data-add]'); if (!a) return;
  e.preventDefault(); e.stopPropagation(); await need(...MAKING);
  const [m, i] = a.dataset.add.split('-'); addLines(PAGE.lines[m][i], m); note(w.added, w.openIt, () => go('make-write'));
});

// My poems.
const day = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long' });
const line = d => { const i = el('span'); i.innerHTML = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${PAGE.icons[d]}</svg>`; return i.firstChild; };
function shelves() {
  const list = [...shelf.list].sort((a, b) => b.at - a.at);
  $('mine').replaceChildren(...list.map(x => {
    const title = x.title || w.untitled, moon = document.querySelector(`#themes [data-moon=${CSS.escape(x.mood)}]`) || document.querySelector('#themes [data-moon]');
    const li = el('li', { 'data-mood': x.mood }, moon.cloneNode(true), el('div', {}, el('a', { href: '#make-write', className: 'cover', textContent: title, onclick: () => { shelf.now = x.id; keepShelf(); if (window.reopen) reopen(); } }),
      el('p', { textContent: [x.s.to, day.format(x.at), x.id === shelf.now ? w.isOpen : ''].filter(Boolean).join(' · ') })),
    el('button', { type: 'button', className: 'round', title: w.copyIt, 'aria-label': `${w.copyIt}: ${title}`, onclick: () => { shelf.list.push({ ...x, id: newId(), at: Date.now(), title: put(w.copyName, { title }), s: { ...x.s, title: x.s.title ? put(w.copyName, { title: x.s.title }) : '' } }); keepShelf(); shelves(); } }, line('copy')),
    el('button', { type: 'button', className: 'round', title: w.del, 'aria-label': `${w.del}: ${title}`, onclick: () => { const before = structuredClone(shelf); shelf.list = shelf.list.filter(y => y.id !== x.id); if (shelf.now === x.id) shelf.now = ''; keepShelf(); if (window.reopen) reopen(); shelves(); note(w.deleted, w.back, () => { shelf = before; keepShelf(); if (window.reopen) reopen(); shelves(); }); } }, line('bin')));
    return li;
  }));
  $('mine-empty').hidden = !!list.length; $('backup').hidden = !list.length;
}
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
$('new').addEventListener('click', () => { shelf.now = ''; keepShelf(); if (window.reopen) reopen(); });
$('restore').onclick = () => $('file').click();
$('backup').onclick = async () => { await need(...MAKING); save(w.navMine.toLowerCase().replace(/\s+/g, '-') + '.json', new Blob([JSON.stringify({ gedichten: shelf.list.map(x => ({ ...x.s, mood: x.mood })) }, null, 1)], { type: 'application/json' })); };

// Files: picked, or dropped anywhere on the page.
async function openFile(f) {
  try {
    if (!f || f.size > 5e6) throw 0;
    const text = await f.text(); await need(...MAKING);
    if (/\.txt$|\.md$/i.test(f.name)) { take_in({ text }); return go('make-write'); }
    const data = JSON.parse(text);
    if (Array.isArray(data.gedichten)) { const n = data.gedichten.slice(0, 500).filter(x => x && typeof x.text === 'string' && x.text).map(addToShelf).length; if (!n) throw 0; note(put(w.restored, { n })); return go('poems'); }
    if (!tidy(data).verses.length) throw 0;
    fill(data); go('make-write');
  } catch { note(w.wrong); }
}
$('file').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) openFile(f); };
let over = 0; const files = e => [...e.dataTransfer?.types || []].includes('Files');
addEventListener('dragenter', e => { if (files(e)) { over++; $('drop').hidden = false; } });
addEventListener('dragleave', e => { if (files(e) && --over <= 0) { over = 0; $('drop').hidden = true; } });
addEventListener('dragover', e => { if (files(e)) e.preventDefault(); });
addEventListener('drop', e => { if (files(e)) { e.preventDefault(); over = 0; $('drop').hidden = true; openFile(e.dataTransfer.files[0]); } });

// What this browser can do.
const sample = () => reading(() => navigator.canShare({ files: [new File(['x'], 'x.png', { type: 'image/png' })] }));
const CAN = { offline: 'serviceWorker' in navigator, share: !!navigator.share, files: !!navigator.canShare && !!sample(), film: !!(window.VideoEncoder || window.MediaRecorder), voice: 'speechSynthesis' in window || !!window.WebAssembly, awake: 'wakeLock' in navigator, float: 'documentPictureInPicture' in window, tag: 'NDEFReader' in window, install: 'onbeforeinstallprompt' in window };
document.querySelectorAll('[data-can]').forEach(li => { li.classList.add(CAN[li.dataset.can] ? 'yes' : 'no'); li.append(el('b', { textContent: CAN[li.dataset.can] ? w.yes : w.no })); });

// AI assistants in the browser can use the page through WebMCP, where it exists.
reading(() => {
  const model = document.modelContext || navigator.modelContext; if (!model || !model.registerTool) return;
  const tool = t => Promise.resolve(model.registerTool(t)).catch(() => {});
  tool({ name: 'write_poem', description: 'Put a poem in the maker, so the person can look at it, change it and give it away. Two or four rhyming lines per verse, with an empty line between verses.',
    inputSchema: { type: 'object', properties: { text: { type: 'string', description: 'The verses, separated by empty lines' }, title: { type: 'string' }, to: { type: 'string', description: 'Who it is for' }, from: { type: 'string' }, closing: { type: 'string' }, theme: { type: 'string', enum: ['christmas', 'sinterklaas', 'birthday', 'love', 'night', 'spring', 'newyear', 'memory'] } }, required: ['text'] },
    execute: async a => { await command(new URLSearchParams(Object.entries(a).filter(x => typeof x[1] === 'string'))); return 'The poem is open in the maker.'; } });
  tool({ name: 'find_rhymes', description: 'Words that rhyme with a word, the most used first. Languages: nl, en, de, fr, es.', annotations: { readOnlyHint: true },
    inputSchema: { type: 'object', properties: { word: { type: 'string' }, language: { type: 'string', enum: ['nl', 'en', 'de', 'fr', 'es'] } }, required: ['word'] },
    execute: async a => { const r = rhymes(await book(['nl', 'en', 'de', 'fr', 'es'].includes(a.language) ? a.language : lang), String(a.word).toLowerCase()); return r ? r.words.slice(0, 60).join(', ') || r.near.join(', ') : 'Nothing found'; } });
});

show(true);
// Fast first: the page is there already, the maker comes when the browser has time.
if (root.dataset.view !== 'make') addEventListener('load', () => whenIdle(() => need(...MAKING).then(play).catch(() => {})));
