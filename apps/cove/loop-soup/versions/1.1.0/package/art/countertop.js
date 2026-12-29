'use strict';
// Original ink drawings. Keep the outline and paper colors fixed like a printed decal.
function decal(kind){
  const ink='#2b1915',red='#ec4029',wine='#ac241a',ivory='#fff3ce',gold='#ffbe32',mint='#83cfb4',teal='#227563';
  const rect=(x,y,w,h,r,f)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'"/>';
  const circle=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>';
  const path=(d,f='none',stroke=ink,n=3)=>'<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+n+'" fill="'+f+'"/>';
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const sparkle=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+path('M0 -11Q1 0 8 0Q1 0 0 11Q-1 0 -8 0Q-1 0 0 -11',gold,ink,2)+'</g>';
  const face=(x,y)=>'<g transform="translate('+x+' '+y+')">'+path('M-6 -4v5M6 -4v5','none',ink,5)+path('M-6 6Q0 13 6 6')+'</g>';
  const spool=(x,y,r)=>'<g transform="translate('+x+' '+y+') scale('+r/20+')">'+circle(0,0,20,ivory)+circle(0,0,3,red)+repeat(5,i=>'<g transform="rotate('+(72*i)+')">'+circle(0,-11,3.7,ink)+'</g>')+'</g>';
  const fork=(x,y,color,deg)=>'<g transform="translate('+x+' '+y+') rotate('+deg+')">'+path('M-7 0v13q0 5 5 6v11h4V19q5-1 5-6V0M0 0v14',ivory)+rect(-5,24,10,33,5,color)+path('M-1 29v8','none',ivory,2)+'</g>';
  const tin=path('M22 18H78L74 65Q49 73 26 65Z',red)+path('M25 30Q50 35 75 30L74 56Q50 61 26 56Z',ivory)+rect(18,13,64,9,4,mint)+path('M31 66h35','none',wine);
  const pot=path('M25 40Q2 32 6 43q1 4 18 4M74 40Q98 32 94 43q-2 5-17 4',ivory)+path('M17 33L22 58Q24 68 34 68H66Q76 68 78 58L83 33Z',red)+path('M25 40l3 13','none',ivory,4)+path('M36 63h30q6 0 7-6','none',wine,5)+face(50,48)+rect(12,28,76,9,4,ivory);
  const steam=path('M38 22Q29 17 38 11M52 22Q43 15 52 6M65 22Q56 17 65 11');
  const film=rect(11,21,78,40,6,ink)+rect(15,29,32,24,2,mint)+rect(53,29,32,24,2,red)+repeat(9,i=>path('M'+(17+i*8)+' 25h3m-3 32h3','none',ivory,3));
  const pack=path('M19 28L49 18L81 28V60L49 71L19 60Z',gold)+path('M19 28L49 40L81 28L49 17Z',ivory)+path('M49 40V71M34 33L64 23L70 25L40 36V50L34 48Z',red)+path('M57 53l14-5M57 59l7-3');
  const clock=circle(50,42,28,mint)+circle(50,42,22,ivory)+repeat(12,i=>'<g transform="rotate('+i*30+' 50 42)">'+path('M50 23v2')+'</g>')+path('M50 29v13l10 6','none',red,4)+circle(50,42,3,ink);
  const drawings={
    loop:rect(42,7,16,9,3,red)+path('M21 11l-8 14l6 3l9-14ZM79 11l8 14l-6 3l-9-14Z',gold)+clock,
    style:path('M17 21H69Q83 21 83 34V46Q83 58 71 58H40L23 69V58Q12 58 12 46V33Q12 26 17 21Z',mint)+path('M8 16H64Q74 16 74 28V40Q74 52 60 52H31L15 63V52Q5 52 5 39V28Q5 21 8 16Z',ivory)+path('M24 28Q30 21 37 30Q44 20 51 28Q59 37 37 47Q16 36 24 28Z',red)+sparkle(81,14),
    open:spool(30,30,20)+spool(66,28,23)+rect(13,41,68,26,7,red)+path('M81 48L95 41V64L81 59Z',mint)+path('M20 48h11','none',ivory,4)+face(49,53),
    trim:film+fork(26,11,red,11)+fork(75,10,mint,-11),
    seam:film+path('M33 15Q49 2 66 15L59 15M66 15L65 7M66 66Q49 79 33 66L40 66M33 66L34 74')+path('M29 35l9 6-9 6Z M64 35l9 6-9 6Z',ivory),
    shelf:tin+face(50,44)+sparkle(11,29,.76)+sparkle(87,54),
    export:pack+path('M43 7H55V20H63L49 34L35 20H43Z',mint)+sparkle(13,16,.8),
    render:pot+steam,
    camera:rect(28,14,24,14,3,red)+rect(11,21,76,44,9,mint)+rect(11,31,76,23,2,teal)+circle(49,43,20,ivory)+circle(49,43,14,ink)+circle(44,38,5,ivory)+rect(72,24,9,6,2,gold)+sparkle(85,13),
    removeAsk:'<g transform="rotate(-18 32 32)">'+film+'</g>'+path('M18 36H82L74 70H26Z',mint)+path('M35 44l2 17M50 44v17M65 44l-2 17')+path('M16 32h68v7H16Z',ivory),
    newTitle:spool(32,32,24)+spool(65,49,22)+path('M54 16H81L72 7L81 16L72 25M42 63H15L23 56L15 63L23 70','none',red,5),
    budget:rect(39,13,22,22,4,ivory)+path('M18 28H82L90 66H10Z',red)+rect(7,63,86,7,3,wine)+path('M6 7Q15 21 25 21H75Q85 21 94 7Z',mint)+circle(50,45,21,ivory)+path('M37 43l-2-1M50 30v3M63 43l2-1')+path('M50 49l9-14','none',red,4)+circle(50,49,4,ink),
    crop:rect(19,13,63,52,4,mint)+circle(61,29,8,gold)+path('M20 59l18-25 15 17 8-8 18 16Z',ivory)+path('M11 20h14V6M89 57H75v15','none',ink,6),
    recipes:rect(22,13,62,57,6,red)+rect(15,7,62,57,6,ivory)+rect(24,15,45,25,3,mint)+path('M28 49h38M28 56h22M11 18h9M11 30h9M11 42h9M11 54h9')+face(47,26),
    stack:'<g transform="rotate(-11 48 37)">'+film+'</g><g transform="translate(7 8) rotate(8 48 37)">'+film+'</g>',
    large:rect(9,10,82,58,10,ivory)+path('M19 56l13-34 14 34M23 45h18M56 55l9-23 9 23M60 48h11','none',ink,5)+sparkle(84,12,.7),
    reduce:circle(55,39,29,mint)+path('M4 29h19M7 39h12M2 50h21M49 28v22M61 28v22','none',ink,6),
    mute:rect(17,28,18,24,3,red)+path('M34 28L54 13V66L34 52Z',ivory)+path('M65 29l19 21M84 29L65 50','none',red,6),
    fx:circle(33,54,11,red)+circle(70,49,11,gold)+path('M44 54V18L81 10V49M44 27L81 19','none',ink,5)+sparkle(18,22),
    compare:rect(12,18,27,42,4,red)+rect(38,10,27,50,4,mint)+rect(64,26,25,34,4,gold)+path('M9 65H92')
  };
  return '<svg class="decal" aria-hidden="true" viewBox="0 0 100 80" stroke="'+ink+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">'+(drawings[kind]||drawings.render)+'</svg>';
}
