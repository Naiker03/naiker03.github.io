// Les objets que l'on manipule : produits, sac, argent, balance, terminal. En SVG, lumière venant de la gauche.
{
const p = (d,f,x='') => `<path d="${d}" fill="${f}" ${x}/>`;
const r = (x,y,w,h,f,q=0,a='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${a}/>`;
const o = (x,y,a,b,f,z='') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${z}/>`;
const t = (x,y,s,f,c,z='') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" font-weight="800" font-family="Baloo 2,Arial,sans-serif" ${z}>${c}</text>`;
const tr = (d,c,w,x='') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const svg = (vb,c,cl='') => `<svg viewBox="${vb}" class="${cl}" aria-hidden="true">${c}</svg>`;
// Volumes : on repeint la même forme avec un dégradé transparent
const cyl = (d,f) => p(d,f)+p(d,'url(#v-cyl)'), pli = (d,f) => p(d,f)+p(d,'url(#v-pli)'), bou = (x,y,a,b,f) => o(x,y,a,b,f)+o(x,y,a,b,'url(#v-bou)');
const rc = (x,y,w,h,f,q=0) => r(x,y,w,h,f,q)+r(x,y,w,h,'url(#v-cyl)',q), rp = (x,y,w,h,f,q=0) => r(x,y,w,h,f,q)+r(x,y,w,h,'url(#v-pli)',q);
const sol = (a=24,y=58) => o(32,y,a,4.5,'url(#v-sol)');
const st = (d,k,op) => `<stop offset="${d}" stop-color="${k}" stop-opacity="${op}"/>`;
const defs = `<svg style="position:absolute;width:0;height:0;pointer-events:none" aria-hidden="true"><defs>
<linearGradient id="v-cyl">${st(0,'#1a0c08',.38)+st(.14,'#fff',.05)+st(.27,'#fff',.55)+st(.42,'#fff',.06)+st(.62,'#1a0c08',.04)+st(1,'#1a0c08',.48)}</linearGradient>
<linearGradient id="v-pli" x2="1" y2="1">${st(0,'#fff',.42)+st(.4,'#fff',.05)+st(.6,'#1a0c08',.03)+st(1,'#1a0c08',.36)}</linearGradient>
<radialGradient id="v-bou" cx=".34" cy=".28" r=".8">${st(0,'#fff',.72)+st(.24,'#fff',.2)+st(.52,'#1a0c08',.02)+st(1,'#1a0c08',.5)}</radialGradient>
<radialGradient id="v-sol">${st(0,'#140805',.5)+st(.6,'#140805',.24)+st(1,'#140805',0)}</radialGradient>
<linearGradient id="v-peau" x1=".1" y1=".1" x2="1" y2=".8">${st(0,'#fff3dc',.45)+st(.35,'#fff3dc',.08)+st(.58,'#6b2a14',.04)+st(1,'#5a2010',.4)}</linearGradient>
<linearGradient id="v-tissu" x2="1" y2=".7">${st(0,'#fff',.28)+st(.35,'#fff',.02)+st(.65,'#140a18',.1)+st(1,'#140a18',.42)}</linearGradient>
<linearGradient id="v-mur" x2="1" y2="1">${st(0,'#fff2cf',.4)+st(.5,'#fff',0)+st(1,'#2a1230',.38)}</linearGradient>
<linearGradient id="v-eau" x2="0" y2="1">${st(0,'#cdeefa',1)+st(1,'#5fb9de',1)}</linearGradient>
<linearGradient id="v-kraft" x2="1" y2=".25">${st(0,'#e3bd85',1)+st(.55,'#d2a566',1)+st(1,'#b08045',1)}</linearGradient>
</defs></svg>`;

// Emballages communs
const sachet = (a,b,txt,s,plus='') => sol(21)+pli('M12 12q20-3 40 0l-1.500 7q3 17 1.500 32l1 6q-21 3-42 0l1-6q-2-16 1.500-32z',a)
  +p('M12 12q20-3 40 0l-1.300 6q-19-3-37.400 0z',b)+[0,1,2,3,4,5,6,7].map(i=>tr(`M${15+i*5} 11.500l.3 4.500`,'#0003',1)).join('')+tr('M12 56q20 2.500 41 0','#0004',1.500)
  +tr('M17 22q-2 13 0 27','#ffffff70',2.500)+tr('M48 24q-3 6-1 11M46 44q3 4 2 8','#0003',1.500)+plus+t(32,40,s,'#fff',txt,'stroke="#0005" stroke-width="1.600" paint-order="stroke"');
const bout = (liq,cap,et,txt,s) => sol(15)+p('M27 12h10v8c0 5 8 7 8 15v21q0 4-4 4H23q-4 0-4-4V35c0-8 8-10 8-15z',liq)+p('M20 30q12 3 24 0v26q0 3-3 3H23q-3 0-3-3z','#ffffff2e')
  +rc(26.5,4,11,9,cap,2)+[29,32,35].map(x=>tr(`M${x} 6v5`,'#0003',.8)).join('')+rc(19,35,26,14,et)+t(32,45.5,s,'#fff',txt)+p('M27 12h10v8c0 5 8 7 8 15v21q0 4-4 4H23q-4 0-4-4V35c0-8 8-10 8-15z','url(#v-cyl)');
const boite = (c,cote,d,txt,s,plus='') => sol(24)+p('M9 15l34-3v46H9z',c)+p('M43 12l12 5v37l-12 4z',cote)+p('M9 15l11-6 35 2v6l-12-5z',c)+p('M9 15l11-6 35 2v6l-12-5z','#ffffff55')
  +p('M9 27l34-2v18H9z',d)+t(26,38.500,s,'#fff',txt)+p('M43 25l12 3v14l-12 1z',d)+p('M43 12l12 5v37l-12 4z','#0000002e')+p('M9 15l34-3v46H9z','url(#v-pli)')+plus;
const tomate = (x,y,k=1) => `<g transform="translate(${x} ${y}) scale(${k})">`+bou(0,0,14,12.500,'#e03a26')+o(-5,-5,3.600,2.400,'#ffffffb0','transform="rotate(-30 -5 -5)"')+p('M0-9l2 3 7-1-5 3 2 5-6-3-6 3 2-5-5-3 7 1z','#3c8f38')+tr('M0-9q0-3 2-5','#2f6d2c',2)+'</g>';
const PROD = {
  ekmek: () => sol(28)+p('M4 42C4 25 18 17 33 17s27 7 27 21c0 12-11 17-28 17S4 53 4 42z','#c97a2c')+p('M4 42C4 25 18 17 33 17s27 7 27 21c0 12-11 17-28 17S4 53 4 42z','url(#v-bou)')
    +[[17,25,9],[29,21,11],[42,22,10]].map(([x,y,h])=>p(`M${x} ${y}q9 ${h*.6} 9 ${h+7}-7-2-11-${h}q-1-5 2-7z`,'#fbe3b0')+tr(`M${x+1} ${y+1}q8 ${h*.6} 8 ${h+5}`,'#8f4f18',1.400)).join('')+[[13,43],[24,48],[37,49],[50,43],[53,35]].map(([x,y])=>o(x,y,1.200,.8,'#fff0cf')).join(''),
  simit: () => sol(23)+`<g fill="none"><circle cx="32" cy="34" r="17.500" stroke="#8c4213" stroke-width="14"/><circle cx="31.500" cy="33.300" r="17.500" stroke="#c06c24" stroke-width="10.500"/><circle cx="30.800" cy="32" r="17.500" stroke="#e59d4c" stroke-width="4.500"/></g>`
    +[...Array(12)].map((_,i)=>{const a=i*.5236;return tr(`M${32+12.500*Math.cos(a)} ${34+12.500*Math.sin(a)}Q${32+18*Math.cos(a+.1)} ${34+18*Math.sin(a+.1)} ${32+23.500*Math.cos(a+.35)} ${34+23.500*Math.sin(a+.35)}`,'#7a380e88',1.300)}).join('')
    +[...Array(34)].map((_,i)=>{const a=i*.4+(i%5)*.07,R=17.500+((i*7)%9-4)*1.100;return o(32+R*Math.cos(a),33.500+R*Math.sin(a),1.700,1,i%3?'#fdebc2':'#e8c98c',`transform="rotate(${i*47} ${32+R*Math.cos(a)} ${33.500+R*Math.sin(a)})"`)}).join(''),
  su: () => bout('url(#v-eau)','#1b6fc2','#1b6fc2','SU',10)+tr('M21 53q11 2 22 0M21 56.500q11 2 22 0','#ffffff90',1),
  gazoz: () => bout('#f0d467','#d23b2f','#1f9a56','gazoz',8)+[[25,30],[36,28],[31,53],[38,55],[26,56],[33,24]].map(([x,y])=>o(x,y,1.200,1.200,'#fffbe0c0')).join(''),
  biskuvi: () => sol(27,51)+pli('M5 21l4 2h46l4-2v27l-4-1.500H9L5 48z','#d8352a')+p('M9 23h46v5H9z','#f2c230')+t(26,40,10,'#fff','bisküvi','stroke="#7b1510" stroke-width="1.500" paint-order="stroke"')+[[50,35,10]].map(([x,y,q])=>bou(x,y,q,q,'#dfa14f')).join('')+[[46,32],[52,31],[48,38],[54,37],[50,42],[44,37]].map(([x,y])=>o(x,y,1.100,1.100,'#8a5420')).join('')+tr('M7 23v22M57 23v22','#0003',1.200),
  sakiz: () => sol(25,54)+`<g transform="rotate(-9 32 36)">`+p('M8 27h44l5 5v14H13l-5-5z','#b23a70')+pli('M8 27h44v14H8z','#f36fa4')+p('M52 27l5 5v14l-5-5z','#c74a82')+p('M8 27h7v14H8z','#ffd6e6')+t(33,37.500,11,'#fff','sakız','stroke="#a02c60" stroke-width="1.500" paint-order="stroke"')+'</g>'+rp(38,14,17,7,'#e8eaf0',1.500)+r(38,14,5,7,'#f9a9c9',1.500),
  makarna: () => sachet('#2f6fc0','#f2c230','makarna',9,p('M19 44h26q2 0 2 3v5q-15 3-30 0v-5q0-3 2-3z','#eef6ffc0')+[20,26,32,38].map((x,i)=>tr(`M${x} ${49+i%2}l4-3M${x+1} ${52-i%2}l5-1`,'#eab33a',2.400)).join('')),
  cay: () => sachet('#a3201d','#e9b949','ÇAY',14,p('M25 51q6-9 15-2-7 8-15 2z','#7dbb4a')+tr('M27 51q6-3 11-2','#3d7a26',1.200)+o(32,22,3,3,'#e9b949')),
  cekirdek: () => sachet('#25252c','#f2c230','çekirdek',8.500,[[21,51],[28,48],[35,51],[42,48],[31,53],[25,54],[39,54]].map(([x,y])=>o(x,y,2,4,'#f8eed8',`transform="rotate(${x*7} ${x} ${y})"`)+tr(`M${x-.5} ${y-1.500}l1 3`,'#54432f',.9)).join('')+o(32,23,5,5,'#e9a51c')+o(32,23,2.600,2.600,'#5a3412')),
  seker: () => boite('#fbfcfb','#dbe4e8','#2b7fc4','ŞEKER',10,[[16,48],[24,47],[20,52]].map(([x,y])=>rp(x,y,6,5,'#eef6fa',.8)).join('')),
  salca: () => sol(23)+cyl('M11 15v41q21 7 42 0V15z','#c92a1e')+o(32,15,21,5,'#c3c8ca')+o(32,14.300,18.500,3.800,'#eef1f2')+o(32,14.500,14,2.600,'none','stroke="#a4aaad" stroke-width=".8"')+cyl('M11 27q21 6 42 0v17q-21 7-42 0z','#fff3d8')+tomate(20,36,.42)+t(37,41,10.500,'#b0241a','salça')+tr('M11 54q21 7 42 0','#d9dcdd',2),
  yag: () => sol(22)+p('M19 18h16l4 6h7q5 0 5 5v27q0 4-4 4H17q-4 0-4-4V26q0-5 6-8z','#f1bd22')+p('M43 31h4v14h-4z','#7a5410')+p('M19 18h16l4 6h7q5 0 5 5v27q0 4-4 4H17q-4 0-4-4V26q0-5 6-8z','url(#v-cyl)')+rc(22,7,11,11,'#2c8b45',2)+rp(16,34,24,17,'#2c8b45',3)+t(28,46.500,11,'#fff','yağ')+o(21,38,2,2,'#ffd95a'),
  sut: () => sol(20)+p('M14 24l26-1v36H14z','#fdfefe')+p('M40 23l10 3v30l-10 3z','#cddbe4')+p('M14 24l5-12h22l-1 11z','#e4eef5')+p('M41 12l9 14-10-3z','#b8cbd8')+rp(19,7,22,6,'#2e86c9',1)+p('M14 35l26-1v17H14z','#2e86c9')+p('M40 34l10 2v13l-10 2z','#1f669f')+t(27,47,12,'#fff','SÜT')+p('M14 24l26-1v36H14z','url(#v-pli)'),
  yumurta: () => sol(29)+[13,25.500,38,50.500].map(x=>bou(x,31,6.600,9.500,'#eec294')).join('')+pli('M3 33q4 5 8 1 6-4 9 1 4 4 7 0 5-5 9 0 4 4 7 0 5-4 9 0 4 3 9-2l-4 20q-25 5-50 0z','#93a59b')+[14,26,38,50].map(x=>tr(`M${x} 41l-.4 9`,'#0002',3)).join('')+t(32,50,8,'#fff','yumurta','stroke="#4e6157" stroke-width="1.500" paint-order="stroke"'),
  yogurt: () => sol(22)+cyl('M10 23l4.500 34q17.500 5 35 0L54 23z','#fdfefe')+o(32,23,22.500,5.500,'#1d7a4c')+o(32,21.500,22.500,5.500,'#34ad72')+o(28,20.500,14,2.800,'#ffffff45')+cyl('M11.500 32q20.500 5 41 0l-2 15q-18.500 5-37 0z','#2c9a63')+t(32,44.500,11,'#fff','yoğurt')+o(48,49,3,3,'#fff'),
  ayran: () => sol(16)+cyl('M16 19l4 38q12 5 24 0l4-38z','#fdfefe')+o(32,19,16.500,4.500,'#a9bac4')+o(32,18,16.500,4.500,'#e7eff3')+tr('M27 17l10 1.500','#9fb1bb',1.500)+cyl('M17.200 30q14.800 5 29.600 0l-1.600 15q-13.200 4-26.400 0z','#2272b8')+t(32,42,10.500,'#fff','ayran'),
  peynir: () => sol(28)+p('M5 37l23-14 31 7-21 14z','#fffef7')+p('M5 37l33 7v14L5 51z','#f3ecd8')+p('M38 44l21-14v14L38 58z','#d6cba9')+p('M5 37l23-14 31 7-21 14z','url(#v-pli)')+[[14,43,2.600,1.800],[26,50,2,1.400],[32,47,1.300,1],[18,49,1.200,.9],[45,48,1.500,2],[52,41,1.200,1.700],[27,31,2.200,1],[40,33,1.600,.8]].map(([x,y,a,b])=>o(x,y,a,b,'#bfb28c')).join('')+p('M27 23l8-5 3 4 7-3 2 6-9 3z','#4c9a4a')+tr('M30 23l12-1','#2f6d2c',1),
  sucuk: () => sol(20)+tr('M18 15C2 34 14 58 32 56S62 34 46 15','#5c1512',13)+tr('M18 15C2 34 14 58 32 56S62 34 46 15','#8e2a22',9.500)+tr('M15 19C4 35 15 53 30 52.500','#cf5a48',2.800)+[[12,30],[14,42],[23,51],[36,54],[49,45],[53,33],[49,23]].map(([x,y])=>o(x,y,1.100,.9,'#f3c9b0')).join('')+tr('M18 13Q32 0 46 13','#efe4cd',2.500)+bou(18,14,4.300,4.300,'#dfcfa8')+bou(46,14,4.300,4.300,'#dfcfa8')+rp(26,50,13,10,'#fff3d8',1.500)+t(32.500,57.500,5.500,'#8e2a22','sucuk'),
  domates: () => sol(28)+tomate(46,43)+tomate(18,44)+tomate(32,32,1.080),
  gazete: () => sol(26)+p('M10 20l40-7 6 38-40 8z','#cfc8b6')+pli('M8 17l42-6 6 38-42 8z','#f8f4ea')+p('M8 17l42-6 1.300 8.500-42 6z','#c42a22')+`<g transform="rotate(-8.200 30 20)">${t(29.500,22.500,8,'#fff','GAZETE')}</g>`+p('M12 30l18-2.700 2.200 14-18 3z','#7ea2b0')+p('M13 41l6-6 5 3 4-5 3 6.500z','#4f7a56')+tr('M35 27l14-2M36 32l14-2M37 37l14-2M37.500 41.500l9-1.300M16 49l36-6M17 53l24-4','#8d8a80',1.700),
  deterjan: () => sol(22)+cyl('M13 21q0-7 7-7h24q7 0 7 7v34q0 5-5 5H18q-5 0-5-5z','#6a3fb0')+rc(22,5,20,10,'#f2c230',2.500)+[26,30,34,38].map(x=>tr(`M${x} 7v6`,'#0003',1)).join('')+o(32,39,15.500,12,'#fff')+o(32,39,15.500,12,'none','stroke="#f2c230" stroke-width="2"')+t(32,42,7,'#6a3fb0','deterjan')+[[19,24,2.500],[25,21,1.700],[45,25,2],[22,54,2]].map(([x,y,q])=>o(x,y,q,q,'#ffffff50','stroke="#ffffffb0" stroke-width=".7"')).join(''),
  kolonya: () => sol(17)+p('M24 18h16v5q8 2 8 9v23q0 5-5 5H21q-5 0-5-5V32q0-7 8-9z','#dfe27a')+p('M18 36q14 3 28 0v19q0 3-3 3H21q-3 0-3-3z','#c9cc4e70')+rc(24,6,16,12,'#c79a35',2)+r(24,14,16,2,'#8f6b1c')+rp(20,33,24,19,'#fffef2',2)+t(32,45,6.800,'#8a6a16','kolonya')+p('M27 36q5-4 10 0-5 3-10 0z','#f0c732')+p('M24 18h16v5q8 2 8 9v23q0 5-5 5H21q-5 0-5-5V32q0-7 8-9z','url(#v-cyl)','opacity=".75"'),
  dondurma: () => pli('M19 34h26L32 63z','#dc9a4a')+tr('M23 40l12 15M29 36l9 12M37 36l4 6M41 40L30 56M35 36l-9 12M27 36l-4 5','#a9671f',1.300)+bou(23.500,28,10.500,10.500,'#f58db4')+bou(40.500,28,10.500,10.500,'#83502e')+bou(32,17,11.500,11.500,'#fff0c4')+p('M13 31q5 6 9 2 4 6 9 2 5 5 9 1 6 4 11-4-3 9-9 7-4 3-8 0-5 4-10 1-8 2-11-9z','#f9b9d0')+o(28,12,3.200,2,'#fff')+bou(35,6,3,3,'#d8352a'),
  pide: () => sol(29)+o(32,40,29,18,'#8f4b14')+o(32,38,29,18,'#cf8330')+o(31,36,25,14.500,'#efb865')+o(31,36,25,14.500,'url(#v-bou)','opacity=".55"')+tr('M11 31l34 18M20 24l33 17M31 21l24 12M8 40l24-18M13 47l32-24M24 51l30-20','#a9641e',2)+[[20,34],[32,30],[44,36],[30,43],[38,45],[24,40],[40,30],[15,37],[48,41],[33,37]].map(([x,y],i)=>o(x,y,1.500,1,i%2?'#2f2114':'#fff0cf')).join(''),
  lokum: () => sol(28)+p('M4 24l8-10h40l8 10z','#6d1438')+pli('M4 24h56v32q0 3-3 3H7q-3 0-3-3z','#94204f')+r(9,28,46,26,'#fff3dd',2)+[0,1,2,3].map(i=>[0,1].map(j=>{const x=11.500+i*10.700,y=30+j*12;return rp(x,y,9.500,10,['#f28fab','#9ccb70','#f5bd4a','#f7e3ee'][(i+j)%4],2)+[[2,2],[6,4],[3,7],[7,8]].map(([a,b])=>o(x+a,y+b,.8,.6,'#fff')).join('')}).join('')).join('')+t(32,22.500,8,'#ffd98a','lokum'),
};
const produit = k => svg('0 0 64 64',PROD[k](),'pr');
const mini = (k,x,y,s,a=0) => `<g transform="translate(${x} ${y}) rotate(${a} ${32*s} ${32*s}) scale(${s})">${PROD[k]()}</g>`;
const PLACE = [[14,22,.95,-8],[62,18,.95,7],[38,8,.95,2],[20,2,.85,-14],[66,0,.85,12],[42,-10,.8,-4]];
const dedans = l => l.slice(-6).map((k,i)=>mini(k,...PLACE[i])).join('');

// Sac en papier : fond, articles, puis devant
const sac = (l,plein) => svg('0 -14 140 184', o(70,162,58,8,'url(#v-sol)')+p('M22 46l8-10h80l8 10-4 40H26z','#8f6532')+p('M30 36h80l5 8-90 2z','#a87a42')+dedans(l)
  +p(`M20 ${plein?48:52}l6-4 7 5 7-5 7 5 7-5 7 5 7-5 7 5 7-5 7 5 7-5 7 5 7-5 6 5 4 111q-50 8-108 0z`,'url(#v-kraft)')+p('M104 52l16-4 4 111-16 3z','#0000001f')+tr('M37 56l-4 98M102 58l3 98','#7a522455',1.500)+tr('M30 118q18 8 36 3M88 140q12-6 22-3','#7a522440',2)
  +`<g transform="translate(70 100)">${o(0,0,24,24,'#c2261d')+o(0,0,20,20,'none','stroke="#fff8ea" stroke-width="1.500"')+t(0,-1,11,'#fff8ea','BİZİM')+t(0,11,9,'#f2c230','BAKKAL')}</g>`,'sac');
const panier = l => svg('0 -8 90 98', tr('M18 46Q45-22 72 46','#7a4f22',7)+tr('M18 46Q45-22 72 46','#c08a4a',4)+`<g transform="translate(8 4) scale(.52)">${dedans(l)}</g>`+pli('M8 44h74l-9 38q-28 8-56 0z','#c9914c')
  +[52,60,68,76].map((y,j)=>[...Array(8)].map((_,i)=>rp(12+i*8.400+j*.8,y-(i+j)%2*1.500,7,5,(i+j)%2?'#e2b06a':'#a86f31',2)).join('')).join('')+rp(5,40,80,8,'#e0ac66',4)+[...Array(11)].map((_,i)=>tr(`M${9+i*7} 47l5-6`,'#8e5f2a',1.500)).join(''));

// Argent : la pièce de 5 ₺ et les billets (dessins inventés)
const COUL={10:['#c94a38','#f3b8a4'],20:['#2f8f4e','#b5e0b2'],50:['#d9771f','#ffd9a0'],100:['#2b6fb8','#b0d6f2'],200:['#93408f','#e6bde4']};
const argent = n => n==5 ? svg('0 0 60 60',o(31,34,26,25,'#0004')+o(30,30,27,27,'#a9afb5')+o(30,30,27,27,'url(#v-bou)')+`<circle cx="30" cy="30" r="24.500" fill="none" stroke="#fff9" stroke-width="1.500" stroke-dasharray="1.500 2.500"/>`+o(30,30,18,18,'#d9a637')+o(30,30,18,18,'url(#v-bou)')+t(30,38,23,'#6b4708','5'),'piece')
  : svg('0 0 140 66',r(3,4,136,62,'#0003',5)+r(1,1,136,62,COUL[n][1],4)+r(5,5,128,54,'none',3,`stroke="${COUL[n][0]}" stroke-width="2"`)+p('M5 5h40q-14 27 0 54H5z',COUL[n][0])+[0,1,2,3,4,5].map(i=>`<ellipse cx="94" cy="32" rx="25" ry="9" fill="none" stroke="${COUL[n][0]}" stroke-width="1" opacity=".55" transform="rotate(${i*30} 94 32)"/>`).join('')+o(94,32,9,9,COUL[n][0])+tr('M94 27v10M91 31l6-2M91 34l6-2','#fff',1.500)
    +t(24,41,n>99?22:27,'#fff',n)+t(121,55,13,COUL[n][0],n)+r(1,1,136,62,'url(#v-pli)',4,'opacity=".7"'),'note');
const carte = svg('0 0 120 76',r(3,4,116,72,'#0004',8)+rp(0,0,116,72,'#1c4f86',8)+p('M0 50Q50 20 116 34v30q0 8-8 8H8q-8 0-8-8z','#2f7fc9')+rp(12,20,20,15,'#e6bd55',3)+tr('M12 27h20M22 20v15','#8f6b1c',1)+tr('M40 23q5 5 0 10M45 20q8 8 0 16','#fff',2)+[0,1,2,3].map(i=>r(12+i*24,48,18,4,'#ffffffb0',2)).join(''));
const terminal = ok => svg('0 0 80 110',o(40,104,36,6,'url(#v-sol)')+rp(8,4,64,98,'#33383f',10)+r(15,12,50,28,ok?'#8fe0a0':'#b9d7c8',3)+(ok?tr('M31 26l7 7 13-14','#0e4a28',5):t(40,31,13,'#1c3a2c','KART'))+[0,1,2,3].map(j=>[0,1,2].map(i=>r(16+i*17,47+j*11,14,8,j==3?['#c2261d','#e0b01c','#1d7a45'][i]:'#e9ecef',2)).join('')).join('')+r(14,94,52,4,'#0a0b0d',2));
// Balance : poids affiché en grammes, plateau rempli par le jeu
const balance = (g,ok,dessus) => svg('0 0 240 170',o(120,160,104,9,'url(#v-sol)')+rp(34,88,172,68,'#e9edf0',12)+rp(58,102,124,36,'#14211b',6)+t(120,128,25,ok?'#7dff9a':'#ffb84a',g+' g')+rp(104,70,32,20,'#9aa4ab')+dessus+pli('M14 62h212l-12 14q-94 8-188 0z','#c4ccd1')+tr('M16 62h208','#fff',2));
const fromage = (x,w=200) => svg(`0 0 ${w+30} 104`,o(w/2+15,94,w/2,9,'url(#v-sol)')+[[0,x-1,'#fff6cf'],[x+(x?7:0),w-x-(x?7:0),'#fffdf4']].map(([a,l,f])=>l>0?p(`M${a+4} 40l18-20h${l}l-18 20z`,'#fffef9')+p(`M${a+4} 40h${l}v48H${a+4}z`,f)+p(`M${a+4} 40h${l}v48H${a+4}z`,'url(#v-pli)')+p(`M${a+4+l} 40l18-20v46l-18 22z`,'#cfc4a2'):'').join('')+[[20,60],[48,72],[80,54],[112,76],[140,58],[170,70],[190,52]].filter(([a])=>Math.abs(a-x)>8).map(([a,b])=>o(a+6,b,4,2.600,'#c9bd98')).join('')+`<g transform="translate(${x+7} 2)">${rp(-2,14,5,74,'#dfe5e9',1)+rp(-5,0,11,22,'#5a3412',3)}</g>`);
const eponge = svg('0 0 80 56',o(40,50,36,5,'url(#v-sol)')+rp(5,20,68,26,'#f3cf3f',7)+rp(5,14,68,11,'#2f9a5a',5)+[[16,33],[28,38],[40,31],[53,39],[63,32],[34,42]].map(([x,y])=>o(x,y,2.500,1.800,'#c9a11f')).join(''));
const carton = svg('0 0 64 64',sol(27)+p('M6 24l22 7v28L6 50z','#b98548')+p('M28 31l30-9v27L28 59z','#d6a462')+p('M6 24l28-8 24 6-30 9z','#e9c283')+p('M39 27.500l7-2v11l-7 2z','#f3dcae')+tr('M17 20l27 7','#f3dcae',4)+tr('M38 50l12-4M38 53l9-3','#7a522488',1.500));
const tache = i => svg('0 0 60 34',[p('M8 18q-2-12 14-12 8-6 18 0 16 0 13 12-2 12-20 10-22 4-25-10z','#5a2f0ca0')+o(26,14,8,3,'#ffffff30'),[[10,12],[18,22],[30,10],[40,20],[48,12],[27,24],[36,27]].map(([x,y],j)=>p(`M${x} ${y}l4-3 3 4-4 3z`,j%2?'#e9b96c':'#a9682a')).join(''),p('M12 20q6-14 22-10 18-4 16 8-4 9-18 6-16 4-20-4z','#2a1a10a0')][i%3]);
// Bras du client : il pose l'argent et prend le sac
const bras = (peau,manche) => svg('0 0 80 210',p('M14 8q28-14 56 0l-10 120H22z',manche)+p('M14 8q28-14 56 0l-10 120H22z','url(#v-cyl)','opacity=".6"')+rp(19,120,44,12,manche,4)+p('M26 132h30l3 28q2 18-6 30-4 6-7-1l-2-12-1 20q-4 7-9 0l-2-19-3 15q-5 5-8-2l-1-32z',peau)+p('M26 132h30l3 28q2 18-6 30-4 6-7-1l-2-12-1 20q-4 7-9 0l-2-19-3 15q-5 5-8-2l-1-32z','url(#v-peau)')+p('M56 138q13 8 11 26-3 8-9 2l-4-14z',peau));
document.body.insertAdjacentHTML('afterbegin',defs);
window.Objets={PROD,produit,sac,panier,argent,carte,terminal,balance,fromage,eponge,carton,tache,bras,tomate:(x,y,k)=>k?tomate(x,y,k):svg('0 0 64 64',sol(24)+tomate(32,37,1.700)),mini};
}
