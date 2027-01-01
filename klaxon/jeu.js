// Écrans, commandes, sauvegarde et boucle du jeu.
// Boutique : ce que l'appli installée change. Le site et Windows n'ont jamais de pub ; appli/mobile-pub.js remplace ces fonctions dans l'appli Android avec pub.
window.Boutique={web:!window.PC&&!window.Capacitor?.isNativePlatform?.(),pubAndroid:false,actif:false,choixPub:false,async video(){return false},async entre(){},async revoir(){}};
const Jeu=(()=>{
const $=i=>document.getElementById(i),vue=$('vue'),g=vue.getContext('2d',{alpha:false}),tactile=matchMedia('(pointer:coarse)').matches,calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
let S={et:{},rec:0,vs:80,vm:45,anim:true,flou:true,vus:{},libre:{graine:1+Math.random()*99999|0,taille:'moyenne',theme:'hasard',debit:'normal',pietons:true,perdre:false}};try{S={...S,...JSON.parse(localStorage.getItem('klaxon')||'{}')}}catch{}
const garder=()=>{try{localStorage.setItem('klaxon',JSON.stringify(S))}catch{}};
choisirLangue(S.langue||(navigator.language||'en').slice(0,2));
let ecran='menu',M=null,D=null,num=-1,demo=true,robot={action:.3},cam={z:1,x:0,y:0},tps=0,acc=0,dpr=1,survol=null,retourOptions='menu',cible=null,minuterie=0,suite=[],sel=null,finT=0;

// ---- textes ----
function textes(){document.documentElement.lang=langue;document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));document.querySelectorAll('[data-a]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.a)));
 const p=prochain();$('tJouer').textContent=t('jouer');$('tNiveau').textContent=t('niveau',p+1)+(langue=='fr'?' : ':': ')+t(NIVEAUX[p].nom);$('tRecord').textContent=S.rec?t('record',nombre(S.rec)):t('libreS');
 $('langues').innerHTML='';for(const l in LANGUES){const b=document.createElement('button');b.textContent=LANGUES[l];b.lang=l;b.className=l==langue?'on':'';b.onclick=()=>{S.langue=l;choisirLangue(l);garder();textes();hud(true)};$('langues').append(b)}
 for(const[i,k]of[['oAnim','anim'],['oFlou','flou']]){$(i).textContent=t(S[k]?'oui':'non');$(i).classList.toggle('on',S[k]);$(i).setAttribute('aria-pressed',S[k])}
 $('bEfface').textContent=t('effacer');$('bEfface').dataset.sur='';$('tObjectif').textContent=num<0?t('ville')+' '+S.libre.graine:t('objectif3',70);reglages();$('vs').value=S.vs;$('vm').value=S.vm;
 $('bInstaller').hidden=!Boutique.web;$('lPC').hidden=!window.PC;$('bChoixPub').hidden=!Boutique.choixPub;$('tAppli').textContent=t(Boutique.pubAndroid?'appAvec':'appSans');
 document.body.classList.toggle('sansAnim',!S.anim);$('flou').hidden=!S.flou;
 const G=$('grille');G.innerHTML='';NIVEAUX.forEach((n,i)=>{const b=document.createElement('button'),e=S.et[n.nom]||0,ok=i<=dernier();b.className='niv';b.disabled=!ok;b.innerHTML=`<b>${i+1}</b><span></span><div>${[1,2,3].map(k=>`<i class="${k<=e?'on':''}"></i>`).join('')}</div>`;b.querySelector('span').textContent=t(n.nom);b.setAttribute('aria-label',t('niveau',i+1)+', '+t(n.nom)+', '+(ok?t('etoiles',e,3):t('verrou')));b.onclick=()=>lancer(i);G.append(b)})
 if(M&&ecran=='fin')textesFin()}
// ---- mode libre ----
const dansLibre=(cle,v)=>{S.libre={...S.libre,[cle]:v};garder();preparer(villeLibre(),true);textes()},villeLibre=()=>generer(S.libre.graine,S.libre),auHasard=()=>1+(Math.random()*99999|0);
function reglages(){const l=S.libre;if(document.activeElement!=$('graine'))$('graine').value=l.graine;
 for(const[k,L]of[['taille',['petite','moyenne','grande']],['debit',['calme','normal','dense']]]){const z=document.querySelector(`[data-l=${k}]`);z.innerHTML='';for(const v of L){const b=document.createElement('button');b.textContent=t(v);b.className=l[k]==v?'on':'';b.setAttribute('aria-pressed',l[k]==v);b.onclick=()=>dansLibre(k,v);z.append(b)}}
 $('lTheme').innerHTML=['hasard',...METEOS].map(v=>`<option value="${v}"${l.theme==v?' selected':''}>${t('m_'+v)}</option>`).join('');
 document.querySelectorAll('[data-b]').forEach(b=>{const v=l[b.dataset.b];b.textContent=t(v?'oui':'non');b.classList.toggle('on',v);b.setAttribute('aria-pressed',v);b.onclick=()=>dansLibre(b.dataset.b,!v)})}
const dernier=()=>{let i=0;while(i<NIVEAUX.length-1&&S.et[NIVEAUX[i].nom])i++;return i},prochain=dernier;

function montrer(e){ecran=e;if(e!='app'&&location.hash=='#app')try{history.replaceState(null,'',location.pathname+location.search)}catch{}for(const i of['menu','niveaux','libre','options','pause','fin','app'])$(i).hidden=i!=e;$('hud').hidden=demo||e=='fin';if(e!='jeu'){Sons.sirene(false);survol=null}textes();if(e!='jeu'&&!tactile)$(e).querySelector('button:not(:disabled)')?.focus({preventScroll:true})}

// ---- partie ----
function preparer(niv,estDemo){demo=estDemo;M=Moteur.creer(niv,estDemo?{}:{graine:Date.now()%1e6});cam={z:1,x:0,y:0};minuterie=0;cible=null;suite=[];sel=M.C.length==1?M.C[0]:null;clavier=false;survol=null;robot={action:.3};finT=0;taille();if(estDemo)for(let i=0;i<30*14;i++){M.robot(robot,1/30);M.pas(1/30)}M.ev.length=0;$('bulle').classList.remove('on')}
function lancer(i){num=i;Sons.demarrer();preparer(i<0?villeLibre():NIVEAUX[i],false);montrer('jeu');Sons.pluie(/pluie|orage/.test(M.niv.theme));Sons.musique(true);hud(true);
 const u=M.niv.tuto;$('hud').classList.toggle('sansJauge',M.niv.perdre===false);if(u==1){cible={c:M.C[0],d:0};dire(t(tactile?'tuto1':'tuto1S'),60);suite=[['tutoDanger',7],['tutoCentre',7],['tuto2',6]]}else if(u==2){dire(t('tutoCentre'),6);if(!tactile)suite=[['tutoClavier',9]]}else if(u==3)dire(t('tuto3'),7);else if(i==7)dire(t('zoom'),6);else dire((i<0?t('ville')+' '+M.niv.graine:t('niveau',i+1)+(langue=='fr'?' : ':': ')+t(M.niv.nom)),2.6)}
function ouvrirLibre(){ecran='libre';preparer(villeLibre(),true);montrer('libre')}
function auMenu(){ecran='menu';Sons.pluie(false);Sons.sirene(false);fondMenu();montrer('menu')}
// la ville qui vit derrière les menus
function fondMenu(){const p=prochain();preparer({...NIVEAUX[[7,10,6,9,11][(Date.now()/36e5|0)%5]],cible:Infinity,duree:1e9,ambu:40},true)}
function taille(){const l=innerWidth,h=innerHeight;dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(4.6e6/(l*h)))*qualite;vue.width=Math.round(l*dpr);vue.height=Math.round(h*dpr);if(!M)return;
 const li=ecran=='libre',m=demo?{haut:0,bas:li&&l<=620?h*.6*dpr:0,gauche:li&&l>900?l*.3*dpr:0}:{haut:84*dpr,bas:(l<620?110:80)*dpr},c=Decor.cadrer(M.niv,vue.width,vue.height,dpr,m);if(demo&&l>700&&!li)c.cx-=vue.width*.14/c.Z;D=Decor.batir(M,c);borner()}
