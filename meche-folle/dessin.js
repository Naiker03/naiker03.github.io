// Tout ce qui se dessine : clients, outils, accessoires, décors. Aucune image, tout est tracé.
const CLIENTS=[
 {id:'lina',nom:'Lina',peau:0xf7cdb0,cheveux:0x8a4b2a,longueur:8,boucle:0,frange:1,yeux:'#3f7d5a',robe:'#ff8a3d',motif:0,taches:1},
 {id:'ayla',nom:'Ayla',peau:0xe9b48c,cheveux:0x33231f,longueur:10,boucle:.12,frange:0,yeux:'#5b3420',robe:'#e23d6d',motif:1},
 {id:'maya',nom:'Maya',peau:0x8d5a3b,cheveux:0x2a1c1a,longueur:7,boucle:1,frange:0,yeux:'#3b2216',robe:'#ffd23f',motif:2},
 {id:'zoe',nom:'Zoé',peau:0xfbdcc6,cheveux:0xf0c25c,longueur:7,boucle:.3,frange:0,yeux:'#3b7fc4',robe:'#4aa8d8',motif:1,lunettes:1},
 {id:'mei',nom:'Mei',peau:0xf6d2ac,cheveux:0x1f2030,longueur:6,boucle:0,frange:1,yeux:'#3a2a20',robe:'#9ad14b',motif:0},
 {id:'rose',nom:'Rose',peau:0xfcd8c4,cheveux:0xd9622b,longueur:9,boucle:.7,frange:0,yeux:'#4d8a4a',robe:'#7a5cd1',motif:2,taches:1},
 {id:'minou',nom:'Caramel',peau:0xf2a65a,cheveux:0x6a3b22,longueur:6,boucle:.2,frange:1,yeux:'#4f9a3c',robe:'#e23d6d',motif:2,espece:'chat',prix:6},
 {id:'licorne',nom:'Stella',peau:0xfdf3fa,cheveux:0xf58ac0,longueur:9,boucle:.5,frange:0,yeux:'#7a5cd1',robe:'#4aa8d8',motif:1,espece:'licorne',prix:15}];
const COULEURS=[0xf0559b,0xe23636,0xff8a2b,0xffd23f,0x7ac943,0x1fae9b,0x37a7ea,0x3957c9,0x8c52d6,0xc79bf2,0x7b4526,0x26232e,0xf4f1f5];
const ACCESSOIRES=[['noeud',0],['etoile',0],['marguerite',0],['papillon',0],['fraise',0],['lunettes',0],['coeur',4],['couronne',8],['chat',12],['fleurs',18],['arc',24],['plume',30]];
const PLACE={lunettes:[CX,CY+12],couronne:[CX,CY-RY-12],chat:[CX,CY-RY-6],fleurs:[CX,CY-62],arc:[CX,CY-RY-22]};
const DECORS=5,ENCRE='#6b1b45';

const rond=(g,x,y,r,c,b)=>{g.beginPath();g.arc(x,y,r,0,7);if(c){g.fillStyle=c;g.fill()}if(b){g.strokeStyle=b;g.stroke()}};
const ovale=(g,x,y,a,b,c,s,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,7);if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.stroke()}};
const boite=(g,x,y,l,h,r,c,s)=>{g.beginPath();g.roundRect(x,y,l,h,r);if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.stroke()}};
const forme=(g,d,c,s)=>{const p=new Path2D(d);if(c){g.fillStyle=c;g.fill(p)}if(s){g.strokeStyle=s;g.stroke(p)}};
const astre=(g,x,y,r,c,s,n=5,k=.5)=>{g.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,q=i%2?r*k:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.stroke()}};
const COEUR='M0 16C-26 -2 -16 -18 -7 -16C-3 -15 0 -11 0 -8C0 -11 3 -15 7 -16C16 -18 26 -2 0 16Z';
const fleur=(g,x,y,r,c,m='#ffd23f',n=6)=>{for(let i=0;i<n;i++){const a=i*6.283/n;ovale(g,x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,r*.46,r*.34,c,'rgba(107,27,69,.35)',a)}rond(g,x,y,r*.34,m)};

