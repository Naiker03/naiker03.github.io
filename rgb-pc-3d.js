// Le PC en 3D derrière la page. Les couleurs viennent de rgb-pc.js : mêmes LED, mêmes effets, mêmes réglages.
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const R=window.RGB,toile=document.querySelector('#fond3d'),V=(...a)=>new THREE.Vector3(...a);
const renderer=new THREE.WebGLRenderer({canvas:toile,antialias:false,powerPreference:'default'});
renderer.toneMapping=THREE.NeutralToneMapping;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,1,.5,90);
const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.3;pm.dispose();
scene.background=new THREE.Color(0);

// ---- Matières ----
const M=(color,roughness,metalness,plus)=>new THREE.MeshStandardMaterial({color,roughness,metalness,...plus});
const noir=M(0x17181b,.45,.55),mat=M(0x202226,.7,.25),acier=M(0x5b6068,.3,.9),pcb=M(0x101418,.55,.3),dore=M(0x8a7340,.35,.9),caoutchouc=M(0x0c0d0f,.6,.1);
const verre=new THREE.MeshBasicMaterial({color:0xaebccb,transparent:true,opacity:.012,depthWrite:false,side:THREE.DoubleSide}),arete=new THREE.LineBasicMaterial({color:0x59616b,transparent:true,opacity:.5});

// ---- Le montage : chaque pièce est un groupe avec sa place et son écart quand le PC est démonté ----
const montage=new THREE.Group();scene.add(montage);
const pieces=[],leds=[],helices=[];
function piece(k,x,y,z,ecart){const g=new THREE.Group();g.position.set(x,y,z);montage.add(g);const p={k,g,base:V(x,y,z),ecart:V(...ecart)};pieces.push(p);return g}
const maille=(g,geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
const vitre=(g,l,h)=>{const geo=new THREE.PlaneGeometry(l,h);maille(g,geo,verre);g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo),arete))};
const bloc=(l,h,p,r=.03)=>new RoundedBoxGeometry(l,h,p,2,Math.min(r,l/2.1,h/2.1,p/2.1));
/** Une rangée de LED : k, j = appareil et pièce dans rgb-pc.js ; poses = une matrice par LED. */
function rangee(g,geo,k,j,poses,debut=0){
 const o=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),poses.length);poses.forEach((m,i)=>{o.setMatrixAt(i,m);o.setColorAt(i,new THREE.Color(0))});
 o.frustumCulled=false;g.add(o);leds.push({o,k,j,debut,n:poses.length});
}
const pose=(x,y,z,rz=0,sx=1,sy=1,sz=1)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromAxisAngle(V(0,0,1),rz),V(sx,sy,sz));
function couronne(g,k,j,n,r,e,z,debut=0){const a=2*Math.PI/n,geo=new THREE.RingGeometry(r-e/2,r+e/2,Math.max(2,Math.round(64/n)),1,Math.PI/2-a,a*.985);rangee(g,geo,k,j,Array.from({length:n},(_,i)=>pose(0,0,z,-i*a)),debut)}

