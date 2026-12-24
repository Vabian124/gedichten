// Turns a poem (the format is in README.md) into a page. The maker, the shared links and the downloaded pages all use this one file.
const FACE = {
  santa: '<path d="M74 150C78 82 124 34 178 34c42 0 66 24 74 62-26-14-40-8-44 10l34 44z" fill="#d93a2b"/><path d="M208 106c4-18 18-24 44-10-10-30-34-44-60-46 14 14 20 32 16 56z" fill="#a82318"/><g class="pom"><circle cx="254" cy="108" r="21" fill="#fff4dc"/><circle cx="248" cy="102" r="8" fill="#fff"/></g><ellipse cx="160" cy="194" rx="80" ry="62" fill="#f4bd93"/><circle cx="106" cy="206" r="15" fill="#ea8d70" opacity=".6"/><circle cx="214" cy="206" r="15" fill="#ea8d70" opacity=".6"/><g class="beard"><path d="M80 182c-18 16-26 40-16 58-10 20 2 44 24 48 6 20 30 30 48 20 14 14 34 14 48 0 18 10 42 0 48-20 22-4 34-28 24-48 10-18 2-42-16-58-6 26-34 38-80 38s-74-12-80-38z" fill="#fff4dc"/><path d="M104 258c4 16 14 24 26 26M160 262v30M216 258c-4 16-14 24-26 26" fill="none" stroke="#e6d3ad" stroke-width="5" stroke-linecap="round"/></g><path d="M142 236q18 15 36 0" fill="#8f1d14"/><path d="M160 222c-10-16-40-18-58 6 20 14 48 12 58 0 10 12 38 14 58 0-18-24-48-22-58-6z" fill="#fff"/><circle cx="160" cy="208" r="14" fill="#e58264"/><circle cx="155" cy="203" r="4" fill="#fff" opacity=".6"/><circle class="eye" cx="130" cy="188" r="7" fill="#26170f"/><circle class="eye" cx="190" cy="188" r="7" fill="#26170f"/><rect x="62" y="138" width="196" height="38" rx="19" fill="#fff4dc"/>',
  sint: '<path d="M92 150c-14 40-10 96 12 128h112c22-32 26-88 12-128z" fill="#fff"/><path d="M96 142C78 96 118 48 160 8c42 40 82 88 64 134z" fill="#d93a2b"/><path d="M160 8c42 40 82 88 64 134h-30c10-44-6-94-34-134z" fill="#a82318"/><path d="M160 46v78M134 80h52" stroke="#f6bd4f" stroke-width="13" stroke-linecap="round"/><ellipse cx="160" cy="194" rx="62" ry="52" fill="#f4bd93"/><circle cx="116" cy="206" r="13" fill="#ea8d70" opacity=".6"/><circle cx="204" cy="206" r="13" fill="#ea8d70" opacity=".6"/><g class="beard"><path d="M96 200c-10 60 12 106 64 128 52-22 74-68 64-128-10 22-34 28-64 28s-54-6-64-28z" fill="#fff"/><path d="M128 256q4 30 20 46M192 256q-4 30-20 46M160 262v44" fill="none" stroke="#dfe3e6" stroke-width="5" stroke-linecap="round"/></g><path d="M144 236q16 13 32 0" fill="#8f1d14"/><path d="M160 222c-10-14-34-14-48 6 18 10 40 10 48 0 8 10 30 10 48 0-14-20-38-20-48-6z" fill="#fff"/><circle cx="160" cy="208" r="11" fill="#e58264"/><circle class="eye" cx="134" cy="188" r="7" fill="#26170f"/><circle class="eye" cx="186" cy="188" r="7" fill="#26170f"/><path d="M120 172q12-9 24-2M200 172q-12-9-24-2" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><rect x="84" y="132" width="152" height="26" rx="8" fill="#f6bd4f"/><g fill="#fff4dc"><circle cx="112" cy="145" r="5"/><circle cx="208" cy="145" r="5"/></g><circle cx="160" cy="145" r="7" fill="#d93a2b"/>',
  cake: '<ellipse cx="160" cy="292" rx="118" ry="16" fill="#fff"/><g class="flame" fill="#ff9d2e"><path d="M112 74c-16-18-2-30 0-46 12 16 18 30 0 46zM160 60c-16-18-2-30 0-46 12 16 18 30 0 46zM208 74c-16-18-2-30 0-46 12 16 18 30 0 46z"/></g><path d="M112 82v60M160 68v74M208 82v60" stroke="#3aa99b" stroke-width="13" stroke-linecap="round"/><rect x="64" y="136" width="192" height="154" rx="20" fill="#ef7f9b"/><path d="M64 160c0-16 10-24 24-24h144c14 0 24 8 24 24v14c0 24-28 24-30 0-2 30-34 30-36 0-2 20-28 20-30 0-2 30-34 30-36 0-2 20-28 20-30 0 0 18-30 18-30 0z" fill="#fff"/><circle class="eye" cx="128" cy="222" r="9" fill="#26170f"/><circle class="eye" cx="192" cy="222" r="9" fill="#26170f"/><circle cx="104" cy="240" r="12" fill="#d5476c" opacity=".6"/><circle cx="216" cy="240" r="12" fill="#d5476c" opacity=".6"/><path d="M138 240q22 28 44 0z" fill="#8f1d3a"/>',
  heart: '<path class="beat" d="M160 284C46 202 28 146 38 104 54 44 128 38 160 98c32-60 106-54 122 6 10 42-8 98-122 180z" fill="#d8314a"/><path d="M72 114c4-24 20-36 40-36" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".55"/><circle class="eye" cx="126" cy="150" r="9" fill="#2a0a1c"/><circle class="eye" cx="194" cy="150" r="9" fill="#2a0a1c"/><circle cx="100" cy="172" r="14" fill="#ff8c9c" opacity=".6"/><circle cx="220" cy="172" r="14" fill="#ff8c9c" opacity=".6"/><path d="M138 172q22 26 44 0" fill="none" stroke="#2a0a1c" stroke-width="8" stroke-linecap="round"/>',
  moon: '<g fill="#c9d2ea" opacity=".55"><circle cx="252" cy="236" r="18"/><circle cx="62" cy="206" r="12"/><circle cx="226" cy="280" r="10"/></g><path d="M52 116C70 40 150 4 226 30c44 16 66 50 72 92-18-22-38-28-56-26l18 26z" fill="#4766b8"/><path d="M240 96c18-4 40 4 58 26-4-28-14-52-34-72 0 20-6 34-24 46z" fill="#33498c"/><g class="pom"><circle cx="292" cy="134" r="19" fill="#fff"/></g><rect x="38" y="102" width="232" height="34" rx="17" fill="#fff"/><path d="M96 184q18 16 36 0M188 184q18 16 36 0" fill="none" stroke="#25315c" stroke-width="8" stroke-linecap="round"/><circle cx="94" cy="214" r="16" fill="#f0a6b4" opacity=".6"/><circle cx="226" cy="214" r="16" fill="#f0a6b4" opacity=".6"/><path d="M144 224q16 14 32 0" fill="none" stroke="#25315c" stroke-width="8" stroke-linecap="round"/>',
  flower: '<g fill="#fff"><ellipse cx="160" cy="76" rx="38" ry="56"/><ellipse cx="160" cy="254" rx="38" ry="56"/><ellipse cx="71" cy="165" rx="56" ry="38"/><ellipse cx="249" cy="165" rx="56" ry="38"/></g><g fill="#fbd3dd"><ellipse cx="160" cy="76" rx="38" ry="56" transform="rotate(45 160 165)"/><ellipse cx="160" cy="76" rx="38" ry="56" transform="rotate(135 160 165)"/><ellipse cx="160" cy="76" rx="38" ry="56" transform="rotate(225 160 165)"/><ellipse cx="160" cy="76" rx="38" ry="56" transform="rotate(315 160 165)"/></g><circle cx="160" cy="165" r="68" fill="#f3a93c"/><circle class="eye" cx="136" cy="154" r="8" fill="#26170f"/><circle class="eye" cx="184" cy="154" r="8" fill="#26170f"/><circle cx="116" cy="176" r="12" fill="#e2653f" opacity=".55"/><circle cx="204" cy="176" r="12" fill="#e2653f" opacity=".55"/><path d="M138 178q22 24 44 0z" fill="#7d2a16"/>',
  clock: '<path d="M160 2l52 84H108z" fill="#ef5f86"/><path d="M160 2l18 29-44 15 10-18zM125 60l63-13 13 21-90 18z" fill="#ffd75e"/><circle cx="160" cy="8" r="13" fill="#7fd0c4"/><circle cx="160" cy="194" r="116" fill="#4766b8"/><circle cx="160" cy="194" r="94" fill="#fff"/><g stroke="#25315c" stroke-width="8" stroke-linecap="round"><path d="M160 112v12M160 264v12M78 194h12M230 194h12"/></g><path class="tick" d="M160 194V130M160 194l-10-46" stroke="#d93a2b" stroke-width="9" stroke-linecap="round"/><circle class="eye" cx="128" cy="184" r="9" fill="#25315c"/><circle class="eye" cx="192" cy="184" r="9" fill="#25315c"/><circle cx="106" cy="206" r="12" fill="#f0a6b4" opacity=".7"/><circle cx="214" cy="206" r="12" fill="#f0a6b4" opacity=".7"/><path d="M134 212q26 34 52 0z" fill="#8f1d3a"/>',
  candle: '<path d="M112 160h96v128q-48 18-96 0z" fill="#fff"/><path d="M176 160h32v128q-16 6-32 9z" fill="#ece3cf"/><ellipse cx="160" cy="160" rx="48" ry="14" fill="#fffaf0"/><path d="M112 160c0 26 4 52 14 52s6-24 16-24 6 40 16 40 6-46 18-50" fill="#fffaf0"/><path d="M160 160v-24" stroke="#3a3f4a" stroke-width="6" stroke-linecap="round"/><g class="flame"><path d="M160 34c40 44 40 104 0 108-40-4-40-64 0-108z" fill="#f08a3c"/><path d="M160 76c20 24 20 60 0 64-20-4-20-40 0-64z" fill="#ffe08a"/></g>',
  baby: '<circle cx="56" cy="190" r="25" fill="#f3bd90"/><circle cx="264" cy="190" r="25" fill="#f3bd90"/><circle cx="160" cy="178" r="108" fill="#fbd5b0"/><path d="M58 138C64 74 106 38 160 38s96 36 102 100c-28-22-62-32-102-32s-74 10-102 32z" fill="#7fb4e4"/><path d="M58 138c28-22 62-32 102-32s74 10 102 32l4 24c-30-24-66-34-106-34s-76 10-106 34z" fill="#fff"/><g class="pom"><circle cx="160" cy="32" r="24" fill="#fff"/></g><path d="M112 60c-14 8-24 20-32 36M208 60c14 8 24 20 32 36M160 50v40" fill="none" stroke="#5d96cd" stroke-width="8" stroke-linecap="round"/><circle class="eye" cx="118" cy="184" r="10" fill="#26170f"/><circle class="eye" cx="202" cy="184" r="10" fill="#26170f"/><circle cx="92" cy="212" r="16" fill="#f0899a" opacity=".55"/><circle cx="228" cy="212" r="16" fill="#f0899a" opacity=".55"/><g class="beard"><ellipse cx="160" cy="228" rx="44" ry="27" fill="#ef7f9b"/><circle cx="160" cy="228" r="16" fill="#fff"/><circle cx="160" cy="252" r="21" fill="none" stroke="#d5607f" stroke-width="9"/></g>',
  rings: '<circle cx="110" cy="206" r="78" fill="none" stroke="#d99a2c" stroke-width="25"/><circle cx="210" cy="206" r="78" fill="none" stroke="#f3b23f" stroke-width="25"/><path d="M122 129a78 78 0 0157 40" fill="none" stroke="#d99a2c" stroke-width="25"/><path d="M46 188a66 66 0 0134-42M162 176a62 62 0 0126-28" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75"/><path class="beat" d="M160 116c-62-40-62-84-29-90 15-2 25 7 29 19 4-12 14-21 29-19 33 6 33 50-29 90z" fill="#d8314a"/><path d="M118 58c0-10 6-16 14-17" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/><circle class="eye" cx="90" cy="200" r="8" fill="#3f2a12"/><circle class="eye" cx="126" cy="200" r="8" fill="#3f2a12"/><circle class="eye" cx="198" cy="200" r="8" fill="#3f2a12"/><circle class="eye" cx="234" cy="200" r="8" fill="#3f2a12"/><path d="M92 222q16 16 32 0M200 222q16 16 32 0" fill="none" stroke="#3f2a12" stroke-width="7" stroke-linecap="round"/><g fill="#ef7f9b" opacity=".6"><circle cx="72" cy="218" r="9"/><circle cx="250" cy="218" r="9"/></g>',
  sunny: '<g stroke="#f08a3c" stroke-width="19" stroke-linecap="round"><path d="M160 22v28M160 290v24M20 170h28M272 170h28M61 71l20 20M239 249l20 20M259 71l-20 20M81 249l-20 20"/></g><circle cx="160" cy="170" r="102" fill="#ffcf45"/><path d="M262 170a102 102 0 01-190 52c70 34 160 4 172-102 12 14 18 32 18 50z" fill="#f6b52e"/><circle class="eye" cx="124" cy="166" r="11" fill="#26170f"/><circle class="eye" cx="196" cy="166" r="11" fill="#26170f"/><circle cx="98" cy="194" r="16" fill="#f0764a" opacity=".55"/><circle cx="222" cy="194" r="16" fill="#f0764a" opacity=".55"/><path d="M122 198q38 48 76 0z" fill="#8f1d14"/><path d="M138 216q22 12 44 0-22 22-44 0z" fill="#ef7f9b"/><g transform="rotate(-18 202 108)"><rect x="152" y="88" width="100" height="40" rx="20" fill="#f3bf92"/><rect x="184" y="88" width="36" height="40" fill="#fff0dc"/><g fill="#c98a58"><circle cx="166" cy="102" r="3.500"/><circle cx="175" cy="114" r="3.500"/><circle cx="230" cy="102" r="3.500"/><circle cx="239" cy="114" r="3.500"/></g></g>',
  scholar: '<path d="M66 150c-10-20-8-40 0-56 16 6 30 14 40 26h108c10-12 24-20 40-26 8 16 10 36 0 56 10 20 14 42 14 64 0 58-46 98-108 98S52 272 52 214c0-22 4-44 14-64z" fill="#a8683a"/><path d="M160 208c44 0 70 22 70 54-18 32-46 50-70 50s-52-18-70-50c0-32 26-54 70-54z" fill="#f0cf9c"/><path d="M122 258q10 12 20 0M150 258q10 12 20 0M178 258q10 12 20 0M136 280q10 12 20 0M164 280q10 12 20 0" fill="none" stroke="#c9965a" stroke-width="6" stroke-linecap="round"/><path d="M52 210c-14 24-10 60 14 80 14-26 12-60-14-80zM268 210c14 24 10 60-14 80-14-26-12-60 14-80z" fill="#84492a"/><circle cx="116" cy="174" r="44" fill="#f0cf9c"/><circle cx="204" cy="174" r="44" fill="#f0cf9c"/><circle cx="116" cy="174" r="30" fill="#fff"/><circle cx="204" cy="174" r="30" fill="#fff"/><circle class="eye" cx="121" cy="176" r="15" fill="#26170f"/><circle class="eye" cx="199" cy="176" r="15" fill="#26170f"/><circle cx="126" cy="170" r="5" fill="#fff"/><circle cx="204" cy="170" r="5" fill="#fff"/><path d="M144 192h32l-16 26z" fill="#f08a3c"/><path d="M98 92v34c0 24 124 24 124 0V92z" fill="#26313d"/><path d="M160 34L30 82l130 48 130-48z" fill="#3d4f60"/><path d="M160 118L42 77l-12 5 130 48 130-48-12-5z" fill="#26313d"/><path d="M160 82l88 24v48" fill="none" stroke="#f6bd4f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M238 150h20l7 38h-34z" fill="#f6bd4f"/><circle cx="160" cy="82" r="8" fill="#f6bd4f"/>'
};

