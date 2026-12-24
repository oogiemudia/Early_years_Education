/* The one place that talks to the phone. In a browser it falls back to simple stand-ins for testing. */
(function () {
  'use strict';
  const J = window.NativeBridge, waits = {}; let n = 0;
  const later = fn => new Promise(res => { const id = 'c' + (++n); waits[id] = res; fn(id); });
  window.fromDevice = (id, data) => { if (waits[id]) { const w = waits[id]; delete waits[id]; w(data); } else if (window.onDevice) window.onDevice(id, data); };
  const has = f => J && typeof J[f] === 'function';
  const D = {
    real: !!J,
    load() { try { return JSON.parse((J ? J.loadState() : localStorage.getItem('sbs')) || 'null'); } catch (e) { return null; } },
    save(s) { const t = JSON.stringify(s); if (J) return J.saveState(t); try { localStorage.setItem('sbs', t); } catch (e) { /* private window */ } return true; },
    schedule(list, repeat, quiet) { if (J) J.schedule(JSON.stringify(list), repeat, quiet); else window.__sched = list; },
    drain() { try { return JSON.parse(J ? J.drain() : '[]'); } catch (e) { return []; } },
    say(t, slow) { if (J) J.speak(t, slow ? 0.7 : 0.88); else if (window.speechSynthesis) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; u.rate = slow ? .7 : .9; speechSynthesis.speak(u); } (window.__said = window.__said || []).push(t); },
    hush() { if (J) J.hush(); else if (window.speechSynthesis) speechSynthesis.cancel(); },
    listen: () => J ? later(id => J.listen(id)) : Promise.resolve({ error: 'Voice typing works on the phone.' }),
    photo: src => J ? later(id => J.photo(id, src)) : Promise.resolve({ error: 'Photos work on the phone.' }),
    openFile: () => J ? later(id => J.openFile(id)) : new Promise(r => { const i = document.createElement('input'); i.type = 'file'; i.onchange = () => { const f = i.files[0]; if (!f) return r({}); f.text().then(text => r({ text })); }; i.click(); }),
    share(name, mime, b64, title) { if (J) J.shareFile(name, mime, b64, title || ''); else { const a = document.createElement('a'); a.href = `data:${mime};base64,${b64}`; a.download = name; a.click(); } window.__shared = { name, mime, b64 }; },
    shareText(t) { if (J) J.shareText(t); else window.__sharedText = t; },
    print(name, b64) { if (J) J.printPdf(name, b64); else D.share(name, 'application/pdf', b64); },
    recStart: name => J ? later(id => J.recStart(id, name)) : Promise.resolve({ error: 'Recording works on the phone.' }), recStop() { if (J) J.recStop(); }, play(name) { if (J) J.playFile(name); },
    coachStart: () => J ? later(id => J.coachStart(id)) : Promise.resolve({ error: 'The talk coach works on the phone.' }), coachStop() { if (J) return JSON.parse(J.coachStop() || '{}'); return {}; },
    awake(on) { if (J) J.awake(on); },
    bars(c, light) { if (J) J.bars(c, light); },
    notifOk: () => J ? J.notifOk() : true, askNotif: () => J ? later(id => J.askNotif(id)) : Promise.resolve({ ok: true }),
    readFile: name => J ? J.readFile(name) : '', writeFile(name, b64) { if (J) J.writeFile(name, b64); }, dropFile(name) { if (J && has('dropFile')) J.dropFile(name); },
    file: name => name && (name.startsWith('data:') ? name : 'user/' + name),
    pinWidget: () => J ? J.pinWidget() : false,
    version: () => J ? J.version() : 'browser'
  };
  window.DEVICE = D;
})();
