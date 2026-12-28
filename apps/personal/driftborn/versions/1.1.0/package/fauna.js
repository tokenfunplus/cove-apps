// Anatomical accents. One bilateral or radial organ for each body plan.
// Origin, resting angle in degrees, span, thickness, element count, stroke bias.
;(() => {
  'use strict'
  const organs=[
    ['gills',11,48,141,52,16,3,.19], // Starbud
    ['wheel',60,0,17,55,8,6,.21], // Sunseed
    ['flute',-42,42,133,70,12,2,.22], // Glassbell
    ['rudder',-89,7,149,66,23,2,.34], // Goldstitch
    ['bell',60,0,10,70,18,8,.26], // Peachbell
    ['arc',72,0,18,49,4,9,.23], // Thistle Orb
    ['sabre',40,48,53,68,18,2,.32], // Scarlet Lance
    ['leaf',-7,49,108,65,16,3,.29], // Leaf Pony
    ['scull',14,38,121,61,9,6,.36], // Ambercoil
    ['flute',66,59,99,67,12,3,.2], // Tidewing
    ['bladder',75,0,-5,43,11,7,.27], // Violet Bladder
    ['leaf',-29,56,146,67,18,2,.44], // Prismback
    ['snare',65,54,41,89,6,2,.28], // Shade Squid
    ['feeler',68,39,42,61,7,1,.41], // Frostwheel
    ['gills',44,56,128,68,19,4,.3], // Coppercomb
    ['flute',-64,53,156,99,12,3,.31], // Rose Siphon
    ['sabre',64,62,30,71,20,3,.28], // Cinder Maw
    ['branch',45,61,80,68,8,1,.39], // Moonwake
    ['diadem',87,0,12,77,9,9,.17], // Abyssal Crown
    ['arc',80,0,20,41,6,12,.27], // Sunwheel
    ['bladder',-45,41,147,57,8,2,.34], // Dewbell
    ['scull',13,46,69,67,16,3,.56], // Poppy Flea
    ['rudder',-68,2,158,91,17,2,.22], // Glass Swallow
    ['feeler',58,48,24,46,6,2,.42], // Sand Twins
    ['bladder',65,0,26,56,9,8,.47], // Cloudberry
    ['gills',-5,40,125,71,24,2,.33], // Sky Sail
    ['branch',9,54,134,77,6,2,.23], // Quill Snail
    ['feeler',71,18,23,77,5,1,.27], // Honey Horn
    ['arc',76,0,45,45,3,6,.36], // Lace Diatom
    ['bell',74,0,13,48,13,5,.32], // Sakura Crown
    ['branch',-33,65,126,57,10,1,.21], // Coral Clasp
    ['diadem',82,0,8,47,8,7,.22], // Nightlight
    ['flute',14,58,127,73,10,2,.22], // Moon Sliver
    ['feeler',65,28,51,68,8,1,.27], // Ribbon Angel
    ['wheel',72,0,6,55,12,5,.14], // Harlequin
    ['gills',11,37,90,76,17,4,.25], // Amber Glider
    ['snare',55,47,44,83,6,3,.48], // Mirror Octet
    ['bladder',65,0,10,54,7,5,.26], // Sugar Star
    ['arc',78,0,19,51,11,4,.4], // Spintop
    ['leaf',23,51,117,77,22,3,.44], // Mossmane
    ['rudder',-90,15,169,79,33,2,.29], // Celadon Prawn
    ['flute',-23,49,154,69,19,2,.2], // Orchid Chime
    ['diadem',47,0,25,71,7,5,.34], // Brambleberry
    ['leaf',11,49,145,97,25,2,.3], // Leaf Grazer
    ['sabre',31,48,73,71,11,1,.35], // Ink Lance
    ['snare',52,34,61,94,6,1,.32], // Fern Spider
    ['flute',27,62,100,62,15,4,.32], // Scallop Ray
    ['branch',26,64,54,60,6,1,.23], // Peacock Halo
    ['leaf',-33,30,161,76,22,3,.38], // Fern Parrot
    ['feeler',73,30,62,84,4,2,.23], // Bamboo Strider
    ['bell',52,0,11,76,11,6,.37], // Rain Hydroid
    ['arc',90,0,9,46,6,8,.31], // Burr Lantern
    ['branch',37,58,115,70,9,2,.23], // Coil Drake
    ['wheel',74,0,36,49,10,9,.17], // Ring Carapace
    ['rudder',-78,14,148,109,11,1,.29], // Silkwing
    ['sabre',57,44,26,68,10,2,.42], // Veil Widow
    ['arc',57,0,-9,66,8,7,.27], // Mirror Anemone
    ['feeler',69,28,45,70,6,2,.34], // Windmill Snail
    ['scull',18,41,110,74,8,5,.59], // Reef Crawler
    ['sabre',52,51,84,92,15,2,.45], // Oni Blossom
    ['leaf',-43,31,153,77,14,3,.37], // Dewwing
    ['snare',51,54,49,81,3,3,.23], // Lyre Shrimp
    ['gills',9,42,118,87,21,5,.21], // Aurora Manta
    ['arc',81,0,-16,49,6,6,.21], // Mint Eclipse
    ['bell',62,0,24,59,10,7,.29], // Laceveil
    ['feeler',72,26,55,48,9,1,.24], // Sunflask
    ['sabre',66,54,48,72,19,1,.58], // Gem Mantis
    ['branch',44,54,70,90,6,2,.3], // Hart Squid
    ['flute',-28,76,129,49,16,3,.27], // Porcelain Sail
    ['scull',18,32,110,59,7,7,.39], // Mooncomb
    ['bladder',64,0,-12,63,12,6,.29], // Orchard Glow
    ['diadem',61,0,0,74,6,8,.24], // Dream Iris
    ['rudder',-73,26,148,85,17,1,.31], // Ribbon Reaper
    ['sabre',65,55,40,70,13,2,.3], // Trident Ray
    ['leaf',-40,44,131,85,16,3,.26], // Crescent Fan
    ['branch',-30,60,118,70,6,3,.14], // Moss Mirror
    ['snare',49,41,39,71,6,2,.43], // Dusk Quill
    ['gills',36,35,117,64,15,6,.3], // Needlefall
    ['wheel',66,0,19,58,9,6,.33], // Jade Gyre
    ['bell',70,0,-8,60,16,9,.24], // Lotus Flare
    ['bladder',73,0,13,52,10,5,.35], // Sulfur Lamp
    ['sabre',-38,64,133,77,22,3,.24], // Obsidian Buckler
    ['flute',-51,48,152,94,18,2,.21], // Crater Claw
    ['diadem',73,0,11,59,8,8,.19], // Ashen Pearl
    ['gills',14,40,107,77,22,5,.35], // Coalfire Eel
    ['snare',-35,47,157,111,6,4,.41], // Night Siphon
    ['sabre',75,46,21,66,24,2,.31], // Emberjaw
    ['branch',39,47,106,94,9,3,.25], // Frostfang
    ['bladder',74,0,17,58,8,9,.21], // Tangerine Choir
    ['scull',10,41,149,69,11,3,.47], // Basalt Skiff
    ['rudder',-72,20,147,105,26,2,.41], // Crimson Arrow
    ['leaf',-36,63,132,87,26,2,.26], // Platinum Sail
    ['feeler',73,18,36,111,5,2,.36], // Silverwhisker
    ['flute',-62,47,151,103,15,4,.32], // Cinder Moth
    ['feeler',69,42,34,72,11,2,.17], // Manylight
    ['sabre',33,59,84,82,13,3,.2], // Twilight Glaive
    ['diadem',79,0,-8,57,12,11,.15], // Whitefire Halo
    ['gills',28,52,127,58,14,7,.43], // Copper Wyrm
    ['bell',68,0,8,67,16,5,.23], // Amber Chalice
    ['snare',50,50,40,88,9,2,.29], // Abyss Lantern
    ['branch',-13,65,117,104,8,2,.22] // Cometcrest
  ]
  const tau=2*Math.PI,{sin,cos,min,max,abs}=Math,ivory='#fffefa',deep='#02172b'
  const radial=new Set(['arc','wheel','diadem','bell'])
  function stroke(c,col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  function bead(c,x,y,r,col){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()
  }
  function burst(c,x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,ivory);g.addColorStop(.21,col+'ed');g.addColorStop(.56,col+'63');g.addColorStop(1,col+'00')
    bead(c,x,y,r,g)
  }
  function pearl(c,x,y,r,col,fine){
    bead(c,x,y,r,col);bead(c,x-r*.25,y-r*.29,r*.5,ivory)
    if(fine){c.beginPath();c.arc(x,y,r*1.24,.5,4.6);stroke(c,ivory+'ad',1.1)}
  }
  function curve(c,x,y,m,n,u,v,color,w){
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(m,n,u,v);stroke(c,color,w)
  }
  function frond(c,l,w,m,p,h,ink,full,kind){
    const fork=kind==='rudder'||kind==='leaf',blade=kind==='sabre'||kind==='diadem'
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(l*.17,-w,l*.72,-w*1.28+m*.43,l,m)
    if(fork)c.lineTo(.66*l,m*.53)
    c.quadraticCurveTo(.59*l,blade?w*.53+m*.65:w*1.19+m*.65,0,0)
    c.fillStyle=ink+'88';c.fill();stroke(c,p+'d8',1.98)
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.55,-w*1.02+m*.22,l,m);c.quadraticCurveTo(l*.63,m*.5,0,0)
    c.fillStyle=blade?h+'d3':p+'8d';c.fill()
    if(full){
      curve(c,1,0,l*.56,-w*.27,l,m,ivory+'da',1.32)
      for(let i=2;i<=5;i++){
        const u=i*.113
        curve(c,l*(u-.07),m*u*u-1,l*u,m*u*u-w*.46,l*(u+.14),m*(u+.14)**2-w*.52,p+'d8',1.06)
      }
      if(!blade)pearl(c,l*.74,m*.54-w*.2,w*.137,h,false)
    }
  }
  function phase(id,v){
    const impulse=organs[id][6],bias=organs[id][7]
    // Keep the same mean frequency as the simulated thrust.
    const stroke=window.Instinct?.profile(id)?.gait
    const drive=(stroke==='wing'||stroke==='glide')?-.32:
      stroke==='bell'||stroke==='jet'?.41:stroke==='hop'?.51:0
    return v+drive*cos(v)+.31*bias*sin(v*2-impulse*.3)+.13*cos(v+impulse)
  }
  function parts(c,id,r,t,v,o,p,h,ink){
    const [kind,x,y,angle,length,width,count,bias]=organs[id]
    if(!id||r<11)return
    const full=o.detail!==false&&r>=29,small=r<19||o.detail===false
    const radialMotion=radial.has(kind)||kind==='bladder'&&y===0
    const bite=o.bite||0,charge=o.charge||0,dash=o.lunge||0,speed=o.speed||0
    const bend=o.turn||0,lag=o.lag??bend,drift=lag*.6+bend*.4
    const reach=charge*-.28+dash*.2+1
    const base=(kind==='leaf'||kind==='scull'||kind==='gills')
    const N=small?min(count,radialMotion?5:2):count
    for(let i=0;i<N;i++){
      const k=i/max(1,N-1),pulse=v-i*.78,flow=sin(pulse),fold=cos(pulse-.8)
      const w=width*(1-.24*k),tip=length*(1-.26*k)*(1+.05*flow)
      for(let side=-1;side<=1;side+=2){
        if(radialMotion&&side<0)continue
        const mirror=side*drift
        const wave=radialMotion?sin(v+tau*i/N*2):flow
        c.save()
        if(radialMotion){
          c.rotate(tau*i/N+.071*sin(t*.87)+.17*sin(v*.22))
          c.translate(x,0)
        }else{
          c.scale(1,side)
          c.translate(x-(base?i*12:k*12),y-(base?k*k*6:0))
        }
        const grab=kind==='snare'||kind==='sabre'||kind==='feeler'
        const wag=bias*wave*(.79+speed*.43)+mirror*.21
        c.rotate(angle*Math.PI/180+(radialMotion?0:(k-.5)*(base?.68:.43))+wag+(grab?-.37*(bite+dash)+.27*charge:speed*.14))
        const l=tip*(radialMotion?1+.16*fold:1+.17*mirror)*(grab?reach:1)
        const m=w*(.63*fold+mirror*.63)
        if(kind==='arc'){
          const dx=x*(1-cos(tau/N)),dy=x*sin(tau/N)
          curve(c,0,0,2*l-dx*.46,dy*.27,-dx,dy,p+'ae',2.09)
          if(!small)pearl(c,l-dx*.48,dy*.385,w*.62,h,full)
        }else if(kind==='branch'||kind==='scull'){
          const joint=l*.57,bow=w*(.3+fold)
          curve(c,0,0,joint*.5,-w,joint,bow,p,w*.76)
          if(full)curve(c,0,0,joint*.5,-w,joint,bow,ivory,1.4)
          c.translate(joint,bow);c.rotate(.25+.5*cos(pulse-1.34)-.15*speed)
          if(kind==='branch'){
            for(let j=0;j<3;j++){
              const tx=l*(.64-j*.19),ty=w*(j%2?-2.36:1.82)
              curve(c,l*.11*j,0,tx*.95,ty*.27,tx,ty,p,w*.36)
              pearl(c,tx,ty,w*.42,h,full)
            }
          }else frond(c,l*.61,w,m,p,h,ink,full,kind)
          pearl(c,0,0,w*.54,h,false)
        }else if(grab&&kind!=='sabre'||kind==='bladder'||kind==='flute'){
          const lift=length*(.25*fold+.24*mirror+(kind==='snare'?.23:0))
          c.beginPath();c.moveTo(0,0)
          c.bezierCurveTo(.23*l,-.47*l,.67*l,lift*.68-.2*l,l,lift)
          stroke(c,p+'ca',max(2.2,w*.47))
          if(full)stroke(c,ivory+'ac',1.1)
          const bulb=w*(.85+sin(pulse+t*.33)*.14)
          if(kind==='bladder'||kind==='flute'){
            bead(c,l,lift,bulb*1.39,p+'66')
            if(!small){c.beginPath();c.arc(l,lift,bulb*1.39,0,tau);stroke(c,p,1.47)}
          }
          if(full)burst(c,l,lift,w*2.96,h)
          pearl(c,l,lift,bulb*.76,h,full)
        }else{
          frond(c,l,w,m,p,h,ink,full,kind)
          if(kind==='diadem'||kind==='wheel')pearl(c,l*.9,m*.7,w*.32,h,full)
        }
        c.restore()
      }
    }
  }
  // Dynamic iris laid over the static limbal ring. The pupil constricts before a strike.
  function gaze(c,x,y,r,o,v,col,slit=false){
    const aim=(o.aim||0)*.89+.11*sin(v*.76)
    const intent=min(1,(o.charge||0)+(o.lunge||0)+.46*(o.bite||0))
    const dx=x+r*(.14+.053*cos(v*.53)+.063*intent),dy=y+aim*r*.22
    c.beginPath();c.arc(x,y,r*.93,0,tau);c.fillStyle=col;c.fill()
    if(r>=16){
      c.beginPath();c.arc(x,y,r*.85,3.3,4.84);stroke(c,ivory+'bb',r*.093)
      c.beginPath();c.arc(x,y,r*.82,.5,1.91);stroke(c,deep+'76',r*.13)
    }
    c.beginPath();c.ellipse(dx,dy,r*(slit?.34:.72)*(1-.32*intent),r*.79,0,0,tau)
    c.fillStyle=deep;c.fill()
    c.beginPath();c.arc(dx,dy,r*.54,.54,1.91);stroke(c,col+'72',r*.16)
    bead(c,dx-.28*r,dy-r*.33,r*.25,ivory)
    bead(c,dx+.28*r,dy+r*.17,r*.113,ivory)
  }
  function flesh(c,id,r,t,v,o,p,h,ink){
    const bite=o.bite||0,attack=o.charge||0,lunging=o.lunge||0
    const swallowing=min(1,max(0,o.gulp||0)),full=o.detail!==false&&r>=26
    if(full){
      // Sub-surface chromatophores fire sequentially from the feeding end.
      const count=organs[id][6],flow=v*.87+count
      const breath=.14*sin(t*1.62)+.13*sin(v)
      const width=id===0?71:36+min(19,count*3)
      for(let side of [-1,1]){
        for(let i=0;i<7;i++){
          const x=21-11*i,y=side*(width*(1-.009*i*i)+3*sin(flow-i*.33))
          const q=(.5+.5*cos(flow-1.24*i))**3
          bead(c,x,y,1.22+q*2.55+breath,i%3?h+'cf':p)
          if(q>.86)bead(c,x,y,1.53,ivory)
        }
        if(!id){
          c.save();c.scale(1,side)
          for(let j=0;j<3;j++){
            const x=24-9*j,y=45+j*3
            curve(c,x,y,x-11+8*breath,y+11,x-25,y+15,ink+'af',4+breath*6)
            curve(c,x,y,x-11+8*breath,y+11,x-25,y+15,ivory+'d6',1.3)
          }
          c.restore()
        }
      }
      const q=sin(v*.55)
      c.beginPath();c.ellipse(4+23*q,-width*.77,7+q*4,2.4,-q*.21,0,tau)
      c.fillStyle=ivory+'90';c.fill()
    }
    if(attack>.01||lunging>.01){
      const light=min(1,attack+.51*lunging)
      for(const side of [-1,1]){
        burst(c,56,side*32,16+28*light,h)
        curve(c,30,side*57,62+10*light,side*59,89,side*36,h+'c0',4*light)
      }
    }
    if(swallowing<=0||swallowing>=1)return
    // A contraction follows the swallowed light through the pharynx into the central vacuole.
    const e=1-(1-swallowing)**2,scale=sin(Math.PI*swallowing)
    const a=tau*swallowing,x=92-e*(id?107:109),y=sin(a)*9*(1-e)
    c.save()
    c.globalAlpha*=min(1,scale*2.5)
    curve(c,86,0,48,y*2.8,x,y,deep+'57',(8+12*scale)*(1-e*.78))
    curve(c,86,0,48,y*2.8,x,y,h+'93',4*(1-e*.77))
    const pulse=sin(e*Math.PI)
    burst(c,x,y,32+21*scale,h)
    pearl(c,x,y,6+7*pulse,'#ffce4a',full)
    if(e>.54){
      c.globalAlpha*=1-(e-.54)/.46
      c.beginPath();c.ellipse(-16,0,16+(e-.54)*104,13+(e-.54)*84,0,0,tau)
      stroke(c,ivory,2.7)
    }
    c.restore()
  }
  function mutate(c,ids,v,turn,speed,depth){
    if(!ids?.length)return
    if(!depth){
      if(ids.includes(4)){
        for(let j=0;j<2;j++){
          const r=128+j*12+6*cos(v*.7+j)
          c.beginPath();c.ellipse(-8,0,r*.79,r,0,0,tau);stroke(c,j?'#d490ff87':'#f8aaffdb',3.8-j)
        }
        for(let j=0;j<8;j++){
          const a=v*.31+j*tau/8
          pearl(c,-8+108*cos(a),134*sin(a),6.2,'#e773ff',true)
        }
      }
      if(ids.includes(7)){
        for(let side of [-1,1]){
          const a=v+side*.41
          c.beginPath();c.moveTo(-64,side*14)
          let x=-64,y=side*14
          for(let j=1;j<=26;j++){
            const f=j/26
            x=-64-232*f+19*turn*turn*f*f
            y=side*(14+63*f)+sin(a-f*5.9)*f*37+123*turn*f*f
            c.lineTo(x,y)
          }
          stroke(c,'#ff37867b',11);stroke(c,'#ff649e',5.4);stroke(c,'#fffdd8',1.8)
          burst(c,x,y,22,'#ff3884');pearl(c,x,y,5,'#ff4592',true)
        }
      }
      for(let side of [-1,1]){
        c.save();c.scale(1,side)
        const bank=turn*side
        if(ids.includes(0)){
          for(let i=0;i<3;i++){
            c.save();c.translate(8-25*i,51);c.rotate(1.82+i*.36+.19*sin(v-i*.76)+.13*bank)
            frond(c,123-i*9,31+4*speed,20*cos(v-i*.5),'#7cffff','#fffaac','#0a7dbb',true,'rudder')
            c.restore()
          }
        }
        if(ids.includes(2)){
          for(let j=0;j<4;j++){
            c.save();c.translate(-48-13*j,64-j*6);c.rotate(2.24+.17*j+.17*sin(v-j*.66))
            frond(c,103-j*4,29,12*sin(v-j*.63),'#48ff95','#edff8d','#0d8e51',true,'leaf')
            c.restore()
          }
        }
        if(ids.includes(3)){
          for(let j=0;j<5;j++){
            c.save();c.translate(52-j*16,70);c.rotate(.84+j*.32+.08*sin(v-.43*j))
            frond(c,61+22*sin(j*.77),19,7,'#ff4471','#ffdb79','#aa1252',true,'sabre')
            c.restore()
          }
        }
        c.restore()
      }
      return
    }
    if(ids.includes(2)){
      for(const side of [-1,1]){
        c.save();c.scale(1,side)
        for(let j=0;j<2;j++){
          c.save();c.translate(-58-13*j,35-j*9);c.rotate(2.32+.4*j+.09*sin(v-j*.5))
          frond(c,69,19,8,'#59ff9a','#e3ff80','#00845a',true,'leaf');c.restore()
        }
        c.restore()
      }
    }
    if(ids.includes(1)){
      for(let j=0;j<3;j++){
        let a=(j-1)*.49+.12*cos(v*.57),x=-14-65*cos(a),y=66*sin(a)
        burst(c,x,y,20,'#fff4d3');pearl(c,x,y,9+j%2,'#c8f6ff',true)
      }
    }
    if(ids.includes(5)){
      const x=139+9*cos(v*.66),y=-39+9*sin(v*.88)-13*turn
      curve(c,39,-66,124,-152,x,y,'#e97838',5.2)
      curve(c,39,-66,124,-152,x,y,'#ffef9c',2.2)
      burst(c,x,y,33+6*cos(v*1.64),'#ff691a')
      pearl(c,x,y,11,'#ff9b15',true)
      for(let side of [-1,1])curve(c,77,side*23,106,side*31,114,side*11,'#ffc255',5)
    }
    if(ids.includes(6)){
      const a=v*.155
      c.save();c.translate(-17,0);c.rotate(a)
      for(let j=0;j<12;j++){
        c.rotate(tau/12)
        frond(c,54+6*sin(v*.86+j),9,3,'#ffb632','#fffba2','#ff8231',false,'sabre')
      }
      burst(c,0,0,57+6*cos(v*1.7),'#ffd33a')
      c.restore()
    }
  }
  window.PelagicMotion={phase,parts,gaze,flesh,mutate}
})()