const pine = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M-40 0L0-96 40 0zM-32-36L0-120 32-36z"/></g>`;
const round = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0v-70" stroke="#5c3a26" stroke-width="12"/><circle cy="-96" r="44" fill="${c}"/></g>`;
const cottage = (wall, roof, door) => `<path d="M548 236h110v90H548z" fill="${wall}"/><path d="M632 190v-34h18v50z" fill="${wall}"/><path d="M530 242l73-64 73 64z" fill="${roof}"/><g class="glow" fill="#f6bd4f"><rect x="562" y="256" width="26" height="26" rx="3"/><rect x="618" y="256" width="26" height="26" rx="3"/></g><path d="M592 326v-36a11 11 0 0122 0v36z" fill="${door}"/>`;

// sky: top to bottom. moon: the disc behind the face. fall: what comes down. land: the last screen. light: dark letters on a light sky.
const THEMES = {
  christmas: { name: ['Kerst', 'Christmas', 'Weihnachten', 'Noël', 'Navidad'], icon: '🎅', face: 'santa', ink: '#fff4dc', accent: '#f6bd4f',
    sky: ['#081522', '#0c2738', '#123d49', '#1a544f', '#1b5a50'], moon: ['#ffeec2', '#f7cf7d', '#e9ae52'], fall: 'snow', stars: true,
    hills: ['#8fb6b8', '#dbe9e4', '#ffffff'], draw: ['tree', 'bell', 'snowman', 'present', 'reindeer', 'candle', 'stocking', 'snowflake', 'sleigh', 'star'],
    land: pine(370, 268, 1, '#0e3a38') + pine(846, 262, 1.1, '#0e3a38') + pine(750, 276, .75, '#0e3a38'), front: cottage('#7b3a24', '#fff', '#d93a2b') },
  sinterklaas: { name: ['Sinterklaas', 'Saint Nicholas', 'Nikolaus', 'Saint-Nicolas', 'San Nicolás'], icon: '🎁', face: 'sint', ink: '#fff4dc', accent: '#ffc65c',
    sky: ['#14122e', '#2c1c47', '#57264f', '#7a2f48', '#8a3a2c'], moon: ['#fff0c4', '#fbd27e', '#eca94c'], fall: 'cookies', stars: true,
    hills: ['#3f7fa6', '#2b5f84', '#1b4463'], draw: ['present', 'boat', 'clog', 'cookies', 'horse', 'house', 'envelope', 'book'],
    land: '', front: '<g transform="translate(440 86)"><g class="sail"><g fill="#fff4dc" opacity=".6"><circle cx="196" cy="42" r="15"/><circle cx="224" cy="22" r="20"/><circle cx="262" cy="8" r="25"/></g><rect x="172" y="62" width="40" height="70" fill="#d93a2b"/><rect x="172" y="74" width="40" height="14" fill="#fff4dc"/><rect x="84" y="112" width="156" height="66" rx="6" fill="#fff4dc"/><g class="glow" fill="#f6bd4f"><circle cx="114" cy="146" r="13"/><circle cx="160" cy="146" r="13"/><circle cx="206" cy="146" r="13"/></g><path d="M20 172h280c-6 50-26 88-54 96H82c-34-8-56-46-62-96z" fill="#a82318"/><path d="M20 172h280l-3 20H23z" fill="#f6bd4f"/></g></g>' },
  birthday: { name: ['Verjaardag', 'Birthday', 'Geburtstag', 'Anniversaire', 'Cumpleaños'], icon: '🎂', face: 'cake', ink: '#fff6e6', accent: '#ffd75e',
    sky: ['#1b1147', '#34196b', '#5c2280', '#7c2a7c', '#892c69'], moon: ['#fff1d0', '#ffd9a0', '#ffbe85'], fall: 'confetti', stars: false,
    hills: ['#4fa89d', '#37877f', '#1d5a55'], draw: ['cake', 'balloons', 'present', 'crown', 'music', 'star', 'champagne'],
    land: '<g fill="none" stroke="#fff6e6" stroke-width="3" opacity=".8"><path d="M330 262q-8-50 0-84M880 262q8-60 0-100M910 262q-4-40 6-60"/></g><ellipse cx="330" cy="146" rx="30" ry="37" fill="#ff7d9c"/><ellipse cx="880" cy="128" rx="32" ry="40" fill="#ffd75e"/><ellipse cx="920" cy="172" rx="26" ry="32" fill="#7fd0c4"/>', front: cottage('#fff0d8', '#d5476c', '#4766b8') },
  baby: { name: ['Geboorte', 'New baby', 'Geburt', 'Naissance', 'Nacimiento'], icon: '🍼', face: 'baby', ink: '#27264f', accent: '#7d1f4a', light: true,
    sky: ['#dcebfb', '#e6ebfb', '#f0eaf8', '#f9eaf0', '#fdeee4'], moon: ['#fdf8ff', '#e8daf9', '#cdb8ee'], fall: 'feathers', stars: false,
    hills: ['#8fbce2', '#b3d3ec', '#d8e9f5'], draw: ['stork', 'pram', 'pacifier', 'bear', 'heart', 'duck', 'star', 'moon'],
    land: `<path d="M760 292v-96M950 292v-96" stroke="#8a6a52" stroke-width="8" stroke-linecap="round"/><path d="M760 200q95 26 190 0" fill="none" stroke="#5f7f9c" stroke-width="3"/><path d="M782 206h12q9 12 18 0h12l14 18-14 10v26q-21 14-42 0V234l-14-10z" fill="#ef9fb2"/><path d="M838 210h12q9 12 18 0h12l14 18-14 10v26q-21 14-42 0V238l-14-10z" fill="#ffffff"/><path d="M894 206h12q9 12 18 0h12l14 18-14 10v26q-21 14-42 0V234l-14-10z" fill="#f6c65f"/>` + round(350, 268, 1, '#a9d6b5') + round(414, 262, .7, '#c3e4c8'),
    front: cottage('#fffaf0', '#d5607f', '#4f86b8') + '<g transform="translate(566 82) scale(.32)"><path d="M184 208v98M222 208v98" stroke="#e8663c" stroke-width="12"/><path d="M150 196c-30-34-2-66-8-116" fill="none" stroke="#fff" stroke-width="40" stroke-linecap="round"/><path d="M128 186c-6-46 50-62 96-50 34 8 58 26 92 20-10 44-56 72-108 72-46 0-76-14-80-42z" fill="#fff"/><path d="M186 162c40-16 86-2 130-6-12 38-54 58-90 50-24-6-40-22-40-44z" fill="#33414f"/><circle cx="142" cy="62" r="34" fill="#fff"/><path d="M118 46L18 76l100 18z" fill="#e8663c"/><circle cx="138" cy="54" r="8" fill="#26170f"/></g>' },
  wedding: { name: ['Bruiloft', 'Wedding', 'Hochzeit', 'Mariage', 'Boda'], icon: '💍', face: 'rings', ink: '#3f1f2c', accent: '#7a2142', light: true,
    sky: ['#fdf8ef', '#fbf1e6', '#f9e9e0', '#f6e0d9', '#f3d7d2'], moon: ['#f6fbf2', '#dbead2', '#b7d1aa'], fall: 'petals', stars: false,
    hills: ['#a9c79a', '#c3dab5', '#dfecd5'], draw: ['rings', 'flowers', 'church', 'heart', 'champagne', 'butterfly', 'bell', 'cake'],
    land: round(340, 268, 1, '#f7c4d0') + round(410, 262, .7, '#ffffff') + round(800, 266, .8, '#ffffff') + round(866, 270, 1.1, '#f7c4d0'),
    front: '<path d="M534 330V250a68 68 0 01136 0v80" fill="none" stroke="#fff" stroke-width="13"/><path d="M546 330V252a56 56 0 01112 0v78" fill="none" stroke="#dfe8d4" stroke-width="5"/><circle cx="534" cy="246" r="14" fill="#7fae6c"/><circle cx="540" cy="216" r="16" fill="#f3a3b5"/><circle cx="556" cy="196" r="13" fill="#7fae6c"/><circle cx="574" cy="186" r="17" fill="#e8566d"/><circle cx="602" cy="180" r="17" fill="#f7c4d0"/><circle cx="630" cy="186" r="17" fill="#e8566d"/><circle cx="648" cy="198" r="13" fill="#7fae6c"/><circle cx="664" cy="216" r="16" fill="#f3a3b5"/><circle cx="670" cy="246" r="14" fill="#7fae6c"/><circle cx="530" cy="268" r="10" fill="#f7c4d0"/><circle cx="674" cy="268" r="10" fill="#f7c4d0"/><path d="M602 262c-26-17-26-36-12-38 6-1 11 3 12 8 1-5 6-9 12-8 14 2 14 21-12 38z" fill="#d8314a"/>' },
  love: { name: ['Liefde', 'Love', 'Liebe', 'Amour', 'Amor'], icon: '❤️', face: 'heart', ink: '#fff0ea', accent: '#ffc4b3',
    sky: ['#2a0a1c', '#4a1029', '#6d1a36', '#832740', '#8a2b45'], moon: ['#ffe9de', '#ffcdbd', '#f7ab9c'], fall: 'hearts', stars: true,
    hills: ['#b9596a', '#8c3a50', '#5e2138'], draw: ['heart', 'flowers', 'ring', 'butterfly', 'star', 'envelope', 'cup'],
    land: round(350, 268, 1, '#e58a93') + round(410, 262, .7, '#f3a9ab') + round(850, 268, 1.1, '#e58a93'), front: cottage('#ffe2d6', '#5e2138', '#d8314a') },
  graduation: { name: ['Geslaagd', 'Graduation', 'Abschluss', 'Diplôme', 'Graduación'], icon: '🎓', face: 'scholar', ink: '#f6fbef', accent: '#ffe07a',
    sky: ['#0b2418', '#113322', '#18432d', '#1f5037', '#235a3c'], moon: ['#fefce8', '#f2ecb0', '#dfd37a'], fall: 'confetti', stars: false,
    hills: ['#4c8f63', '#357350', '#1c4a32'], draw: ['gradcap', 'diploma', 'backpack', 'trophy', 'star', 'books', 'champagne', 'rocket'],
    land: '<path d="M300 150q150 74 300 26M650 168q150 62 296-22" fill="none" stroke="#f6fbef" stroke-width="4"/><g><path d="M340 168l34 8-24 30zM470 196l36-2-20 32zM730 186l34 4-20 30zM850 184l34-12-8 34z" fill="#ffe07a"/><path d="M404 184l36 6-22 30zM536 192l34-6-14 32zM790 190l34-4-16 32zM904 166l30-16-2 34z" fill="#ef5f86"/></g>',
    front: cottage('#fff0d8', '#d93a2b', '#4766b8') },
  getwell: { name: ['Beterschap', 'Get well', 'Gute Besserung', 'Guéris vite', 'Mejórate'], icon: '🌞', face: 'sunny', ink: '#3a2606', accent: '#7a2a08', light: true,
    sky: ['#ffe69a', '#ffebae', '#fff0c2', '#fff4d4', '#fff8e6'], moon: ['#eefaff', '#c4e8f8', '#97cfec'], fall: 'bubbles', stars: false,
    hills: ['#8cc77c', '#a9d894', '#c9e9b5'], draw: ['plaster', 'flowers', 'soup', 'sun', 'bear', 'doctor', 'rainbow', 'cup'],
    land: '<g fill="none" stroke-width="17"><path d="M690 330a150 150 0 01300 0" stroke="#ea6a5a"/><path d="M707 330a133 133 0 01266 0" stroke="#f6bd4f"/><path d="M724 330a116 116 0 01232 0" stroke="#5fae5a"/><path d="M741 330a99 99 0 01198 0" stroke="#4f8fc4"/></g>' + round(350, 268, 1, '#5fae5a') + round(414, 262, .7, '#8cc77c'),
    front: cottage('#fffaf0', '#e8663c', '#3aa99b') },
  spring: { name: ['Lente', 'Spring', 'Frühling', 'Printemps', 'Primavera'], icon: '🌷', face: 'flower', ink: '#17382c', accent: '#7a1832', light: true,
    sky: ['#bce5f9', '#c8eaf5', '#d5efec', '#e6f5dd', '#eff7cf'], moon: ['#fff3b0', '#ffe07a', '#ffd053'], fall: 'petals', stars: false,
    hills: ['#7dbb6c', '#9ccf86', '#b9e09f'], draw: ['flowers', 'butterfly', 'sun', 'bee', 'bird', 'rainbow', 'bike'],
    land: round(350, 270, 1, '#f4a9bd') + round(420, 264, .7, '#f8c3cf') + round(860, 270, 1.1, '#f4a9bd'), front: cottage('#fffaf0', '#d95f43', '#3f7fa6') },
  night: { name: ['Sterrennacht', 'Starry night', 'Sternennacht', 'Nuit étoilée', 'Noche estrellada'], icon: '🌙', face: 'moon', ink: '#f1f4ff', accent: '#a9c8ff',
    sky: ['#05060f', '#0b1230', '#14214b', '#1f3163', '#2a3f74'], moon: ['#ffffff', '#e6ebf8', '#c6d0ea'], fall: 'none', stars: true,
    hills: ['#1d2f5c', '#152449', '#0d1834'], draw: ['moon', 'star', 'owl', 'bear', 'house', 'rocket', 'book'],
    land: pine(340, 264, 1.1, '#101d3f') + pine(420, 262, .7, '#101d3f') + pine(860, 262, 1, '#101d3f'), front: cottage('#33498c', '#0d1834', '#0d1834') },
  newyear: { name: ['Nieuwjaar', 'New Year', 'Neujahr', 'Nouvel An', 'Año Nuevo'], icon: '🎆', face: 'clock', ink: '#fff6e6', accent: '#ffd75e',
    sky: ['#07061a', '#140f3a', '#271a5c', '#3a2270', '#462a7c'], moon: ['#fffbe8', '#ffe9b0', '#ffd27a'], fall: 'confetti', stars: true,
    hills: ['#3b3580', '#28245f', '#17153d'], draw: ['fireworks', 'champagne', 'clock', 'star', 'music', 'rocket', 'heart'],
    land: '<g fill="none" stroke-width="7" stroke-linecap="round"><path class="spark" stroke="#ffd75e" d="M300 74V44M300 116v30M264 95h-30M336 95h30M274 69l-21-21M326 121l21 21M326 69l21-21M274 121l-21 21"/><path class="spark" stroke="#ff7d9c" d="M900 94V64M900 136v30M864 115h-30M936 115h30M874 89l-21-21M926 141l21 21M926 89l21-21M874 141l-21 21"/><path class="spark" stroke="#7fd0c4" d="M760 34V14M760 66v20M736 50h-20M784 50h20M743 33l-14-14M777 67l14 14M777 33l14-14M743 67l-14 14"/></g>', front: cottage('#4b3f96', '#fff6e6', '#ef5f86') },
  memory: { name: ['In gedachten', 'In memory', 'In Gedenken', 'En souvenir', 'En recuerdo'], icon: '🕯️', face: 'candle', ink: '#f7f3ea', accent: '#f5d595',
    sky: ['#12161f', '#1b2431', '#28364a', '#35455a', '#3d4d61'], moon: ['#fff6df', '#f3deb0', '#dcc089'], fall: 'lights', stars: true,
    hills: ['#5b7084', '#3f5266', '#27364a'], draw: ['candle', 'star', 'butterfly', 'flowers', 'bird', 'heart', 'leaf'],
    land: pine(350, 266, 1, '#1e2b3b') + pine(424, 262, .7, '#1e2b3b') + pine(850, 262, 1.1, '#1e2b3b'), front: cottage('#1e2b3b', '#131c28', '#5b7084') }
};
const LANGS = ['nl', 'en', 'de', 'fr', 'es'];

