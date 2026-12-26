// Registration marks for the brass shell and its hanging cord, in set pixels.
// Only the bell moves. The hook and the shadows cast by the roof stay fixed.
(() => {
  "use strict";
  const sets = {
    street: {
      box: [1470,50,300,350], pin: [179,128], knot: [180,201],
      shell: "M167 135 Q169 122 185 127 L191 134 C219 137 208 167 224 183 Q238 193 231 201 C222 214 139 214 129 201 Q124 192 140 182 C152 169 142 143 167 135 Z",
      cord: "M174 200 Q180 195 186 200 C189 211 185 219 188 225 L187 254 Q195 263 187 274 C194 298 168 299 175 275 Q166 271 173 256 L172 246 L173 216 Z",
      wall: [[115,112,131,110, 20,105,55,83],[161,204,38,103, 129,200,37,103,.34]]
    },
    portrait: {
      box: [724,140,300,460], pin: [222,151], knot: [226,232],
      shell: "M209 159 Q209 146 225 149 Q233 150 235 159 C268 161 255 192 272 210 C303 239 258 243 225 242 C181 242 148 237 180 209 C193 191 183 164 209 159 Z",
      cord: "M218 229 Q225 220 233 228 L235 258 L234 278 Q240 299 235 309 C242 334 214 335 221 309 L217 302 L220 266 L217 249 Z",
      wall: [[158,145,131,194, 245,249,51,55],[207,239,38,98, 240,246,34,62]]
    },
    pickup: {
      box: [360,0,360,465], pin: [186,195], knot: [187,283],
      shell: "M167 198 Q186 191 205 197 C233 205 219 236 239 261 Q256 281 240 288 C222 299 143 298 130 288 Q118 279 132 262 C153 239 137 206 167 198 Z",
      cord: "M177 281 Q187 274 198 279 Q203 290 198 299 Q203 308 200 319 L201 351 L198 375 C216 389 197 414 179 402 Q165 390 181 375 L176 366 L177 325 L174 308 Z",
      wall: [[121,190,132,110, 134,301,37,104],[154,293,59,119, 122,298,45,115]]
    },
    "portrait-pickup": {
      box: [0,240,390,560], pin: [202,235], knot: [202,331],
      shell: "M183 239 Q200 232 218 237 C250 242 236 282 259 307 C282 336 250 346 202 346 C151 346 120 334 147 307 C169 285 150 245 183 239 Z",
      cord: "M189 329 Q202 320 216 327 Q221 343 214 351 L217 361 L215 381 L217 399 L213 435 C236 455 205 484 188 465 Q175 449 192 435 L187 415 L189 388 L186 369 L190 355 L186 345 Z",
      wall: [[136,231,137,125, 147,350,34,158],[175,345,54,133, 144,347,36,140]]
    }
  };

  // Two angles per exposure. The cord catches up after each reversal.
  const poses = [[5,-7],[13,0],[15,10],[11,18],[3,20],[-6,10],[-10,-4],
    [-9,-15],[-4,-16],[2,-7],[6,4],[5,10],[1,8],[-2,1],[-3,-5],[-1,-6],[1,0],[.6,3],[0,1]];
  let timer, active;
  function stop() {
    clearTimeout(timer);
    if (active) active.hidden=true;
    active=null;
  }
  function ring(scene, portrait) {
    stop();
    const art=scene.querySelector(".back");
    const key=scene.id==="street" ? (portrait?"portrait":"street") : (portrait?"portrait-pickup":"pickup");
    if (!art?.naturalWidth || (art.naturalWidth===1024)!==portrait) return;
    const {box:[x,y,w,h],pin,knot,shell,cord,wall}=sets[key];
    let canvas=scene.querySelector(".bellMotion");
    if (!canvas) {
      canvas=document.createElement("canvas");
      canvas.className="bellMotion";
      canvas.setAttribute("aria-hidden","true");
      scene.querySelector("picture").after(canvas);
    }
    canvas.width=w*2; canvas.height=h*2;
    const ctx=canvas.getContext("2d");
    if (!ctx) return;
    const percent=(n,d)=>100*n/d+"%";
    Object.assign(canvas.style,{left:percent(x,art.naturalWidth),top:percent(y,art.naturalHeight),
      width:percent(w,art.naturalWidth),height:percent(h,art.naturalHeight)});
    canvas.hidden=false;
    active=canvas;
    ctx.scale(2,2);
    const brass=new Path2D(shell), pull=new Path2D(cord);
    // A thin strip of adjacent wall or wood is revealed along the old silhouette.
    const plate=document.createElement("canvas");
    plate.width=w; plate.height=h;
    const back=plate.getContext("2d");
    for (const [dx,dy,dw,dh,sx,sy,sw,sh,slope=0] of wall) {
      back.save();
      back.transform(1,slope,0,1,dx,dy);
      back.drawImage(art,x+sx,y+sy,sw,sh,0,0,dw,dh);
      back.restore();
    }
    const cover=new Path2D(shell+" "+cord);
    // Feather the edge only outside the original prop. Bake this once per take.
    const matte=document.createElement("canvas");
    matte.width=w; matte.height=h;
    const mask=matte.getContext("2d");
    mask.lineJoin="round";
    mask.lineWidth=5;
    mask.shadowBlur=5;
    mask.shadowColor="#000";
    mask.fill(cover);
    mask.stroke(cover);
    back.globalCompositeOperation="destination-in";
    back.drawImage(matte,0,0);
    function turn([cx,cy],angle) {
      ctx.translate(cx,cy);
      ctx.rotate(angle*Math.PI/180);
      ctx.translate(-cx,-cy);
    }
    function expose(part) {
      ctx.save();
      ctx.shadowColor="#28150885";
      ctx.shadowBlur=12;
      ctx.shadowOffsetX=4;
      ctx.shadowOffsetY=7;
      ctx.fillStyle="#321b0c";
      ctx.fill(part);
      ctx.restore();
      ctx.save();
      ctx.clip(part);
      ctx.drawImage(art,x,y,w,h,0,0,w,h);
      ctx.restore();
    }
    let i=0;
    function shoot() {
      if(i===poses.length) {stop();return;}
      const [angle,lag]=poses[i++];
      ctx.clearRect(0,0,w,h);
      const edge=pin[1]+1;
      ctx.drawImage(plate,0,edge,w,h-edge,0,edge,w,h-edge);
      ctx.save();
      turn(pin,angle);
      expose(brass);
      turn(knot,lag-angle);
      expose(pull);
      ctx.restore();
      timer=setTimeout(shoot,1000/12);
    }
    shoot();
  }
  window.PostBell=Object.freeze({ring,stop});
})();
