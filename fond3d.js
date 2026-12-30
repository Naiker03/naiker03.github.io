// Moteur 3D commun à l'accueil et à la page équipe : une image fixe derrière la page, qui suit le défilement.
// Rien n'est dessiné quand rien ne bouge ; la qualité baisse toute seule si l'affichage est lent.
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

export {THREE};
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),$=s=>document.querySelector(s);
export const mix=(a,b,k)=>a+(b-a)*k,borne=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),doux=x=>{x=borne(x);return x*x*(3-2*x)};
/** Valeur d'une liste à une position décimale : liste[1.5] est à mi-chemin entre 1 et 2. */
export const entre=(l,p)=>{const i=Math.min(l.length-1,Math.floor(p)),j=Math.min(l.length-1,i+1);return mix(l[i],l[j],p-i)};

export const toile=$('#fond3d'),scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,1,.5,220);
export const renderer=new THREE.WebGLRenderer({canvas:toile,antialias:false,powerPreference:'default'});
renderer.toneMapping=THREE.NeutralToneMapping;scene.background=new THREE.Color(0);
/** Ce que la page regarde : taille, position dans les projets (0 = haut de page), rotation à la souris. */
export const etat={L:0,H:0,etroit:false,p:0,tour:0,temps:0,joue:false,sale:true,pointeur:new THREE.Vector2(9,9),lum:new THREE.Color(1,.6,.1)};

const garde=(()=>{try{return localStorage.getItem('portfolio-anime')}catch(e){return null}})();
etat.joue=garde?garde==='oui':!matchMedia('(prefers-reduced-motion:reduce)').matches;

const vues=[...document.querySelectorAll('[data-vue]')],liens=[...document.querySelectorAll('#index a')],barre=$('#index');
/** Où en est la page : 0 en haut, puis 1 quand le premier projet est arrivé, etc. */
function position(){let p=0;for(let i=1;i<vues.length;i++)p+=doux((etat.H*.98-vues[i].getBoundingClientRect().top)/(etat.H*.45));return p}

export function lancer({image,bloom=[.55,.6,1]}){
 const comp=new EffectComposer(renderer,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}));
 const halo=new UnrealBloomPass(new THREE.Vector2(4,4),...bloom);comp.addPass(new RenderPass(scene,camera));comp.addPass(halo);comp.addPass(new OutputPass());
 let ratio=Math.min(devicePixelRatio||1,1.5),avant=0,lent=0,n=0,vitesse=0,prise=null,actuel=-1,pret=false;
 function taille(){
  etat.L=innerWidth;etat.H=innerHeight;etat.etroit=innerWidth<=900;const r=Math.min(ratio,Math.sqrt(3.2e6/(etat.L*etat.H)));
  renderer.setPixelRatio(r);renderer.setSize(etat.L,etat.H,false);comp.setPixelRatio(r);comp.setSize(etat.L,etat.H);camera.aspect=etat.L/etat.H;etat.sale=true;
 }
 function boucle(t){
  requestAnimationFrame(boucle);if(document.hidden||t-avant<15)return;const dt=Math.min(.1,(t-avant)/1000);avant=t;
  const but=position(),ecart=but-etat.p;etat.p=!etat.joue||Math.abs(ecart)<.0005?but:etat.p+ecart*(1-Math.exp(-dt*6));
  if(!prise){if(etat.joue&&Math.abs(vitesse)>.0003){etat.tour+=vitesse;vitesse*=.94}if(etat.joue&&Math.abs(etat.tour)>.0005)etat.tour*=Math.exp(-dt*.5)}
  if(!etat.joue&&!ecart&&!etat.sale)return;
  etat.sale=false;if(etat.joue)etat.temps+=dt;
  image(etat.joue?dt:0);comp.render();
  const c=Math.round(but);if(c!==actuel){actuel=c;liens.forEach((a,i)=>{if(i===c-1)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
   const a=liens[c-1],l=a?.closest('nav');if(l&&l.scrollWidth>l.clientWidth)l.scrollTo({left:a.offsetLeft-l.offsetLeft-l.clientWidth/2+a.offsetWidth/2,behavior:etat.joue?'smooth':'instant'})}
  document.documentElement.style.setProperty('--lum','#'+etat.lum.getHexString());
  if(!pret){pret=true;document.body.classList.add('en3d');window.pret3d=true}
  if(etat.joue&&dt<.1){lent+=dt;if(++n===50){if(lent/n>.026){if(ratio>.7){ratio=Math.max(.65,Math.min(ratio,renderer.getPixelRatio())*.75);taille()}else if(halo.enabled)halo.enabled=false}lent=n=0}}
 }
 toile.onpointerdown=e=>{prise={x:e.clientX};vitesse=0;toile.setPointerCapture(e.pointerId)};
 toile.onpointerup=toile.onpointercancel=()=>{prise=null;if(!etat.joue)vitesse=0};
 toile.onpointermove=e=>{if(prise){const d=(e.clientX-prise.x)*.006;etat.tour+=d;vitesse=d;prise.x=e.clientX}};
 // la souris agit aussi quand elle passe sur le texte
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){etat.pointeur.set(e.clientX/etat.L*2-1,1-e.clientY/etat.H*2);etat.sale=true}},{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>{etat.pointeur.set(9,9);etat.sale=true});
 addEventListener('scroll',()=>etat.sale=true,{passive:true});addEventListener('resize',taille);
 toile.addEventListener('webglcontextlost',e=>{e.preventDefault();document.body.classList.remove('en3d')});
 toile.addEventListener('webglcontextrestored',()=>{etat.sale=true;document.body.classList.add('en3d')});
 const b=$('#jouer'),montrer=()=>{const [a,p]=b.querySelectorAll('span');a.hidden=etat.joue;p.hidden=!etat.joue};
 b.hidden=false;montrer();b.onclick=()=>{etat.joue=!etat.joue;etat.sale=true;try{localStorage.setItem('portfolio-anime',etat.joue?'oui':'non')}catch(e){}montrer()};
 taille();etat.p=position();requestAnimationFrame(boucle);
}
/** Décale l'image sans la déformer : dx et dy en fraction de l'écran. */
export const decaler=(dx,dy)=>camera.setViewOffset(etat.L,etat.H,-dx*etat.L,-dy*etat.H,etat.L,etat.H);
if(barre)new ResizeObserver(()=>document.documentElement.style.setProperty('--pied',barre.offsetHeight+'px')).observe(barre);
