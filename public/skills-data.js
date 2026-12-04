// skills-data.js — Reading Skills Coach: the 13 grade-4 FAST ELA Reading skills (B.E.S.T. benchmarks).
// Order of SKILLS = default "work on this first" order: vocabulary and summarizing first (they unlock everything
// else), then the rest. skills-literary.js and skills-informational.js add the passage rounds (SKILL_ROUNDS).
// Banks (mode 'bank') draw a fresh random mix of `draw` questions every time. scripts/check.js validates all of it.
// Wording in **double stars** is shown in bold. `why` is shown only AFTER a question is finished (never before).
window.SKILL_CATEGORIES = [
  { id: 'rp',  label: 'Reading Prose & Poetry',             emoji: '📖' },
  { id: 'ri',  label: 'Reading Informational Text',         emoji: '📰' },
  { id: 'rgv', label: 'Reading Across Genres & Vocabulary', emoji: '🔤' }
];

window.SKILLS = [
  { id: 'context-clues', cat: 'rgv', code: 'ELA.4.V.1.3', mode: 'bank', draw: 8, emoji: '🔎', title: 'Context Clues',
    kid: 'Figure out a tricky word by using the words around it.',
    tips: ['Find the tricky word and read the whole sentence.', 'Read the sentence before and after it, too.', 'Look for a clue: a word that means the same, an opposite, an example, or a definition.', 'Put your answer in place of the tricky word. Does the sentence still make sense?'] },
  { id: 'summarize', cat: 'rgv', code: 'ELA.4.R.3.2', mode: 'passages', emoji: '📝', title: 'Summarizing',
    kid: 'Tell the most important parts of a text in a few short sentences.',
    tips: ['Ask: Who or what is this about?', 'Ask: What are the big things that happen or the big ideas?', 'Leave out small details, your opinions, and things that are not in the text.', 'A good summary is short and keeps the order of the main parts.'] },
  { id: 'compare-accounts', cat: 'rgv', code: 'ELA.4.R.3.3', mode: 'passages', emoji: '🔀', title: 'Comparing Two Accounts',
    kid: 'Compare two tellings of the same event: a firsthand one and a secondhand one.',
    tips: ['Firsthand (primary) = written by someone who was there, using “I” or “we”.', 'Secondhand (secondary) = written later by someone who was not there, using “they”.', 'Make two lists: what is the SAME and what is DIFFERENT.', 'Ask: who is telling it, and how do they know?'] },
  { id: 'text-features', cat: 'ri', code: 'ELA.4.R.2.1', mode: 'passages', emoji: '🧭', title: 'Text Features & Structure',
    kid: 'Use headings, captions, and bold words, and spot how the writing is organized.',
    tips: ['Headings tell you what a section is about. Captions explain a picture. Bold words are important and are usually explained.', 'Sequence = steps or events in order (first, next, then, finally).', 'Problem/solution = a problem is described, then a fix (problem, so, solution).', 'Description = details that tell what something is like.'] },
  { id: 'figurative', cat: 'rgv', code: 'ELA.4.R.3.1', mode: 'bank', draw: 8, emoji: '🎨', title: 'Figurative Language',
    kid: 'Understand words that mean something different from the exact words.',
    tips: ['Ask: does the exact meaning make sense? If not, it is figurative.', 'Simile compares with “like” or “as”. Metaphor says one thing IS another.', 'Personification gives human actions to things. Hyperbole is a big exaggeration. An idiom is a saying with a special meaning.', 'Ask: what picture or feeling does this give me?'] },
  { id: 'narrator', cat: 'rp', code: 'ELA.4.R.1.3', mode: 'passages', emoji: '🗣️', title: 'Narrator & Point of View',
    kid: 'Know who is telling the story and how that changes what we learn.',
    tips: ['First person: the narrator is IN the story and says “I” and “me”.', 'Third person: the narrator is outside the story and says “he”, “she”, and “they”.', 'A character’s perspective is what THEY think and feel. It can be different from the narrator’s.', 'Ask: what can this narrator see and know?'] },
  { id: 'word-parts', cat: 'rgv', code: 'ELA.4.V.1.2', mode: 'bank', draw: 8, emoji: '🧩', title: 'Word Parts: Prefixes, Suffixes & Roots',
    kid: 'Use the parts of a word to work out what it means.',
    tips: ['Cover up the beginning (prefix) and the ending (suffix) to find the base word or root.', 'Prefixes: un- / dis- / in- / non- = not; re- = again; pre- = before; mis- = wrongly.', 'Suffixes: -ful = full of; -less = without; -able = can be done; -er / -or = person who.', 'Roots: bio = life, geo = earth, graph = write, port = carry, rupt = break, dict = say, spect = see, aud = hear, tele = far.'] },
  { id: 'claim-evidence', cat: 'ri', code: 'ELA.4.R.2.4', mode: 'passages', emoji: '⚖️', title: 'Claims & Evidence',
    kid: 'Find what the author wants you to believe and the proof they give.',
    tips: ['The claim is the big point the author wants you to agree with.', 'Reasons explain WHY. Evidence (facts, numbers, studies, examples) proves the reasons.', 'An opinion alone is not evidence. Look for facts you could check.', 'Ask: which sentence proves this?'] },
  { id: 'poetry', cat: 'rp', code: 'ELA.4.R.1.4', mode: 'passages', emoji: '🎵', title: 'Poetry: Rhyme & Structure',
    kid: 'See how rhyme, lines, and stanzas help a poem sound and mean something.',
    tips: ['A stanza is a group of lines, like a paragraph in a poem.', 'Rhyming words end with the same sound (glass / grass). Say the line endings out loud.', 'Haiku = 3 lines (5, 7, 5 syllables). Limerick = 5 funny lines (AABBA). Free verse = no rhyme.', 'Ask: how does the sound or shape make me feel or picture something?'] },
  { id: 'central-idea', cat: 'ri', code: 'ELA.4.R.2.2', mode: 'passages', emoji: '🎯', title: 'Central Idea & Details',
    kid: 'Find the big idea and the details that back it up.',
    tips: ['Ask: what is the WHOLE text mostly about?', 'The central idea might be stated or you may have to figure it out from the details.', 'Details that support it help explain or prove it. Details that do not are extras.', 'A good title usually matches the central idea.'] },
  { id: 'author-perspective', cat: 'ri', code: 'ELA.4.R.2.3', mode: 'passages', emoji: '💭', title: 'Author’s Perspective',
    kid: 'Figure out how the author feels about a topic and how you can tell.',
    tips: ['Look for feeling words (terrible, wonderful, smart choice).', 'Look for what the author asks you to do.', 'Ask: is the author for or against the topic?', 'Prove it with the author’s exact words.'] },
  { id: 'plot', cat: 'rp', code: 'ELA.4.R.1.1', mode: 'passages', emoji: '🎬', title: 'Plot: Setting, Events & Conflict',
    kid: 'Track where and when a story happens, the problem, and how it gets solved.',
    tips: ['Setting = where and when. Conflict = the problem.', 'Events happen in order. Ask: what happened because of what?', 'The turning point is the most exciting or important event.', 'Notice how the character changes from beginning to end.'] },
  { id: 'theme', cat: 'rp', code: 'ELA.4.R.1.2', mode: 'passages', emoji: '💡', title: 'Theme',
    kid: 'Find the big message or lesson of a story.',
    tips: ['The theme is a lesson that could be true for lots of people, not just the characters.', 'Ask: what did the character learn?', 'Look for details that build the lesson: what the characters say, do, and how they change.', 'Say it as a full sentence: “It is important to …”'] }
];

