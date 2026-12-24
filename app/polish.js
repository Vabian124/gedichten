// Neatens what people type: capitals, quotes, dashes and smileys, and cuts long texts into screens.
// The text in the box stays as typed. Only the poem that comes out of it is neat.
const NAMES = {
  nl: ['Sinterklaas', 'Kerstman', 'Sint', 'Nederland', 'Nederlands', 'Nederlandse', 'België', 'Amsterdam', 'Spanje'],
  en: ['Santa', 'Christmas', 'Easter', 'English', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'January', 'February', 'April', 'June', 'July', 'September', 'October', 'November', 'December'],
  de: ['Weihnachten', 'Weihnachtsmann', 'Nikolaus', 'Deutschland', 'Mama', 'Papa', 'Oma', 'Opa'], fr: ['Noël', 'France', 'Paris'], es: ['Navidad', 'España', 'Papá Noel'],
  all: ['Disney', 'Disneyland', 'McDonald', 'YouTube', 'TikTok', 'Instagram', 'WhatsApp', 'Netflix', 'Lego', 'PlayStation', 'Nintendo', 'Minecraft', 'Pokémon']
};
const SMILEYS = [[/<3+/g, '❤️'], [/[:=]-?\)+/g, '🙂'], [/[:=]-?D+(?![\p{L}])/gu, '😄'], [/;-?\)+/g, '😉'], [/[:=]-?\(+/g, '🙁'], [/[:=]-?[pP](?![\p{L}])/gu, '😛'], [/(^|[^\p{L}])[xX]D+(?!\p{L})/gu, '$1😆'], [/:-?\*/g, '😘'], [/\\o\/|\\0\//g, '🙌']];
const QUOTES = { nl: '“”', en: '“”', de: '„“', fr: '«\u202f»', es: '«»' };
const upper = (s, lang) => lang === 'nl' && /^ij/i.test(s) ? 'IJ' + s.slice(2) : s.charAt(0).toUpperCase() + s.slice(1);

function signs(line, lang) {
  let s = line.replace(/[\s\u00a0]+/g, ' ').trim();
  if (/https?:|www\./i.test(s)) return s;
  for (const [from, to] of SMILEYS) s = s.replace(from, to);
  s = s.replace(/\.{3,}/g, '…').replace(/\s(?:--?|—)\s/g, ' – ').replace(/-->|->/g, '→')
    .replace(/ +([.,…](?!\d))/g, '$1').replace(/([,;!?])(?=\p{L})/gu, '$1 ').replace(/(\p{Ll})\.(?=\p{Lu}\p{Ll})/gu, '$1. ');
  s = lang === 'fr' ? s.replace(/\s*([!?;:»])(?=\s|$)/g, '\u202f$1') : s.replace(/ +([!?;:](?:\s|$))/g, '$1');
  const [open, ...close] = QUOTES[lang];
  let inside = false;
  s = s.replace(/["“”„]/g, () => (inside = !inside) ? open + (lang === 'fr' ? '\u202f' : '') : (lang === 'fr' ? '\u202f' : '') + close[close.length - 1]);
  // Dutch people leave out the apostrophe: heb m gezien, in t water, met z n baard.
  if (lang === 'nl') s = s.replace(/(^|\s)([zm]) n (?=\p{Ll})/gu, '$1$2’n ').replace(/(^|\p{L}{2} )([mt]|[kn](?= \p{Ll}{2}))(?= \p{Ll}|$|[.,!?])/gu, '$1’$2');
  s = s.replace(/(^|[\s(])'(?![tskn]\s)(\p{L}[^']*\p{L}[.,!?]?)'(?!\p{L})/giu, '$1‘$2’').replace(/['`´]/g, '’');
  return s;
}

function capitals(line, lang) {
  // 'k, 's and 't stay small in Dutch: 't Is, 's Avonds.
  let s = line.replace(lang === 'nl' ? /^([^\p{L}\p{N}’']*[’'][tsknm]\s+|[^\p{L}\p{N}]*)(\p{L}+)/u : /^([^\p{L}\p{N}]*)(\p{L}+)/u, (m, a, b) => a + upper(b, lang));
  s = s.replace(/(\p{L}+)?([.!?]["”’»]?\s+[¿¡"“„«‘]?)(\p{Ll}+)/gu, (m, before, gap, word) => /^(?:bijv|etc|enz|mr|mw|dr|ca|nr|st|bv|z|vs|mrs|usw|bzw|sr|sra)$/i.test(before || '') ? m : (before || '') + gap + upper(word, lang));
  if (lang === 'en') s = s.replace(/(^|[^\p{L}\p{N}.’'-])i(?=$|[\s’',!?])/gu, '$1I');
  for (const name of [...NAMES[lang], ...NAMES.all]) s = s.replace(new RegExp(`(^|[^\\p{L}])(${name})(?![\\p{L}])`, 'giu'), (all, before, m) => before + (m === m.toUpperCase() && m.length > 1 ? m : name));
  return s;
}
const neat = (line, lang, how) => { let s = how.signs ? signs(line, lang) : line; if (how.caps) s = capitals(s, lang); return s; };

// Verses are split by an empty line. A verse of more than six lines gets cut into even pieces of about four, and a paragraph into sentences.
const MAX_LINES = 6, MAX_SCREENS = 60;
function chunks(text) {
  return text.replace(/\r/g, '').split(/\n\s*\n/).flatMap(part => {
    const lines = part.split('\n').map(l => l.trim()).filter(Boolean).flatMap(l => l.length > 140 ? l.match(/[^.!?…]+(?:[.!?…]+["”’»)]*|$)\s*/g).map(x => x.trim()).filter(Boolean) : l);
    if (lines.length <= MAX_LINES) return lines.length ? [lines] : [];
    const n = Math.ceil(lines.length / 4), out = [];
    for (let i = 0, at = 0; i < n; i++) { const size = Math.ceil((lines.length - at) / (n - i)); out.push(lines.slice(at, at += size)); }
    return out;
  });
}

// Takes out what the filter stops, and nothing else: a link loses the link, a bad line goes as a whole.
function repair(text) {
  if (!inspect(text)) return text;
  const cut = line => {
    for (let i = 0; i < 20; i++) {
      const bad = inspect(line); if (!bad) return line;
      const before = line;
      if (bad.kind === 'link') line = line.split(/\s+/).filter(w => !inspect(w)).join(' ');
      else if (bad.kind === 'pay' || bad.kind === 'phone') line = line.replace(new RegExp(bad.found.replace(/[^\p{L}\p{N}]/gu, '').split('').join('[ .()\\-]*'), 'i'), '');
      else return null;
      if (line === before) return null;
      line = line.replace(/\s+/g, ' ').trim();
    }
    return null;
  };
  let lines = text.replace(/\r/g, '').split('\n').map(l => l.trim() ? cut(l) : '').filter(l => l !== null);
  lines = lines.filter(l => /[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(l) || l === '');
  // Something spread over several lines: take out the lines that make it up.
  for (let size = 2; size <= 6 && inspect(lines.join('\n')); size++) for (let i = 0; i + size <= lines.length; i++) {
    if (inspect(lines.slice(i, i + size).join('\n'))) { lines.splice(i, size); i = Math.max(-1, i - size); }
  }
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

// Words that give away the occasion. The mood follows them until somebody picks one.
const OCCASION = [
  ['memory', /overleden|overlijden|begrafenis|afscheid van|in memoriam|rust zacht|we missen je|wij missen je|passed away|funeral|rest in peace|we miss you|verstorben|gestorben|beerdigung|ruhe in frieden|wir vermissen|décédé|enterrement|repose en paix|tu nous manques|falleci|funeral|descansa en paz|te echamos de menos/],
  ['newyear', /nieuwjaar|nieuw jaar|oud en nieuw|jaarwisseling|new year|neujahr|neues jahr|silvester|bonne année|nouvel an|nouvelle année|año nuevo|nochevieja/],
  ['sinterklaas', /sint(?!\p{L})|sinterklaas|pepernoot|pepernoten|stoomboot|mijter|schimmel|saint nicholas|nikolaus|saint[ -]nicolas|san nicolás/u],
  ['christmas', /kerst|rendier|santa|christmas|xmas|reindeer|weihnacht|christkind|rentier|noël|navidad|reyes magos/],
  ['wedding', /bruiloft|(?:^|\P{L})bruid|trouwdag|trouwjurk|trouwen(?!s)|getrouwd|huwelijk|jawoord|wedding|newlywed|(?:^|\P{L})(?:bride|groom)(?!\p{L})|hochzeit|(?:^|\P{L})(?:braut|bräut)|eheleute|mariage|mariés|épousailles|(?:^|\P{L})bodas?(?!\p{L})|recién casad/u],
  ['graduation', /geslaagd|diploma|afgestudeerd|eindexamen|graduat|passed (?:your|the|his|her|my) |abitur|prüfung bestanden|geschafft|diplôme|ton bac(?!\p{L})|graduaci|graduad/u],
  ['getwell', /beterschap|word (?:maar |weer )?(?:gauw|snel|vlug) (?:weer )?beter|ziekenhuis|pleister|get well|feel better|hospital(?!i)|gute besserung|(?:bald|schnell) (?:wieder )?gesund|krankenhaus|rétabliss|remets-toi|guéris|hôpital|mejórate|recupérate|te mejores/],
  ['baby', /ooievaar|geboorte|pasgeboren|beschuit met muisjes|wiegje|newborn|new baby|baby (?:boy|girl)|stork|neugeboren|(?:zur|der|deiner) geburt(?!s)|storch|(?:^|\P{L})wiege(?!\p{L})|nouveau-né|naissance|cigogne|berceau|recién nacid|cigüeña|nacimiento/u],
  ['birthday', /jarig|verjaardag|gefeliciteerd|hoera|birthday|geburtstag|alles gute|glückwunsch|anniversaire|cumpleaños|felicidades/],
  ['love', /liefste|verliefd|valentijn|hou van|houd van|valentine|love you|in love|liebe dich|verliebt|valentinstag|je t'aime|je t’aime|amoureu|saint-valentin|te quiero|te amo|enamorad/],
  ['night', /droom|dromen|slaap|slapen|welterusten|sterren|dream|sleep|good ?night|lullaby|stars|schlaf|gute nacht|träum|sterne|bonne nuit|dors |rêve|étoiles|buenas noches|duerm|sueñ|estrellas/],
  ['spring', /lente|bloem|tuin|moeder|mama|bedankt|zomer|vakantie|spring|flower|garden|mother|summer|thank|frühling|blume|garten|mutter|danke|sommer|printemps|fleur|jardin|maman|merci|été|primavera|flor|mamá|gracias|verano/],
  ['baby', /(?:^|\P{L})(?:baby|bébé|bebé)(?!\p{L})/u]];
const moodOf = text => { const t = text.toLowerCase(), o = OCCASION.find(o => o[1].test(t)); return o ? o[0] : ''; };
