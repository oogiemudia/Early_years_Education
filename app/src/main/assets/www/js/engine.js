/* Planning, adapting and tagging. No screen code in here, so it can be tested on its own. */
(function (root) {
  'use strict';
  const C = root.CONTENT, WD = root.WORDS, LK = root.LINK; // LINK: what nursery wants, what you own, what you did together
  const DAY = 864e5;
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const between = (a, b) => Math.round((parse(b) - parse(a)) / DAY);
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = seed => { let a = hash(seed); return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const PRON = {
    she: { she: 'she', her: 'her', him: 'her', hers: 'hers', s: 's', es: 'es', is: 'is', has: 'has', does: 'does', was: 'was', re: 's', isnt: 'isn’t' },
    he: { she: 'he', her: 'his', him: 'him', hers: 'his', s: 's', es: 'es', is: 'is', has: 'has', does: 'does', was: 'was', re: 's', isnt: 'isn’t' },
    they: { she: 'they', her: 'their', him: 'them', hers: 'theirs', s: '', es: '', is: 'are', has: 'have', does: 'do', was: 'were', re: 're', isnt: 'aren’t' }
  };
  const fill = (t, kid) => {
    if (!t) return ''; const p = PRON[kid.pron] || PRON.they;
    return t.replace(/\{(\w+)\}/g, (m, k) => k === 'N' ? kid.name : k === 'She' ? p.she[0].toUpperCase() + p.she.slice(1) : p[k] !== undefined ? p[k] : m)
      .replace(/themself/g, 'themselves').replace(/hisself/g, 'himself');
  };

  const SLOTS = [
    { id: 'meal', name: 'Mealtime', time: '08:00', on: true }, { id: 'out', name: 'Out and about', time: '11:00', on: false },
    { id: 'play', name: 'Playtime', time: '16:00', on: true }, { id: 'bath', name: 'Bath', time: '18:30', on: false }, { id: 'bed', name: 'Bedtime', time: '19:15', on: true }
  ];
  const newKid = (name) => ({
    id: 'k' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), name, pron: 'she', born: '', peg: 'duck', homeLang: '', style: 0, focus: ['needs', 'peers'], levels: Object.fromEntries(C.SK.map(s => [s.id, 1])),
    log: [], checks: [], journal: [], plan: {}, theme: { id: 'any', text: '', from: '' }, goals: [], words: {}, played: {}, moves: [], cards: {}, meetings: [], dates: [], review: {}, adapt: [], moved: {}, did: [], goalSk: {}
  });
  const newState = () => ({ v: 1, kids: [], cur: '', pace: 'light', slots: SLOTS.map(s => ({ ...s })), repeat: 20, quiet: '20:30', remind: true, playMins: 10, lead: 10, seen: {}, ring: 'day', energy: {}, look: { theme: 'auto', dys: false }, lib: {}, saved: [], fmt: {}, lessons: {}, slips: [], reflect: {}, weekPace: {}, mins: 10, kit: {}, paid: {} });

  /* Suggested starting level from age in months. Parents then adjust with check-ins. */
  const ageMonths = (born, today) => { if (!/^\d{4}-\d{2}/.test(born || '')) return null; const [y, m] = born.split('-').map(Number); const t = parse(today); return (t.getFullYear() - y) * 12 + t.getMonth() + 1 - m; };
  const levelForAge = m => m == null ? 1 : m < 30 ? 1 : m < 42 ? 2 : m < 48 ? 3 : m < 56 ? 4 : 5;
  const band = l => ['', 'Around 2', 'Around 2½ to 3½', 'Around 3½ to 4', 'Around 4 to 4½', 'Reception'][l];

  const themeOf = (kid, today) => { const t = kid.theme || {}; return WD.THEMES[t.id] && (!t.from || between(t.from, today) < 8) ? t.id : 'any'; };
  /* Fill a dynamic activity with words from this week's photo set */
  const live = (act, kid, date) => {
    if (!act || !act.dyn) return act;
    const r = rng(kid.id + date + act.id), set = WD.THEMES[themeOf(kid, date)].words.map(k => WD.W[k]), all = Object.values(WD.W);
    const need = act.dyn === 'colour' ? 'colour' : act.dyn === 'action' ? 'doing' : 'snd';
    let pool = set.filter(w => w[need]); if (pool.length < 2) pool = all.filter(w => w[need]);
    const w = pool[Math.floor(r() * pool.length)]; const cap = s => s[0].toUpperCase() + s.slice(1);
    const sayS = { c: 'c', s: 'sss', m: 'mmm', f: 'fff', l: 'lll', r: 'rrr', z: 'zzz', v: 'vvv' };
    const q = act.dyn === 'colour' ? `${cap(w.colour)} ${w.word}.` : act.dyn === 'action' ? `${cap(w.word)} ${w.doing}.` : `Something that starts with ${sayS[w.snd] || w.snd}.`;
    return { ...act, q, p: w.id };
  };

  const recent = (kid, id, n) => kid.log.filter(l => l.skill === id && l.res).slice(-n);
  const needsHints = (kid, skill) => { const l = recent(kid, skill, 1)[0]; return !!l && (l.res === 'shown' || l.res === 'hint'); };
  const areaCount = (kid, today, days) => {
    const c = Object.fromEntries(Object.keys(C.AREAS).map(a => [a, 0]));
    kid.log.forEach(l => { if (l.res && l.res !== 'no' && between(l.d, today) < days && c[l.area] !== undefined) c[l.area]++; });
    kid.journal.forEach(j => { if (between(j.d, today) < days) (j.tags || []).forEach(a => { if (c[a] !== undefined) c[a]++; }); });
    (kid.did || []).forEach(x => { if (between(x.d, today) < days && c[x.area] !== undefined) c[x.area]++; });
    return c;
  };
  const doneIn = (kid, date, slot) => kid.log.find(l => l.d === date && l.slot === slot);

  const weekStart = d0 => { const d = parse(d0); return addDays(d0, -((d.getDay() + 6) % 7)); };
  const DAYS3 = [0, 2, 4];
  const paceOn = (state, d) => (state.weekPace || {})[weekStart(d)] || state.pace;
  const dayN = d => parse(d).toLocaleDateString('en-GB', { weekday: 'long' });
  /* Every change the app makes is written down, so nothing is hidden. */
  const note = (kid, d, h, p, undo) => { (kid.adapt = kid.adapt || []).unshift({ at: Date.now(), d, h, p, ...(undo ? { undo } : {}) }); kid.adapt.length = Math.min(kid.adapt.length, 80); };
  /* One focus skill for the whole week. Trials of parent prompts found three a week on one skill
     worked better than one or five, so that is the default pace. */
  function weekSkill(kid, date) {
    const w = weekStart(date); kid.weeks = kid.weeks || {}; if (kid.weeks[w]) return kid.weeks[w];
    const r = rng(kid.id + w), past = Object.keys(kid.weeks).filter(k => k < w).sort(), cov = areaCount(kid, date, 28);
    let best = null; C.SK.forEach(s => {
      if (s.id === 'story') return; const i = past.map(k => kid.weeks[k]).lastIndexOf(s.id), ago = i < 0 ? 9 : past.length - i;
      let sc = r() * 0.8 + Math.min(ago, 9) * 0.5; if (ago === 1) sc -= 5; if (kid.focus.includes(s.id)) sc += ago === 2 ? 1.2 : 2.6; if (LK.aimed(kid, s.id)) sc += 1.6; if (cov[s.area] === 0) sc += 0.4;
      if (!best || sc > best[0]) best = [sc, s.id];
    });
    Object.keys(kid.weeks).forEach(k => { if (between(k, date) > 200) delete kid.weeks[k]; });
    return (kid.weeks[w] = best[1]);
  }
  /* The three for the week: do it, do it another way, then a stretch from the next level up */
  function weekSet(kid, date, state) {
    const id = weekSkill(kid, date), lv = kid.levels[id], sk = C.SK.find(s => s.id === id), l = sk.levels[lv - 1].acts, n = lv < 5 ? sk.levels[lv].acts : null, r = rng(kid.id + weekStart(date) + 's');
    let up = n && n[r() < 0.5 ? 0 : 1]; if (up && state && LK.known(state) && !LK.ready(state, up.id)) up = n.find(a => LK.ready(state, a.id)) || up; // the stretch you already have the things for
    return [l[0].id, l[1].id, up ? up.id : l[0].id];
  }
  const slotFor = (state, act, not) => { const on = state.slots.filter(s => s.on && s.id !== 'bed').map(s => s.id), order = ['play', 'meal', 'bath', 'out']; return order.find(s => on.includes(s) && act.w.includes(s) && s !== not) || order.find(s => act.w.includes(s) && s !== not) || (act.w.includes('bed') ? 'bed' : act.w[0]); };
  /* Story every night: the level she is at most often, with an easy one and a stretch now and then */
  function bedAct(kid, date) {
    const st = C.SK.find(s => s.id === 'story'), lv = kid.levels.story, n = Math.floor(parse(date).getTime() / DAY), k = n % 5, at = l => st.levels[l - 1].acts.filter(a => a.w.includes('bed'));
    if (k === 3) { const o = ['feel', 'speak', 'join', 'sound'].map(i => C.SK.find(s => s.id === i).levels[kid.levels[i] - 1].acts.find(a => a.w.includes('bed'))).filter(Boolean); if (o.length) return o[Math.floor(n / 5) % o.length].id; }
    const l = k === 4 && lv < 5 ? lv + 1 : k === 2 && lv > 1 ? lv - 1 : lv, a = at(l); return a[n % a.length].id;
  }
  function pick(kid, date, slot, used, state) {
    const r = rng(kid.id + date + slot), cov = areaCount(kid, date, 14), cand = [], last = {};
    kid.log.forEach(l => { if (l.act) last[l.act] = l.d; if (l.skill) last['s:' + l.skill] = l.d; });
    const age = k => last[k] ? Math.max(0, between(last[k], date)) : 30;
    C.SK.forEach(s => { const lv = kid.levels[s.id] || 1; s.levels[lv - 1].acts.forEach(a => {
      if (!a.w.includes(slot) || used.has(a.id) || used.has('s:' + s.id)) return;
      let sc = 1 + r() * 1.2; if (kid.focus.includes(s.id)) sc += 2; sc += Math.min(age('s:' + s.id), 10) * 0.28; if (age(a.id) < 6) sc -= 3; if (needsHints(kid, s.id)) sc += 0.8; if (LK.aimed(kid, s.id)) sc += 1.2; if (state && LK.known(state) && LK.ready(state, a.id)) sc += 0.7; if (cov[a.area] === 0) sc += 0.4; cand.push([sc, a.id]);
    }); });
    C.EX.forEach(a => { if (!a.w.includes(slot) || used.has(a.id)) return; let sc = 0.6 + r() * 1.2 + (cov[a.area] === 0 ? 3 : 0); if (age(a.id) < 10) sc -= 4; cand.push([sc, a.id]); });
    cand.sort((a, b) => b[0] - a[0]); return cand.length ? cand[0][1] : null;
  }
  /* Plan the days ahead. A missed activity comes back the next day, until it is done or replaced. */
  function ensurePlan(state, kid, today, days) {
    const slots = Object.fromEntries(state.slots.map(s => [s.id, s]));
    Object.keys(kid.plan).forEach(d => { if (between(d, today) > 28) delete kid.plan[d]; });
    for (let i = 0; i < days; i++) {
      const d = addDays(today, i), had = kid.plan[d]; if (had && (i || Object.keys(had).some(s => s !== 'bed'))) continue;
      const q = kid.plan[d] = had || {}, wd = (parse(d).getDay() + 6) % 7, used = new Set();
      const put = (slot, id) => { if (!id || q[slot]) return; q[slot] = id; used.add(id); const x = C.byId[id]; if (x.skill) used.add('s:' + x.skill); };
      const k3 = DAYS3.indexOf(wd);
      if (had) { /* today was planned ahead: only bring back something missed */ }
      else if (k3 >= 0 && paceOn(state, d) !== 'story') { const id = weekSet(kid, d, state)[k3]; const sl = slotFor(state, C.byId[id]); put(sl, id); }
      if (paceOn(state, d) !== 'story' && i === 0 && !Object.keys(q).some(s => s !== 'bed')) {
        for (let b = 1; b <= 2 && !Object.keys(q).some(s => s !== 'bed'); b++) { const y = addDays(d, -b), yp = kid.plan[y]; if (yp) Object.keys(yp).filter(s => s !== 'bed').forEach(s => { if (!doneIn(kid, y, s) && C.byId[yp[s]] && !Object.keys(q).some(z => z !== 'bed')) { put(s, yp[s]); (kid.moved = kid.moved || {})[d + s] = y; note(kid, d, `Brought back “${C.byId[yp[s]].t}”`, `It wasn’t ticked on ${dayN(y)}, so it’s back today. Two missed days at most, then it’s let go.`); } }); if (yp && Object.keys(yp).some(s => s !== 'bed')) break; }
      }
      if (!had && paceOn(state, d) === 'daily' && !Object.keys(q).length) { const on = state.slots.filter(s => s.on && s.id !== 'bed'); if (on.length) { const s = on[wd % on.length].id; put(s, pick(kid, d, s, used, state)); } }
      if (!had && paceOn(state, d) === 'full') state.slots.filter(s => s.on && s.id !== 'bed' && !q[s.id]).forEach(s => put(s.id, pick(kid, d, s.id, used, state)));
      if (slots.bed.on) put('bed', bedAct(kid, d));
    }
    return kid.plan;
  }
  const replan = (kid, from) => Object.keys(kid.plan).forEach(d => { if (d >= from) delete kid.plan[d]; });
  /* "I'll miss it": the activity goes to the next day with room. A story simply waits for tomorrow's. */
  function miss(state, kid, d, slot, today) {
    const id = (kid.plan[d] || {})[slot]; if (!id) return null; const a = C.byId[id];
    if (slot === 'bed') { delete kid.plan[d].bed; note(kid, today, 'Skipped a story night', 'No catching up needed. Tomorrow has its own.', { act: id, d, slot }); return { to: null }; }
    for (let i = 1; i < 8; i++) {
      const t = addDays(d, i); const q = kid.plan[t]; if (!q || Object.keys(q).some(s => s !== 'bed') || doneIn(kid, t, slot)) continue;
      q[slot] = id; delete kid.plan[d][slot]; (kid.moved = kid.moved || {})[t + slot] = d; note(kid, today, `Moved “${a.t}”`, `From ${dayN(d)} to ${dayN(t)}, the next day with room.`, { act: id, d, slot, to: t }); return { to: t };
    }
    delete kid.plan[d][slot]; note(kid, today, `Let go of “${a.t}”`, 'The next week is full, so it’s dropped, not squeezed in.', { act: id, d, slot }); return { to: null };
  }
  function undo(kid, n, today) {
    const u = n && n.undo; if (!u || n.undone || u.d < today || !kid.plan[u.d] || kid.plan[u.d][u.slot]) return false;
    if (u.to && kid.plan[u.to] && kid.plan[u.to][u.slot] === u.act) { delete kid.plan[u.to][u.slot]; delete (kid.moved || {})[u.to + u.slot]; } kid.plan[u.d][u.slot] = u.act; n.undone = true; return true;
  }
  /* An activity opened from anywhere, not just the plan. If it was planned today it ticks that off. If it was coming up this week, that one is done early. */
  const extraKey = id => 'x:' + id;
  const loggedToday = (kid, id, today) => kid.log.find(l => l.d === today && l.act === id && l.res);
  function logAny(kid, id, res, today) {
    const a = C.byId[id], had = loggedToday(kid, id, today); if (had) { if (res === 'no' && /^x:/.test(had.slot)) kid.log.splice(kid.log.indexOf(had), 1); else had.res = res; return { slot: had.slot }; }
    const p = kid.plan[today] || {}, sl = Object.keys(p).find(s => p[s] === id); if (!sl && res === 'no') return { slot: '' };
    let early = ''; if (!sl) for (let i = 1; i < 7 && !early; i++) { const d = addDays(today, i), q = kid.plan[d] || {}, s = Object.keys(q).find(z => z !== 'bed' && q[z] === id); if (s) { delete q[s]; early = d; note(kid, today, `Did “${a.t}” early`, `It was planned for ${dayN(d)}, so that day is free now.`); } }
    kid.log.push({ d: today, act: id, skill: a.skill, level: a.level, area: a.area, slot: sl || extraKey(id), res }); return { slot: sl || extraKey(id), early };
  }
  /* Make one skill next week's skill, and plan it now */
  function nextWeekSkill(kid, id, today) { const w = addDays(weekStart(today), 7); kid.weeks = kid.weeks || {}; kid.weeks[w] = id; replan(kid, w); note(kid, today, `Next week’s skill: ${C.SK.find(s => s.id === id).name.toLowerCase()}`, 'You chose it.'); return w; }
  /* Story nights in a row. Tonight only counts once it's done, and doesn't break the run before then. */
  function streak(kid, today) { const ok = d => kid.log.some(l => l.d === d && l.slot === 'bed' && l.res && l.res !== 'no'); let n = 0, d = ok(today) ? today : addDays(today, -1); while (ok(d) && n < 999) { n++; d = addDays(d, -1); } return n; }
  /* This week together: what's done out of what was planned. It counts the family, not the child. */
  function week(kid, date) {
    const w = weekStart(date); let plan = 0, done = 0; for (let i = 0; i < 7; i++) { const d = addDays(w, i), p = Object.keys(kid.plan[d] || {}), l = kid.log.filter(x => x.d === d && x.res && x.res !== 'no').map(x => x.slot); plan += new Set([...p, ...l]).size; done += new Set(l).size; }
    return { plan, done };
  }
  /* Photo word cards: said it, with help, not yet. They come back after 1, 3, 7, 16 and 35 days. */
  const GAPS = [1, 3, 7, 16, 35], NEW_CARDS = 4;
  function cardsDue(kid, today) {
    const c = kid.cards = kid.cards || {}, old = Object.keys(c).filter(k => WD.W[k] && c[k].due <= today).sort((a, b) => c[a].due < c[b].due ? -1 : 1), fresh = Object.values(c).filter(x => x.first === today).length;
    const add = WD.THEMES[themeOf(kid, today)].words.filter(k => WD.W[k] && !WD.W[k].alt && !c[k]).slice(0, Math.max(0, NEW_CARDS - fresh)); return [...old, ...add].slice(0, 8);
  }
  function rateCard(kid, id, g, today) { const c = kid.cards[id] || { n: 0, first: today }; c.n = g === 2 ? Math.min(c.n + 1, GAPS.length) : g === 1 ? Math.max(1, c.n) : 0; c.due = addDays(today, g === 2 ? GAPS[c.n - 1] : g === 1 ? 1 : 1); c.at = today; c.last = g; kid.cards[id] = c; return c; }
  /* For you: what to read, watch or listen to. This week's skill first, then what has helped before. */
  const fmtRate = (state, k) => { const f = (state.fmt || {})[k]; return f && f.n ? (f.yes + 0.5 * f.partly + 1) / (f.n + 2) : 0.5; };
  function libPicks(state, kid, today, mins) {
    const wk = weekSkill(kid, today), r = rng(kid.id + today + 'lib'), out = [];
    root.LIBRARY.forEach(x => { const st = (state.lib || {})[x.id] || {}; if (st.hide) return; let sc = r() * 0.6 + fmtRate(state, x.k) * 2; const i = x.s.indexOf(wk); if (i >= 0) sc += 3 - i * 0.5; else if (x.s.some(s => kid.focus.includes(s))) sc += 1.2; if (st.done) sc -= 4; if (state.saved.includes(x.id)) sc += 0.8; if (mins && x.m > mins + 5) sc -= 1.5; out.push([sc, x]); });
    return out.sort((a, b) => b[0] - a[0]).map(x => x[1]);
  }
  const libWhy = (state, kid, x, today) => { const wk = weekSkill(kid, today), nm = id => C.SK.find(s => s.id === id).name.toLowerCase(), f = (state.fmt || {})[x.k]; const a = x.s.includes(wk) ? `It’s about this week’s skill, ${nm(wk)}.` : (() => { const s = x.s.find(i => kid.focus.includes(i)); return s ? `It helps with ${nm(s)}, one of the things you chose.` : `It helps with ${nm(x.s[0])}.`; })(); return a + (f && f.n >= 2 && fmtRate(state, x.k) > 0.6 ? ` ${x.k === 'Read' ? 'Reading' : x.k === 'Watch' ? 'Watching' : 'Listening'} has helped you before.` : ''); };
  /* Skills to try next: the ones you chose that haven't had a turn for two weeks */
  const tryNext = (kid, today) => C.SK.map(s => { const l = [...kid.log.filter(x => x.skill === s.id && x.res && x.res !== 'no'), ...(kid.did || []).filter(x => x.skill === s.id)].map(x => x.d).sort().pop(); return { s, ago: l ? between(l, today) : 99, f: kid.focus.includes(s.id) || LK.aimed(kid, s.id) }; }).filter(x => x.ago >= 14).sort((a, b) => b.f - a.f || b.ago - a.ago).slice(0, 3);
  /* Swap for something else that fits the same moment, staying on this week's skill where possible */
  const swap = (state, kid, date, slot) => {
    const cur = kid.plan[date][slot], x = C.byId[cur]; kid.swaps = (kid.swaps || 0) + 1;
    if (x && x.skill) { const o = C.SK.find(s => s.id === x.skill).levels[x.level - 1].acts.find(a => a.id !== cur); if (o && o.w.includes(slot) && !(kid.swapped || {})[date + slot + o.id]) { (kid.swapped = kid.swapped || {})[date + slot + cur] = 1; kid.plan[date][slot] = o.id; return; } }
    const n = pick(kid, date + '#' + kid.swaps, slot, new Set([cur]), state); if (n) kid.plan[date][slot] = n;
  };
  /* UK guidance (March 2026) for ages 2 to 5: no screens at meals or in the hour before bed. */
  function screenRest(state, now) {
    const m = now.getHours() * 60 + now.getMinutes(), t = id => { const s = state.slots.find(x => x.id === id); const [h, n] = s.time.split(':').map(Number); return h * 60 + n; };
    const bed = t('bed'), meal = state.slots.find(x => x.id === 'meal');
    if (m >= bed - 60 || m < 300) return 'bed'; if (meal.on && m >= t('meal') - 10 && m < t('meal') + 30) return 'meal'; return null;
  }

  /* What to ask: move up, ease off, or a routine check */
  function dueCheck(kid, today) {
    const lastC = {}; kid.checks.forEach(c => { lastC[c.skill] = c.d; });
    let out = null;
    C.SK.forEach(s => {
      const lv = kid.levels[s.id], since = lastC[s.id] ? between(lastC[s.id], today) : 99;
      const at = kid.log.filter(l => l.skill === s.id && l.level === lv && l.res && l.res !== 'no' && (!lastC[s.id] || l.d >= lastC[s.id])).slice(-3);
      if (at.length >= 3 && since > 2) {
        const own = at.filter(l => l.res === 'own').length, shown = at.filter(l => l.res === 'shown').length;
        if (own >= 2 && !shown && (!out || out.why !== 'up')) out = { skill: s.id, why: 'up' };
        else if (shown >= 2 && lv > 1 && !out) out = { skill: s.id, why: 'down' };
      }
    });
    if (out) return out;
    const f = kid.focus.find(id => { const one = kid.log.find(l => l.skill === id), from = lastC[id] || (one && one.d); return from && between(from, today) >= 21; });
    return f ? { skill: f, why: 'look' } : null;
  }
  function answerCheck(kid, skill, ans, today) {
    const lv = kid.levels[skill]; let to = lv;
    if (ans === 'yes') to = Math.min(5, lv + 1); if (ans === 'no' && lv > 1) { const r = recent(kid, skill, 3); if (r.filter(l => l.res === 'shown').length >= 2) to = lv - 1; }
    kid.checks.push({ d: today, skill, level: lv, ans, to });
    if (to !== lv) { kid.levels[skill] = to; kid.moves.push({ d: today, skill, from: lv, to }); replan(kid, addDays(today, 1)); note(kid, today, `${C.SK.find(s => s.id === skill).name}: ${to > lv ? 'up' : 'back'} to step ${to}`, to > lv ? 'You said it’s mostly easy now, so the next activities stretch a little.' : 'It’s been tricky, so the next ones are easier.'); }
    return to;
  }

  /* Tag a note with EYFS areas by the words in it. Runs on the phone. */
  const TAGS = {
    CL: ['said', 'say', 'asked', 'told', 'word', 'talk', 'sentence', 'listen', 'question', 'called', 'shouted', 'answered', 'phone', 'sign', 'makaton'],
    PSED: ['happy', 'sad', 'cross', 'shy', 'friend', 'share', 'turn', 'hug', 'sorry', 'help', 'kind', 'brave', 'proud', 'waited', 'by herself', 'by himself', 'on her own', 'on his own', 'played with', 'cousin', 'brother', 'sister', 'job', 'dressed', 'toilet', 'potty'],
    PD: ['jump', 'run', 'ran', 'climb', 'ball', 'kick', 'throw', 'catch', 'bike', 'trike', 'scooter', 'dance', 'zip', 'button', 'scissors', 'spoon', 'fork', 'pencil', 'balance', 'hop', 'slide', 'swim'],
    LIT: ['book', 'story', 'read', 'letter', 'write', 'wrote', 'writing', 'rhyme', 'name on', 'her name', 'his name', 'page', 'sound', 'library', 'nursery rhyme'],
    MAT: ['count', 'number', 'one two', 'how many', 'more than', 'shape', 'circle', 'square', 'triangle', 'pattern', 'big', 'small', 'bigger', 'heavy', 'tall', 'sort', 'match', 'puzzle', 'three', 'four', 'five', 'six', 'ten'],
    UW: ['weather', 'rain', 'snow', 'garden', 'plant', 'grow', 'animal', 'bird', 'park', 'church', 'mosque', 'family', 'grandma', 'grandad', 'market', 'shop', 'nigeria', 'england', 'season', 'moon', 'star', 'train', 'bus', 'doctor'],
    EAD: ['sing', 'sang', 'song', 'music', 'drum', 'paint', 'draw', 'drew', 'drawing', 'pretend', 'dress up', 'dressing up', 'made a', 'craft', 'colour', 'glue', 'playdough', 'act']
  };
  const tagNote = t => { const s = ' ' + (t || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ') + ' '; const sc = Object.entries(TAGS).map(([a, w]) => [a, w.filter(x => s.includes(' ' + x + ' ') || (x.length > 4 && s.includes(' ' + x))).length]).filter(x => x[1]); sc.sort((a, b) => b[1] - a[1]); return sc.slice(0, 3).map(x => x[0]); };

  /* Reminders for the phone: one entry for each planned moment that isn't done */
  function reminders(state, kid, now, days) {
    if (!state.remind) return []; const today = iso(now), out = [];
    for (let i = 0; i < days; i++) {
      const d = addDays(today, i), p = kid.plan[d] || {};
      state.slots.filter(s => p[s.id]).forEach(s => {
        if (doneIn(kid, d, s.id)) return; const a = live(C.byId[p[s.id]], kid, d); const [h, m] = s.time.split(':').map(Number); const t = parse(d); t.setHours(h, m - (state.lead || 0), 0, 0);
        out.push({ id: `${kid.id}|${d}|${s.id}`, at: t.getTime(), slot: s.id, slotName: s.name, title: `${s.name}: ${a.t}`, ring: state.ring === 'all' || (state.ring !== 'none' && s.id !== 'bed'), say: fill(a.q, kid), body: fill(`${/^(Nothing|Space)/.test(a.n) ? '' : `You need: ${a.n[0] === '{' ? a.n : a.n[0].toLowerCase() + a.n.slice(1)}. `}${a.d[0]}`, kid) });
      });
    }
    return out.sort((a, b) => a.at - b.at);
  }

  root.ENGINE = { iso, parse, addDays, between, rng, shuffle, fill, newKid, newState, ageMonths, levelForAge, band, themeOf, live, needsHints, areaCount, doneIn, ensurePlan, replan, swap, weekSkill, weekSet, screenRest, dueCheck, answerCheck, tagNote, reminders, weekStart, recent, paceOn, note, miss, undo, streak, week, cardsDue, rateCard, libPicks, libWhy, fmtRate, tryNext, logAny, loggedToday, nextWeekSkill };
})(typeof window !== 'undefined' ? window : global);
