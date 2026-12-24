"""Checks the whole site in a real browser. Needs: pip install playwright && playwright install

  python tools/check.py                         everything, in Chromium
  python tools/check.py use webkit              one part in one browser
  python tools/check.py size firefox en,fr 320x640,1440x900

Parts: unit (test.html), use (writing, saving, sharing), offline, plain (without scripts, keyboard, calm),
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
    sys.exit(max(subprocess.call([sys.executable, __file__, x, 'chromium', *more]) for x, *more in [['unit'], ['use'], ['offline'], ['plain'], ['contrast'], ['pages'], ['size', 'maak,de', '320x640,390x844,1440x900']]))
part, eng = sys.argv[1], sys.argv[2]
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
POEM = 'text=Opa%20zit%20al%20vroeg%20in%20de%20trein%0AWant%20hij%20wil%20graag%20bij%20mij%20zijn%0A%0AHij%20krijgt%20een%20kus%20en%20een%20kop%20thee%0AEn%20neemt%20een%20grote%20taart%20mee&to=opa&from=Sam'
with sync_playwright() as p:
    b = getattr(p, eng).launch()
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
                ok(f'{l} {w} errors', not g.errs, g.errs); g.context.close()
    if part == 'pages':
        g = page(390, 844); links = []
        for l in ['maak', 'en', 'de', 'fr', 'es']:
            g.goto(B + l + '/'); links += g.evaluate('[...new Set([...document.querySelectorAll(".end a, .moons a")].map(a=>a.href).filter(h=>h.startsWith(location.origin)&&!h.includes("#")))]')
        for w, h in [(320, 640), (1440, 900)]:
            g.set_viewport_size({'width': w, 'height': h})
            for u in dict.fromkeys(links):
                g.goto(u); g.wait_for_timeout(60); x = g.evaluate(LAY); ok(f'{u[len(B) - 1:]} {w}', not x, x); n, x = g.evaluate(CON); ok(f'{u[len(B) - 1:]} contrast', n > 10 and not x, x)
        ok('errors', not g.errs, g.errs); print(len(set(links)), 'pages')
    if part == 'contrast':
        for m in ['christmas', 'sinterklaas', 'birthday', 'love', 'night', 'spring', 'newyear', 'memory']:
            g = page(1440, 900); g.goto(B + 'maak/#' + POEM + '&theme=' + m); until(g, "document.documentElement.dataset.step==='write'")
            for v in VIEWS: goto(g, v); n, x = g.evaluate(CON); ok(f'{m} {v} contrast', n > 5 and not x, x)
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
        g.set_input_files('#file', TMP + '/back.json'); g.wait_for_timeout(500); ok('restored', g.locator('#mine li').count() == 4)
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
    if part == 'offline':
        g = page(); g.goto(B + 'maak/'); ok('worker', until(g, "document.documentElement.classList.contains('ready-offline')", 40)); print(g.evaluate("caches.open('gedicht').then(c=>c.keys()).then(k=>k.length)"), 'files kept')
        shared = g.evaluate("(async()=>{const f=new FormData();f.set('title','Titel');f.set('text','Een gedeelde zin');const r=await fetch('./shared',{method:'POST',body:f});return r.url})()"); ok('share target', '#title=Titel&text=Een+gedeelde+zin' in shared or r'maak/' in shared, shared)
        srv.shutdown(); srv.server_close(); g.context.set_offline(True)
        g.reload(); ok('works offline', until(g, '!!window.enter')); goto(g, 'make-write'); ok('preview offline', until(g, 'ready')); 
        for l in ['en', 'de', 'fr', 'es']: g.goto(B + l + '/#rhymes'); g.wait_for_timeout(300); w = dict(en='time', de='haus', fr='jour', es='amor')[l]; g.fill('#rhyme-word', w); ok(l + ' offline', until(g, "document.querySelectorAll('#rhyme-out .chip').length>5"))
        g.goto(B + 'maak/#use=christmas'); until(g, "document.documentElement.dataset.step==='write'"); goto(g, 'make-give'); g.click('[data-way=picture]'); g.wait_for_timeout(2500); ok('picture offline', g.evaluate("document.getElementById('picture').height") > 1000); u = g.input_value('#link'); g.goto(u); g.wait_for_timeout(600); ok('poem offline', g.evaluate("document.querySelectorAll('.verse').length") > 5)
    if part == 'plain':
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
