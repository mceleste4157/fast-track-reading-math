// skills-extra.js — more practice for the skills the FAST report showed as weakest (loaded after skills-more.js).
// Adds three more rounds each to Summarizing, Comparing Accounts, Text Features and Claims & Evidence, plus 20 more
// questions each for Word Parts and Context Clues. All text is original. Same formats as the other skills files;
// scripts/check.js validates every question.
window.SKILL_ROUNDS = window.SKILL_ROUNDS || {};
(function () {
  var R = window.SKILL_ROUNDS;

  // ── Summarizing ───────────────────────────────────────────────────────────
  R['summarize'].push({ title: 'Why We Have Seasons', kind: 'article',
    passages: [{ label: 'Article', text: `Why does it get cold in winter and hot in summer? The answer is not that Earth moves closer to or farther from the Sun. The real reason is that Earth is tilted.

Earth spins like a top, but its axis, the imaginary line through its middle, leans a little to one side. As Earth travels around the Sun during the year, the tilt means that different parts of the planet get more direct sunlight at different times.

When your part of Earth leans toward the Sun, the days are long and the sunlight is strong, so it is summer. When your part leans away, the days are short and the sunlight is weaker, so it is winter. Spring and fall happen in between.` }],
    questions: [
      { q: 'Which sentence is the best summary of the article?', options: ['Earth’s tilt, not its distance from the Sun, causes the seasons.', 'Earth spins like a top.', 'Summer days are long and winter days are short.', 'Spring and fall happen in between.'], answer: 0, why: 'A good summary gives the big idea. The other choices are only small details.' },
      { q: 'Which sentence is a detail that could be left out of a short summary?', options: ['Earth spins like a top.', 'Earth is tilted.', 'The tilt changes how much direct sunlight a place gets.', 'The tilt causes the seasons.'], answer: 0, why: 'The comparison to a top helps you picture it, but it is not one of the main ideas.' },
      { q: 'What common mistake does the article correct?', options: ['That the seasons come from Earth being closer to or farther from the Sun', 'That Earth spins', 'That winter days are short', 'That spring comes before summer'], answer: 0, why: 'The first paragraph says the answer is not Earth’s distance from the Sun.' },
      { q: 'Which summary is too long and has too many small details?', options: ['Earth is tilted and spins like a top and its axis is an imaginary line and when it leans toward the Sun the days are long and when it leans away the days are short and spring and fall are in between.', 'Earth’s tilt causes the seasons.', 'The seasons happen because Earth is tilted as it goes around the Sun.', 'Because Earth is tilted, places get different amounts of sunlight during the year.'], answer: 0, why: 'A summary should be short. The long choice just repeats nearly everything.' }
    ] });

  R['summarize'].push({ title: 'The Mixed-Up Library Books', kind: 'story',
    passages: [{ label: 'Story', text: `On Monday, Priya's job at the school library was to put the returned books back on the shelves. She was in a hurry because she wanted to get to recess. She pushed the books onto the nearest shelf without checking the labels.

On Tuesday, nobody could find anything. Mr. Ortiz, the librarian, looked for a book about sharks and found a cookbook instead. A first grader cried because her favorite picture book had vanished.

Priya felt terrible when she realized what she had done. She stayed in at recess for three days and put every book in the right place, one label at a time. By Friday the library was in order again, and Priya promised herself she would never rush a job again.` }],
    questions: [
      { q: 'Which sentence is the best summary of the story?', options: ['Priya rushed to shelve library books and made a mess, so she fixed every book and learned not to rush.', 'Priya likes recess.', 'Mr. Ortiz found a cookbook.', 'A first grader lost a picture book.'], answer: 0, why: 'It tells the problem, what Priya did to fix it, and the lesson, all in one sentence.' },
      { q: 'Which event happened FIRST in the story?', options: ['Priya put books on the nearest shelf without checking labels.', 'Mr. Ortiz found a cookbook instead of a shark book.', 'Priya stayed in at recess for three days.', 'The library was back in order.'], answer: 0, why: 'The mix-up began on Monday when Priya rushed. A summary keeps events in order.' },
      { q: 'Which sentence does NOT belong in a summary because it is a small detail?', options: ['The book Mr. Ortiz found was a cookbook.', 'Priya made a mistake shelving books.', 'Priya fixed the books herself.', 'Priya learned not to rush.'], answer: 0, why: 'What kind of book Mr. Ortiz found is a small detail that is not needed in a summary.' },
      { q: 'Which sentence best summarizes the ENDING?', options: ['Priya put everything right and promised not to rush again.', 'Mr. Ortiz gave Priya a prize.', 'The first grader found her book.', 'Priya quit her library job.'], answer: 0, why: 'The last paragraph says the library was in order and Priya promised not to rush again.' }
    ] });

  R['summarize'].push({ title: 'Beavers: Nature’s Builders', kind: 'article',
    passages: [{ label: 'Article', text: `Beavers are the best builders in the animal world. With their strong front teeth, they cut down trees and drag the logs to a stream. They pile the logs, sticks, and mud into a wall called a dam.

The dam slows the water and makes a pond. In the middle of the pond, the beavers build a lodge, a house made of sticks and mud. The only way in is through an underwater door, so predators like wolves cannot easily reach the family inside.

Beaver ponds help other animals, too. Fish, frogs, ducks, and otters make their homes in the calm water, and wetland plants grow along the edges. That is why scientists call beavers "ecosystem engineers."` }],
    questions: [
      { q: 'Which sentence is the best summary of the article?', options: ['Beavers build dams and lodges that make ponds, which also give homes to many other animals.', 'Beavers have strong front teeth.', 'Wolves are predators.', 'Frogs live in ponds.'], answer: 0, why: 'It gives the main ideas of all three paragraphs.' },
      { q: 'What is the main idea of the SECOND paragraph?', options: ['The dam makes a pond where beavers build a safe lodge.', 'Beavers like to eat trees.', 'Wolves live near streams.', 'Mud is sticky.'], answer: 0, why: 'The paragraph is about the pond and the lodge, and how the underwater door keeps the family safe.' },
      { q: 'Which detail is MOST important to include in a summary?', options: ['Beaver ponds give homes to other animals.', 'Beavers drag logs to a stream.', 'The lodge’s door is underwater.', 'Otters live in calm water.'], answer: 0, why: 'It explains why beavers are called ecosystem engineers, which is a big idea in the article.' },
      { q: 'Which sentence is NOT a good part of a summary because it is the reader’s opinion?', options: ['Beavers are the cutest animals in the forest.', 'Beavers build dams.', 'Beaver ponds help fish and ducks.', 'Lodges have underwater doors.'], answer: 0, why: 'The article never says beavers are cute. A summary shares what the text says, not opinions.' }
    ] });

  // ── Comparing accounts ───────────────────────────────────────────────────
  R['compare-accounts'].push({ title: 'The Blackout: Two Accounts', kind: 'pair',
    passages: [
      { label: 'Account 1: Marcus writes in his journal', text: `Saturday night

The lights went out at 7:15, right in the middle of our board game. It was so dark I could not see my own hand! Mom lit candles, and Dad told ghost stories until I was giggling and a little bit scared.

We slept in the living room in sleeping bags. I loved it. When the power came back at midnight, the refrigerator started humming and I was almost sad.` },
      { label: 'Account 2: A report by the power company', text: `On Saturday evening, a fallen tree branch damaged a power line on Elm Street. About 4,000 homes lost electricity at 7:15 p.m. Repair crews reached the area within an hour. After replacing the damaged line, they restored power to all homes by midnight.` }
    ],
    questions: [
      { q: 'Which account is a firsthand account?', options: ['Account 1, because Marcus lived through the blackout and tells what he felt.', 'Account 2, because it has times and numbers.', 'Both of them.', 'Neither of them.'], answer: 0, why: 'Marcus was there. His account has his own feelings and experiences.' },
      { q: 'Which detail is ONLY in Account 2?', options: ['A fallen tree branch damaged a power line.', 'The lights went out at 7:15.', 'Power came back at midnight.', 'The family used candles.'], answer: 0, why: 'Marcus did not know why the power went out. Only the report explains the cause.' },
      { q: 'Which detail is ONLY in Account 1?', options: ['Dad told ghost stories.', 'About 4,000 homes lost power.', 'Crews reached the area within an hour.', 'The damaged line was replaced.'], answer: 0, why: 'Only someone in Marcus’s house would know about the ghost stories.' },
      { q: 'How do the two accounts compare in how they tell the story?', options: ['Account 1 shares personal feelings, and Account 2 gives facts without feelings.', 'Both share personal feelings.', 'Both use only numbers.', 'Account 2 is more exciting because it uses the word “I.”'], answer: 0, why: 'Marcus tells how he felt (scared, giggling, almost sad). The report sticks to facts.' }
    ] });

  R['compare-accounts'].push({ title: 'The Science Fair: Two Accounts', kind: 'pair',
    passages: [
      { label: 'Account 1: An email from Jada to her cousin', text: `Hi Kayla!

You will not believe what happened at the science fair! My volcano was supposed to explode, but my hands were shaking so much that I spilled the vinegar before the judges even got to my table. Everyone laughed, and I wanted to disappear.

But then Mr. Lee, the judge, laughed too and said it was the best eruption of the day. I won third place! I am still grinning.

Your cousin,
Jada` },
      { label: 'Account 2: A story in the school newsletter', text: `More than 60 students took part in this year's science fair, held in the gym on March 12. Projects included solar ovens, plant growth tests, and model volcanoes. Judges awarded ribbons for first, second, and third place in each grade. Principal Dawson thanked families for helping students prepare.` }
    ],
    questions: [
      { q: 'Which account is a secondhand account?', options: ['Account 2, because the writer reports on the whole event and does not tell personal feelings.', 'Account 1, because it is an email.', 'Account 1, because it has an exclamation point.', 'Neither account.'], answer: 0, why: 'The newsletter writer tells about the event from the outside with facts, while Jada tells what happened to her.' },
      { q: 'What does Account 1 tell that Account 2 does NOT?', options: ['How Jada felt when her volcano spilled', 'The date of the science fair', 'How many students took part', 'Where the fair was held'], answer: 0, why: 'Only Jada can tell how she felt. The newsletter gives facts about the whole fair.' },
      { q: 'What does Account 2 tell that Account 1 does NOT?', options: ['More than 60 students took part.', 'Jada won third place.', 'The judge laughed.', 'Jada’s hands were shaking.'], answer: 0, why: 'Jada only knows about her own table. The newsletter counts all the students.' },
      { q: 'What do the two accounts have in common?', options: ['Both are about the same science fair and mention a volcano project.', 'Both tell how scared the writer was.', 'Both say who won first place.', 'Both were written by the principal.'], answer: 0, why: 'Jada’s account has a volcano, and the newsletter says model volcanoes were among the projects.' }
    ] });

  R['compare-accounts'].push({ title: 'The Moon Landing: Two Accounts', kind: 'pair',
    passages: [
      { label: 'Account 1: A girl’s diary from July 20, 1969', text: `Tonight our whole family sat in front of the TV. Even Grandpa stayed up! The picture was fuzzy and gray, but we could see the astronaut climbing down a ladder. When he stepped onto the Moon, Mom cried and Dad clapped.

I could not believe someone was really walking up there. I went outside afterward and stared at the Moon for a long time. It looked different now.` },
      { label: 'Account 2: From an encyclopedia', text: `On July 20, 1969, the Apollo 11 spacecraft landed on the Moon. Astronaut Neil Armstrong became the first person to walk on its surface, followed by Buzz Aldrin. A third astronaut, Michael Collins, stayed in orbit above them. The crew brought back about 47 pounds of Moon rocks and soil for scientists to study.` }
    ],
    questions: [
      { q: 'Which account is firsthand?', options: ['Account 1, because the writer saw the landing as it happened on TV and tells her own reaction.', 'Account 2, because it has a date.', 'Both are firsthand.', 'Neither one has any facts.'], answer: 0, why: 'The diary writer was living the moment. The encyclopedia tells about it from the outside.' },
      { q: 'Which fact appears ONLY in the encyclopedia?', options: ['The crew brought back about 47 pounds of Moon rocks.', 'The picture on TV was fuzzy.', 'Mom cried and Dad clapped.', 'The writer stared at the Moon.'], answer: 0, why: 'The diary writer would not know how much the crew brought back.' },
      { q: 'Why might the diary tell you something the encyclopedia can’t?', options: ['It shows what it felt like to watch the landing at home that night.', 'It has more numbers.', 'It was written by an astronaut.', 'It gives the name of the spacecraft.'], answer: 0, why: 'A diary shares personal feelings and what a person saw and did.' },
      { q: 'Which statement is true about BOTH accounts?', options: ['Both tell about people on the Moon on July 20, 1969.', 'Both say that Michael Collins stayed in orbit.', 'Both describe the family watching TV.', 'Both were written years later by scientists.'], answer: 0, why: 'The diary tells about the astronaut stepping onto the Moon on that night, and the encyclopedia gives the date and the event.' }
    ] });

  // ── Text features ────────────────────────────────────────────────────────
  R['text-features'].push({ title: 'Volcanoes: Mountains That Explode', kind: 'article',
    passages: [{ label: 'Article', text: `# Volcanoes: Mountains That Explode

A **volcano** is an opening in Earth's crust where hot melted rock can escape. Deep underground, the melted rock is called **magma**. When it reaches the surface, it is called **lava**.

# How a Volcano Erupts

Pressure builds up under the ground. Then magma rises through a long tube, called a vent, and bursts out of the top. Ash, gas, and lava shoot into the air.

Caption: Lava flows down the side of a volcano during an eruption.

# Types of Volcanoes

Some volcanoes are tall and cone-shaped. Others are wide and gently sloped, like a shield. Scientists group volcanoes by their shape.

# Glossary

**magma:** melted rock beneath the ground

**lava:** melted rock that has reached the surface` }],
    questions: [
      { q: 'Which heading would help you find out how scientists group volcanoes?', options: ['Types of Volcanoes', 'How a Volcano Erupts', 'Volcanoes: Mountains That Explode', 'Glossary'], answer: 0, why: 'The heading “Types of Volcanoes” tells you that section explains the kinds of volcanoes.' },
      { q: 'Why are the words **volcano**, **magma**, and **lava** in bold?', options: ['They are important words that the article explains.', 'They are the names of places.', 'They are mistakes.', 'They are hard to spell.'], answer: 0, why: 'Bold words are key words. The text tells their meanings, and the glossary does too.' },
      { q: 'What can you learn from the glossary at the end?', options: ['The meanings of important words in the article', 'How to make a volcano model', 'Where volcanoes are found', 'Who wrote the article'], answer: 0, why: 'A glossary lists important words and their meanings.' },
      { q: 'What does the caption help the reader picture?', options: ['Lava flowing down the side of a volcano', 'A volcano covered in snow', 'Scientists studying rocks', 'A map of the world'], answer: 0, why: 'A caption explains the picture. This one describes lava flowing during an eruption.' },
      { q: 'You want to know the difference between magma and lava. Where is the BEST place to look first?', options: ['The first paragraph or the glossary', 'The caption', 'The heading “Types of Volcanoes”', 'The title only'], answer: 0, why: 'Both the first paragraph and the glossary explain the two words.' }
    ] });

  R['text-features'].push({ title: 'Sea Turtles on the Move', kind: 'article',
    passages: [{ label: 'Article', text: `# Sea Turtles on the Move

Sea turtles spend almost all of their lives in the ocean. They swim thousands of miles to find food and a safe place to lay eggs.

# A Turtle's Life

Female sea turtles crawl onto the beach at night, dig a hole in the sand, and lay about 100 eggs. After about two months, the baby turtles hatch and race toward the sea.

Caption: Newly hatched sea turtles make their way across the sand to the ocean.

# Dangers They Face

Young turtles are eaten by crabs and birds. Adult turtles can get tangled in fishing nets or mistake plastic bags for jellyfish.

# How You Can Help

- Pick up trash on the beach.
- Turn off bright lights near nesting beaches at night.
- Never touch a nest.

Fast Fact: Only about 1 in 1,000 baby sea turtles lives to be an adult.` }],
    questions: [
      { q: 'Under which heading would you look to learn how people can protect sea turtles?', options: ['How You Can Help', 'A Turtle’s Life', 'Dangers They Face', 'Sea Turtles on the Move'], answer: 0, why: 'The heading “How You Can Help” tells you that section lists things people can do.' },
      { q: 'What is the purpose of the list under “How You Can Help”?', options: ['To show clear, short actions a reader can take', 'To tell a story', 'To compare two animals', 'To give a definition'], answer: 0, why: 'A list makes separate ideas easy to see and follow.' },
      { q: 'What does the “Fast Fact” add to the article?', options: ['An interesting fact that shows how few baby turtles survive', 'The author’s opinion about plastic', 'A new section about turtle food', 'A picture of a turtle'], answer: 0, why: 'A fast fact is a short, interesting detail set apart from the main text.' },
      { q: 'What does the picture caption tell you?', options: ['That the baby turtles are heading across the sand to the ocean', 'That the turtles are laying eggs', 'That the turtles are eating', 'That the turtles are in a net'], answer: 0, why: 'The caption describes the picture of newly hatched turtles moving toward the sea.' },
      { q: 'You want to learn what eats baby sea turtles. Which section should you read first?', options: ['Dangers They Face', 'How You Can Help', 'A Turtle’s Life', 'Fast Fact'], answer: 0, why: 'The section about dangers says young turtles are eaten by crabs and birds.' }
    ] });

  R['text-features'].push({ title: 'How to Make a Paper Airplane', kind: 'article',
    passages: [{ label: 'Article', text: `# How to Make a Paper Airplane

You need one sheet of paper. You do not need tape or scissors.

# Steps

1. Fold the paper in half the long way, then open it. The crease will be your guide.
2. Fold the top two corners to the center crease.
3. Fold the new edges in to the center crease again.
4. Fold the whole plane in half along the first crease.
5. Fold each side down to make the wings.

Caption: The wings are folded down so that they are level with the bottom of the plane.

# Tips for a Better Flight

Make each fold sharp by pressing along the crease with your fingernail. Throw the plane gently and slightly upward, not straight down.` }],
    questions: [
      { q: 'Why are the directions written as a numbered list?', options: ['The steps must be done in order.', 'There are many opinions.', 'The writer wants to compare things.', 'The steps can be done in any order.'], answer: 0, why: 'Numbers show that you need to follow the steps in order.' },
      { q: 'Which text feature would help you check that your wings are folded correctly?', options: ['The caption', 'The title', 'The word “Steps”', 'The word “paper”'], answer: 0, why: 'The caption explains how the wings should look when folded.' },
      { q: 'Under which heading would you find advice for making the plane fly farther?', options: ['Tips for a Better Flight', 'Steps', 'How to Make a Paper Airplane', 'There is no heading for it'], answer: 0, why: 'The heading tells you that section has tips for flying better.' },
      { q: 'What is the purpose of the first paragraph, before the first heading?', options: ['To tell what materials you need', 'To tell a story about airplanes', 'To list the steps', 'To describe the wings'], answer: 0, why: 'It says you need one sheet of paper and no tape or scissors.' },
      { q: 'What is the text structure of the “Steps” section?', options: ['Sequence (steps in order)', 'Compare and contrast', 'Cause and effect', 'Problem and solution'], answer: 0, why: 'A how-to list that must be followed in order is a sequence.' }
    ] });

  // ── Claims and evidence ───────────────────────────────────────────────────
  R['claim-evidence'].push({ title: 'Every Kid Should Learn to Swim', kind: 'article',
    passages: [{ label: 'Opinion piece', text: `Every child should learn to swim. First, swimming is a life-saving skill. Drowning is a leading cause of accidental death for children, but kids who have had swimming lessons are much safer around water.

Second, swimming is great exercise. It works almost every muscle in the body, and it is gentle on joints, so kids of all abilities can enjoy it.

Finally, swimming is fun. Pools, lakes, and beaches are places where families make happy memories together. Learning to swim means no child has to sit out on the shore. Sign up for lessons today!` }],
    questions: [
      { q: 'What is the author’s claim?', options: ['Every child should learn to swim.', 'Pools are expensive.', 'Beaches are crowded.', 'Exercise is boring.'], answer: 0, why: 'The claim is stated in the first sentence. It is what the author wants you to believe.' },
      { q: 'Which reason does the author give for the claim?', options: ['Swimming is a life-saving skill.', 'Swimming pools are heated.', 'Swimming coaches are friendly.', 'Lakes are deep.'], answer: 0, why: 'The author gives three reasons: safety, exercise, and fun. Safety comes first.' },
      { q: 'Which sentence is evidence that swimming is good exercise?', options: ['It works almost every muscle in the body.', 'Sign up for lessons today!', 'Swimming is fun.', 'Families make happy memories.'], answer: 0, why: 'It is a fact that backs up the reason that swimming is good exercise.' },
      { q: 'Which new fact would BEST support the claim that swimming is a life-saving skill?', options: ['Children who take swimming lessons are much less likely to drown.', 'Some pools have diving boards.', 'Swimsuits come in many colors.', 'Many people go to the beach in July.'], answer: 0, why: 'It connects directly to safety, which is the reason the author gives.' }
    ] });

  R['claim-evidence'].push({ title: 'Should Schools Start Later?', kind: 'article',
    passages: [{ label: 'Opinion piece', text: `Middle schools should start later in the morning. Experts who study sleep say that kids this age need nine to twelve hours a night, but early start times make that nearly impossible.

When one school district moved its start time from 7:30 to 8:30, students reported getting more sleep. Teachers also said that students were more alert in first period and missed fewer days.

Some people worry that a later start will cause problems for bus schedules and after-school sports. Those problems are real, but they can be solved with planning. A well-rested student learns better, and that is worth the effort.` }],
    questions: [
      { q: 'What is the author’s claim?', options: ['Middle schools should start later in the morning.', 'Buses are always late.', 'Kids should skip first period.', 'Sports are not important.'], answer: 0, why: 'The first sentence states what the author wants readers to agree with.' },
      { q: 'Which sentence gives evidence from a real example?', options: ['When one school district moved its start time from 7:30 to 8:30, students reported getting more sleep.', 'Middle schools should start later in the morning.', 'A well-rested student learns better.', 'Those problems can be solved with planning.'], answer: 0, why: 'It tells about something that actually happened, which is evidence, not just opinion.' },
      { q: 'How does the author deal with the people who disagree?', options: ['The author admits there are problems and says they can be solved.', 'The author ignores them.', 'The author says they are wrong and silly.', 'The author changes the claim.'], answer: 0, why: 'The last paragraph names the worries and answers them with a solution.' },
      { q: 'Which statement is an opinion rather than evidence?', options: ['A well-rested student learns better, and that is worth the effort.', 'Teachers said students were more alert in first period.', 'Students reported getting more sleep.', 'Kids this age need nine to twelve hours a night.'], answer: 0, why: '“Worth the effort” is a judgment the author makes. The other sentences report facts or what people said.' }
    ] });

  R['claim-evidence'].push({ title: 'Zoos Can Help Animals', kind: 'article',
    passages: [{ label: 'Opinion piece', text: `Good zoos do more than show animals to visitors. They help save species from disappearing.

Many zoos run breeding programs for animals in danger. For example, the California condor nearly went extinct in the 1980s, when only 27 birds were left. Zoos raised baby condors and released them into the wild, and now hundreds of condors fly free.

Zoos also teach people. When a child sees a rhino up close, he or she is more likely to care about protecting rhinos. That is why I believe that well-run zoos are good for animals and for people.` }],
    questions: [
      { q: 'Which sentence is the author’s claim?', options: ['Well-run zoos are good for animals and for people.', 'The California condor nearly went extinct.', 'Zoos raised baby condors.', 'A child sees a rhino up close.'], answer: 0, why: 'The claim is the author’s main belief. It is stated at the end: “well-run zoos are good for animals and for people.”' },
      { q: 'Which detail is the strongest evidence that zoos help animals in danger?', options: ['Zoos raised baby condors, and now hundreds of condors fly free.', 'Zoos have many animals.', 'Children enjoy rhinos.', 'Visitors buy tickets.'], answer: 0, why: 'It is a real example that shows zoos helping a species survive.' },
      { q: 'What is the purpose of the sentence about only 27 condors being left?', options: ['To show how serious the problem was', 'To make the reader laugh', 'To describe a zoo’s food', 'To give directions'], answer: 0, why: 'The small number shows how close the condors were to disappearing.' },
      { q: 'Which statement would weaken the author’s argument?', options: ['A report finds that zoo-raised condors cannot survive in the wild.', 'Condors can fly very high.', 'Zoos are open on weekends.', 'Rhinos are large animals.'], answer: 0, why: 'If zoo-raised animals could not survive in the wild, the example would not show zoos helping.' }
    ] });

  // ── Word parts: 20 more ────────────────────────────────────────────────────
  R['word-parts'][0].bank.push(
    { q: 'The suffix **-less** means “without”. What does **fearless** mean?', options: ['without fear', 'full of fear', 'fear again', 'before fear'], answer: 0, why: 'fear + -less (without) = without fear.' },
    { q: 'The suffix **-ful** means “full of”. What does **helpful** mean?', options: ['full of help', 'without help', 'help again', 'not help'], answer: 0, why: 'help + -ful (full of) = full of help.' },
    { q: 'The suffix **-able** means “can be”. What does **readable** mean?', options: ['can be read', 'cannot be read', 'read again', 'read before'], answer: 0, why: 'read + -able (can be) = can be read.' },
    { q: 'The suffix **-ness** means “the state of being”. What does **darkness** mean?', options: ['the state of being dark', 'without dark', 'dark again', 'a dark person'], answer: 0, why: 'dark + -ness = the state of being dark.' },
    { q: 'The suffix **-ly** often means “in a way that is”. What does **quickly** mean?', options: ['in a quick way', 'without being quick', 'full of quickness', 'quick before'], answer: 0, why: 'quick + -ly = done in a quick way.' },
    { q: 'The suffix **-er** can mean “one who”. A **swimmer** is someone who…', options: ['swims', 'was swum', 'will not swim', 'swims again'], answer: 0, why: 'swim + -er = one who swims.' },
    { q: 'The prefix **im-** means “not”. What does **impossible** mean?', options: ['not possible', 'very possible', 'possible again', 'possible before'], answer: 0, why: 'im- (not) + possible = not possible.' },
    { q: 'The prefix **non-** means “not”. What does **nonfiction** mean?', options: ['writing that is not made up; true', 'a made-up story', 'a very long book', 'a book with no words'], answer: 0, why: 'non- (not) + fiction (made up) = not made up.' },
    { q: 'The prefix **sub-** means “under”. What is a **subway**?', options: ['a train that runs underground', 'a bridge over a river', 'a road in the sky', 'a street with shops'], answer: 0, why: 'sub- (under) + way = a path under the ground.' },
    { q: 'The prefix **inter-** means “between”. What does **interstate** mean?', options: ['between states', 'inside one state', 'a very large state', 'not a state'], answer: 0, why: 'inter- (between) + state = between states.' },
    { q: 'The prefix **semi-** means “half”. What does **semicircle** mean?', options: ['half of a circle', 'two circles', 'a big circle', 'not a circle'], answer: 0, why: 'semi- (half) + circle = half a circle.' },
    { q: 'The prefix **tri-** means “three”. How many sides does a **triangle** have?', options: ['3', '2', '4', '5'], answer: 0, why: 'tri- (three) + angle = a shape with three angles and three sides.' },
    { q: 'The root **bio** means “life”. What does **biology** most likely study?', options: ['living things', 'rocks and minerals', 'the stars', 'old books'], answer: 0, why: 'bio (life) + -ology (study of) = the study of life.' },
    { q: 'The root **geo** means “earth”. What does **geography** most likely study?', options: ['places on Earth', 'living cells', 'ancient languages', 'sounds'], answer: 0, why: 'geo (earth) + graph (write) = writing about Earth’s places.' },
    { q: 'The root **tele** means “far”. What does a **television** let you do?', options: ['see things from far away', 'hear things nearby', 'travel to other places', 'measure weight'], answer: 0, why: 'tele (far) + vision (seeing) = seeing from far away.' },
    { q: 'The root **graph** means “write”. What is an **autograph**?', options: ['a person’s own signature', 'a type of chart', 'a long story', 'a picture book'], answer: 0, why: 'auto (self) + graph (write) = a name you write yourself.' },
    { q: 'The root **port** means “carry”. What does **portable** mean?', options: ['able to be carried', 'too heavy to move', 'carried before', 'not carried'], answer: 0, why: 'port (carry) + -able (can be) = can be carried.' },
    { q: 'The root **dict** means “say”. What does **predict** mean?', options: ['say what will happen before it happens', 'say it again', 'not say anything', 'say it loudly'], answer: 0, why: 'pre- (before) + dict (say) = say before.' },
    { q: 'The root **struct** means “build”. What does **construct** mean?', options: ['build', 'break', 'bend', 'bury'], answer: 0, why: 'The root struct means build.' },
    { q: 'The root **aud** means “hear”. What does **audible** mean?', options: ['able to be heard', 'impossible to see', 'very quiet', 'hard to carry'], answer: 0, why: 'aud (hear) + -ible (able to be) = able to be heard.' }
  );

  // ── Context clues: 20 more ─────────────────────────────────────────────────
  R['context-clues'][0].bank.push(
    { text: 'The sailors were **cautious** near the rocks. They moved slowly and checked the water often.', q: 'What does **cautious** mean?', options: ['very careful', 'very loud', 'very proud', 'very bored'], answer: 0, why: 'Moving slowly and checking the water shows they were being careful.' },
    { text: 'The glass vase was **fragile**, so Mom wrapped it in three towels before moving it.', q: 'What does **fragile** mean?', options: ['easy to break', 'very heavy', 'brightly colored', 'old'], answer: 0, why: 'Wrapping it in towels shows it could break easily.' },
    { text: 'Apples were **abundant** this fall. Every tree in the orchard was loaded with them.', q: 'What does **abundant** mean?', options: ['plentiful', 'rare', 'sour', 'small'], answer: 0, why: 'If every tree was loaded with apples, there were plenty of them.' },
    { text: 'The **sluggish** turtle took ten whole minutes to cross the path. It moved one slow step at a time.', q: 'What does **sluggish** mean?', options: ['slow-moving', 'very fast', 'very noisy', 'very clever'], answer: 0, why: 'Taking ten minutes and moving one slow step at a time shows it was slow-moving.' },
    { text: 'Ben was **eager** to start the game. He bounced on his toes and begged to go first.', q: 'What does **eager** mean?', options: ['very excited to do something', 'afraid', 'sleepy', 'confused'], answer: 0, why: 'Bouncing and begging to go first shows he was excited to start.' },
    { text: 'The rainy sky made the whole afternoon feel **gloomy**. Everyone sat quietly and stared out the window.', q: 'What does **gloomy** mean?', options: ['sad and dark', 'bright and cheerful', 'noisy', 'hot'], answer: 0, why: 'Rainy skies and sitting quietly are clues to a sad, dark mood.' },
    { text: 'Zoe did not **hesitate**. She raised her hand the moment the teacher asked the question.', q: 'What does **hesitate** mean?', options: ['to pause before acting', 'to ask a question', 'to speak loudly', 'to run away'], answer: 0, why: 'She raised her hand right away, so she did not pause.' },
    { text: 'A **tremendous** crash shook the house. The windows rattled and the dog hid under the bed.', q: 'What does **tremendous** mean?', options: ['very great or huge', 'very soft', 'very short', 'very sweet'], answer: 0, why: 'A crash that shook the house must have been huge.' },
    { text: 'When the lights came on, the shadows seemed to **vanish**. One moment they were on the wall, and the next they were gone.', q: 'What does **vanish** mean?', options: ['disappear', 'grow larger', 'change color', 'make noise'], answer: 0, why: 'They were there, then they were gone, so vanish means disappear.' },
    { text: 'The cheetah is a **swift** runner. It can race across the grassland faster than any other land animal.', q: 'What does **swift** mean?', options: ['fast', 'slow', 'heavy', 'clumsy'], answer: 0, why: 'Racing faster than any other land animal shows swift means fast.' },
    { text: 'The gymnast was **nimble**. She flipped, twisted, and landed lightly on her toes.', q: 'What does **nimble** mean?', options: ['quick and light on your feet', 'tall and strong', 'slow and heavy', 'shy and quiet'], answer: 0, why: 'Flipping and landing lightly shows she moves quickly and easily.' },
    { text: 'The crowd was **jubilant**. They cheered, hugged, and tossed their hats into the air.', q: 'What does **jubilant** mean?', options: ['extremely joyful', 'extremely angry', 'very worried', 'very bored'], answer: 0, why: 'Cheering, hugging, and tossing hats are signs of great joy.' },
    { text: 'The old oak table was **sturdy**. Four grown-ups could stand on it without it wobbling.', q: 'What does **sturdy** mean?', options: ['strong and solid', 'light and thin', 'broken', 'new'], answer: 0, why: 'Holding four adults without wobbling shows it is strong and solid.' },
    { text: 'By dinnertime, the hikers were **famished**. They had not eaten since breakfast, and they ate everything on the table.', q: 'What does **famished** mean?', options: ['extremely hungry', 'extremely tired', 'extremely cold', 'extremely happy'], answer: 0, why: 'Not eating since breakfast and eating everything shows they were very hungry.' },
    { text: 'The **ferocious** lion roared and showed its sharp teeth. The tourists stepped back in fear.', q: 'What does **ferocious** mean?', options: ['fierce and dangerous', 'sleepy', 'friendly', 'tiny'], answer: 0, why: 'Roaring, sharp teeth, and frightened tourists show it is fierce.' },
    { text: 'Everyone thought the cat’s **peculiar** habit was funny. It liked to sleep in the bathtub with its paws in the air.', q: 'What does **peculiar** mean?', options: ['strange or unusual', 'common', 'noisy', 'lazy'], answer: 0, why: 'Sleeping in a bathtub with paws in the air is unusual.' },
    { text: 'Lena felt **bewildered** by the new game. She read the rules three times and still did not understand them.', q: 'What does **bewildered** mean?', options: ['confused', 'excited', 'proud', 'sleepy'], answer: 0, why: 'Not understanding the rules after reading them three times shows she was confused.' },
    { text: 'My grandma is very **generous**. She gives away much of her garden’s vegetables to the neighbors.', q: 'What does **generous** mean?', options: ['willing to give and share', 'selfish', 'forgetful', 'strict'], answer: 0, why: 'Giving vegetables to neighbors shows she likes to share.' },
    { text: 'The bakery was **bustling** on Saturday morning. People were lined up out the door, and the workers hurried back and forth.', q: 'What does **bustling** mean?', options: ['full of busy activity', 'empty and quiet', 'dark', 'cold'], answer: 0, why: 'A line out the door and hurrying workers show it was busy.' },
    { text: 'After the big lunch, Grandpa felt **drowsy**. His eyes kept closing, and soon he nodded off in his chair.', q: 'What does **drowsy** mean?', options: ['very sleepy', 'very hungry', 'very nervous', 'very cold'], answer: 0, why: 'Eyes closing and nodding off are clues that he was sleepy.' }
  );
})();
