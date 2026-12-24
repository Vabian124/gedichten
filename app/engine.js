// Turns a poem (the format is in README.md) into a page. The maker, the shared links and the downloaded pages all use this one file.
const FACE = {
  santa: '<path d="M74 150C78 82 124 34 178 34c42 0 66 24 74 62-26-14-40-8-44 10l34 44z" fill="#d93a2b"/><path d="M208 106c4-18 18-24 44-10-10-30-34-44-60-46 14 14 20 32 16 56z" fill="#a82318"/><g class="pom"><circle cx="254" cy="108" r="21" fill="#fff4dc"/><circle cx="248" cy="102" r="8" fill="#fff"/></g><ellipse cx="160" cy="194" rx="80" ry="62" fill="#f4bd93"/><circle cx="106" cy="206" r="15" fill="#ea8d70" opacity=".6"/><circle cx="214" cy="206" r="15" fill="#ea8d70" opacity=".6"/><g class="beard"><path d="M80 182c-18 16-26 40-16 58-10 20 2 44 24 48 6 20 30 30 48 20 14 14 34 14 48 0 18 10 42 0 48-20 22-4 34-28 24-48 10-18 2-42-16-58-6 26-34 38-80 38s-74-12-80-38z" fill="#fff4dc"/><path d="M104 258c4 16 14 24 26 26M160 262v30M216 258c-4 16-14 24-26 26" fill="none" stroke="#e6d3ad" stroke-width="5" stroke-linecap="round"/></g><path d="M142 236q18 15 36 0" fill="#8f1d14"/><path d="M160 222c-10-16-40-18-58 6 20 14 48 12 58 0 10 12 38 14 58 0-18-24-48-22-58-6z" fill="#fff"/><circle cx="160" cy="208" r="14" fill="#e58264"/><circle cx="155" cy="203" r="4" fill="#fff" opacity=".6"/><circle class="eye" cx="130" cy="188" r="7" fill="#26170f"/><circle class="eye" cx="190" cy="188" r="7" fill="#26170f"/><rect x="62" y="138" width="196" height="38" rx="19" fill="#fff4dc"/>',
  sint: '<path d="M92 150c-14 40-10 96 12 128h112c22-32 26-88 12-128z" fill="#fff"/><path d="M96 142C78 96 118 48 160 8c42 40 82 88 64 134z" fill="#d93a2b"/><path d="M160 8c42 40 82 88 64 134h-30c10-44-6-94-34-134z" fill="#a82318"/><path d="M160 46v78M134 80h52" stroke="#f6bd4f" stroke-width="13" stroke-linecap="round"/><ellipse cx="160" cy="194" rx="62" ry="52" fill="#f4bd93"/><circle cx="116" cy="206" r="13" fill="#ea8d70" opacity=".6"/><circle cx="204" cy="206" r="13" fill="#ea8d70" opacity=".6"/><g class="beard"><path d="M96 200c-10 60 12 106 64 128 52-22 74-68 64-128-10 22-34 28-64 28s-54-6-64-28z" fill="#fff"/><path d="M128 256q4 30 20 46M192 256q-4 30-20 46M160 262v44" fill="none" stroke="#dfe3e6" stroke-width="5" stroke-linecap="round"/></g><path d="M144 236q16 13 32 0" fill="#8f1d14"/><path d="M160 222c-10-14-34-14-48 6 18 10 40 10 48 0 8 10 30 10 48 0-14-20-38-20-48-6z" fill="#fff"/><circle cx="160" cy="208" r="11" fill="#e58264"/><circle class="eye" cx="134" cy="188" r="7" fill="#26170f"/><circle class="eye" cx="186" cy="188" r="7" fill="#26170f"/><path d="M120 172q12-9 24-2M200 172q-12-9-24-2" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><rect x="84" y="132" width="152" height="26" rx="8" fill="#f6bd4f"/><g fill="#fff4dc"><circle cx="112" cy="145" r="5"/><circle cx="208" cy="145" r="5"/></g><circle cx="160" cy="145" r="7" fill="#d93a2b"/>',
  cake: '<ellipse cx="160" cy="292" rx="118" ry="16" fill="#fff"/><g class="glow" fill="#ff9d2e"><path d="M112 74c-16-18-2-30 0-46 12 16 18 30 0 46zM160 60c-16-18-2-30 0-46 12 16 18 30 0 46zM208 74c-16-18-2-30 0-46 12 16 18 30 0 46z"/></g><path d="M112 82v60M160 68v74M208 82v60" stroke="#3aa99b" stroke-width="13" stroke-linecap="round"/><rect x="64" y="136" width="192" height="154" rx="20" fill="#ef7f9b"/><path d="M64 160c0-16 10-24 24-24h144c14 0 24 8 24 24v14c0 24-28 24-30 0-2 30-34 30-36 0-2 20-28 20-30 0-2 30-34 30-36 0-2 20-28 20-30 0 0 18-30 18-30 0z" fill="#fff"/><circle class="eye" cx="128" cy="222" r="9" fill="#26170f"/><circle class="eye" cx="192" cy="222" r="9" fill="#26170f"/><circle cx="104" cy="240" r="12" fill="#d5476c" opacity=".6"/><circle cx="216" cy="240" r="12" fill="#d5476c" opacity=".6"/><path d="M138 240q22 28 44 0z" fill="#8f1d3a"/>',
  heart: '<path class="beat" d="M160 284C46 202 28 146 38 104 54 44 128 38 160 98c32-60 106-54 122 6 10 42-8 98-122 180z" fill="#d8314a"/><path d="M72 114c4-24 20-36 40-36" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".55"/><circle class="eye" cx="126" cy="150" r="9" fill="#2a0a1c"/><circle class="eye" cx="194" cy="150" r="9" fill="#2a0a1c"/><circle cx="100" cy="172" r="14" fill="#ff8c9c" opacity=".6"/><circle cx="220" cy="172" r="14" fill="#ff8c9c" opacity=".6"/><path d="M138 172q22 26 44 0" fill="none" stroke="#2a0a1c" stroke-width="8" stroke-linecap="round"/>',
  moon: '<g fill="#c9d2ea" opacity=".55"><circle cx="252" cy="236" r="18"/><circle cx="62" cy="206" r="12"/><circle cx="226" cy="280" r="10"/></g><path d="M52 116C70 40 150 4 226 30c44 16 66 50 72 92-18-22-38-28-56-26l18 26z" fill="#4766b8"/><path d="M240 96c18-4 40 4 58 26-4-28-14-52-34-72 0 20-6 34-24 46z" fill="#33498c"/><g class="pom"><circle cx="292" cy="134" r="19" fill="#fff"/></g><rect x="38" y="102" width="232" height="34" rx="17" fill="#fff"/><path d="M96 184q18 16 36 0M188 184q18 16 36 0" fill="none" stroke="#25315c" stroke-width="8" stroke-linecap="round"/><circle cx="94" cy="214" r="16" fill="#f0a6b4" opacity=".6"/><circle cx="226" cy="214" r="16" fill="#f0a6b4" opacity=".6"/><path d="M144 224q16 14 32 0" fill="none" stroke="#25315c" stroke-width="8" stroke-linecap="round"/>',
  flower: '<g fill="#fff"><ellipse cx="160" cy="76" rx="38" ry="56"/><ellipse cx="160" cy="254" rx="38" ry="56"/><ellipse cx="71" cy="165" rx="56" ry="38"/><ellipse cx="249" cy="165" rx="56" ry="38"/></g><g fill="#fbd3dd"><ellipse cx="160" cy="76" rx="38" ry="56" transform="rotate(45 160 165)"/><ellipse cx="160" cy="76" rx="38" ry="56" transform="rotate(135 160 165)"/><ellipse cx="160" cy="76" rx="38" ry="56" transform="rotate(225 160 165)"/><ellipse cx="160" cy="76" rx="38" ry="56" transform="rotate(315 160 165)"/></g><circle cx="160" cy="165" r="68" fill="#f3a93c"/><circle class="eye" cx="136" cy="154" r="8" fill="#26170f"/><circle class="eye" cx="184" cy="154" r="8" fill="#26170f"/><circle cx="116" cy="176" r="12" fill="#e2653f" opacity=".55"/><circle cx="204" cy="176" r="12" fill="#e2653f" opacity=".55"/><path d="M138 178q22 24 44 0z" fill="#7d2a16"/>'
};

