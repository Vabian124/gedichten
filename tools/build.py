"""Makes all pages from lang/, app/ and poems/: the app in every language, a page for each occasion, the rhyming dictionary pages,
the page for shared poems, the service worker, sitemap.xml, robots.txt and llms.txt.
Run it after changing something, or to use another address:  python tools/build.py https://example.com/"""
import base64, hashlib, html, json, pathlib, re, sys, zlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = (sys.argv[1] if len(sys.argv) > 1 else 'https://aalsmeer.lol/').rstrip('/') + '/'
REPO = 'https://github.com/Vabian124/gedichten'
CODES = ['nl', 'en', 'de', 'fr', 'es']
LANGS = {c: json.loads((ROOT / 'lang' / f'{c}.json').read_text('utf-8')) for c in CODES}
MOODS = ['christmas', 'sinterklaas', 'birthday', 'baby', 'wedding', 'love', 'graduation', 'getwell', 'spring', 'night', 'newyear', 'memory']
e = html.escape
data = lambda d: json.dumps(d, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
stamp = lambda f: hashlib.sha256((ROOT / f).read_bytes()).hexdigest()[:8]
FILES = {}
def asset(f):
    """The address of a file from the main folder. A new version gets a new address, because browsers keep files for weeks."""
    FILES[f] = f + '?v=' + stamp(f)
    return FILES[f]

# The moods, faces and drawings live in the scripts. These lines read them from there.
engine, drawn = (ROOT / 'app/engine.js').read_text('utf-8'), (ROOT / 'app/drawings.js').read_text('utf-8')
FACE = dict(re.findall(r"^  (\w+): '(<.*)',?$", engine.split('const pine')[0], re.M))
one = lambda s, k: re.search(rf"\b{k}: '([^']*)'", s)[1]
many = lambda s, k: re.findall(r"'([^']*)'", re.search(rf"\b{k}: \[([^\]]*)\]", s)[1])
THEME = {}
for m in MOODS:
    s = re.search(rf"\n  {m}: {{(.*?)\n(?:  \w+: {{|}};)", engine, re.S)[1]
    THEME[m] = {k: many(s, k) for k in ('name', 'sky', 'moon', 'hills')} | {k: one(s, k) for k in ('ink', 'accent', 'face')} | {'light': 'light: true' in s}
DRAW = {k: (b or '0 0 320 300', s) for k, b, s in re.findall(r"^  '?([\w-]+)'?: {(?:(?!^  '?[\w-]+'?: {).)*?(?:box: '([^']*)'(?:(?!^  '?[\w-]+'?: {).)*?)?svg: '(.*?)' }", drawn, re.M | re.S)}
def drawing(name, n=0): return f'<svg viewBox="{DRAW[name][0]}" aria-hidden="true">{re.sub(r"\bID\b", f"d{n}{name}", DRAW[name][1])}</svg>'
face = lambda m: f'<i class="moon" data-moon="{m}" aria-hidden="true"><svg viewBox="0 0 320 330"><use href="#face-{THEME[m]["face"]}"/></svg></i>'
SPRITES = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + ''.join(f'<symbol id="face-{k}" viewBox="0 0 320 330" overflow="visible">{v}</symbol>' for k, v in FACE.items()) + '</defs></svg>'
MOOD_CSS = ''.join(f'[data-mood={m}],[data-moon={m}]{{' + (f'color-scheme:{"light" if t["light"] else "dark"};--on:{"#fff" if t["light"] else t["sky"][0]};') + ''.join(f'--s{i}:{c};' for i, c in enumerate(t['sky'])) + ''.join(f'--m{i}:{c};' for i, c in enumerate(t['moon'])) + ''.join(f'--h{i}:{c};' for i, c in enumerate(t['hills'])) + f'--ink:{t["ink"]};--accent:{t["accent"]}}}' for m, t in THEME.items())

# Runs before the page is painted: which part is open, and which mood goes with the season or with the poem somebody is working on.
BOOT = '''(r=>{r.classList.add('js');const h=location.hash.slice(1),v=h.split('-')[0];r.dataset.view=/=/.test(h)?'make':['make','ideas','rhymes','poems','help'].includes(v)?v:'start';r.dataset.step=v==='make'&&h.slice(5)||'occasion';
if(matchMedia('(display-mode:standalone)').matches||navigator.standalone)r.classList.add('installed');
const d=new Date,n=(d.getMonth()+1)*100+d.getDate();let m=n<111||n>1228?'newyear':n<215?'love':n<901?'spring':n<1111?'night':n<1206?SAINT:'christmas';
try{const a=JSON.parse(localStorage.gedichten||'null');m=a&&a.mood||m}catch{}r.dataset.season=m;if(!r.dataset.fixed)r.dataset.mood=m})(document.documentElement)'''.replace('\n', '')
boot = lambda lang: BOOT.replace('SAINT', "'sinterklaas'" if lang in ('nl', 'de', 'fr') else "'night'")
sha = lambda s: "'sha256-" + base64.b64encode(hashlib.sha256(s.encode()).digest()).decode() + "'"

LINE = {
    'home': '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/>',
    'idea': '<path d="M9 17h6M10 20h4M8.5 14.5A6 6 0 1 1 15.5 14.500c-.6.5-.9 1.200-.9 2.500H9.400c0-1.300-.3-2-.9-2.500z"/>',
    'pen': '<path d="M4 20l1.200-4.800L16.500 3.900a1.500 1.500 0 0 1 2.100 0l1.500 1.500a1.500 1.500 0 0 1 0 2.100L8.800 18.800zM14.500 6l3.500 3.500"/>',
    'rhyme': '<path d="M4 7.500C6 4 9 4 11 7.500S16 11 20 7.500M4 16.500C6 13 9 13 11 16.500S16 20 20 16.500"/>',
    'saved': '<path d="M5 4.500A1.500 1.500 0 0 1 6.500 3H18v18H6.500A1.500 1.500 0 0 1 5 19.500zM5 18a1.500 1.500 0 0 1 1.500-1.500H18M9 7.500h5"/>',
    'help': '<circle cx="12" cy="12" r="9"/><path d="M9.300 9.300a2.800 2.800 0 1 1 4 2.500c-.9.400-1.300 1-1.300 2M12 17.200v.1"/>',
    'link': '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>',
    'code': '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2M20 14v2M14 20v-1M17 17h3v3"/>',
    'card': '<path d="M12 5.500L4 3.500v15l8 2 8-2v-15zM12 5.500v15"/>',
    'film': '<rect x="3.500" y="5" width="17" height="14" rx="2.500"/><path d="M10 9.200v5.600l4.800-2.800z"/>',
    'picture': '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M6 16l3.500-3.500 3 3 2-2L18 17"/><circle cx="13.500" cy="8" r="1.500"/>',
    'tag': '<circle cx="8" cy="12" r="1.600"/><path d="M11.500 8.500a5 5 0 0 1 0 7M14.500 6a8.500 8.500 0 0 1 0 12M17.500 3.700a12 12 0 0 1 0 16.600"/>',
    'file': '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',
    'install': '<path d="M12 3.500v11M7.500 10l4.500 4.500L16.500 10M4.500 16v3.500h15V16"/>',
    'globe': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3.500 6 3.500 9s-.5 6-3.500 9c-3-3-3.500-6-3.500-9s.5-6 3.500-9z"/>',
    'back': '<path d="M15 5l-7 7 7 7"/>', 'next': '<path d="M9 5l7 7-7 7"/>', 'plus': '<path d="M12 5v14M5 12h14"/>', 'close': '<path d="M6 6l12 12M18 6L6 18"/>',
    'bin': '<path d="M5 7h14M10 4h4M7 7l1 13h8l1-13M10.500 11v5M13.500 11v5"/>', 'eye': '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',
    'check': '<path d="M5 12.500l4.500 4.500L19 7.500"/>', 'window': '<rect x="3.500" y="5" width="17" height="14" rx="2"/><path d="M12 11h8.500v8H12z"/>', 'copy': '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M5 16H4V4h12v1"/>',
}
# How the card is folded: the sheet with the front on it, the half, and the card.
def folds(texts):
    heart = lambda x, y, k: f'<path class="on" d="M{x} {y}c-{4 * k}-{3 * k}-{6 * k}-{5 * k}-{6 * k}-{8 * k} 0-{4 * k} {5 * k}-{4 * k} {6 * k}-{k} {k}-{3 * k} {6 * k}-{3 * k} {6 * k} {k} 0 {3 * k}-{2 * k} {5 * k}-{6 * k} {8 * k}z"/>'
    art = ['<path d="M34 16h52v74H34z"/><path class="cut" d="M34 53h52"/><path class="go" d="M60 26c0-22 42-22 42 4v14M95 37l7 8 7-8"/>' + heart(73, 80, 1.1),
           '<path d="M26 38h68v46H26z"/><path class="cut" d="M60 38v46"/><path class="go" d="M40 60c-22 0-24-36 4-36h14M51 17l8 7-8 7"/>' + heart(77, 69, 1.2),
           '<path d="M42 24h40v56H42z"/><path d="M42 24l-8 5v56l8-5M42 80l-8 5h38l10-5"/>' + heart(62, 60, 1.6)]
    return '<ol class="folds">' + ''.join(f'<li><svg viewBox="0 0 120 100" aria-hidden="true">{a}</svg><span>{e(x)}</span></li>' for a, x in zip(art, texts)) + '</ol>'
icon = lambda n: f'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">{LINE[n]}</svg>'
GIVES = ['link', 'code', 'card', 'film', 'picture', 'tag']
HILLS = '<svg class="hills" viewBox="0 0 1200 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 96c180-70 330-60 520-6s420 40 680-50v220H0z" fill="var(--h0)"/><path d="M0 176c240-80 470-62 660-26s360 26 540-26v136H0z" fill="var(--h1)"/><path d="M0 226c300-52 620-56 1200-12v46H0z" fill="var(--h2)"/><path d="M0 250c260-26 760-20 1200-14v26H0z" fill="var(--s0)"/></svg>'

def pack(p, lang):
    """The same link as toLink() in app/engine.js makes."""
    a = [p['title'], p['theme'], lang, [[v.get('drawing'), *v['lines']] for v in p['verses']], p.get('closing', ''), p.get('name', ''), '', 2 + (4 if p.get('music') else 0)]
    c = zlib.compressobj(9, zlib.DEFLATED, -15)
    return base64.urlsafe_b64encode(c.compress(json.dumps(a, ensure_ascii=False, separators=(',', ':')).encode()) + c.flush()).decode().rstrip('=')

def head(lang, up, title, desc, url, alternates, extra='', image='img/share.png', mood=''):
    b = boot(lang)
    return f'''<!DOCTYPE html>
<html lang="{lang}"{f' data-mood="{mood}" data-fixed="1"' if mood else ' data-mood="christmas"'}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' {sha(b)}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; frame-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'">
<script>{b}</script>
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
{alternates}
<meta property="og:type" content="website">
<meta property="og:locale" content="{LANGS[lang]['locale']}">
<meta property="og:site_name" content="{e(LANGS[lang]['ui']['brand'])}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}{image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#081522">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="{e(LANGS[lang]['ui']['brand'])}">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="icon" href="{up}img/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="{up}img/icon-180.png">
<link rel="manifest" href="{up}{LANGS[lang]['path']}manifest.webmanifest">
<link rel="preload" href="{up}fonts/book.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{up}fonts/ui.woff2" as="font" type="font/woff2" crossorigin>
<style>@font-face{{font-family:Gedichtbook;src:url({up}fonts/book.woff2) format("woff2");font-weight:400 800;font-display:swap}}@font-face{{font-family:Gedichtui;src:url({up}fonts/ui.woff2) format("woff2");font-weight:400 700;font-display:swap}}{MOOD_CSS}</style>
<link rel="stylesheet" href="{up}{asset('app/maker.css')}">
{extra}</head>
'''

def hreflang(paths):
    return '\n'.join(f'<link rel="alternate" hreflang="{k}" href="{SITE}{p}">' for k, p in paths.items()) + f'\n<link rel="alternate" hreflang="x-default" href="{SITE}{paths["en"]}">'

NAV = [('start', 'home', 'navStart'), ('make', 'pen', 'navMake'), ('ideas', 'idea', 'navIdeas'), ('rhymes', 'rhyme', 'navRhyme'), ('poems', 'saved', 'navMine'), ('help', 'help', 'navHelp')]
def bars(lang, paths, app, on=''):
    """The bar at the top, and the tabs at the bottom of a phone. app: the address of the app page."""
    u = LANGS[lang]['ui']
    langs = ''.join(f'<a href="{{up}}{paths[k]}" hreflang="{k}" lang="{k}"{" aria-current=true" if k == lang else ""}>{x["name"]}</a>' for k, x in LANGS.items())
    link = lambda v, i, k: f'<a href="{app}#{v}" data-nav="{v}"{" aria-current=page" if v == on else ""}>{icon(i)}<span>{e(u[k])}</span></a>'
    return f'''<a class="skip" href="#main">{e(u['navMake'])}</a>
<header class="site">
  <a class="brand" href="{app}#start"><img src="{{up}}img/icon.svg" alt="" width="34" height="34"><span>{e(u['brand'])}</span></a>
  <nav class="links" aria-label="{e(u['menu'])}">{''.join(f'<a href="{app}#{v}" data-nav="{v}"{" aria-current=page" if v == on else ""}>{e(u[k])}</a>' for v, i, k in NAV)}</nav>
  <div class="tools"><button type="button" id="install" class="chip" hidden>{icon('install')}<span>{e(u['install'])}</span></button>
  <details class="langs"><summary aria-label="{e(u['language'])}">{icon('globe')}<span>{lang.upper()}</span></summary><div>{langs}</div></details>
  <a class="only-small round" href="{app}#help" data-nav="help" aria-label="{e(u['navHelp'])}">{icon('help')}</a></div>
</header>''', f'''<nav class="tabs" aria-label="{e(u['menu'])}">{link('start', 'home', 'navStart')}{link('ideas', 'idea', 'navIdeas')}{link('make', 'pen', 'navMake')}{link('rhymes', 'rhyme', 'navRhyme')}{link('poems', 'saved', 'tabMine')}</nav>'''

def rhyme_box(u, lang):
    pick = ''.join(f'<option value="{k}"{" selected" if k == lang else ""}>{x["name"]}</option>' for k, x in LANGS.items())
    popular = ''.join(f'<button type="button" class="chip" data-word="{e(x)}">{e(x)}</button>' for x in LANGS[lang]['rhyme']['words'][:10])
    return f'''<form id="rhyme-form" class="finder" role="search"><div><label for="rhyme-word">{e(u['rhymeWord'])}</label><input id="rhyme-word" type="search" maxlength="40" autocapitalize="off" autocomplete="off" enterkeyhint="search"></div>
<div><label for="rhyme-lang">{e(u['rhymeIn'])}</label><select id="rhyme-lang">{pick}</select></div></form>
<div class="chips" id="rhyme-popular" aria-label="{e(u['popular'])}">{popular}</div>
<div id="rhyme-out" aria-live="polite"></div>'''

def couplet(c, u, href, n):
    return f'<li><p>{e(c[0])}<br>{e(c[1])}</p><a class="chip" href="{href}" data-add="{n}">{icon("plus")}<span>{e(u["addIt"])}</span></a></li>'

NEEDED = ['drawings', 'engine', 'guard', 'polish', 'core', 'rhyme', 'rhymebox', 'maker', 'qr', 'give', 'mp4', 'voice', 'speaker', 'app', 'show']
def texts(lang, up, u, **more):
    files = {n: up + asset(f'app/{n}.js') for n in NEEDED} | {'book-' + c: up + asset(f'rhymes/{c}.csv') for c in CODES}
    return f'<script type="application/json" id="texts">{data({"lang": lang, "up": up, "app": up + LANGS[lang]["path"], "files": files, "ui": u, **more})}</script>'
script = lambda up, *names: '\n'.join(f'<script defer src="{up}{asset(f"app/{n}.js")}"></script>' for n in names)

def app_page(lang, t):
    u, url, up = t['ui'], SITE + t['path'], '../'
    example = json.loads((ROOT / 'poems' / (t['example'] + '.json')).read_text('utf-8'))
    poems = [{**p, 'lang': lang} for p in t['poems']]
    name = lambda m: THEME[m]['name'][CODES.index(lang)]
    label = lambda k, tag='label': f'<{tag} for="{k}">{e(u[k])}</{tag}>'
    check = lambda k: f'<label class="check"><input type="checkbox" id="{k}"><span>{e(u[k])}</span></label>'
    paths = {k: x['path'] for k, x in LANGS.items()}
    top, tabs = (x.replace('{up}', up) for x in bars(lang, paths, '', 'start'))
    by_mood = {p['theme']: p for p in poems} | {'christmas': example}
    cards = '\n'.join(f'''<article class="card" data-mood="{m}">{face(m)}<h3>{e(by_mood[m]['title'])}</h3>
<div class="lines">{''.join('<p>' + '<br>'.join(e(l) for l in v['lines']) + '</p>' for v in by_mood[m]['verses'][:3])}</div>
<a class="button line" href="#use={m}">{e(u['useIt'])}</a></article>''' for m in MOODS)
    loose = '\n'.join(f'''<section class="loose" data-for="{m}"><h3>{face(m)}{e(name(m))}</h3><ul class="couplets">{''.join(couplet(c, u, f'#add={m}-{i}', f'{m}-{i}') for i, c in enumerate(t['lines'][m]))}</ul>
<a href="{t['occasions'][m]['slug']}/">{e(u['readMore'].replace('{name}', name(m)))}</a></section>''' for m in MOODS)
    faq = '\n'.join(f'<details name="faq"><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in t['faq'])
    moods = '\n'.join(f'<li><a href="{t["occasions"][m]["slug"]}/" data-start="{m}">{face(m)}<span>{e(name(m))}</span></a></li>' for m in MOODS)
    lines = json.loads((ROOT / 'rhymes' / 'show.json').read_text('utf-8'))[lang]
    how = [f'<div class="demo moons">{face("birthday")}{face("christmas")}{face("love")}</div>',
           f'<div class="demo rhyme"><p>{e(lines[0])} <b>{e(lines[1])}</b></p><div>{"".join(f"<span>{e(x)}</span>" for x in lines[2])}</div></div>',
           f'<div class="demo gift">{drawing("present", 1)}<i>{icon("code")}</i></div>']
    known = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'WebApplication', '@id': url + '#app', 'name': u['brand'], 'url': url, 'description': t['desc'], 'inLanguage': lang, 'applicationCategory': 'DesignApplication', 'operatingSystem': 'Any', 'browserRequirements': 'JavaScript', 'isAccessibleForFree': True,
         'image': SITE + 'img/share.png', 'screenshot': SITE + 'img/screen-wide.jpg', 'featureList': [g[0] + ': ' + g[1] for g in u['gives']] + [u['rhymeHead'] + ': ' + u['rhymeLead']], 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'EUR'}, 'license': 'https://creativecommons.org/publicdomain/zero/1.0/', 'sameAs': REPO},
        {'@type': 'FAQPage', 'inLanguage': lang, 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in t['faq']]}]}
    steps = ['occasion', 'who', 'write', 'finish', 'give']
    ways = [('link', 'link', 'giveLink'), ('code', 'code', 'giveCode'), ('card', 'card', 'giveCard'), ('film', 'film', 'giveFilm'), ('picture', 'picture', 'givePicture'), ('tag', 'tag', 'giveTag'), ('file', 'file', 'giveFile')]
    return head(lang, up, t['title'], t['desc'], url, hreflang(paths), f'<script type="application/ld+json">{data(known)}</script>\n') + f'''<body>
{SPRITES}
{top}
<main id="main">

<div class="view" id="v-start" data-view="start">
<section class="hero">
  <div class="sky" aria-hidden="true">{''.join(face(m) for m in MOODS)}</div>
  <div class="pitch"><h1>{e(u['head'])}</h1><p class="lead">{e(u['lead'])}</p>
    <a class="again" id="again" href="#make-write" hidden></a>
    <form id="try"><label for="try-line">{e(u['tryLabel'])}</label><div><input id="try-line" maxlength="120" value="{e(u['tryText'])}" autocomplete="off" enterkeyhint="go"><button class="button">{e(u['tryGo'])}</button></div></form>
    <p class="also"><a href="{up}">{e(u['seeOne'])}</a></p></div>
  <div class="cast" id="cast" aria-hidden="true">{drawing('dog')}{drawing('cake')}</div>
  {HILLS}
</section>
<section class="wide occasions"><h2>{e(u['occHead'])}</h2><p class="lead">{e(u['occLead'])}</p><ul class="moons">
{moods}
</ul></section>
<section class="wide pitchy"><h2>{e(u['howHead'])}</h2><ol class="how">{''.join(f'<li>{how[i]}<h3>{e(a)}</h3><p>{e(b)}</p></li>' for i, (a, b) in enumerate(u['how']))}</ol></section>
<section class="wide pitchy"><h2>{e(u['giveHead'])}</h2><ul class="gives">{''.join(f'<li>{icon(GIVES[i])}<div><h3>{e(a)}</h3><p>{e(b)}</p></div></li>' for i, (a, b) in enumerate(u['gives']))}</ul></section>
<section class="wide pitchy facts"><h2>{e(u['factsHead'])}</h2><div>{''.join(f'<div><h3>{e(a)}</h3><p>{e(b)}</p></div>' for a, b in u['facts'])}</div></section>
<section class="last pitchy"><h2>{e(u['goHead'])}</h2><a class="button big" href="#make">{e(u['go'])}</a><div class="cast" aria-hidden="true">{drawing('horse', 2)}{drawing('snowman', 2)}{drawing('house', 2)}</div>{HILLS}</section>
</div>

<div class="view" id="v-make" data-view="make">
<div class="worktop">
  <ol class="stepper">{''.join(f'<li><a href="#make-{s}" data-go="{s}"><b>{i + 1}</b><span>{e(u["steps"][i])}</span></a></li>' for i, s in enumerate(steps))}</ol>
  <div class="modes"><a href="#make-write" data-mode="steps">{e(u['stepBy'])}</a><a href="#make-all" data-mode="all">{e(u['allAt'])}</a></div>
  <a id="kept" href="#poems" aria-label="{e(u['kept'])}">{icon('check')}<span class="long">{e(u['kept'])}</span><span class="short">{e(u['tabMine'])}</span></a>
</div>
<div class="desk">
<form id="form" autocomplete="off">
  <section data-step="occasion"><h2>{e(u['s1'])}</h2><div id="themes" role="radiogroup" aria-label="{e(u['theme'])}">{''.join(f'<label><input type="radio" name="theme" value="{m}">{face(m)}<span>{e(name(m))}</span></label>' for m in MOODS)}</div></section>
  <section data-step="who"><h2>{e(u['s2'])}</h2>
    <div class="field">{label('to')}<input id="to" maxlength="60" enterkeyhint="next" autocapitalize="words"></div>
    <div class="field">{label('name')}<input id="name" maxlength="60" enterkeyhint="next" autocapitalize="words"></div><p class="hint">{e(u['s2hint'])}</p></section>
  <section data-step="write"><h2>{e(u['s3'])}</h2>
    <p class="hint strong" id="shape-how" hidden></p>
    <div class="field" id="shape-word" hidden><label for="word">{e(u['formWord'])}</label><input id="word" maxlength="40" autocapitalize="words" autocomplete="off" enterkeyhint="next"></div>
    <ol id="strip"></ol>
    <div id="scene"><button type="button" id="scene-art" aria-label="{e(u['pick'])}"></button><div id="lines"></div><p id="scene-by"></p>
      <div class="tools"><button type="button" id="earlier" class="round" aria-label="{e(u['earlier'])}" title="{e(u['earlier'])}">{icon('back')}</button><button type="button" id="later" class="round" aria-label="{e(u['later'])}" title="{e(u['later'])}">{icon('next')}</button><button type="button" id="remove" class="round" aria-label="{e(u['remove'])}" title="{e(u['remove'])}">{icon('bin')}</button></div></div>
    <div class="rhymes" data-rhymes></div>
    <div id="joined" class="joined" hidden><div class="field"><label for="me2">{e(u['withMe'])}</label><input id="me2" maxlength="24" autocapitalize="words" autocomplete="off"></div><button type="button" class="button" id="with-back">{e(u['withSend'])}</button></div>
    <fieldset class="arts"><legend>{e(u['drawing'])}</legend><div id="arts"></div></fieldset>
    <div class="pair even"><div class="shape"><label for="shape">{e(u['form'])}</label><select id="shape">{''.join(f'<option value="{"" if k == "free" else k}">{e(v)}</option>' for k, v in u['forms'].items())}</select></div>
    <fieldset id="per" class="segments"><legend>{e(u['per'])}</legend>{''.join(f'<label><input type="radio" name="per" value="{n}"><span>{e(u["counts"][i])}</span></label>' for i, n in enumerate((1, 2, 4)))}</fieldset>
    <fieldset class="stuck"><legend>{e(u['stuck'])}</legend><button type="button" class="chip" id="opener">{e(u['opener'])}</button><button type="button" class="chip" id="couplet">{e(u['couplet'])}</button><button type="button" class="chip" data-ai>{e(u['ai'])}</button></fieldset></div>
  </section>
  <section data-step="text"><h2>{e(u['poem'])}</h2>
    <textarea id="poem" rows="9" maxlength="60000" aria-label="{e(u['poem'])}" aria-describedby="poem-hint screens"></textarea>
    <p class="hint" id="poem-hint">{e(u['hint'])}</p><p class="hint strong" id="screens" role="status"></p>
    <div class="rhymes" data-rhymes></div>
    <div class="links"><button type="button" id="example">{e(u['example'])}</button><button type="button" id="load">{e(u['load'])}</button><button type="button" id="clear">{e(u['clear'])}</button><button type="button" data-ai>{e(u['ai'])}</button></div>
  </section>
  <div id="stop" role="alert" hidden><p id="stop-text"></p><button type="button" class="button" id="fix">{e(u['fix'])}</button></div>
  <section data-step="finish"><h2>{e(u['s4'])}</h2>
    <div class="field">{label('title')}<input id="title" maxlength="120"><div class="chips" id="titles"></div></div>
    <div class="field">{label('closing')}<textarea id="closing" rows="2" maxlength="400"></textarea><div class="chips" id="greets"></div></div>
    <fieldset><legend>{e(u['font'])}</legend><div id="fonts" class="fonts">{''.join(f'<label data-font="{k}"><input type="radio" name="font" value="{k}"><b aria-hidden="true">Aa</b><span>{e(v)}</span></label>' for k, v in u['fonts'].items())}</div></fieldset>
    <fieldset class="checks"><legend>{e(u['extras'])}</legend>{check('wrap')}{check('music')}{check('symbols')}</fieldset>
    <details class="extra"><summary>{e(u['auto'])}</summary><div>{check('caps')}{check('signs')}</div></details>
  </section>
  <section data-step="art"><h2>{e(u['art'])}</h2><ol id="verses"></ol></section>
  <section data-step="give" id="gift"><h2>{e(u['s5'])}</h2>
    <div class="ways" role="tablist" aria-label="{e(u['s5'])}">{''.join(f'<button type="button" role="tab" id="tab-{k}" aria-controls="way-{k}" data-way="{k}"{" hidden" if k == "tag" else ""}>{icon(i)}<span>{e(u[t_])}</span></button>' for k, i, t_ in ways)}</div>
    <div role="tabpanel" id="way-link" aria-labelledby="tab-link"><div id="link-set">{label('link')}<input id="link" readonly>
      <div class="act"><button type="button" class="button" id="send" hidden>{e(u['send'])}</button><button type="button" class="button" id="copy">{e(u['copy'])}</button><a id="open" class="button line" target="_blank" rel="noopener">{e(u['open'])}</a></div><p class="hint">{e(u['inside'])}</p></div>
      <p class="too-long" hidden>{e(u['tooLong'])}</p>
      <details class="extra"><summary>{e(u['withHead'])}</summary><div><p class="hint">{e(u['withHow'])}</p><div class="field"><label for="me">{e(u['withMe'])}</label><input id="me" maxlength="24" autocapitalize="words" autocomplete="off" aria-describedby="me-hint"><p class="hint" id="me-hint">{e(u['withMeHint'])}</p></div><div class="act"><button type="button" class="button" id="with-send">{e(u['withSend'])}</button><button type="button" class="button" id="with-copy">{e(u['withCopy'])}</button></div></div></details></div>
    <div role="tabpanel" id="way-code" aria-labelledby="tab-code" hidden><canvas id="code" width="720" height="720" role="img" aria-label="{e(u['scan'])}"></canvas><p class="hint" id="size"></p><div class="act"><button type="button" class="button" id="print-code">{e(u['printCode'])}</button><button type="button" class="button line" id="save-code">{e(u['saveCode'])}</button></div></div>
    <div role="tabpanel" id="way-card" aria-labelledby="tab-card" hidden><div id="card-show"></div>{folds(u['cardSteps'])}<p class="hint">{e(u['cardHow'])}</p><p class="hint strong" id="card-long"></p><div class="act"><button type="button" class="button" id="print-card">{e(u['saveCard'])}</button></div></div>
    <div role="tabpanel" id="way-film" aria-labelledby="tab-film" hidden><p class="hint" id="film-how"></p><div id="film-set"></div></div>
    <div role="tabpanel" id="way-picture" aria-labelledby="tab-picture" hidden><p class="hint">{e(u['pictureHow'])}</p><canvas id="picture" role="img" aria-label="{e(u['givePicture'])}"></canvas><div class="act"><button type="button" class="button" id="save-picture">{e(u['savePicture'])}</button><button type="button" class="button line" id="send-picture" hidden>{e(u['sendPicture'])}</button></div></div>
    <div role="tabpanel" id="way-tag" aria-labelledby="tab-tag" hidden><p class="hint">{e(u['tagHow'])}</p><div class="act"><button type="button" class="button" id="write-tag">{e(u['writeTag'])}</button></div><p class="hint strong" id="tag-note" role="status"></p></div>
    <div role="tabpanel" id="way-file" aria-labelledby="tab-file" hidden><div class="act"><button type="button" class="button" id="save-page">{e(u['savePage'])}</button><button type="button" class="button line" id="save-file">{e(u['saveFile'])}</button></div></div>
  </section>
  <p class="hint private">{e(u['private'])}</p>
</form>
<aside id="stage"><div class="phone"><iframe id="view" title="{e(u['preview'])}"></iframe></div><button type="button" class="chip" id="float" hidden>{icon('window')}<span>{e(u['float'])}</span></button></aside>
</div>
<div class="bar"><button type="button" id="prev" class="button line" aria-label="{e(u['prev'])}">{icon('back')}<span>{e(u['prev'])}</span></button><button type="button" id="look" class="button line" aria-expanded="false" aria-label="{e(u['look'])}">{icon('eye')}<span>{e(u['look'])}</span></button><button type="button" id="done" class="button line">{e(u['done'])}</button><button type="button" id="next" class="button">{e(u['next'])}</button></div>
</div>

<div class="view" id="v-ideas" data-view="ideas"><section class="wide"><h2 class="title">{e(u['ideasHead'])}</h2><p class="lead">{e(u['ideasLead'])}</p>
<div class="chips filter" id="filter">{''.join(f'<button type="button" class="chip" data-only="{m}" aria-pressed="false">{e(name(m))}</button>' for m in MOODS)}</div>
<h3 class="sub">{e(u['whole'])}</h3><div class="cards">
{cards}
</div>
<h3 class="sub">{e(u['loose'])}</h3>
{loose}
</section></div>

<div class="view" id="v-rhymes" data-view="rhymes"><section class="wide"><h2 class="title">{e(u['rhymeHead'])}</h2><p class="lead">{e(u['rhymeLead'])}</p>
{rhyme_box(u, lang)}
<p class="also"><a href="{t['rhyme']['slug']}/">{e(u['readMore'].replace('{name}', u['rhymeHead']))}</a></p></section></div>

<div class="view" id="v-poems" data-view="poems"><section class="wide"><h2 class="title">{e(u['mineHead'])}</h2><p class="lead">{e(u['mineLead'])}</p>
<ul id="mine" class="mine"></ul><p id="mine-empty">{e(u['empty'])}</p>
<div class="act"><a class="button" href="#make" id="new">{icon('plus')}{e(u['newPoem'])}</a><button type="button" class="button line" id="restore">{e(u['restore'])}</button><button type="button" class="button line" id="backup">{e(u['backup'])}</button></div></section></div>

<div class="view" id="v-help" data-view="help"><section class="wide"><h2 class="title">{e(u['faqHead'])}</h2><div class="faq">
{faq}
</div></section>
<section class="wide" id="as-app"><h2>{e(u['appHead'])}</h2><p class="lead">{e(u['appLead'])}</p><p id="app-how" class="strong">{e(u['appHow']['other'])}</p><button type="button" class="button" id="install2" hidden>{icon('install')}{e(u['install'])}</button></section>
<section class="wide"><h2>{e(u['canHead'])}</h2><p class="lead">{e(u['canLead'])}</p><ul id="can" class="can">{''.join(f'<li data-can="{k}"><span>{e(v)}</span></li>' for k, v in u['can'].items())}</ul></section></div>
</main>
<footer class="end"><p>{e(u['foot'])}</p><p><a href="{REPO}">{e(u['code'])}</a><a href="{t['rhyme']['slug']}/">{e(u['rhymeHead'])}</a>{''.join(f'<a href="{o["slug"]}/">{e(o["h1"])}</a>' for o in t['occasions'].values())}</p></footer>
{tabs}
<p id="note" role="status"></p>
<div id="drop" hidden><p>{e(u['drop'])}</p></div>
<input type="file" id="file" accept=".json,application/json" hidden>

<dialog id="pick" aria-labelledby="pick-head">
  <div class="topline"><h2 id="pick-head">{e(u['pick'])}</h2><button type="button" class="round" data-close aria-label="{e(u['close'])}">{icon('close')}</button></div>
  <input id="search" type="search" placeholder="{e(u['search'])}" aria-label="{e(u['search'])}">
  <div id="drawings"></div>
  <form id="own" method="dialog">{label('emoji')}<input id="emoji" maxlength="16" placeholder="🦄"><button class="button">{e(u['use'])}</button></form>
</dialog>
<div id="paper" aria-hidden="true"></div>
{texts(lang, up, u, example=example, poems=poems, lines=t['lines'], occasions={m: o['h1'] for m, o in t['occasions'].items()}, icons={k: LINE[k] for k in ('bin', 'copy', 'check', 'plus', 'pen')})}
{script(up, 'core', 'app')}
</body>
</html>
'''

