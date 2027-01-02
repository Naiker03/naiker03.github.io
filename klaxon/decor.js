// Les graphismes : perspective isométrique calculée (sol, immeubles, arbres, véhicules en volume), ombres, nuit, pluie et neige.
const Decor=(()=>{
const{DX,DY,ARRET,VOIE,DEMI,PASSAGE,hasard}=Moteur,K=Math.SQRT1_2,TAU=Math.PI*2;
const THEMES={
 jour:{amb:[.68,.71,.79],sol:[.58,.52,.42],L:[-.5,.4,.8],ombre:'rgba(22,32,66,.34)',herbe:[126,172,92],route:[82,86,98],trottoir:[205,201,192],feuilles:[[88,150,70],[112,168,78],[70,134,76]],nuages:1,nuit:0},
 matin:{amb:[.68,.68,.80],sol:[.68,.52,.36],L:[-.66,.42,.6],ombre:'rgba(44,34,84,.32)',herbe:[134,172,98],route:[88,88,102],trottoir:[214,203,192],feuilles:[[240,176,190],[120,166,84],[246,196,204]],nuages:1,nuit:0},
 soir:{amb:[.63,.56,.70],sol:[.92,.56,.28],L:[-.74,.42,.45],ombre:'rgba(48,18,74,.42)',herbe:[128,146,84],route:[92,84,98],trottoir:[204,188,178],feuilles:[[196,118,52],[170,138,60],[206,146,62]],nuit:.45},
 nuit:{amb:[.30,.35,.58],sol:[.08,.10,.17],L:[-.5,.4,.8],ombre:'rgba(4,6,26,.35)',herbe:[92,132,92],route:[88,92,112],trottoir:[168,172,188],feuilles:[[72,122,84],[84,132,88],[62,108,86]],nuit:1},
 pluie:{amb:[.66,.72,.80],sol:[.10,.10,.10],L:[-.3,.3,.9],ombre:'rgba(20,28,48,.12)',herbe:[104,150,96],route:[62,70,84],trottoir:[172,177,182],feuilles:[[74,128,78],[92,144,84],[62,116,80]],nuit:.35,pluie:1,mouille:1},
 orage:{amb:[.31,.36,.55],sol:[.06,.07,.11],L:[-.3,.3,.9],ombre:'rgba(4,6,22,.25)',herbe:[84,122,90],route:[66,74,96],trottoir:[146,152,170],feuilles:[[64,108,82],[74,118,84],[56,96,80]],nuit:1,pluie:1.5,mouille:1,eclairs:1},
 neige:{amb:[.74,.79,.91],sol:[.28,.25,.20],L:[-.55,.4,.72],ombre:'rgba(52,74,128,.26)',herbe:[234,240,248],route:[116,122,136],trottoir:[226,230,238],feuilles:[[74,122,104],[88,134,112],[66,110,98]],nuit:.12,neige:1}};
let T=THEMES.jour,Z=10,Lx=0,Ly=0,Lz=1,SX=0,SY=0,cache=new Map();
const px=(x,y)=>(x-y)*K,py=(x,y,z=0)=>(x+y)*.5-z*K;
const rgb=c=>`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`,mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),mul=(c,k)=>c.map(v=>Math.min(255,v*k));
function eclaire(c,nx,ny,nz,plus=1){const d=Math.max(0,nx*Lx+ny*Ly+nz*Lz);return c.map((v,i)=>Math.min(255,v*(T.amb[i]*plus+T.sol[i]*d)))}
function theme(n){T=THEMES[n];const l=Math.hypot(...T.L);[Lx,Ly,Lz]=T.L.map(v=>v/l);SX=-Lx/Lz;SY=-Ly/Lz;cache.clear()}
function toile(l,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(l));c.height=Math.max(1,Math.ceil(h));return c}
const poly=(g,P)=>{g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()};

// ---------- volumes des véhicules ----------
// Une coque est une suite de coupes {x, l demi-largeur, b bas, e épaule, h haut}, reliées entre elles.
function coque(F,S,c,o={}){const sec=s=>[[s.x,-s.l,s.b],[s.x,-s.l,s.e],[s.x,-s.l*(s.r||.86),s.h],[s.x,s.l*(s.r||.86),s.h],[s.x,s.l,s.e],[s.x,s.l,s.b]],n=o.n||0;
 for(let i=1;i<S.length;i++){const A=sec(S[i-1]),B=sec(S[i]);for(let k=0;k<5;k++)F.push({p:[A[k],A[k+1],B[k+1],B[k]],c:o.fn?o.fn(i,k)||c:c,n,o:[(S[i-1].x+S[i].x)/2,0,(S[i].b+S[i].h)/2]})}
 const mx=(S[0].x+S[S.length-1].x)/2,f=S[0],l=S[S.length-1];F.push({p:sec(f),c,n,o:[mx,0,(f.b+f.h)/2]},{p:sec(l),c,n,o:[mx,0,(l.b+l.h)/2]})}
const cadre=(F,p,c,n,e)=>F.push({p,c,n,deco:1,e});
function roues(F,xs,l,r){for(const x of xs)for(const s of[-1,1]){const d=(R,y)=>Array.from({length:16},(_,i)=>{const a=i/16*TAU*s;return[x+Math.cos(a)*R,s*y,r+Math.sin(a)*R]});
  cadre(F,d(r*1.16,l*1.002),[26,27,32],.4);cadre(F,d(r,l*1.006),[36,37,42],.41);cadre(F,d(r*.58,l*1.01),[176,182,192],.42);cadre(F,d(r*.2,l*1.012),[80,84,92],.43)}}
const VITRE=[58,82,108],COUL=[[232,234,238],[62,68,80],[204,54,48],[48,104,178],[38,142,138],[236,178,58],[172,180,190],[44,96,74],[226,118,54],[126,72,122]];
function vitres(F,x0,x1,z0,z1,l0,l1,n,N){for(const s of[-1,1])for(let i=0;i<N;i++){const a=x0+(x1-x0)*(i+.07)/N,b=x0+(x1-x0)*(i+.93)/N,P=[[a,s*l0,z0],[b,s*l0,z0],[b,s*l1,z1],[a,s*l1,z1]];cadre(F,s>0?P:P.reverse(),VITRE,n,'vitre')}}
function voitures(type,t){const F=[],M=Moteur.TYPES[type],a=M.long/2,l=M.larg/2;let c=COUL[t%COUL.length];
 if(type=='taxi')c=[250,196,36];
 const phares=(z,w=.3,h=.24,x=a)=>{for(const s of[-1,1]){const y=s*l*.64;const f=(X,sg,col,e)=>{const P=[[X,y-w,z],[X,y+w,z],[X,y+w,z+h],[X,y-w,z+h]];cadre(F,sg>0?P:P.reverse(),col,.5,e)};f(x+.02,1,[255,248,220],'phare');f(-x-.02,-1,[206,36,34],'phare')}};
 if(type=='citadine'||type=='berline'||type=='suv'||type=='taxi'){
  const su=type=='suv',ci=type=='citadine',H=su?1.25:1.08,G=su?.42:.32;
  coque(F,[{x:-a,l:l*.84,b:G+.12,e:H*.72,h:H*.86},{x:-a*.93,l:l*.95,b:G,e:H*.84,h:H},{x:-a*.6,l,b:G,e:H*.86,h:H+.03},{x:a*.2,l,b:G,e:H*.85,h:H+.02},{x:a*.6,l:l*.99,b:G,e:H*.78,h:H*.93},{x:a*.9,l:l*.93,b:G,e:H*.68,h:H*.8},{x:a,l:l*.78,b:G+.14,e:H*.56,h:H*.66}],c);
  const R=su?2.02:ci?1.78:1.66,q0=ci||su?-a*.9:-a*.68,q1=ci||su?-a*.74:-a*.4,q2=a*.06,q3=a*.44,b=l*.88,u=l*.72;
  const p=(x,y,z)=>[x,y,z];const A=[p(q0,-b,H),p(q3,-b,H*.97),p(q3,b,H*.97),p(q0,b,H)],B=[p(q1,-u,R),p(q2,-u,R),p(q2,u,R),p(q1,u,R)];
  F.push({p:[A[0],A[1],B[1],B[0]],c,n:1},{p:[A[2],A[3],B[3],B[2]],c,n:1},{p:[A[1],A[2],B[2],B[1]],c:VITRE,n:1,e:'vitre'},{p:[A[3],A[0],B[0],B[3]],c:VITRE,n:1,e:'vitre'},{p:[B[0],B[1],B[2],B[3]],c:mul(c,1.04),n:1.3});
  const L=(q,w,z)=>q.map(([i,j])=>{const k=(z-H)/(R-H);return 0});
  for(const s of[-1,1]){const f=(x,k)=>[x,s*(b+(u-b)*k+.012),H+(R-H)*k],e0=q0+(q1-q0)*.86+.12,m=(q1+q2)/2+.1;const V=[[f(q0+.34,.12),f(m-.06,.12),f(m-.06,.86),f(e0+.14,.86)],[f(m+.06,.12),f(q3-.36,.12),f(q2-.04,.86),f(m+.06,.86)]];for(const P of V)cadre(F,s>0?P:P.reverse(),VITRE,1.1,'vitre');
   const w=.022,lg=(x0,z0,x1,z1)=>{const P=[[x0,s*l*1.003,z0],[x1,s*l*1.003,z0],[x1,s*l*1.003,z1],[x0,s*l*1.003,z1]];cadre(F,s>0?P:P.reverse(),mul(c,.62),.3)};lg(m-w,G+.1,m+w,H*.84);lg(q3*.9-w,G+.1,q3*.9+w,H*.82);lg(m+.12,H*.7,m+.42,H*.74)}
  if(su)for(const s of[-1,1])F.push({p:[[q1+.1,s*u*.9-.05,R+.06],[q2-.1,s*u*.9-.05,R+.06],[q2-.1,s*u*.9+.05,R+.06],[q1+.1,s*u*.9+.05,R+.06]],c:[70,74,82],n:1.5});
  else if(ci||t%3==0){cadre(F,[[q1+.3,-u*.6,R+.01],[q2-.25,-u*.6,R+.01],[q2-.25,u*.6,R+.01],[q1+.3,u*.6,R+.01]],[48,56,70],1.4,'vitre')}
  if(type=='taxi'){const m=(q1+q2)/2;coque(F,[{x:m-.2,l:.5,b:R,e:R+.2,h:R+.3},{x:m+.2,l:.5,b:R,e:R+.2,h:R+.3}],[255,250,226],{n:2});
   for(const s of[-1,1])for(let i=0;i<12;i++){const x=-a*.56+i*.26,z=H*.6+(i%2)*.1,P=[[x,s*l*1.004,z],[x+.26,s*l*1.004,z],[x+.26,s*l*1.004,z+.1],[x,s*l*1.004,z+.1]];cadre(F,s>0?P:P.reverse(),[34,34,38],.35)}}
  roues(F,[-a*.6,a*.62],l,su?.48:.42);phares(H*.5)}
 else if(type=='bus'){const c2=[[214,58,50],[38,112,186],[52,146,98]][t%3],H=3;
  coque(F,[{x:-a,l:l*.95,b:.42,e:H-.35,h:H-.1,r:.9},{x:-a+.2,l,b:.34,e:H-.25,h:H,r:.9},{x:a-.25,l,b:.34,e:H-.25,h:H,r:.9},{x:a,l:l*.94,b:.42,e:H-.4,h:H-.14,r:.9}],[238,236,228],{fn:(i,k)=>k==2?[246,245,240]:null});
  for(const s of[-1,1]){const P=[[-a+.05,s*l*1.002,.5],[a-.05,s*l*1.002,.5],[a-.05,s*l*1.002,1.25],[-a+.05,s*l*1.002,1.25]];cadre(F,s>0?P:P.reverse(),c2,.2)}
  vitres(F,-a+.5,a-.5,1.42,2.55,l*1.005,l*1.005,.3,7);
  cadre(F,[[a+.02,-l*.84,1.15],[a+.02,l*.84,1.15],[a+.02,l*.84,2.5],[a+.02,-l*.84,2.5]],VITRE,.4,'vitre');cadre(F,[[-a-.02,l*.7,1.6],[-a-.02,-l*.7,1.6],[-a-.02,-l*.7,2.5],[-a-.02,l*.7,2.5]],VITRE,.4,'vitre');
  for(const x of[-a*.5,a*.3])coque(F,[{x:x-.9,l:.75,b:H,e:H+.18,h:H+.28},{x:x+.9,l:.75,b:H,e:H+.18,h:H+.28}],[206,208,206],{n:2});
  roues(F,[-a*.58,a*.62],l,.52);phares(.66,.28,.22)}
 else{const fo=type=='fourgon',am=type=='ambulance',ca=type=='camion',H=ca?3.3:2.5;if(am)c=[246,246,244];
  const cab=ca?a-2.5:a-1.9,co=ca?[[236,234,226],[226,150,54],[88,136,176]][t%3]:c;
  if(ca)coque(F,[{x:-a,l:l*.9,b:.5,e:.72,h:.8},{x:cab+.2,l:l*.9,b:.5,e:.72,h:.8}],[54,58,66],{n:-.5});
  coque(F,[{x:-a,l:l*.99,b:ca?.8:.38,e:H-.2,h:H-.04,r:.93},{x:-a+.15,l,b:ca?.8:.34,e:H-.16,h:H,r:.93},{x:cab-(ca?.25:0),l,b:ca?.8:.34,e:H-.16,h:H,r:.93}],co);
  const h2=ca?2.55:1.3,R=ca?2.6:2.36;
  if(ca)coque(F,[{x:cab,l:l*.96,b:.42,e:2.2,h:2.5,r:.88},{x:a-.55,l:l*.96,b:.42,e:2.1,h:2.42,r:.86},{x:a-.1,l:l*.93,b:.42,e:1.3,h:1.42,r:.94},{x:a,l:l*.9,b:.5,e:1.1,h:1.2,r:.94}],[[204,54,48],[48,104,178],[232,234,238]][t%3],{n:.1,fn:(i,k)=>i==2&&k>0&&k<4?VITRE:null});
  else coque(F,[{x:cab,l,b:.34,e:R-.16,h:R,r:.92},{x:a-1.5,l:l*.99,b:.34,e:R-.3,h:R-.1,r:.88},{x:a-.72,l:l*.97,b:.34,e:1.28,h:1.4,r:.92},{x:a-.1,l:l*.92,b:.36,e:.98,h:1.1,r:.92},{x:a,l:l*.84,b:.48,e:.82,h:.92,r:.92}],c,{n:.1,fn:(i,k)=>i==2&&k>0&&k<4?VITRE:null});
  for(const s of[-1,1]){const y=s*l*1.006,P=ca?[[cab+.35,y*.965,1.35],[a-.75,y*.965,1.35],[a-.85,y*.965,2.1],[cab+.35,y*.965,2.1]]:[[cab+.1,y,1.32],[a-.95,y*.985,1.32],[a-1.5,y*.985,2],[cab+.1,y,2]];cadre(F,s>0?P:P.reverse(),VITRE,.6,'vitre');
   const bande=(x0,x1,z0,z1,col,n=.3)=>{const P=[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]];cadre(F,s>0?P:P.reverse(),col,n)};
   if(am){bande(-a+.05,a-.9,.86,1.2,[214,48,44]);bande(-a+.05,cab,1.28,1.36,[40,92,178]);bande(-a+1.1,-a+1.45,1.5,2.2,[40,92,178]);bande(-a+.92,-a+1.63,1.68,2.02,[40,92,178],.31)}
   else if(ca){bande(-a+.1,cab-.35,1.1,1.5,mul(co,.72));for(let i=1;i<6;i++)bande(-a+i*(cab+a)/6,-a+i*(cab+a)/6+.05,.9,H-.3,mul(co,.86),.32)}
   else if(fo)bande(-a+.2,cab-.1,.95,1.05,mul(c,.7))}
  if(am){coque(F,[{x:cab-.2,l:l*.8,b:H-.02,e:H+.2,h:H+.3},{x:cab+.15,l:l*.8,b:H-.02,e:H+.2,h:H+.3}],[64,120,226],{n:2});cadre(F,[[-a+1.2,-.14,H+.01],[-a+2.5,-.14,H+.01],[-a+2.5,.14,H+.01],[-a+1.2,.14,H+.01]],[214,48,44],1.5);cadre(F,[[-a+1.71,-.65,H+.01],[-a+1.99,-.65,H+.01],[-a+1.99,.65,H+.01],[-a+1.71,.65,H+.01]],[214,48,44],1.5)}
  roues(F,ca?[-a*.72,-a*.46,a*.66]:[-a*.6,a*.6],l,ca?.56:.48);phares(ca?.68:.6)}
 return F}
