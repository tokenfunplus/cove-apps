// Composition positions are fractions of the finished paper. Width is relative to paper width.
const layouts=[
 ["Thaw at dawn","春融破晓","portrait",210,"slate","arch",["snowdrop",.43,.43,.68,-8],["crocus",.63,.72,.42,13]],
 ["Tulip market","郁金花市","square",330,"blue","rule",["tulip",.28,.55,.38,-15],["tulip",.5,.43,.5,1],["tulip",.71,.61,.34,17]],
 ["Trumpet lesson","晨号练习","landscape",255,"teal","stamp",["narcissus",.29,.44,.39,-28],["chives",.59,.55,.32,5],["crocus",.76,.66,.24,32]],
 ["A fragrant tower","香塔","portrait",285,"plum","plain",["hyacinth",.51,.49,.91,-5],["mist",.77,.7,.34,24]],
 ["Velvet wings","丝绒双翼","sheet",390,"violet","oval",["iris",.49,.5,.56,8],["bluebell",.26,.62,.27,-21]],
 ["Longing","相思","square",240,"copper","arch",["hearts",.46,.47,.62,6],["snowdrop",.62,.68,.29,17]],

 ["Sun clock","日晷","square",255,"blue","oval",["sunflower",.48,.48,.64,11],["dill",.68,.63,.36,35]],
 ["Old garden wall","旧园墙","landscape",345,"plum","rule",["foxglove",.25,.47,.39,-13],["peony",.54,.57,.34,11],["rose",.75,.59,.29,18]],
 ["Ribbons of rain","雨丝","portrait",180,"teal","arch",["hydrangea",.49,.41,.77,4],["pearls",.21,.71,.34,13],["pearls",.79,.71,.35,-9]],
 ["Scent of summer","夏天的气息","sheet",240,"moss","stamp",["basil",.3,.53,.44,-25],["rosemary",.52,.46,.48,8],["chives",.69,.55,.43,22]],
 ["Table for two","双人餐桌","portrait",285,"copper","plain",["peas",.47,.36,.56,15],["chilli",.56,.69,.56,-19]],
 ["Blue pavilion","蓝亭","landscape",150,"slate","rule",["papyrus",.28,.46,.4,-12],["dill",.5,.59,.31,4],["papyrus",.73,.47,.39,18]],

 ["One acorn","橡果记","portrait",375,"tea","arch",["oak",.47,.43,.75,-15],["birch",.72,.69,.38,24]],
 ["Seven fingers","七指扇","square",270,"teal","rule",["chestnut",.48,.48,.61,-23],["ivy",.76,.57,.31,3]],
 ["Green shutters","绿百叶","landscape",315,"moss","plain",["fig",.25,.47,.44,-40],["ivy",.5,.52,.28,155],["fig",.76,.56,.38,33]],
 ["Reed bank","芦岸","sheet",195,"blue","stamp",["cattail",.33,.51,.5,2],["teasel",.57,.47,.45,-18],["barley",.68,.62,.38,15]],
 ["Moon orchard","月光果园","portrait",390,"plum","oval",["honesty",.37,.45,.58,-14],["lantern",.65,.56,.5,21]],
 ["Field of gold","金穗田","landscape",225,"copper","rule",["barley",.22,.56,.35,-11],["barley",.38,.5,.4,-9],["barley",.57,.53,.37,-7],["barley",.73,.57,.32,-5]],

 ["Snow on cotton","棉上雪","square",405,"blue","stamp",["cotton",.44,.47,.54,-13],["pine",.67,.56,.34,23]],
 ["Ivory window","白玉窗","portrait",300,"slate","arch",["magnolia",.48,.48,.84,8],["ivy",.32,.73,.32,-11]],
 ["Hidden windows","叶间小窗","sheet",285,"moss","rule",["monstera",.49,.52,.61,-32],["pearls",.78,.32,.31,-6]],
 ["Tropics by night","热带夜色","landscape",330,"teal","oval",["palm",.37,.49,.42,-12],["bird",.62,.5,.42,16]],
 ["Winter valentine","冬日情笺","square",195,"plum","arch",["caladium",.5,.54,.56,7],["hearts",.25,.55,.28,-12]],
 ["Frosted glass","霜花玻璃","portrait",165,"violet","plain",["papyrus",.33,.36,.56,-11],["palm",.62,.54,.52,24],["pearls",.45,.77,.32,10]]
]
const trios=[
 ["First bulbs","第一枝春",["Crimson cup","红花杯","tulip","crocus",255,"arch","blue"],["Blue falls","蓝瀑","iris","hyacinth",285,"plain","violet"],["Spring duet","春之二重奏","narcissus","snowdrop",210,"stamp","slate"]],
 ["A garden letter","花园来信",["Souvenir","纪念日","rose","hearts",300,"rule","plum"],["Soft cloud","轻云","peony","hydrangea",225,"oval","slate"],["Golden bells","金铃","sunflower","foxglove",255,"arch","blue"]],
 ["A branch each","一人一枝",["Acorn trail","橡果小径","oak","birch",285,"plain","tea"],["Open hands","摊开手心","chestnut","fig",300,"stamp","moss"],["Climbing high","向上攀援","magnolia","ivy",240,"rule","teal"]],
 ["Palm house","棕榈温室",["Windows","窗影","monstera","caladium",315,"arch","teal"],["Tropical air","热带气息","bird","palm",255,"rule","blue"],["Beaded veil","珠帘","papyrus","pearls",165,"plain","slate"]],
 ["At the stove","灶边",["A pinch of green","一点绿意","rosemary","basil",210,"rule","moss"],["First course","前菜","chives","dill",165,"stamp","teal"],["Hot and sweet","甜与辣","chilli","peas",240,"arch","copper"]],
 ["Seed exchange","种子交换",["Quills","羽尖","teasel","barley",210,"plain","tea"],["By the marsh","沼泽边","cattail","honesty",225,"arch","blue"],["Lights out","熄灯","lantern","cotton",270,"stamp","plum"]],
 ["Love notes","心意便笺",["Yours","赠你","hearts","rose",285,"plain","plum"],["Always","始终","caladium","clover",195,"rule","plum"],["Side by side","并肩","tulip","tulip",315,"oval","plum"]],
 ["Under the moon","月下",["Moon coins","月币","honesty","eucalyptus",270,"rule","blue"],["Bright halo","光晕","sunflower","dandelion",180,"rule","blue"],["Silver crown","银冠","palm","gingko",225,"rule","blue"]]
]
export const newPlates=layouts.map(([title,,size,time,toner,frame,...layers])=>({title,size,time,toner,frame,layers}))
export const newTrios=trios.map(([name,,...series])=>[name,...series.map(([title,,a,b,time,frame,toner],i)=>({
  title,size:"bookmark",time,frame,toner,
  layers:i===0?[[a,.49,.293,.99,-6],[b,.52,.683,.93,10]]:i===1?[[a,.5,.27,.87,6],[b,.48,.706,.92,174]]:[[a,.48,.39,1.12,-9],[b,.6,.738,.65,12]]
}))])
export const editionCopy=Object.fromEntries([...layouts.map(row=>row.slice(0,2)),...trios.flatMap(([title,cn,...series])=>[[title,cn],...series.map(row=>row.slice(0,2))])])
