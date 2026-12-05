// Equipment is drawn at inventory scale with a region-specific blade and shield profile.
const metal=['#acbdb1','#d79b6d','#a0c78d','#b7a7da','#dbd5ae'];
const shadow=['#587d79','#9c6650','#598373','#766b98','#9a997d'];
export function drawItem(canvas,id,z){
 canvas.width=canvas.height=26;
 const c=canvas.getContext('2d'),gold='#eac784',ink='#20332e',glint='#e7e5c3';
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 const line=(x,y,X,Y,color)=>{
  const n=Math.max(Math.abs(X-x),Math.abs(Y-y));
  for(let i=0;i<=n;i++)rect(Math.round(x+(X-x)*i/n),Math.round(y+(Y-y)*i/n),1,1,color);
 };
 if(id==='blade'){
  const widths=[[2,3,3,2],[4,4,3,2],[2,2,2,1],[3,4,3,1],[4,4,3,2]][z];
  for(let n=0;n<14;n++){
   const w=widths[Math.min(3,Math.floor(n/4))],curve=z===3?Math.floor(n*n/65):0,x=8+n,y=18-n+curve;
   rect(x,y-w,w,w+1,shadow[z]);rect(x,y-w,w-1,1,glint);rect(x,y-w+1,w-1,w-1,metal[z]);
  }
  line(5,15,12,22,gold);line(4,22,8,18,'#b48455');line(3,23,5,23,gold);
 }else if(id==='shield'){
  const widths=[[5,7,6,4,2],[6,8,7,5,2],[5,8,8,7,4],[2,6,9,6,2],[7,9,8,6,2]][z];
  for(let n=0;n<17;n++){const w=widths[Math.min(4,Math.floor(n/3.5))];rect(13-w,4+n,2*w,1,shadow[z]);rect(14-w,4+n,w,1,metal[z]);}
  rect(12,8,2,9,gold);rect(9,11,8,2,gold);rect(13,11,1,1,glint);
 }else if(id==='grit'){for(let j=0;j<7;j++)rect(4+Math.abs(3-j),10+j,15-Math.abs(3-j),1,j<3?'#c0b998':'#857e68');}
 else if(id==='bronze'||id==='indigo'){
  const key=id==='bronze'?gold:'#91bfd8';rect(4,5,9,8,key);rect(6,7,5,4,ink);
  for(let i=0;i<9;i++)rect(11+i,11+i,3,2,key);rect(15,18,3,3,key);rect(18,20,2,2,key);
 }else{
  const fill=id==='oil'?'#d9a754':id==='amber'?'#d98770':'#83b8a9';
  rect(10,4,6,2,'#ab845a');rect(10,6,6,5,metal[z]);rect(8,10,10,2,metal[z]);rect(6,12,14,8,metal[z]);
  rect(8,19,10,3,shadow[z]);rect(7,14,12,5,fill);rect(9,12,2,5,glint);rect(10,7,6,1,'#d5c3a2');
 }
}
