"""Drives the real app on a connected phone or emulator through adb. Uses a made-up child. Debug build only.
   python3 tools/device_test.py app-debug.apk out_folder [release.apk]"""
import base64, json, os, re, subprocess, sys, time, urllib.request
import websocket

APK, OUT = sys.argv[1], sys.argv[2]; REL = sys.argv[3] if len(sys.argv) > 3 else None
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
    def __init__(s):
        for _ in range(40):
            pid = sh(f'pidof {P}').strip().split()[0:1]
            if pid:
                adb('forward', 'tcp:9333', f'localabstract:webview_devtools_remote_{pid[0]}')
                try:
                    l = [x for x in json.load(urllib.request.urlopen('http://127.0.0.1:9333/json', timeout=5)) if x['type'] == 'page']
                    if l: s.ws = websocket.create_connection(l[0]['webSocketDebuggerUrl'], timeout=60, suppress_origin=True); s.n = 0; return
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
def ui(): sh('uiautomator dump /sdcard/u.xml', t=90); return sh('cat /sdcard/u.xml')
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

@step('pages load without internet')
def _():
    r = p.js("(async()=>{await document.fonts.ready;return {u:location.href,b:typeof NativeBridge,s:isSecureContext,f:document.fonts.check('16px \"Side Reader\"'),t:document.querySelector('h1').textContent,img:await new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth);i.onerror=()=>r(0);i.src='photos/duck.webp'}),out:await fetch('https://example.com').then(()=>'reached',()=>'blocked')}})()")
    check('pages load without internet', r['b'] == 'object' and r['img'] > 0 and r['t'] == 'Side by Side' and r['out'] == 'blocked', r)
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
    p.js("(async()=>{const w=()=>new Promise(r=>setTimeout(r,250)),c=s=>document.querySelector(s).click();document.querySelector('#fn').value='Ada';document.querySelector('#fb').value='2023-07';c('[data-a=sunext]');await w();c('[data-a=peg][data-v=lion]');await w();c('[data-a=sunext]');await w();c('[data-v=peers]');await w();c('[data-v=needs]');await w();c('[data-a=sunext]');await w();c('[data-a=sudone]');await w()})()"); shot('02-today')
    if api >= 33: check('asks before sending reminders', tap('Allow')); time.sleep(1)
    r = p.js("({n:__sbs.state.kids.length,say:document.querySelector('.say').textContent})"); check('first-time setup', r['n'] == 1, r)
    a = sh(f'dumpsys alarm | grep -A12 {P} | head -40'); check('a reminder is set with the phone', 'app.sidebyside.RING' in a or P in a, a[:200])
@step('activity page and Back')
def _():
    p.js("document.querySelector('.now [data-a=act]').click()"); a = until("!!document.querySelector('.steps')&&!document.querySelector('.tabs')"); time.sleep(3); shot('03-activity'); sh('input keyevent 4'); check('activity page and Back', a and until("!!document.querySelector('.tabs')"))
@step('saved after a restart')
def _():
    global p; p.js("document.querySelector('.now [data-a=did]').click()"); n = p.js('__sbs.state.kids[0].log.length'); sh(f'am force-stop {P}'); launch(); p = Page(); check('saved after a restart', p.js('__sbs.state.kids[0].log.length') == n == 1, n)
@step('reminder repeats until done')
def _():
    sh('input keyevent 3'); k = p.js('__sbs.state.kids[0].id')
    p.js("NativeBridge.schedule(JSON.stringify([{id:'%s|2026-12-28|bed',at:Date.now()+8000,slot:'play',slotName:'Playtime',title:'Playtime: Whose sock?',say:'Mine! Yours!',body:'Hold up a sock: \u201cWhose is it?\u201d'}]),1,'20:30')" % k)
    def up(): sh('cmd statusbar expand-notifications'); time.sleep(1.5); r = 'Whose sock' in ui(); sh('cmd statusbar collapse'); time.sleep(1); return r
    t0 = time.time()
    while not up() and time.time() - t0 < 90: time.sleep(2)
    one = up(); print('first reminder after', round(time.time() - t0), 's, set for 8'); sh('cmd statusbar expand-notifications'); shot('04-reminder'); sh('cmd statusbar collapse'); sh('service call notification 1'); time.sleep(3); cleared = not up(); t0 = time.time()
    while not up() and time.time() - t0 < 130: time.sleep(3)
    two = cleared and up(); print('came back after', round(time.time() - t0), 's'); check('reminder repeats until done', one and two, (one, two))
    sh('cmd statusbar expand-notifications'); time.sleep(2); ok = tap('We did it|WE DID IT'); time.sleep(8); sh('cmd statusbar collapse'); gone = not up(); check('"We did it" on the reminder stops it', ok and gone, (ok, gone))
    launch(); check('and the app knows it was done', p.js("__sbs.state.kids[0].log.some(l=>l.slot==='bed'&&l.d==='2026-12-28')"), p.js('JSON.stringify(__sbs.state.kids[0].log)'))
