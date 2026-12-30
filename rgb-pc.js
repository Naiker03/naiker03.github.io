// Démonstration de RGB PC : même matériel, mêmes effets et même vitesse que le logiciel (rgb-pc/src/Effets.cs et Scene.cs).
(()=>{
const $=s=>document.querySelector(s),scene=$('#scene'),toile=$('#toile'),c=toile.getContext('2d'),lueur=document.createElement('canvas'),lc=lueur.getContext('2d');
const noms=[...scene.querySelectorAll('button')],PALETTE=['#ff0000','#ff5a00','#ffb400','#00ff3c','#00ffc8','#00a0ff','#0028ff','#7a3cff','#ff00b4','#ffffff'];

// ---- Couleurs et effets ----
const lire=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),fois=(v,k)=>v.map(x=>x*k),frac=x=>x-Math.floor(x);
const teinte=h=>{h=frac(h)*6;const x=1-Math.abs(h%2-1);return fois([[1,x,0],[x,1,0],[0,1,x],[0,x,1],[x,0,1],[1,0,x]][Math.min(5,Math.floor(h))],255)};
const hasard=(a,b)=>frac(Math.sin(a*127.1+b*311.7)*43758.5453);
const EFFETS={
 fixe:a=>a,eteint:()=>[0,0,0],vague:(a,b,p,i,t)=>teinte(p-t),cycle:(a,b,p,i,t)=>teinte(t),
 degrade:(a,b,p,i,t)=>{const k=.5-.5*Math.cos(2*Math.PI*(p-t));return a.map((x,j)=>x+(b[j]-x)*k)},
 respiration:(a,b,p,i,t)=>fois(a,.04+.96*(.5-.5*Math.cos(2*Math.PI*t))),
 comete:(a,b,p,i,t)=>fois(a,Math.exp(-7*frac(t-p))),
 etincelles:(a,b,p,i,t)=>{const q=t*2+hasard(i,0),n=Math.floor(q);return fois(a,.06+.94*(hasard(i,n+1)>.55?Math.sin(Math.PI*(q-n)):0))}};
const ANIME=e=>e!=='fixe'&&e!=='eteint',COLORE=e=>!['vague','cycle','eteint'].includes(e),tours=v=>.03*30**(v/100);

// ---- Le matériel, en unités mises à l'échelle ensuite. x et y : centre de la pièce ----
const anneau=(n,x,y,r,pompe)=>({g:pompe?'pompe':'anneau',n,x,y,r,l:2*r,h:2*r}),grille=x0=>[0,1,2,3,4,5].map(i=>[x0+50+(i/3|0)*112,50+i%3*112]);
const A=[
 {l:210,h:274,p:[15,15,27,27,15,15,15].map((n,i)=>({g:'bande',n,x:105*n/27,y:5+44*i,l:210*n/27,h:10}))},
 {l:130,h:140,p:[{g:'casque',n:1,x:65,y:70,l:130,h:140}]},
 {l:388,h:324,p:[anneau(21,78,162,78,true),...grille(176).map(([x,y])=>anneau(8,x,y,50))]},
 {l:212,h:324,p:grille(0).map(([x,y])=>anneau(18,x,y,50))},
 {l:96,h:260,p:[19,77].map(x=>({g:'barrette',n:10,x,y:130,l:38,h:260}))},
 {l:270,h:124,p:[{g:'carte',n:3,x:135,y:62,l:270,h:124}]},
 {l:140,h:170,p:[{g:'mere',n:1,x:70,y:85,l:140,h:170}]}];
A.forEach((a,k)=>{
 const total=a.p.reduce((s,p)=>s+p.n,0);let d=0;
 for(const p of a.p){p.a=a;p.dx=p.dy=0;p.pos=[];p.tour=[];
  for(let i=0;i<p.n;i++){const large=p.g==='barrette'?i/p.n:p.g==='carte'?i/3:total>1?(d+i)/(total-1):0;p.pos.push(large);p.tour.push(p.r?i/p.n:large)}
  p.debut=d;d+=p.n}
 a.nom=noms[k];a.dx=a.dy=0;a.phase=.56;a.r={effet:'vague',c1:'#ffc72e',c2:'#7a3cff',vitesse:45};
});

// ---- Mise en place : une ligne sur grand écran, trois sur téléphone ----
const NOM=52;let W=0,H=0,ech=1,lignes='',choisi=null,range=false,pris=null,visible=true,version=0;
// animations coupées dans le système : immobile au départ, sauf si le visiteur a déjà choisi Animer ici
const garde=(()=>{try{return localStorage.getItem('rgb-pc-anime')}catch(e){return null}})();let joue=garde?garde==='oui':!matchMedia('(prefers-reduced-motion:reduce)').matches;
const animer=oui=>{joue=oui;try{localStorage.setItem('rgb-pc-anime',oui?'oui':'non')}catch(e){}};
function placer(){
 const l=scene.clientWidth;if(!l)return;
 const r=l>=900?[[0,1,2,3,4,5,6]]:l>=560?[[0,1,2],[3,4,5,6]]:[[2,1],[3,0,4],[5,6]],marge=l>=560?28:16;
 if(lignes!==''+r.length){lignes=''+r.length;for(const a of A){a.dx=a.dy=0;for(const p of a.p)p.dx=p.dy=0}}
 ech=Math.min(1,...r.map(q=>(l-marge*q.length)/q.reduce((s,k)=>s+A[k].l,0)));
 let y=28;
 for(const q of r){
  const haut=Math.max(...q.map(k=>A[k].h))*ech,air=(l-q.reduce((s,k)=>s+A[k].l*ech,0))/q.length;let x=air/2;
  for(const k of q){const a=A[k];a.x=x;a.y=y+(haut-a.h*ech)/2;a.nx=x+a.l*ech/2;a.ny=y+haut+16+NOM/2;a.max=Math.max(l<560?84:0,a.l*ech+air-4);x+=a.l*ech+air}
  y+=haut+16+NOM+12;
 }
 W=l;H=Math.round(y);scene.style.height=H+'px';
 const d=Math.min(2,devicePixelRatio||1);toile.width=W*d;toile.height=H*d;c.setTransform(d,0,0,d,0,0);
 lueur.width=Math.ceil(W/4);lueur.height=Math.ceil(H/4);
 poser();
}
const borne=(v,demi,max)=>Math.max(demi,Math.min(max-demi,v));
function poser(){
 for(const a of A){
  for(const p of a.p){p.cx=borne(a.x+p.x*ech+p.dx,p.l*ech/2,W);p.cy=borne(a.y+p.y*ech+p.dy,p.h*ech/2,H)}
  a.nom.style.maxWidth=a.max+'px';
  const x=borne(a.nx+a.dx,a.nom.offsetWidth/2,W),y=borne(a.ny+a.dy,a.nom.offsetHeight/2,H);
  a.nom.style.transform=`translate(${Math.round(x-a.nom.offsetWidth/2)}px,${Math.round(y-a.nom.offsetHeight/2)}px)`;
 }
 dessiner();
}

// ---- Dessin ----
const css=v=>`rgb(${v.map(Math.round)})`,diffuseur=v=>css([Math.max(v[0],44),Math.max(v[1],46),Math.max(v[2],49)]);
const boite=(g,x,y,l,h,r)=>{g.beginPath();g.roundRect(x,y,l,h,r)};
const rond=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7)};
function pales(x,y,r){
 c.strokeStyle='#33363a';c.lineWidth=Math.max(1.5,r*.07);c.lineCap='round';
 for(let i=0;i<7;i++){const a=i*2*Math.PI/7,q=(k,d)=>[x+r*k*Math.cos(a+d),y+r*k*Math.sin(a+d)];c.beginPath();c.moveTo(...q(.25,0));c.quadraticCurveTo(...q(.55,.15),...q(.68,.7));c.stroke()}
 c.lineCap='butt';c.fillStyle='#2f3235';rond(c,x,y,r*.24);c.fill();
}
// Corps d'une pièce, sans lumière
function corps(p){
 const x=p.cx,y=p.cy,u=ech,g=x-p.l*u/2,h=y-p.h*u/2,B=(a,b,l,k,r)=>{boite(c,g+a*u,h+b*u,l*u,k*u,r*u);c.fill()};
 c.fillStyle='#1f2123';
 if(p.r){rond(c,x,y,p.r*u);c.fill();if(p.g==='anneau')pales(x,y,p.r*u);else{c.fillStyle='#2f3235';rond(c,x,y,p.r*u*.62);c.fill()}}
 else if(p.g==='barrette')B(0,0,p.l,p.h,4);
 else if(p.g==='carte'){B(0,5,270,119,8);for(let i=0;i<3;i++){pales(g+(49+86*i)*u,h+66*u,39*u);if(i!==1){c.lineWidth=2*u;rond(c,g+(49+86*i)*u,h+66*u,34*u);c.stroke()}}}
 else if(p.g==='mere'){B(0,0,134,170,5);c.strokeStyle='#33363a';c.lineWidth=3*u;boite(c,g+38*u,h+28*u,40*u,40*u,3*u);c.stroke();c.fillStyle='#2f3235';B(47,37,22,22,2);for(let i=0;i<4;i++)B(92+8*i,16,4,62,0);for(const v of [92,118,144])B(12,v,74,7,2);B(94,98,28,40,3)}
 else if(p.g==='casque'){c.strokeStyle='#33363a';c.lineWidth=11*u;c.beginPath();c.ellipse(x,h+84*u,47*u,66*u,0,Math.PI,2*Math.PI);c.stroke();c.fillStyle='#2f3235';B(2,72,34,62,14);B(94,72,34,62,14)}
}
// Lumières d'une pièce : sert au dessin net et, en plus épais, à la lueur
function lumieres(g,p,k,gros){
 const x=p.cx,y=p.cy,u=ech,a=x-p.l*u/2,h=y-p.h*u/2,f=gros?css:diffuseur,arc=(cx,cy,r,e,v,i,n)=>{g.strokeStyle=f(v);g.lineWidth=e;g.beginPath();g.arc(cx,cy,r,(i/n-.25)*2*Math.PI,((i+1)/n-.25)*2*Math.PI+.015);g.stroke()};
 if(p.r)k.forEach((v,i)=>arc(x,y,p.r*u*.87,p.r*u*(gros?.3:.18),v,i,p.n));
 else if(p.g==='bande'||p.g==='barrette'){
  const debout=p.g==='barrette',l=debout?p.l*.4*u:p.l*u,H2=debout?p.h*.92*u:p.h*u,x0=x-l/2,y0=y-H2/2;
  g.save();boite(g,x0,y0,l,H2,4*u);g.clip();
  k.forEach((v,i)=>{g.fillStyle=f(v);debout?g.fillRect(x0,y0+H2*i/p.n,l,H2/p.n+.6):g.fillRect(x0+l*i/p.n,y0,l/p.n+.6,H2)});g.restore()}
 else if(p.g==='carte'){g.fillStyle=f(k[1]);boite(g,a+14*u,h,226*u,9*u,3*u);g.fill();g.fillStyle=f(k[2]);boite(g,a+246*u,h+u,14*u,8*u,2*u);g.fill();arc(a+135*u,h+66*u,34*u,(gros?11:7)*u,k[0],0,1)}
 else if(p.g==='mere'){g.fillStyle=f(k[0]);boite(g,a+130*u,h+84*u,8*u,76*u,3*u);g.fill()}
 else for(const d of [19,111])arc(a+d*u,h+103*u,9*u,(gros?10:6)*u,k[0],0,1);
}
const couleurs=p=>{const r=p.a.r,x=lire(r.c1),y=lire(r.c2),f=EFFETS[r.effet];return (r.effet==='vague'?p.tour:p.pos).map((q,i)=>f(x,y,q,p.debut+i,p.a.phase))};
// couleur qui éclaire la page : celle choisie, ou celle du moment pour l'arc-en-ciel et le cycle
const lumiere=()=>{const a=cibles()[0],r=a.r;return r.effet==='eteint'?[0,0,0]:COLORE(r.effet)?lire(r.c1):teinte(a.phase)};
function eclairer(){
 const l=[...A[0].p[2].tour.keys()].filter(i=>i%2===0),k=couleurs(A[0].p[2]),s=document.documentElement.style;
 s.setProperty('--lum',css(lumiere()));s.setProperty('--bande','linear-gradient(90deg,'+l.map(i=>css(k[i])).join()+')');
}
function dessiner(){
 version++;eclairer();if(!W||!visible)return;
 c.clearRect(0,0,W,H);lc.setTransform(.25,0,0,.25,0,0);lc.clearRect(0,0,W,H);
 const vues=[];
 for(const a of A)for(const p of a.p){const k=couleurs(p);vues.push([p,k]);lumieres(lc,p,k,true)}
 c.save();c.filter='blur(14px)';c.globalAlpha=.95;c.drawImage(lueur,0,0,W,H);c.restore();
 for(const [p,k] of vues){
  corps(p);lumieres(c,p,k,false);
  if(range||p.a===choisi){const m=5;c.strokeStyle=p.a===choisi?'#f4f4f2':'#5b5f65';c.lineWidth=p.a===choisi?2:1;p.r?rond(c,p.cx,p.cy,p.r*ech+m):boite(c,p.cx-p.l*ech/2-m,p.cy-p.h*ech/2-m,p.l*ech+2*m,p.h*ech+2*m,6);c.stroke()}
 }
}
let avant=0,attente=0;
function boucle(t){
 attente=0;if(!joue)return;
 if(t-avant>=30){const dt=Math.min(.1,(t-avant)/1000);avant=t;for(const a of A)a.phase+=dt*tours(a.r.vitesse);dessiner()}
 lancer();
}
const lancer=()=>{if(!attente&&joue)attente=requestAnimationFrame(boucle)};

