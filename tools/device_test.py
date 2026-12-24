"""Drives the real app on a connected phone or emulator through adb. Uses a made-up child. Debug build only.
   python3 tools/device_test.py app-debug.apk out_folder [older-app-debuggable.apk final.apk]
   With the last two it also checks that the final app installs over an older one and keeps what was saved."""
import base64, json, os, re, subprocess, sys, time, urllib.request
import websocket

APK, OUT = sys.argv[1], sys.argv[2]; OLDER, REL = (sys.argv[3], sys.argv[4]) if len(sys.argv) > 4 else (None, None)
P = 'app.sidebyside'; os.makedirs(OUT, exist_ok=True); results = []

def adb(*a, t=60):
    r = subprocess.run(['adb', *a], capture_output=True, timeout=t); return (r.stdout + r.stderr).decode('utf8', 'replace')
def sh(c, t=60): return adb('shell', c, t=t)
def shot(n):
    time.sleep(1.2); d = subprocess.run(['adb', 'exec-out', 'screencap', '-p'], capture_output=True, timeout=60).stdout; open(f'{OUT}/{n}.png', 'wb').write(d)
def check(name, ok, info=''): results.append((name, bool(ok), str(info)[:300])); print(('PASS ' if ok else 'FAIL ') + name, str(info)[:300], flush=True)
def step(name):
    def d(f):
        try: f()
        except Exception as e:
            check(name, False, repr(e))
            try: launch(); globals()['p'] = Page()
            except Exception: pass
    return d
class Page:
    def __init__(s, want='appassets', tries=40):
        s.want = want
        for _ in range(tries):
            pid = sh(f'pidof {P}').strip().split()[0:1]
            if pid:
                adb('forward', 'tcp:9333', f'localabstract:webview_devtools_remote_{pid[0]}')
                try:
                    l = [x for x in json.load(urllib.request.urlopen('http://127.0.0.1:9333/json', timeout=5)) if x['type'] == 'page' and s.want in x['url']]
                    if l: s.url = l[0]['url']; s.ws = websocket.create_connection(l[0]['webSocketDebuggerUrl'], timeout=60, suppress_origin=True); s.n = 0; return
                except Exception: pass
            time.sleep(1.5)
        raise RuntimeError('page not reachable')
    def js(s, code):
        s.n += 1; s.ws.send(json.dumps({'id': s.n, 'method': 'Runtime.evaluate', 'params': {'expression': code, 'awaitPromise': True, 'returnByValue': True, 'userGesture': True}}))
        while True:
            m = json.loads(s.ws.recv())
            if m.get('id') == s.n:
                r = m.get('result', {}); assert 'exceptionDetails' not in r, json.dumps(r.get('exceptionDetails'))[:300]; return r.get('result', {}).get('value')
def launch(*extra): sh(f'am start -n {P}/.Main ' + ' '.join(extra)); time.sleep(6)
def ui(): sh('rm -f /sdcard/u.xml'); sh('uiautomator dump /sdcard/u.xml', t=90); return sh('cat /sdcard/u.xml') # never an old picture of the screen
def tap(pat):
    for _ in range(4):
        m = re.search(r'<node[^>]*(?:text|content-desc)="(?:%s)"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' % pat, ui())
        if m: a, b, c, d = map(int, m.groups()); sh(f'input tap {(a + c) // 2} {(b + d) // 2}'); time.sleep(1.5); return True
        time.sleep(2)
    return False

api = int(sh('getprop ro.build.version.sdk').strip()); print('Android API', api, sh("dumpsys package com.google.android.webview | grep versionName | head -1").strip())
sh('settings put global window_animation_scale 0; settings put system screen_off_timeout 1800000; settings put secure show_ime_with_hard_keyboard 0; settings put global hide_error_dialogs 1')
adb('root'); time.sleep(3); adb('wait-for-device'); sh('settings put global auto_time 0; setprop persist.sys.timezone Europe/London; date 122815402026.00; am broadcast -a android.intent.action.TIME_SET >/dev/null'); print(sh('date'))
adb('uninstall', P); print(adb('install', APK, t=180)[-60:]); adb('logcat', '-c'); launch(); shot('01-setup'); p = Page()

