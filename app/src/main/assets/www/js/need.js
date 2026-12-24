/* What each activity needs, item by item, from the learning room list in kit.js.
   Each row: [ things from the list you must have, things already around the house, things from the list to show it with ]
   Inside a row: itemId=how much, or what it's for here | next item. Tokens such as {N} and {she} work as they do in content.js. */
(function () {
  'use strict';
  const K = window.KIT;
  const ROWS = {
    /* Asking for things */
    'needs-1a': ['', 'Two foods {N} likes, such as a banana and an apple', 'choice=Photo cards of the same two foods, to point at|cut=A small plate for each food, so both are easy to see'],
    'needs-1b': ['bubbles=One pot, with the lid shut', '', 'rug=So you can sit face to face|songs=Try the same stop part-way through a song'],
    'needs-2a': ['', 'Any food that comes in small bits, and a small bowl', 'stiff=Put the food in one of these when {N} leads|signs=The card for “more”, if nursery signs too'],
    'needs-2b': ['stiff=One box with a lid {she} can’t open yet', 'A favourite toy that fits inside', 'signs=The card for “help”'],
    'needs-3a': ['', 'Whatever {N} is eating, or playing with in the bath', 'bath=A duck, a boat and a cup to name|farm=“Cow” becomes “big cow”'],
    'needs-3b': ['food=Five packets or tins, in a line|bagsh=The bag, and the purse to pay with', 'A low table or the floor for a counter', 'till=For paying|menu=Photos to point at when words are hard'],
    'needs-4a': ['', 'Someone {N} knows, such as Grandma, and the thing {she} want{s}', 'choice=Photos of things to ask for'],
    'needs-4b': ['crayon=One pot only, so there’s a reason to ask|paper=One sheet each', 'One other child, or you', 'roll=One long sheet to share, for when {N} leads'],
    'needs-5a': ['', 'A real choice, such as two things for tea', 'food=The two real packets, side by side|choice=Photos of both choices'],
    'needs-5b': ['first=Put a picture of each thing on it, in order', 'Two things to do', 'timer=To show when the first one ends'],
    /* Speaking up */
    'speak-1a': ['', 'Space to move', 'drum=Banging means go. Silence means stop|hoop=A hoop each to freeze in'],
    'speak-1b': ['', 'Just the two of you', 'teddy=So {N} can tickle teddy, and hear “Stop, please”|rug=A soft place to roll about'],
    'speak-2a': ['crayon=One each, with the spares out of sight|paper=One sheet each', '', 'puppets=Let a puppet be the cheeky one'],
    'speak-2b': ['wash=A small pile, with something of everyone’s in it', 'Clean socks and tops', 'album=A photo of each person to lay their sock on'],
    'speak-3a': ['teddy=Teddy is the one who grabs', 'A toy {N} is playing with', 'puppets=Instead of teddy, if {N} likes them more'],
    'speak-3b': ['', 'A window, a garden or a park', 'magn=A good reason to call “Come and see!”|torch=Something new to spot, once it’s dark'],
    'speak-4a': ['puppets=Two friends who fall out', '', 'ball=The thing they both want'],
    'speak-4b': ['ball=One ball only', 'One other child, or an older brother or sister', 'timer=Turn it over, so everyone can see when a turn ends'],
    'speak-5a': ['ride=One only, so there’s something to sort out', 'Two children', 'timer=The three-minute one, for each turn|teddy=For a pretend squabble {N} can judge'],
    'speak-5b': ['feelb=One where somebody is upset', '', 'puppets=To act out each idea'],
    /* Playing with others */
    'peers-1a': ['duplo=Both sets, with the same pieces in each', 'One other child, or you', 'rug=One rug, two piles, a little space between'],
    'peers-1b': ['ball=One soft one', 'Someone to roll to', 'cars=Something else to roll, when {N} chooses'],
    'peers-2a': ['cups=One stack between you', 'Someone to take turns with', 'unit=For a taller tower and a louder crash'],
    'peers-2b': ['', 'A snack, all in one bowl', 'serve=Easier than a bowl to pass round the whole table'],
    'peers-3a': ['post=One box, with the lid taped down', 'Ten jar lids or old cards, shared out equally', 'env=Old envelopes post well too'],
    'peers-3b': ['roll=One sheet, as long as the table|crayon=One pot to share|tape=A bit on each corner', 'One friend', 'pin=To hang it up with both names on'],
    'peers-4a': ['tea=A cup and plate for each person|serve=The waiter’s tray|menu=One card with three photos', 'One or two children', 'till=For paying the bill|apron=For the cook'],
    'peers-4b': ['bubbles=One pot only, so they have to take turns', 'Two or three children', 'hoop=A hoop each to stand in while they wait'],
    'peers-5a': ['', 'A park, soft play or a visitor', 'ball=One toy that needs two people|puppets=Practise asking at home first'],
    'peers-5b': ['boxes=Two or three|denkit=The blankets and pegs', 'One or two children', 'tape=To join the boxes|pens=For doors, windows and buttons'],
    /* Doing it without you */
    'solo-1a': ['jig=One {she} can already finish', '', 'timer=The one-minute one, so {she} can see how long|table=Somewhere to work that’s the right height'],
    'solo-1b': ['clean=A flannel each, where {she} can reach it', '', 'hand=To check for missed bits|doll=Wash the doll first|step=To reach the sink'],
    'solo-2a': ['timer=The three-minute one. Be back before it runs out', 'Something {N} can do alone', 'jig=One {she} know{s} well|first=“First jigsaw, then I’m back”'],
    'solo-2b': ['table=Low enough to see and choose from|jig=One|farm=Four or five, in a basket', 'Something else {she} like{s}, if you want a third', 'dough=A ball of dough, ready to go|shelf=Where each thing goes back to'],
    'solo-3a': ['', 'Another adult {N} knows, and a game {she} love{s}', 'timer=The five-minute one, so {N} can see when you’ll be back|first=“First Aunty, then me”'],
    'solo-3b': ['easy=One top that slips on without a fight', '', 'doll=Dress the doll first|mirror=So {she} can see which way round it is'],
    'solo-4a': ['card=To take a book home', 'A library, playgroup or soft play', 'pack=For carrying the book home'],
    'solo-4b': ['', 'A café, bakery or ice-cream van, and coins or your card', 'menu=Practise ordering at home first|tea=For playing cafés the day before'],
    'solo-5a': ['pack=The real one {she} will take', 'What goes in it: coat, cup, spare clothes', 'chart=Photos of what goes in|hooks=Where the bag hangs, ready for morning'],
    'solo-5b': ['jig=One with a few more pieces than usual', '', 'bolts=Stiff to turn, so there’s something to work out|stiff=A lid that takes three tries'],
    /* Having a job */
    'job-1a': ['', 'Spoons, in a drawer {she} can reach', 'cut=Small real ones that fit {her} hand|step=To reach the drawer or the table'],
    'job-1b': ['step=To reach the switch', 'A light switch', 'torch=For the walk to bed once the lights are off'],
    'job-2a': ['tea=One cup each', 'A snack, soap and water', 'serve=To carry it all in one go|jug=So {she} can pour the drinks'],
    'job-2b': ['wash=The basket, next to the machine', 'Real dirty washing', 'chart=A photo of each of the three steps'],
    'job-3a': ['tea=One plate for each person', 'At least two people', 'serve=The napkins, to give out next|cut=The spoons and forks, after that'],
    'job-3b': ['env=Real post, or drawings in envelopes|bagsh=The post bag', '', 'pens=For drawing the letters first|dress=A hat for the postie'],
    'job-4a': ['', 'The table, with two things left out', 'serve=Napkins are easy to “forget”|cut=Leave out {her} own fork'],
    'job-4b': ['plant=One that’s {hers} to look after|jug=Small enough to lift when it’s full', 'Water', 'meas=Measure it once a week|can=For plants outside'],
    'job-5a': ['', 'A job {N} knows very well, and what it uses', 'teddy=Someone for {N} to teach|chart=Photos of the steps, to put in order'],
    'job-5b': ['labels=So everyone can see where things live', 'A messy room, and everyone at home', 'tidy=One basket for each kind of toy|sweep=A proper job for someone|timer=The five-minute one'],
    /* Feelings */
    'feel-1a': ['hand=One each', '', 'faces=Real faces to copy|mirror=So you can both see at once'],
    'feel-1b': ['', 'One clear feeling, when it happens', 'faces=Hold up the one that matches|hand=So {N} can see {her} own face'],
    'feel-2a': ['teddy=Teddy has the problem', '', 'cups=A tower for teddy to knock over|dollk=A bed for when teddy is tired'],
    'feel-2b': ['', 'Space to stamp', 'drum=Bang it out, then tap it softly|bubbles=Blow slowly, the way you calm down'],
    'feel-3a': ['', 'A quiet minute, lying down', 'lamp=Low light makes talking easier|album=A photo of a happy day, to start you off'],
    'feel-3b': ['feelb=One where something goes wrong', '', 'faces=Find the card that matches|hand=Make the same face yourselves'],
    'feel-4a': ['soft=The same blanket and toy every time|bean=Big enough for both of you', 'A quiet corner', 'den=Something over the top|box=Things to squeeze and stroke|glitter=Shake it, then breathe until it settles'],
    'feel-4b': ['teddy=Teddy has a bump', 'A plaster', 'doc=For treating every toy in the room|feelb=One about being kind'],
    'feel-5a': ['paper=One sheet, folded in three|crayon=Or any pens', 'A spot on the fridge at {her} height', 'box=Where the plan sends {him} next|timer=A minute of slow breathing'],
    'feel-5b': ['', 'Something new coming up', 'faces=Two cards, one for each hand|feelb=One about starting something new'],
    /* Joining words */
    'join-1a': ['', 'Whatever is in front of you', 'duplo=“Red brick. Blue brick”|cars=“Red car. Green car”'],
    'join-1b': ['three=Just the biggest and the smallest', '', 'bath=A big duck and a little one|farm=A cow and a calf'],
    'join-2a': ['', 'A window, a walk, or the photos in this app', 'pics=Animals and people to act out|farm=Make each one run, eat and sleep'],
    'join-2b': ['', 'Bath time or a meal, as it happens', 'pour=“Filling. Pouring. Empty!”|doll=Wash the doll, and say what you’re doing'],
    'join-3a': ['farm=One duck, or any animal|cups=One big cup for hiding in, on and under', '', 'boxes=One big enough for {N} to go in and under'],
    'join-3b': ['teddy=The one who hides', '', 'torch=For looking in dark corners'],
    'join-4a': ['', 'Three things that happened today', 'first=Three photos from today, in order|album=For telling an older story'],
    'join-4b': ['', 'A phone, and someone who’s happy to listen', 'phones=Practise the call first|album=A photo of who you’re ringing'],
    'join-5a': ['', 'One silly question', 'folk=Act the idea out|paper=Draw the best one'],
    'join-5b': ['', 'One thing you know about tomorrow', 'first=Put tomorrow in order|sky=Tomorrow’s weather'],
    /* Stories */
    'story-1a': ['photo=Any one {she} already love{s}', '', 'ledge=Covers facing out, so {she} can choose|lamp=Bright enough to read by, dim enough for bed'],
    'story-1b': ['photo=One with a busy page', '', 'facts=Real animals and machines|farm=Match the toy cow to the picture'],
    'story-2a': ['repeat=One you’ve read at least five times', '', 'bags=Something to hold while {she} wait{s} for the word'],
    'story-2b': ['', 'A song {N} knows', 'songs=One object for each song, so {she} can choose|rhyme=For words you’ve forgotten|shake=To keep the beat'],
    'story-3a': ['repeat=One {N} doesn’t know well yet', '', 'card=New books every visit, for nothing'],
    'story-3b': ['dress=One hat or scarf each', 'A story you both know', 'boxes=The house, the boat or the cave|puppets=If {N} would rather not act'],
    'story-4a': ['repeat=One {she} know{s} by heart', '', 'bags=The things from the story, to tell it with|buttons=Record it and play it back'],
    'story-4b': ['bag=To pull things out of', 'Any three things from around the house', 'farm=An animal always helps a story along'],
    'story-5a': ['repeat=One you’ve just finished', '', 'folk=Act out the new ending|blank=Write the new ending down'],
    'story-5b': ['blank=One small book|crayon=Or felt pens', 'Photos to stick in, if you like', 'glue=For the photos|pens=For thinner lines'],
    /* Hearing sounds */
    'sound-1a': ['', 'A minute of quiet', 'sbox=One sound at a time, eyes closed|buttons=Record a noise and guess it later'],
    'sound-1b': ['pans=One pan and one spoon', '', 'drum=For a much bigger difference|shake=For the quiet part'],
    'sound-2a': ['', 'The names of everyone at the table', 'stick=Tap the beats once clapping is easy|drum=One bang for each beat'],
    'sound-2b': ['', 'One word {N} knows', 'rhyme=Leave out the last word|puppets=One who gets rhymes wrong'],
    'sound-3a': ['', 'Pairs of words, or the rhyme game in this app', 'puppets=One nods for a rhyme, one shakes its head|rhyme=Look for pairs that rhyme'],
    'sound-3b': ['', 'Two words that rhyme, and one that doesn’t', 'pics=Three cards face up, one that doesn’t belong|farm=An animal to hold up for each word'],
    'sound-4a': ['', 'Things {N} can see', 'basket=Put five things in it, so there’s less to choose from'],
    'sound-4b': ['bag=For collecting in', 'Things around the house', 'lett=The letter, if {she} ask{s} for it|basket=To leave out all day'],
    'sound-5a': ['', 'A cup, a hat, a sock and a pen', 'bag=Pull one out and say it like a robot|boxes=For being the robot'],
    'sound-5b': ['', 'Words that end in g, p, t or n', 'lett=The letter at the end, to hold|wbs=Write just the last letter'],
    /* Making marks */
    'marks-1a': ['crayon=Two fat ones|roll=One long piece|tape=A bit on each corner', '', 'easel=Standing up uses the whole arm'],
    'marks-1b': ['water=The brush, and a little water in the bucket', 'A dry wall, a fence or the side of the bath', 'chalk=Draw a line, then paint it away|brush=For fatter and thinner lines'],
    'marks-2a': ['paper=One A3 sheet|crayon=Three or four colours|cars=One', '', 'roll=For a whole town|tape=For roads on the floor'],
    'marks-2b': ['tray=One|rice=A thin layer, shaken flat', '', 'rough=Feel the shape first, then draw it|brush=The handle end, for thinner marks'],
    'marks-3a': ['', 'A card with {N}’s name on it, and signs, packets and number plates', 'lett=The first letter, to hold up and match|food=For hunting at home'],
    'marks-3b': ['note=One big label', 'A box, a cup or a door, and a pen', 'pens=For going over the letters|pencil=For {her} own try underneath'],
    'marks-4a': ['crayon=One, for the corner', 'A picture {she} {has} just finished', 'pin=Where signed pictures go|pencil=For a smaller name'],
    'marks-4b': ['', 'A back to draw on', 'lett=Feel the letter first|rough=Trace it with a finger first'],
    'marks-5a': ['paper=One long strip|pencil=One each', 'The kitchen cupboard', 'bagsh=For taking the list to the shop'],
    'marks-5b': ['note=Three to start with|pencil=One', 'Three things with short names', 'lett=Build the word before you write it'],
    /* Counting */
    'count-1a': ['', 'Some stairs', 'stone=The same game indoors|line=Touch each number at the bottom'],
    'count-1b': ['tea=A cup or plate for each person', '', 'cut=Do the spoons next|teddy=One more guest to count'],
    'count-2a': ['count=Five', '', 'tins=One in each hole, so nothing is counted twice'],
    'count-2b': ['bath=Five toys, and the tub to float', 'You, right beside the bath the whole time', 'cups=More things to load in'],
    'count-3a': ['duplo=About ten, in a pile', '', 'basket=For bringing them back|dice=Roll it to choose the number'],
    'count-3b': ['farm=Three|cloths=One', '', 'dice=How many dots, without counting?'],
    'count-4a': ['', 'Crackers, or bits of fruit', 'tins=Line them up, one in each hole|scale=See which side goes down'],
    'count-4b': ['', 'Doors, buses and price labels', 'line=Find the number at home first|num=Hold the number’s shape'],
    'count-5a': ['boxes=One, for the bus|teddy=The first passenger', 'Six or seven more toys', 'folk=Passengers of every age|dress=A hat for the driver'],
    'count-5b': ['count=Five', 'Your hand to hide them in', 'cloths=For hiding more|cups=Hide some under a cup'],
    /* Sorting and patterns */
    'sort-1a': ['wash=Three pairs of clean socks', '', 'pairs=Matching photo cards, for next time'],
    'sort-1b': ['bag=For collecting in', '', 'tray=For laying them all out|duplo=A few in every colour'],
    'sort-2a': ['farm=Four or five|food=Four or five packets', 'String, for two circles', 'hoop=Two hoops make better circles'],
    'sort-2b': ['three=Three of the same thing, in three sizes', '', 'cups=To nest and stack|soft=A bed for the littlest one'],
    'sort-3a': ['', 'Four spoons and four forks', 'cut=Small ones of {her} own|bead=The same pattern on a lace'],
    'sort-3b': ['', 'Space to stand', 'stick=Tap, tap, click|hoop=Jump in, jump out'],
    'sort-4a': ['', 'A walk', 'patt=Take one with you to compare|cam=Photograph each one you find'],
    'sort-4b': ['treas=One', 'Places to hide it', 'boxes=Good for in, behind and under|torch=For hiding it somewhere dark'],
    'sort-5a': ['count=A mixed handful', '', 'loose=Lids, corks and reels, for harder rules|tins=A place for each group'],
    'sort-5b': ['duplo=Three colours', '', 'nature=Leaf, stone, cone|bead=The same pattern on a lace'],
    /* The world, making and moving */
    'uw-1': ['', 'A window, and a door to put one hand out of', 'sky=Put up today’s picture|wet=Go out in it anyway'],
    'uw-2': ['seed=The cress', 'Kitchen paper, a saucer and water', 'jug=For a few drops a day|pots=For beans or sunflowers next'],
    'uw-3': ['', 'Five family photos on your phone', 'album=The same photos on paper, so no screen|globe=Where each person lives'],
    'uw-4': ['nature=A small handful each', '', 'magn=For a closer look|scale=Which is heavier?'],
    'ead-1': ['pans=One pan and one spoon each|shake=One sealed shaker', '', 'bells=More sounds to choose from|drum=For whoever keeps the beat'],
    'ead-2': ['play=Three songs you love', 'A bit of clear floor', 'scarf=One each|spk=So the phone can stay out of sight'],
    'ead-3': ['boxes=One, as big as you can find', '', 'pens=For windows and dials|tape=For a sail or a steering wheel'],
    'ead-4': ['coll=A handful of clean packaging|glue=One stick each', '', 'paper=Something to stick it all on|sciss=For snipping'],
    'pd-1': ['', 'Space to move', 'farm=Pick an animal, then be it|tunnel=For the snakes'],
    'pd-2': ['dough=A ball the size of an orange each', '', 'doughk=The rolling pin and cutters|splash=For under the table'],
    'pd-3': ['tape=One long line on the floor', 'A kerb or a painted line, if you’re out', 'stone=Next, when the line is easy'],
    'pd-4': ['', 'A coat or cardigan with a zip or big buttons', 'dollk=The same fastenings, on a doll|pack=A zip to play with']
  };

  /* No need to buy it first: what will do instead, today */
  const SWAP = {
    bubbles: 'washing-up liquid, water and a loop of wire', stiff: 'any clear food tub', crayon: 'any pens or pencils', paper: 'the back of old post', roll: 'wallpaper, or paper bags cut open',
    tape: 'a book on each corner, or string for a line', ball: 'a rolled-up pair of socks', timer: 'the timer on your phone, face down', puppets: 'two soft toys, or socks on your hands', ride: 'any one thing two people want',
    feelb: 'any book with a cross or sad face in it', duplo: 'any bricks, or pasta tubes', cups: 'plastic cups from the kitchen', serve: 'a baking tray', step: 'your arms. Lift {him} up', jig: 'a photo cut into four',
    table: 'a coffee table, or a sturdy box', farm: 'any toy animals', hand: 'the bathroom mirror', pack: 'any small bag with handles', plant: 'a carrot top in a saucer of water', jug: 'a small cup', bean: 'two big cushions',
    photo: 'photos on your phone, or a supermarket magazine', repeat: 'one from the library, free', pans: 'any pan and spoon you cook with', cars: 'a bottle top', note: 'paper and sticky tape', pencil: 'any pen', glue: 'flour and water',
    seed: 'the seeds from a tomato', first: 'two drawings on one sheet of paper', post: 'a shoebox with a slit cut in the lid', menu: 'three foods drawn on a card', labels: 'a drawing taped to each tub', blank: 'two sheets folded in half', shake: 'a tub of rice with the lid taped down',
    boxes: 'a washing basket', count: 'spoons, or big pasta shapes', bag: 'a pillowcase', nature: 'whatever is by the front door', dough: 'bread dough, or a lump of plain pastry', coll: 'today’s recycling', env: 'folded paper', dress: 'your own hat and scarf'
  };

  const read = t => (t ? t.split('|') : []).map(r => { const i = r.indexOf('='); return { x: K.byId[r.slice(0, i)], t: r.slice(i + 1) }; });
  const NEED = {}; Object.keys(ROWS).forEach(id => { const r = ROWS[id]; NEED[id] = { must: read(r[0]), house: r[1], show: read(r[2]) }; });
  K.ROWS = ROWS; K.NEED = NEED; K.SWAP = SWAP;
  K.need = id => NEED[id] || { must: [], house: '', show: [] };
  K.forAct = id => K.need(id).must.map(r => r.x); // what you must have
  K.showAct = id => K.need(id).show.map(r => r.x); // what helps to show it
})();
