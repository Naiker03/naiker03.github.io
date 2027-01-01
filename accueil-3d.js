// Accueil : 8 227 cubes, un par base de la carte Top Force. Ils écrivent le nom, puis se rassemblent en chaque projet.
import {THREE,V,scene,camera,etat,lancer,entre,decaler,mix} from './fond3d.js';

const carte=new Uint16Array(await (await fetch('3d/carte.bin')).arrayBuffer()),N=carte.length/2;
await document.fonts.load('900 expanded 100px Archivo').catch(()=>{});
let g=7;const alea=()=>{g=Math.imul(g^g>>>15,1|g)+0x6D2B79F5|0;let t=Math.imul(g^g>>>7,61|g);return((t^t>>>14)>>>0)/4294967296};
const teinte=new THREE.Color(),lin=(h,f=1)=>{teinte.set(h);return[teinte.r*f,teinte.g*f,teinte.b*f]};

// ---- Fabriques : une forme rend une liste de cubes [x, y, z, r, v, b, arc-en-ciel] pour un pas donné ----
/** Un dessin à plat, découpé en cubes. f peint sur un canvas de l x h unités, centré ; couches = épaisseur. */
function plaque(pas,l,h,f,{couches=2,x=0,y=0,z=0,force=1,relief}={}){
 const c=document.createElement('canvas'),W=c.width=Math.round(l/pas),H=c.height=Math.round(h/pas),o=c.getContext('2d',{willReadFrequently:true});
 o.setTransform(W/l,0,0,-H/h,W/2,H/2);f(o);const d=o.getImageData(0,0,W,H).data,r=[];
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=(j*W+i)*4;if(d[k+3]<128)continue;teinte.setRGB(d[k]/255,d[k+1]/255,d[k+2]/255,THREE.SRGBColorSpace);
  const px=(i+.5)*l/W-l/2,py=h/2-(j+.5)*h/H;for(let n=0;n<couches;n++){const s=(n===0?1:.6)*force;r.push([px+x,py+y,z-n*pas+(relief?relief(px,py):0),teinte.r*s,teinte.g*s,teinte.b*s,0])}}
 return r;
}
const texte=(o,t,x,y,taille,police='900 expanded')=>{o.save();o.translate(x,y);o.scale(1,-1);o.font=`${police} ${taille}px Archivo, sans-serif`;o.textAlign='center';o.textBaseline='alphabetic';o.fillText(t,0,0);o.restore()};
const arrondi=(o,x,y,l,h,r,c)=>{o.fillStyle=c;o.beginPath();o.roundRect(x,y,l,h,r);o.fill()},rond=(o,x,y,r,c)=>{o.fillStyle=c;o.beginPath();o.arc(x,y,r,0,7);o.fill()};

/** Un volume, découpé en cubes : f(x, y, z) rend une couleur [r, v, b] ou rien. Seule la surface est gardée. */
function solide(pas,[l,h,p],f,[X=0,Y=0,Z=0]=[]){
 const a=Math.ceil(l/pas/2),b=Math.ceil(h/pas/2),c=Math.ceil(p/pas/2),r=[],g=(i,j,k)=>f(i*pas,j*pas,k*pas);
 for(let i=-a;i<=a;i++)for(let j=-b;j<=b;j++)for(let k=-c;k<=c;k++){const q=g(i,j,k);if(q&&!(g(i+1,j,k)&&g(i-1,j,k)&&g(i,j+1,k)&&g(i,j-1,k)&&g(i,j,k+1)&&g(i,j,k-1)))r.push([i*pas+X,j*pas+Y,k*pas+Z,...q,0])}
 return r;
}

