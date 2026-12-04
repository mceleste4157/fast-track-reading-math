// skills-literary.js — Reading Skills Coach rounds for the "Reading Prose & Poetry" skills:
// narrator, plot, theme, poetry. All passages are original. Round = { title, kind: 'story'|'poem', passages:[{label,text}], questions:[{q,options[4],answer,why}] }.
// Passage text: blank line = new paragraph/stanza; poems keep their line breaks. Options are shuffled when played.
window.SKILL_ROUNDS = window.SKILL_ROUNDS || {};

window.SKILL_ROUNDS['narrator'] = [
  { title: 'My Turn at Bat', kind: 'story',
    passages: [{ label: 'Story', text: `I gripped the bat so tight my fingers hurt. The whole team was watching me. Two outs. Bases loaded. My heart was thumping like a drum.

"You can do it, Sam!" Dad yelled from the bleachers. But I wasn't sure. Last week I struck out three times in a row.

The pitcher wound up. I closed my eyes for half a second, then swung as hard as I could. CRACK! The ball sailed over the shortstop's head. I dropped the bat and ran. My legs felt like rubber, but I didn't stop until I touched first base. When I looked up, my teammates were jumping and cheering. I had never felt so proud.` }],
    questions: [
      { q: 'Who is telling this story (the narrator)?', options: ['Sam', 'Dad', 'The pitcher', 'A teammate'], answer: 0, why: 'The narrator says “I”, and Dad yells “You can do it, Sam!” to the narrator. So Sam is telling the story.' },
      { q: 'What point of view is this story told from?', options: ['first person', 'third person', 'second person', 'There is no narrator.'], answer: 0, why: 'The narrator uses the words “I” and “my”, so it is first person.' },
      { q: 'Which detail best shows that Sam feels nervous at the start?', options: ['“I gripped the bat so tight my fingers hurt.”', '“Dad yelled from the bleachers.”', '“The ball sailed over the shortstop’s head.”', '“My teammates were jumping and cheering.”'], answer: 0, why: 'Gripping the bat so tight that it hurts, along with a thumping heart, shows he is nervous.' },
      { q: 'Why is it important that Sam tells this story himself?', options: ['We learn his private thoughts and feelings.', 'We learn what the pitcher was thinking.', 'We learn what every teammate was thinking.', 'It makes the story shorter.'], answer: 0, why: 'A first-person narrator can share his own inside thoughts, like being unsure after striking out.' }
    ] },
  { title: 'The New Puppy', kind: 'story',
    passages: [{ label: 'Story', text: `Maya sat on the porch step and watched the car pull up. Her mom opened the door, and out tumbled a small brown puppy with floppy ears. Maya squealed. She had wanted a dog for as long as she could remember.

But the puppy did not run to her. It hid behind Mom's legs and trembled. Maya felt a little hurt. Then she remembered how scary new places can be. She sat down on the grass, stayed very still, and held out her hand.

Slowly, the puppy crept forward. Its cold nose touched her fingers. Maya grinned. "Welcome home," she whispered.` }],
    questions: [
      { q: 'Which sentence shows this story is told in the third person?', options: ['“Maya sat on the porch step and watched the car pull up.”', '“I sat on the porch step and watched the car pull up.”', '“You sat on the porch step and watched the car pull up.”', '“We sat on the porch step and watched the car pull up.”'], answer: 0, why: 'A third-person narrator is outside the story and uses names and words like “she” and “her”.' },
      { q: 'Which sentence tells what Maya is feeling inside?', options: ['“Maya felt a little hurt.”', '“Her mom opened the door.”', '“Its cold nose touched her fingers.”', '“The puppy trembled.”'], answer: 0, why: 'The narrator tells us Maya’s feeling: “felt a little hurt”.' },
      { q: 'What does Maya understand after she remembers how scary new places can be?', options: ['The puppy is afraid, not unfriendly.', 'The puppy does not like her.', 'Mom should take the puppy back.', 'The puppy is sick.'], answer: 0, why: 'She realizes the puppy hides because it is scared in a new place, so she gives it time.' },
      { q: 'Which word best describes how Maya acts toward the puppy at the end?', options: ['patient', 'angry', 'bored', 'careless'], answer: 0, why: 'She sits still and waits for the puppy to come to her. That is patient.' }
    ] }
];

