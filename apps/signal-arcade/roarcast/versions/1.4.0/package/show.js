// Cut from the arena to an illustrated manga close-up only for a combo strike.
const Show = (() => {
  const frame=document.getElementById('cutin');
  const panel=frame.querySelector('.splash');
  const actor=panel.querySelector('.closeup');
  const title=panel.querySelector('strong'),move=panel.querySelector('small');
  const desk=document.getElementById('desk');
  let active,closing;
  function words(){
    if(!active)return;
    title.textContent=L10n.voice('combo');
    move.textContent=L10n.name(active.i)+'  /  '+L10n.t(Roar.cards[active.id].name);
  }
  function clear(){
    active=null;
    document.querySelectorAll('.ace,.shard').forEach(item=>item.remove());
    clearTimeout(closing);
    frame.className='';
    panel.getAnimations({subtree:true}).forEach(anim=>anim.cancel());
  }
  function combo(i,id){
    if(Stage.reduce() || document.hidden)return;
    clear(); active={i,id}; words();
    frame.dataset.actor=L10n.role(i);
    const rare=L10n.role(i)>=3;
    actor.style.backgroundImage=rare?'var(--sheet'+L10n.role(i)+')':'';
    actor.style.backgroundSize=rare?'400% auto':'';
    actor.style.backgroundPosition=rare?'0% 9%':'';
    frame.className='strike';
    panel.animate([
      {translate:'-120% 2%',offset:0},{translate:'0 0',offset:.17},
      {translate:'3% 0',offset:.82},{translate:'120% -4%'}
    ],{duration:635,fill:'both',easing:'linear'});
    if(!rare)actor.animate([{backgroundPositionX:'10%'},{backgroundPositionX:'90%'}],{duration:630,easing:'ease-out'});
    closing=setTimeout(clear,645);
  }
  function charge(bonus) {
    if(!bonus || Stage.reduce())return;
    const node=document.querySelector('#slot1');
    node.animate([{filter:'brightness(1)'},{filter:'brightness(1.85)',scale:1.07},{filter:'brightness(1)',scale:1}],{duration:450});
    const bounds=node.getBoundingClientRect();
    for(let i=0;i<15;i++){
      const p=document.createElement('i');
      p.className='shard';
      const a=i*2.4;
      p.style.left=bounds.left+bounds.width*(.5+.38*Math.sin(a))+'px';
      p.style.top=bounds.top+bounds.height*.5+'px';
      document.body.appendChild(p);
      const size=.7+Math.random()*.7;
      const run=p.animate([{opacity:0,scale:0},{opacity:1,scale:size,offset:.22},{opacity:0,translate:Math.cos(a)*56+'px '+Math.sin(a)*(50+30*Math.random())+'px',rotate:'130deg',scale:.3}],{duration:470,delay:i*14,easing:'ease-out',fill:'both'});
      run.onfinish=()=>p.remove();
    }
  }
  function deal(slot,id,pos) {
    if(Stage.reduce()||!id||document.hidden)return;
    const rect=slot.getBoundingClientRect(), arena=frame.getBoundingClientRect();
    const from=[rect.x+rect.width*.5,rect.y+rect.height*.5];
    const to=[arena.x+arena.width/6,arena.y+arena.height*Stage.point(0)[1]];
    const width=Math.min(130,arena.width*.136,arena.height*.32);
    // An illustrated card spins out of the queue and dissolves into the fighter.
    for(let j=0;j<3;j++){
      const front=j===2;
      const node=document.createElement('span');
      node.className='ace'+(front?' face':'');
      node.setAttribute('aria-hidden','true');
      node.style.cssText=`--pos:${pos};--color:${j?'#5befff':'#ffdc38'};left:${from[0]}px;top:${from[1]}px;width:${width}px`;
      if(front&&slot.style.getPropertyValue('--element')){
        node.style.backgroundImage='var(--elements)';
        node.style.backgroundSize='405% 405%';node.style.backgroundPosition=slot.style.getPropertyValue('--pos');
      }else if(front&&slot.style.getPropertyValue('--panel')){
        node.style.backgroundImage='var(--deckart)';
        node.style.backgroundSize='402% 402%';node.style.backgroundPosition=slot.style.getPropertyValue('--pos');
      }else if(front&&slot.style.getPropertyValue('--sig')){
        node.style.backgroundImage=slot.style.getPropertyValue('--sig');
        node.style.backgroundSize='400% 300%';node.style.backgroundPosition='100% 100%';
      }
      document.body.append(node);
      const x=to[0]-from[0], y=to[1]-from[1];
      const anim=node.animate([
        {opacity:0,transform:'rotate(15deg) scale(.22)'},
        {opacity:front?1:.5,transform:`translate(${x*.25}px, ${y*.59}px) rotate(-20deg) scale(.94)`,offset:.3},
        {opacity:front?1:.31,transform:`translate(${x*.71}px, ${y*1.10}px) rotate(-12deg) scale(1.07)`,offset:.65},
        {opacity:0,transform:`translate(${x}px, ${y}px) rotate(17deg) scale(.27)`}
      ],{duration:455,delay:(2-j)*28,fill:'both',easing:'ease-out'});
      anim.onfinish=anim.oncancel=()=>node.remove();
    }
  }
  function turn(board){
    if(Stage.reduce())return;
    const badge=document.querySelector('.round');
    badge.animate([{translate:'-50% -95%'},{translate:'-50% 5%',offset:.65},{translate:'-50% 0'}],{duration:365,easing:'ease-out'});
    Impact.opening(Stage.point(board.air));
  }
  function cut(){
    if(Stage.reduce())return;
    const el=desk.querySelector('#control');
    el.animate([{filter:'brightness(1.55)',translate:'0 8px'},{filter:'brightness(1)',translate:'0 0'}],{duration:380,easing:'ease-out'});
    const items=desk.querySelectorAll('.move:not(.chosen)');
    [...items].forEach((card,i)=>card.animate([{translate:'0 0'},{translate:'0 -7%'},{translate:'0 0'}],{duration:390,delay:i*74}));
  }
  window.addEventListener('roarlanguage',words);
  return {clear,combo,charge,deal,turn,cut};
})();
