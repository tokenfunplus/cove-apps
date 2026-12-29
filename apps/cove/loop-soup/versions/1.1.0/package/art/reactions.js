// The camera and ink layers use the same exposure clock as the clip.
// No timers or random numbers: a paused frame is identical in a downloaded file.
const moods=['oops','rage','heart','rewindIt','plain'];
const moodArt=[1,5,2,0];
const bump=(p,a,b,s=.05)=>Math.max(0,Math.min(1,(p-a)/s,(b-p)/s));
function reactionLens(ctx,mood,p){
  const {width:w,height:h}=ctx.canvas;
  const turn=2*Math.PI*p;
  let z=1,x=0,y=0;
  if(mood==='oops'){
    const hit=bump(p,.245,.565,.08);
    z+=hit*(.135+.021*Math.sin(turn*9));
    y=.014*h*hit;
  }else if(mood==='heart'){
    z+=.045*(1-Math.cos(turn*2))+.02*(1-Math.cos(turn*4));
  }else if(mood==='rage'){
    const burst=bump(p,.19,.46)+bump(p,.68,.87);
    z+=burst*(.10+.023*Math.sin(turn*8));x=w*.021*Math.sin(turn*11)*burst;y=h*.019*Math.cos(turn*12)*burst;
  }else if(mood==='rewindIt'){
    z+=.075*bump(p,.34,.66,.16);
  }
  ctx.translate(w/2+x,h/2+y);ctx.scale(z,z);ctx.translate(-w/2,-h/2);
}
function reactionInk(c,mood,p){
  const {width:w,height:h}=c.canvas,S=Math.min(w,h);
  const {PI,sin,cos}=Math,T=PI*2,t=p*T;
  const ink='#331c15',butter='#ffcf42',vanilla='#fff3d7',red='#f23e2c',mint='#7bdebf';
  const place=(x,y,a,s)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)};
  const draw=(path,fill,weight=3,outline=ink)=>{
    const piece=new Path2D(path);
    if(weight){c.lineWidth=weight;c.strokeStyle=outline;c.stroke(piece)}
    if(fill){c.fillStyle=fill;c.fill(piece)}
  };
  c.save();c.lineCap='round';c.lineJoin='round';
  const flare=(x,y,s)=>{
    place(x,y,.12*sin(t*3),s);
    draw('M0 -23 Q3 -4 15 0 Q3 2 0 23 Q-1 4 -15 0 Q-3 -4 0 -23Z',butter,4);
    c.restore();
  };
  if(mood==='heart'){
    // Irregularly spaced, rising candy hearts with cream highlights.
    for(let i=0;i<12;i++){
      const a=(p+i*.382)%1,e=i%2?1:-1,f=Math.max(0,sin(a*PI));
      const x=w*(e>0?.88:.12)+S*(cos(t+i*4)*.05+sin(i*12.4)*.04),y=h*(1-a);
      place(x,y,e*.24+.36*sin(t*2+i),S*.00185*f*(1+.28*cos(i*5)));
      draw('M0 27 Q-37 0 -23 -17 Q-13 -31 0 -14 Q15 -31 24 -16 Q36 0 0 27Z',i%3?red:'#ff8972',7);
      draw('M-18 -8 Q-18 -15 -13 -15',null,5,vanilla);
      c.restore();
    }
    for(let i=0;i<6;i++)flare(w*(i%2?.78:.21),h*(.18+.15*i),S*.0018*(.7+.5*sin(t*4+i)));
  }else if(mood==='oops'){
    const hit=bump(p,.24,.6,.068);
    if(hit)for(let i=0;i<28;i++){
      const a=T*i/28;
      c.save();c.translate(w/2,h/2);c.scale(w/540,h/540);c.rotate(a);
      draw('M-8 -415 L'+(5+3*cos(i*7))+' -412 L0 '+(-390+hit*(146+46*sin(i*5+t*3)))+'Z',i%3?vanilla:butter,2);
      c.restore();
    }
    for(const side of [-1,1])for(let i=0;i<2;i++){
      const k=bump(p,.21+i*.055,.58+i*.06,.08);
      if(k===0)continue;
      place(w*(side>0?.84:.16)+side*i*S*.071,h*.26+i*.064*S,side*(.19+i*.3+.09*sin(t*6)),k*S*.00195*(i?.71:1.06));
      draw('M-7 7L-17 -57Q-14 -69 0 -69T17 -57L7 7ZM-11 27a11 11 0 1 0 22 0a11 11 0 1 0-22 0Z',i?butter:red,13,vanilla);
      draw('M-7 7L-17 -57Q-14 -69 0 -69T17 -57L7 7ZM-11 27a11 11 0 1 0 22 0a11 11 0 1 0-22 0Z',i?butter:red,6);
      draw('M-9 -53L-6 -29',null,4,vanilla);
      c.restore();
    }
  }else if(mood==='rage'){
    // Steam whistles, glowing coals and hand-inked fire. Keep the centre clear.
    for(let i=0;i<15;i++){
      const f=(i*.271+p*2)%1;
      place(w*(i%2?.92:.08)+S*.062*sin(t*2+6*i),h*(1-f*.77),f*2,S*.0014*sin(f*PI));
      draw('M0 -23Q19 7 0 15Q-18 6 0 -23',i%2?red:butter,5);c.restore();
    }
    for(let i=0;i<8;i++){
      const a=i%2?1:-1;
      place(w*(a===1?.94:.06)-a*i*S*.023,h+8,-a*.18+.09*cos(5*t+i),S*.0021*(1+.18*sin(4*t+i*3)-i*.057));
      draw('M-39 8Q-62 -37 -29 -82Q-26 -52 -16 -48Q-23 -103 14 -148Q3 -89 29 -74L43 -92Q69 -18 32 9Z',red,6);
      draw('M-26 7Q-38 -27 -8 -65Q-8 -38 6 -39L21 -52Q40 -13 18 8Z',butter,0);
      c.restore();
    }
    for(const side of [-1,1]){
      place(w*(side<0?.15:.85),h*.18,.28*side+.2*sin(t*4),S*.0022*(.86+.2*sin(4*t)));
      for(let i=0;i<4;i++){
        c.rotate(PI/2);
        draw('M-10 -39 Q-9 -12 -38 -10 L-37 -24 Q-22 -23 -23 -38Z',red,7,vanilla);
        draw('M-10 -39 Q-9 -12 -38 -10 L-37 -24 Q-22 -23 -23 -38Z',red,3);
      }
      c.restore();
    }
  }else if(mood==='rewindIt'){
    for(let i=0;i<8;i++){
      const dir=p<.5?1:-1,part=(p*2+i*.37)%1;
      const x=(dir===1?w:0)-dir*part*w*.26;
      place(x,h*(.09+i*.117),0,S*.002*sin(part*PI));
      c.scale(dir,1);
      draw('M-65 0L39 -4Q57 0 39 4Z',i%2?vanilla:mint,2);c.restore();
    }
    const dir=p<.5?1:-1;
    place(w*.16,h*.18,-.12,S*.00195);
    c.scale(dir,1);
    for(let i=0;i<2;i++){
      draw('M-35 -28L2 0L-35 28Z',sin(t*6)>0?butter:mint,9,vanilla);
      draw('M-35 -28L2 0L-35 28Z',sin(t*6)>0?butter:mint,5);c.translate(33,0);
    }
    c.restore();
  }
  c.restore();
}

