// Les cartes du combat. Les quatre premières sont des coins de la forêt de la balade ; les autres sont des mondes à part,
// fabriqués par Monde.charge(def) quand la manche commence. Tout part de formules et de graines : chaque joueur obtient la même carte.
{
const {alea,lisse,mix,bruit,fbm}=Base,arrondi=v=>Math.round(v*1e3)/1e3;
const monts=(x,z,h)=>lisse(135,260,Math.hypot(x,z))**2*(h+26*bruit(x/60+3,z/60)); // montagnes au loin, hors de portée
const bosse=(x,z,X,Z,r)=>Math.exp(-(((x-X)**2+(z-Z)**2)/(r*r)));

// Couleurs du sol : a, b herbe ; mou mousse ; t terre ; ro roche ; s rive ; bandes = couches de roche visibles
const SOLS={
  vert:{},
  rouge:{a:'#b5623a',b:'#cc8350',mou:'#a5553a',t:'#8a4a2e',ro:'#9c4528',s:'#e0b27a',bandes:'#e3a06a'},
  neige:{a:'#e9f1f8',b:'#ffffff',mou:'#d3e2ef',t:'#c3d2e0',ro:'#76808d',s:'#cfe0ec'},
  sable:{a:'#6f9a3c',b:'#a9bd4e',mou:'#5a8f3c',t:'#c9ab6c',ro:'#a89b80',s:'#f0dca6'},
  ruine:{a:'#5c8a35',b:'#93a94a',mou:'#4b7a35',t:'#8d7d5a',ro:'#8b887c',s:'#cdbf92'},
  boue:{a:'#35603a',b:'#4f7a3c',mou:'#2c5540',t:'#4a4030',ro:'#565b55',s:'#5a5138'},
  cendre:{a:'#5a5051',b:'#746865',mou:'#4c4247',t:'#443a3a',ro:'#3d363e',s:'#8a3a1c'},
  automne:{a:'#8a7a34',b:'#b08a3c',mou:'#6f7a34',t:'#8a5a30',ro:'#85806f',s:'#d0b67c'},
  feerie:{a:'#4f7f8a',b:'#7a8fc0',mou:'#5a5f9a',t:'#6a4f7a',ro:'#6d6a8a',s:'#d8c0e0'}};
const LAVE={lave:true,couleur:'#ff5a12',lueur:'#e04400',fond:'#ff7a1c'};

// --- Morceaux de décor. m = outils du monde : bloc, rocher, dome, champi, perche, evite, tresor, sol
const colonne=(m,x,z,H)=>{const y=m.sol(x,z);m.bloc(x,y-.8,z,1.15,H+.8,1.15);m.bloc(x,y+H,z,1.7,.35,1.7);m.perche(x,y+H+.35,z);m.evite(x,z,1.6);};
const pyramide=(m,x,z,w,n,tresor)=>{const y=m.sol(x,z);for(let k=0;k<n;k++){const l=w-k*w*.72/n;m.bloc(x,k?y+k*1.25:y-1.6,z,l,k?1.25:2.85,l);const s=k*2.4+x,q=l/2-.45;m.mousse(x+Math.cos(s)*l*.2,y+(k+1)*1.25+.01,z+(k%2?q:-q),l*.42,.85);m.mousse(x+(k%2?-q:q),y+(k+1)*1.25+.02,z+Math.sin(s)*l*.2,.85,l*.34);}m.perche(x,y+n*1.25,z);if(tresor)m.tresor(x,y+n*1.25,z);m.evite(x,z,w*.72);return y+n*1.25;};
// Maison en ruine : quatre murs percés, parfois un toit où l'on peut se poser
const maison=(m,r,x,z,l,p,h)=>{const y=m.sol(x,z)-.8,H=h+.8,e=.7,porte=2.8,toit=r()<.45,ouvert=r()*4|0;
  for(let c=0;c<4;c++){const long=c<2?l:p,cote=c%2?1:-1,perce=c==ouvert||c==(ouvert+1+(r()*2|0))%4,hh=toit?H:H*(.45+r()*.55),mur=(d,L,hm)=>L>.3&&m.bloc(c<2?x+d:x+cote*(l/2-e/2),y,c<2?z+cote*(p/2-e/2):z+d,c<2?L:e,hm,c<2?e:L);
    if(perce){const L=(long-porte)/2;mur(-(porte+L)/2,L,hh);mur((porte+L)/2,L,toit?H:hh*.8);}else mur(0,long,hh);}
  if(toit){m.bloc(x,y+H,z,l+.6,.4,p+.6);m.mousse(x-l*.18,y+H+.41,z+p*.1,l*.5,p*.6);m.perche(x+l*.3,y+H+.4,z+p*.3);m.perche(x-l*.3,y+H+.4,z-p*.3);if(r()<.5)m.tresor(x,y+H+.4,z);}
  m.evite(x,z,Math.hypot(l,p)/2+.6);};
// Pont de planches, droit ou en biais
const pont=(m,x0,z0,x1,z1,arc=.7)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(2,Math.ceil(L/1.7)),a=Math.max(.25,m.sol(x0,z0))+.05,b=Math.max(.25,m.sol(x1,z1))+.05;for(let k=0;k<=n;k++){const u=k/n,x=mix(x0,x1,u),z=mix(z0,z1,u),y=mix(a,b,u)+Math.sin(u*Math.PI)*arc+(k%2)*.03;m.bloc(x,y-.3,z,2.4,.3,2.4,k%2?'#8a6238':'#a0743f');m.evite(x,z,2);}};
// Entre deux îles : de rive à rive, rien s'il n'y a pas d'eau
const relie=(m,[a,b],[c,d])=>{const L=Math.hypot(c-a,d-b),P=u=>[mix(a,c,u),mix(b,d,u)];let u=0,v=1;while(u<1&&m.sol(...P(u))>.7)u+=1/L;while(v>0&&m.sol(...P(v))>.7)v-=1/L;if(v-u>2/L)pont(m,...P(Math.max(0,u-1.5/L)),...P(Math.min(1,v+1.5/L)));};
const tour=(m,x,z,H)=>{const y=m.sol(x,z);m.bloc(x,y-1,z,3.4,H+1,3.4);m.bloc(x,y+H,z,4.6,.5,4.6);for(const a of[-1,1])for(const b of[-1,1])m.bloc(x+a*1.9,y+H+.5,z+b*1.9,.7,.8,.7);m.perche(x,y+H+.5,z);m.tresor(x,y+H+.5,z);m.evite(x,z,3.6);for(let k=1;k<=3;k++)m.bloc(x+2.4+(3-k)*.1,y-1,z-3+k*1.5,1.5,1+k*H*.25,1.5);};
const semer=(r,n,dmin,dmax,f)=>{for(let k=0;k<n;k++){const a=r()*6.283,d=Math.sqrt(mix((dmin/dmax)**2,1,r()))*dmax;f(Math.cos(a)*d,Math.sin(a)*d,k);}};