function borner(){cam.z=Math.max(1,Math.min(3,cam.z));cam.x=Math.min(0,Math.max(vue.width*(1-cam.z),cam.x));cam.y=Math.min(0,Math.max(vue.height*(1-cam.z),cam.y))}
function dire(s,d){$('bulle').textContent=s;$('bulle').classList.add('on');minuterie=d}
const ecranDe=(x,y,z=0)=>[(D.ox+Decor.px(x,y)*D.Z)*cam.z+cam.x,(D.oy+Decor.py(x,y,z)*D.Z)*cam.z+cam.y];
const fx=(x,y,z,o)=>D.fx.length<80&&D.fx.push({x:Decor.px(x,y),y:Decor.py(x,y,z),...o});
const pan=(x,y)=>Math.max(-.8,Math.min(.8,ecranDe(x,y)[0]/vue.width*2-1));
function toucher(x){if(!x||!M||demo||M.fini||ecran!='jeu')return;if(x.centre?M.toutRouge(x.c):M.basculer(x.c,x.d)){if(navigator.vibrate)navigator.vibrate(12);if(cible){cible=null;minuterie=.01}}}
function siffler(){if(ecran=='jeu'&&M.siffler()){for(const v of M.V){const p=M.pose(v);fx(p.x,p.y,3,{t:'onde'})}}}

