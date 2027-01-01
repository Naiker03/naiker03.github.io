// Le jeu : écrans, outils sous le doigt, souhaits, photo, album, sauvegarde.
(()=>{
const $=i=>document.getElementById(i),app=$('app'),cv=$('scene'),g=cv.getContext('2d'),DPR=Math.min(2,window.devicePixelRatio||1);
const lire=(k,d)=>{try{return JSON.parse(localStorage.getItem('meche-'+k))??d}catch{return d}},ecrire=(k,v)=>{try{localStorage.setItem('meche-'+k,JSON.stringify(v));return true}catch{return false}};
let coeurs=lire('coeurs',0),album=lire('album',[]),reglages={sons:true,musique:true,...lire('reglages',{})};
let ecran='accueil',T,mode='jeu',souhaits=[],famille='laver',outil='savon',teint=COULEURS[0],fond=0,W=390,H=800,vue={s:1,x:0,y:0},tic=0,doigt=null,prise=null,effets=[],pile=[],humeur='calme',humeurFin=0,regard=[0,0],decorCache=null,dernier=null,photoId=0,peintSon=0;
const FAMILLES={laver:['savon','douche','sechoir'],couper:['ciseaux','potion'],coiffer:['brosse','boucleur','lisseur','s_libre','s_couettes','s_queue','s_chignons','s_tresses'],couleur:[],deco:[]},ICONES={laver:'douche',couper:'ciseaux',coiffer:'brosse',couleur:'pinceau',deco:'noeud'};
const hasard=L=>L[Math.floor(Math.random()*L.length)];

// --- petites images des boutons
function icone(f,taille=64,z=1){const c=document.createElement('canvas');c.width=c.height=taille*2;const x=c.getContext('2d');x.translate(taille,taille);x.scale(taille/36*z,taille/36*z);x.lineCap='round';f(x);return c}
const iconeObjet=n=>n.startsWith('s_')?icone(x=>{x.translate(0,3);x.scale(.86,.86);miniTete(x,n.slice(2))}):icone(OBJETS[n]);
function portrait(T,l=300,h=300,fondN=-1,o={}){const c=document.createElement('canvas');c.width=l;c.height=h;const x=c.getContext('2d'),s=l/400;x.scale(s,s);x.translate(0,-(o.y??50));if(fondN>=0)decor(x,fondN,0,400,600);personnage(x,T,{t:50,...o});return c}

// --- écrans
function aller(e){ecran=e;app.dataset.ecran=e;doigt=prise=null;silence();$('poubelle').className='';if(e=='choix')choix();if(e=='album')voirAlbum();if(e=='accueil')vitrine();mesurer()}
const silence=()=>['eau','souffle','frotte'].forEach(n=>Sons.boucle(n,false));
let motFin;function mot(s){$('mot').textContent=s;$('mot').classList.add('vu');clearTimeout(motFin);motFin=setTimeout(()=>$('mot').classList.remove('vu'),2200)}
function vitrine(){const c=hasard(CLIENTS.filter(c=>!c.espece));T=new Tete(c,{graine:11,pas:0});T.coiffer(hasard(['couettes','tresses','queue','chignons','libre']));const k=hasard(COULEURS.slice(0,10)),k2=hasard(COULEURS.slice(0,10));for(const m of T.meches)m.c=m.c.map((_,i)=>i>6+m.j?k2:k);T.accessoires=[{n:'noeud',x:CX+52,y:CY-70}];for(let i=0;i<90;i++)T.pas();effets=[]}
function choix(){const z=$('clients');z.replaceChildren();for(const c of CLIENTS){const b=document.createElement('button'),ferme=coeurs<(c.prix||0);b.append(portrait(new Tete(c,{pas:70})));if(ferme){b.className='ferme';const k=icone(OBJETS.cadenas);k.className='cad';b.append(k,t('bloque',c.prix-coeurs));b.style.fontSize='14px'}else b.append(c.nom);b.onclick=()=>{if(ferme){Sons.joue('non');return}Sons.joue('clic');commencer(c)};z.append(b)}}
function commencer(c){T=new Tete(c,{sale:mode=='jeu',graine:1+Math.floor(Math.random()*9999)});dernier=c.id;pile=[];effets=[];fond=0;souhaits=mode=='jeu'?voeux(c):[];montrerSouhaits();famille='laver';outil='savon';aller('salon');plateau();$('b-annuler').disabled=true;humeur='calme'}
function suivante(){const L=CLIENTS.filter(c=>coeurs>=(c.prix||0)&&c.id!=dernier);commencer(hasard(L))}

// --- souhaits : quatre images, jamais d'échec
function voeux(c){const f=hasard(['court','long',c.boucle>.4?'lisse':'boucles','style','style','style']),L=[{q:'propre'},{q:'couleur',c:hasard(COULEURS.slice(0,10).filter(k=>k!=c.cheveux))}];
  L.push(f=='style'?{q:'style',s:hasard(['couettes','queue','chignons','tresses'])}:{q:f});L.push({q:'acc',a:hasard(ACCESSOIRES.filter(a=>a[1]<=coeurs))[0]});return L}
const TEST={propre:()=>T.propre(),couleur:s=>T.couleurPart(s.c)>.6,court:()=>T.part(m=>m.len-PINS<=4.2,m=>m.type!='fr')>.85,long:()=>T.part(m=>m.len-PINS>=11)>.7,boucles:()=>T.boucles()>.6,lisse:()=>T.boucles()<.15,style:s=>T.style==s.s,acc:s=>T.accessoires.some(a=>a.n==s.a)};
const phrase=s=>t('v_'+s.q,s.q=='style'?t('s_'+s.s).toLocaleLowerCase(langue):s.q=='acc'?t(s.a):'');
function montrerSouhaits(){$('souhaits').replaceChildren(...souhaits.map(s=>{const b=document.createElement('button');b.append(s.q=='propre'?icone(OBJETS.savon):s.q=='couleur'?icone(x=>{rond(x,0,0,30,teinte(s.c));x.scale(.8,.8);OBJETS.pinceau(x,teinte(s.c,1.35))}):s.q=='style'?iconeObjet('s_'+s.s):s.q=='acc'?icone(OBJETS[s.a]):icone(x=>{x.translate(0,-4);x.scale(.86,.86);miniTete(x,'libre',{long:{court:0,long:2}[s.q]??1,boucle:s.q=='boucles'})}));
  b.setAttribute('aria-label',phrase(s));b.className=s.fait?'fait':'';b.onclick=()=>{mot(phrase(s));Sons.joue('clic')};s.el=b;return b}))}
function verifier(){let tout=souhaits.length>0;for(const s of souhaits){const ok=TEST[s.q](s);if(ok&&!s.fait){Sons.joue('souhait');sentir('joie',110);pluie('coeur',7,CX,CY-60)}if(ok!=!!s.fait){s.fait=ok;s.el.classList.toggle('fait',ok)}tout=tout&&ok}$('b-photo').classList.toggle('pret',tout)}

// --- plateau d'outils
function plateau(){const z=$('outils');z.replaceChildren();z.scrollLeft=0;
  const bouton=(el,nom,choisi,f,cl='')=>{const b=document.createElement('button');b.append(el);b.className=cl+(choisi?' choisi':'');b.setAttribute('aria-label',nom);b.onclick=()=>{if(glisse)return;f(b)};z.append(b);return b};
  if(famille=='couleur'){const L=[...COULEURS.map((c,i)=>[c,t('teinture',i+1)]),['arc',t('arcenciel')],['naturel',t('naturel')]];for(const[c,n]of L){const i=document.createElement('i');i.style.background=c=='arc'?'conic-gradient(#f0559b,#ff8a2b,#ffd23f,#7ac943,#37a7ea,#8c52d6,#f0559b)':teinte(c=='naturel'?T.client.cheveux:c);bouton(i,n,teint==c,()=>{teint=c;Sons.joue('clic');plateau2()},'couleur').dataset.c=c}outil='pinceau'}
  else if(famille=='deco'){outil='main';for(const[n,prix]of ACCESSOIRES){const ferme=prix>coeurs,b=bouton(icone(OBJETS[n]),ferme?t('bloque',prix-coeurs):t(n),false,()=>{if(ferme){Sons.joue('non');mot(t('bloque',prix-coeurs));return}poser(n)},ferme?'ferme':'');if(ferme){const s=document.createElement('span');s.textContent=prix+' ♥';b.append(s)}}}
  else for(const n of FAMILLES[famille]){const st=n.startsWith('s_');bouton(iconeObjet(n),t(n),st?T.style==n.slice(2):outil==n,()=>{if(st){memoire();T.coiffer(n.slice(2));Sons.joue('pop');pluie('etincelle',12,CX,CY-80);sentir('joie',50)}else{outil=n;Sons.joue('clic')}plateau2()}).dataset.o=n}
  $('familles').querySelectorAll('button').forEach(b=>b.classList.toggle('choisi',b.dataset.f==famille));mesurer()}
function plateau2(){for(const b of $('outils').children){const o=b.dataset.o;b.classList.toggle('choisi',o?(o.startsWith('s_')?T.style==o.slice(2):o==outil):b.dataset.c==String(teint))}}
function poser(n){memoire();if(T.accessoires.length>=8)T.accessoires.shift();const p=PLACE[n],cote=T.accessoires.length%2?-1:1,seul=!!p;if(seul)T.accessoires=T.accessoires.filter(a=>a.n!=n);T.accessoires.push({n,x:p?p[0]:CX+cote*(56-Math.random()*20),y:p?p[1]:CY-62-Math.random()*22});Sons.joue('pop');pluie('etincelle',8,T.accessoires.at(-1).x,T.accessoires.at(-1).y);sentir('joie',45)}
let glisse=false;{const z=$('outils');let x0=null,s0;z.addEventListener('wheel',e=>{z.scrollLeft+=e.deltaY+e.deltaX;e.preventDefault()},{passive:false});z.addEventListener('pointerdown',e=>{glisse=false;if(e.pointerType=='mouse'){x0=e.clientX;s0=z.scrollLeft}});addEventListener('pointermove',e=>{if(x0!=null&&Math.abs(e.clientX-x0)>6){glisse=true;z.scrollLeft=s0-(e.clientX-x0)}});addEventListener('pointerup',()=>{x0=null;setTimeout(()=>glisse=false)})}
function memoire(){pile.push(T.photo());if(pile.length>15)pile.shift();$('b-annuler').disabled=false}

// --- humeur et effets
function sentir(h,d){humeur=h;humeurFin=tic+d}
function pluie(q,n,x,y){for(let i=0;i<n;i++)effets.push({q,x:x+(Math.random()-.5)*110,y:y+(Math.random()-.5)*50,vx:(Math.random()-.5)*4,vy:-2-Math.random()*3,v:1,a:Math.random()*6,r:.5+Math.random()*.6,c:hasard(COULEURS.slice(0,9))})}
const effet=(q,x,y,vx,vy,o={})=>{if(effets.length<220)effets.push({q,x,y,vx,vy,v:1,a:0,r:1,...o})};
function dessinerEffets(){for(const e of effets){g.save();g.translate(e.x,e.y);g.globalAlpha=Math.min(1,e.v*2);g.lineWidth=1.5;if(e.q=='coeur'){g.scale(e.r,e.r);forme(g,COEUR,'#e23d6d','#fff')}else if(e.q=='etincelle'){g.rotate(e.a);astre(g,0,0,11*e.r,'#ffe27a','#d19a00',4,.35)}else if(e.q=='goutte'){ovale(g,0,0,2.6,6,'#5cbcf0')}else if(e.q=='bulle')rond(g,0,0,9*e.r,'rgba(255,255,255,.75)','#8fd0ea');else if(e.q=='air'){g.lineWidth=4;g.lineCap='round';forme(g,'M-14 0Q-4 -7 4 0T20 0',0,'rgba(255,255,255,.85)')}else if(e.q=='vapeur')rond(g,0,0,14*e.r*(1.4-e.v*.6),'rgba(255,255,255,.4)');else if(e.q=='tache')rond(g,0,0,6*e.r,e.c);else if(e.q=='confetti'){g.rotate(e.a);g.fillStyle=teinte(e.c);g.fillRect(-6,-4,12,8)}g.restore()}}
function bougerEffets(){for(const e of effets){e.x+=e.vx;e.y+=e.vy;e.a+=.06;e.v-={goutte:.045,air:.05,vapeur:.025,confetti:.006,bulle:.02}[e.q]||.022;if('coeur etincelle goutte confetti tache'.includes(e.q))e.vy+=e.q=='confetti'?.05:.13}effets=effets.filter(e=>e.v>0)}

// --- outils sous le doigt
function agir(x,y,dx,dy,debut){const tete=Math.hypot(x-CX,y-CY)<150;
  if(outil=='savon'){let n=0;T.sous(x,y,34,m=>{m.mousse=Math.min(1,m.mousse+.09);n++});if(n){if(tic%5==0){effet('bulle',x+Math.random()*50-25,y-10,Math.random()-.5,-1-Math.random(),{r:.4+Math.random()*.8});Sons.joue('bulle')}if(y<CY+40)sentir('ferme',22)}}
  else if(outil=='douche'){T.sous(x,y+34,46,m=>{if(m.mousse>.02&&m.sale){m.sale=0;m.mess*=.6;const a=T.taches.length;T.taches=T.taches.filter(t=>t.m!=m);if(T.taches.length<a){effet('etincelle',x,y,0,-2);Sons.joue('pop')}}m.mousse=Math.max(0,m.mousse-.12);m.eau=Math.min(1,m.eau+.07)});
    // l'eau coule sur toute la mèche : quand il ne reste presque plus de mousse, le reste part tout seul
    if(T.part(m=>m.mousse>.1,()=>true)<.12)for(const m of T.meches)if(m.mousse>0){m.sale=0;m.mousse=Math.max(0,m.mousse-.05)}
    for(let i=0;i<3;i++)effet('goutte',x+Math.random()*50-25,y+18,0,5+Math.random()*2);if(tete&&y<CY+30)sentir('ferme',16)}
  else if(outil=='sechoir'){const s=x>CX?-1:1;T.vent=s*.75;T.sous(x+s*30,y,72,m=>{m.eau=Math.max(0,m.eau-.035)});if(T.part(m=>m.eau>.3,()=>true)<.12)for(const m of T.meches)m.eau=Math.max(0,m.eau-.03);if(tic%4==0)effet('air',x+s*40,y-8+Math.random()*24,s*7,0);if(tete)sentir('joie',14)}
  else if(outil=='ciseaux'){const n=T.couper(x,y);if(n){Sons.joue('snip');sentir('oh',26)}}
  else if(outil=='potion'){if(T.pousser(x,y,46)&&tic%7==0){Sons.joue('pousse');effet('etincelle',x+Math.random()*50-25,y,0,-1.5,{r:.7});sentir('joie',20)}}
  else if(outil=='brosse'){const v=Math.min(16,Math.hypot(dx,dy));for(const m of T.meches)for(let k=m.np;k<Math.min(NMAX,m.len+1);k++){const d=Math.hypot(m.x[k]-x,m.y[k]-y);if(d<40&&T.style!='chignons'){m.x[k]+=dx*.4*(1-d/40);m.y[k]+=dy*.4*(1-d/40)}}T.sous(x,y,38,m=>{if(v>.5)m.mess=Math.max(0,m.mess-.05)});Sons.boucle('frotte',v>2)}
  else if(outil=='boucleur'||outil=='lisseur'){const b=outil=='boucleur';let n=0;T.sous(x,y,36,m=>{m.mess=Math.max(0,m.mess-.05);const a=m.curl;m.curl=b?Math.min(1.05,m.curl+.05):Math.max(0,m.curl-.05);if(a!=m.curl)n++});if(n&&tic%6==0)effet('vapeur',x,y-10,Math.random()-.5,-1.4,{r:.6+Math.random()*.6})}
  else if(outil=='pinceau'){const AR=[0xf0559b,0xff8a2b,0xffd23f,0x7ac943,0x37a7ea,0x8c52d6];let n;
    if(teint=='arc')n=T.peindre(x,y,30,(m,k)=>{const c=AR[Math.floor(borne((m.y[k]-(CY-RY))/230*AR.length,0,5.99))];(m.arc||(m.arc=[]))[k]=c;return c});else n=T.peindre(x,y,30,teint=='naturel'?T.client.cheveux:teint);
    if(n&&tic>peintSon){peintSon=tic+7;Sons.joue('peint');effet('tache',x+Math.random()*20-10,y,Math.random()*2-1,-1,{r:.6,c:teinte(typeof teint=='number'?teint:hasard(AR))})}}}
// sans ça, le navigateur avale l'appui qui suit un glissement
cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
const versScene=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left-vue.x)/vue.s,(e.clientY-r.top-vue.y)/vue.s]};
cv.addEventListener('pointerdown',e=>{Sons.demarre();if(doigt||prise)return;const[x,y]=versScene(e);if(ecran=='accueil'){T.vent=x>CX?-1.6:1.6;Sons.joue('bulle');return}if(ecran!='salon')return;try{cv.setPointerCapture(e.pointerId)}catch{}
  if(outil=='main'){const L=T.accessoires.map((a,i)=>({a,i,d:Math.hypot(a.x-x,a.y-y)-(PLACE[a.n]?26:0)})).filter(o=>o.d<38).sort((p,q)=>p.d-q.d);if(L.length){memoire();const a=L[0].a;T.accessoires.splice(L[0].i,1);T.accessoires.push(a);prise={id:e.pointerId,a,dx:a.x-x,dy:a.y-y};$('poubelle').classList.add('vu');Sons.joue('clic')}else{sentir('joie',40);T.vent=x>CX?-.8:.8}return}
  memoire();doigt={id:e.pointerId,x,y,lx:x,ly:y,t:0};if(outil=='douche')Sons.boucle('eau',true);if(outil=='sechoir')Sons.boucle('souffle',true)});
