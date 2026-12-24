"""Puts a signed app file where phones look for newer versions (download/), with the note that describes it.
   python3 tools/app.py signed.apk   copy it in and write download/app.json
   python3 tools/app.py check        say whether the two still match
Raise versionCode and versionName in app/build.gradle first. The file must be signed with the same key as before."""
import hashlib, json, os, re, shutil, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = os.path.join(R, 'download'); F = os.path.join(D, 'side-by-side.apk'); N = os.path.join(D, 'app.json')
g = open(os.path.join(R, 'app/build.gradle')).read(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
if sys.argv[1] == 'check':
    ok = json.load(open(N))['sha256'] == sha(F); print('download/', 'matches' if ok else 'DOES NOT MATCH'); sys.exit(not ok)
os.makedirs(D, exist_ok=True); shutil.copyfile(sys.argv[1], F)
json.dump({'versionCode': int(re.search(r"'vc'\) \?: (\d+)", g)[1]), 'versionName': re.search(r"'vn'\) \?: '([\d.]+)'", g)[1], 'minSdk': int(re.search(r'minSdk (\d+)', g)[1]), 'file': 'side-by-side.apk', 'size': os.path.getsize(F), 'sha256': sha(F)}, open(N, 'w'), indent=1); print(open(N).read())
