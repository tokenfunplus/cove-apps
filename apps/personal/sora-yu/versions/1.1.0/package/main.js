(()=>{var Af=0,Eh=1,Ef=2;var zs=1,Cf=2,Gr=3,Li=0,un=1,Fe=2,Di=0,Hr=1,Un=2,Ch=3,Rh=4,Rf=5;var ks=100,If=101,Pf=102,Lf=103,Df=104,Uf=200,Nf=201,Ff=202,Bf=203,Ih=204,Ph=205,Of=206,zf=207,kf=208,Vf=209,Gf=210,Hf=211,Wf=212,Xf=213,qf=214,Ka=0,ja=1,Qa=2,Cr=3,tl=4,el=5,nl=6,il=7,jo=0,Yf=1,Zf=2,di=0,Lh=1,Dh=2,Uh=3,Nh=4,Fh=5,Bh=6,Oh=7;var zh=300,vs=301,Vs=302,Ul=303,Nl=304,Qo=306,sl=1e3,wi=1001,rl=1002,on=1003,Jf=1004;var ta=1005;var je=1006,Fl=1007;var ys=1008;var Nn=1009,kh=1010,Vh=1011,Wr=1012,Bl=1013,pi=1014,Kn=1015,mi=1016,Ol=1017,zl=1018,Xr=1020,Gh=35902,Hh=35899,Wh=1021,Xh=1022,jn=1023,Ai=1026,Ms=1027,kl=1028,Vl=1029,Ss=1030,Gl=1031;var Hl=1033,ea=33776,na=33777,ia=33778,sa=33779,Wl=35840,Xl=35841,ql=35842,Yl=35843,Zl=36196,Jl=37492,$l=37496,Kl=37488,jl=37489,ra=37490,Ql=37491,tc=37808,ec=37809,nc=37810,ic=37811,sc=37812,rc=37813,oc=37814,ac=37815,lc=37816,cc=37817,hc=37818,uc=37819,fc=37820,dc=37821,pc=36492,mc=36494,gc=36495,xc=36283,_c=36284,oa=36285,vc=36286;var Ro=2300,ol=2301,Za=2302,_h=2303,vh=2400,yh=2401,Mh=2402;var $f=3200;var qr=0,Kf=1,Ki="",Cn="srgb",Io="srgb-linear",Po="linear",ve="srgb";var Ja=7680;var jf=519,Qf=512,td=513,ed=514,yc=515,nd=516,id=517,Mc=518,sd=519,qh=35044,Yr=35048;var Yh="300 es",hi=2e3,Rr=2001;function kp(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Vp(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Ir(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function rd(){let i=Ir("canvas");return i.style.display="block",i}var Xu={},Pr=null;function Lo(...i){let t="THREE."+i.shift();Pr?Pr("log",t,...i):console.log(t,...i)}function od(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function qt(...i){i=od(i);let t="THREE."+i.shift();if(Pr)Pr("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function Zt(...i){i=od(i);let t="THREE."+i.shift();if(Pr)Pr("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Us(...i){let t=i.join(" ");t in Xu||(Xu[t]=!0,qt(...i))}function ad(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var ld={[Ka]:ja,[Qa]:nl,[tl]:il,[Cr]:el,[ja]:Ka,[nl]:Qa,[il]:tl,[el]:Cr},Ei=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},pn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],qu=1234567,wo=Math.PI/180,Lr=180/Math.PI;function qi(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(pn[i&255]+pn[i>>8&255]+pn[i>>16&255]+pn[i>>24&255]+"-"+pn[t&255]+pn[t>>8&255]+"-"+pn[t>>16&15|64]+pn[t>>24&255]+"-"+pn[e&63|128]+pn[e>>8&255]+"-"+pn[e>>16&255]+pn[e>>24&255]+pn[n&255]+pn[n>>8&255]+pn[n>>16&255]+pn[n>>24&255]).toLowerCase()}function re(i,t,e){return Math.max(t,Math.min(e,i))}function Zh(i,t){return(i%t+t)%t}function Gp(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function Hp(i,t,e){return i!==t?(e-i)/(t-i):0}function Ao(i,t,e){return(1-e)*i+e*t}function Wp(i,t,e,n){return Ao(i,t,1-Math.exp(-e*n))}function Xp(i,t=1){return t-Math.abs(Zh(i,t*2)-t)}function qp(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function Yp(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function Zp(i,t){return i+Math.floor(Math.random()*(t-i+1))}function Jp(i,t){return i+Math.random()*(t-i)}function $p(i){return i*(.5-Math.random())}function Kp(i){i!==void 0&&(qu=i);let t=qu+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function jp(i){return i*wo}function Qp(i){return i*Lr}function tm(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function em(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function nm(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function im(i,t,e,n,s){let r=Math.cos,o=Math.sin,a=r(e/2),c=o(e/2),l=r((t+n)/2),h=o((t+n)/2),f=r((t-n)/2),u=o((t-n)/2),d=r((n-t)/2),x=o((n-t)/2);switch(s){case"XYX":i.set(a*h,c*f,c*u,a*l);break;case"YZY":i.set(c*u,a*h,c*f,a*l);break;case"ZXZ":i.set(c*f,c*u,a*h,a*l);break;case"XZX":i.set(a*h,c*x,c*d,a*l);break;case"YXY":i.set(c*d,a*h,c*x,a*l);break;case"ZYZ":i.set(c*x,c*d,a*h,a*l);break;default:qt("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function ci(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:case Uint8ClampedArray:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function ye(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}var Ge={DEG2RAD:wo,RAD2DEG:Lr,generateUUID:qi,clamp:re,euclideanModulo:Zh,mapLinear:Gp,inverseLerp:Hp,lerp:Ao,damp:Wp,pingpong:Xp,smoothstep:qp,smootherstep:Yp,randInt:Zp,randFloat:Jp,randFloatSpread:$p,seededRandom:Kp,degToRad:jp,radToDeg:Qp,isPowerOfTwo:tm,ceilPowerOfTwo:em,floorPowerOfTwo:nm,setQuaternionFromProperEuler:im,normalize:ye,denormalize:ci},Ct=class i{static{i.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=re(this.x,t.x,e.x),this.y=re(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=re(this.x,t,e),this.y=re(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(re(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(re(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ci=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let c=n[s+0],l=n[s+1],h=n[s+2],f=n[s+3],u=r[o+0],d=r[o+1],x=r[o+2],v=r[o+3];if(f!==v||c!==u||l!==d||h!==x){let g=c*u+l*d+h*x+f*v;g<0&&(u=-u,d=-d,x=-x,v=-v,g=-g);let p=1-a;if(g<.9995){let S=Math.acos(g),C=Math.sin(S);p=Math.sin(p*S)/C,a=Math.sin(a*S)/C,c=c*p+u*a,l=l*p+d*a,h=h*p+x*a,f=f*p+v*a}else{c=c*p+u*a,l=l*p+d*a,h=h*p+x*a,f=f*p+v*a;let S=1/Math.sqrt(c*c+l*l+h*h+f*f);c*=S,l*=S,h*=S,f*=S}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],f=r[o],u=r[o+1],d=r[o+2],x=r[o+3];return t[e]=a*x+h*f+c*d-l*u,t[e+1]=c*x+h*u+l*f-a*d,t[e+2]=l*x+h*d+a*u-c*f,t[e+3]=h*x-a*f-c*u-l*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),f=a(r/2),u=c(n/2),d=c(s/2),x=c(r/2);switch(o){case"XYZ":this._x=u*h*f+l*d*x,this._y=l*d*f-u*h*x,this._z=l*h*x+u*d*f,this._w=l*h*f-u*d*x;break;case"YXZ":this._x=u*h*f+l*d*x,this._y=l*d*f-u*h*x,this._z=l*h*x-u*d*f,this._w=l*h*f+u*d*x;break;case"ZXY":this._x=u*h*f-l*d*x,this._y=l*d*f+u*h*x,this._z=l*h*x+u*d*f,this._w=l*h*f-u*d*x;break;case"ZYX":this._x=u*h*f-l*d*x,this._y=l*d*f+u*h*x,this._z=l*h*x-u*d*f,this._w=l*h*f+u*d*x;break;case"YZX":this._x=u*h*f+l*d*x,this._y=l*d*f+u*h*x,this._z=l*h*x-u*d*f,this._w=l*h*f-u*d*x;break;case"XZY":this._x=u*h*f-l*d*x,this._y=l*d*f-u*h*x,this._z=l*h*x+u*d*f,this._w=l*h*f+u*d*x;break;default:qt("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],h=e[6],f=e[10],u=n+a+f;if(u>0){let d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(h-c)*d,this._y=(r-l)*d,this._z=(o-s)*d}else if(n>a&&n>f){let d=2*Math.sqrt(1+n-a-f);this._w=(h-c)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+l)/d}else if(a>f){let d=2*Math.sqrt(1+a-n-f);this._w=(r-l)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(c+h)/d}else{let d=2*Math.sqrt(1+f-n-a);this._w=(o-s)/d,this._x=(r+l)/d,this._y=(c+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(re(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-s*a,this._w=o*h-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let c=1-e;if(a<.9995){let l=Math.acos(a),h=Math.sin(l);c=Math.sin(c*l)/h,e=Math.sin(e*l)/h,this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+o*e,this._onChangeCallback()}else this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+o*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},V=class i{static{i.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Yu.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Yu.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*n),h=2*(a*e-r*s),f=2*(r*n-o*e);return this.x=e+c*l+o*f-a*h,this.y=n+c*h+a*l-r*f,this.z=s+c*f+r*h-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=re(this.x,t.x,e.x),this.y=re(this.y,t.y,e.y),this.z=re(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=re(this.x,t,e),this.y=re(this.y,t,e),this.z=re(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(re(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Yc.copy(this).projectOnVector(t),this.sub(Yc)}reflect(t){return this.sub(Yc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(re(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Yc=new V,Yu=new Ci,Kt=class i{static{i.prototype.isMatrix3=!0}constructor(t,e,n,s,r,o,a,c,l){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l)}set(t,e,n,s,r,o,a,c,l){let h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],f=n[7],u=n[2],d=n[5],x=n[8],v=s[0],g=s[3],p=s[6],S=s[1],C=s[4],M=s[7],w=s[2],y=s[5],A=s[8];return r[0]=o*v+a*S+c*w,r[3]=o*g+a*C+c*y,r[6]=o*p+a*M+c*A,r[1]=l*v+h*S+f*w,r[4]=l*g+h*C+f*y,r[7]=l*p+h*M+f*A,r[2]=u*v+d*S+x*w,r[5]=u*g+d*C+x*y,r[8]=u*p+d*M+x*A,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8];return e*o*h-e*a*l-n*r*h+n*a*c+s*r*l-s*o*c}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],f=h*o-a*l,u=a*c-h*r,d=l*r-o*c,x=e*f+n*u+s*d;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/x;return t[0]=f*v,t[1]=(s*l-h*n)*v,t[2]=(a*n-s*o)*v,t[3]=u*v,t[4]=(h*e-s*c)*v,t[5]=(s*r-a*e)*v,t[6]=d*v,t[7]=(n*c-l*e)*v,t[8]=(o*e-n*r)*v,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return Us("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Zc.makeScale(t,e)),this}rotate(t){return Us("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Zc.makeRotation(-t)),this}translate(t,e){return Us("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Zc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Zc=new Kt,Zu=new Kt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ju=new Kt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function sm(){let i={enabled:!0,workingColorSpace:Io,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===ve&&(s.r=Yi(s.r),s.g=Yi(s.g),s.b=Yi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===ve&&(s.r=Er(s.r),s.g=Er(s.g),s.b=Er(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ki?Po:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Us("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Us("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Io]:{primaries:t,whitePoint:n,transfer:Po,toXYZ:Zu,fromXYZ:Ju,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Cn},outputColorSpaceConfig:{drawingBufferColorSpace:Cn}},[Cn]:{primaries:t,whitePoint:n,transfer:ve,toXYZ:Zu,fromXYZ:Ju,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Cn}}}),i}var ce=sm();function Yi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Er(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var lr,al=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{lr===void 0&&(lr=Ir("canvas")),lr.width=t.width,lr.height=t.height;let s=lr.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=lr}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Ir("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Yi(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Yi(e[n]/255)*255):e[n]=Yi(e[n]);return{data:e,width:t.width,height:t.height}}else return qt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},rm=0,Dr=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:rm++}),this.uuid=qi(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Jc(s[o].image)):r.push(Jc(s[o]))}else r=Jc(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Jc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?al.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(qt("Texture: Unable to serialize Texture."),{})}var om=0,$c=new V,gn=class i extends Ei{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=wi,s=wi,r=je,o=ys,a=jn,c=Nn,l=i.DEFAULT_ANISOTROPY,h=Ki){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:om++}),this.uuid=qi(),this.name="",this.source=new Dr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Ct(0,0),this.repeat=new Ct(1,1),this.center=new Ct(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Kt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize($c).x}get height(){return this.source.getSize($c).y}get depth(){return this.source.getSize($c).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){qt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){qt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==zh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case sl:t.x=t.x-Math.floor(t.x);break;case wi:t.x=t.x<0?0:1;break;case rl:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case sl:t.y=t.y-Math.floor(t.y);break;case wi:t.y=t.y<0?0:1;break;case rl:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};gn.DEFAULT_IMAGE=null;gn.DEFAULT_MAPPING=zh;gn.DEFAULT_ANISOTROPY=1;var Re=class i{static{i.prototype.isVector4=!0}constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,c=t.elements,l=c[0],h=c[4],f=c[8],u=c[1],d=c[5],x=c[9],v=c[2],g=c[6],p=c[10];if(Math.abs(h-u)<.01&&Math.abs(f-v)<.01&&Math.abs(x-g)<.01){if(Math.abs(h+u)<.1&&Math.abs(f+v)<.1&&Math.abs(x+g)<.1&&Math.abs(l+d+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let C=(l+1)/2,M=(d+1)/2,w=(p+1)/2,y=(h+u)/4,A=(f+v)/4,_=(x+g)/4;return C>M&&C>w?C<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(C),s=y/n,r=A/n):M>w?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=y/s,r=_/s):w<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(w),n=A/r,s=_/r),this.set(n,s,r,e),this}let S=Math.sqrt((g-x)*(g-x)+(f-v)*(f-v)+(u-h)*(u-h));return Math.abs(S)<.001&&(S=1),this.x=(g-x)/S,this.y=(f-v)/S,this.z=(u-h)/S,this.w=Math.acos((l+d+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=re(this.x,t.x,e.x),this.y=re(this.y,t.y,e.y),this.z=re(this.z,t.z,e.z),this.w=re(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=re(this.x,t,e),this.y=re(this.y,t,e),this.z=re(this.z,t,e),this.w=re(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(re(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ll=class extends Ei{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:je,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Re(0,0,t,e),this.scissorTest=!1,this.viewport=new Re(0,0,t,e),this.textures=[];let s={width:t,height:e,depth:n.depth},r=new gn(s),o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:je,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Dr(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},xn=class extends ll{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Do=class extends gn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=on,this.minFilter=on,this.wrapR=wi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var cl=class extends gn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=on,this.minFilter=on,this.wrapR=wi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var de=class i{static{i.prototype.isMatrix4=!0}constructor(t,e,n,s,r,o,a,c,l,h,f,u,d,x,v,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l,h,f,u,d,x,v,g)}set(t,e,n,s,r,o,a,c,l,h,f,u,d,x,v,g){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=c,p[2]=l,p[6]=h,p[10]=f,p[14]=u,p[3]=d,p[7]=x,p[11]=v,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/cr.setFromMatrixColumn(t,0).length(),r=1/cr.setFromMatrixColumn(t,1).length(),o=1/cr.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let u=o*h,d=o*f,x=a*h,v=a*f;e[0]=c*h,e[4]=-c*f,e[8]=l,e[1]=d+x*l,e[5]=u-v*l,e[9]=-a*c,e[2]=v-u*l,e[6]=x+d*l,e[10]=o*c}else if(t.order==="YXZ"){let u=c*h,d=c*f,x=l*h,v=l*f;e[0]=u+v*a,e[4]=x*a-d,e[8]=o*l,e[1]=o*f,e[5]=o*h,e[9]=-a,e[2]=d*a-x,e[6]=v+u*a,e[10]=o*c}else if(t.order==="ZXY"){let u=c*h,d=c*f,x=l*h,v=l*f;e[0]=u-v*a,e[4]=-o*f,e[8]=x+d*a,e[1]=d+x*a,e[5]=o*h,e[9]=v-u*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){let u=o*h,d=o*f,x=a*h,v=a*f;e[0]=c*h,e[4]=x*l-d,e[8]=u*l+v,e[1]=c*f,e[5]=v*l+u,e[9]=d*l-x,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){let u=o*c,d=o*l,x=a*c,v=a*l;e[0]=c*h,e[4]=v-u*f,e[8]=x*f+d,e[1]=f,e[5]=o*h,e[9]=-a*h,e[2]=-l*h,e[6]=d*f+x,e[10]=u-v*f}else if(t.order==="XZY"){let u=o*c,d=o*l,x=a*c,v=a*l;e[0]=c*h,e[4]=-f,e[8]=l*h,e[1]=u*f+v,e[5]=o*h,e[9]=d*f-x,e[2]=x*f-d,e[6]=a*h,e[10]=v*f+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(am,t,lm)}lookAt(t,e,n){let s=this.elements;return zn.subVectors(t,e),zn.lengthSq()===0&&(zn.z=1),zn.normalize(),os.crossVectors(n,zn),os.lengthSq()===0&&(Math.abs(n.z)===1?zn.x+=1e-4:zn.z+=1e-4,zn.normalize(),os.crossVectors(n,zn)),os.normalize(),ba.crossVectors(zn,os),s[0]=os.x,s[4]=ba.x,s[8]=zn.x,s[1]=os.y,s[5]=ba.y,s[9]=zn.y,s[2]=os.z,s[6]=ba.z,s[10]=zn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],f=n[5],u=n[9],d=n[13],x=n[2],v=n[6],g=n[10],p=n[14],S=n[3],C=n[7],M=n[11],w=n[15],y=s[0],A=s[4],_=s[8],b=s[12],P=s[1],F=s[5],O=s[9],Y=s[13],U=s[2],H=s[6],Z=s[10],W=s[14],ct=s[3],R=s[7],K=s[11],it=s[15];return r[0]=o*y+a*P+c*U+l*ct,r[4]=o*A+a*F+c*H+l*R,r[8]=o*_+a*O+c*Z+l*K,r[12]=o*b+a*Y+c*W+l*it,r[1]=h*y+f*P+u*U+d*ct,r[5]=h*A+f*F+u*H+d*R,r[9]=h*_+f*O+u*Z+d*K,r[13]=h*b+f*Y+u*W+d*it,r[2]=x*y+v*P+g*U+p*ct,r[6]=x*A+v*F+g*H+p*R,r[10]=x*_+v*O+g*Z+p*K,r[14]=x*b+v*Y+g*W+p*it,r[3]=S*y+C*P+M*U+w*ct,r[7]=S*A+C*F+M*H+w*R,r[11]=S*_+C*O+M*Z+w*K,r[15]=S*b+C*Y+M*W+w*it,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],h=t[2],f=t[6],u=t[10],d=t[14],x=t[3],v=t[7],g=t[11],p=t[15],S=c*d-l*u,C=a*d-l*f,M=a*u-c*f,w=o*d-l*h,y=o*u-c*h,A=o*f-a*h;return e*(v*S-g*C+p*M)-n*(x*S-g*w+p*y)+s*(x*C-v*w+p*A)-r*(x*M-v*y+g*A)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],o=t[5],a=t[9],c=t[2],l=t[6],h=t[10];return e*(o*h-a*l)-n*(r*h-a*c)+s*(r*l-o*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],f=t[9],u=t[10],d=t[11],x=t[12],v=t[13],g=t[14],p=t[15],S=e*a-n*o,C=e*c-s*o,M=e*l-r*o,w=n*c-s*a,y=n*l-r*a,A=s*l-r*c,_=h*v-f*x,b=h*g-u*x,P=h*p-d*x,F=f*g-u*v,O=f*p-d*v,Y=u*p-d*g,U=S*Y-C*O+M*F+w*P-y*b+A*_;if(U===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let H=1/U;return t[0]=(a*Y-c*O+l*F)*H,t[1]=(s*O-n*Y-r*F)*H,t[2]=(v*A-g*y+p*w)*H,t[3]=(u*y-f*A-d*w)*H,t[4]=(c*P-o*Y-l*b)*H,t[5]=(e*Y-s*P+r*b)*H,t[6]=(g*M-x*A-p*C)*H,t[7]=(h*A-u*M+d*C)*H,t[8]=(o*O-a*P+l*_)*H,t[9]=(n*P-e*O-r*_)*H,t[10]=(x*y-v*M+p*S)*H,t[11]=(f*M-h*y-d*S)*H,t[12]=(a*b-o*F-c*_)*H,t[13]=(e*F-n*b+s*_)*H,t[14]=(v*C-x*w-g*S)*H,t[15]=(h*w-f*C+u*S)*H,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,c=t.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,h=o+o,f=a+a,u=r*l,d=r*h,x=r*f,v=o*h,g=o*f,p=a*f,S=c*l,C=c*h,M=c*f,w=n.x,y=n.y,A=n.z;return s[0]=(1-(v+p))*w,s[1]=(d+M)*w,s[2]=(x-C)*w,s[3]=0,s[4]=(d-M)*y,s[5]=(1-(u+p))*y,s[6]=(g+S)*y,s[7]=0,s[8]=(x+C)*A,s[9]=(g-S)*A,s[10]=(1-(u+v))*A,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let o=cr.set(s[0],s[1],s[2]).length(),a=cr.set(s[4],s[5],s[6]).length(),c=cr.set(s[8],s[9],s[10]).length();r<0&&(o=-o),oi.copy(this);let l=1/o,h=1/a,f=1/c;return oi.elements[0]*=l,oi.elements[1]*=l,oi.elements[2]*=l,oi.elements[4]*=h,oi.elements[5]*=h,oi.elements[6]*=h,oi.elements[8]*=f,oi.elements[9]*=f,oi.elements[10]*=f,e.setFromRotationMatrix(oi),n.x=o,n.y=a,n.z=c,this}makePerspective(t,e,n,s,r,o,a=hi,c=!1){let l=this.elements,h=2*r/(e-t),f=2*r/(n-s),u=(e+t)/(e-t),d=(n+s)/(n-s),x,v;if(c)x=r/(o-r),v=o*r/(o-r);else if(a===hi)x=-(o+r)/(o-r),v=-2*o*r/(o-r);else if(a===Rr)x=-o/(o-r),v=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=f,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=x,l[14]=v,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=hi,c=!1){let l=this.elements,h=2/(e-t),f=2/(n-s),u=-(e+t)/(e-t),d=-(n+s)/(n-s),x,v;if(c)x=1/(o-r),v=o/(o-r);else if(a===hi)x=-2/(o-r),v=-(o+r)/(o-r);else if(a===Rr)x=-1/(o-r),v=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=0,l[12]=u,l[1]=0,l[5]=f,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=x,l[14]=v,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},cr=new V,oi=new de,am=new V(0,0,0),lm=new V(1,1,1),os=new V,ba=new V,zn=new V,$u=new de,Ku=new Ci,ui=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],f=s[2],u=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(re(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-re(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(re(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-re(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(re(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-re(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:qt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return $u.makeRotationFromQuaternion(t),this.setFromRotationMatrix($u,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Ku.setFromEuler(this),this.setFromQuaternion(Ku,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ui.DEFAULT_ORDER="XYZ";var Ur=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},cm=0,ju=new V,hr=new Ci,ki=new de,Ta=new V,go=new V,hm=new V,um=new Ci,Qu=new V(1,0,0),tf=new V(0,1,0),ef=new V(0,0,1),nf={type:"added"},fm={type:"removed"},ur={type:"childadded",child:null},Kc={type:"childremoved",child:null},Ae=class i extends Ei{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:cm++}),this.uuid=qi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new V,e=new ui,n=new Ci,s=new V(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new de},normalMatrix:{value:new Kt}}),this.matrix=new de,this.matrixWorld=new de,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ur,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return hr.setFromAxisAngle(t,e),this.quaternion.multiply(hr),this}rotateOnWorldAxis(t,e){return hr.setFromAxisAngle(t,e),this.quaternion.premultiply(hr),this}rotateX(t){return this.rotateOnAxis(Qu,t)}rotateY(t){return this.rotateOnAxis(tf,t)}rotateZ(t){return this.rotateOnAxis(ef,t)}translateOnAxis(t,e){return ju.copy(t).applyQuaternion(this.quaternion),this.position.add(ju.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Qu,t)}translateY(t){return this.translateOnAxis(tf,t)}translateZ(t){return this.translateOnAxis(ef,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ki.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Ta.copy(t):Ta.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),go.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ki.lookAt(go,Ta,this.up):ki.lookAt(Ta,go,this.up),this.quaternion.setFromRotationMatrix(ki),s&&(ki.extractRotation(s.matrixWorld),hr.setFromRotationMatrix(ki),this.quaternion.premultiply(hr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Zt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(nf),ur.child=t,this.dispatchEvent(ur),ur.child=null):Zt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(fm),Kc.child=t,this.dispatchEvent(Kc),Kc.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ki.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ki.multiply(t.parent.matrixWorld)),t.applyMatrix4(ki),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(nf),ur.child=t,this.dispatchEvent(ur),ur.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(go,t,hm),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(go,um,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let f=c[l];r(t.shapes,f)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){let a=o(t.geometries),c=o(t.materials),l=o(t.textures),h=o(t.images),f=o(t.shapes),u=o(t.skeletons),d=o(t.animations),x=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),f.length>0&&(n.shapes=f),u.length>0&&(n.skeletons=u),d.length>0&&(n.animations=d),x.length>0&&(n.nodes=x)}return n.object=s,n;function o(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Ae.DEFAULT_UP=new V(0,1,0);Ae.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ae.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ae=class extends Ae{constructor(){super(),this.isGroup=!0,this.type="Group"}},dm={type:"move"},Nr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ae,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ae,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new V,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new V),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ae,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new V,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new V,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(let v of t.hand.values()){let g=e.getJointPose(v,n),p=this._getHandJoint(l,v);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}let h=l.joints["index-finger-tip"],f=l.joints["thumb-tip"],u=h.position.distanceTo(f.position),d=.02,x=.005;l.inputState.pinching&&u>d+x?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&u<=d-x&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(dm)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new ae;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},cd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},as={h:0,s:0,l:0},wa={h:0,s:0,l:0};function jc(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Ut=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Cn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ce.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=ce.workingColorSpace){return this.r=t,this.g=e,this.b=n,ce.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=ce.workingColorSpace){if(t=Zh(t,1),e=re(e,0,1),n=re(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=jc(o,r,t+1/3),this.g=jc(o,r,t),this.b=jc(o,r,t-1/3)}return ce.colorSpaceToWorking(this,s),this}setStyle(t,e=Cn){function n(r){r!==void 0&&parseFloat(r)<1&&qt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:qt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);qt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Cn){let n=cd[t.toLowerCase()];return n!==void 0?this.setHex(n,e):qt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Yi(t.r),this.g=Yi(t.g),this.b=Yi(t.b),this}copyLinearToSRGB(t){return this.r=Er(t.r),this.g=Er(t.g),this.b=Er(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Cn){return ce.workingToColorSpace(mn.copy(this),t),Math.round(re(mn.r*255,0,255))*65536+Math.round(re(mn.g*255,0,255))*256+Math.round(re(mn.b*255,0,255))}getHexString(t=Cn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ce.workingColorSpace){ce.workingToColorSpace(mn.copy(this),e);let n=mn.r,s=mn.g,r=mn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,h=(a+o)/2;if(a===o)c=0,l=0;else{let f=o-a;switch(l=h<=.5?f/(o+a):f/(2-o-a),o){case n:c=(s-r)/f+(s<r?6:0);break;case s:c=(r-n)/f+2;break;case r:c=(n-s)/f+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=ce.workingColorSpace){return ce.workingToColorSpace(mn.copy(this),e),t.r=mn.r,t.g=mn.g,t.b=mn.b,t}getStyle(t=Cn){ce.workingToColorSpace(mn.copy(this),t);let e=mn.r,n=mn.g,s=mn.b;return t!==Cn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(as),this.setHSL(as.h+t,as.s+e,as.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(as),t.getHSL(wa);let n=Ao(as.h,wa.h,e),s=Ao(as.s,wa.s,e),r=Ao(as.l,wa.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},mn=new Ut;Ut.NAMES=cd;var Ns=class extends Ae{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ui,this.environmentIntensity=1,this.environmentRotation=new ui,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},ai=new V,Vi=new V,Qc=new V,Gi=new V,fr=new V,dr=new V,sf=new V,th=new V,eh=new V,nh=new V,ih=new Re,sh=new Re,rh=new Re,Xi=class i{constructor(t=new V,e=new V,n=new V){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),ai.subVectors(t,e),s.cross(ai);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){ai.subVectors(s,e),Vi.subVectors(n,e),Qc.subVectors(t,e);let o=ai.dot(ai),a=ai.dot(Vi),c=ai.dot(Qc),l=Vi.dot(Vi),h=Vi.dot(Qc),f=o*l-a*a;if(f===0)return r.set(0,0,0),null;let u=1/f,d=(l*c-a*h)*u,x=(o*h-a*c)*u;return r.set(1-d-x,x,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Gi)===null?!1:Gi.x>=0&&Gi.y>=0&&Gi.x+Gi.y<=1}static getInterpolation(t,e,n,s,r,o,a,c){return this.getBarycoord(t,e,n,s,Gi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Gi.x),c.addScaledVector(o,Gi.y),c.addScaledVector(a,Gi.z),c)}static getInterpolatedAttribute(t,e,n,s,r,o){return ih.setScalar(0),sh.setScalar(0),rh.setScalar(0),ih.fromBufferAttribute(t,e),sh.fromBufferAttribute(t,n),rh.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(ih,r.x),o.addScaledVector(sh,r.y),o.addScaledVector(rh,r.z),o}static isFrontFacing(t,e,n,s){return ai.subVectors(n,e),Vi.subVectors(t,e),ai.cross(Vi).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ai.subVectors(this.c,this.b),Vi.subVectors(this.a,this.b),ai.cross(Vi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;fr.subVectors(s,n),dr.subVectors(r,n),th.subVectors(t,n);let c=fr.dot(th),l=dr.dot(th);if(c<=0&&l<=0)return e.copy(n);eh.subVectors(t,s);let h=fr.dot(eh),f=dr.dot(eh);if(h>=0&&f<=h)return e.copy(s);let u=c*f-h*l;if(u<=0&&c>=0&&h<=0)return o=c/(c-h),e.copy(n).addScaledVector(fr,o);nh.subVectors(t,r);let d=fr.dot(nh),x=dr.dot(nh);if(x>=0&&d<=x)return e.copy(r);let v=d*l-c*x;if(v<=0&&l>=0&&x<=0)return a=l/(l-x),e.copy(n).addScaledVector(dr,a);let g=h*x-d*f;if(g<=0&&f-h>=0&&d-x>=0)return sf.subVectors(r,s),a=(f-h)/(f-h+(d-x)),e.copy(s).addScaledVector(sf,a);let p=1/(g+v+u);return o=v*p,a=u*p,e.copy(n).addScaledVector(fr,o).addScaledVector(dr,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Ri=class{constructor(t=new V(1/0,1/0,1/0),e=new V(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(li.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(li.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=li.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,li):li.fromBufferAttribute(r,o),li.applyMatrix4(t.matrixWorld),this.expandByPoint(li);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Aa.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Aa.copy(n.boundingBox)),Aa.applyMatrix4(t.matrixWorld),this.union(Aa)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,li),li.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(xo),Ea.subVectors(this.max,xo),pr.subVectors(t.a,xo),mr.subVectors(t.b,xo),gr.subVectors(t.c,xo),ls.subVectors(mr,pr),cs.subVectors(gr,mr),Is.subVectors(pr,gr);let e=[0,-ls.z,ls.y,0,-cs.z,cs.y,0,-Is.z,Is.y,ls.z,0,-ls.x,cs.z,0,-cs.x,Is.z,0,-Is.x,-ls.y,ls.x,0,-cs.y,cs.x,0,-Is.y,Is.x,0];return!oh(e,pr,mr,gr,Ea)||(e=[1,0,0,0,1,0,0,0,1],!oh(e,pr,mr,gr,Ea))?!1:(Ca.crossVectors(ls,cs),e=[Ca.x,Ca.y,Ca.z],oh(e,pr,mr,gr,Ea))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,li).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(li).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Hi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Hi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Hi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Hi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Hi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Hi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Hi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Hi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Hi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Hi=[new V,new V,new V,new V,new V,new V,new V,new V],li=new V,Aa=new Ri,pr=new V,mr=new V,gr=new V,ls=new V,cs=new V,Is=new V,xo=new V,Ea=new V,Ca=new V,Ps=new V;function oh(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Ps.fromArray(i,r);let a=s.x*Math.abs(Ps.x)+s.y*Math.abs(Ps.y)+s.z*Math.abs(Ps.z),c=t.dot(Ps),l=e.dot(Ps),h=n.dot(Ps);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}var Xe=new V,Ra=new Ct,pm=0,qe=class extends Ei{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:pm++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=qh,this.updateRanges=[],this.gpuType=Kn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Ra.fromBufferAttribute(this,e),Ra.applyMatrix3(t),this.setXY(e,Ra.x,Ra.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Xe.fromBufferAttribute(this,e),Xe.applyMatrix3(t),this.setXYZ(e,Xe.x,Xe.y,Xe.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Xe.fromBufferAttribute(this,e),Xe.applyMatrix4(t),this.setXYZ(e,Xe.x,Xe.y,Xe.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Xe.fromBufferAttribute(this,e),Xe.applyNormalMatrix(t),this.setXYZ(e,Xe.x,Xe.y,Xe.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Xe.fromBufferAttribute(this,e),Xe.transformDirection(t),this.setXYZ(e,Xe.x,Xe.y,Xe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=ci(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ye(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=ci(e,this.array)),e}setX(t,e){return this.normalized&&(e=ye(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=ci(e,this.array)),e}setY(t,e){return this.normalized&&(e=ye(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=ci(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ye(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=ci(e,this.array)),e}setW(t,e){return this.normalized&&(e=ye(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=ye(e,this.array),n=ye(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=ye(e,this.array),n=ye(n,this.array),s=ye(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=ye(e,this.array),n=ye(n,this.array),s=ye(s,this.array),r=ye(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}};var Uo=class extends qe{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var No=class extends qe{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Gt=class extends qe{constructor(t,e,n){super(new Float32Array(t),e,n)}},mm=new Ri,_o=new V,ah=new V,Zi=class{constructor(t=new V,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):mm.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;_o.subVectors(t,this.center);let e=_o.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(_o,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ah.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(_o.copy(t.center).add(ah)),this.expandByPoint(_o.copy(t.center).sub(ah))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},gm=0,Zn=new de,lh=new Ae,xr=new V,kn=new Ri,vo=new Ri,rn=new V,ee=class i extends Ei{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:gm++}),this.uuid=qi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(kp(t)?No:Uo)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Kt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Zn.makeRotationFromQuaternion(t),this.applyMatrix4(Zn),this}rotateX(t){return Zn.makeRotationX(t),this.applyMatrix4(Zn),this}rotateY(t){return Zn.makeRotationY(t),this.applyMatrix4(Zn),this}rotateZ(t){return Zn.makeRotationZ(t),this.applyMatrix4(Zn),this}translate(t,e,n){return Zn.makeTranslation(t,e,n),this.applyMatrix4(Zn),this}scale(t,e,n){return Zn.makeScale(t,e,n),this.applyMatrix4(Zn),this}lookAt(t){return lh.lookAt(t),lh.updateMatrix(),this.applyMatrix4(lh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(xr).negate(),this.translate(xr.x,xr.y,xr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Gt(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&qt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ri);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Zt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new V(-1/0,-1/0,-1/0),new V(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];kn.setFromBufferAttribute(r),this.morphTargetsRelative?(rn.addVectors(this.boundingBox.min,kn.min),this.boundingBox.expandByPoint(rn),rn.addVectors(this.boundingBox.max,kn.max),this.boundingBox.expandByPoint(rn)):(this.boundingBox.expandByPoint(kn.min),this.boundingBox.expandByPoint(kn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Zt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Zi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Zt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new V,1/0);return}if(t){let n=this.boundingSphere.center;if(kn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];vo.setFromBufferAttribute(a),this.morphTargetsRelative?(rn.addVectors(kn.min,vo.min),kn.expandByPoint(rn),rn.addVectors(kn.max,vo.max),kn.expandByPoint(rn)):(kn.expandByPoint(vo.min),kn.expandByPoint(vo.max))}kn.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)rn.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(rn));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)rn.fromBufferAttribute(a,l),c&&(xr.fromBufferAttribute(t,l),rn.add(xr)),s=Math.max(s,n.distanceToSquared(rn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Zt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Zt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new qe(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],c=[];for(let _=0;_<n.count;_++)a[_]=new V,c[_]=new V;let l=new V,h=new V,f=new V,u=new Ct,d=new Ct,x=new Ct,v=new V,g=new V;function p(_,b,P){l.fromBufferAttribute(n,_),h.fromBufferAttribute(n,b),f.fromBufferAttribute(n,P),u.fromBufferAttribute(r,_),d.fromBufferAttribute(r,b),x.fromBufferAttribute(r,P),h.sub(l),f.sub(l),d.sub(u),x.sub(u);let F=1/(d.x*x.y-x.x*d.y);isFinite(F)&&(v.copy(h).multiplyScalar(x.y).addScaledVector(f,-d.y).multiplyScalar(F),g.copy(f).multiplyScalar(d.x).addScaledVector(h,-x.x).multiplyScalar(F),a[_].add(v),a[b].add(v),a[P].add(v),c[_].add(g),c[b].add(g),c[P].add(g))}let S=this.groups;S.length===0&&(S=[{start:0,count:t.count}]);for(let _=0,b=S.length;_<b;++_){let P=S[_],F=P.start,O=P.count;for(let Y=F,U=F+O;Y<U;Y+=3)p(t.getX(Y+0),t.getX(Y+1),t.getX(Y+2))}let C=new V,M=new V,w=new V,y=new V;function A(_){w.fromBufferAttribute(s,_),y.copy(w);let b=a[_];C.copy(b),C.sub(w.multiplyScalar(w.dot(b))).normalize(),M.crossVectors(y,b);let F=M.dot(c[_])<0?-1:1;o.setXYZW(_,C.x,C.y,C.z,F)}for(let _=0,b=S.length;_<b;++_){let P=S[_],F=P.start,O=P.count;for(let Y=F,U=F+O;Y<U;Y+=3)A(t.getX(Y+0)),A(t.getX(Y+1)),A(t.getX(Y+2))}this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new qe(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);let s=new V,r=new V,o=new V,a=new V,c=new V,l=new V,h=new V,f=new V;if(t)for(let u=0,d=t.count;u<d;u+=3){let x=t.getX(u+0),v=t.getX(u+1),g=t.getX(u+2);s.fromBufferAttribute(e,x),r.fromBufferAttribute(e,v),o.fromBufferAttribute(e,g),h.subVectors(o,r),f.subVectors(s,r),h.cross(f),a.fromBufferAttribute(n,x),c.fromBufferAttribute(n,v),l.fromBufferAttribute(n,g),a.add(h),c.add(h),l.add(h),n.setXYZ(x,a.x,a.y,a.z),n.setXYZ(v,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let u=0,d=e.count;u<d;u+=3)s.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),o.fromBufferAttribute(e,u+2),h.subVectors(o,r),f.subVectors(s,r),h.cross(f),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)rn.fromBufferAttribute(t,e),rn.normalize(),t.setXYZ(e,rn.x,rn.y,rn.z)}toNonIndexed(){function t(a,c){let l=a.array,h=a.itemSize,f=a.normalized,u=new l.constructor(c.length*h),d=0,x=0;for(let v=0,g=c.length;v<g;v++){a.isInterleavedBufferAttribute?d=c[v]*a.data.stride+a.offset:d=c[v]*h;for(let p=0;p<h;p++)u[x++]=l[d++]}return new qe(u,h,f)}if(this.index===null)return qt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=t(c,n);e.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let h=0,f=l.length;h<f;h++){let u=l[h],d=t(u,n);c.push(d)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let f=0,u=l.length;f<u;f++){let d=l[f];h.push(d.toJSON(t.data))}h.length>0&&(s[c]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(e))}let r=t.morphAttributes;for(let l in r){let h=[],f=r[l];for(let u=0,d=f.length;u<d;u++)h.push(f[u].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let l=0,h=o.length;l<h;l++){let f=o[l];this.addGroup(f.start,f.count,f.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Fo=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=qh,this.updateRanges=[],this.version=0,this.uuid=qi()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=qi()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=qi()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer)));let e={uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride};return e.usage=this.usage,e}},En=new V,Fr=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)En.fromBufferAttribute(this,e),En.applyMatrix4(t),this.setXYZ(e,En.x,En.y,En.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)En.fromBufferAttribute(this,e),En.applyNormalMatrix(t),this.setXYZ(e,En.x,En.y,En.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)En.fromBufferAttribute(this,e),En.transformDirection(t),this.setXYZ(e,En.x,En.y,En.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=ci(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ye(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=ye(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=ye(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=ye(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=ye(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=ci(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=ci(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=ci(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=ci(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=ye(e,this.array),n=ye(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=ye(e,this.array),n=ye(n,this.array),s=ye(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=ye(e,this.array),n=ye(n,this.array),s=ye(s,this.array),r=ye(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){Lo("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new qe(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Lo("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},ch=new V,xm=new V,_m=new Kt,Vn=class{constructor(t=new V(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=ch.subVectors(n,e).cross(xm.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(ch),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(s,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||_m.getNormalMatrix(t),s=this.coplanarPoint(ch).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},vm=0,Jn=class extends Ei{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:vm++}),this.uuid=qi(),this.name="",this.type="Material",this.blending=Hr,this.side=Li,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ih,this.blendDst=Ph,this.blendEquation=ks,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ut(0,0,0),this.blendAlpha=0,this.depthFunc=Cr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=jf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ja,this.stencilZFail=Ja,this.stencilZPass=Ja,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){qt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){qt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Ut().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=t.iridescenceThicknessRange),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Vn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Ct().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ct().fromArray(t.clearcoatNormalScale)),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},us=class extends Jn{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ut(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},_r,yo=new V,vr=new V,yr=new V,Mr=new Ct,Mo=new Ct,hd=new de,Ia=new V,So=new V,Pa=new V,rf=new Ct,hh=new Ct,of=new Ct,Fs=class extends Ae{constructor(t=new us){if(super(),this.isSprite=!0,this.type="Sprite",_r===void 0){_r=new ee;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Fo(e,5);_r.setIndex([0,1,2,0,2,3]),_r.setAttribute("position",new Fr(n,3,0,!1)),_r.setAttribute("uv",new Fr(n,2,3,!1))}this.geometry=_r,this.material=t,this.center=new Ct(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&Zt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),vr.setFromMatrixScale(this.matrixWorld),hd.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),yr.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&vr.multiplyScalar(-yr.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let o=this.center;La(Ia.set(-.5,-.5,0),yr,o,vr,s,r),La(So.set(.5,-.5,0),yr,o,vr,s,r),La(Pa.set(.5,.5,0),yr,o,vr,s,r),rf.set(0,0),hh.set(1,0),of.set(1,1);let a=t.ray.intersectTriangle(Ia,So,Pa,!1,yo);if(a===null&&(La(So.set(-.5,.5,0),yr,o,vr,s,r),hh.set(0,1),a=t.ray.intersectTriangle(Ia,Pa,So,!1,yo),a===null))return;let c=t.ray.origin.distanceTo(yo);c<t.near||c>t.far||e.push({distance:c,point:yo.clone(),uv:Xi.getInterpolation(yo,Ia,So,Pa,rf,hh,of,new Ct),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}};function La(i,t,e,n,s,r){Mr.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(Mo.x=r*Mr.x-s*Mr.y,Mo.y=s*Mr.x+r*Mr.y):Mo.copy(Mr),i.copy(t),i.x+=Mo.x,i.y+=Mo.y,i.applyMatrix4(hd)}var Wi=new V,uh=new V,Da=new V,Ua=new V,Br=class{constructor(t=new V,e=new V(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Wi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Wi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Wi.copy(this.origin).addScaledVector(this.direction,e),Wi.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){uh.copy(t).add(e).multiplyScalar(.5),Da.copy(e).sub(t).normalize(),Ua.copy(this.origin).sub(uh);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Da),a=Ua.dot(this.direction),c=-Ua.dot(Da),l=Ua.lengthSq(),h=Math.abs(1-o*o),f,u,d,x;if(h>0)if(f=o*c-a,u=o*a-c,x=r*h,f>=0)if(u>=-x)if(u<=x){let v=1/h;f*=v,u*=v,d=f*(f+o*u+2*a)+u*(o*f+u+2*c)+l}else u=r,f=Math.max(0,-(o*u+a)),d=-f*f+u*(u+2*c)+l;else u=-r,f=Math.max(0,-(o*u+a)),d=-f*f+u*(u+2*c)+l;else u<=-x?(f=Math.max(0,-(-o*r+a)),u=f>0?-r:Math.min(Math.max(-r,-c),r),d=-f*f+u*(u+2*c)+l):u<=x?(f=0,u=Math.min(Math.max(-r,-c),r),d=u*(u+2*c)+l):(f=Math.max(0,-(o*r+a)),u=f>0?r:Math.min(Math.max(-r,-c),r),d=-f*f+u*(u+2*c)+l);else u=o>0?-r:r,f=Math.max(0,-(o*u+a)),d=-f*f+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(uh).addScaledVector(Da,u),d}intersectSphere(t,e){if(t.radius<0)return null;Wi.subVectors(t.center,this.origin);let n=Wi.dot(this.direction),s=Wi.dot(Wi)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,c,l=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,u=this.origin;return l>=0?(n=(t.min.x-u.x)*l,s=(t.max.x-u.x)*l):(n=(t.max.x-u.x)*l,s=(t.min.x-u.x)*l),h>=0?(r=(t.min.y-u.y)*h,o=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,o=(t.min.y-u.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),f>=0?(a=(t.min.z-u.z)*f,c=(t.max.z-u.z)*f):(a=(t.max.z-u.z)*f,c=(t.min.z-u.z)*f),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Wi)!==null}intersectTriangle(t,e,n,s,r){let o=this.origin,a=this.direction,c=a.x,l=a.y,h=a.z,f=t.x-o.x,u=t.y-o.y,d=t.z-o.z,x=e.x-o.x,v=e.y-o.y,g=e.z-o.z,p=n.x-o.x,S=n.y-o.y,C=n.z-o.z,M=Math.abs(c),w=Math.abs(l),y=Math.abs(h),A,_,b,P,F,O,Y,U,H,Z,W,ct;if(M>=w&&M>=y?(b=c,O=f,H=x,ct=p,c>=0?(A=l,_=h,P=u,F=d,Y=v,U=g,Z=S,W=C):(A=h,_=l,P=d,F=u,Y=g,U=v,Z=C,W=S)):w>=y?(b=l,O=u,H=v,ct=S,l>=0?(A=h,_=c,P=d,F=f,Y=g,U=x,Z=C,W=p):(A=c,_=h,P=f,F=d,Y=x,U=g,Z=p,W=C)):(b=h,O=d,H=g,ct=C,h>=0?(A=c,_=l,P=f,F=u,Y=x,U=v,Z=p,W=S):(A=l,_=c,P=u,F=f,Y=v,U=x,Z=S,W=p)),b===0)return null;let R=A/b,K=_/b,it=1/b,rt=P-R*O,at=F-K*O,vt=Y-R*H,_t=U-K*H,ft=Z-R*ct,j=W-K*ct,st=ft*_t-j*vt,Mt=rt*j-at*ft,At=vt*at-_t*rt;if(s){if(st<0||Mt<0||At<0)return null}else if((st<0||Mt<0||At<0)&&(st>0||Mt>0||At>0))return null;let Tt=st+Mt+At;if(Tt===0)return null;let Ot=it*(st*O+Mt*H+At*ct);return(Tt>0?Ot<0:Ot>0)?null:this.at(Ot/Tt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ve=class extends Jn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ut(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ui,this.combine=jo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},af=new de,Ls=new Br,Na=new Zi,lf=new V,Fa=new V,Ba=new V,Oa=new V,fh=new V,za=new V,cf=new V,ka=new V,ne=class extends Ae{constructor(t=new ee,e=new Ve){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){za.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=a[c],f=r[c];h!==0&&(fh.fromBufferAttribute(f,t),o?za.addScaledVector(fh,h):za.addScaledVector(fh.sub(e),h))}e.add(za)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Na.copy(n.boundingSphere),Na.applyMatrix4(r),Ls.copy(t.ray).recast(t.near),!(Na.containsPoint(Ls.origin)===!1&&(Ls.intersectSphere(Na,lf)===null||Ls.origin.distanceToSquared(lf)>(t.far-t.near)**2))&&(af.copy(r).invert(),Ls.copy(t.ray).applyMatrix4(af),!(n.boundingBox!==null&&Ls.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Ls)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,f=r.attributes.normal,u=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let x=0,v=u.length;x<v;x++){let g=u[x],p=o[g.materialIndex],S=Math.max(g.start,d.start),C=Math.min(a.count,Math.min(g.start+g.count,d.start+d.count));for(let M=S,w=C;M<w;M+=3){let y=a.getX(M),A=a.getX(M+1),_=a.getX(M+2);s=Va(this,p,t,n,l,h,f,y,A,_),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let x=Math.max(0,d.start),v=Math.min(a.count,d.start+d.count);for(let g=x,p=v;g<p;g+=3){let S=a.getX(g),C=a.getX(g+1),M=a.getX(g+2);s=Va(this,o,t,n,l,h,f,S,C,M),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let x=0,v=u.length;x<v;x++){let g=u[x],p=o[g.materialIndex],S=Math.max(g.start,d.start),C=Math.min(c.count,Math.min(g.start+g.count,d.start+d.count));for(let M=S,w=C;M<w;M+=3){let y=M,A=M+1,_=M+2;s=Va(this,p,t,n,l,h,f,y,A,_),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let x=Math.max(0,d.start),v=Math.min(c.count,d.start+d.count);for(let g=x,p=v;g<p;g+=3){let S=g,C=g+1,M=g+2;s=Va(this,o,t,n,l,h,f,S,C,M),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}};function ym(i,t,e,n,s,r,o,a){let c;if(t.side===un?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,t.side===Li,a),c===null)return null;ka.copy(a),ka.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(ka);return l<e.near||l>e.far?null:{distance:l,point:ka.clone(),object:i}}function Va(i,t,e,n,s,r,o,a,c,l){i.getVertexPosition(a,Fa),i.getVertexPosition(c,Ba),i.getVertexPosition(l,Oa);let h=ym(i,t,e,n,Fa,Ba,Oa,cf);if(h){let f=new V;Xi.getBarycoord(cf,Fa,Ba,Oa,f),s&&(h.uv=Xi.getInterpolatedAttribute(s,a,c,l,f,new Ct)),r&&(h.uv1=Xi.getInterpolatedAttribute(r,a,c,l,f,new Ct)),o&&(h.normal=Xi.getInterpolatedAttribute(o,a,c,l,f,new V),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a,b:c,c:l,normal:new V,materialIndex:0};Xi.getNormal(Fa,Ba,Oa,u.normal),h.face=u,h.barycoord=f}return h}var Bo=class extends gn{constructor(t=null,e=1,n=1,s,r,o,a,c,l=on,h=on,f,u){super(null,o,a,c,l,h,s,r,f,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ji=class extends qe{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Sr=new de,hf=new de,Ga=[],uf=new Ri,Mm=new de,bo=new ne,To=new Zi,fi=class extends ne{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Ji(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Mm)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Ri),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Sr),uf.copy(t.boundingBox).applyMatrix4(Sr),this.boundingBox.union(uf)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Zi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Sr),To.copy(t.boundingSphere).applyMatrix4(Sr),this.boundingSphere.union(To)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(bo.geometry=this.geometry,bo.material=this.material,bo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),To.copy(this.boundingSphere),To.applyMatrix4(n),t.ray.intersectsSphere(To)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Sr),hf.multiplyMatrices(n,Sr),bo.matrixWorld=hf,bo.raycast(t,Ga);for(let o=0,a=Ga.length;o<a;o++){let c=Ga[o];c.instanceId=r,c.object=this,e.push(c)}Ga.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Ji(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Bo(new Float32Array(s*this.count),s,this.count,kl,Kn));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*t;return r[c]=a,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Ds=new Zi,Sm=new Ct(.5,.5),Ha=new V,Or=class{constructor(t=new Vn,e=new Vn,n=new Vn,s=new Vn,r=new Vn,o=new Vn){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=hi,n=!1){let s=this.planes,r=t.elements,o=r[0],a=r[1],c=r[2],l=r[3],h=r[4],f=r[5],u=r[6],d=r[7],x=r[8],v=r[9],g=r[10],p=r[11],S=r[12],C=r[13],M=r[14],w=r[15];if(s[0].setComponents(l-o,d-h,p-x,w-S).normalize(),s[1].setComponents(l+o,d+h,p+x,w+S).normalize(),s[2].setComponents(l+a,d+f,p+v,w+C).normalize(),s[3].setComponents(l-a,d-f,p-v,w-C).normalize(),n)s[4].setComponents(c,u,g,M).normalize(),s[5].setComponents(l-c,d-u,p-g,w-M).normalize();else if(s[4].setComponents(l-c,d-u,p-g,w-M).normalize(),e===hi)s[5].setComponents(l+c,d+u,p+g,w+M).normalize();else if(e===Rr)s[5].setComponents(c,u,g,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ds.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ds.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ds)}intersectsSprite(t){Ds.center.set(0,0,0);let e=Sm.distanceTo(t.center);return Ds.radius=.7071067811865476+e,Ds.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ds)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Ha.x=s.normal.x>0?t.max.x:t.min.x,Ha.y=s.normal.y>0?t.max.y:t.min.y,Ha.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Ha)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var fs=class extends Jn{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ut(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},ff=new de,Sh=new Br,Wa=new Zi,Xa=new V,Ii=class extends Ae{constructor(t=new ee,e=new fs){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Wa.copy(n.boundingSphere),Wa.applyMatrix4(s),Wa.radius+=r,t.ray.intersectsSphere(Wa)===!1)return;ff.copy(s).invert(),Sh.copy(t.ray).applyMatrix4(ff);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,f=n.attributes.position;if(l!==null){let u=Math.max(0,o.start),d=Math.min(l.count,o.start+o.count);for(let x=u,v=d;x<v;x++){let g=l.getX(x);Xa.fromBufferAttribute(f,g),df(Xa,g,c,s,t,e,this)}}else{let u=Math.max(0,o.start),d=Math.min(f.count,o.start+o.count);for(let x=u,v=d;x<v;x++)Xa.fromBufferAttribute(f,x),df(Xa,x,c,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function df(i,t,e,n,s,r,o){let a=Sh.distanceSqToPoint(i);if(a<e){let c=new V;Sh.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Oo=class extends gn{constructor(t=[],e=vs,n,s,r,o,a,c,l,h){super(t,e,n,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Bs=class extends gn{constructor(t,e,n,s,r,o,a,c,l){super(t,e,n,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var ds=class extends gn{constructor(t,e,n=pi,s,r,o,a=on,c=on,l,h=Ai,f=1){if(h!==Ai&&h!==Ms)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:t,height:e,depth:f};super(u,s,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Dr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},hl=class extends ds{constructor(t,e=pi,n=vs,s,r,o=on,a=on,c,l=Ai){let h={width:t,height:t,depth:1},f=[h,h,h,h,h,h];super(t,t,e,n,s,r,o,a,c,l),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},zo=class extends gn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},an=class i extends ee{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],h=[],f=[],u=0,d=0;x("z","y","x",-1,-1,n,e,t,o,r,0),x("z","y","x",1,-1,n,e,-t,o,r,1),x("x","z","y",1,1,t,n,e,s,o,2),x("x","z","y",1,-1,t,n,-e,s,o,3),x("x","y","z",1,-1,t,e,n,s,r,4),x("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new Gt(l,3)),this.setAttribute("normal",new Gt(h,3)),this.setAttribute("uv",new Gt(f,2));function x(v,g,p,S,C,M,w,y,A,_,b){let P=M/A,F=w/_,O=M/2,Y=w/2,U=y/2,H=A+1,Z=_+1,W=0,ct=0,R=new V;for(let K=0;K<Z;K++){let it=K*F-Y;for(let rt=0;rt<H;rt++){let at=rt*P-O;R[v]=at*S,R[g]=it*C,R[p]=U,l.push(R.x,R.y,R.z),R[v]=0,R[g]=0,R[p]=y>0?1:-1,h.push(R.x,R.y,R.z),f.push(rt/A),f.push(1-K/_),W+=1}}for(let K=0;K<_;K++)for(let it=0;it<A;it++){let rt=u+it+H*K,at=u+it+H*(K+1),vt=u+(it+1)+H*(K+1),_t=u+(it+1)+H*K;c.push(rt,at,_t),c.push(at,vt,_t),ct+=6}a.addGroup(d,ct,b),d+=ct,u+=W}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var Os=class i extends ee{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],o=[],a=[],c=[],l=new V,h=new Ct;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let f=0,u=3;f<=e;f++,u+=3){let d=n+f/e*s;l.x=t*Math.cos(d),l.y=t*Math.sin(d),o.push(l.x,l.y,l.z),a.push(0,0,1),h.x=(o[u]/t+1)/2,h.y=(o[u+1]/t+1)/2,c.push(h.x,h.y)}for(let f=1;f<=e;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new Gt(o,3)),this.setAttribute("normal",new Gt(a,3)),this.setAttribute("uv",new Gt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Ln=class i extends ee{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],f=[],u=[],d=[],x=0,v=[],g=n/2,p=0;S(),o===!1&&(t>0&&C(!0),e>0&&C(!1)),this.setIndex(h),this.setAttribute("position",new Gt(f,3)),this.setAttribute("normal",new Gt(u,3)),this.setAttribute("uv",new Gt(d,2));function S(){let M=new V,w=new V,y=0,A=(e-t)/n;for(let _=0;_<=r;_++){let b=[],P=_/r,F=P*(e-t)+t;for(let O=0;O<=s;O++){let Y=O/s,U=Y*c+a,H=Math.sin(U),Z=Math.cos(U);w.x=F*H,w.y=-P*n+g,w.z=F*Z,f.push(w.x,w.y,w.z),M.set(H,A,Z).normalize(),u.push(M.x,M.y,M.z),d.push(Y,1-P),b.push(x++)}v.push(b)}for(let _=0;_<s;_++)for(let b=0;b<r;b++){let P=v[b][_],F=v[b+1][_],O=v[b+1][_+1],Y=v[b][_+1];(t>0||b!==0)&&(h.push(P,F,Y),y+=3),(e>0||b!==r-1)&&(h.push(F,O,Y),y+=3)}l.addGroup(p,y,0),p+=y}function C(M){let w=x,y=new Ct,A=new V,_=0,b=M===!0?t:e,P=M===!0?1:-1;for(let O=1;O<=s;O++)f.push(0,g*P,0),u.push(0,P,0),d.push(.5,.5),x++;let F=x;for(let O=0;O<=s;O++){let U=O/s*c+a,H=Math.cos(U),Z=Math.sin(U);A.x=b*Z,A.y=g*P,A.z=b*H,f.push(A.x,A.y,A.z),u.push(0,P,0),y.x=H*.5+.5,y.y=Z*.5*P+.5,d.push(y.x,y.y),x++}for(let O=0;O<s;O++){let Y=w+O,U=F+O;M===!0?h.push(U,U+1,Y):h.push(U+1,U,Y),_+=3}l.addGroup(p,_,M===!0?1:2),p+=_}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},$i=class i extends Ln{constructor(t=1,e=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},ko=class i extends ee{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};let r=[],o=[];a(s),l(n),h(),this.setAttribute("position",new Gt(r,3)),this.setAttribute("normal",new Gt(r.slice(),3)),this.setAttribute("uv",new Gt(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(S){let C=new V,M=new V,w=new V;for(let y=0;y<e.length;y+=3)d(e[y+0],C),d(e[y+1],M),d(e[y+2],w),c(C,M,w,S)}function c(S,C,M,w){let y=w+1,A=[];for(let _=0;_<=y;_++){A[_]=[];let b=S.clone().lerp(M,_/y),P=C.clone().lerp(M,_/y),F=y-_;for(let O=0;O<=F;O++)O===0&&_===y?A[_][O]=b:A[_][O]=b.clone().lerp(P,O/F)}for(let _=0;_<y;_++)for(let b=0;b<2*(y-_)-1;b++){let P=Math.floor(b/2);b%2===0?(u(A[_][P+1]),u(A[_+1][P]),u(A[_][P])):(u(A[_][P+1]),u(A[_+1][P+1]),u(A[_+1][P]))}}function l(S){let C=new V;for(let M=0;M<r.length;M+=3)C.x=r[M+0],C.y=r[M+1],C.z=r[M+2],C.normalize().multiplyScalar(S),r[M+0]=C.x,r[M+1]=C.y,r[M+2]=C.z}function h(){let S=new V;for(let C=0;C<r.length;C+=3){S.x=r[C+0],S.y=r[C+1],S.z=r[C+2];let M=g(S)/2/Math.PI+.5,w=p(S)/Math.PI+.5;o.push(M,1-w)}x(),f()}function f(){for(let S=0;S<o.length;S+=6){let C=o[S+0],M=o[S+2],w=o[S+4],y=Math.max(C,M,w),A=Math.min(C,M,w);y>.9&&A<.1&&(C<.2&&(o[S+0]+=1),M<.2&&(o[S+2]+=1),w<.2&&(o[S+4]+=1))}}function u(S){r.push(S.x,S.y,S.z)}function d(S,C){let M=S*3;C.x=t[M+0],C.y=t[M+1],C.z=t[M+2]}function x(){let S=new V,C=new V,M=new V,w=new V,y=new Ct,A=new Ct,_=new Ct;for(let b=0,P=0;b<r.length;b+=9,P+=6){S.set(r[b+0],r[b+1],r[b+2]),C.set(r[b+3],r[b+4],r[b+5]),M.set(r[b+6],r[b+7],r[b+8]),y.set(o[P+0],o[P+1]),A.set(o[P+2],o[P+3]),_.set(o[P+4],o[P+5]),w.copy(S).add(C).add(M).divideScalar(3);let F=g(w);v(y,P+0,S,F),v(A,P+2,C,F),v(_,P+4,M,F)}}function v(S,C,M,w){w<0&&S.x===1&&(o[C]=S.x-1),M.x===0&&M.z===0&&(o[C]=w/2/Math.PI+.5)}function g(S){return Math.atan2(S.z,-S.x)}function p(S){return Math.atan2(-S.y,Math.sqrt(S.x*S.x+S.z*S.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.detail)}},zr=class i extends ko{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,s=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],o=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,o,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}};var $n=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){qt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,o;e?o=e:o=t*n[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=n[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===o)return s/(r-1);let h=n[s],u=n[s+1]-h,d=(o-h)/u;return(s+d)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),c=e||(o.isVector2?new Ct:new V);return c.copy(a).sub(o).normalize(),c}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new V,s=[],r=[],o=[],a=new V,c=new de;for(let d=0;d<=t;d++){let x=d/t;s[d]=this.getTangentAt(x,new V)}r[0]=new V,o[0]=new V;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),f=Math.abs(s[0].y),u=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),f<=l&&(l=f,n.set(0,1,0)),u<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(s[d-1],s[d]),a.length()>Number.EPSILON){a.normalize();let x=Math.acos(re(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(c.makeRotationAxis(a,x))}o[d].crossVectors(s[d],r[d])}if(e===!0){let d=Math.acos(re(r[0].dot(r[t]),-1,1));d/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(d=-d);for(let x=1;x<=t;x++)r[x].applyMatrix4(c.makeRotationAxis(s[x],d*x)),o[x].crossVectors(s[x],r[x])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},Vo=class extends $n{constructor(t=0,e=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(t,e=new Ct){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+t*r,c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),f=Math.sin(this.aRotation),u=c-this.aX,d=l-this.aY;c=u*h-d*f+this.aX,l=u*f+d*h+this.aY}return n.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},ul=class extends Vo{constructor(t,e,n,s,r,o){super(t,e,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function Jh(){let i=0,t=0,e=0,n=0;function s(r,o,a,c){i=r,t=a,e=-3*r+3*o-2*a-c,n=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,h,f){let u=(o-r)/l-(a-r)/(l+h)+(a-o)/h,d=(a-o)/h-(c-o)/(h+f)+(c-a)/f;u*=h,d*=h,s(o,a,u,d)},calc:function(r){let o=r*r,a=o*r;return i+t*r+e*o+n*a}}}var pf=new V,mf=new V,dh=new Jh,ph=new Jh,mh=new Jh,cn=class extends $n{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new V){let n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,h;this.closed||a>0?l=s[(a-1)%r]:(mf.subVectors(s[0],s[1]).add(s[0]),l=mf);let f=s[a%r],u=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(pf.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=pf),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,x=Math.pow(l.distanceToSquared(f),d),v=Math.pow(f.distanceToSquared(u),d),g=Math.pow(u.distanceToSquared(h),d);v<1e-4&&(v=1),x<1e-4&&(x=v),g<1e-4&&(g=v),dh.initNonuniformCatmullRom(l.x,f.x,u.x,h.x,x,v,g),ph.initNonuniformCatmullRom(l.y,f.y,u.y,h.y,x,v,g),mh.initNonuniformCatmullRom(l.z,f.z,u.z,h.z,x,v,g)}else this.curveType==="catmullrom"&&(dh.initCatmullRom(l.x,f.x,u.x,h.x,this.tension),ph.initCatmullRom(l.y,f.y,u.y,h.y,this.tension),mh.initCatmullRom(l.z,f.z,u.z,h.z,this.tension));return n.set(dh.calc(c),ph.calc(c),mh.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new V().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function gf(i,t,e,n,s){let r=(n-t)*.5,o=(s-e)*.5,a=i*i,c=i*a;return(2*e-2*n+r+o)*c+(-3*e+3*n-2*r-o)*a+r*i+e}function bm(i,t){let e=1-i;return e*e*t}function Tm(i,t){return 2*(1-i)*i*t}function wm(i,t){return i*i*t}function Eo(i,t,e,n){return bm(i,t)+Tm(i,e)+wm(i,n)}function Am(i,t){let e=1-i;return e*e*e*t}function Em(i,t){let e=1-i;return 3*e*e*i*t}function Cm(i,t){return 3*(1-i)*i*i*t}function Rm(i,t){return i*i*i*t}function Co(i,t,e,n,s){return Am(i,t)+Em(i,e)+Cm(i,n)+Rm(i,s)}var fl=class extends $n{constructor(t=new Ct,e=new Ct,n=new Ct,s=new Ct){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new Ct){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Co(t,s.x,r.x,o.x,a.x),Co(t,s.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},dl=class extends $n{constructor(t=new V,e=new V,n=new V,s=new V){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new V){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Co(t,s.x,r.x,o.x,a.x),Co(t,s.y,r.y,o.y,a.y),Co(t,s.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},pl=class extends $n{constructor(t=new Ct,e=new Ct){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new Ct){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new Ct){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ml=class extends $n{constructor(t=new V,e=new V){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new V){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new V){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},gl=class extends $n{constructor(t=new Ct,e=new Ct,n=new Ct){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new Ct){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(Eo(t,s.x,r.x,o.x),Eo(t,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Go=class extends $n{constructor(t=new V,e=new V,n=new V){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new V){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(Eo(t,s.x,r.x,o.x),Eo(t,s.y,r.y,o.y),Eo(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},xl=class extends $n{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new Ct){let n=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],h=s[o>s.length-2?s.length-1:o+1],f=s[o>s.length-3?s.length-1:o+2];return n.set(gf(a,c.x,l.x,h.x,f.x),gf(a,c.y,l.y,h.y,f.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new Ct().fromArray(s))}return this}},Im=Object.freeze({__proto__:null,ArcCurve:ul,CatmullRomCurve3:cn,CubicBezierCurve:fl,CubicBezierCurve3:dl,EllipseCurve:Vo,LineCurve:pl,LineCurve3:ml,QuadraticBezierCurve:gl,QuadraticBezierCurve3:Go,SplineCurve:xl});var Ho=class i extends ko{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}},Pi=class i extends ee{constructor(t=[new Ct(0,-.5),new Ct(.5,0),new Ct(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=re(s,0,Math.PI*2);let r=[],o=[],a=[],c=[],l=[],h=1/e,f=new V,u=new Ct,d=new V,x=new V,v=new V,g=0,p=0;for(let S=0;S<=t.length-1;S++)switch(S){case 0:g=t[S+1].x-t[S].x,p=t[S+1].y-t[S].y,d.x=p*1,d.y=-g,d.z=p*0,v.copy(d),d.normalize(),c.push(d.x,d.y,d.z);break;case t.length-1:c.push(v.x,v.y,v.z);break;default:g=t[S+1].x-t[S].x,p=t[S+1].y-t[S].y,d.x=p*1,d.y=-g,d.z=p*0,x.copy(d),d.x+=v.x,d.y+=v.y,d.z+=v.z,d.normalize(),c.push(d.x,d.y,d.z),v.copy(x)}for(let S=0;S<=e;S++){let C=n+S*h*s,M=Math.sin(C),w=Math.cos(C);for(let y=0;y<=t.length-1;y++){f.x=t[y].x*M,f.y=t[y].y,f.z=t[y].x*w,o.push(f.x,f.y,f.z),u.x=S/e,u.y=y/(t.length-1),a.push(u.x,u.y);let A=c[3*y+0]*M,_=c[3*y+1],b=c[3*y+0]*w;l.push(A,_,b)}}for(let S=0;S<e;S++)for(let C=0;C<t.length-1;C++){let M=C+S*t.length,w=M,y=M+t.length,A=M+t.length+1,_=M+1;r.push(w,y,_),r.push(A,_,y)}this.setIndex(r),this.setAttribute("position",new Gt(o,3)),this.setAttribute("uv",new Gt(a,2)),this.setAttribute("normal",new Gt(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.points,t.segments,t.phiStart,t.phiLength)}};var hn=class i extends ee{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,f=t/a,u=e/c,d=[],x=[],v=[],g=[];for(let p=0;p<h;p++){let S=p*u-o;for(let C=0;C<l;C++){let M=C*f-r;x.push(M,-S,0),v.push(0,0,1),g.push(C/a),g.push(1-p/c)}}for(let p=0;p<c;p++)for(let S=0;S<a;S++){let C=S+l*p,M=S+l*(p+1),w=S+1+l*(p+1),y=S+1+l*p;d.push(C,M,y),d.push(M,w,y)}this.setIndex(d),this.setAttribute("position",new Gt(x,3)),this.setAttribute("normal",new Gt(v,3)),this.setAttribute("uv",new Gt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}};var Ue=class i extends ee{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,h=[],f=new V,u=new V,d=[],x=[],v=[],g=[];for(let p=0;p<=n;p++){let S=[],C=p/n,M=o+C*a,w=t*Math.cos(M),y=Math.sqrt(t*t-w*w),A=0;p===0&&o===0?A=.5/e:p===n&&c===Math.PI&&(A=-.5/e);for(let _=0;_<=e;_++){let b=_/e,P=s+b*r;f.x=-y*Math.cos(P),f.y=w,f.z=y*Math.sin(P),x.push(f.x,f.y,f.z),u.copy(f).normalize(),v.push(u.x,u.y,u.z),g.push(b+A,1-C),S.push(l++)}h.push(S)}for(let p=0;p<n;p++)for(let S=0;S<e;S++){let C=h[p][S+1],M=h[p][S],w=h[p+1][S],y=h[p+1][S+1];(p!==0||o>0)&&d.push(C,M,y),(p!==n-1||c<Math.PI)&&d.push(M,w,y)}this.setIndex(d),this.setAttribute("position",new Gt(x,3)),this.setAttribute("normal",new Gt(v,3)),this.setAttribute("uv",new Gt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Gn=class i extends ee{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},n=Math.floor(n),s=Math.floor(s);let c=[],l=[],h=[],f=[],u=new V,d=new V,x=new V;for(let v=0;v<=n;v++){let g=o+v/n*a;for(let p=0;p<=s;p++){let S=p/s*r;d.x=(t+e*Math.cos(g))*Math.cos(S),d.y=(t+e*Math.cos(g))*Math.sin(S),d.z=e*Math.sin(g),l.push(d.x,d.y,d.z),u.x=t*Math.cos(S),u.y=t*Math.sin(S),x.subVectors(d,u).normalize(),h.push(x.x,x.y,x.z),f.push(p/s),f.push(v/n)}}for(let v=1;v<=n;v++)for(let g=1;g<=s;g++){let p=(s+1)*v+g-1,S=(s+1)*(v-1)+g-1,C=(s+1)*(v-1)+g,M=(s+1)*v+g;c.push(p,S,M),c.push(S,C,M)}this.setIndex(c),this.setAttribute("position",new Gt(l,3)),this.setAttribute("normal",new Gt(h,3)),this.setAttribute("uv",new Gt(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};var Dn=class i extends ee{constructor(t=new Go(new V(-1,-1,0),new V(-1,1,0),new V(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};let o=t.computeFrenetFrames(e,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new V,c=new V,l=new Ct,h=new V,f=[],u=[],d=[],x=[];v(),this.setIndex(x),this.setAttribute("position",new Gt(f,3)),this.setAttribute("normal",new Gt(u,3)),this.setAttribute("uv",new Gt(d,2));function v(){for(let C=0;C<e;C++)g(C);g(r===!1?e:0),S(),p()}function g(C){h=t.getPointAt(C/e,h);let M=o.normals[C],w=o.binormals[C];for(let y=0;y<=s;y++){let A=y/s*Math.PI*2,_=Math.sin(A),b=-Math.cos(A);c.x=b*M.x+_*w.x,c.y=b*M.y+_*w.y,c.z=b*M.z+_*w.z,c.normalize(),u.push(c.x,c.y,c.z),a.x=h.x+n*c.x,a.y=h.y+n*c.y,a.z=h.z+n*c.z,f.push(a.x,a.y,a.z)}}function p(){for(let C=1;C<=e;C++)for(let M=1;M<=s;M++){let w=(s+1)*(C-1)+(M-1),y=(s+1)*C+(M-1),A=(s+1)*C+M,_=(s+1)*(C-1)+M;x.push(w,y,_),x.push(y,A,_)}}function S(){for(let C=0;C<=e;C++)for(let M=0;M<=s;M++)l.x=C/e,l.y=M/s,d.push(l.x,l.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new i(new Im[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function Gs(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(xf(s))s.isRenderTargetTexture?(qt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(xf(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function _n(i){let t={};for(let e=0;e<i.length;e++){let n=Gs(i[e]);for(let s in n)t[s]=n[s]}return t}function xf(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Pm(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function $h(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ce.workingColorSpace}var ud={clone:Gs,merge:_n},Lm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Dm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ee=class extends Jn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Lm,this.fragmentShader=Dm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Gs(t.uniforms),this.uniformsGroups=Pm(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new Ut().setHex(s.value);break;case"v2":this.uniforms[n].value=new Ct().fromArray(s.value);break;case"v3":this.uniforms[n].value=new V().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Re().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Kt().fromArray(s.value);break;case"m4":this.uniforms[n].value=new de().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},_l=class extends Ee{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Ie=class extends Jn{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ut(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ut(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=qr,this.normalScale=new Ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ui,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var ps=class extends Jn{constructor(t){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new Ut(16777215),this.specular=new Ut(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ut(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=qr,this.normalScale=new Ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ui,this.combine=jo,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.specular.copy(t.specular),this.shininess=t.shininess,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var Wo=class extends Jn{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ut(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ut(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=qr,this.normalScale=new Ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ui,this.combine=jo,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},vl=class extends Jn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=$f,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},yl=class extends Jn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function br(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function gh(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var ms=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Ml=class extends ms{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:vh,endingEnd:vh}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case yh:r=t,a=2*e-n;break;case Mh:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case yh:o=t,c=2*n-e;break;case Mh:o=1,c=n+s[1]-s[0];break;default:o=t-1,c=e}let l=(n-e)*.5,h=this.valueSize;this._weightPrev=l/(e-a),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=this._offsetPrev,f=this._offsetNext,u=this._weightPrev,d=this._weightNext,x=(n-e)/(s-e),v=x*x,g=v*x,p=-u*g+2*u*v-u*x,S=(1+u)*g+(-1.5-2*u)*v+(-.5+u)*x+1,C=(-1-d)*g+(1.5+d)*v+.5*x,M=d*g-d*v;for(let w=0;w!==a;++w)r[w]=p*o[h+w]+S*o[l+w]+C*o[c+w]+M*o[f+w];return r}},Sl=class extends ms{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=(n-e)/(s-e),f=1-h;for(let u=0;u!==a;++u)r[u]=o[l+u]*f+o[c+u]*h;return r}},bl=class extends ms{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Tl=class extends ms{interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=this.inTangents,f=this.outTangents;if(!h||!f){let x=(n-e)/(s-e),v=1-x;for(let g=0;g!==a;++g)r[g]=o[l+g]*v+o[c+g]*x;return r}let u=a*2,d=t-1;for(let x=0;x!==a;++x){let v=o[l+x],g=o[c+x],p=d*u+x*2,S=f[p],C=f[p+1],M=t*u+x*2,w=h[M],y=h[M+1],A=Nm(n,e,S,w,s);r[x]=fd(A,v,C,y,g)}return r}};function fd(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function Um(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function Nm(i,t,e,n,s){let r=(i-t)/(s-t);for(let o=0;o<8;o++){let a=fd(r,t,e,n,s)-i;if(Math.abs(a)<1e-10)break;let c=Um(r,t,e,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-a/c))}return r}var Hn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=br(e,this.TimeBufferType),this.values=br(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:br(t.times,Array),values:br(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),gh(t.settings)&&(n.settings={inTangents:br(t.settings.inTangents,Array),outTangents:br(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new bl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Sl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Ml(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Tl(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Ro:e=this.InterpolantFactoryMethodDiscrete;break;case ol:e=this.InterpolantFactoryMethodLinear;break;case Za:e=this.InterpolantFactoryMethodSmooth;break;case _h:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return qt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ro;case this.InterpolantFactoryMethodLinear:return ol;case this.InterpolantFactoryMethodSmooth:return Za;case this.InterpolantFactoryMethodBezier:return _h}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;gh(this.settings)&&(_f(this.settings.inTangents,t),_f(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Zt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Zt("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){Zt("KeyframeTrack: Time is not a valid number.",this,a,c),t=!1;break}if(o!==null&&o>c){Zt("KeyframeTrack: Out of order keys.",this,a,c,o),t=!1;break}o=c}if(s!==void 0&&Vp(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){Zt("KeyframeTrack: Value is not a valid number.",this,a,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Za,r=t.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=t[a],h=t[a+1];if(l!==h&&(a!==1||l!==t[0]))if(s)c=!0;else{let f=a*n,u=f-n,d=f+n;for(let x=0;x!==n;++x){let v=e[f+x];if(v!==e[u+x]||v!==e[d+x]){c=!0;break}}}if(c){if(a!==o){t[o]=t[a];let f=a*n,u=o*n;for(let d=0;d!==n;++d)e[u+d]=e[f+d]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)e[c+l]=e[a+l];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,gh(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function _f(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}Hn.prototype.ValueTypeName="";Hn.prototype.TimeBufferType=Float32Array;Hn.prototype.ValueBufferType=Float32Array;Hn.prototype.DefaultInterpolation=ol;var gs=class extends Hn{constructor(t,e,n){super(t,e,n)}};gs.prototype.ValueTypeName="bool";gs.prototype.ValueBufferType=Array;gs.prototype.DefaultInterpolation=Ro;gs.prototype.InterpolantFactoryMethodLinear=void 0;gs.prototype.InterpolantFactoryMethodSmooth=void 0;var wl=class extends Hn{constructor(t,e,n,s){super(t,e,n,s)}};wl.prototype.ValueTypeName="color";var Al=class extends Hn{constructor(t,e,n,s){super(t,e,n,s)}};Al.prototype.ValueTypeName="number";var El=class extends ms{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-e)/(s-e),l=t*a;for(let h=l+a;l!==h;l+=4)Ci.slerpFlat(r,0,o,l-a,o,l,c);return r}},Xo=class extends Hn{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new El(this.times,this.values,this.getValueSize(),t)}};Xo.prototype.ValueTypeName="quaternion";Xo.prototype.InterpolantFactoryMethodSmooth=void 0;var xs=class extends Hn{constructor(t,e,n){super(t,e,n)}};xs.prototype.ValueTypeName="string";xs.prototype.ValueBufferType=Array;xs.prototype.DefaultInterpolation=Ro;xs.prototype.InterpolantFactoryMethodLinear=void 0;xs.prototype.InterpolantFactoryMethodSmooth=void 0;var Cl=class extends Hn{constructor(t,e,n,s){super(t,e,n,s)}};Cl.prototype.ValueTypeName="vector";var $a={enabled:!1,files:{},add:function(i,t){this.enabled!==!1&&(vf(i)||(this.files[i]=t))},get:function(i){if(this.enabled!==!1&&!vf(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function vf(i){try{let t=i.slice(i.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}var Rl=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,f){return l.push(h,f),this},this.removeHandler=function(h){let f=l.indexOf(h);return f!==-1&&l.splice(f,2),this},this.getHandler=function(h){for(let f=0,u=l.length;f<u;f+=2){let d=l[f],x=l[f+1];if(d.global&&(d.lastIndex=0),d.test(h))return x}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},dd=new Rl,kr=class{constructor(t){this.manager=t!==void 0?t:dd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};kr.DEFAULT_MATERIAL_NAME="__DEFAULT";var Tr=new WeakMap,Il=class extends kr{constructor(t){super(t)}load(t,e,n,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,o=$a.get(`image:${t}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0);else{let f=Tr.get(o);f===void 0&&(f=[],Tr.set(o,f)),f.push({onLoad:e,onError:s})}return o}let a=Ir("img");function c(){h(),e&&e(this);let f=Tr.get(this)||[];for(let u=0;u<f.length;u++){let d=f[u];d.onLoad&&d.onLoad(this)}Tr.delete(this),r.manager.itemEnd(t)}function l(f){h(),s&&s(f),$a.remove(`image:${t}`);let u=Tr.get(this)||[];for(let d=0;d<u.length;d++){let x=u[d];x.onError&&x.onError(f)}Tr.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function h(){a.removeEventListener("load",c,!1),a.removeEventListener("error",l,!1)}return a.addEventListener("load",c,!1),a.addEventListener("error",l,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),$a.add(`image:${t}`,a),r.manager.itemStart(t),a.src=t,a}};var qo=class extends kr{constructor(t){super(t)}load(t,e,n,s){let r=new gn,o=new Il(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(t,function(a){r.image=a,r.needsUpdate=!0,e!==void 0&&e(r)},n,s),r}},Yo=class extends Ae{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Ut(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},Zo=class extends Yo{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ae.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ut(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},xh=new de,yf=new V,Mf=new V,Pl=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ct(512,512),this.mapType=Nn,this.map=null,this.mapPass=null,this.matrix=new de,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Or,this._frameExtents=new Ct(1,1),this._viewportCount=1,this._viewports=[new Re(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;yf.setFromMatrixPosition(t.matrixWorld),e.position.copy(yf),Mf.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Mf),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){xh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(xh,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;t.coordinateSystem===Rr||t.reversedDepth?e.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,1,0,0,0,0,1):e.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,.5,.5,0,0,0,1),e.multiply(xh)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},qa=new V,Ya=new Ci,Ti=new V,Jo=class extends Ae{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new de,this.projectionMatrix=new de,this.projectionMatrixInverse=new de,this.coordinateSystem=hi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(qa,Ya,Ti),Ti.x===1&&Ti.y===1&&Ti.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(qa,Ya,Ti.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){super.updateWorldMatrix(t,e,n),this.matrixWorld.decompose(qa,Ya,Ti),Ti.x===1&&Ti.y===1&&Ti.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(qa,Ya,Ti.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},hs=new V,Sf=new Ct,bf=new Ct,Pn=class extends Jo{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Lr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(wo*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Lr*2*Math.atan(Math.tan(wo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){hs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(hs.x,hs.y).multiplyScalar(-t/hs.z),hs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(hs.x,hs.y).multiplyScalar(-t/hs.z)}getViewSize(t,e){return this.getViewBounds(t,Sf,bf),e.subVectors(bf,Sf)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(wo*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var _s=class extends Jo{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},bh=class extends Pl{constructor(){super(new _s(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Vr=class extends Yo{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ae.DEFAULT_UP),this.updateMatrix(),this.target=new Ae,this.shadow=new bh}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var $o=class extends ee{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var wr=-90,Ar=1,Ll=class extends Ae{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Pn(wr,Ar,t,e);s.layers=this.layers,this.add(s);let r=new Pn(wr,Ar,t,e);r.layers=this.layers,this.add(r);let o=new Pn(wr,Ar,t,e);o.layers=this.layers,this.add(o);let a=new Pn(wr,Ar,t,e);a.layers=this.layers,this.add(a);let c=new Pn(wr,Ar,t,e);c.layers=this.layers,this.add(c);let l=new Pn(wr,Ar,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,c]=e;for(let l of e)this.remove(l);if(t===hi)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Rr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,h]=this.children,f=t.getRenderTarget(),u=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),x=t.xr.enabled;t.xr.enabled=!1;let v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,2,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,3,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(n,4,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),n.texture.generateMipmaps=v,t.setRenderTarget(n,5,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(f,u,d),t.xr.enabled=x,n.texture.needsPMREMUpdate=!0}},Dl=class extends Pn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var Kh="\\[\\]\\.:\\/",Fm=new RegExp("["+Kh+"]","g"),jh="[^"+Kh+"]",Bm="[^"+Kh.replace("\\.","")+"]",Om=/((?:WC+[\/:])*)/.source.replace("WC",jh),zm=/(WCOD+)?/.source.replace("WCOD",Bm),km=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",jh),Vm=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",jh),Gm=new RegExp("^"+Om+zm+km+Vm+"$"),Hm=["material","materials","bones","map"],Th=class{constructor(t,e,n){let s=n||De.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},De=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Fm,"")}static parseTrackName(t){let e=Gm.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Hm.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let c=n(a.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){qt("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){Zt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Zt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Zt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Zt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Zt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Zt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){Zt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let o=t[s];if(o===void 0){let l=e.nodeName;Zt("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){Zt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Zt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};De.Composite=Th;De.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};De.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};De.prototype.GetterByBindingType=[De.prototype._getValue_direct,De.prototype._getValue_array,De.prototype._getValue_arrayElement,De.prototype._getValue_toArray];De.prototype.SetterByBindingTypeAndVersioning=[[De.prototype._setValue_direct,De.prototype._setValue_direct_setNeedsUpdate,De.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[De.prototype._setValue_array,De.prototype._setValue_array_setNeedsUpdate,De.prototype._setValue_array_setMatrixWorldNeedsUpdate],[De.prototype._setValue_arrayElement,De.prototype._setValue_arrayElement_setNeedsUpdate,De.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[De.prototype._setValue_fromArray,De.prototype._setValue_fromArray_setNeedsUpdate,De.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var xv=new Float32Array(1);var Tf=new de,Ko=class{constructor(t,e,n=0,s=1/0){this.ray=new Br(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new Ur,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):Zt("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Tf.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Tf),this}intersectObject(t,e=!0,n=[]){return wh(t,this,n,e),n.sort(wf),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)wh(t[s],this,n,e);return n.sort(wf),n}};function wf(i,t){return i.distance-t.distance}function wh(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let o=0,a=r.length;o<a;o++)wh(r[o],t,e,!0)}}var Ah=class i{static{i.prototype.isMatrix2=!0}constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};function Qh(i,t,e,n){let s=Wm(n);switch(e){case Wh:return i*t;case kl:return i*t/s.components*s.byteLength;case Vl:return i*t/s.components*s.byteLength;case Ss:return i*t*2/s.components*s.byteLength;case Gl:return i*t*2/s.components*s.byteLength;case Xh:return i*t*3/s.components*s.byteLength;case jn:return i*t*4/s.components*s.byteLength;case Hl:return i*t*4/s.components*s.byteLength;case ea:case na:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case ia:case sa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Xl:case Yl:return Math.max(i,16)*Math.max(t,8)/4;case Wl:case ql:return Math.max(i,8)*Math.max(t,8)/2;case Zl:case Jl:case Kl:case jl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case $l:case ra:case Ql:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case tc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ec:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case nc:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case ic:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case sc:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case rc:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case oc:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case ac:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case lc:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case cc:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case hc:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case uc:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case fc:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case dc:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case pc:case mc:case gc:return Math.ceil(i/4)*Math.ceil(t/4)*16;case xc:case _c:return Math.ceil(i/4)*Math.ceil(t/4)*8;case oa:case vc:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Wm(i){switch(i){case Nn:case kh:return{byteLength:1,components:1};case Wr:case Vh:case mi:return{byteLength:2,components:1};case Ol:case zl:return{byteLength:2,components:4};case pi:case Bl:case Kn:return{byteLength:4,components:1};case Gh:case Hh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?qt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");function Nd(){let i=null,t=!1,e=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),e(r,o)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Jm(i){let t=new WeakMap;function e(a,c){let l=a.array,h=a.usage,f=l.byteLength,u=i.createBuffer();i.bindBuffer(c,u),i.bufferData(c,l,h),a.onUploadCallback();let d;if(l instanceof Float32Array)d=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)d=i.HALF_FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)d=i.SHORT;else if(l instanceof Uint32Array)d=i.UNSIGNED_INT;else if(l instanceof Int32Array)d=i.INT;else if(l instanceof Int8Array)d=i.BYTE;else if(l instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:u,type:d,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:f}}function n(a,c,l){let h=c.array,f=c.updateRanges;if(i.bindBuffer(l,a),f.length===0)i.bufferSubData(l,0,h);else{f.sort((d,x)=>d.start-x.start);let u=0;for(let d=1;d<f.length;d++){let x=f[u],v=f[d];v.start<=x.start+x.count+1?x.count=Math.max(x.count,v.start+v.count-x.start):(++u,f[u]=v)}f.length=u+1;for(let d=0,x=f.length;d<x;d++){let v=f[d];i.bufferSubData(l,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=t.get(a);c&&(i.deleteBuffer(c.buffer),t.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var $m=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Km=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,jm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Qm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,t0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,e0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,n0=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,i0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,s0=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,r0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,o0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,a0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,l0=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,c0=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,h0=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,u0=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,f0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,d0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,p0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,m0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,g0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,x0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,_0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,v0=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,y0=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,M0=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,S0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,b0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,T0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,w0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,A0="gl_FragColor = linearToOutputTexel( gl_FragColor );",E0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,C0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,R0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,I0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,P0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,L0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,D0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,U0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,N0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,F0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,B0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,O0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,z0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,k0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,V0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,G0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,H0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,W0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,X0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,q0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Y0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Z0=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,J0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,$0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,K0=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,j0=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Q0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,tg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,eg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ng=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,ig=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,sg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,rg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,og=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ag=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,lg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,cg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,hg=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,ug=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,fg=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,dg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,pg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,mg=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,gg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,xg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,_g=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,vg=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,yg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Mg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Sg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,bg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Tg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,wg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Ag=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Eg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Cg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Rg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Ig=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Pg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Lg=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Dg=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Ug=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Ng=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Fg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Bg=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Og=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,zg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,kg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Vg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Gg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Hg=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Wg=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Xg=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,qg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Yg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Zg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Jg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,$g=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Kg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Qg=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,t1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,e1=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,n1=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,i1=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,s1=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,r1=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,o1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,a1=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,l1=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,c1=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,h1=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,u1=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,f1=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,d1=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,p1=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,m1=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,g1=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,x1=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,_1=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,v1=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,y1=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,M1=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,S1=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,b1=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,T1=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,w1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,A1=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,E1=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,C1=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,R1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ie={alphahash_fragment:$m,alphahash_pars_fragment:Km,alphamap_fragment:jm,alphamap_pars_fragment:Qm,alphatest_fragment:t0,alphatest_pars_fragment:e0,aomap_fragment:n0,aomap_pars_fragment:i0,batching_pars_vertex:s0,batching_vertex:r0,begin_vertex:o0,beginnormal_vertex:a0,bsdfs:l0,iridescence_fragment:c0,bumpmap_pars_fragment:h0,clipping_planes_fragment:u0,clipping_planes_pars_fragment:f0,clipping_planes_pars_vertex:d0,clipping_planes_vertex:p0,color_fragment:m0,color_pars_fragment:g0,color_pars_vertex:x0,color_vertex:_0,common:v0,cube_uv_reflection_fragment:y0,defaultnormal_vertex:M0,displacementmap_pars_vertex:S0,displacementmap_vertex:b0,emissivemap_fragment:T0,emissivemap_pars_fragment:w0,colorspace_fragment:A0,colorspace_pars_fragment:E0,envmap_fragment:C0,envmap_common_pars_fragment:R0,envmap_pars_fragment:I0,envmap_pars_vertex:P0,envmap_physical_pars_fragment:G0,envmap_vertex:L0,fog_vertex:D0,fog_pars_vertex:U0,fog_fragment:N0,fog_pars_fragment:F0,gradientmap_pars_fragment:B0,lightmap_pars_fragment:O0,lights_lambert_fragment:z0,lights_lambert_pars_fragment:k0,lights_pars_begin:V0,lights_toon_fragment:H0,lights_toon_pars_fragment:W0,lights_phong_fragment:X0,lights_phong_pars_fragment:q0,lights_physical_fragment:Y0,lights_physical_pars_fragment:Z0,lights_fragment_begin:J0,lights_fragment_maps:$0,lights_fragment_end:K0,lightprobes_pars_fragment:j0,logdepthbuf_fragment:Q0,logdepthbuf_pars_fragment:tg,logdepthbuf_pars_vertex:eg,logdepthbuf_vertex:ng,map_fragment:ig,map_pars_fragment:sg,map_particle_fragment:rg,map_particle_pars_fragment:og,metalnessmap_fragment:ag,metalnessmap_pars_fragment:lg,morphinstance_vertex:cg,morphcolor_vertex:hg,morphnormal_vertex:ug,morphtarget_pars_vertex:fg,morphtarget_vertex:dg,normal_fragment_begin:pg,normal_fragment_maps:mg,normal_pars_fragment:gg,normal_pars_vertex:xg,normal_vertex:_g,normalmap_pars_fragment:vg,clearcoat_normal_fragment_begin:yg,clearcoat_normal_fragment_maps:Mg,clearcoat_pars_fragment:Sg,iridescence_pars_fragment:bg,opaque_fragment:Tg,packing:wg,premultiplied_alpha_fragment:Ag,project_vertex:Eg,dithering_fragment:Cg,dithering_pars_fragment:Rg,roughnessmap_fragment:Ig,roughnessmap_pars_fragment:Pg,shadowmap_pars_fragment:Lg,shadowmap_pars_vertex:Dg,shadowmap_vertex:Ug,shadowmask_pars_fragment:Ng,skinbase_vertex:Fg,skinning_pars_vertex:Bg,skinning_vertex:Og,skinnormal_vertex:zg,specularmap_fragment:kg,specularmap_pars_fragment:Vg,tonemapping_fragment:Gg,tonemapping_pars_fragment:Hg,transmission_fragment:Wg,transmission_pars_fragment:Xg,uv_pars_fragment:qg,uv_pars_vertex:Yg,uv_vertex:Zg,worldpos_vertex:Jg,background_vert:$g,background_frag:Kg,backgroundCube_vert:jg,backgroundCube_frag:Qg,cube_vert:t1,cube_frag:e1,depth_vert:n1,depth_frag:i1,distance_vert:s1,distance_frag:r1,equirect_vert:o1,equirect_frag:a1,linedashed_vert:l1,linedashed_frag:c1,meshbasic_vert:h1,meshbasic_frag:u1,meshlambert_vert:f1,meshlambert_frag:d1,meshmatcap_vert:p1,meshmatcap_frag:m1,meshnormal_vert:g1,meshnormal_frag:x1,meshphong_vert:_1,meshphong_frag:v1,meshphysical_vert:y1,meshphysical_frag:M1,meshtoon_vert:S1,meshtoon_frag:b1,points_vert:T1,points_frag:w1,shadow_vert:A1,shadow_frag:E1,sprite_vert:C1,sprite_frag:R1},Rt={common:{diffuse:{value:new Ut(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Kt}},envmap:{envMap:{value:null},envMapRotation:{value:new Kt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Kt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Kt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Kt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Kt},normalScale:{value:new Ct(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Kt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Kt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Kt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Kt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ut(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new V},probesMax:{value:new V},probesResolution:{value:new V}},points:{diffuse:{value:new Ut(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0},uvTransform:{value:new Kt}},sprite:{diffuse:{value:new Ut(16777215)},opacity:{value:1},center:{value:new Ct(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}}},Ni={basic:{uniforms:_n([Rt.common,Rt.specularmap,Rt.envmap,Rt.aomap,Rt.lightmap,Rt.fog]),vertexShader:ie.meshbasic_vert,fragmentShader:ie.meshbasic_frag},lambert:{uniforms:_n([Rt.common,Rt.specularmap,Rt.envmap,Rt.aomap,Rt.lightmap,Rt.emissivemap,Rt.bumpmap,Rt.normalmap,Rt.displacementmap,Rt.fog,Rt.lights,{emissive:{value:new Ut(0)},envMapIntensity:{value:1}}]),vertexShader:ie.meshlambert_vert,fragmentShader:ie.meshlambert_frag},phong:{uniforms:_n([Rt.common,Rt.specularmap,Rt.envmap,Rt.aomap,Rt.lightmap,Rt.emissivemap,Rt.bumpmap,Rt.normalmap,Rt.displacementmap,Rt.fog,Rt.lights,{emissive:{value:new Ut(0)},specular:{value:new Ut(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ie.meshphong_vert,fragmentShader:ie.meshphong_frag},standard:{uniforms:_n([Rt.common,Rt.envmap,Rt.aomap,Rt.lightmap,Rt.emissivemap,Rt.bumpmap,Rt.normalmap,Rt.displacementmap,Rt.roughnessmap,Rt.metalnessmap,Rt.fog,Rt.lights,{emissive:{value:new Ut(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ie.meshphysical_vert,fragmentShader:ie.meshphysical_frag},toon:{uniforms:_n([Rt.common,Rt.aomap,Rt.lightmap,Rt.emissivemap,Rt.bumpmap,Rt.normalmap,Rt.displacementmap,Rt.gradientmap,Rt.fog,Rt.lights,{emissive:{value:new Ut(0)}}]),vertexShader:ie.meshtoon_vert,fragmentShader:ie.meshtoon_frag},matcap:{uniforms:_n([Rt.common,Rt.bumpmap,Rt.normalmap,Rt.displacementmap,Rt.fog,{matcap:{value:null}}]),vertexShader:ie.meshmatcap_vert,fragmentShader:ie.meshmatcap_frag},points:{uniforms:_n([Rt.points,Rt.fog]),vertexShader:ie.points_vert,fragmentShader:ie.points_frag},dashed:{uniforms:_n([Rt.common,Rt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ie.linedashed_vert,fragmentShader:ie.linedashed_frag},depth:{uniforms:_n([Rt.common,Rt.displacementmap]),vertexShader:ie.depth_vert,fragmentShader:ie.depth_frag},normal:{uniforms:_n([Rt.common,Rt.bumpmap,Rt.normalmap,Rt.displacementmap,{opacity:{value:1}}]),vertexShader:ie.meshnormal_vert,fragmentShader:ie.meshnormal_frag},sprite:{uniforms:_n([Rt.sprite,Rt.fog]),vertexShader:ie.sprite_vert,fragmentShader:ie.sprite_frag},background:{uniforms:{uvTransform:{value:new Kt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ie.background_vert,fragmentShader:ie.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Kt}},vertexShader:ie.backgroundCube_vert,fragmentShader:ie.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ie.cube_vert,fragmentShader:ie.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ie.equirect_vert,fragmentShader:ie.equirect_frag},distance:{uniforms:_n([Rt.common,Rt.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ie.distance_vert,fragmentShader:ie.distance_frag},shadow:{uniforms:_n([Rt.lights,Rt.fog,{color:{value:new Ut(0)},opacity:{value:1}}]),vertexShader:ie.shadow_vert,fragmentShader:ie.shadow_frag}};Ni.physical={uniforms:_n([Ni.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Kt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Kt},clearcoatNormalScale:{value:new Ct(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Kt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Kt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Kt},sheen:{value:0},sheenColor:{value:new Ut(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Kt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Kt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Kt},transmissionSamplerSize:{value:new Ct},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Kt},attenuationDistance:{value:0},attenuationColor:{value:new Ut(0)},specularColor:{value:new Ut(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Kt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Kt},anisotropyVector:{value:new Ct},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Kt}}]),vertexShader:ie.meshphysical_vert,fragmentShader:ie.meshphysical_frag};var Sc={r:0,b:0,g:0},I1=new de,Fd=new Kt;Fd.set(-1,0,0,0,1,0,0,0,1);function P1(i,t,e,n,s,r){let o=new Ut(0),a=s===!0?0:1,c,l,h=null,f=0,u=null;function d(S){let C=S.isScene===!0?S.background:null;if(C&&C.isTexture){let M=S.backgroundBlurriness>0;C=t.get(C,M)}return C}function x(S){let C=!1,M=d(S);M===null?g(o,a):M&&M.isColor&&(g(M,1),C=!0);let w=i.xr.getEnvironmentBlendMode();w==="additive"?e.buffers.color.setClear(0,0,0,1,r):w==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||C)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function v(S,C){let M=d(C);M&&(M.isCubeTexture||M.mapping===Qo)?(l===void 0&&(l=new ne(new an(1,1,1),new Ee({name:"BackgroundCubeMaterial",uniforms:Gs(Ni.backgroundCube.uniforms),vertexShader:Ni.backgroundCube.vertexShader,fragmentShader:Ni.backgroundCube.fragmentShader,side:un,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(w,y,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=M,l.material.uniforms.backgroundBlurriness.value=C.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=C.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(I1.makeRotationFromEuler(C.backgroundRotation)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Fd),l.material.toneMapped=ce.getTransfer(M.colorSpace)!==ve,(h!==M||f!==M.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,h=M,f=M.version,u=i.toneMapping),l.layers.enableAll(),S.unshift(l,l.geometry,l.material,0,0,null)):M&&M.isTexture&&(c===void 0&&(c=new ne(new hn(2,2),new Ee({name:"BackgroundMaterial",uniforms:Gs(Ni.background.uniforms),vertexShader:Ni.background.vertexShader,fragmentShader:Ni.background.fragmentShader,side:Li,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=M,c.material.uniforms.backgroundIntensity.value=C.backgroundIntensity,c.material.toneMapped=ce.getTransfer(M.colorSpace)!==ve,M.matrixAutoUpdate===!0&&M.updateMatrix(),c.material.uniforms.uvTransform.value.copy(M.matrix),(h!==M||f!==M.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,h=M,f=M.version,u=i.toneMapping),c.layers.enableAll(),S.unshift(c,c.geometry,c.material,0,0,null))}function g(S,C){S.getRGB(Sc,$h(i)),e.buffers.color.setClear(Sc.r,Sc.g,Sc.b,C,r)}function p(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(S,C=1){o.set(S),a=C,g(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(S){a=S,g(o,a)},render:x,addToRenderList:v,dispose:p}}function L1(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,o=!1;function a(F,O,Y,U,H){let Z=!1,W=f(F,U,Y,O);r!==W&&(r=W,l(r.object)),Z=d(F,U,Y,H),Z&&x(F,U,Y,H),H!==null&&t.update(H,i.ELEMENT_ARRAY_BUFFER),(Z||o)&&(o=!1,M(F,O,Y,U),H!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(H).buffer))}function c(){return i.createVertexArray()}function l(F){return i.bindVertexArray(F)}function h(F){return i.deleteVertexArray(F)}function f(F,O,Y,U){let H=U.wireframe===!0,Z=n[O.id];Z===void 0&&(Z={},n[O.id]=Z);let W=F.isInstancedMesh===!0?F.id:0,ct=Z[W];ct===void 0&&(ct={},Z[W]=ct);let R=ct[Y.id];R===void 0&&(R={},ct[Y.id]=R);let K=R[H];return K===void 0&&(K=u(c()),R[H]=K),K}function u(F){let O=[],Y=[],U=[];for(let H=0;H<e;H++)O[H]=0,Y[H]=0,U[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:O,enabledAttributes:Y,attributeDivisors:U,object:F,attributes:{},index:null}}function d(F,O,Y,U){let H=r.attributes,Z=O.attributes,W=0,ct=Y.getAttributes();for(let R in ct)if(ct[R].location>=0){let it=H[R],rt=Z[R];if(rt===void 0&&(R==="instanceMatrix"&&F.instanceMatrix&&(rt=F.instanceMatrix),R==="instanceColor"&&F.instanceColor&&(rt=F.instanceColor)),it===void 0||it.attribute!==rt||rt&&it.data!==rt.data)return!0;W++}return r.attributesNum!==W||r.index!==U}function x(F,O,Y,U){let H={},Z=O.attributes,W=0,ct=Y.getAttributes();for(let R in ct)if(ct[R].location>=0){let it=Z[R];it===void 0&&(R==="instanceMatrix"&&F.instanceMatrix&&(it=F.instanceMatrix),R==="instanceColor"&&F.instanceColor&&(it=F.instanceColor));let rt={};rt.attribute=it,it&&it.data&&(rt.data=it.data),H[R]=rt,W++}r.attributes=H,r.attributesNum=W,r.index=U}function v(){let F=r.newAttributes;for(let O=0,Y=F.length;O<Y;O++)F[O]=0}function g(F){p(F,0)}function p(F,O){let Y=r.newAttributes,U=r.enabledAttributes,H=r.attributeDivisors;Y[F]=1,U[F]===0&&(i.enableVertexAttribArray(F),U[F]=1),H[F]!==O&&(i.vertexAttribDivisor(F,O),H[F]=O)}function S(){let F=r.newAttributes,O=r.enabledAttributes;for(let Y=0,U=O.length;Y<U;Y++)O[Y]!==F[Y]&&(i.disableVertexAttribArray(Y),O[Y]=0)}function C(F,O,Y,U,H,Z,W){W===!0?i.vertexAttribIPointer(F,O,Y,H,Z):i.vertexAttribPointer(F,O,Y,U,H,Z)}function M(F,O,Y,U){v();let H=U.attributes,Z=Y.getAttributes(),W=O.defaultAttributeValues;for(let ct in Z){let R=Z[ct];if(R.location>=0){let K=H[ct];if(K===void 0&&(ct==="instanceMatrix"&&F.instanceMatrix&&(K=F.instanceMatrix),ct==="instanceColor"&&F.instanceColor&&(K=F.instanceColor)),K!==void 0){let it=K.normalized,rt=K.itemSize,at=t.get(K);if(at===void 0)continue;let vt=at.buffer,_t=at.type,ft=at.bytesPerElement,j=_t===i.INT||_t===i.UNSIGNED_INT||K.gpuType===Bl;if(K.isInterleavedBufferAttribute){let st=K.data,Mt=st.stride,At=K.offset;if(st.isInstancedInterleavedBuffer){for(let Tt=0;Tt<R.locationSize;Tt++)p(R.location+Tt,st.meshPerAttribute);F.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=st.meshPerAttribute*st.count)}else for(let Tt=0;Tt<R.locationSize;Tt++)g(R.location+Tt);i.bindBuffer(i.ARRAY_BUFFER,vt);for(let Tt=0;Tt<R.locationSize;Tt++)C(R.location+Tt,rt/R.locationSize,_t,it,Mt*ft,(At+rt/R.locationSize*Tt)*ft,j)}else{if(K.isInstancedBufferAttribute){for(let st=0;st<R.locationSize;st++)p(R.location+st,K.meshPerAttribute);F.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let st=0;st<R.locationSize;st++)g(R.location+st);i.bindBuffer(i.ARRAY_BUFFER,vt);for(let st=0;st<R.locationSize;st++)C(R.location+st,rt/R.locationSize,_t,it,rt*ft,rt/R.locationSize*st*ft,j)}}else if(W!==void 0){let it=W[ct];if(it!==void 0)switch(it.length){case 2:i.vertexAttrib2fv(R.location,it);break;case 3:i.vertexAttrib3fv(R.location,it);break;case 4:i.vertexAttrib4fv(R.location,it);break;default:i.vertexAttrib1fv(R.location,it)}}}}S()}function w(){b();for(let F in n){let O=n[F];for(let Y in O){let U=O[Y];for(let H in U){let Z=U[H];for(let W in Z)h(Z[W].object),delete Z[W];delete U[H]}}delete n[F]}}function y(F){if(n[F.id]===void 0)return;let O=n[F.id];for(let Y in O){let U=O[Y];for(let H in U){let Z=U[H];for(let W in Z)h(Z[W].object),delete Z[W];delete U[H]}}delete n[F.id]}function A(F){for(let O in n){let Y=n[O];for(let U in Y){let H=Y[U];if(H[F.id]===void 0)continue;let Z=H[F.id];for(let W in Z)h(Z[W].object),delete Z[W];delete H[F.id]}}}function _(F){for(let O in n){let Y=n[O],U=F.isInstancedMesh===!0?F.id:0,H=Y[U];if(H!==void 0){for(let Z in H){let W=H[Z];for(let ct in W)h(W[ct].object),delete W[ct];delete H[Z]}delete Y[U],Object.keys(Y).length===0&&delete n[O]}}}function b(){P(),o=!0,r!==s&&(r=s,l(r.object))}function P(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:b,resetDefaultState:P,dispose:w,releaseStatesOfGeometry:y,releaseStatesOfObject:_,releaseStatesOfProgram:A,initAttributes:v,enableAttribute:g,disableUnusedAttributes:S}}function D1(i,t,e){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),e.update(l,n,1)}function o(c,l,h){h!==0&&(i.drawArraysInstanced(n,c,l,h),e.update(l,n,h))}function a(c,l,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,h);let u=0;for(let d=0;d<h;d++)u+=l[d];e.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function U1(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let A=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(A){return!(A!==jn&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(A){let _=A===mi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(A!==Nn&&A!==Kn&&!_&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(A){if(A==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",h=c(l);h!==l&&(qt("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let f=e.logarithmicDepthBuffer===!0,u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control");e.reversedDepthBuffer===!0&&u===!1&&qt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),S=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),C=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),w=i.getParameter(i.MAX_SAMPLES),y=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:x,maxTextureSize:v,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:S,maxVaryings:C,maxFragmentUniforms:M,maxSamples:w,samples:y}}function N1(i){let t=this,e=null,n=0,s=!1,r=!1,o=new Vn,a=new Kt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){let d=f.length!==0||u||n!==0||s;return s=u,n=f.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,u){e=h(f,u,0)},this.setState=function(f,u,d){let x=f.clippingPlanes,v=f.clipIntersection,g=f.clipShadows,p=i.get(f);if(!s||x===null||x.length===0||r&&!g)r?h(null):l();else{let S=r?0:n,C=S*4,M=p.clippingState||null;c.value=M,M=h(x,u,C,d);for(let w=0;w!==C;++w)M[w]=e[w];p.clippingState=M,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=S}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(f,u,d,x){let v=f!==null?f.length:0,g=null;if(v!==0){if(g=c.value,x!==!0||g===null){let p=d+v*4,S=u.matrixWorldInverse;a.getNormalMatrix(S),(g===null||g.length<p)&&(g=new Float32Array(p));for(let C=0,M=d;C!==v;++C,M+=4)o.copy(f[C]).applyMatrix4(S,a),o.normal.toArray(g,M),g[M+3]=o.constant}c.value=g,c.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,g}}var Jr=4,F1=6,B1=20,O1=256,aa=new _s,pd=new Ut,tu=null,eu=0,nu=0,iu=!1,z1=new V,Hs=new V,Tc=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:o=256,position:a=z1}=r;tu=this._renderer.getRenderTarget(),eu=this._renderer.getActiveCubeFace(),nu=this._renderer.getActiveMipmapLevel(),iu=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(t,n,s,c,a),e>0&&this._blur(c,0,0,e),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=xd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=gd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodMeshes.length;t++)this._lodMeshes[t].geometry.dispose()}_cleanup(t){this._renderer.setRenderTarget(tu,eu,nu),this._renderer.xr.enabled=iu,t.scissorTest=!1,Zr(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===vs||t.mapping===Vs?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),tu=this._renderer.getRenderTarget(),eu=this._renderer.getActiveCubeFace(),nu=this._renderer.getActiveMipmapLevel(),iu=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:je,minFilter:je,generateMipmaps:!1,type:mi,format:jn,colorSpace:Io,depthBuffer:!1},s=md(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=md(t,e,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=k1(r)),this._blurMaterial=G1(r,t,e),this._ggxMaterial=V1(r,t,e)}return s}_compileMaterial(t){let e=new ne(new ee,t);this._renderer.compile(e,aa)}_sceneToCubeUV(t,e,n,s,r){let c=new Pn(90,1,e,n),l=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],f=this._renderer,u=f.autoClear,d=f.toneMapping;f.getClearColor(pd),f.toneMapping=di,f.autoClear=!1,f.state.buffers.depth.getReversed()&&(f.setRenderTarget(s),f.clearDepth(),f.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new ne(new an,new Ve({name:"PMREM.Background",side:un,depthWrite:!1,depthTest:!1})));let v=this._backgroundBox,g=v.material,p=!1,S=t.background;S?S.isColor&&(g.color.copy(S),t.background=null,p=!0):(g.color.copy(pd),p=!0);for(let C=0;C<6;C++){let M=C%3;M===0?(c.up.set(0,l[C],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+h[C],r.y,r.z)):M===1?(c.up.set(0,0,l[C]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+h[C],r.z)):(c.up.set(0,l[C],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+h[C]));let w=this._cubeSize;Zr(s,M*w,C>2?w:0,w,w),f.setRenderTarget(s),p&&f.render(v,c),f.render(t,c)}f.toneMapping=d,f.autoClear=u,t.background=S}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===vs||t.mapping===Vs;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=xd()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=gd());let r=s?this._cubemapMaterial:this._equirectMaterial,o=this._lodMeshes[0];o.material=r;let a=r.uniforms;a.envMap.value=t;let c=this._cubeSize;Zr(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(o,aa)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(t,r-1,r);e.autoClear=n}_applyGGXFilter(t,e,n){let s=this._renderer,r=this._pingPongRenderTarget,o=this._ggxMaterial,a=this._lodMeshes[n];a.material=o;let c=o.uniforms,l=n/(this._lodMeshes.length-1),h=e/(this._lodMeshes.length-1),f=Math.sqrt(l*l-h*h),u=l*1.25,d=f*u,{_lodMax:x}=this,v=this._sizeLods[n],g=3*v*(n>x-Jr?n-x+Jr:0),p=4*(this._cubeSize-v);c.envMap.value=t.texture,c.roughness.value=d,c.mipInt.value=x-e,Zr(r,g,p,3*v,2*v),s.setRenderTarget(r),s.render(a,aa),c.envMap.value=r.texture,c.roughness.value=0,c.mipInt.value=x-n,Zr(t,g,p,3*v,2*v),s.setRenderTarget(t),s.render(a,aa)}_blur(t,e,n,s){let r=this._pingPongRenderTarget,o=Math.min(s,Math.PI)/Math.SQRT2;this._blurPass(t,r,e,n,o),this._blurPass(r,t,n,n,o)}_blurPass(t,e,n,s,r){let o=this._renderer,a=this._blurMaterial,c=this._lodMeshes[s];c.material=a;let l=a.uniforms;l.envMap.value=t.texture,l.sigma.value=r,l.mipInt.value=this._lodMax-n;let h=this._sizeLods[s],f=3*h*(s>this._lodMax-Jr?s-this._lodMax+Jr:0),u=4*(this._cubeSize-h);Zr(e,f,u,3*h,2*h),o.setRenderTarget(e),o.render(c,aa)}};function k1(i){let t=[],e=[],n=i,s=i-Jr+1+F1;for(let r=0;r<s;r++){let o=Math.pow(2,n);t.push(o);let a=1/(o-2),c=-a,l=1+a,h=[c,c,l,c,l,l,c,c,l,l,c,l],f=6,u=6,d=3,x=new Float32Array(d*u*f),v=new Float32Array(d*u*f);for(let p=0;p<f;p++){let S=p%3*2/3-1,C=p>2?0:-1,M=[S,C,0,S+2/3,C,0,S+2/3,C+1,0,S,C,0,S+2/3,C+1,0,S,C+1,0];x.set(M,d*u*p);for(let w=0;w<u;w++){let y=h[w*2]*2-1,A=h[w*2+1]*2-1;p===0?Hs.set(1,A,y):p===1?Hs.set(-y,1,-A):p===2?Hs.set(-y,A,1):p===3?Hs.set(-1,A,-y):p===4?Hs.set(-y,-1,A):Hs.set(y,A,-1),Hs.toArray(v,(p*u+w)*d)}}let g=new ee;g.setAttribute("position",new qe(x,d)),g.setAttribute("outputDirection",new qe(v,d)),e.push(new ne(g,null)),n>Jr&&n--}return{lodMeshes:e,sizeLods:t}}function md(i,t,e){let n=new xn(i,t,e);return n.texture.mapping=Qo,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Zr(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function V1(i,t,e){return new Ee({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:O1,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Ec(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:Di,depthTest:!1,depthWrite:!1})}function G1(i,t,e){return new Ee({name:"SphericalGaussianBlur",defines:{SAMPLES:B1,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:Ec(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float sigma;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359
			#define GOLDEN_ANGLE 2.39996322973

			void main() {

				if ( sigma == 0.0 ) {

					gl_FragColor = vec4( bilinearCubeUV( envMap, vOutputDirection, mipInt ), 1.0 );
					return;

				}

				vec3 outputDirection = normalize( vOutputDirection );

				vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, outputDirection ) );
				vec3 bitangent = cross( outputDirection, tangent );

				// Truncate the kernel at three standard deviations or at the antipode.
				float thetaMax = min( 3.0 * sigma, PI );
				float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

				vec3 accumColor = vec3( 0.0 );
				float accumWeight = 0.0;

				for ( int i = 0; i < SAMPLES; i ++ ) {

					// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
					float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
					float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
					float phi = float( i ) * GOLDEN_ANGLE;

					vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
					vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

					// Correct the planar sample density to solid angle.
					float weight = sin( theta ) / theta;

					accumColor += weight * bilinearCubeUV( envMap, sampleDirection, mipInt );
					accumWeight += weight;

				}

				gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

			}
		`,blending:Di,depthTest:!1,depthWrite:!1})}function gd(){return new Ee({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ec(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Di,depthTest:!1,depthWrite:!1})}function xd(){return new Ee({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ec(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Di,depthTest:!1,depthWrite:!1})}function Ec(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var wc=class extends xn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Oo(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new an(5,5,5),r=new Ee({name:"CubemapFromEquirect",uniforms:Gs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:un,blending:Di});r.uniforms.tEquirect.value=e;let o=new ne(s,r),a=e.minFilter;return e.minFilter===ys&&(e.minFilter=je),new Ll(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}};function H1(i){let t=new WeakMap,e=new WeakMap,n=null;function s(u,d=!1){return u==null?null:d?o(u):r(u)}function r(u){if(u&&u.isTexture){let d=u.mapping;if(d===Ul||d===Nl)if(t.has(u)){let x=t.get(u).texture;return a(x,u.mapping)}else{let x=u.image;if(x&&x.height>0){let v=new wc(x.height);return v.fromEquirectangularTexture(i,u),t.set(u,v),u.addEventListener("dispose",l),a(v.texture,u.mapping)}else return null}}return u}function o(u){if(u&&u.isTexture){let d=u.mapping,x=d===Ul||d===Nl,v=d===vs||d===Vs;if(x||v){let g=e.get(u),p=g!==void 0?g.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==p)return n===null&&(n=new Tc(i)),g=x?n.fromEquirectangular(u,g):n.fromCubemap(u,g),g.texture.pmremVersion=u.pmremVersion,e.set(u,g),g.texture;if(g!==void 0)return g.texture;{let S=u.image;return x&&S&&S.height>0||v&&S&&c(S)?(n===null&&(n=new Tc(i)),g=x?n.fromEquirectangular(u):n.fromCubemap(u),g.texture.pmremVersion=u.pmremVersion,e.set(u,g),u.addEventListener("dispose",h),g.texture):null}}}return u}function a(u,d){return d===Ul?u.mapping=vs:d===Nl&&(u.mapping=Vs),u}function c(u){let d=0,x=6;for(let v=0;v<x;v++)u[v]!==void 0&&d++;return d===x}function l(u){let d=u.target;d.removeEventListener("dispose",l);let x=t.get(d);x!==void 0&&(t.delete(d),x.dispose())}function h(u){let d=u.target;d.removeEventListener("dispose",h);let x=e.get(d);x!==void 0&&(e.delete(d),x.dispose())}function f(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:f}}function W1(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Us("WebGLRenderer: "+n+" extension not supported."),s}}}function X1(i,t,e,n){let s={},r=new WeakMap;function o(f){let u=f.target;u.index!==null&&t.remove(u.index);for(let x in u.attributes)t.remove(u.attributes[x]);u.removeEventListener("dispose",o),delete s[u.id];let d=r.get(u);d&&(t.remove(d),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function a(f,u){return s[u.id]===!0||(u.addEventListener("dispose",o),s[u.id]=!0,e.memory.geometries++),u}function c(f){let u=f.attributes;for(let d in u)t.update(u[d],i.ARRAY_BUFFER)}function l(f){let u=[],d=f.index,x=f.attributes.position,v=0;if(x===void 0)return;if(d!==null){let S=d.array;v=d.version;for(let C=0,M=S.length;C<M;C+=3){let w=S[C+0],y=S[C+1],A=S[C+2];u.push(w,y,y,A,A,w)}}else{let S=x.array;v=x.version;for(let C=0,M=S.length/3-1;C<M;C+=3){let w=C+0,y=C+1,A=C+2;u.push(w,y,y,A,A,w)}}let g=new(x.count>=65535?No:Uo)(u,1);g.version=v;let p=r.get(f);p&&t.remove(p),r.set(f,g)}function h(f){let u=r.get(f);if(u){let d=f.index;d!==null&&u.version<d.version&&l(f)}else l(f);return r.get(f)}return{get:a,update:c,getWireframeAttribute:h}}function q1(i,t,e){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function c(f,u){i.drawElements(n,u,r,f*o),e.update(u,n,1)}function l(f,u,d){d!==0&&(i.drawElementsInstanced(n,u,r,f*o,d),e.update(u,n,d))}function h(f,u,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,f,0,d);let v=0;for(let g=0;g<d;g++)v+=u[g];e.update(v,n,1)}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function Y1(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:Zt("WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Z1(i,t,e){let n=new WeakMap,s=new Re;function r(o,a,c){let l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,f=h!==void 0?h.length:0,u=n.get(a);if(u===void 0||u.count!==f){let b=function(){A.dispose(),n.delete(a),a.removeEventListener("dispose",b)};u!==void 0&&u.texture.dispose();let d=a.morphAttributes.position!==void 0,x=a.morphAttributes.normal!==void 0,v=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],S=a.morphAttributes.color||[],C=0;d===!0&&(C=1),x===!0&&(C=2),v===!0&&(C=3);let M=a.attributes.position.count*C,w=1;M>t.maxTextureSize&&(w=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);let y=new Float32Array(M*w*4*f),A=new Do(y,M,w,f);A.type=Kn,A.needsUpdate=!0;let _=C*4;for(let P=0;P<f;P++){let F=g[P],O=p[P],Y=S[P],U=M*w*4*P;for(let H=0;H<F.count;H++){let Z=H*_;d===!0&&(s.fromBufferAttribute(F,H),y[U+Z+0]=s.x,y[U+Z+1]=s.y,y[U+Z+2]=s.z,y[U+Z+3]=0),x===!0&&(s.fromBufferAttribute(O,H),y[U+Z+4]=s.x,y[U+Z+5]=s.y,y[U+Z+6]=s.z,y[U+Z+7]=0),v===!0&&(s.fromBufferAttribute(Y,H),y[U+Z+8]=s.x,y[U+Z+9]=s.y,y[U+Z+10]=s.z,y[U+Z+11]=Y.itemSize===4?s.w:1)}}u={count:f,texture:A,size:new Ct(M,w)},n.set(a,u),a.addEventListener("dispose",b)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let d=0;for(let v=0;v<l.length;v++)d+=l[v];let x=a.morphTargetsRelative?1:1-d;c.getUniforms().setValue(i,"morphTargetBaseInfluence",x),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",u.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function J1(i,t,e,n,s){let r=new WeakMap;function o(l){let h=s.render.frame,f=l.geometry,u=t.get(l,f);if(r.get(u)!==h&&(t.update(u),r.set(u,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==h&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,h))),l.isSkinnedMesh){let d=l.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return u}function a(){r=new WeakMap}function c(l){let h=l.target;h.removeEventListener("dispose",c),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:o,dispose:a}}var $1={[Lh]:"LINEAR_TONE_MAPPING",[Dh]:"REINHARD_TONE_MAPPING",[Uh]:"CINEON_TONE_MAPPING",[Nh]:"ACES_FILMIC_TONE_MAPPING",[Bh]:"AGX_TONE_MAPPING",[Oh]:"NEUTRAL_TONE_MAPPING",[Fh]:"CUSTOM_TONE_MAPPING"};function K1(i,t,e,n,s,r){let o=new xn(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,c=null,l=new ee;l.setAttribute("position",new Gt([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute("uv",new Gt([0,2,0,0,2,0],2));let h=new _l({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new ne(l,h),u=new _s(-1,1,1,-1,0,1),d=null,x=null,v=!1,g,p=null,S=[],C=!1;this.setSize=function(M,w){o.setSize(M,w),a!==null&&a.setSize(M,w),c!==null&&c.setSize(M,w);for(let y=0;y<S.length;y++){let A=S[y];A.setSize&&A.setSize(M,w)}},this.setEffects=function(M){S=M,C=S.length>0&&S[0].isRenderPass===!0;let w=o.width,y=o.height;S.length>0&&a===null&&(a=new xn(w,y,{type:mi,depthBuffer:!1,stencilBuffer:!1}),c=new xn(w,y,{type:mi,depthBuffer:!1,stencilBuffer:!1}));for(let A=0;A<S.length;A++){let _=S[A];_.setSize&&_.setSize(w,y)}},this.begin=function(M,w){if(v||M.toneMapping===di&&S.length===0)return!1;if(p=w,w!==null){let y=w.width,A=w.height;(o.width!==y||o.height!==A)&&this.setSize(y,A)}return C===!1&&M.setRenderTarget(o),g=M.toneMapping,M.toneMapping=di,!0},this.hasRenderPass=function(){return C},this.end=function(M,w){M.toneMapping=g,v=!0;let y=o,A=a;for(let _=0;_<S.length;_++){let b=S[_];b.enabled!==!1&&(b.render(M,A,y,w),b.needsSwap!==!1&&(y=A,A=A===a?c:a))}if(d!==M.outputColorSpace||x!==M.toneMapping){d=M.outputColorSpace,x=M.toneMapping,h.defines={},ce.getTransfer(d)===ve&&(h.defines.SRGB_TRANSFER="");let _=$1[x];_&&(h.defines[_]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=y.texture,M.setRenderTarget(p),M.render(f,u),p=null,v=!1},this.isCompositing=function(){return v},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),c!==null&&c.dispose(),l.dispose(),h.dispose()}}var Bd=new gn,ou=new ds(1,1),Od=new Do,zd=new cl,kd=new Oo,_d=[],vd=[],yd=new Float32Array(16),Md=new Float32Array(9),Sd=new Float32Array(4);function Kr(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=_d[s];if(r===void 0&&(r=new Float32Array(s),_d[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Qe(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function tn(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Cc(i,t){let e=vd[t];e===void 0&&(e=new Int32Array(t),vd[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function j1(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function Q1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Qe(e,t))return;i.uniform2fv(this.addr,t),tn(e,t)}}function tx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Qe(e,t))return;i.uniform3fv(this.addr,t),tn(e,t)}}function ex(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Qe(e,t))return;i.uniform4fv(this.addr,t),tn(e,t)}}function nx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Qe(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),tn(e,t)}else{if(Qe(e,n))return;Sd.set(n),i.uniformMatrix2fv(this.addr,!1,Sd),tn(e,n)}}function ix(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Qe(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),tn(e,t)}else{if(Qe(e,n))return;Md.set(n),i.uniformMatrix3fv(this.addr,!1,Md),tn(e,n)}}function sx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Qe(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),tn(e,t)}else{if(Qe(e,n))return;yd.set(n),i.uniformMatrix4fv(this.addr,!1,yd),tn(e,n)}}function rx(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function ox(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Qe(e,t))return;i.uniform2iv(this.addr,t),tn(e,t)}}function ax(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Qe(e,t))return;i.uniform3iv(this.addr,t),tn(e,t)}}function lx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Qe(e,t))return;i.uniform4iv(this.addr,t),tn(e,t)}}function cx(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function hx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Qe(e,t))return;i.uniform2uiv(this.addr,t),tn(e,t)}}function ux(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Qe(e,t))return;i.uniform3uiv(this.addr,t),tn(e,t)}}function fx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Qe(e,t))return;i.uniform4uiv(this.addr,t),tn(e,t)}}function dx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(ou.compareFunction=e.isReversedDepthBuffer()?Mc:yc,r=ou):r=Bd,e.setTexture2D(t||r,s)}function px(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||zd,s)}function mx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||kd,s)}function gx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Od,s)}function xx(i){switch(i){case 5126:return j1;case 35664:return Q1;case 35665:return tx;case 35666:return ex;case 35674:return nx;case 35675:return ix;case 35676:return sx;case 5124:case 35670:return rx;case 35667:case 35671:return ox;case 35668:case 35672:return ax;case 35669:case 35673:return lx;case 5125:return cx;case 36294:return hx;case 36295:return ux;case 36296:return fx;case 35678:case 36198:case 36298:case 36306:case 35682:return dx;case 35679:case 36299:case 36307:return px;case 35680:case 36300:case 36308:case 36293:return mx;case 36289:case 36303:case 36311:case 36292:return gx}}function _x(i,t){i.uniform1fv(this.addr,t)}function vx(i,t){let e=Kr(t,this.size,2);i.uniform2fv(this.addr,e)}function yx(i,t){let e=Kr(t,this.size,3);i.uniform3fv(this.addr,e)}function Mx(i,t){let e=Kr(t,this.size,4);i.uniform4fv(this.addr,e)}function Sx(i,t){let e=Kr(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function bx(i,t){let e=Kr(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Tx(i,t){let e=Kr(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function wx(i,t){i.uniform1iv(this.addr,t)}function Ax(i,t){i.uniform2iv(this.addr,t)}function Ex(i,t){i.uniform3iv(this.addr,t)}function Cx(i,t){i.uniform4iv(this.addr,t)}function Rx(i,t){i.uniform1uiv(this.addr,t)}function Ix(i,t){i.uniform2uiv(this.addr,t)}function Px(i,t){i.uniform3uiv(this.addr,t)}function Lx(i,t){i.uniform4uiv(this.addr,t)}function Dx(i,t,e){let n=this.cache,s=t.length,r=Cc(e,s);Qe(n,r)||(i.uniform1iv(this.addr,r),tn(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=ou:o=Bd;for(let a=0;a!==s;++a)e.setTexture2D(t[a]||o,r[a])}function Ux(i,t,e){let n=this.cache,s=t.length,r=Cc(e,s);Qe(n,r)||(i.uniform1iv(this.addr,r),tn(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||zd,r[o])}function Nx(i,t,e){let n=this.cache,s=t.length,r=Cc(e,s);Qe(n,r)||(i.uniform1iv(this.addr,r),tn(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||kd,r[o])}function Fx(i,t,e){let n=this.cache,s=t.length,r=Cc(e,s);Qe(n,r)||(i.uniform1iv(this.addr,r),tn(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Od,r[o])}function Bx(i){switch(i){case 5126:return _x;case 35664:return vx;case 35665:return yx;case 35666:return Mx;case 35674:return Sx;case 35675:return bx;case 35676:return Tx;case 5124:case 35670:return wx;case 35667:case 35671:return Ax;case 35668:case 35672:return Ex;case 35669:case 35673:return Cx;case 5125:return Rx;case 36294:return Ix;case 36295:return Px;case 36296:return Lx;case 35678:case 36198:case 36298:case 36306:case 35682:return Dx;case 35679:case 36299:case 36307:return Ux;case 35680:case 36300:case 36308:case 36293:return Nx;case 36289:case 36303:case 36311:case 36292:return Fx}}var au=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=xx(e.type)}},lu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Bx(e.type)}},cu=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},su=/(\w+)(\])?(\[|\.)?/g;function bd(i,t){i.seq.push(t),i.map[t.id]=t}function Ox(i,t,e){let n=i.name,s=n.length;for(su.lastIndex=0;;){let r=su.exec(n),o=su.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){bd(e,l===void 0?new au(a,i,t):new lu(a,i,t));break}else{let f=e.map[a];f===void 0&&(f=new cu(a),bd(e,f)),e=f}}}var $r=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=t.getActiveUniform(e,o),c=t.getUniformLocation(e,a.name);Ox(a,c,this)}let s=[],r=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function Td(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var zx=37297,kx=0;function Vx(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var wd=new Kt;function Gx(i){ce._getMatrix(wd,ce.workingColorSpace,i);let t=`mat3( ${wd.elements.map(e=>e.toFixed(4))} )`;switch(ce.getTransfer(i)){case Po:return[t,"LinearTransferOETF"];case ve:return[t,"sRGBTransferOETF"];default:return qt("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Ad(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+Vx(i.getShaderSource(t),a)}else return r}function Hx(i,t){let e=Gx(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}var Wx={[Lh]:"Linear",[Dh]:"Reinhard",[Uh]:"Cineon",[Nh]:"ACESFilmic",[Bh]:"AgX",[Oh]:"Neutral",[Fh]:"Custom"};function Xx(i,t){let e=Wx[t];return e===void 0?(qt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var bc=new V;function qx(){ce.getLuminanceCoefficients(bc);let i=bc.x.toFixed(4),t=bc.y.toFixed(4),e=bc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Yx(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ca).join(`
`)}function Zx(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Jx(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function ca(i){return i!==""}function Ed(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Cd(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var $x=/^[ \t]*#include +<([\w\d./]+)>/gm;function hu(i){return i.replace($x,jx)}var Kx=new Map;function jx(i,t){let e=ie[t];if(e===void 0){let n=Kx.get(t);if(n!==void 0)e=ie[n],qt('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">")}return hu(e)}var Qx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Rd(i){return i.replace(Qx,t_)}function t_(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Id(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var e_={[zs]:"SHADOWMAP_TYPE_PCF",[Gr]:"SHADOWMAP_TYPE_VSM"};function n_(i){return e_[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var i_={[vs]:"ENVMAP_TYPE_CUBE",[Vs]:"ENVMAP_TYPE_CUBE",[Qo]:"ENVMAP_TYPE_CUBE_UV"};function s_(i){return i.envMap===!1?"ENVMAP_TYPE_CUBE":i_[i.envMapMode]||"ENVMAP_TYPE_CUBE"}var r_={[Vs]:"ENVMAP_MODE_REFRACTION"};function o_(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":r_[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var a_={[jo]:"ENVMAP_BLENDING_MULTIPLY",[Yf]:"ENVMAP_BLENDING_MIX",[Zf]:"ENVMAP_BLENDING_ADD"};function l_(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":a_[i.combine]||"ENVMAP_BLENDING_NONE"}function c_(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function h_(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,c=n_(e),l=s_(e),h=o_(e),f=l_(e),u=c_(e),d=Yx(e),x=Zx(r),v=s.createProgram(),g,p,S=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x].filter(ca).join(`
`),g.length>0&&(g+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x].filter(ca).join(`
`),p.length>0&&(p+=`
`)):(g=[Id(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ca).join(`
`),p=[Id(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+f:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==di?"#define TONE_MAPPING":"",e.toneMapping!==di?ie.tonemapping_pars_fragment:"",e.toneMapping!==di?Xx("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ie.colorspace_pars_fragment,Hx("linearToOutputTexel",e.outputColorSpace),qx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ca).join(`
`)),o=hu(o),o=Ed(o,e),o=Cd(o,e),a=hu(a),a=Ed(a,e),a=Cd(a,e),o=Rd(o),a=Rd(a),e.isRawShaderMaterial!==!0&&(S=`#version 300 es
`,g=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,p=["#define varying in",e.glslVersion===Yh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Yh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let C=S+g+o,M=S+p+a,w=Td(s,s.VERTEX_SHADER,C),y=Td(s,s.FRAGMENT_SHADER,M);s.attachShader(v,w),s.attachShader(v,y),e.index0AttributeName!==void 0?s.bindAttribLocation(v,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(v,0,"position"),s.linkProgram(v);function A(F){if(i.debug.checkShaderErrors){let O=s.getProgramInfoLog(v)||"",Y=s.getShaderInfoLog(w)||"",U=s.getShaderInfoLog(y)||"",H=O.trim(),Z=Y.trim(),W=U.trim(),ct=!0,R=!0;if(s.getProgramParameter(v,s.LINK_STATUS)===!1)if(ct=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,v,w,y);else{let K=Ad(s,w,"vertex"),it=Ad(s,y,"fragment");Zt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(v,s.VALIDATE_STATUS)+`

Material Name: `+F.name+`
Material Type: `+F.type+`

Program Info Log: `+H+`
`+K+`
`+it)}else H!==""?qt("WebGLProgram: Program Info Log:",H):(Z===""||W==="")&&(R=!1);R&&(F.diagnostics={runnable:ct,programLog:H,vertexShader:{log:Z,prefix:g},fragmentShader:{log:W,prefix:p}})}s.deleteShader(w),s.deleteShader(y),_=new $r(s,v),b=Jx(s,v)}let _;this.getUniforms=function(){return _===void 0&&A(this),_};let b;this.getAttributes=function(){return b===void 0&&A(this),b};let P=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return P===!1&&(P=s.getProgramParameter(v,zx)),P},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(v),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=kx++,this.cacheKey=t,this.usedTimes=1,this.program=v,this.vertexShader=w,this.fragmentShader=y,this}var u_=0,uu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new fu(t),e.set(t,n)),n}},fu=class{constructor(t){this.id=u_++,this.code=t,this.usedTimes=0}};function f_(i){return i===Ss||i===ra||i===oa}function d_(i,t,e,n,s,r){let o=new Ur,a=new uu,c=new Set,l=[],h=new Map,f=n.logarithmicDepthBuffer,u=n.precision,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(_){return c.add(_),_===0?"uv":`uv${_}`}function v(_,b,P,F,O,Y){let U=F.fog,H=O.geometry,Z=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?F.environment:null,W=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,ct=t.get(_.envMap||Z,W),R=ct&&ct.mapping===Qo?ct.image.height:null,K=d[_.type];_.precision!==null&&(u=n.getMaxPrecision(_.precision),u!==_.precision&&qt("WebGLProgram.getParameters:",_.precision,"not supported, using",u,"instead."));let it=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,rt=it!==void 0?it.length:0,at=0;H.morphAttributes.position!==void 0&&(at=1),H.morphAttributes.normal!==void 0&&(at=2),H.morphAttributes.color!==void 0&&(at=3);let vt,_t,ft,j;if(K){let Dt=Ni[K];vt=Dt.vertexShader,_t=Dt.fragmentShader}else{vt=_.vertexShader,_t=_.fragmentShader;let Dt=a.getVertexShaderStage(_),Ht=a.getFragmentShaderStage(_);a.update(_,Dt,Ht),ft=Dt.id,j=Ht.id}let st=i.getRenderTarget(),Mt=i.state.buffers.depth.getReversed(),At=O.isInstancedMesh===!0,Tt=O.isBatchedMesh===!0,Ot=!!_.map,le=!!_.matcap,Xt=!!ct,Pt=!!_.aoMap,Jt=!!_.lightMap,Yt=!!_.bumpMap&&_.wireframe===!1,ue=!!_.normalMap,Ne=!!_.displacementMap,Ke=!!_.emissiveMap,Me=!!_.metalnessMap,me=!!_.roughnessMap,Q=_.anisotropy>0,Oe=_.clearcoat>0,$t=_.dispersion>0,N=_.retroreflectivity>0,m=_.iridescence>0,D=_.sheen>0,k=_.transmission>0,J=Q&&!!_.anisotropyMap,G=Oe&&!!_.clearcoatMap,nt=Oe&&!!_.clearcoatNormalMap,q=Oe&&!!_.clearcoatRoughnessMap,X=m&&!!_.iridescenceMap,lt=m&&!!_.iridescenceThicknessMap,xt=D&&!!_.sheenColorMap,yt=D&&!!_.sheenRoughnessMap,bt=!!_.specularMap,wt=!!_.specularColorMap,Et=!!_.specularIntensityMap,Nt=k&&!!_.transmissionMap,B=k&&!!_.thicknessMap,gt=!!_.gradientMap,I=!!_.alphaMap,z=_.alphaTest>0,ot=!!_.alphaHash,tt=!!_.extensions,pt=di;_.toneMapped&&(st===null||st.isXRRenderTarget===!0)&&(pt=i.toneMapping);let St={shaderID:K,shaderType:_.type,shaderName:_.name,vertexShader:vt,fragmentShader:_t,defines:_.defines,customVertexShaderID:ft,customFragmentShaderID:j,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:u,batching:Tt,batchingColor:Tt&&O._colorsTexture!==null,instancing:At,instancingColor:At&&O.instanceColor!==null,instancingMorph:At&&O.morphTexture!==null,outputColorSpace:st===null?i.outputColorSpace:st.isXRRenderTarget===!0?st.texture.colorSpace:ce.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Ot,matcap:le,envMap:Xt,envMapMode:Xt&&ct.mapping,envMapCubeUVHeight:R,aoMap:Pt,lightMap:Jt,bumpMap:Yt,normalMap:ue,displacementMap:Ne,emissiveMap:Ke,normalMapObjectSpace:ue&&_.normalMapType===Kf,normalMapTangentSpace:ue&&_.normalMapType===qr,packedNormalMap:ue&&_.normalMapType===qr&&f_(_.normalMap.format),metalnessMap:Me,roughnessMap:me,anisotropy:Q,anisotropyMap:J,clearcoat:Oe,clearcoatMap:G,clearcoatNormalMap:nt,clearcoatRoughnessMap:q,dispersion:$t,retroreflection:N,iridescence:m,iridescenceMap:X,iridescenceThicknessMap:lt,sheen:D,sheenColorMap:xt,sheenRoughnessMap:yt,specularMap:bt,specularColorMap:wt,specularIntensityMap:Et,transmission:k,transmissionMap:Nt,thicknessMap:B,gradientMap:gt,opaque:_.transparent===!1&&_.blending===Hr&&_.alphaToCoverage===!1,alphaMap:I,alphaTest:z,alphaHash:ot,combine:_.combine,mapUv:Ot&&x(_.map.channel),aoMapUv:Pt&&x(_.aoMap.channel),lightMapUv:Jt&&x(_.lightMap.channel),bumpMapUv:Yt&&x(_.bumpMap.channel),normalMapUv:ue&&x(_.normalMap.channel),displacementMapUv:Ne&&x(_.displacementMap.channel),emissiveMapUv:Ke&&x(_.emissiveMap.channel),metalnessMapUv:Me&&x(_.metalnessMap.channel),roughnessMapUv:me&&x(_.roughnessMap.channel),anisotropyMapUv:J&&x(_.anisotropyMap.channel),clearcoatMapUv:G&&x(_.clearcoatMap.channel),clearcoatNormalMapUv:nt&&x(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:q&&x(_.clearcoatRoughnessMap.channel),iridescenceMapUv:X&&x(_.iridescenceMap.channel),iridescenceThicknessMapUv:lt&&x(_.iridescenceThicknessMap.channel),sheenColorMapUv:xt&&x(_.sheenColorMap.channel),sheenRoughnessMapUv:yt&&x(_.sheenRoughnessMap.channel),specularMapUv:bt&&x(_.specularMap.channel),specularColorMapUv:wt&&x(_.specularColorMap.channel),specularIntensityMapUv:Et&&x(_.specularIntensityMap.channel),transmissionMapUv:Nt&&x(_.transmissionMap.channel),thicknessMapUv:B&&x(_.thicknessMap.channel),alphaMapUv:I&&x(_.alphaMap.channel),vertexTangents:!!H.attributes.tangent&&(ue||Q),vertexNormals:!!H.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,pointsUvs:O.isPoints===!0&&!!H.attributes.uv&&(Ot||I),fog:!!U,useFog:_.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||H.attributes.normal===void 0&&ue===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:Mt,skinning:O.isSkinnedMesh===!0,hasPositionAttribute:H.attributes.position!==void 0,morphTargets:H.morphAttributes.position!==void 0,morphNormals:H.morphAttributes.normal!==void 0,morphColors:H.morphAttributes.color!==void 0,morphTargetsCount:rt,morphTextureStride:at,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numLightProbeGrids:Y.length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&P.length>0,shadowMapType:i.shadowMap.type,toneMapping:pt,decodeVideoTexture:Ot&&_.map.isVideoTexture===!0&&ce.getTransfer(_.map.colorSpace)===ve,decodeVideoTextureEmissive:Ke&&_.emissiveMap.isVideoTexture===!0&&ce.getTransfer(_.emissiveMap.colorSpace)===ve,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Fe,flipSided:_.side===un,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:tt&&_.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(tt&&_.extensions.multiDraw===!0||Tt)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return St.vertexUv1s=c.has(1),St.vertexUv2s=c.has(2),St.vertexUv3s=c.has(3),c.clear(),St}function g(_){let b=[];if(_.shaderID?b.push(_.shaderID):(b.push(_.customVertexShaderID),b.push(_.customFragmentShaderID)),_.defines!==void 0)for(let P in _.defines)b.push(P),b.push(_.defines[P]);return _.isRawShaderMaterial===!1&&(p(b,_),S(b,_),b.push(i.outputColorSpace)),b.push(_.customProgramCacheKey),b.join()}function p(_,b){_.push(b.precision),_.push(b.outputColorSpace),_.push(b.envMapMode),_.push(b.envMapCubeUVHeight),_.push(b.mapUv),_.push(b.alphaMapUv),_.push(b.lightMapUv),_.push(b.aoMapUv),_.push(b.bumpMapUv),_.push(b.normalMapUv),_.push(b.displacementMapUv),_.push(b.emissiveMapUv),_.push(b.metalnessMapUv),_.push(b.roughnessMapUv),_.push(b.anisotropyMapUv),_.push(b.clearcoatMapUv),_.push(b.clearcoatNormalMapUv),_.push(b.clearcoatRoughnessMapUv),_.push(b.iridescenceMapUv),_.push(b.iridescenceThicknessMapUv),_.push(b.sheenColorMapUv),_.push(b.sheenRoughnessMapUv),_.push(b.specularMapUv),_.push(b.specularColorMapUv),_.push(b.specularIntensityMapUv),_.push(b.transmissionMapUv),_.push(b.thicknessMapUv),_.push(b.combine),_.push(b.fogExp2),_.push(b.sizeAttenuation),_.push(b.morphTargetsCount),_.push(b.morphAttributeCount),_.push(b.numSunLights),_.push(b.numDirLights),_.push(b.numPointLights),_.push(b.numSpotLights),_.push(b.numSpotLightMaps),_.push(b.numHemiLights),_.push(b.numRectAreaLights),_.push(b.numSunLightShadows),_.push(b.numDirLightShadows),_.push(b.numPointLightShadows),_.push(b.numSpotLightShadows),_.push(b.numSpotLightShadowsWithMaps),_.push(b.numLightProbes),_.push(b.shadowMapType),_.push(b.toneMapping),_.push(b.numClippingPlanes),_.push(b.numClipIntersection),_.push(b.depthPacking)}function S(_,b){o.disableAll(),b.instancing&&o.enable(0),b.instancingColor&&o.enable(1),b.instancingMorph&&o.enable(2),b.matcap&&o.enable(3),b.envMap&&o.enable(4),b.normalMapObjectSpace&&o.enable(5),b.normalMapTangentSpace&&o.enable(6),b.clearcoat&&o.enable(7),b.iridescence&&o.enable(8),b.alphaTest&&o.enable(9),b.vertexColors&&o.enable(10),b.vertexAlphas&&o.enable(11),b.vertexUv1s&&o.enable(12),b.vertexUv2s&&o.enable(13),b.vertexUv3s&&o.enable(14),b.vertexTangents&&o.enable(15),b.anisotropy&&o.enable(16),b.alphaHash&&o.enable(17),b.batching&&o.enable(18),b.dispersion&&o.enable(19),b.retroreflection&&o.enable(24),b.batchingColor&&o.enable(20),b.gradientMap&&o.enable(21),b.packedNormalMap&&o.enable(22),b.vertexNormals&&o.enable(23),_.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reversedDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),b.numLightProbeGrids>0&&o.enable(22),b.hasPositionAttribute&&o.enable(23),_.push(o.mask)}function C(_){let b=d[_.type],P;if(b){let F=Ni[b];P=ud.clone(F.uniforms)}else P=_.uniforms;return P}function M(_,b){let P=h.get(b);return P!==void 0?++P.usedTimes:(P=new h_(i,b,_,s),l.push(P),h.set(b,P)),P}function w(_){if(--_.usedTimes===0){let b=l.indexOf(_);l[b]=l[l.length-1],l.pop(),h.delete(_.cacheKey),_.destroy()}}function y(_){a.remove(_)}function A(){a.dispose()}return{getParameters:v,getProgramCacheKey:g,getUniforms:C,acquireProgram:M,releaseProgram:w,releaseShaderCache:y,programs:l,dispose:A}}function p_(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function m_(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function Pd(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Ld(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(u){let d=0;return u.isInstancedMesh&&(d+=2),u.isSkinnedMesh&&(d+=1),d}function a(u,d,x,v,g,p){let S=i[t];return S===void 0?(S={id:u.id,object:u,geometry:d,material:x,materialVariant:o(u),groupOrder:v,renderOrder:u.renderOrder,z:g,group:p},i[t]=S):(S.id=u.id,S.object=u,S.geometry=d,S.material=x,S.materialVariant=o(u),S.groupOrder=v,S.renderOrder=u.renderOrder,S.z=g,S.group=p),t++,S}function c(u,d,x,v,g,p,S){S.reversedDepth===!0&&(g=-g);let C=a(u,d,x,v,g,p);x.transmission>0?n.push(C):x.transparent===!0?s.push(C):e.push(C)}function l(u,d,x,v,g,p){let S=a(u,d,x,v,g,p);x.transmission>0?n.unshift(S):x.transparent===!0?s.unshift(S):e.unshift(S)}function h(u,d){e.length>1&&e.sort(u||m_),n.length>1&&n.sort(d||Pd),s.length>1&&s.sort(d||Pd)}function f(){for(let u=t,d=i.length;u<d;u++){let x=i[u];if(x.id===null)break;x.id=null,x.object=null,x.geometry=null,x.material=null,x.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:f,sort:h}}function g_(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new Ld,i.set(n,[o])):s>=r.length?(o=new Ld,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function x_(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new V,color:new Ut};break;case"SpotLight":e={position:new V,direction:new V,color:new Ut,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new V,color:new Ut,distance:0,decay:0};break;case"HemisphereLight":e={direction:new V,skyColor:new Ut,groundColor:new Ut};break;case"RectAreaLight":e={color:new Ut,position:new V,halfWidth:new V,halfHeight:new V};break}return i[t.id]=e,e}}}function __(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ct};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ct};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ct,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var v_=0;function y_(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function M_(i){let t=new x_,e=__(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new V);let s=new V,r=new de,o=new de;function a(l){let h=0,f=0,u=0;for(let O=0;O<9;O++)n.probe[O].set(0,0,0);let d=0,x=0,v=0,g=0,p=0,S=0,C=0,M=0,w=0,y=0,A=0,_=0,b=0,P=0;l.sort(y_);for(let O=0,Y=l.length;O<Y;O++){let U=l[O],H=U.color,Z=U.intensity,W=U.distance,ct=null;if(U.shadow&&U.shadow.map&&(U.shadow.map.texture.format===Ss?ct=U.shadow.map.texture:ct=U.shadow.map.depthTexture||U.shadow.map.texture),U.isAmbientLight)h+=H.r*Z,f+=H.g*Z,u+=H.b*Z;else if(U.isLightProbe){for(let R=0;R<9;R++)n.probe[R].addScaledVector(U.sh.coefficients[R],Z);P++}else if(U.isSunLight){let R=t.get(U);if(R.color.copy(U.color).multiplyScalar(U.intensity),U.castShadow){let K=U.shadow,it=e.get(U);it.shadowIntensity=K.intensity,it.shadowBias=K.bias,it.shadowNormalBias=K.normalBias,it.shadowRadius=K.radius,it.shadowMapSize.copy(K.mapSize).multiply(K.getFrameExtents()),n.sunShadow[x]=it,n.sunShadowMap[x]=ct;let rt=K.getViewportCount();for(let at=0;at<rt;at++)n.sunShadowMatrix[v+at]=K.getMatrix(at),n.sunShadowCascade[v+at]=K._cascadeData[at];v+=rt,x++}n.sun[d]=R,d++}else if(U.isDirectionalLight){let R=t.get(U);if(R.color.copy(U.color).multiplyScalar(U.intensity),U.castShadow){let K=U.shadow,it=e.get(U);it.shadowIntensity=K.intensity,it.shadowBias=K.bias,it.shadowNormalBias=K.normalBias,it.shadowRadius=K.radius,it.shadowMapSize=K.mapSize,n.directionalShadow[g]=it,n.directionalShadowMap[g]=ct,n.directionalShadowMatrix[g]=U.shadow.matrix,w++}n.directional[g]=R,g++}else if(U.isSpotLight){let R=t.get(U);R.position.setFromMatrixPosition(U.matrixWorld),R.color.copy(H).multiplyScalar(Z),R.distance=W,R.coneCos=Math.cos(U.angle),R.penumbraCos=Math.cos(U.angle*(1-U.penumbra)),R.decay=U.decay,n.spot[S]=R;let K=U.shadow;if(U.map&&(n.spotLightMap[_]=U.map,_++,K.updateMatrices(U),U.castShadow&&b++),n.spotLightMatrix[S]=K.matrix,U.castShadow){let it=e.get(U);it.shadowIntensity=K.intensity,it.shadowBias=K.bias,it.shadowNormalBias=K.normalBias,it.shadowRadius=K.radius,it.shadowMapSize=K.mapSize,n.spotShadow[S]=it,n.spotShadowMap[S]=ct,A++}S++}else if(U.isRectAreaLight){let R=t.get(U);R.color.copy(H).multiplyScalar(Z),R.halfWidth.set(U.width*.5,0,0),R.halfHeight.set(0,U.height*.5,0),n.rectArea[C]=R,C++}else if(U.isPointLight){let R=t.get(U);if(R.color.copy(U.color).multiplyScalar(U.intensity),R.distance=U.distance,R.decay=U.decay,U.castShadow){let K=U.shadow,it=e.get(U);it.shadowIntensity=K.intensity,it.shadowBias=K.bias,it.shadowNormalBias=K.normalBias,it.shadowRadius=K.radius,it.shadowMapSize=K.mapSize,it.shadowCameraNear=K.camera.near,it.shadowCameraFar=K.camera.far,n.pointShadow[p]=it,n.pointShadowMap[p]=ct,n.pointShadowMatrix[p]=U.shadow.matrix,y++}n.point[p]=R,p++}else if(U.isHemisphereLight){let R=t.get(U);R.skyColor.copy(U.color).multiplyScalar(Z),R.groundColor.copy(U.groundColor).multiplyScalar(Z),n.hemi[M]=R,M++}}C>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Rt.LTC_FLOAT_1,n.rectAreaLTC2=Rt.LTC_FLOAT_2):(n.rectAreaLTC1=Rt.LTC_HALF_1,n.rectAreaLTC2=Rt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=f,n.ambient[2]=u;let F=n.hash;(F.sunLength!==d||F.directionalLength!==g||F.pointLength!==p||F.spotLength!==S||F.rectAreaLength!==C||F.hemiLength!==M||F.numSunShadows!==x||F.numDirectionalShadows!==w||F.numPointShadows!==y||F.numSpotShadows!==A||F.numSpotMaps!==_||F.numLightProbes!==P)&&(n.sun.length=d,n.directional.length=g,n.spot.length=S,n.rectArea.length=C,n.point.length=p,n.hemi.length=M,n.sunShadow.length=x,n.sunShadowMap.length=x,n.sunShadowMatrix.length=v,n.sunShadowCascade.length=v,n.directionalShadow.length=w,n.directionalShadowMap.length=w,n.directionalShadowMatrix.length=w,n.pointShadow.length=y,n.pointShadowMap.length=y,n.pointShadowMatrix.length=y,n.spotShadow.length=A,n.spotShadowMap.length=A,n.spotLightMatrix.length=A+_-b,n.spotLightMap.length=_,n.numSpotLightShadowsWithMaps=b,n.numLightProbes=P,F.sunLength=d,F.directionalLength=g,F.pointLength=p,F.spotLength=S,F.rectAreaLength=C,F.hemiLength=M,F.numSunShadows=x,F.numDirectionalShadows=w,F.numPointShadows=y,F.numSpotShadows=A,F.numSpotMaps=_,F.numLightProbes=P,n.version=v_++)}function c(l,h){let f=0,u=0,d=0,x=0,v=0,g=0,p=h.matrixWorldInverse;for(let S=0,C=l.length;S<C;S++){let M=l[S];if(M.isSunLight){let w=n.sun[f];w.direction.setFromMatrixPosition(M.matrixWorld),w.direction.transformDirection(p),f++}else if(M.isDirectionalLight){let w=n.directional[u];w.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(p),u++}else if(M.isSpotLight){let w=n.spot[x];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(p),w.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(p),x++}else if(M.isRectAreaLight){let w=n.rectArea[v];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(p),o.identity(),r.copy(M.matrixWorld),r.premultiply(p),o.extractRotation(r),w.halfWidth.set(M.width*.5,0,0),w.halfHeight.set(0,M.height*.5,0),w.halfWidth.applyMatrix4(o),w.halfHeight.applyMatrix4(o),v++}else if(M.isPointLight){let w=n.point[d];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(p),d++}else if(M.isHemisphereLight){let w=n.hemi[g];w.direction.setFromMatrixPosition(M.matrixWorld),w.direction.transformDirection(p),g++}}}return{setup:a,setupView:c,state:n}}function Dd(i){let t=new M_(i),e=[],n=[],s=[];function r(u){f.camera=u,e.length=0,n.length=0,s.length=0}function o(u){e.push(u)}function a(u){n.push(u)}function c(u){s.push(u)}function l(){t.setup(e)}function h(u){t.setupView(e,u)}let f={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:f,setupLights:l,setupLightsView:h,pushLight:o,pushShadow:a,pushLightProbeGrid:c}}function S_(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new Dd(i),t.set(s,[a])):r>=o.length?(a=new Dd(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var b_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,T_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,w_=[new V(1,0,0),new V(-1,0,0),new V(0,1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1)],A_=[new V(0,-1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1),new V(0,-1,0),new V(0,-1,0)],Ud=new de,la=new V,ru=new V;function E_(i,t,e){let n=new Or,s=new Ct,r=new Ct,o=new Re,a=new vl,c=new yl,l={},h=e.maxTextureSize,f={[Li]:un,[un]:Li,[Fe]:Fe},u=new Ee({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ct},radius:{value:4}},vertexShader:b_,fragmentShader:T_}),d=u.clone();d.defines.HORIZONTAL_PASS=1;let x=new ee;x.setAttribute("position",new qe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new ne(x,u),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=zs;let p=this.type;this.render=function(y,A,_){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||y.length===0)return;this.type===Cf&&(qt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=zs);let b=i.getRenderTarget(),P=i.getActiveCubeFace(),F=i.getActiveMipmapLevel(),O=i.state;O.setBlending(Di),O.buffers.depth.getReversed()===!0?O.buffers.color.setClear(0,0,0,0):O.buffers.color.setClear(1,1,1,1),O.buffers.depth.setTest(!0),O.setScissorTest(!1);let Y=p!==this.type;Y&&A.traverse(function(U){U.material&&(Array.isArray(U.material)?U.material.forEach(H=>H.needsUpdate=!0):U.material.needsUpdate=!0)});for(let U=0,H=y.length;U<H;U++){let Z=y[U],W=Z.shadow;if(W===void 0){qt("WebGLShadowMap:",Z,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;s.copy(W.mapSize);let ct=W.getFrameExtents();s.multiply(ct),r.copy(W.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ct.x),s.x=r.x*ct.x,W.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ct.y),s.y=r.y*ct.y,W.mapSize.y=r.y));let R=i.state.buffers.depth.getReversed();if(W.camera._reversedDepth=R,W.map===null||Y===!0){if(W.map!==null&&(W.map.depthTexture!==null&&(W.map.depthTexture.dispose(),W.map.depthTexture=null),W.map.dispose()),this.type===Gr){if(Z.isPointLight){qt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}W.map=new xn(s.x,s.y,{format:Ss,type:mi,minFilter:je,magFilter:je,generateMipmaps:!1}),W.map.texture.name=Z.name+".shadowMap",W.map.depthTexture=new ds(s.x,s.y,Kn),W.map.depthTexture.name=Z.name+".shadowMapDepth",W.map.depthTexture.format=Ai,W.map.depthTexture.compareFunction=null,W.map.depthTexture.minFilter=on,W.map.depthTexture.magFilter=on}else Z.isPointLight?(W.map=new wc(s.x),W.map.depthTexture=new hl(s.x,pi)):(W.map=new xn(s.x,s.y),W.map.depthTexture=new ds(s.x,s.y,pi)),W.map.depthTexture.name=Z.name+".shadowMap",W.map.depthTexture.format=Ai,this.type===zs?(W.map.depthTexture.compareFunction=R?Mc:yc,W.map.depthTexture.minFilter=je,W.map.depthTexture.magFilter=je):(W.map.depthTexture.compareFunction=null,W.map.depthTexture.minFilter=on,W.map.depthTexture.magFilter=on);W.camera.updateProjectionMatrix()}W.map.isWebGLCubeRenderTarget!==!0&&(W.map.width!==s.x||W.map.height!==s.y)&&W.map.setSize(s.x,s.y);let K=W.map.isWebGLCubeRenderTarget?6:W.getViewportCount();Z.isPointLight!==!0&&W.updateMatrices(Z,_);for(let it=0;it<K;it++){let rt=W.getCamera(it);if(Z.isPointLight){let at=W.camera,vt=W.matrix,_t=Z.distance||at.far;_t!==at.far&&(at.far=_t,at.updateProjectionMatrix()),la.setFromMatrixPosition(Z.matrixWorld),at.position.copy(la),ru.copy(at.position),ru.add(w_[it]),at.up.copy(A_[it]),at.lookAt(ru),at.updateMatrixWorld(),vt.makeTranslation(-la.x,-la.y,-la.z),Ud.multiplyMatrices(at.projectionMatrix,at.matrixWorldInverse),W._frustum.setFromProjectionMatrix(Ud,at.coordinateSystem,at.reversedDepth)}if(W.map.isWebGLCubeRenderTarget)i.setRenderTarget(W.map,it),i.clear();else{it===0&&(i.setRenderTarget(W.map),i.clear());let at=W.getViewport(it);o.set(r.x*at.x,r.y*at.y,r.x*at.z,r.y*at.w),O.viewport(o)}n=W.getFrustum(it),M(A,_,rt,Z,this.type)}W.isPointLightShadow!==!0&&this.type===Gr&&S(W,_),W.needsUpdate=!1}p=this.type,g.needsUpdate=!1,i.setRenderTarget(b,P,F)};function S(y,A){let _=t.update(v);u.defines.VSM_SAMPLES!==y.blurSamples&&(u.defines.VSM_SAMPLES=y.blurSamples,d.defines.VSM_SAMPLES=y.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),y.mapPass===null?y.mapPass=new xn(s.x,s.y,{format:Ss,type:mi}):(y.mapPass.width!==y.map.width||y.mapPass.height!==y.map.height)&&y.mapPass.setSize(y.map.width,y.map.height),u.uniforms.shadow_pass.value=y.map.depthTexture,u.uniforms.resolution.value.set(y.map.width,y.map.height),u.uniforms.radius.value=y.radius,i.setRenderTarget(y.mapPass),i.clear(),i.renderBufferDirect(A,null,_,u,v,null),d.uniforms.shadow_pass.value=y.mapPass.texture,d.uniforms.resolution.value.set(y.map.width,y.map.height),d.uniforms.radius.value=y.radius,i.setRenderTarget(y.map),i.clear(),i.renderBufferDirect(A,null,_,d,v,null)}function C(y,A,_,b){let P=null,F=_.isPointLight===!0?y.customDistanceMaterial:y.customDepthMaterial;if(F!==void 0)P=F;else if(P=_.isPointLight===!0?c:a,i.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0||A.alphaToCoverage===!0){let O=P.uuid,Y=A.uuid,U=l[O];U===void 0&&(U={},l[O]=U);let H=U[Y];H===void 0&&(H=P.clone(),U[Y]=H,A.addEventListener("dispose",w)),P=H}if(P.visible=A.visible,P.wireframe=A.wireframe,b===Gr?P.side=A.shadowSide!==null?A.shadowSide:A.side:P.side=A.shadowSide!==null?A.shadowSide:f[A.side],P.alphaMap=A.alphaMap,P.alphaTest=A.alphaToCoverage===!0?.5:A.alphaTest,P.map=A.map,P.clipShadows=A.clipShadows,P.clippingPlanes=A.clippingPlanes,P.clipIntersection=A.clipIntersection,P.displacementMap=A.displacementMap,P.displacementScale=A.displacementScale,P.displacementBias=A.displacementBias,P.wireframeLinewidth=A.wireframeLinewidth,P.linewidth=A.linewidth,_.isPointLight===!0&&P.isMeshDistanceMaterial===!0){let O=i.properties.get(P);O.light=_}return P}function M(y,A,_,b,P){if(y.visible===!1)return;if(y.layers.test(A.layers)&&(y.isMesh||y.isLine||y.isPoints)&&(y.castShadow||y.receiveShadow&&P===Gr)&&(!y.frustumCulled||y.intersectsFrustum(n))){y.modelViewMatrix.multiplyMatrices(_.matrixWorldInverse,y.matrixWorld);let Y=t.update(y),U=y.material;if(Array.isArray(U)){let H=Y.groups;for(let Z=0,W=H.length;Z<W;Z++){let ct=H[Z],R=U[ct.materialIndex];if(R&&R.visible){let K=C(y,R,b,P);y.onBeforeShadow(i,y,A,_,Y,K,ct),i.renderBufferDirect(_,null,Y,K,y,ct),y.onAfterShadow(i,y,A,_,Y,K,ct)}}}else if(U.visible){let H=C(y,U,b,P);y.onBeforeShadow(i,y,A,_,Y,H,null),i.renderBufferDirect(_,null,Y,H,y,null),y.onAfterShadow(i,y,A,_,Y,H,null)}}let O=y.children;for(let Y=0,U=O.length;Y<U;Y++)M(O[Y],A,_,b,P)}function w(y){y.target.removeEventListener("dispose",w);for(let _ in l){let b=l[_],P=y.target.uuid;P in b&&(b[P].dispose(),delete b[P])}}}function C_(i,t){function e(){let B=!1,gt=new Re,I=null,z=new Re(0,0,0,0);return{setMask:function(ot){I!==ot&&!B&&(i.colorMask(ot,ot,ot,ot),I=ot)},setLocked:function(ot){B=ot},setClear:function(ot,tt,pt,St,Dt){Dt===!0&&(ot*=St,tt*=St,pt*=St),gt.set(ot,tt,pt,St),z.equals(gt)===!1&&(i.clearColor(ot,tt,pt,St),z.copy(gt))},reset:function(){B=!1,I=null,z.set(-1,0,0,0)}}}function n(){let B=!1,gt=!1,I=null,z=null,ot=null;return{setReversed:function(tt){if(gt!==tt){let pt=t.get("EXT_clip_control");tt?pt.clipControlEXT(pt.LOWER_LEFT_EXT,pt.ZERO_TO_ONE_EXT):pt.clipControlEXT(pt.LOWER_LEFT_EXT,pt.NEGATIVE_ONE_TO_ONE_EXT),gt=tt;let St=ot;ot=null,this.setClear(St)}},getReversed:function(){return gt},setTest:function(tt){tt?st(i.DEPTH_TEST):Mt(i.DEPTH_TEST)},setMask:function(tt){I!==tt&&!B&&(i.depthMask(tt),I=tt)},setFunc:function(tt){if(gt&&(tt=ld[tt]),z!==tt){switch(tt){case Ka:i.depthFunc(i.NEVER);break;case ja:i.depthFunc(i.ALWAYS);break;case Qa:i.depthFunc(i.LESS);break;case Cr:i.depthFunc(i.LEQUAL);break;case tl:i.depthFunc(i.EQUAL);break;case el:i.depthFunc(i.GEQUAL);break;case nl:i.depthFunc(i.GREATER);break;case il:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}z=tt}},setLocked:function(tt){B=tt},setClear:function(tt){ot!==tt&&(ot=tt,gt&&(tt=1-tt),i.clearDepth(tt))},reset:function(){B=!1,I=null,z=null,ot=null,gt=!1}}}function s(){let B=!1,gt=null,I=null,z=null,ot=null,tt=null,pt=null,St=null,Dt=null;return{setTest:function(Ht){B||(Ht?st(i.STENCIL_TEST):Mt(i.STENCIL_TEST))},setMask:function(Ht){gt!==Ht&&!B&&(i.stencilMask(Ht),gt=Ht)},setFunc:function(Ht,se,Te){(I!==Ht||z!==se||ot!==Te)&&(i.stencilFunc(Ht,se,Te),I=Ht,z=se,ot=Te)},setOp:function(Ht,se,Te){(tt!==Ht||pt!==se||St!==Te)&&(i.stencilOp(Ht,se,Te),tt=Ht,pt=se,St=Te)},setLocked:function(Ht){B=Ht},setClear:function(Ht){Dt!==Ht&&(i.clearStencil(Ht),Dt=Ht)},reset:function(){B=!1,gt=null,I=null,z=null,ot=null,tt=null,pt=null,St=null,Dt=null}}}let r=new e,o=new n,a=new s,c=new WeakMap,l=new WeakMap,h={},f={},u={},d=new WeakMap,x=[],v=null,g=!1,p=null,S=null,C=null,M=null,w=null,y=null,A=null,_=new Ut(0,0,0),b=0,P=!1,F=null,O=null,Y=null,U=null,H=null,Z=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),W=!1,ct=0,R=i.getParameter(i.VERSION);R.indexOf("WebGL")!==-1?(ct=parseFloat(/^WebGL (\d)/.exec(R)[1]),W=ct>=1):R.indexOf("OpenGL ES")!==-1&&(ct=parseFloat(/^OpenGL ES (\d)/.exec(R)[1]),W=ct>=2);let K=null,it={},rt=i.getParameter(i.SCISSOR_BOX),at=i.getParameter(i.VIEWPORT),vt=new Re().fromArray(rt),_t=new Re().fromArray(at);function ft(B,gt,I,z){let ot=new Uint8Array(4),tt=i.createTexture();i.bindTexture(B,tt),i.texParameteri(B,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(B,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let pt=0;pt<I;pt++)B===i.TEXTURE_3D||B===i.TEXTURE_2D_ARRAY?i.texImage3D(gt,0,i.RGBA,1,1,z,0,i.RGBA,i.UNSIGNED_BYTE,ot):i.texImage2D(gt+pt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ot);return tt}let j={};j[i.TEXTURE_2D]=ft(i.TEXTURE_2D,i.TEXTURE_2D,1),j[i.TEXTURE_CUBE_MAP]=ft(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),j[i.TEXTURE_2D_ARRAY]=ft(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),j[i.TEXTURE_3D]=ft(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),st(i.DEPTH_TEST),o.setFunc(Cr),Yt(!1),ue(Eh),st(i.CULL_FACE),Pt(Di);function st(B){h[B]!==!0&&(i.enable(B),h[B]=!0)}function Mt(B){h[B]!==!1&&(i.disable(B),h[B]=!1)}function At(B,gt){return u[B]!==gt?(i.bindFramebuffer(B,gt),u[B]=gt,B===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=gt),B===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=gt),!0):!1}function Tt(B,gt){let I=x,z=!1;if(B){I=d.get(gt),I===void 0&&(I=[],d.set(gt,I));let ot=B.textures;if(I.length!==ot.length||I[0]!==i.COLOR_ATTACHMENT0){for(let tt=0,pt=ot.length;tt<pt;tt++)I[tt]=i.COLOR_ATTACHMENT0+tt;I.length=ot.length,z=!0}}else I[0]!==i.BACK&&(I[0]=i.BACK,z=!0);z&&i.drawBuffers(I)}function Ot(B){return v!==B?(i.useProgram(B),v=B,!0):!1}let le={[ks]:i.FUNC_ADD,[If]:i.FUNC_SUBTRACT,[Pf]:i.FUNC_REVERSE_SUBTRACT};le[Lf]=i.MIN,le[Df]=i.MAX;let Xt={[Uf]:i.ZERO,[Nf]:i.ONE,[Ff]:i.SRC_COLOR,[Ih]:i.SRC_ALPHA,[Gf]:i.SRC_ALPHA_SATURATE,[kf]:i.DST_COLOR,[Of]:i.DST_ALPHA,[Bf]:i.ONE_MINUS_SRC_COLOR,[Ph]:i.ONE_MINUS_SRC_ALPHA,[Vf]:i.ONE_MINUS_DST_COLOR,[zf]:i.ONE_MINUS_DST_ALPHA,[Hf]:i.CONSTANT_COLOR,[Wf]:i.ONE_MINUS_CONSTANT_COLOR,[Xf]:i.CONSTANT_ALPHA,[qf]:i.ONE_MINUS_CONSTANT_ALPHA};function Pt(B,gt,I,z,ot,tt,pt,St,Dt,Ht){if(B===Di){g===!0&&(Mt(i.BLEND),g=!1);return}if(g===!1&&(st(i.BLEND),g=!0),B!==Rf){if(B!==p||Ht!==P){if((S!==ks||w!==ks)&&(i.blendEquation(i.FUNC_ADD),S=ks,w=ks),Ht)switch(B){case Hr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Un:i.blendFunc(i.ONE,i.ONE);break;case Ch:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Rh:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Zt("WebGLState: Invalid blending: ",B);break}else switch(B){case Hr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Un:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Ch:Zt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Rh:Zt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Zt("WebGLState: Invalid blending: ",B);break}C=null,M=null,y=null,A=null,_.set(0,0,0),b=0,p=B,P=Ht}return}ot=ot||gt,tt=tt||I,pt=pt||z,(gt!==S||ot!==w)&&(i.blendEquationSeparate(le[gt],le[ot]),S=gt,w=ot),(I!==C||z!==M||tt!==y||pt!==A)&&(i.blendFuncSeparate(Xt[I],Xt[z],Xt[tt],Xt[pt]),C=I,M=z,y=tt,A=pt),(St.equals(_)===!1||Dt!==b)&&(i.blendColor(St.r,St.g,St.b,Dt),_.copy(St),b=Dt),p=B,P=!1}function Jt(B,gt){B.side===Fe?Mt(i.CULL_FACE):st(i.CULL_FACE);let I=B.side===un;gt&&(I=!I),Yt(I),B.blending===Hr&&B.transparent===!1?Pt(Di):Pt(B.blending,B.blendEquation,B.blendSrc,B.blendDst,B.blendEquationAlpha,B.blendSrcAlpha,B.blendDstAlpha,B.blendColor,B.blendAlpha,B.premultipliedAlpha),o.setFunc(B.depthFunc),o.setTest(B.depthTest),o.setMask(B.depthWrite),r.setMask(B.colorWrite);let z=B.stencilWrite;a.setTest(z),z&&(a.setMask(B.stencilWriteMask),a.setFunc(B.stencilFunc,B.stencilRef,B.stencilFuncMask),a.setOp(B.stencilFail,B.stencilZFail,B.stencilZPass)),Ke(B.polygonOffset,B.polygonOffsetFactor,B.polygonOffsetUnits),B.alphaToCoverage===!0?st(i.SAMPLE_ALPHA_TO_COVERAGE):Mt(i.SAMPLE_ALPHA_TO_COVERAGE)}function Yt(B){F!==B&&(B?i.frontFace(i.CW):i.frontFace(i.CCW),F=B)}function ue(B){B!==Af?(st(i.CULL_FACE),B!==O&&(B===Eh?i.cullFace(i.BACK):B===Ef?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Mt(i.CULL_FACE),O=B}function Ne(B){B!==Y&&(W&&i.lineWidth(B),Y=B)}function Ke(B,gt,I){B?(st(i.POLYGON_OFFSET_FILL),(U!==gt||H!==I)&&(U=gt,H=I,o.getReversed()&&(gt=-gt),i.polygonOffset(gt,I))):Mt(i.POLYGON_OFFSET_FILL)}function Me(B){B?st(i.SCISSOR_TEST):Mt(i.SCISSOR_TEST)}function me(B){B===void 0&&(B=i.TEXTURE0+Z-1),K!==B&&(i.activeTexture(B),K=B)}function Q(B,gt,I){I===void 0&&(K===null?I=i.TEXTURE0+Z-1:I=K);let z=it[I];z===void 0&&(z={type:void 0,texture:void 0},it[I]=z),(z.type!==B||z.texture!==gt)&&(K!==I&&(i.activeTexture(I),K=I),i.bindTexture(B,gt||j[B]),z.type=B,z.texture=gt)}function Oe(){let B=it[K];B!==void 0&&B.type!==void 0&&(i.bindTexture(B.type,null),B.type=void 0,B.texture=void 0)}function $t(){try{i.compressedTexImage2D(...arguments)}catch(B){Zt("WebGLState:",B)}}function N(){try{i.compressedTexImage3D(...arguments)}catch(B){Zt("WebGLState:",B)}}function m(){try{i.texSubImage2D(...arguments)}catch(B){Zt("WebGLState:",B)}}function D(){try{i.texSubImage3D(...arguments)}catch(B){Zt("WebGLState:",B)}}function k(){try{i.compressedTexSubImage2D(...arguments)}catch(B){Zt("WebGLState:",B)}}function J(){try{i.compressedTexSubImage3D(...arguments)}catch(B){Zt("WebGLState:",B)}}function G(){try{i.texStorage2D(...arguments)}catch(B){Zt("WebGLState:",B)}}function nt(){try{i.texStorage3D(...arguments)}catch(B){Zt("WebGLState:",B)}}function q(){try{i.texImage2D(...arguments)}catch(B){Zt("WebGLState:",B)}}function X(){try{i.texImage3D(...arguments)}catch(B){Zt("WebGLState:",B)}}function lt(B){return f[B]!==void 0?f[B]:i.getParameter(B)}function xt(B,gt){f[B]!==gt&&(i.pixelStorei(B,gt),f[B]=gt)}function yt(B){vt.equals(B)===!1&&(i.scissor(B.x,B.y,B.z,B.w),vt.copy(B))}function bt(B){_t.equals(B)===!1&&(i.viewport(B.x,B.y,B.z,B.w),_t.copy(B))}function wt(B,gt){let I=l.get(gt);I===void 0&&(I=new WeakMap,l.set(gt,I));let z=I.get(B);z===void 0&&(z=i.getUniformBlockIndex(gt,B.name),I.set(B,z))}function Et(B,gt){let z=l.get(gt).get(B);c.get(gt)!==z&&(i.uniformBlockBinding(gt,z,B.__bindingPointIndex),c.set(gt,z))}function Nt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},f={},K=null,it={},u={},d=new WeakMap,x=[],v=null,g=!1,p=null,S=null,C=null,M=null,w=null,y=null,A=null,_=new Ut(0,0,0),b=0,P=!1,F=null,O=null,Y=null,U=null,H=null,vt.set(0,0,i.canvas.width,i.canvas.height),_t.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:st,disable:Mt,bindFramebuffer:At,drawBuffers:Tt,useProgram:Ot,setBlending:Pt,setMaterial:Jt,setFlipSided:Yt,setCullFace:ue,setLineWidth:Ne,setPolygonOffset:Ke,setScissorTest:Me,activeTexture:me,bindTexture:Q,unbindTexture:Oe,compressedTexImage2D:$t,compressedTexImage3D:N,texImage2D:q,texImage3D:X,pixelStorei:xt,getParameter:lt,updateUBOMapping:wt,uniformBlockBinding:Et,texStorage2D:G,texStorage3D:nt,texSubImage2D:m,texSubImage3D:D,compressedTexSubImage2D:k,compressedTexSubImage3D:J,scissor:yt,viewport:bt,reset:Nt}}function R_(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Ct,h=new WeakMap,f=new Set,u,d=new WeakMap,x=!1;try{x=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function v(N,m){return x?new OffscreenCanvas(N,m):Ir("canvas")}function g(N,m,D){let k=1,J=$t(N);if((J.width>D||J.height>D)&&(k=D/Math.max(J.width,J.height)),k<1)if(typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&N instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&N instanceof ImageBitmap||typeof VideoFrame<"u"&&N instanceof VideoFrame){let G=Math.floor(k*J.width),nt=Math.floor(k*J.height);u===void 0&&(u=v(G,nt));let q=m?v(G,nt):u;return q.width=G,q.height=nt,q.getContext("2d").drawImage(N,0,0,G,nt),qt("WebGLRenderer: Texture has been resized from ("+J.width+"x"+J.height+") to ("+G+"x"+nt+")."),q}else return"data"in N&&qt("WebGLRenderer: Image in DataTexture is too big ("+J.width+"x"+J.height+")."),N;return N}function p(N){return N.generateMipmaps}function S(N){i.generateMipmap(N)}function C(N){return N.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:N.isWebGL3DRenderTarget?i.TEXTURE_3D:N.isWebGLArrayRenderTarget||N.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(N,m,D,k,J,G=!1){if(N!==null){if(i[N]!==void 0)return i[N];qt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+N+"'")}let nt;k&&(nt=t.get("EXT_texture_norm16"),nt||qt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let q=m;if(m===i.RED&&(D===i.FLOAT&&(q=i.R32F),D===i.HALF_FLOAT&&(q=i.R16F),D===i.UNSIGNED_BYTE&&(q=i.R8),D===i.UNSIGNED_SHORT&&nt&&(q=nt.R16_EXT),D===i.SHORT&&nt&&(q=nt.R16_SNORM_EXT)),m===i.RED_INTEGER&&(D===i.UNSIGNED_BYTE&&(q=i.R8UI),D===i.UNSIGNED_SHORT&&(q=i.R16UI),D===i.UNSIGNED_INT&&(q=i.R32UI),D===i.BYTE&&(q=i.R8I),D===i.SHORT&&(q=i.R16I),D===i.INT&&(q=i.R32I)),m===i.RG&&(D===i.FLOAT&&(q=i.RG32F),D===i.HALF_FLOAT&&(q=i.RG16F),D===i.UNSIGNED_BYTE&&(q=i.RG8),D===i.UNSIGNED_SHORT&&nt&&(q=nt.RG16_EXT),D===i.SHORT&&nt&&(q=nt.RG16_SNORM_EXT)),m===i.RG_INTEGER&&(D===i.UNSIGNED_BYTE&&(q=i.RG8UI),D===i.UNSIGNED_SHORT&&(q=i.RG16UI),D===i.UNSIGNED_INT&&(q=i.RG32UI),D===i.BYTE&&(q=i.RG8I),D===i.SHORT&&(q=i.RG16I),D===i.INT&&(q=i.RG32I)),m===i.RGB_INTEGER&&(D===i.UNSIGNED_BYTE&&(q=i.RGB8UI),D===i.UNSIGNED_SHORT&&(q=i.RGB16UI),D===i.UNSIGNED_INT&&(q=i.RGB32UI),D===i.BYTE&&(q=i.RGB8I),D===i.SHORT&&(q=i.RGB16I),D===i.INT&&(q=i.RGB32I)),m===i.RGBA_INTEGER&&(D===i.UNSIGNED_BYTE&&(q=i.RGBA8UI),D===i.UNSIGNED_SHORT&&(q=i.RGBA16UI),D===i.UNSIGNED_INT&&(q=i.RGBA32UI),D===i.BYTE&&(q=i.RGBA8I),D===i.SHORT&&(q=i.RGBA16I),D===i.INT&&(q=i.RGBA32I)),m===i.RGB&&(D===i.UNSIGNED_SHORT&&nt&&(q=nt.RGB16_EXT),D===i.SHORT&&nt&&(q=nt.RGB16_SNORM_EXT),D===i.UNSIGNED_INT_5_9_9_9_REV&&(q=i.RGB9_E5),D===i.UNSIGNED_INT_10F_11F_11F_REV&&(q=i.R11F_G11F_B10F)),m===i.RGBA){let X=G?Po:ce.getTransfer(J);D===i.FLOAT&&(q=i.RGBA32F),D===i.HALF_FLOAT&&(q=i.RGBA16F),D===i.UNSIGNED_BYTE&&(q=X===ve?i.SRGB8_ALPHA8:i.RGBA8),D===i.UNSIGNED_SHORT&&nt&&(q=nt.RGBA16_EXT),D===i.SHORT&&nt&&(q=nt.RGBA16_SNORM_EXT),D===i.UNSIGNED_SHORT_4_4_4_4&&(q=i.RGBA4),D===i.UNSIGNED_SHORT_5_5_5_1&&(q=i.RGB5_A1)}return(q===i.R16F||q===i.R32F||q===i.RG16F||q===i.RG32F||q===i.RGBA16F||q===i.RGBA32F)&&t.get("EXT_color_buffer_float"),q}function w(N,m){let D;return N?m===null||m===pi||m===Xr?D=i.DEPTH24_STENCIL8:m===Kn?D=i.DEPTH32F_STENCIL8:m===Wr&&(D=i.DEPTH24_STENCIL8,qt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):m===null||m===pi||m===Xr?D=i.DEPTH_COMPONENT24:m===Kn?D=i.DEPTH_COMPONENT32F:m===Wr&&(D=i.DEPTH_COMPONENT16),D}function y(N,m){return p(N)===!0||N.isFramebufferTexture&&N.minFilter!==on&&N.minFilter!==je?Math.log2(Math.max(m.width,m.height))+1:N.mipmaps!==void 0&&N.mipmaps.length>0?N.mipmaps.length:N.isCompressedTexture&&Array.isArray(N.image)?m.mipmaps.length:1}function A(N){let m=N.target;m.removeEventListener("dispose",A),b(m),m.isVideoTexture&&h.delete(m),m.isHTMLTexture&&f.delete(m)}function _(N){let m=N.target;m.removeEventListener("dispose",_),F(m)}function b(N){let m=n.get(N);if(m.__webglInit===void 0)return;let D=N.source,k=d.get(D);if(k){let J=k[m.__cacheKey];J.usedTimes--,J.usedTimes===0&&P(N),Object.keys(k).length===0&&d.delete(D)}n.remove(N)}function P(N){let m=n.get(N);i.deleteTexture(m.__webglTexture);let D=N.source,k=d.get(D);delete k[m.__cacheKey],o.memory.textures--}function F(N){let m=n.get(N);if(N.depthTexture&&(N.depthTexture.dispose(),n.remove(N.depthTexture)),N.isWebGLCubeRenderTarget)for(let k=0;k<6;k++){if(Array.isArray(m.__webglFramebuffer[k]))for(let J=0;J<m.__webglFramebuffer[k].length;J++)i.deleteFramebuffer(m.__webglFramebuffer[k][J]);else i.deleteFramebuffer(m.__webglFramebuffer[k]);m.__webglDepthbuffer&&i.deleteRenderbuffer(m.__webglDepthbuffer[k])}else{if(Array.isArray(m.__webglFramebuffer))for(let k=0;k<m.__webglFramebuffer.length;k++)i.deleteFramebuffer(m.__webglFramebuffer[k]);else i.deleteFramebuffer(m.__webglFramebuffer);if(m.__webglDepthbuffer&&i.deleteRenderbuffer(m.__webglDepthbuffer),m.__webglMultisampledFramebuffer&&i.deleteFramebuffer(m.__webglMultisampledFramebuffer),m.__webglColorRenderbuffer)for(let k=0;k<m.__webglColorRenderbuffer.length;k++)m.__webglColorRenderbuffer[k]&&i.deleteRenderbuffer(m.__webglColorRenderbuffer[k]);m.__webglDepthRenderbuffer&&i.deleteRenderbuffer(m.__webglDepthRenderbuffer)}let D=N.textures;for(let k=0,J=D.length;k<J;k++){let G=n.get(D[k]);G.__webglTexture&&(i.deleteTexture(G.__webglTexture),o.memory.textures--),n.remove(D[k])}n.remove(N)}let O=0;function Y(){O=0}function U(){return O}function H(N){O=N}function Z(){let N=O;return N>=s.maxTextures&&qt("WebGLTextures: Trying to use "+(N+1)+" texture units while this GPU supports only "+s.maxTextures),O+=1,N}function W(N){let m=[];return m.push(N.wrapS),m.push(N.wrapT),m.push(N.wrapR||0),m.push(N.magFilter),m.push(N.minFilter),m.push(N.anisotropy),m.push(N.internalFormat),m.push(N.format),m.push(N.type),m.push(N.generateMipmaps),m.push(N.premultiplyAlpha),m.push(N.flipY),m.push(N.unpackAlignment),m.push(N.colorSpace),m.join()}function ct(N,m){let D=n.get(N);if(N.isVideoTexture&&Q(N),N.isRenderTargetTexture===!1&&N.isExternalTexture!==!0&&N.version>0&&D.__version!==N.version){let k=N.image;if(k===null)qt("WebGLRenderer: Texture marked for update but no image data found.");else if(k.complete===!1)qt("WebGLRenderer: Texture marked for update but image is incomplete");else{Mt(D,N,m);return}}else N.isExternalTexture&&(D.__webglTexture=N.sourceTexture?N.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,D.__webglTexture,i.TEXTURE0+m)}function R(N,m){let D=n.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&D.__version!==N.version){Mt(D,N,m);return}else N.isExternalTexture&&(D.__webglTexture=N.sourceTexture?N.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,D.__webglTexture,i.TEXTURE0+m)}function K(N,m){let D=n.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&D.__version!==N.version){Mt(D,N,m);return}e.bindTexture(i.TEXTURE_3D,D.__webglTexture,i.TEXTURE0+m)}function it(N,m){let D=n.get(N);if(N.isCubeDepthTexture!==!0&&N.version>0&&D.__version!==N.version){At(D,N,m);return}e.bindTexture(i.TEXTURE_CUBE_MAP,D.__webglTexture,i.TEXTURE0+m)}let rt={[sl]:i.REPEAT,[wi]:i.CLAMP_TO_EDGE,[rl]:i.MIRRORED_REPEAT},at={[on]:i.NEAREST,[Jf]:i.NEAREST_MIPMAP_NEAREST,[ta]:i.NEAREST_MIPMAP_LINEAR,[je]:i.LINEAR,[Fl]:i.LINEAR_MIPMAP_NEAREST,[ys]:i.LINEAR_MIPMAP_LINEAR},vt={[Qf]:i.NEVER,[sd]:i.ALWAYS,[td]:i.LESS,[yc]:i.LEQUAL,[ed]:i.EQUAL,[Mc]:i.GEQUAL,[nd]:i.GREATER,[id]:i.NOTEQUAL};function _t(N,m){if(m.type===Kn&&t.has("OES_texture_float_linear")===!1&&(m.magFilter===je||m.magFilter===Fl||m.magFilter===ta||m.magFilter===ys||m.minFilter===je||m.minFilter===Fl||m.minFilter===ta||m.minFilter===ys)&&qt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(N,i.TEXTURE_WRAP_S,rt[m.wrapS]),i.texParameteri(N,i.TEXTURE_WRAP_T,rt[m.wrapT]),(N===i.TEXTURE_3D||N===i.TEXTURE_2D_ARRAY)&&i.texParameteri(N,i.TEXTURE_WRAP_R,rt[m.wrapR]),i.texParameteri(N,i.TEXTURE_MAG_FILTER,at[m.magFilter]),i.texParameteri(N,i.TEXTURE_MIN_FILTER,at[m.minFilter]),m.compareFunction&&(i.texParameteri(N,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(N,i.TEXTURE_COMPARE_FUNC,vt[m.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(m.magFilter===on||m.minFilter!==ta&&m.minFilter!==ys||m.type===Kn&&t.has("OES_texture_float_linear")===!1)return;if(m.anisotropy>1||n.get(m).__currentAnisotropy){let D=t.get("EXT_texture_filter_anisotropic");i.texParameterf(N,D.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(m.anisotropy,s.getMaxAnisotropy())),n.get(m).__currentAnisotropy=m.anisotropy}}}function ft(N,m){let D=!1;N.__webglInit===void 0&&(N.__webglInit=!0,m.addEventListener("dispose",A));let k=m.source,J=d.get(k);J===void 0&&(J={},d.set(k,J));let G=W(m);if(G!==N.__cacheKey){J[G]===void 0&&(J[G]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,D=!0),J[G].usedTimes++;let nt=J[N.__cacheKey];nt!==void 0&&(J[N.__cacheKey].usedTimes--,nt.usedTimes===0&&P(m)),N.__cacheKey=G,N.__webglTexture=J[G].texture}return D}function j(N,m,D){return Math.floor(Math.floor(N/D)/m)}function st(N,m,D,k){let G=N.updateRanges;if(G.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,m.width,m.height,D,k,m.data);else{G.sort((xt,yt)=>xt.start-yt.start);let nt=0;for(let xt=1;xt<G.length;xt++){let yt=G[nt],bt=G[xt],wt=yt.start+yt.count,Et=j(bt.start,m.width,4),Nt=j(yt.start,m.width,4);bt.start<=wt+1&&Et===Nt&&j(bt.start+bt.count-1,m.width,4)===Et?yt.count=Math.max(yt.count,bt.start+bt.count-yt.start):(++nt,G[nt]=bt)}G.length=nt+1;let q=e.getParameter(i.UNPACK_ROW_LENGTH),X=e.getParameter(i.UNPACK_SKIP_PIXELS),lt=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,m.width);for(let xt=0,yt=G.length;xt<yt;xt++){let bt=G[xt],wt=Math.floor(bt.start/4),Et=Math.ceil(bt.count/4),Nt=wt%m.width,B=Math.floor(wt/m.width),gt=Et,I=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,Nt),e.pixelStorei(i.UNPACK_SKIP_ROWS,B),e.texSubImage2D(i.TEXTURE_2D,0,Nt,B,gt,I,D,k,m.data)}N.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,q),e.pixelStorei(i.UNPACK_SKIP_PIXELS,X),e.pixelStorei(i.UNPACK_SKIP_ROWS,lt)}}function Mt(N,m,D){let k=i.TEXTURE_2D;(m.isDataArrayTexture||m.isCompressedArrayTexture)&&(k=i.TEXTURE_2D_ARRAY),m.isData3DTexture&&(k=i.TEXTURE_3D);let J=ft(N,m),G=m.source;e.bindTexture(k,N.__webglTexture,i.TEXTURE0+D);let nt=n.get(G);if(G.version!==nt.__version||J===!0){if(e.activeTexture(i.TEXTURE0+D),(typeof ImageBitmap<"u"&&m.image instanceof ImageBitmap)===!1){let I=ce.getPrimaries(ce.workingColorSpace),z=m.colorSpace===Ki?null:ce.getPrimaries(m.colorSpace),ot=m.colorSpace===Ki||I===z?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,m.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,m.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ot)}e.pixelStorei(i.UNPACK_ALIGNMENT,m.unpackAlignment);let X=g(m.image,!1,s.maxTextureSize);X=Oe(m,X);let lt=r.convert(m.format,m.colorSpace),xt=r.convert(m.type),yt=M(m.internalFormat,lt,xt,m.normalized,m.colorSpace,m.isVideoTexture);_t(k,m);let bt,wt=m.mipmaps,Et=m.isVideoTexture!==!0,Nt=nt.__version===void 0||J===!0,B=G.dataReady,gt=y(m,X);if(m.isDepthTexture)yt=w(m.format===Ms,m.type),Nt&&(Et?e.texStorage2D(i.TEXTURE_2D,1,yt,X.width,X.height):e.texImage2D(i.TEXTURE_2D,0,yt,X.width,X.height,0,lt,xt,null));else if(m.isDataTexture)if(wt.length>0){Et&&Nt&&e.texStorage2D(i.TEXTURE_2D,gt,yt,wt[0].width,wt[0].height);for(let I=0,z=wt.length;I<z;I++)bt=wt[I],Et?B&&e.texSubImage2D(i.TEXTURE_2D,I,0,0,bt.width,bt.height,lt,xt,bt.data):e.texImage2D(i.TEXTURE_2D,I,yt,bt.width,bt.height,0,lt,xt,bt.data);m.generateMipmaps=!1}else Et?(Nt&&e.texStorage2D(i.TEXTURE_2D,gt,yt,X.width,X.height),B&&st(m,X,lt,xt)):e.texImage2D(i.TEXTURE_2D,0,yt,X.width,X.height,0,lt,xt,X.data);else if(m.isCompressedTexture)if(m.isCompressedArrayTexture){Et&&Nt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,gt,yt,wt[0].width,wt[0].height,X.depth);for(let I=0,z=wt.length;I<z;I++)if(bt=wt[I],m.format!==jn)if(lt!==null)if(Et){if(B)if(m.layerUpdates.size>0){let ot=Qh(bt.width,bt.height,m.format,m.type);for(let tt of m.layerUpdates){let pt=bt.data.subarray(tt*ot/bt.data.BYTES_PER_ELEMENT,(tt+1)*ot/bt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,I,0,0,tt,bt.width,bt.height,1,lt,pt)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,I,0,0,0,bt.width,bt.height,X.depth,lt,bt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,I,yt,bt.width,bt.height,X.depth,0,bt.data,0,0);else qt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Et?B&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,I,0,0,0,bt.width,bt.height,X.depth,lt,xt,bt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,I,yt,bt.width,bt.height,X.depth,0,lt,xt,bt.data);m.layerUpdates.size>0&&m.clearLayerUpdates()}else{Et&&Nt&&e.texStorage2D(i.TEXTURE_2D,gt,yt,wt[0].width,wt[0].height);for(let I=0,z=wt.length;I<z;I++)bt=wt[I],m.format!==jn?lt!==null?Et?B&&e.compressedTexSubImage2D(i.TEXTURE_2D,I,0,0,bt.width,bt.height,lt,bt.data):e.compressedTexImage2D(i.TEXTURE_2D,I,yt,bt.width,bt.height,0,bt.data):qt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Et?B&&e.texSubImage2D(i.TEXTURE_2D,I,0,0,bt.width,bt.height,lt,xt,bt.data):e.texImage2D(i.TEXTURE_2D,I,yt,bt.width,bt.height,0,lt,xt,bt.data)}else if(m.isDataArrayTexture)if(Et){if(Nt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,gt,yt,X.width,X.height,X.depth),B)if(m.layerUpdates.size>0){let I=Qh(X.width,X.height,m.format,m.type);for(let z of m.layerUpdates){let ot=X.data.subarray(z*I/X.data.BYTES_PER_ELEMENT,(z+1)*I/X.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,z,X.width,X.height,1,lt,xt,ot)}m.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,X.width,X.height,X.depth,lt,xt,X.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,yt,X.width,X.height,X.depth,0,lt,xt,X.data);else if(m.isData3DTexture)Et?(Nt&&e.texStorage3D(i.TEXTURE_3D,gt,yt,X.width,X.height,X.depth),B&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,X.width,X.height,X.depth,lt,xt,X.data)):e.texImage3D(i.TEXTURE_3D,0,yt,X.width,X.height,X.depth,0,lt,xt,X.data);else if(m.isFramebufferTexture){if(Nt)if(Et)e.texStorage2D(i.TEXTURE_2D,gt,yt,X.width,X.height);else{let I=X.width,z=X.height;for(let ot=0;ot<gt;ot++)e.texImage2D(i.TEXTURE_2D,ot,yt,I,z,0,lt,xt,null),I>>=1,z>>=1}}else if(m.isHTMLTexture){if("texElementImage2D"in i){let I=i.canvas;if(I.hasAttribute("layoutsubtree")||I.setAttribute("layoutsubtree","true"),X.parentNode!==I){I.appendChild(X),f.add(m),I.onpaint=z=>{let ot=z.changedElements;for(let tt of f)ot.includes(tt.image)&&(tt.needsUpdate=!0)},I.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,X);else{let ot=i.RGBA,tt=i.RGBA,pt=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,ot,tt,pt,X)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(wt.length>0){if(Et&&Nt){let I=$t(wt[0]);e.texStorage2D(i.TEXTURE_2D,gt,yt,I.width,I.height)}for(let I=0,z=wt.length;I<z;I++)bt=wt[I],Et?B&&e.texSubImage2D(i.TEXTURE_2D,I,0,0,lt,xt,bt):e.texImage2D(i.TEXTURE_2D,I,yt,lt,xt,bt);m.generateMipmaps=!1}else if(Et){if(Nt){let I=$t(X);e.texStorage2D(i.TEXTURE_2D,gt,yt,I.width,I.height)}B&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,lt,xt,X)}else e.texImage2D(i.TEXTURE_2D,0,yt,lt,xt,X);p(m)&&S(k),nt.__version=G.version,m.onUpdate&&m.onUpdate(m)}N.__version=m.version}function At(N,m,D){if(m.image.length!==6)return;let k=ft(N,m),J=m.source;e.bindTexture(i.TEXTURE_CUBE_MAP,N.__webglTexture,i.TEXTURE0+D);let G=n.get(J);if(J.version!==G.__version||k===!0){e.activeTexture(i.TEXTURE0+D);let nt=ce.getPrimaries(ce.workingColorSpace),q=m.colorSpace===Ki?null:ce.getPrimaries(m.colorSpace),X=m.colorSpace===Ki||nt===q?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,m.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,m.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,m.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,X);let lt=m.isCompressedTexture||m.image[0].isCompressedTexture,xt=m.image[0]&&m.image[0].isDataTexture,yt=[];for(let tt=0;tt<6;tt++)!lt&&!xt?yt[tt]=g(m.image[tt],!0,s.maxCubemapSize):yt[tt]=xt?m.image[tt].image:m.image[tt],yt[tt]=Oe(m,yt[tt]);let bt=yt[0],wt=r.convert(m.format,m.colorSpace),Et=r.convert(m.type),Nt=M(m.internalFormat,wt,Et,m.normalized,m.colorSpace),B=m.isVideoTexture!==!0,gt=G.__version===void 0||k===!0,I=J.dataReady,z=y(m,bt);_t(i.TEXTURE_CUBE_MAP,m);let ot;if(lt){B&&gt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,z,Nt,bt.width,bt.height);for(let tt=0;tt<6;tt++){ot=yt[tt].mipmaps;for(let pt=0;pt<ot.length;pt++){let St=ot[pt];m.format!==jn?wt!==null?B?I&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt,0,0,St.width,St.height,wt,St.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt,Nt,St.width,St.height,0,St.data):qt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):B?I&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt,0,0,St.width,St.height,wt,Et,St.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt,Nt,St.width,St.height,0,wt,Et,St.data)}}}else{if(ot=m.mipmaps,B&&gt){ot.length>0&&z++;let tt=$t(yt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,z,Nt,tt.width,tt.height)}for(let tt=0;tt<6;tt++)if(xt){B?I&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,yt[tt].width,yt[tt].height,wt,Et,yt[tt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,Nt,yt[tt].width,yt[tt].height,0,wt,Et,yt[tt].data);for(let pt=0;pt<ot.length;pt++){let Dt=ot[pt].image[tt].image;B?I&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt+1,0,0,Dt.width,Dt.height,wt,Et,Dt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt+1,Nt,Dt.width,Dt.height,0,wt,Et,Dt.data)}}else{B?I&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,wt,Et,yt[tt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,Nt,wt,Et,yt[tt]);for(let pt=0;pt<ot.length;pt++){let St=ot[pt];B?I&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt+1,0,0,wt,Et,St.image[tt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,pt+1,Nt,wt,Et,St.image[tt])}}}p(m)&&S(i.TEXTURE_CUBE_MAP),G.__version=J.version,m.onUpdate&&m.onUpdate(m)}N.__version=m.version}function Tt(N,m,D,k,J,G){let nt=r.convert(D.format,D.colorSpace),q=r.convert(D.type),X=M(D.internalFormat,nt,q,D.normalized,D.colorSpace),lt=n.get(m),xt=n.get(D);if(xt.__renderTarget=m,!lt.__hasExternalTextures){let yt=Math.max(1,m.width>>G),bt=Math.max(1,m.height>>G);J===i.TEXTURE_3D||J===i.TEXTURE_2D_ARRAY?e.texImage3D(J,G,X,yt,bt,m.depth,0,nt,q,null):e.texImage2D(J,G,X,yt,bt,0,nt,q,null)}e.bindFramebuffer(i.FRAMEBUFFER,N),me(m)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,k,J,xt.__webglTexture,0,Me(m)):(J===i.TEXTURE_2D||J>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&J<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,k,J,xt.__webglTexture,G),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Ot(N,m,D){if(i.bindRenderbuffer(i.RENDERBUFFER,N),m.depthBuffer){let k=m.depthTexture,J=k&&k.isDepthTexture?k.type:null,G=w(m.stencilBuffer,J),nt=m.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;me(m)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Me(m),G,m.width,m.height):D?i.renderbufferStorageMultisample(i.RENDERBUFFER,Me(m),G,m.width,m.height):i.renderbufferStorage(i.RENDERBUFFER,G,m.width,m.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,nt,i.RENDERBUFFER,N)}else{let k=m.textures;for(let J=0;J<k.length;J++){let G=k[J],nt=r.convert(G.format,G.colorSpace),q=r.convert(G.type),X=M(G.internalFormat,nt,q,G.normalized,G.colorSpace);me(m)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Me(m),X,m.width,m.height):D?i.renderbufferStorageMultisample(i.RENDERBUFFER,Me(m),X,m.width,m.height):i.renderbufferStorage(i.RENDERBUFFER,X,m.width,m.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function le(N,m,D){let k=m.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,N),!(m.depthTexture&&m.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let J=n.get(m.depthTexture);if(J.__renderTarget=m,(!J.__webglTexture||m.depthTexture.image.width!==m.width||m.depthTexture.image.height!==m.height)&&(m.depthTexture.image.width=m.width,m.depthTexture.image.height=m.height,m.depthTexture.needsUpdate=!0),k){if(J.__webglInit===void 0&&(J.__webglInit=!0,m.depthTexture.addEventListener("dispose",A)),J.__webglTexture===void 0){J.__webglTexture=i.createTexture(),e.bindTexture(i.TEXTURE_CUBE_MAP,J.__webglTexture),_t(i.TEXTURE_CUBE_MAP,m.depthTexture);let lt=r.convert(m.depthTexture.format),xt=r.convert(m.depthTexture.type),yt;m.depthTexture.format===Ai?yt=i.DEPTH_COMPONENT24:m.depthTexture.format===Ms&&(yt=i.DEPTH24_STENCIL8);for(let bt=0;bt<6;bt++)i.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+bt,0,yt,m.width,m.height,0,lt,xt,null)}}else ct(m.depthTexture,0);let G=J.__webglTexture,nt=Me(m),q=k?i.TEXTURE_CUBE_MAP_POSITIVE_X+D:i.TEXTURE_2D,X=m.depthTexture.format===Ms?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(m.depthTexture.format===Ai)me(m)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,X,q,G,0,nt):i.framebufferTexture2D(i.FRAMEBUFFER,X,q,G,0);else if(m.depthTexture.format===Ms)me(m)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,X,q,G,0,nt):i.framebufferTexture2D(i.FRAMEBUFFER,X,q,G,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Xt(N){let m=n.get(N),D=N.isWebGLCubeRenderTarget===!0;if(m.__boundDepthTexture!==N.depthTexture){let k=N.depthTexture;if(m.__depthDisposeCallback&&m.__depthDisposeCallback(),k){let J=()=>{delete m.__boundDepthTexture,delete m.__depthDisposeCallback,k.removeEventListener("dispose",J)};k.addEventListener("dispose",J),m.__depthDisposeCallback=J}m.__boundDepthTexture=k}if(N.depthTexture&&!m.__autoAllocateDepthBuffer)if(D)for(let k=0;k<6;k++)le(m.__webglFramebuffer[k],N,k);else{let k=N.texture.mipmaps;k&&k.length>0?le(m.__webglFramebuffer[0],N,0):le(m.__webglFramebuffer,N,0)}else if(D){m.__webglDepthbuffer=[];for(let k=0;k<6;k++)if(e.bindFramebuffer(i.FRAMEBUFFER,m.__webglFramebuffer[k]),m.__webglDepthbuffer[k]===void 0)m.__webglDepthbuffer[k]=i.createRenderbuffer(),Ot(m.__webglDepthbuffer[k],N,!1);else{let J=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,G=m.__webglDepthbuffer[k];i.bindRenderbuffer(i.RENDERBUFFER,G),i.framebufferRenderbuffer(i.FRAMEBUFFER,J,i.RENDERBUFFER,G)}}else{let k=N.texture.mipmaps;if(k&&k.length>0?e.bindFramebuffer(i.FRAMEBUFFER,m.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,m.__webglFramebuffer),m.__webglDepthbuffer===void 0)m.__webglDepthbuffer=i.createRenderbuffer(),Ot(m.__webglDepthbuffer,N,!1);else{let J=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,G=m.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,G),i.framebufferRenderbuffer(i.FRAMEBUFFER,J,i.RENDERBUFFER,G)}}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Pt(N,m,D){let k=n.get(N);m!==void 0&&Tt(k.__webglFramebuffer,N,N.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),D!==void 0&&Xt(N)}function Jt(N){let m=N.texture,D=n.get(N),k=n.get(m);N.addEventListener("dispose",_);let J=N.textures,G=N.isWebGLCubeRenderTarget===!0,nt=J.length>1;if(nt||(k.__webglTexture===void 0&&(k.__webglTexture=i.createTexture()),k.__version=m.version,o.memory.textures++),G){D.__webglFramebuffer=[];for(let q=0;q<6;q++)if(m.mipmaps&&m.mipmaps.length>0){D.__webglFramebuffer[q]=[];for(let X=0;X<m.mipmaps.length;X++)D.__webglFramebuffer[q][X]=i.createFramebuffer()}else D.__webglFramebuffer[q]=i.createFramebuffer()}else{if(m.mipmaps&&m.mipmaps.length>0){D.__webglFramebuffer=[];for(let q=0;q<m.mipmaps.length;q++)D.__webglFramebuffer[q]=i.createFramebuffer()}else D.__webglFramebuffer=i.createFramebuffer();if(nt)for(let q=0,X=J.length;q<X;q++){let lt=n.get(J[q]);lt.__webglTexture===void 0&&(lt.__webglTexture=i.createTexture(),o.memory.textures++)}if(N.samples>0&&me(N)===!1){D.__webglMultisampledFramebuffer=i.createFramebuffer(),D.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,D.__webglMultisampledFramebuffer);for(let q=0;q<J.length;q++){let X=J[q];D.__webglColorRenderbuffer[q]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,D.__webglColorRenderbuffer[q]);let lt=r.convert(X.format,X.colorSpace),xt=r.convert(X.type),yt=M(X.internalFormat,lt,xt,X.normalized,X.colorSpace,N.isXRRenderTarget===!0),bt=Me(N);i.renderbufferStorageMultisample(i.RENDERBUFFER,bt,yt,N.width,N.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+q,i.RENDERBUFFER,D.__webglColorRenderbuffer[q])}i.bindRenderbuffer(i.RENDERBUFFER,null),N.depthBuffer&&(D.__webglDepthRenderbuffer=i.createRenderbuffer(),Ot(D.__webglDepthRenderbuffer,N,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(G){e.bindTexture(i.TEXTURE_CUBE_MAP,k.__webglTexture),_t(i.TEXTURE_CUBE_MAP,m);for(let q=0;q<6;q++)if(m.mipmaps&&m.mipmaps.length>0)for(let X=0;X<m.mipmaps.length;X++)Tt(D.__webglFramebuffer[q][X],N,m,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+q,X);else Tt(D.__webglFramebuffer[q],N,m,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+q,0);p(m)&&S(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(nt){for(let q=0,X=J.length;q<X;q++){let lt=J[q],xt=n.get(lt),yt=i.TEXTURE_2D;(N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(yt=N.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(yt,xt.__webglTexture),_t(yt,lt),Tt(D.__webglFramebuffer,N,lt,i.COLOR_ATTACHMENT0+q,yt,0),p(lt)&&S(yt)}e.unbindTexture()}else{let q=i.TEXTURE_2D;if((N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(q=N.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(q,k.__webglTexture),_t(q,m),m.mipmaps&&m.mipmaps.length>0)for(let X=0;X<m.mipmaps.length;X++)Tt(D.__webglFramebuffer[X],N,m,i.COLOR_ATTACHMENT0,q,X);else Tt(D.__webglFramebuffer,N,m,i.COLOR_ATTACHMENT0,q,0);p(m)&&S(q),e.unbindTexture()}N.depthBuffer&&Xt(N)}function Yt(N){let m=N.textures;for(let D=0,k=m.length;D<k;D++){let J=m[D];if(p(J)){let G=C(N),nt=n.get(J).__webglTexture;e.bindTexture(G,nt),S(G),e.unbindTexture()}}}let ue=[],Ne=[];function Ke(N){if(N.samples>0){if(me(N)===!1){let m=N.textures,D=N.width,k=N.height,J=i.COLOR_BUFFER_BIT,G=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,nt=n.get(N),q=m.length>1;if(q)for(let lt=0;lt<m.length;lt++)e.bindFramebuffer(i.FRAMEBUFFER,nt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+lt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,nt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+lt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,nt.__webglMultisampledFramebuffer);let X=N.texture.mipmaps;X&&X.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,nt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,nt.__webglFramebuffer);for(let lt=0;lt<m.length;lt++){if(N.resolveDepthBuffer&&(N.depthBuffer&&(J|=i.DEPTH_BUFFER_BIT),N.stencilBuffer&&N.resolveStencilBuffer&&(J|=i.STENCIL_BUFFER_BIT)),q){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,nt.__webglColorRenderbuffer[lt]);let xt=n.get(m[lt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,xt,0)}i.blitFramebuffer(0,0,D,k,0,0,D,k,J,i.NEAREST),c===!0&&(ue.length=0,Ne.length=0,ue.push(i.COLOR_ATTACHMENT0+lt),N.depthBuffer&&N.storeMultisampledDepthBuffer===!1&&(ue.push(G),Ne.push(G),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,Ne)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ue))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),q)for(let lt=0;lt<m.length;lt++){e.bindFramebuffer(i.FRAMEBUFFER,nt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+lt,i.RENDERBUFFER,nt.__webglColorRenderbuffer[lt]);let xt=n.get(m[lt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,nt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+lt,i.TEXTURE_2D,xt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,nt.__webglMultisampledFramebuffer)}else if(N.depthBuffer&&N.storeMultisampledDepthBuffer===!1&&c){let m=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[m])}}}function Me(N){return Math.min(s.maxSamples,N.samples)}function me(N){let m=n.get(N);return N.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&m.__useRenderToTexture!==!1}function Q(N){let m=o.render.frame;h.get(N)!==m&&(h.set(N,m),N.update())}function Oe(N,m){let D=N.colorSpace,k=N.format,J=N.type;return N.isCompressedTexture===!0||N.isVideoTexture===!0||D!==Io&&D!==Ki&&(ce.getTransfer(D)===ve?(k!==jn||J!==Nn)&&qt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Zt("WebGLTextures: Unsupported texture color space:",D)),m}function $t(N){return typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement?(l.width=N.naturalWidth||N.width,l.height=N.naturalHeight||N.height):typeof VideoFrame<"u"&&N instanceof VideoFrame?(l.width=N.displayWidth,l.height=N.displayHeight):(l.width=N.width,l.height=N.height),l}this.allocateTextureUnit=Z,this.resetTextureUnits=Y,this.getTextureUnits=U,this.setTextureUnits=H,this.setTexture2D=ct,this.setTexture2DArray=R,this.setTexture3D=K,this.setTextureCube=it,this.rebindTextures=Pt,this.setupRenderTarget=Jt,this.updateRenderTargetMipmap=Yt,this.updateMultisampleRenderTarget=Ke,this.setupDepthRenderbuffer=Xt,this.setupFrameBufferTexture=Tt,this.useMultisampledRTT=me,this.isReversedDepthBuffer=function(){return e.buffers.depth.getReversed()}}function I_(i,t){function e(n,s=Ki){let r,o=ce.getTransfer(s);if(n===Nn)return i.UNSIGNED_BYTE;if(n===Ol)return i.UNSIGNED_SHORT_4_4_4_4;if(n===zl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Gh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Hh)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===kh)return i.BYTE;if(n===Vh)return i.SHORT;if(n===Wr)return i.UNSIGNED_SHORT;if(n===Bl)return i.INT;if(n===pi)return i.UNSIGNED_INT;if(n===Kn)return i.FLOAT;if(n===mi)return i.HALF_FLOAT;if(n===Wh)return i.ALPHA;if(n===Xh)return i.RGB;if(n===jn)return i.RGBA;if(n===Ai)return i.DEPTH_COMPONENT;if(n===Ms)return i.DEPTH_STENCIL;if(n===kl)return i.RED;if(n===Vl)return i.RED_INTEGER;if(n===Ss)return i.RG;if(n===Gl)return i.RG_INTEGER;if(n===Hl)return i.RGBA_INTEGER;if(n===ea||n===na||n===ia||n===sa)if(o===ve)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ea)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===na)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ia)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===sa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ea)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===na)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ia)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===sa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Wl||n===Xl||n===ql||n===Yl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Wl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Xl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ql)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Yl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Zl||n===Jl||n===$l||n===Kl||n===jl||n===ra||n===Ql)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Zl||n===Jl)return o===ve?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===$l)return o===ve?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Kl)return r.COMPRESSED_R11_EAC;if(n===jl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===ra)return r.COMPRESSED_RG11_EAC;if(n===Ql)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===tc||n===ec||n===nc||n===ic||n===sc||n===rc||n===oc||n===ac||n===lc||n===cc||n===hc||n===uc||n===fc||n===dc)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===tc)return o===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===ec)return o===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===nc)return o===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ic)return o===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===sc)return o===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===rc)return o===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===oc)return o===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ac)return o===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===lc)return o===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===cc)return o===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===hc)return o===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===uc)return o===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===fc)return o===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===dc)return o===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===pc||n===mc||n===gc)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===pc)return o===ve?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===mc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===gc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===xc||n===_c||n===oa||n===vc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===xc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===_c)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===oa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===vc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Xr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var P_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,L_=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,du=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new zo(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Ee({vertexShader:P_,fragmentShader:L_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ne(new hn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},pu=class extends Ei{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,f=null,u=null,d=null,x=null,v=typeof XRWebGLBinding<"u",g=new du,p={},S=e.getContextAttributes(),C=null,M=null,w=[],y=[],A=new Ct,_=null,b=null,P=new Pn;P.viewport=new Re;let F=new Pn;F.viewport=new Re;let O=[P,F],Y=new Dl,U=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(j){let st=w[j];return st===void 0&&(st=new Nr,w[j]=st),st.getTargetRaySpace()},this.getControllerGrip=function(j){let st=w[j];return st===void 0&&(st=new Nr,w[j]=st),st.getGripSpace()},this.getHand=function(j){let st=w[j];return st===void 0&&(st=new Nr,w[j]=st),st.getHandSpace()};function Z(j){let st=y.indexOf(j.inputSource);if(st===-1)return;let Mt=w[st];Mt!==void 0&&(Mt.update(j.inputSource,j.frame,l||o),Mt.dispatchEvent({type:j.type,data:j.inputSource}))}function W(){s.removeEventListener("select",Z),s.removeEventListener("selectstart",Z),s.removeEventListener("selectend",Z),s.removeEventListener("squeeze",Z),s.removeEventListener("squeezestart",Z),s.removeEventListener("squeezeend",Z),s.removeEventListener("end",W),s.removeEventListener("inputsourceschange",ct);for(let j=0;j<w.length;j++){let st=y[j];st!==null&&(y[j]=null,w[j].disconnect(st))}U=null,H=null,g.reset();for(let j in p)delete p[j];if(t.setRenderTarget(C),d=null,u=null,f=null,s=null,M=null,ft.stop(),n.isPresenting=!1,t.setPixelRatio(_),t.setSize(A.width,A.height,!1),b!==null){let j=b.camera;j.fov=b.fov,j.zoom=b.zoom,j.updateProjectionMatrix(),b=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(j){r=j,n.isPresenting===!0&&qt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(j){a=j,n.isPresenting===!0&&qt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(j){l=j},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return f===null&&v&&(f=new XRWebGLBinding(s,e)),f},this.getFrame=function(){return x},this.getSession=function(){return s},this.setSession=async function(j){if(s=j,s!==null){if(C=t.getRenderTarget(),s.addEventListener("select",Z),s.addEventListener("selectstart",Z),s.addEventListener("selectend",Z),s.addEventListener("squeeze",Z),s.addEventListener("squeezestart",Z),s.addEventListener("squeezeend",Z),s.addEventListener("end",W),s.addEventListener("inputsourceschange",ct),S.xrCompatible!==!0&&await e.makeXRCompatible(),_=t.getPixelRatio(),t.getSize(A),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let Mt=null,At=null,Tt=null;S.depth&&(Tt=S.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Mt=S.stencil?Ms:Ai,At=S.stencil?Xr:pi);let Ot={colorFormat:e.RGBA8,depthFormat:Tt,scaleFactor:r};f=this.getBinding(),u=f.createProjectionLayer(Ot),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),M=new xn(u.textureWidth,u.textureHeight,{format:jn,type:Nn,depthTexture:new ds(u.textureWidth,u.textureHeight,At,void 0,void 0,void 0,void 0,void 0,void 0,Mt),stencilBuffer:S.stencil,colorSpace:t.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let Mt={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,Mt),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),M=new xn(d.framebufferWidth,d.framebufferHeight,{format:jn,type:Nn,colorSpace:t.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),ft.setContext(s),ft.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function ct(j){for(let st=0;st<j.removed.length;st++){let Mt=j.removed[st],At=y.indexOf(Mt);At>=0&&(y[At]=null,w[At].disconnect(Mt))}for(let st=0;st<j.added.length;st++){let Mt=j.added[st],At=y.indexOf(Mt);if(At===-1){for(let Ot=0;Ot<w.length;Ot++)if(Ot>=y.length){y.push(Mt),At=Ot;break}else if(y[Ot]===null){y[Ot]=Mt,At=Ot;break}if(At===-1)break}let Tt=w[At];Tt&&Tt.connect(Mt)}}let R=new V,K=new V;function it(j,st,Mt){R.setFromMatrixPosition(st.matrixWorld),K.setFromMatrixPosition(Mt.matrixWorld);let At=R.distanceTo(K),Tt=st.projectionMatrix.elements,Ot=Mt.projectionMatrix.elements,le=Tt[14]/(Tt[10]-1),Xt=Tt[14]/(Tt[10]+1),Pt=(Tt[9]+1)/Tt[5],Jt=(Tt[9]-1)/Tt[5],Yt=(Tt[8]-1)/Tt[0],ue=(Ot[8]+1)/Ot[0],Ne=le*Yt,Ke=le*ue,Me=At/(-Yt+ue),me=Me*-Yt;if(st.matrixWorld.decompose(j.position,j.quaternion,j.scale),j.translateX(me),j.translateZ(Me),j.matrixWorld.compose(j.position,j.quaternion,j.scale),j.matrixWorldInverse.copy(j.matrixWorld).invert(),Tt[10]===-1)j.projectionMatrix.copy(st.projectionMatrix),j.projectionMatrixInverse.copy(st.projectionMatrixInverse);else{let Q=le+Me,Oe=Xt+Me,$t=Ne-me,N=Ke+(At-me),m=Pt*Xt/Oe*Q,D=Jt*Xt/Oe*Q;j.projectionMatrix.makePerspective($t,N,m,D,Q,Oe),j.projectionMatrixInverse.copy(j.projectionMatrix).invert()}}function rt(j,st){st===null?j.matrixWorld.copy(j.matrix):j.matrixWorld.multiplyMatrices(st.matrixWorld,j.matrix),j.matrixWorldInverse.copy(j.matrixWorld).invert()}this.updateCamera=function(j){if(s===null)return;let st=j.near,Mt=j.far;g.texture!==null&&(g.depthNear>0&&(st=g.depthNear),g.depthFar>0&&(Mt=g.depthFar)),Y.near=F.near=P.near=st,Y.far=F.far=P.far=Mt,(U!==Y.near||H!==Y.far)&&(s.updateRenderState({depthNear:Y.near,depthFar:Y.far}),U=Y.near,H=Y.far),Y.layers.mask=j.layers.mask|6,P.layers.mask=Y.layers.mask&-5,F.layers.mask=Y.layers.mask&-3;let At=j.parent,Tt=Y.cameras;rt(Y,At);for(let Ot=0;Ot<Tt.length;Ot++)rt(Tt[Ot],At);Tt.length===2?it(Y,P,F):Y.projectionMatrix.copy(P.projectionMatrix),b===null&&j.isPerspectiveCamera&&(b={camera:j,fov:j.fov,zoom:j.zoom}),at(j,Y,At)};function at(j,st,Mt){Mt===null?j.matrix.copy(st.matrixWorld):(j.matrix.copy(Mt.matrixWorld),j.matrix.invert(),j.matrix.multiply(st.matrixWorld)),j.matrix.decompose(j.position,j.quaternion,j.scale),j.updateMatrixWorld(!0),j.projectionMatrix.copy(st.projectionMatrix),j.projectionMatrixInverse.copy(st.projectionMatrixInverse),j.isPerspectiveCamera&&(j.fov=Lr*2*Math.atan(1/j.projectionMatrix.elements[5]),j.zoom=1)}this.getCamera=function(){return Y},this.getFoveation=function(){if(!(u===null&&d===null))return c},this.setFoveation=function(j){c=j,u!==null&&(u.fixedFoveation=j),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=j)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(Y)},this.getCameraTexture=function(j){return p[j]};let vt=null;function _t(j,st){if(h=st.getViewerPose(l||o),x=st,h!==null){let Mt=h.views;d!==null&&(t.setRenderTargetFramebuffer(M,d.framebuffer),t.setRenderTarget(M));let At=!1;Mt.length!==Y.cameras.length&&(Y.cameras.length=0,At=!0);for(let Xt=0;Xt<Mt.length;Xt++){let Pt=Mt[Xt],Jt=null;if(d!==null)Jt=d.getViewport(Pt);else{let ue=f.getViewSubImage(u,Pt);Jt=ue.viewport,Xt===0&&(t.setRenderTargetTextures(M,ue.colorTexture,ue.depthStencilTexture),t.setRenderTarget(M))}let Yt=O[Xt];Yt===void 0&&(Yt=new Pn,Yt.layers.enable(Xt),Yt.viewport=new Re,O[Xt]=Yt),Yt.matrix.fromArray(Pt.transform.matrix),Yt.matrix.decompose(Yt.position,Yt.quaternion,Yt.scale),Yt.projectionMatrix.fromArray(Pt.projectionMatrix),Yt.projectionMatrixInverse.copy(Yt.projectionMatrix).invert(),Yt.viewport.set(Jt.x,Jt.y,Jt.width,Jt.height),Xt===0&&(Y.matrix.copy(Yt.matrix),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale)),At===!0&&Y.cameras.push(Yt)}let Tt=s.enabledFeatures;if(Tt&&Tt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){f=n.getBinding();let Xt=f.getDepthInformation(Mt[0]);Xt&&Xt.isValid&&Xt.texture&&g.init(Xt,s.renderState)}if(Tt&&Tt.includes("camera-access")&&v){t.state.unbindTexture(),f=n.getBinding();for(let Xt=0;Xt<Mt.length;Xt++){let Pt=Mt[Xt].camera;if(Pt){let Jt=p[Pt];Jt||(Jt=new zo,p[Pt]=Jt);let Yt=f.getCameraImage(Pt);Jt.sourceTexture=Yt}}}}for(let Mt=0;Mt<w.length;Mt++){let At=y[Mt],Tt=w[Mt];At!==null&&Tt!==void 0&&Tt.update(At,st,l||o)}vt&&vt(j,st),st.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:st}),x=null}let ft=new Nd;ft.setAnimationLoop(_t),this.setAnimationLoop=function(j){vt=j},this.dispose=function(){}}},D_=new de,Vd=new Kt;Vd.set(-1,0,0,0,1,0,0,0,1);function U_(i,t){function e(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function n(g,p){p.color.getRGB(g.fogColor.value,$h(i)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function s(g,p,S,C,M){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(g,p):p.isMeshLambertMaterial?(r(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(g,p),f(g,p)):p.isMeshPhongMaterial?(r(g,p),h(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(g,p),u(g,p),p.isMeshPhysicalMaterial&&d(g,p,M)):p.isMeshMatcapMaterial?(r(g,p),x(g,p)):p.isMeshDepthMaterial?r(g,p):p.isMeshDistanceMaterial?(r(g,p),v(g,p)):p.isMeshNormalMaterial?r(g,p):p.isLineBasicMaterial?(o(g,p),p.isLineDashedMaterial&&a(g,p)):p.isPointsMaterial?c(g,p,S,C):p.isSpriteMaterial?l(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,e(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===un&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,e(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===un&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,e(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,e(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);let S=t.get(p),C=S.envMap,M=S.envMapRotation;C&&(g.envMap.value=C,g.envMapRotation.value.setFromMatrix4(D_.makeRotationFromEuler(M)).transpose(),C.isCubeTexture&&C.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Vd),g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,g.aoMapTransform))}function o(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform))}function a(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function c(g,p,S,C){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*S,g.scale.value=C*.5,p.map&&(g.map.value=p.map,e(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function l(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function h(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function f(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function u(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function d(g,p,S){g.ior.value=p.ior,p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===un&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.retroreflectivity>0&&(g.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=S.texture,g.transmissionSamplerSize.value.set(S.width,S.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,g.specularIntensityMapTransform))}function x(g,p){p.matcap&&(g.matcap.value=p.matcap)}function v(g,p){let S=t.get(p).light;g.referencePosition.value.setFromMatrixPosition(S.matrixWorld),g.nearDistance.value=S.shadow.camera.near,g.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function N_(i,t,e,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(M,w){let y=w.program;n.uniformBlockBinding(M,y)}function l(M,w){let y=s[M.id];y===void 0&&(g(M),y=h(M),s[M.id]=y,M.addEventListener("dispose",S));let A=w.program;n.updateUBOMapping(M,A);let _=t.render.frame;r[M.id]!==_&&(u(M),r[M.id]=_)}function h(M){let w=f();M.__bindingPointIndex=w;let y=i.createBuffer(),A=M.__size,_=M.usage;return i.bindBuffer(i.UNIFORM_BUFFER,y),i.bufferData(i.UNIFORM_BUFFER,A,_),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,w,y),y}function f(){for(let M=0;M<a;M++)if(o.indexOf(M)===-1)return o.push(M),M;return Zt("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(M){let w=s[M.id],y=M.uniforms,A=M.__cache;i.bindBuffer(i.UNIFORM_BUFFER,w);for(let _=0,b=y.length;_<b;_++){let P=y[_];if(Array.isArray(P))for(let F=0,O=P.length;F<O;F++)d(P[F],_,F,A);else d(P,_,0,A)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(M,w,y,A){if(v(M,w,y,A)===!0){let _=M.__offset,b=M.value;if(Array.isArray(b)){let P=0;for(let F=0;F<b.length;F++){let O=b[F],Y=p(O);x(O,M.__data,P),typeof O!="number"&&typeof O!="boolean"&&!O.isMatrix3&&!ArrayBuffer.isView(O)&&(P+=Y.storage/Float32Array.BYTES_PER_ELEMENT)}}else x(b,M.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,_,M.__data)}}function x(M,w,y){typeof M=="number"||typeof M=="boolean"?w[0]=M:M.isMatrix3?(w[0]=M.elements[0],w[1]=M.elements[1],w[2]=M.elements[2],w[3]=0,w[4]=M.elements[3],w[5]=M.elements[4],w[6]=M.elements[5],w[7]=0,w[8]=M.elements[6],w[9]=M.elements[7],w[10]=M.elements[8],w[11]=0):ArrayBuffer.isView(M)?w.set(new M.constructor(M.buffer,M.byteOffset,w.length)):M.toArray(w,y)}function v(M,w,y,A){let _=M.value,b=w+"_"+y;if(A[b]===void 0)return typeof _=="number"||typeof _=="boolean"?A[b]=_:ArrayBuffer.isView(_)?A[b]=_.slice():A[b]=_.clone(),!0;{let P=A[b];if(typeof _=="number"||typeof _=="boolean"){if(P!==_)return A[b]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(P.equals(_)===!1)return P.copy(_),!0}}return!1}function g(M){let w=M.uniforms,y=0,A=16;for(let b=0,P=w.length;b<P;b++){let F=Array.isArray(w[b])?w[b]:[w[b]];for(let O=0,Y=F.length;O<Y;O++){let U=F[O],H=Array.isArray(U.value)?U.value:[U.value];for(let Z=0,W=H.length;Z<W;Z++){let ct=H[Z],R=p(ct),K=y%A,it=K%R.boundary,rt=K+it;y+=it,rt!==0&&A-rt<R.storage&&(y+=A-rt),U.__data=new Float32Array(R.storage/Float32Array.BYTES_PER_ELEMENT),U.__offset=y,y+=R.storage}}}let _=y%A;return _>0&&(y+=A-_),M.__size=y,M.__cache={},this}function p(M){let w={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(w.boundary=4,w.storage=4):M.isVector2?(w.boundary=8,w.storage=8):M.isVector3||M.isColor?(w.boundary=16,w.storage=12):M.isVector4?(w.boundary=16,w.storage=16):M.isMatrix3?(w.boundary=48,w.storage=48):M.isMatrix4?(w.boundary=64,w.storage=64):M.isTexture?qt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(w.boundary=16,w.storage=M.byteLength):qt("WebGLRenderer: Unsupported uniform value type.",M),w}function S(M){let w=M.target;w.removeEventListener("dispose",S);let y=o.indexOf(w.__bindingPointIndex);o.splice(y,1),i.deleteBuffer(s[w.id]),delete s[w.id],delete r[w.id]}function C(){for(let M in s)i.deleteBuffer(s[M]);o=[],s={},r={}}return{bind:c,update:l,dispose:C}}var F_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Ui=null;function B_(){return Ui===null&&(Ui=new Bo(F_,16,16,Ss,mi),Ui.name="DFG_LUT",Ui.minFilter=je,Ui.magFilter=je,Ui.wrapS=wi,Ui.wrapT=wi,Ui.generateMipmaps=!1,Ui.needsUpdate=!0),Ui}var Ac=class{constructor(t={}){let{canvas:e=rd(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:u=!1,outputBufferType:d=Nn}=t;this.isWebGLRenderer=!0;let x;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");x=n.getContextAttributes().alpha}else x=o;let v=d,g=new Set([Hl,Gl,Vl]),p=new Set([Nn,pi,Wr,Xr,Ol,zl]),S=new Uint32Array(4),C=new Int32Array(4),M=new V,w=null,y=null,A=[],_=[],b=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=di,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let P=this,F=!1,O=null,Y=null,U=null,H=null;this._outputColorSpace=Cn;let Z=0,W=0,ct=null,R=-1,K=null,it=new Re,rt=new Re,at=null,vt=new Ut(0),_t=0,ft=e.width,j=e.height,st=1,Mt=null,At=null,Tt=new Re(0,0,ft,j),Ot=new Re(0,0,ft,j),le=!1,Xt=new Or,Pt=!1,Jt=!1,Yt=new de,ue=new V,Ne=new Re,Ke={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Me=!1;function me(){return ct===null?st:1}let Q=n;function Oe(E,et){return e.getContext(E,et)}let $t,N,m,D,k,J,G,nt,q,X,lt,xt,yt,bt,wt,Et,Nt,B,gt,I,z,ot,tt;try{let E={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"186"}`),e.addEventListener("webglcontextlost",Dt,!1),e.addEventListener("webglcontextrestored",Ht,!1),e.addEventListener("webglcontextcreationerror",se,!1),Q===null){let et="webgl2";if(Q=Oe(et,E),Q===null)throw Oe(et)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}pt()}catch(E){throw e.removeEventListener("webglcontextlost",Dt,!1),e.removeEventListener("webglcontextrestored",Ht,!1),e.removeEventListener("webglcontextcreationerror",se,!1),Zt("WebGLRenderer: "+E.message),E}function pt(){$t=new W1(Q),$t.init(),z=new I_(Q,$t),N=new U1(Q,$t,t,z),m=new C_(Q,$t),N.reversedDepthBuffer&&u&&m.buffers.depth.setReversed(!0),Y=Q.createFramebuffer(),U=Q.createFramebuffer(),H=Q.createFramebuffer(),D=new Y1(Q),k=new p_,J=new R_(Q,$t,m,k,N,z,D),G=new H1(P),nt=new Jm(Q),ot=new L1(Q,nt),q=new X1(Q,nt,D,ot),X=new J1(Q,q,nt,ot,D),B=new Z1(Q,N,J),wt=new N1(k),lt=new d_(P,G,$t,N,ot,wt),xt=new U_(P,k),yt=new g_,bt=new S_($t),Nt=new P1(P,G,m,X,x,c),Et=new E_(P,X,N),tt=new N_(Q,D,N,m),gt=new D1(Q,$t,D),I=new q1(Q,$t,D),D.programs=lt.programs,P.capabilities=N,P.extensions=$t,P.properties=k,P.renderLists=yt,P.shadowMap=Et,P.state=m,P.info=D}v!==Nn&&(b=new K1(v,e.width,e.height,a,s,r));let St=new pu(P,Q);this.xr=St,this.getContext=function(){return Q},this.getContextAttributes=function(){return Q.getContextAttributes()},this.forceContextLoss=function(){let E=$t.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=$t.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return st},this.setPixelRatio=function(E){E!==void 0&&(st=E,this.setSize(ft,j,!1))},this.getSize=function(E){return E.set(ft,j)},this.setSize=function(E,et,dt=!0){if(St.isPresenting){qt("WebGLRenderer: Can't change size while VR device is presenting.");return}ft=E,j=et,e.width=Math.floor(E*st),e.height=Math.floor(et*st),dt===!0&&(e.style.width=E+"px",e.style.height=et+"px"),b!==null&&b.setSize(e.width,e.height),this.setViewport(0,0,E,et)},this.getDrawingBufferSize=function(E){return E.set(ft*st,j*st).floor()},this.setDrawingBufferSize=function(E,et,dt){ft=E,j=et,st=dt,e.width=Math.floor(E*dt),e.height=Math.floor(et*dt),this.setViewport(0,0,E,et)},this.setEffects=function(E){if(v===Nn){Zt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let et=0;et<E.length;et++)if(E[et].isOutputPass===!0){qt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}b.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(it)},this.getViewport=function(E){return E.copy(Tt)},this.setViewport=function(E,et,dt,ht){E.isVector4?Tt.set(E.x,E.y,E.z,E.w):Tt.set(E,et,dt,ht),m.viewport(it.copy(Tt).multiplyScalar(st).round())},this.getScissor=function(E){return E.copy(Ot)},this.setScissor=function(E,et,dt,ht){E.isVector4?Ot.set(E.x,E.y,E.z,E.w):Ot.set(E,et,dt,ht),m.scissor(rt.copy(Ot).multiplyScalar(st).round())},this.getScissorTest=function(){return le},this.setScissorTest=function(E){m.setScissorTest(le=E)},this.setOpaqueSort=function(E){Mt=E},this.setTransparentSort=function(E){At=E},this.getClearColor=function(E){return E.copy(Nt.getClearColor())},this.setClearColor=function(){Nt.setClearColor(...arguments)},this.getClearAlpha=function(){return Nt.getClearAlpha()},this.setClearAlpha=function(){Nt.setClearAlpha(...arguments)},this.clear=function(E=!0,et=!0,dt=!0){let ht=0;if(E){let ut=!1;if(ct!==null){let Lt=ct.texture.format;ut=g.has(Lt)}if(ut){let Lt=ct.texture.type,Bt=p.has(Lt),It=Nt.getClearColor(),zt=Nt.getClearAlpha(),Vt=It.r,te=It.g,oe=It.b;Bt?(S[0]=Vt,S[1]=te,S[2]=oe,S[3]=zt,Q.clearBufferuiv(Q.COLOR,0,S)):(C[0]=Vt,C[1]=te,C[2]=oe,C[3]=zt,Q.clearBufferiv(Q.COLOR,0,C))}else ht|=Q.COLOR_BUFFER_BIT}et&&(ht|=Q.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),dt&&(ht|=Q.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),ht!==0&&Q.clear(ht)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(E){E.setRenderer(this),O=E},this.dispose=function(){e.removeEventListener("webglcontextlost",Dt,!1),e.removeEventListener("webglcontextrestored",Ht,!1),e.removeEventListener("webglcontextcreationerror",se,!1),Nt.dispose(),yt.dispose(),bt.dispose(),k.dispose(),G.dispose(),X.dispose(),ot.dispose(),tt.dispose(),lt.dispose(),St.dispose(),St.removeEventListener("sessionstart",qn),St.removeEventListener("sessionend",On),Tn.stop()};function Dt(E){E.preventDefault(),Lo("WebGLRenderer: Context Lost."),F=!0}function Ht(){Lo("WebGLRenderer: Context Restored."),F=!1;let E=D.autoReset,et=Et.enabled,dt=Et.autoUpdate,ht=Et.needsUpdate,ut=Et.type;pt(),D.autoReset=E,Et.enabled=et,Et.autoUpdate=dt,Et.needsUpdate=ht,Et.type=ut}function se(E){Zt("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function Te(E){let et=E.target;et.removeEventListener("dispose",Te),Xn(et)}function Xn(E){In(E),k.remove(E)}function In(E){let et=k.get(E).programs;et!==void 0&&(et.forEach(function(dt){lt.releaseProgram(dt)}),E.isShaderMaterial&&lt.releaseShaderCache(E))}this.renderBufferDirect=function(E,et,dt,ht,ut,Lt){et===null&&(et=Ke);let Bt=ut.isMesh&&ut.matrixWorld.determinantAffine()<0,It=Bp(E,et,dt,ht,ut);m.setMaterial(ht,Bt);let zt=dt.index,Vt=1;if(ht.wireframe===!0){if(zt=q.getWireframeAttribute(dt),zt===void 0)return;Vt=2}let te=dt.drawRange,oe=dt.attributes.position,kt=te.start*Vt,_e=(te.start+te.count)*Vt;Lt!==null&&(kt=Math.max(kt,Lt.start*Vt),_e=Math.min(_e,(Lt.start+Lt.count)*Vt)),zt!==null?(kt=Math.max(kt,0),_e=Math.min(_e,zt.count)):oe!=null&&(kt=Math.max(kt,0),_e=Math.min(_e,oe.count));let We=_e-kt;if(We<0||We===1/0)return;ot.setup(ut,ht,It,dt,zt);let Le,we=gt;if(zt!==null&&(Le=nt.get(zt),we=I,we.setIndex(Le)),ut.isMesh)ht.wireframe===!0?(m.setLineWidth(ht.wireframeLinewidth*me()),we.setMode(Q.LINES)):we.setMode(Q.TRIANGLES);else if(ut.isLine){let dn=ht.linewidth;dn===void 0&&(dn=1),m.setLineWidth(dn*me()),ut.isLineSegments?we.setMode(Q.LINES):ut.isLineLoop?we.setMode(Q.LINE_LOOP):we.setMode(Q.LINE_STRIP)}else ut.isPoints?we.setMode(Q.POINTS):ut.isSprite&&we.setMode(Q.TRIANGLES);if(ut.isBatchedMesh)if($t.get("WEBGL_multi_draw"))we.renderMultiDraw(ut._multiDrawStarts,ut._multiDrawCounts,ut._multiDrawCount);else{let dn=ut._multiDrawStarts,Ft=ut._multiDrawCounts,An=ut._multiDrawCount,pe=zt?nt.get(zt).bytesPerElement:1,Yn=k.get(ht).currentProgram.getUniforms();for(let bi=0;bi<An;bi++)Yn.setValue(Q,"_gl_DrawID",bi),we.render(dn[bi]/pe,Ft[bi])}else if(ut.isInstancedMesh)we.renderInstances(kt,We,ut.count);else if(dt.isInstancedBufferGeometry){let dn=dt._maxInstanceCount!==void 0?dt._maxInstanceCount:1/0,Ft=Math.min(dt.instanceCount,dn);we.renderInstances(kt,We,Ft)}else we.render(kt,We)};function sn(E,et,dt,ht){O!==null&&E.isNodeMaterial&&O.setObject(ht,E),Pt===!0&&wt.setState(E,dt,!1),E.transparent===!0&&E.side===Fe&&E.forceSinglePass===!1?(E.side=un,E.needsUpdate=!0,rr(E,et,ht),E.side=Li,E.needsUpdate=!0,rr(E,et,ht),E.side=Fe):rr(E,et,ht)}this.compile=function(E,et,dt=null){dt===null&&(dt=E),O!==null&&O.renderStart(E,et,dt),y=bt.get(dt),y.init(et),_.push(y),dt.traverseVisible(function(ut){ut.isLight&&ut.layers.test(et.layers)&&(y.pushLight(ut),ut.castShadow&&y.pushShadow(ut))}),E!==dt&&E.traverseVisible(function(ut){ut.isLight&&ut.layers.test(et.layers)&&(y.pushLight(ut),ut.castShadow&&y.pushShadow(ut))}),y.setupLights(),O!==null&&O.updateLights(y.state.lightsArray),Jt=this.localClippingEnabled,Pt=wt.init(this.clippingPlanes,Jt),Pt===!0&&wt.setGlobalState(this.clippingPlanes,et),O!==null&&Et.render(y.state.shadowsArray,dt,et);let ht=new Set;return E.traverse(function(ut){if(!(ut.isMesh||ut.isPoints||ut.isLine||ut.isSprite))return;let Lt=ut.material;if(Lt)if(Array.isArray(Lt))for(let Bt=0;Bt<Lt.length;Bt++){let It=Lt[Bt];sn(It,dt,et,ut),ht.add(It)}else sn(Lt,dt,et,ut),ht.add(Lt)}),y=_.pop(),O!==null&&O.renderEnd(),ht},this.compileAsync=function(E,et,dt=null){let ht=this.compile(E,et,dt);return new Promise(ut=>{function Lt(){if(ht.forEach(function(Bt){let zt=k.get(Bt).currentProgram;(zt===void 0||zt.isReady())&&ht.delete(Bt)}),ht.size===0){ut(E);return}setTimeout(Lt,10)}$t.get("KHR_parallel_shader_compile")!==null?Lt():setTimeout(Lt,10)})};let ze=null;function fe(E){ze&&ze(E)}function qn(){Tn.stop()}function On(){Tn.start()}let Tn=new Nd;Tn.setAnimationLoop(fe),typeof self<"u"&&Tn.setContext(self),this.setAnimationLoop=function(E){ze=E,St.setAnimationLoop(E),E===null?Tn.stop():Tn.start()},St.addEventListener("sessionstart",qn),St.addEventListener("sessionend",On),this.render=function(E,et){if(et!==void 0&&et.isCamera!==!0){Zt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(F===!0)return;O!==null&&O.renderStart(E,et);let dt=St.enabled===!0&&St.isPresenting===!0,ht=b!==null&&(ct===null||dt)&&b.begin(P,ct);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),et.parent===null&&et.matrixWorldAutoUpdate===!0&&et.updateMatrixWorld(),St.enabled===!0&&St.isPresenting===!0&&(b===null||b.isCompositing()===!1)&&(St.cameraAutoUpdate===!0&&St.updateCamera(et),et=St.getCamera()),E.isScene===!0&&E.onBeforeRender(P,E,et,ct),y=bt.get(E,_.length),y.init(et),y.state.textureUnits=J.getTextureUnits(),_.push(y),Yt.multiplyMatrices(et.projectionMatrix,et.matrixWorldInverse),Xt.setFromProjectionMatrix(Yt,hi,et.reversedDepth),Jt=this.localClippingEnabled,Pt=wt.init(this.clippingPlanes,Jt),w=yt.get(E,A.length),w.init(),A.push(w),St.enabled===!0&&St.isPresenting===!0){let Bt=P.xr.getDepthSensingMesh();Bt!==null&&sr(Bt,et,-1/0,P.sortObjects)}sr(E,et,0,P.sortObjects),w.finish(),O!==null&&O.updateLights(y.state.lightsArray),P.sortObjects===!0&&w.sort(Mt,At),Me=St.enabled===!1||St.isPresenting===!1||St.hasDepthSensing()===!1,Me&&Nt.addToRenderList(w,E),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),Pt===!0&&wt.beginShadows();let ut=y.state.shadowsArray;if(Et.render(ut,E,et),Pt===!0&&wt.endShadows(),(ht&&b.hasRenderPass())===!1){let Bt=w.opaque,It=w.transmissive;if(y.setupLights(),et.isArrayCamera){let zt=et.cameras;if(It.length>0)for(let Vt=0,te=zt.length;Vt<te;Vt++){let oe=zt[Vt];ln(Bt,It,E,oe)}Me&&Nt.render(E);for(let Vt=0,te=zt.length;Vt<te;Vt++){let oe=zt[Vt];xe(w,E,oe,oe.viewport)}}else It.length>0&&ln(Bt,It,E,et),Me&&Nt.render(E),xe(w,E,et)}ct!==null&&W===0&&(J.updateMultisampleRenderTarget(ct),J.updateRenderTargetMipmap(ct)),ht&&b.end(P),E.isScene===!0&&E.onAfterRender(P,E,et),ot.resetDefaultState(),R=-1,K=null,_.pop(),_.length>0?(y=_[_.length-1],J.setTextureUnits(y.state.textureUnits),Pt===!0&&wt.setGlobalState(P.clippingPlanes,y.state.camera)):y=null,A.pop(),A.length>0?w=A[A.length-1]:w=null,O!==null&&O.renderEnd()};function sr(E,et,dt,ht){if(E.visible===!1)return;if(E.layers.test(et.layers)){if(E.isGroup)dt=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(et);else if(E.isLightProbeGrid)y.pushLightProbeGrid(E);else if(E.isLight)y.pushLight(E),E.castShadow&&y.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||E.intersectsFrustum(Xt)){ht&&Ne.setFromMatrixPosition(E.matrixWorld).applyMatrix4(Yt);let Bt=X.update(E),It=E.material;It.visible&&w.push(E,Bt,It,dt,Ne.z,null,et)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||E.intersectsFrustum(Xt))){let Bt=X.update(E),It=E.material;if(ht&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Ne.copy(E.boundingSphere.center)):(Bt.boundingSphere===null&&Bt.computeBoundingSphere(),Ne.copy(Bt.boundingSphere.center)),Ne.applyMatrix4(E.matrixWorld).applyMatrix4(Yt)),Array.isArray(It)){let zt=Bt.groups;for(let Vt=0,te=zt.length;Vt<te;Vt++){let oe=zt[Vt],kt=It[oe.materialIndex];kt&&kt.visible&&w.push(E,Bt,kt,dt,Ne.z,oe,et)}}else It.visible&&w.push(E,Bt,It,dt,Ne.z,null,et)}}let Lt=E.children;for(let Bt=0,It=Lt.length;Bt<It;Bt++)sr(Lt[Bt],et,dt,ht)}function xe(E,et,dt,ht){let{opaque:ut,transmissive:Lt,transparent:Bt}=E;y.setupLightsView(dt),Pt===!0&&wt.setGlobalState(P.clippingPlanes,dt),ht&&m.viewport(it.copy(ht)),ut.length>0&&wn(ut,et,dt),Lt.length>0&&wn(Lt,et,dt),Bt.length>0&&wn(Bt,et,dt),m.buffers.depth.setTest(!0),m.buffers.depth.setMask(!0),m.buffers.color.setMask(!0),m.setPolygonOffset(!1)}function ln(E,et,dt,ht){if((dt.isScene===!0?dt.overrideMaterial:null)!==null)return;if(y.state.transmissionRenderTarget[ht.id]===void 0){let kt=$t.has("EXT_color_buffer_half_float")||$t.has("EXT_color_buffer_float");y.state.transmissionRenderTarget[ht.id]=new xn(1,1,{generateMipmaps:!0,type:kt?mi:Nn,minFilter:ys,samples:Math.max(4,N.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ce.workingColorSpace})}let Lt=y.state.transmissionRenderTarget[ht.id],Bt=ht.viewport||it;Lt.setSize(Bt.z*P.transmissionResolutionScale,Bt.w*P.transmissionResolutionScale);let It=P.getRenderTarget(),zt=P.getActiveCubeFace(),Vt=P.getActiveMipmapLevel();P.setRenderTarget(Lt),P.getClearColor(vt),_t=P.getClearAlpha(),_t<1&&P.setClearColor(16777215,.5),P.clear(),Me&&Nt.render(dt);let te=P.toneMapping;P.toneMapping=di;let oe=ht.viewport;if(ht.viewport!==void 0&&(ht.viewport=void 0),y.setupLightsView(ht),Pt===!0&&wt.setGlobalState(P.clippingPlanes,ht),wn(E,dt,ht),J.updateMultisampleRenderTarget(Lt),J.updateRenderTargetMipmap(Lt),$t.has("WEBGL_multisampled_render_to_texture")===!1){let kt=!1;for(let _e=0,We=et.length;_e<We;_e++){let Le=et[_e],{object:we,geometry:dn,material:Ft,group:An}=Le;if(Ft.side===Fe&&we.layers.test(ht.layers)){let pe=Ft.side;Ft.side=un,Ft.needsUpdate=!0,ns(we,dt,ht,dn,Ft,An),Ft.side=pe,Ft.needsUpdate=!0,kt=!0}}kt===!0&&(J.updateMultisampleRenderTarget(Lt),J.updateRenderTargetMipmap(Lt))}P.setRenderTarget(It,zt,Vt),P.setClearColor(vt,_t),oe!==void 0&&(ht.viewport=oe),P.toneMapping=te}function wn(E,et,dt){let ht=et.isScene===!0?et.overrideMaterial:null;for(let ut=0,Lt=E.length;ut<Lt;ut++){let Bt=E[ut],{object:It,geometry:zt,group:Vt}=Bt,te=Bt.material;te.allowOverride===!0&&ht!==null&&(te=ht),It.layers.test(dt.layers)&&ns(It,et,dt,zt,te,Vt)}}function ns(E,et,dt,ht,ut,Lt){O!==null&&ut.isNodeMaterial&&O.setObject(E,ut),E.onBeforeRender(P,et,dt,ht,ut,Lt),E.modelViewMatrix.multiplyMatrices(dt.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),ut.onBeforeRender(P,et,dt,ht,E,Lt),ut.transparent===!0&&ut.side===Fe&&ut.forceSinglePass===!1?(ut.side=un,ut.needsUpdate=!0,P.renderBufferDirect(dt,et,ht,ut,E,Lt),ut.side=Li,ut.needsUpdate=!0,P.renderBufferDirect(dt,et,ht,ut,E,Lt),ut.side=Fe):P.renderBufferDirect(dt,et,ht,ut,E,Lt),E.onAfterRender(P,et,dt,ht,ut,Lt)}function rr(E,et,dt){et.isScene!==!0&&(et=Ke);let ht=k.get(E),ut=y.state.lights,Lt=y.state.shadowsArray,Bt=ut.state.version,It=lt.getParameters(E,ut.state,Lt,et,dt,y.state.lightProbeGridArray),zt=lt.getProgramCacheKey(It),Vt=ht.programs;ht.environment=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?et.environment:null,ht.fog=et.fog;let te=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap;ht.envMap=G.get(E.envMap||ht.environment,te),ht.envMapRotation=ht.environment!==null&&E.envMap===null?et.environmentRotation:E.envMapRotation,Vt===void 0&&(E.addEventListener("dispose",Te),Vt=new Map,ht.programs=Vt);let oe=Vt.get(zt);if(oe!==void 0){if(ht.currentProgram===oe&&ht.lightsStateVersion===Bt)return mo(E,It),oe}else It.uniforms=lt.getUniforms(E),O!==null&&E.isNodeMaterial&&O.build(E,dt,It),E.onBeforeCompile(It,P),oe=lt.acquireProgram(It,zt),Vt.set(zt,oe),ht.uniforms=It.uniforms;let kt=ht.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(kt.clippingPlanes=wt.uniform),mo(E,It),ht.needsLights=zp(E),ht.lightsStateVersion=Bt,ht.needsLights&&(kt.ambientLightColor.value=ut.state.ambient,kt.lightProbe.value=ut.state.probe,kt.sunLights.value=ut.state.sun,kt.sunLightShadows.value=ut.state.sunShadow,kt.directionalLights.value=ut.state.directional,kt.directionalLightShadows.value=ut.state.directionalShadow,kt.spotLights.value=ut.state.spot,kt.spotLightShadows.value=ut.state.spotShadow,kt.rectAreaLights.value=ut.state.rectArea,kt.ltc_1.value=ut.state.rectAreaLTC1,kt.ltc_2.value=ut.state.rectAreaLTC2,kt.pointLights.value=ut.state.point,kt.pointLightShadows.value=ut.state.pointShadow,kt.hemisphereLights.value=ut.state.hemi,kt.sunShadowMatrix.value=ut.state.sunShadowMatrix,kt.sunShadowCascade.value=ut.state.sunShadowCascade,kt.directionalShadowMatrix.value=ut.state.directionalShadowMatrix,kt.spotLightMatrix.value=ut.state.spotLightMatrix,kt.spotLightMap.value=ut.state.spotLightMap,kt.pointShadowMatrix.value=ut.state.pointShadowMatrix),ht.lightProbeGrid=y.state.lightProbeGridArray.length>0,ht.currentProgram=oe,ht.uniformsList=null,oe}function po(E){if(E.uniformsList===null){let et=E.currentProgram.getUniforms();E.uniformsList=$r.seqWithValue(et.seq,E.uniforms)}return E.uniformsList}function mo(E,et){let dt=k.get(E);dt.outputColorSpace=et.outputColorSpace,dt.batching=et.batching,dt.batchingColor=et.batchingColor,dt.instancing=et.instancing,dt.instancingColor=et.instancingColor,dt.instancingMorph=et.instancingMorph,dt.skinning=et.skinning,dt.morphTargets=et.morphTargets,dt.morphNormals=et.morphNormals,dt.morphColors=et.morphColors,dt.morphTargetsCount=et.morphTargetsCount,dt.numClippingPlanes=et.numClippingPlanes,dt.numIntersection=et.numClipIntersection,dt.vertexAlphas=et.vertexAlphas,dt.vertexTangents=et.vertexTangents,dt.toneMapping=et.toneMapping}function Fp(E,et){if(E.length===0)return null;if(E.length===1)return E[0].texture!==null?E[0]:null;M.setFromMatrixPosition(et.matrixWorld);for(let dt=0,ht=E.length;dt<ht;dt++){let ut=E[dt];if(ut.texture!==null&&ut.boundingBox.containsPoint(M))return ut}return null}function Bp(E,et,dt,ht,ut){et.isScene!==!0&&(et=Ke),J.resetTextureUnits();let Lt=et.fog,Bt=ht.isMeshStandardMaterial||ht.isMeshLambertMaterial||ht.isMeshPhongMaterial?et.environment:null,It=ct===null?P.outputColorSpace:ct.isXRRenderTarget===!0?ct.texture.colorSpace:ce.workingColorSpace,zt=ht.isMeshStandardMaterial||ht.isMeshLambertMaterial&&!ht.envMap||ht.isMeshPhongMaterial&&!ht.envMap,Vt=G.get(ht.envMap||Bt,zt),te=ht.vertexColors===!0&&!!dt.attributes.color&&dt.attributes.color.itemSize===4,oe=!!dt.attributes.tangent&&(!!ht.normalMap||ht.anisotropy>0),kt=!!dt.morphAttributes.position,_e=!!dt.morphAttributes.normal,We=!!dt.morphAttributes.color,Le=di;ht.toneMapped&&(ct===null||ct.isXRRenderTarget===!0)&&(Le=P.toneMapping);let we=dt.morphAttributes.position||dt.morphAttributes.normal||dt.morphAttributes.color,dn=we!==void 0?we.length:0,Ft=k.get(ht),An=y.state.lights;if(Pt===!0&&(Jt===!0||E!==K)){let Ce=E===K&&ht.id===R;wt.setState(ht,E,Ce)}let pe=!1;ht.version===Ft.__version?(Ft.needsLights&&Ft.lightsStateVersion!==An.state.version||Ft.outputColorSpace!==It||ut.isBatchedMesh&&Ft.batching===!1||!ut.isBatchedMesh&&Ft.batching===!0||ut.isBatchedMesh&&Ft.batchingColor===!0&&ut._colorsTexture===null||ut.isBatchedMesh&&Ft.batchingColor===!1&&ut._colorsTexture!==null||ut.isInstancedMesh&&Ft.instancing===!1||!ut.isInstancedMesh&&Ft.instancing===!0||ut.isSkinnedMesh&&Ft.skinning===!1||!ut.isSkinnedMesh&&Ft.skinning===!0||ut.isInstancedMesh&&Ft.instancingColor===!0&&ut.instanceColor===null||ut.isInstancedMesh&&Ft.instancingColor===!1&&ut.instanceColor!==null||ut.isInstancedMesh&&Ft.instancingMorph===!0&&ut.morphTexture===null||ut.isInstancedMesh&&Ft.instancingMorph===!1&&ut.morphTexture!==null||Ft.envMap!==Vt||ht.fog===!0&&Ft.fog!==Lt||Ft.numClippingPlanes!==void 0&&(Ft.numClippingPlanes!==wt.numPlanes||Ft.numIntersection!==wt.numIntersection)||Ft.vertexAlphas!==te||Ft.vertexTangents!==oe||Ft.morphTargets!==kt||Ft.morphNormals!==_e||Ft.morphColors!==We||Ft.toneMapping!==Le||Ft.morphTargetsCount!==dn||!!Ft.lightProbeGrid!=y.state.lightProbeGridArray.length>0)&&(pe=!0):(pe=!0,Ft.__version=ht.version);let Yn=Ft.currentProgram;pe===!0&&(Yn=rr(ht,et,ut),O&&ht.isNodeMaterial&&O.onUpdateProgram(ht,Yn,Ft));let bi=!1,is=!1,or=!1,Se=Yn.getUniforms(),ke=Ft.uniforms;if(m.useProgram(Yn.program)&&(bi=!0,is=!0,or=!0),ht.id!==R&&(R=ht.id,is=!0),Ft.needsLights){let Ce=Fp(y.state.lightProbeGridArray,ut);Ft.lightProbeGrid!==Ce&&(Ft.lightProbeGrid=Ce,is=!0)}if(bi||K!==E){m.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),Se.setValue(Q,"projectionMatrix",E.projectionMatrix),Se.setValue(Q,"viewMatrix",E.matrixWorldInverse);let rs=Se.map.cameraPosition;rs!==void 0&&rs.setValue(Q,ue.setFromMatrixPosition(E.matrixWorld)),N.logarithmicDepthBuffer&&Se.setValue(Q,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(ht.isMeshPhongMaterial||ht.isMeshToonMaterial||ht.isMeshLambertMaterial||ht.isMeshBasicMaterial||ht.isMeshStandardMaterial||ht.isShaderMaterial)&&Se.setValue(Q,"isOrthographic",E.isOrthographicCamera===!0),K!==E&&(K=E,is=!0,or=!0)}if(Ft.needsLights&&(An.state.sunShadowMap.length>0&&Se.setValue(Q,"sunShadowMap",An.state.sunShadowMap,J),An.state.directionalShadowMap.length>0&&Se.setValue(Q,"directionalShadowMap",An.state.directionalShadowMap,J),An.state.spotShadowMap.length>0&&Se.setValue(Q,"spotShadowMap",An.state.spotShadowMap,J),An.state.pointShadowMap.length>0&&Se.setValue(Q,"pointShadowMap",An.state.pointShadowMap,J)),ut.isSkinnedMesh){Se.setOptional(Q,ut,"bindMatrix"),Se.setOptional(Q,ut,"bindMatrixInverse");let Ce=ut.skeleton;Ce&&(Ce.boneTexture===null&&Ce.computeBoneTexture(),Se.setValue(Q,"boneTexture",Ce.boneTexture,J))}ut.isBatchedMesh&&(Se.setOptional(Q,ut,"batchingTexture"),Se.setValue(Q,"batchingTexture",ut._matricesTexture,J),Se.setOptional(Q,ut,"batchingIdTexture"),Se.setValue(Q,"batchingIdTexture",ut._indirectTexture,J),Se.setOptional(Q,ut,"batchingColorTexture"),ut._colorsTexture!==null&&Se.setValue(Q,"batchingColorTexture",ut._colorsTexture,J));let ss=dt.morphAttributes;if((ss.position!==void 0||ss.normal!==void 0||ss.color!==void 0)&&B.update(ut,dt,Yn),(is||Ft.receiveShadow!==ut.receiveShadow)&&(Ft.receiveShadow=ut.receiveShadow,Se.setValue(Q,"receiveShadow",ut.receiveShadow)),(ht.isMeshStandardMaterial||ht.isMeshLambertMaterial||ht.isMeshPhongMaterial)&&ht.envMap===null&&et.environment!==null&&(ke.envMapIntensity.value=et.environmentIntensity),ke.dfgLUT!==void 0&&(ke.dfgLUT.value=B_()),is){if(Se.setValue(Q,"toneMappingExposure",P.toneMappingExposure),Ft.needsLights&&Op(ke,or),Lt&&ht.fog===!0&&xt.refreshFogUniforms(ke,Lt),xt.refreshMaterialUniforms(ke,ht,st,j,y.state.transmissionRenderTarget[E.id]),Ft.needsLights&&Ft.lightProbeGrid){let Ce=Ft.lightProbeGrid;ke.probesSH.value=Ce.texture,ke.probesMin.value.copy(Ce.boundingBox.min),ke.probesMax.value.copy(Ce.boundingBox.max),ke.probesResolution.value.copy(Ce.resolution)}$r.upload(Q,po(Ft),ke,J)}if(ht.isShaderMaterial&&ht.uniformsNeedUpdate===!0&&($r.upload(Q,po(Ft),ke,J),ht.uniformsNeedUpdate=!1),ht.isSpriteMaterial&&Se.setValue(Q,"center",ut.center),Se.setValue(Q,"modelViewMatrix",ut.modelViewMatrix),Se.setValue(Q,"normalMatrix",ut.normalMatrix),Se.setValue(Q,"modelMatrix",ut.matrixWorld),ht.uniformsGroups!==void 0){let Ce=ht.uniformsGroups;for(let rs=0,ar=Ce.length;rs<ar;rs++){let Wu=Ce[rs];tt.update(Wu,Yn),tt.bind(Wu,Yn)}}return Yn}function Op(E,et){E.ambientLightColor.needsUpdate=et,E.lightProbe.needsUpdate=et,E.sunLights.needsUpdate=et,E.sunLightShadows.needsUpdate=et,E.directionalLights.needsUpdate=et,E.directionalLightShadows.needsUpdate=et,E.pointLights.needsUpdate=et,E.pointLightShadows.needsUpdate=et,E.spotLights.needsUpdate=et,E.spotLightShadows.needsUpdate=et,E.rectAreaLights.needsUpdate=et,E.hemisphereLights.needsUpdate=et}function zp(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return Z},this.getActiveMipmapLevel=function(){return W},this.getRenderTarget=function(){return ct},this.setRenderTargetTextures=function(E,et,dt){let ht=k.get(E);ht.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,ht.__autoAllocateDepthBuffer===!1&&(ht.__useRenderToTexture=!1),k.get(E.texture).__webglTexture=et,k.get(E.depthTexture).__webglTexture=ht.__autoAllocateDepthBuffer?void 0:dt,ht.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,et){let dt=k.get(E);dt.__webglFramebuffer=et,dt.__useDefaultFramebuffer=et===void 0},this.setRenderTarget=function(E,et=0,dt=0){ct=E,Z=et,W=dt;let ht=null,ut=!1,Lt=!1;if(E){let It=k.get(E);if(It.__useDefaultFramebuffer!==void 0){m.bindFramebuffer(Q.FRAMEBUFFER,It.__webglFramebuffer),it.copy(E.viewport),rt.copy(E.scissor),at=E.scissorTest,m.viewport(it),m.scissor(rt),m.setScissorTest(at),R=-1;return}else if(It.__webglFramebuffer===void 0)J.setupRenderTarget(E);else if(It.__hasExternalTextures)J.rebindTextures(E,k.get(E.texture).__webglTexture,k.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let te=E.depthTexture;if(It.__boundDepthTexture!==te){if(te!==null&&k.has(te)&&(E.width!==te.image.width||E.height!==te.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");J.setupDepthRenderbuffer(E)}}let zt=E.texture;(zt.isData3DTexture||zt.isDataArrayTexture||zt.isCompressedArrayTexture)&&(Lt=!0);let Vt=k.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(Vt[et])?ht=Vt[et][dt]:ht=Vt[et],ut=!0):E.samples>0&&J.useMultisampledRTT(E)===!1?ht=k.get(E).__webglMultisampledFramebuffer:Array.isArray(Vt)?ht=Vt[dt]:ht=Vt,it.copy(E.viewport),rt.copy(E.scissor),at=E.scissorTest}else it.copy(Tt).multiplyScalar(st).floor(),rt.copy(Ot).multiplyScalar(st).floor(),at=le;if(dt!==0&&(ht=Y),m.bindFramebuffer(Q.FRAMEBUFFER,ht)&&m.drawBuffers(E,ht),m.viewport(it),m.scissor(rt),m.setScissorTest(at),ut){let It=k.get(E.texture);Q.framebufferTexture2D(Q.FRAMEBUFFER,Q.COLOR_ATTACHMENT0,Q.TEXTURE_CUBE_MAP_POSITIVE_X+et,It.__webglTexture,dt)}else if(Lt){let It=et;for(let zt=0;zt<E.textures.length;zt++){let Vt=k.get(E.textures[zt]);Q.framebufferTextureLayer(Q.FRAMEBUFFER,Q.COLOR_ATTACHMENT0+zt,Vt.__webglTexture,dt,It)}}else if(E!==null&&dt!==0){let It=k.get(E.texture);Q.framebufferTexture2D(Q.FRAMEBUFFER,Q.COLOR_ATTACHMENT0,Q.TEXTURE_2D,It.__webglTexture,dt)}R=-1};function Hu(E){let et=k.get(E);return(et.__readFormat!==E.format||et.__readType!==E.type)&&(et.__readFormat=E.format,et.__readType=E.type,et.__formatReadable=N.textureFormatReadable(E.format),et.__typeReadable=N.textureTypeReadable(E.type)),et}this.readRenderTargetPixels=function(E,et,dt,ht,ut,Lt,Bt,It=0){if(!(E&&E.isWebGLRenderTarget)){Zt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let zt=k.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Bt!==void 0&&(zt=zt[Bt]),zt){m.bindFramebuffer(Q.FRAMEBUFFER,zt);try{let Vt=E.textures[It],te=Vt.format,oe=Vt.type;E.textures.length>1&&Q.readBuffer(Q.COLOR_ATTACHMENT0+It);let kt=Hu(Vt);if(kt.__formatReadable===!1){Zt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(kt.__typeReadable===!1){Zt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}et>=0&&et<=E.width-ht&&dt>=0&&dt<=E.height-ut&&Q.readPixels(et,dt,ht,ut,z.convert(te),z.convert(oe),Lt)}finally{let Vt=ct!==null?k.get(ct).__webglFramebuffer:null;m.bindFramebuffer(Q.FRAMEBUFFER,Vt)}}},this.readRenderTargetPixelsAsync=async function(E,et,dt,ht,ut,Lt,Bt,It=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let zt=k.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Bt!==void 0&&(zt=zt[Bt]),zt)if(et>=0&&et<=E.width-ht&&dt>=0&&dt<=E.height-ut){m.bindFramebuffer(Q.FRAMEBUFFER,zt);let Vt=E.textures[It],te=Vt.format,oe=Vt.type;E.textures.length>1&&Q.readBuffer(Q.COLOR_ATTACHMENT0+It);let kt=Hu(Vt);if(kt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(kt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let _e=Q.createBuffer();Q.bindBuffer(Q.PIXEL_PACK_BUFFER,_e),Q.bufferData(Q.PIXEL_PACK_BUFFER,Lt.byteLength,Q.STREAM_READ),Q.readPixels(et,dt,ht,ut,z.convert(te),z.convert(oe),0),Q.bindBuffer(Q.PIXEL_PACK_BUFFER,null);let We=ct!==null?k.get(ct).__webglFramebuffer:null;m.bindFramebuffer(Q.FRAMEBUFFER,We);let Le=Q.fenceSync(Q.SYNC_GPU_COMMANDS_COMPLETE,0);return Q.flush(),await ad(Q,Le,4),Q.bindBuffer(Q.PIXEL_PACK_BUFFER,_e),Q.getBufferSubData(Q.PIXEL_PACK_BUFFER,0,Lt),Q.bindBuffer(Q.PIXEL_PACK_BUFFER,null),Q.deleteBuffer(_e),Q.deleteSync(Le),Lt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,et=null,dt=0){let ht=Math.pow(2,-dt),ut=Math.floor(E.image.width*ht),Lt=Math.floor(E.image.height*ht),Bt=et!==null?et.x:0,It=et!==null?et.y:0;J.setTexture2D(E,0),Q.copyTexSubImage2D(Q.TEXTURE_2D,dt,0,0,Bt,It,ut,Lt),m.unbindTexture()},this.copyTextureToTexture=function(E,et,dt=null,ht=null,ut=0,Lt=0){let Bt,It,zt,Vt,te,oe,kt,_e,We,Le=E.isCompressedTexture?E.mipmaps[Lt]:E.image;if(dt!==null)Bt=dt.max.x-dt.min.x,It=dt.max.y-dt.min.y,zt=dt.isBox3?dt.max.z-dt.min.z:1,Vt=dt.min.x,te=dt.min.y,oe=dt.isBox3?dt.min.z:0;else{let ke=Math.pow(2,-ut);Bt=Math.floor(Le.width*ke),It=Math.floor(Le.height*ke),E.isDataArrayTexture?zt=Le.depth:E.isData3DTexture?zt=Math.floor(Le.depth*ke):zt=1,Vt=0,te=0,oe=0}ht!==null?(kt=ht.x,_e=ht.y,We=ht.z):(kt=0,_e=0,We=0);let we=z.convert(et.format),dn=z.convert(et.type),Ft;et.isData3DTexture?(J.setTexture3D(et,0),Ft=Q.TEXTURE_3D):et.isDataArrayTexture||et.isCompressedArrayTexture?(J.setTexture2DArray(et,0),Ft=Q.TEXTURE_2D_ARRAY):(J.setTexture2D(et,0),Ft=Q.TEXTURE_2D),m.activeTexture(Q.TEXTURE0),m.pixelStorei(Q.UNPACK_FLIP_Y_WEBGL,et.flipY),m.pixelStorei(Q.UNPACK_PREMULTIPLY_ALPHA_WEBGL,et.premultiplyAlpha),m.pixelStorei(Q.UNPACK_ALIGNMENT,et.unpackAlignment);let An=m.getParameter(Q.UNPACK_ROW_LENGTH),pe=m.getParameter(Q.UNPACK_IMAGE_HEIGHT),Yn=m.getParameter(Q.UNPACK_SKIP_PIXELS),bi=m.getParameter(Q.UNPACK_SKIP_ROWS),is=m.getParameter(Q.UNPACK_SKIP_IMAGES);m.pixelStorei(Q.UNPACK_ROW_LENGTH,Le.width),m.pixelStorei(Q.UNPACK_IMAGE_HEIGHT,Le.height),m.pixelStorei(Q.UNPACK_SKIP_PIXELS,Vt),m.pixelStorei(Q.UNPACK_SKIP_ROWS,te),m.pixelStorei(Q.UNPACK_SKIP_IMAGES,oe);let or=E.isDataArrayTexture||E.isData3DTexture,Se=et.isDataArrayTexture||et.isData3DTexture;if(E.isDepthTexture){let ke=k.get(E),ss=k.get(et),Ce=k.get(ke.__renderTarget),rs=k.get(ss.__renderTarget);m.bindFramebuffer(Q.READ_FRAMEBUFFER,Ce.__webglFramebuffer),m.bindFramebuffer(Q.DRAW_FRAMEBUFFER,rs.__webglFramebuffer);for(let ar=0;ar<zt;ar++)or&&(Q.framebufferTextureLayer(Q.READ_FRAMEBUFFER,Q.COLOR_ATTACHMENT0,k.get(E).__webglTexture,ut,oe+ar),Q.framebufferTextureLayer(Q.DRAW_FRAMEBUFFER,Q.COLOR_ATTACHMENT0,k.get(et).__webglTexture,Lt,We+ar)),Q.blitFramebuffer(Vt,te,Bt,It,kt,_e,Bt,It,Q.DEPTH_BUFFER_BIT,Q.NEAREST);m.bindFramebuffer(Q.READ_FRAMEBUFFER,null),m.bindFramebuffer(Q.DRAW_FRAMEBUFFER,null)}else if(ut!==0||E.isRenderTargetTexture||k.has(E)){let ke=k.get(E),ss=k.get(et);m.bindFramebuffer(Q.READ_FRAMEBUFFER,U),m.bindFramebuffer(Q.DRAW_FRAMEBUFFER,H);for(let Ce=0;Ce<zt;Ce++)or?Q.framebufferTextureLayer(Q.READ_FRAMEBUFFER,Q.COLOR_ATTACHMENT0,ke.__webglTexture,ut,oe+Ce):Q.framebufferTexture2D(Q.READ_FRAMEBUFFER,Q.COLOR_ATTACHMENT0,Q.TEXTURE_2D,ke.__webglTexture,ut),Se?Q.framebufferTextureLayer(Q.DRAW_FRAMEBUFFER,Q.COLOR_ATTACHMENT0,ss.__webglTexture,Lt,We+Ce):Q.framebufferTexture2D(Q.DRAW_FRAMEBUFFER,Q.COLOR_ATTACHMENT0,Q.TEXTURE_2D,ss.__webglTexture,Lt),ut!==0?Q.blitFramebuffer(Vt,te,Bt,It,kt,_e,Bt,It,Q.COLOR_BUFFER_BIT,Q.NEAREST):Se?Q.copyTexSubImage3D(Ft,Lt,kt,_e,We+Ce,Vt,te,Bt,It):Q.copyTexSubImage2D(Ft,Lt,kt,_e,Vt,te,Bt,It);m.bindFramebuffer(Q.READ_FRAMEBUFFER,null),m.bindFramebuffer(Q.DRAW_FRAMEBUFFER,null)}else Se?E.isDataTexture||E.isData3DTexture?Q.texSubImage3D(Ft,Lt,kt,_e,We,Bt,It,zt,we,dn,Le.data):et.isCompressedArrayTexture?Q.compressedTexSubImage3D(Ft,Lt,kt,_e,We,Bt,It,zt,we,Le.data):Q.texSubImage3D(Ft,Lt,kt,_e,We,Bt,It,zt,we,dn,Le):E.isDataTexture?Q.texSubImage2D(Q.TEXTURE_2D,Lt,kt,_e,Bt,It,we,dn,Le.data):E.isCompressedTexture?Q.compressedTexSubImage2D(Q.TEXTURE_2D,Lt,kt,_e,Le.width,Le.height,we,Le.data):Q.texSubImage2D(Q.TEXTURE_2D,Lt,kt,_e,Bt,It,we,dn,Le);m.pixelStorei(Q.UNPACK_ROW_LENGTH,An),m.pixelStorei(Q.UNPACK_IMAGE_HEIGHT,pe),m.pixelStorei(Q.UNPACK_SKIP_PIXELS,Yn),m.pixelStorei(Q.UNPACK_SKIP_ROWS,bi),m.pixelStorei(Q.UNPACK_SKIP_IMAGES,is),Lt===0&&et.generateMipmaps&&Q.generateMipmap(Ft),m.unbindTexture()},this.initRenderTarget=function(E){k.get(E).__webglFramebuffer===void 0&&J.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?J.setTextureCube(E,0):E.isData3DTexture?J.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?J.setTexture2DArray(E,0):J.setTexture2D(E,0),m.unbindTexture()},this.resetState=function(){Z=0,W=0,ct=null,m.reset(),ot.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return hi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ce._getDrawingBufferColorSpace(t),e.unpackColorSpace=ce._getUnpackColorSpace()}};function bs(i,t=!1){let e=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},o={},a=i[0].morphTargetsRelative,c=new ee,l=0;for(let h=0;h<i.length;++h){let f=i[h],u=0;if(e!==(f.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let d in f.attributes){if(!n.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+d+'" attribute exists among all geometries, or in none of them.'),null;r[d]===void 0&&(r[d]=[]),r[d].push(f.attributes[d]),u++}if(u!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==f.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let d in f.morphAttributes){if(!s.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;o[d]===void 0&&(o[d]=[]),o[d].push(f.morphAttributes[d])}if(t){let d;if(e)d=f.index.count;else if(f.attributes.position!==void 0)d=f.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,d,h),l+=d}}if(e){let h=0,f=[];for(let u=0;u<i.length;++u){let d=i[u].index;for(let x=0;x<d.count;++x)f.push(d.getX(x)+h);h+=i[u].attributes.position.count}c.setIndex(f)}for(let h in r){let f=Gd(r[h]);if(!f)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;c.setAttribute(h,f)}for(let h in o){let f=o[h][0].length;if(f!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[h]=[];for(let u=0;u<f;++u){let d=[];for(let v=0;v<o[h].length;++v)d.push(o[h][v][u]);let x=Gd(d);if(!x)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;c.morphAttributes[h].push(x)}}}return c}function Gd(i){let t,e,n,s=-1,r=0;for(let l=0;l<i.length;++l){let h=i[l];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*e}let o=new t(r),a=new qe(o,e,n),c=0;for(let l=0;l<i.length;++l){let h=i[l];if(h.isInterleavedBufferAttribute){let f=c/e;for(let u=0,d=h.count;u<d;u++)for(let x=0;x<e;x++){let v=h.getComponent(u,x);a.setComponent(u+f,x,v)}}else o.set(h.array,c);c+=h.count*e}return s!==void 0&&(a.gpuType=s),a}var ha=new V;function Qn(i,t,e,n,s,r){let o=2*Math.PI*s/4,a=Math.max(r-2*s,0),c=Math.PI/4;ha.copy(t),ha[n]=0,ha.normalize();let l=.5*o/(o+a),h=1-ha.angleTo(i)/c;return Math.sign(ha[e])===1?h*l:a/(o+a)+l+l*(1-h)}var jr=class i extends an{constructor(t=1,e=1,n=1,s=2,r=.1){let o=s*2+1;if(r=Math.min(t/2,e/2,n/2,r),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:t,height:e,depth:n,segments:s,radius:r},o===1)return;let a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;let c=new V,l=new V,h=new V(t,e,n).divideScalar(2).subScalar(r),f=this.attributes.position.array,u=this.attributes.normal.array,d=this.attributes.uv.array,x=f.length/6,v=new V,g=.5/o;for(let p=0,S=0;p<f.length;p+=3,S+=2)switch(c.fromArray(f,p),l.copy(c),l.x-=Math.sign(l.x)*g,l.y-=Math.sign(l.y)*g,l.z-=Math.sign(l.z)*g,l.normalize(),f[p+0]=h.x*Math.sign(c.x)+l.x*r,f[p+1]=h.y*Math.sign(c.y)+l.y*r,f[p+2]=h.z*Math.sign(c.z)+l.z*r,u[p+0]=l.x,u[p+1]=l.y,u[p+2]=l.z,Math.floor(p/x)){case 0:v.set(1,0,0),d[S+0]=Qn(v,l,"z","y",r,n),d[S+1]=1-Qn(v,l,"y","z",r,e);break;case 1:v.set(-1,0,0),d[S+0]=1-Qn(v,l,"z","y",r,n),d[S+1]=1-Qn(v,l,"y","z",r,e);break;case 2:v.set(0,1,0),d[S+0]=1-Qn(v,l,"x","z",r,t),d[S+1]=Qn(v,l,"z","x",r,n);break;case 3:v.set(0,-1,0),d[S+0]=1-Qn(v,l,"x","z",r,t),d[S+1]=1-Qn(v,l,"z","x",r,n);break;case 4:v.set(0,0,1),d[S+0]=1-Qn(v,l,"x","y",r,t),d[S+1]=1-Qn(v,l,"y","x",r,e);break;case 5:v.set(0,0,-1),d[S+0]=Qn(v,l,"x","y",r,t),d[S+1]=1-Qn(v,l,"y","x",r,e);break}}static fromJSON(t){return new i(t.width,t.height,t.depth,t.segments,t.radius)}};var fa=Math.PI,Mn=2*fa,{sin:Be,cos:yn}=Math,Qt=(i=0,t=0,e=0)=>new V(i,t,e),en=(i,t,e)=>i.clone().lerp(t,e),jt=(i,t,e,n)=>i.clone().add(Qt(t,e,n)),vn=(i,t=1)=>new Ut(i).multiplyScalar(t),_i=i=>Qt(yn(i),0,Be(i));function to(i){let t=Math.imul((Number(i)||0)^1033116611,2654435761);return t^=t>>>16,()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296}var ji=new Ie({vertexColors:!0,roughness:.84}),Xs=new Ie({vertexColors:!0,roughness:.81,side:Fe}),Qi=new Ie({vertexColors:!0,roughness:.94,emissive:2103595}),xi=new Ie({vertexColors:!0,metalness:.48,roughness:.32}),Hd=new Ve({vertexColors:!0}),Wd=new Ee({transparent:!0,depthWrite:!1,blending:Un,vertexShader:`varying vec3 n;
    void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 n;
    void main(){float alpha=pow(max(0.,normalize(n).z),4.0);
    gl_FragColor=vec4(1.,.51,.16,.37*alpha);}`}),O_=[0,1].map(i=>new Ho(1,i).attributes.position),Ts=class{parts=new Map;face(t,e,n,s,r,o,a,c){let l=this.parts.get(t);l||this.parts.set(t,l={position:[],normal:[],color:[],uv:[]}),o||(o=a=c=n.clone().sub(e).cross(s.clone().sub(e)).normalize());let h=Array.isArray(r)?r:[r,r,r],f=0;for(let u of[e,n,s]){let d=f===0?o:f===1?a:c,x=h[f].isColor?h[f]:vn(h[f]);l.position.push(u.x,u.y,u.z),l.normal.push(d.x,d.y,d.z),l.color.push(x.r,x.g,x.b),l.uv.push(u.x,u.y),f++}}quad(t,e,n,s,r,o){this.face(t,e,n,s,o),this.face(t,e,s,r,o)}oval(t,e,n,s,r,o=ji,a=0){let c=O_[a];for(let l=0;l<c.count;l+=3){let h=[],f=[],u=[];for(let d=l;d<l+3;d++){let x=c.getX(d),v=c.getY(d),g=c.getZ(d);h.push(jt(t,x*e,v*n,g*s)),f.push(Qt(x/e,v/n,g/s).normalize()),u.push(o===Qi?vn(r).lerp(vn(12698862),Math.max(0,-v)*.54):vn(r,1+.1*v))}this.face(o,...h,u,...f)}}limb(t,e=6436393,n=6,s=ji,r=!0){if(r&&t.length>2&&n>=6){let l=t;t=[l[0]];for(let h=1;h<l.length;h++){let f=l[h-2]||l[0],u=l[h-1],d=l[h],x=l[h+1]||d;t.push(u.map((v,g)=>g===3?(v+d[g])/2:(9*(v+d[g])-f[g]-x[g])/16),d)}}let o=Qt(1,0,.13),a,c=t.map(([l,h,f])=>Qt(l,h,f));for(let l=0;l<t.length;l++){let h=Math.max(0,l-1),f=Math.min(l+1,t.length-1),u=c[f].clone().sub(c[h]),d=(t[h][3]-t[f][3])/u.length();u.normalize(),o.addScaledVector(u,-o.dot(u)).normalize();let x=u.clone().cross(o),v=[];for(let g=0;g<n;g++){let p=Mn*g/n+(r?.087*l:0),S=o.clone().multiplyScalar(yn(p)).addScaledVector(x,Be(p)),C=c[l].clone().addScaledVector(S,t[l][3]*(r?1+.065*yn(p*3+l*.46):1));v.push({pt:C,n:S.addScaledVector(u,d).normalize()})}if(a)for(let g=0;g<n;g++){let p=(g+1)%n,S=a[g],C=a[p],M=v[p],w=v[g],y=typeof e=="function"?e(l):e,A=vn(y,.92+.17*yn(g*2.1)+(r?.06*Be(l*3.3+g):0));if(this.face(s,S.pt,C.pt,M.pt,A,S.n,C.n,M.n),this.face(s,S.pt,M.pt,w.pt,A,S.n,M.n,w.n),r&&n>9&&(l+2*g)%4!==0){let _=(b,P,F)=>en(b.pt,P.pt,F).addScaledVector(b.n,.002);this.quad(s,_(S,C,.11),_(S,C,.2+.07*Be(l+g)),_(w,M,.21+.09*Be(l+1+g)),_(w,M,.095),vn(e,g%2?1.52:.62))}}a=v}}stem(t,e,n,s=5,r=.13,o=ji){this.limb(t.map((a,c)=>[a.x,a.y,a.z,e*(1-(1-r)*c/(t.length-1))]),n,s,o)}prism(t,e,n,s=ji,r=!0){for(let o=0;o<4;o++){let a=(o+1)%4;this.quad(s,t[o],t[a],e[a],e[o],n)}r&&(this.quad(s,...e,n),this.quad(s,...t.slice().reverse(),n))}rect(t,e,n,s,r,o,a,c=ji){this.prism(ua(t,e-r/2,n,s,o),ua(t,e+r/2,n,s,o),a,c)}finish(t,e=0,n=0){let s=new ae;s.name=t;let r=0,o=0;if(e||n)for(let{position:c}of this.parts.values())for(let l=0;l<c.length;l+=3)c[l+1]=Math.max(0,c[l+1]),r=Math.max(r,c[l+1]),o=Math.max(o,c[l]*c[l]+c[l+2]*c[l+2]);let a=n?n/Math.sqrt(o):1;for(let[c,l]of this.parts){let h=new ee;for(let[u,d]of Object.entries(l))h.setAttribute(u,new Gt(d,u==="uv"?2:3));(e||n)&&h.scale(a,e?e/r:1,a);let f=new ne(h,c);f.castShadow=f.receiveShadow=c!==Hd&&c!==Wd,s.add(f)}return s}};function ua(i,t,e,n,s=n){return[Qt(i-n/2,t,e+s/2),Qt(i+n/2,t,e+s/2),Qt(i+n/2,t,e-s/2),Qt(i-n/2,t,e-s/2)]}function Xd(i,t,e){for(let n=0;n<6;n++){let s=Mn*n/6+t()*.23,r=_i(s);i.stem([Qt(0,.27,0),r.clone().multiplyScalar(.137).setY(.102),r.clone().multiplyScalar(.28+.11*t()).setY(.029)],.102,e,6,.24)}}var qs=16776191,Rc=[2445110,3431739,4680512,5667396,6520647];function ti(i,t,e,n,s,r,o=11){let a=Mn*r(),c=Mn*r(),l=[[.65,-.54,-.82,12043755],[.98,-.32,-.43,14213370],[1,.15,.42,16185087],[.73,.73,.84,qs],[.41,.94,.97,qs]],h=Qt(0,1,0),f=Qt(0,-1,0),u=jt(t,e*.06,n,s*.04),d=jt(t,0,-n*.66,0),x;for(let[v,g,p,S]of l){let C=[];for(let M=0;M<o;M++){let w=M*Mn/o,y=yn(w),A=-Be(w),_=.081*Be(4*w+a)+.07*Be(3*w-c)+.04*yn(7*w+a),b=v*(1+_),P=.16*Be(2*w+c)-Math.max(_,0)*1.37,F=jt(t,e*(b*y+.06*g),n*(g+P*v),s*(b*A+.04*g)),O=Qt(y*Math.sqrt(1-p*p)/e,p/n,A*Math.sqrt(1-p*p)/s).normalize();C.push({pos:F,normal:O,col:S})}for(let M=0;M<o;M++){let w=(M+1)%o,y=C[w],A=C[M];if(x){let _=x[M],b=x[w];i.face(Qi,_.pos,b.pos,y.pos,[_.col,b.col,S],_.normal,b.normal,y.normal),i.face(Qi,_.pos,y.pos,A.pos,[_.col,S,S],_.normal,y.normal,A.normal)}else i.face(Qi,d,y.pos,A.pos,S,f,y.normal,A.normal)}x=C}for(let v=0;v<o;v++){let g=x[v],p=x[(v+1)%o];i.face(Qi,g.pos,p.pos,u,qs,g.normal,p.normal,h)}}function mu(i,t,e,n,s,r,o,a){let c=_i(e),l=_i(e+fa/2).multiplyScalar(r),h=t.clone().addScaledVector(c,n).setY(t.y+s),f=jt(en(t,h,.47),0,o,0),u=vn(a,1.35),d=vn(a,.48);for(let x of[-1,1]){let v=jt(f,0,-.47*r,0).addScaledVector(l,x),g=vn(a,x<0?.79:1);i.face(Xs,t,f,v,[d,u,g]),i.face(Xs,f,h,v,[u,vn(a,1.13),g])}}function z_(i,t,e,n){let s=.72+.24*n();i.oval(t,e*.89,e*.29,e*s*.85,2640694,ji,1);let r=n()*Mn;for(let o=0;o<7;o++){let a=o*Mn/7+r,c=yn(a),l=Be(a),h=jt(t,c*e*.668,e*((n()-.5)*.13-.046),l*e*s*.661);i.oval(h,.385*e,.199*e,.33*e,Rc[o%4]),i.oval(jt(h,c*e*.19,.028*e,l*e*.19),.195*e,.128*e,.201*e,Rc[o%3+2]);for(let f=0;f<6;f++){let u=a+(n()-.5)*1.1,d=jt(h,e*(.17*c+.36*(n()-.5)),-e*.054,e*(.17*l+.36*(n()-.5))),x=jt(d,.102*e*yn(u),e*(n()-.5)*.11,.102*e*Be(u));i.stem([d,x],e*.022,5781291,3,.4);let v=f===0?-.14:n()*.22;for(let g=-4;g<=4;g++){let p=u+.238*g+.14*n(),S=e*(.173+.121*n()),C=jt(x,S*yn(p),e*(v+.168*n()),S*Be(p)),M=Rc[Math.floor(n()*5)],w=Qt(-Be(p),-.45,yn(p)).multiplyScalar(e*(.015+.012*n()));i.face(Xs,x.clone().sub(w),x.clone().add(w),C,[vn(M,.55),vn(M,.76),vn(M,1.74)])}}}ti(i,jt(t,0,.223*e,0),.92*e,.38*e,.94*s*e,n,21);for(let o=0;o<7;o++){if(n()<.22)continue;let a=o*Mn/7+r,c=jt(t,yn(a)*.651*e,(.14+.083*n())*e,Be(a)*.651*s*e);ti(i,c,(.268+.098*n())*e,(.138+.112*n())*e,.294*e,n,9)}}function gu(i=1){let t=to(i),e=new Ts,n=[7684138,6371112,7160364][Math.floor(t()*3)];Xd(e,t,n);let s=(t()-.5)*.205,r=[[0,0,0,.232],[-.039,.18,.003,.167],[.048,.452,.025,.15],[.136+s,.712,.012,.128],[.09+s,.922,.03,.109],[-.16,1.17,.055,.101],[-.21,1.345,.024,.092],[-.132,1.476,-.023,.087],[.115,1.638,-.044,.077],[.149,1.827,-.031,.069],[.036,2.026,.014,.057],[-.092,2.175,.012,.046],[-.072,2.327,.016,.039],[.043,2.461,.001,.024],[.066,2.573,.008,.012]],o=t()<.5?1:-1,a=(t()-.5)*.19;for(let h of r)h[0]=h[0]*o+a*h[1],h[2]+=.069*Be(h[1]*4);e.limb(r,n,11);let c=en(Qt(...r[4]),Qt(...r[5]),.57);ti(e,jt(c,.042*o,.079,.01),.127,.044,.079,t,10);let l=[[5,-.746,1.235,.087,.547],[7,.71,1.505,.095,.554],[6,.008,1.571,-.742,.497],[10,-.535,2.045,.012,.47],[10,.474,2.148,-.103,.42],[12,.014,2.526,.012,.498]];for(let[h,f,u,d,x]of l){let v=Qt(...r[h]),g=Qt(o*f+a*u+(t()-.5)*.11,u+(t()-.5)*.094,d+(t()-.5)*.284),p=jt(en(v,g,.54),0,-.101,.042),S=jt(en(v,g,.86),0,-.124,-.017);e.stem([v,jt(en(v,p,.42),.009,.047,0),p,S,g],.062,n,7,.26);let C=r[h][3]*1.05;e.oval(v,C,C*1.25,C,n),h<10&&ti(e,jt(p,0,.044,0),.103,.037,.061,t,8);for(let M of[-1,1]){let w=jt(g,M*x*.47,-.032,x*(.23-t()*.45));e.stem([p,jt(en(p,w,.53),.01,-.05,0),w],.03,n,5,.32);for(let y of[-1,1]){let A=jt(w,y*.108,.048,y*.148);e.stem([S,en(w,S,.6),A],.024,n,4,.17)}}z_(e,g,x*(.93+.14*t()),t)}return e.finish("Snow pine",2.9,1.25)}function Ws(i,t,e,n,s,r,o=!0){let a=Qt(0,1,0).cross(e).normalize(),c=e.clone().cross(a),l=f=>a.clone().multiplyScalar(yn(f)).addScaledVector(c,Be(f)),h=r()*Mn;for(let f=0;f<5;f++){let v=function(w,y,A){return t.clone().addScaledVector(d,w*n).addScaledVector(x,y*n).addScaledVector(e,A*n)},u=h+f*Mn/5,d=l(u),x=l(u+fa/2),g=12394818,p=vn(s,1.05).lerp(vn(16771304),.37*r()),S=v(.59,0,.079),C=.23+.14*r(),M=[v(.023,0,0),v(.5,-.353,.17),v(.812,-.326,C),v(1,0,C*.91),v(.804,.347,C),v(.49,.348,.17)];for(let w=0;w<6;w++)i.face(Xs,S,M[w],M[(w+1)%6],[s,w===0?g:p,w===5?g:p]);if(o){let w=v(.269,0,.349+.116*r());i.face(Xs,v(0,-.038,.093),v(0,.038,.093),w,16771243),i.face(Xs,v(.24,-.058,.351),v(.24,.058,.351),w,16764232)}}i.oval(t.clone().addScaledVector(e,.179*n),n*.173,n*.186,n*.178,16761932)}function Qr(i,t,e,n){i.oval(t,e,e*1.19,e,n);for(let s=0;s<3;s++){let o=function(a,c,l){return jt(t,yn(a)*e*l,c*e,Be(a)*e*l)},r=s*Mn/3;i.face(Xs,o(r-.76,-.8,.79),o(r+.76,-.8,.79),o(r,.09,1.19),10105148)}}function qd(i=2){let t=to(i),e=new Ts,n=5451818,s=6960420;Xd(e,t,n);let r=[[0,0,0,.212],[-.022,.24,.032,.158],[.049,.463,.016,.132],[.19,.686,-.037,.108],[.175,.811,-.018,.101],[.058,.946,.011,.089],[-.152,1.055,.029,.077],[-.236,1.264,.016,.063],[-.196,1.448,.021,.051],[-.272,1.636,.036,.033],[-.267,1.86,.012,.026],[-.366,2.042,.004,.018]],o=t()<.5?1:-1,a=(t()-.5)*.163,c=.065+.047*t();for(let u of r)u[0]=u[0]*o+u[1]*a,u[2]+=c*Be(u[1]*4.68);e.limb(r,n,11);let l=[[3,.536,1.027,.13,.867,1.24],[4,.472,1.512,-.176,1.014,1.766],[6,-.73,1.37,.055,-1.067,1.386],[7,-.623,1.619,-.26,-.898,1.942],[8,.117,1.861,.169,.247,2.176],[10,-.571,2.022,-.055,-.559,2.334],[5,.243,1.485,-.521,.425,1.994]],h=t()<.52?[16740752,16730487,16752558,16760264,16737412]:[16752554,16744851,16762063,16765910,16666489],f=()=>h[Math.floor(t()*h.length)];for(let[u,d,x,v,g,p]of l){let S=Qt(...r[u]),C=Qt(d*o+x*a,x+(t()-.5)*.098,v+(t()-.5)*.136),M=Math.sign(g-d)*o,w=Qt(g*o+p*a,p-.082+t()*.155,v+(t()-.5)*.49),y=jt(en(S,C,.41),.062*M,-.053,.053),A=r[u][3]*1.092;e.oval(S,A,A*1.16,A,n),e.stem([S,y,jt(en(y,C,.65),.064*M,.044,-.115),C,jt(en(C,w,.56),-.036,-.066,.05),w],u<7?.063:.05,n,7,.165),ti(e,jt(y,.026*M,.056,.006),.135,.051,.079,t,9),ti(e,jt(C,0,.061,.021),.139,.072,.105,t,10);for(let O=0;O<4;O++){let Y=(O<2?C:w).clone(),U=jt(Y,(O%2?-.071:.087)*M,.042+.058*t(),O%2?.087:-.086),H=jt(U,(O%2?.126:-.036)*M,.014+t()*.122,O%2?.103:-.086);e.stem([Y,U,H],.02,s,4,.31);let Z=jt(U,-M*.082,.093,.057);e.stem([U,Z],.012,s,4,.37);let W=Qt((t()-.5)*1.21,.06+t()*.66,O===0||O===2?-1:1).normalize();if(Ws(e,H,W,.084+t()*.046,f(),t),O<2||t()<.59){let R=jt(Y,.038*M,.026+.033*t(),O%2?.128:-.122);e.stem([Y,R],.013,s,4,.51),Ws(e,R,Qt(.56*M,.49,O%2?1:-1).normalize(),.086+t()*.039,f(),t)}t()<.69?Ws(e,Z,Qt(-M*.73,.7,t()-.48).normalize(),.078+.022*t(),f(),t):Qr(e,Z,.032+.017*t(),16008815),Qr(e,U,.028+.015*t(),14889053);let ct=jt(U,.031*M,.062,.047);e.stem([U,ct],.009,s,3,.51),Qr(e,ct,.026+.015*t(),f())}let _=jt(w,.158*M,.061,.009),b=jt(_,.054*M,.091,-.062);e.stem([w,_,b],.014,s,4,.34),Qr(e,b,.029,14559312),Ws(e,_,Qt(M,.33,.22).normalize(),.077,f(),t);let P=jt(y,-.014,.107,.196),F=jt(P,.121*M,.14,.113);e.stem([y,P,F],.028,n,5,.29),Ws(e,F,Qt(.25,.74,1).normalize(),.088,f(),t),Qr(e,P,.042,f())}return e.finish("Flowering plum",2.5)}function Yd(i=6){let t=new Ts,e=to(i),n=1.76+.534*e(),s=e()<.46?5:6,r=Mn*e(),o=[6846522,8491598,4616262,10395223,5537876];for(let a=0;a<s;a++){let C=function(w,y){p.push([...v(w).toArray(),y*u*(1-.38*w)])},c=r+a*Mn/(s-1),l=_i(c).multiplyScalar(a===0?.023:.145+.11*e()),h=_i(c+(e()-.5)*1.83).multiplyScalar(.058+.129*e()),f=a===0?n:n*(.49+.45*e()),u=.031+.016*e(),d=.028+.045*e(),x=_i(c+fa/2),v=w=>l.clone().addScaledVector(h,w).addScaledVector(x,d*Be(fa*w)).setY(w*f),g=o[Math.floor(e()*o.length)],p=[],S=Math.ceil(f/.317);C(0,1);for(let w=1;w<S;w++){let y=w/S;C(y-.018/f,1),C(y-.009/f,1.14),C(y,1.14),C(y+.007/f,1)}C(1,1);let M=[11250275,g,3757105,12631670];t.limb(p,w=>M[w%4],6,ji,!1),ti(t,v(1),u*.86,u*.65,u*.86,e,7);for(let w=S-3;w<S;w++){let y=v(w/S),A=c+w*2.55+e()*.84,_=y.clone().addScaledVector(_i(A),.158+.086*e());_.y+=.145+.155*e();let b=jt(en(y,_,.49),0,.044,0);t.stem([y,b,_],.011,6648640,4,.16);for(let P=0;P<8;P++){let F=A+(P%2?-1:1)*(.18+1.11*e()),O=P===0?b:en(b,_,P/7),Y=[3234113,4551233,7574342,9938781][Math.floor(4*e())];mu(t,O,F,.112+.156*e(),.11*e()-.123,.014+.012*e(),.036+.039*e(),Y)}(w===S-1||e()<.25)&&ti(t,jt(_,0,.024,0),.084,.029,.067,e,7)}}return t.finish("Snow bamboo",n,.55)}function Ic(i=3){let t=to(i),e=new Ts,n=t(),s=t()*Mn,r=n>.73,o=n>.39&&!r,a=o?[2906435,1392690,3893317,6455620]:Rc,c=r?12:8;for(let l=0;l<c;l++){let h=s+l*Mn/c+.28*t(),f=_i(h).multiplyScalar(.043).setY(.013),u=_i(h).multiplyScalar(.11+.123*t()).setY(.126+.107*t()),d=jt(u,.044*yn(h),.079+.092*t(),.046*Be(h));if(r){for(let x=0;x<17;x++){let v=h+(t()-.5)*1.32,g=.138+.248*t(),p=[11049298,12103270,6914638,7307844,5794882][x%5];mu(e,f,v,g,.31-g*.68+.093*t(),.009+.011*t(),.145+.088*t(),p)}if(l%2===0){let x=jt(u,0,.148,.035),v=jt(x,.057*yn(h),.106,.057*Be(h));e.stem([f,x,v],.007,10975550,4,.37);for(let g=0;g<4;g++){let p=en(x,v,.2+g*.26);e.oval(p,.019,.027,.019,g<3?14858613:16768930)}}}else{let x=jt(en(f,u,.61),0,.026,0);e.stem([f,x,u,d],.016,7488045,4,.37);for(let v=0;v<12;v++){let g=h+(v%2?-1:1)*(.17+1.57*t()),p=v<8?en(x,u,t()):en(u,d,.58*t()),S=.118+.108*t();mu(e,p,g,S,.14*t()-.074,o?.052:.03,.045+.044*t(),a[Math.floor(a.length*t())])}if(o)if(l%3===1)Qr(e,d,.045,13249079);else{let v=_i(h).setY(.36+t()).normalize(),g=.078+.033*t();Ws(e,d,v,g,13114166,t,!1),Ws(e,d.clone().addScaledVector(v,.021),v,g*.68,16003138,t)}else for(let v=0;v<4;v++){let g=Mn*v/4+h,p=.028+t()*.012,S=jt(d,.042*yn(g),.074*t(),.042*Be(g));e.stem([d,S],.008,6500898,3,.47),e.oval(S,p,p,p,[15147058,16726340,12067389,16736325][v]),v===0&&e.oval(jt(S,0,.83*p,0),p*.88,p*.46,p*.83,qs,Qi)}}if(l%3===0){let x=r?_i(h).multiplyScalar(.173).setY(.296):jt(u,0,.056,.001);ti(e,x,.124,.056,.106,t,9)}}return ti(e,Qt(.01,r?.321:.232,0),.177,.091,.159,t,12),e.finish(r?"Winter sedge":o?"Camellia":"Nandina",r?.386:0,.43)}function eo(i=4){let t=to(i),e=new Ts,n=6699040,s=9521953,r=15836737,o=6304804;e.rect(0,.034,0,.345,.068,.345,n),e.rect(0,.087,0,.264,.063,.264,s),e.rect(0,.125,0,.308,.024,.308,4925978),e.rect(0,.154,0,.401,.049,.401,s),e.rect(0,.189,0,.377,.021,.377,r,xi),e.rect(0,.598,0,.427,.045,.427,n),e.rect(0,.624,0,.468,.027,.468,r,xi);let a=ua(0,.186,0,.325),c=ua(0,.579,0,.325);for(let h=0;h<4;h++){let f=(h+1)%4,u=a[h],d=a[f],x=c[f],v=c[h],g=en(u,x,.49),p=[u,d,x,v];for(let C=0;C<4;C++)e.face(Hd,p[C],p[(C+1)%4],g,[16753726,16757066,16777191]);e.rect(u.x,.389,u.z,.038,.405,.038,n);let S=h%2===0;e.rect(g.x,.385,g.z,S?.014:.025,.392,S?.025:.014,s),e.rect(g.x,.388,g.z,S?.326:.024,.016,S?.024:.326,s);for(let C of[.268,.509])e.rect(g.x,C,g.z,S?.326:.024,.011,S?.024:.326,n);e.rect(u.x,.224,u.z,.043,.037,.043,12088626,xi)}let l=ua(0,0,0,.556);for(let h=0;h<4;h++){let f=(u,d,x)=>en(l[h],l[(h+1)%4],u).multiplyScalar(d).setY(x+(2*u-1)**2*.047*d*d);for(let u=0;u<4;u++){let d=u*.25,x=(u+1)*.25,v=(g,p,S,C,M)=>e.quad(ji,f(d,g,p),f(x,g,p),f(x,S,C),f(d,S,C),M);v(.75,.619,1,.626,4334622),v(1,.626,1,.653,o),v(1,.653,.55,.693,s),v(.55,.693,.168,.766,o)}e.stem([f(0,1,.65),f(0,.55,.693),f(0,.16,.762)],.017,5384992,5,.82),e.oval(f(0,1,.653),.018,.019,.018,r,xi)}if(e.rect(0,.758,0,.113,.023,.113,n),e.oval(Qt(0,.787,0),.042,.053,.042,r,xi,1),t()>.25){let h=t()<.5?1:-1;ti(e,Qt(-.069,.736,.007),.185,.068,.192,t,13),ti(e,Qt(-.119,.707,.148*h),.103,.048,.096,t,9)}return e.oval(Qt(0,.396,0),.445,.395,.445,16756778,Wd,1),e.finish("Garden lantern",.82)}function xu(i=5){let t=to(i),e=new Ts,n=11937054,s=13645345,r=7412762,o=16233803,a=h=>.308*(1-(h/1.2)**2);function c(h,f,u,d,x,v,g,p=ji){let S=C=>[Qt(h,a(h)+C,u+d/2),Qt(f,a(f)+C,u+d/2),Qt(f,a(f)+C,u-d/2),Qt(h,a(h)+C,u-d/2)];e.prism(S(x),S(v),g,p)}let l=20;for(let h=0;h<l;h++){let f=-1.2+2.4*h/l,u=f+2.4/l,d=vn([12212793,12871996,12214583,14582865][h%4],.89+.17*t());c(f,u-.002,0,1.004,-.072,0,d);for(let x of[-1,1]){let v=x*.445;if(c(f,u,v,.122,-.153,-.027,r),c(f,u,v,.141,-.071,.05,n),c(f,u,v,.051,.188,.239,n),c(f,u,v,.069,.358,.426,s),c(f,u,v,.073,.348,.361,7872794),(h+x+1)%5<3){let p=.042+.017*t();c(f,u,v,p,.424,.439+.005*t(),qs,Qi)}let g=f+.061;if(e.oval(Qt(g,a(g)+.001,x*.347),.011,.005,.011,9065263,xi),h%4===1||h%4===3){let p=(f+u)/2;e.rect(p,a(p)+.131,v,.036,.179,.05,n)}h%4===0&&e.oval(Qt(f+.108,a(f+.108)+.045,v),.092,.032,.061,qs,Qi)}}for(let h of[-1,1])for(let f=0;f<5;f++){let u=.445*h,d=(f-2)*.556,x=a(d),v=f===0||f===4,g=v?.554:.459;e.rect(d,x+g*.5,u,v?.112:.079,g,v?.109:.084,n),e.rect(d,x+.051,u,.128,.064,.121,r),e.rect(d,x+.087,u,.119,.014,.116,13732406,xi),e.oval(Qt(d,x+.207,u+h*(v?.054:.042)),.021,.021,.013,o,xi),e.rect(d,x+g-.029,u,.125,.032,.12,10297630),e.rect(d,x+g,u,.108,.033,.109,o,xi);let p=v?.075:.058;e.oval(Qt(d,x+g+.063,u),p,p*.892,p,o,xi,v?1:0),e.oval(Qt(d,x+g+.063+p*.78,u),p*.459,p*.586,p*.459,15905102,xi),t()<.33&&e.oval(Qt(d-.009,x+g+p+.066,u+.003),p*.81,p*.54,p*.76,qs,Qi)}return e.finish("Vermilion bridge")}var{PI:Fi,cos:no,sin:Fn,exp:Pc}=Math,io=(...i)=>new V(...i),da=16773594,Ys=16776172,Zd=12788001,_u=3678245,k_=1455202,V_=new Ie({roughness:.87,vertexColors:!0});function ei(){let i=[];function t(r,o,a=0,c=0,l=0){let h=r.attributes.position,f=new Ut,u=io(),d=[];for(let x=0;x<h.count;x++)u.fromBufferAttribute(h,x),typeof o=="function"?o(f,u):f.set(o),d.push(f.r,f.g,f.b);return r.setAttribute("color",new Gt(d,3)),r.deleteAttribute("uv"),r.translate(a,c,l),r.index||r.setIndex(Array.from({length:h.count},(x,v)=>v)),i.push(r),r}function e(r,o,a,c,l,h,f,u=0,d=0,x=9,v=6){let g=new Ue(1,x,v).scale(l,h,f).rotateZ(u).rotateY(d);t(g,r,o,a,c)}function n(r,o,a,c=8){t(new Dn(new cn(o),c,a,5,!1),r)}function s(r,o=0,a=0,c=0){let l=new ne(bs(i),V_);return l.position.set(o,a,c),l.castShadow=l.receiveShadow=!0,r.add(l),l}return{put:t,oval:e,strand:n,knit:s}}function Jd(){let i=new ae,t=ei(),e=ei(),n=new Ut(16755321),s=new Ut(14190673);t.oval((y,A)=>y.set(da).lerp(n,.46*(1-Ge.smoothstep(A.y,-.18,.25))).multiplyScalar(.7+.3*Ge.smoothstep(A.y,-.05,.12)),-.042,.023,-.052,.382,.352,.409,0,0,20,11),t.put(new Gn(.278,.042,6,26).rotateX(Fi/2).scale(1,.91,1.14),Zd,-.05,.232,.025),t.oval(16166710,-.107,.195,.375,.051,.052,.043),t.put(new Gn(.049,.007,5,13).rotateX(Fi/2),16768875,-.107,.196,.375),t.oval(16775598,-.126,.21,.412,.014,.009,.009),t.oval(8273440,-.107,.18,.415,.009,.012,.005);for(let y of[-1,1]){let A=-.05+y*.191;t.oval(Ys,A,.031,.315,.091,.076,.096);for(let _=-1;_<2;_++)t.oval(da,A+_*.047,.04,.383,.032,.039,.032)}let r=t.knit(i),o=new ae;r.add(o),o.position.set(-.053,.495,.026);function a(y,A){let _=.288*Fn(A),b=.389*no(A)*Fn(y)*(1-.115*Fn(A)),P=Pc(-((b/.158)**2)-((_+.078)/.11)**2),F=.336*no(A)*no(y)+c(y)*.151*P;return io(b,_,F)}function c(y){return Math.max(0,no(y))}let l=40,h=17,f=[],u=[];for(let y=0;y<=h;y++)for(let A=0;A<l;A++){let _=A*2*Fi/l,b=(y/h-.5)*Fi;if(f.push(...a(_,b).toArray()),y<h){let P=y*l+A,F=y*l+(A+1)%l;u.push(P,F,P+l,F,F+l,P+l)}}let d=new ee;d.setAttribute("position",new Gt(f,3)),d.setIndex(u),d.computeVertexNormals(),e.put(d,(y,A)=>{y.set(Ys).lerp(s,.202*Ge.smoothstep(A.y,-.15,.17)),A.z>0&&y.lerp(n,.87*Pc(-((Math.abs(A.x)-.277)**2+(A.y+.05)**2)*170)),y.multiplyScalar((.82+.18*Ge.smoothstep(A.y,-.24,-.12))*(1-.23*Pc(-50*(A.x*A.x+A.z*A.z))*Ge.smoothstep(A.y,.16,.27)))});for(let y of[-1,1]){for(let b=0;b<3;b++){let P=.203-b*.008;e.put(new $i(.082,P,10).rotateZ(-y*(1.15+b*.25)).scale(1,.89,1.38),b===2?da:Ys,y*(.345-.019*b),-.026-.043*b,.096)}let A=[];for(let b=0;b<=8;b++){let P=b/4-1,F=a(y*(.557+.175*P),.194-.066*P-.054*(1-P*P));F.z+=.006,A.push(F)}e.strand(_u,A,.014);for(let b=0;b<2;b++){let P=a(y*(.691+.118*b),-.092-.032*b);e.oval(14901321,P.x,P.y,P.z+.003,.024,.007,.007,y*.21,y*.741,7,4)}let _=[];for(let b=0;b<=6;b++){let P=b/6,F=a(y*P*.212,-.305-.096*Fn(Fi*P));F.z+=.005,_.push(F)}e.strand(_u,_,.005,6);for(let b=0;b<2;b++){let P=a(y*(.34+.097*b),-.253-.08*b);e.strand(12091999,[P,io(.217*y,-.073-.018*b,.347),io(.339*y,-.059-.058*b,.341)],.0028,6)}}e.oval(_u,0,-.061,.477,.051,.031,.029,0,0,11,7),e.oval(Ys,-.016,-.048,.498,.009,.005,.006,0,0,7,4);for(let y=0;y<2;y++){let A=.286+y*.044;e.put(new jr(.342,.063,.233,1,.029).rotateY(.092*y),y?k_:1057605,-.008,A,0)}for(let y=0;y<2;y++)e.put(new an(.013,.003,.191).translate(.103+y*.023,0,0).rotateY(.092),Ys,-.008,.362,0);for(let y=0;y<5;y++)e.oval(Zd,-.055+.022*no(y*2*Fi/5),.361,.026*Fn(y*2*Fi/5),.016,.006,.017,0,0,7,4);e.oval(16761959,-.055,.363,0,.011,.006,.011,0,0,7,4);for(let y=0;y<2;y++)e.oval(8501892,-.098,.362,.016*(1-2*y),.024,.006,.009,0,(1-2*y)*.5,7,4),e.put(new an(.012,.033,.004).translate(.103+.023*y,0,.117).rotateY(.092),da,-.008,.331,0);e.knit(o);let x=ei();x.oval(13317442,0,0,0,.038,.034,.012),x.oval(16482420,0,-.014,.006,.03,.02,.011);let v=x.knit(o,0,-.101,.466),g=[];for(let y of[-1,1]){let A=ei(),_=new $i(.126,.351,12,6).scale(1,1,.704).translate(0,.148,0),b=_.attributes.position;for(let P=0;P<b.count;P++){let F=b.getY(P)/.323;b.setX(P,b.getX(P)*(1+.61*F)+y*.078*F)}_.computeVertexNormals(),A.put(_,(P,F)=>P.set(da).lerp(new Ut(11553314),Ge.smoothstep(F.y,.105,.192))),A.put(new $i(.081,.218,9,3).scale(1,1,.316).rotateX(-.267).rotateZ(-.218*y),14912105,.022*y,.092,.058),A.oval(Ys,0,.018,.079,.065,.039,.031),g.push(A.knit(o,y*.235,.161,-.052))}let p=ei(),S=new cn([[.094,-.085,-.218],[.32,.003,-.177],[.417,.189,-.151],[.445,.34,-.18],[.432,.468,-.23],[.342,.598,-.258]].map(y=>io(...y))),C=new Dn(S,23,1,12,!1),M=C.attributes.position;for(let y=0;y<M.count;y++){let A=Math.floor(y/13)/23,_=S.getPointAt(A),b=io().fromBufferAttribute(M,y),P=.144*Math.max(.004,Fn(Fi*A)**.678);b.sub(_).multiplyScalar(P).add(_),M.setXYZ(y,b.x,b.y,b.z)}C.computeVertexNormals(),p.put(C,(y,A)=>y.set(Ys).lerp(s,.39*Pc(-((A.y-.245)**2)/.018)).multiplyScalar(.72+.28*Ge.smoothstep(A.y,-.025,.14)));let w=p.knit(r);return i.userData.tick=(y,A=0)=>{let _=1-A,b=.026*Fn(y*1.64),P=Math.max(0,Fn(Fi*Math.min(1,_/.38)))**2,F=Ge.smoothstep(_,.19,.39)*(1-Ge.smoothstep(_,.64,.95)),O=A*Fn(_*Fi*8);r.position.y=.007*Fn(1.58*y)-.071*P+.026*F,o.rotation.x=-.11+b+.346*P-.134*F,o.rotation.y=.071*Fn(y*.86)-.144*F,o.rotation.z=.066*Fn(y*1.23)+.178*F,v.visible=F>.02,v.scale.y=.12+.88*F,w.rotation.x=.14*Fn(y*1.86)+O*.59,w.rotation.y=-.12*F+.17*O,w.rotation.z=-.041+.067*Fn(y*1.86)+.194*O;for(let Y=0;Y<2;Y++)g[Y].rotation.z=(Y?1:-1)*(.027*no(y*1.6)-.41*P+.11*F),g[Y].rotation.x=-.54*P+.06*O},i.userData.tick(0),i}function pa(i,t,e){let n=document.createElement("canvas");n.width=i,n.height=t,e(n.getContext("2d"),i,t);let s=new Bs(n);return s.colorSpace=Cn,s.anisotropy=4,s}function $d(){let i=Math.PI,t=2*i,e=Math.sin,n=Math.cos,s=(...m)=>new V(...m),r=(m,D=0,k=0,J=0,G=0)=>{let nt=new ae;return nt.position.set(D,k,J),nt.rotation.y=G,m&&m.add(nt),nt},o=r();o.name="Snow lantern ryokan";let a=(m,D=.78,k=0)=>new Ie({color:m,roughness:D,metalness:k}),c=a(7025958),l=a(8931112),h=a(11757877),f=a(14191179),u=a(16769202),d=a(12298391),x=a(9205354),v=a(15576915,.35,.44),g=a(12417335,.41,.33),p=a(3819631,.56),S=a(3226716,.6),C=a(2370114),M=a(5728401,.5),w=a(16775162,.89),y=a(13559551,.32),A=a(2435418),_=a(4292930),b=a(11155746);for(let m of[p,S,w,u,C])m.side=Fe;function P(m){let D=pa(256,256,(k,J,G)=>{let nt=k.createRadialGradient(J*.48,G*.54,0,J*.48,G*.54,J*(m?.394:.678));(m?["#fff7c8","#ffbe51","#ff7432","#ca3326"]:["#fffede","#ffefac","#ffca76","#f49745"]).forEach((X,lt)=>nt.addColorStop(lt/3,X)),k.fillStyle=nt,k.fillRect(0,0,J,G),k.fillStyle=m?"rgba(125,24,0,.18)":"rgba(135,67,19,.034)";for(let X=4;X<G;X+=m?9:3)k.fillRect(0,X,J,1.5);if(m){k.fillStyle="#702315";for(let X=0;X<7;X++){let lt=t*X/7;k.beginPath(),k.ellipse(127+e(lt)*11,125+n(lt)*16,4,7,-lt,0,t),k.fill()}k.fillStyle="#ffc758",k.beginPath(),k.arc(127,125,6,0,t),k.fill()}});return new Ve({map:D,toneMapped:!1})}let F=P(!1),O=P(!0),Y=pa(384,256,(m,D,k)=>{let J=3137,G=()=>(J=Math.imul(J,1664525)+1013904223>>>0)/4294967296;m.fillStyle="#fff6ef",m.fillRect(0,0,D,k);for(let nt=0;nt<720;nt++){let q=G()*k,X=e(q*.11)*4;m.beginPath(),m.moveTo(-5,q),m.bezierCurveTo(D*.31,q+X*.7,D*.62,q-X,D+5,q+G()*2),m.strokeStyle=G()<.39?"rgba(86,42,13,.094)":"rgba(255,255,249,.25)",m.lineWidth=.47+G()*2.36,m.stroke()}for(let nt=0;nt<4;nt++){let q=G()*D,X=G()*k;m.strokeStyle="rgba(97,49,17,.102)";for(let lt=0;lt<4;lt++)m.beginPath(),m.ellipse(q,X,10+6*lt,1+lt*.96,.016,0,t),m.stroke()}});for(let m of[l,h,f,c])m.map=Y,m.color.multiplyScalar(1.31),m.roughness=.56;let U=(m,D,k,J=0,G=0,nt=0)=>{let q=new ne(D,k);return q.position.set(J,G,nt),m.add(q),q},H=new an,Z=new Ue(1,9,5),W=H.clone(),ct=W.attributes.uv;for(let m=0;m<ct.count;m++)ct.setXY(m,ct.getY(m),ct.getX(m));function R(m,D,k,J,G,nt,q,X){let lt=U(m,nt>G&&nt>q?W:H,X,D,k,J);return lt.scale.set(G,nt,q),lt}function K(m,D,k,J,G,nt,q,X=w){let lt=U(m,Z,X,D,k,J);return lt.scale.set(G,nt,q),lt}function it(m,D,k,J,G,nt,q,X,lt=10){return U(m,new Ln(G,nt,q,lt),X,D,k,J)}let rt=s(0,1,0);function at(m,D,k,J,G,nt){let q=s(...k).sub(s(...D)),X=s(...D).lerp(s(...k),.5),lt=R(m,X.x,X.y,X.z,J,q.length(),G,nt);return lt.quaternion.setFromUnitVectors(rt,q.normalize()),lt}function vt(m,D,k,J,G=12,nt=7){let q=new cn(D.map(X=>s(...X)));return U(m,new Dn(q,G,k,nt,!1),J)}function _t(m,D,k,J,G){let nt=[],q=[],X=[];for(let xt=0;xt<=k;xt++)for(let yt=0;yt<=D;yt++){let bt=J(yt/D,xt/k);if(nt.push(...bt),q.push(yt/D,xt/k),!yt||!xt)continue;let wt=xt*(D+1)+yt;X.push(wt-D-2,wt-D-1,wt-1,wt-1,wt-D-1,wt)}let lt=new ee;return lt.setAttribute("position",new Gt(nt,3)),lt.setAttribute("uv",new Gt(q,2)),lt.setIndex(X),lt.computeVertexNormals(),U(m,lt,G)}function ft(m,D,k,J,G){let nt=r(m,D,k,J);for(let q=0;q<5;q++){let X=t*q/5,lt=K(nt,G*.56*e(X),G*.56*n(X),0,.295*G,.459*G,G*.125,g);lt.rotation.z=-X}K(nt,0,0,.136*G,G*.27,G*.27,G*.15,v)}function j(m,D,k,J,G,nt,q,X){let lt=r(m,D,k,J);R(lt,0,0,-.026,G+.092,nt+.078,.052,c),U(lt,new hn(G,nt),F,0,0,.002);for(let xt=0;xt<=q;xt++){let yt=xt===0||xt===q;R(lt,(xt/q-.5)*G,0,.021,yt?.048:xt%2?.021:.032,nt+.044,.031,yt?l:h)}for(let xt=0;xt<=X;xt++)R(lt,0,(xt/X-.5)*nt,.023,G+.059,xt===0||xt===X?.039:.018,.034,h);R(lt,0,-nt/2-.037,.044,G+.136,.056,.138,l),R(lt,0,nt/2+.049,.038,G+.135,.076,.095,l)}function st(m,D,k,J,G,nt){let q=r(m,D,k,J);R(q,0,0,-nt*.5,G+.08,.077,nt+.144,l),R(q,0,.046,-nt*.5,G+.087,.026,nt+.145,h);let X=Math.max(3,Math.round(G/.174));for(let lt=0;lt<=X;lt++){let xt=lt===0||lt===X;R(q,(lt/X-.5)*G,.184,0,xt?.072:.036,xt?.372:.26,xt?.072:.037,xt?l:h)}R(q,0,.293,0,G+.147,.056,.076,c),R(q,0,.326,0,G+.135,.018,.077,f);for(let lt of[-1,1])R(q,lt*G/2,.375,0,.077,.032,.077,g)}function Mt(m,D,k,J,G,nt){let q=r(o,0,J,k),X=nt?0:.674;if(R(q,0,G/2,X/2,m,G,D-X,u),X)for(let lt of[-1,1])R(q,lt*(m/2-.057),G/2,-(D-X)/2,.111,G,X+.008,u);for(let lt of[-1,1])for(let xt of[-1,1])R(q,lt*m*.5,G/2,xt*D*.5,.116,G+.061,.116,l),R(q,lt*m*.5,.11,xt*D*.5,.131,.094,.132,c);for(let lt=0;lt<4;lt++){if(lt===2&&!nt)continue;let xt=lt%2===1,yt=xt?D:m,bt=r(q,0,0,0,lt*i/2),wt=r(bt,0,0,(xt?m:D)/2);R(wt,0,.162,.018,yt,.335,.061,l),R(wt,0,.302,.046,yt,.042,.081,h),R(wt,0,G-.085,.05,yt+.191,.116,.157,c);let Et=Math.floor(yt/.269);for(let Nt=1;Nt<Et;Nt++)R(wt,yt*(Nt/Et-.5),.157,.062,.02,.24,.018,h);if(lt===0)for(let Nt of[-1,1]){let B=nt?1.042:.933,gt=yt/2-.132,I=(B+gt)*.5;j(wt,Nt*I,G*.586,.057,gt-B-.055,G*.544,nt?3:4,3),st(wt,Nt*I,.09,.231,gt-B+.012,.17),R(wt,Nt*B,G/2,.063,.108,G+.023,.118,l)}else{let Nt=xt?2:3;for(let B=0;B<Nt;B++){let gt=((B+.5)/Nt-.5)*yt;j(wt,gt,G*.556,.057,yt/Nt-.218,G*.563,xt?3:4,3),B&&R(wt,(B/Nt-.5)*yt,G/2,.061,.083,G,.087,l)}st(wt,0,.057,.199,yt-.06,.156)}}}R(o,0,.073,-.133,4.93,.146,2.615,x),R(o,0,.161,-.133,5.05,.071,2.712,d),R(o,0,.214,-.133,5.061,.073,2.744,c),Mt(4.84,2.502,-.13,.239,1.269,!1),Mt(4.19,2.027,-.211,1.734,1.109,!0),R(o,0,2.277,.838,1.918,1.264,.645,u),j(o,0,2.433,1.182,1.722,.752,8,3);for(let m of[-1,1]){let D=r(o,.97*m,2.393,.964,m*i/2);j(D,0,0,0,.249,.581,1,2),R(o,m*.95,2.319,1.153,.111,1.261,.126,l)}st(o,0,1.86,1.267,1.922,.219);function At(m,D,k,J,G,nt,q,X){let lt=J>.9?8:6,xt=Math.round(D/.175),yt=(B,gt,I=0)=>{let z=2*B-1,ot=Math.max(0,gt),tt=(.062+.033*J)*z**4*(1-.52*ot),pt=nt*(.6*ot+.4*ot*ot);return[(D+(k-D)*ot)*z/2,G+tt+pt+I,-gt*J]};_t(m,xt*4,lt,(B,gt)=>yt(B,gt,.024*(1+n(B*t*xt))),p);for(let B=1;B<=2;B++){let gt=.169*B;gt>1.085-q||_t(m,xt*4,1,(I,z)=>yt(I,gt+z*.018,.004+.024*(1+n(I*t*xt))),S)}_t(m,xt*4,1,(B,gt)=>yt(B,0,-.073*gt+.051*(.5+.5*n(B*t*xt))),C);let bt=(B,gt)=>Array.from({length:9},(I,z)=>yt(z/8,B,gt));vt(m,bt(.012,-.081),.056,c),vt(m,bt(.009,-.115),.023,h);for(let B=0;B<=xt;B++){let gt=B/xt,[I,z,ot]=yt(gt,0,.009),tt=it(m,I,z,ot+.012,.034,.034,.038,M,7);if(tt.rotation.x=i/2,B%2===0){let pt=yt(gt,.057,-.124),St=yt(gt,.443,-.146);at(m,pt,St,.067,.057,l),R(m,pt[0],pt[1],pt[2],.052,.05,.025,g)}}let wt=B=>q+.069*e(16*B+X)+.034*e(37*B+X)+.051*n(27*B),Et=Math.max(10,Math.round(D/.098)),Nt=(B,gt)=>{let I=Math.min(1.02,wt(B)),z=1.02-(1-gt)*I,ot=.026*n(14*B+X+z*3)*e(i*gt)+.012*n(47*B+X)*e(i*gt),tt=.057+.065*q+.019*e(24*B+z*4+X)+.011*n(z*13+B*35)+ot;return yt(B,z,Math.max(.081+.012*q,tt))};_t(m,Et,7,(B,gt)=>{if(gt<.285){let[I,z,ot]=Nt(B,0),tt=gt/.285*i/2;return[I,z-.109*(1-e(tt)),ot+.045*n(tt)]}return Nt(B,(gt-.285)/.715)},w);for(let B of[0,1])_t(m,6,2,(gt,I)=>{let z=Nt(B,gt);return[z[0]+(B-.5)*.046*e(I*i),z[1]-.139*I,z[2]]},w);if(D>2.88)for(let B of[-1,1]){let gt=.5+B*(.372+.062*e(D*1.37+X+B)),[I,z,ot]=yt(gt,0,.04),tt=.136+.052*n(4*X+B*3.47);for(let pt=0;pt<3;pt++){let St=tt*(.82+.25*e(pt*2.78+B)),Dt=I+B*(pt-1)*.056;it(m,Dt,z-St*.5-.028,ot+.025,.019+.003*pt,.003,St,y,6),K(m,Dt,z-.013,ot+.028,.037,.041,.044)}K(m,I,z+.022,ot-.076,.159,.048,.148),K(m,I+.089*B,z+.041,ot-.125,.144,.028,.132)}for(let B=1;B<Et;B+=2){let gt=B/Et,[I,z,ot]=Nt(gt,0),tt=.126+.028*(1+e(B*7.18+X));K(m,I,z-.049,ot-.019,tt,.068+.013*n(B),.134),q>.87&&ot>-.051&&B%5===1&&it(m,I,z-.136,ot+.044,.022,.003,.14+.041*e(B),y,6)}}let Tt=1.502;for(let m=0;m<4;m++){let D=m%2===1,k=r(o,0,0,-.149,m*i/2),J=r(k,0,0,D?2.749:1.607);At(J,D?3.214:5.498,D?1.952:4.13,D?.684:.631,Tt,.418,m===0?.342:.65,m*2.4);let G=r(k),nt=[D?1.607:2.749,Tt+.096,D?2.749:1.607],q=[D?.976:2.065,Tt+.488,D?2.065:.976];vt(G,[nt,[(nt[0]+q[0])/2,Tt+.234,(nt[2]+q[2])/2],q],.051,M,7),vt(G,[[nt[0],nt[1]+.046,nt[2]],[(nt[0]+q[0])/2,Tt+.315,(nt[2]+q[2])/2],[q[0],q[1]+.049,q[2]]],.062,w,8)}function Ot(m,D,k,J,G,nt,q=!0){let X=D/2,lt=k/2,xt=G-J;for(let wt of[-1,1]){let Et=r(m,wt*X,0,0,wt*i/2);At(Et,k,k,X,J,xt,nt,wt*5.8)}let yt=wt=>{let Et=2*wt-1;return[0,G+.047+.084*Et**6,lt*Et]},bt=Array.from({length:11},(wt,Et)=>yt(Et/10));vt(m,bt,.091,C,16,9),vt(m,bt.map(([wt,Et,Nt],B)=>[wt,Et+.081+.016*e(B*2.77),Nt]),.087,w,20,9);for(let wt of q?[-1,1]:[1]){let Et=r(m,0,0,lt*wt,wt===1?0:i),Nt=gt=>J+xt*(.6*gt+.4*gt*gt)+.075*(1-.51*gt);for(let gt of[-1,1]){_t(Et,8,1,(z,ot)=>[gt*X*(1-z),J-.087+ot*(Nt(z)-J+.06),-.203],u);let I=(z,ot)=>Array.from({length:9},(tt,pt)=>[gt*X*(1-pt/8),Nt(pt/8)+z,ot]);vt(Et,I(-.071,0),.073,l,12,8),vt(Et,I(-.105,.044),.031,h,12,7),vt(Et,I(.011,.012),.041,M,12,7),vt(Et,I(.078,.007),.068,w,12,8),R(Et,X*gt*.449,J+xt*.132,-.155,.069,xt*.413,.067,l),R(Et,gt*.784*X,J-.121,-.04,.073,.086,.156,h),R(Et,gt*.784*X,J-.121,.044,.044,.046,.018,v)}R(Et,0,J-.018,-.116,D*.927,.119,.14,l),R(Et,0,J+xt*.43,-.109,.113,xt*.849,.104,l),R(Et,0,J-.079,-.031,D*.842,.047,.045,h);let B=r(Et,0,G+.111,0);for(let[gt,I,z]of[[-.003,.114,C],[.058,.086,M],[.114,.058,g]]){let ot=it(B,0,0,gt,I,I,.095,z,14);ot.rotation.x=i/2}K(B,0,.119,-.028,.144,.085,.146),ft(Et,0,G-.179,.004,.112)}}Ot(r(o,0,0,-.252,i/2),2.64,4.974,2.827,3.471,.815),Ot(r(o,0,0,.525),2.42,1.711,2.916,3.652,.942,!0),Ot(r(o,0,0,1.448),2.594,.908,1.519,2.057,.973,!0);function le(m,D=o,k=1.116,J=1.838,G=1){let nt=r(D,m,k,J);nt.scale.setScalar(G),it(nt,0,.272,0,.012,.012,.19,c);let q=U(nt,new Ue(1,22,15),O);q.scale.set(.211,.235,.202),q.rotation.y=-.466*i;for(let X of[-1,1])it(nt,0,X*.221,0,.089,.089,.053,c),it(nt,0,X*.236,0,.091,.091,.012,g);for(let X=0;X<5;X++){let lt=X*t/5,xt=K(nt,.097*e(lt),.225,.097*n(lt),.039,.019,.078,_);xt.rotation.y=lt,xt.rotateX(.41)}it(nt,0,-.303,0,.013,.026,.102,b),K(nt,0,-.261,0,.023,.031,.023,v)}R(o,0,.208,1.39,1.964,.112,.761,h),R(o,0,.059,1.798,1.692,.118,.433,d),R(o,0,.164,1.693,1.636,.106,.394,u),U(o,new hn(1.708,1.191),F,0,.867,1.21),U(o,new hn(.821,.879),F,0,.734,1.352);let Xt=U(o,new hn(.852,.383),F,0,.272,1.513);Xt.rotation.x=-i/2,R(o,0,.716,1.357,.016,.772,.017,h),R(o,0,.507,1.358,.815,.016,.017,h),R(o,0,.716,1.214,.024,.98,.018,h),R(o,0,.437,1.216,1.694,.036,.031,h);for(let m of[-1,1]){j(o,m*.62,.913,1.328,.467,.932,3,4),R(o,m*.625,.386,1.394,.478,.249,.065,l);for(let D=-1;D<2;D++)R(o,m*.625+.145*D,.386,1.439,.031,.236,.034,h);R(o,m*.843,.871,1.655,.147,1.398,.146,l),R(o,m*.843,.22,1.655,.189,.175,.189,d),R(o,m*.843,1.411,1.655,.222,.151,.226,h),R(o,m*.843,.346,1.655,.16,.044,.16,g),at(o,[m*.84,1.184,1.615],[m*.603,1.499,1.615],.094,.105,l),R(o,m*.839,1.432,1.771,.09,.09,.045,v),le(m*1.059)}R(o,0,1.492,1.725,1.916,.119,.124,h),R(o,0,1.405,1.743,1.772,.035,.052,c);for(let m=0;m<3;m++){let D=[.403,.584,.403],k=[-.505,0,.505];for(let J of[-1,0,1])R(o,k[m]+D[m]*.379*J,1.378,1.767,.052,.085,.029,A)}for(let m of[-1,1]){for(let D=0;D<5;D++){let k=1.637+D*.147;K(o,m*k,.67,1.344,.131,.04+.018*e(D*3),.061),K(o,m*(k-.37),2.182,1.039,.116,.034+.011*n(D*2),.062)}for(let D=0;D<7;D++)K(o,m*2.615,.637,-1.24+.253*D,.07,.042+.018*e(D),.151)}let Pt=r(o,0,0,0,i),Jt=a(7940892,.27),Yt=a(2323056,.28,.18),ue=a(16772820,.57),Ne=a(2504812,.68),Ke=a(10004544,.23),Me=.314;R(Pt,0,.201,1.245,4.881,.131,.969,c),R(Pt,0,.127,1.59,4.852,.068,.245,x);for(let m=0;m<8;m++)R(Pt,0,.277,.785+.126*m,4.842,.065,.121,m%3?h:f);for(let m of[-2.27,-1.27,0,1.27,2.27])R(Pt,m,.102,1.608,.177,.194,.173,x),R(Pt,m,.192,1.671,.145,.127,.153,l),K(Pt,m,.191,1.757,.032,.032,.017,v);R(Pt,0,1.456,1.115,4.854,.095,.789,c);for(let m=0;m<15;m++)R(Pt,-2.259+.322*m,1.39,1.171,.07,.061,.889,h);R(Pt,0,1.385,1.495,4.837,.11,.087,l),R(Pt,0,1.316,1.516,4.823,.035,.048,f),j(Pt,0,.859,.734,1.952,.989,8,4);for(let m of[-1,1]){let D=m*1.717;j(Pt,D,.921,.731,1.142,.813,5,3),R(Pt,D,.393,.759,1.213,.183,.051,h),R(Pt,m*1.062,.853,.783,.114,1.119,.116,l),R(Pt,m*.036,.842,.803,.055,1.096,.051,l),R(Pt,m*.036,.782,.836,.018,.103,.012,v);for(let G of[1.371,2.304]){let nt=m*G;R(Pt,nt,.869,1.533,.112,1.106,.117,l);for(let[q,X]of[[.384,g],[1.264,h],[1.308,v]])R(Pt,nt,q,1.533,.128,.039,.136,X);at(Pt,[nt,1.173,1.535],[nt+(G<2?m:-m)*.232,1.392,1.535],.052,.063,h),R(Pt,nt,1.337,1.546,.197,.086,.177,h),K(Pt,nt,1.34,1.637,.029,.029,.015,v)}st(Pt,m*1.88,.303,1.668,.919,.177);for(let G=0;G<4;G++)K(Pt,m*(1.951+G*.103),.668,1.673,.118,.038,.063);le(m*1.825,Pt,1.062,1.576,.72);let k=r(Pt,m*2.048,.311,1.21);it(k,0,.12,0,.167,.104,.235,Yt,16),it(k,0,.214,0,.18,.18,.026,v,16),it(k,0,.232,0,.172,.166,.016,c,16);for(let G=0;G<8;G++){let nt=2.4*G,q=.105+G*.011,X=.345+.041*G,lt=q*e(nt),xt=q*n(nt);if(at(k,[0,.226,0],[lt,X,xt],.011,.012,h),K(k,lt*.9,X-.024,xt*.9,.049,.023,.103,_).rotation.set(-.33,nt,0),G%2){for(let bt=0;bt<5;bt++)K(k,lt+.035*e(bt*t/5),X+.04,xt+.035*n(bt*t/5),.032,.05,.033,b);K(k,lt,X+.08,xt,.026,.032,.026,v)}}let J=r(Pt,m*.987,Me,1.245,-m*.233);for(let G of[Ne,v,Ne]){let nt=G===v?.066:J.children.length===0?.038:.091;R(J,0,nt,0,.416,G===v?.012:.047,.422,G);for(let q of[-1,1])for(let X of[-1,1])it(J,.207*q,nt,.211*X,.029,.029,G===v?.014:.047,G,6)}K(J,0,.113,0,.208,.033,.205,A);for(let G of[-1,1])for(let nt of[-1,1])K(J,.188*G,.117,.189*nt,.013,.008,.013,g);R(J,0,.068,.222,.441,.069,.012,Ne),R(J,0,.067,.231,.442,.01,.009,v)}let me=r(Pt,0,Me,1.226);for(let m of[-.491,.491])for(let D of[-.151,.151]){let k=R(me,m,.106,D,.067,.21,.067,c);k.rotation.z=m*.236,R(me,m,.043,D,.075,.03,.075,g)}R(me,0,.193,0,1.043,.052,.367,l),R(me,0,.242,0,1.268,.064,.516,Jt),R(me,0,.271,0,1.263,.011,.511,g),R(me,0,.286,0,1.222,.023,.48,c);let Q=r(me,-.092,.297,-.062);it(Q,0,.013,0,.103,.081,.026,g,16),K(Q,0,.091,0,.155,.112,.139,Yt);for(let m of[.155,.171])it(Q,0,m,0,.121,.119,.012,m<.16?v:Yt,16);K(Q,0,.183,0,.113,.035,.106,Yt),K(Q,0,.225,0,.034,.025,.034,v),vt(Q,[[-.112,.098,0],[-.183,.145,0],[-.214,.213,0]],.033,Yt,8),it(Q,-.214,.215,0,.034,.031,.012,v),vt(Q,[[-.121,.128,-.032],[-.137,.261,-.042],[0,.321,-.06],[.137,.261,-.042],[.121,.128,-.032]],.015,g,16);for(let m of[-1,1]){let D=r(me,.433*m,.299,.038);it(D,0,.014,0,.116,.102,.022,Jt,16),it(D,0,.028,0,.109,.109,.008,v,16),it(D,0,.078,0,.076,.054,.092,ue,16),it(D,0,.123,0,.078,.078,.009,g,16),it(D,0,.128,0,.067,.067,.004,Ke,16),it(D,0,.062,0,.068,.064,.016,Yt,16)}let Oe=r(me,.185,.304,.083);it(Oe,0,.011,0,.131,.11,.031,ue,18);for(let m=0;m<3;m++)K(Oe,.077*e(m*t/3),.059,.072*n(m*t/3),.057,.047,.061,[ue,Ke,b][m]);let $t=r(Pt,0,2.845,1.328);$t.scale.setScalar(.782),R($t,0,.288,-.077,1.138,.661,.712,u),R($t,0,.042,.278,1.222,.078,.132,l),R($t,0,.607,.245,1.19,.089,.131,h);for(let m of[-1,1])R($t,m*.532,.324,.269,.099,.613,.115,l),R($t,m*.384,.311,.291,.034,.527,.052,h);U($t,new Os(.272,42),F,0,.325,.312),U($t,new Gn(.279,.029,7,44),c,0,.325,.325),U($t,new Gn(.245,.009,6,44),v,0,.325,.336);for(let m=-2;m<=2;m++){let D=2*Math.sqrt(.060024999999999995-(m*.088)**2);R($t,m*.088,.325,.337,.014,D,.019,h),m%2===0&&R($t,0,.325+m*.088,.34,D,.013,.018,h)}Ot(r(Pt,0,0,1.085),1.319,1.271,3.227,3.409,.913,!1);let N=r(o,-1.684,3.162,-.938);R(N,0,.053,0,.392,.427,.317,C),R(N,0,.243,0,.43,.064,.35,M);for(let m=0;m<5;m++)K(N,.142*n(t*m/5),.257,.128*e(t*m/5),.13,.047,.134);it(N,0,.443,0,.128,.159,.421,g,16);for(let m of[.323,.532,.646])it(N,0,m,0,.156,.162,.036,m===.532?v:C,16);it(N,0,.677,0,.116,.116,.085,c,16);for(let m=0;m<6;m++)it(N,.136*e(m*t/6),.697,.136*n(m*t/6),.013,.013,.101,v,7);it(N,0,.763,0,.119,.217,.079,M,16),it(N,0,.723,0,.217,.214,.027,g,16),K(N,0,.798,0,.236,.052,.236),K(N,.113,.782,.101,.097,.041,.099);for(let m=0;m<10;m++){let D=.229*n(m*t/10),k=.209*e(m*t/10);K(N,D,.036+.44*k,k,.125,.065,.103)}for(let m of[-1,1]){let D=r(o,2.414*m,0,-.226,m*i/2);for(let G of[0,1]){let nt=r(D,0,G?2.297:.94,G?-.295:.023),q=G?.84:1.012;nt.scale.setScalar(q);for(let lt=0;lt<4;lt++){let xt=R(nt,0,.312-lt*.083,.105,.317-lt*.019,.038,.148,lt%2?h:l);xt.rotation.z=.15*(lt%2)}let X=r(nt,0,-.066,.172);R(X,0,0,0,.222,.424,.068,c),R(X,0,0,.034,.201,.395,.024,g),R(X,0,0,.057,.18,.363,.026,b),ft(X,0,.027,.092,.083);for(let lt of[-1,1])K(X,0,lt*.151,.073,.019,.022,.019,v)}let k=r(o,m*2.298,3.103,-.252,m*i/2);for(let G=-2;G<=2;G++){let nt=.222*G,q=-.201,X=.208-.084*Math.abs(G);at(k,[nt-.105,q,0],[nt,X,.008],.021,.018,h),at(k,[nt,X,.008],[nt+.105,q,0],.021,.018,h)}for(let G of[.294,.318])vt(k,[[-.199,G-.306,.04],[-.13,G-.194,.04],[0,G-.14,.04],[.13,G-.194,.04],[.199,G-.306,.04]],.014,g,9);let J=r(D,-.98,.154,.096);for(let G=0;G<2;G++)for(let nt=0;nt<4-G;nt++){let q=(nt-(3-G)*.5)*.096,X=it(J,q,G*.079,0,.049,.052,.271,l,9);X.rotation.x=i/2;let lt=it(J,q,G*.079,.137,.041,.043,.006,f,9);lt.rotation.x=i/2}for(let G of[-1,1])R(J,G*.223,.042,.048,.041,.235,.172,c)}for(let m of[-1,1]){let D=r(o,m*.61,.272,1.598,m*.107);for(let k of[-1,1])R(D,k*.045,.012,0,.074,.022,.173,c),R(D,k*.045,.024,0,.067,.011,.162,f),vt(D,[[k*.045-.03,.034,-.017],[k*.045,.058,-.04],[k*.045+.03,.034,-.017]],.008,m===1?b:A,6,5)}return o}function Kd(){let i=Math.PI,t=2*i,e=Math.sin,n=Math.cos,s=new ae;s.name="Lanterns and winter breeze";let r=pa(768,336,(rt,at,vt)=>{let _t=rt.createLinearGradient(0,0,0,vt);_t.addColorStop(0,"#191e45"),_t.addColorStop(.52,"#292e65"),_t.addColorStop(1,"#1d2954"),rt.fillStyle=_t,rt.fillRect(0,0,at,vt),rt.strokeStyle="rgba(179,197,234,.24)",rt.lineWidth=2.4;for(let ft=0;ft<3;ft++)for(let j=-1;j<16;j++)for(let st of[8,15,22,29])rt.beginPath(),rt.arc((j+ft*.5)*59,314+ft*19,st,i,2*i),rt.stroke();rt.fillStyle="rgba(249,201,123,.62)";for(let ft of[5,214,222,546,554,760]){rt.fillRect(ft,0,2,vt);for(let j=0;j<26;j++)rt.fillRect(ft+3,13*j,1,7)}for(let ft=0;ft<at;ft++){let j=(n(.0474*ft)+1)*.045;rt.fillStyle="rgba(185,154,171,"+j+")",rt.fillRect(ft,0,1,vt)}rt.strokeStyle="#fff8e6",rt.fillStyle="#fff8e6",rt.lineCap="round",rt.lineWidth=15,rt.beginPath(),rt.moveTo(293,189),rt.bezierCurveTo(205,292,531,292,462,187),rt.bezierCurveTo(593,282,175,320,293,189),rt.fill();for(let ft=-1;ft<=1;ft++)rt.save(),rt.translate(381+ft*57,ft===0?-5:7),rt.beginPath(),rt.moveTo(9,63),rt.bezierCurveTo(-45,107,48,139,-3,199),rt.stroke(),rt.restore();rt.fillStyle="rgba(255,250,222,.38)",rt.fillRect(0,vt-11,at,2)}),o=new Ve({map:r,side:Fe}),a=[];for(let rt=0;rt<3;rt++){let at=[.403,.584,.403][rt],vt=[-.505,0,.505][rt],_t=new hn(at,.654,18,11),ft=_t.attributes.uv;for(let st=0;st<ft.count;st++)ft.setX(st,.5+(vt+(ft.getX(st)-.5)*at)/1.413);let j=new ne(_t,o);j.position.set(vt,1.032,1.766),j.frustumCulled=!1,_t.attributes.position.setUsage(Yr),s.add(j),a.push({p:_t.attributes.position,coords:_t.attributes.position.array.slice(),x:vt})}let c=[[-2.121,1.458,1.453],[2.121,1.458,1.453],[-1.788,2.767,1.047],[1.788,2.767,1.047],[-1.014,1.436,-1.723],[1.014,1.436,-1.723]],l=new Ie({vertexColors:!0,roughness:.32,metalness:.26});function h(rt,at=c.length,vt=l){let _t=[],ft=[];for(let[Mt,At,Tt,Ot=0,le=0]of rt){let Xt=Mt.attributes.position,Pt=Mt.index,Jt=new Ut(At);for(let Yt=0;Yt<(Pt?Pt.count:Xt.count);Yt++){let ue=Pt?Pt.getX(Yt):Yt;_t.push(le+Xt.getX(ue),Tt+Xt.getY(ue),Ot+Xt.getZ(ue)),ft.push(Jt.r,Jt.g,Jt.b)}Mt.dispose()}let j=new ee;j.setAttribute("position",new Gt(_t,3)),j.setAttribute("color",new Gt(ft,3)),j.computeVertexNormals();let st=new fi(j,vt,at);return st.instanceMatrix.setUsage(Yr),st.frustumCulled=!1,s.add(st),st}let f=15840872,u=11350821,d=[[0,0],[.036,-.005],[.056,-.023],[.067,-.066],[.071,-.093],[.079,-.104],[.064,-.104],[.044,-.052],[0,-.05]],x=h([[new Ln(.005,.006,.101,5),u,-.05],[new Ue(.018,8,6),f,-.087],[new Pi(d.map(rt=>new Ct(...rt)),15),2586237,-.096],[new Ln(.079,.079,.012,15),f,-.197],[new Ln(.058,.058,.009,15),16765060,-.123],[new Ue(.023,9,6),15508810,-.216]]),v=h([[new Ln(.004,.004,.076,5),u,-.032],[new an(.075,.172,.009),14241075,-.147],[new an(.064,.151,.011),16773044,-.147],[new an(.013,.068,.013),3490668,-.164],[new Ue(.018,8,5),u,-.098]]),g=new Ie({vertexColors:!0,roughness:.84}),p=(rt,at,vt)=>new Ue(1,14,10).scale(rt,at,vt),S=h([[p(.119,.112,.146),9262134,.137],[p(.107,.103,.117),16772302,.132,.043],[p(.071,.026,.127).rotateX(.272),4928040,.131,-.162],[p(.043,.076,.118).rotateX(.26),6700076,.139,-.036,.097],[p(.043,.076,.118).rotateX(.26),6700076,.139,-.036,-.097],[p(.029,.011,.073).rotateX(.251),16111524,.18,-.024,.12],[p(.029,.011,.073).rotateX(.251),16111524,.18,-.024,-.12],[p(.023,.013,.038),9259822,.016,.041,.046],[p(.023,.013,.038),9259822,.016,.041,-.046]],2,g),C=h([[p(.104,.091,.101),9914403,0],[p(.102,.074,.088),16774882,-.026,.023],[p(.076,.029,.023),4006940,-.003,.088],[p(.022,.024,.018),4859677,-.035,.071,.073],[p(.022,.024,.018),4859677,-.035,.071,-.073],[p(.015,.015,.014),2365723,.004,.092,.047],[p(.015,.015,.014),2365723,.004,.092,-.047],[new $i(.021,.059,8).rotateX(i/2),14258233,-.012,.125]],2,g),M=new de,w=new Ae,y=new Ae,A=new Ae;y.position.y=-.217;function _(rt){return pa(256,256,at=>{at.fillStyle=at.strokeStyle="#481f23",at.filter="blur(4px)";let vt=(_t,ft,j,st,Mt=0)=>{at.beginPath(),at.ellipse(_t,ft,j,st,Mt,0,t),at.fill()};rt==="cat"?(vt(124,203,55,66,-.31),vt(145,139,46,42),at.beginPath(),at.moveTo(103,133),at.lineTo(106,73),at.lineTo(145,117),at.lineTo(182,78),at.lineTo(190,133),at.fill(),at.lineWidth=18,at.lineCap="round",at.beginPath(),at.moveTo(95,236),at.bezierCurveTo(10,229,15,179,43,170),at.bezierCurveTo(63,159,71,181,54,193),at.stroke()):(vt(112,71,37,43),vt(79,38,24,22),vt(144,83,10,6,.3),vt(108,123,16,32),at.beginPath(),at.moveTo(36,252),at.quadraticCurveTo(37,121,96,118),at.lineTo(138,128),at.lineTo(177,185),at.lineTo(193,177),at.lineTo(208,227),at.lineTo(163,251),at.fill(),at.fillRect(151,166,89,9),vt(197,158,26,11),vt(198,145,17,6))})}let b=_("porter"),P=_("cat"),F=[];function O(rt,at,vt,_t,ft,j,st,Mt,At=!1){let Tt=new Ve({map:rt,transparent:!0,depthWrite:!1,opacity:.39}),Ot=new ne(new hn(ft,ft),Tt);Ot.position.set(at,vt,_t),Ot.rotation.y=At?i:0,s.add(Ot),F.push({shadow:Ot,map:rt,x:at,y:vt,height:ft,travel:j,period:st,offset:Mt})}O(b,0,2.363,1.186,.591,.522,15.8,3.6),O(P,-1.61,.885,1.181,.435,.164,12.5,2.3),O(b,0,2.335,-1.286,.522,.291,20.7,10.6,!0);let Y=[],U=[],H=[],Z=[];for(let rt=0;rt<21;rt++){let at=rt<13,vt=at?[-1.684,3.97,-.938]:[.092,.849,-1.16];for(let ft=0;ft<4;ft++)Y.push(...vt),U.push(ft===0||ft===3?0:1,ft>1?1:0),H.push(at?1:0,at?rt/13:(rt-13)/8,rt*2.39997);let _t=rt*4;Z.push(_t,_t+1,_t+2,_t,_t+2,_t+3)}let W=new ee;W.setAttribute("position",new Gt(Y,3)),W.setAttribute("uv",new Gt(U,2)),W.setAttribute("info",new Gt(H,3)),W.setIndex(Z);let ct=new Ee({transparent:!0,depthWrite:!1,uniforms:{clock:{value:0},dusk:{value:0}},vertexShader:`
      attribute vec3 info;
      uniform float clock;
      varying float alpha;
      varying vec2 p;
      varying float phase;
      void main(){
        p=uv*2.-1.;
        float age=fract(info.y+clock*mix(.443,.279,info.x));
        float reach=mix(.463,1.253,info.x);
        float wave=sin(clock*1.72+age*5.+info.z*.186);
        vec3 drift=vec3(reach*age*(wave*.122-.31*age),reach*age,.111*age*sin(age*6.+info.z));
        vec4 base=modelViewMatrix*vec4(position+drift,1.);
        float radius=(.104+.209*age)*mix(.37,1.,info.x);
        base.xy+=p*vec2(radius,radius*1.21);
        alpha=sin(age*3.14159)*mix(.56,.31,info.x);
        phase=info.z+clock*1.3;
        gl_Position=projectionMatrix*base;
      }
    `,fragmentShader:`
      varying vec2 p;
      varying float alpha,phase;
      uniform float dusk;
      void main(){
        vec2 q=p;
        q.x+=.105*sin(4.2*p.y+phase);
        float veil=1.-smoothstep(.057,.894,dot(q,q));
        gl_FragColor=vec4(mix(vec3(1.,.947,.868),vec3(.764,.781,.995),dusk),veil*alpha);
        #include <colorspace_fragment>
      }
    `}),R=new ne(W,ct);R.frustumCulled=!1,s.add(R);let K=pa(96,96,rt=>{let at=rt.createRadialGradient(48,48,0,48,48,48);at.addColorStop(0,"rgba(255,248,164,1)"),at.addColorStop(.41,"rgba(255,164,58,.53)"),at.addColorStop(1,"rgba(255,101,8,0)"),rt.fillStyle=at,rt.fillRect(0,0,96,96)}),it=new us({map:K,depthWrite:!1,transparent:!0});for(let rt of[-1,1])for(let at of[!0,!1]){let vt=new Fs(it);vt.position.set(rt*(at?1.825:1.059),at?1.062:1.116,at?-1.743:2.059),vt.scale.setScalar(at?.748:.944),s.add(vt)}return s.userData.tick=(rt,at=0,vt=0)=>{let _t=.44+.14*e(.91*rt)+.23*e(1.276*rt)+.39*at;ct.uniforms.clock.value=rt,ct.uniforms.dusk.value=vt,it.opacity=.088+.272*vt+.03*e(rt*2.714);for(let ft of F){let j=(rt+ft.offset)%ft.period/ft.period,st=ft.map===P,Mt=st?.63+.1*e(rt*2.11):Math.min(1,Math.max(0,Math.min(j,.71-j)*6.3));ft.shadow.material.opacity=(.41+.157*vt)*Mt;let At=1-Math.min(1,j/.71)*2;ft.shadow.position.x=ft.x+(st?.15*e(rt*.716):At)*ft.travel,ft.shadow.position.y=ft.y+(st?.007*e(1.86*rt):.012*e(7.17*rt)),ft.shadow.rotation.z=st?.073*e(rt*.97):.015*e(rt*7.17)}for(let ft=0;ft<c.length;ft++){let j=ft*.716,st=e(3.59*rt+j)+.41*n(5.12*rt+j);w.position.set(...c[ft]),w.rotation.set(.072*_t*n(rt*3.58+j),.267*e(rt*1.41+j),.186*st*_t),w.updateMatrix(),x.setMatrixAt(ft,w.matrix),y.rotation.set(.186*_t*e(4.214*rt+j),.328*e(rt*1.78+j),.331*_t*n(3.59*rt+j)),y.updateMatrix(),v.setMatrixAt(ft,M.multiplyMatrices(w.matrix,y.matrix))}v.instanceMatrix.needsUpdate=x.instanceMatrix.needsUpdate=!0;for(let ft=0;ft<2;ft++){let j=e(rt*3.67+ft*4);w.position.set(1.374+ft*.456,3.681+ft*.009+.002*j+.018*at,-.252),w.rotation.set(.032*j,ft?-.867:.806,0),w.updateMatrix(),S.setMatrixAt(ft,w.matrix),A.position.set(0,.232,.046),A.rotation.set(.073*e(3.64*rt+ft)+.278*Math.max(0,e(1.619*rt+ft*3))**12,.47*e(1.4*rt+ft*2),j*.066),A.updateMatrix(),C.setMatrixAt(ft,M.multiplyMatrices(w.matrix,A.matrix))}C.instanceMatrix.needsUpdate=S.instanceMatrix.needsUpdate=!0;for(let{p:ft,coords:j,x:st}of a){for(let Mt=0;Mt<ft.count;Mt++){let At=j[3*Mt],Tt=j[3*Mt+1],Ot=.5-Tt/.654,le=e(5.41*rt-4.3*(At+st)-Ot*1.557),Xt=e(2.11*rt-2*(At+st)),Pt=.015*n(31*(At+st)+.4*Ot*le),Jt=(.065+.11*_t*Xt+.042*_t*le)*Ot*Ot;ft.setXYZ(Mt,At+Ot*Ot*_t*.013*le,Tt+.66*Jt*Jt+.006*Ot*n(14*At),Pt+Jt)}ft.needsUpdate=!0}},s.userData.tick(0),s}var{sin:he,cos:nn,PI:Bi,exp:ro,abs:ao,max:Zs,min:ep}=Math,oo=Bi*2,Pe=(...i)=>new V(...i),ii=i=>new Ut(i),ga=i=>ep(1,Zs(0,i)),Rn=(i,t,e)=>Ge.smoothstep(e,i,t),bu=i=>()=>(i=Math.imul(i,1664525)+1013904223>>>0)/4294967296;function vi(i,t,e){let n=new ne(t,e);return n.castShadow=n.receiveShadow=!0,i.add(n),n}function Fc(i,t,e){let n=new ee;return n.setAttribute("position",new Gt(i,3)),t&&n.setAttribute("color",new Gt(t,3)),e&&n.setIndex(e),n.computeVertexNormals(),n}function Mu(i,t,e){let n=[],s=[],r=[];for(let o=0;o<=i;o++)for(let a=0;a<t;a++){let[c,l]=e(o/i,a*oo/t);if(n.push(...c.toArray()),s.push(...l.toArray()),o<i){let h=o*t+a,f=o*t+(a+1)%t;r.push(h,f,h+t,f,f+t,h+t)}}return Fc(n,s,r)}var G_=new Ue(1,12,8),H_=new Ue(1,8,5);function ni(i,t,e,n,s,r){let o=vi(i,n<.047?H_:G_,t);return o.position.copy(e),o.scale.set(n,s,r),o}function so(i,t,e=10,n=5){return new Dn(new cn(i),e,t,n,!1)}function Lc(i,t){let e=i.children.filter(s=>s.material===t);if(e.length<2)return;let n=e.map(s=>(s.updateMatrix(),s.geometry.clone().applyMatrix4(s.matrix)));i.remove(...e),vi(i,bs(n),t)}var Dc,W_=new ps({color:16757511,specular:16774331,shininess:34,emissive:5183232}),X_=new Ie({color:7557924}),q_=new Wo({vertexColors:!0,side:Fe});function Y_(){let i=bu(77),t=new Ue(.12,17,11),e=t.attributes.position;for(let a=0;a<e.count;a++){let{x:c,y:l,z:h}=Pe().fromBufferAttribute(e,a),f=Math.hypot(c,h),u=1+.012*he(78*c)*he(117*h)+.009*he(112*l);e.setXYZ(a,c*u,.858*l*u-(l>0?.021:.004)*ro(-f*f*880),h*u)}t.computeVertexNormals();let n=new Ln(.006,.009,.045,6);n.translate(0,.108,0);let s=[],r=[],o=[];for(let a=0;a<8;a++){let c=a/7,l=.034*he(Bi*c);for(let h=-1;h<2;h++){s.push(.113*c,.123+.029*he(2.5*c)-ao(h)*l*.42,h*l+.017*c),r.push(...ii(h===0?10796085:h<0?6723367:3442220).multiplyScalar(.9+.14*i()).toArray());let f=a*3+h+1;a<7&&h<1&&o.push(f,f+1,f+3,f+1,f+4,f+3)}}return[t,n,Fc(s,r,o)]}function Bc(){Dc??=Y_();let i=new ae;return vi(i,Dc[0],W_),vi(i,Dc[1],X_),vi(i,Dc[2],q_),i}var Su=new Ie({vertexColors:!0,roughness:.94,side:Fe});Su.onBeforeCompile=i=>{i.fragmentShader=i.fragmentShader.replace("#include <opaque_fragment>",`
    float fuzz=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    outgoingLight+=vec3(1.,.66,.37)*(.34*fuzz+.048)*(.69+.31*normal.y);
    #include <opaque_fragment>
  `)};var jd=new Ie({color:3611417,roughness:.82}),Z_=new ps({color:3217429,shininess:33,specular:4924433}),ma=new Ie({color:9719095,roughness:.96}),vu=new Ie({color:14851163,roughness:.89}),Qd=new Ie({color:16763275,roughness:.88}),Uc=new Ie({color:10970434,roughness:.95}),tp=new ps({color:16771793,specular:16776703,shininess:24}),Nc=[[-.18,.327,.41,-.071],[0,.461,.495,-.049],[.16,.47,.483,-.023],[.32,.444,.445,.002],[.48,.407,.404,.009],[.6,.366,.348,.004],[.688,.29,.279,-.004],[.74,.192,.194,-.007],[.765,.106,.101,0],[.778,.001,.001,0]];function yu(i){let t=0;for(;t<Nc.length-2&&i>Nc[t+1][0];)t++;let e=Nc[t],n=Nc[t+1],s=ga((i-e[0])/(n[0]-e[0])),r=o=>Ge.lerp(e[o],n[o],s);return[r(1),r(2),r(3)]}function np(i=0){let t=new ae,e=new ae;t.add(e);let n=bu(2409+i),s=i!==0,r=ii([14852451,13470029,16039805][i]),o=ii(16767648),a=ii(i===2?12286033:10049600),c=ii(16768431),l=s?.923:1;function h(A,_){let[b,P,F]=yu(_),O=b*he(A),Y=Rn(.54,.95,nn(A)),U=ro(-((_-.396)**4)/.00185),H=F+P*nn(A)+(.15*U+.059)*Y*l;return Pe(O,_,H)}let f=(A,_)=>h(Math.asin(A/yu(_)[0]),_);function u(A,_){let[b]=yu(_),P=b*he(A),F=Rn(.69,.96,nn(A)),O=r.clone().lerp(o,.22*Rn(.27,.78,_));O.lerp(c,F*.93*(1-Rn(.255,.393,_))),O.lerp(a,F*ro(-((P/.188)**4)-((_-.46)/.148)**2)*.99),O.lerp(ii(16086621),.54*ro(-((ao(P)-.287)**2+(_-.396)**2)*196)*Rn(.43,.67,nn(A)));let Y=s?1:1-.31*ro(-((.778-_)*49));return O.multiplyScalar(Y*(.61+.39*Rn(-.055,.18,_))*(.94+.092*n()))}let d=Mu(35,64,(A,_)=>{let b=-.18+.958*he(A*Bi/2);return[h(_,b),u(_,b)]});vi(e,d,Su);let x=[],v=[],g=[];function p(A,_,b,P,F,O){let Y=_.clone().cross(P).normalize().multiplyScalar(O);for(let U=-1;U<=1;U++){let H=U===0?b:A.clone().addScaledVector(Y,-U);x.push(...H.toArray()),g.push(...P.toArray()),v.push(...F.clone().multiplyScalar(U===0?1.34:.92).toArray())}}for(let A=0;A<1560;A++){let _=(n()-.5)*oo,b=.023+n()*.746;if(ao(_)<.97&&b<.643)continue;let P=h(_,b),F=h(_+.015,b).sub(P),O=h(_,b+.003).sub(P),Y=F.clone().cross(O).normalize(),H=F.normalize().multiplyScalar(Math.sign(_)*(.32+n()*.35)).addScaledVector(O.normalize(),-.57-n()*.6).normalize(),Z=.018+n()*.042,W=P.clone().addScaledVector(H,Z).addScaledVector(Y,.009+n()*.019),ct=u(_,b).lerp(o,.38*n()).multiplyScalar(.88+.32*n());p(P.clone().addScaledVector(Y,-.002),H,W,Y,ct,.003+n()*.0055)}let S=Fc(x,v);S.setAttribute("normal",new Gt(g,3)),vi(e,S,Su);let C=[],M=[],w=[];for(let A of[-1,1]){let _=Pe(.292*A,.673,-.099),b=new ae;e.add(b),b.position.copy(_),b.rotation.y=A*.63,b.rotation.z=-A*.46,M.push(b),ni(b,vu,Pe(0,.047,0),.076,.091,.048),ni(b,ma,Pe(0,.05,.024),.053,.062,.032),ni(b,Qd,Pe(-A*.018,.009,.043),.041,.021,.016);let P=[[],[]];for(let Z=0;Z<=6;Z++){let W=Z/3-1,ct=A*((s?.285:.3)+W*(s?.048:.052));for(let R=0;R<=1;R++){let K=.522-W*.026+(.006+.035*R)*(1-W*W);P[R].push(f(ct,K).add(Pe(.002*A,0,.004)))}}let F=so(P[0],.0134);F.morphAttributes.position=[so(P[1],.0142).attributes.position],C.push(vi(e,F,jd));let O=f(A*.068,.492);ni(e,Z_,O,.039,.017,.013).rotation.set(-.46,A*.19,A*.48,"YXZ");let U=[];for(let Z=0;Z<=8;Z++){let W=Z/8;U.push(f(A*.126*W,.326-.034*he(Bi*W*.82)).add(Pe(0,0,.003)))}vi(e,so(U,.0058),jd);for(let Z=0;Z<3;Z++){let W=f(A*(.109+.031*(Z%2)),.365+.031*Z);ni(e,ma,W,.005,.005,.005)}for(let Z=0;Z<2;Z++){let W=f(A*.148,.382+.041*Z),ct=Pe(A*(.331+Z*.017),.357+Z*.071,W.z+.036);vi(e,so([W,Pe(A*.22,.38+.046*Z,W.z+.042),ct],.0029,6),ma)}let H=new ae;t.add(H),w.push(H),ni(H,Uc,Pe(0,.013,0),.079,.138,.072),i===1&&A===-1&&ni(H,Uc,Pe(.006,-.079,-.077),.079,.093,.127);for(let Z=-1;Z<=1;Z++)ni(H,Uc,Pe(.043*Z,.116-.012*ao(Z),.014),.035,.047,.051);Lc(H,Uc)}vi(e,so(Array.from({length:7},(A,_)=>f(0,.321+_*.0209).add(Pe(0,0,.003))),.0036),ma);let y;if(i===0)y=Bc(),y.position.set(.014,.861,-.014),y.rotation.y=-.25,e.add(y);else{for(let A=0;A<3;A++){let _=ni(e,A?vu:Qd,Pe((A-1)*.043,.779,-.008),.014,A===1?.058:.046,.021);_.rotation.z=(1-A)*.58+(i===2?.39:-.31),_.rotation.x=-.65}e.scale.set(1.02,.96,.964)}for(let[A,_]of[[1.02,.396],[-1.22,.19],[1.28,.446]])ni(e,tp,h(A,_).add(Pe(.003,0,.004)),.007,.013,.008);return Lc(e,ma),Lc(e,tp),s&&Lc(e,vu),t.userData.tick=(A,_=0)=>{let b=A+i*2.75,P=1-ga(_),F=Rn(0,.11,P)*(1-Rn(.56,1,P)),O=_*he(P*Bi*5),Y=i===1?F:0,U=i===2?F*he(Bi*P*7):0;if(y){let H=ga((P-.077)/.487),Z=4*H*(1-H);y.position.set(.014+.034*he(H*oo),.861+.311*Z+.021*Zs(0,O),-.014),y.rotation.z=.064*he(A*1.7)+Z*.43*he(H*oo),y.rotation.y=-.25+oo*H}e.rotation.z=.022*he(b*.93)+.136*Y-.126*U+.052*O,e.rotation.x=.028*nn(b*1.07)-.106*F+.075*O,e.rotation.y=.033*he(b*.91)-.175*Y+.226*U,e.position.y=.008*he(b*1.6)+.034*O;for(let H=0;H<2;H++){let Z=2*H-1,W=H===0?Y:0;C[H].morphTargetInfluences[0]=F,M[H].rotation.z=-Z*(.46+.072*he(b*2)+F*.38*nn(P*Bi*10+H)),M[H].rotation.x=-.106+.21*Zs(0,nn(b*2.45+H*2))**18;let ct=w[H];ct.position.set(Z*(.266+.115*W),-.055+.23*W+.086*F+.072*U*Z,.383+.045*W),ct.rotation.z=-Z*(.14+W*(.76+.61*he(P*Bi*7))),ct.rotation.x=.36-.4*W+.69*U*Z}},t.userData.tick(0),t}function ip(){let i=new ae,t=new ae,e=bu(7209);i.add(t);let n={value:0},s={value:0},r=`
    uniform float pulse, time;
    vec3 swim(vec3 p) {
      float tail=1.-smoothstep(-1.64,.15,p.x);
      p.y+=tail*((.158+.095*pulse)*sin(time*2.1+p.x*1.4)+.16*pulse*sin(pulse*13.));
      p.z+=tail*.061*cos(2.1*time+p.x*1.4);
      return p;
    }
  `,o=new Ee({uniforms:{pulse:n,time:s},vertexColors:!0,transparent:!0,opacity:.9,side:Li,vertexShader:r+`
      varying vec3 N,V,C;
      void main(){
        N=normalize(normalMatrix*normal);
        vec4 p=modelViewMatrix*vec4(swim(position),1.);
        V=-p.xyz;
        C=color;
        gl_Position=projectionMatrix*p;
      }`,fragmentShader:`
      varying vec3 N,V,C;
      uniform float pulse;
      void main() {
        vec3 n=normalize(N);
        float f=1.-clamp(dot(n,normalize(V)),0.,1.);
        float rim=pow(f,2.4);
        vec3 milk=C*(.82+.27*n.y)+vec3(.13,.065,.126);
        vec3 tint=mix(milk,vec3(1.55,1.29,1.),.84*rim);
        gl_FragColor=vec4(tint+vec3(.13,.12,.13)*pulse,.747+.253*f);
        #include <colorspace_fragment>
      }`}),a=o.clone();a.uniforms=o.uniforms,a.fragmentShader=`
    varying vec3 N,V,C;
    void main(){
      float a=abs(dot(normalize(N),normalize(V)));
      gl_FragColor=vec4(1.,.67,.51,.26*(1.-smoothstep(.1,.75,a)));
    }`,a.side=un,a.blending=Un,a.depthWrite=!1,a.vertexShader=a.vertexShader.replace("swim(position)","swim(position+normal*.057)");function c(R,K=t){let it=new ne(R,o),rt=new ne(R,a);it.renderOrder=R===u?2:3,rt.renderOrder=1,K.add(it,rt)}let l=new cn([[-1.27,.149,.064],[-1.08,.004,.107],[-.7,-.147,.226],[-.24,-.143,.398],[.22,-.048,.552],[.72,.159,.57],[1.21,.353,.446],[1.54,.454,.241],[1.69,.493,.002]].map(R=>Pe(...R)));function h(R,K){let it=l.getPoint(R);return Pe(it.x,it.y+it.z*nn(K),it.z*he(K)*.884)}let f=R=>2.31-.96*Rn(.565,.96,R),u=Mu(59,36,(R,K)=>{let it=nn(K)-nn(f(R)),rt=ii(12692983).lerp(ii(15984639),Zs(0,nn(K))**2),at=ro(-((nn(K)-.29)**2)*21)*Rn(.17,.36,R)*(1-Rn(.56,.78,R));return rt.lerp(ii(10414847),at*(.24+.18*nn(29*R+3*ao(he(K))))),rt.lerp(ii(16768977),Rn(.35,.52,R)*(1-Rn(-.06,.025,it))),[h(R,K),rt]});c(u);function d(R,K,it,rt=t){let at=new cn(R.map(_t=>Pe(..._t))),vt=Mu(19,12,(_t,ft)=>{let j=at.getTangent(_t),st=j.clone().cross(it).normalize(),Mt=j.clone().cross(st),At=K*Zs(.018,he(_t*Bi)**.744*(1.21-.48*_t));return[at.getPoint(_t).addScaledVector(st,At*nn(ft)).addScaledVector(Mt,At*.261*he(ft)),ii(14074367).lerp(ii(16772056),ep(1,_t*.77+.35*ao(nn(ft))))]});c(vt,rt)}let x=new Ve({color:16774873,transparent:!0}),v=new ps({color:5585749,transparent:!0,specular:16777215,shininess:24}),g=[],p=[],S=[];for(let R of[-1,1]){let K=new ae,it=new ae;K.position.set(.725,.067,.32*R),it.position.copy(K.position).negate(),K.add(it),t.add(K),g.push(K),d([[.725,.067,.32*R],[.445,-.243,.627*R],[.011,-.602,.88*R],[-.27,-.73,.941*R]],.151,Pe(0,0,1),it),d([[-1.11,.095,.018*R],[-1.305,.24,.284*R],[-1.507,.288,.523*R],[-1.684,.218,.695*R]],.146,Pe(0,1,0));let rt=new ae;rt.position.copy(h(.684,1.43*R)),t.add(rt),S.push(rt),ni(rt,v,Pe(),.055,.056,.046).renderOrder=5,ni(rt,x,Pe(-.014,.017,.041*R),.014,.014,.014).renderOrder=6;for(let at=0;at<5;at++){let vt=[];for(let _t=0;_t<29;_t++){let ft=_t/28,j=.45+.548*ft,st=(f(j)+at*.168*(1-.3*ft))*R,Mt=h(j,st);Mt.y+=nn(st)*.002,Mt.z+=he(st)*.003,vt.push(Mt)}p.push(so(vt,at===0?.012:.007,38,4))}}let C=x.clone();C.onBeforeCompile=R=>{Object.assign(R.uniforms,{pulse:n,time:s}),R.vertexShader=r+R.vertexShader.replace("#include <begin_vertex>","vec3 transformed=swim(position);")};let M=new ne(bs(p),C);M.renderOrder=4,t.add(M);let w=[],y=[];function A(R,K){w.push(...R.toArray()),y.push(K)}for(let R=0;R<127;R++){let K=.155+e()*.755,it=(e()-.5)*3.33,rt=h(K,it);rt.y+=.024*nn(it),rt.z+=.026*he(it),A(rt,.013+.048*e()**4)}function _(R,K){let it=K*.92,rt=.1+.29*R;return Pe(-.28-2.32*he(R*2.85)-.16*R+.074*he(it+8*R),-.31-2.86*R*R+.19*he(5*R+it)*rt-.13*he(R*3.7),-.15+.29*nn(it+5*R)+.09*he(it))}for(let R=0;R<3;R++){let K=[],it=[],rt=[];for(let _t=0;_t<=68;_t++){let ft=_t/68,j=_(ft,R),st=_(ft+.002,R).sub(j).normalize(),Mt=Pe(-st.y,st.x,0).multiplyScalar(.06+.14*he(Bi*ft));K.push(...j.clone().sub(Mt).toArray(),...j.clone().add(Mt).toArray()),it.push(0,ft,R,1,ft,R);let At=2*_t;_t&&rt.push(At-2,At-1,At,At-1,At+1,At)}let at=new Ee({uniforms:{time:s,pulse:n},side:Fe,depthWrite:!1,transparent:!0,vertexColors:!0,blending:Un,forceSinglePass:!0,vertexShader:`
        varying vec3 q;
        uniform float time;
        void main(){
          vec3 p=position;q=color;
          p.x+=q.y*.13*sin(time+q.y*5.);
          p.y+=.06*sin(time*1.8+q.z+q.y*7.);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,fragmentShader:`
        varying vec3 q;uniform float time,pulse;
        void main(){
          float d=abs(2.*q.x-1.);
          float a=(.23*exp(-d*d*4.5)+.48*exp(-d*28.))*(.84+.15*cos(q.y*9.-time*2.)+pulse);
          gl_FragColor=vec4(1.,.83,.75,a*smoothstep(0.,.16,q.y)*(1.-smoothstep(.47,1.,q.y)));
        }`}),vt=new ne(Fc(K,it,rt),at);vt.renderOrder=3,t.add(vt)}for(let R=0;R<139;R++){let K=e()*.97;A(_(K,R%3).add(Pe((e()-.5)*.47,(e()-.5)*.4,(e()-.5)*.4)),(.024+.07*e()**6)*(1-K*.71))}let b=new ee;b.setAttribute("position",new Gt(w,3)),b.setAttribute("scale",new Gt(y,1));let P=new Ee({uniforms:{pulse:n,time:s},depthWrite:!1,transparent:!0,blending:Un,vertexShader:r+`
      attribute float scale;
      varying float twinkle;
      void main(){
        gl_Position=projectionMatrix*modelViewMatrix*vec4(swim(position),1.);
        twinkle=.75+.25*cos(time*2.4+position.y*41.+position.x*13.);
        gl_PointSize=max(1.5,scale*145.*twinkle*(1.+pulse));
      }`,fragmentShader:`
      varying float twinkle;
      void main(){
        vec2 p=abs(gl_PointCoord*2.-1.);
        float d=length(p);
        float flare=max(0.,1.-d)*(1.-smoothstep(.01,.19,min(p.x,p.y)));
        gl_FragColor=vec4(1.,.91,.72,twinkle*(exp(-d*d*6.)+flare));
      }`}),F=new Ii(b,P);F.renderOrder=4,t.add(F);let O=[],Y=[],U=[],H=new ee;for(let R=0;R<72;R++){let K=R%2?1:-1;O.push(K,.54+.29*e(),(e()-.5)*.4,e()*.315),Y.push(0,0,0),U.push(.021+.049*e()**3)}let Z=new Gt(Y,3).setUsage(Yr);H.setAttribute("position",Z),H.setAttribute("scale",new Gt(U,1));let W=P.clone();W.uniforms=P.uniforms,W.vertexShader=W.vertexShader.replace("swim(position)","position");let ct=new Ii(H,W);return ct.frustumCulled=!1,ct.renderOrder=5,t.add(ct),i.userData.tick=(R,K=0)=>{let it=1-ga(K),rt=Rn(0,.19,it)*(1-Rn(.32,.98,it));s.value=R,n.value=rt,t.rotation.z=.245*rt-.077*he(it*oo)*rt,t.rotation.x=.057*he(R*1.23)-.204*rt,t.position.y=.194*rt;let at=Zs(0,nn(R*1.56))**110;for(let vt=0;vt<2;vt++)g[vt].rotation.x=(1-2*vt)*(.074*he(1.8*R+vt*.2)+rt*(.37+.25*he(it*12.7))),S[vt].scale.y=1-.83*Zs(at,rt);if(ct.visible=it>.085&&it<.938,!!ct.visible){for(let vt=0;vt<O.length;vt+=4){let _t=(it-.085-O[vt+3])/.538,ft=ga(_t),j=4*ft*(1-ft);_t<=0||_t>=1?Z.setXYZ(vt/4,.735,.31,0):Z.setXYZ(vt/4,.735+.74*O[vt]*ft**1.47,.693+j*O[vt+1],O[vt+2]*ft)}Z.needsUpdate=!0}},i.userData.tick(0),i}function sp(i,t){for(let e of i){let n=new Map;for(let s of e.children.slice()){if(!s.isMesh||s.isInstancedMesh||!s.material.isMeshStandardMaterial)continue;let r=s.material,o=n.get(r)||[];s.updateMatrix();let a=s.geometry.index?s.geometry.toNonIndexed():s.geometry.clone();a.applyMatrix4(s.matrix),o.push(a),n.set(r,o),e.remove(s)}for(let[s,r]of n){let o=new ne(r.length===1?r[0]:t(r),s);o.receiveShadow=!0,e.add(o)}}}function rp({read:i,getPosition:t,setView:e,choose:n,turn:s,back:r,serve:o,update:a,tip:c,waterNames:l}){let h=0,f=0,u=null,d=0,x=$("#hands"),v=$("#handle"),g=$("#inset");function p(){let[y,A,_,b]=i();b[h]||(h=b.findIndex(Y=>Y));let P=y.temps.every((Y,U)=>Y===_[U]);g.innerHTML=l().map((Y,U)=>button("valve"+U,"<small>"+Y+"</small><strong>"+y.temps[U]+"\xB0 <em>\u2192 "+_[U]+"\xB0</em></strong>","pin"+(y.temps[U]===_[U]?" match":"")+(h===U?" chosen":""))).join("")+button("cold","\u2212"+(b[h]||""),"adjust",T("Send heat","\u9001\u51FA\u70ED\u91CF","\u71B1\u3092\u9001\u308B"))+button("heat","+"+(b[h]||""),"adjust",T("Borrow heat","\u501F\u5165\u70ED\u91CF","\u71B1\u3092\u53D7\u3051\u53D6\u308B"));let F=T("Drag the wheel or use \xB1","\u5DE6\u53F3\u62D6\u52A8\u624B\u8F6E\uFF0C\u6216\u70B9 \xB1","\u30CF\u30F3\u30C9\u30EB\u3092\u5DE6\u53F3\u306B\u30C9\u30E9\u30C3\u30B0"),O=T("Tap a bath","\u8F7B\u70B9\u9009\u62E9\u6C64\u6C60","\u6E6F\u3092\u9078\u629E");$("#instructions").innerHTML="<strong>"+O+"\u3000\xB7\u3000"+y.steps+"</strong><span>"+F+"</span>",v.setAttribute("aria-label",F),$("#switches").innerHTML=button("backStep","\u21B6","round",T("Undo","\u64A4\u9500","\u623B\u3059"))+button("tip","?","round",T("Hint","\u63D0\u793A","\u30D2\u30F3\u30C8"))+button("exitDial",P?T("Finish","\u5B8C\u6210","\u5B8C\u4E86"):T("Menu","\u9762\u677F","\u4E00\u89A7"),P?"task":""),$("[data-a=backStep]").disabled=!y.undo.length,S()}function S(){if(!x.hidden)for(let y=0;y<4;y++){let[A,_,b]=t(y),P=Math.max(28,b*1.09),F=(O,Y=0)=>{O.style.left=A+Y+"px",O.style.top=_+"px"};y===3?(F(v),v.style.width=v.style.height=P*2+"px",F($("[data-a=cold]"),-P-36),F($("[data-a=heat]"),P+36)):F($("[data-a=valve"+y+"]"))}}function C(){let[,y,A,_]=i();h=_.findIndex(b=>b),e(),x.hidden=!1,$("#app").classList.add("direct"),p()}function M(){x.hidden=!0,u=null,$("#app").classList.remove("direct"),a()}function w(y){if(y==="hands")return C(),!0;if(x.hidden)return!1;if(y.startsWith("valve")){let A=+y.at(-1);if(!i()[3][A])return toast(T("This valve is sealed.","\u8FD9\u4E2A\u9600\u95E8\u5C01\u4F4F\u4E86\u3002","\u3053\u3053\u306F\u9589\u3058\u3066\u3044\u307E\u3059\u3002"))||!0;h=A,n(A)}if((y==="heat"||y==="cold")&&s(h,y==="heat"?1:-1),y==="backStep"&&r(),y==="tip"&&c(),y==="exitDial"){let[A,,_]=i();return M(),o(A.temps.every((b,P)=>b===_[P])),!0}return p(),!0}return v.onpointerdown=y=>{y.preventDefault(),v.setPointerCapture(y.pointerId),u=y.pointerId,d=y.clientX,f=0},v.onpointermove=y=>{if(u!==y.pointerId)return;let A=Math.trunc((y.clientX-d)/28);if(A!==f){let _=Math.sign(A-f),b=Math.min(4,Math.abs(A-f));for(let P=0;P<b;P++)s(h,_);f=A,p()}},v.onlostpointercapture=v.onpointercancel=v.onpointerup=()=>u=null,v.onkeydown=y=>{["ArrowRight","ArrowLeft","+","-","Enter"," "].includes(y.key)&&(y.preventDefault(),y.stopPropagation(),w(y.key==="-"||y.key==="ArrowLeft"?"cold":"heat"))},document.addEventListener("keydown",y=>{x.hidden||y.key==="Escape"&&(M(),o(!1))}),{handle:w,place:S,active:()=>!x.hidden}}var{sin:xa,cos:Oc}=Math,J_=`
uniform sampler2D backgroundArt;
uniform float time,blue,aspect,festival;
varying vec2 uv0;
float dotHash(vec2 q){vec3 v=fract(vec3(q.xyx)*vec3(.1117,.1037,.0984));v+=dot(v,v.zxy+33.17);return fract((v.x+v.y)*v.z);}
void main(){
 vec2 uv=uv0-.5;vec2 px=vec2(uv.x*aspect,uv.y);
 float fit=aspect*.5628;
 vec2 st=vec2(uv.x*min(1.,fit),-uv.y/max(1.,fit))+.5;
 st.x+=.0019*sin(st.y*16.+time*.041);
 vec3 art=texture2D(backgroundArt,st).rgb;
 vec3 sun=mix(art,vec3(1.,.9,.86),.068);
 float d=uv.y+.5;
 vec3 midnight=mix(vec3(.216,.209,.414),vec3(.055,.084,.275),smoothstep(.45,.93,d));
 midnight+=vec3(.048,.155,.323)*pow(art.b,3.0);
 float mount=clamp(art.r*.65+art.g*.35,0.,1.);
 vec3 silk=mix(vec3(.091,.094,.254),vec3(.655,.573,.856),mount*mount);
 float horizon=1.-smoothstep(.44,.6,d);
 vec3 sky=mix(midnight,silk*.78,horizon);
 sky+=vec3(.127,.095,.064)*exp(-abs(uv.y+.076)*10.);
 vec2 moon=px-vec2(.329*aspect,aspect>1.15?.234:.251);
 float r=length(moon);
 vec3 disk=vec3(1.,.934,.798);
 float mr=min(.049,.065*aspect);
 sky+=exp(-max(0.,r-mr)*15.)*vec3(.34,.276,.184);
 sky=mix(sky,disk,1.-smoothstep(mr-.002,mr,r));
 vec2 field=px*29.,cell=floor(field);float h=dotHash(cell),phase=dotHash(cell+17.);
 float sDist=distance(fract(field),vec2(.14)+vec2(h,phase)*.72);
 float ice=1.-smoothstep(0.,.044+.04*h,sDist);
 sky+=step(.73,h)*ice*(.5+.36*sin(phase*73.+time*1.48))*smoothstep(.51,.77,d);
 float hue=.55+.45*sin(px.x*4.+time*.4);
 float u=uv.y-.252-.074*cos(px.x*6.+time*.26)-.052*sin(px.x*2.-time*.25);
 float ribbon=exp(-abs(u)*mix(27.,6.,smoothstep(-.01,.02,u)))*(.77+.12*sin(px.x*176.+time*.55)+.09*sin(px.x*74.-time*.6));
 sky+=festival*ribbon*mix(vec3(.14,.22,.32),vec3(.05,.33,.24),hue);
 gl_FragColor=vec4(mix(sun,sky,blue),1.);
}
`;function op(i,t,e,n){let s={backgroundArt:{value:t},time:{value:0},blue:{value:0},aspect:{value:1},festival:{value:0}},r=new ne(new hn(2,2),new Ee({uniforms:s,depthWrite:!1,depthTest:!1,vertexShader:"varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,.99999,1.);}",fragmentShader:J_}));r.frustumCulled=!1,r.renderOrder=-110,i.add(r);let o=new Pi([[.053,-.13],[.081,-.107],[.112,.076],[.096,.128],[0,.14]].map(u=>new Ct(...u)),9),a=[];for(let u=0;u<o.attributes.position.count;u++){let d=o.attributes.position.getY(u),x=new Ut(d<-.11||d>.113?13388326:d<0?16755518:16771998);a.push(...x.toArray())}o.setAttribute("color",new Gt(a,3));let c=new fi(o,new Ve({vertexColors:!0,side:Fe}),27);c.frustumCulled=!1,i.add(c);let l=new fi(new hn(1.04,1.04),new Ve({color:16742692,transparent:!0,map:e,depthWrite:!1,opacity:.48,blending:Un}),c.count);l.frustumCulled=!1,i.add(l);let h=new Ae,f=Array.from({length:c.count},(u,d)=>[d*2.399,7.8+n()*3.49,n()*.026+.016,n(),.56+n()*.8]);return(u,d,x,v,g)=>{s.time.value=u,s.blue.value=d,s.aspect.value=x,s.festival.value=v?1:0,(c.visible=l.visible=!!v)&&(f.forEach(([p,S,C,M,w],y)=>{let A=(M+u*C)%1,_=p+u*.031;h.position.set(xa(_)*S+.3*xa(y+u*.53),-3.1+A*12.2,Oc(_)*S),h.rotation.set(.14*xa(y+u*.5),.4*u,.16*Oc(y+u*.66)),h.scale.setScalar(w*Math.min(1,6*A,5*(1-A))),h.updateMatrix(),c.setMatrixAt(y,h.matrix),h.quaternion.copy(g.quaternion),h.updateMatrix(),l.setMatrixAt(y,h.matrix)}),c.instanceMatrix.needsUpdate=l.instanceMatrix.needsUpdate=!0)}}function ap(i){let t=new cn(Array.from({length:12},(r,o)=>{let a=o/11;return new V(-1.44,1.469-a*a*.808,1.929+a*.771)})),e=new ne(new Dn(t,28,.143,20,!1),new Ee({uniforms:{age:{value:0},night:{value:0}},transparent:!0,depthWrite:!1,side:Fe,vertexShader:`varying vec2 st;varying vec3 n;uniform float age;void main(){
   st=uv;n=normalMatrix*normal;
   float s=uv.x;
   vec3 p=position+normal*(.013*sin(14.*s-6.*age+uv.y*12.566)-s*.042+s*s*s*s*.062);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,fragmentShader:`varying vec2 st;varying vec3 n;uniform float age,night;
  void main(){
   float side=pow(1.-abs(normalize(n).z),2.);
   float beam=sin(69.115*st.y+1.41*sin(13.*st.x-age*4.+st.y*37.7)+.32*sin(24.*st.x-6.*age));
   float high=pow(max(0.,beam),8.);
   vec3 color=mix(vec3(.21,.72,.74),vec3(1.,.98,.85),high+side*.86);
   color*=mix(vec3(1.),vec3(.53,.62,1.),night);
   gl_FragColor=vec4(color,clamp(.28+side*.75+high*.49,.0,1.));
   #include <colorspace_fragment>
  }`}));i.add(e);let n=new fi(new Ue(1,6,4),new Ve({color:15925247,transparent:!0,opacity:.85,depthWrite:!1}),68);n.frustumCulled=!1,n.renderOrder=1,i.add(n);let s=new Ae;return(r,o)=>{e.material.uniforms.age.value=r,e.material.uniforms.night.value=o,n.material.opacity=.92-.3*o;for(let a=0;a<n.count;a++){let c=(r*(1.58+.088*(a%7))+a*.618)%1,l=a*2.399,h=.011+.003*(a%8);if(a<39){let f=.096+c*(.095+.038*(a%9));s.position.set(-1.44+f*xa(l),.742+c*(1-c)*(.38+.094*(a%9)),2.657+f*Oc(l)),s.scale.set(h,h*(1.14+Math.abs(c-.5)*2.5),h)}else s.position.copy(t.getPointAt(c)),s.position.x+=.14*xa(l),s.position.y+=.144*Oc(l),s.quaternion.setFromUnitVectors(new V(0,1,0),t.getTangentAt(c)),s.scale.set(h*.42,.044,h*.42);s.updateMatrix(),n.setMatrixAt(a,s.matrix)}n.instanceMatrix.needsUpdate=!0}}var lp=(...i)=>new V(...i),$_=`
uniform sampler2D swell,flux,mirror;
uniform float age,blue,radius,warm,rush;
uniform int spring;
uniform vec3 tone;
uniform vec4 guests[3];
uniform vec2 fruit[6];
uniform vec3 tap;
varying vec3 p;
varying vec2 projection;
vec3 field(sampler2D src,vec2 p,float t){
 float frame=mod(t,64.),j=floor(frame),k=mod(j+1.,64.);
 vec2 uv=(4.+376.*fract(p))/384.;
 vec2 a=vec2(mod(j,8.),floor(j*.125)),b=vec2(mod(k,8.),floor(k*.125));
 return mix(texture2D(src,(uv+a)*.125).rgb,texture2D(src,(uv+b)*.125).rgb,fract(frame));
}
float swellRing(vec2 q,float t,float speed,float rate){
 float d=length(q);
 return sin(rate*d-t*speed)*exp(-d*2.2);
}
void main(){
 vec2 q=p.xz;
 float tm=age*9.8;
 float d=length(q)/radius;
 float border=1.-smoothstep(0.,.066,1.-d);
 vec3 ripple=field(swell,q*.275+vec2(age*.012,.032),tm);
 vec2 sl=(ripple.xy-.5);
 float ripples=.0,shadow=.0,foam=.0;
 for(int a=0;a<3;a++){
   vec4 animal=guests[a];
   vec2 diff=q-animal.xy;float dst=abs(length(diff)-animal.z);
   float side=cos(dst*33.-age*3.2+float(a));
   sl+=normalize(diff+.0001)*side*.095*exp(-dst*3.);
   ripples+=smoothstep(.91,1.,side)*exp(-dst*5.);
   shadow+=.53*exp(-pow(length(diff)/max(.03,animal.z*1.13),2.));
   foam+=.53*exp(-dst*25.);
 }
 for(int a=0;a<6;a++){
   vec2 diff=q-fruit[a];
   float dst=length(diff);
   shadow+=.42*exp(-dst*8.);
   ripples+=smoothstep(.92,1.,cos(dst*41.-age*3.+float(a)))*exp(-abs(dst-.14)*8.)*.72;
 }
 vec2 touch=q-tap.xy;float waveFront=length(touch)-tap.z*1.3;
 float wave=exp(-abs(waveFront)*5.4)*max(0.,1.-tap.z/2.);
 sl+=normalize(touch+.0001)*wave*cos(waveFront*37.)*.32;
 ripples+=wave*smoothstep(.46,1.,sin(waveFront*37.));
 if(spring==0){
   vec2 fall=q-vec2(.93,-.385);float rad=length(fall);
   sl+=normalize(fall+.0001)*swellRing(fall,age,9.,34.)*.36;
   foam+=smoothstep(.0,.56,.51-rad+ripple.z*.12)*(.35+abs(sl.x+sl.y)*2.8);
   ripples+=smoothstep(.79,1.,sin(rad*33.-age*9.))*exp(-rad*1.9);
 }
 vec3 n=normalize(vec3(sl.x*.95,1.,sl.y*.95));
 vec3 vista=normalize(vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z));
 float f=pow(1.-clamp(dot(n,vista),.0,1.),3.);
 vec3 refractNet=field(flux,q*.307+sl*.058,tm);
 float photons=dot(refractNet,vec3(.37,.83,1.35));
 float gleam=smoothstep(1.54,2.63,photons);
 vec3 shade=mix(tone*.51,tone*1.07,d*.73+.17*ripple.z);
 vec3 light=mix(vec3(.84,.84,1.),vec3(.23,.36,.64),blue);
 shade*=mix(vec3(1.),vec3(.19,.37,.56),blue);
 shade+=light*(.116*gleam+.038*photons*photons);
 vec3 reflected=reflect(-vista,n);
 vec3 sky=mix(vec3(1.,.71,.68),vec3(.49,.79,1.),smoothstep(0.,.7,reflected.y));
 sky*=mix(vec3(1.),vec3(.26,.24,.48),blue);
 vec3 color=mix(shade,sky,.096+.41*f);
 color*=1.-min(.71,shadow);
 vec4 image=texture2D(mirror,projection+sl*.045);
 color=mix(color,image.rgb*.88,clamp(image.a*.77,.0,.71));
 vec2 az=normalize(reflected.xz+vec2(.001));
 float lamp=pow(max(0.,dot(az,normalize(vec2(-.24,-1.)))),65.);
 lamp+=pow(max(0.,dot(az,normalize(vec2(.65,-1.)))),43.);
 color+=vec3(1.,.53,.15)*(.04+.31*blue)*lamp;
 float glint=pow(max(0.,dot(reflected,normalize(vec3(-.32,.53,-.86)))),85.);
 glint+=pow(max(0.,dot(reflected,normalize(vec3(.39,.63,-.81)))),161.);
 color+=vec3(1.,.93,.65)*glint*(1.7-blue*.89);
 color=mix(color,light*.91+vec3(.14,.2,.18),clamp(.38*ripples+foam*.8+border*.81,0.,1.));
 color+=warm*vec3(.093,.038,.01);
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
}`,K_=`
attribute vec4 trail;
attribute vec3 anchor;
varying vec2 plane;
varying float opacity,grainID;
uniform float age,night;
uniform vec3 heat;
void main(){
 float i=trail.w;
 float f=fract(age*trail.z+trail.x);
 float t=age*.8+i;
 float gust=.15+.32*sin(age*.42+anchor.y);
 vec3 center=anchor+vec3(f*gust+sin(t)*.092,.12+f*(1.38+.41*trail.y),sin(t*1.3)*.12);
 vec4 q=viewMatrix*vec4(center,1.);
 q.xy+=vec2(position.x*(.44+f*.85),position.y*(.49+f*.73))*(.83+trail.y*.54);
 float hot=dot(heat,vec3(float(i<14.),float(i>=14.&&i<23.),float(i>=23.)));
 gl_Position=projectionMatrix*q;
 plane=uv;opacity=sin(3.1415926*f)*(.154+.078*hot+.02*night);
 grainID=i;
}`,j_=`
varying vec2 plane;
varying float opacity,grainID;
uniform float age,night;
float cloud(vec2 co){
 vec2 i=floor(co),f=fract(co);f=f*f*(3.-2.*f);
 vec4 a=fract(sin(dot(i,vec2(127.1,311.7))+vec4(0.,127.1,311.7,438.8))*41416.357);
 return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);
}
void main(){
 vec2 q=plane*2.-1.;
 vec2 pos=vec2(q.x+q.y*.3,q.y*.77-age*.28)+grainID;
 float a=cloud(pos*2.1),b=cloud(pos*4.3+a),c=cloud(pos*8.+b);
 q.x+=(a-.5)*.24;
 float dist=1.-dot(q,q);
 float alpha=smoothstep(0.,.86,dist)*max(.0,.65*a+.63*b+.49*c-.3);
 gl_FragColor=vec4(mix(vec3(1.,.94,.92),vec3(.8,.82,1.),night),opacity*alpha*1.71);
 #include <colorspace_fragment>
}`;function Q_(i,t,e){let n=new $o().copy(new hn(1.65,1.48)),s=[],r=[];for(let c=0;c<32;c++){let l=c<14?0:c<23?1:2,[h,f,u,d]=i[l],x=2.4*c,v=d*(.51+e()*.31);s.push(h+v*Math.sin(x),f,u+v*Math.cos(x)),r.push(e(),e(),.164+.09*e(),c)}n.instanceCount=32,n.setAttribute("anchor",new Ji(new Float32Array(s),3)),n.setAttribute("trail",new Ji(new Float32Array(r),4));let o=new Ee({uniforms:{age:{value:0},heat:{value:lp(0,0,0)},night:{value:0}},vertexShader:K_,fragmentShader:j_,transparent:!0,depthWrite:!1}),a=new ne(n,o);return a.frustumCulled=!1,a.renderOrder=3,t.add(a),o.uniforms}function cp(i,t,e,n,s,r,o,a){let c=Q_(i,t,a),l=new xn(512,256),h=[],f=new Ns,u=[],d=new de().makeScale(1,-1,1);for(let[p,S]of r.entries()){let C=i[p][1];for(let M of S)M.traverse(w=>{if(!w.isMesh||!w.material.color||w.material.transparent||w.geometry.attributes.position.count<50)return;let y=new Ve({color:w.material.color.clone(),vertexColors:w.material.vertexColors}),A=new ne(w.geometry,y);A.matrixAutoUpdate=!1,A.frustumCulled=!1,f.add(A),u.push({animal:M,child:w,copy:A,height:C})})}i.forEach(([p,S,C,M],w)=>{let y=new Os(M-.098,96);y.rotateX(-Math.PI*.5);let A={age:{value:0},blue:{value:0},warm:{value:0},radius:{value:M-.098},spring:{value:w},tone:{value:new Ut},swell:{value:e.swell},flux:{value:e.flux},mirror:{value:l.texture},guests:{value:Array.from({length:3},()=>new Re(80,80,.1,0))},fruit:{value:Array.from({length:6},()=>new Ct(70,70))},tap:{value:lp(0,0,4)}},_=new Ee({uniforms:A,vertexShader:`varying vec3 p;varying vec2 projection;
    void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);projection=.5+.5*gl_Position.xy;}`,fragmentShader:$_}),b=new ne(y,_);b.position.set(p,S,C),t.add(b),h.push({u:A,x:p,y:S,z:C,i:w,fruits:o.filter(P=>P.i===w)})});let x=-10,v=new V(20,25,40),g=0;return{splash(p,S){if(p<0||p>=3)return;let C=h[p];C.u.tap.value.set(S?S.x-C.x:.12,S?S.z-C.z:.21,0)},tick(p,S,C,M){if(c.age.value=S,c.night.value=C,c.heat.value.set(...M.temps.map(y=>Ge.clamp((y-36)/6,0,1.5))),v.distanceToSquared(s.position)>.002||Math.abs(g-s.top)>.01||S-x>.082||M.joy>.2){x=S,v.copy(s.position),g=s.top;for(let y of r)for(let A of y)A.updateMatrixWorld(!0);for(let{animal:y,child:A,copy:_,height:b}of u)_.visible=y.visible&&A.visible,_.visible&&(d.elements[13]=2*b,_.matrix.multiplyMatrices(d,A.matrixWorld),_.matrixWorldNeedsUpdate=!0);n.setRenderTarget(l),n.render(f,s),n.setRenderTarget(null)}for(let{u:y,x:A,z:_,i:b,fruits:P}of h)y.age.value=S+b*2.57,y.blue.value=C,y.warm.value=(M.temps[b]-39)*.083,y.tap.value.z+=M.quiet?4:p,y.tone.value.set(b===0?3194817:b===1?5557678:4437720),r[b].forEach((F,O)=>y.guests.value[O].set(F.visible?F.position.x-A:80,F.position.z-_,b===0?O?.356:.556:.418,0)),P.forEach(({o:F},O)=>y.fruit.value[O].set(F.position.x-A,F.position.z-_))}}}var{sin:Ye,cos:Js,PI:ws,abs:Tu,exp:wu}=Math,Ks=(...i)=>new V(...i),ts=Ge.smoothstep,$s=16775663,Au=16772318,Eu=3744043,Cu=new Ut(11969730),hp=new Ut(16745065),tv=(i,t)=>i.set($s).lerp(Cu,.47*(1-ts(t.y,-.09,.139)));function ev(i,t){let e=ei(),n=new Ue(1,26,22),s=n.attributes.position,r=[];for(let a=0;a<s.count;a++){let c=s.getX(a),l=s.getZ(a),h=(s.getY(a)+1)*.5,f=(c/.72)**2+((h-.557)/.401)**2,u=l>0?1-ts(f,.38,1.04):0;r.push(u),s.setXYZ(a,c*(.087+.041*h)+t*(.04*Ye(ws*h)-.059*h**4),-.073+.768*h,l*.078-.033*u-.068*Ye(ws*h)+.029*h**4)}n.computeVertexNormals();let o=0;if(e.put(n,(a,c)=>{a.set($s).lerp(hp,.82*r[o++]),a.lerp(Cu,.21*(1-ts(c.y,-.02,.22)))}),t===1){e.put(new Gn(.084,.014,5,17).rotateX(ws/2).scale(1,.95,.65),11615287,.014,.136,-.032);for(let h=0;h<2;h++){let f=.16+h*.88;e.oval(h?2647117:4428150,.014+.103*Js(f),.136+.103*Ye(f),.054-.017,.071,.034,.022,f),e.strand(9812861,[Ks(.014,.136,.054),Ks(.014+.09*Js(f),.136+.09*Ye(f),.054+.007),Ks(.014+.149*Js(f),.136+.149*Ye(f),.054-.003)],.003,5)}for(let h=0;h<5;h++){let f=h*2*ws/5;e.oval(h%2?13049395:14955323,.014+.052*Js(f),.136+.052*Ye(f),.054,.054,.046,.037,f),e.oval(16762732,.014+.019*Js(f),.136+.019*Ye(f),.054+.034,.011,.011,.011,0,0,7,4)}e.oval(16290350,.014,.136,.054+.036,.018,.019,.014)}return e.knit(i,t*.153,.235,-.063)}function up(){let i=new ae,t=ei(),e=ei();t.oval(tv,0,.019,-.049,.347,.351,.348,0,0,23,14),t.oval(Au,0,.072,.185,.252,.259,.134,0,0,18,10),t.oval($s,.125,.087,-.362,.127,.131,.129,0,0,15,9);let n=t.knit(i),s=new ae;s.position.set(0,.543,.026),n.add(s);let r=new Ue(1,48,26),o=r.attributes.position;function a(x,v,g){return g+.038*ts(g,.19,.32)*wu(-((v+.06)**2+x*x)*53)}function c(x,v){let g=v/.341,p=.356*Math.sqrt(Math.max(0,1-g*g-(x/(.417*(1-.176*g)))**2));return a(x,v,p)}for(let x=0;x<o.count;x++){let v=.417*o.getX(x)*(1-.176*o.getY(x)),g=.341*o.getY(x),p=.356*o.getZ(x);o.setXYZ(x,v,g,a(v,g,p))}r.computeVertexNormals(),e.put(r,(x,v)=>{x.set($s).lerp(Cu,.29*(1-ts(v.y,-.309,-.16))),v.z>0&&x.lerp(hp,.84*wu(-((Tu(v.x)-.252)**2*108+(v.y+.065)**2*252))),x.multiplyScalar(1-.16*ts(v.y,.22,.341)*wu(-v.z*v.z*64))});let l=[],h=[],f=[];for(let x of[-1,1]){let S=function(M,w,y,A){let _=[];for(let b=0;b<9;b++){let P=b/8,F=x*(M+(w-M)*P),O=y(P);_.push(Ks(F,O,c(F,O)+.004))}e.strand(Eu,_,A)};l.push(ev(s,x));let v=ei(),g=c(x*.18,.03);v.oval(Eu,0,0,0,.044,.054,.025,0,0,14,10),v.oval(8011830,0,-.024,.015,.027,.017,.009),v.oval($s,-.01,.017,.021,.013,.014,.007),v.oval($s,.014,-.008,.023,.005,.005,.004,0,0,6,4);let p=v.knit(s,x*.18,.03,g+.001);p.rotation.y=x*.42,h.push(p),S(.138,.225,M=>.018+.021*Ye(M*ws),.009),S(0,.059,M=>-.075-.021*Ye(ws*M),.0064);for(let M=0;M<3;M++){let w=x*(.225+.03*M),y=-.062-.006*M;e.oval(15692894,w,y,c(w,y)+.005,.006,.014,.006,-x*.34,x*.55,7,5)}let C=ei();C.oval(Au,0,-.081,-.041,.088,.145,.078,-x*.14,0,13,8),C.oval($s,0,.012,.003,.098,.104,.091,0,0,15,10);for(let M=-1;M<2;M++)C.oval(Au,M*.046,.061-.014*Tu(M),.057,.033,.044,.034,-M*.19);for(let M of[-1,1])C.oval(14196364,.022*M,.057,.088,.003,.019,.003,-M*.12,0,6,4);f.push(C.knit(n))}e.strand(Eu,[Ks(0,-.075,c(0,-.075)),Ks(0,-.057,c(0,-.057)+.005),Ks(0,-.044,c(0,-.044))],.006,4),e.knit(s);let u=ei();u.oval(10042691,0,0,0,.031,.019,.017,0,0,12,7),u.oval(16757400,-.007,.007,.013,.011,.005,.005);let d=u.knit(s,0,-.046,c(0,-.046)+.009);return i.userData.tick=(x,v=0)=>{let g=1-v,p=ts(g,0,.22)*(1-ts(g,.65,.93)),S=v*Ye(g*ws*5),C=1-ts(Tu((x+1.3)%4.7-2.1),.014,.109);n.position.y=.008*Ye(x*1.6)-.025*v+.034*S,s.rotation.x=-.12+.034*Ye(x*1.35)-.11*p,s.rotation.y=.081*Ye(x*.94)+.098*S,s.rotation.z=.044*Ye(x*1.57)-.178*p+.06*S,d.position.y=-.046+.005*Ye(x*19)*Math.max(0,Js(x*2.7))**5+.009*S;for(let M=0;M<2;M++){let w=M*2-1,y=Math.max(0,Ye(x*1.17+3*M))**23;l[M].rotation.z=-w*(.196+M*.125+.064*Ye(x*1.49+M)+.203*y+.433*p+.21*v*Ye(g*ws*6+M*.72)),l[M].rotation.x=-.091+.096*Js(x*1.29+M*3)-.182*y+.211*S,l[M].rotation.y=w*(.161+.051*Ye(x*1.41+M)),h[M].scale.y=Math.max(.014,1-Math.max(C,p)),h[M].visible=h[M].scale.y>.18;let A=f[M];A.position.set(w*(.211-.049*p),.075+.29*p+.01*Ye(x*1.57+M)+.026*S,.276+.098*p),A.rotation.z=w*(.235+.24*p+.066*S),A.rotation.x=.42-.23*p}},i.userData.tick(0),i}var{sin:zc,cos:_a,PI:lo}=Math,Ru=2*lo;var kc=[[-4.94,1.12,-.07,-.4],[1.51,.64,-5.84,lo],[3.05,.09,4.14,.32]];function fp({put:i,stat:t,live:e,box:n,oval:s,cyl:r,ring:o,m:a,material:c,pipe:l,circle:h,snow:f,bronze:u,gold:d,pools:x,wheel:v}){let w=c(16301931,.67),y=(U,H,Z,W=t,ct=0)=>{let R=i(new ae,U,H,Z,W);return R.rotation.y=ct,R},A=(U,H,Z,W,ct,R,K=48)=>a(new Pi(H.map(it=>new Ct(...it)),K),R,Z,W,ct,U);function _(U,H,Z,W,ct,R,K,it,rt=0){return n(H,Z,W,ct,R,K,it,rt,U,!0)}function b(U,H,Z,W,ct,R){return s(H,Z,W,ct,ct,ct*.7,R,U)}function P(U,H,Z,W,ct){let R=y(U,H,Z),K=Math.round(W*18),it=[12943945,14721120,14192973,15115618,12547394,14125640,16037487];r(0,-.46,0,W,.66,6894368,R,96);let rt=new Pi([[W-.107,-.54],[W-.107,.048],[W-.096,.085],[W-.067,.104],[W+.084,.104],[W+.116,.083],[W+.12,.05],[W+.1,-.63],[W+.09,-.68],[W-.073,-.68],[W-.107,-.54]].reverse().map(st=>new Ct(...st)),4,-lo/K*.983,Ru/K*.983);h(K,(st,Mt,At,Tt)=>{let Ot=a(rt,it[(Tt*3+ct*2+Math.floor(Tt/3))%7],0,0,0,R);if(Ot.rotation.y=At,!(Tt%3))for(let le of[-.175,-.55]){let Xt=b(R,st*(W+.159),le,Mt*(W+.159),.032,w);Xt.rotation.y=At}});for(let st of[-.175,-.55]){A(R,[[W+.1,st-.043],[W+.152,st-.035],[W+.152,st+.035],[W+.116,st+.043]],0,0,0,u,108);for(let Mt of[-1,1])o(0,st+.03*Mt,0,W+.152,.009,w,R)}o(0,.036,0,W-.106,.013,15975306,R);let at=y(0,-.362,0,R,[-.11,-.67,.56][ct]);at.translateZ(W+.124),_(at,0,0,0,.574,.328,.043,w),_(at,0,0,.024,.518,.28,.03,[2255213,2111059,11744290][ct]);for(let st of[-1,1])b(at,.22*st,0,.046,.018,d);for(let st=0;st<5;st++){let Mt=st*Ru/5,At=s(zc(Mt)*.062,_a(Mt)*.062,.049,.032,.046,.014,16771258,at);At.rotation.z=-Mt}b(at,0,0,.06,.024,w);let vt=[-1.99,2.13,1.78][ct],_t=y(0,.152,0,R,vt);_t.translateZ(W+.03);for(let st=-2;st<=2;st++)n(st*.157,0,0,.151,.066,.57,st%2?12481856:14653787,0,_t);for(let st of[-1,1])n(0,-.047,.174*st,.71,.058,.057,6632993,0,_t);let ft=y(-.175,.035,.04,_t);A(ft,[[.002,0],[.135,0],[.175,.207],[.151,.216],[.119,.041],[.002,.041]],0,0,0,16172932,20);for(let st of[.042,.144])o(0,st,0,.138+st*.19,.011,u,ft);r(0,.151,0,.137,.01,7060664,ft,24);let j=_(ft,-.173,.241,-.012,.433,.03,.048,16572595);j.rotation.z=-.18,_(_t,.161,.091,.048,.294,.117,.385,16774373),_(_t,.183,.168,-.01,.247,.077,.284,16773096);for(let st of[.13,.171])n(.161,.154,st,.29,.008,.019,2255213,0,_t);for(let st=0;st<7;st++){let Mt=(ct===1?-.3:2.47)+st*.128,At=s(zc(Mt)*W,.1,_a(Mt)*W,.21,.052+.024*_a(st*1.83),.116,f,R,1);At.rotation.y=Mt}}x.forEach(([U,H,Z,W],ct)=>P(U,H,Z,W,ct));let F=(U,H)=>{let Z=[],W=[];for(let K=0;K<U;K++)for(let it=0;it<3;it++){let rt=(K+(H?.5:0))*Ru/U,at=.267-it*.073;for(let vt=0;vt<=12;vt++){let _t=lo*vt/12,ft=rt+_a(_t)*at/6.5,j=-1.244+H*.21+zc(_t)*at,st=Z.length/3;for(let[Mt,At]of[[-.022,0],[0,.031],[.022,0]]){let Tt=6.474+At;Z.push(zc(ft)*Tt,j+Mt,_a(ft)*Tt)}if(vt)for(let Mt=0;Mt<2;Mt++){let At=st+Mt;W.push(At-3,At-2,At,At,At-2,At+1)}}}let ct=new ee;ct.setAttribute("position",new Gt(Z,3)),ct.setIndex(W),ct.computeVertexNormals();let R=c(H?13862743:14983276);R.side=Fe,a(ct,R,0,0,0)};F(68,0),F(68,1);let O=[];for(let[U,H,Z,W,ct]of[[-1.52,-.39,6.43,.49,-1],[1.52,-.39,6.43,.49,-1],[-2.2,-.4,6.17,.284,1.75],[2.2,-.4,6.17,.284,1.75]]){let R=y(U,H,Z,e,Math.atan2(U,Z));O.push([R,ct]),r(0,0,0,W,.105,w,R,34),r(0,.07,0,W*.61,.068,u,R,24),r(0,.117,0,.093,.038,d,R,8),h(W>.4?24:14,(K,it,rt)=>n(W*K,0,W*it,.068,.102,.113,d,rt,R))}for(let U of[-1,1]){let H=y(1.09*U,-.91,6.42,t,U*.175);_(H,0,0,0,.36,1.01,.19,u);for(let Z of[-.36,.36])b(H,0,Z,.123,.069,w)}for(let U of[.292,.747,.978])o(0,0,.216,U,.019,w,v,!0);r(0,0,.386,.155,.11,w,v,8).rotation.x=lo*.5,r(0,0,.46,.09,.037,2255213,v,16).rotation.x=lo*.5;for(let U=0;U<2;U++)o(.68,-.53,.39+U*.06,.129,.018,w,v,!0);return{bells:kc.map(([U,H,Z,W],ct)=>{let R=y(U,H,Z,t,W),K=[2719114,6900625,13321521][ct],it=ct===2?-1:1;_(R,-.44*it,.738,0,.083,1.66,.086,6632993),ct===1&&(_(R,-.44,-.14,0,.208,.419,.211,u),s(-.44,.062,0,.17,.067,.151,f,R)),_(R,-.179*it,1.43,0,.868,.082,.09,u);let rt=n(-.27*it,1.248,0,.071,.459,.064,6632993,0,R);rt.rotation.z=-.77*it;for(let _t of[.362,1.332,1.511])r(-.44*it,_t,0,.068,.067,w,R,10);s(-.21*it,1.497,0,.479,.062,.092,f,R);let at=y(U,H+1.407,Z,e,W);r(0,-.096,0,.012,.194,u,at,6),A(at,[[.207,-.429],[.194,-.32],[.166,-.228],[.093,-.172],[.001,-.141]],0,0,0,c(K,.22),26);for(let[_t,ft]of[[-.429,.21],[-.254,.151],[-.174,.096]])o(0,_t,0,ft,.017,w,at);h(9,(_t,ft)=>s(_t*.188,-.335,ft*.188,.026,.029,.027,16771258,at)),r(0,-.554,0,.009,.225,u,at,6),s(0,-.512,0,.059,.064,.059,w,at);let vt=y(0,-.63,0,at);_(vt,0,-.162,0,.152,.353,.017,16771258);for(let _t of[-1,1])for(let ft=0;ft<=ct;ft++)n(0,-.113-.059*ft,.012*_t,.078,.024,.005,K,0,vt);return{tag:vt,tether:at}}),gears:O}}var{sin:Vc,cos:co}=Math;async function dp(){let i=new qo().setCrossOrigin("anonymous"),[t,e,n,s]=await Promise.all(["light","swell","flux","sky"].map(async r=>{let o=await i.loadAsync(r+".webp");return o.flipY=!1,o.generateMipmaps=!1,o.minFilter=je,o}));return{field:t,swell:e,flux:n,art:s}}var nv=`
varying vec3 vHouseP;
uniform sampler2D chamber;
uniform float blueHour;
uniform float flicker;
vec3 gatherField(vec3 p) {
  vec3 q=clamp((p+vec3(8.,4.,8.))*16.,vec3(.5),vec3(255.5,191.45,255.5));
  float l=floor(q.y-.5);
  vec2 uv=q.xz/256.;
  vec2 a=vec2(mod(l,16.),floor(l/16.));
  vec2 b=vec2(mod(l+1.,16.),floor((l+1.)/16.));
  vec2 uvScale=vec2(.0625,.08333333333);
  return mix(texture2D(chamber,(a+uv)*uvScale).rgb,texture2D(chamber,(b+uv)*uvScale).rgb,q.y-.5-l);
}
float woodHash(vec2 p){
 vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
float valueNoise(vec2 p){
 vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(woodHash(a),woodHash(a+vec2(1.,0.)),b.x),
            mix(woodHash(a+vec2(0.,1.)),woodHash(a+vec2(1.,1.)),b.x),b.y);
}
`,iv=`
// Warm bounced light beneath the eaves and cool occlusion in the snow.
vec3 wn = normalize(normal*mat3(viewMatrix));
vec3 specField=gatherField(vHouseP+wn*.116);
vec3 nearField=gatherField(vHouseP+wn*.059);
float cavity=clamp(.58*specField.g+.42*nearField.r,0.,.79);
float torch=clamp(specField.b*1.18,0.,1.3)*flicker;
vec3 tint=diffuseColor.rgb;
float grain=1.;
if(tint.r>tint.b*1.65 && tint.r>tint.g*1.36 && metalness<.22){
 vec2 wood=vec2(vHouseP.x*1.01+vHouseP.z*.72,vHouseP.y+vHouseP.z*.15);
 if(abs(wn.y)>.71)wood=vHouseP.xz;
 if(vHouseP.y>-.15&&vHouseP.y<1.91&&abs(wn.y)<.75)wood.xy=vec2(vHouseP.y,vHouseP.x*.83-vHouseP.z*.74);
 float f=valueNoise(wood*vec2(1.6,3.7));
 wood.y+=.094*f+.016*sin(wood.x*6.);
 float line=valueNoise(wood*vec2(2.8,52.));
 grain=.82+.25*line+.14*f-.11*smoothstep(.82,1.,sin(wood.y*135.))*(1.-smoothstep(.003,.025,fwidth(wood.y)));
}
float frost=smoothstep(.57,.89,min(tint.b,tint.g));
float gleam=woodHash(floor(vHouseP.xz*47.+vHouseP.y*12.));
outgoingLight=outgoingLight*grain*(1.-vec3(1.,.91,.82)*cavity);
outgoingLight+=frost*vec3(.024,.03,.063)*(1.-wn.y*.45);
outgoingLight+=frost*max(0.,wn.y)*smoothstep(.985,1.,gleam)*.29*max(0.,sin(vHouseP.x+vHouseP.y+vHouseP.z+flicker*51.));
outgoingLight+=torch*vec3(1.,.368,.086)*(.14+tint)*(.26+blueHour*.52)*(1.-cavity*.6);
vec3 toEye=normalize((viewMatrix[2].xyz));
float graze=pow(1.-abs(normal.z),3.);
outgoingLight+=graze*vec3(.2,.075,.06)*(.3+metalness*.9+frost*.35);
vec3 rDir=reflect(vec3(0.,0.,-1.),normal);
float keySpec=pow(abs(rDir.y),11.)+pow(abs(rDir.x*.95-rDir.z*.3),21.);
outgoingLight+=metalness*(.29+keySpec*.92)*sqrt(tint)*vec3(1.,.87,.66)*(.95-.55*blueHour);
`;function pp(i,t){let e={value:0},n={value:1},s=new Set;return i.traverse(r=>{let o=r.material;!o?.isMeshStandardMaterial||s.has(o)||o.transparent||(s.add(o),o.onBeforeCompile=a=>{a.uniforms.chamber={value:t},a.uniforms.blueHour=e,a.uniforms.flicker=n,a.vertexShader=`varying vec3 vHouseP;
`+a.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
 vHouseP=(modelMatrix*vec4(transformed,1.)).xyz;`),a.fragmentShader=nv+a.fragmentShader.replace("#include <opaque_fragment>",iv+`
#include <opaque_fragment>`)},o.customProgramCacheKey=()=>"inn_field_v1")}),(r,o)=>{e.value=r,n.value=1+.022*Vc(o*1.95)+.016*co(o*4.19)}}function mp(i,t,e,n){let s=new ae;i.add(s);let r=new us({map:t,color:16752968,blending:Un,transparent:!0,depthWrite:!1}),o=[];for(let[d,x,v,g]of e){let p=new Fs(r);s.add(p),p.position.set(d,x,v),o.push([p,1.5*g])}let a=[],c=new ee;for(let d=0;d<62;d++){let x=n()*Math.PI*2,v=3+n()*4;a.push([v*Vc(x),.17+n()*2,v*co(x),n()*6])}let l=new qe(new Float32Array(a.length*3),3);c.setAttribute("position",l);let h=new Ii(c,new fs({map:t,color:16764772,size:.178,transparent:!0,depthWrite:!1,blending:Un}));h.frustumCulled=!1,s.add(h);let f=new fi(new Ue(1,6,4),new Ie({color:16748706,emissive:8068409,roughness:.46}),47);f.frustumCulled=!1,s.add(f);let u=new Ae;return{layer:s,update(d,x,v){r.opacity=.092+.264*x,o.forEach(([g,p],S)=>g.scale.setScalar(p*(1+.072*Vc(d*1.93+S*3)))),h.material.opacity=x*.72+(v?.28:0),a.forEach(([g,p,S,C],M)=>l.setXYZ(M,g+co(C+d*.73)*.44,p+Vc(d*.51+C)*.55,S+co(d*.67-C)*.32)),l.needsUpdate=!0;for(let g=0;g<f.count;g++){let p=g%3===0,S=(d*.105+g*.618)%1,C=Math.pow(Math.sin(S*Math.PI),.5)*.058;u.position.set((p?-4.73:4.54)+co(g*321+d*.64)*.81-S*1.4,(p?2.03:4.37)-S*(p?2.3:4.6),(p?3.24:-2)+co(g*4.22+d*.62)*.9+S*1.64),u.rotation.set(g*47+d*2,g+d*.8,d*2.3+g),u.scale.set(C,C*.23,C*.71),u.updateMatrix(),f.setMatrixAt(g,u.matrix)}f.instanceMatrix.needsUpdate=!0}}}var Oi=Math.PI,Iu=2*Oi,Ze=Math.cos,ge=Math.sin,yi=(...i)=>new V(...i),Pu=325,Je=()=>((Pu=Pu*16807%2147483647)-1)/2147483646,js=[[-2.37,.73,3.06,2.34],[-2.12,1.78,-1.43,1.59],[4.18,.72,2.28,1.49]];function gp(i,t,e){Pu=325;let n=[],s=i?new Ac({canvas:i,alpha:!0,antialias:!0,powerPreference:"high-performance"}):{shadowMap:{}};s.shadowMap.enabled=!0,s.shadowMap.type=zs,s.shadowMap.autoUpdate=!1,s.shadowMap.needsUpdate=!0;let r=new Ns,o=new _s(-10,10,6,-6,.1,120),a=new ae,c=new ae;r.add(a,c);let l=new Vr(16769202,2.18);l.position.set(-8,12,7),l.castShadow=!0,l.shadow.mapSize.set(2048,2048),Object.assign(l.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:36}),l.shadow.camera.updateProjectionMatrix(),l.shadow.bias=-32e-5,l.shadow.normalBias=.028,l.shadow.radius=3;let h=new Zo(16774143,15118775,1.78),f=new Vr(16764346,1.5);f.position.set(5,6,-8),r.add(h,l,f);let u=new Map,d=new Map,x=(I,z=0)=>{let ot=I+"_"+z;return u.has(ot)||u.set(ot,new Ie({color:I,metalness:z,roughness:z?.29:.76})),u.get(ot)},v=(I,z)=>(d.has(I)||d.set(I,z()),d.get(I)),g=x(16760148,.5),p=x(12675373,.38),S=x(16775935),C=x(11808550,.1),M=[11108979,7824248,10981508,7629178,11306873],w=[14721117,12022594,13796933,14654038,15575146,12283970];function y(I,z,ot,tt,pt=a){return I.position.set(z,ot,tt),pt.add(I),I}function A(I,z,ot,tt,pt,St){return y(new ne(I,z.isMaterial?z:x(z)),ot,tt,pt,St)}function _(I,z,ot,tt,pt,St,Dt,Ht,se=0){let Te=A(v("o"+se,()=>new Ue(1,se?14:9,se?9:6)),Dt,I,z,ot,Ht);return Te.scale.set(tt,pt,St),Te}function b(I,z,ot,tt,pt,St,Dt,Ht=56,se=tt){return A(v("c"+[tt,pt,Ht,se],()=>new Ln(tt,se,pt,Ht)),St,I,z,ot,Dt)}function P(I,z,ot,tt,pt,St,Dt,Ht=0,se,Te=!1){let Xn=v("b"+[tt,pt,St,Te],()=>Te?new jr(tt,pt,St,1,.035):new an(tt,pt,St)),In=A(Xn,Dt,I,z,ot,se);return In.rotation.y=Ht,In}function F(I,z,ot,tt,pt,St,Dt,Ht=!1){let se=A(v("r"+[tt,pt],()=>new Gn(tt,pt,7,tt>3?90:48)),St,I,z,ot,Dt);return Ht||(se.rotation.x=Oi/2),se}function O(I,z,ot,tt){let pt=new cn(I.map(Dt=>yi(...Dt))),St=A(new Dn(pt,28,z,12,!1),ot,0,0,0,tt);return pt}function Y(I,z,ot,tt,pt=1,St=0){I===eo&&n.push([z,ot+.386*pt,tt,pt]);let Dt=y(I(Math.round(Je()*1e4)),z,ot,tt);return Dt.scale.setScalar(pt),Dt.rotation.y=St,Dt}function U(I,z,ot,tt,pt=tt,St=!0){let Dt=M[Math.floor(Je()*M.length)],Ht=tt*(.8+Je()*.38),se=Math.floor(Je()*11),Te=v("crag"+se,()=>{let In=new zr(1,1),sn=In.attributes.position;for(let ze=0;ze<sn.count;ze++){let fe=sn.getX(ze),qn=sn.getY(ze),On=sn.getZ(ze),Tn=1+.145*ge(4*fe+se)*Ze(3*qn-2*On+se)+.061*Ze(8*qn+se)*ge(6*On);sn.setXYZ(ze,fe*Tn,qn*Tn*.962,On*Tn)}return In.computeVertexNormals(),In}),Xn=A(Te,Dt,I,z,ot);if(Xn.scale.set(tt,pt,Ht),Xn.rotation.set(.12*ge(se),Je()*Oi,Je()*.38-.19),St){_(I,z+pt*.688,ot,tt*.921,pt*.435,Ht*.946,S,a,1).rotation.copy(Xn.rotation);for(let sn=0;sn<3;sn++){let ze=se+sn*2.4,fe=tt*(.34+.07*Ze(se+sn));_(I+tt*.67*ge(ze),z+pt*.578,ot+Ht*.62*Ze(ze),fe,pt*(.291+.077*ge(ze)),fe,S)}}}let H=(I,z)=>{for(let ot=0;ot<I;ot++){let tt=ot/I*Iu;z(ge(tt),Ze(tt),tt,ot)}};b(0,-.86,0,6.51,1.62,6699309,a,100,6.1),b(0,-1.56,0,5.78,.62,4404299,a,70,4.5);for(let[I,z,ot,tt]of[[6.29,-1.45,.128,p],[6.32,-1.21,.05,g],[6.49,-.81,.083,p],[6.44,-.53,.055,g],[6.52,-.29,.099,6765357]])F(0,z,0,I,ot,tt);H(104,(I,z,ot,tt)=>{P(I*6.27,-1.03,z*6.27,.385,.59,.32,10904391,ot),tt%3===0&&_(I*6.48,-1,z*6.48,.059,.059,.059,g),P(I*6.39,-.44,z*6.39,.343,.25,.26,p,ot)}),H(51,(I,z,ot,tt)=>{let pt=.34+Je()*.99,St=5.6+Je()*.36,Dt=A(v("stone",()=>new zr(1)),M[tt%5],I*St,-1.5,z*St);Dt.scale.set(.51+Je()*.4,pt,.59),Dt.rotation.y=ot,tt%2===0&&b(I*St,-1.86-pt*.6,z*St,.16,pt*.85,12110823,a,6,.025)}),b(0,-.18,0,6.63,.3,13732178,a,96),b(0,-.037,0,6.5,.144,S,a,90);for(let I=0;I<10;I++){let z=I*Iu/10+.32,ot=[];for(let tt=0;tt<7;tt++){let pt=z+tt*.058,St=6.49+.24*ge(tt/6*Oi);ot.push([ge(pt)*St,-.55+.37*Ze(tt/6*Oi),Ze(pt)*St])}O(ot,.093,p);for(let tt of[1,5])_(...ot[tt],.133,.133,.135,g)}let Z=y(new ae,0,-.83,6.76,c);for(let[I,z]of[[.86,.127],[.61,.043],[.22,.058]])F(0,0,.18,I,z,g,Z,!0);b(0,0,.01,.93,.26,6831409,Z,48).rotation.x=Oi/2,H(8,(I,z,ot)=>{let tt=P(I*.46,z*.46,.19,.112,.7,.111,p,0,Z,!0);tt.rotation.z=-ot,_(I*.85,z*.85,.306,.052,.052,.06,16765572,Z)}),b(0,0,.25,.19,.18,g,Z).rotation.x=Oi/2,_(.68,-.53,.57,.15,.15,.45,C,Z,1),b(.68,-.53,.34,.14,.26,g,Z).rotation.x=Oi/2;for(let I of[.39,.93,1.17]){let z=b(0,I-.203,-2.51,5.58,.51,I===1.17?S:10449504,a,70);z.scale.z=.586}H(43,(I,z,ot,tt)=>{let pt=5.42*I,St=-2.52+3.06*z;St>-.51&&pt>.1&&pt<2.67||U(pt,.41,St,.54+Je()*.26,.54+Je()*.44)}),H(47,(I,z,ot,tt)=>{if(Math.abs(I)<.21&&z>0||tt%7===0)return;let pt=6.2;U(pt*I,.05,pt*z,.28+Je()*.34,.28+Je()*.36)}),Y($d,1.46,1.226,-2.94,1.02,-.06);for(let I of[[-4.22,1.22,-3,1.04],[-1.33,1.15,-4.62,.85],[-5,.07,1.13,.68],[5.46,.07,-1.02,.82],[-4,.1,-4.1,.88]])Y(gu,...I);for(let I of[[-3.57,1.12,-3.99,.91],[3.67,.59,-4.05,.89],[-5.54,.25,1.99,.72],[5.18,.67,-2.07,.85],[-.71,.11,5.81,.52]])Y(Yd,...I);for(let I of[[4.48,1.21,-2.07,1.03],[-4.65,.13,2.85,.57],[-.33,1.2,-.63,.5]])Y(qd,...I);for(let I=0;I<16;I++){let z=-.95+.405*I,ot=1.48+.54*ge(I*.432),tt=Math.max(.086,1.24-I*.087);P(ot,tt-.12,z,1.32,.22,.53,9991528,0),P(ot,tt-.01,z,1.29,.084,.43,I%2?16768963:16311246,0,a,!0);for(let pt of[-1,1]){if(I>=7&&I<12)continue;let St=ot+pt*.83;I===1||I===6||I===12||I===15?Y(eo,St,tt+.01,z,.88):U(St,tt-.047,z,.249,.218)}}Y(xu,1.285,.42,2.75,1.13,Oi*.65),Y(xu,-4.65,1.19,-.44,.93,.21),Y(gu,-5.44,.42,-2.36,.71,-.11),Y(Ic,-4.63,.92,-.23,.77);for(let I=0;I<7;I++){let z=2.42+I*.228,ot=ge(z)*5.88,tt=Ze(z)*5.88;P(ot,.23,tt,.097,.63,.097,C,z),_(ot,.555,tt,.11,.078,.11,S),I!==6&&P(ge(z+.114)*5.88,.451,Ze(z+.114)*5.88,1.38,.09,.075,C,z+.114)}Y(eo,-1.91,.27,-5.84,.9),Y(eo,2.99,.26,-5.06,1),Y(Ic,-3.08,.35,-4.7,1.1);for(let I=0;I<12;I++){let z=2.11+I*.186;U(6.24*ge(z),.189,6.24*Ze(z),.288,.307)}for(let[I,z,ot,tt]of[[-5.12,.1,2.53,1.2],[-3.96,.08,4.4,1.17],[-.98,.1,5.89,.8],[3.93,.06,4.05,.96],[4.8,.11,.01,1.4],[-3.85,1.2,-1.62,.82],[-.1,1.22,-1.44,1],[-4.75,.28,-2.37,1],[.3,.06,4.96,.94]])Y(eo,I,z,ot,tt);for(let[I,z,ot]of[[-4.72,0,3.45],[-4.34,0,4.51],[-3.64,.09,5.09],[.12,.05,5.26],[3.64,.1,4.54],[4.25,1.22,-1.04],[-5.82,.04,-1.98],[5.72,0,.91],[3.56,.21,-.1],[.1,.28,2.3],[-1.46,.1,.41],[-.29,.1,1.15],[-2.8,.09,5.63],[-5.77,0,.33],[-3.7,1.12,-2.4],[.05,1.23,-3.84],[2.01,.92,.42]])Y(Ic,I,z+.12,ot,.98);for(let I of[[.02,2.22,-.94,1.28],[2.99,2.22,-.89,1.24],[1.53,3.71,-1.25,2.5],[1.42,2.17,-4.74,1.33],[1.06,4.12,-4.32,1.52],[3.77,2.33,-2.5,1.38],[-.84,2.32,-2.98,1.3]])n.push(I);let W=fp({put:y,stat:a,live:c,box:P,oval:_,cyl:b,ring:F,m:A,material:x,pipe:O,circle:H,snow:S,bronze:p,gold:g,pools:js,wheel:Z}),ct=y(Kd(),1.46,1.226,-2.94,c);ct.scale.setScalar(1.02),ct.rotation.y=-.06;let R=[],K=[],it=[],rt=[];function at(I,z,ot,tt,pt){it.push([I,yi(z,ot,tt),pt])}function vt(){let I=document.createElement("canvas");I.width=I.height=96;let z=I.getContext("2d"),ot=z.createRadialGradient(48,48,1,48,48,48);return ot.addColorStop(0,"#fff"),ot.addColorStop(.38,"#fffb"),ot.addColorStop(1,"#fff0"),z.fillStyle=ot,z.fillRect(0,0,96,96),new Bs(I)}let _t=vt();for(let[I,[z,ot,tt,pt]]of js.entries())if(at(I,z,ot,tt,pt*.82),!e)for(let St=0;St<(I?4:6);St++){let Dt=y(Bc(),0,0,0,c),Ht=St*2.39+I*.59;R.push({o:Dt,a:Ht,x:z,y:ot,z:tt,r:pt*(.62+.2*Je()),i:I})}for(let I=0;I<3;I++){let z=y(np(I),[-2.39,-3.37,-1.38][I],.73,[3.05,3.73,3.86][I],c);z.scale.setScalar([1.29,.84,.83][I]),z.rotation.y=[.26,.36,-.43][I],K.push(z)}let ft=y(up(),-2.2,1.78,-1.63,c);ft.rotation.y=-.24;let j=y(Jd(),4.15,.7,2.34,c);j.rotation.y=-.37,j.scale.setScalar(1.15);let st=[[-1.48,1.78,.02],[-1.38,1.73,.63],[-1.38,1.49,1.19],[-1.44,1.48,1.89]],Mt=O(st,.23,p);for(let I of[.04,.45,.94]){let z=Mt.getPoint(I);F(z.x,z.y,z.z,.235,.055,g,a,!0).quaternion.setFromUnitVectors(yi(0,0,1),Mt.getTangent(I))}b(-1.45,1.47,1.927,.2,.03,5452322,a,28).rotation.x=Oi/2;for(let[I,z]of[[0,1.879],[1,1.953]])F(-1.44,1.47,z,.206+I*.021,.024,I?g:p,a,!0);for(let I=0;I<9;I++){let z=I/9*Iu;_(-1.44+.227*ge(z),1.47+.227*Ze(z),1.964,.018,.019,.021,16769962)}let At=ap(c),Tt=y(ip(),-5.65,3.85,-1.9,c);Tt.rotation.z=.22;let Ot=[[-4.92,1.34,1.23],[4.72,1.84,-2.08],[.5,1.95,-5.73]];if(kc.forEach(([I,z,ot],tt)=>at(9+tt,I,z+.98,ot,.422)),at(12,1.5,2.05,-4.68,1.32),Ot.forEach(([I,z,ot],tt)=>{let pt=y(Bc(),I,z,ot,c);pt.scale.setScalar(2.6);let St=F(I,z,ot,.458,.026,new Ve({color:16768896}),c,!0);rt.push([pt,St]),at(tt+5,I,z,ot,.65)}),at(3,0,-.93,6.98,.95),at(4,1.42,2.45,-2.66,1.5),e)return e(a,n);sp([Z,...W.gears.map(I=>I[0]),...W.bells.flatMap(I=>[I.tag,I.tether])],bs);let le=new Map;a.updateMatrixWorld(!0),a.traverse(I=>{if(!I.isMesh||I.isInstancedMesh||Array.isArray(I.material))return;let z=I.material.uuid+Object.keys(I.geometry.attributes).sort().join("_");le.has(z)||le.set(z,[I.material,[]]);let ot=I.geometry.index?I.geometry.toNonIndexed():I.geometry.clone();ot.applyMatrix4(I.matrixWorld),le.get(z)[1].push(ot)});let Xt=[];a.traverse(I=>{I.isMesh&&!I.isInstancedMesh&&!Array.isArray(I.material)?Xt.push(I):I.isMesh&&(I.castShadow=!0,I.receiveShadow=!0)});for(let I of Xt)I.removeFromParent();for(let[I,z]of le.values()){let ot=bs(z),tt=A(ot,I,0,0,0);tt.castShadow=!I.transparent,tt.receiveShadow=!0,z.forEach(pt=>pt.dispose())}le.clear(),Xt=[],d.clear();let Pt=new ee,Jt=new Float32Array(320*3);for(let I=0;I<Jt.length;I+=3)Jt[I]=Je()*24-12,Jt[I+1]=Je()*16-6,Jt[I+2]=Je()*17-8;Pt.setAttribute("position",new qe(Jt,3));let Yt=new Ii(Pt,new fs({color:16777215,size:.11,map:_t,transparent:!0,opacity:.87,depthWrite:!1}));r.add(Yt);let ue=new Ut(16775165),Ne=new Ut(8887791),Ke=new Ut(16764333),Me=new Ut(8686335),me=new Ut(16769217),Q=new Ut(9483263),Oe=op(r,t.art,_t,Je),$t=cp(js,c,t,s,o,[K,[ft],[j]],R,Je),N=0,m=[];for(let I of[...K,ft,j])I.traverse(z=>{!z.material?.emissive||z.material.emissive.getHex()!==0||m.includes(z.material)||m.push(z.material)});let D=pp(a,t.field),k=mp(r,_t,n,Je),J,G,nt=0,q=0,X=.037,lt=.365,xt=1,yt=yi(0,1.04,0),bt=0;function wt(I,z){let{yaw:ot,tilt:tt,turn:pt,scale:St,aim:Dt,joy:Ht,quiet:se,tokens:Te,temps:Xn,dusk:In,won:sn}=z,ze=xe=>z.hello===xe||z.hello==null?Ht:0;(J!==i.clientWidth||G!==i.clientHeight)&&(J=i.clientWidth,G=i.clientHeight,s.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(32e5/Math.max(1,J*G)))),s.setSize(J,G,!1)),q+=se?0:I;let fe=q,qn=se?1:1-Math.exp(-I*6.8);X+=Math.atan2(ge(ot-X),Ze(ot-X))*qn,lt+=(tt-lt)*qn,xt+=(St-xt)*qn,bt+=(pt-bt)*qn,yt.lerp(yi(...Dt),qn),j.visible=z.stage>=1||z.stamps>=1,j.position.y=.7+ge(fe*1.7)*.032+ze(2)*.07,j.userData.tick(fe,ze(2)),ft.position.y=1.76+ge(fe*1.66)*.025,ft.userData.tick(fe,ze(1));let On=J/Math.max(G,1),Tn=Math.max(12.28,16.98/On)/xt;o.top=Tn/2,o.bottom=-Tn/2,o.left=-Tn*On/2,o.right=-o.left,o.updateProjectionMatrix(),o.position.copy(yt).add(yi(ge(X)*Ze(lt),ge(lt),Ze(X)*Ze(lt)).multiplyScalar(30)),o.lookAt(yt),Z.rotation.z=-bt;let sr=+In;!I&&q===0&&(nt=sr),nt+=(sr-nt)*(se?1:1-Math.exp(-I*3.26)),l.intensity=2.28-nt*1.42,h.intensity=1.57-nt*.73,f.intensity=1.91-nt*.31,h.color.copy(ue).lerp(Ne,nt),f.color.copy(Ke).lerp(Me,nt),l.color.copy(me).lerp(Q,nt);for(let xe of m)xe.emissive.copy(xe.color).multiplyScalar(.025+nt*.17);if(D(nt,fe),ct.userData.tick(fe,Ht,nt),k.update(fe,nt,z.festival),W.gears.forEach(([xe,ln])=>xe.rotation.y+=(-bt-N)*ln),N=-bt,W.bells.forEach(({tag:xe,tether:ln},wn)=>{let ns=z.ring===wn?Ht:0;ln.rotation.z=.061*ge(fe*1.88+wn)+ns*.41*Ze(ns*17),xe.rotation.x=.37*ge(fe*2.16+wn*1.31)+ns*.58,xe.rotation.y=.76*Ze(fe*1.68+wn)}),R.forEach(({o:xe,a:ln,x:wn,y:ns,z:rr,r:po})=>{let mo=ln+fe*.067;xe.position.set(wn+ge(mo)*po,ns+.062+ge(fe*1.7+ln)*.028,rr+Ze(mo)*po),xe.rotation.z=ge(fe+ln)*.21}),K.forEach((xe,ln)=>{xe.position.y=.697+ge(fe*1.67+ln)*.032+ze(0)*.084,xe.userData.tick?.(fe,ze(0))}),Tt.position.set((On<1.55?-5.86:-7.14)+ge(fe*.38)*.23,(On<1.55?6.3:4.48)+ge(fe*.69)*.21+Ge.smoothstep(xt,1.1,1.9)*Ge.smoothstep(yt.x,-5.8,-5.07)*(On<1.14?3.55:6.97),-.56+Ze(fe*.35)*.51),Tt.scale.setScalar(sn?1.13:.93),Tt.userData.tick?.(fe,ze(3)),Tt.rotation.y=-.26+ge(fe*.3)*.12,rt.forEach(([xe,ln],wn)=>{xe.visible=ln.visible=!Te[wn],xe.position.y=ln.position.y=Ot[wn][1]+ge(fe*2.08+wn)*.13,ln.rotation.y=X,ln.scale.setScalar(1+.075*ge(fe*3))}),At(fe,nt),Oe(fe,nt,On,z.festival,o),!se){for(let xe=0;xe<Jt.length;xe+=3)Jt[xe]+=I*ge(fe*1.21+xe)*.17,Jt[xe+1]-=I*(.4+.039*(xe%13)),Jt[xe+1]<-5&&(Jt[xe+1]+=15);Pt.attributes.position.needsUpdate=!0}$t.tick(I,fe,nt,z),s.render(r,o)}function Et(I,z,ot){let tt=[...it,[8,Tt.position,1.18]],pt,St=1/0;for(let[Dt,Ht,se]of tt){if(Dt>=5&&Dt<=7&&ot.tokens[Dt-5])continue;let Te=Ht.x*ge(X)+Ht.z*Ze(X);if(Dt>=5&&Dt!==8&&Te<-.76||Dt===3&&Te<0||Dt===4&&Te<-.76||Dt===12&&Te<2)continue;let Xn=Ht.clone().project(o),In=Math.hypot((1+Xn.x)*J/2-I,(1-Xn.y)*G/2-z);if(!(Dt===8&&Te<-.6&&Math.abs(Xn.x)<.4)&&In<Math.max(Dt>=5?21:25,se*G/(2*o.top))){let sn=In/se-(Dt>=5&&Dt!==12?50:0)-Te*1.12;sn<St&&(pt=Dt,St=sn)}}if(pt>=0&&pt<=2){let Dt=new Ko;Dt.setFromCamera(new Ct(I*2/J-1,1-z*2/G),o);let Ht=new Vn(yi(0,1,0),-js[pt][1]);$t.splash(pt,Dt.ray.intersectPlane(Ht,yi()))}return pt}function Nt(I){let ot=(I<3?rt[I][0].position:W.bells[I-3].tether.localToWorld(yi(0,-.34,0))).clone().project(o);return[(ot.x+1)*J*.5,(1-ot.y)*G*.5]}function B(I){if(I===8)return[J/G<1.55?-5.86:-7.14,J/G<1.55?6.3:4.48,-.56];if(I>=5&&I<=7)return Ot[I-5];let[z,ot,tt]=kc[I-9];return[z,ot+1,tt]}function gt(I){let z=(I===3?yi(0,-.83,6.89):yi(...js[I].slice(0,3))).project(o);return[(z.x+1)*J*.5,(1-z.y)*G*.5,G/(2*o.top)]}return{paint:wt,hit:Et,gl:s,spot:Nt,surface:$t,station:B,dialSpot:gt}}var He,Qs,Lu=!0;function Du(i){Lu=i,Qs&&Qs.gain.setTargetAtTime(i?1:0,He.currentTime,.033)}function Gc(){if(!(!Lu||!window.AudioContext)){if(He)return He.state==="suspended"&&He.resume().catch(()=>{}),He;try{He=new AudioContext,Qs=He.createGain(),Qs.gain.value=1,Qs.connect(He.destination);let i=He.createBuffer(2,He.sampleRate*4,He.sampleRate);for(let e=0;e<2;e++){let n=i.getChannelData(e);for(let s=0;s<n.length;s++)n[s]=Math.random()*2-1}let t=He.createBufferSource();t.buffer=i,t.loop=!0;for(let[e,n,s,r]of[[340,.8,.136,.031],[2350,1.1,.44,.012],[925,1.3,.67,.014]]){let o=He.createBiquadFilter(),a=He.createGain(),c=He.createOscillator(),l=He.createGain();o.type="bandpass",o.frequency.value=e,o.Q.value=n,t.connect(o).connect(a).connect(Qs),a.gain.value=0,a.gain.setTargetAtTime(r,He.currentTime,.55),c.frequency.value=s,l.gain.value=.24*r,c.connect(l).connect(a.gain),c.start()}return t.start(),document.addEventListener("visibilitychange",()=>{document.hidden?He.suspend().catch(()=>{}):Lu&&He.resume().catch(()=>{})}),window.addEventListener("pagehide",e=>{e.persisted||He.close().catch(()=>{})}),He}catch{return null}}}function As(i,t=0,e=.078){let n=Gc();if(!n)return;let s=[523.25,659.25,783.99,880,1046.5,1318.51][i%6];for(let[r,o,a]of[[1,1,1.26],[2.007,.28,.89],[3.95,.147,.45],[6.14,.041,.25]]){let c=n.currentTime+t,l=n.createOscillator(),h=n.createGain();l.frequency.value=s*r,h.gain.setValueAtTime(0,c),h.gain.linearRampToValueAtTime(e*o,c+.014),h.gain.exponentialRampToValueAtTime(1e-4,c+a),l.connect(h).connect(Qs),l.start(c),l.stop(c+a+.062),l.onended=()=>{l.disconnect(),h.disconnect()}}}function Mi(i=0){for(let t=0;t<3;t++)As(i+t,.104*t,.044)}var mt,$e,fo,fn=-1,Bn=-1,va=null,si=!1,Si,Uu=0,Wn=!0,Ou=Math.PI,be={yaw:.038,tilt:.354,turn:0,scale:1,aim:[0,1.13,0],joy:0,hello:null,ring:-1},Fu=()=>({temps:[38,43,39],tokens:[!1,!1,!1],dusk:!1,stage:0,stamps:0,steps:0,won:!1,quiet:reduced.matches,sound:!0,bells:[!1,!1,!1],bond:[!1,!1,!1,!1],songs:0,festival:!1,medals:[],challenge:null,best:[null,null,null],undo:[]}),sv=[[40,39,41],[42,40,38],[39,43,38]],yp=[[38,43,39],[41,37,42],[43,38,39]],Sn=()=>(Wn=!0,db.save(mt)),Mp=()=>T(["The yuzu family","The snow fox","The cloud whale"],["\u6C34\u8C5A\u4E00\u5BB6","\u96EA\u72D0","\u6D41\u4E91\u9CB8"],["\u30AB\u30D4\u30D0\u30E9\u4E00\u5BB6","\u96EA\u30AE\u30C4\u30CD","\u96F2\u30AF\u30B8\u30E9"]),Wc=()=>T(["Yuzu family","Snow hare","Snow fox","Cloud whale"],["\u6C34\u8C5A\u4E00\u5BB6","\u96EA\u5154","\u96EA\u72D0","\u6D41\u4E91\u9CB8"],["\u30AB\u30D4\u30D0\u30E9\u4E00\u5BB6","\u96EA\u3046\u3055\u304E","\u96EA\u30AE\u30C4\u30CD","\u96F2\u30AF\u30B8\u30E9"]),ya=()=>T(["Cedar","Pine","Plum"],["\u6867\u6728\u6C64","\u677E\u98CE\u6C64","\u7EA2\u6885\u6C64"],["\u6A9C\u306E\u6E6F","\u677E\u98A8\u306E\u6E6F","\u6885\u306E\u6E6F"]),ri=i=>i.filter(Boolean).length,es=()=>ri(mt.tokens),Wt=(i,t,e="soft",n="")=>button(i,t,e,n),rv={book:"M12 6Q7 2 2 5V20Q7 17 12 20Q17 17 22 20V5Q17 2 12 6V20M5 8Q7 7 9 9M5 12Q7 11 9 13",cam:"M4 7H7L9 4H15L17 7H20Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18V9Q2 7 4 7ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13Z",home:"M3 11L12 3L21 11M5 10V20H10V14H14V20H19V10",spin:"M16 4l3 3-4 2M19 7C-5 1-2 22 17 17Q23 15 21 10M11 14l-3 3 3 3",moon:"M19 15A9 9 0 0 1 9 3A9 9 0 1 0 19 15ZM17 3v6M14 6h6",sun:"M16.5 12a4.5 4.5 0 1 1 -9 0a4.5 4.5 0 1 1 9 0M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.5 6.5M17.5 17.5L19 19M5 19L6.5 17.5M17.5 6.5L19 5",map:"M2 5L9 3L15 6L22 4V19L15 21L9 18L2 20ZM9 4V18M15 6V20"},ho=i=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+rv[i]+'"/></svg>',ov=()=>Wt("post",ho("cam"),"round",T("Save postcard","\u4FDD\u5B58\u660E\u4FE1\u7247","\u7D75\u8449\u66F8\u3092\u4FDD\u5B58")),Ma=()=>T("Explore","\u63A2\u7D22","\u6563\u7B56"),ir=()=>Wt("explore",Ma(),"soft"),av=()=>Math.min(1,innerWidth/Math.max(1,innerHeight)/1.52);function Sp(i){if(requestAnimationFrame(Sp),document.hidden||i-Uu<($("#box").open?85:27)||mt.quiet&&!Wn&&!si&&$e.gl.domElement.width>0&&be.joy<=0)return;let t=Math.min(.105,(i-Uu)/1e3);Uu=i,Wn=!1,si&&!Si&&!$("#box").open&&(be.yaw+=t*.184),be.joy=mt.quiet?0:Math.max(0,be.joy-t*.5),$e.paint(t,{...mt,...be,temps:mt.challenge?.temps??mt.temps}),fo?.place();let e=$("#target");if(e.hidden=fn<0||(fn<3?mt.tokens[fn]:mt.bells[fn-3]),!e.hidden){let[n,s]=$e.spot(fn);e.style.left=n+"px",e.style.top=s+"px"}}function bn(){Wn=!0;let i=$("#app");$("#back").textContent=T("Back","\u8FD4\u56DE","\u623B\u308B"),$("#target").ariaLabel=fn<3?T("Pick yuzu","\u6536\u96C6\u67DA\u5B50","\u67DA\u5B50\u3092\u53D6\u308B"):T("Ring","\u6572\u54CD\u98CE\u94C3","\u9234\u3092\u9CF4\u3089\u3059"),i.classList.toggle("dusk",mt.dusk),$("header").innerHTML="<h1>Sora Yu<small>\u2668</small></h1>"+ov()+Wt("light",ho(mt.dusk?"sun":"moon"),"round",T("Day / night","\u5207\u6362\u663C\u591C","\u663C\u591C\u5207\u66FF"))+Wt("guide",ho("book"),"round",T("Inn journal","\u6C64\u5C4B\u624B\u5E10","\u5BBF\u306E\u624B\u5E33")),$("footer").innerHTML=Wt("hunt",mt.tokens.map(e=>'<span class="fruit '+(e?"":"dim")+'"></span>').join(""),"fruits",T("Yuzu trail","\u5BFB\u627E\u67DA\u5B50","\u67DA\u5B50\u96C6\u3081"))+Wt("baths","\u2668 "+(mt.won?T("Open","\u8425\u4E1A\u4E2D","\u55B6\u696D\u4E2D"):T("Baths","\u8C03\u6C64","\u6E6F\u52A0\u6E1B")),"task")+'<div class="fill"></div>'+Wt("explore",ho("map")+"<span>"+Ma()+"</span>","explore",Ma())+Wt("home",ho("home"),"round",T("Reset view","\u5168\u666F","\u5168\u666F"))+Wt("turn",si?"\u2161":ho("spin"),"turn round",T("Rotate","\u65CB\u8F6C","\u56DE\u8EE2"));let t=$("#at");t.hidden=Bn<0,Bn>=0&&(t.innerHTML=Wt("visit"+Bn,(mt.bond[Bn]?"\u2665  ":"")+Wc()[Bn],"who")+Wt("offer",T("Gifts","\u9001\u793C","\u8D08\u308A\u7269"),"gift")+Wt("home","\xD7","exit",T("Back","\u8FD4\u56DE","\u623B\u308B")))}function Cs(i=null,t=-1){be.hello=i,be.ring=t,be.joy=1,Wn=!0}function Rs(i,t,e,n){fn=-1,Bn=-1,Object.assign(be,{aim:i,yaw:t,tilt:e,scale:n}),si=!1,closeBox(),bn()}function uo(){Rs([0,1.13,0],.038,.354,1)}function Bu(i){if(i===2&&mt.stamps<1&&mt.stage<1){toast(T("Welcome the yuzu family first.","\u5148\u4E3A\u6C34\u8C5A\u4E00\u5BB6\u8C03\u597D\u6C64\uFF0C\u96EA\u72D0\u5C31\u4F1A\u6765\u3002","\u307E\u305A\u30AB\u30D4\u30D0\u30E9\u4E00\u5BB6\u3092\u8FCE\u3048\u307E\u3057\u3087\u3046\u3002"));return}let t=i===3?$e.station(8):js[i].slice(0,3);t[1]+=i===3?0:.38,Rs(t,[-.27,-1.07,.64,-.2][i],[.366,.39,.34,.254][i],Math.min(i===3?2.15:2.38,1.84+.65*(1-av())+i*.27)),Bn=i,Cs(i),i!==3&&$e.surface.splash(i),Mi(i),bn()}function xp(i){let t=i>=3,e=t?i-3:i,n=$e.station(t?9+e:5+e).slice(),s=(t?[-1.21,2.9,.679]:[-1.22,1.93,3.09])[e];Rs(n,s,.35,innerWidth<620?2.34:1.87),(t?mt.bells[e]:mt.tokens[e])||(fn=i),bn()}function bp(i){if(!(i==null||$("#app").classList.contains("clean"))){if(fn=-1,i<3){if(i===2&&mt.stage===0&&!mt.stamps){Rs([4.17,1,2.3],.68,.38,2.1),toast(T("The fox arrives after your first bath stamp.","\u96C6\u5230\u7B2C\u4E00\u679A\u5165\u6C64\u7AE0\uFF0C\u96EA\u72D0\u5C31\u4F1A\u6765\u3002","\u4E00\u3064\u76EE\u306E\u5370\u3067\u30AD\u30C4\u30CD\u304C\u6765\u307E\u3059\u3002"));return}Bu(i);return}if(i===3){be.turn+=1.5,Mi(),!mt.won&&mt.stamps===mt.stage||mt.challenge?fo.handle("hands"):Ep();return}if(i===4){Rs([1.46,3.21,-2.75],-.22,.22,1.79),Mi(1);return}if(i===8){Bu(3);return}if(i===12){Tp();return}if(i>=9&&i<=11){let t=i-9;mt.bells[t]=!0,Cs(-1,t),As(t),Sn(),bn(),toast(Vu()[t]+"\u3000"+ri(mt.bells)+"/3"),ri(mt.bells)===3&&Gu();return}i<5||i>7||mt.tokens[i-5]||(mt.tokens[i-5]=!0,Mi(2),Cs(),Sn(),bn(),toast("Yuzu\u3000"+es()+"/3\u3000"+(es()===3?T("Time for a bath","\u53EF\u4EE5\u5F00\u6C64\u4E86","\u6E96\u5099\u5B8C\u4E86"):"\u2726")))}}function Tp(){Rs([1.51,2.43,-4.51],Ou+.12,.255,2.48),As(2),toast(T("The back veranda \xB7 Three bells wake the sky.","\u540E\u5ECA\u8336\u5E2D \xB7 \u96C6\u9F50\u4E09\u53EA\u98CE\u94C3\uFF0C\u5524\u9192\u591C\u7A7A\u3002","\u88CF\u306E\u7E01\u5074 \xB7 \u4E09\u3064\u306E\u98A8\u9234\u3067\u591C\u7A7A\u3092\u8D77\u3053\u305D\u3046\u3002"))}function wp(){box(T("Golden yuzu","\u5BFB\u627E\u91D1\u67DA\u5B50","\u91D1\u306E\u67DA\u5B50"),"<p>"+T("Find three gold rings by turning the island. Tap a clue to move closer.","\u65CB\u8F6C\u5C9B\u53F0\uFF0C\u8F7B\u70B9\u91D1\u73AF\u91CC\u7684\u67DA\u5B50\u3002\u4E5F\u53EF\u4EE5\u9009\u4E00\u4E2A\u5730\u70B9\uFF0C\u9760\u8FD1\u89C2\u5BDF\u3002","\u5CF6\u3092\u56DE\u3057\u3066\u91D1\u306E\u8F2A\u306E\u67DA\u5B50\u3092\u30BF\u30C3\u30D7\u3002\u9053\u6848\u5185\u3067\u8FD1\u3065\u304F\u3053\u3068\u3082\u3067\u304D\u307E\u3059\u3002")+'</p><div class="row">'+T(["Pine grove","Plum tree","Behind the inn"],["\u677E\u6811\u4E0B","\u6885\u82B1\u65C1","\u65C5\u9986\u80CC\u9762"],["\u677E\u306E\u4E0B","\u6885\u306E\u305D\u3070","\u5BBF\u306E\u88CF"]).map((i,t)=>Wt("hint"+t,(mt.tokens[t]?"\u2713 ":"")+i)).join("")+'</div><div class="row">'+ir()+(es()===3?Wt("baths",T("Baths","\u8C03\u6C64","\u6E6F\u52A0\u6E1B"),"primary"):"")+"</div>")}var tr=(i,t,e,n,s)=>Wt(i,"<b>"+s+"</b><span>"+t+"</span><small>"+e+" / "+n+"</small>","quest");function lv(){let i=[tr("hunt",T("Golden yuzu","\u5BFB\u627E\u91D1\u67DA\u5B50","\u91D1\u306E\u67DA\u5B50"),es(),3,"\u2600"),tr("baths",T("The bathhouse","\u4E09\u6C60\u5F00\u6C64","\u4E09\u3064\u306E\u6E6F"),mt.stamps,3,"\u2668"),tr("bells",T("Wind bells","\u4E91\u95F4\u98CE\u94C3","\u96F2\u306E\u98A8\u9234"),ri(mt.bells),3,"\u266A"),tr("concert",T("Lantern nocturne","\u5929\u706F\u591C\u66F2","\u706F\u308A\u306E\u591C\u60F3\u66F2"),mt.songs,3,"\u263E"),tr("guests",T("Gifts for friends","\u6765\u5BA2\u7684\u5FC3\u613F","\u304A\u5BA2\u3055\u307E\u306E\u9858\u3044"),ri(mt.bond),4,"\u2661"),tr("orders",T("Bath master","\u8C03\u6C64\u540D\u5320","\u6E6F\u306E\u9054\u4EBA"),ri(mt.medals.map(Boolean)),4,"\u2726")];box(Ma(),'<div class="log">'+i.join("")+'</div><div class="row">'+Wt("tea",T("Back veranda","\u540E\u5ECA\u8336\u5E2D","\u88CF\u306E\u7E01\u5074"))+Wt("roof",T("Roof birds","\u5C4B\u810A\u9EBB\u96C0","\u5C4B\u6839\u306E\u96C0"))+Wt("plain",T("Orbit","\u9274\u8D4F","\u9451\u8CDE"))+"</div>")}function _p(){box(T("Inn journal","\u6C64\u5C4B\u624B\u5E10","\u5BBF\u306E\u624B\u5E33"),'<div class="badges">'+[0,1,2].map(i=>'<span class="'+(i<mt.stamps?"":"empty")+'">'+["\u2668","\u2740","\u2601"][i]+"</span>").join("")+"</div><p>"+T("Turn the island, pinch or scroll to zoom. Tap a bath, the whale or a bell. Find three yuzu, warm the baths and play the wind bells to light up the night.","\u62D6\u52A8\u65CB\u8F6C\uFF0C\u53CC\u6307\u6216\u6EDA\u8F6E\u7F29\u653E\u3002\u70B9\u6C64\u6C60\u3001\u4E91\u9CB8\u6216\u98CE\u94C3\u4E92\u52A8\u3002\u5BFB\u627E\u4E09\u9897\u91D1\u67DA\u5B50\uFF0C\u4E3A\u5BA2\u4EBA\u8C03\u6C64\uFF0C\u518D\u7528\u98CE\u94C3\u70B9\u4EAE\u591C\u7A7A\u3002","\u30C9\u30E9\u30C3\u30B0\u3067\u56DE\u8EE2\u3001\u30D4\u30F3\u30C1\u3084\u30DB\u30A4\u30FC\u30EB\u3067\u62E1\u5927\u3002\u6E6F\u8239\u3084\u30AF\u30B8\u30E9\u3001\u98A8\u9234\u3092\u30BF\u30C3\u30D7\u3002\u67DA\u5B50\u3092\u4E09\u3064\u96C6\u3081\u3066\u304A\u6E6F\u3092\u6574\u3048\u3001\u98A8\u9234\u3067\u591C\u7A7A\u306B\u706F\u308A\u3092\u3002")+'</p><div class="row">'+Wt("explore",Ma(),"primary")+Wt("post",T("Postcard","\u660E\u4FE1\u7247","\u7D75\u8449\u66F8"))+Wt("plain",T("Hide controls","\u9274\u8D4F\u6A21\u5F0F","\u9451\u8CDE"))+'</div><div class="row">'+Wt("language",L())+Wt("sound",mt.sound?T("Sound on","\u97F3\u6548\u5F00","\u97F3\u3042\u308A"):T("Muted","\u9759\u97F3","\u6D88\u97F3"))+Wt("motion",mt.quiet?T("Still","\u9759\u6001","\u9759\u6B62"):T("Motion","\u52A8\u753B","\u52D5\u304D"))+Wt("again",T("Reset","\u91CD\u7F6E","\u30EA\u30BB\u30C3\u30C8"))+"</div>"+(mt.songs===3?Wt("lights",mt.festival?T("Dim lanterns","\u6536\u8D77\u5929\u706F","\u706F\u308A\u3092\u6D88\u3059"):T("Release lanterns","\u653E\u98DE\u5929\u706F","\u706F\u308A\u3092\u653E\u3064"),"primary"):""))}var zu=[[[38,44,38],[41,38,41],[1,1,0]],[[44,36,40],[39,42,39],[2,1,1]],[[41,42,37],[38,39,43],[1,0,2]],[[35,42,43],[42,40,38],[2,3,1]]],ku=()=>T(["Closed return","Twin scoops","Ice on the pine","Full moon tide"],["\u56DE\u8DEF\u5C01\u95ED","\u53CC\u52FA\u5F15\u6C34","\u677E\u679D\u7ED3\u51B0","\u6EE1\u6708\u6F6E\u6C50"],["\u9589\u3058\u305F\u74B0","\u4E8C\u676F\u306E\u6E6F","\u677E\u306E\u6C37","\u6E80\u6708\u306E\u6F6E"]);function nr(){return mt.won&&mt.challenge?[mt.challenge,...zu[mt.challenge.i]]:[mt,yp[mt.stage],sv[mt.stage],[1,1,1]]}function Ap(i,t,e,n){let s=e*n[t],r=(t+1)%3;if(!s||i[t]+s<32||i[r]-s<32||i[t]+s>48||i[r]-s>48)return null;let o=[...i];return o[t]+=s,o[r]-=s,o}function Xc(i,t,e){let n=[[i,[]]],s=new Set([i.join()]);for(let r=0;r<n.length;r++){let[o,a]=n[r];if(o.every((c,l)=>c===t[l]))return a;for(let c=0;c<3;c++)for(let l of[1,-1]){let h=Ap(o,c,l,e);!h||s.has(h.join())||(s.add(h.join()),n.push([h,[...a,[c,l]]]))}}return[]}function Ep(){if(!mt.won)return mt.stamps>mt.stage?Lp():er();if(mt.challenge)return er();Cp()}function Cp(){if(!mt.won){box(T("Bath master","\u8C03\u6C64\u540D\u5320","\u6E6F\u306E\u9054\u4EBA"),"<p>"+T("Earn three bath stamps to unlock four new valve puzzles.","\u96C6\u9F50\u4E09\u679A\u5165\u6C64\u7AE0\uFF0C\u89E3\u9501\u56DB\u9053\u65B0\u9600\u95E8\u8C1C\u9898\u3002","\u5165\u6D74\u5370\u3092\u4E09\u3064\u96C6\u3081\u3066\u56DB\u3064\u306E\u4ED5\u639B\u3051\u3092\u89E3\u653E\u3057\u307E\u3057\u3087\u3046\u3002")+"</p>"+Wt("baths",T("Prepare baths","\u53BB\u8C03\u6C64","\u6E6F\u52A0\u6E1B"),"primary"));return}box(T("Bath master","\u8C03\u6C64\u540D\u5320","\u6E6F\u306E\u9054\u4EBA"),"<p>"+T("Some valves are frozen. Others shift more than one degree. Win gold by using the fewest moves.","\u6709\u7684\u9600\u95E8\u7ED3\u51B0\u4E86\uFF0C\u6709\u7684\u6BCF\u6B21\u80FD\u4F20\u9012\u51E0\u5EA6\u3002\u7528\u6700\u5C11\u7684\u6B65\u6570\u89E3\u5F00\uFF0C\u62FF\u5230\u91D1\u5370\u3002","\u51CD\u3063\u305F\u6813\u3084\u4E00\u5EA6\u306B\u6570\u5EA6\u79FB\u3059\u6813\u3082\u3002\u6700\u77ED\u624B\u9806\u3067\u91D1\u306E\u5370\u3092\u96C6\u3081\u3088\u3046\u3002")+'</p><div class="log">'+zu.map(([i,t,e],n)=>{let s=Xc(i,t,e).length,r=mt.medals[n];return tr("master"+n,ku()[n],r||"\u2013",s,r===s?"\u2605":r?"\u2606":"\u2668")}).join("")+'</div><div class="row">'+ir()+Wt("plain",T("Sky watch","\u9274\u8D4F\u4E91\u6D77","\u96F2\u6D77\u3092\u898B\u308B"))+"</div>")}function er(){let[i,t,e,n]=nr(),s=i!==mt,r=e.every((h,f)=>i.temps[f]===h),o=r&&es()===3,a=Xc(t,e,n).length,c=s?T("Each valve shows how many degrees it transfers. A sealed valve cannot turn.","\u6309\u94AE\u6570\u5B57\u662F\u6BCF\u6B21\u8F6C\u79FB\u7684\u5EA6\u6570\uFF0C\u5C01\u4F4F\u7684\u9600\u95E8\u4E0D\u80FD\u7528\u3002","\u30DC\u30BF\u30F3\u306E\u6570\u5B57\u306F\u4E00\u5EA6\u306B\u79FB\u3059\u6E29\u5EA6\u3002\u9589\u3058\u305F\u6813\u306F\u56DE\u305B\u307E\u305B\u3093\u3002"):T("Each + takes 1\xB0C from the next bath. \u2212 sends it back. Plum connects to Cedar.","\u6BCF\u6309\u4E00\u6B21 \uFF0B\uFF0C\u4ECE\u4E0B\u4E00\u6C60\u501F\u6765 1\xB0C\u3002\u6309 \u2212 \u9001\u56DE\u3002\u7EA2\u6885\u6C64\u7684\u4E0B\u4E00\u6C60\u662F\u6867\u6728\u6C64\u3002","\uFF0B\u3067\u6B21\u306E\u6E6F\u304B\u30891\xB0C\u3092\u3082\u3089\u3044\u3001\u2212\u3067\u623B\u3057\u307E\u3059\u3002\u6885\u306E\u6B21\u306F\u6A9C\u3067\u3059\u3002");box(s?ku()[i.i]:Mp()[mt.stage]+"\u3000"+(mt.stage+1)+"/3",'<p class="act">'+c+'</p><div class="measure"><span>'+T("Moves","\u6B65\u6570","\u624B\u6570")+"\u3000"+i.steps+"</span><span>"+T("Gold","\u91D1\u5370","\u91D1\u306E\u5370")+"\u3000"+a+"</span></div>"+i.temps.map((h,f)=>{let u=s?n[f]:"",d=n[f]?"":"disabled";return'<div class="pool '+(e[f]===h?"ok ":"")+(va===f?"focus":"")+'"><div class="fill">'+ya()[f]+"<span>"+T("Goal ","\u76EE\u6807 ","\u76EE\u6A19 ")+e[f]+"\xB0C</span></div>"+Wt("minus"+f,d?"\xD7":"\u2212"+u,"soft",ya()[f]+" \u2212 "+n[f])+"<strong>"+h+"\xB0</strong>"+Wt("plus"+f,d?"\xD7":"+"+u,"soft",ya()[f]+" + "+n[f])+"</div>"}).join("")+'<div class="row">'+(r&&!o?Wt("hunt",T("Yuzu","\u91D1\u67DA\u5B50","\u67DA\u5B50")+" "+es()+"/3","primary"):Wt("serve",s?T("Claim seal","\u76D6\u7AE0","\u5370\u3092\u62BC\u3059"):T("Welcome guest","\u8FCE\u63A5\u5BA2\u4EBA","\u304A\u8FCE\u3048"),"primary"))+Wt("suggest",T("Hint","\u63D0\u793A","\u30D2\u30F3\u30C8"))+Wt("restore",T("Retry","\u91CD\u8BD5","\u518D\u6311\u6226"))+Wt("undo","\u21B6","soft",T("Undo","\u64A4\u9500","\u623B\u3059"))+'</div><div class="row">'+Wt("hands",T("Turn the wheel","\u5728\u5C9B\u53F0\u4E0A\u8C03\u6C64","\u5CF6\u3067\u6E6F\u52A0\u6E1B"))+(s?Wt("orders",T("Puzzles","\u9009\u5173","\u9078\u629E")):"")+"</div>");let l=$("[data-a=serve]");l&&(l.disabled=!o),$("[data-a=undo]").disabled=!i.undo.length,n.forEach((h,f)=>{if(!h)for(let u of["plus","minus"])$("[data-a="+u+f+"]").disabled=!0})}function Rp(i,t){let[e,,,n]=nr(),s=Ap(e.temps,i,t,n);if(!s)return toast("32\u201348\xB0C");e.undo.push(e.temps),e.undo.length>64&&e.undo.shift(),e.temps=s,e.steps++,be.turn+=t*n[i]*Ou/3,va=i,As(i),$e.surface.splash(i),Sn(),fo.active()||er()}function Ip(){let[i,,t,e]=nr(),n=Xc(i.temps,t,e);if(!n.length&&!i.temps.every((o,a)=>o===t[a]))return toast(T("Reset this puzzle","\u8BF7\u91CD\u8BD5\u672C\u5173","\u3053\u306E\u9762\u3092\u3084\u308A\u76F4\u3057\u3066\u304F\u3060\u3055\u3044"));if(!n.length)return es()===3?toast(T("Ready","\u6C34\u6E29\u6B63\u597D","\u9069\u6E29\u3067\u3059")):wp();let[s,r]=n[0];toast(ya()[s]+"\u3000"+(r===1?"\uFF0B":"\u2212")+e[s]+"\xB0C")}function Pp(){let[i,t,e,n]=nr();if(!(es()!==3||!i.temps.every((s,r)=>s===e[r]))){if(i!==mt){let s=Xc(t,e,n).length;mt.medals[i.i]=Math.min(mt.medals[i.i]||1/0,i.steps),mt.challenge=null,Sn(),Mi(3),Cs(),box(ku()[i.i],'<div class="seal">'+(i.steps===s?"\u2605":"\u2606")+" "+i.steps+" / "+s+"</div><p>"+T("Best","\u6700\u4F73","\u30D9\u30B9\u30C8")+"\u3000"+mt.medals[i.i]+'</p><div class="row">'+Wt("orders",T("Puzzles","\u9009\u5173","\u9078\u629E"),"primary")+Wt("master"+i.i,T("Retry","\u91CD\u8BD5","\u518D\u6311\u6226"))+"</div>");return}mt.stamps=Math.max(mt.stamps,mt.stage+1),mt.won=mt.stamps===3,mt.best[mt.stage]=Math.min(mt.best[mt.stage]??1/0,mt.steps),Sn(),Lp()}}function Lp(){uo(),Cs(),Mi(3),mt.won&&(be.yaw=-.29),box(T("Bath stamp","\u5165\u6C64\u7EAA\u5FF5\u7AE0","\u6E6F\u3081\u3050\u308A\u306E\u5370"),'<div class="seal">\u2668\u3000'+Mp()[mt.stage]+"</div><p>"+T(["The family settles in. A yuzu balances between two ears. A fox crosses the bridge.","A fox left a plum petal on the bridge. A great shadow glides over the snow.","The whale sings. Four new valve puzzles are waiting at the brass wheel."],["\u6C34\u8C5A\u4E00\u5BB6\u5B89\u9759\u5165\u6C64\uFF0C\u67DA\u5B50\u7A33\u7A33\u505C\u5728\u4E24\u8033\u95F4\u3002\u4E00\u53EA\u96EA\u72D0\u6084\u6084\u8FC7\u4E86\u6865\u3002","\u96EA\u72D0\u5728\u6865\u4E0A\u7559\u4E0B\u4E00\u74E3\u6885\u82B1\u3002\u4E00\u9053\u5DE8\u5927\u7684\u5F71\u5B50\u63A0\u8FC7\u79EF\u96EA\u3002","\u4E91\u9CB8\u5728\u65C5\u9986\u4E0A\u7A7A\u8F7B\u6B4C\u3002\u8F6C\u52A8\u9EC4\u94DC\u8F6E\uFF0C\u56DB\u9053\u8C03\u6C64\u540D\u5320\u8C1C\u9898\u7B49\u7740\u4F60\u3002"],["\u67DA\u5B50\u304C\u8033\u306E\u9593\u3067\u3086\u3089\u308A\u3002\u5C0F\u3055\u306A\u30AD\u30C4\u30CD\u304C\u6A4B\u3092\u6E21\u308A\u307E\u3059\u3002","\u96EA\u30AE\u30C4\u30CD\u304C\u6885\u306E\u82B1\u3073\u3089\u3092\u6A4B\u306B\u6B8B\u3057\u307E\u3057\u305F\u3002\u5927\u304D\u306A\u5F71\u304C\u96EA\u3092\u6A2A\u5207\u308A\u307E\u3059\u3002","\u96F2\u30AF\u30B8\u30E9\u304C\u6B4C\u3044\u3001\u56DB\u3064\u306E\u6E6F\u306E\u4ED5\u639B\u3051\u304C\u89E3\u653E\u3055\u308C\u307E\u3057\u305F\u3002"])[mt.stage]+'</p><div class="row">'+Wt(mt.won?"plain":"next",mt.won?T("Watch the sky","\u6B23\u8D4F\u4E91\u6D77","\u96F2\u6D77\u3092\u898B\u308B"):T("Next guest","\u4E0B\u4E00\u7EC4\u5BA2\u4EBA","\u6B21\u306E\u304A\u5BA2\u3055\u307E"),"primary")+(mt.won?Wt("orders",T("Bath master","\u8C03\u6C64\u540D\u5320","\u6E6F\u306E\u9054\u4EBA")):ir())+"</div>")}var Vu=()=>T(["Jade bridge","Violet tea","Plum bell"],["\u9752\u74F7 \xB7 \u5C0F\u6865","\u85E4\u7D2B \xB7 \u8336\u5E2D","\u6731\u7EA2 \xB7 \u6885\u6C64"],["\u7FE1\u7FE0\u306E\u6A4B","\u85E4\u306E\u7E01\u5074","\u7D05\u6885\u306E\u6E6F"]);function Gu(){box(T("The three bells","\u4E91\u95F4\u98CE\u94C3","\u96F2\u306E\u98A8\u9234"),"<p>"+T("There is a bell by each landmark. Turn the island and tap it, or choose a clue for a closer view.","\u4E09\u5904\u5730\u6807\u65C1\u5404\u6709\u4E00\u53EA\u98CE\u94C3\u3002\u65CB\u8F6C\u5C9B\u53F0\u8F7B\u70B9\u98CE\u94C3\uFF0C\u6216\u6309\u4E0B\u65B9\u7EBF\u7D22\u9760\u8FD1\u3002","\u5CF6\u306E\u4E09\u304B\u6240\u306B\u98A8\u9234\u304C\u3042\u308A\u307E\u3059\u3002\u56DE\u3057\u3066\u30BF\u30C3\u30D7\u3059\u308B\u304B\u3001\u4E0B\u306E\u624B\u304C\u304B\u308A\u3067\u8FD1\u3065\u304D\u307E\u3057\u3087\u3046\u3002")+'</p><div class="log">'+Vu().map((i,t)=>Wt("trail"+t,"<b>"+(t+1)+"</b><span>"+i+"</span><small>"+(mt.bells[t]?"\u2713":"\u2192")+"</small>","quest tone"+t)).join("")+'</div><div class="row">'+(ri(mt.bells)===3?Wt("concert",T("Play a tune","\u6F14\u594F\u591C\u66F2","\u6F14\u594F\u3059\u308B"),"primary"):"")+ir()+"</div>")}var qc=[[0,2,1],[2,0,1,1,2],[1,2,0,2,1,0,1]],Es=[],zi=0,Sa=!1,Hc=0;function Nu(i=Math.min(2,mt.songs)){if(ri(mt.bells)<3)return Gu();zi=i,Es=[],Sa=!1,Hc++;let t=mt.songs===3;if(box(T("Lantern nocturne","\u5929\u706F\u591C\u66F2","\u706F\u308A\u306E\u591C\u60F3\u66F2")+"\u3000"+(zi+1)+"/3","<p>"+T("Watch the bells light up. Repeat their order after the music stops.","\u770B\u98CE\u94C3\u4F9D\u6B21\u4EAE\u8D77\uFF0C\u65CB\u5F8B\u7ED3\u675F\u540E\uFF0C\u6309\u76F8\u540C\u987A\u5E8F\u6572\u54CD\u3002","\u5149\u308B\u9806\u756A\u3092\u899A\u3048\u3001\u9CF4\u308A\u7D42\u308F\u3063\u305F\u3089\u540C\u3058\u9806\u3067\u98A8\u9234\u3092\u30BF\u30C3\u30D7\u3002")+'</p><div id="staff" aria-live="polite"></div><div class="tones">'+Vu().map((e,n)=>Wt("note"+n,"<b>\u266A</b>"+(n+1),"tone tone"+n,e)).join("")+'</div><div class="row">'+Wt("listen",T("Replay","\u518D\u542C\u4E00\u6B21","\u3082\u3046\u4E00\u5EA6"))+Wt("showTune",T("Show notes","\u770B\u8C31","\u697D\u8B5C"))+ir()+"</div>"+(t?'<div class="row">'+Wt("celebrate",T("See lanterns","\u6B23\u8D4F\u5929\u706F","\u706F\u308A\u3092\u898B\u308B"),"primary")+"</div>":"")),mt.songs>0){$("#box").insertAdjacentHTML("beforeend",'<div class="row scoreKeys">'+qc.map((e,n)=>Wt("tune"+n,(n<mt.songs?"\u2713 ":"")+(n+1)+" / 3","soft",T("Tune ","\u66F2\u76EE ","\u66F2 ")+(n+1))).join("")+"</div>");for(let e=0;e<3;e++)$("[data-a=tune"+e+"]").disabled=e>mt.songs}Up()}function Dp(i){let t=$("[data-a=note"+i+"]");t&&(t.classList.add("lit"),As(i),Cs(-1,i),setTimeout(()=>t.classList.remove("lit"),405))}function Up(){let i=qc[zi],t=++Hc,e=$("#staff");Es=[],Sa=!0;let n=()=>t===Hc&&e?.isConnected&&$("#box").open;e.textContent="\u266A",i.forEach((s,r)=>setTimeout(()=>{n()&&(Dp(s),e.textContent="\u266A\u3000"+(s+1))},440+r*640)),setTimeout(()=>{n()&&(Sa=!1,e.textContent=i.map(()=>"\u25CB").join("\u3000"))},440+i.length*640)}function cv(i){if(Sa||!$("#staff"))return;Dp(i);let t=qc[zi];if(t[Es.length]!==i){Es=[],$("#staff").textContent=T("Try again from the start","\u4ECE\u7B2C\u4E00\u97F3\u518D\u8BD5\u8BD5","\u6700\u521D\u304B\u3089\u3082\u3046\u4E00\u5EA6");return}if(Es.push(i),$("#staff").textContent=t.map((n,s)=>s<Es.length?"\u25CF":"\u25CB").join("\u3000"),Es.length<t.length)return;mt.songs=Math.max(mt.songs,zi+1),Sn();let e=zi===2;box(T("The letter in the bell","\u98CE\u94C3\u91CC\u7684\u4FE1","\u98A8\u9234\u306E\u624B\u7D19"),'<div class="seal">\u266A\u3000'+(zi+1)+" / 3</div><p>"+T(["A string of little lights flickers under the bridge.","The moon rises. The hare unfolds a paper lantern.","A river of lights reaches the clouds. The whale has found its way home."],["\u6865\u4E0B\u4EAE\u8D77\u4E00\u4E32\u7EC6\u5C0F\u7684\u706F\u706B\uFF0C\u50CF\u662F\u8C01\u5728\u6084\u6084\u56DE\u5E94\u3002","\u5706\u6708\u5347\u8D77\u6765\u4E86\u3002\u96EA\u5154\u628A\u4E00\u76CF\u7EB8\u706F\u6162\u6162\u5C55\u5F00\u3002","\u706F\u706B\u6C47\u6210\u7684\u6CB3\u6D41\u4F38\u8FDB\u4E91\u6D77\u3002\u4E91\u9CB8\u7EC8\u4E8E\u8BA4\u5F97\u56DE\u5BB6\u7684\u8DEF\u3002"],["\u6A4B\u306E\u4E0B\u3067\u5C0F\u3055\u306A\u706F\u308A\u304C\u5FDC\u3048\u307E\u3059\u3002","\u6708\u304C\u6607\u308A\u3001\u96EA\u3046\u3055\u304E\u304C\u7D19\u306E\u706F\u308A\u3092\u5E83\u3052\u307E\u3059\u3002","\u96F2\u6D77\u3078\u7D9A\u304F\u706F\u308A\u306E\u5DDD\u3002\u30AF\u30B8\u30E9\u304C\u5E30\u308A\u9053\u3092\u898B\u3064\u3051\u307E\u3057\u305F\u3002"])[zi]+"</p>"+Wt(e?"celebrate":"nextSong",e?T("Release lanterns","\u653E\u98DE\u5929\u706F","\u706F\u308A\u3092\u653E\u3064"):T("Next tune","\u4E0B\u4E00\u6BB5","\u6B21\u306E\u66F2"),"primary"))}var hv=()=>T(["Rice cake","Plum sprig","Yuzu","Star sand"],["\u7CEF\u7C73\u56E2","\u6885\u82B1\u679D","\u91D1\u67DA\u5B50","\u661F\u661F\u7802"],["\u304A\u56E3\u5B50","\u6885\u306E\u5C0F\u679D","\u67DA\u5B50","\u661F\u306E\u7802"]),uv=()=>T(["Something yellow that smells like the fruit on my head.","A round white treat, soft as the snow on my ears.","A little pink blossom to match my towel.","Tiny specks that shine like my trail across the sky."],["\u5934\u9876\u90A3\u9897\u5706\u5706\u7684\uFF0C\u95FB\u8D77\u6765\u9178\u751C\u53C8\u6E05\u9999\u3002","\u60F3\u8981\u4E00\u9897\u50CF\u8033\u8FB9\u79EF\u96EA\u4E00\u6837\u767D\u3001\u8F6F\u8F6F\u7CEF\u7CEF\u7684\u70B9\u5FC3\u3002","\u60F3\u5728\u624B\u5DFE\u4E0A\u522B\u4E00\u679D\u7C89\u8272\u7684\u82B1\u3002","\u60F3\u5E26\u8D70\u4E00\u70B9\u50CF\u5C3E\u8FF9\u4E00\u6837\u95EA\u95EA\u53D1\u5149\u7684\u6C99\u3002"],["\u982D\u306E\u4E0A\u3068\u540C\u3058\u3001\u9EC4\u8272\u304F\u3066\u3044\u3044\u9999\u308A\u306E\u3082\u306E\u3002","\u8033\u306E\u96EA\u307F\u305F\u3044\u306A\u767D\u304F\u3066\u67D4\u3089\u304B\u306A\u304A\u83D3\u5B50\u3002","\u624B\u306C\u3050\u3044\u306B\u98FE\u308B\u5C0F\u3055\u306A\u6843\u8272\u306E\u82B1\u3002","\u5C3E\u306E\u5149\u306E\u3088\u3046\u306B\u8F1D\u304F\u5C0F\u3055\u306A\u7802\u304C\u6B32\u3057\u3044\u306A\u3002"]);function Np(){box(T("Gifts for friends","\u6765\u5BA2\u7684\u5FC3\u613F","\u304A\u5BA2\u3055\u307E\u306E\u9858\u3044"),"<p>"+T("Visit each friend. Read their wish, then offer a gift.","\u9760\u8FD1\u6BCF\u4F4D\u6765\u5BA2\uFF0C\u8BFB\u4E00\u8BFB\u5FC3\u613F\uFF0C\u9009\u51FA\u60F3\u9001\u7684\u793C\u7269\u3002","\u305D\u3070\u306B\u884C\u3063\u3066\u9858\u3044\u3092\u805E\u304D\u3001\u8D08\u308A\u7269\u3092\u9078\u3073\u307E\u3057\u3087\u3046\u3002")+'</p><div class="log">'+Wc().map((i,t)=>Wt("visit"+t,"<b>"+(mt.bond[t]?"\u2665":"\u2661")+"</b><span>"+i+"</span><small>"+(t===2&&!mt.stamps?T("1 stamp","\u9700\u4E00\u679A\u7AE0","\u5370\u4E00\u3064"):"\u2192")+"</small>","quest")).join("")+'</div><div class="row">'+ir()+Wt("baths",T("Baths","\u8C03\u6C64","\u6E6F\u52A0\u6E1B"))+"</div>")}function fv(){if(Bn<0)return Np();box(Wc()[Bn],"<p>"+uv()[Bn]+'</p><div class="choices">'+hv().map((i,t)=>Wt("gift"+t,'<i class="present g'+t+'"></i>'+i)).join("")+'</div><div class="row">'+Wt("guests",T("Friends","\u6765\u5BA2","\u304A\u5BA2\u3055\u307E"))+ir()+"</div>")}function dv(i){if(Bn<0)return;if(i!==[2,0,1,3][Bn])return As(0),toast(T("Look again at the wish.","\u518D\u8BFB\u8BFB\u5FC3\u613F\uFF0C\u6362\u4E00\u4EF6\u793C\u7269\u5427\u3002","\u9858\u3044\u3092\u8AAD\u307F\u76F4\u3057\u3066\u307F\u307E\u3057\u3087\u3046\u3002"));let t=Bn;mt.bond[t]=!0,Sn(),closeBox(),Mi(t),bn(),Cs(t),t<3&&$e.surface.splash(t);let e=document.createElement("div");e.className="flyGift",e.innerHTML='<i class="present g'+i+'"></i>',$("#app").append(e),mt.quiet||e.animate([{transform:"translate(0,23vh) scale(.5)",opacity:0},{transform:"translate(-31px,-12vh) rotate(-18deg) scale(1.4)",opacity:1,offset:.46},{transform:"translateY(0) scale(.45)",opacity:0}],{duration:980,easing:"ease-in-out"}),setTimeout(()=>e.remove(),mt.quiet?0:970),toast("\u2665  "+Wc()[t]+"\u3000"+ri(mt.bond)+"/4\u3000"+(ri(mt.bond)===4?T("Friendship seal unlocked","\u89E3\u9501\u631A\u53CB\u5370\u7AE0","\u4EF2\u826F\u3057\u306E\u5370\u3092\u7372\u5F97"):""))}function vp(){uo(),mt.festival=!0,mt.dusk=!0,be.scale=.91,Cs(3),Mi(2),Sn(),bn()}listen(i=>{if(!$e||(mt.sound&&Gc(),fo?.handle(i)))return;let t=+i.at(-1);if(i==="collect"&&fn>=0){bp(fn<3?fn+5:fn+6);return}if(i==="guide"&&_p(),i==="explore"&&lv(),i==="bells"&&Gu(),i==="concert"&&Nu(),i.startsWith("tune")&&t<=mt.songs&&Nu(t),i==="listen"&&Up(),i==="nextSong"&&Nu(zi+1),i==="showTune"&&(Hc++,Sa=!1,Es=[],$("#staff").textContent=qc[zi].map(e=>e+1).join("\u3000")),i.startsWith("note")&&cv(t),i==="celebrate"&&vp(),i==="lights"&&(mt.festival?(mt.festival=!1,Sn(),closeBox()):vp()),i==="guests"&&Np(),i.startsWith("visit")&&Bu(t),i==="offer"&&fv(),i.startsWith("gift")&&dv(t),i==="tea"&&Tp(),i==="roof"&&Rs([2.93,5.32,-3],.354,.239,2.6),i==="post"&&(closeBox(),gv()),i==="baths"&&Ep(),i==="orders"&&Cp(),i.startsWith("master")){if(!mt.won)return;mt.challenge?.i!==t&&(mt.challenge={i:t,temps:zu[t][0].slice(),steps:0,undo:[]}),va=null,Sn(),er()}if((i.startsWith("plus")||i.startsWith("minus"))&&Rp(t,i.startsWith("plus")?1:-1),i==="restore"||i==="undo"){let[e,n]=nr();i==="restore"?(e.temps=n.slice(),e.steps=0,e.undo=[]):e.undo.length&&(e.temps=e.undo.pop(),e.steps--),va=null,Sn(),er()}i==="suggest"&&Ip(),i==="serve"&&Pp(),i==="next"&&mt.stamps>mt.stage&&mt.stage<2&&(mt.stage++,mt.temps=yp[mt.stage].slice(),mt.steps=0,mt.undo=[],va=null,Sn(),er()),i==="turn"&&(fn=-1,si=!si,bn()),i==="home"&&uo(),i==="hunt"&&wp(),i.startsWith("hint")&&xp(t),i.startsWith("trail")&&xp(t+3),i==="plain"&&(fn=-1,Bn=-1,closeBox(),$("#app").classList.add("clean"),si=!mt.quiet,bn()),i==="back"&&($("#app").classList.remove("clean"),si=!1,bn()),i==="light"&&(mt.dusk=!mt.dusk,bn(),Sn(),Mi(1)),(i==="motion"||i==="language"||i==="sound")&&(i==="motion"&&(mt.quiet=!mt.quiet,si=!1),i==="sound"&&(mt.sound=!mt.sound,Du(mt.sound),mt.sound&&Mi()),Sn(),_p(),bn()),i==="again"&&box(T("Clear the journal?","\u6E05\u7A7A\u624B\u5E10\u91CD\u65B0\u5F00\u59CB\uFF1F","\u624B\u5E33\u3092\u6D88\u3057\u307E\u3059\u304B\uFF1F"),Wt("reset",T("Start over","\u91CD\u65B0\u5F00\u59CB","\u6700\u521D\u304B\u3089"),"primary")),i==="reset"&&(mt={...Fu(),quiet:mt.quiet,sound:mt.sound},Sn(),uo())});function pv(i){let t=new Map,e=0;document.addEventListener("keydown",n=>{if(!(fo?.active()||$("dialog[open]")||n.metaKey||n.ctrlKey||n.altKey)){if(n.key==="Home"){uo();return}["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-","="].includes(n.key)&&(n.preventDefault(),si=!1,fn=-1,n.key==="ArrowLeft"||n.key==="ArrowRight"?be.yaw+=n.key==="ArrowLeft"?-.14:.14:n.key==="ArrowUp"||n.key==="ArrowDown"?be.tilt=lim(be.tilt+(n.key==="ArrowUp"?.075:-.075),.15,1.16):be.scale=lim(be.scale*(n.key==="-"?.9:1.1),.74,2.7),bn())}}),i.onpointerdown=n=>{if(Gc(),i.setPointerCapture(n.pointerId),t.set(n.pointerId,[n.clientX,n.clientY]),Si={x:n.clientX,y:n.clientY,moved:t.size>1},t.size===2){let[s,r]=[...t.values()];e=Math.hypot(s[0]-r[0],s[1]-r[1])}},i.onpointermove=n=>{let s=t.get(n.pointerId);if(!s||!Si)return;Wn=!0;let r=n.clientX-s[0],o=n.clientY-s[1];if(t.set(n.pointerId,[n.clientX,n.clientY]),Math.hypot(n.clientX-Si.x,n.clientY-Si.y)>5&&(Si.moved=!0),t.size>1){let[a,c]=[...t.values()],l=Math.hypot(a[0]-c[0],a[1]-c[1]);be.scale=lim(be.scale*l/(e||l||1),.72,2.6),e=l}else Si.moved&&(fn=-1,si&&(si=!1,bn()),be.yaw-=r*.008,be.tilt=lim(be.tilt+o*.005,.15,1.16))},i.onpointerup=n=>{t.delete(n.pointerId),Si&&!Si.moved&&!$("#app").classList.contains("clean")&&bp($e.hit(n.clientX,n.clientY,mt)),t.size||(Si=null)},i.onpointercancel=()=>{t.clear(),Si=null},i.onwheel=n=>{n.preventDefault(),Wn=!0,be.scale=lim(be.scale*Math.exp(-n.deltaY*.0014),.74,2.7)}}async function mv(){let i=$("#app");i.innerHTML='<div class="splash"><h1>Sora Yu \u2668</h1><span>'+T("Warming the baths\u2026","\u6B63\u5728\u6E29\u6C64\u2026","\u304A\u6E6F\u3092\u6E29\u3081\u3066\u3044\u307E\u3059\u2026")+"</span></div>";try{let[t,e]=await Promise.all([dp(),db.open(Fu())]);mt={...Fu(),...e},Du(mt.sound),i.insertAdjacentHTML("afterbegin",'<canvas id="view"></canvas><button id="target" data-a="collect" hidden></button><header></header><div id="at" hidden></div><footer></footer><div id="hands" hidden><div id="instructions"></div><div id="switches"></div><div id="inset"></div><div id="handle" tabindex="0" role="button"></div></div>'+Wt("back",T("Back","\u8FD4\u56DE","\u623B\u308B")).replace("<button",'<button id="back"'));let n=$("#view");bn(),$e=gp(n,t),pv(n),fo=rp({read:nr,getPosition:$e.dialSpot,setView:()=>Rs([0,.79,0],0,.453,.923),choose:s=>{As(s),$e.surface.splash(s),Wn=!0},turn:Rp,back:()=>{let[s]=nr();s.undo.length&&(s.temps=s.undo.pop(),s.steps--,Sn(),be.turn-=Ou/3)},serve:s=>{uo(),s&&es()===3?Pp():er()},update:bn,tip:Ip,waterNames:ya}),addEventListener("resize",()=>Wn=!0),document.addEventListener("visibilitychange",()=>Wn=!0),n.addEventListener("webglcontextrestored",()=>{$e.gl.shadowMap.needsUpdate=!0,Wn=!0}),$e.paint(0,{...mt,...be,temps:mt.challenge?.temps??mt.temps}),requestAnimationFrame(Sp),$(".splash").remove()}catch(t){let e=document.createElement("canvas").getContext("webgl2");i.textContent=e?T("The island could not load. Reopen the app to try again.","\u5C9B\u53F0\u8F7D\u5165\u5931\u8D25\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u3002","\u3082\u3046\u4E00\u5EA6\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002"):T("Enable WebGL 2 to visit Sora Yu.","\u8BF7\u5F00\u542F WebGL 2 \u540E\u518D\u6765\u4E91\u4E0A\u6C64\u5C4B\u3002","WebGL 2 \u3092\u6709\u52B9\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002"),console.error(t.name)}}async function gv(){let i=$e.gl.getPixelRatio();try{let t=document.createElement("canvas"),e=2080/Math.max(innerWidth,innerHeight),n=Math.round(innerWidth*e),s=Math.round(innerHeight*e);t.width=n+84,t.height=s+164;let r=t.getContext("2d");r.fillStyle="#fff8e7",r.fillRect(0,0,t.width,t.height),$e.gl.setPixelRatio(e),$e.paint(0,{...mt,...be,temps:mt.challenge?.temps??mt.temps}),r.drawImage($("#view"),42,42,n,s),r.fillStyle="#932e42",r.font="italic bold 58px Palatino,serif",r.fillText("Sora Yu \u2668",42,s+119,n*.46),r.textAlign="right",r.font="32px Palatino,serif",r.fillText(new Date().toLocaleDateString("sv-SE").replaceAll("-","  /  "),n+34,s+115,n*.4),r.textAlign="center",r.font="43px Georgia",n>1040&&r.fillText([ri(mt.bond)===4?"\u2665":"",mt.songs===3?"\u266B":"",mt.won?"\u2668":"",ri(mt.medals)===4?"\u2605":""].filter(Boolean).join("\u3000"),n*.5+42,s+119),$e.gl.setPixelRatio(i),Wn=!0,await savePhoto(t,"Sora-Yu.jpg",lang)}catch{$e.gl.setPixelRatio(i),Wn=!0,toast(T("Postcard unavailable","\u6682\u65F6\u65E0\u6CD5\u751F\u6210\u660E\u4FE1\u7247","\u7D75\u8449\u66F8\u3092\u4F5C\u308C\u307E\u305B\u3093\u3067\u3057\u305F"))}}mv();})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