cv.addEventListener('pointermove',e=>{const[x,y]=versScene(e);if(doigt?.id===e.pointerId){doigt.x=x;doigt.y=y}else if(prise?.id===e.pointerId){prise.a.x=x+prise.dx;prise.a.y=y+prise.dy;$('poubelle').classList.toggle('dessus',jete(e))}regard=[borne((x-CX)/120,-1,1),borne((y-CY)/140,-1,1)]});
const jete=e=>{const r=$('poubelle').getBoundingClientRect();return Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<60||e.clientY>$('plateau').getBoundingClientRect().top};
const lever=e=>{if(doigt?.id===e.pointerId){doigt=null;silence()}else if(prise?.id===e.pointerId){if(e.type=='pointerup'&&jete(e)){T.accessoires=T.accessoires.filter(a=>a!=prise.a);Sons.joue('enleve')}prise.a.x=borne(prise.a.x,20,380);prise.a.y=borne(prise.a.y,70,520);prise=null;$('poubelle').className=''}};
for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,lever);

// --- photo et album
function ouvrirPhoto(){Sons.joue('clic');if(!T.taches.length&&mode=='jeu')for(const m of T.meches)m.mousse=0;aller('photo');montrerDecors();sentir('joie',1e9);pluie('confetti',0,0,0)}
function montrerDecors(){$('decors').replaceChildren(...Array.from({length:DECORS},(_,i)=>{const b=document.createElement('button'),c=document.createElement('canvas');c.width=c.height=116;const x=c.getContext('2d');x.scale(.29,.29);x.translate(0,-40);decor(x,i,0,400,600);b.append(c);b.setAttribute('aria-label',t('decor',i+1));b.className=i==fond?'choisi':'';b.onclick=()=>{fond=i;decorCache=null;Sons.joue('clic');montrerDecors()};return b}))}
function declencher(){Sons.joue('photo');$('eclair').className='';void $('eclair').offsetWidth;$('eclair').className='va';
  const d=T.debris;T.debris=[];const url=portrait(T,480,600,fond,{humeur:'joie',y:42}).toDataURL('image/jpeg',.82);T.debris=d;
  const avant=coeurs,reussis=souhaits.filter(s=>s.fait&&!s.paye).length,gain=(mode=='jeu'?reussis:0)+(T.paye?0:1);souhaits.forEach(s=>{if(s.fait)s.paye=true});T.paye=true;coeurs+=gain;ecrire('coeurs',coeurs);
  album.unshift({id:Date.now(),url});let plein=album.length>24;if(plein)album.length=24;while(!ecrire('album',album)&&album.length>1){album.pop();plein=true}if(plein)mot(t('plein'));
  $('tirage').src=url;$('gain').replaceChildren(...Array.from({length:gain},()=>icone(OBJETS.coeur,40,.8)));$('gain').setAttribute('aria-label',t('gagne',gain));
  const neuf=[...ACCESSOIRES.filter(a=>a[1]>avant&&a[1]<=coeurs).map(a=>icone(OBJETS[a[0]])),...CLIENTS.filter(c=>c.prix>avant&&c.prix<=coeurs).map(c=>portrait(new Tete(c,{pas:60}),150,150))];$('cadeau').className=neuf.length?'vu':'';$('cadeau').replaceChildren(t('cadeau'),...neuf);
  $('b-suivant').hidden=mode!='jeu';setTimeout(()=>{if(ecran!='photo')return;aller('resultat');Sons.joue('fete')},450)}
