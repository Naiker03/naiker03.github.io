// Copie du jeu Apes Strong Together (arbres.js), avec moins d'espèces.
// Les arbres. Chaque espèce donne son dessin (près / loin) et ses appuis : tronc, branches et feuillages où le singe peut marcher.
{
const T=THREE,{alea,Forme,habille,mix}=Base, C=h=>new T.Color(h);

// Une seule image : à gauche un bouquet de feuilles, à droite une palme
const image=()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d'),r=alea(5);
  const feuille=(px,py,a,l,w,g)=>{x.save();x.translate(px,py);x.rotate(a);x.fillStyle=`rgb(${g},${g},${g*.94|0})`;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(l*.45,-w,l,0);x.quadraticCurveTo(l*.45,w,0,0);x.fill();x.strokeStyle=`rgba(${g*.72|0},${g*.75|0},${g*.65|0},.8)`;x.lineWidth=2;x.beginPath();x.moveTo(0,0);x.lineTo(l*.9,0);x.stroke();x.restore();};
  for(let k=0;k<95;k++){const a=r()*6.283,d=(1-k/95)*165;feuille(256+Math.cos(a)*d,256+Math.sin(a)*d,a+(r()-.5)*1.3,62+r()*26,17+r()*8,165+r()*90);}
  for(let k=0;k<44;k++){const y=506-k*11,l=Math.sin(Math.min(1,(k+5)/44)*3.0)*150+38;for(const s of[-1,1])feuille(768,y,s<0?-Math.PI+.55:-.55,l,8.5,175+r()*75);}
  x.fillStyle='#cfc9a0';x.fillRect(763,20,10,490);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;};
const ecorce=()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r=alea(9);x.fillStyle='#d8d8d8';x.fillRect(0,0,256,256);
  for(let k=0;k<420;k++){const g=130+r()*125|0;x.fillStyle=`rgba(${g},${g},${g},.5)`;x.fillRect(r()*256,r()*256,1.5+r()*5,18+r()*60);}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;return t;};

const matFeuille=habille(new T.MeshLambertMaterial({map:image(),vertexColors:true,alphaTest:.42,side:T.DoubleSide}),{feuille:true,vent:'transformed+=.075*vec3(sin(uT*1.9+position.y*2.+ip.x+position.x),sin(uT*2.3+position.x*2.+ip.z),cos(uT*1.7+position.z*2.+ip.x));'});
const matBois=habille(new T.MeshLambertMaterial({map:ecorce(),vertexColors:true,side:T.DoubleSide}));

const ico=new T.IcosahedronGeometry(1,2), ico1=new T.IcosahedronGeometry(1,1);
// Une boule de feuillage : un cœur sombre et des bouquets de feuilles tout autour
const touffe=(g,r,b,n,t,som,cla)=>{
  g.ajoute(n>40?ico:ico1,som.clone().multiplyScalar(.8),new T.Matrix4().compose(new T.Vector3(b.x,b.y,b.z),new T.Quaternion(),new T.Vector3(b.r*.8,b.ry*.78,b.r*.8)));
  const N=new T.Vector3(),A=new T.Vector3(),B=new T.Vector3(),Q=new T.Vector3(),c=new T.Color();
  for(let k=0;k<n;k++){
    const y=1-2*(k+.5)/n*.86, a=k*2.39996+r()*.6, q=Math.sqrt(Math.max(0,1-y*y)); N.set(Math.cos(a)*q,y,Math.sin(a)*q);
    const e=.84+r()*.16, px=b.x+N.x*b.r*e, py=b.y+N.y*b.ry*e, pz=b.z+N.z*b.r*e;
    Q.set(N.x+(r()-.5)*1.1,N.y+(r()-.5)*1.1+.25,N.z+(r()-.5)*1.1).normalize(); A.set(r()-.5,r()-.5,r()-.5).cross(Q).normalize(); B.copy(Q).cross(A);
    const s=t*(.75+r()*.5); c.copy(som).lerp(cla,Math.min(1,Math.max(0,y*.5+.5+(r()-.5)*.35)));
    N.y+=.35; N.normalize(); const i=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>g.pt(px+(A.x*u+B.x*v)*s,py+(A.y*u+B.y*v)*s,pz+(A.z*u+B.z*v)*s,N.x,N.y,N.z,(u+1)/4,(v+1)/2,c));
    g.i.push(i[0],i[1],i[2],i[0],i[2],i[3]);
  }};
