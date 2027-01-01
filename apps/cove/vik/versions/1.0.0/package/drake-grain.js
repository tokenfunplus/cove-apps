import { DoubleSide, MeshStandardMaterial } from './three.js';

// Project small, irregular horn scales in rest space. A chipped edge
// catches light on one side of the groove and occludes the opposite lip.
export const grain = `
  varying vec3 localBone;
  vec2 hashD(vec2 uv){
    vec3 p=fract(uv.xyx*vec3(.1031,.1030,.0973));
    p+=dot(p,p.yzx+33.33);
    return fract((p.xx+p.yz)*p.zy);
  }
  float hornNoise(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hashD(i).x,hashD(i+vec2(1.,0.)).x,f.x),
       mix(hashD(i+vec2(0.,1.)).x,hashD(i+vec2(1.)).x,f.x),f.y);
  }
  vec3 erosion(vec3 pt){
    vec2 st=vec2(pt.z+.19*pt.x,.832*abs(pt.x)-.93*pt.y);
    st*=vec2(6.1,8.7);
    float detail=1.-smoothstep(.22,.82,length(fwidth(st)));
    float patches=hornNoise(st*.59+pt.y);
    float grainFine=hornNoise(st*5.7);
    vec2 cell=st+vec2(.21*patches+.113*grainFine,.23*sin(st.x*.475)+.28*patches);
    vec2 here=floor(cell),frac=fract(cell);
    float a=9.,b=9.,shade=0.;
    for(int y=-1;y<=1;y++){
      for(int x=-1;x<=1;x++){
        vec2 q=vec2(float(x),float(y)),r=hashD(here+q);
        vec2 diff=q-frac+.145+.71*r;
        float dist=dot(diff,diff);
        if(dist<a){b=a; a=dist;shade=r.x;}else b=min(b,dist);
      }
    }
    float edge=sqrt(b)-sqrt(a);
    float pocket=1.-smoothstep(.028,.164,edge);
    float gloss=smoothstep(.049,.228,edge)*(1.-smoothstep(.228,.6,edge));
    float rough=(shade-.5)*.55+(grainFine-.5)*.43;
    float face=(rough+gloss*.19-pocket*.59)*detail;
    return vec3(face,.59+.85*patches,detail*(.18*rough+.18*gloss-.55*pocket));
  }
`;

const bone = new MeshStandardMaterial({
  vertexColors: true,
  side: DoubleSide,
  roughness: 0.614,
  metalness: 0.104,
});
bone.onBeforeCompile = (shader) => {
  shader.vertexShader =
    'varying vec3 localBone;\n' +
    shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlocalBone=position;');
  shader.fragmentShader =
    grain +
    shader.fragmentShader
      .replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec3 chip=erosion(localBone);
      diffuseColor.rgb*=max(.124,.85+.77*chip.x)*chip.y;
      diffuseColor.rgb+=max(0.,chip.z)*vec3(.073,.032,.015);
    `,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `
      #include <normal_fragment_maps>
      vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
      vec3 pu=cross(dv,normal),pv=cross(normal,du);
      float jac=dot(du,pu);
      float heightDetail=chip.z*.0175;
      vec3 slope=dFdx(heightDetail)*pu+dFdy(heightDetail)*pv;
      normal=normalize(normal-sign(jac)*slope/max(.000001,abs(jac)));
    `,
      )
      .replace(
        '#include <opaque_fragment>',
        `
      float edge=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
      outgoingLight+=vec3(.124,.077,.042)*edge*max(.12,chip.y+chip.x);
      #include <opaque_fragment>
    `,
      );
};
export function keratin(mesh) {
  mesh.material = bone;
}
