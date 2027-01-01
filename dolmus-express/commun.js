// Socle des trois jeux : langues, sauvegarde, sons et musique fabriqués par le navigateur, options, manette.
// Chaque page fournit window.TEXTES (langues.js) et <html data-jeu="cle"> ; chaque jeu fournit Jeu.retour() et Jeu.redessine().
{
const LANGUES={fr:'Français',tr:'Türkçe',en:'English'};
const COMMUNS={
fr:{options:'Options',retour:'Retour',musique:'Musique',sons:'Sons',effets:'Secousses et éclairs',oui:'Oui',non:'Non',langue:'Langue',plein:'Plein écran',quitter:'Quitter le jeu'},
tr:{options:'Ayarlar',retour:'Geri',musique:'Müzik',sons:'Sesler',effets:'Sarsıntı ve parlamalar',oui:'Açık',non:'Kapalı',langue:'Dil',plein:'Tam ekran',quitter:'Oyundan çık'},
en:{options:'Options',retour:'Back',musique:'Music',sons:'Sounds',effets:'Shakes and flashes',oui:'On',non:'Off',langue:'Language',plein:'Full screen',quitter:'Quit the game'}};
for(const l in COMMUNS)window.TEXTES[l]={...COMMUNS[l],...window.TEXTES[l]};
const CLE=document.documentElement.dataset.jeu;
const auto=()=>{for(const l of navigator.languages||[navigator.language]){const c=l.slice(0,2).toLowerCase();if(LANGUES[c])return c}return'en'};
let S={};try{S=JSON.parse(localStorage.getItem(CLE))||{}}catch{}
S.reg={langue:auto(),musique:.6,sons:.8,effets:!matchMedia('(prefers-reduced-motion:reduce)').matches,...S.reg};if(!LANGUES[S.reg.langue])S.reg.langue='en';
const garde=()=>{try{localStorage.setItem(CLE,JSON.stringify(S))}catch{}};
// t('cle', valeurs…) ; un couple [un, plusieurs] suit la première valeur
const t=(k,...v)=>{let s=TEXTES[S.reg.langue][k];if(s===undefined)return k;if(Array.isArray(s))s=s[new Intl.PluralRules(S.reg.langue).select(v[0])==='one'?0:1];return v.length?s.replace(/%(\d)(?!\d)/g,(m,n)=>v[n-1]??m):s};
const nb=(n,o)=>new Intl.NumberFormat({fr:'fr-BE',tr:'tr-TR',en:'en-GB'}[S.reg.langue],o).format(n);
const traduire=(r=document)=>{document.documentElement.lang=S.reg.langue;document.title=t('titre');for(const e of r.querySelectorAll('[data-t]'))e.textContent=t(e.dataset.t);for(const e of r.querySelectorAll('[data-al]')){e.setAttribute('aria-label',t(e.dataset.al));e.title=t(e.dataset.al)}};
const alea=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let x=Math.imul(a^a>>>15,1|a);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};

// ---------- Sons ----------
let ctx=null,bus={},souffle,actif=true;
const regle=()=>{if(!ctx)return;const q=ctx.currentTime;bus.m.gain.setTargetAtTime(S.reg.musique**2*.5,q,.05);bus.s.gain.setTargetAtTime(S.reg.sons**2,q,.02)};
const reveil=()=>{try{if(!ctx){ctx=new(window.AudioContext||window.webkitAudioContext)();const lim=ctx.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=8;lim.attack.value=.003;lim.release.value=.18;lim.connect(ctx.destination);for(const k of['m','s']){bus[k]=ctx.createGain();bus[k].gain.value=0;bus[k].connect(lim)}
  souffle=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=souffle.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;regle()}
  if(ctx.state=='suspended'&&actif)ctx.resume().catch(()=>{})}catch{}};
