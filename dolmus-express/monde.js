// La ville : collines, rues, immeubles, dix lieux, mer. Toujours la même, pour qu'on apprenne à la connaître.
{
const T=THREE,N=8,P=60,M=N*P/2,R=6.5,TR=9.5; // blocs, pas, demi-ville, demi-rue, bord du trottoir
const A=Commun.alea(20261230),r=(a=1,b)=>b===undefined?A()*a:a+A()*(b-a),un=a=>a[Math.floor(A()*a.length)],lis=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const PLAN=['rrHrrprS','rpRRrRRr','GrRCrRpr','rRRrqRRE','BrpRPrRr','rRrRRrpr','rrprRKrr','rprIrrTr'];
const LIEUX=[['H','hopital','#ff5d5d'],['S','stade','#2fbf62'],['G','gare','#c98b4a'],['C','mosquee','#3fc7e8'],['E','ecole','#ff9d2e'],['B','plage','#ffe04a'],['P','marche','#ff6fb5'],['K','tour','#a77bff'],['I','quai','#4a86ff'],['T','the','#b6e34a']].map(([c,id,coul])=>{const j=PLAN.findIndex(l=>l.includes(c)),i=PLAN[j].indexOf(c);return{id,c,coul,i,j,x:-M+P*i+P/2,z:-M+P*j+P/2,ax:-M+P*i+P/2,az:-M+P*(j+1)-3.6}});

// ---------- Relief : hauteur à chaque carrefour, pentes entre deux ----------
const HN=[];{for(let j=0;j<=N;j++){HN[j]=[];for(let i=0;i<=N;i++){const b=(x,y,q,h)=>h*Math.exp(-((i-x)**2+(j-y)**2)/q),e=Math.min(i,j,N-i,N-j);HN[j][i]=2.4+(e?b(5.5,6,3,24)+b(2.5,2.2,4,21)+b(6,2,2.5,11)+r(-2,3):0)}}
 for(let k=0;k<60;k++){for(const l of LIEUX){const C=[[l.j,l.i],[l.j+1,l.i],[l.j,l.i+1],[l.j+1,l.i+1]].filter(([j,i])=>i&&j&&i<N&&j<N),m=C.reduce((s,[j,i])=>s+HN[j][i],0)/C.length;for(const[j,i]of C)HN[j][i]+=(m-HN[j][i])*.4}
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)for(const[a,b]of[[1,0],[0,1]]){if(j+a>N||i+b>N)continue;const d=HN[j+a][i+b]-HN[j][i],x=Math.abs(d)-9.5;if(x<=0)continue;const s=Math.sign(d),b0=!i||!j||i==N||j==N,b1=!(i+b)||!(j+a)||i+b==N||j+a==N;if(b0)HN[j+a][i+b]-=s*x;else if(b1)HN[j][i]+=s*x;else{HN[j][i]+=s*x/2;HN[j+a][i+b]-=s*x/2}}}}
const relief=(x,z)=>{const u=Math.min(N-1e-6,Math.max(0,(x+M)/P)),v=Math.min(N-1e-6,Math.max(0,(z+M)/P)),i=Math.floor(u),j=Math.floor(v),a=lis(.16,.84,u-i),b=lis(.16,.84,v-j);return(HN[j][i]*(1-a)+HN[j][i+1]*a)*(1-b)+(HN[j+1][i]*(1-a)+HN[j+1][i+1]*a)*b};
// Tremplins : {x,z, axe (0 = x, 1 = z), s = sens de montée, L, l, h}
const TREMPLINS=[];
const bosse=u=>u<=0||u>=1.6?0:u<1?u*u*(1.6-.6*u):(1.6-u)/.6; // montée douce, puis descente raide : franchissable des deux côtés
const sol=(x,z)=>{let h=relief(x,z);for(const t of TREMPLINS){const u=((t.axe?z-t.z:x-t.x)*t.s+t.L/2)/t.L,v=Math.abs(t.axe?x-t.x:z-t.z);if(v<t.l/2)h+=t.h*bosse(u)}return h};

// ---------- Accumulateur de triangles ----------
class Kit{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
 pt(v,n,u,w,c){this.p.push(v[0],v[1],v[2]);this.n.push(n[0],n[1],n[2]);this.u.push(u,w);this.c.push(c.r,c.g,c.b);return this.p.length/3-1}
 quad(a,b,c,d,col,uv=[0,0,1,1]){const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const l=Math.hypot(...n)||1;n=n.map(x=>x/l);const o=this.pt(a,n,uv[0],uv[1],col);this.pt(b,n,uv[2],uv[1],col);this.pt(c,n,uv[2],uv[3],col);this.pt(d,n,uv[0],uv[3],col);this.i.push(o,o+1,o+2,o,o+2,o+3)}
 tri(a,b,c,col){const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const l=Math.hypot(...n)||1;n=n.map(x=>x/l);const o=this.pt(a,n,0,0,col);this.pt(b,n,0,0,col);this.pt(c,n,0,0,col);this.i.push(o,o+1,o+2)}
 geo(g,x,y,z,col,ry=0,rx=0,rz=0,s=1){const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),Array.isArray(s)?new T.Vector3(...s):new T.Vector3(s,s,s)),nm=new T.Matrix3().getNormalMatrix(m),b=this.p.length/3,v=new T.Vector3(),P=g.attributes.position,Q=g.attributes.normal;col=K(col);for(let k=0;k<P.count;k++){v.fromBufferAttribute(P,k).applyMatrix4(m);const a=[v.x,v.y,v.z];v.fromBufferAttribute(Q,k).applyMatrix3(nm).normalize();this.pt(a,[v.x,v.y,v.z],0,0,col)}if(g.index)for(const k of g.index.array)this.i.push(b+k);else for(let k=0;k<P.count;k++)this.i.push(b+k);return this}
 boite(x,y,z,w,h,d,col,ry=0,rx=0,rz=0){return this.geo(BOX,x,y+h/2,z,col,ry,rx,rz,[w,h,d])}
 cyl(x,y,z,r1,r2,h,col,n=12){return this.geo(new T.CylinderGeometry(r2,r1,h,n),x,y+h/2,z,col)}
 cone(x,y,z,r,h,col,n=12){return this.geo(new T.ConeGeometry(r,h,n),x,y+h/2,z,col)}
 dome(x,y,z,r,col,k=1){return this.geo(new T.SphereGeometry(r,16,8,0,7,0,Math.PI/2),x,y,z,col,0,0,0,[1,k,1])}
 boule(x,y,z,r,col,n=10){return this.geo(new T.SphereGeometry(r,n,Math.max(5,n*.7|0)),x,y,z,col)}
 fin(){const g=new T.BufferGeometry();for(const[k,a,n]of[['position',this.p,3],['normal',this.n,3],['uv',this.u,2],['color',this.c,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,n));g.setIndex(this.i);return g}}