function voirAlbum(){$('vide').hidden=album.length>0;$('photos').replaceChildren(...album.map((p,i)=>{const b=document.createElement('button'),m=new Image();m.src=p.url;m.alt=t('photo')+' '+(i+1);b.append(m);b.onclick=()=>{photoId=p.id;$('grande').src=p.url;$('p-jeter').textContent=t('supprimer');delete $('p-jeter').dataset.sur;$('v-photo').hidden=false;Sons.joue('clic')};return b}))}

// --- réglages
function reglagesTexte(){for(const k of['sons','musique']){const b=$('o-'+k);b.setAttribute('aria-pressed',reglages[k]);b.innerHTML=`<span>${t(k)}</span><b>${t(reglages[k]?'oui':'non')}</b>`}
  $('langues').replaceChildren(...Object.entries(LANGUES).map(([k,n])=>{const b=document.createElement('button');b.textContent=n;b.lang=k;b.className=k==langue?'choisi':'';b.onclick=()=>{changerLangue(k);Sons.joue('clic')};return b}))}
function changerLangue(k){traduire(k);reglages.langue=k;ecrire('reglages',reglages);reglagesTexte();familles();if(T&&ecran=='salon'){plateau();montrerSouhaits()}}
function familles(){$('familles').replaceChildren(...Object.keys(FAMILLES).map(f=>{const b=document.createElement('button');b.dataset.f=f;b.className=f==famille?'choisi':'';b.append(icone(OBJETS[ICONES[f]]),t(f));b.onclick=()=>{famille=f;if(FAMILLES[f].length)outil=FAMILLES[f][0];Sons.joue('clic');plateau()};return b}))}

