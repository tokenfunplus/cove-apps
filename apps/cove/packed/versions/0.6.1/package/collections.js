import {labels} from "./kit.js";
import {routes} from "./travel.js";

// Each case holds a daytime and a second, more specific outing.
// The five objects in the first outing are also the answers to its room puzzle.
export const cases = [
  ["Temple trail","camera tote map shoe wallet","Market rain","umbrella coat tote phone bottle",
    "Keep a tote handy for the market. Leave space for the walk back.",
    ["Freeze the pagoda in a frame.","Carry the souvenirs in red canvas.","Unfold the streets of Kyoto.","Cushion a long day on foot.","Keep the coins together."]],
  ["Ridge walk","compass binoculars bottle shoe aid","Dawn climb","lamp coat bag snack gloves",
    "Pack your day bag the night before an early start. Keep the light on top.",
    ["Find north without a phone.","Bring a faraway peak closer.","Refill me at the trailhead.","Give your soles some grip.","Look for the cross on a small white case."]],
  ["Coral cove","snorkel swim sun towels shades","Pool laps","goggles cap bottle laundry plugs",
    "Reserve a separate bag for the wet things. Remember the towel on the balcony.",
    ["Breathe through a tube at the surface.","Change into something made for a dip.","A squeeze of this belongs on your skin.","Dry off after the last wave.","Tint the afternoon glare."]],
  ["Red-eye","passport ticketpass pillow mask plugs","Long layover","adapter charger brush phones book",
    "Set aside a small pouch for the seat pocket. Empty the pocket before landing.",
    ["Show your identity at the border.","Scan me at the gate.","Wrap a blue U around your neck.","Turn day into night over your eyes.","Block cabin noise with two small foam pieces."]],
  ["Blue hour","tripod camera memory battery scarf","Wildlife hide","binoculars memory:2 cap coat bottle",
    "Leave a little room in the camera bag for the strap. Pack a spare card separately.",
    ["Stand steady on three legs.","Capture the last light.","Store hundreds of frames on a tiny chip.","Carry extra power without a socket.","Wrap a red stripe around your neck."]],
  ["Pitch meeting","laptop adapter shirt wallet clock","Work café","phones cable charger tote book",
    "Test the presentation offline. Keep the dress shirt at the top of the case.",
    ["Open the folding screen.","Fit a plug to an unfamiliar wall.","Choose a fresh top for the meeting.","Pay for the taxi from here.","Set two bells to wake you early."]],
  ["Fresh snow","goggles scarf gloves coat socks:2","Lodge night","pajamas brush book plugs clock",
    "Separate the wet layers in the lodge. Check the drying rack before checkout.",
    ["See the slope through a sealed lens.","Keep your neck warm in red.","Warm ten fingers.","Zip up the outer layer.","Bring a pair for your toes."]],
  ["Stargazing","tent sleeping lamp compass binoculars","Camp kitchen","bottle aid snack:2 gloves towels",
    "Count pegs as you pack up. Keep the headlamp outside the sleeping bag.",
    ["Pitch the roof over your head.","Unroll a bed without legs.","Light the trail hands-free.","Use a needle to find your bearings.","Look at the moon through twin barrels."]],
  ["Night express","ticketpass clock book pillow mask","Scenic rail","camera snack:2 bottle map phones",
    "Put a reminder before your stop. Check the luggage rack and the berth curtain.",
    ["Show the conductor your seat.","Wake up before the last stop.","Turn paper pages while the miles roll by.","Support your neck in a window seat.","Cover both eyes after lights out."]],
  ["Coast road","keys map shades phone charger","Picnic stop","tote bottle:2 snack:2 cap camera",
    "Store your parking spot offline. Check the console for cables at drop-off.",
    ["Turn a lock with brass.","Trace a route on folded paper.","Cut the glare through tinted lenses.","Call ahead on a pocket screen.","Plug in to refill the battery."]],
  ["Front row","ticketpass plugs battery bag bottle","Open air","coat cap sun scarf wallet",
    "Check the venue bag size and refill rules. Pick a meeting spot before the encore.",
    ["Get through the turnstile.","Find two blue foam inserts.","Carry power for the ride back.","Put both straps over your shoulders.","Bring a refillable drink container."]],
  ["First holiday","teddy towels shirt:2 tote pouch","Bedtime","pajamas clock book brush socks:2",
    "Keep a change of clothes nearby. Look under the pillows for the favorite toy.",
    ["Rescue a small brown friend.","Fold these after bath time.","Pack a clean top for a spill.","Carry the day in a red handled bag.","Zip up the wash things."]]
];

