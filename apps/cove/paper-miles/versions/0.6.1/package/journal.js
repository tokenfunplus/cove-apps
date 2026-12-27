import {travelLocales} from "./travel-locales.js"
import {routes,stopById,newStops,stopText,stopTitles,routeScene} from "./routes.js"
import {locale,t} from "./language.js"
import {scenery,tales} from "./stories.js"
import {europe} from "./europe.js"

// All dates are local calendar days. Each print is an ID in this copy's media library.
const englishScenes = {
  shore: ["Coastal railway", "A scarlet tram curves above the sea among hydrangeas."],
  tower: ["Lantern lane", "At dusk, a red tower rises over a lantern-lit street."],
  lake: ["Mountain lake", "A vermilion gate stands in the still water below Mount Fuji."],
  hills: ["Lavender hills", "Balloons drift over striped fields of summer flowers."],
  ferry: ["Island crossing", "A ferry crosses the blue strait beyond a bank of sunflowers."],
  maple: ["Autumn roofs", "A pagoda lifts through the gold and vermilion maples."],
  forest: ["Deer grove", "Two deer stand by a sunlit path through bamboo."],
  snow: ["First snow", "A bridge leads to a warm teahouse under snowy pines."],
  canal: ["Night market", "Lanterns and a giant crab light up a city canal."],
  lisbon: ["Sunlit tram", "A yellow tram on a tiled street in Lisbon."],
  paris: ["Blue hour", "The Eiffel Tower glows above the Seine."],
  amsterdam: ["Canal houses", "A bicycle and tulips frame the canal."],
  zermatt: ["Mountain railway", "A rack train passes beneath the Matterhorn."],
  prague: ["Charles Bridge", "Golden lamps and autumn leaves on the river."],
  venice: ["Gondola", "A gondola floats beside striped mooring poles."],
  cinque: ["Lemon coast", "A sailboat below the colored houses of Cinque Terre."],
  santorini: ["Blue domes", "Whitewashed walls overlooking the Aegean."]
}

export const scenes=Object.fromEntries(Object.entries(englishScenes).map(([id,names])=>[id,[
  ...names
]]))
function labelScenes(){
  for(const [id,names] of Object.entries(englishScenes))scenes[id]=localized(id,names,"scenery")
  for(const s of newStops)scenes[s.id]=[t(...stopText(s,0)),t(...stopText(s,1))]
}

const localized=(id,source,field)=>locale()==="zh-CN"?(field==="scenery"?scenery:tales)[id]:travelLocales[locale()]?.[field][id]??source
labelScenes()
const year = [
  ["tower", "Tokyo", "The long way home.", "01-17",
   "The first lantern came on at half past four. By the time we reached the end of the lane, all the others had followed.\n\nWe let three trains go by and walked back under the tower, sharing a paper bag of hot chestnuts. There was still one in the pocket of my coat in March."],
  ["lake", "Hakone", "A mountain in a teacup.", "04-09",
   "A gust turned the lake the color of green glass. We stood by the big red gate while the clouds slowly unwound from Fuji.\n\nI tipped my thermos lid to take a sip. For just a second the white peak was there too, upside down in the tea."],
  ["shore", "Kamakura", "The train to the sea.", "06-12",
   "Between two houses, a sudden square of blue. Everyone on the tram leaned toward the same window.\n\nWe got off a stop early and followed the hydrangeas down to the shore. I put the ticket between the pages of my book. Even now, opening it brings back that little brass bell."],
  ["hills", "Biei", "Half past lavender.", "07-21",
   "The bicycle had one good gear, which was exactly one too few for these hills. We pushed it up the last stretch beside a field of purple.\n\nAt the top we lay in the grass and watched two balloons trade places without making a sound."],
  ["ferry", "Naoshima", "An island, slowly.", "09-03",
   "The last ferry got smaller and smaller until it could have been a white thread on the water. A woman in a straw hat waved long after the rest of us stopped.\n\nI bought a lemon soda and stayed on the pier until the bottle was warm."],
  ["maple", "Kyoto", "Stairs full of gold.", "11-15",
   "There were leaves in the gutter, leaves on every step and one bright red leaf on the shoulder of the man ahead of me.\n\nAt the top he turned to photograph the roofs. I took a picture of his coat instead."],
  ["forest", "Nara", "A very polite thief.", "11-17",
   "A spotted deer bowed. I bowed back. While we were exchanging courtesies a smaller one lifted the paper map out of my bag.\n\nWe traded it for a cracker. The bite marks now point the way to the grove."],
  ["snow", "Kanazawa", "The hush after snow.", "12-23",
   "Overnight the garden lost its edges. We crossed the wooden bridge, stepping into footprints the gardener had left before dawn.\n\nFrom the tea room I watched the snow slide off one pine branch. A whole year folded into that tiny sound."]
]