const pine = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M-40 0L0-96 40 0zM-32-36L0-120 32-36z"/></g>`;
const round = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0v-70" stroke="#5c3a26" stroke-width="12"/><circle cy="-96" r="44" fill="${c}"/></g>`;
const cottage = (wall, roof, door) => `<path d="M548 236h110v90H548z" fill="${wall}"/><path d="M632 190v-34h18v50z" fill="${wall}"/><path d="M530 242l73-64 73 64z" fill="${roof}"/><g class="glow" fill="#f6bd4f"><rect x="562" y="256" width="26" height="26" rx="3"/><rect x="618" y="256" width="26" height="26" rx="3"/></g><path d="M592 326v-36a11 11 0 0122 0v36z" fill="${door}"/>`;

// sky: top to bottom. moon: the disc behind the face. fall: what comes down. land: the last screen.
const THEMES = {
  christmas: { nl: 'Kerst', en: 'Christmas', icon: '🎅', face: 'santa', ink: '#fff4dc', accent: '#f6bd4f',
    sky: ['#081522', '#0c2738', '#123d49', '#1a544f', '#1b5a50'], moon: ['#ffeec2', '#f7cf7d', '#e9ae52'], fall: 'snow', stars: true,
    hills: ['#8fb6b8', '#dbe9e4', '#ffffff'], draw: ['tree', 'present', 'snowman', 'star', 'house'],
    land: pine(370, 268, 1, '#0e3a38') + pine(846, 262, 1.1, '#0e3a38') + pine(750, 276, .75, '#0e3a38'), front: cottage('#7b3a24', '#fff', '#d93a2b') },
  sinterklaas: { nl: 'Sinterklaas', en: 'Saint Nicholas', icon: '🎁', face: 'sint', ink: '#fff4dc', accent: '#ffc65c',
    sky: ['#14122e', '#2c1c47', '#57264f', '#7a2f48', '#8a3a2c'], moon: ['#fff0c4', '#fbd27e', '#eca94c'], fall: 'cookies', stars: true,
    hills: ['#3f7fa6', '#2b5f84', '#1b4463'], draw: ['present', 'boat', 'clog', 'house', 'book'],
    land: '', front: '<g transform="translate(440 86)"><g class="sail"><g fill="#fff4dc" opacity=".6"><circle cx="196" cy="42" r="15"/><circle cx="224" cy="22" r="20"/><circle cx="262" cy="8" r="25"/></g><rect x="172" y="62" width="40" height="70" fill="#d93a2b"/><rect x="172" y="74" width="40" height="14" fill="#fff4dc"/><rect x="84" y="112" width="156" height="66" rx="6" fill="#fff4dc"/><g class="glow" fill="#f6bd4f"><circle cx="114" cy="146" r="13"/><circle cx="160" cy="146" r="13"/><circle cx="206" cy="146" r="13"/></g><path d="M20 172h280c-6 50-26 88-54 96H82c-34-8-56-46-62-96z" fill="#a82318"/><path d="M20 172h280l-3 20H23z" fill="#f6bd4f"/></g></g>' },
  birthday: { nl: 'Verjaardag', en: 'Birthday', icon: '🎂', face: 'cake', ink: '#fff6e6', accent: '#ffd75e',
    sky: ['#1b1147', '#34196b', '#5c2280', '#7c2a7c', '#892c69'], moon: ['#fff1d0', '#ffd9a0', '#ffbe85'], fall: 'confetti', stars: false,
    hills: ['#4fa89d', '#37877f', '#1d5a55'], draw: ['cake', 'balloons', 'present', 'heart', 'cup'],
    land: '<g fill="none" stroke="#fff6e6" stroke-width="3" opacity=".8"><path d="M330 262q-8-50 0-84M880 262q8-60 0-100M910 262q-4-40 6-60"/></g><ellipse cx="330" cy="146" rx="30" ry="37" fill="#ff7d9c"/><ellipse cx="880" cy="128" rx="32" ry="40" fill="#ffd75e"/><ellipse cx="920" cy="172" rx="26" ry="32" fill="#7fd0c4"/>', front: cottage('#fff0d8', '#d5476c', '#4766b8') },
  love: { nl: 'Liefde', en: 'Love', icon: '❤️', face: 'heart', ink: '#fff0ea', accent: '#ffc4b3',
    sky: ['#2a0a1c', '#4a1029', '#6d1a36', '#832740', '#8a2b45'], moon: ['#ffe9de', '#ffcdbd', '#f7ab9c'], fall: 'hearts', stars: true,
    hills: ['#b9596a', '#8c3a50', '#5e2138'], draw: ['heart', 'flowers', 'star', 'cup', 'house'],
    land: round(350, 268, 1, '#e58a93') + round(410, 262, .7, '#f3a9ab') + round(850, 268, 1.1, '#e58a93'), front: cottage('#ffe2d6', '#5e2138', '#d8314a') },
  night: { nl: 'Sterrennacht', en: 'Starry night', icon: '🌙', face: 'moon', ink: '#f1f4ff', accent: '#a9c8ff',
    sky: ['#05060f', '#0b1230', '#14214b', '#1f3163', '#2a3f74'], moon: ['#ffffff', '#e6ebf8', '#c6d0ea'], fall: 'none', stars: true,
    hills: ['#1d2f5c', '#152449', '#0d1834'], draw: ['star', 'house', 'cup', 'book', 'heart'],
    land: pine(340, 264, 1.1, '#101d3f') + pine(420, 262, .7, '#101d3f') + pine(860, 262, 1, '#101d3f'), front: cottage('#33498c', '#0d1834', '#0d1834') },
  spring: { nl: 'Lente', en: 'Spring', icon: '🌷', face: 'flower', ink: '#17382c', accent: '#7a1832',
    sky: ['#bce5f9', '#c8eaf5', '#d5efec', '#e6f5dd', '#eff7cf'], moon: ['#fff3b0', '#ffe07a', '#ffd053'], fall: 'petals', stars: false,
    hills: ['#7dbb6c', '#9ccf86', '#b9e09f'], draw: ['flowers', 'bike', 'cup', 'heart', 'house'],
    land: round(350, 270, 1, '#f4a9bd') + round(420, 264, .7, '#f8c3cf') + round(860, 270, 1.1, '#f4a9bd'), front: cottage('#fffaf0', '#d95f43', '#3f7fa6') }
};