// ---- Commandes ----
const cibles=()=>choisi?[choisi]:A,pousse=(b,oui)=>b.setAttribute('aria-pressed',oui),bascule=(b,oui)=>{b.children[0].hidden=oui;b.children[1].hidden=!oui};
const pastilles=PALETTE.map(h=>{const b=document.createElement('button');b.style.background=h;b.setAttribute('aria-label',h);b.onclick=()=>couleur(h);$('#pastilles').append(b);return b});
function montrer(){
 const r=cibles()[0].r;
 pousse($('#tout'),!choisi);for(const a of A)pousse(a.nom,a===choisi);
 for(const b of $('#effets').children)pousse(b,b.dataset.e===r.effet);
 pastilles.forEach((b,i)=>pousse(b,COLORE(r.effet)&&PALETTE[i]===r.c1));
 $('#c1').value=r.c1;$('#c2').value=r.c2;$('#deux').hidden=r.effet!=='degrade';$('#vitesse').value=r.vitesse;$('#vitesse').disabled=!ANIME(r.effet);
 bascule($('#jouer'),joue);$('#jouer').classList.toggle('arret',!joue);bascule($('#ranger'),range);scene.classList.toggle('range',range);
 dessiner();lancer();
}
const choisir=a=>{choisi=a;montrer()};
const changer=f=>{for(const a of cibles()){f(a.r);if(!choisi)a.phase=A[0].phase}montrer()};
const couleur=h=>changer(r=>{r.c1=h;if(!COLORE(r.effet))r.effet='fixe'});
$('#tout').onclick=()=>choisir(null);
$('#effets').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(ANIME(b.dataset.e))animer(true);changer(r=>r.effet=b.dataset.e)};
$('#c1').oninput=e=>couleur(e.target.value);$('#c2').oninput=e=>changer(r=>r.c2=e.target.value);$('#vitesse').oninput=e=>changer(r=>r.vitesse=+e.target.value);
$('#jouer').onclick=()=>{animer(!joue);montrer()};$('#ranger').onclick=()=>{range=!range;montrer()};