// Ventilateur : cadre percé, pales tordues, moyeu
const cadreVentilo=(()=>{const s=new THREE.Shape(),d=.6,c=.1;s.moveTo(-d+c,-d);s.lineTo(d-c,-d);s.quadraticCurveTo(d,-d,d,-d+c);s.lineTo(d,d-c);s.quadraticCurveTo(d,d,d-c,d);s.lineTo(-d+c,d);s.quadraticCurveTo(-d,d,-d,d-c);s.lineTo(-d,-d+c);s.quadraticCurveTo(-d,-d,-d+c,-d);const t=new THREE.Path();t.absarc(0,0,.55,0,Math.PI*2);s.holes.push(t);const g=new THREE.ExtrudeGeometry(s,{depth:.22,bevelEnabled:false,curveSegments:32});g.translate(0,0,-.11);return g})();
const pales=(()=>{const l=[];for(let i=0;i<9;i++){const g=new THREE.PlaneGeometry(.34,.27,6,3),p=g.attributes.position;for(let q=0;q<p.count;q++){const x=p.getX(q),y=p.getY(q),r=.31+x,a=y/.3+(r-.14)*1.1;p.setXYZ(q,r*Math.cos(a),r*Math.sin(a),y*.42)}g.rotateZ(i*2*Math.PI/9);g.computeVertexNormals();l.push(g)}return mergeGeometries(l)})();
const moyeu=new THREE.CylinderGeometry(.16,.16,.2,24).rotateX(Math.PI/2),palesM=M(0x33373d,.4,.2,{side:THREE.DoubleSide});
function ventilateur(k,j,n,x,y,z,sens,ecart){
 const g=piece(k,x,y,z,ecart);g.rotation.set(...sens);maille(g,cadreVentilo,noir);const h=maille(g,pales,palesM);maille(g,moyeu,mat,0,0,.02);helices.push(h);couronne(g,k,j,n,.5,.055,.115);
}

// Boîtier : arêtes, plateau du fond et deux vitres
{const g=piece(-1,0,2.6,0,[0,0,0]),L=5,H=5,P=2.9,e=.11;
 for(const y of [-1,1])for(const z of [-1,1])maille(g,bloc(L,e,e),noir,0,y*H/2,z*P/2);
 for(const x of [-1,1])for(const z of [-1,1])maille(g,bloc(e,H,e),noir,x*L/2,0,z*P/2);
 for(const x of [-1,1])for(const y of [-1,1])maille(g,bloc(e,e,P),noir,x*L/2,y*H/2,0);
 maille(g,bloc(L,.05,P),mat,0,-H/2+.02,0);for(const x of [-1,1])for(const z of [-1,1])maille(g,bloc(.5,.12,.3),caoutchouc,x*1.9,-H/2-.08,z*1.1);
 maille(piece(-1,0,2.6,-1.43,[0,0,-1.1]),bloc(L-.1,H-.1,.05),mat);
 vitre(piece(-1,0,2.6,1.45,[-.4,0,3.4]),L-.1,H-.1);
 const v=piece(-1,2.5,2.6,0,[3,0,0]);v.rotation.y=Math.PI/2;vitre(v,P-.1,H-.1);
 // 0 : bandes LED, le long des arêtes, à l'intérieur
 const i=.1,x=L/2-i,y=H/2-i,z=P/2-i;
 [[15,[-x,-y,z],[-x,y,z]],[15,[x,-y,z],[x,y,z]],[27,[-x,y,z],[x,y,z]],[27,[-x,-y,z],[x,-y,z]],[15,[x,-y,-z],[x,y,-z]],[15,[x,y,-z],[x,y,z]],[15,[x,-y,-z],[x,-y,z]]].forEach(([n,a,b],j)=>{
  const A=V(...a),B=V(...b),d=B.clone().sub(A),l=d.length()/n,q=new THREE.Quaternion().setFromUnitVectors(V(1,0,0),d.clone().normalize());
  rangee(g,new THREE.BoxGeometry(l*.9,.045,.045),0,j,Array.from({length:n},(_,m)=>new THREE.Matrix4().compose(A.clone().addScaledVector(d,(m+.5)/n),q,V(1,1,1))))});
}
// 6 : carte mère
{const g=piece(6,-.55,2.85,-1.25,[0,0,0]);maille(g,bloc(2.7,3.3,.06),pcb);
 for(const [l,h,p,x,y] of [[.35,1.1,.3,-1.05,1],[1.0,.28,.3,-.35,1.45],[1.9,.2,.1,-.1,-.55],[1.9,.2,.1,-.1,-1.2],[.6,.6,.14,.85,-.95]])maille(g,bloc(l,h,p,.05),M(0x2a2d32,.4,.7),x,y,.03+p/2);
 for(const y of [-.35,-.8,-1.4])maille(g,bloc(1.8,.09,.12,.02),caoutchouc,-.2,y,.09);
 for(let i=0;i<10;i++)maille(g,new THREE.CylinderGeometry(.045,.045,.12,12).rotateX(Math.PI/2),acier,-.75+i%5*.13,.62+(i/5|0)*.9*0-.0-(i/5|0)*.14,.09);
 maille(g,bloc(.12,.6,.16),caoutchouc,1.24,.7,.1);rangee(g,new THREE.BoxGeometry(.05,1.3,.05),6,0,[pose(1.31,-.5,.07)]);}