const palme=(g,o,a,L,l,pente,c1,c2,seg=6)=>{ // bande courbée en gouttière
  const dx=Math.cos(a),dz=Math.sin(a),id=[],c=new T.Color(); let x=0,y=0,p=pente;
  for(let k=0;k<=seg;k++){const w=l*Math.sin(Math.min(1,.25+k/seg)*2.7+.1)+.05;c.copy(c1).lerp(c2,k/seg);
    id.push([-1,0,1].map(s=>g.pt(o[0]+dx*x-dz*w*s,o[1]+y-Math.abs(s)*w*.45,o[2]+dz*x+dx*w*s,dx*.2-dz*s*.4,.9,dz*.2+dx*s*.4,.75+s*.24,k/seg*.98+.01,c))); x+=Math.cos(p)*L/seg;y+=Math.sin(p)*L/seg;p-=1.75/seg;}
  for(let k=0;k<seg;k++)for(let s=0;s<2;s++)g.i.push(id[k][s],id[k][s+1],id[k+1][s],id[k+1][s],id[k][s+1],id[k+1][s+1]);};

const tronc=(H,R,r,racines)=>{const p=[],q=[];for(let k=0;k<=6;k++){const h=k/6;p.push([Math.sin(h*7+r()*2)*R*.16*h,-1+h*(H+1),Math.cos(h*6)*R*.16*h]);q.push(R*(1-.5*h)*(k==0?1.55:k==1&&racines?1.08:1));}return[p,q];};

// d : description de l'espèce -> deux dessins et les appuis
const espece=d=>{
  const br=d.br, bl=d.bl, dessin=pres=>{const r=alea(d.g),B=new Forme(),F=new Forme(),n=pres?(d.gros?14:9):5,b1=C(d.bois),b2=C(d.bois2);
    const [p,q]=tronc(d.H,d.R,r,d.racines); B.tube(p,q,n,b1,b2);
    if(d.racines)for(let k=0;k<d.racines;k++){const a=k/d.racines*6.283+.4,x=Math.cos(a),z=Math.sin(a),R=d.R;B.tube([[x*R*.4,R*3.2,z*R*.4],[x*R*1.15,R*1.2,z*R*1.15],[x*R*2.3,-.5,z*R*2.3]],[R*.2,R*.34,R*.22],pres?6:3,b2,b1);}
    for(const s of br){const mx=(s.a[0]+s.b[0])/2,mz=(s.a[2]+s.b[2])/2,my=(s.a[1]+s.b[1])/2;B.tube([s.a,[mx,my,mz],s.b],[s.r*1.35,s.r,s.r*.7],pres?7:3,b1,b2);}
    const S=C(d.som),L=C(d.cla); for(const b of bl)if(!b.cache)touffe(F,r,b,Math.round((pres?1:.42)*(b.n||26+b.r*b.r*9)),(pres?1:1.5)*(d.t||.62),S,L);
    if(d.palmes)for(let k=0;k<d.palmes;k++)palme(F,[0,d.H-.05,0],k*2.4,3.3+r()*.7,.62,.75-(k%4)*.33,S,L,pres?6:3);
    if(d.nues)for(const s of br)if(s.nue)touffe(F,r,{x:s.b[0],y:s.b[1]+.1,z:s.b[2],r:.55,ry:.4},pres?9:4,.42,S,L);
    return{bois:B.fin(),feuille:F.fin()};};
  // sommet atteint en grimpant : le feuillage au-dessus du tronc
  let haut=d.H; for(const b of bl){const k=1-(b.x*b.x+b.z*b.z)/(b.r*b.r);if(k>.2)haut=Math.max(haut,b.y+b.ry*.92*Math.sqrt(k));}
  return{pres:dessin(true),loin:dessin(false),br,bl,H:d.H,R:d.R,haut,lianes:d.lianes||[]};
};
const branche=(a,y,L,monte,r,R,nue)=>({a:[Math.cos(a)*R*.4,y,Math.sin(a)*R*.4],b:[Math.cos(a)*L,y+monte,Math.sin(a)*L],r,nue});
const bout=(s,r,ry,dy=.25)=>({x:s.b[0],y:s.b[1]+dy,z:s.b[2],r,ry});