const modeles={};
function sprite(type,t,ang){const N=96,i=((Math.round(ang/TAU*N)%N)+N)%N,cle=type+'/'+t+'/'+i;let s=cache.get(cle);if(s)return s;
 const F=modeles[type+t]||(modeles[type+t]=voitures(type,t)),a=i/N*TAU,ca=Math.cos(a),sa=Math.sin(a),R=Moteur.TYPES[type].long*.56+.8,c=toile(R*2*Z,(R*1.5+3)*Z),g=c.getContext('2d'),ox=R*Z,oy=(R*.75+2.9)*Z;
 const D=[];for(const f of F){const P=f.p.map(([x,y,z])=>[x*ca-y*sa,x*sa+y*ca,z]);let nx=0,ny=0,nz=0;for(let k=0;k<P.length;k++){const A=P[k],B=P[(k+1)%P.length];nx+=(A[1]-B[1])*(A[2]+B[2]);ny+=(A[2]-B[2])*(A[0]+B[0]);nz+=(A[0]-B[0])*(A[1]+B[1])}
  let l=Math.hypot(nx,ny,nz)||1;const q=f.o||[0,0,.9],w=[q[0]*ca-q[1]*sa,q[0]*sa+q[1]*ca,q[2]],c0=P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length,a[2]+p[2]/P.length],[0,0,0]);if(nx*(c0[0]-w[0])+ny*(c0[1]-w[1])+nz*(c0[2]-w[2])<0)l=-l;nx/=l;ny/=l;nz/=l;if(nx*.5+ny*.5+nz*K<=.01)continue;
  const m=P.reduce((q,p)=>q+p[0]*.5+p[1]*.5+p[2]*K,0)/P.length;D.push({f,P,nx,ny,nz,m})}
 D.sort((A,B)=>(A.f.n|0)-(B.f.n|0)||(A.f.deco?1:0)-(B.f.deco?1:0)||(A.f.deco?A.f.n-B.f.n:0)||A.m-B.m);
 g.lineJoin='round';for(const{f,P,nx,ny,nz}of D){const Q=P.map(p=>[ox+px(p[0],p[1])*Z,oy+py(p[0],p[1],p[2])*Z]);poly(g,Q);let col=eclaire(f.c,nx,ny,nz,1.14+T.nuit*.55);
  if(f.e=='vitre'){const ys=Q.map(q=>q[1]),G=g.createLinearGradient(0,Math.min(...ys),0,Math.max(...ys)+.1);const ci=T.nuit>.8?[92,112,150]:[178,208,232];G.addColorStop(0,rgb(mix(col,eclaire(ci,0,0,1),.62)));G.addColorStop(.55,rgb(mix(col,ci,.16)));G.addColorStop(1,rgb(mul(col,.72)));g.fillStyle=G}
  else if(f.e=='phare')g.fillStyle=rgb(f.c);else g.fillStyle=rgb(col);
  g.fill();if(!f.deco){g.strokeStyle=g.fillStyle;g.lineWidth=.7;g.stroke()}}
 s={c,ox,oy};cache.set(cle,s);return s}

// ---------- immeubles ----------
// Un repère par face : gauche (sud), droite (est) et toit ; on y peint ensuite comme sur une feuille à plat.
const faceG=(g,x0,y1,z)=>g.transform(K,.5,0,K,px(x0,y1),py(x0,y1,z)),faceD=(g,x1,y1,z)=>g.transform(K,-.5,0,K,px(x1,y1),py(x1,y1,z)),dessus=(g,x,y,z)=>g.transform(K,.5,-K,.5,px(x,y),py(x,y,z));
const avec=(g,f,d)=>{g.save();f();d();g.restore()};
const LG=()=>[0,1,0],LD=()=>[1,0,0];
function boite(g,x,y,z,l,p,h,c,o={}){avec(g,()=>faceG(g,x,y+p,z+h),()=>{g.fillStyle=rgb(eclaire(c,0,1,0));g.fillRect(0,0,l+.02,h)});avec(g,()=>faceD(g,x+l,y+p,z+h),()=>{g.fillStyle=rgb(eclaire(c,1,0,0));g.fillRect(0,0,p,h)});avec(g,()=>dessus(g,x,y,z+h),()=>{g.fillStyle=rgb(eclaire(o.toit||c,0,0,1));g.fillRect(0,0,l,p)})}
const MURS={creme:[[238,222,190],[232,206,170],[242,230,208],[222,196,164],[214,222,214],[240,208,186]],brique:[[178,92,72],[164,82,66],[192,112,84],[150,92,80]],beton:[[206,208,212],[188,194,202],[224,220,212],[174,186,198]],verre:[[96,156,190],[120,176,178],[150,150,160],[196,160,120]]};
const ENSEIGNES=['CAFÉ','BAKKAL','PIZZA','FLEURS','HOTEL','RADIO','PHARMA','KEBAP','BOOKS','TAXI','CINÉMA','ÇAY','MARKET','MUSIC'],STORES=[[204,62,54],[40,120,150],[58,142,92],[232,160,48],[126,76,140],[46,76,128]];
const fenLum=r=>r<.6?[255,214,138]:r<.85?[255,232,184]:[186,214,255];
function facade(g,l,h,st,n,c,R,graine){const r=hasard(graine),lum=p=>rgb(eclaire(p,...n)),nuit=T.nuit,et=st=='verre'?1.75:2.35,rdc=Math.min(h,2.9),murs=eclaire(c,...n);
 const G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,rgb(mul(murs,1.05)));G.addColorStop(1,rgb(mul(murs,.84)));g.fillStyle=G;g.fillRect(0,0,l+.02,h);
 const allume=()=>r()<(nuit>.8?(st=='verre'?.24:.42):nuit>.3?.26:0);
 const vitre=(x,y,w,H)=>{if(allume()){const c=fenLum(r());g.fillStyle=rgb(mul(c,.82+r()*.18));g.fillRect(x,y,w,H);g.fillStyle='rgba(120,70,30,.28)';if(r()<.5)g.fillRect(x,y,w*.28,H);return}
  const ci=eclaire(st=='verre'?mix(c,[190,222,240],.45):[150,186,214],0,0,1),b=eclaire(st=='verre'?mul(c,.52):[52,72,96],...n),q=g.createLinearGradient(x,y,x+w*.4,y+H);q.addColorStop(0,rgb(mix(b,ci,.62)));q.addColorStop(.5,rgb(mix(b,ci,.22)));q.addColorStop(1,rgb(b));g.fillStyle=q;g.fillRect(x,y,w,H)};
 const H0=h-rdc;
 if(st=='verre'){const N=Math.max(3,Math.round(l/1.25)),w=l/N,M=Math.max(1,Math.round(H0/et)),e=H0/M;for(let j=0;j<M;j++)for(let i=0;i<N;i++){vitre(i*w+.05,j*e+.06,w-.1,e-.12);if(r()<.16){g.fillStyle='rgba(255,255,255,.16)';g.fillRect(i*w+.05,j*e+.06,w-.1,e-.12)}}
  g.fillStyle='rgba(255,255,255,.10)';poly(g,[[l*.15,0],[l*.42,0],[l*.12,H0],[0,H0],[0,H0*.45]]);g.fill()}
 else{const M=Math.max(0,Math.round(H0/et)),e=M?H0/M:1,N=Math.max(2,Math.round(l/1.95)),w=l/N;
  if(st=='brique'){g.fillStyle='rgba(60,20,10,.10)';for(let y=.2;y<h;y+=.26)g.fillRect(0,y,l,.05)}
  for(let j=0;j<M;j++){const y=j*e;
   if(st=='beton'){g.fillStyle=lum(mul(c,1.1));g.fillRect(0,y+e*.78,l,e*.24);vitre(.3,y+.3,l-.6,e*.52);g.fillStyle=lum(mul(c,.9));for(let i=1;i<N;i++)g.fillRect(i*w-.06,y+.3,.12,e*.52);continue}
   g.fillStyle=lum(mul(c,st=='brique'?1.28:1.07));g.fillRect(0,y+e-.1,l,.14);
   for(let i=0;i<N;i++){const fw=Math.min(.95,w*.5),x=i*w+(w-fw)/2,fh=e*.6,y0=y+e*.2;
    g.fillStyle=lum(st=='brique'?[236,226,208]:mul(c,1.14));g.fillRect(x-.11,y0-.13,fw+.22,fh+.24);vitre(x,y0,fw,fh);g.fillStyle=lum([244,242,236]);g.fillRect(x+fw/2-.035,y0,.07,fh);g.fillRect(x,y0+fh*.36,fw,.06);
    if(st=='creme'&&R.volets){g.fillStyle=lum(R.volets);g.fillRect(x-.42,y0-.02,.34,fh+.04);g.fillRect(x+fw+.08,y0-.02,.34,fh+.04)}
    if(st=='creme'&&!R.volets&&(i+j)%2==0){g.fillStyle='rgba(20,16,30,.22)';g.fillRect(x-.2,y0+fh+.16,fw+.5,.34);g.fillStyle=lum([58,62,72]);g.fillRect(x-.24,y0+fh*.58,fw+.48,.06);for(let k=0;k<7;k++)g.fillRect(x-.22+k*(fw+.4)/6,y0+fh*.58,.045,fh*.5);g.fillStyle=lum(mul(c,1.16));g.fillRect(x-.28,y0+fh+.04,fw+.56,.13)}}}}
 // rez-de-chaussée : vitrine, store rayé, enseigne
 if(h>=rdc&&R.boutique){const y=H0;g.fillStyle=lum(mul(c,.72));g.fillRect(0,y,l,rdc);const N=Math.max(1,Math.round(l/4.6)),w=l/N;for(let i=0;i<N;i++){const s=STORES[(graine+i*3)%6],x=i*w+.3,W=w-.6;
   const on=nuit>.3;if(on){const q=g.createLinearGradient(0,y+.9,0,h);q.addColorStop(0,'rgb(255,226,160)');q.addColorStop(1,'rgb(236,170,96)');g.fillStyle=q;g.fillRect(x,y+.95,W,rdc-1.25)}else vitre(x,y+.95,W,rdc-1.25);
   g.fillStyle=lum([54,48,52]);g.fillRect(x+W*.62,y+.95,.07,rdc-.95);g.fillStyle=lum([90,64,50]);g.fillRect(x,h-.34,W*.62,.34);
   g.fillStyle=lum(mul(s,.62));g.fillRect(x-.1,y+.06,W+.2,.56);g.fillStyle=on?'rgb(255,244,214)':lum([255,250,236]);g.font='800 .5px Overpass,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ENSEIGNES[(graine*5+i*3)%ENSEIGNES.length],x+W/2,y+.37,W);
   g.fillStyle='rgba(10,10,30,.25)';g.fillRect(x,y+1.34,W,.2);const B=Math.round(W/.42);for(let k=0;k<B;k++){g.fillStyle=lum(k%2?[248,244,232]:s);g.fillRect(x-.1+k*(W+.2)/B,y+.66,(W+.2)/B+.01,.72)}}}
 else if(h>=rdc){const x=l*.5-.55;g.fillStyle=lum(mul(c,.8));g.fillRect(0,h-.5,l,.5);g.fillStyle=lum([96,62,48]);g.fillRect(x,h-1.9,1.1,1.9);g.fillStyle=lum(mul(c,1.2));g.fillRect(x-.25,h-2.1,1.6,.2);for(const q of[.14,.72])if(l>4)vitre(l*q,h-2,l*.16,1.15)}
 const ao=g.createLinearGradient(0,h-2.4,0,h);ao.addColorStop(0,'rgba(20,20,50,0)');ao.addColorStop(1,'rgba(20,20,50,.28)');g.fillStyle=ao;g.fillRect(0,h-2.4,l,2.4);
 if(nuit>.3){const q=g.createLinearGradient(0,Math.max(0,h-5),0,h);q.addColorStop(0,'rgba(255,170,80,0)');q.addColorStop(1,`rgba(255,170,80,${.2*nuit})`);g.fillStyle=q;g.fillRect(0,Math.max(0,h-5),l,Math.min(5,h))}}
