// Le jeu : déplacements du singe, bonds d'arbre en arbre, caméra, bananes, menus.
{
const T=THREE,W=Monde,X=Sons,{U,alea,lisse}=Base,$=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const CLE='ouistiti',lire=()=>{try{return JSON.parse(localStorage.getItem(CLE))||{};}catch(e){return{};}},S=Object.assign({b:[],o:[],lieux:[],rec:0,chap:'aucun',p:null,t:.09,nom:'',poil:0},lire());S.reg=Object.assign({son:true,qual:matchMedia('(pointer:coarse)').matches?1:2,souris:1,jour:true,robots:1,secousses:true,carte:0,tourne:true},S.reg);
const sauve=()=>{if(!combat.actif){S.p=[j.p.x,j.p.y,j.p.z].map(v=>+v.toFixed(2));S.t=heure;}try{localStorage.setItem(CLE,JSON.stringify(S));}catch(e){}};

let ren;try{ren=new T.WebGLRenderer({antialias:true});}catch(e){$('ecran').innerHTML='<p class="attente">'+txt('sans3d')+'</p>';throw e;}
ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.05;$('vue').append(ren.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.1,900);W.creer(scene);const singe=Singe.creer();scene.add(singe.racine);const faune=Faune.creer(scene);
const taille=()=>{ren.setPixelRatio(Math.min(devicePixelRatio,[.75,1,1.5][S.reg.qual-1]));ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();};addEventListener('resize',taille);
const regle=()=>{X.actif(S.reg.son);W.reg.loin=[150,240,320][S.reg.qual-1];W.reg.herbe=[14,26,32][S.reg.qual-1];ren.shadowMap.enabled=W.soleil.castShadow=S.reg.qual>1;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true;});W.refaire();singe.chapeau(S.chap);singe.poil(S.poil);taille();};

// --- Bananes
const BA=[],r=alea(777);
{const l=W.arbres.filter(o=>Math.hypot(o.x,o.z)<305),d=o=>Math.hypot(o.x-W.DEPART.x,o.z-W.DEPART.z),pr=[...l].sort((a,b)=>d(a)-d(b)).slice(0,14),pris=new Set();for(let k=0;k<120;k++){let o;do o=k<8?pr[r()*14|0]:l[r()*l.length|0];while(pris.has(o));pris.add(o);const p=W.appuis(o).per.filter(p=>!p.liane),q=p[r()*p.length|0];BA.push({x:q.x,y:q.y+.75,z:q.z,id:k});}
 const L=W.LIEUX,ile=W.arbres.find(o=>o.e==4&&Math.hypot(o.x+123,o.z-93)<.1),g=W.arbres[0];[[W.autel.x,W.autel.y+.7,W.autel.z],[g.x,g.haut+.9,g.z],[ile.x,ile.haut+.8,ile.z],[L[3].x,W.chapeau+4.5,L[3].z],[L[4].x,W.guet+.9,L[4].z]].forEach((p,k)=>BA.push({x:p[0],y:p[1],z:p[2],id:k,or:true}));}
const gb=new Base.Forme();for(let k=0;k<3;k++){const a=(k-1)*.55,p=[];for(let i=0;i<=5;i++){const u=i/5;p.push([Math.sin(a)*(u*.3)+a*.05,.2-u*.42+u*u*.12,Math.cos(a)*(Math.sin(u*2.6)*.17)]);}gb.tube(p,[.018,.05,.062,.06,.045,.016],7,new T.Color('#ffd52e'),new T.Color('#ffcf1f'));}gb.tube([[0,.18,0],[0,.29,-.02]],[.03,.022],6,new T.Color('#7c6a24'));
const bg=gb.fin(),bI=new T.InstancedMesh(bg,new T.MeshStandardMaterial({vertexColors:true,roughness:.5,emissive:'#6b4a00',emissiveIntensity:.55,side:T.DoubleSide}),120),bO=new T.InstancedMesh(bg,new T.MeshStandardMaterial({vertexColors:true,metalness:.5,roughness:.22,emissive:'#ffb000',emissiveIntensity:.6,side:T.DoubleSide}),5);for(const m of[bI,bO]){m.frustumCulled=false;m.castShadow=true;scene.add(m);}
const eu=(b)=>(b.or?S.o:S.b).includes(b.id);

