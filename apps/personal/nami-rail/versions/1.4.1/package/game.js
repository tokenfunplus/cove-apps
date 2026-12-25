(()=>{var Xp=0,Cf=1,qp=2;var zr=1,Yp=2,Xo=3,us=0,Fn=1,fi=2,fs=0,qo=1,ds=2,Rf=3,Pf=4,Zp=5;var kr=100,jp=101,Jp=102,$p=103,Kp=104,Qp=200,t0=201,e0=202,n0=203,If=204,Lf=205,i0=206,s0=207,r0=208,o0=209,a0=210,l0=211,c0=212,h0=213,u0=214,Tc=0,Eo=1,Ac=2,Co=3,Ec=4,Cc=5,Rc=6,Pc=7,nh=0,f0=1,d0=2,Vi=0,Df=1,Nf=2,Uf=3,Ff=4,Bf=5,Of=6,zf=7;var kf=300,cr=301,Vr=302,ih=303,sh=304,il=306,Ic=1e3,is=1001,Lc=1002,vn=1003,p0=1004;var sl=1005;var _n=1006,rh=1007;var hr=1008;var ei=1009,Vf=1010,Gf=1011,Yo=1012,oh=1013,ni=1014,Si=1015,Gi=1016,ah=1017,lh=1018,Zo=1020,Hf=35902,Wf=35899,Xf=1021,qf=1022,wi=1023,rs=1026,ur=1027,ch=1028,hh=1029,fr=1030,uh=1031;var fh=1033,rl=33776,ol=33777,al=33778,ll=33779,dh=35840,ph=35841,mh=35842,gh=35843,xh=36196,vh=37492,_h=37496,yh=37488,Mh=37489,cl=37490,bh=37491,Sh=37808,wh=37809,Th=37810,Ah=37811,Eh=37812,Ch=37813,Rh=37814,Ph=37815,Ih=37816,Lh=37817,Dh=37818,Nh=37819,Uh=37820,Fh=37821,Bh=36492,Oh=36494,zh=36495,kh=36283,Vh=36284,hl=36285,Gh=36286;var Aa=2300,Dc=2301,bc=2302,xf=2303,vf=2400,_f=2401,yf=2402;var m0=3200,Yf=3201;var Hh=0,g0=1,Fs="",Xn="srgb",Ea="srgb-linear",Ca="linear",ke="srgb";var Sc=7680;var x0=519,v0=512,_0=513,y0=514,Wh=515,M0=516,b0=517,Xh=518,S0=519,w0=35044,jo=35048;var Zf="300 es",Ui=2e3,Ro=2001;function H1(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function W1(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Po(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function T0(){let i=Po("canvas");return i.style.display="block",i}var dp={},Io=null;function jf(...i){let t="THREE."+i.shift();Io?Io("log",t,...i):console.log(t,...i)}function A0(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function ae(...i){i=A0(i);let t="THREE."+i.shift();if(Io)Io("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function oe(...i){i=A0(i);let t="THREE."+i.shift();if(Io)Io("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Ur(...i){let t=i.join(" ");t in dp||(dp[t]=!0,ae(...i))}function E0(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var C0={[Tc]:Eo,[Ac]:Rc,[Ec]:Pc,[Co]:Cc,[Eo]:Tc,[Rc]:Ac,[Pc]:Ec,[Cc]:Co},os=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},zn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Wu=Math.PI/180,Nc=180/Math.PI;function Jo(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(zn[i&255]+zn[i>>8&255]+zn[i>>16&255]+zn[i>>24&255]+"-"+zn[t&255]+zn[t>>8&255]+"-"+zn[t>>16&15|64]+zn[t>>24&255]+"-"+zn[e&63|128]+zn[e>>8&255]+"-"+zn[e>>16&255]+zn[e>>24&255]+zn[n&255]+zn[n>>8&255]+zn[n>>16&255]+zn[n>>24&255]).toLowerCase()}function Me(i,t,e){return Math.max(t,Math.min(e,i))}function X1(i,t){return(i%t+t)%t}function Xu(i,t,e){return(1-e)*i+e*t}function ga(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:case Uint8ClampedArray:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function Kn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}var ht=class i{static{i.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Me(this.x,t.x,e.x),this.y=Me(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Me(this.x,t,e),this.y=Me(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Me(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Me(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Mi=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let l=n[s+0],c=n[s+1],u=n[s+2],h=n[s+3],d=r[o+0],f=r[o+1],p=r[o+2],x=r[o+3];if(h!==x||l!==d||c!==f||u!==p){let g=l*d+c*f+u*p+h*x;g<0&&(d=-d,f=-f,p=-p,x=-x,g=-g);let m=1-a;if(g<.9995){let y=Math.acos(g),M=Math.sin(y);m=Math.sin(m*y)/M,a=Math.sin(a*y)/M,l=l*m+d*a,c=c*m+f*a,u=u*m+p*a,h=h*m+x*a}else{l=l*m+d*a,c=c*m+f*a,u=u*m+p*a,h=h*m+x*a;let y=1/Math.sqrt(l*l+c*c+u*u+h*h);l*=y,c*=y,u*=y,h*=y}}t[e]=l,t[e+1]=c,t[e+2]=u,t[e+3]=h}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],u=n[s+3],h=r[o],d=r[o+1],f=r[o+2],p=r[o+3];return t[e]=a*p+u*h+l*f-c*d,t[e+1]=l*p+u*d+c*h-a*f,t[e+2]=c*p+u*f+a*d-l*h,t[e+3]=u*p-a*h-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),u=a(s/2),h=a(r/2),d=l(n/2),f=l(s/2),p=l(r/2);switch(o){case"XYZ":this._x=d*u*h+c*f*p,this._y=c*f*h-d*u*p,this._z=c*u*p+d*f*h,this._w=c*u*h-d*f*p;break;case"YXZ":this._x=d*u*h+c*f*p,this._y=c*f*h-d*u*p,this._z=c*u*p-d*f*h,this._w=c*u*h+d*f*p;break;case"ZXY":this._x=d*u*h-c*f*p,this._y=c*f*h+d*u*p,this._z=c*u*p+d*f*h,this._w=c*u*h-d*f*p;break;case"ZYX":this._x=d*u*h-c*f*p,this._y=c*f*h+d*u*p,this._z=c*u*p-d*f*h,this._w=c*u*h+d*f*p;break;case"YZX":this._x=d*u*h+c*f*p,this._y=c*f*h+d*u*p,this._z=c*u*p-d*f*h,this._w=c*u*h-d*f*p;break;case"XZY":this._x=d*u*h-c*f*p,this._y=c*f*h-d*u*p,this._z=c*u*p+d*f*h,this._w=c*u*h+d*f*p;break;default:ae("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],u=e[6],h=e[10],d=n+a+h;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(u-l)*f,this._y=(r-c)*f,this._z=(o-s)*f}else if(n>a&&n>h){let f=2*Math.sqrt(1+n-a-h);this._w=(u-l)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+c)/f}else if(a>h){let f=2*Math.sqrt(1+a-n-h);this._w=(r-c)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(l+u)/f}else{let f=2*Math.sqrt(1+h-n-a);this._w=(o-s)/f,this._x=(r+c)/f,this._y=(l+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Me(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,u=e._w;return this._x=n*u+o*a+s*c-r*l,this._y=s*u+o*l+r*a-n*c,this._z=r*u+o*c+n*l-s*a,this._w=o*u-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let l=1-e;if(a<.9995){let c=Math.acos(a),u=Math.sin(c);l=Math.sin(l*c)/u,e=Math.sin(e*c)/u,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},k=class i{static{i.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(pp.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(pp.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*n),u=2*(a*e-r*s),h=2*(r*n-o*e);return this.x=e+l*c+o*h-a*u,this.y=n+l*u+a*c-r*h,this.z=s+l*h+r*u-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Me(this.x,t.x,e.x),this.y=Me(this.y,t.y,e.y),this.z=Me(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Me(this.x,t,e),this.y=Me(this.y,t,e),this.z=Me(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Me(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return qu.copy(this).projectOnVector(t),this.sub(qu)}reflect(t){return this.sub(qu.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Me(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},qu=new k,pp=new Mi,he=class i{static{i.prototype.isMatrix3=!0}constructor(t,e,n,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c)}set(t,e,n,s,r,o,a,l,c){let u=this.elements;return u[0]=t,u[1]=s,u[2]=a,u[3]=e,u[4]=r,u[5]=l,u[6]=n,u[7]=o,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],u=n[4],h=n[7],d=n[2],f=n[5],p=n[8],x=s[0],g=s[3],m=s[6],y=s[1],M=s[4],_=s[7],b=s[2],S=s[5],w=s[8];return r[0]=o*x+a*y+l*b,r[3]=o*g+a*M+l*S,r[6]=o*m+a*_+l*w,r[1]=c*x+u*y+h*b,r[4]=c*g+u*M+h*S,r[7]=c*m+u*_+h*w,r[2]=d*x+f*y+p*b,r[5]=d*g+f*M+p*S,r[8]=d*m+f*_+p*w,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],u=t[8];return e*o*u-e*a*c-n*r*u+n*a*l+s*r*c-s*o*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],u=t[8],h=u*o-a*c,d=a*l-u*r,f=c*r-o*l,p=e*h+n*d+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return t[0]=h*x,t[1]=(s*c-u*n)*x,t[2]=(a*n-s*o)*x,t[3]=d*x,t[4]=(u*e-s*l)*x,t[5]=(s*r-a*e)*x,t[6]=f*x,t[7]=(n*l-c*e)*x,t[8]=(o*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return Ur("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Yu.makeScale(t,e)),this}rotate(t){return Ur("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Yu.makeRotation(-t)),this}translate(t,e){return Ur("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Yu.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Yu=new he,mp=new he().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),gp=new he().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function q1(){let i={enabled:!0,workingColorSpace:Ea,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===ke&&(s.r=Ds(s.r),s.g=Ds(s.g),s.b=Ds(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===ke&&(s.r=Ao(s.r),s.g=Ao(s.g),s.b=Ao(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Fs?Ca:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Ur("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Ur("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Ea]:{primaries:t,whitePoint:n,transfer:Ca,toXYZ:mp,fromXYZ:gp,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Xn},outputColorSpaceConfig:{drawingBufferColorSpace:Xn}},[Xn]:{primaries:t,whitePoint:n,transfer:ke,toXYZ:mp,fromXYZ:gp,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Xn}}}),i}var Ee=q1();function Ds(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ao(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var ho,Uc=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{ho===void 0&&(ho=Po("canvas")),ho.width=t.width,ho.height=t.height;let s=ho.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=ho}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Po("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Ds(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Ds(e[n]/255)*255):e[n]=Ds(e[n]);return{data:e,width:t.width,height:t.height}}else return ae("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Y1=0,Lo=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Y1++}),this.uuid=Jo(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Zu(s[o].image)):r.push(Zu(s[o]))}else r=Zu(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Zu(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Uc.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(ae("Texture: Unable to serialize Texture."),{})}var Z1=0,ju=new k,En=class i extends os{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=is,s=is,r=_n,o=hr,a=wi,l=ei,c=i.DEFAULT_ANISOTROPY,u=Fs){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Z1++}),this.uuid=Jo(),this.name="",this.source=new Lo(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new ht(0,0),this.repeat=new ht(1,1),this.center=new ht(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new he,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(ju).x}get height(){return this.source.getSize(ju).y}get depth(){return this.source.getSize(ju).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){ae(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){ae(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==kf)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ic:t.x=t.x-Math.floor(t.x);break;case is:t.x=t.x<0?0:1;break;case Lc:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ic:t.y=t.y-Math.floor(t.y);break;case is:t.y=t.y<0?0:1;break;case Lc:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};En.DEFAULT_IMAGE=null;En.DEFAULT_MAPPING=kf;En.DEFAULT_ANISOTROPY=1;var Ze=class i{static{i.prototype.isVector4=!0}constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],u=l[4],h=l[8],d=l[1],f=l[5],p=l[9],x=l[2],g=l[6],m=l[10];if(Math.abs(u-d)<.01&&Math.abs(h-x)<.01&&Math.abs(p-g)<.01){if(Math.abs(u+d)<.1&&Math.abs(h+x)<.1&&Math.abs(p+g)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let M=(c+1)/2,_=(f+1)/2,b=(m+1)/2,S=(u+d)/4,w=(h+x)/4,v=(p+g)/4;return M>_&&M>b?M<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(M),s=S/n,r=w/n):_>b?_<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(_),n=S/s,r=v/s):b<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(b),n=w/r,s=v/r),this.set(n,s,r,e),this}let y=Math.sqrt((g-p)*(g-p)+(h-x)*(h-x)+(d-u)*(d-u));return Math.abs(y)<.001&&(y=1),this.x=(g-p)/y,this.y=(h-x)/y,this.z=(d-u)/y,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Me(this.x,t.x,e.x),this.y=Me(this.y,t.y,e.y),this.z=Me(this.z,t.z,e.z),this.w=Me(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Me(this.x,t,e),this.y=Me(this.y,t,e),this.z=Me(this.z,t,e),this.w=Me(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Me(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Fc=class extends os{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:_n,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Ze(0,0,t,e),this.scissorTest=!1,this.viewport=new Ze(0,0,t,e),this.textures=[];let s={width:t,height:e,depth:n.depth},r=new En(s),o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:_n,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Lo(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},fn=class extends Fc{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Ra=class extends En{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=vn,this.minFilter=vn,this.wrapR=is,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Bc=class extends En{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=vn,this.minFilter=vn,this.wrapR=is,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var Te=class i{static{i.prototype.isMatrix4=!0}constructor(t,e,n,s,r,o,a,l,c,u,h,d,f,p,x,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c,u,h,d,f,p,x,g)}set(t,e,n,s,r,o,a,l,c,u,h,d,f,p,x,g){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=s,m[1]=r,m[5]=o,m[9]=a,m[13]=l,m[2]=c,m[6]=u,m[10]=h,m[14]=d,m[3]=f,m[7]=p,m[11]=x,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/uo.setFromMatrixColumn(t,0).length(),r=1/uo.setFromMatrixColumn(t,1).length(),o=1/uo.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){let d=o*u,f=o*h,p=a*u,x=a*h;e[0]=l*u,e[4]=-l*h,e[8]=c,e[1]=f+p*c,e[5]=d-x*c,e[9]=-a*l,e[2]=x-d*c,e[6]=p+f*c,e[10]=o*l}else if(t.order==="YXZ"){let d=l*u,f=l*h,p=c*u,x=c*h;e[0]=d+x*a,e[4]=p*a-f,e[8]=o*c,e[1]=o*h,e[5]=o*u,e[9]=-a,e[2]=f*a-p,e[6]=x+d*a,e[10]=o*l}else if(t.order==="ZXY"){let d=l*u,f=l*h,p=c*u,x=c*h;e[0]=d-x*a,e[4]=-o*h,e[8]=p+f*a,e[1]=f+p*a,e[5]=o*u,e[9]=x-d*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let d=o*u,f=o*h,p=a*u,x=a*h;e[0]=l*u,e[4]=p*c-f,e[8]=d*c+x,e[1]=l*h,e[5]=x*c+d,e[9]=f*c-p,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let d=o*l,f=o*c,p=a*l,x=a*c;e[0]=l*u,e[4]=x-d*h,e[8]=p*h+f,e[1]=h,e[5]=o*u,e[9]=-a*u,e[2]=-c*u,e[6]=f*h+p,e[10]=d-x*h}else if(t.order==="XZY"){let d=o*l,f=o*c,p=a*l,x=a*c;e[0]=l*u,e[4]=-h,e[8]=c*u,e[1]=d*h+x,e[5]=o*u,e[9]=f*h-p,e[2]=p*h-f,e[6]=a*u,e[10]=x*h+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(j1,t,J1)}lookAt(t,e,n){let s=this.elements;return oi.subVectors(t,e),oi.lengthSq()===0&&(oi.z=1),oi.normalize(),Ks.crossVectors(n,oi),Ks.lengthSq()===0&&(Math.abs(n.z)===1?oi.x+=1e-4:oi.z+=1e-4,oi.normalize(),Ks.crossVectors(n,oi)),Ks.normalize(),tc.crossVectors(oi,Ks),s[0]=Ks.x,s[4]=tc.x,s[8]=oi.x,s[1]=Ks.y,s[5]=tc.y,s[9]=oi.y,s[2]=Ks.z,s[6]=tc.z,s[10]=oi.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],u=n[1],h=n[5],d=n[9],f=n[13],p=n[2],x=n[6],g=n[10],m=n[14],y=n[3],M=n[7],_=n[11],b=n[15],S=s[0],w=s[4],v=s[8],T=s[12],E=s[1],C=s[5],P=s[9],D=s[13],I=s[2],N=s[6],U=s[10],B=s[14],O=s[3],z=s[7],Y=s[11],j=s[15];return r[0]=o*S+a*E+l*I+c*O,r[4]=o*w+a*C+l*N+c*z,r[8]=o*v+a*P+l*U+c*Y,r[12]=o*T+a*D+l*B+c*j,r[1]=u*S+h*E+d*I+f*O,r[5]=u*w+h*C+d*N+f*z,r[9]=u*v+h*P+d*U+f*Y,r[13]=u*T+h*D+d*B+f*j,r[2]=p*S+x*E+g*I+m*O,r[6]=p*w+x*C+g*N+m*z,r[10]=p*v+x*P+g*U+m*Y,r[14]=p*T+x*D+g*B+m*j,r[3]=y*S+M*E+_*I+b*O,r[7]=y*w+M*C+_*N+b*z,r[11]=y*v+M*P+_*U+b*Y,r[15]=y*T+M*D+_*B+b*j,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],u=t[2],h=t[6],d=t[10],f=t[14],p=t[3],x=t[7],g=t[11],m=t[15],y=l*f-c*d,M=a*f-c*h,_=a*d-l*h,b=o*f-c*u,S=o*d-l*u,w=o*h-a*u;return e*(x*y-g*M+m*_)-n*(p*y-g*b+m*S)+s*(p*M-x*b+m*w)-r*(p*_-x*S+g*w)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],o=t[5],a=t[9],l=t[2],c=t[6],u=t[10];return e*(o*u-a*c)-n*(r*u-a*l)+s*(r*c-o*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],u=t[8],h=t[9],d=t[10],f=t[11],p=t[12],x=t[13],g=t[14],m=t[15],y=e*a-n*o,M=e*l-s*o,_=e*c-r*o,b=n*l-s*a,S=n*c-r*a,w=s*c-r*l,v=u*x-h*p,T=u*g-d*p,E=u*m-f*p,C=h*g-d*x,P=h*m-f*x,D=d*m-f*g,I=y*D-M*P+_*C+b*E-S*T+w*v;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let N=1/I;return t[0]=(a*D-l*P+c*C)*N,t[1]=(s*P-n*D-r*C)*N,t[2]=(x*w-g*S+m*b)*N,t[3]=(d*S-h*w-f*b)*N,t[4]=(l*E-o*D-c*T)*N,t[5]=(e*D-s*E+r*T)*N,t[6]=(g*_-p*w-m*M)*N,t[7]=(u*w-d*_+f*M)*N,t[8]=(o*P-a*E+c*v)*N,t[9]=(n*E-e*P-r*v)*N,t[10]=(p*S-x*_+m*y)*N,t[11]=(h*_-u*S-f*y)*N,t[12]=(a*T-o*C-l*v)*N,t[13]=(e*C-n*T+s*v)*N,t[14]=(x*M-p*b-g*y)*N,t[15]=(u*b-h*M+d*y)*N,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,c=r*o,u=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,u*a+n,u*l-s*o,0,c*l-s*a,u*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,u=o+o,h=a+a,d=r*c,f=r*u,p=r*h,x=o*u,g=o*h,m=a*h,y=l*c,M=l*u,_=l*h,b=n.x,S=n.y,w=n.z;return s[0]=(1-(x+m))*b,s[1]=(f+_)*b,s[2]=(p-M)*b,s[3]=0,s[4]=(f-_)*S,s[5]=(1-(d+m))*S,s[6]=(g+y)*S,s[7]=0,s[8]=(p+M)*w,s[9]=(g-y)*w,s[10]=(1-(d+x))*w,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let o=uo.set(s[0],s[1],s[2]).length(),a=uo.set(s[4],s[5],s[6]).length(),l=uo.set(s[8],s[9],s[10]).length();r<0&&(o=-o),Li.copy(this);let c=1/o,u=1/a,h=1/l;return Li.elements[0]*=c,Li.elements[1]*=c,Li.elements[2]*=c,Li.elements[4]*=u,Li.elements[5]*=u,Li.elements[6]*=u,Li.elements[8]*=h,Li.elements[9]*=h,Li.elements[10]*=h,e.setFromRotationMatrix(Li),n.x=o,n.y=a,n.z=l,this}makePerspective(t,e,n,s,r,o,a=Ui,l=!1){let c=this.elements,u=2*r/(e-t),h=2*r/(n-s),d=(e+t)/(e-t),f=(n+s)/(n-s),p,x;if(l)p=r/(o-r),x=o*r/(o-r);else if(a===Ui)p=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===Ro)p=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=Ui,l=!1){let c=this.elements,u=2/(e-t),h=2/(n-s),d=-(e+t)/(e-t),f=-(n+s)/(n-s),p,x;if(l)p=1/(o-r),x=o/(o-r);else if(a===Ui)p=-2/(o-r),x=-(o+r)/(o-r);else if(a===Ro)p=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=h,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},uo=new k,Li=new Te,j1=new k(0,0,0),J1=new k(1,1,1),Ks=new k,tc=new k,oi=new k,xp=new Te,vp=new Mi,Fi=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],u=s[9],h=s[2],d=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(Me(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Me(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(Me(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Me(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Me(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-Me(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,f),this._y=0);break;default:ae("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return xp.makeRotationFromQuaternion(t),this.setFromRotationMatrix(xp,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return vp.setFromEuler(this),this.setFromQuaternion(vp,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Fi.DEFAULT_ORDER="XYZ";var Do=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},$1=0,_p=new k,fo=new Mi,Cs=new Te,ec=new k,xa=new k,K1=new k,Q1=new Mi,yp=new k(1,0,0),Mp=new k(0,1,0),bp=new k(0,0,1),Sp={type:"added"},tg={type:"removed"},po={type:"childadded",child:null},Ju={type:"childremoved",child:null},Ke=class i extends os{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:$1++}),this.uuid=Jo(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new k,e=new Fi,n=new Mi,s=new k(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Te},normalMatrix:{value:new he}}),this.matrix=new Te,this.matrixWorld=new Te,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Do,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return fo.setFromAxisAngle(t,e),this.quaternion.multiply(fo),this}rotateOnWorldAxis(t,e){return fo.setFromAxisAngle(t,e),this.quaternion.premultiply(fo),this}rotateX(t){return this.rotateOnAxis(yp,t)}rotateY(t){return this.rotateOnAxis(Mp,t)}rotateZ(t){return this.rotateOnAxis(bp,t)}translateOnAxis(t,e){return _p.copy(t).applyQuaternion(this.quaternion),this.position.add(_p.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(yp,t)}translateY(t){return this.translateOnAxis(Mp,t)}translateZ(t){return this.translateOnAxis(bp,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Cs.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?ec.copy(t):ec.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),xa.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Cs.lookAt(xa,ec,this.up):Cs.lookAt(ec,xa,this.up),this.quaternion.setFromRotationMatrix(Cs),s&&(Cs.extractRotation(s.matrixWorld),fo.setFromRotationMatrix(Cs),this.quaternion.premultiply(fo.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(oe("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Sp),po.child=t,this.dispatchEvent(po),po.child=null):oe("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(tg),Ju.child=t,this.dispatchEvent(Ju),Ju.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Cs.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Cs.multiply(t.parent.matrixWorld)),t.applyMatrix4(Cs),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Sp),po.child=t,this.dispatchEvent(po),po.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xa,t,K1),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xa,Q1,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){let h=l[c];r(t.shapes,h)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),u=o(t.images),h=o(t.shapes),d=o(t.skeletons),f=o(t.animations),p=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=s,n;function o(a){let l=[];for(let c in a){let u=a[c];delete u.metadata,l.push(u)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Ke.DEFAULT_UP=new k(0,1,0);Ke.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ke.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var qn=class extends Ke{constructor(){super(),this.isGroup=!0,this.type="Group"}},eg={type:"move"},No=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new qn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new qn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new k,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new k),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new qn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new k,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new k,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let x of t.hand.values()){let g=e.getJointPose(x,n),m=this._getHandJoint(c,x);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let u=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],d=u.position.distanceTo(h.position),f=.02,p=.005;c.inputState.pinching&&d>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(eg)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new qn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},R0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Qs={h:0,s:0,l:0},nc={h:0,s:0,l:0};function $u(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var pe=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Xn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Ee.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=Ee.workingColorSpace){return this.r=t,this.g=e,this.b=n,Ee.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=Ee.workingColorSpace){if(t=X1(t,1),e=Me(e,0,1),n=Me(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=$u(o,r,t+1/3),this.g=$u(o,r,t),this.b=$u(o,r,t-1/3)}return Ee.colorSpaceToWorking(this,s),this}setStyle(t,e=Xn){function n(r){r!==void 0&&parseFloat(r)<1&&ae("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:ae("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);ae("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Xn){let n=R0[t.toLowerCase()];return n!==void 0?this.setHex(n,e):ae("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ds(t.r),this.g=Ds(t.g),this.b=Ds(t.b),this}copyLinearToSRGB(t){return this.r=Ao(t.r),this.g=Ao(t.g),this.b=Ao(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Xn){return Ee.workingToColorSpace(kn.copy(this),t),Math.round(Me(kn.r*255,0,255))*65536+Math.round(Me(kn.g*255,0,255))*256+Math.round(Me(kn.b*255,0,255))}getHexString(t=Xn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Ee.workingColorSpace){Ee.workingToColorSpace(kn.copy(this),e);let n=kn.r,s=kn.g,r=kn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,u=(a+o)/2;if(a===o)l=0,c=0;else{let h=o-a;switch(c=u<=.5?h/(o+a):h/(2-o-a),o){case n:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-n)/h+2;break;case r:l=(n-s)/h+4;break}l/=6}return t.h=l,t.s=c,t.l=u,t}getRGB(t,e=Ee.workingColorSpace){return Ee.workingToColorSpace(kn.copy(this),e),t.r=kn.r,t.g=kn.g,t.b=kn.b,t}getStyle(t=Xn){Ee.workingToColorSpace(kn.copy(this),t);let e=kn.r,n=kn.g,s=kn.b;return t!==Xn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Qs),this.setHSL(Qs.h+t,Qs.s+e,Qs.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Qs),t.getHSL(nc);let n=Xu(Qs.h,nc.h,e),s=Xu(Qs.s,nc.s,e),r=Xu(Qs.l,nc.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},kn=new pe;pe.NAMES=R0;var Pa=class i{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new pe(t),this.density=e}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var Uo=class extends Ke{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Fi,this.environmentIntensity=1,this.environmentRotation=new Fi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Di=new k,Rs=new k,Ku=new k,Ps=new k,mo=new k,go=new k,wp=new k,Qu=new k,tf=new k,ef=new k,nf=new Ze,sf=new Ze,rf=new Ze,ir=class i{constructor(t=new k,e=new k,n=new k){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Di.subVectors(t,e),s.cross(Di);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Di.subVectors(s,e),Rs.subVectors(n,e),Ku.subVectors(t,e);let o=Di.dot(Di),a=Di.dot(Rs),l=Di.dot(Ku),c=Rs.dot(Rs),u=Rs.dot(Ku),h=o*c-a*a;if(h===0)return r.set(0,0,0),null;let d=1/h,f=(c*l-a*u)*d,p=(o*u-a*l)*d;return r.set(1-f-p,p,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Ps)===null?!1:Ps.x>=0&&Ps.y>=0&&Ps.x+Ps.y<=1}static getInterpolation(t,e,n,s,r,o,a,l){return this.getBarycoord(t,e,n,s,Ps)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Ps.x),l.addScaledVector(o,Ps.y),l.addScaledVector(a,Ps.z),l)}static getInterpolatedAttribute(t,e,n,s,r,o){return nf.setScalar(0),sf.setScalar(0),rf.setScalar(0),nf.fromBufferAttribute(t,e),sf.fromBufferAttribute(t,n),rf.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(nf,r.x),o.addScaledVector(sf,r.y),o.addScaledVector(rf,r.z),o}static isFrontFacing(t,e,n,s){return Di.subVectors(n,e),Rs.subVectors(t,e),Di.cross(Rs).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Di.subVectors(this.c,this.b),Rs.subVectors(this.a,this.b),Di.cross(Rs).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;mo.subVectors(s,n),go.subVectors(r,n),Qu.subVectors(t,n);let l=mo.dot(Qu),c=go.dot(Qu);if(l<=0&&c<=0)return e.copy(n);tf.subVectors(t,s);let u=mo.dot(tf),h=go.dot(tf);if(u>=0&&h<=u)return e.copy(s);let d=l*h-u*c;if(d<=0&&l>=0&&u<=0)return o=l/(l-u),e.copy(n).addScaledVector(mo,o);ef.subVectors(t,r);let f=mo.dot(ef),p=go.dot(ef);if(p>=0&&f<=p)return e.copy(r);let x=f*c-l*p;if(x<=0&&c>=0&&p<=0)return a=c/(c-p),e.copy(n).addScaledVector(go,a);let g=u*p-f*h;if(g<=0&&h-u>=0&&f-p>=0)return wp.subVectors(r,s),a=(h-u)/(h-u+(f-p)),e.copy(s).addScaledVector(wp,a);let m=1/(g+x+d);return o=x*m,a=d*m,e.copy(n).addScaledVector(mo,o).addScaledVector(go,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},bi=class{constructor(t=new k(1/0,1/0,1/0),e=new k(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Ni.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Ni.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Ni.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Ni):Ni.fromBufferAttribute(r,o),Ni.applyMatrix4(t.matrixWorld),this.expandByPoint(Ni);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ic.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ic.copy(n.boundingBox)),ic.applyMatrix4(t.matrixWorld),this.union(ic)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Ni),Ni.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(va),sc.subVectors(this.max,va),xo.subVectors(t.a,va),vo.subVectors(t.b,va),_o.subVectors(t.c,va),tr.subVectors(vo,xo),er.subVectors(_o,vo),Ir.subVectors(xo,_o);let e=[0,-tr.z,tr.y,0,-er.z,er.y,0,-Ir.z,Ir.y,tr.z,0,-tr.x,er.z,0,-er.x,Ir.z,0,-Ir.x,-tr.y,tr.x,0,-er.y,er.x,0,-Ir.y,Ir.x,0];return!of(e,xo,vo,_o,sc)||(e=[1,0,0,0,1,0,0,0,1],!of(e,xo,vo,_o,sc))?!1:(rc.crossVectors(tr,er),e=[rc.x,rc.y,rc.z],of(e,xo,vo,_o,sc))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Ni).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Ni).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Is[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Is[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Is[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Is[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Is[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Is[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Is[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Is[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Is),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Is=[new k,new k,new k,new k,new k,new k,new k,new k],Ni=new k,ic=new bi,xo=new k,vo=new k,_o=new k,tr=new k,er=new k,Ir=new k,va=new k,sc=new k,rc=new k,Lr=new k;function of(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Lr.fromArray(i,r);let a=s.x*Math.abs(Lr.x)+s.y*Math.abs(Lr.y)+s.z*Math.abs(Lr.z),l=t.dot(Lr),c=e.dot(Lr),u=n.dot(Lr);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>a)return!1}return!0}var xn=new k,oc=new ht,ng=0,ci=class extends os{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ng++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=w0,this.updateRanges=[],this.gpuType=Si,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)oc.fromBufferAttribute(this,e),oc.applyMatrix3(t),this.setXY(e,oc.x,oc.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)xn.fromBufferAttribute(this,e),xn.applyMatrix3(t),this.setXYZ(e,xn.x,xn.y,xn.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)xn.fromBufferAttribute(this,e),xn.applyMatrix4(t),this.setXYZ(e,xn.x,xn.y,xn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)xn.fromBufferAttribute(this,e),xn.applyNormalMatrix(t),this.setXYZ(e,xn.x,xn.y,xn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)xn.fromBufferAttribute(this,e),xn.transformDirection(t),this.setXYZ(e,xn.x,xn.y,xn.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=ga(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Kn(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=ga(e,this.array)),e}setX(t,e){return this.normalized&&(e=Kn(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=ga(e,this.array)),e}setY(t,e){return this.normalized&&(e=Kn(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=ga(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Kn(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=ga(e,this.array)),e}setW(t,e){return this.normalized&&(e=Kn(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Kn(e,this.array),n=Kn(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=Kn(e,this.array),n=Kn(n,this.array),s=Kn(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=Kn(e,this.array),n=Kn(n,this.array),s=Kn(s,this.array),r=Kn(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}};var Ia=class extends ci{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var La=class extends ci{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var jt=class extends ci{constructor(t,e,n){super(new Float32Array(t),e,n)}},ig=new bi,_a=new k,af=new k,as=class{constructor(t=new k,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):ig.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;_a.subVectors(t,this.center);let e=_a.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(_a,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(af.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(_a.copy(t.center).add(af)),this.expandByPoint(_a.copy(t.center).sub(af))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},sg=0,yi=new Te,lf=new Ke,yo=new k,ai=new bi,ya=new bi,An=new k,Re=class i extends os{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:sg++}),this.uuid=Jo(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(H1(t)?La:Ia)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new he().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return yi.makeRotationFromQuaternion(t),this.applyMatrix4(yi),this}rotateX(t){return yi.makeRotationX(t),this.applyMatrix4(yi),this}rotateY(t){return yi.makeRotationY(t),this.applyMatrix4(yi),this}rotateZ(t){return yi.makeRotationZ(t),this.applyMatrix4(yi),this}translate(t,e,n){return yi.makeTranslation(t,e,n),this.applyMatrix4(yi),this}scale(t,e,n){return yi.makeScale(t,e,n),this.applyMatrix4(yi),this}lookAt(t){return lf.lookAt(t),lf.updateMatrix(),this.applyMatrix4(lf.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(yo).negate(),this.translate(yo.x,yo.y,yo.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new jt(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&ae("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new bi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){oe("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new k(-1/0,-1/0,-1/0),new k(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];ai.setFromBufferAttribute(r),this.morphTargetsRelative?(An.addVectors(this.boundingBox.min,ai.min),this.boundingBox.expandByPoint(An),An.addVectors(this.boundingBox.max,ai.max),this.boundingBox.expandByPoint(An)):(this.boundingBox.expandByPoint(ai.min),this.boundingBox.expandByPoint(ai.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&oe('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new as);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){oe("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new k,1/0);return}if(t){let n=this.boundingSphere.center;if(ai.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];ya.setFromBufferAttribute(a),this.morphTargetsRelative?(An.addVectors(ai.min,ya.min),ai.expandByPoint(An),An.addVectors(ai.max,ya.max),ai.expandByPoint(An)):(ai.expandByPoint(ya.min),ai.expandByPoint(ya.max))}ai.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)An.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(An));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let c=0,u=a.count;c<u;c++)An.fromBufferAttribute(a,c),l&&(yo.fromBufferAttribute(t,c),An.add(yo)),s=Math.max(s,n.distanceToSquared(An))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&oe('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){oe("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new ci(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],l=[];for(let v=0;v<n.count;v++)a[v]=new k,l[v]=new k;let c=new k,u=new k,h=new k,d=new ht,f=new ht,p=new ht,x=new k,g=new k;function m(v,T,E){c.fromBufferAttribute(n,v),u.fromBufferAttribute(n,T),h.fromBufferAttribute(n,E),d.fromBufferAttribute(r,v),f.fromBufferAttribute(r,T),p.fromBufferAttribute(r,E),u.sub(c),h.sub(c),f.sub(d),p.sub(d);let C=1/(f.x*p.y-p.x*f.y);isFinite(C)&&(x.copy(u).multiplyScalar(p.y).addScaledVector(h,-f.y).multiplyScalar(C),g.copy(h).multiplyScalar(f.x).addScaledVector(u,-p.x).multiplyScalar(C),a[v].add(x),a[T].add(x),a[E].add(x),l[v].add(g),l[T].add(g),l[E].add(g))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let v=0,T=y.length;v<T;++v){let E=y[v],C=E.start,P=E.count;for(let D=C,I=C+P;D<I;D+=3)m(t.getX(D+0),t.getX(D+1),t.getX(D+2))}let M=new k,_=new k,b=new k,S=new k;function w(v){b.fromBufferAttribute(s,v),S.copy(b);let T=a[v];M.copy(T),M.sub(b.multiplyScalar(b.dot(T))).normalize(),_.crossVectors(S,T);let C=_.dot(l[v])<0?-1:1;o.setXYZW(v,M.x,M.y,M.z,C)}for(let v=0,T=y.length;v<T;++v){let E=y[v],C=E.start,P=E.count;for(let D=C,I=C+P;D<I;D+=3)w(t.getX(D+0)),w(t.getX(D+1)),w(t.getX(D+2))}this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new ci(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let s=new k,r=new k,o=new k,a=new k,l=new k,c=new k,u=new k,h=new k;if(t)for(let d=0,f=t.count;d<f;d+=3){let p=t.getX(d+0),x=t.getX(d+1),g=t.getX(d+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,g),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),a.fromBufferAttribute(n,p),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,g),a.add(u),l.add(u),c.add(u),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),n.setXYZ(d+0,u.x,u.y,u.z),n.setXYZ(d+1,u.x,u.y,u.z),n.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)An.fromBufferAttribute(t,e),An.normalize(),t.setXYZ(e,An.x,An.y,An.z)}toNonIndexed(){function t(a,l){let c=a.array,u=a.itemSize,h=a.normalized,d=new c.constructor(l.length*u),f=0,p=0;for(let x=0,g=l.length;x<g;x++){a.isInterleavedBufferAttribute?f=l[x]*a.data.stride+a.offset:f=l[x]*u;for(let m=0;m<u;m++)d[p++]=c[f++]}return new ci(d,u,h)}if(this.index===null)return ae("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=t(l,n);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let u=0,h=c.length;u<h;u++){let d=c[u],f=t(d,n);l.push(f)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],u=[];for(let h=0,d=c.length;h<d;h++){let f=c[h];u.push(f.toJSON(t.data))}u.length>0&&(s[l]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let u=s[c];this.setAttribute(c,u.clone(e))}let r=t.morphAttributes;for(let c in r){let u=[],h=r[c];for(let d=0,f=h.length;d<f;d++)u.push(h[d].clone(e));this.morphAttributes[c]=u}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,u=o.length;c<u;c++){let h=o[c];this.addGroup(h.start,h.count,h.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var cf=new k,rg=new k,og=new he,li=class{constructor(t=new k(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=cf.subVectors(n,e).cross(rg.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(cf),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(s,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||og.getNormalMatrix(t),s=this.coplanarPoint(cf).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},ag=0,sr=class extends os{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ag++}),this.uuid=Jo(),this.name="",this.type="Material",this.blending=qo,this.side=us,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=If,this.blendDst=Lf,this.blendEquation=kr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new pe(0,0,0),this.blendAlpha=0,this.depthFunc=Co,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=x0,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Sc,this.stencilZFail=Sc,this.stencilZPass=Sc,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){ae(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){ae(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new pe().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=t.iridescenceThicknessRange),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new li().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new ht().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ht().fromArray(t.clearcoatNormalScale)),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Ls=new k,hf=new k,ac=new k,lc=new k,Da=class{constructor(t=new k,e=new k(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ls)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Ls.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ls.copy(this.origin).addScaledVector(this.direction,e),Ls.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){hf.copy(t).add(e).multiplyScalar(.5),ac.copy(e).sub(t).normalize(),lc.copy(this.origin).sub(hf);let r=t.distanceTo(e)*.5,o=-this.direction.dot(ac),a=lc.dot(this.direction),l=-lc.dot(ac),c=lc.lengthSq(),u=Math.abs(1-o*o),h,d,f,p;if(u>0)if(h=o*l-a,d=o*a-l,p=r*u,h>=0)if(d>=-p)if(d<=p){let x=1/u;h*=x,d*=x,f=h*(h+o*d+2*a)+d*(o*h+d+2*l)+c}else d=r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*l)+c;else d=-r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*l)+c;else d<=-p?(h=Math.max(0,-(-o*r+a)),d=h>0?-r:Math.min(Math.max(-r,-l),r),f=-h*h+d*(d+2*l)+c):d<=p?(h=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(h=Math.max(0,-(o*r+a)),d=h>0?r:Math.min(Math.max(-r,-l),r),f=-h*h+d*(d+2*l)+c);else d=o>0?-r:r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(hf).addScaledVector(ac,d),f}intersectSphere(t,e){if(t.radius<0)return null;Ls.subVectors(t.center,this.origin);let n=Ls.dot(this.direction),s=Ls.dot(Ls)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,l,c=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,s=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,s=(t.min.x-d.x)*c),u>=0?(r=(t.min.y-d.y)*u,o=(t.max.y-d.y)*u):(r=(t.max.y-d.y)*u,o=(t.min.y-d.y)*u),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(t.min.z-d.z)*h,l=(t.max.z-d.z)*h):(a=(t.max.z-d.z)*h,l=(t.min.z-d.z)*h),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Ls)!==null}intersectTriangle(t,e,n,s,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,u=a.z,h=t.x-o.x,d=t.y-o.y,f=t.z-o.z,p=e.x-o.x,x=e.y-o.y,g=e.z-o.z,m=n.x-o.x,y=n.y-o.y,M=n.z-o.z,_=Math.abs(l),b=Math.abs(c),S=Math.abs(u),w,v,T,E,C,P,D,I,N,U,B,O;if(_>=b&&_>=S?(T=l,P=h,N=p,O=m,l>=0?(w=c,v=u,E=d,C=f,D=x,I=g,U=y,B=M):(w=u,v=c,E=f,C=d,D=g,I=x,U=M,B=y)):b>=S?(T=c,P=d,N=x,O=y,c>=0?(w=u,v=l,E=f,C=h,D=g,I=p,U=M,B=m):(w=l,v=u,E=h,C=f,D=p,I=g,U=m,B=M)):(T=u,P=f,N=g,O=M,u>=0?(w=l,v=c,E=h,C=d,D=p,I=x,U=m,B=y):(w=c,v=l,E=d,C=h,D=x,I=p,U=y,B=m)),T===0)return null;let z=w/T,Y=v/T,j=1/T,ct=E-z*P,ft=C-Y*P,Dt=D-z*N,Gt=I-Y*N,Bt=U-z*O,et=B-Y*O,st=Bt*Gt-et*Dt,xt=ct*et-ft*Bt,Kt=Dt*ft-Gt*ct;if(s){if(st<0||xt<0||Kt<0)return null}else if((st<0||xt<0||Kt<0)&&(st>0||xt>0||Kt>0))return null;let Lt=st+xt+Kt;if(Lt===0)return null;let ie=j*(st*P+xt*N+Kt*O);return(Lt>0?ie<0:ie>0)?null:this.at(ie/Lt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Qn=class extends sr{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new pe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Fi,this.combine=nh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Tp=new Te,Dr=new Da,cc=new as,Ap=new k,hc=new k,uc=new k,fc=new k,uf=new k,dc=new k,Ep=new k,pc=new k,Un=class extends Ke{constructor(t=new Re,e=new Qn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){dc.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let u=a[l],h=r[l];u!==0&&(uf.fromBufferAttribute(h,t),o?dc.addScaledVector(uf,u):dc.addScaledVector(uf.sub(e),u))}e.add(dc)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),cc.copy(n.boundingSphere),cc.applyMatrix4(r),Dr.copy(t.ray).recast(t.near),!(cc.containsPoint(Dr.origin)===!1&&(Dr.intersectSphere(cc,Ap)===null||Dr.origin.distanceToSquared(Ap)>(t.far-t.near)**2))&&(Tp.copy(r).invert(),Dr.copy(t.ray).applyMatrix4(Tp),!(n.boundingBox!==null&&Dr.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Dr)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,x=d.length;p<x;p++){let g=d[p],m=o[g.materialIndex],y=Math.max(g.start,f.start),M=Math.min(a.count,Math.min(g.start+g.count,f.start+f.count));for(let _=y,b=M;_<b;_+=3){let S=a.getX(_),w=a.getX(_+1),v=a.getX(_+2);s=mc(this,m,t,n,c,u,h,S,w,v),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,f.start),x=Math.min(a.count,f.start+f.count);for(let g=p,m=x;g<m;g+=3){let y=a.getX(g),M=a.getX(g+1),_=a.getX(g+2);s=mc(this,o,t,n,c,u,h,y,M,_),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,x=d.length;p<x;p++){let g=d[p],m=o[g.materialIndex],y=Math.max(g.start,f.start),M=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let _=y,b=M;_<b;_+=3){let S=_,w=_+1,v=_+2;s=mc(this,m,t,n,c,u,h,S,w,v),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,f.start),x=Math.min(l.count,f.start+f.count);for(let g=p,m=x;g<m;g+=3){let y=g,M=g+1,_=g+2;s=mc(this,o,t,n,c,u,h,y,M,_),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}};function lg(i,t,e,n,s,r,o,a){let l;if(t.side===Fn?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,t.side===us,a),l===null)return null;pc.copy(a),pc.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(pc);return c<e.near||c>e.far?null:{distance:c,point:pc.clone(),object:i}}function mc(i,t,e,n,s,r,o,a,l,c){i.getVertexPosition(a,hc),i.getVertexPosition(l,uc),i.getVertexPosition(c,fc);let u=lg(i,t,e,n,hc,uc,fc,Ep);if(u){let h=new k;ir.getBarycoord(Ep,hc,uc,fc,h),s&&(u.uv=ir.getInterpolatedAttribute(s,a,l,c,h,new ht)),r&&(u.uv1=ir.getInterpolatedAttribute(r,a,l,c,h,new ht)),o&&(u.normal=ir.getInterpolatedAttribute(o,a,l,c,h,new k),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let d={a,b:l,c,normal:new k,materialIndex:0};ir.getNormal(hc,uc,fc,d.normal),u.face=d,u.barycoord=h}return u}var Na=class extends En{constructor(t=null,e=1,n=1,s,r,o,a,l,c=vn,u=vn,h,d){super(null,o,a,l,c,u,s,r,h,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Fr=class extends ci{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Mo=new Te,Cp=new Te,gc=[],Rp=new bi,cg=new Te,Ma=new Un,ba=new as,ti=class extends Un{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Fr(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,cg)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new bi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Mo),Rp.copy(t.boundingBox).applyMatrix4(Mo),this.boundingBox.union(Rp)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new as),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Mo),ba.copy(t.boundingSphere).applyMatrix4(Mo),this.boundingSphere.union(ba)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(Ma.geometry=this.geometry,Ma.material=this.material,Ma.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ba.copy(this.boundingSphere),ba.applyMatrix4(n),t.ray.intersectsSphere(ba)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Mo),Cp.multiplyMatrices(n,Mo),Ma.matrixWorld=Cp,Ma.raycast(t,gc);for(let o=0,a=gc.length;o<a;o++){let l=gc[o];l.instanceId=r,l.object=this,e.push(l)}gc.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Fr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Na(new Float32Array(s*this.count),s,this.count,ch,Si));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*t;return r[l]=a,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Nr=new as,hg=new ht(.5,.5),xc=new k,Fo=class{constructor(t=new li,e=new li,n=new li,s=new li,r=new li,o=new li){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Ui,n=!1){let s=this.planes,r=t.elements,o=r[0],a=r[1],l=r[2],c=r[3],u=r[4],h=r[5],d=r[6],f=r[7],p=r[8],x=r[9],g=r[10],m=r[11],y=r[12],M=r[13],_=r[14],b=r[15];if(s[0].setComponents(c-o,f-u,m-p,b-y).normalize(),s[1].setComponents(c+o,f+u,m+p,b+y).normalize(),s[2].setComponents(c+a,f+h,m+x,b+M).normalize(),s[3].setComponents(c-a,f-h,m-x,b-M).normalize(),n)s[4].setComponents(l,d,g,_).normalize(),s[5].setComponents(c-l,f-d,m-g,b-_).normalize();else if(s[4].setComponents(c-l,f-d,m-g,b-_).normalize(),e===Ui)s[5].setComponents(c+l,f+d,m+g,b+_).normalize();else if(e===Ro)s[5].setComponents(l,d,g,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Nr.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Nr.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Nr)}intersectsSprite(t){Nr.center.set(0,0,0);let e=hg.distanceTo(t.center);return Nr.radius=.7071067811865476+e,Nr.applyMatrix4(t.matrixWorld),this.intersectsSphere(Nr)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(xc.x=s.normal.x>0?t.max.x:t.min.x,xc.y=s.normal.y>0?t.max.y:t.min.y,xc.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(xc)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Ua=class extends En{constructor(t,e){super({width:t,height:e}),this.isFramebufferTexture=!0,this.magFilter=vn,this.minFilter=vn,this.generateMipmaps=!1,this.needsUpdate=!0}};var Fa=class extends En{constructor(t=[],e=cr,n,s,r,o,a,l,c,u){super(t,e,n,s,r,o,a,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}};var Bi=class extends En{constructor(t,e,n=ni,s,r,o,a=vn,l=vn,c,u=rs,h=1){if(u!==rs&&u!==ur)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:h};super(d,s,r,o,a,l,u,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Lo(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Oc=class extends Bi{constructor(t,e=ni,n=cr,s,r,o=vn,a=vn,l,c=rs){let u={width:t,height:t,depth:1},h=[u,u,u,u,u,u];super(t,t,e,n,s,r,o,a,l,c),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Ba=class extends En{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},ls=class i extends Re{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],u=[],h=[],d=0,f=0;p("z","y","x",-1,-1,n,e,t,o,r,0),p("z","y","x",1,-1,n,e,-t,o,r,1),p("x","z","y",1,1,t,n,e,s,o,2),p("x","z","y",1,-1,t,n,-e,s,o,3),p("x","y","z",1,-1,t,e,n,s,r,4),p("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new jt(c,3)),this.setAttribute("normal",new jt(u,3)),this.setAttribute("uv",new jt(h,2));function p(x,g,m,y,M,_,b,S,w,v,T){let E=_/w,C=b/v,P=_/2,D=b/2,I=S/2,N=w+1,U=v+1,B=0,O=0,z=new k;for(let Y=0;Y<U;Y++){let j=Y*C-D;for(let ct=0;ct<N;ct++){let ft=ct*E-P;z[x]=ft*y,z[g]=j*M,z[m]=I,c.push(z.x,z.y,z.z),z[x]=0,z[g]=0,z[m]=S>0?1:-1,u.push(z.x,z.y,z.z),h.push(ct/w),h.push(1-Y/v),B+=1}}for(let Y=0;Y<v;Y++)for(let j=0;j<w;j++){let ct=d+j+N*Y,ft=d+j+N*(Y+1),Dt=d+(j+1)+N*(Y+1),Gt=d+(j+1)+N*Y;l.push(ct,ft,Gt),l.push(ft,Dt,Gt),O+=6}a.addGroup(f,O,T),f+=O,d+=B}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var sn=class i extends Re{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let u=[],h=[],d=[],f=[],p=0,x=[],g=n/2,m=0;y(),o===!1&&(t>0&&M(!0),e>0&&M(!1)),this.setIndex(u),this.setAttribute("position",new jt(h,3)),this.setAttribute("normal",new jt(d,3)),this.setAttribute("uv",new jt(f,2));function y(){let _=new k,b=new k,S=0,w=(e-t)/n;for(let v=0;v<=r;v++){let T=[],E=v/r,C=E*(e-t)+t;for(let P=0;P<=s;P++){let D=P/s,I=D*l+a,N=Math.sin(I),U=Math.cos(I);b.x=C*N,b.y=-E*n+g,b.z=C*U,h.push(b.x,b.y,b.z),_.set(N,w,U).normalize(),d.push(_.x,_.y,_.z),f.push(D,1-E),T.push(p++)}x.push(T)}for(let v=0;v<s;v++)for(let T=0;T<r;T++){let E=x[T][v],C=x[T+1][v],P=x[T+1][v+1],D=x[T][v+1];(t>0||T!==0)&&(u.push(E,C,D),S+=3),(e>0||T!==r-1)&&(u.push(C,P,D),S+=3)}c.addGroup(m,S,0),m+=S}function M(_){let b=p,S=new ht,w=new k,v=0,T=_===!0?t:e,E=_===!0?1:-1;for(let P=1;P<=s;P++)h.push(0,g*E,0),d.push(0,E,0),f.push(.5,.5),p++;let C=p;for(let P=0;P<=s;P++){let I=P/s*l+a,N=Math.cos(I),U=Math.sin(I);w.x=T*U,w.y=g*E,w.z=T*N,h.push(w.x,w.y,w.z),d.push(0,E,0),S.x=N*.5+.5,S.y=U*.5*E+.5,f.push(S.x,S.y),p++}for(let P=0;P<s;P++){let D=b+P,I=C+P;_===!0?u.push(I,I+1,D):u.push(I+1,I,D),v+=3}c.addGroup(m,v,_===!0?1:2),m+=v}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Bo=class i extends sn{constructor(t=1,e=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Oa=class i extends Re{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};let r=[],o=[];a(s),c(n),u(),this.setAttribute("position",new jt(r,3)),this.setAttribute("normal",new jt(r.slice(),3)),this.setAttribute("uv",new jt(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(y){let M=new k,_=new k,b=new k;for(let S=0;S<e.length;S+=3)f(e[S+0],M),f(e[S+1],_),f(e[S+2],b),l(M,_,b,y)}function l(y,M,_,b){let S=b+1,w=[];for(let v=0;v<=S;v++){w[v]=[];let T=y.clone().lerp(_,v/S),E=M.clone().lerp(_,v/S),C=S-v;for(let P=0;P<=C;P++)P===0&&v===S?w[v][P]=T:w[v][P]=T.clone().lerp(E,P/C)}for(let v=0;v<S;v++)for(let T=0;T<2*(S-v)-1;T++){let E=Math.floor(T/2);T%2===0?(d(w[v][E+1]),d(w[v+1][E]),d(w[v][E])):(d(w[v][E+1]),d(w[v+1][E+1]),d(w[v+1][E]))}}function c(y){let M=new k;for(let _=0;_<r.length;_+=3)M.x=r[_+0],M.y=r[_+1],M.z=r[_+2],M.normalize().multiplyScalar(y),r[_+0]=M.x,r[_+1]=M.y,r[_+2]=M.z}function u(){let y=new k;for(let M=0;M<r.length;M+=3){y.x=r[M+0],y.y=r[M+1],y.z=r[M+2];let _=g(y)/2/Math.PI+.5,b=m(y)/Math.PI+.5;o.push(_,1-b)}p(),h()}function h(){for(let y=0;y<o.length;y+=6){let M=o[y+0],_=o[y+2],b=o[y+4],S=Math.max(M,_,b),w=Math.min(M,_,b);S>.9&&w<.1&&(M<.2&&(o[y+0]+=1),_<.2&&(o[y+2]+=1),b<.2&&(o[y+4]+=1))}}function d(y){r.push(y.x,y.y,y.z)}function f(y,M){let _=y*3;M.x=t[_+0],M.y=t[_+1],M.z=t[_+2]}function p(){let y=new k,M=new k,_=new k,b=new k,S=new ht,w=new ht,v=new ht;for(let T=0,E=0;T<r.length;T+=9,E+=6){y.set(r[T+0],r[T+1],r[T+2]),M.set(r[T+3],r[T+4],r[T+5]),_.set(r[T+6],r[T+7],r[T+8]),S.set(o[E+0],o[E+1]),w.set(o[E+2],o[E+3]),v.set(o[E+4],o[E+5]),b.copy(y).add(M).add(_).divideScalar(3);let C=g(b);x(S,E+0,y,C),x(w,E+2,M,C),x(v,E+4,_,C)}}function x(y,M,_,b){b<0&&y.x===1&&(o[M]=y.x-1),_.x===0&&_.z===0&&(o[M]=b/2/Math.PI+.5)}function g(y){return Math.atan2(y.z,-y.x)}function m(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.detail)}};var Yn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ae("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,o;e?o=e:o=t*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=n[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===o)return s/(r-1);let u=n[s],d=n[s+1]-u,f=(o-u)/d;return(s+f)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=e||(o.isVector2?new ht:new k);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new k,s=[],r=[],o=[],a=new k,l=new Te;for(let f=0;f<=t;f++){let p=f/t;s[f]=this.getTangentAt(p,new k)}r[0]=new k,o[0]=new k;let c=Number.MAX_VALUE,u=Math.abs(s[0].x),h=Math.abs(s[0].y),d=Math.abs(s[0].z);u<=c&&(c=u,n.set(1,0,0)),h<=c&&(c=h,n.set(0,1,0)),d<=c&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();let p=Math.acos(Me(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(a,p))}o[f].crossVectors(s[f],r[f])}if(e===!0){let f=Math.acos(Me(r[0].dot(r[t]),-1,1));f/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(f=-f);for(let p=1;p<=t;p++)r[p].applyMatrix4(l.makeRotationAxis(s[p],f*p)),o[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},Oo=class extends Yn{constructor(t=0,e=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(t,e=new ht){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let u=Math.cos(this.aRotation),h=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*u-f*h+this.aX,c=d*h+f*u+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},zc=class extends Oo{constructor(t,e,n,s,r,o){super(t,e,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function Jf(){let i=0,t=0,e=0,n=0;function s(r,o,a,l){i=r,t=a,e=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,u,h){let d=(o-r)/c-(a-r)/(c+u)+(a-o)/u,f=(a-o)/u-(l-o)/(u+h)+(l-a)/h;d*=u,f*=u,s(o,a,d,f)},calc:function(r){let o=r*r,a=o*r;return i+t*r+e*o+n*a}}}var Pp=new k,Ip=new k,ff=new Jf,df=new Jf,pf=new Jf,Oi=class extends Yn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new k){let n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,u;this.closed||a>0?c=s[(a-1)%r]:(Ip.subVectors(s[0],s[1]).add(s[0]),c=Ip);let h=s[a%r],d=s[(a+1)%r];if(this.closed||a+2<r?u=s[(a+2)%r]:(Pp.subVectors(s[r-1],s[r-2]).add(s[r-1]),u=Pp),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(h),f),x=Math.pow(h.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(u),f);x<1e-4&&(x=1),p<1e-4&&(p=x),g<1e-4&&(g=x),ff.initNonuniformCatmullRom(c.x,h.x,d.x,u.x,p,x,g),df.initNonuniformCatmullRom(c.y,h.y,d.y,u.y,p,x,g),pf.initNonuniformCatmullRom(c.z,h.z,d.z,u.z,p,x,g)}else this.curveType==="catmullrom"&&(ff.initCatmullRom(c.x,h.x,d.x,u.x,this.tension),df.initCatmullRom(c.y,h.y,d.y,u.y,this.tension),pf.initCatmullRom(c.z,h.z,d.z,u.z,this.tension));return n.set(ff.calc(l),df.calc(l),pf.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new k().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Lp(i,t,e,n,s){let r=(n-t)*.5,o=(s-e)*.5,a=i*i,l=i*a;return(2*e-2*n+r+o)*l+(-3*e+3*n-2*r-o)*a+r*i+e}function ug(i,t){let e=1-i;return e*e*t}function fg(i,t){return 2*(1-i)*i*t}function dg(i,t){return i*i*t}function wa(i,t,e,n){return ug(i,t)+fg(i,e)+dg(i,n)}function pg(i,t){let e=1-i;return e*e*e*t}function mg(i,t){let e=1-i;return 3*e*e*i*t}function gg(i,t){return 3*(1-i)*i*i*t}function xg(i,t){return i*i*i*t}function Ta(i,t,e,n,s){return pg(i,t)+mg(i,e)+gg(i,n)+xg(i,s)}var za=class extends Yn{constructor(t=new ht,e=new ht,n=new ht,s=new ht){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new ht){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ta(t,s.x,r.x,o.x,a.x),Ta(t,s.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Br=class extends Yn{constructor(t=new k,e=new k,n=new k,s=new k){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new k){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ta(t,s.x,r.x,o.x,a.x),Ta(t,s.y,r.y,o.y,a.y),Ta(t,s.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},ka=class extends Yn{constructor(t=new ht,e=new ht){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new ht){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new ht){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},zo=class extends Yn{constructor(t=new k,e=new k){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new k){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new k){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Va=class extends Yn{constructor(t=new ht,e=new ht,n=new ht){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new ht){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(wa(t,s.x,r.x,o.x),wa(t,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ga=class extends Yn{constructor(t=new k,e=new k,n=new k){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new k){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(wa(t,s.x,r.x,o.x),wa(t,s.y,r.y,o.y),wa(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ha=class extends Yn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new ht){let n=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],u=s[o>s.length-2?s.length-1:o+1],h=s[o>s.length-3?s.length-1:o+2];return n.set(Lp(a,l.x,c.x,u.x,h.x),Lp(a,l.y,c.y,u.y,h.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new ht().fromArray(s))}return this}},kc=Object.freeze({__proto__:null,ArcCurve:zc,CatmullRomCurve3:Oi,CubicBezierCurve:za,CubicBezierCurve3:Br,EllipseCurve:Oo,LineCurve:ka,LineCurve3:zo,QuadraticBezierCurve:Va,QuadraticBezierCurve3:Ga,SplineCurve:Ha}),ko=class extends Yn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new kc[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let o=s[r]-n,a=this.curves[r],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,l=o.getPoints(a);for(let c=0;c<l.length;c++){let u=l[c];n&&n.equals(u)||(e.push(u),n=u)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new kc[s.type]().fromJSON(s))}return this}},Wa=class extends ko{constructor(t){super(),this.type="Path",this.currentPoint=new ht,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new ka(this.currentPoint.clone(),new ht(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new Va(this.currentPoint.clone(),new ht(t,e),new ht(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,o){let a=new za(this.currentPoint.clone(),new ht(t,e),new ht(n,s),new ht(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new Ha(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,o){let a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+a,e+l,n,s,r,o),this}absarc(t,e,n,s,r,o){return this.absellipse(t,e,n,n,s,r,o),this}ellipse(t,e,n,s,r,o,a,l){let c=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(t+c,e+u,n,s,r,o,a,l),this}absellipse(t,e,n,s,r,o,a,l){let c=new Oo(t,e,n,s,r,o,a,l);if(this.curves.length>0){let h=c.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(c);let u=c.getPoint(1);return this.currentPoint.copy(u),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},hi=class extends Wa{constructor(t){super(t),this.uuid=Jo(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new Wa().fromJSON(s))}return this}};function vg(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=P0(i,0,s,e,!0),o=[];if(!r||r.next===r.prev)return o;let a,l,c;if(n&&(r=Sg(i,t,r,e)),i.length>80*e){a=i[0],l=i[1];let u=a,h=l;for(let d=e;d<s;d+=e){let f=i[d],p=i[d+1];f<a&&(a=f),p<l&&(l=p),f>u&&(u=f),p>h&&(h=p)}c=Math.max(u-a,h-l),c=c!==0?32767/c:0}return Xa(r,o,e,a,l,c,0),o}function P0(i,t,e,n,s){let r;if(s===Ng(i,t,e,n)>0)for(let o=t;o<e;o+=n)r=Dp(o/n|0,i[o],i[o+1],r);else for(let o=e-n;o>=t;o-=n)r=Dp(o/n|0,i[o],i[o+1],r);return r&&Vo(r,r.next)&&(Ya(r),r=r.next),r}function Or(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(Vo(e,e.next)||nn(e.prev,e,e.next)===0)){if(Ya(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Xa(i,t,e,n,s,r,o){if(!i)return;!o&&r&&Cg(i,n,s,r);let a=i;for(;i.prev!==i.next;){let l=i.prev,c=i.next;if(r?yg(i,n,s,r):_g(i)){t.push(l.i,i.i,c.i),Ya(i),i=c.next,a=c.next;continue}if(i=c,i===a){o?o===1?(i=Mg(Or(i),t),Xa(i,t,e,n,s,r,2)):o===2&&bg(i,t,e,n,s,r):Xa(Or(i),t,e,n,s,r,1);break}}}function _g(i){let t=i.prev,e=i,n=i.next;if(nn(t,e,n)>=0)return!1;let s=t.x,r=e.x,o=n.x,a=t.y,l=e.y,c=n.y,u=Math.min(s,r,o),h=Math.min(a,l,c),d=Math.max(s,r,o),f=Math.max(a,l,c),p=n.next;for(;p!==t;){if(p.x>=u&&p.x<=d&&p.y>=h&&p.y<=f&&Sa(s,a,r,l,o,c,p.x,p.y)&&nn(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function yg(i,t,e,n){let s=i.prev,r=i,o=i.next;if(nn(s,r,o)>=0)return!1;let a=s.x,l=r.x,c=o.x,u=s.y,h=r.y,d=o.y,f=Math.min(a,l,c),p=Math.min(u,h,d),x=Math.max(a,l,c),g=Math.max(u,h,d),m=Mf(f,p,t,e,n),y=Mf(x,g,t,e,n),M=i.prevZ,_=i.nextZ;for(;M&&M.z>=m&&_&&_.z<=y;){if(M.x>=f&&M.x<=x&&M.y>=p&&M.y<=g&&M!==s&&M!==o&&Sa(a,u,l,h,c,d,M.x,M.y)&&nn(M.prev,M,M.next)>=0||(M=M.prevZ,_.x>=f&&_.x<=x&&_.y>=p&&_.y<=g&&_!==s&&_!==o&&Sa(a,u,l,h,c,d,_.x,_.y)&&nn(_.prev,_,_.next)>=0))return!1;_=_.nextZ}for(;M&&M.z>=m;){if(M.x>=f&&M.x<=x&&M.y>=p&&M.y<=g&&M!==s&&M!==o&&Sa(a,u,l,h,c,d,M.x,M.y)&&nn(M.prev,M,M.next)>=0)return!1;M=M.prevZ}for(;_&&_.z<=y;){if(_.x>=f&&_.x<=x&&_.y>=p&&_.y<=g&&_!==s&&_!==o&&Sa(a,u,l,h,c,d,_.x,_.y)&&nn(_.prev,_,_.next)>=0)return!1;_=_.nextZ}return!0}function Mg(i,t){let e=i;do{let n=e.prev,s=e.next.next;!Vo(n,s)&&L0(n,e,e.next,s)&&qa(n,s)&&qa(s,n)&&(t.push(n.i,e.i,s.i),Ya(e),Ya(e.next),e=i=s),e=e.next}while(e!==i);return Or(e)}function bg(i,t,e,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&Ig(o,a)){let l=D0(o,a);o=Or(o,o.next),l=Or(l,l.next),Xa(o,t,e,n,s,r,0),Xa(l,t,e,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function Sg(i,t,e,n){let s=[];for(let r=0,o=t.length;r<o;r++){let a=t[r]*n,l=r<o-1?t[r+1]*n:i.length,c=P0(i,a,l,n,!1);c===c.next&&(c.steiner=!0),s.push(Pg(c))}s.sort(wg);for(let r=0;r<s.length;r++)e=Tg(s[r],e);return e}function wg(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function Tg(i,t){let e=Ag(i,t);if(!e)return t;let n=D0(e,i);return Or(n,n.next),Or(e,e.next)}function Ag(i,t){let e=t,n=i.x,s=i.y,r=-1/0,o;if(Vo(i,e))return e;do{if(Vo(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let h=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(h<=n&&h>r&&(r=h,o=e.x<e.next.x?e:e.next,h===n))return o}e=e.next}while(e!==t);if(!o)return null;let a=o,l=o.x,c=o.y,u=1/0;e=o;do{if(n>=e.x&&e.x>=l&&n!==e.x&&I0(s<c?n:r,s,l,c,s<c?r:n,s,e.x,e.y)){let h=Math.abs(s-e.y)/(n-e.x);qa(e,i)&&(h<u||h===u&&(e.x>o.x||e.x===o.x&&Eg(o,e)))&&(o=e,u=h)}e=e.next}while(e!==a);return o}function Eg(i,t){return nn(i.prev,i,t.prev)<0&&nn(t.next,i,i.next)<0}function Cg(i,t,e,n){let s=i;do s.z===0&&(s.z=Mf(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,Rg(s)}function Rg(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let o=n,a=0;for(let c=0;c<e&&(a++,o=o.nextZ,!!o);c++);let l=e;for(;a>0||l>0&&o;)a!==0&&(l===0||!o||n.z<=o.z)?(s=n,n=n.nextZ,a--):(s=o,o=o.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=o}r.nextZ=null,e*=2}while(t>1);return i}function Mf(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function Pg(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function I0(i,t,e,n,s,r,o,a){return(s-o)*(t-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(n-a)}function Sa(i,t,e,n,s,r,o,a){return!(i===o&&t===a)&&I0(i,t,e,n,s,r,o,a)}function Ig(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!Lg(i,t)&&(qa(i,t)&&qa(t,i)&&Dg(i,t)&&(nn(i.prev,i,t.prev)||nn(i,t.prev,t))||Vo(i,t)&&nn(i.prev,i,i.next)>0&&nn(t.prev,t,t.next)>0)}function nn(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function Vo(i,t){return i.x===t.x&&i.y===t.y}function L0(i,t,e,n){let s=_c(nn(i,t,e)),r=_c(nn(i,t,n)),o=_c(nn(e,n,i)),a=_c(nn(e,n,t));return!!(s!==r&&o!==a||s===0&&vc(i,e,t)||r===0&&vc(i,n,t)||o===0&&vc(e,i,n)||a===0&&vc(e,t,n))}function vc(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function _c(i){return i>0?1:i<0?-1:0}function Lg(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&L0(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function qa(i,t){return nn(i.prev,i,i.next)<0?nn(i,t,i.next)>=0&&nn(i,i.prev,t)>=0:nn(i,t,i.prev)<0||nn(i,i.next,t)<0}function Dg(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function D0(i,t){let e=bf(i.i,i.x,i.y),n=bf(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function Dp(i,t,e,n){let s=bf(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Ya(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function bf(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Ng(i,t,e,n){let s=0;for(let r=t,o=e-n;r<e;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}var Sf=class{static triangulate(t,e,n=2){return vg(t,e,n)}},ss=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];Np(t),Up(n,t);let o=t.length;e.forEach(Np);for(let l=0;l<e.length;l++)s.push(o),o+=e[l].length,Up(n,e[l]);let a=Sf.triangulate(n,s);for(let l=0;l<a.length;l+=3)r.push(a.slice(l,l+3));return r}};function Np(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function Up(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var cs=class i extends Re{constructor(t=new hi([new ht(.5,.5),new ht(-.5,.5),new ht(-.5,-.5),new ht(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,s=[],r=[];for(let a=0,l=t.length;a<l;a++){let c=t[a];o(c)}this.setAttribute("position",new jt(s,3)),this.setAttribute("uv",new jt(r,2)),this.computeVertexNormals();function o(a){let l=[],c=e.curveSegments!==void 0?e.curveSegments:12,u=e.steps!==void 0?e.steps:1,h=e.depth!==void 0?e.depth:1,d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,p=e.bevelSize!==void 0?e.bevelSize:f-.1,x=e.bevelOffset!==void 0?e.bevelOffset:0,g=e.bevelSegments!==void 0?e.bevelSegments:3,m=e.extrudePath,y=e.UVGenerator!==void 0?e.UVGenerator:Ug,M,_=!1,b,S,w,v;if(m){M=m.getSpacedPoints(u),_=!0,d=!1;let rt=m.isCatmullRomCurve3?m.closed:!1;b=m.computeFrenetFrames(u,rt),S=new k,w=new k,v=new k}d||(g=0,f=0,p=0,x=0);let T=a.extractPoints(c),E=T.shape,C=T.holes;if(!ss.isClockWise(E)){E=E.reverse();for(let rt=0,ut=C.length;rt<ut;rt++){let pt=C[rt];ss.isClockWise(pt)&&(C[rt]=pt.reverse())}}function D(rt){let pt=10000000000000001e-36,mt=rt[0];for(let yt=1;yt<=rt.length;yt++){let se=yt%rt.length,ee=rt[se],ce=ee.x-mt.x,fe=ee.y-mt.y,V=ce*ce+fe*fe,Be=Math.max(Math.abs(ee.x),Math.abs(ee.y),Math.abs(mt.x),Math.abs(mt.y)),Se=pt*Be*Be;if(V<=Se){rt.splice(se,1),yt--;continue}mt=ee}}D(E),C.forEach(D);let I=C.length,N=E;for(let rt=0;rt<I;rt++){let ut=C[rt];E=E.concat(ut)}function U(rt,ut,pt){return ut||oe("ExtrudeGeometry: vec does not exist"),rt.clone().addScaledVector(ut,pt)}let B=E.length;function O(rt,ut,pt){let mt,yt,se,ee=rt.x-ut.x,ce=rt.y-ut.y,fe=pt.x-rt.x,V=pt.y-rt.y,Be=ee*ee+ce*ce,Se=ee*V-ce*fe;if(Math.abs(Se)>Number.EPSILON){let L=Math.sqrt(Be),A=Math.sqrt(fe*fe+V*V),Z=ut.x-ce/L,K=ut.y+ee/L,nt=pt.x-V/A,gt=pt.y+fe/A,_t=((nt-Z)*V-(gt-K)*fe)/(ee*V-ce*fe);mt=Z+ee*_t-rt.x,yt=K+ce*_t-rt.y;let it=mt*mt+yt*yt;if(it<=2)return new ht(mt,yt);se=Math.sqrt(it/2)}else{let L=!1;ee>Number.EPSILON?fe>Number.EPSILON&&(L=!0):ee<-Number.EPSILON?fe<-Number.EPSILON&&(L=!0):Math.sign(ce)===Math.sign(V)&&(L=!0),L?(mt=-ce,yt=ee,se=Math.sqrt(Be)):(mt=ee,yt=ce,se=Math.sqrt(Be/2))}return new ht(mt/se,yt/se)}let z=[];for(let rt=0,ut=N.length,pt=ut-1,mt=rt+1;rt<ut;rt++,pt++,mt++)pt===ut&&(pt=0),mt===ut&&(mt=0),z[rt]=O(N[rt],N[pt],N[mt]);let Y=[],j,ct=z.concat();for(let rt=0,ut=I;rt<ut;rt++){let pt=C[rt];j=[];for(let mt=0,yt=pt.length,se=yt-1,ee=mt+1;mt<yt;mt++,se++,ee++)se===yt&&(se=0),ee===yt&&(ee=0),j[mt]=O(pt[mt],pt[se],pt[ee]);Y.push(j),ct=ct.concat(j)}let ft;if(g===0)ft=ss.triangulateShape(N,C);else{let rt=[],ut=[];for(let pt=0;pt<g;pt++){let mt=pt/g,yt=f*Math.cos(mt*Math.PI/2),se=p*Math.sin(mt*Math.PI/2)+x;for(let ee=0,ce=N.length;ee<ce;ee++){let fe=U(N[ee],z[ee],se);xt(fe.x,fe.y,-yt),mt===0&&rt.push(fe)}for(let ee=0,ce=I;ee<ce;ee++){let fe=C[ee];j=Y[ee];let V=[];for(let Be=0,Se=fe.length;Be<Se;Be++){let L=U(fe[Be],j[Be],se);xt(L.x,L.y,-yt),mt===0&&V.push(L)}mt===0&&ut.push(V)}}ft=ss.triangulateShape(rt,ut)}let Dt=ft.length,Gt=p+x;for(let rt=0;rt<B;rt++){let ut=d?U(E[rt],ct[rt],Gt):E[rt];_?(w.copy(b.normals[0]).multiplyScalar(ut.x),S.copy(b.binormals[0]).multiplyScalar(ut.y),v.copy(M[0]).add(w).add(S),xt(v.x,v.y,v.z)):xt(ut.x,ut.y,0)}for(let rt=1;rt<=u;rt++)for(let ut=0;ut<B;ut++){let pt=d?U(E[ut],ct[ut],Gt):E[ut];_?(w.copy(b.normals[rt]).multiplyScalar(pt.x),S.copy(b.binormals[rt]).multiplyScalar(pt.y),v.copy(M[rt]).add(w).add(S),xt(v.x,v.y,v.z)):xt(pt.x,pt.y,h/u*rt)}for(let rt=g-1;rt>=0;rt--){let ut=rt/g,pt=f*Math.cos(ut*Math.PI/2),mt=p*Math.sin(ut*Math.PI/2)+x;for(let yt=0,se=N.length;yt<se;yt++){let ee=U(N[yt],z[yt],mt);xt(ee.x,ee.y,h+pt)}for(let yt=0,se=C.length;yt<se;yt++){let ee=C[yt];j=Y[yt];for(let ce=0,fe=ee.length;ce<fe;ce++){let V=U(ee[ce],j[ce],mt);_?xt(V.x,V.y+M[u-1].y,M[u-1].x+pt):xt(V.x,V.y,h+pt)}}}Bt(),et();function Bt(){let rt=s.length/3;if(d){let ut=0,pt=B*ut;for(let mt=0;mt<Dt;mt++){let yt=ft[mt];Kt(yt[2]+pt,yt[1]+pt,yt[0]+pt)}ut=u+g*2,pt=B*ut;for(let mt=0;mt<Dt;mt++){let yt=ft[mt];Kt(yt[0]+pt,yt[1]+pt,yt[2]+pt)}}else{for(let ut=0;ut<Dt;ut++){let pt=ft[ut];Kt(pt[2],pt[1],pt[0])}for(let ut=0;ut<Dt;ut++){let pt=ft[ut];Kt(pt[0]+B*u,pt[1]+B*u,pt[2]+B*u)}}n.addGroup(rt,s.length/3-rt,0)}function et(){let rt=s.length/3,ut=0;st(N,ut),ut+=N.length;for(let pt=0,mt=C.length;pt<mt;pt++){let yt=C[pt];st(yt,ut),ut+=yt.length}n.addGroup(rt,s.length/3-rt,1)}function st(rt,ut){let pt=rt.length;for(;--pt>=0;){let mt=pt,yt=pt-1;yt<0&&(yt=rt.length-1);for(let se=0,ee=u+g*2;se<ee;se++){let ce=B*se,fe=B*(se+1),V=ut+mt+ce,Be=ut+yt+ce,Se=ut+yt+fe,L=ut+mt+fe;Lt(V,Be,Se,L)}}}function xt(rt,ut,pt){l.push(rt),l.push(ut),l.push(pt)}function Kt(rt,ut,pt){ie(rt),ie(ut),ie(pt);let mt=s.length/3,yt=y.generateTopUV(n,s,mt-3,mt-2,mt-1);Ne(yt[0]),Ne(yt[1]),Ne(yt[2])}function Lt(rt,ut,pt,mt){ie(rt),ie(ut),ie(mt),ie(ut),ie(pt),ie(mt);let yt=s.length/3,se=y.generateSideWallUV(n,s,yt-6,yt-3,yt-2,yt-1);Ne(se[0]),Ne(se[1]),Ne(se[3]),Ne(se[1]),Ne(se[2]),Ne(se[3])}function ie(rt){s.push(l[rt*3+0]),s.push(l[rt*3+1]),s.push(l[rt*3+2])}function Ne(rt){r.push(rt.x),r.push(rt.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return Fg(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,o=t.shapes.length;r<o;r++){let a=e[t.shapes[r]];n.push(a)}let s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new kc[s.type]().fromJSON(s)),new i(n,t.options)}},Ug={generateTopUV:function(i,t,e,n,s){let r=t[e*3],o=t[e*3+1],a=t[n*3],l=t[n*3+1],c=t[s*3],u=t[s*3+1];return[new ht(r,o),new ht(a,l),new ht(c,u)]},generateSideWallUV:function(i,t,e,n,s,r){let o=t[e*3],a=t[e*3+1],l=t[e*3+2],c=t[n*3],u=t[n*3+1],h=t[n*3+2],d=t[s*3],f=t[s*3+1],p=t[s*3+2],x=t[r*3],g=t[r*3+1],m=t[r*3+2];return Math.abs(a-u)<Math.abs(o-c)?[new ht(o,1-l),new ht(c,1-h),new ht(d,1-p),new ht(x,1-m)]:[new ht(a,1-l),new ht(u,1-h),new ht(f,1-p),new ht(g,1-m)]}};function Fg(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var Za=class i extends Oa{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}},zi=class i extends Re{constructor(t=[new ht(0,-.5),new ht(.5,0),new ht(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=Me(s,0,Math.PI*2);let r=[],o=[],a=[],l=[],c=[],u=1/e,h=new k,d=new ht,f=new k,p=new k,x=new k,g=0,m=0;for(let y=0;y<=t.length-1;y++)switch(y){case 0:g=t[y+1].x-t[y].x,m=t[y+1].y-t[y].y,f.x=m*1,f.y=-g,f.z=m*0,x.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case t.length-1:l.push(x.x,x.y,x.z);break;default:g=t[y+1].x-t[y].x,m=t[y+1].y-t[y].y,f.x=m*1,f.y=-g,f.z=m*0,p.copy(f),f.x+=x.x,f.y+=x.y,f.z+=x.z,f.normalize(),l.push(f.x,f.y,f.z),x.copy(p)}for(let y=0;y<=e;y++){let M=n+y*u*s,_=Math.sin(M),b=Math.cos(M);for(let S=0;S<=t.length-1;S++){h.x=t[S].x*_,h.y=t[S].y,h.z=t[S].x*b,o.push(h.x,h.y,h.z),d.x=y/e,d.y=S/(t.length-1),a.push(d.x,d.y);let w=l[3*S+0]*_,v=l[3*S+1],T=l[3*S+0]*b;c.push(w,v,T)}}for(let y=0;y<e;y++)for(let M=0;M<t.length-1;M++){let _=M+y*t.length,b=_,S=_+t.length,w=_+t.length+1,v=_+1;r.push(b,S,v),r.push(w,v,S)}this.setIndex(r),this.setAttribute("position",new jt(o,3)),this.setAttribute("uv",new jt(a,2)),this.setAttribute("normal",new jt(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.points,t.segments,t.phiStart,t.phiLength)}},Ns=class i extends Oa{constructor(t=1,e=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}},hs=class i extends Re{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(s),c=a+1,u=l+1,h=t/a,d=e/l,f=[],p=[],x=[],g=[];for(let m=0;m<u;m++){let y=m*d-o;for(let M=0;M<c;M++){let _=M*h-r;p.push(_,-y,0),x.push(0,0,1),g.push(M/a),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let y=0;y<a;y++){let M=y+c*m,_=y+c*(m+1),b=y+1+c*(m+1),S=y+1+c*m;f.push(M,_,S),f.push(_,b,S)}this.setIndex(f),this.setAttribute("position",new jt(p,3)),this.setAttribute("normal",new jt(x,3)),this.setAttribute("uv",new jt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}};var ja=class i extends Re{constructor(t=new hi([new ht(0,.5),new ht(-.5,-.5),new ht(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let n=[],s=[],r=[],o=[],a=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let u=0;u<t.length;u++)c(t[u]),this.addGroup(a,l,u),a+=l,l=0;this.setIndex(n),this.setAttribute("position",new jt(s,3)),this.setAttribute("normal",new jt(r,3)),this.setAttribute("uv",new jt(o,2));function c(u){let h=s.length/3,d=u.extractPoints(e),f=d.shape,p=d.holes;ss.isClockWise(f)===!1&&(f=f.reverse());for(let g=0,m=p.length;g<m;g++){let y=p[g];ss.isClockWise(y)===!0&&(p[g]=y.reverse())}let x=ss.triangulateShape(f,p);for(let g=0,m=p.length;g<m;g++){let y=p[g];f=f.concat(y)}for(let g=0,m=f.length;g<m;g++){let y=f[g];s.push(y.x,y.y,0),r.push(0,0,1),o.push(y.x,y.y)}for(let g=0,m=x.length;g<m;g++){let y=x[g],M=y[0]+h,_=y[1]+h,b=y[2]+h;n.push(M,_,b),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes;return Bg(e,t)}static fromJSON(t,e){let n=[];for(let s=0,r=t.shapes.length;s<r;s++){let o=e[t.shapes[s]];n.push(o)}return new i(n,t.curveSegments)}};function Bg(i,t){if(t.shapes=[],Array.isArray(i))for(let e=0,n=i.length;e<n;e++){let s=i[e];t.shapes.push(s.uuid)}else t.shapes.push(i.uuid);return t}var ki=class i extends Re{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),c=0,u=[],h=new k,d=new k,f=[],p=[],x=[],g=[];for(let m=0;m<=n;m++){let y=[],M=m/n,_=o+M*a,b=t*Math.cos(_),S=Math.sqrt(t*t-b*b),w=0;m===0&&o===0?w=.5/e:m===n&&l===Math.PI&&(w=-.5/e);for(let v=0;v<=e;v++){let T=v/e,E=s+T*r;h.x=-S*Math.cos(E),h.y=b,h.z=S*Math.sin(E),p.push(h.x,h.y,h.z),d.copy(h).normalize(),x.push(d.x,d.y,d.z),g.push(T+w,1-M),y.push(c++)}u.push(y)}for(let m=0;m<n;m++)for(let y=0;y<e;y++){let M=u[m][y+1],_=u[m][y],b=u[m+1][y],S=u[m+1][y+1];(m!==0||o>0)&&f.push(M,_,S),(m!==n-1||l<Math.PI)&&f.push(_,b,S)}this.setIndex(f),this.setAttribute("position",new jt(p,3)),this.setAttribute("normal",new jt(x,3)),this.setAttribute("uv",new jt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var yn=class i extends Re{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},n=Math.floor(n),s=Math.floor(s);let l=[],c=[],u=[],h=[],d=new k,f=new k,p=new k;for(let x=0;x<=n;x++){let g=o+x/n*a;for(let m=0;m<=s;m++){let y=m/s*r;f.x=(t+e*Math.cos(g))*Math.cos(y),f.y=(t+e*Math.cos(g))*Math.sin(y),f.z=e*Math.sin(g),c.push(f.x,f.y,f.z),d.x=t*Math.cos(y),d.y=t*Math.sin(y),p.subVectors(f,d).normalize(),u.push(p.x,p.y,p.z),h.push(m/s),h.push(x/n)}}for(let x=1;x<=n;x++)for(let g=1;g<=s;g++){let m=(s+1)*x+g-1,y=(s+1)*(x-1)+g-1,M=(s+1)*(x-1)+g,_=(s+1)*x+g;l.push(m,y,_),l.push(y,M,_)}this.setIndex(l),this.setAttribute("position",new jt(c,3)),this.setAttribute("normal",new jt(u,3)),this.setAttribute("uv",new jt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};var rr=class i extends Re{constructor(t=new Ga(new k(-1,-1,0),new k(-1,1,0),new k(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};let o=t.computeFrenetFrames(e,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new k,l=new k,c=new ht,u=new k,h=[],d=[],f=[],p=[];x(),this.setIndex(p),this.setAttribute("position",new jt(h,3)),this.setAttribute("normal",new jt(d,3)),this.setAttribute("uv",new jt(f,2));function x(){for(let M=0;M<e;M++)g(M);g(r===!1?e:0),y(),m()}function g(M){u=t.getPointAt(M/e,u);let _=o.normals[M],b=o.binormals[M];for(let S=0;S<=s;S++){let w=S/s*Math.PI*2,v=Math.sin(w),T=-Math.cos(w);l.x=T*_.x+v*b.x,l.y=T*_.y+v*b.y,l.z=T*_.z+v*b.z,l.normalize(),d.push(l.x,l.y,l.z),a.x=u.x+n*l.x,a.y=u.y+n*l.y,a.z=u.z+n*l.z,h.push(a.x,a.y,a.z)}}function m(){for(let M=1;M<=e;M++)for(let _=1;_<=s;_++){let b=(s+1)*(M-1)+(_-1),S=(s+1)*M+(_-1),w=(s+1)*M+_,v=(s+1)*(M-1)+_;p.push(b,S,v),p.push(S,w,v)}}function y(){for(let M=0;M<=e;M++)for(let _=0;_<=s;_++)c.x=M/e,c.y=_/s,f.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new i(new kc[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function Gr(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(Fp(s))s.isRenderTargetTexture?(ae("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(Fp(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function Vn(i){let t={};for(let e=0;e<i.length;e++){let n=Gr(i[e]);for(let s in n)t[s]=n[s]}return t}function Fp(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Og(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function $f(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Ee.workingColorSpace}var N0={clone:Gr,merge:Vn},zg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,kg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,cn=class extends sr{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=zg,this.fragmentShader=kg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Gr(t.uniforms),this.uniformsGroups=Og(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new pe().setHex(s.value);break;case"v2":this.uniforms[n].value=new ht().fromArray(s.value);break;case"v3":this.uniforms[n].value=new k().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Ze().fromArray(s.value);break;case"m3":this.uniforms[n].value=new he().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Te().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Vc=class extends cn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Go=class extends sr{constructor(t){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new pe(16777215),this.specular=new pe(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new pe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Hh,this.normalScale=new ht(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Fi,this.combine=nh,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.specular.copy(t.specular),this.shininess=t.shininess,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var Ho=class extends sr{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=m0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Gc=class extends sr{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function bo(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function mf(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var or=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Hc=class extends or{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:vf,endingEnd:vf}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case _f:r=t,a=2*e-n;break;case yf:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case _f:o=t,l=2*n-e;break;case yf:o=1,l=n+s[1]-s[0];break;default:o=t-1,l=e}let c=(n-e)*.5,u=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-n),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,u=this._offsetPrev,h=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-e)/(s-e),x=p*p,g=x*p,m=-d*g+2*d*x-d*p,y=(1+d)*g+(-1.5-2*d)*x+(-.5+d)*p+1,M=(-1-f)*g+(1.5+f)*x+.5*p,_=f*g-f*x;for(let b=0;b!==a;++b)r[b]=m*o[u+b]+y*o[c+b]+M*o[l+b]+_*o[h+b];return r}},Wc=class extends or{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,u=(n-e)/(s-e),h=1-u;for(let d=0;d!==a;++d)r[d]=o[c+d]*h+o[l+d]*u;return r}},Xc=class extends or{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},qc=class extends or{interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,u=this.inTangents,h=this.outTangents;if(!u||!h){let p=(n-e)/(s-e),x=1-p;for(let g=0;g!==a;++g)r[g]=o[c+g]*x+o[l+g]*p;return r}let d=a*2,f=t-1;for(let p=0;p!==a;++p){let x=o[c+p],g=o[l+p],m=f*d+p*2,y=h[m],M=h[m+1],_=t*d+p*2,b=u[_],S=u[_+1],w=Gg(n,e,y,b,s);r[p]=U0(w,x,M,S,g)}return r}};function U0(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function Vg(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function Gg(i,t,e,n,s){let r=(i-t)/(s-t);for(let o=0;o<8;o++){let a=U0(r,t,e,n,s)-i;if(Math.abs(a)<1e-10)break;let l=Vg(r,t,e,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var ui=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=bo(e,this.TimeBufferType),this.values=bo(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:bo(t.times,Array),values:bo(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),mf(t.settings)&&(n.settings={inTangents:bo(t.settings.inTangents,Array),outTangents:bo(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Xc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Wc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Hc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new qc(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Aa:e=this.InterpolantFactoryMethodDiscrete;break;case Dc:e=this.InterpolantFactoryMethodLinear;break;case bc:e=this.InterpolantFactoryMethodSmooth;break;case xf:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return ae("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Aa;case this.InterpolantFactoryMethodLinear:return Dc;case this.InterpolantFactoryMethodSmooth:return bc;case this.InterpolantFactoryMethodBezier:return xf}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;mf(this.settings)&&(Bp(this.settings.inTangents,t),Bp(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(oe("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(oe("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){oe("KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){oe("KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(s!==void 0&&W1(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){oe("KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===bc,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=t[a],u=t[a+1];if(c!==u&&(a!==1||c!==t[0]))if(s)l=!0;else{let h=a*n,d=h-n,f=h+n;for(let p=0;p!==n;++p){let x=e[h+p];if(x!==e[d+p]||x!==e[f+p]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let h=a*n,d=o*n;for(let f=0;f!==n;++f)e[d+f]=e[h+f]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,mf(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Bp(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}ui.prototype.ValueTypeName="";ui.prototype.TimeBufferType=Float32Array;ui.prototype.ValueBufferType=Float32Array;ui.prototype.DefaultInterpolation=Dc;var ar=class extends ui{constructor(t,e,n){super(t,e,n)}};ar.prototype.ValueTypeName="bool";ar.prototype.ValueBufferType=Array;ar.prototype.DefaultInterpolation=Aa;ar.prototype.InterpolantFactoryMethodLinear=void 0;ar.prototype.InterpolantFactoryMethodSmooth=void 0;var Yc=class extends ui{constructor(t,e,n,s){super(t,e,n,s)}};Yc.prototype.ValueTypeName="color";var Zc=class extends ui{constructor(t,e,n,s){super(t,e,n,s)}};Zc.prototype.ValueTypeName="number";var jc=class extends or{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-e)/(s-e),c=t*a;for(let u=c+a;c!==u;c+=4)Mi.slerpFlat(r,0,o,c-a,o,c,l);return r}},Ja=class extends ui{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new jc(this.times,this.values,this.getValueSize(),t)}};Ja.prototype.ValueTypeName="quaternion";Ja.prototype.InterpolantFactoryMethodSmooth=void 0;var lr=class extends ui{constructor(t,e,n){super(t,e,n)}};lr.prototype.ValueTypeName="string";lr.prototype.ValueBufferType=Array;lr.prototype.DefaultInterpolation=Aa;lr.prototype.InterpolantFactoryMethodLinear=void 0;lr.prototype.InterpolantFactoryMethodSmooth=void 0;var Jc=class extends ui{constructor(t,e,n,s){super(t,e,n,s)}};Jc.prototype.ValueTypeName="vector";var wc={enabled:!1,files:{},add:function(i,t){this.enabled!==!1&&(Op(i)||(this.files[i]=t))},get:function(i){if(this.enabled!==!1&&!Op(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function Op(i){try{let t=i.slice(i.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}var $c=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(u){a++,r===!1&&s.onStart!==void 0&&s.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,s.onProgress!==void 0&&s.onProgress(u,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,h){return c.push(u,h),this},this.removeHandler=function(u){let h=c.indexOf(u);return h!==-1&&c.splice(h,2),this},this.getHandler=function(u){for(let h=0,d=c.length;h<d;h+=2){let f=c[h],p=c[h+1];if(f.global&&(f.lastIndex=0),f.test(u))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},F0=new $c,Wo=class{constructor(t){this.manager=t!==void 0?t:F0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};Wo.DEFAULT_MATERIAL_NAME="__DEFAULT";var So=new WeakMap,Kc=class extends Wo{constructor(t){super(t)}load(t,e,n,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,o=wc.get(`image:${t}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0);else{let h=So.get(o);h===void 0&&(h=[],So.set(o,h)),h.push({onLoad:e,onError:s})}return o}let a=Po("img");function l(){u(),e&&e(this);let h=So.get(this)||[];for(let d=0;d<h.length;d++){let f=h[d];f.onLoad&&f.onLoad(this)}So.delete(this),r.manager.itemEnd(t)}function c(h){u(),s&&s(h),wc.remove(`image:${t}`);let d=So.get(this)||[];for(let f=0;f<d.length;f++){let p=d[f];p.onError&&p.onError(h)}So.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function u(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),wc.add(`image:${t}`,a),r.manager.itemStart(t),a.src=t,a}};var $a=class extends Wo{constructor(t){super(t)}load(t,e,n,s){let r=new En,o=new Kc(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(t,function(a){r.image=a,r.needsUpdate=!0,e!==void 0&&e(r)},n,s),r}},Ka=class extends Ke{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new pe(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},Qa=class extends Ka{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ke.DEFAULT_UP),this.updateMatrix(),this.groundColor=new pe(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},gf=new Te,zp=new k,kp=new k,Qc=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ht(512,512),this.mapType=ei,this.map=null,this.mapPass=null,this.matrix=new Te,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Fo,this._frameExtents=new ht(1,1),this._viewportCount=1,this._viewports=[new Ze(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;zp.setFromMatrixPosition(t.matrixWorld),e.position.copy(zp),kp.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(kp),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){gf.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(gf,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;t.coordinateSystem===Ro||t.reversedDepth?e.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):e.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),e.multiply(gf)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},yc=new k,Mc=new Mi,ns=new k,tl=class extends Ke{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Te,this.projectionMatrix=new Te,this.projectionMatrixInverse=new Te,this.coordinateSystem=Ui,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(yc,Mc,ns),ns.x===1&&ns.y===1&&ns.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(yc,Mc,ns.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){super.updateWorldMatrix(t,e,n),this.matrixWorld.decompose(yc,Mc,ns),ns.x===1&&ns.y===1&&ns.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(yc,Mc,ns.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},nr=new k,Vp=new ht,Gp=new ht,Nn=class extends tl{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Nc*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Wu*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Nc*2*Math.atan(Math.tan(Wu*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){nr.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(nr.x,nr.y).multiplyScalar(-t/nr.z),nr.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(nr.x,nr.y).multiplyScalar(-t/nr.z)}getViewSize(t,e){return this.getViewBounds(t,Vp,Gp),e.subVectors(Gp,Vp)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Wu*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var Us=class extends tl{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=u*this.view.offsetY,l=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},wf=class extends Qc{constructor(){super(new Us(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},el=class extends Ka{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ke.DEFAULT_UP),this.updateMatrix(),this.target=new Ke,this.shadow=new wf}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var wo=-90,To=1,th=class extends Ke{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Nn(wo,To,t,e);s.layers=this.layers,this.add(s);let r=new Nn(wo,To,t,e);r.layers=this.layers,this.add(r);let o=new Nn(wo,To,t,e);o.layers=this.layers,this.add(o);let a=new Nn(wo,To,t,e);a.layers=this.layers,this.add(a);let l=new Nn(wo,To,t,e);l.layers=this.layers,this.add(l);let c=new Nn(wo,To,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,l]=e;for(let c of e)this.remove(c);if(t===Ui)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Ro)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,u]=this.children,h=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,2,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,3,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.generateMipmaps=x,t.setRenderTarget(n,5,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),t.setRenderTarget(h,d,f),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},eh=class extends Nn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var Kf="\\[\\]\\.:\\/",Hg=new RegExp("["+Kf+"]","g"),Qf="[^"+Kf+"]",Wg="[^"+Kf.replace("\\.","")+"]",Xg=/((?:WC+[\/:])*)/.source.replace("WC",Qf),qg=/(WCOD+)?/.source.replace("WCOD",Wg),Yg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Qf),Zg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Qf),jg=new RegExp("^"+Xg+qg+Yg+Zg+"$"),Jg=["material","materials","bones","map"],Tf=class{constructor(t,e,n){let s=n||$e.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},$e=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Hg,"")}static parseTrackName(t){let e=jg.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Jg.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=n(a.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){ae("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){oe("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){oe("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){oe("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===c){c=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){oe("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){oe("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){oe("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){oe("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[s];if(o===void 0){let c=e.nodeName;oe("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){oe("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){oe("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};$e.Composite=Tf;$e.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};$e.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};$e.prototype.GetterByBindingType=[$e.prototype._getValue_direct,$e.prototype._getValue_array,$e.prototype._getValue_arrayElement,$e.prototype._getValue_toArray];$e.prototype.SetterByBindingTypeAndVersioning=[[$e.prototype._setValue_direct,$e.prototype._setValue_direct_setNeedsUpdate,$e.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[$e.prototype._setValue_array,$e.prototype._setValue_array_setNeedsUpdate,$e.prototype._setValue_array_setMatrixWorldNeedsUpdate],[$e.prototype._setValue_arrayElement,$e.prototype._setValue_arrayElement_setNeedsUpdate,$e.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[$e.prototype._setValue_fromArray,$e.prototype._setValue_fromArray_setNeedsUpdate,$e.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Cb=new Float32Array(1);var Hp=new Te,nl=class{constructor(t,e,n=0,s=1/0){this.ray=new Da(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new Do,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):oe("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Hp.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Hp),this}intersectObject(t,e=!0,n=[]){return Af(t,this,n,e),n.sort(Wp),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)Af(t[s],this,n,e);return n.sort(Wp),n}};function Wp(i,t){return i.distance-t.distance}function Af(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let o=0,a=r.length;o<a;o++)Af(r[o],t,e,!0)}}var Ef=class i{static{i.prototype.isMatrix2=!0}constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};function td(i,t,e,n){let s=$g(n);switch(e){case Xf:return i*t;case ch:return i*t/s.components*s.byteLength;case hh:return i*t/s.components*s.byteLength;case fr:return i*t*2/s.components*s.byteLength;case uh:return i*t*2/s.components*s.byteLength;case qf:return i*t*3/s.components*s.byteLength;case wi:return i*t*4/s.components*s.byteLength;case fh:return i*t*4/s.components*s.byteLength;case rl:case ol:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case al:case ll:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ph:case gh:return Math.max(i,16)*Math.max(t,8)/4;case dh:case mh:return Math.max(i,8)*Math.max(t,8)/2;case xh:case vh:case yh:case Mh:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case _h:case cl:case bh:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Sh:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case wh:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Th:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Ah:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Eh:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Ch:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Rh:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Ph:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Ih:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Lh:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Dh:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Nh:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Uh:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Fh:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Bh:case Oh:case zh:return Math.ceil(i/4)*Math.ceil(t/4)*16;case kh:case Vh:return Math.ceil(i/4)*Math.ceil(t/4)*8;case hl:case Gh:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function $g(i){switch(i){case ei:case Vf:return{byteLength:1,components:1};case Yo:case Gf:case Gi:return{byteLength:2,components:1};case ah:case lh:return{byteLength:2,components:4};case ni:case oh:case Si:return{byteLength:4,components:1};case Hf:case Wf:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?ae("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");function sm(){let i=null,t=!1,e=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),e(r,o)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Qg(i){let t=new WeakMap;function e(a,l){let c=a.array,u=a.usage,h=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,u),a.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=i.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:h}}function n(a,l,c){let u=l.array,h=l.updateRanges;if(i.bindBuffer(c,a),h.length===0)i.bufferSubData(c,0,u);else{h.sort((f,p)=>f.start-p.start);let d=0;for(let f=1;f<h.length;f++){let p=h[d],x=h[f];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++d,h[d]=x)}h.length=d+1;for(let f=0,p=h.length;f<p;f++){let x=h[f];i.bufferSubData(c,x.start*u.BYTES_PER_ELEMENT,u,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=t.get(a);l&&(i.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let u=t.get(a);(!u||u.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var tx=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,ex=`#ifdef USE_ALPHAHASH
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
#endif`,nx=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,ix=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,sx=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,rx=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ox=`#ifdef USE_AOMAP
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
#endif`,ax=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,lx=`#ifdef USE_BATCHING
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
#endif`,cx=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,hx=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,ux=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,fx=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,dx=`#ifdef USE_IRIDESCENCE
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
#endif`,px=`#ifdef USE_BUMPMAP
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
#endif`,mx=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,gx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,xx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,vx=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,_x=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,yx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Mx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,bx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Sx=`#define PI 3.141592653589793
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
} // validated`,wx=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Tx=`vec3 transformedNormal = objectNormal;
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
#endif`,Ax=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ex=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Cx=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Rx=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Px="gl_FragColor = linearToOutputTexel( gl_FragColor );",Ix=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Lx=`#ifdef USE_ENVMAP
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
#endif`,Dx=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Nx=`#ifdef USE_ENVMAP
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
#endif`,Ux=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Fx=`#ifdef USE_ENVMAP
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
#endif`,Bx=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ox=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,zx=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,kx=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Vx=`#ifdef USE_GRADIENTMAP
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
}`,Gx=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Hx=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Wx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Xx=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,qx=`#ifdef USE_ENVMAP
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
#endif`,Yx=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Zx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,jx=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Jx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,$x=`PhysicalMaterial material;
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
#endif`,Kx=`uniform sampler2D dfgLUT;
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
}`,Qx=`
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
#endif`,t2=`#if defined( RE_IndirectDiffuse )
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
#endif`,e2=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,n2=`#ifdef USE_LIGHT_PROBES_GRID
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
#endif`,i2=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,s2=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,r2=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,o2=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,a2=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,l2=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,c2=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,h2=`#if defined( USE_POINTS_UV )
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
#endif`,u2=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,f2=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,d2=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,p2=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,m2=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,g2=`#ifdef USE_MORPHTARGETS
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
#endif`,x2=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,v2=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,_2=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,y2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,M2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,b2=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,S2=`#ifdef USE_NORMALMAP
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
#endif`,w2=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,T2=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,A2=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,E2=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,C2=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,R2=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,P2=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,I2=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,L2=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,D2=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,N2=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,U2=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,F2=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,B2=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,O2=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,z2=`float getShadowMask() {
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
}`,k2=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,V2=`#ifdef USE_SKINNING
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
#endif`,G2=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,H2=`#ifdef USE_SKINNING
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
#endif`,W2=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,X2=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,q2=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Y2=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Z2=`#ifdef USE_TRANSMISSION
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
#endif`,j2=`#ifdef USE_TRANSMISSION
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
#endif`,J2=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,$2=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,K2=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Q2=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,tv=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,ev=`uniform sampler2D t2D;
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
}`,nv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,iv=`#ifdef ENVMAP_TYPE_CUBE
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
}`,sv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,rv=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ov=`#include <common>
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
}`,av=`#if DEPTH_PACKING == 3200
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
}`,lv=`#define DISTANCE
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
}`,cv=`#define DISTANCE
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
}`,hv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,uv=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,fv=`uniform float scale;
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
}`,dv=`uniform vec3 diffuse;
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
}`,pv=`#include <common>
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
}`,mv=`uniform vec3 diffuse;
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
}`,gv=`#define LAMBERT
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
}`,xv=`#define LAMBERT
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
}`,vv=`#define MATCAP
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
}`,_v=`#define MATCAP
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
}`,yv=`#define NORMAL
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
}`,Mv=`#define NORMAL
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
}`,bv=`#define PHONG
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
}`,Sv=`#define PHONG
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
}`,wv=`#define STANDARD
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
}`,Tv=`#define STANDARD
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
}`,Av=`#define TOON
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
}`,Ev=`#define TOON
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
}`,Cv=`uniform float size;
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
}`,Rv=`uniform vec3 diffuse;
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
}`,Pv=`#include <common>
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
}`,Iv=`uniform vec3 color;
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
}`,Lv=`uniform float rotation;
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
}`,Dv=`uniform vec3 diffuse;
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
}`,_e={alphahash_fragment:tx,alphahash_pars_fragment:ex,alphamap_fragment:nx,alphamap_pars_fragment:ix,alphatest_fragment:sx,alphatest_pars_fragment:rx,aomap_fragment:ox,aomap_pars_fragment:ax,batching_pars_vertex:lx,batching_vertex:cx,begin_vertex:hx,beginnormal_vertex:ux,bsdfs:fx,iridescence_fragment:dx,bumpmap_pars_fragment:px,clipping_planes_fragment:mx,clipping_planes_pars_fragment:gx,clipping_planes_pars_vertex:xx,clipping_planes_vertex:vx,color_fragment:_x,color_pars_fragment:yx,color_pars_vertex:Mx,color_vertex:bx,common:Sx,cube_uv_reflection_fragment:wx,defaultnormal_vertex:Tx,displacementmap_pars_vertex:Ax,displacementmap_vertex:Ex,emissivemap_fragment:Cx,emissivemap_pars_fragment:Rx,colorspace_fragment:Px,colorspace_pars_fragment:Ix,envmap_fragment:Lx,envmap_common_pars_fragment:Dx,envmap_pars_fragment:Nx,envmap_pars_vertex:Ux,envmap_physical_pars_fragment:qx,envmap_vertex:Fx,fog_vertex:Bx,fog_pars_vertex:Ox,fog_fragment:zx,fog_pars_fragment:kx,gradientmap_pars_fragment:Vx,lightmap_pars_fragment:Gx,lights_lambert_fragment:Hx,lights_lambert_pars_fragment:Wx,lights_pars_begin:Xx,lights_toon_fragment:Yx,lights_toon_pars_fragment:Zx,lights_phong_fragment:jx,lights_phong_pars_fragment:Jx,lights_physical_fragment:$x,lights_physical_pars_fragment:Kx,lights_fragment_begin:Qx,lights_fragment_maps:t2,lights_fragment_end:e2,lightprobes_pars_fragment:n2,logdepthbuf_fragment:i2,logdepthbuf_pars_fragment:s2,logdepthbuf_pars_vertex:r2,logdepthbuf_vertex:o2,map_fragment:a2,map_pars_fragment:l2,map_particle_fragment:c2,map_particle_pars_fragment:h2,metalnessmap_fragment:u2,metalnessmap_pars_fragment:f2,morphinstance_vertex:d2,morphcolor_vertex:p2,morphnormal_vertex:m2,morphtarget_pars_vertex:g2,morphtarget_vertex:x2,normal_fragment_begin:v2,normal_fragment_maps:_2,normal_pars_fragment:y2,normal_pars_vertex:M2,normal_vertex:b2,normalmap_pars_fragment:S2,clearcoat_normal_fragment_begin:w2,clearcoat_normal_fragment_maps:T2,clearcoat_pars_fragment:A2,iridescence_pars_fragment:E2,opaque_fragment:C2,packing:R2,premultiplied_alpha_fragment:P2,project_vertex:I2,dithering_fragment:L2,dithering_pars_fragment:D2,roughnessmap_fragment:N2,roughnessmap_pars_fragment:U2,shadowmap_pars_fragment:F2,shadowmap_pars_vertex:B2,shadowmap_vertex:O2,shadowmask_pars_fragment:z2,skinbase_vertex:k2,skinning_pars_vertex:V2,skinning_vertex:G2,skinnormal_vertex:H2,specularmap_fragment:W2,specularmap_pars_fragment:X2,tonemapping_fragment:q2,tonemapping_pars_fragment:Y2,transmission_fragment:Z2,transmission_pars_fragment:j2,uv_pars_fragment:J2,uv_pars_vertex:$2,uv_vertex:K2,worldpos_vertex:Q2,background_vert:tv,background_frag:ev,backgroundCube_vert:nv,backgroundCube_frag:iv,cube_vert:sv,cube_frag:rv,depth_vert:ov,depth_frag:av,distance_vert:lv,distance_frag:cv,equirect_vert:hv,equirect_frag:uv,linedashed_vert:fv,linedashed_frag:dv,meshbasic_vert:pv,meshbasic_frag:mv,meshlambert_vert:gv,meshlambert_frag:xv,meshmatcap_vert:vv,meshmatcap_frag:_v,meshnormal_vert:yv,meshnormal_frag:Mv,meshphong_vert:bv,meshphong_frag:Sv,meshphysical_vert:wv,meshphysical_frag:Tv,meshtoon_vert:Av,meshtoon_frag:Ev,points_vert:Cv,points_frag:Rv,shadow_vert:Pv,shadow_frag:Iv,sprite_vert:Lv,sprite_frag:Dv},Et={common:{diffuse:{value:new pe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new he},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new he}},envmap:{envMap:{value:null},envMapRotation:{value:new he},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new he}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new he}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new he},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new he},normalScale:{value:new ht(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new he},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new he}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new he}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new he}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new pe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new k},probesMax:{value:new k},probesResolution:{value:new k}},points:{diffuse:{value:new pe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0},uvTransform:{value:new he}},sprite:{diffuse:{value:new pe(16777215)},opacity:{value:1},center:{value:new ht(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new he},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0}}},ms={basic:{uniforms:Vn([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.fog]),vertexShader:_e.meshbasic_vert,fragmentShader:_e.meshbasic_frag},lambert:{uniforms:Vn([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,Et.lights,{emissive:{value:new pe(0)},envMapIntensity:{value:1}}]),vertexShader:_e.meshlambert_vert,fragmentShader:_e.meshlambert_frag},phong:{uniforms:Vn([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,Et.lights,{emissive:{value:new pe(0)},specular:{value:new pe(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:_e.meshphong_vert,fragmentShader:_e.meshphong_frag},standard:{uniforms:Vn([Et.common,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.roughnessmap,Et.metalnessmap,Et.fog,Et.lights,{emissive:{value:new pe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:_e.meshphysical_vert,fragmentShader:_e.meshphysical_frag},toon:{uniforms:Vn([Et.common,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.gradientmap,Et.fog,Et.lights,{emissive:{value:new pe(0)}}]),vertexShader:_e.meshtoon_vert,fragmentShader:_e.meshtoon_frag},matcap:{uniforms:Vn([Et.common,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,{matcap:{value:null}}]),vertexShader:_e.meshmatcap_vert,fragmentShader:_e.meshmatcap_frag},points:{uniforms:Vn([Et.points,Et.fog]),vertexShader:_e.points_vert,fragmentShader:_e.points_frag},dashed:{uniforms:Vn([Et.common,Et.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:_e.linedashed_vert,fragmentShader:_e.linedashed_frag},depth:{uniforms:Vn([Et.common,Et.displacementmap]),vertexShader:_e.depth_vert,fragmentShader:_e.depth_frag},normal:{uniforms:Vn([Et.common,Et.bumpmap,Et.normalmap,Et.displacementmap,{opacity:{value:1}}]),vertexShader:_e.meshnormal_vert,fragmentShader:_e.meshnormal_frag},sprite:{uniforms:Vn([Et.sprite,Et.fog]),vertexShader:_e.sprite_vert,fragmentShader:_e.sprite_frag},background:{uniforms:{uvTransform:{value:new he},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:_e.background_vert,fragmentShader:_e.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new he}},vertexShader:_e.backgroundCube_vert,fragmentShader:_e.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:_e.cube_vert,fragmentShader:_e.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:_e.equirect_vert,fragmentShader:_e.equirect_frag},distance:{uniforms:Vn([Et.common,Et.displacementmap,{referencePosition:{value:new k},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:_e.distance_vert,fragmentShader:_e.distance_frag},shadow:{uniforms:Vn([Et.lights,Et.fog,{color:{value:new pe(0)},opacity:{value:1}}]),vertexShader:_e.shadow_vert,fragmentShader:_e.shadow_frag}};ms.physical={uniforms:Vn([ms.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new he},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new he},clearcoatNormalScale:{value:new ht(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new he},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new he},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new he},sheen:{value:0},sheenColor:{value:new pe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new he},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new he},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new he},transmissionSamplerSize:{value:new ht},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new he},attenuationDistance:{value:0},attenuationColor:{value:new pe(0)},specularColor:{value:new pe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new he},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new he},anisotropyVector:{value:new ht},anisotropyMap:{value:null},anisotropyMapTransform:{value:new he}}]),vertexShader:_e.meshphysical_vert,fragmentShader:_e.meshphysical_frag};var qh={r:0,b:0,g:0},Nv=new Te,rm=new he;rm.set(-1,0,0,0,1,0,0,0,1);function Uv(i,t,e,n,s,r){let o=new pe(0),a=s===!0?0:1,l,c,u=null,h=0,d=null;function f(y){let M=y.isScene===!0?y.background:null;if(M&&M.isTexture){let _=y.backgroundBlurriness>0;M=t.get(M,_)}return M}function p(y){let M=!1,_=f(y);_===null?g(o,a):_&&_.isColor&&(g(_,1),M=!0);let b=i.xr.getEnvironmentBlendMode();b==="additive"?e.buffers.color.setClear(0,0,0,1,r):b==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||M)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function x(y,M){let _=f(M);_&&(_.isCubeTexture||_.mapping===il)?(c===void 0&&(c=new Un(new ls(1,1,1),new cn({name:"BackgroundCubeMaterial",uniforms:Gr(ms.backgroundCube.uniforms),vertexShader:ms.backgroundCube.vertexShader,fragmentShader:ms.backgroundCube.fragmentShader,side:Fn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(b,S,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Nv.makeRotationFromEuler(M.backgroundRotation)).transpose(),_.isCubeTexture&&_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(rm),c.material.toneMapped=Ee.getTransfer(_.colorSpace)!==ke,(u!==_||h!==_.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,u=_,h=_.version,d=i.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new Un(new hs(2,2),new cn({name:"BackgroundMaterial",uniforms:Gr(ms.background.uniforms),vertexShader:ms.background.vertexShader,fragmentShader:ms.background.fragmentShader,side:us,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=Ee.getTransfer(_.colorSpace)!==ke,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(u!==_||h!==_.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,u=_,h=_.version,d=i.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function g(y,M){y.getRGB(qh,$f(i)),e.buffers.color.setClear(qh.r,qh.g,qh.b,M,r)}function m(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,M=1){o.set(y),a=M,g(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(y){a=y,g(o,a)},render:p,addToRenderList:x,dispose:m}}function Fv(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,o=!1;function a(C,P,D,I,N){let U=!1,B=h(C,I,D,P);r!==B&&(r=B,c(r.object)),U=f(C,I,D,N),U&&p(C,I,D,N),N!==null&&t.update(N,i.ELEMENT_ARRAY_BUFFER),(U||o)&&(o=!1,_(C,P,D,I),N!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(N).buffer))}function l(){return i.createVertexArray()}function c(C){return i.bindVertexArray(C)}function u(C){return i.deleteVertexArray(C)}function h(C,P,D,I){let N=I.wireframe===!0,U=n[P.id];U===void 0&&(U={},n[P.id]=U);let B=C.isInstancedMesh===!0?C.id:0,O=U[B];O===void 0&&(O={},U[B]=O);let z=O[D.id];z===void 0&&(z={},O[D.id]=z);let Y=z[N];return Y===void 0&&(Y=d(l()),z[N]=Y),Y}function d(C){let P=[],D=[],I=[];for(let N=0;N<e;N++)P[N]=0,D[N]=0,I[N]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:D,attributeDivisors:I,object:C,attributes:{},index:null}}function f(C,P,D,I){let N=r.attributes,U=P.attributes,B=0,O=D.getAttributes();for(let z in O)if(O[z].location>=0){let j=N[z],ct=U[z];if(ct===void 0&&(z==="instanceMatrix"&&C.instanceMatrix&&(ct=C.instanceMatrix),z==="instanceColor"&&C.instanceColor&&(ct=C.instanceColor)),j===void 0||j.attribute!==ct||ct&&j.data!==ct.data)return!0;B++}return r.attributesNum!==B||r.index!==I}function p(C,P,D,I){let N={},U=P.attributes,B=0,O=D.getAttributes();for(let z in O)if(O[z].location>=0){let j=U[z];j===void 0&&(z==="instanceMatrix"&&C.instanceMatrix&&(j=C.instanceMatrix),z==="instanceColor"&&C.instanceColor&&(j=C.instanceColor));let ct={};ct.attribute=j,j&&j.data&&(ct.data=j.data),N[z]=ct,B++}r.attributes=N,r.attributesNum=B,r.index=I}function x(){let C=r.newAttributes;for(let P=0,D=C.length;P<D;P++)C[P]=0}function g(C){m(C,0)}function m(C,P){let D=r.newAttributes,I=r.enabledAttributes,N=r.attributeDivisors;D[C]=1,I[C]===0&&(i.enableVertexAttribArray(C),I[C]=1),N[C]!==P&&(i.vertexAttribDivisor(C,P),N[C]=P)}function y(){let C=r.newAttributes,P=r.enabledAttributes;for(let D=0,I=P.length;D<I;D++)P[D]!==C[D]&&(i.disableVertexAttribArray(D),P[D]=0)}function M(C,P,D,I,N,U,B){B===!0?i.vertexAttribIPointer(C,P,D,N,U):i.vertexAttribPointer(C,P,D,I,N,U)}function _(C,P,D,I){x();let N=I.attributes,U=D.getAttributes(),B=P.defaultAttributeValues;for(let O in U){let z=U[O];if(z.location>=0){let Y=N[O];if(Y===void 0&&(O==="instanceMatrix"&&C.instanceMatrix&&(Y=C.instanceMatrix),O==="instanceColor"&&C.instanceColor&&(Y=C.instanceColor)),Y!==void 0){let j=Y.normalized,ct=Y.itemSize,ft=t.get(Y);if(ft===void 0)continue;let Dt=ft.buffer,Gt=ft.type,Bt=ft.bytesPerElement,et=Gt===i.INT||Gt===i.UNSIGNED_INT||Y.gpuType===oh;if(Y.isInterleavedBufferAttribute){let st=Y.data,xt=st.stride,Kt=Y.offset;if(st.isInstancedInterleavedBuffer){for(let Lt=0;Lt<z.locationSize;Lt++)m(z.location+Lt,st.meshPerAttribute);C.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=st.meshPerAttribute*st.count)}else for(let Lt=0;Lt<z.locationSize;Lt++)g(z.location+Lt);i.bindBuffer(i.ARRAY_BUFFER,Dt);for(let Lt=0;Lt<z.locationSize;Lt++)M(z.location+Lt,ct/z.locationSize,Gt,j,xt*Bt,(Kt+ct/z.locationSize*Lt)*Bt,et)}else{if(Y.isInstancedBufferAttribute){for(let st=0;st<z.locationSize;st++)m(z.location+st,Y.meshPerAttribute);C.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=Y.meshPerAttribute*Y.count)}else for(let st=0;st<z.locationSize;st++)g(z.location+st);i.bindBuffer(i.ARRAY_BUFFER,Dt);for(let st=0;st<z.locationSize;st++)M(z.location+st,ct/z.locationSize,Gt,j,ct*Bt,ct/z.locationSize*st*Bt,et)}}else if(B!==void 0){let j=B[O];if(j!==void 0)switch(j.length){case 2:i.vertexAttrib2fv(z.location,j);break;case 3:i.vertexAttrib3fv(z.location,j);break;case 4:i.vertexAttrib4fv(z.location,j);break;default:i.vertexAttrib1fv(z.location,j)}}}}y()}function b(){T();for(let C in n){let P=n[C];for(let D in P){let I=P[D];for(let N in I){let U=I[N];for(let B in U)u(U[B].object),delete U[B];delete I[N]}}delete n[C]}}function S(C){if(n[C.id]===void 0)return;let P=n[C.id];for(let D in P){let I=P[D];for(let N in I){let U=I[N];for(let B in U)u(U[B].object),delete U[B];delete I[N]}}delete n[C.id]}function w(C){for(let P in n){let D=n[P];for(let I in D){let N=D[I];if(N[C.id]===void 0)continue;let U=N[C.id];for(let B in U)u(U[B].object),delete U[B];delete N[C.id]}}}function v(C){for(let P in n){let D=n[P],I=C.isInstancedMesh===!0?C.id:0,N=D[I];if(N!==void 0){for(let U in N){let B=N[U];for(let O in B)u(B[O].object),delete B[O];delete N[U]}delete D[I],Object.keys(D).length===0&&delete n[P]}}}function T(){E(),o=!0,r!==s&&(r=s,c(r.object))}function E(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:T,resetDefaultState:E,dispose:b,releaseStatesOfGeometry:S,releaseStatesOfObject:v,releaseStatesOfProgram:w,initAttributes:x,enableAttribute:g,disableUnusedAttributes:y}}function Bv(i,t,e){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function o(l,c,u){u!==0&&(i.drawArraysInstanced(n,l,c,u),e.update(c,n,u))}function a(l,c,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,u);let d=0;for(let f=0;f<u;f++)d+=c[f];e.update(d,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function Ov(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let w=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(w){return!(w!==wi&&n.convert(w)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(w){let v=w===Gi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(w!==ei&&w!==Si&&!v&&n.convert(w)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(w){if(w==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";w="mediump"}return w==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",u=l(c);u!==c&&(ae("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let h=e.logarithmicDepthBuffer===!0,d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control");e.reversedDepthBuffer===!0&&d===!1&&ae("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),b=i.getParameter(i.MAX_SAMPLES),S=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:y,maxVaryings:M,maxFragmentUniforms:_,maxSamples:b,samples:S}}function zv(i){let t=this,e=null,n=0,s=!1,r=!1,o=new li,a=new he,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){let f=h.length!==0||d||n!==0||s;return s=d,n=h.length,f},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,d){e=u(h,d,0)},this.setState=function(h,d,f){let p=h.clippingPlanes,x=h.clipIntersection,g=h.clipShadows,m=i.get(h);if(!s||p===null||p.length===0||r&&!g)r?u(null):c();else{let y=r?0:n,M=y*4,_=m.clippingState||null;l.value=_,_=u(p,d,M,f);for(let b=0;b!==M;++b)_[b]=e[b];m.clippingState=_,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function u(h,d,f,p){let x=h!==null?h.length:0,g=null;if(x!==0){if(g=l.value,p!==!0||g===null){let m=f+x*4,y=d.matrixWorldInverse;a.getNormalMatrix(y),(g===null||g.length<m)&&(g=new Float32Array(m));for(let M=0,_=f;M!==x;++M,_+=4)o.copy(h[M]).applyMatrix4(y,a),o.normal.toArray(g,_),g[_+3]=o.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}var Ko=4,kv=6,Vv=20,Gv=256,ul=new Us,B0=new pe,ed=null,nd=0,id=0,sd=!1,Hv=new k,Hr=new k,Zh=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:o=256,position:a=Hv}=r;ed=this._renderer.getRenderTarget(),nd=this._renderer.getActiveCubeFace(),id=this._renderer.getActiveMipmapLevel(),sd=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,s,l,a),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=k0(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=z0(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodMeshes.length;t++)this._lodMeshes[t].geometry.dispose()}_cleanup(t){this._renderer.setRenderTarget(ed,nd,id),this._renderer.xr.enabled=sd,t.scissorTest=!1,$o(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===cr||t.mapping===Vr?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),ed=this._renderer.getRenderTarget(),nd=this._renderer.getActiveCubeFace(),id=this._renderer.getActiveMipmapLevel(),sd=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:_n,minFilter:_n,generateMipmaps:!1,type:Gi,format:wi,colorSpace:Ea,depthBuffer:!1},s=O0(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=O0(t,e,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=Wv(r)),this._blurMaterial=qv(r,t,e),this._ggxMaterial=Xv(r,t,e)}return s}_compileMaterial(t){let e=new Un(new Re,t);this._renderer.compile(e,ul)}_sceneToCubeUV(t,e,n,s,r){let l=new Nn(90,1,e,n),c=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,f=h.toneMapping;h.getClearColor(B0),h.toneMapping=Vi,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(s),h.clearDepth(),h.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Un(new ls,new Qn({name:"PMREM.Background",side:Fn,depthWrite:!1,depthTest:!1})));let x=this._backgroundBox,g=x.material,m=!1,y=t.background;y?y.isColor&&(g.color.copy(y),t.background=null,m=!0):(g.color.copy(B0),m=!0);for(let M=0;M<6;M++){let _=M%3;_===0?(l.up.set(0,c[M],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+u[M],r.y,r.z)):_===1?(l.up.set(0,0,c[M]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+u[M],r.z)):(l.up.set(0,c[M],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+u[M]));let b=this._cubeSize;$o(s,_*b,M>2?b:0,b,b),h.setRenderTarget(s),m&&h.render(x,l),h.render(t,l)}h.toneMapping=f,h.autoClear=d,t.background=y}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===cr||t.mapping===Vr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=k0()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=z0());let r=s?this._cubemapMaterial:this._equirectMaterial,o=this._lodMeshes[0];o.material=r;let a=r.uniforms;a.envMap.value=t;let l=this._cubeSize;$o(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(o,ul)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(t,r-1,r);e.autoClear=n}_applyGGXFilter(t,e,n){let s=this._renderer,r=this._pingPongRenderTarget,o=this._ggxMaterial,a=this._lodMeshes[n];a.material=o;let l=o.uniforms,c=n/(this._lodMeshes.length-1),u=e/(this._lodMeshes.length-1),h=Math.sqrt(c*c-u*u),d=c*1.25,f=h*d,{_lodMax:p}=this,x=this._sizeLods[n],g=3*x*(n>p-Ko?n-p+Ko:0),m=4*(this._cubeSize-x);l.envMap.value=t.texture,l.roughness.value=f,l.mipInt.value=p-e,$o(r,g,m,3*x,2*x),s.setRenderTarget(r),s.render(a,ul),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=p-n,$o(t,g,m,3*x,2*x),s.setRenderTarget(t),s.render(a,ul)}_blur(t,e,n,s){let r=this._pingPongRenderTarget,o=Math.min(s,Math.PI)/Math.SQRT2;this._blurPass(t,r,e,n,o),this._blurPass(r,t,n,n,o)}_blurPass(t,e,n,s,r){let o=this._renderer,a=this._blurMaterial,l=this._lodMeshes[s];l.material=a;let c=a.uniforms;c.envMap.value=t.texture,c.sigma.value=r,c.mipInt.value=this._lodMax-n;let u=this._sizeLods[s],h=3*u*(s>this._lodMax-Ko?s-this._lodMax+Ko:0),d=4*(this._cubeSize-u);$o(e,h,d,3*u,2*u),o.setRenderTarget(e),o.render(l,ul)}};function Wv(i){let t=[],e=[],n=i,s=i-Ko+1+kv;for(let r=0;r<s;r++){let o=Math.pow(2,n);t.push(o);let a=1/(o-2),l=-a,c=1+a,u=[l,l,c,l,c,c,l,l,c,c,l,c],h=6,d=6,f=3,p=new Float32Array(f*d*h),x=new Float32Array(f*d*h);for(let m=0;m<h;m++){let y=m%3*2/3-1,M=m>2?0:-1,_=[y,M,0,y+2/3,M,0,y+2/3,M+1,0,y,M,0,y+2/3,M+1,0,y,M+1,0];p.set(_,f*d*m);for(let b=0;b<d;b++){let S=u[b*2]*2-1,w=u[b*2+1]*2-1;m===0?Hr.set(1,w,S):m===1?Hr.set(-S,1,-w):m===2?Hr.set(-S,w,1):m===3?Hr.set(-1,w,-S):m===4?Hr.set(-S,-1,w):Hr.set(S,w,-1),Hr.toArray(x,(m*d+b)*f)}}let g=new Re;g.setAttribute("position",new ci(p,f)),g.setAttribute("outputDirection",new ci(x,f)),e.push(new Un(g,null)),n>Ko&&n--}return{lodMeshes:e,sizeLods:t}}function O0(i,t,e){let n=new fn(i,t,e);return n.texture.mapping=il,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function $o(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function Xv(i,t,e){return new cn({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Gv,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:$h(),fragmentShader:`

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
		`,blending:fs,depthTest:!1,depthWrite:!1})}function qv(i,t,e){return new cn({name:"SphericalGaussianBlur",defines:{SAMPLES:Vv,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:$h(),fragmentShader:`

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
		`,blending:fs,depthTest:!1,depthWrite:!1})}function z0(){return new cn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:$h(),fragmentShader:`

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
		`,blending:fs,depthTest:!1,depthWrite:!1})}function k0(){return new cn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:$h(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:fs,depthTest:!1,depthWrite:!1})}function $h(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var jh=class extends fn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Fa(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new ls(5,5,5),r=new cn({name:"CubemapFromEquirect",uniforms:Gr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Fn,blending:fs});r.uniforms.tEquirect.value=e;let o=new Un(s,r),a=e.minFilter;return e.minFilter===hr&&(e.minFilter=_n),new th(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}};function Yv(i){let t=new WeakMap,e=new WeakMap,n=null;function s(d,f=!1){return d==null?null:f?o(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===ih||f===sh)if(t.has(d)){let p=t.get(d).texture;return a(p,d.mapping)}else{let p=d.image;if(p&&p.height>0){let x=new jh(p.height);return x.fromEquirectangularTexture(i,d),t.set(d,x),d.addEventListener("dispose",c),a(x.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture){let f=d.mapping,p=f===ih||f===sh,x=f===cr||f===Vr;if(p||x){let g=e.get(d),m=g!==void 0?g.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==m)return n===null&&(n=new Zh(i)),g=p?n.fromEquirectangular(d,g):n.fromCubemap(d,g),g.texture.pmremVersion=d.pmremVersion,e.set(d,g),g.texture;if(g!==void 0)return g.texture;{let y=d.image;return p&&y&&y.height>0||x&&y&&l(y)?(n===null&&(n=new Zh(i)),g=p?n.fromEquirectangular(d):n.fromCubemap(d),g.texture.pmremVersion=d.pmremVersion,e.set(d,g),d.addEventListener("dispose",u),g.texture):null}}}return d}function a(d,f){return f===ih?d.mapping=cr:f===sh&&(d.mapping=Vr),d}function l(d){let f=0,p=6;for(let x=0;x<p;x++)d[x]!==void 0&&f++;return f===p}function c(d){let f=d.target;f.removeEventListener("dispose",c);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function u(d){let f=d.target;f.removeEventListener("dispose",u);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function h(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:h}}function Zv(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Ur("WebGLRenderer: "+n+" extension not supported."),s}}}function jv(i,t,e,n){let s={},r=new WeakMap;function o(h){let d=h.target;d.index!==null&&t.remove(d.index);for(let p in d.attributes)t.remove(d.attributes[p]);d.removeEventListener("dispose",o),delete s[d.id];let f=r.get(d);f&&(t.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function a(h,d){return s[d.id]===!0||(d.addEventListener("dispose",o),s[d.id]=!0,e.memory.geometries++),d}function l(h){let d=h.attributes;for(let f in d)t.update(d[f],i.ARRAY_BUFFER)}function c(h){let d=[],f=h.index,p=h.attributes.position,x=0;if(p===void 0)return;if(f!==null){let y=f.array;x=f.version;for(let M=0,_=y.length;M<_;M+=3){let b=y[M+0],S=y[M+1],w=y[M+2];d.push(b,S,S,w,w,b)}}else{let y=p.array;x=p.version;for(let M=0,_=y.length/3-1;M<_;M+=3){let b=M+0,S=M+1,w=M+2;d.push(b,S,S,w,w,b)}}let g=new(p.count>=65535?La:Ia)(d,1);g.version=x;let m=r.get(h);m&&t.remove(m),r.set(h,g)}function u(h){let d=r.get(h);if(d){let f=h.index;f!==null&&d.version<f.version&&c(h)}else c(h);return r.get(h)}return{get:a,update:l,getWireframeAttribute:u}}function Jv(i,t,e){let n;function s(h){n=h}let r,o;function a(h){r=h.type,o=h.bytesPerElement}function l(h,d){i.drawElements(n,d,r,h*o),e.update(d,n,1)}function c(h,d,f){f!==0&&(i.drawElementsInstanced(n,d,r,h*o,f),e.update(d,n,f))}function u(h,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,h,0,f);let x=0;for(let g=0;g<f;g++)x+=d[g];e.update(x,n,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function $v(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:oe("WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Kv(i,t,e){let n=new WeakMap,s=new Ze;function r(o,a,l){let c=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=u!==void 0?u.length:0,d=n.get(a);if(d===void 0||d.count!==h){let T=function(){w.dispose(),n.delete(a),a.removeEventListener("dispose",T)};d!==void 0&&d.texture.dispose();let f=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],m=a.morphAttributes.normal||[],y=a.morphAttributes.color||[],M=0;f===!0&&(M=1),p===!0&&(M=2),x===!0&&(M=3);let _=a.attributes.position.count*M,b=1;_>t.maxTextureSize&&(b=Math.ceil(_/t.maxTextureSize),_=t.maxTextureSize);let S=new Float32Array(_*b*4*h),w=new Ra(S,_,b,h);w.type=Si,w.needsUpdate=!0;let v=M*4;for(let E=0;E<h;E++){let C=g[E],P=m[E],D=y[E],I=_*b*4*E;for(let N=0;N<C.count;N++){let U=N*v;f===!0&&(s.fromBufferAttribute(C,N),S[I+U+0]=s.x,S[I+U+1]=s.y,S[I+U+2]=s.z,S[I+U+3]=0),p===!0&&(s.fromBufferAttribute(P,N),S[I+U+4]=s.x,S[I+U+5]=s.y,S[I+U+6]=s.z,S[I+U+7]=0),x===!0&&(s.fromBufferAttribute(D,N),S[I+U+8]=s.x,S[I+U+9]=s.y,S[I+U+10]=s.z,S[I+U+11]=D.itemSize===4?s.w:1)}}d={count:h,texture:w,size:new ht(_,b)},n.set(a,d),a.addEventListener("dispose",T)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let f=0;for(let x=0;x<c.length;x++)f+=c[x];let p=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function Qv(i,t,e,n,s){let r=new WeakMap;function o(c){let u=s.render.frame,h=c.geometry,d=t.get(c,h);if(r.get(d)!==u&&(t.update(d),r.set(d,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==u&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,u))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==u&&(f.update(),r.set(f,u))}return d}function a(){r=new WeakMap}function l(c){let u=c.target;u.removeEventListener("dispose",l),n.releaseStatesOfObject(u),e.remove(u.instanceMatrix),u.instanceColor!==null&&e.remove(u.instanceColor)}return{update:o,dispose:a}}var t_={[Df]:"LINEAR_TONE_MAPPING",[Nf]:"REINHARD_TONE_MAPPING",[Uf]:"CINEON_TONE_MAPPING",[Ff]:"ACES_FILMIC_TONE_MAPPING",[Of]:"AGX_TONE_MAPPING",[zf]:"NEUTRAL_TONE_MAPPING",[Bf]:"CUSTOM_TONE_MAPPING"};function e_(i,t,e,n,s,r){let o=new fn(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=new Re;c.setAttribute("position",new jt([-1,3,0,-1,-1,0,3,-1,0],3)),c.setAttribute("uv",new jt([0,2,0,0,2,0],2));let u=new Vc({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),h=new Un(c,u),d=new Us(-1,1,1,-1,0,1),f=null,p=null,x=!1,g,m=null,y=[],M=!1;this.setSize=function(_,b){o.setSize(_,b),a!==null&&a.setSize(_,b),l!==null&&l.setSize(_,b);for(let S=0;S<y.length;S++){let w=y[S];w.setSize&&w.setSize(_,b)}},this.setEffects=function(_){y=_,M=y.length>0&&y[0].isRenderPass===!0;let b=o.width,S=o.height;y.length>0&&a===null&&(a=new fn(b,S,{type:Gi,depthBuffer:!1,stencilBuffer:!1}),l=new fn(b,S,{type:Gi,depthBuffer:!1,stencilBuffer:!1}));for(let w=0;w<y.length;w++){let v=y[w];v.setSize&&v.setSize(b,S)}},this.begin=function(_,b){if(x||_.toneMapping===Vi&&y.length===0)return!1;if(m=b,b!==null){let S=b.width,w=b.height;(o.width!==S||o.height!==w)&&this.setSize(S,w)}return M===!1&&_.setRenderTarget(o),g=_.toneMapping,_.toneMapping=Vi,!0},this.hasRenderPass=function(){return M},this.end=function(_,b){_.toneMapping=g,x=!0;let S=o,w=a;for(let v=0;v<y.length;v++){let T=y[v];T.enabled!==!1&&(T.render(_,w,S,b),T.needsSwap!==!1&&(S=w,w=w===a?l:a))}if(f!==_.outputColorSpace||p!==_.toneMapping){f=_.outputColorSpace,p=_.toneMapping,u.defines={},Ee.getTransfer(f)===ke&&(u.defines.SRGB_TRANSFER="");let v=t_[p];v&&(u.defines[v]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=S.texture,_.setRenderTarget(m),_.render(h,d),m=null,x=!1},this.isCompositing=function(){return x},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),c.dispose(),u.dispose()}}var om=new En,ad=new Bi(1,1),am=new Ra,lm=new Bc,cm=new Fa,V0=[],G0=[],H0=new Float32Array(16),W0=new Float32Array(9),X0=new Float32Array(4);function ta(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=V0[s];if(r===void 0&&(r=new Float32Array(s),V0[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function bn(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Sn(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Kh(i,t){let e=G0[t];e===void 0&&(e=new Int32Array(t),G0[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function n_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function i_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(bn(e,t))return;i.uniform2fv(this.addr,t),Sn(e,t)}}function s_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(bn(e,t))return;i.uniform3fv(this.addr,t),Sn(e,t)}}function r_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(bn(e,t))return;i.uniform4fv(this.addr,t),Sn(e,t)}}function o_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(bn(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Sn(e,t)}else{if(bn(e,n))return;X0.set(n),i.uniformMatrix2fv(this.addr,!1,X0),Sn(e,n)}}function a_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(bn(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Sn(e,t)}else{if(bn(e,n))return;W0.set(n),i.uniformMatrix3fv(this.addr,!1,W0),Sn(e,n)}}function l_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(bn(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Sn(e,t)}else{if(bn(e,n))return;H0.set(n),i.uniformMatrix4fv(this.addr,!1,H0),Sn(e,n)}}function c_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function h_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(bn(e,t))return;i.uniform2iv(this.addr,t),Sn(e,t)}}function u_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(bn(e,t))return;i.uniform3iv(this.addr,t),Sn(e,t)}}function f_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(bn(e,t))return;i.uniform4iv(this.addr,t),Sn(e,t)}}function d_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function p_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(bn(e,t))return;i.uniform2uiv(this.addr,t),Sn(e,t)}}function m_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(bn(e,t))return;i.uniform3uiv(this.addr,t),Sn(e,t)}}function g_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(bn(e,t))return;i.uniform4uiv(this.addr,t),Sn(e,t)}}function x_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(ad.compareFunction=e.isReversedDepthBuffer()?Xh:Wh,r=ad):r=om,e.setTexture2D(t||r,s)}function v_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||lm,s)}function __(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||cm,s)}function y_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||am,s)}function M_(i){switch(i){case 5126:return n_;case 35664:return i_;case 35665:return s_;case 35666:return r_;case 35674:return o_;case 35675:return a_;case 35676:return l_;case 5124:case 35670:return c_;case 35667:case 35671:return h_;case 35668:case 35672:return u_;case 35669:case 35673:return f_;case 5125:return d_;case 36294:return p_;case 36295:return m_;case 36296:return g_;case 35678:case 36198:case 36298:case 36306:case 35682:return x_;case 35679:case 36299:case 36307:return v_;case 35680:case 36300:case 36308:case 36293:return __;case 36289:case 36303:case 36311:case 36292:return y_}}function b_(i,t){i.uniform1fv(this.addr,t)}function S_(i,t){let e=ta(t,this.size,2);i.uniform2fv(this.addr,e)}function w_(i,t){let e=ta(t,this.size,3);i.uniform3fv(this.addr,e)}function T_(i,t){let e=ta(t,this.size,4);i.uniform4fv(this.addr,e)}function A_(i,t){let e=ta(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function E_(i,t){let e=ta(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function C_(i,t){let e=ta(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function R_(i,t){i.uniform1iv(this.addr,t)}function P_(i,t){i.uniform2iv(this.addr,t)}function I_(i,t){i.uniform3iv(this.addr,t)}function L_(i,t){i.uniform4iv(this.addr,t)}function D_(i,t){i.uniform1uiv(this.addr,t)}function N_(i,t){i.uniform2uiv(this.addr,t)}function U_(i,t){i.uniform3uiv(this.addr,t)}function F_(i,t){i.uniform4uiv(this.addr,t)}function B_(i,t,e){let n=this.cache,s=t.length,r=Kh(e,s);bn(n,r)||(i.uniform1iv(this.addr,r),Sn(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=ad:o=om;for(let a=0;a!==s;++a)e.setTexture2D(t[a]||o,r[a])}function O_(i,t,e){let n=this.cache,s=t.length,r=Kh(e,s);bn(n,r)||(i.uniform1iv(this.addr,r),Sn(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||lm,r[o])}function z_(i,t,e){let n=this.cache,s=t.length,r=Kh(e,s);bn(n,r)||(i.uniform1iv(this.addr,r),Sn(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||cm,r[o])}function k_(i,t,e){let n=this.cache,s=t.length,r=Kh(e,s);bn(n,r)||(i.uniform1iv(this.addr,r),Sn(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||am,r[o])}function V_(i){switch(i){case 5126:return b_;case 35664:return S_;case 35665:return w_;case 35666:return T_;case 35674:return A_;case 35675:return E_;case 35676:return C_;case 5124:case 35670:return R_;case 35667:case 35671:return P_;case 35668:case 35672:return I_;case 35669:case 35673:return L_;case 5125:return D_;case 36294:return N_;case 36295:return U_;case 36296:return F_;case 35678:case 36198:case 36298:case 36306:case 35682:return B_;case 35679:case 36299:case 36307:return O_;case 35680:case 36300:case 36308:case 36293:return z_;case 36289:case 36303:case 36311:case 36292:return k_}}var ld=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=M_(e.type)}},cd=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=V_(e.type)}},hd=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},rd=/(\w+)(\])?(\[|\.)?/g;function q0(i,t){i.seq.push(t),i.map[t.id]=t}function G_(i,t,e){let n=i.name,s=n.length;for(rd.lastIndex=0;;){let r=rd.exec(n),o=rd.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){q0(e,c===void 0?new ld(a,i,t):new cd(a,i,t));break}else{let h=e.map[a];h===void 0&&(h=new hd(a),q0(e,h)),e=h}}}var Qo=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=t.getActiveUniform(e,o),l=t.getUniformLocation(e,a.name);G_(a,l,this)}let s=[],r=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function Y0(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var H_=37297,W_=0;function X_(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var Z0=new he;function q_(i){Ee._getMatrix(Z0,Ee.workingColorSpace,i);let t=`mat3( ${Z0.elements.map(e=>e.toFixed(4))} )`;switch(Ee.getTransfer(i)){case Ca:return[t,"LinearTransferOETF"];case ke:return[t,"sRGBTransferOETF"];default:return ae("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function j0(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+X_(i.getShaderSource(t),a)}else return r}function Y_(i,t){let e=q_(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}var Z_={[Df]:"Linear",[Nf]:"Reinhard",[Uf]:"Cineon",[Ff]:"ACESFilmic",[Of]:"AgX",[zf]:"Neutral",[Bf]:"Custom"};function j_(i,t){let e=Z_[t];return e===void 0?(ae("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Yh=new k;function J_(){Ee.getLuminanceCoefficients(Yh);let i=Yh.x.toFixed(4),t=Yh.y.toFixed(4),e=Yh.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function $_(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(dl).join(`
`)}function K_(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Q_(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function dl(i){return i!==""}function J0(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function $0(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var t3=/^[ \t]*#include +<([\w\d./]+)>/gm;function ud(i){return i.replace(t3,n3)}var e3=new Map;function n3(i,t){let e=_e[t];if(e===void 0){let n=e3.get(t);if(n!==void 0)e=_e[n],ae('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">")}return ud(e)}var i3=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function K0(i){return i.replace(i3,s3)}function s3(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Q0(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}var r3={[zr]:"SHADOWMAP_TYPE_PCF",[Xo]:"SHADOWMAP_TYPE_VSM"};function o3(i){return r3[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var a3={[cr]:"ENVMAP_TYPE_CUBE",[Vr]:"ENVMAP_TYPE_CUBE",[il]:"ENVMAP_TYPE_CUBE_UV"};function l3(i){return i.envMap===!1?"ENVMAP_TYPE_CUBE":a3[i.envMapMode]||"ENVMAP_TYPE_CUBE"}var c3={[Vr]:"ENVMAP_MODE_REFRACTION"};function h3(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":c3[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var u3={[nh]:"ENVMAP_BLENDING_MULTIPLY",[f0]:"ENVMAP_BLENDING_MIX",[d0]:"ENVMAP_BLENDING_ADD"};function f3(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":u3[i.combine]||"ENVMAP_BLENDING_NONE"}function d3(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function p3(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,l=o3(e),c=l3(e),u=h3(e),h=f3(e),d=d3(e),f=$_(e),p=K_(r),x=s.createProgram(),g,m,y=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(dl).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(dl).join(`
`),m.length>0&&(m+=`
`)):(g=[Q0(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(dl).join(`
`),m=[Q0(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+u:"",e.envMap?"#define "+h:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Vi?"#define TONE_MAPPING":"",e.toneMapping!==Vi?_e.tonemapping_pars_fragment:"",e.toneMapping!==Vi?j_("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",_e.colorspace_pars_fragment,Y_("linearToOutputTexel",e.outputColorSpace),J_(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(dl).join(`
`)),o=ud(o),o=J0(o,e),o=$0(o,e),a=ud(a),a=J0(a,e),a=$0(a,e),o=K0(o),a=K0(a),e.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",e.glslVersion===Zf?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Zf?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let M=y+g+o,_=y+m+a,b=Y0(s,s.VERTEX_SHADER,M),S=Y0(s,s.FRAGMENT_SHADER,_);s.attachShader(x,b),s.attachShader(x,S),e.index0AttributeName!==void 0?s.bindAttribLocation(x,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function w(C){if(i.debug.checkShaderErrors){let P=s.getProgramInfoLog(x)||"",D=s.getShaderInfoLog(b)||"",I=s.getShaderInfoLog(S)||"",N=P.trim(),U=D.trim(),B=I.trim(),O=!0,z=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(O=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,b,S);else{let Y=j0(s,b,"vertex"),j=j0(s,S,"fragment");oe("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+N+`
`+Y+`
`+j)}else N!==""?ae("WebGLProgram: Program Info Log:",N):(U===""||B==="")&&(z=!1);z&&(C.diagnostics={runnable:O,programLog:N,vertexShader:{log:U,prefix:g},fragmentShader:{log:B,prefix:m}})}s.deleteShader(b),s.deleteShader(S),v=new Qo(s,x),T=Q_(s,x)}let v;this.getUniforms=function(){return v===void 0&&w(this),v};let T;this.getAttributes=function(){return T===void 0&&w(this),T};let E=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=s.getProgramParameter(x,H_)),E},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=W_++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=b,this.fragmentShader=S,this}var m3=0,fd=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new dd(t),e.set(t,n)),n}},dd=class{constructor(t){this.id=m3++,this.code=t,this.usedTimes=0}};function g3(i){return i===fr||i===cl||i===hl}function x3(i,t,e,n,s,r){let o=new Do,a=new fd,l=new Set,c=[],u=new Map,h=n.logarithmicDepthBuffer,d=n.precision,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(v){return l.add(v),v===0?"uv":`uv${v}`}function x(v,T,E,C,P,D){let I=C.fog,N=P.geometry,U=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?C.environment:null,B=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,O=t.get(v.envMap||U,B),z=O&&O.mapping===il?O.image.height:null,Y=f[v.type];v.precision!==null&&(d=n.getMaxPrecision(v.precision),d!==v.precision&&ae("WebGLProgram.getParameters:",v.precision,"not supported, using",d,"instead."));let j=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,ct=j!==void 0?j.length:0,ft=0;N.morphAttributes.position!==void 0&&(ft=1),N.morphAttributes.normal!==void 0&&(ft=2),N.morphAttributes.color!==void 0&&(ft=3);let Dt,Gt,Bt,et;if(Y){let qe=ms[Y];Dt=qe.vertexShader,Gt=qe.fragmentShader}else{Dt=v.vertexShader,Gt=v.fragmentShader;let qe=a.getVertexShaderStage(v),Oe=a.getFragmentShaderStage(v);a.update(v,qe,Oe),Bt=qe.id,et=Oe.id}let st=i.getRenderTarget(),xt=i.state.buffers.depth.getReversed(),Kt=P.isInstancedMesh===!0,Lt=P.isBatchedMesh===!0,ie=!!v.map,Ne=!!v.matcap,rt=!!O,ut=!!v.aoMap,pt=!!v.lightMap,mt=!!v.bumpMap&&v.wireframe===!1,yt=!!v.normalMap,se=!!v.displacementMap,ee=!!v.emissiveMap,ce=!!v.metalnessMap,fe=!!v.roughnessMap,V=v.anisotropy>0,Be=v.clearcoat>0,Se=v.dispersion>0,L=v.retroreflectivity>0,A=v.iridescence>0,Z=v.sheen>0,K=v.transmission>0,nt=V&&!!v.anisotropyMap,gt=Be&&!!v.clearcoatMap,_t=Be&&!!v.clearcoatNormalMap,it=Be&&!!v.clearcoatRoughnessMap,at=A&&!!v.iridescenceMap,bt=A&&!!v.iridescenceThicknessMap,Jt=Z&&!!v.sheenColorMap,At=Z&&!!v.sheenRoughnessMap,St=!!v.specularMap,$t=!!v.specularColorMap,re=!!v.specularIntensityMap,de=K&&!!v.transmissionMap,X=K&&!!v.thicknessMap,wt=!!v.gradientMap,ot=!!v.alphaMap,Tt=v.alphaTest>0,Nt=!!v.alphaHash,lt=!!v.extensions,Qt=Vi;v.toneMapped&&(st===null||st.isXRRenderTarget===!0)&&(Qt=i.toneMapping);let Yt={shaderID:Y,shaderType:v.type,shaderName:v.name,vertexShader:Dt,fragmentShader:Gt,defines:v.defines,customVertexShaderID:Bt,customFragmentShaderID:et,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:d,batching:Lt,batchingColor:Lt&&P._colorsTexture!==null,instancing:Kt,instancingColor:Kt&&P.instanceColor!==null,instancingMorph:Kt&&P.morphTexture!==null,outputColorSpace:st===null?i.outputColorSpace:st.isXRRenderTarget===!0?st.texture.colorSpace:Ee.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:ie,matcap:Ne,envMap:rt,envMapMode:rt&&O.mapping,envMapCubeUVHeight:z,aoMap:ut,lightMap:pt,bumpMap:mt,normalMap:yt,displacementMap:se,emissiveMap:ee,normalMapObjectSpace:yt&&v.normalMapType===g0,normalMapTangentSpace:yt&&v.normalMapType===Hh,packedNormalMap:yt&&v.normalMapType===Hh&&g3(v.normalMap.format),metalnessMap:ce,roughnessMap:fe,anisotropy:V,anisotropyMap:nt,clearcoat:Be,clearcoatMap:gt,clearcoatNormalMap:_t,clearcoatRoughnessMap:it,dispersion:Se,retroreflection:L,iridescence:A,iridescenceMap:at,iridescenceThicknessMap:bt,sheen:Z,sheenColorMap:Jt,sheenRoughnessMap:At,specularMap:St,specularColorMap:$t,specularIntensityMap:re,transmission:K,transmissionMap:de,thicknessMap:X,gradientMap:wt,opaque:v.transparent===!1&&v.blending===qo&&v.alphaToCoverage===!1,alphaMap:ot,alphaTest:Tt,alphaHash:Nt,combine:v.combine,mapUv:ie&&p(v.map.channel),aoMapUv:ut&&p(v.aoMap.channel),lightMapUv:pt&&p(v.lightMap.channel),bumpMapUv:mt&&p(v.bumpMap.channel),normalMapUv:yt&&p(v.normalMap.channel),displacementMapUv:se&&p(v.displacementMap.channel),emissiveMapUv:ee&&p(v.emissiveMap.channel),metalnessMapUv:ce&&p(v.metalnessMap.channel),roughnessMapUv:fe&&p(v.roughnessMap.channel),anisotropyMapUv:nt&&p(v.anisotropyMap.channel),clearcoatMapUv:gt&&p(v.clearcoatMap.channel),clearcoatNormalMapUv:_t&&p(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:it&&p(v.clearcoatRoughnessMap.channel),iridescenceMapUv:at&&p(v.iridescenceMap.channel),iridescenceThicknessMapUv:bt&&p(v.iridescenceThicknessMap.channel),sheenColorMapUv:Jt&&p(v.sheenColorMap.channel),sheenRoughnessMapUv:At&&p(v.sheenRoughnessMap.channel),specularMapUv:St&&p(v.specularMap.channel),specularColorMapUv:$t&&p(v.specularColorMap.channel),specularIntensityMapUv:re&&p(v.specularIntensityMap.channel),transmissionMapUv:de&&p(v.transmissionMap.channel),thicknessMapUv:X&&p(v.thicknessMap.channel),alphaMapUv:ot&&p(v.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(yt||V),vertexNormals:!!N.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!N.attributes.uv&&(ie||ot),fog:!!I,useFog:v.fog===!0,fogExp2:!!I&&I.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||N.attributes.normal===void 0&&yt===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:xt,skinning:P.isSkinnedMesh===!0,hasPositionAttribute:N.attributes.position!==void 0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:ct,morphTextureStride:ft,numSunLights:T.sun.length,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numSunLightShadows:T.sunShadowMap.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numLightProbeGrids:D.length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:v.dithering,shadowMapEnabled:i.shadowMap.enabled&&E.length>0,shadowMapType:i.shadowMap.type,toneMapping:Qt,decodeVideoTexture:ie&&v.map.isVideoTexture===!0&&Ee.getTransfer(v.map.colorSpace)===ke,decodeVideoTextureEmissive:ee&&v.emissiveMap.isVideoTexture===!0&&Ee.getTransfer(v.emissiveMap.colorSpace)===ke,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===fi,flipSided:v.side===Fn,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:lt&&v.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(lt&&v.extensions.multiDraw===!0||Lt)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return Yt.vertexUv1s=l.has(1),Yt.vertexUv2s=l.has(2),Yt.vertexUv3s=l.has(3),l.clear(),Yt}function g(v){let T=[];if(v.shaderID?T.push(v.shaderID):(T.push(v.customVertexShaderID),T.push(v.customFragmentShaderID)),v.defines!==void 0)for(let E in v.defines)T.push(E),T.push(v.defines[E]);return v.isRawShaderMaterial===!1&&(m(T,v),y(T,v),T.push(i.outputColorSpace)),T.push(v.customProgramCacheKey),T.join()}function m(v,T){v.push(T.precision),v.push(T.outputColorSpace),v.push(T.envMapMode),v.push(T.envMapCubeUVHeight),v.push(T.mapUv),v.push(T.alphaMapUv),v.push(T.lightMapUv),v.push(T.aoMapUv),v.push(T.bumpMapUv),v.push(T.normalMapUv),v.push(T.displacementMapUv),v.push(T.emissiveMapUv),v.push(T.metalnessMapUv),v.push(T.roughnessMapUv),v.push(T.anisotropyMapUv),v.push(T.clearcoatMapUv),v.push(T.clearcoatNormalMapUv),v.push(T.clearcoatRoughnessMapUv),v.push(T.iridescenceMapUv),v.push(T.iridescenceThicknessMapUv),v.push(T.sheenColorMapUv),v.push(T.sheenRoughnessMapUv),v.push(T.specularMapUv),v.push(T.specularColorMapUv),v.push(T.specularIntensityMapUv),v.push(T.transmissionMapUv),v.push(T.thicknessMapUv),v.push(T.combine),v.push(T.fogExp2),v.push(T.sizeAttenuation),v.push(T.morphTargetsCount),v.push(T.morphAttributeCount),v.push(T.numSunLights),v.push(T.numDirLights),v.push(T.numPointLights),v.push(T.numSpotLights),v.push(T.numSpotLightMaps),v.push(T.numHemiLights),v.push(T.numRectAreaLights),v.push(T.numSunLightShadows),v.push(T.numDirLightShadows),v.push(T.numPointLightShadows),v.push(T.numSpotLightShadows),v.push(T.numSpotLightShadowsWithMaps),v.push(T.numLightProbes),v.push(T.shadowMapType),v.push(T.toneMapping),v.push(T.numClippingPlanes),v.push(T.numClipIntersection),v.push(T.depthPacking)}function y(v,T){o.disableAll(),T.instancing&&o.enable(0),T.instancingColor&&o.enable(1),T.instancingMorph&&o.enable(2),T.matcap&&o.enable(3),T.envMap&&o.enable(4),T.normalMapObjectSpace&&o.enable(5),T.normalMapTangentSpace&&o.enable(6),T.clearcoat&&o.enable(7),T.iridescence&&o.enable(8),T.alphaTest&&o.enable(9),T.vertexColors&&o.enable(10),T.vertexAlphas&&o.enable(11),T.vertexUv1s&&o.enable(12),T.vertexUv2s&&o.enable(13),T.vertexUv3s&&o.enable(14),T.vertexTangents&&o.enable(15),T.anisotropy&&o.enable(16),T.alphaHash&&o.enable(17),T.batching&&o.enable(18),T.dispersion&&o.enable(19),T.retroreflection&&o.enable(24),T.batchingColor&&o.enable(20),T.gradientMap&&o.enable(21),T.packedNormalMap&&o.enable(22),T.vertexNormals&&o.enable(23),v.push(o.mask),o.disableAll(),T.fog&&o.enable(0),T.useFog&&o.enable(1),T.flatShading&&o.enable(2),T.logarithmicDepthBuffer&&o.enable(3),T.reversedDepthBuffer&&o.enable(4),T.skinning&&o.enable(5),T.morphTargets&&o.enable(6),T.morphNormals&&o.enable(7),T.morphColors&&o.enable(8),T.premultipliedAlpha&&o.enable(9),T.shadowMapEnabled&&o.enable(10),T.doubleSided&&o.enable(11),T.flipSided&&o.enable(12),T.useDepthPacking&&o.enable(13),T.dithering&&o.enable(14),T.transmission&&o.enable(15),T.sheen&&o.enable(16),T.opaque&&o.enable(17),T.pointsUvs&&o.enable(18),T.decodeVideoTexture&&o.enable(19),T.decodeVideoTextureEmissive&&o.enable(20),T.alphaToCoverage&&o.enable(21),T.numLightProbeGrids>0&&o.enable(22),T.hasPositionAttribute&&o.enable(23),v.push(o.mask)}function M(v){let T=f[v.type],E;if(T){let C=ms[T];E=N0.clone(C.uniforms)}else E=v.uniforms;return E}function _(v,T){let E=u.get(T);return E!==void 0?++E.usedTimes:(E=new p3(i,T,v,s),c.push(E),u.set(T,E)),E}function b(v){if(--v.usedTimes===0){let T=c.indexOf(v);c[T]=c[c.length-1],c.pop(),u.delete(v.cacheKey),v.destroy()}}function S(v){a.remove(v)}function w(){a.dispose()}return{getParameters:x,getProgramCacheKey:g,getUniforms:M,acquireProgram:_,releaseProgram:b,releaseShaderCache:S,programs:c,dispose:w}}function v3(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function _3(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function tm(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function em(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function a(d,f,p,x,g,m){let y=i[t];return y===void 0?(y={id:d.id,object:d,geometry:f,material:p,materialVariant:o(d),groupOrder:x,renderOrder:d.renderOrder,z:g,group:m},i[t]=y):(y.id=d.id,y.object=d,y.geometry=f,y.material=p,y.materialVariant=o(d),y.groupOrder=x,y.renderOrder=d.renderOrder,y.z=g,y.group=m),t++,y}function l(d,f,p,x,g,m,y){y.reversedDepth===!0&&(g=-g);let M=a(d,f,p,x,g,m);p.transmission>0?n.push(M):p.transparent===!0?s.push(M):e.push(M)}function c(d,f,p,x,g,m){let y=a(d,f,p,x,g,m);p.transmission>0?n.unshift(y):p.transparent===!0?s.unshift(y):e.unshift(y)}function u(d,f){e.length>1&&e.sort(d||_3),n.length>1&&n.sort(f||tm),s.length>1&&s.sort(f||tm)}function h(){for(let d=t,f=i.length;d<f;d++){let p=i[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:h,sort:u}}function y3(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new em,i.set(n,[o])):s>=r.length?(o=new em,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function M3(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new k,color:new pe};break;case"SpotLight":e={position:new k,direction:new k,color:new pe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new k,color:new pe,distance:0,decay:0};break;case"HemisphereLight":e={direction:new k,skyColor:new pe,groundColor:new pe};break;case"RectAreaLight":e={color:new pe,position:new k,halfWidth:new k,halfHeight:new k};break}return i[t.id]=e,e}}}function b3(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ht};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ht};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ht,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var S3=0;function w3(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function T3(i){let t=new M3,e=b3(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new k);let s=new k,r=new Te,o=new Te;function a(c){let u=0,h=0,d=0;for(let P=0;P<9;P++)n.probe[P].set(0,0,0);let f=0,p=0,x=0,g=0,m=0,y=0,M=0,_=0,b=0,S=0,w=0,v=0,T=0,E=0;c.sort(w3);for(let P=0,D=c.length;P<D;P++){let I=c[P],N=I.color,U=I.intensity,B=I.distance,O=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===fr?O=I.shadow.map.texture:O=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)u+=N.r*U,h+=N.g*U,d+=N.b*U;else if(I.isLightProbe){for(let z=0;z<9;z++)n.probe[z].addScaledVector(I.sh.coefficients[z],U);E++}else if(I.isSunLight){let z=t.get(I);if(z.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let Y=I.shadow,j=e.get(I);j.shadowIntensity=Y.intensity,j.shadowBias=Y.bias,j.shadowNormalBias=Y.normalBias,j.shadowRadius=Y.radius,j.shadowMapSize.copy(Y.mapSize).multiply(Y.getFrameExtents()),n.sunShadow[p]=j,n.sunShadowMap[p]=O;let ct=Y.getViewportCount();for(let ft=0;ft<ct;ft++)n.sunShadowMatrix[x+ft]=Y.getMatrix(ft),n.sunShadowCascade[x+ft]=Y._cascadeData[ft];x+=ct,p++}n.sun[f]=z,f++}else if(I.isDirectionalLight){let z=t.get(I);if(z.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let Y=I.shadow,j=e.get(I);j.shadowIntensity=Y.intensity,j.shadowBias=Y.bias,j.shadowNormalBias=Y.normalBias,j.shadowRadius=Y.radius,j.shadowMapSize=Y.mapSize,n.directionalShadow[g]=j,n.directionalShadowMap[g]=O,n.directionalShadowMatrix[g]=I.shadow.matrix,b++}n.directional[g]=z,g++}else if(I.isSpotLight){let z=t.get(I);z.position.setFromMatrixPosition(I.matrixWorld),z.color.copy(N).multiplyScalar(U),z.distance=B,z.coneCos=Math.cos(I.angle),z.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),z.decay=I.decay,n.spot[y]=z;let Y=I.shadow;if(I.map&&(n.spotLightMap[v]=I.map,v++,Y.updateMatrices(I),I.castShadow&&T++),n.spotLightMatrix[y]=Y.matrix,I.castShadow){let j=e.get(I);j.shadowIntensity=Y.intensity,j.shadowBias=Y.bias,j.shadowNormalBias=Y.normalBias,j.shadowRadius=Y.radius,j.shadowMapSize=Y.mapSize,n.spotShadow[y]=j,n.spotShadowMap[y]=O,w++}y++}else if(I.isRectAreaLight){let z=t.get(I);z.color.copy(N).multiplyScalar(U),z.halfWidth.set(I.width*.5,0,0),z.halfHeight.set(0,I.height*.5,0),n.rectArea[M]=z,M++}else if(I.isPointLight){let z=t.get(I);if(z.color.copy(I.color).multiplyScalar(I.intensity),z.distance=I.distance,z.decay=I.decay,I.castShadow){let Y=I.shadow,j=e.get(I);j.shadowIntensity=Y.intensity,j.shadowBias=Y.bias,j.shadowNormalBias=Y.normalBias,j.shadowRadius=Y.radius,j.shadowMapSize=Y.mapSize,j.shadowCameraNear=Y.camera.near,j.shadowCameraFar=Y.camera.far,n.pointShadow[m]=j,n.pointShadowMap[m]=O,n.pointShadowMatrix[m]=I.shadow.matrix,S++}n.point[m]=z,m++}else if(I.isHemisphereLight){let z=t.get(I);z.skyColor.copy(I.color).multiplyScalar(U),z.groundColor.copy(I.groundColor).multiplyScalar(U),n.hemi[_]=z,_++}}M>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Et.LTC_FLOAT_1,n.rectAreaLTC2=Et.LTC_FLOAT_2):(n.rectAreaLTC1=Et.LTC_HALF_1,n.rectAreaLTC2=Et.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=d;let C=n.hash;(C.sunLength!==f||C.directionalLength!==g||C.pointLength!==m||C.spotLength!==y||C.rectAreaLength!==M||C.hemiLength!==_||C.numSunShadows!==p||C.numDirectionalShadows!==b||C.numPointShadows!==S||C.numSpotShadows!==w||C.numSpotMaps!==v||C.numLightProbes!==E)&&(n.sun.length=f,n.directional.length=g,n.spot.length=y,n.rectArea.length=M,n.point.length=m,n.hemi.length=_,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.directionalShadowMatrix.length=b,n.pointShadow.length=S,n.pointShadowMap.length=S,n.pointShadowMatrix.length=S,n.spotShadow.length=w,n.spotShadowMap.length=w,n.spotLightMatrix.length=w+v-T,n.spotLightMap.length=v,n.numSpotLightShadowsWithMaps=T,n.numLightProbes=E,C.sunLength=f,C.directionalLength=g,C.pointLength=m,C.spotLength=y,C.rectAreaLength=M,C.hemiLength=_,C.numSunShadows=p,C.numDirectionalShadows=b,C.numPointShadows=S,C.numSpotShadows=w,C.numSpotMaps=v,C.numLightProbes=E,n.version=S3++)}function l(c,u){let h=0,d=0,f=0,p=0,x=0,g=0,m=u.matrixWorldInverse;for(let y=0,M=c.length;y<M;y++){let _=c[y];if(_.isSunLight){let b=n.sun[h];b.direction.setFromMatrixPosition(_.matrixWorld),b.direction.transformDirection(m),h++}else if(_.isDirectionalLight){let b=n.directional[d];b.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(m),d++}else if(_.isSpotLight){let b=n.spot[p];b.position.setFromMatrixPosition(_.matrixWorld),b.position.applyMatrix4(m),b.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(m),p++}else if(_.isRectAreaLight){let b=n.rectArea[x];b.position.setFromMatrixPosition(_.matrixWorld),b.position.applyMatrix4(m),o.identity(),r.copy(_.matrixWorld),r.premultiply(m),o.extractRotation(r),b.halfWidth.set(_.width*.5,0,0),b.halfHeight.set(0,_.height*.5,0),b.halfWidth.applyMatrix4(o),b.halfHeight.applyMatrix4(o),x++}else if(_.isPointLight){let b=n.point[f];b.position.setFromMatrixPosition(_.matrixWorld),b.position.applyMatrix4(m),f++}else if(_.isHemisphereLight){let b=n.hemi[g];b.direction.setFromMatrixPosition(_.matrixWorld),b.direction.transformDirection(m),g++}}}return{setup:a,setupView:l,state:n}}function nm(i){let t=new T3(i),e=[],n=[],s=[];function r(d){h.camera=d,e.length=0,n.length=0,s.length=0}function o(d){e.push(d)}function a(d){n.push(d)}function l(d){s.push(d)}function c(){t.setup(e)}function u(d){t.setupView(e,d)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:c,setupLightsView:u,pushLight:o,pushShadow:a,pushLightProbeGrid:l}}function A3(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new nm(i),t.set(s,[a])):r>=o.length?(a=new nm(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var E3=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,C3=`uniform sampler2D shadow_pass;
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
}`,R3=[new k(1,0,0),new k(-1,0,0),new k(0,1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1)],P3=[new k(0,-1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1),new k(0,-1,0),new k(0,-1,0)],im=new Te,fl=new k,od=new k;function I3(i,t,e){let n=new Fo,s=new ht,r=new ht,o=new Ze,a=new Ho,l=new Gc,c={},u=e.maxTextureSize,h={[us]:Fn,[Fn]:us,[fi]:fi},d=new cn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ht},radius:{value:4}},vertexShader:E3,fragmentShader:C3}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let p=new Re;p.setAttribute("position",new ci(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Un(p,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=zr;let m=this.type;this.render=function(S,w,v){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||S.length===0)return;this.type===Yp&&(ae("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=zr);let T=i.getRenderTarget(),E=i.getActiveCubeFace(),C=i.getActiveMipmapLevel(),P=i.state;P.setBlending(fs),P.buffers.depth.getReversed()===!0?P.buffers.color.setClear(0,0,0,0):P.buffers.color.setClear(1,1,1,1),P.buffers.depth.setTest(!0),P.setScissorTest(!1);let D=m!==this.type;D&&w.traverse(function(I){I.material&&(Array.isArray(I.material)?I.material.forEach(N=>N.needsUpdate=!0):I.material.needsUpdate=!0)});for(let I=0,N=S.length;I<N;I++){let U=S[I],B=U.shadow;if(B===void 0){ae("WebGLShadowMap:",U,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;s.copy(B.mapSize);let O=B.getFrameExtents();s.multiply(O),r.copy(B.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/O.x),s.x=r.x*O.x,B.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/O.y),s.y=r.y*O.y,B.mapSize.y=r.y));let z=i.state.buffers.depth.getReversed();if(B.camera._reversedDepth=z,B.map===null||D===!0){if(B.map!==null&&(B.map.depthTexture!==null&&(B.map.depthTexture.dispose(),B.map.depthTexture=null),B.map.dispose()),this.type===Xo){if(U.isPointLight){ae("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}B.map=new fn(s.x,s.y,{format:fr,type:Gi,minFilter:_n,magFilter:_n,generateMipmaps:!1}),B.map.texture.name=U.name+".shadowMap",B.map.depthTexture=new Bi(s.x,s.y,Si),B.map.depthTexture.name=U.name+".shadowMapDepth",B.map.depthTexture.format=rs,B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=vn,B.map.depthTexture.magFilter=vn}else U.isPointLight?(B.map=new jh(s.x),B.map.depthTexture=new Oc(s.x,ni)):(B.map=new fn(s.x,s.y),B.map.depthTexture=new Bi(s.x,s.y,ni)),B.map.depthTexture.name=U.name+".shadowMap",B.map.depthTexture.format=rs,this.type===zr?(B.map.depthTexture.compareFunction=z?Xh:Wh,B.map.depthTexture.minFilter=_n,B.map.depthTexture.magFilter=_n):(B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=vn,B.map.depthTexture.magFilter=vn);B.camera.updateProjectionMatrix()}B.map.isWebGLCubeRenderTarget!==!0&&(B.map.width!==s.x||B.map.height!==s.y)&&B.map.setSize(s.x,s.y);let Y=B.map.isWebGLCubeRenderTarget?6:B.getViewportCount();U.isPointLight!==!0&&B.updateMatrices(U,v);for(let j=0;j<Y;j++){let ct=B.getCamera(j);if(U.isPointLight){let ft=B.camera,Dt=B.matrix,Gt=U.distance||ft.far;Gt!==ft.far&&(ft.far=Gt,ft.updateProjectionMatrix()),fl.setFromMatrixPosition(U.matrixWorld),ft.position.copy(fl),od.copy(ft.position),od.add(R3[j]),ft.up.copy(P3[j]),ft.lookAt(od),ft.updateMatrixWorld(),Dt.makeTranslation(-fl.x,-fl.y,-fl.z),im.multiplyMatrices(ft.projectionMatrix,ft.matrixWorldInverse),B._frustum.setFromProjectionMatrix(im,ft.coordinateSystem,ft.reversedDepth)}if(B.map.isWebGLCubeRenderTarget)i.setRenderTarget(B.map,j),i.clear();else{j===0&&(i.setRenderTarget(B.map),i.clear());let ft=B.getViewport(j);o.set(r.x*ft.x,r.y*ft.y,r.x*ft.z,r.y*ft.w),P.viewport(o)}n=B.getFrustum(j),_(w,v,ct,U,this.type)}B.isPointLightShadow!==!0&&this.type===Xo&&y(B,v),B.needsUpdate=!1}m=this.type,g.needsUpdate=!1,i.setRenderTarget(T,E,C)};function y(S,w){let v=t.update(x);d.defines.VSM_SAMPLES!==S.blurSamples&&(d.defines.VSM_SAMPLES=S.blurSamples,f.defines.VSM_SAMPLES=S.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),S.mapPass===null?S.mapPass=new fn(s.x,s.y,{format:fr,type:Gi}):(S.mapPass.width!==S.map.width||S.mapPass.height!==S.map.height)&&S.mapPass.setSize(S.map.width,S.map.height),d.uniforms.shadow_pass.value=S.map.depthTexture,d.uniforms.resolution.value.set(S.map.width,S.map.height),d.uniforms.radius.value=S.radius,i.setRenderTarget(S.mapPass),i.clear(),i.renderBufferDirect(w,null,v,d,x,null),f.uniforms.shadow_pass.value=S.mapPass.texture,f.uniforms.resolution.value.set(S.map.width,S.map.height),f.uniforms.radius.value=S.radius,i.setRenderTarget(S.map),i.clear(),i.renderBufferDirect(w,null,v,f,x,null)}function M(S,w,v,T){let E=null,C=v.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(C!==void 0)E=C;else if(E=v.isPointLight===!0?l:a,i.localClippingEnabled&&w.clipShadows===!0&&Array.isArray(w.clippingPlanes)&&w.clippingPlanes.length!==0||w.displacementMap&&w.displacementScale!==0||w.alphaMap&&w.alphaTest>0||w.map&&w.alphaTest>0||w.alphaToCoverage===!0){let P=E.uuid,D=w.uuid,I=c[P];I===void 0&&(I={},c[P]=I);let N=I[D];N===void 0&&(N=E.clone(),I[D]=N,w.addEventListener("dispose",b)),E=N}if(E.visible=w.visible,E.wireframe=w.wireframe,T===Xo?E.side=w.shadowSide!==null?w.shadowSide:w.side:E.side=w.shadowSide!==null?w.shadowSide:h[w.side],E.alphaMap=w.alphaMap,E.alphaTest=w.alphaToCoverage===!0?.5:w.alphaTest,E.map=w.map,E.clipShadows=w.clipShadows,E.clippingPlanes=w.clippingPlanes,E.clipIntersection=w.clipIntersection,E.displacementMap=w.displacementMap,E.displacementScale=w.displacementScale,E.displacementBias=w.displacementBias,E.wireframeLinewidth=w.wireframeLinewidth,E.linewidth=w.linewidth,v.isPointLight===!0&&E.isMeshDistanceMaterial===!0){let P=i.properties.get(E);P.light=v}return E}function _(S,w,v,T,E){if(S.visible===!1)return;if(S.layers.test(w.layers)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&E===Xo)&&(!S.frustumCulled||S.intersectsFrustum(n))){S.modelViewMatrix.multiplyMatrices(v.matrixWorldInverse,S.matrixWorld);let D=t.update(S),I=S.material;if(Array.isArray(I)){let N=D.groups;for(let U=0,B=N.length;U<B;U++){let O=N[U],z=I[O.materialIndex];if(z&&z.visible){let Y=M(S,z,T,E);S.onBeforeShadow(i,S,w,v,D,Y,O),i.renderBufferDirect(v,null,D,Y,S,O),S.onAfterShadow(i,S,w,v,D,Y,O)}}}else if(I.visible){let N=M(S,I,T,E);S.onBeforeShadow(i,S,w,v,D,N,null),i.renderBufferDirect(v,null,D,N,S,null),S.onAfterShadow(i,S,w,v,D,N,null)}}let P=S.children;for(let D=0,I=P.length;D<I;D++)_(P[D],w,v,T,E)}function b(S){S.target.removeEventListener("dispose",b);for(let v in c){let T=c[v],E=S.target.uuid;E in T&&(T[E].dispose(),delete T[E])}}}function L3(i,t){function e(){let X=!1,wt=new Ze,ot=null,Tt=new Ze(0,0,0,0);return{setMask:function(Nt){ot!==Nt&&!X&&(i.colorMask(Nt,Nt,Nt,Nt),ot=Nt)},setLocked:function(Nt){X=Nt},setClear:function(Nt,lt,Qt,Yt,qe){qe===!0&&(Nt*=Yt,lt*=Yt,Qt*=Yt),wt.set(Nt,lt,Qt,Yt),Tt.equals(wt)===!1&&(i.clearColor(Nt,lt,Qt,Yt),Tt.copy(wt))},reset:function(){X=!1,ot=null,Tt.set(-1,0,0,0)}}}function n(){let X=!1,wt=!1,ot=null,Tt=null,Nt=null;return{setReversed:function(lt){if(wt!==lt){let Qt=t.get("EXT_clip_control");lt?Qt.clipControlEXT(Qt.LOWER_LEFT_EXT,Qt.ZERO_TO_ONE_EXT):Qt.clipControlEXT(Qt.LOWER_LEFT_EXT,Qt.NEGATIVE_ONE_TO_ONE_EXT),wt=lt;let Yt=Nt;Nt=null,this.setClear(Yt)}},getReversed:function(){return wt},setTest:function(lt){lt?st(i.DEPTH_TEST):xt(i.DEPTH_TEST)},setMask:function(lt){ot!==lt&&!X&&(i.depthMask(lt),ot=lt)},setFunc:function(lt){if(wt&&(lt=C0[lt]),Tt!==lt){switch(lt){case Tc:i.depthFunc(i.NEVER);break;case Eo:i.depthFunc(i.ALWAYS);break;case Ac:i.depthFunc(i.LESS);break;case Co:i.depthFunc(i.LEQUAL);break;case Ec:i.depthFunc(i.EQUAL);break;case Cc:i.depthFunc(i.GEQUAL);break;case Rc:i.depthFunc(i.GREATER);break;case Pc:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Tt=lt}},setLocked:function(lt){X=lt},setClear:function(lt){Nt!==lt&&(Nt=lt,wt&&(lt=1-lt),i.clearDepth(lt))},reset:function(){X=!1,ot=null,Tt=null,Nt=null,wt=!1}}}function s(){let X=!1,wt=null,ot=null,Tt=null,Nt=null,lt=null,Qt=null,Yt=null,qe=null;return{setTest:function(Oe){X||(Oe?st(i.STENCIL_TEST):xt(i.STENCIL_TEST))},setMask:function(Oe){wt!==Oe&&!X&&(i.stencilMask(Oe),wt=Oe)},setFunc:function(Oe,Ii,ts){(ot!==Oe||Tt!==Ii||Nt!==ts)&&(i.stencilFunc(Oe,Ii,ts),ot=Oe,Tt=Ii,Nt=ts)},setOp:function(Oe,Ii,ts){(lt!==Oe||Qt!==Ii||Yt!==ts)&&(i.stencilOp(Oe,Ii,ts),lt=Oe,Qt=Ii,Yt=ts)},setLocked:function(Oe){X=Oe},setClear:function(Oe){qe!==Oe&&(i.clearStencil(Oe),qe=Oe)},reset:function(){X=!1,wt=null,ot=null,Tt=null,Nt=null,lt=null,Qt=null,Yt=null,qe=null}}}let r=new e,o=new n,a=new s,l=new WeakMap,c=new WeakMap,u={},h={},d={},f=new WeakMap,p=[],x=null,g=!1,m=null,y=null,M=null,_=null,b=null,S=null,w=null,v=new pe(0,0,0),T=0,E=!1,C=null,P=null,D=null,I=null,N=null,U=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),B=!1,O=0,z=i.getParameter(i.VERSION);z.indexOf("WebGL")!==-1?(O=parseFloat(/^WebGL (\d)/.exec(z)[1]),B=O>=1):z.indexOf("OpenGL ES")!==-1&&(O=parseFloat(/^OpenGL ES (\d)/.exec(z)[1]),B=O>=2);let Y=null,j={},ct=i.getParameter(i.SCISSOR_BOX),ft=i.getParameter(i.VIEWPORT),Dt=new Ze().fromArray(ct),Gt=new Ze().fromArray(ft);function Bt(X,wt,ot,Tt){let Nt=new Uint8Array(4),lt=i.createTexture();i.bindTexture(X,lt),i.texParameteri(X,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(X,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Qt=0;Qt<ot;Qt++)X===i.TEXTURE_3D||X===i.TEXTURE_2D_ARRAY?i.texImage3D(wt,0,i.RGBA,1,1,Tt,0,i.RGBA,i.UNSIGNED_BYTE,Nt):i.texImage2D(wt+Qt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Nt);return lt}let et={};et[i.TEXTURE_2D]=Bt(i.TEXTURE_2D,i.TEXTURE_2D,1),et[i.TEXTURE_CUBE_MAP]=Bt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),et[i.TEXTURE_2D_ARRAY]=Bt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),et[i.TEXTURE_3D]=Bt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),st(i.DEPTH_TEST),o.setFunc(Co),mt(!1),yt(Cf),st(i.CULL_FACE),ut(fs);function st(X){u[X]!==!0&&(i.enable(X),u[X]=!0)}function xt(X){u[X]!==!1&&(i.disable(X),u[X]=!1)}function Kt(X,wt){return d[X]!==wt?(i.bindFramebuffer(X,wt),d[X]=wt,X===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=wt),X===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=wt),!0):!1}function Lt(X,wt){let ot=p,Tt=!1;if(X){ot=f.get(wt),ot===void 0&&(ot=[],f.set(wt,ot));let Nt=X.textures;if(ot.length!==Nt.length||ot[0]!==i.COLOR_ATTACHMENT0){for(let lt=0,Qt=Nt.length;lt<Qt;lt++)ot[lt]=i.COLOR_ATTACHMENT0+lt;ot.length=Nt.length,Tt=!0}}else ot[0]!==i.BACK&&(ot[0]=i.BACK,Tt=!0);Tt&&i.drawBuffers(ot)}function ie(X){return x!==X?(i.useProgram(X),x=X,!0):!1}let Ne={[kr]:i.FUNC_ADD,[jp]:i.FUNC_SUBTRACT,[Jp]:i.FUNC_REVERSE_SUBTRACT};Ne[$p]=i.MIN,Ne[Kp]=i.MAX;let rt={[Qp]:i.ZERO,[t0]:i.ONE,[e0]:i.SRC_COLOR,[If]:i.SRC_ALPHA,[a0]:i.SRC_ALPHA_SATURATE,[r0]:i.DST_COLOR,[i0]:i.DST_ALPHA,[n0]:i.ONE_MINUS_SRC_COLOR,[Lf]:i.ONE_MINUS_SRC_ALPHA,[o0]:i.ONE_MINUS_DST_COLOR,[s0]:i.ONE_MINUS_DST_ALPHA,[l0]:i.CONSTANT_COLOR,[c0]:i.ONE_MINUS_CONSTANT_COLOR,[h0]:i.CONSTANT_ALPHA,[u0]:i.ONE_MINUS_CONSTANT_ALPHA};function ut(X,wt,ot,Tt,Nt,lt,Qt,Yt,qe,Oe){if(X===fs){g===!0&&(xt(i.BLEND),g=!1);return}if(g===!1&&(st(i.BLEND),g=!0),X!==Zp){if(X!==m||Oe!==E){if((y!==kr||b!==kr)&&(i.blendEquation(i.FUNC_ADD),y=kr,b=kr),Oe)switch(X){case qo:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ds:i.blendFunc(i.ONE,i.ONE);break;case Rf:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Pf:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:oe("WebGLState: Invalid blending: ",X);break}else switch(X){case qo:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ds:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Rf:oe("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Pf:oe("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:oe("WebGLState: Invalid blending: ",X);break}M=null,_=null,S=null,w=null,v.set(0,0,0),T=0,m=X,E=Oe}return}Nt=Nt||wt,lt=lt||ot,Qt=Qt||Tt,(wt!==y||Nt!==b)&&(i.blendEquationSeparate(Ne[wt],Ne[Nt]),y=wt,b=Nt),(ot!==M||Tt!==_||lt!==S||Qt!==w)&&(i.blendFuncSeparate(rt[ot],rt[Tt],rt[lt],rt[Qt]),M=ot,_=Tt,S=lt,w=Qt),(Yt.equals(v)===!1||qe!==T)&&(i.blendColor(Yt.r,Yt.g,Yt.b,qe),v.copy(Yt),T=qe),m=X,E=!1}function pt(X,wt){X.side===fi?xt(i.CULL_FACE):st(i.CULL_FACE);let ot=X.side===Fn;wt&&(ot=!ot),mt(ot),X.blending===qo&&X.transparent===!1?ut(fs):ut(X.blending,X.blendEquation,X.blendSrc,X.blendDst,X.blendEquationAlpha,X.blendSrcAlpha,X.blendDstAlpha,X.blendColor,X.blendAlpha,X.premultipliedAlpha),o.setFunc(X.depthFunc),o.setTest(X.depthTest),o.setMask(X.depthWrite),r.setMask(X.colorWrite);let Tt=X.stencilWrite;a.setTest(Tt),Tt&&(a.setMask(X.stencilWriteMask),a.setFunc(X.stencilFunc,X.stencilRef,X.stencilFuncMask),a.setOp(X.stencilFail,X.stencilZFail,X.stencilZPass)),ee(X.polygonOffset,X.polygonOffsetFactor,X.polygonOffsetUnits),X.alphaToCoverage===!0?st(i.SAMPLE_ALPHA_TO_COVERAGE):xt(i.SAMPLE_ALPHA_TO_COVERAGE)}function mt(X){C!==X&&(X?i.frontFace(i.CW):i.frontFace(i.CCW),C=X)}function yt(X){X!==Xp?(st(i.CULL_FACE),X!==P&&(X===Cf?i.cullFace(i.BACK):X===qp?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):xt(i.CULL_FACE),P=X}function se(X){X!==D&&(B&&i.lineWidth(X),D=X)}function ee(X,wt,ot){X?(st(i.POLYGON_OFFSET_FILL),(I!==wt||N!==ot)&&(I=wt,N=ot,o.getReversed()&&(wt=-wt),i.polygonOffset(wt,ot))):xt(i.POLYGON_OFFSET_FILL)}function ce(X){X?st(i.SCISSOR_TEST):xt(i.SCISSOR_TEST)}function fe(X){X===void 0&&(X=i.TEXTURE0+U-1),Y!==X&&(i.activeTexture(X),Y=X)}function V(X,wt,ot){ot===void 0&&(Y===null?ot=i.TEXTURE0+U-1:ot=Y);let Tt=j[ot];Tt===void 0&&(Tt={type:void 0,texture:void 0},j[ot]=Tt),(Tt.type!==X||Tt.texture!==wt)&&(Y!==ot&&(i.activeTexture(ot),Y=ot),i.bindTexture(X,wt||et[X]),Tt.type=X,Tt.texture=wt)}function Be(){let X=j[Y];X!==void 0&&X.type!==void 0&&(i.bindTexture(X.type,null),X.type=void 0,X.texture=void 0)}function Se(){try{i.compressedTexImage2D(...arguments)}catch(X){oe("WebGLState:",X)}}function L(){try{i.compressedTexImage3D(...arguments)}catch(X){oe("WebGLState:",X)}}function A(){try{i.texSubImage2D(...arguments)}catch(X){oe("WebGLState:",X)}}function Z(){try{i.texSubImage3D(...arguments)}catch(X){oe("WebGLState:",X)}}function K(){try{i.compressedTexSubImage2D(...arguments)}catch(X){oe("WebGLState:",X)}}function nt(){try{i.compressedTexSubImage3D(...arguments)}catch(X){oe("WebGLState:",X)}}function gt(){try{i.texStorage2D(...arguments)}catch(X){oe("WebGLState:",X)}}function _t(){try{i.texStorage3D(...arguments)}catch(X){oe("WebGLState:",X)}}function it(){try{i.texImage2D(...arguments)}catch(X){oe("WebGLState:",X)}}function at(){try{i.texImage3D(...arguments)}catch(X){oe("WebGLState:",X)}}function bt(X){return h[X]!==void 0?h[X]:i.getParameter(X)}function Jt(X,wt){h[X]!==wt&&(i.pixelStorei(X,wt),h[X]=wt)}function At(X){Dt.equals(X)===!1&&(i.scissor(X.x,X.y,X.z,X.w),Dt.copy(X))}function St(X){Gt.equals(X)===!1&&(i.viewport(X.x,X.y,X.z,X.w),Gt.copy(X))}function $t(X,wt){let ot=c.get(wt);ot===void 0&&(ot=new WeakMap,c.set(wt,ot));let Tt=ot.get(X);Tt===void 0&&(Tt=i.getUniformBlockIndex(wt,X.name),ot.set(X,Tt))}function re(X,wt){let Tt=c.get(wt).get(X);l.get(wt)!==Tt&&(i.uniformBlockBinding(wt,Tt,X.__bindingPointIndex),l.set(wt,Tt))}function de(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),u={},h={},Y=null,j={},d={},f=new WeakMap,p=[],x=null,g=!1,m=null,y=null,M=null,_=null,b=null,S=null,w=null,v=new pe(0,0,0),T=0,E=!1,C=null,P=null,D=null,I=null,N=null,Dt.set(0,0,i.canvas.width,i.canvas.height),Gt.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:st,disable:xt,bindFramebuffer:Kt,drawBuffers:Lt,useProgram:ie,setBlending:ut,setMaterial:pt,setFlipSided:mt,setCullFace:yt,setLineWidth:se,setPolygonOffset:ee,setScissorTest:ce,activeTexture:fe,bindTexture:V,unbindTexture:Be,compressedTexImage2D:Se,compressedTexImage3D:L,texImage2D:it,texImage3D:at,pixelStorei:Jt,getParameter:bt,updateUBOMapping:$t,uniformBlockBinding:re,texStorage2D:gt,texStorage3D:_t,texSubImage2D:A,texSubImage3D:Z,compressedTexSubImage2D:K,compressedTexSubImage3D:nt,scissor:At,viewport:St,reset:de}}function D3(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ht,u=new WeakMap,h=new Set,d,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function x(L,A){return p?new OffscreenCanvas(L,A):Po("canvas")}function g(L,A,Z){let K=1,nt=Se(L);if((nt.width>Z||nt.height>Z)&&(K=Z/Math.max(nt.width,nt.height)),K<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){let gt=Math.floor(K*nt.width),_t=Math.floor(K*nt.height);d===void 0&&(d=x(gt,_t));let it=A?x(gt,_t):d;return it.width=gt,it.height=_t,it.getContext("2d").drawImage(L,0,0,gt,_t),ae("WebGLRenderer: Texture has been resized from ("+nt.width+"x"+nt.height+") to ("+gt+"x"+_t+")."),it}else return"data"in L&&ae("WebGLRenderer: Image in DataTexture is too big ("+nt.width+"x"+nt.height+")."),L;return L}function m(L){return L.generateMipmaps}function y(L){i.generateMipmap(L)}function M(L){return L.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?i.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function _(L,A,Z,K,nt,gt=!1){if(L!==null){if(i[L]!==void 0)return i[L];ae("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let _t;K&&(_t=t.get("EXT_texture_norm16"),_t||ae("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let it=A;if(A===i.RED&&(Z===i.FLOAT&&(it=i.R32F),Z===i.HALF_FLOAT&&(it=i.R16F),Z===i.UNSIGNED_BYTE&&(it=i.R8),Z===i.UNSIGNED_SHORT&&_t&&(it=_t.R16_EXT),Z===i.SHORT&&_t&&(it=_t.R16_SNORM_EXT)),A===i.RED_INTEGER&&(Z===i.UNSIGNED_BYTE&&(it=i.R8UI),Z===i.UNSIGNED_SHORT&&(it=i.R16UI),Z===i.UNSIGNED_INT&&(it=i.R32UI),Z===i.BYTE&&(it=i.R8I),Z===i.SHORT&&(it=i.R16I),Z===i.INT&&(it=i.R32I)),A===i.RG&&(Z===i.FLOAT&&(it=i.RG32F),Z===i.HALF_FLOAT&&(it=i.RG16F),Z===i.UNSIGNED_BYTE&&(it=i.RG8),Z===i.UNSIGNED_SHORT&&_t&&(it=_t.RG16_EXT),Z===i.SHORT&&_t&&(it=_t.RG16_SNORM_EXT)),A===i.RG_INTEGER&&(Z===i.UNSIGNED_BYTE&&(it=i.RG8UI),Z===i.UNSIGNED_SHORT&&(it=i.RG16UI),Z===i.UNSIGNED_INT&&(it=i.RG32UI),Z===i.BYTE&&(it=i.RG8I),Z===i.SHORT&&(it=i.RG16I),Z===i.INT&&(it=i.RG32I)),A===i.RGB_INTEGER&&(Z===i.UNSIGNED_BYTE&&(it=i.RGB8UI),Z===i.UNSIGNED_SHORT&&(it=i.RGB16UI),Z===i.UNSIGNED_INT&&(it=i.RGB32UI),Z===i.BYTE&&(it=i.RGB8I),Z===i.SHORT&&(it=i.RGB16I),Z===i.INT&&(it=i.RGB32I)),A===i.RGBA_INTEGER&&(Z===i.UNSIGNED_BYTE&&(it=i.RGBA8UI),Z===i.UNSIGNED_SHORT&&(it=i.RGBA16UI),Z===i.UNSIGNED_INT&&(it=i.RGBA32UI),Z===i.BYTE&&(it=i.RGBA8I),Z===i.SHORT&&(it=i.RGBA16I),Z===i.INT&&(it=i.RGBA32I)),A===i.RGB&&(Z===i.UNSIGNED_SHORT&&_t&&(it=_t.RGB16_EXT),Z===i.SHORT&&_t&&(it=_t.RGB16_SNORM_EXT),Z===i.UNSIGNED_INT_5_9_9_9_REV&&(it=i.RGB9_E5),Z===i.UNSIGNED_INT_10F_11F_11F_REV&&(it=i.R11F_G11F_B10F)),A===i.RGBA){let at=gt?Ca:Ee.getTransfer(nt);Z===i.FLOAT&&(it=i.RGBA32F),Z===i.HALF_FLOAT&&(it=i.RGBA16F),Z===i.UNSIGNED_BYTE&&(it=at===ke?i.SRGB8_ALPHA8:i.RGBA8),Z===i.UNSIGNED_SHORT&&_t&&(it=_t.RGBA16_EXT),Z===i.SHORT&&_t&&(it=_t.RGBA16_SNORM_EXT),Z===i.UNSIGNED_SHORT_4_4_4_4&&(it=i.RGBA4),Z===i.UNSIGNED_SHORT_5_5_5_1&&(it=i.RGB5_A1)}return(it===i.R16F||it===i.R32F||it===i.RG16F||it===i.RG32F||it===i.RGBA16F||it===i.RGBA32F)&&t.get("EXT_color_buffer_float"),it}function b(L,A){let Z;return L?A===null||A===ni||A===Zo?Z=i.DEPTH24_STENCIL8:A===Si?Z=i.DEPTH32F_STENCIL8:A===Yo&&(Z=i.DEPTH24_STENCIL8,ae("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===ni||A===Zo?Z=i.DEPTH_COMPONENT24:A===Si?Z=i.DEPTH_COMPONENT32F:A===Yo&&(Z=i.DEPTH_COMPONENT16),Z}function S(L,A){return m(L)===!0||L.isFramebufferTexture&&L.minFilter!==vn&&L.minFilter!==_n?Math.log2(Math.max(A.width,A.height))+1:L.mipmaps!==void 0&&L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?A.mipmaps.length:1}function w(L){let A=L.target;A.removeEventListener("dispose",w),T(A),A.isVideoTexture&&u.delete(A),A.isHTMLTexture&&h.delete(A)}function v(L){let A=L.target;A.removeEventListener("dispose",v),C(A)}function T(L){let A=n.get(L);if(A.__webglInit===void 0)return;let Z=L.source,K=f.get(Z);if(K){let nt=K[A.__cacheKey];nt.usedTimes--,nt.usedTimes===0&&E(L),Object.keys(K).length===0&&f.delete(Z)}n.remove(L)}function E(L){let A=n.get(L);i.deleteTexture(A.__webglTexture);let Z=L.source,K=f.get(Z);delete K[A.__cacheKey],o.memory.textures--}function C(L){let A=n.get(L);if(L.depthTexture&&(L.depthTexture.dispose(),n.remove(L.depthTexture)),L.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(A.__webglFramebuffer[K]))for(let nt=0;nt<A.__webglFramebuffer[K].length;nt++)i.deleteFramebuffer(A.__webglFramebuffer[K][nt]);else i.deleteFramebuffer(A.__webglFramebuffer[K]);A.__webglDepthbuffer&&i.deleteRenderbuffer(A.__webglDepthbuffer[K])}else{if(Array.isArray(A.__webglFramebuffer))for(let K=0;K<A.__webglFramebuffer.length;K++)i.deleteFramebuffer(A.__webglFramebuffer[K]);else i.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&i.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&i.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let K=0;K<A.__webglColorRenderbuffer.length;K++)A.__webglColorRenderbuffer[K]&&i.deleteRenderbuffer(A.__webglColorRenderbuffer[K]);A.__webglDepthRenderbuffer&&i.deleteRenderbuffer(A.__webglDepthRenderbuffer)}let Z=L.textures;for(let K=0,nt=Z.length;K<nt;K++){let gt=n.get(Z[K]);gt.__webglTexture&&(i.deleteTexture(gt.__webglTexture),o.memory.textures--),n.remove(Z[K])}n.remove(L)}let P=0;function D(){P=0}function I(){return P}function N(L){P=L}function U(){let L=P;return L>=s.maxTextures&&ae("WebGLTextures: Trying to use "+(L+1)+" texture units while this GPU supports only "+s.maxTextures),P+=1,L}function B(L){let A=[];return A.push(L.wrapS),A.push(L.wrapT),A.push(L.wrapR||0),A.push(L.magFilter),A.push(L.minFilter),A.push(L.anisotropy),A.push(L.internalFormat),A.push(L.format),A.push(L.type),A.push(L.generateMipmaps),A.push(L.premultiplyAlpha),A.push(L.flipY),A.push(L.unpackAlignment),A.push(L.colorSpace),A.join()}function O(L,A){let Z=n.get(L);if(L.isVideoTexture&&V(L),L.isRenderTargetTexture===!1&&L.isExternalTexture!==!0&&L.version>0&&Z.__version!==L.version){let K=L.image;if(K===null)ae("WebGLRenderer: Texture marked for update but no image data found.");else if(K.complete===!1)ae("WebGLRenderer: Texture marked for update but image is incomplete");else{xt(Z,L,A);return}}else L.isExternalTexture&&(Z.__webglTexture=L.sourceTexture?L.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,Z.__webglTexture,i.TEXTURE0+A)}function z(L,A){let Z=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&Z.__version!==L.version){xt(Z,L,A);return}else L.isExternalTexture&&(Z.__webglTexture=L.sourceTexture?L.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,Z.__webglTexture,i.TEXTURE0+A)}function Y(L,A){let Z=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&Z.__version!==L.version){xt(Z,L,A);return}e.bindTexture(i.TEXTURE_3D,Z.__webglTexture,i.TEXTURE0+A)}function j(L,A){let Z=n.get(L);if(L.isCubeDepthTexture!==!0&&L.version>0&&Z.__version!==L.version){Kt(Z,L,A);return}e.bindTexture(i.TEXTURE_CUBE_MAP,Z.__webglTexture,i.TEXTURE0+A)}let ct={[Ic]:i.REPEAT,[is]:i.CLAMP_TO_EDGE,[Lc]:i.MIRRORED_REPEAT},ft={[vn]:i.NEAREST,[p0]:i.NEAREST_MIPMAP_NEAREST,[sl]:i.NEAREST_MIPMAP_LINEAR,[_n]:i.LINEAR,[rh]:i.LINEAR_MIPMAP_NEAREST,[hr]:i.LINEAR_MIPMAP_LINEAR},Dt={[v0]:i.NEVER,[S0]:i.ALWAYS,[_0]:i.LESS,[Wh]:i.LEQUAL,[y0]:i.EQUAL,[Xh]:i.GEQUAL,[M0]:i.GREATER,[b0]:i.NOTEQUAL};function Gt(L,A){if(A.type===Si&&t.has("OES_texture_float_linear")===!1&&(A.magFilter===_n||A.magFilter===rh||A.magFilter===sl||A.magFilter===hr||A.minFilter===_n||A.minFilter===rh||A.minFilter===sl||A.minFilter===hr)&&ae("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(L,i.TEXTURE_WRAP_S,ct[A.wrapS]),i.texParameteri(L,i.TEXTURE_WRAP_T,ct[A.wrapT]),(L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY)&&i.texParameteri(L,i.TEXTURE_WRAP_R,ct[A.wrapR]),i.texParameteri(L,i.TEXTURE_MAG_FILTER,ft[A.magFilter]),i.texParameteri(L,i.TEXTURE_MIN_FILTER,ft[A.minFilter]),A.compareFunction&&(i.texParameteri(L,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(L,i.TEXTURE_COMPARE_FUNC,Dt[A.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===vn||A.minFilter!==sl&&A.minFilter!==hr||A.type===Si&&t.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||n.get(A).__currentAnisotropy){let Z=t.get("EXT_texture_filter_anisotropic");i.texParameterf(L,Z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,s.getMaxAnisotropy())),n.get(A).__currentAnisotropy=A.anisotropy}}}function Bt(L,A){let Z=!1;L.__webglInit===void 0&&(L.__webglInit=!0,A.addEventListener("dispose",w));let K=A.source,nt=f.get(K);nt===void 0&&(nt={},f.set(K,nt));let gt=B(A);if(gt!==L.__cacheKey){nt[gt]===void 0&&(nt[gt]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,Z=!0),nt[gt].usedTimes++;let _t=nt[L.__cacheKey];_t!==void 0&&(nt[L.__cacheKey].usedTimes--,_t.usedTimes===0&&E(A)),L.__cacheKey=gt,L.__webglTexture=nt[gt].texture}return Z}function et(L,A,Z){return Math.floor(Math.floor(L/Z)/A)}function st(L,A,Z,K){let gt=L.updateRanges;if(gt.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,A.width,A.height,Z,K,A.data);else{gt.sort((Jt,At)=>Jt.start-At.start);let _t=0;for(let Jt=1;Jt<gt.length;Jt++){let At=gt[_t],St=gt[Jt],$t=At.start+At.count,re=et(St.start,A.width,4),de=et(At.start,A.width,4);St.start<=$t+1&&re===de&&et(St.start+St.count-1,A.width,4)===re?At.count=Math.max(At.count,St.start+St.count-At.start):(++_t,gt[_t]=St)}gt.length=_t+1;let it=e.getParameter(i.UNPACK_ROW_LENGTH),at=e.getParameter(i.UNPACK_SKIP_PIXELS),bt=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,A.width);for(let Jt=0,At=gt.length;Jt<At;Jt++){let St=gt[Jt],$t=Math.floor(St.start/4),re=Math.ceil(St.count/4),de=$t%A.width,X=Math.floor($t/A.width),wt=re,ot=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,de),e.pixelStorei(i.UNPACK_SKIP_ROWS,X),e.texSubImage2D(i.TEXTURE_2D,0,de,X,wt,ot,Z,K,A.data)}L.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,it),e.pixelStorei(i.UNPACK_SKIP_PIXELS,at),e.pixelStorei(i.UNPACK_SKIP_ROWS,bt)}}function xt(L,A,Z){let K=i.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(K=i.TEXTURE_2D_ARRAY),A.isData3DTexture&&(K=i.TEXTURE_3D);let nt=Bt(L,A),gt=A.source;e.bindTexture(K,L.__webglTexture,i.TEXTURE0+Z);let _t=n.get(gt);if(gt.version!==_t.__version||nt===!0){if(e.activeTexture(i.TEXTURE0+Z),(typeof ImageBitmap<"u"&&A.image instanceof ImageBitmap)===!1){let ot=Ee.getPrimaries(Ee.workingColorSpace),Tt=A.colorSpace===Fs?null:Ee.getPrimaries(A.colorSpace),Nt=A.colorSpace===Fs||ot===Tt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,A.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Nt)}e.pixelStorei(i.UNPACK_ALIGNMENT,A.unpackAlignment);let at=g(A.image,!1,s.maxTextureSize);at=Be(A,at);let bt=r.convert(A.format,A.colorSpace),Jt=r.convert(A.type),At=_(A.internalFormat,bt,Jt,A.normalized,A.colorSpace,A.isVideoTexture);Gt(K,A);let St,$t=A.mipmaps,re=A.isVideoTexture!==!0,de=_t.__version===void 0||nt===!0,X=gt.dataReady,wt=S(A,at);if(A.isDepthTexture)At=b(A.format===ur,A.type),de&&(re?e.texStorage2D(i.TEXTURE_2D,1,At,at.width,at.height):e.texImage2D(i.TEXTURE_2D,0,At,at.width,at.height,0,bt,Jt,null));else if(A.isDataTexture)if($t.length>0){re&&de&&e.texStorage2D(i.TEXTURE_2D,wt,At,$t[0].width,$t[0].height);for(let ot=0,Tt=$t.length;ot<Tt;ot++)St=$t[ot],re?X&&e.texSubImage2D(i.TEXTURE_2D,ot,0,0,St.width,St.height,bt,Jt,St.data):e.texImage2D(i.TEXTURE_2D,ot,At,St.width,St.height,0,bt,Jt,St.data);A.generateMipmaps=!1}else re?(de&&e.texStorage2D(i.TEXTURE_2D,wt,At,at.width,at.height),X&&st(A,at,bt,Jt)):e.texImage2D(i.TEXTURE_2D,0,At,at.width,at.height,0,bt,Jt,at.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){re&&de&&e.texStorage3D(i.TEXTURE_2D_ARRAY,wt,At,$t[0].width,$t[0].height,at.depth);for(let ot=0,Tt=$t.length;ot<Tt;ot++)if(St=$t[ot],A.format!==wi)if(bt!==null)if(re){if(X)if(A.layerUpdates.size>0){let Nt=td(St.width,St.height,A.format,A.type);for(let lt of A.layerUpdates){let Qt=St.data.subarray(lt*Nt/St.data.BYTES_PER_ELEMENT,(lt+1)*Nt/St.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ot,0,0,lt,St.width,St.height,1,bt,Qt)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ot,0,0,0,St.width,St.height,at.depth,bt,St.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ot,At,St.width,St.height,at.depth,0,St.data,0,0);else ae("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else re?X&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,ot,0,0,0,St.width,St.height,at.depth,bt,Jt,St.data):e.texImage3D(i.TEXTURE_2D_ARRAY,ot,At,St.width,St.height,at.depth,0,bt,Jt,St.data);A.layerUpdates.size>0&&A.clearLayerUpdates()}else{re&&de&&e.texStorage2D(i.TEXTURE_2D,wt,At,$t[0].width,$t[0].height);for(let ot=0,Tt=$t.length;ot<Tt;ot++)St=$t[ot],A.format!==wi?bt!==null?re?X&&e.compressedTexSubImage2D(i.TEXTURE_2D,ot,0,0,St.width,St.height,bt,St.data):e.compressedTexImage2D(i.TEXTURE_2D,ot,At,St.width,St.height,0,St.data):ae("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):re?X&&e.texSubImage2D(i.TEXTURE_2D,ot,0,0,St.width,St.height,bt,Jt,St.data):e.texImage2D(i.TEXTURE_2D,ot,At,St.width,St.height,0,bt,Jt,St.data)}else if(A.isDataArrayTexture)if(re){if(de&&e.texStorage3D(i.TEXTURE_2D_ARRAY,wt,At,at.width,at.height,at.depth),X)if(A.layerUpdates.size>0){let ot=td(at.width,at.height,A.format,A.type);for(let Tt of A.layerUpdates){let Nt=at.data.subarray(Tt*ot/at.data.BYTES_PER_ELEMENT,(Tt+1)*ot/at.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Tt,at.width,at.height,1,bt,Jt,Nt)}A.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,at.width,at.height,at.depth,bt,Jt,at.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,At,at.width,at.height,at.depth,0,bt,Jt,at.data);else if(A.isData3DTexture)re?(de&&e.texStorage3D(i.TEXTURE_3D,wt,At,at.width,at.height,at.depth),X&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,at.width,at.height,at.depth,bt,Jt,at.data)):e.texImage3D(i.TEXTURE_3D,0,At,at.width,at.height,at.depth,0,bt,Jt,at.data);else if(A.isFramebufferTexture){if(de)if(re)e.texStorage2D(i.TEXTURE_2D,wt,At,at.width,at.height);else{let ot=at.width,Tt=at.height;for(let Nt=0;Nt<wt;Nt++)e.texImage2D(i.TEXTURE_2D,Nt,At,ot,Tt,0,bt,Jt,null),ot>>=1,Tt>>=1}}else if(A.isHTMLTexture){if("texElementImage2D"in i){let ot=i.canvas;if(ot.hasAttribute("layoutsubtree")||ot.setAttribute("layoutsubtree","true"),at.parentNode!==ot){ot.appendChild(at),h.add(A),ot.onpaint=Tt=>{let Nt=Tt.changedElements;for(let lt of h)Nt.includes(lt.image)&&(lt.needsUpdate=!0)},ot.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,at);else{let Nt=i.RGBA,lt=i.RGBA,Qt=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,Nt,lt,Qt,at)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if($t.length>0){if(re&&de){let ot=Se($t[0]);e.texStorage2D(i.TEXTURE_2D,wt,At,ot.width,ot.height)}for(let ot=0,Tt=$t.length;ot<Tt;ot++)St=$t[ot],re?X&&e.texSubImage2D(i.TEXTURE_2D,ot,0,0,bt,Jt,St):e.texImage2D(i.TEXTURE_2D,ot,At,bt,Jt,St);A.generateMipmaps=!1}else if(re){if(de){let ot=Se(at);e.texStorage2D(i.TEXTURE_2D,wt,At,ot.width,ot.height)}X&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,bt,Jt,at)}else e.texImage2D(i.TEXTURE_2D,0,At,bt,Jt,at);m(A)&&y(K),_t.__version=gt.version,A.onUpdate&&A.onUpdate(A)}L.__version=A.version}function Kt(L,A,Z){if(A.image.length!==6)return;let K=Bt(L,A),nt=A.source;e.bindTexture(i.TEXTURE_CUBE_MAP,L.__webglTexture,i.TEXTURE0+Z);let gt=n.get(nt);if(nt.version!==gt.__version||K===!0){e.activeTexture(i.TEXTURE0+Z);let _t=Ee.getPrimaries(Ee.workingColorSpace),it=A.colorSpace===Fs?null:Ee.getPrimaries(A.colorSpace),at=A.colorSpace===Fs||_t===it?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,A.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,A.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,at);let bt=A.isCompressedTexture||A.image[0].isCompressedTexture,Jt=A.image[0]&&A.image[0].isDataTexture,At=[];for(let lt=0;lt<6;lt++)!bt&&!Jt?At[lt]=g(A.image[lt],!0,s.maxCubemapSize):At[lt]=Jt?A.image[lt].image:A.image[lt],At[lt]=Be(A,At[lt]);let St=At[0],$t=r.convert(A.format,A.colorSpace),re=r.convert(A.type),de=_(A.internalFormat,$t,re,A.normalized,A.colorSpace),X=A.isVideoTexture!==!0,wt=gt.__version===void 0||K===!0,ot=nt.dataReady,Tt=S(A,St);Gt(i.TEXTURE_CUBE_MAP,A);let Nt;if(bt){X&&wt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Tt,de,St.width,St.height);for(let lt=0;lt<6;lt++){Nt=At[lt].mipmaps;for(let Qt=0;Qt<Nt.length;Qt++){let Yt=Nt[Qt];A.format!==wi?$t!==null?X?ot&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,Qt,0,0,Yt.width,Yt.height,$t,Yt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,Qt,de,Yt.width,Yt.height,0,Yt.data):ae("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):X?ot&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,Qt,0,0,Yt.width,Yt.height,$t,re,Yt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,Qt,de,Yt.width,Yt.height,0,$t,re,Yt.data)}}}else{if(Nt=A.mipmaps,X&&wt){Nt.length>0&&Tt++;let lt=Se(At[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,Tt,de,lt.width,lt.height)}for(let lt=0;lt<6;lt++)if(Jt){X?ot&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0,0,0,At[lt].width,At[lt].height,$t,re,At[lt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0,de,At[lt].width,At[lt].height,0,$t,re,At[lt].data);for(let Qt=0;Qt<Nt.length;Qt++){let qe=Nt[Qt].image[lt].image;X?ot&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,Qt+1,0,0,qe.width,qe.height,$t,re,qe.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,Qt+1,de,qe.width,qe.height,0,$t,re,qe.data)}}else{X?ot&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0,0,0,$t,re,At[lt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0,de,$t,re,At[lt]);for(let Qt=0;Qt<Nt.length;Qt++){let Yt=Nt[Qt];X?ot&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,Qt+1,0,0,$t,re,Yt.image[lt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,Qt+1,de,$t,re,Yt.image[lt])}}}m(A)&&y(i.TEXTURE_CUBE_MAP),gt.__version=nt.version,A.onUpdate&&A.onUpdate(A)}L.__version=A.version}function Lt(L,A,Z,K,nt,gt){let _t=r.convert(Z.format,Z.colorSpace),it=r.convert(Z.type),at=_(Z.internalFormat,_t,it,Z.normalized,Z.colorSpace),bt=n.get(A),Jt=n.get(Z);if(Jt.__renderTarget=A,!bt.__hasExternalTextures){let At=Math.max(1,A.width>>gt),St=Math.max(1,A.height>>gt);nt===i.TEXTURE_3D||nt===i.TEXTURE_2D_ARRAY?e.texImage3D(nt,gt,at,At,St,A.depth,0,_t,it,null):e.texImage2D(nt,gt,at,At,St,0,_t,it,null)}e.bindFramebuffer(i.FRAMEBUFFER,L),fe(A)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,K,nt,Jt.__webglTexture,0,ce(A)):(nt===i.TEXTURE_2D||nt>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&nt<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,K,nt,Jt.__webglTexture,gt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function ie(L,A,Z){if(i.bindRenderbuffer(i.RENDERBUFFER,L),A.depthBuffer){let K=A.depthTexture,nt=K&&K.isDepthTexture?K.type:null,gt=b(A.stencilBuffer,nt),_t=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;fe(A)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ce(A),gt,A.width,A.height):Z?i.renderbufferStorageMultisample(i.RENDERBUFFER,ce(A),gt,A.width,A.height):i.renderbufferStorage(i.RENDERBUFFER,gt,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,_t,i.RENDERBUFFER,L)}else{let K=A.textures;for(let nt=0;nt<K.length;nt++){let gt=K[nt],_t=r.convert(gt.format,gt.colorSpace),it=r.convert(gt.type),at=_(gt.internalFormat,_t,it,gt.normalized,gt.colorSpace);fe(A)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ce(A),at,A.width,A.height):Z?i.renderbufferStorageMultisample(i.RENDERBUFFER,ce(A),at,A.width,A.height):i.renderbufferStorage(i.RENDERBUFFER,at,A.width,A.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Ne(L,A,Z){let K=A.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,L),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let nt=n.get(A.depthTexture);if(nt.__renderTarget=A,(!nt.__webglTexture||A.depthTexture.image.width!==A.width||A.depthTexture.image.height!==A.height)&&(A.depthTexture.image.width=A.width,A.depthTexture.image.height=A.height,A.depthTexture.needsUpdate=!0),K){if(nt.__webglInit===void 0&&(nt.__webglInit=!0,A.depthTexture.addEventListener("dispose",w)),nt.__webglTexture===void 0){nt.__webglTexture=i.createTexture(),e.bindTexture(i.TEXTURE_CUBE_MAP,nt.__webglTexture),Gt(i.TEXTURE_CUBE_MAP,A.depthTexture);let bt=r.convert(A.depthTexture.format),Jt=r.convert(A.depthTexture.type),At;A.depthTexture.format===rs?At=i.DEPTH_COMPONENT24:A.depthTexture.format===ur&&(At=i.DEPTH24_STENCIL8);for(let St=0;St<6;St++)i.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,0,At,A.width,A.height,0,bt,Jt,null)}}else O(A.depthTexture,0);let gt=nt.__webglTexture,_t=ce(A),it=K?i.TEXTURE_CUBE_MAP_POSITIVE_X+Z:i.TEXTURE_2D,at=A.depthTexture.format===ur?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(A.depthTexture.format===rs)fe(A)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,at,it,gt,0,_t):i.framebufferTexture2D(i.FRAMEBUFFER,at,it,gt,0);else if(A.depthTexture.format===ur)fe(A)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,at,it,gt,0,_t):i.framebufferTexture2D(i.FRAMEBUFFER,at,it,gt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function rt(L){let A=n.get(L),Z=L.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==L.depthTexture){let K=L.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),K){let nt=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,K.removeEventListener("dispose",nt)};K.addEventListener("dispose",nt),A.__depthDisposeCallback=nt}A.__boundDepthTexture=K}if(L.depthTexture&&!A.__autoAllocateDepthBuffer)if(Z)for(let K=0;K<6;K++)Ne(A.__webglFramebuffer[K],L,K);else{let K=L.texture.mipmaps;K&&K.length>0?Ne(A.__webglFramebuffer[0],L,0):Ne(A.__webglFramebuffer,L,0)}else if(Z){A.__webglDepthbuffer=[];for(let K=0;K<6;K++)if(e.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer[K]),A.__webglDepthbuffer[K]===void 0)A.__webglDepthbuffer[K]=i.createRenderbuffer(),ie(A.__webglDepthbuffer[K],L,!1);else{let nt=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,gt=A.__webglDepthbuffer[K];i.bindRenderbuffer(i.RENDERBUFFER,gt),i.framebufferRenderbuffer(i.FRAMEBUFFER,nt,i.RENDERBUFFER,gt)}}else{let K=L.texture.mipmaps;if(K&&K.length>0?e.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=i.createRenderbuffer(),ie(A.__webglDepthbuffer,L,!1);else{let nt=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,gt=A.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,gt),i.framebufferRenderbuffer(i.FRAMEBUFFER,nt,i.RENDERBUFFER,gt)}}e.bindFramebuffer(i.FRAMEBUFFER,null)}function ut(L,A,Z){let K=n.get(L);A!==void 0&&Lt(K.__webglFramebuffer,L,L.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),Z!==void 0&&rt(L)}function pt(L){let A=L.texture,Z=n.get(L),K=n.get(A);L.addEventListener("dispose",v);let nt=L.textures,gt=L.isWebGLCubeRenderTarget===!0,_t=nt.length>1;if(_t||(K.__webglTexture===void 0&&(K.__webglTexture=i.createTexture()),K.__version=A.version,o.memory.textures++),gt){Z.__webglFramebuffer=[];for(let it=0;it<6;it++)if(A.mipmaps&&A.mipmaps.length>0){Z.__webglFramebuffer[it]=[];for(let at=0;at<A.mipmaps.length;at++)Z.__webglFramebuffer[it][at]=i.createFramebuffer()}else Z.__webglFramebuffer[it]=i.createFramebuffer()}else{if(A.mipmaps&&A.mipmaps.length>0){Z.__webglFramebuffer=[];for(let it=0;it<A.mipmaps.length;it++)Z.__webglFramebuffer[it]=i.createFramebuffer()}else Z.__webglFramebuffer=i.createFramebuffer();if(_t)for(let it=0,at=nt.length;it<at;it++){let bt=n.get(nt[it]);bt.__webglTexture===void 0&&(bt.__webglTexture=i.createTexture(),o.memory.textures++)}if(L.samples>0&&fe(L)===!1){Z.__webglMultisampledFramebuffer=i.createFramebuffer(),Z.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,Z.__webglMultisampledFramebuffer);for(let it=0;it<nt.length;it++){let at=nt[it];Z.__webglColorRenderbuffer[it]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,Z.__webglColorRenderbuffer[it]);let bt=r.convert(at.format,at.colorSpace),Jt=r.convert(at.type),At=_(at.internalFormat,bt,Jt,at.normalized,at.colorSpace,L.isXRRenderTarget===!0),St=ce(L);i.renderbufferStorageMultisample(i.RENDERBUFFER,St,At,L.width,L.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+it,i.RENDERBUFFER,Z.__webglColorRenderbuffer[it])}i.bindRenderbuffer(i.RENDERBUFFER,null),L.depthBuffer&&(Z.__webglDepthRenderbuffer=i.createRenderbuffer(),ie(Z.__webglDepthRenderbuffer,L,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(gt){e.bindTexture(i.TEXTURE_CUBE_MAP,K.__webglTexture),Gt(i.TEXTURE_CUBE_MAP,A);for(let it=0;it<6;it++)if(A.mipmaps&&A.mipmaps.length>0)for(let at=0;at<A.mipmaps.length;at++)Lt(Z.__webglFramebuffer[it][at],L,A,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+it,at);else Lt(Z.__webglFramebuffer[it],L,A,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+it,0);m(A)&&y(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(_t){for(let it=0,at=nt.length;it<at;it++){let bt=nt[it],Jt=n.get(bt),At=i.TEXTURE_2D;(L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(At=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(At,Jt.__webglTexture),Gt(At,bt),Lt(Z.__webglFramebuffer,L,bt,i.COLOR_ATTACHMENT0+it,At,0),m(bt)&&y(At)}e.unbindTexture()}else{let it=i.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(it=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(it,K.__webglTexture),Gt(it,A),A.mipmaps&&A.mipmaps.length>0)for(let at=0;at<A.mipmaps.length;at++)Lt(Z.__webglFramebuffer[at],L,A,i.COLOR_ATTACHMENT0,it,at);else Lt(Z.__webglFramebuffer,L,A,i.COLOR_ATTACHMENT0,it,0);m(A)&&y(it),e.unbindTexture()}L.depthBuffer&&rt(L)}function mt(L){let A=L.textures;for(let Z=0,K=A.length;Z<K;Z++){let nt=A[Z];if(m(nt)){let gt=M(L),_t=n.get(nt).__webglTexture;e.bindTexture(gt,_t),y(gt),e.unbindTexture()}}}let yt=[],se=[];function ee(L){if(L.samples>0){if(fe(L)===!1){let A=L.textures,Z=L.width,K=L.height,nt=i.COLOR_BUFFER_BIT,gt=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,_t=n.get(L),it=A.length>1;if(it)for(let bt=0;bt<A.length;bt++)e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,_t.__webglMultisampledFramebuffer);let at=L.texture.mipmaps;at&&at.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglFramebuffer);for(let bt=0;bt<A.length;bt++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(nt|=i.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(nt|=i.STENCIL_BUFFER_BIT)),it){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,_t.__webglColorRenderbuffer[bt]);let Jt=n.get(A[bt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Jt,0)}i.blitFramebuffer(0,0,Z,K,0,0,Z,K,nt,i.NEAREST),l===!0&&(yt.length=0,se.length=0,yt.push(i.COLOR_ATTACHMENT0+bt),L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&(yt.push(gt),se.push(gt),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,se)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,yt))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),it)for(let bt=0;bt<A.length;bt++){e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.RENDERBUFFER,_t.__webglColorRenderbuffer[bt]);let Jt=n.get(A[bt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.TEXTURE_2D,Jt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&l){let A=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[A])}}}function ce(L){return Math.min(s.maxSamples,L.samples)}function fe(L){let A=n.get(L);return L.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function V(L){let A=o.render.frame;u.get(L)!==A&&(u.set(L,A),L.update())}function Be(L,A){let Z=L.colorSpace,K=L.format,nt=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||Z!==Ea&&Z!==Fs&&(Ee.getTransfer(Z)===ke?(K!==wi||nt!==ei)&&ae("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):oe("WebGLTextures: Unsupported texture color space:",Z)),A}function Se(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(c.width=L.naturalWidth||L.width,c.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(c.width=L.displayWidth,c.height=L.displayHeight):(c.width=L.width,c.height=L.height),c}this.allocateTextureUnit=U,this.resetTextureUnits=D,this.getTextureUnits=I,this.setTextureUnits=N,this.setTexture2D=O,this.setTexture2DArray=z,this.setTexture3D=Y,this.setTextureCube=j,this.rebindTextures=ut,this.setupRenderTarget=pt,this.updateRenderTargetMipmap=mt,this.updateMultisampleRenderTarget=ee,this.setupDepthRenderbuffer=rt,this.setupFrameBufferTexture=Lt,this.useMultisampledRTT=fe,this.isReversedDepthBuffer=function(){return e.buffers.depth.getReversed()}}function N3(i,t){function e(n,s=Fs){let r,o=Ee.getTransfer(s);if(n===ei)return i.UNSIGNED_BYTE;if(n===ah)return i.UNSIGNED_SHORT_4_4_4_4;if(n===lh)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Hf)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Wf)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Vf)return i.BYTE;if(n===Gf)return i.SHORT;if(n===Yo)return i.UNSIGNED_SHORT;if(n===oh)return i.INT;if(n===ni)return i.UNSIGNED_INT;if(n===Si)return i.FLOAT;if(n===Gi)return i.HALF_FLOAT;if(n===Xf)return i.ALPHA;if(n===qf)return i.RGB;if(n===wi)return i.RGBA;if(n===rs)return i.DEPTH_COMPONENT;if(n===ur)return i.DEPTH_STENCIL;if(n===ch)return i.RED;if(n===hh)return i.RED_INTEGER;if(n===fr)return i.RG;if(n===uh)return i.RG_INTEGER;if(n===fh)return i.RGBA_INTEGER;if(n===rl||n===ol||n===al||n===ll)if(o===ke)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===rl)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===ol)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===al)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ll)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===rl)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===ol)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===al)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ll)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===dh||n===ph||n===mh||n===gh)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===dh)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ph)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===mh)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===gh)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===xh||n===vh||n===_h||n===yh||n===Mh||n===cl||n===bh)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===xh||n===vh)return o===ke?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===_h)return o===ke?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===yh)return r.COMPRESSED_R11_EAC;if(n===Mh)return r.COMPRESSED_SIGNED_R11_EAC;if(n===cl)return r.COMPRESSED_RG11_EAC;if(n===bh)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Sh||n===wh||n===Th||n===Ah||n===Eh||n===Ch||n===Rh||n===Ph||n===Ih||n===Lh||n===Dh||n===Nh||n===Uh||n===Fh)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Sh)return o===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===wh)return o===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Th)return o===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Ah)return o===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Eh)return o===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ch)return o===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Rh)return o===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ph)return o===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Ih)return o===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Lh)return o===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Dh)return o===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Nh)return o===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Uh)return o===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Fh)return o===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Bh||n===Oh||n===zh)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Bh)return o===ke?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Oh)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===zh)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===kh||n===Vh||n===hl||n===Gh)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===kh)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Vh)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===hl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Gh)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Zo?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var U3=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,F3=`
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

}`,pd=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Ba(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new cn({vertexShader:U3,fragmentShader:F3,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Un(new hs(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},md=class extends os{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,u=null,h=null,d=null,f=null,p=null,x=typeof XRWebGLBinding<"u",g=new pd,m={},y=e.getContextAttributes(),M=null,_=null,b=[],S=[],w=new ht,v=null,T=null,E=new Nn;E.viewport=new Ze;let C=new Nn;C.viewport=new Ze;let P=[E,C],D=new eh,I=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(et){let st=b[et];return st===void 0&&(st=new No,b[et]=st),st.getTargetRaySpace()},this.getControllerGrip=function(et){let st=b[et];return st===void 0&&(st=new No,b[et]=st),st.getGripSpace()},this.getHand=function(et){let st=b[et];return st===void 0&&(st=new No,b[et]=st),st.getHandSpace()};function U(et){let st=S.indexOf(et.inputSource);if(st===-1)return;let xt=b[st];xt!==void 0&&(xt.update(et.inputSource,et.frame,c||o),xt.dispatchEvent({type:et.type,data:et.inputSource}))}function B(){s.removeEventListener("select",U),s.removeEventListener("selectstart",U),s.removeEventListener("selectend",U),s.removeEventListener("squeeze",U),s.removeEventListener("squeezestart",U),s.removeEventListener("squeezeend",U),s.removeEventListener("end",B),s.removeEventListener("inputsourceschange",O);for(let et=0;et<b.length;et++){let st=S[et];st!==null&&(S[et]=null,b[et].disconnect(st))}I=null,N=null,g.reset();for(let et in m)delete m[et];if(t.setRenderTarget(M),f=null,d=null,h=null,s=null,_=null,Bt.stop(),n.isPresenting=!1,t.setPixelRatio(v),t.setSize(w.width,w.height,!1),T!==null){let et=T.camera;et.fov=T.fov,et.zoom=T.zoom,et.updateProjectionMatrix(),T=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(et){r=et,n.isPresenting===!0&&ae("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(et){a=et,n.isPresenting===!0&&ae("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(et){c=et},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return h===null&&x&&(h=new XRWebGLBinding(s,e)),h},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(et){if(s=et,s!==null){if(M=t.getRenderTarget(),s.addEventListener("select",U),s.addEventListener("selectstart",U),s.addEventListener("selectend",U),s.addEventListener("squeeze",U),s.addEventListener("squeezestart",U),s.addEventListener("squeezeend",U),s.addEventListener("end",B),s.addEventListener("inputsourceschange",O),y.xrCompatible!==!0&&await e.makeXRCompatible(),v=t.getPixelRatio(),t.getSize(w),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let xt=null,Kt=null,Lt=null;y.depth&&(Lt=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,xt=y.stencil?ur:rs,Kt=y.stencil?Zo:ni);let ie={colorFormat:e.RGBA8,depthFormat:Lt,scaleFactor:r};h=this.getBinding(),d=h.createProjectionLayer(ie),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),_=new fn(d.textureWidth,d.textureHeight,{format:wi,type:ei,depthTexture:new Bi(d.textureWidth,d.textureHeight,Kt,void 0,void 0,void 0,void 0,void 0,void 0,xt),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let xt={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,xt),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),_=new fn(f.framebufferWidth,f.framebufferHeight,{format:wi,type:ei,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),Bt.setContext(s),Bt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function O(et){for(let st=0;st<et.removed.length;st++){let xt=et.removed[st],Kt=S.indexOf(xt);Kt>=0&&(S[Kt]=null,b[Kt].disconnect(xt))}for(let st=0;st<et.added.length;st++){let xt=et.added[st],Kt=S.indexOf(xt);if(Kt===-1){for(let ie=0;ie<b.length;ie++)if(ie>=S.length){S.push(xt),Kt=ie;break}else if(S[ie]===null){S[ie]=xt,Kt=ie;break}if(Kt===-1)break}let Lt=b[Kt];Lt&&Lt.connect(xt)}}let z=new k,Y=new k;function j(et,st,xt){z.setFromMatrixPosition(st.matrixWorld),Y.setFromMatrixPosition(xt.matrixWorld);let Kt=z.distanceTo(Y),Lt=st.projectionMatrix.elements,ie=xt.projectionMatrix.elements,Ne=Lt[14]/(Lt[10]-1),rt=Lt[14]/(Lt[10]+1),ut=(Lt[9]+1)/Lt[5],pt=(Lt[9]-1)/Lt[5],mt=(Lt[8]-1)/Lt[0],yt=(ie[8]+1)/ie[0],se=Ne*mt,ee=Ne*yt,ce=Kt/(-mt+yt),fe=ce*-mt;if(st.matrixWorld.decompose(et.position,et.quaternion,et.scale),et.translateX(fe),et.translateZ(ce),et.matrixWorld.compose(et.position,et.quaternion,et.scale),et.matrixWorldInverse.copy(et.matrixWorld).invert(),Lt[10]===-1)et.projectionMatrix.copy(st.projectionMatrix),et.projectionMatrixInverse.copy(st.projectionMatrixInverse);else{let V=Ne+ce,Be=rt+ce,Se=se-fe,L=ee+(Kt-fe),A=ut*rt/Be*V,Z=pt*rt/Be*V;et.projectionMatrix.makePerspective(Se,L,A,Z,V,Be),et.projectionMatrixInverse.copy(et.projectionMatrix).invert()}}function ct(et,st){st===null?et.matrixWorld.copy(et.matrix):et.matrixWorld.multiplyMatrices(st.matrixWorld,et.matrix),et.matrixWorldInverse.copy(et.matrixWorld).invert()}this.updateCamera=function(et){if(s===null)return;let st=et.near,xt=et.far;g.texture!==null&&(g.depthNear>0&&(st=g.depthNear),g.depthFar>0&&(xt=g.depthFar)),D.near=C.near=E.near=st,D.far=C.far=E.far=xt,(I!==D.near||N!==D.far)&&(s.updateRenderState({depthNear:D.near,depthFar:D.far}),I=D.near,N=D.far),D.layers.mask=et.layers.mask|6,E.layers.mask=D.layers.mask&-5,C.layers.mask=D.layers.mask&-3;let Kt=et.parent,Lt=D.cameras;ct(D,Kt);for(let ie=0;ie<Lt.length;ie++)ct(Lt[ie],Kt);Lt.length===2?j(D,E,C):D.projectionMatrix.copy(E.projectionMatrix),T===null&&et.isPerspectiveCamera&&(T={camera:et,fov:et.fov,zoom:et.zoom}),ft(et,D,Kt)};function ft(et,st,xt){xt===null?et.matrix.copy(st.matrixWorld):(et.matrix.copy(xt.matrixWorld),et.matrix.invert(),et.matrix.multiply(st.matrixWorld)),et.matrix.decompose(et.position,et.quaternion,et.scale),et.updateMatrixWorld(!0),et.projectionMatrix.copy(st.projectionMatrix),et.projectionMatrixInverse.copy(st.projectionMatrixInverse),et.isPerspectiveCamera&&(et.fov=Nc*2*Math.atan(1/et.projectionMatrix.elements[5]),et.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(et){l=et,d!==null&&(d.fixedFoveation=et),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=et)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(D)},this.getCameraTexture=function(et){return m[et]};let Dt=null;function Gt(et,st){if(u=st.getViewerPose(c||o),p=st,u!==null){let xt=u.views;f!==null&&(t.setRenderTargetFramebuffer(_,f.framebuffer),t.setRenderTarget(_));let Kt=!1;xt.length!==D.cameras.length&&(D.cameras.length=0,Kt=!0);for(let rt=0;rt<xt.length;rt++){let ut=xt[rt],pt=null;if(f!==null)pt=f.getViewport(ut);else{let yt=h.getViewSubImage(d,ut);pt=yt.viewport,rt===0&&(t.setRenderTargetTextures(_,yt.colorTexture,yt.depthStencilTexture),t.setRenderTarget(_))}let mt=P[rt];mt===void 0&&(mt=new Nn,mt.layers.enable(rt),mt.viewport=new Ze,P[rt]=mt),mt.matrix.fromArray(ut.transform.matrix),mt.matrix.decompose(mt.position,mt.quaternion,mt.scale),mt.projectionMatrix.fromArray(ut.projectionMatrix),mt.projectionMatrixInverse.copy(mt.projectionMatrix).invert(),mt.viewport.set(pt.x,pt.y,pt.width,pt.height),rt===0&&(D.matrix.copy(mt.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),Kt===!0&&D.cameras.push(mt)}let Lt=s.enabledFeatures;if(Lt&&Lt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){h=n.getBinding();let rt=h.getDepthInformation(xt[0]);rt&&rt.isValid&&rt.texture&&g.init(rt,s.renderState)}if(Lt&&Lt.includes("camera-access")&&x){t.state.unbindTexture(),h=n.getBinding();for(let rt=0;rt<xt.length;rt++){let ut=xt[rt].camera;if(ut){let pt=m[ut];pt||(pt=new Ba,m[ut]=pt);let mt=h.getCameraImage(ut);pt.sourceTexture=mt}}}}for(let xt=0;xt<b.length;xt++){let Kt=S[xt],Lt=b[xt];Kt!==null&&Lt!==void 0&&Lt.update(Kt,st,c||o)}Dt&&Dt(et,st),st.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:st}),p=null}let Bt=new sm;Bt.setAnimationLoop(Gt),this.setAnimationLoop=function(et){Dt=et},this.dispose=function(){}}},B3=new Te,hm=new he;hm.set(-1,0,0,0,1,0,0,0,1);function O3(i,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,$f(i)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,y,M,_){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(g,m):m.isMeshLambertMaterial?(r(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(g,m),h(g,m)):m.isMeshPhongMaterial?(r(g,m),u(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(g,m),d(g,m),m.isMeshPhysicalMaterial&&f(g,m,_)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),x(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(o(g,m),m.isLineDashedMaterial&&a(g,m)):m.isPointsMaterial?l(g,m,y,M):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===Fn&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===Fn&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let y=t.get(m),M=y.envMap,_=y.envMapRotation;M&&(g.envMap.value=M,g.envMapRotation.value.setFromMatrix4(B3.makeRotationFromEuler(_)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(hm),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function o(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function a(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,y,M){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*y,g.scale.value=M*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function u(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function h(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function d(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function f(g,m,y){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Fn&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function x(g,m){let y=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function z3(i,t,e,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(_,b){let S=b.program;n.uniformBlockBinding(_,S)}function c(_,b){let S=s[_.id];S===void 0&&(g(_),S=u(_),s[_.id]=S,_.addEventListener("dispose",y));let w=b.program;n.updateUBOMapping(_,w);let v=t.render.frame;r[_.id]!==v&&(d(_),r[_.id]=v)}function u(_){let b=h();_.__bindingPointIndex=b;let S=i.createBuffer(),w=_.__size,v=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,S),i.bufferData(i.UNIFORM_BUFFER,w,v),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,b,S),S}function h(){for(let _=0;_<a;_++)if(o.indexOf(_)===-1)return o.push(_),_;return oe("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(_){let b=s[_.id],S=_.uniforms,w=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,b);for(let v=0,T=S.length;v<T;v++){let E=S[v];if(Array.isArray(E))for(let C=0,P=E.length;C<P;C++)f(E[C],v,C,w);else f(E,v,0,w)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(_,b,S,w){if(x(_,b,S,w)===!0){let v=_.__offset,T=_.value;if(Array.isArray(T)){let E=0;for(let C=0;C<T.length;C++){let P=T[C],D=m(P);p(P,_.__data,E),typeof P!="number"&&typeof P!="boolean"&&!P.isMatrix3&&!ArrayBuffer.isView(P)&&(E+=D.storage/Float32Array.BYTES_PER_ELEMENT)}}else p(T,_.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,v,_.__data)}}function p(_,b,S){typeof _=="number"||typeof _=="boolean"?b[0]=_:_.isMatrix3?(b[0]=_.elements[0],b[1]=_.elements[1],b[2]=_.elements[2],b[3]=0,b[4]=_.elements[3],b[5]=_.elements[4],b[6]=_.elements[5],b[7]=0,b[8]=_.elements[6],b[9]=_.elements[7],b[10]=_.elements[8],b[11]=0):ArrayBuffer.isView(_)?b.set(new _.constructor(_.buffer,_.byteOffset,b.length)):_.toArray(b,S)}function x(_,b,S,w){let v=_.value,T=b+"_"+S;if(w[T]===void 0)return typeof v=="number"||typeof v=="boolean"?w[T]=v:ArrayBuffer.isView(v)?w[T]=v.slice():w[T]=v.clone(),!0;{let E=w[T];if(typeof v=="number"||typeof v=="boolean"){if(E!==v)return w[T]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(E.equals(v)===!1)return E.copy(v),!0}}return!1}function g(_){let b=_.uniforms,S=0,w=16;for(let T=0,E=b.length;T<E;T++){let C=Array.isArray(b[T])?b[T]:[b[T]];for(let P=0,D=C.length;P<D;P++){let I=C[P],N=Array.isArray(I.value)?I.value:[I.value];for(let U=0,B=N.length;U<B;U++){let O=N[U],z=m(O),Y=S%w,j=Y%z.boundary,ct=Y+j;S+=j,ct!==0&&w-ct<z.storage&&(S+=w-ct),I.__data=new Float32Array(z.storage/Float32Array.BYTES_PER_ELEMENT),I.__offset=S,S+=z.storage}}}let v=S%w;return v>0&&(S+=w-v),_.__size=S,_.__cache={},this}function m(_){let b={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(b.boundary=4,b.storage=4):_.isVector2?(b.boundary=8,b.storage=8):_.isVector3||_.isColor?(b.boundary=16,b.storage=12):_.isVector4?(b.boundary=16,b.storage=16):_.isMatrix3?(b.boundary=48,b.storage=48):_.isMatrix4?(b.boundary=64,b.storage=64):_.isTexture?ae("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(_)?(b.boundary=16,b.storage=_.byteLength):ae("WebGLRenderer: Unsupported uniform value type.",_),b}function y(_){let b=_.target;b.removeEventListener("dispose",y);let S=o.indexOf(b.__bindingPointIndex);o.splice(S,1),i.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function M(){for(let _ in s)i.deleteBuffer(s[_]);o=[],s={},r={}}return{bind:l,update:c,dispose:M}}var k3=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ps=null;function V3(){return ps===null&&(ps=new Na(k3,16,16,fr,Gi),ps.name="DFG_LUT",ps.minFilter=_n,ps.magFilter=_n,ps.wrapS=is,ps.wrapT=is,ps.generateMipmaps=!1,ps.needsUpdate=!0),ps}var Jh=class{constructor(t={}){let{canvas:e=T0(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:d=!1,outputBufferType:f=ei}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let x=f,g=new Set([fh,uh,hh]),m=new Set([ei,ni,Yo,Zo,ah,lh]),y=new Uint32Array(4),M=new Int32Array(4),_=new k,b=null,S=null,w=[],v=[],T=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Vi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let E=this,C=!1,P=null,D=null,I=null,N=null;this._outputColorSpace=Xn;let U=0,B=0,O=null,z=-1,Y=null,j=new Ze,ct=new Ze,ft=null,Dt=new pe(0),Gt=0,Bt=e.width,et=e.height,st=1,xt=null,Kt=null,Lt=new Ze(0,0,Bt,et),ie=new Ze(0,0,Bt,et),Ne=!1,rt=new Fo,ut=!1,pt=!1,mt=new Te,yt=new k,se=new Ze,ee={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ce=!1;function fe(){return O===null?st:1}let V=n;function Be(R,W){return e.getContext(R,W)}let Se,L,A,Z,K,nt,gt,_t,it,at,bt,Jt,At,St,$t,re,de,X,wt,ot,Tt,Nt,lt;try{let R={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"186"}`),e.addEventListener("webglcontextlost",qe,!1),e.addEventListener("webglcontextrestored",Oe,!1),e.addEventListener("webglcontextcreationerror",Ii,!1),V===null){let W="webgl2";if(V=Be(W,R),V===null)throw Be(W)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Qt()}catch(R){throw e.removeEventListener("webglcontextlost",qe,!1),e.removeEventListener("webglcontextrestored",Oe,!1),e.removeEventListener("webglcontextcreationerror",Ii,!1),oe("WebGLRenderer: "+R.message),R}function Qt(){Se=new Zv(V),Se.init(),Tt=new N3(V,Se),L=new Ov(V,Se,t,Tt),A=new L3(V,Se),L.reversedDepthBuffer&&d&&A.buffers.depth.setReversed(!0),D=V.createFramebuffer(),I=V.createFramebuffer(),N=V.createFramebuffer(),Z=new $v(V),K=new v3,nt=new D3(V,Se,A,K,L,Tt,Z),gt=new Yv(E),_t=new Qg(V),Nt=new Fv(V,_t),it=new jv(V,_t,Z,Nt),at=new Qv(V,it,_t,Nt,Z),X=new Kv(V,L,nt),$t=new zv(K),bt=new x3(E,gt,Se,L,Nt,$t),Jt=new O3(E,K),At=new y3,St=new A3(Se),de=new Uv(E,gt,A,at,p,l),re=new I3(E,at,L),lt=new z3(V,Z,L,A),wt=new Bv(V,Se,Z),ot=new Jv(V,Se,Z),Z.programs=bt.programs,E.capabilities=L,E.extensions=Se,E.properties=K,E.renderLists=At,E.shadowMap=re,E.state=A,E.info=Z}x!==ei&&(T=new e_(x,e.width,e.height,a,s,r));let Yt=new md(E,V);this.xr=Yt,this.getContext=function(){return V},this.getContextAttributes=function(){return V.getContextAttributes()},this.forceContextLoss=function(){let R=Se.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){let R=Se.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return st},this.setPixelRatio=function(R){R!==void 0&&(st=R,this.setSize(Bt,et,!1))},this.getSize=function(R){return R.set(Bt,et)},this.setSize=function(R,W,Q=!0){if(Yt.isPresenting){ae("WebGLRenderer: Can't change size while VR device is presenting.");return}Bt=R,et=W,e.width=Math.floor(R*st),e.height=Math.floor(W*st),Q===!0&&(e.style.width=R+"px",e.style.height=W+"px"),T!==null&&T.setSize(e.width,e.height),this.setViewport(0,0,R,W)},this.getDrawingBufferSize=function(R){return R.set(Bt*st,et*st).floor()},this.setDrawingBufferSize=function(R,W,Q){Bt=R,et=W,st=Q,e.width=Math.floor(R*Q),e.height=Math.floor(W*Q),this.setViewport(0,0,R,W)},this.setEffects=function(R){if(x===ei){oe("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(R){for(let W=0;W<R.length;W++)if(R[W].isOutputPass===!0){ae("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}T.setEffects(R||[])},this.getCurrentViewport=function(R){return R.copy(j)},this.getViewport=function(R){return R.copy(Lt)},this.setViewport=function(R,W,Q,J){R.isVector4?Lt.set(R.x,R.y,R.z,R.w):Lt.set(R,W,Q,J),A.viewport(j.copy(Lt).multiplyScalar(st).round())},this.getScissor=function(R){return R.copy(ie)},this.setScissor=function(R,W,Q,J){R.isVector4?ie.set(R.x,R.y,R.z,R.w):ie.set(R,W,Q,J),A.scissor(ct.copy(ie).multiplyScalar(st).round())},this.getScissorTest=function(){return Ne},this.setScissorTest=function(R){A.setScissorTest(Ne=R)},this.setOpaqueSort=function(R){xt=R},this.setTransparentSort=function(R){Kt=R},this.getClearColor=function(R){return R.copy(de.getClearColor())},this.setClearColor=function(){de.setClearColor(...arguments)},this.getClearAlpha=function(){return de.getClearAlpha()},this.setClearAlpha=function(){de.setClearAlpha(...arguments)},this.clear=function(R=!0,W=!0,Q=!0){let J=0;if(R){let $=!1;if(O!==null){let Pt=O.texture.format;$=g.has(Pt)}if($){let Pt=O.texture.type,Ot=m.has(Pt),Rt=de.getClearColor(),Ht=de.getClearAlpha(),Zt=Rt.r,ve=Rt.g,we=Rt.b;Ot?(y[0]=Zt,y[1]=ve,y[2]=we,y[3]=Ht,V.clearBufferuiv(V.COLOR,0,y)):(M[0]=Zt,M[1]=ve,M[2]=we,M[3]=Ht,V.clearBufferiv(V.COLOR,0,M))}else J|=V.COLOR_BUFFER_BIT}W&&(J|=V.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Q&&(J|=V.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),J!==0&&V.clear(J)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(R){R.setRenderer(this),P=R},this.dispose=function(){e.removeEventListener("webglcontextlost",qe,!1),e.removeEventListener("webglcontextrestored",Oe,!1),e.removeEventListener("webglcontextcreationerror",Ii,!1),de.dispose(),At.dispose(),St.dispose(),K.dispose(),gt.dispose(),at.dispose(),Nt.dispose(),lt.dispose(),bt.dispose(),Yt.dispose(),Yt.removeEventListener("sessionstart",sp),Yt.removeEventListener("sessionend",rp),Pr.stop()};function qe(R){R.preventDefault(),jf("WebGLRenderer: Context Lost."),C=!0}function Oe(){jf("WebGLRenderer: Context Restored."),C=!1;let R=Z.autoReset,W=re.enabled,Q=re.autoUpdate,J=re.needsUpdate,$=re.type;Qt(),Z.autoReset=R,re.enabled=W,re.autoUpdate=Q,re.needsUpdate=J,re.type=$}function Ii(R){oe("WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function ts(R){let W=R.target;W.removeEventListener("dispose",ts),F1(W)}function F1(R){B1(R),K.remove(R)}function B1(R){let W=K.get(R).programs;W!==void 0&&(W.forEach(function(Q){bt.releaseProgram(Q)}),R.isShaderMaterial&&bt.releaseShaderCache(R))}this.renderBufferDirect=function(R,W,Q,J,$,Pt){W===null&&(W=ee);let Ot=$.isMesh&&$.matrixWorld.determinantAffine()<0,Rt=k1(R,W,Q,J,$);A.setMaterial(J,Ot);let Ht=Q.index,Zt=1;if(J.wireframe===!0){if(Ht=it.getWireframeAttribute(Q),Ht===void 0)return;Zt=2}let ve=Q.drawRange,we=Q.attributes.position,Wt=ve.start*Zt,ze=(ve.start+ve.count)*Zt;Pt!==null&&(Wt=Math.max(Wt,Pt.start*Zt),ze=Math.min(ze,(Pt.start+Pt.count)*Zt)),Ht!==null?(Wt=Math.max(Wt,0),ze=Math.min(ze,Ht.count)):we!=null&&(Wt=Math.max(Wt,0),ze=Math.min(ze,we.count));let gn=ze-Wt;if(gn<0||gn===1/0)return;Nt.setup($,J,Rt,Q,Ht);let Je,Xe=wt;if(Ht!==null&&(Je=_t.get(Ht),Xe=ot,Xe.setIndex(Je)),$.isMesh)J.wireframe===!0?(A.setLineWidth(J.wireframeLinewidth*fe()),Xe.setMode(V.LINES)):Xe.setMode(V.TRIANGLES);else if($.isLine){let On=J.linewidth;On===void 0&&(On=1),A.setLineWidth(On*fe()),$.isLineSegments?Xe.setMode(V.LINES):$.isLineLoop?Xe.setMode(V.LINE_LOOP):Xe.setMode(V.LINE_STRIP)}else $.isPoints?Xe.setMode(V.POINTS):$.isSprite&&Xe.setMode(V.TRIANGLES);if($.isBatchedMesh)if(Se.get("WEBGL_multi_draw"))Xe.renderMultiDraw($._multiDrawStarts,$._multiDrawCounts,$._multiDrawCount);else{let On=$._multiDrawStarts,Ft=$._multiDrawCounts,Wn=$._multiDrawCount,Ie=Ht?_t.get(Ht).bytesPerElement:1,_i=K.get(J).currentProgram.getUniforms();for(let es=0;es<Wn;es++)_i.setValue(V,"_gl_DrawID",es),Xe.render(On[es]/Ie,Ft[es])}else if($.isInstancedMesh)Xe.renderInstances(Wt,gn,$.count);else if(Q.isInstancedBufferGeometry){let On=Q._maxInstanceCount!==void 0?Q._maxInstanceCount:1/0,Ft=Math.min(Q.instanceCount,On);Xe.renderInstances(Wt,gn,Ft)}else Xe.render(Wt,gn)};function ip(R,W,Q,J){P!==null&&R.isNodeMaterial&&P.setObject(J,R),ut===!0&&$t.setState(R,Q,!1),R.transparent===!0&&R.side===fi&&R.forceSinglePass===!1?(R.side=Fn,R.needsUpdate=!0,Ql(R,W,J),R.side=us,R.needsUpdate=!0,Ql(R,W,J),R.side=fi):Ql(R,W,J)}this.compile=function(R,W,Q=null){Q===null&&(Q=R),P!==null&&P.renderStart(R,W,Q),S=St.get(Q),S.init(W),v.push(S),Q.traverseVisible(function($){$.isLight&&$.layers.test(W.layers)&&(S.pushLight($),$.castShadow&&S.pushShadow($))}),R!==Q&&R.traverseVisible(function($){$.isLight&&$.layers.test(W.layers)&&(S.pushLight($),$.castShadow&&S.pushShadow($))}),S.setupLights(),P!==null&&P.updateLights(S.state.lightsArray),pt=this.localClippingEnabled,ut=$t.init(this.clippingPlanes,pt),ut===!0&&$t.setGlobalState(this.clippingPlanes,W),P!==null&&re.render(S.state.shadowsArray,Q,W);let J=new Set;return R.traverse(function($){if(!($.isMesh||$.isPoints||$.isLine||$.isSprite))return;let Pt=$.material;if(Pt)if(Array.isArray(Pt))for(let Ot=0;Ot<Pt.length;Ot++){let Rt=Pt[Ot];ip(Rt,Q,W,$),J.add(Rt)}else ip(Pt,Q,W,$),J.add(Pt)}),S=v.pop(),P!==null&&P.renderEnd(),J},this.compileAsync=function(R,W,Q=null){let J=this.compile(R,W,Q);return new Promise($=>{function Pt(){if(J.forEach(function(Ot){let Ht=K.get(Ot).currentProgram;(Ht===void 0||Ht.isReady())&&J.delete(Ot)}),J.size===0){$(R);return}setTimeout(Pt,10)}Se.get("KHR_parallel_shader_compile")!==null?Pt():setTimeout(Pt,10)})};let Gu=null;function O1(R){Gu&&Gu(R)}function sp(){Pr.stop()}function rp(){Pr.start()}let Pr=new sm;Pr.setAnimationLoop(O1),typeof self<"u"&&Pr.setContext(self),this.setAnimationLoop=function(R){Gu=R,Yt.setAnimationLoop(R),R===null?Pr.stop():Pr.start()},Yt.addEventListener("sessionstart",sp),Yt.addEventListener("sessionend",rp),this.render=function(R,W){if(W!==void 0&&W.isCamera!==!0){oe("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;P!==null&&P.renderStart(R,W);let Q=Yt.enabled===!0&&Yt.isPresenting===!0,J=T!==null&&(O===null||Q)&&T.begin(E,O);if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),W.parent===null&&W.matrixWorldAutoUpdate===!0&&W.updateMatrixWorld(),Yt.enabled===!0&&Yt.isPresenting===!0&&(T===null||T.isCompositing()===!1)&&(Yt.cameraAutoUpdate===!0&&Yt.updateCamera(W),W=Yt.getCamera()),R.isScene===!0&&R.onBeforeRender(E,R,W,O),S=St.get(R,v.length),S.init(W),S.state.textureUnits=nt.getTextureUnits(),v.push(S),mt.multiplyMatrices(W.projectionMatrix,W.matrixWorldInverse),rt.setFromProjectionMatrix(mt,Ui,W.reversedDepth),pt=this.localClippingEnabled,ut=$t.init(this.clippingPlanes,pt),b=At.get(R,w.length),b.init(),w.push(b),Yt.enabled===!0&&Yt.isPresenting===!0){let Ot=E.xr.getDepthSensingMesh();Ot!==null&&Hu(Ot,W,-1/0,E.sortObjects)}Hu(R,W,0,E.sortObjects),b.finish(),P!==null&&P.updateLights(S.state.lightsArray),E.sortObjects===!0&&b.sort(xt,Kt),ce=Yt.enabled===!1||Yt.isPresenting===!1||Yt.hasDepthSensing()===!1,ce&&de.addToRenderList(b,R),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),ut===!0&&$t.beginShadows();let $=S.state.shadowsArray;if(re.render($,R,W),ut===!0&&$t.endShadows(),(J&&T.hasRenderPass())===!1){let Ot=b.opaque,Rt=b.transmissive;if(S.setupLights(),W.isArrayCamera){let Ht=W.cameras;if(Rt.length>0)for(let Zt=0,ve=Ht.length;Zt<ve;Zt++){let we=Ht[Zt];ap(Ot,Rt,R,we)}ce&&de.render(R);for(let Zt=0,ve=Ht.length;Zt<ve;Zt++){let we=Ht[Zt];op(b,R,we,we.viewport)}}else Rt.length>0&&ap(Ot,Rt,R,W),ce&&de.render(R),op(b,R,W)}O!==null&&B===0&&(nt.updateMultisampleRenderTarget(O),nt.updateRenderTargetMipmap(O)),J&&T.end(E),R.isScene===!0&&R.onAfterRender(E,R,W),Nt.resetDefaultState(),z=-1,Y=null,v.pop(),v.length>0?(S=v[v.length-1],nt.setTextureUnits(S.state.textureUnits),ut===!0&&$t.setGlobalState(E.clippingPlanes,S.state.camera)):S=null,w.pop(),w.length>0?b=w[w.length-1]:b=null,P!==null&&P.renderEnd()};function Hu(R,W,Q,J){if(R.visible===!1)return;if(R.layers.test(W.layers)){if(R.isGroup)Q=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(W);else if(R.isLightProbeGrid)S.pushLightProbeGrid(R);else if(R.isLight)S.pushLight(R),R.castShadow&&S.pushShadow(R);else if(R.isSprite){if(!R.frustumCulled||R.intersectsFrustum(rt)){J&&se.setFromMatrixPosition(R.matrixWorld).applyMatrix4(mt);let Ot=at.update(R),Rt=R.material;Rt.visible&&b.push(R,Ot,Rt,Q,se.z,null,W)}}else if((R.isMesh||R.isLine||R.isPoints)&&(!R.frustumCulled||R.intersectsFrustum(rt))){let Ot=at.update(R),Rt=R.material;if(J&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),se.copy(R.boundingSphere.center)):(Ot.boundingSphere===null&&Ot.computeBoundingSphere(),se.copy(Ot.boundingSphere.center)),se.applyMatrix4(R.matrixWorld).applyMatrix4(mt)),Array.isArray(Rt)){let Ht=Ot.groups;for(let Zt=0,ve=Ht.length;Zt<ve;Zt++){let we=Ht[Zt],Wt=Rt[we.materialIndex];Wt&&Wt.visible&&b.push(R,Ot,Wt,Q,se.z,we,W)}}else Rt.visible&&b.push(R,Ot,Rt,Q,se.z,null,W)}}let Pt=R.children;for(let Ot=0,Rt=Pt.length;Ot<Rt;Ot++)Hu(Pt[Ot],W,Q,J)}function op(R,W,Q,J){let{opaque:$,transmissive:Pt,transparent:Ot}=R;S.setupLightsView(Q),ut===!0&&$t.setGlobalState(E.clippingPlanes,Q),J&&A.viewport(j.copy(J)),$.length>0&&Kl($,W,Q),Pt.length>0&&Kl(Pt,W,Q),Ot.length>0&&Kl(Ot,W,Q),A.buffers.depth.setTest(!0),A.buffers.depth.setMask(!0),A.buffers.color.setMask(!0),A.setPolygonOffset(!1)}function ap(R,W,Q,J){if((Q.isScene===!0?Q.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[J.id]===void 0){let Wt=Se.has("EXT_color_buffer_half_float")||Se.has("EXT_color_buffer_float");S.state.transmissionRenderTarget[J.id]=new fn(1,1,{generateMipmaps:!0,type:Wt?Gi:ei,minFilter:hr,samples:Math.max(4,L.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ee.workingColorSpace})}let Pt=S.state.transmissionRenderTarget[J.id],Ot=J.viewport||j;Pt.setSize(Ot.z*E.transmissionResolutionScale,Ot.w*E.transmissionResolutionScale);let Rt=E.getRenderTarget(),Ht=E.getActiveCubeFace(),Zt=E.getActiveMipmapLevel();E.setRenderTarget(Pt),E.getClearColor(Dt),Gt=E.getClearAlpha(),Gt<1&&E.setClearColor(16777215,.5),E.clear(),ce&&de.render(Q);let ve=E.toneMapping;E.toneMapping=Vi;let we=J.viewport;if(J.viewport!==void 0&&(J.viewport=void 0),S.setupLightsView(J),ut===!0&&$t.setGlobalState(E.clippingPlanes,J),Kl(R,Q,J),nt.updateMultisampleRenderTarget(Pt),nt.updateRenderTargetMipmap(Pt),Se.has("WEBGL_multisampled_render_to_texture")===!1){let Wt=!1;for(let ze=0,gn=W.length;ze<gn;ze++){let Je=W[ze],{object:Xe,geometry:On,material:Ft,group:Wn}=Je;if(Ft.side===fi&&Xe.layers.test(J.layers)){let Ie=Ft.side;Ft.side=Fn,Ft.needsUpdate=!0,lp(Xe,Q,J,On,Ft,Wn),Ft.side=Ie,Ft.needsUpdate=!0,Wt=!0}}Wt===!0&&(nt.updateMultisampleRenderTarget(Pt),nt.updateRenderTargetMipmap(Pt))}E.setRenderTarget(Rt,Ht,Zt),E.setClearColor(Dt,Gt),we!==void 0&&(J.viewport=we),E.toneMapping=ve}function Kl(R,W,Q){let J=W.isScene===!0?W.overrideMaterial:null;for(let $=0,Pt=R.length;$<Pt;$++){let Ot=R[$],{object:Rt,geometry:Ht,group:Zt}=Ot,ve=Ot.material;ve.allowOverride===!0&&J!==null&&(ve=J),Rt.layers.test(Q.layers)&&lp(Rt,W,Q,Ht,ve,Zt)}}function lp(R,W,Q,J,$,Pt){P!==null&&$.isNodeMaterial&&P.setObject(R,$),R.onBeforeRender(E,W,Q,J,$,Pt),R.modelViewMatrix.multiplyMatrices(Q.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),$.onBeforeRender(E,W,Q,J,R,Pt),$.transparent===!0&&$.side===fi&&$.forceSinglePass===!1?($.side=Fn,$.needsUpdate=!0,E.renderBufferDirect(Q,W,J,$,R,Pt),$.side=us,$.needsUpdate=!0,E.renderBufferDirect(Q,W,J,$,R,Pt),$.side=fi):E.renderBufferDirect(Q,W,J,$,R,Pt),R.onAfterRender(E,W,Q,J,$,Pt)}function Ql(R,W,Q){W.isScene!==!0&&(W=ee);let J=K.get(R),$=S.state.lights,Pt=S.state.shadowsArray,Ot=$.state.version,Rt=bt.getParameters(R,$.state,Pt,W,Q,S.state.lightProbeGridArray),Ht=bt.getProgramCacheKey(Rt),Zt=J.programs;J.environment=R.isMeshStandardMaterial||R.isMeshLambertMaterial||R.isMeshPhongMaterial?W.environment:null,J.fog=W.fog;let ve=R.isMeshStandardMaterial||R.isMeshLambertMaterial&&!R.envMap||R.isMeshPhongMaterial&&!R.envMap;J.envMap=gt.get(R.envMap||J.environment,ve),J.envMapRotation=J.environment!==null&&R.envMap===null?W.environmentRotation:R.envMapRotation,Zt===void 0&&(R.addEventListener("dispose",ts),Zt=new Map,J.programs=Zt);let we=Zt.get(Ht);if(we!==void 0){if(J.currentProgram===we&&J.lightsStateVersion===Ot)return hp(R,Rt),we}else Rt.uniforms=bt.getUniforms(R),P!==null&&R.isNodeMaterial&&P.build(R,Q,Rt),R.onBeforeCompile(Rt,E),we=bt.acquireProgram(Rt,Ht),Zt.set(Ht,we),J.uniforms=Rt.uniforms;let Wt=J.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Wt.clippingPlanes=$t.uniform),hp(R,Rt),J.needsLights=G1(R),J.lightsStateVersion=Ot,J.needsLights&&(Wt.ambientLightColor.value=$.state.ambient,Wt.lightProbe.value=$.state.probe,Wt.sunLights.value=$.state.sun,Wt.sunLightShadows.value=$.state.sunShadow,Wt.directionalLights.value=$.state.directional,Wt.directionalLightShadows.value=$.state.directionalShadow,Wt.spotLights.value=$.state.spot,Wt.spotLightShadows.value=$.state.spotShadow,Wt.rectAreaLights.value=$.state.rectArea,Wt.ltc_1.value=$.state.rectAreaLTC1,Wt.ltc_2.value=$.state.rectAreaLTC2,Wt.pointLights.value=$.state.point,Wt.pointLightShadows.value=$.state.pointShadow,Wt.hemisphereLights.value=$.state.hemi,Wt.sunShadowMatrix.value=$.state.sunShadowMatrix,Wt.sunShadowCascade.value=$.state.sunShadowCascade,Wt.directionalShadowMatrix.value=$.state.directionalShadowMatrix,Wt.spotLightMatrix.value=$.state.spotLightMatrix,Wt.spotLightMap.value=$.state.spotLightMap,Wt.pointShadowMatrix.value=$.state.pointShadowMatrix),J.lightProbeGrid=S.state.lightProbeGridArray.length>0,J.currentProgram=we,J.uniformsList=null,we}function cp(R){if(R.uniformsList===null){let W=R.currentProgram.getUniforms();R.uniformsList=Qo.seqWithValue(W.seq,R.uniforms)}return R.uniformsList}function hp(R,W){let Q=K.get(R);Q.outputColorSpace=W.outputColorSpace,Q.batching=W.batching,Q.batchingColor=W.batchingColor,Q.instancing=W.instancing,Q.instancingColor=W.instancingColor,Q.instancingMorph=W.instancingMorph,Q.skinning=W.skinning,Q.morphTargets=W.morphTargets,Q.morphNormals=W.morphNormals,Q.morphColors=W.morphColors,Q.morphTargetsCount=W.morphTargetsCount,Q.numClippingPlanes=W.numClippingPlanes,Q.numIntersection=W.numClipIntersection,Q.vertexAlphas=W.vertexAlphas,Q.vertexTangents=W.vertexTangents,Q.toneMapping=W.toneMapping}function z1(R,W){if(R.length===0)return null;if(R.length===1)return R[0].texture!==null?R[0]:null;_.setFromMatrixPosition(W.matrixWorld);for(let Q=0,J=R.length;Q<J;Q++){let $=R[Q];if($.texture!==null&&$.boundingBox.containsPoint(_))return $}return null}function k1(R,W,Q,J,$){W.isScene!==!0&&(W=ee),nt.resetTextureUnits();let Pt=W.fog,Ot=J.isMeshStandardMaterial||J.isMeshLambertMaterial||J.isMeshPhongMaterial?W.environment:null,Rt=O===null?E.outputColorSpace:O.isXRRenderTarget===!0?O.texture.colorSpace:Ee.workingColorSpace,Ht=J.isMeshStandardMaterial||J.isMeshLambertMaterial&&!J.envMap||J.isMeshPhongMaterial&&!J.envMap,Zt=gt.get(J.envMap||Ot,Ht),ve=J.vertexColors===!0&&!!Q.attributes.color&&Q.attributes.color.itemSize===4,we=!!Q.attributes.tangent&&(!!J.normalMap||J.anisotropy>0),Wt=!!Q.morphAttributes.position,ze=!!Q.morphAttributes.normal,gn=!!Q.morphAttributes.color,Je=Vi;J.toneMapped&&(O===null||O.isXRRenderTarget===!0)&&(Je=E.toneMapping);let Xe=Q.morphAttributes.position||Q.morphAttributes.normal||Q.morphAttributes.color,On=Xe!==void 0?Xe.length:0,Ft=K.get(J),Wn=S.state.lights;if(ut===!0&&(pt===!0||R!==Y)){let Ye=R===Y&&J.id===z;$t.setState(J,R,Ye)}let Ie=!1;J.version===Ft.__version?(Ft.needsLights&&Ft.lightsStateVersion!==Wn.state.version||Ft.outputColorSpace!==Rt||$.isBatchedMesh&&Ft.batching===!1||!$.isBatchedMesh&&Ft.batching===!0||$.isBatchedMesh&&Ft.batchingColor===!0&&$._colorsTexture===null||$.isBatchedMesh&&Ft.batchingColor===!1&&$._colorsTexture!==null||$.isInstancedMesh&&Ft.instancing===!1||!$.isInstancedMesh&&Ft.instancing===!0||$.isSkinnedMesh&&Ft.skinning===!1||!$.isSkinnedMesh&&Ft.skinning===!0||$.isInstancedMesh&&Ft.instancingColor===!0&&$.instanceColor===null||$.isInstancedMesh&&Ft.instancingColor===!1&&$.instanceColor!==null||$.isInstancedMesh&&Ft.instancingMorph===!0&&$.morphTexture===null||$.isInstancedMesh&&Ft.instancingMorph===!1&&$.morphTexture!==null||Ft.envMap!==Zt||J.fog===!0&&Ft.fog!==Pt||Ft.numClippingPlanes!==void 0&&(Ft.numClippingPlanes!==$t.numPlanes||Ft.numIntersection!==$t.numIntersection)||Ft.vertexAlphas!==ve||Ft.vertexTangents!==we||Ft.morphTargets!==Wt||Ft.morphNormals!==ze||Ft.morphColors!==gn||Ft.toneMapping!==Je||Ft.morphTargetsCount!==On||!!Ft.lightProbeGrid!=S.state.lightProbeGridArray.length>0)&&(Ie=!0):(Ie=!0,Ft.__version=J.version);let _i=Ft.currentProgram;Ie===!0&&(_i=Ql(J,W,$),P&&J.isNodeMaterial&&P.onUpdateProgram(J,_i,Ft));let es=!1,js=!1,lo=!1,We=_i.getUniforms(),un=Ft.uniforms;if(A.useProgram(_i.program)&&(es=!0,js=!0,lo=!0),J.id!==z&&(z=J.id,js=!0),Ft.needsLights){let Ye=z1(S.state.lightProbeGridArray,$);Ft.lightProbeGrid!==Ye&&(Ft.lightProbeGrid=Ye,js=!0)}if(es||Y!==R){A.buffers.depth.getReversed()&&R.reversedDepth!==!0&&(R._reversedDepth=!0,R.updateProjectionMatrix()),We.setValue(V,"projectionMatrix",R.projectionMatrix),We.setValue(V,"viewMatrix",R.matrixWorldInverse);let $s=We.map.cameraPosition;$s!==void 0&&$s.setValue(V,yt.setFromMatrixPosition(R.matrixWorld)),L.logarithmicDepthBuffer&&We.setValue(V,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(J.isMeshPhongMaterial||J.isMeshToonMaterial||J.isMeshLambertMaterial||J.isMeshBasicMaterial||J.isMeshStandardMaterial||J.isShaderMaterial)&&We.setValue(V,"isOrthographic",R.isOrthographicCamera===!0),Y!==R&&(Y=R,js=!0,lo=!0)}if(Ft.needsLights&&(Wn.state.sunShadowMap.length>0&&We.setValue(V,"sunShadowMap",Wn.state.sunShadowMap,nt),Wn.state.directionalShadowMap.length>0&&We.setValue(V,"directionalShadowMap",Wn.state.directionalShadowMap,nt),Wn.state.spotShadowMap.length>0&&We.setValue(V,"spotShadowMap",Wn.state.spotShadowMap,nt),Wn.state.pointShadowMap.length>0&&We.setValue(V,"pointShadowMap",Wn.state.pointShadowMap,nt)),$.isSkinnedMesh){We.setOptional(V,$,"bindMatrix"),We.setOptional(V,$,"bindMatrixInverse");let Ye=$.skeleton;Ye&&(Ye.boneTexture===null&&Ye.computeBoneTexture(),We.setValue(V,"boneTexture",Ye.boneTexture,nt))}$.isBatchedMesh&&(We.setOptional(V,$,"batchingTexture"),We.setValue(V,"batchingTexture",$._matricesTexture,nt),We.setOptional(V,$,"batchingIdTexture"),We.setValue(V,"batchingIdTexture",$._indirectTexture,nt),We.setOptional(V,$,"batchingColorTexture"),$._colorsTexture!==null&&We.setValue(V,"batchingColorTexture",$._colorsTexture,nt));let Js=Q.morphAttributes;if((Js.position!==void 0||Js.normal!==void 0||Js.color!==void 0)&&X.update($,Q,_i),(js||Ft.receiveShadow!==$.receiveShadow)&&(Ft.receiveShadow=$.receiveShadow,We.setValue(V,"receiveShadow",$.receiveShadow)),(J.isMeshStandardMaterial||J.isMeshLambertMaterial||J.isMeshPhongMaterial)&&J.envMap===null&&W.environment!==null&&(un.envMapIntensity.value=W.environmentIntensity),un.dfgLUT!==void 0&&(un.dfgLUT.value=V3()),js){if(We.setValue(V,"toneMappingExposure",E.toneMappingExposure),Ft.needsLights&&V1(un,lo),Pt&&J.fog===!0&&Jt.refreshFogUniforms(un,Pt),Jt.refreshMaterialUniforms(un,J,st,et,S.state.transmissionRenderTarget[R.id]),Ft.needsLights&&Ft.lightProbeGrid){let Ye=Ft.lightProbeGrid;un.probesSH.value=Ye.texture,un.probesMin.value.copy(Ye.boundingBox.min),un.probesMax.value.copy(Ye.boundingBox.max),un.probesResolution.value.copy(Ye.resolution)}Qo.upload(V,cp(Ft),un,nt)}if(J.isShaderMaterial&&J.uniformsNeedUpdate===!0&&(Qo.upload(V,cp(Ft),un,nt),J.uniformsNeedUpdate=!1),J.isSpriteMaterial&&We.setValue(V,"center",$.center),We.setValue(V,"modelViewMatrix",$.modelViewMatrix),We.setValue(V,"normalMatrix",$.normalMatrix),We.setValue(V,"modelMatrix",$.matrixWorld),J.uniformsGroups!==void 0){let Ye=J.uniformsGroups;for(let $s=0,co=Ye.length;$s<co;$s++){let fp=Ye[$s];lt.update(fp,_i),lt.bind(fp,_i)}}return _i}function V1(R,W){R.ambientLightColor.needsUpdate=W,R.lightProbe.needsUpdate=W,R.sunLights.needsUpdate=W,R.sunLightShadows.needsUpdate=W,R.directionalLights.needsUpdate=W,R.directionalLightShadows.needsUpdate=W,R.pointLights.needsUpdate=W,R.pointLightShadows.needsUpdate=W,R.spotLights.needsUpdate=W,R.spotLightShadows.needsUpdate=W,R.rectAreaLights.needsUpdate=W,R.hemisphereLights.needsUpdate=W}function G1(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return U},this.getActiveMipmapLevel=function(){return B},this.getRenderTarget=function(){return O},this.setRenderTargetTextures=function(R,W,Q){let J=K.get(R);J.__autoAllocateDepthBuffer=R.resolveDepthBuffer===!1,J.__autoAllocateDepthBuffer===!1&&(J.__useRenderToTexture=!1),K.get(R.texture).__webglTexture=W,K.get(R.depthTexture).__webglTexture=J.__autoAllocateDepthBuffer?void 0:Q,J.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(R,W){let Q=K.get(R);Q.__webglFramebuffer=W,Q.__useDefaultFramebuffer=W===void 0},this.setRenderTarget=function(R,W=0,Q=0){O=R,U=W,B=Q;let J=null,$=!1,Pt=!1;if(R){let Rt=K.get(R);if(Rt.__useDefaultFramebuffer!==void 0){A.bindFramebuffer(V.FRAMEBUFFER,Rt.__webglFramebuffer),j.copy(R.viewport),ct.copy(R.scissor),ft=R.scissorTest,A.viewport(j),A.scissor(ct),A.setScissorTest(ft),z=-1;return}else if(Rt.__webglFramebuffer===void 0)nt.setupRenderTarget(R);else if(Rt.__hasExternalTextures)nt.rebindTextures(R,K.get(R.texture).__webglTexture,K.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){let ve=R.depthTexture;if(Rt.__boundDepthTexture!==ve){if(ve!==null&&K.has(ve)&&(R.width!==ve.image.width||R.height!==ve.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");nt.setupDepthRenderbuffer(R)}}let Ht=R.texture;(Ht.isData3DTexture||Ht.isDataArrayTexture||Ht.isCompressedArrayTexture)&&(Pt=!0);let Zt=K.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(Zt[W])?J=Zt[W][Q]:J=Zt[W],$=!0):R.samples>0&&nt.useMultisampledRTT(R)===!1?J=K.get(R).__webglMultisampledFramebuffer:Array.isArray(Zt)?J=Zt[Q]:J=Zt,j.copy(R.viewport),ct.copy(R.scissor),ft=R.scissorTest}else j.copy(Lt).multiplyScalar(st).floor(),ct.copy(ie).multiplyScalar(st).floor(),ft=Ne;if(Q!==0&&(J=D),A.bindFramebuffer(V.FRAMEBUFFER,J)&&A.drawBuffers(R,J),A.viewport(j),A.scissor(ct),A.setScissorTest(ft),$){let Rt=K.get(R.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_CUBE_MAP_POSITIVE_X+W,Rt.__webglTexture,Q)}else if(Pt){let Rt=W;for(let Ht=0;Ht<R.textures.length;Ht++){let Zt=K.get(R.textures[Ht]);V.framebufferTextureLayer(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0+Ht,Zt.__webglTexture,Q,Rt)}}else if(R!==null&&Q!==0){let Rt=K.get(R.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,Rt.__webglTexture,Q)}z=-1};function up(R){let W=K.get(R);return(W.__readFormat!==R.format||W.__readType!==R.type)&&(W.__readFormat=R.format,W.__readType=R.type,W.__formatReadable=L.textureFormatReadable(R.format),W.__typeReadable=L.textureTypeReadable(R.type)),W}this.readRenderTargetPixels=function(R,W,Q,J,$,Pt,Ot,Rt=0){if(!(R&&R.isWebGLRenderTarget)){oe("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ht=K.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Ot!==void 0&&(Ht=Ht[Ot]),Ht){A.bindFramebuffer(V.FRAMEBUFFER,Ht);try{let Zt=R.textures[Rt],ve=Zt.format,we=Zt.type;R.textures.length>1&&V.readBuffer(V.COLOR_ATTACHMENT0+Rt);let Wt=up(Zt);if(Wt.__formatReadable===!1){oe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Wt.__typeReadable===!1){oe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}W>=0&&W<=R.width-J&&Q>=0&&Q<=R.height-$&&V.readPixels(W,Q,J,$,Tt.convert(ve),Tt.convert(we),Pt)}finally{let Zt=O!==null?K.get(O).__webglFramebuffer:null;A.bindFramebuffer(V.FRAMEBUFFER,Zt)}}},this.readRenderTargetPixelsAsync=async function(R,W,Q,J,$,Pt,Ot,Rt=0){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ht=K.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Ot!==void 0&&(Ht=Ht[Ot]),Ht)if(W>=0&&W<=R.width-J&&Q>=0&&Q<=R.height-$){A.bindFramebuffer(V.FRAMEBUFFER,Ht);let Zt=R.textures[Rt],ve=Zt.format,we=Zt.type;R.textures.length>1&&V.readBuffer(V.COLOR_ATTACHMENT0+Rt);let Wt=up(Zt);if(Wt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Wt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let ze=V.createBuffer();V.bindBuffer(V.PIXEL_PACK_BUFFER,ze),V.bufferData(V.PIXEL_PACK_BUFFER,Pt.byteLength,V.STREAM_READ),V.readPixels(W,Q,J,$,Tt.convert(ve),Tt.convert(we),0),V.bindBuffer(V.PIXEL_PACK_BUFFER,null);let gn=O!==null?K.get(O).__webglFramebuffer:null;A.bindFramebuffer(V.FRAMEBUFFER,gn);let Je=V.fenceSync(V.SYNC_GPU_COMMANDS_COMPLETE,0);return V.flush(),await E0(V,Je,4),V.bindBuffer(V.PIXEL_PACK_BUFFER,ze),V.getBufferSubData(V.PIXEL_PACK_BUFFER,0,Pt),V.bindBuffer(V.PIXEL_PACK_BUFFER,null),V.deleteBuffer(ze),V.deleteSync(Je),Pt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(R,W=null,Q=0){let J=Math.pow(2,-Q),$=Math.floor(R.image.width*J),Pt=Math.floor(R.image.height*J),Ot=W!==null?W.x:0,Rt=W!==null?W.y:0;nt.setTexture2D(R,0),V.copyTexSubImage2D(V.TEXTURE_2D,Q,0,0,Ot,Rt,$,Pt),A.unbindTexture()},this.copyTextureToTexture=function(R,W,Q=null,J=null,$=0,Pt=0){let Ot,Rt,Ht,Zt,ve,we,Wt,ze,gn,Je=R.isCompressedTexture?R.mipmaps[Pt]:R.image;if(Q!==null)Ot=Q.max.x-Q.min.x,Rt=Q.max.y-Q.min.y,Ht=Q.isBox3?Q.max.z-Q.min.z:1,Zt=Q.min.x,ve=Q.min.y,we=Q.isBox3?Q.min.z:0;else{let un=Math.pow(2,-$);Ot=Math.floor(Je.width*un),Rt=Math.floor(Je.height*un),R.isDataArrayTexture?Ht=Je.depth:R.isData3DTexture?Ht=Math.floor(Je.depth*un):Ht=1,Zt=0,ve=0,we=0}J!==null?(Wt=J.x,ze=J.y,gn=J.z):(Wt=0,ze=0,gn=0);let Xe=Tt.convert(W.format),On=Tt.convert(W.type),Ft;W.isData3DTexture?(nt.setTexture3D(W,0),Ft=V.TEXTURE_3D):W.isDataArrayTexture||W.isCompressedArrayTexture?(nt.setTexture2DArray(W,0),Ft=V.TEXTURE_2D_ARRAY):(nt.setTexture2D(W,0),Ft=V.TEXTURE_2D),A.activeTexture(V.TEXTURE0),A.pixelStorei(V.UNPACK_FLIP_Y_WEBGL,W.flipY),A.pixelStorei(V.UNPACK_PREMULTIPLY_ALPHA_WEBGL,W.premultiplyAlpha),A.pixelStorei(V.UNPACK_ALIGNMENT,W.unpackAlignment);let Wn=A.getParameter(V.UNPACK_ROW_LENGTH),Ie=A.getParameter(V.UNPACK_IMAGE_HEIGHT),_i=A.getParameter(V.UNPACK_SKIP_PIXELS),es=A.getParameter(V.UNPACK_SKIP_ROWS),js=A.getParameter(V.UNPACK_SKIP_IMAGES);A.pixelStorei(V.UNPACK_ROW_LENGTH,Je.width),A.pixelStorei(V.UNPACK_IMAGE_HEIGHT,Je.height),A.pixelStorei(V.UNPACK_SKIP_PIXELS,Zt),A.pixelStorei(V.UNPACK_SKIP_ROWS,ve),A.pixelStorei(V.UNPACK_SKIP_IMAGES,we);let lo=R.isDataArrayTexture||R.isData3DTexture,We=W.isDataArrayTexture||W.isData3DTexture;if(R.isDepthTexture){let un=K.get(R),Js=K.get(W),Ye=K.get(un.__renderTarget),$s=K.get(Js.__renderTarget);A.bindFramebuffer(V.READ_FRAMEBUFFER,Ye.__webglFramebuffer),A.bindFramebuffer(V.DRAW_FRAMEBUFFER,$s.__webglFramebuffer);for(let co=0;co<Ht;co++)lo&&(V.framebufferTextureLayer(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,K.get(R).__webglTexture,$,we+co),V.framebufferTextureLayer(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,K.get(W).__webglTexture,Pt,gn+co)),V.blitFramebuffer(Zt,ve,Ot,Rt,Wt,ze,Ot,Rt,V.DEPTH_BUFFER_BIT,V.NEAREST);A.bindFramebuffer(V.READ_FRAMEBUFFER,null),A.bindFramebuffer(V.DRAW_FRAMEBUFFER,null)}else if($!==0||R.isRenderTargetTexture||K.has(R)){let un=K.get(R),Js=K.get(W);A.bindFramebuffer(V.READ_FRAMEBUFFER,I),A.bindFramebuffer(V.DRAW_FRAMEBUFFER,N);for(let Ye=0;Ye<Ht;Ye++)lo?V.framebufferTextureLayer(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,un.__webglTexture,$,we+Ye):V.framebufferTexture2D(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,un.__webglTexture,$),We?V.framebufferTextureLayer(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,Js.__webglTexture,Pt,gn+Ye):V.framebufferTexture2D(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,Js.__webglTexture,Pt),$!==0?V.blitFramebuffer(Zt,ve,Ot,Rt,Wt,ze,Ot,Rt,V.COLOR_BUFFER_BIT,V.NEAREST):We?V.copyTexSubImage3D(Ft,Pt,Wt,ze,gn+Ye,Zt,ve,Ot,Rt):V.copyTexSubImage2D(Ft,Pt,Wt,ze,Zt,ve,Ot,Rt);A.bindFramebuffer(V.READ_FRAMEBUFFER,null),A.bindFramebuffer(V.DRAW_FRAMEBUFFER,null)}else We?R.isDataTexture||R.isData3DTexture?V.texSubImage3D(Ft,Pt,Wt,ze,gn,Ot,Rt,Ht,Xe,On,Je.data):W.isCompressedArrayTexture?V.compressedTexSubImage3D(Ft,Pt,Wt,ze,gn,Ot,Rt,Ht,Xe,Je.data):V.texSubImage3D(Ft,Pt,Wt,ze,gn,Ot,Rt,Ht,Xe,On,Je):R.isDataTexture?V.texSubImage2D(V.TEXTURE_2D,Pt,Wt,ze,Ot,Rt,Xe,On,Je.data):R.isCompressedTexture?V.compressedTexSubImage2D(V.TEXTURE_2D,Pt,Wt,ze,Je.width,Je.height,Xe,Je.data):V.texSubImage2D(V.TEXTURE_2D,Pt,Wt,ze,Ot,Rt,Xe,On,Je);A.pixelStorei(V.UNPACK_ROW_LENGTH,Wn),A.pixelStorei(V.UNPACK_IMAGE_HEIGHT,Ie),A.pixelStorei(V.UNPACK_SKIP_PIXELS,_i),A.pixelStorei(V.UNPACK_SKIP_ROWS,es),A.pixelStorei(V.UNPACK_SKIP_IMAGES,js),Pt===0&&W.generateMipmaps&&V.generateMipmap(Ft),A.unbindTexture()},this.initRenderTarget=function(R){K.get(R).__webglFramebuffer===void 0&&nt.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?nt.setTextureCube(R,0):R.isData3DTexture?nt.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?nt.setTexture2DArray(R,0):nt.setTexture2D(R,0),A.unbindTexture()},this.resetState=function(){U=0,B=0,O=null,A.reset(),Nt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ui}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Ee._getDrawingBufferColorSpace(t),e.unpackColorSpace=Ee._getUnpackColorSpace()}};var pl=new k;function Ti(i,t,e,n,s,r){let o=2*Math.PI*s/4,a=Math.max(r-2*s,0),l=Math.PI/4;pl.copy(t),pl[n]=0,pl.normalize();let c=.5*o/(o+a),u=1-pl.angleTo(i)/l;return Math.sign(pl[e])===1?u*c:a/(o+a)+c+c*(1-u)}var Wr=class i extends ls{constructor(t=1,e=1,n=1,s=2,r=.1){let o=s*2+1;if(r=Math.min(t/2,e/2,n/2,r),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:t,height:e,depth:n,segments:s,radius:r},o===1)return;let a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;let l=new k,c=new k,u=new k(t,e,n).divideScalar(2).subScalar(r),h=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=h.length/6,x=new k,g=.5/o;for(let m=0,y=0;m<h.length;m+=3,y+=2)switch(l.fromArray(h,m),c.copy(l),c.x-=Math.sign(c.x)*g,c.y-=Math.sign(c.y)*g,c.z-=Math.sign(c.z)*g,c.normalize(),h[m+0]=u.x*Math.sign(l.x)+c.x*r,h[m+1]=u.y*Math.sign(l.y)+c.y*r,h[m+2]=u.z*Math.sign(l.z)+c.z*r,d[m+0]=c.x,d[m+1]=c.y,d[m+2]=c.z,Math.floor(m/p)){case 0:x.set(1,0,0),f[y+0]=Ti(x,c,"z","y",r,n),f[y+1]=1-Ti(x,c,"y","z",r,e);break;case 1:x.set(-1,0,0),f[y+0]=1-Ti(x,c,"z","y",r,n),f[y+1]=1-Ti(x,c,"y","z",r,e);break;case 2:x.set(0,1,0),f[y+0]=1-Ti(x,c,"x","z",r,t),f[y+1]=Ti(x,c,"z","x",r,n);break;case 3:x.set(0,-1,0),f[y+0]=1-Ti(x,c,"x","z",r,t),f[y+1]=1-Ti(x,c,"z","x",r,n);break;case 4:x.set(0,0,1),f[y+0]=1-Ti(x,c,"x","y",r,t),f[y+1]=1-Ti(x,c,"y","x",r,e);break;case 5:x.set(0,0,-1),f[y+0]=Ti(x,c,"x","y",r,t),f[y+1]=1-Ti(x,c,"y","x",r,e);break}}static fromJSON(t){return new i(t.width,t.height,t.depth,t.segments,t.radius)}};var tn=i=>document.querySelector(i),fa=tn("canvas"),gi=tn("dialog"),Gd=!!window.cove,H3=matchMedia("(prefers-reduced-motion:reduce)"),Dm=()=>({station:0,tide:2,seen:1,perfect:0,tones:0,bridge:!1,tunnel:!1,hidden:!1,final:!1,won:!1,weather:0,orders:[0,0,0],photos:{},best:null,run:null,skin:0,bell:!1,tag:!1,lang:/^zh/.test(navigator.language)?0:/^ja/.test(navigator.language)?1:2,assist:!0,motion:!H3.matches,music:!0,nature:!0,fx:!0,ride:0,paint:0,tip:0}),F=Dm(),aa=0,yr=!0,ru=!1,xr=!1,ql=!1,Qr=!1,El=!1,q=(i,t,e)=>[i,t,e][F.lang],dn=()=>q(["\u67E0\u6AAC\u5742","\u6F6E\u89C1\u53F0","\u7EE3\u7403\u5CAC","\u767D\u5E06\u6E2F","\u9CB8\u80CC\u6EE9","\u5915\u51EA\u706F\u5854"],["\u30EC\u30E2\u30F3\u5742","\u6F6E\u898B\u53F0","\u3042\u3058\u3055\u3044\u5CAC","\u767D\u5E06\u6E2F","\u9BE8\u306E\u6D5C","\u5915\u51EA\u706F\u53F0"],["Lemon Hill","Tide Point","Hydrangea Cape","Sail Harbor","Whale Beach","Dusk Light"]),Mr=()=>q(["\u4F4E\u6F6E","\u4E2D\u6F6E","\u9AD8\u6F6E"],["\u5E72\u6F6E","\u4E2D\u6F6E","\u6E80\u6F6E"],["Low","Mid","High"]),W3=()=>q(["\u6674\u663C","\u5915\u7167","\u84DD\u8C03\u591C","\u590F\u96E8"],["\u6674\u308C","\u5915\u713C\u3051","\u591C","\u590F\u306E\u96E8"],["Summer","Dusk","Night","Rain"]),dt=Math.PI,Fe=dt*2,ne=(i,t,e)=>Math.max(t,Math.min(i,e)),je=(i,t,e)=>i+(t-i)*e,Bn=i=>i*i*(3-2*i),tt=(...i)=>new k(...i),Ce=i=>new pe(i),Le=(i,t)=>!!(i&1<<t),Ad=i=>i.toString(2).split("1").length-1,Ss=712;function vt(){return Ss=Ss*16807%2147483647,Ss/2147483647}var um=[[0,0],[40,-119],[-24,-295],[114,-416],[180,-574],[49,-610]],en=i=>tt(um[i][0],0,um[i][1]),Hd=[[0,1,0],[1,2,2],[1,3,1],[2,3,-1],[3,4,0],[3,5,2]],Uu=i=>i<2||[!0,!0,F.bridge,F.tunnel,F.hidden,F.final][i],Cr=()=>Hd.map(([i,t,e],n)=>({a:i,b:t,t:e,i:n,to:i===F.station?t:i})).filter(i=>i.a===F.station||i.b===F.station),qs=i=>Uu(i.i)&&(i.t===-1||i.t===F.tide),Xt=0,Ed=0,xe="station",pn=0,Ws=1,He=2,De=null,Ut=null;var ji=0,Ci=.205,Ji=1,Ms=0,ws=0,Rr=tt(),Pn=null,X3=null,$n="",q3=0,Xi=[],ia=-1,Qe=0,me=null,la=0;var ca=0,Nm=-9,br=0,Gs=0,wn=null;var kt=()=>F.station,Y3=[[{sql:"CREATE TABLE railway (id INTEGER PRIMARY KEY, data TEXT NOT NULL, rev INTEGER NOT NULL)"}]];async function Um(){let i=await cove.sql.query("SELECT data,rev FROM railway WHERE id=1");if(i[0]){F={...Dm(),...JSON.parse(i[0].data)},aa=i[0].rev;for(let t of Object.values(F.photos)){if(t.ver===1&&t.station===1)for(let e of["eye","car","look"])t[e][0]+=25,t[e][2]+=23;t.ver===1&&t.station===0&&(t.eye=[-7.4,4.25,6.12],t.look=[-.71,2.06,0]),t.ver=2}}}async function Zi(){if(!(!Gd||!ql)){if(!yr||Qr){xr=!0;return}if(xr=!0,!ru){ru=!0;try{for(;xr&&yr;){xr=!1;let i=JSON.stringify(F);await cove.sql.transaction([{sql:"INSERT INTO railway(id,data,rev) VALUES(1,?,1) ON CONFLICT(id) DO UPDATE SET data=excluded.data,rev=rev+1 WHERE rev=?",params:[i,aa]}]);let t=(await cove.sql.query("SELECT rev,data FROM railway WHERE id=1"))[0];if(t?.rev!==aa+1||t?.data!==i){Qr=!0;break}aa++}}catch{El=!0,xr=!0}finally{ru=!1,Cl()}}}}function Cl(){let i=tn("#sync");i.hidden=yr&&!El&&!Qr,i.textContent=Qr?q("\u522B\u5904\u5DF2\u6709\u65B0\u8FDB\u5EA6 \xB7 \u70B9\u51FB\u91CD\u65B0\u8F7D\u5165","\u66F4\u65B0\u3042\u308A\u30FB\u518D\u8AAD\u8FBC","Saved elsewhere \xB7 Reload"):yr?q("\u4FDD\u5B58\u4E2D\u65AD \xB7 \u70B9\u51FB\u91CD\u8BD5","\u4FDD\u5B58\u3092\u518D\u8A66\u884C","Save interrupted \xB7 Retry"):q("\u8FDE\u63A5\u4E2D\u65AD \xB7 \u6682\u505C\u4FDD\u5B58","\u5207\u65AD\u4E2D\u30FB\u4FDD\u5B58\u505C\u6B62","Disconnected \xB7 Saving paused")}async function Fm(){if(!(!Gd||ru||!yr)){try{if(Qr){await Um(),Qr=El=xr=!1,Jl(),Cl();return}let i=(await cove.sql.query("SELECT rev,data FROM railway WHERE id=1"))[0];if((i?.rev||0)!==aa)if(i?.data===JSON.stringify(F))aa=i.rev,xr=!1;else{Qr=!0,Cl();return}El=!1,xr&&await Zi()}catch{El=!0}Cl()}}async function Z3(){Gd&&(await cove.ready,await cove.sql.migrate(Y3),await Um(),cove.ui.onContextChange(i=>{let t=!!i.phone&&i.connected===!1,e=yr;yr=!t,Cl(),!e&&yr&&Fm()}))}var ge,Pe,te,Rn,Rl,In,ea,fm;var Wd=[],Bm=[];var no=[],$i=[],Om=[],zm=[],j3=[];var Xd=[],Fu=[],It=(i,t=0,e=0,n=0)=>{let s=new qn;return i.add(s),s.position.set(t,e,n),s},gd=new Map;function km(i,t=!1){if(typeof i=="object")return i;let e=i+":"+t;if(gd.has(e))return gd.get(e);let n=Qi({color:i,shininess:t?75:8,specular:t?7758682:1250321});return gd.set(e,n),n}var Bu=new ls,J3=new ki(1,12,8),$3=new sn(1,1,1,16);function Ct(i,t,e,n=0,s=0,r=0){let o=new Un(t,km(e));return i.add(o),o.position.set(n,s,r),o.castShadow=o.receiveShadow=!0,o}function H(i,t,e,n,s,r,o,a,l=0){let c=Ct(i,l?new Wr(s,r,o,1,l):Bu,a,t,e,n);return l||c.scale.set(s,r,o),c}function Ge(i,t,e,n,s,r,o,a){let l=Ct(i,J3,a,t,e,n);return l.scale.set(s,r,o),l}function G(i,t,e,n,s,r,o,a="y"){let l=Ct(i,$3,o,t,e,n);return l.scale.set(s,r,s),a==="x"&&(l.rotation.z=dt/2),a==="z"&&(l.rotation.x=dt/2),l}var Ve=tt(0,1,0);function ue(i,t,e,n,s){let r=tt(...e).sub(tt(...t)),o=tt(...t).addScaledVector(r,.5),a=G(i,...o.toArray(),n,r.length(),s);return a.quaternion.setFromUnitVectors(Ve,r.normalize()),a}var qd=Qi({vertexColors:!0,shininess:9,specular:592399});function Vt(i){let t=[],e=[],n=[],s=[],r=tt(),o=tt(),a=new he;for(let c of[...i.children]){if(!c.isMesh||!c.material.isMeshPhongMaterial||c.material.map||c.material.transparent||c.material.shininess!==8||c.keep)continue;c.updateMatrix(),a.getNormalMatrix(c.matrix);let u=c.geometry,h=u.attributes,d=t.length/3,f=c.material.color;for(let p=0;p<h.position.count;p++)r.fromBufferAttribute(h.position,p).applyMatrix4(c.matrix),o.fromBufferAttribute(h.normal,p).applyMatrix3(a).normalize(),t.push(r.x,r.y,r.z),e.push(o.x,o.y,o.z),n.push(f.r,f.g,f.b);if(u.index)for(let p of u.index.array)s.push(p+d);else for(let p=0;p<h.position.count;p++)s.push(d+p);i.remove(c)}if(!t.length)return;let l=new Re;for(let[c,u]of[["position",t],["normal",e],["color",n]])l.setAttribute(c,new jt(u,3));return l.setIndex(s),Ct(i,l,qd)}function Xs(i){return new Qn({color:i})}function K3(i){let t=new En(i);return t.colorSpace=Xn,t.anisotropy=4,t.needsUpdate=!0,t}function dm(i,t,e,n,s,r,o,a=0){let l=Ct(i,new hs(s,r),o,t,e,n);return l.rotation.y=a,l}function Q3(i,t,e){let n=document.createElement("canvas");return n.width=i,n.height=t,e(n.getContext("2d"),i,t),K3(n)}function Vm(i,t,e,n,s,r=3,o=0,a=!1){let l=new Qn;H(i,t,e,n,r+.09,r*.26+.09,.11,9324848,.048).rotation.y=o,t+=.058*Math.sin(o),n+=.058*Math.cos(o);let c=dm(i,t,e,n,r,r*.26,l,o);c.castShadow=!1,dm(i,t-.116*Math.sin(o),e,n-.116*Math.cos(o),r,r*.26,l,o+dt).castShadow=!1;let u=()=>{l.map?.dispose(),l.map=Q3(512,132,(h,d,f)=>{h.fillStyle="#fff4d4",h.fillRect(0,0,d,f),h.fillStyle=a?"#c13722":"#0e615d",h.fillRect(0,103,d,29),h.fillStyle="#172e38",h.font="bold 58px system-ui",h.textAlign="center",h.fillText(s(),256,75,482)}),l.needsUpdate=!0};return Wd.push(u),u(),c}var ou,au,zs,lu,xl,Pl,Hi,ty=0,vl,Qh,tu=-1,Il,Ll,Os,qr,Dl,Gm,Hm,Cd,Cu,Mt={mirror:{value:null},reflected:{value:0},nested:{value:0},lightProj:{value:new Te},lightColor:{value:null},lightDepth:{value:null},peel:{value:0},firstZ:{value:null},nextZ:{value:null},nextRGB:{value:null},seaLevel:{value:-.44},phaseTime:{value:0},flux:{value:null},swell:{value:null},previous:{value:null},cut:{value:0},mood:{value:new Ze},lampDir:{value:tt(.65,.73,.26).normalize()},sunMood:{value:tt(1,.97,.86)},sunBase:{value:null},ztex:{value:null},through:{value:null},img:{value:null},bloom:{value:null},size:{value:new ht(1,1)},ab:{value:new ht(.055,850)},lensFactor:{value:new ht},inspect:{value:0},focus:{value:16}};function ey(){let i=()=>new fn(1,1,{depthTexture:new Bi(1,1,ni)});Pl=i(),Pl.setSize(1792,1792),ou=i(),zs=new Nn,zs.layers.set(6),zs.up.set(0,1,0),au=new fn(1,1,{depthBuffer:!0}),Hi=new Us(-21,21,21,-21,.1,172),Hi.layers.enable(4),lu=i(),xl=i();let t=new Bi(1,1,ni);Os=new fn(1,1,{depthTexture:t,samples:4}),qr=new fn(1,1,{depthBuffer:!0}),vl=new fn(1,1,{depthBuffer:!0}),Cu=new fn(1,1,{depthBuffer:!1}),Mt.sunBase.value=Os.texture,Mt.ztex.value=t,Mt.img.value=qr.texture,Mt.bloom.value=Cu.texture,Il=new Uo,Ll=new Us(-1,1,1,-1,.01,8),Ll.position.z=2;let e=(n,s=!1)=>new cn({uniforms:Mt,depthWrite:s,depthTest:s,depthFunc:Eo,vertexShader:"varying vec2 pos;void main(){pos=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:`varying vec2 pos;
    uniform vec2 size,ab;
    uniform vec4 mood;
    uniform float inspect,focus,cut;
    uniform sampler2D previous;
    uniform sampler2D sunBase,ztex,img,bloom;
    float z(vec2 uv){float dz=texture2D(ztex,uv).r;return ab.x*ab.y/(ab.y-(ab.y-ab.x)*dz);}
    `+n});Gm=e(`
 float cover(float diff,float radius){
   return clamp((diff-.018*radius)/(radius*.82),-.96,1.)*(1.-smoothstep(radius*1.4,radius*4.6,abs(diff)));
 }
 void main(){
   vec3 color=texture2D(sunBase,pos).rgb;
   float center=z(pos),ao=0.;
   bool studio=mood.w<.91;
   if(center<(studio?420.:84.)){
     vec2 ax=vec2(.318,.948);
     float slope=center/size.y*(studio?.51:1.);
     for(int k=0;k<8;k++){
       float stepSize=1.5+float(k)*1.49;
       vec2 off=ax*stepSize/size;
       float range=slope*stepSize;
       float a=cover(center-z(pos+off),range),b=cover(center-z(pos-off),range);
       ao+=max(0.,a+b);
       ax=mat2(-.737,-.676,.676,-.737)*ax;
     }
     color*=exp(-vec3(.066,.083,.086)*ao*(studio?.91:1.-smoothstep(31.,84.,center)));
   }
   gl_FragColor=vec4(color,1.);
   gl_FragDepth=texture2D(ztex,pos).r;
 }`,!0),Hm=e(`
 void main(){
   vec3 light=vec3(0.);
   for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
     vec3 s=texture2D(img,pos+vec2(float(i),float(j))*1.57/size).rgb;
     light+=s*smoothstep(.66,.976,max(s.r,max(s.g,s.b)))*(min(s.r,min(s.g,s.b))+.09);
   }
   gl_FragColor=vec4(light*(1./9.),1.);
 }`),Cd=e(`
 void main(){
   vec3 color=texture2D(img,pos).rgb;
   float center=z(pos);
   vec2 g=vec2(6.5)/size;
   vec3 glow=.24*texture2D(bloom,pos).rgb;
   for(int k=0;k<4;k++){
     float a=float(k)*1.570796;
     vec2 offset=vec2(cos(a),sin(a))*g;
     glow+=.125*texture2D(bloom,pos+offset).rgb;
     glow+=.065*texture2D(bloom,pos+offset*2.45).rgb;
   }
   if(inspect>.001){
     float blur=.84*inspect*smoothstep(max(.24,focus*.221),max(2.,focus*1.15),abs(center-focus));
     vec3 base=color;
     for(int i=0;i<8;i++){
       float j=float(i);
       vec2 o=vec2(cos(j*2.39996),sin(j*2.39996))*sqrt(j+.5)*1.26*blur/size;
       base+=texture2D(img,pos+o).rgb;
     }
     color=mix(color,base/9.,blur);
   }
   color+=glow*(.096+.389*mood.x+.042*mood.z);
   vec2 p=2.*pos-1.;
   color*=.997-(.064+.018*inspect)*dot(p,p);
   color=mix(vec3(dot(color,vec3(.2126,.7152,.0722))),color,mood.w<.91?1.022:1.091);
   color=clamp((color-.21)*1.067+.21,0.,1.);
   if(cut>.0001){
     vec2 q=pos-.5;
     vec3 last=texture2D(previous,.5+q*(.989+.011*cut)).rgb;
     color=mix(color,last,cut)+vec3(.059,.041,.021)*4.*cut*(1.-cut);
   }
   gl_FragColor=vec4(color,1.);
   #include <colorspace_fragment>
 }`),Dl=new Un(new hs(2,2),Cd),Il.add(Dl),Pe.traverse(n=>{n.isLight&&n.layers.enableAll(),n.isMesh&&n.material.transparent&&(n.layers.set(n===In?1:2),n.castShadow=!1,n.material.userData.resin&&(n.layers.set(5),n.layers.enable(4)),n===Jr&&n.layers.set(1)),n.isMesh&&n.material.userData.resin&&n.material.fog&&n.layers.enable(6)})}function ny(){Os||ey();let i=fa.width,t=fa.height;if(Os.width!==i||Os.height!==t){Os.samples=vr<9e5?0:Math.min(4,ge.capabilities.maxSamples),au.setSize(Math.max(1,Math.ceil(i*.466)),Math.max(1,Math.ceil(t*.466))),ou.setSize(i,t),lu.setSize(i,t),xl.setSize(i,t),Os.setSize(i,t),qr.setSize(i,t),Cu.setSize(Math.max(1,Math.ceil(i/5)),Math.max(1,Math.ceil(t/5))),Mt.size.value.set(i,t),Mt.through.value?.dispose();let a=Mt.through.value=new Ua(i,t);a.magFilter=a.minFilter=_n,vl.setSize(i,t),Mt.previous.value=null,tu=-1,Qh=void 0}let e=me?"photo":qt?"detail"+qt.id:xe==="walk"?"walk":Qe?"show":Mu?"cut":pn;if(F.motion&&Qh!==void 0&&Qh!==e){let a=qr;qr=vl,vl=a,Mt.img.value=qr.texture,Mt.previous.value=vl.texture,tu=Xt}Qh=e,Mt.cut.value=F.motion&&tu>0?1-Bn(ne((Xt-tu)/.314,0,1)):0,Mt.mood.value.set(Cn,qi,pi,qt?.id===5?.81:1),Mt.lampDir.value.copy(Pd).normalize(),Mt.sunMood.value.copy(tt(Rn.color.r,Rn.color.g,Rn.color.b)),Mt.lensFactor.value.set(te.projectionMatrix.elements[0],te.projectionMatrix.elements[5]);let n=ge.shadowMap.autoUpdate;te.layers.set(0),Mt.seaLevel.value=In.position.y,Mt.phaseTime.value=Xt,Mt.nextRGB.value=Mt.firstZ.value=Mt.nextZ.value=null;let s=qt?.id===5,r=vr>765e3,o=r||!!qt;if(Mt.nested.value=Number(o),s||!Mt.lightDepth.value||vr>81e4||Ut||me||De||++ty%3===0){Mt.lightDepth.value=Mt.lightColor.value=null,Mt.peel.value=-1;let a=s?55:21;Hi.right!==a&&(Object.assign(Hi,{left:-a,right:a,bottom:-a,top:a}),Hi.updateProjectionMatrix());let l=s?ii.position:Rn.target.position;Hi.position.copy(l).addScaledVector(Mt.lampDir.value,81),Hi.lookAt(l),Hi.updateMatrixWorld(),Mt.lightProj.value.multiplyMatrices(Hi.projectionMatrix,Hi.matrixWorldInverse);for(let c of ks.values())c.depthWrite=!0;ge.setRenderTarget(Pl),ge.render(Pe,Hi);for(let c of ks.values())c.depthWrite=!1;Mt.lightColor.value=Pl.texture,Mt.lightDepth.value=Pl.depthTexture}if(Mt.reflected.value=0,s||r&&te.position.y>In.position.y+.14&&!Vu()){let a=te.getWorldDirection(tt());a.y=-a.y,zs.position.copy(te.position),zs.position.y=2*In.position.y-te.position.y,zs.lookAt(a.add(zs.position)),zs.projectionMatrix.copy(te.projectionMatrix),Mt.peel.value=-2;for(let c of ks.values())c.depthWrite=!0;let l=ge.getClearAlpha();ge.setClearAlpha(0),ge.setRenderTarget(au),ge.render(Pe,zs),ge.setClearAlpha(l);for(let c of ks.values())c.depthWrite=!1;Mt.mirror.value=au.texture,Mt.reflected.value=1}if(Mt.peel.value=0,ge.setRenderTarget(lu),ge.render(Pe,te),ge.shadowMap.autoUpdate=!1,Mt.firstZ.value=lu.depthTexture,Mt.peel.value=1,ge.setRenderTarget(xl),ge.render(Pe,te),Mt.nextZ.value=xl.depthTexture,Mt.nextRGB.value=xl.texture,Mt.peel.value=2,ge.setRenderTarget(Os),ge.render(Pe,te),o){Mt.peel.value=0,te.layers.set(5);for(let a of ks.values())a.depthWrite=!0;ge.setRenderTarget(ou),ge.render(Pe,te);for(let a of ks.values())a.depthWrite=!1;Mt.firstZ.value=ou.depthTexture}Dl.material=Gm,ge.setRenderTarget(qr),ge.render(Il,Ll),ge.autoClear=!1,te.layers.set(1),ge.render(Pe,te),ge.copyFramebufferToTexture(Mt.through.value),Mt.peel.value=3,Mt.nextZ.value=Os.depthTexture,Mt.nextRGB.value=Mt.through.value,te.layers.set(5),ge.render(Pe,te),o&&(ge.copyFramebufferToTexture(Mt.through.value),Mt.peel.value=4,ge.render(Pe,te)),te.layers.set(2),ge.render(Pe,te),te.layers.set(0),ge.shadowMap.autoUpdate=n,ge.autoClear=!0,ge.setRenderTarget(Cu),Dl.material=Hm,ge.render(Il,Ll),ge.setRenderTarget(null),Dl.material=Cd,ge.render(Il,Ll)}async function iy(){let i=new $a().setCrossOrigin("anonymous");await Promise.all(["flux","swell"].map(async t=>{let e=await i.loadAsync(t+".webp");e.flipY=!1,e.minFilter=e.magFilter=_n,e.generateMipmaps=!1,Mt[t].value=e}))}var Ou=`
 uniform highp sampler2D flux;
 vec3 facet(sampler2D field, vec2 p,float tm){
  vec2 uv=(4.+504.*fract(p))*(1./512.);
  float f=mod(tm*12.,64.),a=floor(f),b=mod(a+1.,64.);
  vec2 s=vec2(mod(a,8.),floor(a*.125));
  vec2 t=vec2(mod(b,8.),floor(b*.125));
  vec3 v=texture2D(field,(s+uv)*.125).rgb;
  vec3 w=texture2D(field,(t+uv)*.125).rgb;
  return mix(v,w,fract(f));
 }
 vec3 opticsNet(vec2 p,float tm){vec3 a=facet(flux,p,tm)*2.551;return a*a;}
`,sy=`
 uniform vec4 mood;
 uniform vec2 size,ab;
 uniform vec3 lampDir,sunMood;
 uniform float phaseTime,seaLevel,peel,nested;
 uniform highp sampler2D firstZ,nextZ,nextRGB,lightColor,lightDepth;
 uniform mat4 lightProj;
 vec3 filteredSun(vec3 p,vec3 normal){
   vec3 h=(lightProj*vec4(p+normal*.022,1.)).xyz*.5+.5;
   vec2 u=h.xy;
   float fade=smoothstep(.0,.085,min(min(u.x,u.y),min(1.-u.x,1.-u.y)));
   if(fade<=.001||mood.w<.1)return vec3(1.);
   float gap=(h.z-texture2D(lightDepth,u).r)*171.9;
   float penumbra=.000427+(mood.w<.91?.00028:.00047)*min(5.,max(gap,0.));
   vec2 ph=vec2(.583,.493);
   vec3 sum=vec3(0.);
   for(int j=0;j<7;j++){
     vec2 q=u+ph*penumbra;
     float z=(h.z-texture2D(lightDepth,q).r)*171.9;
     vec3 hue=texture2D(lightColor,q).rgb;
     float occ=smoothstep(.026,.09+.077*penumbra*497.,z);
     sum+=mix(vec3(1.),vec3(.158,.194,.276)+pow(hue,vec3(.763))*.493,occ);
     ph=mat2(-.822,.747,-.747,-.822)*ph;
   }
   return mix(vec3(1.),sum/7.,fade*(1.-mood.y*.736));
 }
 float glassDist(float v){return ab.x*ab.y/(ab.y-v*(ab.y-ab.x));}
 float softLine(float x,float radius){
    float edge=max(.004,fwidth(x)*.68);
    return 1.-smoothstep(radius-edge,radius+edge,abs(x));
 }
 vec3 reflectionSource(vec3 r,float sunpack){
   float b=clamp(r.y*.5+.5,.0,1.);
   vec3 hemi=mix(vec3(.061,.39,.403),vec3(.51,.828,.995),smoothstep(.25,.73,b));
   hemi=mix(hemi,vec3(.14,.455,1.),smoothstep(.7,.98,b));
   hemi=mix(hemi,vec3(1.,.384,.096),mood.z*.66);
   hemi=mix(hemi,vec3(.045,.113,.267),mood.x*.92);
   float horizon=softLine(r.y-.015,.016)+.33*softLine(r.y-.07,.03);
   float u=dot(r,vec3(.218,.911,.139));
   float v=dot(r,vec3(-.556,.724,.388));
   float opening=smoothstep(.21,.52,abs(r.z+.48*r.x));
   float box1=opening*(softLine(u-.602,.029)+.62*softLine(u-.537,.007)+.189*softLine(u-.667,.059));
   float box2=smoothstep(-.6,.7,-r.x)*(softLine(v-.662,.046)+.42*softLine(v-.564,.013));
   float glow=pow(sunpack,34.)*.58+pow(sunpack,306.)*9.;
   float fill=pow(max(.0,dot(r,normalize(vec3(-.44,.52,.68)))),82.)*2.6;
   vec3 windows=vec3(.85,.97,1.)*(.612*horizon+1.96*box1+2.67*box2+fill);
   return hemi+(windows+sunMood*glow)*(1.-mood.x*.78-mood.y*.49);
 }
`+Ou,ry=`
 vec3 item=diffuseColor.rgb;
 vec3 Vw=normalize(vViewPosition);
 vec3 Nw=inverseTransformDirection(normal,viewMatrix);
 vec3 Rw=inverseTransformDirection(reflect(-Vw,normal),viewMatrix);
 vec3 worldP=cameraPosition-(vViewPosition*mat3(viewMatrix));
 float nv=clamp(dot(normal,Vw),0.,1.);
 float rim=1.-nv;
 float fres=.039+.961*pow(rim,4.37);
 float sunpack=max(0.,dot(Rw,lampDir));
 vec3 ambient=reflectionSource(Rw,sunpack);
 float farFade=mood.w<.91?1.:1.-smoothstep(37.,162.,vViewPosition.z);
 vec3 shadowDye=filteredSun(worldP,Nw);
 float shade=clamp(dot(shadowDye,vec3(.299,.587,.114)),.11,1.);
 float radiance=1.-mood.x*.796-mood.y*.39;
 vec3 dye=pow(max(item,vec3(.0002)),vec3(.555));
 float peak=max(dye.r,max(dye.g,dye.b));
 float richness=peak-min(dye.r,min(dye.g,dye.b));
 vec3 acrylic=mix(dye,dye/max(.09,peak),.334);
 float sideLight=smoothstep(-.59,1.,dot(Nw,lampDir));
 vec3 illumination=(.086+.189*sideLight)*mix(vec3(1.),sunMood,.71)*radiance;
 vec3 litBody=mix(outgoingLight*.8,item*illumination,.39);
 if(peel>=2.&&mood.w>.1){
   vec2 st=gl_FragCoord.xy/size;
   float behind=glassDist(texture2D(nextZ,st).r);
   float gap=max(.001,behind-vViewPosition.z);
   float depthMask=smoothstep(.0,.19,gap);
   float shell=step(2.5,peel);
   float load=mix(.285,diffuseColor.a,shell);
   float windowPane=1.-smoothstep(.091,.17,load);
   float path=mix(.13+.38*min(gap,1.28),.026+.735*load,shell);
   vec3 bend=refract(-Vw,normal,1./1.492);
   float cosine=max(.18,abs(dot(normal,bend)));
   path*=min(1.34,1./cosine);
   vec2 offset=(bend.xy+Vw.xy)*path*size.y/(size*max(.71,vViewPosition.z))*.86;
   offset*=mix(1.,.067,windowPane);
   vec2 source=clamp(st+offset,.001,.999);
   if(texture2D(nextZ,source).r<gl_FragCoord.z-.000001)source=st;
   vec3 thru=texture2D(nextRGB,source).rgb;
   vec2 split=(source-st)*(.036+.04*rim);
   split/=max(1.,length(split*size)*.574);
   thru.r=texture2D(nextRGB,source+split).r;
   thru.b=texture2D(nextRGB,source-split).b;
   vec3 behindP=cameraPosition+(worldP-cameraPosition)*(min(behind,320.)/max(.01,vViewPosition.z));
   if(shell<.5&&behindP.y<seaLevel&&mood.w>.91){
     float marine=smoothstep(.0,2.9,seaLevel-behindP.y);
     thru=mix(thru,vec3(.027,.518,.714)*radiance,.84*marine);
   }
   vec3 ink=clamp(acrylic*1.13-vec3(.038),.006,1.);
   float pigment=.77+2.44*load+.563*rim+.264*path;
   pigment*=mix(1.,.21,windowPane);
   vec3 filterLight=exp(-(1.-ink)*pigment*1.55);
   vec3 inside=thru*filterLight*(.813+.118*shell);
   float brightEdge=pow(max(dot(Nw,normalize(vec3(.88,.57,.35))),.0),110.);
   inside+=.11*brightEdge*acrylic*shade;
   vec3 colored=inside+item*illumination*(.72+.52*rim)+acrylic*.047*radiance;
   float edgeLine=pow(1.-abs(nv-.26),10.);
   vec3 internal=acrylic*(.317*edgeLine+.087*rim)*radiance;
   // Reflected light at the second interface picks up the dye on the
   // return path. This line moves with the viewer along a rounded edge.
   vec3 bounce=reflect(bend,-normal)*mat3(viewMatrix);
   float ribbon=softLine(dot(bounce,normalize(vec3(.628,.823,-.306)))-.646,.018);
   float gate=smoothstep(.08,.37,rim)*(1.-smoothstep(.48,.94,rim));
   internal+=ribbon*gate*filterLight*radiance*(.183+.253*shell)*(1.-windowPane);
   internal+=.064*acrylic*rim*farFade*max(.0,dot(-Nw,lampDir));
   float strength=mix((.259+.519*depthMask)*smoothstep(.041,.44,peak),.979,shell)*(.52+.48*farFade);
   if(windowPane>.01){
     colored=mix(colored,thru*vec3(.724,.882,.93)+vec3(.004,.024,.034)*radiance,windowPane);
     internal*=1.-windowPane*.82;
   }
   litBody=mix(litBody,colored,strength)+internal;
   if(shell>.5)diffuseColor.a=mix(.958,.813,windowPane);
 }else{
   litBody+=acrylic*(.09+.19*rim)*radiance;
 }
 float day=1.-mood.x*.76-mood.y*.37;
 vec3 face=(litBody+item*.017*day)*mix(shadowDye,vec3(1.),.165);
 float surface=max(.04,smoothstep(.041,.33,peak));
 float gain=(.985+.208*richness)*(.2+.8*surface);
 face=mix(face,ambient,clamp(fres*gain,.0,.95)*farFade);
 face+=vec3(.67,.907,1.)*pow(rim,6.)*.463*day*farFade;
 face+=.098*max(ambient-vec3(.86),vec3(.0))*surface*farFade;
 face+=sunMood*pow(sunpack,827.)*radiance*shade;
 if(peel>2.5&&diffuseColor.a>.9){
   float sunstrip=Rw.y+.245*Rw.z-.148*Rw.x+.013*sin(phaseTime*.74);
   float streak=softLine(sunstrip-.631,.012)*.63+softLine(sunstrip-.595,.004)*.87;
   float angle=smoothstep(-.34,.22,Nw.y)*smoothstep(.21,.605,abs(Rw.z));
   face+=sunMood*streak*angle*shade*.827;
   face+=.061*item*pow(1.-nv,.442)*day;
 }
 face=mix(face,face*mix(vec3(.96),.533+.467*dye,.63),smoothstep(.08,.7,richness)*farFade);
 if((vViewPosition.z<40.||mood.w<.91)&&worldP.y<4.9&&mood.w>.2){
   vec3 fluxRGB=opticsNet(worldP.xz*.196+worldP.y*vec2(.104,.06),phaseTime);
   float beam=max(.0,fluxRGB.g-1.12)+.38*max(.0,fluxRGB.b-1.);
   float wash=(1.-smoothstep(.14,4.9,worldP.y))*farFade*day;
   face+=(acrylic*.086+vec3(.017,.037,.029))*beam*wash;
 }
 if(peel>2.5&&vViewPosition.z>248.&&mood.w>.99){
    vec3 sugar=mix(vec3(.94,.969,1.),vec3(.63,.843,1.),smoothstep(0.,.57,1.-item.r));
    vec3 baseSky=texture2D(nextRGB,gl_FragCoord.xy/size).rgb;
    float edge=1.-abs(dot(normal,Vw));
    float peak=smoothstep(8.,72.,worldP.y);
    vec3 pearl=mix(vec3(.397,.626,.953),sugar,peak);
    vec3 bright=mix(pearl,vec3(1.,.517,.238),mood.z);
    bright=mix(bright,vec3(.083,.11,.276),mood.x);
    bright=mix(bright,vec3(.387,.507,.655),mood.y);
    float light=smoothstep(-.4,.7,Nw.y);
    float glint=softLine(dot(Rw,vec3(.731,.212,.949))-.653,.016);
    float shine=.32*glint+.09*softLine(dot(Rw,vec3(.731,.212,.949))-.681,.066);
    face=mix(baseSky,bright,.59+.26*peak)*(.682+.394*light)+radiance*shine;
    face+=vec3(1.,.957,.724)*radiance*pow(edge,1.28)*.725;
    face+=radiance*.132*pow(max(dot(Nw,lampDir),.0),4.);
    diffuseColor.a=.593+.351*edge+.138*peak;
 }
 if(mood.w>.6&&mood.w<.9){
    face*=.761+.326*mood.x;
    face+=.052*acrylic*max(.0,Nw.y)*mood.x;
    face+=totalEmissiveRadiance*.77;
 }
 outgoingLight=face;
`;function Qi(i){let t=new Go(i);return t.userData.resin=!0,t.onBeforeCompile=e=>{for(let n of["size","ab","mood","sunMood","lampDir","peel","nested","phaseTime","seaLevel","firstZ","nextZ","nextRGB","flux","lightProj","lightColor","lightDepth"])e.uniforms[n]=Mt[n];e.fragmentShader=sy+e.fragmentShader.replace("#include <clipping_planes_fragment>",`
     #include <clipping_planes_fragment>
     if(mood.w>.01){
       if(peel>=-.5&&peel<.5){gl_FragColor=vec4(0.,0.,0.,1.);return;}
       if(nested>.5&&peel>2.5){
         float first=texture2D(firstZ,gl_FragCoord.xy/size).r;
         bool nearest=gl_FragCoord.z<=first+.00000005;
         if((peel>3.5)!=nearest)discard;
       }
       if(peel>.5&&peel<1.5){
         float front=texture2D(firstZ,gl_FragCoord.xy/size).r;
         if(gl_FragCoord.z<=front+max(.00000019,(1.-front)*.00076))discard;
       }
     }
   `).replace("#include <color_fragment>",`#include <color_fragment>
    if(peel<-1.5){
       vec3 sourceP=cameraPosition-(vViewPosition*mat3(viewMatrix));
       if(sourceP.y<seaLevel-.023)discard;
       vec3 tangentN=inverseTransformDirection(normalize(vNormal),viewMatrix);
       float diffuse=.41+.49*max(0.,dot(tangentN,lampDir));
       vec3 paint=diffuseColor.rgb*diffuse*sunMood*(1.-mood.x*.78-mood.y*.44);
       gl_FragColor=vec4(paint+.024,1.);return;
    }
    if(peel<-.5){gl_FragColor=vec4(diffuseColor.rgb,1.);return;}
   `).replace("#include <opaque_fragment>",ry+`
#include <opaque_fragment>`)},t}var ks=new Map;function be(i,t=.23){let e=i+":"+t;if(!ks.has(e)){let n=Qi({color:i,transparent:!0,depthWrite:!1,opacity:t,specular:14675967,shininess:116});ks.set(e,n)}return ks.get(e)}var si=new ki(1,8,5),Wm=new ki(1,18,12),xd=new Map;function le(i,t,e,n,s,r,o,a,l=.09){let c=[s,r,o,l].join(",");return xd.has(c)||xd.set(c,new Wr(s,r,o,2,Math.min(l,s*.49,r*.49,o*.49))),Ct(i,xd.get(c),a,t,e,n)}function Ue(i,t,e,n,s,r,o,a){let l=Ct(i,Wm,a,t,e,n);return l.scale.set(s,r,o),l}function oy(i,t,e,n,s,r,o,a){let l=Ct(i,da,a,t,e,n);return l.scale.set(s,r,o),l.rotation.order="YXZ",l.rotation.set(vt()*.3,vt()*6,.12-vt()*.24),l}var da=(()=>{let i=new Za(1,1),t=i.attributes.position,e=i.attributes.normal;for(let s=0;s<t.count;s++){let r=tt().fromBufferAttribute(t,s),o=tt().fromBufferAttribute(e,s),a=1+.095*Math.sin(r.x*8+r.z*9+r.y*4);r.multiplyScalar(a),t.setXYZ(s,r.x,r.y,r.z),o.lerp(r,.09).normalize(),e.setXYZ(s,o.x,o.y,o.z)}let n=e.clone();i.computeVertexNormals();for(let s=0;s<t.count;s++){let r=tt().fromBufferAttribute(e,s).lerp(tt().fromBufferAttribute(n,s),.75).normalize();e.setXYZ(s,r.x,r.y,r.z)}return i})(),ay=new Qn({transparent:!0,color:1385030,vertexColors:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),ly=(()=>{let i=new Re,t=[],e=[],n=[];for(let s=0;s<=3;s++)for(let r=0;r<24;r++){let o=[0,.42,.71,1][s],a=r*Fe/24;if(t.push(Math.sin(a)*o,0,Math.cos(a)*o),e.push(1,1,1,[.56,.34,.116,0][s]),s){let l=(s-1)*24+r,c=(s-1)*24+(r+1)%24;n.push(l,l+24,c,c,l+24,c+24)}}return i.setIndex(n),i.setAttribute("position",new jt(t,3)),i.setAttribute("color",new jt(e,4)),i})();function Yl(i,t,e,n,s,r){let o=Ct(i,ly,ay,t,e,n);return o.castShadow=o.receiveShadow=!1,o.scale.set(s,1,r),o}function jn(i,t,e,n,s,r,o,a,l,c=0,u=0,h=0){let d=new Ke;d.scale.set(r,o,a),d.position.set(e,n,s),d.rotation.set(c,u,h),d.updateMatrix();let f=i.userData.pieces??=new Map;f.has(t)||f.set(t,[]),f.get(t).push([d.matrix,l])}var Xm=Qi({color:16777215,shininess:30,specular:1448481});function Zl(i){for(let[t,e]of i.userData.pieces||[]){let n=new ti(t,Xm,e.length);e.forEach(([s,r],o)=>{n.setMatrixAt(o,s),n.setColorAt(o,Ce(r))}),n.castShadow=n.receiveShadow=!0,i.add(n)}delete i.userData.pieces}var Ki=[0,1,2].map(i=>{let t=[[[-.94,.18],[-.53,.88],[.51,.79],[.98,.17],[.82,-.61],[.16,-.84],[-.72,-.68]],[[-.98,.47],[-.61,.78],[.15,.64],[.83,.31],[.64,-.69],[-.08,-.92],[-.89,-.6]],[[-.8,.08],[-.76,.71],[.33,.94],[.91,.12],[.55,-.92],[-.46,-.77]]][i],e=[];for(let h=0;h<t.length;h++){let d=t[h];for(let f of[-1,1]){let p=t[(h+f+t.length)%t.length];e.push([je(d[0],p[0],.078),je(d[1],p[1],.078)])}}let n=e.length,s=[],r=[];function o(h,d,f,p){let x=s.length/3;for(let g=0;g<n;g++){let[m,y]=e[g],M=(.193*m-.097*y+.068*Math.sin(y*3.4+i))*(i===1?-1:1);if(s.push(m*d+f,h+M*p,y*d+.082*h),x){let _=x+g,b=x+(g+1)%n;r.push(_-n,b-n,_,_,b-n,b)}}}o(-1,.92,0,0),o(-.72,1,0,.3),o(.374,.932,.034,.89),o(.468,.931,.044,.9),o(.479,.911,.046,.9),o(.72,.824,.111,1),o(.784,.749,.13,1);for(let h=0;h<n;h++){let d=(h+1)%n;r.push(6*n+h,6*n+d,7*n,d,h,7*n+1)}s.push(.13,.787,.066,0,-1,0);let a=new Re;a.setAttribute("position",new jt(s,3)),a.setIndex(r),a.computeVertexNormals();let l=a.toNonIndexed(),c=l.attributes.normal,u=c.clone();l.computeVertexNormals();for(let h=0;h<c.count;h++){let d=tt().fromBufferAttribute(c,h).lerp(tt().fromBufferAttribute(u,h),.28).normalize();c.setXYZ(h,d.x,d.y,d.z)}return l});function Mn(i,t,e,n,s,r,o=0){(i.userData.trees??=[]).push({j:t,x:e,y:n,z:s,h:r,a:o})}var vd=new Map;function pm(i,t){let e=i+(t?8:0);if(vd.has(e))return vd.get(e);let n=[],s=[],r=[],o=[],a=[],l=(M,_,b=0)=>tt(Math.cos(M)*_,b,Math.sin(M)*_),c=(M,_,b)=>(n.push(M.x,M.y,M.z),s.push(_.r,_.g,_.b),b?o.push(b.x,b.y,b.z):o.push(0,0,0),n.length/3-1);function u(M,_,b=0){let S;for(let[w,v,T,E,C,P=0]of _){let D=[];for(let I=0;I<M;I++){if(!v&&I){D.push(D[0]);continue}let N=I*Fe/M+P,U=v?w.clone().addScaledVector(v,Math.cos(N)).addScaledVector(T,Math.sin(N)):w,B=c(U,E,C),O=v&&b&&!t?c(U,E,C):B;B!==O&&a.push([B,O,(1-b)*.5]),D.push([B,O])}if(S)for(let I=0;I<M;I++){let N=(I+1)%M,U=S[I][1],B=S[N][0],O=D[I][1],z=D[N][0];U!==B&&r.push(U,B,O),O!==z&&r.push(B,z,O)}S=D}}function h(M,_,b,S=6){let w=Ce(b),v=[[M[0],null,null,w]],T=tt(1,0,0);for(let E=0;E<M.length;E++){let C=M[Math.min(E+1,M.length-1)].clone().sub(M[Math.max(E-1,0)]).normalize();Math.abs(C.dot(T))>.995&&(T=tt(0,0,1));let P=C.clone().cross(T).normalize();T=P.clone().cross(C).normalize(),v.push([M[E],T.clone().multiplyScalar(_[E]),P.multiplyScalar(_[E]),w.clone().multiplyScalar(.76+.35*E/M.length)])}v.push([M[M.length-1],null,null,w]),u(S,v,S>5?.27:0)}function d(M,_,b,S,w,v,T=0,E=8){let C=Ce(w),P=Ce(v),D=l(T,_),I=l(T-dt/2,S),N=(B,O,z)=>[M.clone().addScaledVector(Ve,b*B),D.clone().multiplyScalar(O),I.clone().multiplyScalar(O),z],U=C.clone().lerp(P,.36);u(E,[[M.clone().addScaledVector(Ve,-b*.73),null,null,C],N(-.25,.86,C),N(.14,1,U),N(.69,.72,P),[M.clone().addScaledVector(Ve,b),null,null,P]],.47)}function f(M,_,b,S,w,v,T,E=!1){let C=w.clone().cross(_).normalize(),P=_.clone().cross(C).normalize(),D=Ce(v),I=Ce(T),N=(O,z)=>M.clone().addScaledVector(_,b*O).addScaledVector(P,S*z),U=O=>P.clone().multiplyScalar(O*O*Math.min(.026,b*(E?.057:.076))),B=(O,z,Y,j)=>[N(O,Y),C.clone().multiplyScalar(S*z),P.clone().multiplyScalar(S*(E?.39:.36)*z),j,U(O)];u(E?5:6,[[M,null,null,D],B(E?.43:.32,E?.73:.88,E?.012:.26,D.clone().lerp(I,.22)),B(E?.76:.63,1,E?.26:.48,D.clone().lerp(I,.83)),[N(1,E?.67:-.05),null,null,I,U(1)]],E?.36:.28)}if(i<4){let M=i===2,_=i===1?[353614,497772,4441720,12315474]:[22375,35458,1097629,10413920],b=M?11627311:9982776,S=M?.04:.089,w=[tt(0,-.039,0),tt(.01,.06,0),tt(-S,.254,.02),tt(.37*S,.425,-.034),tt(1.11*S,.588,.018),tt(-.39*S,.748,.031),tt(.044,.906,-.009)];if(h(w,[.073,.05,.041,.031,.024,.017,.01],b,t?4:9),!t)for(let T=0;T<4;T++){let E=T*2.4;h([l(E,.139,-.019),l(E,.059,.028),w[1]],[.012,.028,.035],b)}let v=M?6:7;for(let T=0;T<v;T++){let E=T*2.396+i*.45,C=T/(v-1),P=(M?.225:.347)*(1-C*.53),D=T===v-1,I=M?.484+.387*C:.385+.513*C,N=D?w[6]:l(E,P,I),U=M?.169:.203-.047*C;if(!D){let B=w[2+Math.floor(C*3.8)],O=B.clone().lerp(N,.62).add(l(E+1.57,.034,-.046));h([B,O,N],[.022,.014,.009],b,t?4:6)}if(M){if(t){d(N,U*1.15,.133,U,1278007,10084143,E,6);continue}for(let B=0;B<8;B++){let O=B*2.4+E,z=l(O,1,.48+Math.sin(B*1.77)*.69).normalize();f(N,z,.183+.032*Math.sin(B),.052,Ve,554291,B%3?8838185:13036864)}for(let B=0;B<3;B++){let O=E+(B-1)*1.199,z=N.clone().add(l(O,.192,.011-.045*(B%2))),Y=l(O,.22,-1).normalize(),j=l(O+dt/2,.042),ct=Y.clone().cross(j),ft=tt(.092,0,.044),Dt=(et,st,xt,Kt=0)=>[z.clone().addScaledVector(Y,et),j.clone().multiplyScalar(st),ct.clone().multiplyScalar(st),Ce(xt),ft.clone().multiplyScalar(et),Kt];u(10,[[z,null,null,Ce(16775318)],Dt(.014,.68,16771656),Dt(.036,.95,16767754,.12),Dt(.06,1,16763652,.12),Dt(.086,.74,16757001),Dt(.1,.32,16751112),[z.clone().addScaledVector(Y,.114),null,null,Ce(16763684),ft.multiplyScalar(.114)]],.38);let Gt=z.clone().add(l(O,-.026,.031)),Bt=N.clone().lerp(Gt,.55).addScaledVector(Ve,.018);h([N,Bt,Gt,z.clone().addScaledVector(Y,.006)],[.012,.009,.008,.01],6722598,5),f(Bt,l(O-.71,1,.53).normalize(),.145,.045,Ve,32822,7854134),f(Gt,l(O+1.16,.99,.16).normalize(),.11,.036,Ve,3246116,11922475),f(z,l(O-.85,1,.23).normalize(),.065,.024,Ve,2131011,6407226)}}else{if(t){d(N,U*1.15,U*.44,U,_[0],_[2],E,6);continue}d(N,U*.81,U*.385,U*.63,_[0],_[2],E,9);for(let B=0;B<5;B++){let O=E+B*Fe/5,z=U*(.88+.105*Math.cos(3.4*B)),Y=N.clone().add(l(O,z,U*(.066+.18*Math.sin(B*1.95))));h([N,Y],[U*.066,U*.042],b,4),d(Y,U*.56,U*.303,U*.371,_[1],B%2?_[2]:6409304,O,7);for(let j=0;j<2;j++){let ct=O-.36+.67*j,ft=l(ct,1,.36+.52*j).normalize(),Dt=Y.clone().add(l(ct,U*.158,U*.116));f(Dt,ft,U*(j?.677:.599),U*.152,Ve,_[1],B%2?_[3]:8120454)}}d(N.clone().addScaledVector(Ve,U*.284),U*.482,U*.368,U*.435,_[1],_[3],E,7)}}}else if(i<6){let M=i===4?[4400046,5659896,9152255,13433599]:[9186732,14109391,16747472,16768747],_=tt(0,.09,0);if(t)d(_,.309,.186,.308,22604,496741,0,8);else{h([tt(0,-.03,0),_,tt(0,.231,0)],[.053,.048,.025],1478228,5);for(let b=0;b<12;b++){let S=b*2.398;f(tt(0,.073+b%2*.127,0),l(S,1,b%2?.56:.203).normalize(),b%2?.492:.545,.137,Ve,25949,b%3?1824649:7723886)}}for(let b=0;b<4;b++){let S=l(b*Fe/3,b===3?.01:.253,b===3?.723:.436+.047*Math.sin(b*2.32));if(t){d(S,.222,.21,.222,M[0],M[1],0,6);continue}let w=_.clone().lerp(S,.54);h([_,w,S],[.025,.019,.014],886632,5),d(S,.113,.097,.113,M[0],M[1],.5*b,6);for(let v=0;v<11;v++){let T=v*.124-.272,E=v*2.4+.81*b,C=l(E,Math.sqrt(1-T*T),T),P=S.clone().addScaledVector(C,.185+.014*Math.cos(v*4)),D=l(E+dt/2,1),I=C.clone().cross(D),N=M[v>7?3:v>2?2:1];h([S.clone().addScaledVector(C,.06),P],[.016,.014],M[1],4);for(let U=0;U<4;U++){let B=v*1.61+U*dt/2,O=D.clone().multiplyScalar(Math.cos(B)).addScaledVector(I,Math.sin(B));f(P,O,.102+.007*Math.sin(B),.046,C,M[v>2?1:0],N,!0)}u(6,[[P.clone().addScaledVector(C,-.01),null,null,Ce(16093731)],[P.clone().addScaledVector(C,.014),D.multiplyScalar(.022),I.multiplyScalar(.022),Ce(16764736)],[P.clone().addScaledVector(C,.041),null,null,Ce(16776404)]],.34)}}}else{let M=t?6:13;for(let _=0;_<M;_++){let b=_*2.398,S=_/M,w=l(b,.93-.66*S,.363+.67*S).normalize();f(l(b,.032,-.017),w,.438+.232*S,.096-.031*S,Ve,231005,_%3===0?14545724:8054380)}}let p=new Re;p.setIndex(r),p.setAttribute("position",new jt(n,3)),p.setAttribute("color",new jt(s,3)),p.setAttribute("gardenFlex",new jt(o,3)),p.computeVertexNormals();let x=p.attributes.normal,g=tt(),m=tt(),y=tt();for(let[M,_,b]of a)g.fromBufferAttribute(x,M),m.fromBufferAttribute(x,_),y.copy(g).lerp(m,b).normalize(),x.setXYZ(M,y.x,y.y,y.z),y.copy(m).lerp(g,b).normalize(),x.setXYZ(_,y.x,y.y,y.z);return vd.set(e,p),p}var cy={get value(){return Xt}};function qm(i){let t=i.onBeforeCompile;return i.onBeforeCompile=e=>{t.call(i,e),e.uniforms.gardenTime=cy,e.vertexShader=`uniform float gardenTime;attribute vec3 gardenFlex;
`+e.vertexShader.replace("#include <begin_vertex>",`
     #include <begin_vertex>
     #ifdef USE_INSTANCING
       vec3 gardenWorld=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
       vec3 gardenDirection=normalize(vec3(.89,0.,.45)*mat3(modelMatrix)*mat3(instanceMatrix));
       float gardenPhase=gardenTime*1.57-dot(gardenWorld.xz,vec2(.433,.202));
       float gardenGust=.63+.37*sin(gardenPhase*.327+.18*gardenTime);
       float gardenStrength=smoothstep(.044,.96,position.y);
       float gardenBend=.016*sin(gardenPhase)+.003*sin(2.13*gardenPhase+position.z*4.4);
       float gardenRipple=sin(gardenPhase*2.04+gardenWorld.y*1.67+position.x*5.);
       transformed+=gardenGust*(gardenDirection*gardenStrength*gardenBend+gardenRipple*gardenFlex);
     #endif
   `)},i.customProgramCacheKey=()=>i.type+"-garden-wind",i}var Ym=qm(Qi({vertexColors:!0,shininess:68,specular:4081476})),hy=qm(new Ho({depthPacking:Yf}));function io(i){let t=i.userData.trees||[];for(let e=0;e<8;e++){let n=t.filter(o=>e===o.j);if(!n.length)continue;let s=new ti(pm(e,!1),Ym,n.length),r=new Ke;for(let[o,{x:a,y:l,z:c,h:u,a:h}]of n.entries())r.scale.setScalar(u),r.position.set(a,l,c),r.rotation.y=h+a*1.34+c*.32,r.updateMatrix(),s.setMatrixAt(o,r.matrix);s.castShadow=s.receiveShadow=!0,s.customDepthMaterial=hy,s.userData.nearShape=s.geometry,s.userData.farShape=pm(e,!0),i.add(s)}delete i.userData.trees,Zl(i)}var uy={value:0},fy,Nl,Rd,xs,jl,Yd,zl,mm,Pd=tt(),pi=0,Cn=0,qi=0;function dy(){ge=new Jh({canvas:fa,antialias:!0,powerPreference:"high-performance",alpha:!1}),ge.shadowMap.enabled=!1,ge.shadowMap.type=zr,Pe=new Uo,te=new Nn(44,1,.055,850),Rl=new Qa(16776435,12820100,1.82),Pe.add(Rl),Rn=new el(16772558,2.25),Rn.castShadow=!1,Rn.shadow.mapSize.set(1536,1536),Object.assign(Rn.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:2,far:159}),Rn.shadow.normalBias=.021,Rn.shadow.bias=-115e-6,Pe.add(Rn,Rn.target),Pe.fog=new Pa(12052464,.0043),jl=Xs(16772524),zl=Xs(16774091),Yd=Qi({color:3568261,shininess:65}),j3.push(7639712,4896878);let i={tm:{value:0},ds:{value:0},nt:{value:0},rn:{value:0},flare:{value:0},shore:{value:tt()}};xs=i;let t="varying vec3 world; uniform float tm,ds,nt,rn,flare; uniform vec3 shore;",e=`
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 `;mm=new cn({side:Fn,depthWrite:!1,uniforms:i,vertexShader:t+"void main(){world=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:t+e+`
 void main(){
 vec3 dir=normalize(world);
 float a=atan(dir.x,-dir.z)/6.283185;
 float t=clamp(dir.y*3.68,0.,1.);
 vec3 sky=mix(vec3(.65,.922,1.),vec3(.038,.398,.864),pow(t,.62));
 sky=mix(sky,vec3(.028,.286,.741),smoothstep(.36,.93,dir.y));
 vec3 warm=mix(vec3(1.,.57,.25),vec3(.31,.27,.6),smoothstep(.0,.54,dir.y))+pow(sky.r,2.)*.32;
 float sun=clamp(dot(dir,normalize(vec3(.32,.14,-1.))),0.,1.);
 sky=mix(sky,warm+pow(sun,55.)*vec3(1.,.53,.23)+1.39*vec3(1.,.79,.31)*smoothstep(.99936,.99945,sun),ds);
 vec3 night=vec3(.072,.106,.236)+vec3(.18,.26,.4)*exp(-dir.y*7.)+sky.r*.08;
 vec2 st=vec2(a,dir.y)*vec2(850.,136.);
 night+=step(.988,hash(floor(st)))*smoothstep(.3,.0,length(fract(st)-.5))*(.65+.32*sin(tm*2.+st.x));
 sky=mix(sky,night,nt);sky=mix(sky,vec3(.34,.46,.54)+sky*.28,rn);
 vec3 linearSky=pow(max(sky+flare*.11,0.),vec3(2.1));
 linearSky+=vec3(.39,.331,.246)*pow(sun,48.)*(1.-nt)*(1.-ds)*(1.-rn);
 float noise=(hash(gl_FragCoord.xy)-.5)/255.;
 gl_FragColor=vec4(max(linearSky+noise,0.),1.);
 }`}),ea=Ct(Pe,new ki(710,48,24),mm),ea.frustumCulled=!1,ea.renderOrder=-1,ea.receiveShadow=ea.castShadow=!1;let n=fy=H(Pe,0,-7.3,-315,1090,1,1350,Xs(288409));n.receiveShadow=n.castShadow=!1,n.material.fog=!1,fm=new cn({uniforms:{...i,mirror:Mt.mirror,reflected:Mt.reflected,swell:Mt.swell,flux:Mt.flux,sunBase:Mt.sunBase,ztex:Mt.ztex,size:Mt.size,ab:Mt.ab,lensFactor:Mt.lensFactor},transparent:!0,depthWrite:!0,side:us,vertexShader:t+`void main(){vec3 v=(modelMatrix*vec4(position,1.)).xyz;

 v.y+=.032*sin(dot(v.xz,vec2(.68,.31))+tm*1.24)+.021*sin(v.z*1.82+tm*1.52)+.056*sin(.38*v.x+.54*v.z-.83*tm);
 world=v;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,fragmentShader:t+e+Ou+`
 uniform highp sampler2D swell;
 uniform vec2 size,ab,lensFactor;
 uniform sampler2D sunBase,ztex,mirror;
 uniform float reflected;
 float zWater(vec2 uv){float q=texture2D(ztex,uv).r;return ab.x*ab.y/(ab.y-q*(ab.y-ab.x));}
 vec3 reflectCoast(vec3 pt, vec3 ray, vec3 sky, float d){
   if(ray.z>=-.14||d>147.)return sky;
   float stride=.29+.027*d;
   for(int i=0;i<9;i++){
      vec3 p=pt+ray*stride;
      vec2 q=.5-.5*p.xy*lensFactor/p.z;
      if(any(lessThan(q,vec2(.005)))||any(greaterThan(q,vec2(.995)))) break;
      float gap=-p.z-zWater(q);
      if(gap>0.&&gap<stride*.48+.32){
         float weight=smoothstep(0.,.09,min(min(q.x,q.y),min(1.-q.x,1.-q.y)));
         return mix(sky,texture2D(sunBase,q).rgb,.82*weight);
      }
      stride*=1.61;
   }
   return sky;
 }
 float wave(vec2 p){
    p.y*=1.88;
    return n(.67*p+vec2(tm*.24,tm*.13))*.56+n(p*2.4-vec2(.27*tm,.11*tm))*.33+.11*n(p*6.+vec2(.21*tm,.6*tm));
 }
 float cells(vec2 p){
    vec2 u=floor(p),f=fract(p);
    float a=2.,b=2.;
    for(int i=-1;i<2;++i)for(int j=-1;j<2;++j){
      vec2 k=vec2(float(i),float(j));
      vec2 v=k+.5+.34*sin(vec2(hash(u+k),hash(u+k+92.))*6.28+.58*tm)-f;
      float d=dot(v,v);
      b=min(b,max(a,d));a=min(a,d);
    }
    return b-a;
 }
 void main(){
    vec2 p=world.xz;vec3 v=normalize(cameraPosition-world);float d=length(cameraPosition-world);
    float farPlane=smoothstep(19.,89.,d);
    vec3 sw=facet(swell,p*.078,tm)-.5;
    float h=mix(.5+.57*sw.b,wave(p),.32+.54*farPlane);
    vec2 small=vec2(wave(p+vec2(.065,0)),wave(p+vec2(0,.065)))-wave(p);
    vec2 gradients=sw.rg*.755+small*mix(.677,1.78,farPlane);
    vec3 norm=normalize(vec3(-gradients.x,1.,-gradients.y));
    float fres=pow(1.-max(0.,dot(v,norm)),3.)*.55;
    float sun=max(0.,dot(reflect(-v,norm),normalize(vec3(.21,.29,-1.))));
    float glint=pow(sun,874.)*.933+.059*pow(sun,77.);
    float home=1.-smoothstep(8.,39.,length(p-shore.xz));
    float nw=1.-smoothstep(13.,49.,d);
    float foam=0.;
    if(d<49.){
      float c=cells(p*1.65+vec2(h,.66*h));foam=(1.-smoothstep(.0,.088,c))*smoothstep(.31,.74,h)*nw;
    }
    vec3 seaCol=mix(vec3(.009,.359,.652),vec3(.014,.693,.801),smoothstep(.08,.99,nw+.35*home+.38*(h-.5)));
    seaCol=mix(seaCol,vec3(.015,.808,.68),nw*home*.71);
    seaCol+=vec3(.21,.29,.28)*(h-.45)+vec3(.13,.18,.2)*fres+.13*smoothstep(.64,.93,h);
    seaCol=mix(seaCol,vec3(.2,.27,.47)+vec3(1.,.58,.22)*pow(h,1.9),ds);
    seaCol=mix(seaCol,vec3(.016,.065,.18)+h*h*vec3(.105,.17,.22)+flare*vec3(1.,.59,.31)*smoothstep(.42,.83,h),nt);
    seaCol=mix(seaCol,vec3(.205,.484,.59)+norm.z*.17,rn);
    seaCol+=vec3(.8,.95,.77)*foam*.176*(1.-nt*.8);
    seaCol+=(glint+smoothstep(.81,.888,h)*.72)*(1.-rn*.9)*mix(vec3(1.,1.,.95),vec3(.28,.38,.64),nt);
    seaCol=mix(seaCol,mix(vec3(.42,.82,.94),vec3(.075,.133,.29),nt),smoothstep(120.,325.,d)*.85);
    vec3 viewPt=(viewMatrix*vec4(world,1.)).xyz;
    vec2 st=gl_FragCoord.xy/size;
    float deep=max(0.,zWater(st)+viewPt.z);
    float depthM=min(11.,deep*max(.049,v.y));
    vec2 bend=(mat3(viewMatrix)*vec3(norm.x,.0,norm.z)).xy;
    bend+=vec2(.09,.45)*(h-.5);
    vec2 uv=st+bend*min(depthM*.036,.106)/(1.+.086*d);
    float behind=zWater(uv)+viewPt.z;
    if(behind<.01||abs(behind-deep)>2.+deep*.8)uv=st;
    vec3 matter=texture2D(sunBase,uv).rgb;
    vec2 bed=p+deep*(world.xz-cameraPosition.xz)/max(1.,d);
    float ribbons=0.;
    if(d<49.&&deep>.02){
      vec2 pos=bed*.857;
      pos+= .171*sin(pos.yx*1.8+tm*.76)+.105*cos(pos.xy*1.53-tm*.62);
      vec3 cd=opticsNet(bed*.0835+.007*sw.rg,tm);
      float lens=mix(mix(cd.r,cd.g,smoothstep(.15,1.2,depthM)),cd.b,smoothstep(1.2,2.82,depthM));
      ribbons=max(0.,min(3.,lens-.88))*.44*nw*smoothstep(.04,.46,depthM);
      matter*=.743+ribbons*(.92-.43*ds)*(1.-nt);
    }
    vec3 transmission=exp(-vec3(.349,.157,.148)*max(.16,depthM));
    float density=clamp(.167+.098*depthM+.17*fres+.165*nt,.1,.85);
    vec3 light=pow(max(seaCol,.0),vec3(2.19));
    vec3 base=mix(matter*transmission,light,density);
    base=mix(base,light,.87*smoothstep(95.,236.,d));
    vec3 ray=mat3(viewMatrix)*reflect(-v,mix(vec3(.0,1.,0.),norm,.48));
    vec3 skyTint=mix(vec3(.12,.56,.82),vec3(.99,.41,.17),ds);
    skyTint=mix(skyTint,vec3(.054,.079,.205),nt);
    vec3 seen=skyTint;
    if(reflected>.5){
      vec2 ripple=bend*vec2(.081,.173)/(.84+.009*d);
      vec2 mirrorUV=vec2(st.x,1.-st.y)+ripple;
      vec4 duplicate=texture2D(mirror,clamp(mirrorUV,vec2(.003),vec2(.997)));
      float edge=smoothstep(.0,.038,min(mirrorUV.y,1.-mirrorUV.y));
      float amount=duplicate.a*edge*(1.-smoothstep(90.,218.,d));
      seen=mix(skyTint,duplicate.rgb,amount*.936);
      base=mix(base,seen,.068+.275*fres+amount*.194);
    }else{
      seen=reflectCoast(viewPt,ray,skyTint,d);
      base=mix(base,seen,.056+.279*fres);
    }
    base+=ribbons*vec3(.106,.196,.102)*(1.-nt*.85)+pow(glint,2.)*vec3(.79,.9,1.)*(1.-nt*.81);
    float wash=1.-smoothstep(.01,.12,depthM);
    base+=vec3(.33,.64,.7)*wash*(.38+.62*smoothstep(.34,.78,h))*(1.-nt*.87);
    gl_FragColor=vec4(base,1.);
 }`});let s=new hs(2,2,192,192),r=s.attributes.position,o=a=>a*54+Math.pow(a,7)*591;for(let a=0;a<r.count;a++)r.setXY(a,o(r.getX(a)),o(r.getY(a)));In=Ct(Pe,s,fm),In.rotation.x=-dt/2,In.castShadow=In.receiveShadow=!1,In.renderOrder=-1,my()}function py(i){let t=me?.weather??(Qe||Tn&&kt()===5?2:Ut?.to===5&&!F.won?Ut.dist/Ut.route.len>.68?2:1:F.weather),e=F.motion&&!me?Math.min(i*3,1):1;pi=je(pi,+(t===1),e),Cn=je(Cn,+(t===2),e),qi=je(qi,+(t===3),e);let n=me?en(me.station):hn.position;xs.tm.value=uy.value=Xt,xs.ds.value=pi,xs.nt.value=Cn,xs.rn.value=qi,xs.shore.value.copy(en(me?.station??(Ut&&Ut.dist>Ut.route.len*.5?Ut.to:kt()))),In.position.set(te.position.x,-1.88+.716*He,te.position.z),ea.position.copy(te.position),Nl.position.set(te.position.x,0,te.position.z),Nl.rotation.y=.027*Math.sin(Xt*.047),Rd.position.copy(Nl.position),Pd.set(52-pi*59,65-pi*41,19-pi*67),Rn.position.copy(n).add(Pd),Rn.target.position.copy(n),Rn.target.updateMatrixWorld(),Rn.intensity=(2.59-Cn*2.01)*(1-qi*.7),Rn.color.set(16773596).lerp(Ce(16759416),pi).lerp(Ce(8627967),Cn),Rl.intensity=1.49-Cn*.96,Rl.color.set(16120831).lerp(Ce(7182831),Cn).lerp(Ce(16767949),pi),Rl.groundColor.set(11642029).lerp(Ce(2240590),Cn),Pe.fog.color.set(11723248).lerp(Ce(16761493),pi).lerp(Ce(2110550),Cn).lerp(Ce(7834777),qi),Pe.fog.density=.00325+qi*.0034+Cn*.0018,Yd.emissive.set(16750137).multiplyScalar(Cn*.99+pi*.65)}function my(){Nl=It(Pe),Rd=It(Pe);for(let l=0;l<1531;l++)vt();let t=[[[-75,0],[-86,2,-80,12,-66,11],[-63,21,-53,22,-45,18],[-44,29,-34,32,-27,30],[-30,42,-20,48,-11,45],[-4,66,26,61,27,41],[42,47,51,37,48,28],[56,31,69,26,68,13],[87,15,89,2,72,2],[52,2,43,-3,29,-1],[-6,-7,-22,2,-41,-1],[-56,-3,-63,0,-75,0]],[[-74,0],[-86,4,-72,15,-57,12],[-59,23,-46,33,-33,29],[-30,40,-10,40,-9,24],[-3,29,6,25,8,19],[14,33,31,33,37,21],[47,24,60,19,57,11],[78,11,89,2,69,1],[39,1,27,-5,6,-2],[-22,2,-53,-4,-74,0]],[[-79,0],[-89,5,-61,6,-48,8],[-41,19,-26,15,-20,12],[-19,31,11,37,21,21],[28,23,36,22,41,14],[54,20,63,15,64,8],[87,8,87,-1,66,-1],[47,0,32,-5,13,-3],[-27,-1,-36,-5,-79,0]],[[-71,0],[-74,5,-44,3,-36,8],[-26,17,-14,13,-10,11],[5,23,19,21,28,12],[46,10,72,9,76,5],[80,0,51,2,43,0],[13,-4,-5,1,-24,-2],[-40,-4,-66,-3,-71,0]],[[-63,1],[-73,3,-71,13,-56,13],[-59,26,-47,32,-37,28],[-40,44,-31,51,-19,51],[-17,70,16,67,13,44],[29,47,37,31,31,22],[42,26,49,19,49,14],[70,18,75,6,63,4],[46,-2,17,-2,-2,0],[-26,-7,-39,1,-63,1]],[[-58,0],[-73,1,-73,10,-50,9],[-46,23,-29,23,-24,18],[-15,35,9,28,11,17],[28,22,34,16,39,11],[58,14,72,4,61,1],[35,-1,33,-5,14,-2],[-13,-5,-36,2,-58,0]]].map(([l,...c],u)=>{let h=new hi;h.moveTo(...l);for(let x of c)h.bezierCurveTo(...x);h.closePath();let d=new cs(h,{depth:6.6,steps:1,curveSegments:11,bevelSegments:5,bevelThickness:3.65,bevelSize:u===3?1.1:2.04}),f=d.attributes.normal,p=d.attributes.position;for(let x=0;x<p.count;x++){let g=f.getZ(x),m=Math.abs(g)**4;if(m<.01)continue;let y=p.getX(x),M=p.getY(x),_=tt(f.getX(x)+m*(y*.0027-.047),f.getY(x)+m*(.017*M-.023),g).normalize();f.setXYZ(x,_.x,_.y,_.z)}return d}),e=[16775142,13233663,16773082,15399679].map((l,c)=>{let u=be(l,[.257,.213,.228,.191][c]);return u.fog=!1,u}),n=[[.067,24,0,.904,.764,2],[.446,42,3,.585,.477],[.701,15,2,.718,.842,5],[1.094,24,4,.732,.72,3],[1.523,18,5,.588,.787],[1.852,33,1,.93,.86,2],[2.356,19,3,.741,.695],[2.632,25,0,.603,.692,3],[3.055,16,5,.786,.866,2],[3.559,37,4,.757,.699,1],[4.027,21,2,.85,.74],[4.47,31,1,.861,1.12,3],[4.963,14,3,.609,.582],[5.274,22,0,.772,.914,5],[5.73,36,1,.713,.744,3],[5.997,54,3,.416,.43]];for(let l=0;l<n.length;l++){let m=function(M,_,b,S,w,v,T){let E=Ct(g,t[M],e[T],_,b,S);E.scale.set(w,v,.82),E.castShadow=E.receiveShadow=!1},[c,u,h,d,f,p]=n[l],x=378+17*Math.cos(3.97*l),g=It(Nl,Math.sin(c)*x,u,-Math.cos(c)*x);g.rotation.y=-c;let y=l%3===1?-1:1;if(m(h,0,0,0,y*d,f,l%2?3:0),p!==void 0){let M=l%2?-1:1;m(p,M*42,-6.1+3.8*Math.sin(l),22.3,-y*d*.763,f*.57,1),(h===0||h===4)&&m(5,-42*M,5.5,17.2,.381*y,.428,3)}l%4===0&&m(3,-74,18+7*Math.cos(l),-25,.33,.316,2)}let s=[[0,.16,.2,.49,.58,.79,.72,1,.83,.44,.38,.09,0],[0,.24,.32,.76,1,.81,.68,.48,.56,.31,.23,.24,.08,0],[0,.11,.32,.27,.37,.62,.48,.58,.55,.83,1,.72,.36,.08,0],[0,.12,.53,.78,.68,.79,.61,.45,.27,.37,.28,.26,.04,0],[0,.14,.22,.32,.54,.46,.41,.58,.66,.62,.46,.22,.09,0],[0,.17,.41,.67,.94,1,.92,.44,.38,.18,.24,.07,0],[0,.06,.12,.19,.29,.41,.57,.776,.998,1,.821,.63,.459,.333,.231,.148,.096,.052,0]];function r(l,c,u,h,d,f){let p=c>305,x=d===6,g=It(Rd,c*Math.sin(l),0,-c*Math.cos(l));g.rotation.y=-l;let m=s[d],y=f%2?[...m].reverse():m,M=(y.length-1)*4+1,b=(p?[3307694,4227011,2651821,6401741]:[815512,626083,1547676,2790821]).map(Ce),S=Ce(14875391),w=Ce(12118015),v=[],T=[],E=[],C=[[1,-.16],[.961,.12],[.78,.291],[.637,.509],[.403,.703],[.197,.838],[0,1],[-.43,.727],[-.78,.439],[-1,-.22]],P=[];for(let N=0;N<M;N++){let U=N/(M-1),B=Math.min(y.length-2,N>>2),O=N*.25-B,z=Math.sin(dt*U),Y=Math.sin(2.25*N+f*1.271)+.63*Math.sin(N*.949-f),ct=(je(y[B],y[B+1],je(O,Bn(O),x?.11:.48))+Y*z*(x?.008:.035))*h-.79,ft=(U-.5)*u,Dt=2.4*Math.sin(U*7.2+f)+1.33*Math.cos(U*16),Gt=(5.1+.118*u)*(.169+.803*Math.sqrt(z));P.push(tt(ft,ct,Dt));for(let Bt=0;Bt<C.length;Bt++){let[et,st]=C[Bt],xt=v.length/3,Kt=C.length,Lt=(.36+Math.abs(et)*.77)*Math.sin(N*.71+Bt*1.841+f*.52),ie=Bt===0||Bt===Kt-1?-3.81:Math.min(ct,je(-.73,ct,st)+Math.abs(et)*Lt*.84);v.push(ft+Lt*et*.573,ie,Dt+et*(Gt+1.444*Lt));let Ne=ne(.52+Y*.129+.186*Math.cos(Bt*.93+N*.326+f),0,1),rt=b[f%2].clone().lerp(b[2+Bt%2],Ne);x&&ie>h*.71+.907*Math.sin(1.841*N+Bt*1.528)&&rt.copy(S).lerp(w,Ne),T.push(rt.r,rt.g,rt.b),N&&Bt&&E.push(xt-Kt-1,xt-1,xt-Kt,xt-Kt,xt-1,xt)}}let D=new Re;D.setIndex(E),D.setAttribute("position",new jt(v,3)),D.setAttribute("color",new jt(T,3)),D.computeVertexNormals();let I=Ct(g,D,qd);if(I.castShadow=I.receiveShadow=!1,!p&&f%3===0){for(let U=0;U<5;U++){let B=P[Math.floor((.31+.093*U)*M)],O=1.56+.28*Math.sin(U*3.91+f);ue(g,[B.x,B.y-.524,B.z],[B.x-.446,B.y+O,B.z],.126,1531253);for(let z of[-1,1]){let Y=Ct(g,si,z===1?1410425:1074803,B.x-.462+z*.482,B.y+O+z*.247,B.z);Y.scale.set(1.362,.574,.932),Y.rotation.z=.12*z}}let N=Vt(g);N.castShadow=N.receiveShadow=!1}}let o=[[-.104,335,133,28.9,6],[.19,337,88,13,1],[.523,327,97,19.9,2],[.946,340,142,22.4,0],[1.41,325,121,14.4,4],[1.738,333,117,22.2,3],[2.04,327,94,12,1],[2.568,329,147,18.9,0],[2.931,341,138,25.9,2],[3.36,331,103,19,4],[3.835,327,126,14.8,1],[4.11,341,131,20.9,3],[4.547,339,85,15,5],[5.011,326,151,17,4],[5.429,339,126,23,1],[5.812,329,122,15.4,2]],a=[[.015,280,58,7.9,3],[.318,267,81,12.8,2],[.741,278,51,6.9,5],[1.142,269,76,9,1],[1.56,274,41,6.1,5],[1.866,271,92,9.88,1],[2.24,277,62,8,3],[2.762,264,97,10.1,4],[3.163,284,74,13.3,0],[3.71,265,65,9.2,2],[4.281,272,95,11.2,4],[4.94,280,68,10.3,5],[5.61,271,77,12,1],[5.987,279,86,8.7,4]];o.forEach((l,c)=>r(...l,c)),a.forEach((l,c)=>r(...l,c))}function gy(i){let t=zu(i);for(let[e,n,s,r]of[[-9.18,-10,0,.061],[-9.12,-9.039,0,-.027],[-9.13,-9.531,1,-.05],[-9.228,-6.266,0,.12],[-9.077,-5.295,0,-.068]]){let o=It(t,e,.57+s*.76,n);o.rotation.y=r,H(o,0,.36,0,.824,.653,.774,13396002,.061);for(let a of[-1,1]){for(let l=0;l<4;l++){let c=.108+l*.18;H(o,.42*a,c,0,.043,.157,.827,l%2?16758875:15635009,.014),H(o,0,c,.395*a,.866,.156,.053,l%2?16758875:16030281,.014)}for(let l of[-1,1])H(o,.428*a,.372,.394*l,.075,.747,.067,10178345,.022);H(o,0,.739,.212*a,.857,.043,.373,16758090,.015),H(o,.448*a,.416,0,.031,.26,.363,16774348,.014);for(let l of[-1,1])H(o,.466*a,.416,.073*l,.016,.163,.032,14111542),H(o,.466*a,.416,.073*l,.017,.044,.109,14111542)}for(let a of[-1,1])H(o,0,.373,.43*a,.048,.737,.027,15260056),H(o,.468*a,.373,0,.025,.041,.848,16772015);H(o,0,.768,0,.049,.035,.867,16770466),Vt(o)}}function xy(i){let t=new hi;t.moveTo(-1.77,-1.29),t.lineTo(-.88,.046),t.bezierCurveTo(-1.804,.298,-3.58,.62,-4.46,1.997),t.bezierCurveTo(-2.304,1.14,-1.316,1.94,0,.983),t.bezierCurveTo(1.07,1.97,2.327,1.15,4.428,2.094),t.bezierCurveTo(3.28,.546,1.52,.333,.883,.09),t.lineTo(1.637,-1.29),t.closePath();let e=new cs(t,{depth:.83,bevelThickness:.214,bevelSize:.144,bevelSegments:5,curveSegments:20}),n=e.attributes.position;for(let s=0;s<n.count;s++){let r=n.getX(s),o=n.getY(s),a=n.getZ(s)-.415,l=ne(Math.abs(r)/4.61,0,1);n.setXYZ(s,r,o+.083*Math.cos(r*2.2),a*(1-.786*l)+.498*l*l+.169*Math.sin(r*1.349)+.16*o)}e.computeVertexNormals(),Ct(i,e,2387879,15,-3.466,0).rotation.y=dt/2;for(let s of[-1,1])for(let r=0;r<3;r++)jn(i,Ki[r],15-.27*r,-3.71,s*(.74+r*1.31),1.749,1.669-.18*r,1.394,7977676,0,r,-.15);Zl(i)}function gm(i,t,e,n){let s=i.at(.5*(t+e)),r=It(i.p,...s.toArray()),o=[2325137,3976372,5296587,8512453,6343064,1152367],a=1135472,l=16232002,c=16640428,u=2.66,h=2.88,d=e-t;function f(w){let v=i.at(w).sub(s),T=i.at(w-.05).sub(i.at(w+.05)).normalize();return{at:(P,D)=>tt(v.x+P*T.z,D,v.z-P*T.x),group:()=>{let P=It(r,...v.toArray());return P.rotation.y=Math.atan2(T.x,T.z),P}}}let p=18,x=(w,v)=>{let T=v/p,E=T*dt,C=w*dt,P=Math.sin(C)**.69,D=Math.cos(C*(n?3.4:2.3)+1.33*T+n*2.1),I=4.31+P*(6.85+2.83*D+1.49*Math.sin(8.71*T+C*4.6)+n*1.7);return[(5.64+P*(5.66+1.51*Math.sin(C*4.89+T*2)+2.7*D))*Math.cos(E)*(1-.229*Math.sin(E))+.9*Math.sin(2*C+n*2)*Math.sin(E),u+I*Math.sin(E)]},g=new Re,m=[],y=[];function M(w,v,T,E){let C=Ce(E);for(let P of[w,v,T])m.push(P.x,P.y,P.z),y.push(C.r,C.g,C.b)}function _(w,v,T,E,C){M(w,v,T,C),M(w,T,E,C)}let b,S=Math.ceil(d/1.78);for(let w=0;w<=S;w++){let v=w/S,{at:T}=f(t+d*v),E=[],C=[];for(let P=0;P<=p;P++){let D=P*dt/p;E.push(T(...x(v,P))),C.push(T(h*Math.cos(D),u+h*Math.sin(D)))}for(let P of[-1,1]){let[D]=x(v,P>0?0:p);for(let I of[1.68,.26,-.74,-4.69])E[P>0?"unshift":"push"](T(D+P*(u-I)*(.46+.142*Math.cos(v*17+P)),I)),C[P>0?"unshift":"push"](T(h*P,I))}for(let P=0;P<E.length-1;P++){let D=P+1,I=E[P],N=E[D],U=C[D],B=C[P],O=Math.min(P,E.length-2-P);if(w===0&&_(I,N,U,B,3508641),w===S&&_(B,U,N,I,3508641),!b)continue;let z=b.outer,Y=b.inside,j=O<4?o[Math.min(O,2)]:O<7?w%4===2?4496048:4173497:O<9?2599313:5358203;_(z[P],I,N,z[D],j),_(Y[D],U,B,Y[P],O<6?1926272:3176593)}b={outer:E,inside:C}}g.setAttribute("position",new jt(m,3)),g.setAttribute("color",new jt(y,3)),g.computeVertexNormals(),Ct(r,g,qd);for(let[w,v]of[[t,1],[e,-1]]){let T=f(w).group(),E=(C,P,D,I,N,U=0,B=dt,O=36)=>{let z=new hi;z.absarc(0,u,P,U,B,!1),z.absarc(0,u,C,B,U,!0),z.closePath();let Y=new cs(z,{depth:I,curveSegments:O,bevelSegments:2,bevelSize:.019,bevelThickness:.019});Ct(T,Y,N,0,0,D*v-I*.5)};E(2.7,4.01,.166,.55,a);for(let C=0;C<19;C++)E(3.22,3.89,.398,.332,C===9?l:C%2?10347742:12382430,C*dt/19+.008,(C+1)*dt/19-.008,3);E(2.74,2.93,.445,.29,c),E(3.08,3.167,.48,.256,l),E(3.92,4.12,.281,.28,1079404);for(let C of[-1,1]){H(T,C*3.407,.306,v*.31,1.372,4.658,.656,a,.043);for(let P=0;P<6;P++)H(T,C*3.547,2.34-.62*P,v*.661,.884,.59,.19,P%2?9231050:11003610,.037);for(let[P,D]of[[-.38,l],[2.61,c],[2.763,l]])H(T,C*3.393,P,v*.47,1.534,.124,.799,D,.033);H(T,C*2.837,1.05,v*.53,.191,3.212,.36,c,.048);for(let P of[.81,1.67])G(T,C*3.46,P,v*.907,.273,.118,a);G(T,C*3.46,1.24,v*.907,.218,.791,16760645);for(let P of[-.17,.17])G(T,C*3.46+P,1.23,v*1.036,.031,.84,a)}H(T,0,6.051,.65*v,1.645,.683,.178,l,.086),H(T,0,6.05,.755*v,1.544,.589,.147,a,.067);for(let C of[-1,0,1])H(T,C*.398,6.06,.844*v,.215,.215,.062,C===0?l:c,.021).rotation.z=dt/4;Vt(T)}for(let w=t+1.37;w<e-1;w+=4.26){let v=f(w).group();Ct(v,new yn(2.826,.113,7,26,dt),1459553,0,u,0);for(let T of[-1,1])G(v,T*2.806,1.02,0,.103,3.41,a),H(v,T*2.701,2.57,0,.264,.626,.332,15702834,.076),H(v,T*2.563,2.57,0,.075,.43,.196,jl,.034),H(v,T*2.53,.032,0,.636,.388,4.34,4225163),H(v,T*2.272,.23,0,.104,.086,4.34,c);Vt(v)}for(let w=0;w<43;w++){let v=.067+.865*vt(),{at:T}=f(t+d*v),E=vt()<.52?-1:1,[C]=x(v,E===1?0:p),P=1.612+vt()*4.73,D=1.89+vt()*1.69,I=T(C+E*(.46+vt()*1.38),-1.132+vt()*.58);jn(r,Ki[w%3],...I.toArray(),D,P,D*1.039,[5409702,6014129,10345440,5221036,7970764][w%5],.131*vt(),vt()*6,E*.146);for(let N=0;N<4;N++){let U=.478+vt()*1.21,B=T(C+E*(vt()*4.87+1.024),-1.277+vt()*.63);jn(r,N===1?da:Ki[w%3],...B.toArray(),U,U*(.69+vt()),U*1.189,o[N],vt()*.3,v*8,vt())}}for(let w=1;w<S;w++){let v=w/S,T=f(t+d*v);for(let E=2;E<p-1;E++){if(vt()>.288)continue;let[C,P]=x(v,E),D=T.at(C,P-.31),I=E>4&&E<14,N=1.241+vt()*1.35;jn(r,Ki[(E+w)%3],...D.toArray(),N,1.38+vt()*.69,N*1.397,I?[3190127,8243270,3194514,9490268][E%4]:[5215648,7782063,5418386][E%3],.151*v,vt()*2,.11),I&&vt()<.349?Mn(r,w%3===0?0:1,D.x,D.y+.48,D.z,2.13+vt()*4.64):vt()<.288&&Mn(r,w%2?5:4,D.x,D.y+.66,D.z,1.736+vt()*.96)}}io(r)}function vy(i){let t=Ss;Ss=6365,gm(i,49,i.len*.452,0),gm(i,i.len*.618,i.len-46,1),Ss=t}var _y=[[[.07,-16],[3.7,-23],[6.5,-32],[7.8,-42],[11.6,-50],[30,-69],[38.5,-81],[40,-98]],[[40,-143],[22,-186],[-20,-219],[-29,-248],[-24,-275]],[[40,-143],[56,-183],[82,-229],[136,-273],[148,-323],[123,-365],[114,-396]],[[-24,-315],[-18,-337],[36,-361],[94,-370],[114,-396]],[[114,-436],[122,-455],[173,-501],[180,-554]],[[114,-436],[106,-463],[59,-518],[49,-590]]],cu=dt/2,yy=6776176,Id=8341548,ln=2570041,Ae=16759624;function My(){for(let i=0;i<6;i++){let[t,e,n]=Hd[i],s=en(t),r=en(e),o=[s,s.clone().add(tt(0,0,-11)),..._y[i].map(([m,y])=>tt(m,0,y)),r.clone().add(tt(0,0,11)),r],a=new Oi(o);a.arcLengthDivisions=1200;let l=a.getLength(),c=t===1||t===3,u=e===3,h=m=>{let y=a.getPointAt(ne(m/l,0,1));return c&&m<32&&(y.x=je(s.x,y.x,Bn(ne((m-21)/11,0,1)))),u&&l-m<32&&(y.x=je(r.x,y.x,Bn(ne((l-m-21)/11,0,1)))),y},d={id:i,a:t,b:e,t:n,len:l,at:h,p:It(Pe),spans:[],cables:[]};no.push(d);let f=Math.ceil((l-30)/6),p=Number(c)+Number(u),x=(l-30-p*6)/(f-p);for(let m=0;m<f;m++){let y=c&&m===0,M=u&&m===f-1,_=y?15:c?21+(m-1)*x:15+m*x,b=y||M?6:x;if(i===2&&y||i===3&&M)continue;if(i===0&&m<3){for(let P=0;P<4;P++)Sy(d,_+b*P/4,b/4,m*4+P);continue}let S=i===1||i===5,w=i===0||i===4,v=m===Math.floor(f/2),T=i===2?v:i!==3&&m>=1&&m<f-1,E=h(_+b/2),C=It(d.p,...E.toArray());if(i===5&&y&&(d.shared=C),Zm(C,P=>h(P+_).sub(E),b,T&&(w||S||i===2),m),T&&S)for(let P of[-1,1])for(let D of[-1.53,1.53]){let I=_+b*.5+D,N=h(I-.6).sub(h(I+.6)).normalize(),U=Math.atan2(N.x,N.z),B=h(I).sub(E).addScaledVector(tt(N.z,0,-N.x),1.089*P),O=G(C,B.x,-.527,B.z,.262,2.17,16680227,"z");O.rotation.order="YXZ",O.rotation.y=U;for(let z of[-1,1]){let Y=B.clone().addScaledVector(N,z*.745),j=G(C,Y.x,-.527,Y.z,.277,.13,16773046,"z");j.rotation.order="YXZ",j.rotation.y=U,H(C,Y.x,-.257,Y.z,.414,.147,.144,ln).rotation.y=U}}if(i===2&&v){let P=It(d.p,...E.toArray());G(P,0,-2.96,0,1.448,4.862,2250104);for(let[I,N,U]of[[-.57,1.676,16760657],[-.714,1.748,747896],[-.846,1.62,16755525],[-1.245,1.531,13235693]])G(P,0,I,0,N,.127,U);for(let I=0;I<18;I++)G(P,1.53*Math.sin(I*Fe/18),-.49,1.53*Math.cos(I*Fe/18),.061,.061,16763479);Vt(P);let D=h(_).sub(h(_+b)).normalize();for(let I of[-1,1])H(C,I*b*.44*D.x,-.095,I*b*.44*D.z,2.6,.073,.188,16768903,.022).rotation.y=Math.atan2(D.x,D.z)}i===3&&m>=6&&m<=f-6&&vt(),Vt(C),T&&d.spans.push({o:C,j:m,f:m/f})}i===3&&vy(d);let g=d.poles=It(d.p);for(let m=18;i!==0&&m<l-14;m+=22){if(i===3&&m>47&&m<l-45)continue;let y=h(m),M=h(m-.13).sub(h(m+.13)).normalize(),_=It(g,...y.toArray());_.rotation.y=Math.atan2(M.x,M.z);let b=i===2||i===4?1:-1,S=b*2.571;G(_,S,-2.292,0,.337,4.598,1667221),G(_,S,2.524,0,.077,5.23,3426906);for(let[w,v,T]of[[-.86,.351,8512200],[-.28,.362,16754738],[.066,.221,ln],[.64,.118,Ae],[3.88,.127,ln],[5.18,.108,16758344]])G(_,S,w,0,v,.132,T);for(let w=0;w<5;w++)G(_,S,.213+w*.247,0,.104,.133,Ae);if(ue(_,[S,5.106,0],[c&&m===18?0:-.305*b,5.106,0],.053,ln),ue(_,[S,4.04,0],[b,5.106,0],.037,yy),m===18&&c){for(let w=1;w<=2;w++)G(_,b*(2.162+w*.102),5.11,0,.079,.059,Ae,"x");ue(_,[S,5.149,0],[S,5.631,0],.051,ln),ue(_,[S,5.583,0],[b*.511,5.126,0],.027,4283755),G(_,S,5.651,0,.093,.061,16761685)}if(i!==2||m!==18)for(let w=0;w<4;w++)G(_,0,4.923+w*.058,0,w===3?.053:.101,.044,16770744);if(m+22<l-14&&(i!==3||m+22<=47||m>=l-45))for(let w=0;w<11;w++){let v=T=>{let E=h(m+T*2);return[E.x,4.86-.052*Math.sin(T/11*dt),E.z]};ue(g,v(w),v(w+1),.015,ln)}Vt(_)}Vt(g)}}function Zm(i,t,e,n,s){let r=Math.round(e/.7),o=Math.max(3,Math.ceil(e/1.5));for(let a=0;a<r;a++){let l=e*(a+.5)/r,c=t(l),u=t(l-.25).sub(t(l+.25)),h=Math.atan2(u.x,u.z),d=(a+s)%2?15760935:16756286;if(H(i,c.x,-.195,c.z,2.43,.18,.29,d,e>20?.038:0).rotation.y=h,e>20)for(let f of[-1,1]){let p=f*Math.cos(h),x=-f*Math.sin(h);H(i,c.x+p*.758,-.126,c.z+x*.758,.433,.067,.241,6174801,.018).rotation.y=h;for(let g of[.589,.933])G(i,c.x+p*g,-.077,c.z+x*g,.047,.046,16762470);G(i,c.x+p*1.115,-.112,c.z+x*1.115,.066,.024,15157287)}}for(let a=0;a<o;a++){let l=t(e*a/o),c=t(e*(a+1)/o),u=l.clone().sub(c),h=Math.atan2(u.x,u.z),d=u.length()+.018,f=l.add(c).multiplyScalar(.5);n||(H(i,f.x,-.51,f.z,2.97,.43,d,2385289).rotation.y=h);for(let p of[-1,1]){let x=f.x+p*.759*Math.cos(h),g=f.z-p*.759*Math.sin(h);H(i,x,-.064,g,.108,.125,d,8080214).rotation.y=h,H(i,x,-.008,g,.141,.044,d,16772541).rotation.y=h,n&&(H(i,x,-.35,g,.21,.17,d,4350074).rotation.y=h)}}if(!n){let a=t(e/2),l=t(e/2-.12).sub(t(e/2+.12)).normalize(),c=Math.atan2(l.x,l.z),u=(h,d)=>[a.x+h*l.z,d,a.z-h*l.x];H(i,...u(0,-.858),2.827,.298,.768,2590103,.07).rotation.y=c;for(let h of[-.95,.95])G(i,...u(h,-3.38),.263,4.796,2391185),G(i,...u(h,-1.152),.334,.265,4769475),G(i,...u(h,-1.292),.306,.069,16756303),ue(i,u(h,-1.95),u(0,-.946),.108,5817532)}}function by(i){let t=me?en(me.station):hn.position;cu=je(cu,F.bridge?0:(ca+1)%4*dt/2,F.motion?Math.min(1,i*5):1);for(let e of no)if(e.p.visible=(e.id!==4||F.hidden||He<.6)&&(e.id!==5||F.final||F.won),!!e.p.visible){for(let{o:n,j:s,f:r,hinge:o,len:a}of e.spans){if(o){wy(n,s,a);continue}if(e.id===2){n.rotation.y=cu,n.position.y=-Math.abs(He-1)*.93;continue}if(e.t===2){let l=1-He/2;n.position.y=-1.62*l+l*.04*Math.sin(Xt*1.85+s*.44),n.rotation.z=.025*l*Math.sin(s+Xt)}else{let l=ne((He-.02-r*.56)/.55,0,1);n.position.y=-(e.id===0?.905:1.42)*Bn(l),n.rotation.x=.086*Math.sin(l*dt)}}for(let n of e.p.children)n.visible=n.position.lengthSq()<1||n.position.distanceToSquared(t)<59500;e.shared&&(e.shared.visible=!no[4].p.visible);for(let n of e.poles.children)n.isGroup&&(n.visible=te.position.distanceToSquared(n.position.clone().setY(4.66))>16);e.poles.visible=e.at(e.len*.5).distanceTo(t)<e.len*.54+67}}function Sy(i,t,e,n){let s=i.at(t),r=i.at(t+e),o=s.clone().lerp(r,.5),a=s.sub(r),l=It(i.p,...o.toArray()),c=a.length(),u=Math.atan2(a.x,a.z);l.rotation.order="YXZ",l.rotation.y=u;let h=c/4;for(let d of[-1,1]){H(l,0,-.213,d*h,2.65,.172,.331,n%2?16757812:15626277,.027);let f=d*.759;H(l,f,-.081,0,.086,.119,c+.013,6308665),H(l,f,-.012,0,.145,.049,c+.016,16772293,.01),H(l,f,-.325,0,.205,.12,c,3754071);for(let p of[-1,1]){H(l,f,-.129,p*h,.429,.038,.188,6832948);for(let x of[-1,1])G(l,f+x*.138,-.085,p*h,.041,.055,16762981);G(l,1.157*d,-.115,p*h,.063,.039,15245389)}G(l,f,-.32,c*.494,.118,.263,6898484,"x"),G(l,f,-.32,c*.494,.085,.309,16365901,"x"),G(l,f,-.32,c*.494,.038,.331,8603448,"x"),n%2===1&&(G(l,f,-.477,0,.132,.39,5468790),G(l,f,-.651,0,.178,.076,16757304),G(l,f,-.797,0,.204,.268,be(5039320,.36)),G(l,f,-.905,0,.18,.088,16626508))}Vt(l),i.spans.push({o:l,j:n,hinge:!0,len:c,yaw:u})}function Ld(i){let t=ne((He-.018-.15*i/12)/.61,0,1),e=Math.min(1,i/9),n=Math.sin(dt*e),s=1.014*n*n-.905*Bn(ne((i-4)/8,0,1)),r=0;if(F.motion&&De&&De.route.id===0){let o=De.time-1.36-.016*i;o>0&&De.t===0&&(r=-.11*Math.sin(o*17)*Math.exp(-o*6.6)*Math.sin(i*dt/12))}return(s+.067*Math.sin(Xt*1.93+i*.57)*n)*Bn(t)+r}function wy(i,t,e){let n=Ld(t),s=Ld(t+1);i.position.y=(n+s)*.5,i.rotation.x=Math.atan2(s-n,e),i.scale.z=Math.hypot(s-n,e)/e}var jm=[];function Jm(i,t,e,n,s,r){let o=zu(i);o.position.set(t,e,n),G(o,0,-.104,0,.018,.23,2512531);let a=[[.126,-.282],[.175,-.242],[.225,-.139],[.239,-.03],[.239,.034],[.225,.139],[.175,.242],[.126,.282]];Jn(Ct(o,new zi(a.map(([l,c])=>new ht(l,c)),20),be(s,.332),0,-.496,0)),G(o,0,-.496,0,.051,.485,16770700),Ge(o,0,-.496,0,.093,.121,.091,16772500);for(let l of[-1,1])G(o,0,-.496+.296*l,0,.159,.077,1395348),G(o,0,-.496+.259*l,0,.168,.022,Ae);for(let l of[-1,0,1])Dn(o,0,-.496+l*.132,0,l?.223:.239,.011,s);G(o,0,-.944,0,.024,.225,Ts),Ge(o,0,-.859,0,.052,.051,.052,Ae),Ct(o,new sn(.031,.072,.142,10),Ts,0,-1.037,0),Vt(o),jm.push({lamp:o,phase:r})}function Ty(i){let t=zu(i);t.position.set(-5.022,2.846,0),G(t,0,.541,0,.056,.331,1522005),G(t,0,0,0,.438,.142,1653842,"x"),G(t,.088,0,0,.389,.056,16774618,"x"),Dn(t,.121,0,0,.402,.028,Ae,"x");for(let e=0;e<12;e++){let n=e*Fe/12;H(t,.123,.329*Math.cos(n),.329*Math.sin(n),.021,e%3?.036:.074,.024,1652298).rotation.x=n}ue(t,[.148,0,0],[.148,.116,.184],.021,1389648),ue(t,[.148,0,0],[.148,.147,-.235],.014,1389648),G(t,.162,0,0,.039,.037,Ts,"x"),Jn(Ue(t,.122,0,0,.089,.379,.379,be(11269375,.193))),Vt(t)}function Ay(i,t,e,n,s,r=4.2){let o=It(i,e,.55,n);o.rotation.y=s;let a=[16748340,314293,3965439,16728676][t],l=16770471,c=16757565;H(o,0,1.822,-2.546,r-.224,3.556,.144,l,.071),H(o,0,.449,-1.277,r-.201,.855,2.484,a,.114),H(o,0,3.259,-.013,r-.158,.901,.172,a,.08),to(o,0,1.912,-.24,r-.236,1.871,.163,be(8318975,.197));for(let f of[-1,1]){to(o,f*(r*.5-.098),2.23,-1.327,.164,2.749,2.482,be(a,.292));for(let p of[-2.561,.079]){G(o,f*r*.5,1.946,p,.117,3.853,a);for(let x of[.873,2.823,3.556])G(o,f*r*.5,x,p,.146,.065,c)}ue(o,[f*r/2,3.49,0],[f*r/2,2.84,.94],.051,c),G(o,f*r*.17,1.861,-.094,.044,1.926,l)}for(let f of[1.154,1.865]){H(o,0,f,-.829,r-.205,.079,.554,l,.039),H(o,0,f-.03,-.536,r-.24,.061,.053,c);for(let p=-4;p<=4;p++){let x=p*r*.096;G(o,x,f+.231,-.796,.121,.379,[1689269,16744782,16764466][(p+4+(f>1.5?1:0))%3]),G(o,x,f+.474,-.796,.058,.135,16771488),G(o,x,f+.547,-.796,.064,.037,15236659),G(o,x,f+.252,-.796,.123,.095,16773587)}}H(o,0,.958,.122,r,.153,.932,l,.074),H(o,0,.827,.064,r-.17,.091,.987,c,.042),Yl(o,0,.018,.84,r*.68,1.3);let u=r/9;for(let f=0;f<9;f++){let p=u*(f-4),x=f%2?16772284:a;H(o,p,3.159,.565,u-.004,.129,1.114,x,.049).rotation.x=.4,H(o,p,2.859,1.043,u-.004,.243,.137,x,.062),Ge(o,p,2.752,1.042,u*.489,.148,.076,x)}let h=bs[(t+2)%6],d=r+.66;for(let f of[-1,1]){to(o,0,3.945,-1.064+f*.96,d,.205,2.013,be(h,.327)).rotation.x=f*.221;for(let p=-3;p<=3;p++){let x=p*(d-.091)/6;H(o,x,4.025,-1.064+f*.964,.08,.078,2.018,h).rotation.x=f*.221}G(o,0,3.731,-1.064+1.948*f,.091,d,h,"x"),G(o,f*(d*.5+.037),4.249,-1.064,.134,.094,Ae,"x"),Jm(o,f*r*.513,2.859,.929,f<0?16726106:16758045,e*.3+n*.8+f)}G(o,0,4.243,-1.064,.124,d+.051,h,"x"),G(o,0,2.959,1.065,.049,r+.144,c,"x"),H(o,0,.139,.306,r+.17,.256,.65,a,.089);for(let f of[-1,1]){let p=1.43;G(o,f*(r/2-.16),.33,p,.29,.64,a),G(o,f*(r/2-.16),.555,p,.31,.058,c),Mn(o,4+f*.5+.5,f*(r/2-.16),.52,p,1.28)}if(t===0||t===2)for(let f=0;f<3;f++){let p=f*1.1-1.1;H(o,p,.816,.923,1,.111,.736,l,.049);for(let x of[-1,1])H(o,p+x*.435,.487,.89,.089,.567,.813,a);for(let x=0;x<4;x++)H(o,p,.287+x*.18,1.295,1.06,.128,.071,x%2?a:l,.034);for(let x=0;x<9;x++)Ge(o,p+(x%3-1)*.26,.98+.07*Math.sin(x),.86+((x/3|0)-1)*.26,.132,.148,.13,t===0?f===2?16743707:16763402:5885915)}io(o),Zd(i,o),Vt(o)}function Ey(i,t){let e=[[[0,-15,-12,.76],[1,-16,0,1.57]],[[1,-15,3,1.57],[3,-8,-12,.13]],[[1,-17,-.2,1.57],[3,-15,10,1.57]],[[2,-17,-4,1.57],[1,-17,5,1.57]],[[3,-17,4,1.57]],[[1,-16,4,1.57],[3,-9,-13,.15]]];for(let n of e[t])Ay(i,...n);t!==0&&Yl(i,-7,.568,0,4,7);for(let n=0;n<6;n++){let s=8.64+n*1.13;H(i,-5.13,.76,s,.87,.46,1.17,16745309,.096),Mn(i,t===0?4+n%2:5,-5.15,.86,s,1.53,.27)}if(Cy(i,t),t===0&&Ry(i),t===3){let n=It(i,-11.61,2.04,7.87);n.rotation.y=-.974;for(let s of[-1,1])H(n,s*1.57,-.14,0,.185,3.25,.23,1620138,.057),H(n,0,s*.94,0,3.25,.14,.28,1620138,.05),H(n,0,s*.84,0,3.25,.052,.105,Ae),H(n,s*1.43,0,0,.052,1.78,.115,Ae);H(n,0,1.25,0,3.67,.41,.94,1604777,.094),Vt(n)}if(t===4){for(let o=0;o<7;o++)jn(i,Ki[o%3],-8.25+vt()*2.65,-1.08,-18-o*1.7,3.17,2+vt()*1.5,2.73,[3376809,5686443,8373951][o%3],.18,o*.92,.24);let n=It(i,10,-1.14,-14);n.rotation.y=-1.43;let s=new hi;s.moveTo(0,1.19),s.bezierCurveTo(1.36,2.55,2.279,1.529,4.13,2.94),s.bezierCurveTo(3.29,.775,2.241,.573,.821,.009),s.quadraticCurveTo(.56,-.737,1.18,-2.11),s.lineTo(-1.18,-2.11),s.quadraticCurveTo(-.56,-.737,-.821,.009),s.bezierCurveTo(-2.241,.573,-3.29,.775,-4.13,2.94),s.bezierCurveTo(-2.279,1.529,-1.36,2.55,0,1.19),s.closePath();let r=new cs(s,{depth:.78,bevelThickness:.271,bevelSize:.213,bevelSegments:5,curveSegments:18});Jn(Ct(n,r,be(1341677,.336),0,0,-.39));for(let o of[-1,1]){let a=[o*.19,-.941,0];for(let l=0;l<=12;l++){let c=l/12,u=[o*(.19+3.335*c*c),-.88+2.588*Math.sin(c*1.421)+.39*c**6,0];ue(n,a,u,.044,5431274),a=u}}for(let o of[-1,1]){for(let a=0;a<6;a++){let l=o*(.824+.371*a),c=1.36+.059*a+.046*Math.cos(a*.989);Ue(n,l,c,.692,.139-.014*a,.093-.01*a,.089,8646654)}for(let a=0;a<4;a++)Ue(n,o*(1.31+.63*a),-.22+.075*Math.sin(a*4),-.047,.951,.341,.676,3328987)}Vt(n)}if(t!==0){for(let n=0;n<=5;n++){let s=(n-2.5)*1.962;for(let r of[-1,1])H(i,-7+1.421*r,4.051,s,2.985,.244,.108,bs[t],.047).rotation.z=-r*.19,H(i,-7+1.421*r,4.17,s,2.993,.042,.067,16768910).rotation.z=-r*.19}G(i,-7,4.461,0,.149,10.009,bs[t],"z");for(let n of[-1,1]){G(i,-7,4.461,5.037*n,.166,.137,Ae,"z"),H(i,-7+2.86*n,3.697,0,.126,.143,9.931,bs[t],.06);for(let s of[-1,1]){let r=-7+2*s,o=3.85*n;H(i,r,.721,o,.334,.318,.332,ln,.044);for(let a of[.89,3.266])H(i,r,a,o,.197,.071,.243,Ae);ue(i,[r,2.842,o],[r-.725*s,3.536,o],.069,16759382),ue(i,[r,2.842,o],[r,3.796,o-.997*n],.067,16759382),H(i,r,3.52,o,.23,.173,.486,bs[t],.024)}Jm(i,-5,3.639,n*2.6,n<0?15153947:16763495,t+n)}Ty(i)}}function Cy(i,t){let e=[4778682,1416121,10666994,4497381,3826115,1293490,9299333,5935830],n=It(i);n.userData.detail=!0;for(let s=0;s<139;s++){let r=2.15+vt()**2*14,o=14-vt()*34,a=.33+vt()*1.32,l=a*(.68+vt()*.28);if(jn(n,s%4===0?da:Ki[s%3],r,-3.7+vt()*.77,o,a,l,a*.84,e[s%8],vt()*.84,vt()*Fe,vt()),s%5===0)for(let c=0;c<5;c++)jn(n,si,r+c*.13,-2.69+vt()*.12,o-.34,.11,.26+vt()*.36,.14,[16755826,6879917,16749946,16763969][s%4],0,0,(c-2)*.37)}for(let s=0;s<50;s++){let r=-16+vt()*33,o=vt()*4,a=.56+vt()*.59;jn(n,Ki[s%3],o*.3+.75,-1.55,r,a*.78,a*1.43,a*.91,s%2?6939868:3639764,.23,vt()*3,0)}for(let s=-16;s<16;s+=1.3){for(let r=0;r<3;r++)le(n,1.29+vt()*.02,-.42-r*.48,s+.65+r%2*.45,.57,.48,1.29,[8120293,44229,5820911,8504573][vt()*4|0],.069);le(n,-1.69,.239,s+.45,.38,.62,1.28,16772536,.048);for(let r=0;r<9;r++)jn(n,da,1.08+vt()*.37,-.134,s+vt(),.111,.115,.121,r%2?16766868:4886710,.02,vt(),0)}for(let s=0;s<19;s++){let r=2.67+vt()*10,o=-14+vt()*22;jn(n,si,r,-1.52-vt()*.49,o,.054,.055,.052,12976121)}le(n,1.58,-.58,0,.13,1.17,32.23,be(9239290,.31),.052).castShadow=!1;for(let s=0;s<25;s++){let r=-15.7+s*1.29;for(let o=0;o<7;o++)H(n,-4.3-o*2.58,.56,r,2.55,.02,1.264,(o+s)%3?16768430:16773073)}Zl(n),Vt(n)}function Ry(i){let t=It(i);for(let[n,s,r]of[[-6.3,-3,4.38],[-9.46,2.46,5.68],[-7.8,10.6,4.65],[-10.6,-8.9,4.67],[-4.5,-18.7,4.72],[-7.8,-22.6,5.4]])Mn(t,2,n,.6,s,r);for(let n=0;n<14;n++){let s=-3.27-.56*Math.cos(n*1.48),r=3.24+n*.73;Mn(t,4+n%2,s,.53,r,1.56+vt()*.67)}for(let n=0;n<5;n++){let s=-7.26-n*1.11,r=-19-n*2.5;for(let o=0;o<4;o++){let a=s+o*2.17-1.72;oy(t,a,-1.1,r,2.7,2.1+vt()*1.91,2.38,o%2?2735297:8166130),Mn(t,6,a,1,r,2.18)}n%2===0&&Mn(t,0,s+4,1.3,r,6.89)}for(let n=0;n<5;n++){let s=n*7-33,r=-14-n*1.49,o=2.45+Math.sin(n)*2.37;le(t,r,o-2.72,s,6,5.43,6.6,4047032,.34);for(let a=0;a<6;a++){for(let l=0;l<3;l++)H(t,r+2.998,o-.417-a*.83,s+(l-1)*2.02,.22,.785,1.959,a%2?9097166:9824467,.093);Mn(t,6,r+3.28,.42,s+a-2.5,1.81+a%2*.42)}Dd(i,r,o,s,5,4.5,5.4,bs[(n+1)%6],.42)}for(let n=0;n<6;n++)le(t,-5.97-n*.42,.45+n*.29,2.8,.69,1+n*.59,3.2,n%2?16760435:16748657,.078);for(let n=0;n<14;n++){let s=n*1.176-8;G(t,-3.58,.996,s,.072,.84,701340),Ge(t,-3.58,1.46,s,.107,.097,.107,16761441)}H(t,-3.58,1.32,-.37,.12,.122,15.3,492975,.057);let e=It(t,-3.37,.55,1.78);for(let n=0;n<10;n++)G(e,0,.195+n*.337,0,.093,.346,n%2?1259669:16759065);for(let n of[-1,1])for(let s=-2;s<=2;s++){let r=H(e,s*.25,3.22+s*.28*n,n*.036,.22,.413,.102,s%2?1456262:16760576,.043);r.rotation.z=-n*.727}for(let n=0;n<4;n++)le(e,0,.39+1.28*n/4,1.2,.095,.28,.084,n%2?16759048:ln,.028),H(e,0,.956,.15+n*.31,.148,.153,.33,n%2?16759048:ln,.042);G(e,0,.123,0,.247,.216,ln),G(e,0,.261,0,.187,.085,12944955);for(let n of[-1,1]){for(let s of[-1,1])G(e,n*.131,.241,s*.131,.027,.051,Ae);G(e,0,3.207,n*.095,.131,.089,16697924,"z"),G(e,0,3.207,n*.146,.058,.041,ln,"z")}for(let n of[1.413,1.997,2.781])G(e,0,n,0,.113,.053,1649983);G(e,0,3.539,0,.041,.394,2438212),Ue(e,0,3.719,0,.182,.147,.181,2833481),G(e,0,3.704,0,.189,.038,Ae),G(e,0,2.251,.243,.307,.093,ln,"z"),G(e,0,2.251,.316,.247,.091,1517111,"z"),Dn(e,0,2.251,.355,.211,.022,8864810,"z"),Ue(e,0,2.251,.365,.19,.194,.094,i.userData.sig.lens.material),Jn(Ue(e,0,2.251,.37,.207,.21,.119,be(16773047,.19))),H(e,0,2.482,.405,.508,.052,.256,2502978,.025).rotation.x=.18,Vm(i,-4.13,2.07,-9.1,()=>dn()[0],2.5,dt/2);for(let n of[-1,1])H(i,-4.13,1.23,-9.1+n*1.062,.082,1.5,.084,Id);Vt(e),io(t),Vt(t)}var bs=[1337324,16730710,8476410,313765,16747829,16728446],Ts=16725832,Er=[[["lemon",-9,-11],["step",-16,8]],[["gauge",-4,-13],["wheel",-11,9]],[["chime",-14,-9],["keeper",-7,10]],[["gate",-16,10],["bell",-18,-9],["frame",-5,-14],["switch",-7,7],["music",-18,1]],[["cave",-17,-10],["shell",-12,10]],[["show",-16,-7],["painter",-8,10]]],Ul=[[-8,8],[-11,-9],[-10.6,-6],[-13.1,8.9],[-5,-12],[-3,-7]];function zu(i){let t=It(i);return t.userData.detail=!0,t}function Jn(i){return i.castShadow=!1,i.receiveShadow=!1,i}function Dn(i,t,e,n,s,r,o,a="y"){let l=Ct(i,new yn(s,r,6,24),o,t,e,n);return a==="y"&&(l.rotation.x=dt/2),a==="x"&&(l.rotation.y=dt/2),l}var Ru=new Wr(1,1,1,1,.09);function to(i,t,e,n,s,r,o,a){let l=Ct(i,Ru,a,t,e,n);return l.scale.set(s,r,o),l}function Zd(i,t){t.updateMatrix();let e=i.userData.panes??=new Map;for(let n of[...t.children])!n.isMesh||n.geometry!==Ru||(n.updateMatrix(),e.has(n.material)||e.set(n.material,[]),e.get(n.material).push(t.matrix.clone().multiply(n.matrix)),t.remove(n))}function Py(i){for(let[t,e]of i.userData.panes||[]){let n=new ti(Ru,t,e.length);e.forEach((s,r)=>n.setMatrixAt(r,s)),n.userData.nearShape=Ru,n.userData.farShape=Bu,Jn(n),i.add(n)}delete i.userData.panes}function Iy(i,t,e,n,s){let r=t*.5+.44,o=1.033,a=Math.hypot(r,o),l=Math.atan2(o,r),c=new hi;c.moveTo(-t*.5,0),c.lineTo(0,o),c.lineTo(t*.5,0),c.closePath();let u=new cs(c,{depth:.126,bevelEnabled:!1});for(let h of[-1,1]){let d=h*r;Ct(i,u,16764556,0,e,h*(n*.5-.084)-.063),to(i,d*.5,e+o*.5,0,a+.035,.244,n+.934,be(s,.34)).rotation.z=-l*h;for(let f=-3;f<=3;f++){let p=f*(n+.831)/6;H(i,d*.5,e+o*.5+.112,p,a,.075,.077,s).rotation.z=-l*h}G(i,d,e-.025,0,.091,n+1.041,s,"z"),G(i,0,e+o+.099,h*(n*.5+.554),.164,.105,Ae,"z");for(let f of[-1,1]){let p=f*(n*.5+.489);H(i,d*.5,e+o*.5,p,a+.064,.179,.104,s).rotation.z=-l*h,H(i,d*.5,e+o*.5-.096,p,a,.061,.112,16773031).rotation.z=-l*h}G(i,0,e+.405,h*(n*.5+.006),.29,.084,s,"z"),G(i,0,e+.405,h*(n*.5+.055),.208,.061,16774841,"z"),H(i,0,e+.019,h*(n*.5+.027),t+.15,.088,.14,s)}G(i,0,e+o+.099,0,.153,n+1.126,s,"z")}function Dd(i,t,e,n,s,r,o,a,l=0){let c=It(i,t,e,n);c.rotation.y=l;let u=[16759200,16767609,9564389,16756168,13293567,16763548][bs.indexOf(a)]||16759946,h=16769952,d=be(4054264,.256);Iy(c,s,r,o,a),H(c,0,.125,0,s+.184,.25,o+.184,a,.08),G(c,0,r*.779,0,.044,r*.427,h),to(c,0,r*.481,0,.61,r*.179,.61,Yd);for(let f of[-1,1])H(c,0,r*(.481+f*.094),0,.72,.073,.72,h);for(let f of[-1,1]){for(let p of[-1,1])G(c,f*(s*.5-.044),r*.514,p*(o*.5-.044),.124,r*.978,a);for(let p=0;p<2;p++){let x=(p?o:s)-.216,g=(p?s:o)*.5,m=(y,M,_,b,S,w,v,T=!1)=>{let E=p?[c,f*(g+_),M,y,w,S,b,v]:[c,y,M,f*(g+_),b,S,w,v];return T?to(...E):H(...E)};m(0,r*.132+.1,-.1,x,r*.264-.2,.204,u),m(0,r*.836,-.1,x,r*.328,.204,u),m(0,r*.468,-.072,x,.405*r,.139,d,!0),m(0,r*.676,.033,x+.177,.117,.195,a),m(0,r*.257,.081,x+.201,.119,.39,h);for(let y=-2;y<=2;y++)m(y*.238*x,r*.467,.029,y===0?.117:.056,.406*r,.114,y===0?a:h);m(0,r*.529,.045,x,.05,.095,h)}for(let p of[-1,1]){let x=p*s*.234;H(c,x,r*.682,f*(o*.5+.252),s*.414,.14,.641,a,.061).rotation.x=f*.207,H(c,x,r*.309,f*(o*.5+.318),s*.352,.274,.351,16739681,.061);for(let g=-2;g<=2;g++)jn(c,si,x+g*s*.068,r*.309+.227,f*(o*.5+.326),.213,.145,.165,g%2?6546593:701334),g%2===0&&jn(c,si,x+g*s*.069,r*.309+.312,f*(o*.5+.435),.136,.111,.109,g?16737404:16765258)}}Zd(i,c),Vt(c),Zl(c);for(let f of c.children)f.isInstancedMesh&&(f.userData.detail=!0)}function Ly(i,t){let e=zu(i),n=2183343,s=16725068,r=t/4;for(let a=0;a<4;a++){let l=1.631-a*.137,c=l-.137,u=r-.063,h=[[l-.118,0],[l-.054,0],[l-.01,.032],[l,.086],[c,u-.091],[c-.009,u-.044],[c-.058,u],[c-.103,u],[c-.138,u-.043],[l-.153,.052],[l-.118,0]],d=new zi(h.map(([f,p])=>new ht(f,p)),36);Jn(Ct(i,d,be(a%2?9890815:s,a%2?.218:.34),0,r*a+.043,0)),Dn(i,0,a*r+.015,0,l-.037,.092,a?Ae:n);for(let f=0;f<3;f++){let p=f*Fe/3+.352*a,x=Math.sin(p),g=Math.cos(p),m=r*(a+.5),y=G(e,(l-.066)*x,m,(l-.066)*g,.214,.104,16758856,"z"),M=G(e,(l-.018)*x,m,(l-.018)*g,.157,.074,n,"z");y.rotation.order=M.rotation.order="YXZ",y.rotation.y=M.rotation.y=p}}G(i,0,t*.5,0,.109,t,16768106);let o=a=>[.608*Math.sin(a*Fe*2),.224+a*(t-.405),.608*Math.cos(a*Fe*2)];for(let a=0;a<40;a++)ue(e,o(a/40),o((a+1)/40),.053,16760640);for(let a=0;a<9;a++){let l=a*Fe/9;G(i,Math.cos(l)*1.047,t+.947,Math.sin(l)*1.047,.047,1.69,n),ue(e,[Math.cos(l)*1.18,t-.662,Math.sin(l)*1.18],[Math.cos(l)*1.78,t-.142,Math.sin(l)*1.78],.048,4680624)}Jn(Ct(i,new sn(1.022,1.022,1.424,32,1,!0),be(16767862,.222),0,t+.948,0));for(let a of[.16,1.69])G(i,0,t+a,0,1.274,.173,n);Dn(i,0,t+1.535,0,1.111,.061,Ae),G(i,0,t+2.966,0,.065,1.19,Ae),Ge(i,0,t+3.569,0,.132,.16,.132,16768116);for(let a=0;a<3;a++)Dn(e,0,t+.63+a*.286,0,.797,.043,16756020);Dn(e,0,t+.535,0,1.78,.039,16766784),Vt(e)}function Dy(i,t,e,n){let s=It(i,t,.55,e);for(let o=0;o<9;o++){let a=o*Fe/9;G(s,Math.cos(a)*1.78,n+.5,Math.sin(a)*1.78,.04,1,2314931)}Dn(s,0,n+.94,0,1.78,.05,2116779),G(s,0,n,0,1.95,.25,3036323),Dn(s,0,n-.039,0,1.935,.067,Ae),Ue(s,0,n+.988,0,.501,.695,.501,jl),Ly(s,n);let r=[[1.453,0],[1.529,.048],[1.525,.111],[1.477,.162],[1.024,.338],[.692,.604],[.266,1.01],[.082,1.157],[.057,1.147],[1.451,0]];Ct(s,new zi(r.map(([o,a])=>new ht(o,a)),36),16724806,0,n+1.747,0),Gy(s,n+1),Vt(s)}function Ny(i,t,e){G(i,t,2.18,e,.082,3.35,1660571),G(i,t,.816,e,.176,.527,ln),G(i,t,1.084,e,.148,.082,Ae);for(let n of[-1,1])for(let s of[-1,1])G(i,t+.203*n,3.835,e+.203*s,.025,.542,4556750);Ct(i,new Bo(.453,.318,8),1081275,t,4.352,e),Ge(i,t,4.532,e,.067,.096,.067,Ae),G(i,t,3.83,e,.28,.55,jl),G(i,t,4.14,e,.39,.13,ln),G(i,t,3.55,e,.31,.11,ln)}function Uy(i){for(let t of[-1,1]){H(i,0,.166,t*1.48,.45,.31,.43,4996419,.055);for(let e of[.347,2.739,2.884])H(i,0,e,t*1.48,.248,.075,.258,16760649);for(let e of[-1,1])ue(i,[e*.117,2.51,t*1.48],[e*.117,3.096,t*.904],.05,7419949);for(let e=0;e<3;e++)H(i,0,2.965+e*.076,t*1.48,.336+.11*e,.096,.37+e*.148,12014897);Jn(le(i,t*.344,3.42,0,.814,.16,4.423,be(3576826,.332),.064)).rotation.z=-t*.225;for(let e=-3;e<=3;e++)ue(i,[0,3.604,e*.707],[t*.755,3.442,e*.707],.058,2513092);G(i,0,3.64,t*2.218,.119,.131,Ae,"z")}G(i,0,3.635,0,.11,4.406,1855922,"z"),H(i,0,3.228,0,.589,.059,4.24,16035139),G(i,.17,2.926,0,.053,2.786,11430200,"z");for(let t=-1;t<=1;t++){let e=[3790829,16410228,9598207][t+1],n=[15152425,16494889,162961][t+1],s=It(i,.17,2.931,t*.86);Dn(i,.17,2.909,t*.86,.084,.017,Ae,"z"),G(s,0,-.144,0,.012,.29,7878443),Ge(s,0,-.258,0,.049,.048,.048,n);let r=[[.018,.224],[.079,.218],[.153,.177],[.208,.116],[.239,.044],[.242,-.028],[.216,-.101],[.167,-.165],[.16,-.185],[.182,-.19],[.191,-.207],[.177,-.219],[.152,-.214],[.142,-.185],[.162,-.139],[.204,-.083],[.224,-.012],[.218,.059],[.189,.116],[.141,.165],[.077,.2],[.018,.205]];Jn(Ct(s,new zi(r.reverse().map(([l,c])=>new ht(l,c)),36),be(e,.33),0,-.491,0)),Dn(s,0,-.7,0,.178,.014,e),Dn(s,0,-.304,0,.111,.009,Ae);for(let l=0;l<4;l++){let c=l*dt/2+t*.33,u=.24;for(let h=0;h<5;h++){let d=h*Fe/5,f=c+.153*Math.sin(d),p=.039*Math.cos(d)-.495;Ge(s,u*Math.cos(f),p,u*Math.sin(f),.023,.025,.023,h%2?16773328:e)}Ge(s,u*Math.cos(c),-.495,u*Math.sin(c),.022,.02,.022,Ae)}let o=It(s,0,-.285,0);G(o,0,-.386,0,.011,.765,9647392),Ge(o,0,-.318,0,.061,.085,.062,13792035),Ge(o,0,-.722,0,.034,.048,.034,Ae);let a=It(o,0,-.749,0);H(a,0,-.292,0,.029,.6,.216,n,.014);for(let l of[-1,1]){for(let c of[-.055,-.535])H(a,.015*l,c,0,.006,.016,.185,16773048);G(a,.017*l,-.197,0,.048,.006,16772556,"x");for(let c=0;c<3;c++)H(a,.017*l,-.337-c*.056,0,.006,.018,.121-.025*c,16776146)}Vt(s),Vt(o),Vt(a),Bm.push({f:s,j:t,reed:o,vane:a})}}function xm(i,t,e){let n=It(i);n.rotation.y=e<0?dt:0;let s=t?1524074:4361095,r=16763285;for(let a of[-1,1])Ue(n,.068,.119,a*.159,.168,.11,.114,5450793),G(n,0,.331,a*.151,.111,.396,2503757),ue(n,[0,1.009,a*.249],[.081,.83,a*.389],.107,s),ue(n,[.081,.83,a*.389],[.272,.789,a*.254],.095,s),Ge(n,.312,.797,a*.233,.101,.091,.096,r);Ct(n,new sn(.313,.352,.638,20),s,0,.814,0),G(n,0,.646,0,.354,.081,5780530),le(n,.363,.649,0,.036,.082,.133,Ae,.017);for(let a of[-1,1])H(n,.296,1.022,a*.098,.057,.207,.122,16773839,.019).rotation.x=a*.56;for(let a=0;a<3;a++)Ge(n,.347,.725+.086*a,0,.027,.023,.025,Ae);G(n,0,1.134,0,.232,.138,r);let o=It(n,0,1.13,0);Ue(o,0,.31,0,.37,.34,.365,r),Ue(o,-.103,.393,0,.333,.324,.39,6107690);for(let a of[-1,1])Ge(o,0,.279,a*.351,.073,.081,.067,r),Ge(o,.345,.304,a*.123,.029,.047,.031,2498602),Ge(o,.368,.323,a*.119,.009,.011,.011,16775398),Ge(o,.307,.235,a*.182,.024,.026,.053,16026481),ue(o,[.354,.214,a*.049],[.358,.201,0],.008,8864822);if(t)G(o,0,.58,0,.398,.133,1325412),Ue(o,.24,.514,0,.293,.046,.339,1648961),G(o,0,.57,0,.401,.037,Ae),G(o,.395,.595,0,.073,.046,Ae,"x"),G(o,.422,.596,0,.039,.022,414074,"x"),H(n,.326,.972,.183,.034,.103,.157,16768403,.016),ue(n,[.209,1.07,.248],[.194,.531,-.29],.046,11957065);else{Ue(o,0,.604,0,.426,.179,.409,15289642).rotation.x=.21,G(o,0,.755,0,.034,.103,8664617),G(n,0,1.111,0,.301,.076,16757030),Ue(n,.391,.777,.21,.062,.249,.202,14523736).rotation.z=.41;for(let a=0;a<4;a++)Ge(n,.442,.736+Math.cos(a*1.3)*.143,.201+.139*Math.sin(a*1.3),.042,.042,.044,[Ts,887683,5594559,16764740][a]);ue(n,[.332,.742,-.281],[.49,1.254,-.38],.021,15840344),Ue(n,.501,1.278,-.39,.036,.085,.04,12928554).rotation.z=-.31}Vt(n),Vt(o),i.userData.figure=o,Yl(i,0,.018,0,.76,.65)}function Fy(i,t){let n=t==="music"?16729432:t==="shell"?8937470:47278;for(let r of[.092,1.103])H(i,0,r,0,.923,.135,1.53,2248872,.06),H(i,0,r+.067,0,.858,.041,1.45,16760140,.019);for(let r of[-1,1]){H(i,0,.597,r*.636,.698,.871,.087,n,.043),Jn(le(i,.393*r,.602,0,.088,.878,1.271,be(n,.313),.044));for(let o of[-1,1]){for(let a of[-1,1])G(i,.441*r,.607+o*.28,a*.475,.034,.029,16760140,"x");H(i,.359*r,.586,o*.647,.103,.976,.104,16760140,.039)}}G(i,0,.61,0,.072,.78,1989785,"x");let s=It(i,0,.61,0);Dn(s,0,0,0,.264,.036,16760140,"x");for(let r=0;r<12;r++){let o=r*Fe/12;H(s,0,.302*Math.cos(o),.302*Math.sin(o),.081,.093,.057,16760140).rotation.x=o,r%2===0&&(H(s,0,.147*Math.cos(o),.147*Math.sin(o),.053,.248,.044,16760140).rotation.x=o)}for(let r of[-1,1])G(s,r*.045,0,0,.112,.053,n,"x");if(Vt(s),i.userData.pinion=s,Yl(i,0,.016,0,.86,1.1),t==="wheel"||t==="gauge"){let r=t==="wheel"?.512:-.512,o=It(i,r,1.476,0);Dn(o,0,0,0,.686,.071,16760140,"x");for(let a=0;a<8;a++){let l=a*Fe/8;ue(o,[0,0,0],[0,.764*Math.cos(l),.764*Math.sin(l)],.035,15175976),Ge(o,0,.775*Math.cos(l),.775*Math.sin(l),.056,.058,.058,a?11888692:Ts)}G(o,0,0,0,.168,.242,1133914,"x"),G(o,r*.27,0,0,.116,.081,16760140,"x"),G(o,r*.351,0,0,.068,.046,Ts,"x"),H(i,0,1.368,0,.339,.482,.381,ln,.071),G(i,0,1.469,0,.118,.976,ln,"x"),Vt(o),i.userData.wheel=o}else if(t==="switch"){let r=It(i,0,1.231,0);G(i,0,1.189,0,.135,.684,16760140,"x"),G(r,0,.403,0,.075,.782,ln),G(r,0,.721,0,.103,.054,16760140),Ue(r,0,.879,0,.17,.186,.169,Ts),Vt(r),i.userData.lever=r}else if(t==="music"){let r=It(i,0,1.438,0);G(r,0,0,0,.209,1.072,13929264,"z");for(let o=-4;o<=4;o++)G(r,0,0,o*.116,.218,.027,16760140,"z"),Ge(r,.223*Math.cos(o*1.832),.223*Math.sin(o*1.832),o*.116,.041,.035,.035,16773812),H(i,.248,1.277,o*.116,.295,.032,.073,16760140).rotation.z=.391;for(let o of[-1,1])H(i,0,1.331,o*.586,.433,.425,.124,8402211,.053);Jn(le(i,0,1.468,0,.822,.587,1.364,be(8577016,.19),.133)),Vt(r),i.userData.drum=r}else if(t==="shell"){let r=It(i,0,1.494,0);for(let o=-4;o<5;o++)Ue(r,0,.063*Math.cos(o*.21),o*.061,.101,.318,.111,o%2?16558478:16768949).rotation.x=o*.203;Ue(r,0,-.167,0,.137,.129,.167,16760199),Vt(r),i.userData.shell=r}else{G(i,0,1.443,0,.093,.612,16760140);for(let r of[-1,1])G(i,0,1.821,.193*r,.177,.797,ln,"x"),G(i,.416,1.821,.193*r,.172,.079,16760140,"x"),G(i,.459,1.821,.193*r,.148,.048,2254738,"x"),Jn(Ue(i,.479,1.821,.193*r,.068,.134,.134,be(8515820,.33)))}}function By(i,t,e,n){let s=It(i,e,.56,n);s.userData.detail=!0;let r=(...l)=>H(s,...l);if(["chime","gate","frame","music","cave"].includes(t)){for(let l of[-1,1])r(0,1.64,l*1.48,.216,3.28,.22,t==="chime"?Ts:1813694,.067);r(0,3.121,0,.29,.273,3.76,1473960,.073),t!=="chime"&&r(0,3.341,0,1.3,.164,4.14,3561677,.079)}if(t==="chime")Uy(s);else if(t==="cave"){for(let l=0;l<10;l++)jn(s,Ki[l%3],-2.36,.96+vt()*1.66,vt()*8-4,1.419,1.454+vt(),1.77,[4420768,3782860,6331061,3634826][l%4],l*.1,l*2.45,-.226);for(let l=-1;l<=1;l++){G(s,.46,.52,l,.43,.9,13940864),G(s,.46,.99,l,.19+.064*(1-l),.068,1198175);for(let c of[.22,.86])G(s,.46,c,l,.45,.065,8470809);Ct(s,new yn(.34,.042,6,24),Ae,.46,1,l).rotation.x=dt/2}Mn(s,6,.15,0,2.66,2.3),Mn(s,5,.23,0,-2.62,2.71),io(s)}else if(t==="gate"){let l=It(s);for(let c=-3;c<=3;c++)H(l,0,1.47,c*.41,.15,2.91,.39,c%2?16749399:16738639,.064);H(l,.08,1.75,0,.14,.14,2.83,Ae),Vt(l),s.userData.door=l}else if(t==="frame")r(0,1.87,0,.13,.08,2.99,Ae),xy(s);else if(t==="bell"){r(0,1.6,0,.19,3.2,.19,Id),r(.42,3,0,1.31,.18,.2,Id),ue(s,[0,2.42,0],[.519,3.014,0],.058,5713444);for(let u of[.182,2.749,3.114])r(0,u,0,.243,.087,.243,Ae);let l=It(s,.85,2.954,0);Dn(l,0,-.085,0,.093,.025,12409641,"z");let c=[[.467,-.85],[.548,-.857],[.563,-.829],[.54,-.761],[.471,-.718],[.391,-.57],[.356,-.298],[.326,-.239],[.268,-.198],[.104,-.159],[.087,-.106],[0,-.104]];Jn(Ct(l,new zi(c.map(([u,h])=>new ht(u,h)),36),be(16748052,.34)));for(let[u,h]of[[-.71,.467],[-.656,.433],[-.337,.362]])Dn(l,0,u,0,h,.019,16765290);Ue(l,0,-.758,0,.162,.183,.162,16733502),G(l,0,-1.301,0,.046,1.114,16771e3);for(let u=0;u<5;u++)G(l,0,-1.65-.044*u,0,.079,.031,u%2?Ts:Ae);Ge(l,0,-1.92,0,.124,.135,.122,Ts),Vt(l),s.userData.bell=l}else if(t==="step"){for(let c=0;c<5;c++)H(s,-c*.45,c*.16,0,.47,.28+c*.16,2.7,16755301,.057);let l=It(s,0,.151,0);xm(l,!1,1),s.userData.figure=l.userData.figure}else if(t==="lemon"){Mn(s,2,-.8,0,.5,4.7),io(s),r(0,.827,0,.94,.105,1.599,16755791,.049);for(let l=0;l<9;l++){let c=l%3*.29-.29,u=(l/3|0)*.39-.42;Ue(s,c,1,u,.15,.144,.146,l%4?16763660:16759061),Ge(s,c+.044,1.135,u,.087,.024,.049,5869620).rotation.y=l*.94}for(let l of[-1,1]){for(let c=0;c<4;c++)r(l*.488,.185+c*.211,0,.078,.168,1.575,16750939,.038);for(let c of[-1,1]){r(l*.458,.489,c*.759,.136,.967,.098,16734278,.041);for(let u of[.213,.795])G(s,l*.529,u,c*.759,.032,.019,Ae,"x")}}}else t==="keeper"||t==="painter"?xm(s,t==="keeper",e<-9?1:-1):Fy(s,t);Vt(s);let o=It(s,0,3.99,0),a=Ct(o,new Ns(.32),Xs(16763976));a.scale.y=1.6,a.castShadow=!1,Fu.push({id:t,target:o,o:s,x:e,z:n,i:i.userData.id})}function Oy(i,t){let e=[16756583,7263999,16747199,6546102,9672447,16755862][t];le(i,-12,-3.71,0,20.89,.29,33.96,2666440,.13),le(i,-12,.368,0,20.83,.352,33.96,e,.166);for(let n of[-1,1]){let s=-12+n*10.284;Jn(le(i,s,-1.682,0,.276,3.732,33.87,be(3397851,.291),.133)),Jn(le(i,-12,-1.682,n*16.772,20.237,3.732,.317,be(e,.252),.141)),H(i,s,.139,0,.325,.088,33.896,16768903,.042),H(i,s,-3.47,0,.338,.143,33.896,3185601,.062);for(let r=-4;r<=4;r++)H(i,s,-1.673,r*3.95,.316,3.486,.103,6155995,.037)}H(i,-1.832,.567,0,.272,.045,33.962,16758309,.022);for(let n=0;n<42;n++)H(i,-2.176,.571,n*.8-16,.144,.041,.366,16776897)}function zy(i,t){let e=It(i,-7,.55,0),n=bs[t],s=16764517;for(let r of[-1,1]){for(let o of[-1,1])G(e,r*2,1.639,o*3.85,.123,3.267,n),G(e,r*2,1.652,o*3.85+.106,.026,3.032,16773036);for(let o=-2;o<=2;o++)to(e,r*1.423,3.481,1.962*o,2.981,.222,1.937,be(n,.324)).rotation.z=-r*.19;H(e,-.8,.496,2*r,.796,.171,2.323,n,.071),H(e,-1.16,.881,2*r,.132,.46,2.332,16755304,.066).rotation.z=.135;for(let o of[-1,1])H(e,-.8,.242,2*r+o*.83,.61,.468,.167,2648229,.072),H(e,-1.113,.632,2*r+o*.83,.103,.731,.104,s,.05)}for(let r=-2;r<=2;r++)H(e,0,3,1.963*r,4.56,.137,.128,n,.049);Zd(i,e),Vt(e)}function ky(i){let t=It(Pe,...en(i).toArray());t.userData.id=i,$i.push(t);let e=It(t);Zm(e,o=>tt(0,0,15-o),30,!1,1),Oy(t,i);for(let o of[-1,1]){if(i!==0){Ny(t,-4.079,o*(i===1?10:12.354)),Vm(t,-3.62,2.56,o*6,()=>dn()[i],2.88,dt/2,!!(i%2));for(let a of[-1.22,1.22])H(t,-3.7,1.58,o*6+a,.084,2.4,.084,ln)}for(let a=-22;a<-2;a+=2)G(t,a,1.06,o*16.7,.069,1,1467045);for(let a of[.97,1.51])H(t,-12,a,o*16.7,20,.067,.067,3847885);for(let a=0;a<8;a++)Mn(t,i===2?4+a%2:6,-20+a*2,.52,o*15.88,1.3+vt())}let n=i===0?It(t,-3.44,-.255,1.32):It(t,2.26,0,i>=4?11:-11);if(G(n,0,1.36,0,.076,3.98,ln),i!==0){G(n,0,-2.18,0,.243,4.021,2256261),H(n,i>=4?.586:-.586,-.49,0,1.755,.31,.82,3569296,.067);for(let o of[-1,1])G(n,0,-.218,.244*o,.046,.17,Ae)}for(let o=0;o<6;o++)G(n,0,.21+.327*o,0,.091,.152,o%2?16357410:16760642);for(let[o,a]of[[-.07,.16],[.071,.135],[2.415,.109],[2.52,.168]])G(n,0,o,0,a,.123,2640981);i>=4&&(n.rotation.y=dt),le(n,0,3.25,0,.765,1.379,.308,1128010,.135),le(n,0,3.25,.144,.701,1.307,.092,4683140,.04);for(let o of[2.986,3.536]){G(n,0,o,.209,.264,.086,ln,"z"),Dn(n,0,o,.274,.228,.023,16566389,"z");let a=Ct(n,new sn(.253,.27,.289,22,1,!0,-1.361,2.722),1390154,0,o,.371);a.rotation.x=-dt/2}let s=Ue(n,0,3.536,.259,.196,.196,.087,Xs(15942946));Ue(n,-.064,3.607,.338,.049,.031,.013,zl);let r=H(n,0,2.986,.298,.316,.063,.076,zl,.022);Vt(n),t.userData.sig={lens:s,bar:r},i!==0&&zy(t,i);for(let o=0;o<(i===1?5:8);o++){let a=-26-vt()*10,l=o*8-(i===1?23:32);if(i!==1&&vt(),Mn(t,o%2,a,1.2,l,i===1?4:6+vt()*5),i!==4){let c=-23-o%2*3,u=i===1?1.3:1.6+o%3;le(t,c,u-2.84,l,7.5,5.67,7,5558709,.39),Dd(t,c,u,l,6.4,i===1?3.6:4.4+o%3,6,bs[(o+i)%6])}}for(let o=0;o<11;o++){let a=-23-vt()*14,l=vt()*70-35;i!==1&&Mn(t,o%4,a,1.62,l,6+vt()*6),Mn(t,o%2+4,-9-o*.53,.47,-5.6+vt()*.9,1+vt()*.58)}for(let o=0;o<14;o++)Mn(t,i===0?2:o%2,-20.9,.38,o*2.5-16,i===1?3:i===0?5.2+vt()*2:5+vt()*4);for(let o=0;o<15;o++){let a=-vt()*17-6.1,l=-18.1-vt()*6;jn(t,Ki[o%3],a,-1.46,l,2+vt(),2.348+vt()*1.22,2.49,[7064533,2601630,7641809,5092314][o%4],.1,a,.18);let c=o%3===0&&i!==1;Mn(t,c?1:4+o%2,a,.12,l,c?5.6:1.78)}if((i===1||i===5)&&Dy(t,-15,-10,i===5?15:9),i===3){for(let o=0;o<3;o++)Dd(t,-13,0,-3+o*4,3.2,2.87,3.52,bs[o]);gy(t)}if(i===2)for(let o of[-1,1])for(let a=0;a<9;a++)Mn(t,4+a%2,-13+3*o,.42,-14+a*1.2,1.56);Hy(t,i),Ey(t,i);for(let o of Er[i])By(t,...o);Py(t),io(t),Vt(e),Vt(t)}var vm=0;function Vy(){let i=F.motion?1-Math.exp(-12*ne(Xt-vm,.001,.14)):1;vm=Xt;for(let t=0;t<6;t++){let e=$i[t],n=qt?.id===5&&kt()===t?0:e.position.distanceTo(te.position);if(e.visible=n<245,!e.visible)continue;e.userData.far!==n>56&&(e.userData.far=n>56,e.traverse(a=>{let l=a.userData.nearShape;l&&(a.geometry=e.userData.far?a.userData.farShape:l),a.userData.detail&&(a.visible=!e.userData.far)}));let{lens:s,bar:r}=e.userData.sig,o=t===kt()&&!!Cr().find(qs)&&!De;s.material.color.set(o?2289543:16730150),r.rotation.z=o?dt/2:0}for(let{o:t,id:e,target:n,i:s}of Fu){let r=t.userData;if(r.door&&(r.door.scale.y=je(r.door.scale.y,F.tunnel?.025:1,i),r.door.position.y=2.95*(1-r.door.scale.y)),r.wheel&&(r.wheel.rotation.x=e==="wheel"?cu:(He-1)*1.32),r.lever&&(r.lever.rotation.x=je(r.lever.rotation.x,F.hidden?-.548:.548,i)),r.figure&&(r.figure.rotation.y=F.motion?.142*Math.sin(1.335*Xt+s):0,r.figure.rotation.z=F.motion?.055*Math.sin(2.166*Xt+s):0),r.drum&&(r.drum.rotation.z=F.final?Xt*1.75:je(r.drum.rotation.z,Xi.length*.736,i)),r.pinion&&(r.pinion.rotation.x=r.wheel?-r.wheel.rotation.x:r.lever?r.lever.rotation.x*2:r.drum?-r.drum.rotation.z:Xt*.386),r.bell){r.pull!==Hs&&(r.pull=Hs,r.rang=Xt);let o=Xt-r.rang;r.bell.rotation.x=F.motion?.026*Math.sin(1.8*Xt)+(Hs?.48*Math.exp(-2.36*o)*Math.sin(7.66*o):0):0}r.shell&&(r.shell.visible=!F.shell,r.shell.rotation.y=Xt*.733,r.shell.position.y=1.498+.038*Math.sin(Xt*2.18)),n.visible=xe==="walk"&&s===kt()&&!me&&!Tn&&!$n&&Math.hypot(t.position.x-ro().x,t.position.z-ro().z)>3.8,n.visible&&(n.rotation.y=Xt*1.8,n.position.y=2.65+.1*Math.sin(3*Xt))}for(let{lamp:t,phase:e}of jm)t.visible&&(t.rotation.z=F.motion?.083*Math.sin(1.94*Xt+e)*(.75+.22*Math.sin(Xt*.677+e)):0);for(let{f:t,j:e,reed:n,vane:s}of Bm){let r=Xt-Nm,o=Xt*2.51+e*.46,a=r<2?Math.exp(-2.45*r)*Math.sin(8*r):0,l=F.motion?(.106+.052*Math.sin(Xt*.8))*Math.sin(o)+.442*a:0;t.rotation.order="YXZ",t.rotation.z=l,t.rotation.x=F.motion?.046*Math.cos(o):0;let c=(Le(F.tones,0)?2:la)*dt/2;t.rotation.y+=Math.atan2(Math.sin(c-t.rotation.y),Math.cos(c-t.rotation.y))*i,n.rotation.z=F.motion?.117*Math.sin(o-.72)+l*.74:0,s.rotation.z=F.motion?.183*Math.sin(o-1.22)+l*.46:0,s.rotation.y=F.motion?.187*Math.cos(o*.8):0}for(let t of Xd)t.visible=Cn>.04,t.rotation.y=Xt*.84}function Gy(i,t){let e=new cn({uniforms:{dark:xs.nt},transparent:!0,blending:ds,depthWrite:!1,vertexShader:`varying vec3 n,v;varying float depth;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        v=-p.xyz;n=normalMatrix*normal;depth=max(0.,-position.y/53.);
        gl_Position=projectionMatrix*p;
      }`,fragmentShader:`varying vec3 n,v;varying float depth; uniform float dark;
      void main(){
        float radial=abs(dot(normalize(n),normalize(v)));
        float column=smoothstep(0.,.66,radial)*(.43+.57*radial);
        float attenuation=(1.-smoothstep(.014,1.,depth))*exp(-depth*1.28);
        gl_FragColor=vec4(1.,.751,.327,.26*column*dark*attenuation);
      }`}),n=It(i,0,t,0);n.rotation.order="YXZ",n.rotation.x=-1.54;for(let r=0;r<3;r++){let o=Ct(n,new sn(.433,3.7+2.19*r,53,56,1,!0).translate(0,-26.5,0),e);o.castShadow=o.receiveShadow=!1}let s=Ct(n,Wm,new cn({uniforms:{dark:xs.nt},transparent:!0,blending:ds,depthWrite:!1,vertexShader:`varying float glow;void main(){vec4 v=modelViewMatrix*vec4(position,1.);
    glow=max(0.,dot(normalize(normalMatrix*normal),normalize(-v.xyz)));gl_Position=projectionMatrix*v;}`,fragmentShader:`uniform float dark;varying float glow;void main(){
    gl_FragColor=vec4(1.,.71,.231,pow(glow,5.2)*.437*dark);}`}));s.scale.setScalar(3.51),s.castShadow=!1,Xd.push(n)}function Hy(i,t){if(t!==1&&t!==5)return;let e=It(i);for(let n=0;n<74;n++){let s=-3-n*.565,r=Math.sin(n*13.21),o=Math.sin(3.17*n+1.781),a=s>-22?17.92:16.4+.97*r,l=1.091+.217*o+(s<-22?.93:0);jn(e,Ki[n%3],s,-.399+r*.32,a+Math.sin(n*7.957)*.89,l*1.13,.92+l*.528,l*.95,[5686484,8639195,8702647,3849403,8820956][n%5],r*.123,o,n*.003),n%4===0&&s<-18&&Mn(e,n%8?6:4,s,.614,a-.29*o-.28,1.193+.769*Math.abs(o))}io(e)}function Wy(i,t,e,n,s,r,o){let a=[],l=[],c=[];for(let x=0;x<=18;x++){let g=x*dt/36,m=Math.cos(g),y=Math.sin(g);for(let M=0;M<64;M++){let _=Math.floor(M/16),b=(_+M%16/15)*dt/2,S=Math.cos(b),w=Math.sin(b),v=(_===0||_===3?1:-1)*(e-r)+r*S;a.push(v*m,t+n*y,(_<2?1:-1)*(s-r)+r*w*m);let T=tt(n*m*S,y*(v*S+r*w*w),n*m*w).normalize();if(l.push(T.x,T.y,T.z),x){let E=(x-1)*64+M,C=(x-1)*64+(M+1)%64;c.push(E,E+64,C,C,E+64,C+64)}}}let f=new Re;f.setAttribute("position",new jt(a,3)),f.setAttribute("normal",new jt(l,3)),f.setIndex(c);let p=Ct(i,f,o);return p.castShadow=!1,p}function _l(i,t,e,n,s=16){let r=new Oi(t);return Ct(i,new rr(r,s,e,6,!1),n)}function Xy(i){for(let n=-4;n<=4;n++){let s=n*1.063,r=[];for(let o=0;o<=24;o++){let a=o*dt/24;r.push(tt(1.319*Math.cos(a),3.015+.502*Math.sin(a),s))}_l(i,r,.032,12937784,26),_l(i,r.map(o=>tt(o.x*1.018,o.y+.021,s+.013)),.011,16768657,26);for(let o of[-1,1])H(i,o*1.303,3.033,s,.089,.121,.107,16764276,.021),vs(i,o*1.336,3.064,s,.046,.025,.037,16773825)}for(let n of[-1,1]){H(i,n*1.247,3.156,0,.036,.042,8.55,15173963,.014);let s=[];for(let r=0;r<=24;r++){let o=r*dt/24;s.push(tt(1.269*Math.cos(o),3.017+.29*Math.sin(o),n*(4.558+.251*Math.sin(o))))}_l(i,s,.021,12937784,26),_l(i,[tt(0,3.516,n*4.224),tt(0,3.502,n*4.51),tt(0,3.41,n*4.736),tt(0,3.292,n*4.821),tt(0,3.032,n*4.9)],.021,16764276,16),G(i,0,3.295,n*4.79,.069,.119,10833182,"z"),G(i,0,3.295,n*4.858,.051,.029,16764786,"z")}s1=Wy(i,3.055,1.437,.566,5.007,.444,be(16725035,.34))}function _m(i,t,e){let n=new hi,s=i/2,r=t/2;return n.moveTo(-s+e,r),n.lineTo(s-e,r),n.quadraticCurveTo(s,r,s,r-e),n.lineTo(s,-r+e),n.quadraticCurveTo(s,-r,s-e,-r),n.lineTo(-s+e,-r),n.quadraticCurveTo(-s,-r,-s,-r+e),n.lineTo(-s,r-e),n.quadraticCurveTo(-s,r,-s+e,r),n.closePath(),n}var _d=new Map;function dr(i,t,e,n,s,r,o,a,l,c=0){let u=[s,r,o,a].join(":");if(!_d.has(u)){let d=_m(s,r,o);d.holes.push(_m(s-a*2,r-a*2,o-a)),_d.set(u,new cs(d,{depth:.026,bevelEnabled:!0,bevelThickness:.011,bevelSize:.009,bevelSegments:1,curveSegments:4}))}let h=Ct(i,_d.get(u),l,t,e,n);return h.rotation.y=c,h}function yl(i,t,e,n,s,r,o=!1){let a=[],l=[];if(s.forEach(([h,d],f)=>{for(let p=0;p<32;p++){let x=p>>3,g=(x+p%8/7)*dt/2;if(a.push((x===0||x===3?1:-1)*(t-n)+(n-d)*Math.cos(g),h,(x<2?1:-1)*(e-n)+(n-d)*Math.sin(g)),f){let m=(f-1)*32+p,y=(f-1)*32+(p+1)%32;l.push(m,m+32,y,y,m+32,y+32)}}}),o){let h=a.length/3;a.push(0,s[0][0],0,...a.slice(0,96));for(let d=0;d<32;d++)l.push(h,h+1+d,h+1+(d+1)%32)}let u=new Re;return u.setAttribute("position",new jt(a,3)),u.setIndex(l),u.computeVertexNormals(),Ct(i,u,r)}function Bs(i,t,e,n,s=1.426,r=5.003){return yl(i,s,r,.372,[[t-e,.023],[t-e*.76,.006],[t,0],[t+e*.76,.006],[t+e,.023]],n)}function vs(i,t,e,n,s,r,o,a){Ct(i,si,a,t,e,n).scale.set(s,r,o)}function qy(i,t,e,n){let s=It(i,t,e,n);G(s,0,0,.016,.237,.16,10762253,"z"),G(s,0,0,.092,.214,.118,16756001,"z"),Ct(s,new yn(.175,.028,8,32),16767602,0,0,.162),Ue(s,0,0,.156,.166,.166,.067,jl),Ue(s,0,.014,.195,.12,.127,.064,zl),Ue(s,0,0,.18,.197,.197,.13,be(16764278,.32)).castShadow=!1;for(let o=0;o<6;o++){let a=o*dt/3;vs(s,.206*Math.sin(a),.206*Math.cos(a),.162,.012,.012,.009,16770221)}let r=Ct(s,new ki(.34,24,14),new cn({vertexShader:"varying float f;void main(){vec4 q=modelViewMatrix*vec4(position,1.);f=max(0.,dot(normalize(normalMatrix*normal),normalize(-q.xyz)));gl_Position=projectionMatrix*q;}",fragmentShader:"varying float f;void main(){gl_FragColor=vec4(1.,.49,.08,pow(f,3.)*.8);}",transparent:!0,depthWrite:!1,blending:ds}),0,0,.18);r.castShadow=!1,Vt(s)}function Yy(i){G(i,0,1.032,0,.051,2.332,7881013,"x");for(let s=-4;s<=4;s++){let r=s*1.063;H(i,0,1.497,r,2.52,.085,.081,10442285,.018),s%2===0&&H(i,0,.609,r,2.249,.084,.106,7881013,.021)}for(let s of[-1,1]){let r=s*1.126;H(i,r,.606,0,.148,.13,9.554,7881013,.036),H(i,r,1.433,0,.152,.094,9.519,12743995,.03),H(i,s*.935,1.022,0,.091,.84,.105,10905417,.023),G(i,s*.935,1.032,0,.104,.164,16499301,"x");for(let a of[-4.728,-3.189,-1.063,1.063,3.189,4.728]){H(i,r,1.033,a,.076,.781,.083,12674611,.019);for(let l of[.692,1.368])G(i,r,l,a,.067,.065,16499301)}for(let a of[-1,1]){ue(i,[r,.66,a*1.063],[r,1.41,a*2.126],.034,10769198),ue(i,[r,1.41,a*2.126],[r,.66,a*3.189],.034,10769198),ue(i,[r,.666,a*3.189],[r,1.398,a*4.645],.03,11623736),G(i,r,1.379,a*2.126,.069,.145,16499301,"x"),H(i,s*.94,.607,a*2.891,.496,.107,.321,7881013,.022),G(i,s*.841,.832,a*2.891,.105,.477,6305856);for(let c=0;c<5;c++)G(i,s*.841,.715+.068*c,a*2.891,.157,.036,c===4?16499301:12674611);let l=s*.935;_l(i,[tt(l,1.032,a*.063),tt(l,.964,a*.38),tt(l,.817,a*.719),tt(l,.861,a*1.377),tt(l,1.112,a*2.159),tt(l,1.149,a*2.668),tt(s*.893,1.039,a*2.887)],.03,16499301),H(i,s*.603,1.206,a*4.738,.096,.432,.143,8861988,.028),G(i,s*.847,1.157,a*4.773,.114,.286,12018994,"z"),H(i,s*.747,1.157,a*4.738,.336,.089,.076,10505777,.023)}let o=It(i,r,1.032,0);i1.push(o),Ct(o,new yn(.27,.034,7,32),13729845).rotation.y=dt/2,G(o,0,0,0,.078,.154,7680294,"x"),G(o,.089*s,0,0,.05,.049,16499301,"x");for(let a=0;a<6;a++){let l=a*dt/3,c=H(o,0,.16*Math.sin(l),.16*Math.cos(l),.043,.032,.193,16499301);c.rotation.x=-l}vs(o,.027*s,.27,0,.032,.045,.045,16771736),Vt(o)}}function Zy(i){let r=be(16719898,.38),o=be(16767635,.265);Yy(i),Nd=yl(i,1.423,4.997,.387,[[.505,.279],[.507,.191],[.516,.117],[.539,.067],[.572,.028],[.617,.006],[.68,0],[1.391,0],[1.446,.006],[1.482,.019],[1.51,.046],[1.531,.078],[1.55,.156]],r,!0),Nd.castShadow=!1,Bs(i,.581,.015,16355402,1.408,4.98),Bs(i,.617,.007,16768406,1.422,4.996),Bs(i,1.451,.018,16756552),Bs(i,1.483,.009,16772541,1.415,4.991),yl(i,1.395,4.944,.372,[[1.501,.031],[1.53,.004],[1.617,0],[1.656,.022],[1.664,.069]],o),Bs(i,1.606,.032,16771254,1.4,4.948),Bs(i,.695,.014,16758099,1.357,4.932),yl(i,1.392,4.948,.373,[[2.732,.092],[2.746,.04],[2.794,.006],[2.826,0],[2.994,0],[3.058,.021]],o,!0),Bs(i,2.8,.019,16771254,1.403,4.956),Bs(i,2.986,.022,16763491,1.411,4.969),Bs(i,3.012,.012,16770987,1.42,4.98),uu.push(yl(i,1.444,5.014,.444,[[3.013,.063],[3.017,.023],[3.034,.004],[3.055,0],[3.078,.015]],r)),Xy(i);for(let l of[-1,1]){let c=It(i);c.rotation.y=l*dt/2;for(let h=-4;h<=4;h++)le(c,h*1.063,2.202,1.288,.172,1.252,.167,16771254,.054);for(let h=0;h<8;h++){let d=(h-3.5)*1.063,f=h===0||h===7,p=It(c,d,0,0);if(f){p.userData.z=d,Km.push(p),uu.push(le(p,0,1.18,1.433,.997,1.22,.105,r,.049));for(let _ of[-1,1])le(p,.385*_,1.53,1.525,.061,.052,.086,12084265,.023);for(let _ of[.864,.921,.978])H(p,0,_,1.487,.493,.02,.024,5774881);le(p,0,.602,1.457,.93,.067,.16,14189875,.03),dr(p,0,1.096,1.491,.876,.894,.078,.031,11677463);for(let _ of[-1,1])le(p,_*.469,1.762,1.449,.061,2.1,.129,16760665,.028);ue(p,[.382,1.36,1.559],[.382,1.966,1.559],.025,16764005);for(let _ of[1.36,1.966])ue(p,[.382,_,1.46],[.382,_,1.559],.024,11163166)}let x=f?2.226:2.187,g=f?.906:1.03,m=f?1.146:1.296,y=f?1.466:1.337;dr(p,0,x,y,g,m,.173,.099,16771254),dr(p,0,x,y-.023,g-.163,m-.16,.105,.043,12809767);let M=H(p,0,x,y-.054,g-.173,m-.177,.046,hu);if(l===1&&h===5&&(mr=M),!f){let _=H(p,0,x+.378,y-.01,g-.16,.044,.046,16760665,.017);mr===M&&(M.userData.sash=_,_.keep=!0)}if(f)Vt(p);else{p.updateMatrix();for(let _ of[...p.children])_.position.x+=d,c.add(_);c.remove(p)}}for(let h=-12;h<=12;h++)for(let d of[.695,1.39,2.912])vs(c,h*.338,d,d>2?1.356:1.397,.018,.018,.022,d>2?15766298:16760665);for(let h of[-1,1]){le(c,3.72*h,.428,1.293,1.166,.068,.37,4730417,.029);for(let d=0;d<7;d++)H(c,3.72*h+(d-3)*.131,.466,1.336,.045,.018,.241,11565392);H(c,3.72*h,.461,1.465,1.161,.024,.033,16760665)}for(let h=-3;h<=3;h++){H(c,h*1.063,1.047,1.353,.017,.636,.021,11359020);for(let d of[.832,1.295])vs(c,h*1.063,d,1.376,.029,.028,.013,16759407)}H(c,0,.797,1.36,6.22,.031,.026,16757083),H(c,0,1.293,1.367,6.23,.014,.029,16749648),H(c,0,2.975,1.348,8.87,.024,.021,12811586),le(c,0,.474,1.061,2.47,.134,.257,4795690,.044);for(let h=-8;h<=8;h++)H(c,h*.133,.474,1.195,.029,.094,.009,11635568);for(let h of[-4.509,4.509])le(c,h,2.19,1.261,.502,1.293,.211,16771254,.089),le(c,h*.996,2.19,1.383,.335,1.048,.048,6571060,.022),H(c,h*.996,2.17,1.409,.23,.902,.021,be(2069155,.23),.01);Vt(c);let u=It(i,0,0,0);u.rotation.y=l===1?0:dt;for(let h of[-1,1]){let d=.817*h;le(u,h*1.211,2.163,4.706,.28,1.364,.359,16771254,.136),le(u,h*.392,2.189,4.834,.112,1.31,.157,16771254,.048),dr(u,d,2.208,4.907,.848,1.271,.176,.105,16771254),dr(u,d,2.208,4.894,.663,1.089,.101,.053,9847576),H(u,d,2.206,4.894,.59,.99,.014,hu),le(u,d,1.599,4.884,.856,.162,.116,16771254,.05),qy(u,h*.848,1.157,4.959),G(u,.877*h,.768,4.979,.105,.146,16030516,"z"),Ue(u,.877*h,.768,5.042,.08,.08,.083,Jd),Ct(u,new yn(.084,.012,6,24),6763299,.877*h,.768,5.069),le(u,h*.612,.714,4.87,.094,.56,.098,14308392,.045);for(let f of[.689,.908,1.397,1.549,2.772,2.868])vs(u,h*1.127,f,4.969,.017,.019,.021,16760665);for(let f=0;f<3;f++)H(u,h*(.782+f*.093),.407,4.827,.073,.199,.167,5584171);le(u,h*.362,1.759,4.978,.038,2.168,.076,16760665,.018)}uu.push(le(u,0,1.152,4.974,.71,1.054,.116,r,.055));for(let h=0;h<4;h++)le(u,0,.836+h*.052,5.043,.336,.018,.019,5774881,.008);for(let h of[-1,1]){ue(u,[0,1.205,5.06],[h*.077,1.265,5.06],.017,16760665),ue(u,[h*.077,1.265,5.06],[h*.149,1.272,5.06],.016,16760665);for(let d=0;d<5;d++)vs(u,h*.286,.806+.147*d,5.066,.012,.012,.011,16760665)}dr(u,0,1.122,5.043,.629,.911,.068,.034,15088160),dr(u,0,2.243,4.97,.71,1.345,.146,.124,16771254),dr(u,0,2.242,4.954,.516,1.146,.108,.043,10308896),H(u,0,2.252,4.911,.49,1.12,.046,hu),le(u,.212,1.581,5.045,.15,.043,.08,16760665,.017),le(u,0,.666,4.983,.901,.079,.119,15088160,.035),le(u,0,.376,4.882,1.95,.18,.271,3811378,.06),le(u,0,.342,5.142,.334,.369,.539,8609860,.056),le(u,0,.371,5.413,.191,.15,.04,2170415,.019);for(let h of[-1,1])G(u,h*.303,.371,5.072,.097,.24,7951159,"z");for(let h=-6;h<=6;h++)vs(u,h*.192,3.087,4.95,.018,.018,.015,16760665);Vt(u)}for(let l of[-1,1]){le(i,l*.745,3.54,0,.073,.082,7.14,13667931,.029);for(let c=-3;c<=3;c++)H(i,l*.746,3.481,c*1.063,.1,.146,.125,10377265,.023);for(let c of[-3.35,3.24]){G(i,.591*l,3.67,c,.057,.28,6303265);for(let u=0;u<3;u++)G(i,.591*l,3.573+u*.077,c,.104,.042,16760167);G(i,.591*l,3.835,c,.065,.065,4272442)}}le(i,0,3.594,-1.676,.94,.27,1.54,be(16745534,.233),.11);for(let l=-4;l<5;l++)H(i,0,3.721,-1.673+l*.13,.79,.049,.066,14396291,.02);let a=Ml=It(i,0,0,1.76);le(i,0,3.61,1.76,1.44,.122,1.57,be(15570004,.257),.048);for(let l of[-1,1]){le(i,.552*l,3.664,1.76,.166,.111,1.35,11233602,.036);for(let c of[-1,1])G(i,.552*l,3.724,1.76+c*.534,.053,.04,15716470)}for(let l of[-1,1]){for(let c of[-1,1])ue(a,[.553*c,3.69,0],[.77*c,4.348,1.155*l],.038,5846581),ue(a,[.77*c,4.348,1.155*l],[.602*c,5.043,0],.036,6634799),Ge(a,.77*c,4.348,1.155*l,.066,.063,.06,16760665);ue(a,[-.64,4.348,1.155*l],[.634,4.348,1.155*l],.027,3877938),ue(a,[.602*l,3.663,0],[-.724*l,4.348,-1.145],.021,5451553),ue(a,[.813*l,5.031,0],[1.008*l,4.908,0],.047,3481906)}G(a,0,5.05,0,.049,1.7,3812147,"x"),Vt(a)}var hn,Yi,$m=[],jd=[],Km=[],Qm=[],hu,Xr,t1;var e1,n1,mr,rn,on=0,sa=0,Sr=0,eu=0,kl=!1;var Zn=0,uu=[],i1=[],ym,ra,Nd,s1,Jd,Ml,r1,fu=[],yd=new Map;function Ud(i,t,e,n,s,r,o="z"){let a=s.join(",");if(!yd.has(a)){let c=s.map(([u,h])=>new ht(u,h));yd.set(a,new zi(c,48))}let l=Ct(i,yd.get(a),r,t,e,n);return o==="z"&&(l.rotation.x=dt/2),o==="x"&&(l.rotation.z=-dt/2),l}function Mm(i,t,e,n,s){let r=It(i,t,e,.175),o=16764777,a=1387321;if(r.scale.set(n,n,n),Ud(r,0,0,0,[[0,-.45],[.95,-.45],[1,-.34],[1,.16],[.974,.23],[.91,.275],[.858,.247],[.84,.163]],11891762),Ct(r,new yn(.936,.033,6,48),o,0,0,.268),Ud(r,0,0,.125,[[.86,0],[.86,.063],[0,.063]],s?16772271:a),Ct(r,new yn(.842,.021,6,48),8144934,0,0,.19),s){let c=new hi;c.absarc(0,0,.816,dt*1.124,dt*1.876,!1);for(let u=0;u<5;u++){let h=.754-u*.3016;c.bezierCurveTo(h-.09,-.15,h-.2,-.45,h-.3016,-.309)}c.closePath(),Ct(r,new ja(c,12),1416093,0,0,.194)}for(let c=-12;c<=12;c++){let u=c*(s?.117:.153),h=c%3===0,d=Math.sin(u),f=Math.cos(u),p=h?.668:.724,x=s?c===0?15161637:a:c>=9?16738368:16774338;H(r,d*p,f*p,.202,h?.049:.024,h?.202:.1,.013,x).rotation.z=-u,c%6===0&&vs(r,d*.459,f*.459,.198,.046,.046,.017,s?1994857:16177024)}for(let c of[-1,1]){let u=tt(c*.69,-.655,0);G(r,u.x,u.y,.275,.051,.033,7484694,"z"),H(r,u.x,u.y,.294,.064,.021,.014,o).rotation.z=c*.672}let l=It(r,0,0,.22);return Ct(l,new sn(.017,.063,.783,6),15944728,0,.28,0),Ue(l,0,-.141,0,.069,.11,.041,12464666),G(r,0,0,.281,.112,.067,12945719,"z"),Ue(r,0,0,.322,.071,.071,.028,16772524),Ue(r,0,0,.233,.824,.824,.132,be(11989759,.055)).castShadow=!1,Vt(r),l}function jy(i){let t=It(i,0,1.66,-4.4);le(t,0,.132,0,2.46,.214,.726,7619121,.053),le(t,0,.256,-.039,1.17,.152,.534,1463645,.071),le(t,0,.09,.35,2.376,.033,.052,13667658,.016);for(let e of[-1,1]){le(t,e*.458,.317,.167,.063,.186,.076,2589835,.026);for(let n of[-1,1])G(t,e*.469,.341,.096*n,.015,.018,14784568)}t1=Mm(t,-.187,.422,.202,!0),r1=Mm(t,.234,.392,.161,!1);for(let e=0;e<3;e++){let n=-.847+.121*e;G(t,n,.264,.098,.052,.049,3743515),G(t,n,.295,.098,.053,.017,15841370);let s=Xs(2309444);fu.push(s),Ue(t,n,.3,.098,.038,.034,.038,s)}for(let e=-3;e<=3;e++)H(t,-.77+e*.047,.241,-.136,.025,.01,.16,3414555,.005);for(let e of[-1,1])Ct(t,new yn(.161,.021,6,36,dt),13271095,.748+e*.058,.228,.007).rotation.y=dt/2;le(t,.75,.247,.012,.22,.07,.446,5320745,.029),le(t,.75,.279,.01,.087,.035,.328,2170668,.012);for(let e=0;e<6;e++)H(t,.851,.283,.13-e*.051,.026,.012,.013,16764806);Xr=It(t,.75,.246,.014),G(Xr,0,.161,0,.027,.329,Ae),G(Xr,0,.321,0,.054,.073,10111519),Ue(Xr,0,.363,0,.078,.075,.077,14035474),Ue(Xr,0,.364,0,.091,.085,.091,be(16734760,.176)).castShadow=!1,Vt(Xr),Vt(t);for(let e of[-.39,.39]){le(i,e,2.212,-4.736,.047,1.265,.055,14456913,.02);for(let n of[1.87,2.69])vs(i,e,n,-4.705,.026,.025,.018,16761705)}}function Jy(){let i=new qn;H(i,0,-.11,0,.035,.217,.044,7420195),G(i,0,0,0,.048,.066,14850109,"z"),G(i,0,-.192,0,.026,.051,16758604,"z"),Ct(i,new yn(.083,.017,6,24),16770730,0,-.293,0);let t=Vt(i);ra=new ti(t.geometry,t.material,jd.length),ra.instanceMatrix.setUsage(jo),ra.receiveShadow=!0,rn.add(ra);let e=new ti(Bu,zl,7);for(let n=-3;n<=3;n++)e.setMatrixAt(n+3,new Te().makeScale(.249,.025,.64).setPosition(0,2.725,n*1.15));rn.add(e)}function $y(){hn=It(Pe),hn.scale.z=.84,Yi=It(hn),rn=It(Yi);let i=15904580;hu=be(9232108,.08),Jd=Xs(8984864),Zy(Yi);for(let e of[-1,1]){H(rn,e*.98,1.731,0,.476,.237,5.67,8602160,.065),H(rn,e*1.172,1.958,0,.123,.411,5.72,9250080,.04);for(let s=-4;s<=4;s++)H(rn,e*.956,1.848,s*.622,.44,.127,.608,11085600,.059),H(rn,e*1.12,2.009,s*.622,.086,.297,.604,9970460,.039);ue(rn,[e*.744,1.795,-2.748],[e*.744,1.795,2.748],.016,i),H(rn,e*1.151,2.168,0,.123,.045,5.643,16757326,.022),G(rn,e*.76,2.685,0,.033,7.2,i,"z");for(let s=-3;s<=3;s++){let r=new Ke;r.position.set(e*.766,2.685,s*.83),jd.push(r)}for(let s of[-2.88,2.88])G(rn,e*.754,2.134,s,.036,1.113,i);let n=It(hn,0,0,e*2.89);$m.push(n),H(n,0,.448,0,2.293,.173,.407,5453613,.064),G(n,0,.541,0,.391,.111,11232324);for(let s of[-1,1])G(n,0,.32,.722*s,.082,1.924,3681073,"x"),H(n,s*.638,.454,0,.13,.161,1.915,5452594,.044);for(let s of[-1,1]){H(n,s*1.14,.37,0,.087,.23,1.99,5654850,.053);for(let r of[-.722,.722]){let o=It(n,s*.805,.32,r);Qm.push(o),Ud(o,0,0,0,[[0,-.11],[.284,-.11],[.327,-.084],[.327,.081],[.29,.11],[0,.11]],6971488,"x"),G(o,s*.109,0,0,.246,.092,4075571,"x"),Ct(o,new yn(.253,.023,6,24),14923381,s*.133,0,0).rotation.y=dt/2;for(let a=0;a<6;a++){let l=a*Fe/6,c=H(o,s*.164,Math.sin(l)*.137,Math.cos(l)*.137,.019,.031,.15,12945735);c.rotation.x=-l}G(o,s*.171,0,0,.08,.055,12415283,"x"),Vt(o),G(n,s*1.205,.365,r,.129,.133,ln,"x"),G(n,s*1.28,.365,r,.091,.071,11171146,"x"),G(n,s*1.321,.365,r,.051,.021,15390112,"x")}for(let r of[-.32,.32]){G(n,s*1.192,.365,r,.044,.241,2432811);for(let o=0;o<5;o++)G(n,s*1.192,.267+o*.043,r,.08,.026,11436121)}H(n,s*1.19,.244,0,.102,.062,.931,6376256,.019)}Vt(n)}let t=new sn(.012,.012,.005,6);le(rn,0,1.556,0,2.684,.067,9.673,be(16756562,.213),.031);for(let e=-5;e<=5;e++){let n=.231*e;H(rn,n-.106,1.592,0,.017,.009,9.5,e%2?9390897:11561017);for(let s=0;s<4;s++){let r=s===0?-4.749:-4.749+s*2.374+e%2*.574;H(rn,n,1.592,r,.226,.008,.016,9390897);for(let o of[-1,1])Ct(rn,t,16232280,n+o*.068,1.597,r+.076)}}for(let e of[-1,1]){H(rn,e*.58,1.594,0,.023,.009,8.97,12880979);for(let n of[-1,1]){H(rn,n*.89,1.597,e*3.719,.673,.021,.829,4597034,.009);for(let s=-3;s<=3;s++)H(rn,n*.89,1.612,e*3.719+s*.108,.614,.011,.018,15702599)}}for(let e of[-1,1]){H(rn,e*.151,2.75,0,.038,.055,8.544,12610357,.012);for(let n=-4;n<=4;n+=2)H(rn,e*.742,2.758,n*1.063,1.221,.041,.041,16102739,.013),G(rn,e*.758,2.715,n*1.063,.041,.089,12347965)}Jy(),jy(rn),Vt(rn),e1=H(Yi,1.456,1.07,0,.047,.38,.83,Xs(22658),.02),n1=G(Yi,0,3.809,-3.53,.163,.244,km(16761409,!0)),Yl(hn,0,.025,0,2.25,7.08),Vt(Yi)}var ml=0,bm,Sm=0;function ao(i=0){let t=i,e=0;return(n,s,r,o)=>{if(!F.motion)return t=n,e=0,t;let a=Fe*s,l=Math.max(1,Math.ceil(o*90)),c=o/l;for(let u=0;u<l;u++)e+=(a*a*(n-t)-2*a*r*e)*c,t+=e*c;return t}}var Ky=ao(),Qy=ao(),tM=ao(),eM=ao(),nM=ao(1.36),iM=ao(),sM=ao(1.836);function rM(i){let t=Ut?.route,e=Ut?.sign??Ws,n=Ut?e===1?Ut.dist:t.len-Ut.dist:0,s=Gs&&xe==="walk"&&!Ut&&!me,r=s?8.4*Math.sin((Xt-Gs)*.55):Ut?.dist||0,o=qt?.id===5?qt:null,a=0;if(o){o.travel??=0,o.rideTime??=0;let C=(F.motion||o.playing)&&!o.parked?i:0;o.rideTime+=C;let P=24.5,D=P+3.65,I=ne(o.rideTime%D-1.92,0,P),N=o.rideTime%D;o.atPlatform=N<1.17||N>P+2.078;let U=2.46,B=eo.len/(P-U),O=I<U?I*I/(2*U):I>P-U?P-U-(P-I)**2/(2*U):I-U*.5;o.travel=Math.floor(o.rideTime/D)*eo.len+O*B,r=o.travel,a=C>0?B*Math.min(1,I/U,(P-I)/U):0}let l=C=>{if(o)return eo.at(r+C).add(en(kt()));if(s)return en(kt()).add(tt(0,0,-C-r));if(!t)return en(me?.station??kt()).add(tt(0,0,-C*e));let P=n+C*e;return t.at(P).add(tt(0,0,ne(P,0,t.len)-P))},c=2.89*hn.scale.z,u=l(c),h=l(-c),d=u.clone().sub(h);if(Zn=me?me.facing===1?0:dt:Math.atan2(-d.x,-d.z),hn.position.copy(u).lerp(h,.5),me&&hn.position.fromArray(me.car),hn.rotation.y=Zn,Ut?.correction!==void 0&&F.motion){let C=Ut.correction/1.52,P=1.8*Math.sin(dt*(1-(1-C)**3));hn.position.z-=e*P,r+=P}sa=0;for(let C=0;C<2;C++){let P=C?-c:c,D=l(P+.57).sub(l(P-.57)),I=Math.atan2(-D.x,-D.z)-Zn;$m[C].rotation.y=I,sa+=(C?-1:1)*Math.sin(I)}sa/=hn.scale.z;let f=o||Ut||(s?Gs:null);f&&(ml+=f===bm?r-Sm:r),Sm=r,bm=f;for(let C of Qm)C.rotation.x=-ml/.327;for(let C of i1)C.rotation.x=ml*.912;let p=(o?a:on)/8.89,x=ne(sa*p*p,-.19,.19),g=F.motion&&on>.04?Sr:0,m=F.motion?x:0;Yi.rotation.z=Ky(-m*.126,1.46,.49,i),Yi.rotation.x=Qy(-g*.007,1.62,.51,i),Yi.position.y=F.motion?p*(Math.sin(ml*4.47)*.0036+Math.sin(ml*9.01)*.0017):0;let y=tM(.124*g,1,.23,i),M=eM(m*.76,.93,.25,i);for(let[C,P]of jd.entries()){let D=F.motion?.013*Math.sin(Xt*2.24+C*.61):0;P.rotation.z=M+D,P.rotation.x=y*(.99+C%3*.023)+D*.69,P.updateMatrix(),ra.setMatrixAt(C,P.matrix)}ra.instanceMatrix.needsUpdate=!0;let _=n-1.76*hn.scale.z*e,b=1.36;if(t&&t.id!==0){let C=Bn(ne((Math.min(_-18,t.len-14-_)+4)/4,0,1));b-=C*(.238+.052*Math.abs(Math.sin((_-18)*dt/22))),t.id===3&&(b=je(b,.798,Bn(ne((Math.min(_,t.len-_)-39)/6,0,1))))}let S=nM(b,3.97,.71,i)-Yi.position.y+Yi.rotation.x*1.76;Ml.scale.y=S/1.36,Ml.scale.z=Math.sqrt(1+(1.36**2-S**2)/(4*1.155**2)),Ml.position.y=3.69*(1-Ml.scale.y);let w=xe==="walk"&&!Gs||!!o&&o.atPlatform&&F.motion;eu=F.motion?ne(eu+(w?i:-i)/.67,0,1):Number(w);for(let C of Km)C.position.x=C.userData.z-Math.sign(C.userData.z)*Bn(ne((eu-.16)/.84,0,1)),C.position.z=.061*Bn(ne(eu/.21,0,1));let v=F.motion?Math.min(1,i*5.3):1;mr.scale.y=je(mr.scale.y,kl?.4:1,v),mr.position.y=1.629+mr.scale.y*.558,mr.userData.sash.position.y=1.629+mr.scale.y*.94;let T=me?.skin??F.skin;if(ym!==T){ym=T;let C=be(T?1347560:16719898,.38);Nd.material=C,s1.material=be(T?2209521:16725035,.34);for(let P of uu)P.material=C}Jd.color.setRGB(.39+ne(Sr*.84,0,1)+Cn*.26,.012,.008),n1.visible=F.bell,e1.visible=F.tag,t1.rotation.z=1.44*(1-He),r1.rotation.z=sM(1.836*(1-2*p),3.3,.64,i),Xr.rotation.x=iM(Ut?Ut.autoSlow||vi<0?.56:-.264*vi:0,3.26,.65,i);let E=De?1:Ut?Ut.autoSlow||vi<0?0:vi===0?1:2:Cr().some(qs)?2:0;fu[0].color.set(E===0?16729124:6495258),fu[1].color.set(E===1?16757542:6832661),fu[2].color.set(E===2?6159533:1202503)}var o1;function oM(){let i=It(Pe),t={value:0},e=new Ke,n=Qi({vertexColors:!0,shininess:66,specular:7825474}),s=n.onBeforeCompile;n.customProgramCacheKey=()=>"nami-koi",n.onBeforeCompile=l=>{s(l),l.uniforms.koiTime=t,l.vertexShader=`uniform float koiTime;
    attribute vec2 cadence;
    attribute float paddle;
   `+l.vertexShader.replace("#include <beginnormal_vertex>",`
    #include <beginnormal_vertex>
    float beat=koiTime*cadence.x+cadence.y;
    float stride=beat+.46*sin(beat*.24);
    float flex=max(.0,.48-position.z);
    float wavePhase=stride+position.z*4.65;
    float waveAmp=.101*flex*flex;
    float slope=waveAmp*4.65*cos(wavePhase)-.202*flex*sin(wavePhase);
    objectNormal.z-=objectNormal.x*slope;
   `).replace("#include <begin_vertex>",`
    #include <begin_vertex>
    transformed.x+=waveAmp*sin(wavePhase);
    transformed.y+=paddle*sin(stride*.5+position.z*4.)+.007*flex*sin(stride*.36);
   `),l.fragmentShader=l.fragmentShader.replace("#include <opaque_fragment>",`
    outgoingLight+=diffuseColor.rgb*vec3(.64,.39,.29)*(.78+.22*max(.0,Nw.y));
    #include <opaque_fragment>`)};function r(l){let c=[],u=[],h=[],d=[];function f(S,w,v){let T=c.length/3;for(let E=0;E<=S;E++)for(let C=0;C<w;C++){let P=Fe*C/w,[D,I,N,U,B=0]=v(E/S,Math.cos(P),Math.sin(P),E);if(c.push(D,I,N),u.push(U.r,U.g,U.b),h.push(B),!E)continue;let O=T+(E-1)*w+C,z=T+(E-1)*w+(C+1)%w;d.push(O,O+w,z,z,O+w,z+w)}}let p=Ce(16774876),x=Ce(16755974),g=Ce(16724486),m=Ce(1642265),y=[g,Ce(16597507),x][l],M=[[.59,0,0],[.567,.059,.058],[.535,.086,.076],[.476,.116,.096],[.412,.138,.111],[.361,.149,.125],[.301,.158,.139],[.255,.162,.145],[.183,.166,.15],[.12,.166,.15],[.058,.162,.146],[.012,.156,.143],[-.055,.146,.133],[-.102,.131,.123],[-.178,.114,.107],[-.23,.093,.094],[-.296,.072,.077],[-.343,.054,.064],[-.409,.038,.051],[-.475,.029,.047],[-.51,0,0]];f(M.length-1,20,(S,w,v,T)=>{let[E,C,P]=M[T],D=v+.18*w+.19*Math.sin(21*E+3*w),I=E+.043*w+.013*v,U=(l===0?D>-.56&&(I>.235||I<.09&&I>-.26):l===1?D>.02&&(I>.32&&I<.54||I<.22&&I>.04||I<-.105&&I>-.316):D>-.64)?y:p;return l===2&&D>.84&&(U=Ce(16765752)),l===0&&I<-.315&&D>-.2&&(U=x),[C*w,P*v+.012-.036*E,E,U]});for(let S of[-1,1]){let w=function(v,T,E,C,P,D,I){f(5,8,(N,U,B)=>[S*v+C*U*Math.sin(dt*N),T+P*B*Math.sin(dt*N),E+D*Math.cos(dt*N),I])};f(9,8,(v,T,E)=>{let C=Math.pow(Math.sin(dt*v),.62),P=.15*v*v+.026;return[(.022*C+.023*(1-v))*T,S*P+.016+E*(.079*C+.028*(1-v)),-.414-.43*v,v>.81?p:v>.47?x:y]});for(let v of[!1,!0])f(7,8,(T,E,C)=>{let P=Math.pow(Math.sin(T*dt),.65),D=v?.62:1,I=.197*T+.074*P+.078*P*E,N=.018*P*C*S-.054*P+.025*T;return[S*(v?.071:.115)+I*D*S,N*D-(v?.052:.039),(v?-.14:.297)-.326*T*D,T>.79?p:T>.41?x:y,.064*T*D]});w(.118,.033,.456,.032,.036,.038,x),w(.132,.042,.465,.027,.027,.03,m),w(.146,.056,.481,.009,.009,.01,p)}f(9,6,(S,w,v)=>{let T=Math.pow(Math.sin(dt*S),.58)*(1-.64*S);return[.019*w*T,.095+.093*T-.026*S+v*.064*T,.123-.43*S,v>.63?p:x]});let _=new Re;for(let[S,w,v]of[["position",c,3],["color",u,3],["paddle",h,1]])_.setAttribute(S,new jt(w,v));_.setIndex(d),_.computeVertexNormals(),_.setAttribute("cadence",new Fr(new Float32Array([6.3+l*.52,l*2.26,7.54-l*.37,l*1.33+1]),2));let b=new ti(_,n,2);return b.instanceMatrix.setUsage(jo),b.boundingSphere=new as(tt(7.9,0,-2.8),9),i.add(b),b}let o=[0,1,2].map(r),a=$i.map((l,c)=>{let u=new Oi(Array.from({length:24},(d,f)=>{let p=f*Fe/24,x=.26*Math.sin(c*4+3*p);return tt(7.8+(2.85+x)*Math.sin(p)+.45*Math.sin(2*p),0,-3.15+(4.97+x)*Math.cos(p))}),!0),h=u.getSpacedPoints(96);return l.traverse(d=>{if(!d.isInstancedMesh||!d.parent.userData.detail||d.geometry!==da&&d.geometry!==si&&!Ki.includes(d.geometry))return;let f=new Te,p=f.elements;for(let x=0;x<d.count;x++){d.getMatrixAt(x,f);let g=p[12],m=p[13],y=p[14];if(m>-1.86||g<2.9||g>14||y>6||y<-12)continue;let M=f.getMaxScaleOnAxis()*1.1;if(m+M<=-2.6)continue;let _=1/0;for(let w of h)_=Math.min(_,(w.x-g)**2+(w.z-y)**2);let b=Math.max(0,Math.sqrt(_)-.97);if(b>=M)continue;let S=Math.min(Math.sqrt(M*M-b*b),1.1*Math.hypot(p[1],p[5],p[9]));m+S>-2.6&&(p[13]=-2.6-S,d.setMatrixAt(x,f),d.instanceMatrix.needsUpdate=!0)}}),u});o1={shoal:i,clock:t,pose:e,pairs:o,routes:a,a:tt(),b:tt(),phase:[.984,.475,.89,.56,.065,.39],size:[1.09,.97,.83,1.06,.92,.76]}}function aM(){let{shoal:i,clock:t,pose:e,pairs:n,routes:s,a:r,b:o,phase:a,size:l}=o1,c=-1,u=2916;for(let f=0;f<$i.length;f++){let p=te.position.distanceToSquared($i[f].position);p<u&&(u=p,c=f)}if(i.visible=c!==-1,!i.visible)return;let h=s[c],d=Bn(ne(He*.88,0,1));t.value=Xt,i.position.copy($i[c].position),i.position.y=In.position.y;for(let f=0;f<6;f++){let p=Xt*.45+f*1.7,x=(a[f]+Xt*.041+.006*Math.sin(p)+.002*Math.sin(.93*Xt+f))%1,g=(x+.008)%1;h.getPointAt(x,r),h.getPointAt(g,o);let m=(f%2?1:-1)*(f<2?-1:1)*(.09+.36*d)*(.71+.29*Math.cos(p)),y=Math.atan2(o.x-r.x,o.z-r.z);e.position.set(r.x+m*Math.cos(y),-.331*l[f]-.058-d*(.16+.115*Math.cos(p)),r.z-m*Math.sin(y)),e.rotation.set(.04*d*Math.sin(p),y,.079*Math.sin(1.37*Xt+f),"YXZ"),e.scale.setScalar(l[f]),e.updateMatrix(),n[f>>1].setMatrixAt(f%2,e.matrix)}for(let f of n)f.instanceMatrix.needsUpdate=!0}function Yr(i,t,e,n,s,r=!1){let o=[],a=[];for(let c=0;c<e.length;c++)for(let u=0;u<t;u++){if(o.push(...n(e[c],u*Fe/t)),!c)continue;let h=(c-1)*t+u,d=(c-1)*t+(u+1)%t,f=h+t,p=d+t;r?a.push(h,f,d,d,f,p):a.push(h,d,f,d,p,f)}let l=new Re;return l.setAttribute("position",new jt(o,3)),l.setIndex(a),l.computeVertexNormals(),Ct(i,l,s)}function wm(i,t,e,n,s,r){let o=tt(...e).sub(tt(...t)),a=Ct(i,r,s);a.position.set(...t).addScaledVector(o,.5),a.scale.set(n,o.length(),n),a.quaternion.setFromUnitVectors(Ve,o.normalize())}function a1(){let i=new qn,t=new sn(1,1,1,5,1,!0),e=new sn(1,1,1,8),n=(b,S,w,v)=>wm(i,b,S,w,v,t),s=(b,S,w,v)=>wm(i,b,S,w,v,e),r=16772557,o=11164467,a=1196897,l=16759619,c=15352357,u=([b,S,w,v],T)=>{let E=Math.cos(T);return[S*Math.sin(T)*(1-.295*E),b+v*E*E*(1+.5*E),E*w]},h=(b,...S)=>Yr(i,20,S,u,b),d=[.066,.865,2.75,0],f=[.165,.917,2.832,0],p=[.484,.998,3.014,.091],x=[.566,1.003,3.075,.092],g=[.641,.965,3.056,.095];h(11153445,[-.716,.01,1.74,0],[-.4,.553,2.35,0],d),h(a,d,f),h(r,f,p),h(c,p,x),h(o,x,g,[.677,.002,.008,0]),H(i,0,.743,-.22,1.105,.31,1.64,r),H(i,0,.919,-.22,1.21,.073,1.713,a);for(let b of[-1,1]){for(let w=-1;w<=1;w++)H(i,b*.562,.782,-.22+w*.467,.038,.152,.323,a);n([0,7.14,0],[0,.793,b*3.083],.017,11896143),n([0,4.81,0],[b*.928,.64,-.74],.015,6901044);for(let w of[-1.48,-.8,.82,1.48]){let v=.963*Math.sqrt(1-(w/2.967)**2)*(1-.295*w/2.967);s([b*(v-.042),.37,w],[b*(v+.019),.37,w],.077,l),s([b*(v+.014),.37,w],[b*(v+.026),.37,w],.054,a)}let S=[[-1.91,.846],[-1.07,.995],[.858,.846],[1.818,.636],[2.632,.353]];for(let w=0;w<S.length;w++){let[v,T]=S[w];n([b*T,.613,v],[b*T,.902,v],.023,l),w&&n([b*T,.902,v],[b*S[w-1][1],.902,S[w-1][0]],.016,r)}}s([0,.634,0],[0,7.481,0],.064,o);for(let b of[1.126,5.94,7.202,7.447])s([0,b-.038,0],[0,b+.036,0],.09,l);let m=It(i);for(let b of[-1,1]){let S=b===1,w=S?c:1208218,v=S?16776946:16772549,T=S?7.16:5.874,E=(P,D)=>{let I=je(1.159+.194*P,T,D),N=(1-D)*(2.562+(S?.977:.372)*D);return[(.463-.23*D)*Math.sin(P*dt)*(1-D)+.093*P*(1-D),I,b*(.114+P*N)]},C=[0,.039,.212,.396,.578,.62,.685,.721,.857,.999];for(let P=1;P<C.length;P++){let D=[],I=[];for(let U of[C[P-1],C[P]])for(let B=0;B<=5;B++)D.push(...E(B/5,U));for(let U=0;U<5;U++)I.push(U,U+1,U+6,U+6,U+1,U+7);let N=new Re;N.setAttribute("position",new jt(D,3)),N.setIndex(I),N.computeVertexNormals(),Ct(m,N,P===1||P===6?w:P===7?l:v)}for(let P of[.212,.396,.578])for(let D=0;D<5;D++)n(E(D/5,P),E((D+1)/5,P),.014,15382903);for(let P=0;P<5;P++)n(E(1,P/5),E(1,(P+1)/5),.026,w);s([0,1.103,b*.05],[.095,1.3,b*2.748],.047,o),s([.093,1.298,b*2.639],[.095,1.301,b*2.776],.058,l),n([.093,1.298,b*2.655],[.006,.73,b*2.296],.018,7947050),s([-.062,1.249,b*2.647],[.151,1.249,b*2.647],.082,l)}let y=Vt(m);y.material=Qi({vertexColors:!0,side:fi,shininess:24,specular:2172978});let M=It(i,0,7.391,0),_=new Re;return _.setAttribute("position",new jt([0,.084,0,0,-.247,0,.096,.032,.316,.096,-.18,.316,-.034,-.11,.868],3)),_.setIndex([0,1,2,2,1,3,2,3,4]),_.computeVertexNormals(),Ct(M,_,Qi({color:c,side:fi,shininess:19})),M.name="pennant",Vt(i),i}function l1(){let i=new qn,t=16776691,e=1717835,n=16751380,s=([m,y,M,_],b)=>[M*Math.sin(b),y+_*Math.cos(b),m];Yr(i,9,[[-.34,.086,.003,.003],[-.32,.09,.061,.064],[-.264,.088,.088,.089],[-.18,.071,.088,.091],[-.113,.022,.103,.117],[.037,.001,.118,.119],[.172,.015,.085,.077],[.295,.047,.019,.019]],s,t,!0),Yr(i,6,[[-.46,.054,.002,.004],[-.414,.077,.024,.017],[-.323,.084,.039,.034]],s,n,!0);let r=new Ns(1);for(let m of[-1,1])Ct(i,r,e,m*.076,.113,-.288).scale.set(.019,.021,.02),Ct(i,r,n,m*.044,-.046,.191).scale.set(.027,.019,.093);Vt(i);let o=It(i,0,.039,.182);Yr(o,8,[[0,0,.059,.029],[.112,0,.109,.02],[.207,.011,.126,.013],[.243,.015,.021,.003]],s,15594751,!0),o.name="tail";let a=([m,y,M,_,b],S)=>[m,y+b*Math.sin(S),M+_*Math.cos(S)],l=[.696,.054,.063,.088,.025],c=It(i,.046,.039,-.037);Yr(c,7,[[0,0,0,.135,.043],[.191,.042,-.01,.156,.043],[.369,.102,-.044,.137,.04],[.48,.137,-.042,.127,.038],[.561,.119,-.02,.115,.029],l],a,t,!0),Yr(c,7,[l,[.787,.014,.112,.073,.018],[.888,-.046,.196,.041,.011],[.926,-.078,.26,.002,.002]],a,e,!0);let u=Vt(c),h=u.geometry,d=h.attributes.position,f=d.clone(),p=h.attributes.normal,x=p.clone();for(let m=0;m<f.count;m++){let y=Math.max(0,(d.getX(m)-.385)/.55);f.setY(m,d.getY(m)+.254*y*y);let M=tt().fromBufferAttribute(p,m);M.x-=.92*y*M.y,M.normalize(),x.setXYZ(m,M.x,M.y,M.z)}h.morphAttributes.position=[f],h.morphAttributes.normal=[x],u.updateMorphTargets(),c.name="starboard";let g=c.clone();return g.name="port",g.position.x*=-1,g.scale.x=-1,i.add(g),i}function lM(){let i=l1();for(let e=0;e<11;e++){let n=i.clone(),s=[n.getObjectByName("port"),n.getObjectByName("starboard")];n.scale.setScalar(e<2?1.12-e*.064:.972),n.rotation.order="YXZ",Pe.add(n),Om.push({o:n,wing:s,tail:n.getObjectByName("tail")})}let t=a1();for(let[e,n]of[[46,-61],[4,-79],[51,-182],[-60,-254],[192,-326],[153,-442],[90,-547],[231,-565],[9,-633],[78,-312]]){let s=t.clone();s.position.set(e,0,n),s.rotation.order="YXZ",Pe.add(s),zm.push(s)}}function cM(){let i=hn.position;for(let[t,{o:e,wing:n,tail:s}]of Om.entries()){let r=Xt*(.424+.013*t)+t*.91,o=Xt*(10.83+.152*t)+t*2.42,a=Bn(ne((Math.cos(r*1.84+t)+.016)*1.35,0,1)),l=.054*a*Math.sin(o-.8);if(t<3){let c=r*1.13-1.048,u=c+1.326,h=2.64*Math.cos(c),d=3.688*Math.cos(u);e.position.set(i.x+6.879+t*3.144+2.64*Math.sin(c),i.y+4.713-t*.637+.588*Math.sin(r*1.274)+l,i.z-9.61-t*5.345+3.688*Math.sin(u)),e.rotation.y=Math.atan2(-h,-d),e.rotation.z=.149+1.3/(h*h+d*d)+.074*Math.sin(r*2.12+t)}else{let c=Xt*(.163+.003*t)+t*2.38;e.position.set(i.x+48*Math.sin(c),10.72+2.326*Math.sin(r*1.26)+l,i.z+40*Math.cos(c)),e.rotation.y=Math.atan2(-48*Math.cos(c),40*Math.sin(c)),e.rotation.z=.256+.138*Math.sin(r*1.37)}e.rotation.x=.087*Math.cos(r*1.274)+.042*a*Math.sin(o+.32),s.rotation.x=.109*Math.sin(r*2.327)+.116*a*Math.sin(o-.85),s.rotation.y=.115*Math.sin(r*1.33+t);for(let c=0;c<2;c++){let u=c?1:-1,h=n[c];h.rotation.z=u*(.056+.036*Math.sin(2.88*r)+.556*a*Math.sin(o))-.21*e.rotation.z,h.rotation.y=u*(-.047-.064*a*(1+Math.cos(o))),h.children[0].morphTargetInfluences[0]=.147*Math.cos(2.37*r+t)-.86*a*Math.cos(o-.28)}}for(let[t,e]of zm.entries()){let n=Xt*(1.237+.024*t)+t*2.132;e.position.y=In.position.y+.081*Math.sin(n)+.026*Math.sin(1.715*n),e.rotation.y=.78+t*.38+.052*Math.sin(.366*n),e.rotation.z=.063*Math.sin(n+.413),e.rotation.x=.026*Math.cos(.762*n+t);let s=e.getObjectByName("pennant");s.rotation.y=.284*Math.sin(Xt*4.39+t)+.147*Math.sin(7.619*Xt+t),s.rotation.x=.058*Math.cos(Xt*5.453+t)}}var du,bl,pu,mu,Sl,gu,xu,wl,na,xi=new Ke;function Wi(i,t,e){let n=new ti(i,t,e);return n.frustumCulled=!1,n.instanceMatrix.setUsage(jo),n.count=0,Pe.add(n),n}function hM(){du=Wi(new sn(.75,1,1,6),be(9370365,.205),40),bl=Wi(new Ns(1,0),new Qn({transparent:!0,depthWrite:!1,blending:ds,color:16776406}),64);let i=new Qn({transparent:!0,blending:ds,depthWrite:!1,fog:!1});pu=Wi(new Ns(1,0),i,1152),mu=Wi(new sn(.52,1,1,5),i,1152);let t=i.clone();t.opacity=.135,gu=Wi(si,t,1152),Sl=Wi(new sn(.37,1,1,4),new Qn({transparent:!0,depthWrite:!1,color:12316415}),1152),xu=Wi(new yn(1,.032,5,42),new Qn({transparent:!0,opacity:.69,depthWrite:!1,color:14483453}),12),wl=Wi(si,be(6547711,.62),372),na=Wi(si,Xs(16580607),372)}function Gn(i,t,e,n,s,r){xi.position.copy(t),xi.scale.set(e,n,s),xi.updateMatrix(),r&&i.setColorAt(i.count,r),i.setMatrixAt(i.count++,xi.matrix)}function ku(...i){for(let t of i)t.instanceMatrix.needsUpdate=!0,t.instanceColor&&(t.instanceColor.needsUpdate=!0)}function uM(){du.count=bl.count=xu.count=wl.count=na.count=0;let i=no[0],t=te.position.distanceTo(en(0))<58,e=ne(He*1.31,0,1),n=In.position.y+.061;if(xi.rotation.set(0,0,0),t&&e>.01)for(let s=0;s<12;s++){let r=s%2===0?1:-1,o=(Xt*.76+s*.592)%1,a=1+Math.floor(s*.5),l=i.spans[a].o,c=tt(1.273*r,-.262,.368).applyEuler(l.rotation).add(l.position),u=Math.max(0,c.y-n),h=c.clone();h.y=n,h.x+=.099*r,xi.rotation.set(dt/2,0,0);let d=.185+o*.663;if(u>.06&&Gn(xu,h,d,d,(1-o)*e*.91),xi.rotation.set(0,0,0),u>.06)for(let p=0;p<2;p++){let x=c.clone();x.z+=p*.122,x.x-=p*.066*r;let g=e*(.017+.005*Math.sin(6.2*Xt+s*7+p)),m=u*(.36+.2*Math.cos(3*Xt+s+p*2.3));x.y-=m*.5,Gn(du,x,g,m,g);for(let y=0;y<4;y++){let M=(y*.25+Xt*1.91+s*.17+p*.53)%1,_=x.clone();_.y=c.y-m-(u-m)*(.54*M+.46*M*M),_.x+=M*.064*r,_.z+=.025*Math.sin(M*5+p),Gn(wl,_,g*1.34,g*3.37,g*1.34),y%2===0&&Gn(na,_,g*.927,g*2.19,g*.95)}}for(let p=0;p<11;p++){let x=(o+p*.69)%1,g=p*2.3999,m=.81+.47*Math.sin(p*7.17),y=h.clone();y.x+=m*.73*x*Math.cos(g),y.z+=m*x*Math.sin(g),y.y+=4.1*x*(1-x)*(.27+m*.44)*e;let M=(.015+.033*(p%4)/4)*(1-.58*x)*e;Gn(wl,y,M*1.52,M*2.66,M*1.52),y.y+=M*.47,Gn(na,y,M,M*1.81,M)}let f=Math.max(0,Math.cos(Xt*2.74+1.86*s))**17;if(f>.02){let p=tt(.759*r,.03,.11).applyEuler(l.rotation).add(l.position);Gn(bl,p,.032*f,.203*f,.034*f),Gn(bl,p,.22*f,.031*f,.072*f)}}if(De&&F.motion&&De.route?.spans.length>0){let s=De.route.spans;for(let r=0;r<110;r++){let o=s[r%s.length],a=(Xt*1.71+r*.746)%1,l=tt((r%2?1:-1)*(1.15+a*1.35),0,Math.sin(r*31)*(o.hinge?.72:2.8)).applyEuler(o.o.rotation).add(o.o.position);l.y=n+3.22*a*(1-a);let c=(1-.63*a)*Math.sin(dt*De.time/2.14);Gn(na,l,.037*c,.081*c,.034*c)}}ku(xu,wl,na,du,bl)}var wr=[],c1=[],Vl=0;function fM(){hM(),lM(),oM(),mM();for(let i=0;i<1050;i++)c1.push([vt(),vt(),vt(),vt()])}function $d(i){let t=i.clone().project(te);return[(t.x+1)*innerWidth*.5,(1-t.y)*innerHeight*.5,t.z<1&&t.z>=-1]}function Md(i,t,e,n,s=1,r=0,o=!1){let a=performance.now();for(let l=0;l<96;l++){let c=l*2.399963,u=Math.sqrt(1-(2*l/96-1)**2),h=(9+vt()*8)*s,d=Math.cos(c)*h*u,f=(2*l/96-1)*h,p=Math.sin(c)*h*u;if(o){let x=l*Fe/96,g=15*(.69+.31*Math.sin(3*x));d=Math.cos(x)*g,f=Math.sin(x)*g,p=vt()*1.4}wr.push({x:i,y:t,z:e,dx:d,dy:f,dz:p,life:1.65+vt()*.9,t:a+r,color:l%7?n:"#ffeca5"})}F.motion&&(xs.flare.value=.85),!r&&Qe&&setTimeout(()=>{Qe&&Ys(.31,.88,128)},235)}function dM(i){pu.count=mu.count=gu.count=0;let t=me?.station===5||Tn&&kt()===5;if(!Qe&&!t&&!wr.length)return;let e=(i-Qe)*.001;if((Qe||t)&&e>Vl){let n=en(5);Vl=e+(F.motion?1.22:3.3);let s=["#ffbc5a","#84eeff","#ff8fac","#ffe597"],r=Math.floor(e/1.22),o=Qe&&e>21;Md(n.x-12+vt()*18,17+vt()*7,n.z-33-vt()*9,o?"#ffcf72":s[r%4],1,0,o),F.motion&&(r%2===0||o||t)&&(Md(n.x+11,15+vt()*6,n.z-40,s[(r+2)%4],.62,310),Md(n.x-32,20+vt()*6,n.z-38,"#ffcb73",.78,620)),Qe&&[1,6,11].includes(Math.floor(e/1.58))&&Kd()}wr=wr.filter(n=>{let s=(i-n.t)/1e3;if(s<0)return!0;if(s>n.life)return!1;function r(d){let f=F.motion?(1-Math.exp(-d*1.32))*.88:.71;return tt(n.x+n.dx*f,n.y+n.dy*f-(F.motion?2*d*d:0),n.z+n.dz*f)}let o=r(s),a=r(Math.max(s-.202,0)),l=o.clone().sub(a),c=ne((1-s/n.life)*1.77,0,1),u=Ce(n.color).multiplyScalar(c*1.22),h=.045+c*.081;if(xi.rotation.set(0,0,0),Gn(pu,o,h,h*1.15,h,u),Gn(gu,o,h*2.46,h*2.46,h*2.46,u),F.motion&&l.length()>.001){let d=l.length();xi.quaternion.setFromUnitVectors(Ve,l.normalize()),Gn(mu,o.clone().lerp(a,.5),h*.62,d,h*.62,u.multiplyScalar(.77))}return!0}),ku(pu,mu,gu)}function pM(i,t){if(cM(),aM(),uM(),gM(),Sl.count=0,qi>.02){Sl.material.opacity=qi*.53,xi.rotation.set(.01,0,.183);for(let[e,n,s,r]of c1){let o=((e+Xt*.063)%1-.5)*25,a=(1-(n+Xt*.885)%1)*16-7,l=(s-.5)*24;pn&&o*o+l*l<6.5||Gn(Sl,tt(o,a,l).add(te.position),.009,.14+r*.27,.009)}ku(Sl)}xs.flare.value*=Math.exp(-t*3.5),dM(i)}var Tl,vu,Tm=[[1.296,3.041,4.766],[.974,1.32,5.083],[-.798,1.385,5.024],[1.425,1.464,1.768],[1.422,2.797,-2.096],[-.51,4.367,2.915],[.95,5.039,1.763],[-1.255,2.894,4.878],[1.373,.611,-1.32]];function mM(){let i=new Qn({transparent:!0,depthWrite:!1,fog:!1,blending:ds});Tl=Wi(new Ns(1,0),i,92),vu=Wi(si,Xm,92)}function gM(){Tl.count=vu.count=0;let i=Xt*.961;if(te.position.distanceTo(hn.position)>61||qt?.id===5)return;xi.rotation.set(0,0,0);let t=en(me?.station??kt());if(te.position.distanceTo(t)<51)for(let n=0;n<88;n++){let s=Math.floor(n/8),r=(i*.278+n*.068+s*.3)%1,o=tt(3.368+4.61*(1+Math.sin(s*4.123))+.147*Math.cos(n*33+i*2),In.position.y-.133-1.931*(1-r),-4+10.1*Math.sin(s*7.465)+.329*Math.cos(n*89+r*5)).add(t),a=.033*(1+.27*Math.cos(n*447.2))*Math.pow(Math.sin(r*dt),.37);Gn(vu,o,a,a*1.14,a,Ce(n%3?9370363:16318463))}let e=(n,s,r,o)=>{let a=te.position.distanceTo(n),l=ne(a*.0057,.026,.204)*s,c=Ce(o).multiplyScalar(.052+.731*s);for(let u=0;u<2;u++)xi.quaternion.copy(te.quaternion),xi.rotateZ(r+u*dt*.5),Gn(Tl,n,l*(u?1.84:1.23),l*.078,l*.082,c),Gn(Tl,n,l*.286,l*.145,l*.091,c)};if(!pn&&!Tn&&qt?.id!==3&&F.motion){hn.updateWorldMatrix(!0,!1);for(let n=0;n<Tm.length;n++){let s=tt(...Tm[n]).applyMatrix4(hn.matrixWorld),r=te.position.clone().sub(s).normalize(),o=Math.max(0,Math.sin(i*(.782+.068*n)+n*2.721+r.x*.72))**29;o>.135&&e(s,o*(1-.68*Cn),.094+r.x*.249,16772550)}}if(F.motion)for(let n=0;n<56;n++){let s=Math.max(0,Math.sin(.912*i+.117*(n%5)*i+n*2.587))**39;if(s<.21)continue;let r=hn.position,o=tt(r.x+6+6*Math.cos(12.937*n)+.12*n,In.position.y+.093,r.z-5+17.7*Math.sin(4.835*n));e(o,s*(1-.673*Cn),-.132+.085*Math.sin(n),14811135)}ku(Tl,vu)}var ii,Jr,Fd,gl,h1=-14,u1=-3.8;function f1(i,t,e,n,s=!0){let r=[],o=[],a=[];for(let h=0;h<n.length;h++){let[d,f,p]=n[h],x=h*68;for(let g=0;g<4;g++){let m=(g<2?1:-1)*(i-e),y=(g===0||g===3?1:-1)*(t-e);for(let M=0;M<=16;M++){let _=(g+M/16)*dt/2,b=Math.sin(_),S=Math.cos(_);r.push(m+(e-f)*b,d,y+(e-f)*S),o.push(b*Math.cos(p),Math.sin(p),S*Math.cos(p))}}if(h)for(let g=0;g<68;g++){let m=x+g,y=x+(g+1)%68;a.push(m-68,y-68,m,m,y-68,y)}}if(s){let h=(n.length-1)*68;for(let d=0;d<68;d++){let f=h+d,p=h+(d+1)%68;a.push(h+68,f,p)}r.push(0,n[n.length-1][0],0),o.push(0,1,0)}let u=new Re;return u.setAttribute("position",new jt(r,3)),u.setAttribute("normal",new jt(o,3)),u.setIndex(a),u}function xM(i){Fd=new cn({uniforms:{centre:{value:tt()},mood:Mt.mood,flux:Mt.flux,clock:Mt.phaseTime},depthTest:!1,depthWrite:!1,vertexShader:`varying vec2 uvp; varying vec3 ray;
    void main(){
      uvp=position.xy;
      ray=vec3(uvp/vec2(projectionMatrix[0][0],projectionMatrix[1][1]),-1.)*mat3(viewMatrix);
      gl_Position=vec4(position.xy,.999999,1.);
    }`,fragmentShader:Ou+`varying vec2 uvp; varying vec3 ray; uniform vec3 centre;uniform vec4 mood;uniform float clock;
    float stand(vec2 p){
      vec2 q=abs(p)-vec2(27.8,33.85);
      return max(0.,length(max(q,0.))+min(max(q.x,q.y),0.)-6.77);
    }
    void main(){
      vec3 paper=mix(vec3( .894,.816,.705),vec3(.355,.636,.792),smoothstep(-1.6,1.8,uvp.x+uvp.y*.71));
      paper+=.071*exp(-1.87*dot(uvp,uvp));
      if(ray.y<-.001){
        vec3 hit=cameraPosition+ray*((centre.y-9.69-cameraPosition.y)/ray.y)-centre;
        vec2 p=hit.xz;
        float s=stand(p),broad=stand(p+vec2(5.3,3.1));
        float fall=.39*exp(-s*.99)+.196*exp(-s*.256)+.40*exp(-broad*.137);
        paper*=1.-vec3(.86,.754,.593)*fall;
        if(s<12.){
          vec3 pool=opticsNet(p*.036,clock);
          float band=exp(-abs(s-3.21)*.281)*(.3+.7*smoothstep(.36,3.2,s));
          paper+=band*(vec3(.042,.137,.119)*max(pool.b-.55,0.)+vec3(.101,.069,.017)*max(pool.g-.89,0.));
        }
        float glint=sin(p.x*.43+p.y*.716)+.42*cos(p.y*.916);
        paper+=vec3(.012,.132,.126)*exp(-abs(s-1.65)*.41)*(.71+.3*glint);
        paper+=vec3(.135,.056,.004)*exp(-abs(s-3.21)*.667)*(.67-.31*glint);
      }
      paper=mix(paper,paper*vec3(.209,.332,.438)+vec3(.005,.022,.057),mood.x);
      paper=mix(paper,paper*vec3(1.11,.799,.647),mood.z*.75);
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
      gl_FragColor=vec4(paper+(grain-.5)*.004,1.);
    }`});let t=Ct(i,new hs(2,2),Fd);t.frustumCulled=!1,t.castShadow=t.receiveShadow=!1,t.renderOrder=-100}function vM(i){let t=new cn({uniforms:{size:Mt.size,back:Mt.sunBase,mirror:Mt.mirror,depthMap:Mt.ztex,ab:Mt.ab,flux:Mt.flux,swell:Mt.swell,clock:Mt.phaseTime,mood:Mt.mood},transparent:!0,depthWrite:!0,vertexShader:`varying vec3 localP,worldP,N;
     void main(){
       localP=position;worldP=(modelMatrix*vec4(position,1.)).xyz;
       N=normalize(normalMatrix*normal)*mat3(viewMatrix);
       gl_Position=projectionMatrix*viewMatrix*vec4(worldP,1.);
     }`,fragmentShader:Ou+`
    varying vec3 localP,worldP,N;
    uniform highp sampler2D back,swell,depthMap,mirror;
    uniform vec4 mood;uniform vec2 size,ab;uniform float clock;
    float depthAt(vec2 p){return ab.x*ab.y/(ab.y-texture2D(depthMap,p).r*(ab.y-ab.x));}
    float gleam(float x,float w){return 1.-smoothstep(w*.3,w+fwidth(x),abs(x));}
    void main(){
      vec3 v=normalize(cameraPosition-worldP);
      vec2 uv=gl_FragCoord.xy/size,p=localP.xz;
      vec3 swellN=facet(swell,p*.039,clock)-.5;
      vec3 normal=normalize(N+smoothstep(.67,.97,N.y)*vec3(swellN.r,0.,swellN.g)*.279);
      vec3 r=reflect(-v,normal);
      float NV=clamp(dot(normal,v),.0,1.);
      float fres=.042+.812*pow(1.-NV,3.84);
      float z=-(viewMatrix*vec4(worldP,1.)).z;
      float dist=clamp(depthAt(uv)-z,0.,17.);
      float water=smoothstep(.15,.97,N.y);
      vec2 off=(mat3(viewMatrix)*normal).xy*(.005+.015*(1.-water))+.008*swellN.rg;
      off*=clamp(dist*.57,0.,1.);
      if(depthAt(uv+off)<z)off*=0.;
      vec3 transmitted=texture2D(back,uv+off).rgb;
      transmitted.r=texture2D(back,uv+off*.921).r;
      transmitted.b=texture2D(back,uv+off*1.079).b;
      vec3 net=opticsNet(p*.041+swellN.rg*.011,clock);
      float caustic=max(0.,net.g-.95)*.28+max(0.,net.b-1.28)*.38;
      vec3 lagoon=mix(vec3(.009,.409,.695),vec3(.012,.715,.673),clamp(.51+.348*swellN.b+.241*cos(p.x*.114+p.y*.124),0.,1.));
      float tone=1.-.614*mood.x-.22*mood.y;
      float t=clamp(.194+.057*dist,.19,.78);
      vec3 body=transmitted*exp(-vec3(.218,.041,.025)*min(8.,dist));
      body=mix(body,lagoon*tone,t*.62)+vec3(.098,.218,.213)*caustic;
      float wash=1.-smoothstep(.02,.56,dist);
      body+=.349*wash*vec3(.85,1.,.95)*water;
      float u=dot(r,vec3(.76,.61,.18)),w=dot(r,vec3(-.29,.72,.56));
      float boxes=gleam(u-.39,.049)+.37*gleam(u-.479,.012)+.84*gleam(w-.567,.044);
      float sparkle=pow(max(0.,dot(r,normalize(vec3(-.76,.54,-.43)))),438.);
      float roll=4.*water*(1.-water);
      vec3 env=mix(vec3(.026,.44,.69),vec3(.84,1.,.995),.42+.37*r.y);
      vec4 model=texture2D(mirror,clamp(vec2(uv.x,1.-uv.y)+swellN.rg*vec2(.012,.033),.002,.998));
      float glassReflect=model.a*smoothstep(.84,.991,N.y);
      vec3 color=mix(body,env,fres*.71);
      color=mix(color,model.rgb,.349*glassReflect*(.681+.61*fres));
      vec3 cutNet=opticsNet(vec2(p.x+p.y,localP.y)*.056-.012*swellN.gb,clock);
      vec3 causticLight=vec3(.037,.174,.139)*max(0.,cutNet.b-.67);
      color+=causticLight*(1.-water)*tone*(.52+.48*smoothstep(-7.,-.5,localP.y));
      color+=vec3(.71,.986,1.)*(boxes*(.069+.47*roll+.236*(1.-water))+.55*roll+.42*sparkle);
      float lens=.46*gleam(localP.y+.69,.082)+.27*gleam(localP.y+.276,.029);
      color+=vec3(.23,.71,.79)*lens*(1.-water);
      gl_FragColor=vec4(color*.869,1.);
    }`}),e=[[-7.52,.422,-1.325],[-7.382,.174,-.783],[-7.144,0,0],[-.898,0,0]];for(let n=1;n<=8;n++){let s=dt*.5*n/8;e.push([-.898+.898*Math.sin(s),.898*(1-Math.cos(s)),s])}Jr=Ct(i,f1(34.71,40.76,6.87,e),t),Jr.renderOrder=-10,Jr.castShadow=Jr.receiveShadow=!1}function _M(){ii=It(Pe),ii.visible=!1,xM(ii),vM(ii);let i=(a,l)=>new Go({color:a,specular:l,shininess:89,fog:!1}),t=i(15506487,16771243),e=i(16764792,16775128),n=i(681339,8912895),s=(a,l,c=!1)=>Ct(ii,f1(34.86,40.91,7.02,l,c),a);s(n,[[-9.66,1.183,-.44],[-9.362,.857,-.25],[-9.118,.722,0],[-8.641,.638,.118]]),s(t,[[-9.395,.914,-.916],[-9.285,.656,-.34],[-9.092,.643,.388],[-9.012,.733,1.13]]),s(e,[[-8.853,.68,-.84],[-8.664,.195,-.54],[-8.529,.011,-.332],[-8.347,0,.21]]),s(n,[[-8.347,0,.02],[-7.889,0,0]]),s(t,[[-7.901,0,0],[-7.544,0,0],[-7.435,.069,.642],[-7.361,.214,1.33],[-7.342,.391,1.56]]),s(e,[[-7.756,-.031,-.1],[-7.601,-.031,.38]]),s(i(7006687,12648435),[[-7.72,.395,.94],[-7.373,.397,1.571]],!0);for(let a of[-1,1]){let l=a<0?-6.313:-1.103,c=s(e,[[l-.059,.186,-.47],[l,.111,0],[l+.053,.168,.64]]);c.name=a<0?"keel":"surfaceBand"}let r=It(ii,34.81,-4.595,0);r.rotation.y=dt/2,G(r,0,0,0,2.216,.333,t,"z"),G(r,0,0,.172,1.918,.156,n,"z"),Ct(r,new yn(1.991,.107,8,48),e,0,0,.252);for(let a of[-1,1]){let l=[];for(let u=0;u<=8;u++)l.push(tt(a*u*.168,.039+.547*Math.sin(u*.366)-.022*u,.315));Ct(r,new rr(new Oi(l),12,.102,7,!1),e);let c=H(r,a*5.776,0,-.046,6.11,.161,.134,t,.063);c.rotation.z=.013*a,H(r,a*9.52,.039,-.051,.493,.493,.152,e,.065).rotation.z=dt/4}let o=[];for(let a=-8;a<=8;a++)o.push(tt(a*.159,-.834+.137*Math.sin(a*.743),.305));Ct(r,new rr(new Oi(o),25,.063,6,!1),e),Vt(r)}function yM(i,t,e,n){let s=Xt-qt.start,r=ne((1-te.aspect)*1.92,0,1),o=1.033-.666*r+ji+(qt.turn??0),a=ne(.47+.38*r+(Ci-.205)*.93+.028*Math.sin(s*.269),.238,1.288),l=te.aspect,c=n?ne(33/l,34,67):28,u=Math.tan(c*dt/360),d=(Math.max((11.86+45.2*Math.sin(a))/.889,53.84/(l*.961))/u+15.8)*Ji;t.copy($i[kt()].position),t.x+=h1,t.z+=u1,t.y+=-7.64+2.1*(Math.sin(a)-.45);let f=Bn(ne((1-Ji)*1.63,0,1));return t.lerp($i[kt()].position.clone().add(tt(-5.432,.592,.13)),f),qt.follow&&t.lerp(e.clone().add(tt(0,1.433,0)),.92),i.copy(t).add(tt(Math.sin(o)*Math.cos(a),Math.sin(a),Math.cos(o)*Math.cos(a)).multiplyScalar(d)),Mt.focus.value=i.distanceTo(t),c}function MM(i){if(qt?.id!==5)return;let t=qt;!Es&&F.motion&&(t.twist=(t.twist||0)*Math.exp(-i*5.85),ji+=t.twist*i,t.auto!==!1&&(t.turn=(t.turn||0)+i*Math.min(1,Math.max(0,(Xt-t.start)*.56))*.047))}function bM(){if(gl&&gl(),qt?.id!==5||!ii)return;let i=$i[kt()],t=[],e=[],n=Pe.fog.density;ii.position.copy(i.position).add(tt(h1,0,u1)),Fd.uniforms.centre.value.copy(ii.position);let s=In.position.y;Jr.position.y=s,Jr.scale.y=(7.515+s)/7.515,ii.getObjectByName("surfaceBand").position.y=s;for(let o of Pe.children)o===i||o===hn||o===ii||o.isLight||o===Rn.target||o.visible&&(t.push(o),o.visible=!1);i.visible||(e.push(i),i.visible=!0),i.traverse(o=>{o.userData.detail&&!o.visible&&(e.push(o),o.visible=!0)});for(let o of Xd)o.visible&&(t.push(o),o.visible=!1);let r=U1[kt()];return r.visible=!0,DM(kt()),EM(kt()),WM(kt()),ii.visible=!0,Pe.fog.density=18e-5,gl=()=>{for(let o of t)o.visible=!0;for(let o of e)o.visible=!1;r.visible=!1,Pe.fog.density=n,ii.visible=!1,gl=null},gl}var d1=[],bd=new Map,p1=Qi({vertexColors:!0,shininess:56,specular:3622224});function Vs(i,t){if(bd.has(i))return bd.get(i);let e=[],n=[],s=[];function r(l,c,u){let h;for(let d=0;d<c.length;d++){let f=[];for(let p=0;p<l;p++){let[x,g,m]=u(c[d],Fe*p/l,p,d);if(p&&m){f.push(f[0]);continue}f.push(e.length/3),e.push(x.x,x.y,x.z);let y=Ce(g);n.push(y.r,y.g,y.b)}if(h)for(let p=0;p<l;p++){let x=(p+1)%l;h[p]!==h[x]&&s.push(h[p],h[x],f[p]),f[p]!==f[x]&&s.push(h[x],f[x],f[p])}h=f}}function o(l,c,u,h=5){let d=l.map(x=>tt(...x)),f=tt(1,0,0),p;r(h,d,(x,g,m,y)=>{if(!m){let _=d[Math.min(d.length-1,y+1)].clone().sub(d[Math.max(0,y-1)]).normalize();Math.abs(_.dot(f))>.97&&(f=tt(0,0,1)),p=f.clone().cross(_).normalize(),f=_.cross(p).normalize()}let M=c[y];return[x.clone().addScaledVector(f,M*Math.sin(g)).addScaledVector(p,M*Math.cos(g)),u[y],!M]})}t(r,o);let a=new Re;return a.setAttribute("position",new jt(e,3)),a.setAttribute("color",new jt(n,3)),a.setIndex(s),a.computeVertexNormals(),bd.set(i,a),a}function SM(){let i=[0,1,2].map(r=>Vs("basalt"+r,o=>{let a=[8,9,7][r];o(a,[[0,0,3301040],[.046,.89,5018313],[.19,1,8309474],[.76,.947,12709623],[.94,.887,14810875],[1,.783,16777215],[1,0,16777215]],([c,u,h],d,f)=>{let p=u*(.952+.076*Math.cos(2.3*r+4.34*f)+.032*Math.sin(2*d-.23));return d+=.079*Math.sin(f*3.43+r)+.084*c,[tt(p*Math.sin(d)+.04*(1-c),c,p*Math.cos(d)),h,!u]})})),t=Vs("agate",r=>{r(7,[[-.81,0,7513281],[-.56,.747,9817071],[.12,1,12708095],[.77,.568,16777188],[.96,0,16777215]],([o,a,l],c,u)=>{let h=a*(.94+.087*Math.cos(u*4.16));return[tt(Math.sin(c)*h+.137*o,o,Math.cos(c)*h),l,!a]})}),e=Vs("fronds",r=>{for(let o=0;o<6;o++){let a=2.39996*o,l=tt(Math.cos(a),0,Math.sin(a)),c=Ve.clone().cross(l),u=.49+.46*(o%3)/2,h=.94-.63*(o%3)/2;r(5,[[0,0,3377794],[.39,.189,6870923],[.69,.16,12055692],[1,0,16776884]],([d,f,p],x)=>{let g=l.clone().multiplyScalar(h*d*d+f*.54*Math.cos(x)).addScaledVector(c,f*Math.sin(x));return g.y=d*u-.03,[g,p,!f]})}}),n=Vs("seaFan",(r,o)=>{let a=[13182265,16733770,16746598,16758665,16773074],l=(c,u,h,d,f,p,x)=>{o([[c,u,h],[c+d*.12,u+f*.22,h+p*.16],[c+d*.8,u+f*.58,h+p*.76],[c+d,u+f*.92,h+p],[c+d,u+f,h+p]],[0,x,x*.75,x*.56,0],a)};l(0,-.12,0,-.044,1.18,.112,.112);for(let c of[-1,1]){let u=c<0?.264:.144;l(-.013,u,.04,c*.583,.606,-.087,.091),l(c*.433,u+.31,-.035,c*.28,.357,.158,.063),l(c*.287,u+.205,.013,c*.039,.439,.072,.069),l(-.022,u+.282,.07,c*.204,.472,.19,.067)}}),s=Vs("seaStar",r=>{r(10,[[0,0,14967040],[.059,.97,16749326],[.165,.58,16760130],[.255,0,16773036]],([o,a,l],c,u)=>{let h=u%2?a*.353:a;return[tt(Math.sin(c)*h,o,Math.cos(c)*h),l,!a]})});return{stones:i,nugget:t,blades:e,coral:n,star:s}}function Am(i){let t=new Map,e=new Ke;function n(r,o,a,l,c,u,h,d,f=0,p=0){e.position.set(o,a,l),e.rotation.set(0,f,p,"YXZ"),e.scale.set(c,u,h),e.updateMatrix(),t.has(r)||t.set(r,[]),t.get(r).push([e.matrix.clone(),Ce(d)])}function s(){for(let[r,o]of t){let a=new ti(r,p1,o.length);o.forEach(([l,c],u)=>{a.setMatrixAt(u,l),a.setColorAt(u,c)}),a.receiveShadow=a.castShadow=!0,i.add(a)}t.clear()}return{put:n,pour:s}}function wM(i,t){let e=41387+t*7321,n=()=>(e=e*16807%2147483647,e/2147483647),s=O=>O[Math.floor(n()*O.length)],{stones:r,nugget:o,blades:a,coral:l,star:c}=SM(),u=i.parent,h=It(u),d=Am(h),f=Am(i),p=[[2596538,5686704,8837548,2668436,12708487],[2321578,8440028,10740440,4436158,12643263],[3300264,6659046,9491679,6469567,13930721],[2324890,6801355,9618363,4699541,16764027],[4155052,6988504,6867663,4431815,12119480],[2652567,7184346,9226954,3909793,16757105]][t],[x,g,m,y,M]=p,_=[2807955,8776580,14283616,3588995],b=[g,y,m,7456455,9951190],S=[],w=(O,z,Y,j,ct,ft,Dt=0,Gt=-6.93)=>{d.put(s(r),O,Gt,z,j,Y-Gt,ct,ft,Dt),S.push({x:O,z,y:Y,w:j,d:ct,turn:Dt})},v=(O,z,Y,j,ct)=>d.put(o,O,z,Y,j,.79*j,j*.83,ct,n()*Fe);function T(O,z,Y,j){d.put(a,O,z-.045,Y,j,j*(1+n()*.33),j,s(_),Fe*n())}let E=t===1?5:8;for(let O=0;O<E;O++){let z=O*8-(t===1?23:32),Y=-29.6-n()*1.45,j=7.1+n()*1.6,ct=1.02+.24*n();w(Y,z,ct,j,6.44,n()>.55?y:m,.19*n()-.09),w(Y-1.7,z-1.2,.25+n()*.48,j+.43,6.88,s(b),-.11);let ft=-21.92-3*(O%2);if(t!==4&&(w(ft,z,.087,4.65,4.92,s(b),0,-6.81),Math.abs(z)>16.3))for(let Dt=0;Dt<3;Dt++){let Gt=ft+3.47+n()*.95,Bt=z-2.34+Dt*2.3;w(Gt,Bt,-.21+n()*.76,1.63,1.84,s(b),n()),v(Gt+.94,-.4,Bt+.33,.75,s(b))}for(let Dt=0;Dt<3;Dt++){let Gt=Y-j+1.35-n()*1.5,Bt=z-3+Dt*2.94+C(),et=2.37+n()*1.16,st=.33+n()*1.57;w(Gt,Bt,st,et,2.74,s(b),n()*.41),w(Gt-2.38,Bt+.36,st-1.06,et*.87,2.36,s([g,x,m]),n()*.29),w(Gt-4.18,Bt-.32,st-2.23,et*.68,1.68,s([g,x]),n()*.75),(Dt===1||n()>.7)&&T(Gt-.65,st,Bt,.84+.87*n()),Dt!==1&&v(Gt-2.83,st-1.03,Bt,.62,s([M,m,g]))}}function C(){return n()*.66-.33}let P=new Te;for(let O of u.children)if(!(!O.isInstancedMesh||O.material!==Ym))for(let z=0;z<O.count;z++){O.getMatrixAt(z,P);let Y=P.elements,j=Y[12],ct=Y[13],ft=Y[14];if(j>-20||ct<.8||S.some(Bt=>Bt.y>ct-.136&&((j-Bt.x)/Bt.w)**2+((ft-Bt.z)/Bt.d)**2<.25))continue;let Dt=Math.min(32.64,ft),Gt=Math.max(2.16,ft-Dt+1.04);w(j,Dt,ct+.037,2.37+n()*.83,Gt,s([m,y]),0),ft<30&&w(j-1.25,ft+.68,ct-.68,2.63,2.72,s(b),.27)}let D=t===1?9:24;for(let O of[-1,1]){let z=O<0?t===1?-23:-32:D;for(let Y=0;Y<7;Y++){let j=-20.67-Y*2.97,ct=z+O*(3.28+1.17*Math.cos(t+Y*1.152)),ft=1.96+n()*.82,Dt=t===1&&O>0&&Y<2?.184:.48+n()*1.13;w(j,ct,Dt,ft,2.63,s(b),C()),w(j+.31,ct+O*1.91,Dt-1.03,2.18,1.95,s([g,m,x]),C()),Y%2===0&&T(j,Dt,ct,1.21);for(let Gt=0;Gt<2;Gt++)v(j+.82*Gt,Dt-.89,ct+O*2.22,.48+n()*.53,s([M,g,m]))}}if(t===0)for(let O=0;O<4;O++){let z=-13-O*1.43,Y=-33+O*7;w(z,Y,-.053,4.69,5.35,g,.075),w(z-2.86,Y-2.67,.147,3.068,3.12,y,.31)}let I=-10.94+(t===2?1.15:0),N=23.45+(t===5?1.43:0),U=-1.43;w(I,N,U,5.68,5.44,8968643,.164);for(let O=0;O<9;O++){let z=.88+O*.568,Y=I+4.29*Math.cos(z),j=N+4.04*Math.sin(z),ct=O===2||O===3?.74:-.58+n()*1.01,ft=1.39+n()*.913;w(Y,j,ct,ft,ft*.91,s(b),n()),(O===2||O===6)&&T(Y,ct,j,1.29);for(let Dt=0;Dt<2;Dt++)v(Y+ft*(n()-.5),ct+.114,j+n()-.42,.38+.41*n(),s([m,y,M,16246454]))}if(d.put(c,I+.36,U+.011,N+.38,1.254,1,1.254,16755814,1.1),t===0){let O=It(h,I+.78,0,N-.36);O.rotation.y=1.127,TM(O)}else for(let O=0;O<(t===4?3:2);O++){let z=I-1.114-O*1.66,Y=N+2.799-O*.967,j=t===4?4.57-O*1.066:.977+.77*n();if(w(z,Y,j,1.218+.38*O,1.348,s([g,m,y]),.14*O),t!==4){T(z,j,Y,1.04);for(let ct=0;ct<3;ct++)v(z+ct*.364-.384,j+.28,Y+.396,.388,M)}}d.pour();let B=[16744799,16758630,16757232,16735293,16769954];for(let[O,z,Y]of[[-7,29,2.85],[-15,25,3.3],[-9,-35,3.14],[-16,-39,2.4],[-31,-39,2.37],[-40,23,2.52],[4,23,3.6],[10,20,3.29],[6,-28,3.7],[1,-34,2.92],[11,-21,3],[12,-10,2.92],[10,6,3.25],[8,12,2.18],[16,11.6,1.53],[15,-14,1.96]]){let j=-3.96-n()*.68;f.put(s(r),O,-7.18,z,Y,7.18+j,Y*.96,s([x,g,m]),.236);for(let ct=0;ct<5;ct++){let ft=ct*2.4,Dt=O+.741*Y*Math.cos(ft),Gt=z+.718*Y*Math.sin(ft),Bt=Y*(.3+.19*n());f.put(o,Dt,j-.33,Gt,Bt,Bt*.75,Bt,s(b),n()*Fe)}for(let ct=0;ct<2;ct++){let ft=1.08+.58*n(),Dt=O-.48+ct*.782;f.put(l,Dt,j-.061,z+ct*.53,ft,ft,ft,s(B),.42+n()*1.03),f.put(a,Dt-.61,j-.07,z-.46,1.13,1.55,.96,s(_),n()*Fe)}(O>0||z>22)&&f.put(c,O+.42,j+.029,z-.657,.86,1,.86,16769167,n()*Fe)}f.pour(),d1[t]=AM(i,t,I,N)}function TM(i){for(let o of[-1,1]){let a=o*1.717,l=It(i,a,1.03,0);l.rotation.z=o*.052,G(l,0,0,0,.235,5.62,16598566);for(let[c,u,h,d]of[[-2.19,.343,.868,1652835],[-1.71,.336,.129,16761143],[2.583,.279,.19,1652835],[2.42,.249,.082,16761143]])G(l,0,c,0,u,h,d);Vt(l),H(i,o*1.592,3.74,0,.83,.228,.825,16598566,.062)}H(i,0,2.731,0,4.978,.303,.337,16598566,.067),H(i,0,3.333,0,.607,1.084,.456,16761143,.06),H(i,0,3.33,.256,.476,.839,.106,1652835,.048);for(let o=0;o<2;o++)H(i,0,3.474-.26*o,.329,.159,.161,.063,16761143).rotation.z=dt/4;let s=o=>3.958+.324*(o/3.076)**4;for(let o=-4;o<=4;o++){let a=.711*o,l=s(a-.356),c=s(a+.356);H(i,a,(l+c)/2,0,.732,.304,.693,16598566).rotation.z=Math.atan2(c-l,.711),H(i,a,(l+c)/2+.211,0,.751,.16,.887,1652835).rotation.z=Math.atan2(c-l,.711)}let r;for(let o=0;o<=10;o++){let a=(o-5)*.33,l=2.204+.377*(a/1.65)**2,c=[a,l,.097];r&&ue(i,r,c,.045,16761143),o%2===1&&(H(i,a,l-.159,.105,.141,.362,.063,16773068).rotation.z=.34),r=c}Vt(i)}function AM(i,t,e,n){let s=Vs("jelly",g=>{g(18,[[0,0,16752337],[.005,.64,16758734],[.009,.98,16776156],[.17,1,16772594],[.54,.818,16746437],[.79,.5,16756187],[.866,0,16771327]],([y,M,_],b)=>{let S=Math.cos(b*6)*.072*(1-y),w=M*(1+.043*Math.cos(b*6));return[tt(Math.sin(b)*w,y+M*S,Math.cos(b)*w),_,!M]})}),r=Vs("tentacles",(g,m)=>{for(let y=0;y<6;y++){let M=y*Fe/6,_=y%2?1.17:1.63,b=[];for(let S=0;S<=6;S++){let w=S/6,v=.493-.239*w,T=M+.7*Math.sin(w*5+y);b.push([v*Math.sin(T),.082-w*_,v*Math.cos(T)])}m(b,[0,.111,.093,.09,.073,.042,0],[16755927,16775879,16767704,16760558,16760270,16766455,16775164],5)}}),o=Vs("sunDrop",g=>{g(7,[[-1,0,6478079],[-.27,1,14154495],[.537,.897,16776652],[1,0,16777215]],([m,y,M],_)=>[tt(y*Math.sin(_),m,y*Math.cos(_)),M,!y])}),a=Vs("sakura",g=>{for(let m=0;m<5;m++){let y=Fe*m/5,M=tt(Math.sin(y),0,Math.cos(y)),_=Ve.clone().cross(M);g(5,[[0,0,16742042],[.52,.302,16758714],[.81,.281,16766940],[1,0,16774636]],([b,S,w],v)=>{let T=M.clone().multiplyScalar(b).addScaledVector(_,S*Math.sin(v));return T.y=.17*b*b-S*.38*Math.cos(v),[T,w,!S]})}}),l=(g,m)=>{let y=new ti(g,p1,m);return y.instanceMatrix.setUsage(jo),y.frustumCulled=!1,i.add(y),y},c=[[18.036,1.92,.697],[17.986,-1.11,.512],[18.13,-8.25,.587],[18.076,8.12,.427]],u=l(s,c.length),h=l(r,c.length),d=l(o,24),f=l(a,11),p=new Ke,x=(g,m,y,M,_,b,S,w,v=0,T=0)=>{p.position.set(y,M,_),p.scale.set(b,S,w),p.rotation.set(0,v,T,"YXZ"),p.updateMatrix(),g.setMatrixAt(m,p.matrix)};return()=>{let g=Xt,m=In.position.y;for(let y=0;y<c.length;y++){let[M,_,b]=c[y],S=g*(1.92+y*.156)+y*1.94+t,w=.5+.5*Math.sin(S+.38*Math.sin(S)),v=M+.216*Math.sin(.429*g+y*3.11),T=_+.889*Math.cos(g*.331+y*.816),E=m-1.32-.126*y+.233*Math.sin(.6*g+2*y)+.133*Math.sin(S-.57),C=b*(1.098-.248*w);x(u,y,v,E,T,C,b*(.813+.323*w),C,.33*g,.104*Math.sin(.72*g+y)),x(h,y,v,E+.019,T,C,b*(1.033-.157*w),C,.33*g+.17*Math.cos(S),.258*Math.sin(.88*g+y))}for(let y=0;y<24;y++){let M=y%4,[_,b]=c[M],S=g*.61+y*5.32,w=(g*(.164+.021*M)+y*.38196)%1,v=(.065+.061*(y%3))*Math.min(1,9*w,12-12*w);x(d,y,_+.392*Math.sin(S),m-3.12+w*3.079,b+.68*Math.sin(S*.57)+1.11,v,v*1.259,v)}for(let y=0;y<11;y++){let M=g*.089+y*2.4,_=.658+1.56*(y%4)/3,b=e+3.253+_*Math.cos(M),S=n-.627+.746*_*Math.sin(M),w=.182+.061*(y%4);x(f,y,b,m+.051+.022*Math.sin(M*13),S,w,w,w,M*3,.084*Math.sin(M*11))}for(let y of[u,h,d,f])y.instanceMatrix.needsUpdate=!0}}function EM(i){d1[i]?.()}var eo=(()=>{let e=new ko,n=(a,l)=>e.add(new zo(a,l)),s=(a,l)=>tt(a,0,l),r=(a,l,c,u)=>{let h=new Yn;h.getPoint=(d,f=tt())=>f.set(a+u*c*Math.cos(dt*d),0,l+u*c*Math.sin(dt*d)),h.getLength=()=>c*dt,h.getPointAt=h.getPoint,e.add(h)};n(s(0,0),s(0,-19)),r(8.56,-19,8.56,-1),e.add(new Br(s(8.56*2,-19),s(8.56*2,-11),s(14.22,-9),s(14.22,-1))),e.add(new Br(s(14.22,-1),s(14.22,7),s(2*8.18,9),s(2*8.18,17))),r(8.18,17,8.18,1),n(s(0,17),s(0,0));let o=e.getLength();return{len:o,at(a){return e.getPoint((a%o+o)%o/o)}}})(),m1=[],pr={};function Sd(i){let t=eo.at(i),e=eo.at(i+.03).sub(eo.at(i-.03)).normalize();return{pt:t,yaw:Math.atan2(-e.x,-e.z),x:-e.z,z:e.x}}function CM(i){let t=eo.len-30,e=Math.round(t/.699),n=Math.ceil(t/.448),s=Array.from({length:n+1},(c,u)=>Sd(15+t*u/n));function r(c,u,h,d,f){let p=[],x=[],g=[[-u,h+d],[u,h+d],[u,h-d],[-u,h-d]];for(let y=0;y<4;y++)for(let M=0;M<=n;M++){let{pt:_,x:b,z:S}=s[M],w=p.length/3;for(let v=0;v<2;v++){let[T,E]=g[(y+v)%4];p.push(_.x+b*(c+T),E,_.z+S*(c+T))}M&&x.push(w-2,w-1,w,w,w-1,w+1)}let m=new Re;m.setAttribute("position",new jt(p,3)),m.setIndex(x),m.computeVertexNormals(),Ct(i,m,f)}for(let c of[-1,1])r(c*.759,.054,-.064,.0625,8080214),r(c*.759,.0705,-.008,.022,16772541),r(c*.759,.121,-.369,.102,1406360),r(c*.759,.138,-.456,.024,16758611);let o=new sn(.074,.076,.054,6);for(let c=0;c<e;c++){let{pt:u,x:h,z:d,yaw:f}=Sd(15+t*(c+.5)/e);H(i,u.x,-.195,u.z,2.43,.18,.29,c%2?16756034:15433262).rotation.y=f;for(let p of[-1,1])H(i,u.x+p*.759*h,-.12,u.z+p*.759*d,.414,.051,.246,7357538).rotation.y=f,Ct(i,o,c%2?16762702:16750401,u.x+h*1.043*p,-.091,u.z+d*1.043*p)}let a=Math.round(t/5.67),l=new sn(.153,.241,6.781,8);for(let c=0;c<=a;c++){let{pt:u,x:h,z:d,yaw:f}=Sd(15+t*c/a);H(i,u.x,-.527,u.z,2.783,.241,.463,1525621).rotation.y=f;for(let p of[-1,1]){let x=u.x+h*p*.907,g=u.z+d*p*.907;Ct(i,l,2589598,x,-3.922,g),G(i,x,-.689,g,.242,.22,16758851),G(i,x,-1.055,g,.213,.437,16737344),G(i,x,-1.286,g,.212,.062,16772270),G(i,x,-7.124,g,.353,.421,1144466),ue(i,[x,-2.896,g],[u.x,-.585,u.z],.067,1142931)}}}function RM(i){for(let r of[-1,1]){let o=8.16+.915*r;H(i,o,-.114,19.57,.182,.367,6.97,13727546);for(let a=0;a<3;a++){let l=16.43+a*3.15;G(i,o,-3.371,l,.151,7.941,1331570),G(i,o,.486,l,.179,.166,16768925),G(i,o,.609,l,.172,.084,13727546),G(i,o,-.731,l,.205,.358,15225911)}}for(let r=0;r<18;r++)H(i,8.16,.154,16.28+r*.39,2.24,.198,.369,r%2?16755541:16762487,.028);for(let r=0;r<2;r++){H(i,8.03,.521,21.79-r*.774,1.052,.542,.699,13136188,.052);for(let o of[-1,1])H(i,8.03+o*.329,.53,21.79-r*.774,.053,.581,.734,16765840);Ct(i,new yn(.244,.074,5,18),1331570,9.311,-.263,17.43+r*3.637).rotation.y=dt/2}for(let r of[-1,1])G(i,9.392,-.805,18.99+r*.31,.048,2.49,16768925);for(let r=0;r<7;r++)G(i,9.392,.31-.366*r,18.99,.041,.625,16768925,"z");let s=7.248;G(i,s,1.696,16.43,.069,2.355,1331570),H(i,s+.36,2.704,16.43,.956,.105,.12,13727546),G(i,s+.683,2.459,16.43,.039,.451,1331570),Ge(i,s+.683,2.118,16.43,.227,.333,.227,16734752);for(let r of[1.827,2.41])G(i,s+.683,r,16.43,.149,.106,16761433)}function PM(i){let t=It(i,7.34,0,-34.538);t.rotation.y=.863;let e=15809570,n=16759867,s=1390166;for(let o=-4;o<=4;o++){let a=o*.778,l=-1.126+.13*Math.sin(2*o),c=.3*Math.sin(o*3.91),u=Ct(t,da,[3250355,5814702,6657732][(o+4)%3],a,l,c);u.scale.set(1.172,1.417-.055*Math.abs(o),1.047+.283*Math.cos(o)),u.rotation.set(.17*o,.95*o,.03*o)}for(let o of[-1,1]){G(t,o*1.943,-.38,0,.516,1.41,s),G(t,o*1.943,.288,0,.519,.139,n),G(t,o*1.937,2.737,0,.243,4.852,e).rotation.z=o*.024;for(let[a,l,c,u]of[[.645,.284,.639,s],[.963,.284,.08,n],[4.766,.323,.222,n],[4.951,.334,.145,e]])G(t,o*(1.937-.024*(a-2.737)),a,0,l,c,u)}H(t,0,4.162,0,5.781,.301,.297,e,.042),H(t,0,4.613,.176,.527,.828,.206,n,.04),H(t,0,4.6,.276,.401,.694,.058,s);for(let o=0;o<3;o++)H(t,0,4.481+.14*o,.316,.212,.042,.033,n);for(let o=-6;o<6;o++){let a=h=>.218*(Math.abs(h)/6)**3,l=a(o),c=a(o+1),u=Math.atan2(c-l,.589);for(let[h,d,f,p]of[[5.135,.277,.68,e],[5.31,.076,.751,n],[5.462,.229,.847,s]])H(t,(o+.5)*.589,h+(l+c)*.5,0,Math.hypot(.589,c-l)+.019,d,f,p).rotation.z=u}let r=[];for(let o=-5;o<=5;o++){let a=3.347+.542*o*o/25;if(r.push(tt(o*.384,a,.229)),Math.abs(o)%2===1&&Math.abs(o)<5)for(let l=0;l<3;l++)H(t,o*.384+.069*(l%2),a-.1-l*.138,.23,.115,.194,.042,16775385).rotation.z=l%2?.44:-.44}Ct(t,new rr(new Oi(r),18,.051,5,!1),n),Vt(t)}function Em(i,t){let e=new qn,n=16775135,s=1656695,r=16755767,o=(d,...f)=>Yr(e,24,f,([p,x,g,m],y)=>{let M=Math.cos(y),_=Math.sin(y);return[x*_*(1-M*.242),p+M*M*m*(1+M*.411),g*M]},d),a=[.075,.831,2.585,.037],l=[.196,.886,2.68,.049],c=[.581,.977,2.934,.13],u=[.668,.989,3.015,.135],h=[.673,.8,2.826,.123];o(i,[-.511,.009,1.675,0],[-.295,.629,2.227,.01],a),o(s,a,l),o(n,l,c),o(i,c,u),o(r,u,h),o(11362609,h,[.298,.711,2.606,.122],[.269,.003,.005,0]);for(let d=0;d<5;d++)H(e,0,.397,-1.674+.716*d,1.279,.079,.689,d%2?16759907:16422730);for(let d of[-1,1]){for(let f=-1;f<=1;f++){let p=f*1.13,x=d*(.977-.115*f*f-.11*f);Ge(e,x,.359,p,.114,.26,.122,s),ue(e,[x,.468,p],[x*.936,.691,p+.084],.021,n)}H(e,d*.432,.619,-1.539,.564,.376,.852,16755523,.041);for(let f of[-1,1])H(e,d*.432,.613,-1.539+f*.212,.578,.391,.05,n)}if(t){H(e,0,.763,.18,1.436,.537,1.758,n,.062),H(e,0,1.334,.18,1.27,.653,1.413,2325935,.099);for(let d of[-1,1])for(let f=-1;f<=1;f++)H(e,d*.646,1.337,.18+f*.641,.081,.664,.065,n);H(e,0,1.337,.899,.073,.63,.068,n),H(e,0,1.691,.18,1.632,.159,1.736,i,.071),G(e,0,2.242,.209,.051,1.057,s),H(e,0,2.538,.209,.829,.057,.067,r),G(e,0,2.828,.209,.116,.211,16729897);for(let d of[-1,1])ue(e,[d*.624,.783,-.745],[d*.768,2.328,-1.944],.056,s),ue(e,[d*.768,2.328,-1.944],[d*.632,.773,-1.619],.024,r);ue(e,[-.84,2.33,-1.946],[.84,2.33,-1.946],.051,n);for(let d=-2;d<=2;d++)Ge(e,d*.306,2.142,-1.94,.113,.18,.116,d%2?16743471:16768926)}else{for(let d=-1;d<=1;d++)H(e,0,.643,d*.88,1.679,.077,.372,9066040,.026);ue(e,[-.341,.776,1.798],[.661,.776,-1.31],.055,n),H(e,.724,.781,-1.519,.245,.087,.571,r).rotation.y=-.303,Ct(e,new yn(.31,.086,6,24),i,0,.738,.013).rotation.x=dt*.5}return Vt(e),e}function IM(){let i=new qn;for(let t of[-1,1])G(i,0,t*.172,0,.467,.304,t===1?16733493:16760114),G(i,0,t*.318,0,.477,.079,16773836);G(i,0,.969,0,.094,1.394,2516861),G(i,0,1.759,0,.186,.376,16735008),G(i,0,1.963,0,.222,.048,2644089);for(let t of[-1,1])ue(i,[t*.362,.379,0],[0,1.373,0],.046,15955511);return Vt(i),i}function LM(i,t){let e=Ss;if(!pr.land){let c=pr.land=new qn;CM(c),RM(c),PM(c),Vt(c),pr.sail=a1(),pr.trawler=Em(15157545,!0),pr.dory=Em(1084842,!1),pr.buoy=IM(),pr.gull=l1()}Ss=e;let n=(c,u=1)=>{let h=pr[c].clone();return h.scale.setScalar(u),h.rotation.order="YXZ",i.add(h),h};n("land");let s=n("sail",t===4?.811:1.018),r=n("trawler",.939),o=n("dory",.688),a=n("buoy"),l=[1.462,1.114].map(c=>{let u=n("gull",c);return{o:u,tail:u.getObjectByName("tail"),wings:[u.getObjectByName("port"),u.getObjectByName("starboard")]}});m1[t]={sail:s,trawler:r,dory:o,buoy:a,gulls:l,flag:s.getObjectByName("pennant")}}function DM(i){let{sail:t,flag:e,trawler:n,dory:s,buoy:r,gulls:o}=m1[i],a=Xt+i*.537,l=In.position.y;function c(h,d,f,p,x,g){let m=a*1.51+x,y=a*.877+x*1.82;h.position.set(d,l+g*(.083*Math.sin(m)+.021*Math.cos(y)),f),h.rotation.set(.028*Math.sin(y),p+.037*Math.cos(.49*m),g*.061*Math.cos(m+.716),"YXZ")}let u=a*.356;c(t,(i===4?5.57:7.766)+.537*Math.sin(u),(i===4?-19.53:-16.335)+.817*Math.cos(u),.711+.123*Math.sin(u),1.218,1),e.rotation.y=.293*Math.sin(a*4.14)+.116*Math.sin(a*7.9),e.rotation.x=.084*Math.cos(a*5.31),c(n,5.827,18.631,.053,2,.856),c(s,10.246,17.496,-.089,4.071,1.04),c(r,11.703,-5.175,.65,3.55,1.468);for(let h=0;h<o.length;h++){let{o:d,tail:f,wings:p}=o[h],x=a*.473+h*.618,g=a*(7.12+h*.28)+h*1.544,m=Bn(ne(.316+.72*Math.sin(x*2.619),0,1)),y=4.14*Math.cos(x),M=7.53*Math.sin(x);d.position.set(10.319+4.14*Math.sin(x)+h*.84,7.45+.542*Math.sin(1.82*x)+h*.936,-4.35-7.53*Math.cos(x)),d.rotation.set(.062*Math.cos(x),Math.atan2(-y,-M),.179+.121*Math.cos(2*x),"YXZ"),f.rotation.x=.071*Math.cos(x*3.104)+.107*m*Math.sin(g);for(let _=0;_<2;_++){let b=_?1:-1,S=p[_];S.rotation.z=b*(.087+.051*Math.cos(2.68*a)+.56*m*Math.sin(g))-.18*d.rotation.z,S.rotation.y=b*(-.046-.061*m*(1+Math.cos(g))),S.children[0].morphTargetInfluences[0]=.161*Math.sin(2.52*a)-.84*m*Math.cos(g-.24)}}}var g1=[],Ei={brick:Bu,soft:new Wr(1,1,1,1,.128),oval:new ki(1,7,5),stud:new ki(1,6,4),rod:new sn(1,1,1,8),flare:new sn(1,.722,1,9),cone:new Bo(1,1,9),ring:new yn(1,.103,5,16),wedge:new sn(.066,1,1,3,1,!1,-dt/12,dt/6)},Zs={navy:1590389,cream:16772539,rose:16463952,gold:16757822,wood:11822386,teal:374695,leaf:1948020};function NM(i){let t=new Ke,e=new Te,n=new Te;function s(r,o,a,l=0,c=1){let u=new Te().makeRotationY(l).scale(tt(c,c,c)).setPosition(r,o,a);function h(M,_,b,S,w,v,T,E,C=0,P=0,D=0){t.position.set(_,b,S),t.scale.set(w,v,T),t.rotation.set(C,P,D,"YXZ"),t.updateMatrix();let I=i.userData.pieces??=new Map;I.has(M)||I.set(M,[]),I.get(M).push([e.multiplyMatrices(u,t.matrix).clone(),E])}let d=(...M)=>h(Ei.brick,...M),f=(...M)=>h(Ei.soft,...M),p=(...M)=>h(Ei.oval,...M),x=(...M)=>h(Ei.stud,...M),g=(M,_,b,S,w,v,T,E,C)=>h(Ei.rod,M,_,b,S,w,S,v,T,E,C);return{B:d,S:f,O:p,J:x,C:g,R:(M,_,b,S,w,v="x")=>h(Ei.ring,M,_,b,S,S,S,w,v==="y"?dt/2:0,v==="x"?dt/2:0),beam:(M,_,b,S)=>{let w=tt(...M),v=tt(..._).sub(w),T=v.length();w.addScaledVector(v,.5);let E=new Mi().setFromUnitVectors(Ve,v.normalize());n.makeRotationFromQuaternion(E);let C=new Fi().setFromRotationMatrix(n,"YXZ");g(w.x,w.y,w.z,b,T,S,C.x,C.y,C.z)},stamp:h}}return s}function UM(i,t,e){let{gold:n,cream:s,navy:r,wood:o,leaf:a,rose:l}=Zs,c=0;for(let u of t.children){if(!u.isGroup||!u.children.some(I=>I.isInstancedMesh&&I.geometry===si&&I.userData.detail))continue;let h=u.children.find(I=>I.isMesh&&!I.isInstancedMesh);if(!h)continue;let d=new bi().setFromBufferAttribute(h.geometry.attributes.position),f=d.max.x>3.48?6.4:d.max.x>2.64?5:3.2,p=f===6.4?6:f===5?5.4:3.52,x=d.max.y-1.296,{x:g,y:m,z:y}=u.position,M=f/2,_=p/2,b=f>4,{B:S,S:w,O:v,J:T,C:E}=i(g,m,y,u.rotation.y),C=[1490592,16143934,3372999,15171625][(c+e)%4];if(b){let I=f===6.4?3.813:3.204;if(w(0,-.159,0,f+1.315,.311,p+1.113,11981217),f===6.4)for(let U=0;U<3;U++)for(let B=-2;B<=2;B++)S(I-.036,-.531-U*.514,B*1.398,.203,.468,1.348,[7442351,8895921,11650734,7051690][(U+B+c+4)%4]);for(let U=-5;U<=5;U++)S(M+.662,.024,U*.534,1.27,.123,.506,U%2?14584385:14852441);for(let U of[-1,1]){S(M+.642,-.133,2.623*U,1.34,.191,.147,o),S(M+1.245,.713,1.927*U,.09,.091,1.947,o);for(let B=0;B<4;B++)S(M+1.25,.403,U*(.994+.603*B),.106,.724,.102,r);S(M+1.056,-.652,2.518*U,.171,1.14,.19,o),S(M+.693,-.459,2.518*U,.951,.123,.171,o,0,0,-.736)}let N=ne(Math.ceil((m-.58)/.29),2,7);for(let U=0;U<N;U++){let B=M+1.308+.337*U;S(B,-.087-.256*U,0,.372,.252,1.768,U%2?15121283:16764560)}for(let U of[-1,1]){let B=M+1.308+.337*(N-1),O=m-.256*N;O>.57&&S(B,-.256*N-.5*O,U*.675,.186,O+.21,.193,o),S(M+1.427,-.118,U*.767,.122,.394,.184,o),S(M+1.3+.159*(N-1),-.236-.128*(N-1),U*.701,.421*N,.162,.153,o,0,0,-.637),T(M+.995,.285,U*2.031,.295,.239,.377,a),T(M+1.047,.475,U*2.045,.203,.147,.232,c%2?l:n)}}let P=m<.5?.56:0,D=Math.min(x*.69,2.194)-P;S(M+.118,P+D*.5,0,.178,D,1.243,r);for(let I=-2;I<=2;I++)S(M+.231,P+D*.494,I*.227,.062,D*.929,.064,o);for(let I=-1;I<=1;I++)S(M+.252,P+D-.295,I*.383,.079,.556,.372,I?C:s);S(M+.408,P+D+.069,0,.906,.142,1.962,C,0,0,-.156),S(M+.813,P+D+.017,0,.112,.116,1.991,n),c%2===0?(w(-M*.492,x+.798,_*.45,.571,.992,.614,C),S(-M*.492,x+1.246,_*.45,.711,.178,.748,s),E(-M*.492,x+1.356,_*.45,.196,.188,r)):b&&(S(M*.576,x+.679,-.874,1.384,.178,1.406,r,0,0,-.265),w(M*.576,x+.769,-.874,1.212,.116,1.27,8581626,0,0,-.265),S(M*.576,x+.856,-.874,1.288,.053,.079,s,0,0,-.265)),b&&c%3===0&&(v(M+.398,D-.441,1.042,.209,.334,.209,l),E(M+.398,D-.076,1.042,.052,.228,n),S(M+.276,D+.044,1.042,.536,.081,.076,o)),c++}}function _u(i,t,e,n,s,r=0,o=1){let{B:a,S:l,O:c,J:u,C:h,beam:d,stamp:f}=i(t,.605,e,n,o),{gold:p,cream:x,navy:g,rose:m}=Zs,y=16763027,M=3812164;for(let _ of[-1,1])h(0,.313,_*.117,.091,.364,g),u(.031,.104,_*.117,.155,.101,.102,M),d([0,.865,_*.18],[.118,.599,_*.313],.091,s),u(.129,.563,_*.323,.093,.106,.09,y);f(Ei.flare,0,.704,0,.309,.593,.309,s,dt),h(0,1.014,0,.182,.129,x),c(0,1.297,0,.305,.307,.317,y),c(-.115,1.372,0,.279,.301,.341,M);for(let _ of[-1,1])u(.278,1.313,_*.111,.032,.048,.027,M);r===0?(h(0,1.523,0,.489,.076,p),h(0,1.627,0,.322,.172,p),h(0,1.587,0,.327,.067,m),l(-.273,.769,0,.191,.451,.399,14445109)):r===1?(u(-.278,1.603,0,.187,.174,.189,M),u(-.097,1.593,.218,.112,.097,.087,m),h(0,.704,0,.298,.128,p),l(-.277,.711,0,.162,.205,.331,p)):(c(0,1.549,0,.342,.217,.329,m),u(.223,1.512,0,.268,.047,.296,m),h(0,1.772,0,.031,.08,x))}function FM(i,t,e,n,s){let{J:r,C:o,stamp:a}=i(t,.589,e,0,s),{gold:l,cream:c,wood:u}=Zs;o(0,1.726,0,.063,3.452,u),o(0,.089,0,.33,.178,u),o(0,3.211,0,.094,.79,l),r(0,3.606,0,.15,.115,.15,l);for(let h=0;h<12;h++){let d=h*Fe/12,f=h%2?c:n;a(Ei.wedge,0,3.131,0,2.362,.762,2.362,f,0,d),r(Math.sin(d)*2.274,2.737,Math.cos(d)*2.274,.615,.203,.111,f,0,d)}o(0,3.487,0,.381,.071,n)}function BM(i,t,e,n,s){let{J:r,O:o,C:a,stamp:l}=i(t,.592,e),{rose:c,gold:u,cream:h,leaf:d,navy:f,teal:p}=Zs;if(n===0)for(let x=-1;x<=1;x++)for(let g=-1;g<=1;g++){let m=1.284+.047*Math.cos(g*5+x),y=.464+x*.249;o(y,m,g*.269,.127,.152,.148,s>0?16767766:16748311,0,.41*x,.253),r(y+.043,m+.146,g*.269,.115,.059,.061,d,0,x)}else if(n===1||n===3)for(let x=-1;x<=1;x++){let m=x*.275,y=n===3?s<0?c:f:s<0?p:4431098;o(.49,1.29,m,.264,.17,.109,y),l(Ei.cone,.152,1.29,m,.163,.285,.087,y,0,0,-dt/2),r(.641,1.29+.131,m+.069,.032,.041,.032,f)}else if(n===2){a(.479,1.39,0,.294,.401,s>0?p:u);for(let x=0;x<7;x++){let g=x*2.4,m=.494+.296*Math.sin(g),y=.262*Math.cos(g);r(m,1.645,y,.26,.159,.216,d),o(m,1.82+.13*Math.sin(x),y,.218,.216,.224,[10119418,4232955,15958973][x%3])}}else if(n===4){for(let x=-3;x<=3;x++)r(.455,1.525,x*.088,.127,.347,.117,x%2?16751719:h,x*.219);o(.627,1.372,0,.164,.16,.157,16767380)}else for(let x=-1;x<=1;x++)a(.429,1.345,x*.289,.11,.376,x%2?c:u),a(.429,1.584,x*.289,.039,.166,h),r(.429,1.712,x*.289,.071,.118,.075,16752174)}function OM(i,t,e,n){let{J:s,O:r,R:o,B:a,S:l,C:c}=i(e,.592,n),{teal:u,cream:h,gold:d,rose:f,wood:p,navy:x,leaf:g}=Zs,m=[16749859,16735042,10250735,2131425,633529,16726359][t];FM(i,e,n,m,1),l(.452,.732,0,.853,.736,2.97,m),l(.451,1.089,0,1.048,.153,3.198,h),a(.915,.936,0,.075,.066,3.073,d);for(let y of[-1,1]){o(.924,.389,y*1.048,.348,x),c(.944,.389,y*1.048,.09,.08,p,0,0,dt/2);for(let M=0;M<3;M++)a(.938,.389,y*1.048,.049,.036,.647,p,M*dt/3);BM(i,e,n+y*.763,t,y);for(let M of[-1,1])a(.45,1.198,y*.763+M*.487,.932,.153,.061,p);a(.917,1.195,y*.763,.084,.145,.973,p),c(.372,1.919,y*1.466,.038,1.552,d),c(.372,2.478,y*1.466,.151,.104,x),r(.372,2.231,y*1.466,.204,.263,.195,t===5?d:f),c(.372,1.967,y*1.466,.124,.086,x)}c(.977,.701,0,.281,.091,h,0,0,dt/2),t?s(1.029,.714,0,.07,.176,.176,m):(s(1.035,.696,0,.066,.156,.212,16761349,.417),s(1.063,.857,-.082,.04,.065,.124,g,-.361)),_u(i,e-.645,n-.55,.014,u,0,1.106),_u(i,e+1.702,n+.721,dt+.27,f,1,1.022),_u(i,e+1.846,n-.176,dt-.167,3771134,2,.738)}function zM(i,t,e,n){let{gold:s,cream:r,teal:o,rose:a,wood:l,navy:c,leaf:u}=Zs,{B:h,S:d,C:f,O:p,J:x,R:g,beam:m,stamp:y}=i(0,0,0);for(let w=0;w<32;w++){let v=w*.9375-14.55,T=-9.66+.59*Math.sin(v*.268);h(T,.583,v,1.754,.028,.888,w%3?15182450:16761986);for(let E of[-1,1])h(T+.996*E,.589,v,.203,.028,.901,w%2?r:12888191)}for(let w of[-1,1])for(let v=0;v<9;v++){let T=-4.71-v*.97,E=10.31*w-.036*v*v*w;h(T,.607,E,.934,.03,1.318,v%2?16039812:15052673)}for(let w=-3;w<=3;w++)h(e+.168,.608,n+w*.642,3.16,.052,.616,w%2?14526312:15316086);for(let w of[-1,1])h(e+.144,.618,n+w*2.233,3.313,.072,.116,o);let M=-5.06,_=-7.43;f(M,.719,_,.48,.267,c),f(M,1.162,_,.146,1.057,a),f(M,1.897,_,.412,1.048,a),f(M,2.414,_,.462,.12,a),p(M,2.454,_,.437,.174,.442,a),h(M+.41,2.124,_,.036,.084,.437,c),h(M+.408,1.856,_,.045,.186,.298,r),h(M+.439,1.857,_,.036,.046,.193,a),_u(i,-4.263,-6.882,2.984,o,0,.984);let b=t===3?-13.754:-16.68,S=t===3?13.83:12.66;d(b,1.089,S,1.36,.168,3.264,l),d(b+.076,1.215,S,1.264,.115,2.978,a);for(let w of[-1,1])h(b,.856,S+w*1.237,1.06,.548,.167,l);f(b+.041,1.311,S+.741,.393,.076,c);for(let w of[-1,1])f(b+.059,1.47,S+.741+w*.161,.12,.223,r),f(b+.059,1.583,S+.741+w*.161,.084,.019,u);p(b+.12,1.441,S-.79,.326,.216,.399,r),p(b+.311,1.604,S-.526,.224,.262,.254,r);for(let w of[-1,1])y(Ei.cone,b+.353,1.826,S-.526+w*.126,.095,.226,.099,w>0?c:s),x(b+.499,1.614,S-.526+w*.085,.03,.018,.039,c);if(x(b+.227,1.526,S-.941,.23,.145,.195,s),OM(i,t,e,n),t===0){let[,w,v]=Er[0].find(T=>T[0]==="lemon");for(let T of[-1,1]){let E=w+.59,C=v+1.593*T;h(E,.858,C,1.194,.54,1.129,15046488);for(let P=0;P<3;P++)h(E+.609,.661+P*.203,C,.078,.123,1.181,r);for(let P=0;P<9;P++)x(E+(P%3-1)*.307,1.235,C+(Math.floor(P/3)-1)*.321,.171,.174,.146,P%3?16764437:16751114)}}else if(t===2)for(let w=-3;w<=3;w++){let v=-13.407+w*.827,T=12.597+.812*Math.cos(.56*w);y(Ei.flare,v,.958,T,.391,.726,.391,1664683);for(let E=0;E<6;E++)x(v+.225*Math.cos(E),1.393,T+.221*Math.sin(E),.318,.211,.238,u),x(v+.217*Math.cos(E),1.691+.176*Math.sin(E*2),T+.217*Math.sin(E),.219,.211,.231,[9527031,6454769,16745917][(E+w+3)%3])}else if(t===5){let[,w,v]=Er[5].find(T=>T[0]==="painter");for(let T of[-1,1])m([w-.93,.598,v-1.356+T*.407],[w-1.362,2.642,v-1.356],.055,l);h(w-1.156,1.983,v-1.356,.128,1.039,1.374,r,0,0,.19),h(w-1.054,1.729,v-1.356,.097,.396,1.211,2729946,0,0,.19),x(w-1.129,2.134,v-1.501,.059,.181,.183,a)}}var x1=Qi({color:16772780,shininess:51,emissive:16751139,emissiveIntensity:.25});function kM(i,t,e,n){let{navy:s,cream:r,rose:o,gold:a,teal:l}=Zs,{C:c,J:u,beam:h}=t(0,0,0),d=-6.59,f=-16.914,p=y=>[f+(d-f)*y,5.014-3.318*y*(1-y),n];for(let y of[f,d])c(y,2.788,n,.093,4.412,s),c(y,.829,n,.227,.431,l),u(y,5.062,n,.172,.195,.172,a);for(let y=0;y<12;y++)h(p(y/12),p((y+1)/12),.032,s);let x=It(i,0,4.725,n),g=new zi([[0,-.317],[.15,-.301],[.237,-.205],[.271,-.08],[.272,.076],[.242,.188],[.168,.286],[0,.317]].map(y=>new ht(...y)),16),m=new ti(g,x1,9);x.add(m);for(let y=1;y<10;y++){let[M,_]=p(y*.1),b=_-4.725,S=y%2?[o,3311339,11297017,160950,1754300,o][e]:r;G(x,M,b-.111,0,.021,.23,s),m.setMatrixAt(y-1,new Te().makeTranslation(M,b-.493,0)),m.setColorAt(y-1,new pe(S));for(let w of[-1,0,1])Dn(x,M,b-.493+w*.16,0,w?.246:.274,.011,S);for(let w of[-1,1])G(x,M,b-.493+w*.297,0,.163,.074,s);G(x,M,b-.948,0,.044,.231,a)}return Vt(x),x}function VM(i,t,e,n,s){let{navy:r,cream:o,gold:a,rose:l,teal:c}=Zs,{C:u,J:h}=t(n,0,s);u(0,3.353,0,.084,5.614,c),u(0,.822,0,.243,.486,r),h(0,6.213,0,.161,.164,.161,a);let d=[];for(let f=0;f<3;f++){let p=It(i,n,5.74-f*1.049,s),x=[r,l,436671][f];p.scale.setScalar(1.049-f*.139),ue(p,[0,0,0],[0,0,.379],.033,a),Ct(p,si,x,0,0,1.584).scale.set(.36,.412,1.254),G(p,0,0,.544,.292,.14,o,"z");for(let m of[-1,1]){Ge(p,m*.279,.043,.993,.057,.125,.14,o),Ge(p,m*.315,.051,.976,.04,.073,.068,r);let y=Ct(p,si,x,0,m*.151,2.85);y.scale.set(.11,.169,.536),y.rotation.x=-m*.35}for(let m=0;m<3;m++)G(p,0,0,1.42+m*.311,.408-.057*m,.084,m%2?a:o,"z");Vt(p),d.push(p)}return d}function GM(i,t){let{rose:e,gold:n,cream:s,teal:r,wood:o,navy:a}=Zs;if(t===1){let[,l,c]=Er[t].find(([f])=>f==="wheel"),{C:u,B:h,J:d}=i(l,.575,c);u(0,.024,0,2.018,.034,a),u(0,.048,0,1.878,.031,n),u(0,.065,0,1.736,.023,r);for(let f=0;f<16;f++){let p=f*Fe/16;h(1.451*Math.sin(p),.092,1.451*Math.cos(p),f%4?.073:.168,.046,f%4?.227:.564,f===8?e:s,0,p),f%4===0&&d(1.765*Math.sin(p),.127,1.765*Math.cos(p),.109,.095,.109,f===8?e:n)}}else if(t===3){let l=i(-10.758,.596,-1.318);for(let c of[-1,1])l.C(0,1.572,c*2.711,.074,3.144,o),l.C(0,.181,c*2.711,.184,.36,a);l.C(0,3.028,0,.078,5.904,n,dt/2);for(let c=-3;c<=3;c++)l.S(0,2.639,c*.747,.115,.813,.708,c%2?1206197:a),l.O(.076,2.613,c*.747,.038,.104,.181,s),l.stamp(Ei.cone,.084,2.613,c*.747+.188,.026,.134,.107,s,-dt/2)}else if(t===4){let[,l,c]=Er[t].find(([g])=>g==="shell"),{C:u,B:h,J:d,O:f,R:p,beam:x}=i(l,.584,c);for(let g of[-1,1]){u(-1.324,1.631,g*2.088,.14,3.258,r),d(-1.324,3.328,g*2.088,.217,.237,.217,n),h(0,.857,g*2.088,2.896,.149,.136,n);for(let m=0;m<4;m++)u(-.598+m*.663,.441,g*2.088,.074,.886,r)}for(let g=-5;g<=5;g++){let m=g*.225,y=2.413-.052*Math.abs(g);f(-1.376,1.024+.5*y*Math.cos(m),.5*y*Math.sin(m),.193,y*.647,.353,g%2?16749701:16765365,m);let M=1.024+y*Math.cos(m),_=y*Math.sin(m);x([-1.16,1.025,0],[-1.16,M,_],.031,s),d(-1.118,M,_,.121,.12,.123,n)}p(-1.009,1.046,0,.437,n),f(-.986,1.047,0,.307,.378,.382,s)}}function HM(i,t){let e=NM(i);UM(e,i.parent,t);let[n,s,r]=[[-12.674,11.931,6.59],[-12.127,-1.239,9.893],[-13.035,6.481,10.72],[-9.581,12.843,-6.079],[-10.791,1.577,6.815],[-13.379,10.681,7.921]][t];zM(e,t,n,s),GM(e,t);let o=kM(i,e,t,r),a=VM(i,e,t,t===3?-16.912:-14.931,t===3?-.283:-6.018);Zl(i),g1[t]={strand:o,fish:a}}function WM(i){let t=g1[i];if(!t)return;x1.emissiveIntensity=.113+.71*pi+1.49*Cn;let e=Xt+1.076*i;t.strand.rotation.x=.096*Math.sin(e*1.93)+.046*Math.sin(e*2.721),t.fish.forEach((n,s)=>{n.rotation.order="YXZ",n.rotation.y=.467+.217*Math.sin(e*1.64-.57*s)+.071*Math.sin(e*4.138+s),n.rotation.x=.182+.106*Math.sin(e*2.9-.87*s),n.scale.x=n.scale.y*(1+.045*Math.sin(e*5.143-.78*s))})}var Bd=tt(),U4=tt(),ri=!0;function yu(){let i=innerWidth,t=innerHeight;te.aspect=i/t,ge.setPixelRatio(Math.max(.55,Math.min(1.75,devicePixelRatio,Math.sqrt(vr/i/t)))),ge.setSize(i,t,!1),te.updateProjectionMatrix(),ri=!0}var qt=null;function oa(i){let t=qt;Hn(),ma(),i!==null?(qt={id:(i+6)%6,start:Xt},ri=t?.id===3||qt.id===3||t?.id===5||qt.id===5):ri=t?.id===3||t?.id===5,an()}function XM(i,t,e,n,s){let r=qt.id,o=Xt-qt.start;if(r===5)return yM(i,t,e,n);let a=.094*Math.sin(o*.293),[l,c,u,h,d,f,p]=[[.673,.211,15.26,0,2.32,.06,30],[.49,.176,7.47,0,1.562,3.077,33],[1.86,.109,4.72,1.02,.527,-2.356,26],[.07,.287,1.768,.04,2.073,-3.37,47],[.906,.436,6.67,0,4.14,1.069,35]][r],x=Zn+l+a+ji,g=ne(c+Ci-.205,.002,1.1),m=r===3?ne(ji,-.44,.44):0;t.copy(e).add(tt(h,d,f).applyAxisAngle(Ve,Zn));let y=u*Ji*(r!==3?ne(.903/te.aspect,1,1.51):1);if(i.copy(t).add(tt(Math.sin(x)*Math.cos(g),Math.sin(g),Math.cos(x)*Math.cos(g)).multiplyScalar(y)),r===3)i.copy(t).add(tt(.069,.413,1.459).multiplyScalar(Math.min(Ji,1.18)).applyAxisAngle(Ve,Zn+a)),t.add(tt(-m*1.28,ne(.205-Ci,-.42,.38)*1.34,0).applyAxisAngle(Ve,Zn));else{let M=i.clone().sub(e).applyAxisAngle(Ve,-Zn);if(Math.abs(M.x)<1.77&&Math.abs(M.z)<4.65&&i.y<3.68){let _=1.817-Math.abs(M.x),b=4.69-Math.abs(M.z);_<b?M.x=Math.sign(M.x||1)*1.817:M.z=Math.sign(M.z||1)*4.69,i.copy(e).add(M.applyAxisAngle(Ve,Zn))}}return Mt.focus.value=i.distanceTo(t),p*(n?1.39:1)}var Mu=!1;function qM(i){let t=!!(Ut&&Ut.route.id===3&&!pn&&Ut.dist>32&&Ut.dist<Ut.route.len-30);t!==Mu&&(Mu=t,ri=!0);let e=hn.position.clone(),n=tt(),s=tt(),r=Zn+ji,o=te.aspect<1,a=o?60:44,l=qt?1:!xe||pn||me||Qe||Ut||xe==="walk"||wn?0:.402;if(Mt.inspect.value=je(Mt.inspect.value,l,F.motion?1-Math.exp(-i*6):1),qt||(Mt.focus.value=16),MM(i),qt)a=XM(n,s,e,o,i);else if(me)n.fromArray(me.eye),s.fromArray(me.look),a=me.fov;else if(Qe)n.copy(e).add(tt(10,5,14).applyAxisAngle(Ve,ji)),s.copy(e).add(tt(-8,12+(Ci-.205)*29,-31).applyAxisAngle(Ve,ji)),a=63;else if(wn?.demo!==void 0)n.copy(wn.eye),s.copy(wn.look),a=o?68:49;else if(xe==="walk")n.copy(Tn?S1():Rr),s.copy(n).add(tt(-Math.sin(Ms)*Math.cos(ws),Math.sin(ws),-Math.cos(Ms)*Math.cos(ws))),a=o?75:Tn&&kt()===1?49:64;else if(wn){if(n.copy(wn.eye),s.copy(wn.look),a=o?68:49,De){let u=Bn(ne(De.time/2.13,0,1));n.x-=1.37*u,n.y-=.85*u,n.z-=(u-.5)*1.6*Ws,s.y-=.37-Ld(4)*.31}}else if(pn===1)n.copy(e).add(tt(.057,2.5,-2.69).applyAxisAngle(Ve,Zn)),s.copy(n).add(tt(-Math.sin(r),Ci-.388,-Math.cos(r))),a=o?78:66;else if(pn===2)n.copy(e).add(tt(.918,2.362,-1.341).applyAxisAngle(Ve,Zn)),s.copy(n).add(tt(Math.cos(r),Ci-.244,-Math.sin(r))),a=o?82:71;else{let u=ne((te.aspect-.56)/1.217,0,1);!Ut&&F.motion&&(r+=.016*Math.sin(Xt*.262));let h=je(Math.max(19,9.6/te.aspect),15.66,u)*Ji,d=r+(.384+.023*u)*Ws;n.copy(e).add(tt(Math.sin(d)*h,1.953+Math.sin(Ci)*h,Math.cos(d)*h));let f=r+(.372-.158*u)*Ws,p=Ci-.051;if(s.copy(n).add(tt(-Math.sin(f)*Math.cos(p),-Math.sin(p),-Math.cos(f)*Math.cos(p)).multiplyScalar(h+3)),a=je(55,38.96,u),Ut){let x=Ut.route.at(Ut.sign===1?Ut.dist+13:Ut.route.len-Ut.dist-13);s.lerp(x.clone().add(tt(0,2,0)),.19),Mu&&(n.copy(e).add(tt(0,2.49,-2.66).applyAxisAngle(Ve,Zn)),s.copy(n).add(tt(-Math.sin(Zn),-.09,-Math.cos(Zn))),a=69)}for(let x of $i){let g=n.x-x.position.x,m=n.z-x.position.z;Math.abs(m)<17&&g<-4.1&&g>-26&&(n.y=Math.max(6.1,n.y))}}let c=ri||xe==="walk"||pn!==0||me||!F.motion?1:1-Math.exp(-i*(Ut?11:qt||wn?4.82:6.6));te.position.lerp(n,c),Bd.lerp(s,c),te.lookAt(Bd),te.near=qt?.id===5?1.34:.055,Mt.ab.value.x=te.near,te.fov=je(te.fov,a,c),te.updateProjectionMatrix(),ri=!1}function ma(){qt=null,ji=0,Ci=.205,Ji=1,pn=0,ri=!0,wn=null}var vr=195e4,Ln,Zr,bu,Su,YM=0,Cm=0,Rm=0;var Fl;function v1(){try{if(!Ln){let i=Ln=new AudioContext;Zr=i.createGain(),Zr.gain.value=.51,Zr.connect(i.destination),Su=i.createBuffer(1,i.sampleRate*3,i.sampleRate);let t=Su.getChannelData(0);for(let r=0;r<t.length;r++)t[r]=Math.random()*2-1;let e=i.createBufferSource(),n=i.createBiquadFilter();e.buffer=Su,e.loop=!0,n.frequency.value=560,n.Q.value=-2,bu=i.createGain(),bu.gain.value=0,e.connect(n).connect(bu).connect(Zr),e.start(),Fl=i.createDelay(.5),Fl.delayTime.value=.168;let s=i.createGain();s.gain.value=.29,Fl.connect(s).connect(Zr)}Ln.state==="suspended"&&Ln.resume().catch(()=>{})}catch{}}function mn(i,t=.42,e=.07,n=0,s="sine",r=!1){if(!Ln||document.hidden||!r&&!F.fx||r&&!F.music)return;let o=Ln,a=o.currentTime+n,l=o.createOscillator(),c=o.createGain();l.type=s,l.frequency.value=i,c.gain.setValueAtTime(1e-5,a),c.gain.exponentialRampToValueAtTime(e,a+Math.min(.026,t*.12)),c.gain.exponentialRampToValueAtTime(1e-5,a+t),l.connect(c),c.connect(Zr),Vu()&&c.connect(Fl),l.start(a),l.stop(a+t+.05)}function Ys(i=.2,t=.15,e=480){if(!Ln||!F.fx)return;let n=Ln.currentTime,s=Ln.createBufferSource(),r=Ln.createGain(),o=Ln.createBiquadFilter();s.buffer=Su,o.frequency.value=e,r.gain.value=i,r.gain.exponentialRampToValueAtTime(1e-5,n+t),s.connect(o).connect(r).connect(Zr),Vu()&&r.connect(Fl),s.start(n),s.stop(n+t)}var Vu=()=>Ut?.route.id===3&&ZM(Ut.sign===1?Ut.dist:Ut.route.len-Ut.dist,Ut.route.len);function ZM(i,t){return i>49&&i<t*.452||i>t*.618&&i<t-46}function As(i=0,t=0){if(!Ln||!F.fx)return;if(i===2){for(let n=0;n<13;n++)mn(324-84*Math.sin(n/12*dt),.96,.022,t+n*.09);return}let e=i?415.3:1174.66;for(let n=0;n<3;n++)mn(e*[1,2.04,3.07][n],1.8-n*.34,.105/(1+n*2),t)}function Kd(){As(2),As(0,1.25),As(1,1.79)}function _1(){if(F.bell)As(1),As(0,.22);else for(let i of[392,493.9])mn(i,1.33,.126,0,"triangle")}var jM=[[50,57,61,66],[45,52,59,61],[47,54,57,62],[43,50,57,59],[42,49,54,57],[47,54,61,62],[43,50,55,59],[45,52,55,61]],JM=[78,81,85,83,81,76,73,76,74,78,81,85,83,81,78,76,73,76,81,78,76,74,73,71,69,71,74,78,76,73,69,73];function $M(){if(!Ln||Ln.state!=="running")return;let i=Ln.currentTime,t=pn===1?.32:pn===2&&!kl?.27:1;if(bu.gain.setTargetAtTime(F.nature?t*(.106+.042*Math.sin(i*.67)+qi*.159+on*.023)*(Vu()?.38:1):0,i,.26),i>Cm){let e=YM++,n=jM[(e>>3)%8],s=r=>440*Math.pow(2,(r-69)/12);if(!Qe){let r=s(n[[0,1,3,2,1,3,2,1][e%8]]);if(mn(r,1.62,.047,0,"triangle",!0),e%2===0){let o=s(JM[(e>>1)%32]);mn(o,1.72,.042,0,"sine",!0),mn(2.002*o,.39,.008,0,"sine",!0)}}Cm=i+.357}Ut&&Math.floor(Ut.dist/5)!==Rm&&(Rm=Math.floor(Ut.dist/5),Ys(.22,.146,525),mn(92,.178,.1),mn(82,.17,.1,Math.min(.32,1.42/(on+.1))))}document.addEventListener("visibilitychange",()=>{Ln&&(document.hidden?Ln.suspend():Ln.resume())});var vi=0,Tr=!0,gr=0,Qd=!1;var $r=0;var so=!1,KM=0,_s=null,y1=null;var mi=new Set;function Pi(i,t=3e3){let e=tn("#note");clearTimeout(Pi.timer),e.textContent=i,(gi.open?gi:document.body).append(e),Pi.timer=setTimeout(()=>{e.textContent=""},t)}function Hn(){$n==="cave"&&(br=0),document.body.append(tn("#note")),gi.open&&gi.close(),$n="",mi.clear(),KM=0,X3=null}function Jl(){Hn(),ma(),Pn=_s=null,Tn=!1,Ws=kt()>=4?-1:1,on=sa=Sr=0,xe="station",Ut=De=me=null,Qe=Gs=0,so=!1,wr=[],He=F.tide,br=0,Xi=[],ia=-1,la=0,ca=0,Hs=0,Wd.forEach(i=>i()),an()}function Od(){let i=kt();if(F.won&&!F.run)return"";if(F.run){if(!Le(F.run.mask,2)&&i===1)return q("\u5148\u53BB\u7EE3\u7403\u5CAC","\u3042\u3058\u3055\u3044\u5CAC\u3078","Visit Hydrangea Cape");if(i===2)return q("\u8D70\u6797\u95F4\u96A7\u9053","\u30C8\u30F3\u30CD\u30EB\u3092\u901A\u308B","Take the tunnel");if(i===3)return Le(F.run.mask,4)?q("\u53BB\u706F\u5854","\u706F\u53F0\u3078","Visit the light"):q("\u5148\u53BB\u9CB8\u80CC\u6EE9","\u9BE8\u306E\u6D5C\u3078","Visit Whale Beach")}return i===0?F.tide===0?q("\u77F3\u5824\u5DF2\u63A5\u901A","\u7DDA\u8DEF\u304C\u3064\u306A\u304C\u3063\u305F","Causeway ready"):q("\u9000\u6F6E\uFF0C\u8BA9\u94C1\u8DEF\u6D6E\u51FA\u6D77\u9762","\u6F6E\u3092\u5F15\u3044\u3066\u7DDA\u8DEF\u3092\u51FA\u305D\u3046","Lower the tide to reveal the rails"):i===1?Le(F.tones,0)?F.bridge?q("\u4E2D\u6F6E\u53EF\u4EE5\u5230\u767D\u5E06\u6E2F","\u4E2D\u6F6E\u3067\u767D\u5E06\u6E2F\u3078","Mid tide leads to Sail Harbor"):F.tide===1?q("\u4E0B\u8F66\uFF0C\u8F6C\u52A8\u65CB\u6865\u624B\u8F6E","\u4E0B\u8ECA\u3057\u3066\u30CF\u30F3\u30C9\u30EB\u3092\u56DE\u305D\u3046","Go ashore to turn the bridge"):q("\u8BD5\u8BD5\u65B0\u8868\u5708\u7684\u4E2D\u6F6E\u523B\u5EA6","\u4E2D\u6F6E\u306B\u5408\u308F\u305B\u3088\u3046","Try the new mid-tide mark"):q("\u6DA8\u6F6E\uFF0C\u6258\u8D77\u7EE3\u7403\u5CAC\u6D6E\u6865","\u6E80\u6F6E\u3067\u6D6E\u6A4B\u3092\u3064\u306A\u3050","Raise the floating bridge"):i===2?Le(F.tones,0)?F.tunnel?q("\u96A7\u9053\u901A\u5F80\u767D\u5E06\u6E2F","\u30C8\u30F3\u30CD\u30EB\u3067\u6E2F\u3078","Tunnel to the harbor"):q("\u8FD4\u56DE\u6F6E\u89C1\u53F0\uFF0C\u8BD5\u8BD5\u4E2D\u6F6E","\u6F6E\u898B\u53F0\u3067\u4E2D\u6F6E\u306B","Go back to Tide Point"):q("\u4E0B\u8F66\uFF0C\u5BFB\u627E\u82B1\u5F84\u98CE\u94C3","\u98A8\u9234\u3092\u63A2\u305D\u3046","Find the wind chime"):i===3?F.tunnel?Le(F.tones,1)?F.hidden?Le(F.tones,2)?F.final?q("\u9AD8\u6F6E\uFF0C\u53D1\u8F66\u53BB\u5915\u51EA\u706F\u5854","\u6E80\u6F6E\u3067\u706F\u53F0\u3078","High tide to Dusk Light"):q("\u4E0B\u8F66\uFF0C\u4FEE\u590D\u673A\u68B0\u5531\u76D2","\u30AA\u30EB\u30B4\u30FC\u30EB\u3092\u76F4\u3059","Restore the music box"):q("\u4F4E\u6F6E\u65F6\u524D\u5F80\u9CB8\u80CC\u6EE9","\u5E72\u6F6E\u3067\u9BE8\u306E\u6D5C\u3078","Whale Beach at low tide"):F.tide===0?q("\u4E0B\u8F66\uFF0C\u5BFB\u627E\u9CB8\u5C3E\u53D6\u666F\u6846","\u5C3E\u3073\u308C\u306E\u67A0\u3092\u63A2\u3059","Find the whale frame"):q("\u4F4E\u6F6E\u65F6\u7901\u77F3\u4F1A\u9732\u51FA\u6C34\u9762","\u5E72\u6F6E\u3067\u5CA9\u304C\u898B\u3048\u308B","Low tide reveals the reef"):q("\u89E3\u5F00\u8239\u949F\u7684\u7EF3\u7ED3","\u9418\u306E\u7D50\u3073\u76EE\u3092\u89E3\u304F","Free the ship bell"):q("\u4E0B\u8F66\uFF0C\u62C9\u5F00\u8239\u5E93\u95E8\u95E9","\u8239\u5C0F\u5C4B\u306E\u9375\u3092\u958B\u3051\u308B","Unbolt the boathouse"):i===4?Le(F.tones,2)?q("\u8FD4\u56DE\u6E2F\u53E3\u4FE1\u53F7\u623F","\u6E2F\u306E\u4FE1\u53F7\u6240\u3078","Return to the signal box"):q("\u4E0B\u8F66\uFF0C\u542C\u89C1\u6D77\u6D1E\u7684\u56DE\u58F0","\u6D1E\u7A9F\u306E\u97FF\u304D","Listen in the sea cave"):q("\u516B\u70B9\u96F6\u4E09\u5206\u7684\u82B1\u706B","20\u664203\u5206\u306E\u82B1\u706B","Fireworks at 20:03")}function Pu(i){if(xe!=="station"||De||i===F.tide||i===1&&!Le(F.tones,0))return;Hn();let t=Cr(),e=t.find(r=>r.t===i&&Uu(r.i))||t.find(r=>r.t===i)||t[0],n=no[e.i],s=kt()===n.a;if(De={time:0,old:He,t:i,route:n},F.motion){let r=n.id===2?n.len*.5-3:s?n.id===0?17:21:n.len-21,o=n.at(r),a=n.at(s?r+(n.id===0?4:7):r-7);wn={eye:o.clone().add(tt(6.6,3.81,5.14*(s?1:-1))),look:a}}mn(1110,.16),Ys(.24,.97,433),an()}function QM(i){let t=De;t.time+=i;let e=F.motion?ne(t.time/1.8,0,1):1;He=je(t.old,t.t,Bn(e)),(!F.motion||t.time>=2.13)&&(F.tide=He=t.t,F.run&&F.run.changes++,De=null,wn=null,Zi(),an(),mn(722,.26),mn(950,.41,.055,.115),Ys(.2,.21,390))}function zd(i,t=!1){if(xe!=="station"||De)return;let e=Cr().find(s=>s.to===i&&qs(s));if(!e)return;let n=no[e.i];Hn(),_s=null,Ws=e.a===kt()?1:-1,Ut={route:n,sign:Ws,dist:0,to:i,tip:!1,delay:F.motion?.74:0,autoSlow:!1},xe="drive",pn=t?2:pn,ji=0,ri=!0,on=Sr=0,vi=2,Tr=F.assist||t,so=t,gr=0,Qd=!1,$r=n.len,As(),mn(783,.67,.09,.27),an()}function _r(i){Ut&&(Qd=!0,so=!1,vi=i,i>0&&(gr=0),I1())}function tb(i){let t=Ut;if(t.delay>0){t.delay-=i;return}if(t.correction!==void 0){t.correction+=i,on=0,Sr=0,t.correction>=1.52&&wd(!1);return}let e=t.route.len-t.dist,n=on*on/2.5,s=vi===2?.91:vi===1?.49:vi===-1?-1.25:-.096;if(Tr&&(e<=n+1.08||e<=2.8)?(t.autoSlow=!0,s=-1.25,on=Math.max(on,Math.min(.81,e*2+.16)),eb(e)&&(s=0)):t.autoSlow=!1,e<45&&!t.tip&&(t.tip=!0,mn(880,.33),Pi(q("\u524D\u65B9\u6708\u53F0 \xB7 \u51C6\u5907\u51CF\u901F","\u307E\u3082\u306A\u304F\u5230\u7740","Platform ahead \xB7 Brake soon"),1900)),on>6.66&&Math.abs(sa)>.112&&(s=-.72),Sr=-s,on=ne(on+i*s,0,8.89),t.dist+=on*i,$r=t.route.len-t.dist,$r<=0){if(t.dist=t.route.len,gr+=i,on>1.15&&!Tr){t.overshot=!0,t.correction=0,on=0,Pi(q("\u21B6  \u6B63\u5728\u6821\u6B63\u505C\u8F66\u4F4D\u7F6E","\u21B6  \u505C\u8ECA\u4F4D\u7F6E\u3092\u8ABF\u6574\u4E2D","\u21B6  Aligning with platform"),1400);return}on=0,Sr=0,gr>.6&&wd(!1);return}if(on<.025&&vi<1){if(gr+=i,gr>.6&&$r<=1){wd(!0);return}}else gr=0;$r<4&&on===0&&gr>.65&&!t.creep&&(t.creep=!0,Pi(q("\u8F7B\u63A8\u624B\u67C4\u7EE7\u7EED\u9760\u7AD9","\u30EC\u30D0\u30FC\u3067\u524D\u3078","Apply power to roll forward")))}function eb(i){return i<2.75&&on<=.82}function wd(i){let t=Ut,e=t.to,n=!Tr&&Qd&&!t.overshot&&(i||vi===-1),s=!Le(F.seen,e);F.station=e,F.seen|=1<<e,n&&(F.perfect|=1<<e),F.ride++,F.run&&(F.run.mask|=1<<e),Ut=null,xe="station",on=Sr=0,ma(),Ws=e>=4?-1:1,q3=0,ri=!0;let r=(n?"\u2605 ":"")+dn()[e]+(s?q(" \xB7 \u9996\u6B21\u62B5\u8FBE"," \xB7 \u521D\u5230\u7740"," \xB7 First visit"):"");if(F.run&&F.run.mask===63&&e===5){let o=F.run.changes;F.best=F.best==null?o:Math.min(o,F.best),F.run=null,r=q("\u516D\u7AD9\u62B5\u8FBE \xB7 \u6362\u6F6E ","\u5168\u99C5\u9054\u6210 \xB7 \u6F6E\u5909\u66F4 ","All stations \xB7 Tide changes ")+o+(o<=3?"  \u2726":"")}if(Zi(),an(),Pi(r),Ys(.3,.24,720),mn(n?1320:990,.24,.067,.15),document.body.style.setProperty("--stamp",e%3*50+"% "+(e>=3?100:0)+"%"),tn("#ticket")?.classList.add("punch"),e===5&&!F.won){M1();return}if(so){let o=t.sign===1?t.route.a:t.route.b,a=Cr().filter(l=>qs(l)&&l.to!==o);a.length===1?_s={to:a[0].to,delay:3}:so=!1}}function M1(){Hn(),xe="show",Qe=performance.now(),ma(),wr=[],Vl=.37,pn=0,so=!1,an(),Kd()}function tp(){Qe=0,F.won=!0,F.weather=2,xe="station",wr=[],ma(),Zi(),an(),ys("win")}function nb(i){!F.won||F.run||!Le(F.seen,i)||(F.station=i,Jl(),Zi())}function ib(){!F.won||!F.tunnel||(F.run={mask:1,changes:0},F.station=0,F.tide=0,Jl(),Zi())}function Gl(){if(!(Qe||De||me)){if(wn?.demo!==void 0&&(wn=null,He=F.tide),Hn(),xe==="station")xe="walk",Rr.copy(en(kt())).add(tt(-2.91,2.02,2.8)),Ms=1.05,ws=-.066,Pn=null,ri=!0,pn=0;else if(xe==="walk")xe="station",Gs=0,ma(),Pn=null;else return;Ys(.15,.4,840),an()}}function ro(){return Rr.clone().sub(en(kt()))}function sb(i,t,e=1.78){let n=ro();Ms=Math.atan2(n.x-i,n.z-t),ws=Math.atan2(e-n.y,Math.hypot(n.x-i,n.z-t))}function Iu(i,t,e=""){xe==="station"&&Gl(),Hn();let n=ro(),s=tt(i,2.02,t),r=e&&e!=="photo"?i<-9?1:-1:0;if(s.x+=r*1.84,Pn={goal:s,poi:e,x:i,z:t,path:[]},kt()===3&&Math.abs(s.z)<5.7&&s.x<-10.6&&s.x>-15.4&&(s.x=s.x<-13?-15.6:-10.4),kt()===3&&Math.min(n.x,s.x)<-10.5&&Math.max(n.x,s.x)>-15.55){let o=n.z+s.z>0?7.09:-7.09;(n.x<-15.55||n.x>-10.5)&&Pn.path.push(tt(n.x,2.02,o)),Pn.path.push(tt(s.x,2.02,o))}F.motion||(Rr.copy(en(kt())).add(s),b1())}function b1(){let{poi:i,x:t,z:e}=Pn;if(Pn=null,i==="photo"){Rr.copy(en(kt())).add(tt(t,2.02,e)),w1();return}i&&(sb(t,e),setTimeout(()=>{xe==="walk"&&!$n&&oo()?.[0]===i&&Xl(i)},180))}var Ar=[0,0],pa="";function oo(){let i=ro();return Er[kt()].filter(([,t,e])=>Math.hypot(t-i.x,e-i.z)<3.64).sort(([,t,e],[,n,s])=>Math.hypot(t-i.x,e-i.z)-Math.hypot(n-i.x,s-i.z))[0]}function rb(i){let t=ro(),e=+(mi.has("KeyD")||mi.has("ArrowRight"))-+(mi.has("KeyA")||mi.has("ArrowLeft"))+Ar[0],n=+(mi.has("KeyW")||mi.has("ArrowUp"))-+(mi.has("KeyS")||mi.has("ArrowDown"))-Ar[1],s=tt(e,0,-n).applyAxisAngle(Ve,Ms);if(s.lengthSq()>.001&&(Pn=null),Pn){if(s=(Pn.path[0]||Pn.goal).clone().sub(t),s.y=0,s.length()<.38){Pn.path.length?Pn.path.shift():b1();return}let o=Math.atan2(-s.x,-s.z);Ms+=Math.atan2(Math.sin(o-Ms),Math.cos(o-Ms))*Math.min(1,i*6),ws=je(ws,-.075,i*4)}if(s.lengthSq()>.001){s.normalize().multiplyScalar((Pn?5.65:3.8)*i);let o=t.clone().add(s);if(o.x=ne(o.x,-20,-2.12),o.z=ne(o.z,-15.9,15.9),kt()===3&&o.x<-10.65&&o.x>-15.4&&Math.abs(o.z)<5.69&&(Math.abs(t.z)>=5.69?o.z=t.z:o.x=t.x),kt()===1||kt()===5){let a=o.x+15,l=o.z+10,c=Math.hypot(a,l);c<1.92&&(o.x=-15+1.93*a/c,o.z=-10+1.93*l/c)}Rr.copy(en(kt())).add(o)}let r=oo()?.[0]||"";r!==pa&&(pa=r,D1())}var Hl=()=>({lemon:q("\u67E0\u6AAC\u644A","\u30EC\u30E2\u30F3\u5C4B","Lemon stall"),step:q("\u5761\u9876\u753B\u5BB6","\u5742\u306E\u753B\u5BB6","Hill painter"),gauge:q("\u6C34\u4F4D\u5C3A","\u91CF\u6C34\u6A19","Tide gauge"),wheel:q("\u65CB\u6865\u624B\u8F6E","\u65CB\u56DE\u6A4B","Swing bridge"),chime:q("\u98CE\u94C3\u68DA","\u98A8\u9234\u68DA","Wind chimes"),keeper:q("\u82B1\u5F84\u7AD9\u957F","\u5CAC\u306E\u99C5\u9577","Stationmaster"),gate:q("\u8239\u5E93\u95E8\u95E9","\u8239\u5C0F\u5C4B","Boathouse"),bell:q("\u8239\u949F","\u8239\u306E\u9418","Ship bell"),frame:q("\u9CB8\u5C3E\u53D6\u666F\u6846","\u5C3E\u3073\u308C\u306E\u67A0","Whale frame"),switch:q("\u8D1D\u58F3\u9053\u5C94","\u8C9D\u306E\u8EE2\u8F4D\u6A5F","Shell switch"),music:q("\u673A\u68B0\u5531\u76D2","\u30AA\u30EB\u30B4\u30FC\u30EB","Music box"),cave:q("\u6D77\u6D1E","\u6D77\u306E\u6D1E\u7A9F","Sea cave"),shell:q("\u8D1D\u58F3\u6EE9","\u8C9D\u6D5C","Shells"),show:q("\u82B1\u706B\u89C2\u666F\u53F0","\u5C55\u671B\u53F0","Fireworks"),painter:q("\u706F\u5854\u753B\u5BB6","\u706F\u53F0\u306E\u753B\u5BB6","Painter")}),ha=()=>q(["\u679C\u6811\u4E0B\u7684\u8F66\u7A97","\u6D77\u4E0A\u53CC\u7EBF","\u501F\u4E00\u9635\u98CE","\u9A76\u5165\u753B\u6846","\u6401\u6D45\u7684\u9CB8\u5C3E","\u6700\u540E\u4E00\u6735\u82B1\u706B"],["\u679C\u6A39\u3068\u8ECA\u7A93","\u6D77\u306E\u8907\u7DDA","\u98A8\u3092\u501F\u308A\u3066","\u7A93\u306E\u5411\u3053\u3046","\u304F\u3058\u3089\u306E\u5C3E","\u6700\u5F8C\u306E\u82B1\u706B"],["Lemon windows","Twin rails","Borrow the breeze","In the frame","Whale tail","Last firework"]),ep=()=>q(["\u98CE\u94C3","\u8239\u949F","\u9CB8\u6B4C"],["\u98A8\u9234","\u8239\u306E\u9418","\u9BE8\u306E\u6B4C"],["Wind chime","Ship bell","Whale song"]),Lu=()=>q(["\u628A\u67E0\u6AAC\u6C7D\u6C34\u9001\u5230\u767D\u5E06\u6E2F\u8239\u5E93","\u628A\u8D1D\u58F3\u6263\u5E26\u56DE\u7EE3\u7403\u5CAC\u7ED9\u7AD9\u957F","\u62CD\u4E0B\u767D\u5E06\u6E2F\u7684\u5217\u8F66\uFF0C\u4EA4\u7ED9\u4EFB\u4E00\u753B\u5BB6"],["\u6E2F\u306E\u8239\u5C0F\u5C4B\u306B\u30BD\u30FC\u30C0\u3092\u5C4A\u3051\u308B","\u8C9D\u30DC\u30BF\u30F3\u3092\u99C5\u9577\u306B\u5C4A\u3051\u308B","\u6E2F\u306E\u96FB\u8ECA\u3092\u64AE\u308A\u3001\u753B\u5BB6\u306B\u898B\u305B\u308B"],["Take soda to the harbor boathouse","Bring the shell button to the stationmaster","Show a painter the harbor tram photo"]),Wl=()=>q(["\u9EC4\u94DC\u94C3","\u84DD\u8272\u8F66\u724C","\u6D77\u9E25\u84DD\u6D82\u88C5"],["\u771F\u936E\u306E\u9418","\u9752\u3044\u30D7\u30EC\u30FC\u30C8","\u9752\u3044\u5857\u88C5"],["Brass bell","Blue badge","Gull blue livery"]);var wu=0,Hs=0,Bl=-1,Tn=!1,Tu=0,Kr=!1;function nu(i,t=!1){let e=F.orders[i];return e===2?ye("\u2713 "+Wl()[i]):t&&e===1?zt("hand"+i,q("\u4EA4\u4ED8 \xB7 ","\u6E21\u3059 \xB7 ","Deliver \xB7 ")+Wl()[i],"fill"):e?ye(Lu()[i]):zt("accept"+i,q("\u63A5\u59D4\u6258 \xB7 ","\u4F9D\u983C \xB7 ","Accept \xB7 ")+Lu()[i])}function Ol(){return'<div class="row">'+ep().map((i,t)=>zt("ear"+t,(Le(F.tones,t)?"\u266B ":"\u25CB ")+i,"mini",!Le(F.tones,t))).join("")+"</div>"}function Pm(){return["\u2191","\u2192","\u2193","\u2190"]}function Al(i,t=""){return'<div class="instrument"><b>'+i+"</b><small>"+t+"</small></div>"}function Xl(i){if(!i||xe!=="walk"||oo()?.[0]!==i)return;let t=Hl()[i],e=q("\u5DF2\u6536\u5F55","\u53CE\u96C6\u6E08\u307F","Recorded"),n="";i==="lemon"&&(n=ye(q("\u6C7D\u6C34\u521A\u51B0\u597D\u3002\u80FD\u987A\u8DEF\u628A\u5B83\u5E26\u7ED9\u8239\u5E93\u7684\u670B\u53CB\u5417\uFF1F","\u6E2F\u306E\u53CB\u3060\u3061\u306B\u51B7\u305F\u3044\u30BD\u30FC\u30C0\u3092\u5C4A\u3051\u3066\u3002","A cold soda for my friend at the harbor?"))+nu(0)),(i==="step"||i==="painter")&&(n=ye(q("\u6211\u60F3\u753B\u4E00\u8F86\u9A76\u8FC7\u8239\u5E93\u7A97\u6846\u7684\u7535\u8F66\u3002","\u8239\u5C0F\u5C4B\u306E\u7A93\u304B\u3089\u898B\u305F\u96FB\u8ECA\u3092\u63CF\u304D\u305F\u3044\u3002","I want to paint the tram passing the boathouse."))+nu(2,!!F.photos[3])),i==="keeper"&&(n=ye(Le(F.tones,0)?q("\u98CE\u94C3\u91CC\u85CF\u7740\u534A\u6708\u523B\u5EA6\u3002\u53BB\u6F6E\u89C1\u53F0\u8BD5\u8BD5\u4E2D\u6F6E\u5427\u3002","\u6F6E\u898B\u53F0\u3067\u4E2D\u6F6E\u3092\u8A66\u305D\u3046\u3002","Try mid tide at Tide Point."):q("\u8BA9\u4E09\u5F20\u7EB8\u7B7E\u548C\u98CE\u540C\u5411\u3002","\u77ED\u518A\u3092\u98A8\u306B\u5408\u308F\u305B\u3066\u3002","Face the streamers into the wind."))+nu(1,!!F.shell)),i==="shell"&&(n=F.shell?ye("\u2713 "+q("\u8D1D\u58F3\u6263","\u8C9D\u30DC\u30BF\u30F3","Shell button")):zt("pick",q("\u62FE\u8D77\u8D1D\u58F3\u6263","\u8C9D\u30DC\u30BF\u30F3\u3092\u62FE\u3046","Collect shell button"),"fill")),i==="gauge"&&(n=Al(["\u2581","\u2584","\u2587"][F.tide],Mr()[F.tide])+ye(q("\u5824\u8F68\u8981\u9732\u51FA\u6C34\u9762\uFF0C\u6D6E\u6865\u8981\u5347\u5230\u767D\u7EBF\u3002\u4E2D\u95F4\u7684\u523B\u75D5\u901A\u5F80\u6E2F\u53E3\u3002","\u5E72\u6F6E\u306F\u5824\u3001\u6E80\u6F6E\u306F\u6D6E\u6A4B\u3002\u6E2F\u306F\u4E2D\u6F6E\u3002","Low reveals the causeway. High lifts the pontoons. Mid opens the way to port."))+(F.motion?zt("preview",q("\u62C9\u52A8\u6728\u67C4\uFF0C\u9884\u6F14\u6D6E\u6865","\u6D6E\u6A4B\u3092\u52D5\u304B\u3059","Preview pontoons"),"fill"):"")),i==="chime"&&(n=Le(F.tones,0)?ye("\u2713 "+e)+Ol():ye(q("\u628A\u6728\u67B6\u8F6C\u5411\u98CE\u5439\u53BB\u7684\u65B9\u5411\u3002","\u98A8\u306E\u5411\u304D\u306B\u68DA\u3092\u56DE\u3059\u3002","Turn the rack with the breeze."))+Al(Pm()[la]+" \u2307\u2307\u2307",q("\u6D77\u98CE\u5411\u5357 \u2193","\u5357\u98A8 \u2193","Wind toward south \u2193"))+zt("rotate",q("\u8F6C\u52A8\u6728\u67B6","\u68DA\u3092\u56DE\u3059","Rotate rack"))+zt("pluck",q("\u653E\u5F00\u77ED\u7B7E","\u77ED\u518A\u3092\u653E\u3059","Release ribbons"),"fill")),i==="wheel"&&(n=F.bridge?ye("\u2713 "+q("\u65CB\u6865\u5DF2\u5BF9\u9F50","\u63A5\u7D9A\u6E08\u307F","Bridge aligned")):F.tide!==1?ye(q("\u56DE\u5230\u8F66\u7AD9\uFF0C\u628A\u6D77\u6C34\u8C03\u5230\u4E2D\u6F6E\u523B\u5EA6\u3002","\u99C5\u3067\u4E2D\u6F6E\u3092\u9078\u3076\u3002","Set mid tide back at the tram.")):Al(Pm()[(ca+1)%4],q("\u767D\u5E06\u5728\u5317\u65B9 \u2191","\u5E06\u306F\u5317 \u2191","The sail lies north \u2191"))+zt("turn",q("\u987A\u65F6\u9488\u8F6C\u52A8","\u53F3\u306B\u56DE\u3059","Turn clockwise"))+zt("align",q("\u9501\u5B9A\u65CB\u6865","\u56FA\u5B9A\u3059\u308B","Lock bridge"),"fill")),i==="gate"&&(n=(F.tunnel?ye("\u2713 "+q("\u6797\u95F4\u96A7\u9053\u5DF2\u5F00\u653E","\u30C8\u30F3\u30CD\u30EB\u958B\u901A","Tunnel open")):zt("unbolt",q("\u62C9\u5F00\u95E8\u95E9\uFF0C\u6253\u5F00\u96A7\u9053","\u304B\u3093\u306C\u304D\u3092\u5916\u3059","Slide the bolt"),"fill"))+(F.orders[0]===1?nu(0,!0):"")),i==="bell"&&(n=Le(F.tones,1)?ye("\u2713 "+e)+Ol():F.tunnel?Al("\u25C9 "+["\u2199","\u2198","\u2199"].slice(Hs).join(" "),q("\u6CBF\u7EF3\u7ED3\u7684\u65B9\u5411\u62C9","\u7D50\u3073\u76EE\u306B\u6CBF\u3063\u3066\u5F15\u304F","Follow the knots"))+'<div class="row">'+zt("rope0","\u2199 "+q("\u5DE6","\u5DE6","Left"))+zt("rope1","\u2198 "+q("\u53F3","\u53F3","Right"))+"</div>":ye(q("\u5148\u6253\u5F00\u8239\u5E93\u95E8\u95E9\u3002","\u5148\u306B\u8239\u5C0F\u5C4B\u3092\u958B\u3053\u3046\u3002","Open the boathouse first."))),i==="frame"&&(n=F.hidden||F.whale?ye("\u2713 "+q("\u8D1D\u58F3\u6807\u8BB0\u5728\u5C94\u9053\u623F","\u8C9D\u306E\u5370\u306F\u8EE2\u8F4D\u6A5F\u306B","Find the shell switch")):F.tide!==0?ye(q("\u6C34\u6CA1\u8FC7\u4E86\u7901\u77F3\uFF0C\u4F4E\u6F6E\u518D\u6765\u3002","\u5E72\u6F6E\u3067\u623B\u308D\u3046\u3002","Return at low tide.")):ob()),i==="switch"&&(n=F.hidden?ye("\u2713 "+dn()[4]):F.whale?zt("openReef",q("\u62C9\u4E0B\u8D1D\u58F3\u9053\u5C94","\u8EE2\u8F4D\u6A5F\u3092\u5207\u308A\u66FF\u3048\u308B","Pull the shell lever"),"fill"):ye(q("\u65E7\u8F66\u7968\u7684\u7F3A\u53E3\u50CF\u4E00\u6761\u9CB8\u5C3E\u3002\u53BB\u9632\u6CE2\u5824\u7684\u53D6\u666F\u6846\u770B\u770B\u3002","\u9632\u6CE2\u5824\u306E\u67A0\u3067\u5207\u7B26\u3092\u91CD\u306D\u3088\u3046\u3002","Line up the ticket at the whale frame."))),i==="cave"&&(n=Le(F.tones,2)?ye("\u2713 "+e)+Ol():ye(q("\u8BA9\u6700\u5BBD\u7684\u957F\u6CE2\u7559\u5728\u6D1E\u91CC\u3002\u9009\u4E00\u4E2A\u6F6E\u5B54\uFF0C\u53E6\u5916\u4E24\u4E2A\u4F1A\u88AB\u76D6\u4F4F\u3002","\u4E00\u756A\u5E45\u306E\u5E83\u3044\u6CE2\u3092\u9078\u3093\u3067\u3001\u4ED6\u306E\u4E8C\u3064\u3092\u9589\u3058\u308B\u3002","Leave the broadest wave open. The other two will be covered."))+'<div class="row">'+["\u223F\u223F\u223F","\u25E1","\u223F\u223F"].map((s,r)=>zt("hole"+r,s,Bl===r?"fill":"")).join("")+"</div>"+zt("listen",br?q("\u8046\u542C\u4E2D\u2026","\u805E\u3044\u3066\u3044\u307E\u3059","Listening\u2026"):q("\u7B49\u5F85\u4E24\u79D2\u56DE\u58F0","\u97FF\u304D\u3092\u5F85\u3064","Listen for 2 seconds"),"fill",!!br||Bl===-1)),i==="music"&&(n=lb()),i==="show"&&(n=zt("show",q("\u91CD\u770B\u82B1\u706B","\u82B1\u706B\u306E\u518D\u751F","Replay fireworks"),"fill")),di(i,t,n)}function ob(){return ye(q("\u8F6C\u52A8\u65E7\u8F66\u7968\uFF0C\u8BA9\u7F3A\u53E3\u4E0E\u91D1\u8272\u9CB8\u5C3E\u91CD\u5408\u3002","\u5207\u7B26\u306E\u5207\u308C\u76EE\u3092\u5C3E\u3073\u308C\u306B\u5408\u308F\u305B\u308B\u3002","Align the punched ticket with the golden tail."))+'<svg class="whale" viewBox="0 0 280 122"><path fill="#64c9ce" d="M0 0H280V122H0Z"/><path fill="#329eaf" d="M0 78Q70 61 148 85T280 81V122H0Z"/>'+["#ffd56a","#124559"].map((i,t)=>'<path d="M140 95Q142 74 116 72Q91 68 87 38Q119 35 140 61Q158 35 193 38Q187 69 162 72Q137 75 140 95Z" transform="rotate('+(t?wu*45-90:0)+' 140 62)" fill="'+i+'" opacity=".83"/>').join("")+"</svg>"+zt("cutturn",q("\u65CB\u8F6C\u7968\u6839","\u5207\u7B26\u3092\u56DE\u3059","Rotate ticket"))+zt("cutok",q("\u5BF9\u51C6","\u5408\u308F\u305B\u308B","Align"),"fill")}function ab(i){let e='<svg viewBox="0 0 76 30" class="soundcard" aria-hidden="true"><path d="'+["M4 8Q14 -3 24 8L25 12H3ZM14 12V24M11 17L17 16L18 27H12Z","M6 18L8 8Q14 1 20 8L22 18L25 21H3ZM12 24Q14 28 16 24","M14 23Q15 18 6 15L2 5Q9 4 14 11Q19 4 26 5L22 15Q13 18 14 23ZM2 25Q8 23 14 25T26 25"][i]+'" fill="none" stroke="currentColor" stroke-width="1.8"/>';for(let n=0;n<13;n++){let s=1+Math.abs(Math.cos(n*[.77,.39,.2][i]))*(11-.41*Math.abs(6-n));e+='<path d="M'+(36+n*3)+" "+(15-s)+"v"+s*2+'" stroke="currentColor" stroke-width="1.65"/>'}return e+"</svg>"}function lb(){if(F.final)return Ol()+ye("\u2713 "+dn()[5]);let i=F.tones===7,t=ep();return ye(q("\u6D77\u62A5\u4E0A\u4ECE\u5DE6\u5230\u53F3\u753B\u7740\u6D77\u6D1E\u3001\u82B1\u67B6\u3001\u5E06\u8239\u3002","\u53E4\u3044\u30DD\u30B9\u30BF\u30FC\u306F\u6D1E\u7A9F\u3001\u82B1\u68DA\u3001\u5E06\u8239\u306E\u9806\u3002","The poster shows a cave, a flower arbor and a boat."))+'<div class="strip">'+[0,1,2].map(e=>'<span class="'+(ia===e?"bad":"")+'">'+(t[Xi[e]]||"\u25CB")+"</span>").join("")+"</div>"+t.map((e,n)=>zt("seq"+n,Le(F.tones,n)?ab(n)+e:"\u25CB "+e+" \xB7 "+dn()[n+2],Xi.includes(n)?"fill":"",!Le(F.tones,n))).join("")+(i?zt("clearSeq",q("\u91CD\u65B0\u6392\u5217","\u3084\u308A\u76F4\u3059","Clear order"))+zt("checkSeq",q("\u64AD\u653E\u53D1\u8F66\u94C3","\u767A\u8ECA\u30D9\u30EB","Play departure tune"),"fill",Xi.length<3):ye(q("\u5148\u627E\u9F50\u7A7A\u69FD\u6807\u51FA\u7684\u58F0\u97F3\u3002","\u7A7A\u304D\u67A0\u306E\u97F3\u3092\u63A2\u305D\u3046\u3002","Collect the missing sounds.")))}function gs(i){Hn(),Zi(),an(),Pi(i,3500),mn(659,.55),mn(988,.83,.07,.14)}function Td(i){F.tones|=1<<i,As(i),gs(ep()[i]+(i===0?q(" \xB7 \u83B7\u5F97\u4E2D\u6F6E\u8868\u5708\u548C\u65E7\u7968\u6839"," \xB7 \u4E2D\u6F6E\u3068\u53E4\u3044\u5207\u7B26"," \xB7 Mid tide & old ticket"):q(" \xB7 \u5DF2\u6536\u5F55"," \xB7 \u9332\u97F3\u6E08\u307F"," \xB7 Recorded")))}function cb(i){let t=+i.slice(-1),e=$n,n=()=>{mn(174,.33),Pi(q("\u518D\u8BD5\u8BD5\uFF0C\u770B\u770B\u6807\u8BB0\u7684\u65B9\u5411\u3002","\u5370\u3092\u3082\u3046\u4E00\u5EA6\u898B\u3088\u3046\u3002","Try again. Check the markings."))};if(i.startsWith("accept"))return F.orders[t]=1,gs(Lu()[t]);if(i.startsWith("hand"))return F.orders[t]=2,F[["bell","tag","skin"][t]]=1,gs("\u2713 "+Wl()[t]);if(i==="pick")return F.shell=!0,gs(q("\u62FF\u5230\u4E86\u8D1D\u58F3\u6263","\u8C9D\u30DC\u30BF\u30F3\u3092\u62FE\u3063\u305F","Shell button collected"));if(i.startsWith("ear"))return As(t);if(i==="rotate"&&(la=(la+1)%4,Nm=Xt,mn(880)),i==="pluck")return la!==2?n():Td(0);if(i==="turn"&&(ca=(ca+1)%4,Ys(),mn(240)),i==="align")return ca!==3?n():(F.bridge=!0,gs(q("\u4E2D\u6F6E\u65CB\u6865\u5DF2\u63A5\u901A","\u65CB\u56DE\u6A4B\u304C\u3064\u306A\u304C\u3063\u305F","Bridge locked")));if(i==="unbolt")return F.tunnel=!0,gs(q("\u6797\u95F4\u96A7\u9053\u5DF2\u5F00\u653E","\u30C8\u30F3\u30CD\u30EB\u958B\u901A","Tunnel open"));if(i.startsWith("rope")){if(t!==Hs%2)Hs=0,n();else if(Hs++,Ys(),Hs===3)return Td(1)}if(i==="cutturn"&&(wu=(wu+1)%8,mn(580)),i==="cutok")return wu!==2?n():(F.whale=!0,gs(q("\u53D1\u73B0\u8D1D\u58F3\u9053\u5C94\uFF01","\u8EE2\u8F4D\u6A5F\u3092\u767A\u898B","Shell switch found")));if(i==="openReef")return F.hidden=!0,gs(q("\u9CB8\u80CC\u6EE9\u652F\u7EBF\u5DF2\u901A\u8F66","\u9BE8\u306E\u6D5C\u3078\u958B\u901A","Whale Beach unlocked"));if(i.startsWith("hole")&&(Bl=t,mn([590,220,400][t],.9)),i==="listen"){let s=br=performance.now(),r=Bl;As(2),setTimeout(()=>{$n!=="cave"||br!==s||(br=0,r===1&&Bl===1?Td(2):(Xl("cave"),n()))},2e3)}if(i.startsWith("seq")&&(Xi.includes(t)?Xi.splice(Xi.indexOf(t),1):Xi.push(t),ia=-1,As(t)),i==="clearSeq"&&(Xi=[],ia=-1),i==="checkSeq"){if(ia=Xi.findIndex((s,r)=>s!==[2,0,1][r]),ia<0)return F.final=!0,Kd(),gs(q("\u672B\u73ED\u8F66\u5DF2\u6062\u590D \xB7 \u9AD8\u6F6E\u53D1\u8F66","\u6700\u7D42\u5217\u8ECA\u30FB\u6E80\u6F6E\u3067\u767A\u8ECA","Last train restored \xB7 High tide"));n()}Xl(e)}function S1(){let i=kt();return i===0?en(0).add(tt(-7.4,4.25,6.12)):i===1?en(i).add(tt(-11.82,9.95,-11)):i===5?en(i).add(tt(7.2,5.5,13.3)):Rr.clone()}function w1(){Tn=!0,Gs=kt()===3?Xt||1e-4:0,Tu=0,Kr=!1;let[i,t,e]=T1(),n=S1().sub(en(kt()));Ms=Math.atan2(n.x-i,n.z-t),ws=Math.atan2(e-n.y,Math.hypot(n.x-i,n.z-t)),Vl=0,an()}function T1(){return[[-.71,0,2.06],[1,-30,0],[-14,-9,2.6],[0,0,2.12],[10,-14,1.68],[-8.6,-16,9.4]][kt()]}function hb(i){if(!Tn)return;let[t,e,n]=T1(),s=en(kt()).add(tt(t,n,e)),r=$d(s);Tu=r[2]&&Math.abs(r[0]/innerWidth-.5)<.26&&Math.abs(r[1]/innerHeight-.5)<.24&&ro().distanceTo(tt(Ul[kt()][0],2.02,Ul[kt()][1]))<3.1?Tu+i:0,Kr!==Tu>=.5&&(Kr=!Kr,tn("#shutter").disabled=!Kr)}function A1(){if(!Kr)return;let i=kt();F.photos[i]={eye:te.position.toArray(),look:Bd.toArray(),fov:te.fov,station:i,weather:i===5?2:F.weather,skin:F.skin,car:hn.position.toArray(),facing:Ws,level:He,ver:2},Tn=!1,Gs=0,Ys(.46,.19,1445),gs("\u2713 "+ha()[i]),document.body.classList.add("flash"),setTimeout(()=>document.body.classList.remove("flash"),260)}function ub(i){Hn(),tn("#note").textContent="",Vl=0,me=F.photos[i],y1={night:Cn,dusk:pi,rain:qi,level:He},He=me.level,ri=!0,an()}function np(){wr=[],me=null,He=y1.level,ri=!0,an(),ys("album")}function fb(){let i=["M17 76C20 67 26 65 32 70C38 75 44 75 49 69L80 24C62 21 56 34 54 39C43 43 39 32 45 24Q56 9 89 11Q102 10 102 23L99 59L125 20C135 8 147 9 153 16C134 30 115 64 104 79C98 88 85 84 84 76L85 42L59 79C43 102 3 100 17 76Z","M157 44C153 32 136 36 125 48C112 63 111 82 127 83Q139 83 147 71C147 88 166 84 181 66L177 60C168 70 160 74 164 64L177 41Q168 33 157 44ZM153 48Q155 56 140 69C128 76 131 65 136 58Q144 46 153 48Z","M167 80L188 40Q201 36 202 44L200 50C216 33 231 33 228 51C246 32 264 35 255 54L247 67Q243 78 266 57L270 63C254 85 222 92 228 71L238 54Q234 45 211 81Q193 86 201 69L210 53C211 45 198 57 184 80Q176 85 167 80Z","M280 41Q269 37 263 51L254 70C249 89 275 86 291 64L287 58Q270 76 273 66L284 46ZM273 27C273 14 295 13 292 24C291 36 271 38 273 27Z","M299 82L331 28Q341 20 350 28L338 48C376 47 378 14 349 19C330 20 317 28 311 36C292 37 301 17 325 11C389 -6 408 42 351 56Q362 88 390 60L393 67C369 102 338 84 333 59L318 81Q308 87 299 82Z","M468 67Q460 77 469 55L495 12C500 4 517 7 512 18L483 67C481 74 494 68 502 60L506 66C485 90 455 86 465 65Z","M523 6Q541 1 550 19Q563 14 573 29Q573 34 566 31Q553 24 546 31Q541 31 540 25Q537 15 523 11Q518 9 523 6Z"];return'<h1 aria-label="Nami Rail"><svg viewBox="3 -4 580 114" aria-hidden="true"><defs><g id="trademark" fill-rule="evenodd">'+(i.map(e=>'<path d="'+e+'"/>').join("")+'<path transform="translate(261)" d="'+i[1]+'"/><path transform="translate(180)" d="'+i[3]+'"/>')+'</g></defs><g stroke-linejoin="round" stroke="#082e49" fill="#082e49"><use href="#trademark" stroke-width="11" y="6"/><use href="#trademark" stroke-width="10"/></g><use href="#trademark" fill="#fff1ca"/></svg></h1>'}function db(){let i='<linearGradient id="brass" x2=".33" y2="1"><stop stop-color="#fffabc"/><stop offset=".21" stop-color="#dc9143"/><stop offset=".39" stop-color="#fff4a6"/><stop offset=".66" stop-color="#9d5420"/><stop offset=".8" stop-color="#f6b652"/><stop offset="1" stop-color="#663d1e"/></linearGradient>',t='<radialGradient id="dialface"><stop stop-color="#fffadd"/><stop offset=".82" stop-color="#ffe6af"/><stop offset="1" stop-color="#ca9450"/></radialGradient>',e='<radialGradient id="redtop" cx=".32" cy=".2" r=".8"><stop stop-color="#fff6d3"/><stop offset=".27" stop-color="#ff7850"/><stop offset=".84" stop-color="#e32c12"/><stop offset="1" stop-color="#941b14"/></radialGradient>',n='<linearGradient x1="0" x2=".3" y1="0" y2=".9" id="tidegrad"><stop stop-color="#069393"/><stop offset=".41" stop-color="#1cc4be"/><stop offset=".84" stop-color="#42eddc"/><stop offset="1" stop-color="#009bb6"/></linearGradient>',s=Array.from({length:9},(o,a)=>'<path d="M60 17V'+(a%4?22:26)+'" stroke-linecap="round" stroke="#684122" stroke-width="2.6" transform="rotate('+(a-4)*20+' 60 60)"/>').join(""),r=Array.from({length:8},(o,a)=>'<g transform="rotate('+a*45+' 60 60)"><circle cx="60" cy="5.6" r="2.09" fill="url(#brass)" stroke="#88471f" stroke-width=".6"/><path d="M59 4.9l2 1.4" stroke="#733209" stroke-width=".7"/></g>').join("");return'<button id="dial" data-a="dial" aria-label="'+Mr()[F.tide]+'"><svg viewBox="0 0 120 120"><defs><clipPath id="bezel"><circle cx="60" cy="60" r="48"/></clipPath>'+i+t+n+e+'</defs><circle cx="60" cy="61" r="58" fill="#7a471d" stroke="#63350f" stroke-width="2"/><circle cx="60" cy="59" r="57" fill="url(#brass)" stroke="#fff0b5" stroke-width="1.4"/>'+r+'<circle cx="60" cy="60" r="51.5" fill="url(#dialface)" stroke="#79461c" stroke-width="1.5"/>'+s+'<g clip-path="url(#bezel)"><g id="ocean"><path d="M-5 0q7-6 14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0v100H-5Z" fill="url(#tidegrad)" stroke="#167578" stroke-width="2"/><path d="M-5 -2q7-6 14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0" stroke="#acffff" fill="none" stroke-width="2"/></g><path d="M22 28Q39 5 77 14L34 83Q9 67 22 28" fill="white" opacity=".17"/></g><circle cx="60" cy="60" r="49" fill="none" stroke="#fff2bb" stroke-width="1"/><g id="pin"><circle cx="60" cy="12" r="9.8" fill="#78341b" opacity=".66"/><circle cx="60" cy="10" r="9" fill="url(#redtop)" stroke="#e59255" stroke-width=".7"/></g></svg><b id="tideName">'+Mr()[F.tide]+"</b></button>"}function pb(){let i=qt.parked||!F.motion&&!qt.playing,t=F.motion?Ri("rotateIsland","spin",q("\u8F6C\u52A8\u5C9B\u53F0","\u81EA\u52D5\u56DE\u8EE2","Auto rotate")).replace('class="round"','class="round" aria-pressed="'+(qt.auto!==!1)+'"'):"",e=Ri("follow","follow",q("\u8DDF\u968F\u7535\u8F66","\u96FB\u8ECA\u3092\u8FFD\u3046","Follow train")).replace('class="round"','class="round" aria-pressed="'+!!qt.follow+'"');return'<div class="inspect">'+Ri("closer","zoomIn",q("\u653E\u5927","\u62E1\u5927","Zoom in"))+Ri("wider","zoomOut",q("\u7F29\u5C0F","\u7E2E\u5C0F","Zoom out"))+t+e+Ri("driveModel",i?"play":"pause",i?q("\u7535\u8F66\u51FA\u53D1","\u96FB\u8ECA\u3092\u767A\u8ECA","Start train"):q("\u6682\u505C\u7535\u8F66","\u96FB\u8ECA\u3092\u6B62\u3081\u308B","Pause train"))+"</div>"}function E1(){let i=[[10,33],[65,31],[107,8],[152,39],[219,19],[272,31]];return'<svg aria-hidden="true" viewBox="0 0 282 51" class="constellation"><polyline points="'+i.join(" ")+'" stroke="#ffe19a" stroke-width="1.5" fill="none" pathLength="1"/>'+i.map(([t,e],n)=>'<g style="animation-delay:'+n*.275+'s" transform="translate('+t+" "+e+')"><path d="M0 -9L2 -2 8 0 2 2 0 9 -2 2 -8 0 -2 -2Z" fill="#ffdf7c"/><circle r="2.5" fill="white"/></g>').join("")+"</svg>"}function mb(){return'<section class="pass"><strong>Nami Rail</strong><small>NR 06\u3000\xB7\u300020:03</small>'+E1()+"<span>"+q("\u5168\u7EBF\u590D\u53E4\u901A\u7968","\u5168\u7DDA\u30D5\u30EA\u30FC\u5207\u7B26","Vintage line pass")+"\u3000\u2726\u3000"+F.best+"</span></section>"}var gb=()=>'<div class="stamps">'+dn().map((i,t)=>'<div class="'+(Le(F.seen,t)?"ink":"blank")+'"><i style="background-position:'+t%3*50+"% "+(t>2?100:0)+'%"></i><small>'+i+(Le(F.perfect,t)?" \u2605":"")+"</small></div>").join("")+"</div>",xb={zoomIn:"M4 12h16m-8-8v16",zoomOut:"M4 12h16",pause:"M7 5v14m10-14v14",spin:"M3 12a9 9 0 1 0 2-5m-2-4v6h6M12 10v4",follow:"M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0",gem:"M3 9l4-5h10l4 5-9 11L3 9Zm0 0h18M9 9l3-5 3 5-3 11-3-11Z",next:"M4 12h16m-7-7 7 7-7 7",map:"M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3V6M8 3v15m8-12v15",menu:"M4 6h16M4 12h16M4 18h16",eye:"M1 12Q12-3 23 12Q12 27 1 12ZM15 12a3 3 0 1 0-6 0a3 3 0 0 0 6 0",horn:"M3 9h6l11-5v16L9 15H3zM8 15l2 6H6l-2-6M9 9v6",rail:"M4 15V6Q4 2 12 2T20 6V15Q20 18 17 18H7Q4 18 4 15ZM5 11H19M8 18l-3 4m11-4 3 4M8 14v.2m8-.2v.2",walk:"M15 4a1.65 1.65 0 1 1-3.3 0A1.65 1.65 0 1 1 15 4ZM5 13l2-4 5-2 4 5 4 1M12 8l-2 6 4 3 1 5M10 14l-2 5-4 3",photo:"M2 8h5l2-3h6l2 3h5v12H2zM16 14a4 4 0 1 1-8 0a4 4 0 1 1 8 0",journal:"M3 3h18v18H3zM8 3v18m3-13h7m-7 5h5",play:"M6 3L21 12 6 21Z",back:"M20 12H4m7-7-7 7 7 7",sound:"M3 9h4l6-5v16l-6-5H3ZM17 8q4 4 0 8M20 5q6 7 0 14"},Ai=i=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+xb[i]+'"/></svg>',zt=(i,t,e="",n=!1)=>'<button type="button" class="'+e+'" data-a="'+i+'" '+(n?"disabled":"")+">"+t+"</button>",Ri=(i,t,e)=>'<button class="round" data-a="'+i+'" title="'+e+'" aria-label="'+e+'">'+Ai(t)+"</button>",ye=i=>"<p>"+i+"</p>",Im=()=>"<nav>"+(xe==="station"&&innerWidth>=610?Ri("islet","gem",q("\u4E9A\u514B\u529B\u5C9B\u53F0","\u30A2\u30AF\u30EA\u30EB\u306E\u5CF6","Island diorama")):"")+Ri("view","eye",q("\u5207\u6362\u89C6\u89D2","\u8996\u70B9","Camera"))+Ri("routes","map",q("\u7EBF\u8DEF","\u8DEF\u7DDA","Routes"))+Ri("menu","menu",q("\u83DC\u5355","\u30E1\u30CB\u30E5\u30FC","Menu"))+"</nav>",C1=()=>q("\u4E0B\u8F66\u63A2\u7D22","\u4E0B\u8ECA","Explore"),R1=()=>q("\u56DE\u5230\u7535\u8F66","\u4E57\u8ECA","Board"),P1=()=>q("\u51FA\u53D1","\u51FA\u767A","Depart"),vb=()=>q(["\u8F66\u5916","\u9A7E\u9A76\u5BA4","\u9760\u7A97"],["\u8ECA\u5916","\u904B\u8EE2\u5E2D","\u7A93\u969B"],["Chase","Cab","Window"]),_b=()=>'<button id="ticket" data-a="book"><b>'+Ai("rail")+dn()[kt()]+"</b><span>"+dn().map((i,t)=>'<i class="'+(Le(F.perfect,t)?"gold":Le(F.seen,t)?"seen":"")+'"></i>').join("")+"</span></button>";function $l(i){let t=tn("#ocean");t&&(t.setAttribute("transform","translate(0 "+(89-15*i)+")"),tn("#pin").setAttribute("transform","rotate("+(i-1)*82+" 60 60)"),tn("#tideName").textContent=Mr()[Le(F.tones,0)?Math.round(i):i>=1?2:0])}function an(){let i=tn("main");if(document.documentElement.lang=["zh-Hans","ja","en"][F.lang],document.body.classList.toggle("still",!F.motion),document.body.dataset.mode=xe,qt){let r=q(["\u6D77\u98CE\u7535\u8F66","\u7425\u73C0\u8F66\u706F","\u8F6C\u5411\u67B6","\u9A7E\u9A76\u53F0","\u53D7\u7535\u5F13","\u4E9A\u514B\u529B\u5C9B\u53F0"],["\u6D77\u98A8\u96FB\u8ECA","\u7425\u73C0\u306E\u706F","\u53F0\u8ECA","\u904B\u8EE2\u53F0","\u30D1\u30F3\u30BF\u30B0\u30E9\u30D5","\u30A2\u30AF\u30EA\u30EB\u306E\u5CF6"],["Seaside tram","Amber lamps","Bogie","Controls","Pantograph","Island diorama"]);i.innerHTML=(qt.id===5?pb():"")+'<div id="caption">0'+(qt.id+1)+" / 06\u3000"+r[qt.id]+'</div><div class="actions showcase">'+Ri("previous","back",q("\u4E0A\u4E00\u4E2A","\u524D\u3078","Previous"))+zt("leave",q("\u8FD4\u56DE","\u623B\u308B","Back"))+Ri("next","next",q("\u4E0B\u4E00\u4E2A","\u6B21\u3078","Next"))+"</div>";return}let t=q("\u76F8\u518C","\u5199\u771F\u5E33","Album");if(me){i.innerHTML='<div id="caption">'+ha()[me.station]+"</div>"+zt("backPhoto",Ai("back")+t,"return");return}if(Qe){i.innerHTML='<div id="caption">20:03\u3000\xB7\u3000'+dn()[5]+'</div><div class="stars">'+E1()+"</div>"+zt("finish",q("\u8DF3\u8FC7","\u30B9\u30AD\u30C3\u30D7","Skip"),"return");return}if(xe==="walk"){i.innerHTML=Tn?'<div id="caption">'+ha()[kt()]+'</div><div id="reticle"></div><div class="actions">'+zt("cancelPhoto",Ai("back")+q("\u8FD4\u56DE","\u623B\u308B","Back"))+'<button data-a="shutter" class="primary" id="shutter" disabled>'+Ai("photo")+q("\u62CD\u6444","\u64AE\u308B","Capture")+"</button>"+zt("reframe","\u25CE")+"</div>":'<div class="walkhead">'+zt("explore",Ai("map")+dn()[kt()])+zt("board",Ai("rail")+R1())+'</div><div id="joystick"><i></i></div><div id="nearby"></div><div id="marker"></div>',pa=oo()?.[0]||"",D1();return}let e=pn===2?zt("window",kl?q("\u5173\u7A97","\u9589\u3081\u308B","Close window"):q("\u5F00\u7A97","\u958B\u304F","Open window"),"wind"):"";if(Ut){i.innerHTML=Im()+e+'<div id="speed"><small>'+dn()[Ut.to]+'</small><b id="km"></b><small id="meters"></small></div><div id="pedals">'+zt("assist",Tr?q("\u8F85\u52A9","\u81EA\u52D5","Assist"):q("\u624B\u52A8","\u624B\u52D5","Manual"),"auto")+["\u2161","\u2160","\u25CF","\u2212"].map((r,o)=>zt("power"+(3-o),r)).join("")+'</div><div id="controls">'+Ri("horn","horn",q("\u9E23\u7B1B","\u8B66\u7B1B","Whistle"))+zt("stop",q("\u56DE\u4E0A\u7AD9","\u524D\u99C5\u3078","Return"))+"</div>",I1(),L1();return}let n=Cr().filter(qs),s=De?q("\u6F6E\u4F4D\u8C03\u6574\u4E2D","\u6F6E\u4F4D\u3092\u8ABF\u6574\u4E2D","Changing tide"):Od();i.innerHTML=(pn===0&&!De?fb():"")+Im()+_b()+e+'<div class="actions">'+(s?zt("guide",s,"advice"):"")+zt("walk",Ai("walk")+C1(),"",!!De)+zt(n.length?"depart":"dial",n.length?Ai("play")+P1():q("\u8C03\u6574\u6F6E\u4F4D","\u6F6E\u3092\u8ABF\u6574","Tide"),"primary",!!De)+"</div>"+db()+(F.run?'<div class="challenge">'+Ad(F.run.mask)+"/6\u3000\u219D "+F.run.changes+"</div>":""),$l(He)}function I1(){if(Ut)for(let i of document.querySelectorAll("[data-a^=power]"))i.classList.toggle("selected",+i.dataset.a.slice(-1)===vi+1)}function L1(){!Ut||!tn("#km")||(tn("#km").textContent=Math.round(on*3.6)+" km/h",tn("#meters").textContent=($r<45?"\u2691 ":"")+Math.ceil(Math.max(0,$r))+" m")}function D1(){tn("#nearby")&&(tn("#nearby").innerHTML=(pa?zt("touch",Hl()[pa],"primary"):"")+zt("shoot",Ai("photo")+q("\u6444\u5F71\u70B9","\u64AE\u5F71","Photo")))}function yb(){if(!tn("#marker")||Tn)return;let i=Pn?.poi||pa||Au(),t=Fu.find(o=>o.i===kt()&&o.id===i),e=tn("#marker");if(!t){e.hidden=!0;return}let[n,s,r]=$d(t.target.getWorldPosition(tt()));e.hidden=!r||n<50||n>innerWidth-50||s<86||s>innerHeight-100,e.hidden||(e.textContent=Hl()[t.id],e.style.left=n+"px",e.style.top=s-26+"px")}function di(i,t,e){let n=tn("#note");$n=i,mi.clear(),Ar=[0,0],gi.innerHTML='<div class="brand">NAMI\u3000RAIL\u3000 \u2022\u3000 '+String(kt()+1).padStart(2,"0")+"</div>"+zt("close","\xD7","x")+'<h2 id="heading">'+t+"</h2>"+e,gi.setAttribute("aria-labelledby","heading"),gi.append(n),gi.open||gi.showModal(),gi.scrollTop=0}function Au(){return[F.orders[0]?"step":"lemon",F.tide===1&&!F.bridge?"wheel":"gauge",Le(F.tones,0)?"keeper":"chime",F.tunnel?Le(F.tones,1)?F.whale?F.hidden?"music":"switch":"frame":"bell":"gate",Le(F.tones,2)?"shell":"cave","show"][kt()]}function Mb(i=!1){return Cr().filter(t=>!i||qs(t)).map(t=>{let e=qs(t),n=t.t===-1?q("\u96A7\u9053","\u30C8\u30F3\u30CD\u30EB","Tunnel"):Mr()[t.t];return Uu(t.i)||(n+=" \xB7 "+q("\u672A\u89E3\u9501","\u672A\u958B\u901A","Locked")),zt("go"+t.to,"<b>"+dn()[t.to]+"</b><small>"+n+"\u3000"+(e?"\u2192":"\xD7")+"</small>",e?"link fill":"link",!e||!!Ut)}).join("")}function bb(){let i=kt();return[q("\u770B\u6D77\u9762\u4E0B\u7684\u767D\u7EBF\uFF0C\u62E8\u5230\u4F4E\u6F6E\u3002","\u5E72\u6F6E\u3067\u7DDA\u8DEF\u3092\u51FA\u3059\u3002","Set low tide at the white mark."),Le(F.tones,0)?q("\u4E2D\u6F6E\u65F6\u4E0B\u8F66\u627E\u5230\u624B\u8F6E\uFF0C\u628A\u7BAD\u5934\u8F6C\u5411\u5317\u65B9\u3002","\u4E2D\u6F6E\u3067\u30CF\u30F3\u30C9\u30EB\u3092\u5317\u3078\u3002","At mid tide, turn the wheel north."):q("\u6A59\u8272\u6D6E\u7B52\u4F1A\u5728\u9AD8\u6F6E\u65F6\u6258\u8D77\u6D6E\u6865\u3002","\u6D6E\u6A4B\u306F\u6E80\u6F6E\u3067\u52D5\u304F\u3002","High tide lifts orange floats."),q("\u8D70\u5230\u98CE\u94C3\u68DA\uFF0C\u6728\u67B6\u8F6C\u5230\u5411\u4E0B\u7684\u7BAD\u5934\u3002","\u98A8\u9234\u306E\u77E2\u5370\u3092\u4E0B\u3078\u3002","Set the rack arrow down at the chimes."),q("\u5148\u5F00\u8239\u5E93\u518D\u89E3\u7EF3\u7ED3\u3002\u4F4E\u6F6E\u7528\u7968\u6839\u770B\u9CB8\u5C3E\uFF0C\u518D\u62C9\u9053\u5C94\u3002\u6D77\u6D1E\u3001\u82B1\u67B6\u3001\u5E06\u8239\u5C31\u662F\u58F0\u97F3\u987A\u5E8F\u3002","\u8239\u5C0F\u5C4B\u3001\u9418\u3001\u5E72\u6F6E\u306E\u67A0\u3001\u8EE2\u8F4D\u6A5F\u3002\u97F3\u306F\u6D1E\u7A9F\u3001\u98A8\u9234\u3001\u9418\u3002","Gate, bell, low-tide frame, then switch. Play cave, chime, bell."),q("\u4FDD\u7559\u4E2D\u95F4\u6700\u5BBD\u7684\u6F6E\u5B54\uFF0C\u542C\u4E24\u79D2\u3002","\u4E2D\u592E\u306E\u7A74\u3067\u4E8C\u79D2\u5F85\u3064\u3002","Choose the middle opening for two seconds."),q("\u4ECE\u5C55\u671B\u53F0\u91CD\u770B\u82B1\u706B\u3002","\u5C55\u671B\u53F0\u304B\u3089\u518D\u751F\u3002","Replay at the viewpoint.")][i]}function Sb(){let i=[[38,74],[133,74],[231,28],[272,112],[207,182],[345,182]];return'<svg class="chart" viewBox="0 0 390 222">'+Hd.map(([t,e,n],s)=>'<path stroke="'+(qs({i:s,t:n})?"#008674":"#b1c1bd")+'" stroke-width="5" fill="none" '+(Uu(s)?"":'stroke-dasharray="7 7"')+' d="M'+i[t]+"L"+i[e]+'"/>').join("")+i.map(([t,e],n)=>'<circle cx="'+t+'" cy="'+e+'" r="9" stroke="#12495c" stroke-width="3" fill="'+(kt()===n?"#ff6535":Le(F.seen,n)?"#80dece":"#fff6de")+'"/><text font-size="'+(F.lang===2?12:14)+'" y="'+(n===3?e-17:e+26)+'" x="'+t+'" text-anchor="middle" fill="#123852">'+dn()[n]+"</text>").join("")+"</svg>"}function ys(i){let t=zt("menu",q("\u4E3B\u83DC\u5355","\u30E1\u30CB\u30E5\u30FC","Menu"),"ghost");if(i==="menu")return di(i,q("\u6D77\u98CE\u65F6\u523B\u8868","\u6D77\u98A8\u306E\u6642\u523B\u8868","Timetable"),ye(dn()[kt()]+"\u3000\xB7\u3000"+Mr()[F.tide])+(xe==="station"?zt("loupe",q("\u6A21\u578B\u9274\u8D4F","\u6A21\u578B\u3092\u898B\u308B","Model viewer")+"\u3000\u203A","link"):"")+[["routes",q("\u7EBF\u8DEF\u56FE","\u8DEF\u7DDA\u56F3","Network")],["book",q("\u65C5\u884C\u624B\u5E10","\u65C5\u306E\u8A18\u9332","Journal")],["album",q("\u660E\u4FE1\u7247","\u7D75\u8449\u66F8","Postcards")],["jobs",q("\u59D4\u6258\u4E0E\u8F66\u5E93","\u4F9D\u983C\u3068\u8ECA\u5EAB","Requests & garage")],["prefs",q("\u8BBE\u7F6E\u4E0E\u8BED\u8A00","\u8A2D\u5B9A\u30FB\u8A00\u8A9E","Settings \xB7 \u8BED\u8A00")],["guide",q("\u884C\u8F66\u6307\u5357","\u30AC\u30A4\u30C9","How to play")]].map(([e,n])=>zt(e,n+"\u3000\u203A","link")).join("")+(Ut?zt("continue",q("\u7EE7\u7EED\u884C\u8F66","\u518D\u958B","Resume"),"fill"):zt("tour",q("\u9760\u7A97\u81EA\u52A8\u65C5\u884C","\u81EA\u52D5\u904B\u8EE2","Window tour"),"fill"))+(!Ut&&F.won?zt("run",F.run?q("\u53D6\u6D88\u6362\u6F6E\u6311\u6218","\u6311\u6226\u3092\u4E2D\u6B62","Cancel challenge"):q("\u4E09\u6B21\u6362\u6F6E\u6311\u6218","\u6F6E\u30923\u56DE\u3067\u5168\u99C5\u3078","Three-tide challenge")):""));if(i==="routes"||i==="depart"||i==="tour")return _s=i==="tour"?{choose:!0}:null,di(i,i==="tour"?q("\u9760\u7A97\u81EA\u52A8\u65C5\u884C","\u81EA\u52D5\u904B\u8EE2","Window tour"):q("\u6CBF\u6D77\u7EBF","\u6D77\u5CB8\u7DDA","Coastal line"),Sb()+ye(dn()[kt()]+" \xB7 "+Mr()[F.tide])+Mb(i==="depart")+(Ut?"":zt("dial",q("\u8C03\u6574\u6F6E\u4F4D","\u6F6E\u3092\u8ABF\u6574","Change tide")))+(F.won&&!Ut&&!F.run?zt("jump",q("\u5FEB\u901F\u65C5\u884C","\u99C5\u3092\u9078\u3076","Fast travel")):"")+t);if(i==="jump")return di(i,q("\u5FEB\u901F\u65C5\u884C","\u99C5\u3092\u9078\u3076","Fast travel"),dn().map((e,n)=>zt("jump"+n,e,"",!Le(F.seen,n))).join(""));if(i==="dial")return di(i,q("\u6F6E\u6C50\u8868","\u6F6E\u898B\u8868","Tide dial"),ye(Od())+Mr().map((e,n)=>zt("tide"+n,["\u2193 ","\u2248 ","\u2191 "][n]+e+(n===1&&!Le(F.tones,0)?" \xB7 "+dn()[2]:"")+(F.tide===n?" \u2713":""),F.tide===n?"fill":"",F.tide===n||n===1&&!Le(F.tones,0))).join("")+zt("routes",q("\u7EBF\u8DEF\u56FE","\u8DEF\u7DDA\u56F3","Routes"),"ghost"));if(i==="guide"||i==="hint"||i==="clue")return di(i,q("\u5217\u8F66\u957F\u624B\u518C","\u904B\u8EE2\u30AC\u30A4\u30C9","Conductor\u2019s guide"),ye(Od())+(i==="hint"?ye(bb()):i==="clue"?Al(["\u65E5 \u2193 \u224B","\u2248 \u2195 \u26F5","\u2307\u2307\u2307 \u2193","\u2693 \u2192 \u25C7 \u2192 \u266B","\u223F \u25E1 \u223F","\u2726"][kt()],Hl()[Au()])+zt("hint",q("\u67E5\u770B\u89E3\u6CD5","\u7B54\u3048\u3092\u898B\u308B","Show solution")):zt("clue",q("\u770B\u770B\u7968\u80CC\u7EBF\u7D22","\u5207\u7B26\u306E\u30D2\u30F3\u30C8","Ticket clue")))+ye(q("\u505C\u8F66\u65F6\u62D6\u52A8\u6F6E\u6C50\u8868\u6216\u8F7B\u70B9\u9009\u6863\u3002\u5F00\u901A\u540E\u70B9\u51FA\u53D1\u3002\u4E0B\u8F66\u540E\u70B9\u7AD9\u540D\u9009\u62E9\u5730\u6807\uFF0C\u6216\u70B9\u5730\u9762\u6B65\u884C\uFF0C\u62D6\u52A8\u73AF\u89C6\u3002","\u505C\u8ECA\u4E2D\u306B\u6F6E\u3092\u9078\u3073\u3001\u51FA\u767A\u3002\u4E0B\u8ECA\u5F8C\u306F\u99C5\u540D\u304B\u3089\u76EE\u7684\u5730\u3092\u9078\u3076\u304B\u3001\u5730\u9762\u3067\u6B69\u304D\u3001\u30C9\u30E9\u30C3\u30B0\u3067\u898B\u6E21\u3059\u3002","Tap or drag the tide dial at a station. Depart on a connected track. On foot, tap the station name to walk to a landmark or tap the ground and drag to look around."))+ye(q("\u2161 \u5F3A\u7275\u5F15 \xB7 \u2160 \u5F31\u7275\u5F15 \xB7 \u25CF \u60F0\u884C \xB7 \u2212 \u5236\u52A8\u3002\u8F85\u505C\u9ED8\u8BA4\u5F00\u542F\u3002\u624B\u52A8\u5728 1 \u7C73\u5185\u505C\u7A33\u5F97\u91D1\u5B54\u3002","\u2161 \u52A0\u901F\u30FB\u2160 \u5FAE\u901F\u30FB\u25CF \u60F0\u884C\u30FB\u2212 \u30D6\u30EC\u30FC\u30AD\u3002\u624B\u52D5\u30671 m\u4EE5\u5185\u306B\u505C\u3081\u308B\u3068\u91D1\u5370\u3002","\u2161 Power \xB7 \u2160 Cruise \xB7 \u25CF Coast \xB7 \u2212 Brake. Assist on by default. Stop manually within 1 m for gold."))+ye(q("\u65B9\u5411\u952E\u9A7E\u9A76 \xB7 \u7A7A\u683C\u9E23\u7B1B \xB7 C \u955C\u5934 \xB7 E \u4EA4\u4E92 \xB7 WASD \u6B65\u884C \xB7 Esc \u8FD4\u56DE","\u77E2\u5370 \u904B\u8EE2 \xB7 \u7A7A\u767D \u8B66\u7B1B \xB7 C \u8996\u70B9 \xB7 E \u64CD\u4F5C \xB7 WASD \u6B69\u304F \xB7 Esc \u623B\u308B","Arrows drive \xB7 Space whistle \xB7 C view \xB7 E interact \xB7 WASD walk \xB7 Esc back"))+(Ut?"":zt("explore",C1(),"fill"))+t);if(i==="explore")return di(i,dn()[kt()],ye(q("\u9009\u62E9\u5730\u70B9\uFF0C\u6CBF\u6708\u53F0\u6B65\u884C\u524D\u5F80\u3002","\u76EE\u7684\u5730\u3092\u9078\u3076\u3068\u6B69\u304D\u307E\u3059\u3002","Choose a landmark to walk there."))+Er[kt()].map(([e])=>zt("visit-"+e,(e===Au()?"\u25C6 ":"")+Hl()[e],e===Au()?"fill":"")).join("")+zt("shoot",Ai("photo")+ha()[kt()])+zt("board",R1(),"ghost"));if(i==="book")return di(i,q("\u6CBF\u6D77\u7EBF\u7EAA\u5FF5\u7968","\u8A18\u5FF5\u5207\u7B26","Journey ticket"),ye(q("\u5230\u7AD9 / \u91D1\u5B54","\u5230\u7740 / \u91D1\u5370","Visits / Gold")+"\u3000"+Ad(F.seen)+" / "+Ad(F.perfect))+(F.best!=null&&F.best<=3?mb():"")+gb()+ye(q("\u53D1\u8F66\u94C3","\u767A\u8ECA\u30D9\u30EB","Departure tune"))+Ol()+(F.best!=null?ye((F.best<=3?"\u2726 ":"")+q("\u6700\u5C11\u6362\u6F6E ","\u6700\u5C11\u5909\u66F4 ","Best switches ")+F.best):"")+zt("album",q("\u660E\u4FE1\u7247","\u7D75\u8449\u66F8","Postcards"))+t);if(i==="album")return di(i,q("\u98CE\u666F\u660E\u4FE1\u7247","\u7D75\u8449\u66F8","Postcards"),ha().map((e,n)=>zt("album"+n,"<b>"+e+"</b><small>"+dn()[n]+" "+(F.photos[n]?"\u2713":"\u25CB")+"</small>","link",!F.photos[n]||!!Ut)).join("")+(Ut?"":zt("shoot",Ai("photo")+ha()[kt()],"fill"))+t);if(i==="jobs")return di(i,q("\u59D4\u6258\u4E0E\u8F66\u5E93","\u4F9D\u983C\u3068\u8ECA\u5EAB","Requests & garage"),Lu().map((e,n)=>ye((F.orders[n]===2?"\u2713 ":F.orders[n]?"\u25C9 ":"\u25CB ")+e)+(F.orders[n]===2?zt("equip"+n,Wl()[n]+(F[["bell","tag","skin"][n]]?" \u2713":"")):ye("\u21B3 "+dn()[[0,2,0][n]]+"\u3000\xB7\u3000"+Wl()[n]))).join("")+t);if(i==="win")return di(i,q("\u516D\u7AD9\uFF0C\u4E09\u58F0\u94C3\uFF0C\u4E00\u573A\u82B1\u706B\u3002","\u516D\u99C5\u3001\u4E09\u3064\u306E\u97F3\u3001\u590F\u306E\u82B1\u706B\u3002","Six stops, three notes, one summer."),ye(q("\u672B\u73ED\u8F66\u91CD\u65B0\u5F00\u901A\u3002\u5DF2\u5F00\u653E\u81EA\u7531\u65C5\u884C\u3001\u5FEB\u901F\u65C5\u884C\u548C\u4E09\u6B21\u6362\u6F6E\u6311\u6218\u3002","\u6700\u7D42\u4FBF\u5FA9\u6D3B\u3002\u81EA\u7531\u65C5\u884C\u3068\u6F6E\u306E\u6311\u6226\u304C\u958B\u304D\u307E\u3057\u305F\u3002","Service restored. Fast travel and the tide challenge are open."))+zt("book",q("\u6536\u4E0B\u7EAA\u5FF5\u7968","\u8A18\u5FF5\u5207\u7B26","Journey ticket"),"fill")+zt("close",q("\u7EE7\u7EED\u63A2\u7D22","\u7D9A\u3051\u308B","Continue")));if(i==="prefs")return di(i,q("\u8BBE\u7F6E","\u8A2D\u5B9A","Settings"),'<div class="row">'+["\u7B80\u4E2D","\u65E5\u672C\u8A9E","EN"].map((e,n)=>zt("lang"+n,e,n===F.lang?"fill":"")).join("")+'</div><div class="twos">'+W3().map((e,n)=>zt("sky"+n,e,F.weather===n?"fill":"")).join("")+"</div>"+["assist","motion","music","nature","fx"].map((e,n)=>zt("toggle-"+e,q(["\u8F85\u52A9\u505C\u8F66","\u52A8\u6001\u6548\u679C","\u97F3\u4E50","\u73AF\u5883\u58F0","\u63D0\u793A\u97F3"],["\u505C\u8ECA\u88DC\u52A9","\u52D5\u304D","\u97F3\u697D","\u74B0\u5883\u97F3","\u52B9\u679C\u97F3"],["Brake assist","Motion","Music","Ambience","Chimes"])[n]+"<b>"+(F[e]?"\u25CF":"\u25CB")+"</b>","link")).join("")+t)}function kd(){Tn=!1,Gs=0,Kr=!1,an()}function jr(i){if(!ql||De)return;if(xe==="station"&&(_s=null),qt){qt.id===5&&((i==="closer"||i==="wider")&&(Ji=ne(Ji*(i==="closer"?.776:1/.776),.226,1.364)),i==="rotateIsland"&&(qt.auto=qt.auto===!1,an()),i==="follow"&&(qt.follow=!qt.follow,Ji=qt.follow?.377:1,an()),i==="driveModel"&&(qt.parked=!(qt.parked||!F.motion&&!qt.playing),qt.playing=!qt.parked,an())),i==="leave"&&oa(null),(i==="previous"||i==="next")&&oa(qt.id+(i==="next"?1:-1));return}if(i==="islet"&&xe==="station"&&!me&&!Qe)return oa(5);if(i==="loupe"&&xe==="station"&&!me&&!Qe)return oa(0);let t=+i.slice(-1);if(i==="close"||i==="continue"){Hn(),br=0;return}if(i==="view"&&!me&&!Qe&&xe!=="walk"){pn=(pn+1)%3,ji=0,ri=!0,Ci=.205,an(),Pi(vb()[pn],1100);return}if(i==="preview"){Hn();let e=no[1];wn={eye:e.at(27).clone().add(tt(5.1,2.79,4.7)),look:e.at(30),demo:0},Pi(q("\u6A59\u8272\u6D6E\u7B52\u4F1A\u6258\u8D77\u8F68\u9762","\u30D5\u30ED\u30FC\u30C8\u304C\u4E0A\u304C\u308A\u307E\u3059","The orange floats lift the track"),2500);return}if(i==="window"){kl=!kl,an();return}if(i==="depart"){let e=Cr().filter(qs);if(e.length===1)return zd(e[0].to)}if(i==="walk")return Gl(),ys("explore");if(i==="board")return xe==="station"?Hn():(Tn&&kd(),Gl());if(i==="touch")return Xl(oo()?.[0]);if(i.startsWith("visit-")){let[e,n,s]=Er[kt()].find(r=>r[0]===i.slice(6));Iu(n,s,e);return}if(i.startsWith("tide"))return Pu(t);if(/^go[0-5]$/.test(i))return zd(t,$n==="tour");if(/^jump[0-5]$/.test(i))return nb(t);if(i==="run"){if(F.run){F.run=null,Zi(),Hn(),an();return}return di("run",q("\u4E09\u6B21\u6362\u6F6E","\u6F6E\u306E\u6311\u6226","Three tides"),ye(q("\u4ECE\u4F4E\u6F6E\u67E0\u6AAC\u5742\u51FA\u53D1\uFF0C\u8BBF\u95EE\u516D\u7AD9\u540E\u505C\u5728\u706F\u5854\u3002\u4E09\u6B21\u4EE5\u5185\u83B7\u5F97\u590D\u53E4\u901A\u7968\u3002\u53EF\u4ECE\u83DC\u5355\u9000\u51FA\u3002","\u5E72\u6F6E\u3067\u51FA\u767A\u3001\u5168\u99C5\u3092\u5DE1\u308A\u706F\u53F0\u3078\u3002\u6F6E\u306E\u5909\u66F4\u306F\u4E09\u56DE\u307E\u3067\u3002","Start at low tide. Visit all six stations, finish at Dusk Light with three or fewer tide changes."))+zt("begin",P1(),"fill"))}if(i==="begin")return ib();if(i==="show")return M1();if(i==="finish")return tp();if(i==="horn")return _1();if(i==="stop")return Hn(),Jl();if(i==="assist"){Tr=!Tr,so=!1,an();return}if(i.startsWith("power")){if(Nu){Nu=!1;return}return _r(t-1)}if(i==="shoot"){if(Hn(),(kt()===1||kt()===4)&&F.tide!==0)return Pi(q("\u4F4E\u6F6E\u65F6\u518D\u6765\u53D6\u666F\u3002","\u5E72\u6F6E\u3067\u64AE\u5F71\u3002","Try this shot at low tide."));Iu(...Ul[kt()],"photo");return}if(i==="shutter")return A1();if(i==="cancelPhoto")return kd();if(i==="reframe")return Rr.copy(en(kt())).add(tt(Ul[kt()][0],2.02,Ul[kt()][1])),w1();if(i==="backPhoto")return np();if(/^album[0-5]$/.test(i))return ub(t);if(i.startsWith("toggle-")){let e=i.slice(7);F[e]=!F[e],e==="assist"&&(Tr=F.assist),Zi(),an(),ys("prefs");return}if(i.startsWith("equip")){let e=["bell","tag","skin"][t];F[e]=+!F[e],Zi(),ys("jobs");return}if(i.startsWith("sky")||i.startsWith("lang")){i.startsWith("sky")?F.weather=t:(F.lang=t,Wd.forEach(e=>e())),Zi(),an(),ys("prefs");return}if(["dial","routes","tour","depart","guide","clue","hint","explore","menu","jobs","prefs","album","book","jump","win"].includes(i))return ys(i);cb(i)}var Du=!1;document.addEventListener("click",i=>{if(i.target===gi){let e=gi.getBoundingClientRect();(i.clientX<e.left||i.clientX>e.right||i.clientY<e.top||i.clientY>e.bottom)&&Hn();return}let t=i.target.closest("[data-a]")?.dataset.a;if(t){if(t==="dial"&&Du){Du=!1;return}jr(t)}});gi.oncancel=i=>{i.preventDefault(),jr("close")};tn("#sync").onclick=()=>Fm();var Es=null,Nu=!1,ua=null;document.addEventListener("pointerdown",i=>{let t=i.target.closest("#pedals [data-a^=power]");!t||!Ut||$n||ua||(t.setPointerCapture(i.pointerId),ua={id:i.pointerId,el:t,x:i.clientX,y:i.clientY,moved:!1})});document.addEventListener("pointermove",i=>{let t=ua;if(!t||t.id!==i.pointerId||!Ut||$n||Math.hypot(t.x-i.clientX,t.y-i.clientY)<5&&!t.moved)return;t.moved=!0;let e=Array.from(document.querySelectorAll("#pedals [data-a^=power]")),n=1/0,s=0;for(let r of e){let o=r.getBoundingClientRect(),a=Math.hypot(i.clientX-o.left-o.width/2,i.clientY-o.top-o.height/2);a<n&&(n=a,s=Number(r.dataset.a.slice(-1))-1)}vi!==s&&_r(s)});for(let i of["pointerup","lostpointercapture","pointercancel"])document.addEventListener(i,t=>{t.pointerId===ua?.id&&(ua.moved&&(_r(0),Nu=!0,setTimeout(()=>Nu=!1,230)),ua=null)});var Lm=new nl,wb=new li(tt(0,1,0),-.56);document.addEventListener("pointerdown",i=>{if(v1(),!ql||$n||De||Es||!i.isPrimary)return;let t=i.target.closest("#dial,#joystick,canvas");t&&(Du=!1,Es={x:i.clientX,y:i.clientY,id:i.pointerId,a:t,move:0,kind:t.id},t.setPointerCapture(i.pointerId))});document.addEventListener("pointermove",i=>{if(Es?.id!==i.pointerId)return;let t=Es,e=i.clientX-t.x,n=i.clientY-t.y;if(t.x=i.clientX,t.y=i.clientY,t.move+=Math.abs(e)+Math.abs(n),t.kind==="dial"){let s=t.a.getBoundingClientRect(),r=t.x-s.x-s.width/2,o=t.y-s.y-s.height/2;t.level=ne(1+Math.atan2(r,-Math.min(o,-1))/1.42,0,2),$l(t.level),t.move>6&&F.motion&&(He=t.level)}else if(t.kind==="joystick"){let s=t.a.getBoundingClientRect();Ar=[ne((t.x-s.x-s.width/2)/29,-1,1),ne((t.y-s.y-s.height/2)/29,-1,1)],t.a.firstChild.style.transform="translate("+Ar[0]*25+"px,"+Ar[1]*25+"px)"}else if(xe==="walk")Pn=null,Ms+=e*.006,ws=ne(ws+n*.005,-1.12,1.08);else if(!me){if(qt?.id===5&&t.move>3){qt.auto!==!1&&(qt.auto=!1,tn(".inspect [data-a=rotateIsland]")?.setAttribute("aria-pressed","false"));let s=ne((i.timeStamp-(t.time||i.timeStamp-16))*.001,.008,.12);qt.twist=je(qt.twist??0,ne(-e*.007/s,-2.5,2.5),.61),t.time=i.timeStamp}ji-=e*.007,Ci=ne(Ci+n*.004,.035,1.04)}});function Tb(i){if(i.pointerId!==Es?.id)return;let t=Es;if(Es=null,qt?.id===5&&i.timeStamp-(t.time||0)>60&&(qt.twist=0),t.kind==="joystick"){Ar=[0,0],t.a.firstChild.style.transform="";return}if(t.kind==="dial"){t.move>6&&i.type==="pointerup"&&(Du=!0,Pu(Le(F.tones,0)?Math.round(t.level):t.level>=1?2:0)),De||(He=F.tide),$l(He);return}if(!(t.move>6||i.type!=="pointerup"||$n)){if(me)return np();if(xe==="walk"&&!Tn){for(let{target:n,i:s,id:r,x:o,z:a}of Fu)if(s===kt()){let[l,c,u]=$d(n.getWorldPosition(tt()));if(u&&Math.hypot(l-t.x,c-t.y)<36){Iu(o,a,r);return}}Lm.setFromCamera(new ht(t.x/innerWidth*2-1,1-t.y/innerHeight*2),te);let e=Lm.ray.intersectPlane(wb,tt());e&&(e.sub(en(kt())),Iu(ne(e.x,-19.9,-2.2),ne(e.z,-15.9,15.9)))}}}for(let i of["pointerup","pointercancel","lostpointercapture"])document.addEventListener(i,Tb);fa.onwheel=i=>{pn||xe==="walk"||(i.preventDefault(),Ji=ne(Ji*Math.exp(i.deltaY*88e-5),qt?.id===5?.226:.78,qt?.id===5?1.364:1.72))};window.addEventListener("keydown",i=>{if(!(!ql||$n||i.metaKey||i.ctrlKey||De)){if(v1(),qt){if(qt.id===5){if(["Equal","NumpadAdd"].includes(i.code))return jr("closer");if(["Minus","NumpadSubtract"].includes(i.code))return jr("wider");if(i.code==="Space"&&!i.repeat&&document.activeElement?.tagName!=="BUTTON")return i.preventDefault(),jr("driveModel")}return i.repeat?void 0:i.code==="Escape"||i.code==="KeyV"?oa(null):i.code==="ArrowRight"||i.code==="ArrowLeft"?oa(qt.id+(i.code==="ArrowRight"?1:-1)):void 0}if(i.code==="KeyV"&&!i.repeat)return jr("loupe");if(i.code==="Escape")return me?np():Qe?tp():Tn?kd():xe==="walk"?Gl():ys("menu");Qe||me||(i.code==="Space"&&document.activeElement?.tagName==="BUTTON"&&i.target!==document.body&&i.target.blur(),i.code==="Space"&&(i.preventDefault(),i.repeat||_1()),!i.repeat&&(i.code==="KeyC"&&jr("view"),i.code==="KeyE"&&(xe==="walk"?Tn?A1():oo()?Xl(oo()[0]):ys("explore"):Ut||Gl()),Ut?((i.code==="ArrowUp"||i.code==="KeyW")&&_r(2),(i.code==="ArrowDown"||i.code==="KeyS")&&_r(-1),i.code==="ArrowRight"&&_r(1),i.code==="ArrowLeft"&&_r(0)):xe==="station"&&(i.code==="ArrowDown"&&Pu(0),i.code==="ArrowUp"&&Pu(2),i.code==="KeyM"&&ys("routes")),mi.add(i.code)))}});window.addEventListener("keyup",i=>{mi.delete(i.code),Ut&&["ArrowUp","ArrowDown","ArrowRight","KeyW","KeyS"].includes(i.code)&&_r(0)});function N1(){Es?.kind==="dial"&&!De&&(He=F.tide,$l(He)),mi.clear(),Ar=[0,0],Es=null,Ed=performance.now()}window.addEventListener("blur",N1);document.addEventListener("visibilitychange",N1);var Eu=0,iu=0;var su=0;function Vd(i){Eu=requestAnimationFrame(Vd);let t=(i-Ed)*.001,e=ne(t,.001,.1);if(Ed=i,document.hidden)return;if(t<.5&&(iu=je(iu,t,.06),su++),su>100&&iu>.043&&vr>48e4&&(vr=Math.round(vr*.71),su=0,iu=0,yu(),vr<8e5&&(ge.shadowMap.autoUpdate=!1)),F.motion&&(Xt+=e),wn?.demo!==void 0&&(wn.demo+=e,xe!=="walk"||$n||Tn||Pn||wn.demo>3.6?(wn=null,He=F.tide,ri=!0):He=je(F.tide,F.tide===2?0:2,Math.sin(dt*wn.demo/3.6)**2)),De&&QM(e),!$n&&!me){if(Ut){let s=ne(t,.001,.234);for(;Ut&&s>0;){let r=Math.min(s,.034);tb(r),s-=r}L1()}if(xe==="walk"&&!Tn&&rb(e),_s?.delay&&!De&&xe==="station"&&(_s.delay-=e,_s.delay<=0)){let s=_s.to;_s=null,zd(s,!0)}}Qe&&i-Qe>25e3&&tp(),rM(e),qM(e),py(e),by(e),Vy(),$M(),pM(i,e),!ge.shadowMap.autoUpdate&&(su%5===0||De||Ut||me)&&(ge.shadowMap.needsUpdate=!0);let n=bM();try{ny()}finally{n?.()}De&&$l(He),xe==="walk"&&!me&&(yb(),hb(e))}var U1=[];function Ab(){for(let i=0;i<6;i++){let t=U1[i]=It($i[i]),e=Ss;t.visible=!1,wM(t,i),LM(t,i),HM(t,i),Ss=e}}async function Eb(){await Promise.all([Z3(),...Array.from(document.images,i=>i.decode())]),dy(),await iy(),$y(),My();for(let i=0;i<6;i++)ky(i);Ab(),fM(),_M(),yu(),He=F.tide,window.addEventListener("resize",yu),fa.addEventListener("webglcontextlost",i=>{i.preventDefault(),cancelAnimationFrame(Eu),Pi(q("\u6B63\u5728\u6062\u590D\u753B\u9762","\u753B\u9762\u3092\u5FA9\u5143\u4E2D","Restoring graphics"))}),fa.addEventListener("webglcontextrestored",()=>{yu(),Eu=requestAnimationFrame(Vd)}),ql=!0,Jl(),tn("#load").hidden=!0,Eu=requestAnimationFrame(Vd)}Eb().catch(i=>{console.error("Railway startup failed",i.name),tn("#load span").textContent=q("\u8BF7\u68C0\u67E5 WebGL 2 \u548C\u672C\u5730\u5B58\u6863\u540E\u91CD\u65B0\u6253\u5F00\u3002","WebGL 2\u3068\u4FDD\u5B58\u30C7\u30FC\u30BF\u3092\u3054\u78BA\u8A8D\u304F\u3060\u3055\u3044\u3002","Check WebGL 2 and local storage, then reopen.")});})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
