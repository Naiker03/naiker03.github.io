// Page équipe : une station en anneau avec un monde par jeu. L'anneau tourne pour amener chaque monde devant.
// Les personnages, les articles, les arbres et les singes sont les vrais modèles des jeux (3d/jeux/, img/papier/).
import {THREE,V,$,toile,renderer,scene,camera,etat,lancer,entre,decaler,mix,borne} from './fond3d.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

window.THREE=THREE;
window.Moteur={P:Object.fromEntries(Object.entries({ekmek:'Ekmek',simit:'Simit',pide:'Pide',su:'Su',gazoz:'Gazoz',biskuvi:'Bisküvi',sakiz:'Sakız',makarna:'Makarna',cay:'Çay',cekirdek:'Çekirdek',seker:'Şeker',salca:'Salça',yag:'Yağ',sut:'Süt',yumurta:'Yumurta',yogurt:'Yoğurt',ayran:'Ayran',peynir:'Peynir',sucuk:'Sucuk',domates:'Domates',gazete:'Gazete',deterjan:'Deterjan',kolonya:'Kolonya',dondurma:'Dondurma',lokum:'Lokum'}).map(([k,n])=>[k,{n}]))};
await document.fonts.load('800 60px Archivo').catch(()=>{});
await import('./3d/jeux/base.js');await Promise.all([import('./3d/jeux/formes.js'),import('./3d/jeux/singe.js'),import('./3d/jeux/arbres.js')]);
const F=window.Formes,{bloc,rond,tex,ecrit}=F,alea=window.Base.alea(4);

{const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.35;pm.dispose()}
scene.add(new THREE.HemisphereLight(0xc9d6ff,0x4a3a2c,1.35));
const cle=new THREE.DirectionalLight(0xfff1dc,2.1);cle.position.set(-9,16,24);scene.add(cle);
const accent=new THREE.PointLight(0xffffff,110,40,2);scene.add(accent);


/** Réunit les pièces fixes d'un groupe par matière : beaucoup moins de travail pour la carte graphique. */
function fondre(g){
 g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),par=new Map(),fixes=[];
 g.traverse(o=>{if(o.isInstancedMesh){const m=inv.clone().multiply(o.matrixWorld);fixes.push([o,m]);return}if(!o.isMesh||!o.visible||Array.isArray(o.material))return;
  let q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(inv.clone().multiply(o.matrixWorld));for(const k of Object.keys(q.attributes))if(!['position','normal','uv',...(o.material.vertexColors?['color']:[])].includes(k))q.deleteAttribute(k);
  if(!q.attributes.uv)q.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(q.attributes.position.count*2),2));if(!par.has(o.material))par.set(o.material,[]);par.get(o.material).push(q)});
 const r=new THREE.Group();for(const [m,l] of par)r.add(new THREE.Mesh(mergeGeometries(l),m));for(const [o,m] of fixes){o.removeFromParent();m.decompose(o.position,o.quaternion,o.scale);r.add(o)}return r;
}