// --- Les reliefs
const rivC=z=>34*Math.sin(z/42)+10*Math.sin(z/19+1);
const canyon=(x,z)=>{const n=fbm(x/46+11,z/46+31,3),d=Math.abs(x-rivC(z));let h=2.6+fbm(x/20,z/20,2)*1.4+9*lisse(.5,.57,n)+7*lisse(.62,.68,n);h=mix(2.2,h,lisse(9,22,d));return mix(-2.2,h,lisse(3,8,d))+monts(x,z,40);};
const ILES=[[0,0,36,6.5]];{const r=alea(61);for(let k=0;k<7;k++){const a=k*.8976+.2,d=61+(k%2)*9;ILES.push([Math.cos(a)*d,Math.sin(a)*d,23+r()*6,3+r()*4]);}for(let k=0;k<14;k++){const a=k*.449+.1,d=108+(k%3)*22;ILES.push([Math.cos(a)*d,Math.sin(a)*d,12+r()*12,3+r()*7]);}}
const archipel=L=>(x,z)=>{let h=-4.5;for(const[X,Z,R,H]of L)h=Math.max(h,-4.5+(H+4.5)*lisse(R*1.35,R*.35,Math.hypot(x-X,z-Z)));return h+(fbm(x/13,z/13,2)-.5)*1.3;};
const lavC=[z=>50+11*Math.sin(z/22),z=>-47+13*Math.sin(z/26+1)];
const volcan=(x,z)=>{const r=Math.hypot(x,z),cone=19*Math.exp(-((r/27)**2)*.9);let h=3.4+fbm(x/30+7,z/30,3)*3.4+cone;h=mix(-2,h,lisse(8,15,r));const d=Math.min(...lavC.map(f=>Math.abs(x-f(z))));return mix(-2,h,lisse(2.6,7,d))+monts(x,z,46);};

