// Le monde : relief, rivière, lac, lieux à découvrir, forêt, herbe, ciel. Et ce qui porte le singe.
{
const T=THREE,{alea,hash,lisse,mix,bruit,fbm,Forme,U,habille}=Base,{E,matFeuille,matBois,palme,touffe,C}=Arbres;
const DEMI=400,NB=320,PAS=2*DEMI/NB,BORD=325;
const LIEUX=[
  {id:'temple',x:150,z:-130,r:26},{id:'geant',x:-140,z:-150,r:22},{id:'ile',x:-125,z:95,r:15},
  {id:'champi',x:125,z:150,r:24},{id:'pic',x:-60,z:235,r:20}];
const DEPART={x:-25,z:8}, riviere=z=>60*Math.sin(z/85)+25*Math.sin(z/37+1);

// --- Relief : une grille de hauteurs, la même pour l'image et pour marcher
const hauteur=(x,z)=>{const r=Math.hypot(x,z); let h=3+fbm(x/95+40,z/95+40)*17+fbm(x/26,z/26,3)*2.6-3;
  const plat=(l,y,a,b)=>h=mix(y,h,lisse(a,b,Math.hypot(x-l.x,z-l.z)));
  plat(LIEUX[0],8,20,44);plat(LIEUX[1],8.5,12,34);plat(LIEUX[3],7.5,14,34);plat(DEPART,7,5,18);
  h=mix(-2.6,h,lisse(5,25,Math.abs(x-riviere(z)))); const l=Math.hypot(x+125,z-95); h=mix(-4.5,h,lisse(34,72,l))+7.2*Math.exp(-((l/9)**2));
  h+=26*Math.exp(-((Math.hypot(x+60,z-235)/26)**2)); return h+lisse(300,395,r)**2*(30+26*bruit(x/60+3,z/60));};
const G=new Float32Array((NB+1)**2); for(let j=0;j<=NB;j++)for(let i=0;i<=NB;i++)G[j*(NB+1)+i]=hauteur(-DEMI+i*PAS,-DEMI+j*PAS);
const sol=(x,z)=>{const fx=Math.min(NB-.001,Math.max(0,(x+DEMI)/PAS)),fz=Math.min(NB-.001,Math.max(0,(z+DEMI)/PAS)),i=fx|0,j=fz|0,u=fx-i,v=fz-j,k=j*(NB+1)+i,a=G[k],d=G[k+1],b=G[k+NB+1],c=G[k+NB+2];
  return u+v<1?a+(d-a)*u+(b-a)*v:c+(b-c)*(1-u)+(d-c)*(1-v);};
const coul=new Float32Array(G.length*3); // couleur du sol, reprise par l'herbe
const peint=(P={},fond)=>{const c=new T.Color(),a=C(P.a||'#4f8a2a'),b=C(P.b||'#86ad3a'),s=C(P.s||'#d9c48a'),t=C(P.t||'#6b5a34'),ro=C(P.ro||'#85837a'),mou=C(P.mou||'#3f7030'),ba=P.bandes&&C(P.bandes),F=C(fond||P.t||'#6b5a34');
 for(let j=0;j<=NB;j++)for(let i=0;i<=NB;i++){const k=j*(NB+1)+i,x=-DEMI+i*PAS,z=-DEMI+j*PAS,h=G[k],p=Math.hypot(sol(x+2,z)-sol(x-2,z),sol(x,z+2)-sol(x,z-2))/4;
  c.copy(a).lerp(b,lisse(.35,.7,fbm(x/40+9,z/40))).lerp(mou,lisse(.5,.75,fbm(x/18,z/18+50))*.7).lerp(t,lisse(.62,.8,fbm(x/11+80,z/11,3))*.6).lerp(t,lisse(.7,1.1,p)*.55).lerp(ro,lisse(1.3,1.9,p)).lerp(s,1-lisse(.5,1.5,h)).lerp(F,(1-lisse(-2.5,-.3,h))*.8);if(ba)c.lerp(ba,lisse(.35,.9,p)*lisse(.2,.7,Math.sin(h*2.4+bruit(x/9,z/9)*1.5))*.7);
  coul[k*3]=c.r;coul[k*3+1]=c.g;coul[k*3+2]=c.b;}};peint();
const couleurSol=(x,z)=>(Math.min(NB,Math.max(0,Math.round((z+DEMI)/PAS)))*(NB+1)+Math.min(NB,Math.max(0,Math.round((x+DEMI)/PAS))))*3;

// --- Ce qui porte : arbres, rochers, champignons, piliers, rangés par cases de 16 m
const cases=new Map(), cle=(i,j)=>i*1000+j, range=o=>{const k=cle(Math.floor(o.x/16),Math.floor(o.z/16));(cases.get(k)||cases.set(k,[]).get(k)).push(o);};
const pres=(x,z,n=1)=>{const r=[],i=Math.floor(x/16),j=Math.floor(z/16);for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){const c=cases.get(cle(i+a,j+b));if(c)r.push(...c);}return r;};
const boites=[], arbres=[], bosses=[];
const appuis=o=>{ if(o.br) return o; // calcul au premier passage seulement
  const e=E[o.e],s=o.s,c=Math.cos(o.a)*s,q=Math.sin(o.a)*s,f=(x,y,z)=>[o.x+x*c+z*q,o.y+y*s,o.z-x*q+z*c];
  o.br=e.br.map(b=>({a:f(...b.a),b:f(...b.b),r:b.r*s}));
  o.bl=e.bl.map(b=>{const p=f(b.x,b.y,b.z);return{x:p[0],y:p[1],z:p[2],r:b.r*s,ry:b.ry*s,feuille:true};});
  o.li=e.lianes.map((l,i)=>{const b=o.br[l.s],p=b.a.map((v,j)=>mix(v,b.b[j],l.k)),L=Math.min(10,(p[1]-Math.max(0,sol(p[0],p[2])))*l.L);return{x:p[0],y:p[1],z:p[2],L,o};});
  o.per=o.bl.map(b=>({x:b.x,y:b.y+b.ry*.92,z:b.z,o})).concat(e.br.map((b,i)=>b.nue&&{x:mix(o.br[i].a[0],o.br[i].b[0],.72),y:mix(o.br[i].a[1],o.br[i].b[1],.72)+o.br[i].r,z:mix(o.br[i].a[2],o.br[i].b[2],.72),o,branche:true}).filter(Boolean),o.li.map(l=>({x:l.x,y:l.y-l.L*.82,z:l.z,o,liane:l})));
  return o;};
