// A single clock and a short-lived contact memory span the entire specimen.
// Interaction has no access to the microphone, camera, or the edit model.
(() => {
  "use strict";
  const {min,max,abs,sin,exp,hypot}=Math;
  const clamp=v=>min(1,max(0,v));
  function smooth(a,b,x){
    const u=clamp((x-a)/(b-a));
    return u*u*(3-2*u);
  }
  const follow=(v,target,rate,dt)=>v+(target-v)*(1-exp(-rate*dt));
  const bell=x=>exp(-x*x);
  const still=Object.freeze({x:0,y:0,watch:0,flinch:0,pulse:0,breath:0,drift:0});
  function create(){
    let x=0,y=0,px=0,py=0,active=false,hold=0,absent=0,flight=6,strength=0;
    let age=0,respiration=.3,beat=.66,cycle=0,period=1.37,second=.28,scale=.63;
    let agitation=0,impulse=0,sampleTime=-1,travel=0;
    const state={...still};
    function contact(u,v,seconds){
      if(!Number.isFinite(u+v+seconds))return;
      const dx=u-x,dy=v-y;
      if(active){
        const delta=hypot(dx,dy*.72);
        const interval=max(.005,seconds-sampleTime);
        // Integrate short strokes so a trackpad and a low-rate mouse cause
        // comparable reactions. Ignore sub-pixel noise and the initial entry.
        travel=travel*exp(-interval*15)+delta;
        const speed=max(travel*12,delta/interval);
        if(flight>1.04&&travel>.112&&speed>1.75){
          impulse=max(impulse,(.48+.52*state.watch)*smooth(1.75,4.25,speed));
        }
        if(hypot(u-px,v-py)>.048){hold=0;px=u;py=v}
      }else{
        px=u;py=v;hold=travel=0;
      }
      x=u;y=v;sampleTime=seconds;active=true;absent=0;
    }
    function leave(){
      active=false;travel=hold=impulse=0;
    }
    function forget(){
      leave();
      flight=6;agitation=strength=0;x=y=px=py=0;
      state.x=state.y=state.watch=state.flinch=0;
    }
    function step(dt,seed=0,level=0){
      if(dt<=0)return state;
      age+=dt;flight+=dt;
      if(active)hold+=dt;else absent+=dt;
      if(impulse>.06){
        flight=0;strength=impulse;impulse=0;
        agitation=max(agitation,strength);
      }
      agitation*=exp(-dt*1.22);
      const snap=smooth(.018,.105,flight)*exp(-3.6*max(0,flight-.105));
      state.flinch=clamp(strength*(snap+.23*bell((flight-.36)*13)));
      const threshold=.42+.11*sin(seed+.53*age);
      const watching=active?smooth(threshold,threshold+.31,hold)*smooth(.27,.88,flight):0;
      const intent=watching*(1-.47*smooth(5.2,9.8,hold));
      state.watch=follow(state.watch,intent,intent>state.watch?3.3:active?1.9:2.65,dt);
      // Hold the previous orientation during the involuntary recoil.
      const brake=max(state.flinch,strength*(1-smooth(.04,.13,flight)));
      const rate=(1.9+state.watch*3.8)*(1-.94*smooth(0,.48,brake));
      const gaze=active?1:1-smooth(.1,1.35,absent);
      state.x=follow(state.x,x*gaze,rate,dt);
      state.y=follow(state.y,y*gaze,rate,dt);
      beat+=dt*(1+.42*agitation+.18*level);
      if(beat>=period){
        beat-=period;cycle++;
        const q=sin(cycle*21.379+seed*.11),v=sin(cycle*3.81+.8*q);
        period=1.46+.41*q+.23*v+(q<-.72?.94:0);
        second=.22+.062*v;
        scale=.68+.18*v+.12*q;
      }
      state.pulse=clamp(scale*(bell((beat-.12)/.089)+.56*bell((beat-.12-second)/.12))+
        .31*agitation+.12*level);
      // A newly perceived presence arrests the long exhale for a moment.
      const arrest=active?bell((hold-threshold-.18)*3.8):0;
      respiration+=dt*(.94+.31*sin(age*.52)+.25*agitation)*(1-.90*arrest);
      state.breath=sin(respiration+.21*sin(.47*respiration));
      state.drift=.61*sin(.426*age+.55*sin(.79*age))+.39*sin(.76*age+.73);
      return state;
    }
    return {contact,leave,forget,step};
  }
  globalThis.PauseAwareness={create,still};
})();