// Accessoires et outils : dessinés autour de (0,0), dans environ 60 unités
const OBJETS={
 noeud(g){g.lineWidth=2;forme(g,'M0 0C-14 -20 -32 -18 -31 -2C-31 15 -15 16 0 0Z','#f0559b','#a81f5e');forme(g,'M0 0C14 -20 32 -18 31 -2C31 15 15 16 0 0Z','#f0559b','#a81f5e');forme(g,'M-24 -8C-16 -9 -10 -5 -5 -1M24 -8C16 -9 10 -5 5 -1',0,'#ffb3d4');boite(g,-7,-9,14,17,6,'#ff7db4','#a81f5e')},
 etoile(g){g.lineWidth=2.5;g.lineJoin='round';astre(g,0,1,26,'#ffd23f','#c98a00');forme(g,'M-6 -8L-9 -1',0,'#fff6c9')},
 marguerite(g){g.lineWidth=1.4;for(let i=0;i<9;i++){const a=i*.698;ovale(g,Math.cos(a)*16,Math.sin(a)*16,11,6,'#fff','#b9a9c4',a)}rond(g,0,0,9,'#ffc21f','#c98a00')},
 papillon(g){g.lineWidth=2;for(const s of[-1,1]){g.save();g.scale(s,1);forme(g,'M2 0C6 -26 32 -28 30 -10C29 2 14 3 2 2Z','#37a7ea','#1c5e9c');forme(g,'M2 2C14 3 26 8 21 19C16 27 5 18 2 4Z','#8c52d6','#54289c');rond(g,20,-12,4.5,'#ffe27a');g.restore()}boite(g,-3,-12,6,28,3,ENCRE);forme(g,'M-1 -11C-4 -20 -9 -22 -11 -21M1 -11C4 -20 9 -22 11 -21',0,ENCRE)},
 fraise(g){g.lineWidth=2;forme(g,'M0 26C-26 12 -26 -10 -11 -12C-5 -13 -2 -10 0 -9C2 -10 5 -13 11 -12C26 -10 26 12 0 26Z','#e8344a','#9c1530');for(const[x,y]of[[-10,-1],[0,3],[10,-1],[-6,10],[6,10],[0,17]])ovale(g,x,y,1.5,2.4,'#ffe27a');forme(g,'M0 -8C-8 -4 -14 -8 -16 -13C-10 -16 -5 -15 -2 -13L0 -22L3 -13C6 -15 11 -16 16 -13C14 -8 8 -4 0 -8Z','#5fb83d','#2f7a1d')},
 lunettes(g,plein){const k=plein?1.55:1;g.scale(k,k);g.lineWidth=2.6;for(const s of[-1,1]){g.save();g.translate(s*21,0);g.scale(1.02,.92);forme(g,COEUR,'rgba(255,120,170,.42)','#d81f64');forme(g,'M-9 -8C-11 -5 -11 -2 -10 0',0,'rgba(255,255,255,.9)');g.restore()}forme(g,'M-5 -7C-2 -10 2 -10 5 -7',0,'#d81f64')},
 coeur(g){g.lineWidth=2;g.save();g.scale(1.4,1.4);forme(g,COEUR,'#e23d6d','#8f1540');forme(g,'M-10 -9C-12 -6 -12 -3 -11 -1',0,'#ffb3c9');g.restore()},
 couronne(g,plein){const k=plein?1.45:1;g.scale(k,k);g.lineWidth=2;g.lineJoin='round';forme(g,'M-28 18L-31 -10L-15 3L0 -20L15 3L31 -10L28 18Q0 26 -28 18Z','#ffd23f','#b87800');rond(g,0,-20,4,'#e23d6d');rond(g,-31,-11,3.5,'#37a7ea');rond(g,31,-11,3.5,'#37a7ea');rond(g,0,12,5,'#e23d6d','#8f1540');rond(g,-15,11,3.4,'#7ac943');rond(g,15,11,3.4,'#7ac943')},
 chat(g,plein){const k=plein?1:.42;if(!plein)g.translate(0,4);g.scale(k,k);g.lineWidth=3;forme(g,'M-84 44C-70 -14 70 -14 84 44',0,'#2b2433');for(const s of[-1,1]){g.save();g.scale(s,1);forme(g,'M28 2C32 -22 42 -36 52 -42C62 -28 68 -6 68 18C56 6 44 2 28 2Z','#2b2433','#2b2433');forme(g,'M40 -1C42 -14 47 -23 51 -28C57 -18 60 -6 60 5C53 0 48 -1 40 -1Z','#ff9cc4');g.restore()}},
 fleurs(g,plein){const k=plein?1:.4;if(!plein)g.translate(0,8);g.scale(k,k);g.lineWidth=4;forme(g,'M-76 14C-46 -30 46 -30 76 14',0,'#5fa83d');g.lineWidth=1;const C=['#f0559b','#fff','#ffb03a','#c79bf2','#ff7d7d','#fff','#f0559b'];C.forEach((c,i)=>{const a=(i-3)/3,x=a*72,y=12-31*(1-a*a);ovale(g,x+12,y+8,8,4,'#7ac943',0,.6);fleur(g,x,y,i==3?19:15,c,'#ffc21f')})},
 arc(g,plein){const k=plein?1.3:1;g.scale(k,k);g.lineCap='butt';['#e23636','#ff8a2b','#ffd23f','#5fb83d','#37a7ea','#8c52d6'].forEach((c,i)=>{g.beginPath();g.arc(0,12,29-i*3.7,Math.PI,0);g.lineWidth=4;g.strokeStyle=c;g.stroke()});g.lineWidth=1.2;for(const s of[-1,1]){for(const[x,y,r]of[[s*20,13,8],[s*28,14,6],[s*13,15,6]])rond(g,x,y,r,'#fff')}},
 plume(g){g.lineWidth=2;g.rotate(.5);forme(g,'M0 28C-18 12 -16 -14 2 -30C16 -12 16 12 0 28Z','#1fae9b','#0e6a5e');forme(g,'M0 32C0 10 1 -8 2 -24M0 14L-9 6M0 14L8 6M1 2L-9 -7M1 2L10 -6',0,'#c9f5ea')},
 // outils
 savon(g){g.lineWidth=2;boite(g,-15,-10,30,38,8,'#f0559b','#a81f5e');boite(g,-7,-20,14,11,3,'#fff','#a81f5e');forme(g,'M-3 -20V-27H12',0,'#a81f5e');boite(g,-15,2,30,15,0,'#fff');rond(g,-4,9,5,'#9fdcf5','#4aa8d8');rond(g,5,11,3.4,'#9fdcf5','#4aa8d8');rond(g,20,-14,5,'#d8f3fd','#4aa8d8');rond(g,24,-25,3,'#d8f3fd','#4aa8d8')},
 douche(g){g.lineWidth=2;forme(g,'M20 -30C22 -10 14 -8 4 -8',0,'#8797a8');g.lineWidth=8;g.lineCap='round';forme(g,'M22 -28C22 -14 14 -10 2 -9',0,'#aebccb');g.lineWidth=2;forme(g,'M-24 6C-22 -12 14 -14 16 6Z','#dfe8f0','#74869a');boite(g,-26,4,44,7,3.5,'#aebccb','#74869a');for(const[x,y]of[[-19,17],[-4,16],[11,17],[-12,26],[4,26]])boite(g,x-1.7,y,3.4,7,2,'#37a7ea')},
 sechoir(g){g.lineWidth=2;g.lineJoin='round';boite(g,4,2,13,28,6,'#ffd23f','#b87800');forme(g,'M-26 -16L-6 -20C22 -24 28 -10 26 -4C24 8 6 8 -6 5L-26 1Z','#1fae9b','#0e6a5e');boite(g,-31,-18,8,21,3,'#33454f');rond(g,11,-8,7,'#c9f5ea','#0e6a5e');rond(g,11,-8,2.5,'#0e6a5e')},
 ciseaux(g,o=.3){g.lineWidth=2;g.lineJoin='round';for(const s of[-1,1]){g.save();g.rotate(s*o);forme(g,`M${-3*s} 6L${-4*s} -24Q0 -33 ${3*s} -24L${4*s} 6Z`,'#dfe8f0','#66788c');g.lineWidth=5.5;ovale(g,s*-9,19,8,10,0,'#e23d6d',s*-.3);g.lineWidth=2;g.restore()}rond(g,0,3,3.4,'#66788c')},
 potion(g){g.lineWidth=2;g.lineJoin='round';forme(g,'M-7 -20V-8C-26 0 -24 28 -8 28H8C24 28 26 0 7 -8V-20Z','#e9fbff','#4b7f94');forme(g,'M-18 8C-8 2 6 14 18 7C20 18 16 26 8 26H-8C-16 26 -20 18 -18 8Z','#7ac943');boite(g,-9,-28,18,9,3,'#b57a43','#6d4420');rond(g,-6,16,2.6,'#dcffb8');rond(g,5,20,2,'#dcffb8');forme(g,'M0 22V11M-5 15L0 10L5 15',0,'#fff')},
 brosse(g){g.lineWidth=2;g.rotate(.5);boite(g,-5,2,10,30,5,'#ff8a3d','#a34a0e');ovale(g,0,-12,15,20,'#ff8a3d','#a34a0e');ovale(g,0,-12,10,15,'#ffe3cc');for(let i=0;i<9;i++)rond(g,(i%3-1)*5.5,-19+Math.floor(i/3)*7,1.6,'#a34a0e')},
 boucleur(g){g.lineWidth=2;g.rotate(.6);boite(g,-6,2,12,28,6,'#8c52d6','#54289c');boite(g,-4.5,-30,9,34,4.5,'#f3d9a4','#a87a2b');forme(g,'M-14 -8C-14 -16 14 -14 14 -21C14 -26 -8 -26 -10 -20',0,'#7b4526');boite(g,4,-14,4,18,2,'#54289c')},
 lisseur(g){g.lineWidth=2;for(const s of[-1,1]){g.save();g.rotate(s*.16);boite(g,s*7-5,-30,10,60,5,'#37a7ea','#1c5e9c');boite(g,s*7-(s>0?5:-1),-27,4,26,2,'#f3d9a4');g.restore()}},
 pinceau(g,c='#f0559b'){g.lineWidth=2;g.rotate(.5);boite(g,-4.5,0,9,32,4.5,'#ffd23f','#b87800');boite(g,-7,-9,14,11,2,'#aebccb','#66788c');forme(g,'M-8 -9C-13 -20 -4 -24 0 -33C5 -24 13 -20 8 -9Z',c,'rgba(60,10,40,.55)')},
 appareil(g){g.lineWidth=2.4;boite(g,-10,-22,20,10,4,ENCRE);boite(g,-28,-15,56,38,9,'#fff',ENCRE);rond(g,0,4,13,'#37a7ea',ENCRE);rond(g,0,4,6.5,ENCRE);rond(g,-4,0,2.6,'#fff');rond(g,20,-7,3,'#ffd23f')},
 poubelle(g){g.lineWidth=3;g.lineJoin='round';forme(g,'M-15 -10L-12 22H12L15 -10Z','#fff',ENCRE);forme(g,'M-20 -11H20M-7 -11V-19H7V-11M-5 -2L-4 14M5 -2L4 14',0,ENCRE)},
 cadenas(g){g.lineWidth=5;forme(g,'M-9 0V-8C-9 -22 9 -22 9 -8V0',0,ENCRE);boite(g,-15,-2,30,24,6,'#ffd23f',0);rond(g,0,9,4,ENCRE)},
 arcenciel(g){const C=['#f0559b','#ff8a2b','#ffd23f','#7ac943','#37a7ea','#8c52d6'];C.forEach((c,i)=>{g.beginPath();g.moveTo(0,0);g.arc(0,0,27,i*1.0472-1.57,(i+1)*1.0472-1.55);g.fillStyle=c;g.fill()});rond(g,0,0,9,'#fff')}
};
// Petite tête qui montre une coiffure (icônes et souhaits)
function miniTete(g,style,{c=0x7b4526,long=1,boucle=0}={}){const f=teinte(c),o=teinte(c,.6);g.lineWidth=1.8;g.lineJoin='round';
  if(style=='libre'){const b=[4,15,30][long];if(boucle){for(const s of[-1,1])for(let i=0;i<4;i++)rond(g,s*(18+i%2*2),-8+i*(b+6)/3,8,f,o)}else{g.beginPath();g.roundRect(-22,-14,44,b+14,long?[12,12,6,6]:14);g.fillStyle=f;g.fill();g.strokeStyle=o;g.stroke()}}
  if(style=='couettes')for(const s of[-1,1]){g.save();g.scale(s,1);forme(g,'M16 -8C34 -20 34 8 27 20C22 14 18 4 16 -4Z',f,o);g.restore()}
  if(style=='queue')forme(g,'M-2 -20C2 -36 34 -30 29 12C22 6 20 -10 4 -17Z',f,o);
  if(style=='chignons')for(const s of[-1,1]){rond(g,s*15,-23,9,f,o);forme(g,`M${s*15-4} -23a4 4 0 1 1 4 4`,0,o)}
  if(style=='tresses')for(const s of[-1,1])for(let i=0;i<4;i++)ovale(g,s*(20+(i%2)*1.5),4+i*7.5,5.5,5,f,o);
  ovale(g,0,0,17,18,'#f7cdb0');rond(g,-6,2,1.9,ENCRE);rond(g,6,2,1.9,ENCRE);forme(g,'M-5 8Q0 13 5 8',0,ENCRE);
  g.beginPath();g.arc(0,-1,19,Math.PI*1.0,0);g.quadraticCurveTo(8,-6,0,-13);g.quadraticCurveTo(-8,-6,-19,-1);g.fillStyle=f;g.fill();
  for(const s of[-1,1]){if(style=='couettes')rond(g,s*18,-7,3,'#ffd23f');if(style=='tresses')rond(g,s*20,33,2.8,'#ffd23f')}if(style=='queue')rond(g,0,-20,3.4,'#ffd23f')}

