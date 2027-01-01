// Mode combat, à la première personne. Un seul arbitre (celui qui a créé la partie, ou toi en solo) décide des vies, des scores et du butin.
// Les autres lui demandent (« touche », « prend »...) et appliquent ce qu'il annonce.
{
const T=THREE,W=Monde,$=i=>document.getElementById(i),{alea}=Base;
const ARMES=[ // degats par balle, coups par seconde, chargeur, réserve ramassée, dispersion, portée, recharge, recul
  // tete : multiplicateur ; chute : [pleins dégâts jusqu'à, dégâts réduits dès, part qui reste] ; chauffe : dispersion ajoutée par tir ; poids : recul de l'arme à l'écran ; lat : recul de côté, toujours le même
  {id:'pistolet',deg:21,cad:4.5,n:12,res:Infinity,dis:.011,por:110,rec:1.1,cou:.014,tete:1.9,chute:[25,75,.6],chauffe:.3,poids:.08,lat:[.3,-.3],zoom:58,c:'#dfe6ea'},
  {id:'mitraillette',deg:11,cad:10.5,n:30,res:90,dis:.022,por:90,rec:1.7,cou:.008,tete:1.6,chute:[18,55,.45],chauffe:.2,poids:.05,lat:[0,.1,-.2,.3,.6,.7,.3,-.4,-.7,-.8,-.4,.3],zoom:56,c:'#58b7ff'},
  {id:'pompe',deg:13,cad:1.25,n:6,res:18,dis:.05,por:34,tete:1.3,chute:[7,26,.25],chauffe:0,poids:.17,lat:[.3,-.3],rec:2.1,cou:.045,plombs:8,zoom:60,c:'#ff9a3c'},
  {id:'sniper',deg:78,cad:.85,n:5,res:15,dis:.05,por:240,rec:2.4,cou:.06,tete:1.9,chute:[240,241,1],chauffe:0,poids:.18,lat:[.25,-.25],zoom:16,c:'#c07bff'},
  {id:'lanceBananes',deg:95,cad:1,n:4,res:8,dis:.004,por:200,rec:2.5,cou:.04,tete:1,chute:[200,201,1],chauffe:0,poids:.16,lat:[.3,-.3],zoom:58,c:'#ffd52e'}];
const MUN=5,SOIN=6,RAYON=92,BUT=15,DUREE=480,LAVE=-1; // les cartes sont dans cartes.js
const reste=(a,d)=>{const[p,l,m]=a.chute;return d<=p?1:d>=l?m:1+(m-1)*(d-p)/(l-p);},tour=a=>Math.atan2(Math.sin(a),Math.cos(a)),DISTANCE=[15,12,6,36,22]; // distance de combat des robots, par arme
const NOMS=['Koko','Bobo','Cita','Zaza','Momo'],fini=Number.isFinite,vec=a=>Array.isArray(a)&&a.length==3&&a.every(v=>fini(v)&&Math.abs(v)<900),r2=v=>Math.round(v*100)/100;

// Dessin des armes : des bananes, le bout vers +z
const mats={},mat=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c})),matB=new T.MeshLambertMaterial({vertexColors:true,emissive:'#6b5200',emissiveIntensity:.55,side:T.DoubleSide});
const modele=k=>{const F=new Base.Forme(),C=c=>new T.Color(c),J1='#ffd52e',J2='#ffe566',V1='#8fae2e',N='#4a3310',M=new T.Matrix4();
  // banane : départ, longueur, courbure, grosseur, décalage de côté, couleurs
  const ban=(y,z,L,co,R,x=0,c1=J1,c2=J2)=>{const p=[],q=[];for(let i=0;i<=8;i++){const u=i/8;p.push([x,y+co*(4*u*(1-u)-.0),z+u*L]);q.push(R*[.35,.72,.95,1,1,.95,.82,.6,.34][i]);}F.tube(p,q,7,C(c1),C(c2));F.tube([[x,y,z-R*.9],[x,y,z+.01]],[R*.42,R*.36],6,C(V1),C(c1));F.tube([p[8],[x,y-.004,z+L+R*.45]],[R*.36,R*.26],6,C(N));};
  const b=(c,x,y,z,l,h,p,a=0)=>F.ajoute(new T.BoxGeometry(l,h,p),C(c),M.makeRotationX(a).setPosition(x,y,z)),pend=(x,y,z,L,R)=>{const p=[],q=[];for(let i=0;i<=6;i++){const u=i/6;p.push([x,y-u*L,z+.06*Math.sin(u*2.6)]);q.push(R*[.5,.85,1,1,.92,.7,.35][i]);}F.tube(p,q,7,C(J1),C(J2));};
  if(k==0){ban(.02,-.06,.3,.045,.036);pend(0,.03,-.01,.15,.026);}
  if(k==1){ban(.03,-.16,.5,.05,.042);pend(0,.04,.1,.2,.028);pend(0,.03,-.05,.14,.026);b(V1,0,.115,.08,.018,.03,.12);}
  if(k==2){ban(.045,-.02,.56,.03,.036,-.03);ban(.045,-.02,.56,.03,.036,.03);b('#7a5426',0,.02,.24,.1,.05,.13);b('#7a5426',0,0,-.14,.045,.08,.26,.18);}
  if(k==3){ban(.03,-.24,1,.05,.036);pend(0,.05,-.02,.15,.026);F.tube([[0,.15,-.05],[0,.15,.17]],[.028,.028],10,C(V1));F.tube([[0,.15,.165],[0,.15,.175]],[.03,.02],10,C('#bfe8ff'));b(V1,0,.11,.06,.016,.06,.03);}
  if(k==4){for(const [x,y] of [[-.05,0],[.05,0],[0,.075],[0,-.045]])ban(.05+y,-.14,.56,.02,.045,x);b('#7a5426',0,.055,.06,.17,.19,.05);pend(0,0,0,.15,.028);b(V1,0,.05,-.17,.07,.09,.07);}
  if(k==MUN){b('#9a6a34',0,-.04,0,.36,.18,.24);for(const x of[-.1,0,.1])ban(.05,-.13,.26,.05,.035,x);}
  if(k==SOIN){b('#fff6dd',0,0,0,.32,.24,.16);b('#e0321f',0,0,0,.2,.06,.17);b('#e0321f',0,0,0,.06,.18,.17);}
  return new T.Mesh(F.fin(),matB);};