// The letters a poem can be written in. The files are in fonts/. size: how large it looks next to the first one.
const SERIF = '"Iowan Old Style","Palatino Linotype",Palatino,"Noto Serif",Georgia,serif';
const FONTS = {
  book: { range: '400 800', weight: 800, text: 500, size: 1, rest: SERIF },
  hand: { range: '500 700', weight: 700, text: 600, size: 1.16, rest: '"Segoe Script","Bradley Hand",cursive' },
  play: { range: '500 800', weight: 800, text: 600, size: .92, rest: '"Comic Sans MS",system-ui,sans-serif' },
  fairy: { range: '700', weight: 700, text: 700, size: 1.02, rest: SERIF },
  type: { range: '700', weight: 700, text: 700, size: .82, rest: '"Courier New",monospace' }
};
// One @font-face for each font a poem needs. where turns a name into an address.
const faces = (names, where) => names.map(n => `@font-face{font-family:Gedicht${n};src:url(${where(n)}) format("woff2");font-weight:${FONTS[n].range};font-display:swap}`).join('\n');
const fontsOf = p => [...new Set([p.font, ...(p.name || p.to || signed(p) ? ['hand'] : [])])];
// Names stand under the verses as soon as more than one person wrote them.
const signed = p => new Set(p.verses.map(v => v.by || '')).size > 1;

