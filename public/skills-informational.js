// skills-informational.js — Reading Skills Coach rounds for informational + cross-genre skills:
// summarize, compare-accounts, text-features, claim-evidence, central-idea, author-perspective.
// All passages are original. Round = { title, kind: 'story'|'article'|'pair', passages:[{label,text}], questions:[{q,options[4],answer,why}] }.
// Passage markup: blank line = paragraph; a line starting "# " is a heading; a line starting "Caption:" is a picture caption; **bold** words.
window.SKILL_ROUNDS = window.SKILL_ROUNDS || {};

window.SKILL_ROUNDS['summarize'] = [
  { title: 'The Honeybee’s Day', kind: 'article',
    passages: [{ label: 'Article', text: `A worker honeybee has a busy life. When she is young, she stays inside the hive. She cleans the cells where eggs are laid and feeds the baby bees, called larvae.

As she gets older, she builds wax honeycomb and guards the hive's entrance from visitors who do not belong.

In the last weeks of her life, she becomes a forager. She flies out to flowers, drinking nectar and gathering pollen. Back at the hive, she dances to tell the other bees where the best flowers are. A worker bee in summer lives only about five or six weeks, but together the workers keep the whole hive alive.` }],
    questions: [
      { q: 'Which sentence is the best summary of the article?', options: ['A worker honeybee does different jobs as she grows older, and together the workers keep the hive alive.', 'Honeybees make honey and sting people.', 'Baby bees are called larvae and live in cells.', 'Honeybees dance because they like music.'], answer: 0, why: 'A good summary tells the big ideas in a short way. The other choices are too small or are not in the article.' },
      { q: 'Which sentence is too small a detail to belong in a short summary?', options: ['The baby bees are called larvae.', 'Worker bees change jobs as they get older.', 'Foragers gather nectar and pollen.', 'Together, the workers keep the hive alive.'], answer: 0, why: 'The name for baby bees is a small detail. A summary keeps the big ideas.' },
      { q: 'Which job does a worker honeybee do LAST in her life?', options: ['She becomes a forager and gathers food.', 'She cleans the egg cells.', 'She feeds the larvae.', 'She builds honeycomb.'], answer: 0, why: 'The article says “in the last weeks of her life, she becomes a forager”. A summary keeps events in order.' },
      { q: 'Which sentence does NOT belong in a summary because it is an opinion?', options: ['Bees are the most amazing insects ever.', 'Worker bees guard the hive.', 'Workers dance to share where flowers are.', 'A summer worker lives about five or six weeks.'], answer: 0, why: 'A summary tells what the text says, not your own opinions.' }
    ] },
  { title: 'The Lost Kite', kind: 'story',
    passages: [{ label: 'Story', text: `On Saturday, Noah took his new red kite to the park. The wind was strong, and the kite shot high into the sky. Noah laughed as it danced above the trees.

Suddenly the string snapped. The kite flew away over the pond and landed in a tall oak tree. Noah tried to reach it, but the branches were too high. He felt like crying.

A park ranger saw him and brought a long pole with a hook. She carefully lifted the kite from the branches and handed it back. "Thank you!" said Noah. He tied the string tight, and this time he held on with both hands.` }],
    questions: [
      { q: 'Which sentence is the best summary of the story?', options: ['Noah’s kite broke loose and got stuck in a tree, but a park ranger helped him get it back.', 'Noah went to the park on Saturday.', 'A park ranger has a long pole with a hook.', 'Noah is sad because kites are hard to fly.'], answer: 0, why: 'It includes the problem and how it was solved in a short way.' },
      { q: 'Which sentence should NOT be in a summary because it is not in the story?', options: ['Noah’s mom bought him the kite for his birthday.', 'The string snapped.', 'The kite landed in an oak tree.', 'A ranger got the kite down.'], answer: 0, why: 'The story never says where the kite came from. A summary uses only what is in the text.' },
      { q: 'Which list shows the main events in the correct order?', options: ['The kite flies high → the string snaps → a ranger helps get it back', 'A ranger helps → the string snaps → the kite flies high', 'The string snaps → the kite flies high → a ranger helps', 'Noah cries → a ranger helps → the kite flies high'], answer: 0, why: 'A summary keeps the events in the same order as the story.' },
      { q: 'Which sentence best summarizes how the story ends?', options: ['The ranger gets the kite down, and Noah holds the string with both hands.', 'The kite is lost forever.', 'Noah buys a new kite.', 'Noah climbs the oak tree himself.'], answer: 0, why: 'At the end, the ranger lifts the kite out of the tree and Noah holds on tight.' }
    ] }
];

