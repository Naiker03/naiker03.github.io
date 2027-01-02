// Tous les sons, fabriqués par le navigateur (aucun fichier). Rien ne joue avant Sons.demarrer(), appelé au premier geste.
const Sons=(()=>{
let x=null,gs,gm,gd,vs=.8,vm=.5,bruit,sir=null,plu=null,mus=null,bar=0,dort=false,klax=[],forme=-1;
const hz=n=>440*Math.pow(2,(n-69)/12);
// Le volume part de 0 avant l'instant de départ : sinon un échantillon passe à plein volume et fait un petit « tic ».
// dest.s : liste où la musique range ses notes, pour pouvoir toutes les arrêter
function note(type,f,t,d,v,dest,o={}){const a=x.createOscillator(),g=x.createGain();a.type=type;a.frequency.setValueAtTime(f,t);if(o.vers)a.frequency.exponentialRampToValueAtTime(o.vers,t+d);
 g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.att||.008));if(o.tenu)g.gain.setValueAtTime(v,t+d*.75);g.gain.exponentialRampToValueAtTime(.0004,t+d);
 let n=a;if(o.fil){const b=x.createBiquadFilter();b.type='lowpass';b.frequency.value=o.fil;n.connect(b);n=b}if(o.pan&&x.createStereoPanner){const p=x.createStereoPanner();p.pan.value=o.pan;n.connect(p);n=p}n.connect(g);g.connect(dest);a.start(t);a.stop(t+d+.03);if(dest.s)dest.s.push(a)}
function souffle(t,d,v,dest,type,f,f2){const s=x.createBufferSource(),b=x.createBiquadFilter(),g=x.createGain();s.buffer=bruit;b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.value=0;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(b);b.connect(g);g.connect(dest);s.start(t,Math.random());s.stop(t+d+.02);if(dest.s)dest.s.push(s)}
const ok=f=>(...a)=>{if(x&&x.state=='running')f(x.currentTime+.005,...a)};
const reveil=()=>{const p=x.resume();if(p)p.catch(()=>{})};
// un son qui dure : g son volume, s ses sources. On le baisse depuis son niveau du moment, puis on le débranche : rien ne reste accroché.
const monter=(g,v,d)=>{g.gain.value=0;g.gain.setValueAtTime(0,x.currentTime);g.gain.setTargetAtTime(v,x.currentTime,d)};
function couper({g,s},d){const t=x.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,d);for(const a of s)a.stop(t+d*6);setTimeout(()=>g.disconnect(),d*6000+40)}
// la musique s'efface un instant derrière les grands moments
const effacer=(t,d)=>{gd.gain.cancelScheduledValues(t);gd.gain.setTargetAtTime(.3,t,.04);gd.gain.setTargetAtTime(1,t+d,.35)};

// ---- Musique ----
// Une ambiance par temps qu'il fait. Accords : demi-tons depuis do + sorte ; première grille pour les couplets, seconde pour les refrains.
// Tout reste dans la gamme de do, comme les notes de passage : elles tombent toujours juste.
const AMB={
 menu:{bpm:84,fil:2400,acc:'plaque',voix:'cloche',air:.55,bat:1,vol:.85,g:'9m 2m 7d 0M|5M 4n 2m 7s'},
 jour:{bpm:96,fil:2800,acc:'plaque',voix:'flute',air:.8,bat:2,vol:.68,g:'0M 9m 2m 7d|5M 7s 4n 9m'},
 matin:{bpm:80,fil:2300,acc:'arpege',voix:'flute',air:.6,bat:1,vol:.76,g:'0M 5M 0M 7s|9m 5M 2m 7s'},
 soir:{bpm:88,fil:2000,acc:'plaque',voix:'corde',air:.7,bat:2,sw:.12,vol:.84,g:'2m 7d 0M 9m|5M 4n 2m 7d'},
 nuit:{bpm:70,fil:1300,acc:'nappe',voix:'corde',air:.45,bat:1,echo:.35,vol:.54,g:'9m 5M 0M 4n|2m 9m 5M 7s'},
 pluie:{bpm:76,fil:1900,acc:'arpege',voix:'cloche',air:.4,bat:0,echo:.3,vol:.85,g:'9m 4n 5M 0M|2m 4n 5M 5M'},
 orage:{bpm:106,fil:1500,acc:'nappe',voix:'corde',air:.5,bat:3,vol:.54,g:'9n 9n 5M 7s|2m 9n 5M 4n'},
 neige:{bpm:66,fil:3400,acc:'nappe',voix:'cloche',air:.7,bat:0,echo:.4,vol:.49,g:'5M 0M 5M 9m|2m 7s 0M 0M'}};