// --- Clients
function corps(g,c,cape,t){const p=teinte(c.peau),o=teinte(c.peau,.8),r=Math.sin(t*.03)*1.2;
  g.save();g.translate(0,r);g.lineWidth=2;
  boite(g,CX-21,CY+66,42,58,14,p);g.beginPath();g.ellipse(CX,CY+88,24,12,0,0,Math.PI);g.fillStyle=o;g.fill();
  if(cape){forme(g,`M${CX-24} ${CY+112}C${CX-90} ${CY+122} ${CX-120} ${CY+160} ${CX-136} 900H${CX+136}C${CX+120} ${CY+160} ${CX+90} ${CY+122} ${CX+24} ${CY+112}Q${CX} ${CY+130} ${CX-24} ${CY+112}Z`,'#fff','#c9b3d8');
    g.save();g.clip(new Path2D(`M${CX-24} ${CY+112}C${CX-90} ${CY+122} ${CX-120} ${CY+160} ${CX-136} 900H${CX+136}C${CX+120} ${CY+160} ${CX+90} ${CY+122} ${CX+24} ${CY+112}Z`));for(let y=0;y<8;y++)for(let x=-4;x<5;x++)rond(g,CX+x*36+(y%2)*18,CY+146+y*30,5.5,'#ffc2d8');g.restore();
    g.lineWidth=11;g.lineCap='round';forme(g,`M${CX-25} ${CY+112}Q${CX} ${CY+130} ${CX+25} ${CY+112}`,0,'#e23d6d')}
  else{const d=`M${CX-46} ${CY+114}C${CX-70} ${CY+120} ${CX-78} ${CY+150} ${CX-70} ${CY+190}L${CX-104} 900H${CX+104}L${CX+70} ${CY+190}C${CX+78} ${CY+150} ${CX+70} ${CY+120} ${CX+46} ${CY+114}Q${CX} ${CY+152} ${CX-46} ${CY+114}Z`;
    for(const s of[-1,1]){g.lineWidth=25;g.lineCap='round';g.beginPath();g.moveTo(CX+s*66,CY+140);g.quadraticCurveTo(CX+s*106,CY+190,CX+s*88,CY+262);g.strokeStyle=p;g.stroke()}
    forme(g,`M${CX-24} ${CY+108}L${CX-50} ${CY+116}Q${CX} ${CY+160} ${CX+50} ${CY+116}L${CX+24} ${CY+108}Z`,p);g.lineWidth=2;forme(g,d,c.robe);g.save();g.clip(new Path2D(d));
    for(let y=0;y<8;y++)for(let x=-3;x<4;x++){const X=CX+x*34+(y%2)*17,Y=CY+158+y*32;if(c.motif==0)rond(g,X,Y,5.5,'#fff');else if(c.motif==1)astre(g,X,Y,8,'#fff');else{g.save();g.translate(X,Y);g.scale(.45,.45);forme(g,COEUR,'#fff');g.restore()}}g.restore();
    for(const s of[-1,1])ovale(g,CX+s*66,CY+134,25,21,c.robe,'rgba(80,10,50,.25)',s*.5);
    g.lineWidth=7;forme(g,`M${CX-46} ${CY+115}Q${CX} ${CY+152} ${CX+46} ${CY+115}`,0,'#fff')}
  g.restore()}
