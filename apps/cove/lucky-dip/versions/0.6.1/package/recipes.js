(() => {
  "use strict";

  // Free activities use what is already on hand or a public space with free entry.
  const choice = (indoor, free) => (label, note) => ({ label, note, indoor, free });
  const inside = choice(true, true);
  const outside = choice(false, true);
  const paidInside = choice(true, false);
  const paidOutside = choice(false, false);
  const stage = (name, ...options) => ({ name, options });

  const routes = [
    {
      id: "daytrip",
      name: "Tourist for a day",
      description: "See a familiar neighborhood through a visitor's eyes, from morning to dusk.",
      stages: [
        stage(
          "Morning",
          inside(
            "Library time machine",
            "Find an old photo of your town in the local history section and pick one detail to look for today.",
          ),
          outside(
            "Follow a color",
            "Choose the brightest color at your door and find it on five different streets.",
          ),
          paidInside(
            "Breakfast at the counter",
            "Order the oldest item on a neighborhood cafe's menu and sketch its sign on a napkin.",
          ),
          inside(
            "Station alphabet",
            "In a public station hall, find a place name for each of five letters and choose the best sounding one.",
          ),
          outside(
            "Find the oldest date",
            "Walk around one block and hunt for the earliest year carved into a building or plaque.",
          ),
          inside(
            "Market without a list",
            "Visit a covered public market and note three ingredients you would like to learn to cook.",
          ),
          paidOutside(
            "Three stops away",
            "Ride a local bus three stops in an unfamiliar direction and find a public square near the stop.",
          ),
        ),
        stage(
          "Midday",
          outside(
            "Bench with a view",
            "Take a packed lunch to a park and draw a tiny map of everything you can see from your bench.",
          ),
          inside(
            "Free gallery tour",
            "Pick a free exhibition and give three pieces new titles before reading the artist's labels.",
          ),
          paidInside(
            "Lunch by the letter",
            "Find a lunch spot whose name starts with your initial and try a house specialty.",
          ),
          outside(
            "Public art detective",
            "Find an outdoor sculpture and photograph it from three angles that make it look like different things.",
          ),
          inside(
            "Architecture bingo",
            "Explore a public hall until you spot a mosaic, a curved line, a brass fitting and a reflection.",
          ),
          paidOutside(
            "One snack, two textures",
            "Choose something crunchy and something soft at a street stall and try them as a pair.",
          ),
          inside(
            "Reading room postcard",
            "Find a travel guide in a library and write a two-line entry about the neighborhood you are in.",
          ),
        ),
        stage(
          "Dusk",
          outside(
            "Chase a long shadow",
            "Walk west for ten minutes and photograph the longest shadow you can find before heading back.",
          ),
          inside(
            "The window seat",
            "Watch the light change through a window and name three colors like paint samples.",
          ),
          paidInside(
            "Last stop dessert",
            "Try a sweet you have never ordered at a local bakery and give it a one-line review.",
          ),
          inside(
            "Pocket museum",
            "Arrange three objects from the day on a table and write a museum label for each one.",
          ),
          outside(
            "Listen to the square",
            "Sit in a public square for two minutes and remember the nearest, farthest and oddest sounds.",
          ),
          paidOutside(
            "Blue hour ride",
            "Take a scenic public transit route home and look for the moment the streetlights come on.",
          ),
          inside(
            "Five-line field guide",
            "Write one line each about a sign, a smell, a color, a surprise and a place worth revisiting.",
          ),
        ),
      ],
    },
    {
      id: "date",
      name: "Just the two of us",
      description: "Take turns surprising each other with a tiny adventure and a keepsake.",
      stages: [
        stage(
          "Hello",
          inside(
            "The pocket interview",
            "Each pick one object you carry and let the other person guess its story before you tell it.",
          ),
          outside(
            "Two-person compass",
            "Walk six blocks, taking turns choosing the next turn and naming a favorite detail along the way.",
          ),
          inside(
            "Draw from memory",
            "Sit back to back and draw each other's shoes in 45 seconds, then compare them to the real thing.",
          ),
          paidInside(
            "Surprise sips",
            "Agree on a budget and any ingredients to avoid, then pick a drink for each other.",
          ),
          inside(
            "Firsts in a hat",
            "Each write three firsts on slips of paper, mix them up and take turns telling the story you draw.",
          ),
          outside(
            "Find a heart",
            "Give yourselves five minutes to find a heart shape in a leaf, puddle or shadow and show it to each other.",
          ),
          paidOutside(
            "Flower exchange",
            "Choose one stem each at a flower stall and explain the memory that inspired your pick.",
          ),
        ),
        stage(
          "Together",
          inside(
            "Blind blueprint",
            "Describe a room from childhood while your partner draws it without asking questions, then trade roles.",
          ),
          paidInside(
            "Thrift store runway",
            "Set a small limit, choose an accessory for each other at a thrift store and wear it for one photo.",
          ),
          outside(
            "Two halves of a view",
            "Sit side by side, each sketch half the scene for five minutes and join your pages down the middle.",
          ),
          inside(
            "Kitchen tasting flight",
            "Each assemble three bites from food you already have and invent a name for the other's favorite.",
          ),
          paidOutside(
            "One ride, two hosts",
            "Take a ferry or tram and alternate giving a one-minute imaginary tour of the passing landmarks.",
          ),
          inside(
            "Build a tiny hotel",
            "Make a hotel room for a spoon from things on the table, complete with a bed and one absurd luxury.",
          ),
          outside(
            "A bench and a dream",
            "Find a bench and take turns adding one room to your imaginary shared hideaway until it has six rooms.",
          ),
        ),
        stage(
          "Keepsake",
          inside(
            "Next-date envelope",
            "Each write down a free thing to try together, fold both ideas and put them away for the next rainy day.",
          ),
          outside(
            "Matching shadows",
            "Make the outline of an animal together with your shadows and take a picture of the result.",
          ),
          paidInside(
            "Photo booth story",
            "Use four photo booth frames to act out meeting, a misunderstanding, a rescue and a happy ending.",
          ),
          inside(
            "Six-word reviews",
            "Write separate six-word reviews of this date and reveal them at the same time.",
          ),
          outside(
            "Name this corner",
            "Pick a spot you pass on the way back and give it a private nickname tied to something that happened today.",
          ),
          inside(
            "A shared crest",
            "Draw a shield with four squares and each fill two with a symbol from the day.",
          ),
          paidInside(
            "Bookshop bookmark",
            "Choose a bookmark together and put today's date and one favorite moment on the back.",
          ),
        ),
      ],
    },
    {
      id: "party",
      name: "House party league",
      description: "Play three fast rounds in pairs or as a group and crown a last-minute legend.",
      stages: [
        stage(
          "Warm-up",
          inside(
            "Terrible sales pitch",
            "Each grab an ordinary object and pitch an absurd new use in 20 seconds, then vote for the best pitch without voting for yourself.",
          ),
          inside(
            "Echo clap",
            "Clap a short pattern and take turns copying it plus one new clap until someone misses, giving the last correct player the win.",
          ),
          inside(
            "Five-second alphabet",
            "Take turns naming foods from A to Z in order, allowing five seconds per turn and skipping anyone who misses until one player remains.",
          ),
          outside(
            "Human sundial",
            "One player calls a letter and everyone else has ten seconds to form it with their shadows before the caller picks the closest match.",
          ),
          inside(
            "One-word detective",
            "A host picks a room object and gives one word per turn until someone names it and becomes the new host.",
          ),
          inside(
            "Mirror duel",
            "Face a partner and mirror their gestures for 30 seconds, then swap leaders and compare how many times each follower slipped.",
          ),
          outside(
            "Color dash",
            "Call a color and give everyone 30 seconds to point out a matching object, scoring a point for each unique find over three rounds.",
          ),
        ),
        stage(
          "Showdown",
          inside(
            "Draw with your wrong hand",
            "Sketch a secret animal with your non-dominant hand for 20 seconds and give a point to both artist and first correct guesser.",
          ),
          inside(
            "Five forbidden words",
            "Pick a secret place, write down five words you cannot say and earn a point if someone guesses it in 30 seconds without hearing those words.",
          ),
          outside(
            "Paper plane landing",
            "Fold one paper plane each and take two throws at a chalk circle, keeping the closest landing and collecting all the planes.",
          ),
          inside(
            "Silent trailer",
            "Act out a movie in three frozen poses without talking, awarding one point each to the performer and first correct guesser.",
          ),
          inside(
            "The shrinking story",
            "Tell a story in ten words and have each player retell it in one fewer word until someone squeezes it into one.",
          ),
          inside(
            "Tower against time",
            "Give each side six sheets of scrap paper and 90 seconds to make the tallest tower that stands alone for five seconds.",
          ),
          outside(
            "Backyard bowling",
            "Line up six empty bottles and roll a ball twice per player, resetting the bottles each turn and counting how many fall.",
          ),
        ),
        stage(
          "Finale",
          inside(
            "The absurd awards",
            "Draw names and give each person a 15-second acceptance speech for a made-up award celebrating something they did tonight.",
          ),
          inside(
            "Change detective",
            "Study a partner for ten seconds, look away while they change two small details, then score a point for each change you can spot.",
          ),
          outside(
            "Freeze-frame finish",
            "Call out a scene and count to three, then have everyone pose and hold still until only one player has kept a straight face.",
          ),
          inside(
            "Caption crown",
            "Pose two household objects together, collect anonymous captions and read them aloud for a vote with no self-votes.",
          ),
          inside(
            "Guess the handwriting",
            "Each write a fake band name with your opposite hand, mix the slips and score a point for each writer you identify correctly.",
          ),
          inside(
            "Lightning rematch",
            "Replay the group's favorite event with half the time and let the winner choose a victory pose for everybody to copy.",
          ),
          outside(
            "One-take team photo",
            "Set a ten-second timer and have everyone act out a different job, then see who can name every job from the photo.",
          ),
        ),
      ],
    },
    {
      id: "dinner",
      name: "Dinner club",
      description: "Build a three-course menu with pantry swaps and a playful finish.",
      stages: [
        stage(
          "Starter",
          inside(
            "Crunch and dip",
            "Cut any crisp vegetable into sticks and mix plain yogurt or hummus with a pinch of your favorite spice.",
          ),
          inside(
            "Toast flight",
            "Cut toast into triangles and give each a different spread from the fridge, finishing with herbs or a twist of pepper.",
          ),
          paidInside(
            "Market mezze",
            "Pick up flatbread, olives and a favorite dip and arrange them on one plate to share.",
          ),
          inside(
            "Fruit with a twist",
            "Slice an apple or pear thinly and add a squeeze of citrus and a pinch of chili or cinnamon.",
          ),
          paidOutside(
            "Patio picnic cones",
            "Pick up roasted chickpeas and popcorn, mix them with smoked paprika and serve outside in paper cones.",
          ),
          inside(
            "Little pickle plate",
            "Slice a few pickled vegetables from the fridge, arrange them by color and serve with crackers.",
          ),
          paidInside(
            "The cheese counter",
            "Choose one soft cheese and one sharp cheese and serve each with a slice of the same fruit.",
          ),
        ),
        stage(
          "Main",
          inside(
            "Build a grain bowl",
            "Top a warm cooked grain with canned beans, a crunchy vegetable and a dressing of oil, vinegar and mustard.",
          ),
          inside(
            "Pantry pasta",
            "Toss cooked pasta with olive oil, garlic and a splash of pasta water, then scatter toasted breadcrumbs over the top.",
          ),
          paidInside(
            "Takeout mix and match",
            "Order two small dishes from a local spot and serve them family style with rice or flatbread.",
          ),
          inside(
            "Toastie tournament",
            "Make two grilled sandwiches from what you have, switching one filling, then slice them in half for a side-by-side taste.",
          ),
          inside(
            "Soup from the cupboard",
            "Simmer canned tomatoes, drained beans and broth together until hot, then mash a few beans to thicken it.",
          ),
          paidOutside(
            "Park bench wraps",
            "Pick up tortillas, falafel, slaw and tahini and assemble your wraps at a picnic table.",
          ),
          paidInside(
            "Dumpling bar",
            "Prepare a pack of dumplings as directed and set out three dipping bowls with soy sauce, vinegar and chili oil.",
          ),
        ),
        stage(
          "Sweet finish",
          inside(
            "No-bake parfait",
            "Layer fruit, yogurt and crushed biscuits in a glass, saving a few crumbs to sprinkle over the top.",
          ),
          paidOutside(
            "Ice cream walk",
            "Walk to a scoop shop and pair an old favorite with the flavor you would usually skip.",
          ),
          inside(
            "Caramel toast",
            "Toast a slice of bread, spread it with butter and sprinkle lightly with brown sugar and cinnamon while warm.",
          ),
          inside(
            "Tiny sweet board",
            "Make a tasting plate of three sweet things from the cupboard and arrange them from least to most intense.",
          ),
          paidInside(
            "Bakery sampler",
            "Pick three small pastries with different fillings and cut each into equal tasting pieces.",
          ),
          inside(
            "Banana coins",
            "Slice a banana into coins, top each with a dab of a favorite spread and finish with a little cereal for crunch.",
          ),
          paidInside(
            "Hot and cold",
            "Buy a small tub of vanilla ice cream and pour a little warm coffee or cocoa over individual scoops.",
          ),
        ),
      ],
    },
    {
      id: "cinema",
      name: "Movie night",
      description: "Program a home screening, then play film critic when the credits roll.",
      stages: [
        stage(
          "Pre-show",
          inside(
            "Living room marquee",
            "Name your home cinema, draw a marquee on scrap paper and add the starting time in big letters.",
          ),
          inside(
            "Two-flavor popcorn",
            "Split your popcorn or crackers into two bowls and make one savory and one sweet with pantry spices.",
          ),
          inside(
            "Homemade tickets",
            "Make a ticket for every viewer with a seat number, a showtime and an invented movie theater rule.",
          ),
          paidInside(
            "Corner shop double bill",
            "Buy one sweet snack and one salty snack in matching colors and serve them in separate cups.",
          ),
          outside(
            "Location scout",
            "Step outside and frame a shot of your street as if it were the opening scene of a mystery.",
          ),
          inside(
            "Design the seating",
            "Turn a blanket and two cushions into a front row seat and put a drink within easy reach.",
          ),
          inside(
            "Thirty-second recap",
            "Retell the last movie you watched in 30 seconds from the perspective of someone who walked out halfway through.",
          ),
        ),
        stage(
          "Feature",
          inside(
            "Oldest on the shelf",
            "Choose the oldest film you already have access to and watch for one detail that dates it.",
          ),
          inside(
            "A supporting star",
            "Pick a favorite supporting actor and watch another film you already have in which they appear.",
          ),
          paidInside(
            "Independent matinee",
            "Check the local cinema listings and buy a ticket for the shortest film that sounds intriguing.",
          ),
          inside(
            "Second chance screening",
            "Return to a movie in your collection you once abandoned and give it at least 20 uninterrupted minutes.",
          ),
          inside(
            "The library pick",
            "Borrow a film from a free library collection by choosing the cover with the boldest lettering.",
          ),
          inside(
            "Opening credits lottery",
            "Sort the films you can watch for free alphabetically and choose the first unwatched title after your initial.",
          ),
          paidOutside(
            "Open-air cinema",
            "Find an outdoor screening nearby and bring a layer and a cushion for the evening show.",
          ),
        ),
        stage(
          "Credits",
          inside(
            "Alternate ending",
            "Retell the last scene in 30 seconds with one small decision reversed and a new final line.",
          ),
          inside(
            "Three-prop poster",
            "Arrange three objects that capture the film and photograph them from above as a homemade poster.",
          ),
          inside(
            "Review in six words",
            "Write a six-word review that gives away no plot and put a star beside the word that matters most.",
          ),
          outside(
            "Closing shot walk",
            "Take a short walk and find a real place that could serve as the film's final shot.",
          ),
          inside(
            "Best tiny performance",
            "Give an imaginary award to a minor character and explain the exact moment that earned it.",
          ),
          inside(
            "The sound department",
            "Recreate three sounds from a scene using ordinary items on your desk or in the kitchen.",
          ),
          inside(
            "New title test",
            "Invent a title for the same story as a comedy, a thriller and a documentary, then pick the most convincing one.",
          ),
        ),
      ],
    },
    {
      id: "studio",
      name: "Pocket art school",
      description: "Collect a small spark, turn it into art and give it a debut.",
      stages: [
        stage(
          "Inspiration",
          inside(
            "Mystery drawer",
            "Reach into a drawer for a familiar object and list three surprising things its shape resembles.",
          ),
          outside(
            "Pavement planet",
            "Look for a cracked or patterned surface outdoors and trace its shapes in a small sketch.",
          ),
          inside(
            "Last night's dream",
            "Write down a single image from a dream or invent a dream about the first thing you saw this morning.",
          ),
          inside(
            "Three-word harvest",
            "Open any book at random and combine the first noun, color and action you can find into a scene.",
          ),
          paidInside(
            "Postcard prompt",
            "Buy a postcard from a gallery shop and imagine what happens one minute after the pictured moment.",
          ),
          outside(
            "The tiny expedition",
            "Choose a patch of ground no bigger than a shoe and sketch its most interesting inhabitant.",
          ),
          inside(
            "Shadow puppet",
            "Cast a shadow on a wall with a household object and imagine a creature that might have made it.",
          ),
        ),
        stage(
          "Make",
          inside(
            "One line only",
            "Draw your idea without lifting the pen for 60 seconds, then fill one enclosed shape with a solid color.",
          ),
          inside(
            "Six-panel adventure",
            "Fold a page into six boxes and show your idea arriving, exploring, getting lost, finding help, resting and leaving.",
          ),
          inside(
            "Tiny paper sculpture",
            "Fold and tear a single scrap of paper to build a standing version of your idea without tape.",
          ),
          outside(
            "Loose parts mural",
            "Use fallen leaves, sticks and pebbles to outline your idea outdoors, take a picture and scatter them again.",
          ),
          paidInside(
            "Two-color print",
            "Pick two washable markers, draw your idea in one color and repeat every outline slightly offset in the other.",
          ),
          inside(
            "Blackout silhouette",
            "Fill in the dark shape of your subject and surround it with five tiny clues to its identity.",
          ),
          inside(
            "Five objects, one scene",
            "Use exactly five things within reach to stage a miniature scene about your idea and photograph it.",
          ),
        ),
        stage(
          "Debut",
          inside(
            "Museum label",
            "Write a title, a date, the materials and a curator's guess about the mysterious origin of your work.",
          ),
          inside(
            "Miniature opening",
            "Prop the piece or its photo on a shelf and deliver a 20-second welcome speech to an imaginary crowd.",
          ),
          outside(
            "Art in the wild",
            "Hold your piece or its photo against an outdoor background that changes its meaning and take a picture.",
          ),
          inside(
            "Director's commentary",
            "Record a private 30-second voice note about one mistake you would keep if you made the piece again.",
          ),
          inside(
            "Future auction",
            "Write a catalog entry from 100 years in the future that explains why a collector wants this piece.",
          ),
          paidInside(
            "Print a souvenir",
            "Make a small print of the work or its photo and write an edition number and signature in the margin.",
          ),
          inside(
            "Make a companion",
            "Create a thumbnail of a second piece that reverses the first one's mood and show them side by side.",
          ),
        ),
      ],
    },
    {
      id: "sunday",
      name: "A slow Sunday",
      description: "Give the day a gentle rhythm with one small ritual at a time.",
      stages: [
        stage(
          "Wake up",
          inside(
            "A table for one",
            "Clear a place by a window and set out your usual breakfast as if you were a guest at a tiny hotel.",
          ),
          outside(
            "The first five sounds",
            "Take a quiet lap around the block and count five different sounds before looking at your phone.",
          ),
          inside(
            "Weather report",
            "Look outside for two minutes and write a weather forecast using only colors and textures.",
          ),
          paidOutside(
            "Fresh bread errand",
            "Walk to a bakery for a warm roll and take the most scenic way home.",
          ),
          inside(
            "Sunlight map",
            "Notice where the light lands in each room and set up a chair in your favorite patch for ten minutes.",
          ),
          inside(
            "A single page",
            "Read one page from an old favorite and copy a short phrase you would like to remember.",
          ),
          outside(
            "Find the season",
            "Look for three clues to the time of year on one tree and sketch the smallest one.",
          ),
        ),
        stage(
          "Unwind",
          inside(
            "One square foot",
            "Clear just a small square of desk space and return only three objects that make it pleasant to use.",
          ),
          inside(
            "The forgotten hobby",
            "Take out an unfinished project and give it 15 minutes without aiming to finish it.",
          ),
          paidInside(
            "Quiet corner cafe",
            "Choose a seat away from the door, order something warm and sketch the shape of your cup.",
          ),
          outside(
            "Bench reading",
            "Take a book to a nearby bench and read until the end of the next chapter or for 15 minutes.",
          ),
          inside(
            "Make a keepsake pile",
            "Choose five photos from the last month and give the collection a title in a private album.",
          ),
          outside(
            "Picnic for one",
            "Pack a snack you already have and take it to the nearest patch of green with a view.",
          ),
          inside(
            "Personal tea room",
            "Set out your nicest cup, play one favorite album and take a break until the first three tracks end.",
          ),
        ),
        stage(
          "Wind down",
          inside(
            "Monday favor",
            "Choose one five-minute task that will make tomorrow easier and leave a thank-you note for yourself.",
          ),
          inside(
            "Three good details",
            "Write down one small kindness, one delicious thing and one beautiful color from the day.",
          ),
          outside(
            "Golden hour loop",
            "Walk the same short route in both directions and see which details appear only on the way back.",
          ),
          inside(
            "Reading nest",
            "Build a corner with a blanket, a lamp and a book and give yourself 20 minutes there before bed.",
          ),
          inside(
            "Future postcard",
            "Write four lines to next Sunday's version of yourself and tuck the note into a book you use often.",
          ),
          paidInside(
            "Something in a vase",
            "Pick up a single stem or a small bunch and arrange it where you will see it first tomorrow.",
          ),
          outside(
            "Evening sky swatch",
            "Watch the sky for five minutes from a comfortable spot outside and name the colors as they change.",
          ),
        ),
      ],
    },
    {
      id: "photo",
      name: "Three-shot story",
      description: "Use any camera to make a sequence with a beginning, a clue and a twist.",
      stages: [
        stage(
          "Wide shot",
          inside(
            "A room before anyone arrives",
            "Frame an empty room with one object in the foreground that suggests who might appear.",
          ),
          outside(
            "End of the path",
            "Find a path or row of trees that leads the eye toward a tiny detail at the far end.",
          ),
          inside(
            "Doorway within a doorway",
            "Shoot through two doorframes so a distant room becomes a small stage in the center.",
          ),
          inside(
            "Table for a stranger",
            "Set out a cup, a book and an empty chair and photograph the whole scene from across the room.",
          ),
          outside(
            "One patch of light",
            "Find a sunlit patch in a shaded public space and place it in the lower third of a wide frame.",
          ),
          paidInside(
            "Cafe at rest",
            "Order a drink and frame your table and the window behind it without including other customers.",
          ),
          inside(
            "World from the floor",
            "Rest your camera near the floor and turn chair legs and furniture into the skyline of a tiny city.",
          ),
        ),
        stage(
          "The clue",
          inside(
            "The smallest scratch",
            "Choose an everyday object that could belong in your first scene and photograph one worn mark from as close as you can focus.",
          ),
          inside(
            "Almost a fingerprint",
            "Find a swirl in wood, fabric or paper and crop it tight enough to hide what it belongs to.",
          ),
          outside(
            "A trace left behind",
            "Find a footprint or a wheel track and show only the section that hints at where it went.",
          ),
          inside(
            "Secret message",
            "Write one mysterious word on scrap paper and shoot it half hidden under a book or a cup.",
          ),
          inside(
            "Same color, new object",
            "Take the least obvious color in your first frame and make it fill most of the second.",
          ),
          outside(
            "Something out of place",
            "Photograph a single fallen leaf or petal against the straight edges of a step or a wall.",
          ),
          inside(
            "A shadow points",
            "Use a directional light to cast a long shadow that seems to point toward the edge of the frame.",
          ),
        ),
        stage(
          "The twist",
          inside(
            "Unexpected scale",
            "Line up a tiny toy or spoon with something in the distance so it appears to tower over the scene.",
          ),
          inside(
            "The missing owner",
            "Let just your hand enter a scene from the first two pictures as if it were about to retrieve something.",
          ),
          outside(
            "Beyond the window",
            "Find an outdoor reflection of a building and turn the camera upside down so the reflection looks like the real world.",
          ),
          inside(
            "An empty space",
            "Stage a final scene in which a missing object leaves a crisp outline made of paper or string.",
          ),
          inside(
            "Mirror reveal",
            "Photograph a reflection that shows the camera and the space behind it for the first time.",
          ),
          outside(
            "A new direction",
            "Frame an outdoor arrow or sign pointing away from the first scene and leave empty space where it points.",
          ),
          inside(
            "The sequel",
            "Put a drawing of the next clue in a half-open envelope and use a tight crop to reveal only one corner.",
          ),
        ),
      ],
    },
    {
      id: "stargaze",
      name: "Moon watch",
      description: "Open a pocket observatory and keep a record of one night, even under clouds.",
      stages: [
        stage(
          "Observatory",
          inside(
            "Sofa planetarium",
            "Dim the room, face the clearest window and trace the skyline on paper with a blank space above it for tonight's sky.",
          ),
          outside(
            "Scout a sky seat",
            "Find a familiar spot with a wide view of the sky and see how many streetlights you can hide behind one tree.",
          ),
          inside(
            "Cardboard telescope",
            "Roll a piece of paper into a tube and use it after dark to isolate a thumb-sized patch of sky from the room lights.",
          ),
          inside(
            "North on the windowsill",
            "Use a compass to work out which way your window faces and draw that direction on a paper flag for your desk.",
          ),
          paidInside(
            "A seat under the dome",
            "Book a planetarium show and pick one shape on the star chart to look for when the lights go down.",
          ),
          outside(
            "Rooftop ruler",
            "Choose a roofline you can see from the sidewalk and sketch its peaks as reference marks for the sky above.",
          ),
          inside(
            "Cloud insurance",
            "Open a library book to a full-page photograph of the night sky and use it as a backup view if clouds roll in.",
          ),
        ),
        stage(
          "Sky lab",
          inside(
            "Pinch the moon",
            "Hold a coin at arm's length and compare its apparent width with the Moon or a round light on the horizon after dark.",
          ),
          inside(
            "Light a lunar phase",
            "Shine a desk lamp on a pale ball in a dark room and slowly walk around the ball until you see only a narrow crescent.",
          ),
          outside(
            "Invent a constellation",
            "Find five points of light in the sky and connect them on paper to make an animal with a very long tail.",
          ),
          inside(
            "Craters at dawn",
            "Crumple foil, smooth it out and shine a flashlight across it from the side to reveal a landscape of tiny ridges.",
          ),
          outside(
            "Two snapshots in time",
            "Sketch a bright point above a roof after dark and plot it again from the same spot 20 minutes later.",
          ),
          inside(
            "A galaxy in a colander",
            "Aim a flashlight through a colander at a blank wall and move it closer to see how the size of your star field changes.",
          ),
          inside(
            "How dark is dark",
            "Count lights in a patch of sky through a window, switch off the room lights for five minutes and count again.",
          ),
        ),
        stage(
          "Logbook",
          inside(
            "Orbital flipbook",
            "Draw a moon moving around a tiny planet in the corners of eight scrap pages and flip through them with your thumb.",
          ),
          outside(
            "Say goodnight in three colors",
            "Step outside and pick a color for the horizon, one for the highest sky and one for the brightest light in between.",
          ),
          inside(
            "Forecast the next sighting",
            "Sketch where you expect the brightest object to be tomorrow at the same time and leave your prediction by the window.",
          ),
          inside(
            "Night watch badge",
            "Design a round mission patch with the date, a silhouette of your lookout and one detail from the sky lab.",
          ),
          inside(
            "A postcard from orbit",
            "Turn your view upside down on paper and write a two-line message about what Earth looks like from your new moon.",
          ),
          outside(
            "Make a horizon key",
            "Choose two outdoor landmarks and draw a small map showing someone exactly where to stand to see tonight's view.",
          ),
          inside(
            "Last transmission",
            "Give a 20-second report in a whisper with your station name, sky conditions and the night's strangest observation.",
          ),
        ),
      ],
    },
    {
      id: "bakery",
      name: "Tiny baking lab",
      description: "Pair a homemade topping with a small bake, then open a one-table pastry shop.",
      stages: [
        stage(
          "Flavor lab",
          inside(
            "Cinnamon sand",
            "Stir a pinch of cinnamon into a spoonful of sugar and save it for a dusting over the finished bake.",
          ),
          inside(
            "Jam paint",
            "Thin a spoonful of jam with a few drops of warm water and test whether you can draw a line with the back of a spoon.",
          ),
          paidInside(
            "Citrus confetti",
            "Pick up a lemon or orange, wash it and rub a little finely grated zest into sugar with your fingertips.",
          ),
          inside(
            "Crumb crunch",
            "Crush two plain biscuits in a folded cloth, leaving half the crumbs coarse for a contrast in texture.",
          ),
          inside(
            "Cocoa snow",
            "Mix a pinch of cocoa into powdered sugar and tap a little through a fine sieve to check the color.",
          ),
          paidInside(
            "Two-tone drizzle",
            "Pick up white and dark chocolate and set them aside to melt as directed on the packs just before serving.",
          ),
          inside(
            "Fruit stamp test",
            "Cut a few thin slices of whatever fruit you have and try arranging them into a tiny flower on a spare plate.",
          ),
        ),
        stage(
          "Bake",
          inside(
            "Toast soldiers",
            "Cut bread into four fingers, brush lightly with butter and toast in a skillet until golden on both sides.",
          ),
          paidInside(
            "Pinwheel pastries",
            "Sprinkle ready-rolled puff pastry with sugar, roll it up, slice into spirals and bake according to the package directions.",
          ),
          inside(
            "Cookie twins",
            "Make your usual cookies in pairs of equal size and save room on each one for your new topping once cooled.",
          ),
          inside(
            "A second life for cake",
            "Cut leftover plain cake into cubes and lightly toast the cut sides in a dry pan to give them crisp edges.",
          ),
          paidInside(
            "Cupcake constellation",
            "Bake a box of cupcakes as directed and arrange the cooled cakes like stars before adding your flavor experiment.",
          ),
          inside(
            "A pocket of fruit",
            "Flatten a slice of soft bread, fold around a little mashed banana, press the edges with a fork and toast both sides in a pan.",
          ),
          inside(
            "Pancake pennies",
            "Use a favorite pancake recipe and cook spoon-sized rounds on both sides until cooked through for a stack of tiny cakes.",
          ),
        ),
        stage(
          "Shop window",
          inside(
            "The stencil special",
            "Cut a star in a scrap of paper and use it as a guide to arrange your topping on or beside the pastry.",
          ),
          inside(
            "Two bites, two verdicts",
            "Try one bite plain and one with the topping, then rate the change in sweetness and crunch out of five.",
          ),
          inside(
            "Run a pastry auction",
            "Give your creation a grand name and deliver a ten-second pitch for the very last piece in the shop.",
          ),
          inside(
            "The house signature",
            "Apply your topping in a zigzag or a ring and draw that pattern on a little card as the bakery logo.",
          ),
          inside(
            "Tiny menu portrait",
            "Draw the cross section of a finished bite and label each layer as if it were an architectural plan.",
          ),
          paidInside(
            "The paper bag edition",
            "Pick up food-safe paper bags, add a bakery name to the outside and pack a cooled treat with the topping on the side.",
          ),
          inside(
            "A baker's field note",
            "Serve your topping on half the plate and write one tiny adjustment you would make for tomorrow's batch.",
          ),
        ),
      ],
    },
    {
      id: "music",
      name: "After-hours DJs",
      description: "Trade picks from your own music collection and host a three-track radio show.",
      stages: [
        stage(
          "Crate hunt",
          inside(
            "The cover color game",
            "Choose a color in the room and pull three tracks from albums in your own library whose covers match it.",
          ),
          inside(
            "Three ages of you",
            "Pick a track you loved as a kid, another from a year ago and a recent discovery from your collection.",
          ),
          inside(
            "Pass the headphones",
            "Build a three-track queue by taking turns adding one track from your own library that responds to the mood of the previous choice.",
          ),
          inside(
            "The forgotten folder",
            "Find three tracks in your library you have skipped lately and give each one a fresh listen without looking at the title.",
          ),
          paidInside(
            "Record shop lucky bag",
            "Pick a used album within your budget by its cover alone and queue its first, middle and final tracks at home.",
          ),
          inside(
            "The name chain",
            "Choose three tracks from your library so the last letter of one title begins the next, allowing one wildcard.",
          ),
          inside(
            "Cast a film in sound",
            "Choose three tracks you already have for a movie's opening scene, a chase and the quiet ride back home.",
          ),
        ),
        stage(
          "On air",
          inside(
            "Radio at midnight",
            "Invent a station name and introduce each pick with a different reason someone might want to hear it at midnight.",
          ),
          inside(
            "The secret curator",
            "Have a friend build a three-track queue with one pick from a mystery guest and let everyone guess which track the guest chose.",
          ),
          inside(
            "Weather desk",
            "Before each track, announce an imaginary weather forecast that matches its mood and compare it with the listener's forecast.",
          ),
          inside(
            "One detail per listen",
            "Focus on the beat of the first track, the quietest instrument in the second and the final sound of the third.",
          ),
          inside(
            "The smoothest landing",
            "Try two orders for your picks, listening to how the end of each track feels next to the beginning of the next.",
          ),
          inside(
            "Dance floor silhouettes",
            "Take turns inventing a tiny hand gesture for each track while it plays and vote on which gesture fits best.",
          ),
          outside(
            "A listening picnic",
            "Bring your picks to a quiet outdoor seat and notice one sound from the surroundings that blends into each track.",
          ),
        ),
        stage(
          "Sleeve",
          inside(
            "Draw the B-side",
            "Design a three-color cover for your mini set with one shape for each pick and a brand-new title.",
          ),
          inside(
            "Mystery liner notes",
            "Write a clue for each selection without naming the artist or title and challenge a friend to match all three.",
          ),
          inside(
            "An unexpected encore",
            "Vote for the track you would most like to hear again and use a coin toss to settle a tie.",
          ),
          inside(
            "The cassette label",
            "Fold a paper sleeve for an imaginary cassette and give each side a name based on the evening's mood.",
          ),
          inside(
            "Prescribe a moment",
            "Pair each track with an exact occasion for a future listen, such as making breakfast on a rainy Tuesday.",
          ),
          inside(
            "The elevator review",
            "Sum up the set in the time it takes to count to ten and include one discovery worth listening for next time.",
          ),
          inside(
            "Closing credits roll",
            "Give one pick an award for best entrance, one for best surprise and one for the most satisfying ending.",
          ),
        ),
      ],
    },
    {
      id: "garden",
      name: "Daisy club",
      description: "Choose a plant, investigate its tiny details and start a miniature field guide.",
      stages: [
        stage(
          "Field trip",
          inside(
            "Meet the windowsill regular",
            "Pick a plant near a window and look for the smallest leaf you can find without moving the pot.",
          ),
          outside(
            "A crack in the pavement",
            "Find a plant growing in a narrow gap along your street and sketch how it fits into the space.",
          ),
          inside(
            "Flower hunt in a book",
            "Open an illustrated book to a flower you have never seen before and keep the page handy for your next spin.",
          ),
          paidInside(
            "The single stem challenge",
            "Visit a florist and choose one inexpensive stem that still has both an open flower and a closed bud.",
          ),
          outside(
            "Three shades of green",
            "Visit a public garden and choose the plant with the most different shades of green on a single leaf.",
          ),
          inside(
            "Look in the fridge",
            "Use a fresh herb, a leafy vegetable or the green top of a carrot as today's botanical specimen.",
          ),
          inside(
            "The houseplant next door",
            "Study a tree through your window and frame just one small branch between your hands.",
          ),
        ),
        stage(
          "Plant lab",
          inside(
            "The seamstress test",
            "Trace the edge of a leaf with a piece of thread and straighten it to compare the distance around the leaf with its length.",
          ),
          inside(
            "A visitor's landing pad",
            "Imagine a bee the size of a pinhead and mark three places it might rest on a drawing of your plant.",
          ),
          outside(
            "The light and shade test",
            "Find a similar leaf outdoors and compare the color of its sunlit side with the color in its own shadow.",
          ),
          inside(
            "Map the veins",
            "Copy the biggest lines you see in a leaf or petal and turn their intersections into stops on a tiny transit map.",
          ),
          inside(
            "Botanical mirror",
            "Draw half of one leaf or petal, complete the other half from imagination and circle any differences you find afterward.",
          ),
          inside(
            "The ten-dot portrait",
            "Draw your plant using only ten dots, then connect them with one line that captures its overall shape.",
          ),
          outside(
            "A garden of lookalikes",
            "Look for two plants outdoors that echo the shape of your specimen and find one detail that separates each pair.",
          ),
        ),
        stage(
          "Field guide",
          inside(
            "A name from two clues",
            "Combine one color and one shape you noticed into a nickname for your specimen and put it under your sketch.",
          ),
          inside(
            "Pocket seed packet",
            "Fold an empty paper packet, draw your specimen on the front and put a tiny note about where you found it inside.",
          ),
          inside(
            "A letter from a leaf",
            "Write three lines about the plant's day from the point of view of its newest leaf.",
          ),
          outside(
            "Mark a garden trail",
            "Take a short walk and draw a route to three places where you would return to check for new growth.",
          ),
          inside(
            "The miniature herbarium",
            "Make a paper cutout of your plant and mount it on a card with today's date and one thing you noticed.",
          ),
          paidInside(
            "Label the collection",
            "Pick up blank garden markers and use one for your plant's nickname and a symbol for its most distinctive feature.",
          ),
          inside(
            "A flower for tomorrow",
            "Design a new blossom by repeating one detail from your plant six times around a circle and color its center.",
          ),
        ),
      ],
    },
    {
      id: "detective",
      name: "The missing charm",
      description: "Line up four suspects, eliminate two with a clue and solve the case of a vanished charm.",
      stages: [
        stage(
          "Lineup",
          inside(
            "The midnight bakery",
            "A charm vanished from the tip jar at closing time, so draw the baker, courier, critic and pianist in that order from left to right.",
          ),
          inside(
            "Under the big top",
            "A trapeze charm is missing after the show, so line up the acrobat, clown, drummer and tailor on paper from left to right.",
          ),
          inside(
            "Last train home",
            "A charm slipped off the conductor's cap, so sketch the poet, gardener, guard and chef from left to right.",
          ),
          inside(
            "The rainy day museum",
            "A gold charm vanished during a tour, so place the painter, guide, restorer and collector in a row from left to right.",
          ),
          inside(
            "Backstage at the disco",
            "The DJ's silver charm disappeared in the fog, so draw the dancer, singer, DJ and doorman from left to right.",
          ),
          inside(
            "Aboard the toy ship",
            "The captain lost a lucky charm, so line up the captain, cook, diver and navigator on paper from left to right.",
          ),
          inside(
            "The spelling bee",
            "A bee charm is missing from the trophy, so sketch the winner, judge, coach and principal from left to right.",
          ),
        ),
        stage(
          "Evidence",
          inside(
            "The pair of tickets",
            "The two suspects who stood at opposite ends of your row have timestamped tickets proving they were elsewhere, so cross them out.",
          ),
          inside(
            "The torn photograph",
            "A photo clears the person second from the left and their immediate neighbor on the right, so mark both as innocent.",
          ),
          inside(
            "Two left gloves",
            "The person on the far left and the person two places to their right returned the only borrowed gloves, which clears both of them.",
          ),
          inside(
            "Chairs by the window",
            "Number the seats from left to right starting at one and cross out both even seats because the camera clears them.",
          ),
          inside(
            "The split screen",
            "Fold your lineup in half between the middle names and clear everyone on the left half of the original sheet.",
          ),
          inside(
            "The last two receipts",
            "A receipt clears the rightmost suspect and the only person next to them, so circle the two who remain.",
          ),
          inside(
            "Three bells",
            "Number your row from one on the left and keep only the two suspects whose seat numbers add up to three.",
          ),
        ),
        stage(
          "Verdict",
          inside(
            "The mirror witness",
            "A mirror shows the culprit to the right of the other finalist, so reverse the reflection to name the culprit and invent a motive.",
          ),
          inside(
            "Shortest escape",
            "The culprit sat closer to the left exit than the other finalist, so trace the shorter path and explain where the charm went.",
          ),
          inside(
            "The heavy coat",
            "The two remaining coats hang in lineup order and the charm falls from the right coat, so name its owner and explain how it got there.",
          ),
          inside(
            "Clockwise confession",
            "Put the two finalists in lineup order at nine and three on a clock and name the first person reached clockwise from noon.",
          ),
          inside(
            "The tiny paw print",
            "A cat dropped the charm beside the finalist with the lower original seat number counted from the left, so tell their side of the story.",
          ),
          inside(
            "The backwards film",
            "In footage played backward the charm flies from the left finalist's hand to the counter, so act out what actually happened.",
          ),
          inside(
            "The paper arrow",
            "Draw an arrow from the left finalist to the right one and name the culprit at its tip, then invent a reason they took the charm.",
          ),
        ),
      ],
    },
    {
      id: "sea",
      name: "Pocket ocean",
      description: "Run a little marine expedition using a tabletop, a window or a trip to the shore.",
      stages: [
        stage(
          "Embark",
          inside(
            "Paper submarine",
            "Fold paper into a narrow viewing tube and scan a blue object for a texture that could pass for an alien reef.",
          ),
          outside(
            "The inland harbor",
            "Find a puddle, pond or fountain and draw a harbor map that treats every visible edge as a coastline.",
          ),
          inside(
            "A bowl for an ocean",
            "Fill a shallow bowl halfway with water and float a scrap of cork or a leaf on the surface as your research vessel.",
          ),
          inside(
            "Library dive",
            "Find a picture of a marine creature in a book and choose one unusual detail for your crew to investigate.",
          ),
          paidInside(
            "The aquarium window",
            "Visit an aquarium and choose one tank to watch for five minutes from the same spot.",
          ),
          outside(
            "An empty patch of beach",
            "At the shore, mark out a postcard-sized patch of sand with your eyes and count how many colors are in it.",
          ),
          inside(
            "Blue desk survey",
            "Collect five household objects in shades of blue and arrange them from the color of shallow water to the deepest ocean.",
          ),
        ),
        stage(
          "Dive",
          inside(
            "The spoon tide",
            "Drag a spoon slowly through a bowl of water and count how many times a floating scrap moves after you stop.",
          ),
          inside(
            "A shoal of paper fish",
            "Cut five tiny fish from scrap paper and try three ways of arranging them to look like one much larger fish.",
          ),
          outside(
            "Wave detective",
            "Spend two minutes watching ripples on a pond or waves at the shore and draw the outline of the biggest one.",
          ),
          inside(
            "How a spiral grows",
            "Start with a tiny pencil curl and widen the space between each turn until your shell fills a whole page.",
          ),
          inside(
            "Deep sea disguise",
            "Hide a paper fish on a patterned surface by copying the colors and shapes beneath it onto its back.",
          ),
          inside(
            "Rescue the cargo",
            "Build a boat from a small sheet of foil and count how many beans it can carry across a bowl of water without sinking.",
          ),
          outside(
            "Find a land reef",
            "Look for a cluster of stones or tree roots that resembles a reef and imagine three creatures that could hide there.",
          ),
        ),
        stage(
          "Surface",
          inside(
            "A treasure at one inch",
            "Draw a tiny treasure map with a spoon for a ship, a cup for a whirlpool and a dotted path to a missing pearl.",
          ),
          inside(
            "Message in a jar",
            "Write a field report in twelve words, roll it up and leave it in a clean empty jar on your shelf.",
          ),
          inside(
            "Souvenir shell",
            "Fold a scrap of paper into a fan, pinch one end together and decorate the ridges like a scallop shell.",
          ),
          outside(
            "The harbor flag",
            "Sketch a three-shape flag for your expedition and hold it outdoors to see which way your ship might sail.",
          ),
          inside(
            "A captain's warning",
            "Draw a warning sign for an imaginary sea hazard inspired by the most surprising thing you found on your dive.",
          ),
          inside(
            "Marine museum audio tour",
            "Give a 20-second guided tour of your dive to an imaginary visitor, including one extravagant claim about the view.",
          ),
          inside(
            "Build a pocket aquarium",
            "Draw a scene from your expedition inside a folded card and cut a porthole in the front to peek through.",
          ),
        ),
      ],
    },
    {
      id: "letters",
      name: "Postcard bureau",
      description: "Open a tiny post office for personal notes, imaginary stamps and future surprises.",
      stages: [
        stage(
          "Stationery",
          inside(
            "Cereal box stationery",
            "Cut a postcard-sized rectangle from a clean box and use the plain side as a canvas for a handwritten message.",
          ),
          inside(
            "The color of today",
            "Pick three colors that sum up your day and draw a striped border with a gap for an imaginary stamp.",
          ),
          outside(
            "View from a bench",
            "Take paper and a pencil outside and draw the outline of the nearest roof along the top of your card.",
          ),
          inside(
            "Scrap paper mosaic",
            "Tear scraps into small squares and use them to make a pixel heart or a tiny landscape on the front of a folded note.",
          ),
          paidInside(
            "The postcard rack",
            "Choose a postcard showing a place you pass often and reserve one corner for a detail the photographer missed.",
          ),
          inside(
            "Invisible stationery",
            "Make a card from a folded sheet and hide a tiny drawing between the folds for the reader to discover.",
          ),
          inside(
            "An envelope with a window",
            "Cut a shape in a spare envelope and position a drawing inside so only a small clue shows through.",
          ),
        ),
        stage(
          "Write",
          inside(
            "A small kindness, in detail",
            "Describe one ordinary thing someone did for you and include a detail that lets them know you noticed.",
          ),
          inside(
            "Greetings from the future",
            "Pretend it is five years from today and write home about a surprisingly ordinary morning in your future life.",
          ),
          outside(
            "Field report from one block away",
            "Walk one block, pause and write about three things that make this spot feel different from home.",
          ),
          inside(
            "The three-line invitation",
            "Invite a friend to an imaginary festival with a date, a peculiar dress code and a prize for arriving first.",
          ),
          inside(
            "A letter from the lost sock",
            "Write a postcard from the point of view of a missing object enjoying an extravagant vacation.",
          ),
          inside(
            "Five senses, five lines",
            "Give the reader a tiny tour of your day with one short line for each sense and no place names.",
          ),
          inside(
            "Advice for a younger you",
            "Share one small trick you wish you had known earlier and illustrate it with a stick figure in the margin.",
          ),
        ),
        stage(
          "Post office",
          inside(
            "The world's smallest stamp",
            "Draw a stamp the size of your thumbnail with a portrait of a favorite snack and a price in an invented currency.",
          ),
          inside(
            "Sunday delivery",
            "Fold the message, write the date of next Sunday on the outside and place it where you keep your breakfast supplies.",
          ),
          inside(
            "Secret postmark",
            "Make a round postmark from your initials and today's date and add three wavy cancellation lines beside it.",
          ),
          inside(
            "The traveling bookmark",
            "Tuck the card into a book you own at the page matching today's day of the month for a surprise on your next read.",
          ),
          paidInside(
            "The keepsake sleeve",
            "Pick up a clear postcard sleeve and slip in your finished note with a paper label marking the first issue of your collection.",
          ),
          inside(
            "A postal puzzle",
            "Cut a copy of your note into six uneven pieces and make a paper pouch marked with the number of pieces inside.",
          ),
          inside(
            "The reply slip",
            "Add a small strip of paper with one question, fold the card around it and save the whole thing for a future reply.",
          ),
        ),
      ],
    },
    {
      id: "pixels",
      name: "Tabletop arcade",
      description: "Turn coins, paper and a pencil into three little arcade games with a score to beat.",
      stages: [
        stage(
          "Player one",
          inside(
            "Pencil slalom",
            "Draw ten alternating gates on paper and guide a pencil line through them in ten seconds for one point per clean gate.",
          ),
          inside(
            "Coin stack sprint",
            "Stack ten coins one at a time using only one hand and aim to keep the tower standing for five seconds.",
          ),
          inside(
            "Paper cup basketball",
            "Take five shots with a crumpled paper ball from an arm's length away and score two points each time it lands in a cup.",
          ),
          outside(
            "Sidewalk joystick",
            "Draw four arrows in chalk, have a friend call a ten-move sequence and tap each matching arrow with a toe for one point.",
          ),
          inside(
            "Pixel memory",
            "Study ten coins on a grid for ten seconds, cover it and redraw their positions for one point per match.",
          ),
          inside(
            "Button shuffle",
            "Lay out five numbered scraps in random order and time how fast you can tap them from one to five and back without a miss.",
          ),
          inside(
            "Bonus fruit",
            "Draw ten cherries in thirty seconds with your other hand and count one point for each pair of stems that meet at the top.",
          ),
        ),
        stage(
          "Level two",
          inside(
            "Pocket pinball",
            "Prop two pencils on a book as bumpers and slide a coin between them toward a paper goal for three points per hit in five tries.",
          ),
          inside(
            "The vanishing floor",
            "Balance five coins on a sheet of paper and keep folding it in half, scoring a point for every fold that keeps all five on board.",
          ),
          inside(
            "Maze exchange",
            "Draw a maze in 30 seconds and swap with a friend, then race to reach the exit with one continuous line and no wall crossings.",
          ),
          outside(
            "Shadow invaders",
            "Draw five chalk targets outside and score a point for each one you cover with a hand shadow in 20 seconds.",
          ),
          inside(
            "Match three",
            "Scatter three sets of three matching objects on the table and race the clock to sort them using a spoon in your other hand.",
          ),
          inside(
            "Alien alphabet",
            "Give yourself one minute to turn the first ten letters of the alphabet into ten different aliens with eyes and feet.",
          ),
          inside(
            "The moving target",
            "Slide a paper ring across the table while a friend tries to drop a bean into it, then swap after five attempts and count hits.",
          ),
        ),
        stage(
          "Boss battle",
          inside(
            "The three-cup guardian",
            "Hide a coin under one of three cups and swap two cups five times while a friend watches, then let them guess and trade roles.",
          ),
          inside(
            "Final boss dominoes",
            "Stand ten folded paper tents in a row and earn one point for each that falls after a single puff of air.",
          ),
          inside(
            "High score hijack",
            "Replay your favorite round with half the time or half the attempts and earn a bonus life if you match or beat your first score.",
          ),
          inside(
            "The paper dragon",
            "Draw a dragon with ten scales and take ten turns dropping a bean from a handspan above it, aiming to hit five different scales.",
          ),
          outside(
            "The shrinking island",
            "Chalk three rings outdoors and toss five rolled socks from two steps away for one, two or three points as the rings get smaller.",
          ),
          inside(
            "One last checkpoint",
            "Balance a coin on the back of your hand and move it between two table corners five times without dropping it for a perfect run.",
          ),
          inside(
            "The final pattern",
            "Have a partner draw five symbols, study them for five seconds and redraw them backward for one point per correct position.",
          ),
        ),
      ],
    },
  ];

  globalThis.DipRecipes = { routes };
})();