const BOX=new T.BoxGeometry(1,1,1),cache={},K=c=>c.isColor?c:cache[c]||(cache[c]=new T.Color(c));
const plein=new Kit(),fac=[new Kit(),new Kit(),new Kit(),new Kit()],bout=new Kit();

// ---------- Textures de façade ----------
const toile=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
const facade=(k,nuit)=>toile(512,512,g=>{const h=Commun.alea(77+k);g.fillStyle=nuit?'#000':'#fff';g.fillRect(0,0,512,512);
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=i*128,y=j*128,a=h()<.55;const verre=nuit?(a?(h()<.75?'#ffcf7a':'#bfe0ff'):'#05070c'):null;
  if(!nuit){g.fillStyle='rgba(60,40,30,.13)';g.fillRect(0,y+122,512,6);if(k==3){g.fillStyle='rgba(120,50,30,.13)';for(let b=0;b<128;b+=16)g.fillRect(x,y+b,128,2)}}
  const fen=(X,Y,W,H,cadre='#fff')=>{if(nuit){g.fillStyle=verre;g.fillRect(X,Y,W,H);return}g.fillStyle='rgba(40,25,20,.35)';g.fillRect(X-5,Y-3,W+10,H+9);g.fillStyle=cadre;g.fillRect(X-4,Y-4,W+8,H+8);const q=g.createLinearGradient(X,Y,X+W,Y+H);q.addColorStop(0,'#8fc4dd');q.addColorStop(.5,'#3c6c8c');q.addColorStop(1,'#27465f');g.fillStyle=q;g.fillRect(X,Y,W,H);if(h()<.5){g.fillStyle='rgba(255,250,235,.75)';g.fillRect(X,Y,W*.28,H);g.fillRect(X+W*.72,Y,W*.28,H)}g.fillStyle=cadre;g.fillRect(X+W/2-2,Y,4,H)};
  if(k==0){fen(x+26,y+22,76,72);if(!nuit){g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x+12,y+112,104,8);g.fillStyle='#f4f1ea';g.fillRect(x+12,y+104,104,8);g.fillStyle='#4a5560';for(let b=0;b<=8;b++)g.fillRect(x+14+b*12.2,y+76,3,28);g.fillRect(x+12,y+74,104,4);if(h()<.4){const L=['#e4574f','#4a86d8','#ffd257','#fff'];for(let b=0;b<4;b++){g.fillStyle=L[(b+i+j)%4];g.fillRect(x+20+b*22,y+80,16,20)}}else if(h()<.5){for(let b=0;b<6;b++){g.fillStyle=b%2?'#e94f64':'#3f9a4a';g.beginPath();g.arc(x+26+b*15,y+76,6,0,7);g.fill()}}}}
  if(k==1){for(const d of[14,72]){fen(x+d,y+20,40,84,'#6b3d22');if(!nuit){g.fillStyle='#8a5230';g.fillRect(x+d-10,y+16,6,92);g.fillRect(x+d+44,y+16,6,92)}}if(!nuit){g.fillStyle='rgba(90,50,25,.16)';for(let b=0;b<128;b+=12)g.fillRect(x,y+b,128,2)}}
  if(k==2){if(!nuit){const q=g.createLinearGradient(x,y,x,y+128);q.addColorStop(0,'#a9dcee');q.addColorStop(1,'#3e7896');g.fillStyle=q;g.fillRect(x+4,y+10,120,104);g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(x+4,y+114);g.lineTo(x+70,y+10);g.lineTo(x+96,y+10);g.lineTo(x+30,y+114);g.fill();g.fillStyle='#eef3f5';g.fillRect(x+62,y+10,4,104)}else{g.fillStyle=verre;g.fillRect(x+6,y+12,54,100);g.fillStyle=h()<.5?'#ffdf9a':'#05070c';g.fillRect(x+68,y+12,54,100)}}
  if(k==3)fen(x+34,y+24,60,74,'#f7ead2')}});