// 2 : pompe et tuyaux, puis 6 ventilateurs (3 en haut, 3 sur le côté)
{const g=piece(2,-.75,3.35,-.85,[0,0,1.7]);maille(g,new THREE.CylinderGeometry(.42,.46,.5,40).rotateX(Math.PI/2),noir);maille(g,new THREE.CylinderGeometry(.33,.33,.03,40).rotateX(Math.PI/2),M(0x0b0c0e,.12,.6),0,0,.26);couronne(g,2,0,21,.375,.06,.262);
 for(const d of [0,.22]){const c=new THREE.CatmullRomCurve3([V(.38,.1-d,0),V(.75,.15-d,.25),V(1.05+d,.6,.3),V(1.1+d,1.05,.1)]);maille(g,new THREE.TubeGeometry(c,24,.065,10),caoutchouc)}}
{const g=piece(-1,0,4.95,0,[0,2.1,0]);maille(g,bloc(4,.22,1.2),mat);for(let i=0;i<40;i++)maille(g,new THREE.BoxGeometry(.02,.2,1.1),acier,-1.75+i*.09,-.02,0)}
[-1.3,0,1.3].forEach((x,i)=>ventilateur(2,1+i,8,x,4.68,0,[Math.PI/2,0,0],[0,1.45,0]));
[3.75,2.5,1.25].forEach((y,i)=>ventilateur(2,4+i,8,1.7,y,-1.1,[0,0,0],[2.5,0,0]));
// 3 : 6 modules LINK (3 en bas, 3 à l'arrière)
[-1.3,0,1.3].forEach((x,i)=>ventilateur(3,i,18,x,.42,0,[-Math.PI/2,0,0],[0,-1.5,0]));
[3.85,2.6,1.35].forEach((y,i)=>ventilateur(3,3+i,18,-2.28,y,.35,[0,Math.PI/2,0],[-2.3,0,0]));
// 4 : deux barrettes
[.12,.36].forEach((x,j)=>{const g=piece(4,x,3.35,-.95,[.25+j*.28,.35,2.0]);maille(g,bloc(.09,1.45,.42,.02),noir);maille(g,bloc(.11,1.2,.16,.02),acier,0,0,0);rangee(g,new THREE.BoxGeometry(.085,.137,.06),4,j,Array.from({length:10},(_,i)=>pose(0,.65-i*.144,.23)))});
// 5 : carte graphique, montée face à la vitre
{const g=piece(5,-.45,1.55,.15,[-.5,-.45,2.9]);maille(g,bloc(3,1.25,.42,.09),noir);maille(g,bloc(2.9,1.15,.03),acier,0,0,-.23);
 [-.95,0,.95].forEach((x,i)=>{maille(g,new THREE.RingGeometry(.4,.47,40),M(0x2c3036,.4,.6),x,-.03,.212);const h=maille(g,pales,palesM,x,-.03,.17);h.scale.setScalar(.8);helices.push(h);maille(g,moyeu,mat,x,-.03,.14)});
 {const o=new THREE.Group();o.position.y=-.03;g.add(o);couronne(o,5,0,1,.44,.05,.222,0)}
 rangee(g,new THREE.BoxGeometry(2.3,.05,.12),5,0,[pose(-.2,.63,.13)],1);rangee(g,new THREE.BoxGeometry(.14,.05,.12),5,0,[pose(1.25,.63,.13)],2)}
