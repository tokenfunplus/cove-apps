import {readMix,base,syrup,scoop,topping,sweetness} from './menu.js'

export const seasons=['Spring','Summer','Autumn','Winter']
export const seasonOf=date=>Math.floor((date.getMonth()+10)%12/3)

// Each house special doubles as an order with a spoken clue and a reply.
const stories=[
  ['Petal post','Mari','Florist','orange','soda','strawberry',10,'cherry',
    'The first pink blooms arrived this morning. A pink scoop over orange bubbles, just a little syrup. One red fruit on top.',
    'The cherry looks like the red pin on my flower apron. I saved you a sprig of plum blossom.',
    'Pour down the side to spare the bubbles. Let a little strawberry melt into the orange.'],
  ['Tea garden','Ren','Bookbinder','melon','milk','matcha',10,'wafer',
    'Two greens today. Melon on the bottom and tea in the scoop. A milky middle, lightly sweet, with a crisp bookmark.',
    'The wafer fits between the pages perfectly. I should eat it before I forget.',
    'Leave a bright band of melon under the milk. Use the wafer to fold in the green tea.'],
  ['Sky letter','Nori','Post carrier','blue','tea','vanilla',20,'cream',
    'An envelope the color of the sky. Black tea inside, regular syrup, a custard scoop and a little cloud. No fruit on top.',
    'For once I can watch the clouds without checking the weather.',
    'Brew the tea ahead and chill it. Spoon the cream beside the scoop to catch the first trickle.'],
  ['First picnic','Mako','Illustrator','orange','milk','strawberry',20,'cream wafer',
    'I packed a strawberry scoop, a bottle of milk and the usual measure of orange. Can you add a white swirl and something crunchy?',
    'That is the palette I needed. The picnic poster can go to print tomorrow.',
    'Choose an orange syrup made for milk drinks. Rest the wafer on the rim until the last moment.'],
  ['Harbor lights','Kai','Ferry pilot','blue','soda','vanilla',20,'cherry',
    'Blue water with bubbles, the standard pour. A vanilla sail and just one red buoy.',
    'You got the harbor lights right. The last boat leaves in ten minutes.',
    'Freeze the glass briefly before pouring. Plant the cherry between the ice and the scoop.'],
  ['Firefly lane','Suzu','Festival vendor','melon','soda','matcha',30,'cherry wafer',
    'Make it as green as the lanterns. Melon fizz and a green tea scoop. Extra syrup, a little red lantern and a wafer.',
    'The last firefly of the evening just landed on my straw.',
    'Keep the scoop firm. The first sip is bright melon, the last one is grassy and soft.'],
  ['Beach radio','Tomo','Radio host','orange','tea','strawberry',30,'wafer',
    'My summer request is an extra-sweet orange iced tea. Put berry ice cream on the air with one crunchy antenna.',
    'Our next record goes out to the person behind this counter.',
    'Use strong black tea to balance the fruit. Keep the wafer clear of the tea.'],
  ['Diving bell','Rei','Swimming coach','blue','milk','vanilla',10,'',
    'Just a trace of blue citrus beneath cold milk. Vanilla alone on top. A clear lane with no obstacles.',
    'A perfect still surface. If only the pool looked like this on Sundays.',
    'Use milk-compatible blue syrup. Pour slowly over one large cube for a clean edge.'],
  ['Matinee','Emi','Projectionist','orange','coffee','vanilla',20,'cream wafer',
    'Black coffee and orange at regular strength. A vanilla scoop, whipped cream and a ticket I can bite into.',
    'We have a full house tonight. I kept the seat beside the projector for you.',
    'Cool the coffee completely. Dip the corner of the wafer into the melting vanilla.'],
  ['Maple platform','Itsu','Station clerk','melon','tea','chocolate',10,'cherry',
    'Iced black tea with a short pour of melon. A dark cocoa scoop and only the red signal on top.',
    'The express is always late in leaf season. Today I hope it takes its time.',
    'Let the tea steep, then cool it without ice. The cocoa softens the dry finish.'],
  ['Ink wash','Jun','Printmaker','blue','coffee','matcha',10,'cream',
    'A drop of blue, hardly sweet, under black coffee. A green tea scoop and a brushstroke of cream.',
    'Three layers, just like a woodblock print. I wish I could hang it up.',
    'Add the coffee over the back of a spoon. Keep a fine stripe of blue at the foot.'],
  ['Velvet booth','Rin','Jazz pianist','melon','milk','chocolate',20,'cherry wafer',
    'Our regular measure of melon in cold milk. Give me cocoa ice cream, a cherry and a crisp piano key.',
    'That first crack of wafer sounds just like the drummer counting us in.',
    'Chill the milk until very cold. Pin the wafer between the scoop and the glass.'],
  ['Snow globe','Aki','Toy maker','blue','soda','strawberry',20,'cream cherry',
    'Blue bubbles at the usual sweetness. A berry hill, a drift of whipped snow and one red cherry. No biscuit.',
    'The snow is melting already. My new toy finally has a name.',
    'Spoon the cream in two small peaks. A little foam over the top catches the light.'],
  ['Night library','Yuki','Librarian','orange','coffee','chocolate',30,'cream',
    'An extra-sweet orange coffee with chocolate ice cream. Only whipped cream, please. No noisy wafers in the library.',
    'I have one chapter left. This may be the first night I finish before closing.',
    'Use unsweetened coffee. Draw a little syrup up through the coffee with a single slow turn.'],
  ['Last snowfall','Haru','Baker','melon','milk','vanilla',30,'cream cherry wafer',
    'Extra melon syrup in milk with a custard scoop. I closed the bakery early, so give me every topping in the cabinet.',
    'All three! I brought a warm loaf to trade for the last slice of winter.',
    'Build the cream low, set the cherry in its center and lean the wafer against the straw.'],
  ['Candle tea','Nao','Watch repairer','orange','tea','matcha',20,'',
    'Orange black tea, regular sweetness. A scoop of green tea is all the decoration it needs.',
    'I can hear the clock again. It was only waiting for a quiet cup of tea.',
    'Start with a cold, unsweetened tea. Let the matcha slowly marble the surface.']
]

