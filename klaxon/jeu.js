// Écrans, commandes, sauvegarde et boucle du jeu.
// Boutique : ce que l'appli installée change. Le site et Windows n'ont jamais de pub ; appli/mobile-pub.js remplace ces fonctions dans l'appli Android avec pub.
window.Boutique={web:!window.PC&&!window.Capacitor?.isNativePlatform?.(),pubAndroid:false,actif:false,choixPub:false,async video(){return false},async entre(){},async revoir(){}};
const Jeu=(()=>{
const $=i=>document.getElementById(i),vue=$('vue'),g=vue.getContext('2d',{alpha:false}),tactile=matchMedia('(pointer:coarse)').matches,calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
// la sauvegarde est relue champ par champ : une valeur abîmée reprend sa valeur de départ, le reste est gardé
function lire(txt){let b=null;try{b=JSON.parse(txt)}catch{}const objet=x=>x&&typeof x=='object'&&!Array.isArray(x)?x:{},ent=(v,a,z,d)=>Number.isFinite(v)?Math.max(a,Math.min(z,Math.round(v))):d,oui=(v,d)=>typeof v=='boolean'?v:d,un=(v,L,d)=>L.includes(v)?v:d;b=objet(b);const l=objet(b.libre),et=objet(b.et),pe=objet(b.pertes),vus=objet(b.vus);
 const r={v:2,et:{},pertes:{},rec:ent(b.rec,0,1e9,0),vs:ent(b.vs,0,100,80),vm:ent(b.vm,0,100,45),anim:oui(b.anim,true),flou:oui(b.flou,null),paire:oui(b.paire,false),vus:{},finies:ent(b.finies,0,1e9,0),depuis:ent(b.depuis,0,1e9,0),
  libre:{graine:ent(l.graine,1,99999,1+(Math.random()*99999|0)),taille:un(l.taille,Object.keys(TAILLES),'moyenne'),theme:un(l.theme,['hasard',...METEOS],'hasard'),debit:un(l.debit,Object.keys(DEBITS),'normal'),pietons:oui(l.pietons,true),perdre:oui(l.perdre,false)}};
 if(b.v!==2&&r.flou)r.flou=null; // avant la version 2, « oui » était écrit sans que le joueur l'ait choisi
 if(Object.keys(LANGUES).includes(b.langue))r.langue=b.langue;for(const{nom}of NIVEAUX){const e=ent(et[nom],0,3,0),n=ent(pe[nom],0,99,0);if(e)r.et[nom]=e;if(n)r.pertes[nom]=n}for(const k in vus)if(vus[k])r.vus[k]=1;return r}
let S;try{S=lire(localStorage.getItem('klaxon'))}catch{S=lire('')}const flouOui=()=>S.flou??!tactile; // flou : éteint d'office sur écran tactile
const garder=()=>{try{localStorage.setItem('klaxon',JSON.stringify(S))}catch{}};
choisirLangue(S.langue||(navigator.language||'en').slice(0,2));
let ecran='menu',M=null,D=null,num=-1,demo=true,robot={action:.3},cam={z:1,x:0,y:0},tps=0,acc=0,dpr=1,survol=null,retourOptions='menu',cible=null,sel=null,finT=0;

// ---- textes ----
function textes(){document.documentElement.lang=langue;document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));document.querySelectorAll('[data-a]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.a)));
 const p=prochain();$('tJouer').textContent=t('jouer');$('tNiveau').textContent=titre(p);$('tRecord').textContent=S.rec?t('record',nombre(S.rec)):t('libreS');
 remplir($('langues'),Object.keys(LANGUES),(b,l)=>{b.textContent=LANGUES[l];b.lang=l;b.className=l==langue?'on':'';b.setAttribute('aria-pressed',l==langue);b.onclick=()=>{S.langue=l;choisirLangue(l);garder();textes();hud(true)}});
 for(const[i,v]of[['oAnim',S.anim],['oFlou',flouOui()],['oPaire',S.paire]]){$(i).textContent=t(v?'oui':'non');$(i).classList.toggle('on',v);$(i).setAttribute('aria-pressed',v)}
 $('bPaire').setAttribute('aria-pressed',S.paire);$('tPaire').textContent=t(S.paire?'deuxFeux':'unFeu');
 $('bEfface').textContent=t('effacer');$('bEfface').dataset.sur='';$('tObjectif').textContent=num<0?t('ville')+' '+S.libre.graine:t('objectif',NIVEAUX[num].cible)+'. '+t('objectif3',70);$('tClavier').hidden=!clavier;$('tClavier').textContent=t('tutoClavier',...touches())+' '+t('clavierPlus');reglages();$('vs').value=S.vs;$('vm').value=S.vm;
 $('bInstaller').hidden=!Boutique.web;$('lPC').hidden=!window.PC;$('bChoixPub').hidden=!Boutique.choixPub;$('tAppli').textContent=t(Boutique.pubAndroid?'appAvec':'appSans');
 document.body.classList.toggle('sansAnim',!S.anim);$('flou').hidden=!flouOui();
 remplir($('grille'),NIVEAUX,(b,n,i)=>{const e=S.et[n.nom]||0,ok=i<=dernier();b.className='niv';b.disabled=!ok;b.innerHTML=`<b>${i+1}</b><span></span><div>${[1,2,3].map(k=>`<i class="${k<=e?'on':''}"></i>`).join('')}</div>`;b.querySelector('span').textContent=t(n.nom);b.setAttribute('aria-label',t('niveau',i+1)+', '+t(n.nom)+', '+(ok?t('etoiles',e,3):t('verrou')));b.onclick=()=>lancer(i)});
 bulle();if(M&&ecran=='fin')textesFin()}
// garde les mêmes boutons d'une fois à l'autre : ni la sélection au clavier ni un clic en cours ne se perdent
const remplir=(z,L,f)=>{while(z.children.length<L.length)z.append(document.createElement('button'));L.forEach((v,i)=>f(z.children[i],v,i))},titre=i=>t('niveau',i+1)+(langue=='fr'?' : ':': ')+t(NIVEAUX[i].nom);
// ---- mode libre ----
const dansLibre=(cle,v)=>{S.libre={...S.libre,[cle]:v};garder();preparer(villeLibre(),true);textes()},villeLibre=()=>generer(S.libre.graine,S.libre),auHasard=()=>1+(Math.random()*99999|0);
function reglages(){const l=S.libre;if(document.activeElement!=$('graine'))$('graine').value=l.graine;
 for(const[k,L]of[['taille',['petite','moyenne','grande']],['debit',['calme','normal','dense']]])remplir(document.querySelector(`[data-l=${k}]`),L,(b,v)=>{b.textContent=t(v);b.className=l[k]==v?'on':'';b.setAttribute('aria-pressed',l[k]==v);b.onclick=()=>dansLibre(k,v)});
 $('lTheme').innerHTML=['hasard',...METEOS].map(v=>`<option value="${v}"${l.theme==v?' selected':''}>${t('m_'+v)}</option>`).join('');
 document.querySelectorAll('[data-b]').forEach(b=>{const v=l[b.dataset.b];b.textContent=t(v?'oui':'non');b.classList.toggle('on',v);b.setAttribute('aria-pressed',v);b.onclick=()=>dansLibre(b.dataset.b,!v)})}
const dernier=()=>{let i=0;while(i<NIVEAUX.length-1&&S.et[NIVEAUX[i].nom])i++;return i},prochain=dernier;

function montrer(e){ecran=e;if(e!='app'&&location.hash=='#app')try{history.replaceState(null,'',location.pathname+location.search)}catch{}for(const i of['menu','niveaux','libre','options','pause','fin','app'])$(i).hidden=i!=e;$('hud').hidden=demo||e=='fin';if(e!='jeu'){Sons.sirene(false);Sons.pluie(false);survol=null}doigts.clear();pince=false;textes();if(e!='jeu'&&!tactile)choisi(e)?.focus({preventScroll:true})}
// le bouton sélectionné à l'ouverture de chaque écran
const choisi=e=>e=='niveaux'?$('grille').children[dernier()]:$({menu:'bJouer',libre:'bPartir',pause:'bReprendre',fin:principal}[e])||$(e).querySelector('button:not(:disabled)');let principal='bSuivant';

// ---- partie ----
function preparer(niv,estDemo,aide=0){demo=estDemo;M=Moteur.creer(estDemo?{...niv,perdre:false}:niv,estDemo?{}:{graine:Date.now()%1e6,aide});cam={z:1,x:0,y:0};cible=null;attente=[];msg=consigne=tuto=null;repos=colere=feteT=0;papiers=[];aSuivre=[];sel=M.C.length==1?M.C[0]:null;clavier=false;survol=null;robot={action:.3};finT=0;taille();if(estDemo)for(let i=0;i<30*14;i++){M.robot(robot,1/30);M.pas(1/30)}M.ev.length=0;bulle()}
function lancer(i){noterRecord();num=i;recAvant=S.rec;Sons.demarrer();preparer(i<0?villeLibre():NIVEAUX[i],false,i<0?0:Math.min(3,S.pertes[NIVEAUX[i].nom]||0));nb=-30;delete refus.plus;delete refus.lourd;$('hud').classList.toggle('libre',i<0);montrer('jeu');ambiance();hud(true);
 if(i==0&&!S.et.n1)tuto={n:0,t:0,c:M.C[0],axe:0,d:null};else annoncerObjectif();
 if((i==7||i<0&&M.C.length>3)&&!S.vus.zoom)dire(tactile?'zoom':'zoomS',5,{vu:'zoom'})}
const annoncerObjectif=()=>num<0?dire(M.niv.perdre?'objLibre':'objZen',3.5,{titre:()=>t('ville')+' '+M.niv.graine}):dire('objectif',4,{a:()=>[M.niv.cible],titre:()=>titre(num)}),musique=()=>Sons.musique(true,demo?'menu':M.niv.theme),ambiance=()=>{musique();Sons.pluie(/pluie|orage/.test(M.niv.theme))};
// le record du mode libre compte dès qu'on s'arrête, même sans avoir perdu
let recAvant=0;const noterRecord=()=>{if(M&&!demo&&num<0&&M.niv.perdre&&M.points>S.rec){S.rec=M.points;garder()}};
function ouvrirLibre(){ecran='libre';preparer(villeLibre(),true);montrer('libre')}
function auMenu(){noterRecord();ecran='menu';fondMenu();montrer('menu');musique()}
// quitter une ville du mode libre : le bilan d'abord
function quitter(){if(num>=0||demo||M.fini||!M.passes)return auMenu();noterRecord();record=!!M.niv.perdre&&M.points>recAvant;M.fini='quitte';montrer('fin')}
// la ville qui vit derrière les menus
function fondMenu(){const p=prochain();preparer({...NIVEAUX[[7,10,6,9,11][(Date.now()/36e5|0)%5]],cible:Infinity,duree:1e9,ambu:40},true)}
let villeDe=null;
function taille(){const l=innerWidth,h=innerHeight,garde=D&&villeDe==M&&cam.z>1?[((vue.width/2-cam.x)/cam.z-D.ox)/D.Z,((vue.height/2-cam.y)/cam.z-D.oy)/D.Z]:null;dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(4.6e6/(l*h)))*qualite;vue.width=Math.round(l*dpr);vue.height=Math.round(h*dpr);if(!M)return;
 const li=ecran=='libre',m=demo?{haut:0,bas:li&&l<=620?h*.6*dpr:0,gauche:li&&l>900?l*.3*dpr:0}:{haut:84*dpr,bas:(l<620?110:80)*dpr},c=Decor.cadrer(M.niv,vue.width-(demo?0:14*dpr),vue.height,dpr,m);c.l=vue.width;if(demo&&l>700&&!li)c.cx-=vue.width*.14/c.Z;D=Decor.batir(M,c);villeDe=M;
 if(garde){cam.x=vue.width/2-(D.ox+garde[0]*D.Z)*cam.z;cam.y=vue.height/2-(D.oy+garde[1]*D.Z)*cam.z}borner()} // écran tourné pendant un zoom : le point du milieu reste au milieu
