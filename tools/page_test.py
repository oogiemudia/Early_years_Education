"""Tries the app's pages in a desktop browser: every screen, every button, small phones, dark and dyslexia display,
   an upgrade from version 1, and damaged data. python3 tools/page_test.py [folder for screenshots]"""
import asyncio, functools, http.server, json, os, random, sys, threading
from playwright.async_api import async_playwright
WWW = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app/src/main/assets/www')
OUT = sys.argv[1] if len(sys.argv) > 1 else ''
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=WWW)); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/index.html'; bad = []
def check(n, ok, info=''):
    print(('PASS ' if ok else 'FAIL ') + n, info if not ok else '', flush=True)
    if not ok: bad.append(n)
SEED = """()=>{const E=ENGINE,C=CONTENT,k=E.newKid('Ada'),S=__sbs.state,T='2026-12-23';k.id='kada1';k.born='2023-07';Object.keys(k.levels).forEach(x=>k.levels[x]=2);k.focus=['needs','speak','peers'];k.goals=['Join a shared activity with one or two children for about five minutes.','Ask for what she needs with a word or sign, three times a session.'];
 S.kids.push(k);S.cur=k.id;let n=0;for(let i=27;i>=0;i--){const d=E.addDays(T,-i);E.ensurePlan(S,k,d,1);Object.keys(k.plan[d]||{}).forEach(sl=>{if(i===0||(n++)%5===4)return;const a=C.byId[k.plan[d][sl]];k.log.push({d,act:a.id,skill:a.skill,level:a.level,area:a.area,slot:sl,res:['own','hint','shown'][n%3]})})}
 k.journal=[{id:'a1',d:'2026-12-20',text:'Said “more juice” to her cousin and waited.',tags:['CL','PSED'],g:[k.goals[0]]},{id:'b1',d:'2026-12-22',text:'Counted five strawberries.',tags:['MAT'],g:[]}];k.meetings=[{id:'m1',d:'2026-12-01',who:'Key worker',said:'Settling well.',well:'Shapes',agreed:'Practise “my turn”',next:'2027-01-12'}];k.dates=[{d:'2027-01-12',t:'Plan review'}];k.cards={dog:{n:4,due:'2026-12-22',first:'2026-12-01',last:2}};
 S.fmt={Watch:{n:3,yes:3,partly:0},Read:{n:2,yes:0,partly:1}};S.lessons={kada1needs:{done:'2026-12-10'}};S.slips=['peers.0'];localStorage.setItem('sbs',JSON.stringify(S))}"""