// --- Particules de feuilles et repère de saut
const PN=90,pt=new T.InstancedMesh(new T.PlaneGeometry(.13,.08),new T.MeshLambertMaterial({side:T.DoubleSide}),PN),pa=[...Array(PN)].map(()=>({v:0,p:V(),d:V(),a:0}));pt.frustumCulled=false;for(let k=0;k<PN;k++)pt.setColorAt(k,new T.Color('#fff'));scene.add(pt);let pi=0;
const gerbe=(p,n,f,c)=>{for(let k=0;k<n;k++){const o=pa[pi=(pi+1)%PN];o.v=1+Math.random()*.9;o.p.set(p.x+(Math.random()-.5)*.8,p.y+.1,p.z+(Math.random()-.5)*.8);o.d.set((Math.random()-.5)*f,Math.random()*f*.7,(Math.random()-.5)*f);o.a=Math.random()*9;pt.setColorAt(pi,tmpC.set(c[Math.random()*c.length|0]));}pt.instanceColor.needsUpdate=true;},tmpC=new T.Color(),VERT=['#6fae35','#9bcc45','#3f8a30'],EAU=['#e4fbff','#a8e4ee'],BRUN=['#8a6b43','#a98d5c'];
const rep=new T.Mesh(new T.RingGeometry(.42,.56,28).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#ffe14a',transparent:true,opacity:.95,depthTest:false,fog:false,side:T.DoubleSide,toneMapped:false}));rep.renderOrder=5;rep.visible=false;scene.add(rep);

// --- Le singe : j.etat = sol | air | vol | grimpe | liane | nage
const j={p:V(),v:V(),etat:'sol',cap:2.4,repos:0,cri:0,dec:0,serie:0,sur:{quoi:'sol'},sol:0};
const cv={yaw:2.2,pit:.28,d:6,dv:6,p:V()}; let heure=S.t,temps=0,mode='titre',cible=null,vive=null,quitte=0,pasD=0,nbB=0;
const touche={},tac={x:0,z:0,saute:false}; const ici=V(),h1=V(),h2=V(),q1=new T.Quaternion(),q2=new T.Quaternion(),Yh=V(0,1,0);
const place=(x,y,z)=>{j.p.set(x,y,z);j.v.set(0,0,0);j.etat='air';j.dec=0;cv.p.copy(j.p);W.refaire();};
const depart=()=>place(W.DEPART.x,W.sol(W.DEPART.x,W.DEPART.z)+.05,W.DEPART.z);
S.p?place(S.p[0],S.p[1]+.1,S.p[2]):depart();
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const G=22;

const entree=()=>{if(combat.actif&&!combat.vivant)return{f:0,d:0,n:0,x:0,z:0,court:false};let f=(touche.KeyW||touche.ArrowUp?1:0)-(touche.KeyS||touche.ArrowDown?1:0)+tac.z,d=(touche.KeyD||touche.ArrowRight?1:0)-(touche.KeyA||touche.ArrowLeft?1:0)+tac.x;const n=Math.hypot(f,d);if(n>1){f/=n;d/=n;}const s=Math.sin(cv.yaw),c=Math.cos(cv.yaw);return{f,d,n:Math.min(1,n),x:s*f-c*d,z:c*f+s*d,court:!!(touche.ShiftLeft||touche.ShiftRight||tac.court)};};

// Cherche l'appui vers lequel bondir : dans la direction voulue, à portée, sans tronc en travers
const chercheCible=(e,liste)=>{const p=j.p,a=e.n>.2?Math.atan2(e.x,e.z):cv.yaw,vise=-cv.pit+.2,auSol=j.etat=='sol'&&(j.sur.quoi=='sol'||j.sur.quoi=='pierre')||j.etat=='nage',T1=[];
  for(const o of liste){if(o.e!=null)W.appuis(o);for(const q of o.per){const dx=q.x-p.x,dz=q.z-p.z,dy=q.y-p.y,D=Math.hypot(dx,dz);if(combat.actif&&!combat.dans(q.x,q.z,2))continue;if(D<3||dy>(auSol?4.7:5.4)||dy<-17||D>(auSol?10:17.5)-Math.max(0,dy)*1.1)continue;if(q.liane&&(q.liane==quitte.l||auSol&&dy>3))continue;
    const da=Math.abs(angle(Math.atan2(dx,dz)-a));if(da>.72)continue;T1.push({q,D,dy,c:da*1.5+Math.abs(Math.atan2(dy,D)-vise)*.65+Math.abs(D-8.5)*.03+(q.liane?.12:0)+(cible&&cible.q==q?-.12:0)});}}
  T1.sort((a,b)=>a.c-b.c); for(const c of T1.slice(0,7)){const dx=c.q.x-p.x,dz=c.q.z-p.z,l=c.D*c.D;let ok=true;for(const o of liste){if(o.R==null)continue;const k=((o.x-p.x)*dx+(o.z-p.z)*dz)/l;if(k<.02||k>.97)continue;const m=o==c.q.o||o==j.o?.55:1;if(Math.hypot(p.x+dx*k-o.x,p.z+dz*k-o.z)<o.R*m+.12&&p.y+c.dy*k+1.5<o.top-.3){ok=false;break;}}if(ok)return c;}
  return null;};
const bondit=c=>{const q=c.q,h=Math.max(c.dy,0)+1.3+c.D*.11,vy=Math.sqrt(2*G*h),t=vy/G+Math.sqrt(2*(h-c.dy)/G);j.v.set((q.x-j.p.x)/t,vy,(q.z-j.p.z)/t);j.bond={q,t,de:j.p.clone(),v0:j.v.clone(),k:0};if(j.sur.quoi=='feuille'||j.etat=='grimpe')gerbe(j.p,9,3,VERT);j.etat='vol';j.cap=Math.atan2(j.v.x,j.v.z);cible=null;X.elan();};
const compte=o=>{if(combat.actif||!o||o.e==null||o==j.der)return;j.der=o;j.serie++;if(j.serie>S.rec)S.rec=j.serie;if(j.serie>1){$('serie').textContent=txt('serie',j.serie);$('serie').className='on';}};
const finSerie=()=>{if(j.serie>=5&&!combat.actif)dit(txt(j.serie==S.rec?'belleRecord':'belle',j.serie));j.serie=0;j.der=null;$('serie').className='';};
const poseSur=(m,vy)=>{j.sur=m;if(m.quoi=='champi'){j.v.y=16.5;j.etat='air';j.p.y+=.05;X.rebond();gerbe(j.p,6,3,['#fff3dc','#ff8a6a']);return;}
  j.etat='sol';j.p.y=m.y;j.v.y=0;j.sol=0;j.tasse=Math.min(1,-vy/14);if(m.quoi=='feuille'){X.feuilles();gerbe(j.p,vy<-5?14:4,4,VERT);}else{X.bois();if(vy<-9)gerbe(j.p,6,2.5,BRUN);}if(m.quoi=='sol')finSerie();else compte(m.o);};
const agrippe=(o,a)=>{j.etat='grimpe';j.o=o;j.a=a;j.v.set(0,0,0);j.montee=j.cote=0;X.bois();compte(o);};
const prend=l=>{const a=V(l.x,l.y,l.z),R=Math.min(l.L+1,Math.max(2.3,l.y-j.p.y)),d=V(j.p.x-l.x,-Math.sqrt(Math.max(1,R*R-(j.p.x-l.x)**2-(j.p.z-l.z)**2)),j.p.z-l.z).normalize(),v=j.v.clone().multiplyScalar(.8);v.addScaledVector(d,-v.dot(d));vive={l,a,d,v,R,tenue:true};j.etat='liane';X.liane();compte(l.o);};

const saute=()=>{if(mode!='jeu'||combat.actif&&!combat.vivant)return;const e=entree();
  if(j.etat=='sol'||j.etat=='nage'||j.etat=='grimpe'||j.etat=='liane'){
    const c=cible; if(j.etat=='liane'){vive.tenue=false;quitte={l:vive.l,t:.7};j.v.copy(vive.v).multiplyScalar(1.1);j.v.y+=5.5;}
    if(c){bondit(c);return;}
    if(j.etat=='grimpe'){const a=j.a;j.v.set(Math.sin(a)*6,7,Math.cos(a)*6);j.bloc=.35;}else if(j.etat!='liane'){j.v.y=j.etat=='nage'?7.5:9.6;j.p.y+=.05;}
    j.etat='air';X.saut();}
};

const pas=dt=>{const e=entree(),p=j.p,v=j.v,liste=W.pres(p.x,p.z);
  j.cri=Math.max(0,j.cri-dt);j.bloc=Math.max(0,(j.bloc||0)-dt);if(quitte&&(quitte.t-=dt)<0)quitte=0;const fr=Math.min(1,dt*12);
  if(j.etat=='sol'||j.etat=='nage'||j.etat=='air'){
    const nage=j.etat=='nage',sol=j.etat=='sol',vit=nage?3.4:e.court?9.2:5.4,ac=sol?11:nage?4:2.6;let wx=e.x*vit,wz=e.z*vit;
    if(sol&&j.sur.quoi=='branche'){const s=j.sur,d=wx*s.ux+wz*s.uz;if(Math.abs(d)>Math.hypot(wx,wz)*.45){wx=s.ux*d*.8;wz=s.uz*d*.8;}}
    if(sol||nage||e.n>.1){const k=1-Math.exp(-ac*dt);v.x+=(wx-v.x)*k;v.z+=(wz-v.z)*k;}
    if(!sol&&!nage)v.y-=G*dt;else v.y=0;
    const av=p.y;p.x+=v.x*dt;p.z+=v.z*dt;p.y+=v.y*dt;
    // troncs : on bute dessus, ou on s'y accroche si on pousse vers lui
    for(const o of liste){if(o.R==null||p.y>o.top-.4||p.y<o.y-3)continue;const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz)||.01,R=o.R*(1-.5*lisse(0,1,(p.y-o.y)/(o.top-o.y)))+.3;if(d<R){if(!nage&&!j.bloc&&e.n>.3&&-(e.x*dx+e.z*dz)/d>.55*e.n){agrippe(o,Math.atan2(dx,dz));return;}p.x=o.x+dx/d*R;p.z=o.z+dz/d*R;}}
    for(const b of W.boites){if(p.x<b.x0-.2||p.x>b.x1+.2||p.z<b.z0-.2||p.z>b.z1+.2||av>=b.y1-.5||p.y+1<b.y0)continue;const c=[p.x-b.x0+.2,b.x1+.2-p.x,p.z-b.z0+.2,b.z1+.2-p.z],i=c.indexOf(Math.min(...c));if(i<2){p.x+=i?c[1]:-c[0];v.x=0;}else{p.z+=i==3?c[3]:-c[2];v.z=0;}}
    const R=Math.hypot(p.x,p.z);if(R>W.BORD){p.x*=W.BORD/R;p.z*=W.BORD/R;}
    if(combat.actif)combat.borne(p);
    const m=W.appui(p.x,p.z,Math.max(av,p.y)+.02,liste);
    if(m.quoi=='sol'&&m.y<-.75&&p.y<=-.5){if(!nage){j.etat='nage';if(v.y<-3||sol){X.plouf();gerbe(p.clone().setY(.1),16,5,EAU);}finSerie();}p.y+=(-.55-p.y)*Math.min(1,dt*9);v.y=0;j.sur=m;}
    else if(nage){j.etat='sol';j.sur=m;p.y=Math.max(m.y,-.55);}
    else if(sol){if(m.y>p.y-.55){j.dec-=m.y-p.y;p.y=m.y;j.sur=m;if(m.quoi=='champi')poseSur(m,-1);}else{j.etat='air';j.sur={quoi:'air'};}}
    else if(v.y<=0&&p.y<=m.y)poseSur(m,v.y);
    j.sol+=dt;const w=Math.hypot(v.x,v.z);if(w>.5&&e.n>.1)j.cap+=angle(Math.atan2(v.x,v.z)-j.cap)*fr;j.repos=w<.4&&j.etat=='sol'?j.repos+dt:0;
    if(j.etat=='sol'&&w>1){pasD+=w*dt;if(pasD>1.5){pasD=0;X.pas(j.sur.quoi);}}
    if(j.etat=='air'&&!quitte)for(const o of liste)if(o.li?.length)for(const l of o.li){const hy=l.y-p.y;if(hy>1.8&&hy<l.L+1&&Math.hypot(p.x-l.x,p.z-l.z)<.85){prend(l);return;}}
  }else if(j.etat=='vol'){const b=j.bond;b.k+=dt;if(b.k>=b.t){p.set(b.q.x,b.q.y,b.q.z);v.set(b.v0.x,b.v0.y-G*b.t,b.v0.z);const vy=v.y;j.o=null;if(b.q.liane){prend(b.q.liane);return;}const m=W.appui(p.x,p.z,p.y+.3,W.pres(p.x,p.z));v.x*=b.q.branche?0:.22;v.z*=b.q.branche?0:.22;poseSur(m,vy);}
    else{p.set(b.de.x+b.v0.x*b.k,b.de.y+b.v0.y*b.k-.5*G*b.k*b.k,b.de.z+b.v0.z*b.k);v.y=b.v0.y-G*b.k;}
  }else if(j.etat=='grimpe'){const o=j.o,vit=e.court?6:4,c=Math.cos(j.a),s=Math.sin(j.a),dr=-Math.cos(cv.yaw)*c-Math.sin(cv.yaw)*s,R=o.R*(1-.5*lisse(0,1,(p.y-o.y)/(o.top-o.y)))+.24;
    j.montee+=(e.f*vit-j.montee)*fr;j.cote+=(e.d*(dr<0?-1:1)*2.6-j.cote)*fr;p.y+=j.montee*dt;j.a+=j.cote*dt/R;p.x=o.x+Math.sin(j.a)*R;p.z=o.z+Math.cos(j.a)*R;j.cap+=angle(j.a+Math.PI-j.cap)*Math.min(1,dt*15);
    const m=Math.abs(j.montee)+Math.abs(j.cote);pasD+=m*dt;if(pasD>1){pasD=0;X.pas('branche');}
    if(p.y>=o.haut-.1){p.set(o.x,o.haut,o.z);j.etat='sol';j.sur=W.appui(p.x,p.z,p.y+.3,liste);p.y=j.sur.y;j.o=null;X.feuilles();gerbe(p,10,3,VERT);}
    else if(p.y<=W.sol(p.x,p.z)&&j.montee<=0){p.y=W.sol(p.x,p.z);j.etat='sol';j.sur={quoi:'sol'};j.o=null;finSerie();}
    else if(Math.abs(e.d)>.5&&Math.abs(e.f)<.3)for(const b of o.br){const a=Math.atan2(b.b[0]-b.a[0],b.b[2]-b.a[2]);if(Math.abs(b.a[1]-p.y)<1.3&&Math.abs(angle(a-j.a))<.28){p.set(o.x+Math.sin(a)*(R+.55),b.a[1]+.5,o.z+Math.cos(a)*(R+.55));const m=W.appui(p.x,p.z,p.y+.6,liste);if(m.quoi=='sol')break;j.bloc=.4;j.cap=a;v.set(0,0,0);poseSur(m,-1);j.o=null;break;}}
  }
  if(vive){const l=vive,g=V(0,-15,0);if(l.tenue&&e.n>.1){g.x+=e.x*7;g.z+=e.z*7;}l.v.addScaledVector(g,dt).multiplyScalar(Math.exp(-(l.tenue?.12:1.1)*dt));l.v.addScaledVector(l.d,-l.v.dot(l.d));l.d.multiplyScalar(l.R).addScaledVector(l.v,dt).normalize();if(l.d.y>-.3){l.d.y=-.3;l.d.normalize();l.v.multiplyScalar(.5);}
    if(l.tenue){p.copy(l.a).addScaledVector(l.d,l.R);v.copy(l.v);if(Math.hypot(v.x,v.z)>2.5&&e.n>.1)j.cap+=angle(Math.atan2(e.x,e.z)-j.cap)*Math.min(1,dt*5);const y=W.sol(p.x,p.z);if(p.y<y){l.tenue=false;quitte={l:l.l,t:.7};j.etat='air';p.y=y+.05;}}
    else if(l.v.length()<.12&&l.d.y<-.9995)vive=null;}
};

