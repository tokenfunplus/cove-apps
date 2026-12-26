(() => {
  "use strict";
  const {sin,cos,min,max,abs,exp,sqrt,PI} = Math;
  const TAU = 2 * PI;
  const clamp = x => min(1,max(0,x));
  const light = new Uint8Array(4096);
  for(let i=0;i<light.length;i++) light[i]=Math.round(255*(1-exp(-i/343)));

  // Each column slices through a folded tube. Several twisting harmonics
  // describe its cross section, projected through the depth of the liquid.
  const rings = 192;
  const circle = new Float32Array(rings*14);
  for(let j=0;j<rings;j++){
    const t=j*TAU/rings;
    let k=j*14;
    for(const n of [1,2,3,6,11,17,29]){
      circle[k++]=sin(n*t);
      circle[k++]=cos(n*t);
    }
  }
  globalThis.PauseFallback = function(canvas){
    const g=canvas.getContext("2d",{alpha:false});
    const glow=document.createElement("canvas");
    const aura=glow.getContext("2d",{alpha:false});
    let image,pixels,density,midline,extent,core,w=0,h=0;
    // Draws are clocked by the editor. No independent timers or pointer
    // listeners here, including in the static inline timing card.
    const rest={x:0,y:0,watch:0,flinch:0,pulse:0,breath:0,drift:0};
    let sense=rest;
    let key=40217;
    function random(){
      key=(Math.imul(key,1664525)+1013904223)>>>0;
      return key/4294967296;
    }
    const grain=Float32Array.from({length:65536},()=>.90+.20*random());
    const dust=Array.from({length:1150},()=>[random(),random()*2-1,random(),random()*TAU]);
    const beads=Array.from({length:76},()=>[random(),random(),random()*TAU]);
    // Precompute the radial falloff of a single amber inclusion at unit scale.
    const bead=document.createElement("canvas");
    bead.width=bead.height=96;
    const pearl=bead.getContext("2d");
    const gradient=pearl.createRadialGradient(47,46,0,48,48,48);
    gradient.addColorStop(0,"#fffbdc");
    gradient.addColorStop(.07,"#fff1ab");
    gradient.addColorStop(.15,"#ffc147e6");
    gradient.addColorStop(.22,"#ff830294");
    gradient.addColorStop(.41,"#ff650447");
    gradient.addColorStop(1,"#f0450000");
    pearl.fillStyle=gradient;
    pearl.fillRect(0,0,96,96);
    const section=new Float32Array(rings+1);
    const previous=Array.from({length:4},()=>new Float32Array(rings));

    // Integrate each arc into a vertical difference buffer. Tangent folds
    // concentrate light naturally without a mesh, stroke outlines or blur.
    function shell(layer,mid,r,u,t,shine,color,red){
      const hot=layer>=2;
      const wave=(hot?u*1.33:u)+layer*7.2;
      const p=wave*.67+.7*sin(wave*.46-t*.34)+t*.63;
      const q=wave*.42+sin(wave*.58+t*.52)-t*.4;
      const f=wave*.86+cos(wave*.69+t*.3)*1.2+t*.74;
      const l=wave*1.67+.42*sin(wave*1.3-t*.68);
      const m=wave*1.26+cos(q)*1.72;
      const n=wave*2.05+sin(p)*1.7-t*.6;
      const a=.201*cos(p), b=.201*sin(p);
      const c=.176*cos(q), d=.176*sin(q);
      const e=.078*cos(f), i=.078*sin(f);
      const j=.042*cos(l), k=.042*sin(l);
      const o=.021*cos(m), v=.021*sin(m);
      const z=.005*cos(n), y=.005*sin(n);
      const offset=mid+h;
      for(let s=0,index=0;s<rings;s++,index+=14) {
        const height=circle[index]+a*circle[index+2]+b*circle[index+3]+c*circle[index+4]+d*circle[index+5]+
          e*circle[index+6]+i*circle[index+7]+j*circle[index+8]+k*circle[index+9]+
          o*circle[index+10]+v*circle[index+11]+z*circle[index+12]+y*circle[index+13];
        section[s]=offset+r*height;
      }
      section[rings]=section[0];
      const memo=previous[layer], D=density;
      const bright=(.76+.47*sin(wave*.75-t*.85))*shine;
      const weight=r*color/rings;
      for(let j=0;j<rings;j++){
        const p=section[j], q=section[j+1];
        const slope=p-memo[j];
        memo[j]=p;
        const y0=min(p,q), y1=max(p,q), width=y1-y0;
        const normal=abs(slope*.92+.74);
        const focus=1/(1+normal*normal*2);
        const edge=r/(width*rings+r*.01+1);
        const spread=.46+min(1.3,abs(slope)*.38)+.002*r;
        const intensity=weight/(width+2*spread);
        const diffuse=(.69+bright*.29+circle[j*14+1]*.37-circle[j*14]*.13);
        const glint=(.22+focus*bright)*min(6,edge*2.3);
        const value=intensity*diffuse;
        let R,G,B;
        if(hot){
          R=value*(1.8+glint*.65);
          G=value*(.56+glint*.52)*(1-red*.84);
          B=value*(.011+glint*.087)*(1-red*.8);
        }else{
          R=value*(.045+glint*.72);
          G=value*(.54+glint*.95);
          B=value*(1.19+glint*.76);
        }
        const start=y0-spread, end=y1+spread;
        const lo=start|0, hi=end|0;
        const l=lo*3, m=hi*3;
        const a=start-lo, b=end-hi;
        const rl=R*a, gl=G*a, bl=B*a, rh=R*b, gh=G*b, bh=B*b;
        D[l]+=R-rl; D[l+1]+=G-gl; D[l+2]+=B-bl;
        D[l+3]+=rl; D[l+4]+=gl; D[l+5]+=bl;
        D[m]-=R-rh; D[m+1]-=G-gh; D[m+2]-=B-bh;
        D[m+3]-=rh; D[m+4]-=gh; D[m+5]-=bh;
      }
    }

    function shoulder(s,side,seed){
      const {time:t,levels,energy,low,high,pointerX,pointerY,progress,stress,mobile}=s;
      const right=side>0, contact=w*(right?s.b:s.a);
      const span=max(1,right?w-contact:contact);
      const amount=min(h*(mobile ? .225 : .255),sqrt(span*h)*.365);
      const pressure=clamp(1-(s.b-s.a)*1.8);
      const phase=seed*.293+side*3.5;
      const dive=s.depth*(.5-.5*cos(.57*s.seconds+.45*sin(.72*s.seconds)));
      const pinch=exp(-((s.distance/.35)**2));
      const z=s.depth;
      const data=image.data;
      const D=density;
      for(const p of previous) p.fill(0);
      const base=right?Math.ceil(contact):Math.floor(contact);
      let envelope=0;
      for(let x=base;x>=0&&x<w;x+=side){
        const distance=abs(x-contact);
        const f=distance/span;
        const sample=right?128+f*127:127-f*127;
        const index=sample|0;
        const amp=levels[index]+((levels[index+1]||0)-levels[index])*(sample-index);
        envelope+=.21*(amp-envelope);
        const active=progress<0?0:exp(-220*(x/w-progress)**2);
        const u=f*(mobile?24:right?33:47)*(1-.46*dive)+1.1*sin(f*11+phase*.3)+phase+.39*sin(t*.56+f*8)+.53*pointerX;
        const wave=sin(u+.86*sin(u*.66+t*.4)-t*.47);
        const slow=cos(u*.365+t*.36);
        const rapid=sin(u*2.37+t*.51+slow*1.4);
        const crest=.86+.11*wave+.135*slow+.035*rapid+.014*sin(u*3.66+1.2*wave-t);
        const taper=right?1-exp(-f*5.1):f*(1+.27*(1-f));
        const reach=(right?.32:.4)+.18*dive;
        const sac=exp(-(((f-reach)/(.23+.19*dive))**2))*(1-exp(-12*f));
        const collar=(.34+.08*sin(t*1.32))*(1-(s.wordJoin?.95:.49)*pinch)*exp(-((f/.22)**2));
        const profile=taper*(1-.68*z)+z*(collar+sac*(.88+.57*dive+side*.15));
        const ripple=.07*exp(-30*(f-.5-.49*sin(t*.83+phase))**2);
        const near=exp(-12*(2*x/w-1-sense.x)**2);
        const watch=sense.watch*near,shock=sense.flinch*(.29+.71*near);
        const contract=sense.pulse*exp(-31*(f-.46-.17*side-.09*sense.drift)**2);
        const breathing=1+.055*sin(f*8.5-t+phase)+.13*low*wave+.11*energy+.08*active+ripple
          +.041*sense.breath+.06*watch-.18*shock-.09*contract;
        const r=1.7+amount*profile*(.71+envelope*.68)*crest*breathing*(1+.035*pressure);
        const center=h*.5+(r-1.7)*((right?-.28:.085)*sin(f*4.9+.66)+.067*slow+.052*wave+.025*rapid+
          pointerY*.11+stress*.27*exp(-f*4)+sense.y*(.23*watch-.17*shock)+.053*shock*rapid)+
          z*h*(side*f*.28*sin(.57*t)+.036*sin(.7*t+side*f*7));
        midline[x]=center;
        extent[x]=r;
        const glint=1+.68*high+.75*active+.38*watch+.48*shock+.23*contract;
        const pulse=1+.19*energy+.35*active;
        const compression=exp(-distance/max(1,.059*w))*((right?1-z:0)*(1.07+.18*abs(stress))+z*pinch*(s.wordJoin?1.6:.64));
        const amber=.89+.12*wave+.24*slow+.125*rapid+.47*envelope;
        const warm=center+(r-1.7)*(-.06+.094*cos(u*.72+t*.52)+.06*sin(u*.34+t*.67));
        core[x]=warm;
        const inner=r*(.207+.073*slow+.045*wave+.048*sin(u*1.36+t*.4));
        const limit=Math.ceil(r*1.82)+4;
        const start=max(1-h,(center-limit)|0), end=min(h,Math.ceil(center+limit));
        D.fill(0,3*(h+start-1),3*(h+end+2));
        shell(0,center,r,u,t,glint,.43*pulse,0);
        shell(1,center-.07*r,r*.72,u*1.1,t+.9,glint,.32*pulse,0);
        shell(2,warm,max(1,inner),u,t,glint,1.17*amber*(1+compression)*pulse,compression);
        shell(3,warm+r*.034*slow,max(1,inner*.31),u*.97,t+1,glint,1.58*amber*pulse,compression);
        let R=0,G=0,B=0;
        for(let y=start,j=(start+h)*3,k=(start*w+x)*4;y<end;y++,j+=3,k+=w*4){
          R+=D[j]; G+=D[j+1]; B+=D[j+2];
          if(y<0) continue;
          const grainAt=grain[(x+131*y)&65535]*324;
          data[k]=light[min(4095,R*grainAt|0)];
          data[k+1]=light[min(4095,G*grainAt|0)];
          data[k+2]=light[min(4095,B*grainAt|0)];
        }
      }
    }

    // Light traversing the shell bends with the flow around each shoulder.
    function refract({a,b,time,pointerX},seed) {
      const inData=image.data,out=pixels.data;
      const left=a*w,right=b*w;
      const scale=h*.24;
      for(let y=0;y<h;y++){
        const v=(y-h*.5)/scale;
        const f=sin(v*2.53+time*.49+.9*seed);
        const q=sin(v*6.42-time*.4+seed*.86);
        const bend=min(1,abs(v)*2);
        const d=scale*(.116*f+.054*q+.12*pointerX)*bend;
        for(let x=0;x<w;x++) {
          const dist=max(0,x-right,left-x);
          const shift=d*min(1,dist*.016,x*.018,(w-1-x)*.018);
          const src=max(0,min(w-1,x+shift)), lo=src|0;
          const t=src-lo, m=1-t;
          const i=(y*w+lo)*4,j=(y*w+x)*4;
          out[j]=inData[i]*m+inData[i+4]*t;
          out[j+1]=inData[i+1]*m+inData[i+5]*t;
          out[j+2]=inData[i+2]*m+inData[i+6]*t;
          out[j+3]=255;
        }
      }
    }

    function filament({a,b,time,high,stress,progress,heal,depth}){
      if(depth>=1)return;
      const x0=a*w, x1=b*w, y=h*.5;
      const scale=max(.46,min(h/600,w/1150));
      g.save();
      g.globalCompositeOperation="lighter";
      g.globalAlpha=1-depth;
      const gap=x1-x0;
      for(let k=0;k<8;k++){
        const speed=time*(k%2?1:-1)*(.82+.12*k);
        const power=scale*(.52+.21*k)*(1+high+abs(stress)*.72);
        g.beginPath();
        for(let i=0;i<=90;i++){
          const p=i/90, x=x0+gap*p;
          const bend=sin(p*PI);
          const y1=y+bend*(power*(sin(p*(32+2*k)+speed)+.32*cos(84*p-speed+k))+
            scale*(1.5*sin(p*10+time)+stress*6*sin(PI*p)+2.8*sense.watch*sense.y+
            4.6*sense.flinch*sin(31*p-time*24)+1.7*sense.breath+
            (heal<1?11*exp(-((p-.42)**2)*200-((heal-.21)**2)*37):0)));
          g.lineTo(x,y1);
        }
        g.lineWidth=max(.42,scale*(k===0?4:k===1?1.7:.81));
        g.strokeStyle=k===0?"#16447c66":k===1?"#3075a6bc":k===2?"#ff9d3cbe":"#7bcaffb8";
        g.stroke();
      }
      if(progress>=a&&progress<=b){
        g.fillStyle="#fffbe6";g.beginPath();g.arc(progress*w,y,2.4*scale,0,TAU);g.fill();
      }
      if(heal<1){
        const swell=sin(PI*sqrt(heal)),spread=clamp((heal-.36)*1.7);
        const x=x0+gap*.418,head=y+h*.128*heal;
        for(const [,v,r,angle] of dust.slice(0,72)){
          const radius=scale*(.9+r*3)*swell;
          const reach=scale*(8+94*spread)*v;
          g.globalAlpha=(1-depth)*swell*(1-spread);
          g.fillStyle=r<.32?"#bee7ff":"#ff964a";
          g.beginPath();g.arc(x+cos(angle)*reach,head+sin(angle)*reach*.65,radius,0,TAU);g.fill();
        }
        const radius=scale*44*swell*(1-spread);
        g.drawImage(bead,x-radius,head-radius,2*radius,2*radius);
      }
      g.restore();
    }

    function inclusions(s){
      const scale=max(.45,min(w/1000,h/500));
      g.save();
      g.globalCompositeOperation="screen";
      for(const [u,r,q] of beads) {
        const v=(u<.55?u/.55:(u-.55)/.45);
        const x=(u<.55?s.a*v:s.b+v*(1-s.b))*w;
        const ix=min(w-1,u<.55 ? Math.floor(x) : Math.ceil(x));
        const t=s.time*.57+q;
        const y=core[ix]+extent[ix]*(.11*sin(t)+.04*cos(q*2));
        const radius=(4+28*r**2.8)*scale*min(1,extent[ix]/65);
        g.globalAlpha=.43+.2*cos(t)+.26*s.energy;
        g.drawImage(bead,x-radius,y-radius,radius*2,radius*2);
      }
      g.globalCompositeOperation="source-over";
      for(const [u,v,r,q] of dust) {
        const x=(u<.54?s.a*u/.54:s.b+(1-s.b)*(u-.54)/.46)*w;
        const ix=min(w-1,u<.54 ? Math.floor(x) : Math.ceil(x));
        const y=midline[ix]+extent[ix]*(v*1.22+.08*sin(s.time*.56+q)+.02*cos(q*11+s.time));
        const size=(.57+.77*r+4.4*r**75)*scale;
        const warm=abs(v)<.4;
        g.globalAlpha=.26+.68*(.5+.5*sin(q*5+s.time*.76));
        g.fillStyle=warm?"#fff2b9":"#c9eeff";
        if(size<1.96) g.fillRect(x,y,size,size);
        else {
          g.beginPath();g.arc(x,y,size,0,TAU);
          g.fillStyle=warm?"#260c03b0":"#041229ad";g.fill();
          g.lineWidth=.48*scale;g.strokeStyle=warm?"#ffb456":"#5ec6ff";g.stroke();
          g.beginPath();g.arc(x,y,size*.84,3.67,5.1);
          g.lineWidth=.83*scale;g.strokeStyle="#e6f9ff";g.stroke();
          g.fillStyle=warm?"#ffb24b":"#6abdef";g.fillRect(x+size*.12,y+size*.39,size*.32,size*.3);
        }
      }
      g.restore();
    }
    function shoulders(s){
      if(s.depth>0){
        const offset=.5+.08*sin(s.time*.39)+.033*s.pointerX+.061*sense.x*(sense.watch-sense.flinch);
        s={...s,a:s.a+(offset-s.a)*s.depth,b:s.b+(offset-s.b)*s.depth};
      }
      image.data.fill(0);
      // Blend over a short phase range to avoid a fast spin between gaps.
      const m=s.blend ?? 1;
      const angle=s.seed*.398;
      const from=(s.previousSeed ?? s.seed)*.398;
      const seed=2.4*(cos(angle)+(cos(from)-cos(angle))*(1-m*m*(3-2*m)));
      shoulder(s,-1,seed);
      shoulder(s,1,seed);
      refract(s,seed);
      g.putImageData(pixels,0,0);
      return s;
    }
    // Lightweight macro views. Work in units of frame height so each
    // point and filament keeps its attachment as the instrument resizes.
    const fade=(x,a,b)=>{const f=clamp((x-a)/(b-a));return f*f*(3-2*f)};
    const pulse=x=>exp(-x*x);
    function stroke(color,weight,alpha=1){
      g.strokeStyle=color;
      g.lineWidth=weight;
      g.globalAlpha=clamp(alpha);
      g.stroke();
    }
    function hot(x,y,r,a){
      g.globalAlpha=clamp(a);
      g.drawImage(bead,x-r,y-r,r*2,r*2);
    }
    // Cache a hollow refractive shell. Leave the centre clear so nested
    // structures and drifting inclusions stay visible through the rim.
    const drop=document.createElement("canvas");
    drop.width=drop.height=256;
    const shellInk=drop.getContext("2d");
    const wash=shellInk.createRadialGradient(128,128,0,128,128,128);
    for(const [k,col] of [[0,"#05142822"],[.69,"#1664bf28"],[.91,"#178bff55"],
      [.97,"#95daff87"],[.98,"#a0efff52"],[1,"#011c3b00"]])wash.addColorStop(k,col);
    shellInk.fillStyle=wash;
    shellInk.fillRect(0,0,256,256);
    for(const [u,v,r] of dust){
      const x=256*u,y=(v+1)*128;
      const d=Math.hypot(x-128,y-128);
      if(d>123)continue;
      shellInk.globalAlpha=.04+.41*(d/127)**3;
      shellInk.beginPath();shellInk.arc(x,y,.4+r**11*3,0,TAU);
      shellInk.strokeStyle="#bae6ff";shellInk.stroke();
    }
    shellInk.globalAlpha=.87;
    for(const [r,start,end,l] of [[123,3.6,4.23,2.6],[118,3.88,4.35,1.4],[124,.61,.91,.95]]){
      shellInk.lineWidth=l;shellInk.beginPath();shellInk.arc(128,128,r,start,end);shellInk.stroke();
    }
    function bubble(x,y,r,alpha=1){
      g.globalAlpha=clamp(alpha);
      g.drawImage(drop,x-r,y-r,r*2,r*2);
    }
    function latent(s){
      const t=s.time;
      const scale=min(1,w/h)*(.98+.04*sin(.85*t));
      g.translate((s.mobile?0:.068*w/h)+.044*sin(.53*t)+s.pointerX*.05,.017*sin(.46*t)+s.pointerY*.04);
      const rotation=.59+.13*cos(.54*t);
      g.rotate(rotation);
      g.scale(scale,scale);
      const gazeX=sense.x*cos(rotation)+sense.y*sin(rotation);
      const gazeY=sense.y*cos(rotation)-sense.x*sin(rotation);
      const turn=.056*sense.watch-.074*sense.flinch;
      const wave=(t*.55+.92+.12*sin(.71*t))%3.37-1.1;
      for(let i=0;i<66;i++){
        const [u,v,r,q]=dust[i],k=i%2?1:-1;
        g.beginPath();
        for(let j=0;j<=54;j++){
          const f=j/54;
          const y=k*(.33+f*1.76);
          const a=.97*t-7*f+v*.9;
          g.lineTo(k*(.045+.18*f)+v*.13+.08*sin(y*6+a*.62)+.13*f*cos(a)+.05*f*sin(12*f+q),y);
        }
        stroke("#559bd8",.0007+.004*r**9,.055+u*.29);
      }
      const base=g.createRadialGradient(-.05,-.09,.02,0,0,.53);
      base.addColorStop(0,"#010710");base.addColorStop(.72,"#092449");base.addColorStop(1,"#10426b00");
      g.globalAlpha=.91;g.fillStyle=base;
      g.beginPath();g.ellipse(0,0,.329,.467,0,0,TAU);g.fill();
      for(let i=0;i<75;i++){
        const u=i/74,a=2.2-5.67*u+.12*sin(t*.45+u*7);
        const x=cos(a)*(.21-.086*u)+turn*gazeX*(1.-u*.47);
        const y=-sin(a)*(.29-.106*u)-.034+turn*gazeY;
        const lit=pulse((u-wave)*5);
        const phase=u*66+.57*sin(u*19+t*.7);
        const r=(.083+.019*sin(phase)+.011*sin(t*.73+u*5))*(.51+.67*sin(PI*u))*(1-.22*lit-.19*sense.flinch+.074*sense.pulse);
        g.save();
        g.translate(x,y);g.rotate(-a);
        g.beginPath();g.ellipse(0,0,r,r*.44,0,0,TAU);
        g.fillStyle="#301302";g.globalAlpha=.31+.18*sin(phase);g.fill();
        g.beginPath();g.ellipse(0,0,r,r*.44,0,PI-.35,TAU+.08);
        stroke("#f59337",.008,.15+.21*sin(phase)+.31*lit);
        stroke("#ffdd95",.001,.2+.21*sin(phase)+.43*lit);
        g.scale(1,.53);bubble(0,0,r,.26+.21*sin(phase));
        hot(-r*.45,0,r*1.35,.27+.21*sin(phase)+.56*lit);
        hot(-r*.31,.12*r,r*.73,.1+.07*sin(phase)+.37*lit);
        g.restore();
      }
      g.globalCompositeOperation="lighter";
      for(let i=0;i<140;i++){
        const v=i*TAU/140+.19*sin(.4*t);
        const a=.064*sin(v*5+t*.31)+.035*sin(11*v);
        g.beginPath();
        for(let j=0;j<=64;j++){
          const u=j*PI/64,b=v+.29*sin(u*2+v+.4*t);
          const r=sin(u)*(.349+.018*cos(5*b+u*6+t*.54)+a*.32+.006*sin(13*u+v*3));
          const d=1+.26*sin(b)*sin(u)+.049*sense.breath
            -.18*sense.flinch*pulse((u-1.36+.13*sin(v))*3)+.036*sense.pulse*cos(v+2*u);
          g.lineTo((r*cos(b)+.035*cos(u*3+.32*t))*d,.45*cos(u)*d);
        }
        const edge=pulse((cos(v)+.96)*12)+.5*pulse((cos(v)-.93)*12);
        stroke("#3e9ce8",.012,.016+.078*edge);
        stroke("#84daff",.0016,.023+.27*edge+.063*pulse(a*75));
      }
      for(let i=0;i<75;i++){
        const [u,v,r,a]=dust[i];
        const x=.278*cos(a),y=.374*sin(a);
        g.beginPath();g.moveTo(x,y);
        g.quadraticCurveTo(x+.035*v,y+.089*r,x+.118*u*sin(a+t*.48),y-.086*v);
        stroke("#90d1ff",.0017,.13+.11*sin(a*6));
      }
      g.scale(.37,.48);
      bubble(0,0,1,.65);
      for(const [u,v,q] of beads){
        bubble((.83+.12*u)*cos(q),(.83+.12*u)*sin(q),.011+.075*v**4,.56+.31*sin(t+q));
      }
    }
    function sensing(s){
      const t=s.time;
      const progress=s.age*.195%1;
      const peak=s.levels[Math.floor(progress*255)]||0;
      for(let row=0;row<11;row++){
        const d=row/10,focus=pulse((d-.59)*4.4);
        for(let i=0;i<86;i++){
          const [u,v,r,q]=dust[i+86*row];
          const x=(i/85-.5+v*.015)*w/h*1.42+.039*cos(.35*t+row)+s.pointerX*.066*d;
          const bend=sin(x*3+.51*t+row*.33);
          const y=.126+.54*d+.149*bend+.034*sin(x*11+d*7)+.03*s.pointerY;
          const current=pulse((x*h/w+.55-progress*1.12+.084*bend)*10);
          const near=pulse((2*x*h/w-sense.x)*2.34);
          const watch=near*sense.watch,shock=(.22+.78*near)*sense.flinch;
          const strength=current*(.83+.36*peak+.26*s.energy)+.45*watch+.26*shock;
          const radius=(.0014+.0045*u*u)*(.55+d);
          const height=(.162+.29*r+.061*strength)*(.51+d)
            *(1-.34*shock-.19*watch*sense.y+.046*sense.breath+.072*sense.pulse*cos(q));
          const shift=.11*cos(.7*t+x*4+d*2)+.052*sin(q+t*.63)+.08*strength
            +(.5*sense.x*w/h-x)*(.46*watch-.33*shock);
          const tx=x+shift,ty=y-height;
          const end=radius*(1.3+u);
          g.beginPath();g.moveTo(x,y);
          g.bezierCurveTo(x+.11*bend,y-height*.38,tx+.04*cos(t+q),ty+height*.24,tx,ty);
          stroke("#0c4074",radius*(4.9-2.1*focus),.113+focus*.53);
          stroke("#70b8df",radius,.057+focus*.37);
          stroke("#c7ebff",radius*.24,.057+.77*focus*r);
          if(strength>.07)stroke("#ed8837",radius*.76,strength*(.1+.81*focus));
          bubble(tx,ty,end,.17+focus*.69);
          if(strength>.03)hot(tx,ty,end*4,strength*(.21+focus*.79));
        }
      }
      const shade=g.createLinearGradient(0,.004,0,.5);
      shade.addColorStop(0,"#02081200");shade.addColorStop(1,"#010408ec");
      g.globalAlpha=1;g.fillStyle=shade;
      g.fillRect(-.5*w/h,0,w/h,.5);
    }
    function shedding(s){
      const t=s.time,age=s.age%5.68;
      const lift=fade(age,.58,1.73),split=fade(age,1.62,1.93),burst=fade(age,1.79,3.32);
      const flash=pulse((age-1.61)*8.7);
      const root=.065+.069*sin(.56*t)+s.pointerX*.041;
      const reach=.068*sense.watch-.083*sense.flinch;
      const landing=s.peer===3&&s.transition==="immersive"?fade(s.approach||0,.04,.49):0;
      function height(x,z){
        return .17+.24*z+.054*sin(5.3*x+z*3+t*.47)+.047*cos(8.2*x-z*4-t*.37)
          +.034*sin(19*x+z*7+.42*t)-.117*lift*(1-split)*pulse((x-root)*6)*pulse(z*6)
          +.021*sense.flinch*cos((x-root)*17+4*z)*pulse((x-root)*3);
      }
      for(let j=-44;j<73;j++){
        const z=j/64;
        g.beginPath();
        for(let i=0;i<=132;i++){
          const x=(i/132-.5)*w/h;
          g.lineTo(x,height(x,z)+.005*sin(47*x+j*.24));
        }
        stroke("#19507e",.017,.068+.13*pulse(z*2));
        stroke("#70ceff",.002,.062+.31*pulse(sin(z*11)*3));
        if(j%3===0)stroke("#abebff",.0009,.32);
        for(let i=0;i<7;i++){
          const [u,v,r,q]=dust[(j+44)*7+i],x=(u-.5)*w/h;
          const size=.004+.073*r**6;
          const y=height(x,z)-size*.64+.009*sin(t+q);
          const light=.16+.69*pulse(z*2);
          bubble(x,y,size,light);
          if(v>.52)hot(x-size*.15,y,size*1.37,light*.72);
        }
      }
      const seat=root+.034*sin(t*.75)+reach*sense.x;
      const rise=.052-.23*lift-.13*burst+reach*sense.y+.036*sense.flinch+.011*sense.breath;
      const x=landing?seat+((s.a+.418*(s.b-s.a)-.5)*w/h-seat)*landing:seat;
      const y=landing?rise+(.128*(s.heal||0)-rise)*landing:rise;
      const r=(.045+.112*fade(age,.04,1.02))*(1-burst)*(1-.65*landing+.07*sense.pulse-.12*sense.flinch);
      const base=height(root,0);
      if(split<1){
        for(let i=0;i<41;i++){
          const f=i/40-.5;
          g.beginPath();g.moveTo(root+.14*f,base);
          const neck=.066*f*(1-.92*lift);
          g.bezierCurveTo(root+neck,base-.024,x+neck,y+r*1.11,x+r*f,y+r*.67);
          stroke("#78cffa",.003,(1-split)*(.13+.11*sin(i)));
        }
        hot(x,y+r*1.13,.04+.098*flash,flash);
      }
      if(r>.001){
        g.save();g.translate(x,y);g.scale(1,1+.28*lift*(1-split));
        for(const [u,v,q] of beads){
          const a=q+sin(t*.85+v*3)*.61;
          const px=r*(u*.64*cos(a)+reach*1.5*sense.x),py=r*(u*.73*sin(a)+reach*1.5*sense.y);
          hot(px,py,r*(.18+v*.26),.28+.22*sin(t*2+q)+.26*flash);
          bubble(px,py,r*(.04+.12*v),.41);
        }
        bubble(0,0,r);bubble(r*.05,0,r*.94,.72);
        g.restore();
      }
      if(split>0&&burst<1){
        for(let i=0;i<186;i++){
          const [u,v,c,q]=dust[i];
          const reach=.044+.16*c+burst*(.32+.61*u);
          const tx=x+reach*cos(q),ty=y+reach*sin(q)*.73+.31*burst*burst;
          const size=.001+c**5*.026;
          const a=split*(1-burst);
          bubble(tx,ty,size,a);
          if(v>.12)hot(tx,ty,size*2,a);
        }
      }
    }
    function rebirth(s){
      const t=s.time,age=s.age%6.7;
      const scale=min(1,w/h)*(.94+.081*cos(.4*t));
      g.translate(.066+.05*s.pointerX,.03*s.pointerY);
      g.rotate(-.31+.13*cos(.41*t));
      g.scale(scale,scale);
      for(let j=0;j<=208;j++){
        const u=j/208,n=sin(PI*u),bend=sin(7.4*u+t*.47);
        const near=pulse((2*u-1-sense.x)*2.8);
        const response=near*(sense.watch-1.38*sense.flinch);
        const x=(u-.5)*1.28,y=.092*bend+.041*sin(13*u-t*.49)+.077*sense.y*response;
        const r=.013+.063*n*(.83+.23*sin(113*u+t*.7));
        const arrival=fade(age,.06+u*1.81,1.4+u*1.81)*(1-fade(age,5.32,6.66));
        hot(x,y,r*1.2,.065+.47*arrival);
        bubble(x,y,r,.14+.5*arrival);
        for(let direction=-1;direction<=1;direction+=2){
          const [a,b,c,q]=dust[j*2+(direction>0?1:0)];
          const v=u*29+.72*t+direction;
          const height=(.019+.24*n+.148*pulse(5*u-(direction>0?2.33:3.41)))*(.79+.13*cos(v)+.05*sin(137*u+t))
            *(1+.079*sense.breath+.087*sense.pulse*cos(8*u)-.22*sense.flinch*(near+.24));
          const sweep=-.137*n+.054*sin(v+.47*t)+.098*response*sense.x;
          for(let k=0;k<4;k++){
            const l=k*.25;
            const begin=.08+1.63*u+.51*l+.58*c;
            const join=fade(age,begin,begin+1.87)*(1-fade(age,5.34+c*.2,6.63));
            const loose=1-join;
            const dx=loose*((.3+a)*cos(q+k+t*.37)),dy=loose*(b+.29*sin(v+k-t*.54));
            const weight=.12+.66*join+.09*b;
            g.beginPath();
            for(let i=0;i<=4;i++){
              const f=l+i/16;
              const px=x+dx+sweep*f+.022*sin(f*6+v)*f;
              const py=y+dy+direction*height*f*(.97+.1*sin(f*3.3+v))+.19*loose*(f-l)*sin(q+t);
              g.lineTo(px,py);
            }
            stroke("#185388",.009,weight*.77);
            if(j%7===0)bubble(x+dx+sweep*l,y+dy+direction*height*l,.019+.017*a,weight*.63);
            stroke("#86cfff",.0019,weight*(.69+.31*cos(v)));
            if(k===0)stroke("#ee974c",.0013,weight*.77);
            if(j%8===0)stroke("#cdfaff",.0025,weight*.91);
          }
        }
      }
    }
    function macro(s){
      g.fillStyle="#01040a";g.fillRect(0,0,w,h);
      g.save();
      g.translate(w*.5,h*.5);g.scale(h,h);
      g.lineCap="round";g.lineJoin="round";
      for(const [u,v,r,q] of dust){
        const x=(u-.5)*w/h+.074*sin(q+s.time*.21);
        const y=v*.5+.036*cos(q+s.time*.27);
        const size=.0012+.007*r**18;
        g.globalAlpha=.091+.24*r;
        g.fillStyle="#74beff";
        if(size>.002){g.beginPath();g.arc(x,y,size*.58,0,TAU);g.fill()}
        else g.fillRect(x,y,size,size);
      }
      if(s.scene===1)latent(s);
      if(s.scene===2)sensing(s);
      if(s.scene===4)shedding(s);
      if(s.scene===6)rebirth(s);
      g.restore();
    }
    function render(s){
      sense=s.sense?{...rest,...s.sense}:rest;
      // The timing card has no playback cursor or depth of field.
      if(!s.scene)s={depth:0,seconds:0,distance:Infinity,heal:1,...s};
      if(s.scene===1||s.scene===2||s.scene===4||s.scene===6){
        macro(s);
      }else{
        if(s.scene===3||s.scene===5)s={...s,depth:s.scene===5?1:0};
        s=shoulders(s);
      }
      aura.imageSmoothingQuality="high";
      aura.drawImage(canvas,0,0,glow.width,glow.height);
      g.save();
      g.globalCompositeOperation="screen";
      g.globalAlpha=.53;
      g.imageSmoothingQuality="high";
      g.drawImage(glow,0,0,w,h);
      g.restore();
      if(!s.scene||s.scene===3||s.scene===5){
        filament(s);
        inclusions(s);
      }
    }
    // The peripheral field falls briefly into shadow as the lenses meet.
    // Keep a small clear patch over the contact, even on narrow screens.
    function contact(s,prior,f){
      const focus=sin(PI*f)**2;
      const tissue=s.scene===3?s:prior.scene===3?prior:null;
      const drop=tissue&&(s.scene===4||prior.scene===4);
      const x=w*(tissue ? tissue.a+(tissue.b-tissue.a)*(drop ? .418 : .5) : .53);
      const y=h*(drop ? .5+.128*(tissue.heal||0) : .5);
      const radius=max(w,h)*(.83-.39*focus);
      g.save();
      g.translate(x,y);
      g.rotate(.13*sin(s.time*.6)+.14*(f-.5));
      g.scale(1,tissue ? .52 : .77);
      const shade=g.createRadialGradient(0,0,0,0,0,radius);
      shade.addColorStop(0,"#02060900");
      shade.addColorStop(.31,"#08132118");
      shade.addColorStop(.78,"#02071065");
      shade.addColorStop(1,"#0103098a");
      g.globalAlpha=.81*focus;
      g.fillStyle=shade;
      g.fillRect(-3*w-2*h,-3*h-2*w,6*w+4*h,6*h+4*w);
      g.globalCompositeOperation="screen";
      hot(0,0,h*(.061+.084*focus),focus*(drop ? .49 : .22));
      g.restore();
    }
    const last=document.createElement("canvas");
    const hold=last.getContext("2d",{alpha:false});
    return function draw(s,prior,f=1){
      if(w!==canvas.width||h!==canvas.height){
        w=canvas.width; h=canvas.height;
        if(!w||!h) return;
        image=g.createImageData(w,h);
        pixels=g.createImageData(w,h);
        glow.width=Math.max(2,Math.ceil(w/8));
        glow.height=Math.max(2,Math.ceil(h/8));
        density=new Float32Array((3*h+3)*3);
        midline=new Float32Array(w);
        extent=new Float32Array(w);
        core=new Float32Array(w);
      }
      if(!w||!h) return;
      if(prior&&f<1){
        if(last.width!==w||last.height!==h){last.width=w;last.height=h}
        render(prior);
        hold.drawImage(canvas,0,0);
        render(s);
        g.globalAlpha=1-fade(f,0,1);
        g.drawImage(last,0,0);
        g.globalAlpha=1;
        if(s.transition==="immersive"&&s.peer&&f>0)contact(s,prior,f);
      }else render(s);
    };
  };
})();
