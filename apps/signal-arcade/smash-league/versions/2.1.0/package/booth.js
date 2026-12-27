"use strict";
// Automatic commentary is opt-in and follows the host's actual permission state.
const Booth=(()=>{
  const host=globalThis.cove;
  const context=()=>host?.ui?.getContext?.()||{};
  const managed=()=>context().speechNarrationAvailable&&host?.supports?.('speech.read');
  const available=()=>Boolean(host?.supports?.('speech.setAutoplay')&&
    (managed()||host.supports?.('speech.speak'))&&host.speech?.stop);
  const on=()=>available()&&context().speechAutoplay===true;
  let changing=false,current=false,last=-100,failed=false;
  const speaking=()=>current||['preparing','playing'].includes(context().speechPlayback);
  function stop(){
    if(!speaking())return;
    current=false;
    host?.speech?.stop?.().catch(()=>{});
  }
  function notify(){
    if(!failed)Cabinet.message('Check local speech in Cove|请检查 Cove 的本地语音设置|Cove の音声設定を確認してください');
    failed=true;
  }
  async function toggle(){
    if(changing||!available())return;
    changing=true;failed=false;
    if(on())stop();
    try{await host.speech.setAutoplay({enabled:!on()})}catch{notify()}finally{changing=false}
  }
  async function say(line){
    if(!on()||speaking()||document.hidden||failed||Cabinet.ui.clock-last<3.4)return;
    const text=Cabinet.tr(line),i=Cabinet.ui.lang;
    current=true;last=Cabinet.ui.clock;
    try{
      const base={text,rate:1.12,autoplay:true,controls:'app'};
      if(managed()){
        if(context().speechBitcrusherAvailable)base.bitcrusher=.23;
        await host.speech.read({...base,language:['en','zh','ja'][i]})
      }else await host.speech.speak({...base,language:['en-US','zh-CN','ja-JP'][i]})
    }catch{notify()}finally{current=false}
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  const shouts=[
    'Red moon rising!|红月升起！|紅月が昇る！','Welcome to the ice age!|进入冰河时代！|氷河期の始まり！',
    'Straight through the defense!|直接击穿防线！|守りを貫いた！','Bring on the heavy armor!|重甲登场！|重装甲で突撃！',
    'Lightning strikes twice!|雷霆连击！|連続落雷！','Surf is up!|巨浪来了！|大波だ！',
    'Three against one!|三个打一个！|三対一だ！','Feel that pull!|谁能逃出磁场？|引き寄せられる！',
    'The street is on fire!|街道燃起来了！|通りが燃えている！','Now you see me!|猜猜我在哪？|こっちだ！',
    'Turn up the volume!|音量拉满！|音量を上げろ！','Five blades, one target!|五刃齐发！|五つの刃だ！',
    'The ground is melting!|地面融化了！|足元が溶けていく！','Laser grid online!|激光阵启动！|レーザー起動！','Place your bets!|赌局开始！|勝負だ！'
  ];
  return {available,on,speaking,stop,toggle,say,shouts};
})();