@step('family page')
def _():
    r = p.js("(async()=>{await document.fonts.ready;return {u:location.href,b:typeof NativeBridge,s:isSecureContext,f:document.fonts.check('16px \"Side Reader\"'),t:document.querySelector('h1').textContent,img:await new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth);i.onerror=()=>r(0);i.src='photos/duck.webp'}),out:await fetch('https://example.com').then(()=>'reached',()=>'blocked'),pic:await new Promise(r=>{const i=new Image();i.onload=()=>r('reached');i.onerror=()=>r('blocked');i.src='https://www.google.com/favicon.ico'}),sock:await new Promise(r=>{try{const w=new WebSocket('wss://echo.websocket.org');w.onopen=()=>r('reached');w.onerror=()=>r('blocked');setTimeout(()=>r('blocked'),6000)}catch(e){r('blocked')}})}})()")
    check('the family page loads and can’t reach the internet', r['b'] == 'object' and r['img'] > 0 and r['t'] == 'Side by Side' and r['out'] == r['pic'] == r['sock'] == 'blocked', r)
def until(code, secs=25):
    for _ in range(secs * 2):
        if p.js(code): return True
        time.sleep(.5)
    return False
@step('opening a starter file')
def _():
    global p
    open('/tmp/starter.json', 'w').write(json.dumps({'app': 'side-by-side', 'v': 1, 'state': {'pace': 'light', 'kids': [{'id': 'test1234', 'name': 'Zuri', 'pron': 'she', 'levels': {'needs': 3}, 'goals': ['Take turns']}]}}))
    adb('push', '/tmp/starter.json', '/sdcard/Download/Zuri-starter.json'); sh('am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Download/Zuri-starter.json'); time.sleep(2)
    p.js("document.querySelector('[data-a=restore]').click()"); time.sleep(5); shot('01b-picker')
    if not tap('Zuri-starter.json'): tap('Show roots'); tap('Downloads'); tap('Zuri-starter.json')
    ok = until("__sbs.state.kids.length===1&&__sbs.state.kids[0].name==='Zuri'&&__sbs.state.kids[0].levels.needs===3"); time.sleep(2); shot('01c-opened'); check('opening a starter file', ok)
    tap('Allow'); sh('input keyevent 3'); time.sleep(2); sh(f'pm clear {P}'); time.sleep(3); launch(); p = Page()
@step('first-time setup')
def _():
    p.js("(async()=>{const w=()=>new Promise(r=>setTimeout(r,250)),c=s=>document.querySelector(s).click();document.querySelector('#fn').value='Ada';document.querySelector('#fb').value='2023-02';c('[data-a=sunext]');await w();c('[data-a=peg][data-v=lion]');await w();c('[data-a=sunext]');await w();c('[data-v=peers]');await w();c('[data-v=needs]');await w();c('[data-a=sunext]');await w();c('[data-a=sudone]');await w()})()"); shot('02-today')
    if api >= 33: check('asks before sending reminders', tap('Allow')); time.sleep(1)
    r = p.js("({n:__sbs.state.kids.length,say:document.querySelector('.saying').textContent})"); check('first-time setup', r['n'] == 1, r)
    a = sh(f'dumpsys alarm | grep -A12 {P} | head -40'); check('a reminder is set with the phone', 'app.sidebyside.RING' in a or P in a, a[:200])
@step('activity page and Back')
def _():
    p.js("(document.querySelector('.nextstep [data-a=act]')||{click(){__sbs.go('act',{id:'needs-2a'})}}).click()"); a = until("__sbs.route.n==='act'&&!!document.querySelector('.bul')"); time.sleep(3); shot('03-activity'); sh('input keyevent 4'); check('activity page and Back', a and until("__sbs.route.n==='home'"))
@step('saved after a restart')
def _():
    global p; p.js("document.querySelector('.nextstep [data-a=did]').click()"); n = p.js('__sbs.state.kids[0].log.length'); sh(f'am force-stop {P}'); launch(); p = Page(); check('saved after a restart', p.js('__sbs.state.kids[0].log.length') == n == 1, n)