function evenements(){for(const e of M.ev){if(demo&&e.n!='choc'&&e.n!='remorque')continue;const p=e.v&&M.pose(e.v);
 if(e.n=='feu')Sons.clic(false);else if(e.n=='vert')Sons.clic(true);
 else if(e.n=='fluide'){if(e.serie>1){Sons.passage(e.serie);if(e.serie%2==0||e.serie>6)fx(p.x,p.y,3,{t:'texte',s:'+'+e.g,c:'#8df5b4',g:Math.min(1.25,.75+e.serie*.05)})}}
 else if(e.n=='furieux'){Sons.klaxon(e.v.long>9,pan(p.x,p.y));fx(p.x,p.y,3,{t:'onde'})}
 else if(e.n=='ambuTard'){fx(p.x,p.y,5,{t:'texte',s:t('ambuTard'),c:'#ff9a8f',d:2});Sons.klaxon(true,0)}
 else if(e.n=='ambuOk')dire(t('ambuOk')+' +150',2);
 else if(e.n=='grille'){Sons.klaxon(false,pan(p.x,p.y));fx(p.x,p.y,4.5,{t:'texte',s:t('grille'),c:'#ffc14a',d:1.5})}
 else if(e.n=='choc'){if(!demo){Sons.choc();if(navigator.vibrate)navigator.vibrate([60,40,90]);if(!e.suite)fx(e.x,e.y,4.5,{t:'texte',s:t('choc'),c:'#ff8177',g:1.5,d:1.8});secousse=.45}for(let i=0;i<22;i++)fx(e.x,e.y,1,{t:'eclat',vx:(Math.random()-.5)*14,vy:-Math.random()*9,c:['#ffd27a','#dfe6ee','#ff7a50'][i%3]})}
 else if(e.n=='remorque'){for(let i=0;i<7;i++)fx(e.x+Math.random()*3-1.5,e.y+Math.random()*3-1.5,1,{t:'fumee',vx:Math.random()-.5,vy:-.8,r:.8,clair:1});if(!demo)Sons.remorque()}
 else if(e.n=='annonce'){if(!S.vus.ambu){S.vus.ambu=1;garder();dire(t('tutoAmbu'),5)}}
 else if(e.n=='sifflet')Sons.sifflet();
 else if(e.n=='gagne'||e.n=='perdu'){Sons[e.n]();Sons.sirene(false);finT=1.5}}
 M.ev.length=0}
