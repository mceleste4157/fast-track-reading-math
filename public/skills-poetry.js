// skills-poetry.js — eight more poems for the "Poetry: Rhyme & Structure" skill (ELA.4.R.1.4), added to the four already in
// skills-literary.js. Forms covered: ballad quatrain, couplets, cinquain, acrostic, free verse, refrain/repetition, narrative.
// All poems are original. Syllable counts and rhymes are checked: line endings in each poem are listed in the comments.
window.SKILL_ROUNDS = window.SKILL_ROUNDS || {};
(function () {
  var R = window.SKILL_ROUNDS['poetry'];

  // Stanza 1 rhymes: friend / end.  Stanza 2 rhymes: shore / more.
  R.push({ title: 'The Lighthouse', kind: 'poem',
    passages: [{ label: 'Poem', text: `The lighthouse stands upon the rocks,
A tall and patient friend.
It watches over every wave
From morning to day's end.

Its lamp winks out across the sea
To guide the boats toward shore,
And whispers, "Safe, safe, safe tonight,
Come in, come in once more."` }],
    questions: [
      { q: 'Which two words rhyme in the first stanza?', options: ['friend and end', 'rocks and wave', 'tall and patient', 'morning and day'], answer: 0, why: 'Friend and end (lines 2 and 4) end with the same sound.' },
      { q: 'What is the rhyme pattern of each stanza?', options: ['Lines 2 and 4 rhyme, and lines 1 and 3 do not.', 'Every line rhymes.', 'Lines 1 and 2 rhyme, and lines 3 and 4 rhyme.', 'No lines rhyme.'], answer: 0, why: 'Friend/end and shore/more are lines 2 and 4. Lines 1 and 3 do not rhyme.' },
      { q: 'Which line gives the lighthouse a human action (personification)?', options: ['“Its lamp winks out across the sea”', '“The lighthouse stands upon the rocks”', '“To guide the boats toward shore”', '“Come in, come in once more.”'], answer: 0, why: 'Only people wink. The poet makes the light seem alive.' },
      { q: 'What is the lighthouse’s job in this poem?', options: ['to guide boats safely to shore', 'to catch fish', 'to hide the rocks', 'to make waves'], answer: 0, why: 'The lamp guides the boats toward shore and calls them in safely.' }
    ] });

  // couplets: ears / years, glee / me, by / sigh, end / friend
  R.push({ title: 'My Dog Max', kind: 'poem',
    passages: [{ label: 'Poem', text: `My dog Max has floppy ears,
He's been my friend for seven years.
He wags his tail and jumps with glee
Whenever he is next to me.

When I am sad, he sits close by,
And licks my hand and heaves a sigh.
No matter how the day may end,
I'm glad that Max is my best friend.` }],
    questions: [
      { q: 'Which word rhymes with **ears**?', options: ['years', 'friend', 'tail', 'close'], answer: 0, why: 'Ears and years end with the same sound.' },
      { q: 'What is the rhyme pattern of this poem?', options: ['Each pair of lines rhymes (couplets).', 'Only the last line rhymes.', 'Lines 1 and 3 rhyme.', 'It does not rhyme.'], answer: 0, why: 'Lines 1 and 2, lines 3 and 4, and so on each rhyme in pairs.' },
      { q: 'What does “jumps with glee” tell you about Max?', options: ['He is very happy.', 'He is tired.', 'He is afraid.', 'He is hungry.'], answer: 0, why: 'Glee means great joy.' },
      { q: 'How does the speaker feel about Max?', options: ['The speaker loves him and is glad to have him as a friend.', 'The speaker is annoyed by him.', 'The speaker is afraid of him.', 'The speaker wants a different pet.'], answer: 0, why: 'The last line says “I’m glad that Max is my best friend.”' }
    ] });

  // cinquain: 2 / 4 / 6 / 8 / 2 syllables
  R.push({ title: 'Sunrise', kind: 'poem',
    passages: [{ label: 'Poem', text: `Sunrise
Warm gold light spills
Over the sleeping hills
Waking the birds and the flowers
Hello` }],
    questions: [
      { q: 'This poem is a cinquain. How many lines does a cinquain have?', options: ['5', '3', '4', '14'], answer: 0, why: 'Cinquain means five. This poem has five lines.' },
      { q: 'A cinquain has 2, 4, 6, 8, and 2 syllables in its lines. How many syllables are in “Over the sleeping hills”?', options: ['6', '4', '8', '5'], answer: 0, why: 'O-ver the sleep-ing hills: 6 syllables.' },
      { q: 'What is the poet doing in “Waking the birds and the flowers”?', options: ['Making the sunrise seem like someone who wakes things up.', 'Telling how to grow flowers.', 'Describing a loud alarm clock.', 'Saying the birds are asleep all day.'], answer: 0, why: 'Light cannot really wake anyone, so the poet uses a human action to show that morning brings things to life.' },
      { q: 'Why does the poem end with the word “Hello”?', options: ['It is like the sunrise greeting the new day.', 'It is a word that rhymes.', 'It means the poem is sad.', 'It names a flower.'], answer: 0, why: 'A hello welcomes someone, so the ending feels like a happy greeting to the morning.' }
    ] });

  // acrostic READ; rhymes: find / mind, place / trace
  R.push({ title: 'READ', kind: 'poem',
    passages: [{ label: 'Poem', text: `Reaching for a book I find
Every page a different place,
All the stories fill my mind,
Dreams and wonders I can trace.` }],
    questions: [
      { q: 'This is an acrostic poem. What makes it an acrostic?', options: ['The first letters of the lines spell a word.', 'Every line has exactly five syllables.', 'It has no rhyme.', 'It is written in one line.'], answer: 0, why: 'The first letters R, E, A, D spell READ.' },
      { q: 'Which two words rhyme?', options: ['find and mind', 'page and place', 'book and stories', 'dreams and trace'], answer: 0, why: 'Find and mind end with the same sound (lines 1 and 3).' },
      { q: 'What does “Every page a different place” mean?', options: ['Each page can take you to a new place in your imagination.', 'Books have maps on every page.', 'You should move to a new seat for each page.', 'Pages are made of different paper.'], answer: 0, why: 'When you read, you can imagine new places, so each page seems like somewhere different.' },
      { q: 'What is the poem’s message?', options: ['Reading fills your mind with stories and wonder.', 'Books are heavy.', 'You should read only one book.', 'Reading is hard.'], answer: 0, why: 'The poet says stories fill the mind and bring dreams and wonders.' }
    ] });

  // free verse
  R.push({ title: 'The Bus Ride', kind: 'poem',
    passages: [{ label: 'Poem', text: `Brakes sigh.
The doors fold open
like tired hands.

I climb aboard
with my backpack heavy
and my breakfast still in my stomach.

Window seat.
The whole town slides by
like a movie
nobody told me about.` }],
    questions: [
      { q: 'Why is this poem free verse?', options: ['It does not rhyme or follow a set pattern.', 'It has exactly 14 lines.', 'Every line has the same number of syllables.', 'It repeats the same line.'], answer: 0, why: 'Free verse has no fixed rhyme or rhythm pattern.' },
      { q: 'What is being compared in “The doors fold open like tired hands”?', options: ['the bus doors and a person’s hands', 'the brakes and a movie', 'the backpack and the town', 'the window and the seat'], answer: 0, why: 'The word “like” compares the folding doors to tired hands. That is a simile.' },
      { q: 'Which line is an example of personification?', options: ['“Brakes sigh.”', '“Window seat.”', '“I climb aboard”', '“with my backpack heavy”'], answer: 0, why: 'Only a person or animal can sigh. The poet makes the brakes sound alive.' },
      { q: 'What does “The whole town slides by like a movie” help you picture?', options: ['Buildings and streets moving past the window as the bus rolls along.', 'A movie theater inside the bus.', 'The bus stopping for a long time.', 'A town sliding off a hill.'], answer: 0, why: 'The bus is moving, so the town seems to pass smoothly, like scenes in a movie.' }
    ] });

  // couplets: white / bright, lace / face, loud / crowd
  R.push({ title: 'Snow Day', kind: 'poem',
    passages: [{ label: 'Poem', text: `I woke to find the world was white,
A quilt of snow lay soft and bright.
The trees wore coats of sparkling lace,
And snowflakes tickled every face.

"No school today!" I shouted loud,
I ran outside to join the crowd.` }],
    questions: [
      { q: 'What does the metaphor “A quilt of snow” suggest?', options: ['The snow covered the ground like a soft blanket.', 'The snow was made of cloth.', 'The snow was very cold and sharp.', 'The speaker was sleeping.'], answer: 0, why: 'A quilt is a soft covering. The poet says snow covers the ground the same way.' },
      { q: 'Which line is an example of personification?', options: ['“And snowflakes tickled every face.”', '“I woke to find the world was white,”', '“I ran outside to join the crowd.”', '“No school today!”'], answer: 0, why: 'Snowflakes cannot really tickle. The poet gives them a human action.' },
      { q: 'Which two words rhyme?', options: ['lace and face', 'white and quilt', 'snow and school', 'coats and crowd'], answer: 0, why: 'Lace and face end with the same sound.' },
      { q: 'How does the speaker feel in this poem?', options: ['excited and happy', 'sad and lonely', 'angry', 'bored'], answer: 0, why: 'The speaker shouts “No school today!” and runs outside to play.' }
    ] });

  // couplets: ground / sound, snow / below, sun / begun, earth / worth
  R.push({ title: 'The Little Seed', kind: 'poem',
    passages: [{ label: 'Poem', text: `A tiny seed fell to the ground
And no one heard it make a sound.
It waited through the winter snow,
Asleep in dark with roots below.

Spring came with rain and golden sun,
The seed said, "Now my time's begun!"
It pushed up through the thawing earth
And bloomed, a flower of great worth.` }],
    questions: [
      { q: 'What is the order of events in the poem?', options: ['The seed falls, it waits through winter, spring comes, and it blooms.', 'The seed blooms, then falls, then waits for winter.', 'Spring comes, then winter, then the seed falls.', 'The seed never grows.'], answer: 0, why: 'The poem follows the seed from falling to waiting in winter to growing in spring.' },
      { q: 'Which two words rhyme at the ends of lines 5 and 6?', options: ['sun and begun', 'rain and golden', 'seed and time', 'spring and came'], answer: 0, why: 'Sun and begun end with the same sound.' },
      { q: 'What does “Now my time’s begun!” mean?', options: ['It is time for the seed to start growing.', 'The seed is out of time.', 'The seed is afraid.', 'The seed wants to go back to sleep.'], answer: 0, why: 'After waiting, the seed says its chance to grow has finally started.' },
      { q: 'Which message best fits this poem?', options: ['Patience is rewarded: good things come to those who wait.', 'Winter is the best season.', 'Seeds should never be planted.', 'Flowers always grow fast.'], answer: 0, why: 'The seed waits through the winter and then blooms, showing that patience pays off.' }
    ] });

  // refrain: "Splash, splash, splash" starts every stanza
  R.push({ title: 'Down by the Pond', kind: 'poem',
    passages: [{ label: 'Poem', text: `Splash, splash, splash, the ducklings play,
Down by the pond at the end of the day.

Splash, splash, splash, the frogs jump in,
And ripples spread out wide and thin.

Splash, splash, splash, the turtles dive,
Down where the shady lilies thrive.

Splash, splash, splash, the sun sinks low,
And one by one they swim home slow.` }],
    questions: [
      { q: 'The words “Splash, splash, splash” start every stanza. What is a repeated line or phrase in a poem called?', options: ['a refrain', 'a caption', 'a heading', 'a prefix'], answer: 0, why: 'A refrain is a line or phrase that repeats, usually in each stanza.' },
      { q: 'What does the repeated “Splash, splash, splash” help the reader do?', options: ['Hear the sound of the animals in the water.', 'Learn how to swim.', 'Count the stanzas.', 'Know the pond is cold.'], answer: 0, why: 'It copies the sound of splashing and gives the poem a bouncy beat.' },
      { q: 'How many stanzas does this poem have?', options: ['4', '2', '8', '1'], answer: 0, why: 'There are four groups of two lines, so four stanzas.' },
      { q: 'What is happening at the end of the poem?', options: ['The sun is setting and the animals swim home.', 'It is morning and the animals wake up.', 'A storm is starting.', 'The pond is drying up.'], answer: 0, why: 'The last stanza says the sun sinks low and they swim home slow.' }
    ] });
})();
