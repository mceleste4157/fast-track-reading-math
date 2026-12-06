// discussion.js — "Talk About It" questions for grown-ups to ask after their child reads (shown in the Parent view and on the
// chapter results card). Chapter books have three questions written for each chapter; every other story gets three general
// questions that fit its type (story or nonfiction). scripts/check.js makes sure every chapter has its three questions.
// Tip for the grown-up: after any answer, ask "How do you know? Where does it say that?" That is the habit the FAST test rewards.
(function () {
  var CHAPTERS = {
    'blue-spring-1': ['What problem does Ranger Ortiz tell the family about, and why do you think it matters?', 'What kind of person is Maya? Which things she says or does show that?', 'What do you predict Maya will find out? What makes you think so?'],
    'blue-spring-2': ['What are the two kinds of prints Maya finds? What could each one mean?', 'Why does Maya make the boy Suspect #1? Does she have enough proof yet?', 'How does keeping a notebook help a detective?'],
    'blue-spring-3': ['What did Maya get wrong, and what did she learn from it?', 'Why is it important not to blame someone without proof? Has anything like that happened to you or someone you know?', 'How did Cody\'s information change the case?'],
    'blue-spring-4': ['Why did the group decide to wait until after dark? What does that tell you about raccoons?', 'How does the author make the night watch feel exciting or a little scary? Which details help?', 'If you were Maya, what would you do next?'],
    'blue-spring-5': ['How was the mystery solved? Which clues mattered most?', 'Maya, Cody, and Theo each helped in a different way. What did each one add?', 'What lesson could someone take from this mystery? Which part made you smile?'],

    'loggerhead-1': ['Why does the mother turtle come ashore, and what does she do there? Tell the steps in order.', 'The mother never meets her babies. How is that different from how people and many other animals care for their young?', 'What do you wonder about sea turtles after reading this chapter?'],
    'loggerhead-2': ['How do the hatchlings know which way to go? What can go wrong with lights on the beach?', 'What can people do to help hatchlings reach the sea? Why would a beach town agree to turn off lights?', 'Which details helped you picture the nest at night?'],
    'loggerhead-3': ['What is a "swim frenzy," and why do the hatchlings do it?', 'Why is floating sargassum seaweed a good hiding place and a good food source?', 'Only about one in a thousand will grow up. How does that make you feel? Why do you think the author included that number?'],
    'loggerhead-4': ['How do scientists find out where young turtles travel?', 'How do an adult turtle\'s body parts, like her jaws, fit what she eats?', 'In your own words, why did the author call the turtle\'s trip around the ocean a "loop"?'],
    'loggerhead-5': ['How might a turtle find her way back to the beach where she was born? What do scientists still not know?', 'Which dangers to sea turtles are caused by people? Which of the ways to help could your family do?', 'How does the end of the chapter connect to the beginning of the book?'],

    'zoe-beans-1': ['What is a hypothesis? What was Zoe\'s, and why can it be tested?', 'How does Zoe respond when Brandon makes fun of her idea? What would you do?', 'What do you wonder about plants that you could test?'],
    'zoe-beans-2': ['Why do you think Zoe used three cups for each place instead of one?', 'Abuela hints that every group should get the same amount of water. Why might that matter?', 'What is Zoe\'s plan? What do you predict will happen?'],
    'zoe-beans-3': ['What mistake did Zoe make, and how did it spoil the experiment?', 'How did Abuela help Zoe without taking over?', 'Has a mistake ever helped you learn something? What happened?'],
    'zoe-beans-4': ['What is a "fair test"? How did Zoe fix hers?', 'Why did Zoe help Brandon even though he had teased her? What does that show about her?', 'If you ran this experiment, what would you change or add?'],
    'zoe-beans-5': ['Zoe\'s hypothesis was not completely right. Why does she say that is okay?', 'The closet plants grew tallest but looked weak. What does the data tell us beyond height?', 'What qualities make someone a good scientist? Which ones does Zoe have?'],

    'ember-dragon-1': ['How does Ember feel about her cold breath? Which words or actions show it?', 'Why do you think Flare teases her? How is Pip different?', 'What could Ember\'s cold breath be good for? What makes you think so?'],
    'ember-dragon-2': ['What happens at the festival, and how does Ember feel? How does the author make you feel for her?', 'Why does Old Smoke stay behind to study the frost? What might she know?', 'How should people respond when someone is different? How should Ember respond to the laughing?'],
    'ember-dragon-3': ['What is the problem now? Why can\'t the dragons fight the fire?', 'How does this problem connect to what happened at the festival?', 'What choice does Ember have to make? What would you do?'],
    'ember-dragon-4': ['What does Ember do, and what gives her the courage?', 'How has Ember changed since the first chapter? What caused the change?', 'Find a simile, metaphor, or personification in the story. What does it help you picture?'],
    'ember-dragon-5': ['What is the theme (the big message) of the whole story? Which details show it?', 'Why does Flare\'s apology matter? How has he changed?', 'What strength or gift do you have that people might not notice right away?'],

    'hurricanes-1': ['Explain in order how a hurricane forms.', 'Why do hurricanes need warm ocean water? What happens to them over land?', 'What new word or fact surprised you?'],
    'hurricanes-2': ['Describe the eye, the eyewall, and the rainbands. Which part is calm, and which is the most dangerous?', 'Why is storm surge often the most dangerous part of a hurricane?', 'How did the author\'s comparisons or text features help you understand?'],
    'hurricanes-3': ['What does the Saffir-Simpson scale measure, and what does it leave out?', 'Why is it a problem that a hurricane can strengthen quickly?', 'Why isn\'t a category number alone enough to tell a family what to do?'],
    'hurricanes-4': ['How do scientists collect information about a storm?', 'What is the difference between a hurricane watch and a warning? What should a family do for each?', 'Why is a forecast a "best guess" and not a promise?'],
    'hurricanes-5': ['What three kinds of preparation does the chapter describe? Which seems most important, and why?', 'Does your family have a plan or an emergency kit? What would you add?', 'What do you think the author\'s purpose was for the whole book? How do you know?'],

    'mae-jemison-1': ['What was Mae like as a child? Give two details from the chapter.', 'Why do you think the author ends with the question "Where were the women?"', 'Who has encouraged you to follow a dream?'],
    'mae-jemison-2': ['Mae started college at sixteen. What might have been hard about that? What might have been exciting?', 'What does this chapter show about how Mae learns and works?', 'This biography is told in time order. Which words or dates show the order of events?'],
    'mae-jemison-3': ['How did the Challenger accident make Mae\'s choice hard? What did she decide, and why?', 'How might her time as a doctor in West Africa have shaped her?', 'What does it take to keep a dream after something sad happens?'],
    'mae-jemison-4': ['How might Mae have felt when she was chosen? How might she have felt while she waited?', 'What does a mission specialist do?', 'What does this chapter teach about patience?'],
    'mae-jemison-5': ['Why was Mae\'s flight an important "first"? Explain.', 'Why did Mae bring a dance poster and a statue from West Africa? What do they show about her?', 'What theme does Mae\'s story show, such as curiosity or never giving up? Which details prove it?'],

    'everglades-1': ['Why is the Everglades called a "river of grass"?', 'How did Marjory Stoneman Douglas change the way people thought about the Everglades?', 'What would you most want to see if you visited?'],
    'everglades-2': ['Pick two habitats in the Everglades. How are they alike and how are they different?', 'Why are mangrove roots a good nursery for baby fish?', 'The author says the habitats fit together like puzzle pieces. What does that mean?'],
    'everglades-3': ['Why do scientists call the alligator a helper of the whole wetland?', 'How can you tell an alligator from a crocodile?', 'Which Everglades animal would you like to learn more about, and why?'],
    'everglades-4': ['How are the wet season and the dry season different?', 'Why do wading birds nest in the dry season?', 'Fire sounds scary, but the chapter says it helps. What surprised you about that?'],
    'everglades-5': ['What happened to the Everglades when people drained the water? Tell it as cause and effect.', 'Why are pythons a problem? What are people doing about it?', 'What could people do to help the Everglades? Which could your family do?'],

    'robot-club-1': ['How does Marcus feel at the start? Which details show it?', 'What do we learn about Priya and Dean? What do you predict might go wrong on this team?', 'Have you ever been nervous to try something new? What happened?'],
    'robot-club-2': ['Why did Marcus and Priya argue? Who do you think was right, or were both partly wrong?', 'What could they have done differently to solve the problem together?', 'What does the small voice in Marcus\'s head mean?'],
    'robot-club-3': ['Why did Marcus snap at Priya? How do you know he felt bad afterward?', 'What does Mr. Alvarez mean when he says the best tool is "the question"?', 'Why did working alone cause problems for Marcus?'],
    'robot-club-4': ['What changed about the way the team worked? How did Marcus change?', 'Why does it help to change only one thing at a time when you fix something?', 'How did Dean surprise the team? What does that show you about judging people?'],
    'robot-club-5': ['How did Marcus handle the dead battery differently from how he handled problems before?', 'What does Marcus mean when he says a mistake is "a clue to the next page"?', 'What is the theme of the whole story? Which details show it?'],

    'wright-brothers-1': ['What things in the brothers\' childhood helped them become inventors?', 'How did working with bicycles prepare them for building an airplane?', 'Why do you think the author begins by comparing today with 120 years ago?'],
    'wright-brothers-2': ['Why did the brothers think control was a bigger problem than a strong engine?', 'How did watching birds and twisting a box give Wilbur an idea?', 'How did the brothers learn from others, like Lilienthal and the Smithsonian?'],
    'wright-brothers-3': ['Why did the brothers choose Kitty Hawk? What made it hard to live there?', 'How did they react when the 1901 glider failed? What did they do next?', 'Why was the wind tunnel a turning point?'],
    'wright-brothers-4': ['Why did the Wright brothers build their own engine and propellers?', 'Why was Charlie Taylor important to the project?', 'The chapter says a propeller is like a spinning wing. Explain what that means.'],
    'wright-brothers-5': ['What happened on December 17, 1903? Tell it in order.', 'Why was a 12-second flight such a big deal?', 'The chapter ends with the Moon and the Smithsonian. Why did the author include those?'],

    'florida-story-1': ['How did the Calusa live? How was that different from the Timucua?', 'Why do you think the Calusa built mounds and canals from shells?', 'What would you want to ask an archaeologist about Florida\'s first people?'],
    'florida-story-2': ['How did Florida get its name?', 'The Fountain of Youth is a legend. How can you tell a legend from a fact?', 'Why is St. Augustine called the oldest city founded by Europeans that has been lived in ever since?'],
    'florida-story-3': ['Why was coquina such a good stone for building a fort?', 'Why did people escape to Fort Mose? What does that tell you about what freedom meant to them?', 'How are the Castillo and Fort Mose alike, and how are they different?'],
    'florida-story-4': ['Put these in order: the treaty, becoming a territory, choosing Tallahassee, becoming a state.', 'Why was Tallahassee chosen as the capital?', 'How did the Seminole people respond to being forced to leave? Where do their descendants live today?'],
    'florida-story-5': ['How did Henry Flagler\'s railroad change Florida?', 'Why did so many people begin moving to Florida in the 1900s?', 'What does the last paragraph mean when it says "the story is still being written"?'],

    'library-map-1': ['How does Juno feel when she finds the map? How do you know?', 'Why does Juno hide the map instead of telling Mr. Bell?', 'What do you think Mr. Bell knows? What makes you think so?'],
    'library-map-2': ['What do the compass rose, legend, and scale on a map tell you?', 'If one inch on a map equals 100 steps, how far is something that is 3 inches away?', 'Why do Juno and Ravi decide not to ask Mr. Bell yet? Do you agree?'],
    'library-map-3': ['What mistake did Juno make, and how did Ravi respond?', 'What does the way Ravi acts tell you about him as a friend?', 'What do you predict Dana knows?'],
    'library-map-4': ['Why does Juno let Dana join them? How is Juno changing?', 'How did Dana solve the riddle?', 'The author adds a thunderstorm. How does it add to the mood?'],
    'library-map-5': ['How did the clues lead the friends to the time capsule?', 'What does Mr. Bell mean by "Hope is the best hiding place"?', 'What is the theme of the whole story? What would you put in a time capsule?'],

    'jane-goodall-1': ['What things in Jane\'s childhood helped her become a scientist?', 'What does the henhouse story tell you about her?', 'Why was her mother\'s advice important?'],
    'jane-goodall-2': ['How did Jane get to Africa? What does that show about her?', 'Why did Dr. Leakey choose Jane even though she had no college degree?', 'This chapter is told in time order. Which words or dates show that?'],
    'jane-goodall-3': ['Why did the chimpanzees run away from Jane at first? What did she do about it?', 'Why did Jane give the chimpanzees names? Do you agree with her choice?', 'What does this chapter show about patience?'],
    'jane-goodall-4': ['Why was it such a surprise that David Greybeard made a tool?', 'How did Jane\'s discoveries change what people thought about animals?', 'What does the simile "like a lightning bolt" help you understand?'],
    'jane-goodall-5': ['Why did Jane leave the forest to travel and speak? Was that a good choice?', 'What is Roots & Shoots? What could your class do for it?', 'What theme does Jane\'s life show? Which details prove it?']
  };

  var STORY_TOPICS = { fiction: 1, character: 1, folktale: 1, humor: 1, mystery: 1, fantasy: 1, poetry: 1 };
  var GENERIC = {
    story: ['Who is the main character, and what problem do they face?', 'How did the character change from the beginning to the end? What caused the change?', 'What do you think the author wants readers to learn? Which details tell you that?'],
    info: ['What was the main idea? Say it in one sentence.', 'Tell me one fact that surprised you. How does it connect to something you already know?', 'Why do you think the author wrote this? How do you know?']
  };
  var TIP = 'After each answer, ask: "How do you know? Where does it say that?"';

  // 3 questions for a story (a chapter book chapter gets its own; others get the general ones for their type)
  function forStory(story) {
    if (!story) return [];
    if (CHAPTERS[story.id]) return CHAPTERS[story.id].slice();
    return (STORY_TOPICS[story.topic] ? GENERIC.story : GENERIC.info).slice();
  }
  function isSpecific(story) { return !!(story && CHAPTERS[story.id]); }

  var api = { CHAPTERS: CHAPTERS, GENERIC: GENERIC, TIP: TIP, forStory: forStory, isSpecific: isSpecific };
  if (typeof window !== 'undefined') window.Discussion = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