function borner(){cam.z=Math.max(1,Math.min(3,cam.z));cam.x=Math.min(0,Math.max(vue.width*(1-cam.z),cam.x));cam.y=Math.min(0,Math.max(vue.height*(1-cam.z),cam.y))}

// ---- bulle : une seule phrase à la fois. Les messages attendent leur tour ; la consigne du tutoriel s'affiche quand il n'y en a pas. ----
let attente=[],msg=null,consigne=null,repos=0,colere=0;const geste=()=>[t(tactile?'touche':'clique')];
// o : a = valeurs, titre = petite ligne au-dessus, vu = à ne dire qu'une fois, si = encore utile ?, cible = feu montré, sur = bouton montré
function dire(k,d,o={}){if(o.vu&&S.vus[o.vu]||msg?.k==k||attente.some(m=>m.k==k))return;attente.push({k,d,t:0,...o})}
function parler(dt){if(msg&&((msg.t+=dt)>=msg.d||attente.length&&msg.t>=msg.min))msg=null;
 while(!msg&&attente.length){const m=attente.shift();if(m.si&&!m.si())continue;if(m.vu){S.vus[m.vu]=1;garder()}m.min=Math.min(m.d,Math.max(1.8,t(m.k,...m.a?.()||[]).length*.055));msg=m}
 const m=msg||consigne;cible=M.fini?null:m?.cible?.()||null;bulle()}
