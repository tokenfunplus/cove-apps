// The order of the finds and the story IDs are part of the saved journey.
;(() => {
  const finds = [
    ['Lupine sprig', 'Pressed flat, the blue flowers still look ready to climb.'],
    ['Brass bell', 'A very small bell with an unnecessarily large opinion of itself.'],
    ['Spotted feather', 'Five white freckles on one side of the quill. Six on the other.'],
    ['Pine cone', 'The scales open by the fire and close up on a wet morning.'],
    ['Amber drop', 'There’s a fleck of something green inside. It has all the time in the world.'],
    ['Acorn cap', 'Just big enough to bail out a very small boat.'],
    ['Scallop shell', 'The ridges fit your thumb like a fan of little stairs.'],
    ['Blue sea glass', 'It turns a square inch of any sky into summer.'],
    ['Knotted rope', 'Salt has set the knot so hard it could hold the tide in.'],
    ['Pear', 'The little pear has a lump on its left shoulder. You’d know it in a crowd.'],
    ['Honeycomb', 'A scrap of wax with one drop of gold left in a corner.'],
    ['Copper key', 'Polished bright where someone’s thumb used to rest.'],
    ['Cattail', 'The brown velvet feels warm even on a cold day.'],
    ['Paper boat', 'A fold running the length of the keel keeps half a sentence secret.'],
    ['Frog whistle', 'A little clay frog. Blow across its back and wait for an answer.'],
    ['Striped stone', 'One thin white stripe goes all the way around to meet itself.'],
    ['Sun tile', 'A small square of fired clay. The sun has a crooked smile.'],
    ['Lizard charm', 'The tiny feet have enough toes to keep you busy counting.'],
    ['Snow crystal', 'A six-pointed flake cut from mica. It won’t melt in a warm pocket.'],
    ['Red mitten', 'A thumb-sized mitten with a row of uneven stitches at the wrist.'],
    ['Compass', 'The needle gives a little shiver before it makes up its mind.'],
    ['Lavender bunch', 'Even the string around the stems has picked up the scent.'],
    ['Crescent pin', 'A silver sliver of moon with a proper little nose.'],
    ['Tiny teapot', 'A blue pot that makes exactly a thimbleful. The lid rattles on a steep hill.'],
    ['Paper lantern', 'Each pleat hides a thin line of gold. A red tassel ticks against your coat.'],
    [
      'Bamboo dragonfly',
      'Spin the stem between your palms. For a second or two you have a pet that can fly.',
    ],
    ['Plum fan', 'One blossom opens with every fold. The last one is still a bud.'],
    ['Glass float', 'A bubble caught in blue-green glass, snug in a net of its own.'],
    ['Wooden gull', 'The carver left a knot just where the eye should be. It gives you a knowing look.'],
    ['Crab buckle', 'A little copper crab. You have to tickle its belly to make it let go.'],
    [
      'Tea bowl',
      'A single cherry petal lies in the glaze. Even your last sip tastes of spring.',
    ],
    [
      'Blossom hairpin',
      'A carved cherry blossom with a bud on a wire. The bud nods yes to everything.',
    ],
    [
      'Bird chime',
      'A porcelain swallow with a green paper tail. The smallest breeze sets it singing.',
    ],
    [
      'Mooncap lamp',
      'A blue cap in a wire cradle. Close your hand around it and the spaces between your fingers light up.',
    ],
    [
      'Snail brooch',
      'A polished spiral of brass. The snail’s two raised horns hold the corners of your scarf.',
    ],
    [
      'Spore print',
      'Fine spokes of silver dust on black paper. One small footprint leads into the middle.',
    ],
    [
      'Model balloon',
      'The basket is woven from one long blade of grass. The pilot has six legs.',
    ],
    [
      'Sunflower rosette',
      'A ribbon sunflower with a velvet middle. It comes first in its class for looking pleased.',
    ],
    [
      'Silk windsock',
      'Stripes of orange and cream. The wind goes in at the wide end and comes out in a hurry.',
    ],
    [
      'Star chart',
      'Pinpricks in a fold of navy paper. Hold it up to the light to see the sky over the ridge.',
    ],
    [
      'Blue geode',
      'The outside is ordinary gray stone. The inside is a ballroom with a hundred blue chandeliers.',
    ],
    [
      'Pocket telescope',
      'Three sliding brass tubes. The little lens cap doubles as a mirror for checking your nose.',
    ],
  ]

  const tales = []
  const choice = (label, result, item) => ({ label, result, item })
  function tale(region, id, title, text, first, second, who, requires) {
    const story = { id, region, title, text, choices: [first, second] }
    if (who) story.who = who
    if (requires) story.requires = requires
    tales.push(story)
  }

  // Lupine meadows
  tale(
    0,
    'sneeze',
    'The sneeze in the grass',
    'The fox sneezes into a clump of lupines. Something inside sneezes back. The fox looks at you as if you might have an explanation.',
    choice(
      'Part the flowers',
      'A field mouse is dusting its whiskers with a spotted feather. It drops the feather and vanishes down a tunnel scarcely wider than a thumb.',
      2,
    ),
    choice(
      'Sneeze too',
      'A third, very small sneeze comes from a different clump. You leave the family in peace. A sprig of blue sticks out of the fox’s collar of fur.',
      0,
    ),
  )

  tale(
    0,
    'socks',
    'The sock tree',
    'A thorn tree wears a dozen odd socks. A hand-painted sign invites passersby to check for a match. One sock looks remarkably like yours.',
    choice(
      'Check the heel',
      'Same hole, different foot. In the toe you find a little brass bell and a note asking you to ring it if you know who knitted the socks.',
      1,
    ),
    choice(
      'Add your spare',
      'It’s a perfect pair with the one on the highest branch. A woman on a ladder hands you a blue flower for reuniting them.',
      0,
    ),
  )

  tale(
    0,
    'stile',
    'The narrow stile',
    'A lamb stands squarely on the only step over a fence. There’s a gap right beside it, exactly the right size for a lamb.',
    choice(
      'Try the gap yourself',
      'Your pack sticks halfway. The lamb takes an interest in a buckle and steps down to help. You come out wearing a feather behind one ear.',
      2,
    ),
    choice(
      'Offer a trade',
      'The lamb likes your company so much it follows you to the gate. Its shepherd lets you pick a bell from the spares on her belt.',
      1,
    ),
  )

  tale(
    0,
    'race',
    'A very slow race',
    'Two snails approach a finish line drawn in flour. The grandstand consists of six children, a grandmother and a jar of pickles.',
    choice(
      'Cheer for the smaller one',
      'The children wave blue flower flags. The small snail makes a spectacular turn toward the pickles. Its flag is yours to keep.',
      0,
    ),
    choice(
      'Volunteer as timekeeper',
      'One child lends you the official bell. By the time anyone crosses the line, the sun has moved a handspan. They appoint you for life.',
      1,
    ),
  )

  tale(
    0,
    'weather',
    'A cloud on a string',
    'White wool floats above the field, caught on a kite line. The boy holding the spool can’t see what’s tugging at the other end.',
    choice(
      'Walk the line',
      'A jackdaw is weaving the wool into a nest. You untie the line and find a shed feather turning slowly on the thread.',
      2,
    ),
    choice(
      'Send up a message',
      'You thread a blue flower onto the string. A gust slides it all the way up. The boy tries again with two and gives you the third.',
      0,
    ),
  )

  tale(
    0,
    'chorus',
    'The missing note',
    'Cows are grazing their way across the slope. Every few steps their bells play almost the same little tune, with a gap in the middle.',
    choice(
      'Whistle into the gap',
      'A calf lifts its head a beat late, every time. A dairy hand gives you an old bell so you can practice together.',
      1,
    ),
    choice(
      'Look for a quiet cow',
      'One cow has padded her bell with a mouthful of grass. A speckled feather slips out when she shakes her head.',
      2,
    ),
  )

  tale(
    0,
    'shadows',
    'A portrait booth',
    'An artist traces shadows on brown paper. The fox sits beautifully still until she gets to the ears, then turns both toward a beetle.',
    choice(
      'Keep both sets of ears',
      'She draws a four-eared fox and signs the corner with a flower dipped in blue ink. You keep the little brush.',
      0,
    ),
    choice(
      'Distract the beetle',
      'You coax it onto a spotted feather and carry it to the shade. The artist adds you to the picture, bent nearly double.',
      2,
    ),
  )

  tale(
    0,
    'pancake',
    'A patch of sunlight',
    'A cook is making pancakes on an iron plate over a tiny stove. He offers you the next one if you can make the fox stop staring.',
    choice(
      'Share the shade',
      'You sit in front of the fox. Its nose pokes out from under your arm. The cook serves your pancake with a blue sprig tucked into the napkin.',
      0,
    ),
    choice(
      'Turn the plate around',
      'The fox walks all the way around the stove. The cook gives you a pancake anyway, and a counter bell for the next hungry customer.',
      1,
    ),
  )

  tale(
    0,
    'wind',
    'The grass runs east',
    'A long dark ripple runs through the meadow. The fox chases it to the crest, where another ripple is already on its way.',
    choice(
      'Race down the slope',
      'For three good strides the wind is exactly as fast as you are. A loose feather hangs motionless beside your cheek.',
      2,
    ),
    choice(
      'Lie flat',
      'The grass closes overhead. The wind sounds like a river up there. Under your elbow, an old bell has filled up with seeds.',
      1,
    ),
  )

  tale(
    0,
    'window',
    'The window in the field',
    'A blue window frame stands by itself on two posts. Someone has left the latch open and a visitor book on the sill.',
    choice(
      'Look through',
      'The frame fits a far hill exactly. The fox steps into the lower left corner. You mark your page with a blue bloom from the sill.',
      0,
    ),
    choice(
      'Look back through',
      'On this side the sill has a doorbell. You ring it. Far away, a tiny figure waves and points to a box of spare bells.',
      1,
    ),
  )

  // Pine wood
  tale(
    1,
    'breathing',
    'The breathing log',
    'The moss on a fallen pine rises and falls. The fox backs away with the careful steps of someone leaving a library.',
    choice(
      'Sit a little way off',
      'A hedgehog unrolls under the moss, yawns and starts its rounds. Its pillow was an acorn cap lined with moss.',
      5,
    ),
    choice(
      'Watch from uphill',
      'It’s the breath of a sleeping badger. A cone rolls down the bank. You catch it just before it bumps a sleeping nose.',
      3,
    ),
  )

  tale(
    1,
    'postoffice',
    'Letters to a tree',
    'A hollow trunk holds a stack of letters addressed to the Great Pine. One envelope, in careful green pencil, asks whether it has a birthday.',
    choice(
      'Count the branch rings',
      'You get as far as forty before the branches hide one another. A bead of resin shines on the very first fork.',
      4,
    ),
    choice(
      'Leave a birthday cake',
      'You decorate a little cake of packed earth with white pebbles. The fox licks the acorn cup clean before you can fill it with rain.',
      5,
    ),
  )

  tale(
    1,
    'boots',
    'Boots in a row',
    'Five pairs of empty boots stand outside a tent. From inside comes a sixth voice insisting that somebody has taken his left foot.',
    choice(
      'Check under the tent',
      'A sixth pair is tucked under the flysheet. A squirrel has packed the left boot with cones. You take the smallest as a handling fee.',
      3,
    ),
    choice(
      'Call out the sizes',
      '‘Nine!’ cries the voice. ‘Wait, I’m wearing them.’ The campers invite you in for tea and let you keep your acorn cup.',
      5,
    ),
  )

  tale(
    1,
    'snow',
    'Green snow',
    'A flurry of pine needles falls from a clear sky. Somewhere above, someone is vigorously shaking a branch.',
    choice(
      'Look up',
      'A squirrel is trying to pull a cone through a hole in a tree. The hole wins. You catch the cone on its way down.',
      3,
    ),
    choice(
      'Open your hat',
      'You collect quite a tidy sample of the forest. In the middle of the heap is a hard drop of amber with a needle through it.',
      4,
    ),
  )

  tale(
    1,
    'chimes',
    'The forest door',
    'A red door is set into a fence a single plank wide. Its handle has been rubbed smooth by many hands.',
    choice(
      'Knock twice',
      'Two knocks answer, then three. A woodpecker leans around the trunk behind the door. A cone lies on the welcome mat.',
      3,
    ),
    choice(
      'Go around',
      'A sign on the back says ‘Thank you for using the side entrance.’ Someone has glued little drops of golden resin around it. One has fallen.',
      4,
    ),
  )

  tale(
    1,
    'puddle',
    'Puddle ferry',
    'A beetle paces the edge of a puddle. There’s an excellent bridge a few inches away, but the beetle seems set on this particular crossing.',
    choice(
      'Launch an acorn cup',
      'The beetle clambers on. A puff of breath gets it across, and a gust from the other bank returns your ferry.',
      5,
    ),
    choice(
      'Lay down a cone',
      'The beetle walks faithfully up and over every scale. It takes longer than going around. You shake the water off the bridge.',
      3,
    ),
  )

  tale(
    1,
    'pineprints',
    'The thumbprint',
    'An old forester is printing tree bark onto cloth. She needs one more square for a quilt. ‘I have plenty of pines,’ she says.',
    choice(
      'Offer the fox’s paw',
      'A muddy print fills the last square. The fox gets a towel. You get a golden drop polished smooth by the forester’s thumb.',
      4,
    ),
    choice(
      'Try the end of a cone',
      'The first print looks like a rose. She asks for a whole border of them and sends you away with the original printing block.',
      3,
    ),
  )

  tale(
    1,
    'mirror',
    'Two foxes',
    'The fox has found a round mirror propped against a stump. Its reflection has a leaf on its head. So does the fox.',
    choice(
      'Take off the leaf',
      'There’s an acorn cap under the leaf. You take that off too. Both foxes look faintly disappointed.',
      5,
    ),
    choice(
      'Join the portrait',
      'For a moment there are four of you. A yellow bead in the reflected moss catches your eye. You find it just behind your heel.',
      4,
    ),
  )

  tale(
    1,
    'mending',
    'Emergency repairs',
    'A thin branch has snagged your cuff. While you work it loose, a woman with a basket of mending offers to show you a trick.',
    choice(
      'Borrow her needle',
      'You sew a tiny pine tree over the tear, using an acorn cap as a thimble. The tree leans a little to the left.',
      5,
    ),
    choice(
      'Ask about the basket',
      'She mends woodpecker holes in wooden houses. She has a pocketful of hardened sap samples and lets you choose a color.',
      4,
    ),
  )

  tale(
    1,
    'swing',
    'The long way down',
    'A swing hangs between two pines. Its ropes disappear into the canopy. The seat is still moving.',
    choice(
      'Take a turn',
      'On the third swing your boots brush a branch high above the path. A cone falls neatly into your lap.',
      3,
    ),
    choice(
      'Wait for the owner',
      'A tiny girl and a very tall grandfather come back with a picnic. The girl pours you a drink in her best acorn china.',
      5,
    ),
  )

  // Turquoise coast
  tale(
    2,
    'dinner',
    'The lunch bell',
    'A gull keeps pulling a cord on a beach hut. Each tug rings a bell inside. Each ring brings one more gull.',
    choice(
      'Peer into the hut',
      'A sleepy cook slides open the hatch and starts handing out fish. Your portion comes on a pink shell.',
      6,
    ),
    choice(
      'Offer a second cord',
      'One gull tries very hard to ring a bell with your loose shoelace. A deckhand shows you a knot even a gull can’t untie.',
      8,
    ),
  )

  tale(
    2,
    'blue',
    'One blue window',
    'All the cottages have one blue window. A glazier on a ladder says the custom started with a mistake.',
    choice(
      'Ask about the mistake',
      '‘I ordered a sea of glass. They sent me glass the color of the sea.’ She slips a smooth blue offcut into your hand.',
      7,
    ),
    choice(
      'Hold the ladder',
      'She ties the ladder off with an elegant loop and shows you how it slips free with one pull. You keep the practice length.',
      8,
    ),
  )

  tale(
    2,
    'hole',
    'A hole in the sea',
    'The tide is out. Under a ledge a deep pool glows blue. A crab waves one claw from the lip as if directing traffic.',
    choice(
      'Wait for a signal',
      'A procession of shrimp passes in single file. The crab lowers its claw, giving you access to a perfect scallop shell.',
      6,
    ),
    choice(
      'Look under the ledge',
      'The light comes through a submerged bottle. A loose blue chip, smooth from years of tides, lies by its neck.',
      7,
    ),
  )

  tale(
    2,
    'whale',
    'Whale watching',
    'Three people are staring at a dark shape offshore. A fourth is selling little paper tickets with ‘Guaranteed whale’ in fine print.',
    choice(
      'Watch the shape',
      'The rock remains a rock. Behind it a spout rises as high as the lighthouse. You pick up a shell to hold your ticket down.',
      6,
    ),
    choice(
      'Read the ticket',
      'Unfolded, the ticket becomes a very handsome paper whale. The ticket seller lends you a bit of line to fly it on.',
      8,
    ),
  )

  tale(
    2,
    'sandcastle',
    'The last turret',
    'A sandcastle is down to its last turret. The young architect calmly digs a canal as the next wave comes in.',
    choice(
      'Help with the canal',
      'Water runs right through the gate and turns a wheel made of shells. The architect gives you one blade from last year’s wheel.',
      6,
    ),
    choice(
      'Evacuate the turret',
      'You scoop up the blue glass windows just in time. The architect puts one in your palm and begins planning a submarine.',
      7,
    ),
  )

  tale(
    2,
    'line',
    'Clothesline at sea',
    'A string of white shirts appears to be sailing out to sea. From the cliff you can just make out a pair of boots underneath.',
    choice(
      'Hail the boots',
      '‘Laundry day!’ calls the skipper. He drops a coil of frayed rigging at the pier for you to turn into a clothesline of your own.',
      8,
    ),
    choice(
      'Follow the shirts',
      'Their reflections skim across the shallows like little rays. One gets caught on a blue shard until you lift it out of the water.',
      7,
    ),
  )

  tale(
    2,
    'barber',
    'Harbor barber',
    'A barber has set his chair at the end of the jetty. His sign says the wind takes care of the styling. The fox climbs in.',
    choice(
      'Ask for a comb',
      'He combs out a tuft of salt and a thin curl of rope. He ties the rope into a bow. The fox admires the effect in the water.',
      8,
    ),
    choice(
      'Order the full treatment',
      'A warm towel, a dab of fresh water behind each ear and a scallop shell full of drinking water. The fox tips him with a lick.',
      6,
    ),
  )

  tale(
    2,
    'moonpool',
    'Daytime moon',
    'A pale moon floats at the bottom of a rock pool. You look up. The sky is empty.',
    choice(
      'Touch the moon',
      'It’s the inside of a shell. The moment you lift it, a little fish takes refuge in the bright circle of sand it left behind.',
      6,
    ),
    choice(
      'Watch it rise',
      'The incoming tide lifts a jellyfish across the moon. You watch through a smooth blue lens you find on the bank.',
      7,
    ),
  )

  tale(
    2,
    'docks',
    'The floating shop',
    'A shop on a raft sells just two things. One shelf says ‘Things washed up.’ The other says ‘Things washed out.’',
    choice(
      'Browse the first shelf',
      'Half a spoon, a very clean shoe and a handful of blue glass. The shopkeeper accepts a good story for one piece.',
      7,
    ),
    choice(
      'Browse the second shelf',
      'It’s empty apart from a coil of rope. ‘The last customer forgot to tie up,’ says the shopkeeper, cutting you a length.',
      8,
    ),
  )

  tale(
    2,
    'echo',
    'The listening wall',
    'The harbor wall curves so neatly that a whisper at one end arrives quite clearly at the other. You hear someone say, ‘Is it ready?’',
    choice(
      'Whisper yes',
      'The far end erupts in applause. A birthday picnic rounds the bend. The guest of honor gives you a shell from the cake stand.',
      6,
    ),
    choice(
      'Send a fox sound',
      'The fox obliges with a squeak. Back comes a bark, a yelp and a laugh. A dog trots over trailing a knotted toy.',
      8,
    ),
  )

  // Amber orchards
  tale(
    3,
    'invitation',
    'Table for two',
    'A cloth is spread between the trees. Two places are set, one high and one low. A note says ‘For whoever is passing.’',
    choice(
      'Take the high seat',
      'There’s a ripe pear under the napkin. A second note on the stem says ‘This one’s from the tree you’re leaning on.’',
      9,
    ),
    choice(
      'Try the low one',
      'From here you can see a drawer under the table. Inside is a piece of honeycomb on wax paper. The fox takes the high seat.',
      10,
    ),
  )

  tale(
    3,
    'auction',
    'The crooked pear',
    'Only one pear is left at the fruit auction. The auctioneer turns it round and round. At a certain angle it looks just like him.',
    choice(
      'Bid a compliment',
      '‘An excellent nose.’ He accepts at once. As he wraps the pear, you notice he’s drawn a little mustache on the bag.',
      9,
    ),
    choice(
      'Offer a portrait',
      'He holds the pear beside his cheek for a sketch. When you finish, he gives you a key to the gallery, a shed just up the lane.',
      11,
    ),
  )

  tale(
    3,
    'bee',
    'A bee on the timetable',
    'A bee has settled right over the next departure on an old bus timetable. An elderly couple waits on a bench, holding hands.',
    choice(
      'Read the fine print',
      'The bus last ran thirty years ago. This is where they met. They share a little square of comb from their anniversary picnic.',
      10,
    ),
    choice(
      'Ask where they’re going',
      '‘Same place as always.’ The man gestures across the lane at a pear tree, gets up and brings back three pears.',
      9,
    ),
  )

  tale(
    3,
    'locked',
    'The lock collection',
    'A wooden gate is covered in padlocks. A woman with a ring of keys is trying them in order, from the smallest to the largest.',
    choice(
      'Start at the other end',
      'You meet in the middle. The gate swings open at a touch. She hands you the one copper key that fits nothing here.',
      11,
    ),
    choice(
      'Look over the gate',
      'A little boy on the other side is doing exactly the same thing. He passes you a square of comb through the widest gap.',
      10,
    ),
  )

  tale(
    3,
    'basket',
    'A runaway basket',
    'A round basket rolls out of the orchard. With every turn it drops a pear. The fox is nearly beside itself trying to choose one.',
    choice(
      'Run after the basket',
      'You catch it at a bend. Only a key remains, tagged ‘In case of emergencies, open the biscuit tin.’',
      11,
    ),
    choice(
      'Collect the pears',
      'You carry the fruit back in the front of your coat. The picker marks a smile on the smallest pear and gives it back to you.',
      9,
    ),
  )

  tale(
    3,
    'beeletter',
    'An address in wax',
    'A beekeeper has written a letter entirely in tiny hexagons. Each cell stands for a day since she moved here.',
    choice(
      'Ask about the dark ones',
      '‘Days my sister came to visit.’ Today she’s filled in two by mistake. You share the extra bit of honeycomb.',
      10,
    ),
    choice(
      'Ask about the first day',
      'She slept under a tree because the house was locked. She’s since had so many spare keys made that every visitor gets one.',
      11,
    ),
  )

  tale(
    3,
    'arrows',
    'Where the arrows point',
    'A path of painted arrows spirals inward around a single tree. The final arrow points straight up.',
    choice(
      'Look up',
      'A girl in a treehouse lowers a pear on a string. ‘You’re my first customer,’ she says. ‘The others cut across.’',
      9,
    ),
    choice(
      'Look straight down',
      'An arrow on the sole of your boot points to a little tin box in the roots. Its copper key sticks out like a flag.',
      11,
    ),
  )

  tale(
    3,
    'bake',
    'The empty pie',
    'A pie cools on a windowsill. Its crust has risen in the exact shape of a sleeping cat. From inside comes a faint purr.',
    choice(
      'Knock on the window',
      'The baker lifts a real cat from behind the pie and opens the window. The whole lane smells of hot honey. You get a piece of the comb.',
      10,
    ),
    choice(
      'Wait for it to cool',
      'The crust settles, one ear at a time. When the baker comes out to fetch it, he brings you a pear still warm from the oven.',
      9,
    ),
  )

  tale(
    3,
    'jar',
    'Light in a jar',
    'Jars hang in the branches, each holding a little golden light. There are no wires and no candles. The fox sniffs the air.',
    choice(
      'Lift a jar down',
      'It’s the last light through a spoonful of honey. In the jar is a piece of comb just the size of a postage stamp.',
      10,
    ),
    choice(
      'Follow the reflections',
      'One bright patch on the ground stays put when a branch moves. You dig a copper key out of a bed of yellow leaves.',
      11,
    ),
  )

  tale(
    3,
    'stamp',
    'The orchard passport',
    'A man in an apron is stamping the backs of people’s hands with a pear cut in half. The fox puts a paw on his table.',
    choice(
      'Get matching stamps',
      'He cuts a miniature stamp for the smaller paw. You walk on with matching purple prints and the untouched half of the pear.',
      9,
    ),
    choice(
      'Ask what it’s for',
      '‘Entry to the next orchard.’ He points to an open field. ‘We plant in spring.’ He gives you a spare key to the future gate.',
      11,
    ),
  )

  // Reed marsh
  tale(
    4,
    'map',
    'The folded map',
    'A map of the marsh is pinned to a post. The last corner flaps loose, folding a river neatly across a road.',
    choice(
      'Follow the fold',
      'A little stream really does cross the road here. A paper boat made of yesterday’s map runs gently aground at your feet.',
      13,
    ),
    choice(
      'Pin the corner down',
      'You use the broken end of a reed. Now the map shows a whole island you’d missed. You tuck the velvet tip behind your ear.',
      12,
    ),
  )

  tale(
    4,
    'rehearsal',
    'Rehearsal in the reeds',
    'Every time one frog starts up, all the others fall silent. There’s a long pause, then the whole business starts again.',
    choice(
      'Count them in',
      'On three, a dozen frogs join in. A boy stands up in the reeds and hands over the clay whistle he was conducting with.',
      14,
    ),
    choice(
      'Sit in the audience',
      'An old heron steps up beside you. For the entire performance the only thing it moves is one eyelid. You keep a reed from your seat.',
      12,
    ),
  )

  tale(
    4,
    'hats',
    'Two hats in the mist',
    'Two straw hats drift side by side over the water. One is humming. The other keeps telling it to be quiet.',
    choice(
      'Hum along',
      'A pair of duck watchers emerge in a flat boat. The quiet one admits he likes your humming better and offers you a clay whistle.',
      14,
    ),
    choice(
      'Wave from the bank',
      'One hat tilts in greeting. A tiny folded boat comes skimming across with a message inside. ‘Lovely weather for hiding.’',
      13,
    ),
  )

  tale(
    4,
    'coat',
    'The fuzzy seam',
    'There’s a line of white fluff all along your sleeve. A finch keeps flying up to pluck it off, one tuft at a time.',
    choice(
      'Stay still',
      'The finch takes six trips. On the seventh it leads you to the source, a cattail splitting down the middle like a winter coat.',
      12,
    ),
    choice(
      'Help gather more',
      'You find a little boat stranded in the rushes. Its paper hull makes a good tray for the loose fluff. The finch empties it twice.',
      13,
    ),
  )

  tale(
    4,
    'crossing',
    'A toll of one joke',
    'A ferryman asks for a joke to cross the channel. He adds that the crossing is only twenty feet, so it ought to be a short one.',
    choice(
      'Tell a long one',
      'He rows a little past the landing, turns around and rows back. By the punch line he’s folded your ticket into a boat.',
      13,
    ),
    choice(
      'Let the fox try',
      'The fox makes a remarkably good frog noise. The ferryman tries to copy it, fails, and finally gives you his emergency frog whistle.',
      14,
    ),
  )

  tale(
    4,
    'measuring',
    'How deep is the fog?',
    'A woman in a yellow coat is lowering a ruler into the mist from a footbridge. She writes a number in a small red book.',
    choice(
      'Read over her shoulder',
      '‘Four frogs deep.’ She explains that she counts the voices she can hear and offers you a clay frog to check her arithmetic.',
      14,
    ),
    choice(
      'Take a measurement',
      'You dip a long cattail into the white. When you pull it up, the tip is silver with a hundred beads of water.',
      12,
    ),
  )

  tale(
    4,
    'reunion',
    'The second bridge',
    'A second bridge appears below the first, perfect down to the last nail. A fox with its feet in the air looks up at yours.',
    choice(
      'Drop a reed between them',
      'The lower bridge rocks gently from side to side. Your fox fishes the cattail out with the very tips of its teeth.',
      12,
    ),
    choice(
      'Follow the lower road',
      'You lean over and walk sideways until the two bridges meet. A little paper boat is wedged in the seam.',
      13,
    ),
  )

  tale(
    4,
    'message',
    'An urgent delivery',
    'A small fleet of folded boats has collected against the pier. Each carries the same urgent message in a different hand.',
    choice(
      'Open the smallest one',
      '‘SEND MORE PAPER.’ On the back, in very small letters, someone has added ‘please.’ You fold it back along the creases.',
      13,
    ),
    choice(
      'Look upstream',
      'A class on a field trip is waving empty notebooks. You send up a bundle of broad leaves tied with the stem of a cattail.',
      12,
    ),
  )

  tale(
    4,
    'echoes',
    'The last word',
    'There’s an echo under the boardwalk that only repeats the last word you say. It sounds a little hoarse.',
    choice(
      'Ask if it needs tea',
      '‘Tea,’ says a small voice. A child crawls out with a thermos and a clay whistle. She trades the whistle for a refill.',
      14,
    ),
    choice(
      'Try a whisper',
      'A softer whisper comes back through a hollow reed. You trace the sound to a stand of velvet tips and take a fallen one.',
      12,
    ),
  )

  tale(
    4,
    'fleet',
    'Room for one more',
    'A family of ducks crosses the path. The last duckling is twice as far behind as it ought to be and very busy inspecting a stone.',
    choice(
      'Keep it company',
      'After a careful look at your boot it hurries on. The stone turns out to be a clay frog with a hole in its back.',
      14,
    ),
    choice(
      'Make a tiny escort',
      'You fold a boat from an old envelope and launch it alongside the duckling. They reach the far bend together. Your boat sails back alone.',
      13,
    ),
  )

  // Red sandstone
  tale(
    5,
    'hat',
    'Shade for hire',
    'A man sits under an enormous hat on a pole. His price for a patch of shade is the name of a place he hasn’t heard of.',
    choice(
      'Name your first street',
      'He puts a dot on his map. The fox curls up in the cool sand over your old address. A striped stone weighs down the corner.',
      15,
    ),
    choice(
      'Name the next rock',
      '‘Fox’s Ear,’ he repeats and sketches the outline on a clay square. For the reverse he uses his usual sun stamp.',
      16,
    ),
  )

  tale(
    5,
    'tracks',
    'A very small dragon',
    'Fine tracks cross the sand with a line drawn straight down the middle. At the end of the line a lizard warms its belly.',
    choice(
      'Trace the tracks',
      'At the start you find a brass lizard half buried in the sand. The two sets of feet are almost exactly the same size.',
      17,
    ),
    choice(
      'Wait in the shade',
      'It takes a while for your eyes to adjust. By then you can see a pale stripe crossing the lizard, its pebble and the cliff beyond.',
      15,
    ),
  )

  tale(
    5,
    'bakery',
    'Desert bakery',
    'A row of golden squares cools on a stone wall. You smell cinnamon. A woman comes out of the shop carrying a pair of tongs.',
    choice(
      'Ask for the corner piece',
      '‘Careful with your teeth.’ They’re tiles fresh from the kiln. She picks out a little smiling sun and wraps it like a sandwich.',
      16,
    ),
    choice(
      'Follow your nose',
      'The cinnamon comes from next door. A girl there presses a lizard stamp into every biscuit. She gives you the brass stamp on a string.',
      17,
    ),
  )

  tale(
    5,
    'music',
    'The hollow hill',
    'A low note rolls out of a hole in the cliff. It stops the instant the fox sticks its nose in.',
    choice(
      'Try another opening',
      'You find three more holes and a whole octave between them. A loose banded pebble fits neatly into the highest one.',
      15,
    ),
    choice(
      'Stand perfectly still',
      'A lizard creeps out, blinking. A second lizard, cast in brass, hangs from a thread above its door. You catch it as the thread gives way.',
      17,
    ),
  )

  tale(
    5,
    'tea',
    'The third cup',
    'At a wayside tea stall, the owner always pours a third cup. There are just two chairs and one of them is yours.',
    choice(
      'Wait for the guest',
      'The shadow of a stone arch reaches the third cup. ‘Now it’s cool enough.’ He drinks it and gives you the painted sun coaster.',
      16,
    ),
    choice(
      'Share the bench',
      'The fox rests its chin on your knee. The owner produces a saucer and a tiny brass lizard he insists the fox has won for good manners.',
      17,
    ),
  )

  tale(
    5,
    'stripes',
    'A line across the road',
    'Someone has arranged striped stones in a row so that all the stripes join. There’s a small gap near the middle.',
    choice(
      'Find the missing piece',
      'Around the bend a girl is making a second road. She offers you two stones from her pocket. One fits the gap. The other fits your palm.',
      15,
    ),
    choice(
      'Draw a detour',
      'You trail a finger through the sand. The new route leads past a tiny house with a pile of sun tiles left over from the roof.',
      16,
    ),
  )

  tale(
    5,
    'sunclock',
    'The slow clock',
    'A sundial on a ridge reads ‘Time for lunch’ in every direction except one. The shadow is pointing right at the exception.',
    choice(
      'Read the exception',
      '‘Time for a second lunch.’ Under the dial is a neat stack of clay suns and a basket of dates. You take one of each.',
      16,
    ),
    choice(
      'Check the time by hand',
      'Your thumb’s shadow is just long enough to reach a striped pebble. You carry it along to measure the afternoon.',
      15,
    ),
  )

  tale(
    5,
    'red',
    'The red room',
    'You pass through a narrow slot in the rock. The sunlight bounces from wall to wall until even the white tip of the fox’s tail is red.',
    choice(
      'Hold out your hands',
      'They look like hands made of warm clay. On a ledge someone has left a little sun tile with a hollow for a thumb.',
      16,
    ),
    choice(
      'Walk backward',
      'Green comes flooding back at the entrance. For a few seconds a silver lizard dangling from a thorn looks bright blue.',
      17,
    ),
  )

  tale(
    5,
    'lost',
    'Lost and found',
    'Halfway up a sandstone staircase is a box marked ‘Things the wind forgot.’ It has no lid.',
    choice(
      'Look inside',
      'Stones, mostly. One has a clean white belt around its middle. The fox picks that one up before you can.',
      15,
    ),
    choice(
      'Look downwind',
      'There’s the lid. A little metal lizard is still clinging to it by one loop. You fit the lid back on and rescue the passenger.',
      17,
    ),
  )

  tale(
    5,
    'shade',
    'The shrinking island',
    'The shadow of a tall rock has room for you, the fox and a small green lizard. It’s getting smaller by the minute.',
    choice(
      'Unroll your coat',
      'The lizard walks the new boundary twice. The fox discovers a matching brass lizard under a fold of the coat.',
      17,
    ),
    choice(
      'Move with the shade',
      'You shuffle together in a slow half circle until you come to a little painted sun set loose in the sand.',
      16,
    ),
  )

  // Alpine pass
  tale(
    6,
    'flakes',
    'A snowflake that stayed',
    'A six-pointed flake lands on the fox’s nose. You wait for the little flash of water. The fox goes cross-eyed waiting too.',
    choice(
      'Catch it on your sleeve',
      'The wind has lifted a flake of mica from a workshop up the hill. The fox watches you slip the glittering thing into a pocket.',
      18,
    ),
    choice(
      'Find where it came from',
      'Inside the workshop a toymaker is shaking out a tiny red mitten. Another bright flake comes out. He lets you keep the mitten.',
      19,
    ),
  )

  tale(
    6,
    'wrongway',
    'Southbound snow',
    'Every footprint but yours points downhill. A skier comes up beside you moving just as easily uphill as most people move down.',
    choice(
      'Ask for directions',
      'She points with a ski pole. A little compass is tied to each wrist. ‘One for each direction,’ she jokes, slipping one over your glove.',
      20,
    ),
    choice(
      'Inspect the skis',
      'They’re lined with short fur that grips the snow in one direction. Her daughter has knitted a red mitten from the soft trimmings.',
      19,
    ),
  )

  tale(
    6,
    'windowice',
    'A garden on the glass',
    'The windows of the shelter are covered in fern leaves made of frost. Through a clear circle you see an eye looking out.',
    choice(
      'Breathe a second circle',
      'You watch each other draw faces around the two circles. A small hand pushes a red doll’s mitten under the door for a nose.',
      19,
    ),
    choice(
      'Draw a fern of your own',
      'A girl inside adds a blossom to the tip of each leaf. Later she brings you one of her blossoms, cut from clear mica.',
      18,
    ),
  )

  tale(
    6,
    'tracksnow',
    'The round trip',
    'A line of paw prints leaves the path, circles a boulder and comes back. The fox inspects the first print.',
    choice(
      'Follow the prints',
      'On the far side of the rock a tiny compass needle is still turning. Once in your warm hand it points steadily north.',
      20,
    ),
    choice(
      'Make a second circle',
      'From uphill the two loops look like spectacles. A flake of mica glitters right in the middle of the bridge.',
      18,
    ),
  )

  tale(
    6,
    'knit',
    'Eight little thumbs',
    'At a mountaintop knitting circle, everyone is making red mittens too small for human hands. A dog sleeps by the stove.',
    choice(
      'Wake the dog gently',
      'It stretches, all four paws in blue socks. ‘He’s got his,’ says a knitter. ‘Those are for the puppets.’ She gives you a spare.',
      19,
    ),
    choice(
      'Join the circle',
      'You tie lengths of wool around little mica stars for the window. It starts to snow outside as you finish the last one.',
      18,
    ),
  )

  tale(
    6,
    'sign',
    'North on both sides',
    'A signpost has two arms pointing north. Below, a painter stands on a box, scratching her head with the end of a brush.',
    choice(
      'Check the needle',
      'She lends you a compass. Both arms are wrong. The whole post turns in the wind and she’s been following it around since breakfast.',
      20,
    ),
    choice(
      'Warm the painter’s hands',
      'You trade places while she warms her fingers in her sleeves. She ties a little red mitten to your pack to show which way the wind blows.',
      19,
    ),
  )

  tale(
    6,
    'snowman',
    'A snowman’s luggage',
    'A snowman waits at the bus stop with a battered suitcase. A paper label on the handle reads ‘Somewhere colder.’',
    choice(
      'Look at the timetable',
      'The bus comes in July. The fox noses a little compass out of the snow at the foot of the sign. You search the map for a shorter route.',
      20,
    ),
    choice(
      'Open the case',
      'It’s full of tiny snowflakes cut from mica. A note on top reads ‘In case I can’t come, please take one along.’',
      18,
    ),
  )

  tale(
    6,
    'ropeway',
    'The basket lift',
    'A basket comes down on a wire from a hut across the ravine. There’s a steaming bun inside and a pencil tied to the handle.',
    choice(
      'Draw a thank-you fox',
      'The basket rattles back almost at once. Inside is a mitten knitted for a fox’s ear. You try it on for just a moment.',
      19,
    ),
    choice(
      'Draw the view',
      'A hand waves from the far side. The next load is a compass and a sketch of what the hut keeper sees looking back at you.',
      20,
    ),
  )

  tale(
    6,
    'quiet',
    'A pocket of quiet',
    'The path dips below the snowbank and the wind goes out like a lamp. You can hear the loose thread on your sleeve tapping a button.',
    choice(
      'Listen a little longer',
      'A faint tick comes from a hollow in the wall. The hinged lid of an old compass is moving ever so slightly in the draft.',
      20,
    ),
    choice(
      'Make a little window',
      'You clear a hole the size of a coin. A burst of wind sends a bright mica flake spinning toward you like a little wheel.',
      18,
    ),
  )

  tale(
    6,
    'teeth',
    'Teeth marks',
    'Something has nibbled the end of every wooden trail marker. At the last post, a porcupine is considering the paintwork.',
    choice(
      'Offer a fallen twig',
      'It takes the twig to a snug hole under the post. On the way out it dislodges a tiny red mitten, entirely free of teeth marks.',
      19,
    ),
    choice(
      'Check the route',
      'Only half an arrow is left. The ranger who painted it hands you a compass and starts a new sign far above the usual height.',
      20,
    ),
  )

  // Lavender highlands
  tale(
    7,
    'lavender',
    'What the wind brings',
    'On the rise you smell lavender. Two steps down, there’s bread. Up again, lavender. The fox has a firm opinion about which way to go.',
    choice(
      'Follow the fox',
      'A woman is baking rolls in a clay oven behind a hedge. She pours a thimble of tea from a blue pot and offers you the set.',
      23,
    ),
    choice(
      'Stay on the rise',
      'You bind a handful of loose stems with string. By the time you catch up, the fox has crumbs on both sides of its face.',
      21,
    ),
  )

  tale(
    7,
    'moon',
    'The moon’s fitting',
    'A tailor on a hillside holds a silver pin at arm’s length. He moves it up and down until it fits the pale moon exactly.',
    choice(
      'Try it on',
      'He fastens the crescent at your collar. When you turn to thank him, a second moon appears in his spectacles.',
      22,
    ),
    choice(
      'Ask what he’s sewing',
      'Pillows for people who sleep in daylight. He tucks a handful of lavender into the next one and ties you a bundle for the road.',
      21,
    ),
  )

  tale(
    7,
    'stonewall',
    'The smallest tea room',
    'Behind a loose stone in a wall is a room complete with table, chairs, a stove and a portrait of a very solemn mouse.',
    choice(
      'Set the table',
      'You lay six acorn plates and fill them with seeds. A tiny spare teapot hangs by the door under a sign reading ‘Takeaway.’',
      23,
    ),
    choice(
      'Check the portrait',
      'The mouse is wearing a crescent at its throat. You find the very same pin in the dust beneath the frame.',
      22,
    ),
  )

  tale(
    7,
    'trail',
    'A purple tail',
    'The fox has brushed against so many flowers that the tip of its tail is faintly purple. A cloud of butterflies follows at a polite distance.',
    choice(
      'Brush out the flowers',
      'You tie the loose spikes into a posy. The butterflies follow the posy for a while, then return to the much livelier tail.',
      21,
    ),
    choice(
      'Count the butterflies',
      'At thirteen you realize one of them is a silver moon caught in the fur. You pin it where it can catch the light.',
      22,
    ),
  )

  tale(
    7,
    'market',
    'Market of little things',
    'At the top of the hill a market is opening on a single checked handkerchief. The stall owner invites you to pick one thing with two fingers.',
    choice(
      'Pick something heavy',
      'A little lidded pot is surprisingly heavy. It’s full to the brim with cold tea. You manage the whole transaction without spilling a drop.',
      23,
    ),
    choice(
      'Pick something bright',
      'The tips of a crescent just peek out of a paper sleeve. Inside the sleeve the seller has drawn an entire sky.',
      22,
    ),
  )

  tale(
    7,
    'pillow',
    'The pillow repair shop',
    'A feather floats out of a tent, followed by a sigh. A camper has tried to make a pillow softer by loosening all the seams.',
    choice(
      'Help gather the stuffing',
      'By the time you’ve caught half the feathers the camper is fast asleep on a sack of lavender. There’s a spare bunch by the flap.',
      21,
    ),
    choice(
      'Put the kettle on',
      'The only pot is very small and the only cups are smaller. It takes seven rounds to finish your tea. The camper packs the pot for you.',
      23,
    ),
  )

  tale(
    7,
    'sheep',
    'A sheep out of tune',
    'One sheep in the flock is wearing a bell that sounds like a teaspoon tapping china. As it trots up, you see why.',
    choice(
      'Inspect the bell',
      'It’s a tiny teapot, suspended by the handle. The shepherd has been looking all over for it. ‘Take it before she does that again.’',
      23,
    ),
    choice(
      'Inspect the spoon',
      'A crescent brooch has slipped down the cord and keeps knocking the lid. The shepherd unpins it and fastens it to your strap.',
      22,
    ),
  )

  tale(
    7,
    'lantern',
    'The lantern keeper',
    'A row of lanterns follows a wall to the ridge. At the last one a keeper is cleaning the glass with a corner of his shirt.',
    choice(
      'Hold the ladder steady',
      'He lights a wick and a silver moon appears on the grass. He’s been using a crescent pin to make the shadow. Now it’s yours.',
      22,
    ),
    choice(
      'Clean the next lantern',
      'It’s full of dry lavender. ‘For the moths to hang their coats on,’ the keeper says with a perfectly straight face, handing you the flowers.',
      21,
    ),
  )

  tale(
    7,
    'supper',
    'Supper by invitation',
    'Two sisters are setting places at a long table on the ridge. They’re expecting everyone they can see from here.',
    choice(
      'Look back down the road',
      'There are at least twenty people coming. You help divide the table flowers into twenty little bunches and one for yourself.',
      21,
    ),
    choice(
      'Look across the table',
      'A girl on the other side is setting a row of tiny cups for her dolls. She entrusts you with the blue teapot while she goes for water.',
      23,
    ),
  )

  tale(
    7,
    'thread',
    'The spool on the hill',
    'A length of purple thread runs across the path and over the ridge. The fox steps over it with four exaggerated little hops.',
    choice(
      'Trace it to the spool',
      'A kite maker is winding up the hills, one purple row at a time. She tucks the last few lavender stems into your hand.',
      21,
    ),
    choice(
      'Look for the other end',
      'A child is using a silver crescent as a fishing hook in a sea of flowers. ‘Caught you,’ she says, pinning it on your coat.',
      22,
    ),
  )

  // The first decision in each chapter determines the next meeting.
  tale(
    0,
    'ivo',
    'The sound survey',
    'Ivo is making a map for his grandmother, who likes to walk familiar paths with her eyes shut. He needs a sound to put where the meadow begins.',
    choice(
      'The fox’s sneeze',
      'Ivo draws a small explosion with whiskers. The fox obliges a second time when he brushes its nose with a spotted feather.',
      2,
    ),
    choice(
      'A bell a long way off',
      'Ivo dots the page with a tiny circle. ‘How far away?’ You ring his little bell and walk until he raises both hands. He waves you on.',
      1,
    ),
    'Ivo',
  )

  tale(
    2,
    'ivo-nose',
    'A whiskered coastline',
    'Ivo’s sound map is open on the sand. A whiskered explosion marks the meadow. ‘Gran loved the sneeze. What does the sea do just before a wave breaks?’',
    choice(
      'Draws in a breath',
      'You listen to the water sucking at the stones. Ivo draws two nostrils right along the coast. The tide leaves a shell in each one.',
      6,
    ),
    choice(
      'Holds very still',
      'Ivo leaves a blank line across the map. You hold the page still with a piece of blue glass until the ink dries.',
      7,
    ),
    'Ivo',
    'ivo:0',
  )

  tale(
    2,
    'ivo-bell',
    'A bell without a tower',
    'You know Ivo by the circles on his sound map. A bell rings far out at sea. ‘Same note as the meadow,’ he says. ‘How will Gran know she’s here?’',
    choice(
      'Mark the gulls',
      'Ivo adds three wide-open beaks. A gull promptly snatches his pencil. He ties the spare to the map and gives you the leftover line.',
      8,
    ),
    choice(
      'Mark the rocking buoy',
      'A circle with a wavy line underneath does the trick. You draw one in the sand. A wave erases it and leaves a piece of blue glass.',
      7,
    ),
    'Ivo',
    'ivo:1',
  )

  tale(
    4,
    'ivo-breath',
    'A coast with a cold',
    'Ivo’s grandmother has followed the map to the marsh. She taps the nostrils on the coast. ‘I thought this meant the sea was going to sneeze too.’',
    choice(
      'Draw a handkerchief',
      'She folds the corner of the map into a boat with a handkerchief sail. She gives it to you and asks for the next edition by spring.',
      13,
    ),
    choice(
      'Do the whole sneeze',
      'She laughs so hard the frogs fall silent. Ivo presents you with his little clay frog to get them started again.',
      14,
    ),
    'Ivo',
    'ivo-nose:0',
  )

  tale(
    4,
    'ivo-pause',
    'The empty line',
    'Ivo and his grandmother stand at the water’s edge. She points to the empty line you left on his map for the moment before a wave breaks.',
    choice(
      'Ask what she heard',
      '‘Your feet in the sand.’ Ivo draws two little boots in the margin. You make a pen from a reed for the next pair.',
      12,
    ),
    choice(
      'Leave another silence',
      'You all stand listening. A frog makes one magnificent gulp. Ivo’s grandmother hands you her clay whistle, trying hard to look innocent.',
      14,
    ),
    'Ivo',
    'ivo-nose:1',
  )

  tale(
    4,
    'ivo-gulls',
    'One pencil short',
    'Ivo is telling his grandmother how a gull stole his pencil when you mapped the coast together. A gull lands on the rail with a pencil in its beak.',
    choice(
      'Inspect the pencil',
      '‘Mine was longer,’ Ivo says. ‘It’s been writing,’ says Gran. She tears you a page of the map and folds it into a boat.',
      13,
    ),
    choice(
      'Offer a trade',
      'The gull accepts the remains of lunch. Gran signs the finished map with a flourish and makes you a medal out of a bent cattail.',
      12,
    ),
    'Ivo',
    'ivo-bell:0',
  )

  tale(
    4,
    'ivo-buoy',
    'The mark for home',
    'Ivo’s grandmother recognizes the wavy line you invented for a buoy. She’s adding her house to the sound map and needs one last symbol.',
    choice(
      'A kettle about to boil',
      '‘Nearly,’ she says. ‘It wheezes like this.’ She plays the exact note on a clay frog and puts it in your palm for practice.',
      14,
    ),
    choice(
      'The latch on the gate',
      'She draws a small crooked line. ‘That’s how I always knew Ivo was coming.’ He folds you a copy of the map with a pointed bow.',
      13,
    ),
    'Ivo',
    'ivo-bell:1',
  )

  tale(
    1,
    'nell',
    'A house made of bread',
    'Nell is testing a little oven on wheels. She wants to bake her brother a loaf shaped like the house they grew up in. ‘Where would you start?’',
    choice(
      'The roof',
      'She presses a cone into the dough for tiles, then rolls it down the slope to you. ‘He used to slide down those on a tray.’',
      3,
    ),
    choice(
      'The kitchen window',
      'Nell cuts a square with her knife. ‘It was always lit when we came home.’ She holds a drop of amber in the gap to show you.',
      4,
    ),
    'Nell',
  )

  tale(
    3,
    'nell-roof',
    'A very steep roof',
    'Nell’s oven is parked under a pear tree. The tiles you made with a cone came out beautifully, but the bread roof has slid clean off the house.',
    choice(
      'Stick it on with honey',
      'Nell cuts into a fresh comb. ‘We’ll need a jar for the shed too.’ She saves you the corner with the most honey in it.',
      10,
    ),
    choice(
      'Leave it in the garden',
      'Nell adds a little figure riding down the roof on a pear slice. ‘He’ll recognize himself.’ She hands you the rest of the pear.',
      9,
    ),
    'Nell',
    'nell:0',
  )

  tale(
    3,
    'nell-light',
    'A light in the kitchen',
    'You find Nell peering through the kitchen window you helped cut in her bread house. ‘It needs that amber glow. And it has to be edible.’',
    choice(
      'Try a slice of pear',
      'Nell cuts a slice thin enough to read through. The oven light turns it gold. She packs you a pear for the next hill.',
      9,
    ),
    choice(
      'Try a pane of sugar',
      'She melts sugar to the color of tea. To keep the window safe on the road, she locks the house in a tin and gives you the spare key.',
      11,
    ),
    'Nell',
    'nell:1',
  )

  tale(
    6,
    'nell-honey',
    'A roof full of bees',
    'You catch up with Nell at her brother’s cabin. The honey held the roof on all the way here. Her brother lifts it off, looking for something.',
    choice(
      'Ask what’s missing',
      '‘My old red mitten. I lost it up there.’ Nell has knitted a miniature one for the chimney. He tries it on his little finger, then yours.',
      19,
    ),
    choice(
      'Look inside',
      'He points through a hole in the bread. ‘We could see the first snow from bed.’ He gives you a mica snowflake from his windowsill.',
      18,
    ),
    'Nell',
    'nell-roof:0',
  )

  tale(
    6,
    'nell-tray',
    'A downhill invitation',
    'Nell’s brother has eaten his tiny pear sled. Now he’s standing outside with two real trays. The fox is already on the first one.',
    choice(
      'Take the other tray',
      'You glide into a very soft bank. Nell fishes you out by the collar. A perfect flake clings to your cuff. It’s mica from the hillside.',
      18,
    ),
    choice(
      'Wave them off',
      'They disappear around a bend, laughing. Nell gives you a compass and an old family job. ‘Find us before supper.’',
      20,
    ),
    'Nell',
    'nell-roof:1',
  )

  tale(
    6,
    'nell-pear',
    'The window goes first',
    'Nell’s brother has eaten the pear window right out of the bread house. Now he’s holding the whole thing up against the skyline.',
    choice(
      'Look through the gap',
      'It frames the pass exactly. ‘That was the view from our kitchen.’ He gives you his old compass so you can find the same bearing.',
      20,
    ),
    choice(
      'Make it snow inside',
      'You sift sugar through the window. Nell’s brother cuts a snowflake out of mica for you while she divides the house into three rooms.',
      18,
    ),
    'Nell',
    'nell-light:0',
  )

  tale(
    6,
    'nell-key',
    'The spare key',
    'Nell is standing at her brother’s door with the locked bread tin. She’s misplaced the key. Fortunately you remember where she hid the spare.',
    choice(
      'Open the tin for them',
      'The sugar window is whole. In the light it makes a gold patch on the wall. Nell’s brother hangs a tiny red mitten there to dry, then fastens it to your pack.',
      19,
    ),
    choice(
      'Let her brother open it',
      'He knows the house by the sound of the key. ‘Same tin we kept our treasures in.’ He retrieves a little compass from the false bottom.',
      20,
    ),
    'Nell',
    'nell-light:1',
  )

  tale(
    2,
    'otto',
    'Sea, size small',
    'Otto makes toys. His niece lives up in the lavender hills and has asked him for a sea that will fit on her bedside table. His pockets are full of sand.',
    choice(
      'Start with a wave',
      'A curl of blue glass gives Otto an idea. He draws a crank on the sand and sends you off with the blue curl in your pocket.',
      7,
    ),
    choice(
      'Start with the sound',
      'You tilt a shell to his ear. ‘There’s room for a whole ocean in there.’ He sketches it from every side and gives it back.',
      6,
    ),
    'Otto',
  )

  tale(
    5,
    'otto-wave',
    'The tide comes in',
    'Otto has built the little wave you planned at the coast. Turn a handle and a blue hill rolls over the sand. The trouble is it only rolls once.',
    choice(
      'Add a counterweight',
      'You test striped stones until the wave rolls back as easily as it came. Otto gives you the first stone, a shade too light.',
      15,
    ),
    choice(
      'Put wheels on the beach',
      'Otto fits a wheel under each corner and a brass lizard at the wheel up front. He pins a second lizard to your pack.',
      17,
    ),
    'Otto',
    'otto:0',
  )

  tale(
    5,
    'otto-shell',
    'The sound of dry land',
    'Otto has carved a shell the size of a cup, just as you suggested. When you put it to your ear you hear a good deal of desert.',
    choice(
      'Put sand inside',
      'Otto rocks it gently. A wave slides up a beach. A small striped pebble rattles until he shakes it out into your hand.',
      15,
    ),
    choice(
      'Try it against a wall',
      'The curved rock sends the sound right back. Otto builds a little cliff from clay tiles and saves you one stamped with a sun.',
      16,
    ),
    'Otto',
    'otto:1',
  )

  tale(
    7,
    'otto-stone',
    'The tide goes out',
    'Otto’s niece turns the handle on her little sea. The stone you helped choose brings the wave back. She asks how long it takes the real sea.',
    choice(
      'Draw a day in the dust',
      'She adds a moon, checks your drawing and decides her sea needs one too. Otto has a pair of silver moons. You wear one each.',
      22,
    ),
    choice(
      'Show her with tea',
      'You pour a slow tide into a saucer. She lends you her smallest blue teapot so you can make a second sea wherever you stop.',
      23,
    ),
    'Otto',
    'otto-wave:0',
  )

  tale(
    7,
    'otto-wheels',
    'A sea on the loose',
    'Otto’s niece has already improved the beach you helped put on wheels. There’s a sail on it now and it’s halfway across a field of lavender.',
    choice(
      'Run with the sea',
      'It sails straight into a soft hedge. You carry it back together, trailing a sweet wake of crushed lavender.',
      21,
    ),
    choice(
      'Wait for the wind to turn',
      'She makes tea while you wait. By the time the sea comes home, you’ve had eleven miniature cups. She gives you the matching pot.',
      23,
    ),
    'Otto',
    'otto-wave:1',
  )

  tale(
    7,
    'otto-sand',
    'The smallest shore',
    'Otto’s niece is lying in the lavender with the wooden shell to her ear. She can hear the sand you put inside. She wants to know what a beach smells like.',
    choice(
      'Describe the salt air',
      'She listens, then slips a stem into the shell. ‘My beach can smell like this.’ She gives you a bunch to remember it by.',
      21,
    ),
    choice(
      'Tell her about breakfast',
      'You describe hot rolls and tea on the pier. She brings out a doll’s tea service. You’re appointed keeper of the little blue pot.',
      23,
    ),
    'Otto',
    'otto-shell:0',
  )

  tale(
    7,
    'otto-cliff',
    'The view from the cliff',
    'The little clay cliffs you helped Otto build have a new tenant. His niece has set a toy fox on top to keep watch over the waves.',
    choice(
      'Give it a garden',
      'You plant a row of lavender tips in the gaps between tiles. She ties up the rest with a ribbon the color of the sea.',
      21,
    ),
    choice(
      'Give it a night sky',
      'Otto’s niece pins a silver crescent to a square of dark cloth. She puts a second one in your hand. ‘For the other fox.’',
      22,
    ),
    'Otto',
    'otto-shell:1',
  )

  // Lantern Gorge
  tale(
    8,
    'sleeves',
    'A sleeveful of dusk',
    'The lantern maker is testing her new red paper. ‘I need a little darkness,’ she says. High up on the cliff the sun is taking its time.',
    choice(
      'Lend her your sleeve',
      'You hold your coat shut. A warm red dot travels from wrist to elbow. ‘Keep that one,’ she says. ‘It fits.’',
      24,
    ),
    choice(
      'Look behind the waterfall',
      'From inside the cave the light turns every drop to a ruby. She paints a spray of red flowers on a fan for you while you drip dry.',
      26,
    ),
  )

  tale(
    8,
    'tallies',
    'Growing pains',
    'A boy has scratched his height on a bamboo stalk. Since breakfast the mark has crept up past his eyebrows. He’s checking his shoes for holes.',
    choice(
      'Measure the bamboo',
      'You tie a thread from the stalk to the gate. It goes tight before lunch. The boy shows you what he made from yesterday’s growth. It flies.',
      25,
    ),
    choice(
      'Mark the stone gate',
      'His sister finds her own mark there, well below his. She hangs a tiny lantern from your pack. ‘For finding mine when he’s six feet tall.’',
      24,
    ),
  )

  tale(
    8,
    'gust',
    'Wind by the bowl',
    'A man is selling hot noodles on the steps. His daughter sits beside him with a fan and a sign. One breeze free with every bowl.',
    choice(
      'Ask for a strong breeze',
      'The steam clears, your hair stands straight up and the fox acquires a long white moustache. She signs the fan and hands it over.',
      26,
    ),
    choice(
      'Save yours for later',
      'She fetches a winged stick from under the counter. ‘Wind to go.’ You spin it over the bowl. The noodles are perfect.',
      25,
    ),
  )

  tale(
    8,
    'watchman',
    'Night duty',
    'The little stone lion at the gate has a pillow under its chin. The watchman is worried. ‘His first night alone. Think he’ll be all right?’',
    choice(
      'Leave a light on',
      'In the glow you spot a family of lizards tucked under the lion’s paws. The watchman gives you the spare light for your own night shift.',
      24,
    ),
    choice(
      'Find him a companion',
      'A bamboo toy sails through the gate and settles between his ears. The watchman whittles you another. ‘We work in pairs up here.’',
      25,
    ),
  )

  tale(
    8,
    'puppets',
    'The understudy',
    'Two shadow puppets are bowing on a paper screen. A third shadow with pointed ears appears between them. You recognize the ears.',
    choice(
      'Make a bird with a fan',
      'The fox follows your bird all the way up the screen. A row of little hands claps. The puppeteer lets you keep the wings.',
      26,
    ),
    choice(
      'Move the lamp closer',
      'An enormous fox swallows the entire cast in one yawn. A wild success. The company pays you with the smallest of the footlights.',
      24,
    ),
  )

  tale(
    8,
    'dragonflies',
    'Flight school',
    'A girl spins a toy from her palms. A real dragonfly rises from the stream to meet it. ‘They’ve been doing this all morning. Who’s teaching who?’',
    choice(
      'Watch the landings',
      'The real one stops neatly on a blade of grass. Its pupil lands in your soup. You offer to take it along for extra practice.',
      25,
    ),
    choice(
      'Give them a crosswind',
      'Both pilots turn in a graceful circle. One settles on the pink blossoms of your borrowed fan. The girl whispers that you can keep it.',
      26,
    ),
  )

  tale(
    8,
    'countdown',
    'The late train',
    'A line of caterpillars is crossing the path. A small girl waves a red lamp to stop traffic. You and the fox are traffic.',
    choice(
      'Wait for the last one',
      'The tail end doubles back for a leaf. When it finally clears the crossing the girl puts you in charge of the lamp for the next bend.',
      24,
    ),
    choice(
      'Offer an express service',
      'You open a fan on the ground. Seven passengers climb aboard. The girl stamps a little green ticket on the last fold for your return trip.',
      26,
    ),
  )

  tale(
    8,
    'whisk',
    'A mountain of foam',
    'The tea seller has whisked a mountain into your cup. A second peak rises behind it. ‘I’m trying to get the pass right,’ he says.',
    choice(
      'Blow a gap in the ridge',
      'His face lights up. ‘That’s where we live.’ He plants a tiny red lantern in the foam. You lick the sweet milk off its handle.',
      24,
    ),
    choice(
      'Fly over for a look',
      'A toy dragonfly skims the peaks. Milk flecks the whole table. ‘And that’s the first snow.’ He wipes the wings and gives it to you.',
      25,
    ),
  )

  tale(
    8,
    'papering',
    'The hole in the wall',
    'A woman is patching a paper wall. As she smooths the last corner, a round nose pushes through. A little dog wants its window back.',
    choice(
      'Fit a sliding shutter',
      'A sliver of bamboo and two loops do the trick. The shutter opens before you finish. She carves the offcut into a propeller on a stick.',
      25,
    ),
    choice(
      'Trace the view',
      'You paint the cliff on a spare fan. The dog sniffs it and makes a new hole. His owner adds a small black nose to your painting.',
      26,
    ),
  )

  tale(
    8,
    'wrinkles',
    'A portrait in pleats',
    'An old man is having his portrait painted on a fan. Each time the painter opens it to show him, he folds a little of it back up.',
    choice(
      'Try it half open',
      '‘There. That’s me at thirty.’ The painter gives you a fan of plum flowers. You close it a fraction and a flower goes back to bed.',
      26,
    ),
    choice(
      'Ask for age seven',
      'He snaps it shut, pulls a bamboo dragonfly from his sleeve and sends it up over the gate. You catch it. ‘I was hoping you’d play.’',
      25,
    ),
  )

  tale(
    8,
    'rungs',
    'A second staircase',
    'A row of little lights climbs the cliff beside the stairs. Halfway up, one swings out of line. The rest follow in a long red curve.',
    choice(
      'Look up',
      'Above the gate a kite dips its tail to meet you. Its owner reels it in and unhooks the last lantern. ‘Your end of the sky.’',
      24,
    ),
    choice(
      'Look down',
      'At your feet a boy is fanning the tail clear of a thorn bush. You lift the low loop free. He folds his fan into your hand with a bow.',
      26,
    ),
  )

  // Mirror Isles
  tale(
    9,
    'floorboard',
    'The musical plank',
    'One board on the pier sings when you step on it. A fisherman in the shade below puts his head out. ‘Could you do the middle bit again?’',
    choice(
      'Try a little shuffle',
      'He taps a glass float with a spoon in time to your heels. When you stop he passes it up. His turn to dance.',
      27,
    ),
    choice(
      'Let the fox try',
      'Four feet make a splendid racket. The fisherman taps the buckle on his belt for the big finish. The little crab pops off into your lap.',
      29,
    ),
  )

  tale(
    9,
    'upside',
    'An island for sale',
    'A child offers you the tall green island under the pier. ‘The one on top belongs to my aunt,’ he explains. A boat goes by and your island wobbles.',
    choice(
      'Pay with a reflection',
      'You lean over the rail. He studies the upside-down fox. ‘I’ll have that one.’ He throws in a carved gull to live on your island.',
      28,
    ),
    choice(
      'Ask how to carry it',
      'He holds a glass float up to the light. The whole island fits inside, along with three boats and the end of his nose.',
      27,
    ),
  )

  tale(
    9,
    'sidestep',
    'Side by side',
    'A tiny crab on the deck steps left when the fox steps left. The fox steps right. So does the crab. A queue is forming behind you.',
    choice(
      'Lead a sideways parade',
      'You all reach the far rail on the same foot. A belt maker in the queue pins a copper likeness of the leader to your strap.',
      29,
    ),
    choice(
      'Call in a referee',
      'A fisherman sets a wooden gull between them. The crab retires under a plank. The fox carries the referee the rest of the way.',
      28,
    ),
  )

  tale(
    9,
    'ink',
    'A map that swims',
    'A painter dips his brush straight into the lagoon. The blue on his paper is so clear that a passing fish seems to swim between the islands.',
    choice(
      'Follow the fish',
      'It slips into a cave at the foot of a limestone tower. You mark the entrance with a thumbprint. He gives you a float the color of the water.',
      27,
    ),
    choice(
      'Add the pier',
      'You draw each board. He dips a copper buckle in red ink and stamps a crab at the very end. You get to keep the stamp.',
      29,
    ),
  )

  tale(
    9,
    'postbag',
    'The last houseboat',
    'The postman has one letter left for a blue house with a red roof. Three such houses drift past, tied together at the kitchens.',
    choice(
      'Read the address aloud',
      '‘To the best whistler on the bay.’ Six heads appear. The contest lasts until supper. The postman gives you the wooden bird he came second with.',
      28,
    ),
    choice(
      'Turn the letter over',
      'A picture of a little green float on the back matches the ones along the middle roof. The owner unties one for you. Now there’s a gap for the moon.',
      27,
    ),
  )

  tale(
    9,
    'tidepole',
    'How tall is the sea?',
    'A girl at the tide pole is measuring the water with a pencil. The sea, she says, was almost as tall as her father this morning.',
    choice(
      'Mark your own height',
      'She gives you a copper crab to clip to the pole. A boat comes in fast. You’re up to your ears before you can take it off.',
      29,
    ),
    choice(
      'Measure the sky',
      'You look up together. She puts a wooden bird on the tip of the pole. ‘It starts here.’ She lifts it down for you to feel how light it is.',
      28,
    ),
  )

  tale(
    9,
    'noodles',
    'Soup on the move',
    'Two boats pull up on opposite sides of the pier. One sells soup. The other sells bowls. A knot of hungry fishermen stands in the middle.',
    choice(
      'Start a line of bowls',
      'Full bowls travel left, empty ones right. The cook hands you a blue float in a little string bag. ‘For the one who kept us all afloat.’',
      27,
    ),
    choice(
      'Bring the boats together',
      'They fit side by side under the pier. A cloud of gulls settles on the rail above the steam. The one that stays behind is made of wood.',
      28,
    ),
  )

  tale(
    9,
    'moustache',
    'A very long moustache',
    'The two ends of a fisherman’s moustache stick straight out. He’s tying knots in his net and has run out of fingers to hold the line.',
    choice(
      'Take the left end',
      '‘That’s actually me,’ he says gently. You try again. Soon a green glass ball sits snug in your first little net.',
      27,
    ),
    choice(
      'Offer your pack',
      'He hooks the line to a strap with a copper crab. When he’s done he leaves the little fellow hanging there. ‘He likes a change of air.’',
      29,
    ),
  )

  tale(
    9,
    'ferry',
    'The ferry to lunch',
    'A basket on a rope shuttles across a narrow channel. A picnic is making the crossing one course at a time. The pickles are stuck halfway.',
    choice(
      'Send a rescue party',
      'A wooden gull with a hook under its feet slides down the line. You haul them both in. The picnickers insist you take the hero home.',
      28,
    ),
    choice(
      'Pull from a lower step',
      'The line slips free. A second basket comes zipping back with a thank-you bun. The little copper crab on the wrapper has a claw full of crumbs.',
      29,
    ),
  )

  tale(
    9,
    'chalk',
    'School at low tide',
    'Class is in session on a wide slab of limestone. A row of chalk sums runs all the way to the water. The sea has started erasing the answers.',
    choice(
      'Solve the last sum',
      'Four gulls less one. You draw three. ‘There’s one in your pocket,’ says a pupil. She slips a carved bird into it so the numbers work out.',
      28,
    ),
    choice(
      'Give the sea a problem',
      'You draw a crab and ask how many legs. The water washes it away in ten little waves. The teacher lends you a copper crab to check the count.',
      29,
    ),
  )

  tale(
    9,
    'stars',
    'The catch of the day',
    'An old woman is fishing with a sieve at the end of the deck. Each time the water settles, she scoops up a handful of stars. Each time they get away.',
    choice(
      'Try a round glass net',
      'She rolls a glass float through the water and holds it up. One bright star stays put. ‘Mind you feed it a bit of sky every night.’',
      27,
    ),
    choice(
      'Set a decoy',
      'You launch her little wooden gull. A dozen stars gather round it. She asks you to take it along and see what you can catch on dry land.',
      28,
    ),
  )

  // Blossom Terraces
  tale(
    10,
    'blossom-clock',
    'The seventh petal',
    'Tea is served when seven petals land in the bowl. Six are floating there. The seventh is on the fox’s nose.',
    choice(
      'Wait for a sneeze',
      'You wait so long the tea goes cold. The fox finally sneezes. The cook fills the bowl with plum ice instead.',
      30,
    ),
    choice(
      'Bow to the fox',
      'The fox bows back. The petal falls and the cook pins a little wooden blossom to your hat for good manners.',
      31,
    ),
  )
  tale(
    10,
    'roof-call',
    'A call from the roof',
    'A swallow on the tea house roof keeps calling to a porcelain bird under the eaves. The air is perfectly still.',
    choice(
      'Fan the paper tail',
      'One clear note. The swallow takes off, circles once and comes back with a twig for its new friend.',
      32,
    ),
    choice(
      'Offer a drink',
      'The swallow bathes in your bowl. Each shake of its wings makes the porcelain bird sing.',
      30,
    ),
  )
  tale(
    10,
    'hairdresser',
    'A hedge with a parting',
    'A barber is giving a row of tea bushes a haircut. He holds two mirrors up to the last bush and asks if it wants a fringe.',
    choice(
      'Suggest a side parting',
      'He pins the leaves to one side. Beneath them sits a very surprised thrush on three eggs. That parting will have to stay.',
      31,
    ),
    choice(
      'Ask the bush',
      'A breeze sets a hidden chime ringing twice. ‘Same as last spring,’ says the barber, putting his scissors away.',
      32,
    ),
  )
  tale(
    10,
    'hillside-post',
    'Tea by rail',
    'A cup of tea slides downhill on a bamboo rail. You have just enough time to read the little tag. ‘For whoever is tired.’',
    choice(
      'Catch it',
      'You sit on a warm stone. On the bottom of the bowl, a second message. ‘I thought so.’',
      30,
    ),
    choice(
      'Send it farther down',
      'A bell rings three terraces below. A pair of muddy boots sticks out from under the hedge, toes up.',
      32,
    ),
  )
  tale(
    10,
    'picking-song',
    'The missing verse',
    'Each picker sings a line before passing on the basket. Now it is in your hands. The whole hillside is waiting.',
    choice(
      'Sing about your socks',
      'By the last row your socks have married and had twelve little mittens. The pickers crown you with a blossom pin.',
      31,
    ),
    choice(
      'Pass it in silence',
      'For one verse everyone hears the leaves land. At tea they pour your share first, as quietly as they can.',
      30,
    ),
  )
  tale(
    10,
    'rain-school',
    'Rain school',
    'A child holds a lesson for raindrops under a cherry tree. The drops are meant to fall one at a time. The class is in uproar.',
    choice(
      'Ring the school bell',
      'Every drop comes down at once. The child wipes her face and writes ‘Excellent attendance’ in the mud.',
      32,
    ),
    choice(
      'Arrange the seats',
      'You prop a twig up with a pin. Drops queue neatly along it until a beetle comes and drinks the front row.',
      31,
    ),
  )
  tale(
    10,
    'cracked-sky',
    'The potter’s sky',
    'A potter has lined up bowls to catch the sky. One little cloud refuses to fit. Its tail keeps spilling over the rim.',
    choice(
      'Tilt the bowl',
      'The tail curls around the inside. The potter paints it in before the cloud can change its mind.',
      30,
    ),
    choice(
      'Give it a flower',
      'You hold a blossom pin over the spill. The cloud becomes a sheep with a flower behind one ear.',
      31,
    ),
  )
  tale(
    10,
    'sleeping-bridge',
    'The sleeping bridge',
    'A cat sleeps across the narrow plank between two tea rows. A procession of pickers with full baskets is backing up behind you.',
    choice(
      'Announce a visitor',
      'You tinkle a bird chime. The cat opens one eye and collects a toll of one scratch behind the ear from each person.',
      32,
    ),
    choice(
      'Take the lower path',
      'Below the plank is a tiny tea stall. The owner puts out a bowl for you. ‘My cat sends me all my customers.’',
      30,
    ),
  )

  // Mooncap Wood
  tale(
    11,
    'night-ferry',
    'Last ferry of the night',
    'A walnut shell rocks at the edge of a puddle. On the other bank, a shrew waves a matchstick oar. It is too dark to see the landing.',
    choice(
      'Light the jetty',
      'A blue cap fits neatly over the mooring post. The shrew rows across and invites you to dip a toe overboard.',
      33,
    ),
    choice(
      'Hire a porter',
      'A snail offers its shell. The shrew gets home at dawn, having slept most of the way.',
      34,
    ),
  )
  tale(
    11,
    'mushroom-press',
    'The forest newspaper',
    'Each night the printer puts a black sheet under the biggest mushroom. Tonight the news runs off the edge of the page.',
    choice(
      'Add a second sheet',
      'In silver dust you read the first half of a very long millipede. The rest will appear tomorrow.',
      35,
    ),
    choice(
      'Read by lamplight',
      'The blue light reveals a second edition on the back. The millipede has walked all the way home.',
      33,
    ),
  )
  tale(
    11,
    'silver-seam',
    'Mending the moon',
    'A seamstress is stitching a split in a huge blue cap. Every time she pulls the thread, a new shaft of light falls through a needle hole.',
    choice(
      'Lend a clasp',
      'The brass snail holds the edges together. Under the cap a family of bats turns over and goes back to sleep.',
      34,
    ),
    choice(
      'Mark a pattern',
      'You trace the silver spokes on a print. She follows them with her needle. Below, a tiny galaxy opens up.',
      35,
    ),
  )
  tale(
    11,
    'lamp-orchestra',
    'The silent orchestra',
    'A conductor stands on a stump, baton raised. The whole orchestra is made of mushrooms. No one has made a sound in ten minutes.',
    choice(
      'Dim the house lights',
      'You cup your lamp. The caps flash one by one, then all at once. You feel the last chord behind your closed eyelids.',
      33,
    ),
    choice(
      'Ask for the score',
      'The conductor hands you a dusted page. Those little rests between the notes are the bits you can hear.',
      35,
    ),
  )
  tale(
    11,
    'slow-race',
    'The slowest mile',
    'The finish line of a snail race has sagged to the ground. The leader has stopped to eat the ribbon. Behind her, the crowd is gaining.',
    choice(
      'Pin it higher',
      'You fasten it to a fern. The leader ducks under and wins by the length of a single horn.',
      34,
    ),
    choice(
      'Call it a picnic',
      'Someone hangs up a lamp. A hundred snails dine together, and for once nobody comes last.',
      33,
    ),
  )
  tale(
    11,
    'borrowed-shadow',
    'A shadow for two',
    'Two tiny frogs share a single enormous shadow on a glowing cap. When one hops away, the shadow stays behind, still showing four eyes.',
    choice(
      'Take a rubbing',
      'Dust settles around four clean circles on the paper. Two are eyes. The other two are spectacles.',
      35,
    ),
    choice(
      'Look under the brim',
      'A snail with round glasses is reading to the smaller frog. You sit in on the last three pages.',
      34,
    ),
  )
  tale(
    11,
    'bedside-light',
    'One more minute',
    'A dormouse is trying to turn off a bedside mushroom. She blows on it until her cheeks hurt. It only shines brighter.',
    choice(
      'Make a shade',
      'You fold a leaf over the lamp. Little green veins spread across the ceiling. The dormouse is asleep before you finish.',
      33,
    ),
    choice(
      'Invite a night guest',
      'A snail climbs up to keep watch. In the morning both are asleep, the snail wearing the lamp like a hat.',
      34,
    ),
  )
  tale(
    11,
    'blue-door',
    'A door in the dark',
    'A blue rectangle glows on the side of a fallen log. A wooden sign says ‘Knock on the side you wish to enter.’',
    choice(
      'Knock from outside',
      'A paw slips a print under the door. It is a floor plan of the log, complete with a tiny dot where you stand.',
      35,
    ),
    choice(
      'Reach round the back',
      'Your fingers tap a hollow lamp. The door swings out and a sleepy badger thanks you for letting him out.',
      33,
    ),
  )

  // Sunwheel Fields
  tale(
    12,
    'beetle-pilot',
    'Room for one',
    'A beetle queues for a balloon ride. The tiniest basket is still too big for him to see over the rim. A ladybird keeps his place.',
    choice(
      'Weave a smaller basket',
      'The beetle takes off in a thimble of grass. His first flight lasts six inches, all the way to the ladybird.',
      36,
    ),
    choice(
      'Make him a platform',
      'On top of a velvet rosette he can see for miles. He spends the whole flight waving both front legs at the queue.',
      37,
    ),
  )
  tale(
    12,
    'wind-booth',
    'The wind stall',
    'At the fair a woman sells winds by the yard. She has a strip of sea breeze left and a little puff from the bakery.',
    choice(
      'Try the sea breeze',
      'It fills a striped sleeve with the smell of salt. For an instant every sunflower turns to look for the sea.',
      38,
    ),
    choice(
      'Buy the bakery puff',
      'It lifts a paper balloon just high enough to show you the shortest way to the warm buns.',
      36,
    ),
  )
  tale(
    12,
    'backward-bloom',
    'The wrong way round',
    'The judge is about to give a prize for the straightest row of sunflowers. One flower faces away from all the others.',
    choice(
      'Give it its own prize',
      'You pin a ribbon to its stem for best view of the sunset. By evening every flower wants one.',
      37,
    ),
    choice(
      'Follow its gaze',
      'It faces a nest. An old windsock slung between two stems is rocking three sparrows to sleep.',
      38,
    ),
  )
  tale(
    12,
    'airmail-test',
    'Airmail trials',
    'Two brothers are testing a new postal route across the field. One climbs into a basket. The other hands you a single sunflower seed to send.',
    choice(
      'Tie it to a balloon',
      'The reply arrives by pigeon. It reads ‘Parcel received, contents missing.’ The pigeon looks very full.',
      36,
    ),
    choice(
      'Drop it in the chute',
      'The silk tube rattles. The seed lands in a freshly dug hole. Delivery is promised in late summer.',
      38,
    ),
  )
  tale(
    12,
    'cloud-judge',
    'Judging the clouds',
    'A child hands you a judge’s badge. Over the flower field a cloud shaped like a goose is slowly turning into a very good teapot.',
    choice(
      'Award a joint first',
      'The ribbon goes on the gate between the two farms. Both farmers bring out a chair. One brings tea, one a goose.',
      37,
    ),
    choice(
      'Request another angle',
      'From the balloon it is plainly a rabbit. The child has a whole drawer of prizes for rabbits.',
      36,
    ),
  )
  tale(
    12,
    'straw-dance',
    'The wallflower',
    'The village dance has begun. Only the scarecrow is still out in the field, arms stretched wide, sleeves hanging limp.',
    choice(
      'Lend it your sleeves',
      'The wind fills two silk tubes. The scarecrow conducts a waltz and an entire row of hats takes a bow.',
      38,
    ),
    choice(
      'Ask it to dance',
      'You pin on a flower and turn three times around its post. By the third turn there are muddy little claw prints beside yours.',
      37,
    ),
  )
  tale(
    12,
    'lost-height',
    'Height for sale',
    'The balloon pilot will trade you a foot of height for a good joke. A little girl beside you is one foot too short to see the parade.',
    choice(
      'Tell your best joke',
      'The pilot laughs so hard the basket bounces. On the third bounce the girl spots her father playing a tuba.',
      36,
    ),
    choice(
      'Kneel down',
      'From your shoulders she awards a sunflower to the best hat. You only find out who won when you take yours off.',
      37,
    ),
  )
  tale(
    12,
    'evening-anchor',
    'One last flight',
    'The last balloon is tethered to a sunflower. Its pilot is fast asleep in the basket. The flower is beginning to nod too.',
    choice(
      'Make a soft landing',
      'A silk sleeve catches the rope and eases it down. The pilot wakes in a sea of gold and asks which ocean this is.',
      38,
    ),
    choice(
      'Let the flower dream',
      'As the stem bends, the little balloon rises to meet the moon. For a minute there are two moons, one with a basket.',
      36,
    ),
  )

  // Starfall Ridge
  tale(
    13,
    'unnamed-stars',
    'An empty patch of sky',
    'The keeper of the dome has left one constellation unnamed. ‘It changes shape every night,’ she says. ‘What do you see?’',
    choice(
      'Join the dots',
      'Your pencil makes a boot with a loose lace. The keeper copies it onto her chart and quietly ties her shoes.',
      39,
    ),
    choice(
      'Look at the ground',
      'A trail of blue stones mirrors the stars. A magpie shifts one a little to the left. Somewhere overhead a star winks out.',
      40,
    ),
  )
  tale(
    13,
    'near-focus',
    'The nearest planet',
    'There is a green planet in the observatory telescope. It has two long antennae and is eating the edge of the moon.',
    choice(
      'Adjust the focus',
      'An inchworm comes into view. You give it a lift to a shrub. The moon looks relieved.',
      41,
    ),
    choice(
      'Sketch the discovery',
      'The little planet walks across your chart and leaves six green dots. The astronomer dates the page to the minute.',
      39,
    ),
  )
  tale(
    13,
    'stone-concert',
    'Music in a stone',
    'A shepherd holds a hollow stone to his ear. ‘The concert is starting,’ he whispers. A flock of woolly heads turns your way.',
    choice(
      'Listen at the rim',
      'Tiny blue crystals hum in the wind. The sheep join in one by one, each on a different note.',
      40,
    ),
    choice(
      'Find the soloist',
      'Through the little brass tube you spot a cricket on the far lip. It rubs its legs, bows and jumps into your cuff.',
      41,
    ),
  )
  tale(
    13,
    'missing-minute',
    'A minute to spare',
    'The clock in the dome is a minute slow. Its keeper offers you the spare minute before he winds it on. Where will you spend it?',
    choice(
      'Under the paper sky',
      'You lie under a pinholed chart. For exactly one minute you know where every star belongs.',
      39,
    ),
    choice(
      'Looking back',
      'Through the lens you find your last campsite. A wisp of smoke curls above the stones. Someone else has just arrived.',
      41,
    ),
  )
  tale(
    13,
    'star-baker',
    'Fresh from the sky',
    'A baker is dusting little round loaves with flour on the pale sand. He needs a stamp for tonight’s batch.',
    choice(
      'Press a crystal',
      'Each loaf comes out with a deep pocket of stars. The baker fills the pockets with blueberry jam.',
      40,
    ),
    choice(
      'Use a folded chart',
      'The bread breaks neatly along the creases. Everyone on the ridge goes home with a different quarter of the sky.',
      39,
    ),
  )
  tale(
    13,
    'echo-tender',
    'Signals across the pass',
    'A flash from a distant dome. Then another. The old lookout has misplaced his signal book and his glasses.',
    choice(
      'Read the far window',
      'You extend the telescope. A boy is polishing a pane in great circles. He spots you and draws a face in the mist.',
      41,
    ),
    choice(
      'Flash back in blue',
      'A crystal sends a blue spark over the pass. That evening three blue lanterns appear along the path to welcome you.',
      40,
    ),
  )
  tale(
    13,
    'comet-tail',
    'The comet’s tail',
    'A bright line runs across the sand to the foot of the dome. A girl with a broom is trying to sweep it back into the sky.',
    choice(
      'Roll it up',
      'You wrap the line in dark paper. Unrolled against the light, it is a map of every place the comet has been.',
      39,
    ),
    choice(
      'Dig at the bright end',
      'A blue stone sits snug in the sand. The girl makes a small nest for it. ‘It might hatch another one.’',
      40,
    ),
  )
  tale(
    13,
    'dawn-shift',
    'Morning shift',
    'At dawn the last star lingers above the ridge. The astronomer cannot close the dome until it goes to bed.',
    choice(
      'Keep it company',
      'You watch through the little lens until the star fades. The astronomer snores softly against your shoulder.',
      41,
    ),
    choice(
      'Draw the curtains',
      'You pin up a navy chart. Sunlight pokes through a hundred holes. ‘Oh dear,’ she says, putting the kettle back on.',
      39,
    ),
  )

  window.FINDS = finds.map(([name, note]) => ({ name, note }))
  window.TALES = tales
})()
