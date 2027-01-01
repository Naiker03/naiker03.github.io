// Tous les objets 3D, fabriqués en code : véhicules, personnages, petits objets. L'avant d'un modèle regarde vers +z.
const V3=THREE.Vector3;
const PRIM={
  boite:new THREE.BoxGeometry(1,1,1).toNonIndexed(),
  rond:new THREE.CylinderGeometry(1,1,1,14).toNonIndexed(),
  rondf:new THREE.CylinderGeometry(1,1,1,8).toNonIndexed(),
  roue:new THREE.CylinderGeometry(1,1,1,24).toNonIndexed(),
  disque:new THREE.CylinderGeometry(1,1,1,44).toNonIndexed(),
  lisse:new THREE.SphereGeometry(1,36,22).toNonIndexed(),
  dome:new THREE.SphereGeometry(1,32,12,0,Math.PI*2,0,Math.PI/2).toNonIndexed(),
  feuille:(()=>{const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.07*Math.sin(x*6+1)*Math.sin(y*7)*Math.sin(z*6+2)+.05*Math.sin(x*11+z*9);p.setXYZ(i,x*k,y*k*.94,z*k)}return g})(),
  cone:new THREE.ConeGeometry(1,1,10).toNonIndexed(),
  tronc:new THREE.CylinderGeometry(.75,1,1,10).toNonIndexed(),
  boule:new THREE.SphereGeometry(1,16,12).toNonIndexed(),
  banane:(()=>{const g=new THREE.SphereGeometry(1,20,20),p=g.attributes.position;g.rotateX(Math.PI/2);for(let i=0;i<p.count;i++){const z=p.getZ(i)*3.1;p.setXYZ(i,p.getX(i)*1.02,1.2+p.getY(i)*.88+z*z*.16,z)}g.computeVertexNormals();return g.toNonIndexed()})(),
  grain:new THREE.SphereGeometry(1,8,6).toNonIndexed(),
  sourire:new THREE.TorusGeometry(1,.09,6,14,Math.PI*.7).toNonIndexed(),
  etoile:(()=>{const h=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.45:1;h[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}h.closePath();return new THREE.ExtrudeGeometry(h,{depth:.2,bevelThickness:.06,bevelSize:.05,bevelSegments:2})})(),
  demi:new THREE.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI/2).toNonIndexed(),
  caillou:new THREE.IcosahedronGeometry(1,1),
  anneau:new THREE.TorusGeometry(1,.18,8,20).toNonIndexed(),
  toit:(()=>{const s=new THREE.Shape();s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(0,1);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g})()
};
// Profil de côté (points [avant-arrière, hauteur]) épaissi en largeur, coins arrondis
function profil(P,larg,r=.25,b=.13){const s=new THREE.Shape(),n=P.length;for(let i=0;i<n;i++){const a=P[(i+n-1)%n],p=P[i],c=P[(i+1)%n],vers=(q)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]),k=Math.min(r,d*.45)/d;return[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k]},A=vers(a),C=vers(c);i?s.lineTo(...A):s.moveTo(...A);s.quadraticCurveTo(p[0],p[1],...C)}s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:larg-2*b,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:4,curveSegments:6});g.translate(0,0,-(larg-2*b)/2);g.rotateY(-Math.PI/2);return g}
// Réunit beaucoup de formes colorées en une seule, pour dessiner vite
class Lot{constructor(ville=false,uv=0){this.p=[];this.n=[];this.c=[];this.ville=ville;this.uv=uv;this.t=[]}
  add(geo,couleur,x=0,y=0,z=0,{s=1,rx=0,ry=0,rz=0}={}){if(typeof geo=='string')geo=PRIM[geo];const S=Array.isArray(s)?s:[s,s,s],M=Lot.M.compose(Lot.V.set(x,y,z),Lot.Q.setFromEuler(Lot.E.set(rx,ry,rz)),Lot.S.set(...S)),N=Lot.N.getNormalMatrix(M),P=geo.attributes.position,R=geo.attributes.normal,v=Lot.W,c=Lot.C.setHex(couleur);
    // Sur la ville : plus sombre au pied des murs, feuillage clair dessus et sombre dessous
    const pied=this.ville&&!(S[1]<.35&&y<.6),vert=geo==PRIM.feuille||geo==PRIM.cone||geo==PRIM.grain;
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);this.p.push(v.x,v.y,v.z);if(this.uv)this.t.push(v.x/this.uv,v.z/this.uv);let k=pied?.7+.3*Math.min(1,Math.max(0,v.y/2.6)):1;v.fromBufferAttribute(R,i).applyMatrix3(N).normalize();this.n.push(v.x,v.y,v.z);if(vert)k*=.8+.27*(v.y*.5+.5);this.c.push(c.r*k,c.g*k,c.b*k)}return this}
  geo(){const g=new THREE.BufferGeometry();for(const[k,a]of[['position',this.p],['normal',this.n],['color',this.c]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,3));if(this.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(this.t,2));g.computeBoundingSphere();return g}
  mesh(m=MAT.mat,ombre=true){const o=new THREE.Mesh(this.geo(),m);o.castShadow=ombre;o.receiveShadow=m!=MAT.lum;return o}}