// --- boutons
const clic=(id,f)=>$(id).addEventListener('click',()=>{Sons.demarre();f()}),tap=()=>Sons.joue('clic');
clic('b-jouer',()=>{tap();mode='jeu';suivante()});clic('b-libre',()=>{tap();mode='libre';aller('choix')});clic('b-album',()=>{tap();aller('album')});clic('b-options',()=>{tap();reglagesTexte();$('v-options').hidden=false});
clic('o-fermer',()=>{tap();$('v-options').hidden=true});for(const k of['sons','musique'])clic('o-'+k,()=>{reglages[k]=!reglages[k];Sons.regler(reglages);ecrire('reglages',reglages);reglagesTexte();tap()});
clic('b-retour',()=>{tap();aller('accueil')});clic('b-photo',ouvrirPhoto);clic('b-encore',()=>retour());clic('b-clic',declencher);clic('b-suivant',()=>{tap();suivante()});clic('b-maison',()=>{tap();aller('accueil')});clic('b-reprendre',()=>{tap();humeurFin=0;aller('salon');plateau()});
clic('b-annuler',()=>{if(!pile.length)return;T.remettre(pile.pop());$('b-annuler').disabled=!pile.length;Sons.joue('enleve');plateau2()});
clic('p-fermer',()=>{tap();$('v-photo').hidden=true});clic('p-jeter',()=>{const b=$('p-jeter');if(!b.dataset.sur){b.dataset.sur=1;b.textContent=t('sur');Sons.joue('non');return}album=album.filter(p=>p.id!=photoId);ecrire('album',album);$('v-photo').hidden=true;Sons.joue('enleve');voirAlbum()});
document.querySelectorAll('.retour').forEach(b=>b.onclick=()=>{tap();aller('accueil')});
function retour(){for(const v of['v-options','v-photo','v-installer'])if(!$(v).hidden){$(v).hidden=true;return true}if(ecran=='photo'||ecran=='resultat'){tap();humeurFin=0;aller('salon');plateau();return true}if(ecran!='accueil'){aller('accueil');return true}return false}
$('b-photo').append(icone(OBJETS.appareil));$('poubelle').append(icone(OBJETS.poubelle));addEventListener('contextmenu',e=>e.preventDefault());

