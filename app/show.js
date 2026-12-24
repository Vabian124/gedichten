// Shows one poem: from the link itself (g/#...), from a file in poems/ (g/?p=name), or live from the maker.
let stop;
const place = document.body, up = document.documentElement.dataset.up || '../';
// What to say when there is no poem to show, in the language of the reader.
const SORRY = {
  nl: ['Dit gedicht is niet te openen. Misschien is de link niet helemaal meegekomen. Vraag of iemand hem nog een keer stuurt.', 'Dit gedicht laten we niet zien, omdat er iets in staat dat hier niet mag. Vertrouw je de afzender niet? Vul dan nergens gegevens in.', 'Hier hoort een gedicht te staan, maar de link is leeg.'],
  en: ['This poem won’t open. Part of the link may be missing. Ask the sender to send it again.', 'We don’t show this poem, because it has something in it that is not allowed here. Don’t trust the sender? Then don’t fill in anything.', 'There should be a poem here, but the link is empty.'],
  de: ['Dieses Gedicht lässt sich nicht öffnen. Vielleicht fehlt ein Teil des Links. Bitte darum, ihn noch einmal zu schicken.', 'Wir zeigen dieses Gedicht nicht, weil etwas darin steht, das hier nicht erlaubt ist. Du traust dem Absender nicht? Dann gib nirgends Daten ein.', 'Hier sollte ein Gedicht stehen, aber der Link ist leer.'],
  fr: ['Ce poème ne s’ouvre pas. Il manque peut-être un bout du lien. Demande qu’on te le renvoie.', 'Nous ne montrons pas ce poème, car il contient quelque chose qui n’est pas permis ici. Tu ne fais pas confiance à la personne qui l’envoie ? Alors ne donne aucune information.', 'Il devrait y avoir un poème ici, mais le lien est vide.'],
  es: ['Este poema no se abre. Quizá falta una parte del enlace. Pide que te lo envíen otra vez.', 'No mostramos este poema porque contiene algo que aquí no está permitido. ¿No te fías de quien lo envía? Entonces no des ningún dato.', 'Aquí debería haber un poema, pero el enlace está vacío.']
};
const reader = () => { const own = document.documentElement.dataset.lang, all = own ? [own] : (navigator.languages || [navigator.language || 'nl']).map(l => l.slice(0, 2)); return all.find(l => SORRY[l]) || 'en'; };

function show(raw, credit, still) {
  const p = tidy(raw), at = scrollY;
  if (stop) stop();
  document.documentElement.lang = p.lang;
  document.documentElement.className = still ? 'preview' : parent !== window ? 'preview js' : 'js';
  document.title = heading(p);
  document.getElementById('look').textContent = faces(fontsOf(p), f => `${up}fonts/${f}.woff2`) + style(p);
  place.className = classes(p);
  place.innerHTML = body(p, credit);
  stop = start(still, ring);
  // The arrow may not change the part after the #, because that is the poem.
  const more = place.querySelector('.more');
  if (more) more.addEventListener('click', e => { e.preventDefault(); document.getElementById('poem').scrollIntoView(); });
  if (still) scrollTo({ top: at, behavior: 'instant' });
}

const plainLook = document.getElementById('look').textContent;
function refuse(why) {
  if (stop) stop();
  const l = reader();
  stop = null; document.documentElement.lang = l; document.documentElement.className = ''; document.title = WORDS[l].title; place.className = ''; document.getElementById('look').textContent = plainLook;
  place.innerHTML = `<main><p>${SORRY[l][why]}</p><p><a href="${up + MAKER[l]}">${WORDS[l].make}</a></p></main>`;
}

async function open() {
  const file = new URLSearchParams(location.search).get('p');
  try {
    if (file !== null) {
      if (!/^[a-z0-9-]{1,60}$/.test(file)) throw new Error('bad name');
      const answer = await fetch(up + 'poems/' + file + '.json');
      if (!answer.ok) throw new Error('no such poem');
      const poem = tidy(await answer.json());
      return show(poem, { href: up + MAKER[poem.lang] });
    }
    const codes = codesIn(location.hash.slice(1)); let poem, code;
    if (!codes.length) return refuse(2);
    for (code of codes) { poem = await fromLink(code).catch(() => null); if (poem) break; }
    if (!poem) return refuse(0);
    if (blockedLink(code) || guard(poem)) return refuse(1);
    show(poem, { href: up + MAKER[poem.lang] + (poem.name ? '#to=' + encodeURIComponent(poem.name) : ''), visitor: true });
  } catch { refuse(0); }
}

if (parent !== window && new URLSearchParams(location.search).has('preview')) {
  addEventListener('message', e => {
    if (e.origin !== location.origin || !e.data) return;
    if (e.data.poem) show(e.data.poem, null, !e.data.unwrap);
    if (Number.isInteger(e.data.go)) {
      const spot = e.data.go < 0 ? place.querySelector('.start') : place.querySelectorAll('.verse')[e.data.go];
      // Not scrollIntoView: that would move the maker around this page as well.
      if (spot) scrollTo(0, spot.getBoundingClientRect().top + scrollY);
    }
  });
  parent.postMessage('ready', location.origin === 'null' ? '*' : location.origin);
} else {
  open();
  addEventListener('hashchange', open);
}