// A music box tune for each mood, all in the public domain: notes with their length in beats, one chord for each bar.
const TUNES = {
  // Jingle Bells, James Lord Pierpont, 1857
  christmas: { speed: 168, bar: 4, notes: 'E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2 E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 G5 G5 F5 D5 C5:4', chords: 'C C C C F C G G C C C C F C G C' },
  // Jolly Old Saint Nicholas, around 1865
  sinterklaas: { speed: 138, bar: 4, notes: 'E5 E5 E5 E5 D5 D5 D5:2 C5 C5 C5 C5 E5:4 A4 A4 A4 A4 G4 G4 C5:2 D5 C5 D5 E5 D5:4 E5 E5 E5 E5 D5 D5 D5:2 C5 C5 C5 C5 E5:4 A4 A4 A4 A4 G4 G4 C5:2 D5 D5 E5 D5 C5:4', chords: 'C G a C F C G G C G a C F C G C' },
  // Ah! vous dirai-je, maman (Twinkle, twinkle), French tune, 1761
  baby: { speed: 112, bar: 2, notes: 'C5 C5 G5 G5 A5 A5 G5:2 F5 F5 E5 E5 D5 D5 C5:2 G5 G5 F5 F5 E5 E5 D5:2 G5 G5 F5 F5 E5 E5 D5:2 C5 C5 G5 G5 A5 A5 G5:2 F5 F5 E5 E5 D5 D5 C5:2', chords: 'C C F C F C G C C F C G C F C G C C F C F C G C' },
  // Bridal Chorus, Richard Wagner, 1850
  wedding: { speed: 84, bar: 2, notes: 'G4 C5:.75 C5:.25 C5:2 G4 D5:.75 B4:.25 C5:2 G4 C5:.75 F5:.25 F5 E5:.75 D5:.25 C5 B4:.75 C5:.25 D5:2 G4 C5:.75 C5:.25 C5:2 G4 D5:.75 B4:.25 C5:2 G4 C5:.75 E5:.25 G5 E5:.75 C5:.25 A4 D5:.75 E5:.25 C5:2', chords: 'C C G C C F C G C C G C C C F C' },
  // For He's a Jolly Good Fellow (Malbrough), French tune, around 1709
  graduation: { speed: 204, bar: 3, lead: 1, notes: 'C5 E5:2 E5 E5 D5 E5 F5:3 E5:2 E5 D5:2 D5 D5 C5 D5 E5:3 C5:2 D5 E5:2 E5 E5 D5 E5 F5:3 A5:2 A5 G5 G5 G5 F5:2 D5 C5:3 C5:2', chords: 'C C F C G G C C C C F F C G C C' },
  // Morning Mood, from Peer Gynt, Edvard Grieg, 1875
  getwell: { speed: 148, bar: 3, notes: 'G5 E5 D5 C5 D5 E5 G5 E5 D5 C5 D5:.5 E5:.5 D5:.5 E5:.5 G5 E5 G5 A5 E5 A5 G5 E5 D5 C5:3 G5 E5 D5 C5 D5 E5 G5 E5 D5 C5 D5:.5 E5:.5 D5:.5 E5:.5 G5 E5 G5 A5 E5 A5 G5 E5 D5 C5:3', chords: 'C C C C C a C C C a C a C a G C' },
  // Good Morning to All, Patty and Mildred Hill, 1893
  birthday: { speed: 116, bar: 3, lead: 1, notes: 'G4:.75 G4:.25 A4 G4 C5 B4:2 G4:.75 G4:.25 A4 G4 D5 C5:2 G4:.75 G4:.25 G5 E5 C5 B4 A4 F5:.75 F5:.25 E5 C5 D5 C5:3', chords: 'C G G C C F C C' },
  // Canon, Johann Pachelbel, around 1690
  love: { speed: 88, bar: 2, notes: 'E5:2 D5:2 C5:2 B4:2 A4:2 G4:2 A4:2 B4:2 C5:2 B4:2 A4:2 G4:2 F4:2 E4:2 F4:2 D4:2 E5:2 D5:2 C5:2 B4:2 A4:2 G4:2 A4:2 B4:2', chords: 'C G a e F C F G C G a e F C F G C G a e F C F G' },
  // Lullaby, Johannes Brahms, 1868
  night: { speed: 84, bar: 3, lead: 1, notes: 'E5:.5 E5:.5 G5:1.5 E5:.5 E5 G5:2 E5:.5 G5:.5 C6 B5:1.5 A5:.5 A5 G5 D5:.5 E5:.5 F5 D5 D5:.5 E5:.5 F5:2 D5:.5 F5:.5 B5:.5 A5:.5 G5 B5 C6:2 C5:.5 C5:.5 C6:2 A5:.5 F5:.5 G5:2 E5:.5 C5:.5 F5 G5 A5 G5:2 C5:.5 C5:.5 C6:2 A5:.5 F5:.5 G5:2 E5:.5 C5:.5 F5 E5 D5 C5:2', chords: 'C C F C G G G C F C F C F C G C' },
  // Spring, from The Four Seasons, Antonio Vivaldi, 1725
  spring: { speed: 112, bar: 4, lead: 1, notes: 'C5 E5 E5 E5 D5:.5 C5:.5 G5:3 G5:.5 F5:.5 E5 E5 E5 D5:.5 C5:.5 G5:3 G5:.5 F5:.5 E5 F5:.5 G5:.5 F5 E5 D5:3 C5 E5 E5 E5 D5:.5 C5:.5 G5:3 G5:.5 F5:.5 E5 F5:.5 G5:.5 F5 D5 C5:3', chords: 'C C C C C G C C G C' },
  // Auld Lang Syne, Scottish tune, 1799
  newyear: { speed: 104, bar: 4, lead: 1, notes: 'G4 C5:1.5 C5:.5 C5 E5 D5:1.5 C5:.5 D5 E5 C5:1.5 C5:.5 E5 G5 A5:3 A5 G5:1.5 E5:.5 E5 C5 D5:1.5 C5:.5 D5 E5 C5:1.5 A4:.5 A4 G4 C5:3 A5 G5:1.5 E5:.5 E5 C5 D5:1.5 C5:.5 D5 A5 G5:1.5 E5:.5 E5 G5 A5:3 C6 G5:1.5 E5:.5 E5 C5 D5:1.5 C5:.5 D5 E5 C5:1.5 A4:.5 A4 G4 C5:3', chords: 'C G C F C G F C C G C F C G F C' },
  // Amazing Grace, New Britain, 1829
  memory: { speed: 78, bar: 3, lead: 1, notes: 'G4 C5:2 E5:.5 C5:.5 E5:2 D5 C5:2 A4 G4:2 G4 C5:2 E5:.5 C5:.5 E5:2 D5 G5:3 G5:2 E5 G5:1.5 E5:.5 G5:.5 E5:.5 C5:2 G4 A4:1.5 C5:.5 C5:.5 A4:.5 G4:2 G4 C5:2 E5:.5 C5:.5 E5:2 D5 C5:3 C5:2', chords: 'C C F C C a G G C C F C C G C C' }
};

const WORDS = {
  nl: { read: 'Lees het gedicht', bite: 'Neem een hap van de burger', again: 'Op! Nog een burger', make: 'Maak zelf een gedicht', by: 'Geschreven door een bezoeker, niet door deze site.', title: 'Een gedicht', you: 'Een gedicht voor jou', to: 'Voor', unwrap: 'Tik om uit te pakken', play: 'Lees voor', pause: 'Stop met voorlezen', back: 'Stuur een gedicht terug', music: 'Speeldoosje aan', hush: 'Speeldoosje uit' },
  en: { read: 'Read the poem', bite: 'Take a bite of the burger', again: 'All gone! Another burger', make: 'Make your own poem', by: 'Written by a visitor, not by this site.', title: 'A poem', you: 'A poem for you', to: 'For', unwrap: 'Tap to unwrap', play: 'Read aloud', pause: 'Stop reading', back: 'Send a poem back', music: 'Music box on', hush: 'Music box off' },
  de: { read: 'Gedicht lesen', bite: 'Beiß in den Burger', again: 'Alles weg! Noch ein Burger', make: 'Mach dein eigenes Gedicht', by: 'Von einem Besucher geschrieben, nicht von dieser Website.', title: 'Ein Gedicht', you: 'Ein Gedicht für dich', to: 'Für', unwrap: 'Tippe zum Auspacken', play: 'Vorlesen', pause: 'Vorlesen beenden', back: 'Schick ein Gedicht zurück', music: 'Spieluhr an', hush: 'Spieluhr aus' },
  fr: { read: 'Lire le poème', bite: 'Croque dans le burger', again: 'Tout mangé ! Encore un burger', make: 'Crée ton propre poème', by: 'Écrit par un visiteur, pas par ce site.', title: 'Un poème', you: 'Un poème pour toi', to: 'Pour', unwrap: 'Touche pour déballer', play: 'Lire à voix haute', pause: 'Arrêter la lecture', back: 'Réponds par un poème', music: 'Boîte à musique', hush: 'Couper la musique' },
  es: { read: 'Leer el poema', bite: 'Dale un mordisco a la hamburguesa', again: '¡Se acabó! Otra hamburguesa', make: 'Crea tu propio poema', by: 'Escrito por un visitante, no por este sitio.', title: 'Un poema', you: 'Un poema para ti', to: 'Para', unwrap: 'Toca para desenvolver', play: 'Leer en voz alta', pause: 'Dejar de leer', back: 'Responde con un poema', music: 'Caja de música', hush: 'Parar la música' }
};
// Where the maker lives in each language, seen from the main folder.
const MAKER = { nl: 'maak/', en: 'en/', de: 'de/', fr: 'fr/', es: 'es/' };

const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

// Which language a text is in, by its small words.
const SMALL = {
  nl: 'de het een en van ik je jij hij zij wij dat die niet met voor op is was zijn jou mijn naar maar ook aan er om toen dan nog wel weer heb hebt heeft ben bent jouw ons al bij uit wat',
  en: 'the a and of i you he she we that this not with for on is was are your my to but also at in it be have has do does me us our from what when so all they them him her',
  de: 'der die das ein eine und von ich du er sie wir nicht mit für auf ist war sind dich dir mein dein nach aber auch an es im zum zur dem den noch hat hast bin bist uns was wenn so',
  fr: 'le la les un une et de je tu il elle nous que qui ne pas avec pour sur est était sont ton ta mon ma tes mes mais aussi à dans du des au aux ce se plus tout son sa quand toi moi',
  es: 'el la los las un una y de yo tú él ella que no con para en es era son tu mi tus mis pero también al del se lo por más todo su cuando ti como muy este esta eres soy'
};
const SMALL_SETS = Object.fromEntries(LANGS.map(l => [l, new Set(SMALL[l].split(' '))]));
function detect(text, otherwise) {
  const count = Object.fromEntries(LANGS.map(l => [l, 0]));
  for (const w of text.toLowerCase().match(/\p{L}+/gu) || []) for (const l of LANGS) if (SMALL_SETS[l].has(w)) count[l]++;
  const best = LANGS.reduce((a, b) => count[b] > count[a] ? b : a, LANGS.includes(otherwise) ? otherwise : 'nl');
  return count[best] ? best : otherwise;
}

