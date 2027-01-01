// Tous les sons, fabriqués par le navigateur (aucun fichier). Rien ne joue avant Sons.demarrer(), appelé au premier geste.
const Sons=(()=>{
let x=null,gs,gm,vs=.8,vm=.5,bruit,sir=null,plu=null,mus=null,bar=0,quand=0;
const hz=n=>440*Math.pow(2,(n-69)/12);
function note(type,f,t,d,v,dest,o={}){const a=x.createOscillator(),g=x.createGain();a.type=type;a.frequency.setValueAtTime(f,t);if(o.vers)a.frequency.exponentialRampToValueAtTime(o.vers,t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.att||.008));if(o.tenu)g.gain.setValueAtTime(v,t+d*.75);g.gain.exponentialRampToValueAtTime(.0004,t+d);
 let n=a;if(o.fil){const b=x.createBiquadFilter();b.type='lowpass';b.frequency.value=o.fil;n.connect(b);n=b}if(o.pan){const p=x.createStereoPanner();p.pan.value=o.pan;n.connect(p);n=p}n.connect(g);g.connect(dest);a.start(t);a.stop(t+d+.03);return a}
function souffle(t,d,v,dest,type,f,f2){const s=x.createBufferSource(),b=x.createBiquadFilter(),g=x.createGain();s.buffer=bruit;b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(b);b.connect(g);g.connect(dest);s.start(t,Math.random());s.stop(t+d+.02)}
const ok=f=>(...a)=>{if(x&&x.state=='running')f(x.currentTime+.005,...a)};
// musique : quatre accords, basse et balais, programmés un peu en avance
const ACC=[[57,60,64,67,71],[50,57,60,64,65],[55,59,62,65,69],[48,55,59,62,64]],BAS=[45,38,43,36];
function mesure(t,k){const n=60/92,A=ACC[k%4],b=BAS[k%4];
 const jeu=(t,v,d)=>A.forEach((m,i)=>{note('sine',hz(m),t+i*.012,d,v,gm,{att:.02});note('triangle',hz(m+12),t+i*.012,d*.4,v*.18,gm,{att:.01})});
 jeu(t,.055,n*1.9);jeu(t+n*1.5,.035,n*.7);jeu(t+n*2.5,.045,n*1.4);
 [[0,0],[1.5,0],[2,7],[3.5,12]].forEach(([u,i])=>note('triangle',hz(b+i),t+u*n,n*.55,.16,gm,{fil:500}));
 for(const u of[0,2.5])note('sine',110,t+u*n,.16,.22,gm,{vers:45});for(const u of[1,3])souffle(t+u*n,.13,.05,gm,'highpass',1800);
 for(let i=0;i<8;i++)souffle(t+(i*.5+(i%2?.08:0))*n,.04,i%2?.016:.026,gm,'highpass',7500);
 if(k%8>3){const P=[76,74,71,69,67,64];for(let i=0;i<4;i++)if((k*7+i*5)%3)note('sine',hz(P[(k*3+i*2)%6]),t+(i+.5)*n,n*.8,.04,gm,{att:.015})}}
return{
 demarrer(){if(x){if(x.state=='suspended')x.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;x=new C();const c=x.createDynamicsCompressor();c.threshold.value=-16;c.connect(x.destination);gs=x.createGain();gm=x.createGain();gs.gain.value=vs;gm.gain.value=vm;gs.connect(c);gm.connect(c);
  bruit=x.createBuffer(1,x.sampleRate*2,x.sampleRate);const d=bruit.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1},
 volumeSons(v){vs=v;if(gs)gs.gain.setTargetAtTime(v,x.currentTime,.03)},volumeMusique(v){vm=v;if(gm)gm.gain.setTargetAtTime(v,x.currentTime,.03)},
 klaxon:ok((t,grave,pan)=>{const f=(grave?185:340)*(.94+Math.random()*.14),n=Math.random()<.4?2:1;for(let i=0;i<n;i++){const d=n==2?.12:.2+Math.random()*.16;for(const r of[1,1.26])note('sawtooth',f*r,t+i*.17,d,.07,gs,{fil:1500,pan,tenu:1})}}),
 clic:ok((t,vert)=>{note('square',vert?920:520,t,.035,.07,gs,{fil:2600});note('sine',vert?660:330,t+.02,.12,.1,gs)}),
 passage:ok((t,s)=>{const G=[60,62,64,67,69,72,74,76,79,81,84,86];note('sine',hz(G[Math.min(s,12)-1]),t,.28,.11,gs);note('sine',hz(G[Math.min(s,12)-1]+12),t,.14,.035,gs)}),
 choc:ok(t=>{souffle(t,.6,.55,gs,'lowpass',3200,180);note('sine',130,t,.35,.5,gs,{vers:38});for(let i=0;i<5;i++)note('triangle',1500+Math.random()*2200,t+.08+i*.07,.1,.04,gs)}),
 sifflet:ok(t=>{for(const[a,d]of[[0,.16],[.22,.42]])for(let i=0;i*.028<d;i++)note('sine',i%2?2450:2180,t+a+i*.028,.034,.16,gs,{att:.003,tenu:1})}),
 remorque:ok(t=>souffle(t,.35,.18,gs,'bandpass',900,2400)),
 sirene(a){if(!x||!!sir==a)return;if(a){const o=x.createOscillator(),g=x.createGain(),l=x.createOscillator(),k=x.createGain(),b=x.createBiquadFilter();o.type='square';o.frequency.value=515;l.type='square';l.frequency.value=.85;k.gain.value=70;b.type='lowpass';b.frequency.value=1300;l.connect(k);k.connect(o.frequency);o.connect(b);b.connect(g);g.connect(gs);g.gain.setValueAtTime(0,x.currentTime);g.gain.linearRampToValueAtTime(.05,x.currentTime+.3);o.start();l.start();sir={o,l,g}}
  else{const{o,l,g}=sir;g.gain.setTargetAtTime(0,x.currentTime,.1);o.stop(x.currentTime+.6);l.stop(x.currentTime+.6);sir=null}},
 pluie(a){if(!x||!!plu==a)return;if(a){const s=x.createBufferSource(),b=x.createBiquadFilter(),g=x.createGain();s.buffer=bruit;s.loop=true;b.type='bandpass';b.frequency.value=2600;b.Q.value=.3;s.connect(b);b.connect(g);g.connect(gs);g.gain.setValueAtTime(0,x.currentTime);g.gain.linearRampToValueAtTime(.05,x.currentTime+1);s.start();plu={s,g}}else{plu.g.gain.setTargetAtTime(0,x.currentTime,.3);plu.s.stop(x.currentTime+1.5);plu=null}},
 tonnerre:ok(t=>souffle(t+.5,2,.35,gs,'lowpass',260,50)),
 gagne:ok(t=>[60,64,67,72,76].forEach((n,i)=>{note('triangle',hz(n),t+i*.11,i==4?.8:.25,.14,gs);note('sine',hz(n+12),t+i*.11,.3,.05,gs)})),
 perdu:ok(t=>[64,60,57,52].forEach((n,i)=>note('triangle',hz(n),t+i*.22,i==3?.9:.32,.15,gs,{fil:1400}))),
 musique(a){if(!x||!!mus==a)return;if(a){quand=x.currentTime+.1;const f=()=>{if(x.state!='running')return;if(quand<x.currentTime-1)quand=x.currentTime+.1;while(quand<x.currentTime+1.5){mesure(quand,bar++);quand+=240/92}};f();mus=setInterval(f,400)}else{clearInterval(mus);mus=null}},
 pause(a){if(x)a?x.suspend():x.resume()}}})();