// ---- L'anneau : neuf ponts, un monde tous les trois ponts ----
const R=15,COTES=9,P=9,pas=2*Math.PI/COTES,l=2*R*Math.tan(pas/2),station=new THREE.Group();scene.add(station);
const M=(c,r,m,o)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o}),coque=M(0x4c5260,.42,.75),sombre=M(0x1a1d25,.55,.6),clair=M(0x9aa3b5,.35,.7);
const TEINTES=['#ff5436','#ffc22e','#57d96a'].map(c=>new THREE.Color(c)),neons=TEINTES.map(c=>new THREE.MeshBasicMaterial({color:c.clone().multiplyScalar(2.2)})),blanc=new THREE.MeshBasicMaterial({color:new THREE.Color(1.25,1.45,1.9)});
const mondes=[];
{const fixe=new THREE.Group(),neonsG=neons.map(()=>new THREE.Group());
 for(let i=0;i<COTES;i++){const g=new THREE.Group();g.rotation.z=i*pas;fixe.add(g);const q=new THREE.Group();q.position.y=-R;g.add(q);const monde=i%3===0,n=(Math.round(i/3)%3);
  bloc(q,l+.12,.34,P,sombre,0,-.19,0);bloc(q,l*1.02,.7,P*.8,coque,0,-.7,0);bloc(q,l*.6,.35,P*.5,clair,0,-1.2,0);
  for(const s of [-1,1]){bloc(q,l+.25,.5,.3,coque,0,.02,s*(P/2+.12));bloc(q,l+.25,.09,.07,monde?neons[n]:blanc,0,.2,s*(P/2+.27));}
  bloc(q,.35,1.1,P*.96,coque,l/2,-.5,0);
  if(!monde){for(const s of [-1,0,1]){bloc(q,2.3,.12,P*.7,coque,s*3.3,.04,0);bloc(q,1.5,.05,P*.5,sombre,s*3.3,.13,0);for(const z of [-1,1])bloc(q,1.6,.03,.06,blanc,s*3.3,.17,z*P*.29)}
   for(const z of [-1,1]){bloc(q,3.6,.06,2.4,M(0x14284d,.25,.6),0,-2.2,z*5.4).rotation.x=z*.25;for(let k=-1;k<2;k++)bloc(q,.04,.08,2.4,clair,k*1.2,-2.18,z*5.4).rotation.x=z*.25;bloc(q,.12,1.5,.12,clair,0,-1.6,z*4.1)}}
  else mondes[n]=q;
 }
 // moyeu et rayons, entre les mondes
 const h=new THREE.Group();fixe.add(h);rond(h,new THREE.CylinderGeometry(1.9,1.9,3.4,36).rotateX(Math.PI/2),coque);rond(h,new THREE.CylinderGeometry(1.25,1.6,5,36).rotateX(Math.PI/2),sombre);rond(h,new THREE.TorusGeometry(1.92,.06,8,60),blanc,0,0,1.2);rond(h,new THREE.TorusGeometry(1.92,.06,8,60),blanc,0,0,-1.2);rond(h,new THREE.SphereGeometry(1.1,24,16),clair,0,0,2.3);
 for(let i=0;i<3;i++){const g=new THREE.Group();g.rotation.z=(i*3+1.5)*pas;fixe.add(g);const L=R/Math.cos(pas/2)-1.6;bloc(g,.55,L,.55,coque,0,-1.6-L/2,0);for(const s of [-1,1])bloc(g,.05,L*.96,.05,blanc,s*.3,-1.6-L/2,.3)}
 // les mondes se remplissent à part ; ici on ne fond que la structure
 station.add(fondre(fixe))}
const monde=i=>{const g=new THREE.Group(),q=new THREE.Group();g.rotation.z=i*3*pas;q.position.y=-R;g.add(q);station.add(g);return q};
const [A,B,C]=[0,1,2].map(monde),bouge=[];

