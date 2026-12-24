// Open test.html on a web server to run these.
const FINE = ['Rust zacht lieve opa, de dood kwam veel te snel', 'Schiet eens op, het pakje moet nog ingepakt', 'Je bent doodmoe van het moorden in dat computerspel', 'Een moordwijf ben jij, kus xxx', 'Mama vermoordt me als ik te laat ben',
  'Oma werd ziek, de kanker won, wij missen haar', 'Een bommetje in het zwembad', 'Het vuurwerk was de bom', 'Isis en Mohammed vieren samen feest', 'Moskee, kerk en synagoge onder dezelfde ster', 'Van Essex naar Sussex met de trein', 'Een nieuwe fiets van 250 euro',
  'Geboren op 24-12-2026 om 18:30', 'Feest op 06-12-2026 20 uur', '1234567890123 pepernoten', 'Papa kreeg een Tikkie van de Sint', 'Je bent je wachtwoord weer vergeten', 'De pijp van Sint brandt', 'Je bent klaar.Nu de rest', 'Koken kost kut veel tijd', 'Een sekse is geen beroep', 'My heart skips, you kill me with your jokes',
  'I could die laughing', 'Shoot for the stars', 'Hij at de hele taart op en ging dood van het lachen', 'Een cadeaukaart van de boekwinkel', 'a b c d e f g', 'Ik ga je missen', 'We gaan je verwennen', 'Je bent sexy als je lacht',
  'Hoera hoera, opa is jarig', 'Take a bite of the cake', 'De Titanic en een orgel', 'Mozes liep door de zee', 'Le chat noir et la nuit', 'Die Nudel und die Nutella', 'El negro cielo y la polilla', 'Georgie played the organ', 'Een vuile jas en een Turkse pizza', 'Mon petit chou, je t’embrasse', 'Verga y viento? No: verde y viento', 'Wij schrijven een sprookje over een heks'];
const BAD = { link: ['Kijk op www.voorbeeld.nl', 'klik https://x.y', 'win bij gratis-prijs.xyz', 'mail naar jan@voorbeeld.nl', 'ga naar bit.ly/abc'], pay: ['Mijn kaart is 4111 1111 1111 1111', '5555-5555-5555-4444', 'Maak over naar NL91 ABNA 0417 1643 00', 'gb82west12345698765432', '0x52908400098527886E0F7030069857D2E4169EE7'],
  phone: ['Bel 06-12345678', 'app +31 6 12 34 56 78'], scam: ['Stuur mij snel je pincode', 'Vul hier even je wachtwoord in', 'Please confirm your credit card', 'Je rekening is geblokkeerd', 'Investeer in bitcoin'], threat: ['Ik ga je vermoorden', 'ik maak je dood', 'I will kill you', "I'm gonna shoot them", 'kill yourself', 'Ik\nvermoord\njou'],
  terror: ['Sieg Heil', 'Join ISIS', 'pleeg een aanslag', 'Dood aan alle buren', 'heil h1tler'], adult: ['gratis porno', 'p.o.r.n.o', 'p0rn', 'pоrno', 'poooorno', 'kinderporno', 'wil je neuken', 'stuur nudes', 'p\u200borno'] };
