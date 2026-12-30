// Copie du jeu Apes Strong Together (outils-base.js).
// Petits outils communs : hasard reproductible, bruit, constructeur de formes, matières.
{
const T=THREE;
const alea=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const hash=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;};
const lisse=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
const mix=(a,b,k)=>a+(b-a)*k;
const bruit=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=lisse(0,1,x-i),v=lisse(0,1,y-j);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v);};
const fbm=(x,y,n=4)=>{let s=0,a=.5,t=0;for(let i=0;i<n;i++){s+=a*bruit(x,y);t+=a;a*=.5;x=x*2.03+17.1;y=y*2.03+9.7;}return s/t;};

// Accumule des triangles puis en fait une géométrie Three.js
class Forme{
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[];}
  pt(x,y,z,nx,ny,nz,u,v,c){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.u.push(u,v);this.c.push(c.r,c.g,c.b);return this.p.length/3-1;}
  tube(pts,ray,cotes,c1,c2=c1){
    const V=pts.map(p=>new T.Vector3(...p)), D=V.at(-1).clone().sub(V[0]).normalize(), ref=Math.abs(D.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0), base=this.p.length/3, c=new T.Color();
    V.forEach((p,k)=>{const t=(V[k+1]||p).clone().sub(V[k-1]||p).normalize(),a=ref.clone().cross(t).normalize(),b=t.clone().cross(a);c.copy(c1).lerp(c2,k/(V.length-1));
      for(let j=0;j<=cotes;j++){const w=j/cotes*Math.PI*2,n=a.clone().multiplyScalar(Math.cos(w)).addScaledVector(b,Math.sin(w));this.pt(p.x+n.x*ray[k],p.y+n.y*ray[k],p.z+n.z*ray[k],n.x,n.y,n.z,j/cotes*2,k*.8,c);}});
    for(let k=0;k<V.length-1;k++)for(let j=0;j<cotes;j++){const a=base+k*(cotes+1)+j,b=a+cotes+1;this.i.push(a,b,a+1,b,b+1,a+1);}
    return this;
  }
  ajoute(geo,c,m){ // copie une géométrie toute faite
    const g=geo.index?geo:geo.clone(), P=g.attributes.position,N=g.attributes.normal,b=this.p.length/3,v=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3().getNormalMatrix(m);
    for(let k=0;k<P.count;k++){v.fromBufferAttribute(P,k).applyMatrix4(m);n.fromBufferAttribute(N,k).applyMatrix3(nm).normalize();this.pt(v.x,v.y,v.z,n.x,n.y,n.z,.25,.5,c);}
    if(g.index)for(const k of g.index.array)this.i.push(b+k);else for(let k=0;k<P.count;k++)this.i.push(b+k);
    return this;
  }
  fin(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return g;}
}

// Valeurs partagées avec les matières : temps, position du singe
const U={uT:{value:0},uJ:{value:new T.Vector3()},uCoupe:{value:1},uFps:{value:0},uHor:{value:new T.Color()},uTeinte:{value:new T.Vector4(1,1,1,0)}};
// Ajoute à une matière : le vent, et la transparence de ce qui cache le singe
const habille=(m,{vent='',eau=false,feuille=false}={})=>{
  m.onBeforeCompile=s=>{ Object.assign(s.uniforms,U);
    s.vertexShader='uniform float uT;uniform vec3 uJ;varying vec3 vMonde;\n'+s.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 ip=vec3(0.);\n#ifdef USE_INSTANCING\nip=instanceMatrix[3].xyz;\n#endif\n'+vent)
      .replace('#include <project_vertex>','#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvMonde=(modelMatrix*wq).xyz;');
    s.fragmentShader='uniform float uT;uniform vec3 uJ;uniform vec3 uHor;uniform float uCoupe;uniform float uFps;varying vec3 vMonde;\n'+s.fragmentShader;
    if(eau) s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
      vec2 q=vMonde.xz; float ex=cos(q.x*1.1+uT*1.2)*.05+cos(q.x*2.3+q.y*1.7-uT*1.7)*.05+cos(q.x*5.1-q.y*3.3+uT*2.4)*.035, ez=cos(q.y*1.3-uT)*.05+cos(q.y*2.6-q.x*1.2+uT*1.4)*.05+cos(q.y*4.7+q.x*3.9-uT*2.1)*.035;
      normal=normalize((viewMatrix*vec4(ex,1.,ez,0.)).xyz);`)
      .replace('#include <emissivemap_fragment>','float fr=pow(1.-max(dot(normalize(vViewPosition),normal),0.),3.); totalEmissiveRadiance+=uHor*fr*.8; diffuseColor.a=mix(.72,.97,fr);');
    else s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);')
      .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      { vec3 ab=uJ-cameraPosition; float L=length(ab), t=dot(vMonde-cameraPosition,ab)/L, d=length(vMonde-cameraPosition-ab/L*t);
        float f=t<L-.6?1.-smoothstep(.55,1.5,d):0.; f=max(f,1.-smoothstep(1.2,2.9,distance(vMonde,cameraPosition)));
        f=mix(f,${feuille?'1.-smoothstep(.35,1.3,distance(vMonde,cameraPosition))':'0.'},uFps);
        if(f*uCoupe>fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard; }`);
  };
  const avant=m.onBeforeCompile;if(feuille)m.onBeforeCompile=s=>{avant(s);s.fragmentShader='uniform vec4 uTeinte;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,uTeinte.rgb*min(1.,dot(diffuseColor.rgb,vec3(.4,.55,.05))*(2.6+uTeinte.a)+.06+.22*uTeinte.a*uTeinte.b),uTeinte.a);');}; // couleur du feuillage, selon la carte
  m.customProgramCacheKey=()=>vent+eau+feuille; return m;
};
window.Base={alea,hash,lisse,mix,bruit,fbm,Forme,U,habille};
}