const SORTE={M:[4,7,11,14],m:[3,7,10,14],n:[3,7,10,12],d:[4,9,10,14],s:[5,7,10,14]};
for(const a of Object.values(AMB))a.g=a.g.split('|').map(l=>l.split(' ').map(c=>({b:36+parseInt(c),n:SORTE[c.slice(-1)].map(i=>55+(parseInt(c)+i+5)%12).sort((p,q)=>p-q)})));
// Le plan : 18 phrases de 4 mesures, soit 2 min 40 à 4 min 20. a sans mélodie, b couplet, c refrain, r respiration (basse et balais), s presque silence.
const PLAN='abcsbacrbbscarbscb',GAMME=[64,67,69,72,74,76,79,81,84];
// Rythmes de mélodie : [départ, durée] en croches
const RYT=[[[1,1],[2,1],[3,3]],[[0,3],[3,1],[4,2]],[[1,2],[4,1],[5,3]],[[0,2],[2,2],[5,3]],[[2,1],[3,1],[4,4]],[[3,2],[6,2]]];
// hasard fixe : la même mesure donne toujours la même chose, mais deux mesures du morceau ne se ressemblent jamais tout à fait
const has=(a,b=0)=>{let h=Math.imul(a+11,374761393)^Math.imul(b+7,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const VOIX={cloche(m,t,d,v,e){note('sine',hz(m),t,d+.5,v,e,{att:.004});note('sine',hz(m)*3.01,t,.16,v*.22,e,{att:.003})},
 flute(m,t,d,v,e){note('sine',hz(m),t,d+.12,v*.9,e,{att:.05,tenu:1});note('triangle',hz(m),t,d,v*.25,e,{att:.07})},
 corde(m,t,d,v,e){note('triangle',hz(m),t,d+.25,v*1.1,e);note('sine',hz(m+12),t,.12,v*.3,e,{att:.004})}};
function mesure(l,t,k){const T=l.T,e=l.e,c=l.c,n=60/T.bpm,s=PLAN[(k>>2)%PLAN.length],b=k%4,A=T.g[s=='c'?1:0][b],u=i=>t+(i/2+(i%2?T.sw||0:0))*n,fin=b==3;e.s=e.s.slice(e.der||0);e.der=e.s.length;c.s=e.s;
 // accords
 const plaque=(i,v,d)=>A.n.forEach((m,j)=>{note('sine',hz(m),u(i)+j*.012,d,v,e,{att:.02});note('triangle',hz(m+12),u(i)+j*.012,d*.4,v*.16,e,{att:.01})});
 const nappe=(v,d)=>A.n.forEach(m=>{note('triangle',hz(m)*1.003,t,d,v,e,{att:n*.9,tenu:1});note('sine',hz(m)*.998,t,d,v*.7,e,{att:n*.6,tenu:1});note('sine',hz(m+12),t,d,v*.45,e,{att:n*1.3,tenu:1})});
 if(s=='s'){if(b%2==0)T.acc=='nappe'?nappe(.03,n*6):plaque(0,.03,n*5)}
 else if(s=='r'){if(b%2)plaque(3,.035,n*1.4)}
 else if(T.acc=='plaque'){plaque(0,.045,n*1.9);if(has(k,1)<.75)plaque(3,.035,n*.7);if(!fin||has(k,2)<.5)plaque(has(k,3)<.5?5:6,.04,n*1.2)}
 else if(T.acc=='arpege'){const o=has(k>>2,4)<.5?[0,1,2,3,2,1,2,3]:[0,2,1,3,0,2,3,1];for(let i=0;i<8;i++)if(i%4==0||has(k,i+20)<.72)VOIX.corde(A.n[o[i]],u(i),n*.6,i%4?.05:.07,e)}
 else nappe(.032,n*4.1);
 // basse
 const basse=s=='s'?(b?[]:[[0,0,6]]):[[[0,0,3.4]],[[0,0,2],[5,7,1.2]],[[0,0,.8],[3,0,.5],[4,7,.9],[7,has(k,5)<.5?12:10,.4]],[0,1,2,3,4,5,6,7].map(i=>[i,i==7&&has(k,6)<.5?7:0,.38])][T.bat];
 for(const[i,h,d]of basse)note('triangle',hz(A.b+h),u(i),n*d,T.bat==3?(i%4?.07:.11):.105,e,{fil:700});
 // batterie douce, qui se tait dans les presque silences et respire en fin de phrase
 if(s!='s'&&T.bat){const B=T.bat;for(const i of B==1?[0]:B==2?[0,5]:[0,3,4])note('sine',105,u(i),.16,B==1?.1:.14,e,{vers:45});
  if(B>1)for(const i of fin&&has(k,7)<.6?[2,6,7]:[2,6])souffle(u(i),.13,B==3?.03:.04,c,'highpass',1800);
  for(let i=B==1?1:0;i<8;i+=B==1?2:1)if(!(fin&&i>4))souffle(u(i),.04,i%2?.009:.015,c,'highpass',7000)}
 // mélodie : le rythme revient une mesure sur deux, les notes se promènent sur la gamme et se posent sur l'accord
 if(s=='b'||s=='c'||s=='s'&&b==1){const q=fin?(has(k,8)<.6?[[0,5]]:[]):s=='s'?[[2,5]]:RYT[has(k>>2,b%2+9)*RYT.length|0];
  q.forEach(([i,d],j)=>{if(j&&has(k,j+30)>T.air)return;let p=l.p+[-2,-1,-1,0,1,1,2][has(k,j+40)*7|0];p=p<0?1:p>8?7:p;if(i%4==0||fin){const sur=q=>A.n.some(m=>(m-GAMME[q])%12==0);for(const q of[p,p-1,p+1])if(GAMME[q]&&sur(q)){p=q;break}}l.p=p;
   VOIX[T.voix](GAMME[p],u(i),n*d/2,.06,e);if(s=='c'&&T.air>.5&&d>2)VOIX[T.voix](GAMME[Math.max(0,p-2)],u(i)+.02,n*d/2,.022,e)})}}
function lancer(nom,retard){const T=AMB[nom],e=x.createGain(),c=x.createGain(),f=x.createBiquadFilter(),g=x.createGain(),l={nom,T,e,c,g,p:4,quand:x.currentTime+retard};
 e.s=[];f.type='lowpass';f.frequency.value=T.fil;g.gain.value=T.vol;e.connect(f);f.connect(g);c.connect(g);g.connect(gm);
 if(T.echo){const d=x.createDelay(1.5),r=x.createGain();d.delayTime.value=45/T.bpm;r.gain.value=T.echo;f.connect(d);d.connect(r);r.connect(d);r.connect(g)}
 // e : instruments, adoucis par le filtre de l'ambiance ; c : balais et cymbales, sans filtre
 // programmée un peu en avance ; à volume nul, rien n'est calculé
 const suite=()=>{if(l.quand<x.currentTime)l.quand=x.currentTime+.05;while(l.quand<x.currentTime+1.5){if(vm>0)mesure(l,l.quand,bar);bar++;l.quand+=240/T.bpm}};suite();l.h=setInterval(suite,400);return l}
const taire=d=>{clearInterval(mus.h);couper({g:mus.g,s:mus.e.s},d);mus=null};

// ---- Klaxons ---- trois voitures (rond, pouêt, berline) et un gros pour camions et bus
const KLAXONS=[(t,d,q,v,pan)=>{for(const[r,w]of[[1,.08],[1.5,.056]])note('triangle',415*q*r,t,d,w*v,gs,{fil:1900,pan,tenu:1,att:.015})},
 (t,d,q,v,pan)=>{note('square',330*q,t,d,.07*v,gs,{fil:850,pan,tenu:1,att:.02,vers:300*q});note('sine',660*q,t,d*.8,.035*v,gs,{pan,att:.02,vers:600*q})},
 (t,d,q,v,pan)=>{for(const r of[1,1.26])note('sawtooth',350*q*r,t,d,.083*v,gs,{fil:1050,pan,tenu:1,att:.02})},
 (t,d,q,v,pan)=>{for(const r of[1,1.26,2])note('sawtooth',165*q*r,t,d*1.3,.06*v/Math.sqrt(r),gs,{fil:720,pan,tenu:1,att:.03})}];
// après 12 passages de suite, une petite ronde sur les notes du haut, de plus en plus discrète
const MONTEE=[60,62,64,67,69,72,74,76,79,81,84,86],RONDE=[84,81,79,76,79,81,84,79,76,74,76,79,81,79,76,72];

// iPhone : un appel ou Siri laisse le contexte « interrupted ». Le premier geste qui suit le relance, sauf pendant une pause voulue.
for(const n of['pointerup','touchend','click','keydown'])addEventListener(n,()=>{if(x&&!dort&&x.state!='running')reveil()},true);
return{
 demarrer(){if(x){if(x.state!='running')reveil();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;x=new C();const c=x.createDynamicsCompressor(),s=x.createGain(),w=x.createWaveShaper();c.threshold.value=-16;c.ratio.value=8;s.gain.value=.9;c.connect(s);s.connect(w);w.connect(x.destination);
  // dernier garde-fou : rien ne change sous 0,7, au-dessus le son s'arrondit et ne dépasse jamais 0,93
  w.curve=Float32Array.from({length:2049},(_,i)=>{const v=i/1024-1,a=Math.abs(v);return a<.7?v:Math.sign(v)*(.7+.28*Math.tanh((a-.7)/.28))});
  gs=x.createGain();gm=x.createGain();gd=x.createGain();gs.gain.value=vs;gm.gain.value=vm;gs.connect(c);gm.connect(gd);gd.connect(c);
  bruit=x.createBuffer(1,x.sampleRate*2,x.sampleRate);const d=bruit.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;if(x.state!='running')reveil()},
 volumeSons(v){vs=v;if(gs)gs.gain.setTargetAtTime(v,x.currentTime,.03)},volumeMusique(v){vm=v;if(gm)gm.gain.setTargetAtTime(v,x.currentTime,.03)},
 // plus il y en a d'un coup, plus chacun est discret ; jamais deux fois de suite la même voiture
 klaxon:ok((t,grave,pan)=>{klax=klax.filter(a=>t-a<1.5);if(klax.length>3||klax.length&&t-klax[klax.length-1]<.12)return;const v=1/(1+klax.length*.6);klax.push(t);
  if(!grave)forme=(forme+1+(Math.random()*2|0))%3;const q=.94+Math.random()*.12,n=Math.random()<.45?2:1;for(let i=0;i<n;i++)KLAXONS[grave?3:forme](t+i*.16,n==2?(i?.16:.1):.17+Math.random()*.12,q,v,pan)}),
 clic:ok((t,vert)=>{note('square',vert?920:520,t,.035,.06,gs,{fil:2600});note('sine',vert?660:330,t+.02,.13,.15,gs)}),
 bouton:ok(t=>note('sine',620,t,.05,.05,gs,{att:.004,vers:430})),
 passage:ok((t,s)=>{const r=s-13,m=r<0?MONTEE[Math.max(1,s)-1]:RONDE[r%16],v=r<0?.13-Math.max(0,s-6)*.007:.085-Math.min(r,20)*.0015;note('sine',hz(m),t,.28,v,gs);if(r<0||r%4==0)note('sine',hz(m+12),t,.14,v*(s<6?.5:.3),gs)}),
 choc:ok(t=>{effacer(t,.6);souffle(t,.6,.45,gs,'lowpass',3200,180);note('sine',130,t,.35,.42,gs,{vers:38});for(let i=0;i<5;i++)note('triangle',1500+Math.random()*2200,t+.08+i*.07,.1,.035,gs)}),
 sifflet:ok(t=>{for(const[a,d]of[[0,.16],[.22,.42]])for(let i=0;i*.028<d;i++)note('sine',i%2?2450:2180,t+a+i*.028,.034,.115,gs,{att:.003,tenu:1})}),
 remorque:ok(t=>souffle(t,.35,.18,gs,'bandpass',900,2400)),
 sauvee:ok(t=>{[77,81,84,89,84,89].forEach((m,i)=>{const a=t+[0,.07,.14,.21,.36,.43][i];note('sine',hz(m),a,i==5?.6:.2,.1,gs,{att:.004});note('sine',hz(m)*3.01,a,.09,.02,gs,{att:.003})})}),
 sirene(a){if(!x||!!sir==!!a)return;if(a){const o=x.createOscillator(),g=x.createGain(),l=x.createOscillator(),k=x.createGain(),b=x.createBiquadFilter();o.type='square';o.frequency.value=515;l.type='square';l.frequency.value=.85;k.gain.value=70;b.type='lowpass';b.frequency.value=1300;l.connect(k);k.connect(o.frequency);o.connect(b);b.connect(g);g.connect(gs);monter(g,.05,.12);o.start();l.start();sir={g,s:[o,l]}}else{couper(sir,.06);sir=null}},
 pluie(a){if(!x||!!plu==!!a)return;if(a){const s=x.createBufferSource(),b=x.createBiquadFilter(),g=x.createGain();s.buffer=bruit;s.loop=true;b.type='bandpass';b.frequency.value=2600;b.Q.value=.3;s.connect(b);b.connect(g);g.connect(gs);monter(g,.04,.4);s.start();plu={g,s:[s]}}else{couper(plu,.1);plu=null}},
 tonnerre:ok(t=>souffle(t+.5,2,.35,gs,'lowpass',260,50)),
 gagne:ok(t=>{effacer(t,1.3);[60,64,67,72,76].forEach((n,i)=>{note('triangle',hz(n),t+i*.11,i==4?.8:.25,.14,gs);note('sine',hz(n+12),t+i*.11,.3,.05,gs)})}),
 perdu:ok(t=>{effacer(t,1.5);[64,60,57,52].forEach((n,i)=>note('triangle',hz(n),t+i*.22,i==3?.9:.32,.15,gs,{fil:1400}))}),
 // theme : celui du niveau ; sans thème, l'ambiance du menu. false coupe net. Le morceau reprend plus loin, jamais au début.
 musique(a,theme){if(!x)return;if(!a){if(mus)taire(.015);return}const nom=AMB[theme]?theme:'menu';if(mus){if(mus.nom==nom)return;taire(.09);bar=(bar+3>>2)<<2;mus=lancer(nom,.35)}else mus=lancer(nom,.06)},
 pause(a){dort=!!a;if(!x)return;if(a){const p=x.suspend();if(p)p.catch(()=>{})}else reveil()}}})();
