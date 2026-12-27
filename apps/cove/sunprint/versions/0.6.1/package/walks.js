import {newWalks,newClues} from "./additions.js"
import {t,zh,language} from "./locale.js"
import {layer} from "./press.js"
import {specimens} from "./specimens.js"

export const walks=[
  {name:"Orchard wall",piece:"An orchard in bloom",season:"Spring",keys:["goldcup","spires","mist","buttercup","pink","cornflower"]},
  {name:"Fern hollow",piece:"The path under the trees",season:"Spring",keys:["fern","maidenhair","fiddle","bluebell","clover","bamboo"]},
  {name:"Hay meadow",piece:"A late summer walk",season:"Summer",keys:["lace","poppy","cosmos","lavender","wheat","dandelion"]},
  {name:"Water’s edge",piece:"Between two tides",season:"Autumn",keys:["lotus","seafan","umbels","horsetail","willow","sage"]},
  {name:"North wood",piece:"The last leaves",season:"Winter",keys:["maple","berry","pine","eucalyptus","gingko","hips"]},
  ...newWalks.map(([name,,piece,,season,keys])=>({name,piece,season,keys:keys.split(" ")}))
]

export const clues={...newClues,
  goldcup:"One orange cup, four soft folds. Look for a stem with a little bend.",
  spires:"I stack blue blossoms up a single tall spire.",
  mist:"My tiny white flowers scatter like stars on a branched spray.",
  buttercup:"Find the little yellow saucers held above divided leaves.",
  pink:"My petals are rose pink, my heart the colour of pollen.",
  cornflower:"My jagged cobalt crown sits on a thin green stem.",
  fern:"A single long arch of teeth forms a shelter on the page.",
  maidenhair:"My fine stems split into a stairway of little fans.",
  fiddle:"Follow a curled tip that looks like the scroll of a violin.",
  bluebell:"My two rows of small bells all look toward the ground.",
  clover:"Count the little heart-shaped leaflets in groups of three.",
  bamboo:"Two canes carry pairs of pointed brushstrokes.",
  lace:"Two broad constellations lean away from one another.",
  poppy:"A full rust-coloured blossom and a shy nodding bud share one stalk.",
  cosmos:"A wheel of golden petals, with a lacy stem and one small side bud.",
  lavender:"Three upright spikes tipped with purple.",
  wheat:"Three slender stalks out of which hang little golden grains.",
  dandelion:"My round head is coming apart. Look for seeds drifting away.",
  lotus:"I hold a pink cup high above one round leaf.",
  seafan:"Look for a frilly branching underwater shape with no leaves.",
  umbels:"Clusters of tiny flowers climb a very tall narrow stem.",
  horsetail:"My joints wear little skirts of needles. My tip is a cone.",
  willow:"My narrow leaves trail down from the branches like ribbons.",
  sage:"Plump pointed green leaves alternate along an upright stem.",
  maple:"One leaf, cut into deeply serrated fingers.",
  berry:"Small russet dots cluster at the ends of many little twigs.",
  pine:"Needles fan out from a woody spine like a bottle brush.",
  eucalyptus:"A column of pale rounded leaves, each the shape of a coin.",
  gingko:"One broad fan with a little notch sits on a long stalk.",
  hips:"Three red oval fruits among the toothed leaves of a rose."
}

export function bouquet(keys,style=0){
  const n=keys.length
  const layouts=[
    [[.5,.5,.65,0],[.33,.48,.48,-16],[.67,.52,.44,16],[.27,.55,.37,-18],[.5,.42,.47,0],[.73,.55,.35,22]],
    [[.5,.52,.75,-22],[.37,.36,.49,-37],[.65,.65,.44,140],[.26,.34,.37,-27],[.5,.51,.43,-20],[.76,.68,.36,146]],
    [[.5,.47,.57,12],[.35,.53,.39,-7],[.67,.53,.39,7],[.21,.52,.28,-5],[.5,.52,.34,0],[.79,.52,.28,5]]
  ]
  const layers=keys.map((key,i)=>{
    const [x,y,width,tilt]=layouts[style][(n*(n-1))/2+i]
    const w=width*(key==="umbels"?.46:["fern","lace"].includes(key)?1.19:1)
    return layer(key,x,y,w,tilt)
  })
  return {size:"square",title:t(specimens[keys[0]])+t(" study"),layers,time:[270,360,210][style]}
}
export function collectorPlate(walk){
  const layers=walk.keys.map((key,i)=>layer(key,[.205,.5,.795][i%3],i<3?.272:.647,key==="umbels"?.14:.27,0))
  layers.push({...layer("type",.5,.896,.56),text:t(walk.name),font:"italic",reserve:true})
  return {title:t(walk.piece),size:"portrait",time:270,layers}
}