const LISTE=[
  {id:'depart',x:0,z:0},{id:'temple',x:150,z:-130},{id:'champi',x:125,z:150},{id:'geant',x:-140,z:-150},
  {id:'canyon',def:{h:canyon,sol:SOLS.rouge,feuille:['#9a9a3a',.55],gris:['#a8553a','#c07a50','#8d4630'],fleurs:false,fougeres:false,heure:.13,air:['#ffcf9a',.35],arbres:{dens:.42,trou:.36,esp:[.45,.3,.25],pente:.5},
    decor(m,r){for(const z of[-66,-30,8,44,76])pont(m,rivC(z)-9,z,rivC(z)+9,z,1);semer(r,34,8,120,(x,z)=>{if(m.sol(x,z)>1.4)m.rocher(x,z,1+r()*1.8,1+r()*2.6);});semer(r,9,20,80,(x,z)=>{if(m.sol(x,z)>1.6)tour0(m,x,z,3+r()*3);});}}},
  {id:'neige',def:{h:(x,z)=>3.2+(fbm(x/44+3,z/44+60,3)-.42)*24+13*bosse(x,z,0,0,24)+monts(x,z,52),sol:SOLS.neige,feuille:['#f4faff',.8],gris:['#8f9aa6','#a9b4bf','#79838f'],eau:{couleur:'#4b93b8'},herbe:false,fougeres:false,fleurs:false,heure:.16,air:['#e6f0fa',.6],brume:.0095,arbres:{dens:.72,trou:.3,esp:[.62,.38,0],palmes:false},
    decor(m,r){semer(r,9,24,84,(x,z)=>{if(m.sol(x,z)>1.4)m.dome(x,z,2.4+r()*1.4,'#f2f8ff');});for(const[x,z]of[[52,-30],[-48,-42],[-8,66]])tour(m,x,z,6);semer(r,40,6,125,(x,z)=>{if(m.sol(x,z)>1)m.rocher(x,z,.7+r()*1.6,.6+r()*1.3);});}}},
  {id:'iles',def:{h:archipel(ILES),sol:SOLS.sable,gris:['#a89b80','#bfb394','#94886e'],eau:{couleur:'#18a3b0'},fleurs:true,heure:.22,air:['#d8f6ff',.35],brume:.0055,arbres:{dens:.85,trou:.24,esp:[.34,.16,.5]},
    decor(m,r){for(let k=1;k<=7;k++){const[X,Z]=ILES[k];relie(m,[0,0],[X,Z]);relie(m,[X,Z],ILES[k%7+1]);if(k%3==1)tour(m,X,Z,4.5);}semer(r,26,5,95,(x,z)=>{if(m.sol(x,z)>-1.5)m.rocher(x,z,.7+r()*1.5,.7+r()*1.2);});}}},
  {id:'cite',def:{h:(x,z)=>4+(fbm(x/40+20,z/40,3)-.5)*2.4+monts(x,z,30),sol:SOLS.ruine,gris:['#b3a57c','#97906c','#a3a37a'],heure:.42,air:['#ffd9a0',.25],arbres:{dens:.5,trou:.4,esp:[.5,.4,.1]},
    decor(m,r){pyramide(m,0,0,25,7,true);for(let i=-4;i<=4;i++)for(let k=-4;k<=4;k++){if(!i&&!k)continue;const x=i*22+(r()-.5)*4,z=k*22+(r()-.5)*4,t=r(),a=r(),b=r();if(Math.hypot(x,z)>98)continue;if(t<.46)maison(m,r,x,z,8+a*4,8+b*4,3+r()*2.2);else if(t<.6)pyramide(m,x,z,10,4,a<.4);else if(t<.8)for(let q=0;q<4;q++)colonne(m,x+(q&1?4:-4),z+(q&2?4:-4),2.4+((q*1.7+a*4)%3.4));}}}},
  {id:'marais',def:{h:(x,z)=>Math.max(-1.7,Math.min(3.6,1.5+(fbm(x/26+7,z/26+70,3)-.47)*15))+2.5*bosse(x,z,0,0,14)+monts(x,z,30),sol:SOLS.boue,feuille:['#3f8f6a',.45],gris:['#4f5a4c','#61695a','#434b42'],eau:{couleur:'#1c4a3c'},fleurs:false,heure:.8,clarte:1.7,air:['#3f8a78',.45],brume:.012,arbres:{dens:.8,trou:.3,esp:[.4,.55,.05],geants:[[0,0]]},
    decor(m,r){semer(r,64,10,110,(x,z,k)=>{if(m.sol(x,z)>-.6)m.champi(x,z,1+r()*4,1.1+r()*1.5,['#38e0c0','#8f7bff','#ff6fb8','#9dff6a'][k%4],true);});}}},
  {id:'volcan',def:{h:volcan,sol:SOLS.cendre,feuille:['#d8431c',.8],gris:['#3a343a','#4a4247','#2c272c'],eau:LAVE,herbe:false,fougeres:false,fleurs:false,heure:.47,clarte:1.35,air:['#c2482a',.35],brume:.0085,arbres:{dens:.55,trou:.34,esp:[.55,.45,0],palmes:false},
    decor(m,r){for(const f of lavC)for(const z of[-70,-38,-6,26,58,82])if(Math.hypot(f(z),z)<98)pont(m,f(z)-7.5,z,f(z)+7.5,z,.9);semer(r,46,20,125,(x,z)=>{if(m.sol(x,z)>1.2)m.rocher(x,z,.8+r()*2,1+r()*2.6);});for(let k=0;k<5;k++){const a=k*1.2566+.3;colonne(m,Math.cos(a)*30,Math.sin(a)*30,3+k%3);}}}}];
