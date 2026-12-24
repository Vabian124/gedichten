"""Makes the maker page in every language, plus sitemap.xml, robots.txt and the page for shared poems.
Run it after changing something in lang/, or to use another address:  python tools/build.py https://example.com/"""
import hashlib, html, json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = (sys.argv[1] if len(sys.argv) > 1 else 'https://aalsmeer.lol/').rstrip('/') + '/'
REPO = 'https://github.com/Vabian124/gedichten'
LANGS = {p.stem: json.loads(p.read_text('utf-8')) for p in sorted((ROOT / 'lang').glob('*.json'), key=lambda p: ['nl', 'en', 'de', 'fr', 'es'].index(p.stem))}
e = html.escape
ICON = '<link rel="icon" href="../img/icon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="../img/icon-192.png">'
# Browsers keep scripts for hours. A new version gets a new address.
version = lambda f: f'../app/{f}?v=' + hashlib.sha256((ROOT / 'app' / f).read_bytes()).hexdigest()[:8]
scripts = lambda *names: '\n'.join(f'<script src="{version(n)}"></script>' for n in names)
data = lambda d: json.dumps(d, ensure_ascii=False).replace('<', '\\u003c')
SHOW = 'horse cat unicorn boat cake burger rocket windmill guitar snowman bee heart'.split()


def maker(lang, t):
    u, url = t['ui'], SITE + t['path']
    example = json.loads((ROOT / 'poems' / (t['example'] + '.json')).read_text('utf-8'))
    poems = [{**p, 'lang': lang} for p in t['poems']]
    label = lambda k, tag='label', **a: f'<{tag} for="{k}">{e(u[k])}</{tag}>'
    check = lambda k: f'<label class="check"><input type="checkbox" id="{k}"><span>{e(u[k])}</span></label>'
    # The first example is the poem that the preview starts with. The cards show three verses.
    shown = [('main', example)] + list(enumerate(poems))
    cards = '\n'.join(f'''<article class="card {p['theme']}"><i class="face" data-face="{p['theme']}" aria-hidden="true"></i><h3>{e(p['title'])}</h3>
<div class="lines">{''.join('<p>' + '<br>'.join(e(l) for l in v['lines']) + '</p>' for v in p['verses'][:3])}</div>
<button type="button" data-use="{i}">{e(u['useIt'])}</button></article>''' for i, p in shown)
    faq = '\n'.join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in t['faq'])
    langs = ''.join(f'<a href="../{x["path"]}" hreflang="{k}" lang="{k}"{" aria-current=page" if k == lang else ""}>{x["name"]}</a>' for k, x in LANGS.items())
    alternates = '\n'.join(f'<link rel="alternate" hreflang="{k}" href="{SITE}{x["path"]}">' for k, x in LANGS.items())
    known = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'WebApplication', 'name': u['brand'], 'url': url, 'description': t['desc'], 'inLanguage': lang, 'applicationCategory': 'DesignApplication', 'operatingSystem': 'Any', 'isAccessibleForFree': True,
         'image': SITE + 'img/share.png', 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'EUR'}, 'license': 'https://creativecommons.org/publicdomain/zero/1.0/'},
        {'@type': 'FAQPage', 'inLanguage': lang, 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in t['faq']]}]}
    return f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; frame-src 'self'; connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'">
