import { rivers } from './magma.js';
import { basins, vent } from './peninsula.js';

// Keep the molten channels on the terrain itself, so that LOD transitions
// and the very steep outer cone never pull a river away from its bed.
export const lavaPaint = `
float channel(vec2 d,float r,float heading,float spread,float limit,float bend) {
  vec2 axis=vec2(sin(heading),cos(heading));
  float s=dot(d,axis);
  float delta=dot(d,vec2(axis.y,-axis.x));
  float offset=sin(s*.028+bend)*6.3+sin(s*.071+2.*bend)*2.4+sin(s*.012+bend)*.039*s;
  float shape=abs(delta+offset)/spread;
  return shape+max(0.,-s)*.35+max(0.,r-limit)*.13;
}
vec3 geothermal(vec3 pos, vec3 rock, float t, float dist, float fleck, vec2 uv) {
  vec2 q=uv;
  float r=50.;
  ${basins.map(([x, z, w, h]) => 'r=min(r,length((q-vec2(' + x + '.,' + z + '.))/vec2(' + w + '.,' + h + '.)));').join('\n  ')}
  float broad=texture2D(grain,pos.xz*.00116).r-.5;
  float fine=texture2D(grain,pos.xz*.037).r-.5;
  float edge=r+.49*broad+fine*.23+fleck*.06+.18*(texture2D(grain,pos.xz*.007).g-.5);
  float stain=sin(66.*edge+sin(14.*edge)*2.+fine*3.);
  vec3 salt=mix(vec3(.76,.58,.33),vec3(.98,.94,.75),smoothstep(.87,1.11,edge));
  salt+=vec3(.062,.085,.095)*stain+.23*fine+.10*fleck;
  vec3 oxide=mix(vec3(.70,.34,.13),vec3(.99,.72,.20),smoothstep(.72,.92,edge));
  salt=mix(oxide+.10*stain,salt,smoothstep(.87,.94,edge+.018*stain));
  vec3 calcite=mix(vec3(.55,.85,.56),vec3(.99,.985,.88),smoothstep(.68,.83,edge));
  salt=mix(calcite+.06*stain,salt,smoothstep(.755,.82,edge+.016*stain));
  float wave=texture2D(grain,pos.xz*vec2(.012,.044)+vec2(.005,-.006)*t).r;
  float shine=texture2D(grain,pos.xz*vec2(.04,.103)+vec2(-.008,.004)*t+wave*.009).g;
  vec3 water=mix(vec3(.022,.31,.55),vec3(.035,.865,.885),smoothstep(.15,.61,edge));
  water=mix(water,vec3(.84,1.,.97),smoothstep(.52,.80,edge));
  float crest=sin(62.*edge-t*1.7+wave*4.);
  float ripple=sin(74.*r-t*3.1+wave*3.);
  water+=vec3(.24,.36,.32)*smoothstep(.72,.98,ripple)*(1.-smoothstep(.27,.72,r))*smoothstep(.22,.61,shine);
  water+=.15*(wave-.5)+.23*(shine-.48)+.045*crest;
  water+=.41*smoothstep(.705,.766,shine+.03*crest)+.23*smoothstep(.78,.83,shine+.15*wave);
  vec3 pool=mix(water,salt,smoothstep(.738,.78,edge+.012*crest));
  return mix(pool,rock,smoothstep(1.09,1.53,edge));
}
vec3 earthFire(vec3 pos,vec3 nrm,vec3 background,float mask,float sunlit,float fleck,float chips,float path,float t,float dist){
  vec2 xy=pos.xz-vec2(${vent[0]}.,${vent[1]}.);
  vec2 d=vec2(dot(xy,vec2(.8,.6)),dot(xy,vec2(-.6,.8)));
  vec2 uv=vec2(1250.-d.y,d.x);
  float r=length(d);
  float land=texture2D(grain,pos.xz*.00064).r-.5;
  float rib=texture2D(grain,pos.xz*.0036+vec2(pos.y*.0007,.0)).g-.5;
  float ridge=abs(fract(pos.y*.088+rib*1.39+land*4.+.05*chips)-.5);
  vec2 st=pos.xz+vec2(.45,.21)*pos.y;
  vec3 grainy=texture2D(grain,st*.24).rgb-.5;
  float bits=grainy.r*.59+grainy.b*.39+.14*(texture2D(grain,st*.63).a-.5);
  float slope=1.-nrm.y;
  float key=dot(nrm,normalize(vec3(-.68,.70,.17)))+.31*land+.4*rib;
  float side=smoothstep(.49,.60,key)*.52+smoothstep(.73,.83,key)*.48;
  vec3 ash=mix(vec3(.105,.105,.163),vec3(.302,.245,.271),side);
  vec3 rust=mix(vec3(.255,.116,.145),vec3(.569,.277,.179),side);
  vec3 rock=mix(ash,rust,.12+.82*smoothstep(.03,.31,land+.59*rib+.2*chips+.06*fleck));
  rock*=1.+.20*chips+.26*fleck+.68*land+.46*rib;
  rock+=(smoothstep(.35,.46,ridge)-.42)*vec3(.039,.029,.027)*(.4+1.4*slope);
  rock=mix(rock,vec3(.56,.43,.32),smoothstep(.36,.45,rib+.46*fleck)*side);
  float moss=(1.-smoothstep(102.,172.,pos.y))*smoothstep(-.018,.22,land+.7*rib+.12*chips);
  moss*=smoothstep(.72,.91,nrm.y)*smoothstep(38.,60.,pos.y);
  rock=mix(rock,mix(vec3(.35,.383,.16),vec3(.693,.703,.305),side)+.07*chips+.12*fleck,.9*moss);
  rock=mix(rock,vec3(.69,.489,.34)+.12*fleck+.1*chips,.57*path);
  if(uv.x<769.&&uv.x>432.&&abs(uv.y-120.)<119.){
    float warm=(1.-smoothstep(.57,1.04,length((uv-vec2(589.,124.))/vec2(158.,99.))+.47*land))*smoothstep(.63,.91,nrm.y);
    vec3 tuff=mix(vec3(.592,.323,.182),vec3(.926,.773,.454),.47+.26*chips+.19*side+.6*land+rib);
    rock=geothermal(pos,mix(rock,tuff+.1*fleck,warm),t,dist,fleck,uv);
  }
  if(uv.x>480. && uv.x<722. && uv.y<92.) {
    float range=length((uv-vec2(603.,-33.))/vec2(111.,116.));
    float folds=pos.y*.092+uv.y*.026+uv.x*.034+land*2.1+rib*.74+.15*chips+.17*sin(uv.x*.06+pos.y*.024);
    float seam=fract(folds*.22);
    vec3 hue=mix(vec3(.412,.188,.205),vec3(.83,.365,.165),smoothstep(.015,.32,seam));
    hue=mix(hue,vec3(1.,.718,.311),smoothstep(.29,.345,seam));
    hue=mix(hue,vec3(.81,.849,.701),smoothstep(.45,.48,seam));
    hue=mix(hue,vec3(.289,.435,.47),smoothstep(.54,.66,seam));
    hue=mix(hue,vec3(.371,.215,.265),smoothstep(.84,1.,seam));
    hue*=.58+.39*side+.43*chips+.16*fleck+.12*grainy.g+.11*sin(folds*15.);
    rock=mix(rock,hue,(1.-smoothstep(.61,1.02,range))*smoothstep(97.,113.,pos.y));
  }
  float beach=1.-smoothstep(29.,43.,pos.y+land*4.+rib*1.76);
  rock=mix(rock,vec3(.089,.113,.153)+.13*side+.12*grainy.g,beach);
  rock+=vec3(1.,.88,.82)*(.114*bits+.069*(smoothstep(.19,.24,bits)-.23))*(1.-smoothstep(40.,116.,dist));
  rock*=.68+.32*sunlit;
  if(pos.y<29. && mask>.14) {
    vec2 fetch=uv+4.*vec2(land,rib);
    float w=texture2D(grain,fetch*vec2(.006,.011)+t*vec2(.0008,-.0027)).r;
    float capped=texture2D(grain,fetch*vec2(.012,.042)+w*.019+t*vec2(.002,.004)).g;
    float lace=texture2D(grain,uv*vec2(.031,.091)+rib*.034+w*.027+t*.006).b;
    float foam=sin((pos.y-29.)*1.45+6.5*w-t*1.73+7.*capped+2.*lace);
    float deep=smoothstep(.0,14.,29.-pos.y+2.*w);
    rock=mix(vec3(.143,.762,.767),vec3(.042,.26,.469),deep);
    rock+=vec3(.21,.3,.27)*(w+capped+lace*.79-1.36);
    vec2 foot=vec2(abs(uv.x-747.)-33.,uv.y-343.);
    float wash=length(foot*vec2(.83,1.36))+w*6.+capped*5.;
    rock*=.55+.45*smoothstep(22.,53.,wash);
    float crest=smoothstep(.7,.95,foam)*smoothstep(.27,.73,capped);
    rock=mix(rock,vec3(.90,.995,1.),min(1.,.94*smoothstep(27.2,29.,pos.y+1.84*capped-.5)+crest*(1.-deep*.82)));
    rock+=vec3(.56,.65,.63)*smoothstep(.72,.83,capped+.22*lace);
    rock=mix(rock,vec3(.78,.99,1.),(1.-smoothstep(18.,36.,wash))*smoothstep(.07,.41,foam+.21*lace));
  }
  if(r<650.&&pos.y>29.){
    float flow=1000.;
    ${rivers.map(row => 'flow=min(flow,channel(d,r,'+row.map(n=>n.toFixed(2)).join(',')+'));').join('\n    ')}
    float split=abs(dot(d,vec2(.96,.28))+sin(r*.035)*5.-3.);
    flow=min(flow,split/4.1+max(0.,180.-r)*.06+max(0.,r-374.)*.11+max(-d.y,0.));
    vec2 scroll=vec2(r*.0064-t*.016,pos.y*.006+t*.011);
    float churn=texture2D(grain,scroll+xy*.004).r-.5;
    float crust=texture2D(grain,xy*.032+scroll*1.3+vec2(churn*.018)).r-.5;
    // Keep the boundary still even as the rock skin breaks and drifts.
    float rim=length(uv-vec2(1145.,27.));
    float court=length(uv-vec2(1248.,37.));
    float maskEdge=max(1.-smoothstep(21.67,22.,rim),1.-smoothstep(21.64,22.,court));
    if (uv.x>1161. && uv.x<1217.) {
      float stair=uv.x-1162.;
      float edge=abs(uv.y-28.-7.*smoothstep(0.,48.,stair));
      float tile=fract(stair*(46./54.));
      float cover=(1.-smoothstep(3.5,4.1,edge+.47*rib))*smoothstep(.0,1.,stair)*(1.-smoothstep(50.,54.,stair));
      vec3 stone=mix(vec3(.104,.099,.177),vec3(.285,.249,.309),smoothstep(.06,.17,tile));
      stone*=1.+.24*step(.78,tile)+grainy.r*.48+fleck*.29;
      stone=mix(stone,vec3(.78,.429,.158),smoothstep(3.08,3.18,edge));
      rock=mix(rock,stone,cover);
      maskEdge=max(maskEdge,(1.-smoothstep(4.02,4.22,edge))*smoothstep(-.08,.08,stair)*(1.-smoothstep(52.9,53.1,stair)));
    }
    float throat=(1.-smoothstep(81.6,82.4,r))*(1.-smoothstep(464.2,465.8,pos.y));
    float hot=max(throat,1.-smoothstep(.89,.99,flow))*(1.-maskEdge);
    float heat=max(throat,1.-smoothstep(.84,3.12,flow+land*.95+.43*rib))*(1.-maskEdge);
    if (court<22.) {
      float ring=fract(court*.68);
      float cracks=abs(fract(atan(uv.y-37.,uv.x-1248.)*5.093+.5*floor(court*.68))-.5);
      float grit=grainy.g*.53+.155*chips+fleck*.28+.079*sin(court*17.);
      vec3 tile=mix(vec3(.214,.196,.254),vec3(.483,.403,.355),.42+grit);
      tile*=.59+.41*smoothstep(.018,.076,min(ring,cracks+.24*step(court,3.)));
      tile=mix(tile,vec3(.99,.594,.208),1.-smoothstep(.043,.094,min(abs(court-6.),abs(court-13.5))));
      rock=mix(rock,tile*(.61+.39*sunlit),1.-smoothstep(16.7,21.83,court+.76*chips));
    }
    vec3 coals=mix(vec3(1.,.135,.026),vec3(1.,.67,.061),smoothstep(-.23,.27,.45*hot-.28+churn+crust));
    coals=mix(coals,vec3(1.,.985,.59),smoothstep(.18,.35,crust+churn+.065*fleck+.1*hot));
    vec2 bed=vec2(xy.x+.52*pos.y,xy.y-.63*pos.y);
    float eddy=texture2D(grain,bed*.055+scroll*.77+.036*vec2(crust,churn)).g-.5;
    float plates=texture2D(grain,bed*.125+.4*scroll+eddy*.017).b-.5;
    float chilled=crust+.54*churn-.06*hot+.09*throat+eddy*.54+plates*.32;
    coals*=.92+.43*eddy+.23*plates;
    float cooled=smoothstep(.106,.19,chilled);
    coals=mix(coals,vec3(.173,.061,.071)+.21*plates,cooled);
    coals+=vec3(1.,.29,.035)*smoothstep(.175,.19,chilled)*(1.-smoothstep(.192,.22,chilled));
    float fractures=smoothstep(.165,.21,crust+.44*rib-.11*land);
    rock+=vec3(.52,.076,.009)*heat*heat+vec3(.42,.095,.008)*heat*fractures;
    rock=mix(rock,coals,hot*smoothstep(29.7,30.5,pos.y));
    rock+=vec3(.16,.037,.012)*smoothstep(385.,526.,pos.y)*(.77+.15*sin(t*2.));
  }
  float air=1.-exp(-dist*.00056);
  vec3 shaded=mix(rock,vec3(.51,.677,.855),air*mix(.78,.41,smoothstep(50.,329.,pos.y)));
  shaded=mix(shaded,vec3(.79,.918,.998),smoothstep(1720.,2520.,dist));
  return mix(background,shaded,smoothstep(.22,.95,mask+land*.18));
}
`;
