/* For the grown-up: a short lesson for each skill, and the library.
   Lessons are in the app's own words. Each check is [question, answers, which one is right, why]. */
(function () {
  'use strict';
  const L = {
    needs: { why: 'Asking works when there is a reason to ask and time to do it.', parts: [
      ['Make a small gap', 'Hand over three grapes, not the bowl. Put the lid on tight. A small gap gives {N} a reason to say something.'],
      ['Count to five', 'After you ask, stop. Look at {him} and count to five in your head. Most adults jump in after one second, and the chance goes.'],
      ['Give the word, then the thing', 'If no word comes, say it once yourself, “more, please”, and hand it over. {N} doesn’t have to repeat it to get it.']],
      slip: 'Holding something back until {she} say{s} it “properly”. That turns talking into a test. A look, a point or a sign counts.', say: 'More, please.',
      check: [['{N} points at the juice. What helps most?', ['Pour it quietly', 'Say “juice, please”, then pour it', 'Wait until {she} say{s} “juice”'], 1, 'You give the word at the moment it’s wanted, and asking still works.'],
        ['How long should you wait after a question?', ['About one second', 'About five seconds', 'Until {she} answer{s}'], 1, 'Five seconds gives time to think. After that, help.']] },
    speak: { why: 'Speaking up is easier when the words are ready before they’re needed.', parts: [
      ['Practise when it’s calm', 'Nobody learns new words in the middle of a squabble. Play it with teddy first: teddy takes the crayon, and you say “my turn”.'],
      ['Keep it to two words', '“My turn.” “Stop, please.” “Mine.” Short words are quick to find when feelings are big.'],
      ['Back {him} up', 'When {she} say{s} it for real, make it work. Help the other child give the toy back. That teaches {him} that words do something.']],
      slip: 'Solving it for {him} too fast. Stand close, wait a moment, then say the words with {him}.', say: 'My turn, please.',
      check: [['A cousin takes {N}’s crayon and {she} go{es} quiet. What first?', ['Get the crayon back yourself', 'Say “my turn, please” with {him}', 'Tell {him} to use {her} words'], 1, '“Use your words” doesn’t say which words. Saying them together does.'],
        ['When is the best time to practise “stop, please”?', ['During an argument', 'In a silly game with teddy', 'After a telling-off'], 1, 'Calm and playful is when new words stick.']] },
    peers: { why: 'Playing with others grows from turns with you, then turns with one friend.', parts: [
      ['Start with you', 'Roll a ball, build a tower, one brick each. Say whose turn it is every time: “my turn… your turn”.'],
      ['Then one other child', 'One friend is plenty, for about five minutes. Pick a game with a job for each: one pours, one stirs.'],
      ['Stop while it’s still nice', 'End before it goes wrong. A short happy game is one {she}’ll want again.']],
      slip: 'Asking {him} to share a favourite toy. Put the special ones away first and use things there are plenty of.', say: 'My turn… your turn.',
      check: [['What’s a good first game with another child?', ['Sharing {her} best doll', 'Rolling a ball to each other', 'A long board game'], 1, 'Turns are quick and clear, and nobody gives anything up.'],
        ['How many children to begin with?', ['One', 'Three or four', 'A whole party'], 0, 'One other child is enough to practise every part of it.']] },
    solo: { why: 'Children manage without you when they know you always come back.', parts: [
      ['Say what will happen', '“I’m getting the washing. I’ll be back when you’ve done two bricks.” Then come back when you said.'],
      ['Grow it slowly', 'Start with one minute in the next room. Add a minute when it’s easy. Five minutes is a big step.'],
      ['Always say goodbye', 'A short, cheerful goodbye with the same words each time. Slipping out makes {him} watch the door.']],
      slip: 'A long goodbye. It tells {him} there’s something to worry about.', say: 'I’m going… I’m coming back.',
      check: [['You need to leave the room. What do you do?', ['Slip out while {she}’{re} busy', 'Say when you’ll be back, then go', 'Wait until {she} settle{s}'], 1, 'Knowing when you’ll return is what makes it safe.'],
        ['{N} managed two minutes alone. What next?', ['Try twenty', 'Try three', 'Stop practising'], 1, 'Small steps keep it easy, so it keeps working.']] },
    job: { why: 'A real job tells a child “we need you”. That builds confidence better than praise alone.', parts: [
      ['Make it real', 'Handing out spoons, feeding the plant, finding the socks. If it didn’t matter, {she}’d know.'],
      ['Three steps, same order', 'Same job, same time, same three steps. After a week or two {she}’ll do it without asking.'],
      ['Say what {she} did', '“You gave everyone a cup.” That lasts longer than “good girl” or “good boy”.']],
      slip: 'Doing it again behind {him}. A wonky table is a fine table.', say: 'I need a helper.',
      check: [['Which is the better thing to say?', ['“Well done, clever you!”', '“You gave everyone a spoon.”', '“Be careful!”'], 1, 'It tells {him} exactly what went well, so {she} can do it again.'],
        ['The spoons are in the wrong places. Do you…', ['Fix them quietly', 'Thank {him} and eat', 'Show {him} the mistake'], 1, 'The pride matters more than the spoons.']] },
    feel: { why: 'A feeling with a name is easier to manage.', parts: [
      ['Name it as you see it', '“You’re cross. The tower fell.” Say it plainly, without trying to fix it at once.'],
      ['Use your own', '“I’m tired, so I’m going to sit down.” {She} learn{s} that grown-ups have feelings too, and what to do with them.'],
      ['Look for it in books', 'Stop at a face. “How does Bear feel?” It’s easier to talk about Bear than about {him}self.']],
      slip: 'Saying “you’re fine” when {she} {isnt}. It’s kind, but it tells {him} the feeling is wrong.', say: 'You’re cross. The tower fell.',
      check: [['{N} is crying because the biscuit broke. First?', ['“Don’t be silly”', '“You’re sad. It broke.”', 'Offer a new one quickly'], 1, 'Naming it first helps {him} calm. Then you can sort out the biscuit.'],
        ['Where is it easiest to talk about being angry?', ['In the middle of it', 'In a story, about someone else', 'At bedtime, about today’s row'], 1, 'A little distance makes a feeling easier to look at.']] },
    join: { why: 'Children learn longer sentences by hearing their own, made one word bigger.', parts: [
      ['Add one word', '{She} say{s} “dog”. You say “big dog”. {She} say{s} “big dog”. You say “big dog running”. That’s the whole method.'],
      ['Don’t correct, repeat', 'If {she} say{s} “him goed”, you say “yes, he went”. {She} hear{s} it right, and the chat keeps going.'],
      ['Say more, ask less', 'Try three comments for each question. “That’s a noisy bus” invites more than “what’s that?”']],
      slip: 'Turning every chat into questions with one right answer. It dries up fast.', say: 'Big dog running!',
      check: [['{N} says “red car”. You say…', ['“Say it in a sentence”', '“Fast red car!”', '“What colour is it?”'], 1, 'One more word, straight away, about the thing {she}’{re} looking at.'],
        ['{N} says “I falled”. You say…', ['“No, fell”', '“You fell! Ouch.”', 'Nothing'], 1, '{She} hear{s} the right word without being told {she} {was} wrong.']] },
    story: { why: 'It’s the talk around a book that helps most, more than the reading.', parts: [
      ['Leave the last word', 'Read a line you both know and stop before the end. Look at {him}. Wait.'],
      ['Follow {her} finger', 'If {she} want{s} to talk about the snail on page two for five minutes, that is the story tonight.'],
      ['Same book again', 'Hearing it ten times is how {she} get{s} to tell it {him}self. You’re allowed to be bored.']],
      slip: 'Racing to the end. Half a book with chat beats a whole one without.', say: 'The duck went in the…',
      check: [['{N} wants the same book for the ninth night. You…', ['Say no, choose a new one', 'Read it and stop before the last words', 'Read it faster'], 1, 'Knowing it well is what lets {him} finish it for you.'],
        ['{She} turn{s} three pages at once. You…', ['Go back', 'Talk about the page {she} chose', 'Stop for tonight'], 1, 'Following {her} interest keeps the talk going.']] },
    sound: { why: 'Hearing sounds in words comes before reading them.', parts: [
      ['Rhymes first', 'Sing the same few until {she} join{s} in, then leave the last word for {him}.'],
      ['Clap the beats', 'Clap names at the table. Say each beat slowly. Longer names are funnier.'],
      ['First sounds by ear', '“I spy something that starts with sss.” Make the sound, not the letter’s name.']],
      slip: 'Adding “uh” to sounds. Say “mmm”, not “muh”. It makes blending easier later.', say: 'Something that starts with sss.',
      check: [['Which is the clearer sound to say for “sun”?', ['“ess”', '“suh”', '“sss”'], 2, 'The pure sound slides straight into the word.'],
        ['What comes first?', ['Writing letters', 'Hearing rhymes', 'Reading words'], 1, 'Ears before eyes.']] },
    marks: { why: 'Writing starts in the shoulder and the fingers, long before letters.', parts: [
      ['Big before small', 'Paint the fence with water. Draw in flour. Big arms first, then little hands.'],
      ['Short, fat, broken', 'Chunky chalk and broken crayons make fingers hold the right way without being told.'],
      ['Lines, then letters', 'Down, across, round, cross, square, slopes. When those are easy, start with the first letter of {her} name.']],
      slip: 'Tracing on a tablet for long. In one study a pencil taught letters better.', say: 'Round and round… and stop.',
      check: [['Which helps a good grip most?', ['A long thin pencil', 'A short bit of chalk', 'A finger on a screen'], 1, 'There’s only room for the right fingers.'],
        ['Which comes before letters?', ['Copying a cross and a circle', 'Writing on lines', 'Joining up'], 0, 'Letters are made of those shapes.']] },
    count: { why: 'Counting isn’t only saying the numbers. It’s one touch for each thing.', parts: [
      ['Touch and move', 'Move each grape as you count it. One touch, one number.'],
      ['Ask “how many?”', 'After counting, ask how many there are altogether. The last number is the answer, and that takes time to learn.'],
      ['Small numbers, lots of ways', 'Three spoons, three claps, three stairs. Knowing three well beats reaching twenty by heart.']],
      slip: 'Rushing on to bigger numbers because {she} can recite them.', say: 'One… two… three. Three grapes!',
      check: [['{N} counts five cars, then counts again when you ask “how many?” That means…', ['{She} can’t count', '{She}’{re} still learning that the last number is the total', '{She} {is} bored'], 1, 'It’s a normal step. Say it for {him}: “five cars!”'],
        ['Best number practice for a three-year-old?', ['Reciting to 100', 'Giving everyone two biscuits', 'Number worksheets'], 1, 'Real things, small numbers, a reason to count.']] },
    sort: { why: 'Sorting and patterns are early maths, and the washing pile is full of them.', parts: [
      ['Two piles', 'Big socks here, little socks there. Say the word as each one lands.'],
      ['Let {him} choose the rule', 'If {she} sort{s} by “ones I like”, that’s a rule. Ask {him} to tell you it.'],
      ['Make a pattern', 'Fork, spoon, fork, spoon… then stop. “What’s next?”']],
      slip: 'Putting it right. Ask “why does this one go here?” first. There’s often a good reason.', say: 'Fork, spoon, fork… what’s next?',
      check: [['{N} puts a red car with the apples. You…', ['Move it', 'Ask why it goes there', 'Say “wrong pile”'], 1, 'Red things together is a perfectly good rule.'],
        ['Which is a pattern?', ['Clap, stamp, clap, stamp', 'Ten claps', 'A pile of spoons'], 0, 'It repeats, so you can guess what comes next.']] }
  };

  /* The library. k: Read, Watch or Listen. s: skills it helps, best first. m: minutes, about. yt: a YouTube video, played on its own screen.
     tools/links.py opens every link on GitHub's machines. ck is the day it last opened. */
  const NLT = 'Words for Life, National Literacy Trust', SH = 'Singing Hands';
  const LIB = [
    { id: 'nhs35', k: 'Read', t: 'Learning conversations: 3 to 5 years', by: 'NHS Best Start in Life', u: 'https://www.nhs.uk/best-start-in-life/toddler/learning-to-talk/learning-conversations-and-telling-stories-3-to-5-years/', s: ['join', 'speak', 'story', 'count'], m: 5, n: 'Everyday ways to get a chat going, with two short films.' },
    { id: 'slu34', k: 'Read', t: 'What to expect at 3 to 4 years', by: 'Speech and Language UK', u: 'https://speechandlanguage.org.uk/help-for-families/ages-and-stages/3-4-years/', s: ['join', 'needs', 'speak'], m: 5, n: 'What most children can do by four, and who to ask if you’re unsure.' },
    { id: 'biling', k: 'Read', t: 'Talking to your child in different languages', by: 'Peterborough City Council', u: 'https://www.peterborough.gov.uk/children-and-families/family-hubs/speech-and-language-development/talking-to-your-child-in-different-languages', s: ['join', 'needs'], m: 4, n: 'Why your home language helps, with tips.' },
    { id: 'sep', k: 'Read', t: 'Separation and independence', by: 'Health for Under 5s, NHS', u: 'https://healthforunder5s.co.uk/sections/toddler/separation-and-independence/', s: ['solo', 'peers'], m: 4, n: 'Goodbyes, short practice times apart, and settling at nursery.' },
    { id: 'feelbk', k: 'Read', t: 'Reading about feelings', by: NLT, u: 'https://wordsforlife.org.uk/activities/reading-about-feelings/', s: ['feel', 'story'], m: 3, n: 'Questions to ask about the faces in a book.' },
    { id: 'actout', k: 'Read', t: 'Act out a favourite story', by: NLT, u: 'https://wordsforlife.org.uk/activities/act-out-favourite-story/', s: ['story', 'feel', 'join'], m: 3, n: 'Turn a book you know into a game.' },
    { id: 'ownstory', k: 'Read', t: 'Make up your own story', by: NLT, u: 'https://wordsforlife.org.uk/activities/make-your-own-story/', s: ['story', 'join'], m: 3, n: 'Start from {her} toys and see where it goes.' },
    { id: 'numbers', k: 'Read', t: 'Learning about numbers', by: NLT, u: 'https://wordsforlife.org.uk/activities/looking-numbers/', s: ['count', 'sort'], m: 3, n: 'Counting on the stairs, at the table and outside.' },
    { id: 'countbk', k: 'Read', t: 'Books for numbers and counting', by: NLT, u: 'https://wordsforlife.org.uk/activities/early-years-books-to-support-numbers-and-counting/', s: ['count', 'story'], m: 4, n: 'Includes Baby Goes to Market by Atinuke. Try your library.' },
    { id: 'fishrh', k: 'Read', t: 'One, Two, Three, Four, Five', by: NLT, u: 'https://wordsforlife.org.uk/activities/one-two-three-four-five/', s: ['sound', 'count'], m: 2, n: 'A counting rhyme to sing together.' },
    { id: 'zoom', k: 'Read', t: 'Zoom, Zoom, Zoom', by: NLT, u: 'https://wordsforlife.org.uk/activities/zoom-zoom-zoom-nursery-rhyme-lyrics', s: ['sound', 'count'], m: 2, n: 'Pause before blast-off and wait for {him}.' },
    { id: 'outside', k: 'Read', t: 'Activities to try outside', by: NLT, u: 'https://wordsforlife.org.uk/activities/activities-try-outside/', s: ['marks', 'story', 'join'], m: 3, n: 'Big marks with sticks, scarves and boots.' },
    { id: 'songtip', k: 'Read', t: 'Stories, songs and rhymes: top tips', by: 'BookTrust', u: 'https://www.booktrust.org.uk/resources/find-resources/top-tips-for-engaging-young-children-with-stories-songs-and-rhymes/', s: ['sound', 'story'], m: 5, n: 'Choosing a few and doing them often.' },
    { id: 'countlist', k: 'Read', t: 'Counting books to borrow', by: 'BookTrust', u: 'https://www.booktrust.org.uk/book-recommendations/booklists/counting-books/', s: ['count', 'sort', 'story'], m: 4, n: 'Chosen by age. Includes 100 Goats and Granny!' },
    { id: 'makread', k: 'Read', t: 'First Makaton signs', by: 'Whittington Health NHS', u: 'https://www.whittington.nhs.uk/default.asp?c=44964', s: ['needs', 'speak'], m: 4, n: 'Which signs to start with and how to use them. Always say the word too.' },
    { id: 'prewrite', k: 'Read', t: 'Hand skills and early marks', by: 'Evelina London, NHS', u: 'https://www.evelinalondon.nhs.uk/resources/patient-information/OT-pre-school-age-resource-pack.pdf', s: ['marks', 'job'], m: 10, n: 'A PDF pack with activity sheets. It opens in your browser.' },
    { id: 'tennis', k: 'Watch', t: 'Play talking tennis with me', by: 'Greater Manchester, with BBC clips', u: 'https://greatermanchester-ca.gov.uk/what-we-do/children-and-young-people/greater-manchester-school-readiness/families/greater-manchester-gm-10-top-tips/greater-manchester-10-top-tips-for-talking/tip-7', s: ['peers', 'speak', 'join'], m: 4, n: 'Say something, then leave lots of time.' },
    { id: 'playsing', k: 'Watch', t: 'Play, sing and look at books together', by: 'Greater Manchester, with BBC clips', u: 'https://greatermanchester-ca.gov.uk/what-we-do/children-and-young-people/greater-manchester-school-readiness/families/greater-manchester-gm-10-top-tips/greater-manchester-10-top-tips-for-talking/tip-5', s: ['story', 'sound', 'join'], m: 4, n: 'Following {her} lead, with short clips.' },
    { id: 'turnbbc', k: 'Watch', t: 'Blowing raspberries', by: 'BBC Tiny Happy People', u: 'https://www.bbc.co.uk/tiny-happy-people/articles/zhhxhbk', s: ['peers', 'speak'], m: 4, n: 'A quick, silly sound game, made with children with extra needs in mind.' },
    { id: 'myturn', k: 'Watch', t: 'My turn, your turn', by: 'BBC Tiny Happy People', u: 'https://www.bbc.co.uk/tiny-happy-people/my-turn-your-turn/z7jnhbk', s: ['peers', 'speak'], m: 3, n: 'Filmed with a younger child, but the game is the same.' },
    { id: 'super', k: 'Watch', t: 'Super Communicator films', by: 'Newcastle University and the BBC', u: 'https://research.ncl.ac.uk/elim-i/elim-i/elim-imeasureandinterventionresources/bbctinyhappypeoplevideos/', s: ['join', 'needs', 'story', 'solo'], m: 6, n: 'Nine tips, each filmed in an ordinary home.' },
    { id: 'readalong', k: 'Watch', t: 'Storybooks to share on screen', by: 'BookTrust', u: 'https://www.booktrust.org.uk/how-we-help/have-fun-at-home/storybooks-and-games/', s: ['story', 'solo', 'feel'], m: 6, n: 'Owl Babies is a good one for goodbyes. Watch it together.' },
    { id: 'shplease', k: 'Watch', t: 'Please and Thank You, signed', by: SH, yt: 'iYebbFO9w5I', s: ['needs', 'speak'], m: 3, n: 'A family signing the song at home.' },
    { id: 'shgreet', k: 'Watch', t: 'Makaton greetings', by: SH, yt: 'kcEj_MMHabo', s: ['peers', 'speak', 'needs'], m: 3, n: 'Signs for hello, friends and names.' },
    { id: 'shmore', k: 'Watch', t: 'The More We Get Together, signed', by: SH, yt: 'jpKwmpgSbKw', s: ['peers', 'sound'], m: 3, n: 'A hello song to sing and sign.' },
    { id: 'shhelp', k: 'Watch', t: 'People who help us, signed', by: SH, yt: 'WAx9Iv_cnXk', s: ['job', 'join'], m: 3, n: 'Good beside the nursery theme.' },
    { id: 'happybaby', k: 'Listen', t: 'Speech development in children', by: 'The Happy Baby Podcast', u: 'https://shows.acast.com/the-happy-baby-podcast/episodes/speech-development-in-children', s: ['join', 'needs', 'sound'], m: 30, g: 1, n: 'A speech and language therapist on play, rhymes and screens.' },
    { id: 'toptalk', k: 'Listen', t: 'Top tips for talking', by: 'School Life Unpacked', u: 'https://www.buzzsprout.com/2471666/episodes/18058067-top-tips-for-talking', s: ['join', 'speak'], m: 20, g: 1, n: 'For parents, from people who work in schools.' },
    { id: 'eytog', k: 'Listen', t: 'The Early Years Together', by: 'University of Sussex', u: 'https://rss.com/podcasts/the-early-years-together', s: ['peers', 'feel', 'solo', 'join'], m: 30, g: 1, n: 'Research and practice, one topic at a time. Pick an episode.' },
    { id: 'bright5', k: 'Listen', t: 'Five tips for speech and language', by: 'Bright Horizons', u: 'https://www.brighthorizons.co.uk/family-zone/family-resources/podcasts/early-years-podcast-episode-5-speech-and-language', s: ['join', 'needs'], m: 15, g: 1, n: 'Has the words written out, so Listen can read it to you.' }
  ];
  LIB.forEach(x => { if (x.yt) x.u = 'https://www.youtube.com/watch?v=' + x.yt; });

  /* What the app is built on, and how sure we can be. */
  const EV = [
    ['Strong', 'Talking back and forth', 'Coaching parents to take turns in conversation raised children’s language in controlled trials. So every activity has a pause in it.', 'Ferjan Ramírez and colleagues, 2020. Romeo and colleagues, 2021.'],
    ['Strong', 'UK screen advice for ages two to five', 'No more than an hour a day, none at meals or in the hour before bed, and watch together. So the games close at those times.', 'UK government guidance, March 2026.'],
    ['Good', 'Three prompts a week', 'In a trial of texts to parents, three a week changed more than one or five, and more messages made more parents stop. So the plan is three a week on one skill.', 'Cortes, Fricke, Loeb and Song, 2021.'],
    ['Good', 'Matching the child’s own level', 'Personal prompts beat general ones, mostly for children who were well above or below average. So a check-in moves each skill up or down.', 'Doss, Fahle, Loeb and York, 2019.'],
    ['Good', 'Sharing books, often', 'Training parents to share picture books helped children’s speech, and small doses did little. Another review found smaller gains. So there is a story prompt every night.', 'Dowdall and colleagues, 2020. Noble and colleagues, 2019.'],
    ['Good', 'Pencil and paper for letters', 'Children who practised letters with a pencil recognised them better than those who typed. A stylus on glass did worst. So tracing is one go, then paper.', 'Mayer and colleagues, 2020.'],
    ['Good', 'Real photographs', 'Very young children carry a new word from page to real life more easily from photographs than from cartoons.', 'Ganea and colleagues, 2008. Simcock and DeLoache, 2006.'],
    ['Early', 'Prompts that tell you what to say', 'Conversation prompts built into e-books get adults talking more and better. Whether that lifts children’s own language is less certain.', 'Mathers and colleagues, University of Oxford.'],
    ['Early', 'Home language', 'In a small study of children learning English in early years settings, those who kept using their home language settled into English best.', 'Teanga, 2019.'],
    ['Early', 'Fewer things out at once', 'In a study of 36 toddlers, four toys in the room led to longer and more varied play than sixteen. So the learning room shows about eight things and rests the others.', 'Dauch and colleagues, 2018.'],
    ['Early', 'Calm walls', 'In a small study in a pretend classroom, five-year-olds were off task more and learned less when the walls were covered in displays. So one board is enough.', 'Fisher, Godwin and Seltman, 2014.'],
    ['Early', 'Quiet toys', 'With 26 parents and babies, electronic toys led to fewer words and fewer turns than blocks and books. So the room list has almost nothing that talks.', 'Sosa, 2016.'],
    ['Left out', 'Online parent groups', 'A large independent UK trial of a similar app found no overall gain in language, though some longer-term signs were better. Groups would also mean sharing other families’ details.', 'Education Endowment Foundation, EasyPeasy.'],
    ['Left out', 'A score for the child', 'Nothing in the app says a child is behind. The ring counts what you did together this week. Steps show where to start, not how good anyone is.', 'A choice, not a study.']
  ];
  window.LESSONS = L; window.LIBRARY = LIB; window.EVIDENCE = EV;
})();