let secousse=0,vieux={};
const mettre=(k,v,f)=>{if(vieux[k]!==v){vieux[k]=v;f(v)}};
function hud(tout){if(!M||demo)return;if(tout)vieux={};
 mettre('p',M.passes+'/'+M.niv.cible,()=>$('passes').textContent=M.niv.cible<Infinity?M.passes+' / '+M.niv.cible:nombre(M.passes));
 mettre('h',Math.round(M.humeur),v=>{const e=$('humeur');e.style.width=v+'%';e.style.background=v>=70?'#2fb56c':v>=40?'#f5b02a':'#ee4a3f';e.closest('.jauge').setAttribute('aria-valuenow',v);e.closest('.jauge').classList.toggle('bas',v<22)});
 mettre('s',M.serie,v=>{const e=$('serie');if(v>2)e.textContent=t('serie',v);e.classList.toggle('on',v>2)});
 mettre('w',Math.floor(M.sifflet*26),()=>{const b=$('bSifflet'),p=M.sifflet>=.999;b.classList.toggle('pret',p);b.querySelector('.charge').style.strokeDasharray=M.sifflet*100+' 100';b.setAttribute('aria-label',t(p?'siffletPret':'sifflet'));if(p&&!S.vus.sifflet){S.vus.sifflet=1;garder();dire(t('tutoSifflet'),6)}})}
let record=false;
function finir(){if(num>=0){if(M.fini=='gagne'){const k=M.niv.nom;S.et[k]=Math.max(S.et[k]||0,M.etoiles)}}else if(M.niv.perdre){record=M.points>S.rec;S.rec=Math.max(S.rec,M.points)}S.finies=(S.finies||0)+1;S.depuis=(S.depuis||0)+1;garder();$('tPub').hidden=true;
 // pub entre deux niveaux : jamais aux deux premiers, une fois sur deux, avant l'écran de fin
 if(!Boutique.actif||M.fini!='gagne'||S.finies<3||S.depuis<2)return montrer('fin');const m=M;Sons.pause(true);Boutique.entre().catch(()=>{}).then(()=>{Sons.pause(false);S.depuis=0;garder();if(M==m&&ecran=='jeu')montrer('fin')})}
// partie perdue : une vidéo, au choix, pour la continuer (une fois par partie)
async function continuer(){const m=M,b=$('bVideo');if(b.disabled||m.reprise)return;b.disabled=true;$('tPub').hidden=false;$('tPub').textContent=t('pubAttend');Sons.pause(true);const ok=await Boutique.video().catch(()=>false);Sons.pause(false);b.disabled=false;if(M!=m||ecran!='fin')return;
 if(!ok){$('tPub').textContent=t('pubRate');return}S.depuis=0;garder();m.reprise=true;m.fini=null;m.humeur=60;for(const v of m.V){v.attente=0;v.furieux=false;v.enrage=0}finT=0;reprendre();hud(true)}
function textesFin(){const ok=M.fini=='gagne',sf=num<0;$('tFin').textContent=sf&&record?t('nouveauRecord'):t(ok?'gagne':'perdu');$('tFin2').textContent=(ok?'':t('perduD')+' ')+t('bilan',nombre(M.passes),nombre(M.fluides))+(M.chocs?' · '+t('bilanChoc',M.chocs):'')+(ok&&num==11?' '+t('fin'):'');$('tPoints').textContent=nombre(M.points);$('etoiles').hidden=sf;$('etoiles').innerHTML=[1,2,3].map(k=>`<i class="${ok&&k<=M.etoiles?'on':''}"></i>`).join('');$('etoiles').setAttribute('role','img');$('etoiles').setAttribute('aria-label',t('etoiles',ok?M.etoiles:0,3));
 $('bVideo').hidden=!Boutique.actif||ok||!!M.reprise;$('bSuivant').hidden=!ok&&!sf;$('bSuivant').firstChild.textContent=t(sf?'autreVille':num==11?'libre':'suivant')}