def crumbs(url, home, here): return {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': home[0], 'item': home[1]}, {'@type': 'ListItem', 'position': 2, 'name': here, 'item': url}]}

def occasion_page(lang, t, m):
    u, o, up, app = t['ui'], t['occasions'][m], '../../', '../'
    paths = {k: x['path'] + x['occasions'][m]['slug'] + '/' for k, x in LANGS.items()}
    url = SITE + paths[lang]
    p = json.loads((ROOT / 'poems' / (t['example'] + '.json')).read_text('utf-8')) if m == 'christmas' else next(x for x in t['poems'] if x['theme'] == m)
    top, tabs = (x.replace('{up}', up) for x in bars(lang, paths, app))
    known = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'WebPage', 'name': o['h1'], 'url': url, 'description': o['desc'], 'inLanguage': lang, 'isPartOf': {'@id': SITE + t['path'] + '#app'}, 'primaryImageOfPage': f'{SITE}img/og-{m}.jpg'},
        crumbs(url, (u['brand'], SITE + t['path']), o['h1']),
        {'@type': 'ItemList', 'name': u['verses'], 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': ' / '.join(c)} for i, c in enumerate(t['lines'][m])]}]}
    others = ''.join(f'<li><a href="../{t["occasions"][x]["slug"]}/">{face(x)}<span>{e(THEME[x]["name"][CODES.index(lang)])}</span></a></li>' for x in MOODS if x != m)
    return head(lang, up, o['title'], o['desc'], url, hreflang(paths), f'<script type="application/ld+json">{data(known)}</script>\n', f'img/og-{m}.jpg', m) + f'''<body class="page">
{SPRITES}
{top}
<main id="main">
<section class="hero short"><div class="sky" aria-hidden="true">{face(m)}</div>
  <div class="pitch"><p class="crumb"><a href="{app}">{e(u['brand'])}</a></p><h1>{e(o['h1'])}</h1><p class="lead">{e(o['intro'])}</p><a class="button big" href="{app}#mood={m}">{e(u['go'])}</a></div>{HILLS.replace('xMidYMax slice', 'none')}</section>
<div class="wide split"><section><h2>{e(u['verses'])}</h2><ul class="couplets">{''.join(couplet(c, u, f'{app}#add={m}-{i}', f'{m}-{i}') for i, c in enumerate(t['lines'][m]))}</ul>
<h2>{e(u['tips'])}</h2><ul class="tips">{''.join(f'<li>{e(x)}</li>' for x in o['tips'])}</ul></section>
<aside><h2>{e(u['exampleHead'])}</h2><div class="phone"><iframe loading="lazy" src="{up}g/#{pack({**p, 'music': True}, lang)}" title="{e(p['title'])}"></iframe></div><a class="button" href="{app}#use={m}">{e(u['startWith'])}</a></aside></div>
<section class="wide occasions"><h2>{e(u['others'])}</h2><ul class="moons">{others}</ul></section>
</main>
<footer class="end"><p>{e(u['foot'])}</p><p><a href="{REPO}">{e(u['code'])}</a><a href="../{t['rhyme']['slug']}/">{e(u['rhymeHead'])}</a></p></footer>
{tabs}
<p id="note" role="status"></p>
{texts(lang, up, {k: u[k] for k in ('fresh', 'reload', 'offline')})}
{script(up, 'core')}
</body>
</html>
'''

def rhyme_page(lang, t):
    u, o, up, app = t['ui'], t['rhyme'], '../../', '../'
    paths = {k: x['path'] + x['rhyme']['slug'] + '/' for k, x in LANGS.items()}
    url = SITE + paths[lang]
    book = [l.split(',') for l in (ROOT / 'rhymes' / f'{lang}.csv').read_text('utf-8').splitlines()]
    def best(w):
        g = next((g for g in book if w.lower() in (x.lower() for x in g[1:])), None)
        return [x for x in g[1:] if not x.lower().endswith(w.lower())][:14] if g else []
    lists = [(w, best(w)) for w in o['words']]
    top, tabs = (x.replace('{up}', up) for x in bars(lang, paths, app, 'rhymes'))
    known = {'@context': 'https://schema.org', '@graph': [{'@type': 'WebApplication', 'name': o['h1'], 'url': url, 'description': o['desc'], 'inLanguage': lang, 'applicationCategory': 'ReferenceApplication', 'operatingSystem': 'Any', 'isAccessibleForFree': True, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'EUR'}}, crumbs(url, (u['brand'], SITE + t['path']), o['h1'])]}
    return head(lang, up, o['title'], o['desc'], url, hreflang(paths), f'<script type="application/ld+json">{data(known)}</script>\n', mood='night') + f'''<body class="page">
{top}
<main id="main"><section class="wide"><p class="crumb"><a href="{app}">{e(u['brand'])}</a></p><h1>{e(o['h1'])}</h1><p class="lead">{e(o['intro'])}</p>
{rhyme_box(u, lang)}</section>
<section class="wide"><h2>{e(u['popular'])}</h2><dl class="popular">{''.join(f'<div><dt>{e(u["rhymesWith"].replace("{w}", w))}</dt><dd>{e(", ".join(r))}</dd></div>' for w, r in lists if r)}</dl><a class="button" href="{app}#make">{e(u['rhymeCta'])}</a></section>
</main>
<footer class="end"><p>{e(u['foot'])}</p><p><a href="{REPO}">{e(u['code'])}</a>{''.join(f'<a href="../{x["slug"]}/">{e(x["h1"])}</a>' for x in t['occasions'].values())}</p></footer>
{tabs}
<p id="note" role="status"></p>
{texts(lang, up, {k: u[k] for k in u if k.startswith('rhyme') or k in ('fresh', 'reload', 'offline', 'near', 'more', 'syllable', 'syllables', 'guess', 'wordCopied', 'popular')})}
{script(up, 'core', 'rhyme', 'rhymebox')}
</body>
</html>
'''

