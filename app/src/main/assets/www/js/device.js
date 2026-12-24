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
    /* Listen reads to you, Speak writes down what you say */
    read(title, text) { if (has('listenStart')) return J.listenStart(title, text); D.say(text); return true; },
    readCtl(c, n) { if (has('listenCtl')) J.listenCtl(c, n || 0); else if (c === 'stop') D.hush(); },
    canSpeak: () => has('dictateAvailable') ? J.dictateAvailable() : false,
    dictate(on) { if (has('dictate')) J.dictate(!!on); },
    /* The tutor is your own Claude, in its own window. It can't see anything in this app. */
    night() { return has('night') ? !!J.night() : !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); },
    chatHere: () => has('chatShow'), chatShow(top) { if (has('chatShow')) J.chatShow(top, window.innerWidth); }, chatHide() { if (has('chatHide')) J.chatHide(); },
    chatPut(t) { if (has('chatInsert')) J.chatInsert(t); else { D.copy(t); window.__chat = t; } }, chatCtl(c) { if (has('chatCtl')) return J.chatCtl(c); return ''; },
    copy(t) { if (has('copyText')) return J.copyText(t); if (navigator.clipboard) navigator.clipboard.writeText(t).catch(() => 0); window.__copied = t; return true; },
    open(url, title, listen) { if (has('openReader')) return J.openReader(url, title || '', !!listen); window.open(url, '_blank', 'noopener'); return true; },
    outside(url) { if (has('openOutside')) J.openOutside(url); else window.open(url, '_blank', 'noopener'); },
    video(o) { if (has('videoPlay')) return J.videoPlay(JSON.stringify(o)); return false; }, videoDone() { try { return JSON.parse(has('videoTake') ? J.videoTake() || 'null' : 'null'); } catch (e) { return null; } },
    savedPages() { try { return JSON.parse(has('takeSavedLinks') ? J.takeSavedLinks() || '[]' : '[]'); } catch (e) { return []; } },
    status() { try { return JSON.parse(has('status') ? J.status() : 'null'); } catch (e) { return null; } }, fix(w) { if (has('fix')) J.fix(w); }, testAlarm() { if (has('testAlarm')) J.testAlarm(); },
    app() { try { return JSON.parse(has('appStatus') ? J.appStatus() : 'null'); } catch (e) { return null; } }, appCtl(c) { if (has('appCtl')) J.appCtl(c); },
    live() { try { return JSON.parse(has('liveStatus') ? J.liveStatus() : 'null'); } catch (e) { return null; } }, liveCtl(c) { if (has('liveCtl')) J.liveCtl(c); }, ready(n) { if (has('pageReady')) J.pageReady(n); },
    version: () => J ? J.version() : 'browser'
  };
  window.DEVICE = D;
})();