window.SKILL_ROUNDS = window.SKILL_ROUNDS || {};

// ── Context clues (word meaning from the sentence, plus multiple-meaning words) ─────────────────────
window.SKILL_ROUNDS['context-clues'] = [{ title: 'Mixed practice', bank: [
  { text: 'The desert was **arid**. It had no rain for months, and the ground was dry and cracked.', q: 'What does **arid** mean?', options: ['very dry', 'full of flowers', 'cold and icy', 'very crowded'], answer: 0, why: 'The next sentence says “no rain” and “dry and cracked”. Those clues tell you arid means very dry.' },
  { text: 'Mia was **reluctant** to jump into the cold lake. She stood at the edge and did not want to go in.', q: 'What does **reluctant** mean?', options: ['excited', 'unwilling', 'tired', 'angry'], answer: 1, why: '“Stood at the edge and did not want to go in” shows she was unwilling.' },
  { text: 'The **enormous** whale was as big as a school bus.', q: 'What does **enormous** mean?', options: ['very quiet', 'very old', 'very large', 'very fast'], answer: 2, why: '“As big as a school bus” is the clue. Enormous means very large.' },
  { text: 'Dad said the soup was **bland**. It needed salt, pepper, and some spice.', q: 'What does **bland** mean?', options: ['too hot', 'not much flavor', 'very sweet', 'burned'], answer: 1, why: 'If it “needed salt, pepper, and some spice”, it has little flavor.' },
  { text: 'After the long hike, the campers were **exhausted**. They fell asleep the moment they lay down.', q: 'What does **exhausted** mean?', options: ['very tired', 'very hungry', 'very happy', 'very lost'], answer: 0, why: 'Falling asleep right away shows they were very tired.' },
  { text: 'Her brother is bold, but Ana is **timid**. She is afraid to try new things.', q: 'What does **timid** mean?', options: ['silly', 'strong', 'shy and easily scared', 'rude'], answer: 2, why: 'The word “but” shows a contrast with bold, and “afraid to try new things” explains it.' },
  { text: 'The **frigid** wind made us shiver, and ice formed on the windows.', q: 'What does **frigid** mean?', options: ['very cold', 'very warm', 'very loud', 'very gentle'], answer: 0, why: 'Shivering and ice are clues that frigid means very cold.' },
  { text: 'The scientist **examined** the rock closely. She looked at every part of it with a magnifying glass.', q: 'What does **examined** mean?', options: ['threw away', 'looked at carefully', 'painted', 'broke apart'], answer: 1, why: 'The second sentence explains it: she looked at every part with a magnifying glass.' },
  { text: 'The twins are **identical**. They look exactly alike.', q: 'What does **identical** mean?', options: ['exactly the same', 'very different', 'much older', 'not related'], answer: 0, why: 'The sentence defines it for you: “They look exactly alike.”' },
  { text: 'The farmer was **delighted** when it finally rained. He smiled and danced in the field.', q: 'What does **delighted** mean?', options: ['worried', 'bored', 'very happy', 'sleepy'], answer: 2, why: 'Smiling and dancing are clues that he was very happy.' },
  { text: 'Leo’s room was **cluttered**. Toys, books, and clothes were piled everywhere.', q: 'What does **cluttered** mean?', options: ['clean and neat', 'messy and full of things', 'dark and quiet', 'empty'], answer: 1, why: '“Piled everywhere” shows the room was messy and full of things.' },
  { text: 'The loud thunder made the puppy **cower** under the bed. He was shaking with fear.', q: 'What does **cower** mean?', options: ['bark loudly', 'run away happily', 'shrink back in fear', 'fall asleep'], answer: 2, why: 'Hiding under the bed and shaking with fear are the clues.' },
  { text: 'The castle was **ancient**. It was more than a thousand years old.', q: 'What does **ancient** mean?', options: ['brand new', 'very old', 'very tall', 'very small'], answer: 1, why: '“More than a thousand years old” tells you ancient means very old.' },
  { text: 'Clean water can be **scarce** in the desert. People may walk for miles to find even a little.', q: 'What does **scarce** mean?', options: ['easy to find', 'dirty', 'hard to find', 'too cold'], answer: 2, why: 'Walking for miles to find a little water shows it is hard to find.' },
  { text: 'The fisherman sat on the river **bank** and waited for a bite.', q: 'Which meaning of **bank** fits this sentence?', options: ['a place that keeps money', 'the land beside a river', 'to tilt an airplane', 'a row of lockers'], answer: 1, why: '“River” and “fisherman” are clues. Here bank means the land beside a river.' },
  { text: 'Dad asked me to **pitch** the tent before it got dark.', q: 'Which meaning of **pitch** fits this sentence?', options: ['to throw a ball', 'how high or low a sound is', 'to set up', 'a sticky black tar'], answer: 2, why: 'You pitch (set up) a tent. The word “tent” is the clue.' },
  { text: 'The **bat** flew out of the cave at dusk.', q: 'Which meaning of **bat** fits this sentence?', options: ['a flying animal', 'a wooden stick used in baseball', 'to blink quickly', 'a type of net'], answer: 0, why: '“Flew out of the cave” shows it is the animal.' },
  { text: 'The **seal** on the envelope was broken, so I knew someone had opened it.', q: 'Which meaning of **seal** fits this sentence?', options: ['a sea animal', 'something that closes a package tightly', 'a ball that bounces', 'a loud noise'], answer: 1, why: '“On the envelope” and “opened it” show it means something that closes.' },
  { text: 'After the rain, water began to **run** down the hill.', q: 'Which meaning of **run** fits this sentence?', options: ['to move fast on foot', 'to flow', 'to operate a machine', 'to be in charge of'], answer: 1, why: 'Water cannot jog. Down the hill, run means flow.' },
  { text: 'The **light** backpack was easy to carry, even on the long walk.', q: 'Which meaning of **light** fits this sentence?', options: ['not heavy', 'bright', 'to set on fire', 'a pale color'], answer: 0, why: '“Easy to carry” is the clue. Light means not heavy.' }
] }];