// humeur : calme, joie, ferme (yeux fermés), oh. regard : [-1..1,-1..1]
function visage(g,c,{humeur='calme',regard=[0,0],t=0}={}){const p=teinte(c.peau),o=teinte(c.peau,.83),chat=c.espece=='chat',lic=c.espece=='licorne';g.lineCap=g.lineJoin='round';g.lineWidth=2;
  if(!chat&&!lic)for(const s of[-1,1]){ovale(g,CX+s*82,CY+14,13,17,p,o);ovale(g,CX+s*83,CY+15,6,9,o)}
  forme(g,`M${CX-83} ${CY-10}C${CX-84} ${CY-110} ${CX+84} ${CY-110} ${CX+83} ${CY-10}C${CX+88} ${CY+40} ${CX+52} ${CY+86} ${CX} ${CY+87}C${CX-52} ${CY+86} ${CX-88} ${CY+40} ${CX-83} ${CY-10}Z`,p,o);
  if(chat){for(const s of[-1,1])forme(g,`M${CX+s*80} ${CY+8}L${CX+s*58} ${CY+14}M${CX+s*78} ${CY+26}L${CX+s*60} ${CY+27}`,0,'#c96f22')}
  if(chat||lic)ovale(g,CX,CY+48,chat?33:40,chat?24:30,chat?'#fff3e0':'#ffdcec');
  for(const s of[-1,1])ovale(g,CX+s*52,CY+38,14,9,lic?'rgba(200,140,255,.35)':'rgba(240,80,110,.3)');
  if(c.taches)for(const s of[-1,1])for(const[x,y]of[[44,30],[52,34],[59,29]])rond(g,CX+s*x,CY+y,1.7,teinte(c.peau,.66));
  const cligne=t%230<7,ferme=humeur=='ferme'||cligne,E=teinte(c.espece?0x8a4a2a:c.cheveux,.62);
  for(const s of[-1,1]){const x=CX+s*33,y=CY+10;
    if(ferme||humeur=='joie'){g.lineWidth=4.5;forme(g,humeur=='joie'&&!cligne?`M${x-12} ${y+4}Q${x} ${y-13} ${x+12} ${y+4}`:`M${x-12} ${y}Q${x} ${y+10} ${x+12} ${y}`,0,ENCRE)}
    else{const h=humeur=='oh'?18.5:17;ovale(g,x,y,14,h,'#fff');const ix=x+regard[0]*4,iy=y+1+regard[1]*4;ovale(g,ix,iy,10.5,13,c.yeux);ovale(g,ix,iy+1,6.2,8,'#1f1420');rond(g,ix-3.5,iy-5.5,4,'#fff');rond(g,ix+4,iy+5,2,'rgba(255,255,255,.8)');
      g.lineWidth=4;g.beginPath();g.ellipse(x,y,14.5,h,0,Math.PI*1.1,Math.PI*1.9);g.strokeStyle='#3a1c30';g.stroke();g.lineWidth=2.6;forme(g,`M${x+s*13} ${y-8}L${x+s*19} ${y-13}M${x+s*14} ${y-3}L${x+s*20.5} ${y-5}`,0,'#3a1c30')}
    const b=humeur=='oh'?-6:humeur=='joie'?-3:0;g.lineWidth=4;forme(g,`M${x-11} ${CY-17+b+(s>0?-1:1)}Q${x} ${CY-24+b} ${x+11} ${CY-17+b+(s>0?1:-1)}`,0,E)}
  if(c.lunettes){g.lineWidth=3;for(const s of[-1,1])ovale(g,CX+s*33,CY+11,23,22,'rgba(255,255,255,.14)','#c2284f');forme(g,`M${CX-10} ${CY+8}Q${CX} ${CY+3} ${CX+10} ${CY+8}`,0,'#c2284f')}
  g.lineWidth=3;
  if(chat){forme(g,`M${CX-7} ${CY+34}H${CX+7}L${CX} ${CY+42}Z`,'#e8607e','#a83350');g.lineWidth=1.8;for(const s of[-1,1])forme(g,`M${CX+s*38} ${CY+46}L${CX+s*72} ${CY+41}M${CX+s*38} ${CY+53}L${CX+s*70} ${CY+56}`,0,'#a8713e');g.lineWidth=3}
  else if(lic)for(const s of[-1,1])ovale(g,CX+s*13,CY+38,3,4.5,'#c77aa8');else forme(g,`M${CX-5} ${CY+31}Q${CX} ${CY+36} ${CX+5} ${CY+31}`,0,teinte(c.peau,.68));
  const by=CY+(c.espece?52:50);
  if(humeur=='joie'){forme(g,`M${CX-20} ${by-3}Q${CX} ${by+2} ${CX+20} ${by-3}Q${CX+17} ${by+22} ${CX} ${by+22}Q${CX-17} ${by+22} ${CX-20} ${by-3}Z`,'#8f1f3f');ovale(g,CX,by+17,9,4.5,'#ff7d95');boite(g,CX-13,by-1,26,5,2,'#fff')}
  else if(humeur=='oh')ovale(g,CX,by+6,7,9,'#8f1f3f');else forme(g,`M${CX-14} ${by}Q${CX} ${by+13} ${CX+14} ${by}`,0,'#a8304f')}
