// Tous les dessins du jeu, en SVG. Lumière venant de la gauche.
{
const svg = (vb,c,cl='') => `<svg viewBox="${vb}" class="${cl}" aria-hidden="true">${c}</svg>`;
const p = (d,f,x='') => `<path d="${d}" fill="${f}" ${x}/>`;
const r = (x,y,w,h,f,q=0,a='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${a}/>`;
const o = (x,y,a,b,f,z='') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${z}/>`;
const t = (x,y,s,f,c) => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" font-weight="800" font-family="Baloo 2,Arial,sans-serif">${c}</text>`;
const tr = (d,c,w,x='') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${x}/>`;
const omb = '#00000026', lum = '#ffffff66';

const {PROD,produit}=Objets;

// Personnages : buste 200 x 250
const QUI = {
  ayse:{s:'#eab994',v:'#7a4a86',foulard:'#d2453e',motif:'#ffd9a0',lun:1,rides:1},
  kemal:{s:'#e3ad86',v:'#5d6b52',ch:'#e8e6e0',mou:'#efede8',cas:'#6a5a48',rides:1,gilet:'#8a6f4d'},
  elif:{s:'#f0c3a0',v:'#f0b429',ch:'#4a2a1c',long:1,sac:'#2f6f8f'},
  hasan:{s:'#cf9468',v:'#2d4a6b',ch:'#1f1a18',mou:'#1f1a18',lunt:1,barbe3:1},
  zeynep:{s:'#f0c6a6',v:'#fbfbf8',ch:'#2b1c18',carre:1,lun:1,steth:1},
  cemal:{s:'#c98c60',v:'#e8772e',ch:'#3a2a22',mou:'#3a2a22',casque:'#f6c92b',bandes:1},
  burak:{s:'#dba57c',v:'#1d3b8f',ch:'#2a1c16',barbe:'#2a1c16',maillot:'#f2cf2c',echarpe:1},
  nuri:{s:'#e2ab84',v:'#2c3038',ch:'#8a8a88',mou:'#77777a',cravate:'#b3202c',degarni:1},
  derya:{s:'#eebd98',v:'#1f8a70',ch:'#7a3a1e',carre:1,boucles:'#f2c230'},
  mehmet:{s:'#e6b48c',v:'#2f7fc9',ch:'#2a1c16',enf:1,cart:'#d8352a',epi:1},
  selin:{s:'#f2c8a8',v:'#f27ba0',ch:'#5a3018',enf:1,couettes:1},
  fatma:{s:'#e8b892',v:'#8a5a9a',foulard:'#f6f2ea',motif:'#8fb0d9',rides:1},
};
const personne = (k,h='ok') => { // h : ok, bof, non
  const q=QUI[k]; let a='';
  if(q.long) a+=p('M52 90Q48 30 100 32t48 58l8 90Q100 190 44 180z',q.ch);
  if(q.carre) a+=p('M50 92Q48 34 100 34t50 58l4 48q-54 14-108 0z',q.ch);
  if(q.couettes) a+=o(42,104,15,24,q.ch)+o(158,104,15,24,q.ch)+o(53,86,6,6,'#fff')+o(147,86,6,6,'#fff');
  if(q.cart) a+=r(40,162,120,88,'#a82018',20);
  const corps='M8 252C8 196 40 176 78 168h44c38 8 70 28 70 84z';
  a+=p(corps,q.v)+tr('M46 200q6 22 4 50M154 200q-6 22-4 50','#0000002a',4)+tr('M78 172q22 22 44 0','#0000002a',3);
  if(q.maillot) a+=p('M60 174l18-6 4 84H54zM118 168l22 6 6 78h-28z',q.maillot);
  if(q.bandes) a+=p('M44 184l16-6 2 74H44zM140 178l16 6v68h-18z','#fdf6b8')+r(20,220,160,12,'#fdf6b8');
  if(q.gilet) a+=p('M30 190l46-22 20 84H12q0-40 18-62zM170 190l-46-22-20 84h84q0-40-18-62z',q.gilet)+p('M124 168l46 22q18 22 18 62h-44z',omb);
  a+=p(corps,'url(#v-tissu)');
  a+=p('M80 138h40v32q-20 20-40 0z',q.s)+p('M80 150q20 14 40-4v16q-26 10-40 0z',omb);
  if(q.cravate) a+=p('M72 168l28 40 28-40 -8-4-20 16-20-16z','#fff')+p('M94 184h12l-3 10 8 40-11 14-11-14 8-40z',q.cravate);
  if(q.steth) a+=tr('M74 168q-6 50 26 54t26-54','#3a4650',5)+o(100,226,8,8,'#9aa6ae')+p('M80 168l20 26 20-26-8-2-12 10-12-10z','#7cc0c8');
  if(q.sac) a+=tr('M56 178q30 30 90 74','#2f6f8f',10);
  if(q.cart) a+=tr('M58 178q-6 30-2 74M142 178q6 30 2 74',q.cart,12);
  if(q.echarpe) a+=p('M66 160q34 26 68 0l6 16q-40 28-80 0z',q.maillot)+p('M112 178l22-6 8 66-24 4z',q.maillot)+p('M114 194l22-5 2 14-22 4zM117 218l22-4 2 12-22 4z',q.v);
  a+= q.foulard?'':o(55,100,8,13,q.s)+o(145,100,8,13,q.s)+o(146,101,4,7,omb);
  if(q.boucles) a+=`<circle cx="54" cy="122" r="7" fill="none" stroke="${q.boucles}" stroke-width="3"/><circle cx="146" cy="122" r="7" fill="none" stroke="${q.boucles}" stroke-width="3"/>`;
  const tete='M56 88Q56 42 100 42t44 46q0 34-14 50-12 14-30 14t-30-14Q56 122 56 88z';
  a+=p(tete,q.s)+p(tete,'url(#v-peau)');
  if(q.barbe) a+=p('M57 100q4 12 14 16 14-8 29-8t29 8q10-4 14-16-1 26-13 40-12 14-30 14t-30-14q-12-14-13-40z',q.barbe);
  if(q.barbe3) a+=p('M58 108q8 12 20 6h44q12 6 20-6-2 20-12 32-12 12-30 12t-30-12q-10-12-12-32z','#1f1a1830');
  a+=o(74,114,9,6,'#e8574a33')+o(126,114,9,6,'#e8574a33');
  // yeux et sourcils
  const by={ok:0,bof:1,non:6}[h], sc=q.mou||q.ch||'#6b5648';
  a+='<g class="yeux">'+[82,118].map(x=>o(x,96,8.5,h=='non'?5.5:7.5,'#fffdf8')+o(x+.5,96.5,5,h=='non'?4.8:5.6,q.iris||'#5a3418')+o(x+.5,96.5,2.7,3,'#160c08')+o(x-1.3,94,1.8,1.8,'#fff')+tr(`M${x-9} ${h=='non'?93:91.5}q9-${h=='non'?3:7} 18 0`,'#3a2018',2.4)).join('')+'</g>';
  a+=tr(`M72 ${82-by/3}Q82 ${77} 91 ${82+by}M109 ${82+by}Q118 ${77} 128 ${82-by/3}`,sc,q.enf?3:4.500);
  a+=p('M99 98q-5 11-7 15 8 7 16 0-4-6-5-15z','#7a30162e')+o(98,110,2.6,3.4,'#fff6e440');
  if(q.rides) a+=tr('M66 98q-4 3-5 6M134 98q4 3 5 6M80 64q20-6 40 0','#00000030',2);
  const by2=q.mou?132:128;
  a+= h=='ok' ? p(`M86 ${by2-3}q14 14 28 0-4 14-14 14t-14-14z`,'#7a2620')+p(`M88 ${by2-2}q12 8 24 0l-2 4q-10 5-20 0z`,'#fff') : h=='bof' ? tr(`M89 ${by2+2}h22`,'#7a2620',3.500) : tr(`M87 ${by2+7}q13-11 26 0`,'#7a2620',4);
  if(q.mou) a+=p('M100 116q-10-5-20 2-6 5-10 4 6 10 30 4 24 6 30-4-4 1-10-4-10-7-20-2z',q.mou);
  // cheveux et coiffes
  if(q.degarni) a+=p('M54 96q-6-30 10-42-4 20 0 40zM146 96q6-30-10-42 4 20 0 40z',q.ch);
  else if(q.ch&&!q.cas&&!q.casque) a+=q.long||q.carre||q.couettes?p('M54 92Q48 34 100 32t46 60Q136 60 106 54 78 78 54 92z',q.ch):p('M53 90Q46 30 100 30t47 60q-6-12-8-26-40 6-74-4-8 12-12 30z',q.ch);
  if(q.ch&&!q.cas&&!q.casque&&!q.degarni) a+=tr('M70 54q12-14 34-14','#ffffff38',6);
  if(q.epi) a+=p('M92 34l6-14 6 12 10-8-2 14z',q.ch);
  if(q.ch&&(q.cas||q.casque)) a+=r(54,76,8,24,q.ch,3)+r(138,76,8,24,q.ch,3);
  if(q.foulard) a+=p('M44 100Q36 22 100 22t56 78q2 40-18 62 10 14 18 20-56 26-112 0 8-6 18-20-20-22-18-62zM62 92q0 34 12 48 10 12 26 12t26-12q12-14 12-48 0-30-38-32-38 2-38 32z',q.foulard,'fill-rule="evenodd"')+p('M44 100Q36 22 100 22t56 78q2 40-18 62 10 14 18 20-56 26-112 0 8-6 18-20-20-22-18-62zM62 92q0 34 12 48 10 12 26 12t26-12q12-14 12-48 0-30-38-32-38 2-38 32z','url(#v-tissu)','fill-rule="evenodd"')+[[62,54],[84,38],[112,38],[136,54],[50,82],[150,84],[52,116],[149,118],[72,172],[100,178],[128,172]].map(([x,y])=>o(x,y,4,4,q.motif)).join('');
  if(q.cas) a+=p('M48 72Q50 28 104 28q46 0 48 40-50-12-104 4z',q.cas)+p('M48 72q30-16 84-12 24 2 26 12-46-10-108 8-6-4-2-8z','#4c4034');
  if(q.casque) a+=p('M50 74Q50 24 100 24t50 50z',q.casque)+tr('M62 60q6-22 24-28','#ffffff80',5)+p('M116 26q34 8 34 48h-18q2-30-16-48z',omb)+r(40,70,120,10,'#e0b01c',5)+r(92,20,16,50,'#ffe06a',6);
  if(q.lun) a+=`<g fill="#ffffff30" stroke="#3a2c28" stroke-width="3"><circle cx="82" cy="97" r="13"/><circle cx="118" cy="97" r="13"/><path d="M95 95q5-4 10 0"/></g>`;
  if(q.lunt) a+=p('M62 56h34v10q-2 10-15 10T62 66zM104 56h34v10q-2 10-15 10t-19-10z','#15181c')+tr('M94 60h12','#15181c',4)+tr('M68 60l8 8M110 60l8 8','#ffffff55',3);
  return svg('0 0 200 250',q.enf?`<g transform="translate(24 60) scale(.76)">${a}</g>`:a,'pers');
};

const chat = dort => svg('0 0 120 80', o(60,75,46,5,omb)+ (dort?
  p('M14 72Q10 40 50 36t60 36z','#8b8f98')+tr('M106 70Q118 52 98 46','#6f737c',9)+p('M14 72q-6-30 18-32l4-10 8 8 10-6 0 12q10 12 2 28z','#a2a6af')+tr('M24 56q4 3 8 0M38 56q4 3 8 0','#2a2c30',2.500)+p('M33 60h5l-2.500 3z','#e88f9a')+tr('M60 42l4 12M74 42l4 14M88 48l2 14','#6f737c',4) :
  tr('M96 70Q122 60 108 34','#6f737c',9)+p('M46 74Q40 40 66 36t36 38z','#8b8f98')+p('M22 40l0-26 14 10h12l14-10v26q0 18-20 18T22 40z','#a2a6af')+o(34,38,4,5,'#d9e86a')+o(50,38,4,5,'#d9e86a')+o(34,38,1.600,4,'#1d1f22')+o(50,38,1.600,4,'#1d1f22')+p('M39 46h6l-3 3z','#e88f9a')+r(46,60,8,14,'#a2a6af',4)+r(60,60,8,14,'#a2a6af',4)), 'chat');
const the = svg('0 0 48 60', o(24,53,19,5,'#fff')+o(24,52,14,3,'#d8352a')+p('M13 10h22q1 12-4 18-3 6 2 14 2 8-9 8t-9-8q5-8 2-14-5-6-4-18z','#e9f5f7aa')+p('M14 16h20q0 8-4 13-2 6 2 13 1 6-8 6t-8-6q4-7 2-13-4-5-4-13z','#b8401a')+p('M17 13q-1 9 3 15l-1 14q-2-6 0-13-4-6-2-16z',lum));
const coeur = svg('0 0 24 24',p('M12 21C4 15 1 11 2 7c1-5 7-6 10-1 3-5 9-4 10 1 1 4-2 8-10 14z','#e2392e'));
const oeil = (x,y,s) => `<g transform="translate(${x} ${y}) scale(${s})">${o(0,0,18,18,'#1741a6')+o(0,0,11,11,'#fff')+o(0,0,7.500,7.500,'#6cc4ea')+o(0,0,3.500,3.500,'#0d1a33')}</g>`;

// La rue vue par la vitrine : 900 x 620
const imm = (x,y,w,h,c,n,m) => { let a=r(x,y,w,h,c)+r(x,y,w,h,'url(#v-mur)')+r(x-5,y-8,w+10,10,'#f3e6cf')+r(x-5,y+2,w+10,5,omb);
  const g=w/n; for(let i=0;i<n;i++) for(let j=0;j<m;j++){ const X=x+i*g+g*.24,Y=y+26+j*92; a+=r(X-4,Y-4,g*.52+8,62,'#f7ecd8',2)+r(X,Y,g*.52,54,'#4d7c8d',0,`class="fen${(i*7+j*3+n)%3}"`)+((i+j*2+n)%3?p(`M${X} ${Y}h${g*.2}q-2 30-${g*.2} 40z`,'#fff6e6b0'):'')+tr(`M${X+g*.34} ${Y+34}l${g*.12}-22`,'#ffffff55',4)+r(X+g*.26-1.500,Y,3,54,'#f7ecd8')+r(X-6,Y+56,g*.52+12,6,'#fff8ea')+r(X-6,Y+62,g*.52+12,4,'#00000030'); } return a; };
const rue = () => `<svg viewBox="0 0 900 620" preserveAspectRatio="xMidYMax slice" class="rue" aria-hidden="true">
<defs><linearGradient id="ciel" x2="0" y2="1"><stop class="c1"/><stop offset="1" class="c2"/></linearGradient></defs>
<rect width="900" height="620" fill="url(#ciel)"/><circle class="astre halo" cx="600" cy="150" r="90"/><circle class="astre" cx="600" cy="150" r="38"/>
<g class="loin">${p('M0 330q90-40 170-20t170-20q110-50 200-10t170-10 190 10v200H0z','#7fb3bd')+p('M392 300q0-52 52-60 52 8 52 60z','#6aa1ad')+r(376,296,136,50,'#6aa1ad')+[352,528].map(x=>r(x,180,9,160,'#6aa1ad')+p(`M${x-2} 182l6.500-34 6.500 34z`,'#6aa1ad')+r(x-4,226,17,5,'#6aa1ad')).join('')+r(441,222,4,20,'#6aa1ad')}</g>
${imm(610,150,150,400,'#d9694f',2,3)+imm(752,90,170,460,'#e9b44c',2,4)+imm(-30,60,250,490,'#e58f6a',3,4)+imm(214,190,130,360,'#5c9f97',2,3)}
${tr('M214 226Q420 300 612 210','#5a4a40',2.500)+[[270,247,'#fff'],[312,259,'#e2392e'],[356,267,'#f2c230'],[402,270,'#fff'],[448,266,'#2f7fc9'],[494,256,'#f27ba0'],[540,243,'#fff']].map(([x,y,c],i)=>i%2?p(`M${x} ${y}h30v40h-30z`,c):p(`M${x-4} ${y}l10-3h18l10 3-4 12-6-2v32H${x+4}v-32l-6 2z`,c)).join('')}
${r(88,236,132,8,'#6b4a3a')+[...Array(10)].map((_,i)=>r(92+i*13.500,200,3,38,'#3c3f45')).join('')+r(88,196,132,5,'#3c3f45')+[104,136,184].map(x=>p(`M${x-9} 188h18l-3 14h-12z`,'#b5532f')+o(x,183,11,8,'#3f8f3a')+o(x-4,178,4,4,'#f05a6e')+o(x+5,181,4,4,'#f7c1cf')).join('')}
<g class="ucuz">${r(620,404,284,146,'#eef1f4')+r(620,404,284,40,'#f7d400')+t(752,434,30,'#c2182b','UCUZMAR')+r(634,456,110,94,'#a9c6d6')+r(756,456,130,94,'#a9c6d6')}</g>
${r(0,540,900,90,'#a99a86')+r(0,540,900,9,'#eadfcd')+[...Array(5)].map((_,j)=>[...Array(19)].map((_,i)=>r(i*50-(j%2)*25,553+j*15,46,12,['#b9aa95','#ad9d88','#c4b6a2'][(i*3+j)%3],4)).join('')).join('')+tr('M0 586h900M0 612h900','#6d665d',3)}
<g class="tram">${r(0,430,250,146,'#c2261d',14)+r(0,430,250,146,'url(#v-mur)',14)+r(0,500,250,14,'#f7ecd8')+[14,62,110,158,206].map(x=>r(x,446,36,46,'#bfe3ee',5)+tr(`M${x+7} 484l16-30`,'#ffffff80',5)).join('')+r(80,416,90,20,'#f7ecd8',5)+t(125,431,14,'#c2261d','TÜNEL')+tr('M125 416l26-40','#33383f',4)+[50,200].map(x=>o(x,576,18,18,'#2a2c30')+o(x,576,7,7,'#9aa4ab')).join('')}</g>
${tr('M690 560V330q0-18-24-18','#2c3a3c',7)+p('M650 312h32l6 22h-44z','#2c3a3c')+o(666,337,15,7,'#fff0b0','class="lampe"')}
<g class="pluie">${[...Array(46)].map((_,i)=>tr(`M${(i*137)%900} ${(i*83)%600}l-8 34`,'#e4f2f8aa',2.500)).join('')}</g>
<rect width="900" height="620" class="nuit"/></svg>`;

const drapeaux = `<svg viewBox="0 0 900 60" preserveAspectRatio="xMidYMin slice" class="guir" aria-hidden="true">${tr('M0 6Q225 44 450 12T900 6','#7a5a3a',3)+[...Array(17)].map((_,i)=>{const x=26+i*53,y=x<450?6+38*Math.sin(x/450*3.14)*.62:6+20*Math.sin((x-450)/450*3.14)*.2;return p(`M${x-13} ${y+3}h26l-13 26z`,['#e2392e','#fff','#f2c230','#1f8a8c'][i%4])}).join('')}</svg>`;

// Affiche de l'écran titre : la devanture
const devanture = (store='#e2392e') => `<svg viewBox="0 0 1000 640" preserveAspectRatio="xMidYMax slice" class="dev" aria-hidden="true">
<defs><linearGradient id="dc" x2="0" y2="1"><stop stop-color="#38a9bd"/><stop offset="1" stop-color="#ffe0a3"/></linearGradient><linearGradient id="dv" x2="1" y2="1"><stop stop-color="#ffe9b0"/><stop offset="1" stop-color="#f3b85a"/></linearGradient></defs>
${r(0,0,1000,640,'url(#dc)')+o(806,132,48,48,'#fff3cf')+p('M0 360q120-60 260-30t260-30 260 0 220 10v300H0z','#7fbcc0')+[640,790].map(x=>r(x,170,11,190,'#63a5ad')+p(`M${x-2} 172l7.500-42 7.500 42z`,'#63a5ad')+r(x-4,222,19,6,'#63a5ad')).join('')+p('M656 330q0-62 64-72 64 10 64 72z','#63a5ad')}
${imm(-40,70,230,510,'#e58f6a',2,5)+imm(812,120,230,460,'#e9b44c',2,4)}
${r(170,-20,660,600,'#c9543d')+r(700,-20,130,600,omb)+[250,450,650].map(x=>r(x-8,-20,116,104,'#f7ecd8',3)+r(x,-20,100,96,'#4d7c8d')+r(x+48,-20,5,96,'#f7ecd8')+p(`M${x-14} 84h128v9H${x-14}z`,'#f7ecd8')).join('')}
${r(190,268,620,300,'#17696c')+r(212,300,360,206,'url(#dv)')+r(600,300,186,268,'url(#dv)')+r(212,506,360,62,'#1f8a8c')+[...Array(9)].map((_,i)=>p(`M${232+i*40} 517l16 20-16 20-16-20z`,'#f7ecd8')+p(`M${232+i*40} 527l8 10-8 10-8-10z`,'#e2392e')).join('')}
${[366,436].map(y=>r(212,y,360,7,'#8a5528')).join('')}
${['cay','salca','makarna','seker','yag','biskuvi','deterjan'].map((k,i)=>`<g transform="translate(${218+i*50} 316) scale(.8)">${PROD[k]()}</g>`).join('')+['gazoz','su','sut','yogurt','gazoz','kolonya','su'].map((k,i)=>`<g transform="translate(${218+i*50} 386) scale(.8)">${PROD[k]()}</g>`).join('')+['ekmek','ekmek','simit','simit','ekmek'].map((k,i)=>`<g transform="translate(${222+i*68} 444) scale(1)">${PROD[k]()}</g>`).join('')}
${r(600,300,186,268,'none',0,'stroke="#0f4b4e" stroke-width="12"')+r(690,300,6,268,'#0f4b4e')+o(678,440,5,14,'#e9b949')+o(708,440,5,14,'#e9b949')+oeil(740,350,.9)}
${[0,1,2,3,4,5,6,7,8,9,10,11,12].map(i=>p(`M${190+i*47.700} 226h47.700l${(i-6)*3+4} 62q-24 20-47.700 0z`.replace('l-','l-'),i%2?'#fff8ea':store)).join('')+p('M190 226h620v8H190z',omb)}
${r(176,120,648,108,'#f2c230',8)+r(186,130,628,88,'#c2261d',5)}<text id="ens" x="500" y="196" text-anchor="middle" font-size="64" font-weight="800" fill="#fff8ea" font-family="Baloo 2,Arial,sans-serif"></text>
${r(0,568,1000,80,'#cbb79a')+r(0,568,1000,8,'#eadcc4')}
${[[220,'domates'],[300,'domates'],[380,'gazete']].map(([x,k])=>p(`M${x} 548h74l-5 40h-64z`,'#a8703a')+p(`M${x} 548h74l-1 8h-72z`,'#c98f50')+`<g transform="translate(${x+8} 500) scale(.9)">${PROD[k]()}</g>`).join('')}
</svg>`;
// Décorations de la boutique
const deco={
  nazar:svg('0 0 60 150',tr('M30 0v72','#e9d9b8',2.5)+o(30,56,5,5,'#f2c230')+`<g transform="translate(30 98) scale(1.45)">${o(0,0,18,18,'#1741a6')+o(0,0,11,11,'#fff')+o(0,0,7.5,7.5,'#6cc4ea')+o(0,0,3.5,3.5,'#0d1a33')+o(-7,-9,4,2.500,'#ffffff80')}</g>`+[22,30,38].map(x=>tr(`M${x} 122v18`,'#1741a6',2.500)+o(x,143,3,3,'#f2c230')).join('')),
  plante:svg('0 0 90 120',o(45,115,32,5,omb)+[[24,58,17],[66,56,17],[45,40,20],[32,34,13],[60,30,14],[45,64,20],[14,44,10],[76,40,11],[46,18,12]].map(([x,y,q],i)=>o(x,y,q,q*.8,['#2f8a3e','#267a35','#3fa14e'][i%3])).join('')+[[30,50],[58,48],[44,30],[50,62],[36,66],[62,34]].map(([x,y])=>tr(`M${x} ${y}q6-6 12-3`,'#7cc87a',2.500)).join('')+p('M18 74h54l-7 40H25z','#c8643a')+p('M52 74h20l-7 40H50z',omb)+r(14,68,62,12,'#dd7a4c',4)+r(14,68,62,4,'#ffffff40',3)),
  lampe:svg('0 0 80 170',tr('M40 0v44','#8a6a2c',3)+p('M26 50q14-18 28 0z','#d9a93c')+p('M24 52h32q18 20 14 44-6 28-30 28T10 96q-4-24 14-44z','#e8552e')+[[24,70,'#2f7fc9'],[40,64,'#f2c230'],[56,70,'#1f8a8c'],[18,92,'#f2c230'],[32,88,'#fff3cf'],[48,88,'#d23c7a'],[62,92,'#2f7fc9'],[27,110,'#1f8a8c'],[41,110,'#f2c230'],[54,109,'#fff3cf']].map(([x,y,c])=>`<path d="M${x} ${y-9}l8 9-8 9-8-9z" fill="${c}" stroke="#7a2a16" stroke-width="1.500"/>`).join('')+p('M26 124h28l-6 10H32z','#d9a93c')+tr('M40 134v14','#d9a93c',2.500)+o(40,152,4,6,'#d9a93c'),'lum'),
  cadre:svg('0 0 100 90',o(50,86,40,4,omb)+r(6,6,88,78,'#7a4820',4)+r(6,6,88,78,'none',4,'stroke="#d9a566" stroke-width="3"')+r(16,16,68,58,'#e6d3ac')+r(16,56,68,18,'#a98f68')+r(24,30,52,26,'#c7ac7e')+[0,1,2,3,4,5].map(i=>p(`M${22+i*9.300} 26h9.300v9q-4.600 4-9.300 0z`,i%2?'#f3e6c8':'#8d7350')).join('')+p('M40 74q0-18 10-18t10 18z','#6b563b')+o(50,49,7,8,'#d9bf92')+p('M42 50q-1-12 8-12t8 12q-3-6-8-6t-8 6z','#4c3b28')+tr('M47 52q3 3 6 0','#6b563b',1.500)+p('M16 16h30L22 74h-6z','#ffffff30')),
};
window.Dessins={deco,...Objets,QUI,personne,chat,the,coeur,rue,drapeaux,devanture,oeil:svg('-20 -20 40 40',oeil(0,0,1))};
}
