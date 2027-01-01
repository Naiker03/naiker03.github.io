// Tous les dessins du jeu, en SVG. Lumière venant de la gauche.
{
const svg = (vb,c,cl='') => `<svg viewBox="${vb}" class="${cl}" aria-hidden="true">${c}</svg>`;
const p = (d,f,x='') => `<path d="${d}" fill="${f}" ${x}/>`;
const r = (x,y,w,h,f,q=0,a='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${a}/>`;
const o = (x,y,a,b,f,z='') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${z}/>`;
const t = (x,y,s,f,c) => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" font-weight="800" font-family="Baloo 2,Arial,sans-serif">${c}</text>`;
const tr = (d,c,w,x='') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${x}/>`;
const omb = '#00000026', lum = '#ffffff66';

const sachet = (a,b,txt,s=10) => p('M14 10h36l-2 6 3 42H13l3-42z',a)+p('M40 10h10l-2 6 3 42H40z',omb)+p('M14 10h36l-1 5H15z',b)+t(32,42,s,'#fff',txt);
const bout = (c,cap,et,txt) => p('M26 12h12v7c0 5 7 7 7 15v22q0 4-4 4H23q-4 0-4-4V34c0-8 7-10 7-15z',c)+r(25,5,14,8,cap,2)+r(19,34,26,14,et)+t(32,45,9,'#fff',txt)+p('M39 24c4 3 6 6 6 10v22q0 4-4 4h-3z',omb)+p('M23 32q0-4 3-7v30h-3z',lum);
const boite = (c,d,txt,s) => r(12,10,40,50,c,3)+r(42,10,10,50,omb,3)+r(12,24,40,20,d)+t(31,38,s,'#fff',txt);
const PROD = {
  ekmek: () => o(32,56,27,4,omb)+p('M5 40C6 24 20 18 32 18s26 6 27 22c0 11-10 15-27 15S5 51 5 40z','#d98d3c')+p('M9 36C12 25 22 21 32 21s18 3 22 12c-8-5-14-6-22-6s-16 3-23 9z','#f0b465')+tr('M18 27l7 13M30 24l6 14M42 26l5 12','#fbe0ad',4),
  simit: () => o(32,57,22,4,omb)+`<circle cx="32" cy="34" r="18" fill="none" stroke="#a9571c" stroke-width="13"/><circle cx="31" cy="33" r="18" fill="none" stroke="#c9772c" stroke-width="8"/>`+[...Array(16)].map((_,i)=>{const a=i*.393;return o(32+18*Math.cos(a)+(i%3-1)*2,34+18*Math.sin(a)+(i%2)*3-1,2,1.3,'#fbe6b8')}).join(''),
  su: () => bout('#a9def2','#1b6fc2','#1b6fc2','SU'),
  gazoz: () => bout('#f3e08a','#d23b2f','#1f9a56','gazoz').replace('font-size="9"','font-size="8"'),
  biskuvi: () => r(6,20,52,28,'#d8352a',4)+r(6,38,52,10,omb,4)+t(27,37,10,'#fff','bisküvi')+`<circle cx="50" cy="34" r="11" fill="#e2a757"/>`+o(47,31,1.5,1.5,'#9c6222')+o(53,33,1.5,1.5,'#9c6222')+o(49,38,1.5,1.5,'#9c6222'),
  sakiz: () => p('M8 26l40-8 6 18-40 10z','#f36fa4')+p('M14 46l40-10v5L16 52z','#b93d72')+p('M8 26l6 20 2 6-7-20z','#d9558a')+`<g transform="rotate(-12 32 34)">${t(32,37,11,'#fff','sakız')}</g>`,
  makarna: () => sachet('#2f6fc0','#f2c230','makarna',9)+tr('M20 50q4-6 8 0t8 0 8 0','#ffdf7a',4),
  cay: () => sachet('#a3201d','#e9b949','ÇAY',14)+p('M26 52q6-8 13-1-7 6-13 1z','#7dbb4a'),
  cekirdek: () => sachet('#1e1e22','#f2c230','çekirdek',9)+[[22,52],[30,49],[38,53],[43,48]].map(([x,y])=>o(x,y,2.2,4,'#f6ead2',`transform="rotate(${x} ${x} ${y})"`)).join(''),
  seker: () => boite('#fdfdfb','#2b7fc4','ŞEKER',11)+r(18,49,7,7,'#dfe9f0',1)+r(27,49,7,7,'#dfe9f0',1),
  salca: () => r(12,14,40,46,'#c92a1e',3)+o(32,14,20,5,'#d9d9d6')+o(32,14,16,3,'#b9b9b6')+r(12,30,40,18,'#fff3d8')+t(32,43,11,'#c92a1e','salça')+r(43,16,9,43,omb),
  yag: () => p('M20 18h16l4 6h6q4 0 4 5v27q0 4-4 4H18q-4 0-4-4V26q0-5 6-8z','#f4c22e')+r(23,8,11,11,'#2c8b45',2)+p('M42 32h4v14h-4z','#fff9d9')+r(16,36,24,15,'#2c8b45',2)+t(28,47,10,'#fff','yağ')+p('M42 26h4q4 0 4 4v26q0 4-4 4h-4z',omb),
  sut: () => p('M16 22l6-12h20l6 12v38H16z','#fdfefe')+p('M16 22l6-12h20l6 12z','#cfe3f2')+r(16,32,32,16,'#2e86c9')+t(32,44,12,'#fff','SÜT')+r(39,22,9,38,omb)+r(22,6,20,5,'#e8f1f7',1),
  yumurta: () => [14,26,38,50].map(x=>o(x,31,6.5,9,'#efc79c')+o(x-2,27,2,3,'#fbe5cc')).join('')+p('M5 34h54l-4 18H9z','#9aa79c')+p('M5 34h54l-1 5H6z','#b7c2b8')+p('M9 52l-1-5h48l-1 5z',omb),
  yogurt: () => p('M10 22h44l-5 36H15z','#fdfefe')+p('M42 22h12l-5 36h-9z',omb)+o(32,21,23,5,'#2c9a63')+p('M12 32h40l-2 14H14z','#2c9a63')+t(32,43,11,'#fff','yoğurt'),
  ayran: () => p('M16 18h32l-4 42H20z','#fdfefe')+p('M39 18h9l-4 42h-7z',omb)+o(32,18,17,4,'#c9d5dc')+p('M17 30h30l-1.500 15h-27z','#2272b8')+t(32,42,11,'#fff','ayran'),
  peynir: () => o(32,57,26,4,omb)+p('M6 36l22-14 30 8-20 14z','#fffdf4')+p('M6 36l32 8v13L6 50z','#efe9d6')+p('M38 44l20-14v13L38 57z','#d8d0b8')+o(16,43,2.500,1.800,'#d8d0b8')+o(28,49,2,1.500,'#d8d0b8'),
  sucuk: () => tr('M18 14C2 34 14 58 32 56S62 34 46 14','#7b1f1b',12)+tr('M16 17C4 35 15 54 31 53','#b34236',3)+tr('M18 14l14-7 14 7','#e9ddc4',2.500)+o(18,14,4,4,'#d9c9a5')+o(46,14,4,4,'#d9c9a5'),
  domates: () => o(32,57,25,4,omb)+[[19,42],[45,42],[32,33]].map(([x,y])=>o(x,y,14,13,'#dc3a28')+p(`M${x+4} ${y-12}q12 4 9 16-4 9-13 9 12-9 4-25z`,omb)+o(x-6,y-5,3,2,'#ff9a86')+p(`M${x-6} ${y-11}l6 2 6-3-3 5 3 3-6-1-5 2 2-4z`,'#3f8f3a')).join(''),
  gazete: () => p('M8 16l42-6 6 40-42 8z','#f3efe4')+p('M8 16l42-6 1 8-42 6z','#c42a22')+`<g transform="rotate(-8 30 20)">${t(29,21,8,'#fff','GAZETE')}</g>`+p('M12 30l18-3 2 14-18 3z','#9db4bf')+tr('M35 27l14-2M36 32l14-2M37 37l14-2M16 49l36-6','#8d8a80',2),
  deterjan: () => p('M12 20q0-6 6-6h28q6 0 6 6v36q0 4-4 4H16q-4 0-4-4z','#6a3fb0')+r(22,6,20,10,'#f2c230',2)+p('M42 14h4q6 0 6 6v36q0 4-4 4h-6z',omb)+o(31,38,14,11,'#fff')+t(31,42,9,'#6a3fb0','deterjan').replace('font-size="9"','font-size="6.500"')+o(20,26,3,3,lum)+o(27,22,2,2,lum),
  kolonya: () => r(18,24,28,36,'#e7e98f',5)+r(26,14,12,11,'#cdd06c')+r(23,6,18,10,'#c79a35',2)+r(21,34,22,18,'#fffef2',2)+t(32,46,7,'#8a6a16','kolonya')+r(38,24,8,36,omb,5)+r(20,27,3,30,lum,1),
  dondurma: () => p('M20 34h24L32 62z','#dc9a4a')+tr('M24 38l10 14M32 36l6 10M40 38L30 52','#b9762c',1.500)+o(24,28,10,10,'#f7a8c0')+o(40,28,10,10,'#8b5633')+o(32,18,11,11,'#fff4d6')+o(28,14,3,2,'#fff'),
  pide: () => o(32,57,26,4,omb)+o(32,38,28,18,'#c47a2c')+o(31,36,25,15,'#eab263')+tr('M12 30l34 20M22 24l32 18M10 42l26-19M22 50l30-21','#c98a3c',2.500)+[[20,34],[32,30],[44,36],[30,43],[38,45]].map(([x,y])=>o(x,y,1.500,1,'#3a2a1a')).join(''),
  lokum: () => r(6,20,52,38,'#8c1f4a',4)+r(10,24,44,30,'#fbeedd',2)+[0,1,2].map(i=>[0,1].map(j=>r(13+i*14,27+j*13,11,10,['#f29bb2','#a8cf7d','#f3c661'][(i+j)%3],2)+r(13+i*14,27+j*13,11,3,'#ffffff88',2)).join('')).join('')+t(32,17,10,'#fff','lokum'),
};
const produit = k => svg('0 0 64 64',PROD[k](),'pr');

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
  a+=p(corps,q.v)+p('M122 168c38 8 70 28 70 84h-48c6-34 0-64-22-84z',omb);
  if(q.maillot) a+=p('M60 174l18-6 4 84H54zM118 168l22 6 6 78h-28z',q.maillot);
  if(q.bandes) a+=p('M44 184l16-6 2 74H44zM140 178l16 6v68h-18z','#fdf6b8')+r(20,220,160,12,'#fdf6b8');
  if(q.gilet) a+=p('M30 190l46-22 20 84H12q0-40 18-62zM170 190l-46-22-20 84h84q0-40-18-62z',q.gilet)+p('M124 168l46 22q18 22 18 62h-44z',omb);
  a+=p('M80 138h40v32q-20 20-40 0z',q.s)+p('M80 150q20 14 40-4v16q-26 10-40 0z',omb);
  if(q.cravate) a+=p('M72 168l28 40 28-40 -8-4-20 16-20-16z','#fff')+p('M94 184h12l-3 10 8 40-11 14-11-14 8-40z',q.cravate);
  if(q.steth) a+=tr('M74 168q-6 50 26 54t26-54','#3a4650',5)+o(100,226,8,8,'#9aa6ae')+p('M80 168l20 26 20-26-8-2-12 10-12-10z','#7cc0c8');
  if(q.sac) a+=tr('M56 178q30 30 90 74','#2f6f8f',10);
  if(q.cart) a+=tr('M58 178q-6 30-2 74M142 178q6 30 2 74',q.cart,12);
  if(q.echarpe) a+=p('M66 160q34 26 68 0l6 16q-40 28-80 0z',q.maillot)+p('M112 178l22-6 8 66-24 4z',q.maillot)+p('M114 194l22-5 2 14-22 4zM117 218l22-4 2 12-22 4z',q.v);
  a+= q.foulard?'':o(55,100,8,13,q.s)+o(145,100,8,13,q.s)+o(146,101,4,7,omb);
  if(q.boucles) a+=`<circle cx="54" cy="122" r="7" fill="none" stroke="${q.boucles}" stroke-width="3"/><circle cx="146" cy="122" r="7" fill="none" stroke="${q.boucles}" stroke-width="3"/>`;
  const tete='M56 88Q56 42 100 42t44 46q0 34-14 50-12 14-30 14t-30-14Q56 122 56 88z';
  a+=p(tete,q.s)+p('M116 45q28 8 28 43 0 34-14 50-10 12-24 14 24-32 10-107z',omb);
  if(q.barbe) a+=p('M57 100q4 12 14 16 14-8 29-8t29 8q10-4 14-16-1 26-13 40-12 14-30 14t-30-14q-12-14-13-40z',q.barbe);
  if(q.barbe3) a+=p('M58 108q8 12 20 6h44q12 6 20-6-2 20-12 32-12 12-30 12t-30-12q-10-12-12-32z','#1f1a1830');
  a+=o(74,114,9,6,'#e8574a33')+o(126,114,9,6,'#e8574a33');
  // yeux et sourcils
  const by={ok:0,bof:1,non:6}[h], sc=q.mou||q.ch||'#6b5648';
  a+=o(82,96,5,h=='non'?4:6,'#2a1a14')+o(118,96,5,h=='non'?4:6,'#2a1a14')+o(80.500,94,1.600,1.800,'#fff')+o(116.500,94,1.600,1.800,'#fff');
  a+=tr(`M72 ${82-by/3}Q82 ${77} 91 ${82+by}M109 ${82+by}Q118 ${77} 128 ${82-by/3}`,sc,q.enf?3:4.500);
  a+=p('M98 98q-4 12-6 15 7 6 14 0-3-5-4-15z',omb);
  if(q.rides) a+=tr('M66 98q-4 3-5 6M134 98q4 3 5 6M80 64q20-6 40 0','#00000030',2);
  const by2=q.mou?132:128;
  a+= h=='ok' ? p(`M86 ${by2-3}q14 14 28 0-4 14-14 14t-14-14z`,'#7a2620')+p(`M88 ${by2-2}q12 8 24 0l-2 4q-10 5-20 0z`,'#fff') : h=='bof' ? tr(`M89 ${by2+2}h22`,'#7a2620',3.500) : tr(`M87 ${by2+7}q13-11 26 0`,'#7a2620',4);
  if(q.mou) a+=p('M100 116q-10-5-20 2-6 5-10 4 6 10 30 4 24 6 30-4-4 1-10-4-10-7-20-2z',q.mou);
  // cheveux et coiffes
  if(q.degarni) a+=p('M54 96q-6-30 10-42-4 20 0 40zM146 96q6-30-10-42 4 20 0 40z',q.ch);
  else if(q.ch&&!q.cas&&!q.casque) a+=q.long||q.carre||q.couettes?p('M54 92Q48 34 100 32t46 60Q136 60 106 54 78 78 54 92z',q.ch):p('M53 90Q46 30 100 30t47 60q-6-12-8-26-40 6-74-4-8 12-12 30z',q.ch);
  if(q.epi) a+=p('M92 34l6-14 6 12 10-8-2 14z',q.ch);
  if(q.ch&&(q.cas||q.casque)) a+=r(54,76,8,24,q.ch,3)+r(138,76,8,24,q.ch,3);
  if(q.foulard) a+=p('M44 100Q36 22 100 22t56 78q2 40-18 62 10 14 18 20-56 26-112 0 8-6 18-20-20-22-18-62zM62 92q0 34 12 48 10 12 26 12t26-12q12-14 12-48 0-30-38-32-38 2-38 32z',q.foulard,'fill-rule="evenodd"')+[[62,54],[84,38],[112,38],[136,54],[50,82],[150,84],[52,116],[149,118],[72,172],[100,178],[128,172]].map(([x,y])=>o(x,y,4,4,q.motif)).join('');
  if(q.cas) a+=p('M48 72Q50 28 104 28q46 0 48 40-50-12-104 4z',q.cas)+p('M48 72q30-16 84-12 24 2 26 12-46-10-108 8-6-4-2-8z','#4c4034');
  if(q.casque) a+=p('M50 74Q50 24 100 24t50 50z',q.casque)+p('M116 26q34 8 34 48h-18q2-30-16-48z',omb)+r(40,70,120,10,'#e0b01c',5)+r(92,20,16,50,'#ffe06a',6);
  if(q.lun) a+=`<g fill="#ffffff30" stroke="#3a2c28" stroke-width="3"><circle cx="82" cy="97" r="13"/><circle cx="118" cy="97" r="13"/><path d="M95 95q5-4 10 0"/></g>`;
  if(q.lunt) a+=p('M62 56h34v10q-2 10-15 10T62 66zM104 56h34v10q-2 10-15 10t-19-10z','#15181c')+tr('M94 60h12','#15181c',4)+tr('M68 60l8 8M110 60l8 8','#ffffff55',3);
  return svg('0 0 200 250',q.enf?`<g transform="translate(24 60) scale(.76)">${a}</g>`:a,'pers');
};

const chat = dort => svg('0 0 120 80', o(60,75,46,5,omb)+ (dort?
  p('M14 72Q10 40 50 36t60 36z','#8b8f98')+tr('M106 70Q118 52 98 46','#6f737c',9)+p('M14 72q-6-30 18-32l4-10 8 8 10-6 0 12q10 12 2 28z','#a2a6af')+tr('M24 56q4 3 8 0M38 56q4 3 8 0','#2a2c30',2.500)+p('M33 60h5l-2.500 3z','#e88f9a')+tr('M60 42l4 12M74 42l4 14M88 48l2 14','#6f737c',4) :
  tr('M96 70Q122 60 108 34','#6f737c',9)+p('M46 74Q40 40 66 36t36 38z','#8b8f98')+p('M22 40l0-26 14 10h12l14-10v26q0 18-20 18T22 40z','#a2a6af')+o(34,38,4,5,'#d9e86a')+o(50,38,4,5,'#d9e86a')+o(34,38,1.600,4,'#1d1f22')+o(50,38,1.600,4,'#1d1f22')+p('M39 46h6l-3 3z','#e88f9a')+r(46,60,8,14,'#a2a6af',4)+r(60,60,8,14,'#a2a6af',4)), 'chat');
const the = svg('0 0 48 60', o(24,53,19,5,'#fff')+o(24,52,14,3,'#d8352a')+p('M13 10h22q1 12-4 18-3 6 2 14 2 8-9 8t-9-8q5-8 2-14-5-6-4-18z','#e9f5f7aa')+p('M14 16h20q0 8-4 13-2 6 2 13 1 6-8 6t-8-6q4-7 2-13-4-5-4-13z','#b8401a')+p('M17 13q-1 9 3 15l-1 14q-2-6 0-13-4-6-2-16z',lum));
const panier = plein => svg('0 0 90 90', tr('M18 46Q45-22 72 46','#a8743a',5)+(plein?`<g transform="translate(14 14) scale(.6)">${PROD.ekmek()}</g><g transform="translate(40 12) scale(.6)">${PROD.sut()}</g>`:'')+p('M8 44h74l-9 38q-28 8-56 0z','#c9914c')+p('M58 44h24l-9 38q-8 2-15 3z',omb)+tr('M11 54h68M13 64h64M15 74h60','#8e5f2a',3)+tr('M28 45l4 38M45 45v40M62 45l-4 38','#e6b878',3)+r(5,40,80,8,'#e0ac66',4));
const coeur = svg('0 0 24 24',p('M12 21C4 15 1 11 2 7c1-5 7-6 10-1 3-5 9-4 10 1 1 4-2 8-10 14z','#e2392e'));
const oeil = (x,y,s) => `<g transform="translate(${x} ${y}) scale(${s})">${o(0,0,18,18,'#1741a6')+o(0,0,11,11,'#fff')+o(0,0,7.500,7.500,'#6cc4ea')+o(0,0,3.500,3.500,'#0d1a33')}</g>`;

// La rue vue par la vitrine : 900 x 620
const imm = (x,y,w,h,c,n,m) => { let a=r(x,y,w,h,c)+r(x+w*.72,y,w*.28,h,omb)+r(x-5,y-8,w+10,10,'#f3e6cf')+r(x-5,y+2,w+10,5,omb);
  const g=w/n; for(let i=0;i<n;i++) for(let j=0;j<m;j++){ const X=x+i*g+g*.24,Y=y+26+j*92; a+=r(X-4,Y-4,g*.52+8,62,'#f7ecd8',2)+r(X,Y,g*.52,54,'#4d7c8d',0,`class="fen${(i*7+j*3+n)%3}"`)+r(X+g*.26-1.500,Y,3,54,'#f7ecd8'); } return a; };
const rue = () => `<svg viewBox="0 0 900 620" preserveAspectRatio="xMidYMax slice" class="rue" aria-hidden="true">
<defs><linearGradient id="ciel" x2="0" y2="1"><stop class="c1"/><stop offset="1" class="c2"/></linearGradient></defs>
<rect width="900" height="620" fill="url(#ciel)"/><circle class="astre" cx="600" cy="150" r="38"/>
<g class="loin">${p('M0 330q90-40 170-20t170-20q110-50 200-10t170-10 190 10v200H0z','#7fb3bd')+p('M392 300q0-52 52-60 52 8 52 60z','#6aa1ad')+r(376,296,136,50,'#6aa1ad')+[352,528].map(x=>r(x,180,9,160,'#6aa1ad')+p(`M${x-2} 182l6.500-34 6.500 34z`,'#6aa1ad')+r(x-4,226,17,5,'#6aa1ad')).join('')+r(441,222,4,20,'#6aa1ad')}</g>
${imm(610,150,150,400,'#d9694f',2,3)+imm(752,90,170,460,'#e9b44c',2,4)+imm(-30,60,250,490,'#e58f6a',3,4)+imm(214,190,130,360,'#5c9f97',2,3)}
${tr('M214 226Q420 300 612 210','#5a4a40',2.500)+[[270,247,'#fff'],[312,259,'#e2392e'],[356,267,'#f2c230'],[402,270,'#fff'],[448,266,'#2f7fc9'],[494,256,'#f27ba0'],[540,243,'#fff']].map(([x,y,c],i)=>i%2?p(`M${x} ${y}h30v40h-30z`,c):p(`M${x-4} ${y}l10-3h18l10 3-4 12-6-2v32H${x+4}v-32l-6 2z`,c)).join('')}
${r(88,236,132,8,'#6b4a3a')+[...Array(10)].map((_,i)=>r(92+i*13.500,200,3,38,'#3c3f45')).join('')+r(88,196,132,5,'#3c3f45')+[104,136,184].map(x=>p(`M${x-9} 188h18l-3 14h-12z`,'#b5532f')+o(x,183,11,8,'#3f8f3a')+o(x-4,178,4,4,'#f05a6e')+o(x+5,181,4,4,'#f7c1cf')).join('')}
<g class="ucuz">${r(620,404,284,146,'#eef1f4')+r(620,404,284,40,'#f7d400')+t(752,434,30,'#c2182b','UCUZMAR')+r(634,456,110,94,'#a9c6d6')+r(756,456,130,94,'#a9c6d6')}</g>
${r(0,548,900,80,'#b7a893')+r(0,548,900,9,'#e0d4c0')+tr('M0 588h900','#9c8d78',3)}
<g class="pluie">${[...Array(46)].map((_,i)=>tr(`M${(i*137)%900} ${(i*83)%600}l-8 34`,'#e4f2f8aa',2.500)).join('')}</g>
<rect width="900" height="620" class="nuit"/></svg>`;

const drapeaux = `<svg viewBox="0 0 900 60" preserveAspectRatio="xMidYMin slice" class="guir" aria-hidden="true">${tr('M0 6Q225 44 450 12T900 6','#7a5a3a',3)+[...Array(17)].map((_,i)=>{const x=26+i*53,y=x<450?6+38*Math.sin(x/450*3.14)*.62:6+20*Math.sin((x-450)/450*3.14)*.2;return p(`M${x-13} ${y+3}h26l-13 26z`,['#e2392e','#fff','#f2c230','#1f8a8c'][i%4])}).join('')}</svg>`;

// Affiche de l'écran titre : la devanture
const devanture = () => `<svg viewBox="0 0 1000 640" preserveAspectRatio="xMidYMax slice" class="dev" aria-hidden="true">
<defs><linearGradient id="dc" x2="0" y2="1"><stop stop-color="#38a9bd"/><stop offset="1" stop-color="#ffe0a3"/></linearGradient><linearGradient id="dv" x2="1" y2="1"><stop stop-color="#ffe9b0"/><stop offset="1" stop-color="#f3b85a"/></linearGradient></defs>
${r(0,0,1000,640,'url(#dc)')+o(806,132,48,48,'#fff3cf')+p('M0 360q120-60 260-30t260-30 260 0 220 10v300H0z','#7fbcc0')+[640,790].map(x=>r(x,170,11,190,'#63a5ad')+p(`M${x-2} 172l7.500-42 7.500 42z`,'#63a5ad')+r(x-4,222,19,6,'#63a5ad')).join('')+p('M656 330q0-62 64-72 64 10 64 72z','#63a5ad')}
${imm(-40,70,230,510,'#e58f6a',2,5)+imm(812,120,230,460,'#e9b44c',2,4)}
${r(170,-20,660,600,'#c9543d')+r(700,-20,130,600,omb)+[250,450,650].map(x=>r(x-8,-20,116,104,'#f7ecd8',3)+r(x,-20,100,96,'#4d7c8d')+r(x+48,-20,5,96,'#f7ecd8')+p(`M${x-14} 84h128v9H${x-14}z`,'#f7ecd8')).join('')}
${r(190,268,620,300,'#17696c')+r(212,300,360,206,'url(#dv)')+r(600,300,186,268,'url(#dv)')+r(212,506,360,62,'#1f8a8c')+[...Array(9)].map((_,i)=>p(`M${232+i*40} 517l16 20-16 20-16-20z`,'#f7ecd8')+p(`M${232+i*40} 527l8 10-8 10-8-10z`,'#e2392e')).join('')}
${[366,436].map(y=>r(212,y,360,7,'#8a5528')).join('')}
${['cay','salca','makarna','seker','yag','biskuvi','deterjan'].map((k,i)=>`<g transform="translate(${218+i*50} 316) scale(.8)">${PROD[k]()}</g>`).join('')+['gazoz','su','sut','yogurt','gazoz','kolonya','su'].map((k,i)=>`<g transform="translate(${218+i*50} 386) scale(.8)">${PROD[k]()}</g>`).join('')+['ekmek','ekmek','simit','simit','ekmek'].map((k,i)=>`<g transform="translate(${222+i*68} 444) scale(1)">${PROD[k]()}</g>`).join('')}
${r(600,300,186,268,'none',0,'stroke="#0f4b4e" stroke-width="12"')+r(690,300,6,268,'#0f4b4e')+o(678,440,5,14,'#e9b949')+o(708,440,5,14,'#e9b949')+oeil(740,350,.9)}
${[0,1,2,3,4,5,6,7,8,9,10,11,12].map(i=>p(`M${190+i*47.700} 226h47.700l${(i-6)*3+4} 62q-24 20-47.700 0z`.replace('l-','l-'),i%2?'#fff8ea':'#e2392e')).join('')+p('M190 226h620v8H190z',omb)}
${r(176,120,648,108,'#f2c230',8)+r(186,130,628,88,'#c2261d',5)}<text id="ens" x="500" y="196" text-anchor="middle" font-size="64" font-weight="800" fill="#fff8ea" font-family="Baloo 2,Arial,sans-serif"></text>
${r(0,568,1000,80,'#cbb79a')+r(0,568,1000,8,'#eadcc4')}
${[[220,'domates'],[300,'domates'],[380,'gazete']].map(([x,k])=>p(`M${x} 548h74l-5 40h-64z`,'#a8703a')+p(`M${x} 548h74l-1 8h-72z`,'#c98f50')+`<g transform="translate(${x+8} 500) scale(.9)">${PROD[k]()}</g>`).join('')}
</svg>`;
window.Dessins={produit,personne,chat,the,panier,coeur,rue,drapeaux,devanture,oeil:svg('-20 -20 40 40',oeil(0,0,1))};
}
