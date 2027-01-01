// L'image : vent, ombres de nuages, herbe, ciel, flammes, fumée, et le traitement final (ombres de contact, halos lumineux, couleurs).
const HORLOGE={value:0},NUAGES={value:.26},CONTOUR={value:new THREE.Color(0xffffff)};
// ---------- vent, ombres de nuages et lisere de lumière, ajoutés aux matières du décor
function vivant(m,{vent=false,lisere=true,brin=false,reel=false}={}){m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uTemps:HORLOGE,uNuages:NUAGES,uContour:CONTOUR},reel?PILE:{uMiroir:PILE.uMiroir});
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
uniform float uTemps; varying vec3 vMonde; ${vent?'attribute float vent;':''} ${reel?'attribute float sorte;varying float vSorte;varying vec3 vPL,vNL;':''}`).replace('#include <project_vertex>',`vec4 mondeP=vec4(transformed,1.);
#ifdef USE_INSTANCING
mondeP=instanceMatrix*mondeP;
#endif
vMonde=(modelMatrix*mondeP).xyz; ${reel?'vSorte=sorte;vPL=position;vNL=normal;':''}
${vent||brin?`float souffle=${brin?'position.y*.4':'vent'};transformed.x+=souffle*(sin(uTemps*1.7+vMonde.x*.35+vMonde.z*.2)+.4*sin(uTemps*4.1+vMonde.z*1.3+vMonde.y));transformed.z+=souffle*.5*sin(uTemps*1.3+vMonde.x*.5);`:''}
#include <project_vertex>`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform float uTemps,uNuages,uMiroir; uniform vec3 uContour; varying vec3 vMonde;
float nappe(vec2 p){return sin(p.x+1.3*sin(p.y*.7))*.5+sin(p.y*1.1+1.7*sin(p.x*.6+1.))*.5;}
${reel?`precision highp sampler2DArray;uniform sampler2DArray uCouleurs,uReliefs;uniform sampler2D tReflet;uniform vec2 uEcran;uniform float uReflet,uHumide;varying float vSorte;varying vec3 vPL,vNL;
float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.85);} float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
const float PASM[18]=float[18](${PAS_MATIERE.map(v=>v.toFixed(2)).join()});
vec2 plat(vec3 p,int ax,vec3 n,float pente){return ax==1?vec2(p.x,-p.z):ax==0?vec2(-p.z*sign(n.x),p.y/pente):vec2(p.x*sign(n.z),p.y/pente);}`:''}`).replace('#include <opaque_fragment>',`vec2 mn=vMonde.xz*.05+vec2(uTemps*.07,uTemps*.03);outgoingLight*=1.-uNuages*smoothstep(.05,.75,nappe(mn)+.3*nappe(mn*2.7+4.));
${lisere?`vec3 nMonde=inverseTransformDirection(normal,viewMatrix);float bord=1.-saturate(dot(normal,normalize(vViewPosition)));outgoingLight+=(diffuseColor.rgb*.6+.05)*uContour*pow(bord,3.)*(1.-abs(nMonde.y))*.28;`:''}
${reel?`if(uReflet>0.&&sol>.5){vec2 q=gl_FragCoord.xy/uEcran;q.y=1.-q.y;vec3 dn=normal-nonPerturbedNormal;float fr=.05+.95*pow(1.-saturate(dot(nonPerturbedNormal,normalize(vViewPosition))),4.);vec3 net=texture2D(tReflet,clamp(q+dn.xy*.03,.002,.998)).rgb,flou=vec3(0.);float w=0.;for(int i=0;i<7;i++){float k=float(i)-3.,e=exp(-k*k*.16);flou+=e*min(texture2D(tReflet,clamp(q+vec2(dn.x*.08+k*.0015,k*.014+dn.y*.1),.002,.998)).rgb,vec3(5.));w+=e;}outgoingLight+=net*min(1.,fr*1.7)*flaque+flou/w*min(1.,fr*1.5)*(1.-flaque)*mouille*.75;}`:''}
#include <opaque_fragment>`);
  if(reel)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
