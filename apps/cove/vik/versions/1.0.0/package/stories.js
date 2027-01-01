import { localStory } from './hearsay.js';
import { speak } from './acting.js';
import { correspondent, postDialogue } from './wander.js';
import { language } from './locale.js';
import * as zh from './stories-zh.js';
import * as ja from './stories-ja.js';

// Each topic has an opening question and one follow-up. A neighbor can
// remember a particular answer or something that happened across the lake.
const people = [
  {
    name: 'Sigrid',
    job: 'Dairy hand',
    first: 'See that one by the fence? She’s had her breakfast twice. Don’t let her tell you otherwise.',
    again: 'Back to check on Bruna? She’s been watching the path.',
    topics: [
      [
        'Which one is Bruna?',
        'The brown one with the white face. She knows the sound of this pail from halfway down the hill.',
        'Does she follow you home?',
        'Right up to the kitchen door. Maja gave her a heel of rye once. Once!',
      ],
      [
        'Where do you take the milk?',
        'Down to Mill Lane. Maja swaps me a loaf for a jug of milk, still warm on both sides.',
        'How do I get there?',
        'Take the little path past the dairy. Keep the lake on your right until you see the roofs.',
      ],
    ],
  },
  {
    name: 'Nils',
    job: 'Farmer',
    first: 'Would you look at that. I finish one row and the wind starts another.',
    again: 'You came back! Stand over here a moment. You make a decent windbreak.',
    topics: [
      [
        'Is the hay dry yet?',
        'Give a stalk a twist. Hear that little crack? We can bring this lot in before supper.',
        'What if it rains?',
        'Then I get the pleasure of turning the whole field over again.',
      ],
      [
        'Where’s the best view?',
        'South Ridge, on a clear day. Find the lonely house up there and look back this way.',
        'What can you see?',
        'Every roof in the valley. And, if you squint, a very small man with a rake.',
      ],
    ],
  },
  {
    name: 'Leif',
    job: 'Fisherman',
    first: 'Easy on the boards, friend. There’s a trout under there as long as my arm.',
    again: 'Quiet feet this time, eh? I think she’s still down there.',
    topics: [
      [
        'Any luck today?',
        'One wet boot and a bite just as I was pouring my coffee.',
        'How big was it?',
        'Well, I didn’t see it. So I reckon it was enormous.',
      ],
      [
        'Why a tower in the lake?',
        'There used to be a road out there. My father remembered walking it to school before the water rose.',
        'Is the bell still there?',
        'Aye. On a still day you can hear it from the far side of the valley.',
      ],
    ],
  },
  {
    name: 'Liv',
    job: 'Flower grower',
    first: 'Hold still a moment. A butterfly was very nearly going to land on you.',
    again: 'There’s my butterfly perch. Find any good patches of blue up on the hill?',
    topics: [
      [
        'What are you picking?',
        'Just a few of the blue ones. I leave the tallest stems for the bees.',
        'Are those for someone?',
        'For Ivar’s windowsill. He brings the box back every spring with a little more carving on it.',
      ],
      [
        'Where do the flowers grow?',
        'Try the sunny bank above the dairy. The cows leave a few for me if I’m quick.',
        'And the butterflies?',
        'Wait among the flowers a moment. They’re much easier to see when your feet stop moving.',
      ],
    ],
  },
  {
    name: 'Ivar',
    job: 'Carpenter',
    first: 'Careful of the edge there. You can tell a lot about a person by the state of their axe.',
    again: 'Have a look. You can just about see your face in the steel now.',
    topics: [
      [
        'Did you build these houses?',
        'Just the porches. My mother cut the roof beams. See the marks under the eaves?',
        'What do the marks mean?',
        'She put a notch in the wood for every winter she’d spent here. Count them if you like.',
      ],
      [
        'What are you making next?',
        'Another window box for Liv. She says the old one leaks. It’s meant to.',
        'What will you carve on it?',
        'A pair of trout. Leif ought to see what they look like.',
      ],
    ],
  },
  {
    name: 'Maja',
    job: 'Baker',
    first: 'You’ve timed that well. The crust is still singing. Put your ear close.',
    again: 'I saved the end for you. Mind the crumbs, I’ve only just swept.',
    topics: [
      [
        'Why does it crackle?',
        'The crust shrinks as the loaf cools. When all the loaves do it together, it sounds like rain.',
        'What’s in this one?',
        'Rye, a spoon of honey, and milk from Sigrid’s cows.',
      ],
      [
        'Who gets the first loaf?',
        'Anders. If I catch him before his round, he’ll take a second one to my sister.',
        'Where does she live?',
        'Across the water on the east bank. He says it’s on his way. It adds half a morning.',
      ],
    ],
  },
  {
    name: 'Anders',
    job: 'Postman',
    first:
      'Morning! Would you mind reading this for me? I can’t tell if that’s a house or a very small goat.',
    again: 'I know that stride. Still taking the long way round?',
    topics: [
      [
        'A goat on a letter?',
        'Half the houses here have no number. People draw what you’ll see when you reach the gate.',
        'Does that work?',
        'Usually. The trouble with a goat is that it moves.',
      ],
      [
        'How far do you walk?',
        'Mill Lane, out to the dairy, then the long way round the water. I see more of the valley than anyone.',
        'Your favorite stop?',
        'Maja’s. She keeps a heel of bread by the oven for me. I suspect she tells everyone that.',
      ],
    ],
  },
  {
    name: 'Runa',
    job: 'Dyer',
    first: 'Mind the blue thread on my cuff. It takes three rinses before it stops staining fingers.',
    again: 'Come to see what colour the lake is today?',
    topics: [
      [
        'Why all the lanterns?',
        'We used to leave a light for the boats. Then the fish started following it home.',
        'Fish? In the air?',
        'Only when the lake is still. Try watching the reflections first.',
      ],
      [
        'What do you dye with?',
        'Heather tips. I pick them before the bees get up.',
        'Does that make blue?',
        'Yellow. The blue I get from my brother. He guards that recipe like a dragon.',
      ],
    ],
  },
  {
    name: 'Arne',
    job: 'Letter carrier',
    first: 'You came over the ridge with both boots? I lost one of mine to the snow last spring.',
    again: 'You picked a good day for walking. The wind’s at our backs.',
    topics: [
      [
        'Where did you find it?',
        'Hanging by the heel from Runa’s washing line.',
        'How did it get there?',
        'She says the crows brought it back. I think she went looking for me.',
      ],
      [
        'Who gets mail up here?',
        'Everyone in these houses. And once a year I get an envelope with a little gold wheel on it.',
        'Who is it for?',
        'Nobody signs for it. I leave it among the stones and the wind turns the rings.',
      ],
    ],
  },
];

