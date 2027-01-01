// Le Dernier Phare, règles du jeu sans affichage : le même fichier sert au jeu et aux simulations (../outils/phare-robot.js).
{
const TAU=Math.PI*2,mix=(a,b,k)=>a+(b-a)*k,bor=(x,a,b)=>Math.min(b,Math.max(a,x)),ecart=a=>Math.atan2(Math.sin(a),Math.cos(a)),hyp=Math.hypot;
const LAMPE={x:0,y:-74},ILE=66,LOIN=640; // lampe, rayon de l'île, distance d'arrivée
// Créatures : vie, vitesse, taille, dégâts, coût dans une vague, nuit et mer d'apparition
const BETES={ombre:{pv:54,v:30,r:17,d:1,c:2,n:0,m:0},filante:{pv:34,v:68,r:12,d:1,c:2.6,n:1,m:0},essaim:{pv:15,v:40,r:8,d:.34,c:4.5,n:2,m:0,g:7},meduse:{pv:48,v:25,r:18,d:1,c:3,n:3,m:0},carapace:{pv:150,v:19,r:24,d:2,c:6,n:3,m:0},spectre:{pv:64,v:36,r:17,d:1,c:4.5,n:1,m:1},sirene:{pv:120,v:26,r:18,d:1,c:6,n:2,m:1},
 bras:{pv:30,v:0,r:20,d:1,c:0},kraken:{pv:1150,v:0,r:58,d:0,c:0,boss:1},serpent:{pv:1050,v:60,r:34,d:2,c:0,boss:1},oeil:{pv:5600,v:0,r:56,d:0,c:0,boss:1}};
const BATEAUX=[{id:'barque',v:44,r:13,p:2},{id:'voilier',v:50,r:16,p:3},{id:'chalutier',v:38,r:18,p:5}];
// Améliorations de la partie : nombre maximal de fois
const DONS={lentille:5,large:4,portee:3,rotation:3,double:2,braise:3,eclat:3,givre:2,foudre:4,bouees:3,corne:3,repare:3,moisson:2,foyer:3,maree:2,sangfroid:2,mouettes:3,coup:2,vent:2,bouclier:2,critique:3,fanal:2};
// Atelier : améliorations gardées d'une partie à l'autre
const ATELIER={verre:[30,60,110,180,280],rouage:[20,45,80,130,200],mur:[60,140,280],souffle:[30,70,130,200],port:[25,55,100,160],atlas:[80,200]};
const MERS=[{nuits:7,force:1,boss:'kraken'},{nuits:7,force:1.2,boss:'serpent'},{nuits:7,force:1.36,boss:'oeil'}];
class Partie{
 constructor({mer=0,niv={},alea=Math.random,infini=false}={}){Object.assign(this,{mer,niv,A:alea,infini,nuit:0,dons:{},angle:-1.2,foc:.4,vie:0,eclats:0,sauves:0,perdus:0,tues:0,t:0,corneT:0,ev:[],etat:'choix',betes:[],bateaux:[],ondes:[],oiseaux:[],voile:0,id:0});this.vieMax=5+(niv.mur||0);this.vie=this.vieMax;}
 n(k){return this.dons[k]||0}
 dit(q,o){this.ev.push({q,...o})}
 // Trois propositions différentes, jamais une amélioration déjà au maximum
 tirage(){const L=Object.keys(DONS).filter(k=>this.n(k)<DONS[k]&&!(k=='repare'&&this.vie>=this.vieMax)),r=[];while(r.length<3+(this.niv.atlas>1?1:0)&&L.length)r.push(...L.splice(Math.floor(this.A()*L.length),1));return r}
 prend(k){this.dons[k]=this.n(k)+1;if(k=='repare')this.vie=Math.min(this.vieMax,this.vie+2)}
 commence(){const n=this.nuit,M=MERS[this.mer];Object.assign(this,{etat:'nuit',tn:0,duree:42+Math.min(n,9)*3.5,betes:[],bateaux:[],oiseaux:[],voile:0,abri:this.n('bouclier'),boss:null,prochB:1.5,prochBt:3,foudreT:2,oisT:3,corneT:Math.min(this.corneT,3)});
  this.force=M.force*(1+.19*n)*(this.infini?1.13**Math.max(0,n-6):1);this.budget=(36+27*n+(n>6?(n-6)*18:0))*Math.sqrt(M.force);this.reste=this.budget;this.nbt=3+Math.floor(n/2)+(n>6?1:0);this.grandeNuit=!this.infini&&n==M.nuits-1||this.infini&&n%7==6;if(this.grandeNuit){this.budget*=.62;this.reste=this.budget;this.nbt=3}this.bossFait=!this.grandeNuit}
 bete(id,a,d=LOIN,o={}){const B=BETES[id],b={id,B,i:++this.id,x:Math.cos(a)*d,y:Math.sin(a)*d,pv:B.pv*this.force,max:B.pv*this.force,v:B.v*(.9+this.A()*.2)*(1+.045*Math.min(this.nuit,20)+.07*this.mer),r:B.r,ph:this.A()*TAU,t:0,lum:0,feu:0,froid:0,etourdi:0,vx:0,vy:0,...o};this.betes.push(b);if(B.boss)this.boss=b;this.dit('vient',{id});return b}
 vague(){const n=this.nuit,k=Object.keys(BETES).filter(i=>BETES[i].c&&BETES[i].n<=n&&(BETES[i].m<=this.mer||this.infini)&&BETES[i].c<=this.reste+1);if(!k.length){this.reste=0;return}
  const id=k[Math.floor(this.A()*k.length)],B=BETES[id],a=this.A()*TAU;if(B.g){this.reste-=B.c;for(let i=0;i<B.g;i++)this.bete(id,a+(this.A()-.5)*.3,LOIN+this.A()*70)}else{const g=Math.min(1+Math.floor(this.A()*(1+n*.45)),Math.max(1,Math.floor(this.reste/B.c)));this.reste-=B.c*g;const s=this.A()<.4?TAU/g:.16;for(let i=0;i<g;i++)this.bete(id,a+i*s,LOIN+i*22)}}
 // Le faisceau : large et court quand on vise près, étroit, long et brûlant quand on vise loin
 faisceau(){const f=this.foc,v=this.voile>0?.35:1;return{demi:mix(.4,.105,f)*(1+.16*this.n('large')),long:mix(270,640,f)*(1+.13*this.n('portee')),dps:mix(24,66,f)*(1+.2*this.n('lentille'))*(1+.09*(this.niv.verre||0))*(1+f*.3*this.n('foyer'))*(this.vie<=2?1+.4*this.n('sangfroid'):1)*v}}
 blesse(b,q,src){if(b.pv<=0)return;if(b.id=='carapace'&&src=='large')q*=.14;if(b.id=='oeil'&&!b.ouvert)q*=.04;b.pv-=q;b.mal=.12;if(b.pv<b.max*.06*this.n('coup')&&!b.B.boss)b.pv=0;if(b.pv<=0)this.tue(b)}
 tue(b){this.tues++;this.dit('mort',{x:b.x,y:b.y,id:b.id,r:b.r});const e=b.B.boss?25:this.A()<.13+.05*this.n('moisson')?1:0;if(e)this.gagne(e,b);
  if(b.id=='meduse')this.boum(b.x,b.y,105,70*this.force);if(this.n('eclat')&&b.id!='meduse')this.boum(b.x,b.y,44+14*this.n('eclat'),(9+10*this.n('eclat'))*this.force);
  if(b.B.boss){for(const o of this.betes)if(o!=b&&o.pv>0){o.pv=0;this.dit('mort',{x:o.x,y:o.y,id:o.id,r:o.r})}this.boss=null;this.reste=0}}
 boum(x,y,r,q){this.dit('boum',{x,y,r});for(const o of this.betes)if(o.pv>0&&hyp(o.x-x,o.y-y)<r+o.r)this.blesse(o,q)}
 gagne(n,o){n=Math.round(n*(1+.35*this.n('moisson')));this.eclats+=n;this.dit('eclat',{n,x:o.x,y:o.y})}
 touche(q,o){if(this.abri>0){this.abri--;this.dit('abri',{x:o.x,y:o.y});return}this.vie=Math.max(0,Math.round((this.vie-q)*100)/100);this.dit('touche',{q,x:o.x,y:o.y});if(this.vie<.02){this.vie=0;this.etat='perdu';this.dit('fin',{gagne:false})}}
 sonne(){if(this.corneT>0||this.etat!='nuit')return false;this.corneT=this.corneMax();const R=230+45*this.n('corne');this.dit('corne',{R});for(const b of this.betes){const d=hyp(b.x,b.y);if(d<R+b.r&&!b.B.boss&&b.id!='bras'){const k=1-d/(R+80);b.vx+=b.x/d*(330+260*k);b.vy+=b.y/d*(330+260*k);b.etourdi=.5+.6*this.n('corne');this.blesse(b,(8+14*this.n('corne'))*this.force)}else if(b.id=='bras')this.blesse(b,30*this.force)}return true}
 corneMax(){return 15*(1-.1*(this.niv.souffle||0))*(1-.12*this.n('corne'))}
 eclaire(x,y,r,F){const dx=x-LAMPE.x,dy=y-LAMPE.y,d=hyp(dx,dy);if(d>F.long+r)return 0;const m=Math.atan2(r*.7,Math.max(r,d));for(const[a,k]of this.rayons)if(Math.abs(ecart(Math.atan2(dy,dx)-a))<F.demi*k+m)return k==1?1:.5;return 0}
 tick(dt,cmd={}){this.ev.length=0;if(this.etat!='nuit')return;this.t+=dt;this.tn+=dt;const A=this.A;
  const vr=(3.1+.8*this.n('rotation')+.3*(this.niv.rouage||0))*dt;if(cmd.angle!==undefined)this.angle+=bor(ecart(cmd.angle-this.angle),-vr,vr);else if(cmd.tourne)this.angle+=cmd.tourne*vr*.8;if(cmd.foc!==undefined)this.foc+=bor(cmd.foc-this.foc,-dt*3.5,dt*3.5);this.voile=Math.max(0,this.voile-dt);this.corneT=Math.max(0,this.corneT-dt);if(cmd.corne)this.sonne();
  const F=this.F=this.faisceau();this.rayons=[[this.angle,1]];if(this.n('double')){this.rayons.push([this.angle+Math.PI,.5+.1*this.n('double')]);if(this.n('double')>1)this.rayons.push([this.angle+Math.PI/2,.5],[this.angle-Math.PI/2,.5])}
  // Arrivées
  if(this.reste>.9&&this.tn>this.prochB){this.vague();const p=1-this.reste/this.budget;this.prochB=Math.max(this.tn+.9,this.duree*.93*p)+A()*.8}
  if(this.nbt>0&&this.tn>this.prochBt){this.nbt--;this.prochBt=this.tn+this.duree/(4+this.nuit/2)*(.8+A()*.5);const B=BATEAUX[Math.floor(A()*Math.min(3,1.4+this.nuit*.4+this.mer*.6))],a=A()*TAU;this.bateaux.push({B,i:++this.id,x:Math.cos(a)*LOIN,y:Math.sin(a)*LOIN,a:a+Math.PI,pv:1,lum:0,ph:A()*9,s:0});this.dit('bateau',{})}
  if(!this.bossFait&&this.tn>this.duree*.35){this.bossFait=true;const id=this.infini?['kraken','serpent','oeil'][Math.floor(this.nuit/7)%3]:MERS[this.mer].boss;this.bete(id,A()*TAU,id=='serpent'?LOIN:id=='oeil'?390:400,{t:0,ouvert:false});this.dit('boss',{id})}
  // Lumières d'appoint
  const nb=this.n('bouees');this.bouees=[];for(let i=0;i<nb*2;i++){const a=this.t*.45+i/(nb*2)*TAU;this.bouees.push({x:Math.cos(a)*215,y:Math.sin(a)*215})}
  if(this.n('foudre')&&(this.foudreT-=dt)<0){this.foudreT=3.2-.55*this.n('foudre');const c=this.betes.filter(b=>b.pv>0&&hyp(b.x,b.y)<470).sort((a,b)=>hyp(a.x,a.y)-hyp(b.x,b.y))[0];if(c){this.dit('foudre',{x:c.x,y:c.y});this.blesse(c,42*this.force)}}
  if(this.n('mouettes')&&(this.oisT-=dt)<0){this.oisT=4.2-this.n('mouettes');this.oiseaux.push({x:LAMPE.x,y:LAMPE.y,a:A()*TAU,t:4})}
  for(const o of this.oiseaux){o.t-=dt;const c=this.betes.filter(b=>b.pv>0).sort((a,b)=>hyp(a.x-o.x,a.y-o.y)-hyp(b.x-o.x,b.y-o.y))[0];if(c){o.a+=bor(ecart(Math.atan2(c.y-o.y,c.x-o.x)-o.a),-dt*6,dt*6);if(hyp(c.x-o.x,c.y-o.y)<c.r+10){this.blesse(c,30*this.force);o.t=0;this.dit('bec',{x:c.x,y:c.y})}}o.x+=Math.cos(o.a)*240*dt;o.y+=Math.sin(o.a)*240*dt}this.oiseaux=this.oiseaux.filter(o=>o.t>0);
  // Bateaux : ils avancent vite dans la lumière, presque pas dans le noir
  const sir=this.betes.filter(b=>b.id=='sirene'&&b.pv>0);for(const b of this.bateaux){const l=this.eclaire(b.x,b.y,b.B.r,F)>0;b.lum=bor(b.lum+(l?dt*4:-dt*1.3),0,1);let vx=-b.x,vy=-b.y;const s=sir.find(s=>hyp(s.x-b.x,s.y-b.y)<260);if(s&&b.lum<.5){vx=s.x-b.x;vy=s.y-b.y}const d=hyp(vx,vy)||1;b.a+=ecart(Math.atan2(vy,vx)-b.a)*Math.min(1,dt*3);const v=b.B.v*(1+.12*(this.niv.port||0))*(1+.25*this.n('vent'))*mix(.24+.14*this.n('vent'),1,b.lum)*(this.tn>this.duree+8?1.6:1);b.s=v;b.x+=vx/d*v*dt;b.y+=vy/d*v*dt;if(hyp(b.x,b.y)<ILE+6){b.pv=0;b.ok=1;this.sauves++;this.gagne(b.B.p+(this.niv.port||0)*.5,b);this.dit('sauve',{x:b.x,y:b.y})}
   if(this.n('fanal'))for(const o of this.betes)if(hyp(o.x-b.x,o.y-b.y)<70+20*this.n('fanal'))this.blesse(o,(14+12*this.n('fanal'))*dt)}
  // Créatures
  for(const b of this.betes){if(b.pv<=0)continue;b.t+=dt;b.mal=Math.max(0,(b.mal||0)-dt);const e=this.eclaire(b.x,b.y,b.r,F);b.lum=bor(b.lum+(e?dt*6:-dt*3),0,1);
   if(e){let q=F.dps*e*dt;if(this.n('critique')&&A()<dt*(1.1*this.n('critique'))){q+=F.dps*.9;this.dit('crit',{x:b.x,y:b.y})}if(this.n('braise'))b.feu=2.6;if(this.n('givre'))b.froid=.6;if(this.n('maree')&&!b.B.boss&&b.id!='bras'){const d=hyp(b.x,b.y);b.vx+=b.x/d*44*this.n('maree')*dt*3;b.vy+=b.y/d*44*this.n('maree')*dt*3}this.blesse(b,q,F.demi>.26&&!this.n('foyer')?'large':'')}
   if(b.feu>0){b.feu-=dt;this.blesse(b,(4+5*this.n('braise'))*this.force*dt)}b.froid=Math.max(0,b.froid-dt);b.etourdi=Math.max(0,b.etourdi-dt);for(const o of this.bouees)if(hyp(o.x-b.x,o.y-b.y)<62+b.r)this.blesse(b,(16+9*nb)*this.force*dt);if(b.pv<=0)continue;
   b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=Math.exp(-3.4*dt);b.vy*=Math.exp(-3.4*dt);let v=b.v*(b.froid>0?1-.27*this.n('givre'):1)*(b.etourdi>0?.1:1),d=hyp(b.x,b.y),a=Math.atan2(-b.y,-b.x);
   if(b.id=='kraken'){const s=Math.atan2(b.y,b.x)+dt*.09*(b.i%2?1:-1);b.x=Math.cos(s)*395;b.y=Math.sin(s)*395;if((b.p=(b.p??2)-dt)<0){b.p=b.pv<b.max*.5?4.4:5.6;const g=b.pv<b.max*.4?3:2,z=A()*TAU;for(let i=0;i<g;i++)this.bete('bras',z+i*TAU/g+(A()-.5)*.6,150+A()*30);if(A()<.5)this.bete('ombre',s+.3,430);this.dit('grogne',{})}continue}
   if(b.id=='bras'){if(b.t>4.4){b.pv=0;this.touche(1,b);this.dit('claque',{x:b.x,y:b.y})}continue}
   if(b.id=='serpent'){b.fuite=(b.fuite||0)-dt;const s=Math.atan2(b.y,b.x),R=b.fuite>0?560:20,cap=Math.atan2(Math.sin(s+(b.fuite>0?.5:1.25))*Math.max(R,d-95)-b.y,Math.cos(s+(b.fuite>0?.5:1.25))*Math.max(R,d-95)-b.x);b.a=b.a===undefined?cap:b.a+bor(ecart(cap-b.a),-dt*1.8,dt*1.8);v=60*(b.lum>.5?.5:1)*(b.fuite>0?2:1);b.x+=Math.cos(b.a)*v*dt;b.y+=Math.sin(b.a)*v*dt;b.q=b.q||[];if(!b.q.length||hyp(b.q[0][0]-b.x,b.q[0][1]-b.y)>9){b.q.unshift([b.x,b.y]);b.q.length=Math.min(b.q.length,46)}if((b.p=(b.p??5)-dt)<0){b.p=5.5;this.bete(A()<.5?'filante':'spectre',s+(A()-.5),LOIN)}if(d<ILE+30&&!(b.fuite>0)){this.touche(1,b);b.fuite=6}continue}
   if(b.id=='oeil'){b.p=(b.p??2.4)-dt;if(b.p<0){b.ouvert=!b.ouvert;b.p=b.ouvert?4.2:2.4;b.vu=0;if(!b.ouvert){const s=Math.atan2(b.y,b.x)+1.2+A()*3.8;b.x=Math.cos(s)*390;b.y=Math.sin(s)*390;for(let i=0;i<4;i++)this.bete(['ombre','filante','spectre','meduse'][Math.floor(A()*4)],A()*TAU,LOIN-60);this.dit('grogne',{})}}if(b.ouvert){b.vu+=e?-dt*1.5:dt;if(b.vu>1.9){b.vu=-9;this.voile=3;this.touche(1,{x:0,y:0});this.dit('regard',{x:b.x,y:b.y})}}continue}
   // Cible : un bateau proche, sinon le phare
   let c=null,m=165;if(b.id!='sirene')for(const o of this.bateaux){const D=hyp(o.x-b.x,o.y-b.y);if(o.pv>0&&D<m&&D<d){m=D;c=o}}if(c)a=Math.atan2(c.y-b.y,c.x-b.x);
   if(b.id=='sirene'){if(d<330){a=Math.atan2(b.y,b.x)+Math.PI/2;v*=.6}}
   if(b.id=='filante')a+=Math.sin(b.t*4+b.ph)*.95;if(b.id=='essaim')a+=Math.sin(b.t*3+b.ph*3)*.7;if(b.id=='ombre'||b.id=='meduse')a+=Math.sin(b.t*1.3+b.ph)*.35;
   if(b.id=='spectre'&&b.lum>.6&&(b.saut||0)<=0){b.saut=3.4;const s=Math.atan2(b.y,b.x)+(A()<.5?-1:1)*(.7+A()*.6);this.dit('saut',{x:b.x,y:b.y});b.x=Math.cos(s)*d;b.y=Math.sin(s)*d;b.lum=0}b.saut=(b.saut||0)-dt;
   b.x+=Math.cos(a)*v*dt;b.y+=Math.sin(a)*v*dt;b.a=a;if(c&&hyp(c.x-b.x,c.y-b.y)<c.B.r+b.r*.7){c.pv=0;this.perdus++;b.pv-=b.max*.4;this.dit('coule',{x:c.x,y:c.y});if(b.pv<=0)this.tue(b)}
   if(hyp(b.x,b.y)<ILE+b.r*.5&&b.pv>0){b.pv=0;this.touche(b.B.d,b)}if(this.etat!='nuit')return}
  this.betes=this.betes.filter(b=>b.pv>0);this.bateaux=this.bateaux.filter(b=>b.pv>0);
  if(this.reste<=.9&&this.nbt<=0&&this.bossFait&&!this.boss&&!this.betes.length&&!this.bateaux.length){this.nuit++;this.gagne(2+this.nuit,{x:0,y:-120});if(!this.infini&&this.nuit>=MERS[this.mer].nuits){this.etat='gagne';this.dit('fin',{gagne:true})}else{this.etat='choix';this.dit('aube',{})}}
 }
}
const M={Partie,BETES,BATEAUX,DONS,ATELIER,MERS,LAMPE,ILE,LOIN,ecart,mix,bor,TAU};if(typeof module!='undefined')module.exports=M;else window.Moteur=M;
}
