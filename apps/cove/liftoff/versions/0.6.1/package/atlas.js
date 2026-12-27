import {tripsJa,tripsKo} from "./journeys.js"
import {chooseText} from "./language.js"
import {tripsZh} from "./stories.js"
import {shiftDay, wall, localZone} from "./clock.js"
import {uid} from "./storage.js"

// Four real-world excursions in each sector. Planet lore is fictional.
export const sectors = ["First light", "Far shores", "Afterglow"]
export const worlds = [
  ["Amora",0,"Rose arch","At dusk the canyon walls trade echoes. Two voices arrive as one on the opposite shore.",
    "A date in three chapters","Find a view you both remember. Each of you chooses one nearby stop without telling the other.",
    "Choose a familiar spot and agree on a spending limit.","Each pick a surprise stop a short walk away.","Write one question about your first year together.","Walk the three stops and take a last-frame portrait."],
  ["Candle",3,"The twin suns","A parade of small gold shadows crosses the dunes every time the two suns change places.",
    "A birthday in little envelopes","Trade a big present for three tiny envelopes to open at breakfast, noon and sunset.",
    "Ask three friends for one very specific memory.","Make a morning, noon and dusk envelope.","Add one playful dare to each envelope.","Deliver the last envelope with a birthday wish."],
  ["Pelago",1,"Lantern bay","The first visitors followed the soft light of floating islands back to their ship after dark.",
    "The one-stop expedition","Make a short trip feel like a new country. Draw a paper map and set out with one question.",
    "Pick a transit stop that you always pass but never visit.","Check the return route and mark a rain shelter.","Pack a notebook and choose a local snack to find.","Send yourself a postcard with three discoveries."],
  ["Opaline",0,"The vow bridge","Two mineral springs meet under this arch. Each leaves a thin line of pearl in the rock.",
    "A pocket wedding archive","Capture the ceremony in words from people standing in different corners of the room.",
    "Choose three witnesses from different parts of your lives.","Give each person a card with a single sensory prompt.","Leave a collection box by the guest book.","Seal the cards and choose a date to open them."],
  ["Verdant",1,"Floating gardens","Seed pods drift between cliffs. Every new home starts with a single green shoot.",
    "Make a first-night box","Pack one small ritual to make your first evening in a new home feel familiar.",
    "Choose a favorite mug, a photograph and a small lamp.","Pack a simple first meal and the tools to serve it.","Mark the box with a hand-drawn house and carry it separately.","Set up one cozy corner before opening the other boxes."],
  ["Cinder",3,"Beacon station","A copper observatory sits on a dormant volcano. An orange light marks each successful transmission.",
    "Launch for one real person","Shrink a project to a ten-minute experience that one person can try from start to finish.",
    "Name the person and the result they should get.","Cut everything outside a ten-minute trial.","Rehearse with empty files and a fresh starting point.","Watch the first trial without explaining and write down one fix."],
  ["Saffron",3,"The story domes","The domes store old voices in layers of amber. Every visitor adds one new version of the story.",
    "A recipe across generations","Bring a family recipe back to the table and record how everyone remembers it differently.",
    "Choose a dish and ask two relatives how they make it.","Write both versions on opposite sides of a card.","Find the ingredient that gives each version its character.","Taste both versions and add a third family variation."],
  ["Glacia",2,"Aurora stairs","The glacier has a staircase that appears only at night. Each step shines for a moment behind you.",
    "A graduation walk","Walk backward through the places that taught you something and make a tiny field guide.",
    "Pick a first-day landmark and a favorite place to study.","Invite a classmate to add a third stop.","Print a blank map and find a pen for each person.","Walk the route and write a sentence for the next class."],
  ["Vesper",2,"The long signal","Friends on opposite ridges greet each other in pulses of violet sky light.",
    "A long-distance treasure hunt","Exchange three clues about a shared memory. Each person finds the answer in their own city.",
    "Agree on a time window that works in both time zones.","Write clues for a color, a sound and a snack.","Swap clues and take one photo for each answer.","Meet on a call to compare finds and plan the next hunt."],
  ["Laguna",1,"The island clock","Twice a day a sand path joins two islands. Footprints last only until the tide arrives.",
    "Replay the first hour","Return to a first encounter and compare what each of you noticed in those first sixty minutes.",
    "Pick a first meeting and draw its setting from memory.","Find one small item that was there that day.","Write three remembered details before comparing notes.","Exchange drawings and add a detail you missed."],
  ["Boreal",2,"Crystal mile","A chain of blue crystals rings as travelers pass. The last note is audible only from the summit.",
    "A finish line you can see","Make a small, physical record of a habit or skill you have worked to build.",
    "Choose one result you can show in a minute.","Photograph your starting point or find an early attempt.","Practice your demonstration and prepare a fallback.","Record a one-minute before-and-after and name the next challenge."],
  ["Evergreen",0,"Solstice crater","On the shortest day, the canyon catches a ribbon of sunlight and holds it until the stars come out.",
    "A holiday time capsule","Save a little of this season for the next one. Keep the ritual small enough to repeat.",
    "Choose a container and decide who will keep it.","Ask each guest for one prediction and one favorite moment.","Make a label with the place and opening date.","Seal the capsule and choose next year’s keeper."]
].map(([name,scene,place,lore,title,idea,...tasks],theme)=>({
  name,scene,theme,
  get place(){return chooseText(place,tripsZh[theme][0],tripsJa[theme][0],tripsKo[theme][0])},
  get lore(){return chooseText(lore,tripsZh[theme][1],tripsJa[theme][1],tripsKo[theme][1])},
  get title(){return chooseText(title,tripsZh[theme][2],tripsJa[theme][2],tripsKo[theme][2])},
  get idea(){return chooseText(idea,tripsZh[theme][3],tripsJa[theme][3],tripsKo[theme][3])},
  get tasks(){return chooseText(tasks,tripsZh[theme].slice(4),tripsJa[theme].slice(4),tripsKo[theme].slice(4))}
}))