const NOMS=['BAKKAL','ECZANE','BERBER','SİMİT','KEBAP','ÇİÇEKÇİ','KAHVE','TERZİ','BALIK','KIRTASİYE','PİDE','LOKUM'],BAN=['#d8322f','#1a8f4a','#2357c5','#e58a12','#7a2ea0','#e0448c','#6d3f1e','#157f8f','#1d4f86','#c2a200','#b5381c','#ee6fa8'];
const boutique=nuit=>toile(1536,128,g=>{for(let i=0;i<12;i++){const x=i*128;g.fillStyle=nuit?'#000':'#efe6d6';g.fillRect(x,0,128,128);g.fillStyle=nuit?'#ffdc94':'#4b7f95';g.fillRect(x+8,58,74,56);g.fillRect(x+88,58,32,70);if(!nuit){g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x+12,62,20,48);const c=['#ffb347','#e94f37','#8ac926','#fff3b0','#ff6b6b'];for(let b=0;b<6;b++){g.fillStyle=c[(b+i)%5];g.fillRect(x+12+b*11,92+(b%2)*6,9,20)}}
  g.fillStyle=nuit?'#30201a':BAN[i];g.fillRect(x+3,6,122,30);g.fillStyle='#fff';g.font='800 21px "Baloo 2",Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(NOMS[i],x+64,22,112);if(!nuit)for(let b=0;b<8;b++){g.fillStyle=b%2?'#fff':BAN[i];g.fillRect(x+4+b*15,38,15,18);g.beginPath();g.arc(x+11.5+b*15,56,7.5,0,Math.PI);g.fill()}}});

// ---------- Immeubles ----------
const OBST=[],CEL={},MURS=['#f6e3c5','#f2c9a1','#f4a58a','#ffd98a','#e8efe4','#a9d8cf','#cfe0ef','#f7f1e6','#e9b7b0','#d9c7ea','#ffc4a3'],TUILE=['#c9573d','#b84a35','#d5694a'];
const range=(o,x0,x1,z0,z1)=>{for(let i=Math.floor((x0+M)/20);i<=Math.floor((x1+M)/20);i++)for(let j=Math.floor((z0+M)/20);j<=Math.floor((z1+M)/20);j++)(CEL[i+','+j]=CEL[i+','+j]||[]).push(o)};
const mur=(x0,x1,z0,z1,y1=99)=>{const o={x0,x1,z0,z1,y1};OBST.push(o);range(o,x0,x1,z0,z1)},pot=(x,z,q,y1=99)=>{const o={x,z,q,y1};OBST.push(o);range(o,x-q,x+q,z-q,z+q)};
const pres=(x,z)=>CEL[Math.floor((x+M)/20)+','+Math.floor((z+M)/20)]||[];
const coins=(x0,x1,z0,z1)=>[relief(x0,z0),relief(x1,z0),relief(x0,z1),relief(x1,z1),relief((x0+x1)/2,(z0+z1)/2)];
const immeuble=(x0,x1,z0,z1,et,k,shop=true,mure=un(MURS))=>{const H=coins(x0,x1,z0,z1),bas=Math.min(...H)-.6,y=Math.max(...H),col=K(mure),y1=y+3.9,y2=y1+et*3.2;
 const cotes=[[[x0,z1],[x1,z1]],[[x1,z1],[x1,z0]],[[x1,z0],[x0,z0]],[[x0,z0],[x0,z1]]];
 for(const[a,b]of cotes){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/3.3)),u=Math.floor(r(4))/4,v=Math.floor(r(4))/4;
  plein.quad([a[0],bas,a[1]],[b[0],bas,b[1]],[b[0],y+.02,b[1]],[a[0],y+.02,a[1]],K('#9d9284'));
  if(shop){const m=Math.max(1,Math.round(L/4.6)),s=Math.floor(r(12))/12;bout.quad([a[0],y,a[1]],[b[0],y,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],K('#fff'),[s,0,s+m/12,1])}else fac[k].quad([a[0],y,a[1]],[b[0],y,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],col,[u,v,u+n/4,v+.25]);
  fac[k].quad([a[0],y1,a[1]],[b[0],y1,b[1]],[b[0],y2,b[1]],[a[0],y2,a[1]],col,[u,v,u+n/4,v+et/4])}
 const cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0;
 if(k!=2&&A()<.62){const c=K(un(TUILE)),e=.55,h=1.6+Math.min(w,d)*.16,X0=x0-e,X1=x1+e,Z0=z0-e,Z1=z1+e,q=Math.min(w,d)/2*.9,y3=y2+h;const a=w>d?[[X0+q,y3,cz],[X1-q,y3,cz]]:[[cx,y3,Z1-q],[cx,y3,Z0+q]];
  if(w>d){plein.quad([X0,y2,Z1],[X1,y2,Z1],a[1],a[0],c);plein.quad([X1,y2,Z0],[X0,y2,Z0],a[0],a[1],c);plein.tri([X1,y2,Z1],[X1,y2,Z0],a[1],c);plein.tri([X0,y2,Z0],[X0,y2,Z1],a[0],c)}
  else{plein.quad([X1,y2,Z1],[X1,y2,Z0],a[1],a[0],c);plein.quad([X0,y2,Z0],[X0,y2,Z1],a[0],a[1],c);plein.tri([X0,y2,Z1],[X1,y2,Z1],a[0],c);plein.tri([X1,y2,Z0],[X0,y2,Z0],a[1],c)}
  plein.quad([X0,y2,Z0],[X1,y2,Z0],[X1,y2,Z1],[X0,y2,Z1],K('#8b6a55'));plein.boite(cx+w*.2,y2+h*.4,cz+d*.12,.9,h*.8,.9,'#a5705a')}
 else{plein.boite(cx,y2,cz,w+.5,.55,d+.5,'#efe8da');plein.boite(cx,y2+.35,cz,w-.4,.25,d-.4,'#b7aa9a');const f=A();if(f<.4){plein.cyl(cx+w*.2,y2+.5,cz-d*.2,.8,.8,1.8,'#dfe6ea',8)}else if(f<.7){plein.boite(cx-w*.2,y2+.9,cz,2.4,.12,1.6,'#25406e',0,.5)}if(A()<.5)plein.geo(new T.SphereGeometry(.7,8,5,0,7,0,1.3),cx+w*.25,y2+1.2,cz+d*.25,'#f4f4f4',r(6),1.1)}
};
const ARBRES=[],LAMPES=[],PASSAGES=[];
const arbre=(x,z,s=r(.85,1.35),k=0,col=true)=>{ARBRES.push([x,relief(x,z),z,s,k]);if(col)pot(x,z,.3)};
const FACADE={r:[0,1,3,0,1],R:[0,2,3,2,0]};
function residence(cx,cz,t){const q=20.4,D=11.5,coupe=A()<.4,gx=r(-7,7),ax=A()<.5,G=5; // coupe : passage qui traverse le bloc
 const poser=(x0,x1,z0,z1)=>{immeuble(x0,x1,z0,z1,t=='R'?2+Math.floor(r(5)):1+Math.floor(r(3)),un(FACADE[t]));mur(x0,x1,z0,z1)};
 const bande=(u0,u1,v0,v1,hor)=>{const troue=coupe&&hor==ax?[[u0,gx-G],[gx+G,u1]]:[[u0,u1]];for(const[a,b]of troue){let p=a;while(b-p>4){let w=r(9,14);if(b-p-w<7)w=b-p;hor?poser(cx+p,cx+p+w,cz+v0,cz+v1):poser(cx+v0,cx+v1,cz+p,cz+p+w);p+=w}}};
 bande(-q,q,-q,-q+D,true);bande(-q,q,q-D,q,true);bande(-q+D,q-D,-q,-q+D,false);bande(-q+D,q-D,q-D,q,false);
 if(coupe)PASSAGES.push(ax?[cx+gx,cz,1]:[cx,cz+gx,0]);else arbre(cx,cz,1.5)}
