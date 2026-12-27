import {t} from "./language.js"
import {fieldNotes} from "./trails-zh.js"
import {travelLocales} from "./travel-locales.js"
import {mapStamp} from "./map-stamps.js"

// Scene and prompt order form the permanent ticket numbers in saved books.
const designs = {
  shore: {
    name:"Salt air", color:"#ad3223",
    quests:[
      {title:"The first glimpse", mode:"write", prompt:"When did the view first change on the way there? Write what filled the window just before and just after."},
      {title:"Two parallel lines", mode:"photo", prompt:"Find a photo where two lines lead you into the distance. Look for tracks, a jetty, a railing or the edges of a road."},
      {title:"Pocket museum", mode:"either", prompt:"Pick a tiny thing that made the trip home in your pocket. Photograph it or write the label it deserves in a museum."},
      {title:"Station music", mode:"write", prompt:"Spell out the rhythm of a sound from the ride. Add one line about what happened whenever you heard it."},
      {title:"One stop early", mode:"either", prompt:"Which detour do you remember better than the route? Keep a picture of the find or jot down directions from the wrong turn."}
    ]
  },
  tower: {
    name:"Afterglow", color:"#824477",
    quests:[
      {title:"First light on", mode:"either", prompt:"Find a lamp, sign or kitchen window that lit up before the sky went dark. Save the picture or describe its color against the sky."},
      {title:"A local clock", mode:"write", prompt:"Describe the time of day without using a number. Try the length of a queue, a closing shutter or the smell from a bakery."},
      {title:"Eyes up", mode:"photo", prompt:"Choose a photo taken looking up. Keep a sliver of roof, wire or treetop at the edge to give the sky a frame."},
      {title:"Meet me here", mode:"write", prompt:"Write a meeting note that would get a friend to one particular corner. Leave out street names and rely on what you saw."},
      {title:"A room outside", mode:"either", prompt:"Where did a patch of pavement feel like someone’s living room? Show the chairs, plants or games in a photo or a few words."}
    ]
  },
  lake: {
    name:"Still water", color:"#1b6483",
    quests:[
      {title:"An upside-down world", mode:"photo", prompt:"Choose a photo of a reflection. A spoon, puddle or dark shop window can hold a whole skyline."},
      {title:"The missing view", mode:"write", prompt:"What did the fog, a crowd or a closed gate hide? Write down the smaller thing you noticed while you waited."},
      {title:"Three distances", mode:"either", prompt:"Frame one thing within reach, one across the way and one on the horizon. Keep the photo or name all three in order."},
      {title:"The exact blue", mode:"write", prompt:"Give a color from the trip a paint name using two things you remember from that day. Explain where you saw it."},
      {title:"A ripple", mode:"either", prompt:"What broke a moment of stillness? Add a photo of the trace it left or describe the first movement you saw."}
    ]
  },
  hills: {
    name:"Open sky", color:"#634991",
    quests:[
      {title:"Halfway up", mode:"write", prompt:"What made you pause on a climb or a long walk? Write about the view from the place you stopped to catch your breath."},
      {title:"Wind without wind", mode:"either", prompt:"Find the wind in a bent stem, a sleeve or a flag. Keep a photo or describe how you knew which way it blew."},
      {title:"Stripes of land", mode:"photo", prompt:"Find a landscape in bands of color. Rows of awnings, garden beds or rooftops work just as well as fields."},
      {title:"A slower mile", mode:"either", prompt:"Choose one detail you would have missed going faster. Show it close up or describe where to look for it."},
      {title:"Follow the scent", mode:"write", prompt:"Start with a smell that reached you before you saw its source. Write where it led you and whether you guessed right."}
    ]
  },
  ferry: {
    name:"Far shore", color:"#116b6e",
    quests:[
      {title:"Last thing visible", mode:"write", prompt:"As you left a place, what stayed in sight the longest? Follow it in one sentence until it disappeared."},
      {title:"In transit", mode:"photo", prompt:"Choose a photo from the stretch between two destinations. Look for the edge of a deck, a seat or a window in the frame."},
      {title:"Time to spare", mode:"either", prompt:"Find a gap between departures. Keep a photo of what filled it or write how you spent those spare minutes."},
      {title:"A small goodbye", mode:"either", prompt:"What gesture marked a parting? Keep the photo or describe the last wave, packed snack or note left behind."},
      {title:"Packing slip", mode:"write", prompt:"List three things you carried on the way out and one thing you brought back. Which changed the weight of your bag most?"}
    ]
  },
  maple: {
    name:"Red eaves", color:"#9a491d",
    quests:[
      {title:"One bright fleck", mode:"photo", prompt:"Find a mostly quiet picture with one startling patch of color. Try a leaf, a bright umbrella or a painted door."},
      {title:"Built by hand", mode:"either", prompt:"Find a joint, tile or carved edge where you can see how something was made. Save a close-up or describe the craft."},
      {title:"The worn step", mode:"write", prompt:"Where had other travelers left a mark before you arrived? Describe the feel of a polished rail, worn stone or softened seat."},
      {title:"Season in miniature", mode:"either", prompt:"Find a tiny clue to the season in the corner of a picture. Keep the shot or explain the clue without naming the month."},
      {title:"Looking back", mode:"write", prompt:"Recall turning around on a path or a stairway. What did the same route reveal from the other direction?"}
    ]
  },
  forest: {
    name:"Wild paths", color:"#326344",
    quests:[
      {title:"A shy neighbor", mode:"either", prompt:"Recall a wild visitor, even a beetle on a wall. Save a photo from a distance or describe its one most surprising move."},
      {title:"Sound map", mode:"write", prompt:"Place yourself back on a quiet path. Write down one sound behind you, one overhead and one close to your feet."},
      {title:"Tiny trail", mode:"photo", prompt:"Find a trail left by something small. Look in your photos for footprints, a nibbled leaf, a web or a line of ants."},
      {title:"Sign of life", mode:"write", prompt:"Where was a plant growing in the least likely spot? Give it an address precise enough for someone to find it again."},
      {title:"Dappled light", mode:"either", prompt:"Catch the pattern that light made through a canopy, fence or curtain. Keep a picture or compare the shapes to something familiar."}
    ]
  },
  snow: {
    name:"Blue hush", color:"#374e83",
    quests:[
      {title:"Warming up", mode:"write", prompt:"Describe going inside after being out in the weather. Which part of you felt the change first?"},
      {title:"Vanishing edges", mode:"photo", prompt:"Find a picture where snow, mist, rain or deep shade made two things blend together. Look closely for the seam."},
      {title:"Borrowed warmth", mode:"either", prompt:"Who lent you a little comfort on the road? Keep a photo of the object or place, or write them a one-line thank-you."},
      {title:"A little quieter", mode:"write", prompt:"What was the quietest moment of your trip? Name the faint sound you could hear only because everything else went still."},
      {title:"A passing mark", mode:"either", prompt:"Find a mark that soon disappeared, like steam on glass or a footprint in sand. Keep the picture or write what erased it."}
    ]
  },
  canal: {
    name:"Night stalls", color:"#963250",
    quests:[
      {title:"First bite", mode:"write", prompt:"Describe one bite using only texture, temperature and sound. Reveal the name of the food in the last line."},
      {title:"A stall in motion", mode:"either", prompt:"Recall the quickest pair of hands you saw at work. Save a photo of the finished item or describe the steps you could follow."},
      {title:"A sign to keep", mode:"photo", prompt:"Find the sign you could recognize from a block away. Pick a photo that shows what made it stand out from its neighbors."},
      {title:"Small change", mode:"write", prompt:"Which little purchase made your evening better? Write a receipt with the item, the price if you remember it and what it bought you in time or joy."},
      {title:"Leaving the bustle", mode:"either", prompt:"Where did the crowd suddenly thin out? Show the threshold in a photo or describe the first sound you heard beyond it."}
    ]
  },
  lisbon: {
    name:"Hill bells", color:"#a45312",
    quests:[
      {title:"Best seat aboard", mode:"write", prompt:"Give one seat on a bus, bench or tram a glowing review. What could you see from there that someone at the other end would miss?"},
      {title:"A broken pattern", mode:"photo", prompt:"Find a row of tiles, windows or seats with one odd piece in it. Choose a photo wide enough to make the exception a little puzzle."},
      {title:"Stowaway", mode:"either", prompt:"Look for a hitchhiker such as a petal on a roof or a seed on your sock. Show it in a picture or trace the ride it took with you."},
      {title:"A street in verbs", mode:"write", prompt:"Revisit a busy stretch of pavement in your mind. Write five things that happened there, each starting with a different verb."},
      {title:"Balcony garden", mode:"either", prompt:"Find a garden squeezed into an unlikely container. Save a photo or describe the pot and what was spilling over its rim."}
    ]
  },
  paris: {
    name:"Blue hour", color:"#384585",
    quests:[
      {title:"Behind the postcard", mode:"write", prompt:"Pick your most postcard-worthy photo. Describe what was directly behind the camera when you took it."},
      {title:"Table for two", mode:"either", prompt:"Who would have loved your spot at a café or picnic? Share a picture of their seat or write a tiny invitation naming the best thing on the table."},
      {title:"A borrowed frame", mode:"photo", prompt:"Find a photo in which an arch, keyhole or pair of branches makes a frame inside the frame. Look for a second scene tucked into the opening."},
      {title:"The word I kept", mode:"write", prompt:"Which word did you keep hearing or seeing on the trip? Write where you first noticed it and what you came to associate with it."},
      {title:"A lovely accident", mode:"either", prompt:"Look through the photos you almost deleted. Keep one crooked or blurry shot, or explain what it caught that the careful ones lost."}
    ]
  },
  amsterdam: {
    name:"Tulip lane", color:"#8a365d",
    quests:[
      {title:"Unusual cargo", mode:"either", prompt:"What was the most surprising thing you saw someone moving on two wheels or two feet? Keep a picture or describe the balancing act."},
      {title:"Street etiquette", mode:"write", prompt:"Recall a place where everyone seemed to know when to give way. Write the unwritten rule you picked up by watching."},
      {title:"Round and round", mode:"photo", prompt:"Find three circles of different sizes in one picture. Start with a wheel, a plate or a clock and hunt for two more."},
      {title:"A leaning row", mode:"either", prompt:"Pick out the wonkiest member of a row of houses, fence posts or trees. Photograph the lineup or describe which way each neighbor leaned."},
      {title:"Market bouquet", mode:"write", prompt:"Choose three colors you saw at a street stall. Write a little bouquet for someone at home, naming what each color came from."}
    ]
  },
  zermatt: {
    name:"High rails", color:"#964027",
    quests:[
      {title:"Proof of scale", mode:"photo", prompt:"Look for a picture where a tiny familiar thing gives away the size of a mountain, wall or ship. A door or a parked car works beautifully."},
      {title:"Going up", mode:"write", prompt:"How could you tell you were gaining height without looking down? Describe a change in your ears, breath, clothes or surroundings."},
      {title:"Weather in layers", mode:"either", prompt:"Which layer did you keep taking off and putting back on? Show it slung over a bag or write its itinerary for the day."},
      {title:"Out of the tunnel", mode:"either", prompt:"Pick a sudden change from dark to bright on the trip. Find a photo where the light spills in or capture that first blink in words."},
      {title:"A single day pack", mode:"write", prompt:"Repack one day of the trip from memory. Name the one thing you would bring twice and the one thing that could have stayed home."}
    ]
  },
  prague: {
    name:"Stone arches", color:"#75412e",
    quests:[
      {title:"A bridge in halves", mode:"write", prompt:"Pick a crossing you remember. Give the starting side and the far side one sentence each, ending both sentences with the same word."},
      {title:"A good repair", mode:"either", prompt:"Find a careful patch on a coat, building or well-loved bag. Save a picture of the join or describe how the new piece met the old."},
      {title:"Face in the crowd", mode:"photo", prompt:"Spot a face in a statue, knocker, drain cover or pair of windows. Find a photo that shows its expression."},
      {title:"The audience", mode:"write", prompt:"Think of a performance you stumbled on, from a busker to a bird in full song. Write about the first listener who stopped and what they did next."},
      {title:"A moving shadow", mode:"either", prompt:"Find a shadow that reached across a path or climbed a wall. Save its shape in a photo or write a riddle about what cast it."}
    ]
  },
  venice: {
    name:"Gold wake", color:"#8c5c12",
    quests:[
      {title:"Delivery day", mode:"either", prompt:"How did parcels, bread or fresh flowers reach a doorway on your route? Keep a picture of the last few yards or describe the handoff."},
      {title:"A left turn", mode:"write", prompt:"Recall a moment when your map stopped making sense. Write the question you asked and the clue that put you back on course."},
      {title:"A ribbon of light", mode:"photo", prompt:"Find a photo where sunlight picked out a single narrow edge. Try the rim of a glass, a boat’s prow or a strand of hair."},
      {title:"Through the walls", mode:"write", prompt:"What did you hear around a corner before you could see its source? Write your first guess and what you actually found."},
      {title:"Floating upstairs", mode:"either", prompt:"Find something hanging over a street or stretch of water. Save a photograph or describe the supports that held it in the air."}
    ]
  },
  cinque: {
    name:"White sail", color:"#216959",
    quests:[
      {title:"House by house", mode:"write", prompt:"Give directions to a memorable door using only colors and shapes. Check whether you can follow them in an old photo."},
      {title:"Small white sail", mode:"either", prompt:"Pick the smallest moving thing you could follow from a lookout. Save a photo that makes it hard to spot or narrate its path across the view."},
      {title:"The shape collector", mode:"photo", prompt:"Find a triangle hiding in a roofline, a sail, a sandwich or a gap between buildings. Pick a shot in which all three corners fit."},
      {title:"A portable feast", mode:"write", prompt:"Remember a meal you ate away from a table. Write down what served as your plate and which bite made the biggest mess."},
      {title:"Between the houses", mode:"either", prompt:"Look for a strip of sea, sky or hillside visible through a narrow lane. Keep a photo or measure the gap in something playful, like open umbrellas."}
    ]
  },
  santorini: {
    name:"Sea glass", color:"#175592",
    quests:[
      {title:"White on white", mode:"photo", prompt:"Choose a photo where two white things touch. Look for the tiny shift in shade or texture that tells them apart."},
      {title:"The extra page", mode:"write", prompt:"Who was the first person you wanted to show the trip to? Write the detail you told them first and the one you only remembered later."},
      {title:"A curve repeated", mode:"either", prompt:"Find the same curve at two scales, like a dome and a cup turned upside down. Pair them in a photo or name the two shapes and where you saw them."},
      {title:"Before the doors opened", mode:"either", prompt:"Find signs of a place waking up, such as wet steps or chairs still stacked. Keep a picture or describe the first bit of work you noticed."},
      {title:"The line home", mode:"write", prompt:"Connect a detail from the last day of your trip to an everyday object at home. Write the moment one made you think of the other."}
    ]
  }
}

