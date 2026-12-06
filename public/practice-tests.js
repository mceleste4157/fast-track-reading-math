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
  ] },

  // ─────────────────────────────────────────────────────────────────────────
  { id: 'pt-4', title: 'Practice Test 4', emoji: '🐢', blurb: 'A folktale about a turtle and an article about why leaves change color.', passages: [

    { id: 'pt4-a', kind: 'literary', title: 'The Turtle Who Wanted Wings',
      text: `Long ago, beside a muddy river, there lived a turtle named Tuma. Every day she watched the herons glide over the water on their long, white wings, and every day she sighed. "How lucky they are," she said. "They can go anywhere. I can only crawl."

One morning, Tuma asked the wise old heron for help. "I would give anything to fly," she said.

The heron looked at her kindly. "Anything?" she asked. "Very well. Climb onto this stick and hold on tight with your mouth."

Tuma bit down on the stick. The heron and her sister each took one end and lifted. Up, up they went, higher than the tallest trees. Tuma saw the whole river shining like a silver ribbon below. She wanted to shout with joy, but she remembered that if she opened her mouth, she would fall. So she held on.

Soon they passed over a village. The children pointed and cheered. "Look at that clever turtle!" they cried. Tuma felt so proud that she forgot everything else. "Yes, it is I!" she began to shout, and the stick slipped from her teeth.

Down she tumbled, spinning and spinning, until she landed with a splash in the soft mud of her own river. She was not hurt, only embarrassed.

From then on, Tuma stayed close to the water. She no longer sighed when the herons passed. She had learned that boasting can ruin a good thing, and that a turtle who is happy in her own shell has all she needs.`,
      items: [
        MC('theme', 'Which statement best expresses the theme of this folktale?', ['Bragging can spoil a good thing, and it is wise to be content with who you are.', 'Herons are kinder than turtles.', 'Flying is dangerous for everyone.', 'Clever animals always get what they wish for.'], 0, 'Tuma falls because she brags, and in the end she is happy being a turtle.'),
        MC('context-clues', 'In the last paragraph, what does the word "boasting" mean?', ['Bragging about yourself', 'Flying very high', 'Staying quiet', 'Asking for help'], 0, 'Tuma shouts "Yes, it is I!" out of pride, and that is what makes her fall.'),
        MC('figurative', 'The author says the river was "shining like a silver ribbon." What does this comparison help the reader picture?', ['A long, thin, shiny river seen from high above', 'A river made of cloth', 'A river covered with ice', 'A gift tied with a bow'], 0, 'From high in the air, the river would look long and thin and bright, like a ribbon.'),
        TWO('plot',
          { question: 'Part A: Why did Tuma fall from the sky?', options: ['She opened her mouth to shout proudly.', 'The herons got tired and let go.', 'A strong wind blew her away.', 'The stick broke in half.'], correctIndex: 0 },
          { question: 'Part B: Which sentence from the story best supports your answer in Part A?', options: ['"Yes, it is I!" she began to shout, and the stick slipped from her teeth.', 'Tuma bit down on the stick.', 'Soon they passed over a village.', 'She was not hurt, only embarrassed.'], correctIndex: 0 },
          'When Tuma shouted, she let go of the stick, which is why she fell.'),
        MULTI('plot', 'Choose TWO details that show how Tuma changed from the beginning of the story to the end.', ['At first she sighed when she watched the herons.', 'In the end she no longer sighed when the herons passed.', 'The children cheered when they saw her.', 'She held on tight to the stick.', 'The heron looked at her kindly.'], [0, 1], 'Tuma began unhappy about being a turtle and ended content.')
      ] },

    { id: 'pt4-b', kind: 'informational', title: 'Why Leaves Change Color',
      text: `Each fall, forests in many parts of the country put on a show. Green leaves turn yellow, orange, and red. But where do these colors come from?

The secret begins in spring and summer. During those months, leaves are full of chlorophyll, a green substance that helps plants make food from sunlight. There is so much chlorophyll that it hides all the other colors in the leaf, which stay unseen until fall.

In the fall, the days grow shorter and the nights grow cooler. Trees sense that winter is coming, and they stop making new chlorophyll. As the green fades away, the yellow and orange colors that were there all along begin to show. These colors come from substances called carotenoids, which also give carrots and corn their color.

Red leaves are a different story. Many red colors are made new in the fall. Sugars trapped in the leaf turn into a red substance called anthocyanin. The brightest reds appear when autumn has sunny days and cool, but not freezing, nights.

Finally, the tree seals off each leaf stem. The leaf, now cut off from food and water, dries out and falls to the ground. In spring, the tree will grow fresh green leaves, and the cycle will begin again.`,
      items: [
        MC('summarize', 'Which is the best summary of this passage?', ['Leaves look green because of chlorophyll, and in fall the green fades so hidden yellow and orange colors show, while red colors are newly made.', 'Trees drop their leaves in fall because winter is cold and snowy.', 'Carrots and corn get their color from the same substance as red leaves.', 'Leaves are green in the summer and brown in the winter.'], 0, 'A good summary covers the main ideas: chlorophyll hides colors, then fades, and red is made new.'),
        MC('author-perspective', 'Why does the author begin the passage with a question?', ['To make readers curious about the topic', 'To show that the author does not know the answer', 'To argue that fall is the best season', 'To list the names of trees'], 0, 'Opening with "where do these colors come from?" makes the reader want to find out.'),
        MC('word-parts', 'In the second paragraph, the word "unseen" has the prefix un-. What does "unseen" mean?', ['Not seen', 'Seen again', 'Seen before', 'Very easy to see'], 0, 'The prefix un- means "not," so unseen means not seen.'),
        TWO('claim-evidence',
          { question: 'Part A: What causes the yellow and orange colors to show in the fall?', options: ['Trees stop making chlorophyll, so colors that were hidden begin to show.', 'The leaves absorb colors from the soil.', 'Cold weather paints the leaves.', 'Carrots and corn drop their color on the leaves.'], correctIndex: 0 },
          { question: 'Part B: Which sentence from the passage best supports your answer in Part A?', options: ['As the green fades away, the yellow and orange colors that were there all along begin to show.', 'Red leaves are a different story.', 'Finally, the tree seals off each leaf stem.', 'During those months, leaves are full of chlorophyll, a green substance that helps plants make food from sunlight.'], correctIndex: 0 },
          'The sentence says that as the green fades, yellow and orange colors that were already there begin to show.'),
        MULTI('claim-evidence', 'Choose TWO statements about red leaves that are supported by the passage.', ['Many red colors are made new in the fall.', 'The brightest reds appear when autumn has sunny days and cool, but not freezing, nights.', 'Red colors come from chlorophyll.', 'Red leaves appear in the spring.', 'Red leaves get their color from carrots.'], [0, 1], 'These two ideas come straight from the fourth paragraph.')
      ] }
  ] },

  // ─────────────────────────────────────────────────────────────────────────
  { id: 'pt-5', title: 'Practice Test 5', emoji: '🏆', blurb: 'A spelling bee story and an article about Florida manatees.', passages: [

    { id: 'pt5-a', kind: 'literary', title: 'The Word I Knew',
      text: `I knew the word. That was the worst part.

When Mr. Okafor said "necessary," I could see it in my head, every letter lined up like soldiers. But my mouth felt as dry as sand, and the whole gym was staring at me. My hands were sweating. I took a breath and began. "N-E-C-C-E-S-S-A-R-Y."

Ding. The little bell rang, and my stomach dropped to my sneakers.

"I'm sorry, that is incorrect," said Mr. Okafor gently. I walked off the stage with my face burning. I did not look at anyone, not even my best friend, Lily, who was clapping anyway.

In the hallway, I sat on a bench and stared at the floor. My dad found me there. He did not say, "It's okay," which is what everyone says. Instead, he sat down next to me and said, "That was brave. Most people would never stand on that stage."

"But I lost," I said.

"You lost one word," he said. "You did not lose the whole bee. And you know what? You will never misspell 'necessary' again."

I thought about that. He was right. The word had burned itself into my brain, extra C and all. I almost smiled.

That night, I wrote "necessary" fifty times in my notebook. Next year, I told myself, I would be ready.`,
      items: [
        MC('narrator', 'How does telling the story from the narrator\'s point of view help the reader?', ['The reader learns the narrator\'s private thoughts and feelings.', 'The reader learns what every character is thinking.', 'The reader sees the story from far away.', 'The reader learns only what happens, not how it feels.'], 0, 'The narrator says "I," so we know what she thinks and feels, such as being nervous and embarrassed.'),
        MC('figurative', 'The narrator says her "mouth felt as dry as sand." What does this show?', ['She was very nervous.', 'She had been eating at the beach.', 'She was thirsty because of the weather.', 'She was bored.'], 0, 'A dry mouth is a sign of nerves, and the simile makes the feeling clear.'),
        MC('theme', 'Which message is the best theme of this story?', ['Being brave and learning from a mistake matters more than winning.', 'You should never enter a spelling bee.', 'Friends are more important than family.', 'Only some words are necessary.'], 0, 'Her dad praises her bravery, and she decides to be ready next year.'),
        TWO('plot',
          { question: 'Part A: How do the narrator\'s feelings change by the end of the story?', options: ['She goes from embarrassed to determined.', 'She goes from proud to angry.', 'She goes from bored to excited.', 'She goes from confident to afraid.'], correctIndex: 0 },
          { question: 'Part B: Which sentence from the story best supports your answer in Part A?', options: ['Next year, I told myself, I would be ready.', 'My hands were sweating.', 'I walked off the stage with my face burning.', 'I did not look at anyone, not even my best friend, Lily, who was clapping anyway.'], correctIndex: 0 },
          'Telling herself she would be ready next year shows she is determined, not just embarrassed.'),
        MULTI('plot', 'Choose TWO details that show the narrator\'s dad is supportive.', ['He told her that standing on the stage was brave.', 'He reminded her that she lost one word, not the whole bee.', 'He rang the bell.', 'He said she would never spell anything wrong again.', 'He told her she should have practiced more.'], [0, 1], 'His words about bravery and about losing only one word are meant to comfort her.')
      ] },

    { id: 'pt5-b', kind: 'informational', title: 'Manatees: Gentle Giants of Florida',
      text: `## A Big, Gentle Animal
A Florida manatee can grow to about ten feet long and weigh over a thousand pounds. Even so, manatees are slow, peaceful animals. They have no sharp teeth or claws, and they spend their days swimming slowly, resting, and eating.

## What Manatees Eat
Manatees are herbivores, which means they eat only plants. They graze on sea grass and other water plants. A manatee may spend six to eight hours a day eating, and a large one can eat about a tenth of its body weight in plants each day.

## A Need for Warm Water
Manatees have very little body fat, so they cannot stand cold water. When the water in the Gulf and the Atlantic cools in winter, manatees move to warm places, such as springs that stay the same temperature all year. Hundreds gather in some springs, which is why people visit Florida's springs to see them.

## Dangers and Help
Manatees breathe air, so they must rise to the surface every few minutes. This puts them at risk from boats. Many manatees carry scars from propellers. To protect them, Florida has set up slow-speed zones where boats must slow down. Boaters can help by watching for the round snouts and flat tails that rise above the water.`,
      items: [
        MC('text-features', 'Which section would a reader use to find out why manatees gather in springs in the winter?', ['A Need for Warm Water', 'A Big, Gentle Animal', 'What Manatees Eat', 'Dangers and Help'], 0, 'That section explains that manatees cannot stand cold water and move to warm springs.'),
        MC('central-idea', 'What is the central idea of this passage?', ['Manatees are large, gentle plant-eaters that need warm water and protection from boats.', 'Manatees are dangerous to boaters.', 'Springs are the best place to find sea grass.', 'Florida has more manatees than any other animal.'], 0, 'Each section adds to the idea that manatees are gentle animals with particular needs.'),
        MC('context-clues', 'What does the word "herbivores" mean as it is used in the second section?', ['Animals that eat only plants', 'Animals that eat only fish', 'Animals that live in warm water', 'Animals that sleep all day'], 0, 'The sentence explains it: herbivores "eat only plants."'),
        TWO('claim-evidence',
          { question: 'Part A: Why are boats a danger to manatees?', options: ['Manatees must come to the surface to breathe, where boats can hit them.', 'Boats make the water too warm.', 'Boats eat the sea grass.', 'Manatees are afraid of loud noises.'], correctIndex: 0 },
          { question: 'Part B: Which sentence from the passage best supports your answer in Part A?', options: ['Manatees breathe air, so they must rise to the surface every few minutes.', 'They have no sharp teeth or claws, and they spend their days swimming slowly, resting, and eating.', 'Manatees have very little body fat, so they cannot stand cold water.', 'To protect them, Florida has set up slow-speed zones where boats must slow down.'], correctIndex: 0 },
          'Because manatees breathe air, they have to rise to the surface, which puts them near boats.'),
        MULTI('central-idea', 'Choose TWO details that show manatees are gentle.', ['They have no sharp teeth or claws.', 'They are slow, peaceful animals.', 'They weigh over a thousand pounds.', 'Many of them carry scars from propellers.', 'They can eat about a tenth of their body weight each day.'], [0, 1], 'Having no sharp teeth or claws and being slow and peaceful both show they are gentle.')
      ] }
  ] },

  // ─────────────────────────────────────────────────────────────────────────
  { id: 'pt-6', title: 'Practice Test 6', emoji: '🖐️', blurb: 'A poem about a grandfather and two articles about recess.', passages: [

    { id: 'pt6-a', kind: 'poetry', title: 'Grandpa\'s Hands',
      text: `My grandpa's hands are weathered maps,
With lines like rivers on a plain.
They show the roads he used to walk
Through sunshine, wind, and summer rain.

These hands once fixed a broken swing,
And planted beans in rows so neat.
They taught me how to tie my shoes
And how to whistle on the street.

Now when I hold his hand in mine,
It feels like holding home.
His fingers, strong and kind and slow,
Say, "You are never alone."`,
      items: [
        MC('figurative', 'The speaker says, "My grandpa\'s hands are weathered maps." What does this metaphor suggest?', ['His hands show the long life he has lived.', 'His hands are made of paper.', 'His hands are cold from the weather.', 'He draws maps for a living.'], 0, 'The lines on his hands are compared to rivers and roads, which stand for the places and years he has known.'),
        MC('poetry', 'Which pair of words rhyme in the first stanza?', ['plain and rain', 'maps and lines', 'walk and wind', 'show and roads'], 0, 'Lines 2 and 4 end with "plain" and "rain."'),
        MC('theme', 'Which statement best expresses the theme of the poem?', ['The love and care of family can make us feel safe and at home.', 'Growing old is sad.', 'Everyone should learn to whistle.', 'Maps are the best way to find your way home.'], 0, 'The poem ends with holding Grandpa\'s hand and feeling at home.'),
        TWO('poetry',
          { question: 'Part A: How does the speaker feel when holding Grandpa\'s hand?', options: ['Safe and loved', 'Bored and restless', 'Worried and alone', 'Proud and boastful'], correctIndex: 0 },
          { question: 'Part B: Which line from the poem best supports your answer in Part A?', options: ['It feels like holding home.', 'With lines like rivers on a plain.', 'And planted beans in rows so neat.', 'These hands once fixed a broken swing,'], correctIndex: 0 },
          'Comparing the hand-holding to "holding home" shows a feeling of safety and love.'),
        MULTI('poetry', 'Choose TWO things that Grandpa\'s hands did for the speaker, according to the second stanza.', ['Taught the speaker to tie shoes', 'Taught the speaker to whistle', 'Built a house of sand', 'Painted the speaker\'s room', 'Drove the speaker to school'], [0, 1], 'The second stanza says the hands taught the speaker to tie shoes and to whistle.')
      ] },

    { id: 'pt6-b', kind: 'paired', title: 'Paired Passages: How Long Should Recess Be?',
      text: `Text 1: Longer Recess Helps Students

Schools should give students at least thirty minutes of recess every day. After sitting at desks for hours, kids need to move. Running and playing give their bodies a break and help them feel less stressed. Recess is also when children practice sharing, taking turns, and solving problems with friends. Teachers often notice that students come back from recess ready to focus. A longer recess is a small change that could make the whole school day better.

Text 2: Class Time Is Precious

Recess is fun, but a longer recess is not the answer. Students already have lunch, gym, and breaks between classes. Every extra minute outside is a minute away from reading and math, and many students need that time to catch up. Instead of making recess longer, schools should make sure the time students spend in class is used well. Short stretch breaks inside the classroom can give kids the movement they need without losing lessons.`,
      items: [
        MC('author-perspective', 'Which statement best describes the author\'s point of view in Text 2?', ['Class time is too valuable to give up for a longer recess.', 'Recess is a waste of time.', 'Students do not need to move during the day.', 'Gym class should be longer.'], 0, 'The author says every extra minute outside is a minute away from reading and math.'),
        MC('central-idea', 'What is the central idea of Text 1?', ['A longer recess would help students feel better, learn social skills, and focus in class.', 'Teachers should not give homework.', 'Recess should be shorter than lunch.', 'Children should play only with friends.'], 0, 'The author lists several benefits of a longer recess.'),
        MC('compare-accounts', 'On which point do the authors of both texts seem to agree?', ['Students benefit from chances to move during the school day.', 'Recess should be longer.', 'Students have too many breaks.', 'Math is more important than reading.'], 0, 'Text 1 says kids need to move, and Text 2 suggests stretch breaks to give kids the movement they need.'),
        TWO('claim-evidence',
          { question: 'Part A: What does the author of Text 2 suggest instead of a longer recess?', options: ['Short stretch breaks inside the classroom', 'A longer lunch', 'No recess at all', 'More homework'], correctIndex: 0 },
          { question: 'Part B: Which sentence from Text 2 best supports your answer in Part A?', options: ['Short stretch breaks inside the classroom can give kids the movement they need without losing lessons.', 'Students already have lunch, gym, and breaks between classes.', 'After sitting at desks for hours, kids need to move.', 'Recess is also when children practice sharing, taking turns, and solving problems with friends.'], correctIndex: 0 },
          'The last sentence of Text 2 names the stretch breaks. (Two of the choices come from Text 1.)'),
        MULTI('claim-evidence', 'Choose TWO details from Text 1 that support the claim that recess helps students.', ['Running and playing give their bodies a break and help them feel less stressed.', 'Recess is also when children practice sharing, taking turns, and solving problems with friends.', 'Students already have lunch, gym, and breaks between classes.', 'Every extra minute outside is a minute away from reading and math.', 'Short stretch breaks inside the classroom can give kids the movement they need.'], [0, 1], 'The last three choices come from Text 2.')
      ] }
  ] },

  // ─────────────────────────────────────────────────────────────────────────
  { id: 'pt-7', title: 'Practice Test 7', emoji: '🍰', blurb: 'A funny story about a bake sale and an article about Louis Braille.', passages: [

    { id: 'pt7-a', kind: 'literary', title: 'The Lemon Waterfall Cake',
      text: `Marisol had one job: carry the lemon cake to the school bake sale without dropping it. It was not a hard job. The cake sat on a sturdy plate, and the gym was only two blocks away. Still, her little brother Eli insisted on walking beside her, chattering the whole way.

"Do you think the cake knows it's going to be eaten?" he asked.

"Cakes don't think," said Marisol.

"Then why is it wobbling?"

Marisol glanced down. The cake was, in fact, wobbling. One edge of the frosting had begun to slide. A warm breeze was blowing, and the sun beat down on the sidewalk. The lemon frosting was melting like a snowman in July.

"Hurry," she said. They broke into a jog. By the time they reached the gym, the frosting had run down the sides in sticky yellow streams, and one corner of the cake had a small dent.

Ms. Park, who was running the sale, looked at the cake and tilted her head. "Oh, my," she said. Marisol's cheeks burned. She was sure she had ruined everything.

Then Eli spoke up. "It's a lemon waterfall cake!" he announced. "It's an art cake! It's extra delicious!"

Ms. Park laughed so hard she had to hold the table. She grabbed a marker and made a sign: LEMON WATERFALL CAKE, ONE OF A KIND. She set it beside the plate.

Within ten minutes, the cake was sold to a man who said he had never seen anything so interesting. Marisol stared at her brother. He grinned and shrugged. "Cakes can't think," he said. "But I can."`,
      items: [
        MC('figurative', 'The author writes, "The lemon frosting was melting like a snowman in July." What does this comparison show?', ['The frosting was melting quickly in the heat.', 'The frosting was very cold.', 'The frosting looked like snow.', 'The frosting was made of ice.'], 0, 'A snowman in July would melt fast, so the simile shows the frosting melting quickly.'),
        MC('narrator', 'Which sentence shows that the story is told mostly from Marisol\'s point of view?', ['She was sure she had ruined everything.', 'Eli grinned and shrugged.', 'Ms. Park laughed so hard she had to hold the table.', 'Within ten minutes, the cake was sold to a man.'], 0, 'This sentence tells what Marisol is thinking, which only her point of view can show.'),
        MC('theme', 'Which statement best expresses a theme of the story?', ['Looking at a problem in a new way can turn it into a success.', 'Little brothers should not go to bake sales.', 'Lemon cake is better than chocolate cake.', 'It is always best to carry food alone.'], 0, 'Eli\'s fresh idea turns a messy cake into something people want.'),
        TWO('plot',
          { question: 'Part A: How does Eli help solve the problem?', options: ['He turns the messy cake into something special to sell.', 'He cleans the frosting off the cake.', 'He bakes a new cake.', 'He carries the cake the rest of the way.'], correctIndex: 0 },
          { question: 'Part B: Which sentence from the story best supports your answer in Part A?', options: ['"It\'s a lemon waterfall cake!" he announced.', 'Marisol\'s cheeks burned.', 'Marisol had one job: carry the lemon cake to the school bake sale without dropping it.', 'They broke into a jog.'], correctIndex: 0 },
          'Eli gives the messy cake a new name and sells it as art.'),
        MULTI('plot', 'Choose TWO details that show how the cake changed on the way to the gym.', ['One edge of the frosting had begun to slide.', 'The frosting had run down the sides in sticky yellow streams.', 'The cake sat on a sturdy plate.', 'Ms. Park made a sign.', 'Eli chattered the whole way.'], [0, 1], 'These details describe the cake melting and sliding as they walked.')
      ] },

    { id: 'pt7-b', kind: 'informational', title: 'Louis Braille and the Dots That Changed Reading',
      text: `## A Boy Who Loved to Learn
Louis Braille was born in 1809 in a small town in France. When he was three years old, he hurt his eye with a tool in his father's workshop. The injury led to an infection, and soon Louis lost the sight in both eyes.

At that time, blind children had few chances to go to school. But Louis was bright and curious, and when he was ten, he won a place at a school for blind students in Paris.

## A Problem to Solve
The students there read books with large, raised letters that they traced with their fingers. The books were huge and heavy, and reading them was very slow. Writing was nearly impossible.

Then a soldier named Charles Barbier visited the school. He had invented a code of raised dots and dashes that soldiers could read at night without light. The code used twelve dots, which was too many for a fingertip to feel at once.

## A Better Idea
Louis, only fifteen, studied the code and simplified it. He used just six dots, arranged in two columns of three. By using different combinations of those six dots, he could stand for every letter of the alphabet, as well as numbers and punctuation marks.

Over time, blind people around the world adopted the system, which was named braille in his honor. Today, braille is used in many languages. You may have seen braille on elevator buttons, signs, and food packages.`,
      items: [
        MC('text-features', 'Which section explains why the old way of reading was a problem for blind students?', ['A Problem to Solve', 'A Boy Who Loved to Learn', 'A Better Idea', 'None of the sections'], 0, 'That section describes the huge, heavy books and how slow reading and writing were.'),
        MC('central-idea', 'What is the central idea of this passage?', ['Louis Braille, who was blind, created a system of raised dots that let blind people read and write.', 'Soldiers needed a code to read at night.', 'Paris has many schools for the blind.', 'Books used to have raised letters.'], 0, 'The passage tells how Louis Braille solved a problem with a new system that is still used today.'),
        MC('word-parts', 'In the second section, the word "impossible" has the prefix im-. What does "impossible" mean?', ['Not possible', 'Very possible', 'Possible again', 'Almost possible'], 0, 'The prefix im- means "not," so impossible means not possible.'),
        TWO('claim-evidence',
          { question: 'Part A: Why was Charles Barbier\'s code hard for blind readers to use?', options: ['It had too many dots to feel at once.', 'It was written in a different language.', 'It could only be read at night.', 'It did not have any letters.'], correctIndex: 0 },
          { question: 'Part B: Which sentence from the passage best supports your answer in Part A?', options: ['The code used twelve dots, which was too many for a fingertip to feel at once.', 'The books were huge and heavy, and reading them was very slow.', 'He had invented a code of raised dots and dashes that soldiers could read at night without light.', 'He used just six dots, arranged in two columns of three.'], correctIndex: 0 },
          'The passage says the twelve dots were too many for a fingertip to feel at once.'),
        MULTI('central-idea', 'Choose TWO details that show Louis Braille\'s system was successful.', ['Blind people around the world adopted the system.', 'Braille is used in many languages today.', 'Louis lost the sight in both eyes.', 'Louis won a place at a school in Paris.', 'Charles Barbier invented a code for soldiers.'], [0, 1], 'Being adopted around the world and used in many languages today shows it worked well.')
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