// 1 : casque, posé à côté
{const g=piece(1,4.1,0,1.1,[1.6,0,.6]);g.rotation.y=-.5;maille(g,new THREE.TorusGeometry(.72,.07,12,48,Math.PI),noir,0,1,0);maille(g,new THREE.TorusGeometry(.66,.05,10,40,Math.PI*.8),caoutchouc,0,1,0).rotation.z=Math.PI*.1;
 for(const s of [-1,1]){const c=maille(g,new THREE.CylinderGeometry(.36,.38,.26,32).rotateZ(Math.PI/2),noir,s*.74,.72,0);c.scale.y=1.15;maille(g,new THREE.TorusGeometry(.26,.1,10,32).rotateY(Math.PI/2),caoutchouc,s*.6,.72,0);maille(g,new THREE.CylinderGeometry(.03,.03,.3,8),acier,s*.74,1.1,0);
  rangee(g,new THREE.TorusGeometry(.2,.022,8,32).rotateY(Math.PI/2),1,0,[pose(s*.885,.72,0)])}}

// ---- Sol miroir, halo du fond et titre géant ----
const degrade=(l,h,f)=>{const c=document.createElement('canvas');c.width=l;c.height=h;f(c.getContext('2d'),l,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
const miroir=new Reflector(new THREE.PlaneGeometry(70,40),{textureWidth:512,textureHeight:512,color:0x7f7f7f});miroir.rotation.x=-Math.PI/2;miroir.position.z=-4;scene.add(miroir);
const voile=new THREE.Mesh(new THREE.PlaneGeometry(70,40),new THREE.MeshBasicMaterial({color:0,transparent:true,depthWrite:false,alphaMap:degrade(256,256,(g,l,h)=>{const d=g.createRadialGradient(l/2,h*.62,0,l/2,h*.62,l*.34);d.addColorStop(0,'#8c8c8c');d.addColorStop(1,'#fff');g.fillStyle=d;g.fillRect(0,0,l,h)})}));voile.rotation.x=-Math.PI/2;voile.position.set(0,.01,-4);scene.add(voile);
// le halo passe par-dessus le sol, sinon l'horizon se voit comme une ligne
miroir.material.transparent=true;miroir.material.depthWrite=false;miroir.renderOrder=-3;voile.renderOrder=-2;
const halo=new THREE.Mesh(new THREE.PlaneGeometry(46,26),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,map:degrade(256,256,(g,l,h)=>{const d=g.createRadialGradient(l/2,h/2,0,l/2,h/2,l/2);for(let i=0;i<=8;i++){const v=Math.round(255*(1-i/8)**2);d.addColorStop(i/8,`rgb(${v},${v},${v})`)}g.fillStyle=d;g.fillRect(0,0,l,h)})}));halo.position.set(0,2.4,-9);halo.renderOrder=-1;scene.add(halo);
await document.fonts.load('900 expanded 100px Archivo').catch(()=>{});
const titres=['RGB','PC'].map(mot=>{
 let rap=1;const t=degrade(1024,384,(g,l,h)=>{g.fillStyle='#000';g.fillRect(0,0,l,h);g.fillStyle='#fff';g.font='900 expanded 400px Archivo, sans-serif';const w=g.measureText(mot).width;rap=w/290;g.setTransform(l/w*.97,0,0,1.27,l*.015,0);g.fillText(mot,0,h/1.27-8)});
 t.anisotropy=4;const o=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:t,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));o.userData.rap=rap;scene.add(o);return o});

// Lampes : chacune prend la couleur d'une vraie LED, pour que la lumière tombe sur les pièces
const lampes=[[0,2,13,0,4.2,1.6,9],[0,3,13,0,.9,1.8,9],[2,0,0,-.75,3.35,.6,8],[2,5,2,1.4,2.5,.2,9],[3,1,4,0,.9,.4,9],[3,4,9,-1.8,2.6,.6,9],[0,1,7,3.4,2,2.2,7],[0,0,7,-3.4,2,2.2,7]].map(([k,j,i,x,y,z,f])=>{const l=new THREE.PointLight(0xffffff,f,9,1.7);l.position.set(x,y,z);montage.add(l);return {l,k,j,i,f}});
const contre=new THREE.DirectionalLight(0xffffff,.5);contre.position.set(-6,8,5);scene.add(contre);