function dessus(g,c){g.lineWidth=2.4;g.lineJoin='round';
  if(c.espece)for(const s of[-1,1]){g.save();g.translate(CX+s*56,CY-80);g.scale(s,1);const p=teinte(c.peau);if(c.espece=='chat'){forme(g,'M-24 8C-18 -20 2 -40 14 -46C26 -28 30 0 26 26C12 10 -6 6 -24 8Z',p,teinte(c.peau,.65));forme(g,'M-8 2C-4 -14 6 -25 13 -31C19 -18 21 -4 19 10C10 4 2 2 -8 2Z','#ffb7b0')}else{forme(g,'M-10 10C-12 -14 6 -38 22 -46C32 -26 28 4 14 20Z',p,'#d3b3cf');forme(g,'M-1 5C-2 -10 9 -26 19 -33C23 -18 20 0 11 11Z','#ffc4de')}g.restore()}
  if(c.espece=='licorne'){forme(g,`M${CX-15} ${CY-62}L${CX} ${CY-150}L${CX+15} ${CY-62}Q${CX} ${CY-52} ${CX-15} ${CY-62}Z`,'#ffd23f','#c98a00');for(let i=0;i<4;i++){const y=CY-76-i*18,l=12-i*2.8;forme(g,`M${CX-l} ${y+4}Q${CX} ${y+6} ${CX+l} ${y-5}`,0,'#c98a00')}}}