// ---- boucle ----
// si l'appareil ne suit pas (moins de 38 images par seconde), on dessine un peu moins fin
let qualite=1,nb=0,somme=0;
function surveiller(dt){if(dt>=.1||ecran!='jeu'){nb=somme=0;return}nb++;somme+=dt;if(nb<120)return;const m=somme/nb;nb=somme=0;if(m>1/38&&qualite>.55){qualite*=.8;const z={...cam},l=vue.width;taille();const k=vue.width/l;cam={z:z.z,x:z.x*k,y:z.y*k};borner()}}
let avant=0,klaxonT=2;
function image(ms){requestAnimationFrame(image);const dt=Math.min(.1,(ms-avant)/1000||0);avant=ms;if(!M||document.hidden)return;surveiller(dt);avancer(dt)}
function avancer(dt){const roule=ecran=='jeu'||demo;
 if(roule){tps+=dt;acc+=dt;while(acc>=1/60){acc-=1/60;if(demo)M.robot(robot,1/60);M.pas(1/60)}evenements()}else acc=0;
 if(ecran=='jeu'){hud();if(minuterie>0&&(minuterie-=dt)<=0){const n=suite.shift();if(n)dire(n[0]=='tutoClavier'?t('tutoClavier',...touches()):t(n[0]),n[1]);else $('bulle').classList.remove('on')}
  klaxonT-=dt;if(klaxonT<0){const F=M.V.filter(v=>v.attente/v.patience>.55&&v.v<.6);klaxonT=F.length?Math.max(.7,2.6-F.length*.18)*(.6+Math.random()*.8):.6;if(F.length){const v=F[Math.random()*F.length|0],p=M.pose(v);Sons.klaxon(v.long>9,pan(p.x,p.y));fx(p.x,p.y,2.6,{t:'onde'})}}
  Sons.sirene(M.V.some(v=>v.type=='ambulance'&&!v.accident));if(finT>0&&(finT-=dt)<=0)finir()}
 secousse=Math.max(0,secousse-dt);const c=S.anim&&secousse?{...cam,x:cam.x+Math.sin(tps*90)*secousse*secousse*50*dpr,y:cam.y+Math.cos(tps*77)*secousse*secousse*50*dpr}:cam;
 Decor.dessiner(g,D,c,tps,roule?dt:0,{anim:S.anim,survol:ecran=='jeu'?survol:null,cible:ecran=='jeu'?cible:null,lettres:ecran=='jeu'&&clavier&&sel?{c:sel,l:touches()}:null,dpr,eclairs:S.anim&&!calme&&!demo&&roule,tonnerre:()=>Sons.tonnerre()})}

// ---- commandes ----
const doigts=new Map();let glisse=false,ecart=0;
// le feu le plus proche du doigt (sa boîte ou sa ligne d'arrêt) ; le milieu du carrefour met tout au rouge
function proche(X,Y){if(!M||!D)return null;X*=dpr;Y*=dpr;const u=D.Z*cam.z;let m=null,d=Math.max(40*dpr,5*u);for(const f of D.mats){const a=ecranDe(f.x,f.y,4.3),l=Moteur,r=(f.d+1)%4,b=ecranDe(f.c.x-l.DX[f.d]*8.4+l.DX[r]*2.25,f.c.y-l.DY[f.d]*8.4+l.DY[r]*2.25),e=Math.min(Math.hypot(a[0]-X,a[1]-Y),Math.hypot(b[0]-X,b[1]-Y)*1.1);if(e<d){d=e;m={c:f.c,d:f.d}}}
 for(const c of M.C){const p=ecranDe(c.x,c.y),e=Math.hypot(p[0]-X,(p[1]-Y)*1.35);if(e<3.9*u&&e<d*1.15){d=e;m={c,centre:true}}}return m}