const originals=new Map([...year.map(([id,place,caption,,story])=>[id,{place,caption,story}]),...europe.map(p=>[p.scene,p]),
  ...newStops.map(({id,en:[place,caption,story]})=>[id,{place,caption,story}])])
export function originalStory(id){
  const stop=stopById.get(id)
  return stop?t(...stopText(stop,2)):localized(id,null,"tales")?.[2]??originals.get(id)?.story
}
const kinds={plan:["Plan","计划","予定","계획"],example:["Example","示例","作例","예시"],notes:["Notes","笔记","メモ","메모"],memory:["Memory","回忆","思い出","추억"]}
export function displayKind(page,code=locale()){
  const kind=Object.hasOwn(kinds,page.kind)?kinds[page.kind]:kinds.memory
  return kind[["en","zh-CN","ja","ko"].indexOf(code)]??kind[0]
}
const coverTitles={japan:["A Year in Japan","日本四季","日本の四季","일본의 사계"],europe:["One Line Across Europe","一条线，穿越欧洲","一本の線で巡る欧州","한 줄로 잇는 유럽"],...stopTitles}
function sampleTitle(id,title){
  const pair=coverTitles[id]
  return pair && pair[0]===title?t(...pair):title
}
function labelDemo(row){
  if(locale()==="en" || row.kind!=="example" || !originals.has(row.id))return row
  const source=originals.get(row.id)
  const stop=stopById.get(row.id)
  const view={...row}
  for(const [n,key] of ["place","caption","story"].entries()) if(row[key]===source[key]) view[key]=stop?t(...stopText(stop,n)):localized(row.id,stop,"tales")[n]
  return view
}
// Translating a sample and editing an unrelated field must not write a translation back to SQLite.
export function keepSource(view,old,values,keys){
  if(!old)return values
  for(const key of keys) if(view[key]===values[key])values[key]=old[key]
  return values
}

