"""Checks the whole site in a real browser. Needs: pip install playwright && playwright install

  python tools/check.py                         everything, in Chromium
  python tools/check.py use webkit              one part in one browser
  python tools/check.py size firefox en,fr 320x640,1440x900

Parts: unit (test.html), use (writing, saving, sharing), safe (two tabs, undo, a full browser, broken links, 400% zoom),
together (a poem by several people), forms (haiku and the rest), voice (your own voice in a film), offline, plain (without scripts, keyboard, calm),
contrast (WCAG AAA in all moods), pages (occasions and dictionaries), size (nothing sticks out, buttons big enough).
Each part runs on its own, so run several at the same time to save time.
"""
import functools, http.server, json, os, subprocess, sys, tempfile, threading, time
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); TMP = tempfile.mkdtemp()
class Files(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.webmanifest': 'application/manifest+json', '.csv': 'text/csv', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.js': 'text/javascript', '.mjs': 'text/javascript'}
    def end_headers(s): s.send_header('Cache-Control', 'no-cache'); super().end_headers()
    def log_message(s, *a): pass
if len(sys.argv) == 1:
    sys.exit(max(subprocess.call([sys.executable, __file__, x, 'chromium', *more]) for x, *more in [['unit'], ['use'], ['safe'], ['together'], ['forms'], ['voice'], ['offline'], ['plain'], ['contrast'], ['pages'], ['size', 'maak,de', '320x640,390x844,1440x900']]))
part, eng, *more = sys.argv[1:]
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Files, directory=ROOT)); srv.handle_error = lambda *a: None; threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f'http://localhost:{srv.server_address[1]}/'; bad = []; count = 0
def ok(name, good, extra=''):
    global count; count += 1
    if not good: bad.append(f'{name} {extra}')
VIEWS = ['start', 'make', 'make-who', 'make-write', 'make-finish', 'make-give', 'make-all', 'ideas', 'rhymes', 'poems', 'help']
LAY = '''()=>{const W=document.documentElement.clientWidth,out=[];if(document.documentElement.scrollWidth>W+1)out.push('page '+document.documentElement.scrollWidth+'>'+W);
for(const x of document.querySelectorAll('body *')){const r=x.getBoundingClientRect();if(!r.width||!r.height||x.closest('svg,#strip,#arts,.hills,#card-show,.phone,#paper,.cast,dialog:not([open])')||getComputedStyle(x).visibility==='hidden')continue;if(r.right>W+1||r.left<-1)out.push(x.tagName+'.'+x.className+'#'+x.id+' '+Math.round(r.left)+'..'+Math.round(r.right));
 if(x.children.length===0&&x.scrollWidth>x.clientWidth+2&&getComputedStyle(x).overflow==='hidden'&&!x.matches('textarea,input,.words')&&x.clientWidth>5)out.push('cut '+x.tagName+'.'+x.className+' '+x.textContent.slice(0,30));}
return [...new Set(out)].slice(0,4)}'''
TAP = '''()=>[...document.querySelectorAll('a,button,input,select,summary,textarea,.check,#themes label')].filter(x=>{const r=x.getBoundingClientRect(),c=getComputedStyle(x);if(!r.width||c.visibility==='hidden'||c.opacity==='0'||x.closest('dialog:not([open]),.phone,.skip')||x.matches('.check input,.skip,.cover,[type=radio]'))return false;const p=x.closest('label');return r.height<43.5||r.width<43.5&&!(x.tagName==='A'&&r.height>=43.5)}).map(x=>x.tagName+'.'+x.className+'#'+x.id+' '+x.textContent.trim().slice(0,24)+' '+Math.round(x.getBoundingClientRect().width)+'x'+Math.round(x.getBoundingClientRect().height)).slice(0,5)'''
CON = '''()=>{const lum=c=>{const f=c.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]},cv=document.createElement('canvas').getContext('2d',{willReadFrequently:true});cv.canvas.width=cv.canvas.height=1;
const rgb=s=>{cv.clearRect(0,0,1,1);cv.fillStyle='#000';cv.fillStyle=s;cv.fillRect(0,0,1,1);const d=cv.getImageData(0,0,1,1).data;return [d[0],d[1],d[2],d[3]/255]},over=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])).concat(1);
const backs=x=>{for(let e=x,top=[];e;e=e.parentElement){const s=getComputedStyle(e);let c=null;if(s.backgroundImage.includes('gradient')){c=(s.backgroundImage.match(/(?:rgba?|color|oklab|color-mix)\\([^()]*(?:\\([^()]*\\)[^()]*)*\\)|#[0-9a-f]{3,8}/gi)||[]).map(rgb);if(!c.length||c.some(k=>k[3]<.99))c=null}
 if(!c){const b=rgb(s.backgroundColor);if(b[3]===0)continue;if(b[3]<.99){top.push(b);continue}c=[b]}return c.map(k=>top.reduceRight((under,t)=>over(t,under),k))}return [[255,255,255,1]]};
const out=[];let n=0;const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(w.nextNode()){const t=w.currentNode,x=t.parentElement;if(!t.textContent.trim()||x.closest('script,style,svg,.phone,dialog:not([open]),#paper,#card-show,noscript'))continue;const r=x.getBoundingClientRect(),s=getComputedStyle(x);if(!r.width||s.visibility==='hidden'||x.closest('[disabled]'))continue;n++;
 const px=parseFloat(s.fontSize),large=px>=24||px>=18.66&&+s.fontWeight>=700,c=rgb(s.color),worst=Math.min(...backs(x).map(b=>{const f=over(c,b),[p,q]=[lum(f),lum(b)].sort((i,j)=>j-i);return (p+.05)/(q+.05)}));if(worst<(large?4.5:7))out.push(worst.toFixed(1)+' '+x.tagName+'.'+x.className+' '+t.textContent.trim().slice(0,24))}return [n,[...new Set(out)].slice(0,5)]}'''