window.SKILL_ROUNDS['compare-accounts'] = [
  { title: 'The Big Storm: Two Accounts', kind: 'pair',
    passages: [
      { label: 'Account 1: A letter from Rosa, who was there', text: `Dear Grandma,

I am writing from Aunt Pearl's house. The wind started howling last night, and it sounded like a monster. Our windows rattled all night long. I held my little brother's hand, and we hid under the kitchen table.

In the morning, the street was a river! Our neighbor's boat was floating past our porch. I was so scared, but Papa said we are safe because we went upstairs in time.

Love,
Rosa` },
      { label: 'Account 2: From a history book written years later', text: `In September 1950, a powerful hurricane struck the coastal town of Port Marlow. Winds reached 110 miles per hour, and the storm pushed seawater into the streets. Hundreds of homes were flooded.

Because the town's leaders had warned families to move to higher ground, no one was killed. After the storm, volunteers helped rebuild the damaged houses.` }
    ],
    questions: [
      { q: 'Which account is a firsthand (primary) account?', options: ['Account 1, because Rosa was there and writes about what she saw.', 'Account 2, because it has numbers.', 'Both, because they are about the same storm.', 'Neither one.'], answer: 0, why: 'A firsthand account is written by someone who lived through the event.' },
      { q: 'How can you tell Account 2 is a secondhand (secondary) account?', options: ['It tells about the storm from the outside, using facts, with no “I” or personal feelings.', 'It uses the word “I” a lot.', 'It describes the writer’s own fear.', 'It is written as a letter.'], answer: 0, why: 'The history book writer was not there. It gives facts and numbers about what happened.' },
      { q: 'Which detail is found ONLY in Rosa’s letter?', options: ['A neighbor’s boat floated past her porch.', 'The winds reached 110 miles per hour.', 'Hundreds of homes were flooded.', 'Volunteers helped rebuild houses.'], answer: 0, why: 'Only someone who was there would see the boat float by. The other details are from the history book.' },
      { q: 'What do both accounts have in common?', options: ['Both say the storm flooded the streets.', 'Both give the wind speed.', 'Both say how many homes were damaged.', 'Both were written by someone who was there.'], answer: 0, why: 'Rosa says “the street was a river”, and the book says seawater flooded the streets.' }
    ] },
  { title: 'The School Garden: Two Accounts', kind: 'pair',
    passages: [
      { label: 'Account 1: A teacher’s journal (written that day)', text: `Tuesday

Today my students planted our school's first garden! I was nervous when the dirt started flying, but the kids were so careful. Marco found a worm and named it Wiggles.

By afternoon we had planted tomato seeds and bean seeds in eight neat rows. I have never seen my class so excited.

— Ms. Patel, Room 12` },
      { label: 'Account 2: A newspaper article written by a reporter who was not at the planting', text: `Lincoln Elementary opened its first school garden this week. Students in Room 12 planted tomato and bean seeds in eight rows.

The garden was paid for by a $500 grant from the local hardware store. Principal Davis said the garden will teach students where food comes from.` }
    ],
    questions: [
      { q: 'Which detail is told ONLY in the journal?', options: ['Marco found a worm and named it Wiggles.', 'The garden cost $500.', 'The hardware store paid for it.', 'The principal said it would teach about food.'], answer: 0, why: 'Only someone there would know about the worm. The other details come from the newspaper.' },
      { q: 'Which detail is told ONLY in the newspaper article?', options: ['A hardware store grant paid for the garden.', 'The kids planted tomato and bean seeds.', 'The class was excited.', 'The teacher was nervous.'], answer: 0, why: 'The grant and the principal’s words are reported only in the article.' },
      { q: 'How is the way the two accounts are told different?', options: ['The journal shares the writer’s own feelings; the article gives facts and quotes.', 'The journal gives numbers; the article tells feelings.', 'Both tell the writer’s feelings.', 'They are told in exactly the same way.'], answer: 0, why: 'Ms. Patel writes “I was nervous” and “so excited”. The reporter gives facts and quotes.' },
      { q: 'What do both accounts agree on?', options: ['Students planted tomato and bean seeds in eight rows.', 'A worm was named Wiggles.', 'The garden cost $500.', 'The principal planted the seeds.'], answer: 0, why: 'Both mention tomato and bean seeds in eight rows.' }
    ] }
];