const WORDS = {
  nl: { read: 'Lees het gedicht', bite: 'Neem een hap van de burger', again: 'Op! Nog een burger', make: 'Maak zelf een gedicht', by: 'Geschreven door een bezoeker, niet door deze site.', title: 'Een gedicht' },
  en: { read: 'Read the poem', bite: 'Take a bite of the burger', again: 'All gone! Another burger', make: 'Make your own poem', by: 'Written by a visitor, not by this site.', title: 'A poem' }
};

const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

// The unused drawing with the longest matching word in the verse, as long words say most. Otherwise the next one that suits the theme.
function suggest(lines, theme, used) {
  const text = lines.join(' ').toLowerCase();
  const hits = Object.keys(DRAWINGS).map(n => {
    const found = [...text.matchAll(new RegExp('(?<!\\p{L})(?:' + DRAWINGS[n].words + ')(?!\\p{L})', 'gu'))].map(m => m[0].length);
    return [n, Math.max(0, ...found)];
  }).filter(h => h[1]).sort((a, b) => b[1] - a[1]).map(h => h[0]);
  return hits.find(n => !used.includes(n)) || THEMES[theme].draw.find(n => !used.includes(n)) || hits[0] || THEMES[theme].draw[used.length % THEMES[theme].draw.length];
}