window.SKILL_ROUNDS['plot'] = [
  { title: 'The Science Fair Surprise', kind: 'story',
    passages: [{ label: 'Story', text: `Jada had worked on her science fair project for two weeks. She had built a small volcano out of clay and planned to show how baking soda and vinegar make a foamy eruption. On the morning of the fair, she carried the volcano into the gym and set it on her table.

Then she saw the problem. During the bumpy bus ride, the volcano had cracked right down the middle. Jada felt like crying. The judges would arrive in thirty minutes.

Her friend Omar noticed. "Don't give up," he said. "Let's fix it." They found tape and paper towels in the janitor's closet. Together they wrapped the crack and painted over the tape with brown paint from the art room.

When the judges came, the volcano looked almost as good as new. Jada's eruption foamed over the sides perfectly. She won second place, but she was happiest that her friend had helped her.` }],
    questions: [
      { q: 'Where does most of this story take place?', options: ['In a school gym at a science fair', 'On a school bus', 'In a kitchen at home', 'In a science museum'], answer: 0, why: 'Jada carries the volcano into the gym, and the fair and the judges are there.' },
      { q: 'What is the main problem (conflict) in the story?', options: ['Jada’s volcano cracked on the bus ride.', 'Jada forgot the baking soda.', 'Omar lost the paint.', 'The judges came late.'], answer: 0, why: 'The problem is the crack: “the volcano had cracked right down the middle.”' },
      { q: 'What happens right after Jada discovers the crack?', options: ['Omar notices and offers to help.', 'The judges announce the winners.', 'Jada paints the volcano brown.', 'Jada wins second place.'], answer: 0, why: 'After Jada sees the crack, the next event is: “Her friend Omar noticed.”' },
      { q: 'How is the problem solved?', options: ['Jada and Omar wrap the crack with tape and paint over it.', 'Jada builds a brand new volcano.', 'The judges agree to wait a week.', 'Jada skips the science fair.'], answer: 0, why: 'They wrapped the crack with tape and painted over it.' },
      { q: 'How do Jada’s feelings change from the middle of the story to the end?', options: ['She goes from upset to happy.', 'She goes from bored to angry.', 'She goes from proud to scared.', 'She stays the same.'], answer: 0, why: 'In the middle she feels like crying. At the end she is happy that her friend helped.' }
    ] },
  { title: 'The Storm at Camp', kind: 'story',
    passages: [{ label: 'Story', text: `On the second night of camp, dark clouds rolled over Pine Lake. Counselor Ben called everyone into the big cabin. "A storm is coming," he said. "Stay inside and stay together."

Thunder boomed. The lights flickered, then went out. Someone gasped. Ten-year-old Eli's stomach tightened. He hated the dark. But he noticed that the youngest camper, a boy named Theo, was shaking.

Eli remembered the flashlight in his backpack. He ran to get it, clicked it on, and shined it on the ceiling. "Who wants to make shadow animals?" he asked. Soon the whole cabin was laughing at a hand-shadow rabbit on the wall.

By morning, the storm had passed. Counselor Ben thanked Eli for staying brave and helping others feel safe.` }],
    questions: [
      { q: 'When and where does the story begin?', options: ['On the second night of camp at Pine Lake', 'On the first morning at school', 'In the afternoon at a swimming pool', 'During the last day of summer at home'], answer: 0, why: 'The first sentence tells the setting: “the second night of camp” at Pine Lake.' },
      { q: 'What is the main problem in the story?', options: ['A storm knocks out the lights and scares the campers.', 'The campers cannot find their cabin.', 'Counselor Ben is lost.', 'Eli forgot his backpack.'], answer: 0, why: 'The thunder and the dark cabin scare the campers, especially Theo.' },
      { q: 'Why does Eli get his flashlight?', options: ['He notices that Theo is shaking.', 'He wants to read a book.', 'Counselor Ben tells him to.', 'He wants to go outside.'], answer: 0, why: 'Eli sees Theo shaking and decides to help.' },
      { q: 'Which event is the turning point, when things start to get better?', options: ['Eli shines the flashlight and makes shadow animals.', 'Counselor Ben calls everyone into the cabin.', 'The lights flicker and go out.', 'The storm passes in the morning.'], answer: 0, why: 'Once Eli makes shadow animals, the campers start laughing instead of being scared.' },
      { q: 'How does Eli help solve the problem of the scared campers?', options: ['He uses his flashlight to make shadow animals that make them laugh.', 'He turns the lights back on.', 'He leads everyone out of the cabin.', 'He tells them the storm is not real.'], answer: 0, why: 'The shadow rabbit makes the whole cabin laugh, so they feel safe.' }
    ] }
];