const chene=(g,som,cla)=>{const r=alea(g),H=8+r()*1.2,br=[],bl=[],n=4,a0=r()*6;
  for(let k=0;k<n;k++){const s=branche(a0+k*6.283/n+(r()-.5)*.5,4.6+k*.55,3+r()*.7,.9+r()*.5,.15,.4);br.push(s);bl.push(bout(s,1.75+r()*.35,1.15));}
  br.push(branche(a0+.8,2.7,2.7,.35,.14,.4,true)); bl.push({x:0,y:H+.2,z:0,r:2.7,ry:1.75});
  return espece({g,H,R:.42,br,bl,bois:'#5b4029',bois2:'#7d5c3b',som,cla,nues:true});};
const kapok=(g,som,cla)=>{const r=alea(g),H=16,br=[],bl=[],a0=r()*6,lianes=[];
  for(let k=0;k<5;k++){const s=branche(a0+k*1.2566+(r()-.5)*.3,11+k*.7,5+r()*.9,1.3,.2,.7);br.push(s);bl.push(bout(s,2.35+r()*.4,1.15));if(k%2==0)lianes.push({s:br.length-1,k:.62,L:.55});}
  [[.6,3.6],[2.9,5.9],[5,8.2]].forEach(([a,y])=>br.push(branche(a0+a,y,3.7,.35,.18,.7,true))); bl.push({x:0,y:H+.4,z:0,r:3.7,ry:1.6});
  return espece({g,H,R:.72,br,bl,bois:'#77705f',bois2:'#9a8f78',som,cla,racines:5,nues:true,lianes,t:.72});};
const palmier=g=>espece({g,H:8.6,R:.27,br:[],bl:[{x:0,y:8.3,z:0,r:1.9,ry:.75,cache:true}],bois:'#8a6c48',bois2:'#a88a60',som:'#2f7a2c',cla:'#9fd04a',palmes:15});
const geant=()=>{const r=alea(77),br=[],bl=[],H=40,lianes=[];
  for(let k=0;k<17;k++){const y=4.6+k*2.05,s=branche(k*1.3,y,7.4-k*.09,.8,.34,2.3,k<3);br.push(s);if(k>=3)bl.push({...bout(s,k%2?2.5:2.1,1.15,.2),n:75});if(k>5&&k%4==2)lianes.push({s:k,k:.6,L:.3});}
  for(let k=0;k<6;k++){const a=k*1.047;bl.push({x:Math.cos(a)*5,y:H-1+(k%2)*.8,z:Math.sin(a)*5,r:4,ry:2,n:170});} bl.push({x:0,y:H+1.2,z:0,r:5,ry:2.6,n:230});
  return espece({g:77,H,R:2.3,br,bl,bois:'#5d5646',bois2:'#8b8068',som:'#1c5a2b',cla:'#8fc93f',racines:7,gros:true,nues:true,lianes,t:.85});};

const E=[chene(11,'#1f5c24','#8ccb3c'),chene(23,'#2b6420','#b5cf3e'),palmier(7)]; // seulement les trois espèces montrées ici
window.Arbres={E,matFeuille,matBois,palme,touffe,C};
}
