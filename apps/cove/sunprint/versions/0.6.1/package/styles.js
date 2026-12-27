// The order of these keys is stable for saved editions and Chat layout drafts.
export const edges={plain:"Brush",rule:"Double rule",arch:"Arch",stamp:"Postage",oval:"Oval"}
export const mixes=[
 ["Midday","正午","blue","plain",270],["Snow letter","雪中信","slate","stamp",165],
 ["Garden gate","花园拱门","moss","arch",285],["Dusk portrait","暮色小像","plum","oval",360],
 ["Deep water","深水","teal","rule",405],["Old copper","旧铜","copper","stamp",315],
 ["Pale tide","浅潮","teal","plain",150],["Penny post","便士邮票","blue","stamp",330],
 ["Tea room","茶室","tea","rule",255],["Twilight","薄暮","violet","arch",225],
 ["Blueprint","蓝图","blue","rule",465],["Keepsake","留念","slate","oval",255]
]
// Render the border at output resolution. It never changes the source or hit map.
export function border(c,frame){
  if(!Object.hasOwn(edges,frame)||frame==="plain")return null
  const {width:w,height:h}=c.canvas
  const unit=Math.min(w,h)
  const a=w*.054,b=h*.055,x=w-a,y=h-b,g=unit*.015
  c.save()
  c.clearRect(0,0,w,h)
  c.fillStyle=c.strokeStyle="#fff"
  function path(d){
    c.beginPath()
    if(frame==="oval")c.ellipse(w/2,h/2,w/2-a-d,h/2-b-d,0,0,2*Math.PI)
    else if(frame==="arch"){
      const rise=Math.min((h-2*b)*.41,(w-2*a)*.51)
      c.moveTo(a+d,y-d)
      c.ellipse(w/2,b+rise,w/2-a-d,rise-d,0,Math.PI,2*Math.PI)
      c.lineTo(x-d,y-d)
      c.closePath()
    }else c.rect(a+d,b+d,x-a-2*d,y-b-2*d)
  }
  path(0);c.fill()
  c.globalCompositeOperation="destination-out"
  if(frame==="stamp"){
    const pitch=unit*.05
    const punch=(l,r,f)=>{
      const n=Math.round((r-l)/pitch)
      for(let j=0;j<=n;j++){
        const [u,v]=f(l+(r-l)*j/n)
        c.beginPath();c.arc(u,v,unit*.013,0,Math.PI*2);c.fill()
      }
    }
    for(const X of [a,x])punch(b,y,v=>[X,v])
    for(const Y of [b,y])punch(a,x,u=>[u,Y])
  }
  c.lineWidth=Math.max(.8,unit*.004)
  path(g*(frame==="stamp"?1.6:1));c.stroke()
  if(frame==="rule"){path(1.65*g);c.stroke()}
  c.restore()
  return c.getImageData(0,0,w,h).data
}