// ---- 1. Bizim Bakkal 3D : la boutique, ouverte devant ----
{const s=new THREE.Group(),W=9.2,D=5.4,H=3.05;
 const carr=tex(256,256,x=>{x.fillStyle='#efe2c6';x.fillRect(0,0,256,256);for(const [a,b] of [[0,0],[1,1]]){x.fillStyle='#d98f73';x.fillRect(a*128,b*128,128,128)}for(const [a,b] of [[0,1],[1,0]]){x.save();x.translate(a*128+64,b*128+64);x.rotate(.785);x.fillStyle='#2a8f90';x.fillRect(-22,-22,44,44);x.fillStyle='#efe2c6';x.fillRect(-9,-9,18,18);x.restore()}},[W/1.2,(D+2.2)/1.2]);
 const mur=L=>new THREE.MeshLambertMaterial({map:tex(512,512,x=>{x.fillStyle='#f6ead0';x.fillRect(0,0,512,512);x.fillStyle='#1f8a8c';x.fillRect(0,330,512,182);x.strokeStyle='#17696c';x.lineWidth=2;for(let i=0;i<17;i++)x.strokeRect(i*32,330,0,182);for(let j=0;j<7;j++)x.strokeRect(0,330+j*30,512,0);x.fillStyle='#c2261d';x.fillRect(0,318,512,12)},[L,1])});
 const sol=new THREE.Mesh(new THREE.PlaneGeometry(W,D+2.2),new THREE.MeshLambertMaterial({map:carr}));sol.rotation.x=-Math.PI/2;sol.position.set(0,.02,.2);s.add(sol);
 bloc(s,W,H,.12,mur(3),0,H/2,-D/2-.7);for(const x of [-1,1]){bloc(s,.12,H,D,mur(1.8),x*W/2,H/2,-.7);bloc(s,.3,H,.3,'#17696c',x*(W/2),H/2,2.05)}
 const range=(t,x,z,l)=>{const m=F.meuble(t);m.position.set(x,0,z);l.forEach((k,i)=>{if(!k)return;const o=F.lotCase(k,F.F[t]);o.position.set(...F.casePos(F.F[t],i));m.add(o)});s.add(m)};
 const z=-D/2-.35;range('etagere',-3.75,z,['su','gazoz','makarna','cay','salca','seker','biskuvi','kolonya']);range('etagere',-2.4,z,['deterjan','yag','cekirdek','makarna','lokum','biskuvi','cay','salca']);
 range('pain',-1.05,z,['ekmek','simit','pide','ekmek','simit','pide']);range('frigo',.35,z,['sut','yogurt','ayran','peynir','su','gazoz','sut','yumurta']);range('frigo',1.75,z,['ayran','sut','yogurt','sucuk','gazoz','su','peynir','ayran']);range('etagere',3.2,z,['gazoz','su','yag','deterjan','seker','makarna','kolonya','cay']);
 range('cageot',3.55,1.5,['domates','domates']);range('plante',-4.1,2.35,[]);
 // comptoir
 const av=tex(512,200,x=>{x.fillStyle='#1f8a8c';x.fillRect(0,0,512,200);for(let i=0;i<8;i++){x.save();x.translate(32+i*64,100);x.rotate(.785);x.fillStyle='#f7ecd8';x.fillRect(-19,-19,38,38);x.fillStyle='#c2261d';x.fillRect(-9,-9,18,18);x.restore()}x.fillStyle='#f2c230';x.fillRect(0,18,512,8);x.fillRect(0,174,512,8)});
 const c=new THREE.Group();c.position.set(-1.7,0,.1);s.add(c);bloc(c,2.6,.86,.7,new THREE.MeshLambertMaterial({map:av}),0,.43,0);bloc(c,2.75,.06,.82,'#a8703a',0,.89,0);bloc(c,.42,.1,.42,'#33383d',.85,.97,0);bloc(c,.38,.24,.03,'#23272b',.85,1.16,.08).rotation.x=.2;
 const pose=(k,x)=>{const o=F.lotCase(k,F.F.etagere);o.count=1;const m=new THREE.Matrix4();o.setMatrixAt(0,m);o.position.set(x,.925,.08);c.add(o)};pose('gazoz',.35);pose('cay',.05);pose('deterjan',-.3);const the=F.the();the.position.set(-.75,.93,.12);the.scale.setScalar(1.5);c.add(the);
 // enseigne au néon et store
 const e=tex(1024,132,x=>{x.fillStyle='#f2c230';x.fillRect(0,0,1024,132);x.fillStyle='#c2261d';x.fillRect(9,9,1006,114);ecrit(x,'Bizim Bakkal',512,70,96,'#fff8ea',900)});
 bloc(s,W+.3,1.12,.2,new THREE.MeshBasicMaterial({map:e}),0,H+.62,2.2);bloc(s,W+.42,.07,.07,neons[0],0,H+1.22,2.3);bloc(s,W+.42,.07,.07,neons[0],0,H+.03,2.3);
 const st=tex(512,64,x=>{for(let i=0;i<16;i++){x.fillStyle=i%2?'#fff8ea':'#e2392e';x.fillRect(i*32,0,32,64)}}),stm=new THREE.MeshLambertMaterial({map:st});bloc(s,W+.3,.04,.95,stm,0,H-.12,2.62).rotation.x=.3;bloc(s,W+.3,.18,.03,stm,0,H-.34,3.08);
 for(const x of [-2.7,0,2.7])bloc(s,1.6,.05,.16,new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,1.45,1.15)}),x,H-.05,-1.4);
 for(const [k,x,zz] of [['makarna',4.1,3.3],['simit',3.3,3.65]]){const b=F.carton(k,14);b.position.set(x,0,zz);b.rotation.y=x;s.add(b)}
 A.add(fondre(s));const la=new THREE.PointLight(0xffdfae,14,9,1.4);la.position.set(0,2.6,-.2);A.add(la);
 for(const [k,x,zz,ry,f] of [['cirak',-1.75,-.75,.05,1],['ayse',-1.5,1.25,2.75,1.3],['burak',.15,1.35,-2.2,.9],['mehmet',1.5,1.9,-.5,1.7],['elif',2.35,-.6,.4,1.1]]){const p=F.personne(k);p.g.position.set(x,0,zz);p.g.rotation.y=ry;
  // les parties qui bougent restent à part, chacune fondue
  A.add(p.g);const t=fondre(p.t),bd=fondre(p.bd);for(const [o,n] of [[p.t,t],[p.bd,bd]])o.removeFromParent();const corps=fondre(p.c);p.g.clear();p.g.add(corps);t.position.copy(p.t.position);bd.position.copy(p.bd.position);bd.rotation.copy(p.bd.rotation);corps.add(t,bd);corps.scale.copy(p.c.scale);
  bouge.push(T=>{t.rotation.y=Math.sin(T*.9*f+x)*.32;t.rotation.x=Math.sin(T*1.3*f)*.05;bd.rotation.x=-.35-Math.max(0,Math.sin(T*1.1*f+x*2))*.9;corps.position.y=Math.abs(Math.sin(T*1.5*f))*.015})}
 const ch=F.chat();const cg=fondre(ch);cg.position.set(.9,0,3.1);cg.rotation.y=-.5;cg.scale.setScalar(1.5);A.add(cg);A.scale.setScalar(1.08)}

