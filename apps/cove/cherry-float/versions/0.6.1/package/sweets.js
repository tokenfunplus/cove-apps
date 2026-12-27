import {due} from './pantry.js'
import {menu,readMix,servings,cleanName,ticket} from './menu.js'
import {specials} from './shop.js'

// Ready-to-assemble café plates. Quantities are per guest.
const dishes=[
  ['Berry shortcake','Jam & cream','Jam soaks into soft sponge. A bright orange fizz lifts the cold cream.',1,
    [[60,'g','plain sponge cake'],[40,'g','fresh strawberries'],[30,'g','whipped cream'],[8,'g','berry jam']],
    'Slice the sponge into two thin layers. Spread jam, half the whipped cream and sliced berries between them. Cap with cream and a whole berry.'],
  ['Caramel purin','Custard & burnt sugar','The soft custard cools the sharp edge of a strong coffee float.',3,
    [[1,'','individual custard pudding'],[10,'ml','caramel sauce'],[12,'g','whipped cream'],[1,'','cocktail cherry']],
    'Turn the chilled custard onto a saucer. Let the caramel flow down one side. Pipe a small rosette and sit the cherry on it.'],
  ['Matcha spiral','Tea & sponge','A little bitterness in the sponge brings out the melon in a milky float.',4,
    [[1,'','slice of matcha Swiss roll'],[12,'g','sweet red bean paste'],[1,'g','matcha powder']],
    'Stand the cut face of the roll upright. Add a small spoonful of red bean paste beside it and sift matcha over the rim.'],
  ['Citrus tart','Orange & almond','Orange wedges pick up the citrus in the tea. The crisp shell survives a long conversation.',6,
    [[1,'','mini tart shell'],[35,'g','vanilla custard'],[45,'g','peeled orange segments'],[5,'g','toasted almonds']],
    'Fill the shell with cold custard. Pat the segments dry, fan them over the top and tuck almonds around the edge.'],
  ['Coffee jewels','Roast & cream','Cold cubes give way to a little vanilla. Try them between sips of the coffee float.',7,
    [[100,'g','ready-made coffee jelly'],[20,'ml','pouring cream'],[10,'g','whipped cream']],
    'Dice the jelly into even cubes. Stack them loosely in a chilled glass dish. Pour cream along the inside edge and top with a small swirl.'],
  ['Butter stack','Maple & butter','A warm double stack makes a soft landing for a spoonful of cold berry ice cream.',5,
    [[2,'','thick pancakes'],[12,'g','salted butter'],[18,'ml','maple syrup']],
    'Warm the pancakes and stack them just off center. Balance the butter on top. Pour the syrup down the exposed edge.'],
  ['Banana tower','Banana & chocolate','Crunchy flakes interrupt the soft layers. A deep coffee float keeps the pairing bittersweet.',11,
    [[80,'g','banana slices'],[60,'g','chocolate ice cream'],[12,'g','cornflakes'],[15,'ml','chocolate sauce'],[15,'g','whipped cream']],
    'Stripe a tall glass with sauce. Alternate banana, flakes and ice cream. Finish with whipped cream and two slices of banana.'],
  ['Melon boat','Three chilled fruits','Cold juicy melon and a tart kiwi slice make the classic green soda taste even brighter.',0,
    [[65,'g','watermelon'],[50,'g','honeydew melon'],[30,'g','peeled kiwi']],
    'Keep a wedge of watermelon for the sail. Scoop the honeydew into balls, line a chilled bowl with kiwi slices and pile the fruit in the middle.'],
  ['Chestnut peak','Chestnut & cream','Chestnut is rich and earthy. Two different teas give it a clean, dry finish.',8,
    [[1,'','meringue nest'],[20,'g','whipped cream'],[50,'g','sweet chestnut spread'],[1,'','glazed chestnut']],
    'Fill the nest with cream. Snip a small hole in a piping bag and coil the chestnut spread around the cream. Crown it with a chestnut.'],
  ['Honey cube','Toast & vanilla','The contrast is the point. Break off a hot corner before the vanilla melts into it.',10,
    [[1,'','thick slice of toasted milk bread'],[12,'g','butter'],[15,'ml','honey'],[45,'g','vanilla ice cream']],
    'Cut a shallow grid in the hot toast. Brush with butter and drizzle with honey. Set a scoop in the center just before serving.'],
  ['Mint breeze','Mint & wafer','A cool mint scoop makes a quiet partner for the vivid blue citrus syrup.',2,
    [[65,'g','mint ice cream'],[1,'','waffle biscuit'],[1,'','sprig of mint'],[5,'g','dark chocolate curls']],
    'Chill a footed bowl. Add the scoop, tuck a biscuit behind it, then scatter chocolate curls and add the mint.'],
  ['Orchard slice','Apple & cinnamon','Sharp baked apple brings out the berry notes of the iced tea float.',9,
    [[1,'','slice of lattice apple pie'],[18,'g','vanilla cream'],[1,'g','ground cinnamon']],
    'Warm the slice, keeping the crust exposed. Spoon vanilla cream beside the pie and dust just the cream with cinnamon.']
]