// Makes a safe, complete poem from whatever comes in: a file, a link, or the form.
function tidy(raw) {
  const p = raw && typeof raw === 'object' ? raw : {};
  const text = (v, max) => typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b-\u001f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, max) : '';
  const theme = has(THEMES, p.theme) ? p.theme : 'christmas', used = [];
  const verses = (Array.isArray(p.verses) ? p.verses : []).slice(0, 60).map(v => {
    const lines = (Array.isArray(v && v.lines) ? v.lines : []).slice(0, 30).map(l => text(l, 300)).filter(Boolean);
    let drawing = v && typeof v.drawing === 'string' ? text(v.drawing, 16) : null;
    // Besides our own drawings only an emoji, so no text can hide here.
    if (drawing && !has(DRAWINGS, drawing) && (!/\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(drawing) || /[\p{L}\p{N}\p{P}<>]/u.test(drawing))) drawing = null;
    if (drawing === null) drawing = suggest(lines, theme, used);
    if (drawing) used.push(drawing);
    return { lines, drawing };
  }).filter(v => v.lines.length);
  return { title: text(p.title, 120), theme, lang: p.lang === 'en' ? 'en' : 'nl', verses, closing: text(p.closing, 400), name: text(p.name, 60) };
}

function picture(name, id) {
  if (!has(DRAWINGS, name)) return `<svg class="float" viewBox="0 0 320 300"><text x="160" y="215" text-anchor="middle" font-size="190">${esc(name)}</text></svg>`;
  const d = DRAWINGS[name];
  return `<svg${d.float ? ' class="float"' : ''} viewBox="${d.box}">${d.svg.replace(/\bID\b/g, 'mask' + id)}</svg>`;
}