function parc(cx,cz){for(let k=0;k<17;k++){const x=cx+r(-18,18),z=cz+r(-18,18);if(Math.abs(x-cx)<5||Math.abs(z-cz)<5)continue;arbre(x,z,r(.9,1.6),A()<.25?1:0)}const y=relief(cx,cz);for(const[a,b]of[[1,1],[-1,-1]])plein.boite(cx+a*7,relief(cx+a*7,cz+b*7)+.35,cz+b*7,2.4,.15,.7,'#a8713f')}
const socle=(cx,cz,w,d,col='#e6dcc8')=>{const H=coins(cx-w/2,cx+w/2,cz-d/2,cz+d/2),y=Math.max(...H)+.25,b=Math.min(...H)-.5;plein.boite(cx,b,cz,w,y-b,d,col);mur(cx-w/2,cx+w/2,cz-d/2,cz+d/2);return y};
const BATIR={
 C(x,z){const y=socle(x,z-2,30,28),s='#f2ede2',g='#5f8f9e';plein.boite(x,y,z-2,20,8,20,s);for(const[a,b]of[[-7,-7],[7,-7],[-7,7],[7,7]])plein.dome(x+a,y+8,z-2+b,3.2,g);plein.cyl(x,y+8,z-2,7.6,7.6,2.6,s,20);plein.dome(x,y+10.6,z-2,7.8,g,.9);plein.cyl(x,y+17.4,z-2,.18,.18,2,'#ffd24a',6);for(const a of[-12.5,12.5]){plein.cyl(x+a,y,z-13,1.3,1.05,24,s,12);plein.cyl(x+a,y+16,z-13,1.9,1.9,.7,s,12);plein.cyl(x+a,y+21,z-13,1.7,1.7,.6,s,12);plein.cone(x+a,y+24,z-13,1.35,5.5,g,12);plein.boule(x+a,y+29.8,z-13,.3,'#ffd24a',6)}for(let k=-2;k<=2;k++){plein.cyl(x+k*4,y,z+10,.35,.35,4.4,'#fff',8);if(k<2)plein.dome(x+k*4+2,y+4.6,z+10,1.7,g)}plein.boite(x,y+4.2,z+10,17,.5,2.2,s)},
 K(x,z){const y=socle(x,z,18,18,'#cfc4b2');plein.cyl(x,y,z,6.8,6.1,22,'#d9ccb6',22);for(let k=0;k<4;k++)for(let q=0;q<8;q++){const a=q/8*6.283+k*.4;plein.boite(x+Math.sin(a)*6.45,y+3+k*4.6,z+Math.cos(a)*6.45,.9,2,.5,'#4c5b68',a)}plein.cyl(x,y+22,z,7.2,7.2,1,'#efe6d4',22);plein.cyl(x,y+23,z,5.8,5.8,4,'#e7dbc6',22);for(let q=0;q<14;q++){const a=q/14*6.283;plein.boite(x+Math.sin(a)*5.8,y+23.8,z+Math.cos(a)*5.8,1.3,2.4,.4,'#3c4c5c',a)}plein.cone(x,y+27,z,6.9,10,'#5c7f93',22);plein.boule(x,y+37.2,z,.5,'#ffd24a',8)},
 H(x,z){const y=socle(x,z,36,30);immeuble(x-16,x+16,z-12,z+2,5,2,false,'#fff');plein.boite(x,y,z+7,14,4.5,10,'#fff');const c='#e8343a';plein.boite(x,y+20,z+2.4,2,6.4,.5,c);plein.boite(x,y+22.2,z+2.4,6.4,2,.5,c)},
 S(x,z){const y=socle(x,z,38,38,'#cfd6da');for(let k=0;k<4;k++){const w=34-k*5.5;for(const[a,b,W,D]of[[0,-1,w+4,2.7],[0,1,w+4,2.7],[-1,0,2.7,w-2],[1,0,2.7,w-2]])plein.boite(x+a*(w/2+.6),y,z+b*(w/2+.6),W,6.5-k*1.6,D,k%2?'#f4f4f4':'#e8343a')}plein.boite(x,y,z,16,.3,14,'#3fae4d');plein.boite(x,y+.3,z,.3,.05,14,'#fff');for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){plein.cyl(x+a*17,y,z+b*17,.4,.3,15,'#8a949b',6);plein.boite(x+a*17,y+15,z+b*17,3.4,2,.6,'#fffbe0',a*b*.78)}},
 G(x,z){const y=socle(x,z,38,24);plein.boite(x,y,z,34,8,14,'#e7b98a');plein.boite(x,y,z+7.2,10,11,1.5,'#f3d9b5');plein.geo(new T.CylinderGeometry(7.4,7.4,33,18,1,false,0,Math.PI),x,y+7.8,z,'#7d9aa6',0,0,Math.PI/2,[.7,1,1]);plein.cyl(x-13,y,z+6,2.1,2.1,14,'#f3d9b5',4);plein.cone(x-13,y+14,z+6,2.9,4,'#c9573d',4);plein.geo(new T.CylinderGeometry(1.3,1.3,.3,18),x-13,y+11.5,z+8,'#fff',0,Math.PI/2);for(let k=-3;k<=3;k++)if(k)plein.boite(x+k*4.4,y+1.5,z+7.1,2.2,4.5,.3,'#54728a')},
 E(x,z){const y=socle(x,z-3,34,20);immeuble(x-15,x+15,z-11,z,2,3,false,'#ffd36b');plein.boite(x,y,z+3,8,4.6,7,'#fff2cf');plein.cyl(x+13,y,z+5,.12,.12,9,'#ddd',6);plein.boite(x+14.6,y+7,z+5,3,1.9,.08,'#e8242f');for(const a of[-14,14])arbre(x+a,z+15,1)},
 P(x,z){for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){if(!i&&!j)continue;const a=x+i*8,b=z+j*11,y=relief(a,b),c=un(['#e8453c','#2f8ed6','#ffb52e','#3fae5a','#b44fd0']);for(const[u,v]of[[-2.3,-1.6],[2.3,-1.6],[-2.3,1.6],[2.3,1.6]])plein.cyl(a+u,y,b+v,.08,.08,2.9,'#fff',5);for(let k=0;k<5;k++)plein.boite(a-2.4+k*1.2,y+2.8,b,1.2,.12,4,k%2?'#fff':c,0,.12);plein.boite(a,y,b,4.4,1,2.2,'#a8713f');for(let k=0;k<8;k++)plein.boule(a-1.8+(k%4)*1.2,y+1.15,b-.5+(k>>2),.42,un(['#ff4d3d','#ff9d2e','#7cc142','#ffe04a','#8a3fb0']),7);mur(a-2.3,a+2.3,b-1.2,b+1.2)}},
 I(x,z){for(let k=0;k<3;k++)plein.boite(x,.2,z+42+k*7,9-k*.5,1.5,7,'#a8713f');const y=socle(x,z,30,16);plein.boite(x,y,z,26,6,11,'#f7f1e6');for(let k=-4;k<=4;k++)plein.boite(x+k*2.8,y+1,z+5.6,1.7,3.8,.3,'#2b6a8f');plein.boite(x,y+6,z,28,.7,13,'#2c5f86');for(const a of[-8,8]){plein.cyl(x+a,y+6,z,2,2,2.5,'#f7f1e6',12);plein.dome(x+a,y+8.5,z,2.2,'#2c5f86')}},
 T(x,z){parc(x,z);const y=relief(x,z);plein.cyl(x-13,relief(x-13,z)-.5,z,4.4,4.4,1,'#c9a26a',8);for(let k=0;k<8;k++){const a=k/8*6.283;plein.cyl(x-13+Math.sin(a)*3.8,relief(x-13,z),z+Math.cos(a)*3.8,.15,.15,3.2,'#fff',5)}plein.cone(x-13,relief(x-13,z)+3.2,z,5.4,2.6,'#2f8f6a',8);mur(x-16.5,x-9.5,z-3.5,z+3.5);const Y=relief(x+13,z);plein.cyl(x+13,Y-.3,z,2.4,2.4,.6,'#fff',18);plein.cyl(x+13,Y+.3,z,1.3,1.6,1.6,'#d2451e',16);plein.cyl(x+13,Y+1.9,z,1.6,1.15,1,'#d2451e',16);plein.cyl(x+13,Y+2.9,z,1.15,1.7,1,'#f8e3d0',16);mur(x+10.8,x+15.2,z-2.2,z+2.2)},
 B(x,z){for(let k=0;k<11;k++){const a=x+r(-17,17),b=z+r(-17,17),y=relief(a,b);if(Math.abs(b-z)<4)continue;plein.cyl(a,y,b,.08,.08,2.6,'#fff',5);plein.cone(a,y+2.3,b,2,1,un(['#ff5c5c','#38a3e8','#ffd23f','#ff8ac4']),8);plein.boite(a+1.3,y+.1,b,.9,.2,2.1,un(['#fff','#38a3e8','#ffd23f']))}for(const a of[-19,19])for(const b of[-18,0,18])arbre(x+a,z+b,1.2,2)},
 q(x,z){const y=relief(x,z);plein.cyl(x,y-.6,z,5,5,1.3,'#e8e0d0',20);plein.cyl(x,y+.6,z,4.4,4.4,.2,'#58c4e6',20);plein.cyl(x,y,z,.7,.5,3.4,'#e8e0d0',10);plein.cyl(x,y+3.2,z,1.9,.6,.5,'#e8e0d0',14);pot(x,z,5);for(let k=0;k<8;k++){const a=k/8*6.283+.4;arbre(x+Math.sin(a)*16,z+Math.cos(a)*16,.9)}},
};
for(let j=0;j<N;j++)for(let i=0;i<N;i++){const t=PLAN[j][i],x=-M+P*i+P/2,z=-M+P*j+P/2;t=='p'?parc(x,z):BATIR[t]?BATIR[t](x,z):residence(x,z,t);
 for(const[a,b]of[[-1,-1],[1,1]])LAMPES.push([x+a*20.9,z+b*20.9]);if('rR'.includes(t))for(const[a,b]of[[-21.6,9],[21.6,-9],[9,-21.6],[-9,21.6]])if(A()<.55)arbre(x+a,z+b,r(.6,.85))}