function immeuble(g,b){if(b.tour){const B={...b,tour:0,h:b.h*b.tour},e=1.3;immeuble(g,{...B,nu:1});g.save();g.translate(0,-(B.h+.4)*K);immeuble(g,{...b,tour:0,x:b.x+e,y:b.y+e,l:b.l-2*e,p:b.p-2*e,h:b.h-B.h-.4,sol:1,graine:b.graine+3});g.restore();return}
 const{x,y,l,p,h,st,c,graine}=b,r=hasard(graine),R={boutique:!b.sol&&st!='maison'&&r()<.72,volets:r()<.5?[[66,112,106],[92,120,82],[120,76,64],[72,94,130]][r()*4|0]:null},z=h,nt=T.neige;
 if(st=='maison'){const H=h*.58,t=nt?[240,244,250]:[[188,86,62],[166,74,60],[110,104,112],[198,110,72]][graine%4];
  avec(g,()=>faceG(g,x,y+p,H),()=>facade(g,l,H,'creme',[0,1,0],c,R,graine));avec(g,()=>faceD(g,x+l,y+p,H),()=>facade(g,p,H,'creme',[1,0,0],c,R,graine+1));
  const e=.45,A=[x-e,y-e],B=[x+l+e,y-e],C=[x+l+e,y+p+e],D=[x-e,y+p+e],lg=l>=p,m=Math.min(l,p)/2,F1=lg?[x+m,y+p/2]:[x+l/2,y+m],F2=lg?[x+l-m,y+p/2]:[x+l/2,y+p-m],q=(P,Zz)=>[px(P[0],P[1]),py(P[0],P[1],Zz)],top=h;
  const pan=(P,n)=>{poly(g,P);g.fillStyle=rgb(eclaire(t,...n));g.fill();g.save();g.clip();g.strokeStyle='rgba(40,10,10,.16)';g.lineWidth=.06;if(!nt)for(let k=1;k<9;k++){const u=k/9;g.beginPath();g.moveTo(P[0][0]+(P[P.length-1][0]-P[0][0])*u,P[0][1]+(P[P.length-1][1]-P[0][1])*u);g.lineTo(P[1][0]+(P[2][0]-P[1][0])*u,P[1][1]+(P[2][1]-P[1][1])*u);g.stroke()}g.restore()};
  const s=.55,k=.83;if(lg){pan([q(A,H),q(B,H),q(F2,top),q(F1,top)],[0,-s,k]);pan([q(D,H),q(A,H),q(F1,top)],[-s,0,k]);pan([q(B,H),q(C,H),q(F2,top)],[s,0,k]);pan([q(D,H),q(C,H),q(F2,top),q(F1,top)],[0,s,k])}
  else{pan([q(D,H),q(A,H),q(F1,top),q(F2,top)],[-s,0,k]);pan([q(A,H),q(B,H),q(F1,top)],[0,-s,k]);pan([q(C,H),q(B,H),q(F1,top),q(F2,top)],[s,0,k]);pan([q(D,H),q(C,H),q(F2,top)],[0,s,k])}
  boite(g,x+l*.62,y+p*.3,H+(top-H)*.45,.7,.7,(top-H)*.9,[172,112,92]);return}
 avec(g,()=>faceG(g,x,y+p,z),()=>facade(g,l,h,st,[0,1,0],c,R,graine));avec(g,()=>faceD(g,x+l,y+p,z),()=>facade(g,p,h,st,[1,0,0],c,R,graine+7));
 // toit : rebord, gravier, équipements
 const t=nt?[238,243,250]:st=='brique'?[150,128,120]:st=='verre'?[126,138,150]:mix(c,[178,172,166],.5),rb=nt?[250,252,255]:mul(c,1.08);
 const e=.32,zz=z+.45;boite(g,x-.1,y-.1,z-.05,l+.2,p+.2,.5,rb);avec(g,()=>dessus(g,x+e,y+e,zz),()=>{g.fillStyle=rgb(eclaire(mul(t,.94),0,0,1));g.fillRect(0,0,l-2*e,p-2*e);g.fillStyle=T.ombre;g.fillRect(0,p-2*e-.5,l-2*e,.5);g.fillRect(0,0,.45,p-2*e);if(!nt){g.fillStyle='rgba(0,0,0,.05)';for(let i=0;i<40;i++)g.fillRect(r()*(l-2*e-.5),r()*(p-2*e-.3),.5,.3)}});
 const om=(a,b,w,d,h)=>avec(g,()=>dessus(g,0,0,zz),()=>{const k=Math.min(h*SX,x+l-e-a-w),m=-Math.min(h*-SY,b-y-e);g.fillStyle=T.ombre;poly(g,[[a,b+d],[a,b],[a+k,b+m],[a+w+k,b+m],[a+w+k,b+d+m],[a+w,b+d]]);g.fill()}),bo=(a,b,w,d,h,c)=>{if(w>0&&d>0){om(a,b,w,d,h);boite(g,a,b,zz,w,d,h,c,{toit:nt?[246,249,253]:null})}};
 const ty=r();if(l>4&&p>4&&!b.nu){
  if(ty<.3&&!nt){for(let i=0;i<Math.min(3,(l-2)/2|0);i++)for(let j=0;j<Math.min(3,(p-1.6)/1.7|0);j++)avec(g,()=>dessus(g,x+1+i*2,y+.9+j*1.7,zz+.25),()=>{g.fillStyle='rgba(10,14,40,.35)';g.fillRect(.15,-.12,1.7,1.2);g.fillStyle=rgb(eclaire([44,70,128],0,.2,.97));g.fillRect(0,0,1.7,1.1);g.strokeStyle='rgba(190,214,255,.5)';g.lineWidth=.05;for(let k=1;k<4;k++){g.beginPath();g.moveTo(k*.425,0);g.lineTo(k*.425,1.1);g.stroke()}})}
  else if(ty<.5){avec(g,()=>dessus(g,x+.9,y+.9,zz+.05),()=>{g.fillStyle=rgb(eclaire(T.herbe,0,0,1));g.fillRect(0,0,l-1.8,p-1.8);g.fillStyle=rgb(eclaire([206,178,140],0,0,1));g.fillRect(l*.3,0,1,p-1.8)});for(let i=0;i<5;i++)buisson(g,x+1.4+r()*(l-2.8),y+1.4+r()*(p-2.8),zz,.5+r()*.35,r)}
  else{bo(x+l*.16,y+p*.2,2,1.6,1.3,mul(c,.95));bo(x+l*.62,y+p*.22,1.1,1.1,.7,[196,200,206]);bo(x+l*.6,y+p*.62,1.3,.9,.6,[186,190,198])}
  if(h>16&&st!='creme'){const a=x+l/2,b2=y+p/2;g.strokeStyle=rgb(eclaire([150,156,168],0,1,0));g.lineWidth=.16;g.beginPath();g.moveTo(px(a,b2),py(a,b2,zz));g.lineTo(px(a,b2),py(a,b2,zz+4.5));g.stroke();g.fillStyle='rgb(255,70,60)';g.beginPath();g.arc(px(a,b2),py(a,b2,zz+4.5),.18,0,TAU);g.fill()}}}
function buisson(g,x,y,z,R,r){const c=T.feuilles[r()*3|0];feuillage(g,px(x,y),py(x,y,z)-R*.6,R,c,r,9)}
function feuillage(g,X,Y,R,c,r,n){for(let k=0;k<3;k++){const u=k/2;for(let i=0;i<n;i++){const a=r()*TAU,d=Math.sqrt(r())*R*(.72-u*.22),q=R*(.42-u*.13)*(.7+r()*.6),col=mix(mul(c,.52),mul(c,1.32),u),e=col.map((v,i)=>Math.min(255,v*(T.amb[i]+T.sol[i]*(.2+.6*u))));g.fillStyle=rgb(e);g.beginPath();g.arc(X+Math.cos(a)*d-R*.16*u,Y+Math.sin(a)*d*.9-R*.24*u,q,0,TAU);g.fill()}}
 if(T.neige){for(let i=0;i<n;i++){const a=-Math.PI*r(),d=r()*R*.7;g.fillStyle=rgb(eclaire([248,251,255],0,0,1));g.beginPath();g.arc(X+Math.cos(a)*d,Y+Math.sin(a)*d*.8-R*.18,R*.26,0,TAU);g.fill()}}}
