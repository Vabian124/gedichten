// The rhyming dictionary as a page of its own: type a word, see the rhymes by number of syllables.
const rhymeWord = $('rhyme-word'), rhymeLang = $('rhyme-lang'), rhymeOut = $('rhyme-out');
let rhymeTurn = 0, rhymeWait, takeRhyme = async word => { await copy(word); note(put(w.wordCopied, { w: word })); };
const rhymeChip = word => el('button', { type: 'button', className: 'chip', textContent: word, onclick: () => takeRhyme(word) });

async function findRhymes() {
  const mine = ++rhymeTurn, word = rhymeWord.value.trim(), l = rhymeLang.value;
  $('rhyme-popular').hidden = !!word || l !== lang;
  if (!word) return rhymeOut.replaceChildren();
  let b;
  try { const wait = setTimeout(() => { if (mine === rhymeTurn) rhymeOut.textContent = w.rhymeLoad; }, 250); b = await book(l); clearTimeout(wait); }
  catch { if (mine === rhymeTurn) rhymeOut.textContent = w.rhymeFail; return; }
  if (mine !== rhymeTurn) return;
  const last = lastWord(word), found = rhymes(b, last), out = [];
  if (!found || !found.words.length && !found.near.length) { rhymeOut.textContent = put(w.rhymeNo, { w: word }); return; }
  if (found.like) out.push(el('p', { className: 'hint', textContent: put(w.guess, { w: last, like: found.like }) }));
  const sets = {};
  found.words.forEach(x => (sets[Math.min(5, syllables(x, l))] ??= []).push(x));
  for (const [n, words] of Object.entries(sets)) {
    const chips = el('div', { className: 'chips', lang: l }, ...words.slice(0, 40).map(rhymeChip));
    if (words.length > 40) chips.append(el('button', { type: 'button', className: 'more', textContent: w.more, onclick: e => { e.target.replaceWith(...words.slice(40, 240).map(rhymeChip)); } }));
    out.push(el('h3', { textContent: n === '1' ? w.syllable : put(w.syllables, { n: n === '5' ? '5+' : n }) }), chips);
  }
  if (found.near.length) out.push(el('h3', { textContent: w.near }), el('div', { className: 'chips near', lang: l }, ...found.near.map(rhymeChip)));
  rhymeOut.replaceChildren(...out);
}
rhymeWord.addEventListener('input', () => { clearTimeout(rhymeWait); rhymeWait = setTimeout(findRhymes, 160); });
rhymeLang.addEventListener('change', findRhymes);
$('rhyme-form').addEventListener('submit', e => { e.preventDefault(); findRhymes(); rhymeWord.blur(); });
$('rhyme-popular').addEventListener('click', e => { if (e.target.dataset.word) { rhymeWord.value = e.target.dataset.word; findRhymes(); } });
book(lang).catch(() => {});
if (rhymeWord.value) findRhymes();