// ---- 2. Bizim Bakkal 2D : la rue en papier découpé ----
{const charge=new THREE.TextureLoader(),bois=new THREE.MeshLambertMaterial({color:0xb98550});
 const carton=(f,L,H,x,y,z,ombre=.1)=>{const t=charge.load('img/papier/'+f+'.webp',()=>etat.sale=true);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const g=new THREE.Group(),geo=new THREE.PlaneGeometry(L,H).translate(0,H/2,0);
  const s=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:t,color:0,transparent:true,opacity:.38,depthWrite:false}));s.position.set(ombre,-ombre*.6,-.12);g.add(s);
  // tranche du papier, puis la face
  for(const [d,c] of [[-.05,0xcdbb9a],[-.025,0xe7dabd]]){const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:t,color:c,alphaTest:.5,side:THREE.DoubleSide}));m.position.set(d*.5,d*.4,d);g.add(m)}
  g.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:t,color:0xe2e2e2,alphaTest:.5,side:THREE.DoubleSide})));g.position.set(x,y,z);B.add(g);return g};
 const soleil=new THREE.Mesh(new THREE.CircleGeometry(1.15,48),new THREE.MeshBasicMaterial({color:new THREE.Color(1.7,1.25,.5)}));soleil.position.set(1.4,5.7,-4.1);B.add(soleil);
 const loin=carton('loin',12.4,4.13,0,.9,-3.6),rue=carton('rue',11.4,6.46,0,0,-2.5),bout=carton('boutique',5.5,4.88,-.15,0,-.95,.16);
 const sc=new THREE.Group();bloc(sc,l*.98,.1,P*.93,new THREE.MeshLambertMaterial({color:0xcbb79a}),0,.03,0);for(let i=0;i<7;i++)bloc(sc,l*.98,.012,.05,new THREE.MeshLambertMaterial({color:0xa99a86}),0,.09,-3.6+i*1.2);
 // comptoir en carton, bandes comme dans le jeu
 bloc(sc,9.2,1.05,.14,new THREE.MeshLambertMaterial({color:0xc2261d}),0,.55,2.6);bloc(sc,9.2,.1,.16,neons[1],0,.86,2.61);bloc(sc,9.6,.12,1.1,bois,0,1.12,2.3);
 // tringles qui tiennent les personnages, comme dans un théâtre de papier
 for(const z of [1.35,.55])bloc(sc,l*.96,.07,.07,bois,0,.98,z);for(const x of [-1,1])for(const z of [1.35,.55])bloc(sc,.09,1,.09,bois,x*l*.47,.5,z);
 B.add(fondre(sc));
 for(const [k,x,z,h,f] of [['ayse',-3.3,1.5,2.55,1],['kemal',-1.25,.7,2.45,1.25],['hasan',.75,1.5,2.5,.85],['elif',2.55,.7,2.35,1.1],['burak',3.95,1.5,2.5,.95]]){const g=carton(k,h*.8,h,x,1,z);bouge.push(T=>{g.rotation.z=Math.sin(T*1.6*f+x)*.05;g.position.y=1+Math.abs(Math.sin(T*1.6*f+x))*.09})}
 const c=carton('chat',1.35,.9,-4.0,1.16,2.55,.04);bouge.push(T=>{loin.position.x=Math.sin(T*.3)*.18;rue.position.x=Math.sin(T*.3)*-.07;soleil.position.y=5.7+Math.sin(T*.5)*.16;c.scale.y=1+Math.sin(T*1.4)*.025})}