// --- Tour de jeu
const tick=dt=>{temps+=dt;U.uT.value=temps;const n=Math.max(1,Math.ceil(dt/.0125));if(mode=='jeu'||enLigne()){for(let k=0;k<n;k++)pas(dt/n);
    if(jourPasse())heure=(heure+dt/(Math.sin(heure*6.283)<-.1?330:780))%1;
    cible=j.etat=='air'||j.etat=='vol'?null:chercheCible(entree(),W.pres(j.p.x,j.p.z,2));
    if((touche.Space||tac.saute)&&!(combat.actif&&!combat.vivant)&&j.etat=='sol'&&j.sol>.16&&j.sur.quoi!='sol'&&cible)bondit(cible);
    for(const b of BA){if(combat.actif)break;if(eu(b))continue;const d=Math.hypot(b.x-j.p.x,b.y-j.p.y-.6,b.z-j.p.z);if(d<1.35){(b.or?S.o:S.b).push(b.id);gerbe(b,12,4,['#ffe14a','#fff3b0']);b.or?X.or():X.banane(nbB++%8);if(b.or)dit(txt('bananeOr',S.o.length));
        const g=CHAP.find(c=>c.b&&!b.or&&S.b.length==c.b||c.o&&b.or&&S.o.length==c.o);if(g){S.chap=g.id;singe.chapeau(g.id);amis.infos();dit(txt('nouveauChapeau',txt('c_'+g.id)));}compteur();sauve();}}
    if(!combat.actif)for(const l of W.LIEUX)if(!S.lieux.includes(l.id)&&Math.hypot(l.x-j.p.x,l.z-j.p.z)<l.r+6){S.lieux.push(l.id);$('lieu').textContent=txt('l_'+l.id);$('lieu').className='on';clearTimeout(tick.l);tick.l=setTimeout(()=>$('lieu').className='',4500);X.lieu();sauve();}
    X.ambiance(dt,W.nuit,j.v.length());}majVise();
  j.dec*=Math.exp(-13*dt);j.tasse=(j.tasse||0)*Math.exp(-9*dt);
  // corps du singe
  const g=singe.racine,w=j.etat=='nage'||j.etat=='sol'?Math.hypot(j.v.x,j.v.z):0;q1.setFromAxisAngle(Yh,j.cap);if(j.etat=='liane'){q2.setFromUnitVectors(Yh,h1.copy(vive.d).negate());q1.premultiply(q2);}g.quaternion.slerp(q1,Math.min(1,dt*22));
  ici.copy(j.p);ici.y+=j.dec-(j.sur.quoi=='feuille'&&j.etat=='sol'?.07:0);g.position.copy(ici);g.scale.set(1+j.tasse*.12,1-j.tasse*.22,1+j.tasse*.12);
  singe.anime({mode:j.etat,v:w,dt,t:temps,repos:j.repos,montee:j.montee||0,cote:j.cote||0,cri:j.cri,elan:vive&&j.etat=='liane'?Math.max(-1,Math.min(1,(vive.v.x*Math.sin(j.cap)+vive.v.z*Math.cos(j.cap))/6)):0});
  // caméra
  if(mode=='titre')cv.yaw+=dt*.07; const k=1-Math.exp(-dt*(j.etat=='vol'?9:13));cv.p.lerp(h1.copy(ici).setY(ici.y+1.05),k);cv.dv+=((mode=='titre'?4.6:cv.d)+(j.etat=='vol'?1.1:0)-cv.dv)*Math.min(1,dt*5);const cp=Math.cos(cv.pit),D=cv.dv;
  cam.position.set(cv.p.x-Math.sin(cv.yaw)*cp*D,cv.p.y+Math.sin(cv.pit)*D+.25,cv.p.z-Math.cos(cv.yaw)*cp*D);const y=Math.max(W.sol(cam.position.x,cam.position.z),0)+.45;if(cam.position.y<y)cam.position.y=y;
  cam.lookAt(h2.copy(cv.p).setY(cv.p.y+.25));const dec=mode=='titre'&&innerWidth>800?innerWidth*.17:0;if(dec)cam.setViewOffset(innerWidth,innerHeight,-dec,0,innerWidth,innerHeight);else if(cam.view)cam.clearViewOffset();const f=62+Math.min(13,Math.max(0,j.v.length()-7)*1.1);if(Math.abs(f-cam.fov)>.05){cam.fov+=(f-cam.fov)*Math.min(1,dt*5);cam.updateProjectionMatrix();}
  U.uJ.value.copy(ici).setY(ici.y+.6);W.autour(j.p.x,j.p.z,amis.actif?[...(vive?[vive.l]:[]),...amis.lianes()]:vive?[vive.l]:[]);W.heure(heure,cv.p);faune(dt,temps,j.p,W.nuit);
  const L=W.lianeVive;L.visible=!!vive;if(vive){L.position.copy(vive.a);L.quaternion.setFromUnitVectors(h1.set(0,-1,0),vive.d);L.scale.set(1,vive.l.L,1);}
  singe.racine.visible=!combat.actif;
  if(combat.fps){const oe=j.etat=='nage'?.75:j.etat=='liane'?1.25:1;oeil+=(oe-oeil)*Math.min(1,dt*10);h1.set(Math.sin(cv.yaw)*cp,-Math.sin(cv.pit),Math.cos(cv.yaw)*cp);cam.position.set(ici.x,ici.y+oeil-j.tasse*.18,ici.z);if(j.etat=='grimpe')cam.position.addScaledVector(h2.set(Math.sin(j.a),0,Math.cos(j.a)),.16);cv.p.copy(cam.position);h2.copy(cam.position).add(h1);cam.lookAt(h2);U.uJ.value.copy(cam.position).addScaledVector(h1,.5);const z=combat.zoom();if(Math.abs(z-cam.fov)>.02){cam.fov=z;cam.updateProjectionMatrix();}}
  cam.updateMatrixWorld();amis.anime(dt,temps,mode=='jeu');combat.tick(dt,mode=='jeu');if((tick.mi=(tick.mi||0)+dt)>.05){tick.mi=0;if(mode=='jeu')mini();}
  rep.visible=!!cible&&mode=='jeu';if(rep.visible){const q=cible.q;rep.position.set(q.x,q.y+.12+(q.liane?.9:0),q.z);rep.scale.setScalar(1+Math.sin(temps*6)*.12);}
  // bananes et feuilles
  const m=tick.m||(tick.m=new T.Matrix4());let ni=0,no=0;for(const b of BA){if(combat.actif||eu(b)||!b.or&&Math.hypot(b.x-j.p.x,b.z-j.p.z)>170)continue;const s=b.or?2:1.5;m.makeRotationY(temps*1.6+b.id).scale(h1.set(s,s,s)).setPosition(b.x,b.y+Math.sin(temps*2+b.id)*.1,b.z);b.or?bO.setMatrixAt(no++,m):bI.setMatrixAt(ni++,m);}bI.count=ni;bO.count=no;bI.instanceMatrix.needsUpdate=bO.instanceMatrix.needsUpdate=true;
  if(Math.random()<dt*2.5&&mode!='pause'){const o=pa[pi=(pi+1)%PN];o.v=5;o.p.set(cam.position.x+(Math.random()-.5)*22,cv.p.y+5,cam.position.z+(Math.random()-.5)*22);o.d.set(.5,-.4,.3);o.a=9*Math.random();}
  for(let i=0;i<PN;i++){const o=pa[i];if(o.v>0){o.v-=dt;o.d.multiplyScalar(Math.exp(-2*dt));o.d.y-=2.6*dt;o.p.addScaledVector(o.d,dt);q1.setFromAxisAngle(h1.set(.6,.64,.48),temps*5+o.a);m.compose(o.p,q1,h2.setScalar(Math.min(1,o.v*2)));}else m.makeScale(0,0,0);pt.setMatrixAt(i,m);}pt.instanceMatrix.needsUpdate=true;
  aide();
};
const dessine=()=>ren.render(scene,cam);