export const specials=stories.map(([name,guest,job,syrup,base,scoop,ml,extras,order,reply,note],id)=>({
  id,name,guest,job,season:Math.floor(id/4),order,reply,note,
  mix:readMix({syrup,base,scoop,ml,toppings:extras?extras.split(' '):[]})
}))

export function schedule(date=new Date()){
  const year=date.getFullYear(),month=date.getMonth(),day=date.getDate()
  const index=Math.floor(Date.UTC(year,month,day)/86400000)
  const season=seasonOf(date)
  const lineup=[season*4+index%4,(index*5+3)%16,(index*7+7)%16]
  for(let i=1;i<lineup.length;i++){
    while(lineup.slice(0,i).includes(lineup[i]))lineup[i]=(lineup[i]+1)%16
  }
  return {date:[year,month+1,day].join('-'),season,lineup}
}

export function judge(guest,mix) {
  const target=guest.mix
  const marks=[
    ['Syrup',mix.syrup===target.syrup,syrup[target.syrup].title],
    ['Base',mix.base===target.base,base[target.base].title],
    ['Scoop',mix.scoop===target.scoop,scoop[target.scoop].title],
    ['Sweetness',mix.ml===target.ml,sweetness[target.ml]+' · '+target.ml+' ml'],
    ['Toppings',mix.toppings.join(' ')===target.toppings.join(' '),target.toppings.map(x=>topping[x].title).join(' + ')||'None']
  ]
  const hits=marks.filter(mark=>mark[1]).length
  return {marks,hits,correct:hits===marks.length}
}
export const score=(misses,hints)=>Math.max(1,3-misses-hints)
