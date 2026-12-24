/* The learning room: everything the activities need, where each thing goes, what it's for, and where to get it in the UK.
   Item rows: id, name, how many, stage (1 start, 2 build, 3 later), age from, age to, price from, price to (new, in pounds),
   way (N buy new, U second-hand is fine, H you may have it, M make it, F free), shops, skills, how to use it, care, words to search for.
   Prices are guides from December 2026. A care note that starts "Small parts" also marks the item for keeping away from under-threes. */
(function () {
  'use strict';
  const ZONES = [
    ['bones', 'The room itself', 'Low, calm and safe, with your own seat in it', 0, 0, 0, 0],
    ['calm', 'Calm corner', 'Somewhere soft to feel big feelings', 4, 4, 78, 62],
    ['books', 'Story corner', 'Covers facing out, seats for two', 86, 4, 90, 62],
    ['talk', 'Talking and asking', 'Things that give a reason to speak', 180, 4, 76, 62],
    ['marks', 'Writing and making', 'A table by the window', 260, 4, 116, 78],
    ['build', 'Building', 'Flat floor, away from the door', 4, 72, 104, 78],
    ['pretend', 'Home, café and shop', 'Real things in small sizes', 4, 156, 104, 80],
    ['maths', 'Counting and sorting', 'Small trays, one at a time', 112, 176, 88, 60],
    ['sound', 'Music and sounds', 'One basket, not all day', 204, 176, 70, 60],
    ['senses', 'Water, sand and dough', 'Wipe-clean floor, near a tap if you can', 278, 90, 98, 74],
    ['body', 'Moving', 'The clear space in the middle', 116, 74, 154, 94],
    ['world', 'Finding out', 'Nature, light and how things work', 278, 170, 98, 66],
    ['jobs', 'Real jobs', 'Child-sized tools that do the job', 0, 0, 0, 0],
    ['out', 'Outside', 'Garden, yard, balcony or the park', 0, 0, 0, 0],
    ['baby', 'Babies and toddlers', 'For the ones who come next', 0, 0, 0, 0],
    ['big', 'Ages 5 to 7', 'What the room grows into', 0, 0, 0, 0],
    ['grown', 'Your things', 'So setting up takes two minutes', 0, 0, 0, 0]
  ];
  const Z = {};
  Z.bones = [
    ['shelf', 'Low open shelves, 60 to 95cm high', 2, 1, 0, 9, 35, 110, 'U', 'ikea gum fbm auc', '', 'About eight things out at a time, one to a space. The rest waits in boxes and swaps in each week.', 'Fix to the wall, however low or heavy.', 'low children shelving'],
    ['tubs', 'Pull-out trays or tubs', 12, 1, 0, 9, 25, 60, 'N', 'ikea range', 'sort', 'One activity to a tub, so {N} can carry it to the table and back.', '', 'trofast storage boxes'],
    ['table', 'Small table, 46 to 48cm high', 1, 1, 2, 6, 27, 95, 'U', 'ikea tts gum auc', 'marks peers', 'Schools use 46cm for ages 3 to 4 and 53cm for ages 4 to 6. Feet should reach the floor.', '', 'nursery table 46cm'],
    ['chairs', 'Small chairs, seat about 26cm', 3, 1, 2, 5, 15, 90, 'U', 'ikea tts gum auc', 'peers', 'Two for children, one spare for a visitor.', '', 'nursery chairs 26cm'],
    ['seat', 'Low stool or floor cushion for you', 1, 1, 0, 9, 10, 40, 'U', 'ikea char', 'needs speak', 'Sit at eye level. You are the most useful thing in the room.', '', 'floor cushion'],
    ['rug', 'Washable rug, big enough for three people', 1, 1, 0, 9, 30, 90, 'N', 'ikea dunelm', 'story peers', 'One rug marks where you sit together.', 'Add a non-slip underlay.', 'washable rug'],
    ['foam', 'Foam floor mats', 1, 2, 0, 5, 20, 45, 'U', 'argos fbm', '', 'Softer for babies and for jumping.', 'Check the pieces are too big to swallow.', 'foam floor mats plain'],
    ['mirror', 'Long acrylic mirror, fixed low', 1, 1, 0, 7, 15, 85, 'N', 'eyd tts amz', 'feel', 'For faces, dressing up, and babies meeting themselves.', 'Acrylic, never glass.', 'acrylic safety mirror'],
    ['pin', 'One cork or magnetic board at child height', 1, 1, 1, 9, 8, 25, 'U', 'ikea works char', 'speak marks', 'This week’s photos and one piece of {her} work. Leave the other walls plain.', 'No drawing pins. Use tape or large magnets.', 'cork board'],
    ['labels', 'Photo labels for every tub', 1, 1, 1, 7, 0, 5, 'M', '', 'sort job', 'Photograph what’s inside, print it, tape it on. Tidying becomes matching.', '', ''],
    ['hooks', 'Low hooks with {her} photo', 4, 1, 2, 7, 3, 12, 'N', 'ikea amz', 'solo', 'Coat, bag and apron go up without help.', 'Screwed in, below eye level or rounded.', 'childrens coat hooks'],
    ['curtain', 'Curtain or cloth to hide what’s resting', 1, 1, 0, 9, 0, 25, 'M', 'char ikea', '', 'Fewer things in view means longer play.', '', 'plain curtain'],
    ['lamp', 'Warm lamp', 1, 2, 0, 9, 8, 25, 'U', 'ikea char', 'feel story', 'Overhead light off means story or calm time.', 'Cool LED bulb, cable out of reach.', 'small table lamp'],
    ['timer', 'Sand timers: 1, 3 and 5 minutes', 1, 1, 2, 7, 5, 15, 'N', 'tts amz', 'solo peers', '“When it’s empty, your turn.” Also for “back in two minutes”.', 'Plastic case, not bare glass.', 'sand timer set'],
    ['trolley', 'Wheeled trolley', 1, 2, 2, 9, 20, 40, 'U', 'ikea fbm', 'marks', 'Pens and scissors roll out of a baby’s reach.', '', 'raskog trolley'],
    ['gate', 'Stair or door gate', 1, 1, 0, 2, 20, 45, 'N', 'argos', '', 'Keeps a crawler out while small parts are on the table.', 'If it’s second-hand, get every fitting and the instructions.', 'baby gate'],
    ['straps', 'Furniture straps and cupboard locks', 6, 1, 0, 9, 8, 20, 'N', 'bq amz', '', 'Fit these before the toys go in.', '', 'furniture anti tip straps'],
    ['cords', 'Cleats for blind cords', 2, 1, 0, 9, 2, 6, 'N', 'bq', '', 'Tie cords up high, or change to a cordless blind.', 'Loose cords can strangle a small child.', 'blind cord cleat'],
    ['smoke', 'Working smoke alarm outside the door', 1, 1, 0, 9, 8, 25, 'N', 'bq', '', 'Test it on the day you open the room. Your fire service may check your home for free.', '', 'smoke alarm']
  ];
  Z.calm = [
    ['den', 'Small tent, canopy or curtained corner', 1, 1, 1, 7, 0, 45, 'U', 'ikea vin fbm', 'feel solo', 'A place to go, never a place to be sent.', 'No cords or fairy lights inside.', 'childrens teepee play tent'],
    ['bean', 'Beanbag or big cushion', 1, 1, 1, 9, 15, 45, 'U', 'dunelm char', 'feel story', 'Big enough for {N} and you.', 'Look for the fire safety label. Not for babies to sleep on.', 'childrens bean bag'],
    ['soft', 'Blanket and one soft toy', 1, 1, 1, 9, 0, 15, 'H', 'char', 'feel', 'The same two things every time.', '', 'soft blanket'],
    ['faces', 'Feelings cards with real faces', 1, 1, 1.5, 7, 0, 15, 'M', 'tts amz', 'feel', 'Best made at home: your family being happy, sad, cross and scared.', '', 'emotions photo cards'],
    ['hand', 'Hand mirrors, acrylic', 2, 1, 1, 7, 6, 24, 'N', 'eyd tts', 'feel sound', 'Pull the face, name it. Later, watch lips make sounds.', 'Acrylic, never glass.', 'acrylic hand mirror'],
    ['box', 'Calm box: squeeze ball, soft brush, family photo', 1, 1, 2, 7, 4, 15, 'M', 'works char', 'feel', 'Try each thing when {she} is calm, so it’s familiar when {she} isn’t.', '', 'sensory squeeze ball'],
    ['glitter', 'Glitter bottles', 2, 1, 1.5, 7, 0, 5, 'M', '', 'feel', 'Shake it, then breathe until it settles.', 'Glue the lid on.', ''],
    ['ears', 'Child-size ear defenders', 1, 2, 3, 7, 8, 20, 'U', 'amz ebay', 'feel solo', 'For hand dryers, parties and fireworks.', '', 'childrens ear defenders'],
    ['chew', 'Chew toy made for chewing', 1, 3, 2, 7, 6, 12, 'N', 'ls', 'feel', 'Only if sleeves and pencils get chewed.', 'Throw it away once it’s cut or torn.', 'chewy sensory toy'],
    ['glow', 'Slow light: bubble tube or colour lamp', 1, 3, 1, 7, 20, 90, 'U', 'ls ebay', 'feel', 'Lights low, one thing to watch together.', 'Buy electricals from a shop that tests them.', 'sensory bubble tube lamp'],
    ['rock', 'Child’s rocking chair', 1, 3, 2, 7, 15, 80, 'U', 'gum char', 'feel', 'Rocking settles many children before a story.', 'Check the joints and that fingers can’t be trapped.', 'child rocking chair wooden']
  ];
  Z.books = [
    ['ledge', 'Shelf that shows book covers', 2, 1, 0, 7, 9, 45, 'U', 'ikea gum', 'story', 'Ten books facing out beat fifty spines. Change three a week.', 'Fix to the wall.', 'flisat book display'],
    ['photo', 'Board books with real photographs', 6, 1, 0, 4, 15, 40, 'U', 'wob char vin', 'story join', 'Real things first: food, animals, faces, vehicles.', '', 'first words photo board book'],
    ['repeat', 'Stories with a line that repeats', 5, 1, 1.5, 6, 10, 35, 'U', 'wob char lib', 'story sound', 'Stop before the last word and wait.', '', 'repetitive story picture books bundle'],
    ['rhyme', 'Nursery rhyme and song books', 3, 1, 0, 6, 6, 20, 'U', 'wob char', 'sound story', 'Leave a gap for the rhyming word.', '', 'nursery rhymes book'],
    ['like', 'Books with children who look like yours', 6, 1, 0, 9, 25, 50, 'N', 'lbb letter mel', 'feel story', 'Every child should meet a hero with {her} hair and skin.', '', 'inclusive childrens books'],
    ['home', 'Books in your home language', 3, 1, 0, 9, 10, 35, 'N', 'mantra lib', 'join story', 'Read one page in each language. Your home language helps {her} English.', '', 'bilingual childrens books'],
    ['feelb', 'Books about feelings, friends and starting nursery', 3, 1, 2, 6, 8, 25, 'U', 'wob char lib', 'feel speak', 'Pause on a face. “How is she feeling?”', '', 'feelings picture book'],
    ['facts', 'Photo fact books', 4, 2, 2, 9, 10, 30, 'U', 'wob char', 'join sort', 'Animals, bodies, building sites, space.', '', 'childrens photo encyclopedia'],
    ['bags', 'Story bags: one book, three props', 4, 1, 2, 6, 0, 20, 'M', 'char', 'story', 'Fill a drawstring bag with things from the story. Pull them out as you read.', '', 'story sack'],
    ['blank', 'Blank books, or folded paper and a stapler', 5, 1, 2.5, 7, 3, 10, 'M', 'works baker', 'story marks', '{She} draws, you write the words {she} says.', 'Cover staple ends with tape.', 'blank books children'],
    ['audio', 'Audio player with no screen', 1, 2, 3, 7, 30, 90, 'U', 'vin ebay', 'story sound', 'For quiet time. A story read by you still does more.', 'Set the volume limit.', 'yoto tonies player'],
    ['album', 'Family photo book with names', 1, 1, 0, 7, 5, 15, 'M', 'works', 'join feel', 'Faces and names in both languages. Good for goodbyes.', '', 'small photo album'],
    ['card', 'Library card', 1, 1, 0, 9, 0, 0, 'F', 'lib', 'story solo', 'Free, for babies too. {N} hands the books over.', '', '']
  ];
  Z.talk = [
    ['bubbles', 'Bubble mixture and wands', 3, 1, 1, 7, 2, 8, 'N', 'works tesco', 'needs peers', 'Blow, stop, close the lid, wait. “More, please.”', 'Slippery on hard floors.', 'bubbles tub wands'],
    ['stiff', 'Clear boxes with stiff lids', 3, 1, 1.5, 5, 0, 10, 'H', 'range', 'needs', 'Put a favourite thing inside. Now there’s a reason to ask.', '', 'clear screw top jars plastic'],
    ['teddy', 'A teddy who joins in', 1, 1, 1, 7, 0, 15, 'H', 'char', 'speak feel join', 'Teddy takes the toy. Teddy gets it wrong. {N} puts him right.', '', 'teddy bear'],
    ['puppets', 'Two hand puppets with mouths', 2, 1, 1, 7, 8, 25, 'U', 'vin ebay', 'speak story', 'A puppet can say “I was using that” before {N} can.', '', 'hand puppets animals'],
    ['choice', 'Choice board with photo cards', 1, 1, 1.5, 5, 0, 6, 'M', '', 'needs', 'Two photos to begin with, not six. {She} takes one to you.', '', ''],
    ['first', 'First and then board', 1, 1, 2, 6, 0, 5, 'M', '', 'solo join', '“First coat, then park.” Then keep the promise.', '', ''],
    ['hook', 'Stick-on hook and loop dots', 1, 1, 2, 7, 3, 6, 'N', 'works hobby', 'needs', 'For moving photos on and off the boards.', '', 'hook and loop dots'],
    ['pics', 'Photo cards of real things', 2, 1, 1, 6, 8, 20, 'U', 'tts amz vin', 'join sort sound', 'Choose photographs over cartoons. Use five at a time.', '', 'real photo flashcards first words'],
    ['bag', 'Feely bag', 1, 1, 2, 7, 0, 6, 'H', 'char', 'join sound sort', 'One hand in. “It’s soft. It’s long. It’s a… sock!”', '', 'drawstring cotton bag'],
    ['post', 'Posting box with a slot', 1, 1, 1, 5, 0, 15, 'M', '', 'peers job', 'A shoebox and some jar lids. One each, taking turns.', '', 'posting box toddler'],
    ['phones', 'Two toy phones, or old ones', 2, 2, 1.5, 6, 0, 12, 'U', 'char vin', 'speak join', 'You ring from the next room. Leave long gaps.', 'Take batteries and SIMs out.', 'toy telephone'],
    ['buttons', 'Buttons that record your voice', 4, 2, 2, 7, 12, 30, 'N', 'tts amz', 'needs speak', 'Record “My turn”. Press it, then say it together.', 'Battery door must be screwed shut.', 'recordable talking buttons'],
    ['signs', 'Makaton sign cards', 1, 2, 1, 6, 0, 20, 'N', 'mak', 'needs speak', 'More, help, stop, finished. Always say the word as you sign.', '', 'makaton sign cards'],
    ['walkie', 'Walkie-talkies', 1, 3, 4, 8, 12, 30, 'U', 'argos ebay', 'speak join', 'You have to talk, because you can’t point.', 'Battery doors screwed shut.', 'childrens walkie talkies'],
    ['treas', 'A small treasure to hide', 1, 1, 2, 7, 0, 5, 'H', 'char', 'sort join', '“Is it under, behind or on top?”', '', '']
  ];
  Z.marks = [
    ['crayon', 'Chunky crayons', 2, 1, 1.5, 7, 4, 15, 'N', 'works hobby', 'marks peers', 'Two sets for side by side. One pot when you want asking.', '', 'chunky crayons'],
    ['pencil', 'Thick triangular pencils', 12, 1, 3, 7, 4, 10, 'N', 'works tts', 'marks', 'The shape helps fingers find a grip.', '', 'triangular pencils jumbo'],
    ['pens', 'Washable felt pens', 1, 1, 2, 7, 4, 8, 'N', 'works tesco', 'marks', 'Bold lines for little effort.', '', 'washable felt pens chunky'],
    ['roll', 'Big roll of paper', 1, 1, 1.5, 9, 5, 15, 'N', 'ikea', 'marks peers', 'Tape it to the floor. Two children, one picture.', '', 'drawing paper roll'],
    ['paper', 'Paper, A4 and A3', 1, 1, 1.5, 9, 5, 15, 'N', 'works tesco', 'marks', 'Keep a small pile {she} can reach.', '', ''],
    ['chalk', 'Chalks, thin and pavement', 2, 1, 2, 9, 2, 6, 'N', 'works', 'marks count', 'Letters on the ground, big enough to walk along.', '', 'pavement chalk'],
    ['easel', 'Easel: chalk one side, wipe-clean the other', 1, 2, 2, 8, 20, 70, 'U', 'ikea fbm gum', 'marks', 'Standing up to draw builds shoulders and wrists.', '', 'childrens easel wooden'],
    ['wbs', 'Small whiteboards and pens', 2, 1, 3, 7, 4, 12, 'N', 'works tts', 'marks sound', 'Rub it out and nothing is wrong.', '', 'a4 whiteboard pens'],
    ['paint', 'Washable ready-mixed paint', 6, 1, 1.5, 9, 8, 20, 'N', 'works baker', 'marks', 'Red, blue, yellow, white, black, and a brown that matches your family.', '', 'washable ready mix paint'],
    ['brush', 'Thick brushes, rollers and sponges', 8, 1, 1.5, 7, 5, 15, 'N', 'works baker', 'marks', 'Whole-arm marks come before finger marks.', '', 'chubby paint brushes'],
    ['water', 'Decorator’s brush and a small bucket', 2, 1, 1.5, 6, 2, 8, 'H', 'bq', 'marks', 'Paint the fence with water. It dries, so start again.', 'Tip the bucket out after.', 'paint brush bucket'],
    ['apron', 'Waterproof aprons', 2, 1, 1.5, 6, 5, 15, 'U', 'ikea vin', 'marks solo', 'On the low hook, so {she} gets it.', '', 'childrens painting apron'],
    ['splash', 'Wipe-clean floor mat', 1, 1, 0, 7, 5, 15, 'N', 'dunelm amz', 'marks', 'An old shower curtain works too.', '', 'splash mat'],
    ['glue', 'Glue sticks and PVA', 4, 1, 2, 9, 4, 10, 'N', 'works baker', 'marks', 'For the leftovers picture.', '', 'glue sticks pva'],
    ['sciss', 'Child-safe scissors, right- or left-handed', 2, 1, 2.5, 7, 3, 8, 'N', 'works tts', 'marks', 'Snip dough and straws first, then thin strips of paper.', 'Stay beside {him}.', 'childrens safety scissors'],
    ['tape', 'Masking tape', 4, 1, 2, 9, 4, 10, 'N', 'works bq', 'marks', 'Balance lines, roads, giant letters. Peels off floors.', '', 'coloured masking tape'],
    ['coll', 'Making box: foil, packets, fabric, ribbon', 1, 1, 2, 9, 0, 10, 'F', 'scrap', 'marks sort', 'Nothing to copy. Ask “What could this be?”', '', 'collage materials bundle'],
    ['note', 'Sticky notes and labels', 2, 1, 3, 7, 2, 6, 'N', 'works', 'marks', 'Label the door, the cup, the bed.', '', 'sticky notes'],
    ['env', 'Envelopes and old stamps', 1, 1, 2, 7, 0, 6, 'H', 'works', 'marks job', 'Every drawing can be posted to somebody.', '', 'coloured envelopes'],
    ['tray', 'Shallow tray for flour or salt', 1, 1, 2, 6, 0, 8, 'H', 'char', 'marks', 'One finger, one big line. Shake to start again.', '', 'baking tray'],
    ['lett', 'Big lower-case letters', 1, 2, 3, 7, 8, 20, 'U', 'tts vin', 'marks sound', 'Start with the letters in {her} name.', 'Solid pieces. No loose magnets.', 'wooden lowercase letters'],
    ['rough', 'Sandpaper letters', 1, 3, 3.5, 6, 15, 45, 'U', 'ebay amz', 'marks sound', 'Two fingers trace while you say the sound.', '', 'montessori sandpaper letters lowercase'],
    ['bead', 'Big threading beads and laces', 1, 2, 2.5, 6, 7, 15, 'U', 'vin tts', 'marks sort', 'Red, blue, red, blue. What comes next?', 'Small parts and cords. Count them back in.', 'threading beads wooden large'],
    ['tong', 'Big tweezers and tongs', 3, 2, 2.5, 6, 3, 10, 'N', 'tts amz', 'marks count', 'Move pom-poms from bowl to bowl.', '', 'jumbo tweezers children'],
    ['clay', 'Air-drying clay', 1, 2, 3, 9, 4, 10, 'N', 'works hobby', 'marks', 'Harder work for hands than dough.', '', 'air dry clay'],
    ['dry', 'Line and pegs for wet paintings', 1, 2, 3, 9, 2, 6, 'M', 'bq', 'marks job', 'Pegging is finger strength in disguise.', 'Keep the line above head height.', ''],
    ['sew', 'Big needle, wool and hessian', 1, 3, 4, 9, 5, 12, 'N', 'hobby baker', 'marks', 'In and out, one stitch each.', 'Blunt plastic needle. Stay beside {him}.', 'childrens sewing kit plastic needle']
  ];
  Z.build = [
    ['unit', 'Plain wooden blocks, 50 to 100', 1, 1, 1.5, 9, 60, 100, 'U', 'tts fbm auc', 'count sort peers', 'The one thing to buy well. They last for every child after.', 'Sand down splinters. Some sets are marked 3 and over.', 'wooden unit blocks'],
    ['duplo', 'Big plastic bricks, two matching sets', 2, 1, 1.5, 5, 20, 50, 'U', 'vin fbm ebay', 'peers count', 'Copy each other, side by side, before sharing one box.', '', 'duplo bundle'],
    ['cups', 'Stacking cups', 2, 1, 0, 5, 3, 10, 'N', 'argos ikea', 'peers sort', 'Tower and crash. Then pouring, hiding, big and little.', '', 'stacking cups'],
    ['boxes', 'Big cardboard boxes', 3, 1, 1.5, 7, 0, 0, 'F', 'free', 'peers count', 'Ask at any white-goods shop. Bus, café, cave.', 'Pull out staples.', ''],
    ['denkit', 'Den kit: blankets, pegs, clothes horse', 1, 1, 2, 9, 0, 10, 'H', '', 'peers', 'Two people have to hold it up.', '', ''],
    ['cars', 'Toy cars', 8, 1, 2, 7, 4, 15, 'U', 'char vin', 'marks count', 'Drive along the line you drew.', 'Small wheels come off cheap ones.', 'toy cars bundle'],
    ['mag', 'Magnetic tiles', 60, 2, 3, 9, 25, 70, 'N', 'argos amz', 'sort count', 'Shapes that click together. Good on the light panel.', 'A cracked tile can let out a magnet, which is dangerous if swallowed. Bin it.', 'magnetic tiles'],
    ['train', 'Wooden train set', 1, 2, 2, 7, 15, 50, 'U', 'fbm vin char', 'peers join', '“Under the bridge, round the bend.”', '', 'wooden train set brio bundle'],
    ['loose', 'Loose parts: lids, reels, rings, corks', 5, 2, 3, 9, 0, 15, 'F', 'scrap', 'sort count', 'No right answer. Patterns, faces, food for the café.', 'Small parts. Lidded box, high shelf.', 'loose parts play bundle'],
    ['bolts', 'Big nuts and bolts', 1, 2, 3, 7, 8, 20, 'U', 'vin tts', 'marks', 'Twisting is what pencils need.', '', 'toy nuts and bolts large'],
    ['road', 'Road mat, or tape on the floor', 1, 2, 2, 7, 0, 20, 'M', 'ikea fbm', 'join', 'Your own street, drawn with {her}.', '', 'road play mat'],
    ['hollow', 'Big hollow blocks', 1, 3, 2, 9, 180, 400, 'U', 'auc comm fbm', 'peers', 'Big enough to need a friend. Watch the nursery closure sales.', '', 'community playthings hollow blocks'],
    ['plank', 'Wooden planks, 100 or more', 1, 3, 3, 9, 25, 60, 'U', 'vin ebay', 'count sort', 'Bridges and towers with no fixings.', '', 'kapla planks'],
    ['bench', 'Small workbench with real small tools', 1, 3, 4, 9, 20, 70, 'U', 'gum bq', 'job marks', 'Hammering golf tees into a pumpkin comes first.', 'Goggles, and one adult for one child.', 'childrens workbench real tools'],
    ['run', 'Ball run', 1, 3, 3, 8, 15, 50, 'U', 'vin char', 'peers join', 'Take turns to drop. “Ready, steady…”', 'Small parts.', 'wooden marble run'],
    ['lego', 'Small bricks', 1, 3, 4.5, 9, 10, 40, 'U', 'vin char auc', 'count sort', 'Cheapest by the kilo.', 'Small parts.', 'lego bundle kg']
  ];
  Z.pretend = [
    ['pans', 'Real small pans, spoons and bowls', 1, 1, 1, 7, 0, 15, 'U', 'char', 'sound sort peers', 'Real beats plastic, and a charity shop sells it for pence.', 'No chips or sharp edges.', ''],
    ['tea', 'Cups, plates and a tray for four', 1, 1, 1.5, 7, 0, 15, 'H', 'char ikea', 'peers job count', 'One each. Then someone else gives them out.', '', 'childrens tea set'],
    ['food', 'Food boxes and packets from your own kitchen', 1, 1, 1.5, 7, 0, 10, 'F', '', 'needs marks', 'Your rice, your tea, your spices. That’s {her} kitchen.', 'Tape the edges.', ''],
    ['bagsh', 'Shopping bag, purse and list', 1, 1, 2, 7, 0, 5, 'H', 'char', 'needs marks', 'Five things from the cupboard, one shopkeeper.', '', ''],
    ['menu', 'Café menu with photos', 1, 1, 2, 7, 0, 2, 'M', '', 'needs peers', 'Point, then say. “Banana, please.”', '', ''],
    ['cook', 'Play kitchen', 1, 2, 1.5, 7, 25, 110, 'U', 'fbm gum ikea', 'peers join', 'Often given away. Wipe down and add real pans.', 'Fix tall ones to the wall.', 'wooden play kitchen'],
    ['doll', 'Dolls who look like your children', 2, 1, 1.5, 7, 15, 70, 'N', 'just kid mel', 'feel job', 'Wash, dress, feed, put to bed, and say how they feel.', '', 'black baby doll'],
    ['dollk', 'Doll’s bed, blanket and clothes with real fastenings', 1, 2, 2, 7, 5, 20, 'U', 'char vin', 'solo feel', 'Buttons and zips are easier on somebody else.', '', 'dolls cot wooden clothes'],
    ['doc', 'Doctor’s kit', 1, 2, 2, 7, 6, 20, 'U', 'vin argos', 'feel speak', '“Where does it hurt?” Then swap.', '', 'toy doctors kit'],
    ['dress', 'Dressing up: hats, bags, scarves, your old clothes', 1, 1, 1.5, 7, 0, 10, 'H', 'char', 'join solo', 'Everyday clothes give more stories than costumes.', 'Shorten long straps and cords.', ''],
    ['cloth', 'Cloth and clothes from your own family', 1, 1, 0, 9, 0, 20, 'H', '', 'join', 'Tell {her} who wore it and where.', '', ''],
    ['till', 'Till and big play coins', 1, 2, 3, 7, 8, 25, 'U', 'vin argos', 'count peers', '“That’s three, please.”', 'Small parts.', 'toy till'],
    ['farm', 'Lifelike animals', 12, 1, 2, 9, 12, 45, 'U', 'vin char ebay', 'sort join story', 'Choose the ones that look real. Food or animal? Big or little?', 'Small parts on some.', 'schleich animals bundle'],
    ['folk', 'Small figures: families, jobs, ages, wheelchairs', 8, 2, 2, 7, 8, 25, 'U', 'tts vin', 'join feel', 'Act out tomorrow morning before it happens.', 'Small parts on some.', 'wooden people figures diverse'],
    ['house', 'Doll’s house', 1, 3, 3, 8, 15, 80, 'U', 'gum fbm char', 'join feel', 'Play out a hard moment from the day, with a kinder ending.', 'Small parts. Old ones may have lead paint, so buy modern.', 'wooden dolls house'],
    ['stage', 'Puppet stage in a doorway', 1, 3, 3, 9, 0, 25, 'M', 'ikea', 'story speak', 'Hiding makes some children braver.', '', 'puppet theatre doorway']
  ];
  Z.maths = [
    ['count', 'Things to count: shells, buttons, big pebbles', 50, 1, 3, 7, 0, 10, 'F', 'scrap', 'count sort', 'Move each one as you say its number.', 'Small parts. Lidded box, high shelf.', 'counting bears'],
    ['tins', 'Muffin tin or egg boxes', 2, 1, 2, 6, 0, 6, 'H', 'char', 'sort count', 'One in each hole. Then two.', '', 'muffin tin'],
    ['three', 'Three sizes of the same thing', 1, 1, 1.5, 5, 0, 5, 'H', '', 'sort join', 'Spoons, tubs or socks. Big, middle, little.', '', ''],
    ['cloths', 'Cloth for hiding things', 1, 1, 2, 7, 0, 2, 'H', '', 'count', 'Three things. Cover. How many were there?', '', ''],
    ['jig', 'Photo jigsaws, 4 to 24 pieces', 5, 1, 2, 6, 10, 30, 'U', 'char vin', 'sort', 'Count the pieces before you pay.', '', 'photo jigsaw toddler 12 piece'],
    ['pairs', 'Photo matching pairs', 1, 1, 2.5, 7, 0, 12, 'M', 'tts', 'peers count', 'Six cards at first, face up. Print the photos twice.', '', 'photo matching pairs game'],
    ['dice', 'Big foam dice', 2, 1, 2.5, 7, 3, 8, 'N', 'tts amz', 'count peers', 'Roll, jump that many.', '', 'large foam dice'],
    ['peg', 'Pegs and pegboard', 1, 2, 2.5, 6, 8, 18, 'U', 'vin tts', 'sort marks', 'Two colours, one pattern, take turns.', 'Small parts.', 'pegboard chunky pegs'],
    ['shape', 'Shape sorter', 1, 2, 1, 3, 6, 18, 'U', 'char vin', 'sort', '“Turn it. Try again.”', '', 'wooden shape sorter'],
    ['patt', 'Flat pattern shapes', 1, 2, 3, 8, 8, 22, 'U', 'tts vin', 'sort', 'Two triangles make a square.', 'Small parts.', 'wooden pattern blocks'],
    ['num', 'Number shapes with holes', 1, 2, 3, 7, 15, 50, 'U', 'ebay vin', 'count', 'Three looks like three before you count it.', 'Small parts.', 'numicon shapes'],
    ['scale', 'Balance scales', 1, 2, 3, 8, 8, 22, 'U', 'vin tts', 'count', 'Heavy goes down. How many conkers weigh one shoe?', '', 'balance scales children'],
    ['game', 'First board games with real turns', 3, 2, 3, 7, 6, 24, 'U', 'char vin', 'peers count', 'Two players and five minutes.', 'Small parts.', 'first board game age 3'],
    ['line', 'Number line, 1 to 10, low on the wall', 1, 2, 3, 6, 0, 3, 'M', '', 'count', 'Jump along it. Write it with {her}.', '', ''],
    ['meas', 'Tape measure and height chart', 1, 2, 2.5, 9, 2, 10, 'N', 'works', 'count', 'Mark the door frame every birthday.', '', 'height chart'],
    ['coin', 'Real coins', 1, 3, 4.5, 9, 0, 5, 'H', '', 'count', 'Pay for one real thing in a real shop.', 'Small parts.', '']
  ];
  Z.sound = [
    ['shake', 'Home-made shakers', 4, 1, 0.5, 6, 0, 5, 'M', '', 'sound', 'Rice, pasta, coins. Which two match?', 'Glue the lids on.', ''],
    ['sbox', 'Sound box: keys, paper, zip, bell', 1, 1, 1.5, 6, 0, 3, 'H', '', 'sound', 'Eyes closed. “What’s that noise?”', '', ''],
    ['scarf', 'Light dancing scarves', 6, 1, 0.5, 7, 4, 12, 'U', 'char amz', 'sound', 'Dance and freeze. Peekaboo for a baby.', '', 'juggling scarves'],
    ['songs', 'Song basket: one object for each song', 6, 1, 0.5, 5, 0, 5, 'M', '', 'sound needs', '{N} picks the duck, you both sing the duck song.', '', ''],
    ['play', 'Playlist of your family’s music', 1, 1, 0, 9, 0, 0, 'F', '', 'sound', 'The songs you grew up with, in your language.', '', ''],
    ['stick', 'Rhythm sticks', 4, 1, 2, 7, 3, 8, 'N', 'tts amz', 'sound peers', 'Tap {her} name. Tap yours.', '', 'rhythm sticks children'],
    ['drum', 'A real drum', 1, 2, 1, 9, 12, 50, 'U', 'char gum', 'sound peers', 'You play, {she} answers.', '', 'childrens djembe drum'],
    ['bells', 'Bells, tambourine and shaker', 1, 2, 1, 7, 8, 20, 'U', 'vin tts', 'sound', 'Loud, quiet, fast, slow, stop.', 'Check small bells can’t come off.', 'childrens percussion set'],
    ['xylo', 'Xylophone or chime bars in tune', 1, 2, 1.5, 7, 12, 40, 'U', 'vin tts', 'sound', 'High and low. Play it before you buy it.', '', 'glockenspiel childrens tuned'],
    ['spk', 'Small speaker', 1, 2, 0, 9, 8, 30, 'U', 'argos', 'sound', 'On for a song, then off. Background sound makes talk harder.', '', 'bluetooth speaker small'],
    ['uke', 'Ukulele', 1, 3, 4, 9, 15, 40, 'U', 'gum char', 'sound', 'Small enough to hold, real enough to learn.', '', 'soprano ukulele']
  ];
  Z.senses = [
    ['tuff', 'Big play tray', 1, 1, 0.5, 7, 15, 45, 'U', 'fbm gum bq', 'sort marks', 'A builder’s mixing tray is the same thing.', '', 'tuff tray stand'],
    ['tub', 'Washing-up bowl, or a water table', 1, 1, 0.5, 6, 3, 60, 'H', 'ikea fbm', 'count job', 'Start with the bowl. Wash cups, float lids.', 'Stay within reach. Empty it straight after.', 'water play table'],
    ['pour', 'Jugs, funnels, sieve and scoops', 8, 1, 1, 6, 0, 10, 'H', 'char', 'sort count', 'Full, empty, more, stop.', '', ''],
    ['bath', 'Bath toys and a tub', 5, 1, 0.5, 5, 0, 10, 'H', 'char', 'count', 'Bath time is a maths lesson.', 'Seal or bin ones that squirt. Mould grows inside.', 'bath toys'],
    ['dough', 'Flour, salt and food colouring for dough', 1, 1, 1.5, 7, 2, 6, 'M', 'tesco', 'marks', 'Ten minutes of squashing before writing.', 'Far too salty to eat. Keep it from pets.', ''],
    ['doughk', 'Rolling pins, cutters, garlic press', 6, 1, 1.5, 7, 0, 12, 'H', 'char', 'marks', 'Kitchen tools work better than toy ones.', '', ''],
    ['rice', 'Dry rice, oats and pasta', 1, 1, 1.5, 6, 2, 6, 'H', 'tesco', 'marks sound', 'Pour, hide things, draw in it.', 'Sit with under-threes. Never use dried kidney beans, which are poisonous raw.', ''],
    ['text', 'Texture basket: brush, wool, foil, sponge', 1, 1, 0.5, 5, 0, 5, 'H', '', 'join', 'Rough, smooth, cold, tickly.', '', ''],
    ['sand', 'Play sand', 2, 2, 1.5, 7, 6, 15, 'N', 'argos bq', 'marks sort', 'Damp for building, dry for pouring.', 'Play sand, not building sand.', 'play sand 15kg'],
    ['ksand', 'Moulding sand', 1, 3, 3, 7, 8, 20, 'N', 'argos', 'marks', 'Less mess for a flat with carpet.', '', 'kinetic sand']
  ];
  Z.body = [
    ['ball', 'Soft balls, three sizes', 3, 1, 0, 7, 3, 12, 'N', 'argos tesco', 'peers speak', 'Roll it, say the name, wait for it back.', '', 'soft play balls'],
    ['tunnel', 'Play tunnel', 1, 2, 0.8, 6, 8, 25, 'U', 'vin fbm ikea', 'join peers', '“Through, out, again!”', '', 'pop up play tunnel'],
    ['hoop', 'Hoops, cones and beanbags', 1, 2, 2, 8, 8, 22, 'U', 'tts argos', 'count peers', 'Jump in, on, over, behind.', '', 'hoops cones beanbags set'],
    ['stone', 'Stepping stones or a low beam', 1, 2, 2, 7, 20, 70, 'U', 'tts fbm eyd', 'join', 'Hold hands, then one finger, then none.', 'Non-slip feet, nothing hard nearby.', 'balance stepping stones'],
    ['gym', 'Folding gym mat', 1, 2, 0.5, 9, 20, 45, 'U', 'ikea fbm', '', 'Rolls, bear walks, landing.', '', 'folding gym mat'],
    ['skit', 'Skittles, or plastic bottles', 1, 2, 2, 7, 0, 15, 'M', 'char', 'peers count', 'How many fell? How many are left?', '', 'skittles set'],
    ['ride', 'Trike, balance bike or scooter', 1, 2, 1.5, 7, 15, 70, 'U', 'fbm vin gum', 'speak peers', 'One between two is a reason to ask.', 'Check brakes, bars and bolts.', 'balance bike'],
    ['helmet', 'Helmet that fits', 1, 2, 1.5, 7, 12, 30, 'N', 'argos', '', 'Two fingers above the eyebrows.', 'Always buy new. You can’t see old damage.', 'toddler bike helmet'],
    ['climb', 'Climbing triangle', 1, 3, 1, 6, 60, 200, 'U', 'fbm vin auc', 'solo', 'Let {her} work it out. Stand close, don’t lift.', 'Thick mat under it. Check the weight limit and bolts.', 'pikler climbing triangle'],
    ['board', 'Curved balance board', 1, 3, 2.5, 9, 30, 90, 'U', 'vin eyd', 'solo', 'Rocker, bridge, slide, shop counter.', '', 'wooden balance board children'],
    ['para', 'Small play parachute', 1, 3, 2.5, 8, 10, 25, 'N', 'tts amz', 'peers speak', 'Best thing going when cousins visit.', '', 'play parachute'],
    ['tramp', 'Small trampoline with a handle', 1, 3, 3, 6, 25, 70, 'U', 'fbm gum', 'feel', 'Ten jumps before sitting still.', 'One child at a time.', 'toddler trampoline handle']
  ];
  Z.world = [
    ['plant', 'A plant to look after', 1, 1, 2, 9, 0, 6, 'N', 'tesco ikea', 'job', 'One small jug of water, same day each week.', 'Check the plant isn’t poisonous.', 'spider plant'],
    ['magn', 'Big magnifying glasses', 2, 1, 2.5, 9, 3, 10, 'N', 'tts amz', 'join sort', 'Look at skin, bread, a leaf, a coin.', 'Never leave in the sun.', 'childrens magnifying glass'],
    ['nature', 'Nature box: leaves, cones, shells, stones', 1, 1, 2, 9, 0, 0, 'F', '', 'sort join', 'Bring home three things from every walk.', 'Small parts.', ''],
    ['torch', 'Torches', 2, 1, 2, 9, 4, 12, 'N', 'argos works', 'join story', 'Shadows on the wall. Bigger, smaller, gone.', 'Battery door screwed shut.', 'childrens torch'],
    ['light', 'Light panel, A3', 1, 2, 1.5, 9, 60, 100, 'U', 'kcs eyd ebay', 'marks sort', 'Leaves, coloured shapes and tracing all look new on it.', 'Low voltage, flex behind the shelf.', 'a3 light panel led'],
    ['trans', 'See-through coloured shapes', 1, 3, 3, 8, 10, 35, 'U', 'tts eyd', 'sort', 'Yellow over blue makes green.', 'Small parts.', 'translucent shapes light table'],
    ['magk', 'Big magnets in plastic cases', 1, 2, 3, 9, 6, 18, 'N', 'tts', 'sort join', 'Sticks or doesn’t stick? Guess first.', 'Large sealed ones only. Swallowed magnets need A&E at once.', 'magnetic wand children'],
    ['globe', 'Globe or big map', 1, 2, 3, 12, 6, 25, 'U', 'char works', 'join', 'Here’s where we live. Here’s where Grandma was born.', '', 'childrens globe'],
    ['sky', 'Weather board with your own photos', 1, 2, 2, 6, 0, 3, 'M', '', 'join', 'Look out of the window, then choose.', '', ''],
    ['drop', 'Droppers and clear pots', 4, 2, 3, 7, 3, 8, 'N', 'amz tts', 'marks', 'Mix colours, one drop at a time.', '', 'jumbo pipettes'],
    ['cam', 'Child’s camera, or an old phone in flight mode', 1, 3, 3, 9, 0, 40, 'U', 'vin ebay', 'join story', 'See what {she} thinks is worth a picture.', '', 'childrens digital camera'],
    ['apart', 'Things to take apart', 1, 3, 4.5, 9, 0, 10, 'F', 'free', 'job', 'An old clock, a pen, a dead keyboard.', 'Cut the plug off and take batteries out. Never a TV or microwave.', '']
  ];
  Z.jobs = [
    ['jug', 'Small jug', 2, 1, 1.5, 7, 0, 5, 'U', 'char', 'job solo', 'Pouring {her} own drink is a real job with an end.', '', ''],
    ['serve', 'Tray with handles, and napkins', 1, 1, 2, 7, 2, 8, 'U', 'ikea char', 'job peers', '{She} gives them out. One for everyone.', '', 'small serving tray'],
    ['cut', 'Real small cutlery and plates', 2, 1, 1.5, 6, 4, 15, 'N', 'ikea', 'job solo sort', 'In a low drawer, so {she} can lay the table.', '', 'childrens cutlery stainless'],
    ['sweep', 'Child-size brush, dustpan and mop', 1, 1, 1.5, 7, 6, 20, 'N', 'tts amz', 'job', 'Tape a square on the floor and sweep into it.', '', 'childrens broom dustpan real'],
    ['wash', 'Laundry basket and pegs', 1, 1, 1.5, 7, 0, 8, 'H', '', 'job sort', 'Find the pairs, post the socks.', '', ''],
    ['step', 'Step stool', 1, 1, 1.5, 7, 5, 25, 'U', 'ikea char', 'job solo', 'For the sink and the light switch.', 'Rubber feet.', 'childrens step stool'],
    ['clean', 'Flannel, soap and towel within reach', 1, 1, 1.5, 7, 2, 10, 'H', 'tesco', 'solo', 'Low mirror, own flannel, no rush.', '', ''],
    ['easy', 'Easy clothes: stretchy waists, big zips', 1, 1, 2, 5, 0, 20, 'H', 'vin char', 'solo', 'Clothes {she} can do alone teach more than a buckle board.', '', ''],
    ['pack', 'Small backpack', 1, 1, 2, 7, 6, 20, 'U', 'vin argos', 'solo', '{She} packs one thing, then two, then checks a photo list.', '', 'small childrens backpack'],
    ['chart', 'Job board with photos', 1, 1, 2, 7, 0, 4, 'M', '', 'job', 'One job, the same time each day.', '', ''],
    ['knife', 'Child-safe knife and peeler', 1, 2, 2.5, 7, 4, 12, 'N', 'amz ikea', 'job marks', 'Banana first, then cucumber.', 'Stay beside {him}.', 'childrens safe knife set'],
    ['tower', 'Kitchen tower with sides', 1, 2, 1.5, 5, 30, 110, 'U', 'fbm vin', 'job join', 'Cooking together is the best talking time in the house.', 'Never by the hob. Check it doesn’t rock.', 'toddler learning tower'],
    ['tidy', 'Tidy-up baskets', 3, 1, 1.5, 7, 0, 15, 'U', 'char ikea', 'job sort', '“You’re the boss. What goes where?”', '', 'storage baskets']
  ];
  Z.out = [
    ['wet', 'Waterproofs and wellies', 1, 1, 1, 7, 12, 45, 'U', 'vin char', 'solo', 'The best outdoor kit you can buy. Then no day is too wet.', '', 'puddle suit wellies'],
    ['spade', 'Child-size spade, trowel and gloves', 2, 1, 2, 8, 6, 20, 'N', 'bq argos', 'job', 'Metal, not plastic. Dig for no reason at all.', '', 'childrens garden tools metal'],
    ['can', 'Small watering cans', 2, 1, 1.5, 7, 3, 8, 'U', 'char bq', 'job', 'One each, so nobody waits.', '', 'childrens watering can'],
    ['seed', 'Seeds: cress, beans, sunflowers', 4, 1, 2, 9, 1, 6, 'N', 'bq tesco', 'job count', 'Cress in a week, beans in a month, sunflowers all summer.', 'Raw beans aren’t for eating.', 'childrens seeds'],
    ['pots', 'Pots and peat-free compost', 5, 1, 2, 9, 2, 10, 'U', 'free bq', 'job', 'Yoghurt pots with holes do fine.', 'Wash hands after.', ''],
    ['mud', 'Mud kitchen', 1, 2, 1.5, 8, 0, 180, 'M', 'fbm gum', 'peers join', 'Two crates, an old washing-up bowl and real pans.', 'Only use pallets stamped HT, and sand them.', 'mud kitchen'],
    ['basket', 'Basket for collecting', 1, 1, 1.5, 7, 0, 5, 'U', 'char', 'sort sound', 'Same-sound hunt, red hunt, three-leaf hunt.', '', ''],
    ['bird', 'Bird feeder', 1, 2, 2, 9, 0, 10, 'M', 'bq', 'count join', 'Outside the window by the table. Count who comes.', '', 'bird feeder window'],
    ['bugs', 'Bug pot with a magnifying lid', 2, 2, 2.5, 8, 3, 10, 'N', 'amz tts', 'join', 'Look, draw, then put it back.', '', 'bug viewer pot'],
    ['log', 'Log slices and stumps', 5, 3, 1.5, 9, 0, 20, 'F', 'free', 'sort peers', 'Ask a tree surgeon. Seats, steps, café tables.', 'Sand the edges.', 'log slices'],
    ['pit', 'Sandpit with a lid', 1, 3, 1.5, 7, 15, 70, 'U', 'fbm gum', 'peers', 'Two spades, two buckets.', 'Keep the lid on, because of cats.', 'sandpit with lid'],
    ['gut', 'Guttering and bottles for a water wall', 1, 3, 2, 8, 5, 20, 'M', 'bq free', 'peers join', 'Pour at the top, run to the bottom.', '', '']
  ];
  Z.baby = [
    ['treas0', 'Treasure basket: safe real things to mouth', 1, 1, 0.5, 1.5, 0, 15, 'H', 'char', '', 'Wooden spoon, metal cup, big shell, clean brush. Sit near and say little.', 'Nothing that fits inside a toilet-roll tube.', 'treasure basket baby'],
    ['bw', 'Black and white pictures', 1, 2, 0, 0.5, 0, 8, 'M', 'works char', '', 'Draw your own with a thick pen. Hold it 25cm away.', '', 'black white baby cards'],
    ['mat0', 'Padded play mat', 1, 2, 0, 1, 12, 45, 'U', 'vin fbm', '', 'Tummy time beside the mirror.', 'Wash it hot first.', 'baby play mat'],
    ['ratt', 'Rattles and balls with holes', 3, 2, 0.2, 1.5, 4, 15, 'N', 'argos tesco', 'sound', 'Shake, wait, let the baby answer.', 'Too big for a toilet-roll tube.', 'baby rattle grasp ball'],
    ['bcloth', 'Cloth books and board books', 4, 2, 0, 2, 5, 18, 'U', 'char vin', 'story', 'Chewing a book is reading it, at six months.', '', 'cloth baby books'],
    ['heur', 'Exploring bag: tubes, tins, pegs, bangles', 1, 2, 1, 2, 0, 10, 'H', 'char scrap', 'sort', 'Tip it out and sit back.', 'Check each piece. No sharp edges.', ''],
    ['push', 'Sturdy push-along trolley', 1, 2, 0.8, 2.5, 12, 45, 'U', 'vin fbm', '', 'Load it with blocks so it doesn’t run away.', 'Not a sit-in baby walker.', 'wooden baby walker trolley'],
    ['ring', 'Stacking rings', 1, 2, 0.5, 2, 3, 12, 'U', 'char vin', 'sort', 'Off comes before on.', '', 'stacking rings wooden'],
    ['sblock', 'Soft blocks', 1, 2, 0.5, 2, 8, 20, 'U', 'vin argos', 'peers', 'A baby can knock down what a big sister builds.', '', 'soft baby blocks'],
    ['high', 'High chair that pulls up to the table', 1, 3, 0.5, 3, 15, 60, 'U', 'ikea fbm', '', 'So the baby is part of the talk.', 'All straps and clips there and working.', 'antilop high chair']
  ];
  Z.big = [
    ['desk', 'Next size table and chair', 1, 3, 4, 8, 30, 100, 'U', 'auc gum tts', 'marks', 'Table 53cm and seat 31cm for ages 4 to 6. Then 59cm and 35cm for ages 6 to 8.', '', 'school table chair 31cm'],
    ['read', 'First reading books', 1, 3, 4.5, 7, 8, 40, 'U', 'wob ebay lib', 'sound story', 'Ask the school which phonics scheme it uses, and match it.', '', 'phonics reading books set'],
    ['chap', 'Longer stories to share', 6, 3, 5, 9, 6, 30, 'U', 'wob char lib', 'story', 'Keep reading aloud long after {she} can read alone.', '', 'early chapter books bundle'],
    ['strat', 'Draughts, dominoes and card games', 3, 3, 4.5, 12, 4, 25, 'U', 'char', 'count peers', 'Winning, losing and trying again.', 'Small parts.', 'dominoes draughts'],
    ['ten', 'Counting frame and a 100 square', 1, 3, 4.5, 8, 6, 20, 'U', 'vin tts', 'count', 'Make ten, then ten and some more.', '', 'rekenrek counting frame'],
    ['clock', 'Real clock, and one with hands to turn', 1, 3, 4.5, 9, 5, 15, 'U', 'works char', 'count', 'O’clock first. Half past at six.', '', 'teaching clock'],
    ['kit', 'Science things: thermometer, circuit, pulley', 1, 3, 5, 11, 12, 45, 'U', 'vin argos', 'sort', 'One question, one guess, one test.', 'Batteries locked away.', 'childrens science kit'],
    ['atlas', 'Atlas and children’s dictionary', 2, 3, 5, 11, 6, 25, 'U', 'wob char', 'marks', 'Look it up together, even when you know.', '', 'childrens atlas dictionary'],
    ['lines', 'Handwriting book and ruler', 2, 3, 5, 9, 2, 6, 'N', 'works', 'marks', 'Five minutes, sitting well.', '', ''],
    ['keys', 'Keyboard for real tunes', 1, 3, 5, 12, 15, 70, 'U', 'gum char', 'sound', 'Coloured stickers on five notes.', 'Have the plug and lead checked.', 'keyboard casio yamaha used']
  ];
  Z.grown = [
    ['rot', 'Lidded boxes for toys that are resting', 6, 1, 0, 9, 15, 45, 'N', 'range ikea', '', 'Swap on Sunday night while {she} sleeps. Old toys come back new.', '', 'storage boxes lids'],
    ['aid', 'First aid kit', 1, 1, 0, 9, 8, 20, 'N', 'tesco', '', 'High shelf, everyone knows where. Look for a free baby and child first aid session.', '', 'first aid kit home'],
    ['tube', 'Toilet-roll tube', 1, 1, 0, 3, 0, 0, 'H', '', '', 'If a toy fits inside it, a child under three can choke on it.', '', ''],
    ['lam', 'A4 laminator and pouches', 1, 2, 0, 9, 18, 45, 'U', 'works argos', '', 'For photo labels, menus and boards.', '', 'a4 laminator'],
    ['fix', 'Screws, wall plugs and a drill to borrow', 1, 1, 0, 9, 0, 15, 'N', 'bq', '', 'Shelves, mirror, hooks and straps in one afternoon.', 'Check for pipes and cables first.', ''],
    ['bookn', 'Notebook, or Moments in this app', 1, 1, 0, 9, 0, 3, 'H', '', '', 'One line about what {N} said and did.', '', ''],
    ['cloth2', 'Washing-up liquid, cloths and a towel', 1, 1, 0, 9, 2, 6, 'H', 'tesco', '', 'Wash second-hand things before they join the shelf. Spills get mopped by whoever spilled.', '', '']
  ];

  /* Which items each activity uses. Activities not listed need nothing, or something of the day such as breakfast. */
  const FOR = {
    'needs-1b': 'bubbles', 'needs-2b': 'stiff', 'needs-3b': 'bagsh food', 'needs-4b': 'crayon paper', 'needs-5a': 'choice', 'needs-5b': 'first',
    'speak-2a': 'crayon paper', 'speak-2b': 'wash', 'speak-3a': 'teddy', 'speak-4a': 'puppets', 'speak-5a': 'ride timer', 'speak-5b': 'feelb',
    'peers-1a': 'duplo', 'peers-1b': 'ball', 'peers-2a': 'cups unit', 'peers-2b': 'tea', 'peers-3a': 'post', 'peers-3b': 'roll crayon', 'peers-4a': 'tea menu serve', 'peers-4b': 'bubbles', 'peers-5b': 'boxes denkit',
    'solo-1a': 'jig', 'solo-1b': 'clean mirror', 'solo-2a': 'timer', 'solo-2b': 'table shelf', 'solo-3b': 'easy', 'solo-4a': 'card', 'solo-5a': 'pack', 'solo-5b': 'jig',
    'job-1a': 'cut', 'job-1b': 'step', 'job-2a': 'tea serve', 'job-2b': 'wash', 'job-3a': 'serve cut', 'job-3b': 'env', 'job-4a': 'cut', 'job-4b': 'plant jug', 'job-5a': 'chart', 'job-5b': 'tidy labels',
    'feel-1a': 'mirror hand', 'feel-2a': 'teddy', 'feel-3b': 'feelb', 'feel-4a': 'den soft bean', 'feel-4b': 'teddy doc', 'feel-5a': 'crayon paper box',
    'join-1b': 'three', 'join-2a': 'pics', 'join-3a': 'farm cups', 'join-3b': 'teddy', 'join-4a': 'first', 'join-4b': 'phones',
    'story-1a': 'photo', 'story-1b': 'photo facts', 'story-2a': 'repeat', 'story-2b': 'songs rhyme', 'story-3a': 'repeat', 'story-3b': 'dress', 'story-4a': 'repeat', 'story-4b': 'bags', 'story-5a': 'repeat', 'story-5b': 'blank',
    'sound-1a': 'sbox', 'sound-1b': 'pans', 'sound-2a': 'stick', 'sound-2b': 'rhyme', 'sound-4b': 'basket bag', 'sound-5a': 'bag',
    'marks-1a': 'crayon roll', 'marks-1b': 'water', 'marks-2a': 'paper crayon cars', 'marks-2b': 'tray rice', 'marks-3b': 'note', 'marks-4a': 'crayon', 'marks-5a': 'paper pencil', 'marks-5b': 'note',
    'count-1b': 'tea', 'count-2a': 'count', 'count-2b': 'bath', 'count-3a': 'duplo', 'count-3b': 'cloths farm', 'count-5a': 'boxes teddy', 'count-5b': 'count cloths',
    'sort-1a': 'wash', 'sort-1b': 'bag tray', 'sort-2a': 'farm food', 'sort-2b': 'three', 'sort-3a': 'cut', 'sort-4b': 'treas', 'sort-5a': 'count loose', 'sort-5b': 'duplo nature',
    'uw-2': 'seed pots', 'uw-3': 'album', 'uw-4': 'nature magn', 'ead-1': 'pans shake', 'ead-2': 'play scarf', 'ead-3': 'boxes', 'ead-4': 'coll glue', 'pd-2': 'dough doughk', 'pd-3': 'tape', 'pd-4': 'easy dollk'
  };

  /* A box for each skill: what goes in, how to show it, and what to say */
  const BOXES = {
    needs: { in: 'bubbles stiff choice bagsh food', show: 'Blow once, close the lid, and say “More, please.” Open it. Do that twice.', turn: 'Hold the tub near your face. Count to five in your head. Any look, point, sign or word counts.', swap: '{N} is the bubble boss. You have to ask {him}.', end: '“Last one.” One big blow, lid on, back on the shelf together.', say: 'More, please.' },
    speak: { in: 'puppets teddy crayon buttons', show: 'One puppet draws. The other takes its crayon. “Stop. I was using that.”', turn: 'Take {her} crayon with a cheeky face. Wait. Give it back the moment {she} says or shows anything.', swap: '{N} takes yours, and you use the words.', end: 'The puppets say sorry and share the pot.', say: 'I was using that.' },
    peers: { in: 'duplo ball post timer', show: 'You and another grown-up post one lid each. “My turn. Your turn.”', turn: 'Give each child half the lids. You only say whose turn it is.', swap: 'One child gives the turns out.', end: 'Empty the box together and count the lids.', say: 'My turn, your turn.' },
    solo: { in: 'jig timer first pack', show: 'Turn the timer over. “I’m getting a drink. Back when it’s empty.” Come back on time.', turn: 'Choose something {she} can already do. Go for one minute, then three, then five.', swap: '{She} turns the timer over and tells you to go.', end: 'Say what you saw. “You kept going while I was away.”', say: 'I can do it.' },
    job: { in: 'serve tea jug chart', show: 'Carry one cup with two hands, put it down, and say “One for Daddy.”', turn: 'Hand over the tray. Lay one place as the picture of what finished looks like.', swap: '{She} gives you the job and checks it.', end: 'Tick it on the job board. Same time tomorrow.', say: 'All done.' },
    feel: { in: 'hand faces teddy box', show: 'Look in the mirror and pull a sad face. “I’m sad. My ice cream fell.”', turn: 'Pick a card, copy the face together, and say the word.', swap: '{She} pulls a face and you guess.', end: 'Teddy chooses one thing from the calm box.', say: 'I feel…' },
    join: { in: 'three farm pics bag', show: 'Take out two spoons. “Big spoon. Little spoon.”', turn: '{She} takes one out. You add one word to whatever {she} says.', swap: '{She} hides an animal and gives you clues.', end: 'Put them to bed. “Night night, big cow.”', say: 'Big cow.' },
    story: { in: 'repeat bags blank torch', show: 'Take one thing out of the bag, then open the book and find it.', turn: 'Read it, stopping before the last word of the line that repeats.', swap: '{She} turns the pages and tells you what happens.', end: '{She} chooses which book sleeps on top.', say: 'And then…' },
    sound: { in: 'sbox shake stick rhyme', show: 'Shake one tin, then hunt for the one that matches.', turn: 'Eyes closed. Make a sound. Wait for the guess.', swap: '{She} makes the sound and you guess.', end: 'Tap out {her} name, then put the sticks to bed quietly.', say: 'Listen. What’s that?' },
    marks: { in: 'crayon roll tray sciss dough', show: 'Squash dough for two minutes. Then draw one long line. “Down, down, stop.”', turn: 'Big paper, whole arm. Copy whatever {she} draws.', swap: '{She} draws and you copy it, even the scribbles.', end: '{She} signs it any way {she} likes. Up on the board.', say: 'Down, down, stop.' },
    count: { in: 'count tins dice cloths', show: 'Move one shell into each hole and say one number for each.', turn: '“Can you give me three?” Then count them together.', swap: '{She} asks you, and you get one wrong on purpose.', end: 'Count them back into the box.', say: 'One, two, three. Three!' },
    sort: { in: 'farm nature tins jig', show: 'Put two leaves together and one stone apart. “These are the same.”', turn: 'Hand {her} the next one. “Where does it go?” Accept {her} reason.', swap: '{She} makes a rule and you work it out.', end: 'Sort everything back to its own tub by the photo.', say: 'Same. Different.' }
  };

  const RULES = [
    ['Put out about eight things', 'In a small study, toddlers with 4 toys played longer with each one, and in more ways, than with 16. Buy widely, show little, swap weekly.'],
    ['Keep the walls calm', 'In another small study, young children were off task more and learned less in a heavily decorated classroom. One board is enough.'],
    ['Buy two of what children fight over', 'Two sets for playing side by side. Then put one away when you want a reason to ask.'],
    ['Choose real things and real photographs', 'A real jug, a real drum, a lifelike cow, faces from your own family.'],
    ['Put it at {her} height', 'If {she} can reach it, {she} can choose it, carry it and put it back.'],
    ['Leave a gap for talking', 'One favourite in sight but out of reach. A lid that needs help. Then wait.'],
    ['Room for one friend, and for you', 'Three seats. The room works because of who sits in it.']
  ];
  const SAFE = [
    ['Fix every shelf to the wall', 'Even low ones. Children climb.'],
    ['Try the toilet-roll tube', 'Anything that fits inside is too small for under-threes.'],
    ['Find the label', 'New toys need a UKCA or CE mark. A second-hand toy without one is worth leaving.'],
    ['Check for recalls', 'Search the maker and model on GOV.UK before you pay.'],
    ['Batteries behind a screw', 'Especially button batteries. If one is swallowed, go to A&E at once.'],
    ['Look for the fire label', 'On second-hand sofas, beanbags and cushions. No label, no thanks.'],
    ['Wash, wipe, tighten', 'Before anything second-hand goes on the shelf.'],
    ['Leave old paint alone', 'Vintage toys can have lead in them. Good to look at, not to chew.']
  ];
  const NOT = [
    ['Water beads', 'The government’s safety office says to keep them out of homes with under-fives. Swallowed, they swell and can block the gut.'],
    ['Toys that do the talking', 'In one small study, parents and babies talked less with electronic toys than with books or blocks.'],
    ['Loose small magnets', 'Two swallowed magnets can tear the gut.'],
    ['Weighted blankets and vests', 'Not without an occupational therapist’s advice, and never for a baby.'],
    ['Sit-in baby walkers', 'They tip, and they don’t help walking.'],
    ['Used helmets, car seats and cot mattresses', 'You can’t see the damage.'],
    ['Whole classroom sets', 'You have one to three children, not thirty.'],
    ['Swings hung from a ceiling', 'Unless a joiner has checked the joist.']
  ];

  /* Where to get things. find: a search address, with the words added at the end */
  const SHOPS = {
    ikea: ['new', 'IKEA', 'https://www.ikea.com/gb/en/', 'Low shelves, trays, tables, easels, kitchens. The cheapest good room furniture. Ask about its second-hand corner.', 'https://www.ikea.com/gb/en/search/?q='],
    argos: ['new', 'Argos', 'https://www.argos.co.uk/', 'Same-day toys, gates, helmets, play sand.', 'https://www.argos.co.uk/search/'],
    works: ['new', 'The Works', 'https://www.theworks.co.uk/', 'Paper, pens, paint, glue and cheap books.'],
    hobby: ['new', 'Hobbycraft', 'https://www.hobbycraft.co.uk/', 'Clay, sewing, big rolls of paper.'],
    baker: ['new', 'Baker Ross', 'https://www.bakerross.co.uk/', 'Craft packs, aprons, blank books.'],
    dunelm: ['new', 'Dunelm', 'https://www.dunelm.com/', 'Rugs, cushions, curtains, beanbags.'],
    range: ['new', 'The Range', 'https://www.therange.co.uk/', 'Tubs, lidded boxes, craft.'],
    bq: ['new', 'B&Q', 'https://www.diy.com/', 'Wall fixings, builder’s tray, seeds, small spades.'],
    tesco: ['new', 'Your supermarket', 'https://www.tesco.com/', 'Flour, bubbles, pens, plants, first aid.'],
    amz: ['new', 'Amazon', 'https://www.amazon.co.uk/', 'Easy, but check who the real seller is. Many are outside the UK.', 'https://www.amazon.co.uk/s?k='],
    tts: ['edu', 'TTS', 'https://www.tts-group.co.uk/', 'Nursery supplier. Blocks, timers, percussion, maths. Look at the price with VAT.', 'https://www.tts-group.co.uk/search?q='],
    eyd: ['edu', 'Early Years Direct', 'https://www.earlyyearsdirect.com/', 'Mirrors, light panels, balance.'],
    kcs: ['edu', 'KCS', 'https://www.kcs.co.uk/', 'Light panels and classroom basics.'],
    hope: ['edu', 'Hope Education', 'https://www.hope-education.co.uk/', 'Wooden blocks, tables and chairs.'],
    ypo: ['edu', 'YPO', 'https://www.ypo.co.uk/', 'Sells several nursery brands in one place.'],
    cosy: ['edu', 'Cosy Direct', 'https://www.cosydirect.com/', 'Natural materials, outdoors, mud kitchens.'],
    comm: ['edu', 'Community Playthings', 'https://www.communityplaythings.co.uk/', 'The best-made wooden nursery furniture. Expensive new, so look for it second-hand.'],
    ee: ['edu', 'Early Excellence', 'https://earlyexcellence.com/', 'Whole room plans. Worth reading for ideas.'],
    ls: ['edu', 'Learning SPACE', 'https://learningspace.co.uk/', 'Sensory and additional needs.'],
    mak: ['edu', 'The Makaton Charity', 'https://makaton.org/', 'Free and paid sign cards.'],
    lbb: ['edu', 'Little Box of Books', 'https://uk.bookshop.org/shop/littleboxofbooks', 'Stories with Black, Asian and mixed-heritage heroes.'],
    letter: ['edu', 'Letterbox Library', 'https://www.letterboxlibrary.com/', 'Inclusive books, chosen for schools and families.'],
    mel: ['edu', 'Melanin Child Stories', 'https://www.melaninchildstories.co.uk/', 'Inclusive books, dolls and puzzles.'],
    mantra: ['edu', 'Mantra Lingua', 'https://uk.mantralingua.com/', 'Books in English and your language side by side.'],
    just: ['edu', 'Just Like Me Toys', 'https://justlikemetoys.co.uk/', 'Black dolls, boy dolls and clothes.'],
    kid: ['edu', 'The Kid Collective', 'https://thekidcollective.co.uk/collections/dolls', 'Miniland dolls in many skin tones.'],
    fbm: ['used', 'Facebook Marketplace', 'https://www.facebook.com/marketplace/', 'Best for big things near you: kitchens, tables, climbing frames. Pay when you collect.', 'https://www.facebook.com/marketplace/search/?query='],
    vin: ['used', 'Vinted', 'https://www.vinted.co.uk/', 'Best for bundles that post: bricks, books, puppets, animals.', 'https://www.vinted.co.uk/catalog?search_text='],
    ebay: ['used', 'eBay', 'https://www.ebay.co.uk/', 'Filter to “Used” and “Collection in person” for furniture.', 'https://www.ebay.co.uk/sch/i.html?LH_ItemCondition=3000&_nkw='],
    gum: ['used', 'Gumtree', 'https://www.gumtree.com/', 'Ex-nursery tables and chairs turn up often. Search “Community Playthings”.', 'https://www.gumtree.com/search?search_category=all&q='],
    pre: ['used', 'Preloved', 'https://www.preloved.co.uk/', 'Older classified site, good for furniture.'],
    wob: ['used', 'World of Books', 'https://www.worldofbooks.com/en-gb', 'Used children’s books, checked and posted.'],
    nct: ['used', 'NCT Nearly New Sales', 'https://www.nct.org.uk/support-us/fundraising-activities/buy-or-sell-nct-nearly-new-sale', 'Halls full of toys and books. One branch puts prices at a quarter to a third of new.'],
    lcm: ['used', 'The Little Children’s Market', 'https://www.thelittlechildrensmarket.co.uk/', 'Nearly new sales in leisure centres and schools, listed by county.'],
    whirli: ['used', 'Whirli', 'https://whirli.com/', 'Rent toys by the month and swap them, or buy used. A way to try before you buy.'],
    jp: ['auc', 'John Pye Auctions', 'https://www.johnpyeauctions.co.uk/', 'Shop returns, including children’s toys, most weeks. Online bidding.'],
    ncm: ['auc', 'NCM Auctions', 'https://www.ncmauctions.co.uk/', 'Clears closed schools and nurseries. This is where whole rooms go cheaply.'],
    bid: ['auc', 'BidSpotter', 'https://www.bidspotter.co.uk/', 'Many auction houses in one search. Try “nursery” and “school closure”.'],
    ibid: ['auc', 'i-bidder', 'https://www.i-bidder.com/', 'Returns and clearances from many houses.'],
    easy: ['auc', 'Easy Live Auction', 'https://www.easyliveauction.com/', 'Local salerooms online. Good for wooden toys and small furniture.'],
    simon: ['auc', 'Simon Charles', 'https://simoncharles.com/categories/baby', 'Regular baby and nursery auctions of returns.'],
    oxfam: ['char', 'Oxfam Online Shop', 'https://onlineshop.oxfam.org.uk/toys/category/toys', 'Second-hand toys and books, posted to you.'],
    bhf: ['char', 'British Heart Foundation', 'https://www.bhf.org.uk/shop', 'Furniture shops, plus an eBay shop. Electricals are tested.'],
    barn: ['char', 'Barnardo’s', 'https://www.barnardos.org.uk/shop', 'Shops full of children’s things.'],
    emm: ['char', 'Emmaus', 'https://emmaus.org.uk/', 'Big second-hand furniture shops that give people a home and work.'],
    reuse: ['char', 'Reuse Network', 'https://reuse-network.org.uk/', 'Finds furniture reuse charities near you.'],
    tip: ['char', 'Your council’s reuse shop', 'https://www.gov.uk/find-local-council', 'Many tips now have a shop at the gate. Look on your council’s recycling page.'],
    scr: ['char', 'Scrapstores', 'https://www.reusefuluk.org/directory', 'Clean leftovers from businesses: card, fabric, tubes, reels. Some need a membership.'],
    fg: ['free', 'Freegle', 'https://www.ilovefreegle.org/', 'Free things nearby. You can post what you want, too.'],
    fcy: ['free', 'Freecycle', 'https://www.freecycle.org/', 'The same idea, different neighbours.'],
    olio: ['free', 'Olio', 'https://olioapp.com/', 'Free things from people on your street.'],
    library: ['free', 'Your library', 'https://www.gov.uk/local-library-services', 'Books, rhyme time, and sometimes toys or story sacks to borrow.'],
    toylib: ['free', 'Toy libraries', 'https://www.gov.uk/find-family-hubs-children-centres', 'Ask your family hub or council. Borrow before you buy.'],
    dolly: ['free', 'Dolly Parton’s Imagination Library', 'https://imaginationlibrary.com/uk/', 'A free book each month until five, in the areas that take part.'],
    ff: ['free', 'Family Fund', 'https://www.familyfund.org.uk/', 'Grants for families on low incomes raising a disabled or seriously ill child. A diagnosis isn’t needed.']
  };
  const TYPES = [['free', 'Free, or to borrow', 'Look here first.'], ['char', 'Charities and reuse shops', 'Best for pans, baskets, books, jigsaws and furniture.'], ['used', 'Second-hand', 'Best for blocks, trains, kitchens and bikes. Look at it before you pay.'], ['auc', 'Auctions', 'Best for whole rooms from closed nurseries and schools.'], ['new', 'New, on the high street', 'For paper, paint, helmets and anything a baby will chew.'], ['edu', 'Nursery suppliers and specialists', 'Built to last. Some are set up for schools, so check they’ll sell to a home.']];
  const LINKS = { recall: 'https://www.gov.uk/product-safety-alerts-reports-recalls', used: 'https://www.gov.uk/guidance/consumer-products-buying-second-hand-goods', beads: 'https://www.gov.uk/product-safety-alerts-reports-recalls/product-safety-alert-water-beads-psa7' };
  /* Groups used in the item rows, so a row can say "any charity shop" */
  const GROUP = { char: ['char', 'Charity shops'], auc: ['auc', 'Auctions'], free: ['free', 'Free sites'], scrap: ['char', 'Scrapstores'], lib: ['free', 'Your library'] };

  const ITEMS = []; ZONES.forEach(z => Z[z[0]].forEach(r => ITEMS.push({ id: r[0], z: z[0], t: r[1], q: r[2], st: r[3], a: r[4], b: r[5], lo: r[6], hi: r[7], w: r[8], sh: r[9].split(' ').filter(Boolean), sk: r[10].split(' ').filter(Boolean), use: r[11], care: r[12], find: r[13] })));
  const byId = {}; ITEMS.forEach(x => { byId[x.id] = x; });
  /* Four steps instead of one huge list. The first buys were chosen because, with what's at home, they cover most of the activities. */
  const FIRST = 'straps shelf ledge rug table tubs mirror hand crayon pencil paper roll note glue tape bubbles puppets duplo cups ball timer jig farm repeat photo feelb rhyme serve cut jug pans step stick plant sweep'.split(' ');
  const STEPS = [['Gather', 'Things you probably have, can make, or can get free'], ['First buys', 'The few that cover most of the activities'], ['Build the room', 'The rest of a very good room'], ['Later', 'Treats, big things, and what a school-age child needs']];
  const step = x => x.st === 3 ? 3 : FIRST.includes(x.id) ? 1 : x.st === 1 && 'HMF'.includes(x.w) ? 0 : 2;
  const WAYS = { N: 'Buy new', U: 'Second-hand is fine', H: 'You may have it', M: 'Make it', F: 'Free' };
  /* What one item is likely to cost: new in the middle of the range, second-hand about a third of that, home and free nothing */
  const mid = x => (x.lo + x.hi) / 2, cost = (x, thrifty) => !thrifty ? mid(x) : x.w === 'N' ? mid(x) : x.w === 'U' ? mid(x) / 3 : x.lo;
  const round5 = n => Math.round(n / 5) * 5;
  const total = (l, thrifty) => round5(l.reduce((n, x) => n + cost(x, thrifty), 0));
  const forAct = id => (FOR[id] || '').split(' ').filter(Boolean).map(i => byId[i]).filter(Boolean);
  const small = x => /^Small parts/.test(x.care || '');
  const ages = x => { const y = n => n < 1 ? `${Math.round(n * 12)} months` : String(n).replace('.5', '½').replace('.8', '¾'); return x.a === 0 ? `birth to ${y(x.b)}` : x.a < 1 ? `${y(x.a)} to ${x.b < 1 ? y(x.b) : y(x.b) + (x.b === 1 ? ' year' : ' years')}` : `${y(x.a)} to ${y(x.b)}`; };
  window.KIT = { FIRST, STEPS, step, ZONES, ITEMS, byId, FOR, BOXES, RULES, SAFE, NOT, SHOPS, TYPES, LINKS, GROUP, WAYS, mid, cost, total, forAct, small, ages };
})();
