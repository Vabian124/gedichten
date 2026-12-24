// Ways to give a poem: link, QR code, printed card, picture, film, NFC sticker and files. Loaded when somebody gets there.
let gift = null, way = 'link';
const theLink = code => new URL(PAGE.up + 'g/#' + code, location.href).href;
const canSend = f => reading(() => navigator.canShare({ files: [f] }));

async function give() {
  const p = tidy(current()), key = JSON.stringify(p);
  if (!gift || gift.key !== key) {
    const code = await toLink(p), url = theLink(code);
    gift = { key, p, url, linked: code.length <= MAX_LINK, scan: url.length < 2300, bytes: url.length + 12 };
    if (film) { film.stop = true; film = null; }
    $('link').value = url; $('open').href = url; $('send').hidden = !navigator.share;
    $('link-set').hidden = !gift.linked; document.querySelector('.too-long').hidden = gift.linked;
  }
  $('tab-tag').hidden = !('NDEFReader' in window) || !gift.linked; $('tab-code').hidden = !gift.scan;
  open_(($('tab-' + way) || {}).hidden ? 'link' : way);
}
function open_(name) {
  way = name;
  document.querySelectorAll('[data-way]').forEach(b => { b.setAttribute('aria-selected', String(b.dataset.way === name)); b.tabIndex = b.dataset.way === name ? 0 : -1; });
  document.querySelectorAll('[role=tabpanel]').forEach(x => x.hidden = x.id !== 'way-' + name);
  ({ code: drawCode, card: drawCard, picture: drawPicture, film: filmForm })[name]?.();
}
document.querySelector('.ways').addEventListener('click', e => { const b = e.target.closest('[data-way]'); if (b) open_(b.dataset.way); });
document.querySelector('.ways').addEventListener('keydown', e => {
  if (!/^Arrow(Left|Right)$/.test(e.key)) return;
  const all = [...document.querySelectorAll('[data-way]:not([hidden])')], next = all[(all.findIndex(b => b.dataset.way === way) + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length];
  open_(next.dataset.way); next.focus();
});

/* ---------- Link and QR code ---------- */
$('copy').onclick = async () => { await copy($('link').value); $('copy').textContent = w.copied; if (navigator.vibrate) navigator.vibrate(15); setTimeout(() => $('copy').textContent = w.copy, 2500); };
$('link').onfocus = e => e.target.select();
$('send').onclick = () => navigator.share({ title: heading(gift.p), url: gift.url }).catch(() => {});
const codeSize = m => Math.max(3, Math.ceil(m.length * .06 + .5));
function drawCode() {
  const c = $('code'), pen = c.getContext('2d'), m = qr(gift.url), dot = Math.max(4, Math.floor(900 / (m.length + 8)));
  c.width = c.height = dot * (m.length + 8);
  pen.fillStyle = '#fff'; pen.fillRect(0, 0, c.width, c.height); pen.fillStyle = '#081522';
  m.forEach((r, y) => r.forEach((on, x) => { if (on) pen.fillRect((x + 4) * dot, (y + 4) * dot, dot, dot); }));
  $('size').textContent = put(w.big, { n: codeSize(m) });
}
const codeSvg = m => `<svg viewBox="0 0 ${m.length} ${m.length}" shape-rendering="crispEdges"><path d="${m.map((r, y) => r.map((on, x) => on ? `M${x} ${y}h1v1h-1z` : '').join('')).join('')}" fill="#000"/></svg>`;
$('save-code').onclick = () => $('code').toBlob(b => save(fileName(gift.p) + '-qr.png', b));
function onPaper(html) { $('paper').innerHTML = html; const done = () => { $('paper').innerHTML = ''; removeEventListener('afterprint', done); }; addEventListener('afterprint', done); document.fonts.ready.then(() => window.print()); }
$('print-code').onclick = () => { const m = qr(gift.url), size = codeSize(m) + 1; onPaper(`<div class="slip"><div style="width:${size}cm">${codeSvg(m)}</div><p>${esc(gift.p.to ? put(WORDS[gift.p.lang].to + ' {to}', { to: gift.p.to }) : heading(gift.p))}</p></div>`); };

/* ---------- Card: one sheet, folded twice ---------- */
function card() {
  const p = gift.p, t = THEMES[p.theme], W = WORDS[p.lang], lines = p.verses.map(v => v.lines.length + .8);
  // Up to eight lines fit on the right page, with a drawing on the left. More goes on both pages.
  let sum = 0, fits = lines.findIndex(n => (sum += n) > 27); if (fits < 0) fits = lines.length;
  const total = lines.slice(0, fits).reduce((a, b) => a + b, 0), both = total > 11, end = p.closing || p.name ? `<p class="end">${esc(p.closing).replace(/\n/g, '<br>')} <b>${esc(p.name)}</b></p>` : '';
  let half = fits; if (both) { let n = 0; half = lines.findIndex(x => (n += x) >= total / 2) + 1; }
  const verse = v => `<p>${v.lines.map(l => `<span>${esc(l)}</span>`).join('')}</p>`, longest = Math.max(...p.verses.slice(0, fits).flatMap(v => v.lines.map(l => l.length)));
  size = (Math.min(both ? 5 : 6.4, 178 / Math.max(26, longest)) * FONTS[p.font].size).toFixed(2);
  const left = both ? p.verses.slice(0, half).map(verse).join('') : `<div class="one">${p.verses[0].drawing ? picture(p.verses[0].drawing, 'card') : ''}</div>`;
  const right = (both ? p.verses.slice(half, fits) : p.verses.slice(0, fits)).map(verse).join('') + end;
  return { left: fits, html: `<div class="sheet" style="--poem:Gedicht${p.font},${esc(FONTS[p.font].rest)};--line:${size}mm">
<div class="leaf flip"><div class="text">${right}</div></div><div class="leaf flip"><div class="text">${left}</div></div>
<div class="leaf back">${gift.scan ? `<div class="scan">${codeSvg(qr(gift.url))}</div><p>${esc(w.cardScan)}</p>` : ''}</div>
<div class="leaf cover"><i style="background:radial-gradient(circle at 42% 38%,${t.moon})"><svg viewBox="0 0 320 330">${FACE[t.face]}</svg></i><h1>${esc(heading(p))}</h1>${p.to ? `<p>${W.to} ${esc(p.to)}</p>` : ''}</div></div>` };
}
function drawCard() { const c = card(); $('card-show').innerHTML = c.html; $('card-long').textContent = c.left < gift.p.verses.length ? put(w.cardLong, { n: c.left }) : ''; }
$('print-card').onclick = () => onPaper(card().html);

/* ---------- Drawing the poem on a canvas, for the picture and the film ---------- */
const mix = (a, b, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - f) + parseInt(b.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
const along = (list, f) => { const x = Math.max(0, Math.min(.9999, f)) * (list.length - 1), i = Math.floor(x); return mix(list[i], list[i + 1], x - i); };
const image = (svg, box, wide) => new Promise(done => {
  const [, , a, b] = box.split(' ').map(Number), i = new Image();
  i.onload = () => done(i); i.onerror = () => done(null);
  i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${wide}" height="${Math.round(wide * b / a)}" viewBox="${box}"><style>.bite{opacity:0}</style>${svg.replace(/&nbsp;/g, ' ')}</svg>`);
});
// Everything that is needed to draw a poem, loaded once.
async function artist(p) {
  const t = THEMES[p.theme], f = FONTS[p.font], names = [...new Set(p.verses.map(v => v.drawing).filter(Boolean))], art = {};
  letter('hand'); letter(p.font);
  await Promise.all([document.fonts.load(`${f.weight} 40px Gedicht${p.font}`), document.fonts.load(`${f.text} 40px Gedicht${p.font}`), document.fonts.load('700 40px Gedichthand')].map(x => x.catch(() => {})));
  await Promise.all(names.map(async n => { art[n] = has(DRAWINGS, n) ? await image(DRAWINGS[n].svg.replace(/\bID\b/g, 'x'), DRAWINGS[n].box || '0 0 320 300', 640) : n; }));
  const land = await image(`<path d="M0 250c180-90 330-70 520-10s420 50 680-60v240H0z" fill="${t.hills[0]}"/>${t.land}<path d="M0 330c240-90 470-70 660-30s360 30 540-30v150H0z" fill="${t.hills[1]}"/>${t.front}<path d="M0 380c300-60 620-64 1200-14v54H0z" fill="${t.hills[2]}"/>`, '0 0 1200 420', 1600);
  const colours = { snow: ['#ffffff'], cookies: ['#c98a4b', '#a8682f', '#dba263'], confetti: ['#ffd75e', '#ff7d9c', '#7fd0c4', '#8fb4ff', '#ffffff'], hearts: ['#ff8c9c', '#ffc4b3', '#e8566d'], petals: ['#f4a9bd', '#ffffff', '#f7c4d0'], lights: ['#ffe2a6', '#f5d595'] }[t.fall] || [];
  let n = 7; const R = () => (n = n * 16807 % 2147483647) / 2147483647;
  const bits = Array.from({ length: !colours.length ? 0 : t.fall === 'snow' ? 90 : 36 }, () => ({ x: R(), y: R(), z: R(), a: R() * 6.28, c: colours[Math.floor(R() * colours.length)] }));
  const stars = Array.from({ length: t.stars ? 90 : 0 }, () => ({ x: R(), y: R(), z: R(), a: R() * 6.28 }));
  return { p, t, f, art, land, bits, stars, face: await image(FACE[t.face], '0 0 320 330', 640), family: `Gedicht${p.font},${f.rest}` };
}
// Breaks a text into lines of about the same width.
function breakUp(pen, text, max) {
  const all = text.split(/\s+/), fill = m => { const out = ['']; for (const x of all) { const next = out[out.length - 1] ? out[out.length - 1] + ' ' + x : x; if (out[out.length - 1] && pen.measureText(next).width > m) out.push(x); else out[out.length - 1] = next; } return out; };
  const least = fill(max).length; let a = max / 3, b = max;
  for (let i = 0; i < 8 && least > 1; i++) { const m = (a + b) / 2; fill(m).length > least ? a = m : b = m; }
  return least > 1 ? fill(b) : fill(max);
}
// The largest letters that fit in the space.
function fitText(pen, lines, font, big, wide, high, gap = .5) {
  for (let size = big; ; size *= .93) {
    pen.font = font(size); const rows = lines.map(l => breakUp(pen, l, wide)), tall = rows.flat().length * size * 1.2 + (lines.length > 1 ? size * gap : 0);
    if (size < 18 || tall <= high && rows.flat().every(r => pen.measureText(r).width <= wide)) return { size, rows, tall };
  }
}
const ease = x => 1 - (1 - Math.max(0, Math.min(1, x))) ** 3, spring = x => { x = Math.max(0, Math.min(1, x)); return 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2; };
function paintArt(pen, a, name, x, y, size) {
  const art = a.art[name]; if (!art) return;
  if (typeof art === 'string') { pen.save(); pen.font = `${size * .62}px sans-serif`; pen.textAlign = 'center'; pen.textBaseline = 'middle'; pen.fillStyle = a.t.ink; pen.fillText(art, x, y); pen.restore(); return; }
  const high = size * art.height / art.width; pen.drawImage(art, x - size / 2, y - high / 2, size, high);
}
function moon(pen, a, x, y, r, time) {
  const g = pen.createRadialGradient(x - r * .16, y - r * .24, 0, x, y, r); g.addColorStop(0, a.t.moon[0]); g.addColorStop(.6, a.t.moon[1]); g.addColorStop(1, a.t.moon[2]);
  pen.save(); pen.shadowColor = a.t.moon[1]; pen.shadowBlur = r * .5; pen.fillStyle = g; pen.beginPath(); pen.arc(x, y, r, 0, 6.29); pen.fill(); pen.restore();
  if (a.face) { const s = r * 1.7, tilt = Math.sin(time * 1.4) * .02; pen.save(); pen.translate(x, y); pen.rotate(tilt); pen.drawImage(a.face, -s / 2, -s / 2 * 1.03, s, s * 330 / 320); pen.restore(); }
}
// One screen of the poem in a box of W by H. time: seconds since it came into view.
function drawScreen(pen, a, W, H, i, time) {
  const { p, t, f } = a, mid = W / 2, base = Math.min(W, H * .62), show = k => ease((time - k) / .8);
  const write = (block, y, colour, k) => { pen.textAlign = 'center'; pen.textBaseline = 'alphabetic'; for (const r of block.rows.flat()) { y += block.size * 1.2; pen.globalAlpha = show(k); pen.fillStyle = colour; pen.fillText(r, mid, y - block.size * .28 + (1 - show(k)) * H * .025); } pen.globalAlpha = 1; return y; };
  if (i === 0) {
    const title = fitText(pen, [heading(p)], s => `${f.weight} ${s}px ${a.family}`, base * .16 * f.size, W * .84, H * .26), r = base * .33;
    let y = (H - r * 2 - base * .14 - title.tall - (p.to ? base * .14 : 0)) / 2; moon(pen, a, mid, y + r, r * (.9 + .1 * spring(time / .9)), time); y += r * 2 + base * .12;
    pen.font = `${f.weight} ${title.size}px ${a.family}`; y = write(title, y, t.ink, .2);
    if (p.to) { const s = Math.min(base * .1, W * .84 / Math.max(8, p.to.length) * 1.5); pen.font = `700 ${s}px Gedichthand,cursive`; write({ rows: [[`${WORDS[p.lang].to} ${p.to}`]], size: s }, y + s * .2, t.accent, .6); }
    return;
  }
  if (i > p.verses.length) {
    const tall = W * .42; if (a.land) pen.drawImage(a.land, mid - tall * 1.43, H - tall, tall * 2.86, tall);
    let y = H * .2;
    if (p.closing) { const c = fitText(pen, p.closing.split('\n'), s => `${f.text} ${s}px ${a.family}`, base * .07 * f.size, W * .8, H * .24, 0); pen.font = `${f.text} ${c.size}px ${a.family}`; y = write(c, y, t.ink, .1); }
    if (p.name) { const c = fitText(pen, [p.name], s => `700 ${s}px Gedichthand,cursive`, base * .2, W * .84, H * .2); pen.font = `700 ${c.size}px Gedichthand,cursive`; write(c, y + base * .05, t.accent, .5); }
    return;
  }
  const v = p.verses[i - 1], art = v.drawing ? base * .62 : 0, room = H * .9 - art, half = Math.ceil(v.lines.length / 2);
  const text = fitText(pen, v.lines, s => `${f.text} ${s}px ${a.family}`, base * .095 * f.size, W * .86, room * .92);
  let y = (H - art - text.tall - (art ? base * .06 : 0)) / 2;
  if (art) { const k = spring(time / .8); pen.save(); pen.globalAlpha = ease(time / .4); pen.translate(mid, y + art / 2 + Math.sin(time * 1.3) * base * .008); pen.scale(.8 + .2 * k, .8 + .2 * k); pen.rotate((1 - k) * -.1 + Math.sin(time * 1.1) * .012); paintArt(pen, a, v.drawing, 0, 0, art); pen.restore(); y += art + base * .06; }
  pen.font = `${f.text} ${text.size}px ${a.family}`;
  text.rows.forEach((r, n) => { if (n === half && text.rows.length > 1) y += text.size * .5; y = write({ rows: [r], size: text.size }, y, n >= half && v.lines.length > 1 && text.size > W * .034 ? t.accent : t.ink, .25 + n * .35); });
}
function air(pen, a, W, H, time, far) {
  const u = W / 400, kind = a.t.fall;
  pen.fillStyle = '#fff4dc'; for (const s of a.stars) { pen.globalAlpha = (.35 + .3 * Math.sin(time * 1.1 + s.a)) * (1 - far * .7); pen.beginPath(); pen.arc(s.x * W, s.y * H * .9, (.5 + s.z * 1.2) * u, 0, 6.29); pen.fill(); }
  for (const b of a.bits) {
    const r = (1 + b.z * b.z * 3.4) * u, x = b.x * W + Math.sin(time * .6 + b.a) * 14 * u, y = (((b.y + (kind === 'lights' ? -1 : 1) * time * (.018 + b.z * .06)) % 1) + 1) % 1 * (H * 1.06) - H * .03, size = 2.5 * u + r * 1.4;
    pen.fillStyle = b.c; pen.globalAlpha = Math.min(.9, .4 + b.z * .5); pen.save(); pen.translate(x, y); pen.beginPath();
    if (kind === 'snow') pen.arc(0, 0, r, 0, 6.29);
    else if (kind === 'lights') { pen.globalAlpha *= .8; pen.arc(0, 0, r, 0, 6.29); }
    else if (kind === 'confetti') { pen.rotate(b.a + time * (b.a > 3 ? 1 : -1)); pen.rect(-size / 2, -size, size, size * 2 * Math.abs(Math.cos(time * 2 + b.a))); }
    else if (kind === 'petals') { pen.rotate(b.a + time * .7); pen.ellipse(0, 0, size * .6, size * 1.2, 0, 0, 6.29); }
    else if (kind === 'hearts') { pen.moveTo(0, size); pen.bezierCurveTo(-size * 2, -size * .4, -size * .7, -size * 1.6, 0, -size * .5); pen.bezierCurveTo(size * .7, -size * 1.6, size * 2, -size * .4, 0, size); }
    else pen.ellipse(0, 0, size, size * .82, 0, 0, 6.29);
    pen.fill(); pen.restore();
  }
  pen.globalAlpha = 1;
}

/* ---------- One tall picture ---------- */
let drawn = '';
async function drawPicture() {
  const g = gift; if (drawn === g.key) return; drawn = g.key;
  const a = await artist(g.p), n = g.p.verses.length, W = 1080, start = 1250, end = 900, each = v => v.drawing ? 700 + v.lines.length * 95 : 160 + v.lines.length * 130;
  const all = start + end + g.p.verses.reduce((x, v) => x + each(v), 0), scale = Math.min(1, 15000 / all, Math.sqrt(16e6 / (all * W))), c = $('picture'), pen = c.getContext('2d');
  if (drawn !== g.key) return;
  c.width = Math.round(W * scale); c.height = Math.round(all * scale); pen.setTransform(scale, 0, 0, scale, 0, 0);
  const sky = pen.createLinearGradient(0, 0, 0, all); a.t.sky.forEach((x, i) => sky.addColorStop(i / 4, x)); pen.fillStyle = sky; pen.fillRect(0, 0, W, all);
  for (let y = 0, k = 0; y < all; y += 1900, k++) { pen.save(); pen.beginPath(); pen.rect(0, y, W, 1900); pen.clip(); pen.translate(0, y); air(pen, a, W, 1900, k * 9, y / all); pen.restore(); }
  let y = 0; for (let i = 0; i <= n + 1; i++) { const h = i === 0 ? start : i > n ? end : each(g.p.verses[i - 1]); pen.save(); pen.translate(0, y); drawScreen(pen, a, W, h, i, 9); pen.restore(); y += h; }
  c.toBlob(b => { g.picture = b && new File([b], fileName(g.p) + '.png', { type: 'image/png' }); $('send-picture').hidden = !g.picture || !canSend(g.picture); }, 'image/png');
}
$('save-picture').onclick = () => $('picture').toBlob(b => save(fileName(gift.p) + '.png', b), 'image/png');
$('send-picture').onclick = () => navigator.share({ files: [gift.picture] }).catch(() => {});

/* ---------- Film ---------- */
let film = null, filmFor = '';
const say = p => [heading(p) + (p.to ? `. ${WORDS[p.lang].to} ${p.to}` : ''), ...p.verses.map(v => v.lines.join('. ')), [p.closing, p.name].filter(Boolean).join(' ')];
const lengths = (p, voices) => say(p).map((t, i) => Math.max(i ? 2.6 : 3, 1.5 + t.length * .052, voices && voices[i] ? voices[i].duration + 1.3 : 0));
function filmForm() {
  if (filmFor === gift.key) return; filmFor = gift.key;
  const box = $('film-set'), fast = !!window.VideoEncoder, seconds = Math.round(lengths(gift.p).reduce((a, b) => a + b, 0));
  if (!fast && !(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream)) { $('film-how').textContent = w.noFilm; box.replaceChildren(); return; }
  $('film-how').textContent = put(fast ? w.filmFast : w.filmHow, { n: seconds });
  const music = el('input', { type: 'checkbox', checked: true }), voice = el('input', { type: 'checkbox' }), hear = el('label', { className: 'check' }, voice, el('span', { textContent: put(w.filmVoice, { n: 49 }) }));
  // Only when the voices are there: they are not part of the code on GitHub.
  hear.hidden = true; if (window.Worker && window.WebAssembly) fetch(`${PAGE.up}voices/${gift.p.lang}.json`).then(a => { hear.hidden = !a.ok; }).catch(() => {});
  box.replaceChildren(el('label', { className: 'check' }, music, el('span', { textContent: w.filmMusic })), hear, el('div', { className: 'act' }, el('button', { type: 'button', className: 'button', textContent: w.makeFilm, onclick: () => shoot(music.checked, voice.checked) })));
}
async function shoot(music, voice) {
  const g = gift, me = film = { stop: false }, box = $('film-set'), show = el('canvas', { width: 720, height: 1280 }), bar = el('progress', { max: 1, value: 0 }), text = el('p', { className: 'hint strong', textContent: ' ' }); text.setAttribute('role', 'status'); bar.setAttribute('aria-label', w.makeFilm);
  box.replaceChildren(show, bar, text, el('div', { className: 'act' }, el('button', { type: 'button', className: 'button line', textContent: w.stopFilm, onclick: () => { me.stop = true; filmFor = ''; filmForm(); } })));
  let awake; try { awake = await navigator.wakeLock.request('screen'); } catch {}
  try {
    let voices = null;
    if (voice) { text.textContent = w.voiceLoad; await need('voice'); voices = await speak(say(g.p), g.p.lang, f => { bar.value = f; }, () => me.stop); if (me.stop) return; }
    const a = await artist(g.p), parts = lengths(g.p, voices), total = parts.reduce((x, y) => x + y, 0), sound = music || voices ? await track(g.p, parts, total, music, voices) : null;
    const tick = (f, left) => { bar.value = f; text.textContent = put(w.filming, { n: Math.max(1, Math.ceil(left)) }); };
    const blob = await (window.VideoEncoder ? encode(show, a, parts, total, sound, tick, me).catch(e => { if (me.stop || !window.MediaRecorder) throw e; return record(show, a, parts, total, sound, tick, me); }) : record(show, a, parts, total, sound, tick, me));
    if (me.stop || !blob) return;
    const f = new File([blob], fileName(g.p) + (blob.type.includes('mp4') ? '.mp4' : '.webm'), { type: blob.type.split(';')[0] }), see = el('video', { src: URL.createObjectURL(blob), controls: true, playsInline: true, loop: false });
    see.setAttribute('aria-label', heading(g.p));
    const act = el('div', { className: 'act' }, el('button', { type: 'button', className: 'button', textContent: w.saveFilm, onclick: () => save(f.name, f) }));
    if (canSend(f)) act.append(el('button', { type: 'button', className: 'button line', textContent: w.sendFilm, onclick: () => navigator.share({ files: [f] }).catch(() => {}) }));
    box.replaceChildren(see, el('p', { className: 'hint strong', textContent: w.filmReady }), act);
  } catch (e) { console.warn(e); if (!me.stop) { box.replaceChildren(el('p', { className: 'hint strong', textContent: w.noFilm })); filmFor = ''; } } finally { if (awake) awake.release().catch(() => {}); }
}
// The film at one moment: the poem scrolls from screen to screen.
function frame(pen, a, W, H, parts, time) {
  let i = 0, from = 0; while (i < parts.length - 1 && time >= from + parts[i]) from += parts[i++];
  const move = .7, here = time - from, late = i < parts.length - 1 ? ease((here - parts[i] + move) / move) ** 1.6 : 0, n = parts.length - 1, far = (i + late) / n;
  const g = pen.createLinearGradient(0, 0, 0, H); g.addColorStop(0, along(a.t.sky, far * .8)); g.addColorStop(1, along(a.t.sky, far * .8 + .2)); pen.fillStyle = g; pen.fillRect(0, 0, W, H);
  air(pen, a, W, H, time, far);
  pen.save(); pen.translate(0, -late * H); drawScreen(pen, a, W, H, i, here + (i ? .55 : 0)); pen.restore();
  if (late) { pen.save(); pen.translate(0, (1 - late) * H); drawScreen(pen, a, W, H, i + 1, here - parts[i] + .55); pen.restore(); }
}
// Music and voice, mixed into one piece of sound.
async function track(p, parts, total, music, voices) {
  const off = new OfflineAudioContext(2, Math.ceil(total * 48000), 48000), loud = off.createGain(); loud.connect(off.destination);
  if (music) {
    const m = off.createGain(); m.connect(loud); m.gain.value = voices ? .2 : .6;
    for (let at = .2; at < total;) at += ring(off, m, TUNES[p.theme], at);
    loud.gain.setValueAtTime(1, Math.max(0, total - 1.6)); loud.gain.linearRampToValueAtTime(0, total);
  }
  if (voices) { let from = 0; voices.forEach((v, i) => { if (v) { const b = off.createBufferSource(); b.buffer = v; b.connect(off.destination); b.start(from + (i ? .35 : .8)); } from += parts[i]; }); }
  const out = await off.startRendering(); let top = 0;
  // Never louder than the sound can carry.
  for (let c = 0; c < 2; c++) for (const x of out.getChannelData(c)) top = Math.max(top, Math.abs(x));
  if (top > .92) for (let c = 0; c < 2; c++) { const d = out.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] *= .92 / top; }
  return out;
}
// The quick way: WebCodecs makes the film as fast as the phone can.
async function encode(c, a, parts, total, sound, tick, me) {
  await need('mp4');
  const K = FilmKit, pen = c.getContext('2d'), fps = 30, count = Math.round(total * fps), picture = { bitrate: 3.2e6, width: 720, height: 1280 };
  let codec = await K.canEncodeVideo('avc', picture) ? 'avc' : null, webm = false;
  const aac = sound && codec && await K.canEncodeAudio('aac', { numberOfChannels: 2, sampleRate: 48000, bitrate: 128000 });
  if (!codec) { codec = await K.getFirstEncodableVideoCodec(['vp9', 'vp8'], picture); webm = true; if (!codec) throw new Error('no codec'); }
  const out = new K.Output({ format: webm ? new K.WebMOutputFormat() : new K.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new K.BufferTarget() });
  const v = new K.CanvasSource(c, { codec, bitrate: 3.2e6 }); out.addVideoTrack(v, { frameRate: fps });
  let s = null; if (sound) { const kind = aac ? 'aac' : 'opus'; if (aac || await K.canEncodeAudio('opus', { numberOfChannels: 2, sampleRate: 48000, bitrate: 128000 })) { s = new K.AudioBufferSource({ codec: kind, bitrate: 128000 }); out.addAudioTrack(s); } }
  await out.start(); if (s) { await s.add(sound); s.close(); }
  const t0 = performance.now(); let rest = t0;
  for (let i = 0; i < count; i++) {
    if (me.stop) { await out.cancel(); return null; }
    frame(pen, a, 720, 1280, parts, i / fps); await v.add(i / fps, 1 / fps);
    if (performance.now() - rest > 40) { tick(i / count, (performance.now() - t0) / (i + 1) * (count - i) / 1000); await new Promise(r => setTimeout(r)); rest = performance.now(); }
  }
  v.close(); await out.finalize();
  return new Blob([out.target.buffer], { type: webm ? 'video/webm' : 'video/mp4' });
}
// The other way: play it and record it.
async function record(c, a, parts, total, sound, tick, me) {
  const pen = c.getContext('2d'), stream = c.captureStream(30); let ctx, node;
  if (sound) { ctx = new AudioContext(); const d = ctx.createMediaStreamDestination(); node = ctx.createBufferSource(); node.buffer = sound; node.connect(d); await ctx.resume(); d.stream.getAudioTracks().forEach(t => stream.addTrack(t)); }
  const type = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)), r = new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), videoBitsPerSecond: 3.5e6 }), bits = [];
  r.ondataavailable = e => { if (e.data.size) bits.push(e.data); };
  frame(pen, a, 720, 1280, parts, 0);
  await new Promise((yes, no) => {
    r.onstop = yes; r.onerror = no; r.start(1000); if (node) node.start(); const t0 = performance.now();
    const next = () => { const t = (performance.now() - t0) / 1000; if (me.stop || t >= total) { r.stop(); return; } frame(pen, a, 720, 1280, parts, t); tick(t / total, total - t); requestAnimationFrame(next); }; next();
  });
  if (ctx) ctx.close(); stream.getTracks().forEach(t => t.stop());
  return me.stop ? null : new Blob(bits, { type: r.mimeType || type || 'video/webm' });
}

