// Each act includes a way into the scene if the previous ticket was skipped.
export const bills = [
  {
    id: "high-wire",
    name: "The Pocket High Wire",
    intro: "Two fingers, one pencil line and a very small audience. Can you land the final pose?",
    group: false,
    acts: [
      { theme: 2, title: "Rig the wire", tip: "Draw a line between two little platforms on paper. Add three stars along the wire and a row of tiny faces underneath.", minutes: 2 },
      { theme: 1, title: "Cross on tiptoe", tip: "Walk two fingers along your wire or the edge of a page. At each star, or every third step, balance on one fingertip for a beat.", minutes: 1 },
      { theme: 0, title: "Catch the finale", tip: "Pose your fingers on the landing platform or a book corner. Frame the finish from the crowd's point of view with a camera or your other hand. Give a tiny bow.", minutes: 2 }
    ]
  },
  {
    id: "cup-storm",
    name: "Storm in a Teacup",
    intro: "Bring a whole rainstorm through the big top with an empty cup and a fingertip.",
    group: false,
    acts: [
      { theme: 3, title: "Scout the sky", tip: "Look out a window or recall a storm. Pick two clues that rain is coming, like leaves turning over and the light fading. Decide which happens first.", minutes: 2 },
      { theme: 1, title: "Summon the rain", tip: "Mime your two weather clues, or sway like a tree. Tap a desk slowly, then faster. Move the taps onto an empty cup for the downpour.", minutes: 1 },
      { theme: 5, title: "Drop the last drop", tip: "Bring back the rain taps on a cup or desk. Leave longer gaps until the very last drop. Listen for the first real sound to take its place.", minutes: 1 }
    ]
  },
  {
    id: "borrowed-voices",
    name: "The Talking Props",
    intro: "A line of print has escaped its page. Two things on your desk are fighting over who gets to say it.",
    group: false,
    acts: [
      { theme: 4, title: "Steal a line", tip: "Read a few words from a box, a book or a label. Pick the line that would sound funniest if someone whispered it as a great secret.", minutes: 2 },
      { theme: 2, title: "Write the dispute", tip: "Cast two objects. Give one your secret line or the words 'Keep dry.' Give the other a reason to disagree in six words or fewer.", minutes: 3 },
      { theme: 1, title: "Throw your voice", tip: "Make the two props bob as they trade lines. Try a pen saying 'Keep dry' and a cup saying 'But I live for rain!' Swap their voices for the encore.", minutes: 2 }
    ]
  },
  {
    id: "button-eclipse",
    name: "The Button Eclipse",
    intro: "Stage a once-in-a-century sky show on a sheet of paper, then discover who came to watch.",
    group: false,
    acts: [
      { theme: 3, title: "Draw a tiny sun", tip: "Trace a round object on paper. Draw short rays outside the circle and a tiny hill below. Imagine how the hill would look at noon.", minutes: 2 },
      { theme: 0, title: "Slide in the moon", tip: "Slide a button or paper moon over the sun or a yellow paper circle. Frame three views from above as it enters, covers the sun and leaves. Sketches work too.", minutes: 3 },
      { theme: 2, title: "Reveal a witness", tip: "Add an animal on the hill or beneath a quick sketch of the eclipse. Write its one-line review of the moment the sun came back.", minutes: 2 }
    ]
  },
  {
    id: "runaway-hat",
    name: "The Runaway Hat",
    intro: "A gust sends the ringmaster's hat on a wild trip. One twist of the map brings it home.",
    group: false,
    acts: [
      { theme: 1, title: "Chase the hat", tip: "Draw a dot for the circus tent. Sweep a pencil away in one big wandering loop, crossing the line twice before landing a little hat at the far end.", minutes: 1 },
      { theme: 2, title: "Mark the mishaps", tip: "Label two crossings on your trail, or draw a quick zigzag and label two bends. Invent hazards only a hat would fear, like a hungry coat hook.", minutes: 3 },
      { theme: 4, title: "Read it backward", tip: "Turn the map upside down. Trace the hat's route home and read each hazard as a shortcut. If your map is blank, draw a coat hook that can fling the hat home. Finish with a flourish.", minutes: 2 }
    ]
  },
  {
    id: "five-petals",
    name: "The Five-Petal Fan",
    intro: "Grow a paper garden from the outline of your hand. One flower gets a secret passenger.",
    group: false,
    acts: [
      { theme: 3, title: "Plant five stems", tip: "Trace a hand on paper or draw five tall loops. Think of five different flowers and give each fingertip a bloom of its own.", minutes: 3 },
      { theme: 2, title: "Hide a beetle", tip: "Add a tiny striped beetle inside one bloom or a flower you draw now. Repeat its stripes on a few petals so it blends in. Give it a grand stage name.", minutes: 2 },
      { theme: 5, title: "Open the garden", tip: "Cover your paper garden or imagine one beneath your hand. Lift one finger at a time to reveal the blooms. Pick a spot for the hidden beetle and whisper its name as it appears.", minutes: 1 }
    ]
  },
  {
    id: "paper-oracle",
    name: "The Paper Oracle",
    intro: "Ask a hat full of paper slips to cast the star of tonight's impossible stunt.",
    group: false,
    acts: [
      { theme: 2, title: "Cast three stars", tip: "Write the names of three objects within reach on separate scraps. Fold them the same way and mix them in a hat or a cupped hand.", minutes: 2 },
      { theme: 4, title: "Read the prophecy", tip: "Pick a slip or the nearest object. Read its name in the sentence 'Tonight, the great ___ will fly.' Invent a title grand enough for this airborne star.", minutes: 1 },
      { theme: 1, title: "Fly the star", tip: "Introduce your chosen object or a pencil by its grand title. Leave it on the table and mime the scenery rushing past. Make the landing spectacularly slow.", minutes: 2 }
    ]
  },
  {
    id: "missing-prop",
    name: "The Vanishing Set",
    intro: "A tiny stage disappears piece by piece. Find out how much of it you can put back from memory.",
    group: false,
    acts: [
      { theme: 0, title: "Set five props", tip: "Make a scene with five small objects. Take a photo from above or sketch their positions. Include a sneaky detail, like a pencil pointing left.", minutes: 3 },
      { theme: 5, title: "Clear the ring", tip: "Study the scene or a row of five nearby items. Give each position a silly name to help you remember it. Look away from the picture and gently mix up the props.", minutes: 2 },
      { theme: 1, title: "Rebuild the set", tip: "Recreate the scene from memory. If it's still intact, turn one prop around and mix up two others first. Check the picture or your memory. Bow once per correct spot.", minutes: 2 }
    ]
  },
  {
    id: "folded-beast",
    name: "The Folded Beast",
    intro: "Pass one folded sheet around the troupe. Even its artists won't know what creature is about to emerge.",
    group: true,
    acts: [
      { theme: 2, title: "Draw a head", tip: "Fold a sheet into three panels. The first artist draws a head on top, extends two neck lines onto the middle panel and folds the head out of sight. Pass it on.", minutes: 3 },
      { theme: 3, title: "Borrow a body", tip: "The next artist starts at the two lines or draws a fresh pair. Add the body of a real animal. Let two lines peek onto the last panel, hide the body and pass it on.", minutes: 3 },
      { theme: 1, title: "Make it strut", tip: "The next artist adds feet and opens the sheet. Fill any blank panel with a quick doodle. One player invents the creature's walk and everyone copies it with their fingers.", minutes: 3 }
    ]
  },
  {
    id: "human-clock",
    name: "The Living Clock",
    intro: "Wind up a clock with a different sound for every gear. One player holds the key to the whole machine.",
    group: true,
    acts: [
      { theme: 5, title: "Tune the gears", tip: "Take turns making a quiet repeating sound, like a tap or a hum. Each new player adds a different sound. Listen for a gap where it fits.", minutes: 2 },
      { theme: 1, title: "Turn the key", tip: "One player turns an imaginary key and points to each gear in turn. Start your sound, or a soft tick, when chosen. An open palm freezes all the gears.", minutes: 2 },
      { theme: 1, title: "Break the clock", tip: "Choose a new conductor. Start the ticking again. The conductor secretly changes speed halfway through and the gears try to follow. Strike midnight together with one soft clap.", minutes: 2 }
    ]
  },
  {
    id: "odd-auction",
    name: "The Odd Auction",
    intro: "Sell an ordinary object to a very particular animal. The winning bid has to fit its paws.",
    group: true,
    acts: [
      { theme: 3, title: "Choose a buyer", tip: "One player becomes an animal with a practical problem. Tell the sellers your species and your problem, like a squirrel who keeps losing acorns.", minutes: 2 },
      { theme: 2, title: "Pitch a gadget", tip: "Each seller picks a nearby object and gives it a new name and a purpose for the buyer. Use a forgetful squirrel if you need a customer. Make two pitches if playing as a pair.", minutes: 3 },
      { theme: 1, title: "Seal the sale", tip: "The buyer picks a gadget or a spare cup. Mime using it with paws, wings or a beak. Sellers call out one unexpected side effect. The buyer decides if the sale still stands.", minutes: 2 }
    ]
  },
  {
    id: "snail-derby",
    name: "The Snail Derby",
    intro: "Two finger snails compete for last place. The crowd gets a play-by-play of every tiny advance.",
    group: true,
    acts: [
      { theme: 2, title: "Name the racers", tip: "Two players each name a finger snail and give it a ridiculous racing record. The others invent a track name and a prize. In a pair, share those jobs.", minutes: 2 },
      { theme: 1, title: "Race in reverse", tip: "Two racers each inch a finger across a sheet of paper. Keep moving. The last to finish wins. Everyone else, or the racers themselves, narrates each dramatic moment.", minutes: 2 },
      { theme: 4, title: "Read the results", tip: "A reporter writes and reads a breathless headline for the slowest snail. If the race was canceled, announce a tie. Each racer gives a three-word acceptance speech.", minutes: 2 }
    ]
  },
  {
    id: "lost-cue",
    name: "The Lost Cue",
    intro: "A silent message travels around the ring. See what the last performer thinks the first one ordered.",
    group: true,
    acts: [
      { theme: 2, title: "Write a secret cue", tip: "The director privately writes a silly instruction with an action and a prop, like 'Teach a spoon to dance.' Fold the note so the cast can't see it.", minutes: 1 },
      { theme: 1, title: "Pass the mime", tip: "The director mimes the cue or an invented trick for one person. Others look away. Each viewer repeats what they saw for the next player without speaking.", minutes: 3 },
      { theme: 4, title: "Reveal the order", tip: "The last viewer guesses the cue. If nobody saw it, give them a quick mime now. The director reads the original aloud. Perform the guessed version together as the encore.", minutes: 2 }
    ]
  },
  {
    id: "poster-press",
    name: "The Poster Press",
    intro: "Pair a chance headline with an impossible cast photo and sell the show in one breath.",
    group: true,
    acts: [
      { theme: 4, title: "Hunt for type", tip: "Each player finds one exciting word on a book cover or package. Read them in different orders until the troupe agrees on a show title.", minutes: 2 },
      { theme: 0, title: "Pose the cast", tip: "One player frames a tabletop poster for the title or 'The Great Escape.' Everyone else poses an object as a star. Take a photo of the objects or sketch the scene.", minutes: 3 },
      { theme: 2, title: "Sell the show", tip: "Each player adds up to three words to a slogan for the poster or an imaginary cast of runaway spoons. The last player reads the whole pitch in a carnival voice.", minutes: 2 }
    ]
  },
  {
    id: "firefly",
    name: "The Last Firefly",
    intro: "Guide a firefly home through an imaginary forest using only tiny sounds and a paper map.",
    group: true,
    acts: [
      { theme: 3, title: "Map the forest", tip: "Draw a big square with a tree in one corner. Each player adds a pond, a fern or another landmark. Pick a home for the firefly and a starting point across the map.", minutes: 3 },
      { theme: 5, title: "Invent the calls", tip: "One player is the firefly. The guides invent soft calls for left, right, up and down on the map. Try a click for left and two clicks for right. Practice together.", minutes: 2 },
      { theme: 1, title: "Fly by sound", tip: "Move a fingertip toward home on the map or the far corner of a page. Guides take turns giving calls or humming while you move the right way. At home, everyone opens a hand like a flash.", minutes: 3 }
    ]
  },
  {
    id: "encore-box",
    name: "The Encore Box",
    intro: "Pass an invisible box from hand to hand. Its weight, size and contents keep changing.",
    group: true,
    acts: [
      { theme: 1, title: "Pass the parcel", tip: "The first player mimes handing over a tiny box. Each receiver copies its size and weight, changes one of them and passes it on. Go around twice.", minutes: 2 },
      { theme: 2, title: "Guess the cargo", tip: "Each player secretly writes or draws what could be inside the final box. If you need a box, imagine one as small as a pea and as heavy as a piano.", minutes: 2 },
      { theme: 1, title: "Open the box", tip: "The last receiver opens the box. Take turns acting out your cargo or a surprise you invent on the spot. The others guess, then everyone mimes squeezing back into the box for a final freeze.", minutes: 3 }
    ]
  },
  {
    id: "fox-pocket",
    name: "The Fox's Pocket",
    intro: "A paper fox claims it can swallow a star. Build the trick and catch the exact moment it vanishes.",
    group: false,
    acts: [
      { theme: 2, title: "Fit a magic coat", tip: "Fold the bottom third of a page up like a flap. Draw a fox above the fold and a big coat pocket on the front of the flap.", minutes: 2 },
      { theme: 1, title: "Feed it a star", tip: "Open the flap, or make one on a fresh page. Draw a star on the part the flap covers. Practice opening and closing the pocket with one finger.", minutes: 2 },
      { theme: 0, title: "Catch the trick", tip: "Hide a drawn star under the flap or a slip of paper. Frame two views from the same spot, one with the star and one without. Flip between the pictures or sketches for an instant vanish.", minutes: 3 }
    ]
  },
  {
    id: "brass-rabbit",
    name: "Brass Rabbit Radio",
    intro: "Rabbit's horn has picked up a strange broadcast. Follow the sounds until a visitor answers.",
    group: false,
    acts: [
      { theme: 5, title: "Search the dial", tip: "Cup a hand behind one ear to make a horn like Rabbit's. Listen in three directions and choose the faintest sound you can pick out.", minutes: 1 },
      { theme: 3, title: "Meet the caller", tip: "Imagine the faint sound or a soft rustle comes from a tiny creature. Decide how it makes the sound, where it nests and why it called the radio station.", minutes: 2 },
      { theme: 2, title: "Host the hotline", tip: "Write a two-line radio interview. Rabbit asks the caller one question. Your creature, or a moth looking for a lamp, answers with its sound tucked into the sentence.", minutes: 3 }
    ]
  },
  {
    id: "bear-print",
    name: "Bear's Drum Press",
    intro: "Bear lost the drum score. Turn the nearest bit of print into a rhythm only your paws can play.",
    group: false,
    acts: [
      { theme: 4, title: "Pick six beats", tip: "Read a label or a line of prose. Pick six words in a row, then count the letters in each. Bear needs at least one short word and one long one.", minutes: 2 },
      { theme: 2, title: "Ink the score", tip: "Copy your six words or use 'A sleepy bear finds two drums.' Mark words of up to three letters with a dot and longer ones with a paw print.", minutes: 2 },
      { theme: 1, title: "Drum the news", tip: "Tap a fingertip for each dot and pat your lap for each paw. Try dot, paw, paw, paw, dot, paw if you need a score. Repeat the pattern while growling the words in your best bear voice.", minutes: 2 }
    ]
  },
  {
    id: "moon-studio",
    name: "Moon for Hire",
    intro: "The moon wants a new job. Make three tiny portraits to prove it can do more than shine.",
    group: false,
    acts: [
      { theme: 3, title: "Pick a moon", tip: "Recall a night sky you like. Sketch the moon as you remember it, full or thin as a smile. Draw it twice more with plenty of space around each copy.", minutes: 2 },
      { theme: 0, title: "Recast the moon", tip: "Add just three lines around each of your moons or three quick circles. Turn one into a face, one into a vehicle and one into a snack. Frame all three in a row.", minutes: 3 },
      { theme: 2, title: "Offer it a job", tip: "Pick the moon's most convincing role, or picture it as a wheel. Write a job offer that explains what the moon will do and how it gets paid on cloudy nights.", minutes: 2 }
    ]
  },
  {
    id: "cloud-lift",
    name: "The Cloud Lift",
    intro: "Send a puppet through three floors of sky with a strip of paper and the edge of a book.",
    group: false,
    acts: [
      { theme: 2, title: "Build the lift", tip: "Draw a tiny puppet near one end of a paper strip. Below it, add three stop marks down the strip. Give each a destination, from the treetops up to the clouds.", minutes: 3 },
      { theme: 1, title: "Ride into the sky", tip: "Slide the strip or a bookmark out from under a book lying flat. Stop at each mark or every finger width. Give the puppet a different greeting at each floor.", minutes: 2 },
      { theme: 5, title: "Float back down", tip: "Rest the puppet or a bookmark at the top floor. Slowly slide it under the book again, pausing at each floor to picture one detail of the view. Let the doors close in silence.", minutes: 2 }
    ]
  },
  {
    id: "tiny-vault",
    name: "The Velvet Vault",
    intro: "A clockwork chest takes three keys made of words. The prize has to fit inside the keyhole.",
    group: false,
    acts: [
      { theme: 4, title: "Collect three keys", tip: "Find three short words in a book or on a package. Read only their first letters aloud. Change the order until you like the way they sound.", minutes: 2 },
      { theme: 2, title: "Name the treasure", tip: "Use those initials or B, S and P to name a miniature treasure in three words. Try 'Blue Silk Parachute.' Draw it inside a keyhole the size of a thumbprint.", minutes: 3 },
      { theme: 1, title: "Test the prize", tip: "Turn three imaginary keys, one for each word of the prize's name. Mime pulling it through a tiny keyhole. Test it on a fingertip, or let a tiny parachute carry your hand down to the desk.", minutes: 2 }
    ]
  },
  {
    id: "moth-cape",
    name: "The Moth's Cape",
    intro: "Design a folding cape for a moth who wants a daytime disguise and a spectacular evening costume.",
    group: false,
    acts: [
      { theme: 3, title: "Find camouflage", tip: "Choose a surface a moth might rest on, like bark or a stone. Study a real example or picture it. Draw a few of its markings on the outside of a folded sheet.", minutes: 2 },
      { theme: 2, title: "Line the cape", tip: "Open your folded paper or crease a fresh sheet in half. Draw a moth along the fold. Give the wings on either side matching pairs of extravagant spots, stars or eyes.", minutes: 3 },
      { theme: 0, title: "Shoot the reveal", tip: "Set the closed cape or a folded drawing against a similar surface. Use a camera or your hands to frame the instant the moth opens its wings. Pick the angle with the biggest surprise.", minutes: 2 }
    ]
  },
  {
    id: "single-thread",
    name: "One Golden Thread",
    intro: "String the lights on a puppet theater in one continuous sweep. Each wire gets one visit.",
    group: false,
    acts: [
      { theme: 2, title: "Design the facade", tip: "Draw a square with a peaked roof. Add both diagonals inside the square. Mark the four corners and the roof peak with bulbs. The two diagonals cross without a bulb.", minutes: 2 },
      { theme: 1, title: "String the lights", tip: "Use your theater or draw a square with an X inside and a pointed roof. Start at a bottom corner. Trace every line once with a finger, traveling straight through the center.", minutes: 3 },
      { theme: 5, title: "Light the house", tip: "Trace the route slowly on paper or in the air. From bottom left go up, over the roof, down the diagonal, along the floor, up, across and down the other diagonal. Pause at each bulb.", minutes: 2 }
    ]
  },
  {
    id: "string-team",
    name: "Strings Attached",
    intro: "One puppet has several puppeteers. Help it put on a hat before the curtain rises.",
    group: true,
    acts: [
      { theme: 1, title: "Assign the strings", tip: "The lead plays a seated puppet. Give the others control of its hands, eyes and smile. In a pair, one director gets all three. Practice with spoken cues and no touching.", minutes: 2 },
      { theme: 5, title: "Rehearse the cues", tip: "Choose a puppet if needed. The lead calls for a quiet rehearsal. Directors take turns giving one cue at a time to find an imaginary hat, lift it and try it on. Pause between cues.", minutes: 2 },
      { theme: 1, title: "Tame the hat", tip: "The lead announces that the hat is alive. One seated player mimes wearing it. The rest take turns calling out where it hops next. Catch it on the third hop and pose together.", minutes: 2 }
    ]
  },
  {
    id: "fox-stars",
    name: "Fox Takes Five",
    intro: "Five paper stars guard the magician's chest. Can the fox always walk away with the last one?",
    group: true,
    acts: [
      { theme: 2, title: "Mint five stars", tip: "The lead draws five stars on separate paper scraps. Everyone else names a prize for the chest. Pick the funniest one and write it on the back of a star.", minutes: 2 },
      { theme: 1, title: "Play for the chest", tip: "Lay out five stars or paper bits. The lead plays the fox and goes first. The others play as a team. Take turns removing one or two. Whoever takes the last one wins the chest.", minutes: 2 },
      { theme: 4, title: "Try the fox's rule", tip: "Read the fox's plan aloud. Start with five scraps and take two. Let the team take one or two, then take the rest. Swap foxes and play again. The winner announces the prize.", minutes: 2 }
    ]
  },
  {
    id: "rabbit-reverse",
    name: "Rabbit in Reverse",
    intro: "A dent in Rabbit's horn makes every command come out backward. The parade must carry on.",
    group: true,
    acts: [
      { theme: 2, title: "Write the orders", tip: "Each player writes a pair of opposite gestures, like hands up and hands down. The lead collects them and demonstrates both sides of each pair.", minutes: 2 },
      { theme: 1, title: "Dent the horn", tip: "The lead mimes a bent horn and calls out gestures from the list, or just up and down. The parade does the opposite. Keep going for five calls and trade places.", minutes: 2 },
      { theme: 1, title: "Fix it midparade", tip: "A new caller gives four up or down commands. Players do the opposite until the caller says 'Ding!' Then follow the commands exactly. Finish with the whole parade waving.", minutes: 2 }
    ]
  },
  {
    id: "bear-nap",
    name: "Let Bear Sleep",
    intro: "Move a picnic past the sleeping drummer. A rustle could give the whole crew away.",
    group: true,
    acts: [
      { theme: 3, title: "Pack the picnic", tip: "The lead picks a woodland picnic spot. Everyone chooses a soft prop, like a tissue or a folded napkin, and says which forest snack it stands for.", minutes: 2 },
      { theme: 5, title: "Soothe the bear", tip: "The lead is Bear and looks away. Each camper quietly slides a picnic prop or folded tissue across the table. Bear raises a paw at every rustle. Count the sounds together.", minutes: 2 },
      { theme: 5, title: "Deliver breakfast", tip: "Choose a new Bear to listen. The others try to move every snack or scrap of paper in a single quiet pass. Bear guesses how many arrived, then wakes up and names a favorite.", minutes: 2 }
    ]
  },
  {
    id: "cloud-bridge",
    name: "Cloud Crossing",
    intro: "Two clouds drift apart. Build a paper bridge for a traveling puppet and put its strength to the test.",
    group: true,
    acts: [
      { theme: 0, title: "Frame the gap", tip: "Place two closed books a hand width apart on a table. The lead frames the scene with their fingers while the crew adds a paper puppet and a destination on opposite banks.", minutes: 2 },
      { theme: 1, title: "Span the clouds", tip: "The lead lays a sheet across two books a hand width apart. The others take turns adding little paper passengers in the middle. Notice how far the bridge dips.", minutes: 2 },
      { theme: 1, title: "Test a folded span", tip: "The lead folds a sheet like a fan and opens it partway. Rest both ends on two books with the ridges running across the gap. Take turns guiding the paper travelers along the grooves.", minutes: 3 }
    ]
  },
  {
    id: "moon-court",
    name: "Moon on Trial",
    intro: "The moon has been caught stealing the spotlight. A tabletop court must decide what really happened.",
    group: true,
    acts: [
      { theme: 0, title: "Find the evidence", tip: "The lead frames a round object as the moon. Each witness places a prop beside it that might explain the missing spotlight. Sketch the scene or photograph just the objects.", minutes: 2 },
      { theme: 2, title: "Defend the moon", tip: "The lead speaks for the moon. Witnesses take turns naming a clue from the scene or a nearby desk item. The lead writes a two-line alibi that uses every clue.", minutes: 3 },
      { theme: 4, title: "Read the verdict", tip: "One player reads the alibi or claims the moon was busy moving the tides. The others vote on the verdict. The lead assigns the moon a new job in the show, whatever the outcome.", minutes: 2 }
    ]
  },
  {
    id: "closeup-booth",
    name: "The Detail Booth",
    intro: "Sell the crowd a mystery portrait so close up that even the star's best friends might miss it.",
    group: true,
    acts: [
      { theme: 0, title: "Crop the star", tip: "The lead secretly picks an everyday object and takes a close photo or draws just one corner. The others agree on three yes-or-no questions while they wait.", minutes: 3 },
      { theme: 4, title: "Quiz the artist", tip: "Show the close-up or describe a mystery object's texture. A host reads out three questions from the group. The artist can only say yes or no. Everyone else makes a private guess.", minutes: 2 },
      { theme: 0, title: "Widen the frame", tip: "The artist slowly uncovers the object or a fresh mystery prop behind a sheet of paper. The crowd gets three chances to guess. Finish with a full portrait of the star.", minutes: 2 }
    ]
  },
  {
    id: "animal-rail",
    name: "The Midnight Train",
    intro: "All aboard the circus train. Each new passenger has to start where the last animal ends.",
    group: true,
    acts: [
      { theme: 3, title: "Fill the carriages", tip: "The lead names an animal. Go around twice, each player adding an animal whose name starts with the last letter of the previous one. Try fox, x-ray fish and hare. Help each other out.", minutes: 3 },
      { theme: 2, title: "Print the tickets", tip: "The lead writes down the animals in order or uses owl, lion and newt. Each player picks a passenger and draws a tiny ticket showing one thing it packed for the trip.", minutes: 3 },
      { theme: 4, title: "Call the stops", tip: "The conductor reads the list backward, or calls newt, lion and owl. Take turns making the sound of an item that animal packed, real or imagined. Everyone waves the train away.", minutes: 2 }
    ]
  }
];