window.SKILL_ROUNDS['theme'] = [
  { title: 'The Two Gardeners', kind: 'story',
    passages: [{ label: 'Story', text: `Two neighbors, Mr. Lee and Mrs. Cruz, each planted a garden in spring. Mr. Lee worked hard the first week. He pulled weeds and watered every day. But after a while he grew bored. "Plants grow by themselves," he said, and he stopped.

Mrs. Cruz did a little work every single day, even when it was hot or she felt tired. She watered, pulled weeds, and checked for bugs.

By summer, Mr. Lee's garden was full of weeds. His tomatoes were small and dry. Mrs. Cruz's garden was bursting with red tomatoes and tall sunflowers. Mr. Lee stared over the fence. "How did you do it?" he asked.

Mrs. Cruz smiled. "Little bits of care, every day," she said. "Not just when it's easy."` }],
    questions: [
      { q: 'Which sentence states the theme of this story?', options: ['Steady hard work pays off.', 'Gardens are easy to grow.', 'Neighbors should not share tools.', 'Tomatoes need lots of water.'], answer: 0, why: 'Mrs. Cruz works a little every day and her garden grows. Mr. Lee quits and his garden fails. The lesson is that steady work pays off.' },
      { q: 'Which detail best supports the theme?', options: ['Mrs. Cruz worked a little every single day, even when it was hot.', 'Mr. Lee and Mrs. Cruz were neighbors.', 'The garden had tall sunflowers.', 'They planted in the spring.'], answer: 0, why: 'Her steady daily effort is what the lesson is about.' },
      { q: 'What does Mrs. Cruz mean by “Not just when it’s easy”?', options: ['You should keep working even when it is hard.', 'Gardening is never easy.', 'You should only garden in the summer.', 'You should let plants grow alone.'], answer: 0, why: 'She kept working on hot or tiring days. She means you keep going when it is hard.' },
      { q: 'Which story has the SAME theme?', options: ['A girl practices piano every day and finally plays the song perfectly.', 'A boy finds a lost dog and returns it.', 'A family moves to a new city.', 'A girl wins a prize by luck.'], answer: 0, why: 'Practicing every day and getting better matches “steady hard work pays off”.' }
    ] },
  { title: 'Zara and the Big Jump', kind: 'story',
    passages: [{ label: 'Story', text: `Zara stood at the top of the high diving board. Below her, the pool sparkled. Her swim class was waiting. She had watched other kids jump, but her knees wouldn't stop shaking.

"I can't do it," she whispered. She turned to climb back down. Then she saw her little brother, Kai, at the bottom of the ladder. "Zara, you're the bravest!" he called.

Zara took a deep breath. Her knees were still shaking, but she took one step forward, then another. She closed her eyes and jumped. SPLASH! When she came up, everyone was clapping. She wiped the water from her face and laughed. She couldn't wait to do it again.` }],
    questions: [
      { q: 'Which sentence best states the theme?', options: ['Being brave means trying even when you are scared.', 'Swimming is the best sport.', 'Little brothers are loud.', 'You should never climb high places.'], answer: 0, why: 'Zara is scared but jumps anyway. The lesson is about courage.' },
      { q: 'Which detail best shows Zara’s courage?', options: ['Her knees were still shaking, but she took one step forward.', 'The pool sparkled below her.', 'Her swim class was waiting.', 'Kai stood at the bottom of the ladder.'], answer: 0, why: 'She keeps going even though she is still scared.' },
      { q: 'How does Zara change from the beginning to the end?', options: ['She goes from afraid to proud and eager.', 'She goes from happy to bored.', 'She goes from angry to sleepy.', 'She does not change.'], answer: 0, why: 'At first she whispers “I can’t do it.” At the end she laughs and wants to jump again.' },
      { q: 'What does Kai’s encouragement help show?', options: ['Kind words from others can help us be brave.', 'Brothers should always do the jumping.', 'It is wrong to be scared.', 'Pools are dangerous.'], answer: 0, why: 'After Kai calls out “you’re the bravest”, Zara takes a deep breath and tries.' }
    ] }
];