@step('nursery theme shared from another app')
def _():
    launch('-a android.intent.action.SEND -t text/plain --es android.intent.extra.TEXT "We are learning about farm animals"'); shot('05-theme'); check('nursery theme shared from another app', p.js("__sbs.state.kids[0].theme.id") == 'farm', p.js("JSON.stringify(__sbs.state.kids[0].theme)"))
@step('nursery page')
def _():
    p.js("document.querySelector('[data-a=sharepdf]').click()"); time.sleep(3); shot('06-share'); a = sh('dumpsys activity activities | grep -iE "mResumed|topResumed" | head -2'); check('share sheet opens for the nursery page', 'chooser' in a.lower() or 'resolver' in a.lower() or 'intentresolver' in a.lower(), a); sh('input keyevent 4'); time.sleep(1.5); launch()
    p.js("document.querySelector('[data-a=printpdf]').click()"); time.sleep(7); shot('07-print'); a = sh('dumpsys activity activities | grep -iE "mResumed|topResumed" | head -2'); check('print screen opens', 'print' in a.lower(), a); sh('input keyevent 4'); time.sleep(2); launch()
for x in ('RECORD_AUDIO', 'CAMERA'): sh(f'pm grant {P} android.permission.{x}')
@step('talk and pause')
def _():
    r = p.js("(async()=>{const a=await DEVICE.coachStart();await new Promise(r=>setTimeout(r,4000));return {a,r:DEVICE.coachStop()}})()"); check('talk and pause listens and stops', r['r'].get('seconds', 0) >= 2, r)
@step('recording a word')
def _():
    r = p.js("(async()=>{const q=DEVICE.recStart('voice-test.m4a');await new Promise(r=>setTimeout(r,2500));DEVICE.recStop();const a=await q;DEVICE.play('voice-test.m4a');const n=DEVICE.readFile('voice-test.m4a').length;DEVICE.dropFile('voice-test.m4a');return {a,n,after:DEVICE.readFile('voice-test.m4a').length,bad:DEVICE.readFile('../state.json')}})()"); check('recording a word', r['a'].get('ok') and r['n'] > 1000 and r['after'] == 0 and r['bad'] == '', r)
@step('camera mirror')
def _():
    p.js("document.querySelector('[data-a=tab][data-v=play]').click();document.querySelector('[data-a=game][data-v=mirror]').click()"); time.sleep(5); w = p.js("(document.querySelector('video')||{}).videoWidth||0"); shot('08-mirror'); check('camera mirror', w > 0, w); p.js('GAMES.close()')
@step('speech')
def _(): p.js("DEVICE.say('Where is the duck?')"); time.sleep(2); check('speech does not crash', p.js('1') == 1, sh('settings get secure tts_default_synth').strip())
@step('games')
def _():
    for g in ('find', 'count', 'trace'): p.js("document.querySelector('[data-a=game][data-v=%s]').click()" % g); time.sleep(1.5); p.js("'%s'==='trace'&&document.querySelector('[data-t=a]').click()" % g); shot('09-' + g); p.js('GAMES.close()')
    check('games open', True)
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
    l = adb('logcat', '-d', t=120); open(f'{OUT}/log.txt', 'w').write('\n'.join(x for x in l.splitlines() if re.search(r'AndroidRuntime|chromium|sidebyside|' + re.escape(P), x))[-60000:]); bad = [x for x in l.splitlines() if ('FATAL EXCEPTION' in x or 'Process: ' + P in x or ('CONSOLE' in x and re.search('Uncaught|Error', x)))]; mine = [x for x in bad if P in x or 'CONSOLE' in x]; check('no crashes or script errors', not mine, mine[:4])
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
        r = adb('install', '-r', REL, t=180); sh('input keyevent 82; wm dismiss-keyguard'); launch(); time.sleep(4); shot('13-final'); check('the final app file installs over the top and opens', 'Success' in r and sh(f'pidof {P}').strip(), r[-80:])
        d = sh(f'dumpsys package {P} | grep -E "INTERNET|flags="'); check('it has no internet permission and no test access', 'INTERNET' not in d and 'DEBUGGABLE' not in d, d[:200])
open(f'{OUT}/results.txt', 'w').write('\n'.join(f"{'PASS' if o else 'FAIL'}  {n}  {'' if o else i}" for n, o, i in results)); sys.exit(0 if all(o for _, o, _ in results) else 1)