const tour0=(m,x,z,H)=>{const y=m.sol(x,z);let w=4.6,h=y-1;for(let k=0;k<3;k++){const e=(H+1)/3*(k==2?.8:1.1);m.bloc(x+(k%2-.5)*.7,h,z+(k%2-.5)*.5,w,e,w*(.8+k*.1));h+=e;w*=k?1.15:.72;}m.perche(x,h,z);m.evite(x,z,3.4);}; // cheminée de fée

// --- La carte surprise : tout est tiré au sort à partir d'un numéro
const surprise=n=>{const r=alea(n*7919+13),un=(...l)=>l[r()*l.length|0],X=r()*900,Z=r()*900,e=30+r()*32,
  theme=un('vert','vert','rouge','neige','sable','boue','cendre','automne','automne','feerie'),relief=un('collines','collines','terrasses','iles','marais','cratere','vallee'),
  lave=theme=='cendre'||theme=='rouge'&&r()<.3,nuit=r()<.22;
  let L=null;if(relief=='iles'){L=[[0,0,24+r()*8,4+r()*5]];const N=5+(r()*4|0),t=r()*6;for(let k=0;k<N;k++){const a=t+k*6.283/N,d=50+r()*16;L.push([Math.cos(a)*d,Math.sin(a)*d,14+r()*8,2.5+r()*6]);}for(let k=0;k<14;k++){const a=k*.449,d=112+r()*50;L.push([Math.cos(a)*d,Math.sin(a)*d,10+r()*14,3+r()*8]);}}
  const amp=12+r()*16,pic=8+r()*12,sens=r()*3.14,ci=Math.cos(sens),si=Math.sin(sens),riv=v=>18*Math.sin(v/33+X)+8*Math.sin(v/15),ar=L&&archipel(L),
  brut={collines:(x,z)=>3+(fbm(x/e+X,z/e+Z,3)-.42)*amp*1.5,
    terrasses:(x,z)=>{const v=fbm(x/e+X,z/e+Z,3);return 2.5+fbm(x/20+X,z/20,2)*1.5+7*lisse(.45,.52,v)+6*lisse(.58,.64,v);},
    iles:ar,marais:(x,z)=>Math.max(-1.7,Math.min(4,1.6+(fbm(x/26+X,z/26+Z,3)-.46)*15)),
    cratere:(x,z)=>{const d=Math.hypot(x,z);return mix(-2,3+fbm(x/30+X,z/30+Z,3)*4+pic*Math.exp(-((d/30)**2)),lisse(8,16,d));},
    vallee:(x,z)=>{const u=x*ci+z*si,v=z*ci-x*si,d=Math.abs(u-riv(v));return mix(-2.2,2.5+fbm(x/e+X,z/e+Z,3)*4+amp*.55*lisse(16,60,d),lisse(4,11,d));}}[relief];
  // assez de terre ferme : au moins 60 % de l'arène hors de l'eau (44 % pour des îles)
  const v=[];for(let x=-90;x<=90;x+=9)for(let z=-90;z<=90;z+=9)if(x*x+z*z<8100)v.push(brut(x,z));v.sort((a,b)=>a-b);const hausse=Math.max(0,1.5-v[v.length*(L?.56:.4)|0]),mo=L?0:26+r()*28,h=(x,z)=>brut(x,z)+hausse+(L?0:monts(x,z,mo));
  const vg={vert:null,rouge:['#a8983a',.5],neige:['#f4faff',.8],sable:null,boue:['#3f8f6a',.4],cendre:['#d8431c',.8],automne:[un('#e8842a','#d85a2a','#e6b32e'),.8],feerie:[un('#ff8fc8','#a98fff','#6fe0e0'),.75]}[theme],nu=theme=='neige'||theme=='cendre'||theme=='rouge';
  const k1=un('ruines','ruines','champis','rochers','tours'),k2=un('champis','rochers','colonnes','rochers');
  return{h,sol:SOLS[theme],feuille:vg,gris:{rouge:['#a8553a','#c07a50','#8d4630'],neige:['#8f9aa6','#a9b4bf','#79838f'],cendre:['#3a343a','#4a4247','#2c272c'],boue:['#4f5a4c','#61695a','#434b42'],feerie:['#8f86b0','#a79cc4','#77709a']}[theme],
    eau:lave?LAVE:{couleur:{neige:'#4b93b8',sable:'#18a3b0',boue:'#1c4a3c',feerie:'#7a4fb0'}[theme]||'#1f7f86'},herbe:nu?false:theme=='feerie'||theme=='automne'?true:undefined,fougeres:!nu,fleurs:!nu&&theme!='boue',
    clarte:nuit?1.6:theme=='cendre'?1.35:1,heure:nuit?.76+r()*.1:un(.1,.16,.2,.25,.4,.465),air:{rouge:['#ffcf9a',.35],neige:['#e6f0fa',.6],cendre:['#c2482a',.35],feerie:['#e0a8ff',.4],automne:['#ffd9a0',.25],boue:['#6a9a8a',.3]}[theme],brume:.0055+r()*.005,
    arbres:{dens:.4+r()*.5,trou:.24+r()*.14,esp:theme=='sable'?[.35,.15,.5]:nu?[.6,.4,0]:[.3+r()*.4,.3,.05],palmes:theme=='sable'||theme=='vert',geants:r()<.3?[[(r()-.5)*70,(r()-.5)*70]]:[]},
    decor(m,q){const pose=(n,f)=>semer(q,n,8,92,(x,z,k)=>{if(m.sol(x,z)>1.1&&m.libre(x,z,5))f(x,z,k);}),lueur=nuit||theme=='feerie',cc=lueur?['#38e0c0','#8f7bff','#ff6fb8','#9dff6a']:['#d8432f','#e0672c','#c9365a'];
      if(L)for(let k=1;k<L.length-14;k++){relie(m,[0,0],L[k]);if(k%2)relie(m,L[k],L[k%(L.length-15)+1]);}
      if(relief=='vallee')for(const v of[-70,-35,0,35,70]){const u=riv(v),P=w=>[w*ci-v*si,w*si+v*ci];pont(m,...P(u-10),...P(u+10),1);}
      if(relief=='collines'||relief=='marais'||relief=='cratere')if(q()<.5)pyramide(m,(q()<.5?-1:1)*(28+q()*30),(q()-.5)*70,16+q()*8,5,true);
      const f={ruines:()=>pose(16,(x,z)=>maison(m,q,x,z,7+q()*5,7+q()*5,2.8+q()*2.4)),champis:()=>pose(26,(x,z,k)=>m.champi(x,z,1+q()*4,1.1+q()*1.6,cc[k%cc.length],lueur)),rochers:()=>pose(40,(x,z)=>m.rocher(x,z,1+q()*2.2,.9+q()*2.6)),tours:()=>pose(6,(x,z)=>tour(m,x,z,4+q()*4)),colonnes:()=>pose(18,(x,z)=>colonne(m,x,z,2.4+q()*3.4))};f[k1]();if(k2!=k1)f[k2]();}};};
for(const c of LISTE){c.x??=0;c.z??=0;}
const NB=LISTE.length; // le numéro qui suit la dernière carte désigne la surprise
const carte=(k,n)=>k<NB?LISTE[k]:{id:'surprise',x:0,z:0,n,def:surprise(n)};
window.Cartes={LISTE,NB,carte,tirage:()=>1+(Math.random()*99999|0),nom:(k,n)=>k<NB?txt('l_'+LISTE[k].id):txt('l_surprise',n)};
}