const heading = p => p.title || (p.verses[0] ? p.verses[0].lines[0] : WORDS[p.lang].title);

function body(p, credit) {
  const t = THEMES[p.theme], w = WORDS[p.lang];
  const verses = p.verses.map((v, i) => {
    const half = Math.ceil(v.lines.length / 2), letters = v.lines.join('').length;
    const size = v.lines.length > 6 || letters > 260 ? ' small' : v.lines.length > 3 || letters > 130 ? ' medium' : '';
    const lines = v.lines.map((l, n) => `<span${v.lines.length > 1 && n >= half ? ` class="second${n === half ? ' gap' : ''}"` : ''}>${esc(l)}</span>`).join('');
    const art = !v.drawing ? '' : v.drawing === 'burger'
      ? `<button class="art burger" type="button" aria-label="${w.bite}" data-again="${w.again}">${picture('burger', i)}</button>`
      : `<div class="art" aria-hidden="true">${picture(v.drawing, i)}</div>`;
    return `<section class="verse${size}${art ? '' : ' bare'}${i % 2 ? ' flip' : ''}"${i ? '' : ' id="poem"'}>${art}<p>${lines}</p></section>`;
  }).join('\n');
  const closing = p.closing || p.name ? `<p>${esc(p.closing).replace(/\n/g, '<br>')}${p.name ? ` <span class="name">${esc(p.name)}</span>` : ''}</p>` : '';
  const link = credit ? `<div class="credit">${credit.visitor ? w.by + ' ' : ''}<a href="${esc(credit.href)}">${w.make}</a></div>` : '';
  return `<canvas id="air" aria-hidden="true" data-fall="${t.fall}" data-stars="${t.stars ? 1 : ''}"></canvas>
<main>
<header class="start"><div class="moon" aria-hidden="true"><svg viewBox="0 0 320 330">${FACE[t.face]}</svg></div>
<h1>${esc(heading(p))}</h1>
${verses ? `<a class="more" href="#poem" aria-label="${w.read}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v16M5 13l7 7 7-7"/></svg></a>` : ''}</header>
${verses}
<footer class="end">${closing}<div class="land" aria-hidden="true"><svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice"><path d="M0 250c180-90 330-70 520-10s420 50 680-60v240H0z" fill="${t.hills[0]}"/>${t.land}<path d="M0 330c240-90 470-70 660-30s360 30 540-30v150H0z" fill="${t.hills[1]}"/>${t.front}<path d="M0 380c300-60 620-64 1200-14v54H0z" fill="${t.hills[2]}"/></svg></div>${link}</footer>
</main>`;
}

