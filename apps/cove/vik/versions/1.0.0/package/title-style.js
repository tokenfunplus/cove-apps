export default `

/* Vik's title and trail guide share one panorama, sized independently of the 3D viewport. */
#loading.valleyTitle {
  --parchment:#fff5d8;
  --sun:#ffe09a;
  --sea:#113749;
  z-index:8;
  display:block;
  --horizon-x:61%;
  --horizon-y:46%;
  --veil:linear-gradient(90deg, #031f32aa, #082c477c 22%, #1329520a 54%,transparent 72%);
  background:var(--vik-scenery,radial-gradient(ellipse at 72% 42%,#31597b,#102644)) var(--horizon-x) var(--horizon-y) / cover no-repeat,#215771;
  isolation:isolate;
  color:var(--parchment);
  overflow:hidden;
}
.atTitle #loading.valleyTitle { pointer-events:none }
.atTitle #view {cursor:pointer}
.atTitle #hud {opacity:0;transition:none}
.titleGuide #loading {pointer-events:none}
.titleGuide #shade {z-index:10;backdrop-filter:blur(11px);background:#071f3278}
.valleyTitle .titleWind{
  position:absolute;
  z-index:-2;
  pointer-events:none;
  width:max(100vw,calc(100vh * 1672 / 941));
  height:max(100vh,calc(100vw * 941 / 1672));
  left:var(--horizon-x);
  top:var(--horizon-y);
  transform:translate(calc(-1 * var(--horizon-x)),calc(-1 * var(--horizon-y)));
}
.valleyTitle:before {
  content:'';
  position:absolute;
  inset:0;
  z-index:-1;
  background:var(--veil),linear-gradient(0deg,#051f2a47,transparent 27%,transparent 81%,#0e2c411c);
}
#loading .trailStart {
  position:absolute;
  width:clamp(282px,min(29vw,54vh),530px);
  left:clamp(178px,23.8%,31vw);
  top:49%;
  text-align:center;
  transform:translate(-50%,-50%);
}
#loading svg.peakMark {
  width:100%;
  height:auto;
  color:#ffdc91;
  filter:drop-shadow(0 2px 2px #14334563) drop-shadow(0 6px 22px #04284652);
}
#loading .playMenu, #loading .startStatus{
  width:100%;
  position:relative;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:end;
  gap:13px;
  margin-top:clamp(24px,5.6vh,77px);
  padding-top:15px;
}
#loading .startStatus{
  min-height:116px;
  justify-content:center;
}
#loading .startStatus span {
  color:var(--parchment);
  text-shadow:0 1px 6px #001e31;
  letter-spacing:.065em;
  line-height:1.5;
  max-width:100%;
}
#loading .startStatus i {
  width:142px;
  height:2px;
  background:#fbf4cd38;
  overflow:hidden;
}
#loading .startStatus i:after {
  display:block;
  content:'';
  width:100%;
  height:2px;
  background:linear-gradient(90deg,transparent,#ffe9ac 50%,transparent);
  animation:trailSun 1.35s ease-in-out infinite;
}
@keyframes trailSun {from{transform:translateX(-100%)}to{transform:translateX(100%)}}
#loading .lastCamp{
  position:absolute;
  bottom:calc(100% - 2px);
  color:#fff8e1;
  display:flex;
  gap:7px;
  align-items:center;
  text-shadow:0 1px 5px #042538;
  max-width:95%;
}
#loading .lastCamp svg{height:19px;width:19px;flex:none;color:var(--sun)}
#loading .lastCamp b{
  font:550 clamp(13px,1vw,16px)/1.5 system-ui,sans-serif;
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
  letter-spacing:.025em;
}
#startTrip {
  color:#11384a;
  background:linear-gradient(180deg,#fff8d9 0%,#ffedbd 52%,#ffd992 100%);
  font:600 clamp(20px,min(1.65vw,3.2vh),30px)/1.2 Georgia,'Songti SC','Hiragino Mincho ProN',serif;
  display:flex;
  align-items:center;
  justify-content:space-between;
  width:84%;
  padding:0 8%;
  min-height:clamp(52px,7vh,73px);
  clip-path:polygon(12px 0,calc(100% - 12px) 0,100% 50%,calc(100% - 12px) 100%,12px 100%,0 50%);
  outline-offset:-7px;
  position:relative;
  isolation:isolate;
  transition:filter .2s,transform .2s;
}
#startTrip:before {
  content:'';
  position:absolute;
  inset:4px;
  background:#80552182;
  clip-path:polygon(0 50%,10px 0,calc(100% - 10px) 0,100% 50%,calc(100% - 10px) 100%,10px 100%,0 50%,1.5px 50%,11px calc(100% - 1px),calc(100% - 11px) calc(100% - 1px),calc(100% - 1.5px) 50%,calc(100% - 11px) 1px,11px 1px,1.5px 50%);
}
#startTrip b{font-weight:inherit;letter-spacing:.02em;white-space:nowrap}
html:not([lang=en]) #startTrip b{letter-spacing:.13em;text-indent:.13em}
#startTrip i{width:9px;height:9px;border:1px solid #967036;transform:rotate(45deg);position:relative}
#startTrip i:before{content:'';position:absolute;inset:2px;background:#967036}
#startTrip:hover{filter:brightness(1.06);transform:translateY(-2px)}
#startTrip:focus-visible{outline:0;box-shadow:inset 0 0 16px #ffdc6c}
#startTrip:focus-visible i{border-color:#4b3418;background:#f2b754}
#startTrip:active{transform:scale(.978)}
.playMenu {filter:drop-shadow(0 3px 10px #04233c42)}
#coverGuide {
  font-size:clamp(14px,1.05vw,18px);
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:10px;
  color:#fff7de;
  text-shadow:0 1px 5px #00213d,0 1px 11px #00213d;
  padding:9px 16px;
  border-radius:99px;
  min-height:42px;
  transition:color .2s,background .2s;
}
#loading #coverGuide svg {width:19px;height:19px;filter:drop-shadow(0 1px 3px #022038)}
#coverGuide b{font-weight:550}
#coverGuide:hover,#coverGuide:focus-visible{color:#fff4d3;background:#0c2a4180}
#loading .coverTools {
  position:absolute;
  top:max(var(--edge),env(safe-area-inset-top));
  right:max(var(--edge),env(safe-area-inset-right));
  display:flex;
  gap:10px;
  align-items:center;
  pointer-events:auto;
}
#loading .coverTools :is(button,label){
  display:flex;
  gap:7px;
  height:43px;
  align-items:center;
  justify-content:center;
  border-radius:32px;
  position:relative;
  background:#0a314c9f;
  box-shadow:inset 0 0 0 1px #fff8e464,0 3px 10px #0c21331c;
  backdrop-filter:blur(15px);
  color:#fffbee;
}
#loading .coverTools :is(button,label):hover{background:#0c324de3}
#loading .coverTools button{width:43px}
#loading .coverTools svg{width:21px;height:21px;color:inherit;pointer-events:none}
#loading .coverTools label svg:first-child{position:absolute;left:14px;width:18px}
#loading .coverTools label svg:last-child{position:absolute;right:11px;width:15px}
#coverLanguage {
  font:550 14px/1.3 system-ui,sans-serif;
  appearance:none;
  color:inherit;
  background:none;
  border:0;
  border-radius:inherit;
  cursor:pointer;
  padding:0 30px 0 40px;
  text-align:center;
  height:100%;
}
#loading .coverTools #listen{
  width:auto;
  font:550 14px/1.3 system-ui,sans-serif;
  color:#ffebba;
  padding:0 15px;
}
#loading #listen svg{width:18px;height:18px}
@media(max-width:420px){
  #loading .coverTools #listen{padding:0 11px;font-size:12px;gap:4px}
}
@media(max-width:350px){
  #loading .coverTools #listen{padding:0 9px}
  #loading #listen svg{display:none}
  #coverLanguage{padding-inline:30px 22px}
}
#coverLanguage option{color:#fffbee;background:#153748}
#loading .drift{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:-1}
#loading .drift i{
  position:absolute;
  background:#fff2a7;
  height:3px;
  width:3px;
  border-radius:50%;
  opacity:0;
  box-shadow:0 0 7px 1px #ffe7a0cc;
  animation:pollen ease-in-out infinite;
}
#loading .drift i:nth-child(3n){height:2px;width:5px}
@keyframes pollen{
  0%{transform:translate(-5vw,6vh) rotate(-25deg);opacity:0}
  35%{opacity:.8}
  60%{transform:translate(1vw,-4vh) rotate(50deg);opacity:.45}
  100%{transform:translate(9vw,-7vh) rotate(150deg);opacity:0}
}
@media(max-aspect-ratio:6/5){
  #loading .trailStart{left:25%}
  #loading.valleyTitle{--horizon-x:66%;--horizon-y:50%}
}
@media(max-aspect-ratio:9/10) {
  #loading.valleyTitle {
    --veil:linear-gradient(180deg,#0927479a,#15456b68 22%,transparent 45%,#0d263208 61%,#062237be 95%);
    --horizon-x:81%;
  }
  #loading .trailStart{
    inset:0;
    width:100%;
    transform:none;
    display:flex;
    flex-direction:column;
    align-items:center;
    justify-content:space-between;
    padding:max(10vh,68px) 0 max(3vh,env(safe-area-inset-bottom));
  }
  #loading svg.peakMark{width:min(68vw,39vh,369px)}
  #loading .playMenu,#loading .startStatus{width:min(94%,367px);gap:6px}
  #loading .coverTools{gap:7px}
  #loading .lastCamp{bottom:calc(100% - 6px)}
  #loading .lastCamp b{font-size:13px}
  #startTrip{width:80%;font-size:21px}
}
@media(max-height:535px) and (min-aspect-ratio:9/10){
  #loading .trailStart{width:min(44vw,66vh);left:25%;top:50%}
  #loading .playMenu,#loading .startStatus{margin-top:clamp(13px,4vh,25px);padding-top:14px;gap:4px}
  #loading .coverTools :is(button,label){height:36px}
  #loading .coverTools button{width:36px}
  #startTrip{width:96%;font-size:17px;min-height:44px}
  #coverGuide{font-size:12px;gap:6px;padding-inline:6px}
  #loading .lastCamp b{font-size:12px}
}
@media(max-width:490px) and (min-aspect-ratio:9/10){
  #loading .trailStart{width:min(216px,53vw);left:31%}
  #loading .coverTools label svg:first-child{display:none}
  #coverLanguage{padding:0 27px 0 9px;font-size:12px}
  #loading .coverTools{gap:4px;top:8px;right:9px}
  #startTrip{font-size:15px}
}
@media(prefers-reduced-motion:reduce){
  #loading .drift,#loading .startStatus i{display:none}
  #loading *{transition:none}
}


/* Keep the same controls and key bindings on the title and pause screens. */
#guide {
  --sand:#ffdea0;
  --guide-pad:clamp(16px,2.3vw,26px);
  display:grid;
  width:min(782px,100%);
  grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);
  align-items:start;
  padding:0;
  gap:0;
  scrollbar-width:thin;
  scrollbar-color:#ffeecc50 transparent;
  overscroll-behavior:contain;
  color:#f8f5eb;
  background:linear-gradient(123deg,#123a46fa,#0c2835fa 69%);
  border:1px solid #d9e2c65e;
  box-shadow:0 24px 120px #0320307d,inset 0 1px #ffffff14;
  font-size:clamp(13px,1vw,15px);
}
#guide > header {
  grid-column:1/-1;
  background:linear-gradient(90deg,#0b3047db,#0b304764 60%,#0a2e4977),
    linear-gradient(0deg,#0c30456b,transparent 75%),
    var(--vik-scenery) left 28% / 144% auto;
  min-height:115px;
  padding:22px var(--guide-pad);
  border-bottom:1px solid #ffedb16b;
}
#guide header small{color:var(--sand);font-size:11px;line-height:1.35;letter-spacing:.2em}
.titleGuide #guide header small {font-size:0}
.titleGuide #guide header small:before{content:'VIK';font-size:12px;letter-spacing:.32em}
#guide h1 {
  margin:5px 0 0;
  font:400 clamp(28px,3.1vw,38px)/1.1 Georgia,'Songti SC','Hiragino Mincho ProN',serif;
  color:#fff8d9;
  text-shadow:0 1px 6px #0b253b42;
}
#guide header :is(.close,#language){
  background:#0a263ca8;
  text-shadow:0 1px 3px #132d419f;
  backdrop-filter:blur(8px);
  border-color:#fffbd982;
}
#guide header .close:hover{background:#102b40}
#guide .languagePicker svg{z-index:1}
#guide .keys, #guide #touchHelp, #guide .adjustments {
  padding:0 var(--guide-pad);
  margin:var(--guide-pad) 0;
  align-content:start;
  align-items:baseline;
  align-self:stretch;
  line-height:1.35;
}
#guide .keys {gap:10px 10px;grid-template-columns:1fr auto}
#guide .keys span:nth-of-type(even) {
  color:#cfe1e5;
  font-size:.94em;
  font-weight:500;
  align-self:center;
}
#guide :is(.keys,#touchHelp,.adjustments)::before{
  display:block;
  content:attr(data-group);
  grid-column:1/-1;
  color:var(--sand);
  font:650 11px/1.2 system-ui,sans-serif;
  letter-spacing:.16em;
  text-transform:uppercase;
  margin-bottom:5px;
}
#guide #touchHelp {line-height:1.6}
#guide #touchHelp span{margin-top:10px}
#guide #touchHelp span:not(.horseKeys),body.horseKnown:not(.lake) #guide #touchHelp .horseKeys{display:block}
#guide .adjustments{
  border:0;
  border-left:1px solid #b8d6d531;
  row-gap:20px;
}
#guide .adjustments label{
  display:grid;
  grid-template-columns:minmax(0,1fr) minmax(65px,31%) 39px;
  gap:9px;
}
#guide .adjustments input[type=range]{width:100%;max-width:none}
#guide .adjustments output{text-align:right;color:var(--sand);font-size:.89em;font-variant-numeric:tabular-nums}
#guide .adjustments input[type=checkbox]{max-width:none;justify-self:end}
#guide .adjustments label:has([type=checkbox]){grid-template-columns:1fr auto}
#restartGame {
  min-height:42px;
  padding:9px 14px;
  color:#ffc5b4;
  border:1px solid #ffb59d70;
  border-radius:24px;
  background:#ff927608;
  font-weight:550;
}
#restartGame:enabled:hover {background:#ff92761c}
#restartGame:disabled {opacity:.65;cursor:not-allowed}
#restartUnavailable {color:#ffd2be;line-height:1.5}
#restartDialog {
  width:min(406px,calc(100% - 32px));
  padding:clamp(18px,4vw,26px);
  border-radius:20px;
  border:1px solid #d9e2c65e;
  background:linear-gradient(130deg,#133c48,#0c2835);
  color:#f8f5eb;
  box-shadow:0 20px 80px #00182580;
}
#restartDialog::backdrop {background:#031826a8}
#restartDialog h2 {
  margin:0;
  color:#fff1c6;
  font:400 26px/1.2 Georgia,'Songti SC','Hiragino Mincho ProN',serif;
}
#restartDialog p {line-height:1.55;font-size:15px;margin:12px 0 20px}
#restartError {color:#ffb59d}
#restartDialog div {display:flex;justify-content:flex-end;gap:12px;flex-wrap:wrap}
#restartDialog button {padding:10px 16px;min-height:44px;border-radius:23px;font-size:14px;font-weight:600}
#cancelRestart {background:#ffffff12}
#confirmRestart {background:#ffb59d;color:#381c17}
#restartDialog button:disabled {opacity:.6;cursor:wait}
@media(max-width:430px){
  #restartDialog button {width:100%}
}
#guide .actions {
  display:flex;
  grid-column:1/-1;
  margin:0 var(--guide-pad);
  padding:16px 0;
  border-top:1px solid #b8d6d536;
  gap:clamp(12px,2.2vw,30px);
}
#guide .actions button{
  font-size:inherit;
  font-weight:550;
  line-height:1.2;
  min-height:42px;
  padding:8px 0;
  justify-content:center;
  white-space:normal;
  text-decoration:none;
}
#guide .actions button:not(.primary):hover{color:var(--sand)}
#guide .actions button.primary{
  min-width:136px;
  color:#0d3441;
  background:linear-gradient(#ffedbe,#ffda92);
  box-shadow:0 2px 10px #03192642;
  padding:12px 22px;
  font-weight:650;
  margin-left:auto;
  border-radius:30px;
}
#guide .actions button.primary:hover{filter:brightness(1.08)}
#backToTitle{display:flex;align-items:center;gap:7px}
#backToTitle b{font-weight:inherit}
#backToTitle svg{color:var(--sand);width:18px}
.titleGuide #guide .actions button:not(#coverDone),body:not(.titleGuide) #coverDone{display:none}
#guide #coverDone{width:min(180px,100%);margin:auto}
@media(max-height:632px){
  #guide > header{min-height:78px;padding-block:14px}
  #guide h1{font-size:28px}
  #guide :is(.keys,#touchHelp,.adjustments){margin-block:14px}
  #guide .keys{row-gap:6px}
  #guide .adjustments{row-gap:11px}
  #guide .actions{padding-block:9px}
}
@media(max-width:684px){
  #guide{display:flex;flex-direction:column;align-items:stretch;max-width:458px}
  #guide > *{flex-shrink:0}
  #guide > header{order:-2}
  #guide .actions{order:-1;border-top:0;border-bottom:1px solid #b8d6d536}
  #guide header small{font-size:9px}
  #guide h1{font-size:clamp(18px,6vw,29px);margin-top:3px}
  #guide > header{gap:6px;min-height:85px;padding-block:16px}
  #guide .keys{row-gap:7px}
  #guide :is(.keys,#touchHelp,.adjustments){margin-block:15px}
  #guide .adjustments{margin-inline:var(--guide-pad);padding:15px 0 0;border-left:0;border-top:1px solid #b8d6d536;row-gap:12px}
  #guide .actions{display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;padding-block:10px}
  #guide .actions button.primary{min-width:0;margin:0;padding-inline:8px}
  #guide .actions button:not(.primary){border-radius:28px;background:#ffffff0a}
  .titleGuide #guide .actions{display:flex;justify-content:center}
}
@media(max-width:400px){
  #guide{--guide-pad:13px;font-size:12px}
  #guide header .close{width:33px;height:33px}
  #guide #language{padding-left:10px;min-height:34px;font-size:12px}
  #guide .languagePicker svg{display:none}
  #guide .keys{gap:6px}
}
@media(max-width:684px) and (max-height:760px) {
  #guide > header{min-height:70px;padding-block:10px}
  #guide :is(.keys,#touchHelp,.adjustments){margin-block:10px}
  #guide .keys{row-gap:5px}
  #guide .adjustments{row-gap:9px;padding-top:10px}
  #guide .actions{padding-block:7px}
}
@media(max-height:455px) and (min-width:565px){
  #guide{display:grid;max-width:750px;--guide-pad:16px;font-size:12px}
  #guide > header{min-height:62px;padding-block:10px}
  #guide h1{font-size:23px;line-height:1}
  #guide :is(.keys,#touchHelp,.adjustments){row-gap:5px;padding:0 var(--guide-pad);margin:10px 0}
  #guide .adjustments{border:0;border-left:1px solid #b8d6d536;row-gap:9px}
  #guide .actions{padding:6px 0;display:flex;gap:14px}
  #guide .actions button.primary{margin-left:auto;min-width:111px}
  #guide .actions button{min-height:36px;padding-block:7px}
  #guide #touchHelp{line-height:1.4}
  #guide #touchHelp span{margin-top:6px}
}
/* Keep map and character panels independent of the travel HUD. */
#hud {background:linear-gradient(180deg,#0a244058,transparent 17%,transparent 86%,#10293730)}
#place{filter:drop-shadow(0 1px 4px #042138b0)}
#place svg{color:#ffe5a8}
#place small{color:#fffae6;font-weight:600}
#location{font-family:Georgia,'Songti SC','Hiragino Mincho ProN',serif;color:#fffdf2}
#hud > nav button, #hud #weatherBtn, #tips, #message {
  background:#102d42a3;
  border:1px solid #fffee26b;
  box-shadow:0 2px 7px #102f4626,inset 0 1px #ffffff0d;
}
#hud > nav button{color:#fff8de}
#hud > nav #elementBtn{color:#ffe5a1}
#hud > nav #elementBtn kbd{background:#183344d9;right:-3px;bottom:-3px;color:#ffdf9b}
#hud > nav button:hover, #hud #weatherBtn:hover {background:#102d42de;border-color:#ffe5a8}
#hud > nav button:hover svg{transform:scale(1.06)}
#hud #weatherBtn kbd{color:#fff3d0;border-color:#ffffff54}
#hud #message{white-space:normal;line-height:1.4;text-wrap:balance}
#tips{backdrop-filter:blur(10px);font-weight:500}
#tips kbd{font-weight:600;background:#fff1;border-color:#fff4;color:#fff2cb}
#hud #pad,#hud #jump{background:#14304363;border-color:#f8f2d5a8;backdrop-filter:blur(5px)}
#hud #pad div{background:#fff5cfbc;box-shadow:0 1px 5px #20344569}
#hud #jump{color:#fff3ce}
@media(min-width:960px){
  #hud > nav{gap:10px}
  #hud > nav button{width:43px;height:43px}
  #place{gap:13px}
  #location{font-size:clamp(22px,1.8vw,28px)}
  #hud #weatherBtn{top:calc(var(--edge) + 56px);padding-inline:10px;gap:8px}
}
@media(max-width:580px){
  #compass{display:none}
  #place{max-width:calc(100vw - 2 * var(--edge) - 200px)}
  #place > span{min-width:0}
  #location,#place small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #hud > nav button{width:33px;height:33px}
  #hud > nav{gap:5px}
}
@media(max-width:375px){
  #hud > nav{gap:4px}
  #hud > nav button{width:30px;height:30px}
  #hud > nav button svg{width:18px;height:18px}
  #place{max-width:calc(100vw - 2 * var(--edge) - 173px)}
  #location{font-size:16px}
  #place small{font-size:9px}
}
@media(prefers-reduced-motion:reduce){
  #hud,#hud > nav button,#hud #message{transition:none}
}

`;
