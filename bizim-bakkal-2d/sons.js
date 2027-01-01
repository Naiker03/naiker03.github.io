// Sons fabriqués par le navigateur, sans fichier audio.
{
let ctx=null, actif=true, joue=null, morceau='', pas=0, busM=null, busE=null, volM=.6, volE=.8;
const regle=()=>{ if(!ctx) return; busM.gain.value=volM*1.5; busE.gain.value=volE*1.25; };
const note=(f,d=.12,t='triangle',v=.12,q=0,bus=busE)=>{ if(!actif||!ctx) return; const s=ctx.currentTime+q,o=ctx.createOscillator(),g=ctx.createGain();
  o.type=t;o.frequency.value=f;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(g).connect(bus);o.start(s);o.stop(s+d); };
// Bruit filtré : papier, rideau, éponge
let bruitT=null; const bruit=(d,f,v=.1,q=0,Q=.8)=>{ if(!actif||!ctx) return; if(!bruitT){ bruitT=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate); const t=bruitT.getChannelData(0); for(let i=0;i<t.length;i++) t[i]=Math.random()*2-1; }
  const s=ctx.currentTime+q,b=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain(); b.buffer=bruitT; fl.type='bandpass'; fl.frequency.value=f; fl.Q.value=Q; g.gain.setValueAtTime(.0008,s); g.gain.linearRampToValueAtTime(v,s+Math.min(.02,d/3)); g.gain.exponentialRampToValueAtTime(.0008,s+d); b.connect(fl).connect(g).connect(busE); b.start(s,Math.random()*.5,d); };
const hz=(a,b)=>a+Math.random()*(b-a);
// Petite mélodie en mode hicaz (ré, mi bémol, fa dièse, sol, la)
const A=[0,293.7,311.1,370,392,440,466.2,523.3,587.3];
const air=[5,0,4,3,4,0,3,2,1,0,2,3,4,0,3,0, 5,6,5,4,3,0,4,3,2,0,3,2,1,0,1,0, 8,0,7,6,5,0,6,5,4,0,5,4,3,4,3,2, 3,0,2,1,2,3,2,0,1,0,0,2,1,0,0,0];
// Musique calme des menus : arpège et chant lent, dans le même mode
const chant=[5,0,0,0,4,0,3,0, 4,0,0,0,0,0,0,0, 3,0,0,0,2,0,1,0, 2,0,0,0,0,0,0,0, 4,0,0,0,5,0,6,0, 5,0,0,0,4,0,0,0, 3,0,2,0,3,0,4,0, 1,0,0,0,0,0,0,0], basse=[146.8,146.8,196,196,146.8,155.6,196,146.8];
const MORCEAUX={
  radio:[190,()=>{const n=air[pas%air.length]; if(n){note(A[n],.5,'triangle',.035,0,busM);note(A[n]*2,.18,'sine',.012,0,busM)} if(pas%8==0)note(146.8,.7,'sine',.05,0,busM); if(pas%4==2)note(90,.09,'sine',.07,0,busM)}],
  menu:[270,()=>{const i=pas%64,n=chant[i],b=basse[i>>3]; if(n){note(A[n],1.5,'triangle',.03,0,busM);note(A[n]/2,1.2,'sine',.018,0,busM)} if(i%8==0)note(b,1.9,'sine',.045,0,busM); if(i%2==0)note(b*[2,3,4,3][(i>>1)%4],.6,'sine',.014,0,busM)}],
};
let dort=false;
const S={
  volume(m,e){ volM=m; volE=e; regle(); },
  // une pub ou un autre programme au premier plan : silence complet
  veille(v){ dort=v; if(ctx) (v?ctx.suspend():ctx.resume()).catch(()=>{}); },
  reveil(){ try{ if(!ctx){ ctx=new (window.AudioContext||window.webkitAudioContext)(); busM=ctx.createGain(); busE=ctx.createGain(); busM.connect(ctx.destination); busE.connect(ctx.destination); regle(); } if(dort) return; if(ctx.state=='suspended') ctx.resume().catch(()=>{}); }catch(e){} },
  actif(v){ actif=v; },
  pose(){bruit(.03,900,.12);note(420,.07,'triangle',.16);note(210,.06,'sine',.12)}, non(){note(170,.18,'square',.05);note(130,.22,'square',.05,.09)},
  porte(){note(1568,.35,'sine',.05);note(2093,.45,'sine',.04,.09)}, sac(){bruit(.07,hz(2600,3800),.16);bruit(.09,hz(1800,2600),.12,.06)}, billet(){bruit(.09,hz(3500,5000),.11);bruit(.05,2400,.07,.05)}, carton(){bruit(.12,700,.3);bruit(.16,1500,.16,.09);note(110,.12,'sine',.18)}, frotte(){bruit(.16,2200,.1);note(1400,.12,'sine',.04,.1)}, crayon(){for(let i=0;i<5;i++)bruit(.06,hz(4200,5600),.07,i*.08)}, bip(){note(1850,.09,'sine',.09,.05);note(1850,.16,'sine',.09,.2)}, maille(){bruit(.045,hz(900,1500),.14,0,3)}, volet(){for(let i=0;i<9;i++)bruit(.06,hz(800,1600),.16,i*.04,3);note(82,.25,'sine',.22,.36)},
  piece(){note(1320,.09,'square',.03);note(1760,.12,'square',.025,.05)},
  caisse(){bruit(.12,500,.2);bruit(.06,3000,.1,.1);note(988,.09,'square',.045);note(1319,.3,'square',.045,.08);note(1976,.35,'sine',.05,.1)},
  panier(){[784,988,784,988].forEach((f,i)=>note(f,.14,'sine',.08,i*.11))}, the(){[1200,1500,1300,1600].forEach((f,i)=>note(f,.1,'sine',.05,i*.08))},
  chat(){note(520,.16,'sawtooth',.02);note(640,.25,'sawtooth',.02,.1)}, fete(){[392,494,587,784].forEach((f,i)=>note(f,.3,'triangle',.12,i*.13))},
  musique(k){ if(k==morceau) return; morceau=k; clearInterval(joue); joue=null; pas=0; if(k){ const [ms,f]=MORCEAUX[k]; joue=setInterval(()=>{ if(!dort&&ctx?.state=='running') f(); pas++; },ms); } },
};
window.Sons=S;
}
