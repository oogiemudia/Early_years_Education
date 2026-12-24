/* Together time: short on-screen games for a grown-up and child side by side.
   No scores, no cheering animations, no autoplay. Wrong answers get a bigger hint each time. */
(function () {
  'use strict';
  const E = window.ENGINE, WD = window.WORDS, D = window.DEVICE, W = WD.W;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const an = w => /^[aeiou]/i.test(w) ? 'an ' : 'a ';
  const layer = () => document.getElementById('layer');
  let ctx = null, clean = [];
  const src = k => (ctx && ctx.kid.words[k] && ctx.kid.words[k].photo) ? D.file(ctx.kid.words[k].photo) : `photos/${k}.webp`;
  const img = (k, a) => `<img src="${src(k)}" alt="${a === undefined ? esc(W[k] ? W[k].word : '') : a}" draggable="false">`;
  const pickN = (a, n) => E.shuffle(a, Math.random).slice(0, n);
  const set = () => WD.THEMES[E.themeOf(ctx.kid, ctx.today)].words;
  const $ = s => layer().querySelector(s), $$ = s => [...layer().querySelectorAll(s)];
  const wait = (ms, f) => { const t = setTimeout(f, ms); clean.push(() => clearTimeout(t)); };

  function stage(cls, cue, body, floor) {
    layer().innerHTML = `<div class="stage"><div class="gb"><button class="ic x" data-g="close" aria-label="Finish"></button><p class="cue" id="cue"></p></div><div class="area2 ${cls}">${body}</div>${floor ? `<div class="floor ${cls}">${floor}</div>` : ''}</div>`; say(cue);
  }
  const say = (c, label) => { const q = $('#cue'); if (q) q.innerHTML = `<b>${label || 'You say'}</b>${esc(E.fill(c, ctx.kid))}`; };
  const tap = (sel, fn) => $$(sel).forEach(b => b.addEventListener('click', e => fn(b, e)));
  function open(id, c) { ctx = c; ctx.used = 0; D.awake(true); D.bars('#ffffff', true); ctx.t0 = Date.now(); clean = []; clean.push((t => () => clearInterval(t))(setInterval(() => { if (Date.now() - ctx.t0 > ctx.left * 60000 && !ctx.over) { ctx.over = true; finish(true); } }, 1500))); G[id](); }
  function stop() { clean.forEach(f => f()); clean = []; D.hush(); }
  function close() { const m = (Date.now() - ctx.t0) / 60000; stop(); D.awake(false); layer().innerHTML = ''; const d = ctx.done; ctx = null; d(m); }
  const NEXT = ['Find one of those things for real.', 'Act one out together.', 'Tell someone else what you did.', 'Draw one of them with a real pencil.'];
  function finish(time) {
    const m = ctx; stop();
    layer().innerHTML = `<div class="stage"><div class="area2 c-play" style="justify-content:center;text-align:center"><p class="word">Finished.</p><p class="word" style="font-weight:400">All done.</p><p class="word2" style="margin-top:20px">${time ? 'That’s enough screen for now. ' : ''}${esc(m.after || NEXT[Math.floor(Math.random() * NEXT.length)])}</p></div><div class="floor c-play"><button class="btn" data-g="close">Put the phone away</button></div></div>`; D.say('Finished. All done.');
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b || !ctx) return; if (b.dataset.g === 'close') close(); if (b.dataset.g === 'end') finish(); });

  /* Choose-one with graduated hints: wait, fewer choices, show, then the child taps it */
  function choose(o) {
    let miss = 0, locked = false; const go = b => {
      if (locked) return; if (b.dataset.v === o.right) { locked = true; b.classList.add('lift'); $$('.tile').forEach(x => x !== b && x.classList.add('fade')); D.say(o.yes); say(o.after || o.yes); wait(1900, o.next); return; }
      miss++; if (miss === 1) { say(o.h1, 'First hint. You say'); D.say(o.ask, true); } else if (miss === 2) { b.classList.add('fade'); const w = $$('.tile').find(x => x !== b && x.dataset.v !== o.right && !x.classList.contains('fade')); if (w && $$('.tile').length > 3) w.classList.add('fade'); say(o.h2, 'Second hint. You say'); D.say(o.ask, true); }
      else { $$('.tile').forEach(x => x.classList.add(x.dataset.v === o.right ? 'lift' : 'fade')); say(o.h3, 'Show {her}. You say'.replace('{her}', E.fill('{him}', ctx.kid))); D.say(o.yes); }
    }; tap('.tile', go); wait(350, () => D.say(o.ask));
  }

  const G = {
    words() {
      const list = E.shuffle(set(), Math.random); let i = 0; const kid = ctx.kid;
      const show = () => { const k = list[i], w = W[k], own = kid.words[k] || {};
        stage('c-out', `It’s ${an(w.word)}${w.word}. Then wait.`, `<button class="big" id="pic" aria-label="Hear the word">${img(k)}</button><p class="word">${esc(w.word)}</p>${own.home ? `<button class="word2" id="home">${esc(own.home)}</button>` : ''}`, `<button class="btn alt" id="mine">${own.home ? 'Change our word' : 'Add our word'}</button><button class="btn" id="nx">${i < list.length - 1 ? 'Next' : 'Finish'}</button>`);
        $('#pic').onclick = () => D.say(w.word); if ($('#home')) $('#home').onclick = () => own.voice ? D.play(own.voice) : D.say(own.home); $('#nx').onclick = () => ++i < list.length ? show() : finish(); $('#mine').onclick = () => ctx.editWord(k, show); wait(700, () => D.say(w.word)); }; show();
    },
    find() {
      const n = Math.min(6, 1 + ctx.kid.levels.join + 1), pool = set(); let round = 0;
      const go = () => { if (round++ >= 6) return finish(); const s = pickN(pool, n), r = s[Math.floor(Math.random() * n)], w = W[r].word;
        stage('c-play', `Where’s the ${w}?`, `<div class="tiles">${s.map(k => `<button class="tile" data-v="${k}" aria-label="${esc(W[k].word)}">${img(k, '')}</button>`).join('')}</div>`);
        choose({ right: r, ask: `Where’s the ${w}?`, yes: `There’s the ${w}.`, h1: `Listen again… ${w}.`, h2: `Is it this one, or this one?`, h3: `Here’s the ${w}. You tap it.`, next: go }); }; go();
    },
    want() {
      let mode = ctx.kid.wantSet || ['water', 'banana', 'ball', 'teddy']; const two = ctx.kid.levels.needs < 3 ? 2 : 4;
      const show = () => { stage('c-meal', two === 2 ? 'What do you want? Then wait five seconds.' : 'You choose. Tell me.', `<div class="tiles">${mode.slice(0, two).map(k => `<button class="tile" data-v="${k}" aria-label="${esc(W[k].word)}">${img(k, '')}</button>`).join('')}</div><p class="word" id="ph" style="font-size:34px;min-height:44px">I want…</p>`, `<button class="btn alt" id="ch">Change the photos</button><button class="btn" data-g="end">All done</button>`);
        tap('.tile', b => { const w = W[b.dataset.v].word; $$('.tile').forEach(x => x.classList.toggle('sel', x === b)); $('#ph').textContent = `I want ${w}, please.`; D.say(`I want ${w}, please.`); say(`Here you are. ${cap(w)}. (Give it straight away.)`); });
        $('#ch').onclick = () => chooser(4, mode, m => { mode = m; ctx.kid.wantSet = m; ctx.save(); show(); }); }; show();
    },
    turns() {
      const kid = ctx.kid; let who = 0, n = 0; const names = [kid.name, kid.friend || 'Mum or Dad']; const t0 = Date.now();
      stage('', 'My turn… your turn. Pass the phone or put it between you.', `<div class="halves" style="margin:-16px">${names.map((x, i) => `<button class="half ${i ? 'c-out' : 'c-meal'}" data-i="${i}"><b></b><span></span></button>`).join('')}</div>`, `<button class="btn alt" id="nm">Change name</button><button class="btn" data-g="end">Finish</button>`);
      const draw = () => $$('.half').forEach((h, i) => { h.classList.toggle('on', i === who); h.querySelector('b').textContent = i === who ? `${names[i]}’s turn` : names[i]; h.querySelector('span').textContent = i === who ? 'Tap when you’ve had your turn' : 'Waiting'; });
      tap('.half', h => { if (+h.dataset.i !== who) return; who = 1 - who; n++; draw(); D.say(`${names[who]}’s turn`); const m = Math.floor((Date.now() - t0) / 60000); say(m >= 5 ? `You’ve shared a game for ${m} minutes!` : n > 5 ? 'Good waiting.' : `${names[who]}’s turn.`); });
      $('#nm').onclick = () => ctx.ask('Who is playing?', names[1], v => { if (v) { names[1] = v; kid.friend = v; ctx.save(); } draw(); }); draw(); ctx.after = `Tell {N} who {she} shared with.`; ctx.after = E.fill(ctx.after, kid); D.say(`${names[0]}’s turn`);
    },
    first() {
      let p = ctx.kid.firstThen || ['cup', 'ball'], st = 0;
      const show = () => { stage('c-out', st === 0 ? `First ${W[p[0]].word}, then ${W[p[1]].word}.` : `${cap(W[p[0]].word)} finished. Now ${W[p[1]].word}!`, `<div class="halves" style="gap:14px">${['First', 'Then'].map((l, i) => `<div class="big" style="${i !== st ? 'opacity:.45;flex:.8' : ''};grid-template-rows:auto minmax(0,1fr);min-height:0"><p class="word" style="font-size:34px;padding-top:10px">${l}</p>${img(p[i])}</div>`).join('')}</div>`, `<button class="btn alt" id="ch">Change the photos</button><button class="btn" id="nx">${st ? 'All done' : 'First is finished'}</button>`);
        $('#ch').onclick = () => chooser(2, p, m => { p = m; st = 0; ctx.kid.firstThen = m; ctx.save(); show(); }); $('#nx').onclick = () => { if (st) return finish(); st = 1; show(); }; D.say(st ? `Now ${W[p[1]].word}` : `First ${W[p[0]].word}, then ${W[p[1]].word}`); }; show();
    },
    join() {
      const lv = ctx.kid.levels.join, all = Object.values(W); let round = 0;
      const col = all.filter(w => w.colour), act = all.filter(w => w.doing);
      const go = () => { if (round++ >= 8) return finish();
        if (lv >= 3 && round % 2) { const s = WD.SCENES[Math.floor(Math.random() * WD.SCENES.length)]; const full = `The duck is ${s.say}.`;
          stage('c-bath', `Where’s the duck? Then wait.`, `<div class="big">${scene(s)}</div><p class="word" id="ph" style="font-size:36px">The duck is…</p>`, `<button class="btn" id="nx">Say it</button>`); step(full); return; }
        const w = (lv >= 2 && round % 2 === 0 ? pickN(act, 1) : pickN(col.filter(x => set().includes(x.id)).length > 2 ? col.filter(x => set().includes(x.id)) : col, 1))[0], doing = lv >= 2 && round % 2 === 0 && w.doing;
        const full = doing ? (lv >= 3 ? `The ${w.word} is ${w.doing}.` : `${cap(w.word)} ${w.doing}.`) : (lv >= 4 ? `I can see ${an(w.colour)}${w.colour} ${w.word}.` : `${cap(w.colour)} ${w.word}.`);
        stage('c-bath', doing ? `${cap(w.word)}… Then wait.` : `${cap(w.colour)}… Then wait.`, `<button class="big" id="pic" aria-label="Hear it">${img(w.id)}</button><p class="word" id="ph" style="font-size:44px">${doing ? cap(w.word) : cap(w.colour)}…</p>`, `<button class="btn" id="nx">Say it</button>`); step(full); };
      const step = full => { let s = 0; const b = $('#nx'); b.onclick = () => { if (s++) return go(); $('#ph').textContent = full; D.say(full); say('Now you say it, one more time.', 'Next'); b.textContent = 'Next'; }; }; go();
    },
    count() {
      const lv = ctx.kid.levels.count, max = [3, 3, 5, 5, 10, 10][lv]; let round = 0;
      const go = () => { if (round++ >= 5) return finish(); if (lv >= 3 && round % 2 === 0) return fetchN(); const n = Math.max(2, 1 + Math.ceil(Math.random() * (max - 1))), k = pickN(set(), 1)[0], w = W[k].word;
        stage('c-meal', 'Touch each one. One number for each touch.', `<div class="tiles ${n > 4 ? 'three' : ''}" style="${n > 6 ? 'grid-template-columns:repeat(3,1fr)' : ''}">${Array.from({ length: n }, () => `<button class="tile" aria-label="${esc(w)}">${img(k, '')}</button>`).join('')}</div>`); let c = 0;
        tap('.tile', b => { if (b.querySelector('.num')) { say('You’ve counted that one already. Which one hasn’t got a number?'); return; } c++; b.insertAdjacentHTML('beforeend', `<span class="num">${c}</span>`); D.say(String(c)); if (c === n) wait(900, () => { const ops = E.shuffle([n, n > 1 ? n - 1 : n + 2, n + 1], Math.random); say('So how many altogether?'); D.say('So how many altogether?'); $('.area2').insertAdjacentHTML('beforeend', `<div class="nums">${ops.map(o => `<button data-n="${o}">${o}</button>`).join('')}</div>`); let miss = 0;
          tap('.nums button', b2 => { if (+b2.dataset.n === n) { b2.style.boxShadow = '0 0 0 7px var(--go)'; D.say(`${n}. ${n} altogether.`); say(`${n} altogether.`); wait(1800, go); } else { miss++; if (miss === 1) say('What was the last number you said?', 'First hint. You say'); else { $$('.nums button').forEach(x => { if (+x.dataset.n !== n) x.style.opacity = .25; }); say(`We stopped at ${n}. So there are ${n}.`, 'You say'); } } }); }); }); };
      const fetchN = () => { const n = 2 + Math.floor(Math.random() * (max - 2)), k = pickN(set(), 1)[0], tot = Math.min(n + 3, 12); let c = 0, miss = 0;
        stage('c-meal', `Give teddy ${n}.`, `<div class="big" style="flex:1.1;grid-template-columns:1fr 1.3fr;align-items:center">${img('teddy', 'Teddy')}<div id="bowl" class="hoop" style="margin:12px;height:80%"></div></div><div class="tiles" style="grid-template-columns:repeat(4,1fr);flex:1">${Array.from({ length: tot }, () => `<button class="tile" aria-label="${esc(W[k].word)}">${img(k, '')}</button>`).join('')}</div>`, `<button class="btn" id="nx">That’s it</button>`); D.say(`Give teddy ${n}`);
        tap('.tile', b => { if (b.style.visibility) return; b.style.visibility = 'hidden'; c++; $('#bowl').insertAdjacentHTML('beforeend', `<button aria-label="Take back">${img(k, '')}</button>`); const el = $('#bowl').lastElementChild; el.onclick = () => { el.remove(); b.style.visibility = ''; c--; }; D.say(String(c)); });
        $('#nx').onclick = () => { if (c === n) { D.say(`${n}. Thank you.`); say(`${n}! Teddy says thank you.`); wait(1800, go); } else { miss++; say(miss === 1 ? 'Let’s count what teddy has.' : c > n ? `One, two… stop at ${n}. Too many! Take some back.` : `Teddy has ${c}. He wants ${n}. Some more?`, miss === 1 ? 'First hint. You say' : 'Second hint. You say'); } }; }; go();
    },
    rhyme() {
      const lv = ctx.kid.levels.sound, all = WD.RHYMES; let round = 0; const firsts = lv >= 4;
      const go = () => { if (round++ >= 6) return finish();
        if (firsts && round % 2) { const snd = {}; Object.values(W).filter(w => w.snd && !w.alt).forEach(w => (snd[w.snd] = snd[w.snd] || []).push(w.id)); const ks = Object.keys(snd).filter(k => snd[k].length > 2), s = pickN(ks, 1)[0], [a, r] = pickN(snd[s], 2), o = pickN(Object.values(W).filter(w => w.snd && w.snd !== s && !w.alt).map(w => w.id), 2);
          stage('c-play', `${cap(W[a].word)}. What else starts like ${W[a].word}?`, `<div class="big" style="flex:.9">${img(a)}</div><div class="tiles" style="grid-template-columns:repeat(3,1fr)">${E.shuffle([r, ...o], Math.random).map(k => `<button class="tile" data-v="${k}" aria-label="${esc(W[k].word)}">${img(k, '')}</button>`).join('')}</div>`);
          choose({ right: r, ask: `${W[a].word}. What else starts like ${W[a].word}?`, yes: `${cap(W[a].word)}, ${W[r].word}.`, h1: `${o.concat(r).map(k => W[k].word).join('… ')}…`, h2: `Listen to the start: ${W[a].word}, ${W[r].word}.`, h3: `${cap(W[a].word)} and ${W[r].word} start the same.`, next: go }); return; }
        const pr = all[Math.floor(Math.random() * all.length)], f = Math.random() < .5 ? pr : [pr[1], pr[0]], others = pickN(all.flat().filter(x => !pr.includes(x)), lv < 3 ? 1 : 2);
        stage('c-play', `${cap(W[f[0]].word)}. Which one sounds like ${W[f[0]].word}?`, `<div class="big" style="flex:.9">${img(f[0])}</div><div class="tiles" style="grid-template-columns:repeat(${others.length + 1},1fr)">${E.shuffle([f[1], ...others], Math.random).map(k => `<button class="tile" data-v="${k}" aria-label="${esc(W[k].word)}">${img(k, '')}</button>`).join('')}</div>`);
        choose({ right: f[1], ask: `Which one sounds like ${W[f[0]].word}?`, yes: `${cap(W[f[0]].word)}, ${W[f[1]].word}. They rhyme.`, h1: `${W[f[0]].word}, ${W[others[0]].word}? ${W[f[0]].word}, ${W[f[1]].word}?`, h2: `Listen to the end: ${W[f[0]].word}, ${W[f[1]].word}.`, h3: `${cap(W[f[0]].word)} and ${W[f[1]].word}. Same at the end.`, next: go }); }; go();
    },
    sort() {
      const lv = ctx.kid.levels.sort, all = Object.values(W); let left, hoops;
      if (lv === 1) { const cs = pickN(['red', 'yellow', 'green'], 2); hoops = cs.map(c => [cap(c), w => w.colour === c]); left = cs.flatMap(c => pickN(all.filter(w => w.colour === c && !w.alt), 4)); }
      else { const cs = pickN([['Animals', 'animal'], ['Food', 'food'], ['Things that go', 'transport']], 2); hoops = cs.map(c => [c[0], w => w.cat === c[1]]); left = cs.flatMap(c => pickN(all.filter(w => w.cat === c[1] && !w.alt), 4)); }
      left = E.shuffle(left, Math.random); let miss = 0;
      stage('c-out', `Where does this one go?`, `<div class="big" id="it" style="flex:1"></div><div style="display:flex;gap:12px;flex:1.1">${hoops.map((h, i) => `<button class="hoop" data-i="${i}"><span>${h[0]}</span></button>`).join('')}</div>`);
      const nx = () => { if (!left.length) { say('All sorted. How are these the same?'); $('#it').innerHTML = '<p class="word">All sorted.</p>'; return wait(2600, finish); } miss = 0; $('#it').innerHTML = img(left[0].id); D.say(left[0].word); say(`${cap(left[0].word)}. Where does it go?`); };
      tap('.hoop', h => { if (!left.length) return; const i = +h.dataset.i, w = left[0]; if (hoops[i][1](w)) { h.insertAdjacentHTML('beforeend', img(w.id, '')); left.shift(); nx(); } else { miss++; say(miss === 1 ? (lv === 1 ? `What colour is the ${w.word}?` : `Can we eat ${an(w.word)}${w.word}? Can we ride in it?`) : `${cap(w.word)} goes with ${hoops[1 - i][0].toLowerCase()}. You put it in.`, miss === 1 ? 'First hint. You say' : 'Second hint. You say'); } }); nx();
    },
    pattern() {
      const lv = ctx.kid.levels.sort; let round = 0;
      const go = () => { if (round++ >= 5) return finish(); const [a, b, c] = pickN(set(), 3), unit = lv >= 5 ? E.shuffle([[a, b, b], [a, b, c], [a, a, b]], Math.random)[0] : [a, b], seq = Array.from({ length: unit.length === 2 ? 5 : 8 }, (_, i) => unit[i % unit.length]), r = unit[seq.length % unit.length], opts = [...new Set(unit)];
        stage('c-bath', `${seq.slice(0, unit.length * 2).map(k => W[k].word).join(', ')}… What’s next?`, `<div class="big" style="flex:none;padding:14px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center">${seq.map(k => `<img src="${src(k)}" alt="${esc(W[k].word)}" style="width:20%;height:74px;padding:0">`).join('')}<span class="word" style="width:20%;height:74px;border:4px dashed #aebbd0;border-radius:16px;font-size:44px;line-height:66px">?</span></div><div class="tiles" style="grid-template-columns:repeat(${opts.length},1fr)">${E.shuffle(opts, Math.random).map(k => `<button class="tile" data-v="${k}" aria-label="${esc(W[k].word)}">${img(k, '')}</button>`).join('')}</div>`);
        const chant = seq.map(k => W[k].word).join(', '); choose({ right: r, ask: `${chant}. What’s next?`, yes: `${cap(W[r].word)}.`, h1: 'Say it from the start with me.', h2: `${seq.slice(-unit.length * 2 + 1).map(k => W[k].word).join(', ')}…`, h3: `It’s ${W[r].word}. ${unit.map(k => W[k].word).join(', ')}, over and over.`, next: go }); }; go();
    },
    story() {
      const lv = ctx.kid.levels.story, L = WD.STORIES;
      stage('c-meal', 'Choose a story. Read it, and stop before the last word.', `<div class="tiles" style="grid-auto-rows:minmax(150px,1fr)">${L.map((s, i) => `<button class="tile" data-i="${i}" style="grid-template-rows:1fr auto">${`<img src="photos/${s.pages[0][0] === 'tree' ? 'duck' : s.pages[0][0]}.webp" alt="" style="position:static;height:100%;padding:0">`}<b style="text-align:center;line-height:1.2">${esc(s.name)}</b></button>`).join('')}</div>`);
      tap('.tile', b => read(L[+b.dataset.i]));
      const read = s => { let i = 0; const page = () => { const g = s.pages[i]; let open = false;
        stage('c-meal', lv >= 3 ? 'Read it. Stop. Ask what might happen.' : 'Read it, then stop and look at {him}. Count to five.', `<button class="big" id="pic" aria-label="Show the last word">${img(g[0], '')}</button><p id="tx" style="font-size:25px;line-height:1.35;font-weight:700;text-align:center;min-height:104px">${esc(g[1])}</p>`, `${i ? '<button class="btn alt" id="bk">Back</button>' : `<button class="btn alt" id="pr">Print for bedtime</button>`}<button class="btn" id="nx">Show the word</button>`);
        const nx = $('#nx'), show = () => { if (open) return; open = true; $('#tx').textContent = WD.lineOf(g); if (g[3]) $('#pic').innerHTML = img(g[3], ''); D.say(g[2].replace(/[?!]/g, '')); nx.textContent = i < s.pages.length - 1 ? 'Turn the page' : 'The end'; }; $('#pic').onclick = show; nx.onclick = () => { if (!open) return show(); if (++i < s.pages.length) page(); else { ctx.after = E.fill('Now ask {N} to tell you the story.', ctx.kid); finish(); } }; if ($('#bk')) $('#bk').onclick = () => { i--; page(); }; if ($('#pr')) $('#pr').onclick = async () => { $('#pr').disabled = true; const b64 = await window.PRINT.storyPdf(s); D.print(`${s.name.replace(/[^\w ]/g, '')}.pdf`, b64); if ($('#pr')) $('#pr').disabled = false; }; }; page(); };
    },
    mirror() {
      const lv = ctx.kid.levels.feel, F = [['Happy', 'Happy face!'], ['Sad', 'Sad face…'], ['Cross', 'Cross face! Grrr.'], ['Tired', 'Tired face. Yawn.'], ['Surprised', 'Surprised! Oh!'], ['Worried', 'Worried face.']].slice(0, lv === 1 ? 2 : lv === 2 ? 4 : 6); let i = 0, cam = null;
      stage('c-play', 'Make the face together, then look at each other.', `<div class="mirror" id="mr"><p class="word2" style="padding:24px">Opening the mirror…</p></div><p class="word" id="fw"></p>`, `<button class="btn" id="nx">Next face</button><button class="btn alt" data-g="end">Finish</button>`);
      const face = () => { $('#fw').textContent = F[i][0]; D.say(F[i][1]); say(lv >= 3 ? `${F[i][0]}. When do you feel ${F[i][0].toLowerCase()}?` : F[i][1]); }; $('#nx').onclick = () => { i = (i + 1) % F.length; face(); }; face();
      const none = () => { const m = $('#mr'); if (m) m.innerHTML = '<p class="word2" style="padding:24px">No camera? Look at my face, and I’ll look at yours.</p>'; };
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false }).then(s => { cam = s; if (!$('#mr')) return s.getTracks().forEach(t => t.stop()); const v = document.createElement('video'); v.autoplay = v.playsInline = v.muted = true; v.srcObject = s; $('#mr').innerHTML = ''; $('#mr').append(v); }).catch(none); else none(); clean.push(() => cam && cam.getTracks().forEach(t => t.stop()));
    },
    job() {
      const J = [['Snack helper', [['Wash hands', 'water'], ['Get the cups', 'cup'], ['Give them out', 'jug']]], ['Socks in the wash', [['Pick them up', 'peg'], ['Put them in', 'bin'], ['Shut the door', 'light']]], ['Water the plant', [['Fill the jug', 'jug'], ['Pour slowly', 'water'], ['Look for new leaves', 'flower']]], ['Bedtime helper', [['Choose the book', 'owl'], ['Put teddy in bed', 'teddy'], ['Lights off', 'light']]]];
      stage('c-meal', 'I need a helper. Which job?', `<div class="outs">${J.map((j, i) => `<button class="opt" style="background:#fff" data-i="${i}"><b style="font-size:22px">${j[0]}</b></button>`).join('')}</div>`);
      tap('.opt', b => { const j = J[+b.dataset.i]; let i = 0; ctx.after = E.fill('Say thank you to {N}, using {her} name.', ctx.kid);
        const show = () => { stage('c-meal', `${j[1][i][0]}, please.`, `<p class="word2">${i + 1} of ${j[1].length}</p><div class="big">${img(j[1][i][1], '')}</div><p class="word" style="font-size:42px">${j[1][i][0]}</p>`, `<button class="btn" id="nx">Done</button>`); D.say(j[1][i][0]); $('#nx').onclick = () => { if (++i < j[1].length) show(); else { ctx.job && ctx.job(j[0]); finish(); } }; }; show(); });
    },
    trace() { menu(); }
  };

  /* The duck and the other thing, made from two photographs */
  function scene(s) {
    const P = { in: ['left:30%;top:4%;width:36%', 'left:18%;top:26%;width:62%', 0, 'clip-path:inset(0 0 34% 0)'], on: ['left:32%;top:1%;width:34%', 'left:24%;top:26%;width:50%', 1], under: ['left:34%;top:70%;width:28%', 'left:16%;top:0;width:66%', 1], behind: ['left:46%;top:14%;width:40%', 'left:8%;top:30%;width:62%', 0], next: ['left:54%;top:40%;width:38%', 'left:6%;top:30%;width:44%', 1], front: ['left:26%;top:56%;width:42%', 'left:26%;top:2%;width:52%', 1] }[s.k];
    const d = `<img src="photos/toyduck.webp" alt="A toy duck ${s.say}" style="position:absolute;height:auto;padding:0;${P[0]};${P[3] || ''}">`, o = `<img src="photos/${s.other}.webp" alt="" style="position:absolute;height:auto;max-height:86%;padding:0;${P[1]}">`;
    return `<div style="position:relative;width:min(100%,46vh);aspect-ratio:1">${P[2] ? o + d : d + o}</div>`;
  }
  function chooser(n, cur, cb) {
    let sel = cur.slice(0, n); const keys = Object.keys(W).filter(k => !W[k].alt);
    const show = () => { stage('', '', `<h2>Choose ${n} photos</h2><div class="pegs">${keys.map(k => `<button data-k="${k}" aria-pressed="${sel.includes(k)}" aria-label="${esc(W[k].word)}">${img(k, '')}</button>`).join('')}</div>`, `<button class="btn" id="ok">Use these</button>`); $('#cue').textContent = 'Tap a photo to add it or take it away.';
      tap('.pegs button', b => { const k = b.dataset.k; if (sel.includes(k)) sel = sel.filter(x => x !== k); else { sel.push(k); if (sel.length > n) sel.shift(); } $$('.pegs button').forEach(x => x.setAttribute('aria-pressed', sel.includes(x.dataset.k))); }); $('#ok').onclick = () => { while (sel.length < n) sel.push(keys.find(k => !sel.includes(k))); cb(sel); }; }; show();
  }

  /* ---------- Tracing. Once on screen to see the movement, then a real pencil. ---------- */
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const nameGlyphs = n => { const p = plain(n).split(/\s/)[0].replace(/[^A-Za-z]/g, ''); return [...(p[0] || '').toUpperCase() + p.slice(1).toLowerCase()].filter(c => WD.TRACE[c]); };
  function menu() {
    const nm = nameGlyphs(ctx.kid.name), S = 'abcdefghijklmnopqrstuvwxyz'.split(''), lv = ctx.kid.levels.marks;
    const grp = (t, items) => `<h2 style="font-size:20px;margin-top:6px">${t}</h2><div class="chips" style="margin:0">${items}</div>`, b = (g, l) => `<button class="chip" style="font-size:26px;min-width:56px;min-height:56px;justify-content:center;background:#fff" data-t="${g}">${l || g}</button>`;
    stage('c-bath', '', [grp('Lines and shapes', WD.SHAPES.map(x => b(x[0], { down: 'Down', across: 'Across', round: 'Round', cross: 'Cross', slope: 'Slope', square: 'Square', zigzag: 'Zigzag', kiss: 'Kiss', triangle: 'Triangle' }[x[0]])).join('').replace(/font-size:26px/g, 'font-size:17px')), nm.length ? grp('Name', `<button class="btn" id="nm">${esc(nm.join(''))}</button>`) : '', grp('Small letters', S.map(c => b(c)).join('')), grp('Capitals', S.map(c => b(c.toUpperCase())).join('')), grp('Numbers', '0123456789'.split('').map(c => b(c)).join(''))].join(''));
    say(lv < 3 ? 'Lines and shapes come first. Letters can wait.' : 'Start with the name.', 'A tip for you'); tap('[data-t]', x => run([x.dataset.t])); if ($('#nm')) $('#nm').onclick = () => run(nm);
  }
  function run(gs) { let i = 0; const next = () => { if (i < gs.length) one(gs[i++], next, gs); else paper(gs); }; next(); }
  function paper(gs) {
    stage('c-bath', 'Now you do it with a real pencil.', `<div class="big" style="padding:20px"><div><p class="word">Now on paper</p><p class="word2" style="margin-top:14px;max-width:24ch">A pencil teaches letters better than a screen does. One go here is plenty.</p></div></div>`, `<button class="btn alt" id="pr">Print a sheet</button><button class="btn" data-g="end">We’ve got paper</button>`);
    $('#pr').onclick = () => { const t = gs.length > 1 ? gs.join('') : ({ down: 'Down', across: 'Across', round: 'Round', cross: 'Cross', slope: 'Slope', square: 'Square', zigzag: 'Zigzag', kiss: 'Kiss', triangle: 'Triangle' }[gs[0]] || gs[0]); D.print(`Practice ${t}.pdf`, window.PRINT.tracePdf(gs, t)); };
  }
  function one(g, next) {
    const sh = WD.SHAPES.find(x => x[0] === g), ns = 'http://www.w3.org/2000/svg', st = WD.TRACE[g], tol = [22, 20, 18, 16, 14, 13][ctx.kid.levels.marks];
    stage('c-bath', sh ? sh[1] : st.length > 1 ? 'Start at the dot. Then the next dot.' : 'Start at the dot and follow the arrow.', `<div class="pad2"><svg viewBox="-10 -4 120 152" id="sv" aria-label="Trace ${esc(g)}"></svg></div>`, `<button class="btn alt" id="sh">Show me</button><button class="btn" id="nx">Skip</button>`);
    const sv = $('#sv'), mk = (n, a) => { const e = document.createElementNS(ns, n); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); sv.append(e); return e; };
    if (!sh) [50, 100].forEach(y => mk('line', { x1: -10, x2: 110, y1: y, y2: y, stroke: '#cfe3f7', 'stroke-width': 1 }));
    st.forEach(d => mk('path', { d, fill: 'none', stroke: '#dde6f1', 'stroke-width': 13, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    let s = 0, pts, at, ink, done, lastT = Date.now(); const path = d => { const p = document.createElementNS(ns, 'path'); p.setAttribute('d', d); return p; };
    const dot = mk('circle', { r: 6.5, fill: '#c0262d' }), arrow = mk('path', { d: 'M-6 -5L4 0L-6 5', fill: 'none', stroke: '#c0262d', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    const begin = () => { const p = path(st[s]), L = p.getTotalLength(); pts = []; for (let t = 0; t <= L; t += Math.max(2.5, L / 90)) { const q = p.getPointAtLength(t); pts.push([q.x, q.y]); } const e = p.getPointAtLength(L); pts.push([e.x, e.y]); at = 0; done = mk('polyline', { points: '', fill: 'none', stroke: '#16243f', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); mark(); };
    const mark = () => { const [x, y] = pts[Math.min(at, pts.length - 1)], n = pts[Math.min(at + 4, pts.length - 1)], a = Math.atan2(n[1] - y, n[0] - x) * 180 / Math.PI; dot.setAttribute('cx', x); dot.setAttribute('cy', y); arrow.setAttribute('transform', `translate(${x + 13 * Math.cos(a * Math.PI / 180)} ${y + 13 * Math.sin(a * Math.PI / 180)}) rotate(${a})`); arrow.style.display = pts.length < 6 ? 'none' : ''; sv.append(dot, arrow); };
    const pos = e => { const r = sv.getBoundingClientRect(), k = Math.min(r.width / 120, r.height / 152), ox = (r.width - 120 * k) / 2, oy = (r.height - 152 * k) / 2; return [(e.clientX - r.left - ox) / k - 10, (e.clientY - r.top - oy) / k - 4]; };
    let down = false; const move = e => { if (!down || !pts) return; const [x, y] = pos(e); let ad = false; for (let k = 0; k < 7 && at < pts.length && Math.hypot(pts[at][0] - x, pts[at][1] - y) < tol; k++) { at++; ad = true; } if (ad) { lastT = Date.now(); done.setAttribute('points', pts.slice(0, at).map(p => p.join(',')).join(' ') + (at === 1 ? ' ' + pts[0].map(v => v + .1).join(',') : '')); if (at >= pts.length) { s++; down = false; if (s < st.length) begin(); else { pts = null; dot.remove(); arrow.remove(); D.say(sh ? 'Well done.' : g); $('#nx').textContent = 'Next'; say('Say what it did: ' + (sh ? sh[1] : 'down, round, up.'), 'You did it. Now'); wait(1500, next); } } else mark(); } };
    sv.addEventListener('pointerdown', e => { down = true; try { sv.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } move(e); }); sv.addEventListener('pointermove', move); ['pointerup', 'pointercancel'].forEach(t => sv.addEventListener(t, () => { down = false; }));
    const demo = () => { const p = path(st[Math.min(s, st.length - 1)]), L = p.getTotalLength(), b = mk('circle', { r: 7, fill: '#176b45' }), t0 = performance.now(); const f = t => { const k = Math.min(1, (t - t0) / Math.max(900, L * 14)), q = p.getPointAtLength(L * k); b.setAttribute('cx', q.x); b.setAttribute('cy', q.y); if (k < 1 && b.isConnected) requestAnimationFrame(f); else wait(300, () => b.remove()); }; requestAnimationFrame(f); };
    $('#sh').onclick = demo; $('#nx').onclick = () => { const f = next; next = () => {}; f(); }; begin(); if (!sh) wait(300, () => D.say(g)); wait(700, demo);
    const iv = setInterval(() => { if (pts && Date.now() - lastT > 9000) { lastT = Date.now(); say('Put {her} finger on the red dot, and move it together.', 'If {she} {is} stuck'); demo(); } }, 1000); clean.push(() => clearInterval(iv)); const nx0 = next; next = () => { clearInterval(iv); nx0(); };
  }

  const LIST = [
    ['story', 'Finish the story', 'Stop before the last word', 'rabbit', 'c-meal', 'story'], ['find', 'Find it', 'Listen and look', 'dog', 'c-play', 'join'], ['join', 'Say it together', 'Two words, then more', 'apple', 'c-bath', 'join'], ['want', 'I want…', 'Choose and ask', 'banana', 'c-meal', 'needs'],
    ['turns', 'My turn, your turn', 'For two people', 'ball', 'c-out', 'peers'], ['first', 'First and then', 'What happens next', 'cup', 'c-out', 'solo'], ['job', 'My job', 'Three steps, all done', 'jug', 'c-meal', 'job'], ['mirror', 'Feelings mirror', 'Make the face', 'monkey', 'c-play', 'feel'],
    ['words', 'Photo words', 'English and your language', 'elephant', 'c-out', 'join'], ['count', 'Touch and count', 'One touch, one number', 'strawberry', 'c-meal', 'count'], ['rhyme', 'Sounds the same', 'Rhymes and first sounds', 'frog', 'c-play', 'sound'], ['sort', 'Sort it', 'What goes together', 'cow', 'c-out', 'sort'],
    ['pattern', 'What’s next?', 'Patterns', 'orangepepper', 'c-bath', 'sort'], ['trace', 'Trace it once', 'Then use a real pencil', 'pen', 'c-bath', 'marks']
  ];
  window.GAMES = { open, close, LIST, nameGlyphs, isOpen: () => !!ctx };
})();