# g/ is the Dutch one, and speaks the language of the reader when something is wrong. The others are there for the preview of a link in a message.
def viewer(lang):
    u, up = LANGS[lang]['ui'], '../' if lang == 'nl' else '../../'
    return f'''<!DOCTYPE html>
<html lang="{lang}" data-up="{up}"{'' if lang == 'nl' else f' data-lang="{lang}"'}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex">
<title>{e(u['viewTitle'])}</title>
<meta name="description" content="{e(u['viewDesc'])}">
<meta property="og:title" content="{e(u['viewTitle'])}">
<meta property="og:description" content="{e(u['viewDesc'])}">
<meta property="og:locale" content="{LANGS[lang]['locale']}">
<meta property="og:image" content="{SITE}img/share.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{up}img/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="{up}img/icon-180.png">
<link rel="preload" href="{up}fonts/book.woff2" as="font" type="font/woff2" crossorigin>
<style id="look">body{{margin:0;min-height:100vh;display:grid;place-content:center;padding:1.5rem;text-align:center;background:#081522;color:#fff4dc;font:1.4rem/1.5 "Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif}}a{{color:#f6bd4f}}</style>
</head>
<body>
<noscript>{e(u['viewNo'])}{'' if lang == 'en' else ' ' + e(LANGS['en']['ui']['viewNo'])}</noscript>
{chr(10).join(f'<script src="{up}{asset(f"app/{n}.js")}"></script>' for n in ('drawings', 'engine', 'guard', 'show'))}
</body>
</html>
'''

