// Open test.html on a web server to run these.
const FINE = ['Rust zacht lieve opa, de dood kwam veel te snel', 'Schiet eens op, het pakje moet nog ingepakt', 'Je bent doodmoe van het moorden in dat computerspel', 'Een moordwijf ben jij, kus xxx', 'Mama vermoordt me als ik te laat ben',
  'Oma werd ziek, de kanker won, wij missen haar', 'Een bommetje in het zwembad', 'Het vuurwerk was de bom', 'Isis en Mohammed vieren samen feest', 'Moskee, kerk en synagoge onder dezelfde ster', 'Van Essex naar Sussex met de trein', 'Een nieuwe fiets van 250 euro',
  'Geboren op 24-12-2026 om 18:30', 'Feest op 06-12-2026 20 uur', '1234567890123 pepernoten', 'Papa kreeg een Tikkie van de Sint', 'Je bent je wachtwoord weer vergeten', 'De pijp van Sint brandt', 'Je bent klaar.Nu de rest', 'Koken kost kut veel tijd', 'Een sekse is geen beroep', 'My heart skips, you kill me with your jokes',
  'I could die laughing', 'Shoot for the stars', 'Hij at de hele taart op en ging dood van het lachen', 'Een cadeaukaart van de boekwinkel', 'a b c d e f g', 'Ik ga je missen', 'We gaan je verwennen', 'Je bent sexy als je lacht'];
const BAD = { link: ['Kijk op www.voorbeeld.nl', 'klik https://x.y', 'win bij gratis-prijs.xyz', 'mail naar jan@voorbeeld.nl', 'ga naar bit.ly/abc'], pay: ['Mijn kaart is 4111 1111 1111 1111', '5555-5555-5555-4444', 'Maak over naar NL91 ABNA 0417 1643 00', 'gb82west12345698765432', '0x52908400098527886E0F7030069857D2E4169EE7'],
  phone: ['Bel 06-12345678', 'app +31 6 12 34 56 78'], scam: ['Stuur mij snel je pincode', 'Vul hier even je wachtwoord in', 'Please confirm your credit card', 'Je rekening is geblokkeerd', 'Investeer in bitcoin'], threat: ['Ik ga je vermoorden', 'ik maak je dood', 'I will kill you', "I'm gonna shoot them", 'kill yourself', 'Ik\nvermoord\njou'],
  terror: ['Sieg Heil', 'Join ISIS', 'pleeg een aanslag', 'Dood aan alle buren', 'heil h1tler'], adult: ['gratis porno', 'p.o.r.n.o', 'p0rn', 'pоrno', 'poooorno', 'kinderporno', 'wil je neuken', 'stuur nudes', 'p\u200borno'] };
const poem = t => ({ verses: [{ lines: t.split('\n') }] });
(async () => {
  const out = [], check = (name, good) => out.push((good ? 'ok    ' : 'FAIL  ') + name);
  FINE.forEach(t => { const g = guard(poem(t)); check('fine: ' + t + (g ? ' -> ' + g.kind + ' ' + g.found : ''), !g); });
  Object.entries(BAD).forEach(([kind, list]) => list.forEach(t => { const g = guard(poem(t)); check(`${kind}: ${t.replace(/\n/g, ' / ')}` + (g ? '' : ' -> nothing found'), g && g.kind === kind); }));
  check('bad title', guard({ title: 'porno', verses: [{ lines: ['x'] }] })); check('bad name', guard({ name: 'www.x.nl', verses: [{ lines: ['x'] }] }));
  check('split over verses', guard({ verses: [{ lines: ['Ik ga je'] }, { lines: ['vermoorden'] }] }));
  check('no text as a drawing', tidy({ verses: [{ lines: ['x'], drawing: 'www.x.nl' }] }).verses[0].drawing !== 'www.x.nl');
  for (const e of ['🎸', '👨‍👩‍👧', '🇳🇱', '❤️', '👍🏽']) check('emoji ' + e, tidy({ verses: [{ lines: ['x'], drawing: e }] }).verses[0].drawing === e);
  for (const f of ['kerstman', 'santa', 'birthday']) {
    const p = tidy(await (await fetch(`poems/${f}.json`)).json());
    check(f + ' is fine', !guard(p)); check(f + ' survives a link', JSON.stringify(await fromLink(await toLink(p))) === JSON.stringify(p));
  }
  for (const code of ['', 'abc', '%00', 'A'.repeat(30000)]) { let no = false; try { await fromLink(code); } catch { no = true; } check('refuses link ' + code.slice(0, 5), no); }
  const page1 = new DOMParser().parseFromString(page({ title: '<img src=x onerror=alert(1)>', theme: '__proto__', verses: [{ lines: ['</p><script>1</script>'] }], closing: '<b>', name: '"><i>' }), 'text/html');
  check('HTML stays text', !page1.querySelector('img,b,i') && page1.scripts.length === 2);
  check('QR sizes', qr('A').length === 21 && qr('x'.repeat(500)).length === 77);
  const bad = out.filter(l => l.startsWith('FAIL'));
  document.getElementById('out').textContent = `${out.length - bad.length} of ${out.length} passed\n\n` + [...bad, ...out.filter(l => !bad.includes(l))].join('\n');
})();
