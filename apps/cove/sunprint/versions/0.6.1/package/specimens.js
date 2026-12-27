import {newNames} from "./additions.js"
// The three contact negatives are cut from the original press artwork.
// Other specimens use botanical drawings or keyed, transparent flower studies.
export const specimens = {
  fern: "Wood fern", lace: "Queen Anne’s lace", umbels: "Cow parsley",
  gingko: "Ginkgo", poppy: "Poppy", eucalyptus: "Silver dollar",
  lavender: "Lavender", cosmos: "Cosmos", wheat: "Wild oat",
  maple: "Japanese maple", clover: "Clover", sage: "Wood sage",
  willow: "Weeping willow", dandelion: "Dandelion", maidenhair: "Maidenhair",
  pine: "Scots pine", lotus: "Lotus", berry: "Winterberry",
  bamboo: "Bamboo", bluebell: "Bluebell", seafan: "Sea fan",
  goldcup: "California poppy", spires: "Delphinium", mist: "Baby’s breath", buttercup: "Buttercup",
  pink: "Pink cosmos", fiddle: "Fiddlehead", cornflower: "Cornflower", hips: "Rose hips", horsetail:"Horsetail",...newNames
}

export function surface(width, height, read = false) {
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(width)
  canvas.height = Math.round(height)
  return canvas.getContext("2d", { willReadFrequently: read })
}

export async function decode(src) {
  const img = new Image()
  img.crossOrigin = "anonymous"
  img.src = src
  await img.decode()
  return img
}

const wildflowers=[...Object.keys(newNames),"goldcup","spires","mist","buttercup","pink","fiddle","cornflower","hips"]

export async function herbarium() {
  const plants = {}
  await Promise.all(Object.keys(specimens).map(async key => {
    const ref = ["fern", "lace", "umbels"].includes(key)
    if(wildflowers.includes(key)) {plants[key]=await decode("assets/"+key+".webp"); return}
    const mask = ref ? await decode("assets/" + key + ".png") : drawPlant(key)
    const c = surface(mask.width, mask.height, true)
    c.drawImage(mask, 0, 0)
    if (ref) {
      const ink = c.getImageData(0, 0, mask.width, mask.height)
      const a = ink.data
      for (let i = 0; i < a.length; i += 4) {
        const x = (i / 4) % mask.width, y = Math.floor(i / 4 / mask.width)
        const t = 12 * Math.sin(x / 15 + y / 35) + 9 * Math.cos(x / 7 - y / 3) + 5 * Math.cos(i * 0.7)
        const flower = key !== "fern" && y < mask.height * 0.55
        a[i] = (flower ? 179 : 101) + t
        a[i+1] = (flower ? 152 : 105) + t
        a[i+2] = (flower ? 83 : 21) + t
      }
      c.putImageData(ink, 0, 0)
      if (key === "fern") {
        c.globalCompositeOperation = "source-atop"
        for (const [x, y, u, v] of [
          [675,190,647,35],[693,216,714,86],[729,265,764,116],[759,322,786,213],
          [765,422,802,345],[762,472,802,430],[741,545,788,505],[730,562,758,606],
          [767,382,642,455],[765,326,659,361],[727,262,636,284],[693,220,629,237],
          [767,467,654,497],[743,545,690,548]
        ]) {
          c.strokeStyle = "#cfb04c99"
          c.lineWidth = 1.3
          c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo((x+u)/2,(y+v)/2-13,u,v); c.stroke()
          for (let j=1; j<10; j++) {
            const t=j/11, X=x+(u-x)*t, Y=y+(v-y)*t-26*t*(1-t)
            c.lineWidth=.55
            c.beginPath(); c.moveTo(X,Y)
            c.lineTo(X+(u-x)*.08-(v-y)*.08,Y+(v-y)*.08+(u-x)*.08)
            c.moveTo(X,Y); c.lineTo(X+(u-x)*.08+(v-y)*.1,Y+(v-y)*.08-(u-x)*.1)
            c.stroke()
          }
        }
      }
    }
    plants[key] = c.canvas
  }))
  return plants
}