function style(p) {
  const t = THEMES[p.theme], light = p.theme === 'christmas' || p.theme === 'spring';
  return `:root{--ink:${t.ink};--accent:${t.accent};--ground:${t.hills[2]};--serif:"Iowan Old Style","Palatino Linotype",Palatino,"Noto Serif",Georgia,serif}
*{box-sizing:border-box}
html{background:${t.sky[0]};color-scheme:${p.theme === 'spring' ? 'light' : 'dark'};scroll-behavior:smooth}
.preview{scrollbar-width:none}
body{margin:0;overflow-x:hidden;color:var(--ink);font-family:var(--serif);background:linear-gradient(${t.sky[0]},${t.sky[1]} 30%,${t.sky[2]} 62%,${t.sky[3]} 86%,${t.sky[4]})}
#air{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}
main{position:relative;z-index:1}
svg{display:block;width:100%;height:auto;overflow:visible}
.start{min-height:100vh;min-height:100svh;padding:1.5rem 1.25rem 5.5rem;position:relative;display:grid;place-items:center;align-content:center;text-align:center}
.moon{width:min(74vw,46vh,25rem);width:min(74vw,46svh,25rem);position:relative}
.moon::before{content:"";position:absolute;inset:-9%;border-radius:50%;background:radial-gradient(circle at 42% 38%,${t.moon[0]},${t.moon[1]} 58%,${t.moon[2]});box-shadow:0 0 60px 18px ${t.moon[1]}52,0 0 190px 80px ${t.moon[1]}29}
.moon svg{position:relative}
h1{margin:3.4rem 0 0;max-width:15em;font-weight:700;font-size:clamp(2.5rem,10.5vw,6rem);line-height:1;letter-spacing:-.025em;text-wrap:balance;overflow-wrap:anywhere}
.long h1{font-size:clamp(2rem,7.5vw,4rem)}
.more{position:absolute;bottom:calc(1.25rem + env(safe-area-inset-bottom));left:50%;margin-left:-1.5rem;width:3rem;height:3rem;display:grid;place-items:center;border-radius:50%;color:var(--accent)}
.more svg{width:1.6rem}
:focus-visible{outline:3px solid var(--accent);outline-offset:4px}
.verse{max-width:68rem;margin:0 auto;padding:3.5rem 1.5rem;min-height:86vh;min-height:86svh;display:grid;align-content:center;justify-items:center;gap:2.25rem}
.verse p{margin:0;max-width:17em;text-align:center;font-size:clamp(1.75rem,7.6vw,3.4rem);line-height:1.2;letter-spacing:-.012em;text-wrap:balance;overflow-wrap:anywhere}
/* Smaller letters need more contrast. */.small .second{color:inherit}.medium p{font-size:clamp(1.5rem,6vw,2.5rem);max-width:20em}.small p{font-size:clamp(1.2rem,4.8vw,1.75rem);max-width:26em;line-height:1.35}
.verse span{display:block}.second{color:var(--accent)}.gap{margin-top:.5em}
.art{width:min(76vw,42vh,24rem);width:min(76vw,42svh,24rem)}
button.art{padding:0;border:0;background:none;color:inherit;font:inherit;cursor:pointer;border-radius:2rem;-webkit-tap-highlight-color:transparent}
@media(min-width:820px){.verse{grid-template-columns:1fr 1.25fr;align-items:center;gap:5rem}.verse p{text-align:left}.flip{grid-template-columns:1.25fr 1fr}.flip .art{order:2}.bare{grid-template-columns:1fr}.bare p{text-align:center}}
.end{position:relative;padding:5rem 1.5rem 0;text-align:center}
.end p{margin:0 auto;max-width:22em;font-size:clamp(1.35rem,5.2vw,2rem);line-height:1.4;text-wrap:balance;overflow-wrap:anywhere}
.name{display:block;margin-top:.3em;color:var(--accent);font:700 clamp(2rem,11.5vw,6rem)/1.3 "Snell Roundhand","Segoe Script","Dancing Script",cursive;transform:rotate(-4deg)}
.long-name .name{font-size:clamp(1.6rem,7vw,3.6rem)}
.land{margin:1rem -1.5rem 0}.land svg{height:clamp(13rem,36vw,27rem);overflow:hidden}
.credit{position:relative;margin:-2px -1.5rem 0;padding:0 1.5rem calc(1.5rem + env(safe-area-inset-bottom));background:var(--ground);color:${light ? '#17382c' : t.ink};font-size:1.05rem}
.credit a{display:inline-block;padding:.6rem .2rem;color:inherit;font-weight:700;text-underline-offset:.2em}
.bite{opacity:0}.b1 .bite1,.b2 .bite1,.b2 .bite2,.b3 .bite1,.b3 .bite2,.b3 .bite3{opacity:1}
@media(prefers-reduced-motion:no-preference){
.beard{transform-origin:160px 200px;animation:sway 5s ease-in-out infinite}.pom{transform-origin:236px 88px;animation:sway 3.4s ease-in-out infinite}
.eye,.beat,.shake,.spark,.sail{transform-box:fill-box;transform-origin:center}
.eye{animation:blink 5.5s infinite}.beat{animation:beat 1.8s ease-in-out infinite}.sail{animation:sway 6s ease-in-out infinite}
.more svg{animation:dip 2.2s ease-in-out infinite}.bob{animation:dip 3s ease-in-out infinite}.float{animation:float 6s ease-in-out infinite}
.shake{animation:shake 3.2s infinite}.shake:nth-child(2){animation-delay:.5s}.shake:nth-child(3){animation-delay:1s}
.spark{animation:spark 3s ease-out infinite}.spark:nth-of-type(2){animation-delay:1s}.spark:nth-of-type(3){animation-delay:1.9s}
.glow{animation:glow 4s ease-in-out infinite}button.art{transition:transform .18s}button.art:active{transform:scale(.95) rotate(-2deg)}
.js .art,.js .verse span,.js .end p{opacity:0;transform:translateY(34px);transition:opacity .8s,transform .9s cubic-bezier(.2,.8,.2,1)}
.js .art{transform:translateY(40px) scale(.86) rotate(-5deg)}.js .second{transition-delay:.4s}
.js .in .art,.js .in span,.js .end.in p{opacity:1;transform:none}.js .end.in .name{transform:rotate(-4deg)}}
@keyframes sway{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2.5deg)}}
@keyframes dip{50%{transform:translateY(7px)}}
@keyframes float{50%{transform:translateY(-9px) rotate(1.2deg)}}
@keyframes blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}
@keyframes beat{0%,40%,100%{transform:scale(1)}15%{transform:scale(1.05)}}
@keyframes shake{0%,12%,100%{transform:none}3%,9%{transform:rotate(-3deg)}6%{transform:rotate(3deg)}}
@keyframes spark{0%{transform:scale(.1);opacity:0}15%{opacity:1}60%,100%{transform:scale(1.12);opacity:0}}
@keyframes glow{50%{opacity:.72}}`;
}