// --- affichage
function mesurer(){W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;const l=Math.round(W*DPR),h=Math.round(H*DPR);if(cv.width!=l||cv.height!=h){cv.width=l;cv.height=h}
  const pied=ecran=='salon'?$('plateau').offsetHeight:ecran=='photo'?$('pied-photo').offsetHeight:document.querySelector('.bas').offsetHeight||190;app.style.setProperty('--bas',pied+'px');
  const libre=H-pied+16,s=Math.min(W/400,libre/500,1.7);vue={s,x:(W-400*s)/2,y:libre-530*s+(ecran=='accueil'?30*s:0)};decorCache=null}
new ResizeObserver(mesurer).observe(app);
function image(){if(!decorCache){decorCache=document.createElement('canvas');decorCache.width=cv.width;decorCache.height=cv.height;const x=decorCache.getContext('2d');x.scale(DPR,DPR);x.translate(vue.x,vue.y);x.scale(vue.s,vue.s);decor(x,ecran=='photo'?fond:0,-vue.x/vue.s-2,W/vue.s+4,H/vue.s+100)}
  g.setTransform(1,0,0,1,0,0);g.drawImage(decorCache,0,0);g.setTransform(DPR*vue.s,0,0,DPR*vue.s,DPR*vue.x,DPR*vue.y);
  g.save();if(ecran=='photo'&&!calme){g.translate(CX,600);g.rotate(Math.sin(tic*.07)*.025);g.translate(-CX,-600)}
  personnage(g,T,{cape:ecran=='salon',humeur:ecran=='salon'?humeur:'joie',regard,t:tic});g.restore();dessinerEffets();
  if(doigt&&ecran=='salon'){g.save();const d=doigt;g.translate(d.x,d.y);g.scale(1.25,1.25);if(outil=='ciseaux'){g.rotate(-.5);OBJETS.ciseaux(g,.12+.22*Math.abs(Math.sin(d.t*.25)));}else if(outil=='sechoir'){g.scale(d.x>CX?1:-1,1);g.translate(6,8);OBJETS.sechoir(g)}else if(outil=='douche'){g.translate(0,-8);OBJETS.douche(g)}else if(outil=='pinceau'){g.rotate(-.4);g.translate(0,30);g.rotate(-.5);OBJETS.pinceau(g,teinte(typeof teint=='number'?teint:teint=='arc'?COULEURS[tic>>3&7]:T.client.cheveux))}else OBJETS[outil](g);g.restore()}}
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
function pas(){tic++;if(doigt&&ecran=='salon'){const d=doigt,dx=d.x-d.lx,dy=d.y-d.ly,n=Math.max(1,Math.min(12,Math.ceil(Math.hypot(dx,dy)/14)));for(let i=1;i<=n;i++)agir(d.lx+dx*i/n,d.ly+dy*i/n,dx/n,dy/n);d.lx=d.x;d.ly=d.y;d.t++}
  if(tic>humeurFin)humeur='calme';if(ecran=='photo'&&!calme){if(tic%5==0)effet('confetti',Math.random()*400,-60,Math.random()-.5,1.5,{c:hasard(COULEURS.slice(0,9)),a:Math.random()*6});if(tic%40==0)T.vent=Math.sin(tic)*.5}
  T.pas();bougerEffets();if(ecran=='salon'&&tic%12==0)verifier()}