const arbre=(e,x,z,s,a)=>{const o={e,x,z,y:sol(x,z),s,a,R:E[e].R*s,top:0,id:arbres.length}; o.top=o.y+E[e].H*s; o.haut=o.y+E[e].haut*s; arbres.push(o); range(o); return o;};
{const r=alea(2024); arbre(5,LIEUX[1].x,LIEUX[1].z,1,0); arbre(4,-123,93,1,1); arbre(4,-128,98,.85,3); arbre(3,-14,15,1,.4);
 for(let j=-40;j<=40;j++)for(let i=-40;i<=40;i++){const x=i*8.4+(r()-.5)*5.6,z=j*8.4+(r()-.5)*5.6,k=r(),s=r(),a=r()*6.283,h=sol(x,z),R=Math.hypot(x,z);
  if(R>BORD+12||h<1.1||fbm(x/34+70,z/34+20,2)<.3) continue; if(LIEUX.some(l=>Math.hypot(x-l.x,z-l.z)<l.r*(l.id=='geant'?.75:1.1))||Math.hypot(x-DEPART.x,z-DEPART.z)<8||Math.hypot(x+14,z-15)<8) continue;
  const pente=Math.hypot(sol(x+2,z)-sol(x-2,z),sol(x,z+2)-sol(x,z-2))/4; if(pente>.85) continue;
  const g=fbm(x/60+5,z/60+90,2); let e=h<2.6||k<.05?4:g>.56?(k<.55?2+(s*2|0):s*2|0):k<.16?2+(s*2|0):s*2|0; if(e>1&&e<4&&(i+j)%2) e=s*2|0;
  arbre(e,x,z,.85+s*.32,a);}}

const monde={LIEUX,DEPART,BORD,sol,arbres,boites,pres,appuis,riviere,vue:DEMI,tresors:[],carteId:null,lave:false};let def=null;
// Hauteur de l'appui le plus haut sous (x, z), sans dépasser y : { y, quoi, o }
monde.appui=(x,z,y,liste)=>{let m={y:sol(x,z),quoi:'sol',o:null};
  for(const o of liste){ if(o.e!=null) appuis(o);
    for(const b of o.bl){const d=((x-b.x)**2+(z-b.z)**2)/(b.r*b.r); if(d<.81){const h=b.y+b.ry*.92*Math.sqrt(1-d); if(h>m.y&&h<=y+(b.feuille?.95:b.rebond?.1:.8)) m={y:h,quoi:b.rebond?'champi':b.feuille?'feuille':'roche',o};}}
    for(const b of o.br||[]){const ux=b.b[0]-b.a[0],uz=b.b[2]-b.a[2],l2=ux*ux+uz*uz,k=Math.min(1,Math.max(0,((x-b.a[0])*ux+(z-b.a[2])*uz)/l2)),dx=x-b.a[0]-ux*k,dz=z-b.a[2]-uz*k,w=b.r+.32; if(dx*dx+dz*dz<w*w){const h=mix(b.a[1],b.b[1],k)+b.r*.9; if(h>m.y&&h<=y+.45){const L=Math.sqrt(l2);m={y:h,quoi:'branche',o,ux:ux/L,uz:uz/L};}}}}
  for(const b of boites) if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&b.y1>m.y&&b.y1<=y+.5) m={y:b.y1,quoi:'pierre',o:b};
  return m;};