/* ---------- NFC sticker, and files ---------- */
$('write-tag').onclick = async () => {
  const n = $('tag-note'), off = new AbortController(), wait = setTimeout(() => off.abort(), 45000); n.textContent = w.tagHold;
  try { await new NDEFReader().write({ records: [{ recordType: 'url', data: gift.url }] }, { signal: off.signal }); n.textContent = w.tagDone; if (navigator.vibrate) navigator.vibrate([30, 50, 30]); }
  catch { n.textContent = put(w.tagFail, { n: gift.bytes }); } finally { clearTimeout(wait); }
};
const inside = async name => { const b = await (await fetch(`${PAGE.up}fonts/${name}.woff2`)).blob(); return new Promise((yes, no) => { const r = new FileReader(); r.onload = () => yes(r.result); r.onerror = no; r.readAsDataURL(b); }); };
$('save-page').onclick = async () => {
  const p = gift.p, fonts = {}; try { await Promise.all(fontsOf(p).map(async f => { fonts[f] = await inside(f); })); } catch {}
  save(fileName(p) + '.html', new Blob([page(p, null, faces(Object.keys(fonts), f => fonts[f].replace(/^data:[^;]*/, 'data:font/woff2')))], { type: 'text/html' }));
};
$('save-file').onclick = () => save(fileName(gift.p) + '.json', new Blob([JSON.stringify(gift.p, null, 2)], { type: 'application/json' }));
