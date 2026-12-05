// practice-tests.js — short FAST-style practice tests (practice-test.html). All passages and questions are original.
// A test has passages; a passage has items of three kinds, like the real test:
//   mc       one question, 4 options, one right answer
//   twopart  Part A (a question) + Part B ("which sentence/line from the passage best supports your answer in Part A?").
//            Part B options must be copied word-for-word from the passage (scripts/check.js verifies this). Both parts must be right.
//   multi    "Choose TWO answers": 5 options, `correct` = the two right indexes
// `skill` is an id from skills-data.js so results can point to the right Reading Skills practice.
// Pure scoring helpers (PracticeTests.score) are covered by scripts/check.js.
(function () {
  var MC = function (skill, question, options, correctIndex, explanation) { return { type: 'mc', skill: skill, question: question, options: options, correctIndex: correctIndex, explanation: explanation }; };
  var TWO = function (skill, a, b, explanation) { return { type: 'twopart', skill: skill, a: a, b: b, explanation: explanation }; };   // a,b: {question, options, correctIndex}
  var MULTI = function (skill, question, options, correct, explanation) { return { type: 'multi', skill: skill, question: question, options: options, correct: correct, explanation: explanation }; };

  var TESTS = [

  // ─────────────────────────────────────────────────────────────────────────
  { id: 'pt-1', title: 'Practice Test 1', emoji: '⚽', blurb: 'A soccer story and an article about honey bees.', passages: [

    { id: 'pt1-a', kind: 'literary', title: 'The Substitute Goalie',
      text: `Everyone on the Hawks soccer team groaned when Coach Reyes announced that Tomás would play goalie on Saturday. Tomás was the fastest runner on the team, and he loved racing down the field toward the goal. Standing in front of the net felt like being stuck in a cage.

"Our goalie broke her wrist," Coach explained. "Somebody has to do it, and I think it should be you."

Tomás stared at his shoes. He did not want to say no, because the team needed him. But all week, he dreaded the game. At practice, he missed every ball his friends kicked at him. They laughed, and even though they were not being mean, his ears burned.

On Saturday, the other team scored in the first five minutes. Tomás's stomach dropped. Then he remembered his grandfather's advice: "Watch the player's feet, not the ball." He took a breath and watched the striker's feet. When she swung her leg, Tomás leaned left and dove. The ball smacked into his gloves.

The crowd cheered. Tomás could hardly believe it. He jumped up, grinning, and tossed the ball to a teammate.

By the end of the game, the Hawks had lost by one goal, 2–1. But Coach patted Tomás on the shoulder. "You saved seven shots today," he said. "I never imagined that you could do that."

Walking to the car, Tomás realized that he had not thought about the cage even once. He had been too busy playing.`,
      items: [
        MC('theme', 'Which message is the best theme of this story?', ['Trying something you did not want to do can turn out better than you expected.', 'The fastest player should always be the goalie.', 'Losing a game is the worst thing that can happen.', 'Coaches should never ask players to change positions.'], 0, 'Tomás dreads being goalie but ends up doing well and enjoying it.'),
        MC('context-clues', 'Read this sentence: "But all week, he dreaded the game." What does the word "dreaded" mean?', ['Was afraid of or worried about', 'Looked forward to', 'Forgot about', 'Practiced for'], 0, 'The surrounding sentences show Tomás did not want to play and felt embarrassed.'),
        MC('figurative', 'The author writes, "Standing in front of the net felt like being stuck in a cage." What does this comparison show?', ['Tomás felt trapped and unhappy as a goalie.', 'The net was made of metal bars.', 'Tomás wanted to live in a cage.', 'The goalie was in danger.'], 0, 'A cage is a place you cannot escape, so the simile shows how trapped he felt.'),
        TWO('plot',
          { question: 'Part A: Which statement best describes how Tomás’s feelings change in the story?', options: ['He goes from dreading the job to enjoying it.', 'He goes from being proud to being embarrassed.', 'He goes from being angry at his friends to forgiving them.', 'He goes from loving soccer to quitting the team.'], correctIndex: 0 },
          { question: 'Part B: Which sentence from the story best supports your answer in Part A?', options: ['Walking to the car, Tomás realized that he had not thought about the cage even once.', 'Tomás stared at his shoes.', 'At practice, he missed every ball his friends kicked at him.', 'The crowd cheered.'], correctIndex: 0 },
          'At the end, Tomás has stopped thinking about the "cage," which shows he now enjoys playing goalie.'),
        MULTI('plot', 'Choose TWO details that show Tomás felt embarrassed or worried before the game.', ['He stared at his shoes.', 'His ears burned.', 'He tossed the ball to a teammate.', 'Coach patted him on the shoulder.', 'The crowd cheered.'], [0, 1], 'Staring at his shoes and burning ears both show he felt uncomfortable and embarrassed.')
      ] },

    { id: 'pt1-b', kind: 'informational', title: 'How Bees Make Honey',
      text: `Honey is a sweet, golden food, but it starts as something much thinner: a drop of nectar. Nectar is a sugary liquid found inside flowers. A honey bee collects it with a long, tube-shaped tongue and stores it in a special stomach called a honey stomach.

When the honey stomach is full, the bee flies back to her hive. There, she passes the nectar to another bee, who chews it for a while. Chewing mixes the nectar with special substances from the bee's body. These substances begin to turn the nectar into honey.

Next, the bees spread the nectar into tiny wax cells in the honeycomb. At this point, the nectar is still very watery. To thicken it, the bees fan their wings over the cells. The moving air dries the water out, and the nectar becomes thick and sticky. When it is ready, the bees seal each cell with a cap of wax.

A single bee makes very little honey. In her whole life, one worker bee makes only about one-twelfth of a teaspoon. It takes thousands of bees, working together, to fill a hive.

Honey is the bees' food. In summer, they store plenty so that they can eat during the cold winter months when no flowers are blooming. Beekeepers take only the extra honey, so the bees still have enough to survive.`,
      items: [
        MC('central-idea', 'What is the central idea of this passage?', ['Honey is made through several steps in which many bees work together.', 'Honey bees are the only insects that eat flowers.', 'Beekeepers make more honey than bees do.', 'Flowers bloom only in summer.'], 0, 'The passage explains the steps bees follow to turn nectar into honey, and that many bees are needed.'),
        MC('text-features', 'How is most of this passage organized?', ['In the order of the steps that turn nectar into honey', 'By comparing bees with other insects', 'By describing a problem and its solution', 'By listing the causes of winter'], 0, 'Words like "when," "there," and "next" show the steps happen in order.'),
        MC('context-clues', 'In the last paragraph, what does the word "blooming" mean?', ['Opening and growing flowers', 'Making loud noises', 'Dying from the cold', 'Being eaten by bees'], 0, 'The bees eat stored honey in winter when no flowers are blooming, so blooming means flowering.'),
        TWO('claim-evidence',
          { question: 'Part A: Why do the bees fan their wings over the cells of the honeycomb?', options: ['To dry out the water so the nectar becomes thick', 'To keep the nectar cold', 'To chase away other bees', 'To wake up the other bees'], correctIndex: 0 },
          { question: 'Part B: Which sentence from the passage best supports your answer in Part A?', options: ['The moving air dries the water out, and the nectar becomes thick and sticky.', 'A single bee makes very little honey.', 'Chewing mixes the nectar with special substances from the bee\'s body.', 'When it is ready, the bees seal each cell with a cap of wax.'], correctIndex: 0 },
          'The passage says the moving air dries the water out so the nectar thickens.'),
        MULTI('central-idea', 'Choose TWO statements that are supported by the passage.', ['A single worker bee makes a large amount of honey in her lifetime.', 'Honey is the bees\' food during the cold winter months.', 'It takes thousands of bees working together to fill a hive.', 'Beekeepers take all of the honey from the hive.', 'Nectar is made inside the beehive.'], [1, 2], 'The passage says bees eat honey in winter and that thousands of bees are needed to fill a hive.')
      ] }
  ] },

  // ─────────────────────────────────────────────────────────────────────────
  { id: 'pt-2', title: 'Practice Test 2', emoji: '🧵', blurb: 'A story about a quilt and an article about ocean tides.', passages: [

    { id: 'pt2-a', kind: 'literary', title: 'The Quilt',
      text: `The quilt on my grandmother's couch is ugly. I have thought so since I was five. It is made of scraps: a yellow square with faded ducks, a red one with white dots, and a strip of brown cloth that looks like it was cut from a coat.

"Why do you keep it?" I asked her one rainy afternoon. "It doesn't match anything."

Grandma laughed so hard that her glasses slid down her nose. "Come here, Mei," she said, patting the cushion beside her. She pointed to the ducks. "That was your father's baby blanket. The red dots came from the dress I wore the day I met your grandfather. And this brown strip?" Her voice softened. "That is from the coat he gave me when I was freezing at the bus stop."

I looked at the quilt again, and it seemed to change before my eyes. The yellow squares glowed like tiny suns. The brown strip, which I once thought was dull, now looked as warm as toast.

"It's a map of my life," Grandma said. "Every piece is a story."

That night, I went home and dug through my closet. I found my old sunflower pajamas, a green scarf, and the ribbon from my first dance recital. The next weekend, I carried them to Grandma's house in a paper bag.

"Will you help me start one?" I asked.

Grandma smiled, threaded a needle, and handed it to me.`,
      items: [
        MC('narrator', 'From which point of view is the story told?', ['First person, by Mei', 'First person, by Grandma', 'Third person, by an outside narrator who knows everyone\'s thoughts', 'Second person, by a narrator speaking to "you"'], 0, 'The narrator says "I" and "my grandmother," and Grandma calls the narrator Mei.'),
        MC('figurative', 'The narrator says, "The yellow squares glowed like tiny suns." What does this comparison show?', ['Mei now sees the squares as bright and cheerful.', 'The quilt was left in the sun.', 'The quilt was too hot to touch.', 'The squares were made of gold.'], 0, 'After hearing the stories, Mei sees the squares in a warm, happy way.'),
        MC('theme', 'Which statement best expresses a theme of the story?', ['Ordinary things can be special because of the memories they hold.', 'Old things should be thrown away.', 'Grandmothers always tell long stories.', 'Sewing is easier than it looks.'], 0, 'The ugly quilt becomes beautiful to Mei once she learns the stories behind each piece.'),
        TWO('plot',
          { question: 'Part A: How does Mei’s opinion of the quilt change?', options: ['She goes from thinking it is ugly to seeing it as special.', 'She goes from loving it to being bored by it.', 'She goes from not noticing it to wanting to sell it.', 'She goes from being afraid of it to touching it.'], correctIndex: 0 },
          { question: 'Part B: Which sentence from the story best supports your answer in Part A?', options: ['I looked at the quilt again, and it seemed to change before my eyes.', 'The quilt on my grandmother\'s couch is ugly.', '"It doesn\'t match anything."', 'Grandma smiled, threaded a needle, and handed it to me.'], correctIndex: 0 },
          'Mei says the quilt "seemed to change before my eyes," which shows her view is changing.'),
        MULTI('claim-evidence', 'Choose TWO details that show the quilt is special to Grandma.', ['It is made of scraps.', 'The red dots came from the dress she wore the day she met Mei\'s grandfather.', 'The brown strip came from the coat Mei\'s grandfather gave her at the bus stop.', 'It sits on her couch.', 'Mei once thought it was ugly.'], [1, 2], 'These two details are memories of her husband, which makes the quilt meaningful to her.')
      ] },

    { id: 'pt2-b', kind: 'informational', title: 'Why Do We Have Tides?',
      text: `If you have ever spent a day at the beach, you may have noticed that the water does not stay in one place. In the morning, the waves might reach the dunes. By afternoon, a wide strip of wet sand is showing. This rise and fall of the ocean is called the tide.

Tides are caused mainly by the Moon. The Moon's gravity, the force that pulls objects toward each other, tugs on Earth's oceans. The water closest to the Moon is pulled toward it, forming a bulge. A second bulge forms on the opposite side of Earth. As Earth spins, different parts of the planet pass through these bulges. Where the water bulges, the tide is high. Where it does not, the tide is low.

For most beaches, there are two high tides and two low tides each day.

The Sun also pulls on the oceans, but it is much farther away, so its effect is smaller. When the Sun, Moon, and Earth line up, which happens at new moon and full moon, their pulls combine, and the tides are extra high and extra low. These are called spring tides, even though they have nothing to do with the season.

Tides matter to many people. Fishers check tide tables before heading out. Boats may need high tide to leave a shallow harbor. Scientists who study tide pools wait for low tide to explore the creatures left behind.`,
      items: [
        MC('central-idea', 'What is the central idea of this passage?', ['Tides are caused mostly by the Moon\'s pull on the oceans, and they matter to people.', 'The Sun is the only cause of tides.', 'Beaches change color during the day.', 'Fishers decide when the tide comes in.'], 0, 'The passage explains the cause of tides and why people pay attention to them.'),
        MC('context-clues', 'In the second paragraph, what does the word "bulge" mean?', ['A rounded part that sticks out', 'A hole in the ground', 'A quiet sound', 'A kind of boat'], 0, 'Water pulled toward the Moon forms a rounded shape that sticks out from Earth.'),
        MC('text-features', 'Which text feature would best help a reader understand the second paragraph?', ['A diagram of Earth and the Moon showing the two bulges of water', 'A photograph of a fishing boat', 'A glossary entry for "harbor"', 'A list of beach safety rules'], 0, 'A labeled diagram would show where the bulges form and how Earth spins through them.'),
        TWO('claim-evidence',
          { question: 'Part A: Why are the tides extra high and extra low when the Sun, Moon, and Earth line up?', options: ['The Sun\'s pull and the Moon\'s pull combine.', 'The Moon moves closer to Earth.', 'Earth stops spinning.', 'The ocean gets warmer.'], correctIndex: 0 },
          { question: 'Part B: Which sentence from the passage best supports your answer in Part A?', options: ['When the Sun, Moon, and Earth line up, which happens at new moon and full moon, their pulls combine, and the tides are extra high and extra low.', 'The Sun also pulls on the oceans, but it is much farther away, so its effect is smaller.', 'As Earth spins, different parts of the planet pass through these bulges.', 'Fishers check tide tables before heading out.'], correctIndex: 0 },
          'The sentence directly says that when the Sun, Moon, and Earth line up, their pulls combine.'),
        MULTI('central-idea', 'Choose TWO details that show why tides matter to people.', ['Fishers check tide tables before heading out.', 'Boats may need high tide to leave a shallow harbor.', 'The Moon\'s gravity tugs on Earth\'s oceans.', 'Earth spins.', 'Spring tides have nothing to do with the season.'], [0, 1], 'These are two ways people use what they know about tides. The other choices explain what causes tides.')
      ] }
  ] },

  // ─────────────────────────────────────────────────────────────────────────
  { id: 'pt-3', title: 'Practice Test 3', emoji: '❄️', blurb: 'A poem about a snow day and two articles about walking to school.', passages: [

    { id: 'pt3-a', kind: 'poetry', title: 'Snow Day',
      text: `The morning came on tiptoe, still and white,
And wrapped the sleeping town in silent wool.
No buses hummed. No horns. No morning light
Could find a crack in clouds so thick and full.

My boots punched holes in drifts as deep as dreams.
My breath became a dragon's puffing smoke.
The icicles hung down like glass-blown beams,
And laughter rang like bells when snowballs broke.

By noon the sun peeked out, a shy, gold guest,
And every roof began to drip and sing.
I wished the snow would stay, but I confess
The little streams are lovely signs of spring.`,
      items: [
        MC('theme', 'Which statement best expresses the main message of the poem?', ['A snow day is full of beauty and fun, even though the snow does not last.', 'Winter is the worst season of the year.', 'Buses should run in the snow.', 'Dragons live in cold places.'], 0, 'The speaker enjoys the quiet, the play, and then accepts the melting snow as a sign of spring.'),
        MC('figurative', 'What does the line "My breath became a dragon\'s puffing smoke" tell the reader?', ['In the cold air, the speaker\'s breath looked like smoke from a dragon.', 'The speaker was afraid of a dragon.', 'The speaker was very angry.', 'A fire was burning nearby.'], 0, 'It is a metaphor: breath that you can see in cold air is compared to a dragon\'s smoke.'),
        MC('poetry', 'How is the poem organized?', ['Three stanzas of four lines each', 'Four stanzas of three lines each', 'One long stanza of twelve lines', 'Two stanzas of six lines each'], 0, 'The poem has three groups of four lines.'),
        TWO('poetry',
          { question: 'Part A: Which word best describes the mood of the first stanza?', options: ['Calm and quiet', 'Loud and angry', 'Silly and confusing', 'Scary and dark'], correctIndex: 0 },
          { question: 'Part B: Which line from the poem best supports your answer in Part A?', options: ['And wrapped the sleeping town in silent wool.', 'My boots punched holes in drifts as deep as dreams.', 'And laughter rang like bells when snowballs broke.', 'By noon the sun peeked out, a shy, gold guest,'], correctIndex: 0 },
          'Words like "tiptoe," "sleeping," and "silent" create a calm, quiet mood.'),
        MULTI('figurative', 'Choose TWO lines that use personification (giving human qualities to something that is not human).', ['The morning came on tiptoe, still and white,', 'And every roof began to drip and sing.', 'The icicles hung down like glass-blown beams,', 'My boots punched holes in drifts as deep as dreams.', 'No buses hummed. No horns. No morning light'], [0, 1], 'The morning tiptoes and the roofs sing, which are things only people do.')
      ] },

    { id: 'pt3-b', kind: 'paired', title: 'Paired Passages: Walking to School',
      text: `Text 1: Walking to School Is Worth It

More kids should walk to school. Walking is free exercise, and many children do not get enough of it. A twenty-minute walk helps kids wake up their brains, too. Students who are active in the morning often pay better attention in class. Walking also cuts down on traffic jams outside the school, which makes the drop-off area safer for everyone. Finally, kids who walk with friends or family get time to talk and enjoy the morning.

Text 2: Walking Is Not Always Safe

Walking to school sounds like a great idea, but it does not work for every family. Some children live miles from school, and the roads along the way have no sidewalks. Others must cross busy streets with no crossing guard. A parent who must leave for work early cannot always walk with a child. For these families, a bus or a car ride is the safest choice. Instead of pushing everyone to walk, schools should make sure each family has a safe way to get there, whatever it may be.`,
      items: [
        MC('author-perspective', 'Which statement best describes the author\'s point of view in Text 1?', ['Walking to school is good for children and for the school.', 'Cars are better than walking.', 'Kids do not need exercise.', 'School should start later.'], 0, 'The author lists many benefits of walking and begins with "More kids should walk to school."'),
        MC('central-idea', 'What is the central idea of Text 2?', ['Walking to school is not safe or possible for every family, so schools should help families find a safe way.', 'Every family should drive to school.', 'Sidewalks are too expensive.', 'Crossing guards are not needed.'], 0, 'The author gives reasons walking does not work for everyone and ends with what schools should do.'),
        MC('compare-accounts', 'How are Text 1 and Text 2 different?', ['Text 1 focuses on the benefits of walking, while Text 2 focuses on problems that make walking hard for some families.', 'Text 1 is about buses, and Text 2 is about cars.', 'Text 1 is a story, and Text 2 is a poem.', 'Text 1 is about math, and Text 2 is about reading.'], 0, 'Text 1 lists benefits; Text 2 lists reasons it is not always safe or possible.'),
        TWO('claim-evidence',
          { question: 'Part A: Why does the author of Text 2 believe walking does not work for every family?', options: ['Some routes are unsafe, and some parents cannot walk with their children.', 'Children do not like exercise.', 'Walking is too expensive.', 'Schools do not allow it.'], correctIndex: 0 },
          { question: 'Part B: Which sentence from Text 2 best supports your answer in Part A?', options: ['Some children live miles from school, and the roads along the way have no sidewalks.', 'More kids should walk to school.', 'Walking is free exercise, and many children do not get enough of it.', 'Finally, kids who walk with friends or family get time to talk and enjoy the morning.'], correctIndex: 0 },
          'The sentence about long distances and roads without sidewalks gives a reason walking is not safe for some families. (The other choices are from Text 1.)'),
        MULTI('claim-evidence', 'Choose TWO details from Text 1 that support the claim that walking helps children.', ['Walking is free exercise.', 'Students who are active in the morning often pay better attention in class.', 'Some children live miles from school.', 'A parent who must leave for work early cannot always walk with a child.', 'Others must cross busy streets with no crossing guard.'], [0, 1], 'The last three choices come from Text 2 and describe problems with walking.')
      ] }
  ] }

  ];

  // ── Pure helpers ───────────────────────────────────────────────────────────
  // A flat list of every item in a test with its passage: [{ pi, ii, passage, item }]
  function flatten(test) {
    var out = [];
    (test.passages || []).forEach(function (p, pi) { (p.items || []).forEach(function (item, ii) { out.push({ pi: pi, ii: ii, passage: p, item: item }); }); });
    return out;
  }
  // answer shapes: mc → number; twopart → { a: number, b: number }; multi → [number, number] (any order)
  function isCorrect(item, ans) {
    if (ans === undefined || ans === null) return false;
    if (item.type === 'mc') return ans === item.correctIndex;
    if (item.type === 'twopart') return !!ans && ans.a === item.a.correctIndex && ans.b === item.b.correctIndex;
    if (item.type === 'multi') {
      if (!Array.isArray(ans) || ans.length !== item.correct.length) return false;
      var a = ans.slice().sort(), b = item.correct.slice().sort();
      return a.every(function (v, i) { return v === b[i]; });
    }
    return false;
  }
  // answers: array parallel to flatten(test). Returns { c, n, pct, bySkill: { id: { c, t } }, right: [bool] }
  function score(test, answers) {
    var flat = flatten(test), right = [], bySkill = {}, c = 0;
    flat.forEach(function (f, i) {
      var ok = isCorrect(f.item, (answers || [])[i]);
      right.push(ok); if (ok) c++;
      var s = bySkill[f.item.skill] = bySkill[f.item.skill] || { c: 0, t: 0 };
      s.t++; if (ok) s.c++;
    });
    return { c: c, n: flat.length, pct: flat.length ? Math.round(c / flat.length * 100) : 0, bySkill: bySkill, right: right };
  }
  var api = { TESTS: TESTS, flatten: flatten, isCorrect: isCorrect, score: score };
  if (typeof window !== 'undefined') window.PracticeTests = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
