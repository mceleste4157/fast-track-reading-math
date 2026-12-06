// skills-more.js — extra Reading Skills Coach practice (loaded after skills-literary.js / skills-informational.js).
// Adds a third round to the four skills Leo's report showed as weakest, and bigger banks for the three vocabulary skills.
// Same formats as the other skills files. scripts/check.js validates everything.
window.SKILL_ROUNDS = window.SKILL_ROUNDS || {};
(function () {
  var R = window.SKILL_ROUNDS;

  R['summarize'].push({ title: 'How Bats Help Us', kind: 'article',
    passages: [{ label: 'Article', text: `Bats have a spooky reputation, but they are among the most helpful animals on Earth.

Many bats eat insects. A single bat can eat thousands of insects in one night, including mosquitoes and pests that harm crops. Farmers save money because they need less bug spray.

Other bats feed on nectar and fruit. As they flit from flower to flower, they carry pollen, which helps plants such as agave and bananas make fruit. Fruit-eating bats also drop seeds as they fly, which helps forests grow back.

Sadly, many kinds of bats are in danger. Forests where they live are being cut down, and a disease called white-nose syndrome has killed millions of bats in North America. People can help by protecting forests and putting up bat houses.

So the next time you see a bat at dusk, remember that it is a helper.` }],
    questions: [
      { q: 'Which sentence is the best summary of the article?', options: ['Bats help people by eating insects and spreading pollen and seeds, but many kinds are in danger.', 'Bats eat mosquitoes.', 'Bats are spooky animals that live in caves.', 'People should build bat houses in every yard.'], answer: 0, why: 'A good summary covers the big ideas: what bats do for us and the danger they face.' },
      { q: 'Which detail should be left out of a short summary?', options: ['Plants such as agave and bananas are helped by bats’ pollen.', 'Bats eat insects that harm crops.', 'Bats spread seeds that help forests grow.', 'Many kinds of bats are in danger.'], answer: 0, why: 'The names of the plants are a small example. A summary keeps the big ideas, not every example.' },
      { q: 'Which sentence does NOT belong in a summary because it is an opinion?', options: ['Bats are cuter than dogs.', 'Some bats carry pollen from flower to flower.', 'White-nose syndrome has killed millions of bats.', 'Bats eat thousands of insects a night.'], answer: 0, why: 'The article never says this. A summary has facts from the text, not your own opinions.' },
      { q: 'What is the main idea of the paragraph that begins “Other bats feed on nectar and fruit”?', options: ['Some bats help plants by moving pollen and seeds.', 'Bats like to eat bananas.', 'Forests are growing back.', 'Bats fly very fast.'], answer: 0, why: 'The paragraph tells how nectar and fruit bats carry pollen and seeds. That is its main idea.' }
    ] });

  R['compare-accounts'].push({ title: 'The Old Fort: Two Accounts', kind: 'pair',
    passages: [
      { label: 'Account 1: A student’s journal (written during the trip)', text: `Thursday

We went to the old fort today! The walls are made of tiny shells stuck together. Our guide said the stone is soft, so cannonballs sank into it instead of breaking it.

A ranger fired a cannon, and the boom made my ears ring. My favorite part was climbing to the top. I could see the whole bay and a pelican gliding right over my head!

— Jordan` },
      { label: 'Account 2: From a visitor guide written by the park', text: `Castillo de San Marcos, in St. Augustine, Florida, is the oldest masonry fort in the continental United States. Spanish builders began work on it in 1672 and finished in 1695.

The walls are made of coquina, a stone formed from tiny shells. Because coquina is soft, cannonballs often sank into the walls instead of breaking them. Today, visitors can walk the walls and watch cannon demonstrations.` }
    ],
    questions: [
      { q: 'Which account is a firsthand (primary) account?', options: ['Account 1, because Jordan was there and wrote about it during the trip.', 'Account 2, because it has dates.', 'Both, because they are about the same fort.', 'Neither one.'], answer: 0, why: 'A firsthand account comes from someone who experienced the event. Jordan describes what he saw and heard.' },
      { q: 'Which detail is found ONLY in Jordan’s journal?', options: ['A pelican glided over his head.', 'The fort was finished in 1695.', 'The fort is in St. Augustine.', 'The stone is called coquina.'], answer: 0, why: 'Only someone there that day could tell about the pelican. The other details come from the guide.' },
      { q: 'Which detail is found ONLY in the visitor guide?', options: ['Spanish builders began work in 1672.', 'The cannon was loud.', 'The walls are made of shells.', 'Jordan liked climbing to the top.'], answer: 0, why: 'The dates of building appear only in the guide.' },
      { q: 'What do both accounts say?', options: ['The walls are made of shells, and cannonballs sink into them.', 'The fort was built in 1672.', 'A pelican lives at the fort.', 'The guide was named Jordan.'], answer: 0, why: 'Both say the walls are shell stone and cannonballs sank into the soft walls instead of breaking them.' }
    ] });

  R['text-features'].push({ title: 'Frogs and Toads', kind: 'article',
    passages: [{ label: 'Article', text: `# Frogs and Toads

Frogs and toads are both **amphibians**. They start life in water as tadpoles and later grow legs and lungs. But frogs and toads are not exactly the same.

# Skin

A frog's skin is smooth and moist. A toad's skin is dry and bumpy.

# Legs

Frogs have long, strong back legs for leaping. Toads have shorter legs, so they hop or crawl instead.

# Where They Live

Most frogs live near water. Toads spend more of their time on land, though they return to water to lay their eggs. Frogs lay eggs in clumps. Toads lay eggs in long chains.

Caption: A frog (left) has smooth skin and long legs. A toad (right) has bumpy skin and shorter legs.` }],
    questions: [
      { q: 'Under which heading would you look to learn how frogs and toads move?', options: ['Legs', 'Skin', 'Where They Live', 'Frogs and Toads'], answer: 0, why: 'Leaping, hopping, and crawling are explained under “Legs”.' },
      { q: 'How is the article mostly organized?', options: ['It compares and contrasts frogs and toads.', 'It lists steps in order.', 'It tells a problem and a solution.', 'It tells a story.'], answer: 0, why: 'The writer tells how frogs and toads are alike and different under each heading.' },
      { q: 'Why is the word **amphibians** in bold?', options: ['It is an important word that the text explains.', 'It is the name of a pond.', 'It is the title.', 'It tells where to look next.'], answer: 0, why: 'Bold words are important, and the sentences after the word help explain it.' },
      { q: 'What does the caption help the reader understand?', options: ['How a frog and a toad look different.', 'How tadpoles breathe.', 'Where frogs lay eggs.', 'Why frogs live near water.'], answer: 0, why: 'The caption describes the picture and points out smooth skin and long legs versus bumpy skin and shorter legs.' },
      { q: 'Which detail tells how frogs’ eggs are different from toads’ eggs?', options: ['Frogs lay eggs in clumps; toads lay them in long chains.', 'Frogs have smooth skin.', 'Both start as tadpoles.', 'Toads spend more time on land.'], answer: 0, why: 'This is a difference in how they lay eggs. The other choices are about other topics or something they share.' }
    ] });

  R['claim-evidence'].push({ title: 'Give Us Longer Recess', kind: 'article',
    passages: [{ label: 'Opinion piece', text: `Our school should give students a longer recess. Right now we get only fifteen minutes, and that is not enough.

First, exercise is good for kids. Doctors say that children should get about sixty minutes of physical activity every day. Running and playing at recess helps us reach that goal and keeps our hearts healthy.

Second, recess helps us focus. After a break to play, students come back to class ready to listen. Many teachers say their students pay better attention after they have been outside.

Finally, recess is where friendships grow. Playing tag or building a fort together teaches us to share, to take turns, and to solve problems.

Fifteen minutes is too short for all of these good things. Our school should give us thirty.` }],
    questions: [
      { q: 'What is the author’s claim?', options: ['Our school should give students a longer recess.', 'Kids should not do homework.', 'Tag is the best game.', 'Doctors should visit schools.'], answer: 0, why: 'The first sentence states what the author wants: a longer recess.' },
      { q: 'Which sentence is evidence that exercise is good for kids?', options: ['Doctors say that children should get about sixty minutes of physical activity every day.', 'Our school should give us thirty minutes.', 'Fifteen minutes is too short.', 'Recess is where friendships grow.'], answer: 0, why: 'This is a fact from experts that backs up the reason. The others are opinions or the claim.' },
      { q: 'Which is one of the author’s reasons?', options: ['Recess helps students focus.', 'Doctors wear white coats.', 'Fort building is easy.', 'Teachers are tired.'], answer: 0, why: 'The author gives three reasons: exercise, focus, and friendships.' },
      { q: 'Which new fact would best support the author’s claim?', options: ['A school that added ten minutes of recess saw students pay better attention in class.', 'Some schools have a playground.', 'Lunch is at noon.', 'Fort building takes teamwork.'], answer: 0, why: 'It directly shows that more recess helps students, which supports the claim.' }
    ] });

  // ── Bigger banks ───────────────────────────────────────────────────────────
  R['context-clues'][0].bank.push(
    { text: 'The path was **treacherous**. Loose rocks slid under our feet, and one wrong step could mean a long fall.', q: 'What does **treacherous** mean?', options: ['dangerous', 'beautiful', 'short', 'quiet'], answer: 0, why: 'Loose rocks and a long fall are clues that the path was dangerous.' },
    { text: 'Mom was **furious** when she saw the muddy footprints all over the clean floor. Her face turned red and she raised her voice.', q: 'What does **furious** mean?', options: ['very angry', 'very sleepy', 'very proud', 'very silly'], answer: 0, why: 'A red face and a raised voice show she was very angry.' },
    { text: 'The magician’s trick was so **baffling** that nobody in the audience could figure out how he did it.', q: 'What does **baffling** mean?', options: ['confusing', 'boring', 'loud', 'colorful'], answer: 0, why: 'Nobody could figure it out, so it was confusing.' },
    { text: 'The little boy was **ecstatic** when he saw the puppy. He jumped up and down and clapped his hands.', q: 'What does **ecstatic** mean?', options: ['extremely happy', 'a bit worried', 'very tired', 'angry'], answer: 0, why: 'Jumping up and down and clapping are clues of extreme happiness.' },
    { text: 'We have to **conserve** water during the drought. That means we should use as little as we can.', q: 'What does **conserve** mean?', options: ['use carefully and save', 'waste', 'pour out', 'drink fast'], answer: 0, why: 'The next sentence explains it: use as little as we can.' },
    { text: 'The soldier was very **courageous**. Even though he was scared, he ran into the burning building to rescue the child.', q: 'What does **courageous** mean?', options: ['brave', 'lazy', 'greedy', 'confused'], answer: 0, why: 'Doing something scary to help others shows bravery.' },
    { text: 'The lake was so **tranquil** that not one ripple moved across its surface.', q: 'What does **tranquil** mean?', options: ['calm and still', 'stormy', 'muddy', 'cold'], answer: 0, why: 'Not one ripple tells you the water was calm and still.' },
    { text: 'My cat is very **curious**. She sniffs every new box and peeks into every bag.', q: 'What does **curious** mean?', options: ['eager to learn or explore', 'afraid of everything', 'always sleeping', 'very loud'], answer: 0, why: 'Sniffing and peeking show she wants to explore new things.' },
    { text: 'The rabbit’s fur was so **dense** that I could not see its skin, even when I looked closely.', q: 'What does **dense** mean?', options: ['thick and packed closely', 'thin and light', 'brightly colored', 'wet'], answer: 0, why: 'If you cannot see the skin through the fur, the fur is thick and packed closely.' },
    { text: 'The boy’s **gesture** was easy to understand. He waved his hand to say, “Come here!”', q: 'What does **gesture** mean?', options: ['a body movement that communicates', 'a loud shout', 'a kind of food', 'a written note'], answer: 0, why: 'He waved his hand to say something, so a gesture is a movement that communicates a message.' },
    { text: 'The little girl held her teddy bear in her **grasp**.', q: 'Which meaning of **grasp** fits this sentence?', options: ['a tight hold', 'to understand', 'a kind of grass', 'to throw'], answer: 0, why: 'She is holding a teddy bear, so grasp means a hold.' },
    { text: 'The students waited for the bell to **ring** so they could go to lunch.', q: 'Which meaning of **ring** fits this sentence?', options: ['to make a bell sound', 'a circle of metal worn on a finger', 'to call on the phone', 'a place for boxing'], answer: 0, why: 'A bell that rings makes a sound.' }
  );

  R['word-parts'][0].bank.push(
    { q: 'The prefix **sub-** means “under”. What is a **submarine**?', options: ['a boat that travels under the water', 'a plane that flies high', 'a tall building', 'a very fast car'], answer: 0, why: 'sub- (under) + marine (sea) = under the sea.' },
    { q: 'The prefix **tri-** means “three”. How many wheels does a **tricycle** have?', options: ['three', 'two', 'four', 'six'], answer: 0, why: 'tri- means three.' },
    { q: 'The prefix **bi-** means “two”. What is a **bicycle**?', options: ['a vehicle with two wheels', 'a vehicle with one wheel', 'a very big boat', 'a type of train'], answer: 0, why: 'bi- (two) + cycle (wheel) = a two-wheeled vehicle.' },
    { q: 'The prefix **over-** means “too much”. What does **overcooked** mean?', options: ['cooked too long', 'not cooked at all', 'cooked again', 'cooked well'], answer: 0, why: 'over- (too much) + cooked = cooked too much.' },
    { q: 'The suffix **-ly** often means “in a certain way”. What does **slowly** mean?', options: ['in a slow way', 'not slow', 'very fast', 'a person who is slow'], answer: 0, why: 'slow + -ly = in a slow way.' },
    { q: 'The suffix **-ment** makes a word mean “the result of”. What is a **government**?', options: ['a group that governs or rules', 'a place to play', 'a type of food', 'a short rest'], answer: 0, why: 'govern + -ment = the group or system that governs.' },
    { q: 'The root **scrib** or **script** means “write”. What does a **scribe** do?', options: ['writes', 'sings', 'cooks', 'builds'], answer: 0, why: 'scrib means write. A scribe is a person who writes.' },
    { q: 'The root **vis** means “see”. What does **invisible** mean?', options: ['not able to be seen', 'easy to see', 'seen twice', 'seen before'], answer: 0, why: 'in- (not) + vis (see) + -ible (able) = not able to be seen.' },
    { q: 'The root **mem** means “remember”. Which word means something that helps you remember a past event?', options: ['memory', 'meter', 'metal', 'melon'], answer: 0, why: 'mem (remember) is in the word memory.' }
  );

  R['figurative'][0].bank.push(
    { text: 'The stars were diamonds scattered across the night sky.', q: 'What does this metaphor tell you about the stars?', options: ['They sparkled brightly.', 'They were very heavy.', 'They were made of stone.', 'They were very warm.'], answer: 0, why: 'Diamonds sparkle. The metaphor says the stars looked like sparkling jewels.' },
    { text: 'My stomach was doing flips before the big game.', q: 'What does this sentence mean?', options: ['The speaker felt nervous.', 'The speaker was doing gymnastics.', 'The speaker was hungry.', 'The speaker was sleepy.'], answer: 0, why: 'Nervous feelings are often described like flips in the stomach.' },
    { text: 'The tired puppy was a limp noodle in my arms.', q: 'What does this metaphor mean?', options: ['The puppy was relaxed and floppy.', 'The puppy was hungry.', 'The puppy was angry.', 'The puppy was cold.'], answer: 0, why: 'A noodle is soft and floppy, so the puppy was relaxed and limp.' },
    { text: 'The old car coughed and wheezed up the hill.', q: 'What kind of figurative language is “coughed and wheezed”?', options: ['personification', 'simile', 'idiom', 'alliteration'], answer: 0, why: 'A car is given human actions, coughing and wheezing. That is personification.' },
    { text: 'You can’t judge a book by its cover.', q: 'What does this idiom mean?', options: ['You should not decide what something is like only by how it looks.', 'You should never read books.', 'Covers are not important.', 'Libraries are quiet.'], answer: 0, why: 'It means looks can fool you, so learn more before you decide.' },
    { text: 'Her smile was as bright as the sun.', q: 'Why does the author compare her smile to the sun?', options: ['to show it was warm and cheerful', 'to say she was hot', 'to say it was daytime', 'to say she was in the sun'], answer: 0, why: 'The sun is bright and warm, so the simile shows a cheerful smile.' }
  );
})();