// ---- Lumière après coup ----
const cible=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}),comp=new EffectComposer(renderer,cible),eclat=new UnrealBloomPass(new THREE.Vector2(4,4),.42,.5,.2);
comp.addPass(new RenderPass(scene,camera));comp.addPass(eclat);comp.addPass(new OutputPass());

// ---- Les étapes : ce que fait le PC à chaque partie de la page ----
const etapes=[...document.querySelectorAll('[data-vue]')].map(e=>({e,v:{
 debut:{eclate:0,yaw:-.62,pitch:.1,dist:1.22,dx:0,titre:1,lum:1},
 pieces:{eclate:1,yaw:-.5,pitch:.17,dist:1.62,dx:.15,titre:0,lum:1},
 fenetre:{eclate:0,yaw:.35,pitch:.05,dist:1.15,dx:0,titre:0,lum:.14},
 fonctions:{eclate:0,yaw:-.95,pitch:.14,dist:1.22,dx:.23,titre:0,lum:1},
 compat:{eclate:.42,yaw:-.25,pitch:.1,dist:1.34,dx:.27,titre:0,lum:.8},
 telecharger:{eclate:0,yaw:.45,pitch:.12,dist:1.25,dx:.27,titre:0,lum:1}}[e.dataset.vue]}));
let W=0,H=0,ratio=Math.min(devicePixelRatio||1,1.5),vue={...etapes[0].v},tour=0,tourV=0,sale=true,pret=false;
function voulue(){
 const y=innerHeight*.5,c=etapes.map(s=>{const r=s.e.getBoundingClientRect();return r.top+Math.min(r.height/2,innerHeight*.5)});
 let i=c.findIndex(v=>v>y);if(i===0)return etapes[0].v;if(i<0)return etapes.at(-1).v;
 let t=(y-c[i-1])/(c[i]-c[i-1]);t=Math.max(0,Math.min(1,(t-.2)/.6));t=t*t*(3-2*t);const a=etapes[i-1].v,b=etapes[i].v,o={};for(const k in a)o[k]=a[k]+(b[k]-a[k])*t;return o;
}
function taille(){
 W=innerWidth;H=innerHeight;const max=Math.sqrt(3.2e6/(W*H));renderer.setPixelRatio(Math.min(ratio,max));renderer.setSize(W,H,false);comp.setPixelRatio(renderer.getPixelRatio());comp.setSize(W,H);
 const q=renderer.getPixelRatio()*.5;miroir.getRenderTarget().setSize(Math.max(2,W*q|0),Math.max(2,H*q|0));camera.aspect=W/H;sale=true;
}
function cadrer(){
 const demi=Math.tan(Math.PI/12),asp=W/H,etroit=asp<1,bas=etroit?.015:.075;halo.scale.set(1,etroit?2:1.25,1);
 const d=Math.max(13.5,7.2/(2*demi*asp))*(etroit?1+(vue.dist-1)*.75:vue.dist),haut=2.55+vue.eclate*.9;
 camera.position.set(0,haut+Math.sin(vue.pitch)*d,Math.cos(vue.pitch)*d);camera.lookAt(0,haut-.1,0);
 // décale l'image sans déformer : place pour le texte sur le côté, et pour les commandes en bas
 camera.setViewOffset(W,H,etroit?0:-vue.dx*W,bas*H,W,H);
 montage.rotation.y=vue.yaw+tour;montage.position.y=vue.eclate*1.35;
 for(const p of pieces)p.g.position.copy(p.base).addScaledVector(p.ecart,vue.eclate);
 // le titre se lit de chaque côté du PC ; sur téléphone, au-dessus
 const z=-3.4,large=2*demi*asp*(d+3.4);titres.forEach((o,i)=>{const s=i?1:-1;let l;
  if(etroit){l=large*(i?.34:.5);o.position.set(i?large*.27:-large*.2,6.9,z)}
  else{const cote=Math.max(1.6,large/2-3.5);l=Math.min(7.2,cote*.93);if(i)l*=.72;o.position.set(s*(3.5+l/2),3.3,z)}
  o.scale.set(l,l/o.userData.rap,1);o.visible=vue.titre>.01});
}