// --- Les amis (voir amis.js)
let oeil=1;scene.add(cam);let jourHote=true;const amis=Amis.creer({scene,cam,j,dit:s=>dit(s),moi:()=>({nom:S.nom,poil:S.poil,chap:S.chap}),
  etat(){const a=v=>Math.round(v*100)/100,l=j.etat=='liane'&&vive?vive.l:null;return[Math.round(performance.now()),a(ici.x),a(ici.y),a(ici.z),a(combat.actif&&j.etat!='grimpe'&&j.etat!='liane'?angle(cv.yaw):j.cap),Amis.ETATS.indexOf(j.etat),a(j.etat=='nage'||j.etat=='sol'?Math.hypot(j.v.x,j.v.z):0),a(j.montee||0),a(j.cote||0),l?a(Math.max(-1,Math.min(1,(vive.v.x*Math.sin(j.cap)+vive.v.z*Math.cos(j.cap))/6))):0,j.cri>0?1:0,l?l.o.id:-1,l?l.o.li.indexOf(l):-1,combat.actif?a(cv.pit):0,combat.arme];},
  heure:()=>({h:heure,j:S.reg.jour}),regleHeure(h,q){if(Number.isFinite(h)&&h>=0&&h<=1)heure=h%1;jourHote=!!q;},change(){if(mode=='amis')ECR.amis();combat.actif&&combat.hud();},
  nouveau(o){if(combat.actif)o.cache=!combat.V.get(o.id)?.ok;},nomSeul:()=>combat.actif?combat.nomVu():undefined,relie(){if(amis.mode=='combat'){debutCombat();combat.lance(S.reg.robots,S.reg.carte,S.reg.tourne);}},rejoint(id,c){debutCombat();combat.rejoint(id,c);},
  combat:(id,m)=>combat.recoit(id,m),instantane:()=>combat.actif?combat.instantane():null,parti:id=>combat.parti(id),fini(msg){const c=combat.actif;if(c)finCombat();if(msg&&mode!='amis'){if(c){joue=false;setTimeout(()=>va('amis'));}else dit(txt(msg));}}});