const COUL=k=>k<5?ARMES[k].c:k==MUN?'#9bcc45':'#ff5a5a';
const creer=h=>{
  const {scene,cam,j,cv,amis}=h,E=Effets.creer({scene,cam,cv,joueurs:amis.joueurs,gerbe:h.gerbe,fort:h.fort}),C={actif:false,modele,ARMES,RAYON};
  let arbitre=false,moi=0,arene=0,graine=0,carte=Cartes.carte(0),prochaine=null,alterne=true,brule=0,temps=DUREE,fin=0,gagnant=null,pret=false,horloge=0,dernier=0,robots=1,prochainButin=0,envoi=0;
  const V=new Map(),L=new Map(),BO=new Map(),proj=[],feux=new Map(); // vies, butin, robots, projectiles, derniers tirs (mini-carte)
  const A=()=>carte,dansArene=(x,z,m=0)=>Math.hypot(x-A().x,z-A().z)<RAYON-m;
  C.dans=dansArene;C.borne=p=>{const a=A(),d=Math.hypot(p.x-a.x,p.z-a.z);if(d>RAYON-.6){p.x=a.x+(p.x-a.x)*(RAYON-.6)/d;p.z=a.z+(p.z-a.z)*(RAYON-.6)/d;}};
  // La carte : k = numéro dans cartes.js, g = tirage de la carte surprise
  const poseCarte=(k,g)=>{const neuve=k!=arene||g!=graine||!C.posee;if(neuve){arene=k;graine=g;carte=Cartes.carte(k,g);C.posee=true;}W.charge(carte.def?carte.id+g:null,carte.def);h.heureCarte(carte.def?.heure??.2);return neuve;};
  const enChaine=()=>!alterne?[arene,graine]:arene>=Cartes.NB?[Cartes.NB,Cartes.tirage()]:[(arene+1)%Cartes.NB,0]; // la carte d'après, si personne ne choisit
  C.carte=()=>[arene,graine];C.suite=()=>prochaine;C.nomCarte=()=>Cartes.nom(arene,graine);
  const nom=id=>id==moi?(h.moi().nom||txt('singe')):amis.joueurs.get(id)?amis.nomDe(amis.joueurs.get(id)):'?';
  const moiV=()=>V.get(moi);Object.defineProperties(C,{vivant:{get:()=>C.actif&&!!moiV()?.ok},fps:{get:()=>C.actif&&!!moiV()?.ok},arme:{get:()=>C.actif?S.sac[S.k].a:-1},butin:{get:()=>L},feux:{get:()=>feux},centre:{get:A},V:{get:()=>V},robots:{get:()=>BO},sac:{get:()=>S},temps:{get:()=>temps},fin:{get:()=>fin},moi:{get:()=>moi}});

  // --- Mon sac : pistolet toujours là, puis deux places
  const S={sac:[{a:0,n:12,r:Infinity}],k:0,cd:0,rech:0,tire:false,vise:false,kick:0,change:0,chaud:0,salve:0,repos:9,rp:0,rx:0,lp:0,ly:0};
  const sacNeuf=()=>{S.sac=[{a:0,n:12,r:Infinity}];S.k=0;S.cd=0;S.rech=0;S.change=.25;S.chaud=S.salve=S.rp=S.rx=S.lp=S.ly=0;montreArme();};
  const enMain=()=>S.sac[S.k];
  C.choisit=k=>{if(!C.actif||k<0||k>=S.sac.length||k==S.k)return;S.k=k;S.rech=0;S.cd=.3;S.change=.25;S.vise=false;Sons.recharge();montreArme();};
  C.suivante=s=>C.choisit((S.k+s+S.sac.length)%S.sac.length);
  C.enVise=()=>S.vise;C.recharge=()=>{const e=enMain(),a=ARMES[e.a];if(!C.vivant||S.rech||e.n>=a.n||e.r<=0)return;S.rech=a.rec;S.vise=false;Sons.recharge();};
  C.tire=v=>{S.tire=v&&C.vivant;};C.vise=v=>{S.vise=v&&C.vivant&&!S.rech;};
  // Le joueur qui retient lui-même son arme ne la voit pas redescendre une seconde fois
  C.compense=dy=>{if(dy>0)S.rx-=Math.min(S.rx,dy);};
  // L'arme et les mains devant les yeux
  const vue=new T.Group(),porte=new T.Group();vue.add(porte);cam.add(vue);vue.visible=false;const mains=[0,1].map(k=>{const g=new T.Group(),bras=new T.Mesh(new T.CylinderGeometry(.035,.05,.42,9),new T.MeshLambertMaterial()),p=new T.Mesh(new T.SphereGeometry(.048,12,9),mat('#f0cfa0'));bras.rotation.x=1.25;bras.position.set(0,-.07,-.2);g.add(bras,p);porte.add(g);g.bras=bras;return g;});
  const eclair=new T.Mesh(new T.IcosahedronGeometry(.07,0),new T.MeshBasicMaterial({color:'#fff2a0',transparent:true,opacity:.9,toneMapped:false}));eclair.visible=false;porte.add(eclair);let tenue=null;const BOUT=[.27,.37,.57,.79,.45];
  const montreArme=()=>{if(tenue){porte.remove(tenue);tenue.geometry.dispose();}tenue=modele(enMain().a);porte.add(tenue);mains[0].position.set(0,-.07,0);mains[1].position.set(.02,-.03,[.05,.17,.24,.26,.22][enMain().a]);mains.forEach(m=>m.bras.material.color.set(Singe.POILS[h.moi().poil]?.[0]||'#8a5229'));eclair.position.set(0,.04,BOUT[enMain().a]);hud();};

  // --- Traces de balles, explosions, projectiles
  const traces=[...Array(36)].map(()=>{const m=new T.Mesh(new T.CylinderGeometry(.012,.012,1,4).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:'#ffe9a0',transparent:true,toneMapped:false,fog:false,depthWrite:false}));m.visible=false;m.vie=0;scene.add(m);return m;});let ti=0;
  const trace=(a,b,c)=>{const m=traces[ti=(ti+1)%36],l=a.distanceTo(b);if(l<.5)return;m.position.copy(a).lerp(b,.5);m.lookAt(b);m.scale.set(1,1,l);m.material.color.set(c);m.vie=.09;m.visible=true;const f=vols[vi=(vi+1)%30];f.a.copy(a);f.b.copy(b);f.t=0;f.d=Math.max(.02,l/170);f.m.visible=true;};
  const petite=new Base.Forme();{const p=[],q=[];for(let i=0;i<=5;i++){const u=i/5;p.push([0,Math.sin(u*3.14)*.035,u*.17-.085]);q.push(.026*[.35,.8,1,1,.8,.35][i]);}petite.tube(p,q,6,new T.Color('#ffd52e'),new T.Color('#ffe566'));}const gp=petite.fin(),vols=[...Array(30)].map(()=>{const m=new T.Mesh(gp,matB);m.visible=false;m.scale.setScalar(1.3);scene.add(m);return{m,a:new T.Vector3(),b:new T.Vector3(),t:0,d:1};});let vi=0;
  const souffles=[...Array(5)].map(()=>{const m=new T.Mesh(new T.IcosahedronGeometry(1,2),new T.MeshBasicMaterial({color:'#ffc23a',transparent:true,toneMapped:false,depthWrite:false}));m.visible=false;m.vie=0;scene.add(m);return m;});let si=0;
  const lance=(id,o,d)=>{const m=new T.Mesh(h.banane,h.matBanane);m.scale.setScalar(1.3);scene.add(m);proj.push({id,m,p:o.clone(),v:d.clone().multiplyScalar(34),t:0});};
  const oteProj=k=>{scene.remove(proj[k].m);proj.splice(k,1);};
  const son=(p,f)=>{const d=p.distanceTo(cam.position);if(d<110)Sons.cote(d<1?0:.75*((p.z-cam.position.z)*Math.sin(cv.yaw)-(p.x-cam.position.x)*Math.cos(cv.yaw))/d,()=>f(1/(1+d*.055)));};
  // Ce que rencontre une balle : { d, id, tete }
  const v1=new T.Vector3(),v2=new T.Vector3();const sphere=(o,d,c,r)=>{v2.subVectors(c,o);const b=v2.dot(d);if(b<0)return Infinity;const q=v2.lengthSq()-b*b;return q>r*r?Infinity:b-Math.sqrt(r*r-q);};
  const impact=(o,d,por)=>{let m={d:W.rayon(o,d,por),id:null,tete:false};for(const a of amis.joueurs.values()){if(!a.singe.racine.visible||!V.get(a.id)?.ok)continue;if(a.p.distanceTo(o)>por+2)continue;const t=sphere(o,d,a.singe.tete.localToWorld(v1.set(0,.13,.02)),.25),c=Math.min(sphere(o,d,a.singe.torse.localToWorld(v1.set(0,.22,0)),.27),sphere(o,d,a.singe.torse.localToWorld(v1.set(0,-.05,0)),.25));if(Math.min(t,c)<m.d)m={d:Math.min(t,c),id:a.id,tete:t<=c};}return m;};

  // --- Butin
  const montreButin=(i,ty,x,y,z,la)=>{oteButin(i);const g=new T.Group(),m=modele(ty),c=COUL(ty);m.scale.setScalar(ty<5?1.7:1.5);m.position.y=.55;g.add(m);const f=new T.Mesh(new T.CylinderGeometry(.09,.22,7,10,1,true).translate(0,3.5,0),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false,toneMapped:false}));g.add(f);g.position.set(x,y,z);g.visible=!!la;scene.add(g);L.set(i,{i,ty,x,y,z,la:!!la,g,m,re:0,att:0});};
  const oteButin=i=>{const o=L.get(i);if(!o)return;scene.remove(o.g);o.g.traverse(m=>m.geometry?.dispose());L.delete(i);};
  const videButin=()=>{for(const i of[...L.keys()])oteButin(i);};
  const mur=new T.Mesh(new T.CylinderGeometry(RAYON,RAYON,70,72,1,true),new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{uT:Base.U.uT},vertexShader:'varying vec2 u;varying float d;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;varying float d;uniform float uT;void main(){float l=step(.93,fract(u.x*144.+u.y*10.))+step(.93,fract(u.x*144.-u.y*10.));float a=(.05+l*.4)*(1.-smoothstep(10.,60.,abs(d)))+.05;gl_FragColor=vec4(1.,.42,.12,a*(1.-u.y));}'}));mur.visible=false;scene.add(mur);

  // --- Messages. demande : vers l'arbitre. annonce : l'arbitre vers tous
  const demande=m=>arbitre?traite(0,m):amis.envoie({k:'c',...m}),annonce=m=>{applique(m);amis.envoie({k:'c',...m});};
  const scores=()=>[...V].map(([id,v])=>[id,v.vie,v.sc,v.mo,v.ok?1:0]);
  C.instantane=()=>({t:'manche',ar:arene,g:graine,re:Math.round(temps),f:fin>0?Math.ceil(fin):0,v:scores(),l:[...L.values()].map(o=>[o.i,o.ty,r2(o.x),r2(o.y),r2(o.z),o.la?1:0])});
  const cacheAvatars=()=>{for(const a of amis.joueurs.values())a.cache=!V.get(a.id)?.ok;};
  const applique=m=>{const v=V.get(m.id);
    if(m.t=='manche'){if(!Number.isInteger(m.ar)||m.ar<0||m.ar>Cartes.NB||!Number.isInteger(m.g)||m.g<0||m.g>1e6||!Array.isArray(m.v)||!Array.isArray(m.l))return;const neuve=poseCarte(m.ar,m.g);if(neuve||!arbitre)h.dit(C.nomCarte());if(!arbitre)prochaine=null;temps=+m.re||0;E.vide();fin=+m.f||0;gagnant=null;V.clear();for(const s of m.v.slice(0,20))if(Array.isArray(s)&&s.every(fini))V.set(s[0],{vie:s[1],sc:s[2],mo:s[3],ok:!!s[4]});videButin();for(const b of m.l.slice(0,60))if(Array.isArray(b)&&b.every(fini)&&b[1]>=0&&b[1]<=SOIN)montreButin(...b);mur.position.set(A().x,30,A().z);while(proj.length)oteProj(0);cacheAvatars();dessineFin();hud();}
    else if(m.t=='vit'){if(!vec(m.p)||!fini(m.id))return;const n=v||{vie:100,sc:0,mo:0};n.vie=100;n.ok=true;V.set(m.id,n);const a=amis.joueurs.get(m.id);if(a){a.cache=false;a.t.length=0;}if(m.id==moi){sacNeuf();h.place(...m.p);cv.yaw=Math.atan2(A().x-m.p[0],A().z-m.p[2]);cv.pit=0;mort(null);}hud();}
    else if(m.t=='vie'&&v&&fini(m.v)){const n=v.vie-m.v,a=amis.joueurs.get(m.id);v.vie=m.v;if(n>0&&a)E.touche(a);if(m.id==moi){if(n>0){$('degats').style.opacity=Math.min(1,.35+n/60);S.bleu=.35;Sons.aie();E.secoue(.25+n/130);const p=m.par!=moi&&amis.joueurs.get(m.par)?.p;if(p)E.cote(p);}hud();}else if(m.par==moi&&n>0){S.marque=.16;$('marque').className=m.h?'on tete':'on';Sons.touche(!!m.h);if(a)E.chiffre(m.id,n,a.p,m.h,m.v<=0);}}
    else if(m.t=='mort'&&v){v.ok=false;v.vie=0;v.mo++;const p=V.get(m.par);if(p&&m.par!=m.id)p.sc++;else v.sc=Math.max(0,v.sc-1);const a=amis.joueurs.get(m.id);if(a){E.tombe(a,m.par==moi?j.p:amis.joueurs.get(m.par)?.p);a.cache=true;h.gerbe(a.p,14,4,['#ffe14a','#fff3b0','#8a5229']);son(a.p,x=>Sons.poc(x));}journal(m);if(m.id==moi){S.tire=S.vise=false;mort(m);}else if(m.par==moi){Sons.elimine();S.marque=.4;$('marque').className='on mort';$('elim').textContent=txt('cTuElimines',nom(m.id));S.elim=1.8;}hud();}
    else if(m.t=='tir'&&vec(m.o)&&vec(m.d)&&ARMES[m.a]&&fini(m.l)){if(m.id==moi)return;feux.set(m.id,2.2);const o=v1.fromArray(m.o).clone(),d=new T.Vector3().fromArray(m.d).normalize();son(o,x=>Sons.tir(m.a,x));if(m.a==4)lance(m.id,o,d);else{const n=ARMES[m.a].plombs?4:1;for(let k=0;k<n;k++)trace(o,o.clone().addScaledVector(d,Math.min(240,Math.max(0,m.l))).add(new T.Vector3(k&&Math.random()-.5,k&&Math.random()-.5,k&&Math.random()-.5)),'#ffe9a0');}}
    else if(m.t=='boum'&&vec(m.p)){const p=new T.Vector3().fromArray(m.p),k=proj.findIndex(o=>o.id==m.id);if(k>=0)oteProj(k);const s=souffles[si=(si+1)%5];s.position.copy(p);s.vie=.35;s.visible=true;h.gerbe(p,26,9,['#ffe14a','#fff3b0','#8a6b43']);son(p,x=>Sons.boum(x));E.secoue(.85*Math.max(0,1-p.distanceTo(cam.position)/20));}
    else if(m.t=='arme'){const a=amis.joueurs.get(m.id);if(!a)return;E.prepare(a,PREPARE);if(m.c==moi)son(a.p,x=>Sons.alerte(Math.max(.5,x)));}
    else if(m.t=='pris'){const o=L.get(m.i);if(!o)return;if(m.id==moi)recoitButin(o);if(m.x)oteButin(m.i);else{o.la=false;o.g.visible=false;}}
    else if(m.t=='butin'&&Array.isArray(m.b)&&m.b.length==6&&m.b.every(fini)&&m.b[1]>=0&&m.b[1]<=SOIN)montreButin(...m.b);
    else if(m.t=='ote')oteButin(m.i);
    else if(m.t=='part'){V.delete(m.id);hud();}
    else if(m.t=='temps'&&fini(m.re)){temps=m.re;}
    else if(m.t=='suite'&&Number.isInteger(m.ar)&&m.ar>=0&&m.ar<=Cartes.NB&&Number.isInteger(m.g)){prochaine=[m.ar,m.g];dessineFin();}
    else if(m.t=='fin'){fin=m.f||10;gagnant=m.g;S.tire=S.vise=false;dessineFin();Sons.lieu();}
  };
  C.recoit=(id,m)=>{if(!C.actif||typeof m.t!='string')return;if(arbitre)traite(id,m);else if(id===0)applique(m);};

  // --- L'arbitre
  const pos=id=>id==0&&arbitre?j.p:BO.get(id)?.p||(s=>s?v2.set(s[1],s[2],s[3]).clone():null)(amis.joueurs.get(id)?.t.at(-1));
  const PREPARE=.7,traite=(id,m)=>{const v=V.get(id),t=performance.now();
    if(m.t=='pret'){if(!v){V.set(id,{vie:0,sc:0,mo:0,ok:false});ajusteRobots();revit(id);if(id)amis.envoieA(id,{k:'c',...C.instantane()});}return;}
    if(!v||fin>0)return;
    if(m.t=='prend'){const o=L.get(m.i),p=pos(id);if(!v.ok||!o?.la||!p||Math.hypot(o.x-p.x,o.y-p.y,o.z-p.z)>7)return;if(o.ty==SOIN){if(v.vie>=100)return;annonce({t:'vie',id,v:Math.min(100,v.vie+50)});}o.re=18+Math.random()*8;annonce({t:'pris',i:o.i,id,x:o.temp?1:0});return;}
    if(m.t=='tir'){if(v.ok&&vec(m.o)&&vec(m.d)&&ARMES[m.a]&&fini(m.l)&&t-(v.tir||0)>45){v.tir=t;annonce({t:'tir',id,a:m.a,o:m.o,d:m.d,l:m.l});}return;}
    if(m.t=='touche'){const a=ARMES[m.a],n=Math.min(a?.plombs||1,Math.max(1,m.n|0)),p=pos(id),q=pos(m.c);if(!a||m.a==4||m.c===id||!p||!q||t-(v.ok?0:v.quand||0)>400&&!v.ok||p.distanceTo(q)>a.por+15)return;const ck='t'+m.a;if(m.un!==v.un&&t-(v[ck]||0)<600/a.cad)return;v[ck]=t;v.un=m.un;blesse(m.c,id,a.deg*n*(m.h?a.tete:1)*reste(a,p.distanceTo(q)),m.a,!!m.h);return;}
    if(m.t=='boum'){if(!vec(m.p)||t-(v.b||0)<550)return;v.b=t;explose(id,new T.Vector3().fromArray(m.p));}};
  const explose=(id,p)=>{annonce({t:'boum',id,p:p.toArray().map(r2)});for(const[c,w]of[...V]){const q=pos(c);if(!w.ok||!q)continue;const d=Math.hypot(q.x-p.x,q.y+.5-p.y,q.z-p.z);if(d<5.5)blesse(c,id,ARMES[4].deg*(1-d/6.5)*(c==id?.5:1),4,false);}};
  const blesse=(c,par,d,a,tete)=>{const v=V.get(c);if(!v?.ok||fin>0||v.protege>0)return;const n=Math.max(0,Math.round(v.vie-d));annonce({t:'vie',id:c,v:n,par,h:tete?1:0});if(n>0){const b=BO.get(c);if(b&&!b.voit&&par!=c){b.cible=par;const q=pos(par);if(q)b.dern=[q.x,q.y,q.z];}return;}
    const p=pos(c),b=BO.get(c),ar=b?b.arme:c==0?enMain().a:amis.joueurs.get(c)?.t.at(-1)?.[14];v.quand=performance.now();v.ret=3.5;annonce({t:'mort',id:c,par,a});if(ar>0&&ar<5&&p&&L.size<55){const y=W.appui(p.x,p.z,p.y+.3,W.pres(p.x,p.z)).y,i=prochainButin++;annonce({t:'butin',b:[i,ar,r2(p.x),r2(Math.max(0,y)),r2(p.z),1]});const o=L.get(i);o.temp=25;}
    if(V.get(par)?.sc>=BUT)termine();};
  const ditSuite=()=>{if(fin>0)annonce({t:'suite',ar:prochaine[0],g:prochaine[1]});};
  const termine=()=>{prochaine??=enChaine();const g=[...V].sort((a,b)=>b[1].sc-a[1].sc||a[1].mo-b[1].mo)[0];annonce({t:'fin',g:g?.[0]??0,f:10});ditSuite();};
  const point=(m=6)=>{for(let k=0;k<60;k++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*(RAYON-m),x=A().x+Math.cos(a)*d,z=A().z+Math.sin(a)*d,y=W.sol(x,z);if(y<1||W.pres(x,z).some(o=>o.R!=null?Math.hypot(o.x-x,o.z-z)<o.R+1:o.bl.some(b=>Math.hypot(b.x-x,b.z-z)<b.r+.4))||W.boites.some(b=>x>b.x0-.7&&x<b.x1+.7&&z>b.z0-.7&&z<b.z1+.7))continue;return[x,y,z];}return[A().x,W.sol(A().x,A().z)+12,A().z];};
  const revit=id=>{let m=null,s=-1;for(let k=0;k<10;k++){const p=point(12);let d=200;for(const[c,v]of V)if(c!=id&&v.ok){const q=pos(c);if(q)d=Math.min(d,Math.hypot(q.x-p[0],q.z-p[2]));}if(d>s){s=d;m=p;}}const b=BO.get(id);if(b)Object.assign(b,{etat:'sol',vy:0,arme:0,cible:null,voit:false,vu:0,perche:0,but:null,dern:null,fuit:false,tirs:0,prep:0,raf:5});if(b)b.p.set(...m);annonce({t:'vit',id,p:m.map(r2)});V.get(id).protege=2;};
  const seme=()=>{const l=[],types=[1,1,1,2,2,2,3,3,4,4,MUN,MUN,MUN,MUN,MUN,SOIN,SOIN,SOIN,SOIN,1,2,MUN,SOIN,3,4,1],per=W.arbres.filter(o=>dansArene(o.x,o.z,10)).flatMap(o=>W.appuis(o).per.filter(p=>!p.liane));types.forEach((ty,i)=>{let p=point();if(i%2&&per.length){const q=per[Math.random()*per.length|0];p=[q.x,q.y,q.z];}l.push([i,ty,...p.map(r2),1]);});{const t=A().id=='temple'?[W.autel]:W.tresors.filter(o=>dansArene(o.x,o.z,4));[[7,3],[9,4],[18,SOIN]].forEach(([i,ty],k)=>{const o=t[k];if(o)l[i]=[i,ty,r2(o.x),r2(o.y),r2(o.z),1];});} // les hauteurs gardent les meilleures armes
    prochainButin=100;return l;};
  const manche=()=>{ajusteRobots();const v=[...V.keys()].map(id=>[id,0,0,0,0]);annonce({t:'manche',ar:arene,g:graine,re:DUREE,f:0,v,l:seme()});for(const id of V.keys())revit(id);};
  const change=()=>{fin=0;poseCarte(...(prochaine||enChaine()));prochaine=null;manche();};
  const ajusteRobots=()=>{const hum=[...V.keys()].filter(i=>i<100).length,veut=robots?Math.max(0,6-hum):0;while(BO.size>veut){const id=[...BO.keys()].pop();BO.delete(id);amis.oteBot(id);annonce({t:'part',id});}
    for(let k=0;BO.size<veut&&k<5;k++){const id=100+k;if(BO.has(id))continue;amis.ajouteBot(id,{nom:NOMS[k],poil:(k+1)%6,chap:['aucun','paille','explorateur','fleurs','aucun'][k]});BO.set(id,{id,p:new T.Vector3(),vy:0,vx:0,vz:0,cap:0,pit:0,arme:0,etat:'sol',cd:0,pense:Math.random(),vu:0});V.set(id,{vie:0,sc:0,mo:0,ok:false});revit(id);}};
  const pas=()=>{const t=performance.now(),dt=Math.min(1.5,(t-dernier)/1000);dernier=t;if(!C.actif||h.enPause()||!V.size)return;
    if(fin>0){fin-=dt;if(fin<=0)change();return;}
    temps-=dt;if(temps<=0){temps=0;return termine();}if((envoi+=dt)>2){envoi=0;amis.envoie({k:'c',t:'temps',re:Math.round(temps)});}
    for(const[id,v]of V){if(v.protege>0)v.protege-=dt;if(!v.ok&&(v.ret=(v.ret??0)-dt)<=0)revit(id);}
    if(W.lave&&(brule+=dt)>.4){brule=0;for(const[id,v]of V){const p=v.ok&&pos(id);if(p&&p.y<-.2&&W.sol(p.x,p.z)<-.4)blesse(id,id,16,LAVE,false);}}
    for(const o of[...L.values()]){if(o.temp){if((o.temp-=dt)<=0)annonce({t:'ote',i:o.i});}else if(!o.la&&(o.re-=dt)<=0)annonce({t:'butin',b:[o.i,o.ty,o.x,o.y,o.z,1]});}
    for(const b of BO.values())if(V.get(b.id)?.ok){let d=Math.min(dt,.3);while(d>0){bouge(b,Math.min(d,.05));d-=.05;}if(fin>0||!V.get(b.id)?.ok)continue;reflechit(b,dt);amis.etatBot(b.id,[Math.round(t),r2(b.p.x),r2(b.p.y),r2(b.p.z),r2(b.cap),b.etat=='vol'?2:b.etat=='air'?1:b.p.y<-.4?5:0,r2(Math.hypot(b.vx,b.vz)),0,0,0,0,-1,-1,r2(b.pit),b.arme]);}};

  // --- Les singes robots
  const bouge=(b,dt)=>{const p=b.p;if(b.etat=='vol'){const f=b.bond;f.k+=dt;if(f.k>=f.t){p.set(...f.a);b.etat='sol';b.vx=b.vz=b.vy=0;b.perche=2+Math.random()*4;}else p.set(f.de[0]+f.v[0]*f.k,f.de[1]+f.v[1]*f.k-11*f.k*f.k,f.de[2]+f.v[2]*f.k);return;}
    let vx=0,vz=0;if(b.perche>0){b.perche-=dt;if(b.perche<=0&&!bondit(b))b.but=null;}else if(b.voit&&b.ou&&!b.fuit){const dx=b.ou[0]-p.x,dz=b.ou[1]-p.z,d=Math.hypot(dx,dz)||1,r=Math.max(-1,Math.min(1,(d-DISTANCE[b.arme])/5))*(robots>1?4.8:3.8),c=b.cote*(robots>1?3.2:2.2);vx=dx/d*r-dz/d*c;vz=dz/d*r+dx/d*c;}else if(b.but){const dx=b.but[0]-p.x,dz=b.but[2]-p.z,d=Math.hypot(dx,dz);if(d<1){b.but=null;b.fuit=false;}else{vx=dx/d*6.2;vz=dz/d*6.2;}}
    const x0=p.x,z0=p.z,k=1-Math.exp(-8*dt);b.vx+=(vx-b.vx)*k;b.vz+=(vz-b.vz)*k;p.x+=b.vx*dt;p.z+=b.vz*dt;const l=W.pres(p.x,p.z);
    for(const o of l){if(o.R==null||p.y>o.top-.4)continue;const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz)||.01,R=o.R+.35;if(d<R){p.x=o.x+dx/d*R-dz/d*dt*3;p.z=o.z+dz/d*R+dx/d*dt*3;}}
    for(const o of W.boites)if(p.x>o.x0-.2&&p.x<o.x1+.2&&p.z>o.z0-.2&&p.z<o.z1+.2&&p.y<o.y1-.5&&p.y+1>o.y0){if(o.y1-p.y<2){p.y=o.y1+.02;}else{const c=[p.x-o.x0+.2,o.x1+.2-p.x,p.z-o.z0+.2,o.z1+.2-p.z],i=c.indexOf(Math.min(...c));if(i<2)p.x+=i?c[1]:-c[0];else p.z+=i==3?c[3]:-c[2];b.but=null;}}
    C.borne(p);let m=W.appui(p.x,p.z,p.y+.1,l);if(W.lave&&m.quoi=='sol'&&m.y<.3&&p.y<4&&W.sol(x0,z0)>=m.y){p.x=x0;p.z=z0;b.vx=b.vz=0;b.but=null;b.cote=-(b.cote||1);if(Math.random()<.1)bondit(b);m=W.appui(x0,z0,p.y+.1,l);}const y=Math.max(m.y,-.55);if(p.y>y+.6||b.etat=='air'){b.vy-=22*dt;p.y+=b.vy*dt;b.etat='air';if(p.y<=y){p.y=y;b.vy=0;b.etat='sol';}}else p.y=y;
    if(!b.voit&&Math.hypot(b.vx,b.vz)>.5)tourne(b,Math.atan2(b.vx,b.vz),dt);};
  const tourne=(b,c,dt)=>{const d=tour(c-b.cap),m=(robots>1?7:4.5)*dt;b.cap=tour(b.cap+Math.max(-m,Math.min(m,d)));return Math.abs(d)-m;};
  const bondit=b=>{const c=W.pres(b.p.x,b.p.z).filter(o=>o.R!=null).flatMap(o=>W.appuis(o).per).filter(q=>{const d=Math.hypot(q.x-b.p.x,q.z-b.p.z),y=q.y-b.p.y;return!q.liane&&d>3&&d<12&&y<4.8&&y>-9&&dansArene(q.x,q.z,3);});if(!c.length)return false;const q=c[Math.random()*c.length|0],dy=q.y-b.p.y,D=Math.hypot(q.x-b.p.x,q.z-b.p.z),H=Math.max(dy,0)+1.3+D*.11,vy=Math.sqrt(44*H),t=vy/22+Math.sqrt(2*(H-dy)/22);b.bond={k:0,t,a:[q.x,q.y,q.z],de:b.p.toArray(),v:[(q.x-b.p.x)/t,vy,(q.z-b.p.z)/t]};b.vx=b.bond.v[0];b.vz=b.bond.v[2];b.etat='vol';if(!b.voit)b.cap=Math.atan2(b.vx,b.vz);return true;};
  const oeil=p=>new T.Vector3(p.x,p.y+.85,p.z);
  const cherche=(b,t)=>{let g=null,n=70;for(const o of L.values()){if(!o.la||!t(o.ty)||o.y-W.sol(o.x,o.z)>1.5)continue;const d=Math.hypot(o.x-b.p.x,o.z-b.p.z);if(d<n){n=d;g=[o.x,o.y,o.z];}}return g;};
  const contre=(id,b)=>{let n=0;for(const o of BO.values())if(o!=b&&o.cible===id&&o.voit&&V.get(o.id)?.ok)n++;return n;}; // combien d'autres robots s'occupent déjà de lui
  const libre=(o,u,d)=>W.rayon(o,u,d)>=d-.6;
  const reflechit=(b,dt)=>{const dur=robots>1;b.cd-=dt;b.pense-=dt;
    if(b.pense<=0){b.pense=.22+Math.random()*.12;const o=oeil(b.p);let m=null,md=0,ms=Infinity;
      // le plus proche, en évitant de se mettre à plusieurs sur le même
      for(const[id,v]of V){if(id==b.id||!v.ok||v.protege>0)continue;const q=pos(id);if(!q)continue;const c=oeil(q),d=c.distanceTo(o),s=d+14*contre(id,b)-(id===b.cible?6:0);if(d>=(dur?60:46)||s>=ms||!libre(o,c.sub(o).normalize(),d))continue;m=id;md=d;ms=s;}
      if(m==null){b.voit=false;if(b.cible!=null&&!b.dern&&Math.random()<.25)b.cible=null;}else{if(!b.voit||b.cible!==m){b.vu=0;b.tirs=0;b.prep=0;b.delai=(dur?.5:.95)+md*.006+Math.random()*.25;}b.cible=m;b.voit=true;}
      if(Math.random()<.2)b.cote=Math.random()<.5?-1:1;b.cote??=1;
      if(b.etat=='sol'&&b.perche<=0&&Math.random()<.035)bondit(b);
      if(b.etat=='sol'&&b.perche<=0)for(const o of L.values())if(o.la&&Math.hypot(o.x-b.p.x,o.y-b.p.y,o.z-b.p.z)<1.8){if(o.ty<5&&!b.arme){traite(b.id,{t:'prend',i:o.i});b.arme=o.ty;b.prep=0;}else if(o.ty==SOIN&&V.get(b.id).vie<80)traite(b.id,{t:'prend',i:o.i});}
      if(V.get(b.id).vie<45&&!b.fuit){const g=cherche(b,t=>t==SOIN);if(g){b.but=g;b.fuit=true;}}
      if(!b.but||!b.fuit&&Math.random()<.02){b.fuit=false;b.but=(()=>{const g=!b.arme&&cherche(b,t=>t<5);if(g)return g;if(b.dern){const d=b.dern;b.dern=null;return d;} // là où il l'a vu pour la dernière fois, pas là où il est
        const l=[...V].filter(([i,v])=>i!=b.id&&v.ok).map(([i])=>pos(i)).filter(Boolean),s=l[Math.random()*l.length|0];return s&&Math.random()<.6?[s.x+(Math.random()-.5)*30,0,s.z+(Math.random()-.5)*30]:point();})();}}
    if(b.cible==null||!b.voit)return;const q=pos(b.cible),w=V.get(b.cible);if(!q||!w?.ok){b.cible=null;b.voit=false;b.dern=null;return;}
    b.ou=[q.x,q.z];b.dern=[q.x,q.y,q.z];const o=oeil(b.p),c=oeil(q);c.y-=.15;const d=c.distanceTo(o)||.01,face=tourne(b,Math.atan2(c.x-o.x,c.z-o.z),dt);b.pit=-Math.asin(Math.max(-1,Math.min(1,(c.y-o.y)/d)));b.vu+=dt;const a=ARMES[b.arme];if(b.vu<b.delai||b.cd>0||face>.2||d>a.por*.9)return;
    // les armes lourdes se préparent, et ça se voit
    if(b.arme>=3){if(!b.prep){b.prep=PREPARE;annonce({t:'arme',id:b.id,c:b.cible});return;}if((b.prep-=dt)>0)return;b.prep=0;}
    const u=c.clone().sub(o).normalize();if(!libre(o,u,d)){b.voit=false;return;}
    if(b.arme==1){b.raf--;b.cd=.11;if(b.raf<=0){b.raf=4+Math.random()*4|0;b.cd=(dur?.45:.75)+Math.random()*.5;}}else b.cd=(dur?1.4:2.1)/a.cad*(.8+Math.random()*.5);
    const vite=b.cible===0&&arbitre?Math.hypot(j.v.x,j.v.z)>6:amis.joueurs.get(b.cible)?.t.at(-1)?.[6]>6,rate=b.arme!=3&&b.tirs<(dur?1:2),pr=rate?0:Math.max(.05,((dur?.66:.44)-d*.006)*(vite?.6:1)*(contre(b.cible,b)>=(dur?2:1)?.45:1)),ok=Math.random()<pr;b.tirs++;
    if(!ok){const e=.07+.8/d,x=Math.random()*6.283;u.add(new T.Vector3(Math.cos(x)*Math.cos(b.cap),Math.abs(Math.sin(x))*.6,-Math.cos(x)*Math.sin(b.cap)).multiplyScalar(e)).normalize();}const lo=o.clone().addScaledVector(u,.45);
    annonce({t:'tir',id:b.id,a:b.arme,o:lo.toArray().map(r2),d:u.toArray().map(x=>Math.round(x*1e4)/1e4),l:r2(ok?d:W.rayon(o,u,a.por))});
    if(b.arme==4){if(ok||Math.random()<.5){const p=c.clone().add(new T.Vector3(Math.random()-.5,0,Math.random()-.5).multiplyScalar(ok?2:9));setTimeout(()=>{if(C.actif&&arbitre&&V.has(b.id)&&!fin)explose(b.id,p);},d/34*1000);}}else if(ok)blesse(b.cible,b.id,a.deg*(a.plombs?Math.max(1,6-d*.3):1)*reste(a,d)*(dur?.85:.62)*(b.arme==3?.75:1),b.arme,Math.random()<.05);};

  // --- Mon côté : tirer, ramasser
  const recoitButin=o=>{Sons.ramasse();if(o.ty==SOIN){h.dit(txt('cSoin'));return;}if(o.ty==MUN){for(const e of S.sac)if(e.a)e.r=Math.min(ARMES[e.a].res*2,e.r+Math.ceil(ARMES[e.a].res*.6));h.dit(txt('cMunitions'));hud();return;}
    const e=S.sac.find(e=>e.a==o.ty);if(e)e.r=Math.min(ARMES[e.a].res*2,e.r+ARMES[e.a].res);else{const n={a:o.ty,n:ARMES[o.ty].n,r:ARMES[o.ty].res};if(S.sac.length<3){S.sac.push(n);if(S.k==0)S.k=S.sac.length-1;}else S.sac[S.k||1]=n,S.k=S.k||1;S.rech=0;S.change=.25;S.vise=false;montreArme();}h.dit(txt('a_'+ARMES[o.ty].id));hud();};
  const proche=()=>{let m=null,d=2.1;for(const o of L.values()){if(!o.la)continue;const x=Math.hypot(o.x-j.p.x,(o.y-j.p.y)*.8,o.z-j.p.z);if(x<d){d=x;m=o;}}return m;};
  C.echange=()=>{const o=S.pres;if(o?.la&&C.vivant)demande({t:'prend',i:o.i});};
  const D=new T.Vector3(),O=new T.Vector3(),K=new T.Vector3();
  // Dispersion du moment : premier tir précis, puis elle grandit en tirant, en courant, en l'air
  const ecart=()=>{const e=enMain(),a=ARMES[e.a];return(S.vise?(e.a==3?0:a.dis*.45):a.dis)*((a.chauffe?.35+S.chaud*.9:.85)+Math.min(1,Math.hypot(j.v.x,j.v.z)/9)*.6+(j.etat=='air'||j.etat=='vol'?.4:0));};
  const tire=()=>{const e=enMain(),a=ARMES[e.a];e.n--;S.cd+=1/a.cad;S.kick=1;cam.getWorldPosition(O);const dis=ecart(),n=a.plombs||1,par=new Map();let l=a.por,dir=null;eclair.getWorldPosition(K);
    for(let k=0;k<n;k++){const ra=dis*Math.sqrt(Math.random()),an=Math.random()*6.283;D.set(Math.cos(an)*ra,Math.sin(an)*ra,-1).normalize().applyQuaternion(cam.quaternion);dir??=D.clone();if(e.a==4)break;const m=impact(O,D,a.por),b=O.clone().addScaledVector(D,m.d);if(!k)l=m.d;trace(K,b,'#fff0b0');if(m.id!=null){const t=par.get(m.id)||par.set(m.id,{n:0,h:0}).get(m.id);t.n++;if(m.tete)t.h++;if(k<2)h.gerbe(b,3,1.8,['#ffe14a','#fff3b0']);}else if(m.d<a.por&&k<3)h.gerbe(b,3,2.2,['#8a6b43','#b9b29a']);}
    Sons.tir(e.a,1);feux.set(moi,1);if(e.a==4)lance(moi,K.clone(),dir);demande({t:'tir',a:e.a,o:K.toArray().map(r2),d:dir.toArray().map(x=>Math.round(x*1e4)/1e4),l:r2(l)});const un=S.un=(S.un||0)+1;for(const[c,t]of par)demande({t:'touche',c,a:e.a,n:t.n,h:t.h*2>t.n?1:0,un});
    const f=a.cou*(S.vise?.7:1);S.rp+=f;S.lp+=f*a.lat[S.salve++%a.lat.length];S.chaud=Math.min(1.2,S.chaud+a.chauffe);S.repos=0;if(e.a!=4)E.peau(j.v);if(a.poids>.1)E.secoue(.22);if(!e.n)S.auto=.25;hud();};
  C.tick=(dt,joue)=>{if(!C.actif)return;const viv=C.vivant,e=enMain(),a=ARMES[e.a];
    if(!pret&&joue){pret=true;demande({t:'pret'});}
    S.cd=Math.max(S.cd-dt,-dt);if(!arbitre&&fin<=0&&temps>0)temps-=dt;if(!arbitre&&fin>0)fin-=dt;for(const[i,t]of feux)t>dt?feux.set(i,t-dt):feux.delete(i);
    if(S.auto&&(S.auto-=dt)<=0){S.auto=0;if(!e.n)C.recharge();}
    if(S.rech&&(S.rech-=dt)<=0){S.rech=0;const n=Math.min(a.n-e.n,e.r);e.n+=n;e.r-=n;Sons.pret();hud();}
    // recul : monte vite, puis redescend tout seul quand on arrête
    {const k=1-Math.exp(-28*dt),u=S.rp*k,w=S.lp*k;S.rp-=u;S.lp-=w;S.rx+=u;S.ly+=w;let p=-u,y=w;if((S.repos+=dt)>.12){const q=1-Math.exp(-7*dt);p+=S.rx*q;y-=S.ly*q;S.rx*=1-q;S.ly*=1-q;}if(viv){cv.pit=Math.max(-1.45,Math.min(1.45,cv.pit+p));cv.yaw+=y;}if(S.repos>.35)S.salve=0;S.chaud=Math.max(0,S.chaud-1.3*dt);}
    if(viv&&joue&&fin<=0){if(S.tire&&S.cd<=0&&!S.rech){if(e.n>0)tire();else{S.cd=.3;Sons.vide();C.recharge();}}
      const o=S.pres=proche();if(o&&(o.att-=dt)<=0&&(o.ty==SOIN?moiV().vie<100:o.ty==MUN?S.sac.length>1:S.sac.length<3||S.sac.some(e=>e.a==o.ty))){o.att=.6;demande({t:'prend',i:o.i});}}else S.pres=null;
    const pr=S.pres&&S.pres.ty<5&&S.sac.length>2&&!S.sac.some(e=>e.a==S.pres.ty)?txt('cEchange',txt('a_'+ARMES[S.pres.ty].id)):'';if($('prise').textContent!=pr){$('prise').textContent=pr;}
    // vue
    S.kick*=Math.exp(-(a.poids>.1?7.5:12)*dt);const lag=Math.max(-.09,Math.min(.09,tour(cv.yaw-(S.y0??cv.yaw))/Math.max(dt,.004)*.012));S.y0=cv.yaw;S.lag=(S.lag||0)+(lag-(S.lag||0))*Math.min(1,dt*10);const rec=S.rech?Math.sin(Math.PI*Math.min(1,1-S.rech/a.rec)):0;S.change=Math.max(0,S.change-dt);const vis=S.vise&&!S.rech,z=S.z=(S.z||0)+((vis?1:0)-(S.z||0))*Math.min(1,dt*14),luf=vis&&e.a==3&&z>.7;vue.visible=C.fps&&joue&&!luf;$('lunette').className=luf&&C.fps&&joue?'on':'';$('viseur').className=C.fps&&!luf?'on':'';const w=Math.hypot(j.v.x,j.v.z),t=Base.U.uT.value,bal=j.etat=='sol'?Math.min(1,w/6):.15;
    porte.position.set(.19*(1-z)+Math.sin(t*9)*.008*bal*(1-z),-.21+z*.075+Math.abs(Math.cos(t*9))*.01*bal*(1-z)-S.change*.9-rec*.1,-.42+S.kick*a.poids);porte.rotation.set(-S.kick*a.poids*1.9-rec*.55+S.change*1.5,Math.PI+S.lag*(1-z*.7),rec*.45,'YXZ');mains[1].position.y=-.03-rec*.2;eclair.visible=S.kick>.72&&S.cd>0;eclair.rotation.z=t*40;eclair.scale.setScalar(.7+a.poids*7);
    const px=Math.round(3+Math.tan(ecart())*innerHeight/2/Math.tan(cam.fov*Math.PI/360));if(S.px!=px){S.px=px;$('viseur').style.setProperty('--e',px+'px');}const rc=S.rech?Math.round((1-S.rech/a.rec)*100):-1;if(S.rc!=rc){S.rc=rc;$('rech').className=rc<0?'':'on';$('rech').style.setProperty('--r',rc+'%');}if(S.elim&&(S.elim-=dt)<=0){S.elim=0;$('elim').textContent='';}
    if(S.marque&&(S.marque-=dt)<=0){S.marque=0;$('marque').className='';}if(S.bleu&&(S.bleu-=dt)<=0){S.bleu=0;$('degats').style.opacity=0;}
    if(S.mort>0){S.mort-=dt;const x=txt('cRetour',Math.max(1,Math.ceil(S.mort)));if($('retour').textContent!=x)$('retour').textContent=x;}
    for(const m of traces)if(m.vie>0){m.vie-=dt;m.material.opacity=Math.max(0,m.vie/.09);m.visible=m.vie>0;}
    for(const f of vols)if(f.m.visible){f.t+=dt;if(f.t>f.d)f.m.visible=false;else{f.m.position.copy(f.a).lerp(f.b,f.t/f.d);f.m.lookAt(f.b);f.m.rotateX(f.t*30);}}
    for(const m of souffles)if(m.vie>0){m.vie-=dt;const k=1-m.vie/.35;m.scale.setScalar(.5+k*4.5);m.material.opacity=(1-k)*.8;m.visible=m.vie>0;}
    for(let k=proj.length-1;k>=0;k--){const o=proj[k];o.t+=dt;o.v.y-=12*dt;const l=o.v.length()*dt,d=o.v.clone().normalize(),m=impact(o.p,d,l+.2);const cogne=m.d<l+.19||o.t>5;o.p.addScaledVector(d,Math.min(l,m.d));o.m.position.copy(o.p);o.m.rotation.set(o.t*14,o.t*5,0);if(cogne){oteProj(k);if(o.id==moi){demande({t:'boum',p:o.p.toArray().map(r2)});k=Math.min(k,proj.length);}}}
    for(const o of L.values())if(o.la){o.m.rotation.y=t*1.5+o.i;o.m.position.y=.6+Math.sin(t*2+o.i)*.09;o.g.visible=Math.hypot(o.x-j.p.x,o.z-j.p.z)<110;}
    const s=fin>0?Math.ceil(fin):Math.max(0,Math.ceil(temps)),x=(s/60|0)+':'+String(s%60).padStart(2,'0');if($('chrono').textContent!=x)$('chrono').textContent=x;
    E.tick(dt,joue);}; // en dernier : la secousse ne doit pas dévier les tirs
  C.zoom=()=>{const a=ARMES[enMain().a];return 74+(a.zoom-74)*(S.z||0)+(h.fort()?S.kick*a.poids*16*(1-(S.z||0)):0);};C.douceur=()=>S.vise?Math.tan(ARMES[enMain().a].zoom*Math.PI/360)/Math.tan(74*Math.PI/360):1;
  C.nomVu=()=>{if(!C.fps)return null;cam.getWorldPosition(O);D.set(0,0,-1).applyQuaternion(cam.quaternion);return impact(O,D,60).id;};

  // --- Affichage
  const hud=()=>{if(!C.actif)return;const v=moiV(),e=enMain();$('combat').classList.toggle('faible',!!v?.ok&&v.vie<=30);$('balles').className=e.n<=ARMES[e.a].n*.25?'peu':'';$('vie').style.setProperty('--v',(v?.vie||0)+'%');$('vieN').textContent=v?.vie||0;$('balles').textContent=e.n;$('reserve').textContent=e.r==Infinity?'∞':e.r;$('armeNom').textContent=txt('a_'+ARMES[e.a].id);
    $('sac').replaceChildren(...S.sac.map((s,k)=>{const b=document.createElement('span');b.textContent=(k+1)+' '+txt('a_'+ARMES[s.a].id);b.className=k==S.k?'choisi':'';b.style.setProperty('--c',ARMES[s.a].c);return b;}));
    $('scores').replaceChildren(...[...V].sort((a,b)=>b[1].sc-a[1].sc||a[1].mo-b[1].mo).slice(0,8).map(([id,s])=>{const d=document.createElement('div'),n=document.createElement('span'),b=document.createElement('b');n.textContent=nom(id);b.textContent=s.sc;d.append(n,b);if(id==moi)d.className='moi';return d;}));};
  C.hud=()=>{hud();dessineFin();};
  const journal=m=>{const d=document.createElement('p'),a=document.createElement('b'),i=document.createElement('span'),b=document.createElement('b');a.textContent=m.par==m.id?'':nom(m.par);i.textContent=' '+txt(m.a==LAVE?'a_lave':'a_'+(ARMES[m.a]||ARMES[0]).id)+' → ';b.textContent=nom(m.id);d.append(a,i,b);$('journal').prepend(d);while($('journal').children.length>4)$('journal').lastChild.remove();setTimeout(()=>d.remove(),6000);};
  const mort=m=>{S.mort=m?3.5:0;$('mort').className=m?'on':'';if(m)$('tueur').textContent=m.par==m.id||m.par==null?txt('cToutSeul'):txt('cElimine',nom(m.par));};
  const dessineFin=()=>{const f=$('fin');f.className=fin>0&&gagnant!=null?'on':'';if(!(fin>0)||gagnant==null){f.replaceChildren();return;}mort(null);const t=document.createElement('h2'),l=document.createElement('div'),s=document.createElement('p');t.textContent=gagnant==moi?txt('cGagne'):txt('cGagnant',nom(gagnant));s.textContent=prochaine?txt('cSuite',Cartes.nom(...prochaine)):'';l.append(...[...V].sort((a,b)=>b[1].sc-a[1].sc||a[1].mo-b[1].mo).map(([id,v])=>{const d=document.createElement('div'),n=document.createElement('span'),b=document.createElement('b'),m=document.createElement('small');n.textContent=nom(id);b.textContent=txt('cPoints',v.sc);m.textContent=txt('cMorts',v.mo);d.append(n,b,m);if(id==moi)d.className='moi';return d;}));f.replaceChildren(t,l,s);};

  const demarre=()=>{C.actif=true;pret=false;fin=0;gagnant=null;mur.visible=true;document.body.classList.add('combat');Base.U.uFps.value=1;W.reg.haut=.42;W.refaire();sacNeuf();};
  C.lance=(n,k=0,suite=true)=>{C.arrete();robots=n;alterne=suite;arbitre=true;moi=0;prochaine=null;V.clear();demarre();poseCarte(k,k>=Cartes.NB?Cartes.tirage():0);h.dit(C.nomCarte());applique({t:'manche',ar:arene,g:graine,re:DUREE,f:0,v:[],l:seme()});dernier=performance.now();horloge=setInterval(pas,50);};
  C.choisitCarte=(k,g)=>{if(!C.actif||!arbitre)return;prochaine=[k,k>=Cartes.NB?g||Cartes.tirage():0];ditSuite();};
  C.enchaine=v=>{alterne=v;if(fin>0){prochaine=enChaine();ditSuite();}};
  C.changeCarte=()=>{if(C.actif&&arbitre&&prochaine)change();}; // tout de suite, sans attendre la fin de la manche
  C.regleRobots=n=>{if(!C.actif||!arbitre)return;robots=n;if(!(fin>0))ajusteRobots();hud();}; // en pleine manche ; pendant les résultats, à la manche suivante
  C.rejoint=(id,m)=>{C.arrete();arbitre=false;moi=id;demarre();applique(m);};
  C.parti=id=>{if(!C.actif)return;if(arbitre&&V.has(id)){annonce({t:'part',id});ajusteRobots();}};
  C.arrete=()=>{if(!C.actif)return;clearInterval(horloge);for(const id of BO.keys())amis.oteBot(id);BO.clear();V.clear();videButin();while(proj.length)oteProj(0);feux.clear();E.vide();S.elim=0;$('elim').textContent='';$('rech').className='';S.rc=-1;$('combat').classList.remove('faible');C.actif=false;arbitre=false;mur.visible=vue.visible=false;fin=0;C.posee=false;prochaine=null;W.charge(null);S.tire=S.vise=false;mort(null);dessineFin();$('journal').replaceChildren();$('viseur').className=$('lunette').className=$('marque').className='';$('degats').style.opacity=0;document.body.classList.remove('combat');Base.U.uFps.value=0;W.reg.haut=1;W.refaire();for(const a of amis.joueurs.values())a.cache=false;};
  C.test={blesse,termine,pos,traite,impact,reste,effets:E};
  return C;
};
window.Combat={creer,ARMES,modele};
}