// The words of all drawings, per language: whole words and beginnings of words.
const simple = t => t.toLowerCase().normalize('NFD').replace(/n\u0303/g, 'ñ').replace(/\p{M}/gu, '').replace(/œ/g, 'oe').replace(/ß/g, 'ss');
const nameOf = (id, lang) => { const n = DRAWINGS[id].words.split('|')[LANGS.indexOf(lang)].split(',')[0].replace('*', ''); return n[0].toUpperCase() + n.slice(1); };
const LEXICON = Object.fromEntries(LANGS.map(l => [l, { whole: new Map(), start: new Map() }]));
Object.entries(DRAWINGS).forEach(([id, d]) => d.words.split('|').forEach((list, i) => list.split(',').forEach(w => {
  const open = w.endsWith('*'), key = simple(w.replace('*', '')).replace(/[^\p{L}\p{N}]+/gu, ' '), box = LEXICON[LANGS[i]][open ? 'start' : 'whole'];
  if (!box.has(key)) box.set(key, id);
})));
// Every word in a line that has a drawing, with its place in the line.
function spot(line, lang) {
  const tokens = [...line.matchAll(/[\p{L}\p{M}\p{N}]+/gu)].map(m => ({ word: simple(m[0]), at: m.index, end: m.index + m[0].length })), found = [], { whole, start } = LEXICON[lang];
  for (let i = 0; i < tokens.length; i++) for (let n = Math.min(3, tokens.length - i); n > 0; n--) {
    const words = tokens.slice(i, i + n).map(t => t.word).join(' ');
    let id = whole.get(words);
    for (let k = words.length; !id && k > 1; k--) id = start.get(words.slice(0, k));
    if (id && (n === 1 || words.includes(' ') && (whole.has(words) || [...start.keys()].some(s => s.includes(' ') && words.startsWith(s))))) { found.push({ id, at: tokens[i].at, end: tokens[i + n - 1].end, size: words.length }); i += n - 1; break; }
  }
  return found;
}
// In a poem for somebody who died no cake or fireworks turn up by themselves. Somebody who wants them can still pick them.
const LOUD = ['plaster', 'beer', 'ghost', 'pumpkin', 'dino', 'cake', 'balloons', 'champagne', 'fireworks', 'present', 'burger', 'fries', 'pizza', 'lollipop', 'candycane', 'trophy', 'coins', 'game', 'skate', 'unicorn'];
const fitting = (id, theme) => theme !== 'memory' || !LOUD.includes(id);
// The unused drawing with the longest matching word, as long words say most. Otherwise the next one that suits the theme.
function suggest(lines, theme, used, lang) {
  const hits = l => lines.flatMap(x => spot(x, l)).filter(h => fitting(h.id, theme)).sort((a, b) => b.size - a.size).map(h => h.id), mine = hits(lang), draw = THEMES[theme].draw;
  return mine.find(n => !used.includes(n)) || draw.find(n => !used.includes(n)) || mine[0] || draw[used.length % draw.length];
}

// Makes a safe, complete poem from whatever comes in: a file, a link, or the form.
function tidy(raw) {
  const p = raw && typeof raw === 'object' ? raw : {};
  const text = (v, max) => typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b-\u001f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, max) : '';
  const theme = has(THEMES, p.theme) ? p.theme : 'christmas', used = [];
  const all = Array.isArray(p.verses) ? p.verses.map(v => v && Array.isArray(v.lines) ? v.lines.join(' ') : '').join(' ') : '';
  const lang = LANGS.includes(p.lang) ? p.lang : detect(all.slice(0, 5000), 'nl');
  const verses = (Array.isArray(p.verses) ? p.verses : []).slice(0, 60).map(v => {
    const lines = (Array.isArray(v && v.lines) ? v.lines : []).slice(0, 30).map(l => text(l, 300)).filter(Boolean);
    let drawing = v && typeof v.drawing === 'string' ? text(v.drawing, 16) : null;
    // Besides our own drawings only an emoji, so no text can hide here.
    if (drawing && !has(DRAWINGS, drawing) && (!/\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(drawing) || /[\p{L}\p{N}\p{P}<>]/u.test(drawing))) drawing = null;
    if (drawing === null) drawing = suggest(lines, theme, used, lang);
    if (drawing) used.push(drawing);
    const by = v ? text(v.by, 24) : '';
    return { lines, drawing, ...(by ? { by } : {}) };
  }).filter(v => v.lines.length);
  return { title: text(p.title, 120), theme, lang, verses, closing: text(p.closing, 400), name: text(p.name, 60), to: text(p.to, 60), wrap: p.wrap === true, symbols: p.symbols === true, font: has(FONTS, p.font) ? p.font : 'book', music: p.music === true,
    // Only when they are used: a poem made from the letters of a name, and what a poem by several people needs to find its way back.
    ...(p.letters === true ? { letters: true } : {}), ...(typeof p.group === 'string' && /^[a-z0-9]{6,20}$/.test(p.group) ? { group: p.group, sender: text(p.sender, 24) } : {}) };
}

function picture(name, id) {
  if (!has(DRAWINGS, name)) return `<svg class="float" viewBox="0 0 320 300"><text x="160" y="215" text-anchor="middle" font-size="190">${esc(name)}</text></svg>`;
  const d = DRAWINGS[name];
  return `<svg${d.float ? ' class="float"' : ''} viewBox="${d.box || '0 0 320 300'}">${d.svg.replace(/\bID\b/g, 'mask' + id)}</svg>`;
}

// Puts a small drawing behind the words that have one: one in each line, and none twice in a verse.
function withSymbols(line, lang, used, id, theme) {
  const s = spot(line, lang).sort((a, b) => b.size - a.size).find(x => !used.includes(x.id) && fitting(x.id, theme));
  if (!s) return esc(line);
  used.push(s.id);
  const after = s.end + line.slice(s.end).match(/^\u202f?[.,!?…;:”“’»)]*/)[0].length;
  return `${esc(line.slice(0, s.at))}<b class="near">${esc(line.slice(s.at, after))}<i class="sym" aria-hidden="true">${picture(s.id, id)}</i></b>${esc(line.slice(after))}`;
}