// Keep the same objects across language changes so pinned prompts retain their identity.
export const trails=Object.fromEntries(Object.entries(designs).map(([key,design])=>{
  const notes=fieldNotes[key]
  const ja=travelLocales.ja.fieldNotes[key]
  const ko=travelLocales.ko.fieldNotes[key]
  return [key,{
    get name(){return t(design.name,notes.name,ja.name,ko.name)},
    color:design.color,
    quests:design.quests.map((q,i)=>({
      get title(){return t(q.title,notes.quests[i][0],ja.quests[i][0],ko.quests[i][0])},
      mode:q.mode,
      get prompt(){return t(q.prompt,notes.quests[i][1],ja.quests[i][1],ko.quests[i][1])}
    }))
  }]
}))

// Engravings share the same 100-unit die. The second path lays down solid ink.
const engravings = {
  shore: [
    "M35 64V40Q35 34 41 34H59Q65 34 65 40V64ZM34 64H66M40 64L34 73M60 64L66 73M38 69H62M41 34L50 26L59 34M42 26H58M25 48Q29 45 35 48M65 48Q71 45 75 48M25 54L29 52L33 54M67 54L71 52L75 54M29 60H32M68 60H71",
    "M39 39H48V50H39ZM52 39H61V50H52ZM35 52H65V64H35ZM40 58a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M55 58a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0"
  ],
  tower: [
    "M50 24V33M47 32H53L56 48H44ZM46 37L55 46M54 37L45 46M44 51L35 70M56 51L65 70M44 53L59 61M56 53L41 61M38 71Q50 53 62 71M28 46H35M25 51H33M22 56H29V62H35M77 52H71V60H66M65 42H73M31 33L32 37L36 38L32 39L31 43L30 39L26 38L30 37ZM63 27V35M59 31H67",
    "M40 46H60L59 51H41ZM36 60H64V64H36ZM46 29H54V33H46ZM31 69H40V72H35ZM60 69H69L65 72H60Z"
  ],
  lake: [
    "M24 53L35 46L48 30L52 30L66 47L76 53M40 40L44 43L49 39L54 43L57 38M24 57H76M28 62H45M56 62H72M35 67H55M59 67H64M43 72H52M25 43L30 41L34 43",
    "M58 34a5 5 0 1 0 10 0a5 5 0 1 0-10 0M24 53L35 46L40 40L44 43L49 39L54 43L57 38L66 47L76 53ZM33 53L41 47L38 53ZM46 53L50 44L51 53ZM58 53L56 46L64 53Z"
  ],
  hills: [
    "M46 60C44 54 34 48 34 40A16 15 0 0 1 66 40C66 48 56 54 54 60ZM45 55H55M50 25Q34 35 48 55M50 25Q66 35 52 55M25 49H32M67 54H76M26 44H30M68 38H73M29 62Q34 57 40 60M60 63L67 59L72 61M34 69Q43 63 58 72M50 69L65 66",
    "M45 58H55L54 64H46ZM50 25C41 29 39 40 48 55H52C61 40 59 29 50 25Z"
  ],
  ferry: [
    "M24 52H42L47 48H75L68 61H32ZM33 52V41H61L66 48M38 41V34H54V41M46 34V25M27 33Q31 32 33 36Q35 32 39 31M59 32Q62 31 65 35Q67 31 70 32M28 65Q32 61 38 65T49 65T60 65T70 65M39 71Q44 67 49 71T60 71",
    "M46 25L57 28L46 31ZM24 52H42L47 48H75L68 61H32ZM56 53H62V56H56ZM65 53H69V56H65ZM36 44H40V48H36ZM43 44H47V48H43ZM50 44H54V48H50ZM57 44H60V47H57Z"
  ],
  maple: [
    "M50 23V33M47 28H53M43 43V49M57 43V49M40 54V60M60 54V60M37 65V71H63V65M46 71V65M54 71V65M31 49V42L25 45M69 49V42L75 45M32 35L34 32M67 32L69 35",
    "M50 31Q45 40 33 39L39 44H61L67 39Q55 40 50 31ZM50 43Q41 51 28 49L36 55H64L72 49Q59 51 50 43ZM50 54Q39 61 25 59L33 65H67L75 59Q61 61 50 54Z"
  ],
  forest: [
    "M37 47Q50 40 63 47Q66 53 58 62L56 68Q50 74 44 68L42 62Q34 53 37 47ZM42 44Q41 39 34 37Q28 35 30 31M38 39L39 30M38 35L34 28M58 44Q59 39 66 37Q72 35 70 31M62 39L61 30M62 35L66 28M37 47Q31 40 24 43Q26 53 36 53M63 47Q69 40 76 43Q74 53 64 53M50 66V70",
    "M40 51Q46 50 46 56Q40 57 40 51ZM60 51Q54 50 54 56Q60 57 60 51ZM45 63Q50 60 55 63Q54 67 50 67Q46 67 45 63ZM36 50L29 45Q28 50 36 50M64 50L71 45Q72 50 64 50"
  ],
  snow: [
    "M28 56L49 39L70 56M34 53V66M64 53V65M30 66Q40 62 51 66T69 65M40 71Q48 69 55 73M57 45V38H62V50M49 24V34M44 27L54 32M44 32L54 27M31 39H39M35 35V43M69 37V43M66 40H72M24 53H26M72 51H76M60 34Q57 32 61 29",
    "M33 57L49 44L65 57V65Q56 68 50 65Q43 63 33 65ZM39 57H45V62H39ZM51 54H58V65H51Z"
  ],
  canal: [
    "M33 43Q27 44 37 50M67 43Q73 44 63 50M35 53L28 49L24 54M35 57L27 55L24 60M37 61L31 61L29 66M42 64L38 67L39 71M65 53L72 49L76 54M65 57L73 55L76 60M63 61L69 61L71 66M58 64L62 67L61 71M45 44V39M55 44V39M47 30L50 26L53 30",
    "M33 53C33 39 67 39 67 53C67 70 33 70 33 53ZM42 53a2 2 0 1 0 4 0a2 2 0 1 0-4 0M54 53a2 2 0 1 0 4 0a2 2 0 1 0-4 0M44 57Q50 61 56 57Q50 65 44 57ZM45 40a3 3 0 1 0 0-6a3 3 0 1 0 0 6M55 40a3 3 0 1 0 0-6a3 3 0 1 0 0 6M36 46Q22 45 29 33L34 39L37 31Q45 40 36 46ZM64 46Q78 45 71 33L66 39L63 31Q55 40 64 46Z"
  ],
  lisbon: [
    "M26 65L74 56M32 70L68 64M44 73L56 71M45 35L60 25M39 28L59 24M26 39L68 31M29 39L32 57L69 50L66 32M35 38L37 51M43 36L45 49M51 35L53 48M59 34L61 47M28 53L69 45",
    "M29 37L32 32L60 27L65 31ZM30 52L69 45L71 53L32 60ZM37 60a4 4 0 1 0 8-2a4 4 0 1 0-8 2M57 56a4 4 0 1 0 8-2a4 4 0 1 0-8 2"
  ],
  paris: [
    "M50 24V31M32 68H68M42 73H58M31 37V49M25 43H37M28 40L34 46M34 40L28 46M66 32V40M62 36H70M69 46V54M65 50H73M42 47H58M35 56H65",
    "M48 29H52Q54 51 69 68H60C57 56 43 56 40 68H31Q46 51 48 29ZM50 37L47 45H53ZM42 54L45 50H55L58 54Z"
  ],
  amsterdam: [
    "M24 57a10 10 0 1 0 20 0a10 10 0 1 0-20 0M56 57a10 10 0 1 0 20 0a10 10 0 1 0-20 0M34 57L41 41L50 57L61 41H41M34 57H50M41 41L39 36M35 36H43M66 57L59 35H65M50 41V33M47 72H55",
    "M44 24L48 28L50 23L53 28L56 24V29Q56 35 50 35Q44 35 44 29ZM50 40Q44 40 44 35Q50 35 50 40M50 40Q56 40 56 35Q50 35 50 40M47 57a3 3 0 1 0 6 0a3 3 0 1 0-6 0"
  ],
  zermatt: [
    "M24 51L35 44L48 26L56 29L65 45L75 50M39 39L45 42L49 37L54 42L58 39M34 69H66M42 73H58M25 61H29M71 61H75",
    "M24 51L39 39L45 42L49 37L54 42L60 39L75 50H68L59 46L61 51H57L50 43L44 51H40L43 45L32 51ZM29 52H62L71 60V63H29ZM33 55H39V60H33ZM42 55H48V60H42ZM51 55H57V60H51ZM60 55H62L67 60H60ZM36 64a3 3 0 1 0 6 0a3 3 0 1 0-6 0M56 64a3 3 0 1 0 6 0a3 3 0 1 0-6 0"
  ],
  prague: [
    "M24 48H76M25 58V63M75 58V63M28 64H43M48 64H69M39 69H56M47 74H53M31 48V37M67 48V37M28 40H34M64 40H70M50 23V31",
    "M37 48V31H44L50 26L56 31H63V48H57V40Q50 31 43 40V48ZM36 31L40 25L44 31ZM56 31L60 25L64 31ZM23 49H77V61H74C74 50 60 50 60 61H57C57 50 43 50 43 61H40C40 50 26 50 26 61H23Z"
  ],
  venice: [
    "M31 56L29 45M34 44H27M35 48H29M34 52H30M47 45L70 65M61 54L58 44L62 41L67 53M61 42L51 48M25 66H41M45 66H58M36 70H49M54 70H61M45 74H55M27 36H33M31 32H36M61 29H65",
    "M35 36a8 8 0 1 0 16 0a8 8 0 1 0-16 0M55 36a4 4 0 1 0 8 0a4 4 0 1 0-8 0M24 50Q38 62 74 49Q70 62 50 62Q31 62 24 50ZM58 43L62 40L66 49L60 51Z"
  ],
  cinque: [
    "M25 44L33 37L41 44V57M27 43V57M39 37L48 29L55 36M42 36V44M53 35V40M35 58L51 62M26 62H35M31 67H49M41 72H60M58 32V57M46 46H49",
    "M29 45H38V57H29ZM32 48H35V52H32ZM45 35H50V41H45ZM55 37L42 56H55ZM61 36Q72 46 74 55H61ZM39 58H75L68 65H48ZM58 32V26L66 29Z"
  ],
  santorini: [
    "M28 59H71M37 42V59M60 44V59M39 35Q48 25 57 35M48 23V30M45 26H51M25 47Q25 41 31 41Q37 41 37 47M26 47V59M31 38V41M66 43H74M66 49H75M66 55H74M30 64H47M51 64H68M35 69H53M58 69H63M47 74H54",
    "M35 44C35 26 61 26 61 44ZM40 46H58V59H40ZM46 59V53Q49 47 52 53V59ZM24 47H37V50H24ZM29 58V54Q31 50 33 54V58ZM64 34a3 3 0 1 0 6 0a3 3 0 1 0-6 0"
  ]
}

