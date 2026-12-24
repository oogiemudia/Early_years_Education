/* Photo vocabulary, themes, rhymes, scenes, stories and letter shapes. */
(function () {
  'use strict';
  // id: [word, category, colour, doing word, first sound]
  const V = {
    dog: ['dog', 'animal', '', 'standing', 'd'], cat: ['cat', 'animal', '', 'looking', 'c'], cow: ['cow', 'animal', 'brown', 'standing', 'c'], horse: ['horse', 'animal', 'brown', 'standing', 'h'],
    pig: ['pig', 'animal', '', 'eating', 'p'], sheep: ['sheep', 'animal', '', 'eating', ''], lamb: ['lamb', 'animal', '', '', 'l'], goat: ['goat', 'animal', '', 'walking', 'g'], donkey: ['donkey', 'animal', 'brown', 'standing', 'd'],
    duck: ['duck', 'animal', '', 'standing', 'd'], hen: ['hen', 'animal', 'brown', 'standing', 'h'], owl: ['owl', 'animal', 'white', 'looking', ''], penguin: ['penguin', 'animal', '', 'standing', 'p'],
    peacock: ['peacock', 'animal', '', 'walking', 'p'], parrot: ['parrot', 'animal', 'green', '', 'p'], bird: ['bird', 'animal', 'white', 'flying', 'b'], flamingo: ['flamingo', 'animal', 'pink', 'sleeping', 'f'], ostrich: ['ostrich', 'animal', '', 'running', ''],
    rabbit: ['rabbit', 'animal', 'white', 'sitting', 'r'], mouse: ['mouse', 'animal', '', 'running', 'm'], squirrel: ['squirrel', 'animal', '', 'eating', 's'], fox: ['fox', 'animal', 'orange', 'sitting', 'f'], bear: ['bear', 'animal', 'brown', 'standing', 'b'],
    lion: ['lion', 'animal', '', 'standing', 'l'], tiger: ['tiger', 'animal', 'orange', 'sitting', 't'], elephant: ['elephant', 'animal', '', 'walking', ''], giraffe: ['giraffe', 'animal', '', 'walking', ''], zebra: ['zebra', 'animal', '', 'standing', 'z'],
    monkey: ['monkey', 'animal', 'black', 'sitting', 'm'], camel: ['camel', 'animal', 'brown', 'standing', 'c'], hippo: ['hippo', 'animal', '', 'standing', 'h'], kangaroo: ['kangaroo', 'animal', 'brown', 'standing', 'c'], dolphin: ['dolphin', 'animal', 'blue', 'jumping', 'd'],
    whale: ['whale', 'animal', 'black', 'swimming', 'w'], deer: ['deer', 'animal', 'brown', 'standing', 'd'], frog: ['frog', 'animal', 'green', 'sitting', 'f'], fish: ['fish', 'animal', 'blue', 'swimming', 'f'], slug: ['slug', 'animal', 'brown', 'crawling', 's'],
    grasshopper: ['grasshopper', 'animal', 'green', '', 'g'], pigsleep: ['pig', 'animal', '', 'lying down', 'p', 1], donkeyeat: ['donkey', 'animal', '', 'eating', 'd', 1], rabbitrun: ['rabbit', 'animal', 'white', 'running', 'r', 1],
    apple: ['apple', 'food', 'red', '', ''], greenapple: ['apple', 'food', 'green', '', '', 1], banana: ['banana', 'food', 'yellow', '', 'b'], orange: ['orange', 'food', 'orange', '', ''], strawberry: ['strawberry', 'food', 'red', '', 's'],
    cherry: ['cherries', 'food', 'red', '', ''], grapes: ['grapes', 'food', 'purple', '', 'g'], pear: ['pear', 'food', 'green', '', 'p'], lemon: ['lemon', 'food', 'yellow', '', 'l'], mango: ['mango', 'food', '', '', 'm'], pineapple: ['pineapple', 'food', '', '', 'p'],
    kiwi: ['kiwi', 'food', 'brown', '', 'c'], avocado: ['avocado', 'food', 'green', '', ''], papaya: ['pawpaw', 'food', 'yellow', '', 'p'], plum: ['plum', 'food', 'purple', '', 'p'], carrot: ['carrot', 'food', 'orange', '', 'c'], tomato: ['tomato', 'food', 'red', '', 't'], corn: ['corn', 'food', 'yellow', '', 'c'],
    broccoli: ['broccoli', 'food', 'green', '', 'b'], potato: ['potato', 'food', 'brown', '', 'p'], onion: ['onion', 'food', '', '', ''], mushroom: ['mushroom', 'food', 'brown', '', 'm'], pepper: ['pepper', 'food', 'yellow', '', 'p'], redpepper: ['pepper', 'food', 'red', '', 'p', 1], orangepepper: ['pepper', 'food', 'orange', '', 'p', 1],
    cabbage: ['cabbage', 'food', 'green', '', 'c'], cucumber: ['cucumber', 'food', 'green', '', 'c'], yam: ['sweet potato', 'food', 'purple', '', 's'], pumpkin: ['pumpkin', 'food', 'orange', '', 'p'], pie: ['pie', 'food', '', '', 'p'],
    ball: ['ball', 'home', '', '', 'b'], cup: ['cup', 'home', 'white', '', 'c'], water: ['water', 'home', '', '', 'w'], jug: ['jug', 'home', '', '', 'j'], teapot: ['teapot', 'home', 'black', '', 't'], kettle: ['kettle', 'home', '', '', 'c'], toyduck: ['toy duck', 'home', 'yellow', '', 't'],
    teddy: ['teddy', 'home', 'brown', 'sitting', 't'], scissors: ['scissors', 'home', '', '', 's'], pen: ['pen', 'home', 'red', '', 'p'], hammer: ['hammer', 'home', '', '', 'h'], brush: ['brush', 'home', '', '', 'b'], bin: ['bin', 'home', 'green', '', 'b'], toilet: ['toilet', 'home', 'white', '', 't'],
    key: ['key', 'home', '', '', 'c'], light: ['light', 'home', '', '', 'l'], plaster: ['plaster', 'home', '', '', 'p'], camera: ['camera', 'home', 'black', '', 'c'], peg: ['peg', 'home', '', '', 'p'], toolbox: ['toolbox', 'home', 'red', '', 't'], stethoscope: ['stethoscope', 'home', '', '', ''], candle: ['candle', 'home', '', '', 'c'],
    guitar: ['guitar', 'music', 'brown', '', 'g'], drum: ['drum', 'music', 'red', '', 'd'], trumpet: ['trumpet', 'music', 'yellow', '', 't'], violin: ['violin', 'music', 'brown', '', 'v'],
    car: ['car', 'transport', 'red', '', 'c'], bluecar: ['car', 'transport', 'blue', '', 'c', 1], bus: ['bus', 'transport', 'green', '', 'b'], lorry: ['lorry', 'transport', 'white', '', 'l'], fireengine: ['fire engine', 'transport', 'red', '', 'f'], plane: ['plane', 'transport', '', 'flying', 'p'], boat: ['boat', 'transport', 'orange', '', 'b'],
    trike: ['trike', 'transport', 'pink', '', 't'], balloon: ['balloon', 'transport', '', 'flying', 'b'], dumper: ['dumper truck', 'transport', '', '', 'd'], racingcar: ['racing car', 'transport', '', '', 'r'], wheel: ['wheel', 'transport', '', '', 'w'],
    tree: ['tree', 'outside', 'green', '', 't'], flower: ['daffodil', 'outside', 'yellow', '', 'd'], rose: ['rose', 'outside', 'red', '', 'r'], redflower: ['flower', 'outside', 'red', '', 'f'], purpleflower: ['flower', 'outside', 'purple', '', 'f', 1], leaf: ['leaf', 'outside', 'green', '', 'l'],
    pinecone: ['pine cone', 'outside', 'brown', '', 'p'], moon: ['moon', 'outside', 'white', '', 'm'], earth: ['Earth', 'outside', 'blue', '', ''], postbox: ['postbox', 'outside', 'red', '', 'p'], cone: ['cone', 'outside', 'orange', '', 'c'], spade: ['spade', 'outside', '', '', 's'],
    xmastree: ['Christmas tree', 'winter', 'green', '', ''], pudding: ['pudding', 'winter', 'brown', '', 'p'], wreath: ['wreath', 'winter', 'green', '', 'r']
  };
  const W = {};
  Object.keys(V).forEach(k => { const v = V[k]; W[k] = { id: k, word: v[0], cat: v[1], colour: v[2], doing: v[3], snd: v[4], alt: !!v[5] }; });

  const THEMES = {
    any: { name: 'A bit of everything', words: ['dog', 'apple', 'car', 'ball', 'duck', 'banana', 'bus', 'cup', 'cat', 'tree', 'teddy', 'fish'], keys: [] },
    farm: { name: 'Farm animals', words: ['cow', 'horse', 'pig', 'sheep', 'lamb', 'goat', 'donkey', 'duck', 'hen', 'dog', 'cat', 'mouse'], keys: ['farm', 'tractor', 'cow', 'sheep', 'horse', 'chicken', 'lamb'] },
    wild: { name: 'Wild animals', words: ['lion', 'tiger', 'elephant', 'giraffe', 'zebra', 'monkey', 'hippo', 'bear', 'kangaroo', 'camel', 'penguin', 'parrot'], keys: ['wild', 'zoo', 'jungle', 'safari', 'lion', 'elephant', 'animal', 'africa', 'dear zoo'] },
    birds: { name: 'Birds, ponds and gardens', words: ['bird', 'owl', 'duck', 'frog', 'fish', 'squirrel', 'slug', 'rabbit', 'fox', 'leaf', 'tree', 'flower'], keys: ['bird', 'pond', 'garden', 'minibeast', 'bug', 'insect', 'hedgehog', 'wood', 'forest'] },
    food: { name: 'Food and cooking', words: ['apple', 'banana', 'orange', 'strawberry', 'carrot', 'tomato', 'pear', 'mango', 'pineapple', 'corn', 'broccoli', 'potato', 'papaya', 'lemon'], keys: ['food', 'fruit', 'vegetable', 'cook', 'healthy', 'eat', 'harvest', 'snack', 'caterpillar', 'picnic'] },
    transport: { name: 'Transport and journeys', words: ['car', 'bus', 'lorry', 'fireengine', 'plane', 'boat', 'trike', 'balloon', 'dumper', 'racingcar', 'wheel', 'cone'], keys: ['transport', 'vehicle', 'car', 'bus', 'train', 'journey', 'travel', 'holiday', 'road', 'wheels'] },
    growing: { name: 'Growing and spring', words: ['flower', 'rose', 'tree', 'leaf', 'redflower', 'tomato', 'carrot', 'lamb', 'bird', 'spade', 'pumpkin'], keys: ['grow', 'plant', 'seed', 'spring', 'flower', 'beanstalk', 'easter', 'mother'] },
    home: { name: 'Home and family', words: ['cup', 'teapot', 'kettle', 'teddy', 'key', 'light', 'toyduck', 'ball', 'brush', 'jug', 'bin', 'toilet'], keys: ['home', 'house', 'family', 'families', 'myself', 'all about me', 'ourselves', 'baby', 'bear'] },
    helpers: { name: 'People who help us', words: ['fireengine', 'stethoscope', 'plaster', 'postbox', 'lorry', 'bin', 'toolbox', 'hammer', 'bus', 'camera'], keys: ['help us', 'doctor', 'nurse', 'fire', 'police', 'post', 'jobs', 'superhero'] },
    music: { name: 'Music and celebrations', words: ['drum', 'guitar', 'trumpet', 'violin', 'candle', 'balloon', 'pudding', 'pie', 'rose', 'elephant'], keys: ['music', 'celebrat', 'birthday', 'diwali', 'eid', 'festival', 'party', 'carnival', 'dance', 'light'] },
    winter: { name: 'Winter and Christmas', words: ['xmastree', 'candle', 'leaf', 'pudding', 'wreath', 'penguin', 'pinecone', 'moon', 'deer', 'owl', 'bird', 'pie'], keys: ['winter', 'christmas', 'snow', 'ice', 'cold', 'nativity', 'polar', 'autumn', 'hibernat'] }
  };
  const themeFor = text => { const t = (text || '').toLowerCase(); let best = null, score = 0; Object.keys(THEMES).forEach(k => { const s = THEMES[k].keys.filter(x => t.includes(x)).length; if (s > score) { score = s; best = k; } }); return best; };

  const RHYMES = [['frog', 'dog'], ['bear', 'pear'], ['goat', 'boat'], ['hen', 'pen'], ['jug', 'slug'], ['tree', 'key'], ['drum', 'plum']];
  // duck scenes: [place words, photo of other thing, layout]
  const SCENES = [
    { say: 'in the cup', other: 'cup', k: 'in' }, { say: 'on the drum', other: 'drum', k: 'on' }, { say: 'under the tree', other: 'tree', k: 'under' },
    { say: 'behind the teapot', other: 'teapot', k: 'behind' }, { say: 'next to the ball', other: 'ball', k: 'next' }, { say: 'in front of the bin', other: 'bin', k: 'front' }
  ];
  // Stories the child finishes. The last word is hidden until someone says it.
  const STORIES = [
    { id: 'pie', name: 'Rabbit’s pie', about: 'please, thank you, more, happy, sad', lvl: 2, pages: [
      ['rabbit', 'Rabbit made a great big…', 'pie', 'pie'], ['mouse', 'Mouse came to the door. “Can I have some,…”', 'please?', 0], ['pie', 'Rabbit gave Mouse a piece. Mouse said,…', 'thank you', 0],
      ['fox', 'Then came Fox. Fox had no pie. Fox was very…', 'sad', 0], ['fox', '“Here you are,” said Rabbit. Now Fox was very…', 'happy', 0], ['rabbit', 'Yum, yum. Everybody wanted some…', 'more!', 0]] },
    { id: 'who', name: 'Who is that?', about: 'animal names and noises', lvl: 1, pages: [
      ['tree', 'Something went quack, quack. It was a…', 'duck', 'duck'], ['tree', 'Something went moo, moo. It was a…', 'cow', 'cow'], ['tree', 'Something went woof, woof. It was a…', 'dog', 'dog'],
      ['tree', 'Something went baa, baa. It was a…', 'sheep', 'sheep'], ['tree', 'Something went ROAR! Oh no, it was a…', 'lion', 'lion'], ['tree', 'Something went squeak. Phew! It was only a…', 'mouse', 'mouse']] },
    { id: 'shop', name: 'Teddy goes shopping', about: 'colours and food', lvl: 1, pages: [
      ['teddy', 'Teddy had a bag. “I want something yellow.” In went a…', 'banana', 'banana'], ['teddy', '“I want something red and round.” In went an…', 'apple', 'apple'], ['teddy', '“I want something orange and crunchy.” In went a…', 'carrot', 'carrot'],
      ['teddy', '“I want something with a spiky top.” In went a…', 'pineapple', 'pineapple'], ['teddy', 'The bag was so heavy! “Somebody,” said Teddy, “please…”', 'help!', 0], ['bus', 'So Teddy went home on the big green…', 'bus', 0]] },
    { id: 'penguin', name: 'Penguin’s first day', about: 'being shy, sharing, saying goodbye', lvl: 3, pages: [
      ['penguin', 'It was Penguin’s first day. Penguin stood by the door and held Mummy’s…', 'hand', 0], ['duck', 'Duck was there. Duck had two cups. “One for me, and one for…”', 'you', 'cup'], ['penguin', 'They rolled a ball. “My turn,” said Duck. “Now it’s…”', 'your turn', 'ball'],
      ['fox', 'Fox took the ball! Penguin put up one wing and said,…', 'stop!', 0], ['fox', 'Fox gave it back. “Sorry,” said Fox. “Can I play…”', 'too?', 'ball'], ['penguin', 'When Mummy came, Penguin waved to everyone and said,…', 'bye-bye', 0]] },
    { id: 'ball', name: 'Dog’s lost ball', about: 'where things are', lvl: 3, pages: [
      ['dog', 'Dog was sad. Dog had lost his…', 'ball', 'ball'], ['bin', 'Was it in the smelly green…', 'bin?', 0], ['tree', 'No! Was it high up in the…', 'tree?', 0],
      ['bus', 'No! Was it on the big green…', 'bus?', 0], ['mouse', '“Look!” said Mouse. “It’s behind…”', 'you!', 0], ['dog', 'And there it was. Dog was not sad any more. Dog was…', 'happy', 'ball']] },
    { id: 'sleep', name: 'Goodnight, Bear', about: 'a slow, quiet one', lvl: 2, pages: [
      ['bear', 'Bear was very, very tired. Bear wanted to go to…', 'sleep', 0], ['drum', 'Boom, boom, boom! “Too loud!” said Bear. “No more…”', 'drum', 0], ['owl', 'Twit-twoo! “Shh,” said Bear. “Quiet, please,…”', 'Owl', 0],
      ['moon', 'Up in the sky came the big round…', 'moon', 0], ['teddy', 'Bear had a drink, and a cuddle with…', 'Teddy', 0], ['bear', 'Everyone was quiet. Goodnight, Moon. Goodnight, Owl. Goodnight,…', 'Bear', 0]] }
  ];

  // Letter shapes on a 100 x 145 grid. Baseline 100, small-letter top 50, tall top 10, tail 135.
  const T = {
    a: ['M68 58C58 46 28 46 28 75C28 104 58 104 68 88L68 50L68 100'], b: ['M30 10L30 100L30 68C40 46 72 46 72 75C72 104 40 104 30 86'], c: ['M70 60C58 44 28 46 28 75C28 104 58 106 70 90'], d: ['M70 58C58 46 28 46 28 75C28 104 58 104 70 88L70 10L70 100'],
    e: ['M30 75L70 75C70 43 28 42 28 75C28 106 60 106 70 90'], f: ['M66 18C56 6 42 12 42 28L42 100', 'M26 50L60 50'], g: ['M68 58C58 46 28 46 28 75C28 104 58 104 68 88L68 50L68 118C68 138 40 140 30 126'], h: ['M30 10L30 100L30 68C40 46 70 46 70 70L70 100'],
    i: ['M50 50L50 100', 'M50 28L50 31'], j: ['M56 50L56 118C56 136 40 138 32 130', 'M56 28L56 31'], k: ['M32 10L32 100', 'M66 50L34 76L68 100'], l: ['M50 10L50 100'], m: ['M18 50L18 100L18 66C24 46 50 46 50 66L50 100L50 66C56 46 82 46 82 66L82 100'],
    n: ['M30 50L30 100L30 68C40 46 70 46 70 70L70 100'], o: ['M52 50C18 48 18 102 50 101C84 102 84 48 52 50'], p: ['M30 50L30 135L30 68C40 46 72 46 72 75C72 104 40 104 30 86'], q: ['M70 58C58 46 28 46 28 75C28 104 58 104 70 88L70 50L70 135'], r: ['M36 50L36 100L36 70C42 50 56 46 68 54'],
    s: ['M68 58C58 44 32 46 32 62C32 78 68 72 68 88C68 104 40 104 30 92'], t: ['M46 22L46 86C46 100 56 103 66 96', 'M28 50L64 50'], u: ['M30 50L30 80C30 106 62 104 70 84L70 50L70 100'], v: ['M28 50L50 100L72 50'], w: ['M16 50L33 100L50 56L67 100L84 50'],
    x: ['M30 50L70 100', 'M70 50L30 100'], y: ['M30 50L51 97', 'M72 50L38 135'], z: ['M30 50L70 50L30 100L70 100'],
    A: ['M50 10L20 100', 'M50 10L80 100', 'M31 68L69 68'], B: ['M28 10L28 100', 'M28 10C78 8 78 52 28 52C86 52 86 100 28 100'], C: ['M76 26C60 4 22 10 22 55C22 100 60 106 76 84'], D: ['M28 10L28 100', 'M28 10C90 10 90 100 28 100'], E: ['M30 10L30 100', 'M30 10L74 10', 'M30 54L66 54', 'M30 100L74 100'],
    F: ['M30 10L30 100', 'M30 10L74 10', 'M30 54L66 54'], G: ['M76 26C60 4 22 10 22 55C22 104 76 106 76 62L56 62'], H: ['M26 10L26 100', 'M74 10L74 100', 'M26 54L74 54'], I: ['M50 10L50 100'], J: ['M62 10L62 76C62 104 30 106 26 82'], K: ['M28 10L28 100', 'M72 10L30 58L74 100'], L: ['M32 10L32 100L74 100'],
    M: ['M20 10L20 100', 'M20 10L50 66L80 10L80 100'], N: ['M26 10L26 100', 'M26 10L74 100L74 10'], O: ['M52 10C10 8 10 101 50 100C92 101 92 8 52 10'], P: ['M30 10L30 100', 'M30 10C82 8 82 58 30 58'], Q: ['M52 10C10 8 10 101 50 100C92 101 92 8 52 10', 'M60 78L82 104'], R: ['M30 10L30 100', 'M30 10C82 8 82 56 30 56L76 100'],
    S: ['M72 24C60 2 26 8 28 32C30 56 74 50 74 76C74 104 36 106 24 86'], T: ['M50 10L50 100', 'M20 10L80 10'], U: ['M26 10L26 68C26 110 74 110 74 68L74 10'], V: ['M22 10L50 100L78 10'], W: ['M12 10L30 100L50 34L70 100L88 10'], X: ['M24 10L76 100', 'M76 10L24 100'], Y: ['M24 10L50 54L50 100', 'M76 10L50 54'], Z: ['M26 10L74 10L26 100L74 100'],
    0: ['M52 10C18 8 18 101 50 100C84 101 84 8 52 10'], 1: ['M36 26L50 10L50 100'], 2: ['M28 30C34 2 76 6 72 36C70 56 30 84 28 100L74 100'], 3: ['M30 20C46 0 78 14 68 38C64 50 50 52 46 52C60 52 78 60 74 80C70 106 34 106 26 86'], 4: ['M56 10L24 70L80 70', 'M62 44L62 100'], 5: ['M34 10L32 50C54 36 80 52 74 78C70 104 34 106 26 88', 'M34 10L72 10'],
    6: ['M66 12C40 18 26 50 28 76C30 108 74 106 74 74C74 48 36 46 28 72'], 7: ['M26 10L74 10L42 100'], 8: ['M66 24C56 0 24 10 32 34C38 52 72 54 72 78C72 108 28 108 28 78C28 54 62 52 68 34C69 30 68 27 66 24'], 9: ['M70 36C66 4 28 6 30 36C32 62 66 60 70 36C70 60 66 84 56 100'],
    down: ['M50 15L50 125'], across: ['M10 70L90 70'], round: ['M52 30C-2 28 -2 112 50 111C104 112 104 28 52 30'], cross: ['M50 20L50 120', 'M8 70L92 70'], slope: ['M84 22L16 118'], square: ['M18 35L18 105L82 105L82 35L18 35'], zigzag: ['M6 40L28 100L50 40L72 100L94 40'], kiss: ['M18 25L82 115', 'M82 25L18 115'], triangle: ['M50 28L14 108L86 108L50 28'],
    'ẹ': null, 'ọ': null, 'ṣ': null
  };
  const SHAPES = [['down', 'Down… and stop.'], ['across', 'Across… and stop.'], ['round', 'Round and round and stop.'], ['cross', 'Down… then across.'], ['slope', 'Slide down.'], ['square', 'Down, across, up, back.'], ['zigzag', 'Down, up, down, up.'], ['kiss', 'One way… then the other.'], ['triangle', 'Down, across, up.']];

  /* The full sentence, with the last word in its place inside any speech marks */
  const lineOf = g => { const q = g[1].endsWith('”'), a = g[1].replace('…', '').trim(), end = /[.!?]$/.test(g[2]) ? g[2] : g[2] + '.'; return q ? `${g[1].slice(0, -1).replace('…', '').trim()} ${end}”` : `${a} ${end}`; };
  window.WORDS = { lineOf, W, THEMES, themeFor, RHYMES, SCENES, STORIES, TRACE: T, SHAPES };
})();