const combat=Combat.creer({scene,cam,j,cv,amis,banane:bg,matBanane:bO.material,gerbe,dit:s=>dit(s),fort:()=>S.reg.secousses,moi:()=>({nom:S.nom,poil:S.poil}),enPause:()=>!amis.actif&&mode!='jeu',heureCarte(h){heure=h;},place(x,y,z){vive=null;quitte=0;j.o=null;j.serie=0;place(x,y,z);j.tasse=0;}});
const debutCombat=()=>{if(joue)sauve();joue=false;$('serie').className='';},finCombat=()=>{combat.arrete();vive=null;j.o=null;S.p?place(S.p[0],S.p[1]+.1,S.p[2]):depart();for(let k=0;k<200&&j.etat=='air';k++)pas(1/80);heure=S.t;cv.pit=.2;joue=false;};
const enLigne=()=>amis.actif&&mode!='titre'&&mode!='amis'||amis.actif&&joue,jourPasse=()=>combat.actif?false:amis.actif&&!amis.hote?jourHote:S.reg.jour;let joue=false;

// --- Affichage
const CHAP=[{id:'aucun'},{id:'paille',b:10},{id:'fleurs',b:25},{id:'explorateur',b:50},{id:'couronne',o:5}],gagne=c=>!c.b&&!c.o||(c.b?S.b.length>=c.b:S.o.length>=c.o);
const compteur=()=>{$('nb').textContent=S.b.length+' / 120';$('no').textContent=S.o.length+' / 5';};
const dit=s=>{const n=$('note');n.textContent=s;n.className='on';clearTimeout(dit.t);dit.t=setTimeout(()=>n.className='',3200);};
const majVise=()=>{if(!doigt)return;const b=$('b-vise'),v=combat.enVise();if(b.classList.contains('on')!=v){b.classList.toggle('on',v);b.setAttribute('aria-pressed',v);}}; // la visée tombe seule quand on recharge ou change d'arme
const doigt=matchMedia('(pointer:coarse)').matches; if(doigt)document.body.classList.add('doigt');
const aide=()=>{const e=j.etat,s=doigt?'':Langues.touches(combat.actif?'aCombat':e=='grimpe'?cible?'aGrimpeCible':'aGrimpe':e=='liane'?cible?'aLianeCible':'aLiane':cible?'aCible':'aSol');if(aide.s!=s){aide.s=s;$('aide').innerHTML=s;}};
const choixLangue=()=>`<div class="rang langues" role="group" aria-label="${txt('langue')}">${Object.entries(Langues.LANGUES).map(([k,n])=>`<button data-a="langue" data-v="${k}" lang="${k}" class="${Langues.l==k?'choisi':''}">${n}</button>`).join('')}</div>`;
// Mini-carte : le haut est toujours devant soi
const mini=()=>{const c=$('mini'),x=c.getContext('2d'),n=c.width,R=n/2,por=combat.actif?62:75,k=R/por,s=Math.sin(cv.yaw),q=Math.cos(cv.yaw),px=combat.actif&&!combat.vivant?combat.centre.x:j.p.x,pz=combat.actif&&!combat.vivant?combat.centre.z:j.p.z,P=(X,Z)=>{const a=X-px,b=Z-pz;return[R+(-a*q+b*s)*k,R-(a*s+b*q)*k];};
  const im=W.carte(),e=k*2*W.vue/im.width,o=P(-W.vue,-W.vue);x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,n,n);x.save();x.beginPath();x.arc(R,R,R-3,0,7);x.clip();x.fillStyle=W.carteId?'#'+scene.fog.color.getHexString():'#8f9a76';x.fillRect(0,0,n,n);x.setTransform(-q*e,-s*e,s*e,-q*e,o[0],o[1]);x.drawImage(im,0,0);x.setTransform(1,0,0,1,0,0);
  const pt=(X,Z,c,r,bord)=>{let[a,b]=P(X,Z);const d=Math.hypot(a-R,b-R);if(d>R-9){if(!bord)return;a=R+(a-R)*(R-9)/d;b=R+(b-R)*(R-9)/d;}x.beginPath();x.arc(a,b,r,0,7);x.fillStyle=c;x.fill();x.lineWidth=1.5;x.strokeStyle='#12381f';x.stroke();};
  if(combat.actif){const a=P(combat.centre.x,combat.centre.z);x.beginPath();x.arc(a[0],a[1],combat.RAYON*k,0,7);x.lineWidth=4;x.strokeStyle='#ff6a24';x.stroke();for(const b of combat.butin.values())if(b.la)pt(b.x,b.z,b.ty<5?combat.ARMES[b.ty].c:b.ty==5?'#9bcc45':'#ffffff',b.ty<5?4.5:3.2);for(const[i,t]of combat.feux){const v=amis.joueurs.get(i);if(v&&!v.cache&&i!=combat.moi)pt(v.p.x,v.p.z,'#ff2a1f',5.5,true);}}
  else{for(const l of W.LIEUX){const v=S.lieux.includes(l.id);pt(l.x,l.z,v?'#fff6dd':'#ff9a3c',4.5,Math.hypot(l.x-px,l.z-pz)<220);}for(const v of amis.joueurs.values())pt(v.p.x,v.p.z,Singe.POILS[v.infos.poil][1],6,true);}
  x.restore();x.beginPath();x.arc(R,R,R-3,0,7);x.lineWidth=5;x.strokeStyle='#12381f';x.stroke();x.beginPath();x.moveTo(R,R-10);x.lineTo(R+7,R+7);x.lineTo(R,R+3);x.lineTo(R-7,R+7);x.closePath();x.fillStyle='#ffd52e';x.fill();x.lineWidth=2;x.stroke();};