function bulle(){const m=msg||consigne,e=$('bulle');e.classList.toggle('on',!!m);e.classList.toggle('rappel',!!m?.rappel);for(const i of['bSifflet','bPaire'])$(i).classList.toggle('montre',m?.sur==i);if(!m)return;const s=t(m.k,...m.a?.()||[])+(m.plus||''),u=m.titre?.()||'';if(e.dataset.s==u+s)return;e.dataset.s=u+s;e.textContent=s;if(u){const p=document.createElement('small');p.textContent=u;e.prepend(p)}}
const rouge=(c,d)=>c&&c.feux[d]&&M.couleur(c,d)==0?{c,d}:null,devant=v=>v.seg.vers?rouge(v.seg.vers,v.seg.d):null;

// ---- tutoriel du niveau 1 : une phrase, un geste. L'étape avance dès que les feux sont dans l'état voulu, quoi qu'ait fait le joueur ; sinon elle s'efface seule. ----
let tuto=null;
// longueur de la file devant un feu, la voiture la plus proche départage
const longueur=(c,d)=>c.ent[d]?c.ent[d].voits.reduce((n,v)=>n+1+v.attente*.2+v.s/c.ent[d].long,0):0,plusLong=(c,L)=>L.filter(d=>rouge(c,d)).sort((a,b)=>longueur(c,b)-longueur(c,a))[0];
function suivreTuto(dt){const T=tuto,c=T.c,vert=d=>M.couleur(c,d)==2,un=a=>vert(a)||vert(a+2),deux=a=>vert(a)&&vert(a+2),aucun=()=>!un(0)&&!un(1),va=n=>{T.n=n;T.t=0;T.d=null;repos=0};T.t+=dt;
 if(T.n&&T.n!=3&&M.danger(c)){if(!un(T.axe))T.axe=1-T.axe;va(3)} // les deux rues ouvertes : on montre comment tout arrêter
 if(T.n==0){if(!aucun()){T.axe=un(0)?0:1;va(1)}}
 else if(T.n==1){const a=[0,1].find(deux);if(a!=null){T.axe=a;va(2)}}
 else if(T.n==2){if(aucun()||T.t>5&&(T.t>10||[0,1,2,3].some(d=>d%2!=T.axe&&c.ent[d]?.voits[0]?.v<.6)))va(3)}
 else if(T.n==3){if([0,1,2,3].every(d=>M.couleur(c,d)==0))va(4);else if(un(1-T.axe)&&!un(T.axe))va(5)} // il a déjà ouvert l'autre rue de lui-même
 else if(T.n==4){if(un(1-T.axe))va(5)}
 else if(deux(1-T.axe))va(6);
 if(T.n==6||T.n&&T.n!=2&&T.t>25){tuto=consigne=null;if(T.n==6)dire('tutoBravo',2.4);return annoncerObjectif()}
 const L=T.n==0?[0,1,2,3]:T.n==1?[T.axe,T.axe+2]:T.n>3?[1-T.axe,3-T.axe]:[];if(L.length&&!rouge(c,T.d))T.d=plusLong(c,L)??null;
 if(T.n==0&&T.t<4&&!longueur(c,T.d)){T.d=null;consigne=null;return}
 const rappel=T.n!=2&&repos>8;consigne={k:rappel?'tutoRappel':'tuto'+(T.n+1),a:geste,rappel,cible:()=>T.n==3?aucun()?null:{c,centre:true}:rouge(c,T.d)}}