// Tremplins dans les rues et les parcs (au milieu d'une rue, dans le sens de la montée du tremplin)
for(const[i,j,axe,s]of[[1,3,1,1],[4,1,0,1],[6,4,1,-1],[3,6,0,-1],[7,5,1,1],[2,7,0,1],[5,2,1,1],[4,8,0,1],[0,4,1,1],[8,3,1,-1],[1,0,0,1],[6,0,0,-1]])TREMPLINS.push({x:-M+P*i+(axe?0:30*s),z:-M+P*j+(axe?30*s:0),axe,s,L:9,l:5.4,h:2.1});
for(const t of TREMPLINS){const n=11,W=t.l/2,q=(u,v)=>t.axe?[t.x+v,0,t.z+(u-.5)*t.L*t.s]:[t.x+(u-.5)*t.L*t.s,0,t.z+v],H=u=>t.h*bosse(u),pt=(u,v,h)=>{const p=q(u,v);p[1]=relief(p[0],p[2])+(h?H(u)+.03:-.6);return p},sens=(t.axe?t.s:-t.s)>0;
 const Q=(a,b,c,d,col)=>sens?plein.quad(a,b,c,d,K(col)):plein.quad(b,a,d,c,K(col));for(let k=0;k<n;k++){const u=k<7?k/7:1+(k-7)*.15,vv=k<7?(k+1)/7:1+(k-6)*.15;Q(pt(u,W,1),pt(vv,W,1),pt(vv,-W,1),pt(u,-W,1),k%2?'#ffcf24':'#26262e');Q(pt(u,-W,1),pt(vv,-W,1),pt(vv,-W,0),pt(u,-W,0),'#d97a1a');Q(pt(vv,W,1),pt(u,W,1),pt(u,W,0),pt(vv,W,0),'#d97a1a')}}