function accessoire(g,a){g.save();g.translate(a.x,a.y);if(a.z)g.scale(a.z,a.z);OBJETS[a.n](g,true);g.restore()}
function personnage(g,T,o={}){const c=T.client;T.arriere(g);corps(g,c,o.cape,o.t||0);visage(g,c,o);T.avant(g);dessus(g,c);for(const a of T.accessoires)accessoire(g,a)}

// --- Décors. W,H en unités de scène, x0 = bord gauche visible
function salon(g,x0,W,H){g.fillStyle='#74cfc5';g.fillRect(x0,-200,W,H+400);
  g.lineWidth=2.5;g.strokeStyle='#5dbfb4';for(let y=-6;y<26;y++)for(let x=Math.floor(x0/44)-1;x<(x0+W)/44+1;x++){g.beginPath();g.arc(x*44+(y%2?22:0),y*26,22,0,Math.PI);g.stroke()}
  const m='M42 640V210C42 -10 358 -10 358 210V640Z';g.lineWidth=30;forme(g,m,0,'#b9285f');g.lineWidth=20;forme(g,m,'#fff1c9','#e23d6d');
  g.save();g.clip(new Path2D(m));g.globalAlpha=.55;forme(g,'M40 330L250 40H330L40 440Z','#fffbea');forme(g,'M150 640L358 350V390L190 640Z','#fffbea');g.restore();
  for(let i=0;i<11;i++){const a=Math.PI*(1+i/10),x=200+158*Math.cos(a),y=210+165*Math.sin(a);rond(g,x,y,11,'rgba(255,236,150,.55)');rond(g,x,y,7,'#fff6c4')}
  for(let y=258;y<620;y+=48)for(const x of[42,358]){rond(g,x,y,11,'rgba(255,236,150,.55)');rond(g,x,y,7,'#fff6c4')}}