// les aides viennent quand elles servent, une seule fois chacune
function aider(dt){repos+=dt;if(M.fini)return;const danger=()=>M.C.some(M.danger),chaud=()=>M.sifflet>=.999&&M.V.some(v=>v.attente/v.patience>.75);
 if(!tuto&&!S.vus.danger&&danger())dire('danger',5,{vu:'danger',si:danger});
 if(!S.vus.sifflet&&chaud())dire('tutoSifflet',6,{vu:'sifflet',a:geste,sur:'bSifflet',si:chaud});
 if(num!=0&&!S.vus.onde&&M.serie>1)dire('onde',5,{vu:'onde'});
 if(num!=0&&!S.vus.paire&&M.temps>12)dire('tutoPaire',6,{vu:'paire',sur:'bPaire'});
 if(tuto)suivreTuto(dt);else{const c=M.C[0];consigne=num==0&&repos>10&&[0,1,2,3].every(d=>M.couleur(c,d)==0&&M.niv.cible-M.passes>0)?{k:'tuto1',a:geste,rappel:true,cible:()=>rouge(c,plusLong(c,[0,1,2,3]))}:null}}

const ecranDe=(x,y,z=0)=>[(D.ox+Decor.px(x,y)*D.Z)*cam.z+cam.x,(D.oy+Decor.py(x,y,z)*D.Z)*cam.z+cam.y];
const fx=(x,y,z,o)=>D.fx.length<80&&D.fx.push({x:Decor.px(x,y),y:Decor.py(x,y,z),...o});
const pan=(x,y)=>Math.max(-.8,Math.min(.8,ecranDe(x,y)[0]/vue.width*2-1));
// deux feux à la fois : le feu touché décide, celui d'en face prend le même état. Le second pas n'est pas annoncé : un seul son.
let aSuivre=[];
function toucher(x){if(!x||!M||demo||M.fini||ecran!='jeu')return;const{c,d}=x,e=(d+2)%4;if(!(x.centre?M.toutRouge(c):M.basculer(c,d)))return;
 aSuivre=aSuivre.filter(q=>q.c!=c);if(!x.centre&&S.paire&&c.feux[e]){const f=c.feux[e].etat,vert=M.couleur(c,d)==2;if(f==(vert?'rouge':'vert')){if(M.basculer(c,e))M.ev.pop()}else if(vert&&f=='orange')aSuivre.push({c,d,e})}
 if(navigator.vibrate)navigator.vibrate(12);repos=0;if(tuto)tuto.t=Math.min(tuto.t,12)}
// en face était à l'orange : il suit dès qu'il est rouge
const suivre=()=>{aSuivre=aSuivre.filter(({c,d,e})=>{if(M.couleur(c,d)!=2)return false;if(M.couleur(c,e)==1)return true;if(M.couleur(c,e)==0&&M.basculer(c,e))M.ev.pop();return false})};
const mettrePaire=()=>{S.paire=!S.paire;aSuivre=[];S.vus.paire=1;garder();textes()};
// un coup de klaxon toutes les 1,3 s au plus
let dernierKlaxon=-9;const klaxonner=(long,cote)=>{if(tps-dernierKlaxon<1.3)return;dernierKlaxon=tps;Sons.klaxon(long,cote)};
function siffler(){if(ecran=='jeu'&&M.siffler()){S.vus.sifflet=1;garder();for(const v of M.V){const p=M.pose(v);fx(p.x,p.y,3,{t:'onde'})}}}

function evenements(){for(const e of M.ev){if(demo&&e.n!='choc'&&e.n!='remorque')continue;const p=e.v&&M.pose(e.v);
 if(e.n=='feu')Sons.clic(false);else if(e.n=='vert')Sons.clic(true);
 else if(e.n=='fluide'){if(e.serie>1){Sons.passage(e.serie);if(e.serie%2==0&&e.serie<7||e.serie%5==0){const loin=M.C.length>2?13:7;fx(p.x+Moteur.DX[e.v.seg.d]*loin,p.y+Moteur.DY[e.v.seg.d]*loin,loin>7?0:2,{t:'texte',petit:loin>7,s:'+'+e.g,c:'#8df5b4',g:Math.min(1.25,.75+e.serie*.05)})}}}
 else if(e.n=='furieux'){colere+=6;klaxonner(e.v.long>9,pan(p.x,p.y));fx(p.x,p.y,3,{t:'onde'});dire('colere',5,{vu:'colere',si:()=>e.v.furieux&&M.V.includes(e.v),cible:()=>devant(e.v)})}
 else if(e.n=='ambuTard'){fx(p.x,p.y,5,{t:'texte',s:t('ambuTard'),c:'#ff9a8f',d:2});colere+=14;klaxonner(true,0)}
 else if(e.n=='ambuOk'){Sons.sauvee?.();if(!msg&&!attente.length)dire('ambuOk',2,{plus:' +150'})}
 else if(e.n=='grille'){klaxonner(false,pan(p.x,p.y));fx(p.x,p.y,4.5,{t:'texte',s:t('grille'),c:'#ffc14a',d:1.5})}
 else if(e.n=='choc'){if(!demo){Sons.choc();if(navigator.vibrate)navigator.vibrate([60,40,90]);if(!e.suite)fx(e.x,e.y,4.5,{t:'texte',s:t('choc'),c:'#ff8177',g:1.5,d:1.8});secousse=.45}for(let i=0;i<22;i++)fx(e.x,e.y,1,{t:'eclat',vx:(Math.random()-.5)*14,vy:-Math.random()*9,c:['#ffd27a','#dfe6ee','#ff7a50'][i%3]})}
 else if(e.n=='remorque'){for(let i=0;i<7;i++)fx(e.x+Math.random()*3-1.5,e.y+Math.random()*3-1.5,1,{t:'fumee',vx:Math.random()-.5,vy:-.8,r:.8,clair:1});if(!demo)Sons.remorque()}
 else if(e.n=='annonce')dire('tutoAmbu',5,{vu:'ambu',si:()=>M.annonce||M.V.some(v=>v.type=='ambulance'),cible:()=>{const v=M.V.find(v=>v.type=='ambulance');return v?devant(v):rouge(e.e.vers,e.e.d)}});
 else if(e.n=='sifflet')Sons.sifflet();
 else if(e.n=='gagne'||e.n=='perdu'){Sons[e.n]();Sons.sirene(false);finT=e.n=='gagne'?2:1.5;attente=[];tuto=consigne=msg=null;dire(e.n=='gagne'?'atteint':'perdu',9);parler(0)}}
 M.ev.length=0}
