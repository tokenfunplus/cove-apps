// Status layers use the actor's feet as their origin and one pose width as a unit.
// All motion is driven by the simulation clock. Drawing never advances combat.
function statusPainter({c,imageFor,glow,star,tones,reduced}){
  const tracks=new WeakMap();
  const keys=Object.keys(tones);
  const tau=Math.PI*2,pi=Math.PI;
  const unit=n=>Math.max(0,Math.min(n,1));
  const wave=n=>.5+.5*Math.sin(n);
  const loop=n=>n-Math.floor(n);
  const ease=n=>1-(1-unit(n))**3;
  function tile(sheet,index,x,y,width,height,alpha=1,turn=0,flip=1){
    const atlas=imageFor(sheet);
    if(!atlas||alpha<=0||width<=0||height<=0)return;
    const s=atlas.width/2;
    c.save();
    c.globalAlpha*=unit(alpha);
    c.translate(x,y);
    if(turn)c.rotate(turn);
    if(flip<0)c.scale(-1,1);
    c.drawImage(atlas,(index%2)*s,Math.floor(index/2)*s,s,s,-width/2,-height/2,width,height);
    c.restore();
  }
  function glint(x,y,r,color,angle=0){
    star(x,y,r,color,4,.21,null,0,angle);
    star(x,y,r*.66,"#ffffff",4,.26,null,0,angle);
  }
  // Reuse a small alpha mask per active fighter. A pose change invalidates it.
  function reflection(track,im,tone){
    if(!track.mask){
      const buffer=document.createElement("canvas");
      buffer.width=buffer.height=192;
      track.mask=buffer;
    }
    if(track.pose!==im||track.tone!==tone){
      const pen=track.mask.getContext("2d");
      pen.clearRect(0,0,192,192);
      pen.drawImage(im,0,0,192,192);
      pen.globalCompositeOperation="source-in";
      pen.fillStyle=tone;pen.fillRect(0,0,192,192);
      pen.globalCompositeOperation="source-over";
      track.pose=im;track.tone=tone;
    }
    return track.mask;
  }
  function trackFor(a){
    let v=tracks.get(a);
    if(!v){
      v={since:{},iceEnd:-100,trail:[],tick:-1};
      tracks.set(a,v);
    }
    return v;
  }
  function enter(a,key,tick){
    const v=trackFor(a);
    v.since[key]=tick;
    if(key==="freeze")v.iceEnd=-100;
  }
  function sample(a,tick){
    if(a.dead){tracks.delete(a);return null}
    let v=tracks.get(a);
    if(!v&&!keys.some(k=>a[k]))return null;
    if(!v)v=trackFor(a);
    const still=reduced.matches;
    v.count=0;v.tick=tick;
    for(const key of keys){
      if(a[key]){
        v.count++;
        v.since[key]??=tick;
      }else if(v.since[key]!=null){
        if(key==="freeze"&&!still)v.iceEnd=tick;
        delete v.since[key];
      }
    }
    if(!v.count&&(still||tick-v.iceEnd>=18)){
      tracks.delete(a);
      return null;
    }
    v.still=still;
    v.t=still?0:tick;
    v.scale=1;
    const size=a.shrink?"shrink":a.giant?"giant":null;
    if(size){
      const age=still?20:tick-v.since[size];
      const settle=ease(age/9)+.13*Math.sin(pi*unit((age-5)/9));
      v.scale=1+(Rush.scale(a)-1)*settle*(still?1:ease(a[size]/9));
    }
    if(!a.haste||still||a.freeze)v.trail.length=0;
    return v;
  }
  function strength(v,key){
    return v.still?1:ease((v.tick-v.since[key]+1)/9);
  }
  function jet(a,v,im){
    const t=v.t;
    const speed=a.walking||a.dash||a.rush;
    const power=speed?1:.82;
    if(speed&&!v.still&&!a.freeze){
      // Capture real footprints, including jumps and turns, rather than offset
      // copies of a single sprite. Drop discontinuities after a teleport.
      if(v.trail.length&&Math.abs(a.x-v.trail[0].x)>a.size)v.trail.length=0;
      if(!v.trail.length||t-v.trail[0].time>=4){
        v.trail.unshift({im,x:a.x,y:a.y-a.z,time:t,dir:a.dir});
        if(v.trail.length>4)v.trail.pop();
      }
      for(let i=v.trail.length-1;i>=1;i--){
        const f=v.trail[i],age=t-f.time;
        if(age>15)continue;
        c.save();
        c.translate((f.x-a.x)*a.dir/v.width,(f.y-a.y+a.z)/v.height);
        c.scale(a.dir*f.dir,1);
        c.globalAlpha*=.44*unit(1-age/16);
        c.drawImage(f.im,-.5,-.956,1,1);
        c.restore();
      }
    }
    const length=power*(1.09+.09*Math.sin(t*.17));
    tile("auras",3,-.23-length*.38,-.43,length,1.24*power,.95,-.06);
    tile("auras",3,-.25-length*.24,-.19,length*.81,.47*power,.96,-.12);
    for(let i=0;i<7;i++){
      const s=loop(t/21+i*.347),x=-.21-power*s*1.03,y=-.66+i*.084;
      const r=.03+.09*Math.sin(pi*s);
      c.fillStyle=i%2?"#66ffdd":"#efffff";
      c.beginPath();c.moveTo(x-r,y+.016);c.lineTo(x+r,y-.005);c.lineTo(x+r*.4,y+.009);c.fill();
    }
  }
  function clock(v,crowded){
    const t=v.t,side=crowded?-.43:-.375;
    const size=crowded?.73:1.01;
    c.save();
    c.translate(side,-.571);c.rotate(-t*.008);
    c.fillStyle="#160d53ac";c.beginPath();c.arc(0,0,.405*size,0,tau);c.fill();
    glow(0,0,.68*size,"#5347e8",.54);
    tile("details",2,0,0,size,size);
    for(let i=0;i<3;i++){
      const angle=-t*.019+i*tau/3;
      glint(Math.cos(angle)*size*.432,Math.sin(angle)*size*.432,.049,"#589fff");
    }
    c.restore();
    // A second dial lies on the ground, with a deliberately slower hand.
    tile("details",2,0,-.012,1.27,.35,.84);
    for(let i=0;i<6;i++){
      const s=loop(t*.008+i*.325);
      glint(-.48+.97*loop(i*.773),-.83+s*.75,.026*Math.sin(s*pi),"#6cbcff",.38);
    }
  }
  function giant(v,amount){
    const t=v.t,energy=strength(v,"giant");
    const h=(.92+.12*wave(t*.11)+.07*wave(t*.25))*energy;
    glow(0,-.34,.83,"#f5870b",.39);
    tile("auras",0,0,.054-h*.5,1.17,h,amount);
    for(let i=0;i<9;i++){
      const u=loop(t*.014+i*.281);
      const x=(i%2?1:-1)*(.31+.19*loop(i*.716)+.09*u);
      const y=-.11-u*.94;
      c.save();c.translate(x,y);c.rotate(i+t*.027);
      c.globalAlpha*=Math.sin(u*pi);
      const size=.013+.022*wave(i*4);
      c.scale(size,size);
      c.beginPath();c.moveTo(-.9,-.6);c.lineTo(.16,-1.1);c.lineTo(.95,-.25);
      c.lineTo(.47,.8);c.lineTo(-.59,.55);c.closePath();
      c.fillStyle="#441627";c.fill();c.lineWidth=.12;c.strokeStyle="#ffa321";c.stroke();
      c.fillStyle="#b44b1f";c.beginPath();c.moveTo(.16,-1.1);c.lineTo(.95,-.25);c.lineTo(.47,.8);c.lineTo(-.34,.05);c.fill();
      c.fillStyle="#ffdd77";c.beginPath();c.moveTo(-.9,-.6);c.lineTo(.16,-1.1);c.lineTo(.55,-.63);c.lineTo(-.34,.05);c.fill();
      c.restore();
    }
  }
  function vortex(v,front,frozen=false){
    const t=v.t,cycle=loop(t/51);
    const w=1.49+.18*Math.cos(t*.1);
    // Split each orbit across the actor to sell depth. Keep the face clear.
    c.save();
    if(!frozen){
      c.beginPath();
      if(front)c.rect(-1,-.26,2,.5);
      else c.rect(-1,-1.5,2,1.24);
      c.clip();
    }
    tile("auras",1,0,-.31,w,.9,.96);
    c.restore();
    if(front)return;
    const pulse=(1-cycle)*.44;
    tile("auras",1,0,-.74+cycle*.53,1.06+pulse,.38,.65*Math.sin(cycle*pi));
    for(let i=0;i<8;i++){
      const f=loop(t*.021+i*.368),radius=1-.54*f,theta=i*2.52;
      glint(Math.cos(theta)*radius,Math.sin(theta)*radius*.63-.42,
        .061*Math.sin(f*pi),"#ff5ade",t*.036+i);
    }
  }
  function poison(v,crowded){
    const t=v.t,flare=strength(v,"poison");
    glow(0,-.14,.57,"#81ed0f",.43);
    tile("elements",0,0,-.119,1.18,.95,.97);
    const w=(crowded?.42:.58)*flare;
    tile("details",0,-.43+.038*Math.cos(t*.064),-.72+.052*Math.sin(t*.091),w,w,.96,.1*Math.sin(t*.046));
    for(let i=0;i<9;i++){
      const f=loop(t/(45+i*3)+i*.347),x=(i%2?-1:1)*(.25+.21*wave(5*f+i));
      const y=-.12-f*(i%2?.57:.93),r=(.014+.03*wave(i*3.72))*Math.sin(pi*f)**.6;
      if(r<.004)continue;
      c.beginPath();c.arc(x,y,r,0,tau);
      c.fillStyle="#488300df";c.fill();c.lineWidth=.009;c.strokeStyle="#c3ff3f";c.stroke();
      c.beginPath();c.arc(x-r*.34,y-r*.34,r*.35,0,tau);c.fillStyle="#f8ffca";c.fill();
    }
  }
  function inferno(v,crowded){
    const t=v.t;
    glow(0,-.32,.72,"#ff3005",.46);
    const h=(crowded?.76:1.02)*(.9+.12*wave(t*.21))*strength(v,"burn");
    tile("elements",1,0,.074-h*.5,1.16,h,.97);
    for(let i=0;i<9;i++){
      const f=loop(t*.026+i*.35),x=(i%2?1:-1)*(.26+.32*wave(7*f+i));
      const y=-.22-f*.88,r=(.012+.021*wave(i*2.64))*Math.sin(pi*f);
      c.save();c.translate(x,y);c.rotate(.5*Math.sin(i+t*.05));c.scale(.62,1.5);
      glint(0,0,r,"#ff630c");c.restore();
    }
  }
  function frost(v,front){
    const t=v.t,age=v.still?15:t-v.since.freeze;
    if(!front){
      glow(0,-.36,.72,"#20cfff",.44);
      for(const d of [-1,1]){
        const h=ease((age+1-(d+1))/9)*(.73+d*.081);
        tile("details",3,.22*d,-h*.46,h*.62,h,1,-d*.24,d);
      }
      return;
    }
    const height=1.04*ease((age+1)/7);
    tile("elements",2,0,.014-height*.317,1.13,height,.98);
    for(let i=0;i<9;i++){
      const s=loop(t*.016+i*.38),x=.54*Math.sin(i*1.82+s*.4);
      glint(x,-.06-s*.91,.028*Math.sin(pi*s),"#4cbfff",.34);
    }
    for(const d of [-1,1])glint(.51*d,-.59,.04+.055*wave(t*.24+d*2),"#90ffff");
  }
  function thaw(v){
    const u=(v.tick-v.iceEnd)/18;
    for(let i=0;i<9;i++){
      const d=i%2?1:-1,angle=wave(i*2.31);
      const x=d*(.12+.19*angle+u*(.26+.47*angle));
      const y=-.09-.22*angle-(.73+.84*loop(i*.71))*u+1.75*u*u;
      if(y>.08)continue;
      const length=.09+.16*angle;
      tile("details",3,x,y,length*.68,length,1-u*u,d*(i+u*5),d);
    }
  }
  // Keep the high-contrast forks at the edge of the silhouette. The smaller
  // branches change on the same beat as the shock interruption.
  function arc(v){
    const t=v.t,beat=Math.floor(t/4);
    for(const d of [-1,1]){
      const j=beat+d*4,span=.15+.2*wave(j*6.6);
      let x=d*.19,y=-.88;
      c.beginPath();c.moveTo(x,y);
      for(let i=1;i<=8;i++){
        const f=i/8;
        x=d*(.14+span*Math.sin(f*pi)+.14*wave(i*10.2+j*23.7));
        y=-.88+.83*f;
        c.lineTo(x,y);
        if(i===3||i===6){
          c.lineTo(x+d*.113,y+.011);c.lineTo(x+d*.098,y-.043);
          c.lineTo(x+d*.184,y+.031);c.moveTo(x,y);
        }
      }
      c.strokeStyle="#ff9b07";c.lineWidth=.025;c.stroke();
      c.strokeStyle="#fffec8";c.lineWidth=.011;c.stroke();
    }
  }
  const heroEyes=[.61,.65,.67,.65,.61,.63,.625];
  const rivalEyes=[.60,.61,.60,.50,.57,.63,.62,.62,.6,.64,.6,.6,.61,.63,.62,.65,.68];
  function blind(a,v){
    const t=v.t,hero=a.seat!=null;
    const x=hero?.12:.14;
    const y=-(hero?heroEyes[a.hero]:rivalEyes[a.kind])+(a.stun?.045:0);
    const w=.82+.04*Math.sin(t*.13);
    tile("auras",2,x-.07,y,w,.66,.99,.039*Math.sin(t*.073));
    for(let i=0;i<5;i++){
      const u=loop(t*.019+i*.293);
      const dx=(i%2?-1:1)*(.24+.19*u);
      glint(x+dx,y+.04-u*.22,.033*Math.sin(pi*u),"#c27eff",.26+t*.03);
    }
  }
  // Each condition has a distinct region. Clustered effects are subordinate
  // to attack telegraphs, active crowd control and the actor's face.
  function behind(a,v,im,w,h){
    if(!v)return;
    v.width=w;v.height=h;
    c.save();c.scale(w,h);
    const crowded=v.count>1;
    if(a.wind)c.globalAlpha*=.71;
    if(a.slow)clock(v,crowded);
    if(a.giant)giant(v,a.burn?.56:.98);
    if(a.haste)jet(a,v,im);
    if(a.shrink)vortex(v,false,a.freeze);
    if(a.poison)poison(v,crowded);
    if(a.burn)inferno(v,crowded);
    if(a.freeze)frost(v,false);
    if(a.shock){
      const pulse=v.still?.9:.6+.36*wave(v.t*.42);
      glow(0,-.47,.73,"#ffc01b",pulse*.36);
      tile("elements",3,0,-.46,1.22,1.21,pulse,-.025*v.t);
    }
    const key=["freeze","shock","burn","poison","shrink","giant","haste","slow","blind"].find(k=>a[k]);
    v.lit=!!key;
    if(key){
      const mask=reflection(v,im,tones[key]);
      c.globalAlpha*=.82;
      c.drawImage(mask,-.515,-.958,1.03,1.014);
    }
    c.restore();
  }
  function inFront(a,v){
    if(!v)return;
    const t=v.t;
    c.save();c.scale(v.width,v.height);
    if(v.lit){
      c.save();
      c.globalAlpha*=a.freeze?.32:a.shock?.12+.13*wave(t*.44):.085;
      c.drawImage(v.mask,-.5,-.956,1,1);
      c.restore();
    }
    if(a.haste&&!a.freeze){
      tile("auras",3,-.19,-.11,1.16,.32,.87,-.08);
      glint(.28,-.16,.036+.024*wave(t*.14),"#82ffe5");
    }
    if(a.giant&&!a.freeze){
      for(let i=0;i<7;i++){
        const f=loop(t*.025+.378*i);
        const x=(i%2?1:-1)*(.34+.22*wave(3*f+i*7.35));
        glint(x,-.09-.79*f,.047*Math.sin(pi*f),"#ffb419",i*.43);
      }
    }
    if(a.burn){
      for(let i=0;i<5;i++){
        const f=loop(t/(27+i*2)+i*.38);
        const x=(i-2)*.171+Math.sin(t*.115+i*4)*.03;
        const h=(.16+.075*Math.abs(i-2)+.17*Math.sin(pi*f))*strength(v,"burn");
        tile("details",1,x,-.017-.48*h-f*.06,.24,h,.38+.62*Math.sin(pi*f),.12*Math.sin(t*.13+i),i%2?1:-1);
      }
    }
    if(a.freeze)frost(v,true);
    if(!v.still&&v.tick-v.iceEnd<18)thaw(v);
    if(a.shrink&&!a.freeze)vortex(v,true);
    if(a.shock){
      if(!v.still&&a.shock%15<6)arc(v);
      const phase=t*.042;
      for(let i=0;i<4;i++){
        const f=phase+i*tau/4;
        glint(.48*Math.cos(f),-.47+.51*Math.sin(f),.044+.049*wave(t*.28+i*2),"#ffcc25",.38);
      }
    }
    if(a.blind)blind(a,v);
    c.restore();
  }
  return {enter,sample,behind,inFront};
}