@step('reminder repeats until done')
def _():
    sh('input keyevent 3'); k = p.js('__sbs.state.kids[0].id')
    p.js("NativeBridge.schedule(JSON.stringify([{id:'%s|2026-12-28|bed',at:Date.now()+8000,slot:'play',slotName:'Playtime',title:'Playtime: Whose sock?',say:'Mine! Yours!',body:'Hold up a sock: \u201cWhose is it?\u201d'}]),1,'20:30')" % k)
    def up(): # only believe a look that really shows the notification shade
        for _ in range(4):
            sh('cmd statusbar expand-notifications'); time.sleep(2); t = ui(); sh('cmd statusbar collapse'); time.sleep(1)
            if 'com.android.systemui' in t: return 'Whose sock' in t
        return None
    def wait(s):
        t = time.time()
        while time.time() - t < s:
            if up(): return True
            time.sleep(2)
        return False
    t0 = time.time()
    one = wait(90); print('first reminder after', round(time.time() - t0), 's, set for 8'); sh('cmd statusbar expand-notifications'); shot('04-reminder'); sh('cmd statusbar collapse'); sh('service call notification 1'); time.sleep(3); cleared = up() is False; t0 = time.time()
    two = cleared and wait(130); print('came back after', round(time.time() - t0), 's'); check('reminder repeats until done', one and two, (one, two))
    sh('cmd statusbar expand-notifications'); time.sleep(2); ok = tap('We did it|WE DID IT'); time.sleep(8); sh('cmd statusbar collapse'); gone = up() is False; check('"We did it" on the reminder stops it', ok and gone, (ok, gone))
    launch(); check('and the app knows it was done', p.js("__sbs.state.kids[0].log.some(l=>l.slot==='bed'&&l.d==='2026-12-28')"), p.js('JSON.stringify(__sbs.state.kids[0].log)'))
@step('nursery theme shared from another app')
def _():
    launch('-a android.intent.action.SEND -t text/plain --es android.intent.extra.TEXT "We are learning about farm animals"'); shot('05-theme'); check('nursery theme shared from another app', p.js("__sbs.state.kids[0].theme.id") == 'farm', p.js("JSON.stringify(__sbs.state.kids[0].theme)"))
@step('alarm on a locked phone')
def _():
    k = p.js('__sbs.state.kids[0].id'); ring = lambda n, i: p.js("NativeBridge.schedule(JSON.stringify([{id:'%s|2026-12-30|%s',at:Date.now()+%d,ring:true,slot:'play',slotName:'Playtime',title:'Playtime: Whose sock?',say:'Mine! Yours!',body:'Hold up a sock.'}]),20,'20:30');1" % (k, i, n))
    prefs = lambda: sh(f'run-as {P} cat shared_prefs/reminders.xml').replace('&quot;', '"')
    def showing(): return 'AlarmActivity' in sh('dumpsys activity activities | grep -iE "mResumed|topResumed|ResumedActivity"')
    ring(12000, 'play'); time.sleep(1); sh('input keyevent 3'); sh('input keyevent 26'); t0 = time.time()
    while not showing() and time.time() - t0 < 70: time.sleep(2)
    ok = showing(); snd = sh('dumpsys audio | grep -iE "USAGE_ALARM.*(started|state:started)|state:started.*USAGE_ALARM" | head -2'); shot('04b-alarm'); check('the alarm fills the screen of a locked phone', ok, sh('dumpsys activity activities | grep -iE "topResumed" | head -1')); check('it rings on the alarm volume', 'ALARM' in snd.upper(), snd)
    sn = tap('Snooze 10 minutes'); time.sleep(3); m = re.search(r'"next":(\d+)', prefs()); wait = (int(m[1]) - int(sh('date +%s').strip()) * 1000) / 60000 if m else 0; check('snooze sets it for ten minutes later', sn and 8.5 < wait < 10.5 and not showing(), (sn, wait))
    sh('input keyevent 224; wm dismiss-keyguard; input keyevent 82'); launch(); ring(8000, 'bed'); t0 = time.time()
    while 'We did it' not in ui() and time.time() - t0 < 40: time.sleep(2)
    shot('04c-alarm-open'); sh('cmd statusbar expand-notifications'); time.sleep(1.5); t = tap('We did it'); time.sleep(3); sh('cmd statusbar collapse'); check('"We did it" on the alarm stops it and is remembered', t and '2026-12-30|bed' in prefs().split('name="done"')[-1] and 'AlarmService' not in sh(f'dumpsys activity services {P} | grep ServiceRecord'), prefs()[-300:])
    launch()
