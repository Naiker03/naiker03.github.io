// Okey Dokey, règles sans affichage : le même fichier sert au jeu et aux simulations (../outils/okey-robot.js).
// Tout l'état d'une partie est du texte simple (JSON), pour pouvoir la reprendre plus tard.
{
const TYPES=['suite','groupe','jumelles'],GRAV=['or','nacre','braise','cristal','arc'],TABLES=6;
const BASE={suite:{p:15,m:0,pn:15,mn:1},groupe:{p:25,m:3,pn:20,mn:2},jumelles:{p:10,m:2,pn:25,mn:2}};
// Porte-bonheur : prix, rareté (0 courant, 1 rare, 2 légende) et effet f(contexte) => {p, m, x}
const N=(c,f)=>c.cel.filter(f).length;
const BONHEURS={
 the:{e:4,r:0,f:()=>({m:4})},sucre:{e:4,r:0,f:()=>({p:45})},lrouge:{e:5,r:0,f:c=>({m:2*N(c,q=>q.c==0)})},lbleue:{e:5,r:0,f:c=>({m:2*N(c,q=>q.c==1)})},lnoire:{e:5,r:0,f:c=>({m:2*N(c,q=>q.c==2)})},ljaune:{e:5,r:0,f:c=>({m:2*N(c,q=>q.c==3)})},
 pair:{e:4,r:0,f:c=>({p:14*N(c,q=>q.n%2==0)})},impair:{e:4,r:0,f:c=>({p:12*N(c,q=>q.n%2)})},echelle:{e:7,r:1,f:c=>c.type=='suite'&&c.cel.length>4&&{x:2}},famille:{e:5,r:0,f:c=>c.type=='groupe'&&{m:9}},jumeaux:{e:6,r:1,f:c=>c.type=='jumelles'&&{x:3}},rallonge:{e:5,r:0,f:c=>c.ext&&{m:7}},
 premier:{e:6,r:1,f:c=>c.e.joues==0&&{x:2}},dernier:{e:6,r:1,f:c=>c.e.coups==1&&{x:2.5}},tirelire:{e:6,r:1,f:c=>({m:Math.min(12,Math.floor(c.e.argent/3))})},chat:{e:6,r:1,f:(c,b)=>({m:2+(b.n||0)})},etagere:{e:5,r:0,f:c=>({m:2*c.e.bonheurs.length})},as:{e:5,r:0,f:c=>{const k=N(c,q=>q.n==1);return k&&{p:30*k,m:4*k}}},
 petits:{e:5,r:0,f:c=>({m:2*N(c,q=>q.n<=5)})},grands:{e:5,r:0,f:c=>({p:16*N(c,q=>q.n>=10)})},sac:{e:5,r:0,def:1},horloge:{e:7,r:1,coup:1},istaka:{e:6,r:1,main:2},boucher:{e:5,r:0,fin:4},echo:{e:7,r:1,echo:1},etoile:{e:6,r:1,f:c=>N(c,q=>q.t.okey)&&{x:2}},
 nappe:{e:5,r:0,f:c=>({m:2*c.e.table.length})},zen:{e:6,r:1,f:c=>!c.e.jetees&&{x:1.6}},gaspi:{e:5,r:0,f:c=>({m:c.e.jetees||0})},miroir:{e:8,r:2},ressort:{e:8,r:2,f:c=>c.ext&&{x:1+.4*c.ext}},quatuor:{e:8,r:2,f:c=>c.type=='groupe'&&c.cel.length>3&&{x:3}}};
// Patrons : une règle gênante par table
const PATRONS=['rouge','suites','groupes','presse','radin','petit','fige','pairs','muet','bleu'];
const NIVEAUX=[{k:.84},{k:1.05},{k:1.01,coups:-1},{k:1.34,coups:-1}];
const CIBLES=[150,420,1050,2700,6800,16500],RONDES=[1,1.5,2.1];
class Partie{
 constructor({graine=Date.now()%1e9,niveau=0,jour=false}={}){this.e={graine,h:graine|0,niveau,jour,table_:0,ronde:0,argent:4,niv:{suite:1,groupe:1,jumelles:1},bonheurs:[],sac:[],id:0,etat:'avant',best:0,vus:[],patrons:[]};const e=this.e;for(let k=0;k<2;k++)for(let c=0;c<4;c++)for(let n=1;n<=13;n++)e.sac.push({id:++e.id,n,c});for(let k=0;k<2;k++)e.sac.push({id:++e.id,okey:1,n:0,c:-1});
  const P=PATRONS.slice();for(let i=0;i<TABLES;i++)e.patrons.push(P.splice(Math.floor(this.A()*P.length),1)[0])}
 static reprend(e){const p=Object.create(Partie.prototype);p.e=e;return p}
 A(){let e=this.e;e.h=e.h+0x6D2B79F5|0;let x=Math.imul(e.h^e.h>>>15,1|e.h);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}
 melange(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(this.A()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 a(k){return this.e.bonheurs.filter(b=>b.k==k).length}
 somme(q){return this.e.bonheurs.reduce((s,b)=>s+(BONHEURS[b.k][q]||0),0)}
 get patron(){return this.e.ronde==2?this.e.patrons[this.e.table_%TABLES]:null}
 cible(t=this.e.table_,r=this.e.ronde){const b=t<TABLES?CIBLES[t]:CIBLES[TABLES-1]*3.2**(t-TABLES+1),v=b*RONDES[r]*NIVEAUX[this.e.niveau].k,q=10**Math.max(1,Math.floor(Math.log10(v))-1);return Math.round(v/q)*q}
 commence(){const e=this.e,p=this.patron;Object.assign(e,{etat:'jeu',score:0,coups:5+this.somme('coup')+(NIVEAUX[e.niveau].coups||0)-(p=='presse'?1:0),def:p=='radin'?0:3+this.somme('def'),taille:14+this.somme('main')-(p=='petit'?4:0),table:[],main:[],joues:0,jetees:0,pioche:this.melange(e.sac.slice()),but:this.cible()});this.pioche()}
 pioche(){const e=this.e,n=[];while(e.main.length<e.taille&&e.pioche.length){const t=e.pioche.pop();e.main.push(t);n.push(t.id)}return n}
 // ---------- Reconnaître une combinaison ----------
 static va(t,n,c){return t.okey||t.n==n&&(t.c==c||t.m=='arc')}
 static suite(T){const L=T.length;if(L<3||L>13)return null;const f=T.filter(t=>!t.okey);const cs=f.find(t=>t.m!='arc');for(let s=14-L;s>=1;s--)for(let c=0;c<4;c++){if(cs&&cs.c!=c)continue;const cel=Array(L).fill(null);let ok=true;for(const t of f){const i=t.n-s;if(i<0||i>=L||cel[i]||!Partie.va(t,t.n,c)){ok=false;break}cel[i]={t,n:t.n,c}}if(!ok)continue;const J=T.filter(t=>t.okey);for(let i=0;i<L;i++)if(!cel[i])cel[i]={t:J.pop(),n:s+i,c};return{type:'suite',cel}}return null}
 static groupe(T){const L=T.length;if(L<3||L>4)return null;const f=T.filter(t=>!t.okey),n=f.length?f[0].n:13;if(f.some(t=>t.n!=n))return null;const pris=[],cel=[];for(const t of f.filter(t=>t.m!='arc')){if(pris.includes(t.c))return null;pris.push(t.c);cel.push({t,n,c:t.c})}for(const t of T.filter(t=>t.okey||t.m=='arc')){const c=[0,1,2,3].find(c=>!pris.includes(c));pris.push(c);cel.push({t,n,c})}return{type:'groupe',cel:cel.sort((a,b)=>a.c-b.c)}}
 static jumelles(T){if(T.length!=2)return null;const[a,b]=T,q=a.okey?b:a.m=='arc'&&!b.okey?b:a,n=q.okey?13:q.n,c=q.okey?0:q.c;return Partie.va(a,n,c)&&Partie.va(b,n,c)?{type:'jumelles',cel:T.map(t=>({t,n,c}))}:null}
 // Une sélection peut former un nouvel ensemble ou prolonger un ensemble déjà posé
 options(ids){const e=this.e,T=ids.map(i=>e.main.find(t=>t.id==i)).filter(Boolean),r=[];if(!T.length)return r;for(const k of TYPES){const s=Partie[k](T);if(s)r.push({...s,neuves:ids,cible:-1})}if(this.patron!='fige')e.table.forEach((s,i)=>{if(s.type=='jumelles')return;const q=Partie[s.type]([...s.cel.map(c=>c.t),...T]);if(q)r.push({...q,neuves:ids,cible:i})});for(const o of r)o.note=this.compte(o);return r.sort((a,b)=>b.note.total-a.note.total)}
 // ---------- Compter ----------
 compte(o){const e=this.e,p=this.patron,B=BASE[o.type],nv=e.niv[o.type]-1,pas=[],L=o.cel.length;let P=B.p+B.pn*nv,M=(o.type=='suite'?L-1:o.type=='groupe'&&L==4?6:B.m)+B.mn*nv,or=0;const ext=o.cible<0?0:(e.table[o.cible].ext||0)+1;M+=2*ext;pas.push({q:'base',P,M});
  const ctx={e,type:o.type,cel:o.cel,ext};
  const tuile=(c,rep)=>{const t=c.t;let v=c.n,m=0,x=1;if(p=='rouge'&&c.c==0||p=='bleu'&&c.c==1||p=='pairs'&&c.n%2==0)v=0;if(t.m=='nacre')v+=30;if(t.m=='braise')m=4;if(t.m=='cristal')x=1.5;P+=v;M=(M+m)*x;if(t.m=='or'&&o.neuves.includes(t.id))or+=2;pas.push({q:'tuile',id:t.id,p:v,m,x,P,M,rep})};
  for(const c of o.cel){tuile(c);if(o.neuves.includes(c.t.id))for(let i=0;i<this.a('echo');i++)tuile(c,1)}
  const L2=e.bonheurs;L2.forEach((b,i)=>{if(p=='muet'&&i==0)return;let s=b,j=i;while(s&&s.k=='miroir')s=L2[++j];if(!s||p=='muet'&&j==0)return;const f=BONHEURS[s.k].f,r=f&&f(ctx,s);if(!r)return;const q={p:r.p||0,m:r.m||0,x:r.x||1};if(!q.p&&!q.m&&q.x==1)return;P+=q.p;M=(M+q.m)*q.x;pas.push({q:'bonheur',i,...q,P,M})});
  let k=1;if(p=='suites'&&o.type=='suite'||p=='groupes'&&o.type=='groupe'){k=.5;pas.push({q:'patron',P,M})}M=Math.round(M*10)/10;return{pas,P,M,k,or,total:Math.round(P*M*k)}}
 pose(o){const e=this.e;const note=this.compte(o);e.main=e.main.filter(t=>!o.neuves.includes(t.id));const s={type:o.type,cel:o.cel,ext:o.cible<0?0:(e.table[o.cible].ext||0)+1};let i=o.cible;if(i<0)i=e.table.push(s)-1;else e.table[i]=s;e.score+=note.total;e.argent+=note.or;e.coups--;e.joues++;e.best=Math.max(e.best,note.total);const neuves=[];if(e.score>=e.but)this.gagne();else if(e.coups<=0)e.etat='perdu';else neuves.push(...this.pioche());return{note,i,neuves}}
 jette(ids){const e=this.e;if(e.def<=0||!ids.length||ids.length>5)return null;e.def--;e.jetees+=ids.length;e.main=e.main.filter(t=>!ids.includes(t.id));return this.pioche()}
 gagne(){const e=this.e,g={prime:[3,4,6][e.ronde],coups:e.coups,interets:Math.min(4,Math.floor(e.argent/5)),bonheur:this.somme('fin')};g.total=g.prime+g.coups+g.interets+g.bonheur;e.argent+=g.total;e.gain=g;for(const b of e.bonheurs)if(b.k=='chat')b.n=(b.n||0)+2;e.etat=e.table_==TABLES-1&&e.ronde==2&&!e.sansfin?'victoire':'gagne'}
 continue(){this.e.sansfin=true;this.e.etat='gagne'}
 // ---------- Boutique ----------
 boutique(){const e=this.e;e.etat='boutique';e.relance=2;this.etal();e.lots=this.melange(['lecon','lecon','graveur','graveur','tri','jumeau']).slice(0,2).map(q=>({q,type:q=='lecon'?TYPES[Math.floor(this.A()*3)]:q=='graveur'?GRAV[Math.floor(this.A()*5)]:null,e:{lecon:4,graveur:4,tri:3,jumeau:4}[q]}))}
 etal(){const e=this.e,L=Object.keys(BONHEURS).filter(k=>!this.a(k));e.etal=[];while(e.etal.length<3&&L.length){const r=this.A(),R=r<.62?0:r<.93?1:2,q=L.filter(k=>BONHEURS[k].r==R);if(!q.length)continue;const k=q[Math.floor(this.A()*q.length)];L.splice(L.indexOf(k),1);e.etal.push({k,e:BONHEURS[k].e})}}
 relance(){const e=this.e;if(e.argent<e.relance)return false;e.argent-=e.relance;e.relance++;this.etal();return true}
 achete(i){const e=this.e,b=e.etal[i];if(!b||b.pris||e.argent<b.e||e.bonheurs.length>=5)return false;e.argent-=b.e;b.pris=1;e.bonheurs.push({k:b.k});return true}
 vend(i){const e=this.e,b=e.bonheurs[i];if(!b)return 0;const v=Math.floor(BONHEURS[b.k].e/2);e.argent+=v;e.bonheurs.splice(i,1);return v}
 deplace(i,d){const L=this.e.bonheurs,j=i+d;if(j<0||j>=L.length)return false;[L[i],L[j]]=[L[j],L[i]];return true}
 prendLot(i){const e=this.e,l=e.lots[i];if(!l||l.pris||e.argent<l.e)return null;e.argent-=l.e;l.pris=1;if(l.q=='lecon'){e.niv[l.type]++;return{...l,fini:true}}const T=this.melange(e.sac.filter(t=>!t.okey&&(l.q!='graveur'||t.m!=l.type))).slice(0,8).sort((a,b)=>a.c-b.c||a.n-b.n).map(t=>t.id);return e.choix={...l,ids:T,max:{graveur:2,tri:4,jumeau:1}[l.q]}}
 applique(ids){const e=this.e,c=e.choix;if(!c)return;ids=ids.slice(0,c.max);if(c.q=='graveur')for(const t of e.sac)if(ids.includes(t.id))t.m=c.type;if(c.q=='tri')e.sac=e.sac.filter(t=>!ids.includes(t.id));if(c.q=='jumeau')for(const i of ids){const t=e.sac.find(t=>t.id==i);for(let k=0;k<2;k++)e.sac.push({...t,id:++e.id})}e.choix=null}
 suivant(){const e=this.e;if(++e.ronde>2){e.ronde=0;e.table_++}e.etat='avant'}
 // ---------- Meilleurs coups possibles (bouton Indice et robot) ----------
 coups(){const e=this.e,M=e.main,ok=M.filter(t=>t.okey),r=[],vu=new Set(),ajoute=T=>{const ids=T.map(t=>t.id),k=ids.slice().sort((a,b)=>a-b).join();if(vu.has(k))return;vu.add(k);r.push(...this.options(ids))};
  const cherche=(n,c,x)=>M.find(t=>!t.okey&&t.n==n&&t.c==c&&!x.includes(t))||M.find(t=>!t.okey&&t.m=='arc'&&t.n==n&&!x.includes(t));
  for(let c=0;c<4;c++)for(let s=1;s<=11;s++){const T=[];let j=0;for(let n=s;n<=13;n++){let t=cherche(n,c,T);if(!t){if(j<ok.length)t=ok[j++];else break}T.push(t);if(T.length>2)ajoute(T.slice())}}
  for(let n=1;n<=13;n++){const T=[];for(let c=0;c<4;c++){const t=cherche(n,c,T);if(t)T.push(t)}const U=[...T];for(const o of ok)if(U.length<4&&T.length)U.push(o);if(U.length>2)ajoute(U.slice(0,3));if(U.length>3)ajoute(U.slice(0,4));if(T.length>2)ajoute(T.slice(0,3));for(let c=0;c<4;c++){const a=M.filter(t=>t.n==n&&(t.c==c||t.m=='arc'));if(a.length>1)ajoute(a.slice(0,2));else if(a.length&&ok.length)ajoute([a[0],ok[0]])}}
  if(this.patron!='fige')for(const s of e.table){if(s.type=='jumelles')continue;if(s.type=='groupe'){for(const t of M)if(s.cel.length<4)ajoute([t]);continue}const a=s.cel[0].n,b=s.cel.at(-1).n,c=s.cel[0].c,bas=[],haut=[];for(let n=a-1;n>=1;n--){const t=cherche(n,c,bas);if(!t)break;bas.push(t)}for(let n=b+1;n<=13;n++){const t=cherche(n,c,[...bas,...haut]);if(!t)break;haut.push(t)}for(let i=0;i<=bas.length;i++)for(let j=0;j<=haut.length;j++)if(i+j)ajoute([...bas.slice(0,i),...haut.slice(0,j)]);if(ok.length)ajoute([...bas,...haut,ok[0]])}
  return r.sort((x,y)=>y.note.total-x.note.total)}
}
const M={Partie,BONHEURS,PATRONS,NIVEAUX,TYPES,GRAV,TABLES,BASE,CIBLES};if(typeof module!='undefined')module.exports=M;else window.Moteur=M;
}