export const sweets=dishes.map(([name,note,story,pair,items,method],id)=>({
  id,name,note,story,recommended:menu[pair],items,method
}))
export const garnishes={
  cherry:{title:'Cherry',item:[1,'','cocktail cherry'],step:'Place a drained cherry on the edge.'},
  wafer:{title:'Wafer',item:[1,'','wafer cookie'],step:'Add a wafer at the last moment.'},
  cream:{title:'Cream',item:[12,'g','whipped cream'],step:'Add an extra rosette of cream.'}
}
const requests=[
  [0,'Can you find a slice with a red berry like the roses on my stall?','I will wrap a bouquet in pink paper on my way home.'],
  [2,'A green spiral, please. It reminds me of a book scroll.','One clean curl. Even my bindings are never that neat.'],
  [3,'I need a little orange sun in a pastry shell.','That little sun could be a postage stamp.'],
  [1,'Something golden and wobbly with a dark caramel roof.','I will paint that reflection before it disappears.'],
  [7,'I would like something with a red sail and a cargo of green fruit.','A delicious little boat. I can see the harbor from here.'],
  [5,'Two round layers with a square of melting butter on top.','Like the festival drums, stacked up after the parade.'],
  [6,'A tower of banana and chocolate, tall as a radio aerial.','And the song of the evening is a chocolate duet.'],
  [10,'Something cool and minty with a crunchy diving board.','That woke me up faster than the first length of the pool.'],
  [4,'Dark little cubes in a glass bowl. A hint of roast between the frames.','I could watch that cream run through the cubes all night.'],
  [8,'A brown mountain with a single chestnut at the summit.','The express passes a hill that looks exactly like that.'],
  [9,'A golden cube with honey running through its cuts.','A woodcut you can eat. What a wonderful idea.'],
  [11,'A pastry lattice over apple, like crossed strings in a piano.','Pass me the fork. I have time for one last chorus.'],
  [1,'Which one looks like a little custard toy with a caramel lid?','Even its wobble gives me ideas for my workshop.'],
  [4,'I want dark squares of coffee jelly, no rattling biscuit.','Soft enough to eat in the reading room.'],
  [0,'After a morning baking bread, I dream of whipped cream between layers of strawberry sponge.','Tomorrow I will bring a fresh loaf. Save a slice for me.'],
  [2,'Find me a coil of green tea cake, wound like a watch spring.','Good timing. My afternoon appointment is here.']
]
export function request(guest){
  const [id,clue,thanks]=requests[guest.id]
  return {sweet:sweets[id],clue,thanks}
}
export const pairIdeas=[...menu,...specials]
export function readSet(value){
  const mix=readMix(value?.mix)
  if(!mix||!servings(value.n)||!cleanName(value.name)||!Number.isInteger(value.dish)||!sweets[value.dish])return null
  if(value.extra!==''&&(typeof value.extra!=='string'||!Object.hasOwn(garnishes,value.extra)))return null
  return {name:cleanName(value.name),mix,n:value.n,dish:value.dish,extra:value.extra}
}
function portions(set){
  const items=[...sweets[set.dish].items]
  if(set.extra)items.push(garnishes[set.extra].item)
  const lines=new Map()
  for(const [amount,unit,title] of items){
    const total=(lines.get(title)?.total||0)+amount*set.n
    lines.set(title,{total,unit,title})
  }
  return [...lines.values()]
}
export function plateItems(set){
  return portions(set).map(({total,unit,title})=>total+(unit?' '+unit:' ×')+' '+title)
}
export function directions(set){
  return sweets[set.dish].method+(set.extra?' '+garnishes[set.extra].step:'')
}
export function setTicket(set){
  const dessert=sweets[set.dish]
  return [ticket(set.name,set.mix,set.n),'',
    dessert.name+' · '+set.n+(set.n===1?' plate':' plates'),
    ...plateItems(set).map(item=>'- '+item),
    '','For each plate',directions(set)].join('\n')
}

// Reserve shared pantry quantities once for the entire set. Plant swaps apply
// to the float only, so regular dairy on a dessert remains a separate purchase.
const shared={
  'cocktail cherry':'cherry','wafer cookie':'wafer','whipped cream':'cream',
  'vanilla ice cream':'vanilla','chocolate ice cream':'chocolate'
}
export function setNeeds(set,profile){
  const all=new Map()
  function add(title,amount,unit,have){
    const key=title+'|'+unit
    const prev=all.get(key)
    all.set(key,{key,title,unit,have,amount:amount+(prev?.amount||0)})
  }
  for(const line of due(set.mix,set.n,profile)){
    add(line.fullTitle.replace('cherries','cherry').replace('cookies','cookie'),line.amount,line.full.split(' ')[1]||'',line.have)
  }
  for(const {title,total,unit} of portions(set)){
    const key=shared[title]
    const dairy=['cream','vanilla','chocolate'].includes(key)
    add(title,total,unit,dairy&&profile.plant?0:profile.stock[key]||0)
  }
  return [...all.values()].filter(({amount,have})=>amount>have).map(({key,title,unit,amount,have})=>{
    const need=amount-have
    return {key,qty:need+(unit?' '+unit:' ×'),title:need>1?title.replace('cocktail cherry','cocktail cherries').replace('wafer cookie','wafer cookies'):title}
  })
}
export function shoppingDraft(set,needs,checked){
  return ['Shopping list · '+set.name+' + '+sweets[set.dish].name+' · '+set.n+(set.n===1?' set':' sets'),
    ...needs.filter(x=>!checked.has(x.key)).map(x=>'[ ] '+x.qty+' '+x.title)].join('\n')
}