// ---- Couleurs ----
const c=new THREE.Color(),lum=new THREE.Color();
function couleurs(){
 const L=R.A.map(a=>a.p.map(p=>R.couleurs(p)));
 for(const r of leds){const l=L[r.k][r.j],s=!R.choisi()||R.choisi()===R.A[r.k]?1:.45;for(let i=0;i<r.n;i++){const v=l[r.debut+i];c.setRGB(v[0]/255,v[1]/255,v[2]/255,THREE.SRGBColorSpace).multiplyScalar(1.5*s*(.4+.6*vue.lum));c.r+=.012;c.g+=.013;c.b+=.015;r.o.setColorAt(i,c)}r.o.instanceColor.needsUpdate=true}
 for(const p of lampes){const v=L[p.k][p.j][p.i];p.l.color.setRGB(v[0]/255,v[1]/255,v[2]/255,THREE.SRGBColorSpace);p.l.intensity=p.f*.55*vue.lum}
 const v=R.lumiere();lum.setRGB(v[0]/255,v[1]/255,v[2]/255,THREE.SRGBColorSpace);
 scene.background.copy(lum).multiplyScalar(.018*vue.lum);scene.background.r+=.0022;scene.background.g+=.0022;scene.background.b+=.003;voile.material.color.copy(scene.background);
 halo.material.color.copy(lum).multiplyScalar(.34*vue.lum);for(const o of titres){o.material.color.copy(lum).multiplyScalar(.75*vue.titre);o.material.color.r+=.02*vue.titre;o.material.color.g+=.02*vue.titre;o.material.color.b+=.024*vue.titre}
}

// ---- Étiquettes des appareils quand le PC est démonté ----
const zone=document.querySelector('#etiquettes'),svg=zone.querySelector('svg'),ancres=[[0,.6,5.1,1.4,30,-48],[1,.75,.7,0,70,50],[2,-.35,.2,.2,-95,-52],[3,0,-.6,0,20,62],[4,.05,.8,.2,70,-60],[5,-.6,-.65,.2,-50,60],[6,1.3,-1.6,.1,70,34]];
const premiere=k=>k===0?pieces[0]:k===3?pieces.filter(p=>p.k===3)[1]:pieces.find(p=>p.k===k);
const etiq=ancres.map(([k,x,y,z,ox,oy])=>{const b=zone.querySelectorAll('button')[k],l=document.createElementNS('http://www.w3.org/2000/svg','path');svg.append(l);b.onclick=()=>R.choisir(R.A[k]);return {k,b,l,ox,oy,a:k===0?V(x,y-2.6,z):V(x,y,z),p:premiere(k)}}),w=V();
function etiquettes(){
 const vu=vue.eclate>.8&&vue.titre<.01&&W>760;zone.classList.toggle('la',vu);if(!vu)return;
 for(const e of etiq){w.copy(e.a);e.p.g.localToWorld(w);w.project(camera);e.x=(w.x/2+.5)*W;e.y=(.5-w.y/2)*H;e.w=e.b.offsetWidth;e.h=e.b.offsetHeight}
 // chaque nom reste près de sa pièce ; s'ils se touchent, on les écarte en hauteur
 const u=Math.max(.8,H/900),bas=H-document.querySelector('#console').offsetHeight-12;
 for(const e of etiq){e.tx=Math.max(8,Math.min(W-e.w-8,e.x+e.ox*u-e.w/2));e.ty=e.y+e.oy*u-e.h/2}
 const tri=[...etiq].sort((a,b)=>a.ty-b.ty);
 for(let n=0;n<4;n++)for(const a of tri)for(const b of tri)if(a!==b&&a.ty<=b.ty&&a.tx<b.tx+b.w+8&&b.tx<a.tx+a.w+8){const d=a.ty+a.h+8-b.ty;if(d>0){a.ty-=d/2;b.ty+=d/2}}
 for(const e of etiq){e.ty=Math.max(8,Math.min(bas-e.h,e.ty));const on=R.choisi()===R.A[e.k],px=Math.max(e.tx,Math.min(e.tx+e.w,e.x)),py=Math.max(e.ty,Math.min(e.ty+e.h,e.y));
  e.b.style.transform=`translate(${e.tx|0}px,${e.ty|0}px)`;e.b.setAttribute('aria-pressed',on);e.l.setAttribute('d',`M${px|0},${py|0}L${e.x|0},${e.y|0}`);e.l.classList.toggle('la',on)}
}