// Painted wings are part of the projector casing only, outside the export.
function projectorWings(){
  const wing='<svg class="wing" viewBox="0 0 176 344" preserveAspectRatio="none" aria-hidden="true">'+
    '<g stroke="#271514" stroke-width="2.8" stroke-linejoin="round">'+
    '<path d="M-5 -4H170Q145 111 60 168Q94 240 102 350H-5Z" fill="#9e271b"/>'+
    '<path d="M135 -3Q96 119 47 156Q97 127 168 -3M45 178Q63 252 65 344H89Q90 234 45 178" fill="#641910" stroke="none"/>'+
    '<path d="M7 -2Q17 91 34 133Q10 91 7 -2M45 -3Q62 81 33 130Q80 79 64 -3M59 115Q115 32 111 -5L91 -3Q87 50 59 115" fill="#df4c27" stroke="none"/>'+
    '<path d="M18 -4Q32 89 4 165M80 -3Q82 123 16 164M130 -3Q120 61 71 122M0 341Q10 228 12 187M28 183Q49 238 35 348" fill="none" stroke="#591816" stroke-width="7"/>'+
    '<path d="M45 332Q50 264 35 202Q59 255 58 332M4 330Q17 207 20 212L18 331Z" fill="#e24622" stroke="none"/>'+
    '<path d="M170 -3Q146 100 58 166L53 160Q135 101 162 -3ZM54 169Q100 234 105 346L98 347Q88 237 48 175" fill="#e8ab43"/>'+
    '<path d="M-2 156Q27 150 53 164L51 178Q25 167 -2 174ZM0 160Q30 153 52 169" fill="#e3a038"/>'+
    '<path d="M50 172Q69 194 62 217L68 220Q77 192 54 170Z" fill="#ffce55"/>'+
    '<path d="M60 213Q50 218 51 246Q62 251 80 248Q78 220 68 214Z" fill="#f5b541"/>'+
    '<path d="M62 223L60 246M68 224L70 246" stroke="#ae6324"/>'+
    '<circle cx="53" cy="169" r="11" fill="#f9c84c"/><path d="M48 167Q51 162 55 164" stroke="#fff2c8"/>'+
    '</g><g fill="#edbb68" stroke="none">'+
    [[153,118,1],[130,155,.65],[108,206,.53],[148,263,.92],[120,304,.38],[129,68,.43]].map(([x,y,s])=>
      '<path transform="translate('+x+' '+y+') scale('+s+')" d="M0 -10Q0 -1 8 0Q0 1 0 10Q0 1 -8 0Q0 -1 0 -10Z"/>').join('')+'</g></svg>';
  return wing+wing;
}