const verrou=()=>document.pointerLockElement==ren.domElement;let sansVerrou=false,aEu=false;
const prendSouris=clic=>{if(doigt||sansVerrou&&!clic||verrou())return;try{const q=ren.domElement.requestPointerLock();q?.catch?.(()=>{if(!aEu)sansVerrou=true;});}catch(e){sansVerrou=true;}};
const va=m=>{mode=m;document.body.dataset.mode=m;for(const k in touche)touche[k]=false;tac.x=tac.z=0;tac.saute=false;combat.tire(false);combat.vise(false);
  if(m=='jeu'){joue=true;$('ecran').innerHTML='';X.reveil();prendSouris();return;} if(document.pointerLockElement)document.exitPointerLock(); if(m!='titre')sauve(); ECR[m]();};
// Robots : réglables avant et pendant le combat, par celui qui a créé la partie. Seul, il en faut toujours.
const choixRobots=()=>{const seul=combat.actif&&!amis.actif,r=seul?S.reg.robots||1:S.reg.robots;return`<h3>${txt('robots')}</h3><div class="rang">${amis.actif&&!amis.hote?`<span class="ferme">${txt('robotsHote')}</span>`:['robNon','robFacile','robDur'].map((t,i)=>seul&&!i?'':`<button data-a="robots" data-v="${i}" class="${r==i?'choisi':''}" aria-pressed="${r==i}">${txt(t)}</button>`).join('')}</div>`;};
const imageCarte=k=>`<img src="cartes/${k<Cartes.NB?Cartes.LISTE[k].id:'surprise'}.jpg" alt="">`,nomChoix=k=>k<Cartes.NB?Cartes.nom(k):txt('surprise');let deCarte='combat';
const ECR={
  titre(){$('ecran').innerHTML=`<div class="titre"><h1>Apes Strong Together</h1>${Langues.l=='en'?'':`<p class="devise">${txt('devise')}</p>`}<p>${txt('accroche')}</p><button class="gros" data-a="jouer">${txt(S.p?'continuer':'entrer')}</button><button class="second rouge" data-a="combat">${txt('modeCombat')}</button><button class="second" data-a="amis">${txt('avecAmis')}</button><p class="mini">${txt(doigt?'conseilDoigt':'conseilSouris')}</p>${choixLangue()}</div>`;},
  combat(){$('ecran').innerHTML=`<div class="carte prep"><h2>${txt('modeCombat')}</h2><p>${txt('combatTexte')}</p><p class="cles">${doigt?txt('combatDoigt'):Langues.touches('combatTouches')}</p>
    <h3>${txt('carteCombat')}</h3><button class="carteChoisie" data-a="cartes">${imageCarte(S.reg.carte)}<span>${nomChoix(S.reg.carte)}<small>${txt('changerCarte')}</small></span></button>
    ${choixRobots()}<p class="mini">${txt('robotsTexte')}</p>
    <div class="rang bas"><button class="gros" data-a="solo">${txt('combatSolo')}</button><button data-a="amisCombat">${txt('avecAmis')}</button><button data-a="retour">${txt('retour')}</button></div></div>`;},
  cartes(){const enJeu=combat.actif,s=enJeu?combat.suite():null,v=enJeu?s?s[0]:-1:S.reg.carte,ici=enJeu?combat.carte()[0]:-1;
    $('ecran').innerHTML=`<div class="carte choixCartes"><h2>${txt('carteCombat')}</h2><div class="vignettes">${[...Array(Cartes.NB+1)].map((_,k)=>`<button data-a="prendCarte" data-v="${k}" class="${v==k?'choisi':''}" aria-pressed="${v==k}">${imageCarte(k)}${ici==k?`<em>${txt('carteIci')}</em>`:''}<span>${nomChoix(k)}</span></button>`).join('')}</div>
    <p class="mini">${enJeu?s?txt('carteApres',Cartes.nom(...s)):txt('carteEnJeu'):txt('surpriseTexte')}</p>
    <div class="rang bas">${enJeu&&s?`<button class="gros" data-a="carteMaintenant">${txt('carteMaintenant')}</button>`:''}<button class="${enJeu&&s?'':'gros'}" data-a="finCartes">${txt(enJeu?'retour':'valider')}</button><button data-a="tourne" class="${S.reg.tourne?'choisi':''}" aria-pressed="${S.reg.tourne}">${txt(S.reg.tourne?'tourneOui':'tourneNon')}</button></div></div>`;},
  pause(){const r=S.reg,o=(id,v,t,c)=>`<button data-a="${id}" data-v="${v}" class="${c?'choisi':''}">${t}</button>`;
    $('ecran').innerHTML=`<div class="carte pause"><h2>${txt('pause')}</h2><button class="gros" data-a="jouer">${txt('reprendre')}</button>
    <h3>${txt('chapeau')}</h3><div class="rang">${CHAP.map(c=>gagne(c)?o('chap',c.id,txt('c_'+c.id),S.chap==c.id):`<span class="ferme">${txt('c_'+c.id)}<small>${c.b?txt('bananes',S.b.length,c.b):txt('bananesOr',S.o.length,c.o)}</small></span>`).join('')}</div>
    ${combat.actif?'':`<h3>${txt('moment')}</h3>`}<div class="rang">${combat.actif?'':amis.actif&&!amis.hote?'<span class="ferme">'+txt('heureHote')+'</span>':[['matin',.09],['midi',.25],['soir',.475],['nuit',.72]].map(([t,v])=>o('heure',v,txt(t))).join('')+o('jour','',txt(r.jour?'tempsPasse':'tempsArrete'),r.jour)}</div>
    ${combat.actif?choixRobots():''}<h3>${txt('image')}</h3><div class="rang">${['legere','normale','belleImage'].map((t,i)=>o('qual',i+1,txt(t),r.qual==i+1)).join('')}</div>
    <h3>${txt('sourisSon')}</h3><div class="rang">${[['lente',.6],['vNormale',1],['rapide',1.6]].map(([t,v])=>o('souris',v,txt(t),r.souris==v)).join('')}${o('son','',txt(r.son?'sonOui':'sonNon'),r.son)}${combat.actif?o('secousses','',txt(r.secousses?'secOui':'secNon'),r.secousses):''}</div>
    <h3>${txt('langue')}</h3>${choixLangue()}
    <div class="rang bas">${combat.actif||amis.actif?'':`<button class="rouge" data-a="combat">${txt('modeCombat')}</button>`}<button data-a="amis" ${combat.actif&&!amis.actif?'hidden':''}>${txt(amis.actif?'partieAmis':'avecAmis')}</button><button data-a="carte">${txt('voirCarte')}</button>${combat.actif?`${amis.actif&&!amis.hote?'':`<button data-a="cartes">${txt('changerCarte')}</button>`}<button class="rouge" data-a="quitteCombat">${txt('quitteCombat')}</button>`:`<button data-a="depart">${txt('depart')}</button>`}</div><p class="mini">${txt('record',S.rec)}</p></div>`;},
  carte(){$('ecran').innerHTML=`<div class="carte plan"><h2>${combat.actif?combat.nomCarte():txt('foret')}</h2><div id="plan"></div>${combat.actif?'':`<p class="mini">${txt('lieux',S.lieux.length)}</p>`}<button class="gros" data-a="jouer">${txt('fermer')}</button></div>`;
    const p=$('plan'),pc=v=>(v+W.vue)/(2*W.vue)*100;p.append(W.carte());for(const l of combat.actif?[]:W.LIEUX){const s=document.createElement('span'),v=S.lieux.includes(l.id);s.textContent=v?txt('l_'+l.id):'?';s.className=v?'vu':'';s.style.left=100-pc(l.x)+'%';s.style.top=100-pc(l.z)+'%';p.append(s);}
    if(!combat.actif)for(const o of amis.joueurs.values()){const s=document.createElement('span');s.textContent=amis.nomDe(o);s.className='ami';s.style.left=100-pc(o.p.x)+'%';s.style.top=100-pc(o.p.z)+'%';p.append(s);}
    const m=document.createElement('i');m.style.left=100-pc(j.p.x)+'%';m.style.top=100-pc(j.p.z)+'%';m.style.transform=`rotate(${-cv.yaw}rad)`;p.append(m);},
  amis(){const e=$('ecran'),ph=amis.phase,poils=`<h3 id="t-poil">${txt('pelage')}</h3><div class="rang" role="group" aria-labelledby="t-poil">${Singe.POILS.map((c,k)=>`<button data-a="poil" data-v="${k}" class="poil ${S.poil==k?'choisi':''}" style="--c:${c[0]}" aria-label="${txt('p'+k)}"></button>`).join('')}</div>`,retour=`<button data-a="retour">${txt('retour')}</button>`;
    if(ph=='attente')e.innerHTML=`<div class="carte"><h2>${txt('connexion')}</h2><p>${txt('cherche')}</p><div class="rang bas"><button data-a="quitte">${txt('annuler')}</button></div></div>`;
    else if(ph=='relie'){e.innerHTML=`<div class="carte"><h2>${txt('partieAmis')}</h2><p>${txt(amis.hote?'consigneHote':'consigneAmi')}</p><div class="rang enTete"><b>${txt(amis.mode=='combat'?'modeCombat':'modeBalade')}</b>${combat.actif?amis.hote?`<button data-a="cartes">${txt('laCarte',combat.nomCarte())}</button>`:`<span class="ferme">${combat.nomCarte()}</span>`:''}</div><div class="rang code"><b>${amis.code}</b><button data-a="copie">${txt('copier')}</button></div>
      <h3>${txt('dansForet')}</h3><div class="rang" id="gens"></div>${amis.mode=='combat'?choixRobots():''}${poils}<div class="rang bas"><button class="gros" data-a="jouer">${txt(joue?'reprendre':combat.actif?'auCombat':'entrer')}</button><button data-a="quitte">${txt('quitter')}</button></div></div>`;
      const g=$('gens');const moi=document.createElement('span');moi.className='ferme';moi.textContent=txt('toi',S.nom||txt('singe'));g.append(moi);for(const o of amis.joueurs.values()){if(o.id>=100)continue;if(combat.actif){const s=document.createElement('span');s.className='ferme';s.textContent=amis.nomDe(o);g.append(s);continue;}const b=document.createElement('button');b.dataset.a='rejoint';b.dataset.v=o.id;b.textContent=txt('pres',amis.nomDe(o));g.append(b);}}
    else{const nom=$('f-nom')?.value??S.nom,cd=$('f-code')?.value??codeLien;e.innerHTML=`<div class="carte"><h2>${txt('avecAmis')}</h2><p id="panne" role="alert"></p><label for="f-nom">${txt('tonNom')}</label><input id="f-nom" maxlength="14" autocomplete="off" placeholder="${txt('singe')}">${poils}
      <div class="deux"><div><h3>${txt('inviter')}</h3><p>${txt('inviterTexte')}</p><div class="rang"><button class="gros" data-a="cree" data-v="balade">${txt('creerBalade')}</button><button class="rouge" data-a="cree" data-v="combat">${txt('creerCombat')}</button></div></div><div><h3>${txt('rejoindre')}</h3><label for="f-code">${txt('codeAmi')}</label><input id="f-code" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${txt('six')}"><button data-a="rejoins">${txt('rejoindre')}</button></div></div>
      <p class="mini">${txt('ip')}</p><div class="rang bas">${retour}</div></div>`;$('f-nom').value=nom;$('f-code').value=cd;$('panne').textContent=amis.message?txt(amis.message):'';}},
};
let codeLien=amis.lisCode(location.hash.slice(1));const garde=()=>{const n=$('f-nom');if(n)S.nom=n.value.trim().slice(0,14);codeLien=$('f-code')?.value??codeLien;};
addEventListener('hashchange',()=>{const c=amis.lisCode(location.hash.slice(1));if(c&&!amis.actif){codeLien=c;$('ecran').innerHTML='';va('amis');}});
const ACT={langue(v){Langues.choisit(v);S.reg.langue=v;amis.langue();combat.hud();if(mode=='titre')ECR.titre();},amis(){va('amis');},retour(){garde();va(joue?'pause':'titre');},combat(){va('combat');},cartes(){garde();deCarte=mode;va('cartes');},finCartes(){va(deCarte);},prendCarte(v){v=+v;S.reg.carte=v;combat.choisitCarte(v);sauve();ECR.cartes();},tourne(){S.reg.tourne=!S.reg.tourne;combat.enchaine(S.reg.tourne);sauve();ECR.cartes();},carteMaintenant(){combat.changeCarte();va('jeu');},robots(v){S.reg.robots=+v;combat.regleRobots(+v);sauve();if(mode!='pause')ECR[mode]();},solo(){debutCombat();combat.lance(S.reg.robots||1,S.reg.carte,S.reg.tourne);va('jeu');},amisCombat(){va('amis');},quitteCombat(){amis.actif?amis.quitte():finCombat();va('titre');},cree(v){garde();sauve();amis.cree(v);},rejoins(){garde();sauve();amis.rejoins(codeLien);},quitte(){amis.quitte();},poil(v){garde();S.poil=+v;singe.poil(S.poil);amis.infos();ECR.amis();},
  copie(){const b=document.querySelector('[data-a=copie]'),l=amis.lien();const rate=()=>{b.textContent=l;};try{navigator.clipboard.writeText(l).then(()=>b.textContent=txt('copie'),rate);}catch(e){rate();}},
  rejoint(v){const o=amis.joueurs.get(+v);if(!o||!o.t.length)return;finSerie();vive=null;j.o=null;place(o.p.x,o.p.y+.4,o.p.z);va('jeu');},jouer(){va('jeu');},carte(){va('carte');},depart(){depart();j.serie=0;va('jeu');},chap(v){S.chap=v;singe.chapeau(v);amis.infos();},heure(v){heure=+v;amis.heure();},jour(){S.reg.jour=!S.reg.jour;amis.heure();},qual(v){S.reg.qual=+v;regle();},souris(v){S.reg.souris=+v;},son(){S.reg.son=!S.reg.son;X.actif(S.reg.son);},secousses(){S.reg.secousses=!S.reg.secousses;}};
