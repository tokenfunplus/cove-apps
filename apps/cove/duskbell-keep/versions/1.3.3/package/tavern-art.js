import { tavernMotion } from "./tavern-motion.js";
import { SPEAKERS } from "./tavern-dialogue.js";

export const ROOM = {width:640,height:360};

export const SEATS = {
  archer: {x:121,y:213,bubbleY:135,scale:.8},
  infantry: {x:245,y:212,bubbleY:134,scale:.8,mirror:true},
  cavalry: {x:251,y:288,bubbleY:199,scale:.93,mirror:true},
  priest: {x:355,y:195,bubbleY:123,scale:.74},
  mage: {x:496,y:187,bubbleY:115,scale:.74,mirror:true},
};

const atlasFrame = {width:82,height:96,ground:93};
const poseRows = {idle:0,talk:1,drink:2};

const surfaces = [
  [[98,205],[111,194],[146,178],[197,174],[231,177],[250,186],[265,201],[262,215],[235,233],[207,241],[142,239],[106,223]],
  [[364,156],[386,146],[421,141],[457,143],[478,148],[492,156],[489,170],[461,179],[426,183],[385,177],[367,165]],
];
const chairRail = [[266,211],[287,199],[290,208],[270,220],[268,243],[263,251],[261,245]];

function uncover(c,image,polygon) {
  c.save();
  c.beginPath();
  for (const [index,[x,y]] of polygon.entries()) {
    if (index === 0) c.moveTo(x,y);
    else c.lineTo(x,y);
  }
  c.closePath();
  c.clip();
  c.drawImage(image,0,0,ROOM.width,ROOM.height);
  c.restore();
}

function warmLight(c,time) {
  const x=565,y=139, flicker=(Math.sin(time*8)+Math.sin(time*13)*.45)*.012;
  const wash=c.createRadialGradient(x,y,5,x,y,94);
  wash.addColorStop(0,"rgba(255,135,47,"+(.12+flicker)+")");
  wash.addColorStop(1,"rgba(255,135,47,0)");
  c.save();
  c.globalCompositeOperation="screen";
  c.fillStyle=wash;
  c.fillRect(x-94,y-94,188,188);
  for (let i=0;i<5;i++) {
    const lift=(time*(.8+i*.12)+i*.21)%1;
    c.fillStyle="rgba(255,188,103,"+(.6*(1-lift))+")";
    c.fillRect(Math.round(557+i*3+Math.sin(lift*3+i)*6),Math.round(139-lift*46),1,1);
  }
  c.restore();
}

function drawCharacter(c,atlas,kind,time,speech,reduced) {
  const seat = SEATS[kind], motion = tavernMotion(kind,time,speech,reduced);
  const {width,height,ground}=atlasFrame;
  const column=SPEAKERS.indexOf(kind), row=poseRows[motion.pose];
  const sx=seat.scale, sy=seat.scale*motion.stretch;
  c.save();
  c.translate(seat.x+motion.lean,seat.y-motion.lift);
  if (seat.mirror) c.scale(-1,1);
  c.drawImage(atlas,
    column*width,row*height,width,height,
    -width*sx/2,-ground*sy,width*sx,height*sy,
  );
  c.restore();
}

export function tavernScene(canvas) {
  const c=canvas.getContext("2d"), background=new Image(), atlas=new Image();
  background.src=new URL("tavern-hearth.webp",import.meta.url).href;
  atlas.src=new URL("tavern-characters.webp",import.meta.url).href;
  return (time,speech,reduced) => {
    c.imageSmoothingEnabled=false;
    c.fillStyle="#24170f";
    c.fillRect(0,0,ROOM.width,ROOM.height);
    const ready=background.complete && background.naturalWidth>0;
    if(ready) {
      c.drawImage(background,0,0,ROOM.width,ROOM.height);
      if(!reduced) warmLight(c,time);
    }
    if (!atlas.complete || atlas.naturalWidth===0) return;
    c.imageSmoothingEnabled=true;
    c.imageSmoothingQuality="low";
    for(const kind of ["archer","infantry","priest","mage"]) drawCharacter(c,atlas,kind,time,speech,reduced);
    if(ready) for(const polygon of surfaces) uncover(c,background,polygon);
    drawCharacter(c,atlas,"cavalry",time,speech,reduced);
    if(ready) uncover(c,background,chairRail);
  };
}
