(()=>{var hx=Object.defineProperty;var ux=(s,t)=>{for(var e in t)hx(s,e,{get:t[e],enumerable:!0})};var Vi=window.cove,ve=s=>document.querySelector(s),fx="CREATE TABLE progress(id INTEGER PRIMARY KEY,rev INTEGER NOT NULL,state TEXT NOT NULL)",xc=0,bp=Promise.resolve(),fr=!1,Tp=!0,wp=0,pi,Ap=document.title;var Et={lang:navigator.language.startsWith("zh")?0:navigator.language.startsWith("ja")?1:2,sound:!0},Qt=(...s)=>s[Et.lang],Ba=()=>!!ve("#pop").open;function za(s,t=2350){clearTimeout(wp),ve("#toast").textContent=s,ve("#toast").classList.add("on"),wp=setTimeout(()=>ve("#toast").classList.remove("on"),t)}function _c(s,t=.5,e=.08,n=0,i="sine"){if(!Et.sound||!pi||document.hidden)return;let r=pi.currentTime+n,a=pi.createOscillator(),o=pi.createGain();a.type=i,a.frequency.value=440*2**((s-69)/12),a.connect(o),o.connect(pi.destination),o.gain.setValueAtTime(1e-4,r),o.gain.exponentialRampToValueAtTime(e,r+.022),o.gain.exponentialRampToValueAtTime(1e-4,r+t),a.start(r),a.stop(r+t+.01)}function vc(...s){s.forEach((t,e)=>_c(t,.85,.085,e*.105))}document.addEventListener("pointerdown",()=>{!pi&&window.AudioContext&&(pi=new AudioContext),pi?.state==="suspended"&&pi.resume().catch(()=>{})});function cf(){fr=!0,ve("#pop").innerHTML="<h2>"+Qt("\u8BF7\u91CD\u65B0\u6253\u5F00\u6E38\u620F\u4EE5\u8BFB\u53D6\u5B58\u6863","\u30B2\u30FC\u30E0\u3092\u518D\u8AAD\u8FBC\u3057\u3066\u304F\u3060\u3055\u3044","Please reload to read the save")+"</h2><button>\u21BB</button>",ve("#pop button").onclick=()=>location.reload(),Ba()||ve("#pop").showModal()}function mi(){if(fr||!Tp)return;let s=JSON.stringify(Et);if(!Vi){try{localStorage.setItem(Ap,s)}catch{}return}bp=bp.then(async()=>{if(fr)return;if((xc?await Vi.sql.execute("UPDATE progress SET rev=rev+1,state=? WHERE id=1 AND rev=?",[s,xc]):await Vi.sql.execute("INSERT OR IGNORE INTO progress(id,rev,state) VALUES(1,1,?)",[s])).changes!==1)throw Error("Conflict");xc++}).catch(cf)}async function Ep(s,t){Object.assign(Et,s);try{if(Vi){await Vi.ready,Vi.ui.onContextChange(n=>{n.phone&&n.connected===!1&&(Tp=!1,cf())}),await Vi.sql.migrate([[{sql:fx}]]);let[e]=await Vi.sql.query("SELECT rev,state FROM progress WHERE id=1");e&&(xc=e.rev,Object.assign(Et,JSON.parse(e.state)))}else try{Object.assign(Et,JSON.parse(localStorage.getItem(Ap)||"{}"))}catch{}}catch{cf();return}t()}function ye(s,t,e=!1){return'<button data-a="'+s+'" class="'+(e?"selected":"")+'">'+t+"</button>"}function dr(s,t){fr||(ve("#pop").innerHTML="<header><h2>"+s+"</h2>"+ye("close","\xD7")+"</header>"+t,Ba()||ve("#pop").showModal(),ve("#pop").scrollTop=0)}function Cp(){return"<footer>"+["\u4E2D\u6587","\u65E5\u672C\u8A9E","English"].map((s,t)=>ye("lang"+t,s,Et.lang===t)).join("")+ye("mute",Et.sound?"\u266B":"\u266B \xD7")+"</footer>"}function Rp(s,t){ve("#pop").oncancel=e=>{fr&&e.preventDefault()},document.addEventListener("click",e=>{let n=e.target.closest("[data-a]")?.dataset.a;if(!(!n||fr)){if(n==="close")return ve("#pop").close();if(n.startsWith("lang")||n==="mute"){n==="mute"?Et.sound=!Et.sound:Et.lang=+n.at(-1),mi(),t(),s("menu");return}_c(77,.18,.029),s(n,e)}})}var Ui={};ux(Ui,{ACESFilmicToneMapping:()=>wu,AddEquation:()=>us,AddOperation:()=>Ed,AdditiveAnimationBlendMode:()=>Uu,AdditiveBlending:()=>xa,AgXToneMapping:()=>Au,AlphaFormat:()=>Du,AlwaysCompare:()=>kd,AlwaysDepth:()=>oo,AlwaysStencilFunc:()=>Nd,AmbientLight:()=>rl,AnimationAction:()=>gl,AnimationClip:()=>os,AnimationLoader:()=>Ih,AnimationMixer:()=>Gh,AnimationObjectGroup:()=>Vh,AnimationUtils:()=>Rh,ArcCurve:()=>Io,ArrayCamera:()=>fl,ArrowHelper:()=>uu,AttachedBindMode:()=>ch,Audio:()=>pl,AudioAnalyser:()=>kh,AudioContext:()=>ga,AudioListener:()=>Bh,AudioLoader:()=>Fh,AxesHelper:()=>fu,BackSide:()=>qe,BasicDepthPacking:()=>Ld,BasicShadowMap:()=>Wm,BatchedMesh:()=>So,BezierInterpolant:()=>el,Bone:()=>Yr,BooleanKeyframeTrack:()=>oi,Box2:()=>xl,Box3:()=>ke,Box3Helper:()=>cu,BoxGeometry:()=>$n,BoxHelper:()=>lu,BufferAttribute:()=>fe,BufferGeometry:()=>te,BufferGeometryLoader:()=>hl,ByteType:()=>Ru,Cache:()=>Yn,Camera:()=>Xs,CameraHelper:()=>ou,CanvasTexture:()=>Zr,CapsuleGeometry:()=>Ao,CatmullRomCurve3:()=>Po,CineonToneMapping:()=>bu,CircleGeometry:()=>Eo,ClampToEdgeWrapping:()=>pn,Clock:()=>Jh,Color:()=>Pt,ColorKeyframeTrack:()=>ha,ColorManagement:()=>oe,Compatibility:()=>L0,CompressedArrayTexture:()=>Th,CompressedCubeTexture:()=>Ah,CompressedTexture:()=>Os,CompressedTextureLoader:()=>Ph,ConeGeometry:()=>Kr,ConstantAlphaFactor:()=>wd,ConstantColorFactor:()=>Sd,Controls:()=>pu,CubeCamera:()=>ul,CubeDepthTexture:()=>To,CubeReflectionMapping:()=>ti,CubeRefractionMapping:()=>Li,CubeTexture:()=>is,CubeTextureLoader:()=>Lh,CubeUVReflectionMapping:()=>Js,CubicBezierCurve:()=>jr,CubicBezierCurve3:()=>Lo,CubicInterpolant:()=>Qo,CullFaceBack:()=>gu,CullFaceFront:()=>ad,CullFaceFrontBack:()=>Hm,CullFaceNone:()=>rd,Curve:()=>wn,CurvePath:()=>No,CustomBlending:()=>ld,CustomToneMapping:()=>Tu,CylinderGeometry:()=>$r,Cylindrical:()=>Kh,Data3DTexture:()=>Ps,DataArrayTexture:()=>Is,DataTexture:()=>Je,DataTextureLoader:()=>Dh,DataUtils:()=>ph,DecrementStencilOp:()=>c0,DecrementWrapStencilOp:()=>u0,DefaultLoadingManager:()=>qd,DepthFormat:()=>Zn,DepthStencilFormat:()=>Di,DepthTexture:()=>Ai,DetachedBindMode:()=>Cd,DirectionalLight:()=>qs,DirectionalLightHelper:()=>au,DiscreteInterpolant:()=>tl,DodecahedronGeometry:()=>Co,DoubleSide:()=>je,DstAlphaFactor:()=>xd,DstColorFactor:()=>vd,DynamicCopyUsage:()=>A0,DynamicDrawUsage:()=>y0,DynamicReadUsage:()=>b0,EdgesGeometry:()=>Ro,EllipseCurve:()=>Bs,EqualCompare:()=>Od,EqualDepth:()=>co,EqualStencilFunc:()=>m0,EquirectangularReflectionMapping:()=>va,EquirectangularRefractionMapping:()=>ya,Euler:()=>On,EventDispatcher:()=>bn,ExternalTexture:()=>Jr,ExtrudeGeometry:()=>Bo,FileLoader:()=>Bn,Float16BufferAttribute:()=>yh,Float32BufferAttribute:()=>Ot,FloatType:()=>on,Fog:()=>go,FogExp2:()=>Ns,FramebufferTexture:()=>wh,FrontSide:()=>jn,Frustum:()=>ai,FrustumArray:()=>Mo,GLBufferAttribute:()=>Yh,GLSL1:()=>C0,GLSL3:()=>Fu,GreaterCompare:()=>Bd,GreaterDepth:()=>uo,GreaterEqualCompare:()=>ic,GreaterEqualDepth:()=>ho,GreaterEqualStencilFunc:()=>v0,GreaterStencilFunc:()=>x0,GridHelper:()=>su,Group:()=>Cn,HTMLTexture:()=>Eh,HalfFloatType:()=>kn,HemisphereLight:()=>Hs,HemisphereLightHelper:()=>iu,IcosahedronGeometry:()=>ks,ImageBitmapLoader:()=>Uh,ImageLoader:()=>ls,ImageUtils:()=>mo,IncrementStencilOp:()=>l0,IncrementWrapStencilOp:()=>h0,InstancedBufferAttribute:()=>Ti,InstancedBufferGeometry:()=>cl,InstancedInterleavedBuffer:()=>qh,InstancedMesh:()=>ts,Int16BufferAttribute:()=>_h,Int32BufferAttribute:()=>vh,Int8BufferAttribute:()=>mh,IntType:()=>vl,InterleavedBuffer:()=>Fs,InterleavedBufferAttribute:()=>Qi,Interpolant:()=>Pi,InterpolateBezier:()=>hh,InterpolateDiscrete:()=>Or,InterpolateLinear:()=>po,InterpolateSmooth:()=>to,InterpolationSamplingMode:()=>P0,InterpolationSamplingType:()=>I0,InvertStencilOp:()=>f0,KeepStencilOp:()=>eo,KeyframeTrack:()=>mn,LOD:()=>_o,LatheGeometry:()=>zo,Layers:()=>Ls,LessCompare:()=>Fd,LessDepth:()=>lo,LessEqualCompare:()=>nc,LessEqualDepth:()=>Cs,LessEqualStencilFunc:()=>g0,LessStencilFunc:()=>p0,Light:()=>Kn,LightProbe:()=>ol,LightShadow:()=>Ws,Line:()=>Jn,Line3:()=>Qh,LineBasicMaterial:()=>Xe,LineCurve:()=>Qr,LineCurve3:()=>Do,LineDashedMaterial:()=>jo,LineLoop:()=>bo,LineSegments:()=>In,LinearFilter:()=>Me,LinearInterpolant:()=>ca,LinearMipMapLinearFilter:()=>Jm,LinearMipMapNearestFilter:()=>Zm,LinearMipmapLinearFilter:()=>ei,LinearMipmapNearestFilter:()=>Ma,LinearSRGBColorSpace:()=>zr,LinearToneMapping:()=>Mu,LinearTransfer:()=>kr,Loader:()=>Ke,LoaderUtils:()=>ma,LoadingManager:()=>fa,LoopOnce:()=>Rd,LoopPingPong:()=>Pd,LoopRepeat:()=>Id,MOUSE:()=>Vm,Material:()=>Be,MaterialBlending:()=>Xm,MaterialLoader:()=>ll,MathUtils:()=>k0,Matrix2:()=>jh,Matrix3:()=>ie,Matrix4:()=>ee,MaxEquation:()=>fd,Mesh:()=>xe,MeshBasicMaterial:()=>ze,MeshDepthMaterial:()=>oa,MeshDistanceMaterial:()=>la,MeshLambertMaterial:()=>Ii,MeshMatcapMaterial:()=>Ko,MeshNormalMaterial:()=>$o,MeshPhongMaterial:()=>Zo,MeshPhysicalMaterial:()=>Yo,MeshStandardMaterial:()=>aa,MeshToonMaterial:()=>Jo,MinEquation:()=>ud,MirroredRepeatWrapping:()=>Fr,MixOperation:()=>Ad,MultiplyBlending:()=>_u,MultiplyOperation:()=>_a,NearestFilter:()=>Ie,NearestMipMapLinearFilter:()=>Ym,NearestMipMapNearestFilter:()=>qm,NearestMipmapLinearFilter:()=>$s,NearestMipmapNearestFilter:()=>Cu,NeutralToneMapping:()=>Eu,NeverCompare:()=>Ud,NeverDepth:()=>ao,NeverStencilFunc:()=>d0,NoBlending:()=>Qn,NoColorSpace:()=>hi,NoNormalPacking:()=>i0,NoToneMapping:()=>zn,NormalAnimationBlendMode:()=>ec,NormalBlending:()=>Zs,NormalGAPacking:()=>r0,NormalRGPacking:()=>s0,NotEqualCompare:()=>zd,NotEqualDepth:()=>fo,NotEqualStencilFunc:()=>_0,NumberKeyframeTrack:()=>Vs,Object3D:()=>he,ObjectLoader:()=>Nh,ObjectSpaceNormalMap:()=>Dd,OctahedronGeometry:()=>sa,OneFactor:()=>pd,OneMinusConstantAlphaFactor:()=>Td,OneMinusConstantColorFactor:()=>bd,OneMinusDstAlphaFactor:()=>_d,OneMinusDstColorFactor:()=>yd,OneMinusSrcAlphaFactor:()=>yu,OneMinusSrcColorFactor:()=>gd,OrthographicCamera:()=>cs,PCFShadowMap:()=>hs,PCFSoftShadowMap:()=>od,PMREMGenerator:()=>lc,Path:()=>ss,PerspectiveCamera:()=>Re,Plane:()=>Nn,PlaneGeometry:()=>Ci,PlaneHelper:()=>hu,PointLight:()=>sl,PointLightHelper:()=>nu,Points:()=>ns,PointsMaterial:()=>es,PolarGridHelper:()=>ru,PolyhedronGeometry:()=>Ei,PositionalAudio:()=>zh,PropertyBinding:()=>me,PropertyMixer:()=>ml,QuadraticBezierCurve:()=>ta,QuadraticBezierCurve3:()=>ea,Quaternion:()=>We,QuaternionKeyframeTrack:()=>Gs,QuaternionLinearInterpolant:()=>nl,R11_EAC_Format:()=>Ll,RED_GREEN_RGTC2_Format:()=>Ca,RED_RGTC1_Format:()=>jl,REVISION:()=>sd,RG11_EAC_Format:()=>Ea,RGBADepthPacking:()=>t0,RGBAFormat:()=>ln,RGBAIntegerFormat:()=>wl,RGBA_ASTC_10x10_Format:()=>ql,RGBA_ASTC_10x5_Format:()=>Hl,RGBA_ASTC_10x6_Format:()=>Wl,RGBA_ASTC_10x8_Format:()=>Xl,RGBA_ASTC_12x10_Format:()=>Yl,RGBA_ASTC_12x12_Format:()=>Zl,RGBA_ASTC_4x4_Format:()=>Ul,RGBA_ASTC_5x4_Format:()=>Fl,RGBA_ASTC_5x5_Format:()=>Ol,RGBA_ASTC_6x5_Format:()=>Bl,RGBA_ASTC_6x6_Format:()=>zl,RGBA_ASTC_8x5_Format:()=>kl,RGBA_ASTC_8x6_Format:()=>Vl,RGBA_ASTC_8x8_Format:()=>Gl,RGBA_BPTC_Format:()=>Jl,RGBA_ETC2_EAC_Format:()=>Pl,RGBA_PVRTC_2BPPV1_Format:()=>Cl,RGBA_PVRTC_4BPPV1_Format:()=>El,RGBA_S3TC_DXT1_Format:()=>wa,RGBA_S3TC_DXT3_Format:()=>Ta,RGBA_S3TC_DXT5_Format:()=>Aa,RGBDepthPacking:()=>e0,RGBFormat:()=>Nu,RGBIntegerFormat:()=>$m,RGB_BPTC_SIGNED_Format:()=>$l,RGB_BPTC_UNSIGNED_Format:()=>Kl,RGB_ETC1_Format:()=>Rl,RGB_ETC2_Format:()=>Il,RGB_PVRTC_2BPPV1_Format:()=>Al,RGB_PVRTC_4BPPV1_Format:()=>Tl,RGB_S3TC_DXT1_Format:()=>ba,RGDepthPacking:()=>n0,RGFormat:()=>Ni,RGIntegerFormat:()=>bl,RawShaderMaterial:()=>ra,Ray:()=>wi,Raycaster:()=>Zh,RectAreaLight:()=>al,RedFormat:()=>Sl,RedIntegerFormat:()=>Sa,ReinhardToneMapping:()=>Su,RenderObjectRefreshType:()=>D0,RenderTarget:()=>Hr,RenderTarget3D:()=>Hh,RepeatWrapping:()=>$i,ReplaceStencilOp:()=>o0,ReverseSubtractEquation:()=>hd,RingGeometry:()=>ko,SIGNED_R11_EAC_Format:()=>Dl,SIGNED_RED_GREEN_RGTC2_Format:()=>tc,SIGNED_RED_RGTC1_Format:()=>Ql,SIGNED_RG11_EAC_Format:()=>Nl,SRGBColorSpace:()=>Ze,SRGBTransfer:()=>de,Scene:()=>Us,ShaderChunk:()=>re,ShaderLib:()=>ni,ShaderMaterial:()=>Ne,ShadowMaterial:()=>qo,Shape:()=>rs,ShapeGeometry:()=>Vo,ShapePath:()=>du,ShapeUtils:()=>Fn,ShortType:()=>Iu,Skeleton:()=>yo,SkeletonHelper:()=>eu,SkinnedMesh:()=>vo,Source:()=>uh,Sphere:()=>Oe,SphereGeometry:()=>as,Spherical:()=>$h,SphericalHarmonics3:()=>pa,SplineCurve:()=>na,SpotLight:()=>il,SpotLightHelper:()=>tu,Sprite:()=>xo,SpriteMaterial:()=>qr,SrcAlphaFactor:()=>vu,SrcAlphaSaturateFactor:()=>Md,SrcColorFactor:()=>md,StaticCopyUsage:()=>T0,StaticDrawUsage:()=>sc,StaticReadUsage:()=>S0,StereoCamera:()=>Oh,StreamCopyUsage:()=>E0,StreamDrawUsage:()=>M0,StreamReadUsage:()=>w0,StringKeyframeTrack:()=>li,SubtractEquation:()=>cd,SubtractiveBlending:()=>xu,TOUCH:()=>Gm,TangentSpaceNormalMap:()=>ci,TetrahedronGeometry:()=>Go,Texture:()=>Pe,TextureLoader:()=>da,TextureSource:()=>Un,TextureUtils:()=>mu,Timer:()=>dl,TimestampQuery:()=>R0,TorusGeometry:()=>Ri,TorusKnotGeometry:()=>Ho,Triangle:()=>qn,TriangleFanDrawMode:()=>Qm,TriangleStripDrawMode:()=>jm,TrianglesDrawMode:()=>Km,TubeGeometry:()=>Wo,UVMapping:()=>_l,Uint16BufferAttribute:()=>Wr,Uint32BufferAttribute:()=>Xr,Uint8BufferAttribute:()=>gh,Uint8ClampedBufferAttribute:()=>xh,Uniform:()=>Wh,UniformsGroup:()=>Xh,UniformsLib:()=>Ft,UniformsUtils:()=>Xd,UnsignedByteType:()=>gn,UnsignedInt101111Type:()=>Lu,UnsignedInt248Type:()=>js,UnsignedInt5999Type:()=>Pu,UnsignedIntType:()=>Pn,UnsignedShort4444Type:()=>yl,UnsignedShort5551Type:()=>Ml,UnsignedShortType:()=>Ks,VSMShadowMap:()=>Ys,Vector2:()=>bt,Vector3:()=>U,Vector4:()=>ge,VectorKeyframeTrack:()=>ua,VideoFrameTexture:()=>bh,VideoTexture:()=>wo,WebGL3DRenderTarget:()=>dh,WebGLArrayRenderTarget:()=>fh,WebGLCoordinateSystem:()=>Sn,WebGLCubeRenderTarget:()=>cc,WebGLRenderTarget:()=>$e,WebGLRenderer:()=>hc,WebGLUtils:()=>wg,WebGPUCoordinateSystem:()=>Ki,WebXRController:()=>Ds,WireframeGeometry:()=>Xo,WrapAroundEnding:()=>Br,ZeroCurvatureEnding:()=>Zi,ZeroFactor:()=>dd,ZeroSlopeEnding:()=>Ji,ZeroStencilOp:()=>a0,createCanvasElement:()=>Vd,error:()=>Jt,getConsoleFunction:()=>F0,log:()=>Gr,setConsoleFunction:()=>U0,warn:()=>Nt,warnOnce:()=>ri});var sd="186",Vm={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Gm={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},rd=0,gu=1,ad=2,Hm=3,Wm=0,hs=1,od=2,Ys=3,jn=0,qe=1,je=2,Qn=0,Zs=1,xa=2,xu=3,_u=4,ld=5,Xm=6,us=100,cd=101,hd=102,ud=103,fd=104,dd=200,pd=201,md=202,gd=203,vu=204,yu=205,xd=206,_d=207,vd=208,yd=209,Md=210,Sd=211,bd=212,wd=213,Td=214,ao=0,oo=1,lo=2,Cs=3,co=4,ho=5,uo=6,fo=7,_a=0,Ad=1,Ed=2,zn=0,Mu=1,Su=2,bu=3,wu=4,Tu=5,Au=6,Eu=7,ch="attached",Cd="detached",_l=300,ti=301,Li=302,va=303,ya=304,Js=306,$i=1e3,pn=1001,Fr=1002,Ie=1003,Cu=1004,qm=1004,$s=1005,Ym=1005,Me=1006,Ma=1007,Zm=1007,ei=1008,Jm=1008,gn=1009,Ru=1010,Iu=1011,Ks=1012,vl=1013,Pn=1014,on=1015,kn=1016,yl=1017,Ml=1018,js=1020,Pu=35902,Lu=35899,Du=1021,Nu=1022,ln=1023,Zn=1026,Di=1027,Sl=1028,Sa=1029,Ni=1030,bl=1031,$m=1032,wl=1033,ba=33776,wa=33777,Ta=33778,Aa=33779,Tl=35840,Al=35841,El=35842,Cl=35843,Rl=36196,Il=37492,Pl=37496,Ll=37488,Dl=37489,Ea=37490,Nl=37491,Ul=37808,Fl=37809,Ol=37810,Bl=37811,zl=37812,kl=37813,Vl=37814,Gl=37815,Hl=37816,Wl=37817,Xl=37818,ql=37819,Yl=37820,Zl=37821,Jl=36492,$l=36494,Kl=36495,jl=36283,Ql=36284,Ca=36285,tc=36286,Rd=2200,Id=2201,Pd=2202,Or=2300,po=2301,to=2302,hh=2303,Zi=2400,Ji=2401,Br=2402,ec=2500,Uu=2501,Km=0,jm=1,Qm=2,Ld=3200,t0=3201,e0=3202,n0=3203,ci=0,Dd=1,hi="",Ze="srgb",zr="srgb-linear",kr="linear",de="srgb",i0="",s0="rg",r0="ga",a0=0,eo=7680,o0=7681,l0=7682,c0=7683,h0=34055,u0=34056,f0=5386,d0=512,p0=513,m0=514,g0=515,x0=516,_0=517,v0=518,Nd=519,Ud=512,Fd=513,Od=514,nc=515,Bd=516,zd=517,ic=518,kd=519,sc=35044,y0=35048,M0=35040,S0=35045,b0=35049,w0=35041,T0=35046,A0=35050,E0=35042,C0="100",Fu="300 es",Sn=2e3,Ki=2001,R0={COMPUTE:"compute",RENDER:"render"},I0={PERSPECTIVE:"perspective",LINEAR:"linear",FLAT:"flat"},P0={NORMAL:"normal",CENTROID:"centroid",SAMPLE:"sample",FIRST:"first",EITHER:"either"},L0={TEXTURE_COMPARE:"depthTextureCompare"},D0={NONE:0,SHARED:1,FULL:2};function dx(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}var px={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};function Nr(s,t){return new px[s](t)}function N0(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function Vr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function Vd(){let s=Vr("canvas");return s.style.display="block",s}var Ip={},ji=null;function U0(s){ji=s}function F0(){return ji}function Gr(...s){let t="THREE."+s.shift();ji?ji("log",t,...s):console.log(t,...s)}function O0(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Nt(...s){s=O0(s);let t="THREE."+s.shift();if(ji)ji("warn",t,...s);else{let e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function Jt(...s){s=O0(s);let t="THREE."+s.shift();if(ji)ji("error",t,...s);else{let e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function ri(...s){let t=s.join(" ");t in Ip||(Ip[t]=!0,Nt(...s))}function B0(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var z0={[ao]:oo,[lo]:uo,[co]:fo,[Cs]:ho,[oo]:ao,[uo]:lo,[fo]:co,[ho]:Cs},bn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}},sn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Pp=1234567,Es=Math.PI/180,Rs=180/Math.PI;function Rn(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(sn[s&255]+sn[s>>8&255]+sn[s>>16&255]+sn[s>>24&255]+"-"+sn[t&255]+sn[t>>8&255]+"-"+sn[t>>16&15|64]+sn[t>>24&255]+"-"+sn[e&63|128]+sn[e>>8&255]+"-"+sn[e>>16&255]+sn[e>>24&255]+sn[n&255]+sn[n>>8&255]+sn[n>>16&255]+sn[n>>24&255]).toLowerCase()}function ne(s,t,e){return Math.max(t,Math.min(e,s))}function Gd(s,t){return(s%t+t)%t}function mx(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function gx(s,t,e){return s!==t?(e-s)/(t-s):0}function no(s,t,e){return(1-e)*s+e*t}function xx(s,t,e,n){return no(s,t,1-Math.exp(-e*n))}function _x(s,t=1){return t-Math.abs(Gd(s,t*2)-t)}function vx(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function yx(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function Mx(s,t){return s+Math.floor(Math.random()*(t-s+1))}function Sx(s,t){return s+Math.random()*(t-s)}function bx(s){return s*(.5-Math.random())}function wx(s){s!==void 0&&(Pp=s);let t=Pp+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Tx(s){return s*Es}function Ax(s){return s*Rs}function Ex(s){return s>0&&Number.isInteger(s)&&2**Math.round(Math.log2(s))===s}function Cx(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function Rx(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function Ix(s,t,e,n,i){let r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),f=r((t-n)/2),u=a((t-n)/2),d=r((n-t)/2),p=a((n-t)/2);switch(i){case"XYX":s.set(o*h,l*f,l*u,o*c);break;case"YZY":s.set(l*u,o*h,l*f,o*c);break;case"ZXZ":s.set(l*f,l*u,o*h,o*c);break;case"XZX":s.set(o*h,l*p,l*d,o*c);break;case"YXY":s.set(l*d,o*h,l*p,o*c);break;case"ZYZ":s.set(l*p,l*d,o*h,o*c);break;default:Nt("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function dn(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:case Uint8ClampedArray:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function se(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}var k0={DEG2RAD:Es,RAD2DEG:Rs,generateUUID:Rn,clamp:ne,euclideanModulo:Gd,mapLinear:mx,inverseLerp:gx,lerp:no,damp:xx,pingpong:_x,smoothstep:vx,smootherstep:yx,randInt:Mx,randFloat:Sx,randFloatSpread:bx,seededRandom:wx,degToRad:Tx,radToDeg:Ax,isPowerOfTwo:Ex,ceilPowerOfTwo:Cx,floorPowerOfTwo:Rx,setQuaternionFromProperEuler:Ix,normalize:se,denormalize:dn},bt=class s{static{s.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ne(this.x,t.x,e.x),this.y=ne(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ne(this.x,t,e),this.y=ne(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ne(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ne(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},We=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],f=n[i+3],u=r[a+0],d=r[a+1],p=r[a+2],x=r[a+3];if(f!==x||l!==u||c!==d||h!==p){let g=l*u+c*d+h*p+f*x;g<0&&(u=-u,d=-d,p=-p,x=-x,g=-g);let m=1-o;if(g<.9995){let y=Math.acos(g),w=Math.sin(y);m=Math.sin(m*y)/w,o=Math.sin(o*y)/w,l=l*m+u*o,c=c*m+d*o,h=h*m+p*o,f=f*m+x*o}else{l=l*m+u*o,c=c*m+d*o,h=h*m+p*o,f=f*m+x*o;let y=1/Math.sqrt(l*l+c*c+h*h+f*f);l*=y,c*=y,h*=y,f*=y}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,i,r,a){let o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],f=r[a],u=r[a+1],d=r[a+2],p=r[a+3];return t[e]=o*p+h*f+l*d-c*u,t[e+1]=l*p+h*u+c*f-o*d,t[e+2]=c*p+h*d+o*u-l*f,t[e+3]=h*p-o*f-l*u-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),f=o(r/2),u=l(n/2),d=l(i/2),p=l(r/2);switch(a){case"XYZ":this._x=u*h*f+c*d*p,this._y=c*d*f-u*h*p,this._z=c*h*p+u*d*f,this._w=c*h*f-u*d*p;break;case"YXZ":this._x=u*h*f+c*d*p,this._y=c*d*f-u*h*p,this._z=c*h*p-u*d*f,this._w=c*h*f+u*d*p;break;case"ZXY":this._x=u*h*f-c*d*p,this._y=c*d*f+u*h*p,this._z=c*h*p+u*d*f,this._w=c*h*f-u*d*p;break;case"ZYX":this._x=u*h*f-c*d*p,this._y=c*d*f+u*h*p,this._z=c*h*p-u*d*f,this._w=c*h*f+u*d*p;break;case"YZX":this._x=u*h*f+c*d*p,this._y=c*d*f+u*h*p,this._z=c*h*p-u*d*f,this._w=c*h*f-u*d*p;break;case"XZY":this._x=u*h*f-c*d*p,this._y=c*d*f-u*h*p,this._z=c*h*p+u*d*f,this._w=c*h*f+u*d*p;break;default:Nt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],f=e[10],u=n+o+f;if(u>0){let d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-i)*d}else if(n>o&&n>f){let d=2*Math.sqrt(1+n-o-f);this._w=(h-l)/d,this._x=.25*d,this._y=(i+a)/d,this._z=(r+c)/d}else if(o>f){let d=2*Math.sqrt(1+o-n-f);this._w=(r-c)/d,this._x=(i+a)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+f-n-o);this._w=(a-i)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ne(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,i=-i,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},U=class s{static{s.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Lp.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Lp.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),h=2*(o*e-r*i),f=2*(r*n-a*e);return this.x=e+l*c+a*f-o*h,this.y=n+l*h+o*c-r*f,this.z=i+l*f+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ne(this.x,t.x,e.x),this.y=ne(this.y,t.y,e.y),this.z=ne(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ne(this.x,t,e),this.y=ne(this.y,t,e),this.z=ne(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ne(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return hf.copy(this).projectOnVector(t),this.sub(hf)}reflect(t){return this.sub(hf.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ne(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},hf=new U,Lp=new We,ie=class s{static{s.prototype.isMatrix3=!0}constructor(t,e,n,i,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],f=n[7],u=n[2],d=n[5],p=n[8],x=i[0],g=i[3],m=i[6],y=i[1],w=i[4],M=i[7],A=i[2],T=i[5],R=i[8];return r[0]=a*x+o*y+l*A,r[3]=a*g+o*w+l*T,r[6]=a*m+o*M+l*R,r[1]=c*x+h*y+f*A,r[4]=c*g+h*w+f*T,r[7]=c*m+h*M+f*R,r[2]=u*x+d*y+p*A,r[5]=u*g+d*w+p*T,r[8]=u*m+d*M+p*R,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],f=h*a-o*c,u=o*l-h*r,d=c*r-a*l,p=e*f+n*u+i*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return t[0]=f*x,t[1]=(i*c-h*n)*x,t[2]=(o*n-i*a)*x,t[3]=u*x,t[4]=(h*e-i*l)*x,t[5]=(i*r-o*e)*x,t[6]=d*x,t[7]=(n*l-c*e)*x,t[8]=(a*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return ri("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(uf.makeScale(t,e)),this}rotate(t){return ri("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(uf.makeRotation(-t)),this}translate(t,e){return ri("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(uf.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},uf=new ie,Dp=new ie().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Np=new ie().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Px(){let s={enabled:!0,workingColorSpace:zr,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===de&&(i.r=bi(i.r),i.g=bi(i.g),i.b=bi(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===de&&(i.r=Ur(i.r),i.g=Ur(i.g),i.b=Ur(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===hi?kr:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,r){return ri("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),s.workingToColorSpace(i,r)},toWorkingColorSpace:function(i,r){return ri("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),s.colorSpaceToWorking(i,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[zr]:{primaries:t,whitePoint:n,transfer:kr,toXYZ:Dp,fromXYZ:Np,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Ze},outputColorSpaceConfig:{drawingBufferColorSpace:Ze}},[Ze]:{primaries:t,whitePoint:n,transfer:de,toXYZ:Dp,fromXYZ:Np,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Ze}}}),s}var oe=Px();function bi(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Ur(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var pr,mo=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{pr===void 0&&(pr=Vr("canvas")),pr.width=t.width,pr.height=t.height;let i=pr.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=pr}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Vr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=bi(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(bi(e[n]/255)*255):e[n]=bi(e[n]);return{data:e,width:t.width,height:t.height}}else return Nt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Lx=0,Un=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Lx++}),this.uuid=Rn(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(ff(i[a].image)):r.push(ff(i[a]))}else r=ff(i);n.url=r}return e||(t.images[this.uuid]=n),n}};function ff(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?mo.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Nt("Texture: Unable to serialize Texture."),{})}var uh=class extends Un{constructor(t=null){ri('Source: "Source" has been renamed to "TextureSource". Please update your code to use "THREE.TextureSource" instead.'),super(t),this.isSource=!0}},Dx=0,df=new U,Pe=class s extends bn{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,n=pn,i=pn,r=Me,a=ei,o=ln,l=gn,c=s.DEFAULT_ANISOTROPY,h=hi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Dx++}),this.uuid=Rn(),this.name="",this.source=new Un(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new bt(0,0),this.repeat=new bt(1,1),this.center=new bt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ie,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(df).x}get height(){return this.source.getSize(df).y}get depth(){return this.source.getSize(df).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Nt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){Nt(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==_l)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case $i:t.x=t.x-Math.floor(t.x);break;case pn:t.x=t.x<0?0:1;break;case Fr:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case $i:t.y=t.y-Math.floor(t.y);break;case pn:t.y=t.y<0?0:1;break;case Fr:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Pe.DEFAULT_IMAGE=null;Pe.DEFAULT_MAPPING=_l;Pe.DEFAULT_ANISOTROPY=1;var ge=class s{static{s.prototype.isVector4=!0}constructor(t=0,e=0,n=0,i=1){this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r,l=t.elements,c=l[0],h=l[4],f=l[8],u=l[1],d=l[5],p=l[9],x=l[2],g=l[6],m=l[10];if(Math.abs(h-u)<.01&&Math.abs(f-x)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+u)<.1&&Math.abs(f+x)<.1&&Math.abs(p+g)<.1&&Math.abs(c+d+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let w=(c+1)/2,M=(d+1)/2,A=(m+1)/2,T=(h+u)/4,R=(f+x)/4,b=(p+g)/4;return w>M&&w>A?w<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(w),i=T/n,r=R/n):M>A?M<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(M),n=T/i,r=b/i):A<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(A),n=R/r,i=b/r),this.set(n,i,r,e),this}let y=Math.sqrt((g-p)*(g-p)+(f-x)*(f-x)+(u-h)*(u-h));return Math.abs(y)<.001&&(y=1),this.x=(g-p)/y,this.y=(f-x)/y,this.z=(u-h)/y,this.w=Math.acos((c+d+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ne(this.x,t.x,e.x),this.y=ne(this.y,t.y,e.y),this.z=ne(this.z,t.z,e.z),this.w=ne(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ne(this.x,t,e),this.y=ne(this.y,t,e),this.z=ne(this.z,t,e),this.w=ne(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ne(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Hr=class extends bn{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Me,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new ge(0,0,t,e),this.scissorTest=!1,this.viewport=new ge(0,0,t,e),this.textures=[];let i={width:t,height:e,depth:n.depth},r=new Pe(i),a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Me,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n,this.textures[i].isData3DTexture!==!0&&(this.textures[i].isArrayTexture=this.textures[i].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let i=Object.assign({},t.textures[e].image);this.textures[e].source=new Un(i)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},$e=class extends Hr{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Is=class extends Pe{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Ie,this.minFilter=Ie,this.wrapR=pn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}},fh=class extends $e{constructor(t=1,e=1,n=1,i={}){super(t,e,i),this.isWebGLArrayRenderTarget=!0,this.depth=n,this.texture=new Is(null,t,e,n),this._setTextureOptions(i),this.texture.isRenderTargetTexture=!0}},Ps=class extends Pe{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Ie,this.minFilter=Ie,this.wrapR=pn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}},dh=class extends $e{constructor(t=1,e=1,n=1,i={}){super(t,e,i),this.isWebGL3DRenderTarget=!0,this.depth=n,this.texture=new Ps(null,t,e,n),this._setTextureOptions(i),this.texture.isRenderTargetTexture=!0}},ee=class s{static{s.prototype.isMatrix4=!0}constructor(t,e,n,i,r,a,o,l,c,h,f,u,d,p,x,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,h,f,u,d,p,x,g)}set(t,e,n,i,r,a,o,l,c,h,f,u,d,p,x,g){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=i,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=f,m[14]=u,m[3]=d,m[7]=p,m[11]=x,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,i=1/mr.setFromMatrixColumn(t,0).length(),r=1/mr.setFromMatrixColumn(t,1).length(),a=1/mr.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let u=a*h,d=a*f,p=o*h,x=o*f;e[0]=l*h,e[4]=-l*f,e[8]=c,e[1]=d+p*c,e[5]=u-x*c,e[9]=-o*l,e[2]=x-u*c,e[6]=p+d*c,e[10]=a*l}else if(t.order==="YXZ"){let u=l*h,d=l*f,p=c*h,x=c*f;e[0]=u+x*o,e[4]=p*o-d,e[8]=a*c,e[1]=a*f,e[5]=a*h,e[9]=-o,e[2]=d*o-p,e[6]=x+u*o,e[10]=a*l}else if(t.order==="ZXY"){let u=l*h,d=l*f,p=c*h,x=c*f;e[0]=u-x*o,e[4]=-a*f,e[8]=p+d*o,e[1]=d+p*o,e[5]=a*h,e[9]=x-u*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let u=a*h,d=a*f,p=o*h,x=o*f;e[0]=l*h,e[4]=p*c-d,e[8]=u*c+x,e[1]=l*f,e[5]=x*c+u,e[9]=d*c-p,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let u=a*l,d=a*c,p=o*l,x=o*c;e[0]=l*h,e[4]=x-u*f,e[8]=p*f+d,e[1]=f,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=d*f+p,e[10]=u-x*f}else if(t.order==="XZY"){let u=a*l,d=a*c,p=o*l,x=o*c;e[0]=l*h,e[4]=-f,e[8]=c*h,e[1]=u*f+x,e[5]=a*h,e[9]=d*f-p,e[2]=p*f-d,e[6]=o*h,e[10]=x*f+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Nx,t,Ux)}lookAt(t,e,n){let i=this.elements;return An.subVectors(t,e),An.lengthSq()===0&&(An.z=1),An.normalize(),Gi.crossVectors(n,An),Gi.lengthSq()===0&&(Math.abs(n.z)===1?An.x+=1e-4:An.z+=1e-4,An.normalize(),Gi.crossVectors(n,An)),Gi.normalize(),yc.crossVectors(An,Gi),i[0]=Gi.x,i[4]=yc.x,i[8]=An.x,i[1]=Gi.y,i[5]=yc.y,i[9]=An.y,i[2]=Gi.z,i[6]=yc.z,i[10]=An.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],f=n[5],u=n[9],d=n[13],p=n[2],x=n[6],g=n[10],m=n[14],y=n[3],w=n[7],M=n[11],A=n[15],T=i[0],R=i[4],b=i[8],E=i[12],I=i[1],N=i[5],B=i[9],G=i[13],k=i[2],K=i[6],j=i[10],at=i[14],gt=i[3],Q=i[7],tt=i[11],ct=i[15];return r[0]=a*T+o*I+l*k+c*gt,r[4]=a*R+o*N+l*K+c*Q,r[8]=a*b+o*B+l*j+c*tt,r[12]=a*E+o*G+l*at+c*ct,r[1]=h*T+f*I+u*k+d*gt,r[5]=h*R+f*N+u*K+d*Q,r[9]=h*b+f*B+u*j+d*tt,r[13]=h*E+f*G+u*at+d*ct,r[2]=p*T+x*I+g*k+m*gt,r[6]=p*R+x*N+g*K+m*Q,r[10]=p*b+x*B+g*j+m*tt,r[14]=p*E+x*G+g*at+m*ct,r[3]=y*T+w*I+M*k+A*gt,r[7]=y*R+w*N+M*K+A*Q,r[11]=y*b+w*B+M*j+A*tt,r[15]=y*E+w*G+M*at+A*ct,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],f=t[6],u=t[10],d=t[14],p=t[3],x=t[7],g=t[11],m=t[15],y=l*d-c*u,w=o*d-c*f,M=o*u-l*f,A=a*d-c*h,T=a*u-l*h,R=a*f-o*h;return e*(x*y-g*w+m*M)-n*(p*y-g*A+m*T)+i*(p*w-x*A+m*R)-r*(p*M-x*T+g*R)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-n*(r*h-o*l)+i*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],f=t[9],u=t[10],d=t[11],p=t[12],x=t[13],g=t[14],m=t[15],y=e*o-n*a,w=e*l-i*a,M=e*c-r*a,A=n*l-i*o,T=n*c-r*o,R=i*c-r*l,b=h*x-f*p,E=h*g-u*p,I=h*m-d*p,N=f*g-u*x,B=f*m-d*x,G=u*m-d*g,k=y*G-w*B+M*N+A*I-T*E+R*b;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let K=1/k;return t[0]=(o*G-l*B+c*N)*K,t[1]=(i*B-n*G-r*N)*K,t[2]=(x*R-g*T+m*A)*K,t[3]=(u*T-f*R-d*A)*K,t[4]=(l*I-a*G-c*E)*K,t[5]=(e*G-i*I+r*E)*K,t[6]=(g*M-p*R-m*w)*K,t[7]=(h*R-u*M+d*w)*K,t[8]=(a*B-o*I+c*b)*K,t[9]=(n*I-e*B-r*b)*K,t[10]=(p*T-x*M+m*y)*K,t[11]=(f*M-h*T-d*y)*K,t[12]=(o*E-a*N-l*b)*K,t[13]=(e*N-n*E+i*b)*K,t[14]=(x*w-p*A-g*y)*K,t[15]=(h*A-f*w+u*y)*K,this}scale(t){let e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,f=o+o,u=r*c,d=r*h,p=r*f,x=a*h,g=a*f,m=o*f,y=l*c,w=l*h,M=l*f,A=n.x,T=n.y,R=n.z;return i[0]=(1-(x+m))*A,i[1]=(d+M)*A,i[2]=(p-w)*A,i[3]=0,i[4]=(d-M)*T,i[5]=(1-(u+m))*T,i[6]=(g+y)*T,i[7]=0,i[8]=(p+w)*R,i[9]=(g-y)*R,i[10]=(1-(u+x))*R,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements;t.x=i[12],t.y=i[13],t.z=i[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=mr.set(i[0],i[1],i[2]).length(),o=mr.set(i[4],i[5],i[6]).length(),l=mr.set(i[8],i[9],i[10]).length();r<0&&(a=-a),Gn.copy(this);let c=1/a,h=1/o,f=1/l;return Gn.elements[0]*=c,Gn.elements[1]*=c,Gn.elements[2]*=c,Gn.elements[4]*=h,Gn.elements[5]*=h,Gn.elements[6]*=h,Gn.elements[8]*=f,Gn.elements[9]*=f,Gn.elements[10]*=f,e.setFromRotationMatrix(Gn),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,i,r,a,o=Sn,l=!1){let c=this.elements,h=2*r/(e-t),f=2*r/(n-i),u=(e+t)/(e-t),d=(n+i)/(n-i),p,x;if(l)p=r/(a-r),x=a*r/(a-r);else if(o===Sn)p=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===Ki)p=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=f,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=Sn,l=!1){let c=this.elements,h=2/(e-t),f=2/(n-i),u=-(e+t)/(e-t),d=-(n+i)/(n-i),p,x;if(l)p=1/(a-r),x=a/(a-r);else if(o===Sn)p=-2/(a-r),x=-(a+r)/(a-r);else if(o===Ki)p=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=f,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},mr=new U,Gn=new ee,Nx=new U(0,0,0),Ux=new U(1,1,1),Gi=new U,yc=new U,An=new U,Up=new ee,Fp=new We,On=class s{constructor(t=0,e=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],f=i[2],u=i[6],d=i[10];switch(e){case"XYZ":this._y=Math.asin(ne(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ne(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(ne(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ne(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ne(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-ne(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:Nt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Up.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Up,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Fp.setFromEuler(this),this.setFromQuaternion(Fp,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};On.DEFAULT_ORDER="XYZ";var Ls=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Fx=0,Op=new U,gr=new We,gi=new ee,Mc=new U,ka=new U,Ox=new U,Bx=new We,Bp=new U(1,0,0),zp=new U(0,1,0),kp=new U(0,0,1),Vp={type:"added"},zx={type:"removed"},xr={type:"childadded",child:null},pf={type:"childremoved",child:null},he=class s extends bn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Fx++}),this.uuid=Rn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new U,e=new On,n=new We,i=new U(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new ee},normalMatrix:{value:new ie}}),this.matrix=new ee,this.matrixWorld=new ee,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ls,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return gr.setFromAxisAngle(t,e),this.quaternion.multiply(gr),this}rotateOnWorldAxis(t,e){return gr.setFromAxisAngle(t,e),this.quaternion.premultiply(gr),this}rotateX(t){return this.rotateOnAxis(Bp,t)}rotateY(t){return this.rotateOnAxis(zp,t)}rotateZ(t){return this.rotateOnAxis(kp,t)}translateOnAxis(t,e){return Op.copy(t).applyQuaternion(this.quaternion),this.position.add(Op.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Bp,t)}translateY(t){return this.translateOnAxis(zp,t)}translateZ(t){return this.translateOnAxis(kp,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(gi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Mc.copy(t):Mc.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),ka.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?gi.lookAt(ka,Mc,this.up):gi.lookAt(Mc,ka,this.up),this.quaternion.setFromRotationMatrix(gi),i&&(gi.extractRotation(i.matrixWorld),gr.setFromRotationMatrix(gi),this.quaternion.premultiply(gr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Jt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Vp),xr.child=t,this.dispatchEvent(xr),xr.child=null):Jt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(zx),pf.child=t,this.dispatchEvent(pf),pf.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),gi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),gi.multiply(t.parent.matrixWorld)),t.applyMatrix4(gi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Vp),xr.child=t,this.dispatchEvent(xr),xr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ka,t,Ox),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ka,Bx,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,i=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*i,r[13]+=n-r[1]*e-r[5]*n-r[9]*i,r[14]+=i-r[2]*e-r[6]*n-r[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let f=l[c];r(t.shapes,f)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),f=a(t.shapes),u=a(t.skeletons),d=a(t.animations),p=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),f.length>0&&(n.shapes=f),u.length>0&&(n.skeletons=u),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=i,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};he.DEFAULT_UP=new U(0,1,0);he.DEFAULT_MATRIX_AUTO_UPDATE=!0;he.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Cn=class extends he{constructor(){super(),this.isGroup=!0,this.type="Group"}},kx={type:"move"},Ds=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Cn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Cn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Cn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let x of t.hand.values()){let g=e.getJointPose(x,n),m=this._getHandJoint(c,x);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let h=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],u=h.position.distanceTo(f.position),d=.02,p=.005;c.inputState.pinching&&u>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(kx)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Cn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},V0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Hi={h:0,s:0,l:0},Sc={h:0,s:0,l:0};function mf(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var Pt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ze){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,oe.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=oe.workingColorSpace){return this.r=t,this.g=e,this.b=n,oe.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=oe.workingColorSpace){if(t=Gd(t,1),e=ne(e,0,1),n=ne(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=mf(a,r,t+1/3),this.g=mf(a,r,t),this.b=mf(a,r,t-1/3)}return oe.colorSpaceToWorking(this,i),this}setStyle(t,e=Ze){function n(r){r!==void 0&&parseFloat(r)<1&&Nt("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Nt("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Nt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ze){let n=V0[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Nt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=bi(t.r),this.g=bi(t.g),this.b=bi(t.b),this}copyLinearToSRGB(t){return this.r=Ur(t.r),this.g=Ur(t.g),this.b=Ur(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ze){return oe.workingToColorSpace(rn.copy(this),t),Math.round(ne(rn.r*255,0,255))*65536+Math.round(ne(rn.g*255,0,255))*256+Math.round(ne(rn.b*255,0,255))}getHexString(t=Ze){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=oe.workingColorSpace){oe.workingToColorSpace(rn.copy(this),e);let n=rn.r,i=rn.g,r=rn.b,a=Math.max(n,i,r),o=Math.min(n,i,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let f=a-o;switch(c=h<=.5?f/(a+o):f/(2-a-o),a){case n:l=(i-r)/f+(i<r?6:0);break;case i:l=(r-n)/f+2;break;case r:l=(n-i)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=oe.workingColorSpace){return oe.workingToColorSpace(rn.copy(this),e),t.r=rn.r,t.g=rn.g,t.b=rn.b,t}getStyle(t=Ze){oe.workingToColorSpace(rn.copy(this),t);let e=rn.r,n=rn.g,i=rn.b;return t!==Ze?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(Hi),this.setHSL(Hi.h+t,Hi.s+e,Hi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Hi),t.getHSL(Sc);let n=no(Hi.h,Sc.h,e),i=no(Hi.s,Sc.s,e),r=no(Hi.l,Sc.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},rn=new Pt;Pt.NAMES=V0;var Ns=class s{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new Pt(t),this.density=e}clone(){return new s(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}},go=class s{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new Pt(t),this.near=e,this.far=n}clone(){return new s(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Us=class extends he{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new On,this.environmentIntensity=1,this.environmentRotation=new On,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Hn=new U,xi=new U,gf=new U,_i=new U,_r=new U,vr=new U,Gp=new U,xf=new U,_f=new U,vf=new U,yf=new ge,Mf=new ge,Sf=new ge,qn=class s{constructor(t=new U,e=new U,n=new U){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),Hn.subVectors(t,e),i.cross(Hn);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){Hn.subVectors(i,e),xi.subVectors(n,e),gf.subVectors(t,e);let a=Hn.dot(Hn),o=Hn.dot(xi),l=Hn.dot(gf),c=xi.dot(xi),h=xi.dot(gf),f=a*c-o*o;if(f===0)return r.set(0,0,0),null;let u=1/f,d=(c*l-o*h)*u,p=(a*h-o*l)*u;return r.set(1-d-p,p,d)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,_i)===null?!1:_i.x>=0&&_i.y>=0&&_i.x+_i.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,_i)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,_i.x),l.addScaledVector(a,_i.y),l.addScaledVector(o,_i.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return yf.setScalar(0),Mf.setScalar(0),Sf.setScalar(0),yf.fromBufferAttribute(t,e),Mf.fromBufferAttribute(t,n),Sf.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(yf,r.x),a.addScaledVector(Mf,r.y),a.addScaledVector(Sf,r.z),a}static isFrontFacing(t,e,n,i){return Hn.subVectors(n,e),xi.subVectors(t,e),Hn.cross(xi).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Hn.subVectors(this.c,this.b),xi.subVectors(this.a,this.b),Hn.cross(xi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return s.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,r=this.c,a,o;_r.subVectors(i,n),vr.subVectors(r,n),xf.subVectors(t,n);let l=_r.dot(xf),c=vr.dot(xf);if(l<=0&&c<=0)return e.copy(n);_f.subVectors(t,i);let h=_r.dot(_f),f=vr.dot(_f);if(h>=0&&f<=h)return e.copy(i);let u=l*f-h*c;if(u<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(_r,a);vf.subVectors(t,r);let d=_r.dot(vf),p=vr.dot(vf);if(p>=0&&d<=p)return e.copy(r);let x=d*c-l*p;if(x<=0&&c>=0&&p<=0)return o=c/(c-p),e.copy(n).addScaledVector(vr,o);let g=h*p-d*f;if(g<=0&&f-h>=0&&d-p>=0)return Gp.subVectors(r,i),o=(f-h)/(f-h+(d-p)),e.copy(i).addScaledVector(Gp,o);let m=1/(g+x+u);return a=x*m,o=u*m,e.copy(n).addScaledVector(_r,a).addScaledVector(vr,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},ke=class{constructor(t=new U(1/0,1/0,1/0),e=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Wn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Wn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Wn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Wn):Wn.fromBufferAttribute(r,a),Wn.applyMatrix4(t.matrixWorld),this.expandByPoint(Wn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),bc.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),bc.copy(n.boundingBox)),bc.applyMatrix4(t.matrixWorld),this.union(bc)}let i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Wn),Wn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Va),wc.subVectors(this.max,Va),yr.subVectors(t.a,Va),Mr.subVectors(t.b,Va),Sr.subVectors(t.c,Va),Wi.subVectors(Mr,yr),Xi.subVectors(Sr,Mr),ms.subVectors(yr,Sr);let e=[0,-Wi.z,Wi.y,0,-Xi.z,Xi.y,0,-ms.z,ms.y,Wi.z,0,-Wi.x,Xi.z,0,-Xi.x,ms.z,0,-ms.x,-Wi.y,Wi.x,0,-Xi.y,Xi.x,0,-ms.y,ms.x,0];return!bf(e,yr,Mr,Sr,wc)||(e=[1,0,0,0,1,0,0,0,1],!bf(e,yr,Mr,Sr,wc))?!1:(Tc.crossVectors(Wi,Xi),e=[Tc.x,Tc.y,Tc.z],bf(e,yr,Mr,Sr,wc))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Wn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Wn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(vi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),vi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),vi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),vi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),vi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),vi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),vi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),vi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(vi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},vi=[new U,new U,new U,new U,new U,new U,new U,new U],Wn=new U,bc=new ke,yr=new U,Mr=new U,Sr=new U,Wi=new U,Xi=new U,ms=new U,Va=new U,wc=new U,Tc=new U,gs=new U;function bf(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){gs.fromArray(s,r);let o=i.x*Math.abs(gs.x)+i.y*Math.abs(gs.y)+i.z*Math.abs(gs.z),l=t.dot(gs),c=e.dot(gs),h=n.dot(gs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Si=Vx();function Vx(){let s=new ArrayBuffer(4),t=new Float32Array(s),e=new Uint32Array(s),n=new Uint32Array(512),i=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(n[l]=0,n[l|256]=32768,i[l]=24,i[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,i[l]=-c-1,i[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,i[l]=13,i[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,i[l]=24,i[l|256]=24):(n[l]=31744,n[l|256]=64512,i[l]=13,i[l|256]=13)}let r=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;(c&8388608)===0;)c<<=1,h-=8388608;c&=-8388609,h+=947912704,r[l]=c|h}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:t,uint32View:e,baseTable:n,shiftTable:i,mantissaTable:r,exponentTable:a,offsetTable:o}}function Mn(s){Math.abs(s)>65504&&Nt("DataUtils.toHalfFloat(): Value out of range."),s=ne(s,-65504,65504),Si.floatView[0]=s;let t=Si.uint32View[0],e=t>>23&511;return Si.baseTable[e]+((t&8388607)>>Si.shiftTable[e])}function ja(s){let t=s>>10;return Si.uint32View[0]=Si.mantissaTable[Si.offsetTable[t]+(s&1023)]+Si.exponentTable[t],Si.floatView[0]}var ph=class{static toHalfFloat(t){return Mn(t)}static fromHalfFloat(t){return ja(t)}},Fe=new U,Ac=new bt,Gx=0,fe=class extends bn{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Gx++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=sc,this.updateRanges=[],this.gpuType=on,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Ac.fromBufferAttribute(this,e),Ac.applyMatrix3(t),this.setXY(e,Ac.x,Ac.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Fe.fromBufferAttribute(this,e),Fe.applyMatrix3(t),this.setXYZ(e,Fe.x,Fe.y,Fe.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Fe.fromBufferAttribute(this,e),Fe.applyMatrix4(t),this.setXYZ(e,Fe.x,Fe.y,Fe.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Fe.fromBufferAttribute(this,e),Fe.applyNormalMatrix(t),this.setXYZ(e,Fe.x,Fe.y,Fe.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Fe.fromBufferAttribute(this,e),Fe.transformDirection(t),this.setXYZ(e,Fe.x,Fe.y,Fe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=dn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=se(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=dn(e,this.array)),e}setX(t,e){return this.normalized&&(e=se(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=dn(e,this.array)),e}setY(t,e){return this.normalized&&(e=se(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=dn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=se(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=dn(e,this.array)),e}setW(t,e){return this.normalized&&(e=se(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=se(e,this.array),n=se(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=se(e,this.array),n=se(n,this.array),i=se(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=se(e,this.array),n=se(n,this.array),i=se(i,this.array),r=se(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}},mh=class extends fe{constructor(t,e,n){super(new Int8Array(t),e,n)}},gh=class extends fe{constructor(t,e,n){super(new Uint8Array(t),e,n)}},xh=class extends fe{constructor(t,e,n){super(new Uint8ClampedArray(t),e,n)}},_h=class extends fe{constructor(t,e,n){super(new Int16Array(t),e,n)}},Wr=class extends fe{constructor(t,e,n){super(new Uint16Array(t),e,n)}},vh=class extends fe{constructor(t,e,n){super(new Int32Array(t),e,n)}},Xr=class extends fe{constructor(t,e,n){super(new Uint32Array(t),e,n)}},yh=class extends fe{constructor(t,e,n){super(new Uint16Array(t),e,n),this.isFloat16BufferAttribute=!0}getX(t){let e=ja(this.array[t*this.itemSize]);return this.normalized&&(e=dn(e,this.array)),e}setX(t,e){return this.normalized&&(e=se(e,this.array)),this.array[t*this.itemSize]=Mn(e),this}getY(t){let e=ja(this.array[t*this.itemSize+1]);return this.normalized&&(e=dn(e,this.array)),e}setY(t,e){return this.normalized&&(e=se(e,this.array)),this.array[t*this.itemSize+1]=Mn(e),this}getZ(t){let e=ja(this.array[t*this.itemSize+2]);return this.normalized&&(e=dn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=se(e,this.array)),this.array[t*this.itemSize+2]=Mn(e),this}getW(t){let e=ja(this.array[t*this.itemSize+3]);return this.normalized&&(e=dn(e,this.array)),e}setW(t,e){return this.normalized&&(e=se(e,this.array)),this.array[t*this.itemSize+3]=Mn(e),this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=se(e,this.array),n=se(n,this.array)),this.array[t+0]=Mn(e),this.array[t+1]=Mn(n),this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=se(e,this.array),n=se(n,this.array),i=se(i,this.array)),this.array[t+0]=Mn(e),this.array[t+1]=Mn(n),this.array[t+2]=Mn(i),this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=se(e,this.array),n=se(n,this.array),i=se(i,this.array),r=se(r,this.array)),this.array[t+0]=Mn(e),this.array[t+1]=Mn(n),this.array[t+2]=Mn(i),this.array[t+3]=Mn(r),this}},Ot=class extends fe{constructor(t,e,n){super(new Float32Array(t),e,n)}},Hx=new ke,Ga=new U,wf=new U,Oe=class{constructor(t=new U,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Hx.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Ga.subVectors(t,this.center);let e=Ga.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Ga,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(wf.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Ga.copy(t.center).add(wf)),this.expandByPoint(Ga.copy(t.center).sub(wf))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Wx=0,Dn=new ee,Tf=new he,br=new U,En=new ke,Ha=new ke,He=new U,te=class s extends bn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Wx++}),this.uuid=Rn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(dx(t)?Xr:Wr)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new ie().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Dn.makeRotationFromQuaternion(t),this.applyMatrix4(Dn),this}rotateX(t){return Dn.makeRotationX(t),this.applyMatrix4(Dn),this}rotateY(t){return Dn.makeRotationY(t),this.applyMatrix4(Dn),this}rotateZ(t){return Dn.makeRotationZ(t),this.applyMatrix4(Dn),this}translate(t,e,n){return Dn.makeTranslation(t,e,n),this.applyMatrix4(Dn),this}scale(t,e,n){return Dn.makeScale(t,e,n),this.applyMatrix4(Dn),this}lookAt(t){return Tf.lookAt(t),Tf.updateMatrix(),this.applyMatrix4(Tf.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(br).negate(),this.translate(br.x,br.y,br.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,r=t.length;i<r;i++){let a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Ot(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&Nt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ke);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Jt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let r=e[n];En.setFromBufferAttribute(r),this.morphTargetsRelative?(He.addVectors(this.boundingBox.min,En.min),this.boundingBox.expandByPoint(He),He.addVectors(this.boundingBox.max,En.max),this.boundingBox.expandByPoint(He)):(this.boundingBox.expandByPoint(En.min),this.boundingBox.expandByPoint(En.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Jt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Oe);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Jt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new U,1/0);return}if(t){let n=this.boundingSphere.center;if(En.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Ha.setFromBufferAttribute(o),this.morphTargetsRelative?(He.addVectors(En.min,Ha.min),En.expandByPoint(He),He.addVectors(En.max,Ha.max),En.expandByPoint(He)):(En.expandByPoint(Ha.min),En.expandByPoint(Ha.max))}En.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)He.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(He));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)He.fromBufferAttribute(o,c),l&&(br.fromBufferAttribute(t,c),He.add(br)),i=Math.max(i,n.distanceToSquared(He))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&Jt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Jt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new fe(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[];for(let b=0;b<n.count;b++)o[b]=new U,l[b]=new U;let c=new U,h=new U,f=new U,u=new bt,d=new bt,p=new bt,x=new U,g=new U;function m(b,E,I){c.fromBufferAttribute(n,b),h.fromBufferAttribute(n,E),f.fromBufferAttribute(n,I),u.fromBufferAttribute(r,b),d.fromBufferAttribute(r,E),p.fromBufferAttribute(r,I),h.sub(c),f.sub(c),d.sub(u),p.sub(u);let N=1/(d.x*p.y-p.x*d.y);isFinite(N)&&(x.copy(h).multiplyScalar(p.y).addScaledVector(f,-d.y).multiplyScalar(N),g.copy(f).multiplyScalar(d.x).addScaledVector(h,-p.x).multiplyScalar(N),o[b].add(x),o[E].add(x),o[I].add(x),l[b].add(g),l[E].add(g),l[I].add(g))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let b=0,E=y.length;b<E;++b){let I=y[b],N=I.start,B=I.count;for(let G=N,k=N+B;G<k;G+=3)m(t.getX(G+0),t.getX(G+1),t.getX(G+2))}let w=new U,M=new U,A=new U,T=new U;function R(b){A.fromBufferAttribute(i,b),T.copy(A);let E=o[b];w.copy(E),w.sub(A.multiplyScalar(A.dot(E))).normalize(),M.crossVectors(T,E);let N=M.dot(l[b])<0?-1:1;a.setXYZW(b,w.x,w.y,w.z,N)}for(let b=0,E=y.length;b<E;++b){let I=y[b],N=I.start,B=I.count;for(let G=N,k=N+B;G<k;G+=3)R(t.getX(G+0)),R(t.getX(G+1)),R(t.getX(G+2))}this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new fe(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);let i=new U,r=new U,a=new U,o=new U,l=new U,c=new U,h=new U,f=new U;if(t)for(let u=0,d=t.count;u<d;u+=3){let p=t.getX(u+0),x=t.getX(u+1),g=t.getX(u+2);i.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),a.fromBufferAttribute(e,g),h.subVectors(a,r),f.subVectors(i,r),h.cross(f),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let u=0,d=e.count;u<d;u+=3)i.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),a.fromBufferAttribute(e,u+2),h.subVectors(a,r),f.subVectors(i,r),h.cross(f),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)He.fromBufferAttribute(t,e),He.normalize(),t.setXYZ(e,He.x,He.y,He.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,f=o.normalized,u=new c.constructor(l.length*h),d=0,p=0;for(let x=0,g=l.length;x<g;x++){o.isInterleavedBufferAttribute?d=l[x]*o.data.stride+o.offset:d=l[x]*h;for(let m=0;m<h;m++)u[p++]=c[d++]}return new fe(u,h,f)}if(this.index===null)return Nt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,n=this.index.array,i=this.attributes;for(let o in i){let l=i[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,f=c.length;h<f;h++){let u=c[h],d=t(u,n);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let i={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let f=0,u=c.length;f<u;f++){let d=c[f];h.push(d.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let i=t.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],f=r[c];for(let u=0,d=f.length;u<d;u++)h.push(f[u].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Fs=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=sc,this.updateRanges=[],this.version=0,this.uuid=Rn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,r=this.stride;i<r;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Rn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Rn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer)));let e={uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride};return e.usage=this.usage,e}},fn=new U,Qi=class s{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)fn.fromBufferAttribute(this,e),fn.applyMatrix4(t),this.setXYZ(e,fn.x,fn.y,fn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)fn.fromBufferAttribute(this,e),fn.applyNormalMatrix(t),this.setXYZ(e,fn.x,fn.y,fn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)fn.fromBufferAttribute(this,e),fn.transformDirection(t),this.setXYZ(e,fn.x,fn.y,fn.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=dn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=se(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=se(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=se(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=se(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=se(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=dn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=dn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=dn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=dn(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=se(e,this.array),n=se(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=se(e,this.array),n=se(n,this.array),i=se(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=se(e,this.array),n=se(n,this.array),i=se(i,this.array),r=se(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=r,this}clone(t){if(t===void 0){Gr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return new fe(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new s(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Gr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Af=new U,Xx=new U,qx=new ie,Nn=class{constructor(t=new U(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=Af.subVectors(n,e).cross(Xx.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let i=t.delta(Af),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(i,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||qx.getNormalMatrix(t),i=this.coplanarPoint(Af).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Yx=0,Be=class extends bn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Yx++}),this.uuid=Rn(),this.name="",this.type="Material",this.blending=Zs,this.side=jn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=vu,this.blendDst=yu,this.blendEquation=us,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Pt(0,0,0),this.blendAlpha=0,this.depthFunc=Cs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Nd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=eo,this.stencilZFail=eo,this.stencilZPass=eo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Nt(`Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){Nt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Pt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=t.iridescenceThicknessRange),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Nn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new bt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new bt().fromArray(t.clearcoatNormalScale)),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},qr=class extends Be{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Pt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},wr,Wa=new U,Tr=new U,Ar=new U,Er=new bt,Xa=new bt,G0=new ee,Ec=new U,qa=new U,Cc=new U,Hp=new bt,Ef=new bt,Wp=new bt,xo=class extends he{constructor(t=new qr){if(super(),this.isSprite=!0,this.type="Sprite",wr===void 0){wr=new te;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Fs(e,5);wr.setIndex([0,1,2,0,2,3]),wr.setAttribute("position",new Qi(n,3,0,!1)),wr.setAttribute("uv",new Qi(n,2,3,!1))}this.geometry=wr,this.material=t,this.center=new bt(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&Jt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Tr.setFromMatrixScale(this.matrixWorld),G0.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Ar.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Tr.multiplyScalar(-Ar.z);let n=this.material.rotation,i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));let a=this.center;Rc(Ec.set(-.5,-.5,0),Ar,a,Tr,i,r),Rc(qa.set(.5,-.5,0),Ar,a,Tr,i,r),Rc(Cc.set(.5,.5,0),Ar,a,Tr,i,r),Hp.set(0,0),Ef.set(1,0),Wp.set(1,1);let o=t.ray.intersectTriangle(Ec,qa,Cc,!1,Wa);if(o===null&&(Rc(qa.set(-.5,.5,0),Ar,a,Tr,i,r),Ef.set(0,1),o=t.ray.intersectTriangle(Ec,Cc,qa,!1,Wa),o===null))return;let l=t.ray.origin.distanceTo(Wa);l<t.near||l>t.far||e.push({distance:l,point:Wa.clone(),uv:qn.getInterpolation(Wa,Ec,qa,Cc,Hp,Ef,Wp,new bt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}};function Rc(s,t,e,n,i,r){Er.subVectors(s,e).addScalar(.5).multiply(n),i!==void 0?(Xa.x=r*Er.x-i*Er.y,Xa.y=i*Er.x+r*Er.y):Xa.copy(Er),s.copy(t),s.x+=Xa.x,s.y+=Xa.y,s.applyMatrix4(G0)}var Ic=new U,Xp=new U,_o=class extends he{constructor(){super(),this.isLOD=!0,this._currentLevel=0,this.type="LOD",Object.defineProperties(this,{levels:{enumerable:!0,value:[]}}),this.autoUpdate=!0}copy(t){super.copy(t,!1);let e=t.levels;for(let n=0,i=e.length;n<i;n++){let r=e[n];this.addLevel(r.object.clone(),r.distance,r.hysteresis)}return this.autoUpdate=t.autoUpdate,this}addLevel(t,e=0,n=0){e=Math.abs(e);let i=this.levels,r;for(r=0;r<i.length&&!(e<i[r].distance);r++);return i.splice(r,0,{distance:e,hysteresis:n,object:t}),this.add(t),this}removeLevel(t){let e=this.levels;for(let n=0;n<e.length;n++)if(e[n].distance===t){let i=e.splice(n,1);return this.remove(i[0].object),!0}return!1}getCurrentLevel(){return this._currentLevel}getObjectForDistance(t){let e=this.levels;if(e.length>0){let n,i;for(n=1,i=e.length;n<i;n++){let r=e[n].distance;if(e[n].object.visible&&(r-=r*e[n].hysteresis),t<r)break}return e[n-1].object}return null}raycast(t,e){if(this.levels.length>0){Ic.setFromMatrixPosition(this.matrixWorld);let i=t.ray.origin.distanceTo(Ic);this.getObjectForDistance(i).raycast(t,e)}}update(t){let e=this.levels;if(e.length>1){Ic.setFromMatrixPosition(t.matrixWorld),Xp.setFromMatrixPosition(this.matrixWorld);let n=Ic.distanceTo(Xp)/t.zoom;e[0].object.visible=!0;let i,r;for(i=1,r=e.length;i<r;i++){let a=e[i].distance;if(e[i].object.visible&&(a-=a*e[i].hysteresis),n>=a)e[i-1].object.visible=!1,e[i].object.visible=!0;else break}for(this._currentLevel=i-1;i<r;i++)e[i].object.visible=!1}}toJSON(t){let e=super.toJSON(t);e.object.autoUpdate=this.autoUpdate,e.object.levels=[];let n=this.levels;for(let i=0,r=n.length;i<r;i++){let a=n[i];e.object.levels.push({object:a.object.uuid,distance:a.distance,hysteresis:a.hysteresis})}return e}},yi=new U,Cf=new U,Pc=new U,Lc=new U,wi=class{constructor(t=new U,e=new U(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,yi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=yi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(yi.copy(this.origin).addScaledVector(this.direction,e),yi.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Cf.copy(t).add(e).multiplyScalar(.5),Pc.copy(e).sub(t).normalize(),Lc.copy(this.origin).sub(Cf);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Pc),o=Lc.dot(this.direction),l=-Lc.dot(Pc),c=Lc.lengthSq(),h=Math.abs(1-a*a),f,u,d,p;if(h>0)if(f=a*l-o,u=a*o-l,p=r*h,f>=0)if(u>=-p)if(u<=p){let x=1/h;f*=x,u*=x,d=f*(f+a*u+2*o)+u*(a*f+u+2*l)+c}else u=r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*l)+c;else u=-r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*l)+c;else u<=-p?(f=Math.max(0,-(-a*r+o)),u=f>0?-r:Math.min(Math.max(-r,-l),r),d=-f*f+u*(u+2*l)+c):u<=p?(f=0,u=Math.min(Math.max(-r,-l),r),d=u*(u+2*l)+c):(f=Math.max(0,-(a*r+o)),u=f>0?r:Math.min(Math.max(-r,-l),r),d=-f*f+u*(u+2*l)+c);else u=a>0?-r:r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),i&&i.copy(Cf).addScaledVector(Pc,u),d}intersectSphere(t,e){if(t.radius<0)return null;yi.subVectors(t.center,this.origin);let n=yi.dot(this.direction),i=yi.dot(yi)-n*n,r=t.radius*t.radius;if(i>r)return null;let a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,u=this.origin;return c>=0?(n=(t.min.x-u.x)*c,i=(t.max.x-u.x)*c):(n=(t.max.x-u.x)*c,i=(t.min.x-u.x)*c),h>=0?(r=(t.min.y-u.y)*h,a=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,a=(t.min.y-u.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),f>=0?(o=(t.min.z-u.z)*f,l=(t.max.z-u.z)*f):(o=(t.max.z-u.z)*f,l=(t.min.z-u.z)*f),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,yi)!==null}intersectTriangle(t,e,n,i,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,f=t.x-a.x,u=t.y-a.y,d=t.z-a.z,p=e.x-a.x,x=e.y-a.y,g=e.z-a.z,m=n.x-a.x,y=n.y-a.y,w=n.z-a.z,M=Math.abs(l),A=Math.abs(c),T=Math.abs(h),R,b,E,I,N,B,G,k,K,j,at,gt;if(M>=A&&M>=T?(E=l,B=f,K=p,gt=m,l>=0?(R=c,b=h,I=u,N=d,G=x,k=g,j=y,at=w):(R=h,b=c,I=d,N=u,G=g,k=x,j=w,at=y)):A>=T?(E=c,B=u,K=x,gt=y,c>=0?(R=h,b=l,I=d,N=f,G=g,k=p,j=w,at=m):(R=l,b=h,I=f,N=d,G=p,k=g,j=m,at=w)):(E=h,B=d,K=g,gt=w,h>=0?(R=l,b=c,I=f,N=u,G=p,k=x,j=m,at=y):(R=c,b=l,I=u,N=f,G=x,k=p,j=y,at=m)),E===0)return null;let Q=R/E,tt=b/E,ct=1/E,wt=I-Q*B,Mt=N-tt*B,_t=G-Q*K,Gt=k-tt*K,Kt=j-Q*gt,lt=at-tt*gt,xt=Kt*Gt-lt*_t,Tt=wt*lt-Mt*Kt,Wt=_t*Mt-Gt*wt;if(i){if(xt<0||Tt<0||Wt<0)return null}else if((xt<0||Tt<0||Wt<0)&&(xt>0||Tt>0||Wt>0))return null;let Ut=xt+Tt+Wt;if(Ut===0)return null;let jt=ct*(xt*B+Tt*K+Wt*gt);return(Ut>0?jt<0:jt>0)?null:this.at(jt/Ut,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ze=class extends Be{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Pt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new On,this.combine=_a,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},qp=new ee,xs=new wi,Dc=new Oe,Yp=new U,Nc=new U,Uc=new U,Fc=new U,Rf=new U,Oc=new U,Zp=new U,Bc=new U,xe=class extends he{constructor(t=new te,e=new ze){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(i,t);let o=this.morphTargetInfluences;if(r&&o){Oc.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],f=r[l];h!==0&&(Rf.fromBufferAttribute(f,t),a?Oc.addScaledVector(Rf,h):Oc.addScaledVector(Rf.sub(e),h))}e.add(Oc)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Dc.copy(n.boundingSphere),Dc.applyMatrix4(r),xs.copy(t.ray).recast(t.near),!(Dc.containsPoint(xs.origin)===!1&&(xs.intersectSphere(Dc,Yp)===null||xs.origin.distanceToSquared(Yp)>(t.far-t.near)**2))&&(qp.copy(r).invert(),xs.copy(t.ray).applyMatrix4(qp),!(n.boundingBox!==null&&xs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,xs)))}_computeIntersections(t,e,n){let i,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,f=r.attributes.normal,u=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,x=u.length;p<x;p++){let g=u[p],m=a[g.materialIndex],y=Math.max(g.start,d.start),w=Math.min(o.count,Math.min(g.start+g.count,d.start+d.count));for(let M=y,A=w;M<A;M+=3){let T=o.getX(M),R=o.getX(M+1),b=o.getX(M+2);i=zc(this,m,t,n,c,h,f,T,R,b),i&&(i.faceIndex=Math.floor(M/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let p=Math.max(0,d.start),x=Math.min(o.count,d.start+d.count);for(let g=p,m=x;g<m;g+=3){let y=o.getX(g),w=o.getX(g+1),M=o.getX(g+2);i=zc(this,a,t,n,c,h,f,y,w,M),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,x=u.length;p<x;p++){let g=u[p],m=a[g.materialIndex],y=Math.max(g.start,d.start),w=Math.min(l.count,Math.min(g.start+g.count,d.start+d.count));for(let M=y,A=w;M<A;M+=3){let T=M,R=M+1,b=M+2;i=zc(this,m,t,n,c,h,f,T,R,b),i&&(i.faceIndex=Math.floor(M/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let p=Math.max(0,d.start),x=Math.min(l.count,d.start+d.count);for(let g=p,m=x;g<m;g+=3){let y=g,w=g+1,M=g+2;i=zc(this,a,t,n,c,h,f,y,w,M),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}}};function Zx(s,t,e,n,i,r,a,o){let l;if(t.side===qe?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===jn,o),l===null)return null;Bc.copy(o),Bc.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(Bc);return c<e.near||c>e.far?null:{distance:c,point:Bc.clone(),object:s}}function zc(s,t,e,n,i,r,a,o,l,c){s.getVertexPosition(o,Nc),s.getVertexPosition(l,Uc),s.getVertexPosition(c,Fc);let h=Zx(s,t,e,n,Nc,Uc,Fc,Zp);if(h){let f=new U;qn.getBarycoord(Zp,Nc,Uc,Fc,f),i&&(h.uv=qn.getInterpolatedAttribute(i,o,l,c,f,new bt)),r&&(h.uv1=qn.getInterpolatedAttribute(r,o,l,c,f,new bt)),a&&(h.normal=qn.getInterpolatedAttribute(a,o,l,c,f,new U),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new U,materialIndex:0};qn.getNormal(Nc,Uc,Fc,u.normal),h.face=u,h.barycoord=f}return h}var Ya=new ge,Jp=new ge,$p=new ge,Jx=new ge,Kp=new ee,kc=new U,If=new Oe,jp=new ee,Pf=new wi,vo=class extends xe{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=ch,this.bindMatrix=new ee,this.bindMatrixInverse=new ee,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new ke),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,kc),this.boundingBox.expandByPoint(kc)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Oe),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,kc),this.boundingSphere.expandByPoint(kc)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}raycast(t,e){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),If.copy(this.boundingSphere),If.applyMatrix4(i),t.ray.intersectsSphere(If)!==!1&&(jp.copy(i).invert(),Pf.copy(t.ray).applyMatrix4(jp),!(this.boundingBox!==null&&Pf.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,Pf)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new ge,e=this.geometry.attributes.skinWeight;for(let n=0,i=e.count;n<i;n++){t.fromBufferAttribute(e,n);let r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===ch?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Cd?this.bindMatrixInverse.copy(this.bindMatrix).invert():Nt("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let n=this.skeleton,i=this.geometry;Jp.fromBufferAttribute(i.attributes.skinIndex,t),$p.fromBufferAttribute(i.attributes.skinWeight,t),e.isVector4?(Ya.copy(e),e.set(0,0,0,0)):(Ya.set(...e,1),e.set(0,0,0)),Ya.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=$p.getComponent(r);if(a!==0){let o=Jp.getComponent(r);Kp.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),e.addScaledVector(Jx.copy(Ya).applyMatrix4(Kp),a)}}return e.isVector4&&(e.w=Ya.w),e.applyMatrix4(this.bindMatrixInverse)}},Yr=class extends he{constructor(){super(),this.isBone=!0,this.type="Bone"}},Je=class extends Pe{constructor(t=null,e=1,n=1,i,r,a,o,l,c=Ie,h=Ie,f,u){super(null,a,o,l,c,h,i,r,f,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Qp=new ee,$x=new ee,yo=class s{constructor(t=[],e=[]){this.uuid=Rn(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){Nt("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new ee)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let n=new ee;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let t=this.bones,e=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let r=0,a=t.length;r<a;r++){let o=t[r]?t[r].matrixWorld:$x;Qp.multiplyMatrices(o,e[r]),Qp.toArray(n,r*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let n=new Je(e,t,t,ln,on);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){let i=this.bones[e];if(i.name===t)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,i=t.bones.length;n<i;n++){let r=t.bones[n],a=e[r];a===void 0&&(Nt("Skeleton: No bone found with UUID:",r),a=new Yr),this.bones.push(a),this.boneInverses.push(new ee().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,n=this.boneInverses;for(let i=0,r=e.length;i<r;i++){let a=e[i];t.bones.push(a.uuid);let o=n[i];t.boneInverses.push(o.toArray())}return t}},Ti=class extends fe{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Cr=new ee,tm=new ee,Vc=[],em=new ke,Kx=new ee,Za=new xe,Ja=new Oe,ts=class extends xe{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Ti(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Kx)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new ke),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Cr),em.copy(t.boundingBox).applyMatrix4(Cr),this.boundingBox.union(em)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Oe),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Cr),Ja.copy(t.boundingSphere).applyMatrix4(Cr),this.boundingSphere.union(Ja)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(Za.geometry=this.geometry,Za.material=this.material,Za.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ja.copy(this.boundingSphere),Ja.applyMatrix4(n),t.ray.intersectsSphere(Ja)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Cr),tm.multiplyMatrices(n,Cr),Za.matrixWorld=tm,Za.raycast(t,Vc);for(let a=0,o=Vc.length;a<o;a++){let l=Vc[a];l.instanceId=r,l.object=this,e.push(l)}Vc.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Ti(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Je(new Float32Array(i*this.count),i,this.count,Sl,on));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},_s=new Oe,jx=new bt(.5,.5),Gc=new U,ai=class{constructor(t=new Nn,e=new Nn,n=new Nn,i=new Nn,r=new Nn,a=new Nn){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Sn,n=!1){let i=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],f=r[5],u=r[6],d=r[7],p=r[8],x=r[9],g=r[10],m=r[11],y=r[12],w=r[13],M=r[14],A=r[15];if(i[0].setComponents(c-a,d-h,m-p,A-y).normalize(),i[1].setComponents(c+a,d+h,m+p,A+y).normalize(),i[2].setComponents(c+o,d+f,m+x,A+w).normalize(),i[3].setComponents(c-o,d-f,m-x,A-w).normalize(),n)i[4].setComponents(l,u,g,M).normalize(),i[5].setComponents(c-l,d-u,m-g,A-M).normalize();else if(i[4].setComponents(c-l,d-u,m-g,A-M).normalize(),e===Sn)i[5].setComponents(c+l,d+u,m+g,A+M).normalize();else if(e===Ki)i[5].setComponents(l,u,g,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),_s.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),_s.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(_s)}intersectsSprite(t){_s.center.set(0,0,0);let e=jx.distanceTo(t.center);return _s.radius=.7071067811865476+e,_s.applyMatrix4(t.matrixWorld),this.intersectsSphere(_s)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(Gc.x=i.normal.x>0?t.max.x:t.min.x,Gc.y=i.normal.y>0?t.max.y:t.min.y,Gc.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(Gc)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},nm=new ee,Mo=class s{constructor(){this.coordinateSystem=Sn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let i=0;i<e.length;i++){let r=e[i];nm.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[i]===void 0&&(n[i]=new ai),n[i].setFromProjectionMatrix(nm,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let i=0;i<t._count;i++)e[i]===void 0&&(e[i]=new ai),e[i].copy(n[i]);return this._count=t._count,this}clone(){return new s().copy(this)}};function Lf(s,t){return s-t}function Qx(s,t){return s.z-t.z}function t_(s,t){return t.z-s.z}var qf=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(t,e,n,i){let r=this.pool,a=this.list;this.index>=r.length&&r.push({start:-1,count:-1,z:-1,index:-1});let o=r[this.index];a.push(o),this.index++,o.start=t,o.count=e,o.z=n,o.index=i}reset(){this.list.length=0,this.index=0}},yn=new ee,e_=new Pt(1,1,1),n_=new ai,i_=new Mo,Hc=new ke,vs=new Oe,$a=new U,im=new U,s_=new U,Df=new qf,an=new xe,Wc=[];function r_(s,t,e=0){let n=t.itemSize;if(s.isInterleavedBufferAttribute||s.array.constructor!==t.array.constructor){let i=s.count;for(let r=0;r<i;r++)for(let a=0;a<n;a++)t.setComponent(r+e,a,s.getComponent(r,a))}else t.array.set(s.array,e*n);t.needsUpdate=!0}function ys(s,t){if(s.constructor!==t.constructor){let e=Math.min(s.length,t.length);for(let n=0;n<e;n++)t[n]=s[n]}else{let e=Math.min(s.length,t.length);t.set(new s.constructor(s.buffer,0,e))}}var So=class extends xe{constructor(t,e,n=e*2,i){super(new te,i),this.isBatchedMesh=!0,this.perObjectFrustumCulled=!0,this.sortObjects=!0,this.boundingBox=null,this.boundingSphere=null,this.customSort=null,this._instanceInfo=[],this._geometryInfo=[],this._availableInstanceIds=[],this._availableGeometryIds=[],this._nextIndexStart=0,this._nextVertexStart=0,this._geometryCount=0,this._visibilityChanged=!0,this._geometryInitialized=!1,this._maxInstanceCount=t,this._maxVertexCount=e,this._maxIndexCount=n,this._multiDrawCounts=new Int32Array(t),this._multiDrawStarts=new Int32Array(t),this._multiDrawCount=0,this._multiDrawBytesPerElement=1,this._matricesTexture=null,this._indirectTexture=null,this._colorsTexture=null,this._initMatricesTexture(),this._initIndirectTexture()}get maxInstanceCount(){return this._maxInstanceCount}get instanceCount(){return this._instanceInfo.length-this._availableInstanceIds.length}get unusedVertexCount(){return this._maxVertexCount-this._nextVertexStart}get unusedIndexCount(){return this._maxIndexCount-this._nextIndexStart}_initMatricesTexture(){let t=Math.sqrt(this._maxInstanceCount*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4),n=new Je(e,t,t,ln,on);this._matricesTexture=n}_initIndirectTexture(){let t=Math.sqrt(this._maxInstanceCount);t=Math.ceil(t);let e=new Uint32Array(t*t),n=new Je(e,t,t,Sa,Pn);this._indirectTexture=n}_initColorsTexture(){let t=Math.sqrt(this._maxInstanceCount);t=Math.ceil(t);let e=new Float32Array(t*t*4).fill(1),n=new Je(e,t,t,ln,on);n.colorSpace=oe.workingColorSpace,this._colorsTexture=n}_initializeGeometry(t){let e=this.geometry,n=this._maxVertexCount,i=this._maxIndexCount;if(this._geometryInitialized===!1){for(let r in t.attributes){let a=t.getAttribute(r),{array:o,itemSize:l,normalized:c}=a,h=new o.constructor(n*l),f=new fe(h,l,c);e.setAttribute(r,f)}if(t.getIndex()!==null){let r=n>65535?new Uint32Array(i):new Uint16Array(i);e.setIndex(new fe(r,1))}this._geometryInitialized=!0}}_validateGeometry(t){let e=this.geometry;if(!!t.getIndex()!=!!e.getIndex())throw new Error('THREE.BatchedMesh: All geometries must consistently have "index".');for(let n in e.attributes){if(!t.hasAttribute(n))throw new Error(`THREE.BatchedMesh: Added geometry missing "${n}". All geometries must have consistent attributes.`);let i=t.getAttribute(n),r=e.getAttribute(n);if(i.itemSize!==r.itemSize||i.normalized!==r.normalized)throw new Error("THREE.BatchedMesh: All attributes must have a consistent itemSize and normalized value.")}}validateInstanceId(t){let e=this._instanceInfo;if(t<0||t>=e.length||e[t].active===!1)throw new Error(`THREE.BatchedMesh: Invalid instanceId ${t}. Instance is either out of range or has been deleted.`)}validateGeometryId(t){let e=this._geometryInfo;if(t<0||t>=e.length||e[t].active===!1)throw new Error(`THREE.BatchedMesh: Invalid geometryId ${t}. Geometry is either out of range or has been deleted.`)}setCustomSort(t){return this.customSort=t,this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ke);let t=this.boundingBox,e=this._instanceInfo;t.makeEmpty();for(let n=0,i=e.length;n<i;n++){if(e[n].active===!1)continue;let r=e[n].geometryIndex;this.getMatrixAt(n,yn),this.getBoundingBoxAt(r,Hc).applyMatrix4(yn),t.union(Hc)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Oe);let t=this.boundingSphere,e=this._instanceInfo;t.makeEmpty();for(let n=0,i=e.length;n<i;n++){if(e[n].active===!1)continue;let r=e[n].geometryIndex;this.getMatrixAt(n,yn),this.getBoundingSphereAt(r,vs).applyMatrix4(yn),t.union(vs)}}addInstance(t){if(this._instanceInfo.length>=this.maxInstanceCount&&this._availableInstanceIds.length===0)throw new Error("THREE.BatchedMesh: Maximum item count reached.");let n={visible:!0,active:!0,geometryIndex:t},i=null;this._availableInstanceIds.length>0?(this._availableInstanceIds.sort(Lf),i=this._availableInstanceIds.shift(),this._instanceInfo[i]=n):(i=this._instanceInfo.length,this._instanceInfo.push(n));let r=this._matricesTexture;yn.identity().toArray(r.image.data,i*16),r.needsUpdate=!0;let a=this._colorsTexture;return a&&(e_.toArray(a.image.data,i*4),a.needsUpdate=!0),this._visibilityChanged=!0,i}addGeometry(t,e=-1,n=-1){this._initializeGeometry(t),this._validateGeometry(t);let i={vertexStart:-1,vertexCount:-1,reservedVertexCount:-1,indexStart:-1,indexCount:-1,reservedIndexCount:-1,start:-1,count:-1,boundingBox:null,boundingSphere:null,active:!0},r=this._geometryInfo;i.vertexStart=this._nextVertexStart,i.reservedVertexCount=e===-1?t.getAttribute("position").count:e;let a=t.getIndex();if(a!==null&&(i.indexStart=this._nextIndexStart,i.reservedIndexCount=n===-1?a.count:n),i.indexStart!==-1&&i.indexStart+i.reservedIndexCount>this._maxIndexCount||i.vertexStart+i.reservedVertexCount>this._maxVertexCount)throw new Error("THREE.BatchedMesh: Reserved space request exceeds the maximum buffer size.");let l;return this._availableGeometryIds.length>0?(this._availableGeometryIds.sort(Lf),l=this._availableGeometryIds.shift(),r[l]=i):(l=this._geometryCount,this._geometryCount++,r.push(i)),this.setGeometryAt(l,t),this._nextIndexStart=i.indexStart+i.reservedIndexCount,this._nextVertexStart=i.vertexStart+i.reservedVertexCount,l}setGeometryAt(t,e){if(t>=this._geometryCount)throw new Error("THREE.BatchedMesh: Maximum geometry count reached.");this._validateGeometry(e);let n=this.geometry,i=n.getIndex()!==null,r=n.getIndex(),a=e.getIndex(),o=this._geometryInfo[t];if(i&&a.count>o.reservedIndexCount||e.attributes.position.count>o.reservedVertexCount)throw new Error("THREE.BatchedMesh: Reserved space not large enough for provided geometry.");let l=o.vertexStart,c=o.reservedVertexCount;o.vertexCount=e.getAttribute("position").count;for(let h in n.attributes){let f=e.getAttribute(h),u=n.getAttribute(h);r_(f,u,l);let d=f.itemSize;for(let p=f.count,x=c;p<x;p++){let g=l+p;for(let m=0;m<d;m++)u.setComponent(g,m,0)}u.needsUpdate=!0,u.addUpdateRange(l*d,c*d)}if(i){let h=o.indexStart,f=o.reservedIndexCount;o.indexCount=e.getIndex().count;for(let u=0;u<a.count;u++)r.setX(h+u,l+a.getX(u));for(let u=a.count,d=f;u<d;u++)r.setX(h+u,l);r.needsUpdate=!0,r.addUpdateRange(h,o.reservedIndexCount)}return o.start=i?o.indexStart:o.vertexStart,o.count=i?o.indexCount:o.vertexCount,o.boundingBox=null,e.boundingBox!==null&&(o.boundingBox=e.boundingBox.clone()),o.boundingSphere=null,e.boundingSphere!==null&&(o.boundingSphere=e.boundingSphere.clone()),this._visibilityChanged=!0,t}deleteGeometry(t){let e=this._geometryInfo;if(t>=e.length||e[t].active===!1)return this;let n=this._instanceInfo;for(let i=0,r=n.length;i<r;i++)n[i].active&&n[i].geometryIndex===t&&this.deleteInstance(i);return e[t].active=!1,this._availableGeometryIds.push(t),this._visibilityChanged=!0,this}deleteInstance(t){return this.validateInstanceId(t),this._instanceInfo[t].active=!1,this._availableInstanceIds.push(t),this._visibilityChanged=!0,this}optimize(){let t=0,e=0,n=this._geometryInfo,i=n.map((a,o)=>o).sort((a,o)=>n[a].vertexStart-n[o].vertexStart),r=this.geometry;for(let a=0,o=n.length;a<o;a++){let l=i[a],c=n[l];if(c.active!==!1){if(r.index!==null){if(c.indexStart!==e){let{indexStart:h,vertexStart:f,reservedIndexCount:u}=c,d=r.index,p=d.array,x=t-f;for(let g=h;g<h+u;g++)p[g]=p[g]+x;d.array.copyWithin(e,h,h+u),d.addUpdateRange(e,u),d.needsUpdate=!0,c.indexStart=e}e+=c.reservedIndexCount}if(c.vertexStart!==t){let{vertexStart:h,reservedVertexCount:f}=c,u=r.attributes;for(let d in u){let p=u[d],{array:x,itemSize:g}=p;x.copyWithin(t*g,h*g,(h+f)*g),p.addUpdateRange(t*g,f*g),p.needsUpdate=!0}c.vertexStart=t}t+=c.reservedVertexCount,c.start=r.index?c.indexStart:c.vertexStart}}return this._nextIndexStart=e,this._nextVertexStart=t,this._visibilityChanged=!0,this}getBoundingBoxAt(t,e){if(t>=this._geometryCount)return null;let n=this.geometry,i=this._geometryInfo[t];if(i.boundingBox===null){let r=new ke,a=n.index,o=n.attributes.position;for(let l=i.start,c=i.start+i.count;l<c;l++){let h=l;a&&(h=a.getX(h)),r.expandByPoint($a.fromBufferAttribute(o,h))}i.boundingBox=r}return e.copy(i.boundingBox),e}getBoundingSphereAt(t,e){if(t>=this._geometryCount)return null;let n=this.geometry,i=this._geometryInfo[t];if(i.boundingSphere===null){let r=new Oe;this.getBoundingBoxAt(t,Hc),Hc.getCenter(r.center);let a=n.index,o=n.attributes.position,l=0;for(let c=i.start,h=i.start+i.count;c<h;c++){let f=c;a&&(f=a.getX(f)),$a.fromBufferAttribute(o,f),l=Math.max(l,r.center.distanceToSquared($a))}r.radius=Math.sqrt(l),i.boundingSphere=r}return e.copy(i.boundingSphere),e}setMatrixAt(t,e){this.validateInstanceId(t);let n=this._matricesTexture,i=this._matricesTexture.image.data;return e.toArray(i,t*16),n.needsUpdate=!0,this}getMatrixAt(t,e){return this.validateInstanceId(t),e.fromArray(this._matricesTexture.image.data,t*16)}setColorAt(t,e){return this.validateInstanceId(t),this._colorsTexture===null&&this._initColorsTexture(),e.toArray(this._colorsTexture.image.data,t*4),this._colorsTexture.needsUpdate=!0,this}getColorAt(t,e){return this.validateInstanceId(t),this._colorsTexture===null?e.isVector4?e.set(1,1,1,1):e.setRGB(1,1,1):e.fromArray(this._colorsTexture.image.data,t*4)}setVisibleAt(t,e){return this.validateInstanceId(t),this._instanceInfo[t].visible===e?this:(this._instanceInfo[t].visible=e,this._visibilityChanged=!0,this)}getVisibleAt(t){return this.validateInstanceId(t),this._instanceInfo[t].visible}setGeometryIdAt(t,e){return this.validateInstanceId(t),this.validateGeometryId(e),this._instanceInfo[t].geometryIndex=e,this._visibilityChanged=!0,this}getGeometryIdAt(t){return this.validateInstanceId(t),this._instanceInfo[t].geometryIndex}getGeometryRangeAt(t,e={}){this.validateGeometryId(t);let n=this._geometryInfo[t];return e.vertexStart=n.vertexStart,e.vertexCount=n.vertexCount,e.reservedVertexCount=n.reservedVertexCount,e.indexStart=n.indexStart,e.indexCount=n.indexCount,e.reservedIndexCount=n.reservedIndexCount,e.start=n.start,e.count=n.count,e}setInstanceCount(t){let e=this._availableInstanceIds,n=this._instanceInfo;for(e.sort(Lf);e[e.length-1]===n.length-1;)n.pop(),e.pop();if(t<n.length)throw new Error(`THREE.BatchedMesh: Instance ids outside the range ${t} are being used. Cannot shrink instance count.`);let i=new Int32Array(t),r=new Int32Array(t);ys(this._multiDrawCounts,i),ys(this._multiDrawStarts,r),this._multiDrawCounts=i,this._multiDrawStarts=r,this._maxInstanceCount=t;let a=this._indirectTexture,o=this._matricesTexture,l=this._colorsTexture;a.dispose(),this._initIndirectTexture(),ys(a.image.data,this._indirectTexture.image.data),o.dispose(),this._initMatricesTexture(),ys(o.image.data,this._matricesTexture.image.data),l&&(l.dispose(),this._initColorsTexture(),ys(l.image.data,this._colorsTexture.image.data))}setGeometrySize(t,e){let n=[...this._geometryInfo].filter(o=>o.active);if(Math.max(...n.map(o=>o.vertexStart+o.reservedVertexCount))>t)throw new Error(`THREE.BatchedMesh: Geometry vertex values are being used outside the range ${e}. Cannot shrink further.`);if(this.geometry.index&&Math.max(...n.map(l=>l.indexStart+l.reservedIndexCount))>e)throw new Error(`THREE.BatchedMesh: Geometry index values are being used outside the range ${e}. Cannot shrink further.`);let r=this.geometry;r.dispose(),this._maxVertexCount=t,this._maxIndexCount=e,this._geometryInitialized&&(this._geometryInitialized=!1,this.geometry=new te,this._initializeGeometry(r));let a=this.geometry;r.index&&ys(r.index.array,a.index.array);for(let o in r.attributes)ys(r.attributes[o].array,a.attributes[o].array)}raycast(t,e){let n=this._instanceInfo,i=this._geometryInfo,r=this.matrixWorld,a=this.geometry;an.material=this.material,an.geometry.index=a.index,an.geometry.attributes=a.attributes,an.geometry.boundingBox===null&&(an.geometry.boundingBox=new ke),an.geometry.boundingSphere===null&&(an.geometry.boundingSphere=new Oe);for(let o=0,l=n.length;o<l;o++){if(!n[o].visible||!n[o].active)continue;let c=n[o].geometryIndex,h=i[c];an.geometry.setDrawRange(h.start,h.count),this.getMatrixAt(o,an.matrixWorld).premultiply(r),this.getBoundingBoxAt(c,an.geometry.boundingBox),this.getBoundingSphereAt(c,an.geometry.boundingSphere),an.raycast(t,Wc);for(let f=0,u=Wc.length;f<u;f++){let d=Wc[f];d.object=this,d.batchId=o,e.push(d)}Wc.length=0}an.material=null,an.geometry.index=null,an.geometry.attributes={},an.geometry.setDrawRange(0,1/0)}copy(t){return super.copy(t),this.geometry=t.geometry.clone(),this.perObjectFrustumCulled=t.perObjectFrustumCulled,this.sortObjects=t.sortObjects,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this._geometryInfo=t._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox!==null?e.boundingBox.clone():null,boundingSphere:e.boundingSphere!==null?e.boundingSphere.clone():null})),this._instanceInfo=t._instanceInfo.map(e=>({...e})),this._availableInstanceIds=t._availableInstanceIds.slice(),this._availableGeometryIds=t._availableGeometryIds.slice(),this._nextIndexStart=t._nextIndexStart,this._nextVertexStart=t._nextVertexStart,this._geometryCount=t._geometryCount,this._maxInstanceCount=t._maxInstanceCount,this._maxVertexCount=t._maxVertexCount,this._maxIndexCount=t._maxIndexCount,this._geometryInitialized=t._geometryInitialized,this._multiDrawCounts=t._multiDrawCounts.slice(),this._multiDrawStarts=t._multiDrawStarts.slice(),this._multiDrawBytesPerElement=t._multiDrawBytesPerElement,this._indirectTexture=t._indirectTexture.clone(),this._indirectTexture.image.data=this._indirectTexture.image.data.slice(),this._matricesTexture=t._matricesTexture.clone(),this._matricesTexture.image.data=this._matricesTexture.image.data.slice(),this._colorsTexture!==null&&(this._colorsTexture=t._colorsTexture.clone(),this._colorsTexture.image.data=this._colorsTexture.image.data.slice()),this}dispose(){super.dispose(),this.geometry.dispose(),this._matricesTexture.dispose(),this._matricesTexture=null,this._indirectTexture.dispose(),this._indirectTexture=null,this._colorsTexture!==null&&(this._colorsTexture.dispose(),this._colorsTexture=null)}onBeforeRender(t,e,n,i,r){if(!this._visibilityChanged&&!this.perObjectFrustumCulled&&!this.sortObjects)return;let a=i.getIndex(),o=a===null?1:a.array.BYTES_PER_ELEMENT,l=1;r.wireframe&&(l=2,o=i.attributes.position.count>65535?4:2);let c=this._instanceInfo,h=this._multiDrawStarts,f=this._multiDrawCounts,u=this._geometryInfo,d=this.perObjectFrustumCulled,p=this._indirectTexture,x=p.image.data,g=n.isArrayCamera?i_:n_;d&&(n.isArrayCamera?g.setFromArrayCamera(n):(yn.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse).multiply(this.matrixWorld),g.setFromProjectionMatrix(yn,n.coordinateSystem,n.reversedDepth)));let m=0;if(this.sortObjects){yn.copy(this.matrixWorld).invert(),$a.setFromMatrixPosition(n.matrixWorld).applyMatrix4(yn),im.set(0,0,-1).transformDirection(n.matrixWorld).transformDirection(yn);for(let M=0,A=c.length;M<A;M++)if(c[M].visible&&c[M].active){let T=c[M].geometryIndex;this.getMatrixAt(M,yn),this.getBoundingSphereAt(T,vs).applyMatrix4(yn);let R=!1;if(d&&(R=!g.intersectsSphere(vs)),!R){let b=u[T],E=s_.subVectors(vs.center,$a).dot(im);Df.push(b.start,b.count,E,M)}}let y=Df.list,w=this.customSort;w===null?y.sort(r.transparent?t_:Qx):w.call(this,y,n);for(let M=0,A=y.length;M<A;M++){let T=y[M];h[m]=T.start*o*l,f[m]=T.count*l,x[m]=T.index,m++}Df.reset()}else for(let y=0,w=c.length;y<w;y++)if(c[y].visible&&c[y].active){let M=c[y].geometryIndex,A=!1;if(d&&(this.getMatrixAt(y,yn),this.getBoundingSphereAt(M,vs).applyMatrix4(yn),A=!g.intersectsSphere(vs)),!A){let T=u[M];h[m]=T.start*o*l,f[m]=T.count*l,x[m]=y,m++}}p.needsUpdate=!0,this._multiDrawCount=m,this._multiDrawBytesPerElement=o,this._visibilityChanged=!1}onBeforeShadow(t,e,n,i,r,a){this.onBeforeRender(t,null,i,r,a)}},Xe=class extends Be{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Pt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Mh=new U,Sh=new U,sm=new ee,Ka=new wi,Xc=new Oe,Nf=new U,rm=new U,Jn=class extends he{constructor(t=new te,e=new Xe){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let i=1,r=e.count;i<r;i++)Mh.fromBufferAttribute(e,i-1),Sh.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=Mh.distanceTo(Sh);t.setAttribute("lineDistance",new Ot(n,1))}else Nt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Xc.copy(n.boundingSphere),Xc.applyMatrix4(i),Xc.radius+=r,t.ray.intersectsSphere(Xc)===!1)return;sm.copy(i).invert(),Ka.copy(t.ray).applyMatrix4(sm);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){let d=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let x=d,g=p-1;x<g;x+=c){let m=h.getX(x),y=h.getX(x+1),w=qc(this,t,Ka,l,m,y,x);w&&e.push(w)}if(this.isLineLoop){let x=h.getX(p-1),g=h.getX(d),m=qc(this,t,Ka,l,x,g,p-1);m&&e.push(m)}}else{let d=Math.max(0,a.start),p=Math.min(u.count,a.start+a.count);for(let x=d,g=p-1;x<g;x+=c){let m=qc(this,t,Ka,l,x,x+1,x);m&&e.push(m)}if(this.isLineLoop){let x=qc(this,t,Ka,l,p-1,d,p-1);x&&e.push(x)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function qc(s,t,e,n,i,r,a){let o=s.geometry.attributes.position;if(Mh.fromBufferAttribute(o,i),Sh.fromBufferAttribute(o,r),e.distanceSqToSegment(Mh,Sh,Nf,rm)>n)return;Nf.applyMatrix4(s.matrixWorld);let c=t.ray.origin.distanceTo(Nf);if(!(c<t.near||c>t.far))return{distance:c,point:rm.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}var am=new U,om=new U,In=class extends Jn{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let i=0,r=e.count;i<r;i+=2)am.fromBufferAttribute(e,i),om.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+am.distanceTo(om);t.setAttribute("lineDistance",new Ot(n,1))}else Nt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},bo=class extends Jn{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}},es=class extends Be{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Pt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},lm=new ee,Yf=new wi,Yc=new Oe,Zc=new U,ns=class extends he{constructor(t=new te,e=new es){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Yc.copy(n.boundingSphere),Yc.applyMatrix4(i),Yc.radius+=r,t.ray.intersectsSphere(Yc)===!1)return;lm.copy(i).invert(),Yf.copy(t.ray).applyMatrix4(lm);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,f=n.attributes.position;if(c!==null){let u=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let p=u,x=d;p<x;p++){let g=c.getX(p);Zc.fromBufferAttribute(f,g),cm(Zc,g,l,i,t,e,this)}}else{let u=Math.max(0,a.start),d=Math.min(f.count,a.start+a.count);for(let p=u,x=d;p<x;p++)Zc.fromBufferAttribute(f,p),cm(Zc,p,l,i,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function cm(s,t,e,n,i,r,a){let o=Yf.distanceSqToPoint(s);if(o<e){let l=new U;Yf.closestPointToPoint(s,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var wo=class extends Pe{constructor(t,e,n,i,r=Me,a=Me,o,l,c){super(t,e,n,i,r,a,o,l,c),this.isVideoTexture=!0,this.generateMipmaps=!1,this._requestVideoFrameCallbackId=0;let h=this;function f(){h.needsUpdate=!0,h._requestVideoFrameCallbackId=t.requestVideoFrameCallback(f)}"requestVideoFrameCallback"in t&&(this._requestVideoFrameCallbackId=t.requestVideoFrameCallback(f))}clone(){return new this.constructor(this.image).copy(this)}update(){let t=this.image;"requestVideoFrameCallback"in t===!1&&t.readyState>=t.HAVE_CURRENT_DATA&&(this.needsUpdate=!0)}dispose(){this._requestVideoFrameCallbackId!==0&&(this.source.data.cancelVideoFrameCallback(this._requestVideoFrameCallbackId),this._requestVideoFrameCallbackId=0),super.dispose()}},bh=class extends wo{constructor(t,e,n,i,r,a,o,l){super({},t,e,n,i,r,a,o,l),this.isVideoFrameTexture=!0}update(){}clone(){return new this.constructor().copy(this)}setFrame(t){this.image=t,this.needsUpdate=!0}},wh=class extends Pe{constructor(t,e){super({width:t,height:e}),this.isFramebufferTexture=!0,this.magFilter=Ie,this.minFilter=Ie,this.generateMipmaps=!1,this.needsUpdate=!0}},Os=class extends Pe{constructor(t,e,n,i,r,a,o,l,c,h,f,u){super(null,a,o,l,c,h,i,r,f,u),this.isCompressedTexture=!0,this.image={width:e,height:n},this.mipmaps=t,this.flipY=!1,this.generateMipmaps=!1}},Th=class extends Os{constructor(t,e,n,i,r,a){super(t,e,n,r,a),this.isCompressedArrayTexture=!0,this.image.depth=i,this.wrapR=pn,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}},Ah=class extends Os{constructor(t,e,n){super(void 0,t[0].width,t[0].height,e,n,ti),this.isCompressedCubeTexture=!0,this.isCubeTexture=!0,this.image=t}},is=class extends Pe{constructor(t=[],e=ti,n,i,r,a,o,l,c,h){super(t,e,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Zr=class extends Pe{constructor(t,e,n,i,r,a,o,l,c){super(t,e,n,i,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Eh=class extends Pe{constructor(t,e,n,i,r,a,o,l,c){super(t,e,n,i,r,a,o,l,c),this.isHTMLTexture=!0,this.generateMipmaps=!1,this.needsUpdate=!0;let h=t?t.parentNode:null;h!==null&&"requestPaint"in h&&(h.onpaint=()=>{this.needsUpdate=!0},h.requestPaint())}dispose(){let t=this.image?this.image.parentNode:null;t!==null&&"onpaint"in t&&(t.onpaint=null),super.dispose()}},Ai=class extends Pe{constructor(t,e,n=Pn,i,r,a,o=Ie,l=Ie,c,h=Zn,f=1){if(h!==Zn&&h!==Di)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:t,height:e,depth:f};super(u,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Un(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},To=class extends Ai{constructor(t,e=Pn,n=ti,i,r,a=Ie,o=Ie,l,c=Zn){let h={width:t,height:t,depth:1},f=[h,h,h,h,h,h];super(t,t,e,n,i,r,a,o,l,c),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Jr=class extends Pe{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},$n=class s extends te{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};let o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],f=[],u=0,d=0;p("z","y","x",-1,-1,n,e,t,a,r,0),p("z","y","x",1,-1,n,e,-t,a,r,1),p("x","z","y",1,1,t,n,e,i,a,2),p("x","z","y",1,-1,t,n,-e,i,a,3),p("x","y","z",1,-1,t,e,n,i,r,4),p("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new Ot(c,3)),this.setAttribute("normal",new Ot(h,3)),this.setAttribute("uv",new Ot(f,2));function p(x,g,m,y,w,M,A,T,R,b,E){let I=M/R,N=A/b,B=M/2,G=A/2,k=T/2,K=R+1,j=b+1,at=0,gt=0,Q=new U;for(let tt=0;tt<j;tt++){let ct=tt*N-G;for(let wt=0;wt<K;wt++){let Mt=wt*I-B;Q[x]=Mt*y,Q[g]=ct*w,Q[m]=k,c.push(Q.x,Q.y,Q.z),Q[x]=0,Q[g]=0,Q[m]=T>0?1:-1,h.push(Q.x,Q.y,Q.z),f.push(wt/R),f.push(1-tt/b),at+=1}}for(let tt=0;tt<b;tt++)for(let ct=0;ct<R;ct++){let wt=u+ct+K*tt,Mt=u+ct+K*(tt+1),_t=u+(ct+1)+K*(tt+1),Gt=u+(ct+1)+K*tt;l.push(wt,Mt,Gt),l.push(Mt,_t,Gt),gt+=6}o.addGroup(d,gt,E),d+=gt,u+=at}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Ao=class s extends te{constructor(t=1,e=1,n=4,i=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:i,heightSegments:r},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),i=Math.max(3,Math.floor(i)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],h=e/2,f=Math.PI/2*t,u=e,d=2*f+u,p=n*2+r,x=i+1,g=new U,m=new U;for(let y=0;y<=p;y++){let w=0,M=0,A=0,T=0;if(y<=n){let E=y/n,I=E*Math.PI/2;M=-h-t*Math.cos(I),A=t*Math.sin(I),T=-t*Math.cos(I),w=E*f}else if(y<=n+r){let E=(y-n)/r;M=-h+E*e,A=t,T=0,w=f+E*u}else{let E=(y-n-r)/n,I=E*Math.PI/2;M=h+t*Math.sin(I),A=t*Math.cos(I),T=t*Math.sin(I),w=f+u+E*f}let R=Math.max(0,Math.min(1,w/d)),b=0;y===0?b=.5/i:y===p&&(b=-.5/i);for(let E=0;E<=i;E++){let I=E/i,N=I*Math.PI*2,B=Math.sin(N),G=Math.cos(N);m.x=-A*G,m.y=M,m.z=A*B,o.push(m.x,m.y,m.z),g.set(-A*G,T,A*B),g.normalize(),l.push(g.x,g.y,g.z),c.push(I+b,R)}if(y>0){let E=(y-1)*x;for(let I=0;I<i;I++){let N=E+I,B=E+I+1,G=y*x+I,k=y*x+I+1;a.push(N,B,G),a.push(B,k,G)}}}this.setIndex(a),this.setAttribute("position",new Ot(o,3)),this.setAttribute("normal",new Ot(l,3)),this.setAttribute("uv",new Ot(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},Eo=class s extends te{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);let r=[],a=[],o=[],l=[],c=new U,h=new bt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let f=0,u=3;f<=e;f++,u+=3){let d=n+f/e*i;c.x=t*Math.cos(d),c.y=t*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[u]/t+1)/2,h.y=(a[u+1]/t+1)/2,l.push(h.x,h.y)}for(let f=1;f<=e;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new Ot(a,3)),this.setAttribute("normal",new Ot(o,3)),this.setAttribute("uv",new Ot(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.segments,t.thetaStart,t.thetaLength)}},$r=class s extends te{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;i=Math.floor(i),r=Math.floor(r);let h=[],f=[],u=[],d=[],p=0,x=[],g=n/2,m=0;y(),a===!1&&(t>0&&w(!0),e>0&&w(!1)),this.setIndex(h),this.setAttribute("position",new Ot(f,3)),this.setAttribute("normal",new Ot(u,3)),this.setAttribute("uv",new Ot(d,2));function y(){let M=new U,A=new U,T=0,R=(e-t)/n;for(let b=0;b<=r;b++){let E=[],I=b/r,N=I*(e-t)+t;for(let B=0;B<=i;B++){let G=B/i,k=G*l+o,K=Math.sin(k),j=Math.cos(k);A.x=N*K,A.y=-I*n+g,A.z=N*j,f.push(A.x,A.y,A.z),M.set(K,R,j).normalize(),u.push(M.x,M.y,M.z),d.push(G,1-I),E.push(p++)}x.push(E)}for(let b=0;b<i;b++)for(let E=0;E<r;E++){let I=x[E][b],N=x[E+1][b],B=x[E+1][b+1],G=x[E][b+1];(t>0||E!==0)&&(h.push(I,N,G),T+=3),(e>0||E!==r-1)&&(h.push(N,B,G),T+=3)}c.addGroup(m,T,0),m+=T}function w(M){let A=p,T=new bt,R=new U,b=0,E=M===!0?t:e,I=M===!0?1:-1;for(let B=1;B<=i;B++)f.push(0,g*I,0),u.push(0,I,0),d.push(.5,.5),p++;let N=p;for(let B=0;B<=i;B++){let k=B/i*l+o,K=Math.cos(k),j=Math.sin(k);R.x=E*j,R.y=g*I,R.z=E*K,f.push(R.x,R.y,R.z),u.push(0,I,0),T.x=K*.5+.5,T.y=j*.5*I+.5,d.push(T.x,T.y),p++}for(let B=0;B<i;B++){let G=A+B,k=N+B;M===!0?h.push(k,k+1,G):h.push(k+1,k,G),b+=3}c.addGroup(m,b,M===!0?1:2),m+=b}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Kr=class s extends $r{constructor(t=1,e=1,n=32,i=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,i,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new s(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ei=class s extends te{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};let r=[],a=[];o(i),c(n),h(),this.setAttribute("position",new Ot(r,3)),this.setAttribute("normal",new Ot(r.slice(),3)),this.setAttribute("uv",new Ot(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function o(y){let w=new U,M=new U,A=new U;for(let T=0;T<e.length;T+=3)d(e[T+0],w),d(e[T+1],M),d(e[T+2],A),l(w,M,A,y)}function l(y,w,M,A){let T=A+1,R=[];for(let b=0;b<=T;b++){R[b]=[];let E=y.clone().lerp(M,b/T),I=w.clone().lerp(M,b/T),N=T-b;for(let B=0;B<=N;B++)B===0&&b===T?R[b][B]=E:R[b][B]=E.clone().lerp(I,B/N)}for(let b=0;b<T;b++)for(let E=0;E<2*(T-b)-1;E++){let I=Math.floor(E/2);E%2===0?(u(R[b][I+1]),u(R[b+1][I]),u(R[b][I])):(u(R[b][I+1]),u(R[b+1][I+1]),u(R[b+1][I]))}}function c(y){let w=new U;for(let M=0;M<r.length;M+=3)w.x=r[M+0],w.y=r[M+1],w.z=r[M+2],w.normalize().multiplyScalar(y),r[M+0]=w.x,r[M+1]=w.y,r[M+2]=w.z}function h(){let y=new U;for(let w=0;w<r.length;w+=3){y.x=r[w+0],y.y=r[w+1],y.z=r[w+2];let M=g(y)/2/Math.PI+.5,A=m(y)/Math.PI+.5;a.push(M,1-A)}p(),f()}function f(){for(let y=0;y<a.length;y+=6){let w=a[y+0],M=a[y+2],A=a[y+4],T=Math.max(w,M,A),R=Math.min(w,M,A);T>.9&&R<.1&&(w<.2&&(a[y+0]+=1),M<.2&&(a[y+2]+=1),A<.2&&(a[y+4]+=1))}}function u(y){r.push(y.x,y.y,y.z)}function d(y,w){let M=y*3;w.x=t[M+0],w.y=t[M+1],w.z=t[M+2]}function p(){let y=new U,w=new U,M=new U,A=new U,T=new bt,R=new bt,b=new bt;for(let E=0,I=0;E<r.length;E+=9,I+=6){y.set(r[E+0],r[E+1],r[E+2]),w.set(r[E+3],r[E+4],r[E+5]),M.set(r[E+6],r[E+7],r[E+8]),T.set(a[I+0],a[I+1]),R.set(a[I+2],a[I+3]),b.set(a[I+4],a[I+5]),A.copy(y).add(w).add(M).divideScalar(3);let N=g(A);x(T,I+0,y,N),x(R,I+2,w,N),x(b,I+4,M,N)}}function x(y,w,M,A){A<0&&y.x===1&&(a[w]=y.x-1),M.x===0&&M.z===0&&(a[w]=A/2/Math.PI+.5)}function g(y){return Math.atan2(y.z,-y.x)}function m(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.vertices,t.indices,t.radius,t.detail)}},Co=class s extends Ei{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,i=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}},Jc=new U,$c=new U,Uf=new U,Kc=new qn,Ro=class extends te{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){let i=Math.pow(10,4),r=Math.cos(Es*e),a=t.getIndex(),o=t.getAttribute("position"),l=a?a.count:o.count,c=[0,0,0],h=["a","b","c"],f=new Array(3),u={},d=[];for(let p=0;p<l;p+=3){a?(c[0]=a.getX(p),c[1]=a.getX(p+1),c[2]=a.getX(p+2)):(c[0]=p,c[1]=p+1,c[2]=p+2);let{a:x,b:g,c:m}=Kc;if(x.fromBufferAttribute(o,c[0]),g.fromBufferAttribute(o,c[1]),m.fromBufferAttribute(o,c[2]),Kc.getNormal(Uf),f[0]=`${Math.round(x.x*i)},${Math.round(x.y*i)},${Math.round(x.z*i)}`,f[1]=`${Math.round(g.x*i)},${Math.round(g.y*i)},${Math.round(g.z*i)}`,f[2]=`${Math.round(m.x*i)},${Math.round(m.y*i)},${Math.round(m.z*i)}`,!(f[0]===f[1]||f[1]===f[2]||f[2]===f[0]))for(let y=0;y<3;y++){let w=(y+1)%3,M=f[y],A=f[w],T=Kc[h[y]],R=Kc[h[w]],b=`${M}_${A}`,E=`${A}_${M}`;E in u&&u[E]?(Uf.dot(u[E].normal)<=r&&(d.push(T.x,T.y,T.z),d.push(R.x,R.y,R.z)),u[E]=null):b in u||(u[b]={index0:c[y],index1:c[w],normal:Uf.clone()})}}for(let p in u)if(u[p]){let{index0:x,index1:g}=u[p];Jc.fromBufferAttribute(o,x),$c.fromBufferAttribute(o,g),d.push(Jc.x,Jc.y,Jc.z),d.push($c.x,$c.y,$c.z)}this.setAttribute("position",new Ot(d,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}},wn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Nt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,i=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(i),e.push(r),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),i=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(r-1);let h=n[i],u=n[i+1]-h,d=(a-h)/u;return(i+d)/(r-1)}getTangent(t,e){let i=t-1e-4,r=t+1e-4;i<0&&(i=0),r>1&&(r=1);let a=this.getPoint(i),o=this.getPoint(r),l=e||(a.isVector2?new bt:new U);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new U,i=[],r=[],a=[],o=new U,l=new ee;for(let d=0;d<=t;d++){let p=d/t;i[d]=this.getTangentAt(p,new U)}r[0]=new U,a[0]=new U;let c=Number.MAX_VALUE,h=Math.abs(i[0].x),f=Math.abs(i[0].y),u=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),f<=c&&(c=f,n.set(0,1,0)),u<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(i[d-1],i[d]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(ne(i[d-1].dot(i[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(o,p))}a[d].crossVectors(i[d],r[d])}if(e===!0){let d=Math.acos(ne(r[0].dot(r[t]),-1,1));d/=t,i[0].dot(o.crossVectors(r[0],r[t]))>0&&(d=-d);for(let p=1;p<=t;p++)r[p].applyMatrix4(l.makeRotationAxis(i[p],d*p)),a[p].crossVectors(i[p],r[p])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},Bs=class extends wn{constructor(t=0,e=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new bt){let n=e,i=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),f=Math.sin(this.aRotation),u=l-this.aX,d=c-this.aY;l=u*h-d*f+this.aX,c=u*f+d*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Io=class extends Bs{constructor(t,e,n,i,r,a){super(t,e,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Hd(){let s=0,t=0,e=0,n=0;function i(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){i(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,f){let u=(a-r)/c-(o-r)/(c+h)+(o-a)/h,d=(o-a)/h-(l-a)/(h+f)+(l-o)/f;u*=h,d*=h,i(a,o,u,d)},calc:function(r){let a=r*r,o=a*r;return s+t*r+e*a+n*o}}}var hm=new U,um=new U,Ff=new Hd,Of=new Hd,Bf=new Hd,Po=class extends wn{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new U){let n=e,i=this.points,r=i.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%r]:(um.subVectors(i[0],i[1]).add(i[0]),c=um);let f=i[o%r],u=i[(o+1)%r];if(this.closed||o+2<r?h=i[(o+2)%r]:(hm.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=hm),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(f),d),x=Math.pow(f.distanceToSquared(u),d),g=Math.pow(u.distanceToSquared(h),d);x<1e-4&&(x=1),p<1e-4&&(p=x),g<1e-4&&(g=x),Ff.initNonuniformCatmullRom(c.x,f.x,u.x,h.x,p,x,g),Of.initNonuniformCatmullRom(c.y,f.y,u.y,h.y,p,x,g),Bf.initNonuniformCatmullRom(c.z,f.z,u.z,h.z,p,x,g)}else this.curveType==="catmullrom"&&(Ff.initCatmullRom(c.x,f.x,u.x,h.x,this.tension),Of.initCatmullRom(c.y,f.y,u.y,h.y,this.tension),Bf.initCatmullRom(c.z,f.z,u.z,h.z,this.tension));return n.set(Ff.calc(l),Of.calc(l),Bf.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new U().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function fm(s,t,e,n,i){let r=(n-t)*.5,a=(i-e)*.5,o=s*s,l=s*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*s+e}function a_(s,t){let e=1-s;return e*e*t}function o_(s,t){return 2*(1-s)*s*t}function l_(s,t){return s*s*t}function io(s,t,e,n){return a_(s,t)+o_(s,e)+l_(s,n)}function c_(s,t){let e=1-s;return e*e*e*t}function h_(s,t){let e=1-s;return 3*e*e*s*t}function u_(s,t){return 3*(1-s)*s*s*t}function f_(s,t){return s*s*s*t}function so(s,t,e,n,i){return c_(s,t)+h_(s,e)+u_(s,n)+f_(s,i)}var jr=class extends wn{constructor(t=new bt,e=new bt,n=new bt,i=new bt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new bt){let n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(so(t,i.x,r.x,a.x,o.x),so(t,i.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Lo=class extends wn{constructor(t=new U,e=new U,n=new U,i=new U){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new U){let n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(so(t,i.x,r.x,a.x,o.x),so(t,i.y,r.y,a.y,o.y),so(t,i.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Qr=class extends wn{constructor(t=new bt,e=new bt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new bt){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new bt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Do=class extends wn{constructor(t=new U,e=new U){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new U){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new U){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ta=class extends wn{constructor(t=new bt,e=new bt,n=new bt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new bt){let n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(io(t,i.x,r.x,a.x),io(t,i.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ea=class extends wn{constructor(t=new U,e=new U,n=new U){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new U){let n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(io(t,i.x,r.x,a.x),io(t,i.y,r.y,a.y),io(t,i.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},na=class extends wn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new bt){let n=e,i=this.points,r=(i.length-1)*t,a=Math.floor(r),o=r-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],f=i[a>i.length-3?i.length-1:a+2];return n.set(fm(o,l.x,c.x,h.x,f.x),fm(o,l.y,c.y,h.y,f.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new bt().fromArray(i))}return this}},Ch=Object.freeze({__proto__:null,ArcCurve:Io,CatmullRomCurve3:Po,CubicBezierCurve:jr,CubicBezierCurve3:Lo,EllipseCurve:Bs,LineCurve:Qr,LineCurve3:Do,QuadraticBezierCurve:ta,QuadraticBezierCurve3:ea,SplineCurve:na}),No=class extends wn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Ch[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),i=this.getCurveLengths(),r=0;for(;r<i.length;){if(i[r]>=n){let a=i[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let i=0,r=this.curves;i<r.length;i++){let a=r[i],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let i=t.curves[e];this.curves.push(new Ch[i.type]().fromJSON(i))}return this}},ss=class extends No{constructor(t){super(),this.type="Path",this.currentPoint=new bt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new Qr(this.currentPoint.clone(),new bt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){let r=new ta(this.currentPoint.clone(),new bt(t,e),new bt(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,r,a){let o=new jr(this.currentPoint.clone(),new bt(t,e),new bt(n,i),new bt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new na(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,i,r,a),this}absarc(t,e,n,i,r,a){return this.absellipse(t,e,n,n,i,r,a),this}ellipse(t,e,n,i,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,i,r,a,o,l),this}absellipse(t,e,n,i,r,a,o,l){let c=new Bs(t,e,n,i,r,a,o,l);if(this.curves.length>0){let f=c.getPoint(0);f.equals(this.currentPoint)||this.lineTo(f.x,f.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},rs=class extends ss{constructor(t){super(t),this.uuid=Rn(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,i=this.holes.length;n<i;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let i=t.holes[e];this.holes.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let i=this.holes[e];t.holes.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let i=t.holes[e];this.holes.push(new ss().fromJSON(i))}return this}};function d_(s,t,e=2){let n=t&&t.length,i=n?t[0]*e:s.length,r=H0(s,0,i,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=__(s,t,r,e)),s.length>80*e){o=s[0],l=s[1];let h=o,f=l;for(let u=e;u<i;u+=e){let d=s[u],p=s[u+1];d<o&&(o=d),p<l&&(l=p),d>h&&(h=d),p>f&&(f=p)}c=Math.max(h-o,f-l),c=c!==0?32767/c:0}return Uo(r,a,e,o,l,c,0),a}function H0(s,t,e,n,i){let r;if(i===R_(s,t,e,n)>0)for(let a=t;a<e;a+=n)r=dm(a/n|0,s[a],s[a+1],r);else for(let a=e-n;a>=t;a-=n)r=dm(a/n|0,s[a],s[a+1],r);return r&&ia(r,r.next)&&(Oo(r),r=r.next),r}function zs(s,t){if(!s)return s;t||(t=s);let e=s,n;do if(n=!1,!e.steiner&&(ia(e,e.next)||Ee(e.prev,e,e.next)===0)){if(Oo(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Uo(s,t,e,n,i,r,a){if(!s)return;!a&&r&&b_(s,n,i,r);let o=s;for(;s.prev!==s.next;){let l=s.prev,c=s.next;if(r?m_(s,n,i,r):p_(s)){t.push(l.i,s.i,c.i),Oo(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=g_(zs(s),t),Uo(s,t,e,n,i,r,2)):a===2&&x_(s,t,e,n,i,r):Uo(zs(s),t,e,n,i,r,1);break}}}function p_(s){let t=s.prev,e=s,n=s.next;if(Ee(t,e,n)>=0)return!1;let i=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=Math.min(i,r,a),f=Math.min(o,l,c),u=Math.max(i,r,a),d=Math.max(o,l,c),p=n.next;for(;p!==t;){if(p.x>=h&&p.x<=u&&p.y>=f&&p.y<=d&&Qa(i,o,r,l,a,c,p.x,p.y)&&Ee(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function m_(s,t,e,n){let i=s.prev,r=s,a=s.next;if(Ee(i,r,a)>=0)return!1;let o=i.x,l=r.x,c=a.x,h=i.y,f=r.y,u=a.y,d=Math.min(o,l,c),p=Math.min(h,f,u),x=Math.max(o,l,c),g=Math.max(h,f,u),m=Zf(d,p,t,e,n),y=Zf(x,g,t,e,n),w=s.prevZ,M=s.nextZ;for(;w&&w.z>=m&&M&&M.z<=y;){if(w.x>=d&&w.x<=x&&w.y>=p&&w.y<=g&&w!==i&&w!==a&&Qa(o,h,l,f,c,u,w.x,w.y)&&Ee(w.prev,w,w.next)>=0||(w=w.prevZ,M.x>=d&&M.x<=x&&M.y>=p&&M.y<=g&&M!==i&&M!==a&&Qa(o,h,l,f,c,u,M.x,M.y)&&Ee(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;w&&w.z>=m;){if(w.x>=d&&w.x<=x&&w.y>=p&&w.y<=g&&w!==i&&w!==a&&Qa(o,h,l,f,c,u,w.x,w.y)&&Ee(w.prev,w,w.next)>=0)return!1;w=w.prevZ}for(;M&&M.z<=y;){if(M.x>=d&&M.x<=x&&M.y>=p&&M.y<=g&&M!==i&&M!==a&&Qa(o,h,l,f,c,u,M.x,M.y)&&Ee(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function g_(s,t){let e=s;do{let n=e.prev,i=e.next.next;!ia(n,i)&&X0(n,e,e.next,i)&&Fo(n,i)&&Fo(i,n)&&(t.push(n.i,e.i,i.i),Oo(e),Oo(e.next),e=s=i),e=e.next}while(e!==s);return zs(e)}function x_(s,t,e,n,i,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&A_(a,o)){let l=q0(a,o);a=zs(a,a.next),l=zs(l,l.next),Uo(a,t,e,n,i,r,0),Uo(l,t,e,n,i,r,0);return}o=o.next}a=a.next}while(a!==s)}function __(s,t,e,n){let i=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*n,l=r<a-1?t[r+1]*n:s.length,c=H0(s,o,l,n,!1);c===c.next&&(c.steiner=!0),i.push(T_(c))}i.sort(v_);for(let r=0;r<i.length;r++)e=y_(i[r],e);return e}function v_(s,t){let e=s.x-t.x;if(e===0&&(e=s.y-t.y,e===0)){let n=(s.next.y-s.y)/(s.next.x-s.x),i=(t.next.y-t.y)/(t.next.x-t.x);e=n-i}return e}function y_(s,t){let e=M_(s,t);if(!e)return t;let n=q0(e,s);return zs(n,n.next),zs(e,e.next)}function M_(s,t){let e=t,n=s.x,i=s.y,r=-1/0,a;if(ia(s,e))return e;do{if(ia(s,e.next))return e.next;if(i<=e.y&&i>=e.next.y&&e.next.y!==e.y){let f=e.x+(i-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(f<=n&&f>r&&(r=f,a=e.x<e.next.x?e:e.next,f===n))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;e=a;do{if(n>=e.x&&e.x>=l&&n!==e.x&&W0(i<c?n:r,i,l,c,i<c?r:n,i,e.x,e.y)){let f=Math.abs(i-e.y)/(n-e.x);Fo(e,s)&&(f<h||f===h&&(e.x>a.x||e.x===a.x&&S_(a,e)))&&(a=e,h=f)}e=e.next}while(e!==o);return a}function S_(s,t){return Ee(s.prev,s,t.prev)<0&&Ee(t.next,s,s.next)<0}function b_(s,t,e,n){let i=s;do i.z===0&&(i.z=Zf(i.x,i.y,t,e,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,w_(i)}function w_(s){let t,e=1;do{let n=s,i;s=null;let r=null;for(t=0;n;){t++;let a=n,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(i=n,n=n.nextZ,o--):(i=a,a=a.nextZ,l--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;n=a}r.nextZ=null,e*=2}while(t>1);return s}function Zf(s,t,e,n,i){return s=(s-e)*i|0,t=(t-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function T_(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function W0(s,t,e,n,i,r,a,o){return(i-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(i-a)*(n-o)}function Qa(s,t,e,n,i,r,a,o){return!(s===a&&t===o)&&W0(s,t,e,n,i,r,a,o)}function A_(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!E_(s,t)&&(Fo(s,t)&&Fo(t,s)&&C_(s,t)&&(Ee(s.prev,s,t.prev)||Ee(s,t.prev,t))||ia(s,t)&&Ee(s.prev,s,s.next)>0&&Ee(t.prev,t,t.next)>0)}function Ee(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function ia(s,t){return s.x===t.x&&s.y===t.y}function X0(s,t,e,n){let i=Qc(Ee(s,t,e)),r=Qc(Ee(s,t,n)),a=Qc(Ee(e,n,s)),o=Qc(Ee(e,n,t));return!!(i!==r&&a!==o||i===0&&jc(s,e,t)||r===0&&jc(s,n,t)||a===0&&jc(e,s,n)||o===0&&jc(e,t,n))}function jc(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function Qc(s){return s>0?1:s<0?-1:0}function E_(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&X0(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function Fo(s,t){return Ee(s.prev,s,s.next)<0?Ee(s,t,s.next)>=0&&Ee(s,s.prev,t)>=0:Ee(s,t,s.prev)<0||Ee(s,s.next,t)<0}function C_(s,t){let e=s,n=!1,i=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&i<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==s);return n}function q0(s,t){let e=Jf(s.i,s.x,s.y),n=Jf(t.i,t.x,t.y),i=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=i,i.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function dm(s,t,e,n){let i=Jf(s,t,e);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function Oo(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function Jf(s,t,e){return{i:s,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function R_(s,t,e,n){let i=0;for(let r=t,a=e-n;r<e;r+=n)i+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return i}var $f=class{static triangulate(t,e,n=2){return d_(t,e,n)}},Fn=class s{static area(t){let e=t.length,n=0;for(let i=e-1,r=0;r<e;i=r++)n+=t[i].x*t[r].y-t[r].x*t[i].y;return n*.5}static isClockWise(t){return s.area(t)<0}static triangulateShape(t,e){let n=[],i=[],r=[];pm(t),mm(n,t);let a=t.length;e.forEach(pm);for(let l=0;l<e.length;l++)i.push(a),a+=e[l].length,mm(n,e[l]);let o=$f.triangulate(n,i);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function pm(s){let t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function mm(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}var Bo=class s extends te{constructor(t=new rs([new bt(.5,.5),new bt(-.5,.5),new bt(-.5,-.5),new bt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,i=[],r=[];for(let o=0,l=t.length;o<l;o++){let c=t[o];a(c)}this.setAttribute("position",new Ot(i,3)),this.setAttribute("uv",new Ot(r,2)),this.computeVertexNormals();function a(o){let l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,f=e.depth!==void 0?e.depth:1,u=e.bevelEnabled!==void 0?e.bevelEnabled:!0,d=e.bevelThickness!==void 0?e.bevelThickness:.2,p=e.bevelSize!==void 0?e.bevelSize:d-.1,x=e.bevelOffset!==void 0?e.bevelOffset:0,g=e.bevelSegments!==void 0?e.bevelSegments:3,m=e.extrudePath,y=e.UVGenerator!==void 0?e.UVGenerator:I_,w,M=!1,A,T,R,b;if(m){w=m.getSpacedPoints(h),M=!0,u=!1;let X=m.isCatmullRomCurve3?m.closed:!1;A=m.computeFrenetFrames(h,X),T=new U,R=new U,b=new U}u||(g=0,d=0,p=0,x=0);let E=o.extractPoints(c),I=E.shape,N=E.holes;if(!Fn.isClockWise(I)){I=I.reverse();for(let X=0,W=N.length;X<W;X++){let Z=N[X];Fn.isClockWise(Z)&&(N[X]=Z.reverse())}}function G(X){let Z=10000000000000001e-36,H=X[0];for(let ht=1;ht<=X.length;ht++){let dt=ht%X.length,it=X[dt],ot=it.x-H.x,z=it.y-H.y,v=ot*ot+z*z,D=Math.max(Math.abs(it.x),Math.abs(it.y),Math.abs(H.x),Math.abs(H.y)),F=Z*D*D;if(v<=F){X.splice(dt,1),ht--;continue}H=it}}G(I),N.forEach(G);let k=N.length,K=I;for(let X=0;X<k;X++){let W=N[X];I=I.concat(W)}function j(X,W,Z){return W||Jt("ExtrudeGeometry: vec does not exist"),X.clone().addScaledVector(W,Z)}let at=I.length;function gt(X,W,Z){let H,ht,dt,it=X.x-W.x,ot=X.y-W.y,z=Z.x-X.x,v=Z.y-X.y,D=it*it+ot*ot,F=it*v-ot*z;if(Math.abs(F)>Number.EPSILON){let S=Math.sqrt(D),_=Math.sqrt(z*z+v*v),L=W.x-ot/S,P=W.y+it/S,O=Z.x-v/_,$=Z.y+z/_,nt=((O-L)*v-($-P)*z)/(it*v-ot*z);H=L+it*nt-X.x,ht=P+ot*nt-X.y;let Y=H*H+ht*ht;if(Y<=2)return new bt(H,ht);dt=Math.sqrt(Y/2)}else{let S=!1;it>Number.EPSILON?z>Number.EPSILON&&(S=!0):it<-Number.EPSILON?z<-Number.EPSILON&&(S=!0):Math.sign(ot)===Math.sign(v)&&(S=!0),S?(H=-ot,ht=it,dt=Math.sqrt(D)):(H=it,ht=ot,dt=Math.sqrt(D/2))}return new bt(H/dt,ht/dt)}let Q=[];for(let X=0,W=K.length,Z=W-1,H=X+1;X<W;X++,Z++,H++)Z===W&&(Z=0),H===W&&(H=0),Q[X]=gt(K[X],K[Z],K[H]);let tt=[],ct,wt=Q.concat();for(let X=0,W=k;X<W;X++){let Z=N[X];ct=[];for(let H=0,ht=Z.length,dt=ht-1,it=H+1;H<ht;H++,dt++,it++)dt===ht&&(dt=0),it===ht&&(it=0),ct[H]=gt(Z[H],Z[dt],Z[it]);tt.push(ct),wt=wt.concat(ct)}let Mt;if(g===0)Mt=Fn.triangulateShape(K,N);else{let X=[],W=[];for(let Z=0;Z<g;Z++){let H=Z/g,ht=d*Math.cos(H*Math.PI/2),dt=p*Math.sin(H*Math.PI/2)+x;for(let it=0,ot=K.length;it<ot;it++){let z=j(K[it],Q[it],dt);Tt(z.x,z.y,-ht),H===0&&X.push(z)}for(let it=0,ot=k;it<ot;it++){let z=N[it];ct=tt[it];let v=[];for(let D=0,F=z.length;D<F;D++){let S=j(z[D],ct[D],dt);Tt(S.x,S.y,-ht),H===0&&v.push(S)}H===0&&W.push(v)}}Mt=Fn.triangulateShape(X,W)}let _t=Mt.length,Gt=p+x;for(let X=0;X<at;X++){let W=u?j(I[X],wt[X],Gt):I[X];M?(R.copy(A.normals[0]).multiplyScalar(W.x),T.copy(A.binormals[0]).multiplyScalar(W.y),b.copy(w[0]).add(R).add(T),Tt(b.x,b.y,b.z)):Tt(W.x,W.y,0)}for(let X=1;X<=h;X++)for(let W=0;W<at;W++){let Z=u?j(I[W],wt[W],Gt):I[W];M?(R.copy(A.normals[X]).multiplyScalar(Z.x),T.copy(A.binormals[X]).multiplyScalar(Z.y),b.copy(w[X]).add(R).add(T),Tt(b.x,b.y,b.z)):Tt(Z.x,Z.y,f/h*X)}for(let X=g-1;X>=0;X--){let W=X/g,Z=d*Math.cos(W*Math.PI/2),H=p*Math.sin(W*Math.PI/2)+x;for(let ht=0,dt=K.length;ht<dt;ht++){let it=j(K[ht],Q[ht],H);Tt(it.x,it.y,f+Z)}for(let ht=0,dt=N.length;ht<dt;ht++){let it=N[ht];ct=tt[ht];for(let ot=0,z=it.length;ot<z;ot++){let v=j(it[ot],ct[ot],H);M?Tt(v.x,v.y+w[h-1].y,w[h-1].x+Z):Tt(v.x,v.y,f+Z)}}}Kt(),lt();function Kt(){let X=i.length/3;if(u){let W=0,Z=at*W;for(let H=0;H<_t;H++){let ht=Mt[H];Wt(ht[2]+Z,ht[1]+Z,ht[0]+Z)}W=h+g*2,Z=at*W;for(let H=0;H<_t;H++){let ht=Mt[H];Wt(ht[0]+Z,ht[1]+Z,ht[2]+Z)}}else{for(let W=0;W<_t;W++){let Z=Mt[W];Wt(Z[2],Z[1],Z[0])}for(let W=0;W<_t;W++){let Z=Mt[W];Wt(Z[0]+at*h,Z[1]+at*h,Z[2]+at*h)}}n.addGroup(X,i.length/3-X,0)}function lt(){let X=i.length/3,W=0;xt(K,W),W+=K.length;for(let Z=0,H=N.length;Z<H;Z++){let ht=N[Z];xt(ht,W),W+=ht.length}n.addGroup(X,i.length/3-X,1)}function xt(X,W){let Z=X.length;for(;--Z>=0;){let H=Z,ht=Z-1;ht<0&&(ht=X.length-1);for(let dt=0,it=h+g*2;dt<it;dt++){let ot=at*dt,z=at*(dt+1),v=W+H+ot,D=W+ht+ot,F=W+ht+z,S=W+H+z;Ut(v,D,F,S)}}}function Tt(X,W,Z){l.push(X),l.push(W),l.push(Z)}function Wt(X,W,Z){jt(X),jt(W),jt(Z);let H=i.length/3,ht=y.generateTopUV(n,i,H-3,H-2,H-1);et(ht[0]),et(ht[1]),et(ht[2])}function Ut(X,W,Z,H){jt(X),jt(W),jt(H),jt(W),jt(Z),jt(H);let ht=i.length/3,dt=y.generateSideWallUV(n,i,ht-6,ht-3,ht-2,ht-1);et(dt[0]),et(dt[1]),et(dt[3]),et(dt[1]),et(dt[2]),et(dt[3])}function jt(X){i.push(l[X*3+0]),i.push(l[X*3+1]),i.push(l[X*3+2])}function et(X){r.push(X.x),r.push(X.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return P_(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,a=t.shapes.length;r<a;r++){let o=e[t.shapes[r]];n.push(o)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new Ch[i.type]().fromJSON(i)),new s(n,t.options)}},I_={generateTopUV:function(s,t,e,n,i){let r=t[e*3],a=t[e*3+1],o=t[n*3],l=t[n*3+1],c=t[i*3],h=t[i*3+1];return[new bt(r,a),new bt(o,l),new bt(c,h)]},generateSideWallUV:function(s,t,e,n,i,r){let a=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[n*3],h=t[n*3+1],f=t[n*3+2],u=t[i*3],d=t[i*3+1],p=t[i*3+2],x=t[r*3],g=t[r*3+1],m=t[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new bt(a,1-l),new bt(c,1-f),new bt(u,1-p),new bt(x,1-m)]:[new bt(o,1-l),new bt(h,1-f),new bt(d,1-p),new bt(g,1-m)]}};function P_(s,t,e){if(e.shapes=[],Array.isArray(s))for(let n=0,i=s.length;n<i;n++){let r=s[n];e.shapes.push(r.uuid)}else e.shapes.push(s.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var ks=class s extends Ei{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}},zo=class s extends te{constructor(t=[new bt(0,-.5),new bt(.5,0),new bt(0,.5)],e=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:i},e=Math.floor(e),i=ne(i,0,Math.PI*2);let r=[],a=[],o=[],l=[],c=[],h=1/e,f=new U,u=new bt,d=new U,p=new U,x=new U,g=0,m=0;for(let y=0;y<=t.length-1;y++)switch(y){case 0:g=t[y+1].x-t[y].x,m=t[y+1].y-t[y].y,d.x=m*1,d.y=-g,d.z=m*0,x.copy(d),d.normalize(),l.push(d.x,d.y,d.z);break;case t.length-1:l.push(x.x,x.y,x.z);break;default:g=t[y+1].x-t[y].x,m=t[y+1].y-t[y].y,d.x=m*1,d.y=-g,d.z=m*0,p.copy(d),d.x+=x.x,d.y+=x.y,d.z+=x.z,d.normalize(),l.push(d.x,d.y,d.z),x.copy(p)}for(let y=0;y<=e;y++){let w=n+y*h*i,M=Math.sin(w),A=Math.cos(w);for(let T=0;T<=t.length-1;T++){f.x=t[T].x*M,f.y=t[T].y,f.z=t[T].x*A,a.push(f.x,f.y,f.z),u.x=y/e,u.y=T/(t.length-1),o.push(u.x,u.y);let R=l[3*T+0]*M,b=l[3*T+1],E=l[3*T+0]*A;c.push(R,b,E)}}for(let y=0;y<e;y++)for(let w=0;w<t.length-1;w++){let M=w+y*t.length,A=M,T=M+t.length,R=M+t.length+1,b=M+1;r.push(A,T,b),r.push(R,b,T)}this.setIndex(r),this.setAttribute("position",new Ot(a,3)),this.setAttribute("uv",new Ot(o,2)),this.setAttribute("normal",new Ot(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.points,t.segments,t.phiStart,t.phiLength)}},sa=class s extends Ei{constructor(t=1,e=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}},Ci=class s extends te{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,f=t/o,u=e/l,d=[],p=[],x=[],g=[];for(let m=0;m<h;m++){let y=m*u-a;for(let w=0;w<c;w++){let M=w*f-r;p.push(M,-y,0),x.push(0,0,1),g.push(w/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let y=0;y<o;y++){let w=y+c*m,M=y+c*(m+1),A=y+1+c*(m+1),T=y+1+c*m;d.push(w,M,T),d.push(M,A,T)}this.setIndex(d),this.setAttribute("position",new Ot(p,3)),this.setAttribute("normal",new Ot(x,3)),this.setAttribute("uv",new Ot(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}},ko=class s extends te{constructor(t=.5,e=1,n=32,i=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:i,thetaStart:r,thetaLength:a},n=Math.max(3,n),i=Math.max(1,i);let o=[],l=[],c=[],h=[],f=t,u=(e-t)/i,d=new U,p=new bt;for(let x=0;x<=i;x++){for(let g=0;g<=n;g++){let m=r+g/n*a;d.x=f*Math.cos(m),d.y=f*Math.sin(m),l.push(d.x,d.y,d.z),c.push(0,0,1),p.x=(d.x/e+1)/2,p.y=(d.y/e+1)/2,h.push(p.x,p.y)}f+=u}for(let x=0;x<i;x++){let g=x*(n+1);for(let m=0;m<n;m++){let y=m+g,w=y,M=y+n+1,A=y+n+2,T=y+1;o.push(w,M,T),o.push(M,A,T)}}this.setIndex(o),this.setAttribute("position",new Ot(l,3)),this.setAttribute("normal",new Ot(c,3)),this.setAttribute("uv",new Ot(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},Vo=class s extends te{constructor(t=new rs([new bt(0,.5),new bt(-.5,-.5),new bt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let n=[],i=[],r=[],a=[],o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new Ot(i,3)),this.setAttribute("normal",new Ot(r,3)),this.setAttribute("uv",new Ot(a,2));function c(h){let f=i.length/3,u=h.extractPoints(e),d=u.shape,p=u.holes;Fn.isClockWise(d)===!1&&(d=d.reverse());for(let g=0,m=p.length;g<m;g++){let y=p[g];Fn.isClockWise(y)===!0&&(p[g]=y.reverse())}let x=Fn.triangulateShape(d,p);for(let g=0,m=p.length;g<m;g++){let y=p[g];d=d.concat(y)}for(let g=0,m=d.length;g<m;g++){let y=d[g];i.push(y.x,y.y,0),r.push(0,0,1),a.push(y.x,y.y)}for(let g=0,m=x.length;g<m;g++){let y=x[g],w=y[0]+f,M=y[1]+f,A=y[2]+f;n.push(w,M,A),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes;return L_(e,t)}static fromJSON(t,e){let n=[];for(let i=0,r=t.shapes.length;i<r;i++){let a=e[t.shapes[i]];n.push(a)}return new s(n,t.curveSegments)}};function L_(s,t){if(t.shapes=[],Array.isArray(s))for(let e=0,n=s.length;e<n;e++){let i=s[e];t.shapes.push(i.uuid)}else t.shapes.push(s.uuid);return t}var as=class s extends te{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],f=new U,u=new U,d=[],p=[],x=[],g=[];for(let m=0;m<=n;m++){let y=[],w=m/n,M=a+w*o,A=t*Math.cos(M),T=Math.sqrt(t*t-A*A),R=0;m===0&&a===0?R=.5/e:m===n&&l===Math.PI&&(R=-.5/e);for(let b=0;b<=e;b++){let E=b/e,I=i+E*r;f.x=-T*Math.cos(I),f.y=A,f.z=T*Math.sin(I),p.push(f.x,f.y,f.z),u.copy(f).normalize(),x.push(u.x,u.y,u.z),g.push(E+R,1-w),y.push(c++)}h.push(y)}for(let m=0;m<n;m++)for(let y=0;y<e;y++){let w=h[m][y+1],M=h[m][y],A=h[m+1][y],T=h[m+1][y+1];(m!==0||a>0)&&d.push(w,M,T),(m!==n-1||l<Math.PI)&&d.push(M,A,T)}this.setIndex(d),this.setAttribute("position",new Ot(p,3)),this.setAttribute("normal",new Ot(x,3)),this.setAttribute("uv",new Ot(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},Go=class s extends Ei{constructor(t=1,e=0){let n=[1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],i=[2,1,0,0,3,2,1,3,0,2,3,1];super(n,i,t,e),this.type="TetrahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}},Ri=class s extends te{constructor(t=1,e=.4,n=12,i=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),i=Math.floor(i);let l=[],c=[],h=[],f=[],u=new U,d=new U,p=new U;for(let x=0;x<=n;x++){let g=a+x/n*o;for(let m=0;m<=i;m++){let y=m/i*r;d.x=(t+e*Math.cos(g))*Math.cos(y),d.y=(t+e*Math.cos(g))*Math.sin(y),d.z=e*Math.sin(g),c.push(d.x,d.y,d.z),u.x=t*Math.cos(y),u.y=t*Math.sin(y),p.subVectors(d,u).normalize(),h.push(p.x,p.y,p.z),f.push(m/i),f.push(x/n)}}for(let x=1;x<=n;x++)for(let g=1;g<=i;g++){let m=(i+1)*x+g-1,y=(i+1)*(x-1)+g-1,w=(i+1)*(x-1)+g,M=(i+1)*x+g;l.push(m,y,M),l.push(y,w,M)}this.setIndex(l),this.setAttribute("position",new Ot(c,3)),this.setAttribute("normal",new Ot(h,3)),this.setAttribute("uv",new Ot(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},Ho=class s extends te{constructor(t=1,e=.4,n=64,i=8,r=2,a=3){super(),this.type="TorusKnotGeometry",this.parameters={radius:t,tube:e,tubularSegments:n,radialSegments:i,p:r,q:a},n=Math.floor(n),i=Math.floor(i);let o=[],l=[],c=[],h=[],f=new U,u=new U,d=new U,p=new U,x=new U,g=new U,m=new U;for(let w=0;w<=n;++w){let M=w/n*r*Math.PI*2;y(M,r,a,t,d),y(M+.01,r,a,t,p),g.subVectors(p,d),m.addVectors(p,d),x.crossVectors(g,m),m.crossVectors(x,g),x.normalize(),m.normalize();for(let A=0;A<=i;++A){let T=A/i*Math.PI*2,R=-e*Math.cos(T),b=e*Math.sin(T);f.x=d.x+(R*m.x+b*x.x),f.y=d.y+(R*m.y+b*x.y),f.z=d.z+(R*m.z+b*x.z),l.push(f.x,f.y,f.z),u.subVectors(f,d).normalize(),c.push(u.x,u.y,u.z),h.push(w/n),h.push(A/i)}}for(let w=1;w<=n;w++)for(let M=1;M<=i;M++){let A=(i+1)*(w-1)+(M-1),T=(i+1)*w+(M-1),R=(i+1)*w+M,b=(i+1)*(w-1)+M;o.push(A,T,b),o.push(T,R,b)}this.setIndex(o),this.setAttribute("position",new Ot(l,3)),this.setAttribute("normal",new Ot(c,3)),this.setAttribute("uv",new Ot(h,2));function y(w,M,A,T,R){let b=Math.cos(w),E=Math.sin(w),I=A/M*w,N=Math.cos(I);R.x=T*(2+N)*.5*b,R.y=T*(2+N)*E*.5,R.z=T*Math.sin(I)*.5}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.tube,t.tubularSegments,t.radialSegments,t.p,t.q)}},Wo=class s extends te{constructor(t=new ea(new U(-1,-1,0),new U(-1,1,0),new U(1,1,0)),e=64,n=1,i=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:i,closed:r};let a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new U,l=new U,c=new bt,h=new U,f=[],u=[],d=[],p=[];x(),this.setIndex(p),this.setAttribute("position",new Ot(f,3)),this.setAttribute("normal",new Ot(u,3)),this.setAttribute("uv",new Ot(d,2));function x(){for(let w=0;w<e;w++)g(w);g(r===!1?e:0),y(),m()}function g(w){h=t.getPointAt(w/e,h);let M=a.normals[w],A=a.binormals[w];for(let T=0;T<=i;T++){let R=T/i*Math.PI*2,b=Math.sin(R),E=-Math.cos(R);l.x=E*M.x+b*A.x,l.y=E*M.y+b*A.y,l.z=E*M.z+b*A.z,l.normalize(),u.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,f.push(o.x,o.y,o.z)}}function m(){for(let w=1;w<=e;w++)for(let M=1;M<=i;M++){let A=(i+1)*(w-1)+(M-1),T=(i+1)*w+(M-1),R=(i+1)*w+M,b=(i+1)*(w-1)+M;p.push(A,T,b),p.push(T,R,b)}}function y(){for(let w=0;w<=e;w++)for(let M=0;M<=i;M++)c.x=w/e,c.y=M/i,d.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new s(new Ch[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}},Xo=class extends te{constructor(t=null){if(super(),this.type="WireframeGeometry",this.parameters={geometry:t},t!==null){let e=[],n=new Set,i=new U,r=new U;if(t.index!==null){let a=t.attributes.position,o=t.index,l=t.groups;l.length===0&&(l=[{start:0,count:o.count,materialIndex:0}]);for(let c=0,h=l.length;c<h;++c){let f=l[c],u=f.start,d=f.count;for(let p=u,x=u+d;p<x;p+=3)for(let g=0;g<3;g++){let m=o.getX(p+g),y=o.getX(p+(g+1)%3);i.fromBufferAttribute(a,m),r.fromBufferAttribute(a,y),gm(i,r,n)===!0&&(e.push(i.x,i.y,i.z),e.push(r.x,r.y,r.z))}}}else{let a=t.attributes.position;for(let o=0,l=a.count/3;o<l;o++)for(let c=0;c<3;c++){let h=3*o+c,f=3*o+(c+1)%3;i.fromBufferAttribute(a,h),r.fromBufferAttribute(a,f),gm(i,r,n)===!0&&(e.push(i.x,i.y,i.z),e.push(r.x,r.y,r.z))}}this.setAttribute("position",new Ot(e,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}};function gm(s,t,e){let n=`${s.x},${s.y},${s.z}-${t.x},${t.y},${t.z}`,i=`${t.x},${t.y},${t.z}-${s.x},${s.y},${s.z}`;return e.has(n)===!0||e.has(i)===!0?!1:(e.add(n),e.add(i),!0)}var xm=Object.freeze({__proto__:null,BoxGeometry:$n,CapsuleGeometry:Ao,CircleGeometry:Eo,ConeGeometry:Kr,CylinderGeometry:$r,DodecahedronGeometry:Co,EdgesGeometry:Ro,ExtrudeGeometry:Bo,IcosahedronGeometry:ks,LatheGeometry:zo,OctahedronGeometry:sa,PlaneGeometry:Ci,PolyhedronGeometry:Ei,RingGeometry:ko,ShapeGeometry:Vo,SphereGeometry:as,TetrahedronGeometry:Go,TorusGeometry:Ri,TorusKnotGeometry:Ho,TubeGeometry:Wo,WireframeGeometry:Xo}),qo=class extends Be{constructor(t){super(),this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new Pt(0),this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.fog=t.fog,this}};function Qs(s){let t={};for(let e in s){t[e]={};for(let n in s[e]){let i=s[e][n];if(_m(i))i.isRenderTargetTexture?(Nt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone();else if(Array.isArray(i))if(_m(i[0])){let r=[];for(let a=0,o=i.length;a<o;a++)r[a]=i[a].clone();t[e][n]=r}else t[e][n]=i.slice();else t[e][n]=i}}return t}function cn(s){let t={};for(let e=0;e<s.length;e++){let n=Qs(s[e]);for(let i in n)t[i]=n[i]}return t}function _m(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function D_(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Wd(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:oe.workingColorSpace}var Xd={clone:Qs,merge:cn},N_=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,U_=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ne=class extends Be{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=N_,this.fragmentShader=U_,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Qs(t.uniforms),this.uniformsGroups=D_(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let i=t.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=e[i.value]||null;break;case"c":this.uniforms[n].value=new Pt().setHex(i.value);break;case"v2":this.uniforms[n].value=new bt().fromArray(i.value);break;case"v3":this.uniforms[n].value=new U().fromArray(i.value);break;case"v4":this.uniforms[n].value=new ge().fromArray(i.value);break;case"m3":this.uniforms[n].value=new ie().fromArray(i.value);break;case"m4":this.uniforms[n].value=new ee().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},ra=class extends Ne{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},aa=class extends Be{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Pt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Pt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ci,this.normalScale=new bt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new On,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Yo=class extends aa{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new bt(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return ne(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Pt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Pt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Pt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(t){this._retroreflectivity>0!=t>0&&this.version++,this._retroreflectivity=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.retroreflectivity=t.retroreflectivity,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}},Zo=class extends Be{constructor(t){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new Pt(16777215),this.specular=new Pt(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Pt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ci,this.normalScale=new bt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new On,this.combine=_a,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.specular.copy(t.specular),this.shininess=t.shininess,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Jo=class extends Be{constructor(t){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new Pt(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Pt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ci,this.normalScale=new bt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.gradientMap=t.gradientMap,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},$o=class extends Be{constructor(t){super(),this.isMeshNormalMaterial=!0,this.type="MeshNormalMaterial",this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ci,this.normalScale=new bt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.setValues(t)}copy(t){return super.copy(t),this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.flatShading=t.flatShading,this}},Ii=class extends Be{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Pt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Pt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ci,this.normalScale=new bt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new On,this.combine=_a,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},oa=class extends Be{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Ld,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},la=class extends Be{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},Ko=class extends Be{constructor(t){super(),this.isMeshMatcapMaterial=!0,this.defines={MATCAP:""},this.type="MeshMatcapMaterial",this.color=new Pt(16777215),this.matcap=null,this.map=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ci,this.normalScale=new bt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={MATCAP:""},this.color.copy(t.color),this.matcap=t.matcap,this.map=t.map,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.flatShading=t.flatShading,this.fog=t.fog,this}},jo=class extends Xe{constructor(t){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(t)}copy(t){return super.copy(t),this.scale=t.scale,this.dashSize=t.dashSize,this.gapSize=t.gapSize,this}};function Xn(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function ro(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}function Y0(s){function t(i,r){return s[i]-s[r]}let e=s.length,n=new Array(e);for(let i=0;i!==e;++i)n[i]=i;return n.sort(t),n}function Kf(s,t,e){let n=s.length,i=new s.constructor(n);for(let r=0,a=0;a!==n;++r){let o=e[r]*t;for(let l=0;l!==t;++l)i[a++]=s[o+l]}return i}function Z0(s,t,e,n){let i=1,r=s[0];for(;r!==void 0&&r[n]===void 0;)r=s[i++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(t.push(r.time),e.push(...a)),r=s[i++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(t.push(r.time),a.toArray(e,e.length)),r=s[i++];while(r!==void 0);else do a=r[n],a!==void 0&&(t.push(r.time),e.push(a)),r=s[i++];while(r!==void 0)}function F_(s,t,e,n,i=30){let r=s.clone();r.name=t;let a=[];for(let l=0;l<r.tracks.length;++l){let c=r.tracks[l],h=c.getValueSize(),f=[],u=[];for(let d=0;d<c.times.length;++d){let p=c.times[d]*i;if(!(p<e||p>=n)){f.push(c.times[d]);for(let x=0;x<h;++x)u.push(c.values[d*h+x])}}f.length!==0&&(c.times=Xn(f,c.times.constructor),c.values=Xn(u,c.values.constructor),a.push(c))}r.tracks=a;let o=1/0;for(let l=0;l<r.tracks.length;++l)o>r.tracks[l].times[0]&&(o=r.tracks[l].times[0]);for(let l=0;l<r.tracks.length;++l)r.tracks[l].shift(-1*o);return r.resetDuration(),r}function O_(s,t=0,e=s,n=30){n<=0&&(n=30);let i=e.tracks.length,r=t/n;for(let a=0;a<i;++a){let o=e.tracks[a],l=o.ValueTypeName;if(l==="bool"||l==="string")continue;let c=s.tracks.find(function(m){return m.name===o.name&&m.ValueTypeName===l});if(c===void 0)continue;let h=0,f=o.getValueSize();o.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline&&(h=f/3);let u=0,d=c.getValueSize();c.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline&&(u=d/3);let p=o.times.length-1,x;if(r<=o.times[0]){let m=h,y=f-h;x=o.values.slice(m,y)}else if(r>=o.times[p]){let m=p*f+h,y=m+f-h;x=o.values.slice(m,y)}else{let m=o.createInterpolant(),y=h,w=f-h;m.evaluate(r),x=m.resultBuffer.slice(y,w)}l==="quaternion"&&new We().fromArray(x).normalize().conjugate().toArray(x);let g=c.times.length;for(let m=0;m<g;++m){let y=m*d+u;if(l==="quaternion")We.multiplyQuaternionsFlat(c.values,y,x,0,c.values,y);else{let w=d-u*2;for(let M=0;M<w;++M)c.values[y+M]-=x[M]}}}return s.blendMode=Uu,s}var Rh=class{static convertArray(t,e){return Xn(t,e)}static isTypedArray(t){return N0(t)}static hasTangents(t){return ro(t)}static getKeyframeOrder(t){return Y0(t)}static sortedArray(t,e,n){return Kf(t,e,n)}static flattenJSON(t,e,n,i){Z0(t,e,n,i)}static subclip(t,e,n,i,r=30){return F_(t,e,n,i,r)}static makeClipAdditive(t,e=0,n=t,i=30){return O_(t,e,n,i)}},Pi=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],r=e[n-1];t:{e:{let a;n:{i:if(!(t<i)){for(let o=n+2;;){if(i===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=i,i=e[++n],t<i)break e}a=e.length;break n}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=e[--n-1],t>=r)break e}a=n,n=0;break n}break t}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(i=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=t*i;for(let a=0;a!==i;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Qo=class extends Pi{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Zi,endingEnd:Zi}}intervalChanged_(t,e,n){let i=this.parameterPositions,r=t-2,a=t+1,o=i[r],l=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case Ji:r=t,o=2*e-n;break;case Br:r=i.length-2,o=e+i[r]-i[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Ji:a=t,l=2*n-e;break;case Br:a=1,l=n+i[1]-i[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,f=this._offsetNext,u=this._weightPrev,d=this._weightNext,p=(n-e)/(i-e),x=p*p,g=x*p,m=-u*g+2*u*x-u*p,y=(1+u)*g+(-1.5-2*u)*x+(-.5+u)*p+1,w=(-1-d)*g+(1.5+d)*x+.5*p,M=d*g-d*x;for(let A=0;A!==o;++A)r[A]=m*a[h+A]+y*a[c+A]+w*a[l+A]+M*a[f+A];return r}},ca=class extends Pi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(i-e),f=1-h;for(let u=0;u!==o;++u)r[u]=a[c+u]*f+a[l+u]*h;return r}},tl=class extends Pi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},el=class extends Pi{interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,f=this.outTangents;if(!h||!f){let p=(n-e)/(i-e),x=1-p;for(let g=0;g!==o;++g)r[g]=a[c+g]*x+a[l+g]*p;return r}let u=o*2,d=t-1;for(let p=0;p!==o;++p){let x=a[c+p],g=a[l+p],m=d*u+p*2,y=f[m],w=f[m+1],M=t*u+p*2,A=h[M],T=h[M+1],R=z_(n,e,y,A,i);r[p]=J0(R,x,w,T,g)}return r}};function J0(s,t,e,n,i){let r=1-s;return r*r*r*t+3*r*r*s*e+3*r*s*s*n+s*s*s*i}function B_(s,t,e,n,i){let r=1-s;return 3*r*r*(e-t)+6*r*s*(n-e)+3*s*s*(i-n)}function z_(s,t,e,n,i){let r=(s-t)/(i-t);for(let a=0;a<8;a++){let o=J0(r,t,e,n,i)-s;if(Math.abs(o)<1e-10)break;let l=B_(r,t,e,n,i);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var mn=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Xn(e,this.TimeBufferType),this.values=Xn(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Xn(t.times,Array),values:Xn(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i),ro(t.settings)&&(n.settings={inTangents:Xn(t.settings.inTangents,Array),outTangents:Xn(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new tl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new ca(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Qo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new el(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Or:e=this.InterpolantFactoryMethodDiscrete;break;case po:e=this.InterpolantFactoryMethodLinear;break;case to:e=this.InterpolantFactoryMethodSmooth;break;case hh:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Nt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Or;case this.InterpolantFactoryMethodLinear:return po;case this.InterpolantFactoryMethodSmooth:return to;case this.InterpolantFactoryMethodBezier:return hh}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t;ro(this.settings)&&(vm(this.settings.inTangents,t),vm(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,i=n.length,r=0,a=i-1;for(;r!==i&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==i){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Jt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,r=n.length;r===0&&(Jt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){Jt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){Jt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(i!==void 0&&N0(i))for(let o=0,l=i.length;o!==l;++o){let c=i[o];if(isNaN(c)){Jt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===to,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(i)l=!0;else{let f=o*n,u=f-n,d=f+n;for(let p=0;p!==n;++p){let x=e[f+p];if(x!==e[u+p]||x!==e[d+p]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let f=o*n,u=a*n;for(let d=0;d!==n;++d)e[u+d]=e[f+d]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,ro(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function vm(s,t){for(let e=0,n=s.length;e!==n;e+=2)s[e]*=t}mn.prototype.ValueTypeName="";mn.prototype.TimeBufferType=Float32Array;mn.prototype.ValueBufferType=Float32Array;mn.prototype.DefaultInterpolation=po;var oi=class extends mn{constructor(t,e,n){super(t,e,n)}};oi.prototype.ValueTypeName="bool";oi.prototype.ValueBufferType=Array;oi.prototype.DefaultInterpolation=Or;oi.prototype.InterpolantFactoryMethodLinear=void 0;oi.prototype.InterpolantFactoryMethodSmooth=void 0;var ha=class extends mn{constructor(t,e,n,i){super(t,e,n,i)}};ha.prototype.ValueTypeName="color";var Vs=class extends mn{constructor(t,e,n,i){super(t,e,n,i)}};Vs.prototype.ValueTypeName="number";var nl=class extends Pi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(i-e),c=t*o;for(let h=c+o;c!==h;c+=4)We.slerpFlat(r,0,a,c-o,a,c,l);return r}},Gs=class extends mn{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new nl(this.times,this.values,this.getValueSize(),t)}};Gs.prototype.ValueTypeName="quaternion";Gs.prototype.InterpolantFactoryMethodSmooth=void 0;var li=class extends mn{constructor(t,e,n){super(t,e,n)}};li.prototype.ValueTypeName="string";li.prototype.ValueBufferType=Array;li.prototype.DefaultInterpolation=Or;li.prototype.InterpolantFactoryMethodLinear=void 0;li.prototype.InterpolantFactoryMethodSmooth=void 0;var ua=class extends mn{constructor(t,e,n,i){super(t,e,n,i)}};ua.prototype.ValueTypeName="vector";var os=class{constructor(t="",e=-1,n=[],i=ec){this.name=t,this.tracks=n,this.duration=e,this.blendMode=i,this.uuid=Rn(),this.userData={},this.duration<0&&this.resetDuration()}static parse(t){let e=[],n=t.tracks,i=1/(t.fps||1);for(let a=0,o=n.length;a!==o;++a)e.push(V_(n[a]).scale(i));let r=new this(t.name,t.duration,e,t.blendMode);return r.uuid=t.uuid,r.userData=JSON.parse(t.userData||"{}"),r}static toJSON(t){let e=[],n=t.tracks,i={name:t.name,duration:t.duration,tracks:e,uuid:t.uuid,blendMode:t.blendMode,userData:JSON.stringify(t.userData)};for(let r=0,a=n.length;r!==a;++r)e.push(mn.toJSON(n[r]));return i}static CreateFromMorphTargetSequence(t,e,n,i){let r=e.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);let h=Y0(l);l=Kf(l,1,h),c=Kf(c,1,h),!i&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new Vs(".morphTargetInfluences["+e[o].name+"]",l,c).scale(1/n))}return new this(t,-1,a)}static findByName(t,e){let n=t;if(!Array.isArray(t)){let i=t;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===e)return n[i];return null}static CreateClipsFromMorphTargetSequences(t,e,n){let i={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=t.length;o<l;o++){let c=t[o],h=c.name.match(r);if(h&&h.length>1){let f=h[1],u=i[f];u||(i[f]=u=[]),u.push(c)}}let a=[];for(let o in i)a.push(this.CreateFromMorphTargetSequence(o,i[o],e,n));return a}resetDuration(){let t=this.tracks,e=0;for(let n=0,i=t.length;n!==i;++n){let r=this.tracks[n];e=Math.max(e,r.times[r.times.length-1])}return this.duration=e,this}trim(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].trim(0,this.duration);return this}validate(){let t=!0;for(let e=0;e<this.tracks.length;e++)t=t&&this.tracks[e].validate();return t}optimize(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].optimize();return this}clone(){let t=[];for(let n=0;n<this.tracks.length;n++)t.push(this.tracks[n].clone());let e=new this.constructor(this.name,this.duration,t,this.blendMode);return e.userData=JSON.parse(JSON.stringify(this.userData)),e}toJSON(){return this.constructor.toJSON(this)}};function k_(s){switch(s.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Vs;case"vector":case"vector2":case"vector3":case"vector4":return ua;case"color":return ha;case"quaternion":return Gs;case"bool":case"boolean":return oi;case"string":return li}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+s)}function V_(s){if(s.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let t=k_(s.type);if(s.times===void 0){let n=[],i=[];Z0(s.keys,n,i,"value"),s.times=n,s.values=i}let e;return t.parse!==void 0?e=t.parse(s):e=new t(s.name,s.times,s.values,s.interpolation),ro(s.settings)&&(e.settings={inTangents:Xn(s.settings.inTangents,Float32Array),outTangents:Xn(s.settings.outTangents,Float32Array)}),e}var Yn={enabled:!1,files:{},add:function(s,t){this.enabled!==!1&&(ym(s)||(this.files[s]=t))},get:function(s){if(this.enabled!==!1&&!ym(s))return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};function ym(s){try{let t=s.slice(s.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}var fa=class{constructor(t,e,n){let i=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&i.onStart!==void 0&&i.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,i.onProgress!==void 0&&i.onProgress(h,a,o),a===o&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,f){return c.push(h,f),this},this.removeHandler=function(h){let f=c.indexOf(h);return f!==-1&&c.splice(f,2),this},this.getHandler=function(h){for(let f=0,u=c.length;f<u;f+=2){let d=c[f],p=c[f+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},qd=new fa,Ke=class{constructor(t){this.manager=t!==void 0?t:qd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,r){n.load(t,i,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};Ke.DEFAULT_MATERIAL_NAME="__DEFAULT";var Mi={},jf=class extends Error{constructor(t,e){super(t),this.response=e}},Bn=class extends Ke{constructor(t){super(t),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=Yn.get(`file:${t}`);if(r!==void 0){this.manager.itemStart(t),setTimeout(()=>{e&&e(r),this.manager.itemEnd(t)},0);return}if(Mi[t]!==void 0){Mi[t].push({onLoad:e,onProgress:n,onError:i});return}Mi[t]=[],Mi[t].push({onLoad:e,onProgress:n,onError:i});let a=new Request(t,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Nt("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=Mi[t],f=c.body.getReader(),u=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),d=u?parseInt(u):0,p=d!==0,x=0,g=new ReadableStream({start(m){y();function y(){f.read().then(({done:w,value:M})=>{if(w)m.close();else{x+=M.byteLength;let A=new ProgressEvent("progress",{lengthComputable:p,loaded:x,total:d});for(let T=0,R=h.length;T<R;T++){let b=h[T];b.onProgress&&b.onProgress(A)}m.enqueue(M),y()}},w=>{m.error(w)})}}});return new Response(g)}else throw new jf(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o==="")return c.text();{let f=/charset="?([^;"\s]*)"?/i.exec(o),u=f&&f[1]?f[1].toLowerCase():void 0,d=new TextDecoder(u);return c.arrayBuffer().then(p=>d.decode(p))}}}).then(c=>{Yn.add(`file:${t}`,c);let h=Mi[t];delete Mi[t];for(let f=0,u=h.length;f<u;f++){let d=h[f];d.onLoad&&d.onLoad(c)}}).catch(c=>{let h=Mi[t];if(h===void 0)throw this.manager.itemError(t),c;delete Mi[t];for(let f=0,u=h.length;f<u;f++){let d=h[f];d.onError&&d.onError(c)}this.manager.itemError(t)}).finally(()=>{this.manager.itemEnd(t)}),this.manager.itemStart(t)}setResponseType(t){return this.responseType=t,this}setMimeType(t){return this.mimeType=t,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},Ih=class extends Ke{constructor(t){super(t)}load(t,e,n,i){let r=this,a=new Bn(this.manager);a.setPath(this.path),a.setRequestHeader(this.requestHeader),a.setWithCredentials(this.withCredentials),a.load(t,function(o){try{e(r.parse(JSON.parse(o)))}catch(l){i?i(l):Jt(l),r.manager.itemError(t)}},n,i)}parse(t){let e=[];for(let n=0;n<t.length;n++){let i=os.parse(t[n]);e.push(i)}return e}},Ph=class extends Ke{constructor(t){super(t)}load(t,e,n,i){let r=this,a=[],o=new Os,l=new Bn(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(r.withCredentials);let c=0;function h(f){l.load(t[f],function(u){let d=r.parse(u,!0);a[f]={width:d.width,height:d.height,format:d.format,mipmaps:d.mipmaps},c+=1,c===6&&(d.mipmapCount===1&&(o.minFilter=Me),o.image=a,o.format=d.format,o.needsUpdate=!0,e&&e(o))},n,i)}if(Array.isArray(t))for(let f=0,u=t.length;f<u;++f)h(f);else l.load(t,function(f){let u=r.parse(f,!0);if(u.isCubemap){let d=u.mipmaps.length/u.mipmapCount;for(let p=0;p<d;p++){a[p]={mipmaps:[]};for(let x=0;x<u.mipmapCount;x++)a[p].mipmaps.push(u.mipmaps[p*u.mipmapCount+x]),a[p].format=u.format,a[p].width=u.width,a[p].height=u.height}o.image=a}else o.image.width=u.width,o.image.height=u.height,o.mipmaps=u.mipmaps;u.mipmapCount===1&&(o.minFilter=Me),o.format=u.format,o.needsUpdate=!0,e&&e(o)},n,i);return o}},Rr=new WeakMap,ls=class extends Ke{constructor(t){super(t)}load(t,e,n,i){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,a=Yn.get(`image:${t}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(a),r.manager.itemEnd(t)},0);else{let f=Rr.get(a);f===void 0&&(f=[],Rr.set(a,f)),f.push({onLoad:e,onError:i})}return a}let o=Vr("img");function l(){h(),e&&e(this);let f=Rr.get(this)||[];for(let u=0;u<f.length;u++){let d=f[u];d.onLoad&&d.onLoad(this)}Rr.delete(this),r.manager.itemEnd(t)}function c(f){h(),i&&i(f),Yn.remove(`image:${t}`);let u=Rr.get(this)||[];for(let d=0;d<u.length;d++){let p=u[d];p.onError&&p.onError(f)}Rr.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Yn.add(`image:${t}`,o),r.manager.itemStart(t),o.src=t,o}},Lh=class extends Ke{constructor(t){super(t)}load(t,e,n,i){let r=new is;r.colorSpace=Ze;let a=new ls(this.manager);a.setCrossOrigin(this.crossOrigin),a.setPath(this.path);let o=0;function l(c){a.load(t[c],function(h){r.images[c]=h,o++,o===6&&(r.needsUpdate=!0,e&&e(r))},void 0,i)}for(let c=0;c<t.length;++c)l(c);return r}},Dh=class extends Ke{constructor(t){super(t)}load(t,e,n,i){let r=this,a=new Je,o=new Bn(this.manager);return o.setResponseType("arraybuffer"),o.setRequestHeader(this.requestHeader),o.setPath(this.path),o.setWithCredentials(r.withCredentials),o.load(t,function(l){let c;try{c=r.parse(l)}catch(h){i!==void 0?i(h):Jt(h);return}r._applyTexData(a,c),e&&e(a,c)},n,i),a}createDataTexture(t){let e=new Je;return this._applyTexData(e,this.parse(t)),e}_applyTexData(t,e){e.image!==void 0?t.image=e.image:e.data!==void 0&&(t.image.width=e.width,t.image.height=e.height,t.image.data=e.data),t.wrapS=e.wrapS!==void 0?e.wrapS:pn,t.wrapT=e.wrapT!==void 0?e.wrapT:pn,t.magFilter=e.magFilter!==void 0?e.magFilter:Me,t.minFilter=e.minFilter!==void 0?e.minFilter:Me,t.anisotropy=e.anisotropy!==void 0?e.anisotropy:1,e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.mipmaps!==void 0&&(t.mipmaps=e.mipmaps,t.minFilter=ei),e.mipmapCount===1&&(t.minFilter=Me),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),t.needsUpdate=!0}},da=class extends Ke{constructor(t){super(t)}load(t,e,n,i){let r=new Pe,a=new ls(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(t,function(o){r.image=o,r.needsUpdate=!0,e!==void 0&&e(r)},n,i),r}},Kn=class extends he{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Pt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},Hs=class extends Kn{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(he.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Pt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},zf=new ee,Mm=new U,Sm=new U,Ws=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new bt(512,512),this.mapType=gn,this.map=null,this.mapPass=null,this.matrix=new ee,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ai,this._frameExtents=new bt(1,1),this._viewportCount=1,this._viewports=[new ge(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;Mm.setFromMatrixPosition(t.matrixWorld),e.position.copy(Mm),Sm.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Sm),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,i){zf.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(zf,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=i?i.z/r.x:1,o=i?i.w/r.y:1,l=i?i.x/r.x:0,c=i?i.y/r.y:0;t.coordinateSystem===Ki||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(zf)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},th=new U,eh=new We,si=new U,Xs=class extends he{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ee,this.projectionMatrix=new ee,this.projectionMatrixInverse=new ee,this.coordinateSystem=Sn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(th,eh,si),si.x===1&&si.y===1&&si.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(th,eh,si.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){super.updateWorldMatrix(t,e,n),this.matrixWorld.decompose(th,eh,si),si.x===1&&si.y===1&&si.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(th,eh,si.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},qi=new U,bm=new bt,wm=new bt,Re=class extends Xs{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Rs*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Es*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Rs*2*Math.atan(Math.tan(Es*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){qi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(qi.x,qi.y).multiplyScalar(-t/qi.z),qi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(qi.x,qi.y).multiplyScalar(-t/qi.z)}getViewSize(t,e){return this.getViewBounds(t,bm,wm),e.subVectors(wm,bm)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Es*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Qf=class extends Ws{constructor(){super(new Re(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){let e=this.camera,n=Rs*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,r=t.distance||e.far;(n!==e.fov||i!==e.aspect||r!==e.far)&&(e.fov=n,e.aspect=i,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this.aspect=t.aspect,this}toJSON(){let t=super.toJSON();return t.focus=this.focus,t.aspect=this.aspect,t}},il=class extends Kn{constructor(t,e,n=0,i=Math.PI/3,r=0,a=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(he.DEFAULT_UP),this.updateMatrix(),this.target=new he,this.distance=n,this.angle=i,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new Qf}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.map=t.map,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.angle=this.angle,e.object.decay=this.decay,e.object.penumbra=this.penumbra,e.object.target=this.target.uuid,this.map&&this.map.isTexture&&(e.object.map=this.map.toJSON(t).uuid),e.object.shadow=this.shadow.toJSON(),e}},td=class extends Ws{constructor(){super(new Re(90,1,.5,500)),this.isPointLightShadow=!0}},sl=class extends Kn{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new td}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},cs=class extends Xs{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},ed=class extends Ws{constructor(){super(new cs(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},qs=class extends Kn{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(he.DEFAULT_UP),this.updateMatrix(),this.target=new he,this.shadow=new ed}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}},rl=class extends Kn{constructor(t,e){super(t,e),this.isAmbientLight=!0,this.type="AmbientLight"}},al=class extends Kn{constructor(t,e,n=10,i=10){super(t,e),this.isRectAreaLight=!0,this.type="RectAreaLight",this.width=n,this.height=i}get power(){return this.intensity*this.width*this.height*Math.PI}set power(t){this.intensity=t/(this.width*this.height*Math.PI)}copy(t){return super.copy(t),this.width=t.width,this.height=t.height,this}toJSON(t){let e=super.toJSON(t);return e.object.width=this.width,e.object.height=this.height,e}},pa=class{constructor(){this.isSphericalHarmonics3=!0,this.coefficients=[];for(let t=0;t<9;t++)this.coefficients.push(new U)}set(t){for(let e=0;e<9;e++)this.coefficients[e].copy(t[e]);return this}zero(){for(let t=0;t<9;t++)this.coefficients[t].set(0,0,0);return this}getAt(t,e){let n=t.x,i=t.y,r=t.z,a=this.coefficients;return e.copy(a[0]).multiplyScalar(.282095),e.addScaledVector(a[1],.488603*i),e.addScaledVector(a[2],.488603*r),e.addScaledVector(a[3],.488603*n),e.addScaledVector(a[4],1.092548*(n*i)),e.addScaledVector(a[5],1.092548*(i*r)),e.addScaledVector(a[6],.315392*(3*r*r-1)),e.addScaledVector(a[7],1.092548*(n*r)),e.addScaledVector(a[8],.546274*(n*n-i*i)),e}getIrradianceAt(t,e){let n=t.x,i=t.y,r=t.z,a=this.coefficients;return e.copy(a[0]).multiplyScalar(.886227),e.addScaledVector(a[1],2*.511664*i),e.addScaledVector(a[2],2*.511664*r),e.addScaledVector(a[3],2*.511664*n),e.addScaledVector(a[4],2*.429043*n*i),e.addScaledVector(a[5],2*.429043*i*r),e.addScaledVector(a[6],.743125*r*r-.247708),e.addScaledVector(a[7],2*.429043*n*r),e.addScaledVector(a[8],.429043*(n*n-i*i)),e}add(t){for(let e=0;e<9;e++)this.coefficients[e].add(t.coefficients[e]);return this}addScaledSH(t,e){for(let n=0;n<9;n++)this.coefficients[n].addScaledVector(t.coefficients[n],e);return this}scale(t){for(let e=0;e<9;e++)this.coefficients[e].multiplyScalar(t);return this}lerp(t,e){for(let n=0;n<9;n++)this.coefficients[n].lerp(t.coefficients[n],e);return this}equals(t){for(let e=0;e<9;e++)if(!this.coefficients[e].equals(t.coefficients[e]))return!1;return!0}copy(t){return this.set(t.coefficients)}clone(){return new this.constructor().copy(this)}fromArray(t,e=0){let n=this.coefficients;for(let i=0;i<9;i++)n[i].fromArray(t,e+i*3);return this}toArray(t=[],e=0){let n=this.coefficients;for(let i=0;i<9;i++)n[i].toArray(t,e+i*3);return t}static getBasisAt(t,e){let n=t.x,i=t.y,r=t.z;e[0]=.282095,e[1]=.488603*i,e[2]=.488603*r,e[3]=.488603*n,e[4]=1.092548*n*i,e[5]=1.092548*i*r,e[6]=.315392*(3*r*r-1),e[7]=1.092548*n*r,e[8]=.546274*(n*n-i*i)}},ol=class extends Kn{constructor(t=new pa,e=1){super(void 0,e),this.isLightProbe=!0,this.sh=t}copy(t){return super.copy(t),this.sh.copy(t.sh),this}toJSON(t){let e=super.toJSON(t);return e.object.sh=this.sh.toArray(),e}},Tm={},ll=class s extends Ke{constructor(t){super(t),this.textures={}}load(t,e,n,i){let r=this,a=new Bn(r.manager);a.setPath(r.path),a.setRequestHeader(r.requestHeader),a.setWithCredentials(r.withCredentials),a.load(t,function(o){try{e(r.parse(JSON.parse(o)))}catch(l){i?i(l):Jt(l),r.manager.itemError(t)}},n,i)}parse(t){let e=this.createMaterialFromType(t.type);return e.fromJSON(t,this.textures),e}setTextures(t){return this.textures=t,this}createMaterialFromType(t){return s.createMaterialFromType(t)}static createMaterialFromType(t){let n={ShadowMaterial:qo,SpriteMaterial:qr,RawShaderMaterial:ra,ShaderMaterial:Ne,PointsMaterial:es,MeshPhysicalMaterial:Yo,MeshStandardMaterial:aa,MeshPhongMaterial:Zo,MeshToonMaterial:Jo,MeshNormalMaterial:$o,MeshLambertMaterial:Ii,MeshDepthMaterial:oa,MeshDistanceMaterial:la,MeshBasicMaterial:ze,MeshMatcapMaterial:Ko,LineDashedMaterial:jo,LineBasicMaterial:Xe,Material:Be,...Tm}[t],i;return n===void 0?(ri(`MaterialLoader: Unknown material type "${t}". Use .registerMaterial() before starting the deserialization process.`),i=new Be):i=new n,i}static registerMaterial(t,e){Tm[t]=e}},ma=class{static extractUrlBase(t){let e=t.lastIndexOf("/");return e===-1?"./":t.slice(0,e+1)}static resolveURL(t,e){return typeof t!="string"||t===""?"":(/^https?:\/\//i.test(e)&&/^\//.test(t)&&(e=e.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(t)||/^data:.*,.*$/i.test(t)||/^blob:.*$/i.test(t)?t:e+t)}},cl=class extends te{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}},hl=class extends Ke{constructor(t){super(t)}load(t,e,n,i){let r=this,a=new Bn(r.manager);a.setPath(r.path),a.setRequestHeader(r.requestHeader),a.setWithCredentials(r.withCredentials),a.load(t,function(o){try{e(r.parse(JSON.parse(o)))}catch(l){i?i(l):Jt(l),r.manager.itemError(t)}},n,i)}parse(t){let e={},n={};function i(d,p){if(e[p]!==void 0)return e[p];let g=d.interleavedBuffers[p],m=r(d,g.buffer),y=Nr(g.type,m),w=new Fs(y,g.stride);return w.uuid=g.uuid,g.usage!==void 0&&w.setUsage(g.usage),e[p]=w,w}function r(d,p){if(n[p]!==void 0)return n[p];let g=d.arrayBuffers[p],m=new Uint32Array(g).buffer;return n[p]=m,m}let a=t.isInstancedBufferGeometry?new cl:new te,o=t.data.index;if(o!==void 0){let d=Nr(o.type,o.array);a.setIndex(new fe(d,1))}let l=t.data.attributes;for(let d in l){let p=l[d],x;if(p.isInterleavedBufferAttribute){let g=i(t.data,p.data);x=new Qi(g,p.itemSize,p.offset,p.normalized)}else{let g=Nr(p.type,p.array),m=p.isInstancedBufferAttribute?Ti:fe;x=new m(g,p.itemSize,p.normalized)}p.name!==void 0&&(x.name=p.name),p.usage!==void 0&&x.setUsage(p.usage),p.gpuType!==void 0&&(x.gpuType=p.gpuType),a.setAttribute(d,x)}let c=t.data.morphAttributes;if(c)for(let d in c){let p=c[d],x=[];for(let g=0,m=p.length;g<m;g++){let y=p[g],w;if(y.isInterleavedBufferAttribute){let M=i(t.data,y.data);w=new Qi(M,y.itemSize,y.offset,y.normalized)}else{let M=Nr(y.type,y.array);w=new fe(M,y.itemSize,y.normalized)}y.name!==void 0&&(w.name=y.name),y.usage!==void 0&&w.setUsage(y.usage),y.gpuType!==void 0&&(w.gpuType=y.gpuType),x.push(w)}a.morphAttributes[d]=x}t.data.morphTargetsRelative&&(a.morphTargetsRelative=!0);let f=t.data.groups||t.data.drawcalls||t.data.offsets;if(f!==void 0)for(let d=0,p=f.length;d!==p;++d){let x=f[d];a.addGroup(x.start,x.count,x.materialIndex)}let u=t.data.boundingSphere;return u!==void 0&&(a.boundingSphere=new Oe().fromJSON(u)),t.name&&(a.name=t.name),t.userData&&(a.userData=t.userData),a}},kf={},Nh=class extends Ke{constructor(t){super(t)}load(t,e,n,i){let r=this,a=this.path===""?ma.extractUrlBase(t):this.path;this.resourcePath=this.resourcePath||a;let o=new Bn(this.manager);o.setPath(this.path),o.setRequestHeader(this.requestHeader),o.setWithCredentials(this.withCredentials),o.load(t,function(l){let c=null;try{c=JSON.parse(l)}catch(f){i!==void 0&&i(f),Jt("ObjectLoader: Can't parse "+t+".",f.message);return}let h=c.metadata;if(h===void 0||h.type===void 0||h.type.toLowerCase()==="geometry"){i!==void 0&&i(new Error("THREE.ObjectLoader: Can't load "+t)),Jt("ObjectLoader: Can't load "+t);return}r.parse(c,e)},n,i)}async loadAsync(t,e){let n=this,i=this.path===""?ma.extractUrlBase(t):this.path;this.resourcePath=this.resourcePath||i;let r=new Bn(this.manager);r.setPath(this.path),r.setRequestHeader(this.requestHeader),r.setWithCredentials(this.withCredentials);let a=await r.loadAsync(t,e),o;try{o=JSON.parse(a)}catch(c){throw new Error("THREE.ObjectLoader: Can't parse "+t+". "+c.message)}let l=o.metadata;if(l===void 0||l.type===void 0||l.type.toLowerCase()==="geometry")throw new Error("THREE.ObjectLoader: Can't load "+t);return await n.parseAsync(o)}parse(t,e){let n=this.parseAnimations(t.animations),i=this.parseShapes(t.shapes),r=this.parseGeometries(t.geometries,i),a=this.parseImages(t.images,function(){e!==void 0&&e(c)}),o=this.parseTextures(t.textures,a),l=this.parseMaterials(t.materials,o),c=this.parseObject(t.object,r,l,o,n),h=this.parseSkeletons(t.skeletons,c);if(this.bindSkeletons(c,h),this.bindLightTargets(c),e!==void 0){let f=!1;for(let u in a)if(a[u].data instanceof HTMLImageElement){f=!0;break}f===!1&&e(c)}return c}async parseAsync(t){let e=this.parseAnimations(t.animations),n=this.parseShapes(t.shapes),i=this.parseGeometries(t.geometries,n),r=await this.parseImagesAsync(t.images),a=this.parseTextures(t.textures,r),o=this.parseMaterials(t.materials,a),l=this.parseObject(t.object,i,o,a,e),c=this.parseSkeletons(t.skeletons,l);return this.bindSkeletons(l,c),this.bindLightTargets(l),l}static registerGeometry(t,e){kf[t]=e}parseShapes(t){let e={};if(t!==void 0)for(let n=0,i=t.length;n<i;n++){let r=new rs().fromJSON(t[n]);e[r.uuid]=r}return e}parseSkeletons(t,e){let n={},i={};if(e.traverse(function(r){r.isBone&&(i[r.uuid]=r)}),t!==void 0)for(let r=0,a=t.length;r<a;r++){let o=new yo().fromJSON(t[r],i);n[o.uuid]=o}return n}parseGeometries(t,e){let n={};if(t!==void 0){let i=new hl;for(let r=0,a=t.length;r<a;r++){let o,l=t[r];switch(l.type){case"BufferGeometry":case"InstancedBufferGeometry":o=i.parse(l);break;default:l.type in xm?o=xm[l.type].fromJSON(l,e):l.type in kf?o=kf[l.type].fromJSON(l,e):Nt(`ObjectLoader: Unknown geometry type "${l.type}". Use .registerGeometry() before starting the deserialization process.`)}o.uuid=l.uuid,l.name!==void 0&&(o.name=l.name),l.userData!==void 0&&(o.userData=l.userData),n[l.uuid]=o}}return n}parseMaterials(t,e){let n={},i={};if(t!==void 0){let r=new ll;r.setTextures(e);for(let a=0,o=t.length;a<o;a++){let l=t[a];n[l.uuid]===void 0&&(n[l.uuid]=r.parse(l)),i[l.uuid]=n[l.uuid]}}return i}parseAnimations(t){let e={};if(t!==void 0)for(let n=0;n<t.length;n++){let i=t[n],r=os.parse(i);e[r.uuid]=r}return e}parseImages(t,e){let n=this,i={},r;function a(l){return l=n.manager.resolveURL(l),n.manager.itemStart(l),r.load(l,function(){n.manager.itemEnd(l)},void 0,function(){n.manager.itemError(l),n.manager.itemEnd(l)})}function o(l){if(typeof l=="string"){let c=l,h=/^(\/\/)|([a-z]+:(\/\/)?)/i.test(c)?c:n.resourcePath+c;return a(h)}else return l.data?{data:Nr(l.type,l.data),width:l.width,height:l.height}:null}if(t!==void 0&&t.length>0){let l=new fa(e);r=new ls(l),r.setCrossOrigin(this.crossOrigin);for(let c=0,h=t.length;c<h;c++){let f=t[c],u=f.url;if(Array.isArray(u)){let d=[];for(let p=0,x=u.length;p<x;p++){let g=u[p],m=o(g);m!==null&&(m instanceof HTMLImageElement?d.push(m):d.push(new Je(m.data,m.width,m.height)))}i[f.uuid]=new Un(d)}else{let d=o(f.url);i[f.uuid]=new Un(d)}}}return i}async parseImagesAsync(t){let e=this,n={},i;async function r(a){if(typeof a=="string"){let o=a,l=/^(\/\/)|([a-z]+:(\/\/)?)/i.test(o)?o:e.resourcePath+o;return await i.loadAsync(l)}else return a.data?{data:Nr(a.type,a.data),width:a.width,height:a.height}:null}if(t!==void 0&&t.length>0){i=new ls(this.manager),i.setCrossOrigin(this.crossOrigin);for(let a=0,o=t.length;a<o;a++){let l=t[a],c=l.url;if(Array.isArray(c)){let h=[];for(let f=0,u=c.length;f<u;f++){let d=c[f],p=await r(d);p!==null&&(p instanceof HTMLImageElement?h.push(p):h.push(new Je(p.data,p.width,p.height)))}n[l.uuid]=new Un(h)}else{let h=await r(l.url);n[l.uuid]=new Un(h)}}}return n}parseTextures(t,e){function n(r,a){return typeof r=="number"?r:(Nt("ObjectLoader.parseTexture: Constant should be in numeric form.",r),a[r])}let i={};if(t!==void 0)for(let r=0,a=t.length;r<a;r++){let o=t[r];o.image===void 0&&Nt('ObjectLoader: No "image" specified for',o.uuid),e[o.image]===void 0&&Nt("ObjectLoader: Undefined image",o.image);let l=e[o.image],c=l.data,h;Array.isArray(c)?(h=new is,c.length===6&&(h.needsUpdate=!0)):(c&&c.data?h=new Je:h=new Pe,c&&(h.needsUpdate=!0)),h.source=l,h.uuid=o.uuid,o.name!==void 0&&(h.name=o.name),o.mapping!==void 0&&(h.mapping=n(o.mapping,G_)),o.channel!==void 0&&(h.channel=o.channel),o.offset!==void 0&&h.offset.fromArray(o.offset),o.repeat!==void 0&&h.repeat.fromArray(o.repeat),o.center!==void 0&&h.center.fromArray(o.center),o.rotation!==void 0&&(h.rotation=o.rotation),o.wrap!==void 0&&(h.wrapS=n(o.wrap[0],Am),h.wrapT=n(o.wrap[1],Am)),o.format!==void 0&&(h.format=o.format),o.internalFormat!==void 0&&(h.internalFormat=o.internalFormat),o.type!==void 0&&(h.type=o.type),o.colorSpace!==void 0&&(h.colorSpace=o.colorSpace),o.minFilter!==void 0&&(h.minFilter=n(o.minFilter,Em)),o.magFilter!==void 0&&(h.magFilter=n(o.magFilter,Em)),o.anisotropy!==void 0&&(h.anisotropy=o.anisotropy),o.flipY!==void 0&&(h.flipY=o.flipY),o.generateMipmaps!==void 0&&(h.generateMipmaps=o.generateMipmaps),o.premultiplyAlpha!==void 0&&(h.premultiplyAlpha=o.premultiplyAlpha),o.unpackAlignment!==void 0&&(h.unpackAlignment=o.unpackAlignment),o.compareFunction!==void 0&&(h.compareFunction=o.compareFunction),o.normalized!==void 0&&(h.normalized=o.normalized),o.userData!==void 0&&(h.userData=o.userData),i[o.uuid]=h}return i}parseObject(t,e,n,i,r){let a;function o(u){return e[u]===void 0&&Nt("ObjectLoader: Undefined geometry",u),e[u]}function l(u){if(u!==void 0){if(Array.isArray(u)){let d=[];for(let p=0,x=u.length;p<x;p++){let g=u[p];n[g]===void 0&&Nt("ObjectLoader: Undefined material",g),d.push(n[g])}return d}return n[u]===void 0&&Nt("ObjectLoader: Undefined material",u),n[u]}}function c(u){return i[u]===void 0&&Nt("ObjectLoader: Undefined texture",u),i[u]}let h,f;switch(t.type){case"Scene":a=new Us,t.background!==void 0&&(Number.isInteger(t.background)?a.background=new Pt(t.background):a.background=c(t.background)),t.environment!==void 0&&(a.environment=c(t.environment)),t.fog!==void 0&&(t.fog.type==="Fog"?a.fog=new go(t.fog.color,t.fog.near,t.fog.far):t.fog.type==="FogExp2"&&(a.fog=new Ns(t.fog.color,t.fog.density)),t.fog.name!==""&&(a.fog.name=t.fog.name)),t.backgroundBlurriness!==void 0&&(a.backgroundBlurriness=t.backgroundBlurriness),t.backgroundIntensity!==void 0&&(a.backgroundIntensity=t.backgroundIntensity),t.backgroundRotation!==void 0&&a.backgroundRotation.fromArray(t.backgroundRotation),t.environmentIntensity!==void 0&&(a.environmentIntensity=t.environmentIntensity),t.environmentRotation!==void 0&&a.environmentRotation.fromArray(t.environmentRotation);break;case"PerspectiveCamera":a=new Re(t.fov,t.aspect,t.near,t.far),t.focus!==void 0&&(a.focus=t.focus),t.zoom!==void 0&&(a.zoom=t.zoom),t.filmGauge!==void 0&&(a.filmGauge=t.filmGauge),t.filmOffset!==void 0&&(a.filmOffset=t.filmOffset),t.view!==void 0&&(a.view=Object.assign({},t.view));break;case"OrthographicCamera":a=new cs(t.left,t.right,t.top,t.bottom,t.near,t.far),t.zoom!==void 0&&(a.zoom=t.zoom),t.view!==void 0&&(a.view=Object.assign({},t.view));break;case"AmbientLight":a=new rl(t.color,t.intensity);break;case"DirectionalLight":a=new qs(t.color,t.intensity),a.target=t.target||"";break;case"PointLight":a=new sl(t.color,t.intensity,t.distance,t.decay);break;case"RectAreaLight":a=new al(t.color,t.intensity,t.width,t.height);break;case"SpotLight":a=new il(t.color,t.intensity,t.distance,t.angle,t.penumbra,t.decay),a.target=t.target||"";break;case"HemisphereLight":a=new Hs(t.color,t.groundColor,t.intensity);break;case"LightProbe":let u=new pa().fromArray(t.sh);a=new ol(u,t.intensity);break;case"SkinnedMesh":h=o(t.geometry),f=l(t.material),a=new vo(h,f),t.bindMode!==void 0&&(a.bindMode=t.bindMode),t.bindMatrix!==void 0&&a.bindMatrix.fromArray(t.bindMatrix),t.skeleton!==void 0&&(a.skeleton=t.skeleton);break;case"Mesh":h=o(t.geometry),f=l(t.material),a=new xe(h,f);break;case"InstancedMesh":h=o(t.geometry),f=l(t.material);let d=t.count,p=t.instanceMatrix,x=t.instanceColor;a=new ts(h,f,d),a.instanceMatrix=new Ti(new Float32Array(p.array),16),x!==void 0&&(a.instanceColor=new Ti(new Float32Array(x.array),x.itemSize));break;case"BatchedMesh":h=o(t.geometry),f=l(t.material),a=new So(t.maxInstanceCount,t.maxVertexCount,t.maxIndexCount,f),a.geometry=h,a.perObjectFrustumCulled=t.perObjectFrustumCulled,a.sortObjects=t.sortObjects,a._drawRanges=t.drawRanges,a._reservedRanges=t.reservedRanges,a._geometryInfo=t.geometryInfo.map(g=>{let m=null,y=null;return g.boundingBox!==void 0&&(m=new ke().fromJSON(g.boundingBox)),g.boundingSphere!==void 0&&(y=new Oe().fromJSON(g.boundingSphere)),{...g,boundingBox:m,boundingSphere:y}}),a._instanceInfo=t.instanceInfo,a._availableInstanceIds=t._availableInstanceIds,a._availableGeometryIds=t._availableGeometryIds,a._nextIndexStart=t.nextIndexStart,a._nextVertexStart=t.nextVertexStart,a._geometryCount=t.geometryCount,a._maxInstanceCount=t.maxInstanceCount,a._maxVertexCount=t.maxVertexCount,a._maxIndexCount=t.maxIndexCount,a._geometryInitialized=t.geometryInitialized,a._matricesTexture=c(t.matricesTexture.uuid),a._indirectTexture=c(t.indirectTexture.uuid),t.colorsTexture!==void 0&&(a._colorsTexture=c(t.colorsTexture.uuid)),t.boundingSphere!==void 0&&(a.boundingSphere=new Oe().fromJSON(t.boundingSphere)),t.boundingBox!==void 0&&(a.boundingBox=new ke().fromJSON(t.boundingBox));break;case"LOD":a=new _o;break;case"Line":a=new Jn(o(t.geometry),l(t.material));break;case"LineLoop":a=new bo(o(t.geometry),l(t.material));break;case"LineSegments":a=new In(o(t.geometry),l(t.material));break;case"PointCloud":case"Points":a=new ns(o(t.geometry),l(t.material));break;case"Sprite":a=new xo(l(t.material));break;case"Group":a=new Cn;break;case"Bone":a=new Yr;break;default:a=new he}if(a.uuid=t.uuid,t.name!==void 0&&(a.name=t.name),t.matrix!==void 0?(a.matrix.fromArray(t.matrix),t.matrixAutoUpdate!==void 0&&(a.matrixAutoUpdate=t.matrixAutoUpdate),a.matrixAutoUpdate&&a.matrix.decompose(a.position,a.quaternion,a.scale)):(t.position!==void 0&&a.position.fromArray(t.position),t.rotation!==void 0&&a.rotation.fromArray(t.rotation),t.quaternion!==void 0&&a.quaternion.fromArray(t.quaternion),t.scale!==void 0&&a.scale.fromArray(t.scale)),t.up!==void 0&&a.up.fromArray(t.up),t.pivot!==void 0&&(a.pivot=new U().fromArray(t.pivot)),t.morphTargetDictionary!==void 0&&(a.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),t.morphTargetInfluences!==void 0&&(a.morphTargetInfluences=t.morphTargetInfluences.slice()),t.castShadow!==void 0&&(a.castShadow=t.castShadow),t.receiveShadow!==void 0&&(a.receiveShadow=t.receiveShadow),t.shadow&&(t.shadow.intensity!==void 0&&(a.shadow.intensity=t.shadow.intensity),t.shadow.bias!==void 0&&(a.shadow.bias=t.shadow.bias),t.shadow.normalBias!==void 0&&(a.shadow.normalBias=t.shadow.normalBias),t.shadow.radius!==void 0&&(a.shadow.radius=t.shadow.radius),t.shadow.blurSamples!==void 0&&(a.shadow.blurSamples=t.shadow.blurSamples),t.shadow.focus!==void 0&&(a.shadow.focus=t.shadow.focus),t.shadow.aspect!==void 0&&(a.shadow.aspect=t.shadow.aspect),t.shadow.mapSize!==void 0&&a.shadow.mapSize.fromArray(t.shadow.mapSize),t.shadow.camera!==void 0&&(a.shadow.camera=this.parseObject(t.shadow.camera))),t.visible!==void 0&&(a.visible=t.visible),t.frustumCulled!==void 0&&(a.frustumCulled=t.frustumCulled),t.renderOrder!==void 0&&(a.renderOrder=t.renderOrder),t.static!==void 0&&(a.static=t.static),t.userData!==void 0&&(a.userData=t.userData),t.layers!==void 0&&(a.layers.mask=t.layers),t.children!==void 0){let u=t.children;for(let d=0;d<u.length;d++)a.add(this.parseObject(u[d],e,n,i,r))}if(t.animations!==void 0){let u=t.animations;for(let d=0;d<u.length;d++){let p=u[d];a.animations.push(r[p])}}if(t.type==="LOD"){t.autoUpdate!==void 0&&(a.autoUpdate=t.autoUpdate);let u=t.levels;for(let d=0;d<u.length;d++){let p=u[d],x=a.getObjectByProperty("uuid",p.object);x!==void 0&&a.addLevel(x,p.distance,p.hysteresis)}}return a}bindSkeletons(t,e){Object.keys(e).length!==0&&t.traverse(function(n){if(n.isSkinnedMesh===!0&&n.skeleton!==void 0){let i=e[n.skeleton];i===void 0?Nt("ObjectLoader: No skeleton found with UUID:",n.skeleton):n.bind(i,n.bindMatrix)}})}bindLightTargets(t){t.traverse(function(e){if(e.isDirectionalLight||e.isSpotLight){let n=e.target,i=t.getObjectByProperty("uuid",n);i!==void 0?e.target=i:e.target=new he}})}},G_={UVMapping:_l,CubeReflectionMapping:ti,CubeRefractionMapping:Li,EquirectangularReflectionMapping:va,EquirectangularRefractionMapping:ya,CubeUVReflectionMapping:Js},Am={RepeatWrapping:$i,ClampToEdgeWrapping:pn,MirroredRepeatWrapping:Fr},Em={NearestFilter:Ie,NearestMipmapNearestFilter:Cu,NearestMipmapLinearFilter:$s,LinearFilter:Me,LinearMipmapNearestFilter:Ma,LinearMipmapLinearFilter:ei},Vf=new WeakMap,Uh=class extends Ke{constructor(t){super(t),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&Nt("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&Nt("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(t){return this.options=t,this}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,a=Yn.get(`image-bitmap:${t}`);if(a!==void 0){if(r.manager.itemStart(t),a.then){a.then(c=>{Vf.has(a)===!0?(i&&i(Vf.get(a)),r.manager.itemError(t),r.manager.itemEnd(t)):(e&&e(c),r.manager.itemEnd(t))});return}setTimeout(function(){e&&e(a),r.manager.itemEnd(t)},0);return}let o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(t,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return Yn.add(`image-bitmap:${t}`,c),e&&e(c),r.manager.itemEnd(t),c}).catch(function(c){i&&i(c),Vf.set(l,c),Yn.remove(`image-bitmap:${t}`),r.manager.itemError(t),r.manager.itemEnd(t)});Yn.add(`image-bitmap:${t}`,l),r.manager.itemStart(t)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},nh,ga=class{static getContext(){return nh===void 0&&(nh=new(window.AudioContext||window.webkitAudioContext)),nh}static setContext(t){nh=t}},Fh=class extends Ke{constructor(t){super(t)}load(t,e,n,i){let r=this,a=new Bn(this.manager);a.setResponseType("arraybuffer"),a.setPath(this.path),a.setRequestHeader(this.requestHeader),a.setWithCredentials(this.withCredentials),a.load(t,function(l){try{let c=l.slice(0),h=ga.getContext(),f=t+"#decode";r.manager.itemStart(f),h.decodeAudioData(c,function(u){e(u),r.manager.itemEnd(f)}).catch(function(u){o(u),r.manager.itemEnd(f)})}catch(c){o(c)}},n,i);function o(l){i?i(l):Jt(l),r.manager.itemError(t)}}},Cm=new ee,Rm=new ee,Ms=new ee,Oh=class{constructor(){this.type="StereoCamera",this.aspect=1,this.eyeSep=.064,this.cameraL=new Re,this.cameraL.layers.enable(1),this.cameraL.matrixAutoUpdate=!1,this.cameraR=new Re,this.cameraR.layers.enable(2),this.cameraR.matrixAutoUpdate=!1,this._cache={focus:null,fov:null,aspect:null,near:null,far:null,zoom:null,eyeSep:null}}update(t){let e=this._cache;if(e.focus!==t.focus||e.fov!==t.fov||e.aspect!==t.aspect*this.aspect||e.near!==t.near||e.far!==t.far||e.zoom!==t.zoom||e.eyeSep!==this.eyeSep){e.focus=t.focus,e.fov=t.fov,e.aspect=t.aspect*this.aspect,e.near=t.near,e.far=t.far,e.zoom=t.zoom,e.eyeSep=this.eyeSep,Ms.copy(t.projectionMatrix);let i=e.eyeSep/2,r=i*e.near/e.focus,a=e.near*Math.tan(Es*e.fov*.5)/e.zoom,o,l;Rm.elements[12]=-i,Cm.elements[12]=i,o=-a*e.aspect+r,l=a*e.aspect+r,Ms.elements[0]=2*e.near/(l-o),Ms.elements[8]=(l+o)/(l-o),this.cameraL.projectionMatrix.copy(Ms),o=-a*e.aspect-r,l=a*e.aspect-r,Ms.elements[0]=2*e.near/(l-o),Ms.elements[8]=(l+o)/(l-o),this.cameraR.projectionMatrix.copy(Ms)}this.cameraL.matrix.copy(t.matrixWorld).multiply(Rm),this.cameraL.matrixWorldNeedsUpdate=!0,this.cameraR.matrix.copy(t.matrixWorld).multiply(Cm),this.cameraR.matrixWorldNeedsUpdate=!0}},Ir=-90,Pr=1,ul=class extends he{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new Re(Ir,Pr,t,e);i.layers=this.layers,this.add(i);let r=new Re(Ir,Pr,t,e);r.layers=this.layers,this.add(r);let a=new Re(Ir,Pr,t,e);a.layers=this.layers,this.add(a);let o=new Re(Ir,Pr,t,e);o.layers=this.layers,this.add(o);let l=new Re(Ir,Pr,t,e);l.layers=this.layers,this.add(l);let c=new Re(Ir,Pr,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Sn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Ki)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,f=t.getRenderTarget(),u=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(n,0,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.generateMipmaps=x,t.setRenderTarget(n,5,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(f,u,d),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},fl=class extends Re{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}},dl=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(t){this._document=t,t.hidden!==void 0&&(this._pageVisibilityHandler=H_.bind(this),t.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(t){return this._timescale=t,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(t){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(t!==void 0?t:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function H_(){this._document.hidden===!1&&this.reset()}var Ss=new U,Gf=new We,W_=new U,bs=new U,ws=new U,Bh=class extends he{constructor(){super(),this.type="AudioListener",this.context=ga.getContext(),this.gain=this.context.createGain(),this.gain.connect(this.context.destination),this.filter=null,this.timeDelta=0,this._timer=new dl}getInput(){return this.gain}removeFilter(){return this.filter!==null&&(this.gain.disconnect(this.filter),this.filter.disconnect(this.context.destination),this.gain.connect(this.context.destination),this.filter=null),this}getFilter(){return this.filter}setFilter(t){return this.filter!==null?(this.gain.disconnect(this.filter),this.filter.disconnect(this.context.destination)):this.gain.disconnect(this.context.destination),this.filter=t,this.gain.connect(this.filter),this.filter.connect(this.context.destination),this}getMasterVolume(){return this.gain.gain.value}setMasterVolume(t){return this.gain.gain.setTargetAtTime(t,this.context.currentTime,.01),this}updateMatrixWorld(t){super.updateMatrixWorld(t),this._timer.update();let e=this.context.listener;if(this.timeDelta=this._timer.getDelta(),this.matrixWorld.decompose(Ss,Gf,W_),bs.set(0,0,-1).applyQuaternion(Gf),ws.set(0,1,0).applyQuaternion(Gf),e.positionX){let n=this.context.currentTime+this.timeDelta;e.positionX.linearRampToValueAtTime(Ss.x,n),e.positionY.linearRampToValueAtTime(Ss.y,n),e.positionZ.linearRampToValueAtTime(Ss.z,n),e.forwardX.linearRampToValueAtTime(bs.x,n),e.forwardY.linearRampToValueAtTime(bs.y,n),e.forwardZ.linearRampToValueAtTime(bs.z,n),e.upX.linearRampToValueAtTime(ws.x,n),e.upY.linearRampToValueAtTime(ws.y,n),e.upZ.linearRampToValueAtTime(ws.z,n)}else e.setPosition(Ss.x,Ss.y,Ss.z),e.setOrientation(bs.x,bs.y,bs.z,ws.x,ws.y,ws.z)}},pl=class extends he{constructor(t){super(),this.type="Audio",this.listener=t,this.context=t.context,this.gain=this.context.createGain(),this.gain.connect(t.getInput()),this.autoplay=!1,this.buffer=null,this.detune=0,this.loop=!1,this.loopStart=0,this.loopEnd=0,this.offset=0,this.duration=void 0,this.playbackRate=1,this.isPlaying=!1,this.hasPlaybackControl=!0,this.source=null,this.sourceType="empty",this._startedAt=0,this._progress=0,this._connected=!1,this.filters=[]}getOutput(){return this.gain}setNodeSource(t){return this.hasPlaybackControl=!1,this.sourceType="audioNode",this.source=t,this.connect(),this}setMediaElementSource(t){return this.hasPlaybackControl=!1,this.sourceType="mediaNode",this.source=this.context.createMediaElementSource(t),this.connect(),this}setMediaStreamSource(t){return this.hasPlaybackControl=!1,this.sourceType="mediaStreamNode",this.source=this.context.createMediaStreamSource(t),this.connect(),this}setBuffer(t){return this.buffer=t,this.sourceType="buffer",this.autoplay&&this.play(),this}play(t=0){if(this.isPlaying===!0){Nt("Audio: Audio is already playing.");return}if(this.hasPlaybackControl===!1){Nt("Audio: this Audio has no playback control.");return}this._startedAt=this.context.currentTime+t;let e=this.context.createBufferSource();return e.buffer=this.buffer,e.loop=this.loop,e.loopStart=this.loopStart,e.loopEnd=this.loopEnd,e.onended=this.onEnded.bind(this),e.start(this._startedAt,this._progress+this.offset,this.duration),this.isPlaying=!0,this.source=e,this.setDetune(this.detune),this.setPlaybackRate(this.playbackRate),this.connect()}pause(){if(this.hasPlaybackControl===!1){Nt("Audio: this Audio has no playback control.");return}return this.isPlaying===!0&&(this._progress+=Math.max(this.context.currentTime-this._startedAt,0)*this.playbackRate,this.loop===!0&&(this._progress=this._progress%(this.duration||this.buffer.duration)),this.source.stop(),this.source.onended=null,this.isPlaying=!1),this}stop(t=0){if(this.hasPlaybackControl===!1){Nt("Audio: this Audio has no playback control.");return}return this._progress=0,this.source!==null&&(this.source.stop(this.context.currentTime+t),this.source.onended=null),this.isPlaying=!1,this}connect(){if(this.filters.length>0){this.source.connect(this.filters[0]);for(let t=1,e=this.filters.length;t<e;t++)this.filters[t-1].connect(this.filters[t]);this.filters[this.filters.length-1].connect(this.getOutput())}else this.source.connect(this.getOutput());return this._connected=!0,this}disconnect(){if(this._connected!==!1){if(this.filters.length>0){this.source.disconnect(this.filters[0]);for(let t=1,e=this.filters.length;t<e;t++)this.filters[t-1].disconnect(this.filters[t]);this.filters[this.filters.length-1].disconnect(this.getOutput())}else this.source.disconnect(this.getOutput());return this._connected=!1,this}}getFilters(){return this.filters}setFilters(t){return t||(t=[]),this._connected===!0?(this.disconnect(),this.filters=t.slice(),this.connect()):this.filters=t.slice(),this}setDetune(t){return this.detune=t,this.isPlaying===!0&&this.source.detune!==void 0&&this.source.detune.setTargetAtTime(this.detune,this.context.currentTime,.01),this}getDetune(){return this.detune}getFilter(){return this.getFilters()[0]}setFilter(t){return this.setFilters(t?[t]:[])}setPlaybackRate(t){if(this.hasPlaybackControl===!1){Nt("Audio: this Audio has no playback control.");return}return this.playbackRate=t,this.isPlaying===!0&&this.source.playbackRate.setTargetAtTime(this.playbackRate,this.context.currentTime,.01),this}getPlaybackRate(){return this.playbackRate}onEnded(){this.isPlaying=!1,this._progress=0}getLoop(){return this.hasPlaybackControl===!1?(Nt("Audio: this Audio has no playback control."),!1):this.loop}setLoop(t){if(this.hasPlaybackControl===!1){Nt("Audio: this Audio has no playback control.");return}return this.loop=t,this.isPlaying===!0&&(this.source.loop=this.loop),this}setLoopStart(t){return this.loopStart=t,this}setLoopEnd(t){return this.loopEnd=t,this}getVolume(){return this.gain.gain.value}setVolume(t){return this.gain.gain.setTargetAtTime(t,this.context.currentTime,.01),this}copy(t,e){return super.copy(t,e),t.sourceType!=="buffer"?(Nt("Audio: Audio source type cannot be copied."),this):(this.autoplay=t.autoplay,this.buffer=t.buffer,this.detune=t.detune,this.loop=t.loop,this.loopStart=t.loopStart,this.loopEnd=t.loopEnd,this.offset=t.offset,this.duration=t.duration,this.playbackRate=t.playbackRate,this.hasPlaybackControl=t.hasPlaybackControl,this.sourceType=t.sourceType,this.filters=t.filters.slice(),this)}clone(t){return new this.constructor(this.listener).copy(this,t)}},Ts=new U,Im=new We,X_=new U,As=new U,zh=class extends pl{constructor(t){super(t),this.panner=this.context.createPanner(),this.panner.panningModel="HRTF",this.panner.connect(this.gain)}connect(){return super.connect(),this.panner.connect(this.gain),this}disconnect(){return super.disconnect(),this.panner.disconnect(this.gain),this}getOutput(){return this.panner}getRefDistance(){return this.panner.refDistance}setRefDistance(t){return this.panner.refDistance=t,this}getRolloffFactor(){return this.panner.rolloffFactor}setRolloffFactor(t){return this.panner.rolloffFactor=t,this}getDistanceModel(){return this.panner.distanceModel}setDistanceModel(t){return this.panner.distanceModel=t,this}getMaxDistance(){return this.panner.maxDistance}setMaxDistance(t){return this.panner.maxDistance=t,this}setDirectionalCone(t,e,n){return this.panner.coneInnerAngle=t,this.panner.coneOuterAngle=e,this.panner.coneOuterGain=n,this}updateMatrixWorld(t){if(super.updateMatrixWorld(t),this.hasPlaybackControl===!0&&this.isPlaying===!1)return;this.matrixWorld.decompose(Ts,Im,X_),As.set(0,0,1).applyQuaternion(Im);let e=this.panner;if(e.positionX){let n=this.context.currentTime+this.listener.timeDelta;e.positionX.linearRampToValueAtTime(Ts.x,n),e.positionY.linearRampToValueAtTime(Ts.y,n),e.positionZ.linearRampToValueAtTime(Ts.z,n),e.orientationX.linearRampToValueAtTime(As.x,n),e.orientationY.linearRampToValueAtTime(As.y,n),e.orientationZ.linearRampToValueAtTime(As.z,n)}else e.setPosition(Ts.x,Ts.y,Ts.z),e.setOrientation(As.x,As.y,As.z)}},kh=class{constructor(t,e=2048){this.analyser=t.context.createAnalyser(),this.analyser.fftSize=e,this.data=new Uint8Array(this.analyser.frequencyBinCount),t.getOutput().connect(this.analyser)}getFrequencyData(){return this.analyser.getByteFrequencyData(this.data),this.data}getAverageFrequency(){let t=0,e=this.getFrequencyData();for(let n=0;n<e.length;n++)t+=e[n];return t/e.length}},ml=class{constructor(t,e,n){this.binding=t,this.valueSize=n;let i,r,a;switch(e){case"quaternion":i=this._slerp,r=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":i=this._select,r=this._select,a=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:i=this._lerp,r=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=i,this._mixBufferRegionAdditive=r,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(t,e){let n=this.buffer,i=this.valueSize,r=t*i+i,a=this.cumulativeWeight;if(a===0){for(let o=0;o!==i;++o)n[r+o]=n[o];a=e}else{a+=e;let o=e/a;this._mixBufferRegion(n,r,0,o,i)}this.cumulativeWeight=a}accumulateAdditive(t){let e=this.buffer,n=this.valueSize,i=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(e,i,0,t,n),this.cumulativeWeightAdditive+=t}apply(t){let e=this.valueSize,n=this.buffer,i=t*e+e,r=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,r<1){let l=e*this._origIndex;this._mixBufferRegion(n,i,l,1-r,e)}a>0&&this._mixBufferRegionAdditive(n,i,this._addIndex*e,1,e);for(let l=e,c=e+e;l!==c;++l)if(n[l]!==n[l+e]){o.setValue(n,i);break}}saveOriginalState(){let t=this.binding,e=this.buffer,n=this.valueSize,i=n*this._origIndex;t.getValue(e,i);for(let r=n,a=i;r!==a;++r)e[r]=e[i+r%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let t=this.valueSize*3;this.binding.setValue(this.buffer,t)}_setAdditiveIdentityNumeric(){let t=this._addIndex*this.valueSize,e=t+this.valueSize;for(let n=t;n<e;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let t=this._origIndex*this.valueSize,e=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[e+n]=this.buffer[t+n]}_select(t,e,n,i,r){if(i>=.5)for(let a=0;a!==r;++a)t[e+a]=t[n+a]}_slerp(t,e,n,i){We.slerpFlat(t,e,t,e,t,n,i)}_slerpAdditive(t,e,n,i,r){let a=this._workIndex*r;We.multiplyQuaternionsFlat(t,a,t,e,t,n),We.slerpFlat(t,e,t,e,t,a,i)}_lerp(t,e,n,i,r){let a=1-i;for(let o=0;o!==r;++o){let l=e+o;t[l]=t[l]*a+t[n+o]*i}}_lerpAdditive(t,e,n,i,r){for(let a=0;a!==r;++a){let o=e+a;t[o]=t[o]+t[n+a]*i}}},Yd="\\[\\]\\.:\\/",q_=new RegExp("["+Yd+"]","g"),Zd="[^"+Yd+"]",Y_="[^"+Yd.replace("\\.","")+"]",Z_=/((?:WC+[\/:])*)/.source.replace("WC",Zd),J_=/(WCOD+)?/.source.replace("WCOD",Y_),$_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Zd),K_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Zd),j_=new RegExp("^"+Z_+J_+$_+K_+"$"),Q_=["material","materials","bones","map"],nd=class{constructor(t,e,n){let i=n||me.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},me=class s{constructor(t,e,n){this.path=e,this.parsedPath=n||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,n):new s(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(q_,"")}static parseTrackName(t){let e=j_.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);Q_.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Nt("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){Jt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Jt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Jt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Jt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Jt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Jt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){Jt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[i];if(a===void 0){let c=e.nodeName;Jt("PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){Jt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Jt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};me.Composite=nd;me.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};me.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};me.prototype.GetterByBindingType=[me.prototype._getValue_direct,me.prototype._getValue_array,me.prototype._getValue_arrayElement,me.prototype._getValue_toArray];me.prototype.SetterByBindingTypeAndVersioning=[[me.prototype._setValue_direct,me.prototype._setValue_direct_setNeedsUpdate,me.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[me.prototype._setValue_array,me.prototype._setValue_array_setNeedsUpdate,me.prototype._setValue_array_setMatrixWorldNeedsUpdate],[me.prototype._setValue_arrayElement,me.prototype._setValue_arrayElement_setNeedsUpdate,me.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[me.prototype._setValue_fromArray,me.prototype._setValue_fromArray_setNeedsUpdate,me.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Vh=class{constructor(){this.isAnimationObjectGroup=!0,this.uuid=Rn(),this._objects=Array.prototype.slice.call(arguments),this.nCachedObjects_=0;let t={};this._indicesByUUID=t;for(let n=0,i=arguments.length;n!==i;++n)t[arguments[n].uuid]=n;this._paths=[],this._parsedPaths=[],this._bindings=[],this._bindingsIndicesByPath={};let e=this;this.stats={objects:{get total(){return e._objects.length},get inUse(){return this.total-e.nCachedObjects_}},get bindingsPerObject(){return e._bindings.length}}}add(){let t=this._objects,e=this._indicesByUUID,n=this._paths,i=this._parsedPaths,r=this._bindings,a=r.length,o,l=t.length,c=this.nCachedObjects_;for(let h=0,f=arguments.length;h!==f;++h){let u=arguments[h],d=u.uuid,p=e[d];if(p===void 0){p=l++,e[d]=p,t.push(u);for(let x=0,g=a;x!==g;++x)r[x].push(new me(u,n[x],i[x]))}else if(p<c){o=t[p];let x=--c,g=t[x];e[g.uuid]=p,t[p]=g,e[d]=x,t[x]=u;for(let m=0,y=a;m!==y;++m){let w=r[m],M=w[x],A=w[p];w[p]=M,A===void 0&&(A=new me(u,n[m],i[m])),w[x]=A}}else t[p]!==o&&Jt("AnimationObjectGroup: Different objects with the same UUID detected. Clean the caches or recreate your infrastructure when reloading scenes.")}this.nCachedObjects_=c}remove(){let t=this._objects,e=this._indicesByUUID,n=this._bindings,i=n.length,r=this.nCachedObjects_;for(let a=0,o=arguments.length;a!==o;++a){let l=arguments[a],c=l.uuid,h=e[c];if(h!==void 0&&h>=r){let f=r++,u=t[f];e[u.uuid]=h,t[h]=u,e[c]=f,t[f]=l;for(let d=0,p=i;d!==p;++d){let x=n[d],g=x[f],m=x[h];x[h]=g,x[f]=m}}}this.nCachedObjects_=r}uncache(){let t=this._objects,e=this._indicesByUUID,n=this._bindings,i=n.length,r=this.nCachedObjects_,a=t.length;for(let o=0,l=arguments.length;o!==l;++o){let c=arguments[o],h=c.uuid,f=e[h];if(f!==void 0)if(delete e[h],f<r){let u=--r,d=t[u],p=--a,x=t[p];f!==u&&(e[d.uuid]=f),t[f]=d,u!==p&&(e[x.uuid]=u),t[u]=x,t.pop();for(let g=0,m=i;g!==m;++g){let y=n[g],w=y[u],M=y[p];y[f]=w,y[u]=M,y.pop()}}else{let u=--a,d=t[u];f!==u&&(e[d.uuid]=f),t[f]=d,t.pop();for(let p=0,x=i;p!==x;++p){let g=n[p];g[f]=g[u],g.pop()}}}this.nCachedObjects_=r}subscribe_(t,e){let n=this._bindingsIndicesByPath,i=n[t],r=this._bindings;if(i!==void 0)return r[i];let a=this._paths,o=this._parsedPaths,l=this._objects,c=l.length,h=this.nCachedObjects_,f=new Array(c);i=r.length,n[t]=i,a.push(t),o.push(e),r.push(f);for(let u=h,d=l.length;u!==d;++u){let p=l[u];f[u]=new me(p,t,e)}return f}unsubscribe_(t){let e=this._bindingsIndicesByPath,n=e[t];if(n!==void 0){let i=this._paths,r=this._parsedPaths,a=this._bindings,o=a.length-1,l=a[o],c=i[o];e[c]=n,a[n]=l,a.pop(),r[n]=r[o],r.pop(),i[n]=i[o],i.pop()}}},gl=class{constructor(t,e,n=null,i=e.blendMode){this._mixer=t,this._clip=e,this._localRoot=n,this.blendMode=i;let r=e.tracks,a=r.length,o=new Array(a),l={endingStart:Zi,endingEnd:Zi};for(let c=0;c!==a;++c){let h=r[c].createInterpolant(null);o[c]=h,h.settings=l}this._interpolantSettings=l,this._interpolants=o,this._propertyBindings=new Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._restoreTimeScale=null,this._weightInterpolant=null,this.loop=Id,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(t){return this._startTime=t,this}setLoop(t,e){return this.loop=t,this.repetitions=e,this}setEffectiveWeight(t){return this.weight=t,this._effectiveWeight=this.enabled?t:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(t){return this._scheduleFading(t,0,1)}fadeOut(t){return this._scheduleFading(t,1,0)}crossFadeFrom(t,e,n=!1){if(t.fadeOut(e),this.fadeIn(e),n===!0){let i=this._clip.duration,r=t._clip.duration,a=r/i,o=i/r;t._restoreTimeScale=t.timeScale,this._restoreTimeScale=this.timeScale,t.warp(1,a,e),this.warp(o,1,e)}return this}crossFadeTo(t,e,n=!1){return t.crossFadeFrom(this,e,n)}stopFading(){let t=this._weightInterpolant;return t!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this}setEffectiveTimeScale(t){return this.timeScale=t,this._effectiveTimeScale=this.paused?0:t,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(t){return this.timeScale=this._clip.duration/t,this.stopWarping()}syncWith(t){return this.time=t.time,this.timeScale=t.timeScale,this.stopWarping()}halt(t){return this.warp(this._effectiveTimeScale,0,t)}warp(t,e,n){let i=this._mixer,r=i.time,a=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=i._lendControlInterpolant(),this._timeScaleInterpolant=o);let l=o.parameterPositions,c=o.sampleValues;return l[0]=r,l[1]=r+n,c[0]=t/a,c[1]=e/a,this}stopWarping(){let t=this._timeScaleInterpolant;return t!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this._restoreTimeScale=null,this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(t,e,n,i){if(!this.enabled){this._updateWeight(t);return}let r=this._startTime;if(r!==null){let l=(t-r)*n;l<0||n===0?e=0:(this._startTime=null,e=n*l)}e*=this._updateTimeScale(t);let a=this._updateTime(e),o=this._updateWeight(t);if(o>0){let l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case Uu:for(let h=0,f=l.length;h!==f;++h)l[h].evaluate(a),c[h].accumulateAdditive(o);break;case ec:default:for(let h=0,f=l.length;h!==f;++h)l[h].evaluate(a),c[h].accumulate(i,o)}}}_updateWeight(t){let e=0;if(this.enabled){e=this.weight;let n=this._weightInterpolant;if(n!==null){let i=n.evaluate(t)[0];e*=i,t>n.parameterPositions[1]&&(this.stopFading(),i===0&&(this.enabled=!1))}}return this._effectiveWeight=e,e}_updateTimeScale(t){let e=0;if(!this.paused){e=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let i=n.evaluate(t)[0];e*=i,t>n.parameterPositions[1]&&(e===0?this.paused=!0:(this._restoreTimeScale!==null&&(e=this._restoreTimeScale),this.timeScale=e),this.stopWarping())}}return this._effectiveTimeScale=e,e}_updateTime(t){let e=this._clip.duration,n=this.loop,i=this.time+t,r=this._loopCount,a=n===Pd;if(t===0)return r===-1?i:a&&(r&1)===1?e-i:i;if(n===Rd){r===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));t:{if(i>=e)i=e;else if(i<0)i=0;else{this.time=i;break t}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:t<0?-1:1})}}else{if(r===-1&&(t>=0?(r=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),i>=e||i<0){let o=Math.floor(i/e);i-=e*o,r+=Math.abs(o);let l=this.repetitions-r;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,i=t>0?e:0,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:t>0?1:-1});else{if(l===1){let c=t<0;this._setEndings(c,!c,a)}else this._setEndings(!1,!1,a);this._loopCount=r,this.time=i,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this._loopCount=r,this.time=i;if(a&&(r&1)===1)return e-i}return i}_setEndings(t,e,n){let i=this._interpolantSettings;n?(i.endingStart=Ji,i.endingEnd=Ji):(t?i.endingStart=this.zeroSlopeAtStart?Ji:Zi:i.endingStart=Br,e?i.endingEnd=this.zeroSlopeAtEnd?Ji:Zi:i.endingEnd=Br)}_scheduleFading(t,e,n){let i=this._mixer,r=i.time,a=this._weightInterpolant;a===null&&(a=i._lendControlInterpolant(),this._weightInterpolant=a);let o=a.parameterPositions,l=a.sampleValues;return o[0]=r,l[0]=e,o[1]=r+t,l[1]=n,this}},tv=new Float32Array(1),Gh=class extends bn{constructor(t){super(),this._root=t,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}_bindAction(t,e){let n=t._localRoot||this._root,i=t._clip.tracks,r=i.length,a=t._propertyBindings,o=t._interpolants,l=n.uuid,c=this._bindingsByRootAndName,h=c[l];h===void 0&&(h={},c[l]=h);for(let f=0;f!==r;++f){let u=i[f],d=u.name,p=h[d];if(p!==void 0)++p.referenceCount,a[f]=p;else{if(p=a[f],p!==void 0){p._cacheIndex===null&&(++p.referenceCount,this._addInactiveBinding(p,l,d));continue}let x=e&&e._propertyBindings[f].binding.parsedPath;p=new ml(me.create(n,d,x),u.ValueTypeName,u.getValueSize()),++p.referenceCount,this._addInactiveBinding(p,l,d),a[f]=p}o[f].resultBuffer=p.buffer}}_activateAction(t){if(!this._isActiveAction(t)){if(t._cacheIndex===null){let n=(t._localRoot||this._root).uuid,i=t._clip.uuid,r=this._actionsByClip[i];this._bindAction(t,r&&r.knownActions[0]),this._addInactiveAction(t,i,n)}let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let r=e[n];r.useCount++===0&&(this._lendBinding(r),r.saveOriginalState())}this._lendAction(t)}}_deactivateAction(t){if(this._isActiveAction(t)){let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let r=e[n];--r.useCount===0&&(r.restoreOriginalState(),this._takeBackBinding(r))}this._takeBackAction(t)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let t=this;this.stats={actions:{get total(){return t._actions.length},get inUse(){return t._nActiveActions}},bindings:{get total(){return t._bindings.length},get inUse(){return t._nActiveBindings}},controlInterpolants:{get total(){return t._controlInterpolants.length},get inUse(){return t._nActiveControlInterpolants}}}}_isActiveAction(t){let e=t._cacheIndex;return e!==null&&e<this._nActiveActions}_addInactiveAction(t,e,n){let i=this._actions,r=this._actionsByClip,a=r[e];if(a===void 0)a={knownActions:[t],actionByRoot:{}},t._byClipCacheIndex=0,r[e]=a;else{let o=a.knownActions;t._byClipCacheIndex=o.length,o.push(t)}t._cacheIndex=i.length,i.push(t),a.actionByRoot[n]=t}_removeInactiveAction(t){let e=this._actions,n=e[e.length-1],i=t._cacheIndex;n._cacheIndex=i,e[i]=n,e.pop(),t._cacheIndex=null;let r=t._clip.uuid,a=this._actionsByClip,o=a[r],l=o.knownActions,c=l[l.length-1],h=t._byClipCacheIndex;c._byClipCacheIndex=h,l[h]=c,l.pop(),t._byClipCacheIndex=null;let f=o.actionByRoot,u=(t._localRoot||this._root).uuid;delete f[u],l.length===0&&delete a[r],this._removeInactiveBindingsForAction(t)}_removeInactiveBindingsForAction(t){let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let r=e[n];--r.referenceCount===0&&this._removeInactiveBinding(r)}}_lendAction(t){let e=this._actions,n=t._cacheIndex,i=this._nActiveActions++,r=e[i];t._cacheIndex=i,e[i]=t,r._cacheIndex=n,e[n]=r}_takeBackAction(t){let e=this._actions,n=t._cacheIndex,i=--this._nActiveActions,r=e[i];t._cacheIndex=i,e[i]=t,r._cacheIndex=n,e[n]=r}_addInactiveBinding(t,e,n){let i=this._bindingsByRootAndName,r=this._bindings,a=i[e];a===void 0&&(a={},i[e]=a),a[n]=t,t._cacheIndex=r.length,r.push(t)}_removeInactiveBinding(t){let e=this._bindings,n=t.binding,i=n.rootNode.uuid,r=n.path,a=this._bindingsByRootAndName,o=a[i],l=e[e.length-1],c=t._cacheIndex;l._cacheIndex=c,e[c]=l,e.pop(),delete o[r],Object.keys(o).length===0&&delete a[i]}_lendBinding(t){let e=this._bindings,n=t._cacheIndex,i=this._nActiveBindings++,r=e[i];t._cacheIndex=i,e[i]=t,r._cacheIndex=n,e[n]=r}_takeBackBinding(t){let e=this._bindings,n=t._cacheIndex,i=--this._nActiveBindings,r=e[i];t._cacheIndex=i,e[i]=t,r._cacheIndex=n,e[n]=r}_lendControlInterpolant(){let t=this._controlInterpolants,e=this._nActiveControlInterpolants++,n=t[e];return n===void 0&&(n=new ca(new Float32Array(2),new Float32Array(2),1,tv),n.__cacheIndex=e,t[e]=n),n}_takeBackControlInterpolant(t){let e=this._controlInterpolants,n=t.__cacheIndex,i=--this._nActiveControlInterpolants,r=e[i];t.__cacheIndex=i,e[i]=t,r.__cacheIndex=n,e[n]=r}clipAction(t,e,n){let i=e||this._root,r=i.uuid,a=typeof t=="string"?os.findByName(i,t):t,o=a!==null?a.uuid:t,l=this._actionsByClip[o],c=null;if(n===void 0&&(a!==null?n=a.blendMode:n=ec),l!==void 0){let f=l.actionByRoot[r];if(f!==void 0&&f.blendMode===n)return f;c=l.knownActions[0],a===null&&(a=c._clip)}if(a===null)return null;let h=new gl(this,a,e,n);return this._bindAction(h,c),this._addInactiveAction(h,o,r),h}existingAction(t,e){let n=e||this._root,i=n.uuid,r=typeof t=="string"?os.findByName(n,t):t,a=r?r.uuid:t,o=this._actionsByClip[a];return o!==void 0&&o.actionByRoot[i]||null}stopAllAction(){let t=this._actions,e=this._nActiveActions;for(let n=e-1;n>=0;--n)t[n].stop();return this}update(t){t*=this.timeScale;let e=this._actions,n=this._nActiveActions,i=this.time+=t,r=Math.sign(t),a=this._accuIndex^=1;for(let c=0;c!==n;++c)e[c]._update(i,t,r,a);let o=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)o[c].apply(a);return this}setTime(t){this.time=0;for(let e=0;e<this._actions.length;e++)this._actions[e].time=0;return this.update(t)}getRoot(){return this._root}uncacheClip(t){let e=this._actions,n=t.uuid,i=this._actionsByClip,r=i[n];if(r!==void 0){let a=r.knownActions;for(let o=0,l=a.length;o!==l;++o){let c=a[o];this._deactivateAction(c);let h=c._cacheIndex,f=e[e.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,f._cacheIndex=h,e[h]=f,e.pop(),this._removeInactiveBindingsForAction(c)}delete i[n]}}uncacheRoot(t){let e=t.uuid,n=this._actionsByClip;for(let a in n){let o=n[a].actionByRoot,l=o[e];l!==void 0&&(this._deactivateAction(l),this._removeInactiveAction(l))}let i=this._bindingsByRootAndName,r=i[e];if(r!==void 0)for(let a in r){let o=r[a];o.restoreOriginalState(),this._removeInactiveBinding(o)}}uncacheAction(t,e){let n=this.existingAction(t,e);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}},Hh=class extends Hr{constructor(t=1,e=1,n=1,i={}){super(t,e,i),this.isRenderTarget3D=!0,this.depth=n;for(let r=0;r<this.textures.length;r++){let a=new Ps(null,t,e,n);a.isRenderTargetTexture=!0,a.renderTarget=this,this.textures[r]=a}this._setTextureOptions(i)}},Wh=class s{constructor(t){this.value=t}clone(){return new s(this.value.clone===void 0?this.value:this.value.clone())}},ev=0,Xh=class extends bn{constructor(){super(),this.isUniformsGroup=!0,Object.defineProperty(this,"id",{value:ev++}),this.name="",this.usage=sc,this.uniforms=[]}add(t){return this.uniforms.push(t),this}remove(t){let e=this.uniforms.indexOf(t);return e!==-1&&this.uniforms.splice(e,1),this}setName(t){return this.name=t,this}setUsage(t){return this.usage=t,this}dispose(){this.dispatchEvent({type:"dispose"})}copy(t){this.name=t.name,this.usage=t.usage;let e=t.uniforms;this.uniforms.length=0;for(let n=0,i=e.length;n<i;n++){let r=Array.isArray(e[n])?e[n]:[e[n]];for(let a=0;a<r.length;a++)this.uniforms.push(r[a].clone())}return this}clone(){return new this.constructor().copy(this)}},qh=class extends Fs{constructor(t,e,n=1){super(t,e),this.isInstancedInterleavedBuffer=!0,this.meshPerAttribute=n}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}clone(t){let e=super.clone(t);return e.meshPerAttribute=this.meshPerAttribute,e}toJSON(t){let e=super.toJSON(t);return e.isInstancedInterleavedBuffer=!0,e.meshPerAttribute=this.meshPerAttribute,e}},Yh=class{constructor(t,e,n,i,r,a=!1){this.isGLBufferAttribute=!0,this.name="",this.buffer=t,this.type=e,this.itemSize=n,this.elementSize=i,this.count=r,this.normalized=a,this.version=0}set needsUpdate(t){t===!0&&this.version++}setBuffer(t){return this.buffer=t,this}setType(t,e){return this.type=t,this.elementSize=e,this}setItemSize(t){return this.itemSize=t,this}setCount(t){return this.count=t,this}},Pm=new ee,Zh=class{constructor(t,e,n=0,i=1/0){this.ray=new wi(t,e),this.near=n,this.far=i,this.camera=null,this.layers=new Ls,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):Jt("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Pm.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Pm),this}intersectObject(t,e=!0,n=[]){return id(t,this,n,e),n.sort(Lm),n}intersectObjects(t,e=!0,n=[]){for(let i=0,r=t.length;i<r;i++)id(t[i],this,n,e);return n.sort(Lm),n}};function Lm(s,t){return s.distance-t.distance}function id(s,t,e,n){let i=!0;if(s.layers.test(t.layers)&&s.raycast(t,e)===!1&&(i=!1),i===!0&&n===!0){let r=s.children;for(let a=0,o=r.length;a<o;a++)id(r[a],t,e,!0)}}var Jh=class{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1,Nt("Clock: This module has been deprecated. Please use THREE.Timer instead.")}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let e=performance.now();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}},$h=class{constructor(t=1,e=0,n=0){this.radius=t,this.phi=e,this.theta=n}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=ne(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(ne(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}},Kh=class{constructor(t=1,e=0,n=0){this.radius=t,this.theta=e,this.y=n}set(t,e,n){return this.radius=t,this.theta=e,this.y=n,this}copy(t){return this.radius=t.radius,this.theta=t.theta,this.y=t.y,this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+n*n),this.theta=Math.atan2(t,n),this.y=e,this}clone(){return new this.constructor().copy(this)}},jh=class s{static{s.prototype.isMatrix2=!0}constructor(t,e,n,i){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,i){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=i,this}},Dm=new bt,xl=class{constructor(t=new bt(1/0,1/0),e=new bt(-1/0,-1/0)){this.isBox2=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Dm.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=1/0,this.max.x=this.max.y=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y}getCenter(t){return this.isEmpty()?t.set(0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Dm).distanceTo(t)}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},Nm=new U,ih=new U,Lr=new U,Dr=new U,Hf=new U,nv=new U,iv=new U,Qh=class{constructor(t=new U,e=new U){this.start=t,this.end=e}set(t,e){return this.start.copy(t),this.end.copy(e),this}copy(t){return this.start.copy(t.start),this.end.copy(t.end),this}getCenter(t){return t.addVectors(this.start,this.end).multiplyScalar(.5)}delta(t){return t.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(t,e){return this.delta(e).multiplyScalar(t).add(this.start)}closestPointToPointParameter(t,e){Nm.subVectors(t,this.start),ih.subVectors(this.end,this.start);let n=ih.dot(ih);if(n===0)return 0;let r=ih.dot(Nm)/n;return e&&(r=ne(r,0,1)),r}closestPointToPoint(t,e,n){let i=this.closestPointToPointParameter(t,e);return this.delta(n).multiplyScalar(i).add(this.start)}distanceSqToLine3(t,e=nv,n=iv){let i=10000000000000001e-32,r,a,o=this.start,l=t.start,c=this.end,h=t.end;Lr.subVectors(c,o),Dr.subVectors(h,l),Hf.subVectors(o,l);let f=Lr.dot(Lr),u=Dr.dot(Dr),d=Dr.dot(Hf);if(f<=i&&u<=i)return e.copy(o),n.copy(l),e.sub(n),e.dot(e);if(f<=i)r=0,a=d/u,a=ne(a,0,1);else{let p=Lr.dot(Hf);if(u<=i)a=0,r=ne(-p/f,0,1);else{let x=Lr.dot(Dr),g=f*u-x*x;g!==0?r=ne((x*d-p*u)/g,0,1):r=0,a=(x*r+d)/u,a<0?(a=0,r=ne(-p/f,0,1)):a>1&&(a=1,r=ne((x-p)/f,0,1))}}return e.copy(o).addScaledVector(Lr,r),n.copy(l).addScaledVector(Dr,a),e.distanceToSquared(n)}applyMatrix4(t){return this.start.applyMatrix4(t),this.end.applyMatrix4(t),this}equals(t){return t.start.equals(this.start)&&t.end.equals(this.end)}clone(){return new this.constructor().copy(this)}},Um=new U,tu=class extends he{constructor(t,e){super(),this.light=t,this.matrixAutoUpdate=!1,this.color=e,this.type="SpotLightHelper";let n=new te,i=[0,0,0,0,0,1,0,0,0,1,0,1,0,0,0,-1,0,1,0,0,0,0,1,1,0,0,0,0,-1,1];for(let a=0,o=1,l=32;a<l;a++,o++){let c=a/l*Math.PI*2,h=o/l*Math.PI*2;i.push(Math.cos(c),Math.sin(c),1,Math.cos(h),Math.sin(h),1)}n.setAttribute("position",new Ot(i,3));let r=new Xe({fog:!1,toneMapped:!1});this.cone=new In(n,r),this.add(this.cone),this.update()}dispose(){super.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}update(){this.light.updateWorldMatrix(!0,!1),this.light.target.updateWorldMatrix(!0,!1),this.parent?(this.parent.updateWorldMatrix(!0),this.matrix.copy(this.parent.matrixWorld).invert().multiply(this.light.matrixWorld)):this.matrix.copy(this.light.matrixWorld),this.matrixWorldNeedsUpdate=!0;let t=this.light.distance?this.light.distance:1e3,e=t*Math.tan(this.light.angle);this.cone.scale.set(e,e,t),Um.setFromMatrixPosition(this.light.target.matrixWorld),this.cone.lookAt(Um),this.color!==void 0?this.cone.material.color.set(this.color):this.cone.material.color.copy(this.light.color)}},Yi=new U,sh=new ee,Wf=new ee,eu=class extends In{constructor(t){let e=$0(t),n=new te,i=[],r=[];for(let c=0;c<e.length;c++){let h=e[c];h.parent&&h.parent.isBone&&(i.push(0,0,0),i.push(0,0,0),r.push(0,0,0),r.push(0,0,0))}n.setAttribute("position",new Ot(i,3)),n.setAttribute("color",new Ot(r,3));let a=new Xe({vertexColors:!0,depthTest:!1,depthWrite:!1,toneMapped:!1,transparent:!0});super(n,a),this.isSkeletonHelper=!0,this.type="SkeletonHelper",this.root=t,this.bones=e,this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1;let o=new Pt(255),l=new Pt(65280);this.setColors(o,l)}updateMatrixWorld(t){let e=this.bones,n=this.geometry,i=n.getAttribute("position");Wf.copy(this.root.matrixWorld).invert();for(let r=0,a=0;r<e.length;r++){let o=e[r];o.parent&&o.parent.isBone&&(sh.multiplyMatrices(Wf,o.matrixWorld),Yi.setFromMatrixPosition(sh),i.setXYZ(a,Yi.x,Yi.y,Yi.z),sh.multiplyMatrices(Wf,o.parent.matrixWorld),Yi.setFromMatrixPosition(sh),i.setXYZ(a+1,Yi.x,Yi.y,Yi.z),a+=2)}n.getAttribute("position").needsUpdate=!0,super.updateMatrixWorld(t)}setColors(t,e){let i=this.geometry.getAttribute("color");for(let r=0;r<i.count;r+=2)i.setXYZ(r,t.r,t.g,t.b),i.setXYZ(r+1,e.r,e.g,e.b);return i.needsUpdate=!0,this}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}};function $0(s){let t=[];s.isBone===!0&&t.push(s);for(let e=0;e<s.children.length;e++)t.push(...$0(s.children[e]));return t}var nu=class extends xe{constructor(t,e,n){let i=new as(e,4,2),r=new ze({wireframe:!0,fog:!1,toneMapped:!1});super(i,r),this.light=t,this.color=n,this.type="PointLightHelper",this.matrix=this.light.matrixWorld,this.matrixAutoUpdate=!1,this.update()}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}update(){this.matrixWorldNeedsUpdate=!0,this.light.updateWorldMatrix(!0,!1),this.color!==void 0?this.material.color.set(this.color):this.material.color.copy(this.light.color)}},sv=new U,Fm=new Pt,Om=new Pt,iu=class extends he{constructor(t,e,n){super(),this.light=t,this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1,this.color=n,this.type="HemisphereLightHelper";let i=new sa(e);i.rotateY(Math.PI*.5),this.material=new ze({wireframe:!0,fog:!1,toneMapped:!1}),this.color===void 0&&(this.material.vertexColors=!0);let r=i.getAttribute("position"),a=new Float32Array(r.count*3);i.setAttribute("color",new fe(a,3)),this.add(new xe(i,this.material)),this.update()}dispose(){super.dispose(),this.children[0].geometry.dispose(),this.children[0].material.dispose()}update(){let t=this.children[0];if(this.color!==void 0)this.material.color.set(this.color);else{let e=t.geometry.getAttribute("color");Fm.copy(this.light.color),Om.copy(this.light.groundColor);for(let n=0,i=e.count;n<i;n++){let r=n<i/2?Fm:Om;e.setXYZ(n,r.r,r.g,r.b)}e.needsUpdate=!0}this.matrixWorldNeedsUpdate=!0,this.light.updateWorldMatrix(!0,!1),t.lookAt(sv.setFromMatrixPosition(this.light.matrixWorld).negate())}},su=class extends In{constructor(t=10,e=10,n=4473924,i=8947848){n=new Pt(n),i=new Pt(i);let r=e/2,a=t/e,o=t/2,l=[],c=[];for(let u=0,d=0,p=-o;u<=e;u++,p+=a){l.push(-o,0,p,o,0,p),l.push(p,0,-o,p,0,o);let x=u===r?n:i;x.toArray(c,d),d+=3,x.toArray(c,d),d+=3,x.toArray(c,d),d+=3,x.toArray(c,d),d+=3}let h=new te;h.setAttribute("position",new Ot(l,3)),h.setAttribute("color",new Ot(c,3));let f=new Xe({vertexColors:!0,toneMapped:!1});super(h,f),this.type="GridHelper"}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},ru=class extends In{constructor(t=10,e=16,n=8,i=64,r=4473924,a=8947848){r=new Pt(r),a=new Pt(a);let o=[],l=[];if(e>1)for(let f=0;f<e;f++){let u=f/e*(Math.PI*2),d=Math.sin(u)*t,p=Math.cos(u)*t;o.push(0,0,0),o.push(d,0,p);let x=f&1?r:a;l.push(x.r,x.g,x.b),l.push(x.r,x.g,x.b)}for(let f=0;f<n;f++){let u=f&1?r:a,d=t-t/n*f;for(let p=0;p<i;p++){let x=p/i*(Math.PI*2),g=Math.sin(x)*d,m=Math.cos(x)*d;o.push(g,0,m),l.push(u.r,u.g,u.b),x=(p+1)/i*(Math.PI*2),g=Math.sin(x)*d,m=Math.cos(x)*d,o.push(g,0,m),l.push(u.r,u.g,u.b)}}let c=new te;c.setAttribute("position",new Ot(o,3)),c.setAttribute("color",new Ot(l,3));let h=new Xe({vertexColors:!0,toneMapped:!1});super(c,h),this.type="PolarGridHelper"}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},Bm=new U,rh=new U,zm=new U,au=class extends he{constructor(t,e,n){super(),this.light=t,this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1,this.color=n,this.type="DirectionalLightHelper",e===void 0&&(e=1);let i=new te;i.setAttribute("position",new Ot([-e,e,0,e,e,0,e,-e,0,-e,-e,0,-e,e,0],3));let r=new Xe({fog:!1,toneMapped:!1});this.lightPlane=new Jn(i,r),this.add(this.lightPlane),i=new te,i.setAttribute("position",new Ot([0,0,0,0,0,1],3)),this.targetLine=new Jn(i,r),this.add(this.targetLine),this.update()}dispose(){super.dispose(),this.lightPlane.geometry.dispose(),this.lightPlane.material.dispose(),this.targetLine.geometry.dispose(),this.targetLine.material.dispose()}update(){this.matrixWorldNeedsUpdate=!0,this.light.updateWorldMatrix(!0,!1),this.light.target.updateWorldMatrix(!0,!1),Bm.setFromMatrixPosition(this.light.matrixWorld),rh.setFromMatrixPosition(this.light.target.matrixWorld),zm.subVectors(rh,Bm),this.lightPlane.lookAt(rh),this.color!==void 0?(this.lightPlane.material.color.set(this.color),this.targetLine.material.color.set(this.color)):(this.lightPlane.material.color.copy(this.light.color),this.targetLine.material.color.copy(this.light.color)),this.targetLine.lookAt(rh),this.targetLine.scale.z=zm.length()}},ah=new U,Ce=new Xs,ou=class extends In{constructor(t){let e=new te,n=new Xe({color:16777215,vertexColors:!0,toneMapped:!1}),i=[],r=[],a={};o("n1","n2"),o("n2","n4"),o("n4","n3"),o("n3","n1"),o("f1","f2"),o("f2","f4"),o("f4","f3"),o("f3","f1"),o("n1","f1"),o("n2","f2"),o("n3","f3"),o("n4","f4"),o("p","n1"),o("p","n2"),o("p","n3"),o("p","n4"),o("u1","u2"),o("u2","u3"),o("u3","u1"),o("c","t"),o("p","c"),o("cn1","cn2"),o("cn3","cn4"),o("cf1","cf2"),o("cf3","cf4");function o(p,x){l(p),l(x)}function l(p){i.push(0,0,0),r.push(0,0,0),a[p]===void 0&&(a[p]=[]),a[p].push(i.length/3-1)}e.setAttribute("position",new Ot(i,3)),e.setAttribute("color",new Ot(r,3)),super(e,n),this.type="CameraHelper",this.camera=t,this.camera.updateProjectionMatrix&&this.camera.updateProjectionMatrix(),this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1,this.pointMap=a,this.update();let c=new Pt(16755200),h=new Pt(16711680),f=new Pt(43775),u=new Pt(16777215),d=new Pt(3355443);this.setColors(c,h,f,u,d)}setColors(t,e,n,i,r){let o=this.geometry.getAttribute("color");return o.setXYZ(0,t.r,t.g,t.b),o.setXYZ(1,t.r,t.g,t.b),o.setXYZ(2,t.r,t.g,t.b),o.setXYZ(3,t.r,t.g,t.b),o.setXYZ(4,t.r,t.g,t.b),o.setXYZ(5,t.r,t.g,t.b),o.setXYZ(6,t.r,t.g,t.b),o.setXYZ(7,t.r,t.g,t.b),o.setXYZ(8,t.r,t.g,t.b),o.setXYZ(9,t.r,t.g,t.b),o.setXYZ(10,t.r,t.g,t.b),o.setXYZ(11,t.r,t.g,t.b),o.setXYZ(12,t.r,t.g,t.b),o.setXYZ(13,t.r,t.g,t.b),o.setXYZ(14,t.r,t.g,t.b),o.setXYZ(15,t.r,t.g,t.b),o.setXYZ(16,t.r,t.g,t.b),o.setXYZ(17,t.r,t.g,t.b),o.setXYZ(18,t.r,t.g,t.b),o.setXYZ(19,t.r,t.g,t.b),o.setXYZ(20,t.r,t.g,t.b),o.setXYZ(21,t.r,t.g,t.b),o.setXYZ(22,t.r,t.g,t.b),o.setXYZ(23,t.r,t.g,t.b),o.setXYZ(24,e.r,e.g,e.b),o.setXYZ(25,e.r,e.g,e.b),o.setXYZ(26,e.r,e.g,e.b),o.setXYZ(27,e.r,e.g,e.b),o.setXYZ(28,e.r,e.g,e.b),o.setXYZ(29,e.r,e.g,e.b),o.setXYZ(30,e.r,e.g,e.b),o.setXYZ(31,e.r,e.g,e.b),o.setXYZ(32,n.r,n.g,n.b),o.setXYZ(33,n.r,n.g,n.b),o.setXYZ(34,n.r,n.g,n.b),o.setXYZ(35,n.r,n.g,n.b),o.setXYZ(36,n.r,n.g,n.b),o.setXYZ(37,n.r,n.g,n.b),o.setXYZ(38,i.r,i.g,i.b),o.setXYZ(39,i.r,i.g,i.b),o.setXYZ(40,r.r,r.g,r.b),o.setXYZ(41,r.r,r.g,r.b),o.setXYZ(42,r.r,r.g,r.b),o.setXYZ(43,r.r,r.g,r.b),o.setXYZ(44,r.r,r.g,r.b),o.setXYZ(45,r.r,r.g,r.b),o.setXYZ(46,r.r,r.g,r.b),o.setXYZ(47,r.r,r.g,r.b),o.setXYZ(48,r.r,r.g,r.b),o.setXYZ(49,r.r,r.g,r.b),o.needsUpdate=!0,this}update(){let t=this.geometry,e=this.pointMap,n=1,i=1,r,a;if(Ce.projectionMatrixInverse.copy(this.camera.projectionMatrixInverse),this.camera.reversedDepth===!0)r=1,a=0;else if(this.camera.coordinateSystem===Sn)r=-1,a=1;else if(this.camera.coordinateSystem===Ki)r=0,a=1;else throw new Error("THREE.CameraHelper.update(): Invalid coordinate system: "+this.camera.coordinateSystem);De("c",e,t,Ce,0,0,r),De("t",e,t,Ce,0,0,a),De("n1",e,t,Ce,-n,-i,r),De("n2",e,t,Ce,n,-i,r),De("n3",e,t,Ce,-n,i,r),De("n4",e,t,Ce,n,i,r),De("f1",e,t,Ce,-n,-i,a),De("f2",e,t,Ce,n,-i,a),De("f3",e,t,Ce,-n,i,a),De("f4",e,t,Ce,n,i,a),De("u1",e,t,Ce,n*.7,i*1.1,r),De("u2",e,t,Ce,-n*.7,i*1.1,r),De("u3",e,t,Ce,0,i*2,r),De("cf1",e,t,Ce,-n,0,a),De("cf2",e,t,Ce,n,0,a),De("cf3",e,t,Ce,0,-i,a),De("cf4",e,t,Ce,0,i,a),De("cn1",e,t,Ce,-n,0,r),De("cn2",e,t,Ce,n,0,r),De("cn3",e,t,Ce,0,-i,r),De("cn4",e,t,Ce,0,i,r),t.getAttribute("position").needsUpdate=!0}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}};function De(s,t,e,n,i,r,a){ah.set(i,r,a).unproject(n);let o=t[s];if(o!==void 0){let l=e.getAttribute("position");for(let c=0,h=o.length;c<h;c++)l.setXYZ(o[c],ah.x,ah.y,ah.z)}}var oh=new ke,lu=class extends In{constructor(t,e=16776960){let n=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),i=new Float32Array(24),r=new te;r.setIndex(new fe(n,1)),r.setAttribute("position",new fe(i,3)),super(r,new Xe({color:e,toneMapped:!1})),this.object=t,this.type="BoxHelper",this.matrixAutoUpdate=!1,this.update()}update(){if(this.object!==void 0&&oh.setFromObject(this.object),oh.isEmpty())return;let t=oh.min,e=oh.max,n=this.geometry.attributes.position,i=n.array;i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=t.x,i[4]=e.y,i[5]=e.z,i[6]=t.x,i[7]=t.y,i[8]=e.z,i[9]=e.x,i[10]=t.y,i[11]=e.z,i[12]=e.x,i[13]=e.y,i[14]=t.z,i[15]=t.x,i[16]=e.y,i[17]=t.z,i[18]=t.x,i[19]=t.y,i[20]=t.z,i[21]=e.x,i[22]=t.y,i[23]=t.z,n.needsUpdate=!0,this.geometry.computeBoundingSphere()}setFromObject(t){return this.object=t,this.update(),this}copy(t,e){return super.copy(t,e),this.object=t.object,this}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},cu=class extends In{constructor(t,e=16776960){let n=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),i=[1,1,1,-1,1,1,-1,-1,1,1,-1,1,1,1,-1,-1,1,-1,-1,-1,-1,1,-1,-1],r=new te;r.setIndex(new fe(n,1)),r.setAttribute("position",new Ot(i,3)),super(r,new Xe({color:e,toneMapped:!1})),this.box=t,this.type="Box3Helper",this.geometry.computeBoundingSphere()}updateMatrixWorld(t){let e=this.box;e.isEmpty()||(e.getCenter(this.position),e.getSize(this.scale),this.scale.multiplyScalar(.5),super.updateMatrixWorld(t))}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},hu=class extends Jn{constructor(t,e=1,n=16776960){let i=n,r=[1,-1,0,-1,1,0,-1,-1,0,1,1,0,-1,1,0,-1,-1,0,1,-1,0,1,1,0],a=new te;a.setAttribute("position",new Ot(r,3)),a.computeBoundingSphere(),super(a,new Xe({color:i,toneMapped:!1})),this.type="PlaneHelper",this.plane=t,this.size=e;let o=[1,1,0,-1,1,0,-1,-1,0,1,1,0,-1,-1,0,1,-1,0],l=new te;l.setAttribute("position",new Ot(o,3)),l.computeBoundingSphere(),this.add(new xe(l,new ze({color:i,opacity:.2,transparent:!0,depthWrite:!1,toneMapped:!1})))}updateMatrixWorld(t){this.position.set(0,0,0),this.scale.set(.5*this.size,.5*this.size,1),this.lookAt(this.plane.normal),this.translateZ(-this.plane.constant),super.updateMatrixWorld(t)}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose(),this.children[0].geometry.dispose(),this.children[0].material.dispose()}},km=new U,lh,Xf,uu=class extends he{constructor(t=new U(0,0,1),e=new U(0,0,0),n=1,i=16776960,r=n*.2,a=r*.2){super(),this.type="ArrowHelper",lh===void 0&&(lh=new te,lh.setAttribute("position",new Ot([0,0,0,0,1,0],3)),Xf=new Kr(.5,1,5,1),Xf.translate(0,-.5,0)),this.position.copy(e),this.line=new Jn(lh,new Xe({color:i,toneMapped:!1})),this.line.matrixAutoUpdate=!1,this.add(this.line),this.cone=new xe(Xf,new ze({color:i,toneMapped:!1})),this.cone.matrixAutoUpdate=!1,this.add(this.cone),this.setDirection(t),this.setLength(n,r,a)}setDirection(t){if(t.y>.99999)this.quaternion.set(0,0,0,1);else if(t.y<-.99999)this.quaternion.set(1,0,0,0);else{km.set(t.z,0,-t.x).normalize();let e=Math.acos(t.y);this.quaternion.setFromAxisAngle(km,e)}}setLength(t,e=t*.2,n=e*.2){this.line.scale.set(1,Math.max(1e-4,t-e),1),this.line.updateMatrix(),this.cone.scale.set(n,e,n),this.cone.position.y=t,this.cone.updateMatrix()}setColor(t){this.line.material.color.set(t),this.cone.material.color.set(t)}copy(t){return super.copy(t,!1),this.line.copy(t.line),this.cone.copy(t.cone),this}dispose(){super.dispose(),this.line.geometry.dispose(),this.line.material.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}},fu=class extends In{constructor(t=1){let e=[0,0,0,t,0,0,0,0,0,0,t,0,0,0,0,0,0,t],n=[1,0,0,1,.6,0,0,1,0,.6,1,0,0,0,1,0,.6,1],i=new te;i.setAttribute("position",new Ot(e,3)),i.setAttribute("color",new Ot(n,3));let r=new Xe({vertexColors:!0,toneMapped:!1});super(i,r),this.type="AxesHelper"}setColors(t,e,n){let i=new Pt,r=this.geometry.attributes.color.array;return i.set(t),i.toArray(r,0),i.toArray(r,3),i.set(e),i.toArray(r,6),i.toArray(r,9),i.set(n),i.toArray(r,12),i.toArray(r,15),this.geometry.attributes.color.needsUpdate=!0,this}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},du=class{constructor(){this.type="ShapePath",this.color=new Pt,this.subPaths=[],this.currentPath=null,this.userData={}}moveTo(t,e){return this.currentPath=new ss,this.subPaths.push(this.currentPath),this.currentPath.moveTo(t,e),this}lineTo(t,e){return this.currentPath.lineTo(t,e),this}quadraticCurveTo(t,e,n,i){return this.currentPath.quadraticCurveTo(t,e,n,i),this}bezierCurveTo(t,e,n,i,r,a){return this.currentPath.bezierCurveTo(t,e,n,i,r,a),this}splineThru(t){return this.currentPath.splineThru(t),this}toShapes(){function t(l,c){let h=!1,f=c.length;for(let u=0,d=f-1;u<f;d=u++){let p=c[u],x=c[d];p.y>l.y!=x.y>l.y&&l.x<(x.x-p.x)*(l.y-p.y)/(x.y-p.y)+p.x&&(h=!h)}return h}function e(l,c){let h=c.getCenter(new bt);if(t(h,l))return h;let f=h.y,u=[],d=l.length;for(let p=0;p<d;p++){let x=l[p],g=l[(p+1)%d];if(x.y>f!=g.y>f){let m=x.x+(f-x.y)*(g.x-x.x)/(g.y-x.y);u.push(m)}}return u.length>1&&(u.sort((p,x)=>p-x),h.x=(u[0]+u[1])/2),h}let n=this.userData.style&&this.userData.style.fillRule||"nonzero";n!=="nonzero"&&n!=="evenodd"&&(Nt('Fill-rule "'+n+'" is not supported, falling back to "nonzero".'),n="nonzero");let i=n==="nonzero"?(l=>l!==0):(l=>(l&1)!==0),r=[];for(let l of this.subPaths){let c=l.getPoints();if(c.length<3)continue;let h=Fn.area(c);if(h===0)continue;let f=new xl;for(let u=0;u<c.length;u++)f.expandByPoint(c[u]);r.push({subPath:l,points:c,boundingBox:f,interiorPoint:e(c,f),absArea:Math.abs(h),winding:h<0?-1:1,container:null,exclude:!1,role:null})}r.sort((l,c)=>c.absArea-l.absArea);for(let l=0;l<r.length;l++){let c=r[l],h=0;for(let f=l-1;f>=0;f--){let u=r[f];if(u.boundingBox.containsBox(c.boundingBox)&&t(c.interiorPoint,u.points)){c.container=u.exclude?u.container:u,h=u.winding,c.winding+=h;break}}i(c.winding)===i(h)&&(c.exclude=!0)}for(let l of r)l.exclude||(l.role=l.container===null||l.container.role==="hole"?"outer":"hole");let a=[],o=new Map;for(let l of r){if(l.exclude||l.role!=="outer")continue;let c=new rs;c.curves=l.subPath.curves,a.push(c),o.set(l,c)}for(let l of r){if(l.exclude||l.role!=="hole")continue;let c=o.get(l.container);if(!c)continue;let h=new ss;h.curves=l.subPath.curves,c.holes.push(h)}return a}},pu=class extends bn{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}};function rv(s,t){let e=s.image&&s.image.width?s.image.width/s.image.height:1;return e>t?(s.repeat.x=1,s.repeat.y=e/t,s.offset.x=0,s.offset.y=(1-s.repeat.y)/2):(s.repeat.x=t/e,s.repeat.y=1,s.offset.x=(1-s.repeat.x)/2,s.offset.y=0),s}function av(s,t){let e=s.image&&s.image.width?s.image.width/s.image.height:1;return e>t?(s.repeat.x=t/e,s.repeat.y=1,s.offset.x=(1-s.repeat.x)/2,s.offset.y=0):(s.repeat.x=1,s.repeat.y=e/t,s.offset.x=0,s.offset.y=(1-s.repeat.y)/2),s}function ov(s){return s.repeat.x=1,s.repeat.y=1,s.offset.x=0,s.offset.y=0,s}function Ou(s,t,e,n){let i=lv(n);switch(e){case Du:return s*t;case Sl:return s*t/i.components*i.byteLength;case Sa:return s*t/i.components*i.byteLength;case Ni:return s*t*2/i.components*i.byteLength;case bl:return s*t*2/i.components*i.byteLength;case Nu:return s*t*3/i.components*i.byteLength;case ln:return s*t*4/i.components*i.byteLength;case wl:return s*t*4/i.components*i.byteLength;case ba:case wa:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Ta:case Aa:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Al:case Cl:return Math.max(s,16)*Math.max(t,8)/4;case Tl:case El:return Math.max(s,8)*Math.max(t,8)/2;case Rl:case Il:case Ll:case Dl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Pl:case Ea:case Nl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Ul:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Fl:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case Ol:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case Bl:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case zl:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case kl:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case Vl:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case Gl:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case Hl:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case Wl:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case Xl:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case ql:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case Yl:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Zl:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Jl:case $l:case Kl:return Math.ceil(s/4)*Math.ceil(t/4)*16;case jl:case Ql:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Ca:case tc:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function lv(s){switch(s){case gn:case Ru:return{byteLength:1,components:1};case Ks:case Iu:case kn:return{byteLength:2,components:1};case yl:case Ml:return{byteLength:2,components:4};case Pn:case vl:case on:return{byteLength:4,components:1};case Pu:case Lu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}var mu=class{static contain(t,e){return rv(t,e)}static cover(t,e){return av(t,e)}static fill(t){return ov(t)}static getByteLength(t,e,n,i){return Ou(t,e,n,i)}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?Nt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");function _g(){let s=null,t=!1,e=null,n=null;function i(r,a){n=s.requestAnimationFrame(i),e(r,a)}return{start:function(){t!==!0&&e!==null&&s!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function cv(s){let t=new WeakMap;function e(o,l){let c=o.array,h=o.usage,f=c.byteLength,u=s.createBuffer();s.bindBuffer(l,u),s.bufferData(l,c,h),o.onUploadCallback();let d;if(c instanceof Float32Array)d=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=s.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=s.HALF_FLOAT:d=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=s.SHORT;else if(c instanceof Uint32Array)d=s.UNSIGNED_INT;else if(c instanceof Int32Array)d=s.INT;else if(c instanceof Int8Array)d=s.BYTE;else if(c instanceof Uint8Array)d=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:f}}function n(o,l,c){let h=l.array,f=l.updateRanges;if(s.bindBuffer(c,o),f.length===0)s.bufferSubData(c,0,h);else{f.sort((d,p)=>d.start-p.start);let u=0;for(let d=1;d<f.length;d++){let p=f[u],x=f[d];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++u,f[u]=x)}f.length=u+1;for(let d=0,p=f.length;d<p;d++){let x=f[d];s.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:i,remove:r,update:a}}var hv=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,uv=`#ifdef USE_ALPHAHASH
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
#endif`,fv=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,dv=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,pv=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,mv=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,gv=`#ifdef USE_AOMAP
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
#endif`,xv=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,_v=`#ifdef USE_BATCHING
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
#endif`,vv=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,yv=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Mv=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Sv=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,bv=`#ifdef USE_IRIDESCENCE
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
#endif`,wv=`#ifdef USE_BUMPMAP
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
#endif`,Tv=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Av=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Ev=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Cv=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Rv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Iv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Pv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Lv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Dv=`#define PI 3.141592653589793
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
} // validated`,Nv=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Uv=`vec3 transformedNormal = objectNormal;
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
#endif`,Fv=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ov=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Bv=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,zv=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,kv="gl_FragColor = linearToOutputTexel( gl_FragColor );",Vv=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Gv=`#ifdef USE_ENVMAP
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
#endif`,Hv=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Wv=`#ifdef USE_ENVMAP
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
#endif`,Xv=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,qv=`#ifdef USE_ENVMAP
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
#endif`,Yv=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Zv=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Jv=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,$v=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Kv=`#ifdef USE_GRADIENTMAP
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
}`,jv=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Qv=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,t1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,e1=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,n1=`#ifdef USE_ENVMAP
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
#endif`,i1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,s1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,r1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,a1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,o1=`PhysicalMaterial material;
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
#endif`,l1=`uniform sampler2D dfgLUT;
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
}`,c1=`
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
#endif`,h1=`#if defined( RE_IndirectDiffuse )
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
#endif`,u1=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,f1=`#ifdef USE_LIGHT_PROBES_GRID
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
#endif`,d1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,p1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,m1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,g1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,x1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,_1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,v1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,y1=`#if defined( USE_POINTS_UV )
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
#endif`,M1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,S1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,b1=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,w1=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,T1=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,A1=`#ifdef USE_MORPHTARGETS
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
#endif`,E1=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,C1=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,R1=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,I1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,P1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,L1=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,D1=`#ifdef USE_NORMALMAP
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
#endif`,N1=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,U1=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,F1=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,O1=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,B1=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,z1=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,k1=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,V1=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,G1=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,H1=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,W1=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,X1=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,q1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Y1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Z1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,J1=`float getShadowMask() {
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
}`,$1=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,K1=`#ifdef USE_SKINNING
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
#endif`,j1=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Q1=`#ifdef USE_SKINNING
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
#endif`,ty=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,ey=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ny=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,iy=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,sy=`#ifdef USE_TRANSMISSION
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
#endif`,ry=`#ifdef USE_TRANSMISSION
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
#endif`,ay=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,oy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ly=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,cy=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,hy=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,uy=`uniform sampler2D t2D;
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
}`,fy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,dy=`#ifdef ENVMAP_TYPE_CUBE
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
}`,py=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,my=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,gy=`#include <common>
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
}`,xy=`#if DEPTH_PACKING == 3200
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
}`,_y=`#define DISTANCE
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
}`,vy=`#define DISTANCE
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
}`,yy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,My=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Sy=`uniform float scale;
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
}`,by=`uniform vec3 diffuse;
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
}`,wy=`#include <common>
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
}`,Ty=`uniform vec3 diffuse;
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
}`,Ay=`#define LAMBERT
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
}`,Ey=`#define LAMBERT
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
}`,Cy=`#define MATCAP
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
}`,Ry=`#define MATCAP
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
}`,Iy=`#define NORMAL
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
}`,Py=`#define NORMAL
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
}`,Ly=`#define PHONG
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
}`,Dy=`#define PHONG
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
}`,Ny=`#define STANDARD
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
}`,Uy=`#define STANDARD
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
}`,Fy=`#define TOON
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
}`,Oy=`#define TOON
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
}`,By=`uniform float size;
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
}`,zy=`uniform vec3 diffuse;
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
}`,ky=`#include <common>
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
}`,Vy=`uniform vec3 color;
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
}`,Gy=`uniform float rotation;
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
}`,Hy=`uniform vec3 diffuse;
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
}`,re={alphahash_fragment:hv,alphahash_pars_fragment:uv,alphamap_fragment:fv,alphamap_pars_fragment:dv,alphatest_fragment:pv,alphatest_pars_fragment:mv,aomap_fragment:gv,aomap_pars_fragment:xv,batching_pars_vertex:_v,batching_vertex:vv,begin_vertex:yv,beginnormal_vertex:Mv,bsdfs:Sv,iridescence_fragment:bv,bumpmap_pars_fragment:wv,clipping_planes_fragment:Tv,clipping_planes_pars_fragment:Av,clipping_planes_pars_vertex:Ev,clipping_planes_vertex:Cv,color_fragment:Rv,color_pars_fragment:Iv,color_pars_vertex:Pv,color_vertex:Lv,common:Dv,cube_uv_reflection_fragment:Nv,defaultnormal_vertex:Uv,displacementmap_pars_vertex:Fv,displacementmap_vertex:Ov,emissivemap_fragment:Bv,emissivemap_pars_fragment:zv,colorspace_fragment:kv,colorspace_pars_fragment:Vv,envmap_fragment:Gv,envmap_common_pars_fragment:Hv,envmap_pars_fragment:Wv,envmap_pars_vertex:Xv,envmap_physical_pars_fragment:n1,envmap_vertex:qv,fog_vertex:Yv,fog_pars_vertex:Zv,fog_fragment:Jv,fog_pars_fragment:$v,gradientmap_pars_fragment:Kv,lightmap_pars_fragment:jv,lights_lambert_fragment:Qv,lights_lambert_pars_fragment:t1,lights_pars_begin:e1,lights_toon_fragment:i1,lights_toon_pars_fragment:s1,lights_phong_fragment:r1,lights_phong_pars_fragment:a1,lights_physical_fragment:o1,lights_physical_pars_fragment:l1,lights_fragment_begin:c1,lights_fragment_maps:h1,lights_fragment_end:u1,lightprobes_pars_fragment:f1,logdepthbuf_fragment:d1,logdepthbuf_pars_fragment:p1,logdepthbuf_pars_vertex:m1,logdepthbuf_vertex:g1,map_fragment:x1,map_pars_fragment:_1,map_particle_fragment:v1,map_particle_pars_fragment:y1,metalnessmap_fragment:M1,metalnessmap_pars_fragment:S1,morphinstance_vertex:b1,morphcolor_vertex:w1,morphnormal_vertex:T1,morphtarget_pars_vertex:A1,morphtarget_vertex:E1,normal_fragment_begin:C1,normal_fragment_maps:R1,normal_pars_fragment:I1,normal_pars_vertex:P1,normal_vertex:L1,normalmap_pars_fragment:D1,clearcoat_normal_fragment_begin:N1,clearcoat_normal_fragment_maps:U1,clearcoat_pars_fragment:F1,iridescence_pars_fragment:O1,opaque_fragment:B1,packing:z1,premultiplied_alpha_fragment:k1,project_vertex:V1,dithering_fragment:G1,dithering_pars_fragment:H1,roughnessmap_fragment:W1,roughnessmap_pars_fragment:X1,shadowmap_pars_fragment:q1,shadowmap_pars_vertex:Y1,shadowmap_vertex:Z1,shadowmask_pars_fragment:J1,skinbase_vertex:$1,skinning_pars_vertex:K1,skinning_vertex:j1,skinnormal_vertex:Q1,specularmap_fragment:ty,specularmap_pars_fragment:ey,tonemapping_fragment:ny,tonemapping_pars_fragment:iy,transmission_fragment:sy,transmission_pars_fragment:ry,uv_pars_fragment:ay,uv_pars_vertex:oy,uv_vertex:ly,worldpos_vertex:cy,background_vert:hy,background_frag:uy,backgroundCube_vert:fy,backgroundCube_frag:dy,cube_vert:py,cube_frag:my,depth_vert:gy,depth_frag:xy,distance_vert:_y,distance_frag:vy,equirect_vert:yy,equirect_frag:My,linedashed_vert:Sy,linedashed_frag:by,meshbasic_vert:wy,meshbasic_frag:Ty,meshlambert_vert:Ay,meshlambert_frag:Ey,meshmatcap_vert:Cy,meshmatcap_frag:Ry,meshnormal_vert:Iy,meshnormal_frag:Py,meshphong_vert:Ly,meshphong_frag:Dy,meshphysical_vert:Ny,meshphysical_frag:Uy,meshtoon_vert:Fy,meshtoon_frag:Oy,points_vert:By,points_frag:zy,shadow_vert:ky,shadow_frag:Vy,sprite_vert:Gy,sprite_frag:Hy},Ft={common:{diffuse:{value:new Pt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ie},alphaMap:{value:null},alphaMapTransform:{value:new ie},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ie}},envmap:{envMap:{value:null},envMapRotation:{value:new ie},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ie}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ie}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ie},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ie},normalScale:{value:new bt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ie},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ie}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ie}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ie}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Pt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new U},probesMax:{value:new U},probesResolution:{value:new U}},points:{diffuse:{value:new Pt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ie},alphaTest:{value:0},uvTransform:{value:new ie}},sprite:{diffuse:{value:new Pt(16777215)},opacity:{value:1},center:{value:new bt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ie},alphaMap:{value:null},alphaMapTransform:{value:new ie},alphaTest:{value:0}}},ni={basic:{uniforms:cn([Ft.common,Ft.specularmap,Ft.envmap,Ft.aomap,Ft.lightmap,Ft.fog]),vertexShader:re.meshbasic_vert,fragmentShader:re.meshbasic_frag},lambert:{uniforms:cn([Ft.common,Ft.specularmap,Ft.envmap,Ft.aomap,Ft.lightmap,Ft.emissivemap,Ft.bumpmap,Ft.normalmap,Ft.displacementmap,Ft.fog,Ft.lights,{emissive:{value:new Pt(0)},envMapIntensity:{value:1}}]),vertexShader:re.meshlambert_vert,fragmentShader:re.meshlambert_frag},phong:{uniforms:cn([Ft.common,Ft.specularmap,Ft.envmap,Ft.aomap,Ft.lightmap,Ft.emissivemap,Ft.bumpmap,Ft.normalmap,Ft.displacementmap,Ft.fog,Ft.lights,{emissive:{value:new Pt(0)},specular:{value:new Pt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:re.meshphong_vert,fragmentShader:re.meshphong_frag},standard:{uniforms:cn([Ft.common,Ft.envmap,Ft.aomap,Ft.lightmap,Ft.emissivemap,Ft.bumpmap,Ft.normalmap,Ft.displacementmap,Ft.roughnessmap,Ft.metalnessmap,Ft.fog,Ft.lights,{emissive:{value:new Pt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:re.meshphysical_vert,fragmentShader:re.meshphysical_frag},toon:{uniforms:cn([Ft.common,Ft.aomap,Ft.lightmap,Ft.emissivemap,Ft.bumpmap,Ft.normalmap,Ft.displacementmap,Ft.gradientmap,Ft.fog,Ft.lights,{emissive:{value:new Pt(0)}}]),vertexShader:re.meshtoon_vert,fragmentShader:re.meshtoon_frag},matcap:{uniforms:cn([Ft.common,Ft.bumpmap,Ft.normalmap,Ft.displacementmap,Ft.fog,{matcap:{value:null}}]),vertexShader:re.meshmatcap_vert,fragmentShader:re.meshmatcap_frag},points:{uniforms:cn([Ft.points,Ft.fog]),vertexShader:re.points_vert,fragmentShader:re.points_frag},dashed:{uniforms:cn([Ft.common,Ft.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:re.linedashed_vert,fragmentShader:re.linedashed_frag},depth:{uniforms:cn([Ft.common,Ft.displacementmap]),vertexShader:re.depth_vert,fragmentShader:re.depth_frag},normal:{uniforms:cn([Ft.common,Ft.bumpmap,Ft.normalmap,Ft.displacementmap,{opacity:{value:1}}]),vertexShader:re.meshnormal_vert,fragmentShader:re.meshnormal_frag},sprite:{uniforms:cn([Ft.sprite,Ft.fog]),vertexShader:re.sprite_vert,fragmentShader:re.sprite_frag},background:{uniforms:{uvTransform:{value:new ie},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:re.background_vert,fragmentShader:re.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ie}},vertexShader:re.backgroundCube_vert,fragmentShader:re.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:re.cube_vert,fragmentShader:re.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:re.equirect_vert,fragmentShader:re.equirect_frag},distance:{uniforms:cn([Ft.common,Ft.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:re.distance_vert,fragmentShader:re.distance_frag},shadow:{uniforms:cn([Ft.lights,Ft.fog,{color:{value:new Pt(0)},opacity:{value:1}}]),vertexShader:re.shadow_vert,fragmentShader:re.shadow_frag}};ni.physical={uniforms:cn([ni.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ie},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ie},clearcoatNormalScale:{value:new bt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ie},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ie},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ie},sheen:{value:0},sheenColor:{value:new Pt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ie},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ie},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ie},transmissionSamplerSize:{value:new bt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ie},attenuationDistance:{value:0},attenuationColor:{value:new Pt(0)},specularColor:{value:new Pt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ie},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ie},anisotropyVector:{value:new bt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ie}}]),vertexShader:re.meshphysical_vert,fragmentShader:re.meshphysical_frag};var Bu={r:0,b:0,g:0},Wy=new ee,vg=new ie;vg.set(-1,0,0,0,1,0,0,0,1);function Xy(s,t,e,n,i,r){let a=new Pt(0),o=i===!0?0:1,l,c,h=null,f=0,u=null;function d(y){let w=y.isScene===!0?y.background:null;if(w&&w.isTexture){let M=y.backgroundBlurriness>0;w=t.get(w,M)}return w}function p(y){let w=!1,M=d(y);M===null?g(a,o):M&&M.isColor&&(g(M,1),w=!0);let A=s.xr.getEnvironmentBlendMode();A==="additive"?e.buffers.color.setClear(0,0,0,1,r):A==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||w)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function x(y,w){let M=d(w);M&&(M.isCubeTexture||M.mapping===Js)?(c===void 0&&(c=new xe(new $n(1,1,1),new Ne({name:"BackgroundCubeMaterial",uniforms:Qs(ni.backgroundCube.uniforms),vertexShader:ni.backgroundCube.vertexShader,fragmentShader:ni.backgroundCube.fragmentShader,side:qe,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(A,T,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=M,c.material.uniforms.backgroundBlurriness.value=w.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Wy.makeRotationFromEuler(w.backgroundRotation)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(vg),c.material.toneMapped=oe.getTransfer(M.colorSpace)!==de,(h!==M||f!==M.version||u!==s.toneMapping)&&(c.material.needsUpdate=!0,h=M,f=M.version,u=s.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null)):M&&M.isTexture&&(l===void 0&&(l=new xe(new Ci(2,2),new Ne({name:"BackgroundMaterial",uniforms:Qs(ni.background.uniforms),vertexShader:ni.background.vertexShader,fragmentShader:ni.background.fragmentShader,side:jn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=M,l.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,l.material.toneMapped=oe.getTransfer(M.colorSpace)!==de,M.matrixAutoUpdate===!0&&M.updateMatrix(),l.material.uniforms.uvTransform.value.copy(M.matrix),(h!==M||f!==M.version||u!==s.toneMapping)&&(l.material.needsUpdate=!0,h=M,f=M.version,u=s.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function g(y,w){y.getRGB(Bu,Wd(s)),e.buffers.color.setClear(Bu.r,Bu.g,Bu.b,w,r)}function m(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(y,w=1){a.set(y),o=w,g(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(y){o=y,g(a,o)},render:p,addToRenderList:x,dispose:m}}function qy(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=u(null),r=i,a=!1;function o(N,B,G,k,K){let j=!1,at=f(N,k,G,B);r!==at&&(r=at,c(r.object)),j=d(N,k,G,K),j&&p(N,k,G,K),K!==null&&t.update(K,s.ELEMENT_ARRAY_BUFFER),(j||a)&&(a=!1,M(N,B,G,k),K!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(K).buffer))}function l(){return s.createVertexArray()}function c(N){return s.bindVertexArray(N)}function h(N){return s.deleteVertexArray(N)}function f(N,B,G,k){let K=k.wireframe===!0,j=n[B.id];j===void 0&&(j={},n[B.id]=j);let at=N.isInstancedMesh===!0?N.id:0,gt=j[at];gt===void 0&&(gt={},j[at]=gt);let Q=gt[G.id];Q===void 0&&(Q={},gt[G.id]=Q);let tt=Q[K];return tt===void 0&&(tt=u(l()),Q[K]=tt),tt}function u(N){let B=[],G=[],k=[];for(let K=0;K<e;K++)B[K]=0,G[K]=0,k[K]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:G,attributeDivisors:k,object:N,attributes:{},index:null}}function d(N,B,G,k){let K=r.attributes,j=B.attributes,at=0,gt=G.getAttributes();for(let Q in gt)if(gt[Q].location>=0){let ct=K[Q],wt=j[Q];if(wt===void 0&&(Q==="instanceMatrix"&&N.instanceMatrix&&(wt=N.instanceMatrix),Q==="instanceColor"&&N.instanceColor&&(wt=N.instanceColor)),ct===void 0||ct.attribute!==wt||wt&&ct.data!==wt.data)return!0;at++}return r.attributesNum!==at||r.index!==k}function p(N,B,G,k){let K={},j=B.attributes,at=0,gt=G.getAttributes();for(let Q in gt)if(gt[Q].location>=0){let ct=j[Q];ct===void 0&&(Q==="instanceMatrix"&&N.instanceMatrix&&(ct=N.instanceMatrix),Q==="instanceColor"&&N.instanceColor&&(ct=N.instanceColor));let wt={};wt.attribute=ct,ct&&ct.data&&(wt.data=ct.data),K[Q]=wt,at++}r.attributes=K,r.attributesNum=at,r.index=k}function x(){let N=r.newAttributes;for(let B=0,G=N.length;B<G;B++)N[B]=0}function g(N){m(N,0)}function m(N,B){let G=r.newAttributes,k=r.enabledAttributes,K=r.attributeDivisors;G[N]=1,k[N]===0&&(s.enableVertexAttribArray(N),k[N]=1),K[N]!==B&&(s.vertexAttribDivisor(N,B),K[N]=B)}function y(){let N=r.newAttributes,B=r.enabledAttributes;for(let G=0,k=B.length;G<k;G++)B[G]!==N[G]&&(s.disableVertexAttribArray(G),B[G]=0)}function w(N,B,G,k,K,j,at){at===!0?s.vertexAttribIPointer(N,B,G,K,j):s.vertexAttribPointer(N,B,G,k,K,j)}function M(N,B,G,k){x();let K=k.attributes,j=G.getAttributes(),at=B.defaultAttributeValues;for(let gt in j){let Q=j[gt];if(Q.location>=0){let tt=K[gt];if(tt===void 0&&(gt==="instanceMatrix"&&N.instanceMatrix&&(tt=N.instanceMatrix),gt==="instanceColor"&&N.instanceColor&&(tt=N.instanceColor)),tt!==void 0){let ct=tt.normalized,wt=tt.itemSize,Mt=t.get(tt);if(Mt===void 0)continue;let _t=Mt.buffer,Gt=Mt.type,Kt=Mt.bytesPerElement,lt=Gt===s.INT||Gt===s.UNSIGNED_INT||tt.gpuType===vl;if(tt.isInterleavedBufferAttribute){let xt=tt.data,Tt=xt.stride,Wt=tt.offset;if(xt.isInstancedInterleavedBuffer){for(let Ut=0;Ut<Q.locationSize;Ut++)m(Q.location+Ut,xt.meshPerAttribute);N.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=xt.meshPerAttribute*xt.count)}else for(let Ut=0;Ut<Q.locationSize;Ut++)g(Q.location+Ut);s.bindBuffer(s.ARRAY_BUFFER,_t);for(let Ut=0;Ut<Q.locationSize;Ut++)w(Q.location+Ut,wt/Q.locationSize,Gt,ct,Tt*Kt,(Wt+wt/Q.locationSize*Ut)*Kt,lt)}else{if(tt.isInstancedBufferAttribute){for(let xt=0;xt<Q.locationSize;xt++)m(Q.location+xt,tt.meshPerAttribute);N.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=tt.meshPerAttribute*tt.count)}else for(let xt=0;xt<Q.locationSize;xt++)g(Q.location+xt);s.bindBuffer(s.ARRAY_BUFFER,_t);for(let xt=0;xt<Q.locationSize;xt++)w(Q.location+xt,wt/Q.locationSize,Gt,ct,wt*Kt,wt/Q.locationSize*xt*Kt,lt)}}else if(at!==void 0){let ct=at[gt];if(ct!==void 0)switch(ct.length){case 2:s.vertexAttrib2fv(Q.location,ct);break;case 3:s.vertexAttrib3fv(Q.location,ct);break;case 4:s.vertexAttrib4fv(Q.location,ct);break;default:s.vertexAttrib1fv(Q.location,ct)}}}}y()}function A(){E();for(let N in n){let B=n[N];for(let G in B){let k=B[G];for(let K in k){let j=k[K];for(let at in j)h(j[at].object),delete j[at];delete k[K]}}delete n[N]}}function T(N){if(n[N.id]===void 0)return;let B=n[N.id];for(let G in B){let k=B[G];for(let K in k){let j=k[K];for(let at in j)h(j[at].object),delete j[at];delete k[K]}}delete n[N.id]}function R(N){for(let B in n){let G=n[B];for(let k in G){let K=G[k];if(K[N.id]===void 0)continue;let j=K[N.id];for(let at in j)h(j[at].object),delete j[at];delete K[N.id]}}}function b(N){for(let B in n){let G=n[B],k=N.isInstancedMesh===!0?N.id:0,K=G[k];if(K!==void 0){for(let j in K){let at=K[j];for(let gt in at)h(at[gt].object),delete at[gt];delete K[j]}delete G[k],Object.keys(G).length===0&&delete n[B]}}}function E(){I(),a=!0,r!==i&&(r=i,c(r.object))}function I(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:E,resetDefaultState:I,dispose:A,releaseStatesOfGeometry:T,releaseStatesOfObject:b,releaseStatesOfProgram:R,initAttributes:x,enableAttribute:g,disableUnusedAttributes:y}}function Yy(s,t,e){let n;function i(l){n=l}function r(l,c){s.drawArrays(n,l,c),e.update(c,n,1)}function a(l,c,h){h!==0&&(s.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let u=0;for(let d=0;d<h;d++)u+=c[d];e.update(u,n,1)}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Zy(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){let R=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(R){return!(R!==ln&&n.convert(R)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(R){let b=R===kn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(R!==gn&&R!==on&&!b&&n.convert(R)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(R){if(R==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Nt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let f=e.logarithmicDepthBuffer===!0,u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control");e.reversedDepthBuffer===!0&&u===!1&&Nt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let d=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),m=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),w=s.getParameter(s.MAX_VARYING_VECTORS),M=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),A=s.getParameter(s.MAX_SAMPLES),T=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:y,maxVaryings:w,maxFragmentUniforms:M,maxSamples:A,samples:T}}function Jy(s){let t=this,e=null,n=0,i=!1,r=!1,a=new Nn,o=new ie,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){let d=f.length!==0||u||n!==0||i;return i=u,n=f.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,u){e=h(f,u,0)},this.setState=function(f,u,d){let p=f.clippingPlanes,x=f.clipIntersection,g=f.clipShadows,m=s.get(f);if(!i||p===null||p.length===0||r&&!g)r?h(null):c();else{let y=r?0:n,w=y*4,M=m.clippingState||null;l.value=M,M=h(p,u,w,d);for(let A=0;A!==w;++A)M[A]=e[A];m.clippingState=M,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(f,u,d,p){let x=f!==null?f.length:0,g=null;if(x!==0){if(g=l.value,p!==!0||g===null){let m=d+x*4,y=u.matrixWorldInverse;o.getNormalMatrix(y),(g===null||g.length<m)&&(g=new Float32Array(m));for(let w=0,M=d;w!==x;++w,M+=4)a.copy(f[w]).applyMatrix4(y,o),a.normal.toArray(g,M),g[M+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}var Ia=4,$y=6,Ky=20,jy=256,rc=new cs,K0=new Pt,Jd=null,$d=0,Kd=0,jd=!1,Qy=new U,tr=new U,lc=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(t,e=0,n=.1,i=100,r={}){let{size:a=256,position:o=Qy}=r;Jd=this._renderer.getRenderTarget(),$d=this._renderer.getActiveCubeFace(),Kd=this._renderer.getActiveMipmapLevel(),jd=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,i,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=tg(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Q0(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodMeshes.length;t++)this._lodMeshes[t].geometry.dispose()}_cleanup(t){this._renderer.setRenderTarget(Jd,$d,Kd),this._renderer.xr.enabled=jd,t.scissorTest=!1,Ra(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===ti||t.mapping===Li?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Jd=this._renderer.getRenderTarget(),$d=this._renderer.getActiveCubeFace(),Kd=this._renderer.getActiveMipmapLevel(),jd=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Me,minFilter:Me,generateMipmaps:!1,type:kn,format:ln,colorSpace:zr,depthBuffer:!1},i=j0(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=j0(t,e,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=tM(r)),this._blurMaterial=nM(r,t,e),this._ggxMaterial=eM(r,t,e)}return i}_compileMaterial(t){let e=new xe(new te,t);this._renderer.compile(e,rc)}_sceneToCubeUV(t,e,n,i,r){let l=new Re(90,1,e,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],f=this._renderer,u=f.autoClear,d=f.toneMapping;f.getClearColor(K0),f.toneMapping=zn,f.autoClear=!1,f.state.buffers.depth.getReversed()&&(f.setRenderTarget(i),f.clearDepth(),f.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new xe(new $n,new ze({name:"PMREM.Background",side:qe,depthWrite:!1,depthTest:!1})));let x=this._backgroundBox,g=x.material,m=!1,y=t.background;y?y.isColor&&(g.color.copy(y),t.background=null,m=!0):(g.color.copy(K0),m=!0);for(let w=0;w<6;w++){let M=w%3;M===0?(l.up.set(0,c[w],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[w],r.y,r.z)):M===1?(l.up.set(0,0,c[w]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[w],r.z)):(l.up.set(0,c[w],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[w]));let A=this._cubeSize;Ra(i,M*A,w>2?A:0,A,A),f.setRenderTarget(i),m&&f.render(x,l),f.render(t,l)}f.toneMapping=d,f.autoClear=u,t.background=y}_textureToCubeUV(t,e){let n=this._renderer,i=t.mapping===ti||t.mapping===Li;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=tg()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Q0());let r=i?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;Ra(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,rc)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let i=this._lodMeshes.length;for(let r=1;r<i;r++)this._applyGGXFilter(t,r-1,r);e.autoClear=n}_applyGGXFilter(t,e,n){let i=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let l=a.uniforms,c=n/(this._lodMeshes.length-1),h=e/(this._lodMeshes.length-1),f=Math.sqrt(c*c-h*h),u=c*1.25,d=f*u,{_lodMax:p}=this,x=this._sizeLods[n],g=3*x*(n>p-Ia?n-p+Ia:0),m=4*(this._cubeSize-x);l.envMap.value=t.texture,l.roughness.value=d,l.mipInt.value=p-e,Ra(r,g,m,3*x,2*x),i.setRenderTarget(r),i.render(o,rc),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=p-n,Ra(t,g,m,3*x,2*x),i.setRenderTarget(t),i.render(o,rc)}_blur(t,e,n,i){let r=this._pingPongRenderTarget,a=Math.min(i,Math.PI)/Math.SQRT2;this._blurPass(t,r,e,n,a),this._blurPass(r,t,n,n,a)}_blurPass(t,e,n,i,r){let a=this._renderer,o=this._blurMaterial,l=this._lodMeshes[i];l.material=o;let c=o.uniforms;c.envMap.value=t.texture,c.sigma.value=r,c.mipInt.value=this._lodMax-n;let h=this._sizeLods[i],f=3*h*(i>this._lodMax-Ia?i-this._lodMax+Ia:0),u=4*(this._cubeSize-h);Ra(e,f,u,3*h,2*h),a.setRenderTarget(e),a.render(l,rc)}};function tM(s){let t=[],e=[],n=s,i=s-Ia+1+$y;for(let r=0;r<i;r++){let a=Math.pow(2,n);t.push(a);let o=1/(a-2),l=-o,c=1+o,h=[l,l,c,l,c,c,l,l,c,c,l,c],f=6,u=6,d=3,p=new Float32Array(d*u*f),x=new Float32Array(d*u*f);for(let m=0;m<f;m++){let y=m%3*2/3-1,w=m>2?0:-1,M=[y,w,0,y+2/3,w,0,y+2/3,w+1,0,y,w,0,y+2/3,w+1,0,y,w+1,0];p.set(M,d*u*m);for(let A=0;A<u;A++){let T=h[A*2]*2-1,R=h[A*2+1]*2-1;m===0?tr.set(1,R,T):m===1?tr.set(-T,1,-R):m===2?tr.set(-T,R,1):m===3?tr.set(-1,R,-T):m===4?tr.set(-T,-1,R):tr.set(T,R,-1),tr.toArray(x,(m*u+A)*d)}}let g=new te;g.setAttribute("position",new fe(p,d)),g.setAttribute("outputDirection",new fe(x,d)),e.push(new xe(g,null)),n>Ia&&n--}return{lodMeshes:e,sizeLods:t}}function j0(s,t,e){let n=new $e(s,t,e);return n.texture.mapping=Js,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ra(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function eM(s,t,e){return new Ne({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:jy,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:ku(),fragmentShader:`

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
		`,blending:Qn,depthTest:!1,depthWrite:!1})}function nM(s,t,e){return new Ne({name:"SphericalGaussianBlur",defines:{SAMPLES:Ky,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:ku(),fragmentShader:`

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
		`,blending:Qn,depthTest:!1,depthWrite:!1})}function Q0(){return new Ne({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:ku(),fragmentShader:`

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
		`,blending:Qn,depthTest:!1,depthWrite:!1})}function tg(){return new Ne({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:ku(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Qn,depthTest:!1,depthWrite:!1})}function ku(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var cc=class extends $e{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new is(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new $n(5,5,5),r=new Ne({name:"CubemapFromEquirect",uniforms:Qs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:qe,blending:Qn});r.uniforms.tEquirect.value=e;let a=new xe(i,r),o=e.minFilter;return e.minFilter===ei&&(e.minFilter=Me),new ul(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}};function iM(s){let t=new WeakMap,e=new WeakMap,n=null;function i(u,d=!1){return u==null?null:d?a(u):r(u)}function r(u){if(u&&u.isTexture){let d=u.mapping;if(d===va||d===ya)if(t.has(u)){let p=t.get(u).texture;return o(p,u.mapping)}else{let p=u.image;if(p&&p.height>0){let x=new cc(p.height);return x.fromEquirectangularTexture(s,u),t.set(u,x),u.addEventListener("dispose",c),o(x.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture){let d=u.mapping,p=d===va||d===ya,x=d===ti||d===Li;if(p||x){let g=e.get(u),m=g!==void 0?g.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==m)return n===null&&(n=new lc(s)),g=p?n.fromEquirectangular(u,g):n.fromCubemap(u,g),g.texture.pmremVersion=u.pmremVersion,e.set(u,g),g.texture;if(g!==void 0)return g.texture;{let y=u.image;return p&&y&&y.height>0||x&&y&&l(y)?(n===null&&(n=new lc(s)),g=p?n.fromEquirectangular(u):n.fromCubemap(u),g.texture.pmremVersion=u.pmremVersion,e.set(u,g),u.addEventListener("dispose",h),g.texture):null}}}return u}function o(u,d){return d===va?u.mapping=ti:d===ya&&(u.mapping=Li),u}function l(u){let d=0,p=6;for(let x=0;x<p;x++)u[x]!==void 0&&d++;return d===p}function c(u){let d=u.target;d.removeEventListener("dispose",c);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function h(u){let d=u.target;d.removeEventListener("dispose",h);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function f(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:f}}function sM(s){let t={};function e(n){if(t[n]!==void 0)return t[n];let i=s.getExtension(n);return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let i=e(n);return i===null&&ri("WebGLRenderer: "+n+" extension not supported."),i}}}function rM(s,t,e,n){let i={},r=new WeakMap;function a(f){let u=f.target;u.index!==null&&t.remove(u.index);for(let p in u.attributes)t.remove(u.attributes[p]);u.removeEventListener("dispose",a),delete i[u.id];let d=r.get(u);d&&(t.remove(d),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function o(f,u){return i[u.id]===!0||(u.addEventListener("dispose",a),i[u.id]=!0,e.memory.geometries++),u}function l(f){let u=f.attributes;for(let d in u)t.update(u[d],s.ARRAY_BUFFER)}function c(f){let u=[],d=f.index,p=f.attributes.position,x=0;if(p===void 0)return;if(d!==null){let y=d.array;x=d.version;for(let w=0,M=y.length;w<M;w+=3){let A=y[w+0],T=y[w+1],R=y[w+2];u.push(A,T,T,R,R,A)}}else{let y=p.array;x=p.version;for(let w=0,M=y.length/3-1;w<M;w+=3){let A=w+0,T=w+1,R=w+2;u.push(A,T,T,R,R,A)}}let g=new(p.count>=65535?Xr:Wr)(u,1);g.version=x;let m=r.get(f);m&&t.remove(m),r.set(f,g)}function h(f){let u=r.get(f);if(u){let d=f.index;d!==null&&u.version<d.version&&c(f)}else c(f);return r.get(f)}return{get:o,update:l,getWireframeAttribute:h}}function aM(s,t,e){let n;function i(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,u){s.drawElements(n,u,r,f*a),e.update(u,n,1)}function c(f,u,d){d!==0&&(s.drawElementsInstanced(n,u,r,f*a,d),e.update(u,n,d))}function h(f,u,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,f,0,d);let x=0;for(let g=0;g<d;g++)x+=u[g];e.update(x,n,1)}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function oM(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:Jt("WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function lM(s,t,e){let n=new WeakMap,i=new ge;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=h!==void 0?h.length:0,u=n.get(o);if(u===void 0||u.count!==f){let E=function(){R.dispose(),n.delete(o),o.removeEventListener("dispose",E)};u!==void 0&&u.texture.dispose();let d=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],w=0;d===!0&&(w=1),p===!0&&(w=2),x===!0&&(w=3);let M=o.attributes.position.count*w,A=1;M>t.maxTextureSize&&(A=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);let T=new Float32Array(M*A*4*f),R=new Is(T,M,A,f);R.type=on,R.needsUpdate=!0;let b=w*4;for(let I=0;I<f;I++){let N=g[I],B=m[I],G=y[I],k=M*A*4*I;for(let K=0;K<N.count;K++){let j=K*b;d===!0&&(i.fromBufferAttribute(N,K),T[k+j+0]=i.x,T[k+j+1]=i.y,T[k+j+2]=i.z,T[k+j+3]=0),p===!0&&(i.fromBufferAttribute(B,K),T[k+j+4]=i.x,T[k+j+5]=i.y,T[k+j+6]=i.z,T[k+j+7]=0),x===!0&&(i.fromBufferAttribute(G,K),T[k+j+8]=i.x,T[k+j+9]=i.y,T[k+j+10]=i.z,T[k+j+11]=G.itemSize===4?i.w:1)}}u={count:f,texture:R,size:new bt(M,A)},n.set(o,u),o.addEventListener("dispose",E)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let d=0;for(let x=0;x<c.length;x++)d+=c[x];let p=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(s,"morphTargetBaseInfluence",p),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",u.size)}return{update:r}}function cM(s,t,e,n,i){let r=new WeakMap;function a(c){let h=i.render.frame,f=c.geometry,u=t.get(c,f);if(r.get(u)!==h&&(t.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return u}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var hM={[Mu]:"LINEAR_TONE_MAPPING",[Su]:"REINHARD_TONE_MAPPING",[bu]:"CINEON_TONE_MAPPING",[wu]:"ACES_FILMIC_TONE_MAPPING",[Au]:"AGX_TONE_MAPPING",[Eu]:"NEUTRAL_TONE_MAPPING",[Tu]:"CUSTOM_TONE_MAPPING"};function uM(s,t,e,n,i,r){let a=new $e(t,e,{type:s,depthBuffer:i,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=new te;c.setAttribute("position",new Ot([-1,3,0,-1,-1,0,3,-1,0],3)),c.setAttribute("uv",new Ot([0,2,0,0,2,0],2));let h=new ra({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new xe(c,h),u=new cs(-1,1,1,-1,0,1),d=null,p=null,x=!1,g,m=null,y=[],w=!1;this.setSize=function(M,A){a.setSize(M,A),o!==null&&o.setSize(M,A),l!==null&&l.setSize(M,A);for(let T=0;T<y.length;T++){let R=y[T];R.setSize&&R.setSize(M,A)}},this.setEffects=function(M){y=M,w=y.length>0&&y[0].isRenderPass===!0;let A=a.width,T=a.height;y.length>0&&o===null&&(o=new $e(A,T,{type:kn,depthBuffer:!1,stencilBuffer:!1}),l=new $e(A,T,{type:kn,depthBuffer:!1,stencilBuffer:!1}));for(let R=0;R<y.length;R++){let b=y[R];b.setSize&&b.setSize(A,T)}},this.begin=function(M,A){if(x||M.toneMapping===zn&&y.length===0)return!1;if(m=A,A!==null){let T=A.width,R=A.height;(a.width!==T||a.height!==R)&&this.setSize(T,R)}return w===!1&&M.setRenderTarget(a),g=M.toneMapping,M.toneMapping=zn,!0},this.hasRenderPass=function(){return w},this.end=function(M,A){M.toneMapping=g,x=!0;let T=a,R=o;for(let b=0;b<y.length;b++){let E=y[b];E.enabled!==!1&&(E.render(M,R,T,A),E.needsSwap!==!1&&(T=R,R=R===o?l:o))}if(d!==M.outputColorSpace||p!==M.toneMapping){d=M.outputColorSpace,p=M.toneMapping,h.defines={},oe.getTransfer(d)===de&&(h.defines.SRGB_TRANSFER="");let b=hM[p];b&&(h.defines[b]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=T.texture,M.setRenderTarget(m),M.render(f,u),m=null,x=!1},this.isCompositing=function(){return x},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c.dispose(),h.dispose()}}var yg=new Pe,ep=new Ai(1,1),Mg=new Is,Sg=new Ps,bg=new is,eg=[],ng=[],ig=new Float32Array(16),sg=new Float32Array(9),rg=new Float32Array(4);function La(s,t,e){let n=s[0];if(n<=0||n>0)return s;let i=t*e,r=eg[i];if(r===void 0&&(r=new Float32Array(i),eg[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function Ve(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Ge(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function Vu(s,t){let e=ng[t];e===void 0&&(e=new Int32Array(t),ng[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function fM(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function dM(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ve(e,t))return;s.uniform2fv(this.addr,t),Ge(e,t)}}function pM(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ve(e,t))return;s.uniform3fv(this.addr,t),Ge(e,t)}}function mM(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ve(e,t))return;s.uniform4fv(this.addr,t),Ge(e,t)}}function gM(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ve(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Ge(e,t)}else{if(Ve(e,n))return;rg.set(n),s.uniformMatrix2fv(this.addr,!1,rg),Ge(e,n)}}function xM(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ve(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Ge(e,t)}else{if(Ve(e,n))return;sg.set(n),s.uniformMatrix3fv(this.addr,!1,sg),Ge(e,n)}}function _M(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ve(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Ge(e,t)}else{if(Ve(e,n))return;ig.set(n),s.uniformMatrix4fv(this.addr,!1,ig),Ge(e,n)}}function vM(s,t){let e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function yM(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ve(e,t))return;s.uniform2iv(this.addr,t),Ge(e,t)}}function MM(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ve(e,t))return;s.uniform3iv(this.addr,t),Ge(e,t)}}function SM(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ve(e,t))return;s.uniform4iv(this.addr,t),Ge(e,t)}}function bM(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function wM(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ve(e,t))return;s.uniform2uiv(this.addr,t),Ge(e,t)}}function TM(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ve(e,t))return;s.uniform3uiv(this.addr,t),Ge(e,t)}}function AM(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ve(e,t))return;s.uniform4uiv(this.addr,t),Ge(e,t)}}function EM(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(ep.compareFunction=e.isReversedDepthBuffer()?ic:nc,r=ep):r=yg,e.setTexture2D(t||r,i)}function CM(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||Sg,i)}function RM(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||bg,i)}function IM(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||Mg,i)}function PM(s){switch(s){case 5126:return fM;case 35664:return dM;case 35665:return pM;case 35666:return mM;case 35674:return gM;case 35675:return xM;case 35676:return _M;case 5124:case 35670:return vM;case 35667:case 35671:return yM;case 35668:case 35672:return MM;case 35669:case 35673:return SM;case 5125:return bM;case 36294:return wM;case 36295:return TM;case 36296:return AM;case 35678:case 36198:case 36298:case 36306:case 35682:return EM;case 35679:case 36299:case 36307:return CM;case 35680:case 36300:case 36308:case 36293:return RM;case 36289:case 36303:case 36311:case 36292:return IM}}function LM(s,t){s.uniform1fv(this.addr,t)}function DM(s,t){let e=La(t,this.size,2);s.uniform2fv(this.addr,e)}function NM(s,t){let e=La(t,this.size,3);s.uniform3fv(this.addr,e)}function UM(s,t){let e=La(t,this.size,4);s.uniform4fv(this.addr,e)}function FM(s,t){let e=La(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function OM(s,t){let e=La(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function BM(s,t){let e=La(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function zM(s,t){s.uniform1iv(this.addr,t)}function kM(s,t){s.uniform2iv(this.addr,t)}function VM(s,t){s.uniform3iv(this.addr,t)}function GM(s,t){s.uniform4iv(this.addr,t)}function HM(s,t){s.uniform1uiv(this.addr,t)}function WM(s,t){s.uniform2uiv(this.addr,t)}function XM(s,t){s.uniform3uiv(this.addr,t)}function qM(s,t){s.uniform4uiv(this.addr,t)}function YM(s,t,e){let n=this.cache,i=t.length,r=Vu(e,i);Ve(n,r)||(s.uniform1iv(this.addr,r),Ge(n,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=ep:a=yg;for(let o=0;o!==i;++o)e.setTexture2D(t[o]||a,r[o])}function ZM(s,t,e){let n=this.cache,i=t.length,r=Vu(e,i);Ve(n,r)||(s.uniform1iv(this.addr,r),Ge(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||Sg,r[a])}function JM(s,t,e){let n=this.cache,i=t.length,r=Vu(e,i);Ve(n,r)||(s.uniform1iv(this.addr,r),Ge(n,r));for(let a=0;a!==i;++a)e.setTextureCube(t[a]||bg,r[a])}function $M(s,t,e){let n=this.cache,i=t.length,r=Vu(e,i);Ve(n,r)||(s.uniform1iv(this.addr,r),Ge(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||Mg,r[a])}function KM(s){switch(s){case 5126:return LM;case 35664:return DM;case 35665:return NM;case 35666:return UM;case 35674:return FM;case 35675:return OM;case 35676:return BM;case 5124:case 35670:return zM;case 35667:case 35671:return kM;case 35668:case 35672:return VM;case 35669:case 35673:return GM;case 5125:return HM;case 36294:return WM;case 36295:return XM;case 36296:return qM;case 35678:case 36198:case 36298:case 36306:case 35682:return YM;case 35679:case 36299:case 36307:return ZM;case 35680:case 36300:case 36308:case 36293:return JM;case 36289:case 36303:case 36311:case 36292:return $M}}var np=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=PM(e.type)}},ip=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=KM(e.type)}},sp=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let i=this.seq;for(let r=0,a=i.length;r!==a;++r){let o=i[r];o.setValue(t,e[o.id],n)}}},Qd=/(\w+)(\])?(\[|\.)?/g;function ag(s,t){s.seq.push(t),s.map[t.id]=t}function jM(s,t,e){let n=s.name,i=n.length;for(Qd.lastIndex=0;;){let r=Qd.exec(n),a=Qd.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){ag(e,c===void 0?new np(o,s,t):new ip(o,s,t));break}else{let f=e.map[o];f===void 0&&(f=new sp(o),ag(e,f)),e=f}}}var Pa=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);jM(o,l,this)}let i=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?i.push(a):r.push(a);i.length>0&&(this.seq=i.concat(r))}setValue(t,e,n,i){let r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){let i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){let n=[];for(let i=0,r=t.length;i!==r;++i){let a=t[i];a.id in e&&n.push(a)}return n}};function og(s,t,e){let n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}var QM=37297,tS=0;function eS(s,t){let e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var lg=new ie;function nS(s){oe._getMatrix(lg,oe.workingColorSpace,s);let t=`mat3( ${lg.elements.map(e=>e.toFixed(4))} )`;switch(oe.getTransfer(s)){case kr:return[t,"LinearTransferOETF"];case de:return[t,"sRGBTransferOETF"];default:return Nt("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function cg(s,t,e){let n=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+eS(s.getShaderSource(t),o)}else return r}function iS(s,t){let e=nS(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}var sS={[Mu]:"Linear",[Su]:"Reinhard",[bu]:"Cineon",[wu]:"ACESFilmic",[Au]:"AgX",[Eu]:"Neutral",[Tu]:"Custom"};function rS(s,t){let e=sS[t];return e===void 0?(Nt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var zu=new U;function aS(){oe.getLuminanceCoefficients(zu);let s=zu.x.toFixed(4),t=zu.y.toFixed(4),e=zu.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function oS(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(oc).join(`
`)}function lS(s){let t=[];for(let e in s){let n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function cS(s,t){let e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(t,i),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function oc(s){return s!==""}function hg(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function ug(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var hS=/^[ \t]*#include +<([\w\d./]+)>/gm;function rp(s){return s.replace(hS,fS)}var uS=new Map;function fS(s,t){let e=re[t];if(e===void 0){let n=uS.get(t);if(n!==void 0)e=re[n],Nt('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">")}return rp(e)}var dS=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function fg(s){return s.replace(dS,pS)}function pS(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function dg(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var mS={[hs]:"SHADOWMAP_TYPE_PCF",[Ys]:"SHADOWMAP_TYPE_VSM"};function gS(s){return mS[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var xS={[ti]:"ENVMAP_TYPE_CUBE",[Li]:"ENVMAP_TYPE_CUBE",[Js]:"ENVMAP_TYPE_CUBE_UV"};function _S(s){return s.envMap===!1?"ENVMAP_TYPE_CUBE":xS[s.envMapMode]||"ENVMAP_TYPE_CUBE"}var vS={[Li]:"ENVMAP_MODE_REFRACTION"};function yS(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":vS[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var MS={[_a]:"ENVMAP_BLENDING_MULTIPLY",[Ad]:"ENVMAP_BLENDING_MIX",[Ed]:"ENVMAP_BLENDING_ADD"};function SS(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":MS[s.combine]||"ENVMAP_BLENDING_NONE"}function bS(s){let t=s.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function wS(s,t,e,n){let i=s.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=gS(e),c=_S(e),h=yS(e),f=SS(e),u=bS(e),d=oS(e),p=lS(r),x=i.createProgram(),g,m,y=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(oc).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(oc).join(`
`),m.length>0&&(m+=`
`)):(g=[dg(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(oc).join(`
`),m=[dg(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+f:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==zn?"#define TONE_MAPPING":"",e.toneMapping!==zn?re.tonemapping_pars_fragment:"",e.toneMapping!==zn?rS("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",re.colorspace_pars_fragment,iS("linearToOutputTexel",e.outputColorSpace),aS(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(oc).join(`
`)),a=rp(a),a=hg(a,e),a=ug(a,e),o=rp(o),o=hg(o,e),o=ug(o,e),a=fg(a),o=fg(o),e.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,g=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",e.glslVersion===Fu?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Fu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let w=y+g+a,M=y+m+o,A=og(i,i.VERTEX_SHADER,w),T=og(i,i.FRAGMENT_SHADER,M);i.attachShader(x,A),i.attachShader(x,T),e.index0AttributeName!==void 0?i.bindAttribLocation(x,0,e.index0AttributeName):e.hasPositionAttribute===!0&&i.bindAttribLocation(x,0,"position"),i.linkProgram(x);function R(N){if(s.debug.checkShaderErrors){let B=i.getProgramInfoLog(x)||"",G=i.getShaderInfoLog(A)||"",k=i.getShaderInfoLog(T)||"",K=B.trim(),j=G.trim(),at=k.trim(),gt=!0,Q=!0;if(i.getProgramParameter(x,i.LINK_STATUS)===!1)if(gt=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,x,A,T);else{let tt=cg(i,A,"vertex"),ct=cg(i,T,"fragment");Jt("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(x,i.VALIDATE_STATUS)+`

Material Name: `+N.name+`
Material Type: `+N.type+`

Program Info Log: `+K+`
`+tt+`
`+ct)}else K!==""?Nt("WebGLProgram: Program Info Log:",K):(j===""||at==="")&&(Q=!1);Q&&(N.diagnostics={runnable:gt,programLog:K,vertexShader:{log:j,prefix:g},fragmentShader:{log:at,prefix:m}})}i.deleteShader(A),i.deleteShader(T),b=new Pa(i,x),E=cS(i,x)}let b;this.getUniforms=function(){return b===void 0&&R(this),b};let E;this.getAttributes=function(){return E===void 0&&R(this),E};let I=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=i.getProgramParameter(x,QM)),I},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=tS++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=A,this.fragmentShader=T,this}var TS=0,ap=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let i=this._getShaderCacheForMaterial(t);return i.has(e)===!1&&(i.add(e),e.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new op(t),e.set(t,n)),n}},op=class{constructor(t){this.id=TS++,this.code=t,this.usedTimes=0}};function AS(s){return s===Ni||s===Ea||s===Ca}function ES(s,t,e,n,i,r){let a=new Ls,o=new ap,l=new Set,c=[],h=new Map,f=n.logarithmicDepthBuffer,u=n.precision,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(b){return l.add(b),b===0?"uv":`uv${b}`}function x(b,E,I,N,B,G){let k=N.fog,K=B.geometry,j=b.isMeshStandardMaterial||b.isMeshLambertMaterial||b.isMeshPhongMaterial?N.environment:null,at=b.isMeshStandardMaterial||b.isMeshLambertMaterial&&!b.envMap||b.isMeshPhongMaterial&&!b.envMap,gt=t.get(b.envMap||j,at),Q=gt&&gt.mapping===Js?gt.image.height:null,tt=d[b.type];b.precision!==null&&(u=n.getMaxPrecision(b.precision),u!==b.precision&&Nt("WebGLProgram.getParameters:",b.precision,"not supported, using",u,"instead."));let ct=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,wt=ct!==void 0?ct.length:0,Mt=0;K.morphAttributes.position!==void 0&&(Mt=1),K.morphAttributes.normal!==void 0&&(Mt=2),K.morphAttributes.color!==void 0&&(Mt=3);let _t,Gt,Kt,lt;if(tt){let be=ni[tt];_t=be.vertexShader,Gt=be.fragmentShader}else{_t=b.vertexShader,Gt=b.fragmentShader;let be=o.getVertexShaderStage(b),ce=o.getFragmentShaderStage(b);o.update(b,be,ce),Kt=be.id,lt=ce.id}let xt=s.getRenderTarget(),Tt=s.state.buffers.depth.getReversed(),Wt=B.isInstancedMesh===!0,Ut=B.isBatchedMesh===!0,jt=!!b.map,et=!!b.matcap,X=!!gt,W=!!b.aoMap,Z=!!b.lightMap,H=!!b.bumpMap&&b.wireframe===!1,ht=!!b.normalMap,dt=!!b.displacementMap,it=!!b.emissiveMap,ot=!!b.metalnessMap,z=!!b.roughnessMap,v=b.anisotropy>0,D=b.clearcoat>0,F=b.dispersion>0,S=b.retroreflectivity>0,_=b.iridescence>0,L=b.sheen>0,P=b.transmission>0,O=v&&!!b.anisotropyMap,$=D&&!!b.clearcoatMap,nt=D&&!!b.clearcoatNormalMap,Y=D&&!!b.clearcoatRoughnessMap,q=_&&!!b.iridescenceMap,vt=_&&!!b.iridescenceThicknessMap,It=L&&!!b.sheenColorMap,mt=L&&!!b.sheenRoughnessMap,ut=!!b.specularMap,St=!!b.specularColorMap,Ct=!!b.specularIntensityMap,Dt=P&&!!b.transmissionMap,V=P&&!!b.thicknessMap,At=!!b.gradientMap,pt=!!b.alphaMap,Rt=b.alphaTest>0,Lt=!!b.alphaHash,yt=!!b.extensions,Zt=zn;b.toneMapped&&(xt===null||xt.isXRRenderTarget===!0)&&(Zt=s.toneMapping);let Xt={shaderID:tt,shaderType:b.type,shaderName:b.name,vertexShader:_t,fragmentShader:Gt,defines:b.defines,customVertexShaderID:Kt,customFragmentShaderID:lt,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:u,batching:Ut,batchingColor:Ut&&B._colorsTexture!==null,instancing:Wt,instancingColor:Wt&&B.instanceColor!==null,instancingMorph:Wt&&B.morphTexture!==null,outputColorSpace:xt===null?s.outputColorSpace:xt.isXRRenderTarget===!0?xt.texture.colorSpace:oe.workingColorSpace,alphaToCoverage:!!b.alphaToCoverage,map:jt,matcap:et,envMap:X,envMapMode:X&&gt.mapping,envMapCubeUVHeight:Q,aoMap:W,lightMap:Z,bumpMap:H,normalMap:ht,displacementMap:dt,emissiveMap:it,normalMapObjectSpace:ht&&b.normalMapType===Dd,normalMapTangentSpace:ht&&b.normalMapType===ci,packedNormalMap:ht&&b.normalMapType===ci&&AS(b.normalMap.format),metalnessMap:ot,roughnessMap:z,anisotropy:v,anisotropyMap:O,clearcoat:D,clearcoatMap:$,clearcoatNormalMap:nt,clearcoatRoughnessMap:Y,dispersion:F,retroreflection:S,iridescence:_,iridescenceMap:q,iridescenceThicknessMap:vt,sheen:L,sheenColorMap:It,sheenRoughnessMap:mt,specularMap:ut,specularColorMap:St,specularIntensityMap:Ct,transmission:P,transmissionMap:Dt,thicknessMap:V,gradientMap:At,opaque:b.transparent===!1&&b.blending===Zs&&b.alphaToCoverage===!1,alphaMap:pt,alphaTest:Rt,alphaHash:Lt,combine:b.combine,mapUv:jt&&p(b.map.channel),aoMapUv:W&&p(b.aoMap.channel),lightMapUv:Z&&p(b.lightMap.channel),bumpMapUv:H&&p(b.bumpMap.channel),normalMapUv:ht&&p(b.normalMap.channel),displacementMapUv:dt&&p(b.displacementMap.channel),emissiveMapUv:it&&p(b.emissiveMap.channel),metalnessMapUv:ot&&p(b.metalnessMap.channel),roughnessMapUv:z&&p(b.roughnessMap.channel),anisotropyMapUv:O&&p(b.anisotropyMap.channel),clearcoatMapUv:$&&p(b.clearcoatMap.channel),clearcoatNormalMapUv:nt&&p(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Y&&p(b.clearcoatRoughnessMap.channel),iridescenceMapUv:q&&p(b.iridescenceMap.channel),iridescenceThicknessMapUv:vt&&p(b.iridescenceThicknessMap.channel),sheenColorMapUv:It&&p(b.sheenColorMap.channel),sheenRoughnessMapUv:mt&&p(b.sheenRoughnessMap.channel),specularMapUv:ut&&p(b.specularMap.channel),specularColorMapUv:St&&p(b.specularColorMap.channel),specularIntensityMapUv:Ct&&p(b.specularIntensityMap.channel),transmissionMapUv:Dt&&p(b.transmissionMap.channel),thicknessMapUv:V&&p(b.thicknessMap.channel),alphaMapUv:pt&&p(b.alphaMap.channel),vertexTangents:!!K.attributes.tangent&&(ht||v),vertexNormals:!!K.attributes.normal,vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,pointsUvs:B.isPoints===!0&&!!K.attributes.uv&&(jt||pt),fog:!!k,useFog:b.fog===!0,fogExp2:!!k&&k.isFogExp2,flatShading:b.wireframe===!1&&(b.flatShading===!0||K.attributes.normal===void 0&&ht===!1&&(b.isMeshLambertMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isMeshPhysicalMaterial)),sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:Tt,skinning:B.isSkinnedMesh===!0,hasPositionAttribute:K.attributes.position!==void 0,morphTargets:K.morphAttributes.position!==void 0,morphNormals:K.morphAttributes.normal!==void 0,morphColors:K.morphAttributes.color!==void 0,morphTargetsCount:wt,morphTextureStride:Mt,numSunLights:E.sun.length,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numSunLightShadows:E.sunShadowMap.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbes:E.numLightProbes,numLightProbeGrids:G.length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:b.dithering,shadowMapEnabled:s.shadowMap.enabled&&I.length>0,shadowMapType:s.shadowMap.type,toneMapping:Zt,decodeVideoTexture:jt&&b.map.isVideoTexture===!0&&oe.getTransfer(b.map.colorSpace)===de,decodeVideoTextureEmissive:it&&b.emissiveMap.isVideoTexture===!0&&oe.getTransfer(b.emissiveMap.colorSpace)===de,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===je,flipSided:b.side===qe,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:yt&&b.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(yt&&b.extensions.multiDraw===!0||Ut)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return Xt.vertexUv1s=l.has(1),Xt.vertexUv2s=l.has(2),Xt.vertexUv3s=l.has(3),l.clear(),Xt}function g(b){let E=[];if(b.shaderID?E.push(b.shaderID):(E.push(b.customVertexShaderID),E.push(b.customFragmentShaderID)),b.defines!==void 0)for(let I in b.defines)E.push(I),E.push(b.defines[I]);return b.isRawShaderMaterial===!1&&(m(E,b),y(E,b),E.push(s.outputColorSpace)),E.push(b.customProgramCacheKey),E.join()}function m(b,E){b.push(E.precision),b.push(E.outputColorSpace),b.push(E.envMapMode),b.push(E.envMapCubeUVHeight),b.push(E.mapUv),b.push(E.alphaMapUv),b.push(E.lightMapUv),b.push(E.aoMapUv),b.push(E.bumpMapUv),b.push(E.normalMapUv),b.push(E.displacementMapUv),b.push(E.emissiveMapUv),b.push(E.metalnessMapUv),b.push(E.roughnessMapUv),b.push(E.anisotropyMapUv),b.push(E.clearcoatMapUv),b.push(E.clearcoatNormalMapUv),b.push(E.clearcoatRoughnessMapUv),b.push(E.iridescenceMapUv),b.push(E.iridescenceThicknessMapUv),b.push(E.sheenColorMapUv),b.push(E.sheenRoughnessMapUv),b.push(E.specularMapUv),b.push(E.specularColorMapUv),b.push(E.specularIntensityMapUv),b.push(E.transmissionMapUv),b.push(E.thicknessMapUv),b.push(E.combine),b.push(E.fogExp2),b.push(E.sizeAttenuation),b.push(E.morphTargetsCount),b.push(E.morphAttributeCount),b.push(E.numSunLights),b.push(E.numDirLights),b.push(E.numPointLights),b.push(E.numSpotLights),b.push(E.numSpotLightMaps),b.push(E.numHemiLights),b.push(E.numRectAreaLights),b.push(E.numSunLightShadows),b.push(E.numDirLightShadows),b.push(E.numPointLightShadows),b.push(E.numSpotLightShadows),b.push(E.numSpotLightShadowsWithMaps),b.push(E.numLightProbes),b.push(E.shadowMapType),b.push(E.toneMapping),b.push(E.numClippingPlanes),b.push(E.numClipIntersection),b.push(E.depthPacking)}function y(b,E){a.disableAll(),E.instancing&&a.enable(0),E.instancingColor&&a.enable(1),E.instancingMorph&&a.enable(2),E.matcap&&a.enable(3),E.envMap&&a.enable(4),E.normalMapObjectSpace&&a.enable(5),E.normalMapTangentSpace&&a.enable(6),E.clearcoat&&a.enable(7),E.iridescence&&a.enable(8),E.alphaTest&&a.enable(9),E.vertexColors&&a.enable(10),E.vertexAlphas&&a.enable(11),E.vertexUv1s&&a.enable(12),E.vertexUv2s&&a.enable(13),E.vertexUv3s&&a.enable(14),E.vertexTangents&&a.enable(15),E.anisotropy&&a.enable(16),E.alphaHash&&a.enable(17),E.batching&&a.enable(18),E.dispersion&&a.enable(19),E.retroreflection&&a.enable(24),E.batchingColor&&a.enable(20),E.gradientMap&&a.enable(21),E.packedNormalMap&&a.enable(22),E.vertexNormals&&a.enable(23),b.push(a.mask),a.disableAll(),E.fog&&a.enable(0),E.useFog&&a.enable(1),E.flatShading&&a.enable(2),E.logarithmicDepthBuffer&&a.enable(3),E.reversedDepthBuffer&&a.enable(4),E.skinning&&a.enable(5),E.morphTargets&&a.enable(6),E.morphNormals&&a.enable(7),E.morphColors&&a.enable(8),E.premultipliedAlpha&&a.enable(9),E.shadowMapEnabled&&a.enable(10),E.doubleSided&&a.enable(11),E.flipSided&&a.enable(12),E.useDepthPacking&&a.enable(13),E.dithering&&a.enable(14),E.transmission&&a.enable(15),E.sheen&&a.enable(16),E.opaque&&a.enable(17),E.pointsUvs&&a.enable(18),E.decodeVideoTexture&&a.enable(19),E.decodeVideoTextureEmissive&&a.enable(20),E.alphaToCoverage&&a.enable(21),E.numLightProbeGrids>0&&a.enable(22),E.hasPositionAttribute&&a.enable(23),b.push(a.mask)}function w(b){let E=d[b.type],I;if(E){let N=ni[E];I=Xd.clone(N.uniforms)}else I=b.uniforms;return I}function M(b,E){let I=h.get(E);return I!==void 0?++I.usedTimes:(I=new wS(s,E,b,i),c.push(I),h.set(E,I)),I}function A(b){if(--b.usedTimes===0){let E=c.indexOf(b);c[E]=c[c.length-1],c.pop(),h.delete(b.cacheKey),b.destroy()}}function T(b){o.remove(b)}function R(){o.dispose()}return{getParameters:x,getProgramCacheKey:g,getUniforms:w,acquireProgram:M,releaseProgram:A,releaseShaderCache:T,programs:c,dispose:R}}function CS(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function RS(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function pg(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function mg(){let s=[],t=0,e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(u){let d=0;return u.isInstancedMesh&&(d+=2),u.isSkinnedMesh&&(d+=1),d}function o(u,d,p,x,g,m){let y=s[t];return y===void 0?(y={id:u.id,object:u,geometry:d,material:p,materialVariant:a(u),groupOrder:x,renderOrder:u.renderOrder,z:g,group:m},s[t]=y):(y.id=u.id,y.object=u,y.geometry=d,y.material=p,y.materialVariant=a(u),y.groupOrder=x,y.renderOrder=u.renderOrder,y.z=g,y.group=m),t++,y}function l(u,d,p,x,g,m,y){y.reversedDepth===!0&&(g=-g);let w=o(u,d,p,x,g,m);p.transmission>0?n.push(w):p.transparent===!0?i.push(w):e.push(w)}function c(u,d,p,x,g,m){let y=o(u,d,p,x,g,m);p.transmission>0?n.unshift(y):p.transparent===!0?i.unshift(y):e.unshift(y)}function h(u,d){e.length>1&&e.sort(u||RS),n.length>1&&n.sort(d||pg),i.length>1&&i.sort(d||pg)}function f(){for(let u=t,d=s.length;u<d;u++){let p=s[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:l,unshift:c,finish:f,sort:h}}function IS(){let s=new WeakMap;function t(n,i){let r=s.get(n),a;return r===void 0?(a=new mg,s.set(n,[a])):i>=r.length?(a=new mg,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function PS(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new U,color:new Pt};break;case"SpotLight":e={position:new U,direction:new U,color:new Pt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new U,color:new Pt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new U,skyColor:new Pt,groundColor:new Pt};break;case"RectAreaLight":e={color:new Pt,position:new U,halfWidth:new U,halfHeight:new U};break}return s[t.id]=e,e}}}function LS(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new bt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new bt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new bt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var DS=0;function NS(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function US(s){let t=new PS,e=LS(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new U);let i=new U,r=new ee,a=new ee;function o(c){let h=0,f=0,u=0;for(let B=0;B<9;B++)n.probe[B].set(0,0,0);let d=0,p=0,x=0,g=0,m=0,y=0,w=0,M=0,A=0,T=0,R=0,b=0,E=0,I=0;c.sort(NS);for(let B=0,G=c.length;B<G;B++){let k=c[B],K=k.color,j=k.intensity,at=k.distance,gt=null;if(k.shadow&&k.shadow.map&&(k.shadow.map.texture.format===Ni?gt=k.shadow.map.texture:gt=k.shadow.map.depthTexture||k.shadow.map.texture),k.isAmbientLight)h+=K.r*j,f+=K.g*j,u+=K.b*j;else if(k.isLightProbe){for(let Q=0;Q<9;Q++)n.probe[Q].addScaledVector(k.sh.coefficients[Q],j);I++}else if(k.isSunLight){let Q=t.get(k);if(Q.color.copy(k.color).multiplyScalar(k.intensity),k.castShadow){let tt=k.shadow,ct=e.get(k);ct.shadowIntensity=tt.intensity,ct.shadowBias=tt.bias,ct.shadowNormalBias=tt.normalBias,ct.shadowRadius=tt.radius,ct.shadowMapSize.copy(tt.mapSize).multiply(tt.getFrameExtents()),n.sunShadow[p]=ct,n.sunShadowMap[p]=gt;let wt=tt.getViewportCount();for(let Mt=0;Mt<wt;Mt++)n.sunShadowMatrix[x+Mt]=tt.getMatrix(Mt),n.sunShadowCascade[x+Mt]=tt._cascadeData[Mt];x+=wt,p++}n.sun[d]=Q,d++}else if(k.isDirectionalLight){let Q=t.get(k);if(Q.color.copy(k.color).multiplyScalar(k.intensity),k.castShadow){let tt=k.shadow,ct=e.get(k);ct.shadowIntensity=tt.intensity,ct.shadowBias=tt.bias,ct.shadowNormalBias=tt.normalBias,ct.shadowRadius=tt.radius,ct.shadowMapSize=tt.mapSize,n.directionalShadow[g]=ct,n.directionalShadowMap[g]=gt,n.directionalShadowMatrix[g]=k.shadow.matrix,A++}n.directional[g]=Q,g++}else if(k.isSpotLight){let Q=t.get(k);Q.position.setFromMatrixPosition(k.matrixWorld),Q.color.copy(K).multiplyScalar(j),Q.distance=at,Q.coneCos=Math.cos(k.angle),Q.penumbraCos=Math.cos(k.angle*(1-k.penumbra)),Q.decay=k.decay,n.spot[y]=Q;let tt=k.shadow;if(k.map&&(n.spotLightMap[b]=k.map,b++,tt.updateMatrices(k),k.castShadow&&E++),n.spotLightMatrix[y]=tt.matrix,k.castShadow){let ct=e.get(k);ct.shadowIntensity=tt.intensity,ct.shadowBias=tt.bias,ct.shadowNormalBias=tt.normalBias,ct.shadowRadius=tt.radius,ct.shadowMapSize=tt.mapSize,n.spotShadow[y]=ct,n.spotShadowMap[y]=gt,R++}y++}else if(k.isRectAreaLight){let Q=t.get(k);Q.color.copy(K).multiplyScalar(j),Q.halfWidth.set(k.width*.5,0,0),Q.halfHeight.set(0,k.height*.5,0),n.rectArea[w]=Q,w++}else if(k.isPointLight){let Q=t.get(k);if(Q.color.copy(k.color).multiplyScalar(k.intensity),Q.distance=k.distance,Q.decay=k.decay,k.castShadow){let tt=k.shadow,ct=e.get(k);ct.shadowIntensity=tt.intensity,ct.shadowBias=tt.bias,ct.shadowNormalBias=tt.normalBias,ct.shadowRadius=tt.radius,ct.shadowMapSize=tt.mapSize,ct.shadowCameraNear=tt.camera.near,ct.shadowCameraFar=tt.camera.far,n.pointShadow[m]=ct,n.pointShadowMap[m]=gt,n.pointShadowMatrix[m]=k.shadow.matrix,T++}n.point[m]=Q,m++}else if(k.isHemisphereLight){let Q=t.get(k);Q.skyColor.copy(k.color).multiplyScalar(j),Q.groundColor.copy(k.groundColor).multiplyScalar(j),n.hemi[M]=Q,M++}}w>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Ft.LTC_FLOAT_1,n.rectAreaLTC2=Ft.LTC_FLOAT_2):(n.rectAreaLTC1=Ft.LTC_HALF_1,n.rectAreaLTC2=Ft.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=f,n.ambient[2]=u;let N=n.hash;(N.sunLength!==d||N.directionalLength!==g||N.pointLength!==m||N.spotLength!==y||N.rectAreaLength!==w||N.hemiLength!==M||N.numSunShadows!==p||N.numDirectionalShadows!==A||N.numPointShadows!==T||N.numSpotShadows!==R||N.numSpotMaps!==b||N.numLightProbes!==I)&&(n.sun.length=d,n.directional.length=g,n.spot.length=y,n.rectArea.length=w,n.point.length=m,n.hemi.length=M,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=A,n.directionalShadowMap.length=A,n.directionalShadowMatrix.length=A,n.pointShadow.length=T,n.pointShadowMap.length=T,n.pointShadowMatrix.length=T,n.spotShadow.length=R,n.spotShadowMap.length=R,n.spotLightMatrix.length=R+b-E,n.spotLightMap.length=b,n.numSpotLightShadowsWithMaps=E,n.numLightProbes=I,N.sunLength=d,N.directionalLength=g,N.pointLength=m,N.spotLength=y,N.rectAreaLength=w,N.hemiLength=M,N.numSunShadows=p,N.numDirectionalShadows=A,N.numPointShadows=T,N.numSpotShadows=R,N.numSpotMaps=b,N.numLightProbes=I,n.version=DS++)}function l(c,h){let f=0,u=0,d=0,p=0,x=0,g=0,m=h.matrixWorldInverse;for(let y=0,w=c.length;y<w;y++){let M=c[y];if(M.isSunLight){let A=n.sun[f];A.direction.setFromMatrixPosition(M.matrixWorld),A.direction.transformDirection(m),f++}else if(M.isDirectionalLight){let A=n.directional[u];A.direction.setFromMatrixPosition(M.matrixWorld),i.setFromMatrixPosition(M.target.matrixWorld),A.direction.sub(i),A.direction.transformDirection(m),u++}else if(M.isSpotLight){let A=n.spot[p];A.position.setFromMatrixPosition(M.matrixWorld),A.position.applyMatrix4(m),A.direction.setFromMatrixPosition(M.matrixWorld),i.setFromMatrixPosition(M.target.matrixWorld),A.direction.sub(i),A.direction.transformDirection(m),p++}else if(M.isRectAreaLight){let A=n.rectArea[x];A.position.setFromMatrixPosition(M.matrixWorld),A.position.applyMatrix4(m),a.identity(),r.copy(M.matrixWorld),r.premultiply(m),a.extractRotation(r),A.halfWidth.set(M.width*.5,0,0),A.halfHeight.set(0,M.height*.5,0),A.halfWidth.applyMatrix4(a),A.halfHeight.applyMatrix4(a),x++}else if(M.isPointLight){let A=n.point[d];A.position.setFromMatrixPosition(M.matrixWorld),A.position.applyMatrix4(m),d++}else if(M.isHemisphereLight){let A=n.hemi[g];A.direction.setFromMatrixPosition(M.matrixWorld),A.direction.transformDirection(m),g++}}}return{setup:o,setupView:l,state:n}}function gg(s){let t=new US(s),e=[],n=[],i=[];function r(u){f.camera=u,e.length=0,n.length=0,i.length=0}function a(u){e.push(u)}function o(u){n.push(u)}function l(u){i.push(u)}function c(){t.setup(e)}function h(u){t.setupView(e,u)}let f={lightsArray:e,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:f,setupLights:c,setupLightsView:h,pushLight:a,pushShadow:o,pushLightProbeGrid:l}}function FS(s){let t=new WeakMap;function e(i,r=0){let a=t.get(i),o;return a===void 0?(o=new gg(s),t.set(i,[o])):r>=a.length?(o=new gg(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var OS=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,BS=`uniform sampler2D shadow_pass;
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
}`,zS=[new U(1,0,0),new U(-1,0,0),new U(0,1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1)],kS=[new U(0,-1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1),new U(0,-1,0),new U(0,-1,0)],xg=new ee,ac=new U,tp=new U;function VS(s,t,e){let n=new ai,i=new bt,r=new bt,a=new ge,o=new oa,l=new la,c={},h=e.maxTextureSize,f={[jn]:qe,[qe]:jn,[je]:je},u=new Ne({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new bt},radius:{value:4}},vertexShader:OS,fragmentShader:BS}),d=u.clone();d.defines.HORIZONTAL_PASS=1;let p=new te;p.setAttribute("position",new fe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new xe(p,u),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=hs;let m=this.type;this.render=function(T,R,b){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||T.length===0)return;this.type===od&&(Nt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=hs);let E=s.getRenderTarget(),I=s.getActiveCubeFace(),N=s.getActiveMipmapLevel(),B=s.state;B.setBlending(Qn),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);let G=m!==this.type;G&&R.traverse(function(k){k.material&&(Array.isArray(k.material)?k.material.forEach(K=>K.needsUpdate=!0):k.material.needsUpdate=!0)});for(let k=0,K=T.length;k<K;k++){let j=T[k],at=j.shadow;if(at===void 0){Nt("WebGLShadowMap:",j,"has no shadow.");continue}if(at.autoUpdate===!1&&at.needsUpdate===!1)continue;i.copy(at.mapSize);let gt=at.getFrameExtents();i.multiply(gt),r.copy(at.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/gt.x),i.x=r.x*gt.x,at.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/gt.y),i.y=r.y*gt.y,at.mapSize.y=r.y));let Q=s.state.buffers.depth.getReversed();if(at.camera._reversedDepth=Q,at.map===null||G===!0){if(at.map!==null&&(at.map.depthTexture!==null&&(at.map.depthTexture.dispose(),at.map.depthTexture=null),at.map.dispose()),this.type===Ys){if(j.isPointLight){Nt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}at.map=new $e(i.x,i.y,{format:Ni,type:kn,minFilter:Me,magFilter:Me,generateMipmaps:!1}),at.map.texture.name=j.name+".shadowMap",at.map.depthTexture=new Ai(i.x,i.y,on),at.map.depthTexture.name=j.name+".shadowMapDepth",at.map.depthTexture.format=Zn,at.map.depthTexture.compareFunction=null,at.map.depthTexture.minFilter=Ie,at.map.depthTexture.magFilter=Ie}else j.isPointLight?(at.map=new cc(i.x),at.map.depthTexture=new To(i.x,Pn)):(at.map=new $e(i.x,i.y),at.map.depthTexture=new Ai(i.x,i.y,Pn)),at.map.depthTexture.name=j.name+".shadowMap",at.map.depthTexture.format=Zn,this.type===hs?(at.map.depthTexture.compareFunction=Q?ic:nc,at.map.depthTexture.minFilter=Me,at.map.depthTexture.magFilter=Me):(at.map.depthTexture.compareFunction=null,at.map.depthTexture.minFilter=Ie,at.map.depthTexture.magFilter=Ie);at.camera.updateProjectionMatrix()}at.map.isWebGLCubeRenderTarget!==!0&&(at.map.width!==i.x||at.map.height!==i.y)&&at.map.setSize(i.x,i.y);let tt=at.map.isWebGLCubeRenderTarget?6:at.getViewportCount();j.isPointLight!==!0&&at.updateMatrices(j,b);for(let ct=0;ct<tt;ct++){let wt=at.getCamera(ct);if(j.isPointLight){let Mt=at.camera,_t=at.matrix,Gt=j.distance||Mt.far;Gt!==Mt.far&&(Mt.far=Gt,Mt.updateProjectionMatrix()),ac.setFromMatrixPosition(j.matrixWorld),Mt.position.copy(ac),tp.copy(Mt.position),tp.add(zS[ct]),Mt.up.copy(kS[ct]),Mt.lookAt(tp),Mt.updateMatrixWorld(),_t.makeTranslation(-ac.x,-ac.y,-ac.z),xg.multiplyMatrices(Mt.projectionMatrix,Mt.matrixWorldInverse),at._frustum.setFromProjectionMatrix(xg,Mt.coordinateSystem,Mt.reversedDepth)}if(at.map.isWebGLCubeRenderTarget)s.setRenderTarget(at.map,ct),s.clear();else{ct===0&&(s.setRenderTarget(at.map),s.clear());let Mt=at.getViewport(ct);a.set(r.x*Mt.x,r.y*Mt.y,r.x*Mt.z,r.y*Mt.w),B.viewport(a)}n=at.getFrustum(ct),M(R,b,wt,j,this.type)}at.isPointLightShadow!==!0&&this.type===Ys&&y(at,b),at.needsUpdate=!1}m=this.type,g.needsUpdate=!1,s.setRenderTarget(E,I,N)};function y(T,R){let b=t.update(x);u.defines.VSM_SAMPLES!==T.blurSamples&&(u.defines.VSM_SAMPLES=T.blurSamples,d.defines.VSM_SAMPLES=T.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),T.mapPass===null?T.mapPass=new $e(i.x,i.y,{format:Ni,type:kn}):(T.mapPass.width!==T.map.width||T.mapPass.height!==T.map.height)&&T.mapPass.setSize(T.map.width,T.map.height),u.uniforms.shadow_pass.value=T.map.depthTexture,u.uniforms.resolution.value.set(T.map.width,T.map.height),u.uniforms.radius.value=T.radius,s.setRenderTarget(T.mapPass),s.clear(),s.renderBufferDirect(R,null,b,u,x,null),d.uniforms.shadow_pass.value=T.mapPass.texture,d.uniforms.resolution.value.set(T.map.width,T.map.height),d.uniforms.radius.value=T.radius,s.setRenderTarget(T.map),s.clear(),s.renderBufferDirect(R,null,b,d,x,null)}function w(T,R,b,E){let I=null,N=b.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(N!==void 0)I=N;else if(I=b.isPointLight===!0?l:o,s.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0||R.alphaToCoverage===!0){let B=I.uuid,G=R.uuid,k=c[B];k===void 0&&(k={},c[B]=k);let K=k[G];K===void 0&&(K=I.clone(),k[G]=K,R.addEventListener("dispose",A)),I=K}if(I.visible=R.visible,I.wireframe=R.wireframe,E===Ys?I.side=R.shadowSide!==null?R.shadowSide:R.side:I.side=R.shadowSide!==null?R.shadowSide:f[R.side],I.alphaMap=R.alphaMap,I.alphaTest=R.alphaToCoverage===!0?.5:R.alphaTest,I.map=R.map,I.clipShadows=R.clipShadows,I.clippingPlanes=R.clippingPlanes,I.clipIntersection=R.clipIntersection,I.displacementMap=R.displacementMap,I.displacementScale=R.displacementScale,I.displacementBias=R.displacementBias,I.wireframeLinewidth=R.wireframeLinewidth,I.linewidth=R.linewidth,b.isPointLight===!0&&I.isMeshDistanceMaterial===!0){let B=s.properties.get(I);B.light=b}return I}function M(T,R,b,E,I){if(T.visible===!1)return;if(T.layers.test(R.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&I===Ys)&&(!T.frustumCulled||T.intersectsFrustum(n))){T.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,T.matrixWorld);let G=t.update(T),k=T.material;if(Array.isArray(k)){let K=G.groups;for(let j=0,at=K.length;j<at;j++){let gt=K[j],Q=k[gt.materialIndex];if(Q&&Q.visible){let tt=w(T,Q,E,I);T.onBeforeShadow(s,T,R,b,G,tt,gt),s.renderBufferDirect(b,null,G,tt,T,gt),T.onAfterShadow(s,T,R,b,G,tt,gt)}}}else if(k.visible){let K=w(T,k,E,I);T.onBeforeShadow(s,T,R,b,G,K,null),s.renderBufferDirect(b,null,G,K,T,null),T.onAfterShadow(s,T,R,b,G,K,null)}}let B=T.children;for(let G=0,k=B.length;G<k;G++)M(B[G],R,b,E,I)}function A(T){T.target.removeEventListener("dispose",A);for(let b in c){let E=c[b],I=T.target.uuid;I in E&&(E[I].dispose(),delete E[I])}}}function GS(s,t){function e(){let V=!1,At=new ge,pt=null,Rt=new ge(0,0,0,0);return{setMask:function(Lt){pt!==Lt&&!V&&(s.colorMask(Lt,Lt,Lt,Lt),pt=Lt)},setLocked:function(Lt){V=Lt},setClear:function(Lt,yt,Zt,Xt,be){be===!0&&(Lt*=Xt,yt*=Xt,Zt*=Xt),At.set(Lt,yt,Zt,Xt),Rt.equals(At)===!1&&(s.clearColor(Lt,yt,Zt,Xt),Rt.copy(At))},reset:function(){V=!1,pt=null,Rt.set(-1,0,0,0)}}}function n(){let V=!1,At=!1,pt=null,Rt=null,Lt=null;return{setReversed:function(yt){if(At!==yt){let Zt=t.get("EXT_clip_control");yt?Zt.clipControlEXT(Zt.LOWER_LEFT_EXT,Zt.ZERO_TO_ONE_EXT):Zt.clipControlEXT(Zt.LOWER_LEFT_EXT,Zt.NEGATIVE_ONE_TO_ONE_EXT),At=yt;let Xt=Lt;Lt=null,this.setClear(Xt)}},getReversed:function(){return At},setTest:function(yt){yt?xt(s.DEPTH_TEST):Tt(s.DEPTH_TEST)},setMask:function(yt){pt!==yt&&!V&&(s.depthMask(yt),pt=yt)},setFunc:function(yt){if(At&&(yt=z0[yt]),Rt!==yt){switch(yt){case ao:s.depthFunc(s.NEVER);break;case oo:s.depthFunc(s.ALWAYS);break;case lo:s.depthFunc(s.LESS);break;case Cs:s.depthFunc(s.LEQUAL);break;case co:s.depthFunc(s.EQUAL);break;case ho:s.depthFunc(s.GEQUAL);break;case uo:s.depthFunc(s.GREATER);break;case fo:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}Rt=yt}},setLocked:function(yt){V=yt},setClear:function(yt){Lt!==yt&&(Lt=yt,At&&(yt=1-yt),s.clearDepth(yt))},reset:function(){V=!1,pt=null,Rt=null,Lt=null,At=!1}}}function i(){let V=!1,At=null,pt=null,Rt=null,Lt=null,yt=null,Zt=null,Xt=null,be=null;return{setTest:function(ce){V||(ce?xt(s.STENCIL_TEST):Tt(s.STENCIL_TEST))},setMask:function(ce){At!==ce&&!V&&(s.stencilMask(ce),At=ce)},setFunc:function(ce,vn,hn){(pt!==ce||Rt!==vn||Lt!==hn)&&(s.stencilFunc(ce,vn,hn),pt=ce,Rt=vn,Lt=hn)},setOp:function(ce,vn,hn){(yt!==ce||Zt!==vn||Xt!==hn)&&(s.stencilOp(ce,vn,hn),yt=ce,Zt=vn,Xt=hn)},setLocked:function(ce){V=ce},setClear:function(ce){be!==ce&&(s.clearStencil(ce),be=ce)},reset:function(){V=!1,At=null,pt=null,Rt=null,Lt=null,yt=null,Zt=null,Xt=null,be=null}}}let r=new e,a=new n,o=new i,l=new WeakMap,c=new WeakMap,h={},f={},u={},d=new WeakMap,p=[],x=null,g=!1,m=null,y=null,w=null,M=null,A=null,T=null,R=null,b=new Pt(0,0,0),E=0,I=!1,N=null,B=null,G=null,k=null,K=null,j=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),at=!1,gt=0,Q=s.getParameter(s.VERSION);Q.indexOf("WebGL")!==-1?(gt=parseFloat(/^WebGL (\d)/.exec(Q)[1]),at=gt>=1):Q.indexOf("OpenGL ES")!==-1&&(gt=parseFloat(/^OpenGL ES (\d)/.exec(Q)[1]),at=gt>=2);let tt=null,ct={},wt=s.getParameter(s.SCISSOR_BOX),Mt=s.getParameter(s.VIEWPORT),_t=new ge().fromArray(wt),Gt=new ge().fromArray(Mt);function Kt(V,At,pt,Rt){let Lt=new Uint8Array(4),yt=s.createTexture();s.bindTexture(V,yt),s.texParameteri(V,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(V,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Zt=0;Zt<pt;Zt++)V===s.TEXTURE_3D||V===s.TEXTURE_2D_ARRAY?s.texImage3D(At,0,s.RGBA,1,1,Rt,0,s.RGBA,s.UNSIGNED_BYTE,Lt):s.texImage2D(At+Zt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,Lt);return yt}let lt={};lt[s.TEXTURE_2D]=Kt(s.TEXTURE_2D,s.TEXTURE_2D,1),lt[s.TEXTURE_CUBE_MAP]=Kt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),lt[s.TEXTURE_2D_ARRAY]=Kt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),lt[s.TEXTURE_3D]=Kt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),xt(s.DEPTH_TEST),a.setFunc(Cs),H(!1),ht(gu),xt(s.CULL_FACE),W(Qn);function xt(V){h[V]!==!0&&(s.enable(V),h[V]=!0)}function Tt(V){h[V]!==!1&&(s.disable(V),h[V]=!1)}function Wt(V,At){return u[V]!==At?(s.bindFramebuffer(V,At),u[V]=At,V===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=At),V===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=At),!0):!1}function Ut(V,At){let pt=p,Rt=!1;if(V){pt=d.get(At),pt===void 0&&(pt=[],d.set(At,pt));let Lt=V.textures;if(pt.length!==Lt.length||pt[0]!==s.COLOR_ATTACHMENT0){for(let yt=0,Zt=Lt.length;yt<Zt;yt++)pt[yt]=s.COLOR_ATTACHMENT0+yt;pt.length=Lt.length,Rt=!0}}else pt[0]!==s.BACK&&(pt[0]=s.BACK,Rt=!0);Rt&&s.drawBuffers(pt)}function jt(V){return x!==V?(s.useProgram(V),x=V,!0):!1}let et={[us]:s.FUNC_ADD,[cd]:s.FUNC_SUBTRACT,[hd]:s.FUNC_REVERSE_SUBTRACT};et[ud]=s.MIN,et[fd]=s.MAX;let X={[dd]:s.ZERO,[pd]:s.ONE,[md]:s.SRC_COLOR,[vu]:s.SRC_ALPHA,[Md]:s.SRC_ALPHA_SATURATE,[vd]:s.DST_COLOR,[xd]:s.DST_ALPHA,[gd]:s.ONE_MINUS_SRC_COLOR,[yu]:s.ONE_MINUS_SRC_ALPHA,[yd]:s.ONE_MINUS_DST_COLOR,[_d]:s.ONE_MINUS_DST_ALPHA,[Sd]:s.CONSTANT_COLOR,[bd]:s.ONE_MINUS_CONSTANT_COLOR,[wd]:s.CONSTANT_ALPHA,[Td]:s.ONE_MINUS_CONSTANT_ALPHA};function W(V,At,pt,Rt,Lt,yt,Zt,Xt,be,ce){if(V===Qn){g===!0&&(Tt(s.BLEND),g=!1);return}if(g===!1&&(xt(s.BLEND),g=!0),V!==ld){if(V!==m||ce!==I){if((y!==us||A!==us)&&(s.blendEquation(s.FUNC_ADD),y=us,A=us),ce)switch(V){case Zs:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case xa:s.blendFunc(s.ONE,s.ONE);break;case xu:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case _u:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Jt("WebGLState: Invalid blending: ",V);break}else switch(V){case Zs:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case xa:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case xu:Jt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case _u:Jt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Jt("WebGLState: Invalid blending: ",V);break}w=null,M=null,T=null,R=null,b.set(0,0,0),E=0,m=V,I=ce}return}Lt=Lt||At,yt=yt||pt,Zt=Zt||Rt,(At!==y||Lt!==A)&&(s.blendEquationSeparate(et[At],et[Lt]),y=At,A=Lt),(pt!==w||Rt!==M||yt!==T||Zt!==R)&&(s.blendFuncSeparate(X[pt],X[Rt],X[yt],X[Zt]),w=pt,M=Rt,T=yt,R=Zt),(Xt.equals(b)===!1||be!==E)&&(s.blendColor(Xt.r,Xt.g,Xt.b,be),b.copy(Xt),E=be),m=V,I=!1}function Z(V,At){V.side===je?Tt(s.CULL_FACE):xt(s.CULL_FACE);let pt=V.side===qe;At&&(pt=!pt),H(pt),V.blending===Zs&&V.transparent===!1?W(Qn):W(V.blending,V.blendEquation,V.blendSrc,V.blendDst,V.blendEquationAlpha,V.blendSrcAlpha,V.blendDstAlpha,V.blendColor,V.blendAlpha,V.premultipliedAlpha),a.setFunc(V.depthFunc),a.setTest(V.depthTest),a.setMask(V.depthWrite),r.setMask(V.colorWrite);let Rt=V.stencilWrite;o.setTest(Rt),Rt&&(o.setMask(V.stencilWriteMask),o.setFunc(V.stencilFunc,V.stencilRef,V.stencilFuncMask),o.setOp(V.stencilFail,V.stencilZFail,V.stencilZPass)),it(V.polygonOffset,V.polygonOffsetFactor,V.polygonOffsetUnits),V.alphaToCoverage===!0?xt(s.SAMPLE_ALPHA_TO_COVERAGE):Tt(s.SAMPLE_ALPHA_TO_COVERAGE)}function H(V){N!==V&&(V?s.frontFace(s.CW):s.frontFace(s.CCW),N=V)}function ht(V){V!==rd?(xt(s.CULL_FACE),V!==B&&(V===gu?s.cullFace(s.BACK):V===ad?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Tt(s.CULL_FACE),B=V}function dt(V){V!==G&&(at&&s.lineWidth(V),G=V)}function it(V,At,pt){V?(xt(s.POLYGON_OFFSET_FILL),(k!==At||K!==pt)&&(k=At,K=pt,a.getReversed()&&(At=-At),s.polygonOffset(At,pt))):Tt(s.POLYGON_OFFSET_FILL)}function ot(V){V?xt(s.SCISSOR_TEST):Tt(s.SCISSOR_TEST)}function z(V){V===void 0&&(V=s.TEXTURE0+j-1),tt!==V&&(s.activeTexture(V),tt=V)}function v(V,At,pt){pt===void 0&&(tt===null?pt=s.TEXTURE0+j-1:pt=tt);let Rt=ct[pt];Rt===void 0&&(Rt={type:void 0,texture:void 0},ct[pt]=Rt),(Rt.type!==V||Rt.texture!==At)&&(tt!==pt&&(s.activeTexture(pt),tt=pt),s.bindTexture(V,At||lt[V]),Rt.type=V,Rt.texture=At)}function D(){let V=ct[tt];V!==void 0&&V.type!==void 0&&(s.bindTexture(V.type,null),V.type=void 0,V.texture=void 0)}function F(){try{s.compressedTexImage2D(...arguments)}catch(V){Jt("WebGLState:",V)}}function S(){try{s.compressedTexImage3D(...arguments)}catch(V){Jt("WebGLState:",V)}}function _(){try{s.texSubImage2D(...arguments)}catch(V){Jt("WebGLState:",V)}}function L(){try{s.texSubImage3D(...arguments)}catch(V){Jt("WebGLState:",V)}}function P(){try{s.compressedTexSubImage2D(...arguments)}catch(V){Jt("WebGLState:",V)}}function O(){try{s.compressedTexSubImage3D(...arguments)}catch(V){Jt("WebGLState:",V)}}function $(){try{s.texStorage2D(...arguments)}catch(V){Jt("WebGLState:",V)}}function nt(){try{s.texStorage3D(...arguments)}catch(V){Jt("WebGLState:",V)}}function Y(){try{s.texImage2D(...arguments)}catch(V){Jt("WebGLState:",V)}}function q(){try{s.texImage3D(...arguments)}catch(V){Jt("WebGLState:",V)}}function vt(V){return f[V]!==void 0?f[V]:s.getParameter(V)}function It(V,At){f[V]!==At&&(s.pixelStorei(V,At),f[V]=At)}function mt(V){_t.equals(V)===!1&&(s.scissor(V.x,V.y,V.z,V.w),_t.copy(V))}function ut(V){Gt.equals(V)===!1&&(s.viewport(V.x,V.y,V.z,V.w),Gt.copy(V))}function St(V,At){let pt=c.get(At);pt===void 0&&(pt=new WeakMap,c.set(At,pt));let Rt=pt.get(V);Rt===void 0&&(Rt=s.getUniformBlockIndex(At,V.name),pt.set(V,Rt))}function Ct(V,At){let Rt=c.get(At).get(V);l.get(At)!==Rt&&(s.uniformBlockBinding(At,Rt,V.__bindingPointIndex),l.set(At,Rt))}function Dt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},f={},tt=null,ct={},u={},d=new WeakMap,p=[],x=null,g=!1,m=null,y=null,w=null,M=null,A=null,T=null,R=null,b=new Pt(0,0,0),E=0,I=!1,N=null,B=null,G=null,k=null,K=null,_t.set(0,0,s.canvas.width,s.canvas.height),Gt.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:xt,disable:Tt,bindFramebuffer:Wt,drawBuffers:Ut,useProgram:jt,setBlending:W,setMaterial:Z,setFlipSided:H,setCullFace:ht,setLineWidth:dt,setPolygonOffset:it,setScissorTest:ot,activeTexture:z,bindTexture:v,unbindTexture:D,compressedTexImage2D:F,compressedTexImage3D:S,texImage2D:Y,texImage3D:q,pixelStorei:It,getParameter:vt,updateUBOMapping:St,uniformBlockBinding:Ct,texStorage2D:$,texStorage3D:nt,texSubImage2D:_,texSubImage3D:L,compressedTexSubImage2D:P,compressedTexSubImage3D:O,scissor:mt,viewport:ut,reset:Dt}}function HS(s,t,e,n,i,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new bt,h=new WeakMap,f=new Set,u,d=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function x(S,_){return p?new OffscreenCanvas(S,_):Vr("canvas")}function g(S,_,L){let P=1,O=F(S);if((O.width>L||O.height>L)&&(P=L/Math.max(O.width,O.height)),P<1)if(typeof HTMLImageElement<"u"&&S instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&S instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&S instanceof ImageBitmap||typeof VideoFrame<"u"&&S instanceof VideoFrame){let $=Math.floor(P*O.width),nt=Math.floor(P*O.height);u===void 0&&(u=x($,nt));let Y=_?x($,nt):u;return Y.width=$,Y.height=nt,Y.getContext("2d").drawImage(S,0,0,$,nt),Nt("WebGLRenderer: Texture has been resized from ("+O.width+"x"+O.height+") to ("+$+"x"+nt+")."),Y}else return"data"in S&&Nt("WebGLRenderer: Image in DataTexture is too big ("+O.width+"x"+O.height+")."),S;return S}function m(S){return S.generateMipmaps}function y(S){s.generateMipmap(S)}function w(S){return S.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:S.isWebGL3DRenderTarget?s.TEXTURE_3D:S.isWebGLArrayRenderTarget||S.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function M(S,_,L,P,O,$=!1){if(S!==null){if(s[S]!==void 0)return s[S];Nt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+S+"'")}let nt;P&&(nt=t.get("EXT_texture_norm16"),nt||Nt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Y=_;if(_===s.RED&&(L===s.FLOAT&&(Y=s.R32F),L===s.HALF_FLOAT&&(Y=s.R16F),L===s.UNSIGNED_BYTE&&(Y=s.R8),L===s.UNSIGNED_SHORT&&nt&&(Y=nt.R16_EXT),L===s.SHORT&&nt&&(Y=nt.R16_SNORM_EXT)),_===s.RED_INTEGER&&(L===s.UNSIGNED_BYTE&&(Y=s.R8UI),L===s.UNSIGNED_SHORT&&(Y=s.R16UI),L===s.UNSIGNED_INT&&(Y=s.R32UI),L===s.BYTE&&(Y=s.R8I),L===s.SHORT&&(Y=s.R16I),L===s.INT&&(Y=s.R32I)),_===s.RG&&(L===s.FLOAT&&(Y=s.RG32F),L===s.HALF_FLOAT&&(Y=s.RG16F),L===s.UNSIGNED_BYTE&&(Y=s.RG8),L===s.UNSIGNED_SHORT&&nt&&(Y=nt.RG16_EXT),L===s.SHORT&&nt&&(Y=nt.RG16_SNORM_EXT)),_===s.RG_INTEGER&&(L===s.UNSIGNED_BYTE&&(Y=s.RG8UI),L===s.UNSIGNED_SHORT&&(Y=s.RG16UI),L===s.UNSIGNED_INT&&(Y=s.RG32UI),L===s.BYTE&&(Y=s.RG8I),L===s.SHORT&&(Y=s.RG16I),L===s.INT&&(Y=s.RG32I)),_===s.RGB_INTEGER&&(L===s.UNSIGNED_BYTE&&(Y=s.RGB8UI),L===s.UNSIGNED_SHORT&&(Y=s.RGB16UI),L===s.UNSIGNED_INT&&(Y=s.RGB32UI),L===s.BYTE&&(Y=s.RGB8I),L===s.SHORT&&(Y=s.RGB16I),L===s.INT&&(Y=s.RGB32I)),_===s.RGBA_INTEGER&&(L===s.UNSIGNED_BYTE&&(Y=s.RGBA8UI),L===s.UNSIGNED_SHORT&&(Y=s.RGBA16UI),L===s.UNSIGNED_INT&&(Y=s.RGBA32UI),L===s.BYTE&&(Y=s.RGBA8I),L===s.SHORT&&(Y=s.RGBA16I),L===s.INT&&(Y=s.RGBA32I)),_===s.RGB&&(L===s.UNSIGNED_SHORT&&nt&&(Y=nt.RGB16_EXT),L===s.SHORT&&nt&&(Y=nt.RGB16_SNORM_EXT),L===s.UNSIGNED_INT_5_9_9_9_REV&&(Y=s.RGB9_E5),L===s.UNSIGNED_INT_10F_11F_11F_REV&&(Y=s.R11F_G11F_B10F)),_===s.RGBA){let q=$?kr:oe.getTransfer(O);L===s.FLOAT&&(Y=s.RGBA32F),L===s.HALF_FLOAT&&(Y=s.RGBA16F),L===s.UNSIGNED_BYTE&&(Y=q===de?s.SRGB8_ALPHA8:s.RGBA8),L===s.UNSIGNED_SHORT&&nt&&(Y=nt.RGBA16_EXT),L===s.SHORT&&nt&&(Y=nt.RGBA16_SNORM_EXT),L===s.UNSIGNED_SHORT_4_4_4_4&&(Y=s.RGBA4),L===s.UNSIGNED_SHORT_5_5_5_1&&(Y=s.RGB5_A1)}return(Y===s.R16F||Y===s.R32F||Y===s.RG16F||Y===s.RG32F||Y===s.RGBA16F||Y===s.RGBA32F)&&t.get("EXT_color_buffer_float"),Y}function A(S,_){let L;return S?_===null||_===Pn||_===js?L=s.DEPTH24_STENCIL8:_===on?L=s.DEPTH32F_STENCIL8:_===Ks&&(L=s.DEPTH24_STENCIL8,Nt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):_===null||_===Pn||_===js?L=s.DEPTH_COMPONENT24:_===on?L=s.DEPTH_COMPONENT32F:_===Ks&&(L=s.DEPTH_COMPONENT16),L}function T(S,_){return m(S)===!0||S.isFramebufferTexture&&S.minFilter!==Ie&&S.minFilter!==Me?Math.log2(Math.max(_.width,_.height))+1:S.mipmaps!==void 0&&S.mipmaps.length>0?S.mipmaps.length:S.isCompressedTexture&&Array.isArray(S.image)?_.mipmaps.length:1}function R(S){let _=S.target;_.removeEventListener("dispose",R),E(_),_.isVideoTexture&&h.delete(_),_.isHTMLTexture&&f.delete(_)}function b(S){let _=S.target;_.removeEventListener("dispose",b),N(_)}function E(S){let _=n.get(S);if(_.__webglInit===void 0)return;let L=S.source,P=d.get(L);if(P){let O=P[_.__cacheKey];O.usedTimes--,O.usedTimes===0&&I(S),Object.keys(P).length===0&&d.delete(L)}n.remove(S)}function I(S){let _=n.get(S);s.deleteTexture(_.__webglTexture);let L=S.source,P=d.get(L);delete P[_.__cacheKey],a.memory.textures--}function N(S){let _=n.get(S);if(S.depthTexture&&(S.depthTexture.dispose(),n.remove(S.depthTexture)),S.isWebGLCubeRenderTarget)for(let P=0;P<6;P++){if(Array.isArray(_.__webglFramebuffer[P]))for(let O=0;O<_.__webglFramebuffer[P].length;O++)s.deleteFramebuffer(_.__webglFramebuffer[P][O]);else s.deleteFramebuffer(_.__webglFramebuffer[P]);_.__webglDepthbuffer&&s.deleteRenderbuffer(_.__webglDepthbuffer[P])}else{if(Array.isArray(_.__webglFramebuffer))for(let P=0;P<_.__webglFramebuffer.length;P++)s.deleteFramebuffer(_.__webglFramebuffer[P]);else s.deleteFramebuffer(_.__webglFramebuffer);if(_.__webglDepthbuffer&&s.deleteRenderbuffer(_.__webglDepthbuffer),_.__webglMultisampledFramebuffer&&s.deleteFramebuffer(_.__webglMultisampledFramebuffer),_.__webglColorRenderbuffer)for(let P=0;P<_.__webglColorRenderbuffer.length;P++)_.__webglColorRenderbuffer[P]&&s.deleteRenderbuffer(_.__webglColorRenderbuffer[P]);_.__webglDepthRenderbuffer&&s.deleteRenderbuffer(_.__webglDepthRenderbuffer)}let L=S.textures;for(let P=0,O=L.length;P<O;P++){let $=n.get(L[P]);$.__webglTexture&&(s.deleteTexture($.__webglTexture),a.memory.textures--),n.remove(L[P])}n.remove(S)}let B=0;function G(){B=0}function k(){return B}function K(S){B=S}function j(){let S=B;return S>=i.maxTextures&&Nt("WebGLTextures: Trying to use "+(S+1)+" texture units while this GPU supports only "+i.maxTextures),B+=1,S}function at(S){let _=[];return _.push(S.wrapS),_.push(S.wrapT),_.push(S.wrapR||0),_.push(S.magFilter),_.push(S.minFilter),_.push(S.anisotropy),_.push(S.internalFormat),_.push(S.format),_.push(S.type),_.push(S.generateMipmaps),_.push(S.premultiplyAlpha),_.push(S.flipY),_.push(S.unpackAlignment),_.push(S.colorSpace),_.join()}function gt(S,_){let L=n.get(S);if(S.isVideoTexture&&v(S),S.isRenderTargetTexture===!1&&S.isExternalTexture!==!0&&S.version>0&&L.__version!==S.version){let P=S.image;if(P===null)Nt("WebGLRenderer: Texture marked for update but no image data found.");else if(P.complete===!1)Nt("WebGLRenderer: Texture marked for update but image is incomplete");else{Tt(L,S,_);return}}else S.isExternalTexture&&(L.__webglTexture=S.sourceTexture?S.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,L.__webglTexture,s.TEXTURE0+_)}function Q(S,_){let L=n.get(S);if(S.isRenderTargetTexture===!1&&S.version>0&&L.__version!==S.version){Tt(L,S,_);return}else S.isExternalTexture&&(L.__webglTexture=S.sourceTexture?S.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,L.__webglTexture,s.TEXTURE0+_)}function tt(S,_){let L=n.get(S);if(S.isRenderTargetTexture===!1&&S.version>0&&L.__version!==S.version){Tt(L,S,_);return}e.bindTexture(s.TEXTURE_3D,L.__webglTexture,s.TEXTURE0+_)}function ct(S,_){let L=n.get(S);if(S.isCubeDepthTexture!==!0&&S.version>0&&L.__version!==S.version){Wt(L,S,_);return}e.bindTexture(s.TEXTURE_CUBE_MAP,L.__webglTexture,s.TEXTURE0+_)}let wt={[$i]:s.REPEAT,[pn]:s.CLAMP_TO_EDGE,[Fr]:s.MIRRORED_REPEAT},Mt={[Ie]:s.NEAREST,[Cu]:s.NEAREST_MIPMAP_NEAREST,[$s]:s.NEAREST_MIPMAP_LINEAR,[Me]:s.LINEAR,[Ma]:s.LINEAR_MIPMAP_NEAREST,[ei]:s.LINEAR_MIPMAP_LINEAR},_t={[Ud]:s.NEVER,[kd]:s.ALWAYS,[Fd]:s.LESS,[nc]:s.LEQUAL,[Od]:s.EQUAL,[ic]:s.GEQUAL,[Bd]:s.GREATER,[zd]:s.NOTEQUAL};function Gt(S,_){if(_.type===on&&t.has("OES_texture_float_linear")===!1&&(_.magFilter===Me||_.magFilter===Ma||_.magFilter===$s||_.magFilter===ei||_.minFilter===Me||_.minFilter===Ma||_.minFilter===$s||_.minFilter===ei)&&Nt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(S,s.TEXTURE_WRAP_S,wt[_.wrapS]),s.texParameteri(S,s.TEXTURE_WRAP_T,wt[_.wrapT]),(S===s.TEXTURE_3D||S===s.TEXTURE_2D_ARRAY)&&s.texParameteri(S,s.TEXTURE_WRAP_R,wt[_.wrapR]),s.texParameteri(S,s.TEXTURE_MAG_FILTER,Mt[_.magFilter]),s.texParameteri(S,s.TEXTURE_MIN_FILTER,Mt[_.minFilter]),_.compareFunction&&(s.texParameteri(S,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(S,s.TEXTURE_COMPARE_FUNC,_t[_.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(_.magFilter===Ie||_.minFilter!==$s&&_.minFilter!==ei||_.type===on&&t.has("OES_texture_float_linear")===!1)return;if(_.anisotropy>1||n.get(_).__currentAnisotropy){let L=t.get("EXT_texture_filter_anisotropic");s.texParameterf(S,L.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(_.anisotropy,i.getMaxAnisotropy())),n.get(_).__currentAnisotropy=_.anisotropy}}}function Kt(S,_){let L=!1;S.__webglInit===void 0&&(S.__webglInit=!0,_.addEventListener("dispose",R));let P=_.source,O=d.get(P);O===void 0&&(O={},d.set(P,O));let $=at(_);if($!==S.__cacheKey){O[$]===void 0&&(O[$]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,L=!0),O[$].usedTimes++;let nt=O[S.__cacheKey];nt!==void 0&&(O[S.__cacheKey].usedTimes--,nt.usedTimes===0&&I(_)),S.__cacheKey=$,S.__webglTexture=O[$].texture}return L}function lt(S,_,L){return Math.floor(Math.floor(S/L)/_)}function xt(S,_,L,P){let $=S.updateRanges;if($.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,_.width,_.height,L,P,_.data);else{$.sort((It,mt)=>It.start-mt.start);let nt=0;for(let It=1;It<$.length;It++){let mt=$[nt],ut=$[It],St=mt.start+mt.count,Ct=lt(ut.start,_.width,4),Dt=lt(mt.start,_.width,4);ut.start<=St+1&&Ct===Dt&&lt(ut.start+ut.count-1,_.width,4)===Ct?mt.count=Math.max(mt.count,ut.start+ut.count-mt.start):(++nt,$[nt]=ut)}$.length=nt+1;let Y=e.getParameter(s.UNPACK_ROW_LENGTH),q=e.getParameter(s.UNPACK_SKIP_PIXELS),vt=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,_.width);for(let It=0,mt=$.length;It<mt;It++){let ut=$[It],St=Math.floor(ut.start/4),Ct=Math.ceil(ut.count/4),Dt=St%_.width,V=Math.floor(St/_.width),At=Ct,pt=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,Dt),e.pixelStorei(s.UNPACK_SKIP_ROWS,V),e.texSubImage2D(s.TEXTURE_2D,0,Dt,V,At,pt,L,P,_.data)}S.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,Y),e.pixelStorei(s.UNPACK_SKIP_PIXELS,q),e.pixelStorei(s.UNPACK_SKIP_ROWS,vt)}}function Tt(S,_,L){let P=s.TEXTURE_2D;(_.isDataArrayTexture||_.isCompressedArrayTexture)&&(P=s.TEXTURE_2D_ARRAY),_.isData3DTexture&&(P=s.TEXTURE_3D);let O=Kt(S,_),$=_.source;e.bindTexture(P,S.__webglTexture,s.TEXTURE0+L);let nt=n.get($);if($.version!==nt.__version||O===!0){if(e.activeTexture(s.TEXTURE0+L),(typeof ImageBitmap<"u"&&_.image instanceof ImageBitmap)===!1){let pt=oe.getPrimaries(oe.workingColorSpace),Rt=_.colorSpace===hi?null:oe.getPrimaries(_.colorSpace),Lt=_.colorSpace===hi||pt===Rt?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,_.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Lt)}e.pixelStorei(s.UNPACK_ALIGNMENT,_.unpackAlignment);let q=g(_.image,!1,i.maxTextureSize);q=D(_,q);let vt=r.convert(_.format,_.colorSpace),It=r.convert(_.type),mt=M(_.internalFormat,vt,It,_.normalized,_.colorSpace,_.isVideoTexture);Gt(P,_);let ut,St=_.mipmaps,Ct=_.isVideoTexture!==!0,Dt=nt.__version===void 0||O===!0,V=$.dataReady,At=T(_,q);if(_.isDepthTexture)mt=A(_.format===Di,_.type),Dt&&(Ct?e.texStorage2D(s.TEXTURE_2D,1,mt,q.width,q.height):e.texImage2D(s.TEXTURE_2D,0,mt,q.width,q.height,0,vt,It,null));else if(_.isDataTexture)if(St.length>0){Ct&&Dt&&e.texStorage2D(s.TEXTURE_2D,At,mt,St[0].width,St[0].height);for(let pt=0,Rt=St.length;pt<Rt;pt++)ut=St[pt],Ct?V&&e.texSubImage2D(s.TEXTURE_2D,pt,0,0,ut.width,ut.height,vt,It,ut.data):e.texImage2D(s.TEXTURE_2D,pt,mt,ut.width,ut.height,0,vt,It,ut.data);_.generateMipmaps=!1}else Ct?(Dt&&e.texStorage2D(s.TEXTURE_2D,At,mt,q.width,q.height),V&&xt(_,q,vt,It)):e.texImage2D(s.TEXTURE_2D,0,mt,q.width,q.height,0,vt,It,q.data);else if(_.isCompressedTexture)if(_.isCompressedArrayTexture){Ct&&Dt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,At,mt,St[0].width,St[0].height,q.depth);for(let pt=0,Rt=St.length;pt<Rt;pt++)if(ut=St[pt],_.format!==ln)if(vt!==null)if(Ct){if(V)if(_.layerUpdates.size>0){let Lt=Ou(ut.width,ut.height,_.format,_.type);for(let yt of _.layerUpdates){let Zt=ut.data.subarray(yt*Lt/ut.data.BYTES_PER_ELEMENT,(yt+1)*Lt/ut.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,pt,0,0,yt,ut.width,ut.height,1,vt,Zt)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,pt,0,0,0,ut.width,ut.height,q.depth,vt,ut.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,pt,mt,ut.width,ut.height,q.depth,0,ut.data,0,0);else Nt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ct?V&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,pt,0,0,0,ut.width,ut.height,q.depth,vt,It,ut.data):e.texImage3D(s.TEXTURE_2D_ARRAY,pt,mt,ut.width,ut.height,q.depth,0,vt,It,ut.data);_.layerUpdates.size>0&&_.clearLayerUpdates()}else{Ct&&Dt&&e.texStorage2D(s.TEXTURE_2D,At,mt,St[0].width,St[0].height);for(let pt=0,Rt=St.length;pt<Rt;pt++)ut=St[pt],_.format!==ln?vt!==null?Ct?V&&e.compressedTexSubImage2D(s.TEXTURE_2D,pt,0,0,ut.width,ut.height,vt,ut.data):e.compressedTexImage2D(s.TEXTURE_2D,pt,mt,ut.width,ut.height,0,ut.data):Nt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ct?V&&e.texSubImage2D(s.TEXTURE_2D,pt,0,0,ut.width,ut.height,vt,It,ut.data):e.texImage2D(s.TEXTURE_2D,pt,mt,ut.width,ut.height,0,vt,It,ut.data)}else if(_.isDataArrayTexture)if(Ct){if(Dt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,At,mt,q.width,q.height,q.depth),V)if(_.layerUpdates.size>0){let pt=Ou(q.width,q.height,_.format,_.type);for(let Rt of _.layerUpdates){let Lt=q.data.subarray(Rt*pt/q.data.BYTES_PER_ELEMENT,(Rt+1)*pt/q.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Rt,q.width,q.height,1,vt,It,Lt)}_.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,q.width,q.height,q.depth,vt,It,q.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,mt,q.width,q.height,q.depth,0,vt,It,q.data);else if(_.isData3DTexture)Ct?(Dt&&e.texStorage3D(s.TEXTURE_3D,At,mt,q.width,q.height,q.depth),V&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,q.width,q.height,q.depth,vt,It,q.data)):e.texImage3D(s.TEXTURE_3D,0,mt,q.width,q.height,q.depth,0,vt,It,q.data);else if(_.isFramebufferTexture){if(Dt)if(Ct)e.texStorage2D(s.TEXTURE_2D,At,mt,q.width,q.height);else{let pt=q.width,Rt=q.height;for(let Lt=0;Lt<At;Lt++)e.texImage2D(s.TEXTURE_2D,Lt,mt,pt,Rt,0,vt,It,null),pt>>=1,Rt>>=1}}else if(_.isHTMLTexture){if("texElementImage2D"in s){let pt=s.canvas;if(pt.hasAttribute("layoutsubtree")||pt.setAttribute("layoutsubtree","true"),q.parentNode!==pt){pt.appendChild(q),f.add(_),pt.onpaint=Rt=>{let Lt=Rt.changedElements;for(let yt of f)Lt.includes(yt.image)&&(yt.needsUpdate=!0)},pt.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,q);else{let Lt=s.RGBA,yt=s.RGBA,Zt=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,Lt,yt,Zt,q)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(St.length>0){if(Ct&&Dt){let pt=F(St[0]);e.texStorage2D(s.TEXTURE_2D,At,mt,pt.width,pt.height)}for(let pt=0,Rt=St.length;pt<Rt;pt++)ut=St[pt],Ct?V&&e.texSubImage2D(s.TEXTURE_2D,pt,0,0,vt,It,ut):e.texImage2D(s.TEXTURE_2D,pt,mt,vt,It,ut);_.generateMipmaps=!1}else if(Ct){if(Dt){let pt=F(q);e.texStorage2D(s.TEXTURE_2D,At,mt,pt.width,pt.height)}V&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,vt,It,q)}else e.texImage2D(s.TEXTURE_2D,0,mt,vt,It,q);m(_)&&y(P),nt.__version=$.version,_.onUpdate&&_.onUpdate(_)}S.__version=_.version}function Wt(S,_,L){if(_.image.length!==6)return;let P=Kt(S,_),O=_.source;e.bindTexture(s.TEXTURE_CUBE_MAP,S.__webglTexture,s.TEXTURE0+L);let $=n.get(O);if(O.version!==$.__version||P===!0){e.activeTexture(s.TEXTURE0+L);let nt=oe.getPrimaries(oe.workingColorSpace),Y=_.colorSpace===hi?null:oe.getPrimaries(_.colorSpace),q=_.colorSpace===hi||nt===Y?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,_.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,_.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,q);let vt=_.isCompressedTexture||_.image[0].isCompressedTexture,It=_.image[0]&&_.image[0].isDataTexture,mt=[];for(let yt=0;yt<6;yt++)!vt&&!It?mt[yt]=g(_.image[yt],!0,i.maxCubemapSize):mt[yt]=It?_.image[yt].image:_.image[yt],mt[yt]=D(_,mt[yt]);let ut=mt[0],St=r.convert(_.format,_.colorSpace),Ct=r.convert(_.type),Dt=M(_.internalFormat,St,Ct,_.normalized,_.colorSpace),V=_.isVideoTexture!==!0,At=$.__version===void 0||P===!0,pt=O.dataReady,Rt=T(_,ut);Gt(s.TEXTURE_CUBE_MAP,_);let Lt;if(vt){V&&At&&e.texStorage2D(s.TEXTURE_CUBE_MAP,Rt,Dt,ut.width,ut.height);for(let yt=0;yt<6;yt++){Lt=mt[yt].mipmaps;for(let Zt=0;Zt<Lt.length;Zt++){let Xt=Lt[Zt];_.format!==ln?St!==null?V?pt&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Zt,0,0,Xt.width,Xt.height,St,Xt.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Zt,Dt,Xt.width,Xt.height,0,Xt.data):Nt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):V?pt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Zt,0,0,Xt.width,Xt.height,St,Ct,Xt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Zt,Dt,Xt.width,Xt.height,0,St,Ct,Xt.data)}}}else{if(Lt=_.mipmaps,V&&At){Lt.length>0&&Rt++;let yt=F(mt[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,Rt,Dt,yt.width,yt.height)}for(let yt=0;yt<6;yt++)if(It){V?pt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,0,0,mt[yt].width,mt[yt].height,St,Ct,mt[yt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,Dt,mt[yt].width,mt[yt].height,0,St,Ct,mt[yt].data);for(let Zt=0;Zt<Lt.length;Zt++){let be=Lt[Zt].image[yt].image;V?pt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Zt+1,0,0,be.width,be.height,St,Ct,be.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Zt+1,Dt,be.width,be.height,0,St,Ct,be.data)}}else{V?pt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,0,0,St,Ct,mt[yt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,Dt,St,Ct,mt[yt]);for(let Zt=0;Zt<Lt.length;Zt++){let Xt=Lt[Zt];V?pt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Zt+1,0,0,St,Ct,Xt.image[yt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Zt+1,Dt,St,Ct,Xt.image[yt])}}}m(_)&&y(s.TEXTURE_CUBE_MAP),$.__version=O.version,_.onUpdate&&_.onUpdate(_)}S.__version=_.version}function Ut(S,_,L,P,O,$){let nt=r.convert(L.format,L.colorSpace),Y=r.convert(L.type),q=M(L.internalFormat,nt,Y,L.normalized,L.colorSpace),vt=n.get(_),It=n.get(L);if(It.__renderTarget=_,!vt.__hasExternalTextures){let mt=Math.max(1,_.width>>$),ut=Math.max(1,_.height>>$);O===s.TEXTURE_3D||O===s.TEXTURE_2D_ARRAY?e.texImage3D(O,$,q,mt,ut,_.depth,0,nt,Y,null):e.texImage2D(O,$,q,mt,ut,0,nt,Y,null)}e.bindFramebuffer(s.FRAMEBUFFER,S),z(_)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,P,O,It.__webglTexture,0,ot(_)):(O===s.TEXTURE_2D||O>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&O<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,P,O,It.__webglTexture,$),e.bindFramebuffer(s.FRAMEBUFFER,null)}function jt(S,_,L){if(s.bindRenderbuffer(s.RENDERBUFFER,S),_.depthBuffer){let P=_.depthTexture,O=P&&P.isDepthTexture?P.type:null,$=A(_.stencilBuffer,O),nt=_.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;z(_)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ot(_),$,_.width,_.height):L?s.renderbufferStorageMultisample(s.RENDERBUFFER,ot(_),$,_.width,_.height):s.renderbufferStorage(s.RENDERBUFFER,$,_.width,_.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,nt,s.RENDERBUFFER,S)}else{let P=_.textures;for(let O=0;O<P.length;O++){let $=P[O],nt=r.convert($.format,$.colorSpace),Y=r.convert($.type),q=M($.internalFormat,nt,Y,$.normalized,$.colorSpace);z(_)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ot(_),q,_.width,_.height):L?s.renderbufferStorageMultisample(s.RENDERBUFFER,ot(_),q,_.width,_.height):s.renderbufferStorage(s.RENDERBUFFER,q,_.width,_.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function et(S,_,L){let P=_.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,S),!(_.depthTexture&&_.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let O=n.get(_.depthTexture);if(O.__renderTarget=_,(!O.__webglTexture||_.depthTexture.image.width!==_.width||_.depthTexture.image.height!==_.height)&&(_.depthTexture.image.width=_.width,_.depthTexture.image.height=_.height,_.depthTexture.needsUpdate=!0),P){if(O.__webglInit===void 0&&(O.__webglInit=!0,_.depthTexture.addEventListener("dispose",R)),O.__webglTexture===void 0){O.__webglTexture=s.createTexture(),e.bindTexture(s.TEXTURE_CUBE_MAP,O.__webglTexture),Gt(s.TEXTURE_CUBE_MAP,_.depthTexture);let vt=r.convert(_.depthTexture.format),It=r.convert(_.depthTexture.type),mt;_.depthTexture.format===Zn?mt=s.DEPTH_COMPONENT24:_.depthTexture.format===Di&&(mt=s.DEPTH24_STENCIL8);for(let ut=0;ut<6;ut++)s.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,mt,_.width,_.height,0,vt,It,null)}}else gt(_.depthTexture,0);let $=O.__webglTexture,nt=ot(_),Y=P?s.TEXTURE_CUBE_MAP_POSITIVE_X+L:s.TEXTURE_2D,q=_.depthTexture.format===Di?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(_.depthTexture.format===Zn)z(_)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,q,Y,$,0,nt):s.framebufferTexture2D(s.FRAMEBUFFER,q,Y,$,0);else if(_.depthTexture.format===Di)z(_)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,q,Y,$,0,nt):s.framebufferTexture2D(s.FRAMEBUFFER,q,Y,$,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function X(S){let _=n.get(S),L=S.isWebGLCubeRenderTarget===!0;if(_.__boundDepthTexture!==S.depthTexture){let P=S.depthTexture;if(_.__depthDisposeCallback&&_.__depthDisposeCallback(),P){let O=()=>{delete _.__boundDepthTexture,delete _.__depthDisposeCallback,P.removeEventListener("dispose",O)};P.addEventListener("dispose",O),_.__depthDisposeCallback=O}_.__boundDepthTexture=P}if(S.depthTexture&&!_.__autoAllocateDepthBuffer)if(L)for(let P=0;P<6;P++)et(_.__webglFramebuffer[P],S,P);else{let P=S.texture.mipmaps;P&&P.length>0?et(_.__webglFramebuffer[0],S,0):et(_.__webglFramebuffer,S,0)}else if(L){_.__webglDepthbuffer=[];for(let P=0;P<6;P++)if(e.bindFramebuffer(s.FRAMEBUFFER,_.__webglFramebuffer[P]),_.__webglDepthbuffer[P]===void 0)_.__webglDepthbuffer[P]=s.createRenderbuffer(),jt(_.__webglDepthbuffer[P],S,!1);else{let O=S.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,$=_.__webglDepthbuffer[P];s.bindRenderbuffer(s.RENDERBUFFER,$),s.framebufferRenderbuffer(s.FRAMEBUFFER,O,s.RENDERBUFFER,$)}}else{let P=S.texture.mipmaps;if(P&&P.length>0?e.bindFramebuffer(s.FRAMEBUFFER,_.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,_.__webglFramebuffer),_.__webglDepthbuffer===void 0)_.__webglDepthbuffer=s.createRenderbuffer(),jt(_.__webglDepthbuffer,S,!1);else{let O=S.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,$=_.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,$),s.framebufferRenderbuffer(s.FRAMEBUFFER,O,s.RENDERBUFFER,$)}}e.bindFramebuffer(s.FRAMEBUFFER,null)}function W(S,_,L){let P=n.get(S);_!==void 0&&Ut(P.__webglFramebuffer,S,S.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),L!==void 0&&X(S)}function Z(S){let _=S.texture,L=n.get(S),P=n.get(_);S.addEventListener("dispose",b);let O=S.textures,$=S.isWebGLCubeRenderTarget===!0,nt=O.length>1;if(nt||(P.__webglTexture===void 0&&(P.__webglTexture=s.createTexture()),P.__version=_.version,a.memory.textures++),$){L.__webglFramebuffer=[];for(let Y=0;Y<6;Y++)if(_.mipmaps&&_.mipmaps.length>0){L.__webglFramebuffer[Y]=[];for(let q=0;q<_.mipmaps.length;q++)L.__webglFramebuffer[Y][q]=s.createFramebuffer()}else L.__webglFramebuffer[Y]=s.createFramebuffer()}else{if(_.mipmaps&&_.mipmaps.length>0){L.__webglFramebuffer=[];for(let Y=0;Y<_.mipmaps.length;Y++)L.__webglFramebuffer[Y]=s.createFramebuffer()}else L.__webglFramebuffer=s.createFramebuffer();if(nt)for(let Y=0,q=O.length;Y<q;Y++){let vt=n.get(O[Y]);vt.__webglTexture===void 0&&(vt.__webglTexture=s.createTexture(),a.memory.textures++)}if(S.samples>0&&z(S)===!1){L.__webglMultisampledFramebuffer=s.createFramebuffer(),L.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,L.__webglMultisampledFramebuffer);for(let Y=0;Y<O.length;Y++){let q=O[Y];L.__webglColorRenderbuffer[Y]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,L.__webglColorRenderbuffer[Y]);let vt=r.convert(q.format,q.colorSpace),It=r.convert(q.type),mt=M(q.internalFormat,vt,It,q.normalized,q.colorSpace,S.isXRRenderTarget===!0),ut=ot(S);s.renderbufferStorageMultisample(s.RENDERBUFFER,ut,mt,S.width,S.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Y,s.RENDERBUFFER,L.__webglColorRenderbuffer[Y])}s.bindRenderbuffer(s.RENDERBUFFER,null),S.depthBuffer&&(L.__webglDepthRenderbuffer=s.createRenderbuffer(),jt(L.__webglDepthRenderbuffer,S,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if($){e.bindTexture(s.TEXTURE_CUBE_MAP,P.__webglTexture),Gt(s.TEXTURE_CUBE_MAP,_);for(let Y=0;Y<6;Y++)if(_.mipmaps&&_.mipmaps.length>0)for(let q=0;q<_.mipmaps.length;q++)Ut(L.__webglFramebuffer[Y][q],S,_,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Y,q);else Ut(L.__webglFramebuffer[Y],S,_,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0);m(_)&&y(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(nt){for(let Y=0,q=O.length;Y<q;Y++){let vt=O[Y],It=n.get(vt),mt=s.TEXTURE_2D;(S.isWebGL3DRenderTarget||S.isWebGLArrayRenderTarget)&&(mt=S.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(mt,It.__webglTexture),Gt(mt,vt),Ut(L.__webglFramebuffer,S,vt,s.COLOR_ATTACHMENT0+Y,mt,0),m(vt)&&y(mt)}e.unbindTexture()}else{let Y=s.TEXTURE_2D;if((S.isWebGL3DRenderTarget||S.isWebGLArrayRenderTarget)&&(Y=S.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(Y,P.__webglTexture),Gt(Y,_),_.mipmaps&&_.mipmaps.length>0)for(let q=0;q<_.mipmaps.length;q++)Ut(L.__webglFramebuffer[q],S,_,s.COLOR_ATTACHMENT0,Y,q);else Ut(L.__webglFramebuffer,S,_,s.COLOR_ATTACHMENT0,Y,0);m(_)&&y(Y),e.unbindTexture()}S.depthBuffer&&X(S)}function H(S){let _=S.textures;for(let L=0,P=_.length;L<P;L++){let O=_[L];if(m(O)){let $=w(S),nt=n.get(O).__webglTexture;e.bindTexture($,nt),y($),e.unbindTexture()}}}let ht=[],dt=[];function it(S){if(S.samples>0){if(z(S)===!1){let _=S.textures,L=S.width,P=S.height,O=s.COLOR_BUFFER_BIT,$=S.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,nt=n.get(S),Y=_.length>1;if(Y)for(let vt=0;vt<_.length;vt++)e.bindFramebuffer(s.FRAMEBUFFER,nt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+vt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,nt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+vt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,nt.__webglMultisampledFramebuffer);let q=S.texture.mipmaps;q&&q.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,nt.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,nt.__webglFramebuffer);for(let vt=0;vt<_.length;vt++){if(S.resolveDepthBuffer&&(S.depthBuffer&&(O|=s.DEPTH_BUFFER_BIT),S.stencilBuffer&&S.resolveStencilBuffer&&(O|=s.STENCIL_BUFFER_BIT)),Y){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,nt.__webglColorRenderbuffer[vt]);let It=n.get(_[vt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,It,0)}s.blitFramebuffer(0,0,L,P,0,0,L,P,O,s.NEAREST),l===!0&&(ht.length=0,dt.length=0,ht.push(s.COLOR_ATTACHMENT0+vt),S.depthBuffer&&S.storeMultisampledDepthBuffer===!1&&(ht.push($),dt.push($),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,dt)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,ht))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),Y)for(let vt=0;vt<_.length;vt++){e.bindFramebuffer(s.FRAMEBUFFER,nt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+vt,s.RENDERBUFFER,nt.__webglColorRenderbuffer[vt]);let It=n.get(_[vt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,nt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+vt,s.TEXTURE_2D,It,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,nt.__webglMultisampledFramebuffer)}else if(S.depthBuffer&&S.storeMultisampledDepthBuffer===!1&&l){let _=S.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[_])}}}function ot(S){return Math.min(i.maxSamples,S.samples)}function z(S){let _=n.get(S);return S.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&_.__useRenderToTexture!==!1}function v(S){let _=a.render.frame;h.get(S)!==_&&(h.set(S,_),S.update())}function D(S,_){let L=S.colorSpace,P=S.format,O=S.type;return S.isCompressedTexture===!0||S.isVideoTexture===!0||L!==zr&&L!==hi&&(oe.getTransfer(L)===de?(P!==ln||O!==gn)&&Nt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Jt("WebGLTextures: Unsupported texture color space:",L)),_}function F(S){return typeof HTMLImageElement<"u"&&S instanceof HTMLImageElement?(c.width=S.naturalWidth||S.width,c.height=S.naturalHeight||S.height):typeof VideoFrame<"u"&&S instanceof VideoFrame?(c.width=S.displayWidth,c.height=S.displayHeight):(c.width=S.width,c.height=S.height),c}this.allocateTextureUnit=j,this.resetTextureUnits=G,this.getTextureUnits=k,this.setTextureUnits=K,this.setTexture2D=gt,this.setTexture2DArray=Q,this.setTexture3D=tt,this.setTextureCube=ct,this.rebindTextures=W,this.setupRenderTarget=Z,this.updateRenderTargetMipmap=H,this.updateMultisampleRenderTarget=it,this.setupDepthRenderbuffer=X,this.setupFrameBufferTexture=Ut,this.useMultisampledRTT=z,this.isReversedDepthBuffer=function(){return e.buffers.depth.getReversed()}}function wg(s,t){function e(n,i=hi){let r,a=oe.getTransfer(i);if(n===gn)return s.UNSIGNED_BYTE;if(n===yl)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Ml)return s.UNSIGNED_SHORT_5_5_5_1;if(n===Pu)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===Lu)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===Ru)return s.BYTE;if(n===Iu)return s.SHORT;if(n===Ks)return s.UNSIGNED_SHORT;if(n===vl)return s.INT;if(n===Pn)return s.UNSIGNED_INT;if(n===on)return s.FLOAT;if(n===kn)return s.HALF_FLOAT;if(n===Du)return s.ALPHA;if(n===Nu)return s.RGB;if(n===ln)return s.RGBA;if(n===Zn)return s.DEPTH_COMPONENT;if(n===Di)return s.DEPTH_STENCIL;if(n===Sl)return s.RED;if(n===Sa)return s.RED_INTEGER;if(n===Ni)return s.RG;if(n===bl)return s.RG_INTEGER;if(n===wl)return s.RGBA_INTEGER;if(n===ba||n===wa||n===Ta||n===Aa)if(a===de)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ba)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===wa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ta)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Aa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ba)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===wa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ta)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Aa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Tl||n===Al||n===El||n===Cl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Tl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Al)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===El)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Cl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Rl||n===Il||n===Pl||n===Ll||n===Dl||n===Ea||n===Nl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Rl||n===Il)return a===de?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Pl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Ll)return r.COMPRESSED_R11_EAC;if(n===Dl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Ea)return r.COMPRESSED_RG11_EAC;if(n===Nl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Ul||n===Fl||n===Ol||n===Bl||n===zl||n===kl||n===Vl||n===Gl||n===Hl||n===Wl||n===Xl||n===ql||n===Yl||n===Zl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Ul)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Fl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ol)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Bl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===zl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===kl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Vl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Gl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Hl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Wl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Xl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ql)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Yl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Zl)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Jl||n===$l||n===Kl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Jl)return a===de?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===$l)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Kl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===jl||n===Ql||n===Ca||n===tc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===jl)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ql)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ca)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===tc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===js?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}var WS=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,XS=`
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

}`,lp=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Jr(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Ne({vertexShader:WS,fragmentShader:XS,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new xe(new Ci(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},cp=class extends bn{constructor(t,e){super();let n=this,i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,f=null,u=null,d=null,p=null,x=typeof XRWebGLBinding<"u",g=new lp,m={},y=e.getContextAttributes(),w=null,M=null,A=[],T=[],R=new bt,b=null,E=null,I=new Re;I.viewport=new ge;let N=new Re;N.viewport=new ge;let B=[I,N],G=new fl,k=null,K=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(lt){let xt=A[lt];return xt===void 0&&(xt=new Ds,A[lt]=xt),xt.getTargetRaySpace()},this.getControllerGrip=function(lt){let xt=A[lt];return xt===void 0&&(xt=new Ds,A[lt]=xt),xt.getGripSpace()},this.getHand=function(lt){let xt=A[lt];return xt===void 0&&(xt=new Ds,A[lt]=xt),xt.getHandSpace()};function j(lt){let xt=T.indexOf(lt.inputSource);if(xt===-1)return;let Tt=A[xt];Tt!==void 0&&(Tt.update(lt.inputSource,lt.frame,c||a),Tt.dispatchEvent({type:lt.type,data:lt.inputSource}))}function at(){i.removeEventListener("select",j),i.removeEventListener("selectstart",j),i.removeEventListener("selectend",j),i.removeEventListener("squeeze",j),i.removeEventListener("squeezestart",j),i.removeEventListener("squeezeend",j),i.removeEventListener("end",at),i.removeEventListener("inputsourceschange",gt);for(let lt=0;lt<A.length;lt++){let xt=T[lt];xt!==null&&(T[lt]=null,A[lt].disconnect(xt))}k=null,K=null,g.reset();for(let lt in m)delete m[lt];if(t.setRenderTarget(w),d=null,u=null,f=null,i=null,M=null,Kt.stop(),n.isPresenting=!1,t.setPixelRatio(b),t.setSize(R.width,R.height,!1),E!==null){let lt=E.camera;lt.fov=E.fov,lt.zoom=E.zoom,lt.updateProjectionMatrix(),E=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(lt){r=lt,n.isPresenting===!0&&Nt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(lt){o=lt,n.isPresenting===!0&&Nt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(lt){c=lt},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return f===null&&x&&(f=new XRWebGLBinding(i,e)),f},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function(lt){if(i=lt,i!==null){if(w=t.getRenderTarget(),i.addEventListener("select",j),i.addEventListener("selectstart",j),i.addEventListener("selectend",j),i.addEventListener("squeeze",j),i.addEventListener("squeezestart",j),i.addEventListener("squeezeend",j),i.addEventListener("end",at),i.addEventListener("inputsourceschange",gt),y.xrCompatible!==!0&&await e.makeXRCompatible(),b=t.getPixelRatio(),t.getSize(R),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let Tt=null,Wt=null,Ut=null;y.depth&&(Ut=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Tt=y.stencil?Di:Zn,Wt=y.stencil?js:Pn);let jt={colorFormat:e.RGBA8,depthFormat:Ut,scaleFactor:r};f=this.getBinding(),u=f.createProjectionLayer(jt),i.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),M=new $e(u.textureWidth,u.textureHeight,{format:ln,type:gn,depthTexture:new Ai(u.textureWidth,u.textureHeight,Wt,void 0,void 0,void 0,void 0,void 0,void 0,Tt),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let Tt={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(i,e,Tt),i.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),M=new $e(d.framebufferWidth,d.framebufferHeight,{format:ln,type:gn,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),Kt.setContext(i),Kt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function gt(lt){for(let xt=0;xt<lt.removed.length;xt++){let Tt=lt.removed[xt],Wt=T.indexOf(Tt);Wt>=0&&(T[Wt]=null,A[Wt].disconnect(Tt))}for(let xt=0;xt<lt.added.length;xt++){let Tt=lt.added[xt],Wt=T.indexOf(Tt);if(Wt===-1){for(let jt=0;jt<A.length;jt++)if(jt>=T.length){T.push(Tt),Wt=jt;break}else if(T[jt]===null){T[jt]=Tt,Wt=jt;break}if(Wt===-1)break}let Ut=A[Wt];Ut&&Ut.connect(Tt)}}let Q=new U,tt=new U;function ct(lt,xt,Tt){Q.setFromMatrixPosition(xt.matrixWorld),tt.setFromMatrixPosition(Tt.matrixWorld);let Wt=Q.distanceTo(tt),Ut=xt.projectionMatrix.elements,jt=Tt.projectionMatrix.elements,et=Ut[14]/(Ut[10]-1),X=Ut[14]/(Ut[10]+1),W=(Ut[9]+1)/Ut[5],Z=(Ut[9]-1)/Ut[5],H=(Ut[8]-1)/Ut[0],ht=(jt[8]+1)/jt[0],dt=et*H,it=et*ht,ot=Wt/(-H+ht),z=ot*-H;if(xt.matrixWorld.decompose(lt.position,lt.quaternion,lt.scale),lt.translateX(z),lt.translateZ(ot),lt.matrixWorld.compose(lt.position,lt.quaternion,lt.scale),lt.matrixWorldInverse.copy(lt.matrixWorld).invert(),Ut[10]===-1)lt.projectionMatrix.copy(xt.projectionMatrix),lt.projectionMatrixInverse.copy(xt.projectionMatrixInverse);else{let v=et+ot,D=X+ot,F=dt-z,S=it+(Wt-z),_=W*X/D*v,L=Z*X/D*v;lt.projectionMatrix.makePerspective(F,S,_,L,v,D),lt.projectionMatrixInverse.copy(lt.projectionMatrix).invert()}}function wt(lt,xt){xt===null?lt.matrixWorld.copy(lt.matrix):lt.matrixWorld.multiplyMatrices(xt.matrixWorld,lt.matrix),lt.matrixWorldInverse.copy(lt.matrixWorld).invert()}this.updateCamera=function(lt){if(i===null)return;let xt=lt.near,Tt=lt.far;g.texture!==null&&(g.depthNear>0&&(xt=g.depthNear),g.depthFar>0&&(Tt=g.depthFar)),G.near=N.near=I.near=xt,G.far=N.far=I.far=Tt,(k!==G.near||K!==G.far)&&(i.updateRenderState({depthNear:G.near,depthFar:G.far}),k=G.near,K=G.far),G.layers.mask=lt.layers.mask|6,I.layers.mask=G.layers.mask&-5,N.layers.mask=G.layers.mask&-3;let Wt=lt.parent,Ut=G.cameras;wt(G,Wt);for(let jt=0;jt<Ut.length;jt++)wt(Ut[jt],Wt);Ut.length===2?ct(G,I,N):G.projectionMatrix.copy(I.projectionMatrix),E===null&&lt.isPerspectiveCamera&&(E={camera:lt,fov:lt.fov,zoom:lt.zoom}),Mt(lt,G,Wt)};function Mt(lt,xt,Tt){Tt===null?lt.matrix.copy(xt.matrixWorld):(lt.matrix.copy(Tt.matrixWorld),lt.matrix.invert(),lt.matrix.multiply(xt.matrixWorld)),lt.matrix.decompose(lt.position,lt.quaternion,lt.scale),lt.updateMatrixWorld(!0),lt.projectionMatrix.copy(xt.projectionMatrix),lt.projectionMatrixInverse.copy(xt.projectionMatrixInverse),lt.isPerspectiveCamera&&(lt.fov=Rs*2*Math.atan(1/lt.projectionMatrix.elements[5]),lt.zoom=1)}this.getCamera=function(){return G},this.getFoveation=function(){if(!(u===null&&d===null))return l},this.setFoveation=function(lt){l=lt,u!==null&&(u.fixedFoveation=lt),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=lt)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(G)},this.getCameraTexture=function(lt){return m[lt]};let _t=null;function Gt(lt,xt){if(h=xt.getViewerPose(c||a),p=xt,h!==null){let Tt=h.views;d!==null&&(t.setRenderTargetFramebuffer(M,d.framebuffer),t.setRenderTarget(M));let Wt=!1;Tt.length!==G.cameras.length&&(G.cameras.length=0,Wt=!0);for(let X=0;X<Tt.length;X++){let W=Tt[X],Z=null;if(d!==null)Z=d.getViewport(W);else{let ht=f.getViewSubImage(u,W);Z=ht.viewport,X===0&&(t.setRenderTargetTextures(M,ht.colorTexture,ht.depthStencilTexture),t.setRenderTarget(M))}let H=B[X];H===void 0&&(H=new Re,H.layers.enable(X),H.viewport=new ge,B[X]=H),H.matrix.fromArray(W.transform.matrix),H.matrix.decompose(H.position,H.quaternion,H.scale),H.projectionMatrix.fromArray(W.projectionMatrix),H.projectionMatrixInverse.copy(H.projectionMatrix).invert(),H.viewport.set(Z.x,Z.y,Z.width,Z.height),X===0&&(G.matrix.copy(H.matrix),G.matrix.decompose(G.position,G.quaternion,G.scale)),Wt===!0&&G.cameras.push(H)}let Ut=i.enabledFeatures;if(Ut&&Ut.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&x){f=n.getBinding();let X=f.getDepthInformation(Tt[0]);X&&X.isValid&&X.texture&&g.init(X,i.renderState)}if(Ut&&Ut.includes("camera-access")&&x){t.state.unbindTexture(),f=n.getBinding();for(let X=0;X<Tt.length;X++){let W=Tt[X].camera;if(W){let Z=m[W];Z||(Z=new Jr,m[W]=Z);let H=f.getCameraImage(W);Z.sourceTexture=H}}}}for(let Tt=0;Tt<A.length;Tt++){let Wt=T[Tt],Ut=A[Tt];Wt!==null&&Ut!==void 0&&Ut.update(Wt,xt,c||a)}_t&&_t(lt,xt),xt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:xt}),p=null}let Kt=new _g;Kt.setAnimationLoop(Gt),this.setAnimationLoop=function(lt){_t=lt},this.dispose=function(){}}},qS=new ee,Tg=new ie;Tg.set(-1,0,0,0,1,0,0,0,1);function YS(s,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,Wd(s)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function i(g,m,y,w,M){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(g,m):m.isMeshLambertMaterial?(r(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(g,m),f(g,m)):m.isMeshPhongMaterial?(r(g,m),h(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(g,m),u(g,m),m.isMeshPhysicalMaterial&&d(g,m,M)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),x(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,y,w):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===qe&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===qe&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let y=t.get(m),w=y.envMap,M=y.envMapRotation;w&&(g.envMap.value=w,g.envMapRotation.value.setFromMatrix4(qS.makeRotationFromEuler(M)).transpose(),w.isCubeTexture&&w.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Tg),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,y,w){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*y,g.scale.value=w*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function f(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function u(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function d(g,m,y){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===qe&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function x(g,m){let y=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function ZS(s,t,e,n){let i={},r={},a=[],o=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(M,A){let T=A.program;n.uniformBlockBinding(M,T)}function c(M,A){let T=i[M.id];T===void 0&&(g(M),T=h(M),i[M.id]=T,M.addEventListener("dispose",y));let R=A.program;n.updateUBOMapping(M,R);let b=t.render.frame;r[M.id]!==b&&(u(M),r[M.id]=b)}function h(M){let A=f();M.__bindingPointIndex=A;let T=s.createBuffer(),R=M.__size,b=M.usage;return s.bindBuffer(s.UNIFORM_BUFFER,T),s.bufferData(s.UNIFORM_BUFFER,R,b),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,A,T),T}function f(){for(let M=0;M<o;M++)if(a.indexOf(M)===-1)return a.push(M),M;return Jt("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(M){let A=i[M.id],T=M.uniforms,R=M.__cache;s.bindBuffer(s.UNIFORM_BUFFER,A);for(let b=0,E=T.length;b<E;b++){let I=T[b];if(Array.isArray(I))for(let N=0,B=I.length;N<B;N++)d(I[N],b,N,R);else d(I,b,0,R)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function d(M,A,T,R){if(x(M,A,T,R)===!0){let b=M.__offset,E=M.value;if(Array.isArray(E)){let I=0;for(let N=0;N<E.length;N++){let B=E[N],G=m(B);p(B,M.__data,I),typeof B!="number"&&typeof B!="boolean"&&!B.isMatrix3&&!ArrayBuffer.isView(B)&&(I+=G.storage/Float32Array.BYTES_PER_ELEMENT)}}else p(E,M.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,b,M.__data)}}function p(M,A,T){typeof M=="number"||typeof M=="boolean"?A[0]=M:M.isMatrix3?(A[0]=M.elements[0],A[1]=M.elements[1],A[2]=M.elements[2],A[3]=0,A[4]=M.elements[3],A[5]=M.elements[4],A[6]=M.elements[5],A[7]=0,A[8]=M.elements[6],A[9]=M.elements[7],A[10]=M.elements[8],A[11]=0):ArrayBuffer.isView(M)?A.set(new M.constructor(M.buffer,M.byteOffset,A.length)):M.toArray(A,T)}function x(M,A,T,R){let b=M.value,E=A+"_"+T;if(R[E]===void 0)return typeof b=="number"||typeof b=="boolean"?R[E]=b:ArrayBuffer.isView(b)?R[E]=b.slice():R[E]=b.clone(),!0;{let I=R[E];if(typeof b=="number"||typeof b=="boolean"){if(I!==b)return R[E]=b,!0}else{if(ArrayBuffer.isView(b))return!0;if(I.equals(b)===!1)return I.copy(b),!0}}return!1}function g(M){let A=M.uniforms,T=0,R=16;for(let E=0,I=A.length;E<I;E++){let N=Array.isArray(A[E])?A[E]:[A[E]];for(let B=0,G=N.length;B<G;B++){let k=N[B],K=Array.isArray(k.value)?k.value:[k.value];for(let j=0,at=K.length;j<at;j++){let gt=K[j],Q=m(gt),tt=T%R,ct=tt%Q.boundary,wt=tt+ct;T+=ct,wt!==0&&R-wt<Q.storage&&(T+=R-wt),k.__data=new Float32Array(Q.storage/Float32Array.BYTES_PER_ELEMENT),k.__offset=T,T+=Q.storage}}}let b=T%R;return b>0&&(T+=R-b),M.__size=T,M.__cache={},this}function m(M){let A={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(A.boundary=4,A.storage=4):M.isVector2?(A.boundary=8,A.storage=8):M.isVector3||M.isColor?(A.boundary=16,A.storage=12):M.isVector4?(A.boundary=16,A.storage=16):M.isMatrix3?(A.boundary=48,A.storage=48):M.isMatrix4?(A.boundary=64,A.storage=64):M.isTexture?Nt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(A.boundary=16,A.storage=M.byteLength):Nt("WebGLRenderer: Unsupported uniform value type.",M),A}function y(M){let A=M.target;A.removeEventListener("dispose",y);let T=a.indexOf(A.__bindingPointIndex);a.splice(T,1),s.deleteBuffer(i[A.id]),delete i[A.id],delete r[A.id]}function w(){for(let M in i)s.deleteBuffer(i[M]);a=[],i={},r={}}return{bind:l,update:c,dispose:w}}var JS=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ui=null;function $S(){return ui===null&&(ui=new Je(JS,16,16,Ni,kn),ui.name="DFG_LUT",ui.minFilter=Me,ui.magFilter=Me,ui.wrapS=pn,ui.wrapT=pn,ui.generateMipmaps=!1,ui.needsUpdate=!0),ui}var hc=class{constructor(t={}){let{canvas:e=Vd(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:u=!1,outputBufferType:d=gn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let x=d,g=new Set([wl,bl,Sa]),m=new Set([gn,Pn,Ks,js,yl,Ml]),y=new Uint32Array(4),w=new Int32Array(4),M=new U,A=null,T=null,R=[],b=[],E=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=zn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let I=this,N=!1,B=null,G=null,k=null,K=null;this._outputColorSpace=Ze;let j=0,at=0,gt=null,Q=-1,tt=null,ct=new ge,wt=new ge,Mt=null,_t=new Pt(0),Gt=0,Kt=e.width,lt=e.height,xt=1,Tt=null,Wt=null,Ut=new ge(0,0,Kt,lt),jt=new ge(0,0,Kt,lt),et=!1,X=new ai,W=!1,Z=!1,H=new ee,ht=new U,dt=new ge,it={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ot=!1;function z(){return gt===null?xt:1}let v=n;function D(C,J){return e.getContext(C,J)}let F,S,_,L,P,O,$,nt,Y,q,vt,It,mt,ut,St,Ct,Dt,V,At,pt,Rt,Lt,yt;try{let C={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"186"}`),e.addEventListener("webglcontextlost",be,!1),e.addEventListener("webglcontextrestored",ce,!1),e.addEventListener("webglcontextcreationerror",vn,!1),v===null){let J="webgl2";if(v=D(J,C),v===null)throw D(J)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Zt()}catch(C){throw e.removeEventListener("webglcontextlost",be,!1),e.removeEventListener("webglcontextrestored",ce,!1),e.removeEventListener("webglcontextcreationerror",vn,!1),Jt("WebGLRenderer: "+C.message),C}function Zt(){F=new sM(v),F.init(),Rt=new wg(v,F),S=new Zy(v,F,t,Rt),_=new GS(v,F),S.reversedDepthBuffer&&u&&_.buffers.depth.setReversed(!0),G=v.createFramebuffer(),k=v.createFramebuffer(),K=v.createFramebuffer(),L=new oM(v),P=new CS,O=new HS(v,F,_,P,S,Rt,L),$=new iM(I),nt=new cv(v),Lt=new qy(v,nt),Y=new rM(v,nt,L,Lt),q=new cM(v,Y,nt,Lt,L),V=new lM(v,S,O),St=new Jy(P),vt=new ES(I,$,F,S,Lt,St),It=new YS(I,P),mt=new IS,ut=new FS(F),Dt=new Xy(I,$,_,q,p,l),Ct=new VS(I,q,S),yt=new ZS(v,L,S,_),At=new Yy(v,F,L),pt=new aM(v,F,L),L.programs=vt.programs,I.capabilities=S,I.extensions=F,I.properties=P,I.renderLists=mt,I.shadowMap=Ct,I.state=_,I.info=L}x!==gn&&(E=new uM(x,e.width,e.height,o,i,r));let Xt=new cp(I,v);this.xr=Xt,this.getContext=function(){return v},this.getContextAttributes=function(){return v.getContextAttributes()},this.forceContextLoss=function(){let C=F.get("WEBGL_lose_context");C&&C.loseContext()},this.forceContextRestore=function(){let C=F.get("WEBGL_lose_context");C&&C.restoreContext()},this.getPixelRatio=function(){return xt},this.setPixelRatio=function(C){C!==void 0&&(xt=C,this.setSize(Kt,lt,!1))},this.getSize=function(C){return C.set(Kt,lt)},this.setSize=function(C,J,ft=!0){if(Xt.isPresenting){Nt("WebGLRenderer: Can't change size while VR device is presenting.");return}Kt=C,lt=J,e.width=Math.floor(C*xt),e.height=Math.floor(J*xt),ft===!0&&(e.style.width=C+"px",e.style.height=J+"px"),E!==null&&E.setSize(e.width,e.height),this.setViewport(0,0,C,J)},this.getDrawingBufferSize=function(C){return C.set(Kt*xt,lt*xt).floor()},this.setDrawingBufferSize=function(C,J,ft){Kt=C,lt=J,xt=ft,e.width=Math.floor(C*ft),e.height=Math.floor(J*ft),this.setViewport(0,0,C,J)},this.setEffects=function(C){if(x===gn){Jt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(C){for(let J=0;J<C.length;J++)if(C[J].isOutputPass===!0){Nt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}E.setEffects(C||[])},this.getCurrentViewport=function(C){return C.copy(ct)},this.getViewport=function(C){return C.copy(Ut)},this.setViewport=function(C,J,ft,st){C.isVector4?Ut.set(C.x,C.y,C.z,C.w):Ut.set(C,J,ft,st),_.viewport(ct.copy(Ut).multiplyScalar(xt).round())},this.getScissor=function(C){return C.copy(jt)},this.setScissor=function(C,J,ft,st){C.isVector4?jt.set(C.x,C.y,C.z,C.w):jt.set(C,J,ft,st),_.scissor(wt.copy(jt).multiplyScalar(xt).round())},this.getScissorTest=function(){return et},this.setScissorTest=function(C){_.setScissorTest(et=C)},this.setOpaqueSort=function(C){Tt=C},this.setTransparentSort=function(C){Wt=C},this.getClearColor=function(C){return C.copy(Dt.getClearColor())},this.setClearColor=function(){Dt.setClearColor(...arguments)},this.getClearAlpha=function(){return Dt.getClearAlpha()},this.setClearAlpha=function(){Dt.setClearAlpha(...arguments)},this.clear=function(C=!0,J=!0,ft=!0){let st=0;if(C){let rt=!1;if(gt!==null){let kt=gt.texture.format;rt=g.has(kt)}if(rt){let kt=gt.texture.type,Ht=m.has(kt),Bt=Dt.getClearColor(),qt=Dt.getClearAlpha(),$t=Bt.r,ae=Bt.g,le=Bt.b;Ht?(y[0]=$t,y[1]=ae,y[2]=le,y[3]=qt,v.clearBufferuiv(v.COLOR,0,y)):(w[0]=$t,w[1]=ae,w[2]=le,w[3]=qt,v.clearBufferiv(v.COLOR,0,w))}else st|=v.COLOR_BUFFER_BIT}J&&(st|=v.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),ft&&(st|=v.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),st!==0&&v.clear(st)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(C){C.setRenderer(this),B=C},this.dispose=function(){e.removeEventListener("webglcontextlost",be,!1),e.removeEventListener("webglcontextrestored",ce,!1),e.removeEventListener("webglcontextcreationerror",vn,!1),Dt.dispose(),mt.dispose(),ut.dispose(),P.dispose(),$.dispose(),q.dispose(),Lt.dispose(),yt.dispose(),vt.dispose(),Xt.dispose(),Xt.removeEventListener("sessionstart",pp),Xt.removeEventListener("sessionend",mp),ps.stop()};function be(C){C.preventDefault(),Gr("WebGLRenderer: Context Lost."),N=!0}function ce(){Gr("WebGLRenderer: Context Restored."),N=!1;let C=L.autoReset,J=Ct.enabled,ft=Ct.autoUpdate,st=Ct.needsUpdate,rt=Ct.type;Zt(),L.autoReset=C,Ct.enabled=J,Ct.autoUpdate=ft,Ct.needsUpdate=st,Ct.type=rt}function vn(C){Jt("WebGLRenderer: A WebGL context could not be created. Reason: ",C.statusMessage)}function hn(C){let J=C.target;J.removeEventListener("dispose",hn),cr(J)}function cr(C){sx(C),P.remove(C)}function sx(C){let J=P.get(C).programs;J!==void 0&&(J.forEach(function(ft){vt.releaseProgram(ft)}),C.isShaderMaterial&&vt.releaseShaderCache(C))}this.renderBufferDirect=function(C,J,ft,st,rt,kt){J===null&&(J=it);let Ht=rt.isMesh&&rt.matrixWorld.determinantAffine()<0,Bt=ox(C,J,ft,st,rt);_.setMaterial(st,Ht);let qt=ft.index,$t=1;if(st.wireframe===!0){if(qt=Y.getWireframeAttribute(ft),qt===void 0)return;$t=2}let ae=ft.drawRange,le=ft.attributes.position,Yt=ae.start*$t,pe=(ae.start+ae.count)*$t;kt!==null&&(Yt=Math.max(Yt,kt.start*$t),pe=Math.min(pe,(kt.start+kt.count)*$t)),qt!==null?(Yt=Math.max(Yt,0),pe=Math.min(pe,qt.count)):le!=null&&(Yt=Math.max(Yt,0),pe=Math.min(pe,le.count));let Ue=pe-Yt;if(Ue<0||Ue===1/0)return;Lt.setup(rt,st,Bt,ft,qt);let Ae,we=At;if(qt!==null&&(Ae=nt.get(qt),we=pt,we.setIndex(Ae)),rt.isMesh)st.wireframe===!0?(_.setLineWidth(st.wireframeLinewidth*z()),we.setMode(v.LINES)):we.setMode(v.TRIANGLES);else if(rt.isLine){let nn=st.linewidth;nn===void 0&&(nn=1),_.setLineWidth(nn*z()),rt.isLineSegments?we.setMode(v.LINES):rt.isLineLoop?we.setMode(v.LINE_LOOP):we.setMode(v.LINE_STRIP)}else rt.isPoints?we.setMode(v.POINTS):rt.isSprite&&we.setMode(v.TRIANGLES);if(rt.isBatchedMesh)if(F.get("WEBGL_multi_draw"))we.renderMultiDraw(rt._multiDrawStarts,rt._multiDrawCounts,rt._multiDrawCount);else{let nn=rt._multiDrawStarts,Vt=rt._multiDrawCounts,un=rt._multiDrawCount,ue=qt?nt.get(qt).bytesPerElement:1,Ln=P.get(st).currentProgram.getUniforms();for(let ii=0;ii<un;ii++)Ln.setValue(v,"_gl_DrawID",ii),we.render(nn[ii]/ue,Vt[ii])}else if(rt.isInstancedMesh)we.renderInstances(Yt,Ue,rt.count);else if(ft.isInstancedBufferGeometry){let nn=ft._maxInstanceCount!==void 0?ft._maxInstanceCount:1/0,Vt=Math.min(ft.instanceCount,nn);we.renderInstances(Yt,Ue,Vt)}else we.render(Yt,Ue)};function dp(C,J,ft,st){B!==null&&C.isNodeMaterial&&B.setObject(st,C),W===!0&&St.setState(C,ft,!1),C.transparent===!0&&C.side===je&&C.forceSinglePass===!1?(C.side=qe,C.needsUpdate=!0,gc(C,J,st),C.side=jn,C.needsUpdate=!0,gc(C,J,st),C.side=je):gc(C,J,st)}this.compile=function(C,J,ft=null){ft===null&&(ft=C),B!==null&&B.renderStart(C,J,ft),T=ut.get(ft),T.init(J),b.push(T),ft.traverseVisible(function(rt){rt.isLight&&rt.layers.test(J.layers)&&(T.pushLight(rt),rt.castShadow&&T.pushShadow(rt))}),C!==ft&&C.traverseVisible(function(rt){rt.isLight&&rt.layers.test(J.layers)&&(T.pushLight(rt),rt.castShadow&&T.pushShadow(rt))}),T.setupLights(),B!==null&&B.updateLights(T.state.lightsArray),Z=this.localClippingEnabled,W=St.init(this.clippingPlanes,Z),W===!0&&St.setGlobalState(this.clippingPlanes,J),B!==null&&Ct.render(T.state.shadowsArray,ft,J);let st=new Set;return C.traverse(function(rt){if(!(rt.isMesh||rt.isPoints||rt.isLine||rt.isSprite))return;let kt=rt.material;if(kt)if(Array.isArray(kt))for(let Ht=0;Ht<kt.length;Ht++){let Bt=kt[Ht];dp(Bt,ft,J,rt),st.add(Bt)}else dp(kt,ft,J,rt),st.add(kt)}),T=b.pop(),B!==null&&B.renderEnd(),st},this.compileAsync=function(C,J,ft=null){let st=this.compile(C,J,ft);return new Promise(rt=>{function kt(){if(st.forEach(function(Ht){let qt=P.get(Ht).currentProgram;(qt===void 0||qt.isReady())&&st.delete(Ht)}),st.size===0){rt(C);return}setTimeout(kt,10)}F.get("KHR_parallel_shader_compile")!==null?kt():setTimeout(kt,10)})};let of=null;function rx(C){of&&of(C)}function pp(){ps.stop()}function mp(){ps.start()}let ps=new _g;ps.setAnimationLoop(rx),typeof self<"u"&&ps.setContext(self),this.setAnimationLoop=function(C){of=C,Xt.setAnimationLoop(C),C===null?ps.stop():ps.start()},Xt.addEventListener("sessionstart",pp),Xt.addEventListener("sessionend",mp),this.render=function(C,J){if(J!==void 0&&J.isCamera!==!0){Jt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;B!==null&&B.renderStart(C,J);let ft=Xt.enabled===!0&&Xt.isPresenting===!0,st=E!==null&&(gt===null||ft)&&E.begin(I,gt);if(C.matrixWorldAutoUpdate===!0&&C.updateMatrixWorld(),J.parent===null&&J.matrixWorldAutoUpdate===!0&&J.updateMatrixWorld(),Xt.enabled===!0&&Xt.isPresenting===!0&&(E===null||E.isCompositing()===!1)&&(Xt.cameraAutoUpdate===!0&&Xt.updateCamera(J),J=Xt.getCamera()),C.isScene===!0&&C.onBeforeRender(I,C,J,gt),T=ut.get(C,b.length),T.init(J),T.state.textureUnits=O.getTextureUnits(),b.push(T),H.multiplyMatrices(J.projectionMatrix,J.matrixWorldInverse),X.setFromProjectionMatrix(H,Sn,J.reversedDepth),Z=this.localClippingEnabled,W=St.init(this.clippingPlanes,Z),A=mt.get(C,R.length),A.init(),R.push(A),Xt.enabled===!0&&Xt.isPresenting===!0){let Ht=I.xr.getDepthSensingMesh();Ht!==null&&lf(Ht,J,-1/0,I.sortObjects)}lf(C,J,0,I.sortObjects),A.finish(),B!==null&&B.updateLights(T.state.lightsArray),I.sortObjects===!0&&A.sort(Tt,Wt),ot=Xt.enabled===!1||Xt.isPresenting===!1||Xt.hasDepthSensing()===!1,ot&&Dt.addToRenderList(A,C),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),W===!0&&St.beginShadows();let rt=T.state.shadowsArray;if(Ct.render(rt,C,J),W===!0&&St.endShadows(),(st&&E.hasRenderPass())===!1){let Ht=A.opaque,Bt=A.transmissive;if(T.setupLights(),J.isArrayCamera){let qt=J.cameras;if(Bt.length>0)for(let $t=0,ae=qt.length;$t<ae;$t++){let le=qt[$t];xp(Ht,Bt,C,le)}ot&&Dt.render(C);for(let $t=0,ae=qt.length;$t<ae;$t++){let le=qt[$t];gp(A,C,le,le.viewport)}}else Bt.length>0&&xp(Ht,Bt,C,J),ot&&Dt.render(C),gp(A,C,J)}gt!==null&&at===0&&(O.updateMultisampleRenderTarget(gt),O.updateRenderTargetMipmap(gt)),st&&E.end(I),C.isScene===!0&&C.onAfterRender(I,C,J),Lt.resetDefaultState(),Q=-1,tt=null,b.pop(),b.length>0?(T=b[b.length-1],O.setTextureUnits(T.state.textureUnits),W===!0&&St.setGlobalState(I.clippingPlanes,T.state.camera)):T=null,R.pop(),R.length>0?A=R[R.length-1]:A=null,B!==null&&B.renderEnd()};function lf(C,J,ft,st){if(C.visible===!1)return;if(C.layers.test(J.layers)){if(C.isGroup)ft=C.renderOrder;else if(C.isLOD)C.autoUpdate===!0&&C.update(J);else if(C.isLightProbeGrid)T.pushLightProbeGrid(C);else if(C.isLight)T.pushLight(C),C.castShadow&&T.pushShadow(C);else if(C.isSprite){if(!C.frustumCulled||C.intersectsFrustum(X)){st&&dt.setFromMatrixPosition(C.matrixWorld).applyMatrix4(H);let Ht=q.update(C),Bt=C.material;Bt.visible&&A.push(C,Ht,Bt,ft,dt.z,null,J)}}else if((C.isMesh||C.isLine||C.isPoints)&&(!C.frustumCulled||C.intersectsFrustum(X))){let Ht=q.update(C),Bt=C.material;if(st&&(C.boundingSphere!==void 0?(C.boundingSphere===null&&C.computeBoundingSphere(),dt.copy(C.boundingSphere.center)):(Ht.boundingSphere===null&&Ht.computeBoundingSphere(),dt.copy(Ht.boundingSphere.center)),dt.applyMatrix4(C.matrixWorld).applyMatrix4(H)),Array.isArray(Bt)){let qt=Ht.groups;for(let $t=0,ae=qt.length;$t<ae;$t++){let le=qt[$t],Yt=Bt[le.materialIndex];Yt&&Yt.visible&&A.push(C,Ht,Yt,ft,dt.z,le,J)}}else Bt.visible&&A.push(C,Ht,Bt,ft,dt.z,null,J)}}let kt=C.children;for(let Ht=0,Bt=kt.length;Ht<Bt;Ht++)lf(kt[Ht],J,ft,st)}function gp(C,J,ft,st){let{opaque:rt,transmissive:kt,transparent:Ht}=C;T.setupLightsView(ft),W===!0&&St.setGlobalState(I.clippingPlanes,ft),st&&_.viewport(ct.copy(st)),rt.length>0&&mc(rt,J,ft),kt.length>0&&mc(kt,J,ft),Ht.length>0&&mc(Ht,J,ft),_.buffers.depth.setTest(!0),_.buffers.depth.setMask(!0),_.buffers.color.setMask(!0),_.setPolygonOffset(!1)}function xp(C,J,ft,st){if((ft.isScene===!0?ft.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[st.id]===void 0){let Yt=F.has("EXT_color_buffer_half_float")||F.has("EXT_color_buffer_float");T.state.transmissionRenderTarget[st.id]=new $e(1,1,{generateMipmaps:!0,type:Yt?kn:gn,minFilter:ei,samples:Math.max(4,S.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:oe.workingColorSpace})}let kt=T.state.transmissionRenderTarget[st.id],Ht=st.viewport||ct;kt.setSize(Ht.z*I.transmissionResolutionScale,Ht.w*I.transmissionResolutionScale);let Bt=I.getRenderTarget(),qt=I.getActiveCubeFace(),$t=I.getActiveMipmapLevel();I.setRenderTarget(kt),I.getClearColor(_t),Gt=I.getClearAlpha(),Gt<1&&I.setClearColor(16777215,.5),I.clear(),ot&&Dt.render(ft);let ae=I.toneMapping;I.toneMapping=zn;let le=st.viewport;if(st.viewport!==void 0&&(st.viewport=void 0),T.setupLightsView(st),W===!0&&St.setGlobalState(I.clippingPlanes,st),mc(C,ft,st),O.updateMultisampleRenderTarget(kt),O.updateRenderTargetMipmap(kt),F.has("WEBGL_multisampled_render_to_texture")===!1){let Yt=!1;for(let pe=0,Ue=J.length;pe<Ue;pe++){let Ae=J[pe],{object:we,geometry:nn,material:Vt,group:un}=Ae;if(Vt.side===je&&we.layers.test(st.layers)){let ue=Vt.side;Vt.side=qe,Vt.needsUpdate=!0,_p(we,ft,st,nn,Vt,un),Vt.side=ue,Vt.needsUpdate=!0,Yt=!0}}Yt===!0&&(O.updateMultisampleRenderTarget(kt),O.updateRenderTargetMipmap(kt))}I.setRenderTarget(Bt,qt,$t),I.setClearColor(_t,Gt),le!==void 0&&(st.viewport=le),I.toneMapping=ae}function mc(C,J,ft){let st=J.isScene===!0?J.overrideMaterial:null;for(let rt=0,kt=C.length;rt<kt;rt++){let Ht=C[rt],{object:Bt,geometry:qt,group:$t}=Ht,ae=Ht.material;ae.allowOverride===!0&&st!==null&&(ae=st),Bt.layers.test(ft.layers)&&_p(Bt,J,ft,qt,ae,$t)}}function _p(C,J,ft,st,rt,kt){B!==null&&rt.isNodeMaterial&&B.setObject(C,rt),C.onBeforeRender(I,J,ft,st,rt,kt),C.modelViewMatrix.multiplyMatrices(ft.matrixWorldInverse,C.matrixWorld),C.normalMatrix.getNormalMatrix(C.modelViewMatrix),rt.onBeforeRender(I,J,ft,st,C,kt),rt.transparent===!0&&rt.side===je&&rt.forceSinglePass===!1?(rt.side=qe,rt.needsUpdate=!0,I.renderBufferDirect(ft,J,st,rt,C,kt),rt.side=jn,rt.needsUpdate=!0,I.renderBufferDirect(ft,J,st,rt,C,kt),rt.side=je):I.renderBufferDirect(ft,J,st,rt,C,kt),C.onAfterRender(I,J,ft,st,rt,kt)}function gc(C,J,ft){J.isScene!==!0&&(J=it);let st=P.get(C),rt=T.state.lights,kt=T.state.shadowsArray,Ht=rt.state.version,Bt=vt.getParameters(C,rt.state,kt,J,ft,T.state.lightProbeGridArray),qt=vt.getProgramCacheKey(Bt),$t=st.programs;st.environment=C.isMeshStandardMaterial||C.isMeshLambertMaterial||C.isMeshPhongMaterial?J.environment:null,st.fog=J.fog;let ae=C.isMeshStandardMaterial||C.isMeshLambertMaterial&&!C.envMap||C.isMeshPhongMaterial&&!C.envMap;st.envMap=$.get(C.envMap||st.environment,ae),st.envMapRotation=st.environment!==null&&C.envMap===null?J.environmentRotation:C.envMapRotation,$t===void 0&&(C.addEventListener("dispose",hn),$t=new Map,st.programs=$t);let le=$t.get(qt);if(le!==void 0){if(st.currentProgram===le&&st.lightsStateVersion===Ht)return yp(C,Bt),le}else Bt.uniforms=vt.getUniforms(C),B!==null&&C.isNodeMaterial&&B.build(C,ft,Bt),C.onBeforeCompile(Bt,I),le=vt.acquireProgram(Bt,qt),$t.set(qt,le),st.uniforms=Bt.uniforms;let Yt=st.uniforms;return(!C.isShaderMaterial&&!C.isRawShaderMaterial||C.clipping===!0)&&(Yt.clippingPlanes=St.uniform),yp(C,Bt),st.needsLights=cx(C),st.lightsStateVersion=Ht,st.needsLights&&(Yt.ambientLightColor.value=rt.state.ambient,Yt.lightProbe.value=rt.state.probe,Yt.sunLights.value=rt.state.sun,Yt.sunLightShadows.value=rt.state.sunShadow,Yt.directionalLights.value=rt.state.directional,Yt.directionalLightShadows.value=rt.state.directionalShadow,Yt.spotLights.value=rt.state.spot,Yt.spotLightShadows.value=rt.state.spotShadow,Yt.rectAreaLights.value=rt.state.rectArea,Yt.ltc_1.value=rt.state.rectAreaLTC1,Yt.ltc_2.value=rt.state.rectAreaLTC2,Yt.pointLights.value=rt.state.point,Yt.pointLightShadows.value=rt.state.pointShadow,Yt.hemisphereLights.value=rt.state.hemi,Yt.sunShadowMatrix.value=rt.state.sunShadowMatrix,Yt.sunShadowCascade.value=rt.state.sunShadowCascade,Yt.directionalShadowMatrix.value=rt.state.directionalShadowMatrix,Yt.spotLightMatrix.value=rt.state.spotLightMatrix,Yt.spotLightMap.value=rt.state.spotLightMap,Yt.pointShadowMatrix.value=rt.state.pointShadowMatrix),st.lightProbeGrid=T.state.lightProbeGridArray.length>0,st.currentProgram=le,st.uniformsList=null,le}function vp(C){if(C.uniformsList===null){let J=C.currentProgram.getUniforms();C.uniformsList=Pa.seqWithValue(J.seq,C.uniforms)}return C.uniformsList}function yp(C,J){let ft=P.get(C);ft.outputColorSpace=J.outputColorSpace,ft.batching=J.batching,ft.batchingColor=J.batchingColor,ft.instancing=J.instancing,ft.instancingColor=J.instancingColor,ft.instancingMorph=J.instancingMorph,ft.skinning=J.skinning,ft.morphTargets=J.morphTargets,ft.morphNormals=J.morphNormals,ft.morphColors=J.morphColors,ft.morphTargetsCount=J.morphTargetsCount,ft.numClippingPlanes=J.numClippingPlanes,ft.numIntersection=J.numClipIntersection,ft.vertexAlphas=J.vertexAlphas,ft.vertexTangents=J.vertexTangents,ft.toneMapping=J.toneMapping}function ax(C,J){if(C.length===0)return null;if(C.length===1)return C[0].texture!==null?C[0]:null;M.setFromMatrixPosition(J.matrixWorld);for(let ft=0,st=C.length;ft<st;ft++){let rt=C[ft];if(rt.texture!==null&&rt.boundingBox.containsPoint(M))return rt}return null}function ox(C,J,ft,st,rt){J.isScene!==!0&&(J=it),O.resetTextureUnits();let kt=J.fog,Ht=st.isMeshStandardMaterial||st.isMeshLambertMaterial||st.isMeshPhongMaterial?J.environment:null,Bt=gt===null?I.outputColorSpace:gt.isXRRenderTarget===!0?gt.texture.colorSpace:oe.workingColorSpace,qt=st.isMeshStandardMaterial||st.isMeshLambertMaterial&&!st.envMap||st.isMeshPhongMaterial&&!st.envMap,$t=$.get(st.envMap||Ht,qt),ae=st.vertexColors===!0&&!!ft.attributes.color&&ft.attributes.color.itemSize===4,le=!!ft.attributes.tangent&&(!!st.normalMap||st.anisotropy>0),Yt=!!ft.morphAttributes.position,pe=!!ft.morphAttributes.normal,Ue=!!ft.morphAttributes.color,Ae=zn;st.toneMapped&&(gt===null||gt.isXRRenderTarget===!0)&&(Ae=I.toneMapping);let we=ft.morphAttributes.position||ft.morphAttributes.normal||ft.morphAttributes.color,nn=we!==void 0?we.length:0,Vt=P.get(st),un=T.state.lights;if(W===!0&&(Z===!0||C!==tt)){let Te=C===tt&&st.id===Q;St.setState(st,C,Te)}let ue=!1;st.version===Vt.__version?(Vt.needsLights&&Vt.lightsStateVersion!==un.state.version||Vt.outputColorSpace!==Bt||rt.isBatchedMesh&&Vt.batching===!1||!rt.isBatchedMesh&&Vt.batching===!0||rt.isBatchedMesh&&Vt.batchingColor===!0&&rt._colorsTexture===null||rt.isBatchedMesh&&Vt.batchingColor===!1&&rt._colorsTexture!==null||rt.isInstancedMesh&&Vt.instancing===!1||!rt.isInstancedMesh&&Vt.instancing===!0||rt.isSkinnedMesh&&Vt.skinning===!1||!rt.isSkinnedMesh&&Vt.skinning===!0||rt.isInstancedMesh&&Vt.instancingColor===!0&&rt.instanceColor===null||rt.isInstancedMesh&&Vt.instancingColor===!1&&rt.instanceColor!==null||rt.isInstancedMesh&&Vt.instancingMorph===!0&&rt.morphTexture===null||rt.isInstancedMesh&&Vt.instancingMorph===!1&&rt.morphTexture!==null||Vt.envMap!==$t||st.fog===!0&&Vt.fog!==kt||Vt.numClippingPlanes!==void 0&&(Vt.numClippingPlanes!==St.numPlanes||Vt.numIntersection!==St.numIntersection)||Vt.vertexAlphas!==ae||Vt.vertexTangents!==le||Vt.morphTargets!==Yt||Vt.morphNormals!==pe||Vt.morphColors!==Ue||Vt.toneMapping!==Ae||Vt.morphTargetsCount!==nn||!!Vt.lightProbeGrid!=T.state.lightProbeGridArray.length>0)&&(ue=!0):(ue=!0,Vt.__version=st.version);let Ln=Vt.currentProgram;ue===!0&&(Ln=gc(st,J,rt),B&&st.isNodeMaterial&&B.onUpdateProgram(st,Ln,Vt));let ii=!1,Bi=!1,hr=!1,_e=Ln.getUniforms(),Le=Vt.uniforms;if(_.useProgram(Ln.program)&&(ii=!0,Bi=!0,hr=!0),st.id!==Q&&(Q=st.id,Bi=!0),Vt.needsLights){let Te=ax(T.state.lightProbeGridArray,rt);Vt.lightProbeGrid!==Te&&(Vt.lightProbeGrid=Te,Bi=!0)}if(ii||tt!==C){_.buffers.depth.getReversed()&&C.reversedDepth!==!0&&(C._reversedDepth=!0,C.updateProjectionMatrix()),_e.setValue(v,"projectionMatrix",C.projectionMatrix),_e.setValue(v,"viewMatrix",C.matrixWorldInverse);let ki=_e.map.cameraPosition;ki!==void 0&&ki.setValue(v,ht.setFromMatrixPosition(C.matrixWorld)),S.logarithmicDepthBuffer&&_e.setValue(v,"logDepthBufFC",2/(Math.log(C.far+1)/Math.LN2)),(st.isMeshPhongMaterial||st.isMeshToonMaterial||st.isMeshLambertMaterial||st.isMeshBasicMaterial||st.isMeshStandardMaterial||st.isShaderMaterial)&&_e.setValue(v,"isOrthographic",C.isOrthographicCamera===!0),tt!==C&&(tt=C,Bi=!0,hr=!0)}if(Vt.needsLights&&(un.state.sunShadowMap.length>0&&_e.setValue(v,"sunShadowMap",un.state.sunShadowMap,O),un.state.directionalShadowMap.length>0&&_e.setValue(v,"directionalShadowMap",un.state.directionalShadowMap,O),un.state.spotShadowMap.length>0&&_e.setValue(v,"spotShadowMap",un.state.spotShadowMap,O),un.state.pointShadowMap.length>0&&_e.setValue(v,"pointShadowMap",un.state.pointShadowMap,O)),rt.isSkinnedMesh){_e.setOptional(v,rt,"bindMatrix"),_e.setOptional(v,rt,"bindMatrixInverse");let Te=rt.skeleton;Te&&(Te.boneTexture===null&&Te.computeBoneTexture(),_e.setValue(v,"boneTexture",Te.boneTexture,O))}rt.isBatchedMesh&&(_e.setOptional(v,rt,"batchingTexture"),_e.setValue(v,"batchingTexture",rt._matricesTexture,O),_e.setOptional(v,rt,"batchingIdTexture"),_e.setValue(v,"batchingIdTexture",rt._indirectTexture,O),_e.setOptional(v,rt,"batchingColorTexture"),rt._colorsTexture!==null&&_e.setValue(v,"batchingColorTexture",rt._colorsTexture,O));let zi=ft.morphAttributes;if((zi.position!==void 0||zi.normal!==void 0||zi.color!==void 0)&&V.update(rt,ft,Ln),(Bi||Vt.receiveShadow!==rt.receiveShadow)&&(Vt.receiveShadow=rt.receiveShadow,_e.setValue(v,"receiveShadow",rt.receiveShadow)),(st.isMeshStandardMaterial||st.isMeshLambertMaterial||st.isMeshPhongMaterial)&&st.envMap===null&&J.environment!==null&&(Le.envMapIntensity.value=J.environmentIntensity),Le.dfgLUT!==void 0&&(Le.dfgLUT.value=$S()),Bi){if(_e.setValue(v,"toneMappingExposure",I.toneMappingExposure),Vt.needsLights&&lx(Le,hr),kt&&st.fog===!0&&It.refreshFogUniforms(Le,kt),It.refreshMaterialUniforms(Le,st,xt,lt,T.state.transmissionRenderTarget[C.id]),Vt.needsLights&&Vt.lightProbeGrid){let Te=Vt.lightProbeGrid;Le.probesSH.value=Te.texture,Le.probesMin.value.copy(Te.boundingBox.min),Le.probesMax.value.copy(Te.boundingBox.max),Le.probesResolution.value.copy(Te.resolution)}Pa.upload(v,vp(Vt),Le,O)}if(st.isShaderMaterial&&st.uniformsNeedUpdate===!0&&(Pa.upload(v,vp(Vt),Le,O),st.uniformsNeedUpdate=!1),st.isSpriteMaterial&&_e.setValue(v,"center",rt.center),_e.setValue(v,"modelViewMatrix",rt.modelViewMatrix),_e.setValue(v,"normalMatrix",rt.normalMatrix),_e.setValue(v,"modelMatrix",rt.matrixWorld),st.uniformsGroups!==void 0){let Te=st.uniformsGroups;for(let ki=0,ur=Te.length;ki<ur;ki++){let Sp=Te[ki];yt.update(Sp,Ln),yt.bind(Sp,Ln)}}return Ln}function lx(C,J){C.ambientLightColor.needsUpdate=J,C.lightProbe.needsUpdate=J,C.sunLights.needsUpdate=J,C.sunLightShadows.needsUpdate=J,C.directionalLights.needsUpdate=J,C.directionalLightShadows.needsUpdate=J,C.pointLights.needsUpdate=J,C.pointLightShadows.needsUpdate=J,C.spotLights.needsUpdate=J,C.spotLightShadows.needsUpdate=J,C.rectAreaLights.needsUpdate=J,C.hemisphereLights.needsUpdate=J}function cx(C){return C.isMeshLambertMaterial||C.isMeshToonMaterial||C.isMeshPhongMaterial||C.isMeshStandardMaterial||C.isShadowMaterial||C.isShaderMaterial&&C.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return at},this.getRenderTarget=function(){return gt},this.setRenderTargetTextures=function(C,J,ft){let st=P.get(C);st.__autoAllocateDepthBuffer=C.resolveDepthBuffer===!1,st.__autoAllocateDepthBuffer===!1&&(st.__useRenderToTexture=!1),P.get(C.texture).__webglTexture=J,P.get(C.depthTexture).__webglTexture=st.__autoAllocateDepthBuffer?void 0:ft,st.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(C,J){let ft=P.get(C);ft.__webglFramebuffer=J,ft.__useDefaultFramebuffer=J===void 0},this.setRenderTarget=function(C,J=0,ft=0){gt=C,j=J,at=ft;let st=null,rt=!1,kt=!1;if(C){let Bt=P.get(C);if(Bt.__useDefaultFramebuffer!==void 0){_.bindFramebuffer(v.FRAMEBUFFER,Bt.__webglFramebuffer),ct.copy(C.viewport),wt.copy(C.scissor),Mt=C.scissorTest,_.viewport(ct),_.scissor(wt),_.setScissorTest(Mt),Q=-1;return}else if(Bt.__webglFramebuffer===void 0)O.setupRenderTarget(C);else if(Bt.__hasExternalTextures)O.rebindTextures(C,P.get(C.texture).__webglTexture,P.get(C.depthTexture).__webglTexture);else if(C.depthBuffer){let ae=C.depthTexture;if(Bt.__boundDepthTexture!==ae){if(ae!==null&&P.has(ae)&&(C.width!==ae.image.width||C.height!==ae.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");O.setupDepthRenderbuffer(C)}}let qt=C.texture;(qt.isData3DTexture||qt.isDataArrayTexture||qt.isCompressedArrayTexture)&&(kt=!0);let $t=P.get(C).__webglFramebuffer;C.isWebGLCubeRenderTarget?(Array.isArray($t[J])?st=$t[J][ft]:st=$t[J],rt=!0):C.samples>0&&O.useMultisampledRTT(C)===!1?st=P.get(C).__webglMultisampledFramebuffer:Array.isArray($t)?st=$t[ft]:st=$t,ct.copy(C.viewport),wt.copy(C.scissor),Mt=C.scissorTest}else ct.copy(Ut).multiplyScalar(xt).floor(),wt.copy(jt).multiplyScalar(xt).floor(),Mt=et;if(ft!==0&&(st=G),_.bindFramebuffer(v.FRAMEBUFFER,st)&&_.drawBuffers(C,st),_.viewport(ct),_.scissor(wt),_.setScissorTest(Mt),rt){let Bt=P.get(C.texture);v.framebufferTexture2D(v.FRAMEBUFFER,v.COLOR_ATTACHMENT0,v.TEXTURE_CUBE_MAP_POSITIVE_X+J,Bt.__webglTexture,ft)}else if(kt){let Bt=J;for(let qt=0;qt<C.textures.length;qt++){let $t=P.get(C.textures[qt]);v.framebufferTextureLayer(v.FRAMEBUFFER,v.COLOR_ATTACHMENT0+qt,$t.__webglTexture,ft,Bt)}}else if(C!==null&&ft!==0){let Bt=P.get(C.texture);v.framebufferTexture2D(v.FRAMEBUFFER,v.COLOR_ATTACHMENT0,v.TEXTURE_2D,Bt.__webglTexture,ft)}Q=-1};function Mp(C){let J=P.get(C);return(J.__readFormat!==C.format||J.__readType!==C.type)&&(J.__readFormat=C.format,J.__readType=C.type,J.__formatReadable=S.textureFormatReadable(C.format),J.__typeReadable=S.textureTypeReadable(C.type)),J}this.readRenderTargetPixels=function(C,J,ft,st,rt,kt,Ht,Bt=0){if(!(C&&C.isWebGLRenderTarget)){Jt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let qt=P.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&Ht!==void 0&&(qt=qt[Ht]),qt){_.bindFramebuffer(v.FRAMEBUFFER,qt);try{let $t=C.textures[Bt],ae=$t.format,le=$t.type;C.textures.length>1&&v.readBuffer(v.COLOR_ATTACHMENT0+Bt);let Yt=Mp($t);if(Yt.__formatReadable===!1){Jt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Yt.__typeReadable===!1){Jt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}J>=0&&J<=C.width-st&&ft>=0&&ft<=C.height-rt&&v.readPixels(J,ft,st,rt,Rt.convert(ae),Rt.convert(le),kt)}finally{let $t=gt!==null?P.get(gt).__webglFramebuffer:null;_.bindFramebuffer(v.FRAMEBUFFER,$t)}}},this.readRenderTargetPixelsAsync=async function(C,J,ft,st,rt,kt,Ht,Bt=0){if(!(C&&C.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let qt=P.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&Ht!==void 0&&(qt=qt[Ht]),qt)if(J>=0&&J<=C.width-st&&ft>=0&&ft<=C.height-rt){_.bindFramebuffer(v.FRAMEBUFFER,qt);let $t=C.textures[Bt],ae=$t.format,le=$t.type;C.textures.length>1&&v.readBuffer(v.COLOR_ATTACHMENT0+Bt);let Yt=Mp($t);if(Yt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Yt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let pe=v.createBuffer();v.bindBuffer(v.PIXEL_PACK_BUFFER,pe),v.bufferData(v.PIXEL_PACK_BUFFER,kt.byteLength,v.STREAM_READ),v.readPixels(J,ft,st,rt,Rt.convert(ae),Rt.convert(le),0),v.bindBuffer(v.PIXEL_PACK_BUFFER,null);let Ue=gt!==null?P.get(gt).__webglFramebuffer:null;_.bindFramebuffer(v.FRAMEBUFFER,Ue);let Ae=v.fenceSync(v.SYNC_GPU_COMMANDS_COMPLETE,0);return v.flush(),await B0(v,Ae,4),v.bindBuffer(v.PIXEL_PACK_BUFFER,pe),v.getBufferSubData(v.PIXEL_PACK_BUFFER,0,kt),v.bindBuffer(v.PIXEL_PACK_BUFFER,null),v.deleteBuffer(pe),v.deleteSync(Ae),kt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(C,J=null,ft=0){let st=Math.pow(2,-ft),rt=Math.floor(C.image.width*st),kt=Math.floor(C.image.height*st),Ht=J!==null?J.x:0,Bt=J!==null?J.y:0;O.setTexture2D(C,0),v.copyTexSubImage2D(v.TEXTURE_2D,ft,0,0,Ht,Bt,rt,kt),_.unbindTexture()},this.copyTextureToTexture=function(C,J,ft=null,st=null,rt=0,kt=0){let Ht,Bt,qt,$t,ae,le,Yt,pe,Ue,Ae=C.isCompressedTexture?C.mipmaps[kt]:C.image;if(ft!==null)Ht=ft.max.x-ft.min.x,Bt=ft.max.y-ft.min.y,qt=ft.isBox3?ft.max.z-ft.min.z:1,$t=ft.min.x,ae=ft.min.y,le=ft.isBox3?ft.min.z:0;else{let Le=Math.pow(2,-rt);Ht=Math.floor(Ae.width*Le),Bt=Math.floor(Ae.height*Le),C.isDataArrayTexture?qt=Ae.depth:C.isData3DTexture?qt=Math.floor(Ae.depth*Le):qt=1,$t=0,ae=0,le=0}st!==null?(Yt=st.x,pe=st.y,Ue=st.z):(Yt=0,pe=0,Ue=0);let we=Rt.convert(J.format),nn=Rt.convert(J.type),Vt;J.isData3DTexture?(O.setTexture3D(J,0),Vt=v.TEXTURE_3D):J.isDataArrayTexture||J.isCompressedArrayTexture?(O.setTexture2DArray(J,0),Vt=v.TEXTURE_2D_ARRAY):(O.setTexture2D(J,0),Vt=v.TEXTURE_2D),_.activeTexture(v.TEXTURE0),_.pixelStorei(v.UNPACK_FLIP_Y_WEBGL,J.flipY),_.pixelStorei(v.UNPACK_PREMULTIPLY_ALPHA_WEBGL,J.premultiplyAlpha),_.pixelStorei(v.UNPACK_ALIGNMENT,J.unpackAlignment);let un=_.getParameter(v.UNPACK_ROW_LENGTH),ue=_.getParameter(v.UNPACK_IMAGE_HEIGHT),Ln=_.getParameter(v.UNPACK_SKIP_PIXELS),ii=_.getParameter(v.UNPACK_SKIP_ROWS),Bi=_.getParameter(v.UNPACK_SKIP_IMAGES);_.pixelStorei(v.UNPACK_ROW_LENGTH,Ae.width),_.pixelStorei(v.UNPACK_IMAGE_HEIGHT,Ae.height),_.pixelStorei(v.UNPACK_SKIP_PIXELS,$t),_.pixelStorei(v.UNPACK_SKIP_ROWS,ae),_.pixelStorei(v.UNPACK_SKIP_IMAGES,le);let hr=C.isDataArrayTexture||C.isData3DTexture,_e=J.isDataArrayTexture||J.isData3DTexture;if(C.isDepthTexture){let Le=P.get(C),zi=P.get(J),Te=P.get(Le.__renderTarget),ki=P.get(zi.__renderTarget);_.bindFramebuffer(v.READ_FRAMEBUFFER,Te.__webglFramebuffer),_.bindFramebuffer(v.DRAW_FRAMEBUFFER,ki.__webglFramebuffer);for(let ur=0;ur<qt;ur++)hr&&(v.framebufferTextureLayer(v.READ_FRAMEBUFFER,v.COLOR_ATTACHMENT0,P.get(C).__webglTexture,rt,le+ur),v.framebufferTextureLayer(v.DRAW_FRAMEBUFFER,v.COLOR_ATTACHMENT0,P.get(J).__webglTexture,kt,Ue+ur)),v.blitFramebuffer($t,ae,Ht,Bt,Yt,pe,Ht,Bt,v.DEPTH_BUFFER_BIT,v.NEAREST);_.bindFramebuffer(v.READ_FRAMEBUFFER,null),_.bindFramebuffer(v.DRAW_FRAMEBUFFER,null)}else if(rt!==0||C.isRenderTargetTexture||P.has(C)){let Le=P.get(C),zi=P.get(J);_.bindFramebuffer(v.READ_FRAMEBUFFER,k),_.bindFramebuffer(v.DRAW_FRAMEBUFFER,K);for(let Te=0;Te<qt;Te++)hr?v.framebufferTextureLayer(v.READ_FRAMEBUFFER,v.COLOR_ATTACHMENT0,Le.__webglTexture,rt,le+Te):v.framebufferTexture2D(v.READ_FRAMEBUFFER,v.COLOR_ATTACHMENT0,v.TEXTURE_2D,Le.__webglTexture,rt),_e?v.framebufferTextureLayer(v.DRAW_FRAMEBUFFER,v.COLOR_ATTACHMENT0,zi.__webglTexture,kt,Ue+Te):v.framebufferTexture2D(v.DRAW_FRAMEBUFFER,v.COLOR_ATTACHMENT0,v.TEXTURE_2D,zi.__webglTexture,kt),rt!==0?v.blitFramebuffer($t,ae,Ht,Bt,Yt,pe,Ht,Bt,v.COLOR_BUFFER_BIT,v.NEAREST):_e?v.copyTexSubImage3D(Vt,kt,Yt,pe,Ue+Te,$t,ae,Ht,Bt):v.copyTexSubImage2D(Vt,kt,Yt,pe,$t,ae,Ht,Bt);_.bindFramebuffer(v.READ_FRAMEBUFFER,null),_.bindFramebuffer(v.DRAW_FRAMEBUFFER,null)}else _e?C.isDataTexture||C.isData3DTexture?v.texSubImage3D(Vt,kt,Yt,pe,Ue,Ht,Bt,qt,we,nn,Ae.data):J.isCompressedArrayTexture?v.compressedTexSubImage3D(Vt,kt,Yt,pe,Ue,Ht,Bt,qt,we,Ae.data):v.texSubImage3D(Vt,kt,Yt,pe,Ue,Ht,Bt,qt,we,nn,Ae):C.isDataTexture?v.texSubImage2D(v.TEXTURE_2D,kt,Yt,pe,Ht,Bt,we,nn,Ae.data):C.isCompressedTexture?v.compressedTexSubImage2D(v.TEXTURE_2D,kt,Yt,pe,Ae.width,Ae.height,we,Ae.data):v.texSubImage2D(v.TEXTURE_2D,kt,Yt,pe,Ht,Bt,we,nn,Ae);_.pixelStorei(v.UNPACK_ROW_LENGTH,un),_.pixelStorei(v.UNPACK_IMAGE_HEIGHT,ue),_.pixelStorei(v.UNPACK_SKIP_PIXELS,Ln),_.pixelStorei(v.UNPACK_SKIP_ROWS,ii),_.pixelStorei(v.UNPACK_SKIP_IMAGES,Bi),kt===0&&J.generateMipmaps&&v.generateMipmap(Vt),_.unbindTexture()},this.initRenderTarget=function(C){P.get(C).__webglFramebuffer===void 0&&O.setupRenderTarget(C)},this.initTexture=function(C){C.isCubeTexture?O.setTextureCube(C,0):C.isData3DTexture?O.setTexture3D(C,0):C.isDataArrayTexture||C.isCompressedArrayTexture?O.setTexture2DArray(C,0):O.setTexture2D(C,0),_.unbindTexture()},this.resetState=function(){j=0,at=0,gt=null,_.reset(),Lt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Sn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=oe._getDrawingBufferColorSpace(t),e.unpackColorSpace=oe._getUnpackColorSpace()}};function er(s){return-11.2+8.4*Math.exp(-(((s-28)/11)**2))-2.3*Math.sin((s-5)*.105)}function Ag(s,t){let n=Math.PI*2,i=Math.cos,r=Math.sin,a=er,o=v=>-14.2-2.6*r((v-7)*.1)-3.2*Math.exp(-(((v+40)/16)**2))-1.5*Math.exp(-(((v-65)/10)**2))-3.07*Math.exp(-(((v-39)/10.85)**2))-1.91*Math.exp(-(((v-19)/6.42)**2)),l=(v,D)=>Math.atan(v(D+.5)-v(D-.5)),c=170811,h=()=>(c=Math.imul(1664525,c)+1013904223>>>0)/4294967296,f=v=>v[Math.floor(h()*v.length)],u=1223,d=()=>(u=Math.imul(1664525,u)+1013904223>>>0)/4294967296,p=[12103584,13288108,11512224,14011833,12892335,11709092],x=[7121464,3969342,9813296,11392066,5019189],g=9522221,m=6568748,y=11758136,w=2372419,M=16773069,A=[2178901,4417667,16767891,14413017,3496050],T=[],R=[],b=0,E=0,I=0,N=1,B=0,G=(v=0,D=0,F=0,S=0)=>{b=v,E=D,I=F,N=i(S),B=r(S)},k=new s.Color,K=new s.Vector3,j=new s.Quaternion,at=new s.Vector3(0,1,0),gt=new s.BoxGeometry,Q=new s.IcosahedronGeometry(1),tt=new s.OctahedronGeometry(1),ct={};function wt(v,D,F){T.push(v*N+F*B+b,D+E,F*N-v*B+I),R.push(k.r,k.g,k.b)}function Mt(v,D,F,S,_,L,P,O,$=0,nt=1){let Y=v.attributes.position,q=v.index,vt=q?q.count:Y.count;k.set(O).multiplyScalar(nt);let It=$===j?0:i($),mt=$===j?0:r($);for(let ut=0;ut<vt;ut++){let St=q?q.getX(ut):ut,Ct=Y.getX(St)*_,Dt=Y.getY(St)*L,V=Y.getZ(St)*P;$===j?(K.set(Ct,Dt,V).applyQuaternion(j),wt(K.x+D,K.y+F,K.z+S)):wt(Ct*It+V*mt+D,Dt+F,V*It-Ct*mt+S)}}let _t=(...v)=>Mt(gt,...v);function Gt(v,D,F,S,_,L,P,O=8){let $=O+"-"+S/_,nt=ct[$]??=new s.CylinderGeometry(S/_,1,1,O);Mt(nt,v,D,F,_,L,_,P)}function Kt(v,D,F,S,_=F){K.set(D[0]-v[0],D[1]-v[1],D[2]-v[2]);let L=K.length();j.setFromUnitVectors(at,K.normalize()),_t((v[0]+D[0])/2,(v[1]+D[1])/2,(v[2]+D[2])/2,F,L,_,S,j)}function lt(v,D,F,S,_){k.set(v),wt(...D),wt(...F),wt(...S),_&&(wt(...S),wt(..._),wt(...D))}let xt=new s.MeshLambertMaterial({vertexColors:!0,side:s.DoubleSide});function Tt(v){let D=new s.BufferGeometry;D.setAttribute("position",new s.Float32BufferAttribute(T,3)),D.setAttribute("color",new s.Float32BufferAttribute(R,3)),D.computeVertexNormals();let F=new s.Mesh(D,xt);return F.name=v,F.castShadow=F.receiveShadow=!0,t.add(F),T=[],R=[],F}for(let v=-76;v<68;v++){let D=a(v),F=a(v+1),S=o(v),_=o(v+1);lt(14994334,[D,3.15,v],[F,3.15,v+1],[-42,3.15,v+1],[-42,3.15,v]),lt(8550769,[D-.06,3.15,v],[D+.46,-.45,v],[F+.46,-.45,v+1],[F-.06,3.15,v+1]);for(let P=0;P<4;P++){let O=v+(P%2&&v>-76?-.42:0),$=v+1+(P%2&&v<67?-.42:0),nt=3.15-.22-P*.82,Y=(ut,St)=>[a(ut)+(3.15-St)*.155,ut===$?St-.018:St,ut],q=Y(O+.014,nt),vt=Y($-.014,nt),It=Y($-.014,nt-.795),mt=Y(O+.014,nt-.795);lt(f(p),q,vt,It,mt),lt(11576453,q,mt,[mt[0]-.12,mt[1],mt[2]],[q[0]-.12,q[1],q[2]])}let L=(P,O,$,nt,Y)=>lt(Y,[P(v)+O,nt,v],[P(v+1)+O,nt,v+1],[P(v+1)+O-$,nt,v+1],[P(v)+O-$,nt,v]);if(L(a,.08,.49,3.15+.06,f([16377026,15850165,16245710])),lt(15257517,[D+.08,3.15+.06,v],[F+.08,3.15+.06,v+1],[F+.08,3.15-.24,v+1],[D+.08,3.15-.24,v]),v>-8&&v<40)for(let P=0;P<3;P++){let O=f([15192764,14796191,16047799,14599851]);if((P===0||D-S>3.8)&&L(a,-.43-P*.53,.515,3.15+.023,O),P===0&&D-S>5.5)for(let $=0;$<3;$++){let nt=v+$/3,Y=nt+.318,q=.44+$*.019;lt(16768956,[a(nt)-q,3.15+.035,nt],[a(Y)-q,3.15+.035,Y],[a(Y)-q-.11,3.15+.035,Y],[a(nt)-q-.11,3.15+.035,nt])}}if(v%2===0){_t(D-.23,3.15+.48,v,.155,.96,.155,m),_t(D-.23,3.15+.95,v,.195,.13,.195,w);for(let P of[.41,.86])Kt([D-.23,3.15+P,v],[a(v+2)-.23,3.15+P,v+2],.085,P>.6?y:m)}L(o,1.48,2.96,3.15+.025,8480347);for(let P=0;P<2;P++)_t(o(v+P*.5),3.15+.07,v+P*.5,1.88,.08,.18,f([m,g,6702904]),l(o,v));for(let P of[-.62,.62])Kt([S+P,3.15+.145,v],[_+P,3.15+.145,v+1],.1,11777453);if(h()<.66){let P=.42+h()*.48;if(Mt(Q,D+.36+h()*.75,.09,v,P,.45+h()*.53,P*.91,f(p),h()*5),h()<.52){let O=D+1.23+h()*.65;for(let $=0;$<3;$++)Kt([O,.55,v],[O+.82*r($*n/3),-.14,v+.82*i($*n/3)],.33,14275519,.4);Gt(O,.95,v,.14,.28,.95,13223094,5)}}}Tt("Seawall and railway");function Wt(v,D,F,S,_=!1){S=Math.min(S,(16.97-D)/1.25);let L=S*(h()-.5)*.37,P=[v+L,D+S*.79,F];Kt([v,D,F],[v+L*.3,D+S*.48,F],S*.092,m),Kt([v+L*.3,D+S*.48,F],P,S*.067,g);for(let O=0;O<(_?4:6);O++){let $=O===0?0:S*(.17+h()*.21),nt=S*(O===0?.31:.255),Y=O*2.4,q=P[0]+r(Y)*$,vt=D+S*(O===0?.94:.77-O*.049),It=F+i(Y)*$;O>0&&Kt([v+L*.42,D+S*.4,F],[q,vt,It],S*.037,m),Mt(Q,q,vt,It,nt,nt*.61,nt*.94,f([2520900,2652242,4494131]),Y);for(let mt=0;mt<(_?2:4);mt++){let ut=mt*2.4+Y,St=[7516979,8963642,10803008,5413939,4295473][Math.floor(5*d())],Ct=.48+d()*.22;Mt(Q,q+r(ut)*nt*.51,vt+(.27+d()*.13)*nt,It+i(ut)*nt*.53,nt*Ct,nt*(.34+d()*.18),nt*Ct,St,ut)}_||Mt(Q,q+nt*.17,vt+nt*.28,It,nt*.87,nt*.57,nt*.88,f(x),Y+.8)}}function Ut(v,D,F,S,_=!1){_&&(Gt(v,D+.21,F,.36,.25,.44,5403540,10),Gt(v,D+.425,F,.385,.38,.086,9610160,10),D+=.46),Mt(Q,v,D+S*.44,F,S,S*.73,S,3374900,.32);for(let L=0;L<(_?9:4);L++){let P=L*2.4,O=L?S*.7:0,$=v+r(P)*O,nt=D+S*(L?1+h()*.37:1.6),Y=F+i(P)*O;Mt(tt,$,nt-S*.49,Y,S*.37,S*.39,S*.63,f(x),P);let q=f([7902975,11175662,7308014,11582719,9423359]);if(Mt(Q,$,nt,Y,S*.39,S*.41,S*.38,q,P),_)for(let vt=0;vt<11;vt++){let It=vt*.15-.51,mt=Math.sqrt(1-It*It),ut=2.4*vt;Mt(tt,$+r(ut)*mt*S*.367,nt+It*S*.37,Y+i(ut)*mt*S*.367,S*.14,S*.135,S*.155,f([q,q,13685503,14809855]),ut)}}}function jt(v,D){Gt(v,.175,D,.165,.195,.38,w,12),Gt(v,.358,D,.45,.46,.09,10297378,20),Gt(v,1.024,D,.408,.408,1.29,14560553,24);for(let _ of[.425,1.55,1.68])Gt(v,_,D,.435,.435,.042,10297378,24);Gt(v,1.74,D,.5,.51,.13,14560553,24),Gt(v,1.86,D,.12,.5,.128,15680050,24),_t(v+.403,1.35,D,.05,.123,.407,w),_t(v+.419,1.435,D,.105,.055,.5,10297378),_t(v+.393,.907,D,.057,.448,.526,10297378),_t(v+.427,.907,D,.02,.281,.39,M),_t(v+.44,.907,D,.015,.236,.35,14560553);for(let _ of[-1,1])Kt([v+.455,1.02,D+_*.17],[v+.455,.888,D],.023,M)}function et(v,D,F,S,_,L,P=0,O=3.15){G(v,O,D,L);let $=P===2?4675205:f([3230070,5594746,5400460,3360604,11294266]),nt=f([16768944,16772548,16772823,16307107,15774844]),Y=_*2.63+.21,q=S/2,vt=F/2;_t(0,Y/2,0,S,Y,F,nt),_t(0,.23,0,S+.08,.46,F+.06,m);for(let mt of[-1,1]){for(let ut of[-1,1])_t(mt*q,Y/2,ut*vt,.157,Y,.157,g);lt(nt,[-q,Y-.01,mt*vt],[q,Y-.01,mt*vt],[0,Y+S*.207,mt*vt]),_t(0,Y-.05,mt*vt,S+.26,.16,.16,g),_t(0,Y+S*.09,mt*vt,.126,S*.19,.14,g)}for(let mt=0;mt<_;mt++){let ut=.08+2.63*mt;_t(-q-.02,ut+1.47,0,.09,1.19,F*.6,m),_t(-q-.093,ut+1.47,0,.066,1.04,F*.56,6324378);for(let Dt of[-1,0,1])_t(-q-.15,ut+1.47,F*.148*Dt,.053,1.12,.075,g);_t(-q-.151,ut+.89,0,.29,.1,F*.63,y);let St=F>5?3:2,Ct=(F-.4)/St;_t(q,ut+2.48,0,.17,.15,F+.14,g);for(let Dt=0;Dt<St;Dt++){let V=(Dt-St*.5+.5)*Ct,At=mt===0&&Dt===1,pt=At?2.18:1.36,Rt=At?1.14:1.47;_t(q+.025,ut+Rt,V,.11,pt+.17,Ct-.08,m);let Lt=P===2?16769189:f(A);if(_t(q+.093,ut+Rt,V,.069,pt-.012,Ct-.27,Lt),_t(q+.13,ut+Rt,V,.069,pt,.071,g),P){for(let yt of[-1,1])_t(q+.14,ut+Rt+yt*pt*.244,V,.069,.055,Ct-.23,g),P===2&&_t(q+.137,ut+Rt,V+Ct*.19*yt,.059,pt,.045,y);At?_t(q+.16,ut+.48,V,.07,.84,Ct-.16,g):_t(q+.13,ut+.75,V,.28,.088,Ct,y),_t(q+.068,ut+1.26,V-Ct*.5,.151,2.45,.127,g)}}for(let Dt of[-1,1]){let V=Dt*vt;_t(-.15,ut+1.44,V,S*.55,1.47,.112,g),_t(-.15,ut+1.44,V+Dt*.073,S*.55-.18,1.22,.064,f(A));for(let At of P?[-1,0,1]:[0])_t(-.15+At*S*.12,ut+1.44,V+Dt*.11,.061,1.25,.064,m)}if(mt>0&&P){_t(q+.29,ut-.04,0,.66,.13,F+.15,m),_t(q+.58,ut+.64,0,.084,.09,F+.08,g);for(let Dt=-vt;Dt<=vt;Dt+=.31)_t(q+.58,ut+.3,Dt,.05,.7,.045,m)}}function It(mt,ut,St,Ct,Dt){let V=Math.ceil(P===2?Dt/.265:Dt/.4),At=P===2?6:4,pt=-Dt*.5,Rt=Dt*.5;lt($,[mt,ut,pt],[St,Ct,pt],[St,Ct,Rt],[mt,ut,Rt]),_t(St,Ct-.078,0,.153,.18,Dt,m),_t(St,Ct+.025,0,.151,.112,Dt,$);for(let Lt of[pt,Rt])Kt([mt,ut,Lt],[St,Ct,Lt],.143,$);if(P)for(let Lt=0;Lt<V;Lt++){let yt=pt+Dt*Lt/V,Zt=yt+Dt/V,Xt=f([8688566,4281732,5860247,8819895,6518696]);if(lt($===11294266?13724743:Xt,[mt,ut+.02,yt],[St,Ct+.02,yt],[St,Ct+.02,Zt],[mt,ut+.02,Zt]),Kt([mt,ut+.055,yt],[St,Ct+.055,yt],.097,$),P===2){for(let ce=1;ce<At;ce++){let vn=ce/At,hn=mt+(St-mt)*vn,cr=ut+(Ct-ut)*vn+.02;lt(2702937,[hn,cr+.013,yt],[hn,cr+.013,Zt],[hn+(St-mt)*.024,cr-.013,Zt],[hn+(St-mt)*.024,cr-.013,yt])}Mt(Q,St,Ct+.047,yt,.088,.086,.086,$),Lt%2===0&&_t(St-(St>mt?.186:-.186),Ct-.17,yt,.407,.134,.12,y)}}}for(let mt of[-1,1])It(0,Y+S*.224,mt*(q+.41),Y-.118,F+.76);if(_t(0,Y+S*.224+.08,0,.3,.206,F+1,$),_t(0,Y+S*.224+.208,0,.19,.066,F+1.15,P?7966134:$),P){It(q-.01,2.64,q+.88,2.26,F+.23);let mt=P===2?3427474:f([13059893,3168899,2395774]);for(let ut=-1;ut<=1;ut++){let St=ut*.438;_t(q+.46,1.97,St,.05,.67,.419,mt);for(let Ct=0;Ct<2;Ct++)for(let Dt=0;Dt<5;Dt++){let V=Dt*Math.PI/5,At=(Dt+1)*Math.PI/5,pt=1.663+Ct*.07;Kt([q+.49,pt+.098*r(V),St+.183*i(V)],[q+.49,pt+.098*r(At),St+.183*i(At)],.026,M)}}for(let ut of[-vt+.34,vt-.34]){_t(q+.38,2.19,ut,.07,.55,.061,m),Gt(q+.38,1.86,ut,.15,.163,.381,16013880,8);for(let St of[1.655,2.063])Gt(q+.38,St,ut,.104,.104,.061,w,8)}if(P===2){for(let St=-vt;St<vt;St+=.18)_t(q+.08,.44,St,.088,.82,.165,f([g,y,m]));for(let St=0;St<3;St++){let Ct=q+.41,Dt=-vt+.47+St*.28;_t(Ct,.221,Dt,.27,.442,.25,St%2?12151345:8933941),_t(Ct,.388,Dt,.3,.071,.28,m),Mt(Q,Ct,.57,Dt,.19,.249,.182,[11849288,6659892,8564268][St])}for(let St=-2;St<=2;St++)_t(q+.486,1.951,St*.212,.028,.471,.026,5600425);_t(q+.418,2.243,0,.076,.049,1.63,y);let ut=vt-1.12;Kt([q+.79,2.18,ut],[q+.79,1.75,ut],.017,w),Mt(Q,q+.79,1.918,ut,.144,.145,.144,5556991),_t(q+.79,1.53,ut,.02,.378,.078,16271427)}}}for(let v=-72;v<=64;v+=7.9)et(o(v)-5.56,v,6.57,5.21,f([1,2,2,2]),l(o,v),Math.abs(v)<21?1:0),G(),Wt(o(v)-5.47,3.15,v+3.93,2.75+h()*3.42,Math.abs(v)>24),Math.abs(v)<28&&Ut(o(v)-2.39,3.15,v+.42,.59),!(Math.abs(v-24)<11)&&a(v)-o(v)>5&&Wt(v>30?o(v)-8.26:a(v)-1.42,3.15,v,2.55+h()*.88,!0);et(-12.17,25.26,5.91,4.07,2,-.12,2),et(-12.97,19.15,4.61,3.65,1,.23,2),et(-10.94,32.36,5.28,4.76,1,-.28,2),et(-10.64,39.44,4.99,4.12,1,-.29,1),G(-8.09,3.15,24.86,-.99),jt(0,0),G();for(let[v,D]of[[-10.15,18.48],[-9.77,21.76],[-8.72,26.46],[-8.63,28.3],[-7.77,31.54],[-7.66,35.23]])Ut(v,3.15,D,.55,!0);for(let v of[-51,-26,-12,1,10,45,57])G(o(v)-2.31,3.15,v,-.34),jt(0,0);G();function X(v,D,F){for(let S=0;S<37;S++){let _=S*2.4,L=(S+1)/38,P=3.15+F*(.35+L*.61),O=v+r(_)*.59*(1-L*.6),$=D+i(_)*.51*(1-L*.55),nt=[4495403,6923817,11192133,11393090,8369698][Math.floor(d()*5)],Y=[O,P,$],q=[O+r(_)*.58,P+.176+d()*.18,$+i(_)*.59];for(let vt of[-1,1])lt(nt,Y,[O+r(_)*.288+vt*i(_)*.15,P+.21,$+i(_)*.29-vt*r(_)*.15],q)}for(let S of[-1,0,1]){let _=[v+S*.36,3.15+F+.24-Math.abs(S)*.18,D-S*.21];for(let L=0;L<5;L++){let P=L*n/5+S,O=(nt,Y)=>[_[0]+Y*r(nt),_[1]+Y*i(nt),_[2]-Y*r(nt)*.67],$=O(P,.281);$[2]+=.07,lt(16729396,_,O(P-.62,.193),$),lt(15019062,_,$,O(P+.62,.199))}Mt(Q,..._,.072,.088,.094,16758845)}}X(-9.51,28.91,2.37),X(-8.49,29.19,1.83),X(-10.28,22.8,.88);for(let v of[-72,-68,-65,-62,-54,-46,-39,-34,-25,-17,-9,-6,-3,3,6,12,14,16,43,46,54,61,67]){let D=a(v)-.97;if(!(a(v)-o(v)<3.25))for(let F=-1;F<2;F++)Mt(Q,D,3.15+.19,v+F*.53,.45,.48,.67,6991671,F*.69),Mt(Q,D+.08,3.15+.49,v+F*.53,.29,.36,.42,F===0?10329324:15180999,F*1.9)}Tt("Shopfronts and postal lane");for(let v=-71;v<68;v+=7.1){let D=o(v)-11.8,F=2.1+h()*1.64;Mt(Q,D-4,F-.85,v,10,3.9,9.2,f([5407810,8232770,6591032]),h()*.7),_t(D-3.3,F+.34,v,13,3.15+1.42,7.15,f(p)),et(D,v,5.87,4.76,f([1,2,2]),-.12+h()*.24,0,F+2.65),G(),Wt(D+2.63,F+2.55,v+3.31,3.86+h()*3.87,!0),Wt(D-5.81,F+1.76,v-1.99,5.8+h()*4.13,!0),Wt(D-10.67,F+.1,v,7.7+h()*4.17,!0)}let W=v=>{let D=-44+1.8*r(v*.161)+.71*i(v*.453),F=4.62+r(v*.31)+d();return[[-32,3.18,v],[D+6,F+.77,v],[D,F,v],[D-2,F*.55,v],[D-3.1,-1.65,v]]},Z=W(-76);for(let v=-74;v<=68;v+=2){let D=W(v);for(let S=0;S<4;S++){let _=S<2?x:p;lt(f(_),Z[S],Z[S+1],D[S]),lt(f(_),D[S],Z[S+1],D[S+1])}let F=D[2][0];Mt(Q,F-2,.62,v,1.96,1.2+h()*1.54,1.7,f(p),h()),Mt(Q,F-3.57,.18,v,1.46,1.34,1.4,f(p),h());for(let S=0;S<3;S++){let _=1.41+h()*.89;Mt(Q,F+1.7+S*2,D[2][1]+.61,v,_,1.65+h()*1.44,_,f(x),h())}Z=D}for(let v of[-76,68]){lt(9538426,[-45,3.15,v],[-45,-1,v],[a(v),-1,v],[a(v),3.15,v]);for(let F=-44;F<a(v);F+=1.86)Mt(Q,F,1.74,v,1.68,2.32,1.96,f(p),h()),Math.abs(F-o(v))>2.65&&Mt(Q,F,3.42,v,1.65,1.21+h(),1.88,f(x),h());let D=o(v);for(let F of[-1,1])_t(D+F*.61,3.15+.59,v,.19,1.14,.18,m);_t(D,3.15+1,v,1.97,.176,.2,y)}Tt("Upper hillside");let H=v=>o(v)-2.02;for(let v=-75;v<=65;v+=10){let D=H(v);Gt(D,6.43,v,.106,.158,6.56,y),Gt(D,3.67,v,.17,.199,1.05,7365732);for(let F of[4.5,8.44,9.28])Gt(D,F,v,.128,.128,.1,w);_t(D+.92,8.62,v,2.62,.102,.101,m),Kt([D,7.71,v],[D+1.55,8.62,v],.076,m),_t(D,9.36,v,1.82,.13,.13,g);for(let F of[-.73,0,.73]){if(Gt(D+F,9.53,v,.072,.058,.243,M),v>=65)continue;let S=_=>[D+F+(H(v+10)-D)*_,9.64-2.55*_*(1-_),v+10*_];for(let _=0;_<10;_++)Kt(S(_/10),S((_+1)/10),.024,7104619)}if(v<65)for(let F=v;F<v+10;F+=2)Kt([o(F),8.51,F],[o(F+2),8.51,F+2],.02,6313557)}Tt("Cable and poles");function ht(){_t(0,.66,0,2.38,.39,7.89,w),_t(0,1.22,0,2.6,1.03,8.12,2324045),_t(0,2.25,0,2.58,1.57,8.115,16772017),_t(0,3.05,0,2.69,.159,8.23,1397067),_t(0,3.17,0,2.61,.155,8.19,10859703),_t(0,3.28,0,2.21,.172,7.96,12437963),_t(0,3.45,1.6,1.45,.27,2.09,8557205);for(let L=0;L<7;L++)_t(0,3.59,1.04+L*.19,1.25,.05,.07,w);_t(0,3.459,-1.27,1.39,.14,1.8,w);for(let L of[-1,1]){let P=4.06*L;_t(0,1.45,P,2.61,.064,.028,14790483),_t(0,.892,P,2.61,.064,.028,16772017);for(let $ of[-1,0,1])_t($*.807,2.106,P,.744,1.048,.054,1397067),_t($*.807,2.106,P+.032*L,.647,.936,.037,2179418),_t($*.807,2.36,P+.06*L,.637,.404,.015,4681866),$&&(Mt(Q,$*.83,1.129,P+.03*L,.215,.215,.115,14790483),Mt(Q,$*.83,1.129,P+.12*L,.167,.167,.09,16775084));_t(0,2.822,P,.819,.25,.088,w);for(let $=-2;$<3;$++)_t($*.12,2.822,P+.053*L,.061,.116,.017,16772017);_t(0,.663,P,.57,.23,.48,4739159),_t(L*1.297,1.463,0,.038,.079,8.11,14790483),_t(L*1.301,.883,0,.038,.064,8.11,16772017);for(let $=-4;$<5;$++){let nt=Math.abs($)===3;nt&&_t(L*1.302,1.738,$*.875,.054,1.974,.835,1397067),_t(L*1.342,2.134,$*.875,.056,1.06,.749,w),_t(L*1.378,2.303,$*.875,.03,.6,.68,5601169),_t(L*1.405,2.076,$*.875,.015,.052,.716,16772017),nt&&_t(L*1.38,1.197,$*.875,.06,.706,.703,2324045)}for(let $ of[-2.93,-2.15,2.15,2.93])Mt(Q,L*.834,.43,$,.143,.33,.33,2107445),Mt(Q,L*.944,.43,$,.109,.147,.147,7041911);let O=L*.51;for(let $ of[-1,1])Kt([O,3.531,-1.28],[O,4.435,-1.28+$*.875],.046,7495510),Kt([O,4.435,-1.28+$*.875],[O,5.14,-1.28],.043,7495510)}_t(0,5.16,-1.28,1.714,.061,.124,w);let _=Tt("Bay tram");return _.castShadow=!1,_}let dt=[ht(),ht()],it=new s.SphereGeometry(.111,10,7),ot=new s.MeshBasicMaterial({color:16775893});dt.forEach((v,D)=>{for(let F of[-1,1]){let S=new s.Mesh(it,ot);S.position.set(F*.83,1.129,(D?-1:1)*4.226),v.add(S)}});function z(v){let D=-4+56.77*r(.129+v*.039);dt.forEach((F,S)=>{let _=D-S*8.47;F.position.set(o(_),3.15+.196+.012*r(v*8+S),_),F.rotation.set(0,l(o,_),.007*r(_*.19),"YXZ")})}return z(0),{update:z}}var Tn=[[-76,-18,14,3],[-95,43,7,2],[-72,43,7,2]];function Eg(s,t){let{PI:e,sin:n,cos:i}=Math,r=2*e,a=[-1,1],o=14186,l=()=>(o=Math.imul(o,1664525)+1013904223>>>0)/4294967296,c=z=>z[Math.floor(l()*z.length)],h=7684905,f=10245169,u=4271157,d=2307140,p=15676699,x=11150101,g=16761426,m=16775135,y=2123136,w=[11772553,13549482,9541018,9999766,6451842,11182227],M=[6467131,8568378,5870910,2786620,10077246],A=new s.BoxGeometry,T=new s.IcosahedronGeometry(1),R=new s.OctahedronGeometry(1),b=new s.Vector3,E=new s.Vector3(0,1,0),I=new s.Quaternion,N=new s.Matrix4,B=new s.Vector3,G=new s.Color,k=new Map,K=new s.MeshLambertMaterial({vertexColors:!0,side:s.DoubleSide,flatShading:!0}),j=[],at=[];function gt(z,v,D,F,S,_,L,P,O=0,$=0,nt=0){O!==I&&I.setFromEuler(new s.Euler(nt,O,$,"YXZ")),N.compose(b.set(v,D,F),I,B.set(S,_,L));let Y=z.attributes.position,q=z.index,vt=q?q.count:Y.count;G.set(P);for(let It=0;It<vt;It++)b.fromBufferAttribute(Y,q?q.getX(It):It).applyMatrix4(N),j.push(b.x,b.y,b.z),at.push(G.r,G.g,G.b)}function Q(z,v,D,F,S=1){j.push(...z,...v,...D),G.set(F).multiplyScalar(S);for(let _=0;_<3;_++)at.push(G.r,G.g,G.b)}let tt=(...z)=>gt(A,...z);function ct(z,v,D,F,S){let _=b.fromArray(v).sub(B.fromArray(z)).length();I.setFromUnitVectors(E,b.normalize()),gt(A,(z[0]+v[0])/2,(z[1]+v[1])/2,(z[2]+v[2])/2,D,_+.025,F,S,I)}function wt(z,v,D,F,S,_,L,P=12,O=0){let $=[P,F,S].join();k.has($)||k.set($,new s.CylinderGeometry(S,F,1,P)),gt(k.get($),z,v,D,1,_,1,L,0,0,O)}function Mt(z,v,D=0,F=!1){let S=new s.BufferGeometry;S.setAttribute("position",new s.Float32BufferAttribute(j,3)),S.setAttribute("color",new s.Float32BufferAttribute(at,3)),S.computeVertexNormals();let _=new s.Mesh(S,K);return _.position.set(z,0,v),_.rotation.order="YXZ",_.rotation.y=D,_.castShadow=!F,_.receiveShadow=!0,t.add(_),j=[],at=[],_}function _t(z,v,D){let F=v>8?36:24,S=[],_=[],L=[];for(let P=0;P<F;P++){let O=P*r/F,$=n(O),nt=i(O),Y=v*(.94+l()*.1+.042*n(O*3));S.push([z+Y*$,-.55,Y*nt]),_.push([z+.86*Y*$,D-.22,.86*Y*nt]),L.push([z+.78*Y*$,D,.78*Y*nt]);let q=v*(.087+l()*.116);if(gt(T,z+.918*Y*$,D*.12,.918*Y*nt,q,D*(.51+l()*.4),q*1.24,c(w),O,l()*.53),gt(T,z+1.042*Y*$,-.19,1.042*Y*nt,q*.67,q*.53,q*.67,c(w),O),v>8||Math.abs(nt)>.43)for(let vt=0;vt<4;vt++){let It=Y*(.73+l()*.1),mt=O+vt*.041,ut=D-.22+l()*.33;gt(T,z+n(mt)*It,ut,i(mt)*It,q*.52,q*.35,q*.56,c(M),mt),vt%2===0&&gt(R,z+n(mt)*It,ut+q*.27,i(mt)*It,.23,.29,.24,c([14849482,16310764,9345023,16759860]),mt)}}for(let P=0;P<F;P++){let O=(P+1)%F;Q(S[P],S[O],_[O],c(w),.72),Q(S[P],_[O],_[P],c(w)),Q(_[P],_[O],L[O],6787648),Q(_[P],L[O],L[P],8298551),Q([z,D,0],L[P],L[O],10734157,.84+l()*.15)}}function Gt(z,v,D,F,S){let _=v+S*.78,L=S*.21;Q([z-.046,v,D],[z+.046,v,D],[z,_+.2,D],2389306);for(let P of a)Q([z,v,D],[z+.13*P,v+.31*S,D+.1],[z+.36*P,v+.64*S,D-.09],4496176),Q([z,v,D],[z+.36*P,v+.64*S,D-.09],[z-.02*P,v+.2*S,D-.09],7777838);for(let P=0;P<5;P++){let O=P*r/5,$=O+r/5,nt=[z+L*i(O),_,D+L*n(O)],Y=[z+L*i($),_,D+L*n($)];Q([z,_-L*1.28,D],nt,Y,F,.73),Q(nt,[z+L*i(O+.62),_+L*1.03,D+L*n(O+.62)],Y,F,1.18),Q(nt,Y,[z,_+.066,D],F)}}function Kt(){for(let z of a){for(let v=0;v<8;v++){let F=[16011568,16746909,16768566,16775921,9729787,16742227,16761885,16447962][v];for(let S=0;S<18;S++){let _=-1+z*(1.52+S*.504),L=2.04+v*.821+1.34*n(S*.15);_*_+L*L<99&&Gt(_,3.02,L+l()*.36,F,.65+l()*.36)}}for(let v=0;v<11;v++){let D=2+v*.74;v%2===0&&(tt(-1+z*1.22,3.43,D,.12,.91,.14,h),tt(-1+z*1.22,3.91,D,.17,.083,.18,m));for(let F of[3.31,3.69])tt(-1+z*1.22,F,D,.073,.083,.78,lt)}}for(let z=0;z<16;z++)tt(-1,3.04,2+z*.55,2.39,.095,.548,c([15519385,15059094,16113069]));for(let z=0;z<12;z++)tt(-1,2.93-.244*z,10.86+z*.349,2.36,.34,.36,z%2?14471095:11971741)}let lt=16048317;function xt(z,v){tt(z,3.22,v,5.41,.49,4.1,9471866),tt(z,4.87,v,5.23,2.92,3.94,lt),tt(z,4.28,v+2,1.13,2.46,.15,h),tt(z,4.41,v+2.09,.83,2.19,.09,y),tt(z,4.73,v+2.14,.59,.69,.083,16701310),tt(z+.29,4.07,v+2.17,.11,.12,.08,g),tt(z,3.23,v+2.21,1.53,.28,.57,12827047);for(let D of a){tt(z+D*2.54,4.88,v+1.94,.23,2.9,.27,h),tt(z+D*1.58,4.78,v+2.02,1.26,1.3,.17,f),tt(z+D*1.58,4.78,v+2.12,.98,1.03,.057,16572829),tt(z+D*1.58,4.78,v+2.16,.071,1.09,.06,h),tt(z+D*1.58,4.78,v+2.16,1.1,.078,.07,h),tt(z+D*1.58,4.05,v+2.23,1.39,.26,.41,p);for(let F=0;F<6;F++)gt(R,z+D*1.58-.49+.19*F,4.31,v+2.25,.18,.18,.19,c([16729968,16763526,14786811]));Q([z+D*2.61,6.2,v-2],[z+D*2.61,6.2,v+2],[z+D*2.61,7.66,v],lt),tt(z+D*2.62,4.94,v,.17,1.52,1.98,y);for(let F=-2;F<=2;F++)tt(z+D*2.76,4.94,v+F*.49,.093,1.58,.067,h);tt(z,6.79,v+D*1.16,6.01,.23,2.82,11287067,0,0,D*.57);for(let F=-10;F<=10;F++)tt(z+.284*F,6.92,v+D*1.16,.101,.113,2.85,c([14773037,14503197]),0,0,D*.57)}tt(z,7.62,v,6.11,.23,.26,x),tt(z+1.67,7.38,v-.86,.83,2.35,.69,9652278),tt(z+1.67,8.58,v-.86,.97,.17,.84,lt)}function Tt(){wt(-1,3.6,-1.3,3.66,3.49,1.25,10064788,16),wt(-1,5.56,-1.3,3.48,3.16,2.79,16771270,16),wt(-1,9.92,-1.3,3.19,2.12,6.39,m,16),wt(-1,6.66,-1.3,3.89,3.91,.28,h,16),wt(-1,6.85,-1.3,3.95,3.95,.16,y,16);for(let D=0;D<16;D++){let F=r*D/16,S=r*(D+1)/16,_=(L,P,O=F)=>[-1+L*n(O),P,-1.3+L*i(O)];if(tt(..._(3.81,7.39),.107,1.09,.106,y,F),ct(_(3.8,7.84),_(3.8,7.84,S),.123,.13,y),ct(_(3.8,7.33),_(3.8,7.33,S),.071,.089,lt),ct(_(3.16,5.38),_(3.79,6.57),.149,.144,h),!(D%2))for(let L of[4.78,9.03,11.57]){let P=D===0&&L<6,O=L<6?3.4:3.2-(L-6.74)*.167;if(P){tt(..._(O,4.66),1.69,3.13,.51,h,F),tt(..._(O+.24,4.52),1.36,2.91,.23,y,F);for(let $=-2;$<=2;$++)tt(-1+$*.23,4.53,-1.3+O+.36,.057,2.73,.04,2721945);tt(-1,5.58,-1.3+O+.42,.99,.54,.13,16768644);continue}tt(..._(O,L),.87,1.27,.27,y,F),tt(..._(O+.096,L),.598,.94,.17,16767619,F),tt(..._(O+.2,L),.07,.94,.05,h,F),tt(..._(O+.2,L),.66,.07,.05,h,F),tt(..._(O+.09,L-.68),1.08,.12,.37,h,F)}}for(let[D,F,S,_,L]of[[13.08,2.58,2.58,.28,u],[13.35,2.75,2.23,.36,x],[13.96,2.25,1.53,.91,p],[14.72,1.54,.41,.69,13381398],[15.2,.39,.13,.55,d]])wt(-1,D,-1.3,F,S,_,L,16);wt(-1,15.87,-1.3,.063,.063,1.16,d,6),Q([-1,16.45,-1.3],[-1+1.65,16.15,-1.3+.37],[-1,15.91,-1.3],g),tt(-1,12.72,-1.3+2.81,1.61,1.46,1.75,y),wt(-1,12.72,-1.3+3.61,.42,.42,1.28,u,10,e/2)}function Wt(){for(let z=0;z<4;z++){let v=z*e/2,D=i(v),F=n(v),S=(_,L,P)=>[L*D-_*F,L*F+_*D,P];ct(S(.3,0,0),S(6.19,0,0),.185,.18,h),ct(S(1.41,-.71,0),S(6.14,-.71,0),.096,.12,f),ct(S(1.41,.87,0),S(6.14,.87,0),.095,.11,h),ct(S(1.41,-.36,.018),S(6.14,-.36,.018),.062,.072,h);for(let _=0;_<10;_++){let L=1.43+_*.52;if(ct(S(L,-.75,0),S(L,.91,0),.069,.076,f),_===9)continue;let P=_===8||_===1?p:m,O=S(L,.05,.077),$=S(L+.519,.05,.077),nt=S(L+.519,.82,.157),Y=S(L,.82,.157),q=S(L+.26,.46,.234);Q(O,$,q,P),Q($,nt,q,P,.81),Q(nt,Y,q,P,1.08),Q(Y,O,q,P,.88)}}wt(0,0,.06,.644,.644,.46,p,14,e/2),wt(0,0,.34,.41,.33,.21,g,10,e/2),wt(0,0,.49,.22,.18,.15,d,8,e/2)}function Ut(){let D=F=>2.13+3.54*(1-(F/8.42)**2);for(let F=0;F<36;F++){let S=8.42*(F/18-1),_=8.42/18,L=D(S),P=D(S+_);tt(S+.5*_,(L+P)*.5,0,Math.hypot(_,P-L)-.013,.183,3.21,c([13132605,11815463,14252100]),0,Math.atan2(P-L,_));for(let O of a){let $=O*1.52,nt=(Y,q)=>[Y,D(Y)+q,$];ct(nt(S,-.26),nt(S+_,-.26),.36,.34,x),ct(nt(S,.04),nt(S+_,.04),.18,.32,p),ct(nt(S,.57),nt(S+_,.57),.114,.157,p),ct(nt(S,1.18),nt(S+_,1.18),.18,.23,p),ct(nt(S,1.3),nt(S+_,1.3),.065,.249,d),F%3&&tt(S,L+.69,$,.082,1.05,.093,p)}}for(let F=-6;F<=6;F++){let S=8.42*F/6,_=D(S);tt(S,_-.42,0,.28,.34,3.83,p);for(let L of a){let P=L*1.52;tt(S,_+.71,P,.244,1.71,.252,p),tt(S,_+1.57,P,.31,.113,.31,d),wt(S,_+1.69,P,.148,.197,.177,g,6),wt(S,_+1.86,P,.204,.043,.22,g,6),Math.abs(F)===3&&(tt(S,_*.5-.3,P,.34,_,.41,x),ct([S,.88,P],[S*.54,D(S*.54)-.43,P],.31,.29,p),wt(S,.41,P,.49,.41,1.39,8819354,6),tt(S,_-.72,P,.53,.19,.51,g))}}}function jt(z,v){for(let[F,S,_,L,P]of[[2.15,.61,.56,.33,11907489],[2.68,.31,.23,.78,11907489],[3.16,.33,.62,.21,15258543],[3.61,.4,.4,.71,16768128],[4.12,.86,.19,.37,6910080],[4.39,.17,.07,.24,11907489]])wt(z,F,v,S,_,L,P,4);for(let F of a)for(let S of a)tt(z+F*.263,3.63,v+S*.263,.07,.72,.07,7101259)}function et(z,v,D){let F=[z,2.01,v],S=[z-.45*D,3.04,v+.18],_=[z+.22*D,4.64,v+.38],L=[z-.17*D,5.63,v+.09];ct(F,S,.39,.41,h),ct(S,_,.32,.35,h),ct(_,L,.24,.27,h),ct([z+.43*D,2,v-.11],S,.23,.22,u),ct(S,[z+.13*D,4.18,v-.21],.16,.16,f);for(let P=0;P<8;P++){let O=P*2.4,$=1.24+l()*.99,nt=z+i(O)*$,Y=v+n(O)*$*.64,q=5.82+l()*.77;ct(P%2?_:L,[nt,q,Y],.14,.16,h),gt(T,nt,q,Y,1.52,.59,1.13,c(M),O),gt(T,nt,q+.41,Y,1.21,.46,.89,c([9357376,4693053,6666823]),O);for(let vt=0;vt<6;vt++){let It=vt*r/6,mt=nt+.88*i(It),ut=Y+.68*n(It),St=.96+l()*1.4,Ct=c([8079313,9789676,12419047,7494347,11706623]),Dt=[mt,q-.09,ut],V=[mt+.21*(l()-.5),q-St,ut+.09];for(let At=0;At<5;At++){let pt=yt=>[mt+i(yt*r/5)*.318,q-St*.35,ut+n(yt*r/5)*.28],Rt=pt(At),Lt=pt(At+1);Q(Dt,Rt,Lt,Ct,.95),Q(Rt,V,Lt,Ct,At%2===0?1.44:1.14)}gt(R,V[0],V[1]+St*.18,V[2],.184,.51,.18,c([13939711,14400250,13151487]),It)}}}function X(z){let v=z*(Tn[2][0]-Tn[1][0])/2;_t(v,Tn[1][2],Tn[1][3]);for(let D=-3;D<=5;D++)tt(v+D*.78*z,2.04,0,.76,.12,2.8,c([14734012,13878190,12298900]));for(let D of a){let F=3.34*D;jt(v-2.11*z,1.95*D),et(v+z*.37,F,z);for(let S=0;S<7;S++){let _=v+z*(S*.78-1.91),L=D*(2.21+.18*n(S));gt(T,_,2.38,L,.77,.59,.68,c(M),S);for(let P=0;P<4;P++)gt(T,_+.4*n(P*1.52),2.86,L+.23*i(P*1.52),.27,.27,.22,c([15495571,16759243,16768987,9860859]),P)}for(let S=0;S<2;S++)tt(v+z*(.24+3.22*S),3.78,F,.22,3.65,.23,h);tt(v+z*1.58,5.54,F,5.07,.24,.35,h);for(let S=0;S<8;S++)tt(v+z*(-.58+S*.64),5.74,F,.19,.22,2.27,f)}}let[W,Z,H,ht]=Tn[0],dt=.78;_t(0,H,ht),Kt(),xt(5.62,-3.01),Tt();for(let z=0;z<10;z++){let v=3.02+z*.169,D=8.95*n(v),F=8.95*i(v),S=2.55+l()*3;wt(D,3.92,F,.22,.15,1.98,h,6);for(let _=0;_<3;_++)gt(T,D,4.29+S*.22*_,F,1.12-_*.23,S*.31,1.17-_*.18,c(M),v)}Mt(W,Z,dt),Wt();let it=-1.3+4.29,ot=Mt(W-i(dt)+it*n(dt),Z+n(dt)+it*i(dt),dt,!0);ot.position.y=12.72;for(let z of a)X(z);return Ut(),Mt((Tn[1][0]+Tn[2][0])*.5,Tn[1][1]),{update(z=0){ot.rotation.z=.49-z*.56}}}var nr=[[24,-3,10,2.7],[16,-85,13,4],[91,-51,14,3.6],[87,33,12,2.5],[11,96,18,3]];function Cg(s,t){let{sin:e,cos:n,PI:i}=Math,r=2*i,a=741230,o=()=>(a=Math.imul(a,1664525)+1013904223>>>0)/4294967296,l=(et,X)=>et+(X-et)*o(),c=et=>et[Math.floor(o()*et.length)],h=(et,X)=>[et[0]+X[0],et[1]+X[1],et[2]+X[2]],f=(et,X,W,Z,H)=>[et+Z*e(H),X,W+Z*n(H)],u=[-1,1],d=new Map;function p(et,X=1){d.has(et)||d.set(et,new s.Color(et));let W=d.get(et);return[W.r*X,W.g*X,W.b*X]}let x=[],g=[],m=new s.MeshLambertMaterial({vertexColors:!0,flatShading:!0,side:s.DoubleSide});function y(et,X,W,Z,H=1,ht=H,dt=H){x.push(...et,...X,...W),g.push(...p(Z,H),...p(Z,ht),...p(Z,dt))}function w(et,X,W,Z,H,ht=1,dt=ht){y(et,X,W,H,ht,ht,dt),y(et,W,Z,H,ht,dt,dt)}function M(et,X,W,Z=0){let H=new s.BufferGeometry;H.setAttribute("position",new s.Float32BufferAttribute(x,3)),H.setAttribute("color",new s.Float32BufferAttribute(g,3)),H.computeVertexNormals();let ht=new s.Mesh(H,m);return ht.position.set(et,X,W),ht.rotation.y=Z,ht.receiveShadow=ht.castShadow=!0,t.add(ht),x=[],g=[],ht}let A=new s.BoxGeometry().toNonIndexed().attributes.position,T=new s.Matrix4,R=new s.Vector3,b=new s.Vector3,E=new s.Vector3,I=new s.Quaternion;function N(et,X,W,Z,H,ht,dt,it=0,ot=0,z=0){I.setFromEuler(new s.Euler(z,it,ot,"YXZ")),T.compose(b.set(et,X,W),I,E.set(Z,H,ht));let v=p(dt);for(let D=0;D<A.count;D++)R.fromBufferAttribute(A,D).applyMatrix4(T),x.push(R.x,R.y,R.z),g.push(...v)}function B(et,X,W,Z,H,ht=6,dt=!1){let it=new s.Vector3().fromArray(X).sub(new s.Vector3().fromArray(et)).normalize();I.setFromUnitVectors(b.set(0,1,0),it);let ot=(D,F,S)=>h(D,R.set(F*e(r*S/ht),0,F*n(r*S/ht)).applyQuaternion(I).toArray()),z=ot(et,W,0),v=ot(X,Z,0);for(let D=1;D<=ht;D++){let F=ot(et,W,D),S=ot(X,Z,D);w(z,F,S,v,H,.84,1),dt&&(y(F,z,et,H),y(v,S,X,H)),z=F,v=S}}let G=(et,X,W,Z,H,ht,dt,it=10)=>B([et,X,W],[et,X+ht,W],Z,H,dt,it,!0),k=[8754338,10067875,9933979,8619927,12105132,13088676,9210506],K=[5398395,6515073,7566986,7504008];function j(et,X,W,Z,H,ht){let it=o()*r,ot=[],z=[],v=[],D=l(-.37,.37),F=l(-.4,.4);for(let _=0;_<5;_++){let L=it+r*_/5,P=e(L)*Z,O=n(L)*ht;ot.push([et+P*1.25,X-H*.54,W+O*1.25]),z.push([et+P,X+H*l(.22,.68),W+O]),v.push([et+P*.47+D*Z,X+H*l(.78,1.07),W+O*.45+F*ht])}let S=c(k);for(let _=0;_<5;_++){let L=(_+1)%5;w(ot[_],ot[L],z[L],z[_],c(K),.43,.98),y(z[_],z[L],v[L],c(k),.71,.93,1),y(z[_],v[L],v[_],S,.73,1,1),_>0&&L&&y(v[0],v[_],v[L],c([13219996,14798257,15589317]))}}function at(et,X){let Z=[],H=[],ht=[],dt=[];for(let it=0;it<40;it++){let ot=r*it/40,z=et*(.975+.055*e(4*ot)+l(-.05,.05));if(Z.push(f(0,-.58,0,z*1.03,ot)),H.push(f(0,X*l(.32,.8),0,z*l(.83,.99),ot+.03)),ht.push(f(0,X-.16,0,z*l(.76,.83),ot)),dt.push(f(0,X,0,z*.74,ot)),it>2&&it<39){let[v,,D]=f(0,0,0,z*.878,ot);j(v,-.18,D,et*l(.1,.18),X*l(.45,1.07),et*l(.1,.2))}if(it>2&&it<39&&o()<.44){let[v,,D]=f(0,0,0,z*1.13,ot);j(v,-.12,D,et*.086,l(.4,1.24),et*.09)}}for(let it=0;it<40;it++){let ot=(it+1)%40;w(Z[it],Z[ot],H[ot],H[it],c(K),.46,.84),y(H[it],H[ot],ht[ot],c(k),.71,.83,1.05),y(H[it],ht[ot],ht[it],c(k),.75,1,1),w(ht[it],ht[ot],dt[ot],dt[it],6455860,.53,1),y([0,X,0],dt[it],dt[ot],c([10405956,11389780,11651668]),.79,1,1)}}function gt(et,X,W,Z,H=!1){let ht=c([9422905,8045629,12443458,6732601,10275369]);for(let it=0;it<16;it++){let ot=it*2.4,z=it/16,v=Z*l(.88,1.18)*(1-.53*z),D=[et,X+Z*z*.49,W],F=f(et,X+Z*(.55+z*.37),W,v*.55,ot),S=f(et,X+Z*(.08+z*.68),W,v,ot);for(let _ of u){let L=f(F[0],F[1]-Z*.19,F[2],Z*.32,ot+_*i/2),P=it<6?4293944:ht,O=_<0?.8:1;y(D,L,F,P,.37,O,O),y(F,L,S,P,1.06*O,.73*O,O)}}if(!H)return;let dt=c([[8676058,11639807],[13526429,16759512],[4488170,9810431],[16763273,16775656]]);for(let it=0;it<6;it++){let ot=it*2.4,[z,v,D]=f(et,X+Z*(it===5?1.02:l(.61,.85)),W,it===5?0:Z*.51,ot);for(let F=0;F<7;F++){let[S,_,L]=f(z,v+(F===6?.16:0)*Z,D,F===6?0:Z*.18,F*i/3),P=[S,_+.14*Z,L];for(let O=0;O<5;O++)y(P,f(S,_,L,.168*Z,O*r/5),f(S,_,L,.168*Z,(O+1)*r/5),c(dt),1.28,.92,.88)}}}function Q(et,X,W,Z){let H=c([4367430,6138691,8961593,5215018,7655225]),ht=[et,X+Z*.37,W],dt=[et,X-Z*.33,W],it=[],ot=[];for(let z=0;z<7;z++){let v=z*r/7;it.push(f(et,X+Z*l(-.18,.02),W,Z*l(.8,1.12),v)),ot.push(f(et,X+Z*l(.17,.34),W,Z*l(.46,.71),v+.2))}for(let z=0;z<7;z++){let v=(z+1)%7;y(dt,it[v],it[z],1200183,.56,1,1),y(it[z],it[v],ot[v],2389320,.81,1,1.14),y(it[z],ot[v],ot[z],H,.63,1,1),y(ht,ot[z],ot[v],H,1.25,1,.89)}}function tt(et,X,W,Z,H=1){let ht=(ot,z,v)=>[et+Z*ot*H,X+Z*z,W+Z*v],dt=[ht(0,-.06,0),ht(-.05,.2,-.01),ht(-.23,.37,.034),ht(-.19,.55,.02),ht(-.04,.69,-.08),ht(-.13,.9,-.04)],it=6765611;for(let ot=1;ot<dt.length;ot++){let z=dt[ot-1],v=dt[ot],D=Z*(.069-ot*.009);B(z,v,D,D*.86,it,7,!0),B(h(z,[D*.63,0,D*.54]),h(v,[D*.48,0,D*.54]),D*.29,D*.23,9983544,4)}for(let ot=0;ot<4;ot++)B(f(et,X-.05,W,Z*.16,ot*i/2),dt[1],Z*.032,Z*.022,it,5);for(let[ot,z,v,D,F]of[[2,-.61,.45,.035,.19],[3,-.34,.64,-.16,.22],[3,.19,.59,.1,.19],[4,.23,.79,-.13,.18],[5,-.14,.94,-.05,.245]]){let S=ht(z,v,D),_=dt[ot],L=[_[0]*.38+S[0]*.62,S[1]-.105*Z,_[2]*.4+S[2]*.6];ot<5&&(B(_,L,Z*.024,Z*.017,it),B(L,S,Z*.018,Z*.01,it));for(let P=0;P<10;P++){let O=P*2.4,$=Z*F,nt=f(S[0],S[1]+$*(P===5?.17:l(-.29,.09)),S[2],P===5?0:$*(P>5?l(.85,1.2):l(.54,.95)),O);P!==5&&B(L,nt,Z*.012,Z*.005,it,4),Q(...nt,$*(P===5?.96:P>5?l(.29,.5):l(.47,.71)))}}}let ct=16728093,wt=2633802,Mt=7351325,_t=16759623,Gt=16772556;function Kt(et,X,W,Z=!0){let H=X+3,ht=Z?ct:16176794;N(et,X+.22,W,4.3,.48,3.91,9407362),N(et,X+.52,W,4.62,.18,4.2,Mt),N(et,X+1.74,W,3.45,2.28,3.1,ht),N(et,X+1.63,W+1.56,2.6,2.07,.09,Mt);for(let dt=-5;dt<=5;dt++)N(et+dt*.22,X+1.69,W+1.62,.113,1.86,.09,Z?12402977:6064552);for(let dt of u){N(et+dt*1.6,X+1.76,W+1.67,.21,2.43,.24,Z?ct:Mt),N(et+dt*1.74,X+1.77,W,.12,1.53,2.03,Z?Gt:5403019);for(let it=-4;it<=4;it++)N(et+dt*1.81,X+1.77,W+it*.247,.1,1.66,.072,Mt);for(let it of[1.02,2.54])N(et+dt*1.8,X+it,W,.12,.12,3.23,Mt);N(et+dt*1.48,X+.89,W+1.96,1.5,.1,.1,ct);for(let it=0;it<5;it++)N(et+dt*(.79+.35*it),X+.73,W+1.96,.08,.55,.08,ct);y([et-2,H-.16,W+dt*1.6],[et+2,H-.16,W+dt*1.6],[et,H+1.35,W+dt*1.6],Gt)}for(let dt=0;dt<4;dt++)N(et,X+.5-.147*dt,W+2.18+.27*dt,1.56,.19,.38,12628898);N(et,H-.15,W,4.49,.33,4.11,Mt);for(let dt of u){let it=function(ot,z){let v=z/5;return[et+dt*2.72*v,H+1.61*(1-v)**2+.19*(ot/8)**4,W+ot*.29]};for(let ot=0;ot<5;ot++)for(let z=-8;z<=8;z++){let v=it(z,ot),D=it(z,ot+1);z<8&&w(v,D,it(z+1,ot+1),it(z+1,ot),Z?wt:9842722),B(v,D,.071,.074,Z?4740217:14109479,5),Math.abs(z)===8&&B(h(v,[0,-.13,0]),h(D,[0,-.13,0]),.074,.076,Gt,5)}}if(B([et,H+1.7,W-2.49],[et,H+1.7,W+2.49],.18,.18,wt,8,!0),Z){let dt=W+2.13;for(let it of u){B([et,H+1.28,dt],[et+it*1.55,H+.04,dt],.11,.09,Mt,5),B([et+it*1.96,H+.03,dt],[et,H+.03,dt],.086,.086,ct,5);for(let ot=1;ot<=3;ot++){let z=(4-ot)*.29;N(et+it*.36*ot,H+z*.5,dt,.062,z,.086,Mt)}for(let ot=1;ot<=3;ot++){let z=W+1.6;N(et+it*(1.94+ot*.14),H-.12+ot*.07,z,.31,.113,1.12,ct),N(et+it*(1.94+ot*.14),H-.12+ot*.07,z+.58,.22,.077,.08,Gt)}}N(et,H+.55,dt,.21,1.28,.21,ct),N(et,H+.41,dt+.12,.28,.31,.1,_t,0,i/4),G(et,H+1.83,W+2.36,.14,.02,.34,_t),B([et,H,W+2],[et,H-1.18,W+2],.04,.052,Gt),G(et,H-.48,W+2,.21,.065,.38,_t)}}function lt(et){Kt(2.57,et+.62,-2.31),N(2.57,et+.27,-2.31,4.46,.74,4.29,8946560);for(let H=0;H<4;H++)N(2.57,et+.55-.147*H,.69+.26*H,1.72,.21,.32,14537150);let X=3.72,W=2.05;for(let H of u){let ht=W+H*1.46;G(ht,et,X,.274,.23,.6,wt,8),B([ht,et+.54,X],[ht-H*.11,et+3.57,X],.185,.155,ct,10),G(ht-H*.11,et+3.21,X,.24,.24,.16,Mt);let dt=W+2.61*H;for(let[it,ot,z,v,D,F]of[[0,.58,.47,.28,10724256,4],[.28,.32,.23,.77,13814199,6],[1.05,.33,.62,.26,15260098,4],[1.31,.32,.32,.54,16773034,4],[1.85,.79,.17,.45,11118757,4],[2.3,.17,.05,.35,16772033,6]])G(dt,et+it,X+.73,ot,z,v,D,F);for(let it of u)N(dt+it*.22,et+1.56,X+.93,.09,.62,.1,10261899)}N(W,et+2.82,X,4.26,.21,.23,ct),N(W,et+3.19,X,.42,.65,.32,9642776),N(W,et+3.17,X+.18,.28,.51,.06,_t);let Z=H=>et+2.41+.32*(H/4)**2;for(let H=-4;H<4;H++)if(B([W+H*.32,Z(H),X],[W+(H+1)*.32,Z(H+1),X],.04,.04,15645037,5),H%2)for(let ht=0;ht<3;ht++)N(W+H*.32+.04*(ht%2),Z(H)-.11-ht*.11,X,.097,.18,.056,Gt,0,ht%2?.65:-.65);for(let H=-4;H<=4;H++){let ht=et+3.52+.23*(H/4)**4,dt=.29*(H/4)**3;N(W+H*.51,ht,X,.54,.31,.45,ct,0,dt),N(W+H*.51,ht+.215,X,.58,.15,.58,wt,0,dt)}}function xt(et){G(0,et,0,3.35,3.22,1.06,10197656,20),G(0,et+1,0,3.06,2.04,11.05,16775143,20);for(let H=0;H<4;H++){let ht=H*i/2,dt=(it,ot)=>f(0,et+it,0,ot,ht);for(let it of[2.5,6.12,9.8]){let ot=it===2.5,z=3.06-(it-1)*.092;N(...dt(it,z-.04),ot?1.35:.78,ot?3.62:1.33,.31,ot?Mt:wt,ht),N(...dt(it,z+.09),ot?.96:.49,ot?3.21:1.05,.14,ot?14631720:3630984,ht),N(...dt(it+(ot?1.78:.67),z+.08),ot?1.62:.96,.17,.46,13876390,ht)}}for(let[H,ht,dt,it,ot]of[[11.42,2.06,2.46,.53,15721941],[11.95,2.99,2.99,.31,wt],[12.26,2.9,2.9,.18,ct],[12.42,1.8,1.8,.57,ct],[12.99,1.59,1.59,2.3,16768370],[15.28,1.85,1.85,.24,wt],[15.52,2.16,.43,1.44,ct],[16.95,.34,.26,.48,Mt],[17.41,.11,.071,1.59,wt]])G(0,et+H,0,ht,dt,it,ot,18);for(let H=0;H<18;H++){let ht=r*H/18,dt=r*(H+1)/18,it=(ot,z,v=ht)=>f(0,et+ot,0,z,v);B(it(12.39,2.77),it(13.7,2.77),.051,.05,wt,5);for(let ot of[13,13.68])B(it(ot,2.77),it(ot,2.77,dt),.063,.063,wt,5);H%2===0&&B(it(12.9,1.6),it(15.37,1.6),.091,.09,ct,6)}G(0,et+19,0,.18,.11,.24,_t);let W=-4.36,Z=5.47;N(W,et+1.62,Z,.46,3.34,.54,Mt),N(W,et+3.28,Z,3.3,2.53,1.37,ct),N(W,et+4.58,Z,3.58,.29,1.65,14626843),N(W,et+3.98,Z+.75,2.38,.21,.16,Mt);for(let H of u)N(W,et+3.03+H*.56,Z+.71,2.14,.116,.087,16775143),N(W+H*1.02,et+3.03,Z+.71,.116,1.14,.087,16775143),N(W+H*.51,et+3.23,Z+.73,1.22,.12,.09,16775143,0,H*.54)}let Tt=[],Wt=new Uint8Array(2304*4);for(let et=0;et<2304;et++){let X=Math.hypot(et%48-23.5,Math.floor(et/48)-23.5)/24;Wt.set([255,200,95,Math.round(244*Math.max(0,1-X)**3)],et*4)}let Ut=new s.DataTexture(Wt,48,48);Ut.magFilter=s.LinearFilter,Ut.needsUpdate=!0;let jt=new s.SpriteMaterial({map:Ut,blending:s.AdditiveBlending,depthWrite:!1,transparent:!0});return nr.forEach(([et,X,W,Z],H)=>{let ht=[-.4,-.37,-1.5,.45,i][H];at(W,Z);let dt=H===0||H===3,it=dt?2.05:0;for(let v=0;v<14;v++){let D=(v+.5)*W*.055;N(it,Z+.035,D,3.19,.11,W*.056,c([14272164,14731949,15654329]))}let ot=Math.ceil(Z/.23);for(let v=0;v<ot;v++){let D=W*(.77+.42*(v+.5)/ot),F=Z+.08-v*(Z-.08)/ot;N(it,F-.2,D,3.06,.32,W*.42/ot+.012,9865082),N(it,F-.035,D+.02,3.06,.08,W*.42/ot+.041,v%2===0?14996150:14537669);for(let S of u)if(N(it+S*1.57,F-.39,D,.27,1,W*.42/ot+.02,12167836),!dt&&v%4===0){let _=it+S*1.55;N(_,F+.61,D,.12,1.16,.12,Mt),N(_,F+1.16,D,.17,.11,.17,_t)}}if(!dt)for(let v of u){let D=it+v*1.55;B([D,Z+1.02,W*.77],[D,1.28,W*1.19],.082,.082,14101270,6)}dt?lt(Z):H===1||H===4?xt(Z):Kt(0,Z,-2,!1);let z=H===0?32:23;for(let v=0;v<z;v++){let D=r*v/z,[F,,S]=f(0,Z,0,W*l(.65,.745),D);S>0&&Math.abs(F-it)<2.75||(gt(F,Z-.11,S,l(1.06,1.62),v%3===0),H<2&&gt(F+l(-.6,.6),Z-.36,S+.52,1.26,v%4===1))}dt?(tt(-2.58,Z,-3.78,8.19,1),tt(-5.27,Z,3.22,4.63),tt(5.67,Z,-2.29,5.79,-1)):(tt(-W*.52,Z,-W*.19,5.51),tt(W*.5,Z,-W*.26,4.9,-1),H!==2&&Kt(W*.44,Z,2,!1));for(let v of u){for(let D=0;D<7;D++){let F=D/7,S=it+v*l(2.31,2.88),_=W*(.81+.27*F);j(S,-.13,_,W*.095,Z*(1-F)*.81+.21,W*.084),D<4&&gt(S,Z*(1-F)*.86,_,.68,D===1)}if(!dt)for(let D=0;D<4;D++)gt(it+v*l(2.16,2.63),Z-.12,W*(.36+.1*D),.85,D===2)}for(let v=0;v<26;v++){let D=l(.46,r-.46),[F,,S]=f(0,0,0,W*l(.795,.88),D);gt(F,Z*l(.69,.82),S,l(.5,1.16))}if(M(et,0,X,ht),H===1||H===4){let v=new s.Sprite(jt);v.position.set(et,Z+14.2,X),Tt.push(v),t.add(v)}}),{update(et=0){let X=Math.max(0,n(1.6*et))**6;for(let W of Tt)W.scale.setScalar(7+X*6);jt.opacity=.36+.61*X}}}var Ig=[["#fff5e9","#fffbf2","#ec2334","#ec2334"],["#aedcf4","#e8fbff","#0959b3","#179bbd"],["#ffc1ce","#fff3f0","#c32459","#ea5972"]];function Rg(s,t){let[e,n,i,r]=Ig[t],a=s.getContext("2d"),o=s.width;a.save(),a.setTransform(o/6.4,0,0,o/6.4,o/2,o*4/6.4);let l=a.createLinearGradient(-2.8,2,1,-1.5);l.addColorStop(0,e),l.addColorStop(.62,n),l.addColorStop(1,e),a.fillStyle=l,a.fillRect(-3.2,-4,6.4,6.4);let c=769;function h(){return c=Math.imul(c,1664525)+1013904223>>>0,c/4294967296}function f(u,d,p){a.beginPath();for(let[x,g]of u)a.lineTo(x,g);a.strokeStyle=d,a.lineWidth=p,a.stroke()}for(let u of[-1,1]){if(a.save(),a.scale(u,1),a.fillStyle="rgba(255,255,255,.23)",a.beginPath(),a.moveTo(0,-3.82),a.lineTo(.13,-.86),a.lineTo(2.14,.34),a.closePath(),a.fill(),f([[.13,-.86],[2.14,.34]],"rgba(148,94,56,.36)",.025),f([[.16,-.81],[2.17,.39]],"#fffdfa",.036),f([[1.06,-.31],[.86,1.9]],"rgba(145,84,45,.16)",.019),f([[1.09,-.29],[.89,1.9]],"#fffefd",.019),f([[.23,1.57],[3,1.86]],"rgba(255,255,255,.94)",.048),f([[.01,-3.82],[2.94,1.93]],"#fffefb",.042),t===1)for(let d=0;d<3;d++){a.beginPath();for(let p=0;p<7;p++)a.arc(.22+.32*p,-.44+.38*d,.16,Math.PI,2*Math.PI);a.strokeStyle="#ffffff99",a.lineWidth=.032,a.stroke()}else if(t===2){for(let[d,p,x]of[[.57,-1,.17],[.72,.3,.12],[1.08,1.21,.21],[2.01,.8,.14],[.47,.96,.1]])if(!(u>0&&(d>.8||p>.4))){a.save(),a.translate(d,p),a.scale(x,x*1.8),a.fillStyle="#fffdfaee";for(let g=0;g<5;g++)a.rotate(2*Math.PI/5),a.beginPath(),a.moveTo(0,0),a.bezierCurveTo(-.45,-.4,-.4,-1,0,-.83),a.bezierCurveTo(.4,-1,.45,-.4,0,0),a.fill();a.restore()}}for(let[d,p,x]of[[2.52,.155,i],[2.76,.119,r]])f([[d-.42,-.04],[d+.08,2.3]],x,p);a.restore()}a.save(),a.translate(1.24,.86),a.scale(.325,.59),a.rotate(.118),a.strokeStyle=i,a.lineWidth=.077,a.beginPath(),a.arc(0,0,.95,0,Math.PI*2),a.stroke(),a.strokeRect(-.57,-.405,1.14,.81),f([[-.56,-.4],[0,.082],[.56,-.4]],i,.079),f([[-.57,.406],[-.161,-.06]],i,.055),f([[.57,.406],[.161,-.06]],i,.055);for(let u of[-.3,0,.3]){a.beginPath();for(let d=0;d<=48;d++){let p=d/48;a.lineTo(.97+1.49*p,u-.091*Math.sin(3*Math.PI*p))}a.lineWidth=.072,a.stroke()}a.restore(),a.fillStyle="#996341";for(let u=0;u<28e3;u++){a.globalAlpha=h()*.18;let d=.004+h()**3*.028;a.fillRect(h()*6.4-3.2,h()*6.4-4,d,d*(.4+h()*2.4))}a.globalAlpha=1;for(let u of["#9a69451a","#ffffff8f"]){a.beginPath();for(let d=0;d<2700;d++){let p=h()*6.4-3.2,x=h()*6.4-4;a.moveTo(p,x),a.lineTo(p+.07*h()-.035,x+.14*h())}a.lineWidth=.009,a.strokeStyle=u,a.stroke()}a.restore()}function Pg(s,t){let e=new s.Group;t.add(e);let n=document.createElement("canvas");n.width=n.height=1280,Rg(n,0);let i=new s.CanvasTexture(n);i.colorSpace=s.SRGBColorSpace,i.anisotropy=8;let r=(R,b,E)=>new s.Vector3(R,b,E),a=[],o=[],l=[],c=r(2.94,-.062,1.91),h=r(0,.022,-3.82),f=r(0,-.536,2.18),u=(R,b,E)=>R.clone().lerp(b,E);for(let R of[-1,1]){let j=function(wt,Mt,_t,Gt,Kt=Gt,lt=Gt){let xt=[[wt,Gt],[Mt,Kt],[_t,lt]];R<0&&xt.reverse();for(let[Tt,Wt]of xt)a.push(Tt.x,Tt.y,Tt.z),o.push(...new s.Color(Wt).toArray()),K?l.push(.5+(Tt.x-R*Tt.y)/6.4,.84-(.24*Tt.z-1.15*Tt.y)/6.4):l.push(.5+Tt.x/6.4,1-(4+Tt.z)/6.4)},b=(wt,Mt,_t)=>r(wt*R,Mt,_t),E=b(c.x,c.y,c.z),I=b(.262,.117,1.58),N=u(h,I,.55),B=u(h,E,.73);B.y+=.042;let G=u(N,B,.465);G.y-=.024;let k=u(I,E,.226);k.y-=.028;let K=!1;j(h,N,G,16777215,16775664,16708589),j(h,G,B,16777215,16708589,16776958),j(N,I,G,15984606,16776438,16446703),j(I,k,G,16776438,16776182,16446703),j(G,k,E,16775926,16775668,16777215),j(B,G,E,16511208,16775926,16777215),K=!0;let at=b(.222,.111,1.588),gt=b(.025,-.515,2.15);j(h,at,I,16777215),j(h,gt,at,15918556,13679023,15390151),j(h,f,gt,16776171);let Q=u(k,E,.23),tt=b(.33,-.307,1.905);j(f,tt,Q,12631273,7960253,7634373),j(tt,I,k,9540814,6709137,7633604),j(tt,k,Q,9540814,7633604,7634373),j(f,at,tt,15062728,12165530,9998766),j(at,I,tt,15062728,14731195,9998766),K=!1;let ct=wt=>wt.clone().add(r(0,-.02,.002));for(let[wt,Mt]of[[I,k],[k,E],[N,I],[h,N]])j(wt,ct(wt),Mt,16773596),j(Mt,ct(wt),ct(Mt),16773596)}let d=new s.BufferGeometry,p=new s.Float32BufferAttribute(a,3).setUsage(s.DynamicDrawUsage);d.setAttribute("position",p),d.setAttribute("color",new s.Float32BufferAttribute(o,3)),d.setAttribute("uv",new s.Float32BufferAttribute(l,2)),d.computeVertexNormals();let x=new s.Mesh(d,new s.MeshLambertMaterial({map:i,vertexColors:!0,side:s.DoubleSide,emissiveMap:i,emissive:6314594}));e.add(x);let g=[-1,1].map(R=>KS(s,t,R)),m=r(),y=r(),w=r(),M=0;function A(R,b,E,I,N,B=0){M!==B&&Ig[B]&&(M=B,Rg(n,M),i.needsUpdate=!0);let G=.027*Math.sin(5.8*R)+N*.114+Math.abs(I)*.064,k=(.018+N*.039+8e-4*E)*Math.sin(22*R+1);function K(j){let at=j/c.x;return at*at*(G+k*at+.026*Math.sin(11*R+at))}for(let j=0;j<a.length;j+=3)p.array[j+1]=a[j+1]+K(a[j]);p.needsUpdate=!0,d.computeVertexNormals(),e.updateWorldMatrix(!0,!1),m.set(1,0,0).transformDirection(e.matrixWorld),y.set(0,0,1).transformDirection(e.matrixWorld);for(let j of g)w.set(c.x*j.side,c.y+K(c.x*j.side),c.z).applyMatrix4(e.matrixWorld),j.update(w,m,y,R,b,E,N,e.visible)}function T(){for(let R of g)R.reset()}return{group:e,update:A,reset:T}}function KS(s,t,e){let r=Array.from({length:40},()=>new s.Vector3),a=new s.BufferGeometry,o=new s.BufferAttribute(new Float32Array(240),3).setUsage(s.DynamicDrawUsage),l=[],c=[];for(let x=0;x<40;x++){let g=x*2,m=x/39;l.push(-1,m,1,m),x&&c.push(g-2,g-1,g,g-1,g+1,g)}a.setAttribute("position",o),a.setAttribute("uv",new s.Float32BufferAttribute(l,2)),a.setIndex(c);let h=new s.ShaderMaterial({transparent:!0,depthWrite:!1,side:s.DoubleSide,forceSinglePass:!0,uniforms:{rush:{value:0},time:{value:0}},vertexShader:`
      varying vec2 coord;
      void main() {
        coord = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }
    `,fragmentShader:`
      varying vec2 coord;
      uniform float rush, time;
      void main() {
        float x = abs(coord.x);
        float y = coord.y;
        float strand = .48 + .21*sin(y*17. - time*3.);
        float core = 1. - smoothstep(.0, .52, x);
        float veil = 1. - smoothstep(.32,1.,x);
        float thread = 1. - smoothstep(.0,.11,abs(coord.x-strand));
        float fade = 1. - smoothstep(.0,.76 + .24*rush,y);
        float alpha = (.44*veil + .42*core + .32*thread + rush*.24*veil)*fade;
        gl_FragColor = vec4(mix(vec3(.97,1.,1.),vec3(.59,.93,1.),y),alpha);
        #include <colorspace_fragment>
      }`}),f=new s.Mesh(a,h);f.frustumCulled=!1,f.renderOrder=4,t.add(f);let u=!1;function d(){u=f.visible=!1}function p(x,g,m,y,w,M,A,T){if(!T)return d();f.visible=!0,h.uniforms.time.value=y,h.uniforms.rush.value=A;let R=r[1].distanceTo(x);if(!u||R>3||M<.5||w>.2){for(let E=1;E<40;E++)r[E].copy(x).addScaledVector(m,E*.215);u=!0}else for(;R>.215;){let E=r.pop();E.copy(r[1]).lerp(x,.215/R),r.splice(1,0,E),R-=.215}r[0].copy(x);let b=0;for(let E=0;E<40;E++){let I=r[E];E>0&&(b+=I.distanceTo(r[E-1]));let N=1-Math.exp(-b*1.15),B=(.08+N*(.12+A*.084))*(1+.14*Math.sin(1.65*b-4*y)),G=Math.sin(1.44*b-2.8*y+e)*N,k=e*(.036*G+b*.082*N),K=.051*G-.04*b;for(let j=0;j<2;j++){let at=k+e*(2*j-1)*B;o.setXYZ(2*E+j,I.x+at*g.x,I.y+K+at*(g.y+.33*e),I.z+at*g.z)}}o.needsUpdate=!0}return{side:e,update:p,reset:d}}var Da=[...nr,...Tn],Gu=[[-.8,23,1.06],[2.6,31,.77],[12,-13,2.5],[5,-46,2.3],[59,17,3],[45,79,4],[-29,-96,6],[-63,17,7],[108,-42,5],[30,-115,4],[-62,69,4]];function jS(){let t=new Uint8Array(2359296);for(let n=0,i=0;n<768;n++){let r=n*.5-192,a=er(r),o=Math.max(-76-r,r-68);for(let l=0;l<768;l++){let c=l*.5-192,h=Math.max(c-a-1.1,-44-c,o),f=Math.max(c-a+1,-44-c,o),u=0;for(let d=0;d<Da.length+Gu.length;d++){let[p,x,g]=d<Da.length?Da[d]:Gu[d-Da.length],m=c-p,y=r-x,w=d<Da.length?g*1.12:g,M=Math.sqrt(m*m+y*y)-w;M<h&&(h=M,u=+(d<Da.length)),f=Math.min(f,Math.sqrt((m+w*.32)**2+(y+w*.23)**2)-w)}t[i++]=Math.min(255,Math.max(0,(h+4)*7)),t[i++]=Math.min(255,Math.max(0,(4-f)*37)),t[i++]=u*255,t[i++]=255}}let e=new Je(t,768,768);return e.minFilter=e.magFilter=Me,e.needsUpdate=!0,e}function Lg(s){let t=n=>{let i=new da().load(n+".png");return i.wrapS=i.wrapT=$i,i.anisotropy=2,i},e=new xe(new Ci(940,940,184,184).rotateX(-Math.PI/2),new Ne({uniforms:{eve:{value:0},time:{value:0},shoal:{value:t("shoal")},chop:{value:t("chop")},shore:{value:jS()},wing:{value:new U}},vertexShader:`varying vec3 pos;uniform float time;
 void main(){pos=position;
 pos.y+=.05*sin(pos.x*.66+pos.z*.52-time*1.35)+.059*cos(pos.x*.41+pos.z*.88+time*1.78);
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,fragmentShader:`uniform float eve;uniform sampler2D shoal,chop,shore;
 uniform float time; uniform vec3 wing;
 varying vec3 pos;
 void main(){
 vec2 p=pos.xz; float t=time; vec3 ray=pos-cameraPosition;
 float d=length(ray);ray/=d;
 vec3 a=texture2D(chop,p*vec2(.018,.043)+vec2(.009,.022)*t).rgb;
 vec3 b=texture2D(chop,p*vec2(.032,.075)+vec2(-.013,.009)*t+.013*a.rg).rgb;
 vec2 n=(a.xy-.5)*.7+(b.xy-.5)*.46;
 float h=(a.z*.6+b.z*.4);
 vec2 q=p+n*.39;
 vec3 rim=texture2D(shore,.5+q/384.).rgb;
 float r=rim.r*36.4286-4.;
 vec3 bed=texture2D(shoal,q*.016).rgb;
 float cloud=texture2D(shoal,p*.0035+vec2(.0025*t,0.)).b;
 float depth=smoothstep(.4,19.,r+3.*(bed.b-.5));
 float view=smoothstep(.16,.74,-ray.y);
 float shallow=clamp(.21+view*.98-depth*.56+.24*(bed.b-.5),0.,1.);
 vec3 base=mix(vec3(.015,.438,.715),vec3(.006,.716,.764),.22+.65*(1.-depth)+view*.57);
 vec3 sand=mix(vec3(.007,.49,.496),vec3(.32,1.,.843),bed.r*.88+bed.b*.42);
 base=mix(base,sand,shallow);
 float near=1.-smoothstep(15.,70.,d);
 vec2 shift=vec2(.017*t,-.014*t);
 float web=texture2D(shoal,q*.033+shift*.42+n*.008).g;
 float web2=texture2D(shoal,q.yx*.032-shift*.39+n*.01).g;
 base+=vec3(.39,.42,.26)*(web+.75*web2-.32)*near*shallow;
 base+=vec3(.07,.156,.13)*(h-.5)+vec3(.066,.155,.187)*(cloud-.5);
 base+=vec3(.09,.11,.116)*(bed.b-.47)*(1.-depth);
 float sh=1.-smoothstep(-.5,3.6,r+2.1*(h-.54));
 base=mix(base,mix(vec3(.027,.22,.36),vec3(.03,.32,.32),rim.b),.47*sh);
 base*=1.-rim.g*.27;
 base*=1.-.27*(1.-smoothstep(.2,2.,length(p-wing.xz+vec2(.61,.42)*wing.y)))*(1.-smoothstep(3.,13.,wing.y));
 float sun=clamp(dot(normalize(vec3(.42,.39,-.88)),reflect(ray,normalize(vec3(n.x*.8,1.,n.y*1.08)))),0.,1.);
 float flake=smoothstep(.752,.831,h+bed.b*.054+.058*sin(t*2.+p.x));
 float light=pow(sun,112.)*.099+pow(sun,840.)*.86;
 float band=r-(sin(t*2.-r*2.2+bed.b*4.)*.38+.4)-(h-.5)*2.9;
 float edge=1.-smoothstep(.025,.19+.018*d*.12,abs(band));
 float froth=(1.-smoothstep(-.52,1.,band))*smoothstep(.39,.76,h*.62+b.b*.41)+(1.-smoothstep(.02,.21,abs(band-1.02)))*smoothstep(.5,.71,a.b);
 base=mix(base,vec3(.87,1.,1.),clamp(edge*.81+froth,0.,1.));
 base+=vec3(.91,.99,1.)*(light+flake*1.25)*(1.-smoothstep(42.,120.,d));
 base=mix(base,vec3(.078,.585,.845),smoothstep(48.,193.,d)*.73);
 base=mix(base,vec3(.73,.926,1.),smoothstep(150.,368.,d));
 vec3 evening=mix(base*vec3(.93,.62,.87)+vec3(.116,.018,.082),vec3(.708,.32,.55),smoothstep(12.,185.,d)*.66);
 float az=abs(ray.x-.07+.26*n.x);
 float low=(1.-smoothstep(.08,.98,-ray.y))*smoothstep(.2,.82,-ray.z);
 evening+=low*vec3(.81,.27,.047)*exp(-az*6.4);
 evening+=vec3(1.,.65,.21)*low*(.73+.7*h)*exp(-az*26.);
 gl_FragColor=vec4(mix(base,evening,eve),1.);
 }`}));return e.renderOrder=2,s.add(e),(n,i,r)=>{e.material.uniforms.eve.value=r,e.material.uniforms.time.value=n,e.material.uniforms.wing.value.copy(i)}}var{cos:fi,sin:Qe,PI:Ug}=Math,Dg=2*Ug,Ng=117,Ye=()=>(Ng=Math.imul(Ng,1664525)+1013904223>>>0)/4294967296,QS=s=>s[Math.floor(Ye()*s.length)];function tb(s){let t=[],e=[];function n(r,a,o,l,c=1){let h=new Pt(l).multiplyScalar(c);for(let f of[r,a,o])t.push(...f),e.push(...h)}function i(r=!0,a=!0){let o=new te;o.setAttribute("position",new Ot(t,3)),o.setAttribute("color",new Ot(e,3)),o.computeVertexNormals();let l=r?Ii:ze,c=new xe(o,new l({vertexColors:!0,side:je,fog:a}));return s.add(c),t=[],e=[],c}return{tri:n,bake:i}}function Fg(s){let t=new xe(new as(510,36,23),new Ne({uniforms:{eve:{value:0}},side:qe,depthWrite:!1,vertexShader:"varying vec3 p; void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`uniform float eve;varying vec3 p;
 void main(){vec3 dir=normalize(p);float y=dir.y;vec3 c=mix(vec3(.68,.925,1.),vec3(.105,.585,1.),1.-exp(-max(y+.012,0.)*9.2));
 c=mix(c,vec3(.034,.23,.76),smoothstep(.065,.74,y));c+=vec3(.28,.19,.115)*pow(max(dot(dir,normalize(vec3(.58,.74,.4))),.0),6.);
 c+=.014*sin(dot(dir,vec3(18.,-9.,31.)));vec3 sunset=mix(vec3(1.,.625,.395),vec3(.88,.43,.555),smoothstep(.02,.16,y));
 sunset=mix(sunset,vec3(.18,.17,.495),smoothstep(.14,.56,y));
 float dist=length(dir-normalize(vec3(.07,.115,-1.)));
 sunset+=vec3(.26,.38,.31)*exp(-dist*5.9)+vec3(.45,.64,.57)*(1.-smoothstep(.038,.044,dist));
 gl_FragColor=vec4(mix(c,sunset,eve),1.);}`}));t.renderOrder=3,s.add(t);let{tri:e,bake:n}=tb(s);for(let x=0;x<3;x++){let g=236,m;for(let y=0;y<=g;y++){let w=y*Dg/g,M=(x===0?25:x===1?16:8)+Math.abs(Qe(w*12+1.8*x)+.8*Qe(w*23-x)+.61*fi(w*17))*(x===0?11:8)+Ye()*4;x===2&&(M*=.04+.89*Math.pow(Math.abs(Qe(w*7+.13)),2)),M*=[.593,.584,.67][x];let A=[340,285,212][x]+Qe(w*8+x)*14,T=Array.from({length:6},(R,b)=>{let E=A-b*(x===2?5:9)-Ye()*4,I=w+(b?.023*(Ye()-.5):0);return[Qe(I)*E,M*(1-b*.195+Ye()*.098)-(b===5?9:0)-(x===2?4:0),-fi(I)*E]});if(y===g&&(T=i),y===0)var i=T;if(m)for(let R=0;R<5;R++){let b=x===0?9620217:x===1?6665448:R<2?4366254:R===4?6528421:3439780,E=.81+.25*Ye()+.1*Qe(w*41);e(m[R],m[R+1],T[R],b,E),e(T[R],m[R+1],T[R+1],b,E*(.8+Ye()*.4))}m=T}}let r=n(!1,!1);function a(x,g,m,y,w,M,A,T=0){let R=new ks(1,T).attributes.position,b=Ye()*Dg;function E(I){let N=R.getX(I),B=R.getY(I),G=R.getZ(I),k=1+.095*Qe(N*23-B*7+G*33+b);return[x+y*(N*fi(b)+G*Qe(b))*k,g+w*B*k,m+M*(G*fi(b)-N*Qe(b))*k]}for(let I=0;I<R.count;I+=3)e(E(I),E(I+1),E(I+2),A,.87+Ye()*.18)}for(let[x,g,m]of Gu)for(let y=0;y<13;y++){let w=y*2.4,M=(y/13)**.6,A=m*(1-M*.65);a(x+M*m*fi(w),-.08,g+M*m*Qe(w),A*.79,A*(.39+Ye()*.51),A*.67,QS([13481878,9668731,10261643,8422281,13087646]))}let o=n();o.castShadow=o.receiveShadow=!0;for(let x=0;x<18;x++){let g=x===0?-.331:x===1?.605:x*.35+.32;if(x>1&&fi(g)>.56)continue;let m=315+Ye()*59,y=m*Qe(g),w=-m*fi(g),M=x===0?.816:x===1?.64:.55+Ye()*.77;for(let A=-5;A<=5;A++){let T=12+M*(A===0?25:7+Ye()*12)*(1-Math.abs(A)*.115),R=y+fi(g)*A*16*M,b=w+Qe(g)*A*16*M;a(R,T+19,b,21*M,T,26*M,16777215,1),a(R-Qe(g)*22,29,b+fi(g)*22,23*M,T*.48,22*M,15068927,0)}}let l=n(!0,!1);l.material.emissive.set(8295858);for(let[x,g]of[[-78,-58],[-75,-99],[46,64],[59,37],[113,-73],[-76,63]])for(let m=-2;m<3;m++)a(x+m*6,32+Ye()*4,g+Ye()*6,6+Ye()*5,3.5+Ye()*5,7,16383487,m===0?1:0);let c=n();c.material.emissive.set(10006485),c.material.transparent=!0,c.material.side=jn,c.material.depthWrite=!1,c.renderOrder=4;let h=[];for(let[x,g,m]of[[16.8,9.6,1.14],[8.2,-29,1.05],[47,-67,1.4],[44,10,1.5],[51,78,1.25],[-41,78,1.44],[-68,-44,1.21],[92,-12,1.46],[24,-117,1.41]]){for(let w of[-1,1]){let M=[1.55,.56,0],A=[-1.48,.6,0],T=[0,.38,.59*w],R=[0,-.16,.33*w];e(M,T,R,16773852),e(A,R,T,16777209),e(M,R,[1.02,-.12,.19*w],13558271),e(A,[-.87,-.12,.18*w],R,15069439),e(M,T,[0,.32,0],14214139),e(A,[0,.32,0],T,16772577),e([.1,1.78,0],[-.48,.31,0],[.09,.36,.31*w],16774887),e([.1,1.78,0],[.09,.36,.31*w],[.8,.32,0],16777215)}let y=n();y.scale.setScalar(m),y.position.set(x,0,g),y.rotation.y=h.length?Ye()*Ug-.88:-.31,h.push(y)}let f=new Pt(8295858),u=new Pt(12875402),d=new Pt(16759483),p=new Pt(16777215);return(x,g,m)=>{t.material.uniforms.eve.value=m,r.material.color.copy(p).lerp(d,m),l.material.emissive.copy(f).lerp(u,m),c.material.emissive.copy(f).lerp(u,m),c.material.opacity=.79-Math.max(0,1-Math.abs(g.position.y-34)/12)*.49,t.position.copy(g.position),l.position.x=Qe(x*.023)*11,c.position.z=Qe(x*.08)*4,h.forEach((y,w)=>{y.position.y=.075+.082*Qe(x*1.98+w),y.rotation.x=.12*Qe(x*2+w),y.rotation.z=.07*fi(x*1.62+w)})}}function Og(){let s=new Us,t=new Re(49,1,.23,660),e=new hc({canvas:document.querySelector("#view"),antialias:!0,powerPreference:"high-performance"});e.outputColorSpace=Ze,s.background=new Pt(8705279),s.fog=new Ns(10081535,.00369);let n=new Hs(16776191,10468598,1.5),i=new qs(16773077,2.05);i.position.set(130,190,90),s.add(n,i),e.shadowMap.enabled=!0,e.shadowMap.type=hs,e.shadowMap.autoUpdate=!1,e.shadowMap.needsUpdate=!0,i.castShadow=!0,i.shadow.mapSize.set(2048,2048),Object.assign(i.shadow.camera,{left:-120,right:120,top:125,bottom:-125,near:40,far:456}),i.shadow.camera.updateProjectionMatrix(),i.shadow.bias=-19e-5,i.shadow.normalBias=.039,i.shadow.radius=1.55;let r=Ag(Ui,s),a=Eg(Ui,s),o=Cg(Ui,s),l=Fg(s),c=Lg(s),h=Pg(Ui,s);s.traverse(w=>{!w.receiveShadow||!w.material?.isMeshLambertMaterial||(w.material.onBeforeCompile=M=>{M.vertexShader=`varying vec3 fiberPos;
`+M.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
fiberPos=position;`),M.fragmentShader=`varying vec3 fiberPos;
`+M.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
 vec2 uvPaper=vec2(fiberPos.x+.876*fiberPos.y,fiberPos.z+.57*fiberPos.y);
 vec3 noise3=fract(floor(uvPaper.xyx*vec3(55.,81.,33.))*.1031);
 noise3+=dot(noise3,noise3.yzx+33.33);
 float fiber=fract((noise3.x+noise3.y)*noise3.z);
 diffuseColor.rgb*=.874+fiber*.151+.077*smoothstep(0.,6.,fiberPos.y);
 diffuseColor.rgb+=vec3(.012,.009,.007)*fiber;`)})});let f=new Pt(16773077),u=new Pt(16751204),d=n.color.clone(),p=new Pt(15842287),x=s.fog.color.clone(),g=new Pt(16749713);function m(){let w=innerWidth,M=innerHeight;t.aspect=w/M,t.updateProjectionMatrix(),e.setPixelRatio(Math.min(1.8,devicePixelRatio,2100/w)),e.setSize(w,M,!1)}m(),addEventListener("resize",m);function y(w,M,A,T,R,b,E=0,I=0){i.color.copy(f).lerp(u,I),n.color.copy(d).lerp(p,I),s.fog.color.copy(x).lerp(g,I),n.intensity=1.5-.23*I,i.intensity=2.05+.21*I,r.update(E+.16),a.update(w),o.update(w),l(w,t,I),c(w,h.group.position,I),h.update(w,M,A,T,R,b),e.render(s,t)}return{S:s,camera:t,draw:y,plane:h}}var Bg=Math.PI*2,Se=Math.sin,sr=Math.cos,zg=(...s)=>new U(...s);function ir(s,t,e){let n=new xe(s,t);return e.add(n),n}function hp(s,t){let e=new te;return e.setAttribute("position",new Ot(s,3)),t&&e.setAttribute("color",new Ot(t,3)),e.computeVertexNormals(),e}function eb(){let s=document.createElement("canvas");s.width=s.height=96;let t=s.getContext("2d");t.translate(48,48),t.fillStyle="#fff";let e=t.createRadialGradient(0,0,0,0,0,46);e.addColorStop(0,"#fff"),e.addColorStop(.18,"#fff8"),e.addColorStop(.99,"#fff0"),t.fillStyle=e,t.fillRect(-48,-48,96,96),t.fillStyle="#fff",t.beginPath(),t.moveTo(-43,0);for(let n=0;n<4;n++)t.quadraticCurveTo(0,0,0,-44),t.rotate(Math.PI/2);return t.fill(),new Zr(s)}function nb(){let s=[],t=[];for(let e=0;e<10;e++){let n=i=>{let r=i%2?.38:.884;return[r*Se(Bg*i/10),r*sr(Bg*i/10),0]};for(let i of[1,-1]){s.push(...n(e),...n(e+1),0,0,i*.32);let r=new Pt([16776112,16757003,16765234,16749833,16761381,16768306,16751370,16772437,16761374,16777166][e]);for(let a=0;a<3;a++)t.push(r.r,r.g,r.b)}}return hp(s,t)}function kg(s,t,e,n){let i=new te,r=[];i.setAttribute("position",new fe(new Float32Array((t+1)*6),3));for(let o=0;o<t*2;o+=2)r.push(o,o+1,o+2,o+1,o+3,o+2);i.setIndex(r);let a=ir(i,new ze({color:e,side:je,transparent:!0,opacity:n,depthWrite:!1}),s);return a.frustumCulled=!1,o=>{let l=i.attributes.position;for(let c=0;c<=t;c++){let[h,f,u,d]=o(c/t);l.setXYZ(c*2,h,f+d,u),l.setXYZ(c*2+1,h,f-d,u)}l.needsUpdate=!0}}function Vg(s){let t=new ze({vertexColors:!0,side:je}),e=nb(),n=eb(),i=new es({map:n,size:.55,transparent:!0,depthWrite:!1,blending:xa}),r=new Ne({uniforms:{time:{value:0},color:{value:new U(1,.588,.01)}},vertexShader:"varying vec3 n,p;void main(){p=position;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`uniform vec3 color;uniform float time;varying vec3 n,p;
 void main(){float s=dot(normalize(n),normalize(vec3(.65,.8,.36)));
 float ph=sin(atan(p.y,p.x)*4.+time*3.);
 gl_FragColor=vec4(mix(color,vec3(1.,1.,.87),.65*pow(max(s,0.),8.)+.3*pow(ph*ph,7.)+.16*max(s,0.))+vec3(0.,.118,.08)*ph,1.);}`}),a=Array.from({length:10},(g,m)=>{let y=new Cn;s.add(y),y.visible=!1;let w=ir(new Ri(3,.147,10,80),r.clone(),y);for(let[R,b,E]of[[2.83,.031,16773032],[3.18,.023,16773032]])ir(new Ri(R,b,5,72),new ze({color:E}),y);let M=ir(e,t,y);M.position.y=3.11;let A=new ns(new te().setFromPoints(Array.from({length:46},(R,b)=>{let E=b*2.4,I=3.12+.56*Se(b*118);return zg(sr(E)*I,Se(E)*I,.2*Se(b*17))})),i);y.add(A);let T=kg(y,62,16776946,.91);return{o:y,band:w,crown:M,glints:A,swirl:T}}),o=new Cn;s.add(o);let l=new ze({color:16768632}),c=new Ii({color:16728628,emissive:9572610});ir(new $n(2.72,1.74,.19),c,o);for(let g of[-1,1]){let m=ir(new $n(1.56,.1,.13),new ze({color:16775898}),o);m.position.set(.643*g,.28,.13),m.rotation.z=.5*g}ir(new Ri(1.87,.052,6,60),l,o);let h=Array.from({length:4},()=>kg(s,54,15007743,.76)),f=new ns(new te().setFromPoints(Array.from({length:68},()=>zg())),i.clone());f.frustumCulled=!1,s.add(f),f.visible=!1;function u(g,m,y,w){a.forEach(({o:M,band:A},T)=>{M.visible=T>=y&&T<g.length,M.visible&&(M.position.copy(g[T]),M.lookAt(T?g[T-1]:m),M.scale.setScalar(w?.845:1),A.material.uniforms.color.value.set(...T===g.length-1?[1,.22,.056]:w?[.13,.77,.78]:[1,.636,.033]))}),f.visible=!1}let d=-10;function p(g,m,y){g>=0&&(a[g].o.visible=!1),f.visible=!0,f.position.copy(y),d=m}function x(g,m,y,w,M,A,T,R,b){if(o.visible=R&&!!T,o.visible&&(o.position.copy(T),o.position.y+=.37*Se(g*1.95),o.lookAt(m.position)),f.visible){let E=(g-d)*1.45,I=f.geometry.attributes.position;E>1&&(f.visible=!1);for(let N=0;N<68;N++){let B=N*2.4,G=(2.6+Se(N*18))*(1+1.54*E);I.setXYZ(N,Se(B)*G,sr(B)*G-E*E*1.8,Se(N*34)*4.9*E)}I.needsUpdate=!0,f.material.size=1.12*(1-E),f.material.opacity=1-E*E}for(let[E,I]of a.entries()){if(!I.o.visible)continue;let N=1-Math.min(1,Math.max(0,(y.distanceTo(I.o.position)-25)/60))*.63;if(I.o.scale.setScalar(N*(I.band.material.uniforms.color.value.x<.9?.84:1)),E===b+2&&I.o.scale.multiplyScalar(.68),I.glints.visible=E===b,I.crown.visible=E<=b+1,E>b+2){I.o.scale.setScalar(1e-5);continue}I.band.material.uniforms.time.value=g,I.crown.rotation.y=.55*Se(g*2+E),I.crown.position.y=3.15+.092*Se(g*2.8+E),I.glints.rotation.z=.425*g,I.swirl(B=>{let G=B*8.8+g*1.71,k=1.74+2.81*B;return[k*sr(G),.62-B*2.58+.38*Se(G),k*Se(G),Se(Math.PI*B)*.075]})}h.forEach((E,I)=>{let N=(I%2?1:-1)*(I<2?5.6:8.6),B=(g*(.35+A*.27)+I*.27)%1;E(G=>{let k=B-G*.19,K=31-42*k,j=N+Se(k*21+I)*1.5;return[y.x+w.x*K+M.x*j,y.y+sr(k*15+I)*1.3+I-2.24,y.z+w.z*K+M.z*j,Se(G*Math.PI)*(.037+.056*A)*Se(B*Math.PI)]})})}return{setRoute:u,hit:p,update:x,hoops:a}}function Gg(s){let t=new ze({side:je,vertexColors:!0}),e=u=>new Pt(u).toArray(),n=e(16776433),i=e(12443391),r=e(16748203),a=e(16768726),o=[],l=new Cn;s.add(l);for(let u of[-1,1]){let d=hp([0,0,.29,.41*u,.17,.2,0,0,-.43,.41*u,.17,.2,.41*u,.17,-.26,0,0,-.43,.41*u,.17,.2,1.24*u,-.014,.28,.41*u,.17,-.26],[...n,...n,...i,...n,...i,...i,...n,...n,...i]),p=new ts(d,t,14);p.frustumCulled=!1,l.add(p),o.push(p)}let c=new ts(hp([-.19,.045,0,0,-.01,-.123,.24,.032,0,-.19,.045,0,0,.042,.13,.24,.032,0],[...r,...a,...a,...r,...r,...a]),t,61);s.add(c),c.frustumCulled=!1;let h=new he,f=new ee;return(u,d,p)=>{for(let x=0;x<14;x++){let g=x%5,m=x*2.4+u*.15;h.position.set((x<5?-4:x<10?66:-48)+sr(m)*32,14.5+Se(u*.8+g)*1.4,-30+Se(m)*34+(x<5?0:x<10?32:43)),h.rotation.set(0,-m-Math.PI,-.23,"YXZ"),h.updateMatrix(),o.forEach((y,w)=>{f.makeRotationZ((w?1:-1)*(.1+.32*Se(u*4.8+x))),f.premultiply(h.matrix),y.setMatrixAt(x,f)})}for(let x of o)x.instanceMatrix.needsUpdate=!0;for(let x=0;x<c.count;x++){if(x<11){let m=(x%2?1:-1)*(3.05+1.81*Se(x*34+u*.54)+x*.237),y=1.66+Se(x*84.92+.8*u)*3.68;h.position.set(d.x+m,d.y+.63*Se(x*40+u*1.12)-1.26+sr(x*29.95+u*.78)*1.59,d.z+y),h.rotation.set(u+x*.61,u+x*3.57,Se(x+u)*.4),h.scale.setScalar((.87+.27*Se(x*3.16))*Math.exp(-p*1.4)),h.updateMatrix(),c.setMatrixAt(x,h.matrix);continue}let g=(m,y)=>(m%y+y*1.5)%y-y*.5;h.position.set(d.x+g(x*23.567-d.x+u*.89,34)+.6*Se(u+x),d.y+g(x*11.273-d.y-u*.898,15)+.51*Se(x+u*1.8),d.z+g(x*14.746-d.z-u*.54,34)),h.rotation.set(u*1.54+x*.64,u+x*3.57,Se(x+u)*.87),h.scale.setScalar(.57+.36*Se(x*2.82)),h.updateMatrix(),c.setMatrixAt(x,h.matrix)}c.instanceMatrix.needsUpdate=!0}}var Hg=()=>Qt(["\u706F\u5854\u6765\u4FE1","\u795E\u793E\u7684\u98CE\u94C3","\u6D77\u8FB9\u7684\u7EA6\u5B9A","\u8F66\u7AD9\u660E\u4FE1\u7247","\u4E91\u4E0A\u7684\u4FE1"],"\u706F\u53F0\u306E\u624B\u7D19|\u795E\u793E\u306E\u98A8\u9234|\u6D77\u306E\u7D04\u675F|\u99C5\u306E\u7D75\u8449\u66F8|\u96F2\u306E\u4E0A\u3078".split("|"),["Lighthouse Mail","Shrine Bell","Sea Promise","Rail Postcard","Above the Clouds"]),Hu=()=>Qt(["\u706F\u4EAE\u4E86\uFF0C\u7B49\u4F60\u9760\u5CB8\u7684\u90A3\u665A\uFF0C\u6211\u5728\u6D77\u4E0A\u753B\u4E86\u4E94\u9897\u661F\u3002","\u542C\u89C1\u98CE\u94C3\u4E86\u5417\uFF1F\u6BCF\u9635\u98CE\u91CC\uFF0C\u90FD\u85CF\u7740\u4E00\u58F0\u5E73\u5B89\u3002","\u8FD9\u7247\u6D77\u66FF\u6211\u4EEC\u4FDD\u7BA1\u7740\u590F\u5929\u3002\u522B\u5FD8\u4E86\u660E\u5E74\u4E5F\u6765\u3002","\u6211\u5728\u672B\u73ED\u7535\u8F66\u9760\u7A97\u7684\u4F4D\u7F6E\uFF0C\u7ED9\u4F60\u7559\u4E86\u4E00\u4E2A\u5EA7\u4F4D\u3002","\u98DE\u8FC7\u7FA4\u5C9B\uFF0C\u624D\u77E5\u9053\u7B2C\u4E00\u5C01\u4FE1\u5199\u7ED9\u4E86\u81EA\u5DF1\u3002"],["\u706F\u308A\u304C\u3064\u3044\u305F\u3002\u6D77\u306B\u661F\u3092\u4E94\u3064\u63CF\u3044\u305F\u3088\u3002","\u98A8\u9234\u304C\u805E\u3053\u3048\u308B\uFF1F\u98A8\u306B\u7948\u308A\u3092\u8FBC\u3081\u305F\u3088\u3002","\u6D77\u304C\u590F\u3092\u9810\u304B\u3063\u3066\u304F\u308C\u308B\u3002\u307E\u305F\u6765\u5E74\u3002","\u7D42\u96FB\u306E\u7A93\u969B\u3001\u541B\u306E\u5E2D\u3092\u7A7A\u3051\u3066\u304A\u3044\u305F\u3002","\u6700\u521D\u306E\u624B\u7D19\u306F\u81EA\u5206\u306B\u5B9B\u3066\u305F\u3082\u306E\u3060\u3063\u305F\u3002"],["I drew five stars upon the sea to guide you home.","Can you hear it? A wish for safe travels on every breeze.","The sea will hold our summer. Come back next year.","I saved a window seat for you on the last train.","The very first letter was addressed to myself."]);var Wu=[[[0,8.5,30],[-3,6.93,6.4],[.1,9.2,-19],[4.5,11.1,-40],[5.4,8.3,-55],[8,8.4,-69]],[[24,10,-108],[48,13,-96],[68,9,-70],[66,6,-44],[52,7,-27],[34,8,-17]],[[50,9,-21],[73,14,-13],[106,9,3],[115,8,29],[104,11,54],[77,8,67],[47,6,69],[19,10,78]],[[-33,10,87],[-59,9,74],[-83,13,53],[-84,12,29],[-64,18,12],[-40,25,12],[-15,21,10],[1,12,7]],[[0,13,-27],[-21,22,-42],[-46,29,-61],[-69,39,-78],[-66,36,-100],[-39,24,-116],[-9,12,-113],[15,11,-105]],[[-2,6,46],[3,4.6,22],[-4,5,-2],[4,7,-27],[22,6,-45],[47,4.5,-43],[55,7,-19],[41,6,2],[40,5,28]],[[-55,11,53],[-54,8,28],[-53,10,-4],[-55,12,-31],[-77,14,-46],[-99,7,-32],[-103,9,-5],[-89,11,15],[-84,12,42],[-75,10,67]],[[6,16,70],[29,24,55],[46,31,31],[66,38,8],[83,31,-17],[65,22,-38],[46,9,-56],[33,12,-78],[35,14,-108],[9,15,-118]]],rr=[0,0,0,0,0,15,17,20],Xu=[[8,8,-68],[22,7,13],[76,9,-37],[-3,11,-18],[3,12,75],[-63,12,-30],[-84,12,45],[62,34,53]],ar=()=>Hg().concat(Qt(["\u6D6A\u5C16\u901F\u9012","\u98CE\u8F66\u7ED5\u884C","\u4E91\u6D77\u63A5\u529B"],["\u6CE2\u4E57\u308A\u901F\u9054","\u98A8\u8ECA\u56DE\u308A","\u96F2\u6D77\u30EA\u30EC\u30FC"],["Surf Sprint","Windmill Run","Cloud Relay"])),Na=()=>Qt(["\u767D\u706F\u5854","\u98CE\u94C3\u795E\u793E","\u4E1C\u6E2F","\u6D77\u8857\u8F66\u7AD9","\u5357\u5CAC","\u98CE\u8F66\u82B1\u7530","\u7D2B\u85E4\u6865","\u4E91\u4E2D\u82B1\u7B3A"],["\u767D\u3044\u706F\u53F0","\u98A8\u9234\u795E\u793E","\u6771\u306E\u6E2F","\u6D77\u8857\u99C5","\u5357\u306E\u5CAC","\u98A8\u8ECA\u306E\u4E18","\u85E4\u306E\u6A4B","\u96F2\u306E\u82B1\u4FBF\u308A"],["Beacon","Bell shrine","East port","Seaside rail","South cape","Flower mill","Wisteria bridge","Cloud letter"]),qu=()=>Qt(["\u706F\u5854\u5B88\u591C\u4EBA\u7684\u4E66\u7B7E\uFF0C\u662F\u4E00\u7247\u6652\u5E72\u7684\u6D77\u85FB\u3002","\u6A90\u4E0B\u54CD\u4E86\u4E24\u58F0\u3002\u539F\u6765\u5C0F\u732B\u4E5F\u6765\u6C42\u4E86\u6674\u5929\u3002","\u660E\u5929\u7684\u6E21\u8F6E\u4F1A\u634E\u6765\u7B2C\u4E00\u7BEE\u9752\u67E0\u3002","\u672B\u73ED\u8F66\u8FC7\u5F2F\u65F6\uFF0C\u6574\u5EA7\u5C71\u8DDF\u7740\u4EAE\u4E86\u8D77\u6765\u3002","\u9000\u6F6E\u540E\u90A3\u6761\u7EC6\u7EC6\u7684\u767D\u7EBF\uFF0C\u662F\u56DE\u5BB6\u7684\u8DEF\u3002","\u628A\u79CD\u5B50\u4EA4\u7ED9\u98CE\uFF0C\u660E\u5E74\u6625\u5929\u5C31\u80FD\u8BFB\u5230\u56DE\u4FE1\u3002","\u6865\u8FB9\u90A3\u67B6\u7D2B\u85E4\uFF0C\u6BD4\u7237\u7237\u7684\u90AE\u5C40\u8FD8\u5927\u4E24\u5C81\u3002","\u4E91\u4F1A\u53D8\u6210\u96E8\uFF0C\u4FE1\u7EC8\u7A76\u8981\u843D\u8FDB\u8C01\u7684\u638C\u5FC3\u3002"],["\u681E\u306F\u4E7E\u3044\u305F\u6D77\u85FB\u3060\u3002","\u732B\u3082\u6674\u308C\u3092\u7948\u3063\u305F\u3002","\u660E\u65E5\u306E\u8239\u3067\u9752\u3044\u30EC\u30E2\u30F3\u304C\u5C4A\u304F\u3002","\u7D42\u96FB\u304C\u66F2\u304C\u308A\u3001\u5C71\u304C\u5149\u3063\u305F\u3002","\u6F6E\u304C\u5F15\u304F\u3068\u5BB6\u8DEF\u304C\u73FE\u308C\u308B\u3002","\u7A2E\u3092\u98A8\u306B\u8A17\u305D\u3046\u3002\u8FD4\u4E8B\u306F\u6765\u6625\u3002","\u85E4\u306E\u6728\u306F\u90F5\u4FBF\u5C40\u3088\u308A\u4E8C\u3064\u5E74\u4E0A\u3002","\u96F2\u306F\u96E8\u306B\u3002\u624B\u7D19\u306F\u541B\u306E\u624B\u306B\u3002"],["The keeper marks his page with dried kelp.","Even the cat came to pray for sunshine.","The ferry will bring the first green limes.","As the last train turned, the hill lit up.","The low tide draws a pale line home.","Send the seeds by wind. Spring will reply.","The wisteria is two years older than the post office.","Clouds turn into rain. Letters land in open hands."]);var{min:qg,max:xn,sin:Yu,cos:Zu,atan2:Ju,hypot:$u,abs:Wg}=Math,fs=(...s)=>new U(...s),tn=(s,t,e)=>qg(e,xn(t,s)),Ku=s=>Ju(Yu(s),Zu(s)),di=(s,t,e,n)=>s+(t-s)*(1-Math.exp(-e*n)),Xg=[...nr,...Tn];function ju(s,t){let e=2.5;if(t<81&&t>-88){let n=xn(t-68,-76-t),i=er(t);e=xn(e,11-1.4*xn(0,s-i+1,n,-45-s),19.6-xn(0,s-i+7,-43-s,n)*1.72)}for(let n=0;n<Xg.length;n++){let[i,r,a]=Xg[n],o=$u(s-i,t-r);o>a+13||(e=xn(e,n===6||n===7?10.9-xn(0,o-a-5):11.8-xn(0,o-a+1)*1.34),(n===1||n===4||n===5)&&(e=xn(e,24.2-1.39*xn(0,o-4.3))))}return e}var Qu=class{constructor(t,e,n){this.p=fs(),this.s=t,this.hit=e,this.turn=n,this.points=Xu.map(i=>fs(...i))}prepare(t=!1,e=-1,n=!1){let i=this.s;this.active=!1,this.free=t,this.pin=e,this.path=Wu[i.route].map(c=>fs(...c)),this.home=this.path.shift(),this.express=!t&&i.route>=5;let r=i.gate=tn(i.gate,0,this.path.length-1);n||this.p.copy(t?fs(0,8.5,30):r?this.path[r-1]:this.home),this.elapsed=i.seconds,this.charge=100,this.thrust=0,this.cool=0,this.takeoff=0,this.speed=0,this.bank=0,this.steered=0,this.grace=0,this.lift=0,this.refresh();let[a,o]=this.target?this.aim(this.target):[0,0],l=!n&&(!r&&i.route===0&&!t||t&&e<0);this.yaw=this.heading=l?0:a,this.pitch=l?0:o,this.elevation=this.pitch}refresh(){if(!this.free){this.target=this.path[this.s.gate];return}let t=this.pin,e=1/0;t<0&&this.points.forEach((n,i)=>{!this.s.found[i]&&n.distanceToSquared(this.p)<e&&(e=n.distanceToSquared(this.p),t=i)}),this.index=t,this.target=this.points[t]}aim(t){let e=t.clone().sub(this.p);return[Ju(e.x,-e.z),Ju(e.y,$u(e.x,e.z)),e.length()]}step(t,e,n,i){if(!this.active)return;this.takeoff+=t;let r=this.p,a=this.s,o=a.gate,l=this.target,[c,h,f]=l?this.aim(l):[this.yaw,0,100];this.steered=e||n?.63:xn(0,this.steered-t),this.grace=xn(0,this.grace-t);let u=a.assist&&(!this.free||this.pin>=0)&&this.steered===0&&l,d=Ku(c-this.yaw),p=u?tn(d*3.25,-2.04,2.04):e*1.68,x=u?tn(h,-.77,.77):n*.71;this.grace>0&&(p=0,x=.095),this.yaw+=p*t,this.pitch=di(this.pitch,x,5.25,t),this.bank=di(this.bank,-p*.422,5.6,t),this.cool=xn(0,this.cool-t);let g=i&&this.charge>0&&!this.cool;this.thrust=di(this.thrust,g?1:0,5.4,t),this.charge=tn(this.charge+t*(g?-28:r.y<5.5?18:7),0,100),this.charge||(this.cool=1.45);let m=(this.express?12:10.4)+this.thrust*9.35-2*Yu(this.pitch);u&&(m*=tn(1.13-Wg(d)*.7-Wg(h-this.pitch)*.42,.245,1)),this.speed=di(this.speed,m,3.9,t);let y=r.clone(),w=Yu(this.yaw),M=-Zu(this.yaw);r.addScaledVector(fs(w*Zu(this.pitch),Yu(this.pitch),M*Zu(this.pitch)),this.speed*t);let A=ju(r.x,r.z),T=ju(r.x+w*4.5,r.z+M*4.5);if(r.y=tn(r.y+xn(0,T-r.y-1.2)*t*3.6,A,51),this.lift=di(this.lift,(r.y-y.y)/xn(.04,t*this.speed),5,t),$u(r.x,r.z)>148){let I=146/$u(r.x,r.z);r.x*=I,r.z*=I,this.yaw=Ju(-r.x,r.z),this.grace=.62,this.turn()}if(this.heading+=Ku(this.yaw-this.heading)*(1-Math.exp(-t*7)),this.elevation=di(this.elevation,this.pitch,4,t),this.free){this.refresh();let I=this.points.findIndex((N,B)=>(this.pin===B||!a.found[B])&&r.distanceTo(N)<4.5);I>=0&&(I===this.pin&&(this.pin=-1),this.hit(I,0),this.refresh());return}this.elapsed+=t;let R=(o?this.path[o-1]:this.home).clone().sub(l).normalize(),b=y.clone().sub(l).dot(R),E=r.clone().sub(l).dot(R);if(f<4.6&&(b*E<=0||f<.62)){let I=y.lerp(r,b===E?0:tn(b/(b-E),0,1)).distanceTo(l);I<(this.express?2.54:3.04)&&(this.charge=qg(100,this.charge+(I<1.12?38:13)),this.hit(o,I),this.refresh())}}};var ds=s=>s.filter(Boolean).length,Fa=()=>Qt("\u81EA\u7531\u98DE\u884C","\u81EA\u7531\u98DB\u884C","Free flight"),Yg=()=>Et.assist?Qt("\u8F85\u52A9","\u88DC\u52A9","Assist"):Qt("\u624B\u52A8","\u624B\u52D5","Manual"),tf=()=>[Qt("\u822A\u7EBF","\u822A\u8DEF","Routes"),Qt("\u7FA4\u5C9B\u5730\u56FE","\u5CF6\u3081\u3050\u308A","Atlas"),Qt("\u4FE1\u7EB8","\u4FBF\u7B8B","Paper")],ib=()=>Qt(["\u6731\u7EA2\u90AE\u6233","\u6674\u6D77\u84DD","\u6A31\u82B1\u7B3A"],["\u6731\u5370","\u9752\u3044\u6D77","\u685C\u4FBF\u7B8B"],["Vermilion","Azure","Blossom"]),Ua=s=>!s||s===1&&ds(Et.stamps.slice(0,5))>=2||s===2&&ds(Et.found)>=4;function sb(s){let t=(a,o)=>[150+a,128+o],e=(a,o)=>t(a,o).join(","),n=Array.from({length:37},(a,o)=>e(er(o*4-76),o*4-76)).join(" "),i=[...nr,...Tn];return'<div class="atlaswrap">'+('<svg class="atlas" viewBox="0 0 300 261" role="img" aria-label="Fuu"><defs><pattern id="waves" patternUnits="userSpaceOnUse" width="24" height="15"><path d="M1 6 q3 3 6 0 q3 3 6 0" stroke="#f6ffff" stroke-width=".7" fill="none" opacity=".48"/></pattern></defs><rect fill="url(#waves)" width="300" height="261"/><path d="M 12 32 L 19 10 L 26 32 L 19 25Z" fill="#21587d"/><text x="19" y="43">N</text><polygon stroke="#fff1c5" stroke-linejoin="round" stroke-width="4" fill="#81bd76" points="108,52 '+n+' 108,196 104,182 107,165 102,152 104,114 99,105 106,91 102,71"/><path stroke="#935748" stroke-width="2" stroke-dasharray="3 1" fill="none" d="M134 56 Q 124 118 136 193"/>'+Array.from({length:16},(a,o)=>'<g transform="translate('+(114+Math.sin(o*5)*3)+" "+(60+o*8.2)+')"><path d="M -4 2 0 -5 4 2Z" fill="#51875a"/><rect x="4" width="6" height="5" fill="#ffecb5"/><path d="M3 0 L 7 -4 L11 0Z" fill="'+(o%2?"#bc6140":"#344870")+'"/></g>').join("")+i.map(([a,o,l],c)=>'<g transform="translate('+t(a,o).join(" ")+')"><circle r="'+(l+4)+'" fill="#c4f0e3"/><circle r="'+l+'" fill="#8bc469" stroke-width="2.1" stroke="#fff4c3"/>'+(c===1||c===4?'<path d="M-5 5 -3 -8 3 -8 5 5Z" fill="#fff4e1"/><path fill="#c63e32" d="M-6 -7 0 -14 6 -7Z"/><rect x="-2" y="-6" width="4" height="4" fill="#ffc74c"/>':c===0||c===3?'<path d="M -5 5v-9M5 5v-9M-9 -5h18M-8 -1h16" stroke="#ac3225" stroke-width="2.2"/>':c===5?'<path d="M-6 6 -4 -6 4 -6 6 6Z" fill="#fbeacf"/><path d="M-7 2L6 -9M-6 -9 7 2" stroke="#a54534" stroke-width="2.2"/>':'<path d="M -6 4 l 5 -10 l 4 6 l 3 -3 l 3 7z" fill="#448969"/>')+"</g>").join("")+'<path d="M55 171 Q65 163 78 171" fill="none" stroke="#d76539" stroke-width="3"/>'+(s.free?"":'<polyline fill="none" stroke="#c84629" stroke-dasharray="4 2" stroke-width="1.6" points="'+Wu[Et.route].map(([a,o,l])=>e(a,l)).join(" ")+'"/>')+Xu.map(([a,o,l],c)=>'<g data-a="pin'+c+'" transform="translate('+t(a,l).join(" ")+')"><circle r="11.4" fill="'+(Et.found[c]?"#267970":"#fff8dd")+'" stroke="'+(s.pin===c?"#ec4840":"#c58d54")+'" stroke-width="1.25"/><text y="3.8" style="fill:'+(Et.found[c]?"white":"#924428")+'">'+(c+1)+"</text></g>").join("")+'<g pointer-events="none" transform="translate('+t(s.p.x,s.p.z).join(" ")+") rotate("+s.yaw*180/Math.PI+')"><path d="M0 -9 6 6 0 3 -6 6Z" stroke="#fff9de" fill="#e33028"/></g></svg>')+'<div class="poi">'+Na().map((a,o)=>ye("pin"+o,(Et.found[o]?"\u2713 ":o+1+" \xB7 ")+a,s.pin===o)).join("")+"</div></div><p>"+Qt("\u70B9\u51FB\u5730\u6807\u5207\u6362\u5230\u81EA\u7531\u98DE\u884C\u3002\u5F00\u542F\u8F85\u52A9\u4F1A\u5BFC\u822A\u5230\u4FE1\u4EF6\uFF0C\u624B\u52A8\u98DE\u884C\u8BF7\u8DDF\u968F\u7F57\u76D8\u3002","\u5CF6\u3092\u9078\u3093\u3067\u81EA\u7531\u98DB\u884C\u3078\u3002\u88DC\u52A9\u3067\u81EA\u52D5\u6848\u5185\u3001\u624B\u52D5\u3067\u306F\u7F85\u91DD\u76E4\u3092\u8FFD\u304A\u3046\u3002","Choose a stop to fly there. Assist guides you to its letter. In manual flight follow the compass.")+'</p><div class="row">'+ye("free",Fa(),!0)+ye("album","\u2709 "+Qt("\u6F02\u6D41\u4FE1","\u6F02\u6D41\u4FBF","Drift mail")+" "+ds(Et.found)+"/8")+"</div>"}function Zg(s,t){let e="",n=["routes","map","paper"].indexOf(t);if(n===-1&&(n=1),t==="routes"?e='<div class="tracks">'+ar().map((i,r)=>(r===5?"<h3>"+Qt("\u9650\u65F6\u901F\u9012","\u901F\u9054\u30EC\u30FC\u30B9","Express runs")+"</h3>":"")+"<div>"+ye("to"+r,"<i>"+(Et.medals[r]?"\u2605":Et.stamps[r]?"\u2713":r+1)+"</i><span>"+i+"</span><small>"+(Et.best[r]?Et.best[r]+" s":rr[r]?"\u2264 "+rr[r]+" s":"\u2013")+"</small>",r===Et.route&&!s.free)+"</div>").join("")+"</div><p>"+Qt("\u901F\u9012\u91D1\u661F\u9700\u8981\u9650\u65F6\u9001\u8FBE\uFF0C\u5E76\u5728\u81F3\u5C11\u4E94\u9053\u73AF\u524D 7 \u7C73\u5185\u70B9\u6309\u98CE\u6761\u76D6\u6233\u3002","\u5236\u9650\u5185\u306B\u5230\u7740\u3057\u3001\u8F2A\u306E\u624B\u524D7m\u3067\u98A8\u3092\u62BC\u3057\u30665\u679A\u4EE5\u4E0A\u306E\u5370\u3092\u7372\u5F97\u3057\u3088\u3046\u3002","For a gold express star, beat the time and tap boost within 7 m of at least five gates.")+'</p><div class="row">'+ye("free",Fa())+ye("album","\u2709 "+Qt("\u5DF2\u5BC4\u51FA\u7684\u4FE1","\u914D\u9054\u8A18\u9332","Postbox"))+"</div>"+(Et.oldBest&&Object.keys(Et.oldBest).length?"<details><summary>"+Qt("\u65E7\u822A\u7EBF\u8BB0\u5F55","\u65E7\u822A\u8DEF\u306E\u8A18\u9332","Original times")+"</summary>"+Object.entries(Et.oldBest).filter(([i,r])=>r>0&&i>=0&&i<5).map(([i,r])=>"<div>"+ar()[i]+"\u3000"+Number(r)+" s</div>").join("")+"</details>":""):t==="map"?e=sb(s):t==="paper"?e='<div class="papers">'+ib().map((i,r)=>ye("skin"+r,'<svg viewBox="0 0 124 68"><path d="M58 4 5 57 49 46 61 62 69 45 119 55Z" stroke="#ccc2ae" fill="'+["#fff9ef","#c9efff","#ffd6df"][r]+'"/><path d="M58 4 49 46 61 62 69 45Z" fill="#9c8b9150"/><path d="M13 50 22 55 M18 45 28 53 M101 39 94 51 M107 45 102 53" stroke="'+["#ca3431","#1c7798","#c44174"][r]+'" stroke-width="3"/></svg>'+i+(Ua(r)?"":" \u25C7"),Et.skin===r)).join("")+"</div><p>"+Qt("\u5BC4\u51FA\u4E24\u5C01\u4E0D\u540C\u7684\u666E\u901A\u4FE1\uFF0C\u89E3\u9501\u6674\u6D77\u84DD\u3002\u627E\u9F50\u4EFB\u610F\u56DB\u5C01\u6F02\u6D41\u4FE1\uFF0C\u89E3\u9501\u6A31\u82B1\u7B3A\u3002","\u901A\u5E38\u4FBF\u30922\u7A2E\u985E\u5C4A\u3051\u308B\u3068\u9752\u3001\u6F02\u6D41\u4FBF4\u901A\u3067\u685C\u304C\u958B\u304F\u3002","Deliver two different regular letters for Azure. Collect four drift letters for Blossom.")+"</p><p>\u2726 "+Qt("\u7D2F\u8BA1\u6B63\u4E2D","\u4E2D\u592E\u901A\u904E","Bullseyes")+" "+Et.precise+"\u3000\xB7\u3000"+Qt("\u6700\u9AD8\u8FDE\u51FB","\u6700\u5927\u9023\u7D9A","Best streak")+" \xD7"+Et.record+"</p>":e='<div class="book">'+[...Hu(),...qu()].map((i,r)=>{let a=r<5?Et.stamps[r]:Et.found[r-5];return"<article><strong>"+(a?"\u2709 ":"\u25C7 ")+(r<5?ar()[r]:Na()[r-5])+"</strong>"+(a?"<div>"+i+"</div>":"")+"</article>"}).join("")+"</div>",dr("Fuu\u3000\u2709","<nav>"+tf().map((i,r)=>ye(["routes","map","paper"][r],i,t!=="album"&&r===n)).join("")+"</nav>"+e),t==="paper")for(let i of document.querySelectorAll("#pop .papers button"))i.disabled=!Ua(+i.dataset.a.at(-1))}function Jg(s){dr(Qt("\u98CE\u4E4B\u90AE\u4FBF","\u98A8\u306E\u90F5\u4FBF","Wind Post"),"<p>"+Qt("\u62D6\u52A8\u6216\u7528\u65B9\u5411\u952E\u3001WASD \u64CD\u7EB5\u98DE\u673A\u3002\u70B9\u51FB\u98CE\u6761\u6216\u6309\u4F4F\u7A7A\u683C\u52A0\u901F\uFF0C\u4F4E\u7A7A\u63A0\u6D77\u56DE\u98CE\u66F4\u5FEB\u3002\u8F85\u52A9\u5F00\u542F\u65F6\u677E\u624B\u5373\u53EF\u81EA\u52A8\u7A7F\u73AF\u3002","\u30C9\u30E9\u30C3\u30B0\u30FB\u77E2\u5370\u30FBWASD\u3067\u64CD\u7E26\u3002\u98A8\u30DC\u30BF\u30F3\u9577\u62BC\u3057\u3001\u307E\u305F\u306F\u7A7A\u767D\u3067\u52A0\u901F\u3002\u6D77\u9762\u8FD1\u304F\u3067\u98A8\u304C\u56DE\u5FA9\u3002\u88DC\u52A9\u4E2D\u306F\u6307\u3092\u96E2\u3057\u3066\u6B21\u306E\u8F2A\u3078\u3002","Drag or steer with arrows or WASD. Hold the wind meter or Space for speed. Skim the sea to refill faster. Release steering for assisted turns.")+'</p><div class="row">'+ye("close",Qt("\u7EE7\u7EED","\u7D9A\u3051\u308B","Resume"),!0)+ye("map",tf()[1])+ye("routes",tf()[0])+ye("paper",tf()[2])+ye("free",Fa())+ye("eve",Et.eve?Qt("\u2600 \u5207\u56DE\u6674\u663C","\u2600 \u663C\u3078","\u2600 Daylight"):Qt("\u263D \u5207\u5230\u9EC4\u660F","\u263D \u5915\u66AE\u308C\u3078","\u263D Sunset"))+ye("reset",s.free?Qt("\u8FD4\u56DE\u9001\u4FE1","\u914D\u9054\u3078","Back to mail"):Qt("\u91CD\u98DE","\u3084\u308A\u76F4\u3059","Restart"))+"</div>"+Cp())}var rb={F:[41,48,57,64,67],G:[43,50,59,62,69],Em:[40,47,55,62,67],Am:[45,52,55,60,64],Dm:[38,45,53,60,64],Gsus:[43,50,57,60,65],C:[36,43,52,60,64],C_E:[40,48,55,60,62],G_B:[35,43,50,59,62],F_A:[45,48,53,60,67],Am_G:[43,48,57,60,64],D_Fs:[42,50,57,62,64]},$g=[["F",0,69,2,72,3,74,4.5,72],["G",0,67,3,69,4,71],["Em",0,67,2,71,3,76,5,74],["Am",0,72],["Dm",.5,69,2,72,3,74,5,76],["Gsus",0,77,2,76,3,74,4,69],["C",0,67,3,64],["C_E",4,67,5,69],["F",0,72,2,74,3,76,5,79],["G",0,74,3,71,4,69,5,67],["Em",0,71,2,74,3,76,4.5,79],["Am",0,81,3,79,5,76],["Dm",0,77,2,76,3,74,5,69],["Gsus",0,72,2,69,3,67],["C",0,72],["G_B",3,67,4,71,5,74],["Am",0,76,3,72],["Am_G",1,69,2,72,3,76,5,74],["F",0,72,4,69],["C_E",0,67,3,64,5,67],["Dm",0,65,2,69,3,72,5,74],["D_Fs",0,76,3,74,4,69],["Gsus",0,72,2,74,3,79],["G",2,74,3,71,5,67],["F",0,69,2,72,3,74,4.5,72],["G",0,67,3,69,4,71],["Em",0,67,2,71,3,76,5,79],["Am",0,81,3,79,4,76,5,72],["F_A",0,74,2,72,3,69],["Gsus",.5,67,2,69,3,74,5,71],["C",0,72,3,67,4,64],["C_E",0,60]],Kg=s=>Math.max(0,Math.min(1,s)),ab={felt:[[1,.63,1.24],[1.0017,.2,1.03],[1.002,.24,.18],[2.001,.34,.58],[3.004,.17,.42],[4.009,.14,.16],[5.02,.091,.12],[6.044,.088,.06],[8.085,.061,.036]],silk:[[1,.76,.78],[2.002,.37,.51],[3.008,.115,.26],[4.016,.23,.31],[5.03,.076,.12],[7.057,.082,.09],[8.11,.09,.052]],glass:[[1,.62,1.39],[1.003,.31,1.13],[2.75,.16,.59],[5.38,.074,.29],[8.87,.052,.14]]};function ob(s,t,e,n){let r=e==="silk",a=e==="felt",o=24e3*(r?2:4),l=s.createBuffer(1,o,24e3),c=l.getChannelData(0),h=440*2**((n-69)/12);for(let[p,x,g]of ab[e]){if(p*h>24e3*.43)break;let m=2*Math.PI*p*h/24e3,y=g*(a?2**((60-n)/55):1),w=Math.exp(-1/(24e3*y)),M=2*Math.cos(m)*w,A=w*w,T=0,R=Math.sin(m)*x,b=Math.min(o,Math.ceil(24e3*y*7));for(let E=0;E<b;E++){c[E]+=R;let I=M*R-A*T;T=R,R=I}}let f=24e3*(a?.005:.003),u=r?.17:a?.12:.009,d=0;for(let p=0;p<o;p++)p<1200&&(d+=.21*(t()*2-1-d),c[p]+=u*d*(1-p/1200)**3),c[p]*=Math.min(1,p/f,(o-1-p)/2400);return l}function lb(s,t,e){let n=s.createGain();n.connect(t);let i=s.createConvolver(),r=s.createBuffer(2,Math.ceil(s.sampleRate*1.85),s.sampleRate);for(let f=0;f<2;f++){let u=r.getChannelData(f),d=0;for(let p=0;p<u.length;p++){d+=.44*(e()*2-1-d);let x=p/s.sampleRate;u[p]=.044*d*Kg((x-.033)/.06)*(1-p/u.length)**3}for(let p of[.023,.039,.067])u[Math.floor(s.sampleRate*(p+.004*f))]=.23}i.normalize=!1,i.buffer=r;let a=s.createGain();a.gain.value=.255,n.connect(a).connect(i).connect(t);let o=new Map;function l(f,u,d,p,x,g){let m=f+u;o.has(m)||o.set(m,ob(s,e,f,u));let y=s.createBufferSource();y.buffer=o.get(m);let w=s.createGain(),M=s.createStereoPanner();M.pan.value=g,y.connect(w).connect(M).connect(n);let A=d+e()*.013,T=A+Math.min(p,y.buffer.duration),R=Math.min(p*.45,f==="felt"?.53:.75),b=(e()-.5)*3;y.detune.setValueAtTime(b+(f==="silk"?15:2),A),y.detune.setTargetAtTime(b,A,.039),w.gain.setValueAtTime(x*(.93+.13*e()),A),w.gain.setTargetAtTime(0,T-R,R/6),y.start(A),y.stop(T)}let c=0,h=s.currentTime+.11;return function(u){if(h<u&&(h=u+.045),h>u+.38)return;let[d,...p]=$g[c],x=rb[d],g=c>=16&&c<24,m=c%8===7,y=.344+.007*Math.sin(c*1.33)+(m?.023:0),w=g?.84:1,M=T=>h+T*y+(T%2===1?.013:0);l("felt",x[0],h,2.68,.034*w,-.19),l("felt",x[1],M(.98),1.92,.021*w,-.26);let A=c%2?[3,2,4,3]:[2,4,3,2];for(let T=0;T<4;T++){if(m&&T>=2||T===3&&c%4===2)continue;let R=g?T===1:T>0;l(R?"silk":"felt",x[A[T]],M(2+T),1.68,(T===1?.022:.016)*w,R?.36:-.12)}for(let T=0;T<p.length;T+=2){let R=p[T],b=p[T+1],E=Math.min(3.5,((p[T+2]??6)-R)*y+.74),I=R%3===0?1:.82;l(g?"silk":"felt",b,M(R),E,.047*I*w,.065)}[3,6,14,18,22,30].includes(c)&&(l("glass",x[3]+19,M(3.08),3.35,.011,-.39),l("glass",x[3]+12,M(4.98),3.01,.008,.42)),h+=6*y,c=(c+1)%$g.length}}function cb(s,t,e){let n=s.createBuffer(2,3*s.sampleRate,s.sampleRate);for(let g=0;g<2;g++){let m=n.getChannelData(g);for(let y=0;y<m.length;y++)m[y]=2*e()-1}let i=s.createBuffer(1,14400,24e3),r=i.getChannelData(0);for(let g of[0,2680])for(let m=0;m<7200;m++){let y=m/24e3;r[g+m]+=Math.min(1,1e3*y)*(.37*(e()-.5)*Math.exp(-68*y)+.15*Math.sin(2*Math.PI*225*y)*Math.exp(-35*y)+.047*Math.sin(2*Math.PI*683*y)*Math.exp(-23*y))}function a(g,m,y){let w=s.createBufferSource(),M=s.createBiquadFilter(),A=s.createStereoPanner(),T=s.createGain();return w.buffer=g,w.loop=!0,w.playbackRate.value=y,M.type=g===i?"lowpass":"bandpass",M.Q.value=m,T.gain.value=0,w.connect(M).connect(A).connect(T).connect(t),w.start(0,e()*g.duration),(R,b,E,I,N,B)=>{M.frequency.setTargetAtTime(E,R,N),A.pan.setTargetAtTime(I,R,N),T.gain.setTargetAtTime(b,R,N),B&&w.playbackRate.setTargetAtTime(B,R,N)}}let o=a(n,.58,.82),l=a(n,.87,1.07),c=a(n,.67,.93),h=a(n,1.28,.745),f=a(n,1.8,.61),u=a(i,0,1),d=-1,p=0,x=0;return function(m,y,w,M,A,T){let R=m-d;if(R<.03)return;d=m;let b=(.5+.5*Math.sin(y*.87+.52*Math.sin(y*.27)))**1.9,E=(.5+.5*Math.sin(y*.87-.76+.52*Math.sin(y*.27)))**3,I=Kg(w/19),N=Math.max(-1,Math.min(1,M*1.22)),B=.86+.09*Math.sin(4.6*y)+.05*Math.cos(8.33*y),G=1-.54*I;o(m,(.016+.022*b)*G,345+275*b,-.15,.19),l(m,(.002+.009*E)*G,1800+620*E,.22,.16),c(m,(.002+.037*I+.019*A)*B,225+370*I+160*A,N*.44,.067),h(m,(.006*I+.009*Math.abs(N)+.01*A)*B,910+610*I+840*A,N*.61,.049);let k=Math.max(-1,Math.min(1,(T-p)*1.5/R));x+=(k-x)*(1-Math.exp(-R*5)),p=T,f(m,.18*T,140+x*21+T*34,-x*.58,.12),u(m,.185*T,950+T*2100,-x*.68,.085,1.03+.12*x)}}function jg(){let s,t,e,n,i,r=!0,a=!1;function o(){if(!s)return;let h=r&&!document.hidden;if(a===h)return;a=h,clearTimeout(i);let f=s.currentTime,u=t.gain;u.cancelScheduledValues(f),u.setValueAtTime(u.value,f),u.linearRampToValueAtTime(h?1:0,f+(h?.19:.018)),h?s.resume().catch(()=>{}):i=setTimeout(()=>{a||s.suspend().catch(()=>{})},36)}function l(){if(document.hidden)return;if(s){r&&s.state!=="running"&&s.resume().catch(()=>{});return}let h=window.AudioContext||window.webkitAudioContext;if(!h)return;try{s=new h}catch{return}let f=5892;function u(){return f=Math.imul(f,1664525)+1013904223>>>0,f/4294967296}t=s.createGain(),t.gain.value=0,t.connect(s.destination),e=lb(s,t,u),n=cb(s,t,u),document.addEventListener("visibilitychange",o),r?o():s.suspend().catch(()=>{})}function c(h,f,u,d,p,x){if(r=!!x,o(),!a)return;let g=s.currentTime;e(g),n(g,h,f,u,d,p)}return{unlock:l,update:c}}var{S:tx,camera:Vn,draw:hb,plane:uc}=Og(),rf=Vg(tx),ub=Gg(tx),up=jg(),en=new Set,zt=new Qu(Et,pb,()=>{uc.reset(),za(Qt("\u968F\u98CE\u8FD4\u822A","\u98A8\u306B\u4E57\u3063\u3066\u5E30\u308D\u3046","Returning to the bay"))}),Oa=0,nf=0,Fi,fc=[0,0],_n=0,sf=0,lr=-1,dc=-10,Oi=0,Qg=0,fb='<svg viewBox="0 0 90 90"><circle cx="45" cy="45" r="42" stroke="#103b57" fill="#fff5d9" stroke-width="2"/><circle cx="45" cy="45" r="39" fill="none" stroke="#b78046"/>'+Array.from({length:16},(s,t)=>'<path transform="rotate('+22.5*t+' 45 45)" d="M45 5v'+(t%4?t%2?3:6:9)+'" stroke="#19415f" stroke-width="'+(t%4?1:2)+'"/>').join("")+'<g id="dial"><path d="M45 14 54 45 36 45Z" fill="#e34832"/><path d="M45 76 54 45 36 45Z" fill="#163554"/><path d="M45 14 54 45 45 76Z" fill="#3114194a"/><circle cx="45" cy="45" r="4" stroke="#8f5727" fill="#ffcc6f"/></g></svg>',db='<svg viewBox="0 0 40 29"><path d="M4 14 H30 A6 6 0 1 0 24 8 M9 9H15 A4 4 0 1 0 11 5 M11 19H23 A4 4 0 1 1 19 23" fill="none" stroke="#126b78" stroke-width="2.2" stroke-linecap="round"/></svg>';function or(){document.documentElement.lang=["zh-CN","ja","en"][Et.lang],ve("#ui").innerHTML='<div class="topline"><button data-a="routes" class="letter"><strong>Fuu</strong><span class="wax">\u2709</span><em>\u224B</em>'+(zt.free?Fa():ar()[Et.route])+'</button><button data-a="menu" class="postmark"><i>\u2605</i><span id="tally"></span><b>\u2161</b></button></div><div class="bottom">'+ye("launch",zt.active?"\u2161":"\u27A4 "+Qt("\u8D77\u98DE","\u51FA\u767A","Fly"),!0)+'<button id="boost" aria-label="Boost"><div>'+"<i></i>".repeat(5)+"</div>"+db+"</button>"+ye("assist",Yg(),Et.assist)+'</div><button id="heading" data-a="map" aria-label="Map">'+fb+'</button><div id="range"></div><div id="guide"></div><div id="flash"></div>',ve("#boost").onpointerdown=s=>{s.preventDefault(),ve("#boost").setPointerCapture(s.pointerId),fp()},ve("#boost").onlostpointercapture=()=>en.delete("touch"),ve("#boost").onkeydown=s=>{s.key==="Enter"&&fp()},ve("#boost").onkeyup=()=>en.delete("touch"),ex()}function fp(s="touch"){zt.active||(zt.active=!0,ve('[data-a="launch"]').textContent="\u2161"),!en.has(s)&&zt.express&&zt.p.distanceTo(zt.target)<=7&&lr!==Et.gate&&(lr=Et.gate,_c(92,.38),dc=_n),en.add(s)}var pc=()=>{en.clear(),fc=[0,0],Fi=null};function af(s=!1,t=-1,e=!1){pc(),zt.prepare(s,t,e),uc.reset(),rf.setRoute(s?[]:zt.path,zt.home,Et.gate,zt.express),lr=-1,Oi=0,sf=0,Oa=0,or()}function ex(){let s=zt.target?zt.aim(zt.target):[0,0,0],t=s[2];ve("#dial").style.transform="rotate("+Ku(s[0]-zt.yaw)+"rad)";let e=s[1]>.16?"\u2197 ":s[1]<-.16?"\u2198 ":"";ve("#range").textContent=zt.target?zt.active?e+Math.round(t)+" m":Qt("\u5730\u56FE","\u5730\u56F3","Map"):"\u2713",ve("#tally").textContent=zt.free?ds(Et.found)+" / 8":Et.gate+" / "+zt.path.length;let n=zt.charge*.05;for(let[r,a]of[...document.querySelectorAll("#boost i")].entries())a.style.setProperty("--level",tn(n-r,0,1)*100+"%");let i=zt.express&&t<=7&&lr!==Et.gate;ve("#boost").classList.toggle("ready",i),ve("#flash").style.opacity=tn(1-(_n-dc)*2.4,0,1)*.62,ve("#guide").textContent=zt.express?i?Qt("\u70B9\u6309\u76D6\u6233\uFF01","\u4ECA\u62BC\u3059\uFF01","Tap boost!"):"\u2709 "+Et.foil+" / 5\u3000\xB7\u3000"+zt.elapsed.toFixed(1)+" / "+rr[Et.route]+" s":zt.free&&zt.target?Na()[zt.index]+"\u3000"+e+Math.round(t)+" m":!Et.assist&&zt.active?e+Math.round(t)+" m":""}function pb(s,t){if(zt.free){let n=!Et.found[s];Et.found[s]=!0,mi(),rf.hit(-1,_n,zt.p),vc(67,72,76,84),dc=_n,zt.active=!1,pc(),or(),dr("\u2709\u3000"+Na()[s],'<div class="card">'+qu()[s]+"</div><p>"+ds(Et.found)+" / 8\u3000"+(n&&ds(Et.found)===4?Qt("\u6A31\u82B1\u7B3A\u5DF2\u89E3\u9501","\u685C\u4FBF\u7B8B\u3092\u7372\u5F97","Blossom unlocked"):"")+'</p><div class="row">'+ye("map",Qt("\u4E0B\u4E00\u7AD9","\u6B21\u306E\u5CF6","Next stop"),!0)+ye("resume",Fa())+ye("album",Qt("\u4FE1\u7BB1","\u624B\u7D19","Postbox"))+"</div>");return}rf.hit(s,_n,zt.target);let e=t<1.12;e&&Et.precise++,Et.combo=e?Et.combo+1:0,Et.record=Math.max(Et.record,Et.combo),lr===s&&Et.foil++,(e||lr===s)&&(za(lr===s?"\u2709 "+Qt("\u76D6\u6233","\u62BC\u5370","Stamped")+" "+Et.foil:"\u2727 "+Qt("\u6B63\u4E2D","\u4E2D\u592E","Perfect")+" \xD7"+Et.combo,610),dc=_n),vc(72+s,79+s),Et.gate++,Et.seconds=zt.elapsed,Et.gate===zt.path.length?mb():mi()}function nx(s){Et.route=s,Et.gate=Et.seconds=Et.combo=Et.foil=0,mi(),af()}function mb(){let s=Et.route,t=+zt.elapsed.toFixed(2),e=Et.best[s],n=Et.foil,i=zt.express,r=!Ua(1);Et.stamps[s]=!0,(!e||e>t)&&(Et.best[s]=t);let a=i&&t<=rr[s]&&n>=5;a&&(Et.medals[s]=!0);let o=i?(a?"\u2605 "+Qt("\u91D1\u661F\u901F\u9012\u5458","\u661F\u306E\u914D\u9054\u54E1","Gold courier"):Qt("\u9001\u8FBE\uFF01\u91D1\u661F\u76EE\u6807","\u914D\u9054\u5B8C\u4E86\uFF01\u76EE\u6A19","Delivered! Gold target")+" \u2264 "+rr[s]+" s\u3000\xB7\u3000\u2709 5")+"\u3000("+n+" \u2709)":Hu()[s],l=r&&Ua(1)?"<p>"+Qt("\u65B0\u4FE1\u7EB8 \xB7 \u6674\u6D77\u84DD","\u65B0\u3057\u3044\u4FBF\u7B8B \xB7 \u9752\u3044\u6D77","Azure paper unlocked")+"</p>":"";nx(i?s:(s+1)%5),dr("\u2709\u3000"+ar()[s],'<div class="card">'+o+"</div>"+l+"<p>\u25F7 "+t+" s\u3000\xB7\u3000"+Qt("\u6700\u4F73","\u6700\u901F","Best")+" "+Et.best[s]+" s\u3000\xB7\u3000\u2709 "+ds(Et.stamps.slice(0,5))+'/5</p><div class="row">'+ye("go",i?Qt("\u518D\u6311\u6218","\u518D\u6311\u6226","Try again"):Qt("\u4E0B\u4E00\u5C01\u4FE1","\u6B21\u306E\u624B\u7D19","Next letter"),!0)+ye("routes",Qt("\u822A\u7EBF","\u822A\u8DEF","Routes"))+ye("map",Qt("\u7FA4\u5C9B\u5730\u56FE","\u5730\u56F3","Atlas"))+"</div>"),vc(72,76,79,84,88)}function ef(s){if(s==="menu")return pc(),Jg(zt);if(["map","paper","album","routes"].includes(s))return pc(),Zg(zt,s);if(s.startsWith("skin")){let t=+s.at(-1);if(!Ua(t)){za(Qt("\u5148\u5B8C\u6210\u4FE1\u7EB8\u4E0B\u65B9\u7684\u4EFB\u52A1","\u6761\u4EF6\u3092\u6E80\u305F\u305D\u3046","See the unlock task below"));return}Et.skin=t,mi()}if(ve("#pop").close(),s==="eve"&&(Et.eve=!Et.eve,mi()),s==="assist"&&(Et.assist=!Et.assist,mi()),s==="launch"&&(zt.active=!zt.active),(s==="go"||s==="resume")&&(zt.active=!0),s==="home"&&af(),s==="free"||s.startsWith("pin")){let t=s==="free"?-1:+s.slice(3);af(!0,t,zt.free),zt.active=!0,t===-1&&za(Qt("\u62D6\u52A8\u8F6C\u5411 \xB7 \u70B9\u7F57\u76D8\u9009\u62E9\u76EE\u7684\u5730","\u30C9\u30E9\u30C3\u30B0\u3067\u64CD\u7E26\u30FB\u7F85\u91DD\u76E4\u3067\u5CF6\u3092\u9078\u629E","Drag to steer. Tap the compass for stops."))}(s==="reset"||s.startsWith("to"))&&nx(s==="reset"?Et.route:+s.slice(2)),or()}function ix(s){requestAnimationFrame(ix);let t=Math.max(0,Math.min(.116,(s-(Qg||s))*.001));if(Qg=s,document.hidden)return;let e=Ba(),n=zt.active&&!e;if(e||(_n+=t),n){let m=+en.has("arrowright")-en.has("arrowleft")+en.has("d")-en.has("a")+fc[0],y=+en.has("arrowup")-en.has("arrowdown")+en.has("w")-en.has("s")+fc[1],w=Math.ceil(t*75);for(let M=0;M<w&&zt.active;M++)zt.step(t/w,tn(m,-1,1),tn(y,-1,1),en.has(" ")||en.has("touch"));sf+=t}let i=zt.active?zt.speed:0;Oi=di(Oi,zt.active?zt.thrust:0,6,t);let r=fs(Math.sin(zt.heading),0,-Math.cos(zt.heading)),a=fs(-r.z,0,r.x),o=Math.exp(-zt.takeoff*2.35),l=.072*Math.sin(_n*2.21),c=zt.bank+.075*o+.021*Math.sin(_n*2.1);uc.group.position.copy(zt.p),uc.group.position.y+=l,uc.group.rotation.set(zt.pitch*.64+tn(zt.lift,-.8,.8)*.18+.012*Math.cos(_n*2.31)+.024*Oi,-zt.yaw+.15*o,c,"YXZ");let h=Math.max(1,1.27/Vn.aspect),f=10.5*h*(1+Oi*.059);Vn.position.copy(zt.p).addScaledVector(r,-f),Vn.position.y+=f*(.3381-zt.elevation*.48)+l*.33;let u=ju(Vn.position.x,Vn.position.z)-.9,d=Math.max(0,u-Vn.position.y);Oa=di(Oa,d,d>Oa?19:5,t),Vn.position.y+=Math.max(d-.8,Oa);let p=-.21817+zt.elevation*.62-Math.atan2(Oa,f)*.78;Vn.rotation.set(p,-zt.heading,zt.bank*.115,"YXZ");let x=49+Oi*5.2+Math.max(0,1-(_n-dc)*2.8)*1.9;Math.abs(Vn.fov-x)>.012&&(Vn.fov=x,Vn.updateProjectionMatrix()),rf.update(_n,Vn,zt.p,r,a,Oi,zt.target,zt.free,Et.gate),ub(_n,zt.p,zt.takeoff);let g=tn(1-Math.hypot(zt.p.x+15,zt.p.z+4-56.77*Math.sin(.129+sf*.039))/26,0,1);up.update(_n,i,c,Oi,g*tn(i*.08,0,1),Et.sound),ex(),nf=di(nf,+Et.eve,2.8,t),hb(_n,e?0:t,i,c,Oi,Et.skin,sf,nf)}Ep({eve:!1,precise:0,found:[],route:0,gate:0,assist:!0,best:{},stamps:[],seconds:0,foil:0,medals:[],skin:0,combo:0,record:0},()=>{Et.atlas||(Et.atlas=1,Et.oldBest=Et.best,Et.best={},(Object.keys(Et.oldBest).length||Et.gate)&&mi()),nf=+Et.eve,af(),Rp(ef,or),addEventListener("pointerdown",up.unlock),addEventListener("keydown",up.unlock);let s=ve("#view");s.onpointerdown=t=>{Fi||(Fi=[t.clientX,t.clientY,t.pointerId],s.setPointerCapture(t.pointerId),zt.active=!0,or())},s.onpointermove=t=>{Fi&&t.pointerId===Fi[2]&&(fc=[tn((t.clientX-Fi[0])/81,-1,1),tn((Fi[1]-t.clientY)/78,-1,1)])},s.onlostpointercapture=t=>{Fi?.[2]===t.pointerId&&(Fi=null,fc=[0,0])},addEventListener("keydown",t=>{if(Ba())return;let e=t.key.toLowerCase();if(e==="escape")return t.preventDefault(),ef("menu");if(e==="m")return ef("map");if(e==="r")return ef("home");if(e===" ")return t.preventDefault(),fp(" ");(e.startsWith("arrow")||["w","a","s","d"].includes(e))&&(t.preventDefault(),en.add(e),zt.active||(zt.active=!0,or()))}),addEventListener("keyup",t=>en.delete(t.key.toLowerCase())),addEventListener("blur",()=>{pc(),zt.active&&(zt.active=!1,or())}),requestAnimationFrame(ix)});})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