export const fields = "id, journey, place, caption, visited, story, scene, photos, favorite, position, modified"
const insert = "INSERT INTO memories (" + fields + ") VALUES (?,?,?,?,?,?,?,?,?,?,?)"
export const steps = [[
  {sql:"CREATE TABLE journeys (id TEXT PRIMARY KEY, title TEXT NOT NULL, created INTEGER NOT NULL)"},
  {sql:"CREATE TABLE memories (id TEXT PRIMARY KEY, journey TEXT NOT NULL, place TEXT NOT NULL, caption TEXT NOT NULL, visited TEXT NOT NULL, story TEXT NOT NULL, scene TEXT NOT NULL, photos TEXT NOT NULL, favorite INTEGER NOT NULL, position INTEGER NOT NULL, modified INTEGER NOT NULL)"},
  {sql:"CREATE INDEX book_order ON memories(journey, position)"},
  {sql:"CREATE TABLE ledger (id INTEGER PRIMARY KEY, revision INTEGER NOT NULL CHECK(revision >= 0), current TEXT NOT NULL)"},
  {sql:"INSERT INTO ledger VALUES(1,0,'shore')"},
  {sql:"INSERT INTO journeys VALUES('japan','A Year in Japan',1)"},
  ...year.map(([scene,place,caption,day,story],i)=>({
    sql:insert, params:[scene,"japan",place,caption,"2025-"+day,story,scene,"[]",0,i+1,scene==="shore"?10:i]
  }))
],[
  {sql:"ALTER TABLE memories ADD COLUMN kind TEXT NOT NULL DEFAULT 'notes'"},
  {sql:"ALTER TABLE memories ADD COLUMN source TEXT NOT NULL DEFAULT ''"},
  {sql:"ALTER TABLE memories ADD COLUMN planned TEXT NOT NULL DEFAULT ''"},
  {sql:"ALTER TABLE memories ADD COLUMN quest TEXT NOT NULL DEFAULT ''"},
  {sql:"ALTER TABLE memories ADD COLUMN collected TEXT NOT NULL DEFAULT ''"},
  {sql:"ALTER TABLE ledger ADD COLUMN pinned TEXT NOT NULL DEFAULT ''"},
  {sql:"CREATE TABLE deliveries (id TEXT PRIMARY KEY, outcome TEXT NOT NULL)"},
  {sql:"UPDATE memories SET kind='example' WHERE id IN ('tower','lake','shore','hills','ferry','maple','forest','snow') AND journey='japan'"}
],[
  {sql:"CREATE TABLE impressions(id TEXT PRIMARY KEY, slot INTEGER UNIQUE, ink TEXT NOT NULL, angle INTEGER NOT NULL)"},
  {sql:"CREATE TABLE finds(id TEXT PRIMARY KEY, found TEXT NOT NULL)"},
  {sql:"INSERT INTO journeys VALUES('europe','One Line Across Europe',0)"},
  ...europe.map(({scene,place,caption,visited,story},i)=>({
    sql:"INSERT INTO memories ("+fields+",kind) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
    params:[scene,"europe",place,caption,visited,story,scene,"[]",0,i+1,0,"example"]
  }))
],[
  {sql:"ALTER TABLE journeys ADD COLUMN cloth TEXT NOT NULL DEFAULT ''"},
  {sql:"ALTER TABLE journeys ADD COLUMN cover TEXT NOT NULL DEFAULT ''"},
  {sql:"UPDATE journeys SET cloth='teal',cover='shore' WHERE id='japan'"},
  {sql:"UPDATE journeys SET cloth='wine',cover='paris' WHERE id='europe'"}
],[
  {sql:"ALTER TABLE ledger ADD COLUMN locale TEXT NOT NULL DEFAULT 'en'"}
],routes.flatMap((route,i)=>[
  {sql:"INSERT INTO journeys (id,title,created,cloth,cover) VALUES (?,?,?,?,?)",
    params:[route.id,route.title[0],-1-i,["moss","ochre","navy","teal","wine","moss","plum","navy"][i],route.stops[0].id]},
  ...route.stops.map(({id,en:[place,caption,story]},n)=>({
    sql:"INSERT INTO memories ("+fields+",kind) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
    params:[id,route.id,place,caption,"2026-"+["03","09","02","01","04","10","07","11"][i]+"-"+String(n*2+3).padStart(2,"0"),story,id,"[]",0,n+1,-1-i,"example"]
  }))
])]

export function pageKind(page) {
  return page.kind==="plan"?"Plan":page.kind==="example"?"Example":page.kind==="notes"?"Notes":"Memory"
}
export function receipt(id,outcome) {
  return {sql:"INSERT INTO deliveries(id,outcome) VALUES (?,?)",params:[id,outcome]}
}

export function uid() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), b=>b.toString(16).padStart(2,"0")).join("")
}
export function addBook(id,title,cloth="",cover="") {
  return {sql:"INSERT INTO journeys (id,title,created,cloth,cover) VALUES (?,?,?,?,?)",params:[id,title,Date.now(),cloth,cover]}
}
export function reviseBook(id,title,cloth,cover) {
  return {sql:"UPDATE journeys SET title=?,cloth=?,cover=? WHERE id=?",params:[title,cloth,cover,id]}
}
export function savePage(page, editing) {
  const values = [page.journey,page.place,page.caption,page.visited,page.story,page.scene,JSON.stringify(page.photos),page.favorite,page.position,Date.now()]
  values.push(page.kind||"memory",page.source||"",page.planned||"",page.quest||"",page.collected||"")
  return editing
    ? {sql:"UPDATE memories SET journey=?,place=?,caption=?,visited=?,story=?,scene=?,photos=?,favorite=?,position=?,modified=?,kind=?,source=?,planned=?,quest=?,collected=? WHERE id=?",params:[...values,page.id]}
    : {sql:"INSERT INTO memories ("+fields+",kind,source,planned,quest,collected) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",params:[page.id,...values]}
}