// ---- 3. Apes Strong Together : un morceau de forêt ----
{const haut=(x,z)=>.28+.32*Math.sin(x*.7+1)*Math.cos(z*.6)+.18*Math.sin(x*1.7+z),s=new THREE.PlaneGeometry(l*.99,P*.95,48,40).rotateX(-Math.PI/2),q=s.attributes.position,k=new Float32Array(q.count*3),a=new THREE.Color('#2f7a2c'),b=new THREE.Color('#7cc142'),c=new THREE.Color();
 for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i),bord=Math.abs(x)>l*.49||Math.abs(z)>P*.47;q.setY(i,bord?0:haut(x,z));c.copy(a).lerp(b,borne(haut(x,z)*1.1)).toArray(k,i*3)}s.setAttribute('color',new THREE.BufferAttribute(k,3));s.computeVertexNormals();C.add(new THREE.Mesh(s,new THREE.MeshLambertMaterial({vertexColors:true})));
 // herbe
 const br=new THREE.ConeGeometry(.045,.55,3).translate(0,.24,0),n=2600,h=new THREE.InstancedMesh(br,new THREE.MeshLambertMaterial(),n),m=new THREE.Matrix4(),e=new THREE.Euler(),o=V();
 for(let i=0;i<n;i++){const x=(alea()-.5)*l*.95,z=(alea()-.5)*P*.9,t=.6+alea()*.9;o.set(x,haut(x,z)-.04,z);m.compose(o,new THREE.Quaternion().setFromEuler(e.set((alea()-.5)*.6,alea()*6,(alea()-.5)*.6)),V(t,t,t));h.setMatrixAt(i,m);h.setColorAt(i,c.copy(a).lerp(b,.25+alea()*.75))}C.add(h);
 const {E,matFeuille,matBois}=window.Arbres,mf=new THREE.MeshLambertMaterial({map:matFeuille.map,vertexColors:true,alphaTest:.42,side:THREE.DoubleSide}),mb=new THREE.MeshLambertMaterial({map:matBois.map,vertexColors:true});
 for(const [i,x,z,t,r] of [[0,-3.5,-1.9,.74,.4],[1,3.3,-2.4,.82,2.2],[2,1.1,-3.4,.86,0],[2,-5,1.2,.52,1],[1,-.9,-3.7,.6,4]]){const g=new THREE.Group();g.add(new THREE.Mesh(E[i].pres.bois,mb),new THREE.Mesh(E[i].pres.feuille,mf));g.position.set(x,haut(x,z)-.1,z);g.scale.setScalar(t);g.rotation.y=r;C.add(g)}
 // lianes
 const lb=new THREE.MeshLambertMaterial({color:0x5d7a2e}),liane=(p,r=.05)=>new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(v=>V(...v))),30,r,6),lb);C.add(liane([[-3.4,5.6,-1.6],[-1.6,4.6,-.6],[.2,4.75,-.2],[1.9,4.9,-.9],[3.2,6,-2.2]],.07),liane([[-4.2,4.9,-.6],[-4.25,3.2,-.3],[-4.1,1.9,-.35]]),liane([[3.9,5.3,-1],[4,3.6,-.6],[3.85,2.6,-.7]]));
 const singe=(poil,chapeau,x,z,ry,t)=>{const g=window.Singe.creer();g.poil(poil);if(chapeau)g.chapeau(chapeau);g.racine.position.set(x,haut(x,z),z);g.racine.rotation.y=ry;g.racine.scale.setScalar(t);C.add(g.racine);return g},E0={v:0,repos:0,montee:0,cote:0,elan:0,arme:-1,cri:0};
 const pend=new THREE.Group();pend.position.set(.2,4.72,-.2);C.add(pend);pend.add(liane([[0,0,0],[.03,-1.2,.02],[0,-2.5,0]]));const s1=singe(0,null,0,0,0,1.95);pend.add(s1.racine);s1.racine.position.set(0,-3.75,.12);s1.racine.rotation.y=.3;
 const s2=singe(3,'explorateur',-2.35,2.1,.35,1.85),s3=singe(4,'paille',2.7,1.9,-.45,1.75);
 const anime=(T,dt)=>{const d=dt||2,el=Math.sin(T*1.7);pend.rotation.z=el*.34;s1.anime({...E0,mode:'liane',elan:el,dt:d,t:T});s2.anime({...E0,mode:'sol',repos:3,dt:d,t:T});s3.anime({...E0,mode:'sol',cri:Math.sin(T*.8)>.2?1:0,dt:d,t:T})};bouge.push(anime);
 // bananes
 const ban=new THREE.Mesh(new THREE.TorusGeometry(.3,.085,8,16,2.1),new THREE.MeshStandardMaterial({color:0xffcf24,roughness:.5,emissive:0xffa800,emissiveIntensity:.75}));const lb2=[[-.6,1.35,2.9],[1.2,1.2,3.2],[4.3,1.7,.9],[-4.2,1.6,2.6]].map(p=>{const o=ban.clone();o.position.set(...p);C.add(o);return o});bouge.push(T=>lb2.forEach((o,i)=>{o.rotation.y=T*1.3+i;o.position.y=[1.35,1.2,1.7,1.6][i]+Math.sin(T*2+i)*.1}))}