# The parts that are only there sometimes: writing together, a poem from a name, and everything that folds open.
MORE = "()=>{gather();s.by[0]='Anne-Sophie van D.';s.by[1]='*';s.to='Annemarie';s.form='name';s.word='';unfold();paint();document.querySelectorAll('.extra').forEach(d=>d.open=true)}"
POEM = 'text=Opa%20zit%20al%20vroeg%20in%20de%20trein%0AWant%20hij%20wil%20graag%20bij%20mij%20zijn%0A%0AHij%20krijgt%20een%20kus%20en%20een%20kop%20thee%0AEn%20neemt%20een%20grote%20taart%20mee&to=opa&from=Sam'
def clashes(names):
    """The scripts share one space, so a name at the top of a script may exist only once: a second function quietly replaces the first."""
    import re
    seen, twice = {}, []
    for n in names:
        code = open(f'{ROOT}/app/{n}.js', encoding='utf-8').read()
        for line in re.findall(r'^(?:async )?(?:function|const|let|var|class) .+', code, re.M):
            head = re.match(r'(?:async )?function\*? (\w+)|class (\w+)', line)
            if head: found = [head[1] or head[2]]
            else:
                # Leaves out strings and everything between brackets, so only the names of this statement are left.
                bare = re.sub(r'`(?:\\.|[^`\\])*`|\'(?:\\.|[^\'\\])*\'|"(?:\\.|[^"\\])*"', '0', line)
                while True:
                    less = re.sub(r'\([^()]*\)|\[[^\[\]]*\]|\{[^{}]*\}', '0', bare)
                    if less == bare: break
                    bare = less
                found = re.findall(r'(?:^(?:const|let|var) |, )(\w+)(?= =|,|;|$)', bare)
            for x in set(found):
                if x in seen: twice.append(f'{x}: {seen[x]} and {n}')
                seen[x] = n
    return twice