// Quai et parapet autour de la ville
const B=M+13.5;for(const[a,b,w,d]of[[0,B,2*B+1,1],[0,-B,2*B+1,1],[B,0,1,2*B],[-B,0,1,2*B]]){plein.boite(a,-3,b,w,6.2,d,'#d8cdb8')}

// ---------- Matières et objets ----------
const U={t:{value:0},nuit:{value:0},pluie:{value:0}};
function construire(sc){
 const lam=(o={})=>new T.MeshLambertMaterial({vertexColors:true,...o}),W=new T.Group();sc.add(W);const mats=[];
 const met=(k,m)=>{const o=new T.Mesh(k.fin(),m);o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;W.add(o);return o};
 met(plein,lam({side:T.DoubleSide,shadowSide:T.DoubleSide}));fac.forEach((k,i)=>{const m=lam({map:facade(i),emissiveMap:facade(i,true),emissive:0xffffff,emissiveIntensity:0});mats.push(m);met(k,m)});
 {const m=lam({map:boutique(),emissiveMap:boutique(true),emissive:0xffffff,emissiveIntensity:0});mats.push(m);met(bout,m)}
 // Sol : rues, passages piétons et trottoirs calculés point par point, donc toujours nets
 const g=new T.PlaneGeometry(2*B,2*B,136,136).rotateX(-Math.PI/2),p=g.attributes.position;for(let k=0;k<p.count;k++)p.setY(k,relief(p.getX(k),p.getZ(k)));g.computeVertexNormals();
 const d=new Uint8Array(N*N*4),TY={p:['#6fb84a'],T:['#7cc04e'],B:['#f2d998'],q:['#e3d3b8'],P:['#d9c6a4']};for(let j=0;j<N;j++)for(let i=0;i<N;i++){const c=new T.Color((TY[PLAN[j][i]]||['#c9bda8'])[0]).convertLinearToSRGB(),k=(j*N+i)*4;d[k]=c.r*255;d[k+1]=c.g*255;d[k+2]=c.b*255;d[k+3]=255}
 const bl=new T.DataTexture(d,N,N);bl.needsUpdate=true;const ms=new T.MeshLambertMaterial();
 ms.onBeforeCompile=s=>{Object.assign(s.uniforms,{bl:{value:bl},uPl:U.pluie,uN:U.nuit});s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');
  s.fragmentShader=`varying vec3 vW;uniform sampler2D bl;uniform float uPl,uN;
  float ha(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+vec2(1,1)),f.x),f.y);}
  float bd(float e,float x){float w=fwidth(x)+.01;return smoothstep(e-w,e+w,x);}\n`+s.fragmentShader.replace('#include <color_fragment>',`
  vec2 q=vW.xz+${M.toFixed(1)};vec2 a=abs(mod(q+30.,60.)-30.);float route=1.-bd(6.5,min(a.x,a.y));float bord=1.-bd(6.8,min(a.x,a.y));float trot=1.-bd(9.5,min(a.x,a.y));
  float n1=no(q*.35),n2=no(q*3.);vec3 lot=texture2D(bl,(floor(clamp(q/60.,0.,7.99))+.5)/8.).rgb;lot=pow(lot,vec3(2.2));lot*=.82+.3*n1+.12*n2;
  vec3 tr=vec3(.60,.54,.45)*(.9+.12*step(.06,fract(q.x*.5))*step(.06,fract(q.y*.5))+.08*n2);
  vec3 as=mix(vec3(.105,.11,.13),vec3(.15,.15,.165),n1)*(.92+.16*n2);
  float croise=step(max(a.x,a.y),9.4);float lx=a.x,lz=a.y;bool vx=a.x<a.y;float t=vx?q.y:q.x;float e=vx?lx:lz;float o=vx?lz:lx;
  float tir=(1.-bd(.13,e))*step(.45,fract(t/5.))*step(12.5,o);float ligne=(1.-bd(.09,abs(e-6.1)))*step(12.5,o);
  float ze=step(9.7,o)*step(o,12.3)*step(e,6.)*step(.5,fract(e/1.2+.25));
  as=mix(as,vec3(.85),clamp(max(tir,max(ligne*.8,ze)),0.,1.)*(.8+.2*n2));
  as*=mix(1.,.55,uPl);vec3 co=mix(lot,tr,trot);co=mix(co,vec3(.78,.74,.66),bord*(1.-route));co=mix(co,as,route);diffuseColor.rgb=co;`).replace('#include <emissivemap_fragment>',`
  vec2 lp=abs(mod(q-9.1+30.,60.)-30.);float fl=exp(-dot(lp,lp)*.012)*uN;totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.72,.38)*fl*1.5;
  if(uPl>.0){vec3 vd=normalize(vViewPosition);float fr=pow(1.-max(dot(vd,normal),0.),3.);totalEmissiveRadiance+=vec3(.35,.42,.5)*fr*uPl*(.4+.6*no(q*.8))*mix(1.,.4,uN);}`)};
 const s=new T.Mesh(g,ms);s.receiveShadow=true;W.add(s);
 // Arbres : feuillus, cyprès, palmiers
 const A3=[[],[],[]];for(const a of ARBRES)A3[a[4]].push(a);const kits=[new Kit().cyl(0,0,0,.24,.16,2.2,'#7a5233',6).boule(0,3.3,0,1.6,'#4f9e3a',8).boule(.8,2.7,.4,1.1,'#5fb046',7).boule(-.7,2.8,-.5,1.15,'#438c33',7).boule(.1,4.3,.1,1,'#74bf52',7),new Kit().cyl(0,0,0,.2,.2,1,'#7a5233',6).geo(new T.SphereGeometry(1,8,8),0,4,0,'#2f7040',0,0,0,[1,3.4,1]),new Kit().cyl(0,0,0,.24,.16,5.4,'#a87b4c',6)];
 for(let k=0;k<8;k++)kits[2].geo(new T.ConeGeometry(.42,3,4),Math.sin(k*.785)*1.35,5.35,Math.cos(k*.785)*1.35,k%2?'#4fa544':'#3f9038',k*.785,1.95,0,[1,1,.35]);
 const ma=lam();A3.forEach((L,k)=>{if(!L.length)return;const o=new T.InstancedMesh(kits[k].fin(),ma,L.length),m=new T.Matrix4(),e=new T.Euler(),q=new T.Quaternion();L.forEach((a,i)=>{o.setMatrixAt(i,m.compose(new T.Vector3(a[0],a[1]-.1,a[2]),q.setFromEuler(e.set(0,a[0]*7,0)),new T.Vector3(a[3],a[3]*(1+.1*Math.sin(a[2])),a[3])));if(!k)o.setColorAt(i,new T.Color().setHSL(.0,0,.86+.14*Math.sin(a[0]*3)))});o.castShadow=true;o.frustumCulled=false;W.add(o)});
 // Lampadaires et halos de nuit
 {const k=new Kit().cyl(0,0,0,.12,.08,5.4,'#33404a',6).boite(0,5.3,0,.5,.7,.5,'#fff0c0').cone(0,6,0,.5,.4,'#33404a',6),o=new T.InstancedMesh(k.fin(),ma,LAMPES.length),m=new T.Matrix4(),pts=[];LAMPES.forEach((l,i)=>{const y=relief(l[0],l[1]);o.setMatrixAt(i,m.makeTranslation(l[0],y,l[1]));pts.push(l[0],y+5.6,l[1])});o.frustumCulled=false;W.add(o);mats.lampes=o;
  const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(pts,3));const tx=toile(64,64,c=>{const q=c.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,225,160,1)');q.addColorStop(.25,'rgba(255,190,100,.45)');q.addColorStop(1,'rgba(255,160,60,0)');c.fillStyle=q;c.fillRect(0,0,64,64)});const pm=new T.PointsMaterial({map:tx,size:7,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0});const ph=new T.Points(h,pm);W.add(ph);mats.halo=pm;mats.haloO=ph}
 // Mer
 const me=new T.MeshLambertMaterial({color:'#2a9fc0'});me.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:U.t,uN:U.nuit});s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');s.fragmentShader='varying vec3 vW;uniform float uT,uN;\n'+s.fragmentShader.replace('#include <color_fragment>',`vec2 q=vW.xz;float w=sin(q.x*.21+uT*.9+sin(q.y*.13))+sin(q.y*.27-uT*.7+sin(q.x*.11+uT*.3));float ec=smoothstep(1.62,1.9,w);float ri=max(abs(q.x),abs(q.y))-${B.toFixed(1)};float mou=smoothstep(3.5,0.,abs(ri-2.-sin(uT+q.x*.1+q.y*.1)*1.2))*.7;
  diffuseColor.rgb=mix(diffuseColor.rgb*(.92+.08*w),vec3(.75,.93,.95),max(ec*.55,mou)*(1.-uN*.6));`)};
 const mer=new T.Mesh(new T.PlaneGeometry(3200,3200).rotateX(-Math.PI/2),me);W.add(mer);
 // Rive d'en face : collines et petites maisons
 {const k=new Kit(),h=Commun.alea(5);for(let i=0;i<44;i++){const a=i/44*6.283,D=780+h()*160,w=120+h()*120;k.geo(new T.SphereGeometry(1,10,6,0,7,0,1.57),Math.sin(a)*D,-4,Math.cos(a)*D,['#7fb58c','#8fbf8a','#6fa890'][i%3],h()*3,0,0,[w,38+h()*60,w*.7]);for(let q=0;q<5;q++){const b=a+(h()-.5)*.13;k.boite(Math.sin(b)*(D-w*.62),0,Math.cos(b)*(D-w*.62),9,8+h()*22,9,['#f6e3c5','#f4c4a3','#fff'][q%3],a)}}const o=new T.Mesh(k.fin(),lam());W.add(o)}
 // Vapur (ferry) et mouettes
 const vk=new Kit();vk.boite(0,-1,0,9,3.4,34,'#f6f6f2').boite(0,-1.2,0,9.3,1.4,34.4,'#1f3b57').boite(0,2.4,-1,7.6,2.8,25,'#fffdf4').boite(0,5.2,1,6.6,2.4,15,'#fffdf4').cyl(0,7.6,-2,1.3,1.3,4,'#e8a11c',10).cyl(0,10.6,-2,1.35,1.35,.8,'#1f3b57',10);for(let i=-5;i<=5;i++)vk.boite(0,3.2,i*2.1,7.8,1.1,1.3,'#3d6c86');const vapur=new T.Mesh(vk.fin(),ma);W.add(vapur);
 const mk=new Kit();mk.tri([0,0,.5],[1.3,.35,-.1],[0,0,-.4],K('#fff'));mk.tri([0,0,.5],[0,0,-.4],[-1.3,.35,-.1],K('#fff'));const mo=new T.InstancedMesh(mk.fin(),lam({side:T.DoubleSide}),24);mo.frustumCulled=false;W.add(mo);
 // Ciel
 const ci=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{h:{value:new T.Color()},b:{value:new T.Color()},so:{value:new T.Vector3()},cs:{value:new T.Color()},n:U.nuit,t:U.t,nu:{value:.5}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform vec3 h,b,so,cs;uniform float n,t,nu;float ha(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 v=normalize(d);float e=max(v.y,0.);vec3 c=mix(b,h,pow(e,.55));float s=max(dot(v,so),0.);c+=cs*(pow(s,900.)*1.6+pow(s,14.)*.28);
  vec2 q=v.xz/(v.y+.22)*2.2+t*.012;float f=no(q)*.5+no(q*2.1)*.3+no(q*4.3)*.2;f=smoothstep(1.-nu,1.25-nu*.6,f+.12)*smoothstep(.02,.25,v.y);c=mix(c,mix(vec3(1.),b,.25)*(1.-n*.8),f*.8);
  if(n>.5){vec2 k=floor(v.xz/(v.y+.4)*90.);c+=step(.995,ha(k))*smoothstep(.05,.3,v.y)*(1.-f)*.8;}gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`});
 const ciel=new T.Mesh(new T.SphereGeometry(1400,24,16),ci);ciel.frustumCulled=false;ciel.renderOrder=-1;W.add(ciel);
 const soleil=new T.DirectionalLight(0xffffff,3),hemi=new T.HemisphereLight(0xffffff,0x888888,1.6);soleil.castShadow=true;soleil.shadow.mapSize.set(1536,1536);Object.assign(soleil.shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:10,far:330});soleil.shadow.bias=-.0006;soleil.shadow.normalBias=.35;sc.add(soleil,soleil.target,hemi);sc.fog=new T.Fog(0xffffff,140,900);
 const TEMPS={ // haut, horizon, soleil (couleur, force, direction), ambiance, nuit, pluie, brouillard, nuages
  jour:['#2f8fe0','#c5ecf7','#fff3d6',3.3,[.42,.85,.36],2.2,0,0,[170,1000],.5],matin:['#5aa5e0','#ffe6c4','#ffdca8',3.2,[.62,.62,-.35],2.1,0,0,[150,900],.45],soir:['#5a5fb5','#ffb27a','#ff9e58',3.2,[-.7,.5,.38],1.9,.35,0,[140,850],.55],
  nuit:['#0a1336','#3a5590','#a9c2ff',1.1,[.4,.7,-.4],2.6,1,0,[110,700],.4],pluie:['#6b7f90','#aebcc4','#dfe8ee',1.35,[.3,.8,.3],1.75,.15,1,[70,430],.95],brume:['#a8b8c0','#dfe4e2','#fff4de',1.5,[.5,.6,.2],1.9,.1,0,[18,170],.8],orage:['#10182e','#3a4b68','#9fb4dd',.8,[.2,.8,.3],2.5,1,1,[60,380],.95]};
 const api={U,lampes:mats.lampes,meteo(nom){const t=TEMPS[nom];ci.uniforms.h.value.set(t[0]);ci.uniforms.b.value.set(t[1]);ci.uniforms.cs.value.set(t[2]);api.dir=new T.Vector3(...t[4]).normalize();ci.uniforms.so.value.copy(api.dir);ci.uniforms.nu.value=t[9];soleil.color.set(t[2]);soleil.intensity=t[3];hemi.intensity=t[5];hemi.color.set(t[1]).lerp(new T.Color('#fff'),t[6]>.9?0:.5);hemi.groundColor.set(t[6]>.9?'#3c4668':'#b49a7c');U.nuit.value=t[6];U.pluie.value=t[7];sc.fog.color.set(t[1]);sc.fog.near=t[8][0];sc.fog.far=t[8][1];for(const m of mats)m.emissiveIntensity=t[6]>.9?1:t[6]*.9;mats.halo.opacity=t[6]*.9;mats.haloO.visible=t[6]>.1;api.nuit=t[6];api.pluie=t[7]},
  suit(x,y,z){soleil.target.position.set(x,y,z);soleil.position.set(x+api.dir.x*160,y+api.dir.y*160,z+api.dir.z*160);ciel.position.set(x,0,z)},ombres(v){soleil.castShadow=v},
  anime(dt){U.t.value+=dt;const q=U.t.value;vapur.position.set(-330+((q*6)%760),Math.sin(q*.8)*.25,300);vapur.rotation.set(0,Math.PI/2,Math.sin(q*.6)*.02);const m=new T.Matrix4(),e=new T.Euler(),k=new T.Quaternion();for(let i=0;i<24;i++){const a=q*(.12+i%5*.02)+i*1.7,R0=30+i*9%70,x=(i%4-1.5)*110+Math.sin(a)*R0,z=(i%3-1)*130+Math.cos(a)*R0;mo.setMatrixAt(i,m.compose(new T.Vector3(x,46+i%6*4+Math.sin(q+i)*2,z),k.setFromEuler(e.set(0,a+1.57,-.3)),new T.Vector3(1,1+1.6*Math.sin(q*(5+i%3)+i),1)))}mo.instanceMatrix.needsUpdate=true}};
 return api;
}
// Plan de la ville pour la mini-carte (1 pixel = 1 mètre)
const carte=()=>{const c=document.createElement('canvas');c.width=c.height=2*M+28;const g=c.getContext('2d'),o=M+14;g.fillStyle='#e9dcc3';g.fillRect(0,0,c.width,c.height);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const t=PLAN[j][i];g.fillStyle=t=='p'||t=='T'?'#8cc96a':t=='B'?'#f4dc9a':'#cfc0a6';g.fillRect(14+i*P+TR,14+j*P+TR,P-2*TR,P-2*TR)}g.fillStyle='#8d7f6b';for(const b of OBST)if(b.x0!==undefined)g.fillRect(b.x0+o,b.z0+o,b.x1-b.x0,b.z1-b.z0);g.fillStyle='#5b5f6b';for(let k=0;k<=N;k++){g.fillRect(14+k*P-R,14-R,2*R,2*M+2*R);g.fillRect(14-R,14+k*P-R,2*M+2*R,2*R)}g.fillStyle='#ffcf24';for(const t of TREMPLINS)g.fillRect(t.x+o-4,t.z+o-4,8,8);for(const l of LIEUX){g.fillStyle=l.coul;g.beginPath();g.arc(l.x+o,l.z+o,13,0,7);g.fill();g.lineWidth=3;g.strokeStyle='#fff';g.stroke()}return c};
window.Monde={N,P,M,B,R,TR,LIEUX,PLAN,OBST,pres,sol,relief,TREMPLINS,PASSAGES,ARBRES,LAMPES,Kit,K,toile,construire,carte,lis};
}
