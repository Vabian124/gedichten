// The maker: step by step, or everything at once. Both work on the same poem: s.
const FIELDS = ['title', 'to', 'closing', 'name'], SWITCHES = ['caps', 'signs', 'symbols', 'wrap', 'music'];
// art and by go with the verses: the drawing somebody chose, and who wrote it ('*' is the person on this device).
const blank = () => ({ text: '', title: '', to: '', closing: '', name: '', theme: '', art: [], by: [], form: '', word: '', group: '', guest: false, caps: true, signs: true, symbols: true, wrap: false, music: false, font: 'book', per: 2 });
let s = blank(), ready = false, row = 0, timer, step = '';

const own = () => chunks(s.text).length > 0;
const words = () => [s.title, s.text, s.closing, s.name].join(' ');
const mood = () => s.theme || moodOf(words()) || root.dataset.season || 'christmas';
const tongue = () => detect(s.text.slice(0, 5000), lang) || lang;
const inTheme = t => (t === 'christmas' ? PAGE.example : PAGE.poems.find(p => p.theme === t)) || PAGE.example;

// What the preview shows: your poem, or an example as long as there is none.
function current() {
  if (!own()) return { ...inTheme(mood()), to: s.to, wrap: s.wrap, music: s.music, font: s.font, symbols: s.symbols, ...(s.title ? { title: s.title } : {}), ...(s.name ? { name: s.name } : {}) };
  const l = tongue(), fix = t => t.split('\n').map(x => neat(x, l, s)).join('\n');
  const verses = chunks(s.text).slice(0, MAX_SCREENS).map((lines, i) => ({ lines: lines.map(x => neat(x, l, s)), ...(typeof s.art[i] === 'string' ? { drawing: s.art[i] } : {}), by: s.by[i] === '*' ? shelf.me : s.by[i] }));
  return tidy({ title: fix(s.title), theme: mood(), lang: l, verses, closing: fix(s.closing), name: s.signs ? signs(s.name, l) : s.name, to: s.to, wrap: s.wrap, symbols: s.symbols, music: s.music, font: s.font, letters: s.form === 'name' });
}
// Chosen drawings and names stay with their verse when one is added or removed above it, and go when a verse is replaced by another.
const alike = (x, y) => { const a = new Set(simple(x).match(/[\p{L}\p{N}]+/gu)), b = simple(y).match(/[\p{L}\p{N}]+/gu) || []; return b.filter(k => a.has(k)).length * 3 >= Math.min(a.size, b.length); };
function follow(before, after) {
  const a = chunks(before).map(String), b = chunks(after).map(String), art = Array(b.length).fill(null), by = Array(b.length).fill(s.group ? '*' : '');
  let top = 0, end = 0;
  while (top < a.length && top < b.length && a[top] === b[top]) top++;
  while (end < a.length - top && end < b.length - top && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
  for (let i = 0; i < b.length; i++) {
    const old = i >= b.length - end ? i - b.length + a.length : i;
    if (i < top || i >= b.length - end || old < a.length - end && alike(a[old], b[i])) { art[i] = s.art[old] ?? null; by[i] = s.by[old] || by[i]; }
  }
  s.art = art; s.by = by;
}

const tell = data => { if (ready) $('view').contentWindow.postMessage(data, location.origin === 'null' ? '*' : location.origin); if (outside) outside.contentWindow.postMessage(data, location.origin); };
// The preview shows the verse you are writing.
let seen = '';
const beside = () => { const i = own() && filled(work[at]) ? shown() : -1, key = shelf.now + i; if (i >= 0 && key !== seen) tell({ go: i }); seen = key; };
// Goes back to how this poem was, also when somebody has opened another one in the meantime.
const undo = old => { const id = shelf.now; return () => { flush(); if (shelf.now !== id) keepShelf(b => { b.now = id; }); s = old; fields(); unfold(); paint(); }; };
function fields() {
  FIELDS.forEach(k => $(k).value = s[k]); SWITCHES.forEach(k => $(k).checked = s[k]); $('poem').value = s.text;
  document.querySelector(`#fonts [value=${s.font}]`).checked = true;
  document.querySelector(`#per [value="${[1, 2, 4].includes(s.per) ? s.per : 2}"]`).checked = true;
}

function paint() {
  const p = tidy(current()), t = THEMES[p.theme], mine = own(), count = chunks(s.text).length;
  root.dataset.mood = p.theme;
  document.querySelector('meta[name=theme-color]').content = t.sky[0];
  document.querySelector(`#themes [value=${p.theme}]`).checked = true;
  for (const f of new Set([s.font, 'hand'])) letter(f);
  $('form').style.setProperty('--poem', `Gedicht${s.font},${FONTS[s.font].rest}`); $('form').style.setProperty('--poem-size', FONTS[s.font].size);
  document.querySelector('[data-step=art]').hidden = !mine; $('example').hidden = mine; $('clear').hidden = !(mine || FIELDS.some(k => s[k]));
  $('screens').textContent = !mine ? '' : count > MAX_SCREENS ? put(w.cut, { n: count, max: MAX_SCREENS }) : count > 1 ? put(w.screens, { n: count }) : '';
  $('title').placeholder = mine ? cover({ ...p, title: '' }) : inTheme(p.theme).title;
  hints($('titles'), w.titles[p.theme].filter(x => s.to || !x.includes('{to}')).map(x => put(x, { to: s.to.trim() })), x => { s.title = x; });
  hints($('greets'), [...new Set([...(p.theme === 'memory' ? w.greetsQuiet : w.greets), inTheme(p.theme).closing])].filter(x => x.length < 40), x => { s.closing = x; });
  verseList(p);
  $('wrap').closest('label').hidden = p.theme === 'memory' && !s.wrap;
  if (step === 'write') scene();
  tell({ poem: p }); if (step === 'write') beside(); warn();
  remember(p);
}
const soon = () => { clearTimeout(timer); timer = setTimeout(() => { timer = 0; paint(); }, 200); };
function flush() { if (timer) { clearTimeout(timer); timer = 0; paint(); } }
addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
const hints = (box, list, use) => { if (box.dataset.is === list.join('|')) return; box.dataset.is = list.join('|'); box.replaceChildren(...list.map(x => el('button', { type: 'button', className: 'chip', textContent: x, onclick: () => { use(x); fields(); paint(); } }))); };
const lettersIn = new Set(['book']);
function letter(f) { if (!lettersIn.has(f)) { lettersIn.add(f); document.head.append(el('style', { textContent: faces([f], n => `${PAGE.up}fonts/${n}.woff2`) })); } }

// Everything saves itself, as soon as there is something to save.
function remember(p) {
  const any = own() || FIELDS.some(k => s[k]);
  if (!working() && !any) return;
  keepShelf(b => {
    let x = b.list.find(x => x.id === b.now);
    if (!x) { if (!any) return; b.list.push(x = { id: b.now = b.now || newId() }); }
    const changed = JSON.stringify(x.s) !== JSON.stringify(s);
    Object.assign(x, { s: structuredClone(s), mood: p.theme, title: own() ? s.title || p.verses[0].lines[0] : s.title || (s.to && put(w.titles[p.theme][0], { to: s.to })) }, changed ? { at: Date.now() } : {});
    b.mood = p.theme;
  });
  $('kept').classList.toggle('on', any && !stuck);
  if (navigator.storage && navigator.storage.persist && !remember.asked) { remember.asked = true; if (/Chrome/.test(agent)) navigator.storage.persist().catch(() => {}); }
}
const accept = raw => { const n = blank(); for (const k in n) if (raw && typeof raw[k] === typeof n[k]) n[k] = raw[k]; for (const k of ['art', 'by']) if (!Array.isArray(n[k])) n[k] = []; if (n.form && !has(w.formHow, n.form)) n.form = ''; if (!has(FONTS, n.font)) n.font = 'book'; if (!has(THEMES, n.theme)) n.theme = ''; return n; };
function reopen() { const x = working(); s = accept(x && x.s); at = 0; fields(); unfold(); paint(); }
// The same poem changed in another tab: go on with the newest.
function changedElsewhere() { const x = working(); if (!x || timer || JSON.stringify(accept(x.s)) === JSON.stringify(s)) return; const here = at; s = accept(x.s); at = here; fields(); unfold(); if (step) paint(); }
// Puts a poem on the shelf, unless it is there already.
function addToShelf(raw) {
  const n = accept(raw), l = chunks(n.text)[0], same = x => FIELDS.concat('text').every(k => (x.s[k] || '') === n[k]); let fresh = false;
  keepShelf(b => { if (fresh = !b.list.some(same)) b.list.push({ id: newId(), at: Date.now(), mood: n.theme || (has(THEMES, raw.mood) ? raw.mood : 'christmas'), title: n.title || (l ? l[0] : ''), s: n }); });
  return fresh;
}

// Starts a new poem. The one you were working on stays under My poems.
const nothing = x => !x.text && !FIELDS.some(k => x[k]);
function begin(n) { flush(); keepShelf(b => { b.list = b.list.filter(x => x.id !== b.now || !nothing(x.s)); b.now = ''; }); s = n; at = 0; line_ = 0; fields(); unfold(); paint(); tell({ go: -1 }); }
const sheet = p => ({ ...blank(), text: p.verses.map(v => v.lines.join('\n')).join('\n\n'), title: p.title, to: p.to, closing: p.closing, name: p.name, theme: p.theme, art: p.verses.map(v => v.drawing), by: p.verses.map(v => v.by || ''), symbols: p.symbols, wrap: p.wrap, music: p.music, font: p.font, per: Math.max(1, Math.min(4, p.verses[0] ? p.verses[0].lines.length : 2)),
  ...(p.letters ? { form: 'name', word: p.verses.flatMap(v => v.lines).map(l => (l.match(/[\p{L}\p{N}]/u) || [''])[0]).join('') } : {}) });
const fill = raw => begin(sheet(tidy(raw)));
function take_in(raw) { const n = accept({ ...raw, theme: has(THEMES, raw.theme) ? raw.theme : '' }); n.text = n.text.replace(/\r/g, ''); FIELDS.forEach(k => n[k] = n[k].trim().slice(0, k === 'closing' ? 400 : 120)); const v = chunks(n.text); if (v.length > 1 && v.every(l => l.length === 1)) n.per = 1; begin(n); }
function addLines(lines, m) { if (!own() && !working()) { begin({ ...blank(), theme: m || '' }); } const old = s.text; s.text = [s.text.trim(), lines.join('\n')].filter(Boolean).join('\n\n'); follow(old, s.text); fields(); unfold(); at = work.length - 1; paint(); }

function save(name, blob) { const a = el('a', { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); }
const fileName = p => simple(heading(p)).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'gedicht';

/* ---------- Step by step: one verse at a time ---------- */
let work = [], at = 0, line_ = 0;
const empty = (i = work.length) => ({ lines: Array(slots(i) || s.per).fill(''), art: null, by: s.group ? '*' : '' });
function unfold() {
  work = chunks(s.text).map((lines, i) => ({ lines: [...lines], art: s.art[i] ?? null, by: s.by[i] || '' })); if (!work.length) work = [empty(0)];
  work.forEach((v, i) => { if (s.form) v.lines = lay(v.lines, i); else if (s.per === 2 || i === work.length - 1) while (v.lines.length < s.per) v.lines.push(''); });
  at = Math.min(at, work.length - 1); $('lines').dataset.is = '';
}
const filled = v => v.lines.some(l => l.trim());
function fold() { const full = work.filter(filled); s.text = full.map(v => v.lines.map(l => l.trim()).filter(Boolean).join('\n')).join('\n\n'); s.art = full.map(v => v.art); s.by = full.map(v => v.by || ''); $('poem').value = s.text; }
const shown = () => work.slice(0, at).filter(filled).length; // the place of this verse in the poem

/* ---------- Forms: how many lines a verse has, what each line needs, and what rhymes ---------- */
const RULE = { elf: { lines: 5, words: [1, 2, 3, 4, 1] }, haiku: { lines: 3, beats: [5, 7, 5] }, limerick: { lines: 5, rhyme: { 1: 0, 3: 2, 4: 0 } } };
const letters = () => [...(s.word || s.to).normalize('NFC').toUpperCase().replace(/[^\p{L}\p{N}]/gu, '')].slice(0, 24);
// The lines a verse gets in this form. 0: as many as you like. A long name goes over several screens, cut in the same way as in chunks().
function slots(i) {
  if (s.form !== 'name') return s.form ? RULE[s.form].lines : 0;
  const n = letters().length; if (n <= MAX_LINES) return i ? 0 : n;
  const parts = Math.ceil(n / 4); return i < parts ? Math.ceil((n - i) / parts) : 0;
}
const before = i => { let n = 0; for (let k = 0; k < i; k++) n += slots(k); return n; };
// Puts the lines there are in their places: in a name poem by their first letter, otherwise from the top.
function lay(lines, i) {
  const n = slots(i), mine = letters().slice(before(i), before(i) + n), left = [...lines]; if (lines.length >= n) return left.length ? left : [''];
  const begins = (x, c) => simple(x.replace(/^[^\p{L}\p{N}]+/u, '')).startsWith(simple(c)), named = s.form === 'name' && lines.some(x => mine.some(c => begins(x, c)));
  return Array.from({ length: n }, (_, k) => left.length && (!named || left.length >= n - k || begins(left[0], mine[k])) ? left.shift() : '');
}
function shape() {
  $('shape').value = s.form; $('form').dataset.shape = s.form;
  $('shape-how').textContent = s.form ? w.formHow[s.form] : ''; $('shape-how').hidden = !s.form; $('shape-word').hidden = s.form !== 'name'; if (document.activeElement !== $('word')) $('word').value = s.word || s.to;
}
$('shape').onchange = e => { fold(); s.form = e.target.value; if (s.form === 'name' && !(s.word || s.to)) setTimeout(() => $('word').focus()); unfold(); line_ = 0; paint(); if (s.form) $('shape-how').scrollIntoView({ block: 'center' }); };
$('word').oninput = e => { fold(); s.word = e.target.value.trim(); unfold(); paint(); };
$('word').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); aim(0); } };