if(uMiroir>.5&&vMonde.y<.3)discard;
int so=int(vSorte+.5);vec3 nl=normalize(vNL),an=abs(nl);int ax=an.y>max(an.x,an.z)&&!(so==5&&an.y<.96)?1:an.x>an.z?0:2;float pente=max(.25,sqrt(max(0.,1.-nl.y*nl.y)));vec4 relief=vec4(.5,.5,1.,1.);float flaque=0.,mouille=0.,sol=so==1||so==2||so==14?step(.9,nl.y)*step(vMonde.y,.3):0.;
if(so>0&&so<16){float e=1./PASM[so];vec2 uvm=plat(vPL,ax,nl,pente)*e,gx=plat(dFdx(vPL),ax,nl,pente)*e,gy=plat(dFdy(vPL),ax,nl,pente)*e;vec3 im=textureGrad(uCouleurs,vec3(uvm,float(so-1)),gx,gy).rgb*4.5;relief=textureGrad(uReliefs,vec3(uvm,float(so-1)),gx,gy);
 if(so==8||so==9||so==1)im*=.82+.36*bruit(vMonde.xz*.23);diffuseColor.rgb*=mix(vec3(1.),im,.88);
 if(sol>.5){float creux=bruit(vMonde.xz*.42+3.)*.65+bruit(vMonde.xz*1.3)*.35;mouille=smoothstep(.95-uHumide*.9,1.2-uHumide*.8,creux+.25);flaque=smoothstep(.0,.05,creux-(.92-uHumide*.34));diffuseColor.rgb*=mix(1.,.62,max(mouille*.8,flaque));}}`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
if(so>0&&so<16)roughnessFactor=clamp(relief.b*1.05,.2,1.);else if(so==16)roughnessFactor=.07;else if(so==17)roughnessFactor=.25;roughnessFactor=mix(mix(roughnessFactor,roughnessFactor*.6,mouille),.06,flaque);`)
   .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
if(so==16)metalnessFactor=.55;`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
if(so>0&&so<16){vec3 tl=ax==1?vec3(1.,0.,0.):ax==0?vec3(0.,0.,-sign(nl.x)):vec3(sign(nl.z),0.,0.),bl=ax==1?vec3(0.,0.,-1.):normalize(vec3(0.,1.,0.)-nl*nl.y);vec2 r=(relief.xy*2.-1.)*(1.-flaque);mat3 nm=mat3(vNM0,vNM1,vNM2);normal=normalize(normal+normalize(nm*tl)*r.x*1.15+normalize(nm*bl)*r.y*1.15);}`).replace('varying float vSorte;','varying float vSorte;varying vec3 vNM0,vNM1,vNM2;');
  if(reel)s.vertexShader=s.vertexShader.replace('varying float vSorte;','varying float vSorte;varying vec3 vNM0,vNM1,vNM2;').replace('vSorte=sorte;','vSorte=sorte;{mat3 nmv=normalMatrix;\n#ifdef USE_INSTANCING\nnmv=normalMatrix*mat3(instanceMatrix);\n#endif\nvNM0=nmv[0];vNM1=nmv[1];vNM2=nmv[2];}');
  if(brin)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};m.customProgramCacheKey=()=>'vivant'+vent+lisere+brin+reel;return m}
