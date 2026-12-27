// An act separates its dialogue from the two decisions that follow it.
// Scores use F, R, N, C, D, O and K for the seven speaking roles.
export function guestPlays(beat, finale) {
  function bill(id, genre, guest, prop, opening, first, second) {
    const cueSet = (part, branches = []) => {
      const [name, scene, lines, question] = part
      const segment = question
        ? beat(name, scene, [98, 82, 104, 94, 109, 96, 83, 101][scene], lines, question, branches)
        : finale(name, part[4], scene, 101, lines)
      for (const line of segment.lines) {
        line.guest = guest
        line.prop = prop
        if (line.who === guest + 2) line.pose = { gy: -18, gHead: -4, rEar: -6 }
      }
      return segment
    }
    const branches = [first, second].map(([act, a, b]) => cueSet(act, [cueSet(a), cueSet(b)]))
    return { id, genre, root: cueSet(opening, branches) }
  }
  return [
    bill(
      'fifth',
      'A bamboo concerto',
      1,
      2,
      [
        'The Fifth Wind',
        4,
        `N0 Four winds met in a hollow bamboo stalk.
C1 I promised the village a concert. I can hear five notes.
F4 East, west, north, south. Who’s playing the fifth?
R7 Hold the fan still. There it is again.`,
        'Where is that high note coming from?',
      ],
      [
        [
          'Climb the bamboo',
          4,
          `C3 I see a split in the highest stalk!
F2 A small spider is stringing it like a lute.
R4 She’s waiting for someone to pluck it.`,
          'Who should play the opening note?',
        ],
        [
          'Ask the rain',
          4,
          `F6 Let a single drop fall.
N0 The web rang out. A hundred reeds bent to hear it.
C1 An excellent soloist. Terrible at arriving on time.`,
          null,
          'A Drop of Applause',
        ],
        [
          'Brush it with a feather',
          5,
          `C2 One feather, as soft as I can.
N0 The spider bowed and played a duet with the bird.
R3 We’ve found a sixth wind! It’s the audience whistling.`,
          null,
          'Six Winds at Sunset',
        ],
      ],
      [
        [
          'Follow the sound downstream',
          6,
          `R4 A reed is bobbing under the bridge.
C6 It’s a little flute, and it’s full of water.
F5 The tide wants its instrument back.`,
          'What does a river want to hear?',
        ],
        [
          'Play a lullaby',
          1,
          `C7 Close your eyes, old river.
N0 The rapids lay down. Even the mill wheel rested.
F1 Come morning we woke to the smell of fresh flour.`,
          null,
          'The Mill Sleeps',
        ],
        [
          'Call the ferry',
          5,
          `R2 Three short notes. One long.
N0 Every boat in the valley came round the bend.
C3 And that’s how our concert went on tour.`,
          null,
          'The Floating Orchestra',
        ],
      ],
    ),
    bill(
      'antlers',
      'A travelling garden',
      2,
      3,
      [
        'The Orchard That Walked',
        7,
        `D5 Please don’t shake my hand. I’m in bloom.
F4 A whole plum tree, growing on your antlers!
R6 The gardener is looking for you.
D7 He’s brought a ladder.`,
        'Where should Deer take the orchard?',
      ],
      [
        [
          'Visit the market',
          2,
          `D1 I can offer you shade, if you’ll hide the ladder.
R2 The fruit sellers are lining up!
F4 What is a fair price for an afternoon in the shade?`,
          'Choose a form of payment.',
        ],
        [
          'Collect a story',
          4,
          `F7 Tell us one tale for every leaf.
N0 At dusk the orchard had heard a thousand endings.
D3 Every blossom opened into a different book.`,
          null,
          'The Library in Bloom',
        ],
        [
          'Collect a seed',
          0,
          `R2 One seed per visitor.
N0 Deer scattered them along the hottest road out of town.
D1 Next summer my shade will be waiting for you.`,
          null,
          'A Mile of Shade',
        ],
      ],
      [
        [
          'Walk through the snow',
          3,
          `R5 The branches are heavy with frost.
D4 I hear snoring above my left ear.
F7 A family of dormice is asleep in your tree.`,
          'How can the passengers stay warm?',
        ],
        [
          'Take the long sunny road',
          5,
          `D6 I’ll keep the sun on my left.
N0 The mice woke up by a warm river and asked for tickets home.
F2 The return trip leaves with the first star.`,
          null,
          'The Antler Express',
        ],
        [
          'Borrow a scarf',
          7,
          `R2 Tie this around the bottom branch.
N0 The gardener leaned his ladder gently against the tree.
D1 He only wanted to tuck them in.`,
          null,
          'A Ladder for Goodnight',
        ],
      ],
    ),
    bill(
      'mail',
      'Moonlit detective story',
      3,
      1,
      [
        'The Night Post',
        5,
        `O1 Last delivery. One envelope addressed to Nobody.
F4 No stamp?
R6 Just a little hole in the shape of a star.
O7 We have until sunrise.`,
        'How will you find the address?',
      ],
      [
        [
          'Hold it up to the lamp',
          2,
          `F2 The star makes a mark on the wall.
O4 It’s pointing to the empty chair in the square.
R7 Nobody ever sits there.`,
          'Who gets the chair?',
        ],
        [
          'Sit very still',
          1,
          `O1 I’ll take the first watch.
N0 The letter unfolded into a pair of little paper wings.
R3 Look! Nobody was a moth all along.`,
          null,
          'The Paper Wings',
        ],
        [
          'Leave the letter there',
          4,
          `R1 Let’s give Nobody a little privacy.
N0 By morning a reply was waiting on the seat.
O2 It says, “Thanks to Everybody.”`,
          null,
          'Return to Sender',
        ],
      ],
      [
        [
          'Ask at the old observatory',
          7,
          `O6 There’s a star missing from the ceiling.
F4 Is that a piece of the night sky in my pocket?
R5 Hurry. There’s a line of gold on the horizon!`,
          'What will repair the sky?',
        ],
        [
          'Patch it with the envelope',
          1,
          `O3 I can just reach.
N0 Through the tiny hole shone the first morning star.
F1 The best kind of letter lets the light in.`,
          null,
          'A Stamp of Light',
        ],
        [
          'Post it to the sun',
          5,
          `F2 Tie it to that last ray.
N0 The sun sent back a receipt in brilliant orange.
O5 I suppose I’ll need sunglasses for this shift.`,
          null,
          'The Day Shift',
        ],
      ],
    ),
    bill(
      'regatta',
      'A race against a reflection',
      4,
      4,
      [
        'The Upside-Down Regatta',
        6,
        `K3 I win every race except this one.
F4 Your opponent swims exactly as fast as you do.
R6 And just underneath you.
K5 That fish is wearing my face!`,
        'How do you outrun a reflection?',
      ],
      [
        [
          'Race in the dark',
          1,
          `F7 I’ve covered the moon with my fan.
K2 Wonderful! The other fish has gone home.
R4 How will we know when you cross the line?`,
          'Choose the finishing signal.',
        ],
        [
          'Beat the drum',
          2,
          `R3 One beat for the winner!
N0 From under the bridge came an answering beat.
K1 A tie again. This time I raced an echo.`,
          null,
          'The Sound of Silver',
        ],
        [
          'Scatter petals',
          6,
          `F2 A ribbon of lotus petals across the lake.
N0 The petals parted. Two little red fins came out holding hands.
K1 My sister! Where have you been hiding?`,
          null,
          'The Twin Fins',
        ],
      ],
      [
        [
          'Change the rules',
          4,
          `R2 New event. The slowest swimmer wins.
K4 How slow?
F7 Slow enough to watch a seed become a tree.`,
          'What should Koi do while waiting?',
        ],
        [
          'Teach Fox to float',
          6,
          `F5 My tail is a terrible rudder.
K6 Relax. Let the river carry you.
N0 Fox won by falling asleep before the starting line.`,
          null,
          'The Sleeping Champion',
        ],
        [
          'Count the rings in the water',
          5,
          `K4 One, two, three… every drop makes another circle.
R2 We’ll need more numbers!
N0 The judges gave up and awarded the race to the rain.`,
          null,
          'First Place for Rain',
        ],
      ],
    ),
  ]
}