// Long titles and names get smaller letters.
const classes = p => [heading(p).length > 48 ? 'long' : '', p.name.length > 14 ? 'long-name' : ''].join(' ').trim();

// Runs inside the poem page. Gets copied into downloaded pages, so it may not use anything from outside itself.
function start(still) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, parts = document.querySelectorAll('.verse,.end');
  let alive = true;
  const look = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); look.unobserve(x.target); } }), { threshold: .2 });
  parts.forEach(x => still ? x.classList.add('in') : look.observe(x));

  document.querySelectorAll('.burger').forEach(b => {
    const label = b.getAttribute('aria-label'); let bites = 0;
    b.addEventListener('click', () => {
      bites = (bites + 1) % 4;
      b.classList.remove('b1', 'b2', 'b3');
      if (bites) b.classList.add('b' + bites);
      b.setAttribute('aria-label', bites === 3 ? b.dataset.again : label);
    });
  });

  const sheet = document.getElementById('air'), pen = sheet.getContext('2d'), fall = sheet.dataset.fall, R = Math.random;
  const colours = { snow: ['#ffffff'], cookies: ['#c98a4b', '#a8682f', '#dba263'], confetti: ['#ffd75e', '#ff7d9c', '#7fd0c4', '#8fb4ff', '#ffffff'], hearts: ['#ff8c9c', '#ffc4b3', '#e8566d'], petals: ['#f4a9bd', '#ffffff', '#f7c4d0'] }[fall] || [];
  const amount = !colours.length ? 0 : fall === 'snow' ? 110 : 46, small = innerWidth < 700;
  const stars = Array.from({ length: sheet.dataset.stars ? (amount ? 70 : 170) : 0 }, () => ({ x: R(), y: R(), r: .5 + R() * (amount ? 1.1 : 1.6), f: R() * 6.28 }));
  const flakes = Array.from({ length: small ? amount / 2 : amount }, () => { const z = R(); return { x: R(), y: R(), r: 1 + z * z * 3.4, f: R() * 6.28, c: colours[Math.floor(R() * colours.length)] }; });
  let w, h, last = 0;
  const fit = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight; sheet.width = w * d; sheet.height = h * d; pen.setTransform(d, 0, 0, d, 0, 0);
  };
  const dot = (x, y, r) => { pen.beginPath(); pen.arc(x, y, r, 0, 6.28); pen.fill(); };
  const draw = now => {
    if (!alive) return;
    const dt = Math.min(now - last, 50) / 1000; last = now;
    pen.clearRect(0, 0, w, h);
    const far = scrollY / Math.max(1, document.documentElement.scrollHeight - h);
    pen.fillStyle = '#fff4dc';
    for (const s of stars) { pen.globalAlpha = (.35 + .3 * Math.sin(now / 900 + s.f)) * (1 - far * (amount ? .8 : .4)); dot(s.x * w, s.y * h, s.r); }
    for (const v of flakes) {
      if (!calm) v.y += v.r * 17 * dt / h;
      if (v.y > 1.03) { v.y = -.03; v.x = R(); }
      const x = v.x * w + Math.sin(now / 1600 + v.f) * 14, y = v.y * h;
      pen.fillStyle = v.c; pen.globalAlpha = Math.min(.9, .35 + v.r / 8);
      if (fall === 'snow') { dot(x, y, v.r); continue; }
      pen.save(); pen.translate(x, y); pen.rotate(v.f + now / 1400 * (v.f > 3 ? 1 : -1));
      const s = 2.5 + v.r * 1.5;
      if (fall === 'confetti') pen.fillRect(-s / 2, -s, s, s * 2 * Math.abs(Math.cos(now / 500 + v.f)));
      else if (fall === 'petals') { pen.beginPath(); pen.ellipse(0, 0, s * .6, s * 1.2, 0, 0, 6.28); pen.fill(); }
      else if (fall === 'hearts') { pen.rotate(-v.f - now / 1400 * (v.f > 3 ? 1 : -1)); pen.beginPath(); pen.moveTo(0, s); pen.bezierCurveTo(-s * 2, -s * .4, -s * .7, -s * 1.6, 0, -s * .5); pen.bezierCurveTo(s * .7, -s * 1.6, s * 2, -s * .4, 0, s); pen.fill(); }
      else { pen.beginPath(); pen.ellipse(0, 0, s, s * .82, 0, 0, 6.28); pen.fill(); }
      pen.restore();
    }
    pen.globalAlpha = 1;
    if (!calm) requestAnimationFrame(draw);
  };
  const resized = () => { fit(); if (calm) draw(0); };
  fit(); addEventListener('resize', resized);
  if (calm) draw(0); else requestAnimationFrame(draw);
  return () => { alive = false; look.disconnect(); removeEventListener('resize', resized); };
}