function dessinArbre(g,v){const r=hasard(v*97+5),c=T.feuilles[v%3];g.lineCap='round';
 if(v%5==4||(T.neige&&v%2)){const t=eclaire([104,76,58],0,1,0);g.strokeStyle=rgb(t);g.lineWidth=.3;g.beginPath();g.moveTo(0,0);g.lineTo(0,-1);g.stroke();for(let i=0;i<5;i++){const y=-.7-i*.85,w=1.55-i*.28;for(const s of[0,1]){const P=s?[[0,y-1.5],[w,y],[w*.3,y+.34],[0,y+.38]]:[[0,y-1.5],[-w,y],[-w*.3,y+.34],[0,y+.38]];poly(g,P);g.fillStyle=rgb(eclaire(mul(T.neige?[86,128,112]:[70,126,86],1+i*.06),s?.8:-.1,s?0:.9,.35));g.fill()}if(T.neige){poly(g,[[0,y-1.5],[-w*.9,y-.08],[-w*.35,y-.25],[0,y-.1],[w*.4,y-.3],[w*.85,y-.08]]);g.fillStyle=rgb(eclaire([250,252,255],0,0,1));g.fill()}}return}
 const H=2+r()*.7,R=1.45+r()*.5;g.strokeStyle=rgb(eclaire([112,84,64],0,1,0));g.lineWidth=.32;g.beginPath();g.moveTo(0,0);g.lineTo(0,-H);g.moveTo(0,-H*.62);g.lineTo(.5,-H-.3);g.moveTo(0,-H*.7);g.lineTo(-.45,-H-.3);g.stroke();feuillage(g,0,-H-R*.55,R,c,r,13)}
function arbre(v){const cle='arbre'+v;let s=cache.get(cle);if(s)return s;const c=toile(5.4*Z,7.6*Z),g=c.getContext('2d');g.setTransform(Z,0,0,Z,2.7*Z,7*Z);dessinArbre(g,v);s={c,ox:2.7*Z,oy:7*Z};cache.set(cle,s);return s}

// ---------- plan de la ville ----------
function halo(col,a=1){const cle='halo'+col+a;let c=cache.get(cle);if(c)return c;c=toile(64,64);const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,`rgba(${col},${a})`);q.addColorStop(.25,`rgba(${col},${a*.42})`);q.addColorStop(.6,`rgba(${col},${a*.1})`);q.addColorStop(1,`rgba(${col},0)`);g.fillStyle=q;g.fillRect(0,0,64,64);cache.set(cle,c);return c}
function grain(){const c=toile(128,128),g=c.getContext('2d'),d=g.createImageData(128,128),r=hasard(3);for(let i=0;i<d.data.length;i+=4){const v=r()<.5?0:255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=r()*20}g.putImageData(d,0,0);return c}