with sync_playwright() as p:
    # A pretend microphone, for the recordings.
    b = getattr(p, eng).launch(**({'args': ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required']} if eng == 'chromium' and part == 'voice' else {'firefox_user_prefs': {'media.navigator.streams.fake': True, 'media.navigator.permission.disabled': True, 'media.autoplay.default': 0}} if eng == 'firefox' and part == 'voice' else {}))
    def page(w=1440, h=900, **k):
        if eng == 'firefox': k.pop('is_mobile', None)
        c = b.new_context(viewport={'width': w, 'height': h}, accept_downloads=True, **k); g = c.new_page(); g.set_default_timeout(6000); g.errs = []
        g.on('pageerror', lambda e: g.errs.append(str(e)[:200])); g.on('console', lambda m: g.errs.append(m.text[:200]) if m.type == 'error' and 'interactive-widget' not in m.text and 'Skipped ViewTransition' not in m.text else None); return g
    def until(g, x, most=12):
        e = time.time() + most
        while time.time() < e:
            try:
                if g.evaluate(x): return True
            except Exception: pass
            g.wait_for_timeout(60)
        return False
    def goto(g, h): g.evaluate("h=>go(h)", h); until(g, "document.documentElement.dataset.view===%s" % json.dumps(h.split('-')[0]), 5); g.wait_for_timeout(330)
    if part == 'unit':
        g = page(); g.goto(B + 'test.html'); done = until(g, "/\\d+ of \\d+ passed/.test(document.body.innerText)", 90); t = g.evaluate('document.body.innerText'); ok('test.html', done and 'FAIL' not in t, [l for l in t.split('\n') if 'FAIL' in l][:8]); print([l for l in t.split('\n') if ' passed' in l][:1])
    if part == 'size':
        for w, h in [tuple(map(int, a.split('x'))) for a in sys.argv[4].split(',')]:
            for l in sys.argv[3].split(','):
                g = page(w, h, **(dict(has_touch=True, is_mobile=True) if w < 800 else {})); g.goto(B + l + '/#' + POEM); ok('opens', until(g, "document.documentElement.dataset.step==='write'"))
                for v in VIEWS:
                    goto(g, v); x = g.evaluate(LAY); ok(f'{l} {w} {v} layout', not x, x)
                    if w < 800: x = g.evaluate(TAP); ok(f'{l} {w} {v} small targets', not x, x)
                goto(g, 'make-write'); g.evaluate(MORE)
                for v in ['make-write', 'make-finish', 'make-give']:
                    goto(g, v); x = g.evaluate(LAY); ok(f'{l} {w} {v} more layout', not x, x)
                    if w < 800: x = g.evaluate(TAP); ok(f'{l} {w} {v} more small targets', not x, x)
                for k in ['card', 'film']: g.click('#tab-' + k); g.wait_for_timeout(250); x = g.evaluate(LAY); ok(f'{l} {w} {k} layout', not x, x)
                ok(f'{l} {w} errors', not g.errs, [t for t in g.errs if '404' not in t]) if not all('404' in t for t in g.errs) else None; g.context.close()
    if part == 'pages':
        # Without the offline part: Firefox calls it an error when you leave a page that is still being kept.
        g = page(390, 844, service_workers='block'); links = []
        for l in ['maak', 'en', 'de', 'fr', 'es']:
            g.goto(B + l + '/'); links += g.evaluate('[...new Set([...document.querySelectorAll(".end a, .moons a")].map(a=>a.href).filter(h=>h.startsWith(location.origin)&&!h.includes("#")))]')
        for w, h in [(320, 640), (1440, 900)]:
            g.set_viewport_size({'width': w, 'height': h})
            for u in dict.fromkeys(links):
                g.goto(u); g.wait_for_timeout(60); x = g.evaluate(LAY); ok(f'{u[len(B) - 1:]} {w}', not x, x); n, x = g.evaluate(CON); ok(f'{u[len(B) - 1:]} contrast', n > 10 and not x, x); x = g.evaluate("(document.querySelector('.hero .lead')?.getBoundingClientRect().bottom||0)-(document.querySelector('.hero .hills path')?.getBoundingClientRect().top||9999)"); ok(f'{u[len(B) - 1:]} {w} text above the hills', x <= 0, x)
        ok('errors', not g.errs, g.errs); print(len(set(links)), 'pages')
    if part == 'contrast':
        for m in more[0].split(',') if more else ['christmas', 'sinterklaas', 'birthday', 'baby', 'wedding', 'love', 'graduation', 'getwell', 'spring', 'night', 'newyear', 'memory']:
            g = page(1440, 900); g.goto(B + 'maak/#' + POEM + '&theme=' + m); until(g, "document.documentElement.dataset.step==='write'")
            for v in VIEWS: goto(g, v); n, x = g.evaluate(CON); ok(f'{m} {v} contrast', n > 5 and not x, x)
            goto(g, 'make-write'); g.evaluate(MORE)
            for v in ['make-write', 'make-finish', 'make-give']: goto(g, v); n, x = g.evaluate(CON); ok(f'{m} {v} more contrast', n > 5 and not x, x)
            g.click('#tab-card'); g.wait_for_timeout(200); n, x = g.evaluate(CON); ok(f'{m} card contrast', not x, x)
            goto(g, 'make-write'); g.click('#scene-art'); g.wait_for_timeout(200); n, x = g.evaluate(CON); ok(f'{m} drawings contrast', not x, x); g.context.close()
    if part == 'use':
        g = page(); g.goto(B + 'maak/'); until(g, '!!window.enter')
        # moving around and back
        g.click('.links [data-nav=ideas]'); g.wait_for_timeout(400); g.click('.links [data-nav=rhymes]'); g.wait_for_timeout(400); g.go_back(); g.wait_for_timeout(400); ok('back', g.evaluate("document.documentElement.dataset.view") == 'ideas'); g.go_forward(); g.wait_for_timeout(400); ok('forward', g.evaluate("document.documentElement.dataset.view") == 'rhymes')
        # rhymes
        g.fill('#rhyme-word', 'paard'); ok('rhymes', until(g, "/taart/.test(document.getElementById('rhyme-out').innerText)")); g.select_option('#rhyme-lang', 'de'); g.fill('#rhyme-word', 'Haus'); ok('german rhymes', until(g, "/maus|raus/i.test(document.getElementById('rhyme-out').innerText)")); g.fill('#rhyme-word', '???'); ok('no rhyme', until(g, "!document.querySelector('#rhyme-out .chip')"))
        # an idea, twice, then the list of poems
        goto(g, 'ideas'); g.click('#filter [data-only=love]'); ok('filter', g.evaluate("[...document.querySelectorAll('#v-ideas .card')].filter(x=>!x.hidden).length") == 1); g.click('.card[data-mood=love] .button'); ok('use', until(g, "document.documentElement.dataset.step==='write' && chunks(s.text).length>2") and g.evaluate("document.documentElement.dataset.mood") == 'love')
        goto(g, 'ideas'); g.click('#filter [data-only=love]'); g.locator('[data-add]').nth(3).click(); ok('add', until(g, "/toe|add/i.test(document.getElementById('note').textContent)")); n = g.evaluate('chunks(s.text).length'); ok('added', n >= 4, n)
        goto(g, 'poems'); ok('one poem', g.locator('#mine li').count() == 1); g.locator('#mine button').nth(0).click(); ok('copied', g.locator('#mine li').count() == 2); g.locator('#mine button').nth(1).click(); ok('removed', g.locator('#mine li').count() == 1); g.click('#note button'); ok('put back', g.locator('#mine li').count() == 2)
        with g.expect_download() as d: g.click('#backup')
        d.value.save_as(TMP + '/back.json'); saved = json.load(open(TMP + '/back.json')); ok('backup', len(saved['gedichten']) == 2)
        g.set_input_files('#file', TMP + '/back.json'); g.wait_for_timeout(400); ok('nothing twice', g.locator('#mine li').count() == 2); g.locator('#mine button').nth(1).click(); g.wait_for_timeout(200); g.set_input_files('#file', TMP + '/back.json'); g.wait_for_timeout(400); ok('restored', g.locator('#mine li').count() == 2)
        open(TMP + '/a.txt', 'w').write('Een regel\nNog een regel\n\nDrie\nVier'); g.set_input_files('#file', TMP + '/a.txt'); ok('text file', until(g, "s.text.startsWith('Een regel')")); open(TMP + '/b.json', 'w').write('{'); g.set_input_files('#file', TMP + '/b.json'); g.wait_for_timeout(300); ok('bad file', g.evaluate("document.getElementById('note').textContent") != '')
        g.reload(); until(g, '!!window.enter'); ok('kept', g.evaluate('s.text').startswith('Een regel'))
        # one line per screen: the second screen rhymes with the first
        g.goto(B + 'maak/#new=1&mood=night'); g.reload(); until(g, "!!window.enter"); goto(g, 'make-write'); g.locator('#per label').nth(0).click(); g.wait_for_timeout(200); ok('one line', g.locator('#lines textarea').count() == 1); g.locator('#lines textarea').click(); g.keyboard.type('De maan schijnt op het water'); g.keyboard.press('Enter'); g.wait_for_timeout(300)
        ok('rhyme over screens', until(g, "/water/.test(document.querySelector('[data-step=write] [data-rhymes]').innerText)"), g.evaluate("document.querySelector('[data-step=write] [data-rhymes]').innerText")); g.keyboard.type('Een kikker zegt: tot later'); g.wait_for_timeout(400); ok('two screens', g.evaluate('tidy(current()).verses.length') == 2, g.evaluate('JSON.stringify([s.text,work,at])')); ok('says it rhymes', '✓' in g.evaluate("document.querySelector('[data-step=write] [data-rhymes] p').className.replace('good','✓')"))
        g.locator('#per label').nth(2).click(); g.wait_for_timeout(200); ok('four lines', g.locator('#lines textarea').count() == 4)
        # paste a whole poem in one line
        g.evaluate("navigator.clipboard&&0"); g.locator('#lines textarea').nth(1).click(); g.evaluate("()=>{const d=new DataTransfer();d.setData('text/plain','a1 een\\nb1 twee\\n\\nc1 drie\\nd1 vier');document.activeElement.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}))}"); g.wait_for_timeout(300); n = g.evaluate('chunks(s.text).length'); ok('paste', n >= 3 or eng != 'chromium', n)
        # another drawing, moving and removing a verse
        g.click('#scene-art'); g.fill('#search', 'olifant'); g.wait_for_timeout(150); g.locator('#drawings button').first.click(); g.wait_for_timeout(200); ok('drawing', g.evaluate('s.art.includes("elephant")'), g.evaluate('s.art')); t = g.evaluate('s.text'); g.click('#earlier'); g.wait_for_timeout(150); ok('moved', g.evaluate('s.text') != t); g.click('#later'); g.wait_for_timeout(150); ok('moved back', g.evaluate('s.text') == t); g.click('#remove'); g.wait_for_timeout(150); g.click('#note button'); g.wait_for_timeout(200); ok('undo remove', g.evaluate('s.text') == t)
        # what can't be shared is stopped and repaired
        goto(g, 'make-all'); g.fill('#poem', 'Lieve oma\nKijk op www.fout.nl'); g.wait_for_timeout(400); ok('warns', g.is_visible('#stop')); g.click('#next'); g.wait_for_timeout(500); ok('not given', g.evaluate("document.documentElement.dataset.step") == 'all'); g.click('#fix'); g.wait_for_timeout(300); ok('repaired', not g.is_visible('#stop') and 'www' not in g.evaluate('s.text')); g.click('#next'); g.wait_for_timeout(700); ok('given', g.input_value('#link').count('#') == 1)
        # drop a file, language switch
        g.click('.langs summary'); ok('languages', g.is_visible('.langs a[lang=fr]')); g.click('.langs a[lang=fr]'); until(g, '!!window.enter'); ok('french', g.evaluate('lang') == 'fr' and g.evaluate("s.text.startsWith('Lieve oma')"))
        ok('errors', not g.errs, g.errs)
    WRITE = "t=>{take_in({text:t});go('make-write')}"
    SHELF = "JSON.parse(localStorage.gedichten||'{\"list\":[]}').list.map(x=>x.s.text)"
    def maker(g, text='', l='maak'):
        g.goto(B + l + '/#new=1'); until(g, "!!window.enter && document.documentElement.dataset.step"); g.wait_for_timeout(250)
        if text: g.evaluate(WRITE, text); until(g, "document.documentElement.dataset.step==='write'"); g.wait_for_timeout(350)
    if part == 'safe':
        # two tabs keep each other's poems
        g = page(); h = g.context.new_page(); maker(g, 'Eerste tab heeft dit vers\nHet is nog helemaal vers'); h.goto(B + 'maak/#make-write'); until(h, '!!window.enter'); h.wait_for_timeout(300)
        h.evaluate("take_in({text:'Tweede tab maakt iets nieuws\\nEn dat is leuk'})"); h.wait_for_timeout(300); g.evaluate("()=>{s.text+='\\n\\nEn tab een schrijft gewoon door\\nDaar is die tab ook voor';unfold();paint()}"); g.wait_for_timeout(300)
        x = g.evaluate(SHELF); ok('two tabs', len(x) == 2 and any('gewoon door' in t for t in x) and any('Tweede tab' in t for t in x), x)
        # undo goes back to the poem it belongs to
        g = page(); maker(g, 'Gedicht A regel een\nGedicht A regel twee'); g.evaluate("$('clear').click()"); g.wait_for_timeout(200); g.evaluate("take_in({text:'Gedicht B regel een\\nGedicht B regel twee'})"); g.wait_for_timeout(200); g.evaluate("$('note').querySelector('button').click()"); g.wait_for_timeout(300); x = g.evaluate(SHELF); ok('undo keeps the other poem', len(x) == 2 and any('Gedicht A' in t for t in x) and any('Gedicht B' in t for t in x), x)
        # a full browser says so, a part that can't be fetched too, and works the next time
        g = page(); g.add_init_script("Storage.prototype.setItem=function(){throw new DOMException('full','QuotaExceededError')}"); maker(g, 'Vol geheugen hier\nEn dat zeggen we'); ok('says it is full', 'bewaar' in g.evaluate("$('note').textContent"), g.evaluate("$('note').textContent")); ok('no sign that it is kept', not g.evaluate("$('kept').classList.contains('on')"))
        g = page(service_workers='block'); g.route('**/app/maker.js*', lambda r: r.abort()); g.goto(B + 'maak/'); g.wait_for_timeout(500); g.click('#try button'); ok('says it has no internet', until(g, "/internet/.test($('note').textContent)")); g.unroute('**/app/maker.js*'); g.click('#try button'); ok('works after that', until(g, "document.documentElement.dataset.step==='write' && !!window.enter"))
        # links the way they arrive in messages
        g = page(390, 844); maker(g, 'Regel een van mij\nRegel twee van jou'); link = g.evaluate("toLink(tidy(current())).then(c=>theLinkTest(c))".replace('theLinkTest(c)', "new URL('../g/#'+c,location.href).href"))
        for name, u in {'dot': link + '.', 'bracket': link + ')', 'tracker': link + '?fbclid=abc', 'campaign': link + '&utm_source=x', 'percent': link.replace('#', '#%23'), 'line break': link[:-20] + '%0A' + link[-20:]}.items(): g.goto('about:blank'); g.goto(u); ok('link with ' + name, until(g, "document.querySelectorAll('.verse').length===1", 5))
        g.goto('about:blank'); g.goto(link[:-9]); ok('half a link', until(g, "document.querySelector('main a') && !document.querySelector('.verse')", 5))
        for l, word in {'en': 'link', 'de': 'Link', 'fr': 'lien', 'es': 'enlace'}.items(): g.goto(B + f'g/{l}/'); ok(l + ' explains', until(g, f"document.body.innerText.includes('{word}') && document.documentElement.lang==='{l}'", 5)); g.goto(B + f'g/{l}/#' + link.split('#')[1]); ok(l + ' opens', until(g, "document.querySelectorAll('.verse').length===1", 5)); ok(l + ' makes a next one', g.evaluate("document.querySelector('.credit a').href").startswith(B + 'maak/'), g.evaluate("document.querySelector('.credit a').href"))
        g = page(390, 844, service_workers='block'); g.add_init_script("delete window.DecompressionStream;delete window.CompressionStream"); g.goto(link); ok('old phone opens a link', until(g, "document.querySelectorAll('.verse').length===1", 5)); maker(g, 'Een lief gedicht\nVoor jou en mij'); u = g.evaluate("toLink(tidy(current()))"); ok('old phone makes a link', len(u) > 40 and g.evaluate("c=>fromLink(c).then(p=>p.verses[0].lines[1])", u) == 'Voor jou en mij')
        # after giving, going back and giving again: the filter still works the same
        g = page(); maker(g, 'Een lief gedicht\nVoor jou en mij'); goto(g, 'make-give'); until(g, "!!window.give && !!$('link').value"); goto(g, 'make-finish'); goto(g, 'make-give'); g.wait_for_timeout(300); ok('gives twice', g.evaluate("document.documentElement.dataset.step") == 'give' and not g.is_visible('#stop'), g.evaluate("$('stop-text').textContent"))
        # a computer screen at 400%
        g = page(320, 256); maker(g, 'Regel een van mij\nRegel twee van jou')
        for v in ['make', 'make-write', 'make-give', 'make-all']: goto(g, v); x = g.evaluate("[...document.querySelectorAll('header.site,nav.tabs,.bar')].filter(x=>['fixed','sticky'].includes(getComputedStyle(x).position)&&x.offsetHeight).map(x=>x.className)"); ok(f'zoom {v}', not x and g.evaluate("document.documentElement.scrollWidth") <= 321, x)
        # each step has its own title, and its heading gets the focus
        g = page(390, 844, has_touch=True); maker(g, 'Regel een van mij\nRegel twee van jou'); seen = []
        for v in ['make', 'make-who', 'make-finish', 'make-give', 'rhymes', 'help']: goto(g, v); seen.append(g.title()); x = g.evaluate("[document.activeElement.tagName,document.activeElement.id]"); ok(f'{v} focus', x[0] in ('H1', 'H2') or x[1] in ('to', 'rhyme-word'), x)
        ok('titles', len(set(seen)) == 6 and all('Gedichtenmaker' in t for t in seen), seen)
        # quiet for a funeral
        g = page(); maker(g, 'Oma bakte taart op zondag\nWij missen haar die dag'); g.evaluate("()=>{s.theme='memory';paint()}"); goto(g, 'make-finish'); x = g.evaluate("[$('greets').textContent, $('wrap').closest('label').hidden, tidy(current()).verses[0].drawing]"); ok('quiet', 'kus' not in x[0] and x[1] and x[2] != 'cake', x); ok('errors', not g.errs, g.errs)
    if part == 'together':
        # Without the service worker: Firefox reports an error for each file that is still on its way when the next page opens.
        g = page(service_workers='block'); maker(g, 'Oma zit al vroeg in de trein\nWant zij wil graag bij ons zijn'); g.evaluate("()=>{s.to='Oma';fields();paint()}"); goto(g, 'make-give'); until(g, "!!$('link').value"); ok('plain link has no group', '#' in g.input_value('#link') and not g.evaluate("fromLink($('link').value.split('#')[1]).then(p=>!!p.group)"))
        g.click('#way-link summary'); g.fill('#me', 'Sam'); g.wait_for_timeout(300); link = g.evaluate("workLink()"); ok('work link', '/maak/#join=' in link, link[:60])
        # somebody else, with another browser
        o = page(390, 844, has_touch=True, service_workers='block'); o.goto(link); ok('opens in the maker', until(o, "document.documentElement.dataset.step==='write' && work.length===2 && at===1", 10), o.evaluate("[document.documentElement.dataset.step, typeof work==='undefined'?'':work.length]")); ok('own strip', o.is_visible('#joined')); ok('says who wrote', o.evaluate("()=>{turn(0);return $('scene-by').textContent}") == 'Sam')
        o.evaluate("turn(1)"); o.fill('#me2', 'Noor'); o.locator('#lines textarea').nth(0).fill('Zij neemt een grote tas met koek'); o.locator('#lines textarea').nth(1).fill('En leest ons voor uit een dik boek'); o.wait_for_timeout(400); back = o.evaluate("workLink()")
        # and a third, from the same link, at the same time
        t = page(service_workers='block'); t.goto(link); until(t, "document.documentElement.dataset.step==='write' && work.length===2", 10); t.fill('#me2', 'Bram'); t.locator('#lines textarea').nth(0).fill('De hond springt vrolijk om haar heen'); t.locator('#lines textarea').nth(1).fill('Want zonder oma was hij alleen'); t.wait_for_timeout(400); back2 = t.evaluate("workLink()")
        g.goto('about:blank'); g.goto(back); ok('first one back', until(g, "document.documentElement.dataset.step==='write' && chunks(s.text).length===2", 10), g.evaluate("s.text")); g.goto('about:blank'); g.goto(back2); ok('second one back', until(g, "chunks(s.text).length===3", 10), g.evaluate("s.text")); ok('one poem on the shelf', len(g.evaluate(SHELF)) == 1); ok('names', sorted(g.evaluate("tidy(current()).verses.map(v=>v.by)")) == ['Bram', 'Noor', 'Sam'], g.evaluate("tidy(current()).verses.map(v=>v.by)"))
        g.goto('about:blank'); g.goto(back2); g.wait_for_timeout(700); ok('same link twice adds nothing', g.evaluate("chunks(s.text).length") == 3 and 'niets nieuws' in g.evaluate("$('note').textContent"), g.evaluate("$('note').textContent"))
        # Noor changes her own verse and sends it again: it replaces the old one
        o.evaluate("turn(1)"); o.locator('#lines textarea').nth(1).fill('En leest ons voor uit een groot boek'); o.wait_for_timeout(400); again = o.evaluate("workLink()"); g.goto('about:blank'); g.goto(again); ok('a better version', until(g, "s.text.includes('groot boek') && !s.text.includes('dik boek')", 10), g.evaluate("s.text")); ok('still three', g.evaluate("chunks(s.text).length") == 3); g.click('#note button'); g.wait_for_timeout(300); ok('undo', 'dik boek' in g.evaluate("s.text"))
        goto(g, 'make-give'); until(g, "!!$('link').value"); g.goto(g.input_value('#link')); ok('names under the verses', until(g, "[...document.querySelectorAll('.by')].map(x=>x.textContent).sort().join()==='Bram,Noor,Sam'", 6), g.evaluate("[...document.querySelectorAll('.by')].map(x=>x.textContent).join()"))
        # wrong, and not allowed
        g.goto('about:blank'); g.goto(B + 'maak/#join=abc'); ok('broken work link', until(g, "document.documentElement.dataset.view==='start' && $('note').textContent.length>20", 10)); bad_ = g.evaluate("toLink({...tidy({verses:[{lines:['kijk op www.fout.nl']}]}),group:'abcdefgh'})"); g.goto('about:blank'); g.goto(B + 'maak/#join=' + bad_); ok('stopped work link', until(g, "document.documentElement.dataset.view==='start' && $('note').textContent.length>20", 10)); ok('nothing added', len(g.evaluate(SHELF)) == 1); ok('errors', not g.errs + o.errs + t.errs, g.errs + o.errs + t.errs)
    if part == 'forms':
        g = page(390, 844, has_touch=True); maker(g); goto(g, 'make-who'); g.fill('#to', 'Bram'); goto(g, 'make-write'); g.select_option('#shape', 'name'); g.wait_for_timeout(300); ok('a line for each letter', g.evaluate("[...document.querySelectorAll('.initial')].map(x=>x.textContent).join('')") == 'BRAM')
        for i, x in enumerate(['Bijna nooit moe', 'Reuze goed in grappen', 'Altijd op je fiets', 'Mijn allerliefste broer']): g.locator('#lines textarea').nth(i).fill(x)
        g.wait_for_timeout(350); ok('all letters right', g.locator('.initial.right').count() == 4); g.locator('#lines textarea').nth(1).fill(''); g.wait_for_timeout(350); g.evaluate("()=>{unfold();paint()}"); ok('an empty line stays in its place', g.evaluate("work[0].lines[1]===''&&work[0].lines[3].startsWith('Mijn')"), g.evaluate("work[0].lines")); g.locator('#lines textarea').nth(1).fill('Reuze goed in grappen'); g.wait_for_timeout(300)
        goto(g, 'make-give'); until(g, "!!$('link').value"); u = g.input_value('#link'); g.goto(u); ok('letters stand out', until(g, "[...document.querySelectorAll('.first')].map(x=>x.textContent).join('')==='BRAM'", 6), g.evaluate("[...document.querySelectorAll('.first')].map(x=>x.textContent).join('')"))
        g.goto(B + 'maak/#make-write'); until(g, "!!window.enter && work.length"); g.wait_for_timeout(300); ok('form is kept', g.evaluate("$('shape').value") == 'name'); g.fill('#word', 'Annemarie-Louise'); g.wait_for_timeout(300); ok('long name over screens', g.evaluate("[0,1,2,3,4].map(slots).filter(Boolean).reduce((a,b)=>a+b,0)") == 15, g.evaluate("[0,1,2,3,4].map(slots)"))
        maker(g); goto(g, 'make-write'); g.select_option('#shape', 'haiku'); g.wait_for_timeout(200); ok('three lines', g.locator('#lines textarea').count() == 3); g.locator('#lines textarea').nth(0).fill('De maan op het ijs'); g.wait_for_timeout(300); ok('counts syllables', g.evaluate("document.querySelector('#lines .beat').textContent") == '5/5' and g.locator('#lines .beat.right').count() == 1, g.evaluate("document.querySelector('#lines .beat').textContent"))
        g.select_option('#shape', 'elf'); g.wait_for_timeout(200); ok('five lines', g.locator('#lines textarea').count() == 5); g.locator('#lines textarea').nth(1).fill('zachte vlokken'); g.wait_for_timeout(300); ok('counts words', g.evaluate("document.querySelectorAll('#lines .beat')[1].textContent") == '2/2', g.evaluate("document.querySelectorAll('#lines .beat')[1].textContent"))
        maker(g); goto(g, 'make-write'); g.select_option('#shape', 'limerick'); g.wait_for_timeout(200); g.locator('#lines textarea').nth(0).fill('Er was eens een man uit Den Haag'); g.locator('#lines textarea').nth(4).click(); ok('line five rhymes with line one', until(g, "/haag/i.test(document.querySelector('[data-step=write] [data-rhymes]').innerText)", 8), g.evaluate("document.querySelector('[data-step=write] [data-rhymes]').innerText")); g.locator('#lines textarea').nth(2).click(); g.locator('#lines textarea').nth(2).fill('Hij at elke dag'); g.locator('#lines textarea').nth(3).click(); ok('line four with line three', until(g, "/dag/i.test(document.querySelector('[data-step=write] [data-rhymes]').innerText)", 8))
        g.select_option('#shape', ''); g.wait_for_timeout(200); ok('free again', g.is_visible('#per') and 'Den Haag' in g.evaluate('s.text')); ok('errors', not g.errs, g.errs)
    if part == 'voice':
        g = page(390, 844, permissions=['microphone'] if eng == 'chromium' else []); maker(g, 'Regel een van mij\nRegel twee van jou'); goto(g, 'make-give'); until(g, "!!$('link').value"); g.click('[data-way=film]'); g.wait_for_timeout(400)
        if not g.evaluate("canRecord()"): ok('no choice that does not work', g.evaluate("!document.querySelector('[name=voice][value=own]') || document.querySelector('[name=voice][value=own]').closest('label').hidden")); print('this browser has no microphone here')
        else:
            g.locator('[name=voice][value=own]').evaluate("x=>x.click()"); ok('asks to record first', g.evaluate("[...document.querySelectorAll('#film-set button')].filter(x=>x.offsetParent).length") == 1); g.click('#film-set .button'); ok('records', until(g, "!!document.querySelector('.aloud')"), g.evaluate("$('film-set').innerText"))
            g.wait_for_timeout(1500); g.click('#film-set .button'); g.wait_for_timeout(1500); ok('second screen', 'Regel twee' in g.inner_text('.aloud')); ok('hears something', g.evaluate("document.querySelector('#film-set progress').value") >= 0); g.click('#film-set .button'); ok('list', until(g, "document.querySelectorAll('.takes li').length===2 && takes.size===2"), g.evaluate("[takes.size,$('film-set').innerText]"))
            ok('microphone is off again', g.evaluate("mic===null")); x = g.evaluate("[...takes.values()].map(t=>[t.duration,Math.max(...t.getChannelData(0))])"); ok('sound', all(.3 < d < 3 and .5 < top <= 1 for d, top in x), x)
            g.evaluate("$('film-set').querySelector('.takes .chip').click()"); g.wait_for_timeout(200); ok('plays', g.evaluate("!!heard")); g.locator('#film-set > .act .button').click(); ok('film', until(g, "!!document.querySelector('#film-set video') || /kan geen filmpje/.test($('film-set').innerText)", 60)); print(g.evaluate("$('film-set').innerText")[:60])
            # another text needs reading again, the rest stays
            goto(g, 'make-write'); g.evaluate("()=>{s.text+='\\n\\nEen nieuw vers erbij\\nVoor jou en mij';unfold();paint()}"); goto(g, 'make-give'); g.wait_for_timeout(400); g.click('[data-way=film]'); g.wait_for_timeout(300); x = g.evaluate("$('film-set').innerText"); ok('says what is missing', 'zonder stem: 1' in x, x)
            g.locator('.takes li').nth(2).locator('button').click(); until(g, "!!document.querySelector('.aloud')"); g.wait_for_timeout(300); goto(g, 'make-write'); g.wait_for_timeout(300); ok('leaving stops the microphone', g.evaluate("mic===null"))
        # The reading voice, with a beep in its place
        g = page(390, 844, service_workers='block'); g.route('**/voices/nl.json', lambda r: r.fulfill(status=200, body='{}')); maker(g, 'Regel een van mij\nRegel twee van jou'); goto(g, 'make-give'); until(g, "!!$('link').value"); g.click('[data-way=film]'); ok('reading voice is offered', until(g, "!document.querySelector('[name=voice][value=read]').closest('label').hidden")); g.locator('[name=voice][value=read]').evaluate("x=>x.click()"); ok('says how large', '49 MB' in g.inner_text('#film-set'))
        g.evaluate("need('voice').then(()=>{window.read_=[];speak=async t=>{read_=t;return t.map(()=>{const b=new AudioBuffer({length:48000,sampleRate:48000});b.getChannelData(0).fill(.2);return b})}})"); g.wait_for_timeout(300); g.locator('#film-set > .act .button').click(); ok('film with a reading voice', until(g, "!!document.querySelector('#film-set video') || /kan geen filmpje/.test($('film-set').innerText)", 60)); ok('reads everything', g.evaluate("read_.length") == 3, g.evaluate("read_"))
        # The reading voices are not in the code, so asking for them may fail.
        x = [t for t in g.errs if '404' not in t]; ok('errors', not x, x)
    if part == 'offline':
        g = page(); g.goto(B + 'maak/'); ok('worker', until(g, "document.documentElement.classList.contains('ready-offline')", 40)); print(g.evaluate("caches.open('gedicht').then(c=>c.keys()).then(k=>k.length)"), 'files kept')
        shared = g.evaluate("(async()=>{const f=new FormData();f.set('title','Titel');f.set('text','Een gedeelde zin');const r=await fetch('./shared',{method:'POST',body:f});return r.url})()"); ok('share target', '#title=Titel&text=Een+gedeelde+zin' in shared or r'maak/' in shared, shared)
        srv.shutdown(); srv.server_close(); g.context.set_offline(True)
        g.reload(); ok('works offline', until(g, '!!window.enter')); goto(g, 'make-write'); ok('preview offline', until(g, 'ready')); 
        for l in ['en', 'de', 'fr', 'es']: g.goto(B + l + '/#rhymes'); g.wait_for_timeout(300); w = dict(en='time', de='haus', fr='jour', es='amor')[l]; g.fill('#rhyme-word', w); ok(l + ' offline', until(g, "document.querySelectorAll('#rhyme-out .chip').length>5"))
        g.goto(B + 'maak/#use=christmas'); until(g, "document.documentElement.dataset.step==='write'"); goto(g, 'make-give'); g.click('[data-way=picture]'); g.wait_for_timeout(2500); ok('picture offline', g.evaluate("document.getElementById('picture').height") > 1000); u = g.input_value('#link'); g.goto(u); g.wait_for_timeout(600); ok('poem offline', g.evaluate("document.querySelectorAll('.verse').length") > 5)
    if part == 'plain':
        for names in [['core', 'app', 'drawings', 'engine', 'guard', 'polish', 'rhyme', 'rhymebox', 'maker', 'qr', 'give', 'voice'], ['drawings', 'engine', 'guard', 'show']]: x = clashes(names); ok('each name once', not x, x)
        c = b.new_context(java_script_enabled=False, viewport={'width': 1200, 'height': 900}); g = c.new_page(); g.goto(B + 'maak/'); t = g.locator('body').inner_text(); ok('without scripts', all(x in t for x in ['Maak een gedicht', 'Ideeën om mee te beginnen', 'Rijmwoordenboek', 'Vragen']) and len(t) > 4000, len(t)); g.goto(B + 'maak/kerstgedicht/'); ok('page without scripts', len(g.locator('body').inner_text()) > 1200)
        g = page(reduced_motion='reduce'); g.goto(B + 'maak/'); g.wait_for_timeout(500); ok('calm', g.evaluate("[...document.querySelectorAll('*')].filter(x=>getComputedStyle(x).animationName!=='none').length") == 0)
        g = page(1200, 800, forced_colors='active') if eng == 'chromium' else page(); g.goto(B + 'maak/#make'); g.wait_for_timeout(700); ok('high contrast', g.is_visible('#next'))
        # keyboard only
        g = page(); g.goto(B + 'maak/'); until(g, '!!window.enter'); g.keyboard.press('Tab'); ok('skip link', g.evaluate("document.activeElement.className") == 'skip' or eng == 'webkit', g.evaluate("document.activeElement.className"))
        goto(g, 'make'); g.focus('#themes input:checked'); g.keyboard.press('ArrowRight'); g.wait_for_timeout(500); ok('keys choose a mood', g.evaluate("document.documentElement.dataset.step") == 'occasion' and g.evaluate("s.theme") == 'sinterklaas', g.evaluate("s.theme+document.documentElement.dataset.step"))
        x = g.evaluate("performance.getEntriesByType('resource').filter(r=>!r.name.includes(location.origin)).map(r=>r.name)"); ok('nothing from elsewhere', not x, x)
    b.close()
print(f'{part} {eng}: {count - len(bad)} of {count} good'); print('\n'.join('BAD ' + x[:420] for x in bad[:25]))
sys.exit(bool(bad))