// ── Word parts: prefixes, suffixes, Greek and Latin roots ───────────────────────────────────────────
window.SKILL_ROUNDS['word-parts'] = [{ title: 'Mixed practice', bank: [
  { q: 'The prefix **un-** means “not”. What does **unhappy** mean?', options: ['very happy', 'not happy', 'happy again', 'happy before'], answer: 1, why: 'un- (not) + happy = not happy.' },
  { q: 'The prefix **re-** means “again”. What does **rebuild** mean?', options: ['build again', 'not build', 'build before', 'build badly'], answer: 0, why: 're- (again) + build = build again.' },
  { q: 'The prefix **dis-** means “not” or “the opposite of”. What does **disagree** mean?', options: ['agree strongly', 'agree again', 'not agree', 'agree first'], answer: 2, why: 'dis- (not) + agree = not agree.' },
  { q: 'The prefix **pre-** means “before”. What does **preview** mean?', options: ['view again', 'a look before', 'not see', 'see too much'], answer: 1, why: 'pre- (before) + view = to view something before.' },
  { q: 'The prefix **mis-** means “wrongly”. What does **misspell** mean?', options: ['spell again', 'spell wrongly', 'not spell', 'spell before'], answer: 1, why: 'mis- (wrongly) + spell = spell wrongly.' },
  { q: 'The suffix **-less** means “without”. What does **hopeless** mean?', options: ['full of hope', 'without hope', 'hope again', 'a person who hopes'], answer: 1, why: '-less (without) means hopeless is without hope.' },
  { q: 'The suffix **-ful** means “full of”. What does **careful** mean?', options: ['without care', 'full of care', 'care again', 'not caring'], answer: 1, why: '-ful (full of) means careful is full of care.' },
  { q: 'The suffix **-able** means “can be done”. What does **washable** mean?', options: ['can be washed', 'cannot be washed', 'wash again', 'a person who washes'], answer: 0, why: 'wash + -able = able to be washed.' },
  { q: 'The suffix **-er** can mean “a person who”. What is a **teacher**?', options: ['a place to learn', 'a person who teaches', 'a thing taught', 'to teach again'], answer: 1, why: 'teach + -er = a person who teaches.' },
  { q: 'The suffix **-ness** means “the state of being”. What does **kindness** mean?', options: ['not kind', 'being kind', 'kind again', 'a kind person'], answer: 1, why: 'kind + -ness = the state of being kind.' },
  { q: 'The root **bio** means “life” and **graph** means “write”. What is a **biography**?', options: ['a story about a person’s life', 'a map of the earth', 'a tool for measuring heat', 'a picture of a plant'], answer: 0, why: 'bio (life) + graph (write) = a written account of a life.' },
  { q: 'The root **geo** means “earth”. **Geology** is the study of ____.', options: ['the stars', 'animals', 'the earth', 'the weather'], answer: 2, why: 'geo (earth) + -logy (study of) = the study of the earth.' },
  { q: 'The root **port** means “carry”. What does **transport** mean?', options: ['carry from place to place', 'carry nothing', 'break apart', 'write down'], answer: 0, why: 'trans- (across) + port (carry) = carry across.' },
  { q: 'The root **rupt** means “break”. What does **interrupt** mean?', options: ['to break in', 'to build up', 'to listen closely', 'to write again'], answer: 0, why: 'inter- (between) + rupt (break) = to break in.' },
  { q: 'The root **dict** means “say”. What does it mean to **dictate** a message?', options: ['to say it out loud for someone to write', 'to read it silently', 'to throw it away', 'to draw it'], answer: 0, why: 'dict (say) is in dictate: you say the words out loud.' },
  { q: 'The root **spect** means “see”. A **spectator** is a person who ____.', options: ['plays the game', 'watches', 'sells tickets', 'cleans up'], answer: 1, why: 'spect (see) + -or (person) = a person who watches.' },
  { q: 'The root **aud** means “hear”. An **audience** is a group of people who ____.', options: ['sing', 'listen', 'build', 'run'], answer: 1, why: 'aud (hear) is in audience: people who come to hear.' },
  { q: 'The root **tele** means “far” and **scope** means “see”. What is a **telescope** used for?', options: ['seeing things far away', 'hearing small sounds', 'measuring heat', 'writing letters'], answer: 0, why: 'tele (far) + scope (see) = a tool to see far away.' },
  { q: 'The root **therm** means “heat”. A **thermometer** measures ____.', options: ['sound', 'temperature', 'weight', 'distance'], answer: 1, why: 'therm (heat) + meter (measure) = a tool that measures heat.' },
  { q: 'The root **aqua** means “water”. An **aquarium** is a place for ____.', options: ['water animals and plants', 'books', 'trains', 'flying birds'], answer: 0, why: 'aqua (water) is in aquarium.' },
  { q: 'The prefix **in-** can mean “not”. What does **inactive** mean?', options: ['very active', 'not active', 'active again', 'before active'], answer: 1, why: 'in- (not) + active = not active.' },
  { q: 'The prefix **non-** means “not”. What does **nonstop** mean?', options: ['stopping often', 'without stopping', 'stop again', 'stop before'], answer: 1, why: 'non- (not) + stop = without stopping.' },
  { q: 'Which word has a suffix that means “without”?', options: ['fearless', 'careful', 'teacher', 'rebuild'], answer: 0, why: 'fearless ends in -less, which means without.' },
  { q: 'What is the base word in **rewrite**?', options: ['re', 'rewr', 'write', 'ite'], answer: 2, why: 'Take off the prefix re- and the base word is write.' }
] }];