window.SKILL_ROUNDS['text-features'] = [
  { title: 'Why Do Leaves Change Color?', kind: 'article',
    passages: [{ label: 'Article', text: `# Why Do Leaves Change Color?

Leaves are green all summer because they hold a chemical called **chlorophyll**. Plants use chlorophyll to turn sunlight into food.

# Step by Step

First, as fall arrives, the days get shorter and the air gets cooler. Next, the tree stops making chlorophyll. Then the green fades away, and yellow and orange colors that were hidden underneath can finally be seen. Finally, the leaves dry out and drop to the ground.

Caption: A maple leaf slowly changes from green to red as autumn arrives.` }],
    questions: [
      { q: 'What does the heading “Step by Step” tell the reader?', options: ['The section explains steps in order.', 'The section is a story about a boy.', 'The section lists vocabulary words.', 'The section is about summer.'], answer: 0, why: 'Headings tell what a section is about. “Step by Step” tells you the steps come in order.' },
      { q: 'Why is the word **chlorophyll** printed in bold?', options: ['It is an important word that the text explains.', 'It is the title of the article.', 'It is a mistake.', 'It means the word is a name.'], answer: 0, why: 'Bold words are important words, and the text usually explains them.' },
      { q: 'How is the section “Step by Step” organized?', options: ['in sequence (events in time order)', 'as a problem and solution', 'by comparing two things', 'as a list of opinions'], answer: 0, why: 'It tells what happens first, next, then, and finally. That is sequence.' },
      { q: 'Which words are clues that the section is organized in sequence?', options: ['First, next, then, finally', 'Green, yellow, orange', 'Chlorophyll, sunlight', 'Problem, solution'], answer: 0, why: 'Signal words like first, next, then, and finally show order.' },
      { q: 'What does the caption help the reader understand?', options: ['How a leaf’s color changes in autumn', 'How to plant a maple tree', 'Why the days get shorter', 'What chlorophyll costs'], answer: 0, why: 'The caption describes the picture: a maple leaf changing from green to red.' }
    ] },
  { title: 'Cleaning Up Maple Beach', kind: 'article',
    passages: [{ label: 'Article', text: `# Cleaning Up Maple Beach

**Litter** was a big problem at Maple Beach. Plastic bottles, bags, and wrappers covered the sand, and sea birds were getting tangled in them.

# A Community Solution

Last spring, students at Maple Elementary decided to act. They set up a monthly beach cleanup day and put trash and recycling bins along the shore. Within a year, volunteers had collected more than 2,000 pounds of trash, and the number of tangled birds dropped.

Caption: Students and volunteers collect litter during a monthly cleanup day.` }],
    questions: [
      { q: 'What problem does the article describe?', options: ['Litter covered the beach and tangled the birds.', 'The beach was too crowded.', 'The water was too cold.', 'The sand was disappearing.'], answer: 0, why: 'The first section tells about trash on the sand and birds getting tangled in it.' },
      { q: 'What solution did the students try?', options: ['They set up monthly cleanup days and put bins along the shore.', 'They closed the beach.', 'They built a new school.', 'They moved the birds.'], answer: 0, why: 'The second section explains the cleanup days and the bins.' },
      { q: 'How is this article mostly organized?', options: ['problem and solution', 'sequence of steps', 'comparing two places', 'a list of facts about birds'], answer: 0, why: 'It first tells a problem (litter) and then a fix (cleanup day).' },
      { q: 'Under which heading would you look to find what people did to fix the problem?', options: ['A Community Solution', 'Cleaning Up Maple Beach', 'The caption', 'The word “Litter”'], answer: 0, why: 'The heading “A Community Solution” introduces what the community did.' },
      { q: 'Why is the word **litter** in bold?', options: ['It is an important word for understanding the article.', 'It is the name of the beach.', 'It is the last word.', 'It is a person’s name.'], answer: 0, why: 'Bold words are important words the writer wants you to notice.' }
    ] }
];