const formes=[
 // 0. Le nom
 pas=>plaque(pas,11,2.8,o=>{o.fillStyle='#ffc72e';o.font='900 expanded 2.62px Archivo, sans-serif';const w=o.measureText('NaikeR').width;texte(o,'NaikeR',0,-.98,2.62*Math.min(1.05,10.7/w))},{couches:7,z:pas*3,force:1.55}),
 // 1. Navgames : une manette sort de la fenêtre du navigateur
 pas=>[...plaque(pas,9.4,6,o=>{arrondi(o,-4.7,-3,9.4,6,.35,'#3d5bd9');o.globalCompositeOperation='destination-out';o.fillRect(-4.4,-2.7,8.8,4.5);o.globalCompositeOperation='source-over';
   for(const [i,c] of ['#ff5f57','#ffc72e','#3ddc84'].entries())rond(o,-4.15+i*.5,2.4,.17,c);arrondi(o,-2.6,2.12,6.7,.56,.28,'#dfe6ff')},{couches:3,z:-.6}),
  ...plaque(pas,7,4.6,o=>{o.fillStyle='#f4f6ff';o.beginPath();o.moveTo(-1.9,1.35);o.lineTo(1.9,1.35);o.bezierCurveTo(3.1,1.35,3.3,-.2,3.35,-1.3);o.bezierCurveTo(3.35,-2.3,2.3,-2.2,1.8,-1.2);o.quadraticCurveTo(1.5,-.75,1,-.75);o.lineTo(-1,-.75);o.quadraticCurveTo(-1.5,-.75,-1.8,-1.2);o.bezierCurveTo(-2.3,-2.2,-3.35,-2.3,-3.35,-1.3);o.bezierCurveTo(-3.3,-.2,-3.1,1.35,-1.9,1.35);o.fill()},{couches:5,z:1.1,relief:(x,y)=>-.09*x*x+(y<-.8?.25:0)}),
  ...plaque(pas,7,4.6,o=>{o.fillStyle='#1a2140';o.fillRect(-2.3,.22,1.2,.4);o.fillRect(-1.9,-.18,.4,1.2);rond(o,-.8,-.25,.36,'#1a2140');rond(o,.8,-.25,.36,'#1a2140');for(const [x,y,c] of [[1.7,.85,'#ffc72e'],[1.7,0,'#3ddc84'],[1.28,.42,'#3d7bff'],[2.12,.42,'#ff4d5e']])rond(o,x,y,.21,c)},{couches:2,z:1.1+pas*2,force:1.5,relief:x=>-.09*x*x})],
 // 2. Dolmuş Express : le minibus, ses bagages et ses phares
 pas=>{const bleu=lin('#1f6fe0'),blanc=lin('#f3efe4'),vitre=lin('#14233c'),noir=lin('#15161a'),jaune=lin('#ffc928',1.5);
  const roues=[[-1.75,-1.5],[1.75,-1.5]];
  return[...solide(pas,[7.4,4.2,3.2],(x,y,z)=>{
    const pente=y>.1?(y-.1)*.62:0,av=3.15-pente,ar=-3.2+(y>1.2?(y-1.2)*.3:0),cote=1.38-(y>.1?(y-.1)*.12:0);
    if(x>av||x<ar||Math.abs(z)>cote||y>1.62||y<-1.45)return;
    for(const [rx,ry] of roues)if(Math.hypot(x-rx,y-ry)<.78&&Math.abs(z)>.85)return;
    const flanc=Math.abs(z)>cote-pas*1.2;
    if(x>av-pas*1.6&&y>.2&&y<1.4&&Math.abs(z)<1.12)return vitre;
    if(flanc&&y>.28&&y<1.2&&x>-2.95&&x<2.45&&((x+3)%1.1)>.16)return vitre;
    if(x>av-pas*1.6&&y>-.95&&y<-.5&&Math.abs(z)>.8)return[3,2.6,1.7];
    if(x<ar+pas*1.6&&y>-.95&&y<-.45&&Math.abs(z)>.95)return[2.6,.12,.08];
    if(y<-1.15)return noir;
    return y>-.35&&y<-.05||y>1.42?blanc:bleu}),
   ...roues.flatMap(([rx,ry])=>[-1.12,1.12].flatMap(rz=>solide(pas,[1.4,1.4,.5],(x,y,z)=>{const d=Math.hypot(x,y);return d<.64&&Math.abs(z)<.22?(d<.27?blanc:noir):null},[rx,ry,rz]))),
   ...solide(pas,[1.2,.6,1.1],(x,y,z)=>Math.abs(x)<.55&&Math.abs(y)<.26&&Math.abs(z)<.5?lin('#c65b2a'):null,[-1.5,1.92,-.3]),
   ...solide(pas,[1,.8,1],(x,y,z)=>Math.abs(x)<.42&&Math.abs(y)<.34&&Math.abs(z)<.42?lin('#2f9a4c'):null,[-.4,2,.35]),
   ...solide(pas,[.5,.5,1.6],(x,y,z)=>Math.abs(x)<.12&&Math.abs(y)<.2&&Math.abs(z)<.72?jaune:null,[1.5,1.9,0])]},
 // 3. Le Dernier Phare : la tour, son île et ses deux faisceaux
 pas=>{const r=[],rouge=lin('#d8402f'),blanc=lin('#f6efe0'),lampe=[3.4,2.9,1.5];
  r.push(...solide(pas,[5.2,1.7,3.8],(x,y,z)=>{const d=Math.hypot(x/2.5,z/1.8)+Math.sin(x*3+z*2)*.05,h=.75-d*d*.75;return y<h&&y>-.75+d*.35&&d<1?(y>h-.28?lin('#4f8a3a'):lin('#54486b')):null},[0,-2.75,0]));
  r.push(...solide(pas,[2.4,4,2.4],(x,y,z)=>{const R=.92-(y+1.9)*.1;return Math.hypot(x,z)<R&&Math.abs(y)<1.85?(Math.floor((y+1.85)/.74)%2?blanc:rouge):null},[0,-.35,0]));
  r.push(...solide(pas,[2.2,.3,2.2],(x,y,z)=>Math.hypot(x,z)<.86&&Math.abs(y)<.11?lin('#2b2430'):null,[0,1.6,0]));
  r.push(...solide(pas,[1.2,.9,1.2],(x,y,z)=>Math.hypot(x,z)<.44&&Math.abs(y)<.4?lampe:null,[0,2.1,0]));
  r.push(...solide(pas,[1.6,.9,1.6],(x,y,z)=>Math.hypot(x,z)<.68*(.5-y)&&Math.abs(y)<.42?rouge:null,[0,2.95,0]));
  r.push(...solide(pas,[1.2,1.1,1],(x,y,z)=>Math.abs(z)<.36&&Math.abs(x)<.44&&y>-.4&&y<.42-Math.max(0,Math.abs(x)*.9)?(y>.12?lin('#c9502f'):blanc):null,[1.45,-1.72,.5]));
  for(const s of [-1,1])for(let i=0;i<Math.round(46/pas);i++){const u=Math.sqrt(alea()),x=.6+u*4.6,e=.14+u*.95,a=alea()*6.2832,q=Math.sqrt(alea())*e,f=(1-u*.78)*1.25;r.push([s*x,2.1+s*x*.09+Math.sin(a)*q,Math.cos(a)*q,.62*f,1.05*f,.74*f,0])}
  return r},
 // 4. Okey Dokey : quatre tuiles en éventail
 pas=>[['11','#1f5fd0'],['12','#d98a06'],['13','#d5291f'],['','#d5291f']].flatMap(([n,c],i)=>{const a=(1.5-i)*.27,x=(i-1.5)*1.85,y=-.32*(i-1.5)**2;
  return plaque(pas,4.4,5.4,o=>{o.rotate(a);arrondi(o,-1.25,-1.75,2.5,3.5,.32,'#f7efd9');o.fillStyle=c;if(n){texte(o,n,0,-.1,1.62);o.strokeStyle=c;o.lineWidth=.17;o.beginPath();o.arc(0,-.95,.3,0,7);o.stroke()}
   else{o.beginPath();for(let k=0;k<10;k++){const q=k*Math.PI/5+Math.PI/2,R=k%2?.36:.88;o.lineTo(Math.cos(q)*R,Math.sin(q)*R)}o.fill()}},{couches:4,x,y,z:i*.42-.6})}),
 // 5. Klaxon : un feu tricolore passe au vert, trois voitures attendent à son pied
 pas=>{const noir=lin('#1b2540'),blanc=lin('#eef2f6'),route=lin('#39405a'),trottoir=lin('#8d94a8'),vitre=lin('#0e1830'),feux=[[1.5,[1.1,.07,.05]],[0,[1,.5,.04]],[-1.5,[.35,3.2,1.1]]];
  const auto=(x0,z0,c)=>solide(pas,[2.3,1.1,1.15],(x,y,z)=>{const b=y<.02,l=b?1.08:.62-Math.max(0,y-.1)*.3;if(Math.abs(x+(b?0:.1))>l||Math.abs(z)>(b?.5:.43)||y>.46||y<-.42)return;for(const r of[-.66,.66])if(Math.hypot(x-r,y+.36)<.25&&Math.abs(z)>.28)return lin('#0c0e14');if(b&&x>1.08-pas*1.5&&Math.abs(z)>.22)return[3,2.6,1.7];return !b&&y<.34?vitre:lin(c)},[x0,-2.35,z0]);
  return[...solide(pas,[2.5,4.9,1.3],(x,y,z)=>{const q=Math.hypot(Math.max(0,Math.abs(x)-.65),Math.max(0,Math.abs(y)-1.85));if(q>.5||Math.abs(z)>.5)return;if(z>.5-pas*1.3)for(const[h,c]of feux)if(Math.hypot(x,y-h)<.58)return c;return z>.5-pas*1.3&&q>.5-pas*1.3?blanc:noir},[-1.9,1.05,-.5]),
   ...feux.flatMap(([h])=>solide(pas,[1.6,1.6,.5],(x,y,z)=>{const d=Math.hypot(x,y);return d>.6&&d<.6+pas*1.5&&y>.3&&Math.abs(z)<.16?noir:null},[-1.9,1.05+h,.12])),
   ...solide(pas,[.5,1.8,.5],(x,y,z)=>Math.hypot(x,z)<.17&&Math.abs(y)<.8?blanc:null,[-1.9,-2.1,-.5]),
   ...solide(pas,[8.4,.5,4.6],(x,y,z)=>{if(Math.abs(y)>.14||Math.abs(x)>4.1||Math.abs(z)>2.2)return;if(z<-.05)return y>-.02?trottoir:route;return y>.14-pas*1.2&&(Math.abs(z-1.1)<.06&&((x+9)%1)>.45||Math.abs(x+.55)<.14)?blanc:route},[0,-2.95,0]),
   ...auto(-2,.5,'#e8452f'),...auto(1.3,1.65,'#ffc128'),...auto(3.1,.5,'#2f7fe8')]},
 // 6. RGB PC : un ventilateur et sa couronne de LED
 pas=>{const r=plaque(pas,6.4,6.4,o=>{arrondi(o,-3.2,-3.2,6.4,6.4,.6,'#4a4e57');o.globalCompositeOperation='destination-out';rond(o,0,0,2.92,'#000');o.globalCompositeOperation='source-over';for(const x of [-1,1])for(const y of [-1,1])rond(o,x*2.75,y*2.75,.2,'#15161a')},{couches:5,z:.3});
  const c=Math.ceil(2.9/pas);for(let i=-c;i<=c;i++)for(let j=-c;j<=c;j++){const x=i*pas,y=j*pas,d=Math.hypot(x,y),a=Math.atan2(y,x),t=((a/6.2832+1)%1);
   if(d>2.42&&d<2.86)for(let n=0;n<3;n++)r.push([x,y,.42-n*pas,1,1,1,1+t]);
   else if(d<.72)for(let n=0;n<3;n++)r.push([x,y,.45-n*pas,.09,.095,.11,0]);
   else if(d<2.3){const q=((a/6.2832*7+d*.42)%1+1)%1;if(q<.68)for(let n=0;n<2;n++)r.push([x,y,.28-q*.75-n*pas,.2,.21,.24,0])}}
  return r},
 // 7. Wake the Hive : des alvéoles, des indices et des abeilles
 pas=>{const r=[],R=1.02,hexa=(o,c,k=.94)=>{o.fillStyle=c;o.beginPath();for(let i=0;i<6;i++)o.lineTo(Math.cos(i*Math.PI/3)*R*k,Math.sin(i*Math.PI/3)*R*k);o.fill()};
  const cases=[];for(let q=-3;q<=3;q++)for(let s=-2;s<=2;s++){const y=(s+(q&1?.5:0))*R*1.732;if(Math.abs(q)*.95+Math.abs(y)*.72<3.9)cases.push([q*R*1.5,y])}
  const quoi=['m','2','a','m','m','a','3','m','1','m','a','m','m','2','a','m','4','m','a','m','m','1','m','a','m'];
  cases.forEach(([x,y],i)=>{const k=quoi[i%quoi.length];
   if(k==='m')r.push(...plaque(pas,2.1,2.1,o=>{hexa(o,'#b96d08');hexa(o,'#f4a21a',.78)},{couches:3,x,y,z:.25+alea()*.35}));
   else if(k==='a'){r.push(...plaque(pas,2.1,2.1,o=>hexa(o,'#6b2f86'),{couches:2,x,y,z:0}),...plaque(pas,2.1,2.1,o=>{o.fillStyle='#e9f6ff';for(const s of [-1,1]){o.beginPath();o.ellipse(s*.22-.05,.52,.2,.34,-s*.4,0,7);o.fill()}},{couches:1,x,y,z:.42}),...plaque(pas,2.1,2.1,o=>{o.save();o.beginPath();o.ellipse(0,-.08,.62,.42,0,0,7);o.clip();o.fillStyle='#ffc72e';o.fillRect(-1,-1,2,2);o.fillStyle='#1b1014';for(const s of [-.42,-.05])o.fillRect(s,-1,.17,2);o.restore();rond(o,.4,.02,.07,'#1b1014')},{couches:4,x,y,z:.62,force:1.25}))}
   else r.push(...plaque(pas,2.1,2.1,o=>{hexa(o,'#fff1cc');o.fillStyle='#3b1530';texte(o,k,0,-.4,1.15)},{couches:2,x,y,z:0}))});
  return r},
 // 8. Lector Film : une pellicule autour du bouton lecture
 pas=>{const r=plaque(pas,4,4,o=>{o.fillStyle='#ff8a00';o.strokeStyle='#ff8a00';o.lineWidth=.4;o.lineJoin='round';o.beginPath();o.moveTo(-.95,1.2);o.lineTo(1.35,0);o.lineTo(-.95,-1.2);o.closePath();o.fill();o.stroke()},{couches:6,z:pas*3,force:1.35});
  const R=3.35,tours=2,L=2*Math.PI*R*tours,n=Math.round(L/pas),m=Math.round(1.3/pas);
  for(let i=0;i<n;i++){const s=i*pas,a=s/R+Math.PI,y0=(i/n-.5)*6.3;for(let j=0;j<m;j++){const v=(j+.5)/m,bord=v<.2||v>.8,trou=bord&&(s%.44)<.2&&(v>.06&&v<.15||v>.85&&v<.94);if(trou)continue;
   const u=(s%1.75)/1.75;let c;if(bord||u<.07)c=[.035,.035,.045];else{const w=(v-.2)/.6,so=Math.hypot((u-.42)*1.75,(w-.5)*.9);c=so<.2?lin('#ffe2a8',1.6):w<.38?lin('#38265e'):lin(w<.62?'#ff7a3c':w<.82?'#d0497a':'#6a3a94')}
   r.push([Math.sin(a)*R,y0+(v-.5)*1.3,Math.cos(a)*R,...c,0])}}
  return r},
 // 9. Carte Top Force : chaque cube est une vraie base, plus haute là où elles se serrent
 null,
 // 10. FPS zombies : ils arrivent
 pas=>{const r=[],os=[[0,2.3,.1,0,2.55,.16,.36,1],[0,2.62,.17,0,2.62,.17,.42,1],[0,1.55,.02,0,1.2,0,.55,1],[0,1.9,.04,0,1.9,.04,.5,1],[0,.55,0,0,.35,0,.42,2],
   [-.68,1.85,.05,-.78,1.7,.95,.19,1],[-.78,1.7,.95,-.62,1.82,1.85,.16,2],[.68,1.85,.05,.85,1.45,.9,.19,1],[.85,1.45,.9,.68,1.4,1.75,.16,2],
   [-.27,.2,0,-.36,-1.15,.6,.27,1],[-.36,-1.15,.6,-.36,-2.5,.3,.21,2],[-.36,-2.62,.35,-.36,-2.66,.75,.17,1],[.27,.2,0,.36,-1.2,-.1,.27,1],[.36,-1.2,-.1,.38,-2.35,-.9,.21,2],[.38,-2.55,-.85,.38,-2.62,-.5,.17,1]];
  const un=(e,x0,z0,yaw,lum)=>{const q=pas/e,c=Math.cos(yaw),s=Math.sin(yaw);for(let x=-1.2;x<1.2;x+=q)for(let y=-2.9;y<3.1;y+=q)for(let z=-1.2;z<2.1;z+=q){let d=9,m=0;
    for(const [ax,ay,az,bx,by,bz,ra,k] of os){const ux=bx-ax,uy=by-ay,uz=bz-az,l=ux*ux+uy*uy+uz*uz,t=l?Math.max(0,Math.min(1,((x-ax)*ux+(y-ay)*uy+(z-az)*uz)/l)):0,w=Math.hypot(x-ax-ux*t,y-ay-uy*t,z-az-uz*t)-ra;if(w<d){d=w;m=k}}
    if(d>0||d<-q*1.25)continue;let k=m===1?[.2*lum,.52*lum,.09*lum]:[.09*lum,.13*lum,.08*lum];
    if(z>.3&&y>2.55&&y<2.75&&Math.abs(Math.abs(x)-.16)<.1)k=[3*lum,.5*lum,.06];
    const X=x*e,Z=z*e;r.push([X*c+Z*s+x0,y*e-(1-e)*2.9,Z*c-X*s+z0,...k,0])}};
  un(1,0,.9,.12,1);un(.82,-2.75,-1.2,.35,.6);un(.8,2.8,-1.6,-.3,.6);un(.66,-1.45,-3.6,.1,.32);un(.64,1.6,-3.9,-.1,.32);return r}
];
const melange=l=>{for(let i=l.length-1;i>0;i--){const j=alea()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l};
/** Cherche le plus petit pas qui tient dans N cubes ; les rares cubes en trop se posent sur d'autres. */
function remplir(f){let a=.045,b=.3;for(let i=0;i<7;i++){const m=(a+b)/2;g=11;f(m).length>N?a=m:b=m}g=11;const l=melange(f(b));const n=l.length;while(l.length<N)l.push([...l[l.length%n]]);return{l,pas:b}}
function base(){
 const E=8.6,cle=(x,y)=>(x/14|0)*100+(y/14|0),d=new Map(),l=[];for(let i=0;i<N;i++){const k=cle(carte[i*2],carte[i*2+1]);d.set(k,(d.get(k)||0)+1)}
 for(let i=0;i<N;i++){const x=carte[i*2],y=carte[i*2+1],n=Math.min(1,(d.get(cle(x,y))||1)/26);l.push([(x/1000-.5)*E,(y/1000-.5)*E,n*n*1.5,...lin('#0f7fd6').map((v,j)=>mix(v,[.25,1.5,1.25][j],n*n)),0])}
 return{l:melange(l),pas:.082};
}
const jeux=formes.map(f=>{const {l,pas}=f?remplir(f):base();
 // chaque cube garde à peu près sa place d'une forme à l'autre : le vol reste lisible
 const o=l.map(c=>[c[0]*.8+c[1]*.35+alea()*2.4,c]).sort((a,b)=>a[0]-b[0]),P=new Float32Array(N*4),C=new Float32Array(N*4);
 o.forEach(([,c],i)=>{P.set([c[0],c[1],c[2],pas*.9],i*4);C.set([c[3],c[4],c[5],c[6]],i*4)});return{p:new THREE.InstancedBufferAttribute(P,4),c:new THREE.InstancedBufferAttribute(C,4)}});

// ---- Le nuage de cubes ----
const cube=new THREE.BoxGeometry(1,1,1),geo=new THREE.InstancedBufferGeometry();geo.index=cube.index;geo.setAttribute('position',cube.attributes.position);geo.setAttribute('normal',cube.attributes.normal);geo.instanceCount=N;
{const h=new Float32Array(N*3);for(let i=0;i<h.length;i++)h[i]=alea();geo.setAttribute('h',new THREE.InstancedBufferAttribute(h,3))}
const u={k:{value:0},temps:{value:0},lum:{value:new THREE.Color()},ro:{value:V()},rd:{value:V(0,0,-1)},pousse:{value:0},oeil:{value:V()}};
const nuage=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:u,vertexShader:`
 attribute vec4 pa,pb,ca,cb;attribute vec3 h;uniform float k,temps,pousse;uniform vec3 ro,rd;varying vec3 vN,vP;varying vec4 vC;varying float vVol;
 mat3 tourne(vec3 a,float t){float c=cos(t),s=sin(t),d=1.-c;return mat3(d*a.x*a.x+c,d*a.x*a.y+a.z*s,d*a.x*a.z-a.y*s,d*a.x*a.y-a.z*s,d*a.y*a.y+c,d*a.y*a.z+a.x*s,d*a.x*a.z+a.y*s,d*a.y*a.z-a.x*s,d*a.z*a.z+c);}
 void main(){
  float d=h.x*.42,t=smoothstep(d,d+.58,k),vol=sin(t*3.14159);vec3 c=mix(pa.xyz,pb.xyz,t);
  float a=vol*(1.1+h.y*1.6);c.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*c.xz;c+=(h-.5)*vol*vec3(3.4,3.2,4.6);
  // la souris écarte les cubes proches de son rayon
  vec3 v=c-ro;vec3 w=v-rd*dot(v,rd);float e=length(w),f=pousse*exp(-e*e*2.2);c+=(w/max(e,.05)*.75+(h-.5)*1.1-rd*.7)*f;
  mat3 m=tourne(normalize(h-.5+.001),vol*7.*(h.z+.3)+f*3.);
  vec4 p=modelMatrix*vec4(c+m*position*mix(pa.w,pb.w,t),1.);vP=p.xyz;vN=mat3(modelMatrix)*(m*normal);vC=mix(ca,cb,step(.5,t));vVol=vol;gl_Position=projectionMatrix*viewMatrix*p;
 }`,fragmentShader:`
 uniform float temps;uniform vec3 lum,oeil;varying vec3 vN,vP;varying vec4 vC;varying float vVol;
 vec3 arc(float t){return pow(clamp(abs(mod(t*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.),vec3(1.6));}
 void main(){
  vec3 n=normalize(vN),v=normalize(oeil-vP),c=vC.rgb;float led=step(.9,vC.a);if(led>.5)c=arc(fract(vC.a-temps*.16));
  float cle=max(dot(n,normalize(vec3(-.45,.75,.62))),0.),r=pow(1.-max(dot(n,v),0.),3.),s=pow(max(dot(reflect(-v,n),normalize(vec3(-.45,.75,.62))),0.),24.);
  vec3 o=c*(.16+1.05*cle)+c*lum*.55*max(dot(n,normalize(vec3(.8,-.3,.35))),0.)+lum*r*.16+vec3(1.)*s*.18;
  o=mix(o,c*1.7,led);o+=lum*vVol*.22;gl_FragColor=vec4(o*smoothstep(-13.,1.5,vP.z),1.);
 }`}));nuage.frustumCulled=false;scene.add(nuage);
