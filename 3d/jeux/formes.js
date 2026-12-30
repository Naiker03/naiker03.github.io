// Copie du jeu Bizim Bakkal 3D (formes.js), avec la police du site.
// Modèles 3D : articles, meubles, cartons, personnages. Tout est construit par le code, sans fichier externe.
{
const T=THREE, C=c=>new T.Color(c), mats={};
const mat=(c,o)=>mats[c+(o?JSON.stringify(o):'')]??=new T.MeshLambertMaterial({color:c,...o});
const tex=(w,h,f,rep)=>{ const c=document.createElement('canvas'); c.width=w;c.height=h; f(c.getContext('2d'),w,h); const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; t.anisotropy=4; if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep);} return t; };
const bloc=(p,w,h,d,m,x=0,y=0,z=0,ry=0)=>{ const b=new T.Mesh(new T.BoxGeometry(w,h,d),typeof m=='string'?mat(m):m); b.position.set(x,y,z); b.rotation.y=ry; b.castShadow=b.receiveShadow=true; p.add(b); return b; };
const rond=(p,g,m,x=0,y=0,z=0,s)=>{ const b=new T.Mesh(g,typeof m=='string'?mat(m):m); b.position.set(x,y,z); if(s) b.scale.set(...s); b.castShadow=true; p.add(b); return b; };
const ecrit=(g,t,x,y,s,c,max)=>{ g.fillStyle=c; g.textAlign='center'; g.textBaseline='middle'; do g.font=`800 ${s}px Archivo,Arial,sans-serif`; while(max&&g.measureText(t).width>max&&s-->8); g.fillText(t,x,y); };

// ---- Articles. d: largeur, hauteur, profondeur (m) ; e: pile max ; z: type de meuble ; lot: pièces par carton
const A={
  ekmek:{d:[.27,.1,.115],e:3,z:'pain',lot:12}, simit:{d:[.17,.045,.17],e:5,z:'pain',lot:12}, pide:{d:[.27,.05,.24],e:5,z:'pain',lot:12},
  su:{d:[.09,.25,.09],z:'boisson',lot:12,f:'bout',c:'#9fd8f0',b:'#1b6fc2',l:'#1b6fc2'}, gazoz:{d:[.09,.24,.09],z:'boisson',lot:12,f:'bout',c:'#e9d25f',b:'#d23b2f',l:'#1f9a56'},
  biskuvi:{d:[.19,.07,.08],e:4,z:'sec',lot:12,f:'boite',c:'#d8352a',l:'#f2c230',t:'#7a1a12'}, sakiz:{d:[.11,.035,.07],e:6,z:'sec',lot:20,f:'boite',c:'#f36fa4',l:'#fff',t:'#c2367a'},
  makarna:{d:[.14,.22,.08],z:'sec',lot:12,f:'sac',c:'#2f6fc0',l:'#f2c230',t:'#1c3f73'}, cay:{d:[.135,.2,.09],z:'sec',lot:8,f:'sac',c:'#a3201d',l:'#e9b949',t:'#6d1210'},
  cekirdek:{d:[.14,.21,.07],z:'sec',lot:12,f:'sac',c:'#222226',l:'#f2c230',t:'#222226'}, seker:{d:[.125,.19,.09],z:'sec',lot:10,f:'boite',c:'#f7f7f2',l:'#2b7fc4'},
  salca:{d:[.13,.15,.13],e:2,z:'sec',lot:8,f:'cons',c:'#c92a1e',l:'#fff3d8',t:'#c92a1e'}, yag:{d:[.14,.28,.1],z:'sec',lot:8,f:'bidon',c:'#f4c22e',b:'#2c8b45',l:'#2c8b45'},
  sut:{d:[.095,.22,.095],z:'froid',lot:12,f:'brique',c:'#f5fafc',l:'#2e86c9'}, yumurta:{d:[.28,.075,.13],e:4,z:'froid',lot:8}, yogurt:{d:[.17,.13,.17],e:2,z:'froid',lot:8,f:'pot',c:'#fafcfc',b:'#2c9a63',l:'#2c9a63'},
  ayran:{d:[.085,.12,.085],e:2,z:'froid',lot:16,f:'pot',c:'#fafcfc',b:'#c9d5dc',l:'#2272b8'}, peynir:{d:[.18,.09,.13],e:3,z:'froid',lot:6,f:'boite',c:'#fffdf4',l:'#5aa9d6'}, sucuk:{d:[.17,.05,.2],e:4,z:'froid',lot:6},
  domates:{d:[.095,.085,.095],e:2,z:'legume',lot:20}, gazete:{d:[.27,.022,.2],e:9,z:'sec',lot:15}, deterjan:{d:[.17,.26,.1],z:'sec',lot:6,f:'bidon',c:'#6a3fb0',b:'#f2c230',l:'#fff',t:'#6a3fb0'},
  kolonya:{d:[.09,.21,.08],z:'sec',lot:8,f:'bout',c:'#d9dd76',b:'#c79a35',l:'#fffef2',t:'#8a6a16'}, dondurma:{d:[.1,.035,.2],e:4,z:'gel',lot:16,f:'boite',c:'#f7a8c0',l:'#fff4d6',t:'#a8406a'}, lokum:{d:[.2,.055,.15],e:5,z:'sec',lot:8,f:'boite',c:'#8c1f4a',l:'#f3c661',t:'#8c1f4a'},
};
// Assemble des morceaux en une seule géométrie colorée (une seule étiquette par article)
const fusion=l=>{ const P=[],N=[],U=[],K=[]; for(const [g0,c,lab] of l){ const g=g0.index?g0.toNonIndexed():g0, p=g.attributes.position, n=g.attributes.normal, u=g.attributes.uv, q=C(c), w=C('#fff');
    for(let i=0;i<p.count;i++){ P.push(p.getX(i),p.getY(i),p.getZ(i)); N.push(n.getX(i),n.getY(i),n.getZ(i)); const face=Math.floor(i/6), L=lab=='cyl'||lab=='face'&&face>=4;
      if(L){ U.push(lab=='cyl'?u.getX(i)*2+.5:u.getX(i), .12+u.getY(i)*.88); K.push(w.r,w.g,w.b); } else { U.push(.5,.03); K.push(q.r,q.g,q.b); } } }
  const G=new T.BufferGeometry(); for(const [k,a,s] of [['position',P,3],['normal',N,3],['uv',U,2],['color',K,3]]) G.setAttribute(k,new T.Float32BufferAttribute(a,s)); return G; };