export class Journal {
  constructor(sql) { this.sql = sql }

  async list(table, size) {
    const rows = []
    for (;;) {
      const batch = await this.sql.query("SELECT * FROM "+table+" ORDER BY id LIMIT ? OFFSET ?",[size, rows.length])
      rows.push(...batch)
      if (batch.length < size) return rows
    }
  }

  async read() {
    const [head] = await this.sql.query("SELECT * FROM ledger WHERE id=1")
    const books = await this.list("journeys",150)
    const pages = await this.list("memories",8)
    const impressions = await this.list("impressions",180)
    const finds = await this.list("finds",60)
    const [check] = await this.sql.query("SELECT revision FROM ledger WHERE id=1")
    if (check.revision !== head.revision) throw Error("stale")
    this.originalBooks = books.sort((a,b)=>b.created-a.created)
    this.originalPages = pages.map(page=>({...page,photos:JSON.parse(page.photos)})).sort((a,b)=>a.position-b.position)
    this.impressions = impressions.filter(mark=>mark.slot!=null)
    this.finds = new Set(finds.map(entry=>entry.id))
    this.head = head
    this.relabel()
  }
  relabel(){
    labelScenes()
    this.books = this.originalBooks.map(b=>({...b,title:sampleTitle(b.id,b.title)}))
    this.pages = this.originalPages.map(labelDemo)
  }
  sourcePage(view,changed){
    return keepSource(view,this.originalPages.find(row=>row.id===view?.id),changed,["place","caption","story"])
  }
  sourceTitle(view,newTitle){
    return this.originalBooks.find(row=>row.id===view.id && newTitle===view.title)?.title??newTitle
  }

  async commit(changes, pageId) {
    // A stale revision fails the CHECK constraint, rolling back the entire batch.
    await this.sql.transaction([{
      sql:"UPDATE ledger SET revision=CASE WHEN revision=? THEN revision+1 ELSE -1 END, current=? WHERE id=1",
      params:[this.head.revision,pageId]
    },...changes])
  }

  async recent() {
    const items = []
    for (let offset = 0; offset < 32; offset += 8) {
      const rows = await this.sql.query("SELECT m.id,m.journey,m.place,m.caption,m.visited,m.story,m.scene,m.kind,j.title FROM memories m JOIN journeys j ON j.id=m.journey ORDER BY m.modified DESC,m.id LIMIT 8 OFFSET ?",[offset])
      for (const input of rows) {
        const row=labelDemo(input)
        const item = {
          label:row.place, detail:[sampleTitle(row.journey,row.title),row.visited,displayKind(row)].filter(Boolean).join(" · "),
          content:[row.place,row.caption,row.visited,"Page type · "+pageKind(row),row.story].join("\n")
        }
        if (bytes(item)>15000) continue
        if (bytes([...items.map(entry=>entry.item),item])>60000) return items
        items.push({item,scene:row.scene})
      }
      if (rows.length < 8) break
    }
    return items
  }
}
export const bytes = obj => new TextEncoder().encode(typeof obj==="string" ? obj : JSON.stringify(obj)).length
export const clip = (s,len) => s.length<=len?s:s.slice(0,len).replace(/[\uD800-\uDBFF]$/,"")
export const pad = n => String(n).padStart(2,"0")
export function day(date) {
  return date ? new Date(date+"T12:00:00").toLocaleDateString(t("en-GB","zh-CN","ja-JP","ko-KR"),{day:"numeric",month:"long",year:"numeric"}) : t("Undated","未注明日期")
}
export function today() {
  const d = new Date()
  return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join("-")
}