@step('alarm checklist')
def _(): r = p.js('DEVICE.status()'); check('the app can see what the phone allows', r and r['notifications'] and r['exact'], r); p.js("__sbs.go('settings');document.querySelector('#s-alarms').scrollIntoView()"); shot('05b-settings')
@step('tutor')
def _():
    p.js("__sbs.go('home');document.querySelector('[data-a=tutor]').click()"); time.sleep(12); shot('05c-tutor'); c = Page('claude.ai', 12); t = c.js('typeof NativeBridge+typeof window.__sbs'); check('the tutor opens in its own window and can’t see the app', t == 'undefinedundefined', (c.url, t))
    globals()['p'] = Page(); p.js("document.querySelector('[data-a=chatput][data-v=idea]').click()"); time.sleep(2); b = p.js("['coach','idea','stuck','week','story','nursery'].map(v=>{try{return __sbs.brief(v)||''}catch(e){return 'ERR '+e}}).join('\\n')"); check('the prompts say my child, not the name', 'my child' in b.lower() and 'Ada' not in b and 'ERR' not in b, b[:300]); sh('input keyevent 4'); time.sleep(2)
    for _i in range(4):
        if not p.js("!!document.querySelector('.overlay')"): break
        sh('input keyevent 4'); time.sleep(1.5)
    check('Back closes the tutor', not p.js("!!document.querySelector('.overlay')"))
@step('reader')
def _():
    p.js("__sbs.go('library');document.querySelector('[data-a=res1][data-v=numbers]').click();document.querySelector('.sheet [data-a=open]').click()"); time.sleep(12); a = 'ReaderActivity' in sh('dumpsys activity activities | grep -iE "topResumed|mResumed"'); shot('05d-reader'); tap('Accept|Accept all|Reject all|Reject|Decline'); sv = tap('Save'); l = tap('Listen to this page'); time.sleep(5); shot('05e-reading'); st = json.loads(p.js("'{}'") or '{}'); tap('Close'); time.sleep(3)
    check('library pages open inside the app', a); check('Save keeps a page', sv and until("__sbs.state.pages.length>0"), p.js('JSON.stringify(__sbs.state.pages)')); check('Listen reads a page and shows its player', l and until("document.querySelector('#player').textContent.includes('of')", 10), p.js("document.querySelector('#player').textContent")); shot('05f-player'); p.js("DEVICE.readCtl('stop');1")
@step('video')
def _():
    p.js("DEVICE.video({id:'shplease',v:'iYebbFO9w5I',title:'Please and Thank You',start:0})"); time.sleep(14); a = 'VideoActivity' in sh('dumpsys activity activities | grep -iE "topResumed|mResumed"'); shot('05g-video'); time.sleep(4); sh('input keyevent 4'); time.sleep(3); check('videos open on their own screen and Back returns', a and 'Main' in sh('dumpsys activity activities | grep -iE "topResumed|mResumed"'))
@step('every screen')
def _():
    for i, (n, o) in enumerate((('home', '{}'), ('plan', '{}'), ('play', "{sub:'foryou'}"), ('play', "{sub:'cards'}"), ('play', "{sub:'print'}"), ('nursery', "{sub:'overview'}"), ('progress', '{}'), ('more', '{}'), ('coach', '{}'), ('lesson', "{id:'needs'}"), ('voice', '{}'), ('evidence', '{}'), ('room', '{}'), ('room', "{sub:'list',z:'marks'}"), ('room', "{sub:'shops'}"), ('room', "{sub:'boxes'}"), ('room', "{sub:'acts'}"), ('room', "{sub:'week'}"), ('act', "{id:'peers-4a'}"), ('skill', "{id:'peers'}"), ('nursery', "{sub:'targets'}"))): p.js(f"__sbs.go('{n}',{o})"); time.sleep(.5); shot(f'05t-{i:02d}{n}'); w = p.js("(()=>{const s=document.querySelector('.screen');return s.scrollWidth-s.clientWidth})()"); w > 1 and check(f'{n} fits the screen', False, w)
@step('dark')
def _():
    sh('input keyevent 224'); sh('cmd uimode night yes'); time.sleep(5); launch(); globals()['p'] = Page(); d = p.js("getComputedStyle(document.querySelector('.appbar')).backgroundColor"); shot('05h-dark'); sh('cmd uimode night no'); time.sleep(5); launch(); globals()['p'] = Page(); l = p.js("getComputedStyle(document.querySelector('.appbar')).backgroundColor"); check('follows the phone’s dark mode', api < 29 or d != l, (d, l))