function batir(M,vue){ // vue : {l,h} en pixels réels, Z, cx, cy (centre, en unités projetées)
 theme(M.niv.theme);Z=vue.Z;const{xs,ys}=M.niv,r=hasard(M.niv.graine*13+1),wu=vue.l/Z/2+3,hu=vue.h/Z/2+3,ox=vue.l/2-vue.cx*Z,oy=vue.h/2-vue.cy*Z;
 const inv=(X,Y)=>[(X/K+Y*2)/2,(Y*2-X/K)/2],Co=[inv(vue.cx-wu,vue.cy-hu),inv(vue.cx+wu,vue.cy-hu),inv(vue.cx+wu,vue.cy+hu+22),inv(vue.cx-wu,vue.cy+hu+22)];
 const X0=Math.min(...Co.map(p=>p[0])),X1=Math.max(...Co.map(p=>p[0])),Y0=Math.min(...Co.map(p=>p[1])),Y1=Math.max(...Co.map(p=>p[1]));
 const nx=xs.length,C=M.C,INF=400;
 // tronçons de rue (rectangles) ; une rue coupée s'arrête au carrefour
 const rues=[],vides=[],TR=2.7,BO=DEMI+TR;
 const ligne=(v,c,L,P,avant,apres)=>{let a=L[0].bras[avant]?-INF:P[0]-DEMI;if(a>-INF)vides.push({v,c,a:-INF,b:P[0]-BO});L.forEach((q,i)=>{const f=i==L.length-1;if(q.bras[apres]){if(f)rues.push({v,c,a,b:INF});return}rues.push({v,c,a,b:P[i]+DEMI});vides.push({v,c,a:P[i]+BO,b:f?INF:P[i+1]-BO});if(!f)a=P[i+1]-DEMI})};
 xs.forEach((x,i)=>ligne(1,x,ys.map((_,j)=>C[j*nx+i]),ys,3,1));ys.forEach((y,j)=>ligne(0,y,xs.map((_,i)=>C[j*nx+i]),xs,2,0));
 const rect=(q,m)=>q.v?[q.c-m,q.a-(m-DEMI),q.c+m,q.b+(m-DEMI)]:[q.a-(m-DEMI),q.c-m,q.b+(m-DEMI),q.c+m];
 const visible=(x0,y0,x1,y1,h=0)=>{const a=px(x0,y1),b=px(x1,y0),t=py(x0,y0,h),u=py(x1,y1);return b>vue.cx-wu&&a<vue.cx+wu&&u>vue.cy-hu&&t<vue.cy+hu};
 const touche=(x0,y0,x1,y1,m)=>rues.some(q=>{const a=rect(q,m);return x0<a[2]&&x1>a[0]&&y0<a[3]&&y1>a[1]});
 const limite=(x0,y0,x1,y1)=>{for(let t=0;t<44;t+=.5)if(touche(x0-t,y0-t,x1-t,y1-t,DEMI-.3))return t/K*.99;return 60};

 const sol=toile(vue.l,vue.h),g=sol.getContext('2d'),iso=()=>g.setTransform(Z*K,Z*.5,-Z*K,Z*.5,ox,oy),plat=()=>g.setTransform(Z,0,0,Z,ox,oy);
 const sc=c=>rgb(eclaire(c,0,0,1));
 iso();g.fillStyle=sc(T.herbe);g.fillRect(X0-5,Y0-5,X1-X0+10,Y1-Y0+10);
 for(let i=0;i<900;i++){const x=X0+r()*(X1-X0),y=Y0+r()*(Y1-Y0);g.fillStyle=r()<.5?'rgba(255,255,210,.05)':'rgba(10,50,30,.05)';g.beginPath();g.arc(x,y,.6+r()*2.4,0,TAU);g.fill()}
 // trottoirs et chaussée
 const plein=(m,f)=>{for(const q of rues){const a=rect(q,m);g.fillStyle=f;const x0=Math.max(a[0],X0-5),y0=Math.max(a[1],Y0-5),x1=Math.min(a[2],X1+5),y1=Math.min(a[3],Y1+5);if(x1>x0&&y1>y0)g.fillRect(x0,y0,x1-x0,y1-y0)}};
 plein(DEMI+TR,sc(mul(T.trottoir,.93)));
 g.save();g.beginPath();for(const q of rues){const a=rect(q,DEMI+TR);g.rect(Math.max(a[0],X0-5),Math.max(a[1],Y0-5),Math.min(a[2],X1+5)-Math.max(a[0],X0-5),Math.min(a[3],Y1+5)-Math.max(a[1],Y0-5))}g.clip();g.strokeStyle=T.neige?'rgba(90,110,150,.10)':'rgba(70,60,70,.14)';g.lineWidth=.05;g.beginPath();for(let x=Math.floor(X0);x<X1;x+=1.35){g.moveTo(x,Y0);g.lineTo(x,Y1)}for(let y=Math.floor(Y0);y<Y1;y+=1.35){g.moveTo(X0,y);g.lineTo(X1,y)}g.stroke();g.restore();
 plein(DEMI+.28,sc(mul(T.trottoir,1.1)));plein(DEMI+.06,sc(mul(T.route,.62)));plein(DEMI-.06,sc(T.route));
 const clipRue=()=>{g.beginPath();for(const q of rues){const a=rect(q,DEMI-.06);g.rect(Math.max(a[0],X0-5),Math.max(a[1],Y0-5),Math.max(0,Math.min(a[2],X1+5)-Math.max(a[0],X0-5)),Math.max(0,Math.min(a[3],Y1+5)-Math.max(a[1],Y0-5)))}g.clip()};
 g.save();clipRue();const gr=g.createPattern(grain(),'repeat');gr.setTransform(new DOMMatrix().scale(1/Math.max(9,Z*.7)));g.fillStyle=gr;g.fillRect(X0,Y0,X1-X0,Y1-Y0);
 for(const q of rues)for(const s of[-1,1])for(const e of[-.72,.72]){g.fillStyle=T.neige?'rgba(70,76,92,.28)':'rgba(16,18,30,.10)';const c=q.c+s*VOIE+e-.3;q.v?g.fillRect(c,Math.max(q.a,Y0),.6,Math.min(q.b,Y1)-Math.max(q.a,Y0)):g.fillRect(Math.max(q.a,X0),c,Math.min(q.b,X1)-Math.max(q.a,X0),.6)}
 if(T.neige)for(const q of rues)for(const e of[-4.1,0,4.1]){g.fillStyle='rgba(244,248,255,.55)';const w=e?.9:.7;q.v?g.fillRect(q.c+e-w/2,Math.max(q.a,Y0),w,Math.min(q.b,Y1)-Math.max(q.a,Y0)):g.fillRect(Math.max(q.a,X0),q.c+e-w/2,Math.min(q.b,X1)-Math.max(q.a,X0),w)}
 if(T.neige)for(const c of C){g.fillStyle=sc(T.route);g.fillRect(c.x-DEMI,c.y-DEMI,DEMI*2,DEMI*2)}
 for(let i=0;i<60;i++){const q=rues[r()*rues.length|0],u=q.v?Y0+r()*(Y1-Y0):X0+r()*(X1-X0),w=q.c-4+r()*7;g.fillStyle=r()<.6?'rgba(20,22,34,.10)':'rgba(255,255,255,.05)';q.v?g.fillRect(w,u,1+r()*1.6,1.5+r()*5):g.fillRect(u,w,1.5+r()*5,1+r()*1.6)}
 for(const q of rues)for(let k=0;k<5;k++){const u=(q.v?ys[0]:xs[0])-40+k*27+r()*6,x=q.v?q.c+VOIE:u,y=q.v?u:q.c-VOIE;g.fillStyle='rgba(20,22,32,.5)';g.beginPath();g.arc(x,y,.5,0,TAU);g.fill();g.fillStyle='rgba(150,154,168,.35)';g.beginPath();g.arc(x,y,.4,0,TAU);g.fill()}
 g.restore();
 // flaques et reflets
 if(T.mouille){g.save();clipRue();for(let i=0;i<70;i++){const x=X0+r()*(X1-X0),y=Y0+r()*(Y1-Y0),R=.8+r()*2.4;const q=g.createRadialGradient(x,y,0,x,y,R);const c=T.nuit>.8?'110,140,200':'200,220,240';q.addColorStop(0,`rgba(${c},.30)`);q.addColorStop(.7,`rgba(${c},.20)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.beginPath();g.ellipse(x,y,R,R*.7,r()*3,0,TAU);g.fill()}g.restore()}
 // marquages
 const blanc=sc(T.neige?[236,240,248]:[238,238,232]);g.fillStyle=blanc;
 C.forEach((c,n)=>{for(let b=0;b<4;b++){if(!c.bras[b])continue;const rr=(b+1)%4,pt=(u,w)=>[c.x+DX[b]*u+DX[rr]*w,c.y+DY[b]*u+DY[rr]*w],R=(u0,w0,u1,w1)=>{const A=pt(u0,w0),B=pt(u1,w1);g.fillRect(Math.min(A[0],B[0]),Math.min(A[1],B[1]),Math.abs(A[0]-B[0]),Math.abs(A[1]-B[1]))};
   g.globalAlpha=.86;for(let w=-4.1;w<4;w+=1.03)R(5,w,7.4,w+.56);R(ARRET,-.1,ARRET+.42,-4.3);g.globalAlpha=.8;
   const vo=C.find(o=>o!=c&&(DX[b]?o.y==c.y&&Math.sign(o.x-c.x)==DX[b]:o.x==c.x&&Math.sign(o.y-c.y)==DY[b])),fin=vo?Math.min(99,...C.filter(o=>DX[b]?o.y==c.y&&(o.x-c.x)*DX[b]>0:o.x==c.x&&(o.y-c.y)*DY[b]>0).map(o=>Math.abs(o.x-c.x+o.y-c.y)))/2:200;
   R(ARRET,-.08,ARRET+6,.08);for(let u=ARRET+7.5;u<fin;u+=3.6)R(u,-.08,Math.min(u+1.9,fin),.08)}
  g.globalAlpha=1;
  if(C.length>1){avec(g,()=>{plat();g.transform(1,0,0,.72,px(c.x,c.y),py(c.x,c.y))},()=>{g.globalAlpha=.34;g.fillStyle=blanc;g.font='900 4.6px Overpass,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n+1,0,.35)});iso();g.fillStyle=blanc}});

 // pâtés de maisons : bandes entre les rues, découpées en parcelles
 const bande=(R,lo,hi)=>{const o=[];let a=lo;for(const c of R){o.push([a,c-DEMI-TR]);a=c+DEMI+TR}o.push([a,hi]);return o};
 const BX=bande(xs,X0,X1),BY=bande(ys,Y0,Y1),objets=[],ombres=[],parcs=[];
 const plante=(x,y,dyn)=>{if(!visible(x-3,y-3,x+3,y+3,7)||touche(x-5,y-5,x-1,y-1,DEMI-.6))return;const v=r()*10|0;objets.push({t:'arbre',x,y,v,dyn});ombres.push({rond:1,x,y,R:1.55,h:3.1})};
 const decoupe=(a,b,cote)=>{const L=b-a,n=Math.max(1,Math.round(L/(11+(L>60?2:0)))),o=[];for(let i=0;i<n;i++)o.push(cote?[b-(i+1)*12.5,b-i*12.5]:L>60?[a+i*12.5,a+(i+1)*12.5]:[a+i*L/n,a+(i+1)*L/n]);return o.filter(p=>p[1]-p[0]>4)};
 BX.forEach(([ax,bx],i)=>BY.forEach(([ay,by],j)=>{const PX=decoupe(ax,bx,i==0),PY=decoupe(ay,by,j==0),inter=i>0&&j>0&&i<BX.length-1&&j<BY.length-1;
  for(const[x0,x1]of PX)for(const[y0,y1]of PY)parcelle(x0,y0,x1,y1,inter,0)}));
 // là où une rue a été enlevée : jardins, places et maisons
 for(const q of vides){const A=Math.max(q.a,q.v?Y0:X0),B=Math.min(q.b,q.v?Y1:X1),n=Math.max(1,Math.round((B-A)/13));if(B-A<5)continue;for(let i=0;i<n;i++){const a=A+(B-A)*i/n,b=A+(B-A)*(i+1)/n;q.v?parcelle(q.c-BO,a,q.c+BO,b,1,.45):parcelle(a,q.c-BO,b,q.c+BO,1,.45)}}
 function parcelle(x0,y0,x1,y1,inter,jardin){if(!visible(x0,y0,x1,y1,40))return;const e=.7,a=x0+e,b=y0+e,l=x1-x0-2*e,p=y1-y0-2*e,coin=C.some(c=>a>c.x&&b>c.y&&a<c.x+14&&b<c.y+14),hm=coin?0:limite(a,b,a+l,b+p),q=r();
   if(hm<3.2||q<Math.max(.13,jardin)){ // jardin, square ou parking
    const k=r();iso();
    if(k<.3&&l>7&&p>7){g.fillStyle=sc(mul(T.route,1.06));g.fillRect(x0+.3,y0+.3,l+.8,p+.8);g.fillStyle=blanc;const n=Math.floor((l-.4)/2.9);g.globalAlpha=.7;for(let s=0;s<=n;s++){g.fillRect(a+s*2.9,b,.1,4.9);if(p>9.4)g.fillRect(a+s*2.9,b+p-4.9,.1,4.9)}g.globalAlpha=1;
     for(let s=0;s<n;s++)for(const w of p>9.4?[0,1]:[0])if(r()<.6){const ty=['citadine','berline','suv'][r()*3|0];objets.push({t:'gare',ty,te:r()*10|0,x:a+s*2.9+1.5,y:w?b+p-2.5:b+2.5,a:(w?1:-1)*Math.PI/2})}}
    else if(k<.55){g.fillStyle=sc(mix(T.trottoir,[222,190,150],.3));g.fillRect(x0,y0,x1-x0,y1-y0);const cx=(x0+x1)/2,cy=(y0+y1)/2;g.strokeStyle='rgba(90,60,40,.14)';g.lineWidth=.07;for(let s=1;s<7;s++){g.beginPath();g.arc(cx,cy,s*.9,0,TAU);g.stroke()}objets.push({t:'fontaine',x:cx,y:cy});for(const[u,w]of[[-1,-1],[1,-1],[-1,1],[1,1]])plante(cx+u*(l/2-.8),cy+w*(p/2-.8))}
    else{g.fillStyle=sc(mul(T.herbe,1.06));g.fillRect(x0,y0,x1-x0,y1-y0);g.strokeStyle=sc(T.neige?[216,222,234]:[216,196,156]);g.lineWidth=1.1;g.beginPath();g.moveTo(x0,y0+p*.3);g.bezierCurveTo(x0+l*.5,y0+p*.2,x0+l*.4,y0+p*.9,x1,y0+p*.75);g.stroke();
     if(k>.85&&!T.neige){const cx=x0+l*.68,cy=y0+p*.32;g.fillStyle=sc([196,186,160]);g.beginPath();g.ellipse(cx,cy,l*.25+.3,p*.17+.3,.3,0,TAU);g.fill();const w=g.createLinearGradient(cx-l*.2,cy-2,cx+l*.2,cy+2);w.addColorStop(0,sc([150,206,226]));w.addColorStop(1,sc([72,138,176]));g.fillStyle=w;g.beginPath();g.ellipse(cx,cy,l*.25,p*.17,.3,0,TAU);g.fill()}
     const n=3+r()*4;for(let s=0;s<n;s++)plante(a+1+r()*(l-2),b+1+r()*(p-2));if(!T.neige)for(let s=0;s<26;s++){g.fillStyle=sc([[244,210,90],[236,120,130],[250,250,250]][s%3]);g.beginPath();g.arc(a+r()*l,b+r()*p,.13,0,TAU);g.fill()}}
    return}
   iso();g.fillStyle=sc(mul(T.trottoir,.88));g.fillRect(x0,y0,x1-x0,y1-y0);
   let st,h;const centre=/soir|nuit|orage/.test(M.niv.theme)?.5:.3;
   if(hm<6.2){st=r()<.55?'maison':'creme';h=Math.min(hm,st=='maison'?5.6:5.3)}else{h=Math.min(hm,inter?17:30)*(.55+r()*.45);if(h<6)h=Math.min(hm,7);if(!inter&&r()<.45)h=Math.min(h,8+r()*5);const u=r();st=h>12&&u<centre*.7?'verre':u<.46?'brique':u<.64?'beton':'creme'}
   const mu=MURS[st=='maison'?'creme':st],o={t:'immeuble',x:a,y:b,l,p,h,st,c:mu[r()*mu.length|0],graine:1+(r()*9999|0)};if(h>11&&st!='maison'&&r()<.5)o.tour=.35+r()*.35;if(h>7&&st!='maison'){const d=r()*2.2;if(r()<.5)o.l-=d;else o.p-=d}
   if(st=='maison'&&l>8){const d=1+r();o.x+=d*.5;o.l-=d;o.p-=.8}objets.push(o);ombres.push(o)}
 // arbres d'alignement, lampadaires
 for(const q of rues)for(let u=q.v?Y0:X0,k=0;u<(q.v?Y1:X1);u+=4.6,k++){const A=q.v?ys:xs;if(u<q.a||u>q.b||A.some(c=>Math.abs(u-c)<12.5))continue;
  for(const s of[-1,1]){const w=q.c+s*(DEMI+1.05),x=q.v?w:u,y=q.v?u:w;if(!visible(x-3,y-3,x+3,y+3,7))continue;if(k%4==(s>0?0:2))objets.push({t:'lampe',x,y,dx:q.v?-s:0,dy:q.v?0:-s,dyn:1});
   else if(s<0&&k%2==0&&r()<.85){iso();g.fillStyle='rgba(50,36,30,.5)';g.fillRect(x-.55,y-.55,1.1,1.1);plante(x,y,1)}}}
 // ombres portées, réunies en une seule couche
 iso();g.fillStyle=T.ombre;g.beginPath();for(const o of ombres){if(o.rond){const a=Math.atan2(SY,SX),d=Math.min(4.4,Math.hypot(SX,SY)*o.h),R=d/2+o.R,x=o.x+Math.cos(a)*(R-.5),y=o.y+Math.sin(a)*(R-.5);g.moveTo(x+R*Math.cos(a),y+R*Math.sin(a));g.ellipse(x,y,R,o.R*.9,a,0,TAU);continue}
  const H=o.st=='maison'?o.h*.8:o.h+.45,k=H*SX,m=H*SY,{x,y,l,p}=o;g.moveTo(x,y+p);g.lineTo(x,y);g.lineTo(x+k,y+m);g.lineTo(x+l+k,y+m);g.lineTo(x+l+k,y+p+m);g.lineTo(x+l,y+p);g.closePath()}g.fill('nonzero');
 // lumière des lampadaires sur le sol
 const lampes=objets.filter(o=>o.t=='lampe');if(T.nuit>.3){plat();g.globalCompositeOperation='lighter';const h=halo('255,176,92',.55);for(const o of lampes){const x=o.x+o.dx*1.6,y=o.y+o.dy*1.6,R=10;g.globalAlpha=T.nuit*.75;g.drawImage(h,px(x,y)-R,py(x,y)-R*.66,R*2,R*1.32)}g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 const boiteDe=o=>o.t=='immeuble'?[o.x,o.y,o.x+o.l,o.y+o.p]:[o.x-.4,o.y-.4,o.x+.4,o.y+.4];
 for(const o of objets){o.b=boiteDe(o);o.k=(o.b[0]+o.b[1]+o.b[2]+o.b[3])/2;const[a,b,c,d]=o.b,m=o.t=='immeuble'?.6:o.t=='arbre'?2.4:o.t=='fontaine'?2.4:3,H=o.t=='immeuble'?o.h+6:o.t=='arbre'?6.5:3.4;o.e=[px(a,d)-m,py(a,b,H)-.3,px(c,b)+m,py(c,d)+m*.7]}
 trier(objets);
 // ce qui peut cacher un véhicule ou un piéton reste mobile ; tout le reste est peint une fois pour toutes
 const pres=(x0,y0,x1,y1)=>C.some(c=>x1>c.x-17&&x0<c.x+17&&y1>c.y-17&&y0<c.y+17),vifs=[];
 for(const o of objets){if(!o.dyn&&o.t=='immeuble'){const[x0,y0,x1,y1]=o.b;for(let t=.5;t<4&&!o.dyn;t+=.5)if(touche(x0-t,y0-t,x1-t,y1-t,DEMI+1.6)&&pres(x0-t,y0-t,x1-t,y1-t))o.dyn=1}
  else if(!o.dyn&&o.t!='immeuble'&&touche(o.x-3.6,o.y-3.6,o.x+1,o.y+1,DEMI+1.6))o.dyn=1;
  if(!o.dyn&&vifs.some(v=>v.e[0]<o.e[2]&&v.e[2]>o.e[0]&&v.e[1]<o.e[3]&&v.e[3]>o.e[1]))o.dyn=1;
  if(o.dyn)vifs.push(o);else{plat();peindre(g,o)}}
 for(const o of vifs)if(o.t=='immeuble'){const w=(o.e[2]-o.e[0])*Z,h=(o.e[3]-o.e[1])*Z,c=toile(w,h),q=c.getContext('2d');q.setTransform(Z,0,0,Z,-o.e[0]*Z,-o.e[1]*Z);immeuble(q,o);o.img=c}
 // feux : un mât à droite de chaque ligne d'arrêt
 const mats=[];for(const c of C)for(let b=0;b<4;b++)if(c.bras[b]){const d=(b+2)%4,rr=(d+1)%4,x=c.x+DX[b]*(ARRET+.4)+DX[rr]*(DEMI+.75),y=c.y+DY[b]*(ARRET+.4)+DY[rr]*(DEMI+.75);mats.push({t:'feu',c,d,x,y,b:[x-.2,y-.2,x+.2,y+.2],k:x+y})}
 let ecartFeux=9;for(const a of mats)for(const b of mats)if(a!=b&&a.c==b.c)ecartFeux=Math.min(ecartFeux,Math.hypot(px(a.x,a.y)-px(b.x,b.y),py(a.x,a.y)-py(b.x,b.y)));
 const oiseaux=Array.from({length:7},(_,i)=>({x:-i*1.7+r(),y:(i%2?1:-1)*i*.8+r(),p:r()*6}));
 // rendu allégé (téléphones) : la ville entière peinte une fois ; dessiner() ne refait que les zones où quelque chose bouge
 let ville=null;const peindreVille=()=>{if(ville)return ville;ville=toile(vue.l,vue.h);const q=ville.getContext('2d'),iz=1/Z;q.drawImage(sol,0,0);q.setTransform(Z,0,0,Z,ox,oy);for(const e of vifs){if(e.t=='immeuble')q.drawImage(e.img,e.e[0],e.e[1],e.img.width*iz,e.img.height*iz);else peindre(q,e)}return ville};
 return{M,sol,vifs,mats,ecartFeux,ox,oy,Z,vue,T,oiseaux,peindreVille,lampes,gouttes:Array.from({length:T.pluie?230*T.pluie|0:T.neige?190:0},()=>({x:Math.random(),y:Math.random(),z:.4+Math.random()*.9,p:Math.random()*6})),fx:[],eclair:0,tE:6}}
function peindre(g,o){if(o.t=='immeuble')return immeuble(g,o);if(o.t=='arbre'){g.save();g.translate(px(o.x,o.y),py(o.x,o.y));dessinArbre(g,o.v);g.restore();return}
 if(o.t=='gare'){const s=sprite(o.ty,o.te,o.a),X=px(o.x,o.y),Y=py(o.x,o.y);ombreVoiture(g,o.x,o.y,o.a,5,2.2,1.5);g.drawImage(s.c,X-s.ox/Z,Y-s.oy/Z,s.c.width/Z,s.c.height/Z);return}
 if(o.t=='fontaine'){const X=px(o.x,o.y),Y=py(o.x,o.y),e=(r,z,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(X,Y-z,r,r*.7,0,0,TAU);g.fill()};const p=[206,202,196];e(2.3,0,rgb(eclaire(p,0,1,0)));e(2.3,.5,rgb(eclaire(p,0,0,1)));e(1.95,.45,rgb(eclaire(T.neige?[214,230,244]:[96,172,206],0,0,1)));e(.55,.6,rgb(eclaire(p,0,1,0)));e(.5,1.5,rgb(eclaire(p,0,0,1)));if(!T.neige){g.fillStyle='rgba(235,248,255,.8)';for(let i=0;i<22;i++){const a=i/22*TAU;g.beginPath();g.arc(X+Math.cos(a)*(.3+i%3*.35),Y-1.9+i%3*.55+Math.sin(a)*.2,.09,0,TAU);g.fill()}}return}
 if(o.t=='lampe'){const X=px(o.x,o.y),Y=py(o.x,o.y),x2=X+px(o.dx,o.dy)*1.5,y2=Y+py(o.dx,o.dy)*1.5-4.05;g.lineCap='round';g.strokeStyle=rgb(eclaire([72,80,94],0,1,0,1.1));g.lineWidth=.2;g.beginPath();g.moveTo(X,Y);g.lineTo(X,Y-3.7);g.quadraticCurveTo(X,Y-4.3,x2,y2);g.stroke();g.lineWidth=.34;g.beginPath();g.moveTo(X,Y);g.lineTo(X,Y-.5);g.stroke();g.fillStyle=T.nuit>.3?'rgb(255,236,190)':rgb(eclaire([222,226,232],0,0,1));g.beginPath();g.ellipse(x2,y2+.06,.38,.2,0,0,TAU);g.fill();
  if(T.nuit>.3){g.globalCompositeOperation='lighter';g.globalAlpha=T.nuit*.8;g.drawImage(halo('255,196,120',.9),x2-1.9,y2-1.9,3.8,3.8);g.globalAlpha=1;g.globalCompositeOperation='source-over'}}}
// a est-il devant b ? décidé par les boîtes au sol, sinon par la profondeur
function devant(a,b){const A=a.b,B=b.b;if(A[0]>=B[2]-.01||A[1]>=B[3]-.01){if(!(B[0]>=A[2]-.01||B[1]>=A[3]-.01))return true}else if(B[0]>=A[2]-.01||B[1]>=A[3]-.01)return false;return a.k>b.k}
function trier(L){L.sort((a,b)=>a.k-b.k);for(let i=1;i<L.length;i++){const o=L[i];let m=-1;for(let j=i-1;j>=0&&o.k-L[j].k<14;j--)if(devant(L[j],o)&&!devant(o,L[j]))m=j;if(m>=0){L.splice(i,1);L.splice(m,0,o)}}return L}
function ombreVoiture(g,x,y,a,l,w,h){const c=Math.cos(a),s=Math.sin(a),P=[[l/2,w/2],[-l/2,w/2],[-l/2,-w/2],[l/2,-w/2]].map(([u,v])=>[x+u*c-v*s,y+u*s+v*c]),kx=SX*h*.8,ky=SY*h*.8;g.fillStyle=T.ombre;g.beginPath();const H=env(P.concat(P.map(p=>[p[0]+kx,p[1]+ky])));H.forEach((p,i)=>{const X=px(p[0],p[1]),Y=py(p[0],p[1]);i?g.lineTo(X,Y):g.moveTo(X,Y)});g.closePath();g.fill();g.fillStyle='rgba(8,10,24,.26)';g.beginPath();P.forEach((p,i)=>{const X=px(p[0],p[1]),Y=py(p[0],p[1]);i?g.lineTo(X,Y):g.moveTo(X,Y)});g.closePath();g.fill()}
function env(P){P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const f=Q=>{const h=[];for(const p of Q){while(h.length>1&&(h[h.length-1][0]-h[h.length-2][0])*(p[1]-h[h.length-2][1])-(h[h.length-1][1]-h[h.length-2][1])*(p[0]-h[h.length-2][0])<=0)h.pop();h.push(p)}h.pop();return h};return f(P).concat(f(P.slice().reverse()))}

// ---------- une image ----------
const FEU=['255,62,48','255,178,40','64,232,120'],HABITS=[[214,74,66],[58,112,178],[240,190,70],[70,150,116],[240,238,230],[120,84,150],[54,60,76],[232,134,84]],PEAU=[[246,212,184],[224,176,140],[168,116,84],[112,76,58]];
function pieton(g,o,tps){const{p,x,y}=o,X=px(x,y),Y=py(x,y),t=p.teinte,m=p.marche?Math.sin(tps*9*p.v/2.8+p.phase):0,c=rgb(eclaire(HABITS[t%8],0,.7,.5,1.15)),j=rgb(eclaire([[52,58,84],[88,76,70],[46,46,54]][t%3],0,.7,.5,1.15)),pe=rgb(eclaire(PEAU[t%4],0,.7,.6,1.15));g.globalAlpha=o.alpha;
 g.fillStyle=T.ombre;g.beginPath();g.ellipse(X+.25,Y,.55,.26,0,0,TAU);g.fill();g.lineCap='round';g.strokeStyle=j;g.lineWidth=.2;g.beginPath();g.moveTo(X-.08,Y-.62);g.lineTo(X-.08+m*.2,Y-.04);g.moveTo(X+.08,Y-.62);g.lineTo(X+.08-m*.2,Y-.04);g.stroke();
 g.strokeStyle=c;g.lineWidth=.46;g.beginPath();g.moveTo(X,Y-.72);g.lineTo(X,Y-1.1);g.stroke();g.lineWidth=.14;g.beginPath();g.moveTo(X-.22,Y-1.18);g.lineTo(X-.26-m*.16,Y-.72);g.moveTo(X+.22,Y-1.18);g.lineTo(X+.26+m*.16,Y-.72);g.stroke();
 g.fillStyle=pe;g.beginPath();g.arc(X,Y-1.56,.235,0,TAU);g.fill();g.fillStyle=rgb(eclaire([[52,38,34],[120,78,44],[214,176,104],[34,34,40]][t%4],0,.5,.7));g.beginPath();g.arc(X,Y-1.62,.24,Math.PI*.95,TAU+.15);g.fill();
 if(T.pluie){g.fillStyle=c;g.beginPath();g.ellipse(X,Y-1.85,.95,.52,0,Math.PI,TAU);g.fill();g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(X,Y-1.85,.95,.16,0,0,TAU);g.fill()}g.globalAlpha=1}
function dessiner(g,S,cam,tps,dt,o={}){const{M,ox,oy,T:th}=S;T=th;const nuit=T.nuit,an=o.anim!==false;
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
 const base=()=>g.setTransform(cam.z,0,0,cam.z,cam.x,cam.y),unite=()=>g.setTransform(cam.z*Z,0,0,cam.z*Z,cam.x+ox*cam.z,cam.y+oy*cam.z);
 base();g.imageSmoothingQuality=o.leger?'low':'high';
 let vifs=S.vifs,leger=o.leger;
 if(leger){const R=[],z=(x,y,a,h,b)=>R.push([x-a,y-h,x+a,y+b]);
  for(const m of S.mats){const rr=(m.d+1)%4,x=m.c.x-DX[m.d]*(ARRET+.2)+DX[rr]*VOIE,y=m.c.y-DY[m.d]*(ARRET+.2)+DY[rr]*VOIE;z(px(x,y),py(x,y),3.4,2.4,2.4);{const a=x-DX[m.d]*4,b=y-DY[m.d]*4;z(px(a,b),py(a,b),5,3,3)}z(px(m.x,m.y),py(m.x,m.y),1.1,6,T.mouille?6.6:.5)}
  for(const v of M.V){const p=M.pose(v),X=px(p.x,p.y),Y=py(p.x,p.y),q=v.long*.56+.8;z(X,Y,q+1,q*.75+3,q*.75+1.2);if(nuit>.3){const a=p.x+Math.cos(p.a)*(v.long/2+4),b=p.y+Math.sin(p.a)*(v.long/2+4);z(px(a,b),py(a,b),5.6,3.6,3.6)}}
  for(const p of M.P){const q=M.posPieton(p);z(px(q.x,q.y),py(q.x,q.y),1.1,2.6,.5)}
  g.drawImage(S.peindreVille(),0,0);
  vifs=vifs.filter(e=>{const b=e.e;for(const q of R)if(b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1])return true;return false});
  // bords sur des pixels entiers : aucune couture entre la ville peinte et les zones refaites
  g.save();g.setTransform(1,0,0,1,0,0);g.beginPath();const k=cam.z*Z,A=cam.x+ox*cam.z,B=cam.y+oy*cam.z;for(const q of R){const x=Math.floor(q[0]*k+A),y=Math.floor(q[1]*k+B);g.rect(x,y,Math.ceil(q[2]*k+A)-x,Math.ceil(q[3]*k+B)-y)}g.clip();base()}
 g.drawImage(S.sol,0,0);unite();
 // lumière des feux au sol
 g.globalCompositeOperation='lighter';for(const m of S.mats){const c=M.couleur(m.c,m.d),rr=(m.d+1)%4,x=m.c.x-DX[m.d]*(ARRET+.2)+DX[rr]*VOIE,y=m.c.y-DY[m.d]*(ARRET+.2)+DY[rr]*VOIE;
  const e=x-DX[m.d]*5,f=y-DY[m.d]*5;g.globalAlpha=nuit>.3||T.mouille?.55:.42;const h=halo(FEU[c],.8);g.drawImage(h,px(x,y)-3.4,py(x,y)-2.4,6.8,4.8);if(T.mouille){g.globalAlpha=.35;g.drawImage(h,px(m.x,m.y)-.9,py(m.x,m.y)-1.5,1.8,8)}}
 g.globalAlpha=1;g.globalCompositeOperation='source-over';
 for(const m of S.mats){const c=M.couleur(m.c,m.d),rr=(m.d+1)%4,A=(u,w)=>{const x=m.c.x-DX[m.d]*u+DX[rr]*w,y=m.c.y-DY[m.d]*u+DY[rr]*w;return[px(x,y),py(x,y)]};g.fillStyle=`rgb(${FEU[c]})`;
  if(2.5*Z*cam.z/(o.dpr||1)<32){for(const[a,b,k]of[[9,11,.5],[11,13,.32],[13,15,.16]]){g.globalAlpha=k;poly(g,[A(a,.3),A(a,4.2),A(b,4.2),A(b,.3)]);g.fill()}g.globalAlpha=1}
  // la forme dit la même chose que la couleur : rouge = barre pleine et épaisse, orange = fine, vert = passage ouvert au milieu
  for(const[a,b]of c==2?[[.1,1.15],[3.25,4.3]]:[[.1,4.3]]){const e=c?.45:.85;poly(g,[A(8,a),A(8,b),A(8+e,b),A(8+e,a)]);g.fill()}}
 // survol
 const hs=o.survol;if(hs&&hs.centre){const X=px(hs.c.x,hs.c.y),Y=py(hs.c.x,hs.c.y);g.strokeStyle='rgb(255,84,70)';g.lineWidth=.32;g.setLineDash([1.3,.9]);g.beginPath();g.ellipse(X,Y,3.6,2.5,0,0,TAU);g.stroke();g.setLineDash([])}
 const L=vifs.concat(S.mats);
 for(const v of M.V){const p=M.pose(v),c=Math.abs(Math.cos(p.a)),s=Math.abs(Math.sin(p.a)),w=(v.long*c+v.larg*s)/2,h=(v.long*s+v.larg*c)/2;if(v.accident)p.a+=v.dev*Math.min(1,(5-v.accident)*7);L.push({t:'auto',v,...p,b:[p.x-w,p.y-h,p.x+w,p.y+h],k:p.x+p.y});
  ombreVoiture(g,p.x,p.y,p.a,v.long,v.larg,v.type=='bus'||v.type=='camion'?2.8:1.5);
  if(nuit>.3){const C=Math.cos(p.a),Si=Math.sin(p.a),P=(u,w)=>{const x=p.x+C*u-Si*w,y=p.y+Si*u+C*w;return[px(x,y),py(x,y)]},a=P(v.long/2,0),b=P(v.long/2+8,0),q=g.createLinearGradient(a[0],a[1],b[0],b[1]);q.addColorStop(0,`rgba(255,238,190,${.42*nuit})`);q.addColorStop(1,'rgba(255,238,190,0)');g.globalCompositeOperation='lighter';g.fillStyle=q;poly(g,[P(v.long/2-.1,-.8),P(v.long/2+8,-2.6),P(v.long/2+8,2.6),P(v.long/2-.1,.8)]);g.fill();
   if(T.mouille){const t=P(-v.long/2,0);g.globalAlpha=v.freine?.7:.3;g.drawImage(halo('255,50,40',.6),t[0]-1.2,t[1]-.6,2.4,4);g.globalAlpha=1}g.globalCompositeOperation='source-over'}}
 for(const p of M.P){const q=M.posPieton(p);L.push({t:'pieton',p,...q,b:[q.x-.2,q.y-.2,q.x+.2,q.y+.2],k:q.x+q.y})}
 trier(L);
 const iz=1/Z;for(const e of L){const X=px(e.x,e.y),Y=py(e.x,e.y);
  if(e.t=='immeuble')g.drawImage(e.img,e.e[0],e.e[1],e.img.width*iz,e.img.height*iz);
  else if(e.t=='arbre'){const s=arbre(e.v),w=s.c.width*iz,h=s.c.height*iz;if(an&&!leger){g.save();g.transform(1,0,Math.sin(tps*1.1+e.x*.4+e.y*.2)*.022*(T.pluie?2:1),1,X,Y);g.drawImage(s.c,-s.ox*iz,-s.oy*iz,w,h);g.restore()}else g.drawImage(s.c,X-s.ox*iz,Y-s.oy*iz,w,h)}
  else if(e.t=='pieton')pieton(g,e,an?tps:0);
  else if(e.t=='auto'){const v=e.v,s=sprite(v.type,v.type=='ambulance'||v.type=='taxi'?0:v.teinte%10,e.a);g.globalAlpha=Math.min(1,v.s>v.long||v.avant?1:v.s/v.long+.15)*(v.accident&&v.accident<.6?v.accident/.6:1);g.drawImage(s.c,X-s.ox*iz,Y-s.oy*iz,s.c.width*iz,s.c.height*iz);
   const C=Math.cos(e.a),Si=Math.sin(e.a),P=(u,w,z)=>{const x=e.x+C*u-Si*w,y=e.y+Si*u+C*w;return[px(x,y),py(x,y,z)]},l=v.long/2,w=v.larg*.32;g.globalCompositeOperation='lighter';
   const lum=(q,h,R,a)=>{g.globalAlpha=a;g.drawImage(h,q[0]-R,q[1]-R,R*2,R*2)};
   if(C+Si<.3&&(v.freine||nuit>.3))for(const k of[-w,w])lum(P(-l,k,.75),halo('255,46,36',.9),v.freine?.95:.5,v.freine?.95:.6);
   if(C+Si>-.3&&nuit>.3)for(const k of[-w,w])lum(P(l,k,.7),halo('255,240,200',.9),.9,.9);
   if(v.m&&!v.accident&&Math.sin(tps*9+v.id)>0){const k=v.m==1?v.larg*.48:-v.larg*.48;for(const u of[l*.94,-l*.94])lum(P(u,k,.75),halo('255,170,40',.95),.62,1)}
   if(v.type=='ambulance'){const on=an?Math.sin(tps*13)>0:true;for(const k of[-.7,.7])if((k>0)==on||!an)lum(P(l-1.9,k,2.75),halo('90,150,255',1),2.1,1);if(nuit>.3)lum(P(l,0,0),halo('80,130,255',.5),5,.6)}
   g.globalAlpha=1;g.globalCompositeOperation='source-over';
   if(v.accident&&an&&Math.random()<dt*14)S.fx.push({t:'fumee',x:X,y:Y-1,vx:Math.random()-.5,vy:-1.6,r:.5,a:1})}
  else if(e.t=='feu'){const H=3.1;g.lineCap='butt';g.strokeStyle=rgb(eclaire([58,64,76],0,1,0,1.15));g.lineWidth=.2;g.beginPath();g.moveTo(X,Y);g.lineTo(X,Y-H);g.stroke();
   g.fillStyle=T.ombre;g.beginPath();g.ellipse(X+.1,Y,.34,.2,0,0,TAU);g.fill();}
  else peindre(g,e)}
 if(leger){g.restore();unite()}
 // humeur des conducteurs
 for(const v of M.V){const u=v.attente/v.patience;if(v.accident||(u<.42&&v.type!='ambulance'))continue;const p=M.pose(v),X=px(p.x,p.y),H=v.type=='bus'||v.type=='camion'?4.1:v.type=='ambulance'||v.type=='fourgon'?3.5:2.8,fu=u>=1,Y=py(p.x,p.y)-H+(an?fu?Math.sin(tps*40)*.07:Math.sin(tps*3+v.id)*.08:0),R=(fu?1.12:.9)*Math.max(.8,Math.min(1.5,22/(Z*cam.z/(o.dpr||1))));
  const c=v.type=='ambulance'&&u<.42?[72,128,232]:fu?[226,42,38]:u>.7?[244,122,40]:[250,204,62];g.fillStyle='rgba(20,16,40,.3)';g.beginPath();g.arc(X+.08,Y+.14,R,0,TAU);g.fill();g.fillStyle=rgb(c);g.beginPath();g.arc(X,Y,R,0,TAU);g.fill();poly(g,[[X-R*.3,Y+R*.85],[X+R*.3,Y+R*.85],[X,Y+R*1.42]]);g.fill();
  g.strokeStyle='#fff';g.lineWidth=R*.15;g.beginPath();g.arc(X,Y,R*.94,-Math.PI/2,-Math.PI/2+TAU*Math.max(0,1-u));g.stroke();g.lineCap='round';
  if(c[2]==232){g.lineWidth=R*.3;g.beginPath();g.moveTo(X-R*.42,Y);g.lineTo(X+R*.42,Y);g.moveTo(X,Y-R*.42);g.lineTo(X,Y+R*.42);g.stroke()}
  else{g.strokeStyle=g.fillStyle='rgb(62,26,20)';for(const s of[-1,1]){g.beginPath();g.arc(X+s*R*.32,Y-R*.08,R*.11,0,TAU);g.fill();if(u>.7){g.lineWidth=R*.12;g.beginPath();g.moveTo(X+s*R*.54,Y-R*.42);g.lineTo(X+s*R*.18,Y-R*.24);g.stroke()}}g.lineWidth=R*.12;g.beginPath();if(u>.7)g.arc(X,Y+R*.62,R*.3,Math.PI*1.15,Math.PI*1.85);else{g.moveTo(X-R*.25,Y+R*.38);g.lineTo(X+R*.25,Y+R*.38)}g.stroke()}}
 // boîtes des feux, par-dessus les visages. Ville vue de loin : un gros rond à la place, rouge avec une barre, vert avec une flèche dans le sens des voitures
 const pt=Z*cam.z/(o.dpr||1),loin=2.5*pt<32,kf=Math.max(1,18/(2.5*pt)),rond=Math.min(15/pt,S.ecartFeux*.45);
 // danger dans une ville vue de loin : tout le carrefour est entouré, sous les ronds pour n'en cacher aucun
 if(loin)for(const c of M.C)if(M.danger(c)&&!c.bloque){const X=px(c.x,c.y),Y=py(c.x,c.y)-4.2,u=an?.5+.5*Math.sin(tps*9):1,A=S.ecartFeux*.95+rond*(1.25+u*.2);g.beginPath();g.ellipse(X,Y,A,A*.86,0,0,TAU);g.fillStyle=`rgba(216,48,43,${.28+u*.2})`;g.fill();g.strokeStyle='#fff';g.lineWidth=5/pt;g.stroke();g.strokeStyle='rgb(216,48,43)';g.lineWidth=3/pt;g.stroke()}
 for(const e of S.mats){const X=px(e.x,e.y),Y=py(e.x,e.y)-3.1,c=M.couleur(e.c,e.d),H=0,vis=hs&&!hs.centre&&hs.c==e.c&&(hs.d==e.d||o.paire&&hs.d==(e.d+2)%4);
  if(loin){const R=rond,y=Y-1.1;if(nuit>.3){g.globalCompositeOperation='lighter';g.globalAlpha=.5;g.drawImage(halo(FEU[c],.7),X-R*2.1,y-R*2.1,R*4.2,R*4.2);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
   g.fillStyle='rgba(12,16,34,.45)';g.beginPath();g.arc(X+R*.08,y+R*.16,R*1.12,0,TAU);g.fill();g.fillStyle=vis?'rgb(255,214,70)':'#fff';g.beginPath();g.arc(X,y,R*(vis?1.24:1.1),0,TAU);g.fill();g.fillStyle=['rgb(226,32,30)','rgb(255,160,20)','rgb(16,160,82)'][c];g.beginPath();g.arc(X,y,R*.9,0,TAU);g.fill();
   g.strokeStyle=g.fillStyle='#fff';g.lineCap='round';g.lineJoin='round';g.lineWidth=R*.3;g.beginPath();if(c==0){g.moveTo(X-R*.42,y);g.lineTo(X+R*.42,y)}else if(c==1){g.moveTo(X,y-R*.42);g.lineTo(X,y+R*.06);g.moveTo(X,y+R*.46);g.lineTo(X,y+R*.47)}
   else{let u=px(DX[e.d],DY[e.d]),w=py(DX[e.d],DY[e.d]);const l=Math.hypot(u,w)/R;u/=l;w/=l;g.moveTo(X-u*.5,y-w*.5);g.lineTo(X+u*.5,y+w*.5);g.moveTo(X+u*.02-w*.44,y+w*.02+u*.44);g.lineTo(X+u*.52,y+w*.52);g.lineTo(X+u*.02+w*.44,y+w*.02-u*.44)}g.stroke();continue}
  g.save();g.translate(X,Y);g.scale(kf,kf);g.translate(-X,-Y);
  const w=.98,h=2.5,y0=Y-H-h+.3;if(vis){g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.roundRect(X-w/2-.28,y0-.28,w+.56,h+.56,.45);g.fill()}g.fillStyle='rgb(28,31,38)';g.beginPath();g.roundRect(X-w/2,y0,w,h,.24);g.fill();g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=.09;g.stroke();
   for(let i=0;i<3;i++){const on=i==c,yy=y0+.46+i*.79;g.fillStyle=on?`rgb(${FEU[i]})`:['rgb(74,26,26)','rgb(74,56,22)','rgb(22,62,40)'][i];g.beginPath();g.arc(X,yy,.315,0,TAU);g.fill();if(on){g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.arc(X-.07,yy-.08,.12,0,TAU);g.fill();g.globalCompositeOperation='lighter';g.globalAlpha=.85;const R=nuit>.3?2.6:1.5;g.drawImage(halo(FEU[i],.85),X-R,yy-R,R*2,R*2);g.globalAlpha=1;g.globalCompositeOperation='source-over'}}
  g.restore()}
 // effets : fumée, points, ondes de klaxon
 for(const f of S.fx){f.age=(f.age||0)+dt;
  if(f.t=='fumee'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.r+=dt*.9;const a=Math.max(0,.5-f.age*.32);g.fillStyle=`rgba(${f.clair?'235,238,244':'70,72,84'},${a})`;g.beginPath();g.arc(f.x,f.y,f.r,0,TAU);g.fill();f.fin=f.age>1.5}
  else if(f.t=='eclat'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=14*dt;g.fillStyle=f.c;g.globalAlpha=Math.max(0,1-f.age);g.fillRect(f.x-.1,f.y-.1,.2,.2);g.globalAlpha=1;f.fin=f.age>1}
  else if(f.t=='onde'){g.strokeStyle=`rgba(255,255,255,${.85*(1-f.age/.6)})`;g.lineWidth=.16;for(const s of[0,1]){g.beginPath();g.arc(f.x,f.y,.7+f.age*3+s*.6,-1.1,-.1);g.stroke()}f.fin=f.age>.6}
  else if(f.t=='texte'){const u=f.age/(f.d||1.1),s=Math.min(1,f.age*9)*(f.g||1)*Math.max(1,(f.petit?9:14)/(Z*cam.z/(o.dpr||1)));g.globalAlpha=Math.max(0,Math.min(1,(1-u)*3));g.font=`900 ${1.5*s}px Overpass,sans-serif`;g.textAlign='center';g.textBaseline='middle';const y=f.y-(an?u*2.2:0),l=g.measureText(f.s).width/2+.5*s,e0=-(cam.x+ox*cam.z)/(cam.z*Z)+l,e1=(g.canvas.width-cam.x-ox*cam.z)/(cam.z*Z)-l,fx=e0<e1?Math.max(e0,Math.min(e1,f.x)):f.x;g.lineJoin='round';g.strokeStyle='rgba(16,24,48,.85)';g.lineWidth=.42*s;g.strokeText(f.s,fx,y);g.fillStyle=f.c;g.fillText(f.s,fx,y);g.globalAlpha=1;f.fin=u>=1}}
 S.fx=S.fx.filter(f=>!f.fin);
 // deux rues qui se croisent au vert : panneau de danger
 for(const c of M.C)if(M.danger(c)&&!c.bloque){const X=px(c.x,c.y),Y=py(c.x,c.y)-(loin?4.2:.4)+(an?Math.sin(tps*9)*.16:0),R=loin?Math.min(2.1,Math.max(8.5/pt,S.ecartFeux*.62-rond)):2.1,k=R/2.1;g.lineJoin='round';poly(g,[[X,Y-R],[X+R*1.05,Y+R*.75],[X-R*1.05,Y+R*.75]]);g.fillStyle='#fff';g.strokeStyle='rgb(216,48,43)';g.lineWidth=.62*k;g.stroke();g.fill();g.fillStyle='rgb(20,33,58)';g.fillRect(X-.17*k,Y-.95*k,.34*k,1.05*k);g.beginPath();g.arc(X,Y+.42*k,.2*k,0,TAU);g.fill()}
 // lettres des feux, quand on joue au clavier
 if(o.lettres)for(const m of S.mats)if(m.c==o.lettres.c){const X=px(m.x,m.y)+1.35,Y=py(m.x,m.y)-4.4,R=Math.max(.8,11/(Z*cam.z/(o.dpr||1)));g.fillStyle='rgb(15,77,168)';g.strokeStyle='#fff';g.lineWidth=R*.16;g.beginPath();g.arc(X+R*.5,Y,R,0,TAU);g.fill();g.stroke();g.fillStyle='#fff';g.font=`900 ${R*1.25}px Overpass,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(o.lettres.l[m.d],X+R*.5,Y+R*.1)}
 // cible du tutoriel
 if(o.cible){const q=o.cible,m=q.centre?q.c:S.mats.find(m=>m.c==q.c&&m.d==q.d);if(m){const X=px(m.x,m.y),Y=py(m.x,m.y)-(q.centre?0:3.1+1.1*(loin?1:kf)),k=Math.max(1,26/(5*Z*cam.z/(o.dpr||1))),R=(q.centre?3.2:1.7)*k;
  for(let i=0;i<2;i++){const u=an?(tps*.8+i*.5)%1:.5;g.strokeStyle=`rgba(255,255,255,${.95*(1-u)})`;g.lineWidth=.4*k;g.beginPath();g.ellipse(X,Y,R+u*3*k,(R+u*3*k)*(q.centre?.7:1),0,0,TAU);g.stroke()}
  // flèche jaune qui rebondit : impossible à rater au premier lancement
  const y=Y-(q.centre?1.2:1.9)*k-(an?Math.abs(Math.sin(tps*4.2))*1.3*k:.6*k),w=1.25*k;g.lineJoin='round';poly(g,[[X,y],[X-w*1.25,y-w*1.3],[X-w*.5,y-w*1.3],[X-w*.5,y-w*2.7],[X+w*.5,y-w*2.7],[X+w*.5,y-w*1.3],[X+w*1.25,y-w*1.3]]);g.strokeStyle='rgb(20,33,58)';g.lineWidth=.62*k;g.stroke();g.fillStyle='rgb(251,194,45)';g.fill()}}
 if(M.annonce){const e=M.annonce.e,d=e.long*.62,x=e.P[0][0]+DX[e.d]*d,y=e.P[0][1]+DY[e.d]*d,X=px(x,y),Y=py(x,y)-3,on=!an||Math.sin(tps*9)>-.3;if(on){g.fillStyle='rgb(50,108,222)';g.beginPath();g.roundRect(X-1.9,Y-1.5,3.8,3,.5);g.fill();g.strokeStyle='#fff';g.lineWidth=.2;g.stroke();g.lineWidth=.62;g.lineCap='butt';g.beginPath();g.moveTo(X-.95,Y);g.lineTo(X+.95,Y);g.moveTo(X,Y-.95);g.lineTo(X,Y+.95);g.stroke()}}
 // air : ombres de nuages, oiseaux, pluie, neige, éclairs
 const W=g.canvas.width,H=g.canvas.height,ech=Math.max(.7,H/1080);
 if(an&&T.nuages){unite();g.globalCompositeOperation='multiply';const h=halo('70,84,130',.55);for(let i=0;i<3;i++){const X=((tps*1.5+i*71)%210)-105+S.vue.cx,Y=S.vue.cy-34+i*34;g.globalAlpha=.42;g.drawImage(h,X-34,Y-17,68,34);g.drawImage(h,X-12,Y-24,54,32)}g.globalAlpha=1;g.globalCompositeOperation='source-over';
  const b=((tps*5)%260)-130+S.vue.cx,c=S.vue.cy-10+Math.sin(tps*.2)*14;for(const q of S.oiseaux){const X=b+q.x,Y=c+q.y,f=Math.sin(tps*8+q.p)*.34;g.strokeStyle='rgba(20,30,60,.16)';g.lineWidth=.2;g.beginPath();g.moveTo(X+5.4,Y+9);g.lineTo(X+6,Y+9.2);g.lineTo(X+6.6,Y+9);g.stroke();g.strokeStyle='rgb(250,250,252)';g.lineWidth=.17;g.beginPath();g.moveTo(X-.62,Y-f);g.quadraticCurveTo(X-.25,Y-.16,X,Y);g.quadraticCurveTo(X+.25,Y-.16,X+.62,Y-f);g.stroke()}}
 g.setTransform(1,0,0,1,0,0);
 if(an&&T.pluie){g.strokeStyle=T.nuit>.8?'rgba(170,196,255,.34)':'rgba(236,244,255,.42)';for(const k of[0,1]){g.lineWidth=(k?1.8:1)*ech;g.beginPath();for(const d of S.gouttes){if((d.z>.85)!=!!k)continue;d.y+=dt*1.9*d.z;d.x-=dt*.2*d.z;if(d.y>1){d.y-=1.1;d.x=Math.random()*1.2}const x=d.x*W,y=d.y*H;g.moveTo(x,y);g.lineTo(x+4.5*d.z*ech,y-42*d.z*ech)}g.stroke()}
  g.strokeStyle='rgba(230,240,255,.35)';g.lineWidth=ech;for(let i=0;i<34;i++){const u=(tps*2.2+i*.37)%1,s=Math.floor(tps*2.2+i*.37)*7.13+i*3.7,x=(s*.6180339%1)*W,y=(s*.7548777%1)*H;g.globalAlpha=1-u;g.beginPath();g.ellipse(x,y,(2+u*9)*ech,(1.3+u*6)*ech,0,0,TAU);g.stroke()}g.globalAlpha=1}
 if(an&&T.neige){g.fillStyle='rgba(255,255,255,.9)';for(const d of S.gouttes){d.y+=dt*.075*d.z*d.z*1.5;if(d.y>1.02){d.y=-.02;d.x=Math.random()}const x=(d.x+Math.sin(tps*.7+d.p)*.012)*W,R=d.z*d.z*3.4*ech;g.globalAlpha=d.z>1.1?.5:.85;g.beginPath();g.arc(x,d.y*H,R,0,TAU);g.fill()}g.globalAlpha=1}
 if(T.eclairs&&o.eclairs){S.tE-=dt;if(S.tE<0){S.tE=9+Math.random()*10;S.eclair=.35;o.tonnerre&&o.tonnerre()}if(S.eclair>0){S.eclair-=dt;g.fillStyle=`rgba(190,210,255,${Math.max(0,S.eclair)*.6})`;g.fillRect(0,0,W,H)}}
 const v=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.45,W/2,H/2,Math.hypot(W,H)*.56);v.addColorStop(0,'rgba(14,16,44,0)');v.addColorStop(1,`rgba(14,16,44,${.16+nuit*.2})`);g.fillStyle=v;g.fillRect(0,0,W,H);
 if(M.niv.theme=='soir'){const q=g.createLinearGradient(0,0,W,H);q.addColorStop(0,'rgba(255,160,70,.20)');q.addColorStop(.6,'rgba(255,90,90,.05)');q.addColorStop(1,'rgba(70,30,120,.12)');g.fillStyle=q;g.fillRect(0,0,W,H)}}
// où regarder : tous les carrefours et un bout de rue autour
function cadrer(niv,l,h,dpr,marge){const x0=Math.min(...niv.xs),x1=Math.max(...niv.xs),y0=Math.min(...niv.ys),y1=Math.max(...niv.ys),b=21,w=(x1-x0+y1-y0+2*b)*K,t=(x1-x0+y1-y0+2*b)*.5+4,Hu=h-marge.haut-marge.bas;const G=marge.gauche||0,Z=Math.min((l-G)/w,Hu/t,h/72);return{l,h,Z,cx:px((x0+x1)/2,(y0+y1)/2)-G/2/Z,cy:py((x0+x1)/2,(y0+y1)/2)-1+(marge.bas-marge.haut)/2/Z}}
return{batir,dessiner,cadrer,px,py,THEMES,sprite,theme,echelle:z=>{Z=z;cache.clear()}}})();
