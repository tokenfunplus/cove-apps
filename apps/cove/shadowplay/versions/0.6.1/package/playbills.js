import { guestPlays } from './additions.js'
import { cue, estimate } from './play.js'

// Each beat has a set, a lamp setting and a score. The first character selects
// the speaker and the second selects one of the eight gestures in play.js.
function beat(label, scene, light, score, question = '', choices = [], ending = '') {
  const lines = score.split('\n').map((s, i) => {
    const who = 'FRNCDOK'.indexOf(s[0])
    const text = s.slice(3)
    const line = cue(who, text, Number(s[1]), scene, Math.min(6, estimate(text) + 1), light)
    if (i % 2 === 1)
      line.pose =
        who === 0 ? { fx: 28, rEar: -8 } : who === 1 ? { rx: -24, fTail: 5 } : { fHead: 4, rHead: -6 }
    return line
  })
  return { label, lines, question, choices, ending }
}
const finale = (choice, title, scene, light, score) => beat(choice, scene, light, score, '', [], title)
export const bills = [
  ...guestPlays(beat, finale),
  {
    id: 'drum',
    genre: 'Backstage comedy',
    root: beat(
      'The Missing Drumbeat',
      2,
      100,
      `N0 Ten breaths before curtain, the drum went silent.
F3 I struck it three times! Where did the sound go?
R4 There’s a thump in that dumpling basket.
F7 And another under the floor.`,
      'Where should the troupe listen?',
      [
        beat(
          'Lift the basket',
          2,
          106,
          `R6 It’s the dough! It rises every time you raise your stick.
F2 I could conduct breakfast.
R7 The audience is hungry. They might eat the orchestra.`,
          'What belongs on tonight’s bill?',
          [
            finale(
              'Conduct the dumplings',
              'An Edible Encore',
              2,
              116,
              `F1 On the count of three, everybody bite.
R3 Crunch! Crunch! Crunch!
N0 The cook took six bows and sold the last drumstick.`,
            ),
            finale(
              'Hide the beat in a bun',
              'Tomorrow’s Breakfast',
              0,
              88,
              `R7 Save one for the morning.
N0 They tied a warm bun to the rooster’s perch.
F5 At dawn it woke the village an hour early. Twice.`,
            ),
          ],
        ),
        beat(
          'Tap the floorboards',
          0,
          85,
          `F4 Three taps back. Someone’s copying me.
R6 Two little beetles, wearing clogs!
F1 Gentlemen, may we borrow your feet?`,
          'How will the beetles take the stage?',
          [
            finale(
              'Give them the spotlight',
              'Six Pairs of Shoes',
              2,
              117,
              `R2 A round of applause for our smallest dancers!
F4 Why have they stopped?
N0 The applause shook the stage. The beetles thought it was their turn to listen.`,
            ),
            finale(
              'Let the shadows dance',
              'A Giant Debut',
              1,
              74,
              `R7 Hold the lamp close. Closer.
N0 Two enormous silhouettes danced across the river.
F3 The king wants to hire them! How big shall I say the carriage should be?`,
            ),
          ],
        ),
      ],
    ),
  },
  {
    id: 'ink',
    genre: 'A painter’s riddle',
    root: beat(
      'The River in the Inkstone',
      0,
      98,
      `R2 I painted a river on this scroll.
F5 My socks are getting wet.
N0 A paper carp swam right off the page.
R4 Quick! We need to paint somewhere for it to go.`,
      'What should Rabbit paint?',
      [
        beat(
          'A sheltered pond',
          0,
          107,
          `F6 I’ll add a lotus leaf.
R4 Look at the reflection. It’s a window!
N0 A tiny hand knocked from the other side.`,
          'Who answers the knock?',
          [
            finale(
              'Fox opens the window',
              'The Other Painter',
              2,
              108,
              `F2 Hello? Is this your fish?
R3 That little painter looks just like you!
N0 Two brushes reached across the glass and gave the carp a friend.`,
            ),
            finale(
              'Let the carp answer',
              'The Rainmaker',
              3,
              89,
              `N0 The carp tapped its tail three times.
R4 The knocking has turned to rain.
F1 Leave the window open. The rice fields are thirsty.`,
            ),
          ],
        ),
        beat(
          'The open sea',
          1,
          82,
          `R3 There goes our last blue brushstroke.
F4 The little carp is swimming in circles.
R6 It needs a landmark to find its way back.`,
          'What will guide the fish home?',
          [
            finale(
              'Paint a lighthouse',
              'The Red Beacon',
              2,
              113,
              `F2 I’ve only got a pinch of red left.
R1 One dot will do.
N0 Every night since, a red scale has winked from the edge of the scroll.`,
            ),
            finale(
              'Draw the moon',
              'A Tide in a Teacup',
              1,
              105,
              `F7 The sea is climbing out again!
R6 Catch it in my cup.
N0 They drank tea beside a tiny tide and watched the carp leap over the moon.`,
            ),
          ],
        ),
      ],
    ),
  },
  {
    id: 'echo',
    genre: 'Mountain mystery',
    root: beat(
      'A Letter to the Echo',
      3,
      89,
      `N0 The mountain returned every word a traveller spoke.
F2 Good morning!
R4 It said, “Goodnight.”
F7 That’s never happened before.`,
      'How do you speak to a mountain?',
      [
        beat(
          'Send up a kite',
          3,
          101,
          `R6 I’ve written “Are you well?” on the kite.
F4 The string is pulling.
N0 A woollen mitten came down the line.`,
          'What does the mitten mean?',
          [
            finale(
              'Send its missing twin',
              'A Warm Reply',
              3,
              113,
              `R1 Take mine. The wind bites up there.
N0 By sunset the echo was back.
F2 It sounds a little muffled. I think it’s waving.`,
            ),
            finale(
              'Follow the string',
              'The Night Shift',
              1,
              81,
              `F6 A little owl, fast asleep inside the other mitten.
R7 Of course! We woke the night watchman.
N0 They tucked the kite over him and tiptoed home.`,
            ),
          ],
        ),
        beat(
          'Try a softer voice',
          0,
          77,
          `F7 Good morning.
R4 This time it whispered, “Five more minutes.”
N0 The whole mountain rolled over under its white blanket.`,
          'How should the morning begin?',
          [
            finale(
              'Let it sleep',
              'The Quiet Pass',
              3,
              80,
              `R7 Slippers for everyone crossing the pass.
N0 Even the cart wheels wore wool.
F1 By noon the mountain woke up and thanked them in a hundred voices.`,
            ),
            finale(
              'Offer hot tea',
              'Steam on the Summit',
              0,
              116,
              `F2 I’ve brought ginger and honey!
N0 A great sigh of steam melted the snow.
R3 There’s our spring! It was hiding under the mountain’s pillow.`,
            ),
          ],
        ),
      ],
    ),
  },
  {
    id: 'mask',
    genre: 'A festival of disguises',
    root: beat(
      'The Mask Seller’s Bargain',
      2,
      114,
      `N0 For one copper coin you could wear anyone’s face.
R3 I’d like to be a tiger!
F1 I’d settle for looking wise.
R5 Oh dear. The masks have switched bags.`,
      'What happens when a rabbit looks wise?',
      [
        beat(
          'Settle a village dispute',
          2,
          95,
          `R4 Two neighbours both claim the same pear tree.
F6 Shall I roar?
R7 Give me a second. I’ve never been wise before.`,
          'What judgment will Rabbit make?',
          [
            finale(
              'Ask who waters it',
              'The Third Gardener',
              0,
              107,
              `F4 Neither of them? Then who?
N0 A snail climbed the trunk with a thimble of water.
R1 The first pear goes to you. The neighbours can share the rest.`,
            ),
            finale(
              'Divide the fruit',
              'A Crooked Fence',
              3,
              104,
              `R2 Each keeps what falls on their side.
N0 All winter the neighbours moved the fence to catch more fruit.
F3 By spring they’d made such a lovely maze they charged admission.`,
            ),
          ],
        ),
        beat(
          'Take the tiger on parade',
          2,
          105,
          `F3 ROAR!
R5 The little ones are crying!
N0 Beneath the painted whiskers, Fox felt his own lip wobble.`,
          'How do you tame a tiger?',
          [
            finale(
              'Show them the strings',
              'A Pocket Tiger',
              0,
              111,
              `F1 Pull here. See? My whiskers dance.
R2 The children want a turn.
N0 The smallest child took the biggest tiger home by a silk thread.`,
            ),
            finale(
              'Try a sneeze',
              'Pepper Parade',
              2,
              119,
              `R7 A pinch of pepper, Your Ferocity?
F5 Aaa… choo!
N0 Fifty paper butterflies flew out of the mask. The children asked for another sneeze.`,
            ),
          ],
        ),
      ],
    ),
  },
  {
    id: 'clock',
    genre: 'A midnight bargain',
    root: beat(
      'The Thirteenth Hour',
      1,
      75,
      `N0 The night watchman struck his gong thirteen times.
R4 Is that an hour nobody owns?
F7 We could keep it in this jar.
N0 A whole hour settled inside like golden dust.`,
      'Who needs an extra hour?',
      [
        beat(
          'The tired baker',
          2,
          103,
          `F6 One hour of sleep, coming right up.
R5 His buns will burn!
N0 Time stood still in the kitchen, except for two pairs of paws.`,
          'What will you do in the borrowed kitchen?',
          [
            finale(
              'Finish his work',
              'Little Moons',
              1,
              105,
              `R2 Round and shiny. Just like the moon.
F3 I’ve taken a bite out of each one.
N0 The baker woke to a tray of perfect crescents.`,
            ),
            finale(
              'Write him a recipe',
              'The Secret Ingredient',
              2,
              96,
              `R7 A spoonful of flour. A whole hour of rest.
F1 Leave the jar by his bed.
N0 From then on the bakery opened late and the bread rose beautifully.`,
            ),
          ],
        ),
        beat(
          'A child missing summer',
          3,
          84,
          `N0 The child put the jar beside a pot of frozen earth.
R4 I can hear a seed ticking.
F6 Warm it with your paws.`,
          'Which season gets the last minute?',
          [
            finale(
              'Give it to summer',
              'Sixty Seconds of Sun',
              0,
              123,
              `R3 A sunflower! Taller than Fox!
N0 They froze their shadows in the last patch of snow.
F2 One for your windowsill. It’ll point towards July.`,
            ),
            finale(
              'Leave it for winter',
              'A Clock of Ice',
              3,
              106,
              `F7 The frost has drawn petals on the glass.
R1 We’ll wait with you.
N0 One petal melted every morning until the first real flower opened.`,
            ),
          ],
        ),
      ],
    ),
  },
  {
    id: 'thread',
    genre: 'A farewell by the river',
    root: beat(
      'The Tailor of Goodbyes',
      0,
      99,
      `N0 Rabbit was leaving for the city on the morning ferry.
F6 I’ve sewn you a pocket for the journey.
R4 Why does the thread run all the way back to your door?
F1 I haven’t quite finished saying goodbye.`,
      'What should they do with the thread?',
      [
        beat(
          'Make a long telephone',
          1,
          95,
          `R2 Speak into this paper cup.
F7 Can you hear me?
N0 The thread hummed with the voices of everyone on the river.`,
          'Whose voice should travel first?',
          [
            finale(
              'Pass the cup along',
              'The River Post',
              2,
              107,
              `F2 One message each, please!
R4 A recipe, a riddle, a marriage proposal…
N0 By journey’s end Rabbit knew every family on both banks.`,
            ),
            finale(
              'Keep one end quiet',
              'Room for the River',
              1,
              83,
              `N0 For a long while neither friend spoke.
F4 I can hear the water at your end.
R1 Then we’re still sitting by the same river.`,
            ),
          ],
        ),
        beat(
          'Snip it together',
          0,
          110,
          `N0 Two loose ends curled up in their paws.
R5 I don’t feel ready.
F2 Tie a knot for every place you want to show me.`,
          'Where will the first knot go?',
          [
            finale(
              'At the city gate',
              'A Way In',
              2,
              117,
              `R3 A knot for the acrobats! Two for the noodle stalls!
N0 A year later Fox arrived at the gate.
F4 Which way to your house? I seem to have eaten the map.`,
            ),
            finale(
              'At the old pine',
              'A Way Back',
              3,
              101,
              `F1 One knot for the spot where we first met.
N0 When Rabbit came home the pine was wrapped in little red bows.
R7 You counted the days. So did I.`,
            ),
          ],
        ),
      ],
    ),
  },
]

export function route(bill, path = '') {
  const beats = [bill.root]
  for (const step of path) {
    const next = beats.at(-1).choices[step]
    if (!next || !'01'.includes(step)) throw Error('Invalid audience choice.')
    beats.push(next)
  }
  const last = beats.at(-1)
  return {
    beats,
    last,
    play: {
      title: bill.root.label + (last.ending ? ' · ' + last.ending : ''),
      lines: beats.flatMap((b) => structuredClone(b.lines)),
    },
  }
}