window.SKILL_ROUNDS['claim-evidence'] = [
  { title: 'Kids Should Walk to School', kind: 'article',
    passages: [{ label: 'Opinion piece', text: `Kids should walk to school whenever it is safe. First, walking is good exercise. A study of 1,000 students found that those who walked to school were more active during the day than those who rode in cars.

Second, walking helps kids focus. Many teachers say that students who walk arrive more awake and ready to learn.

Finally, walking is good for the environment. Every child who walks instead of riding in a car keeps car pollution out of the air. For a healthier child and a cleaner planet, let's get walking!` }],
    questions: [
      { q: 'What is the author’s main claim?', options: ['Kids should walk to school whenever it is safe.', 'Cars should be banned.', 'Teachers should give less homework.', 'Exercise is boring.'], answer: 0, why: 'The claim is the big point the author wants you to agree with. It is stated in the first sentence.' },
      { q: 'Which sentence is evidence that walking is good exercise?', options: ['“A study of 1,000 students found that those who walked to school were more active during the day.”', '“Kids should walk to school whenever it is safe.”', '“Second, walking helps kids focus.”', '“Let’s get walking!”'], answer: 0, why: 'A study with numbers is a fact that proves the reason.' },
      { q: 'Which is one of the author’s REASONS for the claim?', options: ['Walking helps kids focus.', 'A study asked 1,000 students.', 'Cars are expensive.', 'Schools start early.'], answer: 0, why: 'A reason explains why the claim is true. The author gives three reasons: exercise, focus, and the environment.' },
      { q: 'Which new fact would best support the author’s claim?', options: ['Students who walk to school have better attendance and report feeling more energetic.', 'Some schools begin at 8:00.', 'Buses are usually yellow.', 'Cars are expensive to buy.'], answer: 0, why: 'It directly supports the claim that walking is good for kids.' }
    ] },
  { title: 'Libraries Still Matter', kind: 'article',
    passages: [{ label: 'Opinion piece', text: `Our town should keep its library open longer. Libraries give children a safe place to learn after school. Last year, more than 3,000 kids attended free homework help at our library.

Libraries also help adults. Many people use library computers to apply for jobs because they do not have computers at home.

In addition, a library card is free, so every family can borrow books, movies, and music without spending any money. Longer hours mean more people can enjoy these benefits.` }],
    questions: [
      { q: 'What is the author’s claim?', options: ['Our town should keep its library open longer.', 'Libraries should sell books.', 'Kids do not need homework help.', 'Adults should not use computers.'], answer: 0, why: 'The first sentence states the claim.' },
      { q: 'Which detail is evidence that libraries give children a place to learn?', options: ['More than 3,000 kids attended free homework help last year.', 'A library card is free.', 'Libraries are quiet.', 'Adults apply for jobs.'], answer: 0, why: 'The number of kids who attended homework help is a fact that supports the reason.' },
      { q: 'Which detail supports the idea that libraries help adults?', options: ['Many people use library computers to apply for jobs.', 'Children get homework help.', 'The town should extend the hours.', 'A card is free.'], answer: 0, why: 'Applying for jobs on library computers is an example of how adults are helped.' },
      { q: 'Which detail would NOT help the author’s claim?', options: ['The library building is painted blue.', 'Many families can only get internet at the library.', 'The library is crowded after school.', 'Library computers are used all day.'], answer: 0, why: 'The color of the building has nothing to do with whether it should be open longer.' }
    ] }
];

window.SKILL_ROUNDS['central-idea'] = [
  { title: 'Octopuses Are Smart', kind: 'article',
    passages: [{ label: 'Article', text: `An octopus may look like a strange sea creature, but it is one of the smartest animals in the ocean.

Octopuses can solve puzzles. In labs, some have learned to unscrew jar lids to get the food inside.

Octopuses also use tools. One kind carries coconut shell halves to use as a hiding place later.

They can even escape. Octopuses have slipped through tiny gaps in their tanks and made their way back to the sea.` }],
    questions: [
      { q: 'What is the central idea of this article?', options: ['Octopuses are very smart animals.', 'Octopuses live in jars.', 'Coconuts are good for the ocean.', 'Octopuses are the biggest sea animals.'], answer: 0, why: 'Every paragraph gives an example of how smart octopuses are.' },
      { q: 'Which detail best supports the central idea?', options: ['Some octopuses have learned to unscrew jar lids to get food.', 'An octopus may look strange.', 'Octopuses live in the ocean.', 'Tanks have gaps.'], answer: 0, why: 'Solving a puzzle shows intelligence.' },
      { q: 'Which would be the best title for this article?', options: ['The Brainy Octopus', 'How to Build a Fish Tank', 'Coconuts of the World', 'The Ocean’s Biggest Animals'], answer: 0, why: 'A good title matches the central idea: octopuses are smart.' },
      { q: 'Which sentence is a true fact about octopuses but does NOT support the central idea?', options: ['Octopuses have eight arms.', 'Octopuses can solve puzzles.', 'Octopuses use tools.', 'Octopuses can escape from tanks.'], answer: 0, why: 'Having eight arms is true, but it does not show that octopuses are smart.' }
    ] },
  { title: 'A Day Without Water', kind: 'article',
    passages: [{ label: 'Article', text: `Imagine waking up and turning on the faucet, but no water comes out. You cannot brush your teeth. You cannot wash your hands. There is nothing to drink with breakfast. The toilet will not flush.

At school, the water fountain is dry, and the cafeteria cannot cook the lunch. By dinner, the whole family is thirsty, and the dishes are piling up.

It is only one day, but it is already hard. People in some parts of the world walk for hours every day just to find clean water.` }],
    questions: [
      { q: 'What is the central idea of the article?', options: ['Clean water is something we need and depend on every day.', 'Faucets break often.', 'School lunches are important.', 'Walking is good exercise.'], answer: 0, why: 'The article never says it directly, but all the details show how much we depend on water.' },
      { q: 'Which detail supports the central idea?', options: ['The cafeteria cannot cook lunch.', 'The author is imagining.', 'The article is written in second person.', 'People like breakfast.'], answer: 0, why: 'It shows another way we depend on water.' },
      { q: 'Why does the author end by telling about people who walk for hours to find clean water?', options: ['To show that getting clean water is hard for many people.', 'To say walking is fun.', 'To describe the cafeteria.', 'To tell a funny story.'], answer: 0, why: 'It shows what life is like when water is hard to get, which supports the central idea.' },
      { q: 'Which title best fits this article?', options: ['Why We Need Water Every Day', 'How to Fix a Faucet', 'The Best Lunch at School', 'Walking for Exercise'], answer: 0, why: 'The title matches the big idea of the whole article.' }
    ] }
];

