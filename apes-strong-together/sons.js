// Sons fabriqués par le navigateur, sans fichier audio.
{
let ctx=null,sortie=null,dest=null,actif=true,souffle=null,vent=null,proch=2;
const note=(f,g,d=.12,t='sine',v=.08,q=0)=>{if(!actif||!ctx)return;const s=ctx.currentTime+q,o=ctx.createOscillator(),a=ctx.createGain();o.type=t;o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(g||f,s+d);a.gain.setValueAtTime(.0001,s);a.gain.linearRampToValueAtTime(v,s+Math.min(.02,d*.3));a.gain.exponentialRampToValueAtTime(.0004,s+d);o.connect(a).connect(dest||sortie);o.start(s);o.stop(s+d+.02);};
const chut=(f,d,v,q=1,type='bandpass')=>{if(!actif||!ctx)return;const s=ctx.currentTime,b=ctx.createBufferSource(),k=ctx.createBiquadFilter(),a=ctx.createGain();b.buffer=souffle;k.type=type;k.frequency.value=f;k.Q.value=q;a.gain.setValueAtTime(v,s);a.gain.exponentialRampToValueAtTime(.0005,s+d);b.connect(k).connect(a).connect(dest||sortie);b.start(s,Math.random()*1.5,d+.05);};
window.Sons={
  reveil(){try{if(!ctx){ctx=new(window.AudioContext||window.webkitAudioContext)();sortie=ctx.createGain();const lim=ctx.createDynamicsCompressor();lim.threshold.value=-12;lim.ratio.value=8;lim.attack.value=.002;lim.release.value=.15;sortie.connect(lim).connect(ctx.destination);sortie.gain.value=actif?1:0;souffle=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=souffle.getChannelData(0);for(let k=0;k<d.length;k++)d[k]=Math.random()*2-1;
    const b=ctx.createBufferSource(),f=ctx.createBiquadFilter();vent=ctx.createGain();b.buffer=souffle;b.loop=true;f.type='lowpass';f.frequency.value=420;vent.gain.value=0;b.connect(f).connect(vent).connect(sortie);b.start();}
    if(ctx.state=='suspended')ctx.resume().catch(()=>{});}catch(e){}},
  actif(v){actif=v;if(sortie)sortie.gain.value=v?1:0;},
  saut(){chut(900,.22,.1);note(260,520,.14,'sine',.06);}, elan(){chut(700,.45,.16,.7);note(300,760,.22,'sine',.07);}, feuilles(){chut(3200,.35,.17,.5);chut(1500,.2,.1,.6);}, bois(){note(170,90,.1,'triangle',.18);chut(500,.08,.12);},
  pas(q){q=='feuille'?chut(3400,.09,.035):q=='branche'||q=='pierre'?note(190,120,.05,'triangle',.05):chut(750,.07,.045);}, plouf(){chut(600,.6,.28,.5,'lowpass');note(300,90,.25,'sine',.09);}, rebond(){note(130,480,.28,'sine',.16);}, liane(){note(240,170,.2,'triangle',.07);chut(1200,.18,.08);},
  banane(n=0){[660,880,1100].forEach((f,i)=>note(f*(1+n*.02),0,.13,'triangle',.08,i*.06));}, or(){[523,659,784,1047,1319].forEach((f,i)=>note(f,0,.4,'triangle',.1,i*.1));}, lieu(){[392,494,587].forEach((f,i)=>note(f,0,.7,'sine',.08,i*.16));},
  cri(){for(let k=0;k<4;k++){note(330+k*45,560+k*60,.13,'sawtooth',.045,k*.26);note(620+k*50,380,.1,'triangle',.08,k*.26+.13);}},
  cote(p,f){if(ctx?.createStereoPanner&&actif){dest=ctx.createStereoPanner();dest.pan.value=Math.max(-1,Math.min(1,p));dest.connect(sortie);}try{f();}finally{dest=null;}}, // p : -1 à gauche, 1 à droite
  tir(a,v=1){const r=.95+Math.random()*.1,f=([900,1300,520,420,300][a]||900)*r;note([170,190,120,100,85][a]*r,38,[.09,.06,.2,.26,.22][a],'sine',[.2,.12,.4,.42,.34][a]*v);chut(4300*r,.022,[.1,.07,.14,.2,.04][a]*v,.5,'highpass');chut(f,[.1,.07,.28,.4,.3][a],[.3,.2,.5,.55,.4][a]*v,.5,'lowpass');note([520,680,240,190,160][a],[150,240,60,45,320][a],[.1,.07,.2,.28,.24][a],'triangle',.16*v);},
  vide(){note(900,700,.04,'square',.03);},pret(){note(760,980,.05,'square',.03);chut(2600,.04,.07);},elimine(){[587,880,1175].forEach((f,i)=>note(f,0,.22,'triangle',.11,i*.055));note(150,60,.16,'sine',.2);},alerte(v=1){note(1480,1480,.07,'square',.05*v);note(1480,1480,.07,'square',.05*v,.13);},recharge(){note(520,380,.06,'square',.03);note(700,900,.07,'square',.03,.16);},touche(t){note(t?1900:1300,t?2300:1200,.06,'square',.05);if(t)note(2500,0,.09,'square',.04,.05);},aie(){note(420,190,.16,'sawtooth',.07);chut(500,.12,.12);},
  boum(v=1){chut(260,.7,.8*v,.4,'lowpass');note(120,34,.5,'sine',.3*v);},poc(v=1){note(700,110,.25,'triangle',.14*v);},ramasse(){note(620,930,.09,'triangle',.09);note(930,1240,.1,'triangle',.08,.07);},
  toucan(){for(let k=0;k<3;k++)note(480,330,.12,'sawtooth',.02,k*.16);},
  ambiance(dt,nuit,vit){if(!ctx||!actif)return;vent.gain.value+=((.02+Math.min(.13,vit*.0065))-vent.gain.value)*Math.min(1,dt*4);proch-=dt;if(proch>0)return;proch=.6+Math.random()*3;const v=.008+Math.random()*.022;
    if(nuit>.6){for(let k=0;k<5;k++)note(4100+Math.random()*200,0,.035,'sine',v*.6,k*.07);return;}
    const f=1700+Math.random()*1700,n=2+Math.random()*4|0,s=Math.random();for(let k=0;k<n;k++)note(f*(s>.5?1+k*.08:1),f*(s>.3?1.25:.75),.08+s*.07,'sine',v,k*(.1+s*.09));}
};
}