function drawPlant(name) {
  const c=surface(900,1320)
  c.scale(3,3)
  c.lineCap="round"
  c.lineJoin="round"
  let seed = 148
  const rnd = () => (seed=seed*16807%2147483647)/2147483647
  const tau = Math.PI*2
  const green = () => ["#687022","#91933d","#485b29","#566932","#746d28"][Math.floor(rnd()*5)]
  function stroke(width=1.5, color="#696827") {
    c.lineWidth=width; c.strokeStyle=color; c.stroke()
  }
  function curve(x,y,m,n,u,v,w=2) {
    c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(m,n,u,v); stroke(w)
  }
  function polar(x,y,angle,fn) {
    c.save(); c.translate(x,y); c.rotate(angle); fn(); c.restore()
  }
  function shape(fill) {
    c.closePath(); c.fillStyle=fill; c.fill()
  }
  function leaf(x,y,a,l,b,color=green(),round=false) {
    polar(x,y,a,()=>{
      c.beginPath()
      c.moveTo(0,0)
      c.bezierCurveTo(-b,-l*.15,-b*.84,round?-l*1.07:-l*.53,0,-l)
      c.bezierCurveTo(b*.71,round?-l*1.03:-l*.6,b*.96,-l*.25,0,0)
      shape(color)
      c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(1,-l*.5,0,-l*.95)
      for(let i=1;i<7;i++){
        const dy=-l*i/9
        for(const d of [-1,1]){
          c.moveTo(0,dy); c.quadraticCurveTo(d*b*.36,dy-l*.06,d*b*.5,dy-l*.19)
        }
      }
      stroke(.55,"#f3df9388")
    })
  }
  function fan(x,y,angle,r) {
    polar(x,y,angle,()=>{
      c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(-r*.27,-r*.39,-r*.89,-r*.57)
      for(let i=-46;i<=46;i++){
        const t=i/46,a=t*1.01,h=r*(1.04+.021*Math.sin(t*37)+.015*rnd()-.25*Math.pow(1-Math.abs(t),25))
        c.lineTo(h*Math.sin(a),-h*Math.cos(a))
      }
      c.quadraticCurveTo(r*.34,-r*.42,0,0)
      shape("#909336")
      for(let i=-23;i<=23;i++) {
        const t=i/24,a=t*1.01
        c.beginPath(); c.moveTo(0,0)
        c.quadraticCurveTo(.35*r*t,-.49*r,.985*r*Math.sin(a),-.985*r*Math.cos(a))
        stroke(.55,"#efe2ab99")
      }
    })
  }
  function bloom(x,y,r,poppy) {
    const n=poppy?6:11
    for(let i=0;i<n;i++) {
      polar(x,y,i*tau/n+rnd()*.09,()=>{
        const l=r*(.85+rnd()*.18), w=l*(poppy?.55:.25)
        c.beginPath();c.moveTo(0,0)
        c.bezierCurveTo(-w*.6,-l*.38,-w*1.3,-l*.76,-w*.78,-l)
        for(let j=-7;j<=7;j++) c.lineTo(j*w/9,-l*(.97+rnd()*.09))
        c.bezierCurveTo(w*1.13,-l*.7,w*.76,-l*.32,0,0)
        shape(poppy?"#b25a2ac9":"#d5a050e8")
        for(let j=-3;j<=3;j++){
          c.beginPath();c.moveTo(0,0); c.quadraticCurveTo(j*w/6,-l*.55,j*w/4,-l*.92)
          stroke(.65,"#eed99e88")
        }
      })
    }
    for(let i=0;i<62;i++) {
      const a=rnd()*tau,h=rnd()*r*.26
      c.beginPath(); c.arc(x+h*Math.cos(a),y+h*Math.sin(a),r*.052,0,tau); shape(green())
    }
  }
  if(name==="horsetail"){
    for(const [x,height,lean] of [[100,302,-.19],[154,360,.04],[204,207,.23]]){
      polar(x,422,lean,()=>{
        curve(0,0,0,-height/2,0,-height,3.8)
        for(let y=28;y<height-6;y+=26){
          curve(-5,-y-1,0,-y+2,5,-y-1,3.6)
          for(let d=-4;d<=4;d++)if(d){
            const l=(.75+.3*rnd())*(82-36*y/height)
            curve(0,-y,d*l*.13,-y-l*.32,d*l*.235,-y-l*(1.16-Math.abs(d)*.17),1.45)
          }
        }
        leaf(0,-height+.5,0,39,11,"#7d602d",true)
      })
    }
  } else if(name==="pine") {
    curve(176,430,118,203,134,60,3)
    for (let j=0;j<10;j++){
      const x=130+Math.pow(9-j,2)*.44,y=356-j*31,d=j%2?-1:1
      polar(x,y,d*(.72+rnd()*.49),()=>{
        const L=65+rnd()*47
        curve(0,0,-7,-L*.75,0,-L,1.6)
        for(let i=0;i<24;i++) {
          const s=i%2?1:-1, z=i/24
          curve(-4*Math.sin(z*3),-L*z,s*(8+rnd()*11),-L*z-7,s*(15+rnd()*15),-L*z-27-rnd()*14,1.3)
        }
      })
    }
    for (let i=0;i<24;i++)leaf(134,85,(rnd()-.5)*1.4,37+35*rnd(),1.6)
  } else if(name==="lotus") {
    curve(144,425,207,332,141,227,3.5)
    for(let i=0;i<3;i++)for(let j=-3;j<=3;j++){
      const a=j*(.39-i*.05)+(i%2?.1:0)
      leaf(142,228-i*3,a,136-i*19+rnd()*11,36-i*4,["#b56560c9","#c9897abb","#b059498c"][i])
    }
    curve(163,395,103,299,73,322,2.4)
    polar(73,322,.34,()=>{
      c.scale(1,.39)
      for(let i=0;i<34;i++)leaf(0,0,i*.166,71+8*rnd(),16)
    })
  } else if(name==="berry"){
    curve(138,427,93,224,189,67,2.9)
    for(let j=0;j<9;j++){
      const t=(j+1)/10, u=1-t, x=u*u*138+2*u*t*93+t*t*189,y=u*u*427+2*u*t*224+t*t*67,d=j%2?-1:1
      const X=x+d*(57+rnd()*33),Y=y-33
      curve(x,y,x+d*39,y-8,X,Y,1.7)
      leaf(X-d*26,Y+19,d*.53,58,16)
      for(let i=0;i<6;i++){
        const a=i*tau/6,R=17+rnd()*13,h=X+Math.cos(a)*R,k=Y+Math.sin(a)*R
        curve(X,Y,X+Math.cos(a)*R*.6,Y+Math.sin(a)*R*.4,h,k,1.1)
        c.beginPath();c.arc(h,k,6+4*rnd(),0,tau);shape("#98442b")
        c.beginPath();c.arc(h+3,k-2,2,0,tau);shape("#e2ac88")
      }
    }
    leaf(188,70,.46,62,21)
  } else if(name==="bamboo"){
    for(const [x,y,m,n] of [[87,430,126,96],[190,426,157,53]]){
      curve(x,y,(x+m)/2,(y+n)/2,m,n,4)
      for(let j=1;j<6;j++){
        const t=j/5,X=x+(m-x)*t,Y=y+(n-y)*t,d=j%2?1:-1
        curve(X-5,Y,X,Y-1,X+4,Y,2)
        curve(X,Y,X+d*24,Y-30,X+d*52,Y-33,1.35)
        for(const a of [.4,.95,1.7,2.37])leaf(X+d*51,Y-33,d*a,52+rnd()*33,8)
      }
    }
  } else if(name==="bluebell"){
    for(const [x,y,d] of [[120,83,-1],[195,44,1]]){
      curve(144,423,163,12,x,y,2.9)
      for(let j=0;j<7;j++){
        const t=.05+.102*j,X=t*t*144+(1-t)*(1-t)*x+2*t*(1-t)*163,Y=t*t*423+(1-t)*(1-t)*y+2*t*(1-t)*12
        const end=X+d*(46+rnd()*32)
        curve(X,Y,end,Y-21,end,Y+18,1.5)
        polar(end,Y+18,-d*.17,()=>{
          c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-16,2,-7,25,-19,38)
          for(let n=-3;n<=3;n++)c.lineTo(n*5.9,n%2?40:32)
          c.bezierCurveTo(7,26,17,6,0,0);shape("#796899cf")
        })
      }
    }
    for(let j=-3;j<=3;j++)leaf(144,428,j*.186,166+rnd()*80,14)
  } else if(name==="seafan"){
    function fork(x,y,a,l,depth){
      const k=a+(rnd()-.5)*.29,X=x+Math.sin(k)*l,Y=y-Math.cos(k)*l
      curve(x,y,x+Math.sin(a)*l*.64,y-Math.cos(a)*l*.64,X,Y,.6+depth*.53)
      if(depth<1){c.beginPath();c.arc(X,Y,1.7,0,tau);shape(green());return}
      for(const d of [-1,1])fork(X,Y,k*.82+d*(.24+rnd()*.39),l*(.64+rnd()*.15),depth-1)
    }
    for(const d of [-1,0,1])fork(150,425,d*.39,91,8)
  } else if(name==="gingko"){
    curve(140,427,103,344,150,211,4);fan(150,211,.08,158)
  } else if(name==="maidenhair") {
    curve(158,429,78,188,150,59,2)
    for(let j=0;j<5;j++) for(const d of [-1,1]){
      const y=312-53*j, x=117+Math.pow(j-2,2)*3
      curve(x,y,x+d*66,y-22,x+98*d,y-68,1)
      for(let k=1;k<=3;k++) fan(x+d*k*31,y-k*20,d*(k===3?1.09:.15),26+rnd()*10)
    }
    fan(150,65,.2,50)
  } else if(name==="maple"){
    curve(151,419,150,327,137,235,3)
    for(let i=-3;i<=3;i++){
      const l=196-10*i*i
      polar(137,235,i*.58,()=>{
        c.beginPath(); c.moveTo(0,0)
        for(let k=0;k<=96;k++) {
          const t=k/48
          c.lineTo((t>1?-1:1)*(2+rnd()*4+Math.pow(Math.abs(Math.sin(t*Math.PI)),2.2)*32),-l*Math.min(t,2-t))
        }
        shape(green()); curve(0,0,2,-l/2,0,-l,.85)
      })
    }
  } else if(name==="cosmos"||name==="poppy"){
    curve(154,429,210,242,120,115,3.5)
    curve(175,292,214,105,242,211,1.8)
    leaf(242,207,2.98,42,19,green(),true)
    for(let j=0;j<5;j++) {
      const y=377-j*35, x=166, d=j%2?1:-1
      curve(x,y,x+50*d,y-18,x+104*d,y-83,1.3)
      for(let k=1;k<6;k++) for(const t of [-1,1]) leaf(x+17*k*d,y-8*k-k*k,d*.8+t*.86,20+rnd()*18,3)
    }
    bloom(120,115,98,name==="poppy")
  } else if(name==="clover") {
    for(const [x,y,r] of [[97,232,77],[207,99,88],[220,306,60]]) {
      curve(148,426,136,y+104,x,y,2)
      for(let i=0;i<3;i++){
        const angle=i*tau/3-.34
        for(const d of [-1,1]) leaf(x,y,angle+.25*d,r,r*.56,green(),true)
      }
    }
  } else if(name==="dandelion") {
    curve(167,430,109,296,147,147,4)
    for(let i=0;i<116;i++){
      const a=rnd()*tau, r=29+rnd()*98
      if(a>1&&a<1.64) continue
      polar(147,147,a,()=>{
        curve(0,0,1,-r/2,0,-r,.69)
        for(let j=-5;j<=5;j++)curve(0,-r,j,-r-4,j*3,-r-10-rnd()*5,.49)
      })
    }
    for(let i=0;i<4;i++)polar(240+rnd()*40,66+i*21,.7,()=>{
      curve(0,0,0,-10,3,-30,1)
      for(let j=-6;j<=6;j++)curve(3,-30,j,-33,j*3,-47+rnd()*5,.6)
    })
  } else if(name==="lavender"||name==="wheat"){
    for(const [x,y] of [[145,38],[67,110],[228,83]]){
      curve(153,426,(x+150)/2+4,y+160,x,y,2.2)
      for(let i=0;i<22;i++) {
        const d=i%2?1:-1, Y=y+i*6, X=x+(150-x)*(i*6)/(426-y)
        if(name==="lavender") {
          leaf(X,Y,d*(rnd()*.54+.34),21,10,"#574974",true)
          leaf(X,Y,-d*.27,14,5,"#7470a4",true)
        } else {
          curve(X,Y,X+d*22,Y-65,X+d*49,Y-25,1)
          leaf(X+d*49,Y-25,2.68*d,27,8)
        }
      }
      leaf(150,391,(x-150)/75,176,9)
    }
  } else {
    curve(156,432,132,253,157,49,3)
    const round=name==="eucalyptus"
    for(let i=0;i<13;i++) {
      const d=i%2?-1:1, y=370-i*26, x=144+Math.pow(i-6,2)*.23
      curve(x,y,x+25*d,y-17,x+37*d,y-28,1.5)
      if(name==="willow"){
        leaf(x+30*d,y-24,d*2.56,79+rnd()*33,11)
        leaf(x+26*d,y-19,d*1.89,55+rnd()*31,8)
      } else {
        leaf(x+34*d,y-24,d*(.67+rnd()*.97),62+rnd()*26,round?44:23,round?"#607c58":green(),round)
      }
    }
    leaf(156,69,.1,64,22)
  }
  return c.canvas
}
