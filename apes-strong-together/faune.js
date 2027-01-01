// Animaux : papillons, oiseaux, toucans, capybaras, lucioles.
{
const T=THREE,{alea,Forme,habille}=Base,W=Monde,C=h=>new T.Color(h);
const creer=scene=>{
  const r=alea(404),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(0,0,0,'YXZ'),P=new T.Vector3(),S=new T.Vector3();
  const aile=(pts,c)=>{const g=new Forme();for(const s of[-1,1]){const i=pts.map(([x,z])=>g.pt(x*s,0,z,0,1,0,0,0,c));for(let k=1;k<i.length-1;k++)g.i.push(i[0],i[k],i[k+1]);}return g;};
  const nuee=(g,n,vent)=>{const m=new T.InstancedMesh(g.fin(),habille(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),{vent}),n);m.frustumCulled=false;scene.add(m);return m;};
  const papG=aile([[0,.05],[.1,.13],[.15,.05],[.08,-.01],[.11,-.1],[.03,-.09],[0,-.05]],C('#ffffff')),pap=nuee(papG,26,'transformed.y+=abs(position.x)*sin(uT*15.+float(gl_InstanceID)*2.)*1.1;'),tons=['#ffb52e','#58b7ff','#ff6b8f','#fff3a0','#b086ff'].map(C),PA=[...Array(26)].map((_,k)=>{pap.setColorAt(k,tons[k%5]);return{x:1e5,z:0,h:0,f:r()*9};});
  const oiG=aile([[0,.14],[.35,.1],[.85,-.12],[.32,-.06],[0,-.08]],C('#ffffff'));oiG.ajoute(new T.SphereGeometry(1,8,6),C('#ffffff'),new T.Matrix4().makeScale(.08,.07,.28));const ois=nuee(oiG,27,'transformed.y+=abs(position.x)*sin(uT*7.+float(gl_InstanceID)*1.7)*.55;'),OC=['#ff5a3c','#2f9fe0','#fff6e0'].map(C);for(let k=0;k<27;k++)ois.setColorAt(k,OC[k/9|0]);
  const mat=c=>new T.MeshLambertMaterial({color:c}),sph=new T.SphereGeometry(1,12,9),b=(g,m,x,y,z,a,c,d)=>{const o=new T.Mesh(sph,m);o.position.set(x,y,z);o.scale.set(a,c,d);o.castShadow=true;g.add(o);return o;};
  // Toucans perchés, qui s'envolent quand on approche
  const mn=mat('#1b1c22'),mb=mat('#fff4d8'),mo=mat('#ff9420'),mr=mat('#d6312b'),TO=[],libres=W.arbres.filter(o=>o.e<4&&Math.hypot(o.x,o.z)<300);
  for(let k=0;k<44;k++){const o=W.appuis(libres[r()*libres.length|0]),p=o.per[0],g=new T.Group();b(g,mn,0,.2,0,.12,.17,.15);b(g,mb,0,.28,.085,.085,.1,.08);b(g,mn,0,.4,.03,.09,.09,.1);b(g,mo,0,.39,.2,.035,.055,.14);b(g,mr,0,.05,-.13,.06,.03,.12);const y=mat('#38b6e8');b(g,y,.075,.42,.07,.02,.03,.03);b(g,y,-.075,.42,.07,.02,.03,.03);const a=[-1,1].map(s=>{const w=new T.Group();w.position.set(s*.1,.27,0);b(w,mn,s*.16,-.02,-.02,.18,.02,.1);g.add(w);return w;});
    const t={g,a,x:p.x+(r()-.5),y:p.y,z:p.z+(r()-.5),f:0,r:r()*6};g.rotation.y=t.r;g.scale.setScalar(1.25);g.visible=false;scene.add(g);TO.push(t);}
  // Capybaras au bord de l'eau
  const mc=mat('#a06a3c'),mf=mat('#5e3a20'),CA=[];for(let k=0;k<9;k++){let x,z,n=0;do{x=k<6?-125+(r()-.5)*130:W.riviere(z=(r()-.5)*400)+(r()<.5?-14:14);if(k<6)z=95+(r()-.5)*130;}while((W.sol(x,z)<.7||W.sol(x,z)>2.2)&&n++<400);
    const g=new T.Group();b(g,mc,0,.5,0,.29,.29,.5);b(g,mc,0,.72,.52,.17,.18,.27);b(g,mf,0,.7,.75,.12,.12,.07);for(const s of[-1,1]){b(g,mf,s*.12,.89,.4,.045,.055,.03);b(g,mn,s*.145,.79,.58,.025,.02,.03);}const p=[[-.15,.3],[.15,.3],[-.15,-.3],[.15,-.3]].map(([x,z])=>b(g,mf,x,.16,z,.07,.18,.08));const s=k%3?.95:.55;g.scale.setScalar(s);scene.add(g);CA.push({g,p,x,z,a:r()*6,b:0,m:false,f:r()*5});}
  // Lucioles
  const lp=new Float32Array(270),LG=new T.BufferGeometry();LG.setAttribute('position',new T.BufferAttribute(lp,3));const LM=new T.PointsMaterial({color:'#e9ff7a',size:.13,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}),L=new T.Points(LG,LM);L.frustumCulled=false;scene.add(L);const LU=[...Array(90)].map(()=>[r()*50-25,r()*5+.5,r()*50-25,r()*9]);
  const place=(m,k,x,y,z,a,i,s)=>m.setMatrixAt(k,M.compose(P.set(x,y,z),Q.setFromEuler(E.set(i,a,0)),S.setScalar(s)));
  return (dt,t,p,nuit)=>{
    PA.forEach((o,k)=>{if(Math.hypot(o.x-p.x,o.z-p.z)>34){const a=Math.random()*6.28,d=8+Math.random()*22;o.x=p.x+Math.cos(a)*d;o.z=p.z+Math.sin(a)*d;o.h=Math.max(.3,W.sol(o.x,o.z))+.7+Math.random()*1.6;}
      const u=t*.5+o.f*7,x=o.x+Math.sin(u)*2+Math.sin(u*2.7)*.6,z=o.z+Math.cos(u*.8)*2,y=o.h+Math.sin(u*3.1)*.35;place(pap,k,x,y,z,Math.atan2(x-(o.px??x-1),z-(o.pz??z)),-.3,nuit>.6?0:1.3);o.px=x;o.pz=z;});pap.instanceMatrix.needsUpdate=true;
    for(let k=0;k<27;k++){const n=k/9|0,i=k%9,s=n%2?-1:1,a=s*(t*.055*(1+n*.12)+n*2.1)-s*(Math.ceil(i/2)*.022),R=95+n*62+(i%2?1:-1)*Math.ceil(i/2)*2.1;place(ois,k,Math.cos(a)*R,34+n*7+Math.sin(t*.7+k)*.8,Math.sin(a)*R,s>0?-a:Math.PI-a,0,nuit>.7?0:1.35);}ois.instanceMatrix.needsUpdate=true;
    const foret=!W.carteId; // toucans et capybaras vivent dans la grande forêt
    for(const o of TO){if(!foret){o.g.visible=false;continue;}const d=Math.hypot(o.x-p.x,o.z-p.z,o.y-p.y),g=o.g;if(o.f){o.f+=dt;const k=o.f;g.position.set(o.x+Math.sin(o.r)*k*7,o.y+k*3.4,o.z+Math.cos(o.r)*k*7);g.rotation.y=o.r;o.a.forEach((w,i)=>w.rotation.z=(i?1:-1)*Math.sin(t*19)*.95);g.visible=k<9;if(k>9&&d>45){o.f=0;}}
      else{g.visible=d<95;if(!g.visible)continue;g.position.set(o.x,o.y+Math.abs(Math.sin(t*3+o.r))*.03,o.z);g.rotation.y=o.r+Math.sin(t*.6+o.r)*.7;o.a.forEach((w,i)=>w.rotation.z=(i?-1:1)*1.25);if(d<6.5){o.f=.01;o.r=Math.atan2(o.x-p.x,o.z-p.z);Sons.toucan();}}}
    for(const o of CA){if(!foret){o.g.visible=false;continue;}const d=Math.hypot(o.x-p.x,o.z-p.z);o.g.visible=d<150;if(d>150)continue;o.f-=dt;if(o.f<0){o.m=!o.m;o.f=3+Math.random()*5;o.b=o.a+(Math.random()-.5)*2.4;}
      if(o.m&&d>1.6){o.a+=(o.b-o.a)*dt;const x=o.x+Math.sin(o.a)*dt*.65,z=o.z+Math.cos(o.a)*dt*.65,h=W.sol(x,z);if(h>.35&&h<2.8){o.x=x;o.z=z;}else o.b=o.a+2;}
      o.g.position.set(o.x,W.sol(o.x,o.z),o.z);o.g.rotation.y=o.a;o.p.forEach((q,i)=>q.rotation.x=o.m&&d>1.6?Math.sin(t*6+(i%3?0:3.1))*.45:0);}
    LM.opacity=Math.max(0,nuit-.35)*1.5*(.75+.25*Math.sin(t*2));L.visible=LM.opacity>.02;if(L.visible){LU.forEach((l,k)=>{const f=(v,q)=>((v-q)%50+75)%50-25+q,x=f(l[0]+Math.sin(t*.4+l[3])*1.5,p.x),z=f(l[2]+Math.cos(t*.33+l[3])*1.5,p.z);lp[k*3]=x;lp[k*3+1]=Math.max(0,W.sol(x,z))+l[1]+Math.sin(t+l[3]*4)*.4;lp[k*3+2]=z;});LG.attributes.position.needsUpdate=true;}
  };
};
window.Faune={creer};
}
