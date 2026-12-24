/* A4 pages: the nursery summary, stories for bedtime, and pencil practice sheets. */
(function () {
  'use strict';
  const E = window.ENGINE, C = window.CONTENT, WD = window.WORDS;
  const INK = [22, 36, 63], SOFT = [76, 91, 118], LINE = [200, 210, 224];
  const nice = d => E.parse(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const short = d => E.parse(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  function doc() {
    const p = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
    ['Regular', 'Bold'].forEach(w => { p.addFileToVFS(`SR-${w}.ttf`, window.PDFFONTS[w]); p.addFont(`SR-${w}.ttf`, 'SR', w === 'Bold' ? 'bold' : 'normal'); });
    p.setFont('SR', 'normal'); return p;
  }
  const out = p => p.output('datauristring').split(',').pop();
  const T = (p, s, x, y, o) => { o = o || {}; p.setFont('SR', o.b ? 'bold' : 'normal'); p.setFontSize(o.s || 11); p.setTextColor(...(o.c || INK)); const L = p.splitTextToSize(s, o.w || 174); p.text(L, x, y, { align: o.a || 'left', lineHeightFactor: 1.25 }); return y + L.length * (o.s || 11) * 0.441; };
  const OUTC = { own: 'did it without help', hint: 'did it with a hint', shown: 'needed showing', done: 'done' };

  /* What goes in the summary. Kept separate so the screen can show it before anything is shared. */
  function summary(kid, weeks, today) {
    const from = E.addDays(today, -7 * weeks + 1), log = kid.log.filter(l => l.d >= from && l.res && l.res !== 'no'), notes = kid.journal.filter(j => j.d >= from).sort((a, b) => b.d < a.d ? -1 : 1);
    const cov = {}; Object.keys(C.AREAS).forEach(a => { cov[a] = 0; }); const add = a => { if (a in cov) cov[a]++; }; log.forEach(l => add(l.area)); const did = (kid.did || []).filter(x => x.d >= from && x.d <= today); did.forEach(x => add(x.area)); notes.forEach(n => (n.tags || []).forEach(add));
    const by = {}; log.forEach(l => { const k = l.skill || l.area; (by[k] = by[k] || []).push(l); });
    const skills = C.SK.filter(s => by[s.id]).map(s => { const n = by[s.id].length, own = by[s.id].filter(l => l.res === 'own').length, up = kid.moves.filter(m => m.skill === s.id && m.d >= from && m.to > m.from).length; return { id: s.id, name: s.name, area: C.AREAS[s.area], now: E.fill(s.levels[kid.levels[s.id] - 1].desc, kid), n, own, up }; }).sort((a, b) => (kid.focus.includes(b.id) - kid.focus.includes(a.id)) || b.n - a.n);
    const rec = log.slice(-60).reverse().map(l => ({ d: l.d, what: C.byId[l.act] ? C.byId[l.act].t : 'Activity', how: l.note ? l.note : OUTC[l.res] ? OUTC[l.res][0].toUpperCase() + OUTC[l.res].slice(1) : '' }));
    const num = t => did.filter(x => x.k === t).reduce((n, x) => n + (t === 'cards' ? 1 : x.n || 1), 0), NM = { game: ['game', 'games'], cards: ['go at the word cards', 'goes at the word cards'], box: ['skill box', 'skill boxes'], talk: ['talk and pause', 'talks and pauses'] };
    const also = Object.keys(NM).filter(num).map(t => `${num(t)} ${NM[t][num(t) === 1 ? 0 : 1]}`), words = Object.keys(kid.cards || {}).filter(w => WD.W[w] && kid.cards[w].last === 2 && (kid.cards[w].at || '') >= from).map(w => WD.W[w].word);
    const goals = kid.goals.map(g => { const sk = window.LINK.goalSkills(kid, g); return { g, acts: log.filter(l => sk.includes(l.skill)).length, notes: notes.filter(n => (n.g || []).includes(g)).length }; });
    return { also, words, goals, from, to: today, days: new Set(log.map(l => l.d)).size, total: log.length, cov, skills, notes, rec };
  }
  function summaryPdf(kid, weeks, today, ask) {
    const s = summary(kid, weeks, today), p = doc(), X = 18; let y = 22;
    y = T(p, `${kid.name} at home`, X, y, { b: 1, s: 24 }) + 1;
    y = T(p, `${nice(s.from)} to ${nice(s.to)}. Written by ${kid.name}’s family for nursery.`, X, y, { s: 11, c: SOFT }) + 4;
    const rule = () => { p.setDrawColor(...LINE); p.setLineWidth(0.3); p.line(X, y - 2, 192, y - 2); y += 4; };
    rule();
    if (kid.goals.length) { y = T(p, 'What we are working on', X, y, { b: 1, s: 13 }) + 1; s.goals.slice(0, 4).forEach(o => { p.setFillColor(...INK); p.circle(X + 1.2, y - 1.3, 0.7, 'F'); y = T(p, o.g, X + 5, y, { s: 10.5, w: 168 }); const n = [o.acts ? `${o.acts} ${o.acts === 1 ? 'activity' : 'activities'}` : '', o.notes ? `${o.notes} ${o.notes === 1 ? 'moment' : 'moments'}` : ''].filter(Boolean); if (n.length) y = T(p, `At home: ${n.join(' and ')}.`, X + 5, y - 0.4, { s: 9.5, c: SOFT, w: 168 }); y += 0.8; }); y += 3; rule(); }
    y = T(p, 'What we see at home', X, y, { b: 1, s: 13 }) + 1.5;
    if (!s.skills.length) y = T(p, 'No activities recorded in this period yet.', X, y, { c: SOFT }) + 2;
    s.skills.slice(0, 5).forEach(k => { T(p, k.name, X, y, { b: 1, s: 10.5, w: 50 }); const y2 = T(p, `${k.now}. Practised ${k.n} ${k.n === 1 ? 'time' : 'times'}${k.own ? `, ${k.own} without help` : ''}${k.up ? '. Moved up a step' : ''}.`, X + 52, y, { s: 10.5, w: 122 }); y = Math.max(y + 5, y2) + 1.6; });
    if (s.words.length) y = T(p, `Words said with the photo cards: ${s.words.slice(0, 16).join(', ')}.`, X, y + 1, { s: 10.5 }) + 0.8; if (s.also.length) y = T(p, `Also together: ${s.also.join(', ')}.`, X, y + 0.5, { s: 10.5, c: SOFT }) + 0.8;
    y += 2; rule();
    if (s.notes.length) { y = T(p, 'Moments we noticed', X, y, { b: 1, s: 13 }) + 1.5; for (const n of s.notes) { const tx = `${n.text}${(n.tags || []).length ? ' (' + n.tags.map(a => C.AREAS[a]).filter(Boolean).join(', ') + ')' : ''}`; const h = p.splitTextToSize(tx, 150).length * 4.7; if (y + h > 178) break; T(p, short(n.d), X, y, { s: 10, c: SOFT, w: 20 }); y = T(p, tx, X + 22, y, { s: 10.5, w: 152 }) + 1.6; } y += 2; rule(); }
    y = T(p, 'EYFS areas covered at home', X, y, { b: 1, s: 13 }) + 2; const mx = Math.max(1, ...Object.values(s.cov));
    Object.keys(C.AREAS).forEach(a => { T(p, C.AREAS[a], X, y, { s: 10, w: 80 }); p.setFillColor(232, 238, 246); p.rect(X + 72, y - 3, 86, 3.4, 'F'); p.setFillColor(23, 107, 69); if (s.cov[a]) p.rect(X + 72, y - 3, 86 * s.cov[a] / mx, 3.4, 'F'); T(p, String(s.cov[a]), X + 162, y, { s: 10 }); y += 5.4; });
    y += 3; if (ask && y < 262) { rule(); y = T(p, 'What we’d like to ask', X, y, { b: 1, s: 13 }) + 1; y = T(p, ask, X, y, { s: 10.5 }); }
    T(p, 'Home observations by a parent, not a formal assessment.', X, 287, { s: 9, c: SOFT });
    // second page: same layout as the nursery's Parent Home-Support Record
    if (s.rec.length) { p.addPage(); y = 22; y = T(p, 'Home support record', X, y, { b: 1, s: 18 }) + 3; const head = () => { p.setFillColor(232, 238, 246); p.rect(X, y - 5, 174, 8, 'F'); T(p, 'Date', X + 2, y, { b: 1, s: 10.5 }); T(p, 'Strategy practised at home', X + 26, y, { b: 1, s: 10.5 }); T(p, 'Parent comment', X + 94, y, { b: 1, s: 10.5 }); y += 9; }; head(); s.rec.forEach(r => { const h = Math.max(1, p.splitTextToSize(r.how, 76).length, p.splitTextToSize(r.what, 62).length) * 5 + 2; if (y + h > 282) { p.addPage(); y = 22; head(); } T(p, short(r.d), X + 2, y, { s: 10.5 }); T(p, r.what, X + 26, y, { s: 10.5, w: 62 }); T(p, r.how, X + 94, y, { s: 10.5, w: 76 }); y += h; p.setDrawColor(...LINE); p.line(X, y - 5, 192, y - 5); }); }
    return out(p);
  }

  const png = (id, url) => new Promise(res => { const i = new Image(); i.onload = () => { const s = Math.min(1, 460 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = i.naturalWidth * s; c.height = i.naturalHeight * s; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); res({ d: c.toDataURL('image/jpeg', 0.88), w: c.width, h: c.height }); }; i.onerror = () => res(null); i.src = url || `photos/${id}.webp`; });
  const place = (p, im, x, y, w, h) => { if (!im) return; const s = Math.min(w / im.w, h / im.h); p.addImage(im.d, 'JPEG', x + (w - im.w * s) / 2, y + (h - im.h * s) / 2, im.w * s, im.h * s); };
  /* Two story pages to each A4 sheet. Cut along the line and staple down the side. */
  async function storyPdf(st) {
    const p = doc(), im = {}; for (const g of st.pages) for (const k of [g[0], g[3]]) if (k && !im[k]) im[k] = await png(k);
    const cells = [null, ...st.pages, 'end'];
    cells.forEach((g, i) => { if (i && i % 2 === 0) p.addPage(); const top = i % 2 ? 148.5 : 0;
      if (i % 2) { p.setDrawColor(...LINE); p.setLineDashPattern([2, 2], 0); p.line(6, 148.5, 204, 148.5); p.setLineDashPattern([], 0); }
      if (g === null) { place(p, im[st.pages[0][0]], 45, top + 16, 120, 76); T(p, st.name, 105, top + 116, { b: 1, s: 30, a: 'center', w: 180 }); return; }
      if (g === 'end') { T(p, 'The end', 105, top + 62, { b: 1, s: 30, a: 'center' }); T(p, 'Stop before the last word on each page and wait for it to be finished for you.', 105, top + 84, { s: 12, c: SOFT, a: 'center', w: 120 }); return; }
      if (g[3] && g[3] !== g[0]) { place(p, im[g[0]], 14, top + 12, 86, 80); place(p, im[g[3]], 110, top + 20, 80, 70); } else place(p, im[g[0]], 40, top + 12, 130, 82);
      T(p, WD.lineOf(g), 105, top + 110, { b: 1, s: 19, a: 'center', w: 178 }); });
    return out(p);
  }
  /* Pencil sheet: dotted letters with a start dot, then empty lines to try alone */
  function tracePdf(glyphs, title) {
    const p = doc(), ns = 'http://www.w3.org/2000/svg'; T(p, title, 18, 20, { b: 1, s: 18 }); T(p, 'Start at the dot. A pencil or chunky crayon is better than a finger.', 18, 28, { s: 11, c: SOFT });
    const n = glyphs.length, wide = 174, sc = Math.min(0.42, wide / (n * 100)), rows = 5, gap = Math.max(42, 145 * sc + 6);
    for (let r = 0; r < rows; r++) { const y0 = 38 + r * gap; if (y0 + 135 * sc > 284) break; p.setDrawColor(190, 214, 240); p.setLineWidth(0.25); [50, 100].forEach(v => p.line(18, y0 + v * sc, 192, y0 + v * sc)); p.setLineDashPattern([1, 1.4], 0); p.line(18, y0 + 10 * sc, 192, y0 + 10 * sc); p.setLineDashPattern([], 0);
      const rep = r < 3 ? Math.max(1, Math.floor(wide / (n * 100 * sc))) : 1; if (r > 3) continue;
      for (let k = 0; k < rep; k++) glyphs.forEach((g, i) => { const ox = 18 + (k * n + i) * 100 * sc; (WD.TRACE[g] || []).forEach(d => { const path = document.createElementNS(ns, 'path'); path.setAttribute('d', d); const L = path.getTotalLength(); p.setDrawColor(...(r === 0 ? [70, 86, 116] : [168, 180, 200])); p.setLineWidth(r === 0 ? 1.1 : 0.9); p.setLineCap('round'); const st = r === 0 ? 1.5 : 3.4; for (let t = 0; t < Math.max(L, .1); t += st) { const a = path.getPointAtLength(t), b = path.getPointAtLength(Math.min(L, t + (r === 0 ? st : 1.2))); p.line(ox + a.x * sc, y0 + a.y * sc, ox + b.x * sc + 0.01, y0 + b.y * sc); } const a = path.getPointAtLength(0); p.setFillColor(192, 38, 45); if (r < 3) p.circle(ox + a.x * sc, y0 + a.y * sc, 1.3, 'F'); }); }); }
    return out(p);
  }
  /* Word cards to cut out: six to a page, with your own word and photo where you've added them */
  async function cardsPdf(ids, kid) {
    const p = doc(), w = 87, h = 88;
    for (let i = 0; i < ids.length; i++) {
      if (i && i % 6 === 0) p.addPage(); const n = i % 6, x = 18 + (n % 2) * w, y = 14 + Math.floor(n / 2) * h, k = ids[i], o = kid.words[k] || {};
      p.setDrawColor(...LINE); p.setLineDashPattern([2, 2], 0); p.rect(x, y, w, h); p.setLineDashPattern([], 0);
      place(p, await png(k, o.photo ? window.DEVICE.file(o.photo) : ''), x + 8, y + 6, w - 16, 52); T(p, WD.W[k].word, x + w / 2, y + 70, { b: 1, s: 24, a: 'center', w: w - 6 }); if (o.home) T(p, o.home, x + w / 2, y + 80, { s: 14, a: 'center', c: SOFT, w: w - 6 });
    }
    return out(p);
  }
  /* A4 lists for the learning room. groups: [heading, [[name, detail, right-hand text]]]; notes: [heading, text] */
  function kitPdf(title, sub, groups, notes, ticks) {
    const p = doc(), X = 18; let y = 22; const room = n => { if (y + n > 282) { p.addPage(); y = 20; } };
    y = T(p, title, X, y, { b: 1, s: 22 }) + 0.5; if (sub) y = T(p, sub, X, y, { s: 10.5, c: SOFT }) + 3;
    groups.forEach(g => { room(22); p.setFillColor(232, 238, 246); p.rect(X, y - 4.8, 174, 7.4, 'F'); T(p, g[0], X + 2, y, { b: 1, s: 11.5 }); y += 8;
      g[1].forEach(r => { p.setFontSize(9.5); const h = Math.max(5 * p.splitTextToSize(r[0], 84).length + (r[1] ? 4.6 * p.splitTextToSize(r[1], 88).length : 0), 4.7 * p.splitTextToSize(r[2] || '', 72).length); room(h + 3); if (ticks !== false && !g[2]) { p.setDrawColor(...SOFT); p.setLineWidth(0.35); p.rect(X + 1, y - 3.4, 3.8, 3.8); }
        const a = T(p, r[0], X + 8, y, { b: 1, s: 10.5, w: 88 }), b = T(p, r[2] || '', X + 100, y, { s: 9.5, w: 74 }), c = r[1] ? T(p, r[1], X + 8, a - 0.4, { s: 9, c: SOFT, w: 88 }) : a; y = Math.max(b, c) + 1.8; }); y += 2.5; });
    (notes || []).forEach(n => { const h = p.splitTextToSize(n[1], 174).length * 4.8 + 9; room(h); y = T(p, n[0], X, y, { b: 1, s: 11.5 }) + 0.3; y = T(p, n[1], X, y, { s: 10.5 }) + 3; });
    return out(p);
  }
  window.PRINT = { kitPdf, cardsPdf, summary, summaryPdf, storyPdf, tracePdf };
})();