const memories = {
  boot: 'Did he tell you that story about the boot? If you ask me, crows get far too much credit.',
  dye: 'Runa told you about my dye? The secret is to let her think there’s a secret.',
  quietLake: 'So that was you ringing the bell! The whole lake went quiet for a moment. Even the gulls.',
  morningMilk: 'Sigrid told you about the milk, did she? That’s her morning pail in this very loaf.',
  twoPails: 'Maja’s been telling you about my milk? Good. Now I know why she wants two pails tomorrow.',
  windowBox: 'Liv sent you to see the window box? I’m still deciding what to carve on the front.',
  delivery: 'Maja’s sister gets half a loaf by the time I reach the east bank. I pay my toll in slices.',
  supperBell: 'I heard the bell right over the wind. For a moment I thought it was time for supper.',
};

const editions = { en: { people, memories }, zh, ja };

export function identity(id, post) {
  if (post != null) return correspondent(post);
  return editions[language()].people[id];
}

export function greeting(p, id) {
  const script = editions[language()];
  const { first, again } = script.people[id];
  const told = p.memory;
  if (id === 2 && p.bellRung) return script.memories.quietLake;
  if (id === 5 && told[0] & 8) return script.memories.morningMilk;
  if (id === 0 && told[5] & 4) return script.memories.twoPails;
  if (id === 4 && told[3] & 4) return script.memories.windowBox;
  if (id === 6 && told[5] & 8) return script.memories.delivery;
  if (id === 1 && p.bellRung) return script.memories.supperBell;
  if (id === 7 && told[8] & 4) return script.memories.boot;
  if (id === 8 && told[7] & 16) return script.memories.dye;
  return told[id] & 1 ? again : first;
}

export function conversation(p, n, seen) {
  if (n.post != null) return postDialogue(p, n);
  const id = n.id,
    person = identity(id);
  const intro = greeting(p, id);
  p.memory[id] |= 1;
  n.reply = false;
  const anecdote = localStory(id, p, seen);
  // Keep the two original topics and their memory bits. Let the player
  // follow a lead or stay with the local conversation in the same two slots.
  const topics = anecdote ? [...person.topics, anecdote] : person.topics;
  const order = anecdote ? [0, 2, 1] : [0, 1];
  const progress = topics.map(() => 0);
  function line(text, cue) {
    speak(n, text, cue);
    const choices = [];
    for (const i of order) {
      if (progress[i] < 2) choices.push({ label: topics[i][progress[i] * 2], topic: i });
      if (choices.length === 2) break;
    }
    return { text, choices };
  }
  return {
    name: person.name,
    job: person.job,
    opening: line(intro, -1),
    ask(i) {
      if (!topics[i] || progress[i] >= 2) return;
      n.reply = true;
      const step = progress[i]++;
      const cue = 2 * Math.min(i, 1) + step;
      if (i < 2) p.memory[id] |= 2 << cue;
      return line(topics[i][step * 2 + 1], cue);
    },
  };
}
