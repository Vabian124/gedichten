// The rhyming dictionaries. Each line in rhymes/<language>.csv is a sound, followed by the words that end with it, the most used first.
// Looking a word up is a search in the text itself, so nothing has to be prepared when a book comes in.
const BOOKS = {}, VOWELS = 'aeiouyæøœɐɑɒɔəɘɚɛɜɝɞɤɨɪɯɵʉʊʌʏᵻ';
const openBook = (lang, where) => BOOKS[lang] ??= fetch(where).then(r => { if (!r.ok) throw new Error('no book'); return r.text(); })
  .then(t => { const text = '\n' + t.trim() + '\n', low = text.toLowerCase(); if (low.length !== text.length) throw new Error('bad book'); return { lang, text, low }; })
  .catch(e => { delete BOOKS[lang]; throw e; });

const lastWord = line => { const all = line.toLowerCase().replace(/[‘’`´]/g, "'").match(/[\p{L}\p{M}]+(?:['-][\p{L}\p{M}]+)*/gu); return all ? all[all.length - 1].normalize('NFC') : ''; };
const lineAt = (book, at) => { const from = book.text.lastIndexOf('\n', at) + 1, [sound, ...words] = book.text.slice(from, book.text.indexOf('\n', at)).split(','); return { sound, words, from }; };
const seek = (book, end) => { const a = book.low.indexOf(end + ','), b = book.low.indexOf(end + '\n'); return a < 0 ? b : b < 0 ? a : Math.min(a, b); };

// The group of words a word belongs to. Unknown words go by the known words with the longest same ending.
function group(book, word) {
  if (!word) return null;
  for (const w of [word, word.replace(/^.*'/, ''), word.replace(/^.*-/, '')]) { const at = seek(book, ',' + w); if (w && at >= 0) return { ...lineAt(book, at + 1), like: '' }; }
  for (let n = Math.min(word.length - 1, 9); n >= 2; n--) {
    const end = word.slice(-n), votes = new Map();
    for (const stop of [',', '\n']) for (let at = -1, i = 0; i < 60 && (at = book.low.indexOf(end + stop, at + 1)) >= 0; i++) { const g = book.text.lastIndexOf('\n', at); votes.set(g, (votes.get(g) || 0) + 1); }
    if (votes.size) { const g = lineAt(book, [...votes].reduce((a, b) => b[1] > a[1] ? b : a)[0] + 1); return { ...g, like: g.words.find(w => w.toLowerCase().endsWith(end)) || g.words[0] }; }
  }
  return null;
}

const sameEnd = (a, b) => { let n = 0; while (n < a.length && n < b.length && a[a.length - 1 - n] === b[b.length - 1 - n]) n++; return n; };
// What rhymes with a word, the best first. A word that only has something stuck in front (Baum, Apfelbaum) is not a real rhyme.
function rhymes(book, word) {
  const g = group(book, word); if (!g) return null;
  const real = g.words.filter(w => { const x = w.toLowerCase(); return x !== word && !x.endsWith(word) && !(word.endsWith(x) && x.length > 2); });
  // In French and Spanish the groups are large, and a rhyme sounds richer when the letter before it is the same too.
  if (book.lang === 'fr' || book.lang === 'es') { const rank = new Map(real.map((w, i) => [w, i - 60 * Math.min(4, sameEnd(w.toLowerCase(), word))])); real.sort((a, b) => rank.get(a) - rank.get(b)); }
  return { words: real, like: g.like, near: real.length < 24 ? near(book, g.sound, word) : [] };
}
// Words with the same vowels and a related last sound: nacht and lach, time and mine.
const kin = c => 'ptkbdgʔ'.includes(c) ? 1 : 'fvszʃʒxɣçθðh'.includes(c) ? 2 : 'mnŋɲ'.includes(c) ? 3 : 'lrɹɾʁjwʎ'.includes(c) ? 4 : 0;
function near(book, sound, word) {
  const parts = s => { const one = s.split('/')[0].replace(/[ː̃-]/g, ''), v = [...one].filter(c => VOWELS.includes(c)).join(''), tail = [...one].filter(c => !VOWELS.includes(c)); return [v, tail.length, tail.map(kin).join(''), tail.join('')]; };
  const [v, n, k, t] = parts(sound), found = [];
  book.keys ??= [...book.text.matchAll(/\n([^,\n]+),/g)].map(m => [parts(m[1]), m.index + 1]);
  for (const [[a, b, c, d], at] of book.keys) if (a === v && d !== t && (c === k || Math.abs(b - n) === 1 && (d.startsWith(t) || t.startsWith(d)) && n)) found.push(...lineAt(book, at).words.slice(0, 5).map((w, i) => [w, i]));
  return found.filter(([w]) => w.toLowerCase() !== word).sort((a, b) => a[1] - b[1]).map(x => x[0]).slice(0, 24);
}
// Do two words rhyme? The same word twice does not count.
function rhymed(book, a, b) {
  if (!a || !b || a === b) return false;
  const x = group(book, a), y = group(book, b);
  return !!x && !!y && x.from === y.from;
}

// A good guess at the number of syllables, to help a poem keep its beat.
function syllables(line, lang) {
  let n = 0;
  for (let w of line.toLowerCase().match(/[\p{L}\p{M}'’]+/gu) || []) {
    w = w.normalize('NFC');
    if (/^['’]?[^aeiouyáéíóúàèùâêîôûäëïöüœæ]+$/.test(w)) continue;
    let s = w;
    if (lang === 'nl') s = s.replace(/ij/g, 'y').replace(/([aeo])([aeo]?)i(e)/g, '$1$2i-$3').replace(/[ëïöüá]/g, '-a').replace(/^-/, '');
    if (lang === 'de') s = s.replace(/[äöü]/g, 'a').replace(/([aeiou])([uiy]?)(e)(?=[nrsm]|$)/g, (m, a, b, c) => a + b === 'i' ? m : a + b + '-' + c).replace(/qu/g, 'q');
    if (lang === 'en') s = s.replace(/['’]/g, '').replace(/([^aeiouyl])e[sd]?$/, (m, a, i, all) => /[sxzc]es$|[td]ed$|(ch|sh|g)es$/.test(all) || !/[aeiouy]/.test(all.slice(0, i)) ? m : a).replace(/([aeiouy])le$/, '$1l').replace(/([aeiouy])les$/, '$1ls').replace(/^y(?=[aeiou])/, '').replace(/i(a|o(?!n)|um?$)/g, 'i-$1').replace(/qu/g, 'q').replace(/([aeiou])ing$/, '$1-ing');
    if (lang === 'fr') s = s.replace(/^.*['’]/, m => m.replace(/[aeiou]/g, '')).replace(/([^aeiouéèêàâùûîôœy])(?:e|es|ent)$/, (m, a, i, all) => /[aeiouyéèêàâùûîôœ]/.test(all.slice(0, i)) ? a : m).replace(/([iyué])es?$/, '$1').replace(/qu|gu(?=[eéèi])/g, 'q').replace(/([aeiou])ï/g, '$1-i').replace(/é(?=[aou])/g, 'é-').replace(/[éèêàâùûîôœë]/g, 'a');
    if (lang === 'es') s = s.replace(/qu|gu(?=[eiéí])/g, 'q').replace(/y$/, 'i').replace(/y/g, 'j').replace(/[íú]/g, '-e-').replace(/([aeoáéó])(?=[aeoáéó])/g, '$1-').replace(/[áéó]/g, 'a').replace(/ü/g, 'u');
    n += Math.max(1, (s.match(/[aeiouyáéóàèù]+/g) || []).length);
  }
  return n;
}
