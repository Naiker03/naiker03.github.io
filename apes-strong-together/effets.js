// Ce qu'on voit quand un tir touche : chiffres de dégâts, côté d'où vient le coup, secousse, peaux de banane, singe qui tombe.
// Rien ici ne décide des vies : tout suit les annonces de l'arbitre (combat.js).
{
const T=THREE,W=Monde,$=i=>document.getElementById(i);
const creer=({scene,cam,cv,joueurs,gerbe,fort})=>{ // fort() : faux si le joueur a coupé les secousses
  const E={},v=new T.Vector3(),q=new T.Quaternion(),poseur=n=>[...Array(n)];let force=0,t=0;
  E.secoue=x=>{force=Math.min(1,force+x);};Object.defineProperty(E,'force',{get:()=>force});

  // Dégâts au-dessus de la cible ; les coups rapprochés s'additionnent
  const chiffres=poseur(10).map(()=>{const e=document.createElement('b');$('chiffres').append(e);return{e,id:null,vie:0,age:0,n:0,x:0,p:new T.Vector3()};});
  E.chiffre=(id,n,p,tete,fin)=>{let o=chiffres.find(o=>o.id===id&&o.vie>.45);if(!o){o=chiffres.reduce((a,b)=>b.vie<a.vie?b:a);o.n=0;o.x=44+Math.random()*22;o.tete=false;}o.id=id;o.n+=n;o.vie=.9;o.age=0;o.p.copy(p);o.p.y+=1.3;o.tete||=!!tete;o.e.textContent=o.n;o.e.className=fin?'fin':o.tete?'tete':'';};

  // D'où vient le coup
  const cotes=poseur(4).map(()=>{const e=document.createElement('i');$('cotes').append(e);return{e,vie:0,p:new T.Vector3()};});
  E.cote=p=>{let o=cotes.find(o=>o.vie>0&&o.p.distanceTo(p)<5)||cotes.reduce((a,b)=>b.vie<a.vie?b:a);o.p.copy(p);o.vie=1.3;};

  // Peaux de banane éjectées
  const F=new Base.Forme(),J=new T.Color('#ffd52e'),K=new T.Color('#fff0b8');for(let k=0;k<3;k++){const a=k*2.09,p=[];for(let i=0;i<=3;i++)p.push([Math.cos(a)*i*.018,.018-i*i*.005,Math.sin(a)*i*.018]);F.tube(p,[.007,.012,.01,.004],5,J,K);}
  const gp=F.fin(),mp=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:'#6b5200',emissiveIntensity:.4});
  const peaux=poseur(14).map(()=>{const m=new T.Mesh(gp,mp);m.visible=false;scene.add(m);return{m,v:new T.Vector3(),vie:0,r:0};});let pi=0;
  E.peau=vit=>{const o=peaux[pi=(pi+1)%14];o.m.position.set(.24,-.17,-.42).applyMatrix4(cam.matrixWorld);o.v.set(1.5+Math.random(),1.7+Math.random()*.8,Math.random()*.6).applyQuaternion(cam.quaternion).add(vit);o.vie=1.5;o.r=6+Math.random()*9;o.m.visible=true;};

  // Le singe touché s'éclaire, le singe éliminé bascule puis disparaît
  const eclats=new Map(),chutes=[];
  E.touche=a=>{eclats.set(a,.11);};
  E.tombe=(a,de)=>{if(!a.singe.racine.visible)return;const d=new T.Vector3().subVectors(a.p,de||a.p).setY(0);if(d.lengthSq()<.01)d.set(Math.random()-.5,0,Math.random()-.5);d.normalize();finChute(a);chutes.push({a,d,t:-.06,p:a.p.clone(),y:a.p.y,vy:2.6,q:a.singe.racine.quaternion.clone(),axe:new T.Vector3(d.z,0,-d.x)});};
  const finChute=a=>{const k=chutes.findIndex(c=>c.a==a);if(k<0)return;chutes.splice(k,1);a.singe.racine.scale.setScalar(1);if(a.cache)a.singe.racine.visible=false;};

  // Éclat d'une arme lourde qu'un robot prépare
  const gl=new T.OctahedronGeometry(.13,0),lueurs=poseur(4).map(()=>{const m=new T.Mesh(gl,new T.MeshBasicMaterial({color:'#ff4a2a',toneMapped:false,transparent:true,depthWrite:false,fog:false}));m.visible=false;scene.add(m);return{m,a:null,vie:0};});
  E.prepare=(a,d)=>{const o=lueurs.reduce((x,y)=>y.vie<x.vie?y:x);o.a=a;o.vie=o.d=d;};

  E.tick=(dt,joue)=>{t+=dt;
    for(const o of peaux)if(o.vie>0){o.vie-=dt;o.v.y-=12*dt;o.m.position.addScaledVector(o.v,dt);const y=W.sol(o.m.position.x,o.m.position.z)+.03;if(o.m.position.y<y){o.m.position.y=y;o.v.set(o.v.x*.4,Math.abs(o.v.y)*.3,o.v.z*.4);o.r*=.4;}o.m.rotation.x+=o.r*dt;o.m.rotation.z+=o.r*.7*dt;o.m.scale.setScalar(1.25*Math.min(1,o.vie*4));o.m.visible=o.vie>0;}
    for(const[a,r]of eclats){const n=r-dt;a.singe.eclat(n>0?.75*n/.11:0);n>0?eclats.set(a,n):eclats.delete(a);}
    for(const c of[...chutes]){if(joueurs.get(c.a.id)!=c.a){chutes.splice(chutes.indexOf(c),1);continue;}if(!c.a.cache){finChute(c.a);continue;}c.t+=dt;const g=c.a.singe.racine,k=Math.max(0,c.t);g.visible=true;
      if(k>0){c.vy-=14*dt;c.p.addScaledVector(c.d,2.4*dt*Math.max(0,1-k));c.p.y=Math.max(Math.min(c.y,W.sol(c.p.x,c.p.z))+.12,c.p.y+c.vy*dt);}
      g.position.copy(c.p);g.quaternion.copy(c.q).premultiply(q.setFromAxisAngle(c.axe,1.55*Base.lisse(0,.42,k)));g.scale.setScalar(1-Base.lisse(.62,.85,k)*.98);if(k>.85){gerbe(c.p,8,3,['#ffe14a','#fff3b0']);finChute(c.a);}}
    for(const o of lueurs){if(o.vie<=0)continue;o.vie-=dt;const g=o.a.singe.racine;o.m.visible=o.vie>0&&g.visible;v.set(-.09,.86,.75).applyQuaternion(g.quaternion).add(g.position);o.m.position.copy(v);o.m.scale.setScalar((.5+1.3*(1-o.vie/o.d))*(1+v.distanceTo(cam.position)*.035));o.m.rotation.y=t*9;o.m.material.opacity=fort()?.55+.4*Math.sin(t*34):.85;}
    // À l'écran
    for(const o of chiffres){if(o.vie<=0){if(o.id!==null){o.id=null;o.e.style.display='none';}continue;}o.vie-=dt;o.age+=dt;v.copy(o.p).project(cam);const vu=joue&&v.z<1&&Math.abs(v.x)<1.1&&Math.abs(v.y)<1.1;o.e.style.display=vu?'block':'none';if(vu){const s=1+(fort()?.55*Math.max(0,1-o.age/.13):0);o.e.style.transform=`translate(${(v.x+1)/2*innerWidth+o.x}px,${(1-v.y)/2*innerHeight-22-(.9-o.vie)*46}px) translate(-50%,-50%) scale(${s})`;o.e.style.opacity=Math.min(1,o.vie*4);}}
    for(const o of cotes){if(o.vie<=0)continue;o.vie-=dt;const x=o.p.x-cam.position.x,z=o.p.z-cam.position.z,s=Math.sin(cv.yaw),c=Math.cos(cv.yaw);o.e.style.opacity=Math.max(0,Math.min(1,o.vie*2));o.e.style.transform=`rotate(${Math.atan2(z*s-x*c,x*s+z*c)}rad)`;}
    // Secousse : roulis surtout, pour que le centre de l'écran reste le point visé
    if(force>0){const s=force*force;force=Math.max(0,force-1.7*dt);if(fort()&&joue){cam.rotateZ(.055*s*(Math.sin(t*41)+.6*Math.sin(t*67)));cam.translateX(.05*s*Math.sin(t*53));cam.translateY(.05*s*Math.sin(t*47+1));cam.updateMatrixWorld();}}
  };
  E.vide=()=>{force=0;for(const o of peaux){o.vie=0;o.m.visible=false;}for(const c of[...chutes])finChute(c.a);for(const o of lueurs){o.vie=0;o.m.visible=false;}for(const a of eclats.keys())a.singe.eclat(0);eclats.clear();for(const o of chiffres){o.vie=0;o.e.style.display='none';}for(const o of cotes){o.vie=0;o.e.style.opacity=0;}};
  return E;
};
window.Effets={creer};
}