const bx=(w,h,d,x=0,y=0,z=0)=>new T.BoxGeometry(w,h,d).translate(x,y+h/2,z), cy=(a,b,h,y=0,n=12,o=false)=>new T.CylinderGeometry(a,b,h,n,1,o).translate(0,y+h/2,0), sp=(r,x,y,z,sx=1,sy=1,sz=1)=>new T.SphereGeometry(r,10,8).scale(sx,sy,sz).translate(x,y,z);
const FORME={
  bout:([w,h],a)=>{const r=w*.46;return[[cy(r,r,h*.62),a.c],[cy(r*1.02,r*1.02,h*.28,h*.17,14,true),'#fff','cyl'],[cy(r*.36,r,h*.2,h*.62),a.c],[cy(r*.36,r*.36,h*.08,h*.82),a.c],[cy(r*.44,r*.44,h*.1,h*.9),a.b]]},
  boite:([w,h,d],a)=>[[bx(w*.97,h*.98,d*.96),a.c,'face']],
  sac:([w,h,d],a)=>[[bx(w*.94,h*.86,d*.9),a.c,'face'],[bx(w*.9,h*.12,d*.25,0,h*.86),a.l]],
  cons:([w,h],a)=>{const r=w*.47;return[[cy(r,r,h*.96),'#d4d4d0'],[cy(r*1.01,r*1.01,h*.8,h*.08,16,true),'#fff','cyl']]},
  bidon:([w,h,d],a)=>[[bx(w*.94,h*.8,d*.92),a.c,'face'],[bx(w*.5,h*.06,d*.5,0,h*.8),a.c],[cy(d*.24,d*.24,h*.13,h*.86),a.b]],
  brique:([w,h,d],a)=>[[bx(w*.95,h*.76,d*.95),a.c,'face'],[new T.CylinderGeometry(w*.06,w*.66,h*.16,4,1).rotateY(.785).translate(0,h*.84,0),'#dbe9f2'],[bx(w*.9,h*.07,w*.08,0,h*.92),'#cfe0ec']],
  pot:([w,h],a)=>[[cy(w*.47,w*.36,h*.9),a.c],[cy(w*.462,w*.39,h*.6,h*.2,16,true),'#fff','cyl'],[cy(w*.49,w*.49,h*.07,h*.9),a.b]],
};
const SPE={
  ekmek:([w,h,d])=>[[sp(.5,0,h*.45,0,w,h*.95,d),'#d08434'],[sp(.5,0,h*.52,0,w*.9,h*.92,d*.8),'#e3a04c'],...[-1,0,1].map(i=>[new T.BoxGeometry(d*.09,.008,d*.62).rotateY(.5).translate(i*w*.22,h*(.985-Math.abs(i)*.09),0),'#f9dfae'])],
  simit:([w,h])=>[[new T.TorusGeometry(w*.35,h*.47,8,18).rotateX(1.5708).translate(0,h*.5,0),'#b4621f'],...[...Array(18)].map((_,i)=>[bx(.008,.004,.005,Math.cos(i*.35)*w*(.32+i%3*.03),h*.9,Math.sin(i*.35)*w*(.32+i%3*.03)),'#fbe6b8'])],
  pide:([w,h,d])=>[[sp(.5,0,h*.45,0,w,h*.9,d),'#c98338'],[sp(.5,0,h*.55,0,w*.82,h*.82,d*.82),'#ecb766'],...[-1,0,1].flatMap(i=>[[bx(w*.62,.004,.007,0,h*.94,i*d*.17),'#b9762c'],[bx(.007,.004,d*.62,i*w*.17,h*.94),'#b9762c']])],
  yumurta:([w,h,d])=>[[bx(w*.97,h*.5,d*.95),'#8fa39a'],...[0,1,2,3,4,5].flatMap(i=>[-1,1].map(j=>[sp(d*.19,(i-2.5)*w*.157,h*.55,j*d*.23,1,1.25,1),'#efc79c']))],
  sucuk:([w,h,d])=>[[new T.TorusGeometry(w*.34,h*.44,8,14,4.6).rotateX(1.5708).rotateY(-.8).translate(0,h*.5,0),'#8a2620'],[bx(.02,.02,.05,0,h*.4,d*.36),'#e9ddc4']],
  domates:([w,h])=>[[sp(w*.48,0,h*.48,0,1,.9,1),'#dc3a28'],[bx(w*.4,.006,.012,0,h*.88),'#3f8f3a'],[bx(.012,.006,w*.4,0,h*.88),'#3f8f3a']],
  gazete:([w,h,d])=>[[bx(w*.97,h*.9,d*.97),'#eee9da'],[bx(w*.9,.002,d*.18,0,h*.9,-d*.34),'#c42a22'],[bx(w*.4,.002,d*.45,-w*.22,h*.9,d*.06),'#8fa5b0'],...[0,1,2,3].map(i=>[bx(w*.4,.002,.008,w*.23,h*.9,-d*.12+i*d*.13),'#7d7a70'])],
};
const cache={};
const article=k=>cache[k]??=(()=>{ const a=A[k], n=Moteur.P[k].n, g=fusion(a.f?FORME[a.f](a.d,a):SPE[k](a.d));
  const map=tex(128,128,(x,w,h)=>{ x.fillStyle='#fff'; x.fillRect(0,0,w,h); if(!a.f) return; const cyl=['bout','cons','pot'].includes(a.f); x.fillStyle=cyl?a.l:a.c; x.fillRect(0,0,w,112); if(!cyl){ x.fillStyle=a.l; x.fillRect(0,30,w,50); } ecrit(x,n,64,cyl?58:56,34,a.t||'#fff',cyl?64:118); },[1,1]);
  return {g, m:new T.MeshLambertMaterial({map,vertexColors:true})}; })();

