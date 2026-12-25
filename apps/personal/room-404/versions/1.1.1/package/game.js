(()=>{var Yg=Object.defineProperty;var Zg=(i,e)=>{for(var t in e)Yg(i,t,{get:e[t],enumerable:!0})};var as=window.cove,it=i=>document.querySelector(i),Jg="CREATE TABLE progress(id INTEGER PRIMARY KEY,rev INTEGER NOT NULL,state TEXT NOT NULL)",bc=0,yp=Promise.resolve(),wr=!1,Sp=!0,Mp=0,Li,bp=document.title,Is=(i,e,t)=>Math.min(t,Math.max(e,i)),$n=Math.PI,ie={lang:navigator.language.startsWith("zh")?0:navigator.language.startsWith("ja")?1:2,sound:!0},ge=(...i)=>i[ie.lang],os=()=>!!it("#pop").open;function dn(i,e=2350){clearTimeout(Mp),it("#toast").textContent=i,it("#toast").classList.add("on"),Mp=setTimeout(()=>it("#toast").classList.remove("on"),e)}function ls(i,e=.5,t=.08,n=0,s="sine"){if(!ie.sound||!Li||document.hidden)return;let r=Li.currentTime+n,a=Li.createOscillator(),o=Li.createGain();a.type=s,a.frequency.value=440*2**((i-69)/12),a.connect(o),o.connect(Li.destination),o.gain.setValueAtTime(1e-4,r),o.gain.exponentialRampToValueAtTime(t,r+.022),o.gain.exponentialRampToValueAtTime(1e-4,r+e),a.start(r),a.stop(r+e+.01)}function Ls(...i){i.forEach((e,t)=>ls(e,.85,.085,t*.105))}document.addEventListener("pointerdown",()=>{!Li&&window.AudioContext&&(Li=new AudioContext),Li?.state==="suspended"&&Li.resume().catch(()=>{})});function nd(){wr=!0,it("#pop").innerHTML="<h2>"+ge("\u8BF7\u91CD\u65B0\u6253\u5F00\u6E38\u620F\u4EE5\u8BFB\u53D6\u5B58\u6863","\u30B2\u30FC\u30E0\u3092\u518D\u8AAD\u8FBC\u3057\u3066\u304F\u3060\u3055\u3044","Please reload to read the save")+"</h2><button>\u21BB</button>",it("#pop button").onclick=()=>location.reload(),os()||it("#pop").showModal()}function wc(){if(wr||!Sp)return;let i=JSON.stringify(ie);if(!as){try{localStorage.setItem(bp,i)}catch{}return}yp=yp.then(async()=>{if(wr)return;if((bc?await as.sql.execute("UPDATE progress SET rev=rev+1,state=? WHERE id=1 AND rev=?",[i,bc]):await as.sql.execute("INSERT OR IGNORE INTO progress(id,rev,state) VALUES(1,1,?)",[i])).changes!==1)throw Error("Conflict");bc++}).catch(nd)}async function wp(i,e){Object.assign(ie,i);try{if(as){await as.ready,as.ui.onContextChange(n=>{n.phone&&n.connected===!1&&(Sp=!1,nd())}),await as.sql.migrate([[{sql:Jg}]]);let[t]=await as.sql.query("SELECT rev,state FROM progress WHERE id=1");t&&(bc=t.rev,Object.assign(ie,JSON.parse(t.state)))}else try{Object.assign(ie,JSON.parse(localStorage.getItem(bp)||"{}"))}catch{}}catch{nd();return}e()}function ut(i,e,t=!1){return'<button data-a="'+i+'" class="'+(t?"selected":"")+'">'+e+"</button>"}function Nn(i,e){wr||(it("#pop").innerHTML="<header><h2>"+i+"</h2>"+ut("close","\xD7")+"</header>"+e,os()||it("#pop").showModal(),it("#pop").scrollTop=0)}function Tp(){return"<footer>"+["\u4E2D\u6587","\u65E5\u672C\u8A9E","English"].map((i,e)=>ut("lang"+e,i,ie.lang===e)).join("")+ut("mute",ie.sound?"\u266B":"\u266B \xD7")+"</footer>"}function Ap(i,e){it("#pop").oncancel=t=>{wr&&t.preventDefault()},document.addEventListener("click",t=>{let n=t.target.closest("[data-a]")?.dataset.a;if(!(!n||wr)){if(n==="close")return it("#pop").close();if(n.startsWith("lang")||n==="mute"){n==="mute"?ie.sound=!ie.sound:ie.lang=+n.at(-1),wc(),e(),i("menu");return}ls(77,.18,.029),i(n,t)}})}var Zt=()=>ge(["\u6BCD\u5973\u5408\u5F71","\u9EC4\u94DC\u94A5\u5319","\u672A\u5BC4\u7684\u4FE1","\u65C5\u5BBF\u624B\u8BB0","\u94DC\u6C34\u58F6","\u7EA2\u7535\u8BDD","\u8336\u76CF","\u8001\u7535\u89C6","\u884C\u706F","\u98CE\u94C3","\u6302\u8F74","\u4E66\u67B6","\u623F\u95E8","\u5EAD\u9662","\u62BD\u5C49"],["\u89AA\u5B50\u306E\u5199\u771F","\u771F\u936E\u306E\u9375","\u51FA\u305B\u306A\u304B\u3063\u305F\u624B\u7D19","\u5BBF\u5E33","\u3058\u3087\u3046\u308D","\u8D64\u3044\u96FB\u8A71","\u6E6F\u5451\u307F","\u30C6\u30EC\u30D3","\u884C\u706F","\u98A8\u9234","\u639B\u8EF8","\u672C\u68DA","\u6249","\u5EAD","\u5F15\u51FA\u3057"],["Photograph","Brass key","Unsent letter","Journal","Watering can","Telephone","Teacup","Television","Lamp","Wind bell","Scroll","Bookshelf","Door","Garden","Drawer"]),$g=[["photo",652,684,155,95,0],["drawer",267,538,310,159,14],["tv",1138,451,191,188,7],["phone",331,365,151,114,5],["tree",846,354,318,371,13],["shelf",1331,384,164,506,11],["door",1547,420,190,544,12],["tea",816,647,180,151,6],["scroll",214,208,139,204,10],["lamp",502,551,121,161,8],["bell",991,182,85,131,9]],sd=()=>[ie.photo?0:-1,ie.letter?2:-1,ie.can?4:-1,ie.key?1:-1],id=i=>'<img alt="" draggable="false" src="item'+i+'.webp">',Ep=i=>'<img class="memory" alt="" draggable="false" src="memory'+i+'.webp">';function Hn(){return ie.photo?ie.letter?ie.signal?ie.call?ie.motif?ie.echo?ie.watered?ie.key?[0,"door",ie.decided?ge("\u91CD\u6E29\u5BC4\u4FE1\u7684\u90A3\u4E00\u5929","\u624B\u7D19\u3092\u632F\u308A\u8FD4\u308B","Read the endings"):ge("\u6253\u5F00\u623F\u95E8\uFF0C\u5BC4\u51FA\u56DE\u4FE1","\u6249\u3092\u958B\u3051\u3066\u8FD4\u4E8B\u3092\u51FA\u3059","Open the door and write back")]:[0,"tree",ge("\u67E5\u770B\u8001\u67AB\u6811\u7684\u6839\u90E8","\u6953\u306E\u6839\u5143\u3092\u8ABF\u3079\u308B","Search the maple roots")]:[1,"tree",ie.can?ge("\u7ED9\u5C0F\u67AB\u6811\u6D47\u6C34","\u82D7\u306B\u6C34\u3092\u3084\u308B","Water the sapling"):ge("\u627E\u5230\u5EAD\u9662\u7684\u94DC\u6C34\u58F6","\u3058\u3087\u3046\u308D\u3092\u63A2\u3059","Find the watering can")]:[1,"bell",ge("\u7528\u98CE\u94C3\u56DE\u5E94\u706F\u5149","\u98A8\u9234\u3067\u5FDC\u3048\u308B","Echo the rhythm on the bell")]:[0,"lamp",ge("\u8BB0\u4F4F\u706F\u5149\u7684\u957F\u77ED","\u884C\u706F\u306E\u5408\u56F3\u3092\u899A\u3048\u308B","Watch the lantern pulses")]:[1,"phone",ge("\u62E8\u901A\u6BCD\u4EB2\u7684\u5206\u673A","\u6BCD\u306E\u5185\u7DDA\u306B\u304B\u3051\u308B","Call Mother\u2019s extension")]:[0,"tv",ge("\u8C03\u6E05\u7535\u89C6\u91CC\u7684\u5F71\u50CF","\u30C6\u30EC\u30D3\u3092\u5408\u308F\u305B\u308B","Tune the television")]:[1,ie.open?"take":"drawer",ie.open?ge("\u53D6\u51FA\u62BD\u5C49\u91CC\u7684\u4FE1","\u624B\u7D19\u3092\u53D6\u308A\u51FA\u3059","Take the letter"):ge("\u6253\u5F00\u65E7\u67DC\u7684\u4E2D\u5C42\u62BD\u5C49","\u7BAA\u7B25\u306E\u4E2D\u6BB5\u3092\u958B\u3051\u308B","Open the middle drawer")]:[0,"photo",ge("\u62FC\u597D\u684C\u4E0A\u7684\u65E7\u7167\u7247","\u53E4\u3044\u5199\u771F\u3092\u76F4\u3059","Restore the photograph")]}function Cp(i,e,t,n){let[s,r,a]=Hn(),o=!!s===ie.day,l=Zt();document.documentElement.lang=["zh-CN","ja","en"][ie.lang],it("#app").classList.toggle("day",ie.day),it("#ui").innerHTML='<section id="stage"><div id="layer">'+$g.map(([c,h,d,u,f,p])=>'<button class="spot '+(t?"peek ":"")+(t&&o&&r===c?"focus":"")+'" data-a="'+c+'" aria-label="'+l[p]+'" title="'+l[p]+'" style="left:'+100*h/1672+"%;top:"+100*d/941+"%;width:"+100*u/1672+"%;height:"+100*f/941+'%"><span>\u2727</span></button>').join("")+(ie.open&&ie.day?'<button data-a="take" aria-label="Letter" class="note">'+(ie.letter?"\u21B6":"")+"</button>":"")+'</div><div class="plaque"><button data-a="menu"><i>\u2756</i> Room 404</button><em><i>\u25F7</i> '+(ie.day?"1986":"2026")+'</em></div><div class="satchel">'+sd().map((c,h)=>'<button data-a="slot'+h+'" aria-label="'+(l[c]||"\u2014")+'" class="'+(n===c&&c>=0?"held":"")+'">'+(c<0?"<i>\u25C7</i>":id(c))+"</button>").join("")+ut("book",id(3))+'</div><button id="turn" data-a="turn">'+(e?"\u276E\u3000"+ge("\u8336\u5BA4","\u5EA7\u6577","Tea room"):ge("\u95E8\u5ECA","\u7384\u95A2","Doorway")+"\u3000\u276F")+'</button></section><aside><button class="era '+(o?"":"waiting")+'" data-a="era" aria-label="'+ge("\u7A7F\u8D8A\u65F6\u95F4","\u6642\u3092\u6E21\u308B","Cross time")+'"><strong><i>\u26AD</i> '+(ie.day?"2026":"1986")+'</strong><div class="mirror"></div><span>\u27F2\u3000'+ge("\u5207\u6362\u65F6\u7A7A","\u6642\u3092\u6E21\u308B","Cross time")+'</span></button><div class="tool">'+ut("book",id(n<0?3:n))+ut("hint",t?ge("\u6536\u8D77","\u96A0\u3059","Hide"):ge("\u7EBF\u7D22","\u30D2\u30F3\u30C8","Clues"))+'</div><button class="next" data-a="help">'+(o?"":"<i>"+(s?"1986":"2026")+" \xB7 </i>")+a+"</button></aside>",i.rect()}var Qi={};Zg(Qi,{ACESFilmicToneMapping:()=>Pu,AddEquation:()=>Ps,AddOperation:()=>bf,AdditiveAnimationBlendMode:()=>Vu,AdditiveBlending:()=>Su,AgXToneMapping:()=>Lu,AlphaFormat:()=>zu,AlwaysCompare:()=>Ff,AlwaysDepth:()=>po,AlwaysStencilFunc:()=>Pf,AmbientLight:()=>fl,AnimationAction:()=>wl,AnimationClip:()=>As,AnimationLoader:()=>Uh,AnimationMixer:()=>Yh,AnimationObjectGroup:()=>qh,AnimationUtils:()=>Nh,ArcCurve:()=>zo,ArrayCamera:()=>yl,ArrowHelper:()=>gu,AttachedBindMode:()=>ph,Audio:()=>Sl,AudioAnalyser:()=>Xh,AudioContext:()=>wa,AudioListener:()=>Hh,AudioLoader:()=>Vh,AxesHelper:()=>_u,BackSide:()=>xn,BasicDepthPacking:()=>Cf,BasicShadowMap:()=>Hm,BatchedMesh:()=>Po,BezierInterpolant:()=>cl,Bone:()=>sa,BooleanKeyframeTrack:()=>Ai,Box2:()=>Tl,Box3:()=>en,Box3Helper:()=>pu,BoxGeometry:()=>En,BoxHelper:()=>fu,BufferAttribute:()=>bt,BufferGeometry:()=>at,BufferGeometryLoader:()=>xl,ByteType:()=>Uu,Cache:()=>ui,Camera:()=>hr,CameraHelper:()=>du,CanvasTexture:()=>pi,CapsuleGeometry:()=>Uo,CatmullRomCurve3:()=>ko,CineonToneMapping:()=>Ru,CircleGeometry:()=>Fo,ClampToEdgeWrapping:()=>wn,Clock:()=>eu,Color:()=>qe,ColorKeyframeTrack:()=>va,ColorManagement:()=>gt,Compatibility:()=>I0,CompressedArrayTexture:()=>Ph,CompressedCubeTexture:()=>Ih,CompressedTexture:()=>Qs,CompressedTextureLoader:()=>Fh,ConeGeometry:()=>oa,ConstantAlphaFactor:()=>yf,ConstantColorFactor:()=>xf,Controls:()=>vu,CubeCamera:()=>vl,CubeDepthTexture:()=>No,CubeReflectionMapping:()=>_i,CubeRefractionMapping:()=>$i,CubeTexture:()=>Ms,CubeTextureLoader:()=>Oh,CubeUVReflectionMapping:()=>pr,CubicBezierCurve:()=>la,CubicBezierCurve3:()=>Vo,CubicInterpolant:()=>ol,CullFaceBack:()=>Mu,CullFaceFront:()=>tf,CullFaceFrontBack:()=>Gm,CullFaceNone:()=>ef,Curve:()=>kn,CurvePath:()=>Ho,CustomBlending:()=>sf,CustomToneMapping:()=>Iu,CylinderGeometry:()=>Ss,Cylindrical:()=>nu,Data3DTexture:()=>Js,DataArrayTexture:()=>Zs,DataTexture:()=>An,DataTextureLoader:()=>Bh,DataUtils:()=>vh,DecrementStencilOp:()=>l0,DecrementWrapStencilOp:()=>h0,DefaultLoadingManager:()=>Gf,DepthFormat:()=>di,DepthStencilFormat:()=>Ki,DepthTexture:()=>Wi,DetachedBindMode:()=>wf,DirectionalLight:()=>ur,DirectionalLightHelper:()=>uu,DiscreteInterpolant:()=>ll,DodecahedronGeometry:()=>Oo,DoubleSide:()=>jt,DstAlphaFactor:()=>ff,DstColorFactor:()=>mf,DynamicCopyUsage:()=>T0,DynamicDrawUsage:()=>v0,DynamicReadUsage:()=>S0,EdgesGeometry:()=>Bo,EllipseCurve:()=>er,EqualCompare:()=>Df,EqualDepth:()=>go,EqualStencilFunc:()=>p0,EquirectangularReflectionMapping:()=>Ea,EquirectangularRefractionMapping:()=>Ca,Euler:()=>ei,EventDispatcher:()=>zn,ExternalTexture:()=>aa,ExtrudeGeometry:()=>Yo,FileLoader:()=>ti,Float16BufferAttribute:()=>Th,Float32BufferAttribute:()=>Ge,FloatType:()=>gn,Fog:()=>bo,FogExp2:()=>So,FramebufferTexture:()=>Rh,FrontSide:()=>Ji,Frustum:()=>Ti,FrustumArray:()=>Ro,GLBufferAttribute:()=>jh,GLSL1:()=>E0,GLSL3:()=>Gu,GreaterCompare:()=>Nf,GreaterDepth:()=>xo,GreaterEqualCompare:()=>uc,GreaterEqualDepth:()=>_o,GreaterEqualStencilFunc:()=>x0,GreaterStencilFunc:()=>g0,GridHelper:()=>cu,Group:()=>Tn,HTMLTexture:()=>Lh,HalfFloatType:()=>ii,HemisphereLight:()=>lr,HemisphereLightHelper:()=>lu,IcosahedronGeometry:()=>Zo,ImageBitmapLoader:()=>kh,ImageLoader:()=>Es,ImageUtils:()=>Mo,IncrementStencilOp:()=>o0,IncrementWrapStencilOp:()=>c0,InstancedBufferAttribute:()=>Hi,InstancedBufferGeometry:()=>_l,InstancedInterleavedBuffer:()=>Kh,InstancedMesh:()=>Co,Int16BufferAttribute:()=>bh,Int32BufferAttribute:()=>wh,Int8BufferAttribute:()=>yh,IntType:()=>El,InterleavedBuffer:()=>js,InterleavedBufferAttribute:()=>ys,Interpolant:()=>Zi,InterpolateBezier:()=>mh,InterpolateDiscrete:()=>Zr,InterpolateLinear:()=>yo,InterpolateSmooth:()=>ao,InterpolationSamplingMode:()=>P0,InterpolationSamplingType:()=>R0,InvertStencilOp:()=>u0,KeepStencilOp:()=>oo,KeyframeTrack:()=>Cn,LOD:()=>To,LatheGeometry:()=>nr,Layers:()=>$s,LessCompare:()=>Lf,LessDepth:()=>mo,LessEqualCompare:()=>hc,LessEqualDepth:()=>qs,LessEqualStencilFunc:()=>m0,LessStencilFunc:()=>f0,Light:()=>mi,LightProbe:()=>ml,LightShadow:()=>cr,Line:()=>fi,Line3:()=>su,LineBasicMaterial:()=>on,LineCurve:()=>ca,LineCurve3:()=>Go,LineDashedMaterial:()=>al,LineLoop:()=>Io,LineSegments:()=>Yn,LinearFilter:()=>It,LinearInterpolant:()=>xa,LinearMipMapLinearFilter:()=>Zm,LinearMipMapNearestFilter:()=>Ym,LinearMipmapLinearFilter:()=>xi,LinearMipmapNearestFilter:()=>Ra,LinearSRGBColorSpace:()=>$r,LinearToneMapping:()=>Eu,LinearTransfer:()=>Kr,Loader:()=>hn,LoaderUtils:()=>ba,LoadingManager:()=>Ma,LoopOnce:()=>Tf,LoopPingPong:()=>Ef,LoopRepeat:()=>Af,MOUSE:()=>km,Material:()=>Kt,MaterialBlending:()=>Wm,MaterialLoader:()=>gl,MathUtils:()=>z0,Matrix2:()=>iu,Matrix3:()=>lt,Matrix4:()=>rt,MaxEquation:()=>lf,Mesh:()=>Tt,MeshBasicMaterial:()=>Vt,MeshDepthMaterial:()=>ga,MeshDistanceMaterial:()=>_a,MeshLambertMaterial:()=>rr,MeshMatcapMaterial:()=>rl,MeshNormalMaterial:()=>sl,MeshPhongMaterial:()=>sr,MeshPhysicalMaterial:()=>nl,MeshStandardMaterial:()=>Ts,MeshToonMaterial:()=>il,MinEquation:()=>of,MirroredRepeatWrapping:()=>Yr,MixOperation:()=>Sf,MultiplyBlending:()=>wu,MultiplyOperation:()=>Aa,NearestFilter:()=>zt,NearestMipMapLinearFilter:()=>qm,NearestMipMapNearestFilter:()=>Xm,NearestMipmapLinearFilter:()=>mr,NearestMipmapNearestFilter:()=>Nu,NeutralToneMapping:()=>Du,NeverCompare:()=>If,NeverDepth:()=>fo,NeverStencilFunc:()=>d0,NoBlending:()=>gi,NoColorSpace:()=>Ri,NoNormalPacking:()=>n0,NoToneMapping:()=>ni,NormalAnimationBlendMode:()=>cc,NormalBlending:()=>fr,NormalGAPacking:()=>s0,NormalRGPacking:()=>i0,NotEqualCompare:()=>Uf,NotEqualDepth:()=>vo,NotEqualStencilFunc:()=>_0,NumberKeyframeTrack:()=>ar,Object3D:()=>wt,ObjectLoader:()=>zh,ObjectSpaceNormalMap:()=>Rf,OctahedronGeometry:()=>pa,OneFactor:()=>hf,OneMinusConstantAlphaFactor:()=>Mf,OneMinusConstantColorFactor:()=>vf,OneMinusDstAlphaFactor:()=>pf,OneMinusDstColorFactor:()=>gf,OneMinusSrcAlphaFactor:()=>Au,OneMinusSrcColorFactor:()=>df,OrthographicCamera:()=>Rs,PCFShadowMap:()=>Ta,PCFSoftShadowMap:()=>nf,PMREMGenerator:()=>gc,Path:()=>bs,PerspectiveCamera:()=>Bt,Plane:()=>jn,PlaneGeometry:()=>qi,PlaneHelper:()=>mu,PointLight:()=>dl,PointLightHelper:()=>ou,Points:()=>Lo,PointsMaterial:()=>ra,PolarGridHelper:()=>hu,PolyhedronGeometry:()=>Xi,PositionalAudio:()=>Wh,PropertyBinding:()=>Ct,PropertyMixer:()=>bl,QuadraticBezierCurve:()=>ha,QuadraticBezierCurve3:()=>ua,Quaternion:()=>an,QuaternionKeyframeTrack:()=>or,QuaternionLinearInterpolant:()=>hl,R11_EAC_Format:()=>kl,RED_GREEN_RGTC2_Format:()=>Fa,RED_RGTC1_Format:()=>ac,REVISION:()=>Qd,RG11_EAC_Format:()=>Ua,RGBADepthPacking:()=>Qm,RGBAFormat:()=>_n,RGBAIntegerFormat:()=>Ll,RGBA_ASTC_10x10_Format:()=>ec,RGBA_ASTC_10x5_Format:()=>Kl,RGBA_ASTC_10x6_Format:()=>jl,RGBA_ASTC_10x8_Format:()=>Ql,RGBA_ASTC_12x10_Format:()=>tc,RGBA_ASTC_12x12_Format:()=>nc,RGBA_ASTC_4x4_Format:()=>Hl,RGBA_ASTC_5x4_Format:()=>Wl,RGBA_ASTC_5x5_Format:()=>Xl,RGBA_ASTC_6x5_Format:()=>ql,RGBA_ASTC_6x6_Format:()=>Yl,RGBA_ASTC_8x5_Format:()=>Zl,RGBA_ASTC_8x6_Format:()=>Jl,RGBA_ASTC_8x8_Format:()=>$l,RGBA_BPTC_Format:()=>ic,RGBA_ETC2_EAC_Format:()=>zl,RGBA_PVRTC_2BPPV1_Format:()=>Fl,RGBA_PVRTC_4BPPV1_Format:()=>Ul,RGBA_S3TC_DXT1_Format:()=>La,RGBA_S3TC_DXT3_Format:()=>Da,RGBA_S3TC_DXT5_Format:()=>Na,RGBDepthPacking:()=>e0,RGBFormat:()=>ku,RGBIntegerFormat:()=>Jm,RGB_BPTC_SIGNED_Format:()=>sc,RGB_BPTC_UNSIGNED_Format:()=>rc,RGB_ETC1_Format:()=>Ol,RGB_ETC2_Format:()=>Bl,RGB_PVRTC_2BPPV1_Format:()=>Nl,RGB_PVRTC_4BPPV1_Format:()=>Dl,RGB_S3TC_DXT1_Format:()=>Ia,RGDepthPacking:()=>t0,RGFormat:()=>ji,RGIntegerFormat:()=>Il,RawShaderMaterial:()=>ma,Ray:()=>Gi,Raycaster:()=>Qh,RectAreaLight:()=>pl,RedFormat:()=>Pl,RedIntegerFormat:()=>Pa,ReinhardToneMapping:()=>Cu,RenderObjectRefreshType:()=>L0,RenderTarget:()=>ea,RenderTarget3D:()=>Zh,RepeatWrapping:()=>_s,ReplaceStencilOp:()=>a0,ReverseSubtractEquation:()=>af,RingGeometry:()=>Jo,SIGNED_R11_EAC_Format:()=>Vl,SIGNED_RED_GREEN_RGTC2_Format:()=>lc,SIGNED_RED_RGTC1_Format:()=>oc,SIGNED_RG11_EAC_Format:()=>Gl,SRGBColorSpace:()=>Xt,SRGBTransfer:()=>At,Scene:()=>Vi,ShaderChunk:()=>dt,ShaderLib:()=>vi,ShaderMaterial:()=>cn,ShadowMaterial:()=>tl,Shape:()=>ws,ShapeGeometry:()=>$o,ShapePath:()=>xu,ShapeUtils:()=>Bn,ShortType:()=>Fu,Skeleton:()=>Eo,SkeletonHelper:()=>au,SkinnedMesh:()=>Ao,Source:()=>gh,Sphere:()=>$t,SphereGeometry:()=>Yi,Spherical:()=>tu,SphericalHarmonics3:()=>Sa,SplineCurve:()=>da,SpotLight:()=>ul,SpotLightHelper:()=>ru,Sprite:()=>wo,SpriteMaterial:()=>ia,SrcAlphaFactor:()=>Tu,SrcAlphaSaturateFactor:()=>_f,SrcColorFactor:()=>uf,StaticCopyUsage:()=>w0,StaticDrawUsage:()=>dc,StaticReadUsage:()=>M0,StereoCamera:()=>Gh,StreamCopyUsage:()=>A0,StreamDrawUsage:()=>y0,StreamReadUsage:()=>b0,StringKeyframeTrack:()=>Ei,SubtractEquation:()=>rf,SubtractiveBlending:()=>bu,TOUCH:()=>Vm,TangentSpaceNormalMap:()=>Ci,TetrahedronGeometry:()=>Ko,Texture:()=>kt,TextureLoader:()=>Cs,TextureSource:()=>Qn,TextureUtils:()=>yu,Timer:()=>Ml,TimestampQuery:()=>C0,TorusGeometry:()=>ir,TorusKnotGeometry:()=>jo,Triangle:()=>hi,TriangleFanDrawMode:()=>jm,TriangleStripDrawMode:()=>Km,TrianglesDrawMode:()=>$m,TubeGeometry:()=>Qo,UVMapping:()=>Al,Uint16BufferAttribute:()=>ta,Uint32BufferAttribute:()=>na,Uint8BufferAttribute:()=>Mh,Uint8ClampedBufferAttribute:()=>Sh,Uniform:()=>Jh,UniformsGroup:()=>$h,UniformsLib:()=>Ve,UniformsUtils:()=>Vf,UnsignedByteType:()=>Rn,UnsignedInt101111Type:()=>Bu,UnsignedInt248Type:()=>_r,UnsignedInt5999Type:()=>Ou,UnsignedIntType:()=>Zn,UnsignedShort4444Type:()=>Cl,UnsignedShort5551Type:()=>Rl,UnsignedShortType:()=>gr,VSMShadowMap:()=>dr,Vector2:()=>we,Vector3:()=>L,Vector4:()=>Rt,VectorKeyframeTrack:()=>ya,VideoFrameTexture:()=>Ch,VideoTexture:()=>Do,WebGL3DRenderTarget:()=>xh,WebGLArrayRenderTarget:()=>_h,WebGLCoordinateSystem:()=>On,WebGLCubeRenderTarget:()=>_c,WebGLRenderTarget:()=>ln,WebGLRenderer:()=>yr,WebGLUtils:()=>bg,WebGPUCoordinateSystem:()=>xs,WebXRController:()=>Ks,WireframeGeometry:()=>el,WrapAroundEnding:()=>Jr,ZeroCurvatureEnding:()=>ms,ZeroFactor:()=>cf,ZeroSlopeEnding:()=>gs,ZeroStencilOp:()=>r0,createCanvasElement:()=>Of,error:()=>et,getConsoleFunction:()=>U0,log:()=>Qr,setConsoleFunction:()=>N0,warn:()=>Oe,warnOnce:()=>wi});var Qd="186",km={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Vm={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},ef=0,Mu=1,tf=2,Gm=3,Hm=0,Ta=1,nf=2,dr=3,Ji=0,xn=1,jt=2,gi=0,fr=1,Su=2,bu=3,wu=4,sf=5,Wm=6,Ps=100,rf=101,af=102,of=103,lf=104,cf=200,hf=201,uf=202,df=203,Tu=204,Au=205,ff=206,pf=207,mf=208,gf=209,_f=210,xf=211,vf=212,yf=213,Mf=214,fo=0,po=1,mo=2,qs=3,go=4,_o=5,xo=6,vo=7,Aa=0,Sf=1,bf=2,ni=0,Eu=1,Cu=2,Ru=3,Pu=4,Iu=5,Lu=6,Du=7,ph="attached",wf="detached",Al=300,_i=301,$i=302,Ea=303,Ca=304,pr=306,_s=1e3,wn=1001,Yr=1002,zt=1003,Nu=1004,Xm=1004,mr=1005,qm=1005,It=1006,Ra=1007,Ym=1007,xi=1008,Zm=1008,Rn=1009,Uu=1010,Fu=1011,gr=1012,El=1013,Zn=1014,gn=1015,ii=1016,Cl=1017,Rl=1018,_r=1020,Ou=35902,Bu=35899,zu=1021,ku=1022,_n=1023,di=1026,Ki=1027,Pl=1028,Pa=1029,ji=1030,Il=1031,Jm=1032,Ll=1033,Ia=33776,La=33777,Da=33778,Na=33779,Dl=35840,Nl=35841,Ul=35842,Fl=35843,Ol=36196,Bl=37492,zl=37496,kl=37488,Vl=37489,Ua=37490,Gl=37491,Hl=37808,Wl=37809,Xl=37810,ql=37811,Yl=37812,Zl=37813,Jl=37814,$l=37815,Kl=37816,jl=37817,Ql=37818,ec=37819,tc=37820,nc=37821,ic=36492,sc=36494,rc=36495,ac=36283,oc=36284,Fa=36285,lc=36286,Tf=2200,Af=2201,Ef=2202,Zr=2300,yo=2301,ao=2302,mh=2303,ms=2400,gs=2401,Jr=2402,cc=2500,Vu=2501,$m=0,Km=1,jm=2,Cf=3200,Qm=3201,e0=3202,t0=3203,Ci=0,Rf=1,Ri="",Xt="srgb",$r="srgb-linear",Kr="linear",At="srgb",n0="",i0="rg",s0="ga",r0=0,oo=7680,a0=7681,o0=7682,l0=7683,c0=34055,h0=34056,u0=5386,d0=512,f0=513,p0=514,m0=515,g0=516,_0=517,x0=518,Pf=519,If=512,Lf=513,Df=514,hc=515,Nf=516,Uf=517,uc=518,Ff=519,dc=35044,v0=35048,y0=35040,M0=35045,S0=35049,b0=35041,w0=35046,T0=35050,A0=35042,E0="100",Gu="300 es",On=2e3,xs=2001,C0={COMPUTE:"compute",RENDER:"render"},R0={PERSPECTIVE:"perspective",LINEAR:"linear",FLAT:"flat"},P0={NORMAL:"normal",CENTROID:"centroid",SAMPLE:"sample",FIRST:"first",EITHER:"either"},I0={TEXTURE_COMPARE:"depthTextureCompare"},L0={NONE:0,SHARED:1,FULL:2};function Kg(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}var jg={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};function Xr(i,e){return new jg[i](e)}function D0(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function jr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Of(){let i=jr("canvas");return i.style.display="block",i}var Rp={},vs=null;function N0(i){vs=i}function U0(){return vs}function Qr(...i){let e="THREE."+i.shift();vs?vs("log",e,...i):console.log(e,...i)}function F0(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Oe(...i){i=F0(i);let e="THREE."+i.shift();if(vs)vs("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function et(...i){i=F0(i);let e="THREE."+i.shift();if(vs)vs("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function wi(...i){let e=i.join(" ");e in Rp||(Rp[e]=!0,Oe(...i))}function O0(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var B0={[fo]:po,[mo]:xo,[go]:vo,[qs]:_o,[po]:fo,[xo]:mo,[vo]:go,[_o]:qs},zn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},fn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Pp=1234567,Xs=Math.PI/180,Ys=180/Math.PI;function qn(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(fn[i&255]+fn[i>>8&255]+fn[i>>16&255]+fn[i>>24&255]+"-"+fn[e&255]+fn[e>>8&255]+"-"+fn[e>>16&15|64]+fn[e>>24&255]+"-"+fn[t&63|128]+fn[t>>8&255]+"-"+fn[t>>16&255]+fn[t>>24&255]+fn[n&255]+fn[n>>8&255]+fn[n>>16&255]+fn[n>>24&255]).toLowerCase()}function st(i,e,t){return Math.max(e,Math.min(t,i))}function Bf(i,e){return(i%e+e)%e}function Qg(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function e_(i,e,t){return i!==e?(t-i)/(e-i):0}function lo(i,e,t){return(1-t)*i+t*e}function t_(i,e,t,n){return lo(i,e,1-Math.exp(-t*n))}function n_(i,e=1){return e-Math.abs(Bf(i,e*2)-e)}function i_(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function s_(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function r_(i,e){return i+Math.floor(Math.random()*(e-i+1))}function a_(i,e){return i+Math.random()*(e-i)}function o_(i){return i*(.5-Math.random())}function l_(i){i!==void 0&&(Pp=i);let e=Pp+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function c_(i){return i*Xs}function h_(i){return i*Ys}function u_(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function d_(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function f_(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function p_(i,e,t,n,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+n)/2),h=a((e+n)/2),d=r((e-n)/2),u=a((e-n)/2),f=r((n-e)/2),p=a((n-e)/2);switch(s){case"XYX":i.set(o*h,l*d,l*u,o*c);break;case"YZY":i.set(l*u,o*h,l*d,o*c);break;case"ZXZ":i.set(l*d,l*u,o*h,o*c);break;case"XZX":i.set(o*h,l*p,l*f,o*c);break;case"YXY":i.set(l*f,o*h,l*p,o*c);break;case"ZYZ":i.set(l*p,l*f,o*h,o*c);break;default:Oe("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function bn(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:case Uint8ClampedArray:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function ht(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}var z0={DEG2RAD:Xs,RAD2DEG:Ys,generateUUID:qn,clamp:st,euclideanModulo:Bf,mapLinear:Qg,inverseLerp:e_,lerp:lo,damp:t_,pingpong:n_,smoothstep:i_,smootherstep:s_,randInt:r_,randFloat:a_,randFloatSpread:o_,seededRandom:l_,degToRad:c_,radToDeg:h_,isPowerOfTwo:u_,ceilPowerOfTwo:d_,floorPowerOfTwo:f_,setQuaternionFromProperEuler:p_,normalize:ht,denormalize:bn},we=class i{static{i.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=st(this.x,e.x,t.x),this.y=st(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=st(this.x,e,t),this.y=st(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(st(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(st(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},an=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],d=n[s+3],u=r[a+0],f=r[a+1],p=r[a+2],_=r[a+3];if(d!==_||l!==u||c!==f||h!==p){let g=l*u+c*f+h*p+d*_;g<0&&(u=-u,f=-f,p=-p,_=-_,g=-g);let m=1-o;if(g<.9995){let y=Math.acos(g),S=Math.sin(y);m=Math.sin(m*y)/S,o=Math.sin(o*y)/S,l=l*m+u*o,c=c*m+f*o,h=h*m+p*o,d=d*m+_*o}else{l=l*m+u*o,c=c*m+f*o,h=h*m+p*o,d=d*m+_*o;let y=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=y,c*=y,h*=y,d*=y}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],d=r[a],u=r[a+1],f=r[a+2],p=r[a+3];return e[t]=o*p+h*d+l*f-c*u,e[t+1]=l*p+h*u+c*d-o*f,e[t+2]=c*p+h*f+o*u-l*d,e[t+3]=h*p-o*d-l*u-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),d=o(r/2),u=l(n/2),f=l(s/2),p=l(r/2);switch(a){case"XYZ":this._x=u*h*d+c*f*p,this._y=c*f*d-u*h*p,this._z=c*h*p+u*f*d,this._w=c*h*d-u*f*p;break;case"YXZ":this._x=u*h*d+c*f*p,this._y=c*f*d-u*h*p,this._z=c*h*p-u*f*d,this._w=c*h*d+u*f*p;break;case"ZXY":this._x=u*h*d-c*f*p,this._y=c*f*d+u*h*p,this._z=c*h*p+u*f*d,this._w=c*h*d-u*f*p;break;case"ZYX":this._x=u*h*d-c*f*p,this._y=c*f*d+u*h*p,this._z=c*h*p-u*f*d,this._w=c*h*d+u*f*p;break;case"YZX":this._x=u*h*d+c*f*p,this._y=c*f*d+u*h*p,this._z=c*h*p-u*f*d,this._w=c*h*d-u*f*p;break;case"XZY":this._x=u*h*d-c*f*p,this._y=c*f*d-u*h*p,this._z=c*h*p+u*f*d,this._w=c*h*d+u*f*p;break;default:Oe("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],d=t[10],u=n+o+d;if(u>0){let f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(n>o&&n>d){let f=2*Math.sqrt(1+n-o-d);this._w=(h-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>d){let f=2*Math.sqrt(1+o-n-d);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+d-n-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(st(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},L=class i{static{i.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Ip.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Ip.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),h=2*(o*t-r*s),d=2*(r*n-a*t);return this.x=t+l*c+a*d-o*h,this.y=n+l*h+o*c-r*d,this.z=s+l*d+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=st(this.x,e.x,t.x),this.y=st(this.y,e.y,t.y),this.z=st(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=st(this.x,e,t),this.y=st(this.y,e,t),this.z=st(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(st(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return rd.copy(this).projectOnVector(e),this.sub(rd)}reflect(e){return this.sub(rd.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(st(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},rd=new L,Ip=new an,lt=class i{static{i.prototype.isMatrix3=!0}constructor(e,t,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],d=n[7],u=n[2],f=n[5],p=n[8],_=s[0],g=s[3],m=s[6],y=s[1],S=s[4],x=s[7],b=s[2],T=s[5],P=s[8];return r[0]=a*_+o*y+l*b,r[3]=a*g+o*S+l*T,r[6]=a*m+o*x+l*P,r[1]=c*_+h*y+d*b,r[4]=c*g+h*S+d*T,r[7]=c*m+h*x+d*P,r[2]=u*_+f*y+p*b,r[5]=u*g+f*S+p*T,r[8]=u*m+f*x+p*P,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=h*a-o*c,u=o*l-h*r,f=c*r-a*l,p=t*d+n*u+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/p;return e[0]=d*_,e[1]=(s*c-h*n)*_,e[2]=(o*n-s*a)*_,e[3]=u*_,e[4]=(h*t-s*l)*_,e[5]=(s*r-o*t)*_,e[6]=f*_,e[7]=(n*l-c*t)*_,e[8]=(a*t-n*r)*_,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return wi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(ad.makeScale(e,t)),this}rotate(e){return wi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(ad.makeRotation(-e)),this}translate(e,t){return wi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(ad.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},ad=new lt,Lp=new lt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Dp=new lt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function m_(){let i={enabled:!0,workingColorSpace:$r,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===At&&(s.r=ki(s.r),s.g=ki(s.g),s.b=ki(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===At&&(s.r=qr(s.r),s.g=qr(s.g),s.b=qr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ri?Kr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return wi("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return wi("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[$r]:{primaries:e,whitePoint:n,transfer:Kr,toXYZ:Lp,fromXYZ:Dp,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Xt},outputColorSpaceConfig:{drawingBufferColorSpace:Xt}},[Xt]:{primaries:e,whitePoint:n,transfer:At,toXYZ:Lp,fromXYZ:Dp,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Xt}}}),i}var gt=m_();function ki(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function qr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Tr,Mo=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Tr===void 0&&(Tr=jr("canvas")),Tr.width=e.width,Tr.height=e.height;let s=Tr.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Tr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=jr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=ki(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(ki(t[n]/255)*255):t[n]=ki(t[n]);return{data:t,width:e.width,height:e.height}}else return Oe("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},g_=0,Qn=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:g_++}),this.uuid=qn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(od(s[a].image)):r.push(od(s[a]))}else r=od(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function od(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Mo.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Oe("Texture: Unable to serialize Texture."),{})}var gh=class extends Qn{constructor(e=null){wi('Source: "Source" has been renamed to "TextureSource". Please update your code to use "THREE.TextureSource" instead.'),super(e),this.isSource=!0}},__=0,ld=new L,kt=class i extends zn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=wn,s=wn,r=It,a=xi,o=_n,l=Rn,c=i.DEFAULT_ANISOTROPY,h=Ri){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:__++}),this.uuid=qn(),this.name="",this.source=new Qn(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new we(0,0),this.repeat=new we(1,1),this.center=new we(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new lt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(ld).x}get height(){return this.source.getSize(ld).y}get depth(){return this.source.getSize(ld).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Oe(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Oe(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Al)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case _s:e.x=e.x-Math.floor(e.x);break;case wn:e.x=e.x<0?0:1;break;case Yr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case _s:e.y=e.y-Math.floor(e.y);break;case wn:e.y=e.y<0?0:1;break;case Yr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};kt.DEFAULT_IMAGE=null;kt.DEFAULT_MAPPING=Al;kt.DEFAULT_ANISOTROPY=1;var Rt=class i{static{i.prototype.isVector4=!0}constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],h=l[4],d=l[8],u=l[1],f=l[5],p=l[9],_=l[2],g=l[6],m=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-_)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+_)<.1&&Math.abs(p+g)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let S=(c+1)/2,x=(f+1)/2,b=(m+1)/2,T=(h+u)/4,P=(d+_)/4,M=(p+g)/4;return S>x&&S>b?S<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(S),s=T/n,r=P/n):x>b?x<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),n=T/s,r=M/s):b<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(b),n=P/r,s=M/r),this.set(n,s,r,t),this}let y=Math.sqrt((g-p)*(g-p)+(d-_)*(d-_)+(u-h)*(u-h));return Math.abs(y)<.001&&(y=1),this.x=(g-p)/y,this.y=(d-_)/y,this.z=(u-h)/y,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=st(this.x,e.x,t.x),this.y=st(this.y,e.y,t.y),this.z=st(this.z,e.z,t.z),this.w=st(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=st(this.x,e,t),this.y=st(this.y,e,t),this.z=st(this.z,e,t),this.w=st(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(st(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ea=class extends zn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:It,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Rt(0,0,e,t),this.scissorTest=!1,this.viewport=new Rt(0,0,e,t),this.textures=[];let s={width:e,height:t,depth:n.depth},r=new kt(s),a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:It,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Qn(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},ln=class extends ea{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Zs=class extends kt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=zt,this.minFilter=zt,this.wrapR=wn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},_h=class extends ln{constructor(e=1,t=1,n=1,s={}){super(e,t,s),this.isWebGLArrayRenderTarget=!0,this.depth=n,this.texture=new Zs(null,e,t,n),this._setTextureOptions(s),this.texture.isRenderTargetTexture=!0}},Js=class extends kt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=zt,this.minFilter=zt,this.wrapR=wn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},xh=class extends ln{constructor(e=1,t=1,n=1,s={}){super(e,t,s),this.isWebGL3DRenderTarget=!0,this.depth=n,this.texture=new Js(null,e,t,n),this._setTextureOptions(s),this.texture.isRenderTargetTexture=!0}},rt=class i{static{i.prototype.isMatrix4=!0}constructor(e,t,n,s,r,a,o,l,c,h,d,u,f,p,_,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,h,d,u,f,p,_,g)}set(e,t,n,s,r,a,o,l,c,h,d,u,f,p,_,g){let m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=d,m[14]=u,m[3]=f,m[7]=p,m[11]=_,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/Ar.setFromMatrixColumn(e,0).length(),r=1/Ar.setFromMatrixColumn(e,1).length(),a=1/Ar.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){let u=a*h,f=a*d,p=o*h,_=o*d;t[0]=l*h,t[4]=-l*d,t[8]=c,t[1]=f+p*c,t[5]=u-_*c,t[9]=-o*l,t[2]=_-u*c,t[6]=p+f*c,t[10]=a*l}else if(e.order==="YXZ"){let u=l*h,f=l*d,p=c*h,_=c*d;t[0]=u+_*o,t[4]=p*o-f,t[8]=a*c,t[1]=a*d,t[5]=a*h,t[9]=-o,t[2]=f*o-p,t[6]=_+u*o,t[10]=a*l}else if(e.order==="ZXY"){let u=l*h,f=l*d,p=c*h,_=c*d;t[0]=u-_*o,t[4]=-a*d,t[8]=p+f*o,t[1]=f+p*o,t[5]=a*h,t[9]=_-u*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let u=a*h,f=a*d,p=o*h,_=o*d;t[0]=l*h,t[4]=p*c-f,t[8]=u*c+_,t[1]=l*d,t[5]=_*c+u,t[9]=f*c-p,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let u=a*l,f=a*c,p=o*l,_=o*c;t[0]=l*h,t[4]=_-u*d,t[8]=p*d+f,t[1]=d,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=f*d+p,t[10]=u-_*d}else if(e.order==="XZY"){let u=a*l,f=a*c,p=o*l,_=o*c;t[0]=l*h,t[4]=-d,t[8]=c*h,t[1]=u*d+_,t[5]=a*h,t[9]=f*d-p,t[2]=p*d-f,t[6]=o*h,t[10]=_*d+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(x_,e,v_)}lookAt(e,t,n){let s=this.elements;return Wn.subVectors(e,t),Wn.lengthSq()===0&&(Wn.z=1),Wn.normalize(),cs.crossVectors(n,Wn),cs.lengthSq()===0&&(Math.abs(n.z)===1?Wn.x+=1e-4:Wn.z+=1e-4,Wn.normalize(),cs.crossVectors(n,Wn)),cs.normalize(),Tc.crossVectors(Wn,cs),s[0]=cs.x,s[4]=Tc.x,s[8]=Wn.x,s[1]=cs.y,s[5]=Tc.y,s[9]=Wn.y,s[2]=cs.z,s[6]=Tc.z,s[10]=Wn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],d=n[5],u=n[9],f=n[13],p=n[2],_=n[6],g=n[10],m=n[14],y=n[3],S=n[7],x=n[11],b=n[15],T=s[0],P=s[4],M=s[8],w=s[12],C=s[1],D=s[5],F=s[9],B=s[13],O=s[2],W=s[6],ce=s[10],oe=s[14],me=s[3],$=s[7],Y=s[11],J=s[15];return r[0]=a*T+o*C+l*O+c*me,r[4]=a*P+o*D+l*W+c*$,r[8]=a*M+o*F+l*ce+c*Y,r[12]=a*w+o*B+l*oe+c*J,r[1]=h*T+d*C+u*O+f*me,r[5]=h*P+d*D+u*W+f*$,r[9]=h*M+d*F+u*ce+f*Y,r[13]=h*w+d*B+u*oe+f*J,r[2]=p*T+_*C+g*O+m*me,r[6]=p*P+_*D+g*W+m*$,r[10]=p*M+_*F+g*ce+m*Y,r[14]=p*w+_*B+g*oe+m*J,r[3]=y*T+S*C+x*O+b*me,r[7]=y*P+S*D+x*W+b*$,r[11]=y*M+S*F+x*ce+b*Y,r[15]=y*w+S*B+x*oe+b*J,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],d=e[6],u=e[10],f=e[14],p=e[3],_=e[7],g=e[11],m=e[15],y=l*f-c*u,S=o*f-c*d,x=o*u-l*d,b=a*f-c*h,T=a*u-l*h,P=a*d-o*h;return t*(_*y-g*S+m*x)-n*(p*y-g*b+m*T)+s*(p*S-_*b+m*P)-r*(p*x-_*T+g*P)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return t*(a*h-o*c)-n*(r*h-o*l)+s*(r*c-a*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=e[9],u=e[10],f=e[11],p=e[12],_=e[13],g=e[14],m=e[15],y=t*o-n*a,S=t*l-s*a,x=t*c-r*a,b=n*l-s*o,T=n*c-r*o,P=s*c-r*l,M=h*_-d*p,w=h*g-u*p,C=h*m-f*p,D=d*g-u*_,F=d*m-f*_,B=u*m-f*g,O=y*B-S*F+x*D+b*C-T*w+P*M;if(O===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let W=1/O;return e[0]=(o*B-l*F+c*D)*W,e[1]=(s*F-n*B-r*D)*W,e[2]=(_*P-g*T+m*b)*W,e[3]=(u*T-d*P-f*b)*W,e[4]=(l*C-a*B-c*w)*W,e[5]=(t*B-s*C+r*w)*W,e[6]=(g*x-p*P-m*S)*W,e[7]=(h*P-u*x+f*S)*W,e[8]=(a*F-o*C+c*M)*W,e[9]=(n*C-t*F-r*M)*W,e[10]=(p*T-_*x+m*y)*W,e[11]=(d*x-h*T-f*y)*W,e[12]=(o*w-a*D-l*M)*W,e[13]=(t*D-n*w+s*M)*W,e[14]=(_*S-p*b-g*y)*W,e[15]=(h*b-d*S+u*y)*W,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,d=o+o,u=r*c,f=r*h,p=r*d,_=a*h,g=a*d,m=o*d,y=l*c,S=l*h,x=l*d,b=n.x,T=n.y,P=n.z;return s[0]=(1-(_+m))*b,s[1]=(f+x)*b,s[2]=(p-S)*b,s[3]=0,s[4]=(f-x)*T,s[5]=(1-(u+m))*T,s[6]=(g+y)*T,s[7]=0,s[8]=(p+S)*P,s[9]=(g-y)*P,s[10]=(1-(u+_))*P,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=Ar.set(s[0],s[1],s[2]).length(),o=Ar.set(s[4],s[5],s[6]).length(),l=Ar.set(s[8],s[9],s[10]).length();r<0&&(a=-a),ai.copy(this);let c=1/a,h=1/o,d=1/l;return ai.elements[0]*=c,ai.elements[1]*=c,ai.elements[2]*=c,ai.elements[4]*=h,ai.elements[5]*=h,ai.elements[6]*=h,ai.elements[8]*=d,ai.elements[9]*=d,ai.elements[10]*=d,t.setFromRotationMatrix(ai),n.x=a,n.y=o,n.z=l,this}makePerspective(e,t,n,s,r,a,o=On,l=!1){let c=this.elements,h=2*r/(t-e),d=2*r/(n-s),u=(t+e)/(t-e),f=(n+s)/(n-s),p,_;if(l)p=r/(a-r),_=a*r/(a-r);else if(o===On)p=-(a+r)/(a-r),_=-2*a*r/(a-r);else if(o===xs)p=-a/(a-r),_=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=d,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=On,l=!1){let c=this.elements,h=2/(t-e),d=2/(n-s),u=-(t+e)/(t-e),f=-(n+s)/(n-s),p,_;if(l)p=1/(a-r),_=a/(a-r);else if(o===On)p=-2/(a-r),_=-(a+r)/(a-r);else if(o===xs)p=-1/(a-r),_=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=d,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Ar=new L,ai=new rt,x_=new L(0,0,0),v_=new L(1,1,1),cs=new L,Tc=new L,Wn=new L,Np=new rt,Up=new an,ei=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],d=s[2],u=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(st(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-st(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(st(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-st(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(st(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-st(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Oe("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Np.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Np,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Up.setFromEuler(this),this.setFromQuaternion(Up,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ei.DEFAULT_ORDER="XYZ";var $s=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},y_=0,Fp=new L,Er=new an,Di=new rt,Ac=new L,qa=new L,M_=new L,S_=new an,Op=new L(1,0,0),Bp=new L(0,1,0),zp=new L(0,0,1),kp={type:"added"},b_={type:"removed"},Cr={type:"childadded",child:null},cd={type:"childremoved",child:null},wt=class i extends zn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:y_++}),this.uuid=qn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new L,t=new ei,n=new an,s=new L(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new rt},normalMatrix:{value:new lt}}),this.matrix=new rt,this.matrixWorld=new rt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new $s,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Er.setFromAxisAngle(e,t),this.quaternion.multiply(Er),this}rotateOnWorldAxis(e,t){return Er.setFromAxisAngle(e,t),this.quaternion.premultiply(Er),this}rotateX(e){return this.rotateOnAxis(Op,e)}rotateY(e){return this.rotateOnAxis(Bp,e)}rotateZ(e){return this.rotateOnAxis(zp,e)}translateOnAxis(e,t){return Fp.copy(e).applyQuaternion(this.quaternion),this.position.add(Fp.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Op,e)}translateY(e){return this.translateOnAxis(Bp,e)}translateZ(e){return this.translateOnAxis(zp,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Di.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Ac.copy(e):Ac.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),qa.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Di.lookAt(qa,Ac,this.up):Di.lookAt(Ac,qa,this.up),this.quaternion.setFromRotationMatrix(Di),s&&(Di.extractRotation(s.matrixWorld),Er.setFromRotationMatrix(Di),this.quaternion.premultiply(Er.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(et("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(kp),Cr.child=e,this.dispatchEvent(Cr),Cr.child=null):et("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(b_),cd.child=e,this.dispatchEvent(cd),cd.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Di.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Di.multiply(e.parent.matrixWorld)),e.applyMatrix4(Di),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(kp),Cr.child=e,this.dispatchEvent(Cr),Cr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(qa,e,M_),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(qa,S_,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),d=a(e.shapes),u=a(e.skeletons),f=a(e.animations),p=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};wt.DEFAULT_UP=new L(0,1,0);wt.DEFAULT_MATRIX_AUTO_UPDATE=!0;wt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Tn=class extends wt{constructor(){super(),this.isGroup=!0,this.type="Group"}},w_={type:"move"},Ks=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Tn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Tn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Tn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let _ of e.hand.values()){let g=t.getJointPose(_,n),m=this._getHandJoint(c,_);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),f=.02,p=.005;c.inputState.pinching&&u>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(w_)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Tn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},k0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},hs={h:0,s:0,l:0},Ec={h:0,s:0,l:0};function hd(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var qe=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Xt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,gt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=gt.workingColorSpace){return this.r=e,this.g=t,this.b=n,gt.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=gt.workingColorSpace){if(e=Bf(e,1),t=st(t,0,1),n=st(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=hd(a,r,e+1/3),this.g=hd(a,r,e),this.b=hd(a,r,e-1/3)}return gt.colorSpaceToWorking(this,s),this}setStyle(e,t=Xt){function n(r){r!==void 0&&parseFloat(r)<1&&Oe("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Oe("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Oe("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Xt){let n=k0[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Oe("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ki(e.r),this.g=ki(e.g),this.b=ki(e.b),this}copyLinearToSRGB(e){return this.r=qr(e.r),this.g=qr(e.g),this.b=qr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Xt){return gt.workingToColorSpace(pn.copy(this),e),Math.round(st(pn.r*255,0,255))*65536+Math.round(st(pn.g*255,0,255))*256+Math.round(st(pn.b*255,0,255))}getHexString(e=Xt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=gt.workingColorSpace){gt.workingToColorSpace(pn.copy(this),t);let n=pn.r,s=pn.g,r=pn.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let d=a-o;switch(c=h<=.5?d/(a+o):d/(2-a-o),a){case n:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-n)/d+2;break;case r:l=(n-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=gt.workingColorSpace){return gt.workingToColorSpace(pn.copy(this),t),e.r=pn.r,e.g=pn.g,e.b=pn.b,e}getStyle(e=Xt){gt.workingToColorSpace(pn.copy(this),e);let t=pn.r,n=pn.g,s=pn.b;return e!==Xt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(hs),this.setHSL(hs.h+e,hs.s+t,hs.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(hs),e.getHSL(Ec);let n=lo(hs.h,Ec.h,t),s=lo(hs.s,Ec.s,t),r=lo(hs.l,Ec.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},pn=new qe;qe.NAMES=k0;var So=class i{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new qe(e),this.density=t}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}},bo=class i{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new qe(e),this.near=t,this.far=n}clone(){return new i(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Vi=class extends wt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ei,this.environmentIntensity=1,this.environmentRotation=new ei,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},oi=new L,Ni=new L,ud=new L,Ui=new L,Rr=new L,Pr=new L,Vp=new L,dd=new L,fd=new L,pd=new L,md=new Rt,gd=new Rt,_d=new Rt,hi=class i{constructor(e=new L,t=new L,n=new L){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),oi.subVectors(e,t),s.cross(oi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){oi.subVectors(s,t),Ni.subVectors(n,t),ud.subVectors(e,t);let a=oi.dot(oi),o=oi.dot(Ni),l=oi.dot(ud),c=Ni.dot(Ni),h=Ni.dot(ud),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;let u=1/d,f=(c*l-o*h)*u,p=(a*h-o*l)*u;return r.set(1-f-p,p,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Ui)===null?!1:Ui.x>=0&&Ui.y>=0&&Ui.x+Ui.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,Ui)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Ui.x),l.addScaledVector(a,Ui.y),l.addScaledVector(o,Ui.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return md.setScalar(0),gd.setScalar(0),_d.setScalar(0),md.fromBufferAttribute(e,t),gd.fromBufferAttribute(e,n),_d.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(md,r.x),a.addScaledVector(gd,r.y),a.addScaledVector(_d,r.z),a}static isFrontFacing(e,t,n,s){return oi.subVectors(n,t),Ni.subVectors(e,t),oi.cross(Ni).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return oi.subVectors(this.c,this.b),Ni.subVectors(this.a,this.b),oi.cross(Ni).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;Rr.subVectors(s,n),Pr.subVectors(r,n),dd.subVectors(e,n);let l=Rr.dot(dd),c=Pr.dot(dd);if(l<=0&&c<=0)return t.copy(n);fd.subVectors(e,s);let h=Rr.dot(fd),d=Pr.dot(fd);if(h>=0&&d<=h)return t.copy(s);let u=l*d-h*c;if(u<=0&&l>=0&&h<=0)return a=l/(l-h),t.copy(n).addScaledVector(Rr,a);pd.subVectors(e,r);let f=Rr.dot(pd),p=Pr.dot(pd);if(p>=0&&f<=p)return t.copy(r);let _=f*c-l*p;if(_<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Pr,o);let g=h*p-f*d;if(g<=0&&d-h>=0&&f-p>=0)return Vp.subVectors(r,s),o=(d-h)/(d-h+(f-p)),t.copy(s).addScaledVector(Vp,o);let m=1/(g+_+u);return a=_*m,o=u*m,t.copy(n).addScaledVector(Rr,a).addScaledVector(Pr,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},en=class{constructor(e=new L(1/0,1/0,1/0),t=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(li.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(li.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=li.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,li):li.fromBufferAttribute(r,a),li.applyMatrix4(e.matrixWorld),this.expandByPoint(li);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Cc.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Cc.copy(n.boundingBox)),Cc.applyMatrix4(e.matrixWorld),this.union(Cc)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,li),li.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ya),Rc.subVectors(this.max,Ya),Ir.subVectors(e.a,Ya),Lr.subVectors(e.b,Ya),Dr.subVectors(e.c,Ya),us.subVectors(Lr,Ir),ds.subVectors(Dr,Lr),Ds.subVectors(Ir,Dr);let t=[0,-us.z,us.y,0,-ds.z,ds.y,0,-Ds.z,Ds.y,us.z,0,-us.x,ds.z,0,-ds.x,Ds.z,0,-Ds.x,-us.y,us.x,0,-ds.y,ds.x,0,-Ds.y,Ds.x,0];return!xd(t,Ir,Lr,Dr,Rc)||(t=[1,0,0,0,1,0,0,0,1],!xd(t,Ir,Lr,Dr,Rc))?!1:(Pc.crossVectors(us,ds),t=[Pc.x,Pc.y,Pc.z],xd(t,Ir,Lr,Dr,Rc))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,li).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(li).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Fi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Fi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Fi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Fi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Fi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Fi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Fi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Fi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Fi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Fi=[new L,new L,new L,new L,new L,new L,new L,new L],li=new L,Cc=new en,Ir=new L,Lr=new L,Dr=new L,us=new L,ds=new L,Ds=new L,Ya=new L,Rc=new L,Pc=new L,Ns=new L;function xd(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Ns.fromArray(i,r);let o=s.x*Math.abs(Ns.x)+s.y*Math.abs(Ns.y)+s.z*Math.abs(Ns.z),l=e.dot(Ns),c=t.dot(Ns),h=n.dot(Ns);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var zi=T_();function T_(){let i=new ArrayBuffer(4),e=new Float32Array(i),t=new Uint32Array(i),n=new Uint32Array(512),s=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(n[l]=0,n[l|256]=32768,s[l]=24,s[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,s[l]=-c-1,s[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,s[l]=13,s[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,s[l]=24,s[l|256]=24):(n[l]=31744,n[l|256]=64512,s[l]=13,s[l|256]=13)}let r=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;(c&8388608)===0;)c<<=1,h-=8388608;c&=-8388609,h+=947912704,r[l]=c|h}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:e,uint32View:t,baseTable:n,shiftTable:s,mantissaTable:r,exponentTable:a,offsetTable:o}}function Fn(i){Math.abs(i)>65504&&Oe("DataUtils.toHalfFloat(): Value out of range."),i=st(i,-65504,65504),zi.floatView[0]=i;let e=zi.uint32View[0],t=e>>23&511;return zi.baseTable[t]+((e&8388607)>>zi.shiftTable[t])}function so(i){let e=i>>10;return zi.uint32View[0]=zi.mantissaTable[zi.offsetTable[e]+(i&1023)]+zi.exponentTable[e],zi.floatView[0]}var vh=class{static toHalfFloat(e){return Fn(e)}static fromHalfFloat(e){return so(e)}},Jt=new L,Ic=new we,A_=0,bt=class extends zn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:A_++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=dc,this.updateRanges=[],this.gpuType=gn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ic.fromBufferAttribute(this,t),Ic.applyMatrix3(e),this.setXY(t,Ic.x,Ic.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Jt.fromBufferAttribute(this,t),Jt.applyMatrix3(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Jt.fromBufferAttribute(this,t),Jt.applyMatrix4(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Jt.fromBufferAttribute(this,t),Jt.applyNormalMatrix(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Jt.fromBufferAttribute(this,t),Jt.transformDirection(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=bn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=ht(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=bn(t,this.array)),t}setX(e,t){return this.normalized&&(t=ht(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=bn(t,this.array)),t}setY(e,t){return this.normalized&&(t=ht(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=bn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=ht(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=bn(t,this.array)),t}setW(e,t){return this.normalized&&(t=ht(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=ht(t,this.array),n=ht(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=ht(t,this.array),n=ht(n,this.array),s=ht(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=ht(t,this.array),n=ht(n,this.array),s=ht(s,this.array),r=ht(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}},yh=class extends bt{constructor(e,t,n){super(new Int8Array(e),t,n)}},Mh=class extends bt{constructor(e,t,n){super(new Uint8Array(e),t,n)}},Sh=class extends bt{constructor(e,t,n){super(new Uint8ClampedArray(e),t,n)}},bh=class extends bt{constructor(e,t,n){super(new Int16Array(e),t,n)}},ta=class extends bt{constructor(e,t,n){super(new Uint16Array(e),t,n)}},wh=class extends bt{constructor(e,t,n){super(new Int32Array(e),t,n)}},na=class extends bt{constructor(e,t,n){super(new Uint32Array(e),t,n)}},Th=class extends bt{constructor(e,t,n){super(new Uint16Array(e),t,n),this.isFloat16BufferAttribute=!0}getX(e){let t=so(this.array[e*this.itemSize]);return this.normalized&&(t=bn(t,this.array)),t}setX(e,t){return this.normalized&&(t=ht(t,this.array)),this.array[e*this.itemSize]=Fn(t),this}getY(e){let t=so(this.array[e*this.itemSize+1]);return this.normalized&&(t=bn(t,this.array)),t}setY(e,t){return this.normalized&&(t=ht(t,this.array)),this.array[e*this.itemSize+1]=Fn(t),this}getZ(e){let t=so(this.array[e*this.itemSize+2]);return this.normalized&&(t=bn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=ht(t,this.array)),this.array[e*this.itemSize+2]=Fn(t),this}getW(e){let t=so(this.array[e*this.itemSize+3]);return this.normalized&&(t=bn(t,this.array)),t}setW(e,t){return this.normalized&&(t=ht(t,this.array)),this.array[e*this.itemSize+3]=Fn(t),this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=ht(t,this.array),n=ht(n,this.array)),this.array[e+0]=Fn(t),this.array[e+1]=Fn(n),this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=ht(t,this.array),n=ht(n,this.array),s=ht(s,this.array)),this.array[e+0]=Fn(t),this.array[e+1]=Fn(n),this.array[e+2]=Fn(s),this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=ht(t,this.array),n=ht(n,this.array),s=ht(s,this.array),r=ht(r,this.array)),this.array[e+0]=Fn(t),this.array[e+1]=Fn(n),this.array[e+2]=Fn(s),this.array[e+3]=Fn(r),this}},Ge=class extends bt{constructor(e,t,n){super(new Float32Array(e),t,n)}},E_=new en,Za=new L,vd=new L,$t=class{constructor(e=new L,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):E_.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Za.subVectors(e,this.center);let t=Za.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Za,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(vd.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Za.copy(e.center).add(vd)),this.expandByPoint(Za.copy(e.center).sub(vd))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},C_=0,Kn=new rt,yd=new wt,Nr=new L,Xn=new en,Ja=new en,rn=new L,at=class i extends zn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:C_++}),this.uuid=qn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Kg(e)?na:ta)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new lt().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Kn.makeRotationFromQuaternion(e),this.applyMatrix4(Kn),this}rotateX(e){return Kn.makeRotationX(e),this.applyMatrix4(Kn),this}rotateY(e){return Kn.makeRotationY(e),this.applyMatrix4(Kn),this}rotateZ(e){return Kn.makeRotationZ(e),this.applyMatrix4(Kn),this}translate(e,t,n){return Kn.makeTranslation(e,t,n),this.applyMatrix4(Kn),this}scale(e,t,n){return Kn.makeScale(e,t,n),this.applyMatrix4(Kn),this}lookAt(e){return yd.lookAt(e),yd.updateMatrix(),this.applyMatrix4(yd.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Nr).negate(),this.translate(Nr.x,Nr.y,Nr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Ge(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Oe("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new en);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){et("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];Xn.setFromBufferAttribute(r),this.morphTargetsRelative?(rn.addVectors(this.boundingBox.min,Xn.min),this.boundingBox.expandByPoint(rn),rn.addVectors(this.boundingBox.max,Xn.max),this.boundingBox.expandByPoint(rn)):(this.boundingBox.expandByPoint(Xn.min),this.boundingBox.expandByPoint(Xn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&et('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new $t);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){et("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(e){let n=this.boundingSphere.center;if(Xn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Ja.setFromBufferAttribute(o),this.morphTargetsRelative?(rn.addVectors(Xn.min,Ja.min),Xn.expandByPoint(rn),rn.addVectors(Xn.max,Ja.max),Xn.expandByPoint(rn)):(Xn.expandByPoint(Ja.min),Xn.expandByPoint(Ja.max))}Xn.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)rn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(rn));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)rn.fromBufferAttribute(o,c),l&&(Nr.fromBufferAttribute(e,c),rn.add(Nr)),s=Math.max(s,n.distanceToSquared(rn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&et('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){et("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new bt(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[];for(let M=0;M<n.count;M++)o[M]=new L,l[M]=new L;let c=new L,h=new L,d=new L,u=new we,f=new we,p=new we,_=new L,g=new L;function m(M,w,C){c.fromBufferAttribute(n,M),h.fromBufferAttribute(n,w),d.fromBufferAttribute(n,C),u.fromBufferAttribute(r,M),f.fromBufferAttribute(r,w),p.fromBufferAttribute(r,C),h.sub(c),d.sub(c),f.sub(u),p.sub(u);let D=1/(f.x*p.y-p.x*f.y);isFinite(D)&&(_.copy(h).multiplyScalar(p.y).addScaledVector(d,-f.y).multiplyScalar(D),g.copy(d).multiplyScalar(f.x).addScaledVector(h,-p.x).multiplyScalar(D),o[M].add(_),o[w].add(_),o[C].add(_),l[M].add(g),l[w].add(g),l[C].add(g))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let M=0,w=y.length;M<w;++M){let C=y[M],D=C.start,F=C.count;for(let B=D,O=D+F;B<O;B+=3)m(e.getX(B+0),e.getX(B+1),e.getX(B+2))}let S=new L,x=new L,b=new L,T=new L;function P(M){b.fromBufferAttribute(s,M),T.copy(b);let w=o[M];S.copy(w),S.sub(b.multiplyScalar(b.dot(w))).normalize(),x.crossVectors(T,w);let D=x.dot(l[M])<0?-1:1;a.setXYZW(M,S.x,S.y,S.z,D)}for(let M=0,w=y.length;M<w;++M){let C=y[M],D=C.start,F=C.count;for(let B=D,O=D+F;B<O;B+=3)P(e.getX(B+0)),P(e.getX(B+1)),P(e.getX(B+2))}this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new bt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,f=n.count;u<f;u++)n.setXYZ(u,0,0,0);let s=new L,r=new L,a=new L,o=new L,l=new L,c=new L,h=new L,d=new L;if(e)for(let u=0,f=e.count;u<f;u+=3){let p=e.getX(u+0),_=e.getX(u+1),g=e.getX(u+2);s.fromBufferAttribute(t,p),r.fromBufferAttribute(t,_),a.fromBufferAttribute(t,g),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let u=0,f=t.count;u<f;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)rn.fromBufferAttribute(e,t),rn.normalize(),e.setXYZ(t,rn.x,rn.y,rn.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,d=o.normalized,u=new c.constructor(l.length*h),f=0,p=0;for(let _=0,g=l.length;_<g;_++){o.isInterleavedBufferAttribute?f=l[_]*o.data.stride+o.offset:f=l[_]*h;for(let m=0;m<h;m++)u[p++]=c[f++]}return new bt(u,h,d)}if(this.index===null)return Oe("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,n);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,d=c.length;h<d;h++){let u=c[h],f=e(u,n);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){let f=c[d];h.push(f.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],d=r[c];for(let u=0,f=d.length;u<f;u++)h.push(d[u].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},js=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=dc,this.updateRanges=[],this.version=0,this.uuid=qn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=qn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=qn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer)));let t={uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride};return t.usage=this.usage,t}},Sn=new L,ys=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Sn.fromBufferAttribute(this,t),Sn.applyMatrix4(e),this.setXYZ(t,Sn.x,Sn.y,Sn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Sn.fromBufferAttribute(this,t),Sn.applyNormalMatrix(e),this.setXYZ(t,Sn.x,Sn.y,Sn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Sn.fromBufferAttribute(this,t),Sn.transformDirection(e),this.setXYZ(t,Sn.x,Sn.y,Sn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=bn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=ht(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=ht(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=ht(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=ht(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=ht(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=bn(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=bn(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=bn(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=bn(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=ht(t,this.array),n=ht(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=ht(t,this.array),n=ht(n,this.array),s=ht(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=ht(t,this.array),n=ht(n,this.array),s=ht(s,this.array),r=ht(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Qr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new bt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Qr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Md=new L,R_=new L,P_=new lt,jn=class{constructor(e=new L(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Md.subVectors(n,t).cross(R_.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(Md),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||P_.getNormalMatrix(e),s=this.coplanarPoint(Md).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},I_=0,Kt=class extends zn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:I_++}),this.uuid=qn(),this.name="",this.type="Material",this.blending=fr,this.side=Ji,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Tu,this.blendDst=Au,this.blendEquation=Ps,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new qe(0,0,0),this.blendAlpha=0,this.depthFunc=qs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Pf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=oo,this.stencilZFail=oo,this.stencilZPass=oo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Oe(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Oe(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new qe().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new jn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new we().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new we().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},ia=class extends Kt{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new qe(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Ur,$a=new L,Fr=new L,Or=new L,Br=new we,Ka=new we,V0=new rt,Lc=new L,ja=new L,Dc=new L,Gp=new we,Sd=new we,Hp=new we,wo=class extends wt{constructor(e=new ia){if(super(),this.isSprite=!0,this.type="Sprite",Ur===void 0){Ur=new at;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new js(t,5);Ur.setIndex([0,1,2,0,2,3]),Ur.setAttribute("position",new ys(n,3,0,!1)),Ur.setAttribute("uv",new ys(n,2,3,!1))}this.geometry=Ur,this.material=e,this.center=new we(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&et('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Fr.setFromMatrixScale(this.matrixWorld),V0.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Or.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Fr.multiplyScalar(-Or.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;Nc(Lc.set(-.5,-.5,0),Or,a,Fr,s,r),Nc(ja.set(.5,-.5,0),Or,a,Fr,s,r),Nc(Dc.set(.5,.5,0),Or,a,Fr,s,r),Gp.set(0,0),Sd.set(1,0),Hp.set(1,1);let o=e.ray.intersectTriangle(Lc,ja,Dc,!1,$a);if(o===null&&(Nc(ja.set(-.5,.5,0),Or,a,Fr,s,r),Sd.set(0,1),o=e.ray.intersectTriangle(Lc,Dc,ja,!1,$a),o===null))return;let l=e.ray.origin.distanceTo($a);l<e.near||l>e.far||t.push({distance:l,point:$a.clone(),uv:hi.getInterpolation($a,Lc,ja,Dc,Gp,Sd,Hp,new we),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function Nc(i,e,t,n,s,r){Br.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(Ka.x=r*Br.x-s*Br.y,Ka.y=s*Br.x+r*Br.y):Ka.copy(Br),i.copy(e),i.x+=Ka.x,i.y+=Ka.y,i.applyMatrix4(V0)}var Uc=new L,Wp=new L,To=class extends wt{constructor(){super(),this.isLOD=!0,this._currentLevel=0,this.type="LOD",Object.defineProperties(this,{levels:{enumerable:!0,value:[]}}),this.autoUpdate=!0}copy(e){super.copy(e,!1);let t=e.levels;for(let n=0,s=t.length;n<s;n++){let r=t[n];this.addLevel(r.object.clone(),r.distance,r.hysteresis)}return this.autoUpdate=e.autoUpdate,this}addLevel(e,t=0,n=0){t=Math.abs(t);let s=this.levels,r;for(r=0;r<s.length&&!(t<s[r].distance);r++);return s.splice(r,0,{distance:t,hysteresis:n,object:e}),this.add(e),this}removeLevel(e){let t=this.levels;for(let n=0;n<t.length;n++)if(t[n].distance===e){let s=t.splice(n,1);return this.remove(s[0].object),!0}return!1}getCurrentLevel(){return this._currentLevel}getObjectForDistance(e){let t=this.levels;if(t.length>0){let n,s;for(n=1,s=t.length;n<s;n++){let r=t[n].distance;if(t[n].object.visible&&(r-=r*t[n].hysteresis),e<r)break}return t[n-1].object}return null}raycast(e,t){if(this.levels.length>0){Uc.setFromMatrixPosition(this.matrixWorld);let s=e.ray.origin.distanceTo(Uc);this.getObjectForDistance(s).raycast(e,t)}}update(e){let t=this.levels;if(t.length>1){Uc.setFromMatrixPosition(e.matrixWorld),Wp.setFromMatrixPosition(this.matrixWorld);let n=Uc.distanceTo(Wp)/e.zoom;t[0].object.visible=!0;let s,r;for(s=1,r=t.length;s<r;s++){let a=t[s].distance;if(t[s].object.visible&&(a-=a*t[s].hysteresis),n>=a)t[s-1].object.visible=!1,t[s].object.visible=!0;else break}for(this._currentLevel=s-1;s<r;s++)t[s].object.visible=!1}}toJSON(e){let t=super.toJSON(e);t.object.autoUpdate=this.autoUpdate,t.object.levels=[];let n=this.levels;for(let s=0,r=n.length;s<r;s++){let a=n[s];t.object.levels.push({object:a.object.uuid,distance:a.distance,hysteresis:a.hysteresis})}return t}},Oi=new L,bd=new L,Fc=new L,Oc=new L,Gi=class{constructor(e=new L,t=new L(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Oi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Oi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Oi.copy(this.origin).addScaledVector(this.direction,t),Oi.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){bd.copy(e).add(t).multiplyScalar(.5),Fc.copy(t).sub(e).normalize(),Oc.copy(this.origin).sub(bd);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Fc),o=Oc.dot(this.direction),l=-Oc.dot(Fc),c=Oc.lengthSq(),h=Math.abs(1-a*a),d,u,f,p;if(h>0)if(d=a*l-o,u=a*o-l,p=r*h,d>=0)if(u>=-p)if(u<=p){let _=1/h;d*=_,u*=_,f=d*(d+a*u+2*o)+u*(a*d+u+2*l)+c}else u=r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;else u=-r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;else u<=-p?(d=Math.max(0,-(-a*r+o)),u=d>0?-r:Math.min(Math.max(-r,-l),r),f=-d*d+u*(u+2*l)+c):u<=p?(d=0,u=Math.min(Math.max(-r,-l),r),f=u*(u+2*l)+c):(d=Math.max(0,-(a*r+o)),u=d>0?r:Math.min(Math.max(-r,-l),r),f=-d*d+u*(u+2*l)+c);else u=a>0?-r:r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(bd).addScaledVector(Fc,u),f}intersectSphere(e,t){if(e.radius<0)return null;Oi.subVectors(e.center,this.origin);let n=Oi.dot(this.direction),s=Oi.dot(Oi)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(n=(e.min.x-u.x)*c,s=(e.max.x-u.x)*c):(n=(e.max.x-u.x)*c,s=(e.min.x-u.x)*c),h>=0?(r=(e.min.y-u.y)*h,a=(e.max.y-u.y)*h):(r=(e.max.y-u.y)*h,a=(e.min.y-u.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(e.min.z-u.z)*d,l=(e.max.z-u.z)*d):(o=(e.max.z-u.z)*d,l=(e.min.z-u.z)*d),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Oi)!==null}intersectTriangle(e,t,n,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,d=e.x-a.x,u=e.y-a.y,f=e.z-a.z,p=t.x-a.x,_=t.y-a.y,g=t.z-a.z,m=n.x-a.x,y=n.y-a.y,S=n.z-a.z,x=Math.abs(l),b=Math.abs(c),T=Math.abs(h),P,M,w,C,D,F,B,O,W,ce,oe,me;if(x>=b&&x>=T?(w=l,F=d,W=p,me=m,l>=0?(P=c,M=h,C=u,D=f,B=_,O=g,ce=y,oe=S):(P=h,M=c,C=f,D=u,B=g,O=_,ce=S,oe=y)):b>=T?(w=c,F=u,W=_,me=y,c>=0?(P=h,M=l,C=f,D=d,B=g,O=p,ce=S,oe=m):(P=l,M=h,C=d,D=f,B=p,O=g,ce=m,oe=S)):(w=h,F=f,W=g,me=S,h>=0?(P=l,M=c,C=d,D=u,B=p,O=_,ce=m,oe=y):(P=c,M=l,C=u,D=d,B=_,O=p,ce=y,oe=m)),w===0)return null;let $=P/w,Y=M/w,J=1/w,Q=C-$*F,fe=D-Y*F,Pe=B-$*W,Te=O-Y*W,Me=ce-$*me,q=oe-Y*me,K=Me*Te-q*Pe,xe=Q*q-fe*Me,ye=Pe*fe-Te*Q;if(s){if(K<0||xe<0||ye<0)return null}else if((K<0||xe<0||ye<0)&&(K>0||xe>0||ye>0))return null;let Ae=K+xe+ye;if(Ae===0)return null;let De=J*(K*F+xe*W+ye*me);return(Ae>0?De<0:De>0)?null:this.at(De/Ae,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Vt=class extends Kt{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new qe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ei,this.combine=Aa,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Xp=new rt,Us=new Gi,Bc=new $t,qp=new L,zc=new L,kc=new L,Vc=new L,wd=new L,Gc=new L,Yp=new L,Hc=new L,Tt=class extends wt{constructor(e=new at,t=new Vt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){Gc.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],d=r[l];h!==0&&(wd.fromBufferAttribute(d,e),a?Gc.addScaledVector(wd,h):Gc.addScaledVector(wd.sub(t),h))}t.add(Gc)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Bc.copy(n.boundingSphere),Bc.applyMatrix4(r),Us.copy(e.ray).recast(e.near),!(Bc.containsPoint(Us.origin)===!1&&(Us.intersectSphere(Bc,qp)===null||Us.origin.distanceToSquared(qp)>(e.far-e.near)**2))&&(Xp.copy(r).invert(),Us.copy(e.ray).applyMatrix4(Xp),!(n.boundingBox!==null&&Us.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Us)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,_=u.length;p<_;p++){let g=u[p],m=a[g.materialIndex],y=Math.max(g.start,f.start),S=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let x=y,b=S;x<b;x+=3){let T=o.getX(x),P=o.getX(x+1),M=o.getX(x+2);s=Wc(this,m,e,n,c,h,d,T,P,M),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let p=Math.max(0,f.start),_=Math.min(o.count,f.start+f.count);for(let g=p,m=_;g<m;g+=3){let y=o.getX(g),S=o.getX(g+1),x=o.getX(g+2);s=Wc(this,a,e,n,c,h,d,y,S,x),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,_=u.length;p<_;p++){let g=u[p],m=a[g.materialIndex],y=Math.max(g.start,f.start),S=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let x=y,b=S;x<b;x+=3){let T=x,P=x+1,M=x+2;s=Wc(this,m,e,n,c,h,d,T,P,M),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let p=Math.max(0,f.start),_=Math.min(l.count,f.start+f.count);for(let g=p,m=_;g<m;g+=3){let y=g,S=g+1,x=g+2;s=Wc(this,a,e,n,c,h,d,y,S,x),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}};function L_(i,e,t,n,s,r,a,o){let l;if(e.side===xn?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===Ji,o),l===null)return null;Hc.copy(o),Hc.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(Hc);return c<t.near||c>t.far?null:{distance:c,point:Hc.clone(),object:i}}function Wc(i,e,t,n,s,r,a,o,l,c){i.getVertexPosition(o,zc),i.getVertexPosition(l,kc),i.getVertexPosition(c,Vc);let h=L_(i,e,t,n,zc,kc,Vc,Yp);if(h){let d=new L;hi.getBarycoord(Yp,zc,kc,Vc,d),s&&(h.uv=hi.getInterpolatedAttribute(s,o,l,c,d,new we)),r&&(h.uv1=hi.getInterpolatedAttribute(r,o,l,c,d,new we)),a&&(h.normal=hi.getInterpolatedAttribute(a,o,l,c,d,new L),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new L,materialIndex:0};hi.getNormal(zc,kc,Vc,u.normal),h.face=u,h.barycoord=d}return h}var Qa=new Rt,Zp=new Rt,Jp=new Rt,D_=new Rt,$p=new rt,Xc=new L,Td=new $t,Kp=new rt,Ad=new Gi,Ao=class extends Tt{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=ph,this.bindMatrix=new rt,this.bindMatrixInverse=new rt,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new en),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Xc),this.boundingBox.expandByPoint(Xc)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new $t),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Xc),this.boundingSphere.expandByPoint(Xc)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Td.copy(this.boundingSphere),Td.applyMatrix4(s),e.ray.intersectsSphere(Td)!==!1&&(Kp.copy(s).invert(),Ad.copy(e.ray).applyMatrix4(Kp),!(this.boundingBox!==null&&Ad.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Ad)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Rt,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===ph?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===wf?this.bindMatrixInverse.copy(this.bindMatrix).invert():Oe("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;Zp.fromBufferAttribute(s.attributes.skinIndex,e),Jp.fromBufferAttribute(s.attributes.skinWeight,e),t.isVector4?(Qa.copy(t),t.set(0,0,0,0)):(Qa.set(...t,1),t.set(0,0,0)),Qa.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=Jp.getComponent(r);if(a!==0){let o=Zp.getComponent(r);$p.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(D_.copy(Qa).applyMatrix4($p),a)}}return t.isVector4&&(t.w=Qa.w),t.applyMatrix4(this.bindMatrixInverse)}},sa=class extends wt{constructor(){super(),this.isBone=!0,this.type="Bone"}},An=class extends kt{constructor(e=null,t=1,n=1,s,r,a,o,l,c=zt,h=zt,d,u){super(null,a,o,l,c,h,s,r,d,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},jp=new rt,N_=new rt,Eo=class i{constructor(e=[],t=[]){this.uuid=qn(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){Oe("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new rt)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new rt;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:N_;jp.multiplyMatrices(o,t[r]),jp.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new An(t,e,e,_n,gn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],a=t[r];a===void 0&&(Oe("Skeleton: No bone found with UUID:",r),a=new sa),this.bones.push(a),this.boneInverses.push(new rt().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let a=t[s];e.bones.push(a.uuid);let o=n[s];e.boneInverses.push(o.toArray())}return e}},Hi=class extends bt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},zr=new rt,Qp=new rt,qc=[],em=new en,U_=new rt,eo=new Tt,to=new $t,Co=class extends Tt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Hi(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,U_)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new en),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,zr),em.copy(e.boundingBox).applyMatrix4(zr),this.boundingBox.union(em)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new $t),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,zr),to.copy(e.boundingSphere).applyMatrix4(zr),this.boundingSphere.union(to)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(eo.geometry=this.geometry,eo.material=this.material,eo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),to.copy(this.boundingSphere),to.applyMatrix4(n),e.ray.intersectsSphere(to)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,zr),Qp.multiplyMatrices(n,zr),eo.matrixWorld=Qp,eo.raycast(e,qc);for(let a=0,o=qc.length;a<o;a++){let l=qc[a];l.instanceId=r,l.object=this,t.push(l)}qc.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Hi(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new An(new Float32Array(s*this.count),s,this.count,Pl,gn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Fs=new $t,F_=new we(.5,.5),Yc=new L,Ti=class{constructor(e=new jn,t=new jn,n=new jn,s=new jn,r=new jn,a=new jn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=On,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],d=r[5],u=r[6],f=r[7],p=r[8],_=r[9],g=r[10],m=r[11],y=r[12],S=r[13],x=r[14],b=r[15];if(s[0].setComponents(c-a,f-h,m-p,b-y).normalize(),s[1].setComponents(c+a,f+h,m+p,b+y).normalize(),s[2].setComponents(c+o,f+d,m+_,b+S).normalize(),s[3].setComponents(c-o,f-d,m-_,b-S).normalize(),n)s[4].setComponents(l,u,g,x).normalize(),s[5].setComponents(c-l,f-u,m-g,b-x).normalize();else if(s[4].setComponents(c-l,f-u,m-g,b-x).normalize(),t===On)s[5].setComponents(c+l,f+u,m+g,b+x).normalize();else if(t===xs)s[5].setComponents(l,u,g,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Fs.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Fs.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Fs)}intersectsSprite(e){Fs.center.set(0,0,0);let t=F_.distanceTo(e.center);return Fs.radius=.7071067811865476+t,Fs.applyMatrix4(e.matrixWorld),this.intersectsSphere(Fs)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Yc.x=s.normal.x>0?e.max.x:e.min.x,Yc.y=s.normal.y>0?e.max.y:e.min.y,Yc.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Yc)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},tm=new rt,Ro=class i{constructor(){this.coordinateSystem=On,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];tm.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Ti),n[s].setFromProjectionMatrix(tm,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Ti),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};function Ed(i,e){return i-e}function O_(i,e){return i.z-e.z}function B_(i,e){return e.z-i.z}var Vd=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(e,t,n,s){let r=this.pool,a=this.list;this.index>=r.length&&r.push({start:-1,count:-1,z:-1,index:-1});let o=r[this.index];a.push(o),this.index++,o.start=e,o.count=t,o.z=n,o.index=s}reset(){this.list.length=0,this.index=0}},Un=new rt,z_=new qe(1,1,1),k_=new Ti,V_=new Ro,Zc=new en,Os=new $t,no=new L,nm=new L,G_=new L,Cd=new Vd,mn=new Tt,Jc=[];function H_(i,e,t=0){let n=e.itemSize;if(i.isInterleavedBufferAttribute||i.array.constructor!==e.array.constructor){let s=i.count;for(let r=0;r<s;r++)for(let a=0;a<n;a++)e.setComponent(r+t,a,i.getComponent(r,a))}else e.array.set(i.array,t*n);e.needsUpdate=!0}function Bs(i,e){if(i.constructor!==e.constructor){let t=Math.min(i.length,e.length);for(let n=0;n<t;n++)e[n]=i[n]}else{let t=Math.min(i.length,e.length);e.set(new i.constructor(i.buffer,0,t))}}var Po=class extends Tt{constructor(e,t,n=t*2,s){super(new at,s),this.isBatchedMesh=!0,this.perObjectFrustumCulled=!0,this.sortObjects=!0,this.boundingBox=null,this.boundingSphere=null,this.customSort=null,this._instanceInfo=[],this._geometryInfo=[],this._availableInstanceIds=[],this._availableGeometryIds=[],this._nextIndexStart=0,this._nextVertexStart=0,this._geometryCount=0,this._visibilityChanged=!0,this._geometryInitialized=!1,this._maxInstanceCount=e,this._maxVertexCount=t,this._maxIndexCount=n,this._multiDrawCounts=new Int32Array(e),this._multiDrawStarts=new Int32Array(e),this._multiDrawCount=0,this._multiDrawBytesPerElement=1,this._matricesTexture=null,this._indirectTexture=null,this._colorsTexture=null,this._initMatricesTexture(),this._initIndirectTexture()}get maxInstanceCount(){return this._maxInstanceCount}get instanceCount(){return this._instanceInfo.length-this._availableInstanceIds.length}get unusedVertexCount(){return this._maxVertexCount-this._nextVertexStart}get unusedIndexCount(){return this._maxIndexCount-this._nextIndexStart}_initMatricesTexture(){let e=Math.sqrt(this._maxInstanceCount*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4),n=new An(t,e,e,_n,gn);this._matricesTexture=n}_initIndirectTexture(){let e=Math.sqrt(this._maxInstanceCount);e=Math.ceil(e);let t=new Uint32Array(e*e),n=new An(t,e,e,Pa,Zn);this._indirectTexture=n}_initColorsTexture(){let e=Math.sqrt(this._maxInstanceCount);e=Math.ceil(e);let t=new Float32Array(e*e*4).fill(1),n=new An(t,e,e,_n,gn);n.colorSpace=gt.workingColorSpace,this._colorsTexture=n}_initializeGeometry(e){let t=this.geometry,n=this._maxVertexCount,s=this._maxIndexCount;if(this._geometryInitialized===!1){for(let r in e.attributes){let a=e.getAttribute(r),{array:o,itemSize:l,normalized:c}=a,h=new o.constructor(n*l),d=new bt(h,l,c);t.setAttribute(r,d)}if(e.getIndex()!==null){let r=n>65535?new Uint32Array(s):new Uint16Array(s);t.setIndex(new bt(r,1))}this._geometryInitialized=!0}}_validateGeometry(e){let t=this.geometry;if(!!e.getIndex()!=!!t.getIndex())throw new Error('THREE.BatchedMesh: All geometries must consistently have "index".');for(let n in t.attributes){if(!e.hasAttribute(n))throw new Error(`THREE.BatchedMesh: Added geometry missing "${n}". All geometries must have consistent attributes.`);let s=e.getAttribute(n),r=t.getAttribute(n);if(s.itemSize!==r.itemSize||s.normalized!==r.normalized)throw new Error("THREE.BatchedMesh: All attributes must have a consistent itemSize and normalized value.")}}validateInstanceId(e){let t=this._instanceInfo;if(e<0||e>=t.length||t[e].active===!1)throw new Error(`THREE.BatchedMesh: Invalid instanceId ${e}. Instance is either out of range or has been deleted.`)}validateGeometryId(e){let t=this._geometryInfo;if(e<0||e>=t.length||t[e].active===!1)throw new Error(`THREE.BatchedMesh: Invalid geometryId ${e}. Geometry is either out of range or has been deleted.`)}setCustomSort(e){return this.customSort=e,this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new en);let e=this.boundingBox,t=this._instanceInfo;e.makeEmpty();for(let n=0,s=t.length;n<s;n++){if(t[n].active===!1)continue;let r=t[n].geometryIndex;this.getMatrixAt(n,Un),this.getBoundingBoxAt(r,Zc).applyMatrix4(Un),e.union(Zc)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new $t);let e=this.boundingSphere,t=this._instanceInfo;e.makeEmpty();for(let n=0,s=t.length;n<s;n++){if(t[n].active===!1)continue;let r=t[n].geometryIndex;this.getMatrixAt(n,Un),this.getBoundingSphereAt(r,Os).applyMatrix4(Un),e.union(Os)}}addInstance(e){if(this._instanceInfo.length>=this.maxInstanceCount&&this._availableInstanceIds.length===0)throw new Error("THREE.BatchedMesh: Maximum item count reached.");let n={visible:!0,active:!0,geometryIndex:e},s=null;this._availableInstanceIds.length>0?(this._availableInstanceIds.sort(Ed),s=this._availableInstanceIds.shift(),this._instanceInfo[s]=n):(s=this._instanceInfo.length,this._instanceInfo.push(n));let r=this._matricesTexture;Un.identity().toArray(r.image.data,s*16),r.needsUpdate=!0;let a=this._colorsTexture;return a&&(z_.toArray(a.image.data,s*4),a.needsUpdate=!0),this._visibilityChanged=!0,s}addGeometry(e,t=-1,n=-1){this._initializeGeometry(e),this._validateGeometry(e);let s={vertexStart:-1,vertexCount:-1,reservedVertexCount:-1,indexStart:-1,indexCount:-1,reservedIndexCount:-1,start:-1,count:-1,boundingBox:null,boundingSphere:null,active:!0},r=this._geometryInfo;s.vertexStart=this._nextVertexStart,s.reservedVertexCount=t===-1?e.getAttribute("position").count:t;let a=e.getIndex();if(a!==null&&(s.indexStart=this._nextIndexStart,s.reservedIndexCount=n===-1?a.count:n),s.indexStart!==-1&&s.indexStart+s.reservedIndexCount>this._maxIndexCount||s.vertexStart+s.reservedVertexCount>this._maxVertexCount)throw new Error("THREE.BatchedMesh: Reserved space request exceeds the maximum buffer size.");let l;return this._availableGeometryIds.length>0?(this._availableGeometryIds.sort(Ed),l=this._availableGeometryIds.shift(),r[l]=s):(l=this._geometryCount,this._geometryCount++,r.push(s)),this.setGeometryAt(l,e),this._nextIndexStart=s.indexStart+s.reservedIndexCount,this._nextVertexStart=s.vertexStart+s.reservedVertexCount,l}setGeometryAt(e,t){if(e>=this._geometryCount)throw new Error("THREE.BatchedMesh: Maximum geometry count reached.");this._validateGeometry(t);let n=this.geometry,s=n.getIndex()!==null,r=n.getIndex(),a=t.getIndex(),o=this._geometryInfo[e];if(s&&a.count>o.reservedIndexCount||t.attributes.position.count>o.reservedVertexCount)throw new Error("THREE.BatchedMesh: Reserved space not large enough for provided geometry.");let l=o.vertexStart,c=o.reservedVertexCount;o.vertexCount=t.getAttribute("position").count;for(let h in n.attributes){let d=t.getAttribute(h),u=n.getAttribute(h);H_(d,u,l);let f=d.itemSize;for(let p=d.count,_=c;p<_;p++){let g=l+p;for(let m=0;m<f;m++)u.setComponent(g,m,0)}u.needsUpdate=!0,u.addUpdateRange(l*f,c*f)}if(s){let h=o.indexStart,d=o.reservedIndexCount;o.indexCount=t.getIndex().count;for(let u=0;u<a.count;u++)r.setX(h+u,l+a.getX(u));for(let u=a.count,f=d;u<f;u++)r.setX(h+u,l);r.needsUpdate=!0,r.addUpdateRange(h,o.reservedIndexCount)}return o.start=s?o.indexStart:o.vertexStart,o.count=s?o.indexCount:o.vertexCount,o.boundingBox=null,t.boundingBox!==null&&(o.boundingBox=t.boundingBox.clone()),o.boundingSphere=null,t.boundingSphere!==null&&(o.boundingSphere=t.boundingSphere.clone()),this._visibilityChanged=!0,e}deleteGeometry(e){let t=this._geometryInfo;if(e>=t.length||t[e].active===!1)return this;let n=this._instanceInfo;for(let s=0,r=n.length;s<r;s++)n[s].active&&n[s].geometryIndex===e&&this.deleteInstance(s);return t[e].active=!1,this._availableGeometryIds.push(e),this._visibilityChanged=!0,this}deleteInstance(e){return this.validateInstanceId(e),this._instanceInfo[e].active=!1,this._availableInstanceIds.push(e),this._visibilityChanged=!0,this}optimize(){let e=0,t=0,n=this._geometryInfo,s=n.map((a,o)=>o).sort((a,o)=>n[a].vertexStart-n[o].vertexStart),r=this.geometry;for(let a=0,o=n.length;a<o;a++){let l=s[a],c=n[l];if(c.active!==!1){if(r.index!==null){if(c.indexStart!==t){let{indexStart:h,vertexStart:d,reservedIndexCount:u}=c,f=r.index,p=f.array,_=e-d;for(let g=h;g<h+u;g++)p[g]=p[g]+_;f.array.copyWithin(t,h,h+u),f.addUpdateRange(t,u),f.needsUpdate=!0,c.indexStart=t}t+=c.reservedIndexCount}if(c.vertexStart!==e){let{vertexStart:h,reservedVertexCount:d}=c,u=r.attributes;for(let f in u){let p=u[f],{array:_,itemSize:g}=p;_.copyWithin(e*g,h*g,(h+d)*g),p.addUpdateRange(e*g,d*g),p.needsUpdate=!0}c.vertexStart=e}e+=c.reservedVertexCount,c.start=r.index?c.indexStart:c.vertexStart}}return this._nextIndexStart=t,this._nextVertexStart=e,this._visibilityChanged=!0,this}getBoundingBoxAt(e,t){if(e>=this._geometryCount)return null;let n=this.geometry,s=this._geometryInfo[e];if(s.boundingBox===null){let r=new en,a=n.index,o=n.attributes.position;for(let l=s.start,c=s.start+s.count;l<c;l++){let h=l;a&&(h=a.getX(h)),r.expandByPoint(no.fromBufferAttribute(o,h))}s.boundingBox=r}return t.copy(s.boundingBox),t}getBoundingSphereAt(e,t){if(e>=this._geometryCount)return null;let n=this.geometry,s=this._geometryInfo[e];if(s.boundingSphere===null){let r=new $t;this.getBoundingBoxAt(e,Zc),Zc.getCenter(r.center);let a=n.index,o=n.attributes.position,l=0;for(let c=s.start,h=s.start+s.count;c<h;c++){let d=c;a&&(d=a.getX(d)),no.fromBufferAttribute(o,d),l=Math.max(l,r.center.distanceToSquared(no))}r.radius=Math.sqrt(l),s.boundingSphere=r}return t.copy(s.boundingSphere),t}setMatrixAt(e,t){this.validateInstanceId(e);let n=this._matricesTexture,s=this._matricesTexture.image.data;return t.toArray(s,e*16),n.needsUpdate=!0,this}getMatrixAt(e,t){return this.validateInstanceId(e),t.fromArray(this._matricesTexture.image.data,e*16)}setColorAt(e,t){return this.validateInstanceId(e),this._colorsTexture===null&&this._initColorsTexture(),t.toArray(this._colorsTexture.image.data,e*4),this._colorsTexture.needsUpdate=!0,this}getColorAt(e,t){return this.validateInstanceId(e),this._colorsTexture===null?t.isVector4?t.set(1,1,1,1):t.setRGB(1,1,1):t.fromArray(this._colorsTexture.image.data,e*4)}setVisibleAt(e,t){return this.validateInstanceId(e),this._instanceInfo[e].visible===t?this:(this._instanceInfo[e].visible=t,this._visibilityChanged=!0,this)}getVisibleAt(e){return this.validateInstanceId(e),this._instanceInfo[e].visible}setGeometryIdAt(e,t){return this.validateInstanceId(e),this.validateGeometryId(t),this._instanceInfo[e].geometryIndex=t,this._visibilityChanged=!0,this}getGeometryIdAt(e){return this.validateInstanceId(e),this._instanceInfo[e].geometryIndex}getGeometryRangeAt(e,t={}){this.validateGeometryId(e);let n=this._geometryInfo[e];return t.vertexStart=n.vertexStart,t.vertexCount=n.vertexCount,t.reservedVertexCount=n.reservedVertexCount,t.indexStart=n.indexStart,t.indexCount=n.indexCount,t.reservedIndexCount=n.reservedIndexCount,t.start=n.start,t.count=n.count,t}setInstanceCount(e){let t=this._availableInstanceIds,n=this._instanceInfo;for(t.sort(Ed);t[t.length-1]===n.length-1;)n.pop(),t.pop();if(e<n.length)throw new Error(`THREE.BatchedMesh: Instance ids outside the range ${e} are being used. Cannot shrink instance count.`);let s=new Int32Array(e),r=new Int32Array(e);Bs(this._multiDrawCounts,s),Bs(this._multiDrawStarts,r),this._multiDrawCounts=s,this._multiDrawStarts=r,this._maxInstanceCount=e;let a=this._indirectTexture,o=this._matricesTexture,l=this._colorsTexture;a.dispose(),this._initIndirectTexture(),Bs(a.image.data,this._indirectTexture.image.data),o.dispose(),this._initMatricesTexture(),Bs(o.image.data,this._matricesTexture.image.data),l&&(l.dispose(),this._initColorsTexture(),Bs(l.image.data,this._colorsTexture.image.data))}setGeometrySize(e,t){let n=[...this._geometryInfo].filter(o=>o.active);if(Math.max(...n.map(o=>o.vertexStart+o.reservedVertexCount))>e)throw new Error(`THREE.BatchedMesh: Geometry vertex values are being used outside the range ${t}. Cannot shrink further.`);if(this.geometry.index&&Math.max(...n.map(l=>l.indexStart+l.reservedIndexCount))>t)throw new Error(`THREE.BatchedMesh: Geometry index values are being used outside the range ${t}. Cannot shrink further.`);let r=this.geometry;r.dispose(),this._maxVertexCount=e,this._maxIndexCount=t,this._geometryInitialized&&(this._geometryInitialized=!1,this.geometry=new at,this._initializeGeometry(r));let a=this.geometry;r.index&&Bs(r.index.array,a.index.array);for(let o in r.attributes)Bs(r.attributes[o].array,a.attributes[o].array)}raycast(e,t){let n=this._instanceInfo,s=this._geometryInfo,r=this.matrixWorld,a=this.geometry;mn.material=this.material,mn.geometry.index=a.index,mn.geometry.attributes=a.attributes,mn.geometry.boundingBox===null&&(mn.geometry.boundingBox=new en),mn.geometry.boundingSphere===null&&(mn.geometry.boundingSphere=new $t);for(let o=0,l=n.length;o<l;o++){if(!n[o].visible||!n[o].active)continue;let c=n[o].geometryIndex,h=s[c];mn.geometry.setDrawRange(h.start,h.count),this.getMatrixAt(o,mn.matrixWorld).premultiply(r),this.getBoundingBoxAt(c,mn.geometry.boundingBox),this.getBoundingSphereAt(c,mn.geometry.boundingSphere),mn.raycast(e,Jc);for(let d=0,u=Jc.length;d<u;d++){let f=Jc[d];f.object=this,f.batchId=o,t.push(f)}Jc.length=0}mn.material=null,mn.geometry.index=null,mn.geometry.attributes={},mn.geometry.setDrawRange(0,1/0)}copy(e){return super.copy(e),this.geometry=e.geometry.clone(),this.perObjectFrustumCulled=e.perObjectFrustumCulled,this.sortObjects=e.sortObjects,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this._geometryInfo=e._geometryInfo.map(t=>({...t,boundingBox:t.boundingBox!==null?t.boundingBox.clone():null,boundingSphere:t.boundingSphere!==null?t.boundingSphere.clone():null})),this._instanceInfo=e._instanceInfo.map(t=>({...t})),this._availableInstanceIds=e._availableInstanceIds.slice(),this._availableGeometryIds=e._availableGeometryIds.slice(),this._nextIndexStart=e._nextIndexStart,this._nextVertexStart=e._nextVertexStart,this._geometryCount=e._geometryCount,this._maxInstanceCount=e._maxInstanceCount,this._maxVertexCount=e._maxVertexCount,this._maxIndexCount=e._maxIndexCount,this._geometryInitialized=e._geometryInitialized,this._multiDrawCounts=e._multiDrawCounts.slice(),this._multiDrawStarts=e._multiDrawStarts.slice(),this._multiDrawBytesPerElement=e._multiDrawBytesPerElement,this._indirectTexture=e._indirectTexture.clone(),this._indirectTexture.image.data=this._indirectTexture.image.data.slice(),this._matricesTexture=e._matricesTexture.clone(),this._matricesTexture.image.data=this._matricesTexture.image.data.slice(),this._colorsTexture!==null&&(this._colorsTexture=e._colorsTexture.clone(),this._colorsTexture.image.data=this._colorsTexture.image.data.slice()),this}dispose(){super.dispose(),this.geometry.dispose(),this._matricesTexture.dispose(),this._matricesTexture=null,this._indirectTexture.dispose(),this._indirectTexture=null,this._colorsTexture!==null&&(this._colorsTexture.dispose(),this._colorsTexture=null)}onBeforeRender(e,t,n,s,r){if(!this._visibilityChanged&&!this.perObjectFrustumCulled&&!this.sortObjects)return;let a=s.getIndex(),o=a===null?1:a.array.BYTES_PER_ELEMENT,l=1;r.wireframe&&(l=2,o=s.attributes.position.count>65535?4:2);let c=this._instanceInfo,h=this._multiDrawStarts,d=this._multiDrawCounts,u=this._geometryInfo,f=this.perObjectFrustumCulled,p=this._indirectTexture,_=p.image.data,g=n.isArrayCamera?V_:k_;f&&(n.isArrayCamera?g.setFromArrayCamera(n):(Un.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse).multiply(this.matrixWorld),g.setFromProjectionMatrix(Un,n.coordinateSystem,n.reversedDepth)));let m=0;if(this.sortObjects){Un.copy(this.matrixWorld).invert(),no.setFromMatrixPosition(n.matrixWorld).applyMatrix4(Un),nm.set(0,0,-1).transformDirection(n.matrixWorld).transformDirection(Un);for(let x=0,b=c.length;x<b;x++)if(c[x].visible&&c[x].active){let T=c[x].geometryIndex;this.getMatrixAt(x,Un),this.getBoundingSphereAt(T,Os).applyMatrix4(Un);let P=!1;if(f&&(P=!g.intersectsSphere(Os)),!P){let M=u[T],w=G_.subVectors(Os.center,no).dot(nm);Cd.push(M.start,M.count,w,x)}}let y=Cd.list,S=this.customSort;S===null?y.sort(r.transparent?B_:O_):S.call(this,y,n);for(let x=0,b=y.length;x<b;x++){let T=y[x];h[m]=T.start*o*l,d[m]=T.count*l,_[m]=T.index,m++}Cd.reset()}else for(let y=0,S=c.length;y<S;y++)if(c[y].visible&&c[y].active){let x=c[y].geometryIndex,b=!1;if(f&&(this.getMatrixAt(y,Un),this.getBoundingSphereAt(x,Os).applyMatrix4(Un),b=!g.intersectsSphere(Os)),!b){let T=u[x];h[m]=T.start*o*l,d[m]=T.count*l,_[m]=y,m++}}p.needsUpdate=!0,this._multiDrawCount=m,this._multiDrawBytesPerElement=o,this._visibilityChanged=!1}onBeforeShadow(e,t,n,s,r,a){this.onBeforeRender(e,null,s,r,a)}},on=class extends Kt{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new qe(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Ah=new L,Eh=new L,im=new rt,io=new Gi,$c=new $t,Rd=new L,sm=new L,fi=class extends wt{constructor(e=new at,t=new on){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Ah.fromBufferAttribute(t,s-1),Eh.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Ah.distanceTo(Eh);e.setAttribute("lineDistance",new Ge(n,1))}else Oe("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),$c.copy(n.boundingSphere),$c.applyMatrix4(s),$c.radius+=r,e.ray.intersectsSphere($c)===!1)return;im.copy(s).invert(),io.copy(e.ray).applyMatrix4(im);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){let f=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let _=f,g=p-1;_<g;_+=c){let m=h.getX(_),y=h.getX(_+1),S=Kc(this,e,io,l,m,y,_);S&&t.push(S)}if(this.isLineLoop){let _=h.getX(p-1),g=h.getX(f),m=Kc(this,e,io,l,_,g,p-1);m&&t.push(m)}}else{let f=Math.max(0,a.start),p=Math.min(u.count,a.start+a.count);for(let _=f,g=p-1;_<g;_+=c){let m=Kc(this,e,io,l,_,_+1,_);m&&t.push(m)}if(this.isLineLoop){let _=Kc(this,e,io,l,p-1,f,p-1);_&&t.push(_)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Kc(i,e,t,n,s,r,a){let o=i.geometry.attributes.position;if(Ah.fromBufferAttribute(o,s),Eh.fromBufferAttribute(o,r),t.distanceSqToSegment(Ah,Eh,Rd,sm)>n)return;Rd.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Rd);if(!(c<e.near||c>e.far))return{distance:c,point:sm.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var rm=new L,am=new L,Yn=class extends fi{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)rm.fromBufferAttribute(t,s),am.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+rm.distanceTo(am);e.setAttribute("lineDistance",new Ge(n,1))}else Oe("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Io=class extends fi{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},ra=class extends Kt{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new qe(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},om=new rt,Gd=new Gi,jc=new $t,Qc=new L,Lo=class extends wt{constructor(e=new at,t=new ra){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),jc.copy(n.boundingSphere),jc.applyMatrix4(s),jc.radius+=r,e.ray.intersectsSphere(jc)===!1)return;om.copy(s).invert(),Gd.copy(e.ray).applyMatrix4(om);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,d=n.attributes.position;if(c!==null){let u=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let p=u,_=f;p<_;p++){let g=c.getX(p);Qc.fromBufferAttribute(d,g),lm(Qc,g,l,s,e,t,this)}}else{let u=Math.max(0,a.start),f=Math.min(d.count,a.start+a.count);for(let p=u,_=f;p<_;p++)Qc.fromBufferAttribute(d,p),lm(Qc,p,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function lm(i,e,t,n,s,r,a){let o=Gd.distanceSqToPoint(i);if(o<t){let l=new L;Gd.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var Do=class extends kt{constructor(e,t,n,s,r=It,a=It,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isVideoTexture=!0,this.generateMipmaps=!1,this._requestVideoFrameCallbackId=0;let h=this;function d(){h.needsUpdate=!0,h._requestVideoFrameCallbackId=e.requestVideoFrameCallback(d)}"requestVideoFrameCallback"in e&&(this._requestVideoFrameCallbackId=e.requestVideoFrameCallback(d))}clone(){return new this.constructor(this.image).copy(this)}update(){let e=this.image;"requestVideoFrameCallback"in e===!1&&e.readyState>=e.HAVE_CURRENT_DATA&&(this.needsUpdate=!0)}dispose(){this._requestVideoFrameCallbackId!==0&&(this.source.data.cancelVideoFrameCallback(this._requestVideoFrameCallbackId),this._requestVideoFrameCallbackId=0),super.dispose()}},Ch=class extends Do{constructor(e,t,n,s,r,a,o,l){super({},e,t,n,s,r,a,o,l),this.isVideoFrameTexture=!0}update(){}clone(){return new this.constructor().copy(this)}setFrame(e){this.image=e,this.needsUpdate=!0}},Rh=class extends kt{constructor(e,t){super({width:e,height:t}),this.isFramebufferTexture=!0,this.magFilter=zt,this.minFilter=zt,this.generateMipmaps=!1,this.needsUpdate=!0}},Qs=class extends kt{constructor(e,t,n,s,r,a,o,l,c,h,d,u){super(null,a,o,l,c,h,s,r,d,u),this.isCompressedTexture=!0,this.image={width:t,height:n},this.mipmaps=e,this.flipY=!1,this.generateMipmaps=!1}},Ph=class extends Qs{constructor(e,t,n,s,r,a){super(e,t,n,r,a),this.isCompressedArrayTexture=!0,this.image.depth=s,this.wrapR=wn,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},Ih=class extends Qs{constructor(e,t,n){super(void 0,e[0].width,e[0].height,t,n,_i),this.isCompressedCubeTexture=!0,this.isCubeTexture=!0,this.image=e}},Ms=class extends kt{constructor(e=[],t=_i,n,s,r,a,o,l,c,h){super(e,t,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},pi=class extends kt{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Lh=class extends kt{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isHTMLTexture=!0,this.generateMipmaps=!1,this.needsUpdate=!0;let h=e?e.parentNode:null;h!==null&&"requestPaint"in h&&(h.onpaint=()=>{this.needsUpdate=!0},h.requestPaint())}dispose(){let e=this.image?this.image.parentNode:null;e!==null&&"onpaint"in e&&(e.onpaint=null),super.dispose()}},Wi=class extends kt{constructor(e,t,n=Zn,s,r,a,o=zt,l=zt,c,h=di,d=1){if(h!==di&&h!==Ki)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:t,depth:d};super(u,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Qn(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},No=class extends Wi{constructor(e,t=Zn,n=_i,s,r,a=zt,o=zt,l,c=di){let h={width:e,height:e,depth:1},d=[h,h,h,h,h,h];super(e,e,t,n,s,r,a,o,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},aa=class extends kt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},En=class i extends at{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],d=[],u=0,f=0;p("z","y","x",-1,-1,n,t,e,a,r,0),p("z","y","x",1,-1,n,t,-e,a,r,1),p("x","z","y",1,1,e,n,t,s,a,2),p("x","z","y",1,-1,e,n,-t,s,a,3),p("x","y","z",1,-1,e,t,n,s,r,4),p("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Ge(c,3)),this.setAttribute("normal",new Ge(h,3)),this.setAttribute("uv",new Ge(d,2));function p(_,g,m,y,S,x,b,T,P,M,w){let C=x/P,D=b/M,F=x/2,B=b/2,O=T/2,W=P+1,ce=M+1,oe=0,me=0,$=new L;for(let Y=0;Y<ce;Y++){let J=Y*D-B;for(let Q=0;Q<W;Q++){let fe=Q*C-F;$[_]=fe*y,$[g]=J*S,$[m]=O,c.push($.x,$.y,$.z),$[_]=0,$[g]=0,$[m]=T>0?1:-1,h.push($.x,$.y,$.z),d.push(Q/P),d.push(1-Y/M),oe+=1}}for(let Y=0;Y<M;Y++)for(let J=0;J<P;J++){let Q=u+J+W*Y,fe=u+J+W*(Y+1),Pe=u+(J+1)+W*(Y+1),Te=u+(J+1)+W*Y;l.push(Q,fe,Te),l.push(fe,Pe,Te),me+=6}o.addGroup(f,me,w),f+=me,u+=oe}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},Uo=class i extends at{constructor(e=1,t=1,n=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:n,radialSegments:s,heightSegments:r},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],h=t/2,d=Math.PI/2*e,u=t,f=2*d+u,p=n*2+r,_=s+1,g=new L,m=new L;for(let y=0;y<=p;y++){let S=0,x=0,b=0,T=0;if(y<=n){let w=y/n,C=w*Math.PI/2;x=-h-e*Math.cos(C),b=e*Math.sin(C),T=-e*Math.cos(C),S=w*d}else if(y<=n+r){let w=(y-n)/r;x=-h+w*t,b=e,T=0,S=d+w*u}else{let w=(y-n-r)/n,C=w*Math.PI/2;x=h+e*Math.sin(C),b=e*Math.cos(C),T=e*Math.sin(C),S=d+u+w*d}let P=Math.max(0,Math.min(1,S/f)),M=0;y===0?M=.5/s:y===p&&(M=-.5/s);for(let w=0;w<=s;w++){let C=w/s,D=C*Math.PI*2,F=Math.sin(D),B=Math.cos(D);m.x=-b*B,m.y=x,m.z=b*F,o.push(m.x,m.y,m.z),g.set(-b*B,T,b*F),g.normalize(),l.push(g.x,g.y,g.z),c.push(C+M,P)}if(y>0){let w=(y-1)*_;for(let C=0;C<s;C++){let D=w+C,F=w+C+1,B=y*_+C,O=y*_+C+1;a.push(D,F,B),a.push(F,O,B)}}}this.setIndex(a),this.setAttribute("position",new Ge(o,3)),this.setAttribute("normal",new Ge(l,3)),this.setAttribute("uv",new Ge(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},Fo=class i extends at{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],l=[],c=new L,h=new we;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let d=0,u=3;d<=t;d++,u+=3){let f=n+d/t*s;c.x=e*Math.cos(f),c.y=e*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[u]/e+1)/2,h.y=(a[u+1]/e+1)/2,l.push(h.x,h.y)}for(let d=1;d<=t;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new Ge(a,3)),this.setAttribute("normal",new Ge(o,3)),this.setAttribute("uv",new Ge(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Ss=class i extends at{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],d=[],u=[],f=[],p=0,_=[],g=n/2,m=0;y(),a===!1&&(e>0&&S(!0),t>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new Ge(d,3)),this.setAttribute("normal",new Ge(u,3)),this.setAttribute("uv",new Ge(f,2));function y(){let x=new L,b=new L,T=0,P=(t-e)/n;for(let M=0;M<=r;M++){let w=[],C=M/r,D=C*(t-e)+e;for(let F=0;F<=s;F++){let B=F/s,O=B*l+o,W=Math.sin(O),ce=Math.cos(O);b.x=D*W,b.y=-C*n+g,b.z=D*ce,d.push(b.x,b.y,b.z),x.set(W,P,ce).normalize(),u.push(x.x,x.y,x.z),f.push(B,1-C),w.push(p++)}_.push(w)}for(let M=0;M<s;M++)for(let w=0;w<r;w++){let C=_[w][M],D=_[w+1][M],F=_[w+1][M+1],B=_[w][M+1];(e>0||w!==0)&&(h.push(C,D,B),T+=3),(t>0||w!==r-1)&&(h.push(D,F,B),T+=3)}c.addGroup(m,T,0),m+=T}function S(x){let b=p,T=new we,P=new L,M=0,w=x===!0?e:t,C=x===!0?1:-1;for(let F=1;F<=s;F++)d.push(0,g*C,0),u.push(0,C,0),f.push(.5,.5),p++;let D=p;for(let F=0;F<=s;F++){let O=F/s*l+o,W=Math.cos(O),ce=Math.sin(O);P.x=w*ce,P.y=g*C,P.z=w*W,d.push(P.x,P.y,P.z),u.push(0,C,0),T.x=W*.5+.5,T.y=ce*.5*C+.5,f.push(T.x,T.y),p++}for(let F=0;F<s;F++){let B=b+F,O=D+F;x===!0?h.push(O,O+1,B):h.push(O+1,O,B),M+=3}c.addGroup(m,M,x===!0?1:2),m+=M}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},oa=class i extends Ss{constructor(e=1,t=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Xi=class i extends at{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],a=[];o(s),c(n),h(),this.setAttribute("position",new Ge(r,3)),this.setAttribute("normal",new Ge(r.slice(),3)),this.setAttribute("uv",new Ge(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(y){let S=new L,x=new L,b=new L;for(let T=0;T<t.length;T+=3)f(t[T+0],S),f(t[T+1],x),f(t[T+2],b),l(S,x,b,y)}function l(y,S,x,b){let T=b+1,P=[];for(let M=0;M<=T;M++){P[M]=[];let w=y.clone().lerp(x,M/T),C=S.clone().lerp(x,M/T),D=T-M;for(let F=0;F<=D;F++)F===0&&M===T?P[M][F]=w:P[M][F]=w.clone().lerp(C,F/D)}for(let M=0;M<T;M++)for(let w=0;w<2*(T-M)-1;w++){let C=Math.floor(w/2);w%2===0?(u(P[M][C+1]),u(P[M+1][C]),u(P[M][C])):(u(P[M][C+1]),u(P[M+1][C+1]),u(P[M+1][C]))}}function c(y){let S=new L;for(let x=0;x<r.length;x+=3)S.x=r[x+0],S.y=r[x+1],S.z=r[x+2],S.normalize().multiplyScalar(y),r[x+0]=S.x,r[x+1]=S.y,r[x+2]=S.z}function h(){let y=new L;for(let S=0;S<r.length;S+=3){y.x=r[S+0],y.y=r[S+1],y.z=r[S+2];let x=g(y)/2/Math.PI+.5,b=m(y)/Math.PI+.5;a.push(x,1-b)}p(),d()}function d(){for(let y=0;y<a.length;y+=6){let S=a[y+0],x=a[y+2],b=a[y+4],T=Math.max(S,x,b),P=Math.min(S,x,b);T>.9&&P<.1&&(S<.2&&(a[y+0]+=1),x<.2&&(a[y+2]+=1),b<.2&&(a[y+4]+=1))}}function u(y){r.push(y.x,y.y,y.z)}function f(y,S){let x=y*3;S.x=e[x+0],S.y=e[x+1],S.z=e[x+2]}function p(){let y=new L,S=new L,x=new L,b=new L,T=new we,P=new we,M=new we;for(let w=0,C=0;w<r.length;w+=9,C+=6){y.set(r[w+0],r[w+1],r[w+2]),S.set(r[w+3],r[w+4],r[w+5]),x.set(r[w+6],r[w+7],r[w+8]),T.set(a[C+0],a[C+1]),P.set(a[C+2],a[C+3]),M.set(a[C+4],a[C+5]),b.copy(y).add(S).add(x).divideScalar(3);let D=g(b);_(T,C+0,y,D),_(P,C+2,S,D),_(M,C+4,x,D)}}function _(y,S,x,b){b<0&&y.x===1&&(a[S]=y.x-1),x.x===0&&x.z===0&&(a[S]=b/2/Math.PI+.5)}function g(y){return Math.atan2(y.z,-y.x)}function m(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.detail)}},Oo=class i extends Xi{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},eh=new L,th=new L,Pd=new L,nh=new hi,Bo=class extends at{constructor(e=null,t=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:e,thresholdAngle:t},e!==null){let s=Math.pow(10,4),r=Math.cos(Xs*t),a=e.getIndex(),o=e.getAttribute("position"),l=a?a.count:o.count,c=[0,0,0],h=["a","b","c"],d=new Array(3),u={},f=[];for(let p=0;p<l;p+=3){a?(c[0]=a.getX(p),c[1]=a.getX(p+1),c[2]=a.getX(p+2)):(c[0]=p,c[1]=p+1,c[2]=p+2);let{a:_,b:g,c:m}=nh;if(_.fromBufferAttribute(o,c[0]),g.fromBufferAttribute(o,c[1]),m.fromBufferAttribute(o,c[2]),nh.getNormal(Pd),d[0]=`${Math.round(_.x*s)},${Math.round(_.y*s)},${Math.round(_.z*s)}`,d[1]=`${Math.round(g.x*s)},${Math.round(g.y*s)},${Math.round(g.z*s)}`,d[2]=`${Math.round(m.x*s)},${Math.round(m.y*s)},${Math.round(m.z*s)}`,!(d[0]===d[1]||d[1]===d[2]||d[2]===d[0]))for(let y=0;y<3;y++){let S=(y+1)%3,x=d[y],b=d[S],T=nh[h[y]],P=nh[h[S]],M=`${x}_${b}`,w=`${b}_${x}`;w in u&&u[w]?(Pd.dot(u[w].normal)<=r&&(f.push(T.x,T.y,T.z),f.push(P.x,P.y,P.z)),u[w]=null):M in u||(u[M]={index0:c[y],index1:c[S],normal:Pd.clone()})}}for(let p in u)if(u[p]){let{index0:_,index1:g}=u[p];eh.fromBufferAttribute(o,_),th.fromBufferAttribute(o,g),f.push(eh.x,eh.y,eh.z),f.push(th.x,th.y,th.z)}this.setAttribute("position",new Ge(f,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}},kn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Oe("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let h=n[s],u=n[s+1]-h,f=(a-h)/u;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new we:new L);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new L,s=[],r=[],a=[],o=new L,l=new rt;for(let f=0;f<=e;f++){let p=f/e;s[f]=this.getTangentAt(p,new L)}r[0]=new L,a[0]=new L;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),d=Math.abs(s[0].y),u=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),d<=c&&(c=d,n.set(0,1,0)),u<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(st(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,p))}a[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(st(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(f=-f);for(let p=1;p<=e;p++)r[p].applyMatrix4(l.makeRotationAxis(s[p],f*p)),a[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},er=class extends kn{constructor(e=0,t=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new we){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),u=l-this.aX,f=c-this.aY;l=u*h-f*d+this.aX,c=u*d+f*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},zo=class extends er{constructor(e,t,n,s,r,a){super(e,t,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function zf(){let i=0,e=0,t=0,n=0;function s(r,a,o,l){i=r,e=o,t=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,d){let u=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+d)+(l-o)/d;u*=h,f*=h,s(a,o,u,f)},calc:function(r){let a=r*r,o=a*r;return i+e*r+t*a+n*o}}}var cm=new L,hm=new L,Id=new zf,Ld=new zf,Dd=new zf,ko=class extends kn{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new L){let n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(hm.subVectors(s[0],s[1]).add(s[0]),c=hm);let d=s[o%r],u=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(cm.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=cm),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(d),f),_=Math.pow(d.distanceToSquared(u),f),g=Math.pow(u.distanceToSquared(h),f);_<1e-4&&(_=1),p<1e-4&&(p=_),g<1e-4&&(g=_),Id.initNonuniformCatmullRom(c.x,d.x,u.x,h.x,p,_,g),Ld.initNonuniformCatmullRom(c.y,d.y,u.y,h.y,p,_,g),Dd.initNonuniformCatmullRom(c.z,d.z,u.z,h.z,p,_,g)}else this.curveType==="catmullrom"&&(Id.initCatmullRom(c.x,d.x,u.x,h.x,this.tension),Ld.initCatmullRom(c.y,d.y,u.y,h.y,this.tension),Dd.initCatmullRom(c.z,d.z,u.z,h.z,this.tension));return n.set(Id.calc(l),Ld.calc(l),Dd.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new L().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function um(i,e,t,n,s){let r=(n-e)*.5,a=(s-t)*.5,o=i*i,l=i*o;return(2*t-2*n+r+a)*l+(-3*t+3*n-2*r-a)*o+r*i+t}function W_(i,e){let t=1-i;return t*t*e}function X_(i,e){return 2*(1-i)*i*e}function q_(i,e){return i*i*e}function co(i,e,t,n){return W_(i,e)+X_(i,t)+q_(i,n)}function Y_(i,e){let t=1-i;return t*t*t*e}function Z_(i,e){let t=1-i;return 3*t*t*i*e}function J_(i,e){return 3*(1-i)*i*i*e}function $_(i,e){return i*i*i*e}function ho(i,e,t,n,s){return Y_(i,e)+Z_(i,t)+J_(i,n)+$_(i,s)}var la=class extends kn{constructor(e=new we,t=new we,n=new we,s=new we){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new we){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(ho(e,s.x,r.x,a.x,o.x),ho(e,s.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Vo=class extends kn{constructor(e=new L,t=new L,n=new L,s=new L){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new L){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(ho(e,s.x,r.x,a.x,o.x),ho(e,s.y,r.y,a.y,o.y),ho(e,s.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ca=class extends kn{constructor(e=new we,t=new we){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new we){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new we){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Go=class extends kn{constructor(e=new L,t=new L){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new L){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new L){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ha=class extends kn{constructor(e=new we,t=new we,n=new we){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new we){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(co(e,s.x,r.x,a.x),co(e,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ua=class extends kn{constructor(e=new L,t=new L,n=new L){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new L){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(co(e,s.x,r.x,a.x),co(e,s.y,r.y,a.y),co(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},da=class extends kn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new we){let n=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],d=s[a>s.length-3?s.length-1:a+2];return n.set(um(o,l.x,c.x,h.x,d.x),um(o,l.y,c.y,h.y,d.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new we().fromArray(s))}return this}},Dh=Object.freeze({__proto__:null,ArcCurve:zo,CatmullRomCurve3:ko,CubicBezierCurve:la,CubicBezierCurve3:Vo,EllipseCurve:er,LineCurve:ca,LineCurve3:Go,QuadraticBezierCurve:ha,QuadraticBezierCurve3:ua,SplineCurve:da}),Ho=class extends kn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Dh[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(new Dh[s.type]().fromJSON(s))}return this}},bs=class extends Ho{constructor(e){super(),this.type="Path",this.currentPoint=new we,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new ca(this.currentPoint.clone(),new we(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){let r=new ha(this.currentPoint.clone(),new we(e,t),new we(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,a){let o=new la(this.currentPoint.clone(),new we(e,t),new we(n,s),new we(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new da(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,n,s,r,a),this}absarc(e,t,n,s,r,a){return this.absellipse(e,t,n,n,s,r,a),this}ellipse(e,t,n,s,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,n,s,r,a,o,l),this}absellipse(e,t,n,s,r,a,o,l){let c=new er(e,t,n,s,r,a,o,l);if(this.curves.length>0){let d=c.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},ws=class extends bs{constructor(e){super(e),this.uuid=qn(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,s=this.holes.length;n<s;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(new bs().fromJSON(s))}return this}};function K_(i,e,t=2){let n=e&&e.length,s=n?e[0]*t:i.length,r=G0(i,0,s,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=nx(i,e,r,t)),i.length>80*t){o=i[0],l=i[1];let h=o,d=l;for(let u=t;u<s;u+=t){let f=i[u],p=i[u+1];f<o&&(o=f),p<l&&(l=p),f>h&&(h=f),p>d&&(d=p)}c=Math.max(h-o,d-l),c=c!==0?32767/c:0}return Wo(r,a,t,o,l,c,0),a}function G0(i,e,t,n,s){let r;if(s===fx(i,e,t,n)>0)for(let a=e;a<t;a+=n)r=dm(a/n|0,i[a],i[a+1],r);else for(let a=t-n;a>=e;a-=n)r=dm(a/n|0,i[a],i[a+1],r);return r&&fa(r,r.next)&&(qo(r),r=r.next),r}function tr(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(fa(t,t.next)||Ft(t.prev,t,t.next)===0)){if(qo(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function Wo(i,e,t,n,s,r,a){if(!i)return;!a&&r&&ox(i,n,s,r);let o=i;for(;i.prev!==i.next;){let l=i.prev,c=i.next;if(r?Q_(i,n,s,r):j_(i)){e.push(l.i,i.i,c.i),qo(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=ex(tr(i),e),Wo(i,e,t,n,s,r,2)):a===2&&tx(i,e,t,n,s,r):Wo(tr(i),e,t,n,s,r,1);break}}}function j_(i){let e=i.prev,t=i,n=i.next;if(Ft(e,t,n)>=0)return!1;let s=e.x,r=t.x,a=n.x,o=e.y,l=t.y,c=n.y,h=Math.min(s,r,a),d=Math.min(o,l,c),u=Math.max(s,r,a),f=Math.max(o,l,c),p=n.next;for(;p!==e;){if(p.x>=h&&p.x<=u&&p.y>=d&&p.y<=f&&ro(s,o,r,l,a,c,p.x,p.y)&&Ft(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function Q_(i,e,t,n){let s=i.prev,r=i,a=i.next;if(Ft(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,h=s.y,d=r.y,u=a.y,f=Math.min(o,l,c),p=Math.min(h,d,u),_=Math.max(o,l,c),g=Math.max(h,d,u),m=Hd(f,p,e,t,n),y=Hd(_,g,e,t,n),S=i.prevZ,x=i.nextZ;for(;S&&S.z>=m&&x&&x.z<=y;){if(S.x>=f&&S.x<=_&&S.y>=p&&S.y<=g&&S!==s&&S!==a&&ro(o,h,l,d,c,u,S.x,S.y)&&Ft(S.prev,S,S.next)>=0||(S=S.prevZ,x.x>=f&&x.x<=_&&x.y>=p&&x.y<=g&&x!==s&&x!==a&&ro(o,h,l,d,c,u,x.x,x.y)&&Ft(x.prev,x,x.next)>=0))return!1;x=x.nextZ}for(;S&&S.z>=m;){if(S.x>=f&&S.x<=_&&S.y>=p&&S.y<=g&&S!==s&&S!==a&&ro(o,h,l,d,c,u,S.x,S.y)&&Ft(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;x&&x.z<=y;){if(x.x>=f&&x.x<=_&&x.y>=p&&x.y<=g&&x!==s&&x!==a&&ro(o,h,l,d,c,u,x.x,x.y)&&Ft(x.prev,x,x.next)>=0)return!1;x=x.nextZ}return!0}function ex(i,e){let t=i;do{let n=t.prev,s=t.next.next;!fa(n,s)&&W0(n,t,t.next,s)&&Xo(n,s)&&Xo(s,n)&&(e.push(n.i,t.i,s.i),qo(t),qo(t.next),t=i=s),t=t.next}while(t!==i);return tr(t)}function tx(i,e,t,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&hx(a,o)){let l=X0(a,o);a=tr(a,a.next),l=tr(l,l.next),Wo(a,e,t,n,s,r,0),Wo(l,e,t,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function nx(i,e,t,n){let s=[];for(let r=0,a=e.length;r<a;r++){let o=e[r]*n,l=r<a-1?e[r+1]*n:i.length,c=G0(i,o,l,n,!1);c===c.next&&(c.steiner=!0),s.push(cx(c))}s.sort(ix);for(let r=0;r<s.length;r++)t=sx(s[r],t);return t}function ix(i,e){let t=i.x-e.x;if(t===0&&(t=i.y-e.y,t===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=n-s}return t}function sx(i,e){let t=rx(i,e);if(!t)return e;let n=X0(t,i);return tr(n,n.next),tr(t,t.next)}function rx(i,e){let t=e,n=i.x,s=i.y,r=-1/0,a;if(fa(i,t))return t;do{if(fa(i,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let d=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(d<=n&&d>r&&(r=d,a=t.x<t.next.x?t:t.next,d===n))return a}t=t.next}while(t!==e);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;t=a;do{if(n>=t.x&&t.x>=l&&n!==t.x&&H0(s<c?n:r,s,l,c,s<c?r:n,s,t.x,t.y)){let d=Math.abs(s-t.y)/(n-t.x);Xo(t,i)&&(d<h||d===h&&(t.x>a.x||t.x===a.x&&ax(a,t)))&&(a=t,h=d)}t=t.next}while(t!==o);return a}function ax(i,e){return Ft(i.prev,i,e.prev)<0&&Ft(e.next,i,i.next)<0}function ox(i,e,t,n){let s=i;do s.z===0&&(s.z=Hd(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,lx(s)}function lx(i){let e,t=1;do{let n=i,s;i=null;let r=null;for(e=0;n;){e++;let a=n,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(s=n,n=n.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=a}r.nextZ=null,t*=2}while(e>1);return i}function Hd(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function cx(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function H0(i,e,t,n,s,r,a,o){return(s-a)*(e-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(n-o)}function ro(i,e,t,n,s,r,a,o){return!(i===a&&e===o)&&H0(i,e,t,n,s,r,a,o)}function hx(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!ux(i,e)&&(Xo(i,e)&&Xo(e,i)&&dx(i,e)&&(Ft(i.prev,i,e.prev)||Ft(i,e.prev,e))||fa(i,e)&&Ft(i.prev,i,i.next)>0&&Ft(e.prev,e,e.next)>0)}function Ft(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function fa(i,e){return i.x===e.x&&i.y===e.y}function W0(i,e,t,n){let s=sh(Ft(i,e,t)),r=sh(Ft(i,e,n)),a=sh(Ft(t,n,i)),o=sh(Ft(t,n,e));return!!(s!==r&&a!==o||s===0&&ih(i,t,e)||r===0&&ih(i,n,e)||a===0&&ih(t,i,n)||o===0&&ih(t,e,n))}function ih(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function sh(i){return i>0?1:i<0?-1:0}function ux(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&W0(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function Xo(i,e){return Ft(i.prev,i,i.next)<0?Ft(i,e,i.next)>=0&&Ft(i,i.prev,e)>=0:Ft(i,e,i.prev)<0||Ft(i,i.next,e)<0}function dx(i,e){let t=i,n=!1,s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function X0(i,e){let t=Wd(i.i,i.x,i.y),n=Wd(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function dm(i,e,t,n){let s=Wd(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function qo(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Wd(i,e,t){return{i,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function fx(i,e,t,n){let s=0;for(let r=e,a=t-n;r<t;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var Xd=class{static triangulate(e,t,n=2){return K_(e,t,n)}},Bn=class i{static area(e){let t=e.length,n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return i.area(e)<0}static triangulateShape(e,t){let n=[],s=[],r=[];fm(e),pm(n,e);let a=e.length;t.forEach(fm);for(let l=0;l<t.length;l++)s.push(a),a+=t[l].length,pm(n,t[l]);let o=Xd.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function fm(i){let e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function pm(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}var Yo=class i extends at{constructor(e=new ws([new we(.5,.5),new we(-.5,.5),new we(-.5,-.5),new we(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,s=[],r=[];for(let o=0,l=e.length;o<l;o++){let c=e[o];a(c)}this.setAttribute("position",new Ge(s,3)),this.setAttribute("uv",new Ge(r,2)),this.computeVertexNormals();function a(o){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,d=t.depth!==void 0?t.depth:1,u=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,p=t.bevelSize!==void 0?t.bevelSize:f-.1,_=t.bevelOffset!==void 0?t.bevelOffset:0,g=t.bevelSegments!==void 0?t.bevelSegments:3,m=t.extrudePath,y=t.UVGenerator!==void 0?t.UVGenerator:px,S,x=!1,b,T,P,M;if(m){S=m.getSpacedPoints(h),x=!0,u=!1;let le=m.isCatmullRomCurve3?m.closed:!1;b=m.computeFrenetFrames(h,le),T=new L,P=new L,M=new L}u||(g=0,f=0,p=0,_=0);let w=o.extractPoints(c),C=w.shape,D=w.holes;if(!Bn.isClockWise(C)){C=C.reverse();for(let le=0,_e=D.length;le<_e;le++){let ue=D[le];Bn.isClockWise(ue)&&(D[le]=ue.reverse())}}function B(le){let ue=10000000000000001e-36,N=le[0];for(let re=1;re<=le.length;re++){let de=re%le.length,ae=le[de],Ee=ae.x-N.x,k=ae.y-N.y,R=Ee*Ee+k*k,Z=Math.max(Math.abs(ae.x),Math.abs(ae.y),Math.abs(N.x),Math.abs(N.y)),j=ue*Z*Z;if(R<=j){le.splice(de,1),re--;continue}N=ae}}B(C),D.forEach(B);let O=D.length,W=C;for(let le=0;le<O;le++){let _e=D[le];C=C.concat(_e)}function ce(le,_e,ue){return _e||et("ExtrudeGeometry: vec does not exist"),le.clone().addScaledVector(_e,ue)}let oe=C.length;function me(le,_e,ue){let N,re,de,ae=le.x-_e.x,Ee=le.y-_e.y,k=ue.x-le.x,R=ue.y-le.y,Z=ae*ae+Ee*Ee,j=ae*R-Ee*k;if(Math.abs(j)>Number.EPSILON){let E=Math.sqrt(Z),v=Math.sqrt(k*k+R*R),U=_e.x-Ee/E,z=_e.y+ae/E,I=ue.x-R/v,V=ue.y+k/v,ee=((I-U)*R-(V-z)*k)/(ae*R-Ee*k);N=U+ae*ee-le.x,re=z+Ee*ee-le.y;let X=N*N+re*re;if(X<=2)return new we(N,re);de=Math.sqrt(X/2)}else{let E=!1;ae>Number.EPSILON?k>Number.EPSILON&&(E=!0):ae<-Number.EPSILON?k<-Number.EPSILON&&(E=!0):Math.sign(Ee)===Math.sign(R)&&(E=!0),E?(N=-Ee,re=ae,de=Math.sqrt(Z)):(N=ae,re=Ee,de=Math.sqrt(Z/2))}return new we(N/de,re/de)}let $=[];for(let le=0,_e=W.length,ue=_e-1,N=le+1;le<_e;le++,ue++,N++)ue===_e&&(ue=0),N===_e&&(N=0),$[le]=me(W[le],W[ue],W[N]);let Y=[],J,Q=$.concat();for(let le=0,_e=O;le<_e;le++){let ue=D[le];J=[];for(let N=0,re=ue.length,de=re-1,ae=N+1;N<re;N++,de++,ae++)de===re&&(de=0),ae===re&&(ae=0),J[N]=me(ue[N],ue[de],ue[ae]);Y.push(J),Q=Q.concat(J)}let fe;if(g===0)fe=Bn.triangulateShape(W,D);else{let le=[],_e=[];for(let ue=0;ue<g;ue++){let N=ue/g,re=f*Math.cos(N*Math.PI/2),de=p*Math.sin(N*Math.PI/2)+_;for(let ae=0,Ee=W.length;ae<Ee;ae++){let k=ce(W[ae],$[ae],de);xe(k.x,k.y,-re),N===0&&le.push(k)}for(let ae=0,Ee=O;ae<Ee;ae++){let k=D[ae];J=Y[ae];let R=[];for(let Z=0,j=k.length;Z<j;Z++){let E=ce(k[Z],J[Z],de);xe(E.x,E.y,-re),N===0&&R.push(E)}N===0&&_e.push(R)}}fe=Bn.triangulateShape(le,_e)}let Pe=fe.length,Te=p+_;for(let le=0;le<oe;le++){let _e=u?ce(C[le],Q[le],Te):C[le];x?(P.copy(b.normals[0]).multiplyScalar(_e.x),T.copy(b.binormals[0]).multiplyScalar(_e.y),M.copy(S[0]).add(P).add(T),xe(M.x,M.y,M.z)):xe(_e.x,_e.y,0)}for(let le=1;le<=h;le++)for(let _e=0;_e<oe;_e++){let ue=u?ce(C[_e],Q[_e],Te):C[_e];x?(P.copy(b.normals[le]).multiplyScalar(ue.x),T.copy(b.binormals[le]).multiplyScalar(ue.y),M.copy(S[le]).add(P).add(T),xe(M.x,M.y,M.z)):xe(ue.x,ue.y,d/h*le)}for(let le=g-1;le>=0;le--){let _e=le/g,ue=f*Math.cos(_e*Math.PI/2),N=p*Math.sin(_e*Math.PI/2)+_;for(let re=0,de=W.length;re<de;re++){let ae=ce(W[re],$[re],N);xe(ae.x,ae.y,d+ue)}for(let re=0,de=D.length;re<de;re++){let ae=D[re];J=Y[re];for(let Ee=0,k=ae.length;Ee<k;Ee++){let R=ce(ae[Ee],J[Ee],N);x?xe(R.x,R.y+S[h-1].y,S[h-1].x+ue):xe(R.x,R.y,d+ue)}}}Me(),q();function Me(){let le=s.length/3;if(u){let _e=0,ue=oe*_e;for(let N=0;N<Pe;N++){let re=fe[N];ye(re[2]+ue,re[1]+ue,re[0]+ue)}_e=h+g*2,ue=oe*_e;for(let N=0;N<Pe;N++){let re=fe[N];ye(re[0]+ue,re[1]+ue,re[2]+ue)}}else{for(let _e=0;_e<Pe;_e++){let ue=fe[_e];ye(ue[2],ue[1],ue[0])}for(let _e=0;_e<Pe;_e++){let ue=fe[_e];ye(ue[0]+oe*h,ue[1]+oe*h,ue[2]+oe*h)}}n.addGroup(le,s.length/3-le,0)}function q(){let le=s.length/3,_e=0;K(W,_e),_e+=W.length;for(let ue=0,N=D.length;ue<N;ue++){let re=D[ue];K(re,_e),_e+=re.length}n.addGroup(le,s.length/3-le,1)}function K(le,_e){let ue=le.length;for(;--ue>=0;){let N=ue,re=ue-1;re<0&&(re=le.length-1);for(let de=0,ae=h+g*2;de<ae;de++){let Ee=oe*de,k=oe*(de+1),R=_e+N+Ee,Z=_e+re+Ee,j=_e+re+k,E=_e+N+k;Ae(R,Z,j,E)}}}function xe(le,_e,ue){l.push(le),l.push(_e),l.push(ue)}function ye(le,_e,ue){De(le),De(_e),De(ue);let N=s.length/3,re=y.generateTopUV(n,s,N-3,N-2,N-1);nt(re[0]),nt(re[1]),nt(re[2])}function Ae(le,_e,ue,N){De(le),De(_e),De(N),De(_e),De(ue),De(N);let re=s.length/3,de=y.generateSideWallUV(n,s,re-6,re-3,re-2,re-1);nt(de[0]),nt(de[1]),nt(de[3]),nt(de[1]),nt(de[2]),nt(de[3])}function De(le){s.push(l[le*3+0]),s.push(l[le*3+1]),s.push(l[le*3+2])}function nt(le){r.push(le.x),r.push(le.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return mx(t,n,e)}static fromJSON(e,t){let n=[];for(let r=0,a=e.shapes.length;r<a;r++){let o=t[e.shapes[r]];n.push(o)}let s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new Dh[s.type]().fromJSON(s)),new i(n,e.options)}},px={generateTopUV:function(i,e,t,n,s){let r=e[t*3],a=e[t*3+1],o=e[n*3],l=e[n*3+1],c=e[s*3],h=e[s*3+1];return[new we(r,a),new we(o,l),new we(c,h)]},generateSideWallUV:function(i,e,t,n,s,r){let a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[n*3],h=e[n*3+1],d=e[n*3+2],u=e[s*3],f=e[s*3+1],p=e[s*3+2],_=e[r*3],g=e[r*3+1],m=e[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new we(a,1-l),new we(c,1-d),new we(u,1-p),new we(_,1-m)]:[new we(o,1-l),new we(h,1-d),new we(f,1-p),new we(g,1-m)]}};function mx(i,e,t){if(t.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];t.shapes.push(r.uuid)}else t.shapes.push(i.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var Zo=class i extends Xi{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},nr=class i extends at{constructor(e=[new we(0,-.5),new we(.5,0),new we(0,.5)],t=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:s},t=Math.floor(t),s=st(s,0,Math.PI*2);let r=[],a=[],o=[],l=[],c=[],h=1/t,d=new L,u=new we,f=new L,p=new L,_=new L,g=0,m=0;for(let y=0;y<=e.length-1;y++)switch(y){case 0:g=e[y+1].x-e[y].x,m=e[y+1].y-e[y].y,f.x=m*1,f.y=-g,f.z=m*0,_.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case e.length-1:l.push(_.x,_.y,_.z);break;default:g=e[y+1].x-e[y].x,m=e[y+1].y-e[y].y,f.x=m*1,f.y=-g,f.z=m*0,p.copy(f),f.x+=_.x,f.y+=_.y,f.z+=_.z,f.normalize(),l.push(f.x,f.y,f.z),_.copy(p)}for(let y=0;y<=t;y++){let S=n+y*h*s,x=Math.sin(S),b=Math.cos(S);for(let T=0;T<=e.length-1;T++){d.x=e[T].x*x,d.y=e[T].y,d.z=e[T].x*b,a.push(d.x,d.y,d.z),u.x=y/t,u.y=T/(e.length-1),o.push(u.x,u.y);let P=l[3*T+0]*x,M=l[3*T+1],w=l[3*T+0]*b;c.push(P,M,w)}}for(let y=0;y<t;y++)for(let S=0;S<e.length-1;S++){let x=S+y*e.length,b=x,T=x+e.length,P=x+e.length+1,M=x+1;r.push(b,T,M),r.push(P,M,T)}this.setIndex(r),this.setAttribute("position",new Ge(a,3)),this.setAttribute("uv",new Ge(o,2)),this.setAttribute("normal",new Ge(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.points,e.segments,e.phiStart,e.phiLength)}},pa=class i extends Xi{constructor(e=1,t=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},qi=class i extends at{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,d=e/o,u=t/l,f=[],p=[],_=[],g=[];for(let m=0;m<h;m++){let y=m*u-a;for(let S=0;S<c;S++){let x=S*d-r;p.push(x,-y,0),_.push(0,0,1),g.push(S/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let y=0;y<o;y++){let S=y+c*m,x=y+c*(m+1),b=y+1+c*(m+1),T=y+1+c*m;f.push(S,x,T),f.push(x,b,T)}this.setIndex(f),this.setAttribute("position",new Ge(p,3)),this.setAttribute("normal",new Ge(_,3)),this.setAttribute("uv",new Ge(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},Jo=class i extends at{constructor(e=.5,t=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],l=[],c=[],h=[],d=e,u=(t-e)/s,f=new L,p=new we;for(let _=0;_<=s;_++){for(let g=0;g<=n;g++){let m=r+g/n*a;f.x=d*Math.cos(m),f.y=d*Math.sin(m),l.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,h.push(p.x,p.y)}d+=u}for(let _=0;_<s;_++){let g=_*(n+1);for(let m=0;m<n;m++){let y=m+g,S=y,x=y+n+1,b=y+n+2,T=y+1;o.push(S,x,T),o.push(x,b,T)}}this.setIndex(o),this.setAttribute("position",new Ge(l,3)),this.setAttribute("normal",new Ge(c,3)),this.setAttribute("uv",new Ge(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}},$o=class i extends at{constructor(e=new ws([new we(0,.5),new we(-.5,-.5),new we(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let n=[],s=[],r=[],a=[],o=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let h=0;h<e.length;h++)c(e[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new Ge(s,3)),this.setAttribute("normal",new Ge(r,3)),this.setAttribute("uv",new Ge(a,2));function c(h){let d=s.length/3,u=h.extractPoints(t),f=u.shape,p=u.holes;Bn.isClockWise(f)===!1&&(f=f.reverse());for(let g=0,m=p.length;g<m;g++){let y=p[g];Bn.isClockWise(y)===!0&&(p[g]=y.reverse())}let _=Bn.triangulateShape(f,p);for(let g=0,m=p.length;g<m;g++){let y=p[g];f=f.concat(y)}for(let g=0,m=f.length;g<m;g++){let y=f[g];s.push(y.x,y.y,0),r.push(0,0,1),a.push(y.x,y.y)}for(let g=0,m=_.length;g<m;g++){let y=_[g],S=y[0]+d,x=y[1]+d,b=y[2]+d;n.push(S,x,b),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return gx(t,e)}static fromJSON(e,t){let n=[];for(let s=0,r=e.shapes.length;s<r;s++){let a=t[e.shapes[s]];n.push(a)}return new i(n,e.curveSegments)}};function gx(i,e){if(e.shapes=[],Array.isArray(i))for(let t=0,n=i.length;t<n;t++){let s=i[t];e.shapes.push(s.uuid)}else e.shapes.push(i.uuid);return e}var Yi=class i extends at{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],d=new L,u=new L,f=[],p=[],_=[],g=[];for(let m=0;m<=n;m++){let y=[],S=m/n,x=a+S*o,b=e*Math.cos(x),T=Math.sqrt(e*e-b*b),P=0;m===0&&a===0?P=.5/t:m===n&&l===Math.PI&&(P=-.5/t);for(let M=0;M<=t;M++){let w=M/t,C=s+w*r;d.x=-T*Math.cos(C),d.y=b,d.z=T*Math.sin(C),p.push(d.x,d.y,d.z),u.copy(d).normalize(),_.push(u.x,u.y,u.z),g.push(w+P,1-S),y.push(c++)}h.push(y)}for(let m=0;m<n;m++)for(let y=0;y<t;y++){let S=h[m][y+1],x=h[m][y],b=h[m+1][y],T=h[m+1][y+1];(m!==0||a>0)&&f.push(S,x,T),(m!==n-1||l<Math.PI)&&f.push(x,b,T)}this.setIndex(f),this.setAttribute("position",new Ge(p,3)),this.setAttribute("normal",new Ge(_,3)),this.setAttribute("uv",new Ge(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}},Ko=class i extends Xi{constructor(e=1,t=0){let n=[1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],s=[2,1,0,0,3,2,1,3,0,2,3,1];super(n,s,e,t),this.type="TetrahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},ir=class i extends at{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),s=Math.floor(s);let l=[],c=[],h=[],d=[],u=new L,f=new L,p=new L;for(let _=0;_<=n;_++){let g=a+_/n*o;for(let m=0;m<=s;m++){let y=m/s*r;f.x=(e+t*Math.cos(g))*Math.cos(y),f.y=(e+t*Math.cos(g))*Math.sin(y),f.z=t*Math.sin(g),c.push(f.x,f.y,f.z),u.x=e*Math.cos(y),u.y=e*Math.sin(y),p.subVectors(f,u).normalize(),h.push(p.x,p.y,p.z),d.push(m/s),d.push(_/n)}}for(let _=1;_<=n;_++)for(let g=1;g<=s;g++){let m=(s+1)*_+g-1,y=(s+1)*(_-1)+g-1,S=(s+1)*(_-1)+g,x=(s+1)*_+g;l.push(m,y,x),l.push(y,S,x)}this.setIndex(l),this.setAttribute("position",new Ge(c,3)),this.setAttribute("normal",new Ge(h,3)),this.setAttribute("uv",new Ge(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}},jo=class i extends at{constructor(e=1,t=.4,n=64,s=8,r=2,a=3){super(),this.type="TorusKnotGeometry",this.parameters={radius:e,tube:t,tubularSegments:n,radialSegments:s,p:r,q:a},n=Math.floor(n),s=Math.floor(s);let o=[],l=[],c=[],h=[],d=new L,u=new L,f=new L,p=new L,_=new L,g=new L,m=new L;for(let S=0;S<=n;++S){let x=S/n*r*Math.PI*2;y(x,r,a,e,f),y(x+.01,r,a,e,p),g.subVectors(p,f),m.addVectors(p,f),_.crossVectors(g,m),m.crossVectors(_,g),_.normalize(),m.normalize();for(let b=0;b<=s;++b){let T=b/s*Math.PI*2,P=-t*Math.cos(T),M=t*Math.sin(T);d.x=f.x+(P*m.x+M*_.x),d.y=f.y+(P*m.y+M*_.y),d.z=f.z+(P*m.z+M*_.z),l.push(d.x,d.y,d.z),u.subVectors(d,f).normalize(),c.push(u.x,u.y,u.z),h.push(S/n),h.push(b/s)}}for(let S=1;S<=n;S++)for(let x=1;x<=s;x++){let b=(s+1)*(S-1)+(x-1),T=(s+1)*S+(x-1),P=(s+1)*S+x,M=(s+1)*(S-1)+x;o.push(b,T,M),o.push(T,P,M)}this.setIndex(o),this.setAttribute("position",new Ge(l,3)),this.setAttribute("normal",new Ge(c,3)),this.setAttribute("uv",new Ge(h,2));function y(S,x,b,T,P){let M=Math.cos(S),w=Math.sin(S),C=b/x*S,D=Math.cos(C);P.x=T*(2+D)*.5*M,P.y=T*(2+D)*w*.5,P.z=T*Math.sin(C)*.5}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.tubularSegments,e.radialSegments,e.p,e.q)}},Qo=class i extends at{constructor(e=new ua(new L(-1,-1,0),new L(-1,1,0),new L(1,1,0)),t=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:s,closed:r};let a=e.computeFrenetFrames(t,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new L,l=new L,c=new we,h=new L,d=[],u=[],f=[],p=[];_(),this.setIndex(p),this.setAttribute("position",new Ge(d,3)),this.setAttribute("normal",new Ge(u,3)),this.setAttribute("uv",new Ge(f,2));function _(){for(let S=0;S<t;S++)g(S);g(r===!1?t:0),y(),m()}function g(S){h=e.getPointAt(S/t,h);let x=a.normals[S],b=a.binormals[S];for(let T=0;T<=s;T++){let P=T/s*Math.PI*2,M=Math.sin(P),w=-Math.cos(P);l.x=w*x.x+M*b.x,l.y=w*x.y+M*b.y,l.z=w*x.z+M*b.z,l.normalize(),u.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,d.push(o.x,o.y,o.z)}}function m(){for(let S=1;S<=t;S++)for(let x=1;x<=s;x++){let b=(s+1)*(S-1)+(x-1),T=(s+1)*S+(x-1),P=(s+1)*S+x,M=(s+1)*(S-1)+x;p.push(b,T,M),p.push(T,P,M)}}function y(){for(let S=0;S<=t;S++)for(let x=0;x<=s;x++)c.x=S/t,c.y=x/s,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new i(new Dh[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}},el=class extends at{constructor(e=null){if(super(),this.type="WireframeGeometry",this.parameters={geometry:e},e!==null){let t=[],n=new Set,s=new L,r=new L;if(e.index!==null){let a=e.attributes.position,o=e.index,l=e.groups;l.length===0&&(l=[{start:0,count:o.count,materialIndex:0}]);for(let c=0,h=l.length;c<h;++c){let d=l[c],u=d.start,f=d.count;for(let p=u,_=u+f;p<_;p+=3)for(let g=0;g<3;g++){let m=o.getX(p+g),y=o.getX(p+(g+1)%3);s.fromBufferAttribute(a,m),r.fromBufferAttribute(a,y),mm(s,r,n)===!0&&(t.push(s.x,s.y,s.z),t.push(r.x,r.y,r.z))}}}else{let a=e.attributes.position;for(let o=0,l=a.count/3;o<l;o++)for(let c=0;c<3;c++){let h=3*o+c,d=3*o+(c+1)%3;s.fromBufferAttribute(a,h),r.fromBufferAttribute(a,d),mm(s,r,n)===!0&&(t.push(s.x,s.y,s.z),t.push(r.x,r.y,r.z))}}this.setAttribute("position",new Ge(t,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}};function mm(i,e,t){let n=`${i.x},${i.y},${i.z}-${e.x},${e.y},${e.z}`,s=`${e.x},${e.y},${e.z}-${i.x},${i.y},${i.z}`;return t.has(n)===!0||t.has(s)===!0?!1:(t.add(n),t.add(s),!0)}var gm=Object.freeze({__proto__:null,BoxGeometry:En,CapsuleGeometry:Uo,CircleGeometry:Fo,ConeGeometry:oa,CylinderGeometry:Ss,DodecahedronGeometry:Oo,EdgesGeometry:Bo,ExtrudeGeometry:Yo,IcosahedronGeometry:Zo,LatheGeometry:nr,OctahedronGeometry:pa,PlaneGeometry:qi,PolyhedronGeometry:Xi,RingGeometry:Jo,ShapeGeometry:$o,SphereGeometry:Yi,TetrahedronGeometry:Ko,TorusGeometry:ir,TorusKnotGeometry:jo,TubeGeometry:Qo,WireframeGeometry:el}),tl=class extends Kt{constructor(e){super(),this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new qe(0),this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.fog=e.fog,this}};function xr(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(_m(s))s.isRenderTargetTexture?(Oe("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(_m(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function vn(i){let e={};for(let t=0;t<i.length;t++){let n=xr(i[t]);for(let s in n)e[s]=n[s]}return e}function _m(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function _x(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function kf(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:gt.workingColorSpace}var Vf={clone:xr,merge:vn},xx=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,vx=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,cn=class extends Kt{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=xx,this.fragmentShader=vx,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=xr(e.uniforms),this.uniformsGroups=_x(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new qe().setHex(s.value);break;case"v2":this.uniforms[n].value=new we().fromArray(s.value);break;case"v3":this.uniforms[n].value=new L().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Rt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new lt().fromArray(s.value);break;case"m4":this.uniforms[n].value=new rt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},ma=class extends cn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Ts=class extends Kt{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new qe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new qe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ci,this.normalScale=new we(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ei,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},nl=class extends Ts{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new we(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return st(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new qe(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new qe(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new qe(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}},sr=class extends Kt{constructor(e){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new qe(16777215),this.specular=new qe(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new qe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ci,this.normalScale=new we(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ei,this.combine=Aa,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.specular.copy(e.specular),this.shininess=e.shininess,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},il=class extends Kt{constructor(e){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new qe(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new qe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ci,this.normalScale=new we(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.gradientMap=e.gradientMap,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.alphaMap=e.alphaMap,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},sl=class extends Kt{constructor(e){super(),this.isMeshNormalMaterial=!0,this.type="MeshNormalMaterial",this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ci,this.normalScale=new we(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.setValues(e)}copy(e){return super.copy(e),this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.flatShading=e.flatShading,this}},rr=class extends Kt{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new qe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new qe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ci,this.normalScale=new we(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ei,this.combine=Aa,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},ga=class extends Kt{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Cf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},_a=class extends Kt{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},rl=class extends Kt{constructor(e){super(),this.isMeshMatcapMaterial=!0,this.defines={MATCAP:""},this.type="MeshMatcapMaterial",this.color=new qe(16777215),this.matcap=null,this.map=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ci,this.normalScale=new we(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={MATCAP:""},this.color.copy(e.color),this.matcap=e.matcap,this.map=e.map,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.alphaMap=e.alphaMap,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.flatShading=e.flatShading,this.fog=e.fog,this}},al=class extends on{constructor(e){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function ci(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function uo(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}function q0(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function qd(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,a=0;a!==n;++r){let o=t[r]*e;for(let l=0;l!==e;++l)s[a++]=i[o+l]}return s}function Y0(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(e.push(r.time),t.push(...a)),r=i[s++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do a=r[n],a!==void 0&&(e.push(r.time),t.push(a)),r=i[s++];while(r!==void 0)}function yx(i,e,t,n,s=30){let r=i.clone();r.name=e;let a=[];for(let l=0;l<r.tracks.length;++l){let c=r.tracks[l],h=c.getValueSize(),d=[],u=[];for(let f=0;f<c.times.length;++f){let p=c.times[f]*s;if(!(p<t||p>=n)){d.push(c.times[f]);for(let _=0;_<h;++_)u.push(c.values[f*h+_])}}d.length!==0&&(c.times=ci(d,c.times.constructor),c.values=ci(u,c.values.constructor),a.push(c))}r.tracks=a;let o=1/0;for(let l=0;l<r.tracks.length;++l)o>r.tracks[l].times[0]&&(o=r.tracks[l].times[0]);for(let l=0;l<r.tracks.length;++l)r.tracks[l].shift(-1*o);return r.resetDuration(),r}function Mx(i,e=0,t=i,n=30){n<=0&&(n=30);let s=t.tracks.length,r=e/n;for(let a=0;a<s;++a){let o=t.tracks[a],l=o.ValueTypeName;if(l==="bool"||l==="string")continue;let c=i.tracks.find(function(m){return m.name===o.name&&m.ValueTypeName===l});if(c===void 0)continue;let h=0,d=o.getValueSize();o.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline&&(h=d/3);let u=0,f=c.getValueSize();c.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline&&(u=f/3);let p=o.times.length-1,_;if(r<=o.times[0]){let m=h,y=d-h;_=o.values.slice(m,y)}else if(r>=o.times[p]){let m=p*d+h,y=m+d-h;_=o.values.slice(m,y)}else{let m=o.createInterpolant(),y=h,S=d-h;m.evaluate(r),_=m.resultBuffer.slice(y,S)}l==="quaternion"&&new an().fromArray(_).normalize().conjugate().toArray(_);let g=c.times.length;for(let m=0;m<g;++m){let y=m*f+u;if(l==="quaternion")an.multiplyQuaternionsFlat(c.values,y,_,0,c.values,y);else{let S=f-u*2;for(let x=0;x<S;++x)c.values[y+x]-=_[x]}}}return i.blendMode=Vu,i}var Nh=class{static convertArray(e,t){return ci(e,t)}static isTypedArray(e){return D0(e)}static hasTangents(e){return uo(e)}static getKeyframeOrder(e){return q0(e)}static sortedArray(e,t,n){return qd(e,t,n)}static flattenJSON(e,t,n,s){Y0(e,t,n,s)}static subclip(e,t,n,s,r=30){return yx(e,t,n,s,r)}static makeClipAdditive(e,t=0,n=e,s=30){return Mx(e,t,n,s)}},Zi=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];e:{t:{let a;n:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break t}a=t.length;break n}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break t}a=n,n=0;break n}break e}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},ol=class extends Zi{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:ms,endingEnd:ms}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case gs:r=e,o=2*t-n;break;case Jr:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case gs:a=e,l=2*n-t;break;case Jr:a=1,l=n+s[1]-s[0];break;default:a=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,f=this._weightNext,p=(n-t)/(s-t),_=p*p,g=_*p,m=-u*g+2*u*_-u*p,y=(1+u)*g+(-1.5-2*u)*_+(-.5+u)*p+1,S=(-1-f)*g+(1.5+f)*_+.5*p,x=f*g-f*_;for(let b=0;b!==o;++b)r[b]=m*a[h+b]+y*a[c+b]+S*a[l+b]+x*a[d+b];return r}},xa=class extends Zi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(n-t)/(s-t),d=1-h;for(let u=0;u!==o;++u)r[u]=a[c+u]*d+a[l+u]*h;return r}},ll=class extends Zi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},cl=class extends Zi{interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this.inTangents,d=this.outTangents;if(!h||!d){let p=(n-t)/(s-t),_=1-p;for(let g=0;g!==o;++g)r[g]=a[c+g]*_+a[l+g]*p;return r}let u=o*2,f=e-1;for(let p=0;p!==o;++p){let _=a[c+p],g=a[l+p],m=f*u+p*2,y=d[m],S=d[m+1],x=e*u+p*2,b=h[x],T=h[x+1],P=bx(n,t,y,b,s);r[p]=Z0(P,_,S,T,g)}return r}};function Z0(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function Sx(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function bx(i,e,t,n,s){let r=(i-e)/(s-e);for(let a=0;a<8;a++){let o=Z0(r,e,t,n,s)-i;if(Math.abs(o)<1e-10)break;let l=Sx(r,e,t,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var Cn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=ci(t,this.TimeBufferType),this.values=ci(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:ci(e.times,Array),values:ci(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),uo(e.settings)&&(n.settings={inTangents:ci(e.settings.inTangents,Array),outTangents:ci(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new ll(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new xa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ol(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new cl(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Zr:t=this.InterpolantFactoryMethodDiscrete;break;case yo:t=this.InterpolantFactoryMethodLinear;break;case ao:t=this.InterpolantFactoryMethodSmooth;break;case mh:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Oe("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Zr;case this.InterpolantFactoryMethodLinear:return yo;case this.InterpolantFactoryMethodSmooth:return ao;case this.InterpolantFactoryMethodBezier:return mh}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;uo(this.settings)&&(xm(this.settings.inTangents,e),xm(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(et("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(et("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){et("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){et("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&D0(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){et("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===ao,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(s)l=!0;else{let d=o*n,u=d-n,f=d+n;for(let p=0;p!==n;++p){let _=t[d+p];if(_!==t[u+p]||_!==t[f+p]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let d=o*n,u=a*n;for(let f=0;f!==n;++f)t[u+f]=t[d+f]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,uo(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function xm(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}Cn.prototype.ValueTypeName="";Cn.prototype.TimeBufferType=Float32Array;Cn.prototype.ValueBufferType=Float32Array;Cn.prototype.DefaultInterpolation=yo;var Ai=class extends Cn{constructor(e,t,n){super(e,t,n)}};Ai.prototype.ValueTypeName="bool";Ai.prototype.ValueBufferType=Array;Ai.prototype.DefaultInterpolation=Zr;Ai.prototype.InterpolantFactoryMethodLinear=void 0;Ai.prototype.InterpolantFactoryMethodSmooth=void 0;var va=class extends Cn{constructor(e,t,n,s){super(e,t,n,s)}};va.prototype.ValueTypeName="color";var ar=class extends Cn{constructor(e,t,n,s){super(e,t,n,s)}};ar.prototype.ValueTypeName="number";var hl=class extends Zi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(s-t),c=e*o;for(let h=c+o;c!==h;c+=4)an.slerpFlat(r,0,a,c-o,a,c,l);return r}},or=class extends Cn{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new hl(this.times,this.values,this.getValueSize(),e)}};or.prototype.ValueTypeName="quaternion";or.prototype.InterpolantFactoryMethodSmooth=void 0;var Ei=class extends Cn{constructor(e,t,n){super(e,t,n)}};Ei.prototype.ValueTypeName="string";Ei.prototype.ValueBufferType=Array;Ei.prototype.DefaultInterpolation=Zr;Ei.prototype.InterpolantFactoryMethodLinear=void 0;Ei.prototype.InterpolantFactoryMethodSmooth=void 0;var ya=class extends Cn{constructor(e,t,n,s){super(e,t,n,s)}};ya.prototype.ValueTypeName="vector";var As=class{constructor(e="",t=-1,n=[],s=cc){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=qn(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let a=0,o=n.length;a!==o;++a)t.push(Tx(n[a]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,a=n.length;r!==a;++r)t.push(Cn.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);let h=q0(l);l=qd(l,1,h),c=qd(c,1,h),!s&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new ar(".morphTargetInfluences["+t[o].name+"]",l,c).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=e.length;o<l;o++){let c=e[o],h=c.name.match(r);if(h&&h.length>1){let d=h[1],u=s[d];u||(s[d]=u=[]),u.push(c)}}let a=[];for(let o in s)a.push(this.CreateFromMorphTargetSequence(o,s[o],t,n));return a}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function wx(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return ar;case"vector":case"vector2":case"vector3":case"vector4":return ya;case"color":return va;case"quaternion":return or;case"bool":case"boolean":return Ai;case"string":return Ei}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function Tx(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=wx(i.type);if(i.times===void 0){let n=[],s=[];Y0(i.keys,n,s,"value"),i.times=n,i.values=s}let t;return e.parse!==void 0?t=e.parse(i):t=new e(i.name,i.times,i.values,i.interpolation),uo(i.settings)&&(t.settings={inTangents:ci(i.settings.inTangents,Float32Array),outTangents:ci(i.settings.outTangents,Float32Array)}),t}var ui={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(vm(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!vm(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function vm(i){try{let e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var Ma=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=c.length;d<u;d+=2){let f=c[d],p=c[d+1];if(f.global&&(f.lastIndex=0),f.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Gf=new Ma,hn=class{constructor(e){this.manager=e!==void 0?e:Gf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};hn.DEFAULT_MATERIAL_NAME="__DEFAULT";var Bi={},Yd=class extends Error{constructor(e,t){super(e),this.response=t}},ti=class extends hn{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=ui.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(Bi[e]!==void 0){Bi[e].push({onLoad:t,onProgress:n,onError:s});return}Bi[e]=[],Bi[e].push({onLoad:t,onProgress:n,onError:s});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Oe("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=Bi[e],d=c.body.getReader(),u=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=u?parseInt(u):0,p=f!==0,_=0,g=new ReadableStream({start(m){y();function y(){d.read().then(({done:S,value:x})=>{if(S)m.close();else{_+=x.byteLength;let b=new ProgressEvent("progress",{lengthComputable:p,loaded:_,total:f});for(let T=0,P=h.length;T<P;T++){let M=h[T];M.onProgress&&M.onProgress(b)}m.enqueue(x),y()}},S=>{m.error(S)})}}});return new Response(g)}else throw new Yd(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o==="")return c.text();{let d=/charset="?([^;"\s]*)"?/i.exec(o),u=d&&d[1]?d[1].toLowerCase():void 0,f=new TextDecoder(u);return c.arrayBuffer().then(p=>f.decode(p))}}}).then(c=>{ui.add(`file:${e}`,c);let h=Bi[e];delete Bi[e];for(let d=0,u=h.length;d<u;d++){let f=h[d];f.onLoad&&f.onLoad(c)}}).catch(c=>{let h=Bi[e];if(h===void 0)throw this.manager.itemError(e),c;delete Bi[e];for(let d=0,u=h.length;d<u;d++){let f=h[d];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},Uh=class extends hn{constructor(e){super(e)}load(e,t,n,s){let r=this,a=new ti(this.manager);a.setPath(this.path),a.setRequestHeader(this.requestHeader),a.setWithCredentials(this.withCredentials),a.load(e,function(o){try{t(r.parse(JSON.parse(o)))}catch(l){s?s(l):et(l),r.manager.itemError(e)}},n,s)}parse(e){let t=[];for(let n=0;n<e.length;n++){let s=As.parse(e[n]);t.push(s)}return t}},Fh=class extends hn{constructor(e){super(e)}load(e,t,n,s){let r=this,a=[],o=new Qs,l=new ti(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(r.withCredentials);let c=0;function h(d){l.load(e[d],function(u){let f=r.parse(u,!0);a[d]={width:f.width,height:f.height,format:f.format,mipmaps:f.mipmaps},c+=1,c===6&&(f.mipmapCount===1&&(o.minFilter=It),o.image=a,o.format=f.format,o.needsUpdate=!0,t&&t(o))},n,s)}if(Array.isArray(e))for(let d=0,u=e.length;d<u;++d)h(d);else l.load(e,function(d){let u=r.parse(d,!0);if(u.isCubemap){let f=u.mipmaps.length/u.mipmapCount;for(let p=0;p<f;p++){a[p]={mipmaps:[]};for(let _=0;_<u.mipmapCount;_++)a[p].mipmaps.push(u.mipmaps[p*u.mipmapCount+_]),a[p].format=u.format,a[p].width=u.width,a[p].height=u.height}o.image=a}else o.image.width=u.width,o.image.height=u.height,o.mipmaps=u.mipmaps;u.mipmapCount===1&&(o.minFilter=It),o.format=u.format,o.needsUpdate=!0,t&&t(o)},n,s);return o}},kr=new WeakMap,Es=class extends hn{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=ui.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let d=kr.get(a);d===void 0&&(d=[],kr.set(a,d)),d.push({onLoad:t,onError:s})}return a}let o=jr("img");function l(){h(),t&&t(this);let d=kr.get(this)||[];for(let u=0;u<d.length;u++){let f=d[u];f.onLoad&&f.onLoad(this)}kr.delete(this),r.manager.itemEnd(e)}function c(d){h(),s&&s(d),ui.remove(`image:${e}`);let u=kr.get(this)||[];for(let f=0;f<u.length;f++){let p=u[f];p.onError&&p.onError(d)}kr.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),ui.add(`image:${e}`,o),r.manager.itemStart(e),o.src=e,o}},Oh=class extends hn{constructor(e){super(e)}load(e,t,n,s){let r=new Ms;r.colorSpace=Xt;let a=new Es(this.manager);a.setCrossOrigin(this.crossOrigin),a.setPath(this.path);let o=0;function l(c){a.load(e[c],function(h){r.images[c]=h,o++,o===6&&(r.needsUpdate=!0,t&&t(r))},void 0,s)}for(let c=0;c<e.length;++c)l(c);return r}},Bh=class extends hn{constructor(e){super(e)}load(e,t,n,s){let r=this,a=new An,o=new ti(this.manager);return o.setResponseType("arraybuffer"),o.setRequestHeader(this.requestHeader),o.setPath(this.path),o.setWithCredentials(r.withCredentials),o.load(e,function(l){let c;try{c=r.parse(l)}catch(h){s!==void 0?s(h):et(h);return}r._applyTexData(a,c),t&&t(a,c)},n,s),a}createDataTexture(e){let t=new An;return this._applyTexData(t,this.parse(e)),t}_applyTexData(e,t){t.image!==void 0?e.image=t.image:t.data!==void 0&&(e.image.width=t.width,e.image.height=t.height,e.image.data=t.data),e.wrapS=t.wrapS!==void 0?t.wrapS:wn,e.wrapT=t.wrapT!==void 0?t.wrapT:wn,e.magFilter=t.magFilter!==void 0?t.magFilter:It,e.minFilter=t.minFilter!==void 0?t.minFilter:It,e.anisotropy=t.anisotropy!==void 0?t.anisotropy:1,t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.mipmaps!==void 0&&(e.mipmaps=t.mipmaps,e.minFilter=xi),t.mipmapCount===1&&(e.minFilter=It),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),e.needsUpdate=!0}},Cs=class extends hn{constructor(e){super(e)}load(e,t,n,s){let r=new kt,a=new Es(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},mi=class extends wt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new qe(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},lr=class extends mi{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(wt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new qe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Nd=new rt,ym=new L,Mm=new L,cr=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new we(512,512),this.mapType=Rn,this.map=null,this.mapPass=null,this.matrix=new rt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ti,this._frameExtents=new we(1,1),this._viewportCount=1,this._viewports=[new Rt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;ym.setFromMatrixPosition(e.matrixWorld),t.position.copy(ym),Mm.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Mm),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Nd.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Nd,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===xs||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Nd)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},rh=new L,ah=new an,bi=new L,hr=class extends wt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new rt,this.projectionMatrix=new rt,this.projectionMatrixInverse=new rt,this.coordinateSystem=On,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(rh,ah,bi),bi.x===1&&bi.y===1&&bi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(rh,ah,bi.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(rh,ah,bi),bi.x===1&&bi.y===1&&bi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(rh,ah,bi.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},fs=new L,Sm=new we,bm=new we,Bt=class extends hr{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Ys*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Xs*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ys*2*Math.atan(Math.tan(Xs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){fs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(fs.x,fs.y).multiplyScalar(-e/fs.z),fs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(fs.x,fs.y).multiplyScalar(-e/fs.z)}getViewSize(e,t){return this.getViewBounds(e,Sm,bm),t.subVectors(bm,Sm)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Xs*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Zd=class extends cr{constructor(){super(new Bt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=Ys*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},ul=class extends mi{constructor(e,t,n=0,s=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(wt.DEFAULT_UP),this.updateMatrix(),this.target=new wt,this.distance=n,this.angle=s,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new Zd}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},Jd=class extends cr{constructor(){super(new Bt(90,1,.5,500)),this.isPointLightShadow=!0}},dl=class extends mi{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Jd}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Rs=class extends hr{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},$d=class extends cr{constructor(){super(new Rs(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ur=class extends mi{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(wt.DEFAULT_UP),this.updateMatrix(),this.target=new wt,this.shadow=new $d}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},fl=class extends mi{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}},pl=class extends mi{constructor(e,t,n=10,s=10){super(e,t),this.isRectAreaLight=!0,this.type="RectAreaLight",this.width=n,this.height=s}get power(){return this.intensity*this.width*this.height*Math.PI}set power(e){this.intensity=e/(this.width*this.height*Math.PI)}copy(e){return super.copy(e),this.width=e.width,this.height=e.height,this}toJSON(e){let t=super.toJSON(e);return t.object.width=this.width,t.object.height=this.height,t}},Sa=class{constructor(){this.isSphericalHarmonics3=!0,this.coefficients=[];for(let e=0;e<9;e++)this.coefficients.push(new L)}set(e){for(let t=0;t<9;t++)this.coefficients[t].copy(e[t]);return this}zero(){for(let e=0;e<9;e++)this.coefficients[e].set(0,0,0);return this}getAt(e,t){let n=e.x,s=e.y,r=e.z,a=this.coefficients;return t.copy(a[0]).multiplyScalar(.282095),t.addScaledVector(a[1],.488603*s),t.addScaledVector(a[2],.488603*r),t.addScaledVector(a[3],.488603*n),t.addScaledVector(a[4],1.092548*(n*s)),t.addScaledVector(a[5],1.092548*(s*r)),t.addScaledVector(a[6],.315392*(3*r*r-1)),t.addScaledVector(a[7],1.092548*(n*r)),t.addScaledVector(a[8],.546274*(n*n-s*s)),t}getIrradianceAt(e,t){let n=e.x,s=e.y,r=e.z,a=this.coefficients;return t.copy(a[0]).multiplyScalar(.886227),t.addScaledVector(a[1],2*.511664*s),t.addScaledVector(a[2],2*.511664*r),t.addScaledVector(a[3],2*.511664*n),t.addScaledVector(a[4],2*.429043*n*s),t.addScaledVector(a[5],2*.429043*s*r),t.addScaledVector(a[6],.743125*r*r-.247708),t.addScaledVector(a[7],2*.429043*n*r),t.addScaledVector(a[8],.429043*(n*n-s*s)),t}add(e){for(let t=0;t<9;t++)this.coefficients[t].add(e.coefficients[t]);return this}addScaledSH(e,t){for(let n=0;n<9;n++)this.coefficients[n].addScaledVector(e.coefficients[n],t);return this}scale(e){for(let t=0;t<9;t++)this.coefficients[t].multiplyScalar(e);return this}lerp(e,t){for(let n=0;n<9;n++)this.coefficients[n].lerp(e.coefficients[n],t);return this}equals(e){for(let t=0;t<9;t++)if(!this.coefficients[t].equals(e.coefficients[t]))return!1;return!0}copy(e){return this.set(e.coefficients)}clone(){return new this.constructor().copy(this)}fromArray(e,t=0){let n=this.coefficients;for(let s=0;s<9;s++)n[s].fromArray(e,t+s*3);return this}toArray(e=[],t=0){let n=this.coefficients;for(let s=0;s<9;s++)n[s].toArray(e,t+s*3);return e}static getBasisAt(e,t){let n=e.x,s=e.y,r=e.z;t[0]=.282095,t[1]=.488603*s,t[2]=.488603*r,t[3]=.488603*n,t[4]=1.092548*n*s,t[5]=1.092548*s*r,t[6]=.315392*(3*r*r-1),t[7]=1.092548*n*r,t[8]=.546274*(n*n-s*s)}},ml=class extends mi{constructor(e=new Sa,t=1){super(void 0,t),this.isLightProbe=!0,this.sh=e}copy(e){return super.copy(e),this.sh.copy(e.sh),this}toJSON(e){let t=super.toJSON(e);return t.object.sh=this.sh.toArray(),t}},wm={},gl=class i extends hn{constructor(e){super(e),this.textures={}}load(e,t,n,s){let r=this,a=new ti(r.manager);a.setPath(r.path),a.setRequestHeader(r.requestHeader),a.setWithCredentials(r.withCredentials),a.load(e,function(o){try{t(r.parse(JSON.parse(o)))}catch(l){s?s(l):et(l),r.manager.itemError(e)}},n,s)}parse(e){let t=this.createMaterialFromType(e.type);return t.fromJSON(e,this.textures),t}setTextures(e){return this.textures=e,this}createMaterialFromType(e){return i.createMaterialFromType(e)}static createMaterialFromType(e){let n={ShadowMaterial:tl,SpriteMaterial:ia,RawShaderMaterial:ma,ShaderMaterial:cn,PointsMaterial:ra,MeshPhysicalMaterial:nl,MeshStandardMaterial:Ts,MeshPhongMaterial:sr,MeshToonMaterial:il,MeshNormalMaterial:sl,MeshLambertMaterial:rr,MeshDepthMaterial:ga,MeshDistanceMaterial:_a,MeshBasicMaterial:Vt,MeshMatcapMaterial:rl,LineDashedMaterial:al,LineBasicMaterial:on,Material:Kt,...wm}[e],s;return n===void 0?(wi(`MaterialLoader: Unknown material type "${e}". Use .registerMaterial() before starting the deserialization process.`),s=new Kt):s=new n,s}static registerMaterial(e,t){wm[e]=t}},ba=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}},_l=class extends at{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}},xl=class extends hn{constructor(e){super(e)}load(e,t,n,s){let r=this,a=new ti(r.manager);a.setPath(r.path),a.setRequestHeader(r.requestHeader),a.setWithCredentials(r.withCredentials),a.load(e,function(o){try{t(r.parse(JSON.parse(o)))}catch(l){s?s(l):et(l),r.manager.itemError(e)}},n,s)}parse(e){let t={},n={};function s(f,p){if(t[p]!==void 0)return t[p];let g=f.interleavedBuffers[p],m=r(f,g.buffer),y=Xr(g.type,m),S=new js(y,g.stride);return S.uuid=g.uuid,g.usage!==void 0&&S.setUsage(g.usage),t[p]=S,S}function r(f,p){if(n[p]!==void 0)return n[p];let g=f.arrayBuffers[p],m=new Uint32Array(g).buffer;return n[p]=m,m}let a=e.isInstancedBufferGeometry?new _l:new at,o=e.data.index;if(o!==void 0){let f=Xr(o.type,o.array);a.setIndex(new bt(f,1))}let l=e.data.attributes;for(let f in l){let p=l[f],_;if(p.isInterleavedBufferAttribute){let g=s(e.data,p.data);_=new ys(g,p.itemSize,p.offset,p.normalized)}else{let g=Xr(p.type,p.array),m=p.isInstancedBufferAttribute?Hi:bt;_=new m(g,p.itemSize,p.normalized)}p.name!==void 0&&(_.name=p.name),p.usage!==void 0&&_.setUsage(p.usage),p.gpuType!==void 0&&(_.gpuType=p.gpuType),a.setAttribute(f,_)}let c=e.data.morphAttributes;if(c)for(let f in c){let p=c[f],_=[];for(let g=0,m=p.length;g<m;g++){let y=p[g],S;if(y.isInterleavedBufferAttribute){let x=s(e.data,y.data);S=new ys(x,y.itemSize,y.offset,y.normalized)}else{let x=Xr(y.type,y.array);S=new bt(x,y.itemSize,y.normalized)}y.name!==void 0&&(S.name=y.name),y.usage!==void 0&&S.setUsage(y.usage),y.gpuType!==void 0&&(S.gpuType=y.gpuType),_.push(S)}a.morphAttributes[f]=_}e.data.morphTargetsRelative&&(a.morphTargetsRelative=!0);let d=e.data.groups||e.data.drawcalls||e.data.offsets;if(d!==void 0)for(let f=0,p=d.length;f!==p;++f){let _=d[f];a.addGroup(_.start,_.count,_.materialIndex)}let u=e.data.boundingSphere;return u!==void 0&&(a.boundingSphere=new $t().fromJSON(u)),e.name&&(a.name=e.name),e.userData&&(a.userData=e.userData),a}},Ud={},zh=class extends hn{constructor(e){super(e)}load(e,t,n,s){let r=this,a=this.path===""?ba.extractUrlBase(e):this.path;this.resourcePath=this.resourcePath||a;let o=new ti(this.manager);o.setPath(this.path),o.setRequestHeader(this.requestHeader),o.setWithCredentials(this.withCredentials),o.load(e,function(l){let c=null;try{c=JSON.parse(l)}catch(d){s!==void 0&&s(d),et("ObjectLoader: Can't parse "+e+".",d.message);return}let h=c.metadata;if(h===void 0||h.type===void 0||h.type.toLowerCase()==="geometry"){s!==void 0&&s(new Error("THREE.ObjectLoader: Can't load "+e)),et("ObjectLoader: Can't load "+e);return}r.parse(c,t)},n,s)}async loadAsync(e,t){let n=this,s=this.path===""?ba.extractUrlBase(e):this.path;this.resourcePath=this.resourcePath||s;let r=new ti(this.manager);r.setPath(this.path),r.setRequestHeader(this.requestHeader),r.setWithCredentials(this.withCredentials);let a=await r.loadAsync(e,t),o;try{o=JSON.parse(a)}catch(c){throw new Error("THREE.ObjectLoader: Can't parse "+e+". "+c.message)}let l=o.metadata;if(l===void 0||l.type===void 0||l.type.toLowerCase()==="geometry")throw new Error("THREE.ObjectLoader: Can't load "+e);return await n.parseAsync(o)}parse(e,t){let n=this.parseAnimations(e.animations),s=this.parseShapes(e.shapes),r=this.parseGeometries(e.geometries,s),a=this.parseImages(e.images,function(){t!==void 0&&t(c)}),o=this.parseTextures(e.textures,a),l=this.parseMaterials(e.materials,o),c=this.parseObject(e.object,r,l,o,n),h=this.parseSkeletons(e.skeletons,c);if(this.bindSkeletons(c,h),this.bindLightTargets(c),t!==void 0){let d=!1;for(let u in a)if(a[u].data instanceof HTMLImageElement){d=!0;break}d===!1&&t(c)}return c}async parseAsync(e){let t=this.parseAnimations(e.animations),n=this.parseShapes(e.shapes),s=this.parseGeometries(e.geometries,n),r=await this.parseImagesAsync(e.images),a=this.parseTextures(e.textures,r),o=this.parseMaterials(e.materials,a),l=this.parseObject(e.object,s,o,a,t),c=this.parseSkeletons(e.skeletons,l);return this.bindSkeletons(l,c),this.bindLightTargets(l),l}static registerGeometry(e,t){Ud[e]=t}parseShapes(e){let t={};if(e!==void 0)for(let n=0,s=e.length;n<s;n++){let r=new ws().fromJSON(e[n]);t[r.uuid]=r}return t}parseSkeletons(e,t){let n={},s={};if(t.traverse(function(r){r.isBone&&(s[r.uuid]=r)}),e!==void 0)for(let r=0,a=e.length;r<a;r++){let o=new Eo().fromJSON(e[r],s);n[o.uuid]=o}return n}parseGeometries(e,t){let n={};if(e!==void 0){let s=new xl;for(let r=0,a=e.length;r<a;r++){let o,l=e[r];switch(l.type){case"BufferGeometry":case"InstancedBufferGeometry":o=s.parse(l);break;default:l.type in gm?o=gm[l.type].fromJSON(l,t):l.type in Ud?o=Ud[l.type].fromJSON(l,t):Oe(`ObjectLoader: Unknown geometry type "${l.type}". Use .registerGeometry() before starting the deserialization process.`)}o.uuid=l.uuid,l.name!==void 0&&(o.name=l.name),l.userData!==void 0&&(o.userData=l.userData),n[l.uuid]=o}}return n}parseMaterials(e,t){let n={},s={};if(e!==void 0){let r=new gl;r.setTextures(t);for(let a=0,o=e.length;a<o;a++){let l=e[a];n[l.uuid]===void 0&&(n[l.uuid]=r.parse(l)),s[l.uuid]=n[l.uuid]}}return s}parseAnimations(e){let t={};if(e!==void 0)for(let n=0;n<e.length;n++){let s=e[n],r=As.parse(s);t[r.uuid]=r}return t}parseImages(e,t){let n=this,s={},r;function a(l){return l=n.manager.resolveURL(l),n.manager.itemStart(l),r.load(l,function(){n.manager.itemEnd(l)},void 0,function(){n.manager.itemError(l),n.manager.itemEnd(l)})}function o(l){if(typeof l=="string"){let c=l,h=/^(\/\/)|([a-z]+:(\/\/)?)/i.test(c)?c:n.resourcePath+c;return a(h)}else return l.data?{data:Xr(l.type,l.data),width:l.width,height:l.height}:null}if(e!==void 0&&e.length>0){let l=new Ma(t);r=new Es(l),r.setCrossOrigin(this.crossOrigin);for(let c=0,h=e.length;c<h;c++){let d=e[c],u=d.url;if(Array.isArray(u)){let f=[];for(let p=0,_=u.length;p<_;p++){let g=u[p],m=o(g);m!==null&&(m instanceof HTMLImageElement?f.push(m):f.push(new An(m.data,m.width,m.height)))}s[d.uuid]=new Qn(f)}else{let f=o(d.url);s[d.uuid]=new Qn(f)}}}return s}async parseImagesAsync(e){let t=this,n={},s;async function r(a){if(typeof a=="string"){let o=a,l=/^(\/\/)|([a-z]+:(\/\/)?)/i.test(o)?o:t.resourcePath+o;return await s.loadAsync(l)}else return a.data?{data:Xr(a.type,a.data),width:a.width,height:a.height}:null}if(e!==void 0&&e.length>0){s=new Es(this.manager),s.setCrossOrigin(this.crossOrigin);for(let a=0,o=e.length;a<o;a++){let l=e[a],c=l.url;if(Array.isArray(c)){let h=[];for(let d=0,u=c.length;d<u;d++){let f=c[d],p=await r(f);p!==null&&(p instanceof HTMLImageElement?h.push(p):h.push(new An(p.data,p.width,p.height)))}n[l.uuid]=new Qn(h)}else{let h=await r(l.url);n[l.uuid]=new Qn(h)}}}return n}parseTextures(e,t){function n(r,a){return typeof r=="number"?r:(Oe("ObjectLoader.parseTexture: Constant should be in numeric form.",r),a[r])}let s={};if(e!==void 0)for(let r=0,a=e.length;r<a;r++){let o=e[r];o.image===void 0&&Oe('ObjectLoader: No "image" specified for',o.uuid),t[o.image]===void 0&&Oe("ObjectLoader: Undefined image",o.image);let l=t[o.image],c=l.data,h;Array.isArray(c)?(h=new Ms,c.length===6&&(h.needsUpdate=!0)):(c&&c.data?h=new An:h=new kt,c&&(h.needsUpdate=!0)),h.source=l,h.uuid=o.uuid,o.name!==void 0&&(h.name=o.name),o.mapping!==void 0&&(h.mapping=n(o.mapping,Ax)),o.channel!==void 0&&(h.channel=o.channel),o.offset!==void 0&&h.offset.fromArray(o.offset),o.repeat!==void 0&&h.repeat.fromArray(o.repeat),o.center!==void 0&&h.center.fromArray(o.center),o.rotation!==void 0&&(h.rotation=o.rotation),o.wrap!==void 0&&(h.wrapS=n(o.wrap[0],Tm),h.wrapT=n(o.wrap[1],Tm)),o.format!==void 0&&(h.format=o.format),o.internalFormat!==void 0&&(h.internalFormat=o.internalFormat),o.type!==void 0&&(h.type=o.type),o.colorSpace!==void 0&&(h.colorSpace=o.colorSpace),o.minFilter!==void 0&&(h.minFilter=n(o.minFilter,Am)),o.magFilter!==void 0&&(h.magFilter=n(o.magFilter,Am)),o.anisotropy!==void 0&&(h.anisotropy=o.anisotropy),o.flipY!==void 0&&(h.flipY=o.flipY),o.generateMipmaps!==void 0&&(h.generateMipmaps=o.generateMipmaps),o.premultiplyAlpha!==void 0&&(h.premultiplyAlpha=o.premultiplyAlpha),o.unpackAlignment!==void 0&&(h.unpackAlignment=o.unpackAlignment),o.compareFunction!==void 0&&(h.compareFunction=o.compareFunction),o.normalized!==void 0&&(h.normalized=o.normalized),o.userData!==void 0&&(h.userData=o.userData),s[o.uuid]=h}return s}parseObject(e,t,n,s,r){let a;function o(u){return t[u]===void 0&&Oe("ObjectLoader: Undefined geometry",u),t[u]}function l(u){if(u!==void 0){if(Array.isArray(u)){let f=[];for(let p=0,_=u.length;p<_;p++){let g=u[p];n[g]===void 0&&Oe("ObjectLoader: Undefined material",g),f.push(n[g])}return f}return n[u]===void 0&&Oe("ObjectLoader: Undefined material",u),n[u]}}function c(u){return s[u]===void 0&&Oe("ObjectLoader: Undefined texture",u),s[u]}let h,d;switch(e.type){case"Scene":a=new Vi,e.background!==void 0&&(Number.isInteger(e.background)?a.background=new qe(e.background):a.background=c(e.background)),e.environment!==void 0&&(a.environment=c(e.environment)),e.fog!==void 0&&(e.fog.type==="Fog"?a.fog=new bo(e.fog.color,e.fog.near,e.fog.far):e.fog.type==="FogExp2"&&(a.fog=new So(e.fog.color,e.fog.density)),e.fog.name!==""&&(a.fog.name=e.fog.name)),e.backgroundBlurriness!==void 0&&(a.backgroundBlurriness=e.backgroundBlurriness),e.backgroundIntensity!==void 0&&(a.backgroundIntensity=e.backgroundIntensity),e.backgroundRotation!==void 0&&a.backgroundRotation.fromArray(e.backgroundRotation),e.environmentIntensity!==void 0&&(a.environmentIntensity=e.environmentIntensity),e.environmentRotation!==void 0&&a.environmentRotation.fromArray(e.environmentRotation);break;case"PerspectiveCamera":a=new Bt(e.fov,e.aspect,e.near,e.far),e.focus!==void 0&&(a.focus=e.focus),e.zoom!==void 0&&(a.zoom=e.zoom),e.filmGauge!==void 0&&(a.filmGauge=e.filmGauge),e.filmOffset!==void 0&&(a.filmOffset=e.filmOffset),e.view!==void 0&&(a.view=Object.assign({},e.view));break;case"OrthographicCamera":a=new Rs(e.left,e.right,e.top,e.bottom,e.near,e.far),e.zoom!==void 0&&(a.zoom=e.zoom),e.view!==void 0&&(a.view=Object.assign({},e.view));break;case"AmbientLight":a=new fl(e.color,e.intensity);break;case"DirectionalLight":a=new ur(e.color,e.intensity),a.target=e.target||"";break;case"PointLight":a=new dl(e.color,e.intensity,e.distance,e.decay);break;case"RectAreaLight":a=new pl(e.color,e.intensity,e.width,e.height);break;case"SpotLight":a=new ul(e.color,e.intensity,e.distance,e.angle,e.penumbra,e.decay),a.target=e.target||"";break;case"HemisphereLight":a=new lr(e.color,e.groundColor,e.intensity);break;case"LightProbe":let u=new Sa().fromArray(e.sh);a=new ml(u,e.intensity);break;case"SkinnedMesh":h=o(e.geometry),d=l(e.material),a=new Ao(h,d),e.bindMode!==void 0&&(a.bindMode=e.bindMode),e.bindMatrix!==void 0&&a.bindMatrix.fromArray(e.bindMatrix),e.skeleton!==void 0&&(a.skeleton=e.skeleton);break;case"Mesh":h=o(e.geometry),d=l(e.material),a=new Tt(h,d);break;case"InstancedMesh":h=o(e.geometry),d=l(e.material);let f=e.count,p=e.instanceMatrix,_=e.instanceColor;a=new Co(h,d,f),a.instanceMatrix=new Hi(new Float32Array(p.array),16),_!==void 0&&(a.instanceColor=new Hi(new Float32Array(_.array),_.itemSize));break;case"BatchedMesh":h=o(e.geometry),d=l(e.material),a=new Po(e.maxInstanceCount,e.maxVertexCount,e.maxIndexCount,d),a.geometry=h,a.perObjectFrustumCulled=e.perObjectFrustumCulled,a.sortObjects=e.sortObjects,a._drawRanges=e.drawRanges,a._reservedRanges=e.reservedRanges,a._geometryInfo=e.geometryInfo.map(g=>{let m=null,y=null;return g.boundingBox!==void 0&&(m=new en().fromJSON(g.boundingBox)),g.boundingSphere!==void 0&&(y=new $t().fromJSON(g.boundingSphere)),{...g,boundingBox:m,boundingSphere:y}}),a._instanceInfo=e.instanceInfo,a._availableInstanceIds=e._availableInstanceIds,a._availableGeometryIds=e._availableGeometryIds,a._nextIndexStart=e.nextIndexStart,a._nextVertexStart=e.nextVertexStart,a._geometryCount=e.geometryCount,a._maxInstanceCount=e.maxInstanceCount,a._maxVertexCount=e.maxVertexCount,a._maxIndexCount=e.maxIndexCount,a._geometryInitialized=e.geometryInitialized,a._matricesTexture=c(e.matricesTexture.uuid),a._indirectTexture=c(e.indirectTexture.uuid),e.colorsTexture!==void 0&&(a._colorsTexture=c(e.colorsTexture.uuid)),e.boundingSphere!==void 0&&(a.boundingSphere=new $t().fromJSON(e.boundingSphere)),e.boundingBox!==void 0&&(a.boundingBox=new en().fromJSON(e.boundingBox));break;case"LOD":a=new To;break;case"Line":a=new fi(o(e.geometry),l(e.material));break;case"LineLoop":a=new Io(o(e.geometry),l(e.material));break;case"LineSegments":a=new Yn(o(e.geometry),l(e.material));break;case"PointCloud":case"Points":a=new Lo(o(e.geometry),l(e.material));break;case"Sprite":a=new wo(l(e.material));break;case"Group":a=new Tn;break;case"Bone":a=new sa;break;default:a=new wt}if(a.uuid=e.uuid,e.name!==void 0&&(a.name=e.name),e.matrix!==void 0?(a.matrix.fromArray(e.matrix),e.matrixAutoUpdate!==void 0&&(a.matrixAutoUpdate=e.matrixAutoUpdate),a.matrixAutoUpdate&&a.matrix.decompose(a.position,a.quaternion,a.scale)):(e.position!==void 0&&a.position.fromArray(e.position),e.rotation!==void 0&&a.rotation.fromArray(e.rotation),e.quaternion!==void 0&&a.quaternion.fromArray(e.quaternion),e.scale!==void 0&&a.scale.fromArray(e.scale)),e.up!==void 0&&a.up.fromArray(e.up),e.pivot!==void 0&&(a.pivot=new L().fromArray(e.pivot)),e.morphTargetDictionary!==void 0&&(a.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),e.morphTargetInfluences!==void 0&&(a.morphTargetInfluences=e.morphTargetInfluences.slice()),e.castShadow!==void 0&&(a.castShadow=e.castShadow),e.receiveShadow!==void 0&&(a.receiveShadow=e.receiveShadow),e.shadow&&(e.shadow.intensity!==void 0&&(a.shadow.intensity=e.shadow.intensity),e.shadow.bias!==void 0&&(a.shadow.bias=e.shadow.bias),e.shadow.normalBias!==void 0&&(a.shadow.normalBias=e.shadow.normalBias),e.shadow.radius!==void 0&&(a.shadow.radius=e.shadow.radius),e.shadow.blurSamples!==void 0&&(a.shadow.blurSamples=e.shadow.blurSamples),e.shadow.focus!==void 0&&(a.shadow.focus=e.shadow.focus),e.shadow.aspect!==void 0&&(a.shadow.aspect=e.shadow.aspect),e.shadow.mapSize!==void 0&&a.shadow.mapSize.fromArray(e.shadow.mapSize),e.shadow.camera!==void 0&&(a.shadow.camera=this.parseObject(e.shadow.camera))),e.visible!==void 0&&(a.visible=e.visible),e.frustumCulled!==void 0&&(a.frustumCulled=e.frustumCulled),e.renderOrder!==void 0&&(a.renderOrder=e.renderOrder),e.static!==void 0&&(a.static=e.static),e.userData!==void 0&&(a.userData=e.userData),e.layers!==void 0&&(a.layers.mask=e.layers),e.children!==void 0){let u=e.children;for(let f=0;f<u.length;f++)a.add(this.parseObject(u[f],t,n,s,r))}if(e.animations!==void 0){let u=e.animations;for(let f=0;f<u.length;f++){let p=u[f];a.animations.push(r[p])}}if(e.type==="LOD"){e.autoUpdate!==void 0&&(a.autoUpdate=e.autoUpdate);let u=e.levels;for(let f=0;f<u.length;f++){let p=u[f],_=a.getObjectByProperty("uuid",p.object);_!==void 0&&a.addLevel(_,p.distance,p.hysteresis)}}return a}bindSkeletons(e,t){Object.keys(t).length!==0&&e.traverse(function(n){if(n.isSkinnedMesh===!0&&n.skeleton!==void 0){let s=t[n.skeleton];s===void 0?Oe("ObjectLoader: No skeleton found with UUID:",n.skeleton):n.bind(s,n.bindMatrix)}})}bindLightTargets(e){e.traverse(function(t){if(t.isDirectionalLight||t.isSpotLight){let n=t.target,s=e.getObjectByProperty("uuid",n);s!==void 0?t.target=s:t.target=new wt}})}},Ax={UVMapping:Al,CubeReflectionMapping:_i,CubeRefractionMapping:$i,EquirectangularReflectionMapping:Ea,EquirectangularRefractionMapping:Ca,CubeUVReflectionMapping:pr},Tm={RepeatWrapping:_s,ClampToEdgeWrapping:wn,MirroredRepeatWrapping:Yr},Am={NearestFilter:zt,NearestMipmapNearestFilter:Nu,NearestMipmapLinearFilter:mr,LinearFilter:It,LinearMipmapNearestFilter:Ra,LinearMipmapLinearFilter:xi},Fd=new WeakMap,kh=class extends hn{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&Oe("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&Oe("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=ui.get(`image-bitmap:${e}`);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(c=>{Fd.has(a)===!0?(s&&s(Fd.get(a)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(c),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);return}let o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(e,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return ui.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){s&&s(c),Fd.set(l,c),ui.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});ui.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},oh,wa=class{static getContext(){return oh===void 0&&(oh=new(window.AudioContext||window.webkitAudioContext)),oh}static setContext(e){oh=e}},Vh=class extends hn{constructor(e){super(e)}load(e,t,n,s){let r=this,a=new ti(this.manager);a.setResponseType("arraybuffer"),a.setPath(this.path),a.setRequestHeader(this.requestHeader),a.setWithCredentials(this.withCredentials),a.load(e,function(l){try{let c=l.slice(0),h=wa.getContext(),d=e+"#decode";r.manager.itemStart(d),h.decodeAudioData(c,function(u){t(u),r.manager.itemEnd(d)}).catch(function(u){o(u),r.manager.itemEnd(d)})}catch(c){o(c)}},n,s);function o(l){s?s(l):et(l),r.manager.itemError(e)}}},Em=new rt,Cm=new rt,zs=new rt,Gh=class{constructor(){this.type="StereoCamera",this.aspect=1,this.eyeSep=.064,this.cameraL=new Bt,this.cameraL.layers.enable(1),this.cameraL.matrixAutoUpdate=!1,this.cameraR=new Bt,this.cameraR.layers.enable(2),this.cameraR.matrixAutoUpdate=!1,this._cache={focus:null,fov:null,aspect:null,near:null,far:null,zoom:null,eyeSep:null}}update(e){let t=this._cache;if(t.focus!==e.focus||t.fov!==e.fov||t.aspect!==e.aspect*this.aspect||t.near!==e.near||t.far!==e.far||t.zoom!==e.zoom||t.eyeSep!==this.eyeSep){t.focus=e.focus,t.fov=e.fov,t.aspect=e.aspect*this.aspect,t.near=e.near,t.far=e.far,t.zoom=e.zoom,t.eyeSep=this.eyeSep,zs.copy(e.projectionMatrix);let s=t.eyeSep/2,r=s*t.near/t.focus,a=t.near*Math.tan(Xs*t.fov*.5)/t.zoom,o,l;Cm.elements[12]=-s,Em.elements[12]=s,o=-a*t.aspect+r,l=a*t.aspect+r,zs.elements[0]=2*t.near/(l-o),zs.elements[8]=(l+o)/(l-o),this.cameraL.projectionMatrix.copy(zs),o=-a*t.aspect-r,l=a*t.aspect-r,zs.elements[0]=2*t.near/(l-o),zs.elements[8]=(l+o)/(l-o),this.cameraR.projectionMatrix.copy(zs)}this.cameraL.matrix.copy(e.matrixWorld).multiply(Cm),this.cameraL.matrixWorldNeedsUpdate=!0,this.cameraR.matrix.copy(e.matrixWorld).multiply(Em),this.cameraR.matrixWorldNeedsUpdate=!0}},Vr=-90,Gr=1,vl=class extends wt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Bt(Vr,Gr,e,t);s.layers=this.layers,this.add(s);let r=new Bt(Vr,Gr,e,t);r.layers=this.layers,this.add(r);let a=new Bt(Vr,Gr,e,t);a.layers=this.layers,this.add(a);let o=new Bt(Vr,Gr,e,t);o.layers=this.layers,this.add(o);let l=new Bt(Vr,Gr,e,t);l.layers=this.layers,this.add(l);let c=new Bt(Vr,Gr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===On)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===xs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,d=e.getRenderTarget(),u=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.generateMipmaps=_,e.setRenderTarget(n,5,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(d,u,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},yl=class extends Bt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}},Ml=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=Ex.bind(this),e.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e!==void 0?e:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function Ex(){this._document.hidden===!1&&this.reset()}var ks=new L,Od=new an,Cx=new L,Vs=new L,Gs=new L,Hh=class extends wt{constructor(){super(),this.type="AudioListener",this.context=wa.getContext(),this.gain=this.context.createGain(),this.gain.connect(this.context.destination),this.filter=null,this.timeDelta=0,this._timer=new Ml}getInput(){return this.gain}removeFilter(){return this.filter!==null&&(this.gain.disconnect(this.filter),this.filter.disconnect(this.context.destination),this.gain.connect(this.context.destination),this.filter=null),this}getFilter(){return this.filter}setFilter(e){return this.filter!==null?(this.gain.disconnect(this.filter),this.filter.disconnect(this.context.destination)):this.gain.disconnect(this.context.destination),this.filter=e,this.gain.connect(this.filter),this.filter.connect(this.context.destination),this}getMasterVolume(){return this.gain.gain.value}setMasterVolume(e){return this.gain.gain.setTargetAtTime(e,this.context.currentTime,.01),this}updateMatrixWorld(e){super.updateMatrixWorld(e),this._timer.update();let t=this.context.listener;if(this.timeDelta=this._timer.getDelta(),this.matrixWorld.decompose(ks,Od,Cx),Vs.set(0,0,-1).applyQuaternion(Od),Gs.set(0,1,0).applyQuaternion(Od),t.positionX){let n=this.context.currentTime+this.timeDelta;t.positionX.linearRampToValueAtTime(ks.x,n),t.positionY.linearRampToValueAtTime(ks.y,n),t.positionZ.linearRampToValueAtTime(ks.z,n),t.forwardX.linearRampToValueAtTime(Vs.x,n),t.forwardY.linearRampToValueAtTime(Vs.y,n),t.forwardZ.linearRampToValueAtTime(Vs.z,n),t.upX.linearRampToValueAtTime(Gs.x,n),t.upY.linearRampToValueAtTime(Gs.y,n),t.upZ.linearRampToValueAtTime(Gs.z,n)}else t.setPosition(ks.x,ks.y,ks.z),t.setOrientation(Vs.x,Vs.y,Vs.z,Gs.x,Gs.y,Gs.z)}},Sl=class extends wt{constructor(e){super(),this.type="Audio",this.listener=e,this.context=e.context,this.gain=this.context.createGain(),this.gain.connect(e.getInput()),this.autoplay=!1,this.buffer=null,this.detune=0,this.loop=!1,this.loopStart=0,this.loopEnd=0,this.offset=0,this.duration=void 0,this.playbackRate=1,this.isPlaying=!1,this.hasPlaybackControl=!0,this.source=null,this.sourceType="empty",this._startedAt=0,this._progress=0,this._connected=!1,this.filters=[]}getOutput(){return this.gain}setNodeSource(e){return this.hasPlaybackControl=!1,this.sourceType="audioNode",this.source=e,this.connect(),this}setMediaElementSource(e){return this.hasPlaybackControl=!1,this.sourceType="mediaNode",this.source=this.context.createMediaElementSource(e),this.connect(),this}setMediaStreamSource(e){return this.hasPlaybackControl=!1,this.sourceType="mediaStreamNode",this.source=this.context.createMediaStreamSource(e),this.connect(),this}setBuffer(e){return this.buffer=e,this.sourceType="buffer",this.autoplay&&this.play(),this}play(e=0){if(this.isPlaying===!0){Oe("Audio: Audio is already playing.");return}if(this.hasPlaybackControl===!1){Oe("Audio: this Audio has no playback control.");return}this._startedAt=this.context.currentTime+e;let t=this.context.createBufferSource();return t.buffer=this.buffer,t.loop=this.loop,t.loopStart=this.loopStart,t.loopEnd=this.loopEnd,t.onended=this.onEnded.bind(this),t.start(this._startedAt,this._progress+this.offset,this.duration),this.isPlaying=!0,this.source=t,this.setDetune(this.detune),this.setPlaybackRate(this.playbackRate),this.connect()}pause(){if(this.hasPlaybackControl===!1){Oe("Audio: this Audio has no playback control.");return}return this.isPlaying===!0&&(this._progress+=Math.max(this.context.currentTime-this._startedAt,0)*this.playbackRate,this.loop===!0&&(this._progress=this._progress%(this.duration||this.buffer.duration)),this.source.stop(),this.source.onended=null,this.isPlaying=!1),this}stop(e=0){if(this.hasPlaybackControl===!1){Oe("Audio: this Audio has no playback control.");return}return this._progress=0,this.source!==null&&(this.source.stop(this.context.currentTime+e),this.source.onended=null),this.isPlaying=!1,this}connect(){if(this.filters.length>0){this.source.connect(this.filters[0]);for(let e=1,t=this.filters.length;e<t;e++)this.filters[e-1].connect(this.filters[e]);this.filters[this.filters.length-1].connect(this.getOutput())}else this.source.connect(this.getOutput());return this._connected=!0,this}disconnect(){if(this._connected!==!1){if(this.filters.length>0){this.source.disconnect(this.filters[0]);for(let e=1,t=this.filters.length;e<t;e++)this.filters[e-1].disconnect(this.filters[e]);this.filters[this.filters.length-1].disconnect(this.getOutput())}else this.source.disconnect(this.getOutput());return this._connected=!1,this}}getFilters(){return this.filters}setFilters(e){return e||(e=[]),this._connected===!0?(this.disconnect(),this.filters=e.slice(),this.connect()):this.filters=e.slice(),this}setDetune(e){return this.detune=e,this.isPlaying===!0&&this.source.detune!==void 0&&this.source.detune.setTargetAtTime(this.detune,this.context.currentTime,.01),this}getDetune(){return this.detune}getFilter(){return this.getFilters()[0]}setFilter(e){return this.setFilters(e?[e]:[])}setPlaybackRate(e){if(this.hasPlaybackControl===!1){Oe("Audio: this Audio has no playback control.");return}return this.playbackRate=e,this.isPlaying===!0&&this.source.playbackRate.setTargetAtTime(this.playbackRate,this.context.currentTime,.01),this}getPlaybackRate(){return this.playbackRate}onEnded(){this.isPlaying=!1,this._progress=0}getLoop(){return this.hasPlaybackControl===!1?(Oe("Audio: this Audio has no playback control."),!1):this.loop}setLoop(e){if(this.hasPlaybackControl===!1){Oe("Audio: this Audio has no playback control.");return}return this.loop=e,this.isPlaying===!0&&(this.source.loop=this.loop),this}setLoopStart(e){return this.loopStart=e,this}setLoopEnd(e){return this.loopEnd=e,this}getVolume(){return this.gain.gain.value}setVolume(e){return this.gain.gain.setTargetAtTime(e,this.context.currentTime,.01),this}copy(e,t){return super.copy(e,t),e.sourceType!=="buffer"?(Oe("Audio: Audio source type cannot be copied."),this):(this.autoplay=e.autoplay,this.buffer=e.buffer,this.detune=e.detune,this.loop=e.loop,this.loopStart=e.loopStart,this.loopEnd=e.loopEnd,this.offset=e.offset,this.duration=e.duration,this.playbackRate=e.playbackRate,this.hasPlaybackControl=e.hasPlaybackControl,this.sourceType=e.sourceType,this.filters=e.filters.slice(),this)}clone(e){return new this.constructor(this.listener).copy(this,e)}},Hs=new L,Rm=new an,Rx=new L,Ws=new L,Wh=class extends Sl{constructor(e){super(e),this.panner=this.context.createPanner(),this.panner.panningModel="HRTF",this.panner.connect(this.gain)}connect(){return super.connect(),this.panner.connect(this.gain),this}disconnect(){return super.disconnect(),this.panner.disconnect(this.gain),this}getOutput(){return this.panner}getRefDistance(){return this.panner.refDistance}setRefDistance(e){return this.panner.refDistance=e,this}getRolloffFactor(){return this.panner.rolloffFactor}setRolloffFactor(e){return this.panner.rolloffFactor=e,this}getDistanceModel(){return this.panner.distanceModel}setDistanceModel(e){return this.panner.distanceModel=e,this}getMaxDistance(){return this.panner.maxDistance}setMaxDistance(e){return this.panner.maxDistance=e,this}setDirectionalCone(e,t,n){return this.panner.coneInnerAngle=e,this.panner.coneOuterAngle=t,this.panner.coneOuterGain=n,this}updateMatrixWorld(e){if(super.updateMatrixWorld(e),this.hasPlaybackControl===!0&&this.isPlaying===!1)return;this.matrixWorld.decompose(Hs,Rm,Rx),Ws.set(0,0,1).applyQuaternion(Rm);let t=this.panner;if(t.positionX){let n=this.context.currentTime+this.listener.timeDelta;t.positionX.linearRampToValueAtTime(Hs.x,n),t.positionY.linearRampToValueAtTime(Hs.y,n),t.positionZ.linearRampToValueAtTime(Hs.z,n),t.orientationX.linearRampToValueAtTime(Ws.x,n),t.orientationY.linearRampToValueAtTime(Ws.y,n),t.orientationZ.linearRampToValueAtTime(Ws.z,n)}else t.setPosition(Hs.x,Hs.y,Hs.z),t.setOrientation(Ws.x,Ws.y,Ws.z)}},Xh=class{constructor(e,t=2048){this.analyser=e.context.createAnalyser(),this.analyser.fftSize=t,this.data=new Uint8Array(this.analyser.frequencyBinCount),e.getOutput().connect(this.analyser)}getFrequencyData(){return this.analyser.getByteFrequencyData(this.data),this.data}getAverageFrequency(){let e=0,t=this.getFrequencyData();for(let n=0;n<t.length;n++)e+=t[n];return e/t.length}},bl=class{constructor(e,t,n){this.binding=e,this.valueSize=n;let s,r,a;switch(t){case"quaternion":s=this._slerp,r=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":s=this._select,r=this._select,a=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:s=this._lerp,r=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=s,this._mixBufferRegionAdditive=r,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){let n=this.buffer,s=this.valueSize,r=e*s+s,a=this.cumulativeWeight;if(a===0){for(let o=0;o!==s;++o)n[r+o]=n[o];a=t}else{a+=t;let o=t/a;this._mixBufferRegion(n,r,0,o,s)}this.cumulativeWeight=a}accumulateAdditive(e){let t=this.buffer,n=this.valueSize,s=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,s,0,e,n),this.cumulativeWeightAdditive+=e}apply(e){let t=this.valueSize,n=this.buffer,s=e*t+t,r=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,r<1){let l=t*this._origIndex;this._mixBufferRegion(n,s,l,1-r,t)}a>0&&this._mixBufferRegionAdditive(n,s,this._addIndex*t,1,t);for(let l=t,c=t+t;l!==c;++l)if(n[l]!==n[l+t]){o.setValue(n,s);break}}saveOriginalState(){let e=this.binding,t=this.buffer,n=this.valueSize,s=n*this._origIndex;e.getValue(t,s);for(let r=n,a=s;r!==a;++r)t[r]=t[s+r%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){let e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let n=e;n<t;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[t+n]=this.buffer[e+n]}_select(e,t,n,s,r){if(s>=.5)for(let a=0;a!==r;++a)e[t+a]=e[n+a]}_slerp(e,t,n,s){an.slerpFlat(e,t,e,t,e,n,s)}_slerpAdditive(e,t,n,s,r){let a=this._workIndex*r;an.multiplyQuaternionsFlat(e,a,e,t,e,n),an.slerpFlat(e,t,e,t,e,a,s)}_lerp(e,t,n,s,r){let a=1-s;for(let o=0;o!==r;++o){let l=t+o;e[l]=e[l]*a+e[n+o]*s}}_lerpAdditive(e,t,n,s,r){for(let a=0;a!==r;++a){let o=t+a;e[o]=e[o]+e[n+a]*s}}},Hf="\\[\\]\\.:\\/",Px=new RegExp("["+Hf+"]","g"),Wf="[^"+Hf+"]",Ix="[^"+Hf.replace("\\.","")+"]",Lx=/((?:WC+[\/:])*)/.source.replace("WC",Wf),Dx=/(WCOD+)?/.source.replace("WCOD",Ix),Nx=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Wf),Ux=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Wf),Fx=new RegExp("^"+Lx+Dx+Nx+Ux+"$"),Ox=["material","materials","bones","map"],Kd=class{constructor(e,t,n){let s=n||Ct.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Ct=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Px,"")}static parseTrackName(e){let t=Fx.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Ox.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=n(o.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Oe("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){et("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){et("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){et("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){et("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){et("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){et("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){et("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;et("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){et("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){et("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ct.Composite=Kd;Ct.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ct.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ct.prototype.GetterByBindingType=[Ct.prototype._getValue_direct,Ct.prototype._getValue_array,Ct.prototype._getValue_arrayElement,Ct.prototype._getValue_toArray];Ct.prototype.SetterByBindingTypeAndVersioning=[[Ct.prototype._setValue_direct,Ct.prototype._setValue_direct_setNeedsUpdate,Ct.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ct.prototype._setValue_array,Ct.prototype._setValue_array_setNeedsUpdate,Ct.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ct.prototype._setValue_arrayElement,Ct.prototype._setValue_arrayElement_setNeedsUpdate,Ct.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ct.prototype._setValue_fromArray,Ct.prototype._setValue_fromArray_setNeedsUpdate,Ct.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var qh=class{constructor(){this.isAnimationObjectGroup=!0,this.uuid=qn(),this._objects=Array.prototype.slice.call(arguments),this.nCachedObjects_=0;let e={};this._indicesByUUID=e;for(let n=0,s=arguments.length;n!==s;++n)e[arguments[n].uuid]=n;this._paths=[],this._parsedPaths=[],this._bindings=[],this._bindingsIndicesByPath={};let t=this;this.stats={objects:{get total(){return t._objects.length},get inUse(){return this.total-t.nCachedObjects_}},get bindingsPerObject(){return t._bindings.length}}}add(){let e=this._objects,t=this._indicesByUUID,n=this._paths,s=this._parsedPaths,r=this._bindings,a=r.length,o,l=e.length,c=this.nCachedObjects_;for(let h=0,d=arguments.length;h!==d;++h){let u=arguments[h],f=u.uuid,p=t[f];if(p===void 0){p=l++,t[f]=p,e.push(u);for(let _=0,g=a;_!==g;++_)r[_].push(new Ct(u,n[_],s[_]))}else if(p<c){o=e[p];let _=--c,g=e[_];t[g.uuid]=p,e[p]=g,t[f]=_,e[_]=u;for(let m=0,y=a;m!==y;++m){let S=r[m],x=S[_],b=S[p];S[p]=x,b===void 0&&(b=new Ct(u,n[m],s[m])),S[_]=b}}else e[p]!==o&&et("AnimationObjectGroup: Different objects with the same UUID detected. Clean the caches or recreate your infrastructure when reloading scenes.")}this.nCachedObjects_=c}remove(){let e=this._objects,t=this._indicesByUUID,n=this._bindings,s=n.length,r=this.nCachedObjects_;for(let a=0,o=arguments.length;a!==o;++a){let l=arguments[a],c=l.uuid,h=t[c];if(h!==void 0&&h>=r){let d=r++,u=e[d];t[u.uuid]=h,e[h]=u,t[c]=d,e[d]=l;for(let f=0,p=s;f!==p;++f){let _=n[f],g=_[d],m=_[h];_[h]=g,_[d]=m}}}this.nCachedObjects_=r}uncache(){let e=this._objects,t=this._indicesByUUID,n=this._bindings,s=n.length,r=this.nCachedObjects_,a=e.length;for(let o=0,l=arguments.length;o!==l;++o){let c=arguments[o],h=c.uuid,d=t[h];if(d!==void 0)if(delete t[h],d<r){let u=--r,f=e[u],p=--a,_=e[p];d!==u&&(t[f.uuid]=d),e[d]=f,u!==p&&(t[_.uuid]=u),e[u]=_,e.pop();for(let g=0,m=s;g!==m;++g){let y=n[g],S=y[u],x=y[p];y[d]=S,y[u]=x,y.pop()}}else{let u=--a,f=e[u];d!==u&&(t[f.uuid]=d),e[d]=f,e.pop();for(let p=0,_=s;p!==_;++p){let g=n[p];g[d]=g[u],g.pop()}}}this.nCachedObjects_=r}subscribe_(e,t){let n=this._bindingsIndicesByPath,s=n[e],r=this._bindings;if(s!==void 0)return r[s];let a=this._paths,o=this._parsedPaths,l=this._objects,c=l.length,h=this.nCachedObjects_,d=new Array(c);s=r.length,n[e]=s,a.push(e),o.push(t),r.push(d);for(let u=h,f=l.length;u!==f;++u){let p=l[u];d[u]=new Ct(p,e,t)}return d}unsubscribe_(e){let t=this._bindingsIndicesByPath,n=t[e];if(n!==void 0){let s=this._paths,r=this._parsedPaths,a=this._bindings,o=a.length-1,l=a[o],c=s[o];t[c]=n,a[n]=l,a.pop(),r[n]=r[o],r.pop(),s[n]=s[o],s.pop()}}},wl=class{constructor(e,t,n=null,s=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=n,this.blendMode=s;let r=t.tracks,a=r.length,o=new Array(a),l={endingStart:ms,endingEnd:ms};for(let c=0;c!==a;++c){let h=r[c].createInterpolant(null);o[c]=h,h.settings=l}this._interpolantSettings=l,this._interpolants=o,this._propertyBindings=new Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._restoreTimeScale=null,this._weightInterpolant=null,this.loop=Af,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,n=!1){if(e.fadeOut(t),this.fadeIn(t),n===!0){let s=this._clip.duration,r=e._clip.duration,a=r/s,o=s/r;e._restoreTimeScale=e.timeScale,this._restoreTimeScale=this.timeScale,e.warp(1,a,t),this.warp(o,1,t)}return this}crossFadeTo(e,t,n=!1){return e.crossFadeFrom(this,t,n)}stopFading(){let e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,n){let s=this._mixer,r=s.time,a=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=s._lendControlInterpolant(),this._timeScaleInterpolant=o);let l=o.parameterPositions,c=o.sampleValues;return l[0]=r,l[1]=r+n,c[0]=e/a,c[1]=t/a,this}stopWarping(){let e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this._restoreTimeScale=null,this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,n,s){if(!this.enabled){this._updateWeight(e);return}let r=this._startTime;if(r!==null){let l=(e-r)*n;l<0||n===0?t=0:(this._startTime=null,t=n*l)}t*=this._updateTimeScale(e);let a=this._updateTime(t),o=this._updateWeight(e);if(o>0){let l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case Vu:for(let h=0,d=l.length;h!==d;++h)l[h].evaluate(a),c[h].accumulateAdditive(o);break;case cc:default:for(let h=0,d=l.length;h!==d;++h)l[h].evaluate(a),c[h].accumulate(s,o)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;let n=this._weightInterpolant;if(n!==null){let s=n.evaluate(e)[0];t*=s,e>n.parameterPositions[1]&&(this.stopFading(),s===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let s=n.evaluate(e)[0];t*=s,e>n.parameterPositions[1]&&(t===0?this.paused=!0:(this._restoreTimeScale!==null&&(t=this._restoreTimeScale),this.timeScale=t),this.stopWarping())}}return this._effectiveTimeScale=t,t}_updateTime(e){let t=this._clip.duration,n=this.loop,s=this.time+e,r=this._loopCount,a=n===Ef;if(e===0)return r===-1?s:a&&(r&1)===1?t-s:s;if(n===Tf){r===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(s>=t)s=t;else if(s<0)s=0;else{this.time=s;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(r===-1&&(e>=0?(r=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),s>=t||s<0){let o=Math.floor(s/t);s-=t*o,r+=Math.abs(o);let l=this.repetitions-r;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,s=e>0?t:0,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(l===1){let c=e<0;this._setEndings(c,!c,a)}else this._setEndings(!1,!1,a);this._loopCount=r,this.time=s,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this._loopCount=r,this.time=s;if(a&&(r&1)===1)return t-s}return s}_setEndings(e,t,n){let s=this._interpolantSettings;n?(s.endingStart=gs,s.endingEnd=gs):(e?s.endingStart=this.zeroSlopeAtStart?gs:ms:s.endingStart=Jr,t?s.endingEnd=this.zeroSlopeAtEnd?gs:ms:s.endingEnd=Jr)}_scheduleFading(e,t,n){let s=this._mixer,r=s.time,a=this._weightInterpolant;a===null&&(a=s._lendControlInterpolant(),this._weightInterpolant=a);let o=a.parameterPositions,l=a.sampleValues;return o[0]=r,l[0]=t,o[1]=r+e,l[1]=n,this}},Bx=new Float32Array(1),Yh=class extends zn{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}_bindAction(e,t){let n=e._localRoot||this._root,s=e._clip.tracks,r=s.length,a=e._propertyBindings,o=e._interpolants,l=n.uuid,c=this._bindingsByRootAndName,h=c[l];h===void 0&&(h={},c[l]=h);for(let d=0;d!==r;++d){let u=s[d],f=u.name,p=h[f];if(p!==void 0)++p.referenceCount,a[d]=p;else{if(p=a[d],p!==void 0){p._cacheIndex===null&&(++p.referenceCount,this._addInactiveBinding(p,l,f));continue}let _=t&&t._propertyBindings[d].binding.parsedPath;p=new bl(Ct.create(n,f,_),u.ValueTypeName,u.getValueSize()),++p.referenceCount,this._addInactiveBinding(p,l,f),a[d]=p}o[d].resultBuffer=p.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){let n=(e._localRoot||this._root).uuid,s=e._clip.uuid,r=this._actionsByClip[s];this._bindAction(e,r&&r.knownActions[0]),this._addInactiveAction(e,s,n)}let t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){let r=t[n];r.useCount++===0&&(this._lendBinding(r),r.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){let t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){let r=t[n];--r.useCount===0&&(r.restoreOriginalState(),this._takeBackBinding(r))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){let t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,n){let s=this._actions,r=this._actionsByClip,a=r[t];if(a===void 0)a={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,r[t]=a;else{let o=a.knownActions;e._byClipCacheIndex=o.length,o.push(e)}e._cacheIndex=s.length,s.push(e),a.actionByRoot[n]=e}_removeInactiveAction(e){let t=this._actions,n=t[t.length-1],s=e._cacheIndex;n._cacheIndex=s,t[s]=n,t.pop(),e._cacheIndex=null;let r=e._clip.uuid,a=this._actionsByClip,o=a[r],l=o.knownActions,c=l[l.length-1],h=e._byClipCacheIndex;c._byClipCacheIndex=h,l[h]=c,l.pop(),e._byClipCacheIndex=null;let d=o.actionByRoot,u=(e._localRoot||this._root).uuid;delete d[u],l.length===0&&delete a[r],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){let t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){let r=t[n];--r.referenceCount===0&&this._removeInactiveBinding(r)}}_lendAction(e){let t=this._actions,n=e._cacheIndex,s=this._nActiveActions++,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_takeBackAction(e){let t=this._actions,n=e._cacheIndex,s=--this._nActiveActions,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_addInactiveBinding(e,t,n){let s=this._bindingsByRootAndName,r=this._bindings,a=s[t];a===void 0&&(a={},s[t]=a),a[n]=e,e._cacheIndex=r.length,r.push(e)}_removeInactiveBinding(e){let t=this._bindings,n=e.binding,s=n.rootNode.uuid,r=n.path,a=this._bindingsByRootAndName,o=a[s],l=t[t.length-1],c=e._cacheIndex;l._cacheIndex=c,t[c]=l,t.pop(),delete o[r],Object.keys(o).length===0&&delete a[s]}_lendBinding(e){let t=this._bindings,n=e._cacheIndex,s=this._nActiveBindings++,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_takeBackBinding(e){let t=this._bindings,n=e._cacheIndex,s=--this._nActiveBindings,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_lendControlInterpolant(){let e=this._controlInterpolants,t=this._nActiveControlInterpolants++,n=e[t];return n===void 0&&(n=new xa(new Float32Array(2),new Float32Array(2),1,Bx),n.__cacheIndex=t,e[t]=n),n}_takeBackControlInterpolant(e){let t=this._controlInterpolants,n=e.__cacheIndex,s=--this._nActiveControlInterpolants,r=t[s];e.__cacheIndex=s,t[s]=e,r.__cacheIndex=n,t[n]=r}clipAction(e,t,n){let s=t||this._root,r=s.uuid,a=typeof e=="string"?As.findByName(s,e):e,o=a!==null?a.uuid:e,l=this._actionsByClip[o],c=null;if(n===void 0&&(a!==null?n=a.blendMode:n=cc),l!==void 0){let d=l.actionByRoot[r];if(d!==void 0&&d.blendMode===n)return d;c=l.knownActions[0],a===null&&(a=c._clip)}if(a===null)return null;let h=new wl(this,a,t,n);return this._bindAction(h,c),this._addInactiveAction(h,o,r),h}existingAction(e,t){let n=t||this._root,s=n.uuid,r=typeof e=="string"?As.findByName(n,e):e,a=r?r.uuid:e,o=this._actionsByClip[a];return o!==void 0&&o.actionByRoot[s]||null}stopAllAction(){let e=this._actions,t=this._nActiveActions;for(let n=t-1;n>=0;--n)e[n].stop();return this}update(e){e*=this.timeScale;let t=this._actions,n=this._nActiveActions,s=this.time+=e,r=Math.sign(e),a=this._accuIndex^=1;for(let c=0;c!==n;++c)t[c]._update(s,e,r,a);let o=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)o[c].apply(a);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){let t=this._actions,n=e.uuid,s=this._actionsByClip,r=s[n];if(r!==void 0){let a=r.knownActions;for(let o=0,l=a.length;o!==l;++o){let c=a[o];this._deactivateAction(c);let h=c._cacheIndex,d=t[t.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,d._cacheIndex=h,t[h]=d,t.pop(),this._removeInactiveBindingsForAction(c)}delete s[n]}}uncacheRoot(e){let t=e.uuid,n=this._actionsByClip;for(let a in n){let o=n[a].actionByRoot,l=o[t];l!==void 0&&(this._deactivateAction(l),this._removeInactiveAction(l))}let s=this._bindingsByRootAndName,r=s[t];if(r!==void 0)for(let a in r){let o=r[a];o.restoreOriginalState(),this._removeInactiveBinding(o)}}uncacheAction(e,t){let n=this.existingAction(e,t);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}},Zh=class extends ea{constructor(e=1,t=1,n=1,s={}){super(e,t,s),this.isRenderTarget3D=!0,this.depth=n;for(let r=0;r<this.textures.length;r++){let a=new Js(null,e,t,n);a.isRenderTargetTexture=!0,a.renderTarget=this,this.textures[r]=a}this._setTextureOptions(s)}},Jh=class i{constructor(e){this.value=e}clone(){return new i(this.value.clone===void 0?this.value:this.value.clone())}},zx=0,$h=class extends zn{constructor(){super(),this.isUniformsGroup=!0,Object.defineProperty(this,"id",{value:zx++}),this.name="",this.usage=dc,this.uniforms=[]}add(e){return this.uniforms.push(e),this}remove(e){let t=this.uniforms.indexOf(e);return t!==-1&&this.uniforms.splice(t,1),this}setName(e){return this.name=e,this}setUsage(e){return this.usage=e,this}dispose(){this.dispatchEvent({type:"dispose"})}copy(e){this.name=e.name,this.usage=e.usage;let t=e.uniforms;this.uniforms.length=0;for(let n=0,s=t.length;n<s;n++){let r=Array.isArray(t[n])?t[n]:[t[n]];for(let a=0;a<r.length;a++)this.uniforms.push(r[a].clone())}return this}clone(){return new this.constructor().copy(this)}},Kh=class extends js{constructor(e,t,n=1){super(e,t),this.isInstancedInterleavedBuffer=!0,this.meshPerAttribute=n}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}clone(e){let t=super.clone(e);return t.meshPerAttribute=this.meshPerAttribute,t}toJSON(e){let t=super.toJSON(e);return t.isInstancedInterleavedBuffer=!0,t.meshPerAttribute=this.meshPerAttribute,t}},jh=class{constructor(e,t,n,s,r,a=!1){this.isGLBufferAttribute=!0,this.name="",this.buffer=e,this.type=t,this.itemSize=n,this.elementSize=s,this.count=r,this.normalized=a,this.version=0}set needsUpdate(e){e===!0&&this.version++}setBuffer(e){return this.buffer=e,this}setType(e,t){return this.type=e,this.elementSize=t,this}setItemSize(e){return this.itemSize=e,this}setCount(e){return this.count=e,this}},Pm=new rt,Qh=class{constructor(e,t,n=0,s=1/0){this.ray=new Gi(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new $s,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):et("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Pm.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Pm),this}intersectObject(e,t=!0,n=[]){return jd(e,this,n,t),n.sort(Im),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)jd(e[s],this,n,t);return n.sort(Im),n}};function Im(i,e){return i.distance-e.distance}function jd(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)jd(r[a],e,t,!0)}}var eu=class{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1,Oe("Clock: This module has been deprecated. Please use THREE.Timer instead.")}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let t=performance.now();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}},tu=class{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=st(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(st(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}},nu=class{constructor(e=1,t=0,n=0){this.radius=e,this.theta=t,this.y=n}set(e,t,n){return this.radius=e,this.theta=t,this.y=n,this}copy(e){return this.radius=e.radius,this.theta=e.theta,this.y=e.y,this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+n*n),this.theta=Math.atan2(e,n),this.y=t,this}clone(){return new this.constructor().copy(this)}},iu=class i{static{i.prototype.isMatrix2=!0}constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}},Lm=new we,Tl=class{constructor(e=new we(1/0,1/0),t=new we(-1/0,-1/0)){this.isBox2=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Lm.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=1/0,this.max.x=this.max.y=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y}getCenter(e){return this.isEmpty()?e.set(0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Lm).distanceTo(e)}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},Dm=new L,lh=new L,Hr=new L,Wr=new L,Bd=new L,kx=new L,Vx=new L,su=class{constructor(e=new L,t=new L){this.start=e,this.end=t}set(e,t){return this.start.copy(e),this.end.copy(t),this}copy(e){return this.start.copy(e.start),this.end.copy(e.end),this}getCenter(e){return e.addVectors(this.start,this.end).multiplyScalar(.5)}delta(e){return e.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(e,t){return this.delta(t).multiplyScalar(e).add(this.start)}closestPointToPointParameter(e,t){Dm.subVectors(e,this.start),lh.subVectors(this.end,this.start);let n=lh.dot(lh);if(n===0)return 0;let r=lh.dot(Dm)/n;return t&&(r=st(r,0,1)),r}closestPointToPoint(e,t,n){let s=this.closestPointToPointParameter(e,t);return this.delta(n).multiplyScalar(s).add(this.start)}distanceSqToLine3(e,t=kx,n=Vx){let s=10000000000000001e-32,r,a,o=this.start,l=e.start,c=this.end,h=e.end;Hr.subVectors(c,o),Wr.subVectors(h,l),Bd.subVectors(o,l);let d=Hr.dot(Hr),u=Wr.dot(Wr),f=Wr.dot(Bd);if(d<=s&&u<=s)return t.copy(o),n.copy(l),t.sub(n),t.dot(t);if(d<=s)r=0,a=f/u,a=st(a,0,1);else{let p=Hr.dot(Bd);if(u<=s)a=0,r=st(-p/d,0,1);else{let _=Hr.dot(Wr),g=d*u-_*_;g!==0?r=st((_*f-p*u)/g,0,1):r=0,a=(_*r+f)/u,a<0?(a=0,r=st(-p/d,0,1)):a>1&&(a=1,r=st((_-p)/d,0,1))}}return t.copy(o).addScaledVector(Hr,r),n.copy(l).addScaledVector(Wr,a),t.distanceToSquared(n)}applyMatrix4(e){return this.start.applyMatrix4(e),this.end.applyMatrix4(e),this}equals(e){return e.start.equals(this.start)&&e.end.equals(this.end)}clone(){return new this.constructor().copy(this)}},Nm=new L,ru=class extends wt{constructor(e,t){super(),this.light=e,this.matrixAutoUpdate=!1,this.color=t,this.type="SpotLightHelper";let n=new at,s=[0,0,0,0,0,1,0,0,0,1,0,1,0,0,0,-1,0,1,0,0,0,0,1,1,0,0,0,0,-1,1];for(let a=0,o=1,l=32;a<l;a++,o++){let c=a/l*Math.PI*2,h=o/l*Math.PI*2;s.push(Math.cos(c),Math.sin(c),1,Math.cos(h),Math.sin(h),1)}n.setAttribute("position",new Ge(s,3));let r=new on({fog:!1,toneMapped:!1});this.cone=new Yn(n,r),this.add(this.cone),this.update()}dispose(){super.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}update(){this.light.updateWorldMatrix(!0,!1),this.light.target.updateWorldMatrix(!0,!1),this.parent?(this.parent.updateWorldMatrix(!0),this.matrix.copy(this.parent.matrixWorld).invert().multiply(this.light.matrixWorld)):this.matrix.copy(this.light.matrixWorld),this.matrixWorldNeedsUpdate=!0;let e=this.light.distance?this.light.distance:1e3,t=e*Math.tan(this.light.angle);this.cone.scale.set(t,t,e),Nm.setFromMatrixPosition(this.light.target.matrixWorld),this.cone.lookAt(Nm),this.color!==void 0?this.cone.material.color.set(this.color):this.cone.material.color.copy(this.light.color)}},ps=new L,ch=new rt,zd=new rt,au=class extends Yn{constructor(e){let t=J0(e),n=new at,s=[],r=[];for(let c=0;c<t.length;c++){let h=t[c];h.parent&&h.parent.isBone&&(s.push(0,0,0),s.push(0,0,0),r.push(0,0,0),r.push(0,0,0))}n.setAttribute("position",new Ge(s,3)),n.setAttribute("color",new Ge(r,3));let a=new on({vertexColors:!0,depthTest:!1,depthWrite:!1,toneMapped:!1,transparent:!0});super(n,a),this.isSkeletonHelper=!0,this.type="SkeletonHelper",this.root=e,this.bones=t,this.matrix=e.matrixWorld,this.matrixAutoUpdate=!1;let o=new qe(255),l=new qe(65280);this.setColors(o,l)}updateMatrixWorld(e){let t=this.bones,n=this.geometry,s=n.getAttribute("position");zd.copy(this.root.matrixWorld).invert();for(let r=0,a=0;r<t.length;r++){let o=t[r];o.parent&&o.parent.isBone&&(ch.multiplyMatrices(zd,o.matrixWorld),ps.setFromMatrixPosition(ch),s.setXYZ(a,ps.x,ps.y,ps.z),ch.multiplyMatrices(zd,o.parent.matrixWorld),ps.setFromMatrixPosition(ch),s.setXYZ(a+1,ps.x,ps.y,ps.z),a+=2)}n.getAttribute("position").needsUpdate=!0,super.updateMatrixWorld(e)}setColors(e,t){let s=this.geometry.getAttribute("color");for(let r=0;r<s.count;r+=2)s.setXYZ(r,e.r,e.g,e.b),s.setXYZ(r+1,t.r,t.g,t.b);return s.needsUpdate=!0,this}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}};function J0(i){let e=[];i.isBone===!0&&e.push(i);for(let t=0;t<i.children.length;t++)e.push(...J0(i.children[t]));return e}var ou=class extends Tt{constructor(e,t,n){let s=new Yi(t,4,2),r=new Vt({wireframe:!0,fog:!1,toneMapped:!1});super(s,r),this.light=e,this.color=n,this.type="PointLightHelper",this.matrix=this.light.matrixWorld,this.matrixAutoUpdate=!1,this.update()}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}update(){this.matrixWorldNeedsUpdate=!0,this.light.updateWorldMatrix(!0,!1),this.color!==void 0?this.material.color.set(this.color):this.material.color.copy(this.light.color)}},Gx=new L,Um=new qe,Fm=new qe,lu=class extends wt{constructor(e,t,n){super(),this.light=e,this.matrix=e.matrixWorld,this.matrixAutoUpdate=!1,this.color=n,this.type="HemisphereLightHelper";let s=new pa(t);s.rotateY(Math.PI*.5),this.material=new Vt({wireframe:!0,fog:!1,toneMapped:!1}),this.color===void 0&&(this.material.vertexColors=!0);let r=s.getAttribute("position"),a=new Float32Array(r.count*3);s.setAttribute("color",new bt(a,3)),this.add(new Tt(s,this.material)),this.update()}dispose(){super.dispose(),this.children[0].geometry.dispose(),this.children[0].material.dispose()}update(){let e=this.children[0];if(this.color!==void 0)this.material.color.set(this.color);else{let t=e.geometry.getAttribute("color");Um.copy(this.light.color),Fm.copy(this.light.groundColor);for(let n=0,s=t.count;n<s;n++){let r=n<s/2?Um:Fm;t.setXYZ(n,r.r,r.g,r.b)}t.needsUpdate=!0}this.matrixWorldNeedsUpdate=!0,this.light.updateWorldMatrix(!0,!1),e.lookAt(Gx.setFromMatrixPosition(this.light.matrixWorld).negate())}},cu=class extends Yn{constructor(e=10,t=10,n=4473924,s=8947848){n=new qe(n),s=new qe(s);let r=t/2,a=e/t,o=e/2,l=[],c=[];for(let u=0,f=0,p=-o;u<=t;u++,p+=a){l.push(-o,0,p,o,0,p),l.push(p,0,-o,p,0,o);let _=u===r?n:s;_.toArray(c,f),f+=3,_.toArray(c,f),f+=3,_.toArray(c,f),f+=3,_.toArray(c,f),f+=3}let h=new at;h.setAttribute("position",new Ge(l,3)),h.setAttribute("color",new Ge(c,3));let d=new on({vertexColors:!0,toneMapped:!1});super(h,d),this.type="GridHelper"}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},hu=class extends Yn{constructor(e=10,t=16,n=8,s=64,r=4473924,a=8947848){r=new qe(r),a=new qe(a);let o=[],l=[];if(t>1)for(let d=0;d<t;d++){let u=d/t*(Math.PI*2),f=Math.sin(u)*e,p=Math.cos(u)*e;o.push(0,0,0),o.push(f,0,p);let _=d&1?r:a;l.push(_.r,_.g,_.b),l.push(_.r,_.g,_.b)}for(let d=0;d<n;d++){let u=d&1?r:a,f=e-e/n*d;for(let p=0;p<s;p++){let _=p/s*(Math.PI*2),g=Math.sin(_)*f,m=Math.cos(_)*f;o.push(g,0,m),l.push(u.r,u.g,u.b),_=(p+1)/s*(Math.PI*2),g=Math.sin(_)*f,m=Math.cos(_)*f,o.push(g,0,m),l.push(u.r,u.g,u.b)}}let c=new at;c.setAttribute("position",new Ge(o,3)),c.setAttribute("color",new Ge(l,3));let h=new on({vertexColors:!0,toneMapped:!1});super(c,h),this.type="PolarGridHelper"}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},Om=new L,hh=new L,Bm=new L,uu=class extends wt{constructor(e,t,n){super(),this.light=e,this.matrix=e.matrixWorld,this.matrixAutoUpdate=!1,this.color=n,this.type="DirectionalLightHelper",t===void 0&&(t=1);let s=new at;s.setAttribute("position",new Ge([-t,t,0,t,t,0,t,-t,0,-t,-t,0,-t,t,0],3));let r=new on({fog:!1,toneMapped:!1});this.lightPlane=new fi(s,r),this.add(this.lightPlane),s=new at,s.setAttribute("position",new Ge([0,0,0,0,0,1],3)),this.targetLine=new fi(s,r),this.add(this.targetLine),this.update()}dispose(){super.dispose(),this.lightPlane.geometry.dispose(),this.lightPlane.material.dispose(),this.targetLine.geometry.dispose(),this.targetLine.material.dispose()}update(){this.matrixWorldNeedsUpdate=!0,this.light.updateWorldMatrix(!0,!1),this.light.target.updateWorldMatrix(!0,!1),Om.setFromMatrixPosition(this.light.matrixWorld),hh.setFromMatrixPosition(this.light.target.matrixWorld),Bm.subVectors(hh,Om),this.lightPlane.lookAt(hh),this.color!==void 0?(this.lightPlane.material.color.set(this.color),this.targetLine.material.color.set(this.color)):(this.lightPlane.material.color.copy(this.light.color),this.targetLine.material.color.copy(this.light.color)),this.targetLine.lookAt(hh),this.targetLine.scale.z=Bm.length()}},uh=new L,Ot=new hr,du=class extends Yn{constructor(e){let t=new at,n=new on({color:16777215,vertexColors:!0,toneMapped:!1}),s=[],r=[],a={};o("n1","n2"),o("n2","n4"),o("n4","n3"),o("n3","n1"),o("f1","f2"),o("f2","f4"),o("f4","f3"),o("f3","f1"),o("n1","f1"),o("n2","f2"),o("n3","f3"),o("n4","f4"),o("p","n1"),o("p","n2"),o("p","n3"),o("p","n4"),o("u1","u2"),o("u2","u3"),o("u3","u1"),o("c","t"),o("p","c"),o("cn1","cn2"),o("cn3","cn4"),o("cf1","cf2"),o("cf3","cf4");function o(p,_){l(p),l(_)}function l(p){s.push(0,0,0),r.push(0,0,0),a[p]===void 0&&(a[p]=[]),a[p].push(s.length/3-1)}t.setAttribute("position",new Ge(s,3)),t.setAttribute("color",new Ge(r,3)),super(t,n),this.type="CameraHelper",this.camera=e,this.camera.updateProjectionMatrix&&this.camera.updateProjectionMatrix(),this.matrix=e.matrixWorld,this.matrixAutoUpdate=!1,this.pointMap=a,this.update();let c=new qe(16755200),h=new qe(16711680),d=new qe(43775),u=new qe(16777215),f=new qe(3355443);this.setColors(c,h,d,u,f)}setColors(e,t,n,s,r){let o=this.geometry.getAttribute("color");return o.setXYZ(0,e.r,e.g,e.b),o.setXYZ(1,e.r,e.g,e.b),o.setXYZ(2,e.r,e.g,e.b),o.setXYZ(3,e.r,e.g,e.b),o.setXYZ(4,e.r,e.g,e.b),o.setXYZ(5,e.r,e.g,e.b),o.setXYZ(6,e.r,e.g,e.b),o.setXYZ(7,e.r,e.g,e.b),o.setXYZ(8,e.r,e.g,e.b),o.setXYZ(9,e.r,e.g,e.b),o.setXYZ(10,e.r,e.g,e.b),o.setXYZ(11,e.r,e.g,e.b),o.setXYZ(12,e.r,e.g,e.b),o.setXYZ(13,e.r,e.g,e.b),o.setXYZ(14,e.r,e.g,e.b),o.setXYZ(15,e.r,e.g,e.b),o.setXYZ(16,e.r,e.g,e.b),o.setXYZ(17,e.r,e.g,e.b),o.setXYZ(18,e.r,e.g,e.b),o.setXYZ(19,e.r,e.g,e.b),o.setXYZ(20,e.r,e.g,e.b),o.setXYZ(21,e.r,e.g,e.b),o.setXYZ(22,e.r,e.g,e.b),o.setXYZ(23,e.r,e.g,e.b),o.setXYZ(24,t.r,t.g,t.b),o.setXYZ(25,t.r,t.g,t.b),o.setXYZ(26,t.r,t.g,t.b),o.setXYZ(27,t.r,t.g,t.b),o.setXYZ(28,t.r,t.g,t.b),o.setXYZ(29,t.r,t.g,t.b),o.setXYZ(30,t.r,t.g,t.b),o.setXYZ(31,t.r,t.g,t.b),o.setXYZ(32,n.r,n.g,n.b),o.setXYZ(33,n.r,n.g,n.b),o.setXYZ(34,n.r,n.g,n.b),o.setXYZ(35,n.r,n.g,n.b),o.setXYZ(36,n.r,n.g,n.b),o.setXYZ(37,n.r,n.g,n.b),o.setXYZ(38,s.r,s.g,s.b),o.setXYZ(39,s.r,s.g,s.b),o.setXYZ(40,r.r,r.g,r.b),o.setXYZ(41,r.r,r.g,r.b),o.setXYZ(42,r.r,r.g,r.b),o.setXYZ(43,r.r,r.g,r.b),o.setXYZ(44,r.r,r.g,r.b),o.setXYZ(45,r.r,r.g,r.b),o.setXYZ(46,r.r,r.g,r.b),o.setXYZ(47,r.r,r.g,r.b),o.setXYZ(48,r.r,r.g,r.b),o.setXYZ(49,r.r,r.g,r.b),o.needsUpdate=!0,this}update(){let e=this.geometry,t=this.pointMap,n=1,s=1,r,a;if(Ot.projectionMatrixInverse.copy(this.camera.projectionMatrixInverse),this.camera.reversedDepth===!0)r=1,a=0;else if(this.camera.coordinateSystem===On)r=-1,a=1;else if(this.camera.coordinateSystem===xs)r=0,a=1;else throw new Error("THREE.CameraHelper.update(): Invalid coordinate system: "+this.camera.coordinateSystem);Wt("c",t,e,Ot,0,0,r),Wt("t",t,e,Ot,0,0,a),Wt("n1",t,e,Ot,-n,-s,r),Wt("n2",t,e,Ot,n,-s,r),Wt("n3",t,e,Ot,-n,s,r),Wt("n4",t,e,Ot,n,s,r),Wt("f1",t,e,Ot,-n,-s,a),Wt("f2",t,e,Ot,n,-s,a),Wt("f3",t,e,Ot,-n,s,a),Wt("f4",t,e,Ot,n,s,a),Wt("u1",t,e,Ot,n*.7,s*1.1,r),Wt("u2",t,e,Ot,-n*.7,s*1.1,r),Wt("u3",t,e,Ot,0,s*2,r),Wt("cf1",t,e,Ot,-n,0,a),Wt("cf2",t,e,Ot,n,0,a),Wt("cf3",t,e,Ot,0,-s,a),Wt("cf4",t,e,Ot,0,s,a),Wt("cn1",t,e,Ot,-n,0,r),Wt("cn2",t,e,Ot,n,0,r),Wt("cn3",t,e,Ot,0,-s,r),Wt("cn4",t,e,Ot,0,s,r),e.getAttribute("position").needsUpdate=!0}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}};function Wt(i,e,t,n,s,r,a){uh.set(s,r,a).unproject(n);let o=e[i];if(o!==void 0){let l=t.getAttribute("position");for(let c=0,h=o.length;c<h;c++)l.setXYZ(o[c],uh.x,uh.y,uh.z)}}var dh=new en,fu=class extends Yn{constructor(e,t=16776960){let n=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),s=new Float32Array(24),r=new at;r.setIndex(new bt(n,1)),r.setAttribute("position",new bt(s,3)),super(r,new on({color:t,toneMapped:!1})),this.object=e,this.type="BoxHelper",this.matrixAutoUpdate=!1,this.update()}update(){if(this.object!==void 0&&dh.setFromObject(this.object),dh.isEmpty())return;let e=dh.min,t=dh.max,n=this.geometry.attributes.position,s=n.array;s[0]=t.x,s[1]=t.y,s[2]=t.z,s[3]=e.x,s[4]=t.y,s[5]=t.z,s[6]=e.x,s[7]=e.y,s[8]=t.z,s[9]=t.x,s[10]=e.y,s[11]=t.z,s[12]=t.x,s[13]=t.y,s[14]=e.z,s[15]=e.x,s[16]=t.y,s[17]=e.z,s[18]=e.x,s[19]=e.y,s[20]=e.z,s[21]=t.x,s[22]=e.y,s[23]=e.z,n.needsUpdate=!0,this.geometry.computeBoundingSphere()}setFromObject(e){return this.object=e,this.update(),this}copy(e,t){return super.copy(e,t),this.object=e.object,this}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},pu=class extends Yn{constructor(e,t=16776960){let n=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),s=[1,1,1,-1,1,1,-1,-1,1,1,-1,1,1,1,-1,-1,1,-1,-1,-1,-1,1,-1,-1],r=new at;r.setIndex(new bt(n,1)),r.setAttribute("position",new Ge(s,3)),super(r,new on({color:t,toneMapped:!1})),this.box=e,this.type="Box3Helper",this.geometry.computeBoundingSphere()}updateMatrixWorld(e){let t=this.box;t.isEmpty()||(t.getCenter(this.position),t.getSize(this.scale),this.scale.multiplyScalar(.5),super.updateMatrixWorld(e))}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},mu=class extends fi{constructor(e,t=1,n=16776960){let s=n,r=[1,-1,0,-1,1,0,-1,-1,0,1,1,0,-1,1,0,-1,-1,0,1,-1,0,1,1,0],a=new at;a.setAttribute("position",new Ge(r,3)),a.computeBoundingSphere(),super(a,new on({color:s,toneMapped:!1})),this.type="PlaneHelper",this.plane=e,this.size=t;let o=[1,1,0,-1,1,0,-1,-1,0,1,1,0,-1,-1,0,1,-1,0],l=new at;l.setAttribute("position",new Ge(o,3)),l.computeBoundingSphere(),this.add(new Tt(l,new Vt({color:s,opacity:.2,transparent:!0,depthWrite:!1,toneMapped:!1})))}updateMatrixWorld(e){this.position.set(0,0,0),this.scale.set(.5*this.size,.5*this.size,1),this.lookAt(this.plane.normal),this.translateZ(-this.plane.constant),super.updateMatrixWorld(e)}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose(),this.children[0].geometry.dispose(),this.children[0].material.dispose()}},zm=new L,fh,kd,gu=class extends wt{constructor(e=new L(0,0,1),t=new L(0,0,0),n=1,s=16776960,r=n*.2,a=r*.2){super(),this.type="ArrowHelper",fh===void 0&&(fh=new at,fh.setAttribute("position",new Ge([0,0,0,0,1,0],3)),kd=new oa(.5,1,5,1),kd.translate(0,-.5,0)),this.position.copy(t),this.line=new fi(fh,new on({color:s,toneMapped:!1})),this.line.matrixAutoUpdate=!1,this.add(this.line),this.cone=new Tt(kd,new Vt({color:s,toneMapped:!1})),this.cone.matrixAutoUpdate=!1,this.add(this.cone),this.setDirection(e),this.setLength(n,r,a)}setDirection(e){if(e.y>.99999)this.quaternion.set(0,0,0,1);else if(e.y<-.99999)this.quaternion.set(1,0,0,0);else{zm.set(e.z,0,-e.x).normalize();let t=Math.acos(e.y);this.quaternion.setFromAxisAngle(zm,t)}}setLength(e,t=e*.2,n=t*.2){this.line.scale.set(1,Math.max(1e-4,e-t),1),this.line.updateMatrix(),this.cone.scale.set(n,t,n),this.cone.position.y=e,this.cone.updateMatrix()}setColor(e){this.line.material.color.set(e),this.cone.material.color.set(e)}copy(e){return super.copy(e,!1),this.line.copy(e.line),this.cone.copy(e.cone),this}dispose(){super.dispose(),this.line.geometry.dispose(),this.line.material.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}},_u=class extends Yn{constructor(e=1){let t=[0,0,0,e,0,0,0,0,0,0,e,0,0,0,0,0,0,e],n=[1,0,0,1,.6,0,0,1,0,.6,1,0,0,0,1,0,.6,1],s=new at;s.setAttribute("position",new Ge(t,3)),s.setAttribute("color",new Ge(n,3));let r=new on({vertexColors:!0,toneMapped:!1});super(s,r),this.type="AxesHelper"}setColors(e,t,n){let s=new qe,r=this.geometry.attributes.color.array;return s.set(e),s.toArray(r,0),s.toArray(r,3),s.set(t),s.toArray(r,6),s.toArray(r,9),s.set(n),s.toArray(r,12),s.toArray(r,15),this.geometry.attributes.color.needsUpdate=!0,this}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},xu=class{constructor(){this.type="ShapePath",this.color=new qe,this.subPaths=[],this.currentPath=null,this.userData={}}moveTo(e,t){return this.currentPath=new bs,this.subPaths.push(this.currentPath),this.currentPath.moveTo(e,t),this}lineTo(e,t){return this.currentPath.lineTo(e,t),this}quadraticCurveTo(e,t,n,s){return this.currentPath.quadraticCurveTo(e,t,n,s),this}bezierCurveTo(e,t,n,s,r,a){return this.currentPath.bezierCurveTo(e,t,n,s,r,a),this}splineThru(e){return this.currentPath.splineThru(e),this}toShapes(){function e(l,c){let h=!1,d=c.length;for(let u=0,f=d-1;u<d;f=u++){let p=c[u],_=c[f];p.y>l.y!=_.y>l.y&&l.x<(_.x-p.x)*(l.y-p.y)/(_.y-p.y)+p.x&&(h=!h)}return h}function t(l,c){let h=c.getCenter(new we);if(e(h,l))return h;let d=h.y,u=[],f=l.length;for(let p=0;p<f;p++){let _=l[p],g=l[(p+1)%f];if(_.y>d!=g.y>d){let m=_.x+(d-_.y)*(g.x-_.x)/(g.y-_.y);u.push(m)}}return u.length>1&&(u.sort((p,_)=>p-_),h.x=(u[0]+u[1])/2),h}let n=this.userData.style&&this.userData.style.fillRule||"nonzero";n!=="nonzero"&&n!=="evenodd"&&(Oe('Fill-rule "'+n+'" is not supported, falling back to "nonzero".'),n="nonzero");let s=n==="nonzero"?(l=>l!==0):(l=>(l&1)!==0),r=[];for(let l of this.subPaths){let c=l.getPoints();if(c.length<3)continue;let h=Bn.area(c);if(h===0)continue;let d=new Tl;for(let u=0;u<c.length;u++)d.expandByPoint(c[u]);r.push({subPath:l,points:c,boundingBox:d,interiorPoint:t(c,d),absArea:Math.abs(h),winding:h<0?-1:1,container:null,exclude:!1,role:null})}r.sort((l,c)=>c.absArea-l.absArea);for(let l=0;l<r.length;l++){let c=r[l],h=0;for(let d=l-1;d>=0;d--){let u=r[d];if(u.boundingBox.containsBox(c.boundingBox)&&e(c.interiorPoint,u.points)){c.container=u.exclude?u.container:u,h=u.winding,c.winding+=h;break}}s(c.winding)===s(h)&&(c.exclude=!0)}for(let l of r)l.exclude||(l.role=l.container===null||l.container.role==="hole"?"outer":"hole");let a=[],o=new Map;for(let l of r){if(l.exclude||l.role!=="outer")continue;let c=new ws;c.curves=l.subPath.curves,a.push(c),o.set(l,c)}for(let l of r){if(l.exclude||l.role!=="hole")continue;let c=o.get(l.container);if(!c)continue;let h=new bs;h.curves=l.subPath.curves,c.holes.push(h)}return a}},vu=class extends zn{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}};function Hx(i,e){let t=i.image&&i.image.width?i.image.width/i.image.height:1;return t>e?(i.repeat.x=1,i.repeat.y=t/e,i.offset.x=0,i.offset.y=(1-i.repeat.y)/2):(i.repeat.x=e/t,i.repeat.y=1,i.offset.x=(1-i.repeat.x)/2,i.offset.y=0),i}function Wx(i,e){let t=i.image&&i.image.width?i.image.width/i.image.height:1;return t>e?(i.repeat.x=e/t,i.repeat.y=1,i.offset.x=(1-i.repeat.x)/2,i.offset.y=0):(i.repeat.x=1,i.repeat.y=t/e,i.offset.x=0,i.offset.y=(1-i.repeat.y)/2),i}function Xx(i){return i.repeat.x=1,i.repeat.y=1,i.offset.x=0,i.offset.y=0,i}function Hu(i,e,t,n){let s=qx(n);switch(t){case zu:return i*e;case Pl:return i*e/s.components*s.byteLength;case Pa:return i*e/s.components*s.byteLength;case ji:return i*e*2/s.components*s.byteLength;case Il:return i*e*2/s.components*s.byteLength;case ku:return i*e*3/s.components*s.byteLength;case _n:return i*e*4/s.components*s.byteLength;case Ll:return i*e*4/s.components*s.byteLength;case Ia:case La:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Da:case Na:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Nl:case Fl:return Math.max(i,16)*Math.max(e,8)/4;case Dl:case Ul:return Math.max(i,8)*Math.max(e,8)/2;case Ol:case Bl:case kl:case Vl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case zl:case Ua:case Gl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Hl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Wl:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Xl:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case ql:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Yl:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Zl:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Jl:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case $l:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Kl:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case jl:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Ql:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case ec:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case tc:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case nc:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case ic:case sc:case rc:return Math.ceil(i/4)*Math.ceil(e/4)*16;case ac:case oc:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Fa:case lc:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function qx(i){switch(i){case Rn:case Uu:return{byteLength:1,components:1};case gr:case Fu:case ii:return{byteLength:2,components:1};case Cl:case Rl:return{byteLength:2,components:4};case Zn:case El:case gn:return{byteLength:4,components:1};case Ou:case Bu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}var yu=class{static contain(e,t){return Hx(e,t)}static cover(e,t){return Wx(e,t)}static fill(e){return Xx(e)}static getByteLength(e,t,n,s){return Hu(e,t,n,s)}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?Oe("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");function _g(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Yx(i){let e=new WeakMap;function t(o,l){let c=o.array,h=o.usage,d=c.byteLength,u=i.createBuffer();i.bindBuffer(l,u),i.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=i.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:d}}function n(o,l,c){let h=l.array,d=l.updateRanges;if(i.bindBuffer(c,o),d.length===0)i.bufferSubData(c,0,h);else{d.sort((f,p)=>f.start-p.start);let u=0;for(let f=1;f<d.length;f++){let p=d[u],_=d[f];_.start<=p.start+p.count+1?p.count=Math.max(p.count,_.start+_.count-p.start):(++u,d[u]=_)}d.length=u+1;for(let f=0,p=d.length;f<p;f++){let _=d[f];i.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(i.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var Zx=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Jx=`#ifdef USE_ALPHAHASH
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
#endif`,$x=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Kx=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,jx=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Qx=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ev=`#ifdef USE_AOMAP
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
#endif`,tv=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,nv=`#ifdef USE_BATCHING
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
#endif`,iv=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,sv=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,rv=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,av=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,ov=`#ifdef USE_IRIDESCENCE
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
#endif`,lv=`#ifdef USE_BUMPMAP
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
#endif`,cv=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,hv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,uv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,dv=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,fv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,pv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,mv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,gv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,_v=`#define PI 3.141592653589793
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
} // validated`,xv=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,vv=`vec3 transformedNormal = objectNormal;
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
#endif`,yv=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Mv=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Sv=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,bv=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,wv="gl_FragColor = linearToOutputTexel( gl_FragColor );",Tv=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Av=`#ifdef USE_ENVMAP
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
#endif`,Ev=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Cv=`#ifdef USE_ENVMAP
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
#endif`,Rv=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Pv=`#ifdef USE_ENVMAP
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
#endif`,Iv=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Lv=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Dv=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Nv=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Uv=`#ifdef USE_GRADIENTMAP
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
}`,Fv=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ov=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Bv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,zv=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,kv=`#ifdef USE_ENVMAP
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
#endif`,Vv=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Gv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Hv=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Wv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Xv=`PhysicalMaterial material;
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
#endif`,qv=`uniform sampler2D dfgLUT;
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
}`,Yv=`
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
#endif`,Zv=`#if defined( RE_IndirectDiffuse )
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
#endif`,Jv=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,$v=`#ifdef USE_LIGHT_PROBES_GRID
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
#endif`,Kv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,jv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Qv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ey=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,ty=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,ny=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,iy=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,sy=`#if defined( USE_POINTS_UV )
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
#endif`,ry=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,ay=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,oy=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,ly=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,cy=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,hy=`#ifdef USE_MORPHTARGETS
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
#endif`,uy=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,dy=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,fy=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,py=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,my=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,gy=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,_y=`#ifdef USE_NORMALMAP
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
#endif`,xy=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,vy=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,yy=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,My=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Sy=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,by=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,wy=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Ty=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Ay=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Ey=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Cy=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Ry=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Py=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Iy=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Ly=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Dy=`float getShadowMask() {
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
}`,Ny=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Uy=`#ifdef USE_SKINNING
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
#endif`,Fy=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Oy=`#ifdef USE_SKINNING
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
#endif`,By=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,zy=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ky=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Vy=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Gy=`#ifdef USE_TRANSMISSION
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
#endif`,Hy=`#ifdef USE_TRANSMISSION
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
#endif`,Wy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Xy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,qy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Yy=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Zy=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Jy=`uniform sampler2D t2D;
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
}`,$y=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ky=`#ifdef ENVMAP_TYPE_CUBE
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
}`,jy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Qy=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,e1=`#include <common>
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
}`,t1=`#if DEPTH_PACKING == 3200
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
}`,n1=`#define DISTANCE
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
}`,i1=`#define DISTANCE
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
}`,s1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,r1=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,a1=`uniform float scale;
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
}`,o1=`uniform vec3 diffuse;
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
}`,l1=`#include <common>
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
}`,c1=`uniform vec3 diffuse;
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
}`,h1=`#define LAMBERT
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
}`,u1=`#define LAMBERT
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
}`,d1=`#define MATCAP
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
}`,f1=`#define MATCAP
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
}`,p1=`#define NORMAL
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
}`,m1=`#define NORMAL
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
}`,g1=`#define PHONG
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
}`,_1=`#define PHONG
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
}`,x1=`#define STANDARD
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
}`,v1=`#define STANDARD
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
}`,y1=`#define TOON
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
}`,M1=`#define TOON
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
}`,S1=`uniform float size;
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
}`,b1=`uniform vec3 diffuse;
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
}`,w1=`#include <common>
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
}`,T1=`uniform vec3 color;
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
}`,A1=`uniform float rotation;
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
}`,E1=`uniform vec3 diffuse;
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
}`,dt={alphahash_fragment:Zx,alphahash_pars_fragment:Jx,alphamap_fragment:$x,alphamap_pars_fragment:Kx,alphatest_fragment:jx,alphatest_pars_fragment:Qx,aomap_fragment:ev,aomap_pars_fragment:tv,batching_pars_vertex:nv,batching_vertex:iv,begin_vertex:sv,beginnormal_vertex:rv,bsdfs:av,iridescence_fragment:ov,bumpmap_pars_fragment:lv,clipping_planes_fragment:cv,clipping_planes_pars_fragment:hv,clipping_planes_pars_vertex:uv,clipping_planes_vertex:dv,color_fragment:fv,color_pars_fragment:pv,color_pars_vertex:mv,color_vertex:gv,common:_v,cube_uv_reflection_fragment:xv,defaultnormal_vertex:vv,displacementmap_pars_vertex:yv,displacementmap_vertex:Mv,emissivemap_fragment:Sv,emissivemap_pars_fragment:bv,colorspace_fragment:wv,colorspace_pars_fragment:Tv,envmap_fragment:Av,envmap_common_pars_fragment:Ev,envmap_pars_fragment:Cv,envmap_pars_vertex:Rv,envmap_physical_pars_fragment:kv,envmap_vertex:Pv,fog_vertex:Iv,fog_pars_vertex:Lv,fog_fragment:Dv,fog_pars_fragment:Nv,gradientmap_pars_fragment:Uv,lightmap_pars_fragment:Fv,lights_lambert_fragment:Ov,lights_lambert_pars_fragment:Bv,lights_pars_begin:zv,lights_toon_fragment:Vv,lights_toon_pars_fragment:Gv,lights_phong_fragment:Hv,lights_phong_pars_fragment:Wv,lights_physical_fragment:Xv,lights_physical_pars_fragment:qv,lights_fragment_begin:Yv,lights_fragment_maps:Zv,lights_fragment_end:Jv,lightprobes_pars_fragment:$v,logdepthbuf_fragment:Kv,logdepthbuf_pars_fragment:jv,logdepthbuf_pars_vertex:Qv,logdepthbuf_vertex:ey,map_fragment:ty,map_pars_fragment:ny,map_particle_fragment:iy,map_particle_pars_fragment:sy,metalnessmap_fragment:ry,metalnessmap_pars_fragment:ay,morphinstance_vertex:oy,morphcolor_vertex:ly,morphnormal_vertex:cy,morphtarget_pars_vertex:hy,morphtarget_vertex:uy,normal_fragment_begin:dy,normal_fragment_maps:fy,normal_pars_fragment:py,normal_pars_vertex:my,normal_vertex:gy,normalmap_pars_fragment:_y,clearcoat_normal_fragment_begin:xy,clearcoat_normal_fragment_maps:vy,clearcoat_pars_fragment:yy,iridescence_pars_fragment:My,opaque_fragment:Sy,packing:by,premultiplied_alpha_fragment:wy,project_vertex:Ty,dithering_fragment:Ay,dithering_pars_fragment:Ey,roughnessmap_fragment:Cy,roughnessmap_pars_fragment:Ry,shadowmap_pars_fragment:Py,shadowmap_pars_vertex:Iy,shadowmap_vertex:Ly,shadowmask_pars_fragment:Dy,skinbase_vertex:Ny,skinning_pars_vertex:Uy,skinning_vertex:Fy,skinnormal_vertex:Oy,specularmap_fragment:By,specularmap_pars_fragment:zy,tonemapping_fragment:ky,tonemapping_pars_fragment:Vy,transmission_fragment:Gy,transmission_pars_fragment:Hy,uv_pars_fragment:Wy,uv_pars_vertex:Xy,uv_vertex:qy,worldpos_vertex:Yy,background_vert:Zy,background_frag:Jy,backgroundCube_vert:$y,backgroundCube_frag:Ky,cube_vert:jy,cube_frag:Qy,depth_vert:e1,depth_frag:t1,distance_vert:n1,distance_frag:i1,equirect_vert:s1,equirect_frag:r1,linedashed_vert:a1,linedashed_frag:o1,meshbasic_vert:l1,meshbasic_frag:c1,meshlambert_vert:h1,meshlambert_frag:u1,meshmatcap_vert:d1,meshmatcap_frag:f1,meshnormal_vert:p1,meshnormal_frag:m1,meshphong_vert:g1,meshphong_frag:_1,meshphysical_vert:x1,meshphysical_frag:v1,meshtoon_vert:y1,meshtoon_frag:M1,points_vert:S1,points_frag:b1,shadow_vert:w1,shadow_frag:T1,sprite_vert:A1,sprite_frag:E1},Ve={common:{diffuse:{value:new qe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new lt},alphaMap:{value:null},alphaMapTransform:{value:new lt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new lt}},envmap:{envMap:{value:null},envMapRotation:{value:new lt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new lt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new lt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new lt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new lt},normalScale:{value:new we(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new lt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new lt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new lt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new lt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new qe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new L},probesMax:{value:new L},probesResolution:{value:new L}},points:{diffuse:{value:new qe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new lt},alphaTest:{value:0},uvTransform:{value:new lt}},sprite:{diffuse:{value:new qe(16777215)},opacity:{value:1},center:{value:new we(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new lt},alphaMap:{value:null},alphaMapTransform:{value:new lt},alphaTest:{value:0}}},vi={basic:{uniforms:vn([Ve.common,Ve.specularmap,Ve.envmap,Ve.aomap,Ve.lightmap,Ve.fog]),vertexShader:dt.meshbasic_vert,fragmentShader:dt.meshbasic_frag},lambert:{uniforms:vn([Ve.common,Ve.specularmap,Ve.envmap,Ve.aomap,Ve.lightmap,Ve.emissivemap,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,Ve.fog,Ve.lights,{emissive:{value:new qe(0)},envMapIntensity:{value:1}}]),vertexShader:dt.meshlambert_vert,fragmentShader:dt.meshlambert_frag},phong:{uniforms:vn([Ve.common,Ve.specularmap,Ve.envmap,Ve.aomap,Ve.lightmap,Ve.emissivemap,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,Ve.fog,Ve.lights,{emissive:{value:new qe(0)},specular:{value:new qe(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:dt.meshphong_vert,fragmentShader:dt.meshphong_frag},standard:{uniforms:vn([Ve.common,Ve.envmap,Ve.aomap,Ve.lightmap,Ve.emissivemap,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,Ve.roughnessmap,Ve.metalnessmap,Ve.fog,Ve.lights,{emissive:{value:new qe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:dt.meshphysical_vert,fragmentShader:dt.meshphysical_frag},toon:{uniforms:vn([Ve.common,Ve.aomap,Ve.lightmap,Ve.emissivemap,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,Ve.gradientmap,Ve.fog,Ve.lights,{emissive:{value:new qe(0)}}]),vertexShader:dt.meshtoon_vert,fragmentShader:dt.meshtoon_frag},matcap:{uniforms:vn([Ve.common,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,Ve.fog,{matcap:{value:null}}]),vertexShader:dt.meshmatcap_vert,fragmentShader:dt.meshmatcap_frag},points:{uniforms:vn([Ve.points,Ve.fog]),vertexShader:dt.points_vert,fragmentShader:dt.points_frag},dashed:{uniforms:vn([Ve.common,Ve.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:dt.linedashed_vert,fragmentShader:dt.linedashed_frag},depth:{uniforms:vn([Ve.common,Ve.displacementmap]),vertexShader:dt.depth_vert,fragmentShader:dt.depth_frag},normal:{uniforms:vn([Ve.common,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,{opacity:{value:1}}]),vertexShader:dt.meshnormal_vert,fragmentShader:dt.meshnormal_frag},sprite:{uniforms:vn([Ve.sprite,Ve.fog]),vertexShader:dt.sprite_vert,fragmentShader:dt.sprite_frag},background:{uniforms:{uvTransform:{value:new lt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:dt.background_vert,fragmentShader:dt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new lt}},vertexShader:dt.backgroundCube_vert,fragmentShader:dt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:dt.cube_vert,fragmentShader:dt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:dt.equirect_vert,fragmentShader:dt.equirect_frag},distance:{uniforms:vn([Ve.common,Ve.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:dt.distance_vert,fragmentShader:dt.distance_frag},shadow:{uniforms:vn([Ve.lights,Ve.fog,{color:{value:new qe(0)},opacity:{value:1}}]),vertexShader:dt.shadow_vert,fragmentShader:dt.shadow_frag}};vi.physical={uniforms:vn([vi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new lt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new lt},clearcoatNormalScale:{value:new we(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new lt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new lt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new lt},sheen:{value:0},sheenColor:{value:new qe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new lt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new lt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new lt},transmissionSamplerSize:{value:new we},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new lt},attenuationDistance:{value:0},attenuationColor:{value:new qe(0)},specularColor:{value:new qe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new lt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new lt},anisotropyVector:{value:new we},anisotropyMap:{value:null},anisotropyMapTransform:{value:new lt}}]),vertexShader:dt.meshphysical_vert,fragmentShader:dt.meshphysical_frag};var Wu={r:0,b:0,g:0},C1=new rt,xg=new lt;xg.set(-1,0,0,0,1,0,0,0,1);function R1(i,e,t,n,s,r){let a=new qe(0),o=s===!0?0:1,l,c,h=null,d=0,u=null;function f(y){let S=y.isScene===!0?y.background:null;if(S&&S.isTexture){let x=y.backgroundBlurriness>0;S=e.get(S,x)}return S}function p(y){let S=!1,x=f(y);x===null?g(a,o):x&&x.isColor&&(g(x,1),S=!0);let b=i.xr.getEnvironmentBlendMode();b==="additive"?t.buffers.color.setClear(0,0,0,1,r):b==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||S)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function _(y,S){let x=f(S);x&&(x.isCubeTexture||x.mapping===pr)?(c===void 0&&(c=new Tt(new En(1,1,1),new cn({name:"BackgroundCubeMaterial",uniforms:xr(vi.backgroundCube.uniforms),vertexShader:vi.backgroundCube.vertexShader,fragmentShader:vi.backgroundCube.fragmentShader,side:xn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(b,T,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=x,c.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(C1.makeRotationFromEuler(S.backgroundRotation)).transpose(),x.isCubeTexture&&x.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(xg),c.material.toneMapped=gt.getTransfer(x.colorSpace)!==At,(h!==x||d!==x.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,h=x,d=x.version,u=i.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new Tt(new qi(2,2),new cn({name:"BackgroundMaterial",uniforms:xr(vi.background.uniforms),vertexShader:vi.background.vertexShader,fragmentShader:vi.background.fragmentShader,side:Ji,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.toneMapped=gt.getTransfer(x.colorSpace)!==At,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(h!==x||d!==x.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,h=x,d=x.version,u=i.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function g(y,S){y.getRGB(Wu,kf(i)),t.buffers.color.setClear(Wu.r,Wu.g,Wu.b,S,r)}function m(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(y,S=1){a.set(y),o=S,g(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(y){o=y,g(a,o)},render:p,addToRenderList:_,dispose:m}}function P1(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,a=!1;function o(D,F,B,O,W){let ce=!1,oe=d(D,O,B,F);r!==oe&&(r=oe,c(r.object)),ce=f(D,O,B,W),ce&&p(D,O,B,W),W!==null&&e.update(W,i.ELEMENT_ARRAY_BUFFER),(ce||a)&&(a=!1,x(D,F,B,O),W!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(W).buffer))}function l(){return i.createVertexArray()}function c(D){return i.bindVertexArray(D)}function h(D){return i.deleteVertexArray(D)}function d(D,F,B,O){let W=O.wireframe===!0,ce=n[F.id];ce===void 0&&(ce={},n[F.id]=ce);let oe=D.isInstancedMesh===!0?D.id:0,me=ce[oe];me===void 0&&(me={},ce[oe]=me);let $=me[B.id];$===void 0&&($={},me[B.id]=$);let Y=$[W];return Y===void 0&&(Y=u(l()),$[W]=Y),Y}function u(D){let F=[],B=[],O=[];for(let W=0;W<t;W++)F[W]=0,B[W]=0,O[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:B,attributeDivisors:O,object:D,attributes:{},index:null}}function f(D,F,B,O){let W=r.attributes,ce=F.attributes,oe=0,me=B.getAttributes();for(let $ in me)if(me[$].location>=0){let J=W[$],Q=ce[$];if(Q===void 0&&($==="instanceMatrix"&&D.instanceMatrix&&(Q=D.instanceMatrix),$==="instanceColor"&&D.instanceColor&&(Q=D.instanceColor)),J===void 0||J.attribute!==Q||Q&&J.data!==Q.data)return!0;oe++}return r.attributesNum!==oe||r.index!==O}function p(D,F,B,O){let W={},ce=F.attributes,oe=0,me=B.getAttributes();for(let $ in me)if(me[$].location>=0){let J=ce[$];J===void 0&&($==="instanceMatrix"&&D.instanceMatrix&&(J=D.instanceMatrix),$==="instanceColor"&&D.instanceColor&&(J=D.instanceColor));let Q={};Q.attribute=J,J&&J.data&&(Q.data=J.data),W[$]=Q,oe++}r.attributes=W,r.attributesNum=oe,r.index=O}function _(){let D=r.newAttributes;for(let F=0,B=D.length;F<B;F++)D[F]=0}function g(D){m(D,0)}function m(D,F){let B=r.newAttributes,O=r.enabledAttributes,W=r.attributeDivisors;B[D]=1,O[D]===0&&(i.enableVertexAttribArray(D),O[D]=1),W[D]!==F&&(i.vertexAttribDivisor(D,F),W[D]=F)}function y(){let D=r.newAttributes,F=r.enabledAttributes;for(let B=0,O=F.length;B<O;B++)F[B]!==D[B]&&(i.disableVertexAttribArray(B),F[B]=0)}function S(D,F,B,O,W,ce,oe){oe===!0?i.vertexAttribIPointer(D,F,B,W,ce):i.vertexAttribPointer(D,F,B,O,W,ce)}function x(D,F,B,O){_();let W=O.attributes,ce=B.getAttributes(),oe=F.defaultAttributeValues;for(let me in ce){let $=ce[me];if($.location>=0){let Y=W[me];if(Y===void 0&&(me==="instanceMatrix"&&D.instanceMatrix&&(Y=D.instanceMatrix),me==="instanceColor"&&D.instanceColor&&(Y=D.instanceColor)),Y!==void 0){let J=Y.normalized,Q=Y.itemSize,fe=e.get(Y);if(fe===void 0)continue;let Pe=fe.buffer,Te=fe.type,Me=fe.bytesPerElement,q=Te===i.INT||Te===i.UNSIGNED_INT||Y.gpuType===El;if(Y.isInterleavedBufferAttribute){let K=Y.data,xe=K.stride,ye=Y.offset;if(K.isInstancedInterleavedBuffer){for(let Ae=0;Ae<$.locationSize;Ae++)m($.location+Ae,K.meshPerAttribute);D.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let Ae=0;Ae<$.locationSize;Ae++)g($.location+Ae);i.bindBuffer(i.ARRAY_BUFFER,Pe);for(let Ae=0;Ae<$.locationSize;Ae++)S($.location+Ae,Q/$.locationSize,Te,J,xe*Me,(ye+Q/$.locationSize*Ae)*Me,q)}else{if(Y.isInstancedBufferAttribute){for(let K=0;K<$.locationSize;K++)m($.location+K,Y.meshPerAttribute);D.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=Y.meshPerAttribute*Y.count)}else for(let K=0;K<$.locationSize;K++)g($.location+K);i.bindBuffer(i.ARRAY_BUFFER,Pe);for(let K=0;K<$.locationSize;K++)S($.location+K,Q/$.locationSize,Te,J,Q*Me,Q/$.locationSize*K*Me,q)}}else if(oe!==void 0){let J=oe[me];if(J!==void 0)switch(J.length){case 2:i.vertexAttrib2fv($.location,J);break;case 3:i.vertexAttrib3fv($.location,J);break;case 4:i.vertexAttrib4fv($.location,J);break;default:i.vertexAttrib1fv($.location,J)}}}}y()}function b(){w();for(let D in n){let F=n[D];for(let B in F){let O=F[B];for(let W in O){let ce=O[W];for(let oe in ce)h(ce[oe].object),delete ce[oe];delete O[W]}}delete n[D]}}function T(D){if(n[D.id]===void 0)return;let F=n[D.id];for(let B in F){let O=F[B];for(let W in O){let ce=O[W];for(let oe in ce)h(ce[oe].object),delete ce[oe];delete O[W]}}delete n[D.id]}function P(D){for(let F in n){let B=n[F];for(let O in B){let W=B[O];if(W[D.id]===void 0)continue;let ce=W[D.id];for(let oe in ce)h(ce[oe].object),delete ce[oe];delete W[D.id]}}}function M(D){for(let F in n){let B=n[F],O=D.isInstancedMesh===!0?D.id:0,W=B[O];if(W!==void 0){for(let ce in W){let oe=W[ce];for(let me in oe)h(oe[me].object),delete oe[me];delete W[ce]}delete B[O],Object.keys(B).length===0&&delete n[F]}}}function w(){C(),a=!0,r!==s&&(r=s,c(r.object))}function C(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:w,resetDefaultState:C,dispose:b,releaseStatesOfGeometry:T,releaseStatesOfObject:M,releaseStatesOfProgram:P,initAttributes:_,enableAttribute:g,disableUnusedAttributes:y}}function I1(i,e,t){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),t.update(c,n,1)}function a(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),t.update(c,n,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let u=0;for(let f=0;f<h;f++)u+=c[f];t.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function L1(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let P=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(P.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(P){return!(P!==_n&&n.convert(P)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(P){let M=P===ii&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(P!==Rn&&P!==gn&&!M&&n.convert(P)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(P){if(P==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";P="mediump"}return P==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(Oe("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let d=t.logarithmicDepthBuffer===!0,u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control");t.reversedDepthBuffer===!0&&u===!1&&Oe("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),b=i.getParameter(i.MAX_SAMPLES),T=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:p,maxTextureSize:_,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:y,maxVaryings:S,maxFragmentUniforms:x,maxSamples:b,samples:T}}function D1(i){let e=this,t=null,n=0,s=!1,r=!1,a=new jn,o=new lt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){let f=d.length!==0||u||n!==0||s;return s=u,n=d.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){t=h(d,u,0)},this.setState=function(d,u,f){let p=d.clippingPlanes,_=d.clipIntersection,g=d.clipShadows,m=i.get(d);if(!s||p===null||p.length===0||r&&!g)r?h(null):c();else{let y=r?0:n,S=y*4,x=m.clippingState||null;l.value=x,x=h(p,u,S,f);for(let b=0;b!==S;++b)x[b]=t[b];m.clippingState=x,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(d,u,f,p){let _=d!==null?d.length:0,g=null;if(_!==0){if(g=l.value,p!==!0||g===null){let m=f+_*4,y=u.matrixWorldInverse;o.getNormalMatrix(y),(g===null||g.length<m)&&(g=new Float32Array(m));for(let S=0,x=f;S!==_;++S,x+=4)a.copy(d[S]).applyMatrix4(y,o),a.normal.toArray(g,x),g[x+3]=a.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,g}}var Ba=4,N1=6,U1=20,F1=256,fc=new Rs,$0=new qe,Xf=null,qf=0,Yf=0,Zf=!1,O1=new L,vr=new L,gc=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=O1}=r;Xf=this._renderer.getRenderTarget(),qf=this._renderer.getActiveCubeFace(),Yf=this._renderer.getActiveMipmapLevel(),Zf=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,n,s,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Q0(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=j0(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(Xf,qf,Yf),this._renderer.xr.enabled=Zf,e.scissorTest=!1,Oa(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===_i||e.mapping===$i?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Xf=this._renderer.getRenderTarget(),qf=this._renderer.getActiveCubeFace(),Yf=this._renderer.getActiveMipmapLevel(),Zf=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:It,minFilter:It,generateMipmaps:!1,type:ii,format:_n,colorSpace:$r,depthBuffer:!1},s=K0(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=K0(e,t,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=B1(r)),this._blurMaterial=k1(r,e,t),this._ggxMaterial=z1(r,e,t)}return s}_compileMaterial(e){let t=new Tt(new at,e);this._renderer.compile(t,fc)}_sceneToCubeUV(e,t,n,s,r){let l=new Bt(90,1,t,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],d=this._renderer,u=d.autoClear,f=d.toneMapping;d.getClearColor($0),d.toneMapping=ni,d.autoClear=!1,d.state.buffers.depth.getReversed()&&(d.setRenderTarget(s),d.clearDepth(),d.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Tt(new En,new Vt({name:"PMREM.Background",side:xn,depthWrite:!1,depthTest:!1})));let _=this._backgroundBox,g=_.material,m=!1,y=e.background;y?y.isColor&&(g.color.copy(y),e.background=null,m=!0):(g.color.copy($0),m=!0);for(let S=0;S<6;S++){let x=S%3;x===0?(l.up.set(0,c[S],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[S],r.y,r.z)):x===1?(l.up.set(0,0,c[S]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[S],r.z)):(l.up.set(0,c[S],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[S]));let b=this._cubeSize;Oa(s,x*b,S>2?b:0,b,b),d.setRenderTarget(s),m&&d.render(_,l),d.render(e,l)}d.toneMapping=f,d.autoClear=u,e.background=y}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===_i||e.mapping===$i;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Q0()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=j0());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=e;let l=this._cubeSize;Oa(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(a,fc)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=n}_applyGGXFilter(e,t,n){let s=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let l=a.uniforms,c=n/(this._lodMeshes.length-1),h=t/(this._lodMeshes.length-1),d=Math.sqrt(c*c-h*h),u=c*1.25,f=d*u,{_lodMax:p}=this,_=this._sizeLods[n],g=3*_*(n>p-Ba?n-p+Ba:0),m=4*(this._cubeSize-_);l.envMap.value=e.texture,l.roughness.value=f,l.mipInt.value=p-t,Oa(r,g,m,3*_,2*_),s.setRenderTarget(r),s.render(o,fc),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=p-n,Oa(e,g,m,3*_,2*_),s.setRenderTarget(e),s.render(o,fc)}_blur(e,t,n,s){let r=this._pingPongRenderTarget,a=Math.min(s,Math.PI)/Math.SQRT2;this._blurPass(e,r,t,n,a),this._blurPass(r,e,n,n,a)}_blurPass(e,t,n,s,r){let a=this._renderer,o=this._blurMaterial,l=this._lodMeshes[s];l.material=o;let c=o.uniforms;c.envMap.value=e.texture,c.sigma.value=r,c.mipInt.value=this._lodMax-n;let h=this._sizeLods[s],d=3*h*(s>this._lodMax-Ba?s-this._lodMax+Ba:0),u=4*(this._cubeSize-h);Oa(t,d,u,3*h,2*h),a.setRenderTarget(t),a.render(l,fc)}};function B1(i){let e=[],t=[],n=i,s=i-Ba+1+N1;for(let r=0;r<s;r++){let a=Math.pow(2,n);e.push(a);let o=1/(a-2),l=-o,c=1+o,h=[l,l,c,l,c,c,l,l,c,c,l,c],d=6,u=6,f=3,p=new Float32Array(f*u*d),_=new Float32Array(f*u*d);for(let m=0;m<d;m++){let y=m%3*2/3-1,S=m>2?0:-1,x=[y,S,0,y+2/3,S,0,y+2/3,S+1,0,y,S,0,y+2/3,S+1,0,y,S+1,0];p.set(x,f*u*m);for(let b=0;b<u;b++){let T=h[b*2]*2-1,P=h[b*2+1]*2-1;m===0?vr.set(1,P,T):m===1?vr.set(-T,1,-P):m===2?vr.set(-T,P,1):m===3?vr.set(-1,P,-T):m===4?vr.set(-T,-1,P):vr.set(T,P,-1),vr.toArray(_,(m*u+b)*f)}}let g=new at;g.setAttribute("position",new bt(p,f)),g.setAttribute("outputDirection",new bt(_,f)),t.push(new Tt(g,null)),n>Ba&&n--}return{lodMeshes:t,sizeLods:e}}function K0(i,e,t){let n=new ln(i,e,t);return n.texture.mapping=pr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Oa(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function z1(i,e,t){return new cn({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:F1,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:qu(),fragmentShader:`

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
		`,blending:gi,depthTest:!1,depthWrite:!1})}function k1(i,e,t){return new cn({name:"SphericalGaussianBlur",defines:{SAMPLES:U1,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:qu(),fragmentShader:`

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
		`,blending:gi,depthTest:!1,depthWrite:!1})}function j0(){return new cn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:qu(),fragmentShader:`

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
		`,blending:gi,depthTest:!1,depthWrite:!1})}function Q0(){return new cn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:qu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:gi,depthTest:!1,depthWrite:!1})}function qu(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var _c=class extends ln{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Ms(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new En(5,5,5),r=new cn({name:"CubemapFromEquirect",uniforms:xr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:xn,blending:gi});r.uniforms.tEquirect.value=t;let a=new Tt(s,r),o=t.minFilter;return t.minFilter===xi&&(t.minFilter=It),new vl(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}};function V1(i){let e=new WeakMap,t=new WeakMap,n=null;function s(u,f=!1){return u==null?null:f?a(u):r(u)}function r(u){if(u&&u.isTexture){let f=u.mapping;if(f===Ea||f===Ca)if(e.has(u)){let p=e.get(u).texture;return o(p,u.mapping)}else{let p=u.image;if(p&&p.height>0){let _=new _c(p.height);return _.fromEquirectangularTexture(i,u),e.set(u,_),u.addEventListener("dispose",c),o(_.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture){let f=u.mapping,p=f===Ea||f===Ca,_=f===_i||f===$i;if(p||_){let g=t.get(u),m=g!==void 0?g.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==m)return n===null&&(n=new gc(i)),g=p?n.fromEquirectangular(u,g):n.fromCubemap(u,g),g.texture.pmremVersion=u.pmremVersion,t.set(u,g),g.texture;if(g!==void 0)return g.texture;{let y=u.image;return p&&y&&y.height>0||_&&y&&l(y)?(n===null&&(n=new gc(i)),g=p?n.fromEquirectangular(u):n.fromCubemap(u),g.texture.pmremVersion=u.pmremVersion,t.set(u,g),u.addEventListener("dispose",h),g.texture):null}}}return u}function o(u,f){return f===Ea?u.mapping=_i:f===Ca&&(u.mapping=$i),u}function l(u){let f=0,p=6;for(let _=0;_<p;_++)u[_]!==void 0&&f++;return f===p}function c(u){let f=u.target;f.removeEventListener("dispose",c);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function h(u){let f=u.target;f.removeEventListener("dispose",h);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function d(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:d}}function G1(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&wi("WebGLRenderer: "+n+" extension not supported."),s}}}function H1(i,e,t,n){let s={},r=new WeakMap;function a(d){let u=d.target;u.index!==null&&e.remove(u.index);for(let p in u.attributes)e.remove(u.attributes[p]);u.removeEventListener("dispose",a),delete s[u.id];let f=r.get(u);f&&(e.remove(f),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function o(d,u){return s[u.id]===!0||(u.addEventListener("dispose",a),s[u.id]=!0,t.memory.geometries++),u}function l(d){let u=d.attributes;for(let f in u)e.update(u[f],i.ARRAY_BUFFER)}function c(d){let u=[],f=d.index,p=d.attributes.position,_=0;if(p===void 0)return;if(f!==null){let y=f.array;_=f.version;for(let S=0,x=y.length;S<x;S+=3){let b=y[S+0],T=y[S+1],P=y[S+2];u.push(b,T,T,P,P,b)}}else{let y=p.array;_=p.version;for(let S=0,x=y.length/3-1;S<x;S+=3){let b=S+0,T=S+1,P=S+2;u.push(b,T,T,P,P,b)}}let g=new(p.count>=65535?na:ta)(u,1);g.version=_;let m=r.get(d);m&&e.remove(m),r.set(d,g)}function h(d){let u=r.get(d);if(u){let f=d.index;f!==null&&u.version<f.version&&c(d)}else c(d);return r.get(d)}return{get:o,update:l,getWireframeAttribute:h}}function W1(i,e,t){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,u){i.drawElements(n,u,r,d*a),t.update(u,n,1)}function c(d,u,f){f!==0&&(i.drawElementsInstanced(n,u,r,d*a,f),t.update(u,n,f))}function h(d,u,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,d,0,f);let _=0;for(let g=0;g<f;g++)_+=u[g];t.update(_,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function X1(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:et("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function q1(i,e,t){let n=new WeakMap,s=new Rt;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0,u=n.get(o);if(u===void 0||u.count!==d){let w=function(){P.dispose(),n.delete(o),o.removeEventListener("dispose",w)};u!==void 0&&u.texture.dispose();let f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],S=0;f===!0&&(S=1),p===!0&&(S=2),_===!0&&(S=3);let x=o.attributes.position.count*S,b=1;x>e.maxTextureSize&&(b=Math.ceil(x/e.maxTextureSize),x=e.maxTextureSize);let T=new Float32Array(x*b*4*d),P=new Zs(T,x,b,d);P.type=gn,P.needsUpdate=!0;let M=S*4;for(let C=0;C<d;C++){let D=g[C],F=m[C],B=y[C],O=x*b*4*C;for(let W=0;W<D.count;W++){let ce=W*M;f===!0&&(s.fromBufferAttribute(D,W),T[O+ce+0]=s.x,T[O+ce+1]=s.y,T[O+ce+2]=s.z,T[O+ce+3]=0),p===!0&&(s.fromBufferAttribute(F,W),T[O+ce+4]=s.x,T[O+ce+5]=s.y,T[O+ce+6]=s.z,T[O+ce+7]=0),_===!0&&(s.fromBufferAttribute(B,W),T[O+ce+8]=s.x,T[O+ce+9]=s.y,T[O+ce+10]=s.z,T[O+ce+11]=B.itemSize===4?s.w:1)}}u={count:d,texture:P,size:new we(x,b)},n.set(o,u),o.addEventListener("dispose",w)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let f=0;for(let _=0;_<c.length;_++)f+=c[_];let p=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function Y1(i,e,t,n,s){let r=new WeakMap;function a(c){let h=s.render.frame,d=c.geometry,u=e.get(c,d);if(r.get(u)!==h&&(e.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return u}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}var Z1={[Eu]:"LINEAR_TONE_MAPPING",[Cu]:"REINHARD_TONE_MAPPING",[Ru]:"CINEON_TONE_MAPPING",[Pu]:"ACES_FILMIC_TONE_MAPPING",[Lu]:"AGX_TONE_MAPPING",[Du]:"NEUTRAL_TONE_MAPPING",[Iu]:"CUSTOM_TONE_MAPPING"};function J1(i,e,t,n,s,r){let a=new ln(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=new at;c.setAttribute("position",new Ge([-1,3,0,-1,-1,0,3,-1,0],3)),c.setAttribute("uv",new Ge([0,2,0,0,2,0],2));let h=new ma({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new Tt(c,h),u=new Rs(-1,1,1,-1,0,1),f=null,p=null,_=!1,g,m=null,y=[],S=!1;this.setSize=function(x,b){a.setSize(x,b),o!==null&&o.setSize(x,b),l!==null&&l.setSize(x,b);for(let T=0;T<y.length;T++){let P=y[T];P.setSize&&P.setSize(x,b)}},this.setEffects=function(x){y=x,S=y.length>0&&y[0].isRenderPass===!0;let b=a.width,T=a.height;y.length>0&&o===null&&(o=new ln(b,T,{type:ii,depthBuffer:!1,stencilBuffer:!1}),l=new ln(b,T,{type:ii,depthBuffer:!1,stencilBuffer:!1}));for(let P=0;P<y.length;P++){let M=y[P];M.setSize&&M.setSize(b,T)}},this.begin=function(x,b){if(_||x.toneMapping===ni&&y.length===0)return!1;if(m=b,b!==null){let T=b.width,P=b.height;(a.width!==T||a.height!==P)&&this.setSize(T,P)}return S===!1&&x.setRenderTarget(a),g=x.toneMapping,x.toneMapping=ni,!0},this.hasRenderPass=function(){return S},this.end=function(x,b){x.toneMapping=g,_=!0;let T=a,P=o;for(let M=0;M<y.length;M++){let w=y[M];w.enabled!==!1&&(w.render(x,P,T,b),w.needsSwap!==!1&&(T=P,P=P===o?l:o))}if(f!==x.outputColorSpace||p!==x.toneMapping){f=x.outputColorSpace,p=x.toneMapping,h.defines={},gt.getTransfer(f)===At&&(h.defines.SRGB_TRANSFER="");let M=Z1[p];M&&(h.defines[M]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=T.texture,x.setRenderTarget(m),x.render(d,u),m=null,_=!1},this.isCompositing=function(){return _},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c.dispose(),h.dispose()}}var vg=new kt,Kf=new Wi(1,1),yg=new Zs,Mg=new Js,Sg=new Ms,eg=[],tg=[],ng=new Float32Array(16),ig=new Float32Array(9),sg=new Float32Array(4);function ka(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=eg[s];if(r===void 0&&(r=new Float32Array(s),eg[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function tn(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function nn(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Yu(i,e){let t=tg[e];t===void 0&&(t=new Int32Array(e),tg[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function $1(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function K1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(tn(t,e))return;i.uniform2fv(this.addr,e),nn(t,e)}}function j1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(tn(t,e))return;i.uniform3fv(this.addr,e),nn(t,e)}}function Q1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(tn(t,e))return;i.uniform4fv(this.addr,e),nn(t,e)}}function eM(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(tn(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),nn(t,e)}else{if(tn(t,n))return;sg.set(n),i.uniformMatrix2fv(this.addr,!1,sg),nn(t,n)}}function tM(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(tn(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),nn(t,e)}else{if(tn(t,n))return;ig.set(n),i.uniformMatrix3fv(this.addr,!1,ig),nn(t,n)}}function nM(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(tn(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),nn(t,e)}else{if(tn(t,n))return;ng.set(n),i.uniformMatrix4fv(this.addr,!1,ng),nn(t,n)}}function iM(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function sM(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(tn(t,e))return;i.uniform2iv(this.addr,e),nn(t,e)}}function rM(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(tn(t,e))return;i.uniform3iv(this.addr,e),nn(t,e)}}function aM(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(tn(t,e))return;i.uniform4iv(this.addr,e),nn(t,e)}}function oM(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function lM(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(tn(t,e))return;i.uniform2uiv(this.addr,e),nn(t,e)}}function cM(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(tn(t,e))return;i.uniform3uiv(this.addr,e),nn(t,e)}}function hM(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(tn(t,e))return;i.uniform4uiv(this.addr,e),nn(t,e)}}function uM(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Kf.compareFunction=t.isReversedDepthBuffer()?uc:hc,r=Kf):r=vg,t.setTexture2D(e||r,s)}function dM(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Mg,s)}function fM(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Sg,s)}function pM(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||yg,s)}function mM(i){switch(i){case 5126:return $1;case 35664:return K1;case 35665:return j1;case 35666:return Q1;case 35674:return eM;case 35675:return tM;case 35676:return nM;case 5124:case 35670:return iM;case 35667:case 35671:return sM;case 35668:case 35672:return rM;case 35669:case 35673:return aM;case 5125:return oM;case 36294:return lM;case 36295:return cM;case 36296:return hM;case 35678:case 36198:case 36298:case 36306:case 35682:return uM;case 35679:case 36299:case 36307:return dM;case 35680:case 36300:case 36308:case 36293:return fM;case 36289:case 36303:case 36311:case 36292:return pM}}function gM(i,e){i.uniform1fv(this.addr,e)}function _M(i,e){let t=ka(e,this.size,2);i.uniform2fv(this.addr,t)}function xM(i,e){let t=ka(e,this.size,3);i.uniform3fv(this.addr,t)}function vM(i,e){let t=ka(e,this.size,4);i.uniform4fv(this.addr,t)}function yM(i,e){let t=ka(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function MM(i,e){let t=ka(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function SM(i,e){let t=ka(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function bM(i,e){i.uniform1iv(this.addr,e)}function wM(i,e){i.uniform2iv(this.addr,e)}function TM(i,e){i.uniform3iv(this.addr,e)}function AM(i,e){i.uniform4iv(this.addr,e)}function EM(i,e){i.uniform1uiv(this.addr,e)}function CM(i,e){i.uniform2uiv(this.addr,e)}function RM(i,e){i.uniform3uiv(this.addr,e)}function PM(i,e){i.uniform4uiv(this.addr,e)}function IM(i,e,t){let n=this.cache,s=e.length,r=Yu(t,s);tn(n,r)||(i.uniform1iv(this.addr,r),nn(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Kf:a=vg;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function LM(i,e,t){let n=this.cache,s=e.length,r=Yu(t,s);tn(n,r)||(i.uniform1iv(this.addr,r),nn(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Mg,r[a])}function DM(i,e,t){let n=this.cache,s=e.length,r=Yu(t,s);tn(n,r)||(i.uniform1iv(this.addr,r),nn(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||Sg,r[a])}function NM(i,e,t){let n=this.cache,s=e.length,r=Yu(t,s);tn(n,r)||(i.uniform1iv(this.addr,r),nn(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||yg,r[a])}function UM(i){switch(i){case 5126:return gM;case 35664:return _M;case 35665:return xM;case 35666:return vM;case 35674:return yM;case 35675:return MM;case 35676:return SM;case 5124:case 35670:return bM;case 35667:case 35671:return wM;case 35668:case 35672:return TM;case 35669:case 35673:return AM;case 5125:return EM;case 36294:return CM;case 36295:return RM;case 36296:return PM;case 35678:case 36198:case 36298:case 36306:case 35682:return IM;case 35679:case 36299:case 36307:return LM;case 35680:case 36300:case 36308:case 36293:return DM;case 36289:case 36303:case 36311:case 36292:return NM}}var jf=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=mM(t.type)}},Qf=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=UM(t.type)}},ep=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},Jf=/(\w+)(\])?(\[|\.)?/g;function rg(i,e){i.seq.push(e),i.map[e.id]=e}function FM(i,e,t){let n=i.name,s=n.length;for(Jf.lastIndex=0;;){let r=Jf.exec(n),a=Jf.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){rg(t,c===void 0?new jf(o,i,e):new Qf(o,i,e));break}else{let d=t.map[o];d===void 0&&(d=new ep(o),rg(t,d)),t=d}}}var za=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);FM(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function ag(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var OM=37297,BM=0;function zM(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var og=new lt;function kM(i){gt._getMatrix(og,gt.workingColorSpace,i);let e=`mat3( ${og.elements.map(t=>t.toFixed(4))} )`;switch(gt.getTransfer(i)){case Kr:return[e,"LinearTransferOETF"];case At:return[e,"sRGBTransferOETF"];default:return Oe("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function lg(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+zM(i.getShaderSource(e),o)}else return r}function VM(i,e){let t=kM(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}var GM={[Eu]:"Linear",[Cu]:"Reinhard",[Ru]:"Cineon",[Pu]:"ACESFilmic",[Lu]:"AgX",[Du]:"Neutral",[Iu]:"Custom"};function HM(i,e){let t=GM[e];return t===void 0?(Oe("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Xu=new L;function WM(){gt.getLuminanceCoefficients(Xu);let i=Xu.x.toFixed(4),e=Xu.y.toFixed(4),t=Xu.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function XM(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(mc).join(`
`)}function qM(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function YM(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function mc(i){return i!==""}function cg(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function hg(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var ZM=/^[ \t]*#include +<([\w\d./]+)>/gm;function tp(i){return i.replace(ZM,$M)}var JM=new Map;function $M(i,e){let t=dt[e];if(t===void 0){let n=JM.get(e);if(n!==void 0)t=dt[n],Oe('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">")}return tp(t)}var KM=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ug(i){return i.replace(KM,jM)}function jM(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function dg(i){let e=`precision ${i.precision} float;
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
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var QM={[Ta]:"SHADOWMAP_TYPE_PCF",[dr]:"SHADOWMAP_TYPE_VSM"};function eS(i){return QM[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var tS={[_i]:"ENVMAP_TYPE_CUBE",[$i]:"ENVMAP_TYPE_CUBE",[pr]:"ENVMAP_TYPE_CUBE_UV"};function nS(i){return i.envMap===!1?"ENVMAP_TYPE_CUBE":tS[i.envMapMode]||"ENVMAP_TYPE_CUBE"}var iS={[$i]:"ENVMAP_MODE_REFRACTION"};function sS(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":iS[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var rS={[Aa]:"ENVMAP_BLENDING_MULTIPLY",[Sf]:"ENVMAP_BLENDING_MIX",[bf]:"ENVMAP_BLENDING_ADD"};function aS(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":rS[i.combine]||"ENVMAP_BLENDING_NONE"}function oS(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function lS(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=eS(t),c=nS(t),h=sS(t),d=aS(t),u=oS(t),f=XM(t),p=qM(r),_=s.createProgram(),g,m,y=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(mc).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(mc).join(`
`),m.length>0&&(m+=`
`)):(g=[dg(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(mc).join(`
`),m=[dg(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ni?"#define TONE_MAPPING":"",t.toneMapping!==ni?dt.tonemapping_pars_fragment:"",t.toneMapping!==ni?HM("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",dt.colorspace_pars_fragment,VM("linearToOutputTexel",t.outputColorSpace),WM(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(mc).join(`
`)),a=tp(a),a=cg(a,t),a=hg(a,t),o=tp(o),o=cg(o,t),o=hg(o,t),a=ug(a),o=ug(o),t.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",t.glslVersion===Gu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Gu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let S=y+g+a,x=y+m+o,b=ag(s,s.VERTEX_SHADER,S),T=ag(s,s.FRAGMENT_SHADER,x);s.attachShader(_,b),s.attachShader(_,T),t.index0AttributeName!==void 0?s.bindAttribLocation(_,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function P(D){if(i.debug.checkShaderErrors){let F=s.getProgramInfoLog(_)||"",B=s.getShaderInfoLog(b)||"",O=s.getShaderInfoLog(T)||"",W=F.trim(),ce=B.trim(),oe=O.trim(),me=!0,$=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(me=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,b,T);else{let Y=lg(s,b,"vertex"),J=lg(s,T,"fragment");et("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+D.name+`
Material Type: `+D.type+`

Program Info Log: `+W+`
`+Y+`
`+J)}else W!==""?Oe("WebGLProgram: Program Info Log:",W):(ce===""||oe==="")&&($=!1);$&&(D.diagnostics={runnable:me,programLog:W,vertexShader:{log:ce,prefix:g},fragmentShader:{log:oe,prefix:m}})}s.deleteShader(b),s.deleteShader(T),M=new za(s,_),w=YM(s,_)}let M;this.getUniforms=function(){return M===void 0&&P(this),M};let w;this.getAttributes=function(){return w===void 0&&P(this),w};let C=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return C===!1&&(C=s.getProgramParameter(_,OM)),C},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=BM++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=b,this.fragmentShader=T,this}var cS=0,np=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new ip(e),t.set(e,n)),n}},ip=class{constructor(e){this.id=cS++,this.code=e,this.usedTimes=0}};function hS(i){return i===ji||i===Ua||i===Fa}function uS(i,e,t,n,s,r){let a=new $s,o=new np,l=new Set,c=[],h=new Map,d=n.logarithmicDepthBuffer,u=n.precision,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(M){return l.add(M),M===0?"uv":`uv${M}`}function _(M,w,C,D,F,B){let O=D.fog,W=F.geometry,ce=M.isMeshStandardMaterial||M.isMeshLambertMaterial||M.isMeshPhongMaterial?D.environment:null,oe=M.isMeshStandardMaterial||M.isMeshLambertMaterial&&!M.envMap||M.isMeshPhongMaterial&&!M.envMap,me=e.get(M.envMap||ce,oe),$=me&&me.mapping===pr?me.image.height:null,Y=f[M.type];M.precision!==null&&(u=n.getMaxPrecision(M.precision),u!==M.precision&&Oe("WebGLProgram.getParameters:",M.precision,"not supported, using",u,"instead."));let J=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,Q=J!==void 0?J.length:0,fe=0;W.morphAttributes.position!==void 0&&(fe=1),W.morphAttributes.normal!==void 0&&(fe=2),W.morphAttributes.color!==void 0&&(fe=3);let Pe,Te,Me,q;if(Y){let vt=vi[Y];Pe=vt.vertexShader,Te=vt.fragmentShader}else{Pe=M.vertexShader,Te=M.fragmentShader;let vt=o.getVertexShaderStage(M),pt=o.getFragmentShaderStage(M);o.update(M,vt,pt),Me=vt.id,q=pt.id}let K=i.getRenderTarget(),xe=i.state.buffers.depth.getReversed(),ye=F.isInstancedMesh===!0,Ae=F.isBatchedMesh===!0,De=!!M.map,nt=!!M.matcap,le=!!me,_e=!!M.aoMap,ue=!!M.lightMap,N=!!M.bumpMap&&M.wireframe===!1,re=!!M.normalMap,de=!!M.displacementMap,ae=!!M.emissiveMap,Ee=!!M.metalnessMap,k=!!M.roughnessMap,R=M.anisotropy>0,Z=M.clearcoat>0,j=M.dispersion>0,E=M.retroreflectivity>0,v=M.iridescence>0,U=M.sheen>0,z=M.transmission>0,I=R&&!!M.anisotropyMap,V=Z&&!!M.clearcoatMap,ee=Z&&!!M.clearcoatNormalMap,X=Z&&!!M.clearcoatRoughnessMap,te=v&&!!M.iridescenceMap,Se=v&&!!M.iridescenceThicknessMap,Ce=U&&!!M.sheenColorMap,Ie=U&&!!M.sheenRoughnessMap,Re=!!M.specularMap,Fe=!!M.specularColorMap,$e=!!M.specularIntensityMap,ot=z&&!!M.transmissionMap,H=z&&!!M.thicknessMap,Ue=!!M.gradientMap,pe=!!M.alphaMap,Ne=M.alphaTest>0,ze=!!M.alphaHash,be=!!M.extensions,Ke=ni;M.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(Ke=i.toneMapping);let Ze={shaderID:Y,shaderType:M.type,shaderName:M.name,vertexShader:Pe,fragmentShader:Te,defines:M.defines,customVertexShaderID:Me,customFragmentShaderID:q,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:u,batching:Ae,batchingColor:Ae&&F._colorsTexture!==null,instancing:ye,instancingColor:ye&&F.instanceColor!==null,instancingMorph:ye&&F.morphTexture!==null,outputColorSpace:K===null?i.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:gt.workingColorSpace,alphaToCoverage:!!M.alphaToCoverage,map:De,matcap:nt,envMap:le,envMapMode:le&&me.mapping,envMapCubeUVHeight:$,aoMap:_e,lightMap:ue,bumpMap:N,normalMap:re,displacementMap:de,emissiveMap:ae,normalMapObjectSpace:re&&M.normalMapType===Rf,normalMapTangentSpace:re&&M.normalMapType===Ci,packedNormalMap:re&&M.normalMapType===Ci&&hS(M.normalMap.format),metalnessMap:Ee,roughnessMap:k,anisotropy:R,anisotropyMap:I,clearcoat:Z,clearcoatMap:V,clearcoatNormalMap:ee,clearcoatRoughnessMap:X,dispersion:j,retroreflection:E,iridescence:v,iridescenceMap:te,iridescenceThicknessMap:Se,sheen:U,sheenColorMap:Ce,sheenRoughnessMap:Ie,specularMap:Re,specularColorMap:Fe,specularIntensityMap:$e,transmission:z,transmissionMap:ot,thicknessMap:H,gradientMap:Ue,opaque:M.transparent===!1&&M.blending===fr&&M.alphaToCoverage===!1,alphaMap:pe,alphaTest:Ne,alphaHash:ze,combine:M.combine,mapUv:De&&p(M.map.channel),aoMapUv:_e&&p(M.aoMap.channel),lightMapUv:ue&&p(M.lightMap.channel),bumpMapUv:N&&p(M.bumpMap.channel),normalMapUv:re&&p(M.normalMap.channel),displacementMapUv:de&&p(M.displacementMap.channel),emissiveMapUv:ae&&p(M.emissiveMap.channel),metalnessMapUv:Ee&&p(M.metalnessMap.channel),roughnessMapUv:k&&p(M.roughnessMap.channel),anisotropyMapUv:I&&p(M.anisotropyMap.channel),clearcoatMapUv:V&&p(M.clearcoatMap.channel),clearcoatNormalMapUv:ee&&p(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:X&&p(M.clearcoatRoughnessMap.channel),iridescenceMapUv:te&&p(M.iridescenceMap.channel),iridescenceThicknessMapUv:Se&&p(M.iridescenceThicknessMap.channel),sheenColorMapUv:Ce&&p(M.sheenColorMap.channel),sheenRoughnessMapUv:Ie&&p(M.sheenRoughnessMap.channel),specularMapUv:Re&&p(M.specularMap.channel),specularColorMapUv:Fe&&p(M.specularColorMap.channel),specularIntensityMapUv:$e&&p(M.specularIntensityMap.channel),transmissionMapUv:ot&&p(M.transmissionMap.channel),thicknessMapUv:H&&p(M.thicknessMap.channel),alphaMapUv:pe&&p(M.alphaMap.channel),vertexTangents:!!W.attributes.tangent&&(re||R),vertexNormals:!!W.attributes.normal,vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,pointsUvs:F.isPoints===!0&&!!W.attributes.uv&&(De||pe),fog:!!O,useFog:M.fog===!0,fogExp2:!!O&&O.isFogExp2,flatShading:M.wireframe===!1&&(M.flatShading===!0||W.attributes.normal===void 0&&re===!1&&(M.isMeshLambertMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isMeshPhysicalMaterial)),sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:xe,skinning:F.isSkinnedMesh===!0,hasPositionAttribute:W.attributes.position!==void 0,morphTargets:W.morphAttributes.position!==void 0,morphNormals:W.morphAttributes.normal!==void 0,morphColors:W.morphAttributes.color!==void 0,morphTargetsCount:Q,morphTextureStride:fe,numSunLights:w.sun.length,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numSunLightShadows:w.sunShadowMap.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbes:w.numLightProbes,numLightProbeGrids:B.length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:M.dithering,shadowMapEnabled:i.shadowMap.enabled&&C.length>0,shadowMapType:i.shadowMap.type,toneMapping:Ke,decodeVideoTexture:De&&M.map.isVideoTexture===!0&&gt.getTransfer(M.map.colorSpace)===At,decodeVideoTextureEmissive:ae&&M.emissiveMap.isVideoTexture===!0&&gt.getTransfer(M.emissiveMap.colorSpace)===At,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===jt,flipSided:M.side===xn,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:be&&M.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(be&&M.extensions.multiDraw===!0||Ae)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return Ze.vertexUv1s=l.has(1),Ze.vertexUv2s=l.has(2),Ze.vertexUv3s=l.has(3),l.clear(),Ze}function g(M){let w=[];if(M.shaderID?w.push(M.shaderID):(w.push(M.customVertexShaderID),w.push(M.customFragmentShaderID)),M.defines!==void 0)for(let C in M.defines)w.push(C),w.push(M.defines[C]);return M.isRawShaderMaterial===!1&&(m(w,M),y(w,M),w.push(i.outputColorSpace)),w.push(M.customProgramCacheKey),w.join()}function m(M,w){M.push(w.precision),M.push(w.outputColorSpace),M.push(w.envMapMode),M.push(w.envMapCubeUVHeight),M.push(w.mapUv),M.push(w.alphaMapUv),M.push(w.lightMapUv),M.push(w.aoMapUv),M.push(w.bumpMapUv),M.push(w.normalMapUv),M.push(w.displacementMapUv),M.push(w.emissiveMapUv),M.push(w.metalnessMapUv),M.push(w.roughnessMapUv),M.push(w.anisotropyMapUv),M.push(w.clearcoatMapUv),M.push(w.clearcoatNormalMapUv),M.push(w.clearcoatRoughnessMapUv),M.push(w.iridescenceMapUv),M.push(w.iridescenceThicknessMapUv),M.push(w.sheenColorMapUv),M.push(w.sheenRoughnessMapUv),M.push(w.specularMapUv),M.push(w.specularColorMapUv),M.push(w.specularIntensityMapUv),M.push(w.transmissionMapUv),M.push(w.thicknessMapUv),M.push(w.combine),M.push(w.fogExp2),M.push(w.sizeAttenuation),M.push(w.morphTargetsCount),M.push(w.morphAttributeCount),M.push(w.numSunLights),M.push(w.numDirLights),M.push(w.numPointLights),M.push(w.numSpotLights),M.push(w.numSpotLightMaps),M.push(w.numHemiLights),M.push(w.numRectAreaLights),M.push(w.numSunLightShadows),M.push(w.numDirLightShadows),M.push(w.numPointLightShadows),M.push(w.numSpotLightShadows),M.push(w.numSpotLightShadowsWithMaps),M.push(w.numLightProbes),M.push(w.shadowMapType),M.push(w.toneMapping),M.push(w.numClippingPlanes),M.push(w.numClipIntersection),M.push(w.depthPacking)}function y(M,w){a.disableAll(),w.instancing&&a.enable(0),w.instancingColor&&a.enable(1),w.instancingMorph&&a.enable(2),w.matcap&&a.enable(3),w.envMap&&a.enable(4),w.normalMapObjectSpace&&a.enable(5),w.normalMapTangentSpace&&a.enable(6),w.clearcoat&&a.enable(7),w.iridescence&&a.enable(8),w.alphaTest&&a.enable(9),w.vertexColors&&a.enable(10),w.vertexAlphas&&a.enable(11),w.vertexUv1s&&a.enable(12),w.vertexUv2s&&a.enable(13),w.vertexUv3s&&a.enable(14),w.vertexTangents&&a.enable(15),w.anisotropy&&a.enable(16),w.alphaHash&&a.enable(17),w.batching&&a.enable(18),w.dispersion&&a.enable(19),w.retroreflection&&a.enable(24),w.batchingColor&&a.enable(20),w.gradientMap&&a.enable(21),w.packedNormalMap&&a.enable(22),w.vertexNormals&&a.enable(23),M.push(a.mask),a.disableAll(),w.fog&&a.enable(0),w.useFog&&a.enable(1),w.flatShading&&a.enable(2),w.logarithmicDepthBuffer&&a.enable(3),w.reversedDepthBuffer&&a.enable(4),w.skinning&&a.enable(5),w.morphTargets&&a.enable(6),w.morphNormals&&a.enable(7),w.morphColors&&a.enable(8),w.premultipliedAlpha&&a.enable(9),w.shadowMapEnabled&&a.enable(10),w.doubleSided&&a.enable(11),w.flipSided&&a.enable(12),w.useDepthPacking&&a.enable(13),w.dithering&&a.enable(14),w.transmission&&a.enable(15),w.sheen&&a.enable(16),w.opaque&&a.enable(17),w.pointsUvs&&a.enable(18),w.decodeVideoTexture&&a.enable(19),w.decodeVideoTextureEmissive&&a.enable(20),w.alphaToCoverage&&a.enable(21),w.numLightProbeGrids>0&&a.enable(22),w.hasPositionAttribute&&a.enable(23),M.push(a.mask)}function S(M){let w=f[M.type],C;if(w){let D=vi[w];C=Vf.clone(D.uniforms)}else C=M.uniforms;return C}function x(M,w){let C=h.get(w);return C!==void 0?++C.usedTimes:(C=new lS(i,w,M,s),c.push(C),h.set(w,C)),C}function b(M){if(--M.usedTimes===0){let w=c.indexOf(M);c[w]=c[c.length-1],c.pop(),h.delete(M.cacheKey),M.destroy()}}function T(M){o.remove(M)}function P(){o.dispose()}return{getParameters:_,getProgramCacheKey:g,getUniforms:S,acquireProgram:x,releaseProgram:b,releaseShaderCache:T,programs:c,dispose:P}}function dS(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function fS(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function fg(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function pg(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(u){let f=0;return u.isInstancedMesh&&(f+=2),u.isSkinnedMesh&&(f+=1),f}function o(u,f,p,_,g,m){let y=i[e];return y===void 0?(y={id:u.id,object:u,geometry:f,material:p,materialVariant:a(u),groupOrder:_,renderOrder:u.renderOrder,z:g,group:m},i[e]=y):(y.id=u.id,y.object=u,y.geometry=f,y.material=p,y.materialVariant=a(u),y.groupOrder=_,y.renderOrder=u.renderOrder,y.z=g,y.group=m),e++,y}function l(u,f,p,_,g,m,y){y.reversedDepth===!0&&(g=-g);let S=o(u,f,p,_,g,m);p.transmission>0?n.push(S):p.transparent===!0?s.push(S):t.push(S)}function c(u,f,p,_,g,m){let y=o(u,f,p,_,g,m);p.transmission>0?n.unshift(y):p.transparent===!0?s.unshift(y):t.unshift(y)}function h(u,f){t.length>1&&t.sort(u||fS),n.length>1&&n.sort(f||fg),s.length>1&&s.sort(f||fg)}function d(){for(let u=e,f=i.length;u<f;u++){let p=i[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:d,sort:h}}function pS(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new pg,i.set(n,[a])):s>=r.length?(a=new pg,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function mS(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new L,color:new qe};break;case"SpotLight":t={position:new L,direction:new L,color:new qe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new L,color:new qe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new L,skyColor:new qe,groundColor:new qe};break;case"RectAreaLight":t={color:new qe,position:new L,halfWidth:new L,halfHeight:new L};break}return i[e.id]=t,t}}}function gS(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new we};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new we};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new we,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var _S=0;function xS(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function vS(i){let e=new mS,t=gS(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new L);let s=new L,r=new rt,a=new rt;function o(c){let h=0,d=0,u=0;for(let F=0;F<9;F++)n.probe[F].set(0,0,0);let f=0,p=0,_=0,g=0,m=0,y=0,S=0,x=0,b=0,T=0,P=0,M=0,w=0,C=0;c.sort(xS);for(let F=0,B=c.length;F<B;F++){let O=c[F],W=O.color,ce=O.intensity,oe=O.distance,me=null;if(O.shadow&&O.shadow.map&&(O.shadow.map.texture.format===ji?me=O.shadow.map.texture:me=O.shadow.map.depthTexture||O.shadow.map.texture),O.isAmbientLight)h+=W.r*ce,d+=W.g*ce,u+=W.b*ce;else if(O.isLightProbe){for(let $=0;$<9;$++)n.probe[$].addScaledVector(O.sh.coefficients[$],ce);C++}else if(O.isSunLight){let $=e.get(O);if($.color.copy(O.color).multiplyScalar(O.intensity),O.castShadow){let Y=O.shadow,J=t.get(O);J.shadowIntensity=Y.intensity,J.shadowBias=Y.bias,J.shadowNormalBias=Y.normalBias,J.shadowRadius=Y.radius,J.shadowMapSize.copy(Y.mapSize).multiply(Y.getFrameExtents()),n.sunShadow[p]=J,n.sunShadowMap[p]=me;let Q=Y.getViewportCount();for(let fe=0;fe<Q;fe++)n.sunShadowMatrix[_+fe]=Y.getMatrix(fe),n.sunShadowCascade[_+fe]=Y._cascadeData[fe];_+=Q,p++}n.sun[f]=$,f++}else if(O.isDirectionalLight){let $=e.get(O);if($.color.copy(O.color).multiplyScalar(O.intensity),O.castShadow){let Y=O.shadow,J=t.get(O);J.shadowIntensity=Y.intensity,J.shadowBias=Y.bias,J.shadowNormalBias=Y.normalBias,J.shadowRadius=Y.radius,J.shadowMapSize=Y.mapSize,n.directionalShadow[g]=J,n.directionalShadowMap[g]=me,n.directionalShadowMatrix[g]=O.shadow.matrix,b++}n.directional[g]=$,g++}else if(O.isSpotLight){let $=e.get(O);$.position.setFromMatrixPosition(O.matrixWorld),$.color.copy(W).multiplyScalar(ce),$.distance=oe,$.coneCos=Math.cos(O.angle),$.penumbraCos=Math.cos(O.angle*(1-O.penumbra)),$.decay=O.decay,n.spot[y]=$;let Y=O.shadow;if(O.map&&(n.spotLightMap[M]=O.map,M++,Y.updateMatrices(O),O.castShadow&&w++),n.spotLightMatrix[y]=Y.matrix,O.castShadow){let J=t.get(O);J.shadowIntensity=Y.intensity,J.shadowBias=Y.bias,J.shadowNormalBias=Y.normalBias,J.shadowRadius=Y.radius,J.shadowMapSize=Y.mapSize,n.spotShadow[y]=J,n.spotShadowMap[y]=me,P++}y++}else if(O.isRectAreaLight){let $=e.get(O);$.color.copy(W).multiplyScalar(ce),$.halfWidth.set(O.width*.5,0,0),$.halfHeight.set(0,O.height*.5,0),n.rectArea[S]=$,S++}else if(O.isPointLight){let $=e.get(O);if($.color.copy(O.color).multiplyScalar(O.intensity),$.distance=O.distance,$.decay=O.decay,O.castShadow){let Y=O.shadow,J=t.get(O);J.shadowIntensity=Y.intensity,J.shadowBias=Y.bias,J.shadowNormalBias=Y.normalBias,J.shadowRadius=Y.radius,J.shadowMapSize=Y.mapSize,J.shadowCameraNear=Y.camera.near,J.shadowCameraFar=Y.camera.far,n.pointShadow[m]=J,n.pointShadowMap[m]=me,n.pointShadowMatrix[m]=O.shadow.matrix,T++}n.point[m]=$,m++}else if(O.isHemisphereLight){let $=e.get(O);$.skyColor.copy(O.color).multiplyScalar(ce),$.groundColor.copy(O.groundColor).multiplyScalar(ce),n.hemi[x]=$,x++}}S>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Ve.LTC_FLOAT_1,n.rectAreaLTC2=Ve.LTC_FLOAT_2):(n.rectAreaLTC1=Ve.LTC_HALF_1,n.rectAreaLTC2=Ve.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=u;let D=n.hash;(D.sunLength!==f||D.directionalLength!==g||D.pointLength!==m||D.spotLength!==y||D.rectAreaLength!==S||D.hemiLength!==x||D.numSunShadows!==p||D.numDirectionalShadows!==b||D.numPointShadows!==T||D.numSpotShadows!==P||D.numSpotMaps!==M||D.numLightProbes!==C)&&(n.sun.length=f,n.directional.length=g,n.spot.length=y,n.rectArea.length=S,n.point.length=m,n.hemi.length=x,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=_,n.sunShadowCascade.length=_,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.directionalShadowMatrix.length=b,n.pointShadow.length=T,n.pointShadowMap.length=T,n.pointShadowMatrix.length=T,n.spotShadow.length=P,n.spotShadowMap.length=P,n.spotLightMatrix.length=P+M-w,n.spotLightMap.length=M,n.numSpotLightShadowsWithMaps=w,n.numLightProbes=C,D.sunLength=f,D.directionalLength=g,D.pointLength=m,D.spotLength=y,D.rectAreaLength=S,D.hemiLength=x,D.numSunShadows=p,D.numDirectionalShadows=b,D.numPointShadows=T,D.numSpotShadows=P,D.numSpotMaps=M,D.numLightProbes=C,n.version=_S++)}function l(c,h){let d=0,u=0,f=0,p=0,_=0,g=0,m=h.matrixWorldInverse;for(let y=0,S=c.length;y<S;y++){let x=c[y];if(x.isSunLight){let b=n.sun[d];b.direction.setFromMatrixPosition(x.matrixWorld),b.direction.transformDirection(m),d++}else if(x.isDirectionalLight){let b=n.directional[u];b.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(m),u++}else if(x.isSpotLight){let b=n.spot[p];b.position.setFromMatrixPosition(x.matrixWorld),b.position.applyMatrix4(m),b.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(m),p++}else if(x.isRectAreaLight){let b=n.rectArea[_];b.position.setFromMatrixPosition(x.matrixWorld),b.position.applyMatrix4(m),a.identity(),r.copy(x.matrixWorld),r.premultiply(m),a.extractRotation(r),b.halfWidth.set(x.width*.5,0,0),b.halfHeight.set(0,x.height*.5,0),b.halfWidth.applyMatrix4(a),b.halfHeight.applyMatrix4(a),_++}else if(x.isPointLight){let b=n.point[f];b.position.setFromMatrixPosition(x.matrixWorld),b.position.applyMatrix4(m),f++}else if(x.isHemisphereLight){let b=n.hemi[g];b.direction.setFromMatrixPosition(x.matrixWorld),b.direction.transformDirection(m),g++}}}return{setup:o,setupView:l,state:n}}function mg(i){let e=new vS(i),t=[],n=[],s=[];function r(u){d.camera=u,t.length=0,n.length=0,s.length=0}function a(u){t.push(u)}function o(u){n.push(u)}function l(u){s.push(u)}function c(){e.setup(t)}function h(u){e.setupView(t,u)}let d={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:d,setupLights:c,setupLightsView:h,pushLight:a,pushShadow:o,pushLightProbeGrid:l}}function yS(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new mg(i),e.set(s,[o])):r>=a.length?(o=new mg(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var MS=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,SS=`uniform sampler2D shadow_pass;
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
}`,bS=[new L(1,0,0),new L(-1,0,0),new L(0,1,0),new L(0,-1,0),new L(0,0,1),new L(0,0,-1)],wS=[new L(0,-1,0),new L(0,-1,0),new L(0,0,1),new L(0,0,-1),new L(0,-1,0),new L(0,-1,0)],gg=new rt,pc=new L,$f=new L;function TS(i,e,t){let n=new Ti,s=new we,r=new we,a=new Rt,o=new ga,l=new _a,c={},h=t.maxTextureSize,d={[Ji]:xn,[xn]:Ji,[jt]:jt},u=new cn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new we},radius:{value:4}},vertexShader:MS,fragmentShader:SS}),f=u.clone();f.defines.HORIZONTAL_PASS=1;let p=new at;p.setAttribute("position",new bt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new Tt(p,u),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ta;let m=this.type;this.render=function(T,P,M){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||T.length===0)return;this.type===nf&&(Oe("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Ta);let w=i.getRenderTarget(),C=i.getActiveCubeFace(),D=i.getActiveMipmapLevel(),F=i.state;F.setBlending(gi),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let B=m!==this.type;B&&P.traverse(function(O){O.material&&(Array.isArray(O.material)?O.material.forEach(W=>W.needsUpdate=!0):O.material.needsUpdate=!0)});for(let O=0,W=T.length;O<W;O++){let ce=T[O],oe=ce.shadow;if(oe===void 0){Oe("WebGLShadowMap:",ce,"has no shadow.");continue}if(oe.autoUpdate===!1&&oe.needsUpdate===!1)continue;s.copy(oe.mapSize);let me=oe.getFrameExtents();s.multiply(me),r.copy(oe.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/me.x),s.x=r.x*me.x,oe.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/me.y),s.y=r.y*me.y,oe.mapSize.y=r.y));let $=i.state.buffers.depth.getReversed();if(oe.camera._reversedDepth=$,oe.map===null||B===!0){if(oe.map!==null&&(oe.map.depthTexture!==null&&(oe.map.depthTexture.dispose(),oe.map.depthTexture=null),oe.map.dispose()),this.type===dr){if(ce.isPointLight){Oe("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}oe.map=new ln(s.x,s.y,{format:ji,type:ii,minFilter:It,magFilter:It,generateMipmaps:!1}),oe.map.texture.name=ce.name+".shadowMap",oe.map.depthTexture=new Wi(s.x,s.y,gn),oe.map.depthTexture.name=ce.name+".shadowMapDepth",oe.map.depthTexture.format=di,oe.map.depthTexture.compareFunction=null,oe.map.depthTexture.minFilter=zt,oe.map.depthTexture.magFilter=zt}else ce.isPointLight?(oe.map=new _c(s.x),oe.map.depthTexture=new No(s.x,Zn)):(oe.map=new ln(s.x,s.y),oe.map.depthTexture=new Wi(s.x,s.y,Zn)),oe.map.depthTexture.name=ce.name+".shadowMap",oe.map.depthTexture.format=di,this.type===Ta?(oe.map.depthTexture.compareFunction=$?uc:hc,oe.map.depthTexture.minFilter=It,oe.map.depthTexture.magFilter=It):(oe.map.depthTexture.compareFunction=null,oe.map.depthTexture.minFilter=zt,oe.map.depthTexture.magFilter=zt);oe.camera.updateProjectionMatrix()}oe.map.isWebGLCubeRenderTarget!==!0&&(oe.map.width!==s.x||oe.map.height!==s.y)&&oe.map.setSize(s.x,s.y);let Y=oe.map.isWebGLCubeRenderTarget?6:oe.getViewportCount();ce.isPointLight!==!0&&oe.updateMatrices(ce,M);for(let J=0;J<Y;J++){let Q=oe.getCamera(J);if(ce.isPointLight){let fe=oe.camera,Pe=oe.matrix,Te=ce.distance||fe.far;Te!==fe.far&&(fe.far=Te,fe.updateProjectionMatrix()),pc.setFromMatrixPosition(ce.matrixWorld),fe.position.copy(pc),$f.copy(fe.position),$f.add(bS[J]),fe.up.copy(wS[J]),fe.lookAt($f),fe.updateMatrixWorld(),Pe.makeTranslation(-pc.x,-pc.y,-pc.z),gg.multiplyMatrices(fe.projectionMatrix,fe.matrixWorldInverse),oe._frustum.setFromProjectionMatrix(gg,fe.coordinateSystem,fe.reversedDepth)}if(oe.map.isWebGLCubeRenderTarget)i.setRenderTarget(oe.map,J),i.clear();else{J===0&&(i.setRenderTarget(oe.map),i.clear());let fe=oe.getViewport(J);a.set(r.x*fe.x,r.y*fe.y,r.x*fe.z,r.y*fe.w),F.viewport(a)}n=oe.getFrustum(J),x(P,M,Q,ce,this.type)}oe.isPointLightShadow!==!0&&this.type===dr&&y(oe,M),oe.needsUpdate=!1}m=this.type,g.needsUpdate=!1,i.setRenderTarget(w,C,D)};function y(T,P){let M=e.update(_);u.defines.VSM_SAMPLES!==T.blurSamples&&(u.defines.VSM_SAMPLES=T.blurSamples,f.defines.VSM_SAMPLES=T.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),T.mapPass===null?T.mapPass=new ln(s.x,s.y,{format:ji,type:ii}):(T.mapPass.width!==T.map.width||T.mapPass.height!==T.map.height)&&T.mapPass.setSize(T.map.width,T.map.height),u.uniforms.shadow_pass.value=T.map.depthTexture,u.uniforms.resolution.value.set(T.map.width,T.map.height),u.uniforms.radius.value=T.radius,i.setRenderTarget(T.mapPass),i.clear(),i.renderBufferDirect(P,null,M,u,_,null),f.uniforms.shadow_pass.value=T.mapPass.texture,f.uniforms.resolution.value.set(T.map.width,T.map.height),f.uniforms.radius.value=T.radius,i.setRenderTarget(T.map),i.clear(),i.renderBufferDirect(P,null,M,f,_,null)}function S(T,P,M,w){let C=null,D=M.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(D!==void 0)C=D;else if(C=M.isPointLight===!0?l:o,i.localClippingEnabled&&P.clipShadows===!0&&Array.isArray(P.clippingPlanes)&&P.clippingPlanes.length!==0||P.displacementMap&&P.displacementScale!==0||P.alphaMap&&P.alphaTest>0||P.map&&P.alphaTest>0||P.alphaToCoverage===!0){let F=C.uuid,B=P.uuid,O=c[F];O===void 0&&(O={},c[F]=O);let W=O[B];W===void 0&&(W=C.clone(),O[B]=W,P.addEventListener("dispose",b)),C=W}if(C.visible=P.visible,C.wireframe=P.wireframe,w===dr?C.side=P.shadowSide!==null?P.shadowSide:P.side:C.side=P.shadowSide!==null?P.shadowSide:d[P.side],C.alphaMap=P.alphaMap,C.alphaTest=P.alphaToCoverage===!0?.5:P.alphaTest,C.map=P.map,C.clipShadows=P.clipShadows,C.clippingPlanes=P.clippingPlanes,C.clipIntersection=P.clipIntersection,C.displacementMap=P.displacementMap,C.displacementScale=P.displacementScale,C.displacementBias=P.displacementBias,C.wireframeLinewidth=P.wireframeLinewidth,C.linewidth=P.linewidth,M.isPointLight===!0&&C.isMeshDistanceMaterial===!0){let F=i.properties.get(C);F.light=M}return C}function x(T,P,M,w,C){if(T.visible===!1)return;if(T.layers.test(P.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&C===dr)&&(!T.frustumCulled||T.intersectsFrustum(n))){T.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,T.matrixWorld);let B=e.update(T),O=T.material;if(Array.isArray(O)){let W=B.groups;for(let ce=0,oe=W.length;ce<oe;ce++){let me=W[ce],$=O[me.materialIndex];if($&&$.visible){let Y=S(T,$,w,C);T.onBeforeShadow(i,T,P,M,B,Y,me),i.renderBufferDirect(M,null,B,Y,T,me),T.onAfterShadow(i,T,P,M,B,Y,me)}}}else if(O.visible){let W=S(T,O,w,C);T.onBeforeShadow(i,T,P,M,B,W,null),i.renderBufferDirect(M,null,B,W,T,null),T.onAfterShadow(i,T,P,M,B,W,null)}}let F=T.children;for(let B=0,O=F.length;B<O;B++)x(F[B],P,M,w,C)}function b(T){T.target.removeEventListener("dispose",b);for(let M in c){let w=c[M],C=T.target.uuid;C in w&&(w[C].dispose(),delete w[C])}}}function AS(i,e){function t(){let H=!1,Ue=new Rt,pe=null,Ne=new Rt(0,0,0,0);return{setMask:function(ze){pe!==ze&&!H&&(i.colorMask(ze,ze,ze,ze),pe=ze)},setLocked:function(ze){H=ze},setClear:function(ze,be,Ke,Ze,vt){vt===!0&&(ze*=Ze,be*=Ze,Ke*=Ze),Ue.set(ze,be,Ke,Ze),Ne.equals(Ue)===!1&&(i.clearColor(ze,be,Ke,Ze),Ne.copy(Ue))},reset:function(){H=!1,pe=null,Ne.set(-1,0,0,0)}}}function n(){let H=!1,Ue=!1,pe=null,Ne=null,ze=null;return{setReversed:function(be){if(Ue!==be){let Ke=e.get("EXT_clip_control");be?Ke.clipControlEXT(Ke.LOWER_LEFT_EXT,Ke.ZERO_TO_ONE_EXT):Ke.clipControlEXT(Ke.LOWER_LEFT_EXT,Ke.NEGATIVE_ONE_TO_ONE_EXT),Ue=be;let Ze=ze;ze=null,this.setClear(Ze)}},getReversed:function(){return Ue},setTest:function(be){be?K(i.DEPTH_TEST):xe(i.DEPTH_TEST)},setMask:function(be){pe!==be&&!H&&(i.depthMask(be),pe=be)},setFunc:function(be){if(Ue&&(be=B0[be]),Ne!==be){switch(be){case fo:i.depthFunc(i.NEVER);break;case po:i.depthFunc(i.ALWAYS);break;case mo:i.depthFunc(i.LESS);break;case qs:i.depthFunc(i.LEQUAL);break;case go:i.depthFunc(i.EQUAL);break;case _o:i.depthFunc(i.GEQUAL);break;case xo:i.depthFunc(i.GREATER);break;case vo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Ne=be}},setLocked:function(be){H=be},setClear:function(be){ze!==be&&(ze=be,Ue&&(be=1-be),i.clearDepth(be))},reset:function(){H=!1,pe=null,Ne=null,ze=null,Ue=!1}}}function s(){let H=!1,Ue=null,pe=null,Ne=null,ze=null,be=null,Ke=null,Ze=null,vt=null;return{setTest:function(pt){H||(pt?K(i.STENCIL_TEST):xe(i.STENCIL_TEST))},setMask:function(pt){Ue!==pt&&!H&&(i.stencilMask(pt),Ue=pt)},setFunc:function(pt,Qt,yn){(pe!==pt||Ne!==Qt||ze!==yn)&&(i.stencilFunc(pt,Qt,yn),pe=pt,Ne=Qt,ze=yn)},setOp:function(pt,Qt,yn){(be!==pt||Ke!==Qt||Ze!==yn)&&(i.stencilOp(pt,Qt,yn),be=pt,Ke=Qt,Ze=yn)},setLocked:function(pt){H=pt},setClear:function(pt){vt!==pt&&(i.clearStencil(pt),vt=pt)},reset:function(){H=!1,Ue=null,pe=null,Ne=null,ze=null,be=null,Ke=null,Ze=null,vt=null}}}let r=new t,a=new n,o=new s,l=new WeakMap,c=new WeakMap,h={},d={},u={},f=new WeakMap,p=[],_=null,g=!1,m=null,y=null,S=null,x=null,b=null,T=null,P=null,M=new qe(0,0,0),w=0,C=!1,D=null,F=null,B=null,O=null,W=null,ce=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),oe=!1,me=0,$=i.getParameter(i.VERSION);$.indexOf("WebGL")!==-1?(me=parseFloat(/^WebGL (\d)/.exec($)[1]),oe=me>=1):$.indexOf("OpenGL ES")!==-1&&(me=parseFloat(/^OpenGL ES (\d)/.exec($)[1]),oe=me>=2);let Y=null,J={},Q=i.getParameter(i.SCISSOR_BOX),fe=i.getParameter(i.VIEWPORT),Pe=new Rt().fromArray(Q),Te=new Rt().fromArray(fe);function Me(H,Ue,pe,Ne){let ze=new Uint8Array(4),be=i.createTexture();i.bindTexture(H,be),i.texParameteri(H,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(H,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ke=0;Ke<pe;Ke++)H===i.TEXTURE_3D||H===i.TEXTURE_2D_ARRAY?i.texImage3D(Ue,0,i.RGBA,1,1,Ne,0,i.RGBA,i.UNSIGNED_BYTE,ze):i.texImage2D(Ue+Ke,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ze);return be}let q={};q[i.TEXTURE_2D]=Me(i.TEXTURE_2D,i.TEXTURE_2D,1),q[i.TEXTURE_CUBE_MAP]=Me(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),q[i.TEXTURE_2D_ARRAY]=Me(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),q[i.TEXTURE_3D]=Me(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),K(i.DEPTH_TEST),a.setFunc(qs),N(!1),re(Mu),K(i.CULL_FACE),_e(gi);function K(H){h[H]!==!0&&(i.enable(H),h[H]=!0)}function xe(H){h[H]!==!1&&(i.disable(H),h[H]=!1)}function ye(H,Ue){return u[H]!==Ue?(i.bindFramebuffer(H,Ue),u[H]=Ue,H===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=Ue),H===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=Ue),!0):!1}function Ae(H,Ue){let pe=p,Ne=!1;if(H){pe=f.get(Ue),pe===void 0&&(pe=[],f.set(Ue,pe));let ze=H.textures;if(pe.length!==ze.length||pe[0]!==i.COLOR_ATTACHMENT0){for(let be=0,Ke=ze.length;be<Ke;be++)pe[be]=i.COLOR_ATTACHMENT0+be;pe.length=ze.length,Ne=!0}}else pe[0]!==i.BACK&&(pe[0]=i.BACK,Ne=!0);Ne&&i.drawBuffers(pe)}function De(H){return _!==H?(i.useProgram(H),_=H,!0):!1}let nt={[Ps]:i.FUNC_ADD,[rf]:i.FUNC_SUBTRACT,[af]:i.FUNC_REVERSE_SUBTRACT};nt[of]=i.MIN,nt[lf]=i.MAX;let le={[cf]:i.ZERO,[hf]:i.ONE,[uf]:i.SRC_COLOR,[Tu]:i.SRC_ALPHA,[_f]:i.SRC_ALPHA_SATURATE,[mf]:i.DST_COLOR,[ff]:i.DST_ALPHA,[df]:i.ONE_MINUS_SRC_COLOR,[Au]:i.ONE_MINUS_SRC_ALPHA,[gf]:i.ONE_MINUS_DST_COLOR,[pf]:i.ONE_MINUS_DST_ALPHA,[xf]:i.CONSTANT_COLOR,[vf]:i.ONE_MINUS_CONSTANT_COLOR,[yf]:i.CONSTANT_ALPHA,[Mf]:i.ONE_MINUS_CONSTANT_ALPHA};function _e(H,Ue,pe,Ne,ze,be,Ke,Ze,vt,pt){if(H===gi){g===!0&&(xe(i.BLEND),g=!1);return}if(g===!1&&(K(i.BLEND),g=!0),H!==sf){if(H!==m||pt!==C){if((y!==Ps||b!==Ps)&&(i.blendEquation(i.FUNC_ADD),y=Ps,b=Ps),pt)switch(H){case fr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Su:i.blendFunc(i.ONE,i.ONE);break;case bu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case wu:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:et("WebGLState: Invalid blending: ",H);break}else switch(H){case fr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Su:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case bu:et("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case wu:et("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:et("WebGLState: Invalid blending: ",H);break}S=null,x=null,T=null,P=null,M.set(0,0,0),w=0,m=H,C=pt}return}ze=ze||Ue,be=be||pe,Ke=Ke||Ne,(Ue!==y||ze!==b)&&(i.blendEquationSeparate(nt[Ue],nt[ze]),y=Ue,b=ze),(pe!==S||Ne!==x||be!==T||Ke!==P)&&(i.blendFuncSeparate(le[pe],le[Ne],le[be],le[Ke]),S=pe,x=Ne,T=be,P=Ke),(Ze.equals(M)===!1||vt!==w)&&(i.blendColor(Ze.r,Ze.g,Ze.b,vt),M.copy(Ze),w=vt),m=H,C=!1}function ue(H,Ue){H.side===jt?xe(i.CULL_FACE):K(i.CULL_FACE);let pe=H.side===xn;Ue&&(pe=!pe),N(pe),H.blending===fr&&H.transparent===!1?_e(gi):_e(H.blending,H.blendEquation,H.blendSrc,H.blendDst,H.blendEquationAlpha,H.blendSrcAlpha,H.blendDstAlpha,H.blendColor,H.blendAlpha,H.premultipliedAlpha),a.setFunc(H.depthFunc),a.setTest(H.depthTest),a.setMask(H.depthWrite),r.setMask(H.colorWrite);let Ne=H.stencilWrite;o.setTest(Ne),Ne&&(o.setMask(H.stencilWriteMask),o.setFunc(H.stencilFunc,H.stencilRef,H.stencilFuncMask),o.setOp(H.stencilFail,H.stencilZFail,H.stencilZPass)),ae(H.polygonOffset,H.polygonOffsetFactor,H.polygonOffsetUnits),H.alphaToCoverage===!0?K(i.SAMPLE_ALPHA_TO_COVERAGE):xe(i.SAMPLE_ALPHA_TO_COVERAGE)}function N(H){D!==H&&(H?i.frontFace(i.CW):i.frontFace(i.CCW),D=H)}function re(H){H!==ef?(K(i.CULL_FACE),H!==F&&(H===Mu?i.cullFace(i.BACK):H===tf?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):xe(i.CULL_FACE),F=H}function de(H){H!==B&&(oe&&i.lineWidth(H),B=H)}function ae(H,Ue,pe){H?(K(i.POLYGON_OFFSET_FILL),(O!==Ue||W!==pe)&&(O=Ue,W=pe,a.getReversed()&&(Ue=-Ue),i.polygonOffset(Ue,pe))):xe(i.POLYGON_OFFSET_FILL)}function Ee(H){H?K(i.SCISSOR_TEST):xe(i.SCISSOR_TEST)}function k(H){H===void 0&&(H=i.TEXTURE0+ce-1),Y!==H&&(i.activeTexture(H),Y=H)}function R(H,Ue,pe){pe===void 0&&(Y===null?pe=i.TEXTURE0+ce-1:pe=Y);let Ne=J[pe];Ne===void 0&&(Ne={type:void 0,texture:void 0},J[pe]=Ne),(Ne.type!==H||Ne.texture!==Ue)&&(Y!==pe&&(i.activeTexture(pe),Y=pe),i.bindTexture(H,Ue||q[H]),Ne.type=H,Ne.texture=Ue)}function Z(){let H=J[Y];H!==void 0&&H.type!==void 0&&(i.bindTexture(H.type,null),H.type=void 0,H.texture=void 0)}function j(){try{i.compressedTexImage2D(...arguments)}catch(H){et("WebGLState:",H)}}function E(){try{i.compressedTexImage3D(...arguments)}catch(H){et("WebGLState:",H)}}function v(){try{i.texSubImage2D(...arguments)}catch(H){et("WebGLState:",H)}}function U(){try{i.texSubImage3D(...arguments)}catch(H){et("WebGLState:",H)}}function z(){try{i.compressedTexSubImage2D(...arguments)}catch(H){et("WebGLState:",H)}}function I(){try{i.compressedTexSubImage3D(...arguments)}catch(H){et("WebGLState:",H)}}function V(){try{i.texStorage2D(...arguments)}catch(H){et("WebGLState:",H)}}function ee(){try{i.texStorage3D(...arguments)}catch(H){et("WebGLState:",H)}}function X(){try{i.texImage2D(...arguments)}catch(H){et("WebGLState:",H)}}function te(){try{i.texImage3D(...arguments)}catch(H){et("WebGLState:",H)}}function Se(H){return d[H]!==void 0?d[H]:i.getParameter(H)}function Ce(H,Ue){d[H]!==Ue&&(i.pixelStorei(H,Ue),d[H]=Ue)}function Ie(H){Pe.equals(H)===!1&&(i.scissor(H.x,H.y,H.z,H.w),Pe.copy(H))}function Re(H){Te.equals(H)===!1&&(i.viewport(H.x,H.y,H.z,H.w),Te.copy(H))}function Fe(H,Ue){let pe=c.get(Ue);pe===void 0&&(pe=new WeakMap,c.set(Ue,pe));let Ne=pe.get(H);Ne===void 0&&(Ne=i.getUniformBlockIndex(Ue,H.name),pe.set(H,Ne))}function $e(H,Ue){let Ne=c.get(Ue).get(H);l.get(Ue)!==Ne&&(i.uniformBlockBinding(Ue,Ne,H.__bindingPointIndex),l.set(Ue,Ne))}function ot(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},d={},Y=null,J={},u={},f=new WeakMap,p=[],_=null,g=!1,m=null,y=null,S=null,x=null,b=null,T=null,P=null,M=new qe(0,0,0),w=0,C=!1,D=null,F=null,B=null,O=null,W=null,Pe.set(0,0,i.canvas.width,i.canvas.height),Te.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:K,disable:xe,bindFramebuffer:ye,drawBuffers:Ae,useProgram:De,setBlending:_e,setMaterial:ue,setFlipSided:N,setCullFace:re,setLineWidth:de,setPolygonOffset:ae,setScissorTest:Ee,activeTexture:k,bindTexture:R,unbindTexture:Z,compressedTexImage2D:j,compressedTexImage3D:E,texImage2D:X,texImage3D:te,pixelStorei:Ce,getParameter:Se,updateUBOMapping:Fe,uniformBlockBinding:$e,texStorage2D:V,texStorage3D:ee,texSubImage2D:v,texSubImage3D:U,compressedTexSubImage2D:z,compressedTexSubImage3D:I,scissor:Ie,viewport:Re,reset:ot}}function ES(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new we,h=new WeakMap,d=new Set,u,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function _(E,v){return p?new OffscreenCanvas(E,v):jr("canvas")}function g(E,v,U){let z=1,I=j(E);if((I.width>U||I.height>U)&&(z=U/Math.max(I.width,I.height)),z<1)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap||typeof VideoFrame<"u"&&E instanceof VideoFrame){let V=Math.floor(z*I.width),ee=Math.floor(z*I.height);u===void 0&&(u=_(V,ee));let X=v?_(V,ee):u;return X.width=V,X.height=ee,X.getContext("2d").drawImage(E,0,0,V,ee),Oe("WebGLRenderer: Texture has been resized from ("+I.width+"x"+I.height+") to ("+V+"x"+ee+")."),X}else return"data"in E&&Oe("WebGLRenderer: Image in DataTexture is too big ("+I.width+"x"+I.height+")."),E;return E}function m(E){return E.generateMipmaps}function y(E){i.generateMipmap(E)}function S(E){return E.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:E.isWebGL3DRenderTarget?i.TEXTURE_3D:E.isWebGLArrayRenderTarget||E.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function x(E,v,U,z,I,V=!1){if(E!==null){if(i[E]!==void 0)return i[E];Oe("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let ee;z&&(ee=e.get("EXT_texture_norm16"),ee||Oe("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let X=v;if(v===i.RED&&(U===i.FLOAT&&(X=i.R32F),U===i.HALF_FLOAT&&(X=i.R16F),U===i.UNSIGNED_BYTE&&(X=i.R8),U===i.UNSIGNED_SHORT&&ee&&(X=ee.R16_EXT),U===i.SHORT&&ee&&(X=ee.R16_SNORM_EXT)),v===i.RED_INTEGER&&(U===i.UNSIGNED_BYTE&&(X=i.R8UI),U===i.UNSIGNED_SHORT&&(X=i.R16UI),U===i.UNSIGNED_INT&&(X=i.R32UI),U===i.BYTE&&(X=i.R8I),U===i.SHORT&&(X=i.R16I),U===i.INT&&(X=i.R32I)),v===i.RG&&(U===i.FLOAT&&(X=i.RG32F),U===i.HALF_FLOAT&&(X=i.RG16F),U===i.UNSIGNED_BYTE&&(X=i.RG8),U===i.UNSIGNED_SHORT&&ee&&(X=ee.RG16_EXT),U===i.SHORT&&ee&&(X=ee.RG16_SNORM_EXT)),v===i.RG_INTEGER&&(U===i.UNSIGNED_BYTE&&(X=i.RG8UI),U===i.UNSIGNED_SHORT&&(X=i.RG16UI),U===i.UNSIGNED_INT&&(X=i.RG32UI),U===i.BYTE&&(X=i.RG8I),U===i.SHORT&&(X=i.RG16I),U===i.INT&&(X=i.RG32I)),v===i.RGB_INTEGER&&(U===i.UNSIGNED_BYTE&&(X=i.RGB8UI),U===i.UNSIGNED_SHORT&&(X=i.RGB16UI),U===i.UNSIGNED_INT&&(X=i.RGB32UI),U===i.BYTE&&(X=i.RGB8I),U===i.SHORT&&(X=i.RGB16I),U===i.INT&&(X=i.RGB32I)),v===i.RGBA_INTEGER&&(U===i.UNSIGNED_BYTE&&(X=i.RGBA8UI),U===i.UNSIGNED_SHORT&&(X=i.RGBA16UI),U===i.UNSIGNED_INT&&(X=i.RGBA32UI),U===i.BYTE&&(X=i.RGBA8I),U===i.SHORT&&(X=i.RGBA16I),U===i.INT&&(X=i.RGBA32I)),v===i.RGB&&(U===i.UNSIGNED_SHORT&&ee&&(X=ee.RGB16_EXT),U===i.SHORT&&ee&&(X=ee.RGB16_SNORM_EXT),U===i.UNSIGNED_INT_5_9_9_9_REV&&(X=i.RGB9_E5),U===i.UNSIGNED_INT_10F_11F_11F_REV&&(X=i.R11F_G11F_B10F)),v===i.RGBA){let te=V?Kr:gt.getTransfer(I);U===i.FLOAT&&(X=i.RGBA32F),U===i.HALF_FLOAT&&(X=i.RGBA16F),U===i.UNSIGNED_BYTE&&(X=te===At?i.SRGB8_ALPHA8:i.RGBA8),U===i.UNSIGNED_SHORT&&ee&&(X=ee.RGBA16_EXT),U===i.SHORT&&ee&&(X=ee.RGBA16_SNORM_EXT),U===i.UNSIGNED_SHORT_4_4_4_4&&(X=i.RGBA4),U===i.UNSIGNED_SHORT_5_5_5_1&&(X=i.RGB5_A1)}return(X===i.R16F||X===i.R32F||X===i.RG16F||X===i.RG32F||X===i.RGBA16F||X===i.RGBA32F)&&e.get("EXT_color_buffer_float"),X}function b(E,v){let U;return E?v===null||v===Zn||v===_r?U=i.DEPTH24_STENCIL8:v===gn?U=i.DEPTH32F_STENCIL8:v===gr&&(U=i.DEPTH24_STENCIL8,Oe("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===Zn||v===_r?U=i.DEPTH_COMPONENT24:v===gn?U=i.DEPTH_COMPONENT32F:v===gr&&(U=i.DEPTH_COMPONENT16),U}function T(E,v){return m(E)===!0||E.isFramebufferTexture&&E.minFilter!==zt&&E.minFilter!==It?Math.log2(Math.max(v.width,v.height))+1:E.mipmaps!==void 0&&E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?v.mipmaps.length:1}function P(E){let v=E.target;v.removeEventListener("dispose",P),w(v),v.isVideoTexture&&h.delete(v),v.isHTMLTexture&&d.delete(v)}function M(E){let v=E.target;v.removeEventListener("dispose",M),D(v)}function w(E){let v=n.get(E);if(v.__webglInit===void 0)return;let U=E.source,z=f.get(U);if(z){let I=z[v.__cacheKey];I.usedTimes--,I.usedTimes===0&&C(E),Object.keys(z).length===0&&f.delete(U)}n.remove(E)}function C(E){let v=n.get(E);i.deleteTexture(v.__webglTexture);let U=E.source,z=f.get(U);delete z[v.__cacheKey],a.memory.textures--}function D(E){let v=n.get(E);if(E.depthTexture&&(E.depthTexture.dispose(),n.remove(E.depthTexture)),E.isWebGLCubeRenderTarget)for(let z=0;z<6;z++){if(Array.isArray(v.__webglFramebuffer[z]))for(let I=0;I<v.__webglFramebuffer[z].length;I++)i.deleteFramebuffer(v.__webglFramebuffer[z][I]);else i.deleteFramebuffer(v.__webglFramebuffer[z]);v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer[z])}else{if(Array.isArray(v.__webglFramebuffer))for(let z=0;z<v.__webglFramebuffer.length;z++)i.deleteFramebuffer(v.__webglFramebuffer[z]);else i.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&i.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let z=0;z<v.__webglColorRenderbuffer.length;z++)v.__webglColorRenderbuffer[z]&&i.deleteRenderbuffer(v.__webglColorRenderbuffer[z]);v.__webglDepthRenderbuffer&&i.deleteRenderbuffer(v.__webglDepthRenderbuffer)}let U=E.textures;for(let z=0,I=U.length;z<I;z++){let V=n.get(U[z]);V.__webglTexture&&(i.deleteTexture(V.__webglTexture),a.memory.textures--),n.remove(U[z])}n.remove(E)}let F=0;function B(){F=0}function O(){return F}function W(E){F=E}function ce(){let E=F;return E>=s.maxTextures&&Oe("WebGLTextures: Trying to use "+(E+1)+" texture units while this GPU supports only "+s.maxTextures),F+=1,E}function oe(E){let v=[];return v.push(E.wrapS),v.push(E.wrapT),v.push(E.wrapR||0),v.push(E.magFilter),v.push(E.minFilter),v.push(E.anisotropy),v.push(E.internalFormat),v.push(E.format),v.push(E.type),v.push(E.generateMipmaps),v.push(E.premultiplyAlpha),v.push(E.flipY),v.push(E.unpackAlignment),v.push(E.colorSpace),v.join()}function me(E,v){let U=n.get(E);if(E.isVideoTexture&&R(E),E.isRenderTargetTexture===!1&&E.isExternalTexture!==!0&&E.version>0&&U.__version!==E.version){let z=E.image;if(z===null)Oe("WebGLRenderer: Texture marked for update but no image data found.");else if(z.complete===!1)Oe("WebGLRenderer: Texture marked for update but image is incomplete");else{xe(U,E,v);return}}else E.isExternalTexture&&(U.__webglTexture=E.sourceTexture?E.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,U.__webglTexture,i.TEXTURE0+v)}function $(E,v){let U=n.get(E);if(E.isRenderTargetTexture===!1&&E.version>0&&U.__version!==E.version){xe(U,E,v);return}else E.isExternalTexture&&(U.__webglTexture=E.sourceTexture?E.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,U.__webglTexture,i.TEXTURE0+v)}function Y(E,v){let U=n.get(E);if(E.isRenderTargetTexture===!1&&E.version>0&&U.__version!==E.version){xe(U,E,v);return}t.bindTexture(i.TEXTURE_3D,U.__webglTexture,i.TEXTURE0+v)}function J(E,v){let U=n.get(E);if(E.isCubeDepthTexture!==!0&&E.version>0&&U.__version!==E.version){ye(U,E,v);return}t.bindTexture(i.TEXTURE_CUBE_MAP,U.__webglTexture,i.TEXTURE0+v)}let Q={[_s]:i.REPEAT,[wn]:i.CLAMP_TO_EDGE,[Yr]:i.MIRRORED_REPEAT},fe={[zt]:i.NEAREST,[Nu]:i.NEAREST_MIPMAP_NEAREST,[mr]:i.NEAREST_MIPMAP_LINEAR,[It]:i.LINEAR,[Ra]:i.LINEAR_MIPMAP_NEAREST,[xi]:i.LINEAR_MIPMAP_LINEAR},Pe={[If]:i.NEVER,[Ff]:i.ALWAYS,[Lf]:i.LESS,[hc]:i.LEQUAL,[Df]:i.EQUAL,[uc]:i.GEQUAL,[Nf]:i.GREATER,[Uf]:i.NOTEQUAL};function Te(E,v){if(v.type===gn&&e.has("OES_texture_float_linear")===!1&&(v.magFilter===It||v.magFilter===Ra||v.magFilter===mr||v.magFilter===xi||v.minFilter===It||v.minFilter===Ra||v.minFilter===mr||v.minFilter===xi)&&Oe("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(E,i.TEXTURE_WRAP_S,Q[v.wrapS]),i.texParameteri(E,i.TEXTURE_WRAP_T,Q[v.wrapT]),(E===i.TEXTURE_3D||E===i.TEXTURE_2D_ARRAY)&&i.texParameteri(E,i.TEXTURE_WRAP_R,Q[v.wrapR]),i.texParameteri(E,i.TEXTURE_MAG_FILTER,fe[v.magFilter]),i.texParameteri(E,i.TEXTURE_MIN_FILTER,fe[v.minFilter]),v.compareFunction&&(i.texParameteri(E,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(E,i.TEXTURE_COMPARE_FUNC,Pe[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===zt||v.minFilter!==mr&&v.minFilter!==xi||v.type===gn&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||n.get(v).__currentAnisotropy){let U=e.get("EXT_texture_filter_anisotropic");i.texParameterf(E,U.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,s.getMaxAnisotropy())),n.get(v).__currentAnisotropy=v.anisotropy}}}function Me(E,v){let U=!1;E.__webglInit===void 0&&(E.__webglInit=!0,v.addEventListener("dispose",P));let z=v.source,I=f.get(z);I===void 0&&(I={},f.set(z,I));let V=oe(v);if(V!==E.__cacheKey){I[V]===void 0&&(I[V]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,U=!0),I[V].usedTimes++;let ee=I[E.__cacheKey];ee!==void 0&&(I[E.__cacheKey].usedTimes--,ee.usedTimes===0&&C(v)),E.__cacheKey=V,E.__webglTexture=I[V].texture}return U}function q(E,v,U){return Math.floor(Math.floor(E/U)/v)}function K(E,v,U,z){let V=E.updateRanges;if(V.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,v.width,v.height,U,z,v.data);else{V.sort((Ce,Ie)=>Ce.start-Ie.start);let ee=0;for(let Ce=1;Ce<V.length;Ce++){let Ie=V[ee],Re=V[Ce],Fe=Ie.start+Ie.count,$e=q(Re.start,v.width,4),ot=q(Ie.start,v.width,4);Re.start<=Fe+1&&$e===ot&&q(Re.start+Re.count-1,v.width,4)===$e?Ie.count=Math.max(Ie.count,Re.start+Re.count-Ie.start):(++ee,V[ee]=Re)}V.length=ee+1;let X=t.getParameter(i.UNPACK_ROW_LENGTH),te=t.getParameter(i.UNPACK_SKIP_PIXELS),Se=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,v.width);for(let Ce=0,Ie=V.length;Ce<Ie;Ce++){let Re=V[Ce],Fe=Math.floor(Re.start/4),$e=Math.ceil(Re.count/4),ot=Fe%v.width,H=Math.floor(Fe/v.width),Ue=$e,pe=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,ot),t.pixelStorei(i.UNPACK_SKIP_ROWS,H),t.texSubImage2D(i.TEXTURE_2D,0,ot,H,Ue,pe,U,z,v.data)}E.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,X),t.pixelStorei(i.UNPACK_SKIP_PIXELS,te),t.pixelStorei(i.UNPACK_SKIP_ROWS,Se)}}function xe(E,v,U){let z=i.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(z=i.TEXTURE_2D_ARRAY),v.isData3DTexture&&(z=i.TEXTURE_3D);let I=Me(E,v),V=v.source;t.bindTexture(z,E.__webglTexture,i.TEXTURE0+U);let ee=n.get(V);if(V.version!==ee.__version||I===!0){if(t.activeTexture(i.TEXTURE0+U),(typeof ImageBitmap<"u"&&v.image instanceof ImageBitmap)===!1){let pe=gt.getPrimaries(gt.workingColorSpace),Ne=v.colorSpace===Ri?null:gt.getPrimaries(v.colorSpace),ze=v.colorSpace===Ri||pe===Ne?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ze)}t.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment);let te=g(v.image,!1,s.maxTextureSize);te=Z(v,te);let Se=r.convert(v.format,v.colorSpace),Ce=r.convert(v.type),Ie=x(v.internalFormat,Se,Ce,v.normalized,v.colorSpace,v.isVideoTexture);Te(z,v);let Re,Fe=v.mipmaps,$e=v.isVideoTexture!==!0,ot=ee.__version===void 0||I===!0,H=V.dataReady,Ue=T(v,te);if(v.isDepthTexture)Ie=b(v.format===Ki,v.type),ot&&($e?t.texStorage2D(i.TEXTURE_2D,1,Ie,te.width,te.height):t.texImage2D(i.TEXTURE_2D,0,Ie,te.width,te.height,0,Se,Ce,null));else if(v.isDataTexture)if(Fe.length>0){$e&&ot&&t.texStorage2D(i.TEXTURE_2D,Ue,Ie,Fe[0].width,Fe[0].height);for(let pe=0,Ne=Fe.length;pe<Ne;pe++)Re=Fe[pe],$e?H&&t.texSubImage2D(i.TEXTURE_2D,pe,0,0,Re.width,Re.height,Se,Ce,Re.data):t.texImage2D(i.TEXTURE_2D,pe,Ie,Re.width,Re.height,0,Se,Ce,Re.data);v.generateMipmaps=!1}else $e?(ot&&t.texStorage2D(i.TEXTURE_2D,Ue,Ie,te.width,te.height),H&&K(v,te,Se,Ce)):t.texImage2D(i.TEXTURE_2D,0,Ie,te.width,te.height,0,Se,Ce,te.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){$e&&ot&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ue,Ie,Fe[0].width,Fe[0].height,te.depth);for(let pe=0,Ne=Fe.length;pe<Ne;pe++)if(Re=Fe[pe],v.format!==_n)if(Se!==null)if($e){if(H)if(v.layerUpdates.size>0){let ze=Hu(Re.width,Re.height,v.format,v.type);for(let be of v.layerUpdates){let Ke=Re.data.subarray(be*ze/Re.data.BYTES_PER_ELEMENT,(be+1)*ze/Re.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,pe,0,0,be,Re.width,Re.height,1,Se,Ke)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,pe,0,0,0,Re.width,Re.height,te.depth,Se,Re.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,pe,Ie,Re.width,Re.height,te.depth,0,Re.data,0,0);else Oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else $e?H&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,pe,0,0,0,Re.width,Re.height,te.depth,Se,Ce,Re.data):t.texImage3D(i.TEXTURE_2D_ARRAY,pe,Ie,Re.width,Re.height,te.depth,0,Se,Ce,Re.data);v.layerUpdates.size>0&&v.clearLayerUpdates()}else{$e&&ot&&t.texStorage2D(i.TEXTURE_2D,Ue,Ie,Fe[0].width,Fe[0].height);for(let pe=0,Ne=Fe.length;pe<Ne;pe++)Re=Fe[pe],v.format!==_n?Se!==null?$e?H&&t.compressedTexSubImage2D(i.TEXTURE_2D,pe,0,0,Re.width,Re.height,Se,Re.data):t.compressedTexImage2D(i.TEXTURE_2D,pe,Ie,Re.width,Re.height,0,Re.data):Oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):$e?H&&t.texSubImage2D(i.TEXTURE_2D,pe,0,0,Re.width,Re.height,Se,Ce,Re.data):t.texImage2D(i.TEXTURE_2D,pe,Ie,Re.width,Re.height,0,Se,Ce,Re.data)}else if(v.isDataArrayTexture)if($e){if(ot&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ue,Ie,te.width,te.height,te.depth),H)if(v.layerUpdates.size>0){let pe=Hu(te.width,te.height,v.format,v.type);for(let Ne of v.layerUpdates){let ze=te.data.subarray(Ne*pe/te.data.BYTES_PER_ELEMENT,(Ne+1)*pe/te.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Ne,te.width,te.height,1,Se,Ce,ze)}v.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,te.width,te.height,te.depth,Se,Ce,te.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Ie,te.width,te.height,te.depth,0,Se,Ce,te.data);else if(v.isData3DTexture)$e?(ot&&t.texStorage3D(i.TEXTURE_3D,Ue,Ie,te.width,te.height,te.depth),H&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,te.width,te.height,te.depth,Se,Ce,te.data)):t.texImage3D(i.TEXTURE_3D,0,Ie,te.width,te.height,te.depth,0,Se,Ce,te.data);else if(v.isFramebufferTexture){if(ot)if($e)t.texStorage2D(i.TEXTURE_2D,Ue,Ie,te.width,te.height);else{let pe=te.width,Ne=te.height;for(let ze=0;ze<Ue;ze++)t.texImage2D(i.TEXTURE_2D,ze,Ie,pe,Ne,0,Se,Ce,null),pe>>=1,Ne>>=1}}else if(v.isHTMLTexture){if("texElementImage2D"in i){let pe=i.canvas;if(pe.hasAttribute("layoutsubtree")||pe.setAttribute("layoutsubtree","true"),te.parentNode!==pe){pe.appendChild(te),d.add(v),pe.onpaint=Ne=>{let ze=Ne.changedElements;for(let be of d)ze.includes(be.image)&&(be.needsUpdate=!0)},pe.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,te);else{let ze=i.RGBA,be=i.RGBA,Ke=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,ze,be,Ke,te)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(Fe.length>0){if($e&&ot){let pe=j(Fe[0]);t.texStorage2D(i.TEXTURE_2D,Ue,Ie,pe.width,pe.height)}for(let pe=0,Ne=Fe.length;pe<Ne;pe++)Re=Fe[pe],$e?H&&t.texSubImage2D(i.TEXTURE_2D,pe,0,0,Se,Ce,Re):t.texImage2D(i.TEXTURE_2D,pe,Ie,Se,Ce,Re);v.generateMipmaps=!1}else if($e){if(ot){let pe=j(te);t.texStorage2D(i.TEXTURE_2D,Ue,Ie,pe.width,pe.height)}H&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Se,Ce,te)}else t.texImage2D(i.TEXTURE_2D,0,Ie,Se,Ce,te);m(v)&&y(z),ee.__version=V.version,v.onUpdate&&v.onUpdate(v)}E.__version=v.version}function ye(E,v,U){if(v.image.length!==6)return;let z=Me(E,v),I=v.source;t.bindTexture(i.TEXTURE_CUBE_MAP,E.__webglTexture,i.TEXTURE0+U);let V=n.get(I);if(I.version!==V.__version||z===!0){t.activeTexture(i.TEXTURE0+U);let ee=gt.getPrimaries(gt.workingColorSpace),X=v.colorSpace===Ri?null:gt.getPrimaries(v.colorSpace),te=v.colorSpace===Ri||ee===X?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,te);let Se=v.isCompressedTexture||v.image[0].isCompressedTexture,Ce=v.image[0]&&v.image[0].isDataTexture,Ie=[];for(let be=0;be<6;be++)!Se&&!Ce?Ie[be]=g(v.image[be],!0,s.maxCubemapSize):Ie[be]=Ce?v.image[be].image:v.image[be],Ie[be]=Z(v,Ie[be]);let Re=Ie[0],Fe=r.convert(v.format,v.colorSpace),$e=r.convert(v.type),ot=x(v.internalFormat,Fe,$e,v.normalized,v.colorSpace),H=v.isVideoTexture!==!0,Ue=V.__version===void 0||z===!0,pe=I.dataReady,Ne=T(v,Re);Te(i.TEXTURE_CUBE_MAP,v);let ze;if(Se){H&&Ue&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Ne,ot,Re.width,Re.height);for(let be=0;be<6;be++){ze=Ie[be].mipmaps;for(let Ke=0;Ke<ze.length;Ke++){let Ze=ze[Ke];v.format!==_n?Fe!==null?H?pe&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+be,Ke,0,0,Ze.width,Ze.height,Fe,Ze.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+be,Ke,ot,Ze.width,Ze.height,0,Ze.data):Oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):H?pe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+be,Ke,0,0,Ze.width,Ze.height,Fe,$e,Ze.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+be,Ke,ot,Ze.width,Ze.height,0,Fe,$e,Ze.data)}}}else{if(ze=v.mipmaps,H&&Ue){ze.length>0&&Ne++;let be=j(Ie[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Ne,ot,be.width,be.height)}for(let be=0;be<6;be++)if(Ce){H?pe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+be,0,0,0,Ie[be].width,Ie[be].height,Fe,$e,Ie[be].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+be,0,ot,Ie[be].width,Ie[be].height,0,Fe,$e,Ie[be].data);for(let Ke=0;Ke<ze.length;Ke++){let vt=ze[Ke].image[be].image;H?pe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+be,Ke+1,0,0,vt.width,vt.height,Fe,$e,vt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+be,Ke+1,ot,vt.width,vt.height,0,Fe,$e,vt.data)}}else{H?pe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+be,0,0,0,Fe,$e,Ie[be]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+be,0,ot,Fe,$e,Ie[be]);for(let Ke=0;Ke<ze.length;Ke++){let Ze=ze[Ke];H?pe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+be,Ke+1,0,0,Fe,$e,Ze.image[be]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+be,Ke+1,ot,Fe,$e,Ze.image[be])}}}m(v)&&y(i.TEXTURE_CUBE_MAP),V.__version=I.version,v.onUpdate&&v.onUpdate(v)}E.__version=v.version}function Ae(E,v,U,z,I,V){let ee=r.convert(U.format,U.colorSpace),X=r.convert(U.type),te=x(U.internalFormat,ee,X,U.normalized,U.colorSpace),Se=n.get(v),Ce=n.get(U);if(Ce.__renderTarget=v,!Se.__hasExternalTextures){let Ie=Math.max(1,v.width>>V),Re=Math.max(1,v.height>>V);I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY?t.texImage3D(I,V,te,Ie,Re,v.depth,0,ee,X,null):t.texImage2D(I,V,te,Ie,Re,0,ee,X,null)}t.bindFramebuffer(i.FRAMEBUFFER,E),k(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,z,I,Ce.__webglTexture,0,Ee(v)):(I===i.TEXTURE_2D||I>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&I<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,z,I,Ce.__webglTexture,V),t.bindFramebuffer(i.FRAMEBUFFER,null)}function De(E,v,U){if(i.bindRenderbuffer(i.RENDERBUFFER,E),v.depthBuffer){let z=v.depthTexture,I=z&&z.isDepthTexture?z.type:null,V=b(v.stencilBuffer,I),ee=v.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;k(v)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ee(v),V,v.width,v.height):U?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ee(v),V,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,V,v.width,v.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ee,i.RENDERBUFFER,E)}else{let z=v.textures;for(let I=0;I<z.length;I++){let V=z[I],ee=r.convert(V.format,V.colorSpace),X=r.convert(V.type),te=x(V.internalFormat,ee,X,V.normalized,V.colorSpace);k(v)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ee(v),te,v.width,v.height):U?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ee(v),te,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,te,v.width,v.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function nt(E,v,U){let z=v.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,E),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let I=n.get(v.depthTexture);if(I.__renderTarget=v,(!I.__webglTexture||v.depthTexture.image.width!==v.width||v.depthTexture.image.height!==v.height)&&(v.depthTexture.image.width=v.width,v.depthTexture.image.height=v.height,v.depthTexture.needsUpdate=!0),z){if(I.__webglInit===void 0&&(I.__webglInit=!0,v.depthTexture.addEventListener("dispose",P)),I.__webglTexture===void 0){I.__webglTexture=i.createTexture(),t.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture),Te(i.TEXTURE_CUBE_MAP,v.depthTexture);let Se=r.convert(v.depthTexture.format),Ce=r.convert(v.depthTexture.type),Ie;v.depthTexture.format===di?Ie=i.DEPTH_COMPONENT24:v.depthTexture.format===Ki&&(Ie=i.DEPTH24_STENCIL8);for(let Re=0;Re<6;Re++)i.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Re,0,Ie,v.width,v.height,0,Se,Ce,null)}}else me(v.depthTexture,0);let V=I.__webglTexture,ee=Ee(v),X=z?i.TEXTURE_CUBE_MAP_POSITIVE_X+U:i.TEXTURE_2D,te=v.depthTexture.format===Ki?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(v.depthTexture.format===di)k(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,te,X,V,0,ee):i.framebufferTexture2D(i.FRAMEBUFFER,te,X,V,0);else if(v.depthTexture.format===Ki)k(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,te,X,V,0,ee):i.framebufferTexture2D(i.FRAMEBUFFER,te,X,V,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function le(E){let v=n.get(E),U=E.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==E.depthTexture){let z=E.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),z){let I=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,z.removeEventListener("dispose",I)};z.addEventListener("dispose",I),v.__depthDisposeCallback=I}v.__boundDepthTexture=z}if(E.depthTexture&&!v.__autoAllocateDepthBuffer)if(U)for(let z=0;z<6;z++)nt(v.__webglFramebuffer[z],E,z);else{let z=E.texture.mipmaps;z&&z.length>0?nt(v.__webglFramebuffer[0],E,0):nt(v.__webglFramebuffer,E,0)}else if(U){v.__webglDepthbuffer=[];for(let z=0;z<6;z++)if(t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[z]),v.__webglDepthbuffer[z]===void 0)v.__webglDepthbuffer[z]=i.createRenderbuffer(),De(v.__webglDepthbuffer[z],E,!1);else{let I=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,V=v.__webglDepthbuffer[z];i.bindRenderbuffer(i.RENDERBUFFER,V),i.framebufferRenderbuffer(i.FRAMEBUFFER,I,i.RENDERBUFFER,V)}}else{let z=E.texture.mipmaps;if(z&&z.length>0?t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=i.createRenderbuffer(),De(v.__webglDepthbuffer,E,!1);else{let I=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,V=v.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,V),i.framebufferRenderbuffer(i.FRAMEBUFFER,I,i.RENDERBUFFER,V)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function _e(E,v,U){let z=n.get(E);v!==void 0&&Ae(z.__webglFramebuffer,E,E.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),U!==void 0&&le(E)}function ue(E){let v=E.texture,U=n.get(E),z=n.get(v);E.addEventListener("dispose",M);let I=E.textures,V=E.isWebGLCubeRenderTarget===!0,ee=I.length>1;if(ee||(z.__webglTexture===void 0&&(z.__webglTexture=i.createTexture()),z.__version=v.version,a.memory.textures++),V){U.__webglFramebuffer=[];for(let X=0;X<6;X++)if(v.mipmaps&&v.mipmaps.length>0){U.__webglFramebuffer[X]=[];for(let te=0;te<v.mipmaps.length;te++)U.__webglFramebuffer[X][te]=i.createFramebuffer()}else U.__webglFramebuffer[X]=i.createFramebuffer()}else{if(v.mipmaps&&v.mipmaps.length>0){U.__webglFramebuffer=[];for(let X=0;X<v.mipmaps.length;X++)U.__webglFramebuffer[X]=i.createFramebuffer()}else U.__webglFramebuffer=i.createFramebuffer();if(ee)for(let X=0,te=I.length;X<te;X++){let Se=n.get(I[X]);Se.__webglTexture===void 0&&(Se.__webglTexture=i.createTexture(),a.memory.textures++)}if(E.samples>0&&k(E)===!1){U.__webglMultisampledFramebuffer=i.createFramebuffer(),U.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,U.__webglMultisampledFramebuffer);for(let X=0;X<I.length;X++){let te=I[X];U.__webglColorRenderbuffer[X]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,U.__webglColorRenderbuffer[X]);let Se=r.convert(te.format,te.colorSpace),Ce=r.convert(te.type),Ie=x(te.internalFormat,Se,Ce,te.normalized,te.colorSpace,E.isXRRenderTarget===!0),Re=Ee(E);i.renderbufferStorageMultisample(i.RENDERBUFFER,Re,Ie,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+X,i.RENDERBUFFER,U.__webglColorRenderbuffer[X])}i.bindRenderbuffer(i.RENDERBUFFER,null),E.depthBuffer&&(U.__webglDepthRenderbuffer=i.createRenderbuffer(),De(U.__webglDepthRenderbuffer,E,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(V){t.bindTexture(i.TEXTURE_CUBE_MAP,z.__webglTexture),Te(i.TEXTURE_CUBE_MAP,v);for(let X=0;X<6;X++)if(v.mipmaps&&v.mipmaps.length>0)for(let te=0;te<v.mipmaps.length;te++)Ae(U.__webglFramebuffer[X][te],E,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+X,te);else Ae(U.__webglFramebuffer[X],E,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0);m(v)&&y(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ee){for(let X=0,te=I.length;X<te;X++){let Se=I[X],Ce=n.get(Se),Ie=i.TEXTURE_2D;(E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(Ie=E.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Ie,Ce.__webglTexture),Te(Ie,Se),Ae(U.__webglFramebuffer,E,Se,i.COLOR_ATTACHMENT0+X,Ie,0),m(Se)&&y(Ie)}t.unbindTexture()}else{let X=i.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(X=E.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(X,z.__webglTexture),Te(X,v),v.mipmaps&&v.mipmaps.length>0)for(let te=0;te<v.mipmaps.length;te++)Ae(U.__webglFramebuffer[te],E,v,i.COLOR_ATTACHMENT0,X,te);else Ae(U.__webglFramebuffer,E,v,i.COLOR_ATTACHMENT0,X,0);m(v)&&y(X),t.unbindTexture()}E.depthBuffer&&le(E)}function N(E){let v=E.textures;for(let U=0,z=v.length;U<z;U++){let I=v[U];if(m(I)){let V=S(E),ee=n.get(I).__webglTexture;t.bindTexture(V,ee),y(V),t.unbindTexture()}}}let re=[],de=[];function ae(E){if(E.samples>0){if(k(E)===!1){let v=E.textures,U=E.width,z=E.height,I=i.COLOR_BUFFER_BIT,V=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ee=n.get(E),X=v.length>1;if(X)for(let Se=0;Se<v.length;Se++)t.bindFramebuffer(i.FRAMEBUFFER,ee.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Se,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,ee.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Se,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,ee.__webglMultisampledFramebuffer);let te=E.texture.mipmaps;te&&te.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ee.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ee.__webglFramebuffer);for(let Se=0;Se<v.length;Se++){if(E.resolveDepthBuffer&&(E.depthBuffer&&(I|=i.DEPTH_BUFFER_BIT),E.stencilBuffer&&E.resolveStencilBuffer&&(I|=i.STENCIL_BUFFER_BIT)),X){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ee.__webglColorRenderbuffer[Se]);let Ce=n.get(v[Se]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Ce,0)}i.blitFramebuffer(0,0,U,z,0,0,U,z,I,i.NEAREST),l===!0&&(re.length=0,de.length=0,re.push(i.COLOR_ATTACHMENT0+Se),E.depthBuffer&&E.storeMultisampledDepthBuffer===!1&&(re.push(V),de.push(V),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,de)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,re))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),X)for(let Se=0;Se<v.length;Se++){t.bindFramebuffer(i.FRAMEBUFFER,ee.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Se,i.RENDERBUFFER,ee.__webglColorRenderbuffer[Se]);let Ce=n.get(v[Se]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,ee.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Se,i.TEXTURE_2D,Ce,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ee.__webglMultisampledFramebuffer)}else if(E.depthBuffer&&E.storeMultisampledDepthBuffer===!1&&l){let v=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[v])}}}function Ee(E){return Math.min(s.maxSamples,E.samples)}function k(E){let v=n.get(E);return E.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function R(E){let v=a.render.frame;h.get(E)!==v&&(h.set(E,v),E.update())}function Z(E,v){let U=E.colorSpace,z=E.format,I=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||U!==$r&&U!==Ri&&(gt.getTransfer(U)===At?(z!==_n||I!==Rn)&&Oe("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):et("WebGLTextures: Unsupported texture color space:",U)),v}function j(E){return typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement?(c.width=E.naturalWidth||E.width,c.height=E.naturalHeight||E.height):typeof VideoFrame<"u"&&E instanceof VideoFrame?(c.width=E.displayWidth,c.height=E.displayHeight):(c.width=E.width,c.height=E.height),c}this.allocateTextureUnit=ce,this.resetTextureUnits=B,this.getTextureUnits=O,this.setTextureUnits=W,this.setTexture2D=me,this.setTexture2DArray=$,this.setTexture3D=Y,this.setTextureCube=J,this.rebindTextures=_e,this.setupRenderTarget=ue,this.updateRenderTargetMipmap=N,this.updateMultisampleRenderTarget=ae,this.setupDepthRenderbuffer=le,this.setupFrameBufferTexture=Ae,this.useMultisampledRTT=k,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function bg(i,e){function t(n,s=Ri){let r,a=gt.getTransfer(s);if(n===Rn)return i.UNSIGNED_BYTE;if(n===Cl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Rl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Ou)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Bu)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Uu)return i.BYTE;if(n===Fu)return i.SHORT;if(n===gr)return i.UNSIGNED_SHORT;if(n===El)return i.INT;if(n===Zn)return i.UNSIGNED_INT;if(n===gn)return i.FLOAT;if(n===ii)return i.HALF_FLOAT;if(n===zu)return i.ALPHA;if(n===ku)return i.RGB;if(n===_n)return i.RGBA;if(n===di)return i.DEPTH_COMPONENT;if(n===Ki)return i.DEPTH_STENCIL;if(n===Pl)return i.RED;if(n===Pa)return i.RED_INTEGER;if(n===ji)return i.RG;if(n===Il)return i.RG_INTEGER;if(n===Ll)return i.RGBA_INTEGER;if(n===Ia||n===La||n===Da||n===Na)if(a===At)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Ia)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===La)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Da)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Na)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Ia)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===La)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Da)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Na)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Dl||n===Nl||n===Ul||n===Fl)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Dl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Nl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ul)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Fl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ol||n===Bl||n===zl||n===kl||n===Vl||n===Ua||n===Gl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ol||n===Bl)return a===At?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===zl)return a===At?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===kl)return r.COMPRESSED_R11_EAC;if(n===Vl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Ua)return r.COMPRESSED_RG11_EAC;if(n===Gl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Hl||n===Wl||n===Xl||n===ql||n===Yl||n===Zl||n===Jl||n===$l||n===Kl||n===jl||n===Ql||n===ec||n===tc||n===nc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Hl)return a===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Wl)return a===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Xl)return a===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ql)return a===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Yl)return a===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Zl)return a===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Jl)return a===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===$l)return a===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Kl)return a===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===jl)return a===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Ql)return a===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ec)return a===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===tc)return a===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===nc)return a===At?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ic||n===sc||n===rc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===ic)return a===At?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===sc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===rc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===ac||n===oc||n===Fa||n===lc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===ac)return r.COMPRESSED_RED_RGTC1_EXT;if(n===oc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Fa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===lc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===_r?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var CS=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,RS=`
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

}`,sp=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new aa(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new cn({vertexShader:CS,fragmentShader:RS,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Tt(new qi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},rp=class extends zn{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,d=null,u=null,f=null,p=null,_=typeof XRWebGLBinding<"u",g=new sp,m={},y=t.getContextAttributes(),S=null,x=null,b=[],T=[],P=new we,M=null,w=null,C=new Bt;C.viewport=new Rt;let D=new Bt;D.viewport=new Rt;let F=[C,D],B=new yl,O=null,W=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let K=b[q];return K===void 0&&(K=new Ks,b[q]=K),K.getTargetRaySpace()},this.getControllerGrip=function(q){let K=b[q];return K===void 0&&(K=new Ks,b[q]=K),K.getGripSpace()},this.getHand=function(q){let K=b[q];return K===void 0&&(K=new Ks,b[q]=K),K.getHandSpace()};function ce(q){let K=T.indexOf(q.inputSource);if(K===-1)return;let xe=b[K];xe!==void 0&&(xe.update(q.inputSource,q.frame,c||a),xe.dispatchEvent({type:q.type,data:q.inputSource}))}function oe(){s.removeEventListener("select",ce),s.removeEventListener("selectstart",ce),s.removeEventListener("selectend",ce),s.removeEventListener("squeeze",ce),s.removeEventListener("squeezestart",ce),s.removeEventListener("squeezeend",ce),s.removeEventListener("end",oe),s.removeEventListener("inputsourceschange",me);for(let q=0;q<b.length;q++){let K=T[q];K!==null&&(T[q]=null,b[q].disconnect(K))}O=null,W=null,g.reset();for(let q in m)delete m[q];if(e.setRenderTarget(S),f=null,u=null,d=null,s=null,x=null,Me.stop(),n.isPresenting=!1,e.setPixelRatio(M),e.setSize(P.width,P.height,!1),w!==null){let q=w.camera;q.fov=w.fov,q.zoom=w.zoom,q.updateProjectionMatrix(),w=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,n.isPresenting===!0&&Oe("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){o=q,n.isPresenting===!0&&Oe("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(q){c=q},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return d===null&&_&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(q){if(s=q,s!==null){if(S=e.getRenderTarget(),s.addEventListener("select",ce),s.addEventListener("selectstart",ce),s.addEventListener("selectend",ce),s.addEventListener("squeeze",ce),s.addEventListener("squeezestart",ce),s.addEventListener("squeezeend",ce),s.addEventListener("end",oe),s.addEventListener("inputsourceschange",me),y.xrCompatible!==!0&&await t.makeXRCompatible(),M=e.getPixelRatio(),e.getSize(P),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let xe=null,ye=null,Ae=null;y.depth&&(Ae=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,xe=y.stencil?Ki:di,ye=y.stencil?_r:Zn);let De={colorFormat:t.RGBA8,depthFormat:Ae,scaleFactor:r};d=this.getBinding(),u=d.createProjectionLayer(De),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),x=new ln(u.textureWidth,u.textureHeight,{format:_n,type:Rn,depthTexture:new Wi(u.textureWidth,u.textureHeight,ye,void 0,void 0,void 0,void 0,void 0,void 0,xe),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let xe={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,xe),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),x=new ln(f.framebufferWidth,f.framebufferHeight,{format:_n,type:Rn,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Me.setContext(s),Me.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function me(q){for(let K=0;K<q.removed.length;K++){let xe=q.removed[K],ye=T.indexOf(xe);ye>=0&&(T[ye]=null,b[ye].disconnect(xe))}for(let K=0;K<q.added.length;K++){let xe=q.added[K],ye=T.indexOf(xe);if(ye===-1){for(let De=0;De<b.length;De++)if(De>=T.length){T.push(xe),ye=De;break}else if(T[De]===null){T[De]=xe,ye=De;break}if(ye===-1)break}let Ae=b[ye];Ae&&Ae.connect(xe)}}let $=new L,Y=new L;function J(q,K,xe){$.setFromMatrixPosition(K.matrixWorld),Y.setFromMatrixPosition(xe.matrixWorld);let ye=$.distanceTo(Y),Ae=K.projectionMatrix.elements,De=xe.projectionMatrix.elements,nt=Ae[14]/(Ae[10]-1),le=Ae[14]/(Ae[10]+1),_e=(Ae[9]+1)/Ae[5],ue=(Ae[9]-1)/Ae[5],N=(Ae[8]-1)/Ae[0],re=(De[8]+1)/De[0],de=nt*N,ae=nt*re,Ee=ye/(-N+re),k=Ee*-N;if(K.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(k),q.translateZ(Ee),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert(),Ae[10]===-1)q.projectionMatrix.copy(K.projectionMatrix),q.projectionMatrixInverse.copy(K.projectionMatrixInverse);else{let R=nt+Ee,Z=le+Ee,j=de-k,E=ae+(ye-k),v=_e*le/Z*R,U=ue*le/Z*R;q.projectionMatrix.makePerspective(j,E,v,U,R,Z),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}}function Q(q,K){K===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(K.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(s===null)return;let K=q.near,xe=q.far;g.texture!==null&&(g.depthNear>0&&(K=g.depthNear),g.depthFar>0&&(xe=g.depthFar)),B.near=D.near=C.near=K,B.far=D.far=C.far=xe,(O!==B.near||W!==B.far)&&(s.updateRenderState({depthNear:B.near,depthFar:B.far}),O=B.near,W=B.far),B.layers.mask=q.layers.mask|6,C.layers.mask=B.layers.mask&-5,D.layers.mask=B.layers.mask&-3;let ye=q.parent,Ae=B.cameras;Q(B,ye);for(let De=0;De<Ae.length;De++)Q(Ae[De],ye);Ae.length===2?J(B,C,D):B.projectionMatrix.copy(C.projectionMatrix),w===null&&q.isPerspectiveCamera&&(w={camera:q,fov:q.fov,zoom:q.zoom}),fe(q,B,ye)};function fe(q,K,xe){xe===null?q.matrix.copy(K.matrixWorld):(q.matrix.copy(xe.matrixWorld),q.matrix.invert(),q.matrix.multiply(K.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(K.projectionMatrix),q.projectionMatrixInverse.copy(K.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=Ys*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return B},this.getFoveation=function(){if(!(u===null&&f===null))return l},this.setFoveation=function(q){l=q,u!==null&&(u.fixedFoveation=q),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=q)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(B)},this.getCameraTexture=function(q){return m[q]};let Pe=null;function Te(q,K){if(h=K.getViewerPose(c||a),p=K,h!==null){let xe=h.views;f!==null&&(e.setRenderTargetFramebuffer(x,f.framebuffer),e.setRenderTarget(x));let ye=!1;xe.length!==B.cameras.length&&(B.cameras.length=0,ye=!0);for(let le=0;le<xe.length;le++){let _e=xe[le],ue=null;if(f!==null)ue=f.getViewport(_e);else{let re=d.getViewSubImage(u,_e);ue=re.viewport,le===0&&(e.setRenderTargetTextures(x,re.colorTexture,re.depthStencilTexture),e.setRenderTarget(x))}let N=F[le];N===void 0&&(N=new Bt,N.layers.enable(le),N.viewport=new Rt,F[le]=N),N.matrix.fromArray(_e.transform.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale),N.projectionMatrix.fromArray(_e.projectionMatrix),N.projectionMatrixInverse.copy(N.projectionMatrix).invert(),N.viewport.set(ue.x,ue.y,ue.width,ue.height),le===0&&(B.matrix.copy(N.matrix),B.matrix.decompose(B.position,B.quaternion,B.scale)),ye===!0&&B.cameras.push(N)}let Ae=s.enabledFeatures;if(Ae&&Ae.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){d=n.getBinding();let le=d.getDepthInformation(xe[0]);le&&le.isValid&&le.texture&&g.init(le,s.renderState)}if(Ae&&Ae.includes("camera-access")&&_){e.state.unbindTexture(),d=n.getBinding();for(let le=0;le<xe.length;le++){let _e=xe[le].camera;if(_e){let ue=m[_e];ue||(ue=new aa,m[_e]=ue);let N=d.getCameraImage(_e);ue.sourceTexture=N}}}}for(let xe=0;xe<b.length;xe++){let ye=T[xe],Ae=b[xe];ye!==null&&Ae!==void 0&&Ae.update(ye,K,c||a)}Pe&&Pe(q,K),K.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:K}),p=null}let Me=new _g;Me.setAnimationLoop(Te),this.setAnimationLoop=function(q){Pe=q},this.dispose=function(){}}},PS=new rt,wg=new lt;wg.set(-1,0,0,0,1,0,0,0,1);function IS(i,e){function t(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,kf(i)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,y,S,x){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(g,m):m.isMeshLambertMaterial?(r(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(g,m),d(g,m)):m.isMeshPhongMaterial?(r(g,m),h(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(g,m),u(g,m),m.isMeshPhysicalMaterial&&f(g,m,x)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),_(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,y,S):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,t(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===xn&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,t(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===xn&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,t(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,t(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let y=e.get(m),S=y.envMap,x=y.envMapRotation;S&&(g.envMap.value=S,g.envMapRotation.value.setFromMatrix4(PS.makeRotationFromEuler(x)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(wg),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,y,S){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*y,g.scale.value=S*.5,m.map&&(g.map.value=m.map,t(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function d(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function u(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function f(g,m,y){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===xn&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function _(g,m){let y=e.get(m).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function LS(i,e,t,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(x,b){let T=b.program;n.uniformBlockBinding(x,T)}function c(x,b){let T=s[x.id];T===void 0&&(g(x),T=h(x),s[x.id]=T,x.addEventListener("dispose",y));let P=b.program;n.updateUBOMapping(x,P);let M=e.render.frame;r[x.id]!==M&&(u(x),r[x.id]=M)}function h(x){let b=d();x.__bindingPointIndex=b;let T=i.createBuffer(),P=x.__size,M=x.usage;return i.bindBuffer(i.UNIFORM_BUFFER,T),i.bufferData(i.UNIFORM_BUFFER,P,M),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,b,T),T}function d(){for(let x=0;x<o;x++)if(a.indexOf(x)===-1)return a.push(x),x;return et("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(x){let b=s[x.id],T=x.uniforms,P=x.__cache;i.bindBuffer(i.UNIFORM_BUFFER,b);for(let M=0,w=T.length;M<w;M++){let C=T[M];if(Array.isArray(C))for(let D=0,F=C.length;D<F;D++)f(C[D],M,D,P);else f(C,M,0,P)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(x,b,T,P){if(_(x,b,T,P)===!0){let M=x.__offset,w=x.value;if(Array.isArray(w)){let C=0;for(let D=0;D<w.length;D++){let F=w[D],B=m(F);p(F,x.__data,C),typeof F!="number"&&typeof F!="boolean"&&!F.isMatrix3&&!ArrayBuffer.isView(F)&&(C+=B.storage/Float32Array.BYTES_PER_ELEMENT)}}else p(w,x.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,M,x.__data)}}function p(x,b,T){typeof x=="number"||typeof x=="boolean"?b[0]=x:x.isMatrix3?(b[0]=x.elements[0],b[1]=x.elements[1],b[2]=x.elements[2],b[3]=0,b[4]=x.elements[3],b[5]=x.elements[4],b[6]=x.elements[5],b[7]=0,b[8]=x.elements[6],b[9]=x.elements[7],b[10]=x.elements[8],b[11]=0):ArrayBuffer.isView(x)?b.set(new x.constructor(x.buffer,x.byteOffset,b.length)):x.toArray(b,T)}function _(x,b,T,P){let M=x.value,w=b+"_"+T;if(P[w]===void 0)return typeof M=="number"||typeof M=="boolean"?P[w]=M:ArrayBuffer.isView(M)?P[w]=M.slice():P[w]=M.clone(),!0;{let C=P[w];if(typeof M=="number"||typeof M=="boolean"){if(C!==M)return P[w]=M,!0}else{if(ArrayBuffer.isView(M))return!0;if(C.equals(M)===!1)return C.copy(M),!0}}return!1}function g(x){let b=x.uniforms,T=0,P=16;for(let w=0,C=b.length;w<C;w++){let D=Array.isArray(b[w])?b[w]:[b[w]];for(let F=0,B=D.length;F<B;F++){let O=D[F],W=Array.isArray(O.value)?O.value:[O.value];for(let ce=0,oe=W.length;ce<oe;ce++){let me=W[ce],$=m(me),Y=T%P,J=Y%$.boundary,Q=Y+J;T+=J,Q!==0&&P-Q<$.storage&&(T+=P-Q),O.__data=new Float32Array($.storage/Float32Array.BYTES_PER_ELEMENT),O.__offset=T,T+=$.storage}}}let M=T%P;return M>0&&(T+=P-M),x.__size=T,x.__cache={},this}function m(x){let b={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(b.boundary=4,b.storage=4):x.isVector2?(b.boundary=8,b.storage=8):x.isVector3||x.isColor?(b.boundary=16,b.storage=12):x.isVector4?(b.boundary=16,b.storage=16):x.isMatrix3?(b.boundary=48,b.storage=48):x.isMatrix4?(b.boundary=64,b.storage=64):x.isTexture?Oe("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(x)?(b.boundary=16,b.storage=x.byteLength):Oe("WebGLRenderer: Unsupported uniform value type.",x),b}function y(x){let b=x.target;b.removeEventListener("dispose",y);let T=a.indexOf(b.__bindingPointIndex);a.splice(T,1),i.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function S(){for(let x in s)i.deleteBuffer(s[x]);a=[],s={},r={}}return{bind:l,update:c,dispose:S}}var DS=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Pi=null;function NS(){return Pi===null&&(Pi=new An(DS,16,16,ji,ii),Pi.name="DFG_LUT",Pi.minFilter=It,Pi.magFilter=It,Pi.wrapS=wn,Pi.wrapT=wn,Pi.generateMipmaps=!1,Pi.needsUpdate=!0),Pi}var yr=class{constructor(e={}){let{canvas:t=Of(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:u=!1,outputBufferType:f=Rn}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let _=f,g=new Set([Ll,Il,Pa]),m=new Set([Rn,Zn,gr,_r,Cl,Rl]),y=new Uint32Array(4),S=new Int32Array(4),x=new L,b=null,T=null,P=[],M=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ni,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let C=this,D=!1,F=null,B=null,O=null,W=null;this._outputColorSpace=Xt;let ce=0,oe=0,me=null,$=-1,Y=null,J=new Rt,Q=new Rt,fe=null,Pe=new qe(0),Te=0,Me=t.width,q=t.height,K=1,xe=null,ye=null,Ae=new Rt(0,0,Me,q),De=new Rt(0,0,Me,q),nt=!1,le=new Ti,_e=!1,ue=!1,N=new rt,re=new L,de=new Rt,ae={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ee=!1;function k(){return me===null?K:1}let R=n;function Z(A,G){return t.getContext(A,G)}let j,E,v,U,z,I,V,ee,X,te,Se,Ce,Ie,Re,Fe,$e,ot,H,Ue,pe,Ne,ze,be;try{let A={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"186"}`),t.addEventListener("webglcontextlost",vt,!1),t.addEventListener("webglcontextrestored",pt,!1),t.addEventListener("webglcontextcreationerror",Qt,!1),R===null){let G="webgl2";if(R=Z(G,A),R===null)throw Z(G)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ke()}catch(A){throw t.removeEventListener("webglcontextlost",vt,!1),t.removeEventListener("webglcontextrestored",pt,!1),t.removeEventListener("webglcontextcreationerror",Qt,!1),et("WebGLRenderer: "+A.message),A}function Ke(){j=new G1(R),j.init(),Ne=new bg(R,j),E=new L1(R,j,e,Ne),v=new AS(R,j),E.reversedDepthBuffer&&u&&v.buffers.depth.setReversed(!0),B=R.createFramebuffer(),O=R.createFramebuffer(),W=R.createFramebuffer(),U=new X1(R),z=new dS,I=new ES(R,j,v,z,E,Ne,U),V=new V1(C),ee=new Yx(R),ze=new P1(R,ee),X=new H1(R,ee,U,ze),te=new Y1(R,X,ee,ze,U),H=new q1(R,E,I),Fe=new D1(z),Se=new uS(C,V,j,E,ze,Fe),Ce=new IS(C,z),Ie=new pS,Re=new yS(j),ot=new R1(C,V,v,te,p,l),$e=new TS(C,te,E),be=new LS(R,U,E,v),Ue=new I1(R,j,U),pe=new W1(R,j,U),U.programs=Se.programs,C.capabilities=E,C.extensions=j,C.properties=z,C.renderLists=Ie,C.shadowMap=$e,C.state=v,C.info=U}_!==Rn&&(w=new J1(_,t.width,t.height,o,s,r));let Ze=new rp(C,R);this.xr=Ze,this.getContext=function(){return R},this.getContextAttributes=function(){return R.getContextAttributes()},this.forceContextLoss=function(){let A=j.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=j.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return K},this.setPixelRatio=function(A){A!==void 0&&(K=A,this.setSize(Me,q,!1))},this.getSize=function(A){return A.set(Me,q)},this.setSize=function(A,G,he=!0){if(Ze.isPresenting){Oe("WebGLRenderer: Can't change size while VR device is presenting.");return}Me=A,q=G,t.width=Math.floor(A*K),t.height=Math.floor(G*K),he===!0&&(t.style.width=A+"px",t.style.height=G+"px"),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,A,G)},this.getDrawingBufferSize=function(A){return A.set(Me*K,q*K).floor()},this.setDrawingBufferSize=function(A,G,he){Me=A,q=G,K=he,t.width=Math.floor(A*he),t.height=Math.floor(G*he),this.setViewport(0,0,A,G)},this.setEffects=function(A){if(_===Rn){et("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let G=0;G<A.length;G++)if(A[G].isOutputPass===!0){Oe("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}w.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(J)},this.getViewport=function(A){return A.copy(Ae)},this.setViewport=function(A,G,he,ne){A.isVector4?Ae.set(A.x,A.y,A.z,A.w):Ae.set(A,G,he,ne),v.viewport(J.copy(Ae).multiplyScalar(K).round())},this.getScissor=function(A){return A.copy(De)},this.setScissor=function(A,G,he,ne){A.isVector4?De.set(A.x,A.y,A.z,A.w):De.set(A,G,he,ne),v.scissor(Q.copy(De).multiplyScalar(K).round())},this.getScissorTest=function(){return nt},this.setScissorTest=function(A){v.setScissorTest(nt=A)},this.setOpaqueSort=function(A){xe=A},this.setTransparentSort=function(A){ye=A},this.getClearColor=function(A){return A.copy(ot.getClearColor())},this.setClearColor=function(){ot.setClearColor(...arguments)},this.getClearAlpha=function(){return ot.getClearAlpha()},this.setClearAlpha=function(){ot.setClearAlpha(...arguments)},this.clear=function(A=!0,G=!0,he=!0){let ne=0;if(A){let se=!1;if(me!==null){let Xe=me.texture.format;se=g.has(Xe)}if(se){let Xe=me.texture.type,Je=m.has(Xe),He=ot.getClearColor(),je=ot.getClearAlpha(),tt=He.r,ft=He.g,xt=He.b;Je?(y[0]=tt,y[1]=ft,y[2]=xt,y[3]=je,R.clearBufferuiv(R.COLOR,0,y)):(S[0]=tt,S[1]=ft,S[2]=xt,S[3]=je,R.clearBufferiv(R.COLOR,0,S))}else ne|=R.COLOR_BUFFER_BIT}G&&(ne|=R.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),he&&(ne|=R.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),ne!==0&&R.clear(ne)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),F=A},this.dispose=function(){t.removeEventListener("webglcontextlost",vt,!1),t.removeEventListener("webglcontextrestored",pt,!1),t.removeEventListener("webglcontextcreationerror",Qt,!1),ot.dispose(),Ie.dispose(),Re.dispose(),z.dispose(),V.dispose(),te.dispose(),ze.dispose(),be.dispose(),Se.dispose(),Ze.dispose(),Ze.removeEventListener("sessionstart",Be),Ze.removeEventListener("sessionend",We),ct.stop()};function vt(A){A.preventDefault(),Qr("WebGLRenderer: Context Lost."),D=!0}function pt(){Qr("WebGLRenderer: Context Restored."),D=!1;let A=U.autoReset,G=$e.enabled,he=$e.autoUpdate,ne=$e.needsUpdate,se=$e.type;Ke(),U.autoReset=A,$e.enabled=G,$e.autoUpdate=he,$e.needsUpdate=ne,$e.type=se}function Qt(A){et("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function yn(A){let G=A.target;G.removeEventListener("dispose",yn),ed(G)}function ed(A){td(A),z.remove(A)}function td(A){let G=z.get(A).programs;G!==void 0&&(G.forEach(function(he){Se.releaseProgram(he)}),A.isShaderMaterial&&Se.releaseShaderCache(A))}this.renderBufferDirect=function(A,G,he,ne,se,Xe){G===null&&(G=ae);let Je=se.isMesh&&se.matrixWorld.determinantAffine()<0,He=Dn(A,G,he,ne,se);v.setMaterial(ne,Je);let je=he.index,tt=1;if(ne.wireframe===!0){if(je=X.getWireframeAttribute(he),je===void 0)return;tt=2}let ft=he.drawRange,xt=he.attributes.position,Qe=ft.start*tt,Et=(ft.start+ft.count)*tt;Xe!==null&&(Qe=Math.max(Qe,Xe.start*tt),Et=Math.min(Et,(Xe.start+Xe.count)*tt)),je!==null?(Qe=Math.max(Qe,0),Et=Math.min(Et,je.count)):xt!=null&&(Qe=Math.max(Qe,0),Et=Math.min(Et,xt.count));let Yt=Et-Qe;if(Yt<0||Yt===1/0)return;ze.setup(se,ne,He,he,je);let Nt,Lt=Ue;if(je!==null&&(Nt=ee.get(je),Lt=pe,Lt.setIndex(Nt)),se.isMesh)ne.wireframe===!0?(v.setLineWidth(ne.wireframeLinewidth*k()),Lt.setMode(R.LINES)):Lt.setMode(R.TRIANGLES);else if(se.isLine){let un=ne.linewidth;un===void 0&&(un=1),v.setLineWidth(un*k()),se.isLineSegments?Lt.setMode(R.LINES):se.isLineLoop?Lt.setMode(R.LINE_LOOP):Lt.setMode(R.LINE_STRIP)}else se.isPoints?Lt.setMode(R.POINTS):se.isSprite&&Lt.setMode(R.TRIANGLES);if(se.isBatchedMesh)if(j.get("WEBGL_multi_draw"))Lt.renderMultiDraw(se._multiDrawStarts,se._multiDrawCounts,se._multiDrawCount);else{let un=se._multiDrawStarts,Ye=se._multiDrawCounts,Mn=se._multiDrawCount,St=je?ee.get(je).bytesPerElement:1,Jn=z.get(ne).currentProgram.getUniforms();for(let Si=0;Si<Mn;Si++)Jn.setValue(R,"_gl_DrawID",Si),Lt.render(un[Si]/St,Ye[Si])}else if(se.isInstancedMesh)Lt.renderInstances(Qe,Yt,se.count);else if(he.isInstancedBufferGeometry){let un=he._maxInstanceCount!==void 0?he._maxInstanceCount:1/0,Ye=Math.min(he.instanceCount,un);Lt.renderInstances(Qe,Yt,Ye)}else Lt.render(Qe,Yt)};function ve(A,G,he,ne){F!==null&&A.isNodeMaterial&&F.setObject(ne,A),_e===!0&&Fe.setState(A,he,!1),A.transparent===!0&&A.side===jt&&A.forceSinglePass===!1?(A.side=xn,A.needsUpdate=!0,Ln(A,G,ne),A.side=Ji,A.needsUpdate=!0,Ln(A,G,ne),A.side=jt):Ln(A,G,ne)}this.compile=function(A,G,he=null){he===null&&(he=A),F!==null&&F.renderStart(A,G,he),T=Re.get(he),T.init(G),M.push(T),he.traverseVisible(function(se){se.isLight&&se.layers.test(G.layers)&&(T.pushLight(se),se.castShadow&&T.pushShadow(se))}),A!==he&&A.traverseVisible(function(se){se.isLight&&se.layers.test(G.layers)&&(T.pushLight(se),se.castShadow&&T.pushShadow(se))}),T.setupLights(),F!==null&&F.updateLights(T.state.lightsArray),ue=this.localClippingEnabled,_e=Fe.init(this.clippingPlanes,ue),_e===!0&&Fe.setGlobalState(this.clippingPlanes,G),F!==null&&$e.render(T.state.shadowsArray,he,G);let ne=new Set;return A.traverse(function(se){if(!(se.isMesh||se.isPoints||se.isLine||se.isSprite))return;let Xe=se.material;if(Xe)if(Array.isArray(Xe))for(let Je=0;Je<Xe.length;Je++){let He=Xe[Je];ve(He,he,G,se),ne.add(He)}else ve(Xe,he,G,se),ne.add(Xe)}),T=M.pop(),F!==null&&F.renderEnd(),ne},this.compileAsync=function(A,G,he=null){let ne=this.compile(A,G,he);return new Promise(se=>{function Xe(){if(ne.forEach(function(Je){let je=z.get(Je).currentProgram;(je===void 0||je.isReady())&&ne.delete(Je)}),ne.size===0){se(A);return}setTimeout(Xe,10)}j.get("KHR_parallel_shader_compile")!==null?Xe():setTimeout(Xe,10)})};let Le=null;function ke(A){Le&&Le(A)}function Be(){ct.stop()}function We(){ct.start()}let ct=new _g;ct.setAnimationLoop(ke),typeof self<"u"&&ct.setContext(self),this.setAnimationLoop=function(A){Le=A,Ze.setAnimationLoop(A),A===null?ct.stop():ct.start()},Ze.addEventListener("sessionstart",Be),Ze.addEventListener("sessionend",We),this.render=function(A,G){if(G!==void 0&&G.isCamera!==!0){et("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;F!==null&&F.renderStart(A,G);let he=Ze.enabled===!0&&Ze.isPresenting===!0,ne=w!==null&&(me===null||he)&&w.begin(C,me);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),G.parent===null&&G.matrixWorldAutoUpdate===!0&&G.updateMatrixWorld(),Ze.enabled===!0&&Ze.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(Ze.cameraAutoUpdate===!0&&Ze.updateCamera(G),G=Ze.getCamera()),A.isScene===!0&&A.onBeforeRender(C,A,G,me),T=Re.get(A,M.length),T.init(G),T.state.textureUnits=I.getTextureUnits(),M.push(T),N.multiplyMatrices(G.projectionMatrix,G.matrixWorldInverse),le.setFromProjectionMatrix(N,On,G.reversedDepth),ue=this.localClippingEnabled,_e=Fe.init(this.clippingPlanes,ue),b=Ie.get(A,P.length),b.init(),P.push(b),Ze.enabled===!0&&Ze.isPresenting===!0){let Je=C.xr.getDepthSensingMesh();Je!==null&&mt(Je,G,-1/0,C.sortObjects)}mt(A,G,0,C.sortObjects),b.finish(),F!==null&&F.updateLights(T.state.lightsArray),C.sortObjects===!0&&b.sort(xe,ye),Ee=Ze.enabled===!1||Ze.isPresenting===!1||Ze.hasDepthSensing()===!1,Ee&&ot.addToRenderList(b,A),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),_e===!0&&Fe.beginShadows();let se=T.state.shadowsArray;if($e.render(se,A,G),_e===!0&&Fe.endShadows(),(ne&&w.hasRenderPass())===!1){let Je=b.opaque,He=b.transmissive;if(T.setupLights(),G.isArrayCamera){let je=G.cameras;if(He.length>0)for(let tt=0,ft=je.length;tt<ft;tt++){let xt=je[tt];Mt(Je,He,A,xt)}Ee&&ot.render(A);for(let tt=0,ft=je.length;tt<ft;tt++){let xt=je[tt];yt(b,A,xt,xt.viewport)}}else He.length>0&&Mt(Je,He,A,G),Ee&&ot.render(A),yt(b,A,G)}me!==null&&oe===0&&(I.updateMultisampleRenderTarget(me),I.updateRenderTargetMipmap(me)),ne&&w.end(C),A.isScene===!0&&A.onAfterRender(C,A,G),ze.resetDefaultState(),$=-1,Y=null,M.pop(),M.length>0?(T=M[M.length-1],I.setTextureUnits(T.state.textureUnits),_e===!0&&Fe.setGlobalState(C.clippingPlanes,T.state.camera)):T=null,P.pop(),P.length>0?b=P[P.length-1]:b=null,F!==null&&F.renderEnd()};function mt(A,G,he,ne){if(A.visible===!1)return;if(A.layers.test(G.layers)){if(A.isGroup)he=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(G);else if(A.isLightProbeGrid)T.pushLightProbeGrid(A);else if(A.isLight)T.pushLight(A),A.castShadow&&T.pushShadow(A);else if(A.isSprite){if(!A.frustumCulled||A.intersectsFrustum(le)){ne&&de.setFromMatrixPosition(A.matrixWorld).applyMatrix4(N);let Je=te.update(A),He=A.material;He.visible&&b.push(A,Je,He,he,de.z,null,G)}}else if((A.isMesh||A.isLine||A.isPoints)&&(!A.frustumCulled||A.intersectsFrustum(le))){let Je=te.update(A),He=A.material;if(ne&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),de.copy(A.boundingSphere.center)):(Je.boundingSphere===null&&Je.computeBoundingSphere(),de.copy(Je.boundingSphere.center)),de.applyMatrix4(A.matrixWorld).applyMatrix4(N)),Array.isArray(He)){let je=Je.groups;for(let tt=0,ft=je.length;tt<ft;tt++){let xt=je[tt],Qe=He[xt.materialIndex];Qe&&Qe.visible&&b.push(A,Je,Qe,he,de.z,xt,G)}}else He.visible&&b.push(A,Je,He,he,de.z,null,G)}}let Xe=A.children;for(let Je=0,He=Xe.length;Je<He;Je++)mt(Xe[Je],G,he,ne)}function yt(A,G,he,ne){let{opaque:se,transmissive:Xe,transparent:Je}=A;T.setupLightsView(he),_e===!0&&Fe.setGlobalState(C.clippingPlanes,he),ne&&v.viewport(J.copy(ne)),se.length>0&&_t(se,G,he),Xe.length>0&&_t(Xe,G,he),Je.length>0&&_t(Je,G,he),v.buffers.depth.setTest(!0),v.buffers.depth.setMask(!0),v.buffers.color.setMask(!0),v.setPolygonOffset(!1)}function Mt(A,G,he,ne){if((he.isScene===!0?he.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[ne.id]===void 0){let Qe=j.has("EXT_color_buffer_half_float")||j.has("EXT_color_buffer_float");T.state.transmissionRenderTarget[ne.id]=new ln(1,1,{generateMipmaps:!0,type:Qe?ii:Rn,minFilter:xi,samples:Math.max(4,E.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:gt.workingColorSpace})}let Xe=T.state.transmissionRenderTarget[ne.id],Je=ne.viewport||J;Xe.setSize(Je.z*C.transmissionResolutionScale,Je.w*C.transmissionResolutionScale);let He=C.getRenderTarget(),je=C.getActiveCubeFace(),tt=C.getActiveMipmapLevel();C.setRenderTarget(Xe),C.getClearColor(Pe),Te=C.getClearAlpha(),Te<1&&C.setClearColor(16777215,.5),C.clear(),Ee&&ot.render(he);let ft=C.toneMapping;C.toneMapping=ni;let xt=ne.viewport;if(ne.viewport!==void 0&&(ne.viewport=void 0),T.setupLightsView(ne),_e===!0&&Fe.setGlobalState(C.clippingPlanes,ne),_t(A,he,ne),I.updateMultisampleRenderTarget(Xe),I.updateRenderTargetMipmap(Xe),j.has("WEBGL_multisampled_render_to_texture")===!1){let Qe=!1;for(let Et=0,Yt=G.length;Et<Yt;Et++){let Nt=G[Et],{object:Lt,geometry:un,material:Ye,group:Mn}=Nt;if(Ye.side===jt&&Lt.layers.test(ne.layers)){let St=Ye.side;Ye.side=xn,Ye.needsUpdate=!0,qt(Lt,he,ne,un,Ye,Mn),Ye.side=St,Ye.needsUpdate=!0,Qe=!0}}Qe===!0&&(I.updateMultisampleRenderTarget(Xe),I.updateRenderTargetMipmap(Xe))}C.setRenderTarget(He,je,tt),C.setClearColor(Pe,Te),xt!==void 0&&(ne.viewport=xt),C.toneMapping=ft}function _t(A,G,he){let ne=G.isScene===!0?G.overrideMaterial:null;for(let se=0,Xe=A.length;se<Xe;se++){let Je=A[se],{object:He,geometry:je,group:tt}=Je,ft=Je.material;ft.allowOverride===!0&&ne!==null&&(ft=ne),He.layers.test(he.layers)&&qt(He,G,he,je,ft,tt)}}function qt(A,G,he,ne,se,Xe){F!==null&&se.isNodeMaterial&&F.setObject(A,se),A.onBeforeRender(C,G,he,ne,se,Xe),A.modelViewMatrix.multiplyMatrices(he.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),se.onBeforeRender(C,G,he,ne,A,Xe),se.transparent===!0&&se.side===jt&&se.forceSinglePass===!1?(se.side=xn,se.needsUpdate=!0,C.renderBufferDirect(he,G,ne,se,A,Xe),se.side=Ji,se.needsUpdate=!0,C.renderBufferDirect(he,G,ne,se,A,Xe),se.side=jt):C.renderBufferDirect(he,G,ne,se,A,Xe),A.onAfterRender(C,G,he,ne,se,Xe)}function Ln(A,G,he){G.isScene!==!0&&(G=ae);let ne=z.get(A),se=T.state.lights,Xe=T.state.shadowsArray,Je=se.state.version,He=Se.getParameters(A,se.state,Xe,G,he,T.state.lightProbeGridArray),je=Se.getProgramCacheKey(He),tt=ne.programs;ne.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?G.environment:null,ne.fog=G.fog;let ft=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;ne.envMap=V.get(A.envMap||ne.environment,ft),ne.envMapRotation=ne.environment!==null&&A.envMap===null?G.environmentRotation:A.envMapRotation,tt===void 0&&(A.addEventListener("dispose",yn),tt=new Map,ne.programs=tt);let xt=tt.get(je);if(xt!==void 0){if(ne.currentProgram===xt&&ne.lightsStateVersion===Je)return Mi(A,He),xt}else He.uniforms=Se.getUniforms(A),F!==null&&A.isNodeMaterial&&F.build(A,he,He),A.onBeforeCompile(He,C),xt=Se.acquireProgram(He,je),tt.set(je,xt),ne.uniforms=He.uniforms;let Qe=ne.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Qe.clippingPlanes=Fe.uniform),Mi(A,He),ne.needsLights=Ii(A),ne.lightsStateVersion=Je,ne.needsLights&&(Qe.ambientLightColor.value=se.state.ambient,Qe.lightProbe.value=se.state.probe,Qe.sunLights.value=se.state.sun,Qe.sunLightShadows.value=se.state.sunShadow,Qe.directionalLights.value=se.state.directional,Qe.directionalLightShadows.value=se.state.directionalShadow,Qe.spotLights.value=se.state.spot,Qe.spotLightShadows.value=se.state.spotShadow,Qe.rectAreaLights.value=se.state.rectArea,Qe.ltc_1.value=se.state.rectAreaLTC1,Qe.ltc_2.value=se.state.rectAreaLTC2,Qe.pointLights.value=se.state.point,Qe.pointLightShadows.value=se.state.pointShadow,Qe.hemisphereLights.value=se.state.hemi,Qe.sunShadowMatrix.value=se.state.sunShadowMatrix,Qe.sunShadowCascade.value=se.state.sunShadowCascade,Qe.directionalShadowMatrix.value=se.state.directionalShadowMatrix,Qe.spotLightMatrix.value=se.state.spotLightMatrix,Qe.spotLightMap.value=se.state.spotLightMap,Qe.pointShadowMatrix.value=se.state.pointShadowMatrix),ne.lightProbeGrid=T.state.lightProbeGridArray.length>0,ne.currentProgram=xt,ne.uniformsList=null,xt}function Gt(A){if(A.uniformsList===null){let G=A.currentProgram.getUniforms();A.uniformsList=za.seqWithValue(G.seq,A.uniforms)}return A.uniformsList}function Mi(A,G){let he=z.get(A);he.outputColorSpace=G.outputColorSpace,he.batching=G.batching,he.batchingColor=G.batchingColor,he.instancing=G.instancing,he.instancingColor=G.instancingColor,he.instancingMorph=G.instancingMorph,he.skinning=G.skinning,he.morphTargets=G.morphTargets,he.morphNormals=G.morphNormals,he.morphColors=G.morphColors,he.morphTargetsCount=G.morphTargetsCount,he.numClippingPlanes=G.numClippingPlanes,he.numIntersection=G.numClipIntersection,he.vertexAlphas=G.vertexAlphas,he.vertexTangents=G.vertexTangents,he.toneMapping=G.toneMapping}function ns(A,G){if(A.length===0)return null;if(A.length===1)return A[0].texture!==null?A[0]:null;x.setFromMatrixPosition(G.matrixWorld);for(let he=0,ne=A.length;he<ne;he++){let se=A[he];if(se.texture!==null&&se.boundingBox.containsPoint(x))return se}return null}function Dn(A,G,he,ne,se){G.isScene!==!0&&(G=ae),I.resetTextureUnits();let Xe=G.fog,Je=ne.isMeshStandardMaterial||ne.isMeshLambertMaterial||ne.isMeshPhongMaterial?G.environment:null,He=me===null?C.outputColorSpace:me.isXRRenderTarget===!0?me.texture.colorSpace:gt.workingColorSpace,je=ne.isMeshStandardMaterial||ne.isMeshLambertMaterial&&!ne.envMap||ne.isMeshPhongMaterial&&!ne.envMap,tt=V.get(ne.envMap||Je,je),ft=ne.vertexColors===!0&&!!he.attributes.color&&he.attributes.color.itemSize===4,xt=!!he.attributes.tangent&&(!!ne.normalMap||ne.anisotropy>0),Qe=!!he.morphAttributes.position,Et=!!he.morphAttributes.normal,Yt=!!he.morphAttributes.color,Nt=ni;ne.toneMapped&&(me===null||me.isXRRenderTarget===!0)&&(Nt=C.toneMapping);let Lt=he.morphAttributes.position||he.morphAttributes.normal||he.morphAttributes.color,un=Lt!==void 0?Lt.length:0,Ye=z.get(ne),Mn=T.state.lights;if(_e===!0&&(ue===!0||A!==Y)){let Dt=A===Y&&ne.id===$;Fe.setState(ne,A,Dt)}let St=!1;ne.version===Ye.__version?(Ye.needsLights&&Ye.lightsStateVersion!==Mn.state.version||Ye.outputColorSpace!==He||se.isBatchedMesh&&Ye.batching===!1||!se.isBatchedMesh&&Ye.batching===!0||se.isBatchedMesh&&Ye.batchingColor===!0&&se._colorsTexture===null||se.isBatchedMesh&&Ye.batchingColor===!1&&se._colorsTexture!==null||se.isInstancedMesh&&Ye.instancing===!1||!se.isInstancedMesh&&Ye.instancing===!0||se.isSkinnedMesh&&Ye.skinning===!1||!se.isSkinnedMesh&&Ye.skinning===!0||se.isInstancedMesh&&Ye.instancingColor===!0&&se.instanceColor===null||se.isInstancedMesh&&Ye.instancingColor===!1&&se.instanceColor!==null||se.isInstancedMesh&&Ye.instancingMorph===!0&&se.morphTexture===null||se.isInstancedMesh&&Ye.instancingMorph===!1&&se.morphTexture!==null||Ye.envMap!==tt||ne.fog===!0&&Ye.fog!==Xe||Ye.numClippingPlanes!==void 0&&(Ye.numClippingPlanes!==Fe.numPlanes||Ye.numIntersection!==Fe.numIntersection)||Ye.vertexAlphas!==ft||Ye.vertexTangents!==xt||Ye.morphTargets!==Qe||Ye.morphNormals!==Et||Ye.morphColors!==Yt||Ye.toneMapping!==Nt||Ye.morphTargetsCount!==un||!!Ye.lightProbeGrid!=T.state.lightProbeGridArray.length>0)&&(St=!0):(St=!0,Ye.__version=ne.version);let Jn=Ye.currentProgram;St===!0&&(Jn=Ln(ne,G,se),F&&ne.isNodeMaterial&&F.onUpdateProgram(ne,Jn,Ye));let Si=!1,is=!1,Sr=!1,Pt=Jn.getUniforms(),Ht=Ye.uniforms;if(v.useProgram(Jn.program)&&(Si=!0,is=!0,Sr=!0),ne.id!==$&&($=ne.id,is=!0),Ye.needsLights){let Dt=ns(T.state.lightProbeGridArray,se);Ye.lightProbeGrid!==Dt&&(Ye.lightProbeGrid=Dt,is=!0)}if(Si||Y!==A){v.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),Pt.setValue(R,"projectionMatrix",A.projectionMatrix),Pt.setValue(R,"viewMatrix",A.matrixWorldInverse);let rs=Pt.map.cameraPosition;rs!==void 0&&rs.setValue(R,re.setFromMatrixPosition(A.matrixWorld)),E.logarithmicDepthBuffer&&Pt.setValue(R,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(ne.isMeshPhongMaterial||ne.isMeshToonMaterial||ne.isMeshLambertMaterial||ne.isMeshBasicMaterial||ne.isMeshStandardMaterial||ne.isShaderMaterial)&&Pt.setValue(R,"isOrthographic",A.isOrthographicCamera===!0),Y!==A&&(Y=A,is=!0,Sr=!0)}if(Ye.needsLights&&(Mn.state.sunShadowMap.length>0&&Pt.setValue(R,"sunShadowMap",Mn.state.sunShadowMap,I),Mn.state.directionalShadowMap.length>0&&Pt.setValue(R,"directionalShadowMap",Mn.state.directionalShadowMap,I),Mn.state.spotShadowMap.length>0&&Pt.setValue(R,"spotShadowMap",Mn.state.spotShadowMap,I),Mn.state.pointShadowMap.length>0&&Pt.setValue(R,"pointShadowMap",Mn.state.pointShadowMap,I)),se.isSkinnedMesh){Pt.setOptional(R,se,"bindMatrix"),Pt.setOptional(R,se,"bindMatrixInverse");let Dt=se.skeleton;Dt&&(Dt.boneTexture===null&&Dt.computeBoneTexture(),Pt.setValue(R,"boneTexture",Dt.boneTexture,I))}se.isBatchedMesh&&(Pt.setOptional(R,se,"batchingTexture"),Pt.setValue(R,"batchingTexture",se._matricesTexture,I),Pt.setOptional(R,se,"batchingIdTexture"),Pt.setValue(R,"batchingIdTexture",se._indirectTexture,I),Pt.setOptional(R,se,"batchingColorTexture"),se._colorsTexture!==null&&Pt.setValue(R,"batchingColorTexture",se._colorsTexture,I));let ss=he.morphAttributes;if((ss.position!==void 0||ss.normal!==void 0||ss.color!==void 0)&&H.update(se,he,Jn),(is||Ye.receiveShadow!==se.receiveShadow)&&(Ye.receiveShadow=se.receiveShadow,Pt.setValue(R,"receiveShadow",se.receiveShadow)),(ne.isMeshStandardMaterial||ne.isMeshLambertMaterial||ne.isMeshPhongMaterial)&&ne.envMap===null&&G.environment!==null&&(Ht.envMapIntensity.value=G.environmentIntensity),Ht.dfgLUT!==void 0&&(Ht.dfgLUT.value=NS()),is){if(Pt.setValue(R,"toneMappingExposure",C.toneMappingExposure),Ye.needsLights&&Ut(Ht,Sr),Xe&&ne.fog===!0&&Ce.refreshFogUniforms(Ht,Xe),Ce.refreshMaterialUniforms(Ht,ne,K,q,T.state.transmissionRenderTarget[A.id]),Ye.needsLights&&Ye.lightProbeGrid){let Dt=Ye.lightProbeGrid;Ht.probesSH.value=Dt.texture,Ht.probesMin.value.copy(Dt.boundingBox.min),Ht.probesMax.value.copy(Dt.boundingBox.max),Ht.probesResolution.value.copy(Dt.resolution)}za.upload(R,Gt(Ye),Ht,I)}if(ne.isShaderMaterial&&ne.uniformsNeedUpdate===!0&&(za.upload(R,Gt(Ye),Ht,I),ne.uniformsNeedUpdate=!1),ne.isSpriteMaterial&&Pt.setValue(R,"center",se.center),Pt.setValue(R,"modelViewMatrix",se.modelViewMatrix),Pt.setValue(R,"normalMatrix",se.normalMatrix),Pt.setValue(R,"modelMatrix",se.matrixWorld),ne.uniformsGroups!==void 0){let Dt=ne.uniformsGroups;for(let rs=0,br=Dt.length;rs<br;rs++){let vp=Dt[rs];be.update(vp,Jn),be.bind(vp,Jn)}}return Jn}function Ut(A,G){A.ambientLightColor.needsUpdate=G,A.lightProbe.needsUpdate=G,A.sunLights.needsUpdate=G,A.sunLightShadows.needsUpdate=G,A.directionalLights.needsUpdate=G,A.directionalLightShadows.needsUpdate=G,A.pointLights.needsUpdate=G,A.pointLightShadows.needsUpdate=G,A.spotLights.needsUpdate=G,A.spotLightShadows.needsUpdate=G,A.rectAreaLights.needsUpdate=G,A.hemisphereLights.needsUpdate=G}function Ii(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return ce},this.getActiveMipmapLevel=function(){return oe},this.getRenderTarget=function(){return me},this.setRenderTargetTextures=function(A,G,he){let ne=z.get(A);ne.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,ne.__autoAllocateDepthBuffer===!1&&(ne.__useRenderToTexture=!1),z.get(A.texture).__webglTexture=G,z.get(A.depthTexture).__webglTexture=ne.__autoAllocateDepthBuffer?void 0:he,ne.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,G){let he=z.get(A);he.__webglFramebuffer=G,he.__useDefaultFramebuffer=G===void 0},this.setRenderTarget=function(A,G=0,he=0){me=A,ce=G,oe=he;let ne=null,se=!1,Xe=!1;if(A){let He=z.get(A);if(He.__useDefaultFramebuffer!==void 0){v.bindFramebuffer(R.FRAMEBUFFER,He.__webglFramebuffer),J.copy(A.viewport),Q.copy(A.scissor),fe=A.scissorTest,v.viewport(J),v.scissor(Q),v.setScissorTest(fe),$=-1;return}else if(He.__webglFramebuffer===void 0)I.setupRenderTarget(A);else if(He.__hasExternalTextures)I.rebindTextures(A,z.get(A.texture).__webglTexture,z.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let ft=A.depthTexture;if(He.__boundDepthTexture!==ft){if(ft!==null&&z.has(ft)&&(A.width!==ft.image.width||A.height!==ft.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");I.setupDepthRenderbuffer(A)}}let je=A.texture;(je.isData3DTexture||je.isDataArrayTexture||je.isCompressedArrayTexture)&&(Xe=!0);let tt=z.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(tt[G])?ne=tt[G][he]:ne=tt[G],se=!0):A.samples>0&&I.useMultisampledRTT(A)===!1?ne=z.get(A).__webglMultisampledFramebuffer:Array.isArray(tt)?ne=tt[he]:ne=tt,J.copy(A.viewport),Q.copy(A.scissor),fe=A.scissorTest}else J.copy(Ae).multiplyScalar(K).floor(),Q.copy(De).multiplyScalar(K).floor(),fe=nt;if(he!==0&&(ne=B),v.bindFramebuffer(R.FRAMEBUFFER,ne)&&v.drawBuffers(A,ne),v.viewport(J),v.scissor(Q),v.setScissorTest(fe),se){let He=z.get(A.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_CUBE_MAP_POSITIVE_X+G,He.__webglTexture,he)}else if(Xe){let He=G;for(let je=0;je<A.textures.length;je++){let tt=z.get(A.textures[je]);R.framebufferTextureLayer(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0+je,tt.__webglTexture,he,He)}}else if(A!==null&&he!==0){let He=z.get(A.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,He.__webglTexture,he)}$=-1};function Gn(A){let G=z.get(A);return(G.__readFormat!==A.format||G.__readType!==A.type)&&(G.__readFormat=A.format,G.__readType=A.type,G.__formatReadable=E.textureFormatReadable(A.format),G.__typeReadable=E.textureTypeReadable(A.type)),G}this.readRenderTargetPixels=function(A,G,he,ne,se,Xe,Je,He=0){if(!(A&&A.isWebGLRenderTarget)){et("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let je=z.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Je!==void 0&&(je=je[Je]),je){v.bindFramebuffer(R.FRAMEBUFFER,je);try{let tt=A.textures[He],ft=tt.format,xt=tt.type;A.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+He);let Qe=Gn(tt);if(Qe.__formatReadable===!1){et("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Qe.__typeReadable===!1){et("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}G>=0&&G<=A.width-ne&&he>=0&&he<=A.height-se&&R.readPixels(G,he,ne,se,Ne.convert(ft),Ne.convert(xt),Xe)}finally{let tt=me!==null?z.get(me).__webglFramebuffer:null;v.bindFramebuffer(R.FRAMEBUFFER,tt)}}},this.readRenderTargetPixelsAsync=async function(A,G,he,ne,se,Xe,Je,He=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let je=z.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Je!==void 0&&(je=je[Je]),je)if(G>=0&&G<=A.width-ne&&he>=0&&he<=A.height-se){v.bindFramebuffer(R.FRAMEBUFFER,je);let tt=A.textures[He],ft=tt.format,xt=tt.type;A.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+He);let Qe=Gn(tt);if(Qe.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Qe.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Et=R.createBuffer();R.bindBuffer(R.PIXEL_PACK_BUFFER,Et),R.bufferData(R.PIXEL_PACK_BUFFER,Xe.byteLength,R.STREAM_READ),R.readPixels(G,he,ne,se,Ne.convert(ft),Ne.convert(xt),0),R.bindBuffer(R.PIXEL_PACK_BUFFER,null);let Yt=me!==null?z.get(me).__webglFramebuffer:null;v.bindFramebuffer(R.FRAMEBUFFER,Yt);let Nt=R.fenceSync(R.SYNC_GPU_COMMANDS_COMPLETE,0);return R.flush(),await O0(R,Nt,4),R.bindBuffer(R.PIXEL_PACK_BUFFER,Et),R.getBufferSubData(R.PIXEL_PACK_BUFFER,0,Xe),R.bindBuffer(R.PIXEL_PACK_BUFFER,null),R.deleteBuffer(Et),R.deleteSync(Nt),Xe}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,G=null,he=0){let ne=Math.pow(2,-he),se=Math.floor(A.image.width*ne),Xe=Math.floor(A.image.height*ne),Je=G!==null?G.x:0,He=G!==null?G.y:0;I.setTexture2D(A,0),R.copyTexSubImage2D(R.TEXTURE_2D,he,0,0,Je,He,se,Xe),v.unbindTexture()},this.copyTextureToTexture=function(A,G,he=null,ne=null,se=0,Xe=0){let Je,He,je,tt,ft,xt,Qe,Et,Yt,Nt=A.isCompressedTexture?A.mipmaps[Xe]:A.image;if(he!==null)Je=he.max.x-he.min.x,He=he.max.y-he.min.y,je=he.isBox3?he.max.z-he.min.z:1,tt=he.min.x,ft=he.min.y,xt=he.isBox3?he.min.z:0;else{let Ht=Math.pow(2,-se);Je=Math.floor(Nt.width*Ht),He=Math.floor(Nt.height*Ht),A.isDataArrayTexture?je=Nt.depth:A.isData3DTexture?je=Math.floor(Nt.depth*Ht):je=1,tt=0,ft=0,xt=0}ne!==null?(Qe=ne.x,Et=ne.y,Yt=ne.z):(Qe=0,Et=0,Yt=0);let Lt=Ne.convert(G.format),un=Ne.convert(G.type),Ye;G.isData3DTexture?(I.setTexture3D(G,0),Ye=R.TEXTURE_3D):G.isDataArrayTexture||G.isCompressedArrayTexture?(I.setTexture2DArray(G,0),Ye=R.TEXTURE_2D_ARRAY):(I.setTexture2D(G,0),Ye=R.TEXTURE_2D),v.activeTexture(R.TEXTURE0),v.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,G.flipY),v.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,G.premultiplyAlpha),v.pixelStorei(R.UNPACK_ALIGNMENT,G.unpackAlignment);let Mn=v.getParameter(R.UNPACK_ROW_LENGTH),St=v.getParameter(R.UNPACK_IMAGE_HEIGHT),Jn=v.getParameter(R.UNPACK_SKIP_PIXELS),Si=v.getParameter(R.UNPACK_SKIP_ROWS),is=v.getParameter(R.UNPACK_SKIP_IMAGES);v.pixelStorei(R.UNPACK_ROW_LENGTH,Nt.width),v.pixelStorei(R.UNPACK_IMAGE_HEIGHT,Nt.height),v.pixelStorei(R.UNPACK_SKIP_PIXELS,tt),v.pixelStorei(R.UNPACK_SKIP_ROWS,ft),v.pixelStorei(R.UNPACK_SKIP_IMAGES,xt);let Sr=A.isDataArrayTexture||A.isData3DTexture,Pt=G.isDataArrayTexture||G.isData3DTexture;if(A.isDepthTexture){let Ht=z.get(A),ss=z.get(G),Dt=z.get(Ht.__renderTarget),rs=z.get(ss.__renderTarget);v.bindFramebuffer(R.READ_FRAMEBUFFER,Dt.__webglFramebuffer),v.bindFramebuffer(R.DRAW_FRAMEBUFFER,rs.__webglFramebuffer);for(let br=0;br<je;br++)Sr&&(R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,z.get(A).__webglTexture,se,xt+br),R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,z.get(G).__webglTexture,Xe,Yt+br)),R.blitFramebuffer(tt,ft,Je,He,Qe,Et,Je,He,R.DEPTH_BUFFER_BIT,R.NEAREST);v.bindFramebuffer(R.READ_FRAMEBUFFER,null),v.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else if(se!==0||A.isRenderTargetTexture||z.has(A)){let Ht=z.get(A),ss=z.get(G);v.bindFramebuffer(R.READ_FRAMEBUFFER,O),v.bindFramebuffer(R.DRAW_FRAMEBUFFER,W);for(let Dt=0;Dt<je;Dt++)Sr?R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,Ht.__webglTexture,se,xt+Dt):R.framebufferTexture2D(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,Ht.__webglTexture,se),Pt?R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,ss.__webglTexture,Xe,Yt+Dt):R.framebufferTexture2D(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,ss.__webglTexture,Xe),se!==0?R.blitFramebuffer(tt,ft,Je,He,Qe,Et,Je,He,R.COLOR_BUFFER_BIT,R.NEAREST):Pt?R.copyTexSubImage3D(Ye,Xe,Qe,Et,Yt+Dt,tt,ft,Je,He):R.copyTexSubImage2D(Ye,Xe,Qe,Et,tt,ft,Je,He);v.bindFramebuffer(R.READ_FRAMEBUFFER,null),v.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else Pt?A.isDataTexture||A.isData3DTexture?R.texSubImage3D(Ye,Xe,Qe,Et,Yt,Je,He,je,Lt,un,Nt.data):G.isCompressedArrayTexture?R.compressedTexSubImage3D(Ye,Xe,Qe,Et,Yt,Je,He,je,Lt,Nt.data):R.texSubImage3D(Ye,Xe,Qe,Et,Yt,Je,He,je,Lt,un,Nt):A.isDataTexture?R.texSubImage2D(R.TEXTURE_2D,Xe,Qe,Et,Je,He,Lt,un,Nt.data):A.isCompressedTexture?R.compressedTexSubImage2D(R.TEXTURE_2D,Xe,Qe,Et,Nt.width,Nt.height,Lt,Nt.data):R.texSubImage2D(R.TEXTURE_2D,Xe,Qe,Et,Je,He,Lt,un,Nt);v.pixelStorei(R.UNPACK_ROW_LENGTH,Mn),v.pixelStorei(R.UNPACK_IMAGE_HEIGHT,St),v.pixelStorei(R.UNPACK_SKIP_PIXELS,Jn),v.pixelStorei(R.UNPACK_SKIP_ROWS,Si),v.pixelStorei(R.UNPACK_SKIP_IMAGES,is),Xe===0&&G.generateMipmaps&&R.generateMipmap(Ye),v.unbindTexture()},this.initRenderTarget=function(A){z.get(A).__webglFramebuffer===void 0&&I.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?I.setTextureCube(A,0):A.isData3DTexture?I.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?I.setTexture2DArray(A,0):I.setTexture2D(A,0),v.unbindTexture()},this.resetState=function(){ce=0,oe=0,me=null,v.reset(),ze.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return On}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=gt._getDrawingBufferColorSpace(e),t.unpackColorSpace=gt._getUnpackColorSpace()}};function Tg(i,e,t,n){let s=[[1465,146],[1647,120],[1647,704],[1465,653]],r=new Cs().load("passage.webp");r.colorSpace=Xt;let a=new Tn;i.add(a);let o=t(s,s.map(([m,y])=>e(m,y,1141)));o.setAttribute("uv",new Ge([.25,1,.75,1,.75,0,.25,0],2));let l=new Tt(o,new Vt({map:r,side:jt,color:16777215}));a.add(l);let c=n.clone();c.uniforms=n.uniforms;let h=new Tt(t(s,s.map(([m,y])=>e(m,y,1130))),c);h.position.fromArray(e(1647,0,1130)).multiplyScalar(-1);let d=new Tn;d.position.copy(h.position).multiplyScalar(-1),a.add(d),d.add(h);let u=new Tt(new En(8,422,9),new Vt({color:4268567}));u.position.fromArray(e(1466,399,1134)),u.position.add(h.position),d.add(u);let f=0,p=0,_=null;function g(m){p=Math.min(1,Math.max(0,p+m*(f?1/1.27:-1/.72))),a.visible=p>.001;let y=p*p*(3-p*2);if(d.rotation.y=.9*y,l.material.color.setScalar(.33+.88*y),p===1&&_){let S=_;_=null,S()}return y}return{show(m){f=1,_=m},hide(){f=0,_=null},update:g}}function Zu(i,e){let t=document.createElement("canvas");t.width=900,t.height=480;let n=t.getContext("2d"),s=n.createLinearGradient(0,0,0,480);s.addColorStop(0,i?"#6c3218":"#1a0a05"),s.addColorStop(.5,i?"#864326":"#582d15"),s.addColorStop(1,i?"#421d0e":"#381a0a"),n.fillStyle=s,n.fillRect(0,0,900,480);let r=248,a=()=>(r=Math.imul(r,1664525)+1013904223>>>0)/4294967296;for(let l=0;l<3300;l++){let c=a()*490,h=a()*1050-150;n.strokeStyle=l%3?"#2b0e073c":"#df944e30",n.lineWidth=a()*2.2,n.beginPath(),n.moveTo(h,c),n.bezierCurveTo(h+50,c-4,h+100,c+5,h+a()*300,c+a()*2),n.stroke()}if(i)for(let l of[10,860]){n.fillStyle="#2a140b",n.fillRect(l,0,26,480),n.fillStyle="#a55e2c",n.fillRect(l+6,0,6,480);for(let c=0;c<7;c++)n.beginPath(),n.arc(l+12,28+67*c,7,0,Math.PI*2),n.fillStyle="#7c4013",n.fill(),n.strokeStyle="#deb365",n.stroke()}else if(n.strokeStyle="#2b1206",n.lineWidth=27,n.strokeRect(13,11,876,458),n.strokeStyle="#d0924f",n.lineWidth=8,n.strokeRect(6,4,888,472),!e){n.save(),n.translate(440,237),n.rotate(.04),n.shadowColor="#000e",n.shadowBlur=23,n.shadowOffsetY=14,n.fillStyle="#c08948",n.fillRect(-251,-146,502,289),n.shadowColor="transparent",n.fillStyle="#ffe4af",n.fillRect(-248,-143,496,283),n.lineWidth=4,n.strokeStyle="#b78350";for(let l of[-1,1])n.beginPath(),n.moveTo(l*243,135),n.lineTo(l*66,0),n.stroke();n.beginPath(),n.moveTo(-246,-142),n.lineTo(0,52),n.lineTo(246,-142),n.fillStyle="#ecd098",n.fill(),n.stroke();for(let l=0;l<4800;l++)n.fillStyle="#5c310b13",n.fillRect(a()*490-245,a()*278-139,3,1);for(let l of[54,46,40])n.beginPath(),n.arc(0,20,l,0,Math.PI*2),n.strokeStyle="#72180b",n.fillStyle=l===46?"#f59152":"#ae2919",n.fill(),n.stroke();n.font="bold 41px Georgia",n.fillStyle="#ffd696",n.textAlign="center",n.fillText("\u2724",0,34),n.restore()}let o=new pi(t);return o.colorSpace=Xt,o.anisotropy=4,new Vt({map:o,side:jt})}function Ag(){let i=document.createElement("canvas");i.width=1536,i.height=1024;let e=i.getContext("2d"),t=218;function n(){return(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296}function s(a,o,l,c,h){let d=a+Math.cos(l)*c,u=o+Math.sin(l)*c;if(e.beginPath(),e.moveTo(a,o),e.quadraticCurveTo((d+a)*.5+n()*14,(o+u)*.5,d,u),e.lineWidth=h*h*.42+.78,e.stroke(),h>1)for(let f=-1;f<2;f++)s(d,u,l+f*(.43+n()*.49),c*(.52+n()*.26),h-1);else for(let f=-2;f<3;f++){let p=l+f*1.08,_=8+n()*19;e.save(),e.translate(d+n()*8,u+n()*8),e.rotate(p),e.beginPath(),e.moveTo(0,0),e.quadraticCurveTo(_*.58,_*.52,_,0),e.quadraticCurveTo(_*.48,-_*.48,0,0),e.fill(),e.restore()}}e.fillStyle="#000",e.fillRect(0,0,i.width,i.height),e.fillStyle=e.strokeStyle="#eee";for(let a=0;a<13;a++)s(n()*1536,n()*1024,n()*6.28,130+n()*110,5);let r=new pi(i);return r.wrapS=r.wrapT=_s,r}var Eg=`
varying vec3 pos;
void main(){
  float depth=-position.z;
  pos=vec3(uv*depth,depth);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`,Cg=`
varying vec3 pos;
uniform float aperture,time,phase,direction,openAmt,lit,found,water,wet,preview,screen;
uniform sampler2D day,night,shadow,tube;
float H(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float oval(vec2 p,vec2 scale){p/=scale;return exp(-dot(p,p));}
float windowBox(vec2 p,vec4 box){
 return smoothstep(box.x-1.,box.x+1.,p.x)*smoothstep(box.y-1.,box.y+1.,p.y)*(1.-smoothstep(box.z-1.,box.z+1.,p.x))*(1.-smoothstep(box.w-1.,box.w+1.,p.y));
}
float streaks(vec2 p,float rate,float t,float len){
 p.x+=p.y*.037+sin(t*.8+p.y*.001)*6.;
 float strip=floor(p.x/15.);
 p.y-=t*rate+H(vec2(strip,8.))*119.;
 vec2 id=floor(p/vec2(15.,132.));
 vec2 u=fract(p/vec2(15.,132.));
 float a=H(id);
 float x=abs(u.x-(.125+.76*a));
 return (1.-smoothstep(.015,.106,x))*(1.-smoothstep(.0,len,abs(u.y-.5)))*(.32+a*.79);
}
vec3 rainLens(vec2 p,float t){
 vec2 g=p/vec2(28.,71.);
 g.y-=t*.27;
 vec2 id=floor(g);
 float seed=H(id);
 vec2 u=fract(g);
 float c=t*1.93+seed*28.;
 vec2 q=u-vec2(.16+.68*seed+.017*sin(c*2.),.49+.24*sin(c+sin(c)*.73));
 q*=vec2(1.,1.66);
 float r=.054+.074*H(id*1.6);
 float dist=length(q)/r;
 float k=(1.-smoothstep(.86,1.09,dist))*smoothstep(.07,.31,u.y)*(1.-smoothstep(.78,.95,u.y));
 float ray=(1.-smoothstep(.002,.027,abs(q.x)))*smoothstep(-.41,-.01,q.y)*step(q.y,0.);
 return vec3(q*k,(.21*ray+.8*k*oval(q-vec2(-.026,.041),vec2(.029))+.36*k*dist*dist)*smoothstep(.06,.4,seed));
}
void main(){
 float t=time;
 vec2 uv=pos.xy/pos.z, p=uv*vec2(1672.,941.);
 vec2 center=p-vec2(848.,325.);
 float ripple=length(center*vec2(.88,1.0))*.001;
 float progress=phase;
 float radius=-.12+1.42*progress;
 float delta=ripple-radius+.021*sin(p.x*.018+t*3.)+.012*sin(p.y*.036-t*5.);
 float band=exp(-abs(delta)*31.)*sin(progress*3.14159);
 float reveal=1.-smoothstep(-.092,.092,delta);
 float past=reveal;
 vec2 dir=center/max(1.,length(center));
 vec2 v=vec2(uv.x,1.-uv.y);
 float window=windowBox(p,vec4(685.,119.,1036.,534.));
 float porch=window*smoothstep(454.,491.,p.y-.038*(p.x-700.));
 float edge=windowBox(p,vec4(0.,0.,1672.,941.));
 float glow=oval(p-vec2(491.,551.),vec2(185.,160.));
 float shoji=windowBox(p,vec4(496.,127.,667.,455.))+windowBox(p,vec4(1055.,126.,1196.,452.));
 float light=sin(t*2.7)*.36+cos(t*4.56)*.23+sin(t*7.8)*.095+sin(t*1.19)*.48;
 float lightning=mod(t+4.7,21.);
 float strike=(exp(-lightning*6.7)+.73*exp(-abs(lightning-.26)*27.))*(1.-past);
 vec3 drop=vec3(0.);
 float shower=0.;
 if(window>.01&&past<.999){
  vec2 uvGarden=p-vec2(685.,119.);
  drop=rainLens(uvGarden+vec2(13.,4.),t*1.25);
  vec3 small=rainLens(uvGarden*1.8,t*.48);
  drop+=small*.51;
  drop*=.78*window*(1.-smoothstep(428.,502.,p.y));
  shower=.25*streaks(p,648.,t,.255)+.146*streaks(p*1.64,824.,t,.174)+.12*streaks(p*.77,532.,t,.33);
  shower*=window;
  v+=porch*vec2(sin(p.y*1.72+t*4.)*.0007,cos(t*1.6+p.x*.13)*.001);
 }
 vec2 distort=dir*vec2(.004,-.007)*band*sin(delta*93.);
 vec3 a=texture2D(night,v+drop.xy*vec2(.054,.083)+distort).rgb;
 vec3 d=texture2D(day,v+distort).rgb;
 a+=vec3(.56,.82,1.)*(shower+drop.z)*(.87+.13*sin(p.x+t));
 float gardenGlow=oval(p-vec2(847.,356.),vec2(385.,345.));
 a=a*vec3(.96,.954,.987)+vec3(-.044,.01,.079)*gardenGlow;
 a+=vec3(.32,.535,.79)*strike*(.74*window+.13*shoji+gardenGlow*.36);
 a+=vec3(1.,.438,.088)*(.064+.047*light+.061*lit)*glow;
 a+=vec3(.2,.48,.7)*(.22+screen*.5)*oval(p-vec2(1105.,472.),vec2(146.,123.));
 a+=vec3(1.,.51,.122)*(.079+.024*light)*oval(p-vec2(764.,311.),vec2(43.,43.));
 vec2 mat=vec2(p.x,p.y+max(p.y-505.,0.)*.66);
 mat.x+=max(0.,p.y-478.)*.67;
 vec2 drift=vec2(8.*sin(t*.96+sin(p.x*.016)) + 13.*sin(t*.43+p.y*.007),5.*sin(t*1.23+p.x*.022)+7.*cos(.62*t));
 vec2 q=mat/vec2(1536.,1024.);
 float haze=texture2D(shadow,q+drift*.00084,1.56).r;
 float canopy=texture2D(shadow,q*.77+vec2(.13,.24)-drift*.00072,2.86).r;
 float shade=.73*haze+.54*canopy;
 float sunbeam=oval(p-vec2(771.,542.),vec2(672.,427.))*(.53+.47*sin(p.x*.037+p.y*.023+.3*sin(t*.59)));
 d*=1.-shade*(.18+shoji*.085)+(1.-shade)*.061;
 d+=vec3(1.,.703,.24)*sunbeam*.093*(1.-canopy*.8);
 a*=1.-shade*(.09+.18*shoji);
 vec3 color=mix(a,d,past);
 color+=aperture*vec3(.32,.2,.073)*oval(p-vec2(1514.,727.),vec2(159.,139.));
 float crtY=p.y-(p.x-1058.)*.091;
 vec2 st=vec2((p.x-1058.)/105.,(crtY-398.)/100.);
 vec2 r=abs(st-.5);
 float glass=1.-smoothstep(.457,.49,pow(pow(r.x,6.)+pow(r.y,6.),.166667));
 if(glass>.001){
 vec3 signal=texture2D(tube,vec2(st.x,1.-st.y)).rgb;
 color=mix(color,signal+vec3(.055,.042,.018)*smoothstep(.18,.44,r.x),glass*(1.-past)*(.61+.36*screen));
 }
 color+=vec3(.88,.785,.465)*band*.31+vec3(.23,.156,.085)*band*band;
 color*=1.-.09*pow(length((uv-.5)*1.38),3.);
 gl_FragColor=vec4(color,1.);
}`;var yi=1672,si=941,xc=1390,Ju=(i,e,t)=>[(i-836)*t/xc,(470.5-e)*t/xc,-t],Rg=i=>i*i*(3-2*i);function Pg(i,e,t=i){let n=new at;n.setAttribute("position",new Ge(e.flat(),3)),n.setAttribute("uv",new Ge(t.flatMap(([r,a])=>[r/yi,a/si]),2));let s=Bn.triangulateShape(i.map(r=>new we(...r)),[]).flat();return n.setIndex(s),n.computeVertexNormals(),n}function US(){let i=document.createElement("canvas");i.width=yi,i.height=si;let e=i.getContext("2d"),t=new pi(i);t.colorSpace=Xt,t.generateMipmaps=!1,t.minFilter=It;let n=17,s=()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296,r=Array.from({length:124},()=>[s(),s(),s(),s()]),a=new Path2D("M0 1L-9 3 -5 0 -12 -4 -5 -4 -8 -10 -2 -6 0 -16 2 -6 8 -10 5 -4 12 -4 5 0 9 3Z"),o=new Path2D("M1 6L0 0 0 -13 M-6 -8 L0 0 6 -8"),l=(d,u,f,p,_,g)=>{e.beginPath(),e.moveTo(d,u),e.quadraticCurveTo(f,p,_,g),e.stroke()};function c(d,u,f,p){e.save(),e.translate(d,u),e.globalAlpha=p;let _=e.createRadialGradient(0,0,0,0,0,f*1.4);_.addColorStop(0,"#fffbd2"),_.addColorStop(.21,"#ffcc6f85"),_.addColorStop(1,"#ffae2600"),e.fillStyle=_,e.fillRect(-2*f,-2*f,4*f,4*f),e.fillStyle="#fff5ca",e.beginPath(),e.moveTo(0,-f);for(let g=0;g<4;g++)e.quadraticCurveTo(0,0,f*.76,0),e.rotate($n/2);e.fill(),e.restore()}function h(d,u,f,p){e.clearRect(0,0,yi,si),e.save(),e.beginPath(),e.rect(685,119,350,416),e.clip();for(let _=0;_<r.length;_++){let[g,m,y,S]=r[_];if(_<41){let x=(d*(1.32+y)+S)%1,b=690+g*340,T=467+m*59;if(e.lineWidth=1.15,e.strokeStyle="#b7ebff",e.globalAlpha=.72*(1-u)*(1-x),e.beginPath(),e.ellipse(b,T,x*(8+y*20),x*(2+y*4),.064,0,$n*2),e.stroke(),x<.38){e.fillStyle="#b2d9ff";for(let P=-1;P<=1;P+=2)e.beginPath(),e.arc(b+P*x*23,T-Math.sin(x*8)*(y*7+3),1.37-x*2,0,$n*2),e.fill()}}if(_<15){let x=(m+d*(.085+S*.084))%1;e.save(),e.globalAlpha=Math.min(1,(1-x)*12,x*14)*.93,e.translate(679+g*350+39*Math.sin(d*(.81+y)+g*82),119+x*394),e.rotate(Math.sin(_*31+d*2)*1.13+y*6.28),e.scale(.45+.57*S,.22+.64*Math.abs(Math.cos(d*2+_))),e.fillStyle=u>.55?_%3?"#ebce53":"#e89538":_%3?"#e9421e":"#b52612",e.fill(a),e.lineWidth=.83,e.strokeStyle="#ffd37c",e.stroke(o),e.restore()}}if(p>0){e.globalAlpha=Math.sin($n*p),e.lineWidth=2.2,e.strokeStyle="#fff9d5";for(let _=0;_<4;_++)l(921+_,402,909+_*2,394+2*Math.sin(d*15+_),890+_*2,420)}e.restore();for(let _=0;_<96;_++){let[g,m,y,S]=r[_];e.globalAlpha=(.075+.5*u+f*.41)*Math.abs(Math.sin(d*.94+_)),e.fillStyle=_%2?"#fff6cc":"#ffd492",e.beginPath(),e.arc(226+g*1117+12*Math.sin(d*.7+_),60+(m*683+d*(6+S*6))%677,1.54*y+.4,0,$n*2),e.fill()}e.save(),e.globalCompositeOperation="lighter",e.lineCap="round";for(let _=0;_<11;_++)for(let g=0;g<2;g++){let m=(d*.26+_*.09)%1,y=g?773:788,S=g?663:605;e.globalAlpha=.059*Math.sin(m*$n),e.strokeStyle="#ffeddb",e.lineWidth=2+6*m;let x=Math.sin(5*m+d*1.78+_*.25)*15*m;l(y+x,S-m*92,y+x-4*m,S-m*92-7,y+x+Math.sin(_)*4*m,S-m*92-16)}if(e.restore(),ie.photo||c(699,652,15+4*Math.sin(d*2.6),.74+.26*Math.cos(d*3)),!ie.key&&ie.watered&&c(925,425,23,1-u),ie.day&&ie.call&&!ie.can&&c(996,400,21,u),ie.key&&c(1497,435,12+4*Math.cos(d*2.5),.83),f>.005)for(let _=0;_<46;_++){let[g,m,y]=r[_],S=d*1.1+m*$n*2,x=(1-f*.66)*(126+y*654);c(861+Math.cos(S)*x,341+Math.sin(S)*x*.68,4+g*13,f*.75)}t.needsUpdate=!0}return{tex:t,update:h}}function Ig(){let i=new yr({canvas:it("#view"),antialias:!0,alpha:!0,powerPreference:"high-performance"}),e=new Vi,t=new Bt(2*Math.atan(si/2/xc)*180/$n,yi/si,5,5600),n=new Cs,s=document.createElement("canvas");s.width=176,s.height=154;let r=new pi(s),a=s.getContext("2d"),o=a.createImageData(176,154),l=US(),c={day:{value:n.load("day.webp")},night:{value:n.load("night.webp")},time:{value:0},phase:{value:0},direction:{value:1},shadow:{value:Ag()},tube:{value:r},lit:{value:0},screen:{value:0}};c.aperture={value:0};let h=new cn({uniforms:c,side:jt,vertexShader:Eg,fragmentShader:Cg});function d(ue,N,re=h){let de=ue.map(([Ee,k],R)=>Ju(Ee,k,Array.isArray(N)?N[R]:N)),ae=new Tt(Pg(ue,de),re);return e.add(ae),ae}let u=Tg(e,Ju,Pg,h),f=[[0,0],[yi,0],[yi,si],[0,si]];d(f,4240).renderOrder=2,d([[0,0],[496,0],[496,532],[0,758]],[1220,2060,2060,1220]),d([[486,0],[1235,0],[1235,585],[486,532]],2080),d([[1235,0],[1672,0],[1672,744],[1235,585]],[2070,1300,1300,2070]),d([[0,751],[486,529],[1235,583],[1672,725],[1672,941],[0,941]],[1200,2050,2050,1290,861,861]),d([[83,445],[416,399],[418,600],[173,690],[82,667]],[1100,1420,1420,1040,1080]),d([[82,438],[171,448],[175,683],[82,665]],1040),d([[107,434],[83,287],[141,265],[192,302],[157,402],[258,398],[280,323],[345,313],[387,329],[389,402],[349,417],[135,443]],1190),d([[449,496],[497,473],[556,487],[557,614],[541,629],[451,626]],1280),d([[1046,389],[1121,365],[1236,383],[1233,516],[1253,532],[1250,626],[1222,654],[1009,618],[1007,522],[1044,502]],1450),d([[1241,122],[1444,99],[1444,665],[1244,617]],[1860,1580,1580,1860]),d([[298,741],[400,650],[523,660],[603,688],[482,786],[303,771]],1e3),d([[921,843],[1016,723],[1188,745],[1192,777],[1161,892],[931,861]],827),d([[468,721],[593,598],[968,634],[885,782]],[789,1111,1038,736]),d([[468,721],[885,768],[881,881],[854,878],[852,790],[508,753],[506,839],[480,838]],735),d([[745,654],[793,648],[786,600],[802,605],[809,562],[842,551],[876,566],[892,669],[800,674],[790,706],[750,703]],803);let p=Zu(!0),_=Zu(!1,!1),g=Zu(!1,!0),m=new Vt({color:13731902,side:jt}),y=0,S=d([[177,536],[417,480],[417,538],[177,606]],[1033,1388,1388,1033]);S.material=h.clone(),S.material.uniforms=c,S.material.depthTest=!1,S.renderOrder=16;let x=new Tn;e.add(x);function b(ue){let N=new at;N.setAttribute("position",new bt(new Float32Array(12),3)),N.setIndex([0,1,2,0,2,3]),N.setAttribute("uv",new Ge([0,1,1,1,1,0,0,0],2));let re=new Tt(N,ue.isMaterial?ue:new Vt({color:ue,side:jt}));return x.add(re),re.renderOrder=5+x.children.length,re.material.depthTest=!1,re.frustumCulled=!1,(de,ae,Ee,k)=>{let R=N.attributes.position;[de,ae,Ee,k].forEach((Z,j)=>R.setXYZ(j,...Z)),R.needsUpdate=!0}}let T=b(p),P=b(m),M=b(2625801),w=b(_),C=b(11956018);function D(ue){if(x.visible=S.visible=ue>.001,!x.visible)return;let N=(de,ae,Ee=0)=>{let k=938+117*de-ue*ae*85;return Ju(177+240*de+ue*ae*128,536-56*de+(70-11*de)*Ee+ue*ae*58,k)};T(N(0,0),N(0,1),N(0,1,1),N(0,0,1)),P(N(0,0),N(0,1),N(.033,1),N(.033,0)),M(N(.033,0,.08),N(.99,0,.08),N(.99,1,.08),N(.033,1,.08)),x.children[3].material=ie.letter?g:_,w(N(.032,0),N(.979,0),N(.979,1),N(.032,1)),C(N(.97,0),N(1,0),N(1,1),N(.97,1));let re=S.geometry.attributes.position;[[0,1,0],[1,1,0],[1,1,1],[0,1,1]].forEach((de,ae)=>{let[Ee,k,R]=N(...de);re.setXYZ(ae,Ee,k,R+3)}),re.needsUpdate=!0,S.frustumCulled=!1}let F=new Tt(new qi(yi*618/xc,si*618/xc),new Vt({map:l.tex,transparent:!0,depthWrite:!1}));F.position.z=-618,e.add(F);let B=new Tn;e.add(B),B.position.fromArray(Ju(991,115,1730));let O=new Ts({color:14456909,metalness:.41,roughness:.29});function W(ue,N,re,de=0,ae=0,Ee=B){let k=new Tt(ue,re);return k.position.set(de,N,ae),Ee.add(k),k}let ce=new nr([[21,-12],[22,-7],[21,3],[17,13],[10,19],[3,21],[0,21]].map(ue=>new we(...ue)),40),oe=new sr({color:6930899,specular:16774609,shininess:74,transparent:!0,opacity:.44,side:jt});W(ce,-63,oe),W(new Ss(.92,.82,101,6),-51,O),W(new ir(21,1.48,8,40),-75,O).rotation.x=$n/2,W(new Yi(4.37,16,10),-76,O);for(let ue=0;ue<5;ue++){let N=ue*$n*.4;W(new Yi(2.13,9,8),-65+Math.sin(N)*4,new Vt({color:14046771}),-6+Math.cos(N)*4,20)}let me=W(new En(13,46,.76),-116,new rr({color:15382657}));for(let ue=0;ue<6;ue++)W(new En(ue%2?3:5,1,1),16-ue*6,new Vt({color:8138777}),0,.64,me);let $=new ur(16772285,2.63);$.position.set(-520,600,510),e.add($,new lr(16772555,9621247,1.66));let Y=0,J=0,Q=+ie.day,fe=ie.day?1:-1,Pe=0,Te=0,Me=0,q=0,K=0,xe=0,ye,Ae=0;function De(){let ue=it("#stage"),N=ue.getBoundingClientRect(),re=it(".mirror").getBoundingClientRect(),de=it("#app").getBoundingClientRect(),ae=Math.min(yi,N.width/N.height*si);ye={r:N,v:re,a:de,w:ae,layer:it("#layer")},i.setPixelRatio(Math.min(2,2176/de.width,devicePixelRatio)),i.setSize(de.width,de.height,!1),ye.layer.style.width=100*yi/ae+"%"}function nt(ue,N,re,de,ae,Ee=!1){let k=ye.a,R=ue.x-k.x,Z=k.bottom-ue.bottom;i.setViewport(R,Z,ue.width,ue.height),i.setScissor(R,Z,ue.width,ue.height),t.setViewOffset(yi,si,N,re,de,ae),t.position.set(Ee?0:Me,Ee?0:q,0),t.rotation.set(t.position.y/1550,-t.position.x/1550,0,"YXZ"),i.render(e,t)}i.autoClear=!1;let le=0;function _e(ue,N,re){if(!ye)return;if(c.aperture.value=u.update(N),J+=N,re&&Q===+ie.day&&c.aperture.value===0&&Math.abs(Pe-Te)<.001&&J-le<.116)return Q;le=J,fe=ie.day?1:-1,Q=Is(Q+fe*N/1.39,0,1);let de=Rg(Q),ae=Math.sin(Q*$n);if(Pe=Pe+(Te-Pe)*(1-Math.exp(-N*6.4)),Me+=(K-Me)*(1-Math.exp(-N*4.7)),q+=(xe-q)*(1-Math.exp(-N*4.7)),c.phase.value=de,c.direction.value=fe,c.time.value=J,c.screen.value=ie.signal?1:0,c.lit.value=ie.lamp?1:0,Y++%2===0){let z=o.data;for(let I=0;I<z.length;I+=4){let V=Math.random()*(ie.signal?49:153)+19;z[I]=V*.82,z[I+1]=V*.91,z[I+2]=V,z[I+3]=255}a.putImageData(o,0,0),ie.signal&&(a.font="bold 66px monospace",a.fillStyle="#ffe3a5",a.textAlign="center",a.fillText("735",88,98)),a.fillStyle="#110f2166";for(let I=0;I<154;I+=4)a.fillRect(0,I,176,1);r.needsUpdate=!0}Ae>0&&(Ae=Math.max(0,Ae-N*.66)),l.update(J,de,ae,Ae),y+=((ie.open&&ie.day?1:0)-y)*(1-Math.exp(-N*7)),D(Rg(y)),B.rotation.z=.044*Math.cos(J*2.13)+.087*Math.sin(J*1.5)+ae*.43*Math.sin(J*6),me.rotation.y=.47+Math.sin(J*2.8)*.74;let{r:Ee,v:k,w:R,layer:Z}=ye,j=(yi-R)*Pe;Z.style.left=-100*j/R+"%",i.setScissorTest(!1),i.setClearColor(1445130,0),i.clear(),i.setScissorTest(!0);let E=1-.031*ae-.079*c.aperture.value;nt(Ee,j+R*(1-E)*(.59+.39*c.aperture.value),si*(1-E)*.39,R*E,si*E),F.visible=!1,c.phase.value=1-de,c.direction.value=-fe;let v=601,U=v*k.width/Math.max(1,k.height);return k.width&&k.height&&nt(k,854-U*.5,53,U,v,!0),F.visible=!0,de}return document.addEventListener("pointermove",ue=>{ue.pointerType==="mouse"&&(K=(ue.clientX/innerWidth-.5)*7,xe=(.5-ue.clientY/innerHeight)*4.3)}),{render:_e,rect:De,passageway:u,turn:ue=>Te=+ue,pour:()=>Ae=1,restart:()=>{Q=+ie.day,Pe=Te=0}}}function Lg(){let i=!0,e=0,t=!1,n,s,r,a;function o(){if(!n)return;let d=i&&!document.hidden;if(d===t)return;t=d,clearTimeout(a);let u=n.currentTime,f=s.gain;f.cancelScheduledValues(u),f.setValueAtTime(f.value,u),f.linearRampToValueAtTime(d?.91:0,u+(d?.068:.018)),d?n.resume().catch(()=>{}):(r.quiet(u),a=setTimeout(()=>{t||n.suspend().catch(()=>{})},38))}function l(){if(document.hidden)return;if(n){i&&n.state!=="running"&&n.resume().catch(()=>{});return}let d=window.AudioContext||window.webkitAudioContext;if(d){try{n=new d}catch{return}s=n.createGain(),s.gain.value=0,s.connect(n.destination),r=FS(n,s,e),document.addEventListener("visibilitychange",o),i?o():n.suspend().catch(()=>{})}}function c(d,u,f){e=Math.max(0,Math.min(1,u)),i=!!f,o(),t&&r.tick(n.currentTime,d,e)}function h(d,u){t&&!document.hidden&&r.effect(d,u,n.currentTime+.009)}return{unlock:l,update:c,sfx:h}}function FS(i,e,t){let n=Math.PI,s=24e3,r=4041986;function a(){return r=Math.imul(r,1664525)+1013904223>>>0,r/4294967296}let o=(k,R)=>k+(R-k)*a();function l(k,R=1){let Z=i.createGain();return Z.gain.value=R,Z.connect(k),Z}let c=l(e),h=l(c,Math.cos(t*n/2)),d=l(c,Math.sin(t*n/2)),u=l(c),f=i.createConvolver(),p=i.createBuffer(2,Math.ceil(i.sampleRate*1.56),i.sampleRate);for(let k=0;k<2;k++){let R=p.getChannelData(k),Z=0;for(let j=0;j<R.length;j++)Z+=.31*(2*a()-1-Z),R[j]=.042*Z*(1-j/R.length)**3*Math.max(0,Math.min(1,j/i.sampleRate*17-.45));for(let j of[.011,.024,.057])R[Math.floor(i.sampleRate*(j+.003*k))]=o(.14,.28)}f.normalize=!1,f.buffer=p,c.connect(f).connect(l(e,.24));let _=i.createBuffer(2,4*s,s);for(let k=0;k<2;k++){let R=_.getChannelData(k);for(let Z=0;Z<R.length;Z++)R[Z]=2*a()-1}function g(k,R,Z){let j=i.createBiquadFilter();return j.type="bandpass",j.frequency.value=R,j.Q.value=Z,k.connect(j),j}function m(k,R){let Z=i.createStereoPanner();return Z.pan.value=R,Z.connect(k),Z}function y(k,R,Z,j,E,v){let U=l(m(k,v),0);return U.gain.setValueAtTime(0,R),U.gain.linearRampToValueAtTime(Z,R+E),U.gain.exponentialRampToValueAtTime(2e-6,R+j),U}function S(k,R,Z,j,E,v,U=Z,z=.002){let I=i.createOscillator();return I.frequency.setValueAtTime(Z,R),U!==Z&&I.frequency.exponentialRampToValueAtTime(U,R+E*.74),I.connect(y(k,R,j,E,z,v)),I.start(R),I.stop(R+E+.005),I}function x(k,R,Z,j,E,v,U,z,I=.003){let V=i.createBufferSource();V.buffer=_,V.loop=!0;let ee=g(V,Z,E);ee.frequency.setValueAtTime(Z,R),ee.frequency.exponentialRampToValueAtTime(j,R+U),ee.connect(y(k,R,v,U,I,z)),V.start(R,a()*_.duration),V.stop(R+U+.005)}function b(k,R,Z,j,E){x(k,R,Z*5.6,Z*2.8,.87,j*2,.055,E,.001),S(k,R,Z,j,.11,E,Z*.93,.001),S(k,R+.001,Z*1.76,j*.41,.062,E)}function T(k,R,Z,j,E){x(k,R,3300,1400,1.1,j*1.58,.047,E),S(k,R+.006,Z,j,.163,E,Z*2.26),S(k,R+.007,Z*2.03,j*.22,.094,E,Z*3.76)}function P(k,R,Z,j,E,v){let U=i.createBufferSource();U.buffer=R,U.loop=!0,U.playbackRate.value=v;let z=l(m(k,E),0);return g(U,Z,j).connect(z),U.start(0,a()*R.duration),z.gain}let M=i.createBuffer(2,s*6,s),w=Float32Array.from({length:688},(k,R)=>(1-R/960)**6);for(let k=0;k<2;k++){let R=M.getChannelData(k),Z=_.getChannelData(k);for(let j=0;j<730;j++){let E=Math.floor(a()*(R.length-970)),v=o(.24,1.03),U=.09+a()**4*.42,z=Math.floor(a()*(Z.length-w.length)),I=0;for(let V=0;V<w.length;V++)I+=v*(Z[z+V]-I),R[E+V]+=U*I*w[V]}}let C=i.createBuffer(1,s*4,s),D=C.getChannelData(0),F=0,B=0;for(let k=0;k<D.length;k++){let R=k/s;F+=2*n/s*(4150+119*Math.sin(4.4*R)+31*Math.sin(36*R)),B+=2*n/s*(78+12*Math.sin(3.4*R));let Z=(.55+.45*Math.cos(B))**2,j=Math.min(1,R*10,(4-R)*9);D[k]=j*Z*(.68*(a()*2-1)+.23*Math.sin(F)+.09*Math.sin(F*1.173))}let O=P(h,_,857,.61,0,.84),W=P(h,_,221,.73,-.15,.71),ce=P(h,M,2510,.76,.13,1),oe=P(c,_,1750,.73,.21,1.05),me=P(d,_,571,.58,-.16,.91),$=P(d,C,4150,1.87,-.33,1),Y=P(d,C,3540,1.5,.43,.839);function J(k){x(h,k,81,51,.86,.21,8.3,-.03,.99);for(let R=0;R<6;R++){let Z=R*.51+a()*.34,j=-.31+.094*R;x(h,k+Z,o(85,126),53,.81,.21/(1+R*.21),o(4.2,6.7),j,.18+a()*.49),x(h,k+Z,o(192,230),105,.75,.073/(1+R*.19),3.66,j,.11+a()*.34)}}function Q(k){let R=a()<.5?[392,587,494]:[440,659,587],Z=a()<.25?2:3;for(let j=0;j<Z;j++){let E=k+j*.17+.08*a(),v=o(.08,.43),U=R[j]*o(.986,1.01);b(d,E,U*.54,.006,v),S(d,E,U,.014-j*.002,.88,v),S(d,E,U*2.71,.0039,.37,v),S(d,E+.002,U*4.08,.0019,.22,v)}}let fe=[[[40,55,59],0,76,3,71,4,67],[[35,50,57],0,66,4,71],[[36,52,59],0,67,2,71,3,74],[[43,50,59],0,71],[[42,50,57],1,69,2,71,4,74],[[40,55,59],0,76,3,79,5,76],[[45,52,60],0,74,3,72],[[35,54,62],0,71],[[36,55,59],0,67,2,71,4,76],[[38,54,57],0,78,4,76],[[35,54,62],0,74,3,71,5,74],[[40,55,59],0,79],[[45,52,60],0,76,2,72,3,69],[[38,54,60],0,74,2,71,4,69],[[43,50,59],0,67],[[42,50,57],4,69,5,71],[[40,55,59],0,76,3,71,4,67],[[35,50,57],0,66,3,71],[[36,52,59],0,67,2,71,3,74],[[43,50,59],0,79,3,76],[[45,52,60],0,72,2,71,4,69],[[35,54,57],0,71,3,66],[[40,55,59],0,64],[[40,54,59]]];function Pe(k,R,Z,j){let E=i.createBuffer(1,s*Z,s),v=E.getChannelData(0);for(let[z,I,V]of R){let ee=z*k*2*n/s,X=Math.exp(-1/(s*V)),te=2*Math.cos(ee)*X,Se=X*X,Ce=0,Ie=Math.sin(ee)*I,Re=Math.min(v.length,Math.ceil(7*s*V));for(let Fe=0;Fe<Re;Fe++){v[Fe]+=Ie;let $e=te*Ie-Se*Ce;Ce=Ie,Ie=$e}}let U=0;for(let z=0;z<v.length;z++)z<780&&(U+=j*(2*a()-1-U),v[z]+=.18*U*(1-z/780)**3),v[z]*=Math.min(1,z*j/34,(v.length-1-z)/3500);return E}let Te=Pe(587.33,[[1,.76,.8],[1.0027,.22,1.04],[2.005,.18,.28],[2.746,.28,.3],[5.363,.16,.17],[7.34,.065,.088],[8.87,.088,.05]],3,.72),Me=Pe(164.81,[[1,.61,1.12],[1.002,.23,1.16],[1,.19,.106],[2.002,.36,.61],[3.005,.21,.36],[4.009,.12,.221],[5.017,.104,.12],[7.07,.07,.067],[9.18,.052,.031]],4,.22);function q(k,R,Z,j,E=!1){let v=i.createBufferSource();v.buffer=E?Te:Me;let U=2**((R-(E?74:52))/12)*o(.999,1.001);v.playbackRate.value=U;let z=l(m(u,j),Z*o(.91,1.06));v.connect(z),z.gain.setTargetAtTime(0,k+(E?1.53:1.85),.17),v.start(k),v.stop(k+3.14)}let K=0,xe=i.currentTime+.39;function ye(k){if(xe>k+.36)return;let R=Math.max(k+.03,xe),[Z,...j]=fe[K],E=K%8===7,v=.391+.009*Math.sin(.76*K)+(E?.039:0),U=K>=8&&K<16?1.09:.97;q(R,Z[0],.023*U,-.23),q(R+v*1.97,Z[1],.014*U,-.081),E||q(R+v*(K%2===0?4.02:2.18),Z[2],.012*U,.04);for(let z=0;z<j.length;z+=2){let I=j[z],V=j[z+1];q(R+I*v+a()*.015,V,(I===0?.024:.018)*U,.16,!0)}xe=R+6*v,K=(K+1)%fe.length}let Ae=-1,De=.46,nt=1.1,le=8.4,_e=2.63,ue=t>.5;function N(k,R,Z){if(k-Ae<.032)return;Ae=k;let j=Math.sin(.81*R+.33*Math.sin(R*.57)),E=.5+.5*Math.sin(R*.28+.48*Math.sin(R*.8));if(h.gain.setTargetAtTime(Math.cos(Z*n/2),k,.038),d.gain.setTargetAtTime(Math.sin(Z*n/2),k,.038),u.gain.setTargetAtTime(1.03-.06*Z,k,.39),O.setTargetAtTime(.019+.009*E,k,.32),W.setTargetAtTime(.024+.012*E,k,.49),ce.setTargetAtTime(.069+.01*j,k,.2),oe.setTargetAtTime(.009+.004*Z+.002*j,k,.21),me.setTargetAtTime(.015+.009*E+.004*j,k,.41),$.setTargetAtTime(.004+.013*(.5+.5*Math.sin(R*1.59+.6*Math.sin(.42*R)))**2,k,.058),Y.setTargetAtTime(.003+.009*(.5+.5*Math.sin(R*1.1+2))**2,k,.091),ue!==Z>.5&&(ue=Z>.5,ue?_e=k+o(1.4,3.8):le=k+o(6,16)),k>De&&Z<.96){let v=o(-.55,.47);T(h,k+.015,o(480,1250),o(.012,.026),v),a()<.46&&T(h,k+o(.11,.32),o(680,1350),.012,v),De=k+o(.46,2.11)}if(k>nt){for(let v=0;v<4;v++)T(c,k+v*.082+a()*.066,o(830,1980),.0031,.21);nt=k+o(.67,2.53)}k>le&&Z<.12&&(J(k+.01),le=k+o(26,52)),k>_e&&Z>.87&&(Q(k+.01),_e=k+o(9,23)),ye(k)}let re=new Map;function de(k,R){let Z=re.get(k);Z&&Z.gain.setTargetAtTime(0,R,.009),re.delete(k)}function ae(k){for(let R of re.keys())de(R,k)}function Ee(k,R,Z){de(k,Z);let j=l(c);re.set(k,j);let E=-.39;switch(k){case"time":{let v=R>0,U=v?-1:1,z=v?1860:146,I=v?146:1860;x(j,Z,z,I,.81,.101,1.12,U*.15,.38),x(j,Z+.12,z*1.6,I*1.6,2.2,.064,.91,-U*.21,.24),S(j,Z,v?330:110,.017,1.29,-.11,v?110:330,.406);for(let V=0;V<8;V++){let ee=V/7,X=v?1-(1-ee)**2:ee*ee;b(j,Z+.59*X,V%2===0?995:722,.013+.009*Math.sin(ee*n),U*(ee-.5))}for(let[V,ee]of[329.63,493.88,659.25].entries())S(j,Z+.37+.067*(v?2-V:V),ee,.021,2.62,(V-1)*.24);break}case"phone":{de("bell",Z);let v=Math.max(1,Math.min(10,Math.round(Number(R))||10)),U=.054*v;b(j,Z,386,.028,E),x(j,Z,680,1720,1,.067,.21,E,.072),x(j,Z+.093,1650,670,2,.056,U+.188,E,.45*U);for(let z=0;z<v;z++){let I=Z+.098+.054*z;b(j,I,859+a()*39,.028,E),b(j,I+.018,485,.015,E)}b(j,Z+.11+U,239,.032,E);break}case"bell":{for(let v of[0,.56])for(let U=0;U<7;U++){let z=U%2?778:636,I=Z+v+U*.046;S(j,I,z*o(.998,1.002),.021,1.11,E),S(j,I,z*1.62,.013,.82,E),S(j,I,z*2.87,.01,.42,E),S(j,I,z*4.12,.005,.16,E),x(j,I,2370,1560,1.2,.029,.041,E)}break}case"receiver":de("bell",Z),de("phone",Z),b(j,Z,271,.046,E),b(j,Z+.024,660,.022,E),x(j,Z+.02,315,950,.8,.078,.28,E,.055),b(j,Z+.103,169,.054,E),S(j,Z+.113,624,.009,.26,E);break;case"drawer":b(j,Z,188,.029,-.37),x(j,Z,280,485,.86,.17,.55,-.34,.127),x(j,Z+.042,1330,554,2,.055,.31,-.24,.12),S(j,Z+.041,162,.014,.39,-.26,255,.083),b(j,Z+.318,102,.062,-.23),b(j,Z+.346,218,.034,-.23),S(j,Z+.353,838,.009,.35,-.22);break;case"paper":x(j,Z,1130,4280,.74,.074,.389,-.18,.096),x(j,Z+.098,3680,635,.64,.062,.43,.23,.085);for(let v=0;v<8;v++){let U=a()*.242;x(j,Z+U,o(1600,4250),920,1.08,.036,.037,U*2-.25)}b(j,Z+.297,278,.012,.18);break;case"tv":b(j,Z,285,.04,.32),x(j,Z+.018,2120,690,.42,.091,.51,.33,.049),x(j,Z+.153,1290,5330,1.3,.101,.31,.33,.058),S(j,Z+.012,116,.02,.71,.34,60,.048),S(j,Z+.077,497,.005,.309,.34,2980,.086),b(j,Z+.296,667,.016,.33);break;case"pour":b(j,Z,258,.014,.11),x(j,Z+.04,780,1930,.6,.052,1.62,.13,.43);for(let v=0;v<32;v++){let U=v/32,z=Z+.065+U*1.08+a()*.027;T(j,z,o(525,1430)*(1+.38*U),o(.006,.018),o(.03,.25)),v%6===0&&S(j,z,o(182,235),.022,.199,.11,330)}T(j,Z+1.35,975,.015,.22),T(j,Z+1.56,772,.008,.22);break;case"click":b(j,Z,631,.036,.09),b(j,Z+.022,291,.023,.09),S(j,Z,1410,.011,.21,.09);break;case"key":for(let[v,U]of[1435,2107,1734].entries())S(j,Z+v*.057,U,.013,.389,-.17),S(j,Z+v*.057,U*1.74,.006,.245,-.17);x(j,Z+.09,2820,1170,1.13,.074,.28,-.18,.08);for(let v=0;v<4;v++)b(j,Z+.22+v*.029,o(570,882),.023,-.17);b(j,Z+.381,152,.054,-.17),b(j,Z+.437,350,.031,-.17);break;case"door":{b(j,Z,126,.054,-.17),x(j,Z+.12,368,144,.62,.069,1.74,-.22,.37);let v=i.createBuffer(1,Math.floor(s*1.4),s),U=v.getChannelData(0),z=0;for(;z<U.length-960;){let V=z/s,ee=Math.sin(V*n/1.39)**1.4,X=18+108*ee+14*Math.sin(V*24)*ee,te=o(.021,.053)*(.45+ee*.55),Se=2*n*o(382,396)/s;for(let Ce=0;Ce<960;Ce++){let Ie=Se*Ce,Re=Math.sin(Ie)+.47*Math.sin(2.73*Ie)+.23*Math.sin(4.27*Ie);U[z+Ce]+=te*(1-Ce/960)**7*(Re+a()*.23-.115)}z+=Math.round(s/X*o(.85,1.15))}let I=i.createBufferSource();I.buffer=v,I.connect(m(j,-.23)),I.start(Z+.062),b(j,Z+1.41,115,.037,-.37),x(j,Z+.63,680,2230,.79,.043,2.34,-.16,.44);break}}}return{tick:N,effect:Ee,quiet:ae}}function Dg(i,e){let{PI:t,sin:n,cos:s}=Math,r=2*t,a=new i.OrthographicCamera(-6.3,6.3,4.2,-4.2,.1,50);a.position.set(0,-2.5,18),a.lookAt(0,.02,0);let o=new i.DirectionalLight(16772561,2.7),l=new i.DirectionalLight(10350591,2.1);o.position.set(-4,7,5),l.position.set(4,2,-3),e.add(o,l,new i.HemisphereLight(16773072,14075331,1.72));let c=691,h=()=>(c=Math.imul(1664525,c)+1013904223>>>0)/4294967296;function d(N,re){let de=document.createElement("canvas");return de.width=N,de.height=re,de.getContext("2d")}function u(N){let re=new i.CanvasTexture(N.canvas);return re.anisotropy=4,re}let f=new i.Group,p=new i.Group,_=new i.Group,g=new i.Group;e.add(f),f.position.y=4.43,f.add(p),p.position.y=-4.43,p.add(_),_.position.y=2.93,_.add(g),g.position.y=-3.81;function m(N,re,de,ae=p,Ee=0,k=0){let R=new i.Mesh(N,re);return R.position.set(Ee,de,k),ae.add(R),R}let y=(N,re,de=56)=>new i.MeshPhongMaterial({color:N,specular:re,shininess:de}),S=y(12609588,16766100),x=y(15377728,16773071),b=y(10429463,10571314,17),T=y(14783547,16767892,19),P=y(1672843,14483455),M=y(5515554,8734500),w=new i.SphereGeometry(1,40,24);function C(N,re,de,ae,Ee=p){let k=m(w,ae,N,Ee);return k.scale.set(re,de,re),k}function D(N,re,de,ae,Ee=p){let k=m(new i.TorusGeometry(re,de,12,96),ae,N,Ee);return k.rotation.x=t/2,k}function F(N,re,de,ae=p,Ee=48){let k=new i.CatmullRomCurve3(N.map(R=>new i.Vector3(...R)));return m(new i.TubeGeometry(k,Ee,re,7,!1),de,0,ae)}for(let N=0;N<3;N++)F(Array.from({length:88},(re,de)=>{let ae=de*.509+N*r/3;return[.047*n(ae),4.59-de*.0157,.047*s(ae)]}),.043,N===0?T:b,p,123);for(let N=0;N<2;N++){let re=N?1:-1;F([[0,3.3,.04],[re*.27,3.57,0],[re*.36,3.42,-.04],[re*.08,3.29,.09]],.046,b)}C(3.37,.136,.133,x),C(3.19,.176,.171,P),D(3.058,.137,.036,S),C(2.99,.282,.094,x),F([[0,.06,0],[0,-3.81,0]],.034,b,_),C(-2.63,.113,.136,P,_),C(-2.897,.296,.302,S,_),D(-2.897,.296,.024,x,_),C(-3.204,.119,.093,x,_);for(let N=0;N<18;N++){let re=N*r/18,de=.12+.09*h();F([[.067*s(re),-3.23,.067*n(re)],[.115*s(re),-3.43,.115*n(re)],[de*s(re),-3.65-h()*.12,de*n(re)]],.019,N%4?b:T,_,6)}for(let N=0;N<4;N++)D(-3.29-.031*N,.105,.021,N%2?x:T,_);let B=d(2048,552);function O(N,re,de,ae){B.save(),B.translate(N,re),B.rotate(ae),B.scale(de,Math.abs(de));let Ee=(v,U)=>{B.fillStyle=U,B.fill(new Path2D(v))},k=(v,U,z)=>{B.lineWidth=z,B.strokeStyle=U,B.stroke(new Path2D(v))},R="#ff4815",Z="#bf1d0b",j="#ffac24",E="#fff8d6";Ee("M-41 11 Q-77 -63 -143 -42 C-103 -27 -114 26 -52 23 Q-101 3 -141 71 Q-97 52 -80 62 Q-51 64 -41 11",R),Ee("M-38 10 Q-116 -8 -150 20 Q-94 12 -88 34 Q-62 42 -38 10",j),Ee("M-16 -18 Q-47 -60 28 -52 L21 -35 M-14 30 Q-45 54 -54 33 L-41 17",Z),Ee("M-67 13 C-21 2 -22 -57 37 -38 C114 -13 67 57 4 42 Q-37 32 -67 13",E),Ee("M-67 13 C-21 2 -22 -57 37 -38 Q63 -30 70 -12 C39 13 29 -14 12 14 Q-4 41 -29 26Z",R),Ee("M-17 3 Q-29 -12 -9 -22 Q29 -27 7 -4Z",j),Ee("M18 18 Q40 43 4 68 Q13 40 -4 21Z",R),k("M39 -20 Q25 0 43 20 M53 30 Q67 27 70 11",Z,3),k("M-65 8 Q-107 -40 -134 -39 M-52 20 Q-79 31 -119 58 M5 24 L15 50",E,2.1);for(let v=0;v<5;v++)B.beginPath(),B.arc(52+v%2,-12+v%2,[12,9,7,5,2][v],0,r),B.fillStyle=[E,j,"#251717","#251319",E][v],B.fill();B.restore()}O(924,281,1.14,-.38),O(1152,385,-.82,.3);for(let N=0;N<31;N++){let re=723+h()*604,de=124+h()*385;B.beginPath(),B.arc(re,de,2+h()**3*13,0,r),B.strokeStyle=N%3?"#effffaab":"#ffd984",B.lineWidth=2,B.stroke()}for(let N=0;N<11;N++){let re=N*209;B.strokeStyle="#ffde91",B.lineWidth=2,B.stroke(new Path2D("M"+re+" 518 q51 -17 98 0 t111 0"))}let W=[[1.864,.01],[1.901,.07],[1.954,.26],[2.012,.58],[2.035,.88],[2.026,1.13],[1.988,1.42],[1.91,1.72],[1.77,2.02],[1.566,2.31],[1.33,2.54],[1.082,2.71],[.831,2.83],[.5,2.921],[.16,2.96]],ce=new i.LatheGeometry(W.map(N=>new i.Vector2(...N)),128,-t),oe=ce.attributes.uv;for(let N=0;N<oe.count;N++)oe.setY(N,ce.attributes.position.getY(N)/2.96);let me=u(B),$={value:0};for(let N of[!1,!0]){let re=new i.ShaderMaterial({uniforms:{paint:{value:me},front:{value:N?1:0},flash:$},transparent:!0,depthWrite:!1,side:N?i.FrontSide:i.BackSide,vertexShader:`
        varying vec2 v; varying vec3 N,E;
        void main(){
          v=uv;
          vec4 p=modelMatrix*vec4(position,1.);
          E=normalize(cameraPosition-p.xyz);
          N=normalize(mat3(modelMatrix)*normal);
          gl_Position=projectionMatrix*viewMatrix*p;
        }`,fragmentShader:`
        uniform sampler2D paint;
        uniform float front,flash;
        varying vec2 v; varying vec3 N,E;
        float light(vec3 r,vec3 sun,float sharp){
          return pow(max(0.,dot(r,normalize(sun))),sharp);
        }
        void main(){
          vec3 n=normalize(N),e=normalize(E);
          vec3 r=reflect(-e,n);
          float f=pow(1.-abs(dot(n,e)),2.);
          float sun=light(r,vec3(-.74,.58,.41),180.)+.75*light(r,vec3(.86,.36,-.61),140.);
          float gold=light(r,vec3(-.7,.65,.35),14.)+light(r,vec3(.66,-.36,.5),24.);
          vec2 p=r.xy+vec2(.48,-.45);
          vec2 cell=abs(fract(p/vec2(.19,.24)+.5)-.5);
          float pane=(1.-smoothstep(.435,.48,max(cell.x,cell.y)))*(1.-smoothstep(.27,.315,max(abs(p.x),abs(p.y)*.86)))*step(.12,r.z);
          float sky=smoothstep(.16,.65,r.y);
          float line=exp(-70.*abs(r.y-.34))+.44*exp(-55.*abs(r.y-.14));
          float glint=sun*(1.45+flash)+gold*.34+.44*pane+.29*line;
          vec3 c=mix(vec3(.095,.54,.614),vec3(.54,.935,1.),sky);
          c+=.29*f+vec3(1.,.81,.4)*glint;
          float a=(.135+.18*sky+.84*f+.81*glint)*(.57+.43*front);
          vec4 brush=texture2D(paint,v);
          float pigment=brush.a*front;
          c=mix(c,brush.rgb+vec3(.18,.114,.07)*glint,pigment);
          gl_FragColor=vec4(c,clamp(a+pigment,0.,1.));
        }`});m(ce,re,0).renderOrder=N?3:1}D(.04,1.876,.045,x),D(.095,1.906,.022,P),D(.13,1.92,.011,x);let Y=d(256,768);Y.fillStyle="#fff0c5",Y.fillRect(0,0,256,768);for(let N=0;N<23e3;N++)Y.fillStyle=N%2?"#844a1422":"#ffffeb66",Y.fillRect(h()*256,h()*768,1+h()*4,.5+h());Y.strokeStyle="#bd7a39",Y.lineWidth=3,Y.strokeRect(11,10,234,748),Y.strokeStyle="#daab67",Y.lineWidth=1.5,Y.strokeRect(17,16,222,736);let J=Y.createRadialGradient(128,355,0,128,355,147);J.addColorStop(0,"#fff8dd"),J.addColorStop(.66,"#ffc35d"),J.addColorStop(1,"#ee923400"),Y.fillStyle=J,Y.fillRect(0,176,256,376),Y.strokeStyle="#8c4119",Y.lineWidth=9,Y.beginPath(),Y.arc(128,265,42,t,r),Y.stroke(),Y.fillStyle="#823a21";for(let N of[267,446])Y.fillRect(47,N,162,15);for(let N of[60,186])Y.fillRect(N,277,10,207);Y.fillRect(124,276,8,174);for(let N of[323,363,403])Y.fillRect(65,N,126,6);let Q=new Path2D("M0 0L-36 -12 -20 -16 -38 -42 -12 -33 -9 -43 0 -72 11 -36 18 -39 17 -29 43 -40 24 -13 37 -11 3 0 2 18 -2 18Z");for(let[N,re,de,ae]of[[81,609,.84,.54],[166,684,1.07,-.59],[143,155,.73,.24]])Y.save(),Y.translate(N,re),Y.rotate(ae),Y.scale(de,de),Y.fillStyle="#c44223",Y.fill(Q),Y.restore();let fe=u(Y);fe.colorSpace=i.SRGBColorSpace;let Pe=new i.PlaneGeometry(.958,3.04,9,22),Te=Pe.attributes.position,Me=Te.array.slice(),q=m(Pe,new i.MeshLambertMaterial({map:fe,side:i.DoubleSide}),-1.52,g),K=m(new i.TorusGeometry(.049,.018,8,32),x,-.142,g,0,.04);F([[0,.12,0],[0,.01,.067],[0,-.139,.064],[0,-.142,-.02]],.024,b,g,12);let xe=d(128,128),ye=xe.createRadialGradient(64,64,0,64,64,64);ye.addColorStop(0,"#fffeec"),ye.addColorStop(.15,"#ffe6aeab"),ye.addColorStop(1,"#ffb23700"),xe.fillStyle=ye,xe.fillRect(0,0,128,128),xe.translate(64,64),xe.fillStyle="#fffce1";for(let N=0;N<4;N++)xe.fill(new Path2D("M-6 0 Q-2 -5 0 -61 Q2 -5 6 0Z")),xe.rotate(t/2);let Ae=u(xe),De=[];for(let[N,re,de]of[[-1.44,2.23,.915],[1.58,.05,1.05],[.21,-.043,.247],[.985,2.34,1.19]]){let ae=new i.Sprite(new i.SpriteMaterial({map:Ae,depthWrite:!1,transparent:!0}));ae.renderOrder=4,ae.position.set(N,re,de),p.add(ae),De.push(ae)}_.attach(De[2]);let nt=0,le=0,_e=1;function ue(N,re,de=0){de>nt+.08&&(le=0,_e*=-1),le+=Math.min(re,.1),nt=de;let ae=de*_e;$.value=de,f.rotation.z=.031*n(1.84*N)+ae*.175*n(5.9*le),f.rotation.y=.11*n(N*1.1)+ae*.21*n(4.7*le),_.rotation.z=.056*n(1.84*N-.74)+ae*.51*n(8.1*le),g.rotation.z=.105*n(1.84*N-1.3)+ae*.24*n(6.8*le-.37),g.rotation.y=.25*n(N*1.53)+ae*.48*n(4.83*le);for(let Ee=0;Ee<Te.count;Ee++){let k=(1.52-Me[Ee*3+1])/3.04;Te.setZ(Ee,k*(.124+.17*de)*n(N*3.2-k*5+Me[3*Ee]*.7))}Te.needsUpdate=!0,Pe.computeVertexNormals(),De.forEach((Ee,k)=>{let R=.5+.5*n(N*3.3+4*k);Ee.material.opacity=.29+.61*R+de*.1,Ee.scale.setScalar((.28+.49*R+.37*de)*(k>1?.61:1))})}return{camera:a,update:ue}}function Ng(i,e){let t=Math.PI,n=2*t,s=(...Q)=>new i.Vector3(...Q),r=new i.PerspectiveCamera(29,1.5,.1,45),a=.474,o=.268,l=s(0,2.161,0);r.position.set(Math.sin(a)*Math.cos(o),Math.sin(o),Math.cos(a)*Math.cos(o)).multiplyScalar(11.896).add(l),r.lookAt(l),r.updateMatrixWorld();let c=(Q,fe=0,Pe=0,Te=0)=>{let Me=new i.Group;return Me.position.set(fe,Pe,Te),Q.add(Me),Me},h=c(e),d=(Q,fe,Pe,Te=0,Me=0,q=0)=>{let K=new i.Mesh(fe,Pe);return K.position.set(Te,Me,q),Q.add(K),K},u=1986404,f=()=>(u=Math.imul(1664525,u)+1013904223>>>0)/4294967296,p=(Q,fe,Pe)=>{let Te=document.createElement("canvas");Te.width=Q,Te.height=fe,Pe(Te.getContext("2d"),Q,fe);let Me=new i.CanvasTexture(Te);return Me.anisotropy=4,Me},_=p(640,960,(Q,fe,Pe)=>{let Te=Q.createImageData(fe,Pe);for(let K=0;K<fe*Pe;K++){let xe=196+(f()+f()-1)*48;Te.data.set([xe,xe,xe,255],4*K)}Q.putImageData(Te,0,0);for(let K=0;K<16e3;K++){let xe=f()*fe,ye=f()*Pe,Ae=4+f()*21,De=f()*n;Q.strokeStyle=f()<.47?"rgba(255,255,244,.29)":"rgba(65,32,10,.1)",Q.lineWidth=.36+f()*1.13,Q.beginPath(),Q.moveTo(xe,ye),Q.quadraticCurveTo(xe+Math.cos(De)*Ae*.62+f()*5,ye+Math.sin(De)*Ae*.47,xe+Math.cos(De)*Ae,ye+Math.sin(De)*Ae),Q.stroke()}function Me(K,xe,ye,Ae){Q.save(),Q.translate(K,xe),Q.rotate(ye),Q.scale(Ae,Ae),Q.beginPath(),Q.moveTo(0,0),Q.bezierCurveTo(24,-23,71,-17,109,10),Q.bezierCurveTo(65,-3,39,21,0,0),Q.fill(),Q.restore()}function q(K,xe,ye,Ae){Q.save(),Q.translate(K,xe),Q.rotate(ye),Q.fillStyle=Q.strokeStyle="rgba(52,29,10,"+Ae+")";for(let De=0;De<5;De++){let nt=-De*105;Q.fillRect(-6+De*.53,nt-98,14-De*1.2,98),Q.fillRect(-10+De*.52,nt-105,22-De,5);let le=De%2?1:-1;Q.save(),Q.translate(0,nt-102),Q.scale(le,1),Q.lineWidth=3.5,Q.beginPath(),Q.moveTo(0,0),Q.quadraticCurveTo(77,-15,145,-65),Q.stroke(),Me(39,-11,-1.13,.75),Me(59,-17,.66,.89),Me(85,-27,-.75,.78),Me(109,-42,-1.16,.68),Me(130,-53,-.36,.92),Me(119,-47,.1,1.16),Me(102,-40,.48,.94),Q.restore()}Me(0,-525,-1.49,1),Me(0,-525,-.78,.89),Me(0,-525,-2.42,.75),Q.restore()}q(106,Pe+147,-.057,.25),q(19,Pe+56,.26,.33),q(684,Pe+118,-.204,.15)}),g=p(256,512,(Q,fe,Pe)=>{Q.fillStyle="#955334",Q.fillRect(0,0,fe,Pe);for(let Te=0;Te<1400;Te++){let Me=f()*fe,q=f()*Pe;Q.beginPath(),Q.moveTo(Me,q-435),Q.bezierCurveTo(Me+5,q-180,Me-4,q+81,Me+3,q+381),Q.strokeStyle=f()<.52?"rgba(239,164,85,.15)":"rgba(44,9,3,.13)",Q.lineWidth=f()*1.72,Q.stroke()}});g.colorSpace=i.SRGBColorSpace;let m={value:0},y={value:0},S=new i.ShaderMaterial({side:i.DoubleSide,uniforms:{map:{value:_},lit:m,t:y},vertexShader:"varying vec2 at; void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`
      uniform sampler2D map;
      uniform float lit,t;
      varying vec2 at;
      void main(){
        vec2 p=at*2.-1.;
        float wav=sin(t*2.39)*.021+sin(t*3.08)*.012;
        float fall=exp(-dot(p-vec2(wav,-.08),p-vec2(wav,-.08))*1.38);
        float edge=1.-.58*smoothstep(.79,1.,max(abs(p.x),abs(p.y)));
        float fibre=texture2D(map,at).r;
        float shine=pow(max(.06,fibre/.78),1.55);
        float brightness=lit*(1.+wav);
        vec3 led=vec3(1.21,.425,.083)+vec3(.55,.565,.413)*fall;
        vec3 low=vec3(.119,.046,.021)+vec3(.128,.057,.013)*fall;
        vec3 lamp=mix(low,led,brightness)*shine*edge;
        gl_FragColor=vec4(lamp,1.);
        #include <colorspace_fragment>
      }
    `});S.map=_;let x=new i.MeshStandardMaterial({map:g,color:11041631,roughness:.36,metalness:.07}),b=new i.MeshStandardMaterial({map:g,color:15577991,roughness:.4}),T=new i.MeshStandardMaterial({color:9921075,metalness:.59,roughness:.31}),P=new i.MeshStandardMaterial({color:16103270,metalness:.57,roughness:.267}),M=new i.MeshStandardMaterial({color:3414033,roughness:.39});function w(Q,fe,Pe,Te,Me,q,K,xe,ye=.015){ye=Math.min(ye,Math.min(Me,q,K)*.44);let Ae=new i.BoxGeometry(Me,q,K,4,4,4),De=Ae.attributes.position,nt=Ae.attributes.normal,le=Ae.attributes.uv,_e=s(.5*Me-ye,.5*q-ye,.5*K-ye),ue=_e.clone().negate(),N=s(),re=s();for(let de=0;de<De.count;de++){N.fromBufferAttribute(De,de);let ae=(Ee,k)=>Math.abs(Ee)<.001?0:Math.sign(Ee)*(Math.abs(Ee)>k*.4?k*.5:k*.5-ye);N.set(ae(N.x,Me),ae(N.y,q),ae(N.z,K)),re.copy(N).clamp(ue,_e),N.sub(re),N.lengthSq()<1e-8&&N.fromBufferAttribute(nt,de),N.normalize(),re.addScaledVector(N,ye),De.setXYZ(de,re.x,re.y,re.z),nt.setXYZ(de,N.x,N.y,N.z),Math.max(Me,K)>q&&le.setXY(de,le.getY(de),le.getX(de))}return d(Q,Ae,xe,fe,Pe,Te)}let C=(Q,fe,Pe,Te,Me,q,K)=>d(Q,new i.CylinderGeometry(Me,Me,q,28),K,fe,Pe,Te),D=(Q,fe,Pe,Te,Me,q)=>d(Q,new i.SphereGeometry(Me,16,10),q,fe,Pe,Te);for(let[Q,fe,Pe,Te]of[[.681,2.229,.086,M],[.746,2.282,.053,T],[.819,2.331,.135,x],[.903,2.189,.058,b],[3.846,2.177,.051,b],[3.951,2.34,.171,x],[4.04,2.29,.038,T],[4.07,2.245,.037,M]])w(h,0,Q,0,fe,Pe,fe,Te,.025);for(let Q=0;Q<4;Q++){let fe=c(h);fe.rotation.y=Q*t/2,d(fe,new i.PlaneGeometry(1.976,2.931),S,0,2.375,.967),w(fe,1.012,2.356,1.012,.184,3.002,.184,x,.024),w(fe,0,2.351,1.014,.071,2.963,.083,b,.009);for(let ye of[1.869,2.863])w(fe,0,ye,1.018,1.868,.073,.088,b,.012);for(let ye of[.955,3.792])w(fe,0,ye,1.012,1.909,.063,.111,x,.011),w(fe,1.012,ye,1.012,.199,.078,.199,T);for(let ye of[-1.014,1.014])for(let Ae of[.812,3.946]){let De=D(fe,ye,Ae,1.166,.039,P);De.scale.z=.42}let Pe=c(fe,1.052,.366,1.052);Pe.rotation.set(-.177,0,.177),w(Pe,0,0,0,.215,.738,.215,x,.022),w(Pe,0,-.257,0,.239,.153,.239,T);for(let ye of[-.317,-.187,.21])w(Pe,0,ye,0,.254,.026,.254,P);D(Pe,0,-.257,.121,.036,P),D(Pe,.121,-.257,0,.036,P);let Te=w(fe,1.107,.036,1.107,.276,.067,.276,M);Te.rotation.y=.014;let Me=new i.BufferGeometry;Me.setAttribute("position",new i.Float32BufferAttribute([-1.009,4.06,1.009,1.009,4.06,1.009,0,4.469,0],3)),Me.setAttribute("uv",new i.Float32BufferAttribute([0,.07,1,.07,.5,.748],2)),d(fe,Me,S);let q=s(1.043,4.093,1.043),K=s(0,4.514,0);w(fe,.521,4.303,.521,.073,q.distanceTo(K),.076,x).quaternion.setFromUnitVectors(s(0,1,0),K.sub(q).normalize()),w(fe,0,4.094,1.052,2.176,.072,.136,x)}C(h,0,4.492,0,.21,.05,T),C(h,0,4.545,0,.163,.06,P),D(h,0,4.626,0,.103,T),D(h,0,4.722,0,.047,P),h.updateMatrixWorld(!0);let F=new Map;h.traverse(Q=>{Q.isMesh&&(F.has(Q.material)||F.set(Q.material,[]),F.get(Q.material).push(Q))});let B=h.matrixWorld.clone().invert();for(let[Q,fe]of F){let Pe=[],Te=[],Me=[],q=[];for(let xe of fe){let ye=xe.geometry;ye.applyMatrix4(new i.Matrix4().multiplyMatrices(B,xe.matrixWorld));let Ae=Te.length/3,De=ye.index?ye.index.count:ye.attributes.position.count;for(let nt=0;nt<De;nt++)Pe.push(Ae+(ye.index?ye.index.getX(nt):nt));Te.push(...ye.attributes.position.array),q.push(...ye.attributes.uv.array),ye.attributes.normal&&Me.push(...ye.attributes.normal.array),xe.removeFromParent(),ye.dispose()}let K=new i.BufferGeometry;K.setAttribute("position",new i.Float32BufferAttribute(Te,3)),K.setAttribute("uv",new i.Float32BufferAttribute(q,2)),K.setIndex(Pe),Me.length===Te.length?K.setAttribute("normal",new i.Float32BufferAttribute(Me,3)):K.computeVertexNormals(),d(h,K,Q)}let O=new i.ShaderMaterial({transparent:!0,depthWrite:!1,uniforms:{lit:m},vertexShader:`
      varying vec2 floorPos;varying vec3 clipFoot;
      void main(){
        floorPos=vec2(position.x,-position.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        clipFoot=gl_Position.xyw;
      }
    `,fragmentShader:`
      uniform float lit;
      varying vec2 floorPos; varying vec3 clipFoot;
      void main(){
        vec2 projected=clipFoot.xy/clipFoot.z;
        vec2 p=floorPos;
        vec2 mat=p*vec2(54.,193.);
        float ridges=sin(mat.y)*.15+sin(mat.x+.46*sin(mat.y))*.051;
        ridges/=1.+fwidth(mat.y)*.23;
        float border=1.-smoothstep(.137,.147,abs(p.x+2.31));
        float thread=pow(max(0.,sin(p.x*50.)*sin(p.y*39.)),3.);
        float side=exp(-dot(p,p)*.221);
        float dark=exp(-2.1*dot(p,p));
        vec2 feet=abs(p)-vec2(1.1);
        float contact=smoothstep(.065,.32,length(feet));
        vec3 tatami=vec3(.079,.038,.022)+vec3(1.145,.431,.066)*side*(.11+lit);
        tatami=mix(tatami,tatami*(.166+thread*.55),border);
        tatami*=(.85+ridges)*(1.-.74*dark)*(.114+.886*contact);
        vec2 shine=mat2(.89,.455,-.455,.89)*p;
        tatami+=vec3(1.,.5,.19)*exp(-3.*abs(shine.x)-abs(shine.y-1.42))*lit*.409;
        float alpha=(1.-smoothstep(1.51,4.395,length(p)))*(1.-smoothstep(.875,.998,abs(projected.y)));
        alpha*=1.-smoothstep(.73,.993,abs(projected.x));
        gl_FragColor=vec4(tatami,alpha);
        #include <colorspace_fragment>
      }
    `}),W=d(h,new i.PlaneGeometry(10,10),O);W.rotation.x=-t/2,W.renderOrder=-1;let ce=p(256,256,(Q,fe,Pe)=>{let Te=Q.createRadialGradient(128,128,1,128,128,128);Te.addColorStop(0,"rgba(255,212,111,1)"),Te.addColorStop(.43,"rgba(255,156,53,.75)"),Te.addColorStop(.77,"rgba(255,101,11,.135)"),Te.addColorStop(1,"rgba(255,85,6,0)"),Q.fillStyle=Te,Q.fillRect(0,0,fe,Pe)});ce.colorSpace=i.SRGBColorSpace;function oe(Q,fe,Pe,Te){let Me=new i.SpriteMaterial({map:ce,transparent:!0,depthTest:!Te,depthWrite:!1}),q=new i.Sprite(Me);return q.scale.set(Q,fe,1),q.position.copy(l).addScaledVector(r.getWorldDirection(s()),Pe),q.position.y+=.263,q.renderOrder=Te?3:1,h.add(q),Me}let me=oe(7.16,6.384,1.36,!1),$=oe(4.46,4.47,0,!0);e.add(new i.HemisphereLight(16773839,6435111,1.16));for(let[Q,fe,Pe,Te,Me]of[[-3,6,4,16768170,2.18],[4,2,-3,16755804,2.5],[-3,5,-4,9416400,1.02]]){let q=new i.DirectionalLight(Te,Me);q.position.set(Q,fe,Pe),e.add(q)}let Y=new i.PointLight(16753465,1,6,1.9);Y.position.set(0,2.236,0),e.add(Y);function J(Q,fe,Pe){let Te=Math.max(0,Math.min(1,Pe||0));m.value=Te,y.value=Q,me.opacity=.067+.717*Te,$.opacity=.016+.134*Te,Y.intensity=.35+4.44*Te,b.emissive.setRGB(.045+Te*.213,.008+Te*.051,.004+Te*.008),x.emissive.setRGB(.008+Te*.048,.003+Te*.011,.001)}return J(0,0,0),{camera:r,update:J}}var vc=new L;function ri(i,e,t,n,s,r){let a=2*Math.PI*s/4,o=Math.max(r-2*s,0),l=Math.PI/4;vc.copy(e),vc[n]=0,vc.normalize();let c=.5*a/(a+o),h=1-vc.angleTo(i)/l;return Math.sign(vc[t])===1?h*c:o/(a+o)+c+c*(1-h)}var $u=class i extends En{constructor(e=1,t=1,n=1,s=2,r=.1){let a=s*2+1;if(r=Math.min(e/2,t/2,n/2,r),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:s,radius:r},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let l=new L,c=new L,h=new L(e,t,n).divideScalar(2).subScalar(r),d=this.attributes.position.array,u=this.attributes.normal.array,f=this.attributes.uv.array,p=d.length/6,_=new L,g=.5/a;for(let m=0,y=0;m<d.length;m+=3,y+=2)switch(l.fromArray(d,m),c.copy(l),c.x-=Math.sign(c.x)*g,c.y-=Math.sign(c.y)*g,c.z-=Math.sign(c.z)*g,c.normalize(),d[m+0]=h.x*Math.sign(l.x)+c.x*r,d[m+1]=h.y*Math.sign(l.y)+c.y*r,d[m+2]=h.z*Math.sign(l.z)+c.z*r,u[m+0]=c.x,u[m+1]=c.y,u[m+2]=c.z,Math.floor(m/p)){case 0:_.set(1,0,0),f[y+0]=ri(_,c,"z","y",r,n),f[y+1]=1-ri(_,c,"y","z",r,t);break;case 1:_.set(-1,0,0),f[y+0]=1-ri(_,c,"z","y",r,n),f[y+1]=1-ri(_,c,"y","z",r,t);break;case 2:_.set(0,1,0),f[y+0]=1-ri(_,c,"x","z",r,e),f[y+1]=ri(_,c,"z","x",r,n);break;case 3:_.set(0,-1,0),f[y+0]=1-ri(_,c,"x","z",r,e),f[y+1]=1-ri(_,c,"z","x",r,n);break;case 4:_.set(0,0,1),f[y+0]=1-ri(_,c,"x","y",r,e),f[y+1]=1-ri(_,c,"y","x",r,t);break;case 5:_.set(0,0,-1),f[y+0]=ri(_,c,"x","y",r,e),f[y+1]=1-ri(_,c,"y","x",r,t);break}}static fromJSON(e){return new i(e.width,e.height,e.depth,e.segments,e.radius)}};function Ug(i,e){let{PI:t,sin:n,cos:s}=Math,r=2*t,a=6497,o=()=>(a=Math.imul(1664525,a)+1013904223>>>0)/4294967296,l=new i.PerspectiveCamera(20,1.5,.25,65);l.position.set(7.85,5.14,21.62),l.lookAt(.1,-.18,-1.31),l.updateMatrixWorld();let c=new i.Group;e.add(c);function h(I,V,ee,X,te){let Se=new i.DirectionalLight(X,te);Se.position.set(I,V,ee),e.add(Se)}e.add(new i.HemisphereLight(16770230,11821896,.86)),h(-5,6,4,16768950,2.4),h(4,.9,5,16760195,1.09),h(3,5,-4,9878527,1.8);function d(I,V){let ee=document.createElement("canvas");return ee.width=I,ee.height=V,ee.getContext("2d")}function u(I,V=!0){let ee=new i.CanvasTexture(I.canvas);return V&&(ee.colorSpace=i.SRGBColorSpace),ee.anisotropy=4,ee}let f=d(512,256);f.fillStyle="#25170e",f.fillRect(0,0,512,256);for(let I=0;I<12;I++){let V=I*43;f.fillStyle=["#815538","#efe0c0","#402216","#ef904a","#311507","#382a28","#7395b9","#a6c3df","#452d22","#ffde9d","#72422c","#261b14"][I];for(let ee=0;ee<3;ee++)f.fillRect(V,68+ee*27,39,24);f.fillStyle="#ffe6c2",I%3===1&&f.fillRect(V-16,28,72,17)}f.fillStyle="#945634",f.fillRect(0,181,512,12);let p=u(f);p.mapping=i.EquirectangularReflectionMapping;function _(I,V=0,ee=.45,X={}){return new i.MeshStandardMaterial({color:I,metalness:V,roughness:ee,envMap:p,envMapIntensity:1.06,...X})}let g=_(15318395,.81,.33),m=_(16767388,.73,.24),y=_(10385235,.77,.44),S=_(6767149,.63,.4),x=_(1577743,.25,.32),b=_(1051914,.03,.78),T=_(2957853,.26,.34),P=_(16772531,.12,.4);function M(I,V,ee,X,te,Se=c){let Ce=new i.Mesh(I,V);return Ce.position.set(ee,X,te),Se.add(Ce),Ce}let w=new i.BoxGeometry;function C(I,V,ee,X,te,Se,Ce,Ie=0,Re=c){if(Ie)return M(new $u(X,te,Se,4,Ie),Ce,I,V,ee,Re);let Fe=M(w,Ce,I,V,ee,Re);return Fe.scale.set(X,te,Se),Fe}function D(I,V,ee,X,te,Se,Ce=c){return M(new i.CylinderGeometry(X,X,te,64).rotateX(t/2),Se,I,V,ee,Ce)}function F(I,V,ee,X,te,Se,Ce=c){return M(new i.TorusGeometry(X,te,10,72),Se,I,V,ee,Ce)}let B=d(1024,640),O=B.createImageData(1024,640),W=Array.from({length:1024},()=>o()-.5);for(let I=0;I<640;I++)for(let V=0;V<1024;V++){let ee=4*(I*1024+V),X=Math.hypot(.22*(V-736),I-555),te=I+6*n(.008*V+.026*I)+2.8*n(.019*V-.07*I)+.69*n(.061*V+.08*I)+13*Math.exp(-X*.036),Se=n(te*.17+1.9*n(te*.009)),Ce=W[256+Math.floor(te)],Ie=Math.min(V,1023-V,I,639-I),Re=Math.max(0,1-Ie/12),Fe=101+8*n(te*.029)+10*Se+16*Ce+14*(o()-.5)-19*Math.pow(.5+.5*n(te*.64),9)+Re*44;O.data[ee]=Fe*1.19,O.data[ee+1]=Fe*.54+o()*4,O.data[ee+2]=Fe*.29+o()*3,O.data[ee+3]=255}B.putImageData(O,0,0);for(let I=0;I<6800;I++){let V=o()*1024,ee=o()*640;B.fillStyle=I%4?"rgba(25,5,0,.18)":"rgba(255,192,132,.16)",B.fillRect(V,ee,1+o()**5*36,.44+o())}for(let I=0;I<150;I++){let V=o()*1024,ee=I%2?o()*13:640-o()*14;B.fillStyle="rgba(244,180,112,.44)",B.fillRect(V,ee,o()**3*18,.6+o())}let ce=u(B),oe=_(16777215,.09,.34,{map:ce,bumpMap:ce,bumpScale:.018});C(0,0,-2.35,10.2,6.98,4.7,oe,.181),C(0,0,-4.694,9.69,6.31,.25,T,.161);for(let I of[-1,1])C(4.11*I,-3.56,-1.89,1.06,.32,2.82,x,.077),C(4.11*I,-3.68,-1.89,.96,.142,2.68,b,.049);C(0,3.493,-2.49,6.68,.046,2.31,S,.022);for(let I=0;I<15;I++)C(0,3.515,-3.494+I*.145,6.41,.021,.073,b);for(let I=0;I<16;I++)C(5.094,.22,-3.92+I*.167,.04,3.89,.071,b,.019);function me(I,V,ee,X){let te=[],Se=[],Ce=[];for(let Fe=0;Fe<ee.length;Fe++){let[$e,ot,H,Ue]=ee[Fe];for(let pe=0;pe<160;pe++){let Ne=r*pe/160,ze=s(Ne),be=n(Ne),Ke=(Math.abs(ze)**H+Math.abs(be)**H)**(-1/H),Ze=ze*Ke*$e/2,vt=be*Ke*ot/2;if(te.push(Ze,vt,typeof Ue=="function"?Ue(Ze,vt):Ue),Ce.push(.5+Ze/6.48,.5+vt/5.53),Fe===0)continue;let pt=(Fe-1)*160+pe,Qt=(Fe-1)*160+(pe+1)%160;Se.push(pt,Qt,Qt+160,pt,Qt+160,pt+160)}}let Re=new i.BufferGeometry;return Re.setAttribute("position",new i.Float32BufferAttribute(te,3)),Re.setAttribute("uv",new i.Float32BufferAttribute(Ce,2)),Re.setIndex(Se),Re.computeVertexNormals(),M(Re,X,I,V,0)}let $=-1.15,Y=3.61;C(0,0,.009,9.74,6.49,.124,x,.061),C(0,0,.069,9.69,6.42,.047,y,.021),C(0,0,.092,9.64,6.37,.046,T,.019),me($,0,[[7.23,6.29,25,.103],[7.21,6.27,25,.169],[7.16,6.22,24,.222],[7.09,6.15,23,.224],[7.04,6.1,22,.171]],g),me($,0,[[7.08,6.13,22,.164],[7.01,6.07,20,.214],[6.94,6.01,15,.248],[6.78,5.89,9,.242],[6.56,5.62,5.7,.196]],T),me($,0,[[6.66,5.74,6.3,.216],[6.57,5.65,5.8,.232],[6.52,5.6,5.5,.201]],y),me($,0,[[6.56,5.64,5.6,.19],[6.5,5.58,5.4,.221],[6.45,5.53,5.2,.19],[6.38,5.48,5.2,.12]],b);let J=d(480,1360),Q=240,fe=2.14,Pe=6.21,Te=1360/Pe,Me=2.036,q=-.073,K=J.createLinearGradient(0,0,480,1360);K.addColorStop(0,"#412e25"),K.addColorStop(.58,"#2d211e"),K.addColorStop(1,"#201917"),J.fillStyle=K,J.fillRect(0,0,480,1360);for(let I=0;I<52e3;I++)J.fillStyle=I%3?"rgba(255,206,145,.071)":"rgba(2,3,4,.27)",J.fillRect(o()*480,o()*1360,o()*2,o()*3);J.textAlign="center",J.textBaseline="middle";let xe=(I,V)=>(I/V-.5)*t*1.56;function ye(I,V,ee){let X=680-I*Te,te=Te*.751,Se=J.createRadialGradient(Q+7,X+10,50,Q+7,X+10,190);Se.addColorStop(.49,"#090504"),Se.addColorStop(1,"rgba(10,6,3,0)"),J.fillStyle=Se,J.fillRect(0,X-200,480,420),J.lineWidth=2,J.strokeStyle="#b99a6f",J.beginPath(),J.arc(Q,X,te-16,-t*1.28,t*.28),J.stroke();for(let Ce=0;Ce<=V;Ce++){let Ie=xe(Ce,V),Re=n(Ie),Fe=-s(Ie),$e=V===39?!Ce||Ce===39||(Ce+1)%5===0:Ce%2===0;J.strokeStyle=$e?"#ffe1a0":"#d9b984",J.lineWidth=$e?4:2,J.beginPath(),J.moveTo(Q+Re*(te-14),X+Fe*(te-14)),J.lineTo(Q+Re*(te+($e?9:0)),X+Fe*(te+($e?9:0))),J.stroke(),$e&&(J.font="bold 29px Arial",J.fillStyle="#f6d9a0",J.fillText(String(Ce+(V===39?1:0)),Q+Re*(te+35),X+Fe*(te+35)))}J.fillStyle="#e2c08a",J.font="bold 26px Arial",J.fillText(ee,Q,X+Te*.86)}ye(Me,39,"CHANNEL"),ye(q,10,"FINE TUNE"),J.fillStyle="#c19568";for(let I of[Me-1.048,q-1.038,-2.678])J.fillRect(25,680-I*Te,430,2);J.fillStyle="#e3bd83",J.font="bold 26px Arial",J.fillText("STEREO",Q,1315),C(Y,0,.14,fe+.056,Pe+.034,.065,S,.027),M(new i.PlaneGeometry(fe,Pe),_(16777215,.18,.62,{map:u(J)}),Y,0,.176);function Ae(I,V,ee){D(I,V,ee,.055,.018,x),D(I,V,ee+.012,.042,.022,y),C(I,V,ee+.025,.069,.009,.005,b).rotation.z=o()*t}for(let I of[-1,1])for(let V of[-2.914,2.967])Ae(Y+I*.922,V,.186);let De=d(384,384);De.fillStyle="#bd9c73",De.fillRect(0,0,384,384);for(let I=0;I<450;I++)De.beginPath(),De.arc(192,192,.01+o()*193,0,r),De.strokeStyle=I%2?"rgba(255,246,191,.23)":"rgba(36,16,9,.18)",De.lineWidth=.18+o()*.9,De.stroke();let nt=_(16435095,.71,.355,{map:u(De)});function le(I){let V=new i.Group;c.add(V),V.position.set(Y,I,.19),D(Y,I,.226,.694,.08,b),F(Y,I,.269,.644,.038,y),F(Y,I,.272,.579,.026,x);let ee=new i.CylinderGeometry(.542,.559,.36,256,1,!0),X=ee.attributes.position;for(let te=0;te<X.count;te++){let Se=te%257%4<2?1:.961;X.setXYZ(te,X.getX(te)*Se,X.getY(te),X.getZ(te)*Se)}return ee.computeVertexNormals(),M(ee.rotateX(t/2),T,0,0,.236,V),D(0,0,.401,.539,.077,x,V),F(0,0,.441,.491,.036,g,V),D(0,0,.456,.468,.067,nt,V),F(0,0,.487,.39,.012,S,V),F(0,0,.496,.326,.016,m,V),D(0,0,.492,.307,.021,S,V),C(0,0,.546,.208,.839,.115,x,.051,V),C(0,0,.613,.132,.762,.049,g,.021,V),C(0,.335,.655,.059,.291,.041,P,.016,V),C(0,.482,.477,.077,.135,.034,P,.013,V),V}let _e=le(Me),ue=le(q),N=d(320,384);N.fillStyle="#140f0e",N.fillRect(0,0,320,384);for(let I=0;I<40;I++)for(let V=0;V<33;V++){let ee=V*10+I%2*5,X=I*10;N.fillStyle="#624e3d",N.fillRect(ee,X,5,5),N.fillStyle="#30271f",N.fillRect(ee+1,X+1,5,5)}let re=_(11704954,.09,.86,{map:u(N)});C(Y,-1.924,.19,1.96,1.395,.036,y,.017),C(Y,-1.924,.212,1.912,1.351,.039,x,.018);for(let I of[-1,1]){let V=Y+.469*I;M(new i.PlaneGeometry(.887,1.265),re,V,-1.924,.237);for(let ee=0;ee<13;ee++){let X=-2.514+.0985*ee;C(V,X,.262,.892,.046,.076,T,.017),C(V,X+.019,.294,.872,.008,.013,y)}}C(Y,-1.924,.271,.045,1.314,.052,S);let de=_(16731154,.22,.2);D(Y+.63,-2.9,.186,.108,.046,x),F(Y+.63,-2.9,.211,.096,.013,g),M(new i.SphereGeometry(.073,24,16),de,Y+.63,-2.9,.215),F(Y-.63,-2.9,.211,.076,.018,y),D(Y-.63,-2.9,.21,.064,.031,b);let ae=d(896,768);ae.fillStyle="#000",ae.fillRect(0,0,896,768),ae.fillStyle="#fff",ae.save(),ae.translate(448,266),ae.beginPath(),ae.moveTo(-165,-37),ae.bezierCurveTo(-159,-133,159,-133,165,-37),ae.lineTo(162,-3),ae.lineTo(98,-19),ae.lineTo(93,-49),ae.bezierCurveTo(56,-68,-56,-68,-93,-49),ae.lineTo(-98,-19),ae.lineTo(-162,-3),ae.closePath(),ae.fill();for(let I of[-1,1])ae.save(),ae.translate(131*I,-2),ae.rotate(I*.24),ae.fillRect(-36,0,72,18),ae.restore();ae.beginPath(),ae.moveTo(-73,-36),ae.lineTo(-54,-36),ae.lineTo(-49,-9),ae.lineTo(49,-9),ae.lineTo(54,-36),ae.lineTo(73,-36),ae.lineTo(79,-2),ae.lineTo(130,76),ae.lineTo(130,106),ae.lineTo(-130,106),ae.lineTo(-130,76),ae.lineTo(-79,-2),ae.closePath(),ae.fill();let Ee=(I,V,ee,X)=>{ae.fillStyle=X,ae.beginPath(),ae.arc(I,V,ee,0,r),ae.fill()};Ee(0,47,49,"#000"),Ee(0,47,23,"#fff");for(let I=0;I<10;I++)Ee(36*n(r*I/10),47+36*s(r*I/10),7.6,"#fff");ae.restore(),ae.font="bold 240px Menlo, monospace",ae.fillStyle="#fff",ae.textAlign="center",ae.fillText("735",448,607);let k=u(ae,!1),R={clock:{value:0},focus:{value:0},dial:{value:1},glyph:{value:k}},Z=new i.ShaderMaterial({uniforms:R,vertexShader:`
      varying vec2 coord;
      varying vec3 reflection;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        vec3 N=normalize(mat3(modelMatrix)*normal);
        reflection=reflect(normalize(world.xyz-cameraPosition),N);
        coord=uv;
        gl_Position=projectionMatrix*viewMatrix*world;
      }
    `,fragmentShader:`
      varying vec2 coord;
      varying vec3 reflection;
      uniform float clock,focus,dial;
      uniform sampler2D glyph;
      float hash(vec2 p){
        vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float pane(vec2 p,vec2 s){
        vec2 f=smoothstep(s-.01,s+.01,abs(p));
        return (1.-f.x)*(1.-f.y);
      }
      void main(){
        vec2 p=coord-.5;
        float distance2=dot(p,p);
        float t=clock;
        float frame=floor(t*27.);
        float row=floor(coord.y*247.);
        float line=hash(vec2(row,frame));
        float band=fract(coord.y+.135*t+.015*sin(t));
        float roll=exp(-34.*abs(band-.46));
        float loose=1.-focus;
        vec2 q=p*(1.+.23*distance2);
        q.x+=(line-.5)*(.002+.052*loose)+roll*.147*loose;
        q.x+=sin(t*4.+q.y*54.)*.012*loose;
        q.y+=loose*loose*.065*sin(2.*t)+.0008*sin(11.*t);
        vec2 sampleUV=q+.5;
        float core=texture2D(glyph,sampleUV).r;
        float glow=texture2D(glyph,sampleUV,3.85).r;
        float bloom=texture2D(glyph,sampleUV,5.35).r;
        float snow=hash(floor(coord*vec2(361.,247.))+vec2(frame,dial*2.9));
        float dust=hash(floor(coord*vec2(577.,391.))-vec2(13.,5.)*frame);
        float noise=.46*snow+.31*dust+.14*line;
        float tear=(1.-smoothstep(.002,.007,abs(band-.415)))*(.1+.22*snow);
        float scan=.89+.105*cos(coord.y*1256.64+.15*sin(t));
        float sweep=.95+.05*cos(coord.y*21.-t*4.5);
        vec3 crt=vec3(.051,.094,.106)+vec3(.91,.982,1.)*(noise+.105*roll+tear)*(.066+.88*loose);
        crt+=vec3(1.,.925,.73)*focus*(.95*core+.39*glow+.27*bloom);
        crt*=scan*sweep;
        crt*=1.-.82*distance2;
        // Amber paper screens on the left and the rain-blue night outside.
        vec2 r=reflection.xy;
        vec2 g=vec2((r.x+.46)*1.17,r.y-.054);
        g.y+=.19*g.x;
        float window=pane(g,vec2(.136,.184));
        vec2 uv=fract(g/vec2(.069,.093)+.003)-.5;
        float lattice=1.-smoothstep(.42,.49,max(abs(uv.x),abs(uv.y)));
        crt+=vec3(.99,.715,.424)*(.095*window*lattice+.071*exp(-23.*dot(g,g)));
        vec2 glint=r-vec2(.138,.157);
        crt+=vec3(.51,.737,1.)*.13*exp(-39.*dot(glint,glint));
        crt+=vec3(.68,.83,1.)*.047*pane(glint,vec2(.043,.136));
        crt+=vec3(.95,.73,.48)*.033*pane(glint-vec2(-.213,.043),vec2(.123,.021));
        float falloff=max(abs(p.x),abs(p.y));
        crt*=1.-.35*smoothstep(.437,.504,falloff);
        gl_FragColor=vec4(crt,1.);
      }`}),j=[];for(let I=0;I<=32;I++){let V=1-I/32;j.push([6.46*V,5.54*V,5.22,(ee,X)=>.575-.007*ee*ee-.009*X*X-.322*V*V])}me($,0,j,Z);let E=!0,v=new i.Color(16725264),U=new i.Color(11070874);function z(I,V,ee,X,te){let Se=E?1:1-Math.exp(-Math.min(V,.1)*21),Ce=te?1:ee===26?Math.max(0,1-Math.abs(X-7)/3.6)**1.75:0;R.clock.value=I,R.dial.value=ee+X*.11,R.focus.value=Ce,_e.rotation.z+=(-xe((te?26:ee)-1,39)-_e.rotation.z)*Se,ue.rotation.z+=(-xe(te?7:X,10)-ue.rotation.z)*Se,E=!1,de.emissive.copy(te?U:v),de.color.copy(de.emissive),de.emissiveIntensity=.72+.29*Ce}return{camera:l,update:z}}function Fg(i,e){let t=Math.PI,n=2*t,s=Math.sin,r=Math.cos,a=(...ve)=>new i.Vector3(...ve),o=new i.PerspectiveCamera(25,1.5,.1,55),l=a(-.69,2.072,.05),c=.841,h=-.259;o.position.set(s(h)*r(c),s(c),r(h)*r(c)).multiplyScalar(16.64).add(l),o.lookAt(l),o.updateMatrixWorld();let d=(ve,Le=0,ke=0,Be=0)=>{let We=new i.Group;return We.position.set(Le,ke,Be),ve.add(We),We},u=d(e);u.name="Rotary desk set",e.add(new i.HemisphereLight(16774362,6566952,1.43));for(let[ve,Le,ke,Be,We]of[[-4,7,3,16772552,2.23],[3,5,-6,16760177,2.14],[5,3,2,12179199,.84]]){let ct=new i.DirectionalLight(Be,We);ct.position.set(ve,Le,ke),e.add(ct)}function f(ve,Le,ke){let Be=new i.MeshStandardMaterial({color:ve,roughness:Le,metalness:ke});return Be.onBeforeCompile=We=>{We.vertexShader=`varying vec3 phoneP;
`+We.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
phoneP = (modelMatrix * vec4(position,1.0)).xyz;`),We.fragmentShader=`
        varying vec3 phoneP;
        float enamelNoise(vec3 a) {
          a = fract(a * vec3(.1031,.1030,.0973));
          a += dot(a, a.yzx + 33.33);
          return fract((a.x+a.y)*a.z);
        }
        float panel(vec2 p, vec2 b, float blur){
          vec2 d=abs(p)-b;
          return 1.-smoothstep(-blur,blur,max(d.x,d.y));
        }
      `+We.fragmentShader.replace("#include <opaque_fragment>",`
        vec3 Vphone=normalize(vViewPosition);
        vec3 ray=reflect(-Vphone, normal);
        float glancing=pow(1.-max(0.,dot(Vphone,normal)),3.);
        float grain=enamelNoise(floor(phoneP*141.));
        float dust=enamelNoise(floor(phoneP*vec3(44.,119.,58.)));
        float softness=roughness*.24;
        vec2 win=mat2(.967,-.255,.255,.967)*(ray.xy-vec2(-.45,.42));
        float screen=panel(win,vec2(.295,.282),softness);
        screen*=.62+.38*smoothstep(.001,.024,abs(sin(win.x*19.)*sin(win.y*12.)));
        float rim=panel(ray.xy-vec2(.72,.14),vec2(.066,.72),softness);
        float topstrip=panel(ray.xy-vec2(.0,.925),vec2(.52,.064),.075);
        vec3 house=(vec3(1.,.86,.68)*screen*.92+vec3(.70,.84,1.)*rim*.55)*smoothstep(-.3,.35,ray.z);
        house+=topstrip*vec3(1.,.69,.38);
        house+=vec3(.2,.125,.052)*max(.0,ray.y+.07);
        vec3 materialTint=mix(vec3(1.),diffuseColor.rgb,metalness*.82);
        float fresnel=.142+.46*glancing+.73*metalness;
        vec2 grainUV=vec2(phoneP.x,phoneP.z-.274);
        vec2 dialUV=vec2(grainUV.x,grainUV.y*1.118);
        float deck=1.-smoothstep(.06,.23,abs(phoneP.y+.5*phoneP.z-2.27));
        float below=1.-smoothstep(.19,.57,phoneP.y+.5*phoneP.z-2.27);
        float ear=1.-smoothstep(.12,.8,abs(phoneP.z+1.7));
        float seatShade=ear*below*.63;
        seatShade+=deck*.32*(1.-smoothstep(1.705,1.971,length(dialUV-vec2(.036,.127))));
        vec2 seat=vec2(abs(phoneP.x)-1.313,phoneP.z+1.339);
        seatShade+=deck*.29*(1.-smoothstep(.23,.515,length(seat)));
        float shine=panel(ray.xy-vec2(.32,.812),vec2(.064,.236),.095);
        house+=shine*vec3(1.,.76,.45)*1.67;
        // Cross-light from the window reveals engraved and brushed metal.
        vec3 deckPoint=vec3(phoneP.x,phoneP.y-2.134,phoneP.z-.274);
        float plateY=dot(deckPoint,vec3(0.,.894427,.447214));
        vec2 metalUV=vec2(deckPoint.x,dot(deckPoint,vec3(0.,-.447214,.894427)));
        float ring=smoothstep(.152,.185,plateY)*(1.-smoothstep(.366,.46,plateY))*step(.5,metalness);
        float weight=metalUV.x*.44+metalUV.y*.93;
        float brassBand=exp(-pow(abs(weight+.64)*2.53,2.))+.25*exp(-pow(abs(weight-1.04)*3.73,2.));
        float burnish=sin(length(metalUV)*465.)*.024;
        outgoingLight*=1.+ring*(brassBand*.69+burnish-.233);
        house+=vec3(.53,.37,.17)*ring*brassBand;
        outgoingLight*=vec3(1.-seatShade*.77,1.-seatShade*.89,1.-seatShade*.96);
        outgoingLight+=house*materialTint*fresnel;
        outgoingLight*=.948+.055*grain+.053*dust;
        float fleck=smoothstep(.938,.996,grain)*smoothstep(.82,.98,dust);
        outgoingLight+=vec3(.54,.31,.16)*fleck*(.13+glancing*.78);
        #include <opaque_fragment>
      `)},Be}let p=f(11213072,.234,.075),_=f(7933709,.31,.086),g=f(16302441,.31,.62),m=f(12684097,.34,.6),y=f(6437141,.39,.44),S=f(15614759,.28,.09),x=ve=>new i.MeshStandardMaterial({color:ve,roughness:.68}),b=x(2756624),T=x(1511695),P=x(16770999),M=x(6230030),w=(ve,Le,ke,Be=0,We=0,ct=0)=>{let mt=new i.Mesh(Le,ke);return mt.position.set(Be,We,ct),ve.add(mt),mt},C=(ve,Le,ke,Be,We,ct=0,mt=0)=>w(ve,new i.CylinderGeometry(Le,Le,ke,Le>1?96:Le>.44?56:24),We,ct,Be,mt),D=(ve,Le,ke,Be,We,ct=0,mt=0)=>{let yt=w(ve,new i.TorusGeometry(Le,ke,8,Le>1?92:Le>.48?60:Le>.21?38:20),We,ct,Be,mt);return yt.rotation.x=-t/2,yt},F=(ve,Le,ke,Be,We,ct,mt,yt)=>{let Mt=w(ve,new i.SphereGeometry(1,We<.02?8:16,We<.02?6:10),yt,Le,ke,Be);return Mt.scale.set(We,ct,mt),Mt},B=(ve,Le,ke,Be,We=32,ct=9)=>w(ve,new i.TubeGeometry(new i.CatmullRomCurve3(Le.map(mt=>a(...mt))),We,ke,ct,!1),Be);function O(ve,Le,ke,Be,We,ct,mt,yt=!1){let Mt=new i.ShaderMaterial({transparent:!0,depthWrite:!1,side:i.DoubleSide,uniforms:{strength:{value:mt},power:{value:yt?2:5}},vertexShader:"varying vec2 at; void main(){at=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec2 at;uniform float strength;uniform float power;
        void main(){vec2 c=pow(abs(at),vec2(power));float r=pow(c.x+c.y,1./power);
          gl_FragColor=vec4(.066,.011,.003,strength*(1.-smoothstep(.37,1.,r)));
          #include <colorspace_fragment>
        }`}),_t=w(ve,new i.PlaneGeometry(We,ct),Mt,Le,ke,Be);_t.rotation.x=-t/2}O(u,.04,.004,.07,5.92,5.88,.955),O(u,.07,.001,.025,6.5,6,.83),O(u,.27,.002,-.27,7.86,6.61,.39);function W(ve,Le,ke,Be=11){let We=[],ct=[],mt=4*(Be+1);Le.forEach(([_t,qt,Ln,Gt,Mi,ns=0],Dn)=>{for(let Ut=0;Ut<4;Ut++){let Ii=Ut===0||Ut===3?_t-Gt:Gt-_t,Gn=Ut<2?qt-Gt:Ln+Gt;for(let A=0;A<=Be;A++){let G=(Ut+A/Be)*t/2,he=Ii+r(G)*Gt,ne=Gn+s(G)*Gt;We.push(he,Mi-ns*ne,ne)}}if(Dn!==0)for(let Ut=0;Ut<mt;Ut++){let Ii=(Dn-1)*mt+Ut,Gn=(Dn-1)*mt+(Ut+1)%mt;ct.push(Ii,Ii+mt,Gn,Gn,Ii+mt,Gn+mt)}});let yt=(Le.length-1)*mt;for(let _t=1;_t<mt-1;_t++)ct.push(0,_t,_t+1,yt,yt+_t+1,yt+_t);let Mt=new i.BufferGeometry;return Mt.setAttribute("position",new i.Float32BufferAttribute(We,3)),Mt.setIndex(ct),Mt.computeVertexNormals(),w(ve,Mt,ke)}for(let ve of[-1.9,1.9])for(let Le of[-1.98,1.85])C(u,.257,.16,.097,T,ve,Le),C(u,.274,.039,.14,y,ve,Le),O(u,ve,.006,Le,.97,.97,.84,!0);W(u,[[2.19,2.09,-2.13,.35,.151],[2.32,2.21,-2.25,.38,.167],[2.35,2.24,-2.27,.4,.23],[2.35,2.24,-2.27,.4,.29]],b),W(u,[[2.34,2.24,-2.27,.4,.24],[2.396,2.287,-2.316,.44,.281],[2.396,2.287,-2.316,.44,.347],[2.36,2.26,-2.29,.43,.37]],m),W(u,[[2.36,2.26,-2.29,.43,.34],[2.394,2.287,-2.307,.45,.38],[2.394,2.287,-2.307,.45,.45],[2.34,2.238,-2.26,.412,.964],[2.325,2.227,-2.255,.4,1.051],[2.278,2.189,-2.234,.39,1.13],[2.211,2.139,-2.193,.369,1.172],[2.132,2.05,-2.137,.353,1.18],[2.07,1.98,-2.106,.35,1.197],[2.032,1.939,-2.081,.352,1.228],[2.001,1.898,-2.047,.34,1.31],[1.975,1.875,-2.02,.335,2.131,.438],[1.945,1.85,-1.993,.315,2.205,.486],[1.885,1.789,-1.934,.277,2.25,.5],[1.819,1.732,-1.873,.243,2.27,.5],[1.744,1.675,-1.811,.225,2.27,.5]],p);function ce(ve,Le){let ke=d(ve);ke.scale.setScalar(Le);for(let Be=0;Be<6;Be++){let We=t*Be/3,ct=F(ke,.169*s(We),.03,.169*r(We),.075,.034,.135,g);ct.rotation.y=We}C(ke,.085,.049,.053,y),F(ke,0,.095,0,.065,.05,.065,g)}function oe(ve,Le,ke,Be,We,ct,mt=0){let yt=new i.Shape,Mt=Le/2,_t=ke/2,qt=Math.min(Mt,_t)*.113;yt.moveTo(-Mt+qt,_t),yt.lineTo(Mt-qt,_t),yt.quadraticCurveTo(Mt,_t,Mt,_t-qt),yt.lineTo(Mt,-_t+qt),yt.quadraticCurveTo(Mt,-_t,Mt-qt,-_t),yt.lineTo(-Mt+qt,-_t),yt.quadraticCurveTo(-Mt,-_t,-Mt,-_t+qt),yt.lineTo(-Mt,_t-qt),yt.quadraticCurveTo(-Mt,_t,-Mt+qt,_t);let Ln=new i.ExtrudeGeometry(yt,{depth:ct,steps:1,bevelEnabled:!0,bevelSegments:3,bevelThickness:.016,bevelSize:.017,curveSegments:5});Ln.rotateX(-t/2);let Gt=w(ve,Ln,Be,0,We,0);return Gt.rotation.y=mt,Gt}let me=d(u,0,.827,2.286);me.rotation.x=t/2-.089,me.scale.setScalar(.895),oe(me,.914,.914,y,0,.059,t/4),oe(me,.879,.879,g,.058,.045,t/4),oe(me,.736,.736,m,.106,.018,t/4),oe(me,.636,.636,_,.125,.018,t/4),ce(d(me,0,.169),1.14);let $=d(u,0,2.134,.274);$.rotation.x=Math.atan(.5);let Y=1.284,J=.287,Q=53*t/180,fe=t/6,Pe=ve=>Q+ve*fe;O($,0,.013,0,3.894,3.894,.835,!0),C($,1.718,.097,.053,b),C($,1.695,.082,.124,y),D($,1.667,.038,.16,g),D($,1.633,.015,.166,y),C($,1.617,.044,.152,P);let Te=document.createElement("canvas");Te.width=Te.height=1024;let Me=Te.getContext("2d");Me.translate(512,512);let q=1.61,K=512/q;Me.fillStyle="#fbe8ba",Me.fillRect(-512,-512,1024,1024),Me.textAlign="center",Me.textBaseline="middle";let xe=404,ye=()=>(xe=Math.imul(1664525,xe)+1013904223>>>0)/4294967296;for(let ve=0;ve<10;ve++){let Le=Pe(ve),ke=Y*r(Le)*K,Be=-Y*s(Le)*K,We=Me.createRadialGradient(ke+9,Be+11,6,ke,Be,J*K);We.addColorStop(0,"#fff4ce"),We.addColorStop(.73,"#ffedc0"),We.addColorStop(.9,"#ecd09f"),We.addColorStop(1,"#ac7c46"),Me.fillStyle=We,Me.beginPath(),Me.arc(ke,Be,J*K+.5,0,n),Me.fill(),Me.fillStyle="#271409",Me.font='bold 140px Georgia, "Times New Roman", serif',Me.fillText(String((ve+1)%10),ke,Be+5)}for(let ve=0;ve<26500;ve++)Me.fillStyle="rgba(80,41,8,"+ye()*.19+")",Me.fillRect(ye()*1024-512,ye()*1024-512,1+ye()*3,1+ye()*3);let Ae=new i.CanvasTexture(Te);Ae.colorSpace=i.SRGBColorSpace,Ae.anisotropy=4;let De=new i.MeshBasicMaterial({map:Ae}),nt=w($,new i.CircleGeometry(q,128),De,0,.177,0);nt.rotation.x=-t/2;let le=d($,0,.192,0),_e=new i.Shape;_e.absarc(0,0,1.596,0,n,!1);let ue=(ve,Le,ke)=>{let Be=new i.Path;Be.absarc(ve,Le,ke,0,n,!0),_e.holes.push(Be)};ue(0,0,.811);for(let ve=0;ve<10;ve++)ue(Y*r(Pe(ve)),Y*s(Pe(ve)),J);let N=new i.ExtrudeGeometry(_e,{depth:.061,steps:1,curveSegments:21,bevelEnabled:!0,bevelThickness:.012,bevelSize:.012,bevelSegments:3});N.rotateX(-t/2),w(le,N,m);for(let ve=0;ve<10;ve++){let Le=Y*r(Pe(ve)),ke=-Y*s(Pe(ve));D(le,J+.014,.015,.071,g,Le,ke),D(le,J-.011,.009,.025,y,Le,ke)}D(le,1.594,.013,.064,g),D(le,.945,.019,.069,g),D(le,.909,.009,.069,y),D(le,.865,.009,.074,g);let re=d($,0,.332);re.rotation.y=.063;let de=d(re,1.451);oe(de,.719,.168,y,0,.086),oe(de,.689,.145,g,.061,.072),C(de,.113,.223,-.056,m,.242),C(de,.06,.024,.137,y,.242);let ae=w(de,new i.BoxGeometry(.092,.015,.019),g,.242,.153);ae.rotation.y=.61,C($,.825,.16,.258,b),D($,.805,.034,.339,g),D($,.749,.018,.335,m),C($,.721,.019,.335,P);let Ee=document.createElement("canvas");Ee.width=Ee.height=512;let k=Ee.getContext("2d");k.translate(256,256);let R=k.createRadialGradient(37,42,25,0,0,257);R.addColorStop(0,"#fff2ce"),R.addColorStop(.85,"#e6c484"),R.addColorStop(1,"#965e31"),k.fillStyle=R,k.fillRect(-256,-256,512,512),k.fillStyle="#672e1d",k.strokeStyle="#8c4931",k.lineWidth=3;for(let ve of[201,215])k.beginPath(),k.arc(0,0,ve,0,n),k.stroke();k.textAlign="center",k.textBaseline="middle",k.font="bold 42px Georgia, serif",k.fillText("R O O M",0,-65),k.font="bold 146px Georgia, serif",k.fillText("404",0,41);for(let ve of[-24,101])k.fillRect(-123,ve,246,3);for(let ve=0;ve<5400;ve++)k.fillStyle="rgba(100,63,21,"+ye()*.21+")",k.fillRect(ye()*512-256,ye()*512-256,ye()*3,1+ye()*2);let Z=new i.CanvasTexture(Ee);Z.colorSpace=i.SRGBColorSpace,Z.anisotropy=4;let j=w($,new i.CircleGeometry(.72,96),new i.MeshBasicMaterial({map:Z}),0,.347);j.rotation.x=-t/2;for(let ve of[-1,1])F($,ve*.601,.35,0,.027,.021,.027,m);ce(d($,0,.36,-.375),.216);for(let ve of[-1,1]){let Le=d(u,ve*1.33,3.016,-1.61);O(Le,0,.045,0,.936,1.61,.84,!0);for(let ke of[1,-1]){let Be=d(Le,0,ke===1?-.37:0,ke*.444),We=ke===1?.931:.641;W(Be,[[.287,.266,-.266,.117,-.12],[.272,.227,-.227,.09,.088],[.192,.156,-.156,.09,We-.08],[.18,.148,-.148,.086,We],[.143,.112,-.112,.058,We+.04]],p)}C(Le,.15,.291,.172,y),C(Le,.102,.126,.348,g)}let E=d(u,0,3.367,-1.683),v=(ve,Le,ke)=>w(ve,new i.LatheGeometry(Le.map(([Be,We])=>new i.Vector2(Be,We)),72),ke);for(let ve of[-1,1]){let Le=d(E,ve*2.371,0);Le.rotation.z=-ve*.123,v(Le,[[0,-.93],[.45,-.91],[.673,-.859],[.749,-.789],[.787,-.729],[.797,-.677],[.797,-.47],[.787,-.445],[.782,-.418],[.773,-.393],[.765,-.244],[.752,-.105],[.725,.016],[.667,.143],[.607,.235],[.515,.307],[.436,.355],[.34,.39],[.24,.416],[.108,.428],[0,.434]],p),D(Le,.788,.028,-.724,_),D(Le,.788,.025,-.447,b),D(Le,.793,.014,-.418,m),D(Le,.792,.012,-.478,S),D(Le,.714,.022,-.819,y),C(Le,.527,.036,-.918,T);for(let ke=0;ke<40;ke++){let Be=n*ke/40,We=F(Le,.796*r(Be),-.588,.796*s(Be),.011,.081,.008,_);We.rotation.y=-Be}}let U=[],z=[],I=32;for(let ve=0;ve<=72;ve++){let Le=(ve-36)/36*2.357,ke=Le/2.357,Be=ke*ke*ke*ke,We=.589-.647*ke*ke,ct=.354+.257*Be,mt=.231+.168*Be;for(let yt=0;yt<I;yt++){let Mt=yt*n/I,_t=r(Mt),qt=s(Mt),Ln=Math.sign(qt)*Math.pow(Math.abs(qt),.79);if(U.push(Le,We+Math.sign(_t)*Math.pow(Math.abs(_t),.718)*mt,ct*Ln),ve===0)continue;let Gt=(ve-1)*I+yt,Mi=(ve-1)*I+(yt+1)%I;z.push(Gt,Mi,Gt+I,Mi,Mi+I,Gt+I)}}let V=new i.BufferGeometry;V.setAttribute("position",new i.Float32BufferAttribute(U,3)),V.setIndex(z),V.computeVertexNormals(),w(E,V,p);for(let ve of[-1,1]){let Le=[];for(let ke=-16;ke<=16;ke++){let Be=ke/16*.79;Le.push([Be*2.357,.574-.647*Be*Be,ve*(.354+.257*Be*Be*Be*Be)])}B(E,Le,.012,_,40)}let ee=f(8854542,.265,.061),X=[[-3.067,3.395,-1.69],[-3.539,3.307,-1.656],[-3.827,2.952,-1.537],[-3.843,2.324,-1.353],[-3.71,1.45,-1.273],[-3.717,.671,-1.147],[-3.989,.369,-.703],[-4.41,.35,.156],[-4.355,.35,1.035],[-3.696,.35,1.47],[-3.027,.365,1.23],[-2.906,.369,.532],[-2.967,.426,-.141],[-2.884,.48,-.49],[-2.384,.492,-.551]],te=new i.CatmullRomCurve3(X.map(ve=>a(...ve))),Se=40,Ce=Se*16,Ie=te.computeFrenetFrames(Ce,!1),Re=[],Fe=[];for(let ve=0;ve<=Ce;ve++){let Le=ve/Ce,ke=Le*n*Se,Be=.209*Math.max(0,Math.min(1,(Le-.035)/.099,(.958-Le)/.088)),We=te.getPointAt(Le);We.addScaledVector(Ie.normals[ve],r(ke)*Be).addScaledVector(Ie.binormals[ve],s(ke)*Be),Re.push(We.toArray())}B(u,Re,.104,ee,Ce,9);let $e=new i.CatmullRomCurve3(Re.map(ve=>a(...ve))),ot=$e.computeFrenetFrames(Ce*2,!1);for(let ve=0;ve<=Ce*2;ve++){let Le=ve/(Ce*2),ke=Le*n*109,Be=$e.getPointAt(Le);Be.addScaledVector(ot.normals[ve],r(ke)*.097).addScaledVector(ot.binormals[ve],s(ke)*.097),Fe.push(Be.toArray())}B(u,Fe,.012,M,Ce*2,5);for(let[ve,Le]of[[-3.73,-1.13],[-3.97,-.68],[-4.21,-.37],[-4.42,.198],[-4.358,.772],[-4.137,1.27],[-3.664,1.456],[-3.106,1.304],[-2.934,.779],[-2.921,.248],[-2.844,-.25]])O(u,ve,.008,Le,1.11,1.14,.63,!0);for(let[ve,Le,ke]of[[-3.12,3.385,-1.692],[-2.375,.498,-.55]]){let Be=d(u,ve,Le,ke);Be.rotation.z=t/2,C(Be,.176,.135,.042,y),D(Be,.164,.016,.106,g),C(Be,.133,.158,.178,_);for(let We=0;We<3;We++)D(Be,.135-We*.005,.014,.133+We*.048,M)}function H(ve){let Le=new Map;ve.updateWorldMatrix(!0,!0);let ke=ve.matrixWorld.clone().invert(),Be=new i.Matrix4;function We(ct){if(!(ct===le&&ve!==le)){if(ct.isMesh&&!ct.material.transparent&&!ct.material.map){let mt=ct.material;Le.has(mt)||Le.set(mt,[]),Le.get(mt).push(ct)}for(let mt of ct.children)We(mt)}}We(ve),Le.forEach((ct,mt)=>{if(ct.length<2)return;let yt=0,Mt=0;for(let{geometry:Dn}of ct)yt+=Dn.attributes.position.count,Mt+=Dn.index?Dn.index.count:Dn.attributes.position.count;let _t=new Float32Array(yt*3),qt=new Float32Array(yt*3),Ln=yt>65535?new Uint32Array(Mt):new Uint16Array(Mt),Gt=0,Mi=0;for(let Dn of ct){let Ut=Dn.geometry;Ut.applyMatrix4(Be.multiplyMatrices(ke,Dn.matrixWorld)),_t.set(Ut.attributes.position.array,3*Gt),qt.set(Ut.attributes.normal.array,3*Gt);let Ii=Ut.index?Ut.index.count:Ut.attributes.position.count;for(let Gn=0;Gn<Ii;Gn++)Ln[Mi++]=Gt+(Ut.index?Ut.index.getX(Gn):Gn);Gt+=Ut.attributes.position.count,Dn.removeFromParent(),Ut.dispose()}let ns=new i.BufferGeometry;ns.setAttribute("position",new i.BufferAttribute(_t,3)),ns.setAttribute("normal",new i.BufferAttribute(qt,3)),ns.setIndex(new i.BufferAttribute(Ln,1)),w(ve,ns,mt)})}H(u),H(le);let Ue=new i.Raycaster,pe=new i.Vector2,Ne=new i.Vector3,ze=new i.Plane,be=a(0,1,0),Ke=a();function Ze(ve,Le){if(!Number.isFinite(ve)||!Number.isFinite(Le)||(Ue.setFromCamera(pe.set(ve,Le),o),$.updateWorldMatrix(!0,!1),be.set(0,1,0).transformDirection($.matrixWorld),Ke.set(0,.221,0).applyMatrix4($.matrixWorld),ze.setFromNormalAndCoplanarPoint(be,Ke),!Ue.ray.intersectPlane(ze,Ne)))return null;$.worldToLocal(Ne);let ke=Math.hypot(Ne.x,Ne.z);if(ke<.838||ke>1.82)return null;let Be=(Math.atan2(-Ne.z,Ne.x)-Q+n+fe*.5)%n,We=Math.floor(Be/fe);return We<10?(We+1)%10:null}let vt=1,pt=0,Qt=0,yn=0;function ed(ve){!Number.isInteger(ve)||ve<0||ve>9||(vt=0,Qt=le.rotation.y,yn=.348-Pe((ve||10)-1),pt=.388+Math.abs(yn)*.043)}function td(ve,Le){if(vt>=pt)return;vt=Math.min(vt+Math.max(0,Le||0),pt);let ke=vt/pt,Be=ke/.421;if(ke===1)le.rotation.y=0;else if(Be<1)le.rotation.y=Qt+(yn-Qt)*Be*Be*(3-2*Be);else{let We=(ke-.421)/.579;le.rotation.y=yn*(1-We)*(1-We)*(1+2*We)-.048*s(4*t*We)*We*(1-We)}}return{camera:o,update:td,dial:ed,pick:Ze}}function Og(i,e){let t,n,s,r,a,o="",l=22,c=2,h,d=()=>'<div class="readout"><span>\u260E</span><output id="dialed">\u2014 \u2014 \u2014</output>'+ut("del","\u232B")+ut("call",ge("\u63A5\u901A","\u767A\u4FE1","Call"),!0)+'</div><div class="row dialkeys">'+[1,2,3,4,5,6,7,8,9,0].map(w=>ut("key"+w,w)).join("")+"</div>";function u(w,C,D){return'<label class="knob"><span>'+D+"</span>"+ut(w+"-","\u2212")+'<input type="range" id="'+w+'" min="'+(w==="ch"?1:0)+'" max="'+C+'" value="'+(w==="ch"?l:c)+'">'+ut(w+"+","+")+'<output id="'+w+'Val"></output></label>'}function f(){it("#ch").value=l,it("#fine").value=c,it("#chVal").textContent=String(l).padStart(2,"0"),it("#fineVal").textContent=c;let w=l===26;it("#feedback").textContent=w?c===7?ge("\u753B\u9762\u6E05\u6670\uFF0C\u8BB0\u4E0B\u8FD9\u4E32\u53F7\u7801\u3002","\u756A\u53F7\u3092\u63A7\u3048\u3066\u3002","Clear picture. Write the number down."):ge("\u6536\u5230\u4E86\u8F7D\u6CE2\u3002\u6162\u6162\u8C03\u6574\u7EC6\u8C03\u65CB\u94AE\u3002","\u96FB\u6CE2\u3092\u53D7\u4FE1\u3002\u5FAE\u8ABF\u6574\u3057\u3088\u3046\u3002","Carrier found. Adjust fine tuning."):ge("\u6CA1\u6709\u753B\u9762\u3002\u4FE1\u5C01\u91CC\u5199\u4E86\u9891\u9053\u3002","\u6620\u50CF\u306A\u3057\u3002\u624B\u7D19\u306B\u756A\u53F7\u304C\u3042\u308B\u3002","No picture. Check the letter for the channel."),it("#feedback").classList.toggle("good",w&&c===7)}function p(){if(!s)return;let w=new Set;s.traverse(C=>{C.geometry&&w.add(C.geometry);for(let D of Array.isArray(C.material)?C.material:[C.material])if(D){w.add(D);for(let F of Object.values(D))F?.isTexture&&w.add(F);if(D.uniforms)for(let F of Object.values(D.uniforms))F.value?.isTexture&&w.add(F.value)}}),w.forEach(C=>C.dispose()),t.renderLists.dispose(),n=s=null,a=""}function _(){if(!n)return;let w=Math.min(1152,Math.max(650,Math.round(r.clientWidth*(devicePixelRatio>1?1.6:1.37))));t.setSize(w,Math.round(w/1.5),!1)}let g=0,m=0;function y(w){p(),a=w,g=m=0,x(),n=(w==="lamp"?Ng:Dg)(Qi,s),_()}function S(w){m=w}function x(){t||(r=document.createElement("canvas"),t=new yr({antialias:!0,alpha:!0,canvas:r})),s=new Vi,r.onclick=r.onpointerdown=r.onpointermove=r.onlostpointercapture=null,it("#model").append(r)}function b(w){p(),a=w,o="";let C=w==="tv";if(ie.signal&&(l=26,c=7),Nn(Zt()[C?7:5],'<div id="model" class="'+w+'"></div>'+(C?'<div class="tuner">'+u("ch",40,ge("\u9891\u9053","\u30C1\u30E3\u30F3\u30CD\u30EB","Channel"))+u("fine",10,ge("\u5FAE\u8C03","\u5FAE\u8ABF\u6574","Tune"))+"</div>":d())+'<div class="row response"><small id="feedback" role="status">'+(C?"":ge("\u8F7B\u70B9\u62E8\u76D8\u4E0A\u7684\u6570\u5B57\uFF0C\u62E8\u4E09\u4F4D\u5206\u673A\u3002","\u30C0\u30A4\u30E4\u30EB\u3067\u5185\u7DDA3\u6841\u3092\u3002","Tap the dial for the three-digit extension."))+"</small>"+(C?ut("tune",ge("\u9501\u5B9A\u4FE1\u53F7","\u6C7A\u5B9A","Lock"),!0):"")+"</div>"),x(),n=C?Ug(Qi,s):Fg(Qi,s),_(),h=0,C){for(let F of[it("#ch"),it("#fine")])F.oninput=()=>{if(ie.signal)return f();l=+it("#ch").value,c=+it("#fine").value,i("click"),f()};let D;r.onpointerdown=F=>{if(ie.signal)return;let B=r.getBoundingClientRect(),O=(F.clientX-B.left)/B.width,W=(F.clientY-B.top)/B.height;if(O<.655||O>.91||W<.08||W>.7)return;let ce=W<.37;D={x:F.clientX,y:F.clientY,value:ce?l:c,main:ce},r.setPointerCapture(F.pointerId)},r.onpointermove=F=>{if(!D)return;let B=Math.round((F.clientX-D.x+D.y-F.clientY)/(D.main?7:11)),O=l*100+c;D.main?l=Is(D.value+B,1,40):c=Is(D.value+B,0,10),O!==l*100+c&&(i("click"),f())},r.onlostpointercapture=()=>D=null,f(),i("tv")}else i("receiver");r.onclick=D=>{if(a!=="phone")return;let F=r.getBoundingClientRect(),B=n.pick(2*(D.clientX-F.left)/F.width-1,1-2*(D.clientY-F.top)/F.height);B!=null&&P("key"+B)}}function T(w){let C=it("#feedback");C.textContent=w,ls(41,.41,.066),C.animate([{translate:"-5px"},{translate:"5px"},{translate:"-3px"},{translate:"0"}],{duration:275})}function P(w){if(a==="phone"){if(w==="call"){if(o==="735")return p(),e("call");o="",T(ge("\u7A7A\u53F7\u3002\u518D\u770B\u770B\u7535\u89C6\u91CC\u7684\u4E09\u4F4D\u6570\u3002","\u756A\u53F7\u304C\u9055\u3046\u3002\u30C6\u30EC\u30D3\u3092\u78BA\u8A8D\u3057\u3088\u3046\u3002","No answer. Check the TV again."))}else if(w==="del")o=o.slice(0,-1);else if(w.startsWith("key")){o.length===3&&(o="");let C=Number(w.slice(3));o+=C,i("phone",C),n.dial(C)}it("#dialed").textContent=o.padEnd(3,"\u2013").split("").join(" ")}else if(a==="tv"){if(w==="tune"){if(l===26&&c===7)return p(),e("signal");T(l!==26?ge("\u5C1A\u672A\u6536\u5230\u9891\u9053\u3002","\u53D7\u4FE1\u3067\u304D\u306A\u3044\u3002","No carrier."):ge("\u8FD8\u5DEE\u4E00\u70B9\uFF0C\u518D\u8BD5\u8BD5\u5FAE\u8C03\u3002","\u3042\u3068\u5C11\u3057\u5FAE\u8ABF\u6574\u3002","Almost there. Try fine tuning."));return}if(ie.signal)return;let C=w.endsWith("-")?-1:1;w.startsWith("ch")&&(l=Is(l+C,1,40)),w.startsWith("fine")&&(c=Is(c+C,0,10)),i("click"),f()}}function M(w,C){if(n){if(!it("#pop").open||!r.isConnected)return p();a==="tv"&&w-h<.032||(h=w,a==="bell"||a==="lamp"?(g+=(m-g)*(1-Math.exp(-C*25)),n.update(w,C,g),a==="bell"&&(m*=Math.exp(-C*1.4))):n.update(w,C,l,c,!!ie.signal),t.render(s,n.camera))}}return{render:M,open:b,input:P,resize:_,release:p,detail:y,attack:S,kind:()=>a}}var ap=()=>ge("\u56DB\u5341\u5E74\u7684\u96E8","\u56DB\u5341\u5E74\u306E\u96E8","Forty Years of Rain");function Pn(i,e,t,n="",s=""){Nn(e,'<article class="paper">'+(i>=0?Ep(i):"")+(s?'<div class="date">'+s+"</div>":"")+"<p>"+t+"</p></article>"+(n?'<div class="row choices">'+n+"</div>":""))}var op=()=>ge("\u77ED \xB7 \u957F \xB7 \u957F \xB7 \u77ED","\u77ED \xB7 \u9577 \xB7 \u9577 \xB7 \u77ED","Short \xB7 Long \xB7 Long \xB7 Short"),lp=()=>ge(["\u5BC4\u7ED9\u6BCD\u4EB2","\u5BC4\u7ED9\u5341\u516D\u5C81\u7684\u6211","\u7559\u7ED9\u4E0B\u4E00\u4F4D\u65C5\u5BA2","\u660E\u65E9\u7684\u4E24\u5F20\u8F66\u7968"],["\u6BCD\u3078","\u5341\u516D\u6B73\u306E\u79C1\u3078","\u6B21\u306E\u65C5\u4EBA\u3078","\u660E\u65E5\u306E\u5207\u7B26\u3092\u4E8C\u679A"],["To Mother","To my younger self","For the next guest","Two tickets for tomorrow"]),OS=()=>ge(["\u300C\u6211\u5230\u4E86\u3002\u7A97\u8FB9\u7684\u67AB\u6811\uFF0C\u5DF2\u7ECF\u6BD4\u5C4B\u6A90\u8FD8\u9AD8\u3002\u300D\u96E8\u505C\u65F6\uFF0C\u67DC\u53F0\u4F20\u6765\u94A2\u7B14\u522E\u8FC7\u7EB8\u9762\u7684\u58F0\u97F3\u3002\u6BCD\u4EB2\u628A\u6211\u5728\u518C\u4E0A\u7684\u540D\u5B57\u5708\u4E86\u8D77\u6765\u3002\u65C1\u8FB9\u53EA\u5199\u7740\u4E24\u4E2A\u5B57\uFF0C\u5E73\u5B89\u3002","\u4FE1\u6ED1\u8FDB\u4E86\u65E7\u884C\u674E\u7BB1\u7684\u4FA7\u888B\u3002\u5341\u516D\u5C81\u7684\u6211\u5728\u7AD9\u53F0\u62C6\u5F00\u5B83\uFF0C\u8DD1\u56DE\u7535\u8BDD\u4EAD\u3002\u6BCD\u4EB2\u63A5\u8D77\u7535\u8BDD\uFF0C\u542C\u89C1\u6211\u8BF4\u5B8C\u90A3\u53E5\u300C\u5BF9\u4E0D\u8D77\u300D\uFF0C\u8F66\u6B63\u597D\u8FDB\u7AD9\u3002","\u591A\u5E74\u540E\uFF0C\u4E00\u4F4D\u72EC\u81EA\u6765\u4F4F\u5E97\u7684\u5973\u5B69\u5728\u4E66\u91CC\u8BFB\u5230\u8FD9\u5C01\u4FE1\u3002\u5979\u62FF\u8D77\u7EA2\u7535\u8BDD\uFF0C\u7B2C\u4E00\u6B21\u6CA1\u6709\u7B49\u5BF9\u65B9\u6302\u65AD\uFF0C\u5C31\u8BF4\u51FA\u4E86\u300C\u6211\u60F3\u56DE\u5BB6\u300D\u3002","\u300C\u660E\u5929\u522B\u5F00\u95E8\u8425\u4E1A\u4E86\u3002\u966A\u6211\u53BB\u6D77\u8FB9\uFF0C\u597D\u5417\uFF1F\u300D\u6E05\u6668\u4E94\u70B9\uFF0C\u6BCD\u4EB2\u628A\u4E24\u5F20\u8F66\u7968\u538B\u5728\u8336\u676F\u4E0B\u3002\u56DB\u5341\u5E74\u6765\uFF0C\u6211\u7B2C\u4E00\u6B21\u770B\u89C1\u5979\u628A\u95E8\u53E3\u7684\u6728\u724C\u7FFB\u5230\u300C\u4F11\u606F\u300D\u3002"],["\u300C\u7740\u3044\u305F\u3088\u3002\u6953\u306F\u3082\u3046\u5C4B\u6839\u3088\u308A\u9AD8\u3044\u3088\u300D\u96E8\u304C\u6B62\u3080\u3068\u3001\u5E33\u5834\u304B\u3089\u30DA\u30F3\u306E\u97F3\u304C\u3057\u305F\u3002\u6BCD\u306F\u79C1\u306E\u540D\u3092\u4E38\u3067\u56F2\u307F\u3001\u300C\u7121\u4E8B\u300D\u3068\u66F8\u3044\u305F\u3002","\u624B\u7D19\u306F\u53E4\u3044\u9784\u306E\u30DD\u30B1\u30C3\u30C8\u306B\u5C4A\u3044\u305F\u3002\u5341\u516D\u6B73\u306E\u79C1\u306F\u516C\u8846\u96FB\u8A71\u3078\u8D70\u3063\u305F\u3002\u300C\u3054\u3081\u3093\u306D\u300D\u3068\u6BCD\u306B\u4F1D\u3048\u7D42\u3048\u305F\u3068\u304D\u3001\u5217\u8ECA\u304C\u6765\u305F\u3002","\u305A\u3063\u3068\u5F8C\u306B\u3001\u4E00\u4EBA\u306E\u5C11\u5973\u304C\u3053\u306E\u624B\u7D19\u3092\u8AAD\u3093\u3060\u3002\u5F7C\u5973\u306F\u8D64\u3044\u96FB\u8A71\u3092\u53D6\u308A\u3001\u521D\u3081\u3066\u300C\u5BB6\u306B\u5E30\u308A\u305F\u3044\u300D\u3068\u8A00\u3063\u305F\u3002","\u300C\u660E\u65E5\u306F\u5BBF\u3092\u4F11\u3093\u3067\u3001\u6D77\u306B\u884C\u3053\u3046\u300D\u671D\u4E94\u6642\u3001\u6E6F\u5451\u307F\u306E\u4E0B\u306B\u5207\u7B26\u304C\u4E8C\u679A\u3002\u56DB\u5341\u5E74\u3067\u521D\u3081\u3066\u3001\u6BCD\u304C\u7384\u95A2\u306E\u672D\u3092\u300C\u4F11\u307F\u300D\u306B\u8FD4\u3059\u306E\u3092\u898B\u305F\u3002"],["\u201CI made it. The maple is taller than the eaves.\u201D As the rain lets up, a pen scratches at reception. Mother circles my name in the register. Beside it, one word. Safe.","My letter slips into the pocket of an old suitcase. At sixteen, I run to a phone booth. Mother hears me say I\u2019m sorry just as the train rolls in.","Years later, a girl staying here alone finds the letter in a book. She lifts the red receiver. For the first time, she manages to say, \u201CI want to come home.\u201D","\u201CTake tomorrow off. Come to the sea with me.\u201D At five in the morning I find two tickets under my cup. For the first time in forty years, Mother turns the sign on the inn to CLOSED."]);function cp(i){Pn([1,2,3,0][i-1],lp()[i-1],OS()[i-1],ut("book",Zt()[3])+ut("door",ge("\u518D\u5199\u4E00\u5C01","\u3082\u3046\u4E00\u901A","Write again"),!0),"E P I L O G U E\u3000\xB7\u30000"+i)}function hp(){let i=lp();Pn(3,ge("\u96E8\u591C\u7684\u90AE\u7B52","\u96E8\u306E\u591C\u306E\u30DD\u30B9\u30C8","The last post"),ge("\u94A5\u5319\u8F6C\u8FC7\u4E00\u5708\u3002\u90AE\u5DEE\u7684\u94C3\u521A\u54CD\uFF0C\u4FE1\u5C01\u4E0A\u7684\u5E74\u4EFD\u5C31\u7A7A\u4E86\u3002\u6211\u8FD8\u6709\u673A\u4F1A\u5199\u4E0B\u79BB\u5F00\u90A3\u5929\u6CA1\u8BF4\u51FA\u53E3\u7684\u8BDD\u3002","\u9375\u304C\u56DE\u308A\u3001\u90F5\u4FBF\u5C4B\u306E\u9234\u304C\u9CF4\u3063\u305F\u3002\u5C01\u7B52\u306E\u5E74\u304C\u6D88\u3048\u305F\u3002\u3042\u306E\u65E5\u8A00\u3048\u306A\u304B\u3063\u305F\u3053\u3068\u3092\u4ECA\u306A\u3089\u66F8\u3051\u308B\u3002","The key turns. At the postman\u2019s bell, the year fades from the envelope. I can finally say what I left unsaid."),i.map((e,t)=>t===2&&!ie.extra||t===3&&!ie.ticket?"":ut("end"+(t+1),(ie.endings[t]?"\u2713 ":"")+e,t===3)).join("")+(!ie.extra||!ie.ticket?ut("secrets",ge("\u672A\u5BC4\u51FA\u7684\u6545\u4E8B","\u6B8B\u308B\u7269\u8A9E","Other stories")):""),"2026\u3000\xB7\u300008\u300016")}function BS(){return[[ie.photo,"08 \xB7 16",ge("\u76F8\u7247\u80CC\u9762\uFF0C\u6BCD\u4EB2\u7684\u5B57","\u5199\u771F\u306E\u88CF\u3001\u6BCD\u306E\u5B57","A date in Mother\u2019s hand")],[ie.letter,"CH\u300026",ge("\u65E7\u4FE1\u91CC\u7684\u9891\u9053","\u624B\u7D19\u306E\u30C1\u30E3\u30F3\u30CD\u30EB","The channel in the letter")],[ie.signal,"\u260E\u3000735",ge("\u53EA\u5728\u8FC7\u53BB\u63A5\u901A","\u904E\u53BB\u3078\u3064\u306A\u304C\u308B","Only reachable in 1986")],[ie.motif,"\xB7 \u2014 \u2014 \xB7",op()],[ie.echo,"1986",ge("\u98CE\u94C3\u7684\u56DE\u7B54","\u98A8\u9234\u306E\u8FD4\u4E8B","The bell answered")],[ie.watered,"2026",ge("\u56DB\u5341\u5E74\u540E\u7684\u6811\u6839","\u56DB\u5341\u5E74\u5F8C\u306E\u6839\u5143","Roots forty years later")],[ie.extra,"\u2766",ge("\u8336\u76CF\u91CC\u7684\u67AB\u53F6","\u6E6F\u5451\u307F\u306E\u6953","A maple bookmark")],[ie.train,"17 \xB7 35",ge("\u672B\u73ED\u8F66\u5F00\u5F80\u6D77\u8FB9","\u6D77\u884C\u304D\u306E\u7D42\u96FB","The last train to the sea")],[ie.ticket,"\u2161",ge("\u4E24\u5F20\u672A\u7528\u7684\u7968","\u672A\u4F7F\u7528\u306E\u5207\u7B26\u4E8C\u679A","Two unused tickets")]].filter(e=>e[0]).map(([,e,t])=>"<div><strong>"+e+"</strong>"+t+"</div>").join("")}function Bg(){let i=lp();Nn(Zt()[3],'<div class="intro"><small>404\u3000 /\u30001986 \u2014 2026</small><h3>'+ap()+"</h3>"+ge("\u65C5\u9986\u62C6\u9664\u524D\u4E00\u591C\uFF0C\u6211\u56DE\u5230\u6BCD\u4EB2\u5B88\u4E86\u4E00\u8F88\u5B50\u7684\u56DB\u3007\u56DB\u53F7\u623F\u3002\u96E8\u6253\u7740\u7A97\uFF0C\u955C\u5B50\u91CC\u5374\u662F\u6211\u79BB\u5BB6\u90A3\u5929\u7684\u590F\u65E5\u3002","\u5BBF\u3092\u53D6\u308A\u58CA\u3059\u524D\u591C\u3001\u6BCD\u304C\u5B88\u3063\u305F\u56DB\u3007\u56DB\u53F7\u5BA4\u306B\u623B\u3063\u305F\u3002\u7A93\u306B\u306F\u96E8\u3001\u93E1\u306B\u306F\u5BB6\u3092\u51FA\u305F\u65E5\u306E\u590F\u3002","The night before the inn comes down, I return to Mother\u2019s room. Rain falls outside. In the mirror it\u2019s the summer day I left.")+'</div><div class="entries">'+(BS()||"\u25C7\u3000"+Hn()[2])+'</div><div class="row">'+ut("help",ge("\u4E0B\u4E00\u6B65","\u6B21\u306E\u624B\u639B\u304B\u308A","Next clue"),!0)+ut("secrets",ge("\u652F\u7EBF","\u5BC4\u308A\u9053","Side stories"))+"</div><h3>"+ge("\u56DE\u4FE1","\u8FD4\u4E8B","Replies")+"\u3000"+ie.endings.filter(Boolean).length+' / 4</h3><div class="row">'+i.map((e,t)=>ie.endings[t]?ut("read"+(t+1),e):'<span class="unknown">\u25C7 0'+(t+1)+"</span>").join("")+"</div>")}function zg(){Pn(7,ge("\u65C5\u4EBA\u7559\u4E0B\u7684\u75D5\u8FF9","\u65C5\u4EBA\u306E\u8DB3\u8DE1","Traces of visitors"),ge("\u2460 \u5148\u770B\u8336\u76CF\u5E95\u90E8\uFF0C\u518D\u53BB\u95E8\u5ECA\u627E\u76F8\u540C\u56FE\u6848\u7684\u4E66\u3002<br>\u2461 \u5728 1986 \u5E74\u67E5\u770B\u6302\u8F74\u540E\u7684\u65F6\u523B\u8868\u3002\u62FF\u5230\u94A5\u5319\u540E\uFF0C\u8BD5\u7740\u5728 2026 \u5E74\u6253\u5F00\u4E66\u67B6\u4E0A\u7684\u5C0F\u7BB1\u5B50\u3002","\u2460 \u6E6F\u5451\u307F\u306E\u5E95\u3068\u540C\u3058\u6A21\u69D8\u306E\u672C\u3092\u7384\u95A2\u3067\u63A2\u3059\u3002<br>\u2461 1986\u5E74\u306E\u639B\u8EF8\u3067\u6642\u523B\u3092\u78BA\u8A8D\u3002\u9375\u3092\u5F97\u305F\u30892026\u5E74\u306E\u672C\u68DA\u306E\u5C0F\u7BB1\u3092\u958B\u3051\u308B\u3002","\u2460 Find the motif on your teacup, then look for a matching book by the door.<br>\u2461 Check behind the 1986 scroll for a timetable. After finding the key, open the box on the 2026 shelf."),ut("close",ge("\u7EE7\u7EED\u8C03\u67E5","\u8ABF\u3079\u308B","Explore"),!0))}function kg(i){i===0&&Pn(0,Zt()[0],ge("\u76F8\u7EB8\u80CC\u540E\u5199\u7740\u300C\u516B\u6708\u5341\u516D\uFF0C\u6FAA\u79BB\u5BB6\u7684\u65E5\u5B50\u300D\u3002\u7167\u7247\u91CC\uFF0C\u6211\u548C\u6BCD\u4EB2\u79CD\u4E0B\u7684\u67AB\u6811\u8FD8\u6CA1\u957F\u5230\u80A9\u8180\u3002\u5979\u603B\u7528\u7EAA\u5FF5\u65E5\u7684\u6708\u3001\u65E5\u505A\u67DC\u9501\u5BC6\u7801\u3002","\u88CF\u306B\u306F\u300C\u516B\u6708\u5341\u516D\u65E5\u3001\u6FAA\u304C\u5BB6\u3092\u51FA\u305F\u65E5\u300D\u3002\u6BCD\u3068\u690D\u3048\u305F\u6953\u306F\u307E\u3060\u80A9\u3088\u308A\u4F4E\u3044\u3002\u7BAA\u7B25\u306E\u6697\u8A3C\u306F\u3044\u3064\u3082\u8A18\u5FF5\u65E5\u306E\u6708\u65E5\u3060\u3002","On the back Mother wrote \u201CAugust 16, the day Mio left.\u201D The maple we planted was shorter than my shoulder. She used anniversaries on the cabinet lock, month then day."),"","08\u3000\xB7\u300016"),i===2&&Pn(1,Zt()[2],ge("\u6FAA\uFF0C\u4F60\u8D70\u540E\u6211\u8FD8\u662F\u6CE1\u4E86\u4E24\u676F\u8336\u3002\u623F\u95F4\u91CC\u7684\u949F\u51FA\u4E86\u6BDB\u75C5\uFF0C\u603B\u4F1A\u8D70\u5230\u56DB\u5341\u5E74\u540E\u3002\u8981\u662F\u4F60\u5728\u90A3\u91CC\u770B\u89C1\u8FD9\u5C01\u4FE1\uFF0C\u8BD5\u8BD5\u7535\u89C6\u7684 26 \u9891\u9053\u3002\u6162\u6162\u8C03\u6E05\u753B\u9762\uFF0C\u5C31\u80FD\u770B\u89C1\u6211\u7684\u5206\u673A\u53F7\u3002","\u6FAA\u3078\u3002\u3064\u3044\u304A\u8336\u3092\u4E8C\u676F\u6DF9\u308C\u3066\u3057\u307E\u3063\u305F\u3088\u3002\u6642\u8A08\u306F\u307E\u305F\u56DB\u5341\u5E74\u5148\u3092\u6307\u3059\u3002\u305D\u3053\u3067\u624B\u7D19\u3092\u8AAD\u3093\u3060\u3089\u3001\u30C6\u30EC\u30D3\u306E26\u756A\u3092\u5408\u308F\u305B\u3066\u3002\u79C1\u306E\u5185\u7DDA\u304C\u6620\u308B\u306F\u305A\u3002","Mio, I made two cups again after you left. The clock keeps jumping forty years ahead. If you find this letter there, tune the television to channel 26. Turn the fine dial until you can see my extension."),"","1986\u300008\u300016\u3000\u3000/\u3000\u3000CH 26"),i===4&&Pn(5,Zt()[4],ge("\u6C34\u58F6\u7684\u628A\u624B\u4E0A\u8FD8\u7ED5\u7740\u6211\u7F20\u7684\u85E4\u6761\u3002\u518D\u70B9\u4E00\u6B21\u6811\u82D7\uFF0C\u66FF\u6BCD\u4EB2\u6D47\u6C34\u3002","\u53D6\u3063\u624B\u306B\u306F\u79C1\u304C\u5DFB\u3044\u305F\u7C50\u304C\u6B8B\u3063\u3066\u3044\u308B\u3002\u3082\u3046\u4E00\u5EA6\u82D7\u306B\u89E6\u308C\u3066\u6C34\u3092\u3084\u308D\u3046\u3002","The handle is still wrapped in my old wicker. Tap the sapling again to water it.")),i===1&&Pn(4,Zt()[1],ge("\u9EC4\u94DC\u724C\u80CC\u9762\u523B\u7740\u6211\u7684\u5C0F\u540D\u3002\u6BCD\u4EB2\u628A\u5907\u7528\u94A5\u5319\u653E\u5728\u8FD9\u91CC\uFF0C\u7B49\u6211\u81EA\u5DF1\u5F00\u95E8\u3002\u5B83\u4E5F\u8BB8\u8FD8\u80FD\u6253\u5F00\u522B\u7684\u4E1C\u897F\u3002","\u88CF\u306B\u79C1\u306E\u5E7C\u540D\u304C\u523B\u307E\u308C\u3066\u3044\u305F\u3002\u81EA\u5206\u3067\u6249\u3092\u958B\u3051\u3089\u308C\u308B\u3088\u3046\u6BCD\u304C\u6B8B\u3057\u305F\u9375\u3060\u3002\u4ED6\u306E\u9320\u306B\u3082\u5408\u3044\u305D\u3046\u3002","My childhood name is engraved on the brass. Mother left me a spare so I could let myself in. It may fit another lock."))}function up(){let[i,e,t]=Hn(),n={photo:ge("\u70B9\u51FB\u4E24\u5F20\u788E\u7247\u4EA4\u6362\u4F4D\u7F6E\u3002\u5148\u628A\u5C71\u810A\u8FDE\u8D77\u6765\u3002","\u4E8C\u679A\u3092\u9078\u3093\u3067\u4EA4\u63DB\u3002\u5C71\u306E\u7A1C\u7DDA\u3092\u3064\u306A\u3054\u3046\u3002","Tap two tiles to swap. Match the mountain ridge first."),drawer:ge("\u770B\u5408\u5F71\u80CC\u9762\u7684\u6708\u65E5\u3002\u6BCF\u4E2A\u6EDA\u8F6E\u53EF\u4EE5\u5411\u4E0A\u3001\u5411\u4E0B\u8F6C\u3002","\u5199\u771F\u306E\u6708\u65E5\u3092\u9806\u306B\u5408\u308F\u305B\u308B\u3002","Use the date on the photo. Roll each digit up or down."),take:ge("\u70B9\u51FB\u62C9\u5F00\u7684\u62BD\u5C49\u91CC\u7684\u4FE1\u5C01\u3002","\u5F15\u51FA\u3057\u306E\u5C01\u7B52\u3092\u53D6\u308B\u3002","Take the envelope from the open drawer."),tv:ge("\u5148\u8F6C\u5230 26 \u9891\u9053\uFF0C\u518D\u628A\u5FAE\u8C03\u63A8\u5230\u753B\u9762\u6700\u6E05\u695A\u7684\u4F4D\u7F6E\u3002","26\u756A\u306B\u5408\u308F\u305B\u3001\u6620\u50CF\u304C\u9BAE\u660E\u306B\u306A\u308B\u307E\u3067\u5FAE\u8ABF\u6574\u3002","Choose channel 26, then fine tune for a sharp picture."),phone:ge("\u4F9D\u6B21\u8F7B\u70B9\u8F6C\u76D8\u7684 7\u30013\u30015\uFF0C\u7136\u540E\u63A5\u901A\u3002","7\u30FB3\u30FB5\u306E\u9806\u306B\u62BC\u3057\u3001\u767A\u4FE1\u3002","Tap 7, 3, 5 on the dial and call."),lamp:ge("\u70B9\u4EAE\u843D\u5730\u884C\u706F\uFF0C\u89C2\u5BDF\u56DB\u6B21\u95EA\u5149\u3002","\u884C\u706F\u306E\u56DB\u3064\u306E\u5149\u3092\u899A\u3048\u308B\u3002","Watch four pulses on the floor lamp."),bell:ge("\u7A97\u6846\u4E0A\u60AC\u7740\u98CE\u94C3\uFF0C\u7528\u957F\u77ED\u97F3\u590D\u73B0\u624B\u8BB0\u4E2D\u7684\u8282\u594F\u3002","\u7A93\u306E\u98A8\u9234\u3067\u5BBF\u5E33\u306E\u30EA\u30BA\u30E0\u3092\u594F\u3067\u308B\u3002","Play the rhythm in the journal on the bell in the window."),tree:ge("\u70B9\u51FB\u9662\u4E2D\u7684\u67AB\u6811\u3002","\u5EAD\u306E\u6953\u306B\u89E6\u308C\u308B\u3002","Tap the maple in the courtyard."),door:ge("\u4ECE\u53F3\u4E0B\u89D2\u5207\u5230\u95E8\u5ECA\uFF0C\u518D\u70B9\u6728\u95E8\u3002","\u53F3\u4E0B\u306E\u7384\u95A2\u306B\u79FB\u308A\u3001\u6249\u3092\u958B\u3051\u308B\u3002","Use Doorway at bottom right, then tap the wooden door.")};Nn(t,"<p>"+(i?"1986":"2026")+"\u3000\xB7\u3000"+n[e]+"</p>"+ut("locate",ge("\u6307\u7ED9\u6211\u770B","\u5834\u6240\u3092\u898B\u308B","Show me"),!0))}var Gg=()=>({day:!1,photo:!1,letter:!1,open:!1,unlocked:!1,signal:!1,call:!1,can:!1,watered:!1,key:!1,extra:!1,tea:!1,decided:0,echo:!1,motif:!1,train:!1,ticket:!1,endings:[],pieces:[3,4,2,0,5,1]}),Ku=Lg(),sn=Ku.sfx,In=Og(sn,kS),dp=!1,ts,Mc=!1,ju=!1,xp=-1,Va=-1,mp="",Wa=[],es=0,Mr="",gp=-1,Sc=0,fp=0,Ga=()=>it("#pop").close(),Ha=()=>Cp(ts,ju,Mc,xp);function yc(i){ju=i,ts.turn(ju)}function Vn(){wc(),Ha()}function zS(){Ga(),sn("paper"),Ls(64,71,76)}var Xa=i=>{xp=i,sn("paper"),kg(i),Vn()};function pp(){ie.day=!ie.day,sn("time",ie.day?1:-1),Vn()}function kS(i){ie[i]=!0,Ls(64,69,76),i==="call"?(sn("bell"),Pn(1,ge("\u7535\u8BDD\u53E6\u4E00\u5934","\u53D7\u8A71\u5668\u306E\u5411\u3053\u3046","On the line"),ge("\u300C\u6FAA\uFF1F\u4F60\u5230\u8F66\u7AD9\u4E86\u5417\uFF1F\u300D<br>\u90A3\u58F0\u97F3\u548C\u56DB\u5341\u5E74\u524D\u4E00\u6837\u3002\u6211\u8FD8\u6CA1\u60F3\u597D\u5982\u4F55\u56DE\u7B54\uFF0C\u5979\u53C8\u8BF4\uFF0C\u300C\u8FD8\u8BB0\u5F97\u505C\u7535\u90A3\u665A\u7684\u6697\u53F7\u5417\uFF1F\u770B\u89C1\u884C\u706F\u95EA\u4E86\uFF0C\u5C31\u7528\u7A97\u4E0A\u7684\u98CE\u94C3\u56DE\u7B54\u6211\u3002\u6211\u628A\u6C34\u58F6\u7559\u5728\u67AB\u6811\u8FB9\u4E86\u3002\u300D","\u300C\u6FAA\uFF1F \u99C5\u306B\u7740\u3044\u305F\uFF1F\u300D\u56DB\u5341\u5E74\u524D\u306E\u58F0\u3060\u3002\u300C\u505C\u96FB\u306E\u591C\u306E\u5408\u56F3\u3001\u899A\u3048\u3066\u308B\uFF1F \u884C\u706F\u304C\u5149\u3063\u305F\u3089\u7A93\u306E\u98A8\u9234\u3067\u5FDC\u3048\u3066\u3002\u3058\u3087\u3046\u308D\u306F\u6953\u306E\u305D\u3070\u3088\u300D","\u201CMio? Did you get to the station?\u201D Her voice hasn\u2019t aged a day. \u201CRemember our code when the power went out? When the lantern flashes, answer on the bell at the window. I left the watering can by the maple.\u201D"),"","1986\u3000\xB7\u3000\u260E 735")):(Ga(),dn(ge("\u5206\u673A 735 \u5DF2\u8BB0\u5165\u624B\u8BB0","\u5185\u7DDA735\u3092\u5BBF\u5E33\u306B\u8A18\u9332","Extension 735 added to journal"))),Vn()}function Hg(){let i=()=>ie.pieces.map((e,t)=>'<button aria-label="Tile '+(t+1)+'" data-a="piece'+t+'" style="background-position:'+e%3*50+"% "+Math.floor(e/3)*100+'%"></button>').join("");if(ie.photo)return Xa(0);Va=-1,Nn(Zt()[0],'<div class="tiles">'+i()+'</div><p class="instruction">'+ge("\u9009\u4E2D\u4E24\u5F20\u788E\u7247\uFF0C\u4EA4\u6362\u5B83\u4EEC\u7684\u4F4D\u7F6E\u3002","\u4E8C\u679A\u3092\u9078\u3093\u3067\u5165\u308C\u66FF\u3048\u3088\u3046\u3002","Choose two pieces to swap their positions.")+"</p>")}function VS(i){if(sn("paper"),Va<0){Va=i,it("[data-a=piece"+i+"]").classList.add("picked");return}let e=ie.pieces[Va];if(ie.pieces[Va]=ie.pieces[i],ie.pieces[i]=e,Va=-1,ie.pieces.every((t,n)=>t===n))return ie.photo=!0,Ls(64,67,74),Xa(0);Hg(),wc()}var GS=()=>ge("\u5F00\u9501","\u89E3\u9320","Unlock");function Vg(i){mp=i,es=0,Wa=[0,0,0,0];let e=i==="cabinet";Nn(e?Zt()[14]:ge("\u7AD9\u53F0\u5BC4\u5B58\u7BB1","\u99C5\u306E\u9810\u304B\u308A\u7BB1","Station lockbox"),'<div class="safe"><small>'+(e?"M\u3000M\u3000\u3000\u2725\u3000\u3000D\u3000D":"H\u3000H\u3000\u3000\u2725\u3000\u3000M\u3000M")+'</small><div class="drums">'+Wa.map((t,n)=>"<div>"+ut("up"+n,"\u25B4")+"<output>"+t+"</output>"+ut("down"+n,"\u25BE")+"</div>").join("")+'</div></div><div class="row response"><small id="feedback">'+(e?ge("\u5408\u5F71\u80CC\u9762\u7684\u6708\u3001\u65E5\u5404\u4E24\u4F4D\u3002","\u5199\u771F\u88CF\u306E\u6708\u3068\u65E5\u3092\u4E8C\u6841\u305A\u3064\u3002","Month and day on the photograph."):ge("\u6D77\u8FB9\u65B9\u5411\u7684\u672B\u73ED\u8F66\uFF0C\u4F7F\u7528 24 \u5C0F\u65F6\u5236\u3002","\u6D77\u884C\u304D\u306E\u7D42\u96FB\u300124\u6642\u9593\u5236\u3002","Last seaside train, in 24-hour time."))+"</small>"+ut("unlock",GS(),!0)+"</div>")}function _p(i,e){let t=document.querySelectorAll(".drums output")[i];Wa[i]=(e+10)%10,t.textContent=Wa[i],t.animate([{opacity:.45,transform:"translateY(5px)"},{opacity:1,transform:"translateY(0)"}],{duration:160}),sn("click")}function Qu(i){ls(39,.52,.06),it("#feedback").textContent=i,it("#feedback").animate([{opacity:.25},{opacity:1}],{duration:500})}function Wg(){let i=mp==="cabinet";if(Wa.join("")!==(i?"0816":"1735"))return es=0,Qu(ge("\u9501\u7C27\u6CA1\u52A8\uFF0C\u518D\u67E5\u770B\u624B\u8BB0\u3002","\u9375\u304C\u52D5\u304B\u306A\u3044\u3002\u5BBF\u5E33\u3092\u78BA\u8A8D\u3057\u3088\u3046\u3002","Still locked. Check your journal."));mp="",sn("key"),Ls(64,71,76),i?(ie.open=ie.unlocked=!0,Ga(),sn("drawer")):(ie.ticket=!0,Pn(2,ge("\u672A\u4F7F\u7528\u7684\u53CC\u4EBA\u8F66\u7968","\u4E8C\u4EBA\u5206\u306E\u5207\u7B26","Two unused tickets"),ge("\u4E24\u5F20\u8F66\u7968\u5305\u5728\u4E00\u5F20\u6362\u73ED\u5355\u91CC\u3002\u6BCD\u4EB2\u65E9\u5C31\u8BF7\u597D\u4E86\u5047\uFF0C\u6253\u7B97\u966A\u6211\u53BB\u6D77\u8FB9\u3002\u90A3\u5929\u6211\u53EA\u56DE\u5934\u770B\u4E86\u4E00\u773C\uFF0C\u5C31\u4EE5\u4E3A\u5979\u6CA1\u6709\u6765\u3002","\u5207\u7B26\u3092\u5305\u3093\u3067\u3044\u305F\u306E\u306F\u52E4\u52D9\u4EA4\u4EE3\u306E\u5C4A\u3051\u3002\u6BCD\u306F\u4E00\u7DD2\u306B\u6D77\u3078\u884C\u304F\u305F\u3081\u306B\u4F11\u307F\u3092\u53D6\u3063\u3066\u3044\u305F\u3002\u3042\u306E\u65E5\u3001\u79C1\u306F\u4E00\u5EA6\u3057\u304B\u632F\u308A\u8FD4\u3089\u306A\u304B\u3063\u305F\u3002","The tickets are wrapped in a shift swap form. Mother had arranged to take the day off to come with me. I looked back just once before deciding she hadn\u2019t come."),"","08 / 16\u3000\u300017:35\u3000\u3000\xD7 2")),Vn()}function HS(){if(ie.day||!ie.call)return dn(ie.call?Hn()[2]:ge("\u706F\u82AF\u91CC\u4F20\u6765\u5F88\u8F7B\u7684\u7535\u8BDD\u94C3\u58F0\u3002","\u706F\u308A\u306E\u4E2D\u304B\u3089\u96FB\u8A71\u306E\u97F3\u304C\u3059\u308B\u3002","A faint phone rings inside the lamp."));gp=Sc,ie.motif=!0,Vn(),Nn(Zt()[8],'<div class="lampbox"><div id="model" class="lantern"></div><div class="beats">'+Array.from("0110",(i,e)=>'<i class="l'+e+'">'+(i==="0"?"\u25CF":"\u2501\u2501")+"</i>").join("")+"</div></div><p>"+ge("\u56DB\u6B21\u95EA\u5149\u4E4B\u95F4\uFF0C\u6211\u542C\u89C1\u6BCD\u4EB2\u6572\u7A97\u7684\u58F0\u97F3\u3002\u56DE\u5230 1986 \u5E74\uFF0C\u7528\u98CE\u94C3\u7B54\u590D\u3002","\u56DB\u3064\u306E\u5149\u3002\u6BCD\u304C\u7A93\u3092\u53E9\u304F\u97F3\u3060\u30021986\u5E74\u306E\u98A8\u9234\u3067\u5FDC\u3048\u3088\u3046\u3002","Four flashes. Mother used to tap that rhythm on the window. Answer with the bell in 1986.")+'</p><div class="row">'+ut("replay",ge("\u518D\u770B\u4E00\u6B21","\u3082\u3046\u4E00\u5EA6","Replay"))+ut("reply",ge("\u56DE\u5230 1986","1986\u5E74\u3078","Go to 1986"),!0)+"</div>"),In.detail("lamp")}function WS(){if(gp<0||!os()||!it(".lantern"))return;let i=Sc-gp,e=-1;for(let[t,n]of[0,.64,1.69,2.8].entries()){let s=it(".l"+t);i>=n&&!s.classList.contains("on")&&(s.classList.add("on"),ls(79+t*2,.5,.055)),i>=n&&i<n+(t===0||t===3?.3:.69)&&(e=t)}In.attack(e>=0?1:0)}function XS(){if(!ie.day||!ie.motif)return Ls(86,91),dn(ie.echo?Hn()[2]:ie.call?ge("\u5148\u8BB0\u4E0B\u96E8\u591C\u884C\u706F\u7684\u6697\u53F7\u3002","\u96E8\u306E\u591C\u306E\u5408\u56F3\u3092\u63A2\u3059\u3002","Find the lantern code in the rain."):ge("\u98CE\u94C3\u7EB8\u4E0A\u753B\u7740\u4E00\u76CF\u706F\u3002","\u77ED\u518A\u306B\u306F\u884C\u706F\u306E\u7D75\u3002","A lamp is drawn on the paper strip."));Mr="",Nn(Zt()[9],'<div class="chimes"><div id="model" class="furin"></div><output id="song">\u25C7\u3000\u25C7\u3000\u25C7\u3000\u25C7</output><div class="row">'+ut("short",ge("\u77ED\u97F3","\u77ED\u304F","Short"))+ut("long",ge("\u957F\u97F3","\u9577\u304F","Long"))+ut("clear","\u21BA")+'</div></div><p id="feedback">'+ge("\u7528\u98CE\u94C3\u91CD\u590D\u884C\u706F\u7684\u56DB\u6B21\u95EA\u5149\u3002","\u884C\u706F\u306E\u30EA\u30BA\u30E0\u3092\u56DB\u97F3\u3067\u3002","Repeat the lantern pattern in four notes.")+"</p>"+ut("recall",ge("\u56DE\u5FC6\u6697\u53F7","\u601D\u3044\u51FA\u3059","Recall rhythm"))),In.detail("bell")}function qS(i){if(i==="recall"){it("#feedback").textContent=op();return}if((Mr.length===4||i==="clear")&&(Mr=""),i!=="clear"){let e=i==="long";In.attack(e?1:.65),Mr+=e?"1":"0",ls(e?79:86,e?1.68:.45,.12)}if(it("#song").textContent=Mr.padEnd(4,"?").split("").map(e=>e==="1"?"\u2501":e==="0"?"\u25CF":"\u25C7").join("\u3000"),!(Mr.length<4)){if(Mr!=="0110")return Qu(ge("\u6CA1\u6709\u56DE\u97F3\u3002\u518D\u8BD5\u4E00\u6B21\u3002","\u8FD4\u4E8B\u304C\u306A\u3044\u3002\u3082\u3046\u4E00\u5EA6\u3002","No reply. Try again."));zS(),ie.echo=!0,Vn(),dn(ge("\u5EAD\u9662\u4F20\u6765\u6C34\u58F0\u3002","\u5EAD\u304B\u3089\u6C34\u306E\u97F3\u3002","Water trickles in the garden."))}}function YS(){return ie.day?ie.echo?ie.can?ie.watered?dn(Hn()[2]):(ie.watered=!0,ts.pour(),sn("pour"),dn(ge("\u6C34\u51B2\u5F00\u6D6E\u571F\uFF0C\u9732\u51FA\u4E00\u89D2\u9EC4\u94DC\u3002","\u571F\u304B\u3089\u771F\u936E\u306E\u7AEF\u304C\u306E\u305E\u3044\u305F\u3002","The water uncovers a glint of brass.")),Vn()):(ie.can=!0,Xa(4)):dn(Hn()[2]):ie.watered?(ie.key=!0,sn("key"),Xa(1)):dn(ge("\u5E72\u786C\u7684\u571F\u91CC\u5939\u7740\u4E00\u6BB5\u65E7\u7EA2\u7EF3\u3002","\u56FA\u3044\u571F\u306B\u53E4\u3044\u8D64\u3044\u7D10\u304C\u898B\u3048\u308B\u3002","A red cord is caught in the hardened soil."))}function ZS(){let i="";ie.tea&&!ie.extra&&(i+='<div class="books">'+[0,1,2].map(e=>ut("spine"+e,["\u6885","\u6953","\u83CA"][e]+"<small>"+ge(["\u6885\u82B1","\u7EA2\u67AB","\u79CB\u83CA"],["\u6885","\u6953","\u83CA"],["Plum","Maple","Mum"])[e]+"</small>")).join("")+"</div>"),ie.extra&&(i+=ut("bookmark",ge("\u67AB\u53F6\u4E66\u7B7E","\u6953\u306E\u681E","Bookmark"))),ie.key&&!ie.day&&(i+=ut("case",ie.ticket?ge("\u4E24\u5F20\u8F66\u7968","\u4E8C\u4EBA\u306E\u5207\u7B26","Tickets"):ge("\u9EC4\u94DC\u5C0F\u7BB1","\u5C0F\u7BB1","Lockbox"),!0)),Nn(Zt()[11],'<p id="feedback">'+(ie.extra?ge("\u4E66\u9875\u91CC\u7559\u7740\u4E00\u7247\u538B\u5E73\u7684\u67AB\u53F6\u3002","\u672C\u306E\u4E2D\u306B\u62BC\u3057\u8449\u3002","A pressed leaf marks the page."):ie.tea?ge("\u54EA\u672C\u4E66\u7684\u56FE\u6848\u548C\u8336\u76CF\u76F8\u540C\uFF1F","\u6E6F\u5451\u307F\u3068\u540C\u3058\u6A21\u69D8\u306E\u672C\u306F\uFF1F","Which book matches the cup?"):ge("\u51E0\u672C\u82B1\u6728\u56FE\u9274\u65C1\u653E\u7740\u5C0F\u7BB1\u5B50\u3002\u8336\u684C\u4E0A\u4F3C\u4E4E\u6709\u4E00\u5957\u914D\u5BF9\u7684\u74F7\u5668\u3002","\u690D\u7269\u56F3\u9451\u306E\u96A3\u306B\u5C0F\u7BB1\u3002\u5EA7\u5353\u306E\u8336\u5668\u3082\u6C17\u306B\u306A\u308B\u3002","A locked case sits beside three field guides. The china on the tea table looks familiar."))+'</p><div class="row">'+i+"</div>")}function JS(){if(!ie.day)return Pn(3,Zt()[10],ge("\u300C\u5EAD\u524D\u4E00\u6811\uFF0C\u82B1\u5F00\u4E24\u4E16\u3002\u300D\u7EB8\u80CC\u900F\u51FA\u4E00\u6392\u6A21\u7CCA\u7684\u6570\u5B57\u3002\u4E5F\u8BB8\u767D\u5929\u770B\u5F97\u6E05\u3002","\u300C\u5EAD\u306E\u6728\u306F\u4E8C\u3064\u306E\u6642\u3092\u751F\u304D\u308B\u300D\u88CF\u306E\u6570\u5B57\u306F\u663C\u306A\u3089\u8AAD\u3081\u305D\u3046\u3060\u3002","\u201COne tree lives in two times.\u201D Numbers show through the paper. Try daylight."));ie.train=!0,Vn(),Pn(2,ge("\u6302\u8F74\u540E\u7684\u65F6\u523B\u8868","\u639B\u8EF8\u306E\u88CF","Behind the scroll"),ge("\u6D77\u5CB8\u7EBF\u505C\u8FD0\u524D\u7684\u6700\u540E\u4E00\u4E2A\u590F\u5929\u3002\u6BCD\u4EB2\u5728\u672B\u73ED\u8F66\u65C1\u753B\u4E86\u4E24\u4E2A\u5C0F\u5C0F\u7684\u5706\u3002","\u5EC3\u7DDA\u524D\u306E\u6700\u5F8C\u306E\u590F\u3002\u6BCD\u306F\u7D42\u96FB\u306B\u4E38\u3092\u4E8C\u3064\u3064\u3051\u3066\u3044\u305F\u3002","The last summer before the coast line closed. Mother circled the final departure twice."),'<div class="times">09:10\u3000\u300013:40\u3000\u3000\u25CE 17:35</div>',"1986\u3000/\u3000SUMMER")}function Xg(i){if(!dp){if(i==="menu")return Nn("Room 404","<h3>"+ap()+"</h3><p>"+ge("\u5728\u4E24\u6247\u7A97\u4E4B\u95F4\u5207\u6362\u5E74\u4EE3\u3002\u70B9\u51FB\u53F3\u4E0B\u89D2\u524D\u5F80\u95E8\u5ECA\uFF0C\u6216\u70B9\u4E0B\u65B9\u7684\u76EE\u6807\u67E5\u770B\u63D0\u793A\u3002","\u4E8C\u3064\u306E\u7A93\u3067\u6642\u4EE3\u3092\u884C\u304D\u6765\u3002\u53F3\u4E0B\u3067\u7384\u95A2\u3078\u3002\u76EE\u6A19\u3092\u62BC\u3059\u3068\u30D2\u30F3\u30C8\u304C\u8AAD\u3081\u308B\u3002","Tap the other window to cross time. Go to the door at bottom right. Tap the objective for a hint.")+'</p><div class="row">'+ut("book",Zt()[3])+ut("again",ge("\u91CD\u65B0\u5165\u4F4F","\u6700\u521D\u304B\u3089","Restart"))+ut("close",ge("\u7EE7\u7EED","\u7D9A\u3051\u308B","Resume"),!0)+"</div>"+Tp());if(i==="again")return Nn("404","<p>"+ge("\u91CD\u65B0\u5F00\u59CB\u89E3\u8C1C\uFF1F\u5DF2\u8BFB\u7ED3\u5C40\u4F1A\u4FDD\u5B58\u5728\u624B\u8BB0\u4E2D\u3002","\u3084\u308A\u76F4\u3057\u307E\u3059\u304B\uFF1F\u8AAD\u3093\u3060\u7D50\u672B\u306F\u5BBF\u5E33\u306B\u6B8B\u308A\u307E\u3059\u3002","Start over? Unlocked endings will stay in your journal.")+"</p>"+ut("reset",ge("\u91CD\u65B0\u5F00\u59CB","\u3084\u308A\u76F4\u3059","Restart"),!0));if(i==="reset"){let{endings:e}=ie;return Object.assign(ie,Gg(),{endings:e}),yc(!1),Mc=!1,xp=-1,ts.restart(),Ga(),Vn()}if(i==="book")return sn("paper"),Bg();if(i==="secrets")return zg();if(i==="hint"){Mc=!Mc,Ha();return}if(i==="help")return up();if(i==="locate"){let[e,t]=Hn();Ga(),ie.day!==!!e&&pp(),yc(["door","tv","bell","shelf","tree"].includes(t)),Mc=!0,Ha();return}if(i==="turn"){yc(!ju),sn("paper"),Ha();return}if(i==="era")return pp();if(i.startsWith("piece"))return VS(+i.at(-1));if(i.startsWith("slot")){let e=sd()[+i.at(-1)];return e<0?up():Xa(e)}if(i==="photo")return Hg();if(i==="drawer")return ie.day?ie.photo?ie.unlocked?(sn("drawer"),ie.open=!ie.open,Vn()):Vg("cabinet"):dn(Hn()[2]):dn(ge("\u6728\u5934\u53D7\u6F6E\u4E86\uFF0C\u8BD5\u8BD5\u6674\u5929\u3002","\u6E7F\u6C17\u3067\u958B\u304B\u306A\u3044\u3002\u6674\u308C\u306E\u65E5\u306A\u3089\u3002","Swollen shut. Try the sunny afternoon."));if(i==="unlock")return Wg();if(i.startsWith("up")||i.startsWith("down")){let e=+i.at(-1);return es=0,_p(e,Wa[e]+(i.startsWith("up")?1:-1))}if(i==="take")return ie.open=!1,sn("drawer"),ie.letter?Vn():(ie.letter=!0,Xa(2));if(i==="tv")return ie.day?dn(ge("\u65F6\u949F\u505C\u4E86\uFF0C\u8FD9\u6B21\u64AD\u51FA\u8FD8\u8981\u7B49\u56DB\u5341\u5E74\u3002","\u653E\u9001\u306F\u56DB\u5341\u5E74\u5F8C\u3002","The broadcast is forty years away.")):ie.letter?In.open(i):dn(ge("\u53EA\u6709\u96EA\u82B1\u3002\u4FE1\u91CC\u4E5F\u8BB8\u6709\u9891\u9053\u3002","\u7802\u5D50\u3060\u3002\u624B\u7D19\u306B\u624B\u639B\u304B\u308A\u304C\u3042\u308B\u304B\u3082\u3002","Only static. The letter might mention a channel."));if(i==="phone")return ie.day?ie.signal?In.open(i):dn(Hn()[2]):(sn("bell"),dn(ge("\u7535\u8BDD\u7EBF\u5728 1986 \u5E74\u5C31\u65AD\u4E86\u3002","\u56DE\u7DDA\u306F1986\u5E74\u306B\u5207\u308C\u305F\u3002","The line went dead in 1986.")));if(["tv","phone"].includes(In.kind())&&it("#model"))return In.input(i);if(i==="lamp"||i==="replay")return HS();if(i==="reply")return In.release(),Ga(),yc(!0),pp();if(i==="bell")return XS();if(["recall","clear","short","long"].includes(i))return qS(i);if(i==="tree")return YS();if(i==="tea")return ie.tea=!0,Vn(),sn("pour"),Pn(6,Zt()[6],ge("\u8336\u559D\u5230\u6700\u540E\uFF0C\u676F\u5E95\u7684\u7EA2\u67AB\u624D\u663E\u51FA\u6765\u3002\u6211\u60F3\u8D77\u95E8\u5ECA\u7684\u4E66\u67B6\u4E0A\u6709\u4E00\u672C\u540C\u6837\u82B1\u7EB9\u7684\u4E66\u3002","\u98F2\u307F\u5E72\u3059\u3068\u7D05\u8449\u304C\u73FE\u308C\u305F\u3002\u7384\u95A2\u306E\u672C\u68DA\u306B\u3082\u540C\u3058\u6A21\u69D8\u304C\u3042\u3063\u305F\u3002","At the bottom of the cup, a red maple leaf. I\u2019ve seen that motif on a book by the door."));if(i==="shelf")return ZS();if(i==="case")return ie.train?ie.ticket?Pn(2,$S(),ge("\u4E24\u5F20\u540C\u4E00\u73ED\u8F66\u7684\u8F66\u7968\uFF0C\u8C01\u4E5F\u6CA1\u6709\u7528\u8FC7\u3002","\u4E00\u5EA6\u3082\u4F7F\u308F\u308C\u306A\u304B\u3063\u305F\u5207\u7B26\u304C\u4E8C\u679A\u3002","Two tickets for the same train. Neither was used."),"","1986\u300008\u300016\u3000\u300017:35"):Vg("ticket"):Qu(ge("\u7BB1\u5B50\u4E0A\u523B\u7740\u4E00\u8F86\u5217\u8F66\u3002\u767D\u5929\u53BB\u770B\u770B\u6302\u8F74\u3002","\u5217\u8ECA\u306E\u523B\u5370\u3002\u663C\u306E\u639B\u8EF8\u3092\u8ABF\u3079\u3088\u3046\u3002","A train engraving. Inspect the scroll in daylight."));if(i==="bookmark"||i.startsWith("spine"))return i==="spine0"||i==="spine2"?Qu(ge("\u82B1\u74E3\u548C\u53F6\u7247\u4E0D\u540C\u3002\u518D\u770B\u4E00\u6B21\u3002","\u82B1\u3067\u306F\u306A\u304F\u8449\u3092\u63A2\u305D\u3046\u3002","Look for a leaf, not a flower.")):(ie.extra=!0,sn("paper"),Vn(),Pn(7,Zt()[11],ge("\u300C\u7ED9\u4E0B\u4E00\u4F4D\u65C5\u5BA2\u3002\u8981\u662F\u6709\u53E5\u96BE\u5F00\u53E3\u7684\u8BDD\uFF0C\u8BF7\u66FF\u6211\u628A\u5B83\u7559\u5728\u8FD9\u672C\u4E66\u91CC\u3002\u300D\u67AB\u53F6\u4E0B\u9762\u662F\u6BCD\u4EB2\u7684\u7B14\u8FF9\u3002","\u300C\u6B21\u306E\u65C5\u4EBA\u3078\u3002\u8A00\u3044\u306B\u304F\u3044\u8A00\u8449\u306F\u3053\u3053\u306B\u7F6E\u3044\u3066\u304F\u3060\u3055\u3044\u300D\u6953\u306E\u4E0B\u306B\u6BCD\u306E\u5B57\u3002","Under the leaf I find Mother\u2019s handwriting. \u201CTo the next guest. If the words won\u2019t come, leave them here.\u201D")));if(i==="scroll")return JS();if(i==="door"){if(!ie.key||ie.day)return dn(ie.key?ge("\u56DB\u5341\u5E74\u540E\u7684\u95E8\u624D\u4F1A\u5F00\u3002","\u56DB\u5341\u5E74\u5F8C\u306E\u6249\u3092\u3002","Open the door in 2026."):Hn()[2]);if(os())return hp();yc(!0),dp=!0,sn("door"),ts.passageway.show(()=>{dp=!1,hp()});return}if(i.startsWith("read"))return cp(+i.at(-1));if(i.startsWith("end")){let e=+i.at(-1);return!ie.key||e===3&&!ie.extra||e===4&&!ie.ticket?void 0:(ie.decided=e,ie.endings[e-1]=!0,Vn(),Ls(59,62,66,71,74),cp(e))}}}function $S(){return ge("\u53CC\u4EBA\u7968","\u4E8C\u4EBA\u5206\u306E\u5207\u7B26","Two tickets")}function KS(i){if(!os()){!i.repeat&&i.key.toLowerCase()==="t"&&Xg("era");return}it(".drums")?(/^[0-9]$/.test(i.key)&&(i.preventDefault(),_p(es,+i.key),es=(es+1)%4),i.key==="Backspace"&&(es=(es+3)%4,_p(es,0)),i.key==="Enter"&&!i.repeat&&(i.preventDefault(),Wg())):it("#dialed")&&(/^[0-9]$/.test(i.key)&&(i.preventDefault(),In.input("key"+i.key)),i.key==="Backspace"&&In.input("del"),i.key==="Enter"&&!i.repeat&&(i.preventDefault(),In.input("call")))}function qg(i){if(requestAnimationFrame(qg),document.hidden)return;let e=Math.min(.095,(i-(fp||i))*.001);if(e<.014&&fp)return;fp=i,Sc+=e;let t=ts.render(i,e,os());Ku.update(Sc,t,ie.sound),In.render(Sc,e),WS()}wp(Gg(),()=>{ie.revision||((ie.can||ie.watered||ie.key)&&(ie.echo=ie.motif=!0),(ie.unlocked||ie.letter)&&(ie.photo=!0),ie.decided&&(ie.endings[ie.decided-1]=!0),ie.revision=1),ts=Ig(),Ha(),Ap(Xg,Ha),it("#pop").addEventListener("close",()=>{os()||(In.release(),ts.passageway.hide())}),addEventListener("resize",()=>{ts.rect(),In.resize()}),addEventListener("keydown",KS),addEventListener("pointerdown",Ku.unlock),addEventListener("keydown",Ku.unlock),requestAnimationFrame(qg)});})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