const sous=e=>{const r=toile.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;return A.flatMap(a=>a.p).findLast(p=>Math.abs(x-p.cx)<p.l*ech/2+4&&Math.abs(y-p.cy)<p.h*ech/2+8)};
toile.onclick=e=>{const p=sous(e);if(p&&!range)choisir(p.a)};
const attraper=(e,a,p)=>{if(!range||e.button)return;choisir(a);pris={x:e.clientX,y:e.clientY,q:p?[p]:[a,...a.p]};pris.d=pris.q.map(o=>[o.dx,o.dy]);e.currentTarget.setPointerCapture(e.pointerId)};
const bouger=(dx,dy)=>{pris.q.forEach((o,i)=>{o.dx=pris.d[i][0]+dx;o.dy=pris.d[i][1]+dy});poser()};
// Au lâcher, garde la place réellement atteinte si le bord a retenu la pièce
const lacher=()=>{if(!pris)return;pris=null;for(const a of A)for(const p of a.p){p.dx=p.cx-a.x-p.x*ech;p.dy=p.cy-a.y-p.y*ech}};
toile.onpointerdown=e=>{const p=sous(e);if(p)attraper(e,p.a,p)};
for(const a of A){
 a.nom.onclick=()=>choisir(a);a.nom.onpointerdown=e=>attraper(e,a);
 a.nom.onkeydown=e=>{const d={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];if(!range||!d)return;e.preventDefault();choisir(a);pris={q:[a,...a.p]};pris.d=pris.q.map(o=>[o.dx,o.dy]);bouger(...d);lacher()};
}
for(const z of [toile,...noms]){z.onpointermove=e=>{if(pris)bouger(e.clientX-pris.x,e.clientY-pris.y)};z.onpointerup=z.onpointercancel=lacher}

new ResizeObserver(()=>document.documentElement.style.setProperty('--pied',$('#console').offsetHeight+'px')).observe($('#console'));
new ResizeObserver(()=>{if(scene.clientWidth!==W)placer()}).observe(scene);
new IntersectionObserver(l=>{visible=l[0].isIntersecting;if(visible)dessiner()}).observe(scene);
$('#langue').addEventListener('change',poser);
// ce que la scène 3D lit et commande (rgb-pc-3d.js)
window.RGB={A,couleurs,lumiere,choisir,choisi:()=>choisi,joue:()=>joue,version:()=>version};
placer();montrer();document.fonts.ready.then(poser);
})();