let secousse=0,vieux={},feteT=0;
// objectif atteint : des confettis sur chaque carrefour, trois fois
function fete(dt){if(M.fini!='gagne'||!S.anim||finT<=.5||(feteT-=dt)>0)return;feteT=.55;for(const c of M.C){const[x,y]=ecranDe(c.x,c.y);for(let i=0;i<Math.max(14,44/M.C.length);i++)papiers.push({x:x/dpr,y:y/dpr,vx:(Math.random()-.5)*330,vy:-150-Math.random()*330,a:Math.random()*6,c:['#fbc22d','#2fb56c','#ffffff','#ff6f61','#5aa2ff'][i%5]})}}
let papiers=[];
function jeter(dt){g.setTransform(dpr,0,0,dpr,0,0);for(const p of papiers){p.vy+=620*dt;p.vx*=1-dt*.8;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=dt*7;g.fillStyle=p.c;const l=9*Math.abs(Math.cos(p.a))+2;g.fillRect(p.x-l/2,p.y-4,l,8)}papiers=papiers.filter(p=>p.y<innerHeight+20)}
const mettre=(k,v,f)=>{if(vieux[k]!==v){vieux[k]=v;f(v)}};
function hud(tout){if(!M||demo)return;if(tout)vieux={};
 mettre('p',M.passes+'/'+M.niv.cible,()=>$('passes').textContent=M.niv.cible<Infinity?M.passes+' / '+M.niv.cible:nombre(M.passes));
 mettre('pt',num<0&&M.points,()=>$('points').textContent=nombre(M.points));mettre('j',!!tuto||num<0&&M.niv.perdre===false,v=>$('hud').classList.toggle('sansJauge',v));
 mettre('h',Math.round(M.humeur),v=>{const e=$('humeur');e.style.width=v+'%';e.style.background=v>=70?'#2fb56c':v>=40?'#f5b02a':'#ee4a3f';e.closest('.jauge').setAttribute('aria-valuenow',v);e.closest('.jauge').classList.toggle('bas',v<22)});
 mettre('s',M.serie,v=>{const e=$('serie');if(v>2)e.textContent=t('serie',v);e.classList.toggle('on',v>2)});
 mettre('w',Math.floor(M.sifflet*26),()=>{const b=$('bSifflet'),p=M.sifflet>=.999;b.classList.toggle('pret',p);b.querySelector('.charge').style.strokeDasharray=M.sifflet*100+' 100';b.setAttribute('aria-label',t(p?'siffletPret':'sifflet'))})}
let record=false;
function finir(){if(num>=0){const k=M.niv.nom;if(M.fini=='gagne'){S.et[k]=Math.max(S.et[k]||0,M.etoiles);delete S.pertes[k]}else if(!M.compte){M.compte=true;S.pertes[k]=(S.pertes[k]||0)+1}}else{noterRecord();record=!!M.niv.perdre&&M.points>recAvant}S.finies=(S.finies||0)+1;S.depuis=(S.depuis||0)+1;garder();$('tPub').hidden=true;
 // pub entre deux niveaux : jamais aux deux premiers, une fois sur deux, avant l'écran de fin
 if(!Boutique.actif||M.fini!='gagne'||S.finies<3||S.depuis<2)return montrer('fin');const m=M;Sons.pause(true);Boutique.entre().catch(()=>{}).then(()=>{Sons.pause(false);S.depuis=0;garder();if(M==m&&ecran=='jeu')montrer('fin')})}
// partie perdue : une vidéo, au choix, pour la continuer (une fois par partie)
// pendant l'attente, le reste de l'écran est bloqué : la pub ne peut pas s'ouvrir dans la partie suivante
let attendPub=false;const bloquer=v=>{attendPub=v;$('fin').querySelectorAll('button').forEach(b=>b.disabled=v)};
async function continuer(){const m=M;if(attendPub||m.reprise)return;bloquer(true);$('tPub').hidden=false;$('tPub').textContent=t('pubAttend');Sons.pause(true);const ok=await Boutique.video().catch(()=>false);Sons.pause(false);bloquer(false);if(M!=m||ecran!='fin')return;
 if(!ok){$('tPub').textContent=t('pubRate');return}S.depuis=0;garder();m.reprise=true;m.fini=null;msg=null;m.humeur=60;for(const v of m.V){v.attente=0;v.furieux=false;v.enrage=0}finT=0;reprendre();hud(true)}