function decor(g,n,x0,W,H){const y1=H+200;
  if(n==0){salon(g,x0,W,H);return}
  if(n==1){g.fillStyle='#ff8fb8';g.fillRect(x0,-200,W,y1+200);g.save();g.translate(200,240);for(let i=0;i<20;i+=2){g.beginPath();g.moveTo(0,0);g.arc(0,0,900,i*.314,(i+1)*.314);g.fillStyle='#ffa9ca';g.fill()}g.restore();for(let i=0;i<14;i++){g.save();g.translate((i*137)%400,(i*211)%560);g.rotate(i);g.scale(.8,.8);forme(g,COEUR,'#fff');g.restore()}}
  if(n==2){g.fillStyle='#8fd8f7';g.fillRect(x0,-200,W,y1+200);['#e23636','#ff8a2b','#ffd23f','#5fb83d','#37a7ea','#8c52d6'].forEach((c,i)=>{g.beginPath();g.arc(200,430,300-i*17,Math.PI,0);g.lineWidth=18;g.strokeStyle=c;g.stroke()});for(const[x,y,k]of[[20,430,1.5],[380,430,1.5],[60,60,.8],[335,40,.9]])for(const[a,b,r]of[[-30,6,24],[0,-6,32],[32,6,24]])rond(g,x+a*k,y+b*k,r*k,'#fff')}
  if(n==3){g.fillStyle='#34276b';g.fillRect(x0,-200,W,y1+200);for(let i=0;i<46;i++)astre(g,(i*97)%400,(i*61)%600,2+(i*7)%8,'#ffe27a');rond(g,325,80,38,'#fff1c9');rond(g,308,70,34,'#34276b')}
  if(n==4){g.fillStyle='#bfe9f5';g.fillRect(x0,-200,W,y1+200);ovale(g,90,560,260,170,'#8ccf55');ovale(g,330,590,260,190,'#74bd42');rond(g,60,70,34,'#ffd23f');g.lineWidth=1;const C=['#f0559b','#fff','#ff8a2b','#c79bf2','#e23636'];for(let i=0;i<26;i++){const x=(i*83)%400,y=430+(i*47)%150;fleur(g,x,y,13,C[i%5])}}}
