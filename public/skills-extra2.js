// skills-extra2.js — more rounds for the skills that only had two: Central Idea, Author's Perspective (informational,
// the weakest area on the FAST report), plus Narrator, Plot and Theme. Loaded after skills-extra.js.
// All text is original. Same formats as the other skills files; scripts/check.js validates every question.
window.SKILL_ROUNDS = window.SKILL_ROUNDS || {};
(function () {
  var R = window.SKILL_ROUNDS;

  // ── Central idea ──────────────────────────────────────────────────────────
  R['central-idea'].push({ title: 'Why Sleep Matters', kind: 'article',
    passages: [{ label: 'Article', text: `Sleep may seem like wasted time, but your body is hard at work while you rest.

During sleep, your brain sorts through what you learned during the day and stores the important parts. That is why students who sleep well remember more of what they study.

Sleep also helps your body grow and heal. Muscles repair themselves, and your body makes the chemicals that help fight sickness.

Kids your age need nine to twelve hours of sleep each night. Getting enough rest helps you think, grow, and stay healthy.` }],
    questions: [
      { q: 'What is the central idea of the article?', options: ['Sleep is important because it helps your brain and body.', 'Kids should go to school earlier.', 'Dreams are always scary.', 'Muscles are the strongest part of the body.'], answer: 0, why: 'Every paragraph tells a way that sleep helps you.' },
      { q: 'Which detail supports the central idea?', options: ['During sleep, your brain stores the important parts of what you learned.', 'Kids wake up at different times.', 'Some beds are very soft.', 'People dream in color.'], answer: 0, why: 'It shows one way sleep helps you, which supports the main idea.' },
      { q: 'Which detail does NOT support the central idea?', options: ['Some people like to sleep with a nightlight.', 'Muscles repair themselves during sleep.', 'Sleep helps you fight sickness.', 'Students who sleep well remember more.'], answer: 0, why: 'A nightlight preference does not tell why sleep matters.' },
      { q: 'Which title best fits the article?', options: ['Your Body at Work While You Sleep', 'The Best Pillows for Kids', 'How to Stay Up Late', 'Dreams and Nightmares'], answer: 0, why: 'A good title matches the central idea: your body and brain are busy while you sleep.' }
    ] });

  R['central-idea'].push({ title: 'The Amazing Hummingbird', kind: 'article',
    passages: [{ label: 'Article', text: `The hummingbird is the smallest bird in the world, but it is full of surprises.

Its wings beat so fast, about fifty times each second, that they blur and make a humming sound. That speed lets the hummingbird do something no other bird can: fly backward.

A hummingbird also needs to eat all day. Its heart beats over a thousand times a minute, so it must sip sweet nectar from flowers every few minutes to keep its energy up.

Some hummingbirds even fly more than 500 miles across the ocean without stopping. For a bird that weighs less than a nickel, that is an incredible journey.` }],
    questions: [
      { q: 'What is the central idea of the article?', options: ['The hummingbird is a tiny bird with amazing abilities.', 'Nectar is the best food for all birds.', 'Birds should not fly over oceans.', 'Nickels are very light.'], answer: 0, why: 'The details all show surprising things this small bird can do.' },
      { q: 'Which detail BEST supports the central idea?', options: ['Hummingbirds can fly backward.', 'Hummingbirds visit flowers.', 'A nickel is a coin.', 'Some birds are large.'], answer: 0, why: 'No other bird can do it, so it shows how amazing the hummingbird is.' },
      { q: 'Why does the author include that some hummingbirds fly 500 miles across the ocean?', options: ['To show how impressive such a small bird is', 'To explain how to read a map', 'To give directions to a flower garden', 'To describe the ocean'], answer: 0, why: 'The long trip is an incredible feat for such a tiny bird.' },
      { q: 'Which sentence states a main idea of the THIRD paragraph?', options: ['Hummingbirds need to eat nectar all day to keep their energy up.', 'Wings blur when they move fast.', 'Hummingbirds are the smallest birds.', 'Hummingbirds cross the ocean.'], answer: 0, why: 'The third paragraph is about the hummingbird’s fast heart and constant need for food.' }
    ] });

  R['central-idea'].push({ title: 'Recycling Makes a Difference', kind: 'article',
    passages: [{ label: 'Article', text: `Every day, people throw away tons of trash. Much of it could be used again.

When we recycle paper, we save trees. One ton of recycled paper can save about seventeen trees. When we recycle metal cans, factories use less energy than they would to make new ones.

Recycling also keeps trash out of landfills, the huge pits where garbage is buried. Landfills take up land and can pollute the soil and water.

Recycling is easy to start. Rinse out a can, put it in the right bin, and you have already helped the planet.` }],
    questions: [
      { q: 'What is the central idea of the article?', options: ['Recycling helps the planet, and it is easy to do.', 'Landfills are the best place for trash.', 'Metal is more important than paper.', 'Factories should close.'], answer: 0, why: 'The article gives several reasons recycling helps and ends by saying it is easy.' },
      { q: 'Which detail supports the idea that recycling helps save resources?', options: ['One ton of recycled paper can save about seventeen trees.', 'Landfills are pits.', 'Cans can be rinsed.', 'People throw away trash every day.'], answer: 0, why: 'Saving trees is a clear example of saving resources.' },
      { q: 'What is the main idea of the last paragraph?', options: ['Anyone can start recycling in simple ways.', 'Cans are dangerous.', 'Recycling is too hard for kids.', 'Bins are expensive.'], answer: 0, why: 'It says rinse a can, use the right bin, and you have helped.' },
      { q: 'Which would be the BEST title?', options: ['Why Recycling Matters', 'The History of Cans', 'How Trees Grow', 'A Trip to the Landfill'], answer: 0, why: 'It matches the central idea of the whole article.' }
    ] });

  // ── Author's perspective ─────────────────────────────────────────────────
  R['author-perspective'].push({ title: 'Homework: Less Is More', kind: 'article',
    passages: [{ label: 'Opinion piece', text: `Elementary students should get less homework. After a full day of school, kids need time to play, rest, and spend time with family.

Studies show that long homework assignments do not help young children learn more. Instead, they leave kids tired and cranky. A short, focused assignment is far better than an hour of busywork.

Some teachers say homework builds responsibility. That may be true, but responsibility can also grow from chores or caring for a pet. It is time for schools to change their thinking.` }],
    questions: [
      { q: 'What is the author’s opinion about homework?', options: ['Elementary students should have less of it.', 'Students should have more of it.', 'Homework should be graded harder.', 'Homework should be done on weekends only.'], answer: 0, why: 'The first sentence states it: elementary students should get less homework.' },
      { q: 'Which phrase shows the author’s feelings?', options: ['“far better than an hour of busywork”', '“After a full day of school”', '“Some teachers say”', '“Studies show”'], answer: 0, why: 'Calling long homework “busywork” shows the author does not value it.' },
      { q: 'How does the author respond to teachers who think homework builds responsibility?', options: ['By saying chores or caring for a pet can also build it', 'By agreeing completely', 'By ignoring them', 'By saying teachers are unkind'], answer: 0, why: 'The author admits it may be true, then offers another way to learn responsibility.' },
      { q: 'What is the author’s main purpose?', options: ['To persuade readers that homework should be reduced', 'To entertain readers with a funny story', 'To teach how to do math', 'To describe a school day'], answer: 0, why: 'The author gives reasons and ends with a call to change, which is persuading.' }
    ] });

  R['author-perspective'].push({ title: 'Two Views of the Same Park', kind: 'pair',
    passages: [
      { label: 'Writer A: A neighbor', text: `Everyone should be thrilled about the plan to build a skate park in Riverside Park. For too long, kids have had nowhere safe to ride. A skate park will give them a place to practice, make friends, and stay active. Anyone who opposes it clearly does not care about young people.` },
      { label: 'Writer B: Another neighbor', text: `The plan to put a skate park in Riverside Park worries me. That space is one of the last quiet green areas in our neighborhood. A skate park will bring noise and crowds, and it will replace the grass and trees where families picnic. We should find a different place for it.` }
    ],
    questions: [
      { q: 'How does Writer A feel about the skate park?', options: ['Positive: Writer A strongly supports it.', 'Negative: Writer A wants to stop it.', 'Neutral: Writer A has no opinion.', 'Confused: Writer A does not know about it.'], answer: 0, why: 'Words like “thrilled” and “should be” show strong support.' },
      { q: 'Which words show Writer B’s concern?', options: ['“worries me,” “noise and crowds”', '“thrilled,” “friends”', '“practice,” “active”', '“nowhere safe”'], answer: 0, why: 'Writer B uses worried and negative words to show concern.' },
      { q: 'What do both writers care about?', options: ['What is best for their neighborhood', 'Making money', 'Owning a skateboard', 'Winning an election'], answer: 0, why: 'Both give reasons that connect to how the park should be used by neighbors.' },
      { q: 'Which statement from Writer A is an unfair attack instead of a reason?', options: ['“Anyone who opposes it clearly does not care about young people.”', '“For too long, kids have had nowhere safe to ride.”', '“A skate park will give them a place to practice.”', '“They can make friends and stay active.”'], answer: 0, why: 'Insulting people who disagree is not a reason. Reasons give facts or examples.' }
    ] });

  R['author-perspective'].push({ title: 'Why I Love Rainy Days', kind: 'article',
    passages: [{ label: 'Opinion piece', text: `Some people groan when they hear rain on the window, but rainy days are the best days of all.

The air smells fresh and clean, like earth and new leaves. Puddles are perfect for splashing, and a cozy blanket and a good book feel even better when the sky is gray.

Rain also does important work. It fills the rivers and helps farmers' crops grow. A world with no rainy days would be dry and dull.

So the next time clouds roll in, don't frown. Grab an umbrella, or your rain boots, and enjoy it!` }],
    questions: [
      { q: 'How does the author feel about rainy days?', options: ['The author loves them.', 'The author dislikes them.', 'The author is afraid of them.', 'The author does not notice them.'], answer: 0, why: 'The title and first sentence say rainy days are “the best days of all”.' },
      { q: 'Which words show how the author feels?', options: ['“perfect,” “best days of all,” “cozy”', '“fills,” “rivers,” “crops”', '“Some people,” “groan”', '“clouds roll in”'], answer: 0, why: 'These are positive words chosen to show the author’s love of rain.' },
      { q: 'Which reason does the author give that is about how rain helps people and nature?', options: ['Rain fills the rivers and helps crops grow.', 'Puddles are perfect for splashing.', 'A blanket feels cozy.', 'Rain boots come in many colors.'], answer: 0, why: 'It tells about rain doing important work, not just feeling good.' },
      { q: 'What does the author want readers to do in the last paragraph?', options: ['Enjoy rainy days instead of frowning at them', 'Stay inside forever', 'Plant a garden', 'Buy a new umbrella'], answer: 0, why: 'The author says “don’t frown” and “enjoy it”.' }
    ] });

  // ── Narrator & point of view ─────────────────────────────────────────────
  R['narrator'].push({ title: 'The Lost Mitten', kind: 'story',
    passages: [{ label: 'Story', text: `I was sure I had put my red mitten in my coat pocket. But when I got to the playground, my pocket was empty. My fingers were freezing, and I felt like crying.

"I'll help you look," said my friend Tomas. We walked back along the path, searching under the bushes and behind the bench. At last Tomas shouted, "Found it!" It was hanging on a branch, where someone had hung it so the owner could see it.

I put it on and smiled. My hand was warm again, and so was my heart.` }],
    questions: [
      { q: 'Who is telling this story?', options: ['The girl or boy who lost the mitten (the narrator is a character)', 'Tomas', 'A narrator who is not in the story', 'The person who hung the mitten'], answer: 0, why: 'The word “I” is used for the one who lost the mitten.' },
      { q: 'What point of view is the story told from?', options: ['First person', 'Second person', 'Third person', 'Fourth person'], answer: 0, why: 'First-person stories use “I” and “my”.' },
      { q: 'How can you tell?', options: ['The narrator uses the words “I,” “my,” and “me.”', 'The narrator uses “he” and “she.”', 'The story talks to the reader as “you.”', 'The narrator knows everyone’s thoughts.'], answer: 0, why: '“I was sure…”, “my pocket” show the narrator is a character.' },
      { q: 'Which detail do we learn ONLY because the narrator is telling the story?', options: ['The narrator felt like crying when the mitten was missing.', 'Tomas shouted, “Found it!”', 'The mitten was on a branch.', 'They walked along the path.'], answer: 0, why: 'A first-person narrator shares their own thoughts and feelings.' }
    ] });

  R['narrator'].push({ title: 'The Dragon Kite Contest', kind: 'story',
    passages: [{ label: 'Story', text: `On the morning of the kite contest, Ming's hands trembled as she carried her dragon kite to the field. Her brother Wei, who had helped build it, walked beside her. Neither of them said a word.

Ming thought about how the paper tail had ripped twice. Wei, however, was thinking about how proud he was of her. When the starting whistle blew, Ming ran. The dragon rose, wobbled, and then soared above the crowd.

Wei grinned, and Ming finally let out the breath she had been holding.` }],
    questions: [
      { q: 'What point of view is this story told from?', options: ['Third person', 'First person', 'Second person', 'It has no narrator'], answer: 0, why: 'The narrator uses names and “she” and “he”, and is not a character in the story.' },
      { q: 'What does the narrator know that a first-person narrator like Ming would NOT know?', options: ['What Wei was thinking', 'That the kite was a dragon', 'That the contest started with a whistle', 'That the tail ripped twice'], answer: 0, why: 'This narrator can tell what more than one character is thinking.' },
      { q: 'How would the story change if Ming told it using “I”?', options: ['We would no longer know how Wei felt inside.', 'We would know every character’s thoughts.', 'The kite would not fly.', 'The story would be about Wei.'], answer: 0, why: 'A first-person narrator can only tell what they know and feel.' },
      { q: 'Which sentence gives the narrator’s view of what Wei felt?', options: ['“Wei, however, was thinking about how proud he was of her.”', '“Her brother Wei walked beside her.”', '“The dragon rose, wobbled, and then soared.”', '“Neither of them said a word.”'], answer: 0, why: 'The narrator tells Wei’s inner thoughts, which only a narrator outside the story can do.' }
    ] });

  // ── Plot ──────────────────────────────────────────────────────────────────
  R['plot'].push({ title: 'The Last Cookie', kind: 'story',
    passages: [{ label: 'Story', text: `One rainy afternoon, Dad baked a batch of cookies, and the twins, Ana and Eli, could hardly wait. When the tray cooled, only one cookie was left. Both twins reached for it at the same time.

"I saw it first!" said Ana. "I'm older by two minutes!" said Eli. Soon they were arguing so loudly that their dog hid under the table.

Then Ana had an idea. She broke the cookie exactly in half and handed Eli the bigger piece. "You can have more," she said. Eli smiled and gave a little piece back. They sat together and munched in peace.` }],
    questions: [
      { q: 'What is the setting of the story?', options: ['A rainy afternoon at the twins’ home', 'A sunny day at school', 'A bakery at night', 'A park in summer'], answer: 0, why: 'The setting tells when and where the story takes place.' },
      { q: 'What is the main problem (conflict)?', options: ['Ana and Eli both want the last cookie.', 'The dog is hiding.', 'Dad burned the cookies.', 'The twins cannot find the tray.'], answer: 0, why: 'The problem begins when both twins reach for the one cookie left.' },
      { q: 'What is the climax (turning point) of the story?', options: ['Ana has an idea and shares the cookie.', 'Dad bakes the cookies.', 'The twins reach for the cookie.', 'The dog hides under the table.'], answer: 0, why: 'The turning point is when the problem starts to be solved: Ana breaks the cookie in half.' },
      { q: 'How is the problem solved (resolution)?', options: ['They share the cookie and enjoy it together.', 'Dad bakes more cookies.', 'The dog eats the cookie.', 'Eli takes the whole cookie.'], answer: 0, why: 'Ana breaks the cookie in half, Eli gives a bit back, and they eat in peace.' }
    ] });

  R['plot'].push({ title: 'Lost in the Fog', kind: 'story',
    passages: [{ label: 'Story', text: `Camila and her grandfather were sailing their little boat on a calm morning when a thick fog rolled in. Soon Camila could not see the shore or even the front of the boat.

"Don't worry," said Grandpa, but his voice shook a little. They had no map, and the compass had fallen overboard that morning.

Camila listened. Far away, she heard a faint bell ringing. "That's the buoy near the harbor!" she cried. Grandpa steered toward the sound, and bit by bit, the dock appeared through the mist. They tied up the boat, safe and sound, and Grandpa gave her a big hug.` }],
    questions: [
      { q: 'What event starts the problem?', options: ['A thick fog rolls in.', 'Grandpa gives a hug.', 'Camila hears a bell.', 'The boat is tied up.'], answer: 0, why: 'The fog makes them unable to see the shore, which begins the conflict.' },
      { q: 'What makes the problem harder?', options: ['They have no map and the compass is gone.', 'The water is warm.', 'Camila likes the bell.', 'The boat is red.'], answer: 0, why: 'Without a map or compass, it is hard to find the way back.' },
      { q: 'Which event is the climax?', options: ['Camila hears the bell and Grandpa steers toward it.', 'They go sailing.', 'Grandpa says, “Don’t worry.”', 'They tie up the boat.'], answer: 0, why: 'The bell is the moment that makes the problem begin to be solved.' },
      { q: 'How does the story end?', options: ['They reach the dock safely.', 'They stay lost in the fog.', 'The boat sinks.', 'Camila finds the compass.'], answer: 0, why: 'The dock appears through the mist and they tie up safely.' }
    ] });

  // ── Theme ─────────────────────────────────────────────────────────────────
  R['theme'].push({ title: 'The Tortoise Who Asked for Help', kind: 'story',
    passages: [{ label: 'Story', text: `Old Tortoise wanted to cross the river to reach the sweet berry bushes, but he was too slow to swim. "I can do it myself," he said, and tried to push a log into the water. The log was too heavy.

Day after day he tried, and day after day he failed. Finally, a family of beavers asked, "Why don't you let us help?"

Tortoise sighed. "I thought I had to do it alone." Together, they rolled the log into the water in just a few minutes. Tortoise floated across and had berries for supper.` }],
    questions: [
      { q: 'Which statement best expresses the theme?', options: ['It is okay to ask for help when you need it.', 'Slow animals are always unlucky.', 'Berries are the best food.', 'Logs float better than boats.'], answer: 0, why: 'Tortoise failed alone but succeeded when he accepted help.' },
      { q: 'Which detail BEST shows the theme?', options: ['Together, they rolled the log into the water in just a few minutes.', 'Tortoise wanted berries.', 'The river was wide.', 'The beavers lived nearby.'], answer: 0, why: 'It shows that working together solved the problem he could not solve alone.' },
      { q: 'What lesson does Tortoise learn?', options: ['He does not have to do everything alone.', 'He should never cross rivers.', 'Beavers are mean.', 'Logs are too heavy.'], answer: 0, why: 'He says, “I thought I had to do it alone,” then is glad he accepted help.' },
      { q: 'Which is a TOPIC of the story rather than a theme?', options: ['Crossing a river', 'Asking for help is wise', 'Pride can keep us from help', 'Teamwork solves problems'], answer: 0, why: 'A topic is what the story is about in a word or two. A theme is the message about life.' }
    ] });

  R['theme'].push({ title: 'The Tryout', kind: 'story',
    passages: [{ label: 'Story', text: `Mateo had practiced piano for months. At the school talent tryout, he sat down and began his song, but his fingers slipped and he hit a wrong note. His face turned red.

He wanted to run from the stage. Instead, he took a breath and kept playing. By the last line, his hands were steady, and the music flowed.

He did not win a spot in the show, but Mr. Banks, the music teacher, shook his hand. "Mistakes happen to every musician," he said. "What matters is that you kept going." Mateo smiled. He signed up to try again next year.` }],
    questions: [
      { q: 'Which statement best expresses the theme?', options: ['Keep going even when you make a mistake.', 'Pianos are hard to play.', 'Winning is the only thing that matters.', 'Talent shows are boring.'], answer: 0, why: 'Mateo made a mistake, kept playing, and was praised for it.' },
      { q: 'Which detail BEST supports the theme?', options: ['Mateo took a breath and kept playing.', 'Mateo practiced for months.', 'Mr. Banks is the music teacher.', 'The tryout was at school.'], answer: 0, why: 'It shows Mateo continuing after the mistake, which is the lesson.' },
      { q: 'What does Mr. Banks’s comment add to the theme?', options: ['It confirms that mistakes are normal and what matters is not giving up.', 'It shows the tryout was easy.', 'It proves Mateo won.', 'It tells the date of the show.'], answer: 0, why: 'He says “What matters is that you kept going”, which states the lesson.' },
      { q: 'How does Mateo change from the beginning of the story to the end?', options: ['He goes from embarrassed to hopeful.', 'He goes from happy to angry.', 'He goes from brave to afraid.', 'He does not change.'], answer: 0, why: 'He is embarrassed after the wrong note and ends smiling and planning to try again.' }
    ] });
})();