const degrade=()=>{const c=document.createElement('canvas');c.width=c.height=256;const o=c.getContext('2d'),d=o.createRadialGradient(128,128,0,128,128,128);for(let i=0;i<=10;i++){const v=Math.round(255*(1-i/10)**2);d.addColorStop(i/10,`rgb(${v},${v},${v})`)}o.fillStyle=d;o.fillRect(0,0,256,256);return new THREE.CanvasTexture(c)};
const halo=new THREE.Mesh(new THREE.PlaneGeometry(44,30),new THREE.MeshBasicMaterial({map:degrade(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));halo.position.z=-12;halo.renderOrder=-1;scene.add(halo);

// ---- Une pose par projet : lumière, angle, taille et côté laissé au texte ----
const LUM=['#ffb21e','#3d6bff','#ff5fa8','#1fc4b8','#17a86a','#ff5436','#b04dff','#ff9d0a','#ff6a00','#12c8b4','#6fdc2e'].map(c=>new THREE.Color(c));
const lacet=[-.26,-.42,.62,-.2,.3,-.42,.5,-.22,.12,-.5,-.3],tangage=[.16,.12,.16,.08,.04,.2,.05,-.12,.1,-.98,.08],dist=[15.3,23,18,18.5,18,18.5,17.5,21,19.5,20,16.5],cote=[0,.21,-.21,.2,-.21,.21,-.21,.2,-.21,.21,-.21],large=[11.6,10,8.2,10.8,8.6,9,7.2,11.8,8,10.4,8];
const rayon=new THREE.Raycaster(),inv=new THREE.Matrix4(),c1=new THREE.Color();let paire=-1;
function image(){
 const p=etat.p,i=Math.min(jeux.length-2,Math.floor(p)),t=etat.temps;
 if(i!==paire){paire=i;geo.setAttribute('pa',jeux[i].p);geo.setAttribute('pb',jeux[i+1].p);geo.setAttribute('ca',jeux[i].c);geo.setAttribute('cb',jeux[i+1].c)}
 u.k.value=p-i;u.temps.value=t;etat.lum.copy(LUM[i]).lerp(LUM[i+1],p-i);
 if(Math.round(p)===6){c1.setHSL((.76+t*.16)%1,1,.68);etat.lum.lerp(c1,1-Math.min(1,Math.abs(p-6)*2))}
 u.lum.value.copy(etat.lum);
 nuage.rotation.set(entre(tangage,p)+Math.sin(t*.4)*.03,entre(lacet,p)+Math.sin(t*.33)*.14+etat.tour,0,'XYZ');
 if(etat.p>8.5&&etat.p<9.5){const a=nuage.rotation.y;nuage.rotation.set(nuage.rotation.x,0,0);nuage.rotateZ(a)}
 const demi=Math.tan(Math.PI/12),asp=etat.L/etat.H,d=etat.etroit?entre(large,p)/(2*demi*Math.min(asp*.94,.8)):Math.max(entre(dist,p),entre(large,p)/(2*demi*asp*(p<.5?.86:.56)));
 camera.position.set(0,0,d);camera.lookAt(0,0,0);camera.updateMatrixWorld();decaler(etat.etroit?0:entre(cote,p),etat.etroit?mix(-.06,-.24,Math.min(1,p)):-.035);
 u.oeil.value.copy(camera.position);
 nuage.updateMatrixWorld();const la=Math.abs(etat.pointeur.x)<=1;u.pousse.value=la?1:0;
 if(la){rayon.setFromCamera(etat.pointeur,camera);inv.copy(nuage.matrixWorld).invert();u.ro.value.copy(rayon.ray.origin).applyMatrix4(inv);u.rd.value.copy(rayon.ray.direction).transformDirection(inv)}
 const f=mix(.4,1,Math.min(1,p));scene.background.copy(etat.lum).multiplyScalar(.016*f);scene.background.r+=.0022;scene.background.g+=.0022;scene.background.b+=.003;halo.material.color.copy(etat.lum).multiplyScalar(.2*f);
}
lancer({image,bloom:[.4,.55,.95]});