// Distance parcourue par une balle avant le premier obstacle : troncs, pierres, rochers, sol (les feuilles laissent passer)
let rocs=null;
monde.rayon=(o,d,max)=>{let m=max;const h2=d.x*d.x+d.z*d.z;
  if(h2>1e-6)for(const a of arbres){const x=a.x-o.x,z=a.z-o.z,b=(x*d.x+z*d.z)/h2;if(b<0||b>m+4)continue;const e=x*x+z*z-b*b*h2,R=a.R*.82;if(e>R*R)continue;const t=b-Math.sqrt((R*R-e)/h2),y=o.y+d.y*t;if(t>0&&t<m&&y<a.top&&y>a.y-2)m=t;}
  for(const b of boites){let t0=0,t1=m;for(const[k,p,q]of[['x',b.x0+.15,b.x1-.15],['y',b.y0,b.y1],['z',b.z0+.15,b.z1-.15]]){const i=1/(d[k]||1e-9);let u=(p-o[k])*i,v=(q-o[k])*i;if(u>v)[u,v]=[v,u];if(u>t0)t0=u;if(v<t1)t1=v;}if(t0<t1&&t0>0)m=Math.min(m,t0);}
  rocs??=[...cases.values()].flat().filter(a=>a.e==null).flatMap(a=>a.bl);
  for(const b of rocs){const x=(o.x-b.x)/b.r,y=(o.y-b.y)/b.ry,z=(o.z-b.z)/b.r,u=d.x/b.r,v=d.y/b.ry,w=d.z/b.r,A=u*u+v*v+w*w,B=x*u+y*v+z*w,D=B*B-A*(x*x+y*y+z*z-1);if(D<0)continue;const t=(-B-Math.sqrt(D))/A;if(t>0&&t<m&&!(b.rebond&&o.y+d.y*t<b.y))m=t;}
  for(let t=.6;t<m;t+=.8){const y=o.y+d.y*t;if(d.y>0&&y>70)break;if(y<sol(o.x+d.x*t,o.z+d.z*t)){m=Math.max(.1,t-.4);break;}}
  return m;};

