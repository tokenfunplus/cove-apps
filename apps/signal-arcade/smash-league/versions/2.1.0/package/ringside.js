"use strict";
// Draw from immutable samples of the simulation. No renderer state is stored
// in a fighter, a checkpoint or a replay frame.
const Ringside=(()=>{
  const cap=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
  const random=n=>{const v=Math.sin(n*231.313+1.9)*991;return v-Math.floor(v)};
  const tau=Math.PI*2,pi=Math.PI;
  const mid='center';
  const words={parry:'Parry!|弹反！|弾き！',clutch:'Last stand!|绝境反击！|起死回生！',counter:'Stored!|蓄力！|蓄積！',evade:'Slip!|闪身！|回避！',surge:'Surge!|爆发！|爆発！',derby:'Derailed!|脱轨！|脱線！',ringout:'Ring out!|出界！|場外！',perfect:'Perfect!|完美冲刺！|パーフェクト！',phase:'Phase|穿越|すり抜け'};
  const weight={ko:100,secret:88,awaken:78,rage:76,derby:71,parry:67,clutch:66,boom:51,hit:48,chain:43,team:40,counter:38,evade:36,ring:34,perfect:33,phase:32,port:31,break:29,guard:25,surge:22,wall:17,fire:15};
  function group(events,clock){
    const numbers=[],impacts=[],captions=[],arcs=[];
    for(const e of events){
      const age=clock-e.at;
      if(age<0||age>.82)continue;
      if(e.kind==='hit'||e.kind==='guard'&&e.v||e.kind==='heal'){
        const match=numbers.findLast(n=>n.kind===e.kind&&n.target===e.target&&clock-n.at<age+.24&&
          (n.target!=null||n.col===e.col&&Math.hypot(e.x-n.x,e.y-n.y)<105));
        if(match){
          match.v+=e.v;match.x=e.x;match.y=e.y;match.at=e.at;
        }else numbers.push({...e})
      }
      if(e.kind in words||e.kind==='fusion'||e.kind==='ko'||e.kind==='ring')captions.push(e);
      if(age>.55)continue;
      if(e.kind==='beam'||e.kind==='arc'){arcs.push(e);continue}
      const priority=weight[e.kind];
      if(!priority)continue;
      const score=priority+(e.kind==='boom'?Math.min(18,e.v*.09):0)-age*88;
      const clash=impacts.findIndex(i=>Math.hypot(e.x-i.e.x,e.y-i.e.y)<(i.e.kind==='boom'||e.kind==='boom'?83:52));
      if(clash<0)impacts.push({e,score});
      else if(impacts[clash].score<score)impacts[clash]={e,score};
    }
    impacts.sort((a,b)=>b.score-a.score);
    return {numbers:numbers.slice(-6),impacts:impacts.slice(0,10).reverse().map(n=>n.e),captions,arcs:arcs.slice(-9)}
  }
  // Keep score popups off the fighters and each other, including corner hits.
  function place(x,y,w,h,reserved,bodies){
    let best=1e9,point;
    for(const [dx,dy] of [[0,-1],[1,-.68],[-1,-.68],[0,1],[1,.68],[-1,.68],[0,-1.75],[0,1.75],[1.7,0],[-1.7,0]]){
      const X=cap(x+dx*(w*.55+42),72+w/2,1208-w/2),Y=cap(y+dy*81,134+h/2,584-h/2);
      let cost=Math.hypot(X-x,Y-y)+Math.abs(dx)*11+(dy>0?24:0);
      for(const rect of reserved)if(Math.abs(rect.x-X)<(rect.w+w)/2+8&&Math.abs(rect.y-Y)<(rect.h+h)/2+4)cost+=350;
      for(const p of bodies)if(p.hp>0&&Math.abs(p.x-X)<p.r*.89+w/2&&Math.abs(p.y-Y)<p.r*.89+h/2)cost+=125;
      if(cost<best){best=cost;point={x:X,y:Y,w,h}}
    }
    reserved.push(point);
    return point
  }
  function create({c,u,images,K,Y,W,C,P,D,G,F,M,H,save,restore,rect,line,oval,poly,box,dots,rays,glow,tile,sprite,txt,note,tr,tag,zone,button,number,name,human,sparkle,grad,fit}){
    let t=0;
    function time(n){t=n}
    function roundPath(x,y,r,from,to,col,w){
      c.beginPath();c.arc(x,y,r,from,to);c.strokeStyle=col;c.lineWidth=w;c.stroke()
    }
    function shade(x,y,r,h,col,alpha=1,add=false){
      if(r<1||h<1||alpha<=.001)return;
      save();c.translate(x,y);c.scale(r,h);
      const g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,col);g.addColorStop(.38,col+'92');g.addColorStop(1,col+'00');
      if(add)c.globalCompositeOperation='lighter';
      c.globalAlpha*=cap(alpha);rect(-1,-1,2,2,g);restore()
    }
    function brush(x,y,X,Y,w,color,bend=0){
      const dx=X-x,dy=Y-y,mag=Math.hypot(dx,dy)||1,nx=-dy/mag,ny=dx/mag;
      c.beginPath();c.moveTo(x,y);
      c.quadraticCurveTo(x+dx*.3+nx*(bend-w),y+dy*.3+ny*(bend-w),X,Y);
      c.quadraticCurveTo(x+dx*.48+nx*(bend+w),y+dy*.48+ny*(bend+w),x,y);
      c.fillStyle=color;c.fill()
    }
    const bursts=[['bursts',0],['strikes',8],['bursts',4],['strikes',4],['strikes',4],['strikes',0],['bursts',4],['strikes',8],['bursts',8],['strikes',8],['bursts',0],['bursts',0],['bursts',8],['bursts',0],['strikes',4]];
    function element(id,index,x,y,w,h=w,angle=0){
      const [key,slot]=bursts[id];
      save();c.translate(x,y);if(angle)c.rotate(angle);tile(key,slot+index,0,0,w,h);restore()
    }
    function frame(index,x,y,w,h=w,mirror=false){
      save();c.translate(x,y);if(mirror)c.scale(-1,1);
      tile('inferno',index,0,0,w,h);restore()
    }
    // A cell changes shape through eight drawings. The floor shimmer and the
    // embers have separate lifetimes so adjacent patches do not pulse in sync.
    function burn(z,seed){
      const r=z.r,wind=Math.sin(t*2+seed)*.068;
      const size=r*(1.37+random(seed+71)*.40);
      const k=t*11.4+random(seed)*8,first=Math.floor(k)%8;
      const y=r*.31-size*.41;
      shade(0,6,r*1.67,r*1.03,'#190914',.96);
      tile('ordnance',14,0,13,r*2.19,r*1.08);
      if(random(seed+102)>.58){
        const y=(t*.68+random(seed))%1;
        save();c.globalAlpha*=.24*Math.sin(y*pi);
        frame(15,16+y*21,-size*(.49+y*.61),size);restore()
      }
      shade(0,0,r*1.6,r*1.18,'#e2380d',.49,true);
      shade(0,18,r*1.28,r*.45,'#ff881c',.82,true);
      save();c.translate(0,16);c.rotate(wind);
      const flip=random(seed*1.7)>.5;
      const a=u.motion?cap((k%1-.48)/.52):0;
      if(a<1){save();c.globalAlpha*=1-a*a;frame(first,0,y-16,size*1.12,size,flip);restore()}
      if(a>0){save();c.globalAlpha*=a;frame((first+1)%8,0,y-16,size*1.12,size,flip);restore()}
      restore();
      const count=u.motion?7:3;
      for(let j=0;j<count;j++){
        const l=(t*(.64+random(seed+j)*.68)+random(seed+j+1))%1;
        const x=(random(seed+9*j)-.5)*r*1.67+l*(20*Math.sin(seed+j*8+t*3)+12),h=13-l*size*1.01;
        const len=(2+random(seed+12*j)*11)*Math.sin(pi*l);
        if(!(len>1))continue;
        brush(x,h,x+len*.4,h-len,1.3+len*.11,'#fff097',len*.42);
        if(j%3===0)shade(x,h,9,9,'#ff5625',1,true)
      }
    }
    // Splinters come from the damaged structure's painted materials.
    const cuts=new Map();
    function shard(type,index){
      const i=index%6,key=type*10+i;
      if(!cuts.has(key)){
        const d=document.createElement('canvas'),a=d.getContext('2d'),im=images.city;
        const z=im.width/4,fx=type%4+(.32+.17*(i%3)),fy=Math.floor(type/4)+.36+.26*Math.floor(i/3);
        d.width=d.height=38;
        a.lineJoin='round';a.lineWidth=3;a.strokeStyle=K;a.fillStyle='#634456';
        a.beginPath();
        for(let k=0;k<6;k++){
          const r=9+random(i*12+k)*9;
          a.lineTo(19+r*Math.cos(tau*k/6),19+r*Math.sin(tau*k/6))
        }
        a.closePath();a.fill();a.clip();
        a.drawImage(im,z*(fx-.138),z*(fy-.138),.276*z,.276*z,0,0,38,38);
        a.stroke();cuts.set(key,d)
      }
      return cuts.get(key)
    }
    function rock(kind,i,x,y,size,angle){
      save();c.translate(x,y);c.rotate(angle);
      if(i%3===0)tile('ordnance',kind===0||kind===2?10:[4,5,6,7,15].includes(kind)?9:8,0,0,size*1.5);
      else c.drawImage(shard(kind,i),-size/2,-size/2,size,size);
      restore()
    }
    function ruins(b){
      const seed=b.x*7+b.y*13,k=b.k;
      save();c.translate(b.x,b.y+8);
      shade(0,7,48,23,'#080a1d',.98);
      c.globalAlpha=.82;
      tile('ordnance',[4,5,15].includes(k)?11:14,0,4,82,51);
      for(let j=0;j<7;j++){
        const d=random(seed+j)*35,a=seed+j*2.4;
        rock(k,j,Math.cos(a)*d,Math.sin(a)*d*.45,9+random(seed+j*11)*21,a)
      }
      if([4,5,15].includes(k)){
        shade(0,0,34,18,'#ff390f',.48,true);
        brush(-12,4,8,-1,2,'#ff8524')
      }
      restore()
    }
    // Fractures branch deterministically from epicenters, preserving replay detail.
    function rupture(x,y,length,angle,seed,pulse,magma=false){
      let X=x,Y=y;
      const col=magma?'#ff6e35':'#ad86fe';
      for(let j=0;j<8;j++){
        const direction=angle+random(seed+j)*1.26-.63;
        const d=length*(.08+random(seed+j+18)*.09);
        const xx=X+Math.cos(direction)*d,yy=Y+Math.sin(direction)*d;
        const w=(9-j)*.83;
        line(X,Y,xx,yy,'#0c071c',w+3);
        if(j<6){
          line(X,Y,xx,yy,col+'ab',w*.46);
          if(pulse>.25&&j<4)line(X,Y,xx,yy,magma?'#ffa03b':'#e0dbff',1.4);
        }
        if(j===2||j===5){
          const a=angle+Math.sign(random(seed+j)-.5)*1.25;
          brush(X,Y,X+d*1.72*Math.cos(a),Y+d*1.72*Math.sin(a),w*.92,K,5)
        }
        X=xx;Y=yy;
      }
    }
    function ground(s){
      for(const b of s.lots)if(!b.alive)ruins(b);
      for(const z of s.terrain){
        const r=z.r,seed=z.x*11+z.y*17+z.r,soft=cap(z.life*2.5)*cap(z.age*8);
        if(!soft)continue;
        save();c.globalAlpha*=soft;c.translate(z.x,z.y);
        if(z.kind==='fire')burn(z,seed);
        else if(z.kind==='rift'){
          shade(0,0,r*1.72,r*1.3,'#170a33',.9);
          for(let i=0;i<5;i++)rupture(0,0,r*1.27,seed+i*1.25,i+seed,Math.sin(t*7+i));
          shade(0,0,r,r*.89,'#aa37e1',.48,true);
          save();c.rotate(-t*.72);tile('city',9,0,0,r*1.14,r*.92);restore()
        }else{
          shade(0,0,r*1.32,r*.83,'#150b20');
          tile('city',14,0,0,r*1.77,r*1.35);
          for(let j=0;j<4;j++)rock(14,j,Math.sin(j*3.6+seed)*r,Math.cos(seed+j*3.4)*r*.43,12+j,seed*j)
        }
        restore()
      }
    }
    function volley(s,q){
      const id=s.people[s.active].id,a=Math.atan2(q.vy,q.vx);
      save();c.translate(q.x,q.y);
      if(q.kind===1){
        shade(0,0,36,29,q.storm?C:G,.6,true);
        sprite(6,2,0,0,52,Math.sign(q.vx)||1);
        if(q.storm)element(4,0,0,0,69,69,t*7)
      }else if(q.kind===14){
        rock(14,0,0,0,31,a+t*12)
      }else if(q.kind===3){
        shade(0,0,40,31,'#ff4623',.52,true);
        element(8,1,-Math.cos(a)*16,-Math.sin(a)*16,69,53,a);
        if(id===14)tile('city',15,0,0,35)
      }else{
        const size=q.kind===2?65:47;
        shade(0,0,35,25,F[id].tint,.6,true);
        if(q.seeker){tile('districts',5,0,0,35);element(4,0,0,0,50,43,t*7)}
        else element(id,q.kind===2?0:1,-Math.cos(a)*9,-Math.sin(a)*9,size,size,a)
      }
      restore()
    }
    function mine(b){
      const col=b.hostile?'#ff3d45':'#45ddff',k=cap(b.t/.64);
      save();c.translate(b.x,b.y);
      shade(0,0,b.r,b.r,col,.3);
      for(let i=0;i<6;i++){
        const a=pi*i/3+t*.7;
        roundPath(0,0,b.r,a-.074,a+.074,col,3)
      }
      const radius=b.r*(.36+k*.61);
      save();c.rotate(k*.73);c.globalAlpha*=.68;
      tile('ordnance',15,0,0,radius*2,radius*2,b.hostile?0:1);restore();
      shade(2,13,42,23,K,.86);
      const size=52+13*Math.pow(1-k,2);
      tile('ordnance',b.hostile?2:3,0,-3,size);
      sparkle(13,-18,6+Math.sin(t*16)*3,Y);restore()
    }

    function spray(x,y,seed,r,ratio,n,angle=0,col='#ffa22f'){
      if(!u.motion||ratio>.92)return;
      save();c.translate(x,y);
      for(let j=0;j<n;j++){
        const d=random(j+seed)*.8+.2,a=random(seed-j)*tau,dist=d*r*Math.sqrt(ratio);
        const push=Math.cos(angle)*dist*.33,l=(1-ratio)*r*(.13+random(seed+j*9)*.22);
        const X=push+dist*Math.cos(a),Y=dist*Math.sin(a)+ratio*ratio*36;
        brush(X,Y,X-l*Math.cos(a),Y-l*Math.sin(a),1+d*2,j%3===0?W:col,d*3)
      }
      restore()
    }
    function arcs(arcs,stamp){
      for(const e of arcs){
        const q=(stamp-e.at)/.41;
        if(q>=1)continue;
        save();c.translate(e.x,e.y);c.globalAlpha=cap(1-q*q);
        const col=e.col||C;
        if(e.kind==='beam'){
          const w=(1-q)*28;
          for(let i=0;i<2;i++){
            c.rotate(pi*.5);
            const g=c.createLinearGradient(0,-w,0,w);
            for(const [k,h] of [[0,col+'00'],[.39,col+'b8'],[.49,W],[.51,W],[.61,col+'b8'],[1,col+'00']])g.addColorStop(k,h);
            rect(-1280,-w,2560,2*w,g);
            for(let j=0;j<8;j++){
              const x=j*327+(t*470)%327-1280,y=(j%2?1:-1)*w*.46;
              brush(x,y,x+170,y,2,W)
            }
          }
          element(13,3,0,0,157*(1-q))
        }else{
          const dx=e.v-e.x,dy=e.extra-e.y,len=Math.hypot(dx,dy),steps=Math.ceil(len/27);
          c.rotate(Math.atan2(dy,dx));c.beginPath();c.moveTo(0,0);
          for(let i=1;i<steps;i++){
            const x=len*i/steps,y=(random(e.x+i*25+Math.floor(t*21))-.5)*23;
            c.lineTo(x,y);
            if(i%6===1){
              c.lineTo(x+16,y*2);c.lineTo(x+17,y*1.77);c.lineTo(x+39,y*3.6);c.moveTo(x,y)
            }
          }
          c.lineTo(len,0);
          for(const [w,h] of [[17,col+'40'],[7,col],[2.4,W]]){
            c.strokeStyle=h;c.lineWidth=w*(1-q*.78);c.stroke()
          }
          shade(len,0,51,51,col,.75,true);sparkle(len,0,16,W)
        }
        restore()
      }
    }
    function impacts(s,items,stamp){
      for(const e of items){
        const a=stamp-e.at,hero=e.by??s.people[s.active].id,seed=e.x*7+e.y*17+e.t;
        const boom=e.kind==='boom'||e.kind==='ko'||e.kind==='derby';
        const length=boom?.54:e.kind==='wall'?.22:e.kind==='break'?.45:.35;
        if(a>length)continue;
        // Stagger secondary explosions in a chain reaction and keep the
        // largest flash at the epicentre. Scoring still occurs on impact.
        const neighbors=boom?items.filter(n=>n.kind==='boom'&&Math.abs(e.at-n.at)<.15&&Math.hypot(n.x-e.x,n.y-e.y)<307).length:0;
        const secondary=neighbors>1&&e.kind==='boom';
        const q=cap(a/length+(secondary&&u.motion?random(seed)*.19:0)),p=u.motion?Math.sqrt(q):.65,col=e.col||Y;
        save();c.translate(e.x,e.y);c.globalAlpha*=cap((1-q)*2.6);
        if(boom){
          const hot=e.kind!=='boom'||e.col==='#ff8521'||e.col==='#ff3c79'||e.col==='#ff5315'||e.col==='#ffda3b'||e.col==='#ff5d23'||[0,8,12].includes(hero);
          const size=e.kind==='boom'?cap(e.v*1.62,90,303)*(secondary?.53+random(seed+11)*.26:1):277;
          const r=size*(.34+p*.74);
          shade(0,0,size*.8,size*.59,hot?'#ff592a':col,(1-q)*.85,true);
          if(hot){
            const tick=u.motion?Math.min(7,Math.floor(q*8)):3;
            frame(8+tick,0,-r*.12,r,r,random(seed)>.5)
          }else element(hero,q<.37?3:2,0,-r*.09,r,r,0);
          spray(0,0,seed,size*.68,q,secondary?7:13,seed,hot?'#ffda5b':col);
          if(e.kind==='boom'&&u.motion&&q<.74){
            for(let i=0;i<3;i++){
              const z=seed+i*2.1,dx=Math.cos(z)*r*.62,dy=Math.sin(z)*r*.63-23*p;
              rock(5,i,dx,dy,16-11*q,z+q*9)
            }
          }
        }else if(e.kind==='hit'||e.kind==='wall'){
          const solid=e.kind==='hit',big=solid&&e.v>=14,w=(big?161:solid?106:79)*(.5+.6*p);
          glow(0,0,w*.9,solid?Y:col,.54*(1-q));
          element(solid?hero:4,3,0,0,w,w,seed);
          spray(0,0,seed,w*.71,q,big?9:5,seed,Y)
        }else if(e.kind==='break'){
          const material=e.v,heavy=material===2||material===3||material===7;
          const n=u.motion?heavy?9:6:0;
          shade(0,0,85,56,'#ffb651',.39,true);
          for(let j=0;j<n;j++){
            const a=seed+j*2.4,dx=44+random(seed+31*j)*51;
            const x=Math.cos(a)*p*dx,y=Math.sin(a)*p*dx*.52+q*q*98-q*78;
            rock(material,j,x,y,(15+j*1.2)*(1-q*.75),a+q*7)
          }
          if(material===6)tile('loot',2,0,-68*p,51);
          else if(material===11)tile('loot',4,0,-61*p,50);
          else if(heavy||material===1)element(4,3,0,0,73*(1-q*.68))
        }else if(e.kind==='port'||e.kind==='phase'){
          save();c.rotate(p*3);tile('city',9,0,0,114*(1-p*.32));restore()
        }else if(e.kind==='guard'||e.kind==='counter'||e.kind==='parry'){
          element(e.kind==='guard'?1:4,0,0,0,145*p,147*p,seed);
          shade(0,0,90,90,C,.74,true)
        }else{
          const charging=e.kind==='fire'||e.kind==='evade',v=charging?e.kind==='evade'?e.extra:e.v:seed;
          const size=(charging?107:e.kind==='awaken'?255:162)*(.53+p*.54);
          element(hero,charging?0:e.kind==='chain'?1:3,0,0,size,size,v+pi);
          if(!charging)spray(0,0,seed,size*.76,q,9,v,col)
        }
        restore()
      }
    }
    function floats(s,fx,stamp,reserved){
      for(const e of fx.numbers){
        const age=cap((stamp-e.at)/.76);
        if(age>=1)continue;
        const hurt=e.kind==='hit',guard=e.kind==='guard',big=hurt&&e.v>=18;
        const text=hurt?(e.v?'-'+e.v:tr('Block|格挡|防御')):'+'+e.v;
        const w=big?95:76,h=big?54:41;
        const pos=place(e.x,e.y,w,h,reserved,s.people);
        const rise=u.motion?age*13:0;
        save();c.translate(pos.x,pos.y-rise);
        c.globalAlpha=cap((1-age)*4);
        const scale=u.motion?1+.19*Math.sin(Math.min(1,age*4)*pi):1;
        c.scale(scale,scale);c.rotate(-.065);
        if(big)brush(-w*.51,13,w*.55,-4,20,'#b71539',-7);
        txt(text,1,3,big?48:34,'#170c22',mid,w-4,8);
        txt(text,0,0,big?48:34,hurt?big?Y:W:guard?C:G,mid,w-4,5);restore()
      }
      const e=fx.captions.find(i=>i.kind==='ko')||fx.captions.at(-1);
      if(!e)return;
      const age=cap((stamp-e.at)/.72);
      if(age>=1)return;
      const ko=e.kind==='ko';
      const label=ko?'K.O.!':e.kind==='fusion'?Arena.fusions[e.v]?.name:
        e.kind==='ring'?e.extra?'Finish!|抵达终点！|ゴール！':'+'+(1000+e.v*200):words[e.kind];
      if(!label)return;
      const pos=place(e.x,e.y,ko?211:186,ko?90:43,reserved,s.people);
      save();c.globalAlpha=cap((1-age)*3);c.translate(pos.x,pos.y);c.rotate(-.1);
      if(ko){brush(-124,20,120,-4,58,P,12);txt(label,4,7,87,P,mid,192,12)}
      txt(label,0,0,ko?87:35,e.kind==='fusion'?G:Y,mid,ko?190:182,ko?9:7);
      restore()
    }
    function aim(player,dots,color){
      const angle=u.aim;
      save();c.translate(player.x,player.y);c.rotate(angle);
      // At high power the inner edge of the arrow lights up.
      const start=player.r*.83,tip=start+44+u.power*27;
      const edge=c.createLinearGradient(0,-16,0,16);
      edge.addColorStop(0,W);edge.addColorStop(.64,color);
      edge.addColorStop(1,color===Y?'#ff6000':'#c32161');
      shade(tip-13,0,49,32,color,.25+u.power*.4,true);
      poly([start,-4,tip-26,-9,tip-39,-21,tip,0,tip-39,21,tip-26,9,start,4],edge,K,3);
      brush(start,-2,tip-8,-2,3,W,-1);
      if(u.power>.78)sparkle(tip-9,0,5+Math.sin(t*6)*2,W);
      restore();
      const length=dots.length;
      for(let i=0;i<length;i++){
        const [x,y]=dots[i];
        if(Math.hypot(x-player.x,y-player.y)<tip+4)continue;
        const bright=1-((t*19-i+length+6)%7)/7;
        const r=(i%2===0?3.7:2.3)+bright*1.3;
        oval(x,y,r,r,bright>.8?W:color,K,1.5)
      }
      if(length){
        const [x,y]=dots.at(-1),r=17+Math.sin(t*8)*2;
        save();c.translate(x,y);c.rotate(angle+.16);
        for(let i=0;i<4;i++){
          const a=pi*.5*i;
          roundPath(0,0,r,a-.47,a+.47,K,5);
          roundPath(0,0,r,a-.46,a+.46,color,2.6)
        }
        oval(0,0,5,5,W,K,2);restore()
      }
      if(u.drag&&!u.drag.slider){
        const {x,y}=u.drag;
        line(player.x,player.y,x,y,K,11);
        line(player.x,player.y,x,y,color,6);
        brush(player.x,player.y,x,y,3,W,-2);
        shade(x,y,51,51,color,.78,true);
        tile('loot',5,x,y,58)
      }
    }
    function wake(s,p,trail){
      if(!u.motion)return;
      const jet=s.phaseStep>0?'#fb65ff':s.hot>0?'#72ffb8':!p.side&&u.palette>=3?League.palettes[u.palette][2]:F[p.id].tint;
      const speed=Arena.speed(p);
      if(speed<88)return;
      const heading=Math.atan2(p.vy,p.vx);
      const factor=cap(speed/760,.33,1.4);
      save();c.globalCompositeOperation='lighter';
      // Trace each segment as one continuous ribbon, including its bright
      // core. A teleport, unlike a ricochet, breaks the ribbon.
      const bands=[[],[]];
      const paint=()=>{
        if(bands[0].length<2)return;
        const first=bands[0][0],last=bands[0].at(-1);
        const g=c.createLinearGradient(first.x,first.y,last.x,last.y);
        g.addColorStop(0,jet+'00');g.addColorStop(.57,jet+'91');g.addColorStop(1,jet+'d9');
        for(const [scale,col]of [[1,g],[.18,'#fffcf2a8']]){
          c.beginPath();
          for(let i=0;i<2;i++)for(let j=0;j<bands[i].length;j++){
            const m=bands[i][i?bands[i].length-j-1:j];
            c.lineTo(m.x+m.dx*scale,m.y+m.dy*scale)
          }
          c.closePath();c.fillStyle=col;c.fill()
        }
        for(const side of bands){
          c.beginPath();
          for(const p of side)c.lineTo(p.x+p.dx*1.13,p.y+p.dy*1.13);
          c.strokeStyle=g;c.lineWidth=2.4;c.stroke()
        }
      };
      for(let i=1;i<trail.length;i++){
        const a=trail[i-1],b=trail[i],k=i/trail.length,d=Arena.gap(a,b);
        if(d>105){paint();bands[0].length=bands[1].length=0;continue}
        if(d<2)continue;
        const nx=(a.y-b.y)/d,ny=(b.x-a.x)/d,w=p.r*k*factor*.78;
        for(let j=0;j<2;j++){
          const side=j?1:-1;
          bands[j].push({x:b.x,y:b.y,dx:nx*w*side,dy:ny*w*side})
        }
      }
      paint();
      restore();
      if(s.ghost>0||s.phaseStep>0){
        for(let i=0;i<trail.length-4;i+=4){
          const mark=trail[i];
          save();c.globalAlpha=.09+.3*i/trail.length;
          sprite(p.id,7,mark.x,mark.y,p.r*2,p.face,p.side?0:u.palette);restore()
        }
      }
      save();c.translate(p.x,p.y);c.rotate(heading);
      if(s.burn>0)element(8,1,-59,0,204,105);
      else if(speed>930||s.awake>0||s.hot>0){
        c.globalAlpha=.83;element(p.id,1,-43,0,166*factor,95*factor)
      }
      for(let j=0;j<6;j++){
        const d=(j%2?1:-1)*(p.r+j*3);
        const x=-((t*751+j*28)%96)-4;
        brush(x,d,x-(73+random(j)*56)*factor,d+Math.sign(d)*4,j%3?1.4:3,j%2?W:jet,d*.09)
      }
      restore()
    }
    function base(s,p){
      const x=p.x,y=p.y,r=p.r,active=s.people[s.active]===p,team=p.side?P:C;
      const filled=p.hp/p.max>.32;
      save();c.translate(x,y);
      const color=p.enraged?P:active&&s.awake>0?Y:F[p.id].tint;
      shade(0,9,r*1.6,r*1.33,K,.98);
      if(active||p.enraged)shade(0,0,r*2.42,r*1.94,color,active?.57:.41,true);
      shade(0,r*.68,r*1.5,r*.47,K);
      shade(0,r*.7,r*1.24,r*.38,team,filled?.82:.51,true);
      if(p.enraged||active&&s.awake>0)element(p.enraged?8:p.id,2,0,-r*.38,r*3.76,r*3.55);
      if(active&&(s.bank>0&&s.boost||s.phaseStep>0||s.hot>0)){
        const bright=s.phaseStep>0?'#fb65ff':s.hot>0?G:Y;
        element(s.phaseStep>0?9:s.hot>0?2:4,0,0,0,3.14*r,3.17*r,t*8);
        sparkle(-r*.78,-r*.59,12,bright)
      }
      if(p.guard||p.counter||p.evade||p.shield){
        const tint=p.evade?G:p.counter?Y:C;
        shade(0,0,r*1.8,r*1.73,tint,.47,true);
        for(let j=0;j<2;j++){
          const angle=t*2.5+j*pi;
          roundPath(0,0,r+7,angle,angle+2.55,tint,3);
          roundPath(0,0,r+9,angle,angle+.91,W,1.7)
        }
      }
      const def=p===s.people[s.defender];
      if(def&&s.react&&!s.hazard&&(!human()||u.mode===1)){
        const a=s.people[s.active],near=Arena.gap(a,p)<305,d=r+(near?11:19)+Math.sin(t*8)*2;
        const ink=near?Y:W;
        save();c.rotate(-.11);
        for(let j=0;j<4;j++){
          c.rotate(pi*.5);c.beginPath();c.moveTo(-11,-d);c.lineTo(11,-d);
          c.strokeStyle=K;c.lineWidth=7;c.stroke();
          c.strokeStyle=ink;c.lineWidth=3.5;c.stroke();
          if(near)sparkle(0,-d,8,Y)
        }
        restore();
        if(s.drones&&s.side)for(let i=0;i<s.drones;i++){
          const a=t*5+i*pi;
          tile('districts',5,Math.cos(a)*d,Math.sin(a)*d,30)
        }
      }
      restore()
    }
    function accent(s,p){
      const {x,y,r}=p,team=p.side?P:C;
      const low=p.hp/p.max<=.3;
      if(low){
        save();c.translate(x,y);c.globalAlpha=.49;
        const n=u.motion?(t*2.2+x)%1:0;
        frame(15,r*.5,-r*(.56+n*.84),r*1.45,r*1.45);restore()
      }
      if(s.mode===2){
        box(x-30,y+r*.6,60,9,K,K,1,4);
        box(x-28,y+r*.6+1,Math.max(5,56*p.hp/p.max),6,team,null,0,3)
      }else{
        const d=r*.77;
        save();c.translate(x,y+d);
        c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(-r*.3,10,0,10);c.quadraticCurveTo(r*.5,9,r,0);
        c.strokeStyle=K;c.lineWidth=7;c.stroke();c.strokeStyle=team;c.lineWidth=3.5;c.stroke();restore()
      }
      if(p.shield||p.guard||p.counter)tile('loot',6,x+r*.7,y+r*.55,29);
      if(p.cold)tile('districts',10,x-r*.65,y+r*.56,34)
    }

    // Reuse the train's window and chassis artwork on each passenger car.
    function carriage(x,y,index){
      const im=images.city,z=im.width/4,unit=35;
      save();c.translate(x,y);
      box(-4,-25,148,54,'#43384c',K,4,0);
      for(let i=0;i<4;i++){
        c.drawImage(im,z*.084,z*3.022,z*.172,z*.955,i*unit,-62,unit+.7,125)
      }
      line(3,-26,138,-26,'#ffffffdd',2);
      line(3,26,138,26,'#a3112b',2);
      for(const dx of [0,120]){
        box(dx,-20,18,45,grad(-20,45,'#ccdbfb','#effaff','#9d9db1'),K,1.8,0);
        box(dx+4,-12,10,17,grad(-14,20,'#002957','#297dff'),K,2,0)
      }
      for(let i=0;i<3;i++){
        const left=27+i*34;
        poly([left,-10,left+9,-10,left+1,6,left-6,6],'#c5edff83')
      }
      const light=.48+.43*Math.sin(t*23+index);
      shade(58,4,74,35,'#aeeeef',light*.54,true);
      restore()
    }
    function wave(x,warning){
      const seed=31,drift=t*7;
      const lip=y=>x+Math.sin(drift+y*.035)*13+Math.cos(y*.089-drift)*6;
      // A continuous breaking wave over the full attack front.
      const water=c.createLinearGradient(x-28,0,x+611,0);
      for(const [k,col]of [[0,'#f4fffeeb'],[.04,'#1092fffc'],[.09,'#23e8ffee'],[.23,'#1265d0d2'],[.46,'#0b3e85a0'],[1,'#16245e60']])water.addColorStop(k,col);
      c.beginPath();c.moveTo(1240,92);
      for(let y=92;y<629;y+=6)c.lineTo(lip(y),y);
      c.lineTo(1240,629);c.fillStyle=water;c.fill();
      for(let i=0;i<33;i++){
        const y=101+i*16;
        const left=x+random(i)*98;
        brush(left,y,left+172+424*random(i+36),y+16,3+random(i*17)*9,i%3===0?'#e6ffff61':'#04ddff6c',34*Math.cos(drift+i))
      }
      for(let i=0;i<22;i++){
        const y=104+i*24,k=random(i+seed);
        const at=lip(y),h=9+24*k;
        brush(at+1,y-h,at-7,y+h,h*.46,'#dbffff',h*.63);
        for(let j=0;j<3;j++){
          const q=(k+t*1.6+j*.37)%1,dx=at-q*72;
          const dy=y+Math.sin(q*pi*2+j)*16;
          brush(dx,dy,dx+14+38*k,dy+18*Math.sin(i),5*(1-q),'#ddffffcd',7*Math.cos(i));
          if(j===1)oval(dx-5,dy,4*(1-q),3*(1-q),W)
        }
      }
      for(let i=0;i<5;i++){
        const y=113+i*115+Math.sin(drift+i)*23;
        const r=(i%2===0?197:137)+Math.cos(drift+i*7)*28;
        const tilt=pi+Math.cos(i*31+t*5)*.69;
        element(5,i%2,lip(y)+21,y,r*.86,r,tilt);
        if(!warning&&i%2===1)element(5,1,x+144,y+52,268,196,pi-.14)
      }
    }
    // Scene-specific warnings occupy the affected strip. Avoid heavy screen
    // overlays while the player is trying to find a defense window.
    function hazard(s){
      if((!s.warning&&!s.hazard)||s.hazard?.derailed)return;
      const h=s.hazard,k=s.track.risk;
      save();c.beginPath();c.rect(53,113,1176,491);c.clip();
      if(k===0){
        const lane=s.lane;
        const caution=c.createLinearGradient(0,lane-58,0,lane+58);
        for(const [q,col]of [[0,'#ffb52456'],[.2,'#ff380e2d'],[.5,'#4410242b'],[.8,'#ff380e2d'],[1,'#ffa32658']])caution.addColorStop(q,col);
        rect(54,lane-58,1172,116,caution);
        for(const dir of [-1,1]){
          const y=lane+dir*48;
          line(50,y,1231,y,K,6);line(50,y,1231,y,'#ff994f',2.4);
          save();c.setLineDash([18,58]);c.lineDashOffset=-t*119;line(50,y,1231,y,W,2.2);restore()
        }
        if(!h){
          for(let i=0;i<5;i++){
            const x=89+i*277;
            shade(x,lane+1,61,41,'#ff5832',.36,true);
            save();c.globalAlpha=.46;
            for(let j=0;j<3;j++){
              const left=x+j*17;
              c.globalAlpha=.33+.25*Math.sin(t*9-j*1.3);
              line(left,lane-11,left+9,lane,Y,4);line(left+9,lane,left,lane+11,Y,4)
            }
            restore()
          }
          tile('city',12,106,lane,89,70);
          shade(139,lane+9,53,12,Y,.88,true)
        }else if(Number.isFinite(h.x)){
          const x=h.x,lamp=x+51;
          const gradient=c.createLinearGradient(lamp,0,lamp+191,0);
          gradient.addColorStop(0,'#fffab6cd');gradient.addColorStop(1,'#fff68a00');
          poly([lamp,lane-2,lamp+191,lane-42,lamp+191,lane+69,lamp,lane+17],gradient);
          shade(x,lane+35,237,42,K);
          for(let i=5;i>0;i--)carriage(x-i*144-72,lane,i);
          tile('city',12,x,lane,177,130);
          shade(lamp,lane+4,61,36,Y,.98,true);sparkle(lamp,lane+3,12,W);
          if(u.motion)for(let i=0;i<11;i++)brush(x-12-i*61,lane+47,x-82-i*61,lane+52+random(i+t)*14,3,Y)
        }
      }else if(k===1){
        if(!h||Number.isFinite(h.x))wave(h?h.x:1210,!h)
      }else if(k===2){
        const q=h?cap(h.time/.36):.28;
        save();c.globalAlpha=h?1:.64;
        for(let i=0;i<3;i++){
          const x=340+i*300,y=i===1?s.lane:716-s.lane;
          for(let j=0;j<6;j++)rupture(x,y,(105+random(j+i*7)*94)*q,i+j*1.047,31*j+i,Math.sin(t*9));
          if(h){
            shade(x,y,118,83,'#833fdc',.8,true);
            for(let n=0;n<6;n++){
              const d=48+32*random(31*n+i),a=i+n*1.047;
              const lift=u.motion?Math.sin(pi*((h.time+n*.06)%1.18)/1.18):.64;
              const X=x+d*Math.cos(a),Y=y+d*Math.sin(a);
              shade(X,Y,15,9,K,.72);
              rock(14,0,X,Y-56*lift,(8+n*2)*lift,a+lift*4)
            }
            if(!s.terrain.some(z=>z.kind==='rift'&&Math.hypot(z.x-x,z.y-y)<54))tile('city',9,x,y,86,73);
          }
          if(!h)shade(x,y,77,34,'#bc5eff',.51,true)
        }
        restore()
      }else if(k===3&&!h){
        const {x,y}=s.tell;
        save();c.translate(x,y);
        shade(0,0,153,153,'#ff532c',.48,true);
        tile('ordnance',15,0,0,306,306);
        for(let j=0;j<4;j++){
          const a=j*pi*.5;
          roundPath(0,0,129,a-.13,a+.13,Y,3);
        }
        tile('ordnance',1,93,-80+Math.sin(t*6)*4,70);
        sparkle(0,0,6+Math.sin(t*8)*3,Y);restore()
      }else if(k===3&&h&&s.tell){
        const {x,y}=s.tell;
        const q=cap(h.time/1.18);
        save();c.globalAlpha*=Math.sin(q*pi)*.92;
        for(let i=0;i<14;i++){
          const a=i*2.4,r=(82+random(i)*105)*Math.sqrt(q);
          const X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r*.61-Math.sin(q*pi)*(56+94*random(i*17));
          shade(X,Y,29,27,'#ff4400',.73,true);
          rock(5,i,X,Y,10+12*random(i+5),a+t*6)
        }
        restore()
      }
      restore()
    }
    return {time,ground,volley,mine,impacts,arcs,floats,aim,wake,base,accent,hazard}
  }
  return {create,group,place}
})();