$('ecran').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const m=mode;X.reveil();ACT[b.dataset.a](b.dataset.v);if(mode==m&&m=='pause'){const y=document.querySelector('.carte').scrollTop;sauve();ECR.pause();document.querySelector('.carte').scrollTop=y;}});

// --- Clavier, souris, doigts
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(mode=='combat'){if(e.key=='Escape')ACT.retour();return;}if(mode=='cartes'){if(e.key=='Escape')ACT.finCartes();return;}if(mode=='amis'){if(e.key=='Enter'&&e.target.id=='f-code')ACT.rejoins();else if(e.key=='Escape'&&amis.phase!='attente')ACT.retour();return;}const k=e.key.toLowerCase();if(e.code=='Tab'||k=='m'){e.preventDefault();if(!e.repeat){if(mode=='jeu')va('carte');else if(mode=='carte')va('jeu');}return;}
  if(k=='escape'||k=='p'){if(e.repeat)return;if(mode=='jeu')va('pause');else if(mode!='titre'&&k=='p')va('jeu');return;}
  if(mode!='jeu')return;if(e.code=='Space'||e.code.startsWith('Arrow'))e.preventDefault();touche[e.code]=true;if(e.repeat)return;if(e.code=='Space')saute();if(k=='e')crie();if(combat.actif){if(k=='r')combat.recharge();if(k=='f')combat.echange();const n=/^Digit([1-3])$/.exec(e.code);if(n)combat.choisit(n[1]-1);}});