function scene() {
  const p = tidy(current()), v = work[at], mine = own(), l = tongue();
  let n = -1;
  const pictures = work.map(x => filled(x) && mine ? (n++, p.verses[n] ? p.verses[n].drawing : '') : x.art ?? '');
  // The strip: all verses, and one more.
  const strip = $('strip'), key = JSON.stringify([pictures, at, work.length]);
  if (strip.dataset.is !== key) {
    strip.dataset.is = key;
    strip.replaceChildren(...work.map((x, i) => { const b = el('button', { type: 'button', 'aria-label': put(w.verse, { n: i + 1 }), onclick: () => turn(i) }); if (i === at) b.setAttribute('aria-current', 'true'); b.innerHTML = pictures[i] ? picture(pictures[i], 'strip' + i) : `<b>${i + 1}</b>`; return el('li', {}, b); }),
      el('li', {}, el('button', { type: 'button', className: 'plus', 'aria-label': w.addVerse, title: w.addVerse, onclick: add, innerHTML: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${PAGE.icons.plus}</svg>` })));
    strip.children[at].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
  }
  const art = $('scene-art'), id = pictures[at] ?? '';
  if (art.dataset.is !== id + ' ' + p.theme) { art.dataset.is = id + ' ' + p.theme; art.innerHTML = id ? picture(id, 'scene') : `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${PAGE.icons.plus}</svg>`; art.classList.toggle('none', !id); art.classList.remove('pop'); void art.offsetWidth; art.classList.add('pop'); }
  // Keep the boxes themselves while typing, so the cursor stays.
  const box = $('lines'), first = s.form === 'name' ? letters().slice(before(at), before(at) + slots(at)) : [], same = [at, v.lines.length, s.form, first.join('')].join();
  if (box.dataset.is !== same) {
    box.dataset.is = same;
    box.replaceChildren(...v.lines.map((x, i) => {
      const t = el('textarea', { rows: 1, maxLength: 140, value: x, placeholder: first[i] ? first[i] + '…' : i || at ? '' : w.first1, spellcheck: true, enterKeyHint: 'next' }); t.setAttribute('aria-label', put(first[i] ? w.startsWith : w.line, { n: i + 1, x: first[i] }));
      t.oninput = () => { if (t.value.includes('\n')) t.value = t.value.replace(/\n+/g, ' '); v.lines[i] = t.value; fold(); beats(); soon(); hint(); };
      t.onfocus = () => { line_ = i; hint(); };
      t.onkeydown = e => {
        if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); forward(); }
        else if (e.key === 'Backspace' && !t.value && i) { e.preventDefault(); aim(i - 1); }
        else if (e.key === 'ArrowDown' && i < v.lines.length - 1 && t.selectionStart === t.value.length) { e.preventDefault(); aim(i + 1); }
        else if (e.key === 'ArrowUp' && i && !t.selectionStart) { e.preventDefault(); aim(i - 1); }
      };
      t.onpaste = e => {
        const text = e.clipboardData.getData('text/plain'); if (!/\n/.test(text.trim())) return;
        e.preventDefault(); const old = structuredClone(s), more = chunks(text).map(lines => ({ lines, art: null, by: s.group ? '*' : '' }));
        work.splice(filled(v) ? at + 1 : at, filled(v) ? 0 : 1, ...more); fold(); $('lines').dataset.is = ''; fields(); paint(); note(put(w.screens, { n: work.length }), w.back, undo(old));
      };
      return el('div', { className: 'line' }, t, el('span', { className: 'beat' }), ...(first[i] ? [el('b', { className: 'initial', 'aria-hidden': 'true', textContent: first[i] })] : []));
    }));
  } else v.lines.forEach((x, i) => { const t = box.children[i].firstChild; if (t.value !== x) t.value = x; });
  beats();
  $('scene-by').textContent = v.by && v.by !== '*' ? v.by : '';
  $('earlier').disabled = !at; $('later').disabled = at >= work.length - 1; $('remove').disabled = work.length < 2 && !filled(v);
  quick(l, id, p.theme); hint(); shape(); circle();
}
// The number of syllables behind each line, and boxes that grow with the text.
function beats() {
  const l = tongue(), rule = RULE[s.form] || {};
  [...$('lines').children].forEach((d, i) => {
    const [t, b, letter] = d.children, on = t.value.trim(), max = (rule.words || rule.beats || [])[i], n = !on ? 0 : rule.words ? on.split(/\s+/).length : syllables(t.value, l);
    b.textContent = max ? `${n}/${max}` : n || ''; b.title = max ? put(rule.words ? w.ofWords : w.ofSyll, { n, max }) : n ? `${n} ${w.syll}` : ''; b.classList.toggle('right', !!max && n === max);
    if (letter) letter.classList.toggle('right', simple(on.replace(/^[^\p{L}\p{N}]+/u, '')).startsWith(simple(letter.textContent)));
    if (!CSS.supports('field-sizing', 'content')) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }
  });
}
const aim = (i, end = true) => { const d = $('lines').children[i]; if (!d) return; const t = d.firstChild; t.focus(); if (end) t.setSelectionRange(t.value.length, t.value.length); };
function turn(i, focus = false) {
  work = work.filter((v, k) => k === i || filled(v) || v.art !== null || k > i); at = Math.max(0, Math.min(i, work.length - 1)); line_ = 0;
  paint(); tell({ go: own() && filled(work[at]) ? shown() : -1 });
  if (focus) aim(work[at].lines.findIndex(x => !x.trim()) < 0 ? work[at].lines.length - 1 : work[at].lines.findIndex(x => !x.trim()));
}
function add() { if (!filled(work[at])) return aim(0); fold(); work.splice(at + 1, 0, empty(at + 1)); at++; line_ = 0; paint(); aim(0); $('scene').scrollIntoView({ block: 'nearest' }); }
// Enter: to the next line, and after the last line to the next verse.
function forward() {
  const v = work[at], next = v.lines.findIndex((x, i) => i > line_ && !x.trim());
  if (next > 0) return aim(next);
  if (line_ < v.lines.length - 1) return aim(line_ + 1);
  if (at < work.length - 1) { at++; line_ = 0; paint(); return aim(0); }
  add();
}
const swap = d => { const v = work[at]; work[at] = work[at + d]; work[at + d] = v; at += d; fold(); $('lines').dataset.is = ''; paint(); };
$('earlier').onclick = () => swap(-1); $('later').onclick = () => swap(1);
$('remove').onclick = () => { const old = structuredClone(s), here = at; work.splice(at, 1); if (!work.length) work = [empty(0)]; at = Math.min(at, work.length - 1); $('lines').dataset.is = ''; fold(); paint(); if ($('remove').disabled) $('strip').querySelector('[aria-current]').focus(); note(w.removed, w.back, () => { undo(old)(); at = Math.min(here, work.length - 1); paint(); }); };
$('per').addEventListener('change', e => {
  s.per = +e.target.value; const v = work[at], lines = v.lines.filter(x => x.trim());
  if (lines.length > s.per) { const parts = []; for (let i = 0; i < lines.length; i += s.per) parts.push({ lines: lines.slice(i, i + s.per), art: i ? null : v.art, by: v.by }); work.splice(at, 1, ...parts); }
  else v.lines = [...lines, ...Array(s.per - lines.length).fill('')];
  work.forEach(x => { while (x.lines.length < s.per && !filled(x)) x.lines.push(''); if (!filled(x)) x.lines.length = s.per; });
  $('lines').dataset.is = ''; line_ = 0; fold(); paint();
});

// A few drawings to pick from: the ones in the words first, then the ones that suit the mood.
function quick(l, now, theme) {
  const v = work[at], ids = [...new Set([...v.lines.flatMap(x => spot(x, l).map(h => h.id)), ...(now ? [now] : []), ...THEMES[theme].draw])].slice(0, 9), key = [now, ...ids].join();
  if ($('arts').dataset.is === key) return; $('arts').dataset.is = key;
  const b = (id, inside, label) => { const x = el('button', { type: 'button', title: label, 'aria-label': label, 'aria-pressed': String(id === now), onclick: () => { row = -1; take(id); } }); x.innerHTML = inside; return x; };
  $('arts').replaceChildren(...ids.map(id => b(id, picture(id, 'quick' + id), has(DRAWINGS, id) ? nameOf(id, lang) : id)), b('', `<span>${w.none}</span>`, w.none), el('button', { type: 'button', className: 'all', textContent: w.allDrawings, onclick: () => choose(-1) }));
}

/* ---------- Rhymes ---------- */
// A line rhymes with the one before it: in a verse the second with the first, and with one line on each screen the second screen with the first.
function partner(verses, v, i) {
  const lines = verses[v].lines, rule = RULE[s.form];
  if (rule) return rule.rhyme && rule.rhyme[i] !== undefined && lines[rule.rhyme[i]] || null;
  if (lines.length > 1) return i % 2 ? lines[i - 1] : null;
  let n = 0; for (let k = v - 1; k >= 0 && verses[k].lines.length === 1; k--) n++;
  return n % 2 ? verses[v - 1].lines[0] : null;
}
let asked = 0, more = '';
async function rhymeHelp(box, line, before, use, after = '') {
  const mine = ++asked, l = tongue(), target = before === null ? '' : lastWord(before), last = lastWord(line);
  const say = (text, good) => { box.replaceChildren(el('p', { className: good ? 'good' : '', textContent: text })); };
  if (!target && !last) return say(w.rhymeTip);
  let b; try { b = await book(l); } catch { if (mine === asked) say(w.rhymeFail); return; }
  if (mine !== asked) return;
  if (!target) {
    if (!/[\s.,!?…]$/.test(line) && document.activeElement && document.activeElement.tagName === 'TEXTAREA' && last.length < 3) return say(w.rhymeTip);
    const next = lastWord(after), r = rhymes(b, last), n = r ? r.words.length : 0;
    if (next && rhymed(b, next, last)) return say(put(w.rhymeOk, { a: last, b: next }), true);
    // Few words rhyme with it: then those few are the help.
    if (n && n < 4) return say(`${put(w.rhymesWith, { w: last })}: ${r.words.join(', ')}.`, true);
    return !n ? say(put(w.rhymeFew, { w: last })) : say(put(w.rhymeMany, { w: last, n: n > 99 ? '99+' : n }), true);
  }
  const r = rhymes(b, target), done = rhymed(b, last, target);
  if (!r || !r.words.length && !r.near.length) return say(put(w.rhymeFew, { w: target }));
  const key = l + target, all = more === key, chip = x => el('button', { type: 'button', className: 'chip', lang: l, textContent: x, 'aria-pressed': String(x.toLowerCase() === last), onpointerdown: e => e.preventDefault(), onclick: () => use(x) });
  const list = el('div', { className: 'chips' }, ...r.words.slice(0, all ? 80 : 14).map(chip));
  if (!all && r.words.length > 14) list.append(el('button', { type: 'button', className: 'more', textContent: w.more, onpointerdown: e => e.preventDefault(), onclick: () => { more = key; rhymeHelp(box, line, before, use); } }));
  const head = el('p', { className: done ? 'good' : '', textContent: done ? put(w.rhymeOk, { a: last, b: target }) : put(w.rhymesWith, { w: target }) });
  box.replaceChildren(head, list);
  if (r.words.length < 10 && r.near.length) box.append(el('p', { textContent: w.near }), el('div', { className: 'chips near' }, ...r.near.slice(0, 12).map(chip)));
}
// Puts a rhyme at the end of a line, in place of the last one that was put there.
let placed = '';
const ending = (line, word) => { const bare = line.replace(/[\s.,!?…]+$/, ''); return placed && bare.endsWith(placed) ? bare.slice(0, -placed.length) + word : (bare ? bare + ' ' : ' ') + word; };
const boxFor = name => document.querySelector(`[data-step=${name}] [data-rhymes]`);
function hint() {
  const v = work[at], i = Math.min(line_, v.lines.length - 1), other = v.lines.findIndex((x, k) => k > i && partner(work, at, k) === v.lines[i]);
  if (RULE[s.form] && !RULE[s.form].rhyme) { asked++; return boxFor('write').replaceChildren(); }
  rhymeHelp(boxFor('write'), v.lines[i], partner(work, at, i), word => {
    const start = !v.lines[i].trim(); v.lines[i] = ending(v.lines[i], word); placed = word; fold(); scene();
    const t = $('lines').children[i].firstChild; t.focus(); if (start) t.setSelectionRange(0, 0); soon();
  }, v.lines[i].trim() && other > 0 ? v.lines[other] : '');
}
function hintText() {
  const t = $('poem'), before = t.value.slice(0, t.selectionStart), rows = t.value.split('\n'), n = before.split('\n').length - 1;
  let top = n; while (top && rows[top - 1].trim()) top--;
  let i = n - top, target = i % 2 ? rows[n - 1] : null;
  if (!i && !(rows[n + 1] || '').trim() && n > 1 && !rows[n - 1].trim() && rows[n - 2].trim() && !(rows[n - 3] || '').trim()) { let c = 0; for (let k = n - 2; k >= 0 && rows[k].trim() && !(rows[k - 1] || '').trim(); k -= 2) c++; if (c % 2) target = rows[n - 2]; }
  rhymeHelp(boxFor('text'), rows[n] || '', target, word => {
    const start = !rows[n].trim(); rows[n] = ending(rows[n], word); placed = word;
    const text = rows.join('\n'); follow(s.text, text); s.text = t.value = text; t.focus();
    const end = rows.slice(0, n + (start ? 0 : 1)).join('\n').length + (start && n ? 1 : 0); t.setSelectionRange(end, end); hintText(); soon();
  });
}

/* ---------- When you're stuck ---------- */
const spare = () => { const all = PAGE.lines[mood()], used = simple(s.text), left = all.filter(c => !used.includes(simple(c[0]))); return (left.length ? left : all)[Math.floor(Math.random() * (left.length || all.length))]; };
$('opener').onclick = () => {
  const c = spare(); let v = work[at];
  if (v.lines.length > 1) { let i = v.lines.findIndex((x, k) => !(k % 2) && !x.trim()); if (i < 0) { fold(); work.splice(at + 1, 0, empty(at + 1)); v = work[++at]; i = 0; } v.lines[i] = c[0]; line_ = Math.min(i + 1, v.lines.length - 1); }
  else { if (filled(v)) { fold(); work.splice(at + 1, 0, empty(at + 1)); v = work[++at]; } v.lines[0] = c[0]; line_ = 0; }
  fold(); $('lines').dataset.is = ''; paint(); aim(line_);
};
$('couplet').onclick = () => {
  const c = spare(), per = work[at].lines.length;
  if (filled(work[at])) { work.splice(at + 1, 0, empty(at + 1)); at++; }
  if (per === 1) { work.splice(at, 1, { ...empty(at), lines: [c[0]] }, { ...empty(at), lines: [c[1]] }); } else { const v = work[at]; v.lines[0] = c[0]; v.lines[1] = c[1]; }
  fold(); $('lines').dataset.is = ''; paint(); tell({ go: shown() });
};
document.querySelectorAll('[data-ai]').forEach(b => b.onclick = async () => { await copy(put(w.aiPrompt, { occasion: THEMES[mood()].name[LANGS.indexOf(lang)], to: s.to || '…' })); note(w.aiCopied); });

/* ---------- Drawings ---------- */
function verseList(p) {
  // Keep the rows themselves, so the keyboard focus stays where it is.
  const list = $('verses');
  while (list.children.length > p.verses.length) list.lastChild.remove();
  p.verses.forEach((v, i) => {
    let li = list.children[i];
    if (!li) { li = el('li'); li.innerHTML = '<button type="button"><span class="thumb"></span><span class="words"></span><span class="change"></span></button>'; li.firstChild.onclick = () => choose(i); list.append(li); }
    const [thumb, text, change] = li.firstChild.children;
    if (thumb.dataset.is !== v.drawing) { thumb.dataset.is = v.drawing; thumb.innerHTML = v.drawing ? picture(v.drawing, 'row' + i) : ''; }
    text.textContent = v.lines[0]; change.textContent = w.change;
  });
}
// All drawings, in groups, found by any of their words in any language.
function gallery(search, now) {
  const want = simple(search.trim()), box = $('drawings'), groups = {};
  const fits = id => !want || simple(DRAWINGS[id].words.replace(/\*/g, '')).split(/[|,]/).some(x => x.startsWith(want) || want.length > 3 && want.startsWith(x) && x.length > 3);
  Object.keys(DRAWINGS).filter(fits).forEach(id => (groups[DRAWINGS[id].kind] ??= []).push(id));
  const button = id => { const b = el('button', { type: 'button', 'aria-pressed': String(id === now), onclick: () => take(id) }); b.innerHTML = `<span class="thumb" aria-hidden="true">${id ? picture(id, 'pick' + id) : ''}</span>${id ? esc(nameOf(id, lang)) : w.none}`; return b; };
  box.replaceChildren(...Object.entries(groups).flatMap(([kind, ids]) => [el('h3', { textContent: w.kinds[kind] }), ...ids.map(button)]));
  if (!want) box.prepend(button(''));
  if (!box.children.length) box.textContent = w.nothing;
}
// i is the place of a verse in the poem, or -1 for the verse on the table.
function choose(i) {
  row = i; if (i >= 0) tell({ go: i });
  const now = i < 0 ? $('scene-art').dataset.is.split(' ')[0] : tidy(current()).verses[i].drawing;
  $('search').value = ''; gallery('', now); $('emoji').value = !now || has(DRAWINGS, now) ? '' : now;
  $('pick').showModal();
}
function take(drawing) {
  if ($('pick').open) $('pick').close();
  if (row < 0) { work[at].art = drawing; if (filled(work[at])) { const n = shown(); fold(); keepOthers(n); } paint(); return tell({ go: shown() }); }
  keepOthers(row); s.art[row] = drawing; unfold(); paint(); tell({ go: row });
}
// Choosing one fixes the others too, so nothing else suddenly changes.
function keepOthers(n) { const p = tidy(current()); s.art = p.verses.map((v, i) => i === n ? s.art[i] ?? v.drawing : v.drawing); let k = 0; work.forEach(v => { if (filled(v)) v.art = s.art[k++] ?? null; }); }
$('scene-art').onclick = () => choose(-1);
$('search').addEventListener('input', e => gallery(e.target.value, ''));
$('own').onsubmit = () => { const e = $('emoji').value.trim(); if (e) take(e); };

/* ---------- Together: the poem goes round as a link, and everybody adds a verse ---------- */
// The link holds everything that is needed to put the new verses in the right poem: no server knows about it.
function gather() { if (s.group) return; s.group = newId(); s.by = chunks(s.text).map((v, i) => s.by[i] || '*'); work.forEach(v => { v.by = v.by || '*'; }); }
async function workLink() { gather(); paint(); const code = await toLink({ ...current(), group: s.group, sender: shelf.me }); return code.length <= MAX_LINK ? new URL(`${PAGE.app}#join=${code}`, location.href).href : ''; }
async function passOn(send) {
  flush(); if (!own()) return note(w.first); if (warn()) return go(step === 'all' ? 'make-all' : 'make-write');
  const url = await workLink(); if (!url) return note(w.tooLong);
  if (send) return navigator.share({ title: w.withText, text: w.withText, url }).catch(() => {});
  await copy(url); note(w.pasteIt);
}
const mobile = !!navigator.share && matchMedia('(pointer: coarse)').matches;
function circle() { $('joined').hidden = !s.group; if (document.activeElement !== $('me2')) $('me2').value = shelf.me; $('with-back').textContent = s.guest ? w.withBack : mobile ? w.withSend : w.withCopy; }
for (const id of ['me', 'me2']) $(id).addEventListener('input', e => { shelf.me = e.target.value.trim(); $(id === 'me' ? 'me2' : 'me').value = shelf.me; soon(); });
$('with-back').onclick = () => passOn(mobile); $('with-copy').onclick = () => passOn(false); $('with-send').onclick = () => passOn(true);
$('with-send').hidden = !navigator.share; if (mobile) $('with-copy').classList.add('line'); else $('with-send').classList.add('line');

const bare = v => simple(v.lines.join(' ')).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const near2 = (a, b) => { const x = new Set(bare(a).split(' ')), y = new Set(bare(b).split(' ')); return [...x].filter(k => y.has(k)).length * 2 / (x.size + y.size) >= .6; };
// Puts what somebody else wrote between the verses that are there. A verse both have in another version: the one who wrote it knows best.
function mergeIn(theirs, sender) {
  let last = -1, n = 0;
  theirs.forEach((v, i) => {
    let k = work.findIndex(x => bare(x) === bare(v)); if (k >= 0) { last = k; return; }
    k = work.findIndex((x, j) => near2(x, v) && !theirs.some(y => bare(y) === bare(x)));
    if (k >= 0) { last = k; if (v.by && v.by === sender && work[k].by !== '*') { work[k] = v; n++; } return; }
    last = theirs.slice(i + 1).some(y => work.some(x => bare(x) === bare(y))) ? last + 1 : work.length; work.splice(last, 0, v); n++; at = last;
  });
  return n;
}
let turnOfGuest = false;
async function join(hash) {
  let p = null; for (const c of codesIn(hash)) { p = await fromLink(c).catch(() => null); if (p) break; }
  if (!p || !p.group || guard(p)) { go('start', true); return note(w.withWrong); }
  flush(); const known = shelf.list.find(x => x.s.group === p.group);
  if (!known) { begin({ ...sheet(p), group: p.group, guest: true }); turnOfGuest = true; go('make-write', true); return note(w.withJoin); }
  if (shelf.now !== known.id) pick(known.id);
  const old = structuredClone(s); work = work.filter(filled); const n = mergeIn(p.verses.map(v => ({ lines: v.lines, art: v.drawing, by: v.by || '' })), p.sender);
  if (n) { fold(); fields(); unfold(); paint(); } else unfold();
  go('make-write', true); n ? note(put(w.withNew, { n }), w.back, undo(old)) : note(w.withSame);
}

/* ---------- What can't be shared ---------- */
function warn() {
  const bad = own() && guard(current()), text = bad ? `${w.stop[bad.kind]}: “${bad.found}”. ` : '';
  if ($('stop-text').textContent !== text) $('stop-text').textContent = text;
  $('stop').hidden = !bad;
  return bad;
}
$('fix').onclick = () => {
  const old = s; s = structuredClone(s);
  const text = repair(s.text); follow(s.text, text); s.text = text;
  FIELDS.forEach(k => { if (inspect(s[k])) s[k] = repair(s[k]); });
  // Still wrong when put together, such as half a sentence in the title: drop the small fields.
  for (const k of ['title', 'closing', 'name', 'to']) if (own() && guard(current())) s[k] = '';
  if (own() && guard(current())) s.by = s.by.map(() => '');
  fields(); unfold(); paint(); note(w.fixed, w.back, undo(old));
};

/* ---------- The steps ---------- */
const ORDER = ['occasion', 'who', 'write', 'finish', 'give'];
let from = 'write';
function enter(to) {
  if (!$('view').src) $('view').src = PAGE.up + 'g/?preview';
  if (to === 'give') {
    if (!own()) { note(w.first); return go(from === 'all' ? 'make-all' : 'make-write', true); }
    clearTimeout(timer); timer = 0; paint();
    if (warn()) { go(from === 'all' ? 'make-all' : 'make-write', true); return setTimeout(() => { $('stop').scrollIntoView({ block: 'center' }); $('fix').focus({ preventScroll: true }); }, 60); }
    need('qr', 'give').then(() => give()).catch(() => note(w.noNet));
  } else from = to;
  const before = step; step = to;
  document.querySelectorAll('.stepper a').forEach(a => { const mine = a.dataset.go === to; mine ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'); a.classList.toggle('past', ORDER.indexOf(a.dataset.go) < ORDER.indexOf(to)); });
  document.querySelectorAll('[data-mode]').forEach(a => a.setAttribute('aria-current', String((a.dataset.mode === 'all') === (to === 'all' || to === 'give' && from === 'all'))));
  $('prev').hidden = to === 'occasion' || to === 'all'; $('done').hidden = to !== 'write';
  $('next').hidden = to === 'give'; $('next').textContent = to === 'write' ? w.nextVerse : to === 'finish' || to === 'all' ? w.give : w.next;
  if (to === 'write') {
    if (before !== 'write') unfold();
    if (turnOfGuest) { turnOfGuest = false; if (work.some(filled)) work.push(empty()); at = work.length - 1; line_ = 0; $('lines').dataset.is = ''; }
    paint(); if (matchMedia('(hover: hover)').matches) aim(Math.max(0, work[at].lines.findIndex(x => !x.trim())), true);
  }
  if (to === 'all' || to === 'finish' || to === 'who') paint();
  if (to === 'all') hintText();
  if (to !== 'write' && to !== 'give') tell({ go: to === 'finish' ? 9999 : -1 });
}
const steps = d => { const i = ORDER.indexOf(step); if (step === 'all') return go('make-give'); if (step === 'give' && d < 0) return go(from === 'all' ? 'make-all' : 'make-finish'); go('make-' + ORDER[Math.max(0, Math.min(ORDER.length - 1, i + d))]); };
$('prev').onclick = () => steps(-1);
$('next').onclick = () => step === 'write' ? add() : steps(1);
$('done').onclick = () => steps(1);

$('poem').placeholder = PAGE.example.verses.map(v => v.lines.join('\n')).join('\n\n');
$('poem').addEventListener('input', e => { follow(s.text, e.target.value); s.text = e.target.value; soon(); hintText(); });
for (const k of ['click', 'keyup']) $('poem').addEventListener(k, e => { if (k === 'click' || /^Arrow/.test(e.key)) { hintText(); if (own()) tell({ go: Math.max(0, chunks(s.text.slice(0, e.target.selectionStart) + 'x').length - 1) }); } });
FIELDS.forEach(k => $(k).addEventListener('input', e => { s[k] = e.target.value; soon(); }));
$('to').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('name').focus(); } });
$('name').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (step === 'who') steps(1); } });
SWITCHES.forEach(k => $(k).addEventListener('change', e => { s[k] = e.target.checked; paint(); if (k === 'wrap' && s.wrap) tell({ poem: tidy(current()), unwrap: true }); }));
$('form').addEventListener('submit', e => e.preventDefault());
$('themes').addEventListener('change', e => { s.theme = e.target.value; paint(); tell({ go: -1 }); });
// Picking a mood with a finger or mouse goes straight on. With the keyboard you can look around first.
$('themes').addEventListener('click', e => { if (e.target.name === 'theme' && e.detail === 0) return; if (e.target.closest('label') && e.target.tagName !== 'INPUT' && step === 'occasion') setTimeout(() => { if (step === 'occasion') steps(1); }, 260); });
$('fonts').addEventListener('change', e => { s.font = e.target.value; paint(); tell({ go: 0 }); });
$('fonts').addEventListener('pointerenter', () => Object.keys(FONTS).forEach(letter), { once: true });
$('example').onclick = () => { fill({ ...inTheme(mood()), symbols: true }); };
$('clear').onclick = () => { const old = s; s = blank(); fields(); unfold(); paint(); tell({ go: -1 }); note(w.cleared, w.back, undo(old)); };
$('load').onclick = () => $('file').click();
const lookText = $('look').querySelector('span');
const looking = on => { document.body.classList.toggle('looking', on); $('look').setAttribute('aria-expanded', on); $('look').setAttribute('aria-label', on ? w.edit : w.look); lookText.textContent = on ? w.edit : w.look; };
$('look').onclick = () => looking(!document.body.classList.contains('looking'));
new MutationObserver(() => { if (!document.body.classList.contains('looking') && lookText.textContent !== w.look) looking(false); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

// The preview in a window of its own that stays on top, in browsers that have it.
let outside = null;
if ('documentPictureInPicture' in window) {
  $('float').hidden = false;
  $('float').onclick = async () => {
    const small = await documentPictureInPicture.requestWindow({ width: 340, height: 640 }), f = small.document.createElement('iframe');
    small.document.body.style.cssText = 'margin:0;background:#081522'; f.style.cssText = 'border:0;width:100vw;height:100vh;display:block'; f.src = new URL(PAGE.up + 'g/?preview', location.href).href;
    small.addEventListener('message', e => { if (e.data === 'ready') { outside = f; paint(); } }); small.addEventListener('pagehide', () => { outside = null; }); small.document.body.append(f);
  };
}
addEventListener('message', e => { if (e.source === $('view').contentWindow && e.data === 'ready') { ready = true; seen = ''; if (step) paint(); } });
Object.keys(FONTS).forEach(f => document.querySelector(`[data-font=${f}] b`).style.fontFamily = `Gedicht${f},${FONTS[f].rest}`);
// On phones the buttons stay above the keyboard.
if (window.visualViewport) { const lift = () => { const gap = Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop); root.style.setProperty('--lift', gap > 80 ? gap + 'px' : '0px'); root.classList.toggle('typing', gap > 80 || innerHeight < 520 && matchMedia('(pointer: coarse)').matches); }; visualViewport.addEventListener('resize', lift); visualViewport.addEventListener('scroll', lift); }

{ const x = working(); s = accept(x && x.s); fields(); unfold(); }