// What a poem is called in a list, and what stands on its first screen: without a title the first line would come twice in a row there.
// In a poem from the letters of a name the first letter of each line stands out.
const bigFirst = html => html.replace(/^((?:<[^>]*>|&[a-z#0-9]+;|[^\p{L}\p{N}<&])*)([\p{L}\p{N}])/u, '$1<b class="first">$2</b>');

const heading = p => p.title || (p.verses[0] ? p.verses[0].lines[0] : WORDS[p.lang].title);
const cover = p => p.title || WORDS[p.lang][p.to ? 'title' : 'you'];

function body(p, credit) {
  const t = THEMES[p.theme], w = WORDS[p.lang], names = signed(p), first = p.letters ? bigFirst : x => x;
  const verses = p.verses.map((v, i) => {
    const half = Math.ceil(v.lines.length / 2), letters = v.lines.join('').length;
    const drawn = [v.drawing];
    const size = v.lines.length > 6 || letters > 260 ? ' small' : v.lines.length > 3 || letters > 130 ? ' medium' : '';
    const lines = v.lines.map((l, n) => `<span${v.lines.length > 1 && n >= half ? ` class="second${n === half ? ' gap' : ''}"` : ''}>${first(p.symbols ? withSymbols(l, p.lang, drawn, `s${i}-${n}`, p.theme) : esc(l))}</span>`).join('') + (names && v.by ? `<span class="by">${esc(v.by)}</span>` : '');
    const art = !v.drawing ? '' : v.drawing === 'burger'
      ? `<button class="art burger" type="button" aria-label="${w.bite}" data-again="${w.again}">${picture('burger', i)}</button>`
      : `<div class="art" aria-hidden="true">${picture(v.drawing, i)}</div>`;
    return `<section class="verse${size}${art ? '' : ' bare'}${i % 2 ? ' flip' : ''}${p.letters ? ' letters' : ''}"${i ? '' : ' id="poem"'}>${art}<p>${lines}</p></section>`;
  }).join('\n');
  const closing = p.closing || p.name ? `<p>${esc(p.closing).replace(/\n/g, '<br>')}${p.name ? ` <span class="name">${esc(p.name)}</span>` : ''}</p>` : '';
  const link = credit ? `<div class="credit">${credit.visitor ? `<span>${w.by}</span> ` : ''}<a href="${esc(credit.href)}">${credit.visitor && p.name ? w.back : w.make}</a></div>` : '';
  const wrap = p.wrap ? `<div id="wrap"><button type="button"><svg class="float" viewBox="0 0 320 180" aria-hidden="true"><path d="M160 92C104-24-10 6 16 78c14 40 92 34 144 14zM160 92C216-24 330 6 304 78c-14 40-92 34-144 14z" fill="${t.accent}"/><path d="M160 90C130 34 62 20 50 56c-6 24 60 38 110 34zM160 90c30-56 98-70 110-34 6 24-60 38-110 34z" fill="#000" opacity=".18"/><path d="M150 96L104 176l34-10 14 14 14-80zM170 96l46 80-34-10-14 14-14-80z" fill="${t.accent}"/><rect x="134" y="66" width="52" height="46" rx="16" fill="${t.accent}"/><rect x="134" y="66" width="52" height="46" rx="16" fill="#fff" opacity=".3"/></svg><strong>${p.to ? `${w.to} ${esc(p.to)}` : w.title}</strong><span>${w.unwrap}</span></button></div>
` : '';
  return `${wrap}<canvas id="air" aria-hidden="true" data-fall="${t.fall}" data-stars="${t.stars ? 1 : ''}"></canvas>
<main>
<header class="start"><div class="moon" aria-hidden="true"><svg viewBox="0 0 320 330">${FACE[t.face]}</svg></div>
<h1>${esc(cover(p))}</h1>${p.to ? `
<p class="to">${w.to} ${esc(p.to)}</p>` : ''}${credit && credit.top ? `
<a class="top" href="${esc(credit.href)}">${w.make}</a>` : ''}
${verses ? `<a class="more" href="#poem" aria-label="${w.read}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v16M5 13l7 7 7-7"/></svg></a>` : ''}</header>
${verses}
<footer class="end">${closing}<div class="land" aria-hidden="true"><svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice"><path d="M0 250c180-90 330-70 520-10s420 50 680-60v240H0z" fill="${t.hills[0]}"/>${t.land}<path d="M0 330c240-90 470-70 660-30s360 30 540-30v150H0z" fill="${t.hills[1]}"/>${t.front}<path d="M0 380c300-60 620-64 1200-14v54H0z" fill="${t.hills[2]}"/></svg></div>${link}</footer>
</main>${verses ? `
<button id="play" type="button" aria-label="${w.play}" title="${w.play}" data-stop="${w.pause}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="go" d="M7 4l13 8-13 8z" fill="currentColor"/><path class="halt" d="M6 5h4v14H6zM14 5h4v14h-4z" fill="currentColor"/></svg></button>` : ''}${p.music ? `
<button id="tune" type="button" aria-pressed="false" aria-label="${w.music}" title="${w.music}" data-tune='${JSON.stringify(TUNES[p.theme])}'><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="6.4" cy="18" r="3.1" fill="currentColor"/><circle cx="17.4" cy="16" r="3.1" fill="currentColor"/><path class="cut" d="M3 3l18 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>` : ''}`;
}

function style(p) {
  const t = THEMES[p.theme], f = FONTS[p.font], big = v => +(v * f.size).toFixed(3);
  return `:root{--ink:${t.ink};--accent:${t.accent};--ground:${t.hills[2]};--serif:Gedicht${p.font},${f.rest};--hand:Gedichthand,"Snell Roundhand","Segoe Script",cursive}
*{box-sizing:border-box}
html{background:${t.sky[0]};color-scheme:${t.light ? 'light' : 'dark'};scroll-behavior:smooth}
.preview{scrollbar-width:none}
body{margin:0;overflow-x:hidden;color:var(--ink);font-family:var(--serif);font-weight:${f.text};background:linear-gradient(${t.sky[0]},${t.sky[1]} 30%,${t.sky[2]} 62%,${t.sky[3]} 86%,${t.sky[4]})}
#air{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}
main{position:relative;z-index:1}
svg{display:block;width:100%;height:auto;overflow:visible}
.start{min-height:100vh;min-height:100svh;padding:1.5rem 1.25rem 5.5rem;position:relative;display:grid;place-items:center;align-content:center;text-align:center}
.moon{width:min(74vw,46vh,25rem);width:min(74vw,46svh,25rem);position:relative}
.moon::before{content:"";position:absolute;inset:-9%;border-radius:50%;background:radial-gradient(circle at 42% 38%,${t.moon[0]},${t.moon[1]} 58%,${t.moon[2]});box-shadow:0 0 60px 18px ${t.moon[1]}52,0 0 190px 80px ${t.moon[1]}29}
.moon svg{position:relative}
h1{margin:3.4rem 0 0;max-width:15em;font-weight:${f.weight};font-size:clamp(${big(2.5)}rem,${big(10.5)}vw,${big(6)}rem);line-height:1;letter-spacing:-.025em;text-wrap:balance;overflow-wrap:anywhere}
.long h1{font-size:clamp(${big(2)}rem,${big(7.5)}vw,${big(4)}rem)}
.more{position:absolute;bottom:calc(1.25rem + env(safe-area-inset-bottom));left:50%;margin-left:-1.5rem;width:3rem;height:3rem;display:grid;place-items:center;border-radius:50%;color:var(--accent)}
.more svg{width:1.6rem}
:focus-visible{outline:3px solid var(--accent);outline-offset:4px}
.verse{max-width:68rem;margin:0 auto;padding:3.5rem 1.5rem;min-height:86vh;min-height:86svh;display:grid;align-content:center;justify-items:center;gap:2.25rem}
.verse p{margin:0;max-width:17em;text-align:center;font-size:clamp(${big(1.75)}rem,${big(7.6)}vw,${big(3.4)}rem);line-height:1.2;letter-spacing:-.012em;text-wrap:balance;overflow-wrap:anywhere}
/* Smaller letters need more contrast. */.small .second{color:inherit}.medium p{font-size:clamp(${big(1.5)}rem,${big(6)}vw,${big(2.5)}rem);max-width:20em}.small p{font-size:clamp(${big(1.2)}rem,${big(4.8)}vw,${big(1.75)}rem);max-width:26em;line-height:1.35}
.verse span{display:block}.second{color:var(--accent)}.gap{margin-top:.5em}
.by{margin-top:.55em;font:700 max(1.35rem,.72em)/1.2 var(--hand)}
.letters p{text-align:left}.letters .gap{margin-top:0}.letters .second{color:inherit}.first{color:var(--accent);font-size:1.35em;font-weight:${f.weight};line-height:1}
.art{width:min(76vw,42vh,24rem);width:min(76vw,42svh,24rem)}
button.art{padding:0;border:0;background:none;color:inherit;font:inherit;cursor:pointer;border-radius:2rem;-webkit-tap-highlight-color:transparent}
@media(min-width:820px){.verse{grid-template-columns:1fr 1.25fr;align-items:center;gap:5rem}.verse p{text-align:left}.flip{grid-template-columns:1.25fr 1fr}.flip .art{order:2}.bare{grid-template-columns:1fr}.bare p{text-align:center}}
.end{position:relative;padding:5rem 1.5rem 0;text-align:center}
.end p{margin:0 auto;max-width:22em;font-size:clamp(${big(1.35)}rem,${big(5.2)}vw,${big(2)}rem);line-height:1.4;text-wrap:balance;overflow-wrap:anywhere}
.name{display:block;margin-top:.3em;color:var(--accent);font:700 clamp(2rem,11.5vw,6rem)/1.3 var(--hand);transform:rotate(-4deg)}
.long-name .name{font-size:clamp(1.6rem,7vw,3.6rem)}
.land{margin:1rem -1.5rem 0}.land svg{height:clamp(13rem,35vw,86vh);overflow:hidden}
/* Room for the round buttons, so they never lie on top of the last words. */
.credit{position:relative;margin:-2px -1.5rem 0;padding:0 1.5rem calc(5.25rem + env(safe-area-inset-bottom));text-wrap:balance;background:var(--ground);color:${p.theme === 'christmas' ? '#17382c' : t.ink};font-size:1.05rem}
.credit span{display:block}.credit a{display:inline-block;padding:.6rem .2rem;color:inherit;font-weight:700;text-underline-offset:.2em}
.to{margin:.9rem 0 0;color:var(--accent);font:700 clamp(1.5rem,6.5vw,2.8rem)/1.3 var(--hand);overflow-wrap:anywhere}
.top{position:absolute;top:calc(.6rem + env(safe-area-inset-top));right:1rem;padding:.7rem .4rem;color:inherit;font-size:1.05rem;text-underline-offset:.25em}
.near{font-weight:inherit;white-space:nowrap}.sym{display:inline-block;width:1.15em;margin:0 .08em 0 .22em;vertical-align:-.18em}.sym *{animation:none!important}
div.art{cursor:pointer;-webkit-tap-highlight-color:transparent}
#play{position:fixed;z-index:3;right:calc(1rem + env(safe-area-inset-right));bottom:calc(1rem + env(safe-area-inset-bottom));width:3.25rem;height:3.25rem;padding:.85rem;border:0;border-radius:50%;background:var(--accent);color:${t.sky[0]};cursor:pointer;display:none;box-shadow:0 4px 18px rgba(0,0,0,.3)}
.js #play,.preview #play{display:block}.halt,.on .go{display:none}.on .halt{display:inline}
#wrap{display:none}
.js #wrap{position:fixed;inset:0;z-index:9;display:block;overflow:hidden}
#wrap::before,#wrap::after{content:"";position:absolute;top:0;bottom:0;width:50.2%;background:radial-gradient(circle,${t.accent} 0 5px,transparent 6px) 0 0/54px 54px,radial-gradient(circle,${t.accent} 0 3px,transparent 4px) 27px 27px/54px 54px,${t.sky[2]};transition:transform 1.1s cubic-bezier(.7,0,.25,1)}
#wrap::before{left:0;border-right:clamp(12px,4vw,26px) solid ${t.accent}}#wrap::after{right:0;border-left:clamp(12px,4vw,26px) solid ${t.accent}}
#wrap button{position:absolute;z-index:1;inset:0;width:100%;display:grid;place-content:center;justify-items:center;border:0;background:none;color:${t.sky[0]};font:inherit;cursor:pointer;transition:opacity .35s,transform .5s}
#wrap svg{width:min(78vw,24rem);margin-bottom:-.5rem}
#wrap strong{padding:.9rem 1.6rem .3rem;background:#fffaf0;color:#1c2430;border-radius:.8rem .8rem 0 0;font-size:clamp(1.5rem,6vw,2.4rem);line-height:1.2;width:min(84vw,20rem);box-sizing:border-box;overflow-wrap:anywhere}
#wrap span{padding:.2rem 1.6rem 1rem;background:#fffaf0;color:#1c2430;border-radius:0 0 .8rem .8rem;font-size:1.1rem;width:min(84vw,20rem);box-sizing:border-box;margin-top:-1px}
#wrap.open::before{transform:translateX(-102%)}#wrap.open::after{transform:translateX(102%)}#wrap.open button{opacity:0;transform:scale(1.5)}
.wrapped{overflow:hidden}.wrapped #play,.wrapped #tune{visibility:hidden}
#tune{position:fixed;z-index:3;right:calc(5rem + env(safe-area-inset-right));bottom:calc(1rem + env(safe-area-inset-bottom));width:3.25rem;height:3.25rem;padding:.8rem;border:2px solid var(--accent);border-radius:50%;background:${t.sky[1]};color:var(--accent);cursor:pointer;display:none}
.js #tune,.preview #tune{display:block}#tune .cut{display:none}#tune[aria-pressed=true] .cut{display:inline}
.bite{opacity:0}.b1 .bite1,.b2 .bite1,.b2 .bite2,.b3 .bite1,.b3 .bite2,.b3 .bite3{opacity:1}
@media(prefers-reduced-motion:no-preference){
.beard{transform-origin:160px 200px;animation:sway 5s ease-in-out infinite}.pom{transform-origin:236px 88px;animation:sway 3.4s ease-in-out infinite}
.eye,.beat,.shake,.spark,.sail,.turn,.wing{transform-box:fill-box;transform-origin:center}.rock{transform-box:fill-box;transform-origin:50% 0;animation:rock 2.6s ease-in-out infinite}
.turn{animation:turn 24s linear infinite}.wing{animation:wing 1.4s ease-in-out infinite}.hit{animation:hit .5s ease-out}
.eye{animation:blink 5.5s infinite}.beat{animation:beat 1.8s ease-in-out infinite}.sail{animation:sway 6s ease-in-out infinite}
.more svg{animation:dip 2.2s ease-in-out infinite}.bob{animation:dip 3s ease-in-out infinite}.float{animation:float 6s ease-in-out infinite}
.shake{animation:shake 3.2s infinite}.shake:nth-child(2){animation-delay:.5s}.shake:nth-child(3){animation-delay:1s}
.spark{animation:spark 3s ease-out infinite}.spark:nth-of-type(2){animation-delay:1s}.spark:nth-of-type(3){animation-delay:1.9s}
.glow{animation:glow 4s ease-in-out infinite}.flame{transform-box:fill-box;transform-origin:50% 100%;animation:flame 2.4s ease-in-out infinite}button.art{transition:transform .18s}button.art:active{transform:scale(.95) rotate(-2deg)}
.js .art,.js .verse span,.js .end p{opacity:0;transform:translateY(34px);transition:opacity .8s,transform .9s cubic-bezier(.2,.8,.2,1)}
.js .art{transform:translateY(40px) scale(.86) rotate(-5deg)}.js .second{transition-delay:.4s}
.js .in .art,.js .in span,.js .end.in p{opacity:1;transform:none}.js .end.in .name{transform:rotate(-4deg)}}
@keyframes rock{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}
@keyframes turn{to{transform:rotate(360deg)}}
@keyframes wing{50%{transform:scaleX(.82)}}
@keyframes hit{30%{transform:scale(1.12) rotate(4deg)}60%{transform:scale(.96) rotate(-3deg)}}
@keyframes sway{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2.5deg)}}
@keyframes dip{50%{transform:translateY(7px)}}
@keyframes float{50%{transform:translateY(-9px) rotate(1.2deg)}}
@keyframes blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}
@keyframes beat{0%,40%,100%{transform:scale(1)}15%{transform:scale(1.05)}}
@keyframes shake{0%,12%,100%{transform:none}3%,9%{transform:rotate(-3deg)}6%{transform:rotate(3deg)}}
@keyframes spark{0%{transform:scale(.1);opacity:0}15%{opacity:1}60%,100%{transform:scale(1.12);opacity:0}}
@keyframes glow{50%{opacity:.72}}
@keyframes flame{25%{transform:scale(.96,1.04) skewX(1.5deg)}60%{transform:scale(1.03,.95) skewX(-1.5deg)}}`;
}

// Long titles and names get smaller letters.
const classes = p => [cover(p).length > 48 ? 'long' : '', p.name.length > 14 ? 'long-name' : ''].join(' ').trim();

// These two run inside the poem page. They get copied into downloaded pages, so they may not use anything from outside themselves.
// ring plays the tune once and gives back how long it takes.
function ring(sound, out, tune, from) {
  const step = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, beat = 60 / tune.speed, tone = n => 440 * 2 ** ((n - 69) / 12);
  const pluck = (note, at, loud, long, shape) => {
    for (const [times, part, fade] of [[1, 1, 1], [4.02, .16, .3]]) {
      const o = sound.createOscillator(), g = sound.createGain();
      o.type = shape || 'sine'; o.frequency.value = tone(note) * times;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(loud * part, at + .006); g.gain.exponentialRampToValueAtTime(.0004, at + long * fade);
      o.connect(g).connect(out); o.start(at); o.stop(at + long * fade + .02);
      if (shape) break;
    }
  };
  let at = from;
  for (const n of tune.notes.split(' ')) { const [name, size] = n.split(':'); pluck(12 + step[name[0]] + 12 * name[1], at, .34, 1.7); at += (size || 1) * beat; }
  let bar = from + (tune.lead || 0) * beat;
  for (const c of tune.chords.split(' ')) {
    const root = 48 + step[c.toUpperCase()], third = c === c.toUpperCase() ? 4 : 3, notes = [root, root + 12 + third, root + 19, root + 12 + third];
    for (let i = 0; i < tune.bar && bar + i * beat < at - .05; i++) pluck(notes[tune.bar === 3 && i === 2 ? 1 : i], bar + i * beat, i ? .07 : .16, 1.1, 'triangle');
    bar += tune.bar * beat;
  }
  return at - from;
}
function start(still, ring) {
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

  const sparks = [], party = (x, y, n) => { if (!calm) for (let i = 0; i < n; i++) { const a = R() * 6.28, v = 120 + R() * 340; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, r: 3 + R() * 5, life: 1, c: mix[Math.floor(R() * mix.length)] }); } };
  document.querySelectorAll('.art').forEach(a => a.addEventListener('click', e => {
    const b = a.getBoundingClientRect();
    party(e.clientX || b.left + b.width / 2, e.clientY || b.top + b.height / 2, 34);
    a.classList.remove('hit'); void a.offsetWidth; a.classList.add('hit');
  }));

  // Reads the poem aloud, screen by screen. Without a voice for this language it scrolls at reading speed.
  const play = document.getElementById('play'), voice = window.speechSynthesis, scenes = [...document.querySelectorAll('.start,.verse,.end')];
  let turn = 0;
  const halt = () => { turn++; stayAwake(false); if (loud) loud.gain.value = .5; if (voice) voice.cancel(); if (play) { play.classList.remove('on'); play.setAttribute('aria-label', play.title); } };
  const say = text => new Promise(done => {
    const lang = document.documentElement.lang, pause = 1100 + text.length * 62;
    const who = voice && voice.getVoices().find(v => v.lang.toLowerCase().startsWith(lang));
    if (!who || !text) return setTimeout(done, pause);
    const u = new SpeechSynthesisUtterance(text); u.voice = who; u.lang = who.lang; u.rate = .92; u.onend = () => setTimeout(done, 450); u.onerror = () => setTimeout(done, 450);
    setTimeout(done, pause * 3 + 4000); voice.speak(u);
  });
  // The music box: starts after a tap, stops when the page is out of sight, and is softer while the poem is read aloud.
  const box = document.getElementById('tune'); let sound, loud, again;
  const hush = () => { clearTimeout(again); if (sound) sound.close(); sound = null; if (box) { box.setAttribute('aria-pressed', false); box.setAttribute('aria-label', box.title); } };
  const sing = () => {
    if (!box || sound) return;
    const make = window.AudioContext || window.webkitAudioContext; if (!make) return;
    sound = new make(); loud = sound.createGain(); loud.gain.value = .5; loud.connect(sound.destination); sound.resume();
    const tune = JSON.parse(box.dataset.tune); let next = sound.currentTime + .15;
    const loop = () => { next += ring(sound, loud, tune, next); again = setTimeout(loop, (next - sound.currentTime - 1) * 1000); };
    loop(); box.setAttribute('aria-pressed', true);
  };
  const unseen = () => { if (sound) document.hidden ? sound.suspend() : sound.resume(); };
  if (box) { box.addEventListener('click', () => sound ? hush() : sing()); document.addEventListener('visibilitychange', unseen); }

  let awake; const stayAwake = async on => { try { if (on && navigator.wakeLock) awake = await navigator.wakeLock.request('screen'); else if (awake) { awake.release(); awake = null; } } catch {} };
  const read = async () => {
    if (loud) loud.gain.value = .16;
    stayAwake(true);
    const mine = ++turn; play.classList.add('on'); play.setAttribute('aria-label', play.dataset.stop);
    let from = scenes.findIndex(x => x.getBoundingClientRect().bottom > innerHeight * .5); if (from < 0 || from === scenes.length - 1) from = 0;
    for (const s of scenes.slice(from)) {
      scrollTo({ top: s.getBoundingClientRect().top + scrollY, behavior: calm ? 'auto' : 'smooth' });
      await say([...s.querySelectorAll('h1,p')].map(x => x.innerText).join('. '));
      if (mine !== turn) return;
    }
    halt();
  };
  if (play) { if (voice) voice.getVoices(); play.addEventListener('click', () => { if (play.classList.contains('on')) return halt(); sing(); read(); }); }
  // The left and right arrows turn the pages.
  const keys = e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target === document.body && document.documentElement.classList.contains('wrapped')) { e.preventDefault(); return gift.firstElementChild.click(); }
    if (e.altKey || e.ctrlKey || e.metaKey || !/^Arrow(Left|Right)$/.test(e.key) || document.documentElement.classList.contains('wrapped')) return;
    const now = scenes.findIndex(x => x.getBoundingClientRect().bottom > innerHeight * .5), to = scenes[now + (e.key === 'ArrowRight' ? 1 : -1)];
    if (to) { halt(); scrollTo({ top: to.getBoundingClientRect().top + scrollY, behavior: calm ? 'auto' : 'smooth' }); }
  };
  addEventListener('keydown', keys);
  const byHand = () => { if (play && play.classList.contains('on')) halt(); };
  addEventListener('wheel', byHand, { passive: true }); addEventListener('touchmove', byHand, { passive: true });

  const gift = document.getElementById('wrap'), main = document.querySelector('main');
  if (gift && still) gift.remove();
  else if (gift) {
    document.documentElement.classList.add('wrapped'); main.inert = true;
    gift.firstElementChild.addEventListener('click', () => {
      gift.classList.add('open'); main.inert = false; if (navigator.vibrate) navigator.vibrate([20, 40, 60]); sing(); party(innerWidth / 2, innerHeight / 2, 120);
      document.documentElement.classList.remove('wrapped'); setTimeout(() => gift.remove(), calm ? 0 : 1200);
    }, { once: true });
  }

  const sheet = document.getElementById('air'), pen = sheet.getContext('2d'), fall = sheet.dataset.fall, R = Math.random;
  const colours = { snow: ['#ffffff'], cookies: ['#c98a4b', '#a8682f', '#dba263'], confetti: ['#ffd75e', '#ff7d9c', '#7fd0c4', '#8fb4ff', '#ffffff'], hearts: ['#ff8c9c', '#ffc4b3', '#e8566d'], petals: ['#f4a9bd', '#ffffff', '#f7c4d0'], lights: ['#ffe2a6', '#f5d595'], feathers: ['#ffffff', '#9cc3ea', '#f3aebf'], bubbles: ['#4f9fcb', '#e0708c', '#3f9d72'] }[fall] || [];
  const mix = colours.length > 1 ? colours : ['#f6bd4f', '#ffffff', '#ff7d6b', '#7fd0c4'];
  const amount = !colours.length ? 0 : fall === 'snow' ? 110 : 46, small = innerWidth < 700;
  const stars = Array.from({ length: sheet.dataset.stars ? (amount ? 70 : 170) : 0 }, () => ({ x: R(), y: R(), r: .5 + R() * (amount ? 1.1 : 1.6), f: R() * 6.28 }));
  const flakes = Array.from({ length: small ? amount / 2 : amount }, () => { const z = R(); return { x: R(), y: R(), r: 1 + z * z * 3.4, f: R() * 6.28, c: colours[Math.floor(R() * colours.length)] }; });
  let w, h, last = 0, lean = 0, turns = 0, words = [];
  // What falls gets faint behind words, so it never looks like a dot on a letter.
  const written = [...document.querySelectorAll('h1,.to,.verse p,.end p')], look2 = () => { words = written.map(x => x.getBoundingClientRect()).filter(b => b.bottom > 0 && b.top < h); };
  const clear = (x, y) => { let near = 1; for (const b of words) { const d = Math.max(b.left - x, x - b.right, b.top - y, y - b.bottom, 0); near = Math.min(near, .12 + d / 36); } return near; };
  // On phones that tell how they are held, the snow drifts along.
  const tilt = e => { if (e.gamma !== null) lean += (Math.max(-40, Math.min(40, e.gamma)) - lean) * .08; };
  if (!calm && !still) addEventListener('deviceorientation', tilt);
  const fit = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight; sheet.width = w * d; sheet.height = h * d; pen.setTransform(d, 0, 0, d, 0, 0);
  };
  const dot = (x, y, r) => { pen.beginPath(); pen.arc(x, y, r, 0, 6.28); pen.fill(); };
  const draw = now => {
    if (!alive) return;
    const dt = Math.min(now - last, 50) / 1000; last = now;
    pen.clearRect(0, 0, w, h); if (turns++ % 4 === 0) look2();
    const far = scrollY / Math.max(1, document.documentElement.scrollHeight - h);
    pen.fillStyle = '#fff4dc';
    for (const s of stars) { pen.globalAlpha = (.35 + .3 * Math.sin(now / 900 + s.f)) * (1 - far * (amount ? .8 : .4)) * clear(s.x * w, s.y * h); dot(s.x * w, s.y * h, s.r); }
    for (const v of flakes) {
      if (!calm) v.y += v.r * (fall === 'lights' || fall === 'bubbles' ? -9 : fall === 'feathers' ? 10 : 17) * dt / h;
      if (!calm && lean) v.x = (v.x + lean * v.r * .35 * dt / w + 1) % 1;
      if (v.y > 1.03) { v.y = -.03; v.x = R(); } else if (v.y < -.03) { v.y = 1.03; v.x = R(); }
      const x = v.x * w + Math.sin(now / 1600 + v.f) * 14, y = v.y * h;
      pen.fillStyle = v.c; pen.globalAlpha = Math.min(.9, .35 + v.r / 8) * clear(x, y);
      if (fall === 'snow') { dot(x, y, v.r); continue; }
      if (fall === 'lights') { pen.globalAlpha *= .22; dot(x, y, v.r * 4); pen.globalAlpha *= 4; dot(x, y, v.r); continue; }
      if (fall === 'bubbles') { const b = 3 + v.r * 2.6; pen.strokeStyle = v.c; pen.lineWidth = 1.6; pen.beginPath(); pen.arc(x, y, b, 0, 6.28); pen.stroke(); pen.beginPath(); pen.arc(x, y, b * .6, 3.5, 4.4); pen.stroke(); continue; }
      pen.save(); pen.translate(x, y); pen.rotate(fall === 'feathers' ? v.f + Math.sin(now / 1300 + v.f) * .7 : v.f + now / 1400 * (v.f > 3 ? 1 : -1));
      const s = 2.5 + v.r * 1.5;
      if (fall === 'confetti') pen.fillRect(-s / 2, -s, s, s * 2 * Math.abs(Math.cos(now / 500 + v.f)));
      else if (fall === 'feathers') { pen.beginPath(); pen.moveTo(0, -s * 1.9); pen.quadraticCurveTo(s * 1.2, -s * .3, 0, s * 1.9); pen.quadraticCurveTo(-s * .9, 0, 0, -s * 1.9); pen.fill(); }
      else if (fall === 'petals') { pen.beginPath(); pen.ellipse(0, 0, s * .6, s * 1.2, 0, 0, 6.28); pen.fill(); }
      else if (fall === 'hearts') { pen.rotate(-v.f - now / 1400 * (v.f > 3 ? 1 : -1)); pen.beginPath(); pen.moveTo(0, s); pen.bezierCurveTo(-s * 2, -s * .4, -s * .7, -s * 1.6, 0, -s * .5); pen.bezierCurveTo(s * .7, -s * 1.6, s * 2, -s * .4, 0, s); pen.fill(); }
      else { pen.beginPath(); pen.ellipse(0, 0, s, s * .82, 0, 0, 6.28); pen.fill(); }
      pen.restore();
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.life -= dt / 1.3; if (s.life <= 0) { sparks.splice(i, 1); continue; }
      s.vy += 620 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      pen.fillStyle = s.c; pen.globalAlpha = Math.min(1, s.life * 2); dot(s.x, s.y, s.r);
    }
    pen.globalAlpha = 1;
    if (!calm) requestAnimationFrame(draw);
  };
  const resized = () => { fit(); if (calm) draw(0); };
  fit(); addEventListener('resize', resized);
  if (calm) draw(0); else requestAnimationFrame(draw);
  return () => { alive = false; halt(); hush(); look.disconnect(); removeEventListener('keydown', keys); removeEventListener('deviceorientation', tilt); document.removeEventListener('visibilitychange', unseen); removeEventListener('resize', resized); removeEventListener('wheel', byHand); removeEventListener('touchmove', byHand); };
}