Lot.M=new THREE.Matrix4();Lot.V=new V3();Lot.S=new V3();Lot.W=new V3();Lot.Q=new THREE.Quaternion();Lot.E=new THREE.Euler();Lot.N=new THREE.Matrix3();Lot.C=new THREE.Color();
const MAT={mat:new THREE.MeshLambertMaterial({vertexColors:true}),brillant:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:.05}),vitre:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.07,metalness:.55}),or:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.6}),lum:new THREE.MeshBasicMaterial({vertexColors:true})};
const NOIR=0x20242e,VITRE=0x17365e,BLANC=0xffffff;

// Carrosserie et vitres n'ont pas la même matière : deux lots remplis ensemble
function caisseEtVitres(){const L=new Lot(),G=new Lot(),A=L.add;L.add=(g,c,...r)=>{c===VITRE?G.add(g,c,...r):A.call(L,g,c,...r);return L};L.pose=o=>{o.add(L.mesh(MAT.brillant));if(G.p.length)o.add(G.mesh(MAT.vitre))};return L}
// Petites images douces : ombre de contact, halo, faisceau
const DOUX=(()=>{const f=(P)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');P(g);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t},rad=(...S)=>g=>{const d=g.createRadialGradient(64,64,0,64,64,64);S.forEach(([a,c])=>d.addColorStop(a,c));g.fillStyle=d;g.fillRect(0,0,128,128)};
  return{ombre:f(rad([0,'rgba(12,16,45,.62)'],[.55,'rgba(12,16,45,.4)'],[1,'rgba(12,16,45,0)'])),halo:f(rad([0,'rgba(255,255,255,1)'],[.25,'rgba(255,255,255,.45)'],[1,'rgba(255,255,255,0)'])),
    faisceau:f(g=>{const m=g.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const d=(127-y)/127,l=.1+d*.42,u=Math.abs(x-63.5)/63.5/l,a=Math.max(0,1-u*u)*Math.pow(1-d,1.3)*Math.min(1,d*14);m.data.set([255,236,178,a*235],(y*128+x)*4)}g.putImageData(m,0,0)})}})();
const mOmbre=new THREE.MeshBasicMaterial({map:DOUX.ombre,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),gPlan=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);PRIM.plan=gPlan;
const contact=(l,L,y=.05)=>{const m=new THREE.Mesh(gPlan,mOmbre);m.scale.set(l,1,L);m.position.y=y;m.renderOrder=1;return m};
function ecriteau(txt,larg,haut,encre='#1746d1',fond=null){const c=document.createElement('canvas');c.width=256;c.height=Math.round(256*haut/larg);const g=c.getContext('2d');if(fond){g.fillStyle=fond;g.fillRect(0,0,256,c.height)}g.fillStyle=encre;g.textAlign='center';g.textBaseline='middle';let t=c.height*.95;do{g.font=`800 ${t}px "Baloo 2",sans-serif`;t-=2}while(g.measureText(txt).width>240);g.fillText(txt,128,c.height*.56);
  const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;x.anisotropy=4;return new THREE.Mesh(new THREE.PlaneGeometry(larg,haut),new THREE.MeshLambertMaterial({map:x,transparent:!fond,polygonOffset:true,polygonOffsetFactor:-2}))}

const VEHICULES=[
  {id:'voiture',prix:0,places:3,vitesse:20,filet:7.5,r:1.9},
  {id:'quatre',prix:150,places:3,vitesse:21,filet:8.5,r:2.1},
  {id:'moto',prix:350,places:2,vitesse:24.5,filet:7.5,r:1.4},
  {id:'fourgon',prix:600,places:5,vitesse:21,filet:11,r:2.3},
  {id:'sport',prix:1000,places:3,vitesse:28,filet:8.5,r:1.9},
  {id:'monstre',prix:1500,places:4,vitesse:25,filet:11,r:2.5},
  {id:'banane',prix:2200,places:4,vitesse:28,filet:10.5,r:2},
  {id:'soucoupe',prix:3500,places:6,vitesse:31,filet:12.5,r:2.3}];
const PEINTURES=[{id:'bleu',c:0x1f5cf0,prix:0},{id:'rouge',c:0xe8303a,prix:40},{id:'vert',c:0x1fa84f,prix:40},{id:'rose',c:0xf0559b,prix:60},{id:'orange',c:0xff8a1f,prix:60},{id:'violet',c:0x7a45d6,prix:80},{id:'noir',c:0x2b3040,prix:80},{id:'or',c:0xf2b705,prix:300}];