vivant(MAT.mat,{vent:true,reel:true});
// ---------- feuillage : bouquets de vraies feuilles photographiées, posés en boule, éclairés comme un volume
MAT.feuillage=vivant(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,alphaTest:.5}),{vent:true,lisere:false,brin:false});MAT.feuillage.plat=true;
{const o=MAT.feuillage.onBeforeCompile;MAT.feuillage.onBeforeCompile=s=>{o(s);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};MAT.feuillage.customProgramCacheKey=()=>'feuillage'}
function bouquets(B){const p=[],n=[],c=[],u=[],w=[],C=new THREE.Color(),q=new THREE.Quaternion(),E=new THREE.Euler(),a=new V3();let g=Math.abs(B[0][1]*131+B[0][3]*17|0)+3;const h=()=>(g=(g*16807)%2147483647)/2147483647;
  for(const[col,x,y,z,sx,sy,sz]of B){const r=Math.cbrt(sx*sy*sz),N=Math.round(Math.min(54,10+r*26)),t=Math.min(1.25,.34+r*.52);C.setHex(col);for(let i=0;i<N;i++){const v=1-2*(i+.5)/N,an=i*2.39996+h()*.5,ra=Math.sqrt(1-v*v),d=.55+.38*h(),nx=Math.cos(an)*ra,nz=Math.sin(an)*ra,X=x+nx*sx*d,Y=y+v*sy*d,Z=z+nz*sz*d;q.setFromEuler(E.set((h()-.5)*2.2-v*.6,h()*6.28,(h()-.5)*2));const cu=(i%2)*.5,cv=(h()<.5?0:.5),l=(.55+.45*d)*(.72+.4*(v*.5+.5))*(.85+.3*h())*3.5,ven=Math.min(.12,.02*Y);
    const P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([e,f])=>a.set(e*t*.62,f*t*.62,0).applyQuaternion(q).toArray());for(const k of[0,1,2,0,2,3]){const o=P[k];p.push(X+o[0],Y+o[1],Z+o[2]);const mx=nx+o[0]*.35,my=v+.35+o[1]*.35,mz=nz+o[2]*.35,m=Math.hypot(mx,my,mz)||1;n.push(mx/m,my/m,mz/m);c.push(C.r*l,C.g*l,C.b*l);u.push(cu+(k==1||k==2?.49:.01),cv+(k>1?.49:.01));w.push(ven)}}}
  const G=new THREE.BufferGeometry();for(const[k,A,s]of[['position',p,3],['normal',n,3],['color',c,3],['uv',u,2],['vent',w,1]])G.setAttribute(k,new THREE.Float32BufferAttribute(A,s));const o=new THREE.Mesh(G,MAT.feuillage);o.castShadow=o.receiveShadow=true;return o}
// ---------- herbe et fleurs (premier jet de gpt-oss-20b, corrigé)
const graineFixe=g=>()=>{g=Math.imul(g^g>>>15,0x2c1b3c6d)+0x6D2B79F5|0;return((g^g>>>13)>>>0)/4294967296};
function geoTouffe(hasard){const p=[],n=[],c=[];for(let i=0;i<7;i++){const r=hasard()*.2,a=hasard()*Math.PI*2,x=r*Math.cos(a),z=r*Math.sin(a),dx=-Math.sin(a)*.045,dz=Math.cos(a)*.045,h=.28+hasard()*.22,b=hasard()*Math.PI*2,q=hasard()*.12;p.push(x+dx,0,z+dz,x-dx,0,z-dz,x+Math.cos(b)*q,h,z+Math.sin(b)*q);for(let j=0;j<3;j++)n.push(0,1,0);c.push(.66,.68,.66,.66,.68,.66,1.35,1.35,1.15)}
  const g=new THREE.BufferGeometry();for(const[k,a]of[['position',p],['normal',n],['color',c]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,3));return g}
PRIM.touffe=geoTouffe(graineFixe(5));PRIM.petale=new THREE.IcosahedronGeometry(1,0);
MAT.herbe=vivant(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),{lisere:false,brin:true});
// Une pelouse : liste de points [x,y,z,taille], couleur de base un peu variée
function pelouse(points,couleur,hasard=Math.random){const m=new THREE.InstancedMesh(PRIM.touffe,MAT.herbe,points.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),c=new THREE.Color();points.forEach(([x,y,z,k],i)=>{m.setMatrixAt(i,M.compose(new V3(x,y,z),q.setFromEuler(e.set(0,hasard()*6.28,0)),new V3(k,k*(.8+hasard()*.5),k)));m.setColorAt(i,c.setHex(couleur).offsetHSL((hasard()-.5)*.035,0,(hasard()-.5)*.07))});m.receiveShadow=true;m.layers.set(1);m.computeBoundingSphere();return m}
function dessineFleur(L,couleur,x,y,z,k,tour){L.add('rondf',0x4f9a4a,x,y+.25*k,z,{s:[.03*k,.5*k,.03*k]});for(const s of[-1,1])L.add('petale',0x5fae52,x+s*.1*k,y+.17*k,z,{s:[.11*k,.03*k,.05*k],rz:s*.5});
  for(let i=0;i<5;i++){const a=tour+i*Math.PI*.4;L.add('petale',couleur,x+Math.cos(a)*.14*k,y+.52*k,z+Math.sin(a)*.14*k,{s:[.12*k,.045*k,.09*k],ry:-a,rz:.25})}L.add('petale',couleur===0xffd23f?0xffffff:0xffd23f,x,y+.55*k,z,{s:.08*k})}