@step('nursery page')
def _():
    p.js("__sbs.go('nursery',{sub:'summary'})")
    p.js("document.querySelector('[data-a=sharepdf]').click()"); time.sleep(3); shot('06-share'); a = sh('dumpsys activity activities | grep -iE "mResumed|topResumed" | head -2'); check('share sheet opens for the nursery page', 'chooser' in a.lower() or 'resolver' in a.lower() or 'intentresolver' in a.lower(), a); sh('input keyevent 4'); time.sleep(1.5); launch()
    p.js("__sbs.go('nursery',{sub:'summary'});document.querySelector('[data-a=printpdf]').click()"); time.sleep(7); shot('07-print'); a = sh('dumpsys activity activities | grep -iE "mResumed|topResumed" | head -2'); check('print screen opens', 'print' in a.lower(), a); sh('input keyevent 4'); time.sleep(2); launch()
for x in ('RECORD_AUDIO', 'CAMERA'): sh(f'pm grant {P} android.permission.{x}')
@step('talk and pause')
def _():
    r = p.js("(async()=>{const a=await DEVICE.coachStart();await new Promise(r=>setTimeout(r,4000));return {a,r:DEVICE.coachStop()}})()"); check('talk and pause listens and stops', r['r'].get('seconds', 0) >= 2, r)
@step('recording a word')
def _():
    r = p.js("(async()=>{const q=DEVICE.recStart('voice-test.m4a');await new Promise(r=>setTimeout(r,2500));DEVICE.recStop();const a=await q;DEVICE.play('voice-test.m4a');const n=DEVICE.readFile('voice-test.m4a').length;DEVICE.dropFile('voice-test.m4a');return {a,n,after:DEVICE.readFile('voice-test.m4a').length,bad:DEVICE.readFile('../state.json')}})()"); check('recording a word', r['a'].get('ok') and r['n'] > 1000 and r['after'] == 0 and r['bad'] == '', r)
@step('camera mirror')
def _():
    p.js("__sbs.go('play',{sub:'games'});document.querySelector('[data-a=game][data-v=mirror]').click()"); time.sleep(5); w = p.js("(document.querySelector('video')||{}).videoWidth||0"); shot('08-mirror'); check('camera mirror', w > 0, w); p.js('GAMES.close()')
@step('Speak')
def _():
    p.js("__sbs.go('voice');window.__h=[];const o=window.onDevice;window.onDevice=(i,d)=>{if(i==='dictate')window.__h.push(d.kind+':'+d.text);o(i,d)};1"); r = p.js('DEVICE.canSpeak()'); r and p.js('DEVICE.dictate(true);1'); time.sleep(5); p.js('DEVICE.dictate(false);1'); time.sleep(3); h = p.js('window.__h'); check('Speak starts, stops and says why', not r or len(h) > 0, (r, h))
@step('speech')
def _(): p.js("DEVICE.say('Where is the duck?')"); time.sleep(2); check('speech does not crash', p.js('1') == 1, sh('settings get secure tts_default_synth').strip())
@step('games')
def _():
    for g in ('find', 'count', 'trace'): p.js("__sbs.go('play',{sub:'games'});document.querySelector('[data-a=game][data-v=%s]').click()" % g); time.sleep(1.5); check(g + ' game opens', p.js('GAMES.isOpen()')); p.js("'%s'==='trace'&&document.querySelector('[data-t=a]').click()" % g); shot('09-' + g); p.js('GAMES.close()')
    p.js("__sbs.go('play',{sub:'games'})"); check('game tiles are filled', p.js("[...document.querySelectorAll('.game')].every(g=>g.clientWidth-g.querySelector('i').offsetWidth<3)"))