function textesFin(){const ok=M.fini=='gagne',perdu=M.fini=='perdu',sf=num<0,e=M.etoiles;$('tFin').textContent=sf&&record?t('nouveauRecord'):t(ok?'gagne':perdu?'perdu':'quitte');$('tFin2').textContent=(perdu?t('perduD')+' ':'')+t('bilan',nombre(M.passes),nombre(M.fluides))+'.'+(M.chocs?' '+t('bilanChoc',M.chocs)+'.':'')+(ok&&num==11?' '+t('fin'):'');$('tPoints').textContent=nombre(M.points);$('etoiles').hidden=!ok||sf;$('etoiles').innerHTML=[1,2,3].map(k=>`<i class="${ok&&k<=e?'on':''}"></i>`).join('');$('etoiles').setAttribute('role','img');$('etoiles').setAttribute('aria-label',t('etoiles',ok?e:0,3));
 // un conseil selon ce qui a coûté le plus de patience : accidents entre rues vertes, colère, ou rien de net
 const verts=(M.causes.verts||0)*18;$('tConseil').textContent=perdu?t(verts&&verts>=colere?'conseilVerts':colere?'conseilColere':'conseil'):ok&&!sf&&e<3?t('etoilesPlus',Math.floor(M.humeur),e<2?40:70,e+1):'';$('tConseil').hidden=!$('tConseil').textContent;$('tAide').hidden=!perdu||sf;
 $('bVideo').hidden=!Boutique.actif||!perdu||!!M.reprise;$('bSuivant').hidden=!ok&&!sf;$('bSuivant').firstChild.textContent=t(sf?'autreVille':num==11?'libre':'suivant');
 principal=perdu?'bEncore':ok?'bSuivant':'bFinMenu';const L=[principal,...['bSuivant','bEncore','bVideo','bFinMenu'].filter(i=>i!=principal)];L.forEach((i,n)=>{$(i).classList.remove('bleu','blanc');if(i!='bVideo')$(i).classList.add(n?'blanc':'bleu');if($(i).parentNode.children[n]!=$(i))$(i).parentNode.insertBefore($(i),$(i).parentNode.children[n])})}

// ---- boucle ----
// Si l'appareil ne suit pas (moins de 38 images par seconde) : d'abord un dessin allégé, ensuite seulement une image moins fine.
// Un essai qui n'accélère rien (écran à 30 images par seconde, par exemple) est annulé. Redevenu fluide, l'image remonte.
let qualite=1,leger=tactile,nb=0,somme=0,lents=0,bons=0,essai=null,refus={};
const regler=(l,q)=>{const change=q!=qualite;leger=l;qualite=q;if(change)taille()},tenter=(cle,l,q,m,monte)=>{essai={cle,l:leger,q:qualite,m,monte};regler(l,q)};
function surveiller(dt){if(ecran!='jeu'){nb=Math.min(nb,0);somme=0;return}lents=dt>=.1?lents+1:0;if(lents&&lents<8||nb++<0)return; // un à-coup isolé ne compte pas
 somme+=dt;if(nb<120)return;const m=somme/nb;nb=somme=0;if(essai){const e=essai;essai=null;if(e.monte?m>1/45:m>e.m*.92){refus[e.cle]=e.m;nb=-20;return regler(e.l,e.q)}}
 const permis=k=>!refus[k]||m>refus[k]*1.4;
 if(m>1/38){bons=0;if(!leger&&permis('leger'))tenter('leger',true,qualite,m);else if(qualite>.55&&permis('fin'))tenter('fin',leger,qualite*.8,m)}
 else if(m>1/54)bons=0;else if(++bons>2){bons=0;if(qualite<1){if(!refus.plus)tenter('plus',leger,qualite>.75?1:qualite/.8,m,true)}else if(leger&&!tactile&&!refus.lourd)tenter('lourd',false,1,m,true)}}
let avant=0,klaxonT=2;
function image(ms){requestAnimationFrame(image);const dt=Math.min(.1,(ms-avant)/1000||0);avant=ms;if(!M||document.hidden)return;surveiller(dt);avancer(dt)}
function avancer(dt){const roule=ecran=='jeu'||demo;
 if(roule){tps+=dt;acc+=dt;while(acc>=1/60){acc-=1/60;if(demo)M.robot(robot,1/60);M.pas(1/60)}evenements();if(aSuivre.length)suivre()}else acc=0;
 if(ecran=='jeu'){aider(dt);parler(dt);hud();fete(dt);
  klaxonT-=dt;if(klaxonT<0){const F=M.V.filter(v=>v.attente/v.patience>.55&&v.v<.6);klaxonT=F.length?Math.max(1.3,(3.4-F.length*.18)*(.6+Math.random()*.8)):.6;if(F.length&&!M.fini){const v=F[Math.random()*F.length|0],p=M.pose(v);klaxonner(v.long>9,pan(p.x,p.y));fx(p.x,p.y,2.6,{t:'onde'})}}
  Sons.sirene(!M.fini&&M.V.some(v=>v.type=='ambulance'&&!v.accident));if(finT>0&&(finT-=dt)<=0)finir()}
 secousse=Math.max(0,secousse-dt);const c=S.anim&&secousse?{...cam,x:cam.x+Math.sin(tps*90)*secousse*secousse*50*dpr,y:cam.y+Math.cos(tps*77)*secousse*secousse*50*dpr}:cam;
 Decor.dessiner(g,D,c,tps,roule?dt:0,{anim:S.anim,survol:ecran=='jeu'?survol:null,cible:ecran=='jeu'?cible:null,leger,paire:S.paire,lettres:ecran=='jeu'&&clavier&&sel?{c:sel,l:touches()}:null,dpr,eclairs:S.anim&&!calme&&!demo&&roule,tonnerre:()=>Sons.tonnerre()});if(papiers.length)jeter(roule?dt:0)}