<title>{e(t['title'])}</title>
<meta name="description" content="{e(t['desc'])}">
<link rel="canonical" href="{url}">
{alternates}
<link rel="alternate" hreflang="x-default" href="{SITE}en/">
<meta property="og:type" content="website">
<meta property="og:locale" content="{t['locale']}">
<meta property="og:site_name" content="{e(u['brand'])}">
<meta property="og:title" content="{e(u['head'])}">
<meta property="og:description" content="{e(t['desc'])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}img/share.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#081522">
{ICON}
<link rel="manifest" href="manifest.webmanifest">
<link rel="stylesheet" href="{version('maker.css')}">
<script type="application/ld+json">{data(known)}</script>
</head>
<body>
<a class="skip" href="#maker">{e(u['navMake'])}</a>
<div class="site">
  <a class="brand" href="#top"><img src="../img/icon.svg" alt="" width="34" height="34">{e(u['brand'])}</a>
  <button type="button" id="menu" aria-expanded="false" aria-controls="nav">{e(u['menu'])}</button>
  <nav id="nav" aria-label="{e(u['menu'])}">
    <a href="#maker">{e(u['navMake'])}</a><a href="#examples">{e(u['navExamples'])}</a><a href="#help">{e(u['navHelp'])}</a><a href="../">{e(u['navPoem'])}</a>
    <div class="langs" role="group" aria-label="{e(u['language'])}">{langs}</div>
  </nav>
</div>
<main id="top">
<div class="intro"><h1>{e(u['head'])}</h1><p>{e(u['lead'])}</p></div>
<div class="desk" id="maker">
  <form id="form" autocomplete="off">
    <div class="field">
      {label('poem')}
      <textarea id="poem" rows="9" maxlength="60000" aria-describedby="poem-hint screens"></textarea>
      <p class="hint" id="poem-hint">{e(u['hint'])}</p>
      <p class="hint strong" id="screens" role="status"></p>
      <div id="stop" role="alert" hidden><p id="stop-text"></p><button type="button" id="fix">{e(u['fix'])}</button></div>
      <div class="links"><button type="button" id="example">{e(u['example'])}</button><button type="button" id="load">{e(u['load'])}</button><button type="button" id="clear">{e(u['clear'])}</button></div>
      <input type="file" id="file" accept=".json,application/json" hidden>
    </div>
    <div class="pair">
      <div class="field">{label('title')}<input id="title" maxlength="120"></div>
      <div class="field">{label('to')}<input id="to" maxlength="60"></div>
    </div>
    <div class="pair">
      <div class="field">{label('closing')}<textarea id="closing" rows="2" maxlength="400"></textarea></div>
      <div class="field">{label('name')}<input id="name" maxlength="60"></div>
    </div>
    {check('wrap')}
    <fieldset class="checks"><legend>{e(u['auto'])}</legend>{check('caps')}{check('signs')}{check('symbols')}</fieldset>
    <fieldset><legend>{e(u['theme'])}</legend><div id="themes"></div></fieldset>
    <fieldset id="art-set"><legend>{e(u['art'])}</legend><ol id="verses"></ol></fieldset>
    <p class="hint">{e(u['private'])}</p>
  </form>
  <aside id="stage"><div class="phone"><iframe id="view" src="../g/?preview" title="{e(u['preview'])}"></iframe></div></aside>
</div>

<section id="examples"><h2>{e(u['exHead'])}</h2><p class="lead">{e(u['exLead'])}</p>
<div class="cards">
{cards}
</div></section>

<section class="parade"><h2>{e(u['drawHead'])}</h2><p class="lead">{e(u['drawLead'])}</p>
<div class="row" aria-hidden="true">{''.join(f'<i data-draw="{d}"></i>' for d in SHOW)}</div></section>

<section id="help"><h2>{e(u['faqHead'])}</h2>
{faq}
</section>
</main>
<footer class="end"><p>{e(u['foot'])}</p><p><a href="{REPO}">{e(u['code'])}</a></p></footer>

<div class="bar"><button type="button" id="look" class="plain" aria-expanded="false">{e(u['look'])}</button><button type="button" id="give">{e(u['give'])}</button></div>
<p id="note" role="status"></p>

<dialog id="pick" aria-labelledby="pick-head">
  <div class="topline"><h2 id="pick-head">{e(u['pick'])}</h2><button type="button" class="close" data-close aria-label="{e(u['close'])}">×</button></div>
  <input id="search" type="search" placeholder="{e(u['search'])}" aria-label="{e(u['search'])}">
  <div id="drawings"></div>
  <form id="own" method="dialog">{label('emoji')}<input id="emoji" maxlength="16" placeholder="🦄"><button>{e(u['use'])}</button></form>
