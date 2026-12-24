"""An update that arrives by itself. The app given must be a test build whose page number is lower than the one on GitHub.
   python3 tools/live_test.py old-page-debug.apk out_folder"""
import sys, time
sys.argv = [sys.argv[0], sys.argv[1], sys.argv[2]]
src = open(__file__.replace('live_test', 'device_test')).read(); exec(src[:src.index("api = int(")])
adb('root'); time.sleep(3); adb('wait-for-device'); sh('settings put global auto_time 1; date ' + time.strftime('%m%d%H%M%Y.%S', time.gmtime()) + ' -u 2>/dev/null || date -u ' + time.strftime('%m%d%H%M%Y.%S', time.gmtime())); print(sh('date'))
adb('uninstall', P); print(adb('install', APK, t=180)[-40:]); sh('settings put global hide_error_dialogs 1'); launch(); p = Page(); a = p.js('window.PAGE')
for _ in range(40):
    s = p.js('DEVICE.live()')
    if s['waiting'] or s['lastError']: break
    time.sleep(2)
print('starts on page', a, s); check('finds the newer page on GitHub', s['waiting'] > a, s); w = s['waiting']
sh(f'am force-stop {P}'); launch(); p = Page(); time.sleep(2); b = p.js('window.PAGE'); check('shows it the next time the app opens', b == w and p.js("document.querySelector('h1').textContent") == 'Side by Side', b); sh(f'am force-stop {P}'); launch(); p = Page(); check('and keeps it', p.js('window.PAGE') == w)
time.sleep(2); p.js("DEVICE.liveCtl('revert');1"); time.sleep(5); p = Page(); check('going back to the built-in version works', p.js('window.PAGE') == a, p.js('window.PAGE'))
# a broken update: after two tries that never draw, the built-in pages come back by themselves
sh(f'am force-stop {P}'); sh(f'run-as {P} rm shared_prefs/live.xml'); launch(); p = Page(); time.sleep(12); s = p.js('DEVICE.live()'); print(s)
if s['waiting']:
    n = s['waiting']; sh(f'am force-stop {P}'); sh('echo broken > /data/local/tmp/bad.js; chmod 644 /data/local/tmp/bad.js'); sh(f'run-as {P} cp /data/local/tmp/bad.js files/page/{n}/js/ui.js')
    for _ in range(3): launch(); sh(f'am force-stop {P}')
    launch(); p = Page(); check('a broken update is dropped and the app still opens', p.js('window.PAGE') == a and p.js("document.querySelector('h1').textContent") == 'Side by Side', p.js('window.PAGE'))
else: check('a broken update is dropped and the app still opens', False, s)
# the tutor's sign-in page, with the phone's clock right. Only looked at: nothing is typed or pressed there
try:
    p.js("(()=>{const s=__sbs.state,k=ENGINE.newKid('Ada');s.kids.push(k);s.cur=k.id;__sbs.sync();return 1})()"); time.sleep(3); sh(f'am force-stop {P}'); launch(); p = Page(); p.js("__sbs.go('home');document.querySelector('[data-a=tutor]').click();1"); time.sleep(25); shot('15-tutor'); c = Page('claude.ai', 12); print(c.url, c.js('document.title'), (c.js('document.body.innerText') or '')[:200])
except Exception as e: print('tutor page not seen:', repr(e)[:300])
open(f'{OUT}/results.txt', 'a').write('\n' + '\n'.join(f"{'PASS' if o else 'FAIL'}  {n}  {'' if o else i}" for n, o, i in results)); sys.exit(0 if all(o for _, o, _ in results) else 1)