OVER = "()=>[...document.querySelectorAll('.inner *,.nav *,.appbar *,.sheet *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)&&!e.closest('.pages,.chips.line')}).slice(0,3).map(e=>e.tagName+'.'+e.className+':'+(e.textContent||'').slice(0,30))"
ROUTES = ['home', 'plan', 'play', 'nursery', 'progress', 'more', 'coach', 'learn', 'lesson', 'quiz', 'library', 'voice', 'words', 'goals', 'log', 'children', 'child', 'settings', 'about', 'evidence', 'style', 'skill', 'act', 'note', 'meet', 'room']
ARGS = {'lesson': "{id:'needs'}", 'skill': "{id:'peers'}", 'act': "{id:'needs-2a'}", 'meet': "{m:{id:'x',d:'2026-12-23'}}"}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'])
        async def page(w=390, h=800, now='2026-12-23T15:20:00', seed=True, **k):
            c = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=k.pop('dpr', 1), has_touch=True, **k); g = await c.new_page(); g.errs = []
            g.on('pageerror', lambda e: g.errs.append(str(e))); g.on('console', lambda m: g.errs.append(m.text) if m.type == 'error' else None)
            await g.add_init_script(f"window.__now='{now}';window.open=u=>{{(window.__opened=window.__opened||[]).push(u)}}"); await g.goto(URL)
            if seed: await g.evaluate(SEED); await g.reload(); assert await g.evaluate("!!document.querySelector('.nav')"), 'the app is not past setup'
            return g
        async def go(g, r):
            await g.evaluate(f"__sbs.go('{r}',{ARGS.get(r, '{}')})"); assert await g.evaluate(f"__sbs.route.n==='{r}'&&!!document.querySelector('.inner').children.length"), r
        # every screen
        g = await page(dpr=2 if OUT else 1)
        for r in ROUTES:
            await go(g, r); await g.wait_for_timeout(60); o = await g.evaluate(OVER)
            if o: check(f'{r} fits', False, o)
            if OUT:
                h = await g.evaluate("document.querySelector('.inner').scrollHeight+140"); await g.set_viewport_size({'width': 390, 'height': max(800, min(3000, h))}); await g.wait_for_timeout(80); await g.screenshot(path=f'{OUT}/{r}.png'); await g.set_viewport_size({'width': 390, 'height': 800})
        for r, subs in (('play', ['games', 'cards', 'print']), ('nursery', ['targets', 'theme', 'moments', 'meetings', 'summary']), ('room', ['list', 'acts', 'shops', 'week', 'boxes'])):
            for s in subs:
                await g.evaluate(f"__sbs.go('{r}',{{sub:'{s}'}})"); await g.wait_for_timeout(50); o = await g.evaluate(OVER)
                if o: check(f'{r}/{s} fits', False, o)
                if OUT: await g.screenshot(path=f'{OUT}/{r}_{s}.png')
        check('every screen opens without errors', not g.errs, g.errs[:3])
        # what the family does
        await g.evaluate("__sbs.go('home')"); await g.click('.nextstep [data-a=act]'); await g.click('[data-a=log][data-v=hint]'); st = await g.evaluate("__sbs.state.kids[0].log.slice(-1)[0]"); check('ticking an activity', st['res'] == 'hint' and st['d'] == '2026-12-23', st)
        await g.click('[data-a=tab][data-v=plan]'); await g.click('[data-a=miss]'); check('I’ll miss it writes down why', await g.evaluate("__sbs.state.kids[0].adapt.length>0")); await g.click('.notice [data-a=undo]'); check('undo puts it back', await g.evaluate("!!__sbs.state.kids[0].plan['2026-12-23'].bed"))
        await g.evaluate("__sbs.state.kids[0].log=__sbs.state.kids[0].log.filter(l=>l.d!=='2026-12-23');__sbs.go('home')"); await g.click('[data-a=energy][data-v=low]'); check('a low day keeps only the story', await g.evaluate("Object.keys(__sbs.state.kids[0].plan['2026-12-23']).join()") == 'bed')
        await g.click('[data-a=tab][data-v=play]'); await g.click('[data-a=libdone]'); await g.click('[data-a=helped][data-v=yes]'); check('For you learns what helps', await g.evaluate("Object.values(__sbs.state.fmt).reduce((a,f)=>a+f.n,0)") == 6)
        await g.click('[data-a=sub][data-v=cards]'); await g.click('[data-a=cardgo]')
        for i in range(20):
            if not await g.query_selector('[data-a=cshow]'): break
            await g.click('[data-a=cshow]'); await g.click(f'[data-a=crate][data-v="{i % 3}"]')
        check('word cards finish and come back later', await g.evaluate("ENGINE.cardsDue(__sbs.state.kids[0],'2026-12-23').length===0&&ENGINE.cardsDue(__sbs.state.kids[0],'2026-12-24').length>0")); await g.click('[data-a=cclose]')
        await go(g, 'lesson'); 
        for i in (0, 1): await g.click(f'[data-a=ans][data-i="{i}"][data-v="0"]')
        check('a lesson counts once both checks are answered', await g.evaluate("!!__sbs.state.lessons.kada1needs.done&&__sbs.state.slips.length>0"))
        await go(g, 'quiz')
        for i in range(5): await g.click('[data-a=qans][data-v="1"]'); await g.click('[data-a=qnext]')
        check('quiz ends with a score', 'of 5' in await g.inner_text('.inner'))
        await go(g, 'library'); await g.fill('#lq', 'makaton'); check('library search', 0 < await g.evaluate("document.querySelectorAll('#libl .li').length") < 5)
        for kind in ('coach', 'idea', 'stuck', 'week', 'story', 'nursery'):
            t = await g.evaluate(f"__sbs.brief('{kind}','needs')")
            if 'Ada' in t or '{' in t or 'undefined' in t or len(t) > 1500: check(f'tutor prompt {kind}', False, t)
        await g.click('[data-a=back]'); await g.click('[data-a=tutor]'); await g.click('[data-a=chatput][data-v=idea]'); check('tutor prompts never hold the name', 'my child' in (await g.evaluate('window.__chat')).lower() and 'Ada' not in await g.evaluate('window.__chat')); await g.click('.overlay [data-a=back]')
        await go(g, 'goals'); await g.fill('#refl', 'Good week'); await g.click('[data-a=npace][data-v=story]'); await g.click('[data-a=rsave]'); check('a lighter next week', await g.evaluate("[1,3,5].every(i=>Object.keys(__sbs.state.kids[0].plan[ENGINE.addDays('2026-12-27',i)]||{}).every(s=>s==='bed'))&&__sbs.state.reflect['2026-12-21'].text==='Good week'"))
        await g.evaluate("onDevice('shared',{text:'We are learning about farm animals'})"); check('nursery theme from another app', await g.evaluate("__sbs.state.kids[0].theme.id") == 'farm')
        await go(g, 'note'); await g.fill('#ntx', 'She said thank you and counted ten'); await g.click('[data-a=ngoal]'); await g.click('[data-a=nsave]'); n = await g.evaluate("__sbs.state.kids[0].journal.slice(-1)[0]"); check('a moment is tagged to areas and a target', 'MAT' in n['tags'] and len(n['g']) == 1, n)
        await go(g, 'meet'); await g.fill('#m-said', 'Hello'); await g.click('[data-a=meetsave]'); check('meeting saved', await g.evaluate("__sbs.state.kids[0].meetings.length") == 2)
        await g.evaluate("window.__r=null;(async()=>{const k=__sbs.state.kids[0];window.__r=[(await PRINT.cardsPdf(['dog','cat','cup','ball','duck','cow','pig'],k)).length,PRINT.summaryPdf(k,4,'2026-12-23','').length]})()"); await g.wait_for_timeout(1500); check('word cards and summary print', min(await g.evaluate('window.__r') or [0]) > 5000)
        # the learning room
        bad = await g.evaluate('''()=>{const K=KIT,C=CONTENT,b=[],ids=K.ITEMS.map(x=>x.id);ids.forEach((x,i)=>ids.indexOf(x)!==i&&b.push('twice '+x));K.ITEMS.forEach(x=>{x.sh.forEach(s=>K.SHOPS[s]||K.GROUP[s]||b.push(x.id+' shop '+s));x.sk.forEach(s=>C.SK.some(k=>k.id===s)||b.push(x.id+' skill '+s));(x.lo<=x.hi&&x.a<x.b&&K.WAYS[x.w])||b.push(x.id+' numbers')});Object.entries(K.NEED).forEach(([a,n])=>{C.byId[a]||b.push('activity '+a);[...n.must,...n.show].forEach(r=>(r.x&&r.t)||b.push(a+' needs '+r.t))});Object.keys(K.SWAP).forEach(i=>K.byId[i]||b.push('swap '+i));K.FIRST.forEach(i=>K.byId[i]||b.push('first '+i));C.SK.forEach(k=>K.BOXES[k.id].in.split(' ').forEach(i=>K.byId[i]||b.push('box '+i)));return b}'''); check('the room list has no loose ends', not bad, bad)
        left = await g.evaluate("Object.values(CONTENT.byId).filter(a=>{const n=KIT.need(a.id);return !(n.must.length||n.house)||!n.show.length||n.must.some(r=>KIT.step(r.x)>0&&!KIT.SWAP[r.x.id])}).map(a=>a.id)"); check('every activity says what it needs, how to show it and what to use instead', not left, left)
        left = await g.evaluate("""()=>{const o=[];Object.keys(CONTENT.byId).forEach(id=>{__sbs.go('act',{id});const t=document.querySelector('.inner').innerText,n=KIT.need(id);if(!t.includes('What you need')||/[{}]|undefined/.test(t)||document.querySelectorAll('.li.kit').length!==n.must.length+n.show.length)o.push(id)});return o}"""); check('all 132 activity pages show their list', not left, left)
        await g.evaluate("__sbs.go('act',{id:'needs-1b'})"); p0 = await g.inner_text('.pill.gold'); await g.click('[data-a=khave][data-v=bubbles]'); p1 = await g.inner_text('.inner'); check('ticking what you have makes it ready', p0 == '1 to find' and 'Ready' in p1 and 'Not got it?' not in p1, (p0, p1[:300])); await g.click('[data-a=khave][data-v=bubbles]')
        await g.evaluate("__sbs.go('room',{sub:'acts'})"); n = await g.evaluate("document.querySelectorAll('[data-a=act1]').length"); await g.click('[data-a=kaf][data-v=ready]'); m = await g.evaluate("document.querySelectorAll('[data-a=act1]').length"); await g.select_option('[data-c=kg]', 'needs'); k = await g.evaluate("document.querySelectorAll('[data-a=act1]').length"); check('the list by activity can be narrowed', n == 132 and 40 < m < 132 and 0 < k <= 10, (n, m, k))
        await g.evaluate("window.__shared=null;window.__printed=null;__sbs.go('act',{id:'peers-4a'})"); await g.click('[data-a=shareact]'); t = await g.evaluate("JSON.stringify(window.__sharedText||window.__copied||'')"); check('sending an activity sends what it needs', 'You need' in t and 'waiter' in t, t[:300])
        await g.evaluate("__sbs.go('room',{sub:'start'})"); await g.click('[data-a=kstep][data-v="1"]'); n = await g.evaluate("document.querySelectorAll('.li.kit').length"); await g.click('[data-a=khave][data-v=crayon]'); await g.click('[data-a=kneed]'); m = await g.evaluate("document.querySelectorAll('.li.kit').length"); check('ticking something off the list', n - m == await g.evaluate("KIT.FIRST.filter(i=>__sbs.state.kit[i]===1).length"), (n, m)); await g.click('[data-a=kneed]')
        await g.click('[data-a=kst][data-v=""]'); await g.fill('#kq', 'easel'); check('searching the list', 0 < await g.evaluate("document.querySelectorAll('#kitl .li').length") < 4); await g.click('[data-a=kit1][data-v=easel]'); t = await g.inner_text('.sheet'); await g.click('.sheet [data-a=kout] >> nth=-1'); u = await g.evaluate("(window.__opened||[]).slice(-1)[0]"); check('an item says what it’s for and where to look', 'Second-hand is fine' in t and 'Vinted' in t and u.startswith('https://') and 'easel' in u, (t[:200], u))
        await g.click('.sheet [data-a=khave2]'); await g.fill('.sheet [data-c=kpaid]', '32.50'); await g.dispatch_event('.sheet [data-c=kpaid]', 'change'); await g.evaluate("document.querySelector('.scrim').click();__sbs.go('room',{sub:'start'})"); check('what you paid adds up', '£32.5' in await g.inner_text('.inner'), (await g.inner_text('.inner'))[:120])
        await g.evaluate("__sbs.go('room',{sub:'shops'})"); await g.fill('#kham', '80'); check('the auction sum is right', '£120' in await g.inner_text('#khamr')); await g.click('[data-a=kmsg][data-v=want]'); w = await g.evaluate('window.__copied'); check('the wanted post never holds the name', 'Wanted' in w and 'Ada' not in w and '{' not in w, w[:200])
        await g.evaluate("window.__shared=null;__sbs.go('room',{sub:'start'})"); await g.click('[data-a=ksend]'); await g.wait_for_timeout(1200); pdf = await g.evaluate("window.__shared&&window.__shared.b64||''"); check('the shopping list prints', len(pdf) > 20000, len(pdf))
        if OUT and pdf: import base64; open(f'{OUT}/list.pdf', 'wb').write(base64.b64decode(pdf))
        check('nothing went wrong on the way', not g.errs, g.errs[:3])
        # spoken words land in the right box
        await go(g, 'voice'); await g.evaluate("DEVICE.canSpeak=()=>true;0"); await g.click('[data-a=speak][data-for=pad]'); await g.evaluate("onDevice('dictate',{kind:'final',text:'she shared her cake comma twice full stop'});onDevice('dictate',{kind:'final',text:'then she waved'});onDevice('dictate',{kind:'end',text:''})"); check('Speak writes tidy words', (await g.input_value('#pad')) == 'She shared her cake, twice. Then she waved', await g.input_value('#pad'))
        # the app replacing itself: version 2.0 can't, then it needs allowing, then it's on
        for name, ap, want in (('version 2.0 offers the last file', 'null', 'One last file to install'), ('asks to be allowed once', "{name:'2.1.0',found:'',allowed:false,silent:true,auto:true,error:'',fresh:''}", 'Let the app update itself'), ('and then stays out of the way', "{name:'2.1.0',found:'',allowed:true,silent:true,auto:true,error:'',fresh:''}", None)):
            await g.evaluate("(a)=>{DEVICE.live=()=>({bundled:6,page:6,waiting:0,auto:true,lastError:''});DEVICE.app=()=>a}", await g.evaluate(f'({ap})')); await go(g, 'home'); t = await g.inner_text('.inner'); await go(g, 'settings'); u = await g.inner_text('.inner'); check(name, (want in t if want else 'last file' not in t and 'update itself' not in t) and ('put themselves in' in u or 'go in by themselves' in u), u[-600:])
            if OUT: await g.evaluate("document.querySelector('#s-updates').scrollIntoView()"); await g.screenshot(path=f'{OUT}/upd-{name[:9].strip()}.png'); await go(g, 'home'); await g.screenshot(path=f'{OUT}/updh-{name[:9].strip()}.png')
        await g.evaluate("onDevice('listen',{state:'playing',title:'A lesson',i:2,n:9,rate:1.25})"); check('Listen shows its player', 'part 2 of 9' in await g.inner_text('#player')); await g.context.close()
        # version 1 saved data, and rubbish
        g = await page(seed=False); await g.evaluate("""()=>{const k=ENGINE.newKid('Old');['cards','meetings','dates','review','adapt','moved'].forEach(x=>delete k[x]);k.log=[{d:'2026-12-22',act:'needs-2a',skill:'needs',level:2,area:'CL',slot:'play',res:'own'}];const s={v:1,kids:[k],cur:k.id,pace:'light',slots:ENGINE.newState().slots,repeat:30,quiet:'20:00',remind:true,playMins:15,lead:5,seen:{}};localStorage.setItem('sbs',JSON.stringify(s))}"""); await g.reload()
        for r in ROUTES: await go(g, r)
        check('version 1 data opens on every screen and is kept', not g.errs and await g.evaluate("__sbs.state.repeat===30&&__sbs.state.playMins===15&&__sbs.state.kids[0].log.length===1"), g.errs[:2]); await g.context.close()
        # small phone, big text, dyslexia font, dark, old age of day
        for name, w, js, kw in (('small phone, dyslexia font', 340, "__sbs.state.look.dys=true", {}), ('dark', 390, "__sbs.state.look.theme='dark'", {}), ('large text', 360, "document.documentElement.style.zoom=1.25", {}), ('tablet', 820, "0", {})):
            g = await page(w, **kw); await g.evaluate(js); out = []
            for r in ROUTES:
                await go(g, r); await g.wait_for_timeout(30)
                if name != 'large text': out += await g.evaluate(OVER)
                if OUT and r in ('home', 'plan', 'progress') and name != 'tablet': await g.screenshot(path=f"{OUT}/x_{name.split()[0]}_{r}.png")
            check(f'{name}: nothing runs off the edge', not out and not g.errs, (out[:3], g.errs[:2])); await g.context.close()
        # evening and mealtime: the games rest
        g = await page(now='2026-12-23T18:40:00'); await g.evaluate("__sbs.go('play',{sub:'games'})"); check('games close before bed', 'Screens off before bed' in await g.inner_text('.inner')); await g.context.close()
        # tap everything, at random
        for seed in range(3):
            random.seed(seed); g = await page()
            for i in range(450):
                await g.evaluate("""r=>{const b=[...document.querySelectorAll('button:not([disabled]),select')].filter(e=>e.offsetParent&&!/^(restore|backup|sharepdf|printpdf|pstory|ptrace|printcards|delkid|cstart|kprint|ksend|kboxprint)$/.test(e.dataset.a||''));const top=document.querySelector('#layer').innerHTML?b.filter(e=>e.closest('#layer')):document.querySelector('.sheet,.overlay')?b.filter(e=>e.closest('.sheet,.overlay')):b;const e=top[Math.floor(r*top.length)];if(e&&e.tagName==='BUTTON')e.click()}""", random.random())
                if i % 60 == 59: await g.evaluate("if(!__sbs.state.kids.length)location.reload()"); await g.wait_for_timeout(20)
                if g.errs: check(f'tapping everything, round {seed + 1}', False, (i, g.errs[:2])); break
            else: check(f'tapping everything, round {seed + 1}', True)
            await g.context.close()
        await b.close()
    print('ALL PASS' if not bad else f'{len(bad)} FAILED'); sys.exit(1 if bad else 0)
asyncio.run(main())