// ── Figurative language ─────────────────────────────────────────────────────────────────────────────
window.SKILL_ROUNDS['figurative'] = [{ title: 'Mixed practice', bank: [
  { text: 'The snow was a white blanket over the town.', q: 'What does this metaphor suggest about the snow?', options: ['It was dirty.', 'It covered the town softly and completely.', 'It was very heavy.', 'It was melting.'], answer: 1, why: 'A blanket covers things softly. The snow covered the whole town.' },
  { text: 'Ben was as quiet as a mouse.', q: 'What does this simile tell you about Ben?', options: ['He was very quiet.', 'He was very small.', 'He was afraid of mice.', 'He was hungry.'], answer: 0, why: 'Mice are known for being quiet. The simile says Ben was very quiet.' },
  { text: 'It is raining cats and dogs!', q: 'What does this idiom mean?', options: ['Animals are falling from the sky.', 'It is raining very hard.', 'It is a light drizzle.', 'The pets are playing outside.'], answer: 1, why: '“Raining cats and dogs” is a saying that means a very heavy rain.' },
  { text: 'The wind whispered through the trees.', q: 'What does the word **whispered** suggest about the wind?', options: ['It was loud and angry.', 'It was soft and gentle.', 'It was cold and icy.', 'It was getting stronger.'], answer: 1, why: 'Whispering is soft. This personification makes the wind sound gentle.' },
  { text: 'I have told you a million times to clean your room!', q: 'What kind of figurative language is “a million times”?', options: ['simile', 'hyperbole', 'alliteration', 'personification'], answer: 1, why: 'Nobody has said it a million times. It is a huge exaggeration called hyperbole.' },
  { text: 'The classroom was a zoo during the party.', q: 'What does this metaphor tell you about the classroom?', options: ['Real animals were there.', 'It was wild and noisy.', 'It was very clean.', 'It was empty.'], answer: 1, why: 'A zoo is loud and busy. The metaphor says the class was wild and noisy.' },
  { text: 'Before the game, Coach said, “Break a leg!”', q: 'What does this idiom mean?', options: ['Be careful not to get hurt.', 'Good luck!', 'Run faster.', 'Sit down.'], answer: 1, why: '“Break a leg” is a saying that means good luck.' },
  { text: 'The math test was a piece of cake.', q: 'What does this idiom mean?', options: ['The test was about food.', 'The test was very easy.', 'The test was sweet.', 'The test was very long.'], answer: 1, why: '“A piece of cake” means something is very easy.' },
  { text: 'The sun smiled down on our picnic.', q: 'Which type of figurative language is “the sun smiled”?', options: ['personification', 'simile', 'idiom', 'hyperbole'], answer: 0, why: 'The sun is given a human action, smiling. That is personification.' },
  { text: 'Her voice was music to my ears.', q: 'What does this metaphor mean?', options: ['She was singing a song.', 'Her voice was very pleasant to hear.', 'Her voice was too loud.', 'He could not hear her.'], answer: 1, why: 'Music is pleasant. The writer is saying her voice sounded lovely.' },
  { text: 'My little brother ran like the wind.', q: 'What does this simile tell you about my brother?', options: ['He was very fast.', 'He was very slow.', 'He was very cold.', 'He was lost.'], answer: 0, why: 'The wind moves fast, so the simile says he ran very fast.' },
  { text: 'Be careful not to spill the beans about the surprise party.', q: 'What does **spill the beans** mean?', options: ['drop food on the floor', 'tell a secret', 'cook a meal', 'make a mess'], answer: 1, why: '“Spill the beans” is an idiom that means to tell a secret.' },
  { text: 'It was so hot that I was melting.', q: 'Why does the author say “I was melting”?', options: ['to show it was extremely hot', 'to show the person turned to liquid', 'to show it was cold', 'to show the person was sleepy'], answer: 0, why: 'People cannot really melt. It is hyperbole that shows how very hot it was.' },
  { text: 'Peter picked purple peppers in the pretty park.', q: 'What is repeated in this sentence, and what does it do?', options: ['the same ending sounds, to make it rhyme', 'the same beginning sound, to make it fun to say', 'the same word, to make it longer', 'the same idea, to make it serious'], answer: 1, why: 'The repeated /p/ sound at the beginning of words is alliteration. It makes the sentence fun to say.' },
  { text: 'I am feeling a little under the weather today.', q: 'What does **under the weather** mean?', options: ['standing in the rain', 'feeling sick', 'feeling happy', 'being outside'], answer: 1, why: '“Under the weather” is an idiom that means not feeling well.' },
  { text: 'My backpack weighs a ton!', q: 'Why does the speaker say “a ton”?', options: ['to give the exact weight', 'to exaggerate how heavy it feels', 'to say it is empty', 'to make a rhyme'], answer: 1, why: 'A real backpack does not weigh a ton. It is hyperbole to show it feels very heavy.' }
] }];