</dialog>

<dialog id="gift" aria-labelledby="gift-head">
  <div class="topline"><h2 id="gift-head">{e(u['gift'])}</h2><button type="button" class="close" data-close aria-label="{e(u['close'])}">×</button></div>
  <div class="give">
    <div><canvas id="code" width="720" height="720" role="img" aria-label="{e(u['scan'])}"></canvas><p class="hint" id="size"></p><button type="button" class="plain" id="save-code">{e(u['saveCode'])}</button></div>
    <div>
      <div id="link-set">
        {label('link')}<input id="link" readonly>
        <button type="button" id="copy">{e(u['copy'])}</button>
        <button type="button" class="plain" id="send" hidden>{e(u['send'])}</button>
        <a id="open" target="_blank" rel="noopener">{e(u['open'])}</a>
        <p class="hint">{e(u['inside'])}</p>
      </div>
      <p id="too-long" hidden>{e(u['tooLong'])}</p>
      <h3>{e(u['files'])}</h3>
      <button type="button" class="plain" id="save-page">{e(u['savePage'])}</button>
      <button type="button" class="plain" id="save-file">{e(u['saveFile'])}</button>
    </div>
  </div>
</dialog>
<script type="application/json" id="texts">{data({'lang': lang, 'ui': u, 'example': example, 'poems': poems})}</script>
{scripts('drawings.js', 'engine.js', 'guard.js', 'polish.js', 'qr.js', 'maker.js')}
</body>
</html>
'''


VIEWER = f'''<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex">
<title>Een gedicht voor jou 💌</title>
<meta name="description" content="Tik om het te lezen. Tap to read your poem.">
<meta property="og:title" content="Een gedicht voor jou 💌">
<meta property="og:description" content="Tik om het te lezen. Tap to read your poem.">
<meta property="og:image" content="{SITE}img/share.png">
<meta name="twitter:card" content="summary_large_image">
{ICON}
<style id="look">body{{margin:0;min-height:100vh;display:grid;place-content:center;padding:1.5rem;text-align:center;background:#081522;color:#fff4dc;font:1.4rem/1.5 "Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif}}a{{color:#f6bd4f}}</style>
</head>
<body>
<noscript>Zet JavaScript aan om dit gedicht te lezen. Turn on JavaScript to read this poem.</noscript>
{scripts('drawings.js', 'engine.js', 'guard.js', 'show.js')}
</body>
</html>
'''

write = lambda f, text: ((ROOT / f).parent.mkdir(exist_ok=True), (ROOT / f).write_text(text, 'utf-8', newline='\n'))
for lang, t in LANGS.items():
    write(t['path'] + 'index.html', maker(lang, t))
    write(t['path'] + 'manifest.webmanifest', json.dumps({'name': t['ui']['brand'], 'short_name': t['ui']['brand'], 'description': t['desc'], 'lang': lang, 'start_url': './', 'scope': '../', 'display': 'standalone', 'background_color': '#081522', 'theme_color': '#081522',
        'icons': [{'src': f'../img/icon-{n}.png', 'sizes': f'{n}x{n}', 'type': 'image/png', 'purpose': 'any'} for n in (192, 512)]}, ensure_ascii=False, indent=1) + '\n')
write('g/index.html', VIEWER)
links = ''.join(f'<xhtml:link rel="alternate" hreflang="{k}" href="{SITE}{x["path"]}"/>' for k, x in LANGS.items())
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
      f'<url><loc>{SITE}</loc></url>\n' + ''.join(f'<url><loc>{SITE}{t["path"]}</loc>{links}</url>\n' for t in LANGS.values()) + '</urlset>\n')
write('robots.txt', f'User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n')
print('Made', len(LANGS), 'languages for', SITE)