;
// Driftborn • Living cells. Coordinates are in hundredths of body radius.
(() => {
  'use strict'
  const colors = ['#71ffec','#a4f645','#53c1ff','#ffba38','#ff91b7','#d788ff','#ff5258','#a6f45d','#ff7c35','#3cf4d4','#a95aff','#ffdd71','#ff4459','#6ebfff','#ff914d','#ff49b0','#ff5e27','#5693ff','#fc326b']
  const ink = ['#056980','#196637','#183cb0','#ad361d','#b61b71','#4c0f78','#940938','#227646','#972029','#005578','#580e93','#a75716','#960636','#1638ad','#812029','#84006a','#a70927','#281898','#68004c']
  const flash = ['#ffcd4b','#fff890','#83ffef','#ffed78','#ffdd94','#ff67da','#ffc550','#e8ff6f','#ffda5e','#b5ff8f','#a5ff64','#ffffac','#ffbe48','#86ffff','#fff945','#fff080','#ffd944','#6fffee','#ffd15b']
  const TAU=Math.PI*2, {cos,sin}=Math
  const outline='#032234',white='#fffefa'
  const pathCache=new Map(), cache=new Map()
  let c,k,p,b,h,u,g,q
  function stops(grad,pairs){
    for(let i=0;i<pairs.length;i+=2) grad.addColorStop(pairs[i],pairs[i+1])
    return grad
  }
  const rad=(x,y,r,...st)=>stops(c.createRadialGradient(x,y,0,x,y,r),st)
  const lin=(x,y,X,Y,...st)=>stops(c.createLinearGradient(x,y,X,Y),st)
  function finish(path,fill,edge,w){
    if(fill){c.fillStyle=fill;c.fill(path)}
    if(edge){c.lineWidth=w||1;c.strokeStyle=edge;c.stroke(path)}
  }
  function shape(d,f,s,w=1){
    let a=pathCache.get(d)
    if(!a){a=new Path2D(d);if(pathCache.size<850)pathCache.set(d,a)}
    finish(a,f,s,w)
  }
  function oval(x,y,r,v=r,f=white,ang=0,s,w){
    if(r<=0||v<=0)return
    c.beginPath(); c.ellipse(x,y,r,v,ang,0,TAU)
    if(f){c.fillStyle=f;c.fill()}
    if(s){c.strokeStyle=s;c.lineWidth=w||1;c.stroke()}
  }
  function dot(x,y,r,f=white){oval(x,y,r,r,f)}
  function glow(x,y,r,t,alpha='ab'){
    dot(x,y,r,rad(x,y,r,0,t+alpha,.32,t+'62',.63,t+'20',1,t+'00'))
  }
  function orb(x,y,r,t=p,m=b){
    dot(x,y,r,rad(x-r*.18,y-r*.3,r*1.4,0,t+'a8',.36,m+'ba',.68,t+'ba',.82,white+'b8',1,m+'45'))
    oval(x,y,r,r,null,0,t+'e6',Math.max(.8,r*.056))
    oval(x-r*.36,y-r*.54,r*.31,r*.15,'#ffffffdf',-.57)
    dot(x+r*.56,y+r*.47,r*.115,'#ffffffbc')
  }
  function star(x,y,r,f){
    c.save(); c.translate(x,y); c.scale(r,r)
    shape('M0 -1 Q.06 -.08 .82 0 Q.06 .08 0 1 Q-.06 .08 -.82 0 Q-.06 -.08 0 -1',f); c.restore()
  }
  function repeat(n,fn){for(let i=0;i<n;i++){c.save();c.rotate(i*TAU/n);fn(i);c.restore()}}
  function mirror(fn){fn();c.save();c.scale(1,-1);fn();c.restore()}
  function glint(x,y,r){
    glow(x,y,r*3,h,'ae');dot(x,y,r*.6,h);dot(x,y,r*.34,white)
  }
  function petal(x,y,a,len,width,t=p,accent=h){
    c.save();c.translate(x,y);c.rotate(a);c.scale(len/100,width/40)
    shape('M0 0Q51 -40 100 0 Q42 42 0 0',lin(0,-21,0,21,0,white+'cd',.14,t+'a6',.52,b+'e9',.79,t+'bc',1,white+'8f'),t+'e0',1.65)
    shape('M0 0 Q65 -5 100 0',null,accent+'f0',1.55)
    for(let j=0;j<5;j++) {
      const a=19+j*10
      shape('M'+a+' -1 q13 -5 18 -15 M'+a+' -1 q14 6 18 15',null,t+'b0',1.4)
    }
    dot(85,0,3,white);c.restore()
  }
  function spike(x,y,angle,len,w,color=h,side=p){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(len/100,w/25)
    shape('M0 -12 Q28 -11 100 0 Q30 -1 0 12Z',lin(0,0,95,0,0,b,.45,side,1,color),side+'bc',1.25)
    shape('M0 -12 Q52 -6 100 0 Q35 -3 1 1',lin(0,0,86,0,0,side+'80',1,white))
    c.restore()
  }
  function spineFan(n,a,span,start,end,w=11){
    for(let i=0;i<n;i++){
      const t=i/(n-1), theta=a+span*t, l=end*(.67+.33*sin(t*Math.PI))
      spike(cos(theta)*start,sin(theta)*start,theta+.26,l,w)
    }
  }
  function cell(d,gloss,r=100){
    shape(d,lin(0,-r,0,r,0,white+'d7',.07,p+'fd',.22,b+'ef',.47,outline+'df',.76,b+'ef',1,p+'ee'),b+'cd',7)
    shape(d,rad(-26,-34,r*1.48,0,white+'55',.22,p+'12',.56,p+'04',.73,p+'79',1,p+'bd'),p,3.7)
    shape(d,null,white+'9a',1.36)
    if(gloss)shape(gloss,lin(-85,0,85,0,0,p+'25',.51,white+'de',1,white+'16'))
  }
  function cytoplasm(rx=73,ry=66,count=32){
    for(let i=1;i<=count;i++){
      let a=i*2.4,v=.48+.48*Math.sqrt(i/count),x=cos(a)*v*rx,y=sin(a)*v*ry
      if(i%6===1)orb(x,y,4+2*sin(i*4))
      else dot(x,y,.65+1.22*(1+sin(i*1.55)),i%4?p+'b0':h+'dc')
    }
  }
  function eye(x,y,r,f=flash[k],angry=false){
    c.save();c.translate(x,y);c.scale(r/20,r/20)
    glow(0,0,32,f,'b4')
    dot(0,0,21,outline)
    dot(0,0,18,lin(0,-15,0,16,0,'#fcfff0',.47,f,.74,f,1,b))
    dot(3,0,14,'#060d22')
    dot(1,8,4,f+'9c')
    dot(-3,-6,5,white);dot(10,3,2.3,white)
    if(angry)shape('M-24 -14 Q-10 -31 19 -2 Q17 -1 -24 -14',b,p,2.5)
    c.restore()
  }
  function ring(x,y,r,rays=12){
    glow(x,y,r*1.7,h)
    c.save();c.translate(x,y);c.scale(r/40,r/40)
    repeat(rays,i=>{shape('M10 0 L37 -4 L30 3Z',i%2?h+'be':p+'cb');dot(36,0,1.8,white)})
    orb(0,0,24,h,b); glow(0,0,18,h);star(0,0,16,white)
    c.restore()
  }
  function ribs(n,x=4,y=-59,spacing=10){
    for(let i=0;i<n;i++){
      c.save();c.translate(x-i*spacing,y+Math.pow(i,2)*.6)
      shape('M-8 -1 Q-27 32 -9 48 Q-22 29 -3 5Z',i%2?p+'c9':h+'a5')
      dot(-4,6,3,white+'a4'); c.restore()
    }
  }
  function fangJaw(size=1){
    c.save(); c.scale(size,size)
    shape('M38 0 Q78 -48 111 -23 L125 0L111 23Q78 48 38 0','#160625')
    mirror(()=>{
      shape('M41 0 Q62 -29 86 -26 Q111 -26 123 -9 Q97 -24 74 -12 Z',b,p,2)
      shape('M57 -6 Q67 0 64 -9 L72 -3 L77 -15 Q86 0 87 -18 Q97 5 98 -18 Q111 11 114 -14 L96 -19 Q80 -19 57 -6',lin(78,-23,83,4,0,h,1,white))
    })
    c.restore()
  }
  const roundD='M-96 -6 C-99 -54 -45 -91 -1 -91 C54 -93 94 -52 94 -2 C96 54 53 92 2 92 C-53 92 -97 55 -96 -6 Z'
  const glintD='M-73 -39 Q-29 -106 39 -73 Q-18 -83 -55 -40 Q-75 -24 -73 -39'
  const egg='M-103 0 C-101 -33 -57 -78 15 -77 C106 -75 119 -12 100 34 C74 90 -8 86 -56 57 Q-93 33 -103 0Z'
  const eggShine='M-77 -30 Q-44 -76 26 -70 Q-15 -66 -47 -35 Q-67 -16 -77 -30'

  function pearl(){
    mirror(()=>{
      if(u>1||g.fin) {
        petal(-20,-32,-2.46,110+4*(g.fin||0),49)
        petal(-31,-36,-2.8,102,39)
      }
      if(u>=4||g.barb) spineFan(g.barb?7:4,-2.96,1.32,71,41+6*(g.barb||0),13)

      if(u>=9||g.phase){
        petal(-7,-45,-1.94,90,35,h)
        petal(-32,-50,-2.19,97,30)
      }
    })
    const casing='M-122 0 Q-118 -20 -78 -54 C-42 -89 3 -98 44 -83 C115 -58 122 38 68 70 C26 100 -33 94 -74 56 Q-116 21 -122 0Z'
    shape(casing,rad(-20,18,143,0,'#104267ef',.49,'#0c8b92eb',.68,'#79f6ecf3',.74,'#c4fffbf4',.94,p+'94',1,white+'bc'),white,4.2)
    shape(casing,null,p,2.1)
    shape('M-96 -8C-58 -36 -35 -84 26 -75C65 -71 90 -40 95 -3C82 -52 24 -72 -13 -47Q-53 -24 -96 -8',lin(31,-85,30,-5,0,white,.7,'#dffff776',1,p+'01'))
    shape('M-82 26C-24 91 31 80 85 40 Q24 114 -82 26',white+'c4')
    shape('M-115 0 Q-80 -20 -29 -52 Q52 -94 89 -16 Q56 -57 -6 -39 Z',white+'36')
    cytoplasm(83,72,54)
    if(u>=3||g.shell)mirror(()=>{
      for(let i=0;i<4;i++){
        c.save();c.translate(-85+i*18,-8-i*15+i*i*1.2)
        shape('M-17 -7Q-31 -23 12 -29Q8 -10 -17 -7',lin(-18,-34,9,0,0,white,.4,p,.65,b,1,p),white+'d6',1.6)
        c.restore()
      }
    })
    mirror(()=>{
      if(g.heal)orb(-65,-17,9,'#bfff8f','#00a779')
      if(g.venom)orb(7,-58,9,'#cb8bff','#6a2ab9')
      if(g.jaw||u>=5)spike(76,-42,.28,44+6*(g.jaw||0),21,white)
      if(u>5||g.pulse) {
        shape('M-38 -77 Q2 -99 52 -79 L46 -72 Q0 -87 -33 -69 Z',h,white+'bf',1.1)
        for(let j=0;j<5;j++)glint(-34+j*17,-77-(j%3)*2,4)
      }

      oval(42,-55,8,3,'#ffab8bdc',-.15)
    })
    if(u>=10)mirror(()=>{spike(53,-65,-.34,61,18,white);orb(57,-61,8,h,b)})

    glow(-17,0,86,'#ffab2c','b9')
    dot(-17,0,44,rad(-22,-14,59,0,'#fffcc1',.41,'#ffd859',.69,'#ef6810',.87,'#ffdf5b',1,'#fffda0'))
    oval(-17,0,45,45,null,0,white,2.6)
    oval(-16,1,50,50,null,0,h+'c0',1.8)
    c.save();c.translate(-17,0);repeat(12,()=>{shape('M16 0 L38 -3L31 0L38 3Z','#fffbaf');dot(39,0,1.8,white)}); c.restore()
    star(-17,0,33,white);oval(-34,-26,10,4.2,white,-.6)
  }

  function body(){
    c.lineCap='round'; c.lineJoin='round'
    glow(0,0,k?160:178,p,k?'47':'6e')
    switch(k){
    case 0:pearl(); break
    case 1:
      repeat(6,()=>petal(30,0,-.24,69,38,p))
      cell('M-76 0 C-74 -60 -25 -85 22 -74 Q72 -62 79 3 Q70 76 5 73 Q-66 71 -76 0',glintD)
      repeat(5,()=>petal(16,0,.27,53,32,h))
      cytoplasm(66,61,20);orb(0,0,28,h,'#629911'); glint(0,0,14);break
    case 2:
      mirror(()=>{petal(-7,-37,-2.52,100,39);petal(-10,-36,-2.98,89,51)})
      cell('M-64 -77Q-46 -93 15 -87 C121 -74 120 69 17 85 Q-43 93 -64 77 Q-94 64 -63 37 Q-89 0 -63 -37 Q-90 -60 -64 -77Z','M-56 -74Q55 -104 82 -19 Q32 -84 -56 -74')
      mirror(()=>{ribs(4,0,-72,10);shape('M-70 -45Q49 -53 85 0Q27 -44 -70 -45',p);orb(2,-26,13)})
      ring(-14,0,32);eye(54,0,16);break
    case 3:
      mirror(()=>{
        for(let i=0;i<6;i++)petal(18-i*13,-31,-1.7-i*.13,56-i,16)
        shape('M40 -26Q120 -109 146 -41',null,h,3)
      })
      for(let i=4;i>0;i--)orb(-25-i*17,0,60-i*7)
      cell('M-53 0Q-58 -72 14 -75 Q66 -73 112 0 Q67 77 14 74 Q-61 69 -53 0','M-34 -37 Q-8 -103 75 -36 Q12 -75 -34 -37')
      mirror(()=>{ribs(3,16,-55);eye(64,-26,16);spike(80,-12,.12,39,16)})
      orb(4,0,28,h,b);glint(4,0,13);break
    case 4:
      repeat(8,()=>petal(20,0,.22,94,67))
      repeat(6,()=>{orb(44,0,22);glint(51,3,9)})
      ring(0,0,40,8);break
    case 5:
      repeat(15,i=>{spike(60,0,.1,i%2===0?73:53,24,'#ffdbcf');orb(74,0,12)})
      dot(0,0,79,rad(-18,-12,104,0,outline,.61,b,1,p))
      repeat(10,()=>{petal(23,0,.12,47,24);glint(59,1,8)})
      ring(0,0,48);eye(0,0,26,'#fc55b6',false);break
    case 6:
      mirror(()=>{
        spike(-8,-33,-2.43,111,49)
        petal(-20,-21,-2.9,113,42,h)
      })
      cell('M-110 0 Q-23 -121 111 -64 L88 -16 L65 0 L88 16 L111 64Q-23 121 -110 0','M-59 -33Q-5 -73 65 -64Q-13 -59 -59 -33')
      mirror(()=>{ribs(5,22,-59);eye(52,-36,21,h,true);spike(74,-52,.34,57,20)})
      glow(-23,0,46,p);spike(-60,0,0,87,14,h);break
    case 7:
      mirror(()=>{
        for(let j=0;j<6;j++)petal(49-j*21,-20,-1.35-j*.27,59+39*sin(j*.62),39,h)
        orb(-47,-37,17)
      })
      cell('M-94 -3Q-28 -20 -7 -71 C55 -97 83 -51 81 -16 L124 -9L124 9L86 13C63 40 50 88 -28 55Q-80 33 -94 -3','M-7 -59Q64 -97 77 -21Q38 -74 -7 -59')
      mirror(()=>{ribs(4,-12,-42);eye(47,-27,17)})
      orb(-17,7,26,h,b);glint(-15,0,8);break
    case 8:
      mirror(()=>{for(let i=0;i<8;i++)spike(13-i*15,-29,-1.91-i*.08,61,21)})
      for(let i=5;i>0;i--){
        const x=15-i*19
        oval(x,0,31,58-i*3,lin(x,-55,x,55,0,h,.25,b,.67,outline,.9,p,1,h),0,p,3)
        glint(x,0,9)
      }
      oval(51,0,54,78,rad(42,-17,100,0,h,.36,p,.61,b,1,p),0,h,4)
      mirror(()=>{eye(69,-36,21,h,true);spike(69,-60,.48,70,28)})
      break
    case 9:
      cell('M-122 0Q-51 -21 -26 -109 Q31 -113 78 -56Q126 0 78 56 Q31 113 -26 109Q-51 21 -122 0','M-19 -91 Q71 -100 89 -25 Q52 -78 -19 -91')
      mirror(()=>{for(let i=0;i<4;i++) {
        c.save();c.translate(-61+i*21,0)
        shape('M-9 0 Q11 -16 18 -67 Q23 -30 3 0',p+'ca');glint(11,-36,5);c.restore()
      }
      eye(66,-44,15);petal(69,-14,-.32,58,19)})
      ring(-7,0,25);break
    case 10:
      repeat(8,()=>orb(76,0,23,p,b));cell(roundD,glintD);cytoplasm()
      for(let i=0;i<7;i++)orb(-6+53*cos(i*.9),46*sin(i*.9),11+(i%3)*6,h,'#488e27')
      eye(3,0,29,h);break
    case 11:
      mirror(()=>{petal(32,-42,-.92,78,38);petal(-29,-47,-2.27,70,48)})
      orb(80,0,34);mirror(()=>eye(93,-15,11))
      repeat(8,i=>{
        const s=i%2?p:h
        shape('M0 0 L87 -36 L87 36Z',lin(21,0,98,12,0,b,.37,s,.57,b,.89,s,1,white),h,3)
        shape('M43 0 L81 -25 L81 24Z',lin(59,-24,82,23,0,white,.34,s,.66,b,1,s),h,1.1)
      })
      ring(0,0,49);break
    case 12:
      mirror(()=>{
        petal(2,-42,-2.22,110,61)
        spike(-36,-18,-2.6,119,34)
      })
      cell('M-136 0Q-96 -65 -3 -82Q77 -82 95 -17 L64 0 L95 17Q77 82 -3 82Q-96 65 -136 0','M-107 -19 Q-21 -113 58 -50 Q-21 -83 -107 -19')
      mirror(()=>{ribs(6,7,-64,12);eye(51,-41,25,h,true);spike(56,-70,.55,90,26)})
      ring(-33,0,31);break
    case 13:
      repeat(13,()=>{spike(72,0,.49,59,31);glint(109,17,3)})
      orb(70,0,46);mirror(()=>eye(86,-21,18))
      c.save();c.translate(-15,0)
      cell(roundD,glintD)
      for(let j=28;j>0;j--){
        c.save();c.rotate(-j*.36);c.scale(.024*j+.3,.024*j+.3)
        shape('M10 -3Q45 -38 89 -8 Q88 15 72 28 Q74 -2 10 -3',lin(10,1,90,0,0,outline,.52,b,.91,p,1,white),h,1.3)
        dot(76,-1,3,h);c.restore()
      }
      ring(-10,0,24);c.restore();break
    case 14:
      mirror(()=>{spineFan(11,-2.83,1.94,53,78,18);petal(3,-36,-2.38,122,35)})
      cell(egg,eggShine)
      mirror(()=>{ribs(7,19,-68,12);eye(62,-39,21,h,true)})
      for(let j=0;j<6;j++)glint(-71+j*17,0,8)
      break
    case 15:
      repeat(7,()=>petal(24,0,.32,83,61))
      cell('M-64 -79Q31 -148 90 -28Q97 0 90 28Q31 148 -64 79Q-112 34 -64 0Q-112 -34 -64 -79','M-44 -78Q33 -116 73 -34 Q21 -94 -44 -78')
      mirror(()=>{
        for(let j=0;j<3;j++){
          c.save();c.translate(11,-17-j*28)
          shape('M-77 5Q-8 -34 52 12 Q-7 -18 -77 5',p);glint(-58,0,6)
          c.restore()
        }
        orb(35,-39,22);eye(37,-39,13,h)
      })
      ring(-15,0,39);break
    case 16:
      mirror(()=>{spineFan(8,-3,.99,72,66,25);petal(-35,-36,-2.3,108,38)})
      cell('M-122 0Q-60 -115 61 -87Q92 -67 109 -43L83 -28L57 0L83 28L109 43Q92 67 61 87Q-60 115 -122 0',glintD)
      mirror(()=>{ribs(4,-13,-63);eye(46,-49,26,h,true);spike(65,-76,.4,76,27)})
      ring(-40,0,29)
      break
    case 17:
      mirror(()=>{
        spineFan(8,-3.1,1.1,60,91,21)
        petal(38,-44,-2.54,155,44)
        spike(10,-70,-2.63,134,30)
      })
      cell(egg,eggShine)
      mirror(()=>{
        ribs(6,7,-68,11);spike(44,-49,-.48,83,15)
        eye(57,-36,18,h,true)
        shape('M95 -16Q158 -47 127 -89 Q104 -117 87 -91',null,h,2.8)
        glint(87,-91,7)
      })
      ring(-31,0,36);break
    case 18:
      repeat(9,()=>{spike(65,0,-.1,90,46);spike(69,0,.25,69,26,'#b97bff');orb(97,2,13);glint(123,0,6)})
      cell(roundD,glintD)
      repeat(8,()=>{
        petal(49,0,.18,61,37,'#d669ff')
        eye(69,0,12,h)
      })
      dot(0,0,60,'#180521')
      repeat(16,()=>spike(60,0,3.36,27,21,white))
      glow(0,0,51,p);ring(0,0,31);break
    }
  }

  // Each filament follows the delayed travelling wave of its own distal joint.
  const xx = new Float64Array(20), yy = new Float64Array(20)
  function stream(y,length,drift,amplitude,width,phase,style='silk',color=p){
    const n=q?18:8, scale=length/n
    const wave=.82+.18*cos(.67*phase), drag=1-.12*Math.min(1,stroke)
    let previous=0
    amplitude*=.79+.48*stroke
    for(let i=0;i<=n;i++){
      const w=i/n,l=sin(phase-w*5.2-.47*w*w)*wave+.14*sin(2*phase-7.3*w),heading=bend+(lag-bend)*w
      xx[i]=-44-scale*i+length*heading*heading*.16*w*w+amplitude*.16*w*cos(phase-w*4)
      yy[i]=y+length*.62*heading*w*w+(drift*drag+amplitude*l)*w+sin(w*3.6-phase*.65)*amplitude*w*.22
      if(i){
        // Limit extension on a hard turn, then pass the change down the tail.
        const dy=yy[i]-yy[i-1]
        previous+=(Math.min(.46,dy*dy/(scale*scale)*.23)-previous)*.4
        xx[i]=xx[i]*.51+(xx[i-1]-scale*(1-previous))*.49
      }
    }
    const thick=style==='spine'
    const beads=style==='beads'
    if(thick||beads){
      c.beginPath(); c.moveTo(xx[0],yy[0])
      for(let j=1;j<=n;j++)c.lineTo(xx[j],yy[j])
      c.lineWidth=width*.26;c.strokeStyle=color;c.stroke();c.lineWidth=width*.09;c.strokeStyle=h;c.stroke()
      for(let i=n;i>=1;i-=q?2:1){
        const r=width*(1-i/(n+2))*(thick?1.07:.95),x=xx[i],Y=yy[i]
        oval(x,Y,r*.8,r,b,0,color,2);oval(x-r*.11,Y-r*.45,r*.47,r*.26,color+'bc')
        if(thick&&q){
          const dx=yy[i]-yy[i-1]
          for(const side of [-1,1]){
            c.beginPath();c.moveTo(x+9,Y+side*r*.31)
            c.quadraticCurveTo(x-8+dx*side*.57,Y+side*r*1.16,x-16+dx*side,Y+side*r*1.29)
            c.strokeStyle=h;c.lineWidth=2.5;c.stroke()
          }
        }
        dot(x+3,Y,r*.16,h)
      }
      return
    }
    if(width>4){
      c.beginPath()
      for(let i=0;i<=n;i++){
        const w=i/n
        c.lineTo(xx[i],yy[i]-width*(.6+.43*cos(7*w+phase*.5))*Math.sqrt(1-w))
      }
      for(let i=n;i>=0;i--){
        const w=i/n
        c.lineTo(xx[i],yy[i]+width*(.6+.43*cos(7*w+phase*.5))*Math.sqrt(1-w))
      }
      c.closePath(); c.fillStyle=lin(-50,0,xx[n],0,0,b+'d6',.62,color+'72',1,color+'09');c.fill()
      c.strokeStyle=color+'b0';c.lineWidth=1.7;c.stroke()
    }
    c.beginPath()
    for(let i=0;i<n;i++)c.quadraticCurveTo(xx[i],yy[i],(xx[i]+xx[i+1])*.5,(yy[i]+yy[i+1])*.5)
    c.lineTo(xx[n],yy[n])
    c.strokeStyle=color+'d0';c.lineWidth=Math.max(1.4,width*.18);c.stroke()
    if(q||!k){
      for(let j=0;j<(style==='lights'?5:2);j++){
        const pos=n*((j*.19+phase*.08+100)%1)
        const i=Math.floor(pos),mix=pos-i
        dot(xx[i]*(1-mix)+xx[i+1]*mix,yy[i]*(1-mix)+yy[i+1]*mix,style==='lights'?3:1.8,white+'cd')
      }
      if(style==='lights'||k===0)glint(xx[n],yy[n],width>8?5:3)
    }
  }
  function wings(a){
    mirror(()=>{
      c.save();c.rotate(-(.08+.07*stroke)*sin(a)+.09*bend);c.scale(1,.91+(.16+.13*stroke)*cos(a))
      if(k===9){
        shape('M-83 -18 Q-96 -85 -126 -153 Q-72 -151 -30 -127 Q60 -115 95 -7 L-41 -12Z',lin(-52,-150,-67,-34,0,h+'c7',.23,p+'fb',.65,b+'dd',1,p+'46'),p,3.1)
        for(let i=0;i<8;i++){
          c.beginPath();c.moveTo(-87+i*13,-23);c.quadraticCurveTo(-47+i*12,-101,-126+i*20,-148+i*10)
          c.lineWidth=2.4;c.strokeStyle=i%2===0?p:h;c.stroke()
        }
      }else{
        const frills=k===0?3+(g.fin||0):6
        for(let i=0;i<frills;i++)petal(-6,-42,-1.24-i*.34+.12*sin(a-i*.37),102+21*sin(a*.3+i*1.4),37,i%2?p:h)
      }
      c.restore()
    })
  }
  function tails(a){
    const silk=(n,L,W,A,d=64,colors=[p,h],style='silk')=>{
      for(let i=0;i<n;i++){
        const w= n<2?0:2*i/(n-1)-1
        stream(w*38,L*(1-.19*Math.abs(w)+.065*cos(6+i*3)),w*d,A,W*(1-.38*Math.abs(w)),a-i*.8,style,colors[i%colors.length])
      }
    }
    switch(k){
      case 0:
        if(u>=6||g.fin>=2)wings(a)
        silk(q||u>0?5:3,223+u*3,27,33,64+u*1.8,[p,'#c2fff5',p])
        stream(0,203,-4,31,7,a-1.6,'lights',h)
        break
      case 1:silk(2,116,2,29,18);break
      case 2:silk(q?10:5,117,5,21,44,[p,h]);break
      case 3:silk(2,106,12,32,-7);break
      case 4:silk(q?6:3,147,5,34,41);break
      case 6:silk(2,157,12,31,30);break
      case 7:
        stream(8,139,64,50,32,a,'beads');break
      case 8:stream(0,192,0,38,49,a,'spine');break
      case 9:wings(a);silk(1,227,6,32,4,[h],'lights');break
      case 10:silk(4,160,5,34,54,[p,h],'lights');break
      case 11:stream(0,83,0,18,21,a);break
      case 12:silk(q?8:4,203,12,42,60,[p,h,p]);break
      case 13:silk(3,113,4,24,29,[p]);break
      case 14:stream(0,242,0,42,58,a,'spine');silk(2,261,5,42,12);break
      case 15:silk(q?9:5,264,14,41,78,[p,'#ffbaf9',p],'lights');break
      case 16:silk(3,157,29,31,40);break
      case 17:wings(a);stream(0,219,0,50,55,a,'spine');silk(3,268,6,38,37,[h],'lights');break
      case 18:
        for(let i=0;i<8;i++){
          c.save();c.rotate(TAU*i/8+.12*sin(a*.57));stream(0,128+(i%2)*44,14,26,17,a*.68+i*.82,'lights',i%2?p:'#cc73ff');c.restore()
        }
        break
    }
  }

  // Cache the painted shell separately from fins and the moving digestive glow.
  const keys=['fin','jaw','shell','lure','venom','pulse','heal','barb','phase']
  function shell(large){
    const id=(k?String(k):'0/'+u+'/'+keys.map(n=>g[n]||0).join('/'))+(large?'H':'')
    if(cache.has(id))return cache.get(id)
    const size=large?704:320, canvas=document.createElement('canvas')
    canvas.width=canvas.height=size
    const dst=c
    try {
      c=canvas.getContext('2d');c.translate(size*.5,size*.5);c.scale(size/352,size/352)
      body()
    }finally{c=dst}
    if(cache.size>=34)cache.delete(cache.keys().next().value)
    cache.set(id,canvas)
    return canvas
  }
  let bend=0,stroke=0,lag=0
  const gait=new Map()
  // Integrate the change of tail frequency so accelerating doesn't snap the tail.
  function swimClock(key,seed,t,base,speed){
    const id=key*100000+seed
    let clock=gait.get(id)
    if(!clock){
      if(gait.size>320)gait.delete(gait.keys().next().value)
      clock={last:t,offset:0};gait.set(id,clock)
    }
    const dt=t-clock.last
    if(dt>0&&dt<.4) clock.offset+=dt*speed*3.6
    clock.last=t
    return base+clock.offset
  }
  const eyes=[null,null,[54,0,16],[64,26,16],null,[0,0,26],[52,36,21],[47,27,17],[69,36,21],[66,44,15],[3,0,29],[93,15,11],[51,41,25],[86,21,18],[62,39,21],[37,39,13],[46,49,26],[57,36,18]]
  function antenna(x,y,reach,lift,dir,beat){
    const ex=x+reach+11*sin(beat*.7)+dir*bend*15
    const ey=y+dir*(lift+8*sin(beat*.85)) - bend*20
    c.beginPath();c.moveTo(x,y)
    c.bezierCurveTo(x+reach*.1,y+dir*lift*2.2,x+reach*.79,ey+dir*64,ex,ey)
    c.lineWidth=k?4:3;c.strokeStyle=p;c.stroke()
    glow(ex,ey,k?38:27,h);orb(ex,ey,k?12:8,h,b);glint(ex,ey,k?12:8)
  }
  function animateFace(beat,a,bite,options){
    const lid=Math.min(1,Math.max(0,(Math.cos(beat*.65+2.1)-.988)/.012))
    if(k===0){
      for(const side of [-1,1]){
        if((g.lure||u>=7)&&!(side===-1&&options.adaptation?.includes(5)))antenna(44,side*47,73,44,side,beat)
        c.save();c.translate(52+1.2*cos(beat*.4),side*32+bend*4)
        c.scale(1-.95*lid,1)
        const r=18+Math.min(u,4)*.7
        eye(0,0,r,'#85faff')
        window.PelagicMotion.gaze(c,0,0,r,options,a,'#84f5ff')
        c.restore()
      }
      if(bite<.12)shape('M79 -10 Q92 0 79 10',null,'#084563',4)
    }else if(eyes[k]&&q){
      const [cx,cy,cr]=eyes[k]
      for(const side of [-1,1]){
        window.PelagicMotion.gaze(c,cx,side*cy,cr,options,a,h,k===10||k===16)
        if(!cy)break
      }
    }
    if(lid>0&&eyes[k]){
      const [x,y,r]=eyes[k]
      for(const dir of [-1,1]){
        c.save();c.translate(x,dir*y);c.beginPath();c.arc(0,0,r*1.06,0,TAU);c.clip()
        c.fillStyle=b;c.fillRect(-r*1.1,-r*1.1,r*1.08*lid,r*2.2);c.fillRect(r*1.1,-r*1.1,-r*1.08*lid,r*2.2)
        c.restore();if(!y)break
      }
    }
    if(k===16)antenna(4,-74,118,37,-1,beat)
    if(k===6||k===8||k===12||k===14||k===16||k===17){
       const extra=k===16?1.12:k===17?.94:k===8?.96:1
       c.save();c.translate(42,0)
       c.scale(1+bite*.16,.66+.16*sin(beat)+.14*stroke+.65*bite+.28*(options.charge||0)+.46*(options.lunge||0))
       c.translate(-42,0);fangJaw(extra);c.restore()
    }
    if(k===3||k===11||k===7||k===13){
      for(const side of [-1,1]){
        c.save();c.scale(1,side)
        for(let j=0;j<4;j++){
          const x=-16-j*14,ax=-1.45-j*.15+(.31+.24*stroke)*sin(a-j*.63)+side*bend*.23
          c.beginPath();c.moveTo(x,-31)
          c.quadraticCurveTo(x+32*cos(ax),-73,x+57*cos(ax-.33),-43+52*sin(ax))
          c.lineWidth=3;c.strokeStyle=p;c.stroke()
        }
        c.restore()
      }
    }
  }
  function draw(ctx,kind,radius,t,options={}){

    if(!(radius>0))return
    k=kind|0;c=ctx;u=options.stage||0;g=options.genes||{};q=options.detail!==false&&radius>=12
    p=colors[k];b=ink[k];h=flash[k]
    const seed=(options.seed||0)*.573, speed=options.speed||0
    bend=options.turn||0;lag=options.lag??bend;stroke=speed
    const beat=t*(k===18?1.24:1.92+.17*(k%5))+seed*3.1
    const a=window.PelagicMotion.phase(k,options.phase??swimClock(k,seed,t,beat*(1.32+(k%3)*.29),speed))
    const bite=options.bite||0,hurt=options.hurt||0
    const scale=radius*.01
    c.save()
    c.scale(scale,scale)
    c.lineCap='round'; c.lineJoin='round'
    if(k===5)c.rotate(beat*.145)
    else if(k===18)c.rotate(.147*sin(beat))
    c.rotate((.025+speed*.032)*sin(a))
    const swell=(k===2||k===4||k===10||k===12||k===15 ? .097*sin(a-.45) : .029*sin(beat))
    c.scale(1+swell+bite*.13+speed*.036,1-swell*.78-bite*.06-speed*.025)
    const live=window.PelagicMotion
    if(!k)live.mutate(c,options.adaptation,a,lag,speed,false)
    else live.parts(c,k,radius,beat,a,options,p,h,b)
    tails(a)
    c.drawImage(shell(radius>92),-176,-176,352,352)
    live.flesh(c,k,radius,beat,a,options,p,h,b)
    if(!k)live.mutate(c,options.adaptation,a,lag,speed,true)
    animateFace(beat,a,bite,options)
    if(k===0) {
      const l=.5+.5*cos(beat*2)
      glow(-17,0,47+17*l,'#ffdb70','72')
      c.save();c.translate(-17,0);c.rotate(.16*beat)
      star(0,0,28+l*12,'#ffffeb'); star(43*cos(beat),43*sin(beat),9+l*7,white);c.restore()
      if(bite>.12) {
        const gap=Math.sin(Math.PI*.71*Math.min(1,bite))
        oval(83,0,4+gap*12,6+gap*18,'#012b42',0,'#a6ffed',2.35)
        oval(80,0,3+gap*6,4+gap*12,'#ffab66')
        if(g.jaw)mirror(()=>{spike(89,13*gap,.22,21+5*g.jaw,12,white)})
      }
    }else if(k===18){
      c.save();c.rotate(-.28*beat);glow(0,0,52+12*sin(beat*2),p);star(0,0,20+7*cos(a),white);c.restore()
    }else if(q){
      const x=50*cos(beat*.55),y=-51+7*sin(beat)
      star(x,y,5+5*sin(beat*2.1),white+'ec')
    }
    if(k===9&&bite>.11) {
      oval(83,0,9+8*bite,4+15*bite,outline,0,p,2.3)
      oval(80,0,2+9*bite,3+6*bite,h)
    }
    if(k===18&&q){
      const close=(options.charge||0)+(options.lunge||0)*.4
      c.save();c.rotate(a*.18)
      repeat(10,i=>{spike(55,0,3.2+.17*sin(a+i*.67),15+11*close+6*bite,13,white)})
      c.restore()
    }
    if(hurt>.001||bite>.16){
      c.globalAlpha*=Math.min(1,hurt+bite*.35)
      glow(0,0,139,hurt>.001?'#fff2db':h,'d3')
    }
    c.restore()
  }
  window.Fauna=Object.freeze({colors,draw})
})()