// ---- Meubles : niv = hauteur de chaque étage, nx = cases par étage, hs/ds = hauteur et profondeur utiles
const F={
  etagere:{n:['Étagère','Raf'],w:1.25,d:.5,h:1.95,niv:[.14,.59,1.04,1.49],nx:2,hs:.38,ds:.44,z:['sec','boisson'],c:300,t:['Produits secs et boissons. 8 cases.','Kuru gıda ve içecek. 8 göz.']},
  pain:{n:['Présentoir à pain','Ekmek dolabı'],w:1.25,d:.62,h:1.55,niv:[.32,.72,1.12],nx:2,hs:.34,ds:.52,z:['pain'],c:220,t:['Pain, simit et pide. 6 cases.','Ekmek, simit ve pide. 6 göz.']},
  frigo:{n:['Vitrine réfrigérée','Soğutucu dolap'],w:1.3,d:.72,h:2.05,niv:[.24,.67,1.1,1.53],nx:2,hs:.36,ds:.52,z:['froid','boisson'],c:800,t:['Lait, œufs, fromage, boissons. 8 cases.','Süt, yumurta, peynir, içecek. 8 göz.']},
  cageot:{n:['Étal à légumes','Sebze tezgâhı'],w:1.25,d:.72,h:.95,niv:[.62],nx:2,hs:.3,ds:.58,z:['legume'],c:180,t:['Pour les tomates. 2 cases.','Domates için. 2 göz.']},
  bac:{n:['Bac à glaces','Dondurma dolabı'],w:1.3,d:.72,h:.95,niv:[.6],nx:3,hs:.28,ds:.54,z:['gel'],c:600,t:['Pour les glaces. 3 cases.','Dondurma için. 3 göz.']},
  plante:{n:['Plante verte','Salon bitkisi'],w:.5,d:.5,h:1.4,niv:[],nx:0,z:[],c:90,deco:1,t:['Décoration : attire un peu plus de monde.','Süs: biraz daha fazla müşteri çeker.']},
  banc:{n:['Table et tabourets','Çay masası'],w:1.1,d:.6,h:.7,niv:[],nx:0,z:[],c:160,deco:1,t:['Décoration : un coin thé pour les habitués.','Süs: müdavimler için çay köşesi.']},
};
const larg=f=>(f.w-.06)/f.nx;
const place=(k,f)=>{ const [w,h,d]=A[k].d, W=larg(f)-.03, nx=Math.max(1,Math.floor(W/w)), nz=Math.max(1,Math.floor(f.ds/d)), ny=Math.max(1,Math.min(A[k].e||1,Math.floor(f.hs/h))); return {nx,ny,nz,cap:Math.min(30,nx*ny*nz),w,h,d,W}; };
const casePos=(f,i)=>{ const nv=Math.floor(i/f.nx), c=i%f.nx; return [(c-(f.nx-1)/2)*larg(f), f.niv[nv], .02]; };
const matrices=(k,n,nx,ny,w,h,d,W,D)=>{ const l=[],pas=W/nx; for(let i=0;i<n;i++){ const a=i%nx,b=Math.floor(i/nx)%ny,c=Math.floor(i/nx/ny); l.push(new T.Matrix4().makeTranslation((a-(nx-1)/2)*pas,b*h,D/2-d*(c+.5))); } return l; };
const lot=(k,l)=>{ const {g,m}=article(k), I=new T.InstancedMesh(g,m,l.length); l.forEach((x,i)=>I.setMatrixAt(i,x)); I.computeBoundingSphere(); I.castShadow=false; I.receiveShadow=true; I.raycast=()=>{}; return I; };
const lotCase=(k,f)=>{ const p=place(k,f); return lot(k,matrices(k,p.cap,p.nx,p.ny,p.w,p.h,p.d,p.W,f.ds)); };
const ombreTex=()=>ombreTex.t??=tex(64,64,(x)=>{ const g=x.createRadialGradient(32,32,6,32,32,32); g.addColorStop(0,'#000a'); g.addColorStop(.6,'#0005'); g.addColorStop(1,'#0000'); x.fillStyle=g; x.fillRect(0,0,64,64); });
const ombre=(p,w,d)=>{ const m=new T.Mesh(new T.PlaneGeometry(w,d),mats.omb??=new T.MeshBasicMaterial({map:ombreTex(),transparent:true,depthWrite:false})); m.rotation.x=-Math.PI/2; m.position.y=.008; m.raycast=()=>{}; p.add(m); };
const meuble=t=>{ const f=F[t], g=new T.Group(), {w,d,h}=f; ombre(g,w*1.35,d*1.8);
  if(t=='etagere'){ const m='#2a8f90',b='#e8d9ba'; bloc(g,w,h,.03,b,0,h/2,-d/2+.015); for(const s of [-1,1]) bloc(g,.03,h,d,m,s*(w/2-.015),h/2,0); bloc(g,w,.1,d,m,0,.05,0); for(const y of f.niv) { bloc(g,w-.06,.03,d-.02,'#f4ead2',0,y-.015,0); bloc(g,w-.06,.06,.015,'#c2261d',0,y-.03,d/2-.005); } bloc(g,w,.12,.04,'#c2261d',0,h+.02,-d/2+.04); }
  if(t=='pain'){ const m='#8a5528',b='#c48a4e'; bloc(g,w,h,.03,b,0,h/2,-d/2+.015); for(const s of [-1,1]) bloc(g,.04,h,d,m,s*(w/2-.02),h/2,0); bloc(g,w,.24,d,m,0,.14,0); for(const y of f.niv){ bloc(g,w-.08,.03,d-.03,b,0,y-.015,0); bloc(g,w-.08,.07,.02,m,0,y-.01,d/2-.01); } bloc(g,w+.04,.05,d+.02,m,0,h,0); }
  if(t=='frigo'){ const m='#e9eef0',n='#25526b'; bloc(g,w,h,.05,'#dfeef5',0,h/2,-d/2+.025); for(const s of [-1,1]) bloc(g,.05,h,d,m,s*(w/2-.025),h/2,0); bloc(g,w,.2,d,n,0,.1,0); bloc(g,w,.16,d,n,0,h-.03,0); bloc(g,w-.12,.03,.05,new T.MeshBasicMaterial({color:'#f4fdff'}),0,h-.125,d/2-.08); for(const y of f.niv){ bloc(g,w-.1,.02,d-.08,new T.MeshLambertMaterial({color:'#cfe6ef',transparent:true,opacity:.75}),0,y-.012,0); bloc(g,w-.1,.05,.015,n,0,y-.02,d/2-.03); } }
  if(t=='cageot'){ const m='#8a5528',b='#c98f50'; for(const x of [-1,1]) for(const z of [-1,1]) bloc(g,.06,.55,.06,m,x*(w/2-.05),.28,z*(d/2-.06)); bloc(g,w,.05,d,b,0,.585,0); for(const x of [-1,0,1]) bloc(g,.03,.14,d,b,x*(w/2-.015),.68,0); for(const z of [-1,1]) bloc(g,w,.12,.03,b,0,.67,z*(d/2-.015)); }
  if(t=='bac'){ const m='#f2f6f8'; bloc(g,w,.56,d,m,0,.32,0); bloc(g,w,.12,.01,'#f27ba0',0,.4,d/2+.004); for(const x of [-1,1]) bloc(g,.05,.32,d,m,x*(w/2-.025),.76,0); for(const z of [-1,1]) bloc(g,w,.32,.05,m,0,.76,z*(d/2-.025)); bloc(g,w-.1,.01,d-.1,'#cfe9f5',0,.601,0); const v=bloc(g,w*.5,.015,d-.06,new T.MeshLambertMaterial({color:'#dff3fb',transparent:true,opacity:.35}),-w/4,.93,0); v.castShadow=false; }
  if(t=='plante'){ rond(g,new T.CylinderGeometry(.2,.15,.36,14),'#b5532f',0,.18,0); for(let i=0;i<11;i++){ const l=rond(g,new T.SphereGeometry(.5,8,6),i%2?'#2f7d3a':'#46984a',Math.cos(i*2.4)*.13,.7+i*.05,Math.sin(i*2.4)*.13,[.1,.52,.24]); l.rotation.set(Math.sin(i*2.4)*.55,i*2.4,-Math.cos(i*2.4)*.55); } }
  if(t=='banc'){ rond(g,new T.CylinderGeometry(.27,.27,.03,18),'#c98f50',0,.6,0); rond(g,new T.CylinderGeometry(.03,.12,.6,8),'#5b371b',0,.3,0); for(const x of [-1,1]){ rond(g,new T.CylinderGeometry(.15,.15,.05,14),'#c2261d',x*.42,.4,0); rond(g,new T.CylinderGeometry(.11,.14,.38,6),'#8a5528',x*.42,.19,0); } const v=the(); v.position.set(.08,.615,.05); g.add(v); }
  return g; };