// One complete page without any other files, ready to put online or send along.
// faces: the @font-face rules, with the fonts inside for a page that has to work alone.
function page(raw, credit, letters) {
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
<meta name="theme-color" content="${t.sky[0]}">${credit && credit.site ? `
<link rel="canonical" href="${esc(credit.site)}">
<meta property="og:url" content="${esc(credit.site)}">
<meta property="og:type" content="website">
<meta property="og:image" content="${esc(credit.site)}img/og-${p.theme}.jpg">
<meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>${t.icon}</text></svg>">
<style>
${letters ? letters + '\n' : ''}${style(p)}
</style>
<script>document.documentElement.classList.add('js')</script>
</head>
<body class="${classes(p)}">
${body(p, credit)}
<script>
(${start})(false,${ring});
</script>
</body>
</html>
`;
}

// A shared link holds the whole poem, squeezed together, after the #. Browsers never send that part to a server.
const MAX_LINK = 20000, MAX_POEM = 100000;
function short(p) {
  const by = p.verses.map(v => v.by || ''), more = [p.font, by.some(Boolean) ? by : 0, p.group || 0, p.sender || 0];
  while (more.length && (!more[more.length - 1] || more.length === 1 && p.font === 'book')) more.pop();
  return JSON.stringify([p.title, p.theme, p.lang, p.verses.map(v => [v.drawing, ...v.lines]), p.closing, p.name, p.to, (p.wrap ? 1 : 0) + (p.symbols ? 2 : 0) + (p.music ? 4 : 0) + (p.letters ? 8 : 0), ...more]);
}
async function pour(bytes, stream, max) {
  const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader(), parts = []; let size = 0;
  for (;;) {
    const { done, value } = await reader.read(); if (done) break;
    size += value.length; if (size > max) { reader.cancel(); throw new Error('too long'); }
    parts.push(value);
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}
// Older browsers can't squeeze. There the poem goes in as it is: a longer link, that opens everywhere.
const whole = bytes => { const n = bytes.length, out = new Uint8Array(n + 5 * Math.ceil(n / 65535)); for (let i = 0, at = 0; i < n; i += 65535) { const k = Math.min(65535, n - i); out.set([i + k >= n ? 1 : 0, k & 255, k >> 8, ~k & 255, ~k >> 8 & 255], at); out.set(bytes.subarray(i, i + k), at + 5); at += k + 5; } return out; };
const tool = kind => { try { return new window[kind]('deflate-raw'); } catch { return null; } };
async function toLink(raw) {
  const text = new TextEncoder().encode(short(tidy(raw))), press = tool('CompressionStream'), bytes = press ? await pour(text, press, MAX_POEM) : whole(text);
  let s = ''; bytes.forEach(b => s += String.fromCharCode(b));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
// Unpacks what was squeezed, for browsers that can't do it themselves (RFC 1951).
function unpack(d, max) {
  const out = [], bad = () => { throw new Error('broken'); }; let at = 0, bit = 0, last;
  const get = n => { let v = 0; for (let i = 0; i < n; i++) { if (at >= d.length) bad(); v |= (d[at] >> bit & 1) << i; if (++bit === 8) { bit = 0; at++; } } return v; };
  const tree = sizes => { const count = Array(16).fill(0), from = [0, 0], list = []; sizes.forEach(n => { if (n) count[n]++; }); for (let i = 1; i < 15; i++) from[i + 1] = from[i] + count[i]; sizes.forEach((n, i) => { if (n) list[from[n]++] = i; }); return { count, list }; };
  const read = t => { let code = 0, first = 0, base = 0; for (let n = 1; n < 16; n++) { code |= get(1); const c = t.count[n]; if (code - c < first) return t.list[base + code - first]; base += c; first = first + c << 1; code <<= 1; } return bad(); };
  const LONG = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], FAR = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
  do {
    last = get(1); const kind = get(2); let words, back;
    if (kind === 0) { if (bit) { bit = 0; at++; } const n = d[at] | d[at + 1] << 8; at += 4; if (at + n > d.length || out.length + n > max) bad(); for (let i = 0; i < n; i++) out.push(d[at++]); continue; }
    if (kind === 1) { words = tree(Array.from({ length: 288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)); back = tree(Array(30).fill(5)); }
    else if (kind === 2) {
      const a = get(5) + 257, b = get(5) + 1, n = get(4) + 4, order = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15], small = Array(19).fill(0), all = [];
      for (let i = 0; i < n; i++) small[order[i]] = get(3);
      const t = tree(small); while (all.length < a + b) { const k = read(t); if (k < 16) all.push(k); else { const v = k === 16 ? all[all.length - 1] : 0; for (let i = k === 16 ? 3 + get(2) : k === 17 ? 3 + get(3) : 11 + get(7); i > 0; i--) all.push(v); } }
      words = tree(all.slice(0, a)); back = tree(all.slice(a, a + b));
    } else bad();
    for (let k; (k = read(words)) !== 256;) {
      if (k < 256) out.push(k);
      else { k -= 257; if (k > 28) bad(); const n = LONG[k] + get(k < 8 || k === 28 ? 0 : (k >> 2) - 1), f = read(back), far = FAR[f] + get(f < 4 ? 0 : (f >> 1) - 1); if (!(far <= out.length)) bad(); for (let i = 0; i < n; i++) out.push(out[out.length - far]); }
      if (out.length > max) bad();
    }
  } while (!last);
  return Uint8Array.from(out);
}
// Messages and mail put things behind a link, or cut it into rows. This gives the codes it could have been, the likeliest first.
function codesIn(hash) {
  let t = hash; try { t = decodeURIComponent(t); } catch {}
  const runs = [t.replace(/\s+/g, ''), t].map(x => (x.match(/[\w-]{8,}/) || [''])[0]);
  return [...new Set(runs)].filter(Boolean);
}
async function fromLink(code) {
  if (!/^[\w-]+$/.test(code) || code.length > MAX_LINK) throw new Error('not a poem');
  const bytes = Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const press = tool('DecompressionStream'), a = JSON.parse(new TextDecoder().decode(press ? await pour(bytes, press, MAX_POEM) : unpack(bytes, MAX_POEM)));
  const p = tidy({ title: a[0], theme: a[1], lang: a[2], verses: a[3].map((v, i) => ({ drawing: v[0], lines: v.slice(1), by: Array.isArray(a[9]) ? a[9][i] : '' })), closing: a[4], name: a[5], to: a[6],
    wrap: (a[7] & 1) === 1, symbols: (a[7] & 2) === 2, music: (a[7] & 4) === 4, letters: (a[7] & 8) === 8, font: a[8], group: a[10], sender: a[11] });
  if (!p.verses.length) throw new Error('empty');
  return p;
}
