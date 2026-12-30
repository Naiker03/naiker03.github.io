// Copie du jeu Apes Strong Together (singe.js).
// Le singe : un petit squelette fait de pièces rondes, animé par le calcul.
{
const T=THREE;
const P=['y','torse','tete','bgx','bgz','bge','bdx','bdz','bde','jgx','jgz','jgg','jdx','jdz','jdg','q','qc','tetey'];
const POSES={
  debout:{y:.47,torse:.28,tete:-.22,bgx:-.3,bgz:.18,bge:-.35,bdx:-.3,bdz:-.18,bde:-.35,jgx:-.3,jgz:.12,jgg:.55,jdx:-.3,jdz:-.12,jdg:.55,q:.5,qc:1.6},
  assis:{y:.17,torse:.12,tete:-.08,bgx:-.75,bgz:.1,bge:-.55,bdx:-.75,bdz:-.1,bde:-.55,jgx:-1.95,jgz:.38,jgg:2.25,jdx:-1.95,jdz:-.38,jdg:2.25,q:-.5,qc:.9},
  vol:{y:.45,torse:.95,tete:-.75,bgx:-2.75,bgz:.25,bge:-.15,bdx:-2.75,bdz:-.25,bde:-.15,jgx:.75,jgz:.12,jgg:.5,jdx:.95,jdz:-.12,jdg:.35,q:.55,qc:-.5},
  chute:{y:.45,torse:.3,tete:-.1,bgx:-1.9,bgz:.75,bge:-.4,bdx:-1.9,bdz:-.75,bde:-.4,jgx:-1.15,jgz:.25,jgg:1.05,jdx:-.9,jdz:-.25,jdg:1.0,q:1.15,qc:.8},
  liane:{y:.47,torse:.05,tete:-.3,bgx:-3.0,bgz:.02,bge:-.12,bdx:-3.05,bdz:-.02,bde:-.3,jgx:-.75,jgz:.05,jgg:1.1,jdx:-.6,jdz:-.05,jdg:.95,q:-.2,qc:1.9},
  cri:{y:.5,torse:-.05,tete:-.45,bgx:-2.5,bgz:.7,bge:-.5,bdx:-2.5,bdz:-.7,bde:-.5,jgx:-.2,jgz:.2,jgg:.4,jdx:-.2,jdz:-.2,jdg:.4,q:.9,qc:1.5},
};
const POILS=[['#8a5229','#6b3d1d'],['#b5482a','#7d2c17'],['#77808a','#4b525b'],['#3b3531','#231e1b'],['#d9a441','#a06f1f'],['#e4ddd0','#a89f90']].map(([a,b])=>[a,a,b]);
const creer=()=>{
  const racine=new T.Group(),mat=(c,r=.92)=>new T.MeshStandardMaterial({color:c,roughness:r}),brun=mat('#8a5229'),fonce=mat('#6b3d1d'),creme=mat('#f0cfa0'),noir=mat('#1d130d',.25),blanc=mat('#ffffff',.4),rose=mat('#d98f73');
  const boule=(p,m,x,y,z,a,b=a,c=a)=>{const o=new T.Mesh(new T.SphereGeometry(1,18,14),m);o.position.set(x,y,z);o.scale.set(a,b,c);o.castShadow=true;p.add(o);return o;};
  const os=(p,m,l,r1,r2)=>{const o=new T.Mesh(new T.CylinderGeometry(r1,r2,l,10),m);o.position.y=-l/2;o.castShadow=true;p.add(o);boule(p,m,0,0,0,r1);boule(p,m,0,-l,0,r2);};
  const noeud=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;};
  const corps=noeud(racine,0,.47,0); boule(corps,brun,0,.02,0,.155,.15,.15);
  const torse=noeud(corps,0,.04,0); boule(torse,brun,0,.17,-.01,.165,.24,.15);boule(torse,brun,0,.31,-.01,.15,.13,.13);boule(torse,creme,0,.17,.05,.122,.2,.112);
  const tete=noeud(torse,0,.42,.02); boule(tete,brun,0,.13,0,.185,.17,.17);boule(tete,creme,-.062,.155,.095,.085,.085,.08);boule(tete,creme,.062,.155,.095,.085,.085,.08);boule(tete,creme,0,.065,.125,.105,.078,.095);
  for(const s of[-1,1]){boule(tete,brun,s*.19,.135,-.01,.075,.08,.035);boule(tete,rose,s*.193,.135,.013,.05,.055,.022);boule(tete,noir,s*.012,.092,.213,.009,.007,.007);const l=boule(tete,fonce,s*.062,.232,.142,.045,.012,.02);l.rotation.z=-s*.05;}
  const yeux=[-1,1].map(s=>{const g=noeud(tete,s*.063,.165,.157);boule(g,noir,0,0,0,.03,.037,.02);boule(g,blanc,.009,.013,.016,.009);return g;});
  const bouche=boule(tete,mat('#7a2b22'),0,.035,.2,.04,.008,.02); const meche=boule(tete,fonce,0,.29,.02,.07,.05,.08);
  const membre=(p,x,y,z,l1,l2,r,main)=>{const a=noeud(p,x,y,z);os(a,brun,l1,r,r*.82);const b=noeud(a,0,-l1,0);os(b,brun,l2,r*.82,r*.62);const m=boule(b,creme,0,-l2-.02,main?.012:.05,.045,main?.05:.032,main?.04:.095);return[a,b,m];};
  const bg=membre(torse,.15,.33,0,.27,.26,.056,1),bd=membre(torse,-.15,.33,0,.27,.26,.056,1),jg=membre(corps,.09,0,0,.23,.22,.075,0),jd=membre(corps,-.09,0,0,.23,.22,.075,0);
  const queue=[];let p=noeud(corps,0,.03,-.12);queue.push(p);for(let k=0;k<11;k++){const o=new T.Mesh(new T.CylinderGeometry(.04-k*.0017,.0385-k*.0017,.115,8),k>8?fonce:brun);o.rotation.x=-Math.PI/2;o.position.z=-.055;o.castShadow=true;p.add(o);boule(p,k>8?fonce:brun,0,0,0,.04-k*.0017);if(k<10){p=noeud(p,0,0,-.11);queue.push(p);}else boule(p,fonce,0,0,-.11,.022);}
  // Chapeaux gagnés avec les bananes
  const chapeaux={aucun:null},ch=(id,f)=>{const g=noeud(tete,0,.27,0);f(g);g.visible=false;chapeaux[id]=g;};
  const cyl=(g,m,y,a,b,h,n=20)=>{const o=new T.Mesh(new T.CylinderGeometry(a,b,h,n),m);o.position.y=y;o.castShadow=true;g.add(o);return o;};
  ch('paille',g=>{const m=mat('#e6c35a');cyl(g,m,.01,.32,.34,.02);cyl(g,m,.08,.13,.17,.13);cyl(g,mat('#d2402f'),.04,.168,.175,.04);g.rotation.x=-.12;});
  ch('fleurs',g=>{for(let k=0;k<9;k++){const a=k*.698;boule(g,mat(['#ff7eb0','#ffe05e','#ffffff'][k%3]),Math.cos(a)*.17,-.03,Math.sin(a)*.165,.045,.035,.045);}});
  ch('explorateur',g=>{const m=mat('#c9b27a');cyl(g,m,-.01,.22,.27,.025);const o=boule(g,m,0,0,0,.185,.14,.185);cyl(g,mat('#6b4a2a'),.02,.187,.19,.035);});
  ch('couronne',g=>{const m=new T.MeshStandardMaterial({color:'#ffc93a',metalness:.55,roughness:.28,emissive:'#6b4300',emissiveIntensity:.5});cyl(g,m,.02,.15,.14,.07);for(let k=0;k<7;k++){const a=k*.8976,o=new T.Mesh(new T.ConeGeometry(.035,.11,6),m);o.position.set(Math.cos(a)*.14,.1,Math.sin(a)*.14);g.add(o);}boule(g,mat('#d2305a',.2),0,.03,.15,.025);});

  const V={};for(const k of P)V[k]=POSES.debout[k]||0; let ph=0,cl=2,vue=0;
  // e : { mode, v vitesse, dt, t, repos, montee, cote }
  const anime=e=>{const {dt,t}=e;let c,r=12; const S=Math.sin,Co=Math.cos;
    if(e.cri>0){c={...POSES.cri};c.bge+=S(t*22)*.35;c.bde-=S(t*22)*.35;}
    else if(e.mode=='sol'){
      if(e.v>.4){ph+=dt*(4.2+e.v*1.75);const g=Math.min(1,e.v/8.5),d=mix(Math.PI,.65,g),A=mix(.5,.95,g),a=S(ph),b=S(ph+d),q=S(ph+Math.PI*mix(1,.95,g)),w=S(ph+Math.PI+d);r=22;
        c={y:.44+Math.abs(Co(ph))*.05*g+.02*S(ph*2),torse:1.12+S(ph)*.16*g,tete:-.95,bgx:-1.15+a*A,bgz:.05,bge:-.12-Math.max(0,Co(ph))*.7,bdx:-1.15+b*A,bdz:-.05,bde:-.12-Math.max(0,Co(ph+d))*.7,jgx:-.2+q*A,jgz:.04,jgg:.35+Math.max(0,-Co(ph+Math.PI))*.9,jdx:-.2+w*A,jdz:-.04,jdg:.35+Math.max(0,-Co(ph+Math.PI+d))*.9,q:.95+.1*S(ph),qc:1.3};}
      else c={...(e.repos>1.6?POSES.assis:POSES.debout)};
      if(e.v<=.4){r=8;c.torse+=S(t*2)*.025;c.tetey=S(t*.55)*.55*S(t*.21);if(e.repos>6&&S(t*.5)>.55){c.bdx=-2.35;c.bdz=-.1;c.bde=-1.55+S(t*17)*.22;c.tete+=.12;}}}
    else if(e.mode=='vol') c=POSES.vol;
    else if(e.mode=='air'){c=POSES.chute;}
    else if(e.mode=='grimpe'){ph+=dt*(Math.abs(e.montee)+Math.abs(e.cote))*3.1;const a=S(ph),b=S(ph+Math.PI);r=18;c={y:.42,torse:.02,tete:-.35,bgx:-2.25+a*.5,bgz:.25,bge:-.75+a*.35,bdx:-2.25+b*.5,bdz:-.25,bde:-.75+b*.35,jgx:-1.55+b*.45,jgz:.42,jgg:1.75-b*.4,jdx:-1.55+a*.45,jdz:-.42,jdg:1.75-a*.4,q:-.75,qc:1.5};}
    else if(e.mode=='liane'){c={...POSES.liane};c.jgx+=e.elan*.55;c.jdx+=e.elan*.6;}
    else {ph+=dt*(2.5+e.v*1.6);const a=S(ph),b=S(ph+Math.PI);r=14;c={y:.12,torse:1.2,tete:-1.05,bgx:-1.7+a*.7,bgz:.2,bge:-.5+Co(ph)*.4,bdx:-1.7+b*.7,bdz:-.2,bde:-.5-Co(ph)*.4,jgx:.1+b*.5,jgz:.1,jgg:.6,jdx:.1+a*.5,jdz:-.1,jdg:.6,q:.5,qc:.6};}
    if(e.arme>=0&&!(e.cri>0)&&e.mode!='grimpe'&&e.mode!='liane'){const p=e.pit||0;
      if(e.mode=='sol'){const A=Math.min(1,e.v/6)*.85,a=S(ph);c={y:.46+Math.abs(Co(ph))*.04*A,torse:.12+A*.18,tete:-.1-A*.15+p*.5,jgx:-.15+a*A,jgz:.08,jgg:.3+Math.max(0,-Co(ph))*A,jdx:-.15-a*A,jdz:-.08,jdg:.3+Math.max(0,Co(ph))*A,q:.7,qc:1.4,tetey:0};}else c={...c};
      Object.assign(c,{bdx:-1.32+p-c.torse,bdz:.12,bde:-.25,bgx:-1.4+p-c.torse,bgz:-.42,bge:-.25});}
    if(pa){pa.visible=e.arme>=0;pa.rotation.x=e.pit||0;}
    const k=1-Math.exp(-r*dt);for(const n of P)V[n]+=((c[n]||0)-V[n])*k;
    corps.position.y=V.y;torse.rotation.x=V.torse;tete.rotation.set(V.tete,V.tetey,0);bg[0].rotation.set(V.bgx,0,V.bgz);bg[1].rotation.x=V.bge;bd[0].rotation.set(V.bdx,0,V.bdz);bd[1].rotation.x=V.bde;jg[0].rotation.set(V.jgx,0,V.jgz);jg[1].rotation.x=V.jgg;jd[0].rotation.set(V.jdx,0,V.jdz);jd[1].rotation.x=V.jdg;
    jg[2].rotation.x=-V.jgx-V.jgg;jd[2].rotation.x=-V.jdx-V.jdg;
    queue.forEach((n,i)=>{n.rotation.x=i?V.qc/10*(i>6?1.7:1)+S(t*2.6-i*.5)*.05:V.q;n.rotation.y=S(t*1.9-i*.45)*(e.mode=='grimpe'?.03:.075);});
    cl-=dt;if(cl<0)cl=1.5+Math.random()*3.5;yeux.forEach(y=>y.scale.y=cl<.12?.12:1);bouche.scale.y=e.cri>0?.045:e.mode=='vol'?.022:.008;
  };
  let pa=null,quelle=-1;
  return{racine,tete,torse,anime,eclat(v){for(const m of[brun,fonce,creme])m.emissive.setRGB(v,v*.75,v*.45);},arme(k){if(k==quelle)return;quelle=k;if(pa){racine.remove(pa);pa=null;}if(k<0)return;pa=new T.Group();const m=Combat.modele(k);m.position.z=.36;m.castShadow=true;m.scale.setScalar(1.15);pa.add(m);pa.position.set(-.09,.76,.05);racine.add(pa);},poil(k){const c=POILS[k]||POILS[0];brun.color.set(c[0]);fonce.color.set(c[2]);},chapeau(id){for(const k in chapeaux)if(chapeaux[k])chapeaux[k].visible=k==id;meche.visible=!chapeaux[id]||id=='fleurs';}};
};
const mix=Base.mix; window.Singe={creer,POILS};
}