// One complete page without any other files, ready to put online or send along.
function page(raw, credit) {
  const p = tidy(raw), title = esc(heading(p)), about = esc(p.verses[0] ? p.verses[0].lines.join(' ') : title), t = THEMES[p.theme];
  return `<!DOCTYPE html>
<html lang="${p.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${about}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${about}">
<meta name="theme-color" content="${t.sky[0]}">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>${t.icon}</text></svg>">
<style>
${style(p)}
</style>
<script>document.documentElement.classList.add('js')</script>
</head>
<body class="${classes(p)}">
${body(p, credit)}
<script>
(${start})();
</script>
</body>
</html>
`;
}

// A shared link holds the whole poem, squeezed together, after the #. Browsers never send that part to a server.
const MAX_LINK = 20000, MAX_POEM = 100000;
const short = p => JSON.stringify([p.title, p.theme, p.lang, p.verses.map(v => [v.drawing, ...v.lines]), p.closing, p.name]);
async function pour(bytes, stream, max) {
  const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader(), parts = []; let size = 0;
  for (;;) {
    const { done, value } = await reader.read(); if (done) break;
    size += value.length; if (size > max) { reader.cancel(); throw new Error('too long'); }
    parts.push(value);
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}
async function toLink(raw) {
  const bytes = await pour(new TextEncoder().encode(short(tidy(raw))), new CompressionStream('deflate-raw'), MAX_POEM);
  let s = ''; bytes.forEach(b => s += String.fromCharCode(b));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
async function fromLink(code) {
  if (!/^[\w-]+$/.test(code) || code.length > MAX_LINK) throw new Error('not a poem');
  const bytes = Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const a = JSON.parse(new TextDecoder().decode(await pour(bytes, new DecompressionStream('deflate-raw'), MAX_POEM)));
  const p = tidy({ title: a[0], theme: a[1], lang: a[2], verses: a[3].map(v => ({ drawing: v[0], lines: v.slice(1) })), closing: a[4], name: a[5] });
  if (!p.verses.length) throw new Error('empty');
  return p;
}