// ---- Étoiles ----
{const n=1300,p=new Float32Array(n*3),k=new Float32Array(n*3);for(let i=0;i<n;i++){const a=alea()*6.283,y=alea()*2-1,r=Math.sqrt(1-y*y),d=95+alea()*20,v=.15+alea()**4*1.3;p.set([Math.cos(a)*r*d,y*d,-Math.abs(Math.sin(a)*r*d)],i*3);k.set([v*.9,v*.95,v*1.1],i*3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(k,3));scene.add(new THREE.Points(g,new THREE.PointsMaterial({size:.34,vertexColors:true})))}

// ---- Poses : la station entière, puis chaque monde en bas de l'anneau ----
const LUM=[new THREE.Color('#5a7dff'),...TEINTES],tours=[.5,0,-3*pas,-6*pas],cote=[.2,.215,-.215,.215];
function image(dt){
 const p=etat.p,z=Math.min(1,p),t=etat.temps,i=Math.min(2,Math.floor(p));for(const f of bouge)f(t,dt);
 etat.lum.copy(LUM[i]).lerp(LUM[i+1],p-i);
 station.rotation.set(0,(1-z)*.55+z*Math.sin(t*.25)*.05+etat.tour*mix(1,.8,z),0);
 const roue=entre(tours,p)+(1-z)*t*.05;for(const g of station.children)if(g.userData.a===undefined)g.userData.a=g.rotation.z;for(const g of station.children)g.rotation.z=g.userData.a+roue;
 // près d'un monde, la structure s'assombrit : le texte passe devant
 const f=mix(1,.28,z);coque.color.set(0x4c5260).multiplyScalar(f);sombre.color.set(0x1a1d25).multiplyScalar(f);clair.color.set(0x9aa3b5).multiplyScalar(f);blanc.color.setRGB(1.25,1.45,1.9).multiplyScalar(mix(1,.13,z));scene.environmentIntensity=mix(.35,.2,z);
 const demi=Math.tan(Math.PI/12),asp=etat.L/etat.H,E=etat.etroit;
 // vue d'ensemble : toute la roue ; vue d'un monde : le pont du bas remplit la place laissée par le texte
 const d0=E?Math.max(37/(2*demi*asp),128):Math.max(77,41/(2*demi*asp*.62)),d1=E?Math.max(11.6/(2*demi*asp),15/(2*demi)*.75):Math.max(22,12/(2*demi*asp*.56)),saut=Math.sin(Math.PI*(p-i))*(p>1?7:0),d=mix(d0,d1,z)+saut,pi=mix(.3,.085,z),cy=mix(0,-R+2.9,z);
 camera.position.set(0,cy+Math.sin(pi)*d,Math.cos(pi)*d);camera.lookAt(0,cy,0);decaler(E?0:entre(cote,p),E?mix(-.12,-.21,z):mix(-.045,-.03,z));
 accent.color.copy(etat.lum);accent.position.set(5,mix(0,-R+6,z),9);
 scene.background.copy(etat.lum).multiplyScalar(.012);scene.background.r+=.0025;scene.background.g+=.003;scene.background.b+=.007;
}
// un clic sur un monde y emmène
const rayon=new THREE.Raycaster();let x0=0,y0=0;toile.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY});
const sous=e=>{rayon.setFromCamera(new THREE.Vector2(e.clientX/etat.L*2-1,1-e.clientY/etat.H*2),camera);let m=-1,d=1e9;[A,B,C].forEach((g,i)=>{const s=new THREE.Sphere(g.localToWorld(V(0,2.6,0)),4.6),q=rayon.ray.intersectSphere(s,V());if(q&&q.distanceTo(camera.position)<d){d=q.distanceTo(camera.position);m=i}});return m};
toile.addEventListener('pointerup',e=>{if(etat.p<.5&&Math.hypot(e.clientX-x0,e.clientY-y0)<6){const i=sous(e);if(i>=0)document.querySelectorAll('#index a')[i].click()}});
toile.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')toile.style.cursor=etat.p<.5&&sous(e)>=0?'pointer':'grab'});
lancer({image,bloom:[.42,.5,1]});
