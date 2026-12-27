import {copy as put,attr} from './locale.js'
// A deliberate press starts playback. Leaving the view never schedules a restart.
export function radio(notice){
  const controls=Array.from(document.querySelectorAll('[data-music-toggle]'))
  const title='Dusk at the Counter'
  let track=null,cycle=0
  function state(playing,busy=false){
    for(const control of controls){
      control.setAttribute('aria-pressed',String(playing))
      control.setAttribute('aria-busy',String(busy))
      attr(control,'aria-label','Music · '+title+' · '+(busy?'Loading':playing?'Pause':'Play'))
      attr(control,'title','Music · '+title+' · '+(busy?'Loading':playing?'Pause':'Play'))
      put(control.querySelector('small'),busy?'…':playing?'On':'Off')
    }
  }
  function stop(){
    cycle++
    track?.pause()
    state(false)
  }
  async function toggle(){
    if(track&&!track.paused){stop();return}
    const id=++cycle
    if(!track){
      track=new Audio('theme.mp3')
      track.hidden=true
      document.body.append(track)
      track.volume=.18
      track.loop=true
      const source=track
      source.addEventListener('pause',()=>{if(source===track&&source.paused)state(false)})
      source.addEventListener('error',()=>{
        if(source!==track||!source.error)return
        stop()
        source.remove()
        track=null
        notice('Music unavailable. Tap Music to retry.')
      })
    }
    state(false,true)
    try{
      await track.play()
      if(id!==cycle)return
      if(document.hidden||track.paused){stop();return}
      state(true)
      notice('Now playing · '+title)
    }catch{
      if(cycle===id){stop();notice('Music could not start. Check audio access and try again.')}
    }
  }
  for(const control of controls)control.onclick=toggle
  state(false)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  document.addEventListener('freeze',stop)
  window.addEventListener('pagehide',stop)
}