const personal = new Set(["phone","wallet","keys","passport","ticketpass","plugs","mask","clock","book","snack","phones"]);
const cabin = new Set(["laptop","adapter","charger","battery","memory","camera","pillow","cable","teddy"]);
const day = new Set(["compass","aid","map","tote","bottle","binoculars","lamp","goggles","tripod","shades","sun","umbrella","cap"]);
export function contents(n,variant=0,person=0) {
  return cases[n][variant*2+1].split(" ").map(code=>{
    const [art,q]=code.split(":");
    const bag=personal.has(art)?0:cabin.has(art)?1:day.has(art)?3:2;
    return {art,qty:Number(q || 1),done:0,name:labels[art],bag,person,reason:cases[n][variant*2]};
  });
}
export const title=n=>routes[n][0];
export const stampId=(n,side)=>n*2+side;
export function stamp(plan,n,side) {
  const editions=[...new Set([...(plan?.editions||[]),stampId(n,side)])];
  return {...plan,editions};
}

const extras="brush keys teddy clock plugs memory charger umbrella tote gloves bottle bottle".split(" ");
export function round(n,random=Math.random) {
  const objects=contents(n).map(i=>i.art);
  const pool=[...new Set([...contents(n,1).map(i=>i.art),extras[n],...extras,...Object.keys(labels)])];
  const pieces=[...new Set([...objects,...pool])].slice(0,10);
  for(let i=pieces.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [pieces[i],pieces[j]]=[pieces[j],pieces[i]];
  }
  return {n,pieces,found:0,mistakes:0,hints:0,shown:false};
}
export const answer=game=>contents(game.n)[game.found]?.art;
export const stars=game=>game.found<5?0:Math.max(1,3-Math.ceil((game.mistakes+game.hints)/2));
export function play(plan,art) {
  const game={...plan.game};
  if(game.found===5)return plan;
  if(art==="hint"){
    if(!game.shown)game.hints++;
    game.shown=true;
  }else if(art===answer(game)){
    game.found++;
    game.shown=false;
  }else game.mistakes++;
  const scores={...plan.scores};
  if(game.found===5) scores[game.n]=Math.max(scores[game.n]||0,stars(game));
  return {...plan,game,scores};
}

// Allocate fixed spots before filtering out found objects. Overflow queues behind
// the first wave, so picking up a charger cannot move a nearby pair of shoes.
export const places=[
  [[32,42],[67,42]],[[8,59],[17,34]],[[78,27],[89,27]],[[87,60],[89,40]],[[26,68],[56,60]]
];
export function visibleItems(items) {
  const zones=places.map(row=>row.slice());
  const placed=[],later=[];
  const free=[];
  const allocate=(index,spot)=>{
    if(items[index].qty>items[index].done)placed.push({index,spot});
    else free.push(spot);
  };
  items.forEach((item,index)=>{
    const spot=zones[item.room]?.shift();
    if(spot)allocate(index,spot);
    else later.push(index);
  });
  const spare=[[42,55],[75,68],...zones[3],...zones[0],...zones[2],...zones[4]];
  for(const index of later){
    if(spare.length)allocate(index,spare.shift());
    else if(free.length&&items[index].done<items[index].qty)allocate(index,free.shift());
  }
  placed.sort((a,b)=>a.index-b.index);
  return placed;
}
