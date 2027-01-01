// La tête à coiffer (mêmes cheveux que dans le jeu), la vidéo et les langues.
(()=>{
const $=s=>document.querySelector(s),cv=$('#tete'),g=cv.getContext('2d'),calme=matchMedia('(prefers-reduced-motion:reduce)').matches,DPR=Math.min(2,devicePixelRatio||1);
let langue='fr',T,vue={},fond,outil='ciseaux',doigt=null,tic=0,oh=0,joie=0,regard=[0,0],actif=140,visible=true,boucle=false,avant=0,reste=0,coul=0;
const COUL=[0xf0559b,0x37a7ea,0xffd23f,0x8c52d6,0x7ac943],STYLES=['libre','couettes','tresses','chignons','queue'];
function neuve(){T=new Tete({...CLIENTS[5],longueur:12,cheveux:0xd9622b},{graine:21,pas:120});T.accessoires=[{n:'noeud',x:CX+50,y:CY-72}];reveil()}
function mesurer(){const W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;cv.width=W*DPR;cv.height=H*DPR;const mob=innerWidth<=820,h=mob?560:H,s=mob?Math.min(1.12,h/540):h/600;vue={s,x:(mob?W*.5:W*.7)-200*s,y:mob?H-565*s:H-610*s};
 fond=document.createElement('canvas');fond.width=cv.width;fond.height=cv.height;const x=fond.getContext('2d');x.scale(DPR,DPR);x.translate(vue.x,vue.y);x.scale(s,s);x.save();const y0=-vue.y/s;x.fillStyle='#74cfc5';x.fillRect(-vue.x/s,y0,W/s,H/s);x.lineWidth=2.5;x.strokeStyle='#5dbfb4';for(let r=Math.floor(y0/26)-1;r<-5;r++)for(let c=Math.floor(-vue.x/s/44)-1;c<(W-vue.x)/s/44+1;c++){x.beginPath();x.arc(c*44+(r%2?22:0),r*26,22,0,Math.PI);x.stroke()}
 x.beginPath();x.rect(-vue.x/s,-150,W/s,900);x.clip();salon(x,-vue.x/s,W/s,H/s);x.restore();reveil()}
function dessiner(){g.setTransform(1,0,0,1,0,0);g.drawImage(fond,0,0);g.setTransform(DPR*vue.s,0,0,DPR*vue.s,DPR*vue.x,DPR*vue.y);personnage(g,T,{cape:true,humeur:oh>tic?'oh':joie>tic?'joie':'calme',regard,t:tic});
 if(doigt){g.save();g.translate(doigt.x,doigt.y);g.scale(1.3,1.3);if(outil=='ciseaux'){g.rotate(-.5);OBJETS.ciseaux(g,.12+.22*Math.abs(Math.sin(tic*.25)))}else if(outil=='pinceau')OBJETS.pinceau(g,teinte(COUL[coul]));else OBJETS.boucleur(g);g.restore()}}
function agir(x,y){if(outil=='ciseaux'){if(T.couper(x,y))oh=tic+26}else if(outil=='pinceau'){if(T.peindre(x,y,32,COUL[coul]))joie=tic+20}else T.sous(x,y,38,m=>{m.curl=Math.min(1.05,m.curl+.06)})}
function pas(){tic++;if(doigt){const d=doigt,n=Math.max(1,Math.min(12,Math.ceil(Math.hypot(d.x-d.lx,d.y-d.ly)/14)));for(let i=1;i<=n;i++)agir(d.lx+(d.x-d.lx)*i/n,d.ly+(d.y-d.ly)*i/n);d.lx=d.x;d.ly=d.y;actif=tic+140}T.pas()}
// rien ne tourne hors de l'écran ; si les animations sont coupées, seulement pendant et juste après un geste
function tour(ts){if(!visible||document.hidden||calme&&!doigt&&tic>actif){boucle=false;return}requestAnimationFrame(tour);reste+=Math.min(50,ts-avant);avant=ts;let n=0;while(reste>=16.6&&n<3){pas();reste-=16.6;n++}if(n==3)reste=0;if(n)dessiner()}
function reveil(){actif=tic+140;if(!boucle&&visible){boucle=true;avant=performance.now();requestAnimationFrame(tour)}}
const lieu=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left-vue.x)/vue.s,(e.clientY-r.top-vue.y)/vue.s]};
cv.onpointerdown=e=>{const[x,y]=lieu(e);doigt={x,y,lx:x,ly:y,id:e.pointerId};try{cv.setPointerCapture(e.pointerId)}catch{}reveil()};
cv.onpointermove=e=>{const[x,y]=lieu(e);regard=[borne((x-CX)/160,-1,1),borne((y-CY)/160,-1,1)];if(doigt?.id===e.pointerId){doigt.x=x;doigt.y=y}else if(!calme)reveil()};
cv.onpointerup=cv.onpointercancel=()=>{doigt=null};
new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)reveil()}).observe(cv);document.addEventListener('visibilitychange',()=>{if(!document.hidden)reveil()});
// les vidéos des jeux 3D se lancent toutes seules quand on les voit, sauf si les animations sont coupées
if(!calme)for(const v of[$('#film2'),$('#film3'),$('#film4')])new IntersectionObserver(([e])=>{e.isIntersecting?v.play().catch(()=>{}):v.pause()},{threshold:.35}).observe(v);
// outils
const BOUTONS=[['ciseaux','oCouper'],['pinceau','oPeindre'],['boucleur','oBoucler'],['style','oCoiffure'],['neuf','oNeuf']];
function icone(b,f){const c=document.createElement('canvas');c.width=c.height=120;const x=c.getContext('2d');x.translate(60,60);x.scale(1.6,1.6);x.lineCap=x.lineJoin='round';f(x);b.replaceChildren(c)}
const zone=$('.outils');for(const[o,cle]of BOUTONS){const b=document.createElement('button');b.dataset.o=o;b.dataset.label=cle;zone.append(b);
 b.onclick=()=>{if(o=='style'){T.coiffer(STYLES[(STYLES.indexOf(T.style)+1)%STYLES.length]);joie=tic+50}else if(o=='neuf')neuve();else{if(o=='pinceau'&&outil=='pinceau')coul=(coul+1)%COUL.length;outil=o}presses();reveil()}}