// ---- commandes ----
// chaque doigt a son histoire : deux doigts peuvent toucher deux feux en même temps ; ils ne zooment que s'ils s'écartent ou se rapprochent vraiment
const doigts=new Map();let pince=false,ecart=0;
// le feu le plus proche du doigt (sa boîte ou sa ligne d'arrêt) ; le milieu du carrefour met tout au rouge
function proche(X,Y){if(!M||!D)return null;X*=dpr;Y*=dpr;const u=D.Z*cam.z;let m=null,d=Math.max(40*dpr,5*u);for(const f of D.mats){const a=ecranDe(f.x,f.y,4.3),l=Moteur,r=(f.d+1)%4,b=ecranDe(f.c.x-l.DX[f.d]*8.4+l.DX[r]*2.25,f.c.y-l.DY[f.d]*8.4+l.DY[r]*2.25),e=Math.min(Math.hypot(a[0]-X,a[1]-Y),Math.hypot(b[0]-X,b[1]-Y)*1.1);if(e<d){d=e;m={c:f.c,d:f.d}}}
 for(const c of M.C){const p=ecranDe(c.x,c.y),e=Math.hypot(p[0]-X,(p[1]-Y)*1.35);if(e<3.9*u&&e<d*1.15){d=e;m={c,centre:true}}}return m}
// clavier : un chiffre choisit le carrefour, quatre touches en carré commandent ses feux (position des touches, donc A Z Q S en AZERTY)
const CODES=['KeyQ','KeyW','KeyS','KeyA'],AZ=['A','Z','S','Q'],QW=['Q','W','S','A'];let clavier=false,plan=null;
try{navigator.keyboard?.getLayoutMap?.().then(m=>plan=CODES.map(c=>(m.get(c)||'').toUpperCase())).catch(()=>{})}catch{}
const auClavier=()=>{clavier=true;sel=sel||M.C[0];if(!tuto)dire('tutoClavier',6,{vu:'clavier',a:touches})};
const touches=()=>plan&&plan.every(x=>x)?plan:langue=='fr'?AZ:QW;
vue.addEventListener('pointerdown',e=>{Sons.demarrer();vue.setPointerCapture(e.pointerId);doigts.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,glisse:false,but:proche(e.clientX,e.clientY)});if(doigts.size==2){const[a,b]=[...doigts.values()];pince=false;ecart=Math.hypot(a.x-b.x,a.y-b.y)}});
vue.addEventListener('pointermove',e=>{const p=doigts.get(e.pointerId);if(!p){if(ecran=='jeu'&&e.pointerType=='mouse'){survol=proche(e.clientX,e.clientY);vue.classList.toggle('main',!!survol)}return}if(ecran!='jeu')return;
 const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(Math.hypot(p.x-p.x0,p.y-p.y0)>(cam.z>1.01?12:24))p.glisse=true; // sans zoom la carte ne bouge pas : un doigt qui dérape compte encore
 if(doigts.size==2){const[a,b]=[...doigts.values()],n=Math.hypot(a.x-b.x,a.y-b.y);if(!pince&&(Math.abs(n-ecart)>24||a.glisse&&b.glisse)){pince=a.glisse=b.glisse=true;ecart=n}if(pince){zoomer(n/(ecart||n),(a.x+b.x)/2,(a.y+b.y)/2);ecart=n;cam.x+=dx*dpr/2;cam.y+=dy*dpr/2;borner();return}}
 if(p.glisse){cam.x+=dx*dpr;cam.y+=dy*dpr;borner()}});