function vehicule(id,C=0x1f5cf0,mot='POLICE'){const g=new THREE.Group(),corps=new THREE.Group();g.add(corps);const L=caisseEtVitres(),roues=[];let gy=[0,2.05,-.1],cote=null,hauteur=0;
  const roue=(x,z,r=.5,l=.42)=>{const R=new Lot();R.add('roue',0x23262e,0,0,0,{s:[r,l*.8,r],rz:Math.PI/2}).add('roue',0x2c3039,0,0,0,{s:[r*.93,l,r*.93],rz:Math.PI/2}).add('roue',0xd7deea,0,0,0,{s:[r*.62,l+.03,r*.62],rz:Math.PI/2}).add('roue',0x596274,0,0,0,{s:[r*.5,l+.05,r*.5],rz:Math.PI/2});for(let i=0;i<5;i++)R.add('boite',0xe8edf5,0,Math.cos(i*Math.PI*.4)*r*.27,Math.sin(i*Math.PI*.4)*r*.27,{s:[l+.09,r*.54,r*.15],rx:i*Math.PI*.4});R.add('roue',0xe8edf5,0,0,0,{s:[r*.15,l+.13,r*.15],rz:Math.PI/2});const m=R.mesh(MAT.brillant);m.position.set(x,r,z);g.add(m);roues.push(m)};
  const phares=(y,z,x=.68,r=.2)=>{for(const s of[-1,1])L.add('lisse',0xdfe5ef,s*x,y,z-.03,{s:[r*1.18,r*1.18,r*.45]}).add('lisse',0xfff6cf,s*x,y,z,{s:[r,r,r*.5]}).add('boule',0xff4545,s*x,y,-z-.04,{s:[r,r*.7,r*.4]})};
  const caisse=(P,l,Pv,lv,coul=C,porte=[-.75,.7,.55,1.05])=>{L.add(profil(P,l),coul);if(Pv){L.add(profil(Pv,lv,.3),BLANC);const s=.86,cx=Pv.reduce((a,p)=>a+p[0],0)/Pv.length,h0=Math.min(...Pv.map(p=>p[1]));
      const W=Pv.map(p=>[cx+(p[0]-cx)*.86,h0+.1+(p[1]-h0)*.74]);L.add(profil(W,lv+.05,.2,.05),VITRE);const F=Pv.map(p=>[cx+(p[0]-cx)*1.03,h0+.1+(p[1]-h0)*.76]);L.add(profil(F,lv*.84,.2,.05),VITRE)}
    if(porte)L.add(profil([[porte[0],porte[2]-.12],[porte[1],porte[2]-.12],[porte[1],porte[3]],[porte[0],porte[3]]],l+.05,.12,.04),BLANC)};
  // arches de roue, rétroviseurs, poignées, joints de porte, plaque
  const finition=(w,zs,r,yr,ret,porte,bas)=>{for(const s of[-1,1]){for(const z of zs)L.add('roue',0x1a1d26,s*(w/2-.03),yr,z,{s:[r*1.2,.1,r*1.2],rz:Math.PI/2});if(ret){L.add('boite',C,s*(w/2+.1),ret[0],ret[1],{s:[.26,.18,.14]}).add('boite',0x9fb4d6,s*(w/2+.1),ret[0],ret[1]-.08,{s:[.2,.12,.02]})}if(porte){L.add('boite',0x8d9ab8,s*(w/2+.03),porte[0],porte[1],{s:[.05,.06,.24]})}L.add('boite',0x20242e,s*(w/2-.02),bas,0,{s:[.12,.12,zs[1]-zs[0]-r*2.1]})}L.add('boite',0xf5f7fb,0,bas+.18,-(zs[1]+.86),{s:[.56,.17,.05]})};
  const sourire=(y,z,l=.5)=>{L.add('sourire',NOIR,0,y+l*.95,z+.02,{s:[l,l,.8],rz:Math.PI*1.15})};
  if(id=='voiture'){caisse([[-2.1,.42],[2.1,.42],[2.15,.95],[1.2,1.18],[-2.05,1.18]],2.05,[[-1.5,1.12],[1,1.12],[.45,1.88],[-1.1,1.88]],1.75,C,[-.95,.75,.6,1.1]);phares(.88,2.1);sourire(.62,2.13);for(const z of[-1.3,1.3])for(const x of[-.92,.92])roue(x,z);cote=[1.05,.82,-.1,1.4,.42];finition(2.05,[-1.3,1.3],.5,.5,[1.32,.82],[1.02,-.62],.42);L.add('boite',0x20242e,0,.46,2.1,{s:[1.7,.16,.16]}).add('boite',0x20242e,0,.46,-2.06,{s:[1.7,.16,.16]}).add('boite',0x20242e,0,1.93,-.1,{s:[1.15,.08,.36]}).add('rondf',0x20242e,-.55,2.1,-.95,{s:[.02,.55,.02],rx:-.2})}
  if(id=='quatre'){caisse([[-2.2,.6],[2.2,.6],[2.2,1.45],[-2.2,1.45]],2.3,[[-2.1,1.4],[.95,1.4],[.6,2.35],[-2.05,2.35]],2.1,C,[-1.1,.75,.8,1.38]);phares(1.12,2.2,.78,.24);sourire(.82,2.23,.6);L.add('boite',NOIR,0,.62,2.3,{s:[2.2,.22,.25]}).add('rond',NOIR,0,1.4,-2.32,{s:[.5,.3,.5],rx:Math.PI/2}).add('rond',C,0,1.4,-2.45,{s:[.3,.12,.3],rx:Math.PI/2});for(const z of[-1.4,1.4])for(const x of[-1.02,1.02])roue(x,z,.62,.5);gy=[0,2.52,-.2];cote=[1.18,1.1,-.15,1.6,.5];finition(2.3,[-1.4,1.4],.62,.62,[1.62,.85],[1.28,-.8],.58);L.add('boite',0x20242e,0,2.4,-.2,{s:[1.2,.08,.38]});for(const s of[-1,1])L.add('boite',0x20242e,s*.85,2.44,-.85,{s:[.08,.1,2]})}
  if(id=='fourgon'){caisse([[-2.6,.5],[2.6,.5],[2.65,1.4],[2,2.65],[-2.6,2.65]],2.35,null,0,C,[-2.3,1.1,.85,1.75]);L.add(profil([[1.75,1.5],[2.62,1.5],[2.1,2.4],[1.75,2.4]],2.1,.12,.05),VITRE).add(profil([[.9,1.75],[1.75,1.75],[1.7,2.4],[.9,2.4]],2.41,.12,.05),VITRE);L.add('boite',BLANC,0,2.68,-.4,{s:[1.9,.1,3.9]});for(let i=0;i<5;i++)L.add('boite',BLANC,-.7+i*.35,2.12,-2.62,{s:[.09,.8,.08]});L.add('boite',NOIR,0,2.12,-2.6,{s:[1.6,.8,.04]});phares(1,2.62,.8,.24);sourire(.72,2.65,.6);for(const z of[-1.7,1.7])for(const x of[-1.05,1.05])roue(x,z,.55,.46);gy=[0,2.85,1];cote=[1.2,1.3,-.6,2.6,.72];finition(2.35,[-1.7,1.7],.55,.55,[1.75,2.05],[1.3,1],.5);L.add('boite',0x20242e,0,.55,2.6,{s:[2.1,.2,.2]})}
  if(id=='sport'){caisse([[-2.2,.34],[2.35,.34],[2.4,.6],[1.1,.98],[-2.15,1.12]],2.1,[[-1.7,1],[1,.92],[.1,1.55],[-.9,1.55]],1.65,C,[-.95,.6,.5,.92]);L.add('boite',C,0,1.55,-2.05,{s:[2.1,.1,.5]}).add('boite',NOIR,-.7,1.3,-2,{s:[.1,.5,.3]}).add('boite',NOIR,.7,1.3,-2,{s:[.1,.5,.3]}).add('boite',BLANC,-.3,1.0,1.35,{s:[.22,.05,1.7],rx:.27}).add('boite',BLANC,.3,1.0,1.35,{s:[.22,.05,1.7],rx:.27});phares(.68,2.22,.75,.18);for(const z of[-1.35,1.4])for(const x of[-.95,.95])roue(x,z,.48,.48);gy=[0,1.7,-.4];cote=[1.08,.7,-.18,1.3,.38];finition(2.1,[-1.35,1.4],.48,.48,[1.08,.75],null,.36);L.add('boite',0x20242e,0,.4,2.34,{s:[1.7,.12,.2]})}
  if(id=='monstre'){caisse([[-2.2,1.5],[2.2,1.5],[2.25,2.2],[1.2,2.35],[-2.2,2.35]],2.1,[[-.9,2.28],[1,2.28],[.55,3.05],[-.7,3.05]],1.85,C,[-.8,.8,1.65,2.25]);L.add('boite',NOIR,0,1.2,0,{s:[1,.4,3.6]});for(const s of[-1,1])for(const z of[-1.5,1.5])L.add('rondf',0xffd23f,s*.75,1.3,z,{s:[.12,.9,.12],rz:s*.5});phares(1.95,2.2,.7,.24);sourire(1.68,2.24,.6);for(const s of[-1,1])L.add('rondf',0xc9d2df,s*.75,3,-1,{s:[.13,1.5,.13]});for(const z of[-1.5,1.5])for(const x of[-1.35,1.35])roue(x,z,1.02,.85);gy=[0,3.22,0];cote=[1.08,1.95,0,1.4,.46]}
  if(id=='moto'){L.add(profil([[-1.3,.75],[-.4,.5],[.7,.5],[1.15,1.25],[.5,1.4],[-.3,1.05],[-1.4,1.2]],.62,.2),C).add('boite',NOIR,0,1.2,-.6,{s:[.5,.16,1.1]}).add('rondf',0xc9d2df,0,.95,1.2,{s:[.09,1.1,.09],rx:-.35}).add('rondf',NOIR,0,1.62,.85,{s:[.07,1.3,.07],rz:Math.PI/2}).add('boule',0xfff3b8,0,1.25,1.25,{s:[.26,.26,.16]}).add('boite',BLANC,.48,.85,-1,{s:[.35,.5,.8]}).add('boite',BLANC,-.48,.85,-1,{s:[.35,.5,.8]});roue(0,-1.2,.58,.34);roue(0,1.4,.58,.34);const p=personne('policier');p.g.position.set(0,.55,-.45);p.g.scale.setScalar(.92);for(const j of p.jambes)j.rotation.x=-1.15;for(const b of p.bras)b.rotation.x=-1.1;corps.add(p.g);gy=[0,1.6,-1.35]}
  if(id=='banane'){L.add('banane',0xffd42e);L.add('rondf',0x7a5a1e,0,2.95,3.05,{s:[.2,.8,.2],rx:.75}).add('boule',0x7a5a1e,0,2.62,-2.95,{s:.24});L.add('boule',VITRE,0,1.75,.1,{s:[.78,.62,.95]}).add('boite',BLANC,0,1.05,0,{s:[2.06,.42,1.5]}).add('boite',C,0,.55,0,{s:[1.5,.3,3.2]});for(const s of[-1,1])L.add('boule',BLANC,s*.36,1.75,1.72,{s:.27}).add('boule',NOIR,s*.36,1.78,1.94,{s:.14});for(const z of[-1.25,1.25])for(const x of[-.98,.98])roue(x,z,.52,.42);gy=[0,2.5,0];cote=[1.045,1.05,0,1.3,.4]}
  if(id=='soucoupe'){L.add('lisse',C,0,1.1,0,{s:[2.4,.5,2.4]}).add('disque',BLANC,0,1.1,0,{s:[2.46,.16,2.46]}).add('dome',0x9fe6ff,0,1.4,0,{s:[1.15,1.1,1.15]}).add('disque',0xdfe5ef,0,1.46,0,{s:[1.25,.12,1.25]}).add('disque',0x5a6478,0,.72,0,{s:[1.1,.3,1.1]});for(let i=0;i<10;i++){const a=i*Math.PI/5;L.add('boule',0xffe35c,Math.sin(a)*2.0,1.34,Math.cos(a)*2.0,{s:.17})}hauteur=.55;gy=[0,2.62,0]}
  L.pose(corps);g.add(contact(id=='moto'?1.6:id=='soucoupe'?5.6:id=='monstre'?4.4:3.1,id=='soucoupe'?5.6:id=='moto'?4.2:id=='fourgon'?6.6:5.7));
  if(cote){for(const s of[-1,1]){const e=ecriteau(mot,cote[3],cote[4]);e.position.set(s*(cote[0]+.012),cote[1],cote[2]);e.rotation.y=s*Math.PI/2;corps.add(e)}}
  const gyro=[0xff2b3d,0x2f7bff].map((c,i)=>{const m=new THREE.Mesh(PRIM.roue,new THREE.MeshBasicMaterial({color:c}));m.scale.set(.2,.26,.2);const h=new THREE.Sprite(new THREE.SpriteMaterial({map:DOUX.halo,color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));h.position.set(gy[0]+(i?.27:-.27),gy[1]+.1,gy[2]);h.scale.setScalar(2.1);corps.add(h);m.halo=h;m.position.set(gy[0]+(i?.27:-.27),gy[1],gy[2]);corps.add(m);return m});
  return{g,corps,roues,gyro,hauteur,id}}

const PEAUX=[0xffd9b8,0xf2bd8c,0xc98a5b,0x8a5a3c];
const VOLEURS={
  rayure:{gain:10,v:7.4,a:0x2b3040,b:BLANC,bonnet:0x2b3040},
  sprint:{gain:20,v:10.6,a:0xe8303a,b:BLANC,bonnet:0xe8303a},
  buisson:{gain:25,v:8,a:0x2f9b45,b:0xbfe88a,bonnet:0x2f9b45},
  trotti:{gain:30,v:13,a:0x7a45d6,b:0xffd23f,bonnet:0x7a45d6},
  filou:{gain:35,v:9.6,a:0xffb300,b:0x2b3040,bonnet:0xffb300},
  bolide:{gain:50,v:15,a:0x0f8f8a,b:BLANC,bonnet:0x0f8f8a,vies:2},
  chef:{gain:120,v:9.5,a:0x8f1d3f,b:0xf2b705,bonnet:0x8f1d3f,vies:3,taille:1.75}};
function personne(type,{peau=0,a=0x3b82f6,b,pantalon=0x3a4660,cheveux=0x5a3a22,jupe=false,nu=false}={}){const g=new THREE.Group(),L=new Lot(),P=PEAUX[peau],voleur=VOLEURS[type],S=voleur||{a,b:b??a};
  if(type=='policier'){S.a=S.b=0x1f4fc4;pantalon=0x1a2c5c}
  for(let i=0;i<5;i++)L.add('rond',i%2?S.b:S.a,0,.78+i*.17,0,{s:[.46-i*.022,.172,.36-i*.018]});
  L.add('lisse',P,0,2.05,0,{s:[.62,.58,.58]}).add('boule',P,0,2,.58,{s:.1});
  for(const s of[-1,1])L.add('boule',P,s*.61,2.02,0,{s:.13});
  if(voleur){L.add('rond',NOIR,0,2.12,.02,{s:[.625,.24,.595]});for(const s of[-1,1])L.add('boule',BLANC,s*.22,2.13,.53,{s:[.15,.14,.1]}).add('boule',NOIR,s*.2,2.12,.62,{s:.065});
    L.add('demi',S.bonnet,0,2.24,0,{s:[.65,.55,.62]}).add('rond',S.b==BLANC?0xe5e8ef:S.b,0,2.27,0,{s:[.67,.14,.64]});if(type=='chef')for(let i=0;i<6;i++){const u=i*Math.PI/3;L.add('cone',0xffd23f,Math.sin(u)*.45,2.86,Math.cos(u)*.43,{s:[.17,.42,.17]})}else L.add('boule',S.b==BLANC?0xe5e8ef:S.b,0,2.83,0,{s:.17});
    if(type=='chef')L.add('rond',0xf2b705,0,2.66,0,{s:[.56,.16,.54]}).add('boite',NOIR,0,1.88,.6,{s:[.5,.09,.08]});
    const k=type=='chef'?1.3:1;L.add('boule',0xc79a5b,.12,1.35,-.62*k,{s:[.52*k,.56*k,.46*k]}).add('rondf',0x8a6534,.12,1.35+.55*k,-.55*k,{s:[.14,.22,.14]}).add('rond',0xffd23f,.12,1.35,-1.04*k,{s:[.24,.1,.24],rx:Math.PI/2});
    if(type=='buisson'){for(const[x,y,z,r]of[[0,1.2,0,.95],[.6,1,.25,.6],[-.6,1,.2,.62],[0,.95,-.6,.68],[.3,1.75,-.25,.6],[-.35,1.8,-.2,.58],[0,2.4,-.1,.5]])L.add('feuille',y>1.7?0x43b555:0x2f9b45,x,y,z,{s:r});for(const[x,y,z]of[[.5,1.5,.6],[-.55,1.3,.62],[.1,.9,.92]])L.add('boule',0xff6fa5,x,y,z,{s:.13})}
  }else{for(const s of[-1,1])L.add('boule',NOIR,s*.21,2.1,.54,{s:.085});L.add('sourire',0x9b2f2c,0,1.98,.55,{s:[.2,.2,.35],rz:Math.PI*1.15,rx:.2});
    if(type=='policier'){L.add('rond',0x1a2c5c,0,2.42,0,{s:[.64,.2,.6]}).add('rond',0x1f4fc4,0,2.6,0,{s:[.76,.2,.72]}).add('boite',NOIR,0,2.36,.6,{s:[.8,.07,.4],rx:.15}).add('boule',0xffd23f,0,2.56,.7,{s:[.14,.14,.06]}).add('boule',0xffd23f,.22,1.42,.33,{s:[.1,.1,.05]}).add('rond',NOIR,0,.8,0,{s:[.48,.12,.38]})}
    else{L.add('demi',cheveux,0,2.12,-.07,{s:[.67,.62,.62]});if(jupe){L.add('tronc',S.a,0,.72,0,{s:[.62,.4,.55]});for(const s of[-1,1])L.add('boule',cheveux,s*.62,1.85,-.15,{s:[.18,.36,.2]})}}}
  g.add(L.mesh());g.add(contact(1.9,1.9,.04));
  const membre=(x,y,c1,c2,l,r)=>{const M=new Lot();M.add('rondf',c1,0,-l/2,0,{s:[r,l,r]}).add('boule',c2,0,-l,.05,{s:[r*1.25,r*1.05,r*1.5]});const m=M.mesh();m.position.set(x,y,0);g.add(m);return m};
  const jambes=[-1,1].map(s=>membre(s*.2,.75,pantalon,NOIR,.6,.17)),bras=[-1,1].map(s=>membre(s*.5,1.45,S.a,P,.55,.13));bras[0].rotation.z=-.25;bras[1].rotation.z=.25;
  if(type=='trotti'&&!nu){const T=new Lot();T.add('boite',0xffd23f,0,.2,0,{s:[.4,.1,1.7]}).add('rondf',0xc9d2df,0,.9,.8,{s:[.06,1.5,.06],rx:-.12}).add('rondf',NOIR,0,1.62,.72,{s:[.07,.9,.07],rz:Math.PI/2});for(const z of[-.8,.85])T.add('rond',NOIR,0,.2,z,{s:[.2,.14,.2],rz:Math.PI/2});g.add(T.mesh());for(const b of bras)b.rotation.x=-1.2}
  if(voleur)g.scale.setScalar(voleur.taille||1.35);
  return{g,jambes,bras,type}}
function anime(p,t,f){const s=Math.sin(t*f);if(p.type!='trotti'){p.jambes[0].rotation.x=s*.95;p.jambes[1].rotation.x=-s*.95;p.bras[0].rotation.x=-s*.9;p.bras[1].rotation.x=s*.9}p.g.children[0].position.y=Math.abs(Math.cos(t*f))*.1}
function bolide(couleur=0x0f8f8a){const g=new THREE.Group(),L=new Lot(),roues=[];L.add(profil([[-2,.4],[2,.4],[2.05,.95],[1.1,1.1],[-2,1.15]],2),couleur).add('boite',BLANC,0,1.13,1.4,{s:[.5,.08,1.1],rx:.1}).add('boite',NOIR,0,1.1,-.2,{s:[1.5,.14,1.5]});for(const s of[-1,1])L.add('boule',0xfff3b8,s*.65,.85,2,{s:[.2,.2,.1]});for(const[x,z]of[[-.45,-1.45],[.4,-1.4],[0,-1.7]])L.add('boule',0xc79a5b,x,1.35,z,{s:.45});g.add(L.mesh(MAT.brillant));const p=personne('bolide');p.g.position.set(0,.2,-.2);p.g.scale.setScalar(1.15);g.add(p.g);
  for(const z of[-1.25,1.25])for(const x of[-.9,.9]){const m=new Lot().add('rond',NOIR,0,0,0,{s:[.46,.4,.46],rz:Math.PI/2}).add('boite',BLANC,0,0,0,{s:[.44,.5,.14]}).mesh();m.position.set(x,.46,z);g.add(m);roues.push(m)}g.add(contact(3,5.4));return{g,roues,jambes:p.jambes,bras:p.bras,type:'bolide'}}
function auto(c,k){const g=new THREE.Group(),L=caisseEtVitres();if(k==0)L.add(profil([[-1.9,.4],[1.9,.4],[1.95,.95],[1.1,1.15],[-1.9,1.15]],1.95),c).add(profil([[-1.3,1.1],[.9,1.1],[.4,1.8],[-1,1.8]],1.65),c).add(profil([[-1.1,1.18],[.7,1.18],[.33,1.66],[-.85,1.66]],1.7,.1,.04),VITRE).add(profil([[-1.36,1.18],[.95,1.18],[.44,1.66],[-1.05,1.66]],1.4,.1,.04),VITRE);
  else L.add(profil([[-2.2,.5],[.6,.5],[.6,2.5],[-2.2,2.5]],2.1),BLANC).add(profil([[.65,.45],[2.1,.45],[2.1,1.2],[1.7,2.1],[.65,2.1]],2),c).add(profil([[1.1,1.25],[2.1,1.25],[1.8,1.95],[1.1,1.95]],1.75,.1,.04),VITRE).add('boule',c,1.05,1.5,-.8,{s:[.06,.5,.5]}).add('boule',c,-1.05,1.5,-.8,{s:[.06,.5,.5]});
  for(const s of[-1,1])L.add('boule',0xfff3b8,s*.62,.8,k?2.1:1.92,{s:[.18,.18,.1]}).add('boule',0xff4545,s*.65,.85,k?-2.25:-1.95,{s:[.17,.13,.08]});for(const z of[-1.2,1.2])for(const x of[-.88,.88])L.add('rond',NOIR,x,.45,z,{s:[.45,.38,.45],rz:Math.PI/2}).add('rond',0xe8edf5,x,.45,z,{s:[.24,.42,.24],rz:Math.PI/2}).add('roue',0x1a1d26,x*1.07,.47,z,{s:[.54,.06,.54],rz:Math.PI/2});for(const s of[-1,1])L.add('boite',0x20242e,0,.48,s*(k?2.2:1.95),{s:[1.7,.14,.12]}).add('boite',c,s*1.08,1.28,k?1.5:.75,{s:[.22,.16,.12]});L.pose(g);g.add(contact(3,k?6:5.2));return g}
function chien(){const g=new THREE.Group(),L=new Lot();L.add('boule',0x9b6233,0,.85,0,{s:[.42,.42,.8]}).add('boite',0x1f5cf0,0,.95,0,{s:[.86,.5,.55]}).add('boule',0xb87a45,0,1.35,.85,{s:[.42,.4,.42]}).add('boule',0xf3d2a5,0,1.22,1.2,{s:[.24,.2,.28]}).add('boule',NOIR,0,1.3,1.45,{s:.09}).add('rondf',0x9b6233,0,1.25,-.85,{s:[.09,.6,.09],rx:-.7}).add('rond',0x1a2c5c,0,1.72,.8,{s:[.34,.16,.34]});for(const s of[-1,1])L.add('boule',0x5f3a1c,s*.38,1.4,.75,{s:[.12,.32,.18]}).add('boule',NOIR,s*.17,1.45,1.2,{s:.07});g.add(L.mesh());const jambes=[[-.22,.5],[.22,-.5],[.22,.5],[-.22,-.5]].map(([x,z])=>{const m=new Lot().add('rondf',0x9b6233,0,-.28,0,{s:[.11,.56,.11]}).mesh();m.position.set(x,.6,z);g.add(m);return m});return{g,jambes}}
function drone(){const g=new THREE.Group(),L=new Lot(),h=[];L.add('boule',0x1f5cf0,0,0,0,{s:[.6,.35,.6]}).add('boule',0x8fe3ff,0,0,.45,{s:.25}).add('boite',BLANC,0,.05,0,{s:[2.2,.1,.16],ry:.785}).add('boite',BLANC,0,.05,0,{s:[2.2,.1,.16],ry:-.785});g.add(L.mesh());for(const[x,z]of[[.8,.8],[-.8,.8],[.8,-.8],[-.8,-.8]]){const m=new Lot().add('boite',NOIR,0,0,0,{s:[1.1,.05,.14]}).mesh();m.position.set(x,.2,z);g.add(m);h.push(m)}return{g,helices:h}}
// ---------- commissariat : le suspect à fouiller, et la salle avec la cellule
const CACHES={bonnet:[.4,2.62,.22],poche:[.2,1,.4],manche:[-.62,1.2,.14],chaussure:[.32,.2,.34]};
const CACHES_BUISSON={bonnet:[.35,2.75,.35],poche:[.25,1.05,.98],manche:[-1.12,1.3,.4],chaussure:[.32,.2,.5]};
function suspect(type,caches){const p=personne(type,{nu:true}),T=type=='chef'?1.45:1.25,C=type=='buisson'?CACHES_BUISSON:CACHES,m={...p,T,points:C,bosses:{}};p.g.scale.setScalar(T);
  const pose=f=>{const L=new Lot();f(L);const x=L.mesh();x.castShadow=false;p.g.add(x);return x},y=type=='chef'?1.72:1.8;
  m.triste=pose(L=>L.add('sourire',0x9b2f2c,0,y-.13,.555,{s:[.13,.13,.35],rz:Math.PI*.15,rx:.12}));m.content=pose(L=>L.add('demi',0xa3292b,0,y+.03,.5,{s:[.15,.14,.1],rx:Math.PI}));m.langue=pose(L=>L.add('demi',0xa3292b,0,y+.03,.5,{s:[.15,.14,.1],rx:Math.PI}).add('lisse',0xff7f95,.02,y-.14,.6,{s:[.09,.14,.05]}));
  m.humeur=h=>{m.triste.visible=h=='triste';m.content.visible=h=='content';m.langue.visible=h=='langue'};m.humeur('triste');
  for(const c of caches){const q=C[c],b=pose(L=>L.add('lisse',0xffb52e,0,0,0,{s:c=='bonnet'?.25:.21}).add('boite',0xffffff,0,0,.2,{s:[.18,.05,.05],rz:.8}).add('boite',0xffffff,0,0,.2,{s:[.18,.05,.05],rz:-.8}));b.position.set(...q);m.bosses[c]=b}return m}
function bureau(){const g=new THREE.Group(),L=new Lot(),b=(c,x,y,z,s,o={})=>L.add('boite',c,x,y,z,{s,...o});
  for(let i=0;i<18;i++)for(let j=0;j<7;j++)b((i+j)%2?0xdfe8f7:0xf4efe4,-15+i*2,-.1,-3+j*2,[2,.2,2]);b(0xffe9b8,0,7,-4,[40,14,.3]);b(0x2f63d8,0,1.3,-3.82,[40,2.6,.1]);b(0xffffff,0,2.68,-3.8,[40,.16,.16]);
  // toise pour la photo
  b(0xffffff,0,3.3,-3.72,[4.4,6.6,.1]);for(let i=0;i<9;i++){b(i%2?0xb9c8ea:0x1f4fc4,0,1.1+i*.6,-3.65,[4.2,i%2?.05:.1,.04]);if(!(i%2))for(const s of[-1,1])b(0x1f4fc4,s*1.85,1.1+i*.6,-3.64,[.4,.24,.05])}
  L.add('disque',0x1746d1,0,.32,.1,{s:[1.75,.64,1.75]}).add('disque',0xffd23f,0,.68,.1,{s:[1.6,.12,1.6]});
  // bureau, lampe et dossiers à gauche
  b(0xb8733c,-4.9,1.45,-2.2,[3.4,.22,1.7]);b(0x9a5c2c,-6.2,.7,-2.2,[.5,1.4,1.5]);b(0x9a5c2c,-3.6,.7,-2.2,[.5,1.4,1.5]);b(0xffffff,-4.8,1.62,-2.1,[.9,.1,.7],{ry:.2});b(0xf0559b,-5.7,1.75,-2.3,[.8,.36,.6],{ry:-.15});L.add('rondf',0x20242e,-3.9,1.95,-2.4,{s:[.06,.8,.06]}).add('cone',0x1fa84f,-3.9,2.4,-2.4,{s:[.45,.45,.45]}).add('lisse',0xffffff,-4.2,1.75,-1.8,{s:[.17,.2,.17]});
  // horloge et tableau de portraits
  L.add('roue',0xffffff,-5.2,6.1,-3.7,{s:[.75,.12,.75],rx:Math.PI/2});b(0x20242e,-5.2,6.3,-3.58,[.08,.45,.05]);b(0x20242e,-5.03,6.1,-3.58,[.36,.08,.05]);b(0xc58a52,-4.6,4,-3.75,[3.2,1.9,.12]);[0xffffff,0xfff0b8,0xffffff,0xd6f0ff].forEach((c,i)=>{const x=-5.7+i*.75;b(c,x,4+(i%2?.14:-.12),-3.66,[.58,.74,.04],{rz:(i-1.5)*.07});L.add('lisse',0xffd9b8,x,4.05+(i%2?.14:-.12),-3.62,{s:[.17,.17,.04]}).add('lisse',NOIR,x,4.1+(i%2?.14:-.12),-3.59,{s:[.18,.06,.03]}).add('lisse',0xe8303a,x,4.4+(i%2?.14:-.12),-3.6,{s:.06})});
  // cellule
  b(0xf7dfe8,5.4,3.4,-3.78,[4.8,6.8,.1]);b(0xc9b8ea,5.4,.02,-2.2,[4.7,.1,3.2]);b(0xffffff,7.8,3.4,-2.2,[.25,6.8,3.4]);b(0xffffff,3,3.4,-2.2,[.25,6.8,3.4]);b(0x1746d1,5.4,5.7,-.6,[5,.45,.35]);b(0x1746d1,3,2.85,-.6,[.4,5.7,.4]);b(0x1746d1,7.8,2.85,-.6,[.4,5.7,.4]);
  b(0x9fdcff,5.4,4.6,-3.7,[1.6,1.2,.08]);L.add('lisse',0xffe35c,5.8,4.8,-3.66,{s:[.24,.24,.04]});for(let i=-1;i<2;i++)b(0xffffff,5.4+i*.5,4.6,-3.6,[.09,1.3,.09]);b(0xffffff,5.4,3.95,-3.6,[1.8,.12,.2]);
  b(0xffffff,6.75,.55,-2.6,[1.6,.4,2]);b(0x3fc25a,6.75,.82,-2.4,[1.5,.24,1.6]);b(0xffffff,6.75,.95,-3.3,[1.2,.24,.5]);L.add('lisse',0xc68a4e,6.4,1.2,-2.3,{s:[.2,.24,.18]}).add('lisse',0xc68a4e,6.4,1.52,-2.26,{s:.17}).add('lisse',0xc68a4e,6.28,1.67,-2.26,{s:.07}).add('lisse',0xc68a4e,6.52,1.67,-2.26,{s:.07});
  const barreaux=(L,x0,x1)=>{for(let x=x0;x<=x1+.01;x+=.44)L.add('rondf',0xd5deee,x,2.75,0,{s:[.075,5.4,.075]});for(const y of[.35,2.9,5.35])L.add('boite',0xaebcd8,(x0+x1)/2,y,0,{s:[x1-x0+.2,.14,.16]})};
  const f=new Lot();barreaux(f,3.35,4);barreaux(f,6.85,7.5);const fixe=f.mesh(MAT.brillant);fixe.position.z=-.6;g.add(L.mesh(),fixe);
  const d=new Lot();barreaux(d,-1.3,1.34);d.add('boite',0xffd23f,-1.15,2.55,.1,{s:[.5,.7,.24]}).add('lisse',NOIR,-1.15,2.65,.23,{s:[.09,.09,.04]}).add('boite',NOIR,-1.15,2.48,.23,{s:[.07,.22,.04]});const porte=d.mesh(MAT.brillant);porte.position.set(5.42,0,-.42);g.add(porte);
  const o=contact(4.2,4.2,.02);g.add(o);return{g,porte}}
