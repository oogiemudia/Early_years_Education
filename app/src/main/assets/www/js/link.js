/* How the tabs talk to each other. One record sits behind all of them:
   what you did (kid.log, kid.did), what nursery is working on (kid.goals), what you own (state.kit) and what's planned (kid.plan). */
(function () {
  'use strict';
  const C = window.CONTENT, K = window.KIT;
  /* Words in a nursery target that point to one of the twelve skills. Your own choice always wins. */
  const HINT = {
    needs: ['ask for', 'asking', 'request', 'need', 'want', 'choice', 'choose', 'help', 'makaton', ' sign', 'communicat', 'gesture', ' point', 'please', ' more'],
    speak: ['stop', 'say no', 'speak up', 'stand up', 'tell an adult', 'tell a grown', 'assert', 'own voice', 'speaking to'],
    peers: [' turn', 'share', 'sharing', 'peer', 'other child', 'children', 'friend', 'join in', 'group', 'play with', 'alongside', 'social'],
    solo: ['independ', 'separat', 'on her own', 'on his own', 'on their own', 'alone', 'settle', 'confiden', 'self-care', 'self care', ' dress', 'toilet', 'without an adult', 'without adult', 'away from', 'key adult', 'familiar adult'],
    job: ['job', 'responsib', 'tidy', 'routine', 'esteem', 'proud', 'helper', 'instruction'],
    feel: ['feel', 'emotion', 'regulat', 'calm', 'upset', 'angry', ' cross', 'happy', ' sad', ' cope'],
    join: ['two word', 'two-word', 'three word', 'three-word', 'words together', 'sentence', 'phrase', 'vocabular', 'language', 'express', 'talk', 'new words'],
    story: ['story', 'stories', 'book', 'listen', 'attention', 'concentrat', 'carpet time'],
    sound: ['rhyme', 'phonic', 'sounds', 'syllable', 'speech sound'],
    marks: [' mark', 'write', 'writing', 'pencil', ' draw', 'letter', 'fine motor', 'scissor', 'grip'],
    count: [' count', 'number', 'quantit', 'maths', 'how many'],
    sort: [' sort', 'shape', 'pattern', 'match', 'colour', 'compare', 'size']
  };
  const ids = C.SK.map(s => s.id);
  function guess(text) {
    const t = ' ' + String(text || '').toLowerCase() + ' ', sc = ids.map(id => [HINT[id].filter(w => t.includes(w)).length, id]).filter(x => x[0]).sort((a, b) => b[0] - a[0]);
    return sc.slice(0, 2).map(x => x[1]);
  }
  const goalSkills = (kid, g) => { const o = (kid.goalSk || {})[g]; return Array.isArray(o) ? o : guess(g); };
  const goalsFor = (kid, id) => (kid.goals || []).filter(g => goalSkills(kid, g).includes(id));
  const aimed = (kid, id) => goalsFor(kid, id).length > 0;

  /* Together time that isn't a planned activity: a game, word cards, a skill box, talk and pause. One entry a day for each. */
  const DID = { game: 'Games', cards: 'Word cards', box: 'Skill boxes', talk: 'Talk and pause' };
  function did(kid, d, k, id, skill, area) {
    const l = kid.did = kid.did || [], x = l.find(y => y.d === d && y.k === k && y.id === id); if (x) { x.n = (x.n || 1) + 1; return x; }
    const n = { d, k, id, skill: skill || '', area: area || '', n: 1 }; l.push(n); if (l.length > 600) l.splice(0, l.length - 600); return n;
  }

  /* What you own. Before you've ticked anything, the app doesn't know, so it stays quiet. */
  const known = state => Object.keys(state.kit || {}).some(i => state.kit[i] === 1);
  const missing = (state, id) => K.need(id).must.filter(r => (state.kit || {})[r.x.id] !== 1);
  const ready = (state, id) => !missing(state, id).length;
  const readyCount = state => Object.keys(K.NEED).filter(id => ready(state, id)).length;

  /* A nursery theme, and the things in the room that go with it */
  const THEME = { farm: 'farm facts photo dress', wild: 'farm facts photo torch', birds: 'bird magn facts bath', food: 'food pans tea menu', transport: 'cars train boxes ride', growing: 'seed pots plant can', home: 'tea dollk album teddy', helpers: 'doc folk dress cars', music: 'shake drum scarf songs', winter: 'glitter glue torch dress' };
  const themeKit = t => (THEME[t] || '').split(' ').filter(Boolean).map(i => K.byId[i]).filter(Boolean);

  window.LINK = { guess, goalSkills, goalsFor, aimed, DID, did, known, missing, ready, readyCount, themeKit, THEME };
})();
