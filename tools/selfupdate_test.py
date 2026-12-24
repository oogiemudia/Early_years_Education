"""The whole app replacing itself. Needs a debug build with a lower version than download/app.json on GitHub, signed with the real key.
   python3 tools/selfupdate_test.py older-signed-debug.apk out_folder"""
import sys, time
sys.argv = [sys.argv[0], sys.argv[1], sys.argv[2]]
src = open(__file__.replace('selfupdate_test', 'device_test')).read(); exec(src[:src.index("api = int(")])
api = int(sh('getprop ro.build.version.sdk').strip()); code = lambda: int((re.search(r'versionCode=(\d+)', sh(f'dumpsys package {P} | grep versionCode')) or [0, 0])[1]); top = lambda: sh('dumpsys activity activities | grep -iE "topResumed|mResumed" | head -1')
def wait(f, s):
    t = time.time()
    while time.time() - t < s:
        if f(): return True
        time.sleep(3)
    return False
adb('root'); time.sleep(3); adb('wait-for-device'); sh('settings put global auto_time 1; date -u ' + time.strftime('%m%d%H%M%Y.%S', time.gmtime())); sh('input keyevent 224; wm dismiss-keyguard; input keyevent 82; settings put global hide_error_dialogs 1')
adb('forward', '--remove-all'); adb('uninstall', P); adb('logcat', '-c'); print(adb('install', APK, t=180)[-40:]); launch()
try: p = Page()
except RuntimeError:
    shot('15b-stuck'); print(top(), sh(f'pidof {P}'), sh('cat /proc/net/unix | grep devtools'), '\n'.join(x[:200] for x in adb('logcat', '-d', t=120).splitlines() if re.search('AndroidRuntime|ANR|sidebyside', x))[-3000:]); sh(f'am force-stop {P}'); launch(); p = Page()
old = code()
p.js("(()=>{const s=__sbs.state,k=ENGINE.newKid('Amara');k.journal.push({id:'q',d:'2026-12-20',text:'Kept through the update',tags:['CL']});s.kids.push(k);s.cur=k.id;s.asked=1;__sbs.sync();return 1})()"); time.sleep(3); sh(f'am force-stop {P}'); sh(f'pm grant {P} android.permission.POST_NOTIFICATIONS'); launch(); p = Page(); st = p.js('DEVICE.app()')
check('starts on the older version, not yet allowed', st and not st['allowed'], (old, st)); check('Home asks once', 'Let the app update itself' in p.js("document.querySelector('.inner').textContent"))
p.js("window.__a=[];const o_=window.onDevice;window.onDevice=(i,d)=>{if(i==='app')window.__a.push(d.state);o_(i,d)};DEVICE.appCtl('now');1"); time.sleep(12); check('does nothing until it is allowed', 'allow' in p.js('window.__a') and code() == old, p.js('window.__a'))
p.js("document.querySelector('[data-a=appallow]').click();1"); time.sleep(4); shot('16-allow'); print(top()); t = tap('Allow from this source'); time.sleep(3); shot('17-allowed'); sh('input keyevent 4'); time.sleep(3)
if 'app.sidebyside' not in top(): launch()
p = Page(); st = p.js('DEVICE.app()'); check('Android’s switch turns it on', t and st['allowed'], st); check('Home stops asking', 'Let the app update itself' not in p.js("__sbs.go('home');document.querySelector('.inner').textContent")); p.js("__sbs.go('settings');document.querySelector('#s-updates').scrollIntoView();1"); shot('18-settings'); check('a background job is set', '.SelfUpdate' in sh('dumpsys jobscheduler'))
# in use: it must wait
sh(f'cmd jobscheduler run -f {P} 41'); time.sleep(40); check('waits while the app is open', code() == old, code())
sh('input keyevent 3'); time.sleep(4); sh(f'am kill {P}'); time.sleep(3); alive = sh(f'pidof {P}').strip(); print('still running:', alive or 'no'); print(sh(f'cmd jobscheduler run -f {P} 41'))
if api >= 31: ok = wait(lambda: code() > old, 150); shot('19-after'); check('replaces itself with nobody touching the phone', ok and P not in top(), (code(), top(), sh(f'run-as {P} cat shared_prefs/live.xml')[-600:]))
else:
    time.sleep(45); sh('cmd statusbar expand-notifications'); time.sleep(2); shot('19-note'); a = tap('A newer version is ready'); time.sleep(4); shot('20-ask'); b = tap('Install|INSTALL|Update|UPDATE'); ok = wait(lambda: code() > old, 90); check('older Android: one tap on the notification and one to agree', a and b and ok, (a, b, code())); sh('input keyevent 3')
time.sleep(8); x = sh('dumpsys alarm'); check('reminders are set again before the app is opened', 'app.sidebyside.RING' in x); check('and the next update check is set', '.SelfUpdate' in sh('dumpsys jobscheduler'))
launch(); shot('21-new'); x = ui(); check('opens on the new version with everything kept', wait(lambda: 'Amara' in ui(), 30)); tap('Nursery'); time.sleep(2); tap('Moments'); time.sleep(2); check('old moments are still there', 'Kept through the update' in ui()); d = sh(f'dumpsys package {P} | grep -E "versionName|flags=" | head -3'); print(d); check('it is the finished app', 'DEBUGGABLE' not in d, d)
open(f'{OUT}/results.txt', 'a').write('\n' + '\n'.join(f"{'PASS' if o else 'FAIL'}  {n}  {'' if o else i}" for n, o, i in results)); sys.exit(0 if all(o for _, o, _ in results) else 1)