monde.creer=(scene)=>{
  // Sol
  {const g=new T.BufferGeometry(),p=new Float32Array(G.length*3),uv=new Float32Array(G.length*2),ix=[];for(let j=0;j<=NB;j++)for(let i=0;i<=NB;i++){const k=j*(NB+1)+i;p[k*3]=-DEMI+i*PAS;p[k*3+1]=G[k];p[k*3+2]=-DEMI+j*PAS;uv[k*2]=p[k*3]/5;uv[k*2+1]=p[k*3+2]/5;if(i<NB&&j<NB)ix.push(k,k+NB+1,k+1,k+NB+1,k+NB+2,k+1);}
   g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(coul,3));g.setIndex(ix);g.computeVertexNormals();monde.gs=g;
   const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r=alea(3);x.fillStyle='#e4e4e4';x.fillRect(0,0,256,256);for(let k=0;k<2600;k++){const v=175+r()*80|0;x.fillStyle=`rgba(${v},${v},${v},.45)`;x.beginPath();x.ellipse(r()*256,r()*256,1+r()*6,1+r()*3,r()*3,0,7);x.fill();}
   const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(g,new T.MeshLambertMaterial({map:t,vertexColors:true}));m.receiveShadow=true;scene.add(m);}
  // Eau
  {const m=new T.Mesh(new T.PlaneGeometry(2*DEMI,2*DEMI).rotateX(-Math.PI/2),habille(new T.MeshPhongMaterial({color:'#1f7f86',transparent:true,shininess:160,specular:'#fff3cf'}),{eau:true}));m.receiveShadow=true;scene.add(m);monde.eau=m.material;}

  // Temple, piliers, rochers, champignons
  let pierre=new Forme(),r=alea(88),gris=['#9a9784','#8b8f78','#a8a48e'].map(C);const cube=new T.BoxGeometry(1,1,1),mousse=C('#6d8f45');
  const bloc=(x,y,z,l,h,p,c)=>{pierre.ajoute(cube,c||gris[r()*3|0],new T.Matrix4().compose(new T.Vector3(x,y+h/2,z),new T.Quaternion(),new T.Vector3(l,h,p)));boites.push({x0:x-l/2-.15,x1:x+l/2+.15,z0:z-p/2-.15,z1:z+p/2+.15,y0:y,y1:y+h,x,z});};
  {const l=LIEUX[0],y=sol(l.x,l.z); for(let k=0;k<6;k++){const w=23-k*3.4;bloc(l.x,k?y+k*1.25:y-1,l.z,w,k?1.25:2.25,w,k%2?gris[0]:gris[1]);pierre.ajoute(cube,mousse,new T.Matrix4().compose(new T.Vector3(l.x+(r()-.5)*w*.5,y+(k+1)*1.25+.01,l.z+w/2-.5),new T.Quaternion(),new T.Vector3(w*.4,.08,.9)));}
   const h=y+7.5; for(const a of[-1,1])for(const b of[-1,1])bloc(l.x+a*1.9,h,l.z+b*1.9,.7,2.6,.7); bloc(l.x,h+2.6,l.z,5,.6,5); bloc(l.x,h+3.2,l.z,3,.6,3); monde.autel={x:l.x,y:h,z:l.z};
   for(let k=0;k<9;k++){const a=k*.698+.3,d=16.5+(k%3)*2.2,H=2.4+(k*1.7)%3.6,x=l.x+Math.cos(a)*d,z=l.z+Math.sin(a)*d;bloc(x,sol(x,z)-.6,z,1.15,H+.6,1.15);bloc(x,sol(x,z)+H,z,1.6,.35,1.6);const o={x,z,bl:[],br:[],li:[],per:[]};o.per.push({x,y:sol(x,z)+H+.35,z,o});range(o);}}
  const roc=new T.IcosahedronGeometry(1,2);{const P=roc.attributes.position;for(let k=0;k<P.count;k++){const x=P.getX(k),y=P.getY(k),z=P.getZ(k),n=.86+.26*bruit(x*2+9,y*2+z*2.3+9);P.setXYZ(k,x*n,y*n,z*n);}roc.computeVertexNormals();}
  const roc1=new T.IcosahedronGeometry(1,3);
  const rocher=(x,z,s,sy,dy=0)=>{const y=sol(x,z)+dy;pierre.ajoute(roc,gris[r()*3|0],new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),r()*6),new T.Vector3(s,sy,s)));const o={x,z,br:[],li:[],per:[],bl:[{x,y,z,r:s*1.02,ry:sy*1.02}]};if(sy>1.4)o.per.push({x,y:y+sy*.94,z,o});range(o);return y+sy*.94;};
  for(let k=0;k<150;k++){const x=(r()-.5)*610,z=(r()-.5)*610,s=.5+r()*r()*2.2;if(Math.hypot(x,z)<310&&sol(x,z)>-1.5&&!LIEUX.some(l=>Math.hypot(x-l.x,z-l.z)<l.r*.9))rocher(x,z,s,s*.72);}
  {const l=LIEUX[4];monde.guet=rocher(l.x,l.z,4.4,3.4);rocher(l.x+5,l.z+2,2.6,1.7);rocher(l.x-4,l.z-4,2.4,1.5);rocher(l.x+1,l.z-6,1.9,1);}
  const B=new T.SphereGeometry(1,22,9,0,6.2832,0,Math.PI/2),rouge=['#d8432f','#e0672c','#c9365a'].map(C),blanc=C('#fff3dc'),v=new T.Vector3();
  const champi=(x,z,h,R,ton,chap=pierre)=>{const y=sol(x,z);
    pierre.tube([[x,y-.3,z],[x+.08,y+h*.5,z],[x,y+h+.1,z]],[R*.26,R*.18,R*.2],9,blanc);
    chap.ajoute(B,ton,new T.Matrix4().compose(new T.Vector3(x,y+h,z),new T.Quaternion(),new T.Vector3(R,R*.62,R)));pierre.ajoute(B,blanc,new T.Matrix4().makeScale(R*.97,-R*.14,R*.97).setPosition(x,y+h+.02,z));
    for(let i=0;i<11;i++){const u=i*2.4,w=.28+(i/11)*.95;v.set(Math.sin(w)*Math.cos(u),Math.cos(w),Math.sin(w)*Math.sin(u));chap.ajoute(roc,blanc,new T.Matrix4().makeScale(R*.1,R*.05,R*.1).setPosition(x+v.x*R,y+h+v.y*R*.62,z+v.z*R));}
    const o={x,z,br:[],li:[],per:[],bl:[{x,y:y+h,z,r:R*1.08,ry:R*.67,rebond:true}]};o.per.push({x,y:y+h+R*.62,z,o});range(o);return y+h+R*.62;};
  {const l=LIEUX[3];for(let k=0;k<13;k++){const a=k*2.4,d=k?3.2+k*1.05:0,q=champi(l.x+Math.cos(a)*d,l.z+Math.sin(a)*d,k?1+(k*1.37)%3.4:5.4,k?1.2+(k*.77)%1.3:2.7,rouge[k%3]);if(!k)monde.chapeau=q;}}
  const matPierre=habille(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})),matLueur=habille(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})),decor=(g,m,o)=>{const p=new T.Mesh(g,m);p.castShadow=p.receiveShadow=o;p.frustumCulled=false;scene.add(p);return p;};
  const decorBase=decor(pierre.fin(),matPierre,true);

  // Forêt : une seule liste par espèce, remplie avec les arbres proches (détaillés) et lointains (simplifiés)
  const M4=new T.Matrix4(),qy=new T.Quaternion(),Y=new T.Vector3(0,1,0),teinte=new T.Color();
  const teinte1=o=>{M4.compose(new T.Vector3(o.x,o.y,o.z),qy.setFromAxisAngle(Y,o.a),new T.Vector3(o.s,o.s,o.s));o.m=new Float32Array(M4.elements);const k=hash(o.id,7);teinte.setRGB(.86+k*.3,.92+hash(o.id,8)*.14,.85+hash(o.id,9)*.2);o.c=[teinte.r,teinte.g,teinte.b];};arbres.forEach(teinte1);
  const inst=(g,m,n,ombre,recoit=true)=>{const i=new T.InstancedMesh(g,m,n);i.count=0;i.castShadow=ombre;i.receiveShadow=recoit;i.frustumCulled=false;i.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);scene.add(i);return i;};
  const nb=E.map((_,e)=>Math.max(e==5?3:900,arbres.filter(o=>o.e==e).length)), foret=E.map((e,k)=>[[inst(e.pres.bois,matBois,nb[k],true),inst(e.pres.feuille,matFeuille,nb[k],true)],[inst(e.loin.bois,matBois,nb[k],false,false),inst(e.loin.feuille,matFeuille,nb[k],false,false)]]);
  // Lianes
  const gl=new Forme();gl.tube([[0,0,0],[.03,-.33,.02],[-.02,-.66,0],[0,-1,0]],[.05,.045,.045,.05],6,C('#4d6b2a'),C('#6f8f3a'));const matLiane=habille(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  const lianes=inst(gl.fin(),matLiane,400,true); monde.lianeVive=new T.Mesh(lianes.geometry,matLiane);monde.lianeVive.castShadow=true;monde.lianeVive.visible=false;scene.add(monde.lianeVive);
  // Herbe, fougères, fleurs autour du singe
  const gh=new Forme();{const a=alea(4),c1=C('#8f8f8f'),c2=C('#ffffff');for(let k=0;k<9;k++){const w=a()*6.283,d=a()*.32,x=Math.cos(w)*d,z=Math.sin(w)*d,t=a()*3.14,l=.045,h=.34+a()*.34,px=Math.cos(t)*l,pz=Math.sin(t)*l,bx=(a()-.5)*.3,bz=(a()-.5)*.3;
    const i=[gh.pt(x-px,-.05,z-pz,0,1,0,0,0,c1),gh.pt(x+px,-.05,z+pz,0,1,0,0,0,c1),gh.pt(x-px*.8+bx*.4,h*.55,z-pz*.8+bz*.4,0,1,0,0,0,c2),gh.pt(x+px*.8+bx*.4,h*.55,z+pz*.8+bz*.4,0,1,0,0,0,c2),gh.pt(x+bx,h,z+bz,0,1,0,0,0,c2)];gh.i.push(i[0],i[1],i[2],i[1],i[3],i[2],i[2],i[3],i[4]);}}
  const ventH='float hh=max(0.,position.y);transformed.x+=hh*hh*.35*sin(uT*2.+ip.x*.6+ip.z*.4);vec3 ec=ip-uJ;float pp=(1.-smoothstep(.2,1.3,length(ec.xz)))*step(abs(ec.y),1.6);transformed.xz+=normalize(ec.xz+.001)*pp*hh*.9;transformed.y*=1.-pp*.5;';
  const herbe=inst(gh.fin(),habille(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),{feuille:true,vent:ventH}),7000,false);
  const gf=new Forme();for(let k=0;k<8;k++)palme(gf,[0,0,0],k*.785+(k%2)*.2,1.15,.24,1.05-(k%3)*.2,C('#2f7030'),C('#8cc746'),5);const fougeres=inst(gf.fin(),matFeuille,900,true);
  const gp=new Forme();{const a=alea(6),b=C('#4c8a30'),bl=C('#ffffff'),jn=C('#ffd64a');for(let k=0;k<5;k++){const x=(a()-.5)*.7,z=(a()-.5)*.7,h=.35+a()*.3;gp.tube([[x,0,z],[x,h,z]],[.015,.012],3,b);for(let i=0;i<5;i++){const u=i*1.2566,c=Math.cos(u),s=Math.sin(u),q=[gp.pt(x,h,z,0,1,0,0,0,bl),gp.pt(x+c*.07-s*.05,h+.03,z+s*.07+c*.05,0,1,0,0,0,bl),gp.pt(x+c*.13,h+.02,z+s*.13,0,1,0,0,0,bl),gp.pt(x+c*.07+s*.05,h+.03,z+s*.07-c*.05,0,1,0,0,0,bl)];gp.i.push(q[0],q[1],q[2],q[0],q[2],q[3]);}gp.ajoute(new T.SphereGeometry(.035,6,4),jn,new T.Matrix4().makeTranslation(x,h+.03,z));}}
  const fleurs=inst(gp.fin(),habille(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),{vent:ventH}),500,false), petales=['#ff7eb0','#ffffff','#b58bff','#ff9a4a','#ffe05e'].map(C);

  const pose=(i,x,y,z,s,a,c)=>{if(i.count>=i.instanceMatrix.count)return;const e=i.instanceMatrix.array,k=i.count*16,co=Math.cos(a)*s,si=Math.sin(a)*s;e[k]=co;e[k+1]=0;e[k+2]=-si;e[k+3]=0;e[k+4]=0;e[k+5]=s;e[k+6]=0;e[k+7]=0;e[k+8]=si;e[k+9]=0;e[k+10]=co;e[k+11]=0;e[k+12]=x;e[k+13]=y;e[k+14]=z;e[k+15]=1;i.instanceColor.array.set(c,i.count*3);i.count++;};
  const fini=i=>{i.instanceMatrix.needsUpdate=i.instanceColor.needsUpdate=true;i.visible=i.count>0;};
  let ax=1e9,az=1e9,hx=1e9,hz=1e9; monde.reg={loin:240,herbe:26,haut:1};
  monde.refaire=()=>{ax=hx=1e9;};
  monde.autour=(x,z,lc=[])=>{const cachee=lc.map(l=>l.x+','+l.z).join();
    if(Math.hypot(x-ax,z-az)>5||monde.cachee!=cachee){ax=x;az=z;monde.cachee=cachee;const R=monde.reg.loin**2; for(const f of foret)for(const n of f)for(const i of n)i.count=0; lianes.count=0;
      for(const o of arbres){const d=(o.x-x)**2+(o.z-z)**2;if(d>R&&o.e!=5)continue;const n=foret[o.e][d<62*62||o.e==5&&d<130*130?0:1];for(const i of n){if(i.count>=i.instanceMatrix.count)continue;i.instanceMatrix.array.set(o.m,i.count*16);i.instanceColor.array.set(o.c,i.count*3);i.count++;}
        if(d<8100&&E[o.e].lianes.length)for(const l of appuis(o).li)if(!lc.includes(l)&&lianes.count<400){pose(lianes,l.x,l.y,l.z,1,0,[1,1,1]);lianes.instanceMatrix.array[(lianes.count-1)*16+5]=l.L;}}
      for(const f of foret)for(const n of f)n.forEach(fini);fini(lianes);}
    if(Math.hypot(x-hx,z-hz)>3){hx=x;hz=z;herbe.count=fougeres.count=fleurs.count=0;const R=monde.reg.herbe,p=.72,c=[0,0,0];
      if(def?.herbe!==false)for(let j=Math.floor((z-R)/p);j<=(z+R)/p;j++)for(let i=Math.floor((x-R)/p);i<=(x+R)/p;i++){const X=(i+hash(i,j))*p,Z=(j+hash(j,i+9))*p,d=Math.hypot(X-x,Z-z);if(d>R)continue;const h=sol(X,Z);if(h<.95)continue;const k=couleurSol(X,Z);if(!def?.herbe&&coul[k+1]<coul[k]*1.12)continue;if(boites.some(b=>X>b.x0&&X<b.x1&&Z>b.z0&&Z<b.z1))continue;c[0]=coul[k]*1.25;c[1]=coul[k+1]*1.25;c[2]=coul[k+2]*1.1;pose(herbe,X,h,Z,monde.reg.haut*(.7+hash(i+3,j)*.75)*(1-lisse(R*.65,R,d)*.9),hash(i,j+5)*6,c);}
      const q=3.1,F=R*1.7;for(let j=Math.floor((z-F)/q);j<=(z+F)/q;j++)for(let i=Math.floor((x-F)/q);i<=(x+F)/q;i++){const v=hash(i+500,j),X=(i+hash(i,j+77))*q,Z=(j+hash(i+77,j))*q,d=Math.hypot(X-x,Z-z),h=sol(X,Z);if(d>F||h<1.1||boites.some(b=>X>b.x0&&X<b.x1&&Z>b.z0&&Z<b.z1))continue;const s=1-lisse(F*.7,F,d)*.95;if(v<.3){if(def?.fougeres!==false)pose(fougeres,X,h-.03,Z,(.6+v*2.4)*s*(monde.reg.haut<1?.6:1),v*60,[1,1,1]);}else if(v>.72&&def?.fleurs!==false&&bruit(X/14,Z/14)>.45){const P=petales[bruit(X/20+4,Z/20)*4.99|0];pose(fleurs,X,h,Z,(.8+v*.5)*s,v*50,[P.r,P.g,P.b]);}}
      [herbe,fougeres,fleurs].forEach(fini);}
  };

  // --- Ciel et lumière. t : 0 lever, 0,25 midi, 0,5 coucher, 0,75 minuit
  const ciel=new T.Mesh(new T.SphereGeometry(700,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{haut:{value:new T.Vector3()},bas:{value:new T.Vector3()},feu:{value:new T.Vector3()},sol:{value:new T.Vector3()},nuit:{value:0},uT:U.uT},
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;uniform vec3 haut,bas,feu,sol;uniform float nuit,uT;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(bas,haut,smoothstep(.03,.55,y+.12*sin(v.x*3.+v.z*2.)*y));float s=max(dot(v,sol),0.);
      c+=feu*(pow(s,6.)*.28+pow(s,60.)*.35)*(1.-nuit); c=mix(c,vec3(1.,.97,.85),smoothstep(.9988,.9993,s)*(1.-nuit)); vec3 lu=normalize(vec3(-sol.x,-sol.y,sol.z)); float l=max(dot(v,lu),0.); c+=nuit*(smoothstep(.9990,.9994,l)*vec3(.9,.92,.85)+pow(l,90.)*.18);
      vec2 g=v.xz/(y+.12); vec2 e=floor(v.xz/(y+.35)*95.); c+=nuit*step(.9972,h(e))*y*1.3*(.6+.4*sin(uT*2.+h(e+3.)*40.));
      vec2 p=g*1.1+uT*.006; float f=n(p)*.5+n(p*2.1+4.)*.27+n(p*4.3+9.)*.15+n(p*9.)*.08; float k=smoothstep(.52,.78,f)*smoothstep(.14,.4,y);
      c=mix(c,mix(vec3(1.),bas,.25)*(1.-nuit*.82)+feu*.12*(1.-nuit),k*.82); gl_FragColor=vec4(c,1.);}`}));ciel.frustumCulled=false;ciel.renderOrder=-1;scene.add(ciel);
  scene.fog=new T.FogExp2('#cfe3df',.0072);
  const soleil=new T.DirectionalLight('#fff',3),amb=new T.HemisphereLight('#fff','#fff',1.5);soleil.castShadow=true;soleil.shadow.mapSize.set(2048,2048);Object.assign(soleil.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:170});soleil.shadow.bias=-.0006;soleil.shadow.normalBias=.06;soleil.shadow.camera.updateProjectionMatrix();scene.add(soleil,soleil.target,amb);monde.soleil=soleil;
  const tr=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255), K=[ // hauteur du soleil, ciel haut, horizon, halo, lumière, force, ambiance, sol, force
    [-.25,'#0c1a3a','#24405c','#000000','#a9c0ff',1.25,'#7f9cdc','#34483a',1.75],[-.04,'#33477e','#c9879a','#ff8a55','#ff9d70',.35,'#93a0d0','#4b4a3a',1.25],[.12,'#5b8fd0','#ffd9a8','#ffb060','#ffc489',2.3,'#b9cdf0','#6f6a42',1.45],[.45,'#3d8fd8','#cfe9ea','#fff0c0','#fff0d2',3.3,'#cfe6ff','#7d8a4e',1.7]].map(k=>k.map(v=>typeof v=='string'?tr(v):v));
  let air=null;const vA=new T.Vector3();
  monde.heure=(t,p)=>{const a=t*Math.PI*2,e=Math.sin(a);let i=0;while(i<K.length-2&&e>K[i+1][0])i++;const A=K[i],B=K[i+1],k=lisse(A[0],B[0],e),m=j=>Array.isArray(A[j])?A[j].map((v,q)=>mix(v,B[j][q],k)):mix(A[j],B[j],k),u=ciel.material.uniforms,S=T.SRGBColorSpace;
    const h=m(2);u.haut.value.fromArray(m(1));u.bas.value.fromArray(h);u.feu.value.fromArray(m(3));u.sol.value.set(Math.cos(a)*.82,e,.42).normalize();u.nuit.value=1-lisse(-.25,.02,e);monde.nuit=u.nuit.value;
    scene.fog.color.setRGB(...h,S);U.uHor.value.setRGB(...h,S);if(air){const n=Math.max(.16,1-u.nuit.value*.8),k=air[1];for(const[c,f]of[[u.bas.value,k],[u.haut.value,k*.5]])c.lerp(vA.fromArray(air[0]).multiplyScalar(n),f);const q=u.bas.value;scene.fog.color.setRGB(q.x,q.y,q.z,S);U.uHor.value.copy(scene.fog.color);}soleil.color.setRGB(...m(4),S);soleil.intensity=m(5)*Math.max(.02,Math.abs(lisse(-.1,0,e)-.5)*2);amb.color.setRGB(...m(6),S);amb.groundColor.setRGB(...m(7),S);amb.intensity=m(8)*(def?.clarte||1);
    const d=u.sol.value,lune=e<-.05,x=Math.round(p.x),y=Math.round(p.y),z=Math.round(p.z);soleil.target.position.set(x,y,z);soleil.position.set(x+(lune?-1:1)*d.x*80,y+Math.max(.2,lune?-d.y:d.y)*80,z+d.z*80);ciel.position.copy(p);};

  // --- Changer de carte. d : description (voir cartes.js), ou null pour la forêt de la balade
  const P=monde.gs.attributes,foretBase={G:G.slice(),coul:coul.slice(),n:P.normal.array.slice(),arbres:[...arbres],boites:[...boites],cases:[...cases].map(([k,v])=>[k,[...v]])};let decors=[];
  monde.charge=(id,d=null)=>{if(monde.carteId===id)return;monde.carteId=id;def=d;rocs=null;plan=null;monde.tresors=[];monde.lave=!!d?.eau?.lave;monde.vue=d?130:DEMI;
    for(const m of decors){scene.remove(m);m.geometry.dispose();}decors=[];decorBase.visible=!d;cases.clear();arbres.length=boites.length=0;
    const w=monde.eau,e=d?.eau,f=d?.feuille;w.color.set(e?.couleur||'#1f7f86');w.emissive.set(e?.lueur||'#000000');U.uTeinte.value.set(1,1,1,0);if(f){const c=C(f[0]);U.uTeinte.value.set(c.r,c.g,c.b,f[1]);}scene.fog.density=d?.brume||.0072;air=d?.air?[tr(d.air[0]),d.air[1]]:null;
    if(!d){G.set(foretBase.G);coul.set(foretBase.coul);arbres.push(...foretBase.arbres);boites.push(...foretBase.boites);for(const[k,v]of foretBase.cases)cases.set(k,[...v]);}
    else{for(let j=0;j<=NB;j++)for(let i=0;i<=NB;i++)G[j*(NB+1)+i]=d.h(-DEMI+i*PAS,-DEMI+j*PAS);peint(d.sol,e?.fond);
      pierre=new Forme();const lueur=new Forme(),loin=[];r=alea(4242);gris=(d.gris||['#9a9784','#8b8f78','#a8a48e']).map(C);
      const m={sol,rocher,bloc:(x,y,z,l,h,p,c)=>bloc(x,y,z,l,h,p,c&&C(c)),champi:(x,z,h,R,c,luit)=>{champi(x,z,h,R,C(c),luit?lueur:pierre);loin.push([x,z,1]);},evite:(x,z,q)=>loin.push([x,z,q]),libre:(x,z,q)=>!loin.some(l=>Math.hypot(l[0]-x,l[1]-z)<l[2]+q),tresor:(x,y,z)=>monde.tresors.push({x,y,z}),
        mousse:(x,y,z,l,p)=>pierre.ajoute(cube,mousse,new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion(),new T.Vector3(l,.09,p))),
        perche:(x,y,z)=>{const o={x,z,bl:[],br:[],li:[],per:[]};o.per.push({x,y,z,o});range(o);},
        dome:(x,z,R,c)=>{const y=sol(x,z)-R*.12;pierre.ajoute(roc1,C(c),new T.Matrix4().makeScale(R,R*.85,R).setPosition(x,y,z));const o={x,z,br:[],li:[],per:[],bl:[{x,y,z,r:R*1.02,ry:R*.87}]};o.per.push({x,y:y+R*.8,z,o});range(o);loin.push([x,z,R]);}};
      d.decor?.(m,alea(777));const A=d.arbres,q=alea(2025);for(const[x,z]of A.geants||[])if(sol(x,z)>.6&&m.libre(x,z,5))arbre(5,x,z,1,0),loin.push([x,z,5]);
      for(let j=-23;j<=23;j++)for(let i=-23;i<=23;i++){const x=i*8.4+(q()-.5)*5.6,z=j*8.4+(q()-.5)*5.6,k=q(),s=q(),a=q()*6.283,t=q(),h=sol(x,z);if(Math.hypot(x,z)>195||h<1.1||t>A.dens||fbm(x/34+70,z/34+20,2)<A.trou)continue;
        const pente=Math.hypot(sol(x+2,z)-sol(x-2,z),sol(x,z+2)-sol(x,z-2))/4;if(pente>(A.pente||.85)||loin.some(l=>Math.hypot(x-l[0],z-l[1])<l[2]+1.2)||boites.some(b=>x>b.x0-.9&&x<b.x1+.9&&z>b.z0-.9&&z<b.z1+.9))continue;const p=A.esp,b=s*2|0;arbre(A.palmes!==false&&h<2.4?4:k<p[0]?b:k<p[0]+p[1]?2+b:p[2]?4:b,x,z,.85+s*.32,a);}
      arbres.forEach(teinte1);decors.push(decor(pierre.fin(),matPierre,true));if(lueur.i.length)decors.push(decor(lueur.fin(),matLueur,false));}
    const p=P.position.array;for(let k=0;k<G.length;k++)p[k*3+1]=G[k];if(d)monde.gs.computeVertexNormals();else P.normal.array.set(foretBase.n);P.position.needsUpdate=P.color.needsUpdate=P.normal.needsUpdate=true;monde.refaire();};
  return monde;
};

// Carte dessinée d'après le relief
let plan=null;const canal=v=>255*Math.pow(Math.min(1,Math.max(0,v)),1/2.2);
monde.carte=()=>{if(plan)return plan;const c=document.createElement('canvas');c.width=c.height=NB+1;const x=c.getContext('2d'),d=x.createImageData(NB+1,NB+1);
  for(let k=0;k<G.length;k++){const h=G[k],o=G[k-1]??h,l=1+Math.max(-.35,Math.min(.35,(h-o)*.35)),p=h<0?[70,165,178]:h<1.2?[232,212,150]:h>34?[176,170,150]:[128,176,88];for(let i=0;i<3;i++)d.data[k*4+i]=def&&h>=0?canal(coul[k*3+i])*l:def&&def.eau?.couleur?parseInt(def.eau.couleur.slice(1+i*2,3+i*2),16)*(1+Math.max(-4,h)*.05):p[i]*(h<0?1+h*.05:l);d.data[k*4+3]=255;}
  x.putImageData(d,0,0);const g=document.createElement('canvas');g.width=g.height=c.width*3;const y=g.getContext('2d');const V=monde.vue,e=g.width/(2*V),s=V/PAS;y.imageSmoothingQuality='high';y.drawImage(c,NB/2-s,NB/2-s,2*s,2*s,0,0,g.width,g.height);const f=def?.feuille&&'#'+C(f1[0]).lerp(C(def.feuille[0]),def.feuille[1]).multiplyScalar(.75).getHexString(),X=v=>(v+V)*e;for(const o of arbres){y.fillStyle=f||(o.e==4?'#6fae45':o.e>1?'#2f6b35':'#478a38');y.beginPath();y.arc(X(o.x),X(o.z),(o.e==5?15:3.6)*(def?1.8:1),0,7);y.fill();}y.fillStyle='#b9b39b';for(const b of boites)y.fillRect(X(b.x0),X(b.z0),(b.x1-b.x0)*e,(b.z1-b.z0)*e);return plan=g;};const f1=['#478a38'];
monde.DEMI=DEMI; window.Monde=monde;
}