def manifest(lang, t):
    u = t['ui']
    cut = lambda k, h, i: {'name': u[k], 'url': './#' + h, 'icons': [{'src': f'../img/{i}.png', 'sizes': '96x96', 'type': 'image/png'}]}
    return json.dumps({'id': '/' + t['path'], 'name': u['brand'], 'short_name': u['brand'], 'description': t['desc'], 'lang': lang, 'dir': 'ltr', 'start_url': './#start', 'scope': '../', 'display': 'standalone', 'display_override': ['window-controls-overlay', 'standalone'], 'background_color': '#081522', 'theme_color': '#081522', 'categories': ['lifestyle', 'entertainment', 'education'],
        'icons': [{'src': f'../img/icon-{n}.png', 'sizes': f'{n}x{n}', 'type': 'image/png', 'purpose': 'any'} for n in (192, 512)] + [{'src': '../img/icon-mask.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}],
        'screenshots': [{'src': '../img/screen-narrow.jpg', 'sizes': '780x1688', 'type': 'image/jpeg', 'form_factor': 'narrow', 'label': u['s3']}, {'src': '../img/screen-wide.jpg', 'sizes': '1600x1000', 'type': 'image/jpeg', 'form_factor': 'wide', 'label': u['head']}],
        'shortcuts': [cut('newPoem', 'new=1', 'cut-pen'), cut('rhymeHead', 'rhymes', 'cut-rhyme'), cut('mineHead', 'poems', 'cut-saved')],
        'share_target': {'action': './shared', 'method': 'POST', 'enctype': 'multipart/form-data', 'params': {'title': 'title', 'text': 'text'}},
        'launch_handler': {'client_mode': 'navigate-existing'}, 'handle_links': 'preferred'}, ensure_ascii=False, indent=1) + '\n'

def llms():
    en = LANGS['en']
    links = lambda t: '\n'.join(f"- [{o['h1']}]({SITE}{t['path']}{o['slug']}/): {o['desc']}" for o in [*t['occasions'].values(), t['rhyme']])
    return f'''# {en['ui']['brand']} (Gedichtenmaker)

> Free web app to write a poem and give it away as a moving page: a link, a QR code on a present, a printed card, a picture, a film or an NFC sticker. In Dutch, English, German, French and Spanish, with a rhyming dictionary for each. No account, no ads, no server that stores poems. Public domain (CC0).

- Apps: {', '.join(f"[{x['name']}]({SITE}{x['path']})" for x in LANGS.values())}
- [Example poem]({SITE})
- [Source code]({REPO})

## Make a poem for somebody and hand it over ready to give

Write the poem, then give the person one link that opens it in the maker, where they can change it and share it:

`{SITE}en/#title=TITLE&to=NAME&from=NAME&theme=THEME&text=TEXT`

- `text`: the verses, two or four lines each, with an empty line between them. Write a line break as `%0A` and encode the rest as in any web address.
- `theme`: {', '.join(MOODS)}. Leave it out to have it picked from the words.
- `title`, `to`, `from`, `closing`: optional. `wrap=1` wraps it as a present, `music=1` adds a music box.
- Use the page of the poem's language: {', '.join(f"`{x['path']}`" for x in LANGS.values())}.
- Everything after `#` stays in the browser and is not sent to a server. Keep the whole link under 8000 characters.

Good poems for a present are short: 3 to 6 verses of 2 lines that rhyme, with about the same number of syllables, and details only that person will recognise. Links, phone numbers, account numbers, threats and adult content are refused.

In browsers with WebMCP the page also offers the tools `write_poem` and `find_rhymes`.

## {en['name']}
{links(en)}

''' + '\n'.join(f"## {t['name']}\n{links(t)}\n" for k, t in LANGS.items() if k != 'en')

write = lambda f, text: ((ROOT / f).parent.mkdir(parents=True, exist_ok=True), (ROOT / f).write_text(text, 'utf-8', newline='\n'))
urls = []
for lang, t in LANGS.items():
    write(t['path'] + 'index.html', app_page(lang, t))
    write(t['path'] + 'manifest.webmanifest', manifest(lang, t))
    write(t['path'] + t['rhyme']['slug'] + '/index.html', rhyme_page(lang, t))
    for m in MOODS: write(t['path'] + t['occasions'][m]['slug'] + '/index.html', occasion_page(lang, t, m))
for lang in CODES: write('g/index.html' if lang == 'nl' else f'g/{lang}/index.html', viewer(lang))
groups = [({k: x['path'] for k, x in LANGS.items()}, 'img/share.png'), ({k: x['path'] + x['rhyme']['slug'] + '/' for k, x in LANGS.items()}, '')] + [({k: x['path'] + x['occasions'][m]['slug'] + '/' for k, x in LANGS.items()}, f'img/og-{m}.jpg') for m in MOODS]
entry = lambda p, g, i: f'<url><loc>{SITE}{p}</loc>' + ''.join(f'<xhtml:link rel="alternate" hreflang="{k}" href="{SITE}{x}"/>' for k, x in g.items()) + (f'<image:image><image:loc>{SITE}{i}</image:loc></image:image>' if i else '') + '</url>\n'
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
      f'<url><loc>{SITE}</loc></url>\n' + ''.join(entry(p, g, i) for g, i in groups for p in g.values()) + '</urlset>\n')
write('robots.txt', f'# Everyone is welcome, search engines and AI assistants too. How to make a poem for somebody: {SITE}llms.txt\nUser-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n')
write('llms.txt', llms())

# The service worker gets a new version when any file changes.
pages = [t['path'] for t in LANGS.values()]
sw = (ROOT / 'tools' / 'sw.js').read_text('utf-8')
total = hashlib.sha256(''.join(sorted(FILES.values()) + [stamp(p + 'index.html') for p in pages] + [sw]).encode()).hexdigest()[:10]
write('sw.js', sw.replace("'VERSION'", f"'{total}'").replace('[/*FILES*/]', json.dumps(sorted(v for k, v in FILES.items()))))
print('Made', sum(3 + len(MOODS) for _ in LANGS), 'pages for', SITE)