function svgElement(name,attrs) {
  const node=document.createElementNS("http://www.w3.org/2000/svg",name)
  for(const [key,value] of Object.entries(attrs)) node.setAttribute(key,value)
  return node
}

function postmark(scene) {
  const route=mapStamp(scene)
  if(route)return route
  const id=Object.hasOwn(trails,scene)?scene:"shore"
  return {name:trails[id].name,color:trails[id].color,number:Object.keys(trails).indexOf(id)+1,die:engravings[id]}
}

export function stamp(scene,earned=true) {
  const {name,color,number,die:[lines,solid]}=postmark(scene)
  const ink=earned?color:"#857766"
  const svg=svgElement("svg",{
    viewBox:"0 0 100 100",width:"100%",height:"100%",fill:"none",stroke:ink,
    "stroke-linejoin":"round","stroke-linecap":"round",role:"img",
    "aria-label":name+t(" postmark, ","邮戳，","の消印、"," 소인, ")+(earned?t("collected","已收集","収集済み","수집 완료"):t("uncollected","未收集","未収集","미수집"))
  })
  const die=svgElement("g",{transform:"rotate("+((number*7)%11-5)+" 50 50)"})
  svg.append(die)
  for(const [r,width] of [[47,3.2],[43.6,1],[30.4,1.5]]) {
    die.append(svgElement("circle",{cx:50,cy:50,r,"stroke-width":width}))
  }
  die.append(svgElement("path",{
    d:"M13 39L14.8 44L19 46L14.8 48L13 53L11.2 48L7 46L11.2 44ZM87 39L88.8 44L93 46L88.8 48L87 53L85.2 48L81 46L85.2 44Z",
    fill:ink,stroke:"none"
  }))
  const letters=svgElement("g",{"font-family":"Georgia,serif","font-weight":"bold","font-size":9.4,"text-anchor":"middle",fill:ink,stroke:"none"})
  for(const [index,letter] of [..."PAPER MILES"].entries()) {
    const glyph=svgElement("text",{x:50,y:16.3,transform:"rotate("+((index-5)*12)+" 50 50)"})
    glyph.textContent=letter
    letters.append(glyph)
  }
  const serial=svgElement("text",{x:50,y:91,"font-size":11})
  serial.textContent=String(number).padStart(2,"0")
  letters.append(serial)
  die.append(letters)
  die.append(svgElement("path",{d:"M15 60A36.5 36.5 0 0 0 37 84M85 60A36.5 36.5 0 0 1 63 84","stroke-width":4,"stroke-dasharray":".6 5"}))
  die.append(svgElement("path",{d:lines,"stroke-width":2.55}))
  if(earned) die.append(svgElement("path",{d:solid,fill:ink,"fill-rule":"evenodd",stroke:"none"}))
  else die.append(svgElement("path",{d:solid,"stroke-width":1.35}))
  return svg
}

