// books.js — Chapter Books. Each chapter is an ordinary story in stories.js with `book` (the id below) and `chapter` (1, 2, 3…)
// plus an optional `recap` ("Last time…") shown above chapters 2 and up. This file holds the book-level details.
const BOOKS = [
  { id: 'blue-spring', title: 'The Mystery at Blue Spring', kind: '🔍 Mystery', emoji: '🔍', color: '#0ea5e9',
    blurb: 'A camera set up to count manatees has vanished from a Florida spring. Can Maya, Theo and Grandpa Gus solve the case?' },
  { id: 'loggerhead', title: 'Loggerhead: A Sea Turtle’s Journey', kind: '🐢 True story', emoji: '🐢', color: '#059669',
    blurb: 'Follow one loggerhead sea turtle from a nest on a Florida beach, across the ocean, and back home again.' },
  { id: 'zoe-beans', title: 'Zoe and the Bean Plant Project', kind: '🌱 Science story', emoji: '🌱', color: '#65a30d',
    blurb: 'Zoe has three weeks to finish her very first science experiment. Then her plan goes wrong.' }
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
