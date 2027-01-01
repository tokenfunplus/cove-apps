// The same film-grain texture as the valley, sampled at field and pebble
// scales. Keep the branches local: the pasture does not sample any of them.
export const frontierPaint = `
vec3 farCountry(vec3 p,vec3 n,vec3 prev,float light,float t,float dist){
  vec2 cell=floor((p.xz-vec2(885.,-255.))/730.);
  vec2 q=p.xz-vec2(1250.,110.)-730.*cell;
  int id=int(cell.x+4.*cell.y);
  float w=1.-smoothstep(229.,364.,max(abs(q.x),abs(q.y)));
  if(p.x<0.){
    q=p.xz+vec2(1940.,560.);
    id=8;
    if(length(q)>221.){q=p.xz+vec2(2380.,193.);id=9;}
    w=1.-smoothstep(137.,id==8?220.:183.,length(q));
  }
  if(w<=.001)return prev;
  vec2 uv=p.xz+p.y*vec2(.59,.427);
  vec3 d=texture2D(grain,uv*.0033).rgb-.5;
  vec3 a=texture2D(grain,uv*.018+d.gr*.026).rgb-.5;
  vec3 b=texture2D(grain,uv*.136+a.rg*.018).rgb-.5;
  float rough=d.g+.48*a.r+.19*b.b;
  float slope=n.y+.22*a.b+.21*d.r;
  float l=dot(n,normalize(vec3(-.61,.72,.25)))+.25*rough;
  float key=.62+.22*smoothstep(.07,.18,l)+.16*smoothstep(.51,.55,l);
  float seam=p.y*.19+2.6*d.r+.55*a.b+.19*b.r;
  float layers=fract(seam+.23*sin(seam*6.));
  float r=length(q);
  vec3 c=vec3(.5);
  if(id==0||id==3){
    vec3 chalk=mix(vec3(.21,.26,.337),vec3(.691,.601,.484),.56+rough+.21*sin(seam));
    chalk*=.83+.23*smoothstep(.017,.087,layers);
    vec3 moss=mix(vec3(.106,.362,.218),vec3(.692,.814,.205),.49+d.b+.53*a.r);
    if(id==3){
      chalk=mix(vec3(.126,.264,.309),vec3(.533,.715,.72),.62+rough+.12*sin(p.x*1.34+seam));
      moss*=vec3(.52,.84,.79);
    }
    c=mix(chalk,moss,smoothstep(.35,.81,slope));
    if(id==0){
      float bnk=abs(q.y-18.*sin(-q.x*.017)-11.*cos(q.x*.043)+5.*sin(q.x*.09)+5.*d.g);
      float foam=texture2D(grain,p.xz*vec2(.01,.094)+vec2(-t*.036,t*.007)).g;
      float sw=sin(bnk*6.+foam*11.-t*2.);
      vec3 pool=mix(vec3(.046,.34,.432),vec3(.38,.868,.824),.16+bnk*.103+foam*.34);
      pool+=vec3(.71,.84,.75)*smoothstep(.69,.85,foam+.13*sw);
      c=mix(c,vec3(.83,.7,.504)+rough*.27,1.-smoothstep(5.,12.,bnk));
      c=mix(c,pool,1.-smoothstep(4.,5.1,bnk+.28*sw));
    }
  }else if(id==1){
    c=mix(vec3(.156,.556,.429),vec3(.774,.88,.304),.49+.83*d.r+.44*a.g);
    c=mix(c,vec3(.936,.796,.556)+a.r*.2,1.-smoothstep(96.8,98.5,p.y+rough*1.28));
    c=mix(vec3(.265,.352,.451)+.28*rough,c,smoothstep(.46,.86,slope));
    c=mix(c,vec3(.889,.931,1.),smoothstep(204.,261.,p.y+rough*59.+slope*20.));
    c=mix(c,vec3(1.,.516,.722),smoothstep(.192,.279,a.g+.31*b.b)*smoothstep(.68,.88,n.y));
  }else if(id==2){
    c=mix(vec3(.139,.157,.222),vec3(.378,.463,.484),.5+rough+.15*sin(seam));
    c=mix(c,vec3(.325,.631,.214)+d.g*.36,smoothstep(.57,.89,slope));
    c=mix(c,vec3(.086,.501,.532),1.-smoothstep(80.1,82.,p.y));
  }else if(id==4){
    float cracks=abs(fract(q.x*.013+d.r*.83+a.g*.11)-.5);
    c=mix(vec3(.084,.381,.648),vec3(.701,.904,.997),.38+rough*.45+slope*.46);
    c+=.28*(1.-smoothstep(.0,.012,cracks))+.041*sin(q.y*.74+4.*d.b+9.*a.g+2.1*b.r);
    c=mix(c,vec3(.98,.991,1.),smoothstep(.77,.98,slope+.19*a.g)*smoothstep(131.,138.,p.y+6.*rough));
  }else if(id==5){
    float ripples=sin(uv.y*26.+9.*sin(q.x*.3)+12.*a.g+.93*b.r);
    c=mix(vec3(.815,.318,.121),vec3(1.,.834,.423),.57+.77*d.g+.23*a.b);
    c+=.041*ripples*(1.-smoothstep(16.,42.,dist))+.041*sin(q.y*1.37+6.*d.g+19.*a.r);
    c=mix(vec3(.672,.263,.207),c,smoothstep(-.28,.42,l));
  }else if(id==6){
    float edge=length(vec2(.82*(q.x+21.*sin(.023*q.y)),q.y+98.))+4.*sin(.071*q.x)+2.*cos(.038*q.x+.049*q.y);
    float ledge=mod(edge,27.);
    float salt=smoothstep(17.,23.,ledge+rough*3.)+1.-smoothstep(1.,6.,ledge);
    float fleck=texture2D(grain,q*.082+vec2(.007,.017)*t).g;
    c=mix(vec3(.043,.612,.685),vec3(.612,.987,.862),.24+.61*salt+.42*d.b+.44*fleck);
    c+=.54*smoothstep(.709,.759,fleck+.11*sin(ledge*5.-t*1.6));
    vec3 rock=mix(vec3(.828,.636,.431),vec3(1.,1.,.98),.69+.56*rough);
    c=mix(c,rock,clamp(salt+1.-smoothstep(.65,.9,n.y)+smoothstep(260.,278.,edge)+smoothstep(114.,131.,abs(q.x)),0.,1.));
  }else if(id==7){
    float fracture=abs(fract(atan(q.y,q.x)*4.46+.43*d.b+.086*a.g+.05*sin(.22*r))-.5);
    c=mix(vec3(.108,.078,.203),vec3(.428,.345,.531),.5+rough+.18*sin(seam));
    c+=vec3(.143,.675,.991)*(.68+.25*sin(.17*r+t))*(1.-smoothstep(.0,.034,fracture))*(1.-smoothstep(87.,174.,r));
    c+=vec3(.323,.17,.682)*(1.-smoothstep(0.,114.,r));
    c+=vec3(.58,.79,.97)*smoothstep(.88,.975,fract(r*.057+d.g*.22))*smoothstep(46.,62.,r)*(1.-smoothstep(68.,77.,r));
  }else{
    c=mix(vec3(.95,.773,.558),vec3(1.,.939,.789),.53+rough);
    c=mix(c,vec3(.152,.499,.281)+rough*.36,smoothstep(4.,12.,p.y+rough*4.));
    if(id==9 && p.y>0.){
      // Salt grass takes the sheltered banks, leaving a sand track
      // around the crest, an open campsite and a path down to the reef.
      float track=abs(r-101.-2.*sin(.081*q.x)-1.4*sin(.097*q.y));
      float clearing=length((q-vec2(0.,97.))*vec2(.44,1.));
      float path=min(track,min(clearing-5.,q.y>0.?abs(q.x):99.));
      float bank=smoothstep(1.2,4.8,p.y+1.3*rough)*smoothstep(1.9,5.7,path+2.*rough);
      vec3 grass=mix(vec3(.124,.407,.253),vec3(.69,.779,.279),clamp(.51+.93*rough+.34*a.g,0.,1.));
      c=mix(c,grass,bank*smoothstep(-.42,.19,rough+.38*a.g)*.93);
      c+=.039*sin(8.1*r+4.2*a.g+1.3*b.r)*(1.-bank);
    }
    c=mix(vec3(.306,.245,.286)+.29*rough,c,smoothstep(.43,.82,slope));
    if(p.y<0.){
      float wave=texture2D(grain,uv*.035+vec2(t*.005,.017*t)+a.br*.068).r;
      c=mix(c,vec3(.12,.53,.51)+.18*a.g,.48);
      c+=vec3(.518,.971,.877)*(1.-smoothstep(.005,.038,abs(wave-.519)))*(.37+.47*b.r);
      c=mix(c,vec3(.012,.235,.332),smoothstep(9.,104.,dist));
    }
  }
  c*=key*(.74+.26*light)*(1.+.19*a.b+.11*b.r+.07*d.g);
  c=mix(c,vec3(.707,.843,.937),1.-exp(-dist*.00077));
  c=mix(c,vec3(.801,.916,.999),smoothstep(1670.,2420.,dist));
  return mix(prev,c,w);
}
`;
