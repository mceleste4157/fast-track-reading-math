// books.js — Chapter Books. Each chapter is an ordinary story in stories.js with `book` (the id below) and `chapter` (1, 2, 3…)
// plus an optional `recap` ("Last time…") shown above chapters 2 and up. This file holds the book-level details.
const BOOKS = [
  { id: 'blue-spring', title: 'The Mystery at Blue Spring', kind: '🔍 Mystery', emoji: '🔍', color: '#0ea5e9',
    blurb: 'A camera set up to count manatees has vanished from a Florida spring. Can Maya, Theo and Grandpa Gus solve the case?' },
  { id: 'loggerhead', title: 'Loggerhead: A Sea Turtle’s Journey', kind: '🐢 True story', emoji: '🐢', color: '#059669',
    blurb: 'Follow one loggerhead sea turtle from a nest on a Florida beach, across the ocean, and back home again.' },
  { id: 'zoe-beans', title: 'Zoe and the Bean Plant Project', kind: '🌱 Science story', emoji: '🌱', color: '#65a30d',
    blurb: 'Zoe has three weeks to finish her very first science experiment. Then her plan goes wrong.' },
  { id: 'ember-dragon', title: 'Ember and the Cold Fire', kind: '🐉 Fantasy', emoji: '🐉', color: '#7c3aed',
    blurb: 'Every dragon in the valley breathes fire, except Ember. Her breath is cold. Then a fire starts in the forest.' },
  { id: 'hurricanes', title: 'Hurricane Science', kind: '🌀 True facts', emoji: '🌀', color: '#2563eb',
    blurb: 'How a hurricane forms, what is inside one, how scientists track it, and how a family gets ready.' },
  { id: 'mae-jemison', title: 'Mae Jemison: Reaching for the Stars', kind: '🚀 True story', emoji: '🚀', color: '#dc2626',
    blurb: 'The true story of a girl who loved the night sky and grew up to become an astronaut.' },
  { id: 'everglades', title: 'River of Grass: The Everglades', kind: '🐊 True facts', emoji: '🐊', color: '#16a34a',
    blurb: 'Explore Florida’s slow, wide river of grass: its habitats, animals, seasons, and how people are working to save it.' },
  { id: 'robot-club', title: 'Marcus and the Robot Club', kind: '🤖 School story', emoji: '🤖', color: '#ea580c',
    blurb: 'Marcus joins the robotics club. His robot will not roll, his team is upset, and he has to learn what really makes a good engineer.' },
  { id: 'wright-brothers', title: 'Wilbur and Orville Wright: Dreamers of Flight', kind: '✈️ True story', emoji: '✈️', color: '#ca8a04',
    blurb: 'The true story of two bicycle makers from Ohio who figured out how to fly, from a toy helicopter to Kitty Hawk.' },
  { id: 'florida-story', title: 'Florida Through Time', kind: '🏰 True history', emoji: '🏰', color: '#b45309',
    blurb: 'From the Calusa and Timucua to St. Augustine, Fort Mose, statehood, railroads, and rockets: the story of Florida in five chapters.' },
  { id: 'library-map', title: 'Juno and the Library Map', kind: '🗺️ Adventure', emoji: '🗺️', color: '#4f46e5',
    blurb: 'Juno finds a hand-drawn map hidden in the library wall. Where does it lead, and who else is following the clues?' },
  { id: 'jane-goodall', title: 'Jane Goodall: Friend of the Chimpanzees', kind: '🦍 True story', emoji: '🦍', color: '#c2410c',
    blurb: 'The true story of a girl with a toy chimpanzee who traveled to Africa, watched wild chimps, and changed how we see animals.' }
];

// The chapters of a book, in order. `stories` can be the full STORIES list or STORIES_META.
function bookChapters(stories, bookId) {
  return (stories || []).filter(function (s) { return s.book === bookId; })
    .sort(function (a, b) { return a.chapter - b.chapter; });
}

// Where is a reader in a book? done = chapters whose quiz is finished (isDone(storyId) → true/false).
// next = the first chapter not finished yet (null when the book is finished); started = at least one chapter done.
function bookStatus(stories, bookId, isDone) {
  var ch = bookChapters(stories, bookId);
  var done = ch.filter(function (s) { return isDone(s.id); });
  var next = ch.filter(function (s) { return !isDone(s.id); })[0] || null;
  return { chapters: ch, doneCount: done.length, total: ch.length, next: next, finished: ch.length > 0 && !next, started: done.length > 0 };
}
