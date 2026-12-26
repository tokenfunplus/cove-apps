// Render the same artwork in the preview and the exported PNG.
function illustrate(canvas, year, visits, image) {
  const c = canvas.getContext('2d');
  const ink = '#31493d', rose = '#8e3b4d', light = '#c37e88', muted = '#667060';
  function text(value,x,y,size,color=ink,face='Georgia',limit=1000) {
    c.font = size+'px '+face;
    c.fillStyle = color;
    c.fillText(value,x,y,limit);
  }
  function line(x,y,w,color,width=1) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath(); c.moveTo(x,y); c.lineTo(x+w,y); c.stroke();
  }
  function circle(x,y,r,color) {
    c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fillStyle=color; c.fill();
  }
  function flower(x,y,scale,angle) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(scale,scale);
    for (let i=0;i<5;i++) {
      c.rotate(Math.PI*2/5);
      const petal = new Path2D('M0 2 C-12 -14 -59 -54 -31 -83 Q-14 -99 -3 -82 L0 -72 L6 -82 C18 -98 55 -78 39 -40 Q28 -13 0 2');
      c.fillStyle=['#eca8ad','#f4c5c4','#f4b7b4','#efb6b5','#ebacb4'][i];
      c.fill(petal);
      c.lineWidth=1.5;c.strokeStyle='#b65c7080'; c.stroke(petal);
      c.stroke(new Path2D('M0 0 Q-10 -28 -4 -62 M0 0 Q13 -15 20 -53 M0 0 Q-15 -14 -22 -39'));
    }
    for (let j=0;j<19;j++) {
      c.rotate(Math.PI*2/19);
      const length = 16+(j*13)%21;
      line(0,0,length,rose,1.2); circle(length,0,2.6,'#ad6629');
    }
    circle(0,0,11,rose);circle(0,0,5,'#e3b460');
    c.restore();
  }
  function sprig() {
    c.save();
    c.strokeStyle='#694d37'; c.lineWidth=6;
    c.stroke(new Path2D('M1138 58 Q1018 184 930 224 L804 336 M990 195 L881 160 M1022 169 Q1025 306 1075 360'));
    c.fillStyle='#748561';
    c.fill(new Path2D('M982 196 Q853 179 830 66 Q952 78 982 196 M1032 170 Q1069 157 1138 195 Q1074 207 1032 170 M1005 214 Q962 283 1003 374 Q1047 297 1005 214'));
    flower(1052,122,.72,.15);flower(928,230,1.04,.4);flower(826,148,.76,1.2);
    flower(810,323,.57,.66);flower(1084,318,.65,0);
    c.restore();
  }
  function timeScale(x,y,width,n) {
    line(x,y,width,'#847865',1.5);
    const step = Math.max(1,Math.ceil(n/30));
    for (let i=step;i<n;i+=step) {
      const at=x+width*i/n;
      c.fillStyle='#93846d'; c.fillRect(at,y-5,1.6,10);
    }
    circle(x,y,7,'#faf3e7'); c.strokeStyle=rose;c.lineWidth=3;c.stroke();circle(x+width,y,8,rose);
  }
  c.fillStyle='#fcf5e8'; c.fillRect(0,0,1200,850);
  for (let i=0;i<6500;i++) {
    c.fillStyle=i%2?'#d29e6510':'#7a483008'; c.fillRect((i*547.28)%1200,(i*i*7.37)%850,2,2);
  }
  c.strokeStyle='#caba9d'; c.lineWidth=1.5; c.strokeRect(24,24,1152,802);
  text('PETAL PRESS    /    TOKYO ARCHIVE     '+year.start.slice(0,4),66,83,20,rose,'monospace');
  const reference = Seasons.elapsed(year.start,year.end);
  text(Seasons.interval(reference),60,216,130,rose);
  text('First flowering to full bloom',68,266,33);
  text('Tokyo  ·  Somei-yoshino',68,305,25,muted);
  timeScale(76,352,566,reference);
  text(Seasons.format(year.start),67,398,32);
  text(Seasons.format(year.end),562,398,32);
  if (image) {
    const ratio=Math.min(405/image.width,330/image.height);
    const w=image.width*ratio,h=image.height*ratio;
    c.drawImage(image,927-w/2,225-h/2,w,h);
  } else sprig();
  line(66,440,1068,'#bbaa8a',1.5);
  const first=visits[0], last=visits.at(-1);
  text('FIELD NOTES    /    '+(first ? first.observed_on.slice(0,4) : 'MY TREE'),66,493,20,rose,'monospace');
  text(first?.tree_id || 'A space for your tree',66,557,48,ink,'Georgia',685);
  if (visits.length>1) {
    const n=Seasons.elapsed(first.observed_on,last.observed_on);
    text(Seasons.interval(n)+' between visits',785,551,31,rose,'Georgia',355);
    timeScale(77,604,1043,n);
  } else {
    line(76,604,1046,'#c3ac95',1.4);
    circle(76,604,8,first?rose:light);circle(1121,604,7,'#fcf5e8');
    c.strokeStyle=light;c.lineWidth=2;c.stroke();
  }
  for (const [i,v] of [first,visits.length>1?last:null].entries()) {
    const x=i?811:66;
    text(v?Seasons.format(v.observed_on):'—',x,663,40,v?rose:muted);
    text(v?.stage || (i?'Return visit':'First visit'),x,705,29,v?ink:muted);
  }
  line(66,745,1068,'#d6c7b0');
  text('Reference · Japan Meteorological Agency, Tokyo bulletins, 2026',66,791,21,muted,'sans-serif');
  text('PETAL PRESS',973,791,20,rose,'monospace');
}