export function excursion(theme, now=Date.now()) {
  const world=worlds[theme]
  const zone=localZone()
  const date=shiftDay(wall(now,zone).date,7)
  const seed=world.tasks.map((text,i)=>({text,before:[7,3,1,0][i],done:false}))
  return {theme,title:world.title,zone,date,time:"17:00",seed,yearly:false,note:""}
}

export function cleared(plan) {
  return !!plan?.items.length && plan.items.every(item=>item.done===true)
}

export async function land(sql,m,plan) {
  if (!cleared(plan) || m.sample || !m.revision || !plan.revision || m.archived) throw new Error("unavailable")
  const id=uid()
  // The same occurrence cannot issue a second stamp, even in another panel.
  await sql.execute("INSERT INTO landings (id,mission,cycle,theme,title,arrived,total,star) SELECT ?,?,?,?,?,?,?,0 WHERE EXISTS (SELECT 1 FROM plans p JOIN missions m ON m.id=p.mission WHERE p.mission=? AND p.cycle=? AND p.revision=? AND m.revision=? AND m.archived=0) ON CONFLICT(mission,cycle) DO NOTHING",
    [id,m.id,plan.cycle,m.theme,m.title,Date.now(),plan.items.length,m.id,plan.cycle,plan.revision,m.revision])
  const [stamp]=await sql.query("SELECT * FROM landings WHERE mission=? AND cycle=?",[m.id,plan.cycle])
  if (!stamp) throw new Error("stale")
  return stamp
}

export async function passport(sql) {
  const rows=[]
  for(let cursor=0;;) {
    const page=await sql.query("SELECT rowid AS cursor,* FROM landings WHERE rowid>? ORDER BY rowid LIMIT 100",[cursor])
    rows.push(...page)
    if (page.length<100) break
    cursor=page.at(-1).cursor
  }
  return rows.reverse()
}