// ---- Boucle : 60 images par seconde au plus, et rien si rien ne bouge ----
let avant=0,lent=0,vues=0,version=-1;
function boucle(t){
 requestAnimationFrame(boucle);if(document.hidden||t-avant<15)return;const dt=Math.min(.1,(t-avant)/1000);avant=t;
 const but=voulue(),joue=R.joue(),k=joue?1-Math.exp(-dt*7):1;let ecart=0;for(const q in vue){const d=but[q]-vue[q];ecart+=Math.abs(d);vue[q]+=Math.abs(d)<.0005?d:d*k}
 if(Math.abs(tourV)>.0004&&!prise){tour+=tourV;tourV*=.93;sale=true}
 if(!joue&&ecart<.0005&&!sale&&version===R.version())return;
 sale=false;version=R.version();if(joue)for(const h of helices)h.rotation.z-=dt*4.5;
 cadrer();couleurs();comp.render();etiquettes();
 if(!pret){pret=true;document.body.classList.add('en3d');window.pret3d=true}
 // trop lent : moins de pixels, puis plus de reflet
 if(joue&&dt<.1){lent+=dt;if(++vues===50){if(lent/vues>.026){if(ratio>.7){ratio=Math.max(.65,Math.min(ratio,renderer.getPixelRatio())*.75);taille()}else miroir.visible=false}lent=vues=0}}
}

// ---- Souris et doigt : tourner le PC, cliquer une pièce ----
let prise=null;const rayon=new THREE.Raycaster();
function sous(e){rayon.setFromCamera(new THREE.Vector2(e.clientX/W*2-1,1-e.clientY/H*2),camera);const t=rayon.intersectObjects(montage.children,true).find(h=>h.object.material!==verre);if(!t)return null;let o=t.object;while(o.parent!==montage)o=o.parent;if(t.object.isInstancedMesh){const l=leds.find(l=>l.o===t.object);if(l)return l.k}const p=pieces.find(p=>p.g===o);return p&&p.k>=0?p.k:null}
toile.onpointerdown=e=>{prise={x:e.clientX,x0:e.clientX,y0:e.clientY};tourV=0;toile.setPointerCapture(e.pointerId)};
toile.onpointermove=e=>{if(prise){const d=(e.clientX-prise.x)*.006;tour+=d;tourV=R.joue()?d:0;prise.x=e.clientX;sale=true}else if(e.pointerType==='mouse')toile.style.cursor=sous(e)!==null?'pointer':'grab'};
toile.onpointerup=toile.onpointercancel=e=>{if(prise&&e.type==='pointerup'&&Math.hypot(e.clientX-prise.x0,e.clientY-prise.y0)<6){const k=sous(e);R.choisir(k===null?null:R.A[k])}prise=null};
addEventListener('scroll',()=>sale=true,{passive:true});addEventListener('resize',taille);
toile.addEventListener('webglcontextlost',e=>{e.preventDefault();document.body.classList.remove('en3d')});
toile.addEventListener('webglcontextrestored',()=>{sale=true;document.body.classList.add('en3d')});
taille();requestAnimationFrame(boucle);
