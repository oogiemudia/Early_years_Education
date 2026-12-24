"""Raises the page number and writes www/page.json, the list phones use to fetch only the files that changed.
   python3 tools/page.py        raise the number and write the list (do this with every change under www/)
   python3 tools/page.py check  say whether the list still matches the files"""
import hashlib, json, os, re, sys
W = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app/src/main/assets/www'); P = os.path.join(W, 'page.json'); J = os.path.join(W, 'js/page.js')
MIN_APP = 2  # the oldest installed app that can show these pages. Raise it when a page needs something new in the Java
def files():
    out = {}
    for d, _, fs in os.walk(W):
        for f in fs:
            p = os.path.join(d, f); r = os.path.relpath(p, W).replace(os.sep, '/')
            if r != 'page.json': out[r] = hashlib.sha256(open(p, 'rb').read()).hexdigest()
    return dict(sorted(out.items()))
now = int(re.search(r'PAGE = (\d+)', open(J).read())[1]); old = json.load(open(P)) if os.path.exists(P) else {'page': now, 'files': {}}
if sys.argv[1:] == ['check']:
    ok = old['files'] == files() and old['page'] == now and old['minApp'] == MIN_APP; print('page', now, 'list matches' if ok else 'LIST DOES NOT MATCH: run python3 tools/page.py'); sys.exit(not ok)
if old['files'] and old['files'] != files(): now += 1; open(J, 'w').write(f"window.PAGE = {now}; // raised with every change, so phones know there's a newer page\n")
json.dump({'page': now, 'minApp': MIN_APP, 'files': files()}, open(P, 'w'), indent=0); print('page', now, len(files()), 'files')
