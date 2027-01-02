// La circulation : rues, feux, véhicules, piétons. Aucun dessin ici, donc testable sans navigateur.
// Repère : x vers l'est, y vers le sud, une unité ≈ un mètre. s = position de l'avant du véhicule sur son tronçon.
// Chaque entrée de carrefour a son propre feu : c.feux[d], d = sens de marche des véhicules qui le voient.
const Moteur=(()=>{
const DX=[1,0,-1,0],DY=[0,1,0,-1];        // sens 0 est, 1 sud, 2 ouest, 3 nord ; à droite = sens+1
const ARRET=8,VOIE=2.25,DEMI=4.5,PASSAGE=6.2;
const TYPES={
 citadine:{long:4.6,larg:2.15,poids:22,v:1.04},berline:{long:5.4,larg:2.2,poids:28,v:1},suv:{long:5.3,larg:2.3,poids:18,v:1},
 taxi:{long:5.4,larg:2.2,poids:9,v:1.06},fourgon:{long:6.6,larg:2.4,poids:9,v:.94},bus:{long:11.4,larg:2.6,poids:5,v:.86},
 camion:{long:9.2,larg:2.6,poids:6,v:.84},ambulance:{long:6.6,larg:2.4,poids:0,v:1.2}};
function hasard(g){let a=g>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

function chemin(c,d,m){
 const o=(d+m)%4,r=(d+1)%4,ro=(o+1)%4;
 const a={x:c.x-DX[d]*ARRET+DX[r]*VOIE,y:c.y-DY[d]*ARRET+DY[r]*VOIE},b={x:c.x+DX[o]*ARRET+DX[ro]*VOIE,y:c.y+DY[o]*ARRET+DY[ro]*VOIE};
 const h=m==1?3.3:m==3?4.5:5,P=[[a.x,a.y]];let l=0;const S=[0],N=m?24:1;
 for(let i=1;i<=N;i++){const u=i/N,w=1-u;let x,y;
  if(!m){x=b.x;y=b.y}else{const p=(A,B,ia,ib)=>w*w*w*A+3*w*w*u*(A+ia*h)+3*w*u*u*(B-ib*h)+u*u*u*B;x=p(a.x,b.x,DX[d],DX[o]);y=p(a.y,b.y,DY[d],DY[o])}
  const q=P[P.length-1];l+=Math.hypot(x-q[0],y-q[1]);P.push([x,y]);S.push(l)}
 return{P,S,long:l,d,o,m}}
// point du chemin à la distance s ; prolongé tout droit avant le début et après la fin
function surChemin(k,s){const{P,S}=k,n=S.length-1;let i=1;if(s>=S[n])i=n;else if(s>0)while(i<n&&S[i]<s)i++;
 const u=(s-S[i-1])/(S[i]-S[i-1]);return[P[i-1][0]+(P[i][0]-P[i-1][0])*u,P[i-1][1]+(P[i][1]-P[i-1][1])*u]}
const posture=(a,b)=>({x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,a:Math.atan2(a[1]-b[1],a[0]-b[0])});
// deux carrosseries se touchent-elles ? (rectangles orientés, marge en plus ou en moins)
function touche(A,la,wa,B,lb,wb,marge){const dx=B.x-A.x,dy=B.y-A.y;if(dx*dx+dy*dy>(la+lb+4)*(la+lb+4)/4)return false;
 la=la/2+marge;wa=wa/2+marge;lb/=2;wb/=2;const ca=Math.cos(A.a),sa=Math.sin(A.a),cb=Math.cos(B.a),sb=Math.sin(B.a),c=Math.abs(ca*cb+sa*sb),s=Math.abs(ca*sb-sa*cb);
 return Math.abs(dx*ca+dy*sa)<la+lb*c+wb*s&&Math.abs(dy*ca-dx*sa)<wa+lb*s+wb*c&&Math.abs(dx*cb+dy*sb)<lb+la*c+wa*s&&Math.abs(dy*cb-dx*sb)<wb+la*s+wa*c}
// Zone commune à deux trajets d'un carrefour, pour deux gabarits donnés : A la touche de a0 à a1, B de b0 à b1. null s'ils ne se gênent pas.
// La réponse est la même vue de l'un ou de l'autre : sinon chacun peut croire que l'autre lui laisse la place.
const PAS=.5,zones=new Map(),traces=new Map();
function trace(d,m,l){const c=d+'/'+m+'/'+l;let t=traces.get(c);if(!t){const k=chemin({x:0,y:0},d,m);t=[];for(let s=0;s<=k.long+l+PAS;s+=PAS)t.push(posture(surChemin(k,s-l*.12),surChemin(k,s-l*.88)));traces.set(c,t)}return t}
function zone(rel,v,mv,w,mw){const c=rel+'/'+mv+v.type+mw+w.type;let z=zones.get(c);if(z!==undefined)return z;
 if(c>(4-rel)%4+'/'+mw+w.type+mv+v.type){const y=zone((4-rel)%4,w,mw,v,mv);z=y&&{a0:y.b0,a1:y.b1,b0:y.a0,b1:y.a1};zones.set(c,z);return z}
 const A=trace(0,mv,v.long),B=trace(rel,mw,w.long);let a0=1e9,a1=-1,b0=1e9,b1=-1;
 for(let i=0;i<A.length;i++)for(let j=0;j<B.length;j++)if(touche(A[i],v.long,v.larg,B[j],w.long,w.larg,.22)){if(i<a0)a0=i;if(i>a1)a1=i;if(j<b0)b0=j;if(j>b1)b1=j}
 z=a1<0?null:{a0:(a0-1)*PAS,a1:(a1+1)*PAS,b0:(b0-1)*PAS,b1:(b1+1)*PAS};zones.set(c,z);return z}

// opt.aide : défaites de suite sur ce niveau (0 à 3). Chaque défaite rend les conducteurs plus patients et les pertes plus légères.
function creer(niv,opt={}){
 const aide=Math.max(0,Math.min(3,opt.aide|0)),PATIENCE=(niv.patience??1)*Math.pow(1.2,aide),PERTE=(niv.perte??1)*Math.pow(.7,aide);
 const rnd=hasard(opt.graine??niv.graine),bras=opt.bras||64,glisse=/pluie|orage|neige/.test(niv.theme)?.8:1;
 const nx=niv.xs.length,ny=niv.ys.length,C=[],voies=[],entrees=[];
 const M={niv,C,voies,entrees,V:[],P:[],temps:0,passes:0,fluides:0,chocs:0,causes:{},points:0,serie:0,serieMax:0,serieT:0,humeur:80,sifflet:niv.sifflet?1:0,aide,ev:[],fini:null,bras,annonce:null};
 niv.ys.forEach((y,j)=>niv.xs.forEach((x,i)=>C.push({i:C.length,x,y,bras:[1,1,1,1],feux:[],ent:[],sor:[],k:{},voits:[],dedans:[],bloque:0})));
 for(const c of niv.coupe||[]){const[a,b]=c.split(':').map(Number);C[a].bras[b]=0}
 const voie=(x0,y0,d,long,de,vers)=>{const r=(d+1)%4,a=[x0+DX[r]*VOIE,y0+DY[r]*VOIE],v={id:voies.length,d,long,de,vers,voits:[],P:[a,[a[0]+DX[d]*long,a[1]+DY[d]*long]],S:[0,long]};voies.push(v);if(de)de.sor[d]=v;if(vers)vers.ent[d]=v;return v};
 C.forEach((c,n)=>{const i=n%nx,j=n/nx|0;for(let d=0;d<4;d++){if(!c.bras[d])continue;const a=i+DX[d],b=j+DY[d];
  if(a>=0&&a<nx&&b>=0&&b<ny){const e=C[b*nx+a];voie(c.x+DX[d]*ARRET,c.y+DY[d]*ARRET,d,Math.hypot(e.x-c.x,e.y-c.y)-2*ARRET,c,e)}
  else{voie(c.x+DX[d]*ARRET,c.y+DY[d]*ARRET,d,bras-ARRET,c,null);entrees.push(voie(c.x+DX[d]*bras,c.y+DY[d]*bras,(d+2)%4,bras-ARRET,null,c))}}});
 C.forEach((c,n)=>{const axe=((n%nx)+(n/nx|0))%2;for(let d=0;d<4;d++)if(c.ent[d]){c.feux[d]={etat:!niv.rouge&&d%2==axe?'vert':'rouge',t:9};for(const m of[0,1,3])if(c.sor[(d+m)%4])c.k[d+'-'+m]=chemin(c,d,m)}});
 M.pos=(v,r)=>{const s=v.s-r;if(s<0&&v.avant)return surChemin(v.avant,v.avant.long+s);return surChemin(v.seg,s)};
 M.pose=v=>posture(M.pos(v,v.long*.12),M.pos(v,v.long*.88));

 function choisir(v,voie){const c=voie.vers;if(!c){v.m=0;return}
  if(opt.gauche&&c.k[voie.d+'-3']&&rnd()<opt.gauche){v.m=3;return}
  const p=[];for(const[m,w]of[[0,v.long>9?70:60],[1,22],[3,v.type=='ambulance'?8:16]])if(c.k[voie.d+'-'+m])p.push([m,w]);
  let r=rnd()*p.reduce((a,b)=>a+b[1],0);for(const[m,w]of p){r-=w;if(r<=0){v.m=m;return}}v.m=p[0][0]}
 let num=0,ticket=0;
 function naitre(type,voie){const T=TYPES[type];const v={id:num++,type,long:T.long,larg:T.larg,teinte:rnd()*997|0,vmax:11*T.v*(.94+rnd()*.12),v:9,s:0,seg:voie,avant:null,c:null,m:0,attente:0,patience:(type=='ambulance'?17:30)*PATIENCE*(.85+rnd()*.3),furieux:false,enrage:0,arrete:false,accident:0,freine:false,age:0,cede:0,ticket:Infinity,dev:(rnd()-.5)*.5};
  const q=voie.voits[voie.voits.length-1];if(q)v.v=Math.min(9,q.v+2);choisir(v,voie);voie.voits.push(v);M.V.push(v);return v}
 const placeEntree=e=>{const q=e.voits[e.voits.length-1];return!q||q.s-q.long>3.5};
 let dette=1.2,tAmbu=niv.ambu?niv.ambu*.6:Infinity;
 M.avance=()=>niv.cible<Infinity?Math.min(1,M.passes/niv.cible):Math.min(1,M.temps/niv.duree);
 function apparitions(dt){const a=M.avance();dette+=dt*(niv.debit[0]+(niv.debit[1]-niv.debit[0])*a)/60;
  if(dette>=1){const L=entrees.filter(e=>placeEntree(e)&&e!=M.annonce?.e);if(L.length){dette-=1;const e=L[rnd()*L.length|0];let r=rnd()*97,ty='berline';for(const k in TYPES){r-=TYPES[k].poids;if(r<=0){ty=k;break}}
    if(niv.tuto==1&&M.temps<25&&(ty=='bus'||ty=='camion'))ty='citadine';naitre(ty,e)}else dette=Math.min(dette,3)}
  tAmbu-=dt;if(tAmbu<=0){tAmbu=niv.ambu;M.annonce={e:entrees[rnd()*entrees.length|0],t:3.5};M.ev.push({n:'annonce',e:M.annonce.e})}
  if(M.annonce){M.annonce.t-=dt;if(M.annonce.t<=0&&placeEntree(M.annonce.e)){naitre('ambulance',M.annonce.e);M.annonce=null}}}

 const surPassage=(c,b)=>M.P.some(p=>p.c==c&&p.b==b&&p.etat==1);
 // un niveau impossible à perdre garde toujours un fond de patience : la jauge ne reste pas vide
 const FOND=niv.perdre===false&&niv.cible<Infinity?25:0;
 function humeur(x){M.humeur=Math.max(FOND,Math.min(100,M.humeur+(x<0?x*PERTE:x)))}
 // quelques véhicules déjà en route au départ
 for(const e of entrees)if(rnd()<.7){const v=naitre(['citadine','berline','suv','taxi'][rnd()*4|0],e);v.s=8+rnd()*(e.long-26)}

 // pour les tests : toutes les rues entre carrefours pleines, chacun voulant aller dans une autre rue pleine
 if(opt.plein)for(const L of voies)if(L.de&&L.vers){for(let p=L.long-.6;p>6.5;p-=7.1){const v=naitre('berline',L);v.s=p;v.v=0;const I=[3,0,1].filter(m=>L.vers.sor[(L.d+m)%4]?.vers);if(I.length)v.m=I[0]}}
 // ---- feux ----
 // un feu rouge passe au vert tout de suite ; un feu vert passe par l'orange
 M.basculer=(c,d)=>{const f=c.feux[d];if(M.fini||!f||f.etat=='orange')return false;f.t=0;f.etat=f.etat=='vert'?'orange':'vert';M.ev.push({n:f.etat=='vert'?'vert':'feu',c,d});return true};
 M.toutRouge=c=>{let n=0;for(let d=0;d<4;d++)if(c.feux[d]?.etat=='vert'&&M.basculer(c,d))n++;return n>0};
 M.siffler=()=>{if(M.sifflet<1||M.fini)return false;M.sifflet=0;for(const v of M.V){v.attente=0;v.furieux=false;v.enrage=0;if(v.fonce&&!v.c)v.fonce=v.engage=false}humeur(5);M.ev.push({n:'sifflet'});return true};
 M.couleur=(c,d)=>{const f=c.feux[d];return!f||f.etat=='rouge'?0:f.etat=='orange'?1:2}; // 0 rouge, 1 orange, 2 vert
 M.danger=c=>[0,2].some(d=>M.couleur(c,d)==2)&&[1,3].some(d=>M.couleur(c,d)==2);

 // ---- conduite ----
 function place(c,o,v){const s=c.sor[o];if(!s.vers)return true;const q=s.voits[s.voits.length-1];let l=q?q.s-q.long+q.v*.9:s.long,p=s.long;for(const w of s.voits)p-=w.long+1.7;for(const w of c.voits)if(w.seg.o==o){l-=w.long+1.7;p-=w.long+1.7}return Math.min(l,p+1.5)>v.long+1.2}
 // rue visée pleine : après deux secondes, le conducteur prend une autre direction (sinon une boucle de rues pleines se bloque pour toujours)
 function devier(v,voie,dt){const c=voie.vers;if(v.v>.5||c.bloque||!(M.couleur(c,voie.d)==2||v.furieux)||place(c,(voie.d+v.m)%4,v)){v.plein=0;return}
  v.plein=(v.plein||0)+dt;if(v.plein<2)return;v.plein=0;const L=[0,1,3].filter(m=>m!=v.m&&c.k[voie.d+'-'+m]&&place(c,(voie.d+m)%4,v));if(L.length)v.m=L[rnd()*L.length|0]}
 function peutEntrer(v,voie){const c=voie.vers;if(!c)return true;if(c.bloque>0)return false;const o=(voie.d+v.m)%4;if(!place(c,o,v))return false;
  const g=voie.long-v.s,f=M.couleur(c,voie.d),pieton=surPassage(c,voie.d)||surPassage(c,(voie.d+2)%4)||surPassage(c,o);
  if(v.engage)return true; // trop tard pour freiner à l'orange : il passe, même si le feu vient de rougir
  if(pieton)return false;
  if(f==0)return v.furieux&&g<2.2&&v.enrage>1.2&&(v.engage=v.fonce=true);
  if(f==1&&v.v*v.v/(18*glisse)<=g-.2)return false;if(f==1)v.engage=true;
  // feux basculés d'un coup : laisser passer celui d'en travers qui n'a pas pu freiner à l'orange et n'a pas encore franchi sa ligne
  for(const L of c.ent){const w=L&&L.voits[0];if(w&&w.engage&&!w.fonce&&!w.accident&&(L.d-voie.d+4)%2&&M.couleur(c,L.d)!=2&&zone((L.d-voie.d+4)%4,v,v.m,w,w.m))return false}
  // on attend que le carrefour se vide de ceux qui n'ont plus le vert ; ceux qui ont le vert aussi, personne ne les attend
  for(const{v:w,s,k}of c.dedans){const rel=(k.d-voie.d+4)%4;if(!(rel%2)||w.accident||M.couleur(c,k.d)==2)continue;const z=zone(rel,v,v.m,w,k.m);if(z&&s<z.b1)return false}
  // politesse : laisser passer celui d'en face qui attend depuis longtemps pour tourner à gauche
  if(v.m!=3&&v.v*v.v<12*g+2&&c.voits.some(w=>w.seg.m==3&&w.seg.d==(voie.d+2)%4&&w.cede>3.5))return false;
  return true}

 function conduire(v,i,voie,c,dt){
  let vo=v.vmax,a=Infinity;const am=6.5*glisse,b=9*glisse;v.bouche=false;
  const obst=(g,vl,s0)=>{const dv=v.v-vl,se=s0+Math.max(0,v.v*.42+v.v*dv/(2*Math.sqrt(am*b)));const r=g<=.05?9:se/g;a=Math.min(a,am*(1-r*r))};
  const file=(L,base)=>{const q=L.voits[L.voits.length-1];if(q)obst(base+q.s-q.long,q.v,1.6)};
  // tout ce qui peut gêner le trajet k dans le carrefour J ; sA = position de l'avant sur k (négative avant la ligne)
  // suivre celui qui vient de la même rue tant que son arrière n'a pas dégagé
  const suivre=(J,k,sA)=>{for(const{v:w,s:sB,k:q}of J.dedans)if(w!=v&&q.d==k.d&&sB>sA&&(q.m==k.m||sB<(zone(0,v,k.m,w,q.m)?.b1??0))){const g=sB-w.long-sA;obst(g,w.v,1.6);if(g<3.5)v.bouche=true}};
  const traverser=(J,k,sA)=>{let attend=false;suivre(J,k,sA);
   for(const{v:w,s:sB,k:q}of J.dedans){if(w==v)continue;const rel=(q.d-k.d+4)%4;
    if(!rel)continue;
    const z=zone(rel,v,k.m,w,q.m);if(!z||sB>=z.b1||sA>z.a0)continue;const la=sB>z.b0;let cede;
    if(w.accident)cede=la;
    else if(rel==2)cede=la||(w.bouche&&w.v<.6?false:k.m==3&&q.m!=3?true:k.m!=3&&q.m==3?false:w.ticket<v.ticket);
    else cede=la&&w.v<1||!v.grille&&M.couleur(J,q.d)!=2&&!w.grille&&w.ticket<v.ticket;
    if(cede){obst(z.a0-.35-sA,0,.3);if(rel==2)attend=true}}
   if(k.m==3){const L=J.ent[(k.d+2)%4];if(L&&M.couleur(J,L.d)>0)for(let n=0;n<L.voits.length&&n<4;n++){const w=L.voits[n];if(w.m==3||(n==0&&!w.peut)||(w.bouche&&w.v<1))break;
     const z=zone(2,v,3,w,w.m);if(!z||sA>z.a0)continue;const arrive=(L.long-w.s+z.b0)/Math.max(w.v,6.5),degage=(z.a1-Math.max(sA,-4))/Math.max(4.6,Math.min(6,v.v))+.5;
     if(arrive<degage){obst(z.a0-.35-sA,0,.3);attend=true}}}
   return attend};
  if(voie){const reste=voie.long-v.s;
   if(i>0){const q=voie.voits[i-1];obst(q.s-q.long-v.s,q.v,1.6)}
   else if(voie.vers){const J=voie.vers;devier(v,voie,dt);v.peut=peutEntrer(v,voie);
    const k=J.k[voie.d+'-'+v.m];if(!v.peut){obst(reste,0,.5);suivre(J,k,-reste)}else{traverser(J,k,-reste);file(J.sor[k.o],reste+k.long)}}
   if(voie.vers&&v.m&&reste<13)vo=Math.min(vo,(v.m==1?5.5:6.5)+reste*.35);
  }else{const k=v.seg,av=v.s;if(k.m)vo=Math.min(vo,k.m==1?5.8:7);
   if(traverser(c,k,av)&&v.v<.8)v.cede+=dt;
   file(c.sor[k.o],k.long-av);
   if(av<k.long-3.2&&surPassage(c,k.o))obst(k.long-3.4-av,0,.3)}
  const libre=am*(1-Math.pow(v.v/vo,4));a=Math.max(-22*glisse,Math.min(a,libre));
  v.freine=a<-1.5||v.v<.3;v.v=Math.max(0,v.v+a*dt);v.s+=v.v*dt;v.age+=dt;
  if(v.v<.6){if(v.age>.5)v.arrete=true;if(voie)v.attente+=dt}else v.attente=Math.max(0,v.attente-dt*.35);
  if(!v.furieux&&v.attente>v.patience){v.furieux=true;M.serie=0;humeur(v.type=='ambulance'?-14:-6);M.ev.push({n:v.type=='ambulance'?'ambuTard':'furieux',v})}
  if(v.furieux&&voie&&i==0)v.enrage+=dt}

 // ---- accidents : dès que deux carrosseries se touchent ----
 // niveaux sévères : à partir du quatrième en une minute, ils coûtent deux fois et demie plus ; tout mettre au vert ne doit pas être une bonne façon de jouer
 let recents=[];
 function accident(v,w,c,cause){const suite=v.accident||w.accident;for(const u of[v,w])if(!u.accident){const p=M.pose(u);u.accident=5;u.v=0;u.px=p.x;u.py=p.y}
  c.bloque=5.2;M.serie=0;if(!suite){M.chocs++;M.causes[cause]=(M.causes[cause]||0)+1}if(!suite)recents=[...recents.filter(t=>M.temps-t<60),M.temps];humeur((suite?-6:-18)*(niv.severe&&recents.length>3?2.5:1));M.ev.push({n:'choc',x:(v.px+w.px)/2,y:(v.py+w.py)/2,c,cause,suite})}
 function chocs(c){const D=c.dedans;for(let i=0;i<D.length;i++)for(let j=i+1;j<D.length;j++){const A=D[i],B=D[j],v=A.v,w=B.v;if(v.accident&&w.accident)continue;
   if(!touche(M.pose(v),v.long,v.larg,M.pose(w),w.long,w.larg,-.12))continue;
   accident(v,w,c,v.accident||w.accident?'suite':v.brule==c||w.brule==c?'grille':(A.k.d-B.k.d)%2?'verts':'inconnu')}}
 const recenser=c=>{c.dedans=c.voits.map(v=>({v,s:v.s,k:v.seg}));for(const L of c.sor)if(L)for(const v of L.voits)if(v.avant&&v.s<v.long+.3)c.dedans.push({v,s:v.avant.long+v.s,k:v.avant})};

 // ---- piétons : ils traversent une rue quand ses deux sens sont au rouge ----
 function pietons(dt){const taux=niv.pietons*C.length/60;
  if(rnd()<taux*dt*(M.P.length<40?1:0)*1.6){const c=C[rnd()*C.length|0],B=[0,1,2,3].filter(b=>c.bras[b]);const b=B[rnd()*B.length|0],cote=rnd()<.5?-1:1;
   M.P.push({id:num++,c,b,cote,u:-6.1-rnd()*.8,dec:rnd()*1.6-.8,etat:0,t:0,v:2.5+rnd()*.9,teinte:rnd()*997|0,bord:9,phase:rnd()*6})}
  for(const p of M.P){const c=p.c,b=p.b,rouge=M.couleur(c,b)+M.couleur(c,(b+2)%4)==0;
   if(p.etat==0){if(p.bord>0){p.bord-=p.v*dt;p.marche=true}else{p.marche=false;if(rouge&&!c.bloque&&!c.dedans.some(({v,s,k})=>k.o==b||(k.d==(b+2)%4&&s-v.long<4))&&!c.voits.some(v=>v.grille)&&!c.ent.some(L=>{const v=L&&L.voits[0];return v&&v.engage&&(L.d==(b+2)%4||(L.d+v.m)%4==b)})){p.etat=1;p.marche=true}}}
   else if(p.etat==1){p.u+=p.v*dt*(rouge?1:1.9);if(p.u>6.1)p.etat=2}
   else{p.bord-=p.v*dt;if(p.bord<-9)p.fin=true}}
  M.P=M.P.filter(p=>!p.fin)}
 M.posPieton=p=>{const{c,b}=p,r=(b+1)%4,l=p.u*p.cote,w=PASSAGE+p.dec+(p.etat==0?Math.max(0,p.bord):p.etat==2?-p.bord:0);
  return{x:c.x+DX[b]*w+DX[r]*l,y:c.y+DY[b]*w+DY[r]*l,alpha:p.etat==0?Math.min(1,(9-p.bord)/2+.05):p.etat==2?Math.min(1,(9+p.bord)/2):1}};

 M.pas=dt=>{if(M.fini)return;M.temps+=dt;apparitions(dt);
  for(const c of C){for(const f of c.feux)if(f){f.t+=dt;if(f.etat=='orange'&&f.t>1.3){f.etat='rouge';f.t=0}}c.bloque=Math.max(0,c.bloque-dt);recenser(c)}
  if(niv.pietons)pietons(dt);
  for(const v of M.V)if(v.accident&&(v.accident-=dt)<=0){v.parti=true;M.ev.push({n:'remorque',x:v.px,y:v.py})}
  for(const L of voies){L.voits=L.voits.filter(v=>!v.parti);for(let i=0;i<L.voits.length;i++)if(!L.voits[i].accident)conduire(L.voits[i],i,L,null,dt);
   const v=L.voits[0];if(!v)continue;
   if(L.vers&&v.s>=L.long){L.voits.shift();const c=L.vers,k=c.k[L.d+'-'+v.m];v.s-=L.long;v.avant=L;v.seg=k;v.cede=0;v.c=c;v.ticket=ticket++;v.brule=null;c.voits.push(v);
     if(M.couleur(c,L.d)==0&&(v.fonce||!v.engage)){v.grille=true;v.brule=c;M.ev.push({n:'grille',v})}}
   else if(!L.vers&&v.s-v.long>L.long+2){L.voits.shift();v.parti=true;M.passes++;M.points+=10;humeur(.35);M.sifflet=Math.min(1,M.sifflet+1/26);
     if(v.type=='ambulance'&&!v.furieux){M.points+=150;humeur(6);M.ev.push({n:'ambuOk',v})}}}
  for(const c of C){c.voits=c.voits.filter(v=>!v.parti);for(const v of c.voits)if(!v.accident)conduire(v,0,null,c,dt);
   for(const v of c.voits)if(!v.accident&&v.s>=v.seg.long){const L=c.sor[v.seg.o];v.avant=v.seg;v.s-=v.seg.long;v.seg=L;v.c=null;v.sorti=true;v.grille=v.engage=v.fonce=false;v.enrage=0;v.ticket=Infinity;L.voits.push(v);choisir(v,L);
     if(!v.arrete){M.serie++;M.serieT=5;M.serieMax=Math.max(M.serieMax,M.serie);M.fluides++;const g=5*Math.min(10,M.serie);M.points+=g;humeur(.15);M.ev.push({n:'fluide',v,g,serie:M.serie})}
     v.arrete=false;v.attente*=.35;v.furieux=false}
   c.voits=c.voits.filter(v=>{const r=!v.sorti;v.sorti=false;return r});recenser(c);chocs(c)}
  M.V=M.V.filter(v=>!v.parti);
  if(M.serie&&(M.serieT-=dt)<=0)M.serie=0;
  if(M.humeur<=0&&niv.perdre!==false){M.fini='perdu';M.ev.push({n:'perdu'})}
  else if(M.passes>=niv.cible){M.fini='gagne';M.etoiles=M.humeur>=70?3:M.humeur>=40?2:1;M.ev.push({n:'gagne'})}};

 // Pilote automatique (menu et tests) : une seule touche à la fois, r.action secondes entre deux.
 M.robot=(r,dt)=>{r.t=(r.t||0)-dt;if(r.t>0)return;r.c=r.c||C.map(()=>({axe:null,t:0}));const fait=()=>{r.t=r.action??.4};
  const vert=(c,x)=>[x,x+2].some(d=>M.couleur(c,d)==2);
  // finir d'ouvrir une rue déjà choisie
  for(const c of C){const q=r.c[c.i];if(q.axe==null)q.axe=vert(c,0)?0:1;if(vert(c,1-q.axe)){M.toutRouge(c);return fait()}for(const d of[q.axe,q.axe+2])if(c.feux[d]?.etat=='rouge'&&M.couleur(c,1-q.axe)+M.couleur(c,3-q.axe)<2){M.basculer(c,d);q.t=M.temps;return fait()}}
  let m=null,mb=r.seuil??2.2;
  for(const c of C){const q=r.c[c.i];if(M.temps-q.t<4)continue;const poids=x=>{let n=0;for(const d of[x,x+2]){const L=c.ent[d];if(L)for(const v of L.voits)if(L.long-v.s<26)n+=1+v.attente*.16+(v.type=='ambulance'?6:0)}return n};
   const e=poids(1-q.axe)-poids(q.axe);if(e>mb){mb=e;m=c}}
  if(m){const q=r.c[m.i];q.axe=1-q.axe;q.t=M.temps;M.toutRouge(m);fait()}if(M.sifflet>=1&&M.V.some(v=>v.attente/v.patience>.85))M.siffler()};
 return M}
return{creer,touche,DX,DY,ARRET,VOIE,DEMI,PASSAGE,TYPES,hasard}})();
if(typeof module!='undefined')module.exports=Moteur;
