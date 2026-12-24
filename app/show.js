// Shows one poem: from the link itself (g/#...), from a file in poems/ (g/?p=name), or live from the maker.
let stop;
const place = document.body;

function show(raw, credit, still) {
  const p = tidy(raw), at = scrollY;
  if (stop) stop();
  document.documentElement.lang = p.lang;
  document.documentElement.className = still ? 'preview' : parent !== window ? 'preview js' : 'js';
  document.title = heading(p);
  document.getElementById('look').textContent = faces(fontsOf(p), f => `../fonts/${f}.woff2`) + style(p);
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
  stop = null; document.title = 'Een gedicht'; place.className = ''; document.getElementById('look').textContent = plainLook;
  place.innerHTML = `<main><p>${why}</p><p><a href="../maak/">Maak zelf een gedicht / Make your own</a></p></main>`;
}

async function open() {
  const file = new URLSearchParams(location.search).get('p');
  try {
    if (file !== null) {
      if (!/^[a-z0-9-]{1,60}$/.test(file)) throw new Error('bad name');
      const answer = await fetch('../poems/' + file + '.json');
      if (!answer.ok) throw new Error('no such poem');
      const poem = tidy(await answer.json());
      show(poem, { href: '../' + MAKER[poem.lang] });
    } else {
      const code = location.hash.slice(1), poem = await fromLink(code);
      if (blockedLink(code) || guard(poem)) return refuse('Dit gedicht laten we niet zien, omdat er iets in staat dat hier niet mag. Vertrouw je de afzender niet? Vul dan nergens gegevens in.<br>We don’t show this poem, because it has something in it that is not allowed here.');
      show(poem, { href: '../' + MAKER[poem.lang] + (poem.name ? '#to=' + encodeURIComponent(poem.name) : ''), visitor: true });
    }
  } catch {
    refuse('Dit gedicht is niet te openen. Misschien is de link niet helemaal meegekomen.<br>This poem won’t open. The link may have been cut off.');
  }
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