const the=()=>{ const g=new T.Group(); rond(g,new T.CylinderGeometry(.045,.04,.008,14),'#fff',0,.004,0); rond(g,new T.LatheGeometry([[0,.01],[.02,.01],[.024,.03],[.018,.05],[.026,.075]].map(a=>new T.Vector2(...a)),12),'#b8401a',0,0,0); return g; };

// ---- Cartons
const cartTex={};
const carton=(k,n)=>{ const g=new T.Group(), W=.52,H=.3,D=.38, c='#c39a63';
  const t=cartTex[k||'']??=tex(256,150,(x,w,h)=>{ x.fillStyle=c; x.fillRect(0,0,w,h); x.fillStyle='#0000000d'; for(let i=0;i<40;i++) x.fillRect(0,i*4,w,1.5); x.fillStyle='#e2c795'; x.fillRect(w/2-14,0,28,20); if(k) ecrit(x,Moteur.P[k].n,w/2,82,58,'#4b2c14',230); });
  const fa=mats['ct'+k]??=new T.MeshLambertMaterial({map:t});
  for(const s of [-1,1]){ bloc(g,W,H,.012,fa,0,H/2,s*(D/2)); bloc(g,.012,H,D,c,s*W/2,H/2,0); const v=bloc(g,.012,.16,D,'#b0854f',s*(W/2+.07),H-.03,0); v.rotation.z=s*.9; }
  bloc(g,W,.012,D,'#a87d49',0,.006,0); g.userData.n=null;
  if(k){ const [w,h,d]=A[k].d, nx=Math.max(1,Math.floor(.5/w)), nz=Math.max(1,Math.floor(.36/d)), max=A[k].lot*2, ny=Math.ceil(max/nx/nz); const l=[]; for(let i=0;i<max;i++){ const a=i%nx,b=Math.floor(i/nx)%nz,e=Math.floor(i/nx/nz); l.push(new T.Matrix4().makeTranslation((a-(nx-1)/2)*.5/nx,.012+e*Math.min(h,.36/ny),(b-(nz-1)/2)*.36/nz)); } const I=lot(k,l); I.count=n; g.add(I); g.userData.n=I; }
  return g; };