@step('photo')
def _():
    for attempt in range(2):  # the camera app may ask its own questions first and lose the first photo
        p.js("window.__ph=null;DEVICE.photo('camera').then(r=>{window.__ph=r});1"); time.sleep(6); shot('10-camera')
        for _i in range(6):
            x = ui()
            if P in x: break
            for w in ('NEXT|Next|Got it|While using the app|Allow only while using the app|Not now|Deny', 'Done|OK|Save|Use photo', 'Shutter|Shutter button|Take photo|Capture photo'):
                if re.search('(?:text|content-desc)="(?:%s)"' % w, x): tap(w); break
            else: sh('input keyevent 27')
            time.sleep(4)
        time.sleep(2); r = p.js('window.__ph'); launch()
        if r and r.get('name'): break
    check('photo saved', r and r.get('name') and p.js("DEVICE.readFile('%s').length" % r['name']) > 500, r)
@step('widget')
def _():
    p.js("(()=>{const k=__sbs.state.kids[0];k.log=k.log.filter(l=>l.slot!=='bed');__sbs.sync();return 1})()"); ok = p.js('DEVICE.pinWidget()'); time.sleep(4); shot('11-pin'); added = tap('Add automatically|Add to home screen|Add|ADD AUTOMATICALLY'); time.sleep(3); sh('input keyevent 3'); time.sleep(2)
    for _i in range(4):
        if 'We did it' in ui() or 'Say:' in ui(): break
        sh('input swipe 900 900 100 900 200'); time.sleep(1.5)
    shot('12-widget'); check('widget on the home screen', 'Say:' in ui(), (ok, added)); say = lambda: re.findall(r'text="([^"]*Say:|\u201c[^"]*|Nothing planned[^"]*)"', ui()); one = say(); t = tap('We did it'); time.sleep(8); shot('12b-widget-done'); two = say(); check('"We did it" on the widget moves it on', t and one != two and two, (t, one, two))
@step('no crashes')
def _():
    l = adb('logcat', '-d', t=120); open(f'{OUT}/log.txt', 'w').write('\n'.join(x for x in l.splitlines() if re.search(r'AndroidRuntime|chromium|sidebyside|' + re.escape(P), x))[-60000:]); bad = [x for x in l.splitlines() if ('FATAL EXCEPTION' in x or 'Process: ' + P in x or ('CONSOLE' in x and re.search('Uncaught|Error', x)))]; mine = [x for x in bad if P in x or ('CONSOLE' in x and 'appassets' in x)]; check('no crashes or script errors', not mine, mine[:4])
@step('after switching the phone off and on')
def _():
    adb('reboot'); time.sleep(20); adb('wait-for-device', t=240)
    for _i in range(80):
        if sh('getprop sys.boot_completed').strip() == '1': break
        time.sleep(3)
    time.sleep(35); a = sh(f'dumpsys alarm | grep {P}'); check('after switching the phone off and on, reminders are still set', 'RING' in a, a[:200])
if REL:
    @step('final app file')
    def _():
        global p
        sh('input keyevent 224; wm dismiss-keyguard; input keyevent 82'); adb('uninstall', P); print(adb('install', OLDER, t=180)[-40:]); launch(); p = Page()
        p.js("""(()=>{const s=__sbs.state,k=ENGINE.newKid('Amara');k.log.push({d:ENGINE.addDays(ENGINE.iso(new Date()),-1),act:'needs-2a',skill:'needs',level:2,area:'CL',slot:'bed',res:'own'});k.journal.push({id:'q',d:'2026-12-20',text:'Kept after the update',tags:['CL']});s.kids.push(k);s.cur=k.id;s.repeat=30;__sbs.sync();return 1})()"""); time.sleep(2)
        r = adb('install', '-r', REL, t=180); launch(); time.sleep(4); shot('13-final'); x = ui();
        for _ in range(6):
            if 'Amara' in x: break
            time.sleep(3); x = ui()
        check('version 2 installs over version 1 and keeps everything', 'Success' in r and 'Amara' in x and ('Your one next step' in x or 'Still open' in x or 'today done' in x), (r[-60:], x[:200])); tap('Nursery'); time.sleep(2); tap('Moments'); time.sleep(2); shot('14-kept'); check('old moments are still there', 'Kept after the update' in ui())
        d = sh(f'dumpsys package {P} | grep -E "flags=|versionName"'); check('the final file has no test access', 'DEBUGGABLE' not in d and '2.1' in d, d[:200])
open(f'{OUT}/results.txt', 'w').write('\n'.join(f"{'PASS' if o else 'FAIL'}  {n}  {'' if o else i}" for n, o, i in results)); sys.exit(0 if all(o for _, o, _ in results) else 1)