function presses(){for(const b of zone.children){const o=b.dataset.o;if(o!='style'&&o!='neuf')b.setAttribute('aria-pressed',o==outil);icone(b,o=='pinceau'?x=>OBJETS.pinceau(x,teinte(COUL[coul])):o=='style'?x=>{x.scale(.84,.84);x.translate(0,4);miniTete(x,STYLES[(STYLES.indexOf(T.style)+1)%STYLES.length])}:o=='neuf'?x=>{x.lineWidth=5;forme(x,'M-13 -8A16 16 0 1 1 -16 5M-15 -20V-7H-2',0,'#6b1b45')}:OBJETS[o])}}
// langues
function parler(l,garder){langue=l in TEXTES?l:'en';const t=TEXTES[langue];document.documentElement.lang=langue;document.title=t.titrePage;$('[data-m]').content=t.meta;document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t[e.dataset.t]);document.querySelectorAll('[data-label]').forEach(e=>{e.setAttribute('aria-label',t[e.dataset.label]);if(e.tagName=='BUTTON')e.title=t[e.dataset.label]});
 document.querySelectorAll('[data-jeu]').forEach(a=>a.href=a.href.split('?')[0]+'?lang='+langue);const f=$('#film');f.poster='video/'+langue+'.jpg';f.src='video/'+langue+'.mp4';$('#langue').value=langue;if(garder)try{localStorage.setItem('enfants-langue',langue)}catch{}}
$('#langue').append(...Object.entries(LANGUES).map(([k,n])=>new Option(n,k)));$('#langue').onchange=e=>parler(e.target.value,true);
let gardee;try{gardee=localStorage.getItem('enfants-langue')}catch{}const voulue=new URLSearchParams(location.search).get('lang');
neuve();presses();parler([voulue,gardee,...(navigator.languages||[navigator.language]).map(l=>l.slice(0,2))].find(l=>l in TEXTES)||'en');new ResizeObserver(mesurer).observe(cv);mesurer();window.Jeu={get T(){return T},get vue(){return vue}};
// …/kids/#app : arriver sur l'appli même si la page a bougé pendant le chargement
if(location.hash=='#app')document.fonts.ready.then(()=>$('#app').scrollIntoView());
})();