const colis=t=>{ const g=new T.Group(), n=F[t].n; const m=new T.MeshLambertMaterial({map:tex(256,256,(x,w,h)=>{ x.fillStyle='#b88c55'; x.fillRect(0,0,w,h); x.fillStyle='#e2c795'; x.fillRect(110,0,36,h); x.fillStyle='#fff8ea'; x.fillRect(20,80,216,96); ecrit(x,n[0],128,110,34,'#c2261d',200); ecrit(x,n[1],128,150,28,'#4b2c14',200); })}); bloc(g,.9,.7,.3,m,0,.35,0); return g; };

// ---- Personnages
const Q={
  ayse:{p:'#eab994',v:'#7a4a86',j:'#4a3a5a',foulard:'#d2453e',lun:1,jupe:1}, kemal:{p:'#e3ad86',v:'#8a6f4d',j:'#5a5046',ch:'#e8e6e0',mou:1,cas:'#6a5a48'}, elif:{p:'#f0c3a0',v:'#f0b429',j:'#35507a',ch:'#4a2a1c',long:1},
  hasan:{p:'#cf9468',v:'#2d4a6b',j:'#3a3a40',ch:'#1f1a18',mou:1,lunt:1}, zeynep:{p:'#f0c6a6',v:'#fbfbf8',j:'#2f6f78',ch:'#2b1c18',carre:1,lun:1,blouse:1}, cemal:{p:'#c98c60',v:'#e8772e',j:'#44546a',ch:'#3a2a22',mou:1,casque:1},
  burak:{p:'#dba57c',v:'#1d3b8f',j:'#26282e',ch:'#2a1c16',barbe:1,echarpe:'#f2cf2c'}, nuri:{p:'#e2ab84',v:'#2c3038',j:'#2c3038',ch:'#8a8a88',mou:1,degarni:1,cravate:'#b3202c'}, derya:{p:'#eebd98',v:'#1f8a70',j:'#3b4a6b',ch:'#7a3a1e',carre:1},
  mehmet:{p:'#e6b48c',v:'#2f7fc9',j:'#4a4038',ch:'#2a1c16',enf:.7,cart:'#d8352a'}, selin:{p:'#f2c8a8',v:'#f27ba0',j:'#f27ba0',ch:'#5a3018',enf:.66,couettes:1,jupe:1},
  cirak:{p:'#e0b08a',v:'#c2261d',j:'#2a2c30',ch:'#3a2418',tablier:1,enf:.93},
};
const S=(r,a=14,b=10)=>new T.SphereGeometry(r,a,b), demi=(r,k=.5)=>new T.SphereGeometry(r,16,10,0,6.2832,0,Math.PI*k);
const personne=k=>{ const q=Q[k], g=new T.Group(), c=new T.Group(); g.add(c); ombre(g,.75,.75); if(q.enf) c.scale.setScalar(q.enf);
  const membre=(x,y,r,l,m,bout,by)=>{ const p=new T.Group(); p.position.set(x,y,0); rond(p,new T.CapsuleGeometry(r,l,3,8),m,0,-l/2,0); rond(p,S(r*1.15,8,6),bout,0,-l-by,bout=='#2a2220'?.03:0,bout=='#2a2220'?[1,.7,1.6]:null); c.add(p); return p; };
  const jg=membre(-.095,.78,.075,.62,q.j,'#2a2220',.09), jd=membre(.095,.78,.075,.62,q.j,'#2a2220',.09);
  rond(c,new T.CylinderGeometry(.19,.21,.55,14),q.v,0,1.07,0,[1,1,.72]); rond(c,S(.19),q.v,0,1.34,0,[1.08,.42,.75]); if(q.jupe) rond(c,new T.CylinderGeometry(.2,.29,.48,14),q.j,0,.66,0,[1,1,.85]);
  if(q.blouse) rond(c,new T.CylinderGeometry(.215,.24,.4,14),q.v,0,.72,0,[1,1,.75]); if(q.tablier) bloc(c,.3,.62,.02,'#fff8ea',0,.92,.155);
  if(q.casque){ bloc(c,.4,.05,.31,'#fdf6b8',0,1.0,0); bloc(c,.4,.05,.31,'#fdf6b8',0,1.16,0); } if(q.cravate){ bloc(c,.13,.2,.01,'#fff',0,1.31,.139); bloc(c,.05,.3,.015,q.cravate,0,1.22,.15); }
  if(q.echarpe){ rond(c,new T.TorusGeometry(.13,.045,8,16).rotateX(1.57),q.echarpe,0,1.41,0); bloc(c,.09,.34,.03,q.echarpe,.08,1.24,.155); bloc(c,.092,.06,.032,q.v,.08,1.2,.157); } if(q.cart) bloc(c,.32,.42,.16,q.cart,0,1.13,-.22);
  const bg=membre(-.245,1.33,.052,.44,q.v,q.p,.06), bd=membre(.245,1.33,.052,.44,q.v,q.p,.06); bg.rotation.z=-.1; bd.rotation.z=.1;
  rond(c,new T.CylinderGeometry(.06,.07,.12,10),q.p,0,1.43,0);
  const t=new T.Group(); t.position.set(0,1.62,0); c.add(t); rond(t,S(.165,20,16),q.p,0,0,0,[.95,1.1,.98]);
  for(const s of [-1,1]){ rond(t,S(.015,8,8),'#2a1a14',s*.055,.015,.152,[1,1.3,.6]); rond(t,S(.005,6,6),'#fff',s*.055-.004,.023,.162); const e=bloc(t,.06,.013,.012,q.mou||q.degarni?(q.ch||'#444'):(q.ch||'#5a4638'),s*.06,.072,.147); e.rotation.z=-s*.12; if(!q.foulard) rond(t,S(.034,8,6),q.p,s*.158,-.005,0,[.5,1,.8]); }
  rond(t,S(.026,8,8),q.p,0,-.02,.165,[.8,1.1,1]); const bo=rond(t,new T.TorusGeometry(.036,.0065,6,12,2.3).rotateZ(-2.72),'#8a332a',0,-.055,.15); bo.rotation.x=.25;
  if(q.mou) for(const s of [-1,1]) rond(t,S(.036,8,6),q.ch,s*.03,-.058,.152,[1.15,.45,.5]).rotation.z=-s*.25; if(q.barbe) rond(t,S(.15,14,10),q.ch,0,-.075,.022,[1,.72,.96]), bo.position.z=.17, bo.position.y=-.06;
  if(q.ch&&!q.foulard){ if(q.degarni){ for(const s of [-1,1]) rond(t,S(.06,8,8),q.ch,s*.135,.02,-.05,[.6,1.1,1.5]); } else { const h=rond(t,demi(.178,.5),q.ch,0,.035,-.012,[1,1.02,1.02]); h.rotation.x=-.28; rond(t,S(.16,12,10),q.ch,0,.0,-.045,[1.02,1,.86]); } }
  if(q.long) rond(t,S(.17,12,10),q.ch,0,-.16,-.075,[1,1.6,.6]); if(q.carre) rond(t,S(.18,12,10),q.ch,0,-.05,-.05,[1.08,1.05,.82]); if(q.couettes) for(const s of [-1,1]){ rond(t,S(.065,8,8),q.ch,s*.2,-.05,-.03,[.8,1.5,.8]); rond(t,S(.028,8,8),'#fff',s*.175,.03,-.03); }
  if(q.foulard){ rond(t,S(.19,16,12),q.foulard,0,.012,-.032,[1,1.1,.98]); rond(t,new T.CylinderGeometry(.13,.23,.2,14),q.foulard,0,-.2,-.01,[1,1,.85]); }
  if(q.cas){ rond(t,S(.185,14,8),q.cas,0,.115,.0,[1.06,.42,1.12]); rond(t,S(.13,12,6),'#4c4034',0,.08,.13,[1,.16,.8]); } if(q.casque){ rond(t,demi(.195),'#f6c92b',0,.055,0); rond(t,new T.CylinderGeometry(.235,.235,.015,18),'#e0b01c',0,.058,.015); }
  if(q.lun||q.lunt) for(const s of [-1,1]){ const l=new T.Mesh(new T.TorusGeometry(.036,.0035,6,18),mat(q.lunt?'#15181c':'#6b4a3a')); l.position.set(s*.055,q.lunt?.13:.015,q.lunt?.13:.168); t.add(l); }
  return {g,c,jg,jd,bg,bd,t}; };