for(const e of['pointerdown','keydown','touchend'])addEventListener(e,reveil,{passive:true});
document.addEventListener('visibilitychange',()=>{actif=!document.hidden;if(ctx)(actif?ctx.resume():ctx.suspend()).catch(()=>{})});
const note=(f,g,d=.12,type='sine',v=.1,q=0,b='s')=>{if(!ctx||ctx.state!='running')return;const s=typeof q=='object'?q.a:ctx.currentTime+q,o=ctx.createOscillator(),a=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,s);if(g&&g!=f)o.frequency.exponentialRampToValueAtTime(g,s+d);a.gain.setValueAtTime(.0001,s);a.gain.linearRampToValueAtTime(v,s+Math.min(.012,d*.3));a.gain.exponentialRampToValueAtTime(.0003,s+d);o.connect(a).connect(bus[b]);o.start(s);o.stop(s+d+.03)};
const chut=(f,d,v,type='bandpass',Q=1,q=0,b='s')=>{if(!ctx||ctx.state!='running')return;const s=typeof q=='object'?q.a:ctx.currentTime+q,n=ctx.createBufferSource(),k=ctx.createBiquadFilter(),a=ctx.createGain();n.buffer=souffle;k.type=type;k.frequency.value=f;k.Q.value=Q;a.gain.setValueAtTime(v,s);a.gain.exponentialRampToValueAtTime(.0004,s+d);n.connect(k).connect(a).connect(bus[b]);n.start(s,Math.random()*1.5,d+.05)};
// Musique : un morceau = {tempo, base, gamme, mesures:[{chant,basse,nappe,perc}]}, 16 pas par mesure ; un chiffre hexadécimal = degré de la gamme
let morceau=null,pas=0,prochain=0,intensite=1;
const freq=(m,ch,oct=0)=>{const n=parseInt(ch,16),L=m.gamme.length;return m.base*2**((m.gamme[n%L]+12*Math.floor(n/L))/12+oct)};
const corde=(f,d,v,a)=>{note(f,0,d,'triangle',v,{a},'m');note(f*2.003,0,d*.45,'sawtooth',v*.16,{a},'m')};
setInterval(()=>{if(!morceau||!ctx||ctx.state!='running'||S.reg.musique<=0)return;const m=morceau,D=60/m.tempo/4;if(prochain<ctx.currentTime)prochain=ctx.currentTime+.06;
  while(prochain<ctx.currentTime+.28){const M=m.mesures[Math.floor(pas/16)%m.mesures.length],i=pas%16,a=prochain+(i%2?D*(m.swing||0):0),c=(k)=>M[k]?.[i]&&M[k][i]!='.'?M[k][i]:null;let x;
    if(x=c('chant'))corde(freq(m,x,1),D*3.2,.17,a);if(x=c('contre'))note(freq(m,x,1),0,D*5,'sine',.07,{a},'m');if(x=c('basse'))note(freq(m,x,-1),0,D*3,'triangle',.3,{a},'m');
    if(x=c('nappe'))for(const e of[0,2,4])note(freq(m,(parseInt(x,16)+e).toString(16)),0,D*16,'sine',.05,{a},'m');
    if(intensite>.3&&(x=c('perc'))){if(x=='D'){note(130,52,.2,'sine',.5,{a},'m')}else if(x=='T')chut(2100,.07,.3,'bandpass',2,{a},'m');else chut(5200,.035,.12,'highpass',1,{a},'m')}
    prochain+=D;pas++}},80);
const Son={note,chut,reveil,regle,musique(m){if(morceau!==m){morceau=m;pas=0}},intensite(v){intensite=v},get ctx(){return ctx},get bus(){return bus},souffle:()=>souffle,
  clic(){note(620,840,.06,'triangle',.12)},non(){note(210,150,.14,'square',.05)}};

