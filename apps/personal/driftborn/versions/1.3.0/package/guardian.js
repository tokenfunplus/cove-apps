'use strict';
Object.assign(Lex,{
 parryTip:['靠近守卫，等头顶亮起青色波纹再释放脉冲。可打断攻击、解除护核封锁并重置冲刺。','Stay close to a guardian. Pulse when the teal symbol appears above you to stop its attack, unseal the cores and refresh your dash.','守護者に近づき、頭上に青緑の波紋が出たらパルス。攻撃を止め、護核の封鎖を解き、すぐにダッシュできる。','수호자 가까이에서 머리 위에 청록색 파동 표시가 뜨면 파동을 쓰세요. 공격을 끊고 핵의 봉인을 풀며 돌진을 바로 다시 쓸 수 있어요.'],
 parryWait:['等青色波纹亮起再释放脉冲','Pulse when the teal symbol appears','青緑の波紋が出たらパルス','청록색 표시가 뜨면 파동을 쓰세요'],
 parryNow:['立刻释放脉冲！','Pulse now to counter!','今だ、パルスで反撃！','지금 파동으로 반격하세요!'],
 parried:['反击成功 · 冲刺就绪','Countered · Dash ready','反撃成功 · ダッシュ可能','반격 성공 · 돌진 준비 완료'],
 lanceRush:['横游避开红色冲刺路线','Swim out of the red lane','赤い進路から横に逃げよう','빨간 길을 벗어나세요'],
 squidVolley:['沿绿色箭头穿过两轮飞刺','Follow the green arrows past both volleys','緑の矢印で二連射を抜けよう','초록 화살표를 따라 두 차례의 가시를 피하세요'],
 mawPull:['逆流游动，向侧面冲刺','Fight the pull, then dash sideways','吸い込みに逆らい、横へダッシュ','흡입을 버티다가 옆으로 돌진하세요'],
 crownWave:['游进绿色缺口或冲过震波','Find a green gap or dash through the wave','緑の隙間へ泳ぐか、ダッシュで波を抜けよう','초록 틈으로 피하거나 돌진으로 파도를 뚫으세요']
});

const Guardian=(()=>{
 const {PI,min,max}=Math,TAU=PI*2;
 const attacks=['lanceRush','squidVolley','mawPull','crownWave'];
 function hint(s){
  const b=s.apex;
  if(Sea.canParry(s))return txt('parryNow');
  if(b.cast>0||b.burst>0||b.front)return txt(attacks[s.zone]);
  if(s.p.slow>0)return txt('toxin');
  if(s.danger>.46)return txt('danger');
  if(!s.p.pc&&!b.counters&&Sea.dist(s.p,b)<Sea.reach(s)+b.r)return txt('parryWait');
  return nameOf(b.k)+' · '+txt(b.guard?'dash':'nodes')
 }
 function line(c,col,w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 function arc(c,r,a,b,col,w){
  c.beginPath();c.arc(0,0,r,a,b);line(c,col,w)
 }
 function arrows(c,d,r,col){
  c.beginPath();
  for(let i=0;i<2;i++){
   const x=d-i*r*.87;
   c.moveTo(x-r*.52,-r*.64);c.lineTo(x,0);c.lineTo(x-r*.52,r*.64)
  }
  line(c,'#04172999',4.7);line(c,col,2.25)
 }
 function lane(c,angle,length,r,u){
  const half=r*.87+u*.7;
  c.save();c.rotate(angle);
  c.beginPath();c.moveTo(0,-half);c.arc(length,0,half,-PI/2,PI/2);c.lineTo(0,half);
  c.fillStyle='#ff365d30';c.fill();
  c.setLineDash([8,5]);line(c,'#ff879ecc',1.6);c.setLineDash([]);
  arrows(c,length,u,'#ff9baa');c.restore()
 }
 function darts(c,pattern,r,u,low,progress){
  for(const a of pattern.rays){
   c.save();c.rotate(a);
   c.beginPath();c.moveTo(r,0);c.lineTo(r+7*u,0);
   c.setLineDash([4,6]);line(c,'#ff99aaa0',1.5);c.setLineDash([]);
   const count=pattern.exit===undefined?1:2;
   for(let i=0;i<count;i++){
    const x=r+(1.1+1.28*i)*u;
    c.beginPath();c.moveTo(x+u*.64,0);c.lineTo(x-u*.21,-u*.22);c.lineTo(x-u*.21,u*.22);
    c.closePath();c.fillStyle='#ff5674';c.fill();line(c,'#ffd6cf',1)
   }
   c.restore()
  }
  if(pattern.exit!==undefined){
   c.save();c.rotate(pattern.exit);
   arc(c,r+3*u,-.32,.32,'#82ffaf',3);
   arrows(c,r+4.75*u,u,'#83ffaf');c.restore()
  }else if(!low){
   for(let i=0;i<6;i++){
    c.save();c.rotate(pattern.a+i*TAU/6);
    const radius=r+(1+6*(1-progress))*u;
    arc(c,radius,-.16,.16,'#ffd8bd95',1.8);c.restore()
   }
  }
 }
 function crown(c,pattern,r,u,active){
  c.save();c.rotate(pattern.a);
  const angle=PI/2-pattern.gap;
  for(let i=0;i<2;i++){
   arc(c,r,-angle,angle,'#ff4a6859',active?u*1.88:u*.58);
   arc(c,r,-angle,angle,'#ff7691',4);
   arc(c,r,-angle,angle,'#ffeed8',1.25);
   arc(c,r,angle,PI-angle,'#75ffa695',1.5);
   c.rotate(PI/2);
   arrows(c,r+.74*u,u,'#83ffaf');
   c.rotate(PI/2)
  }
  c.restore()
 }
 function cue(c,s,x,y,u){
  if(!Sea.canParry(s))return;
  const r=max(12,min(19,u*.72));
  c.save();c.translate(x,y-u*1.62-r);
  c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle='#063532';c.fill();line(c,'#78ffec',2);
  c.beginPath();c.arc(0,0,r*.18,0,TAU);c.fillStyle='#a5fff0';c.fill();
  for(let i=0;i<2;i++){
   arc(c,r*.43,-.86,.86,'#92ffe9',1.5);arc(c,r*.7,-.78,.78,'#92ffe9',1.6);c.rotate(PI)
  }
  c.restore()
 }
 function draw(c,s,X,Y,z,low){
  const b=s.apex,f=b.front;
  if(!f&&!(b.cast>0))return;
  const u=s.p.r*z,r=b.r*z;
  c.save();c.lineJoin='round';c.lineCap='round';
  if(f){
   c.translate(X(f),Y(f));crown(c,f,f.r*z,u,true)
  }else{
   const pattern=Sea.guardianPattern(s),parry=Sea.canParry(s),progress=1-b.cast/1.05;
   c.translate(X(b),Y(b));
   if(pattern.rush)lane(c,pattern.a,pattern.rush*z,r,u);
   if(pattern.rays?.length)darts(c,pattern,r,u,low,progress);
   if(pattern.gap)crown(c,pattern,r+3.5*u,u,false);
   arc(c,r*1.25,-PI/2,-PI/2+TAU*progress,parry?'#68ffed':'#ff8098',3)
  }
  c.restore()
 }
 return {draw,hint,cue}
})();