const marche=(v,ph,on)=>{ const a=on?Math.sin(ph)*.55:0; v.jg.rotation.x=a; v.jd.rotation.x=-a; v.bg.rotation.x=v.porte?-1.1:-a*.8; v.bd.rotation.x=v.porte?-1.1:a*.8; v.c.position.y=on?Math.abs(Math.cos(ph))*.03:0; };
const chat=()=>{ const g=new T.Group(), c='#8b8f98'; ombre(g,.6,.45); rond(g,S(.13),c,0,.12,0,[1.55,.9,.95]); rond(g,S(.085),'#a2a6af',.21,.17,.03); for(const s of [-1,1]){ const o=rond(g,new T.ConeGeometry(.03,.06,4),'#a2a6af',.21,.255,.03+s*.045); rond(g,S(.012,6,6),'#d9e86a',.285,.185,.03+s*.035); } for(let i=0;i<3;i++) rond(g,new T.TorusGeometry(.118,.012,5,12),'#6f737c',-.09+i*.08,.12,0).rotation.y=1.57; const q=rond(g,new T.TorusGeometry(.13,.024,6,12,3),'#6f737c',-.13,.04,.08); q.rotation.x=1.57; return g; };
window.Formes={A,F,tex,mat,bloc,rond,ecrit,article,meuble,place,casePos,larg,lotCase,carton,colis,personne,marche,chat,the,ombre,S};
}