function inferScene(text, fallback) {
  const landmark=routeScene(text)
  if(landmark)return landmark
  const clues = [
    [/里斯本|lisbon|lisboa/iu,"lisbon"],[/巴黎|埃菲尔|paris|eiffel|seine/iu,"paris"],[/阿姆斯特丹|郁金香|amsterdam|tulips/iu,"amsterdam"],
    [/马特洪峰|采尔马特|matterhorn|zermatt/iu,"zermatt"],[/布拉格|prague|praha/iu,"prague"],[/威尼斯|venice|venezia/iu,"venice"],
    [/五渔村|cinque terre/iu,"cinque"],[/圣托里尼|santorini/iu,"santorini"],
    [/箱根|하코네|hakone|fuji|lake|\u5bcc\u58eb|\u6e56/iu,"lake"], [/도쿄|tokyo|tower|\u6771\u4eac|\u4e1c\u4eac/iu,"tower"],
    [/kyoto|autumn|maple|\u4eac\u90fd|\u67ab|\u6953/iu,"maple"], [/nara|deer|forest|\u5948\u826f|\u68ee\u6797/iu,"forest"],
    [/金泽|kanazawa|snow|winter|\u96ea/iu,"snow"], [/osaka|canal|night|\u5927\u962a|\u591c/iu,"canal"],
    [/ferry|island|naoshima|\u5c9b|\u5cf6/iu,"ferry"], [/美瑛|biei|lavender|field|balloon|\u82b1\u7530/iu,"hills"],
    [/train|kamakura|coast|sea|\u938c\u5009|\u9570\u4ed3|\u6d77/iu,"shore"]
  ]
  return clues.find(([pattern])=>pattern.test(text))?.[1] || fallback
}

// Only day headings start pages. The full source remains in Original notes
// and in both manual split modes, including text before the first day.
const dayMarker=/(?:day[ \t]*\d+|\d+[ \t]*(?:日目|일[ \t]*차)|第[ \t]*[\d一二三四五六七八九十百两]+[ \t]*天)/iu
const heading=new RegExp("^[ \\t#*>-]*"+dayMarker.source,"imu")
const nextDay=new RegExp("\\n(?=[ \\t#*>-]*"+dayMarker.source+")","iu")
const leadingDate=new RegExp("^(?:"+dayMarker.source+"|\\d{4}-\\d\\d-\\d\\d)[\\s:*.：–—-]*","iu")
export function itineraryIntro(text) {
  const start=text.search(heading)
  if(start<=0)return ""
  const first=text.slice(start).match(heading)[0]
  return /(?:day[ \t]*0*1|0*1[ \t]*(?:日目|일[ \t]*차)|第[ \t]*(?:0*1|一)[ \t]*天)$/iu.test(first) ? text.slice(0,start).trim() : ""
}

export function plan(text,split="auto") {
  const clean = text.trim().replaceAll("\r","")
  const byDay = clean.split(nextDay)
  if(byDay.length>1 && itineraryIntro(clean))byDay.shift()
  const byHeading = clean.split(/\n(?=[ \t]*(?:#{1,4}\s+|\d{4}-\d\d-\d\d))/u)
  const parts = split==="one"?[clean]:split==="lines"?clean.split("\n"):byDay.length>1 || heading.test(clean) ? byDay : byHeading.length>1 ? byHeading :
    clean.split(/\n\s*\n|\n(?=\s*(?:[-*•]\s|\d+[.)]\s))/u)
  const pages = []
  for (let part of parts.filter(s=>s.trim())) {
    while (part.trim()) {
      const story = clip(part,3200)
      part = part.slice(story.length)
      const first = story.split("\n")[0].replace(/^[\s#*>•-]+|\*+$/gu,"").replace(/^\d+[.)]\s*/u,"")
      const subject = first.replace(leadingDate,"")
      const title = subject.split(/\s+[\u2014\u2013-]\s+|[:\uff1a]/u)[0].trim()
      const shortLine = story.split("\n").slice(1).find(s=>s.trim())?.trim() || ""
      const caption = shortLine.length<=32 ? shortLine : ""
      const visited = story.match(/\b\d{4}-\d\d-\d\d\b/u)?.[0] || ""
      pages.push({place:clip(title || first || t("Travel notes","旅途笔记"),64),caption,story,visited,scene:inferScene(story,Object.keys(scenes)[pages.length%Object.keys(scenes).length])})
    }
  }
  return pages
}
