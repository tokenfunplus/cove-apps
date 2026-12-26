// Directional light over a tessellated hemisphere. Bake the surface once at idle
// so flight frames need only project and composite the moving cells.
const microcosm = (() => {
  const turn = Math.PI * 2;
  const tiles = [];
  function ease(a,b,t) {
    const x = Math.max(0,Math.min(1,(t-a)/(b-a)));
    return x*x*(3-2*x);
  }
  function tissue(seed) {
    const size = 360;
    const tile = document.createElement("canvas");
    tile.width = tile.height = size;
    const ctx = tile.getContext("2d");
    const image = ctx.createImageData(size,size);
    const regions = [];
    const count = 16 + seed*13;
    for (let i=0; i<count; i++) {
      const z = 1-2*(i+.5)/count;
      const angle = i*2.39996 + seed*4.2 + .28*Math.sin(i*13);
      const r = Math.sqrt(1-z*z);
      regions.push([Math.cos(angle)*r,Math.sin(angle)*r,z]);
    }
    // The gap between the first two Voronoi sites sets the thickness of the
    // membrane. Its height gradient bends the lighting around each warm core.
    const depth = new Float32Array(size*size);
    const gap = new Float32Array(size*size);
    for (let i=0; i<gap.length; i++) {
      const x = (i%size+.5)*2/size-1, y = (Math.floor(i/size)+.5)*2/size-1;
      const radius = .942+.024*Math.sin(7*x+2*y+seed)+.014*Math.cos(10*y-3*x)+.012*Math.sin(6*y+5*x);
      const r2 = (x*x+y*y)/(radius*radius);
      if (r2>1) continue;
      const z = depth[i] = Math.sqrt(1-r2);
      const u = x+.075*Math.sin(8*y+seed+5*z)+.013*Math.cos(13*x+21*y);
      const v = y+.084*Math.cos(7*x-6*z)+.008*Math.sin(24*x-19*y);
      let first=-2, second=-2, third=-2;
      for (const site of regions) {
        const d = u*site[0]+v*site[1]+z*site[2];
        if (d>first) { third=second; second=first; first=d; }
        else if (d>second) { third=second; second=d; }
        else if (d>third) third=d;
      }
      const joint=Math.max(0,1-(second-third)/.12);
      gap[i]=Math.max(0,first-second-.03*joint*joint);
    }
    const rgb = image.data;
    for (let i=0; i<gap.length; i++) {
      const x = (i%size+.5)*2/size-1, y = (Math.floor(i/size)+.5)*2/size-1;
      const z = depth[i];
      if (!(z>0)) continue;
      const d=gap[i];
      const normal = Math.min(1,d*49)*(1-ease(.027,.107,d))*112;
      const a=x+normal*((gap[i+1]||0)-(gap[i-1]||0));
      const b=y+normal*((gap[i+size]||0)-(gap[i-size]||0));
      const inv=1/Math.sqrt(a*a+b*b+z*z);
      const nx=a*inv, ny=b*inv, nz=z*inv;
      const light=Math.max(0, .4*nz-.38*nx-.82*ny);
      const edge=Math.pow(1-z,2.6);
      const gloss=Math.pow(Math.max(0,.789*nz-.355*nx-.501*ny),52);
      const under=Math.max(0,.29*nz+.87*ny+.38*nx);
      const reflection=gloss*245+165*Math.pow(under,14)+edge*98;
      const core=ease(.046,.099,d)*ease(.12,.4,z);
      const hot=ease(.091,.174,d);
      const trans=.62+.34*light+.3*z*z;
      const r=5+light*14+under*36;
      const g=18+light*105+under*168;
      const blue=72+light*161+under*186;
      const caustic=29*Math.cos(105*d+2*y)*(1-core);
      rgb[4*i]=r+(trans*255-r)*core+reflection+caustic;
      rgb[4*i+1]=g+((76+139*hot)*trans-g)*core+reflection+caustic;
      rgb[4*i+2]=blue+(112-55*hot-blue)*core+reflection;
      rgb[4*i+3]=255*ease(0,.11,z);
    }
    ctx.putImageData(image,0,0);
    // Small curved specular beads along the surface.
    ctx.globalCompositeOperation="source-atop";
    for (let i=0;i<110;i++) {
      const a=i*1.502+seed, r=.46*size*Math.sqrt((i*.618)%1);
      const x=size/2+r*Math.cos(a), y=size/2+r*Math.sin(a);
      const s=.55+size*.022*Math.pow(.5+.5*Math.sin(5*i),7);
      const bead=ctx.createRadialGradient(x-.32*s,y-.55*s,0,x,y,s);
      bead.addColorStop(0,"#fff");
      bead.addColorStop(.24,"#c8fcff8a");
      bead.addColorStop(.58,"#0f204027");
      bead.addColorStop(.81,"#0c256a91");
      bead.addColorStop(1,"#8ceaff99");
      ctx.fillStyle=bead;
      ctx.beginPath();
      ctx.arc(x,y,s,0,turn);
      ctx.fill();
    }
    const blurred=document.createElement("canvas");
    blurred.width=blurred.height=size;
    const soft=blurred.getContext("2d");
    soft.filter="blur(5px)";
    soft.drawImage(tile,0,0);
    return {tile,blurred};
  }

  function warm() {
    if (!tiles.length) tiles.push(tissue(0),tissue(1));
  }

  // Particles at different distances from the lens.
  // Objects increase in angular size as the camera overtakes them.
  function fly(ctx, x, y, w, h, t) {
    warm();
    const scale = Math.min(w*.78,h);
    const light = ctx.createRadialGradient(x,y,0,x,y,Math.hypot(w,h)*.63);
    light.addColorStop(0,"#12447a");
    light.addColorStop(.44,"#091429");
    light.addColorStop(1,"#08061e");
    ctx.fillStyle = light;
    ctx.fillRect(0,0,w,h);
    const z = 1.98 * (1-(1-t)**1.64);
    // Fibres cross the shot at different depths.
    for (let i=0; i<15; i++) {
      const dy=Math.sin(i*1.92+.28*t)*.67*h;
      const slope=(i%3===0 ? .36 : -.24)+.4*Math.cos(i*21+t*.3);
      const thick=scale*(i%4===0 ? .009 : .0024);
      const middle=y+dy*(.48+t*.52);
      ctx.beginPath();
      ctx.moveTo(0,middle-w*.5*slope);
      ctx.bezierCurveTo(.46*w,middle-dy*.14,.6*w,middle+dy*.24,w,middle+w*.5*slope);
      ctx.lineWidth=thick*2.6;
      ctx.strokeStyle="#3688cc21";
      ctx.stroke();
      ctx.lineWidth=thick;
      ctx.strokeStyle=i%3===0 ? "#8deaff7a" : "#569cf649";
      ctx.stroke();
    }
    for (let i=22; i>=0; i--) {
      const d=.73+i*.236-z;
      if (d<.32) continue;
      const theta=2.17*i+.66*t+Math.sin(i*4.8)*.78;
      const radius=scale*(.022+.32*(.5+.5*Math.sin(8*i))**2)/d;
      const cx=x+Math.cos(theta)*(.46+.18*Math.sin(i))*w/d;
      const cy=y+Math.sin(theta)*(.51+.22*Math.sin(i*7))*h/d;
      if (cx+radius<0 || cx-radius>w || cy+radius<0 || cy-radius>h) continue;
      ctx.save();
      ctx.translate(cx,cy);
      ctx.rotate(i*1.9+t*Math.cos(i));
      const {tile,blurred}=tiles[i%2];
      const opacity=1-.86*ease(1.46,4.5,d);
      const blur=Math.max(1-ease(.54,.99,d),ease(2.6,4.6,d));
      ctx.globalAlpha=opacity;
      ctx.drawImage(blur===1 ? blurred : tile,-radius,-radius,2*radius,2*radius);
      if (blur>0 && blur<1) {
        ctx.globalAlpha=blur*opacity;
        ctx.drawImage(blurred,-radius,-radius,2*radius,2*radius);
      }
      ctx.restore();
    }
    for (let i=0; i<125; i++) {
      const d=.13+((i*.61803399+1-t*.42)%1);
      const angle=1.7458*i+.18*t;
      const xx=x+Math.cos(angle)*.18*w/d;
      const yy=y+Math.sin(angle)*.18*h/d;
      ctx.fillStyle=i%4 ? "#9dfbff96" : "#ffdb7b";
      ctx.beginPath();
      ctx.arc(xx,yy,.48/d,0,turn);
      ctx.fill();
    }
  }
  if (!lessMotion.matches && "requestIdleCallback" in window) {
    requestIdleCallback(warm,{timeout:900});
  }
  return {fly};
})();
