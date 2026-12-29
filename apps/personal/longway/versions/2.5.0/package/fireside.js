// Ivo draws maps of sounds, Nell bakes on wheels, Otto makes toys and Mora trades.
// The first line of each duet is a pickup for the guest with the higher number.
// Dropping it lets either guest open the scene without swapping their voices.
window.Fireside = (() => {
  const duets = {
    '01': {
      road: [
        'What are you doing under my oven?|I’m mapping that squeaky wheel. Hear it go up a note?|I know. We sold the last of the rye.|So on a good day you get home whistling.|On a really good day I whistle too.',
        'Give us a hand with this sack.|There’s something breathing in your flour.|That’ll be the fox. How deep?|Two sneezes from the bottom.|Hold the bag open. I’ll get the brush.',
      ],
      rumor: [
        'What’s that scratching sound?|We can change the next stop on the map.|While we’re sitting here?|One tap. You can almost hear the pencil turn round.|Good. My oven needs a running start for a hill.',
        'Did you hear a coin drop?|Listen when you open an envelope. Every story earns a coin.|Even if I pick the daft answer?|Especially then. Listen to the sound of that one.|Straight into the biscuit tin.',
      ],
      home: [
        'What wakes your gran in the morning?|I spent a week getting Gran’s alarm clock right.|Too loud?|Too polite. She kept saying ‘come in’ and going back to sleep.|Try the smell of hot butter. Works through two doors.',
        'You’re saving the heels of that loaf.|At home we all fight for the crust.|Our first cut goes on the sill to cool.|For the birds?|For my brother. He comes in through the window.',
      ],
      tea: [
        'Did the kettle sing yet?|Your kettle has a very good ear.|It’s been practicing with the oven door.|Could you open it a crack? I want to hear them together.|Stand well back. The buns are joining in.',
        'What did I just sit on?|I heard a very small avalanche.|That was the last oat biscuit.|Wait. There’s enough for everyone now.|Get the spoons. We’ll float the pieces.',
      ],
    },
    '02': {
      road: [
        'Would you mind walking past me again?|How close did my boots come to sounding like a horse?|Closer than the horse did. I’m building one for my niece.|Try two halves of a nutshell.|I did. She fed them both to a squirrel.',
        'Can your map show how fast we went?|I’ve got two kinds of footsteps down for this stretch.|The short ones are mine. What’s that long streak?|Your little wooden duck went by with the brake off.|Ah. I wondered why we’d reached the pond first.',
      ],
      rumor: [
        'I can hear wheels. Are those mine?|Hear the wagon? New cargo every hundred and fifty meters.|What happens to the old crates?|I’ve heard little hammers at night.|Good. The village needs a fleet of wooden boats.',
        'How does that little pin work?|Hear that little jingle? It’s the courier pin.|A spring inside it?|A coin for each stage. Put it by your ear next time.|Best sound I’ve heard from a bit of metal all week.',
      ],
      home: [
        'How much room does a sound take up?|Gran has a drawer full of thunder.|Real thunder?|She keeps the marbles in a biscuit tin.|My niece keeps hers on the stairs. Much the same effect.',
        'What did you want to be when you were small?|I wanted to be the man who lives in the clock.|My niece thinks there’s a whole family in there.|Must be a squeeze at noon.|Only the big hand has to move house.',
      ],
      tea: [
        'Could you take a sip for me?|There’s a click in the bottom of this cup.|It’s a tiny hinged fish. Tilt it back.|Oh. Its mouth opens when I drink.|My niece was worried it might be thirsty.',
        'What does a cup sound like when it’s full?|Tap the cup here, just below the rim.|Low note. How do we get the high one?|That’s the easy part. Drink.|I can see this lesson taking all night.',
      ],
    },
    '03': {
      road: [
        'I’ve a puzzle for those ears of yours.|There’s a cricket in the wagon. Third drawer down.|I sold that drawer in the last village.|Then it’s keeping pace with us.|First traveling musician I’ve had on the payroll.',
        'Your pencil’s going awfully fast.|Every jar on your wagon rattles at a different speed.|I file them by tune. Where would you put the apricots?|Between the walnuts and the rain.|I’ll keep them by the window.',
      ],
      rumor: [
        'Count the little bells as I unpack.|How often do you put fresh goods out?|Every hundred and fifty meters. A keepsake and a parcel.|How will I know when the wagon’s in reach?|Tap the wagon by your coins. I’ll hear you anywhere.',
        'Can you hear a parcel through the paper?|How much do you pay someone to carry a parcel?|Four to six coins on arrival. Check the label for the place.|I’ll mark the stop on the map.|Mind the corners. That one sounds expensive.',
      ],
      home: [
        'How do you find your way home in fog?|I know our street by the order of the dogs.|Which one means you’re nearly there?|The one who’s too old to bark. He taps his tail on the bin.|I’d take the long way round to hear that twice.',
        'Can you draw my shop on that map?|What sound says home to you? I’ll mark it on the map.|A drawer sliding shut and a little catch going click.|That’s easy. Where do I put it?|Anywhere you leave room for the wheels.',
      ],
      tea: [
        'I’ve three cups left. Which would you buy?|That blue cup sounds thin. Give it a tap.|Oh dear. A crack?|No, a whistle. The handle’s hollow.|Put it by your bag. I charge half for instruments.',
        'Are you writing down my recipe?|I’ve drawn three little loops for the stirring.|There’s a fourth. You missed it.|You stopped just there. I thought you were done.|That’s the turn where I taste it.',
      ],
    },
    12: {
      road: [
        'I need something round about this big.|Will a bread roll do for a wheel?|It might. How many hills will it last?|With the fox behind us? Half a hill.|Right. Pack two for each corner.',
        'Is that flour on my coat?|I saw a trail of white footprints behind us.|I’ve been spilling sawdust.|I’ve been spilling flour.|Let’s get out of here before it rains and we set.',
      ],
      rumor: [
        'How do you find another of those little treasures?|I follow the envelopes. Each one has two ways to go.|I’d like to try the other one sometime.|Pick that place again on the map. I keep coming back for seconds.|That’s a great deal easier than building a second road.',
        'Have you tried the flower press?|How do you get two helpings of tea out of one flower?|Buy the press. Each new bloom counts twice for tea.|Sounds like a rolling pin for petals.|I’ll carve you one with a handle at each end.',
      ],
      home: [
        'What does your brother want for his birthday?|My brother wants a loaf as tall as he is.|How tall is that in slices?|A hundred and six, if he takes his boots off.|I’ll make a ladder. He can eat his way down.',
        'Would you bake a cake for a very small person?|How big a birthday cake does a doll need?|Small enough to fit in a matchbox.|And how old is the doll?|She’s had six birthdays since Tuesday. Go easy on the candles.',
      ],
      tea: [
        'Would you try my new biscuit cutter?|Why does your cutter make biscuits in pairs?|One sits on the rim while the other goes for a dip.|And if the first one falls in?|The second goes in after it. I’m working on a lifeboat.',
        'Could you spare a little dough?|Mind the yeast. That little boat of yours will rise.|Just enough to clear the waves, I hope.|It’s outgrown the saucer already.|Quick, put it in the big pot. I’ll go and get the crew.',
      ],
    },
    13: {
      road: [
        'Do you know what stopped my wagon today?|My cart got stuck behind a procession of ants.|Mine too. They were all carrying bits of almond.|Ah. A hole in the corner of my sack.|Leave it. It’s the first queue I’ve seen in miles.',
        'May I borrow your scales?|Whatever’s in that bag weighs exactly two loaves.|It’s a pair of walking shoes.|Heavy going, then.|Quite light on the way back. I sell the shoes uphill.',
      ],
      rumor: [
        'How much room have you got in that cart?|Can I take a parcel along with my bread?|One at a time. Pick the address on the map for your next stop.|And when I get there?|It goes right to the door. You get the coins.',
        'Fresh flowers today?|How do you spot the flowers for tea?|Look for a glow near the road. Tap the bloom as you pass.|Three leaves in a pot at camp, is that right?|Right. With a press, each new bloom gives you two.',
      ],
      home: [
        'How did your family keep track of orders?|Mum used to write the names in flour on the counter.|What happened when somebody sneezed?|Every once in a while the whole street got a surprise.|I might try that with my account book.',
        'How early did you open up at home?|Our first customer came at four, sharp.|On the way to work?|On the way to bed. He lit the street lamps.|I’d give him the warmest loaf. A light for a light.',
      ],
      tea: [
        'What’s the going rate for a slice of that cake?|A slice costs one good story. Two if you want the corner.|How about one with a very good ending?|Let’s hear the ending first.|She got the corner.',
        'That cup has a rather fine collar.|I baked a biscuit to fit round the rim.|For keeping the tea warm?|For keeping my hands warm. Try it.|Oh. I’ve just eaten the handle.',
      ],
    },
    23: {
      road: [
        'Is something missing from your pack?|I lost a wheel on that last bend.|Little yellow thing with a green stripe?|Yes! Which way did it go?|It’s in the wagon. I took it in part payment from a crow.',
        'How far have we come today?|Seventeen turns of the big wheel since the last stop.|That’s impossible. Have another look.|Seventeen turns since the little counter fell off.|Much better. My feet were about to ask for a recount.',
      ],
      rumor: [
        'Fancy a little extra income on the road?|What does that pin do besides look handsome?|It earns a coin at each new stage of the walk.|Even if we come round to the same place again?|Every stage. I’ve taken the scenic route ever since.',
        'What are you hunting for?|I’m missing a piece for a toy. Can I see the new stock?|Just tap the wagon by your coins. There’s a keepsake in each crate.|And if the piece I need is somewhere else?|Check again in a hundred and fifty meters.',
      ],
      home: [
        'How’s your niece getting on with that tool kit?|My niece has opened a repair shop for toys.|What does she charge?|A button for an arm or a leg. Advice is free.|Good. My bear has a lot on his mind.',
        'Where does a toymaker keep his mistakes?|At home we have a shelf for things that nearly worked.|How big a shelf?|We’ve just built a second one.|How did it go?|Well, it’s on the first one.',
      ],
      tea: [
        'What’s that noise when you stir?|I’ve tied a tiny bell to my spoon.|To tell us when the tea’s strong enough?|To tell me when somebody borrows the spoon.|There it goes. Pass the sugar.',
        'Why is there a little ladder in the jug?|That little ladder’s for the sugar mice.|Do they usually fall in?|Only the first one. The others learn by watching.|I’d better fish him out. My cup’s sweet enough.',
      ],
    },
  }

  // The little argument runs the same way round regardless of who starts it.
  const places = [
    'The mill’s stopped.|I can still see something going round.|A boy’s hung a hoop from one of the sails.|How many goes does he get?|He’s going round to ask his mum again.',
    'Did you feel a drop just then?|It’s raining under exactly one pine tree.|That squirrel on the top branch is shaking out its tail.|Should we warn the fox?|Too late. It’s raining under the fox now.',
    'The sea’s very busy today.|Look at the row of stones it left on the beach.|All the little ones are in front.|That’s so they can see.|What are they watching?|Us, by the look of things.',
    'There’s a pear in the road.|I’ve been following that pear for half a mile.|Is it going the right way?|It was, until we got to the bottom of the hill.|Better give it a lift from here.',
    'Where’s that heron gone?|See the reed with the bend in it?|That reed’s got knees.|Keep watching. It’s about to move.|I’ve been hearing that since breakfast.',
    'Did you find somewhere cool?|I stopped in the shade of a red rock.|Plenty of room at noon?|Just my nose. But by four the rest of me had arrived.|I do like a place that grows on you.',
    'Have you seen the fox’s tracks?|Two sets of paw prints in the snow up ahead.|Do you think we’ve got company?|One set going, one coming back.|Ah. Someone’s been checking on us.',
    'We seem to have picked up a bee.|There’s lavender in every pocket I own.|That explains the bee. What about the other six?|Oh, I opened the big pocket.|Shut it gently. We’re full.',
    'See that lantern in the bamboo?|It moves a little further up the cliff every time I look.|There’s a man on the path carrying it.|Well, that explains the first one.|The other hundred are still fireflies, I hope.',
    'I saw a boat turn over by the pier.|Which one, the blue one or the blue one underneath it?|The bottom one. There was a terrible splash.|Look over the edge. You’ll see who did it.|Oh. Someone’s got very wet paws.',
    'Is the kettle singing already?|That’s the bird in the cherry tree.|How do we tell when the tea is ready?|Watch the bird.|Oh. It’s fetched a cup.',
    'Who left all these little lamps on?|Take a look under that mushroom.|There’s a snail reading a book.|Best leave the light on, then.|At that speed it’ll be spring before the last page.',
    'Someone’s waving from that balloon.|Wave back!|I did. They dropped a parcel.|What’s inside?|My hat. I’ve been looking for it all morning.',
    'Have you had a turn with the telescope?|I found a little blue planet.|With a ring around it?|Two rings and a handle.|Would you mind taking your mug off the window ledge?',
  ]

  const extra = {
    road: [
      'How did that burr get on your collar?|I had a go at taking the shortcut.|Was it shorter?|By one sleeve, yes.',
      'There’s a stone in my boot.|Been there long?|Since the last bend. I’m trying to decide what to do.|If it’s coming any further it ought to take a turn walking.',
      'Do you set out before breakfast?|Sometimes. I never get very far.|Where do you stop?|Anywhere that smells like breakfast.',
      'How far do you reckon it is to the horizon?|A morning’s walk, surely.|I’ve been walking all day.|Well, you went and walked right past it.',
      'Why did we stop at that empty gate?|I was holding it open for the next person.|Who came through?|A little green beetle. Very well mannered.',
      'I took a picture of the fox on the path.|Can I see?|That orange smudge is the head. The long one’s the tail.|And that white bit?|The sandwich I thought I was holding.',
      'I picked up a stick the exact length of my stride.|What for?|To see how far I’d come.|And how far was it?|One stick. I got bored.',
      'My shadow got to camp before I did.|You’d think it could have put the kettle on.|It tried. I caught it reaching for the handle.|We’ll have to get it a shorter kettle.',
    ],
    home: [
      'What do you keep by the door at home?|A basket of slippers. Anybody staying gets a pair.|How do you get the right size?|We make friends with people who have the right feet.',
      'Is there a smell you’d take home from here?|Woodsmoke, I think.|Turn your scarf over.|Oh. Someone’s already packed it for me.',
      'Have you got a place to sit outside at home?|One step. The top one.|Room for company?|If somebody brings a cushion, we’ve got a bottom one too.',
      'Which window is yours at home?|The one with all the mismatched socks.|Hoping the missing ones will find their way back?|It worked once. A magpie brought the blue one home.',
      'Would you like to live in a house that had wheels?|I’d like a kitchen that followed me on walks.|Where would you put the garden?|In a little cart behind it. Just for the peas.',
      'I wonder if my chair remembers me.|It’ll know as soon as you sit down.|How so?|There’s a little dip in a chair that only fits one person.',
      'How do you know it’s Sunday back home?|The cat gets up first.|And the rest of the week?|We feed him before he has to come looking for us.',
      'The first thing I do when I get home is take off my boots.|I like to stand by the door for a minute.|Let the dust settle?|Listen to everybody trying to hide the welcome cake.',
    ],
    tea: [
      'Is that my cup or yours?|I’ve put honey in mine.|They’re both sweet.|Then I’m afraid they’re both mine.',
      'Who takes the last drop?|Leave it in the bottom for a wish.|What did you wish for?|Another pot. I like to give a wish a fighting chance.',
      'Hang on. There’s a leaf in your cup.|It looks just like a little boat.|Turn the cup sideways.|Now it looks like a little boat in trouble.',
      'How long do you leave the tea to steep?|Until I can hold the cup in both hands.|Even in winter?|Then I never let go of it.',
      'Where did you learn to pour like that?|I started with an empty pot.|And then?|I got very good at pouring into a saucer.',
      'What do you see in the tea leaves?|A long road. A turn to the left. A dark shape at the end.|A bear?|Could be. Or a soggy bit of toast.',
      'What’s that tiny cup for?|I like to feel I’ve had six cups of tea.|May I try?|You just did. That was two.',
      'Save that last sip until the fire burns low.|Does it taste better then?|We’ll have to wait and see.|Good. I was looking for an excuse to stay.',
    ],
    rumor: [
      'Can you really send a parcel anywhere?|Read the label first. It has a place and a price.|What if I take a detour?|Take three. There’s no hurry with a parcel.',
      'The fox has been digging in the satchel.|Found two of the same thing, did it?|Yes. What do we do with a spare?|Take it to the wagon. A spare is worth two coins.',
      'Do we have to wait by the road for the wagon?|Tap the little wagon by the coins. It’s open at camp too.|Even at this hour?|Especially at this hour. There’s tea in the tin.',
      'Any news about the next stretch?|Check the map. You can pick the next stop before we get there.|How long is a stretch?|Three hundred meters. Less if you’ve started already.',
      'How do you earn coins with both hands in your pockets?|Get a courier pin at the wagon. One coin for each new stage.|What do I do with the coins?|First thing I’d do is get bigger pockets.',
      'What makes that pack rattle?|A bead for each place where you’ve picked a flower.|What do you do with the leaves?|Brew three at camp. Or save them for a rainy day.',
      'What if we’ve already been there?|The envelopes can have different stories the next time.|And if it’s one we know?|Try the other answer. See what comes of it.',
      'What’s the best way to bring a little light along?|Look at the lanterns in the wagon.|Does it matter which glass I get?|Only if you plan to argue with the fox about colors.',
    ],
  }

  // These lines mention a specific decision only if it is still in the field log.
  const memories = {
    ivo: [
      'I drew a fox sneeze for the meadow on my map.|How do you draw a sneeze?|A small explosion. The whiskers took ages.|Hold the page still. I think another one’s coming.',
      'I marked the edge of the meadow with a little bell.|What if your gran can’t see it?|She can hear that bell from further away than I can.|I’ll let her know the next time I lose my keys.',
    ],
    'ivo-nose': [
      'I put two nostrils on my map of the coast.|For the smell of salt?|For the sound of the sea breathing through stones.|I’d add a handkerchief for high tide.',
      'I left a space on the map just before the wave breaks.|How big a space?|About as long as we can sit here without talking.|Oh. I’ve made it smaller.',
    ],
    'ivo-bell': [
      'A gull made off with my pencil while I was drawing a gull.|How far did you get?|Just the beak.|It ought to have waited for the wings.',
      'We drew the sound of a buoy in the sand. A little wobble under a bell.|Did the sea like it?|It took the drawing with it.|First sale of the season.',
    ],
    'ivo-breath': [
      'Gran folded the coast of my map into a boat.|Where did she put the sail?|Right over the town. A little square of handkerchief.|The washing’s out, then.',
      'Gran laughed so hard in the fen the frogs stopped singing.|Did they start up again?|We had a little clay one to lead them in.|Good to have a spare frog.',
    ],
    'ivo-pause': [
      'There are two boots on the edge of my map now.|Is that where the sand starts?|That’s where Gran could hear our feet over the waves.|I’d like to visit that bit barefoot.',
      'I nearly put a frog on my map of the fen.|Surely there are frogs in the fen?|This one was made of clay. And it was in Gran’s hand.|I’d put her on the map instead.',
    ],
    'ivo-gulls': [
      'A gull returned a pencil to me half as long as the one it took.|Whose work do you think it was doing?|Wanted to draw the coast from above, I expect.|I hope it sends a copy.',
      'Gran signed my map at last. The gull got our lunch.|What did the rest of you get?|A medal made out of a cattail.|Quite an honor. Hard to pin on a gull, though.',
    ],
    'ivo-buoy': [
      'Gran can play the sound of home on a clay frog.|Is it a tune I’d know?|More of a wheeze, really.|Ah. I think I know the second verse.',
      'Gran drew a crooked little line for the sound of me coming home.|Do you walk crooked?|It’s the latch on the gate. I’m the only one who lifts it twice.|Once for you, once for the fox.',
    ],
    nell: [
      'I tried a pine cone on my bread roof. Perfect little tiles.|How many tiles to a loaf?|Depends on how hungry I am when they come out.|Better bake a few spares for the porch.',
      'I held a bit of amber in the window of my bread house.|What did you see?|The kitchen on a winter morning, clear as day.|I’d keep that light on.',
    ],
    'nell-roof': [
      'Honey holds a bread roof on beautifully.|What do you do about the bees?|Leave the back door open.|They’ll help with the washing up.',
      'I made a tiny copy of my brother riding a slice of pear.|How did you get him to stay on?|A dab of icing on the seat of his trousers.|I hope the real one got a slice.',
    ],
    'nell-light': [
      'I sliced a pear so thin you could see the oven light through it.|Did it make a good window?|A lovely one. Though it did smell better than glass.|I suppose that saves on window cleaning.',
      'I had to lock a house in a tin to protect a window made of sugar.|A rough stretch of road?|A long stretch between meals.|Best give somebody else the key.',
    ],
    'nell-honey': [
      'My brother tried on the little mitten I made for the chimney.|A good fit?|On the tip of his little finger.|Now you only need nine more.',
      'My brother held the bread up to show me the view from our old bed.|Could you see the snow?|Every bit of it through one little hole.|That’s a very well placed hole.',
    ],
    'nell-tray': [
      'We went downhill on trays. Had to pull a friend out of the snow.|Did you get the tray back?|Yes. We baked biscuits on it the next morning.|I’d keep an eye on them near the edge.',
      'We slid round a bend on trays and left a friend with a compass.|Could they find you with it?|Sure. All the tracks led downhill.|With a good strong smell of supper at the bottom.',
    ],
    'nell-pear': [
      'My brother ate the kitchen window and the pass appeared behind it.|A mountain view for breakfast?|A whole ridge, from one crumb to the next.|I’ll have whatever he’s having.',
      'We sifted sugar through a window and it snowed in the bread house.|How much snow?|Enough to keep three people busy with their spoons.|Hard work, clearing a whole house.',
    ],
    'nell-key': [
      'The sugar window cast a gold patch on the wall.|Did it warm the room?|My brother hung a tiny mitten there to dry.|That’s warm enough.',
      'My brother found a compass under the false bottom of our old tin.|What else did you hide in there?|I’m saving that for next winter.|I’ll bring the tin opener.',
    ],
    otto: [
      'A curl of sea glass gave me the idea for my little wave.|Do you wind it up?|One turn of a handle and the sea comes in.|I’d better get my socks off.',
      'I heard the whole sea in a shell the other day.|Did you get it down on paper?|Every curve. It took four pages.|An ocean in four pages is pretty good going.',
    ],
    'otto-wave': [
      'It took a very particular stone to bring my little wave back.|How did you choose it?|By weight. Too heavy and the beach disappears.|Too light and you’ve built a desert.',
      'I put a brass lizard in charge of a beach on wheels.|Does it steer?|It points the way with its nose.|I know a fox with much the same approach.',
    ],
    'otto-shell': [
      'I put sand in a wooden shell to make the sound of a wave.|Any trouble with the tide?|One striped pebble kept rattling. We got it out.|I think that’s called dredging.',
      'My little sea needed a clay cliff for the sound to bounce off.|How many echoes did you get?|One and a bit.|I’d like to hear the bit.',
    ],
    'otto-stone': [
      'We gave my niece’s little sea a silver moon.|Does it bring the tide in?|It gets a little help from a hand under the table.|I’ve always wondered how that worked.',
      'We tried pouring a tide from a tiny teapot.|How deep did it get?|Right to the rim of the saucer.|I hope you moved the sugar to higher ground.',
    ],
    'otto-wheels': [
      'The beach sailed into a hedge and came back smelling of lavender.|Was there much damage?|A bent axle and three sleepy bees.|Sounds more like a holiday.',
      'I waited eleven cups of tea for a runaway sea to come home.|Eleven cups?|The pot was the size of my thumb.|Oh. I was wondering how you got up.',
    ],
    'otto-sand': [
      'My niece put lavender in a shell so her beach would smell like home.|I thought a beach should smell of salt.|She’s got that covered too.|A little salt in the sand?|A pretzel under the pier.',
      'We told my niece about breakfast on the pier. Out came the doll’s tea set.|Did you all fit at the table?|Only our elbows.|That’s the best part of a breakfast table anyway.',
    ],
    'otto-cliff': [
      'We planted lavender between the tiles on my niece’s little cliff.|Is it a big garden?|Just big enough for a toy fox.|Perfect. No room for weeds.',
      'My niece pinned a silver moon over a toy fox on a cliff.|What about our fox?|She thought of that. There was a second moon.|I’ll sleep better knowing that.',
    ],
  }

  const authors = ['ivo', 'nell', 'otto']
  const prompts = [
    'What’s new on the sound map?',
    'What’s the latest from your bakery?',
    'How are things at the toy bench?',
  ]

  // The speaker who owns a memory must be the one who tells it. Only use
  // journal IDs and choices, never the contents of a letter or a player name.
  function recall(s, a, b, offset) {
    for (const e of s.entries || []) {
      if (e.type !== 'story' || !Object.hasOwn(memories, e.id)) continue
      const who = authors.indexOf(e.id.split('-')[0])
      if (who !== a && who !== b) continue
      const text = memories[e.id][e.i]
      if (!text || offset-- > 0) continue
      return (who === a ? text : prompts[who] + '|' + text).split('|')
    }
  }

  const souvenirs = [
    ['the beat of the windmill sails', 'a blue flower', 'a paper windmill', 'a sack of good flour'],
    [
      'a squirrel cracking a nutshell',
      'a pine cone for printing patterns',
      'a bit of pine',
      'a pot of resin',
    ],
    [
      'the sound of a wave going out',
      'a pinch of sea salt',
      'a smooth bit of driftwood',
      'a roll of sea charts',
    ],
    ['the thump of a falling pear', 'a good baking pear', 'a piece of pear wood', 'a jar of jam'],
    ['the low note in the frog chorus', 'a sprig of water mint', 'a hollow reed', 'a woven mat'],
    ['the little echo under a rock', 'a clay tile for the oven', 'a handful of red clay', 'a sun tile'],
    ['the first crunch in new snow', 'a recipe for hot buns', 'a sketch of a sled', 'a pair of mittens'],
    [
      'the hum of a sleepy bee',
      'a dried lavender flower',
      'a piece of violet ribbon',
      'a bottle of purple ink',
    ],
    ['the clack of bamboo in the wind', 'a bamboo steamer', 'a folded paper bird', 'a red lantern'],
    ['the creaking of the pier', 'a recipe from a boat cook', 'a cork float', 'a packet of lotus seeds'],
    ['the rattle of a tea lid', 'a spoonful of fresh tea', 'a bell for a toy bird', 'a basket of tea'],
    ['the drip under a mushroom', 'a pattern for a sugar cap', 'a lamp for a dollhouse', 'a spore print'],
    [
      'the hiss of a balloon',
      'a handful of sunflower seeds',
      'a scrap of balloon silk',
      'a striped ribbon',
    ],
    ['a dome turning at dusk', 'a star-shaped cutter', 'a tiny brass lens', 'a piece of blue quartz'],
  ]
  function souvenir(s, a, b) {
    const r = s.trail?.at(-2) ?? s.current ?? 0
    const place = typeof Journey === 'undefined' ? 'the road' : Journey.regions[r][0]
    return [
      [
        'I’ve promised Gran another sound.',
        'My brother’s asked for something to keep in the kitchen.',
        'My niece wants a present small enough to hide in her hand.',
        'I’ve got an empty spot in the wagon window.',
      ][a],
      'How about something from ' + place + '?',
      'I had ' + souvenirs[r][a] + ' in mind.',
      [
        'I can hear the story that goes with it already.',
        'Bring it round sometime. I’d love that in my kitchen.',
        'I could make you a little box for it.',
        'No price tag on that one, I take it.',
      ][b],
    ]
  }

  function letters(a, b) {
    return [
      [
        'I had a note from Gran.',
        'My brother sent a letter. I found it under the bread knife.',
        'A letter from my niece came in a matchbox.',
        'Somebody slipped a note under the wagon door.',
      ][a],
      [
        'Read it aloud. I’ll try to guess the handwriting.',
        'Good news, I hope?',
        'How many pages?',
        'No bill inside, I hope?',
      ][b],
      [
        'Just one line. She wants a map of the house to help her find her glasses.',
        'One little sketch of a pie. I think it’s a request.',
        'All of one word. ‘Bigger.’ I sent her a very small cupboard.',
        'One sheet with a shopping list. Signed with a paw print.',
      ][a],
      [
        'I think I know just the voice to read that in.',
        'Sounds like a job for tomorrow morning.',
        'You’ll want a very sharp pencil for the reply.',
        'I’ve got a stamp you can use.',
      ][b],
    ]
  }

  function welcome(s, a, b) {
    const again = s.visits?.[b] > 1
    return [
      (again ? 'I’ve saved your place. ' : 'Come and sit here. ') +
        [
          'Best spot for listening.',
          'Warm side of the oven.',
          'Mind the wood shavings.',
          'Plenty of room by the wagon.',
        ][a],
      [
        'I can hear the fire talking to itself.',
        'I’ve brought a loaf that’s still warm.',
        'I’ve got a little wooden bird to keep us company.',
        'I’ve been saving a jar of peaches for this.',
      ][b],
      again ? 'It’s good to see you back at this fire.' : 'Think you’ll be passing this way again?',
      [
        'I’ll know it by the crackle.',
        'Save a place for me and a place for the bread.',
        'Next time I’ll bring a bird that sings.',
        'Try keeping a wagon away from a good fire.',
      ][b],
    ]
  }

  function guessing(a, b) {
    return [
      [
        'Can you hear that rustling?',
        'Where did the end of my loaf go?',
        'Has anybody seen a little wooden bone?',
        'One of my red ribbons is missing.',
      ][a],
      [
        'I heard a paw on the other side of that bag.',
        'I’d ask the owner of that orange tail.',
        'See the tip of that tail sticking out?',
        'I’d check the bag with a pair of ears.',
      ][b],
      [
        'Yes. Someone’s trying very hard to be quiet.',
        'There’s the culprit. Right up to the ears in flour.',
        'Found it. The fox is sitting on it.',
        'There it is. Very fetching against that fur.',
      ][a],
      [
        'I’ll put a little paw print here on the map.',
        'I’ll fetch a biscuit and we’ll try a swap.',
        'I’ll make a tiny sign for that spot. Beware of fox.',
        'I know a good lookout when I see one. That fox is hired.',
      ][b],
    ]
  }

  function tea(s, a, b, slot) {
    if (slot === 3)
      return [
        [
          'Can I play you a tune on the cups?',
          'Will you try my little honey cakes?',
          'Can I show you a trick with two teaspoons?',
          'Shall we try a drop of pear syrup?',
        ][a],
        [
          'Go on. I’m all ears.',
          'Anything to give the kettle time to boil.',
          'Yes, but give me a moment to set this cup down.',
          'As long as we all get a turn.',
        ][b],
        [
          'It sounds better if we drink half the tea first.',
          'Have the one shaped like a paw print. I had help choosing the pattern.',
          'Watch the handles. They turn into a pair of ears.',
          'Just a drop. That’s enough to make the whole pot smell of pears.',
        ][a],
        [
          'I’ll have to tell Gran about this.',
          'That’s going in the book. Right after the gingerbread.',
          'My niece is going to insist we do that every day.',
          'And there I was, thinking I’d seen every trick in the tea trade.',
        ][b],
      ]
    if (slot === 8) {
      const pots = s.tea || 0
      return [
        pots > 1 ? 'That makes ' + pots + ' pots of tea at camp.' : 'That first sip is the best one.',
        [
          'You can hear the camp go quiet.',
          'I always save the heel of the loaf for this.',
          'I’ve worn the paint off my cup already.',
          'We’ll need a bigger tin soon.',
        ][b],
        'Who’s on washing up?',
        [
          'I’ll do it. I like the little clink at the end.',
          'Leave it to me. I’ve already got my sleeves rolled up.',
          'The fox volunteered. I’ll give them a second wash.',
          'I’ll swap you two plates for that tricky little spout.',
        ][a],
      ]
    }
    return [
      'What’s your trick for a good pot of tea?',
      [
        'Listen for the rattle of the lid. Then count to ten.',
        'Warm the cups. Cold china’s greedy for heat.',
        'Make a little stand to keep the pot level.',
        'Start with three leaves. Keep a tin handy in the wagon.',
      ][b],
      s.press
        ? 'The flower press will keep us in leaves. Two for each bloom now.'
        : 'We’d better pick a few flowers for the next pot.',
      [
        'First one to spot a glow, whistle.',
        'I’ll bring along something for dipping.',
        'I’ll see about a little basket for the leaves.',
        'I’m setting aside a tin in case it rains.',
      ][b],
    ]
  }

  function rumor(s, a, b, slot) {
    const road = typeof Journey === 'undefined' ? null : Journey
    if (slot === 3 && road) {
      const next = road.region(s, s.leg + 1)
      return [
        [
          'Where should I start my next page?',
          'Where are we wheeling the oven next?',
          'Where’s the next stop?',
          'Which way do we point the wagon?',
        ][a],
        road.regions[next][0] + '. Look for ' + road.flowers[next] + ' by the road.',
        'And if we miss the first one?',
        'Look for the next glow. Tap it as you pass.',
      ]
    }
    if (slot === 8 && road && s.parcel)
      return [
        'Where’s that parcel headed?',
        'It’s going to ' + road.regions[s.parcel.to][0] + '. We can pick it on the map.',
        'How much for the trip?',
        s.parcel.pay + ' coins on arrival. I’ve got a pocket ready.',
      ]
    if (slot === 8)
      return [
        [
          'Any word on parcels at the wagon?',
          'Could I take a parcel along with my bread?',
          'Any room on the road for a small box?',
          'Any hands free to carry a parcel?',
        ][a],
        'The wagon has a fresh delivery every hundred and fifty meters.',
        'Can it come back if there’s a change of plan?',
        'Of course. Just hand it back at the wagon.',
      ]
    if (s.trades)
      return [
        'How’s business at the wagon?',
        s.trades === 1
          ? 'First trade in the book. I can still smell the ink.'
          : s.trades + ' trades and counting. There’s ink on every finger.',
        'How much for an extra keepsake?',
        'Sell a spare for two coins. Your last one stays in your pocket.',
      ]
    return [
      'What’s a good first buy at the wagon?',
      [
        'I’d get a lantern. A bit of light helps when I’m drawing at night.',
        'Two coins will buy a tin of tea. Enough for a whole pot.',
        'I’d try a keepsake from the wagon. Five coins apiece.',
        'The flower press costs eight coins. A bloom yields twice the tea.',
      ][b],
      'And if somebody’s a little short?',
      'Each story puts a coin in your pocket.',
    ]
  }

  function turns(s, guests, topic, sequence) {
    const [a, b] = guests
    const first = Math.min(a, b)
    const index = (s.seed || 0) + 11 * a + 19 * b + sequence
    // Thirteen positions keep the three-topic camp rotation and seven-step
    // offsets between camps from repeatedly landing on the same exchanges.
    const slot = index % 13
    const scene = (script) => script.split('|').slice(first === a ? 1 : 0)
    if (slot === 0 || slot === 6) {
      const scripts = duets[String(first) + Math.max(a, b)][topic]
      return scene(scripts[slot ? 1 : 0])
    }
    const short = [1, 2, 4, 5, 7, 9, 10, 12].indexOf(slot)
    if (short >= 0) return extra[topic][short].split('|')
    if (topic === 'tea') return tea(s, a, b, slot)
    if (topic === 'rumor') return rumor(s, a, b, slot)
    if (topic === 'road') {
      if (slot === 3) return places[s.current || 0].split('|')
      if (slot === 8) return guessing(a, b)
      return recall(s, a, b, 0) || letters(a, b)
    }
    if (slot === 3) return souvenir(s, a, b)
    if (slot === 8) return welcome(s, a, b)
    return (
      recall(s, a, b, 1) || [
        'What’s the first thing you do when you get home?',
        [
          'Put the kettle on for Gran. She knows my knock on the lid.',
          'Hang up the apron. Pick it up again because I left the key in it.',
          'Go down on my knees and look under the dresser.',
          'Give the wagon a good long rest in the shade.',
        ][b],
        [
          'I can almost hear it.',
          'Every time?',
          'Looking for a lost toy?',
          'What do you do while it rests?',
        ][b],
        [
          'Two taps. Then I wait for the third from upstairs.',
          'Every time. I’m sewing the pocket shut tomorrow.',
          'Tiny wheels. I’ve got nearly enough for a train.',
          'I sit in the shade with it. We go everywhere together.',
        ][b],
      ]
    )
  }
  return { turns }
})()