// ---------- Options ----------
const choix=(k,v,x)=>`<button data-c="${k}" data-v="${v}" aria-pressed="${x}">`;
const options=()=>`<div class="opt"><div class="ol"><span>${t('langue')}</span><div class="seg">${Object.entries(LANGUES).map(([l,n])=>choix('langue',l,l==S.reg.langue)+n+'</button>').join('')}</div></div>
 ${['musique','sons'].map(k=>`<div class="ol"><label for="o-${k}">${t(k)}</label><input id="o-${k}" type="range" min="0" max="1" step=".1" value="${S.reg[k]}" data-r="${k}"></div>`).join('')}
 <div class="ol"><span>${t('effets')}</span><div class="seg">${choix('effets',1,S.reg.effets)+t('oui')}</button>${choix('effets','',!S.reg.effets)+t('non')}</button></div></div>
 ${window.fenetre?`<div class="ol"><span></span><div class="seg"><button data-c="plein">${t('plein')}</button><button data-c="quitter">${t('quitter')}</button></div></div>`:''}</div>`;
addEventListener('input',e=>{const k=e.target.dataset?.r;if(!k)return;S.reg[k]=+e.target.value;regle();garde();if(k=='sons')Son.clic()});
addEventListener('click',e=>{const b=e.target.closest?.('[data-c]');if(!b)return;const{c,v}=b.dataset;Son.clic();
  if(c=='plein')return fenetre.plein();if(c=='quitter')return fenetre.quitter();
  if(c=='langue')S.reg.langue=v;if(c=='effets'){S.reg.effets=!!v;}
  garde();traduire();window.Jeu?.redessine?.();document.querySelector(`[data-c="${c}"][data-v="${v}"]`)?.focus()});

// ---------- Manette : croix et A/B dans les menus, le jeu lit Pad.axes et Pad.b ----------
const Pad={axes:[0,0,0,0],b:[],av:[],la:false,lit(){const p=[...(navigator.getGamepads?.()||[])].find(x=>x?.connected);Pad.la=!!p;if(!p){if(Pad.b.length){Pad.b=[];Pad.av=[];Pad.axes=[0,0,0,0]}return}Pad.av=Pad.b;Pad.b=p.buttons.map(x=>x.value);Pad.axes=[0,1,2,3].map(i=>Math.abs(p.axes[i]||0)<.18?0:p.axes[i])},vient(i){return Pad.b[i]>.5&&!(Pad.av[i]>.5)}};
const visibles=()=>{const m=[...document.querySelectorAll('[data-modal]')].filter(x=>x.offsetParent!==null||x.getClientRects().length).at(-1)||document;return[...m.querySelectorAll('button:not(:disabled),input')].filter(x=>x.getClientRects().length)};
const bouge=(dx,dy)=>{const L=visibles(),a=document.activeElement;if(!L.includes(a))return L[0]?.focus();if(a.type=='range'&&dx){a.value=+a.value+dx*.1;a.dispatchEvent(new Event('input',{bubbles:true}));return}
  const c=a.getBoundingClientRect(),X=c.x+c.width/2,Y=c.y+c.height/2;let m=1e9,q;for(const e of L){if(e==a)continue;const r=e.getBoundingClientRect(),x=r.x+r.width/2-X,y=r.y+r.height/2-Y,av=x*dx+y*dy;if(av<4)continue;const d=av+Math.abs(x*dy+y*dx)*2.2;if(d<m){m=d;q=e}}q?.focus()};
const menuPad=()=>{if(Pad.vient(12))bouge(0,-1);if(Pad.vient(13))bouge(0,1);if(Pad.vient(14))bouge(-1,0);if(Pad.vient(15))bouge(1,0);if(Pad.vient(0))document.activeElement?.click?.();if(Pad.vient(1))window.Jeu?.retour?.()};
const vibre=ms=>{if(S.reg.effets)try{navigator.vibrate?.(ms)}catch{}};
window.Commun={S,garde,t,nb,traduire,alea,Son,options,Pad,menuPad,bouge,vibre,LANGUES};
}