let avant=0,reste=0;const visible=()=>['accueil','salon','photo'].includes(ecran);
function boucle(ts){requestAnimationFrame(boucle);const d=Math.min(50,ts-avant);avant=ts;if(!visible()||document.hidden)return;reste+=d;let n=0;while(reste>=16.6&&n<3){pas();reste-=16.6;n++}if(n==3)reste=0;if(n)image()}
document.addEventListener('visibilitychange',()=>{Sons.dort(document.hidden);if(document.hidden){doigt=null;silence()}});

// --- installation : seulement sur le site, jamais dans l'appli ni une fois l'icône posée
const enLigne=(location.protocol=='https:'||location.hostname=='localhost')&&!window.Capacitor&&self===top,installe=navigator.standalone||matchMedia('(display-mode:standalone)').matches||matchMedia('(display-mode:fullscreen)').matches,iphone=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1;let invite=null;
if(enLigne){navigator.serviceWorker?.register('sw.js').catch(()=>{});navigator.storage?.persist?.().catch(()=>{});if(iphone&&!installe)$('b-installer').hidden=false;addEventListener('beforeinstallprompt',e=>{e.preventDefault();invite=e;$('b-installer').hidden=false});addEventListener('appinstalled',()=>$('b-installer').hidden=true)}
clic('b-installer',()=>{tap();if(invite){invite.prompt();invite=null;$('b-installer').hidden=true}else $('v-installer').hidden=false});clic('i-fermer',()=>{tap();$('v-installer').hidden=true});
// …/meche-folle/#app mène au téléchargement de l'appli Android, sur la page des jeux enfants
const versAppli=()=>{if(enLigne&&location.hash=='#app')location.replace('https://naiker03.github.io/kids/?lang='+langue+'#app')};addEventListener('hashchange',versAppli);
const demandee=new URLSearchParams(location.search).get('lang');
traduire(reglages.langue||(demandee in TEXTES?demandee:'')||(navigator.languages||[navigator.language]).map(l=>l.slice(0,2)).find(l=>l in TEXTES)||'en');versAppli();Sons.regler(reglages);familles();vitrine();mesurer();requestAnimationFrame(boucle);
window.Jeu={retour,get T(){return T},get ecran(){return ecran},get souhaits(){return souhaits},get coeurs(){return coeurs},get album(){return album},get vue(){return vue},commencer:(id,m='jeu',v)=>{mode=m;commencer(CLIENTS.find(c=>c.id==id));if(v){souhaits=v;montrerSouhaits()}},pas,image,changerLangue};
})();
