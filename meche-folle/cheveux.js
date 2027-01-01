// Les cheveux : une centaine de mèches, chacune une petite chaîne de points qui tombe, se coupe, se peint et s'attache.
const CX=200,CY=245,RX=84,RY=92,PINS=4,NMAX=18,SEG=17;
const melange=(a,b,t)=>a+(b-a)*t,borne=(v,a,b)=>v<a?a:v>b?b:v;
const TEINTES=new Map();
// Une couleur (nombre 0xRRVVBB) éclaircie (f>1) ou foncée (f<1), gardée en mémoire
function teinte(c,f=1){const b=Math.round(f*40),k=c*128+b;let r=TEINTES.get(k);if(r)return r;const g=b/40,q=v=>Math.round(g<=1?v*g:v+(255-v)*(g-1));
  r=`rgb(${q(c>>16)},${q(c>>8&255)},${q(c&255)})`;if(TEINTES.size>6000)TEINTES.clear();TEINTES.set(k,r);return r}
const hsl=(h,s,l)=>{const f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1))))};return f(0)<<16|f(8)<<8|f(4)};

class Tete{
  constructor(client,opt={}){
    this.client=client;this.style='libre';this.accessoires=[];this.debris=[];this.vent=0;this.t=0;
    let g=opt.graine||7;const h=()=>(g=(g*16807)%2147483647)/2147483647;this.hasard=h;
    this.meches=[];const sale=opt.sale?1:0;
    const ajoute=(type,cote,u,w,n)=>{const m={type,cote,u,w,len:n,ph:h()*6.28,sh:.93+h()*.17,j:h()*2-1,curl:client.boucle||0,mess:sale*(.55+h()*.45),mousse:0,eau:0,sale,
      x:[],y:[],px:[],py:[],c:Array(NMAX).fill(client.cheveux),np:type=='fr'?2:PINS,max:type=='fr'?5.4:NMAX};
      for(let k=0;k<NMAX;k++){const p=this.pin(m,Math.min(k,m.np-1));m.x[k]=m.px[k]=p[0];m.y[k]=m.py[k]=p[1]+Math.max(0,k-m.np+1)*(type=='fr'?11:SEG)}this.meches.push(m)};
    const L=client.longueur+PINS;
    for(let i=0;i<40;i++)ajoute('ar',i/39<.5?-1:1,(i*17%40)/39*2-1,17,L+1+h()*1.6);
    // de l'extérieur vers le visage, un côté puis l'autre
    for(let i=0;i<25;i++)for(const s of[-1,1])ajoute('av',s,1-i/24,13.5,L+h()*1.6);
    if(client.frange)for(let i=0;i<13;i++)ajoute('fr',0,(i*5%13)/12*2-1,14,4.5+h()*.5);
    this.chaines=[-1,1].map(s=>({s,x:Array(NMAX).fill(CX+s*84),y:Array.from({length:NMAX},(_,i)=>CY+46+i*SEG),px:Array(NMAX).fill(CX+s*84),py:Array.from({length:NMAX},(_,i)=>CY+46+i*SEG)}));
    this.taches=[];if(sale){const av=this.meches.filter(m=>m.type=='av');for(let i=0;i<8;i++)this.taches.push({m:av[Math.floor(h()*av.length)],k:1+Math.floor(h()*6),f:i%2,a:h()*6})}
    for(let i=0;i<(opt.pas??90);i++)this.pas();
  }
  ancre(m){const s=m.cote||(m.u<0?-1:1);return{couettes:[CX+s*97,CY-4],tresses:[CX+s*86,CY+50],queue:[CX,CY-RY-16],chignons:[CX+s*58,CY-RY-8]}[this.style]}
  // Où se trouvent les premiers points d'une mèche, collés au crâne, selon la coiffure
  pin(m,k){const s=this.style;
    if(m.type=='fr')return[CX+m.u*(42+k*9),CY-RY*.72+k*13+Math.abs(m.u)*(6+k*4)];
    const A=s=='libre'?null:this.ancre(m),t=k/3;
    if(m.type=='ar'){if(!A)return[CX+m.u*melange(62,RX+4,t),CY-62+k*27];return[melange(CX+m.u*62,A[0],t),melange(CY-30,A[1],t)]}
    if(!A||s=='couettes'||s=='tresses'){if(A&&k==3)return A;const f=(A?k*.52:k/3*1.5),rx=(RX+4)*melange(.76,1.05,m.u),ry=(RY+7)*melange(.6,1.05,m.u);
      return[CX+m.cote*(rx*Math.sin(f)+1),CY-ry*Math.cos(f)]}
    const a=m.cote*(.05+1.5*(1-m.u)),hx=CX+(RX-7)*Math.sin(a),hy=CY-RY*.6*Math.cos(a);
    return[melange(hx,A[0]+m.j*5,t)+Math.sin(a)*Math.sin(Math.PI*t)*(s=='queue'?36:26),melange(hy,A[1]+4,t)-Math.sin(Math.PI*t)*8]}
  coiffer(s){this.style=s;for(const c of this.chaines)for(let k=0;k<NMAX;k++){c.x[k]=c.px[k]=CX+c.s*86;c.y[k]=c.py[k]=CY+50+k*SEG*.8}
    // les longueurs repartent bien droites, sans s'emmêler
    for(const m of this.meches)if(m.type!='fr'){const p=this.pin(m,3),c=s=='queue'?1:m.cote||(m.u<0?-1:1);for(let k=m.np;k<NMAX;k++){const q=k-m.np;m.x[k]=m.px[k]=p[0]+(s=='libre'?0:c*(16+Math.min(q,3)*(s=='queue'?24:7)))+m.j*10;m.y[k]=m.py[k]=p[1]+q*SEG*(s=='queue'?.9:1)-(s=='queue'&&q<3?14:0)}}}
  pas(){this.t++;const S=this.style,T=this.t;
    if(S=='tresses')for(const c of this.chaines){c.x[0]=CX+c.s*86;c.y[0]=CY+50;for(let k=1;k<NMAX;k++){const vx=(c.x[k]-c.px[k])*.93,vy=(c.y[k]-c.py[k])*.93;c.px[k]=c.x[k];c.py[k]=c.y[k];c.x[k]+=vx+this.vent*.25+Math.sin(T*.02+k*.3)*.02;c.y[k]+=vy+.6;
      const dx=c.x[k]-c.x[k-1],dy=c.y[k]-c.y[k-1],d=Math.hypot(dx,dy)||1,l=SEG*.82;c.x[k]=c.x[k-1]+dx/d*l;c.y[k]=c.y[k-1]+dy/d*l}}
    for(const m of this.meches){const fr=m.type=='fr',np=m.np,n=Math.min(NMAX,Math.ceil(m.len)+1),boucle=m.curl*(1-m.eau*.6),seg=(fr?11.5:SEG)*(1-.27*Math.min(1,boucle)),cote=m.cote||(m.u<0?-1:1);
      for(let k=0;k<np;k++){const p=this.pin(m,k);m.x[k]=m.px[k]=melange(m.x[k],p[0],.16);m.y[k]=m.py[k]=melange(m.y[k],p[1],.16)}
      const A=!fr&&S!='libre'?this.ancre(m):null;
      for(let k=np;k<n;k++){
        if(A&&S=='chignons'){const r=(5+21*Math.abs(m.j))*borne(Math.sqrt((m.len-3)/7),.55,1.3),a=m.ph+k*.75;m.x[k]=m.px[k]=melange(m.x[k],A[0]+Math.cos(a)*r,.2);m.y[k]=m.py[k]=melange(m.y[k],A[1]-10+Math.sin(a)*r*.9,.2);continue}
        if(A&&S=='tresses'){const c=this.chaines[cote<0?0:1];m.x[k]=m.px[k]=melange(m.x[k],c.x[k-3]+m.j*7,.3);m.y[k]=m.py[k]=melange(m.y[k],c.y[k-3],.3);continue}
        const vx=(m.x[k]-m.px[k])*.9,vy=(m.y[k]-m.py[k])*.9;m.px[k]=m.x[k];m.py[k]=m.y[k];
        let fx=this.vent*(.5+.5*Math.sin(T*.11+m.ph+k*.4))+Math.sin(T*.018+m.ph+k*.2)*.02,fy=.62;const q=k-np;
        if(fr)fx+=m.u*.12;
        else if(S=='couettes'){fx+=cote*(q<2?.75:.05)+m.j*.14;if(q<1)fy-=.6}
        else if(S=='queue'){fx+=(q<4?.85:.06)+m.j*.2;if(q<2)fy-=1.3}
        else fx+=cote*(q<2?.12:0)+(m.type=='ar'?m.u*.03:0)+boucle*(cote*.07+m.j*.1);
        m.x[k]+=vx+fx;m.y[k]+=vy+fy;
        const dx=m.x[k]-m.x[k-1],dy=m.y[k]-m.y[k-1],d=Math.hypot(dx,dy);if(d<.5){m.x[k]=m.x[k-1];m.y[k]=m.y[k-1]+seg}else{m.x[k]=m.x[k-1]+dx/d*seg;m.y[k]=m.y[k-1]+dy/d*seg}
        // les mèches de devant contournent le visage
        if(m.type=='av'||S=='queue'&&!fr){const ex=S=='queue'?RX+4:RX-14+m.u*12,ey=S=='queue'?RY+6:88,c=S=='queue'?1:cote,yy=(m.y[k]-CY-6)/ey;if(Math.abs(yy)<1){const b=ex*Math.sqrt(1-yy*yy);if((m.x[k]-CX)*c<b)m.x[k]=melange(m.x[k],CX+c*b,.5)}}
      }
      for(let k=n;k<NMAX;k++){m.x[k]=m.px[k]=m.x[n-1];m.y[k]=m.py[k]=m.y[n-1]}
    }
    this.vent*=.93;
    for(const d of this.debris){d.vy+=.32;d.y+=d.vy;d.x+=d.vx;d.a+=d.va;d.vx*=.99}
    this.debris=this.debris.filter(d=>d.y<700).slice(-90)}
  // Appelle f(mèche, premier point touché, force) pour les mèches sous le doigt
  sous(x,y,r,f){for(const m of this.meches)for(let k=0;k<Math.min(NMAX,Math.ceil(m.len));k++){const d=Math.hypot(m.x[k]-x,m.y[k]-y);if(d<r){f(m,k,1-d/r);break}}}
  couper(x,y,r=15){let nb=0;for(const m of this.meches)for(let k=m.np;k<m.len-.3;k++){const mx=(m.x[k]+m.x[k-1])/2,my=(m.y[k]+m.y[k-1])/2;
      if(Math.min(Math.hypot(m.x[k]-x,m.y[k]-y),Math.hypot(mx-x,my-y))<r){const but=Math.max(m.np+.7,k+.2);if(m.len-but<.25)break;
        const P=[];for(let i=Math.floor(but);i<Math.min(NMAX,m.len);i++)P.push([m.x[i]-m.x[k],m.y[i]-m.y[k]]);
        if(P.length&&(m.type!='ar'||m.j>-.2))this.debris.push({x:m.x[k],y:m.y[k],P,vx:m.j*1.4,vy:-1.5,a:0,va:m.j*.05,w:m.w*.5,c:m.c[Math.min(k,NMAX-1)],sh:m.sh});
        this.taches=this.taches.filter(t=>t.m!=m||t.k<but);m.len=but;nb++;break}}
    return nb}
  pousser(x,y,r){let nb=0;this.sous(x,y,r,m=>{if(m.len<m.max){const a=Math.ceil(m.len);m.len=Math.min(m.max,m.len+.11);for(let k=a;k<Math.ceil(m.len);k++)m.c[k]=m.c[k-1];nb++}});return nb}
  peindre(x,y,r,couleur){let nb=0;for(const m of this.meches)for(let k=0;k<Math.min(NMAX,m.len+1);k++)if(Math.hypot(m.x[k]-x,m.y[k]-y)<r){const c=typeof couleur=='function'?couleur(m,k,this.client):couleur;if(m.c[k]!=c){m.c[k]=c;nb++}}return nb}
  // --- état, pour les souhaits
  part(f,g=m=>m.type=='av'){const L=this.meches.filter(g);return L.filter(f).length/L.length}
  boucles(){const L=this.meches.filter(m=>m.type=='av');return L.reduce((s,m)=>s+m.curl,0)/L.length}
  couleurPart(c){let a=0,b=0;for(const m of this.meches)if(m.type=='av')for(let k=1;k<m.len;k++){b++;if(c=='arc'?m.arc&&m.arc[k]==m.c[k]:m.c[k]==c)a++}return a/b}
  propre(){return!this.taches.length&&this.part(m=>m.mousse>.1)<.06&&this.part(m=>m.eau>.3)<.15}
  photo(){return JSON.stringify({s:this.style,a:this.accessoires,m:this.meches.map(m=>[m.len,m.c,m.curl,m.mess,m.mousse,m.eau,m.sale,m.arc||0]),t:this.taches.map(t=>[this.meches.indexOf(t.m),t.k,t.f,t.a])})}
  remettre(j){const d=JSON.parse(j);if(d.s!=this.style)this.coiffer(d.s);this.accessoires=d.a;d.m.forEach((v,i)=>{const m=this.meches[i];[m.len,m.c,m.curl,m.mess,m.mousse,m.eau,m.sale]=v;m.arc=v[7]||null});this.taches=d.t.map(([i,k,f,a])=>({m:this.meches[i],k,f,a}))}

