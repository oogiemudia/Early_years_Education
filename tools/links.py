"""Opens every link in the library and says which don't work. YouTube videos are asked for by name."""
import json, re, subprocess, sys, urllib.parse, urllib.request
src = open(__file__.replace('tools/links.py', 'app/src/main/assets/www/js/lessons.js')).read(); bad = 0
UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36'
for m in re.finditer(r"\{ id: '(\w+)', k: '(\w+)', t: '([^']*)'.*", src):
    l = m[0]; y = re.search(r"yt: '([\w-]+)'", l); u = re.search(r"u: '([^']+)'", l)
    if y:
        try: t = json.load(urllib.request.urlopen('https://www.youtube.com/oembed?format=json&url=' + urllib.parse.quote('https://www.youtube.com/watch?v=' + y[1]), timeout=30)); r = f"200 {t['title']} | {t['author_name']}"
        except Exception as e: r = f'BAD {e}'
    else:
        c = subprocess.run(['curl', '-sSL', '--compressed', '-m', '40', '-A', UA, '-H', 'Accept-Language: en-GB', '-w', '\n%{http_code} %{url_effective}', u[1]], capture_output=True).stdout.decode('utf8', 'replace'); b, _, e = c.rpartition('\n'); t = re.search(r'<title[^>]*>(.*?)</title>', b, re.S | re.I); r = f"{e} | {re.sub(chr(92) + 's+', ' ', t[1]).strip()[:90] if t else '(no title)'}"
    ok = r.startswith('200'); bad += not ok; print(('ok   ' if ok else 'CHECK'), m[1], '|', r, flush=True)
# the learning room: shops, their search pages and the safety links. Shops often turn robots away (403, 429, 503), which still shows the address is real
kit = open(__file__.replace('tools/links.py', 'app/src/main/assets/www/js/kit.js')).read(); shops = re.findall(r"^    (\w+): \['(\w+)', '([^']*)', '([^']+)', '[^\n]*?'(?:, '(https[^']+)')?\],?$", kit, re.M); extra = [('link', '', k, u, '') for k, u in re.findall(r"(recall|used|beads): '(https[^']+)'", kit)]
for k, _, name, u, find in shops + extra:
    for what, a in ((name, u), (name + ' search', find + 'wooden%20blocks' if find else '')):
        if not a: continue
        c = subprocess.run(['curl', '-sSL', '--compressed', '-m', '40', '-A', UA, '-H', 'Accept-Language: en-GB', '-w', '\n%{http_code} %{url_effective}', a], capture_output=True).stdout.decode('utf8', 'replace'); b, _, e = c.rpartition('\n'); t = re.search(r'<title[^>]*>(.*?)</title>', b, re.S | re.I); code = e[:3]; ok = code == '200'
        shut = code in ('403', '429', '503', '405', '202') or code == '400' and 'facebook' in a; bad += not (ok or shut); print('ok   ' if ok else 'SHUT ' if shut else 'CHECK', k, '|', what, '|', e[:150], '|', re.sub(r'\s+', ' ', t[1]).strip()[:80] if t else '', flush=True)
print(len(shops), 'shops')
print(bad, 'to look at'); sys.exit(0)