const lacher=e=>{const p=doigts.get(e.pointerId);doigts.delete(e.pointerId);if(doigts.size<2)pince=false;if(p&&!p.glisse&&e.type!='pointercancel')toucher(p.but)};
vue.addEventListener('pointerup',lacher);vue.addEventListener('pointercancel',lacher);
function zoomer(k,X,Y){const z=Math.max(1,Math.min(3,cam.z*k)),r=z/cam.z;X*=dpr;Y*=dpr;cam.x=X-(X-cam.x)*r;cam.y=Y-(Y-cam.y)*r;cam.z=z;borner()}
vue.addEventListener('wheel',e=>{e.preventDefault();if(ecran=='jeu')zoomer(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
vue.addEventListener('contextmenu',e=>e.preventDefault());
const pause=()=>{if(ecran=='jeu'&&!M.fini){noterRecord();montrer('pause');Sons.musique(false)}},reprendre=()=>{montrer('jeu');ambiance()};
// Échap, et touche Retour d'Android : ferme ce qui est ouvert. Faux s'il n'y a plus rien à fermer.
function retour(){if(attendPub)return true;if(ecran=='jeu')pause();else if(ecran=='pause')reprendre();else if(ecran=='options')$('bRetour').click();else if(ecran=='niveaux'||ecran=='app')montrer('menu');else if(ecran=='libre'||ecran=='fin')auMenu();else return false;return true}
// #app ouvre l'écran d'installation, sans jamais interrompre une partie
function ouvrirAppli(){if(!Boutique.web||!demo)return;if(ecran=='libre')auMenu();montrer('app')}
{const s=/Android/.test(navigator.userAgent)?'and':'win';document.querySelectorAll('#app [data-s='+s+']').forEach(e=>e.parentNode.prepend(e));document.querySelectorAll('#telecharge a').forEach(e=>e.classList.add(e.dataset.s==s?'bleu':'blanc'))} // le système du visiteur en premier
addEventListener('hashchange',()=>{if(location.hash=='#app')ouvrirAppli()});
// e.code : position de la touche, donc chiffres sans Maj sur un clavier AZERTY
addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(e.code=='Escape'){retour();return}if(/^(INPUT|SELECT)$/.test(e.target.tagName))return;if(e.code=='KeyP'){if(ecran=='jeu'||ecran=='pause')retour();return}
 if(ecran!='jeu')return;const m=e.code.match(/^(?:Digit|Numpad)([1-9])$/);if(m){const c=M.C[m[1]-1];if(c){sel=c;auClavier()}}else if(CODES.includes(e.code)){auClavier();toucher({c:sel,d:CODES.indexOf(e.code)})}else if(e.code=='KeyE'){auClavier();toucher({c:sel,centre:true})}else if(e.code=='KeyR'){auClavier();mettrePaire()}else if(e.code=='Space'){e.preventDefault();siffler()}});
// quand un doigt est déjà sur la carte, le navigateur n'envoie pas de clic pour le second : ces boutons réagissent alors dès l'appui
for(const[i,f]of[['bPause',pause],['bSifflet',siffler],['bPaire',mettrePaire]]){let fait=-1e9;$(i).addEventListener('pointerdown',e=>{if(e.pointerType=='touch'&&doigts.size){fait=performance.now();f()}});$(i).onclick=e=>{if(performance.now()-fait<600)return;f();e.currentTarget.blur()}}
// un doigt posé pendant la partie et levé sur l'écran de fin ne choisit rien
let appui='';addEventListener('pointerdown',()=>appui=ecran,true);addEventListener('click',e=>{if(e.detail&&ecran=='fin'&&appui!='fin')e.stopImmediatePropagation()},true);
$('oPaire').onclick=mettrePaire;$('bReprendre').onclick=reprendre;$('bRecommencer').onclick=$('bEncore').onclick=()=>lancer(num);
$('bJouer').onclick=()=>lancer(prochain());$('bNiveaux').onclick=()=>montrer('niveaux');$('bLibre').onclick=ouvrirLibre;$('bPartir').onclick=()=>lancer(-1);$('bHasard').onclick=()=>dansLibre('graine',auHasard());$('lTheme').onchange=e=>dansLibre('theme',e.target.value);
$('graine').onchange=e=>{const n=parseInt(e.target.value.replace(/\D/g,''),10);e.target.blur();dansLibre('graine',n>0?n:auHasard())};
$('bSuivant').onclick=()=>num==11?ouvrirLibre():num<0?(S.libre.graine=auHasard(),garder(),lancer(-1)):lancer(num+1);
$('bInstaller').onclick=()=>{if(location.hash=='#app')ouvrirAppli();else location.hash='app'};$('bPlein').onclick=()=>PC.plein();$('bQuitter').onclick=()=>PC.quitter();$('bVideo').onclick=continuer;$('bChoixPub').onclick=()=>Boutique.revoir();
$('bOptions').onclick=()=>{retourOptions='pause';montrer('options')};$('bRetour').onclick=()=>{montrer(retourOptions);retourOptions='menu'};
document.querySelectorAll('[data-va]').forEach(b=>b.onclick=()=>{if(b.dataset.va=='menu'&&ecran=='pause')quitter();else if(b.dataset.va=='menu'&&(!demo||ecran=='libre'))auMenu();else montrer(b.dataset.va);musique()});
// petit son de tous les boutons ; le sifflet a le sien
document.addEventListener('click',e=>{const b=e.target.closest?.('button,a.fleche');if(!b||b.id=='bSifflet')return;Sons.demarrer();Sons.bouton?.()},true);
$('vs').oninput=e=>{S.vs=+e.target.value;Sons.demarrer();Sons.volumeSons(S.vs/100);garder()};$('vs').onchange=()=>Sons.clic(true);$('vm').oninput=e=>{S.vm=+e.target.value;Sons.demarrer();if(retourOptions!='pause')musique();Sons.volumeMusique(S.vm/100);garder()};
$('oAnim').onclick=()=>{S.anim=!S.anim;garder();textes()};$('oFlou').onclick=()=>{S.flou=!flouOui();garder();textes()};
$('bEfface').onclick=e=>{const b=e.currentTarget;if(!b.dataset.sur){b.dataset.sur=1;b.textContent=t('effacerSur');return}S.et={};S.rec=0;S.vus={};S.pertes={};garder();textes()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();Sons.pause(true)}else Sons.pause(false)});
addEventListener('pagehide',noterRecord);
let tR;addEventListener('resize',()=>{clearTimeout(tR);tR=setTimeout(taille,120)});
Sons.volumeSons(S.vs/100);Sons.volumeMusique(S.vm/100);
if(location.hash=='#app')ouvrirAppli(); // tout de suite, sans attendre la ville
textes(); // les boutons ont leur texte avant même l'arrivée de la police ; réseau lent : on n'attend pas plus d'une seconde et demie
const pret=Promise.race([document.fonts.load('900 20px Overpass').catch(()=>{}),new Promise(r=>setTimeout(r,1500))]).then(()=>{if(M)return;if(ecran=='menu')auMenu();else fondMenu();avancer(.03)}),boucle=()=>requestAnimationFrame(image);
// Animation Çay Studio (demarrage.js, fabriqué dans Autres/cay-studio), sauf pour un visiteur venu télécharger. La ville ne bouge qu'après.
// L'animation Çay Studio attend l'accord de l'utilisateur : elle ne joue que si on ouvre index.html sur le PC, ni sur le site ni dans les applis.
// Accord donné : mettre ESSAI_STUDIO à false, remettre demarrage.js dans index.html, appli/preparer.js et site_jeu.py.
const ESSAI_STUDIO=true,studio=()=>CayStudio.demarrer({apres:pret,calme:!S.anim,son:S.vs>0,volume:S.vs/100*.75}).then(boucle);
if(ecran=='app'||ESSAI_STUDIO&&(location.protocol!='file:'||window.PC||document.querySelector('meta[http-equiv=Content-Security-Policy]')))pret.then(boucle);
else if(window.CayStudio)studio();else{const s=document.createElement('script');s.src='demarrage.js';s.onload=studio;s.onerror=()=>pret.then(boucle);document.head.append(s)}
return{retour,textes,lancer,auMenu,ouvrirLibre,proche,montrer,avancer,toucher,siffler,get M(){return M},get D(){return D},get ecran(){return ecran},get S(){return S},ecranDe,get dpr(){return dpr},get cible(){return cible},get cam(){return cam},get leger(){return leger},get tuto(){return tuto},surveiller,zoomer}})();
window.Jeu=Jeu;