window.SKILL_ROUNDS['poetry'] = [
  { title: 'Rain on the Roof', kind: 'poem',
    passages: [{ label: 'Poem', text: `Tap, tap, tap on the window glass,
The rain came down all night.
It danced across the sleepy grass
And shimmered in the light.

Drip, drip, drip from the garden gate,
The puddles filled the street.
I listened while I stayed up late
To its soft and steady beat.` }],
    questions: [
      { q: 'Which two words from the first stanza rhyme?', options: ['glass and grass', 'tap and rain', 'window and night', 'danced and sleepy'], answer: 0, why: 'Glass and grass end with the same sound.' },
      { q: 'What is the rhyme pattern of the first stanza?', options: ['Lines 1 and 3 rhyme, and lines 2 and 4 rhyme.', 'All four lines rhyme.', 'Lines 1 and 2 rhyme, and lines 3 and 4 rhyme.', 'No lines rhyme.'], answer: 0, why: 'Glass/grass are lines 1 and 3. Night/light are lines 2 and 4.' },
      { q: 'The poem is split into two groups of four lines. What are these groups called?', options: ['stanzas', 'chapters', 'captions', 'headings'], answer: 0, why: 'A group of lines in a poem is a stanza.' },
      { q: 'How do “Tap, tap, tap” and “Drip, drip, drip” help the poem?', options: ['They help the reader hear the sound of the rain.', 'They make the poem longer.', 'They show the writer is angry.', 'They tell what time it is.'], answer: 0, why: 'Repeating those sounds lets the reader hear raindrops.' }
    ] },
  { title: 'Autumn Haiku', kind: 'poem',
    passages: [{ label: 'Poem', text: `Red leaves drift and fall
Whispering across the path
Winter tiptoes near` }],
    questions: [
      { q: 'What kind of poem is this?', options: ['a haiku', 'a limerick', 'a riddle', 'a tongue twister'], answer: 0, why: 'It has three short lines with 5, 7, and 5 syllables. That is a haiku.' },
      { q: 'How many lines does a haiku have, and how many syllables are in each?', options: ['3 lines with 5, 7, and 5 syllables', '5 lines that all rhyme', '4 lines with 8 syllables each', '2 lines with 10 syllables each'], answer: 0, why: 'A haiku has 3 lines with 5, 7, 5 syllables.' },
      { q: 'What does “Winter tiptoes near” suggest?', options: ['Winter is coming softly and soon.', 'Winter is very loud.', 'Winter has already ended.', 'Someone is walking on tiptoes.'], answer: 0, why: 'The poet gives winter a human action (tiptoeing) to show it is arriving quietly.' }
    ] },
  { title: 'Lou the Cat', kind: 'poem',
    passages: [{ label: 'Poem', text: `There once was a cat named Lou,
Who wanted to visit the zoo.
He packed up his hat
And his small camping mat,
But he got his left paw stuck in a shoe.` }],
    questions: [
      { q: 'Which two words rhyme with **Lou** (the end of line 1)?', options: ['zoo and shoe', 'hat and mat', 'packed and camping', 'paw and left'], answer: 0, why: 'Lou, zoo, and shoe all end with the same “oo” sound.' },
      { q: 'What is the rhyme pattern of this poem?', options: ['Lines 1, 2, and 5 rhyme, and lines 3 and 4 rhyme.', 'Every line rhymes with the next.', 'Only the last two lines rhyme.', 'No lines rhyme.'], answer: 0, why: 'Lou/zoo/shoe rhyme (lines 1, 2, 5). Hat/mat rhyme (lines 3, 4).' },
      { q: 'What makes this poem a limerick?', options: ['It has five lines, a rhyme pattern, and a funny story.', 'It has three lines with 5, 7, and 5 syllables.', 'It does not rhyme at all.', 'It is about nature.'], answer: 0, why: 'A limerick is a short, silly poem with five lines and a bouncy rhyme pattern.' }
    ] },
  { title: 'Morning', kind: 'poem',
    passages: [{ label: 'Poem', text: `The sun peeks over the hill.
Roosters crow.
The kitchen smells like warm bread
and my grandmother hums
while the whole world wakes up.` }],
    questions: [
      { q: 'Why is this poem called free verse?', options: ['It does not rhyme or follow a set pattern.', 'It has exactly three lines.', 'It rhymes in every line.', 'It is very long.'], answer: 0, why: 'Free verse poems do not need rhyme or a fixed pattern.' },
      { q: 'Which line gives a detail about the sense of smell?', options: ['“The kitchen smells like warm bread”', '“Roosters crow.”', '“The sun peeks over the hill.”', '“while the whole world wakes up.”'], answer: 0, why: 'Smells like warm bread appeals to the sense of smell.' },
      { q: 'What feeling does this poem create?', options: ['warm and peaceful', 'scary', 'angry', 'lonely'], answer: 0, why: 'Warm bread, humming, and a waking world give a cozy, peaceful feeling.' }
    ] }
];
