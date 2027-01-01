// Sons fabriqués par le navigateur, sans fichier audio.
{
let ctx=null, actif=true, radio=null, pas=0;
const note=(f,d=.12,t='triangle',v=.12,q=0)=>{ if(!actif||!ctx) return; const s=ctx.currentTime+q,o=ctx.createOscillator(),g=ctx.createGain();
  o.type=t;o.frequency.value=f;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(g).connect(ctx.destination);o.start(s);o.stop(s+d); };
// Petite mélodie en mode hicaz (ré, mi bémol, fa dièse, sol, la)
const A=[0,293.7,311.1,370,392,440,466.2,523.3,587.3];
const air=[5,0,4,3,4,0,3,2,1,0,2,3,4,0,3,0, 5,6,5,4,3,0,4,3,2,0,3,2,1,0,1,0, 8,0,7,6,5,0,6,5,4,0,5,4,3,4,3,2, 3,0,2,1,2,3,2,0,1,0,0,2,1,0,0,0];
const S={
  reveil(){ try{ ctx??=new (window.AudioContext||window.webkitAudioContext)(); if(ctx.state=='suspended') ctx.resume().catch(()=>{}); }catch(e){} },
  actif(v){ actif=v; },
  pose(){note(420,.07,'triangle',.16);note(210,.06,'sine',.12)}, non(){note(170,.18,'square',.05);note(130,.22,'square',.05,.09)},
  porte(){note(1568,.35,'sine',.05);note(2093,.45,'sine',.04,.09)}, piece(){note(1320,.09,'square',.03);note(1760,.12,'square',.025,.05)},
  caisse(){note(988,.09,'square',.045);note(1319,.3,'square',.045,.08);note(1976,.35,'sine',.05,.1)},
  panier(){[784,988,784,988].forEach((f,i)=>note(f,.14,'sine',.08,i*.11))}, the(){[1200,1500,1300,1600].forEach((f,i)=>note(f,.1,'sine',.05,i*.08))},
  chat(){note(520,.16,'sawtooth',.02);note(640,.25,'sawtooth',.02,.1)}, fete(){[392,494,587,784].forEach((f,i)=>note(f,.3,'triangle',.12,i*.13))},
  scan(){note(1850,.09,'square',.05)}, livre(){[330,415,330,415].forEach((f,i)=>note(f,.16,'square',.03,i*.17))}, pas(){note(75+Math.random()*25,.05,'sine',.05)},
  radio(v){ if(v&&!radio) radio=setInterval(()=>{const n=air[pas%air.length]; if(n){note(A[n],.5,'triangle',.035);note(A[n]*2,.18,'sine',.012)} if(pas%8==0)note(146.8,.7,'sine',.05); if(pas%4==2)note(90,.09,'sine',.07); pas++;},190); if(!v&&radio){clearInterval(radio);radio=null;} },
};
window.Sons=S;
}