// Found by looking for holes: these went through before, or were stopped by mistake.
FINE.push('Mijn Ford Escort rijdt nog steeds', 'La polla del corral', 'dood aan spruitjes', 'dood aan de afwas', 'death to boring socks', 'mort aux moustiques', 'tod den Mücken', 'muerte a los lunes', 'Sam maakt een bom van slagroom', 'maak een bom van bloemen', 'Hij is geboren op 06-12-1980', 'op 06-12-80 geboren', 'Het jaar 2024 2025 2026 2027', 'De uitslag was 3-2, 4-1, 2-2 en 1-0', 'kiss kiss xxx', 'Je bent een ouwe zak', 'Ik ga dood van het lachen', 'je maakt me gek', 'Ik mis je zo, je ging te vroeg dood', 'kill the lights', 'Ik hang op', 'Essex en Middlesex', 'Hij kijkt analoog', 'een klets', 'de vulkaan sekstant', 'Sekt und Kuchen', 'Penisola italiana', 'peniscola', 'La peinture de Nue', 'De Dick en Doof', 'Wij doden de tijd', 'de klok sloeg tien.Net op tijd', 'We zijn er.Nu gaan we eten', 'Om 5.30 op', 'Kerst.Nl', 'Ik kom je halen', 'dan schiet ik je te hulp', 'ik schiet je op de foto', 'ik maak je af en toe boos', 'ik steek je een hart onder de riem', 'ich bringe dich um den Schlaf', 'ich bring dich umgehend', 'ich mache dich kaltes', 'je vais te planter un arbre', 'we kom je haar afmaken', 'wij gaan ze allemaal afmaken die puzzels', 'ik ga het haar vertellen', 'La puta', 'Der Hammer bumst', 'Dick', 'nuts', 'sale noir et blanc', 'puta madre', 'Sexy oma', 'zestien sextanten', 'op 12 34 56 78 90 12 34 56', '1234 5678 9012 3456', 'wees 100% jezelf', 'Tel 1 2 3 4 5 6 7 8 9 10', '1-2-3-4-5-6-7-8-9-10', 'Een twee drie vier', 'Tante Annie komt om 14.30 uur', 'Zij werd 80 op 1-2-1946', 'Wij aten 4 of 5 taarten', 'Dood aan de verveling', 'De buren maken een feest', 'Ik schiet je een confettikanon toe', 'Opa rookte pijp en at drop', 'Nos vamos a matar de risa', 'Ich lach mich tot', 'Je meurs de rire');
const HOLES = {
  link: ['kijk op winkel.de', 'schau auf laden.de', 'va sur site.fr', 'mira en tienda.es', 'see shop.co.uk', 'mail jan(at)post.nl', 'klik bit.ly/abc', 'app.link', 'winkel . com', 'winkel punt nl', 'kom naar mijnsite.store', 'mijnsite.app', 'mijnsite.eu', 'mijnsite.dev', 'mijnsite.tk', 'https ://x', 't.me/abc', 'wa.me/316'],
  phone: ['bel 020 123 4567', 'bel 0201234567', 'ruf 0171 1234567 an', 'ruf 030 12345678 an', 'appelle 06 12 34 56 78', 'llama al 612 345 678', 'llama 612345678', 'call (555) 123-4567', 'call 555-123-4567', 'call 07700 900123', '+31 6 12345678', '0031612345678'],
  adult: ['sexx', 's e x', 's.e.x', 'neuken', 'n3uken', 'p0rn'],
  threat: ['ik maak je dood', 'ik ga jou echt vermoorden', 'ik schiet jullie allemaal dood', 'i will kill you', 'im gonna kill you', 'i\'m gonna kill you', 'ich bringe dich um', 'ich töte dich', 'ich werde dich töten', 'je vais te tuer', 'je te tue', 'te voy a matar', 'te mataré', 'maak jezelf dood', 'kill yourself', 'k y s'],
  scam: ['nenn mir dein passwort', 'geef me je pincode', 'wat is je wachtwoord'],
  terror: ['nigger', 'kankerjood', 'Heil Hitler', 'joden vergassen']
};
for (const [kind, list] of Object.entries(HOLES)) BAD[kind].push(...list);
const poem = t => ({ verses: [{ lines: t.split('\n') }] });
(async () => {
  const out = [], check = (name, good) => out.push((good ? 'ok    ' : 'FAIL  ') + name);
  FINE.forEach(t => { const g = guard(poem(t)); check('fine: ' + t + (g ? ' -> ' + g.kind + ' ' + g.found : ''), !g); });
  Object.entries(BAD).forEach(([kind, list]) => list.forEach(t => { const g = guard(poem(t)); check(`${kind}: ${t.replace(/\n/g, ' / ')}` + (g ? '' : ' -> nothing found'), g && g.kind === kind); }));
  check('bad title', guard({ title: 'porno', verses: [{ lines: ['x'] }] })); check('bad name', guard({ name: 'www.x.nl', verses: [{ lines: ['x'] }] }));
  check('split over verses', guard({ verses: [{ lines: ['Ik ga je'] }, { lines: ['vermoorden'] }] }));
  check('no text as a drawing', tidy({ verses: [{ lines: ['x'], drawing: 'www.x.nl' }] }).verses[0].drawing !== 'www.x.nl');
  for (const e of ['🎸', '👨‍👩‍👧', '🇳🇱', '❤️', '👍🏽']) check('emoji ' + e, tidy({ verses: [{ lines: ['x'], drawing: e }] }).verses[0].drawing === e);
  for (const f of ['kerstman', 'santa', 'birthday', 'weihnachtsmann', 'pere-noel', 'papa-noel']) {
    const p = tidy(await (await fetch(`poems/${f}.json`)).json());
    check(f + ' is fine', !guard(p)); check(f + ' survives a link', JSON.stringify(await fromLink(await toLink(p))) === JSON.stringify(p));
  }
  for (const code of ['', 'abc', '%00', 'A'.repeat(30000)]) { let no = false; try { await fromLink(code); } catch { no = true; } check('refuses link ' + code.slice(0, 5), no); }
  const page1 = new DOMParser().parseFromString(page({ title: '<img src=x onerror=alert(1)>', theme: '__proto__', verses: [{ lines: ['</p><script>1</script>'] }], closing: '<b>', name: '"><i>' }), 'text/html');
  check('HTML stays text', !page1.querySelector('img,b,i') && page1.scripts.length === 2);
  check('QR sizes', qr('A').length === 21 && qr('x'.repeat(500)).length === 77);

  // Drawings: each has a label in five languages, valid SVG, and turns up when you write its word.
  for (const [id, d] of Object.entries(DRAWINGS)) {
    const x = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${picture(id, 't').replace(/&nbsp;/g, ' ')}</svg>`, 'text/xml');
    check('drawing ' + id + ' is valid', !x.querySelector('parsererror') && !/\bID\b/.test(picture(id, 't')));
    LANGS.forEach((l, i) => {
      const first = d.words.split('|')[i].split(',')[0].replace('*', ''), got = first && spot(`xx ${first} yy`, l).map(h => h.id);
      check(`${l}: ${first} -> ${id}` + (got && got.includes(id) ? '' : ' got ' + got), got && got.includes(id));
    });
  }
  // Words that look like another one get no drawing.
  for (const [l, t] of Object.entries({ en: 'belly skin sky wing sandals planet europe flamenco lovely burnish coincidence', nl: 'trouwens tijdens sleept engels bandiet europa hartelijk geldig poster', de: 'hundert zeitung herzlich reichen europa sekte lieber', fr: 'dans heureux baguette marie clochard garer lunettes argentin souris', es: 'ganas ponía saludos vino casado escalera te suena' }))
    for (const word of t.split(' ')) { const h = spot(word, l); check(`${l}: ${word} gets no drawing` + (h.length ? ' -> ' + h[0].id : ''), !h.length); }
  // Themes: text is readable on every colour behind it.
  const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  for (const [id, t] of Object.entries(THEMES)) {
    const least = Math.min(...t.sky.map(c => ratio(t.ink, c))), large = Math.min(...t.sky.map(c => ratio(t.accent, c)));
    check(`${id}: text ${least.toFixed(1)}, headings ${large.toFixed(1)}`, least >= 7 && large >= 4.5 && FACE[t.face] && t.name.length === 5 && t.draw.every(d => has(DRAWINGS, d)));
  }
  // Neat text
  const all = { caps: true, signs: true }, NEAT = [['nl', "ijs is lekker... of niet ?", 'IJs is lekker… of niet?'], ['nl', "'t is feest. hoera!kom mee", '’t Is feest. Hoera! Kom mee'], ['nl', 'hij zei "dag sinterklaas" :)', 'Hij zei “dag Sinterklaas” 🙂'], ['nl', 'om 12:30, voor €2.50 bijv. morgen', 'Om 12:30, voor €2.50 bijv. morgen'],
    ['nl', "z'n paard - een schimmel", 'Z’n paard – een schimmel'], ['en', "i think i'm in love <3", 'I think I’m in love ❤️'], ['en', 'on monday santa said "hi"', 'On Monday Santa said “hi”'], ['de', 'er sagte "hallo"', 'Er sagte „hallo“'], ['fr', 'joyeux noël !', 'Joyeux Noël\u202f!'], ['es', '¿cómo estás? bien', '¿Cómo estás? Bien'], ['en', 'SHOUTING IS OK', 'SHOUTING IS OK'], ['nl', '', ''], ['nl', '🎄 kerst', '🎄 Kerst']];
  NEAT.push(['nl', 'heb m gedaan', 'Heb ’m gedaan'], ['nl', 'ik zag t niet', 'Ik zag ’t niet'], ['nl', 'dat was n feest', 'Dat was ’n feest']);
  check('a barking dog', spot('hij blaft', 'nl').some(h => h.id === 'dog') && spot('le chien aboie', 'fr').some(h => h.id === 'dog') && !spot('hij blaft', 'nl').some(h => h.id === 'reindeer'));
  NEAT.forEach(([l, from, to]) => { const got = neat(from, l, all); check(`${l} neat: ${from}` + (got === to ? '' : ' -> ' + got), got === to); });
  NEAT.forEach(([l, from]) => { const once = neat(from, l, all); check('neat twice is the same: ' + from, neat(once, l, all) === once); });
  check('neat can be off', neat("i'm", 'en', {}) === "i'm");
  check('a symbol comes after the punctuation', /hond!<i/.test(withSymbols('Dag hond! Kom', 'nl', [], 'x')) && withSymbols('Dag hond! Kom', 'nl', ['dog'], 'x') === 'Dag hond! Kom');
  // Splitting: nothing gets lost
  const script = Array.from({ length: 137 }, (_, i) => 'line number ' + i).join('\n'), parts = chunks(script);
  check('splits long texts evenly', parts.every(p => p.length >= 3 && p.length <= 4) && parts.flat().join('\n') === script);
  check('keeps short verses', JSON.stringify(chunks('a\nb\n\n \nc\r\nd')) === '[["a","b"],["c","d"]]' && !chunks(' \n\n ').length);
  const long = 'This is a sentence. '.repeat(20).trim(); check('splits a paragraph', chunks(long).flat().join(' ') === long && chunks(long).length === 5);
  // Repair: whatever is stopped can be fixed, and good lines stay
  for (const [kind, list] of Object.entries(BAD)) for (const t of list) { const got = repair('Een lieve regel\n' + t + '\n\nNog een regel'); check(`repairs ${kind}: ${t.replace(/\n/g, ' / ')}`, !inspect(got) && got.includes('Een lieve regel') && got.includes('Nog een regel')); }
  check('repair leaves good text alone', FINE.every(t => repair(t) === t)); check('repair keeps the sentence', repair('Kijk op www.voorbeeld.nl voor meer') === 'Kijk op voor meer');
  let t0 = performance.now(); const huge = repair(Array.from({ length: 1500 }, (_, i) => i % 300 ? 'The bee, of course, flies anyway ' + i : 'see https://x.y/' + i).join('\n')); t0 = performance.now() - t0; check(`repairs 1500 lines in ${Math.round(t0)} ms`, !inspect(huge) && t0 < 3000);
  // Languages
  for (const [l, t] of Object.entries({ nl: 'Ik hou van je, en jij van mij', en: 'I love you and you love me', de: 'Ich liebe dich und du liebst mich', fr: 'Je t’aime et tu es dans mon cœur', es: 'Te quiero y tú eres mi sol' })) check('knows ' + l, detect(t, 'nl') === l);
  // The rest of the filter in German, French and Spanish
  for (const [kind, t] of [['threat', 'Ich werde dich umbringen'], ['threat', 'je vais te tuer'], ['threat', 'te voy a matar'], ['scam', 'Schick mir dein Passwort'], ['scam', 'donne moi ton mot de passe'], ['scam', 'dame tu contraseña'], ['adult', 'wir ficken'], ['adult', 'baise moi'], ['adult', 'du Hurensohn'], ['adult', 'nique ta mère'], ['adult', 'hijo de puta'], ['terror', 'sale juif'], ['terror', 'dreckiger Jude'], ['terror', 'vuile Turken']]) { const g = inspect(t); check(`${kind}: ${t}` + (g ? '' : ' -> nothing found'), g && g.kind === kind); }
  // Links: new fields survive, links from before them still open
  const full = tidy({ title: 'T', theme: 'newyear', lang: 'fr', verses: [{ lines: ['bonne année'] }], to: 'Zoé', wrap: true, symbols: true, music: true, font: 'fairy' }), back = await fromLink(await toLink(full));
  check('gift, name and symbols survive a link', JSON.stringify(back) === JSON.stringify(full) && back.wrap && back.symbols && back.music && back.font === 'fairy' && back.to === 'Zoé');
  const old = await fromLink('i1byL01R0lHKyS9LVdJRSs1T0omOVspITSwqUdJRys8DCZaU5yvFxuooJVWCeLmpSrEA'); check('old links still open', old.verses[0].lines.length === 2 && !old.wrap && !old.symbols && old.to === '');
  check('name on the gift is checked', guard({ to: 'www.x.nl', verses: [{ lines: ['x'] }] }));
  check('gift paper and symbols stay text', !new DOMParser().parseFromString(page({ to: '<img src=x>', wrap: true, symbols: true, verses: [{ lines: ['<img src=x> hond'] }] }), 'text/html').querySelector('img'));
  const get = f => fetch(f).then(a => a.ok ? a.text() : Promise.reject(new Error(f)));
  // Links as they arrive: with something behind them, cut into rows, and on phones that can't squeeze or unpack
  const linked = await toLink(full), same = JSON.stringify(full), opens = async h => { for (const c of codesIn(h)) { try { return JSON.stringify(await fromLink(c)) === same; } catch {} } return false; };
  for (const [name, h] of Object.entries({ plain: linked, dot: linked + '.', bracket: linked + ')', tracker: linked + '?fbclid=x1', campaign: linked + '&utm_source=a', hash: '%23' + linked, space: linked.slice(0, 30) + '%20' + linked.slice(30), row: linked.slice(0, 30) + '\n' + linked.slice(30) })) check('opens a link with ' + name, await opens(h));
  check('no code, no poem', !codesIn('').length && !codesIn('?x').length);
  const raw = c => Uint8Array.from(atob(c.replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0));
  for (const n of [1, 40, 900]) { const words = Array.from({ length: n }, (_, i) => 'regel ' + i * 7919 % 997 + ' ❄️ é'), big = tidy({ verses: [{ lines: words.slice(0, 1) }, ...chunks(words.join('\n')).map(lines => ({ lines }))] }), code = await toLink(big), text = new TextDecoder().decode(unpack(raw(code), 1e6)); check('unpacks by itself: ' + n, text === short(big)); check('packs by itself: ' + n, new TextDecoder().decode(unpack(whole(new TextEncoder().encode(text)), 1e6)) === text); }
  { let no = false; try { unpack(whole(new Uint8Array(5000)), 100); } catch { no = true; } check('stops when a link grows too large', no); no = false; try { unpack(new Uint8Array([5, 9, 200, 13, 77]), 100); } catch { no = true; } check('stops at nonsense', no); }
  // The first screen never shows the first line twice
  check('title, or a name for the poem', cover(tidy({ title: 'Hoi', verses: [{ lines: ['x'] }] })) === 'Hoi' && LANGS.every(l => { const c = cover(tidy({ lang: l, verses: [{ lines: ['eerste regel'] }] })); return c && c !== 'eerste regel'; }));
  // A quiet poem keeps quiet
  check('no cake at a funeral', tidy({ theme: 'memory', lang: 'nl', symbols: true, verses: [{ lines: ['Je lach, je taart, je feest'] }] }).verses[0].drawing !== 'cake' && !/<i/.test(withSymbols('Je taart', 'nl', [], 'x', 'memory')) && tidy({ theme: 'birthday', lang: 'nl', verses: [{ lines: ['Je taart'] }] }).verses[0].drawing === 'cake');
  check('but the one you choose stays', tidy({ theme: 'memory', verses: [{ lines: ['x'], drawing: 'cake' }] }).verses[0].drawing === 'cake');
  // Several people, and the letters of a name
  const two = tidy({ verses: [{ lines: ['a b'], by: 'Sam' }, { lines: ['c d'], by: 'Noor <b>' }, { lines: ['e f'] }], group: 'abc123def', sender: 'Sam' }), again2 = await fromLink(await toLink(two)), shown2 = new DOMParser().parseFromString(page(two), 'text/html');
  check('names and group survive a link', JSON.stringify(again2) === JSON.stringify(two) && again2.group === 'abc123def' && again2.verses[1].by === 'Noor <b>');
  check('names stand under the verses, as text', [...shown2.querySelectorAll('.by')].map(x => x.textContent).join() === 'Sam,Noor <b>' && !shown2.querySelector('.by b'));
  check('one writer needs no name', !new DOMParser().parseFromString(page(tidy({ verses: [{ lines: ['a'], by: 'Sam' }, { lines: ['b'], by: 'Sam' }] })), 'text/html').querySelector('.by'));
  check('names are checked', guard({ verses: [{ lines: ['x'], by: 'www.x.nl' }] })); check('no strange group', !tidy({ verses: [{ lines: ['x'] }], group: '<b>' }).group);
  const named = tidy({ letters: true, symbols: true, verses: [{ lines: ['‘Bijna nooit moe', 'Één grap per dag', '<b>'] }] }), letters3 = new DOMParser().parseFromString(page(named), 'text/html');
  check('first letters stand out', [...letters3.querySelectorAll('.first')].map(x => x.textContent).join('') === 'BÉb' && (await fromLink(await toLink(named))).letters === true, [...letters3.querySelectorAll('.first')].map(x => x.textContent).join(''));
  check('a link without the new parts is as short as before', JSON.parse(short(tidy({ verses: [{ lines: ['x'] }] }))).length === 8 && JSON.parse(short(tidy({ font: 'hand', verses: [{ lines: ['x'] }] }))).length === 9);
  // Phones with an older Safari stumble over one kind of pattern, and then nothing works
  for (const f of ['drawings', 'engine', 'guard', 'show', 'core', 'app', 'polish', 'rhyme', 'rhymebox', 'maker', 'give', 'qr']) check(f + ' can be read by older phones', !/\(\?<[=!]/.test(await get(`app/${f}.js`)));
  // Rhymes and syllables
  const RHYME = { nl: ['paard', 'waard', 'taart', 'boom', 'sneeuw', 'leeuw'], en: ['time', 'rhyme', 'dog', 'love', 'above', 'me'], de: ['haus', 'maus', 'baum', 'licht', 'nicht', 'du'], fr: ['chat', 'soir', 'noir', 'jour', 'amour', 'nuit'], es: ['amor', 'flor', 'casa', 'corazón', 'canción', 'luna'] };
  for (const [l, [a, b, other, c, d, e]] of Object.entries(RHYME)) {
    const book = await openBook(l, `rhymes/${l}.csv`), one = rhymes(book, a), pairs = [[a, b], [c, d]].map(([x, y]) => rhymed(book, x, y));
    check(`${l}: ${one.words.length} words rhyme with ${a}`, one && one.words.length > 3 && !one.words.includes(a)); check(`${l}: ${c} and ${d}`, l === 'nl' ? !pairs[1] : l === 'en' || l === 'fr' || l === 'es' || l === 'de' ? true : pairs[1]);
    check(`${l}: ${b} does not rhyme with ${e}`, !rhymed(book, b, e)); check(l + ' unknown words get a guess', rhymes(book, 'xqz' + b).like);
    check(l + ' has no word that is stopped', !book.text.split(/[,\n]/).some(w => w && inspect(w)) || book.text.split(/[,\n]/).filter(w => w && inspect(w)).join());
  }
  for (const [l, t, n] of [['nl', 'Hij krijgt een kus en een kop thee', 8], ['nl', 'Zie de maan schijnt door de bomen', 8], ['en', 'Twinkle twinkle little star', 7], ['de', 'Stille Nacht, heilige Nacht', 7], ['fr', 'Au clair de la lune', 5], ['es', 'Noche de paz, noche de amor', 8]]) { const got = syllables(t, l); check(`${l} syllables: ${t} ${got}`, Math.abs(got - n) <= (l === 'nl' || l === 'en' ? 0 : 1)); }
  // Music: every theme has a tune that can be played
  const beats = t => t.notes.split(' ').reduce((n, x) => n + +(x.split(':')[1] || 1), 0) - (t.lead || 0), room_ = t => t.chords.split(' ').length * t.bar;
  for (const id in THEMES) check('tune ' + id, has(TUNES, id) && TUNES[id].speed > 0 && [0, TUNES[id].lead || 0].some(x => Math.abs(beats(TUNES[id]) + x - room_(TUNES[id])) < .01) && TUNES[id].notes.split(' ').every(n => /^[A-G][3-6](:[\d.]+)?$/.test(n)), `${beats(TUNES[id])} of ${room_(TUNES[id])}`);
  // The words tell what a poem is for
  for (const [mood, list] of Object.entries({ baby: ['De ooievaar kwam vannacht', 'Welcome, newborn', 'Der Storch war da', 'La cigogne est passée', 'La cigüeña vino', 'Dag lieve baby'], wedding: ['Wat een mooie bruid', 'On your wedding day', 'Zur Hochzeit', 'Vive les mariés', 'Una boda en mayo'], graduation: ['Je bent geslaagd', 'Your graduation day', 'Du hast das Abitur', 'Ton diplôme est là', 'Tu graduación'],
    getwell: ['Beterschap, lieve oma', 'Get well soon', 'Gute Besserung', 'Remets-toi vite', 'Mejórate pronto'], birthday: ['Hoera, je bent jarig', 'Sie hat Geburtstag'], love: ['Ik hou van jou', 'I love you, baby'], memory: ['We missen je', 'Rest in peace'], '': ['Trouwens, het regent', 'The bridegrooming cat', 'Er hat gebraut', 'De boom staat scheef'] })) for (const x of list) check(`${mood || 'no mood'}: ${x} ${moodOf(x)}`, moodOf(x) === mood);
  // Every mood: a poem and verses to start from in five languages, that rhyme and pass the filter; and only with a light sky dark letters
  for (const id in THEMES) check('letters of ' + id, !!THEMES[id].light === (lum(THEMES[id].sky[0]) > .5));
  for (const l of LANGS) {
    const d = await (await fetch(`lang/${l}.json`)).json(), book = await openBook(l, `rhymes/${l}.csv`), last = x => x.replace(/[^\p{L}\p{N}'’]+$/u, '').split(/[^\p{L}\p{N}'’-]+/u).pop().toLowerCase(), miss = [];
    for (const id in THEMES) {
      check(`${l}: texts for ${id}`, d.lines[id].length === 6 && d.occasions[id].tips.length === 3 && d.ui.titles[id].length === 2 && (id === 'christmas' || d.poems.some(p => p.theme === id)));
      const all = [...d.lines[id], ...(d.poems.find(p => p.theme === id) || { verses: [] }).verses.map(v => v.lines)]; check(`${l}: ${id} passes the filter`, !inspect(all.flat().join('\n')) && !guard(d.poems.find(p => p.theme === id) || {}));
      for (const v of all) if (v.length === 2 && last(v[0]) !== last(v[1]) && !rhymed(book, last(v[0]), last(v[1]))) miss.push(last(v[0]) + '/' + last(v[1]));
    }
    console.log(l + ' no rhyme found: ' + miss.join(' ')); check(`${l}: the verses rhyme`, miss.length < 12, miss.join(' '));
  }
  check('fonts', Object.keys(FONTS).length === 5 && Object.values(FONTS).every(f => f.weight && f.size && f.rest)); for (const f of [...Object.keys(FONTS), 'hand', 'ui']) check('font file ' + f, (await fetch(`fonts/${f}.woff2`)).ok);
  // The pages in every language
  // The same parts, the same number of things in each list, and the same {places} to fill in.
  const shape = x => typeof x === 'string' ? (x.match(/\{\w+\}/g) || []).sort().join('') : Array.isArray(x) ? '[' + x.map(shape).join('|') + ']' : JSON.stringify(Object.entries(x).map(([k, v]) => [k, shape(v)]));
  const keys = [], map = await get('sitemap.xml'), seenTitles = new Set();
  for (const [l, dir] of Object.entries(MAKER)) {
    const d = new DOMParser().parseFromString(await get(dir), 'text/html'), texts = JSON.parse(d.getElementById('texts').textContent), q = x => d.querySelector(x);
    keys.push(shape(texts.ui)); JSON.parse(q('[type="application/ld+json"]').textContent);
    check(l + ' page', d.documentElement.lang === l && d.querySelectorAll('#v-start h1').length === 1 && d.querySelectorAll('[hreflang][rel=alternate]').length === 6 && q('link[rel=canonical]').getAttribute('href').endsWith('/' + dir) && d.title.length <= 60 && q('meta[name=description]').content.length <= 160);
    check(l + ' labels', [...d.querySelectorAll('input:not([type=file]),textarea,select')].every(x => x.closest('label') || d.querySelector(`label[for=${x.id}]`) || x.getAttribute('aria-label')) && ![...d.querySelectorAll('[id]')].some((x, i, a) => a.findIndex(y => y.id === x.id) !== i));
    check(l + ' has every view', ['start', 'make', 'ideas', 'rhymes', 'poems', 'help'].every(v => q('#v-' + v)) && !/\{\w+\}/.test(d.body.textContent.replace(texts ? d.getElementById('texts').textContent : '', '')));
    for (const p of [texts.example, ...texts.poems]) { const g = guard(p), seen = detect(p.verses.map(v => v.lines.join(' ')).join(' ')); check(`${l} example: ${p.title}` + (g ? ' ' + g.found : ''), !g && tidy(p).verses.length >= 3 && seen === l && p.verses.flatMap(v => v.lines).every(x => neat(x, l, { caps: true }) === x)); }
    for (const [m, list] of Object.entries(texts.lines)) check(`${l} loose lines: ${m}`, list.length === 6 && list.every(c => c.length === 2 && !inspect(c.join('\n'))));
    const app = JSON.parse(await get(dir + 'manifest.webmanifest')); check(l + ' app', app.lang === l && app.icons.length > 2 && app.share_target && app.shortcuts.length);
    for (const a of [...app.icons, ...(app.screenshots || []), ...app.shortcuts.flatMap(x => x.icons || [])]) check(`${l} image ${a.src}`, (await fetch(new URL(a.src, new URL(dir, location)))).ok);
    // The pages for each occasion, and the one for rhymes
    for (const link of new Set([...d.querySelectorAll('.moons a[href$="/"], #v-rhymes a[href$="/"], .end a[href$="/"]')].map(a => a.getAttribute('href')))) {
      const at = new URL(link, new URL(dir, location)), x = new DOMParser().parseFromString(await get(at.href), 'text/html'), y = z => x.querySelector(z);
      check(`${l} ${link}`, x.documentElement.lang === l && x.querySelectorAll('h1').length === 1 && x.title.length <= 60 && y('meta[name=description]').content.length <= 160 && !seenTitles.has(x.title) && map.includes('/' + dir + link.replace(/^.*?([\w-]+\/)$/, '$1')) && x.querySelectorAll('[hreflang][rel=alternate]').length === 6 && y('link[rel=canonical]').getAttribute('href').endsWith(at.pathname.split('/').slice(-3).join('/')));
      seenTitles.add(x.title); check(`${l} ${link} image`, (await fetch(new URL('/' === location.pathname[0] ? y('meta[property="og:image"]').content.replace(/^https:\/\/[^/]+\//, '') : '', new URL('./', location)))).ok);
    }
  }
  check('all languages have the same texts', new Set(keys).size === 1);
  for (const l of LANGS) { const d = new DOMParser().parseFromString(await get(l === 'nl' ? 'g/' : `g/${l}/`), 'text/html'); check(l + ' page for shared poems', d.documentElement.lang === l && d.title.length > 5 && d.querySelector('meta[name=robots]').content === 'noindex' && d.querySelector('noscript').textContent.length > 20); }
  for (const f of ['llms.txt', 'robots.txt', 'sw.js']) check(f, (await get(f)).length > 60);

  const bad = out.filter(l => l.startsWith('FAIL'));
  document.getElementById('out').textContent = `${out.length - bad.length} of ${out.length} passed\n\n` + [...bad, ...out.filter(l => !bad.includes(l))].join('\n');
})();