window.SKILL_ROUNDS['author-perspective'] = [
  { title: 'Pennies Are Worth Keeping', kind: 'article',
    passages: [{ label: 'Opinion piece', text: `Some people say we should stop making pennies because they are worth so little. I strongly disagree. Pennies are small, but they add up. Charities collect millions of pennies each year to help people in need.

Pennies also help make prices fair. Without them, a $1.99 toy would have to cost either $1.95 or $2.00, and that is not fair to shoppers.

Throwing away the penny would be a foolish mistake.` }],
    questions: [
      { q: 'How does the author feel about pennies?', options: ['The author thinks we should keep making them.', 'The author thinks pennies are useless.', 'The author does not care about money.', 'The author wants to make bigger coins.'], answer: 0, why: 'The author says “I strongly disagree” with getting rid of pennies.' },
      { q: 'Which phrase best shows the author’s strong opinion?', options: ['“I strongly disagree.”', '“Some people say”', '“a $1.99 toy”', '“Charities collect”'], answer: 0, why: 'The words “strongly disagree” show how strongly the author feels.' },
      { q: 'Which detail does the author use to support their view?', options: ['Charities collect millions of pennies each year to help people.', 'Some people dislike pennies.', 'Toys are expensive.', 'Coins are made of metal.'], answer: 0, why: 'It gives a reason pennies are useful.' },
      { q: 'Which statement would the author most likely agree with?', options: ['Even small things can be important.', 'Small things do not matter.', 'Shoppers should pay more.', 'Charities should not collect money.'], answer: 0, why: 'The author says pennies are small but add up and matter.' }
    ] },
  { title: 'Don’t Feed the Seagulls', kind: 'article',
    passages: [{ label: 'Opinion piece', text: `Every summer at the beach, someone tosses a French fry to a seagull. It seems harmless, but it is a terrible idea.

Seagulls that get used to people's food become pushy. They swoop at families and snatch lunches right out of children's hands. Human food is also bad for the birds. Fries and chips do not give them the nutrition they need.

Please, do your part and keep your snacks to yourself. The gulls will find their own food just fine.` }],
    questions: [
      { q: 'What is the author’s point of view about feeding seagulls?', options: ['It is a bad idea.', 'It is a fun summer tradition.', 'It is the best way to help birds.', 'It does not matter.'], answer: 0, why: 'The author calls it “a terrible idea”.' },
      { q: 'Which words show how the author feels?', options: ['“a terrible idea”', '“every summer”', '“at the beach”', '“a French fry”'], answer: 0, why: '“Terrible” is a strong feeling word.' },
      { q: 'What does the author want readers to do?', options: ['Keep their snacks to themselves and not feed the gulls.', 'Feed the gulls only chips.', 'Stay away from the beach.', 'Take pictures of seagulls.'], answer: 0, why: 'The author asks: “keep your snacks to yourself.”' },
      { q: 'Which detail is a reason the author gives that feeding gulls is bad for the birds?', options: ['Fries and chips do not give them the nutrition they need.', 'Gulls swoop at families.', 'Gulls snatch lunches.', 'Summer is crowded.'], answer: 0, why: 'This reason is about the birds’ health. The other choices are about problems for people.' }
    ] }
];