// Use the same die for the screen and the print without loading remote SVG resources.
export function printStamp(ctx,scene,x,y,size) {
  const {color,number,die:[lines,solid]}=postmark(scene)
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(-.17)
  ctx.scale(size/100,size/100)
  ctx.translate(-50,-50)
  ctx.fillStyle=ctx.strokeStyle=color
  ctx.lineJoin=ctx.lineCap="round"
  for(const [r,w] of [[47,3],[43.5,1],[30.5,1.5]]) {
    ctx.beginPath()
    ctx.arc(50,50,r,0,2*Math.PI)
    ctx.lineWidth=w
    ctx.stroke()
  }
  ctx.lineWidth=2.55
  ctx.stroke(new Path2D(lines))
  ctx.fill(new Path2D(solid),"evenodd")
  ctx.textAlign="center"
  ctx.font="bold 9.4px Georgia"
  for(const [i,letter] of [..."PAPER MILES"].entries()) {
    ctx.save()
    ctx.translate(50,50)
    ctx.rotate((i-5)*Math.PI/15)
    ctx.fillText(letter,0,-33.7)
    ctx.restore()
  }
  ctx.fillText(String(number).padStart(2,"0"),50,91)
  ctx.setLineDash([.6,5])
  ctx.lineWidth=4
  ctx.stroke(new Path2D("M13 46A37 37 0 0 0 37 84M87 46A37 37 0 0 1 63 84"))
  ctx.restore()
}