// ---------- ciel : dégradé, lueur d'horizon le jour, lune et étoiles la nuit (premier jet de gpt-oss-20b, corrigé)
const dome=new THREE.Mesh(new THREE.SphereGeometry(380,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{uBas:{value:new THREE.Color()},uHaut:{value:new THREE.Color()},uSoleil:{value:new THREE.Color()},uNuit:{value:0},uPhoto:{value:0},tCiel:{value:null},uSolBas:{value:new THREE.Color()},uTemps:HORLOGE},
  vertexShader:'varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 vDir;uniform vec3 uBas,uHaut,uSoleil;uniform float uNuit,uTemps,uPhoto;uniform sampler2D tCiel;uniform vec3 uSolBas;
vec2 alea2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
void main(){vec3 d=normalize(vDir);vec3 c=mix(uBas,uHaut,pow(clamp(d.y*1.5,0.,1.),.7));
 float cote=max(0.,dot(normalize(vec3(d.x,0.,d.z)+1e-5),normalize(vec3(-.7,0.,-.7))));
 if(uPhoto>.5){float e=asin(clamp(d.y,-1.,1.))/1.5708;vec2 q=vec2(atan(d.x,-d.z)/6.28318+.33,clamp(e*1.45+.01,.006,.995));c=textureGrad(tCiel,q,vec2(.0003,0.),vec2(0.,.0008)).rgb*1.5;c=mix(c,uBas*1.05,smoothstep(.12,-.01,e)*.65);if(uPhoto>1.5&&d.y<0.)c=mix(c,uSolBas,smoothstep(0.,-.06,d.y));}
 else if(uNuit<.5)c+=uSoleil*.2*pow(cote,3.)*exp(-max(d.y,0.)*5.);
 else{float l=dot(d,normalize(vec3(.06,.27,-.95)));float disque=smoothstep(.9975,.998,l);c=mix(c,vec3(1.5,1.4,1.2),disque);c+=vec3(.55,.45,.6)*(pow(max(l,0.),180.)*.5+pow(max(l,0.),14.)*.16);
  vec2 g=vec2(atan(d.x,-d.z)*26.,d.y*34.),n=floor(g),r=alea2(n);float s=length(g-n-.2-.6*r);float e=step(.62,alea2(n+7.).x)*smoothstep(.09,.02,s);c+=e*(1.-disque)*(.55+.45*sin(uTemps*2.+r.x*40.))*smoothstep(.04,.2,d.y)*vec3(1.1,1.05,1.3);}
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`}));dome.renderOrder=-9;dome.frustumCulled=false;
function peindreCiel(Z){const u=dome.material.uniforms;u.uBas.value.set(Z.ciel);u.uHaut.value.set(Z.haut);u.uSoleil.value.set(Z.soleil[0]);u.uNuit.value=Z.nuit?1:0;u.tCiel.value=Reel.ciels[Z.id]??null;u.uPhoto.value=Reel.ciels[Z.id]?1:0;u.uSolBas.value.set(Z.trottoir).multiplyScalar(.5);NUAGES.value=Z.nuit?0:.2;CONTOUR.value.set(Z.nuit?0xa9b8ff:0xfff2dc);MAT.lum.color.setScalar(Z.nuit?1.5:1);for(const k of['brillant','vitre','or'])MAT[k].envMapIntensity=Z.nuit?1.3:1.1}
// Lumière d'ambiance et reflets, tirés du ciel de la ville, avec un soleil fort
const AMBIANCES={};function ambiance(rendu,Z){if(AMBIANCES[Z.id])return AMBIANCES[Z.id];const s=new THREE.Scene(),d=dome.clone(),u=dome.material.uniforms,av=u.uPhoto.value;if(av)u.uPhoto.value=2;d.scale.setScalar(.1);d.position.set(0,0,0);const so=new THREE.Mesh(new THREE.SphereGeometry(2.6,12,8),new THREE.MeshBasicMaterial({color:new THREE.Color(Z.soleil[0]).multiplyScalar(Z.nuit?3:22)}));so.position.set(-14,26,13);s.add(d,so);const g=new THREE.PMREMGenerator(rendu);AMBIANCES[Z.id]=g.fromScene(s,.01,.1,100).texture;g.dispose();u.uPhoto.value=av;return AMBIANCES[Z.id]}
// ---------- flammes : la pointe danse, la couleur dépasse le blanc pour donner un halo
const mFlamme=new THREE.MeshBasicMaterial({vertexColors:true,fog:false}),mAura=new THREE.MeshBasicMaterial({color:0xff5a14,transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
for(const[m,force]of[[mFlamme,1.3],[mAura,1]]){m.onBeforeCompile=s=>{s.uniforms.uTemps=HORLOGE;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uTemps;').replace('#include <begin_vertex>',`#include <begin_vertex>
float ph=modelMatrix[3].x*2.3+modelMatrix[3].y*1.7,hf=max(0.,position.y-.75);transformed.x+=hf*(.2*sin(position.y*3.2-uTemps*8.+ph)+.1*sin(position.y*6.-uTemps*13.+ph*2.));transformed.z+=hf*.1*cos(position.y*4.-uTemps*9.+ph);transformed.y+=hf*.16*sin(uTemps*11.+ph);`);
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`outgoingLight*=${force.toFixed(2)};\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'flamme'+force}
// ---------- fumée : bouffées peintes, toujours face à la caméra (premier jet de gpt-oss-20b, corrigé)
function dessineFumee(n,hasard){const t=document.createElement('canvas');t.width=t.height=n;const c=t.getContext('2d');for(let i=0;i<16;i++){const a=hasard()*6.283,d=hasard()*n*.22,r=n*(.13+hasard()*.11),x=n/2+Math.cos(a)*d,y=n/2+Math.sin(a)*d,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.6,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
  c.globalCompositeOperation='source-atop';const v=c.createLinearGradient(0,n*.2,0,n*.85);v.addColorStop(0,'rgba(50,50,90,0)');v.addColorStop(1,'rgba(50,50,90,.45)');c.fillStyle=v;c.fillRect(0,0,n,n);return t}
const imageFumee=new THREE.CanvasTexture(dessineFumee(256,graineFixe(11)));imageFumee.colorSpace=THREE.SRGBColorSpace;
// ---------- traitement final. qualite 2 : tout ; 1 : sans ombres de contact ; 0 : image directe
function creerImage(rendu){const camR=new THREE.PerspectiveCamera();let qualite=2,L=0,H=0,miroir=null,cible=null,ao=null,ao2=null,etages=[];const plan=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),sc=new THREE.Scene(),oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);plan.frustumCulled=false;sc.add(plan);
  const passe=(uniforms,fragmentShader,plus={})=>new THREE.ShaderMaterial({uniforms,fragmentShader:'varying vec2 vUv;\n'+fragmentShader,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',depthTest:false,depthWrite:false,toneMapped:false,...plus}),T=()=>({value:null}),V2=()=>({value:new THREE.Vector2()}),M=()=>({value:new THREE.Matrix4()});
  const LIRE='uniform sampler2D tProf;uniform mat4 uInv;vec3 lieu(vec2 u){vec4 p=uInv*vec4(vec3(u,texture2D(tProf,u).x)*2.-1.,1.);return p.xyz/p.w;}\n';
  const mAO=passe({tProf:T(),uInv:M(),uProj:M()},LIRE+`uniform mat4 uProj;
void main(){if(texture2D(tProf,vUv).x>=.9999){gl_FragColor=vec4(1.);return;}vec3 p=lieu(vUv),n=normalize(cross(dFdx(p),dFdy(p)));float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283,o=0.,biais=.04-.006*p.z;
 for(int i=0;i<12;i++){float k=(float(i)+.5)/12.,an=a+float(i)*2.39996;vec3 dir=vec3(cos(an)*sqrt(1.-k*k),sin(an)*sqrt(1.-k*k),k);vec3 t=normalize(abs(n.y)<.9?cross(n,vec3(0.,1.,0.)):cross(n,vec3(1.,0.,0.))),b=cross(n,t);vec3 q=p+n*biais+(t*dir.x+b*dir.y+n*dir.z)*1.5*(.15+.85*k*k);
  vec4 e=uProj*vec4(q,1.);vec2 u=e.xy/e.w*.5+.5;float z=lieu(u).z;o+=smoothstep(0.,.08,z-q.z-biais)*smoothstep(0.,1.,1.5/max(.001,abs(p.z-z)));}
 gl_FragColor=vec4(vec3(1.-o/12.*smoothstep(110.,45.,-p.z)),1.);}`);
  const mFlou=passe({tAO:T(),tProf:T(),uInv:M(),uPas:V2()},LIRE+`uniform sampler2D tAO;uniform vec2 uPas;void main(){float z=lieu(vUv).z,s=0.,w=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec2 u=vUv+vec2(float(i),float(j))*uPas;float k=exp(-abs(lieu(u).z-z)*2.)+1e-4;s+=texture2D(tAO,u).x*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}`);
  const mBas=passe({t:T(),uPas:V2(),uSeuil:{value:0}},`uniform sampler2D t;uniform vec2 uPas;uniform float uSeuil;vec3 l(vec2 o){vec3 c=min(texture2D(t,vUv+o*uPas).rgb,vec3(6.));if(uSeuil>0.){float m=max(c.r,max(c.g,c.b));c*=smoothstep(uSeuil,uSeuil+.6,m);}return c;}void main(){gl_FragColor=vec4((l(vec2(-1.))+l(vec2(1.,-1.))+l(vec2(-1.,1.))+l(vec2(1.)))*.15+l(vec2(0.))*.4,1.);}`);
  const mHaut=passe({t:T(),uPas:V2()},`uniform sampler2D t;uniform vec2 uPas;void main(){vec3 c=texture2D(t,vUv).rgb*4.;c+=(texture2D(t,vUv+vec2(uPas.x,0.)).rgb+texture2D(t,vUv-vec2(uPas.x,0.)).rgb+texture2D(t,vUv+vec2(0.,uPas.y)).rgb+texture2D(t,vUv-vec2(0.,uPas.y)).rgb)*2.;c+=texture2D(t,vUv+uPas).rgb+texture2D(t,vUv-uPas).rgb+texture2D(t,vUv+vec2(uPas.x,-uPas.y)).rgb+texture2D(t,vUv+vec2(-uPas.x,uPas.y)).rgb;gl_FragColor=vec4(c/16.,1.);}`,{blending:THREE.AdditiveBlending,transparent:true});
  const mFin=passe({t:T(),tAO:T(),tHalo:T(),uAO:{value:1}},`uniform sampler2D t,tAO,tHalo;uniform float uAO;
void main(){vec3 c=texture2D(t,vUv).rgb;float lum=max(c.r,max(c.g,c.b)),o=mix(1.,texture2D(tAO,vUv).x,uAO*(1.-smoothstep(1.1,1.6,lum)));c*=mix(vec3(.3,.27,.42),vec3(1.),clamp(o*1.12,0.,1.));c+=texture2D(tHalo,vUv).rgb*.11;
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 vec3 g=gl_FragColor.rgb;float y=dot(g,vec3(.2126,.7152,.0722));g=max(vec3(0.),mix(vec3(y),g,1.07));vec2 b=vUv-.5;g*=1.-.18*smoothstep(.25,.95,dot(b,b)*2.);gl_FragColor.rgb=g;
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;}`,{toneMapped:true});
  const faire=(m,vers,effacer=true)=>{plan.material=m;const a=rendu.autoClear;rendu.autoClear=effacer;rendu.setRenderTarget(vers);rendu.render(sc,oc);rendu.autoClear=a},jeter=()=>{cible?.depthTexture?.dispose();for(const x of[miroir,cible,ao,ao2,...etages])x?.dispose();miroir=cible=ao=ao2=null;etages=[];PILE.uReflet.value=0;PILE.tReflet.value=null};
  const taille=()=>{jeter();const v=rendu.getDrawingBufferSize(new THREE.Vector2());L=Math.max(2,v.x);H=Math.max(2,v.y);if(!qualite)return;const O={type:THREE.HalfFloatType,depthBuffer:false};cible=new THREE.WebGLRenderTarget(L,H,{type:THREE.HalfFloatType,samples:4});
    if(qualite>1){miroir=new THREE.WebGLRenderTarget(L>>1,H>>1,{type:THREE.HalfFloatType,samples:2});cible.depthTexture=new THREE.DepthTexture(L,H,THREE.UnsignedIntType);const a={depthBuffer:false};ao=new THREE.WebGLRenderTarget(L>>1,H>>1,a);ao2=new THREE.WebGLRenderTarget(L>>1,H>>1,a)}for(let i=1;i<=5;i++)etages.push(new THREE.WebGLRenderTarget(Math.max(2,L>>i),Math.max(2,H>>i),O))};
  return{taille,get qualite(){return qualite},set qualite(q){qualite=q;taille()},dessine(scene,cam){if(!qualite){rendu.setRenderTarget(null);rendu.render(scene,cam);return}if(!cible)taille();
    if(miroir){const q=camR,S=new THREE.Matrix4().makeScale(1,-1,1);cam.updateMatrixWorld();q.matrixAutoUpdate=q.matrixWorldAutoUpdate=false;q.matrixWorld.copy(S).multiply(cam.matrixWorld).multiply(S);q.matrixWorldInverse.copy(q.matrixWorld).invert();q.projectionMatrix.copy(cam.projectionMatrix);q.projectionMatrix.elements[9]*=-1;q.projectionMatrixInverse.copy(q.projectionMatrix).invert();PILE.uReflet.value=0;PILE.tReflet.value=null;PILE.uMiroir.value=1;rendu.setRenderTarget(miroir);rendu.clear();rendu.render(scene,q);PILE.uMiroir.value=0;PILE.tReflet.value=miroir.texture;PILE.uReflet.value=1;PILE.uEcran.value.set(L,H)}
    rendu.setRenderTarget(cible);rendu.render(scene,cam);const S=rendu.shadowMap.autoUpdate;rendu.shadowMap.autoUpdate=false;
    if(ao){const u=mAO.uniforms,f=mFlou.uniforms;u.tProf.value=f.tProf.value=cible.depthTexture;u.uInv.value=f.uInv.value=cam.projectionMatrixInverse;u.uProj.value=cam.projectionMatrix;faire(mAO,ao);f.tAO.value=ao.texture;f.uPas.value.set(1/ao.width,1/ao.height);faire(mFlou,ao2)}
    let d=cible;for(const[i,e]of etages.entries()){const u=mBas.uniforms;u.t.value=d.texture;u.uPas.value.set(1/d.width,1/d.height);u.uSeuil.value=i?0:1.25;faire(mBas,e);d=e}
    for(let i=etages.length-1;i>0;i--){const u=mHaut.uniforms;u.t.value=etages[i].texture;u.uPas.value.set(1/etages[i].width,1/etages[i].height);faire(mHaut,etages[i-1],false)}
    const u=mFin.uniforms;u.t.value=cible.texture;u.tAO.value=ao2?.texture??null;u.uAO.value=ao2?1:0;u.tHalo.value=etages[0].texture;faire(mFin,null);rendu.shadowMap.autoUpdate=S}}}