  // --- dessin
  bande(g,m,k0,k1){const fin=Math.min(k1,m.len-1);if(fin-k0<.15)return;const boucle=m.curl*(1-m.eau*.55),n=boucle>.05||m.mess>.3?3:1,P=[],rond=(L,i,f)=>{const a=L[Math.max(0,i-1)],b=L[i],c=L[i+1],d=L[Math.min(NMAX-1,i+2)];return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f)},W=m.w*(1-m.eau*.22),tot=m.len-1;
    const pt=s=>{const i=Math.min(NMAX-2,Math.floor(s)),f=s-i,ax=m.x[i],ay=m.y[i],bx=m.x[i+1],by=m.y[i+1];let nx=-(by-ay),ny=bx-ax;const d=Math.hypot(nx,ny)||1;nx/=d;ny/=d;const libre=borne((s-m.np+2)/3,0,1),
      o=boucle*libre*7.5*Math.sin(s*2.1+m.ph)+m.mess*Math.sin(s*3.7+m.ph*3)*(1+libre*6),t=s/tot;
      P.push([(i<3?rond(m.x,i,f):ax+(bx-ax)*f)+nx*o,(i<3?rond(m.y,i,f):ay+(by-ay)*f)+ny*o,W*(s<1?.62+.38*s:1)*(t<.5?1:1-((t-.5)/.5)**2*.86)/2,m.c[Math.min(NMAX-1,Math.round(s))]])};
    for(let s=k0;s<fin-.05;s=Math.round((s+1/(s<3&&m.np>2?3:n))*3)/3)pt(s);pt(fin);
    const N=P.length;for(let i=0;i<N;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(N-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,p=P[i];p[4]=-dy/d*p[2];p[5]=dx/d*p[2]}
    const f=m.sh*(1-m.eau*.22)*(m.sale?.88:1);let i=0;
    while(i<N-1){let e=i+1;while(e<N-1&&P[e][3]==P[i][3])e++;const c=P[i][3];
      g.beginPath();g.moveTo(P[i][0]+P[i][4],P[i][1]+P[i][5]);
      for(let j=i+1;j<e;j++){const p=P[j],q=P[j+1];g.quadraticCurveTo(p[0]+p[4],p[1]+p[5],(p[0]+p[4]+q[0]+q[4])/2,(p[1]+p[5]+q[1]+q[5])/2)}
      g.lineTo(P[e][0]+P[e][4],P[e][1]+P[e][5]);g.lineTo(P[e][0]-P[e][4],P[e][1]-P[e][5]);
      for(let j=e-1;j>i;j--){const p=P[j],q=P[j-1];g.quadraticCurveTo(p[0]-p[4],p[1]-p[5],(p[0]-p[4]+q[0]-q[4])/2,(p[1]-p[5]+q[1]-q[5])/2)}
      g.lineTo(P[i][0]-P[i][4],P[i][1]-P[i][5]);g.closePath();g.fillStyle=teinte(c,m.type=='ar'?f*.86:f);g.fill();g.strokeStyle=teinte(c,f*.72);g.lineWidth=.9;g.stroke();i=e}
    if(N>3&&m.type!='ar'){// un filet de lumière
      g.beginPath();const a=Math.floor(N*.12),b=Math.max(a+1,Math.floor(N*.5));g.moveTo(P[a][0]+P[a][4]*.3,P[a][1]+P[a][5]*.3);for(let j=a+1;j<=b;j++)g.lineTo(P[j][0]+P[j][4]*.3,P[j][1]+P[j][5]*.3);
      g.strokeStyle=teinte(P[a][3],1.3);g.globalAlpha=.32;g.lineWidth=W*.17;g.stroke();g.globalAlpha=1}}
  arriere(g){g.lineCap=g.lineJoin='round';const S=this.style;
    for(const m of this.meches)if(m.type=='ar')this.bande(g,m,0,S=='tresses'||S=='chignons'?3:99);
    if(S=='queue')for(const m of this.meches)if(m.type=='av')this.bande(g,m,3,99);this.mousser(g,true)}
  mousser(g,ar){for(const m of this.meches)if(m.mousse>.05&&(m.type=='ar')==ar)for(let k=ar?4:0;k<m.len-.5;k++){const h=Math.abs(Math.sin(k*12.9+m.ph*7.3));if(h<.45)continue;const f=(h*17)%1,i=Math.min(k+1,NMAX-1),r=(5+9*((h*31)%1))*m.mousse,x=melange(m.x[k],m.x[i],f)+m.j*6,y=melange(m.y[k],m.y[i],f)+Math.sin(m.ph*5+k)*5;g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='#fff';g.fill();g.strokeStyle='#bfe3f2';g.lineWidth=1.2;g.stroke()}}
  calotte(g){let r=0,v=0,b=0,n=0;for(const m of this.meches)if(m.type=='av'){r+=m.c[1]>>16;v+=m.c[1]>>8&255;b+=m.c[1]&255;n++}
    const haut=this.style=='queue'||this.style=='chignons';
    g.beginPath();g.ellipse(CX,CY,RX+4,RY+6,0,Math.PI*(haut?1.02:.97),Math.PI*(haut?1.98:2.03));g.ellipse(CX,CY,RX-6,RY*.6,0,Math.PI*2,Math.PI,true);g.closePath();g.fillStyle=teinte(Math.round(r/n)<<16|Math.round(v/n)<<8|Math.round(b/n),.76);g.fill()}
  avant(g){g.lineCap=g.lineJoin='round';const S=this.style;this.calotte(g);
    for(const m of this.meches)if(m.type=='av')this.bande(g,m,0,S=='tresses'||S=='queue'||S=='chignons'?3:99);
    if(S=='chignons')for(const m of this.meches)if(m.type=='av')this.bande(g,m,3,99);
    if(S=='tresses')for(const c of this.chaines)this.tresse(g,c);
    for(const m of this.meches)if(m.type=='fr')this.bande(g,m,0,99);
    if(S!='libre'&&S!='chignons')for(const s of S=='queue'?[1]:[-1,1]){const A=this.ancre({cote:s});g.save();g.translate(A[0],A[1]);g.rotate(S=='couettes'?0:S=='queue'?Math.PI/2:Math.PI/2);g.fillStyle='#ffd23f';g.strokeStyle='#c98a00';g.lineWidth=1.5;g.beginPath();g.roundRect(-6,-14,12,28,6);g.fill();g.stroke();g.restore()}
    for(const t of this.taches){const k=Math.min(t.k,Math.floor(t.m.len)-1);if(k<0)continue;g.save();g.translate(t.m.x[k],t.m.y[k]);g.rotate(t.a);
      if(t.f){g.fillStyle='#7da33a';g.strokeStyle='#4f6d1f';g.lineWidth=1.4;g.beginPath();g.moveTo(-12,0);g.quadraticCurveTo(0,-11,12,0);g.quadraticCurveTo(0,11,-12,0);g.fill();g.stroke();g.beginPath();g.moveTo(-12,0);g.lineTo(9,0);g.stroke()}
      else{g.fillStyle='#8a5a36';g.beginPath();g.arc(0,0,8,0,7);g.arc(9,3,4.5,0,7);g.arc(-7,-6,4,0,7);g.fill();g.fillStyle='#a87449';g.beginPath();g.arc(-2,-3,2.6,0,7);g.fill()}g.restore()}
    this.mousser(g,false);
    for(const m of this.meches)if(m.eau>.5&&m.type=='av'&&m.j>.3){const k=Math.floor(m.len)-1,d=(this.t*.7+m.ph*20)%40;g.fillStyle='rgba(120,200,240,.8)';g.beginPath();g.arc(m.x[k],m.y[k]+d,2.4,0,7);g.fill()}
    this.dessinerDebris(g)}
  tresse(g,c){const L=this.meches.filter(m=>m.type=='av'&&m.cote==c.s),n=Math.max(1,L.reduce((s,m)=>s+m.len,0)/L.length-3.6);
    const at=s=>{const i=Math.min(NMAX-2,Math.floor(s)),f=s-i;return[melange(c.x[i],c.x[i+1],f),melange(c.y[i],c.y[i+1],f),Math.atan2(c.y[i+1]-c.y[i],c.x[i+1]-c.x[i])]};
    const nb=Math.max(1,Math.round(n*1.15));
    for(let i=nb;i>=0;i--){const s=i/1.15,p=at(s),w=17*(1-.4*i/16),k=borne(Math.round(s)+3,0,NMAX-1),fin=i==nb;
      for(const q of fin?[-.35,.35,0]:[i%2?1:-1,i%2?-1:1]){const m=L[(i*5+(q>0?3:0))%L.length],f=m.sh*(q==0?1.03:.98);g.save();g.translate(p[0],p[1]);g.rotate(p[2]+(fin?q*.7:0));g.translate(0,fin?0:q*w*.42);if(!fin)g.rotate(-q*.62);
        g.beginPath();if(fin){g.moveTo(-6,-7);g.quadraticCurveTo(14,-9,28,0);g.quadraticCurveTo(14,9,-6,7)}else g.ellipse(0,0,14,w*.52,0,0,7);g.closePath();g.fillStyle=teinte(m.c[k],f);g.fill();g.strokeStyle=teinte(m.c[k],f*.68);g.lineWidth=1.2;g.stroke();
        if(!fin){g.beginPath();g.moveTo(-7,-2);g.quadraticCurveTo(0,-5,7,-2);g.strokeStyle=teinte(m.c[k],1.3);g.globalAlpha=.5;g.stroke()}g.restore()}
      if(fin){g.save();g.translate(p[0],p[1]);g.rotate(p[2]);g.fillStyle='#ffd23f';g.strokeStyle='#c98a00';g.lineWidth=1.4;g.beginPath();g.roundRect(-7,-9,9,18,4);g.fill();g.stroke();g.restore()}}}
  dessinerDebris(g){g.lineCap=g.lineJoin='round';for(const d of this.debris){g.save();g.translate(d.x,d.y);g.rotate(d.a);g.beginPath();g.moveTo(d.P[0][0],d.P[0][1]);for(const p of d.P)g.lineTo(p[0],p[1]+.1);g.strokeStyle=teinte(d.c,d.sh*.75);g.lineWidth=d.w+1.6;g.stroke();g.strokeStyle=teinte(d.c,d.sh);g.lineWidth=d.w;g.stroke();g.restore()}}
}
