"""An update that arrives by itself. The app given must be a test build whose page number is lower than the one on GitHub.
   python3 tools/live_test.py old-page-debug.apk out_folder"""
import sys, time
sys.argv = [sys.argv[0], sys.argv[1], sys.argv[2]]
src = open(__file__.replace('live_test', 'device_test')).read(); exec(src[:src.index("api = int(")])
adb('uninstall', P); print(adb('install', APK, t=180)[-40:]); sh('settings put global hide_error_dialogs 1'); launch(); p = Page(); a = p.js('window.PAGE')
for _ in range(40):
    s = p.js('DEVICE.live()')
    if s['waiting'] or s['lastError']: break
    time.sleep(2)
print('starts on page', a, s); check('finds the newer page on GitHub', s['waiting'] > a, s); w = s['waiting']
sh(f'am force-stop {P}'); launch(); p = Page(); time.sleep(2); b = p.js('window.PAGE'); check('shows it the next time the app opens', b == w and p.js("document.querySelector('h1').textContent") == 'Side by Side', b); sh(f'am force-stop {P}'); launch(); p = Page(); check('and keeps it', p.js('window.PAGE') == w)
time.sleep(2); p.js("DEVICE.liveCtl('revert');1"); time.sleep(5); p = Page(); check('going back to the built-in version works', p.js('window.PAGE') == a, p.js('window.PAGE'))
sys.exit(0 if all(o for _, o, _ in results) else 1)
