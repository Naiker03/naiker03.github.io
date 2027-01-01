// Choisir un monde affiche sa capture et donne son décor à toute la page
const $=i=>document.getElementById(i),video=$('video'),photo=$('photo');let L='fr',vue=-1;
$('defs').innerHTML=MONDES.abeille;
$('indices').querySelectorAll('li').forEach((e,i)=>e.insertAdjacentHTML('afterbegin',`<svg viewBox="-30 -27 60 57" aria-hidden="true">${MONDES.regles[i+1]}</svg>`));
$('choix').innerHTML='<button data-v="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.500 7.500v9l7-4.500z" fill="currentColor"/></svg></button>'+MONDES.decors.map((_,i)=>`<button data-v="${i}"><img src="img/vignette-${i}.webp" width="220" height="220" alt=""></button>`).join('');
const boutons=[...$('choix').children],nom=i=>MONDES.noms[L][i][0];
function montre(v){vue=v;const film=v<0;document.body.dataset.w=film?0:v;$('sky').innerHTML=MONDES.decors[film?0:v];
  boutons.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===v));video.hidden=!film;photo.hidden=film;if(!film){video.pause();photo.src=`img/monde-${v}-${L}.webp`;photo.alt=TEXTES[L].capture.replace('%1',nom(v))}
  const g=$('legende');g.textContent='';const b=document.createElement('b');b.textContent=film?TEXTES[L].film:nom(v);g.append(b,film?TEXTES[L].filmS:MONDES.noms[L][v][1])}
$('choix').onclick=e=>{const b=e.target.closest('button');if(b)montre(+b.dataset.v)};
$('choix').onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const b=boutons[(vue+1+d+boutons.length)%boutons.length];b.focus();montre(+b.dataset.v)};
function langue(l){L=l;const T=TEXTES[l];document.documentElement.lang=l;for(const e of document.querySelectorAll('[data-t]'))e.textContent=T[e.dataset.t];for(const e of document.querySelectorAll('[data-label]'))e.setAttribute('aria-label',T[e.dataset.label]);
  document.querySelector('[data-m]').content=T.meta;boutons.forEach((b,i)=>b.setAttribute('aria-label',i?nom(i-1):T.film));video.poster=`img/affiche-${l}.webp`;video.src=`video/${l}.mp4`;montre(vue);window.dessineApp?.()}
const connue=l=>l&&Object.hasOwn(TEXTES,l)?l:null,garde=()=>{try{return localStorage.getItem('portfolio-langue')}catch{return null}};
const depart=connue(new URLSearchParams(location.search).get('lang'))||connue(garde())||(navigator.languages||[navigator.language]).map(x=>connue(x.slice(0,2).toLowerCase())).find(Boolean)||'en';
$('langue').innerHTML=Object.entries(LANGUES).map(([k,n])=>`<option value="${k}" lang="${k}">${n}</option>`).join('');$('langue').value=depart;
$('langue').onchange=e=>{langue(e.target.value);try{localStorage.setItem('portfolio-langue',L)}catch{}};
langue(depart);

// L'adresse suivie de #app ouvre une fenêtre à part
const app=()=>{if(location.hash!=='#app'){$('app')?.close();return}if(window.ouvreApp)ouvreApp();else if(!document.querySelector('[src="app.js"]')){const s=document.createElement('script');s.src='app.js';document.body.append(s)}};
app();addEventListener('hashchange',app);