// clavier : un chiffre choisit le carrefour, quatre touches en carré commandent ses feux (position des touches, donc A Z Q S en AZERTY)
const CODES=['KeyQ','KeyW','KeyS','KeyA'],AZ=['A','Z','S','Q'],QW=['Q','W','S','A'];let clavier=false,plan=null;
try{navigator.keyboard?.getLayoutMap?.().then(m=>plan=CODES.map(c=>(m.get(c)||'').toUpperCase())).catch(()=>{})}catch{}
const touches=()=>plan&&plan.every(x=>x)?plan:langue=='fr'?AZ:QW;
vue.addEventListener('pointerdown',e=>{Sons.demarrer();vue.setPointerCapture(e.pointerId);doigts.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});if(doigts.size==1)glisse=false;else{glisse=true;const[a,b]=[...doigts.values()];ecart=Math.hypot(a.x-b.x,a.y-b.y)}});
vue.addEventListener('pointermove',e=>{const p=doigts.get(e.pointerId);if(!p){if(ecran=='jeu'&&e.pointerType=='mouse'){survol=proche(e.clientX,e.clientY);vue.classList.toggle('main',!!survol)}return}if(ecran!='jeu')return;
 const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(Math.hypot(p.x-p.x0,p.y-p.y0)>12)glisse=true;
 if(doigts.size==2){const[a,b]=[...doigts.values()],n=Math.hypot(a.x-b.x,a.y-b.y);zoomer(n/(ecart||n),(a.x+b.x)/2,(a.y+b.y)/2);ecart=n;cam.x+=dx*dpr/2;cam.y+=dy*dpr/2;borner()}else if(glisse){cam.x+=dx*dpr;cam.y+=dy*dpr;borner()}});