document.addEventListener('keyup',e=>touche[e.code]=false);
const crie=()=>{if(j.cri>0||mode!='jeu')return;j.cri=1.1;X.cri();};
document.addEventListener('pointerlockchange',()=>{if(verrou()){aEu=true;sansVerrou=false;if(mode!='jeu')document.exitPointerLock();}else if(mode=='jeu')va('pause');});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode=='jeu')va('pause');});addEventListener('blur',()=>{for(const k in touche)touche[k]=false;});addEventListener('pagehide',()=>{if(mode!='titre')sauve();});
const regarde=(x,y,k)=>{if(combat.fps){k*=combat.douceur();combat.compense(y*.0021*k*S.reg.souris);}cv.yaw-=x*.0024*k*S.reg.souris;cv.pit=Math.max(combat.fps?-1.45:-.75,Math.min(combat.fps?1.45:1.35,cv.pit+y*.0021*k*S.reg.souris));};
document.addEventListener('mousemove',e=>{if(mode=='jeu'&&(verrou()||sansVerrou&&e.buttons)&&Math.abs(e.movementX)+Math.abs(e.movementY)<500)regarde(e.movementX,e.movementY,1);});
ren.domElement.addEventListener('mousedown',e=>{if(mode!='jeu')return;const pris=verrou()||sansVerrou;prendSouris(true);if(combat.actif&&pris){if(e.button==0)combat.tire(true);if(e.button==2)combat.vise(true);}});
addEventListener('mouseup',e=>{if(e.button==0)combat.tire(false);if(e.button==2)combat.vise(false);});ren.domElement.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(mode=='jeu'&&combat.actif)combat.suivante(Math.sign(e.deltaY));else if(mode=='jeu')cv.d=Math.max(3,Math.min(13,cv.d+Math.sign(e.deltaY)*.7));},{passive:true});
{let g=null,d=null,tirD=null;const vue=ren.domElement;vue.addEventListener('touchstart',e=>{e.preventDefault();for(const t of e.changedTouches){if(t.clientX<innerWidth*.45&&!g){g={i:t.identifier,x:t.clientX,y:t.clientY};Object.assign($('rond').style,{left:t.clientX+'px',top:t.clientY+'px',display:'block'});}else if(!d)d={i:t.identifier,x:t.clientX,y:t.clientY};}},{passive:false});
 vue.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){if(g?.i==t.identifier){let x=(t.clientX-g.x)/52,y=(t.clientY-g.y)/52;const n=Math.hypot(x,y);tac.court=n>1.45;if(n>1){x/=n;y/=n;}tac.x=x;tac.z=-y;$('rond').firstElementChild.style.transform=`translate(${x*38}px,${y*38}px)`;}else if(d?.i==t.identifier){regarde(t.clientX-d.x,t.clientY-d.y,2.4);d.x=t.clientX;d.y=t.clientY;}}},{passive:false});
 const fin=e=>{for(const t of e.changedTouches){if(g?.i==t.identifier){g=null;tac.x=tac.z=0;tac.court=false;$('rond').style.display='none';}if(d?.i==t.identifier)d=null;}};vue.addEventListener('touchend',fin);vue.addEventListener('touchcancel',fin);
 const s=$('b-saut');s.addEventListener('pointerdown',e=>{e.preventDefault();tac.saute=true;saute();});for(const n of['pointerup','pointercancel','pointerleave'])s.addEventListener(n,()=>tac.saute=false);{const f=$('b-tir');f.addEventListener('pointerdown',e=>{e.preventDefault();f.setPointerCapture(e.pointerId);tirD={x:e.clientX,y:e.clientY};combat.tire(true);});f.addEventListener('pointermove',e=>{if(tirD){regarde(e.clientX-tirD.x,e.clientY-tirD.y,2.4);tirD={x:e.clientX,y:e.clientY};}});for(const n of['pointerup','pointercancel'])f.addEventListener(n,()=>{tirD=null;combat.tire(false);});$('b-arme').addEventListener('click',()=>combat.suivante(1));$('b-rech').addEventListener('click',()=>combat.recharge());$('b-vise').addEventListener('click',()=>combat.vise(!combat.enVise()));$('prise').addEventListener('click',()=>combat.echange());}$('b-cri').addEventListener('click',crie);$('b-pause').addEventListener('click',()=>va('pause'));}

regle();compteur();for(let k=0;k<200&&j.etat=='air';k++)pas(1/80);cv.yaw=j.cap+Math.PI-.7;cv.pit=.12;va(codeLien?'amis':'titre');tick(.016);
let der=0;const boucle=t=>{requestAnimationFrame(boucle);if(Jeu.main)return;if(t-der<1000/90-1.5)return;const dt=Math.min(.05,(t-der)/1000||.016);der=t;if(mode!='pause'&&mode!='carte'||amis.actif)tick(dt);dessine();}; // 90 images par seconde au plus
window.Jeu={singe,combat,cam,regarde,amis,ACT,j,cv,S,BA,touche,tick,dessine,va,place,saute,regle,crie,main:false,get mode(){return mode;},get lHeure(){return heure;},get cible(){return cible;},get vive(){return vive;},heure(v){heure=v;},ren};
requestAnimationFrame(boucle);
}