const lacher=e=>{const p=doigts.get(e.pointerId);doigts.delete(e.pointerId);if(!p||e.type=='pointercancel'||doigts.size)return;if(!glisse){toucher(proche(e.clientX,e.clientY))}};
vue.addEventListener('pointerup',lacher);vue.addEventListener('pointercancel',lacher);
function zoomer(k,X,Y){const z=Math.max(1,Math.min(3,cam.z*k)),r=z/cam.z;X*=dpr;Y*=dpr;cam.x=X-(X-cam.x)*r;cam.y=Y-(Y-cam.y)*r;cam.z=z;borner()}
vue.addEventListener('wheel',e=>{e.preventDefault();if(ecran=='jeu')zoomer(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
vue.addEventListener('contextmenu',e=>e.preventDefault());
const pause=()=>{if(ecran=='jeu'&&!M.fini){montrer('pause');Sons.musique(false);Sons.pluie(false)}},reprendre=()=>{montrer('jeu');Sons.musique(true);Sons.pluie(/pluie|orage/.test(M.niv.theme))};
// Échap, et touche Retour d'Android : ferme ce qui est ouvert. Faux s'il n'y a plus rien à fermer.
function retour(){if(ecran=='jeu')pause();else if(ecran=='pause')reprendre();else if(ecran=='options')$('bRetour').click();else if(ecran=='niveaux'||ecran=='app')montrer('menu');else if(ecran=='libre'||ecran=='fin')auMenu();else return false;return true}
// #app ouvre l'écran d'installation, sans jamais interrompre une partie
function ouvrirAppli(){if(!Boutique.web||!demo)return;if(ecran=='libre')auMenu();montrer('app')}
{const s=/Android/.test(navigator.userAgent)?'and':'win';document.querySelectorAll('#app [data-s='+s+']').forEach(e=>e.parentNode.prepend(e));document.querySelectorAll('#telecharge a').forEach(e=>e.classList.add(e.dataset.s==s?'bleu':'blanc'))} // le système du visiteur en premier
addEventListener('hashchange',()=>{if(location.hash=='#app')ouvrirAppli()});
// e.code : position de la touche, donc chiffres sans Maj sur un clavier AZERTY
addEventListener('keydown',e=>{if(e.repeat)return;if(e.code=='Escape'||e.code=='KeyP'){if(ecran!='fin')retour();return}
 if(ecran!='jeu')return;const m=e.code.match(/^(?:Digit|Numpad)([1-9])$/);if(m){const c=M.C[m[1]-1];if(c){sel=c;clavier=true}}else if(CODES.includes(e.code)){clavier=true;sel=sel||M.C[0];toucher({c:sel,d:CODES.indexOf(e.code)})}else if(e.code=='KeyE'){clavier=true;sel=sel||M.C[0];toucher({c:sel,centre:true})}else if(e.code=='Space'){e.preventDefault();siffler()}});
$('bPause').onclick=pause;$('bSifflet').onclick=e=>{siffler();e.currentTarget.blur()};$('bReprendre').onclick=reprendre;$('bRecommencer').onclick=$('bEncore').onclick=()=>lancer(num);
$('bJouer').onclick=()=>lancer(prochain());$('bNiveaux').onclick=()=>montrer('niveaux');$('bLibre').onclick=ouvrirLibre;$('bPartir').onclick=()=>lancer(-1);$('bHasard').onclick=()=>dansLibre('graine',auHasard());$('lTheme').onchange=e=>dansLibre('theme',e.target.value);
$('graine').onchange=e=>{const n=parseInt(e.target.value.replace(/\D/g,''),10);e.target.blur();dansLibre('graine',n>0?n:auHasard())};
$('bSuivant').onclick=()=>num==11?ouvrirLibre():num<0?(S.libre.graine=auHasard(),garder(),lancer(-1)):lancer(num+1);
$('bInstaller').onclick=()=>{if(location.hash=='#app')ouvrirAppli();else location.hash='app'};$('bPlein').onclick=()=>PC.plein();$('bQuitter').onclick=()=>PC.quitter();$('bVideo').onclick=continuer;$('bChoixPub').onclick=()=>Boutique.revoir();
$('bOptions').onclick=()=>{retourOptions='pause';montrer('options')};$('bRetour').onclick=()=>{montrer(retourOptions);retourOptions='menu'};
document.querySelectorAll('[data-va]').forEach(b=>b.onclick=()=>{Sons.demarrer();if(b.dataset.va=='menu'&&(!demo||ecran=='libre'))auMenu();else montrer(b.dataset.va);Sons.musique(true)});
$('vs').oninput=e=>{S.vs=+e.target.value;Sons.demarrer();Sons.volumeSons(S.vs/100);garder()};$('vs').onchange=()=>Sons.clic(true);$('vm').oninput=e=>{S.vm=+e.target.value;Sons.demarrer();Sons.musique(true);Sons.volumeMusique(S.vm/100);garder()};
$('oAnim').onclick=()=>{S.anim=!S.anim;garder();textes()};$('oFlou').onclick=()=>{S.flou=!S.flou;garder();textes()};
$('bEfface').onclick=e=>{const b=e.currentTarget;if(!b.dataset.sur){b.dataset.sur=1;b.textContent=t('effacerSur');return}S.et={};S.rec=0;S.vus={};garder();textes()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();Sons.pause(true)}else Sons.pause(false)});
let tR;addEventListener('resize',()=>{clearTimeout(tR);tR=setTimeout(taille,120)});
Sons.volumeSons(S.vs/100);Sons.volumeMusique(S.vm/100);
if(location.hash=='#app')ouvrirAppli(); // tout de suite, sans attendre la ville
document.fonts.load('900 20px Overpass').catch(()=>{}).then(()=>{if(ecran=='app')fondMenu();else auMenu();requestAnimationFrame(image)});
return{retour,textes,lancer,auMenu,ouvrirLibre,proche,montrer,avancer,toucher,siffler,get M(){return M},get D(){return D},get ecran(){return ecran},get S(){return S},ecranDe,get dpr(){return dpr},surveiller}})();
window.Jeu=Jeu;
