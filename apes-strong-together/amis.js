// Jouer à plusieurs. Celui qui crée la partie relie les autres : chaque ami lui parle directement (WebRTC), il retransmet.
// Le service public PeerJS sert seulement à se trouver grâce au code. Rien n'est chargé ni contacté en solo.
{
const T=THREE,W=Monde,VERSION=3,MAX=8,PREFIXE='ouistiti-foret-',LETTRES='ABCDEFGHJKMNPQRSTUVWXYZ23456789',ETATS=['sol','air','vol','grimpe','liane','nage'],RETARD=140;
const SITE='https://naiker03.github.io/apes-strong-together/';
const code=()=>[...crypto.getRandomValues(new Uint8Array(6))].map(v=>LETTRES[v%LETTRES.length]).join('');
const lisCode=s=>{const c=String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');return c.length==6?c:'';};
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Tout ce qui vient d'un autre joueur est vérifié avant de servir
const net=o=>({nom:String(o?.nom??'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,'').trim().slice(0,14),poil:Singe.POILS[o?.poil]?+o.poil:0,chap:['aucun','paille','fleurs','explorateur','couronne'].includes(o?.chap)?o.chap:'aucun'});
const etatBon=s=>Array.isArray(s)&&s.length==15&&Number.isInteger(s[14])&&s[14]<5&&s.every(Number.isFinite)&&Math.abs(s[1])<500&&Math.abs(s[2])<500&&Math.abs(s[3])<500&&!!ETATS[s[5]];

// h : ce que le jeu prête : scene, cam, j, moi(), etat(), heure(), regleHeure(), dit(), change()
const creer=h=>{
  let peer=null,role='',cd='',hote=null,phase='seul',message='',prochain=1,minuteur=0,horloge=0,n=0;const liens=new Map(),J=new Map(); // J : les autres singes
  const A={moi:0,mode:'balade',get actif(){return phase=='relie';},get phase(){return phase;},get code(){return cd;},get hote(){return role=='hote';},get message(){return message;},joueurs:J};
  const nomDe=o=>o.infos.nom||txt('singe');A.nomDe=nomDe;A.langue=()=>{for(const o of J.values())o.nomEl.textContent=nomDe(o);liste();};A.brut=m=>dis(hote,m); // brut : pour les tests
  const dis=(c,m)=>{if(c?.open)try{c.send(m);}catch(e){}}, tous=(m,sauf)=>{for(const[i,c]of liens)if(i!==sauf)dis(c,m);};

  // --- Les singes des amis
  const ajoute=(id,infos)=>{if(J.has(id)||J.size>=MAX+7)return;const singe=Singe.creer(),el=document.createElement('div'),nom=document.createElement('b'),loin=document.createElement('small');el.className='nom';el.append(nom,loin);document.getElementById('noms').append(el);singe.racine.visible=false;h.scene.add(singe.racine);
    const lv=W.lianeVive.clone();lv.visible=false;h.scene.add(lv);J.set(id,{id,singe,el,nomEl:nom,loin,lv,t:[],dec:null,repos:0,cri:0,p:new T.Vector3(),infos:null});habille(id,infos);h.nouveau(J.get(id));liste();};
  const habille=(id,infos)=>{const o=J.get(id);if(!o)return;o.infos=net(infos);o.nomEl.textContent=nomDe(o);o.singe.poil(o.infos.poil);o.singe.chapeau(o.infos.chap);liste();};
  const retire=(id,muet)=>{const o=J.get(id);if(!o)return;J.delete(id);h.scene.remove(o.singe.racine,o.lv);o.singe.racine.traverse(m=>{m.geometry?.dispose();m.material?.dispose();});o.el.remove();if(!muet)h.dit(txt('part',nomDe(o)));liste();};
  const liste=()=>{const u=document.getElementById('joueurs');u.replaceChildren(...(phase=='relie'?[...J.values()].filter(o=>o.id<100).map(o=>{const s=document.createElement('span');s.textContent=nomDe(o);s.style.setProperty('--c',Singe.POILS[o.infos.poil][1]);return s;}):[]));h.change();};
  const recoit=(id,s)=>{const o=J.get(id);if(!o||!etatBon(s))return;const ec=performance.now()-s[0];if(o.dec==null||ec<o.dec||ec>o.dec+3000)o.dec=ec;const d=o.t.at(-1);if(d&&s[0]<=d[0]){if(d[0]-s[0]<2000)return;o.t.length=0;o.dec=ec;}if(s[10]&&!(d&&d[10])){o.cri=1.1;if(Math.hypot(s[1]-h.j.p.x,s[3]-h.j.p.z)<60)Sons.cri();}o.t.push(s);if(o.t.length>40)o.t.shift();};

  // --- Connexion
  const ferme=(msg='')=>{if(phase=='relie')h.fini(msg);clearInterval(minuteur);clearTimeout(horloge);for(const id of[...J.keys()])retire(id,true);const p=peer;peer=null;hote=null;liens.clear();role='';phase='seul';message=msg;try{p?.destroy();}catch(e){}liste();};
  A.quitte=()=>ferme();
  A.envoie=m=>{if(phase!='relie')return;role=='hote'?tous(m):dis(hote,m);};A.envoieA=(id,m)=>dis(liens.get(id),m);
  // Singes robots, menés par l'hôte (ou en solo)
  A.ajouteBot=(id,i)=>{ajoute(id,i);if(role=='hote')tous({k:'arrive',id,...net(i)});};A.oteBot=id=>{retire(id,true);if(role=='hote')tous({k:'part',id});};A.etatBot=(id,s)=>{recoit(id,s);if(role=='hote')tous({k:'e',id,s});};
  const charge=()=>window.Peer?Promise.resolve():new Promise((ok,non)=>{const s=document.createElement('script');s.src='peerjs.min.js';s.onload=ok;s.onerror=non;document.head.append(s);});
  const relie=()=>{phase='relie';message='';clearTimeout(horloge);minuteur=setInterval(()=>{const m={k:'e',s:h.etat()};if(role=='hote'){m.id=0;tous(m);if(++n%60==0)A.heure();const t=performance.now();for(const[i,c]of liens)if(t-c.vu>30000)c.close();}else if(hote){if((hote.dataChannel?.bufferedAmount||0)<60000)dis(hote,m);if(performance.now()-hote.vu>30000)ferme('ePerdue');}},66);liste();};
  const PANNES={'browser-incompatible':'eNavigateur','peer-unavailable':'eInconnu',network:'eReseau','server-error':'eService','socket-error':'eService'};
  const ouvre=async(id,pret)=>{phase='attente';message='';h.change();try{await charge();}catch(e){return ferme('eModule');}if(phase!='attente'||peer)return;
    if(!window.RTCPeerConnection)return ferme(PANNES['browser-incompatible']);
    const p=peer=id?new Peer(id):new Peer();clearTimeout(horloge);horloge=setTimeout(()=>{if(peer==p&&phase=='attente')ferme('eEchec');},20000);
    p.on('open',()=>{if(peer==p&&phase=='attente')pret(p);});
    p.on('disconnected',()=>{if(peer==p&&phase=='relie'&&role=='hote')setTimeout(()=>{if(peer==p&&!p.destroyed&&p.disconnected)p.reconnect();},3000);});
    p.on('error',e=>{if(peer!=p)return;if(e.type=='unavailable-id'&&phase=='attente'){peer=null;p.destroy();return A.cree();}if(phase=='attente')ferme(PANNES[e.type]||'eEchec');});
    if(id)p.on('connection',c=>accueille(p,c));};
  A.cree=(m=A.mode)=>{role='hote';A.moi=0;A.mode=m=='combat'?m:'balade';cd=code();ouvre(PREFIXE+cd,()=>{relie();h.relie();h.change();});};
  A.rejoins=s=>{cd=lisCode(s);if(!cd){message='eCode';return h.change();}role='ami';ouvre(null,p=>{const c=hote=p.connect(PREFIXE+cd,{reliable:true,serialization:'json'});c.vu=performance.now();
      c.on('open',()=>{c.vu=performance.now();dis(c,{k:'salut',v:VERSION,...h.moi()});});c.on('data',m=>{if(hote==c){c.vu=performance.now();ecoute(m);}});c.on('close',()=>{if(hote==c)ferme(phase=='relie'?'eFin':'eEchec');});});};
  const ecoute=m=>{if(!m||typeof m!='object')return; // chez l'ami
    if(m.k=='e')recoit(m.id,m.s);else if(m.k=='c')h.combat(0,m);else if(m.k=='bienvenue'&&phase=='attente'&&Array.isArray(m.joueurs)){A.moi=m.id;A.mode=m.mode=='combat'&&m.c?'combat':'balade';relie();for(const o of m.joueurs.slice(0,MAX+7))if(Number.isInteger(o?.id))ajoute(o.id,o);h.regleHeure(m.h,m.j);h.dit(txt('rejoint'));if(A.mode=='combat')h.rejoint(m.id,m.c);h.change();}
    else if(phase=='relie'&&m.k=='arrive'&&Number.isInteger(m.id)){ajoute(m.id,m);if(J.has(m.id)&&m.id<100)h.dit(txt('arrive',nomDe(J.get(m.id))));}else if(m.k=='part')retire(m.id,m.id>=100);else if(m.k=='infos')habille(m.id,m);else if(m.k=='heure')h.regleHeure(m.h,m.j);
    else if(m.k=='non')ferme(m.r=='plein'?'ePlein':'eVersion');};
  const accueille=(p,c)=>{let id=0;c.vu=performance.now();const attend=setTimeout(()=>{if(!id)c.close();},15000); // chez l'hôte
    c.on('data',m=>{if(peer!=p||!m||typeof m!='object')return;c.vu=performance.now();
      if(m.k=='salut'&&!id){const r=m.v!==VERSION?'version':liens.size>=MAX-1?'plein':'';if(r){dis(c,{k:'non',r});setTimeout(()=>c.close(),1500);return;}
        id=prochain++;const i=net(m);dis(c,{k:'bienvenue',id,joueurs:[{id:0,...h.moi()},...[...J.values()].map(o=>({id:o.id,...o.infos}))],...h.heure(),mode:A.mode,c:h.instantane()});liens.set(id,c);ajoute(id,i);tous({k:'arrive',id,...i},id);h.dit(txt('arrive',nomDe({infos:i})));}
      else if(id&&m.k=='e'){if(etatBon(m.s)){recoit(id,m.s);tous({k:'e',id,s:m.s},id);}}
      else if(id&&m.k=='c')h.combat(id,m);else if(id&&m.k=='infos'){const i=net(m);habille(id,i);tous({k:'infos',id,...i},id);}});
    c.on('close',()=>{clearTimeout(attend);if(peer==p&&id&&liens.delete(id)){retire(id);tous({k:'part',id});h.parti(id);}});c.on('error',()=>{});};
  A.heure=()=>{if(A.actif&&role=='hote')tous({k:'heure',...h.heure()});};
  A.infos=()=>{if(!A.actif)return;const m={k:'infos',id:0,...h.moi()};role=='hote'?tous(m):dis(hote,m);};
  A.lien=()=>(location.protocol=='https:'&&location.hostname!='localhost'?location.origin+location.pathname:SITE)+'#'+cd;
  A.lisCode=lisCode; addEventListener('pagehide',()=>{if(peer)ferme();});

  // --- À chaque image : les amis sont montrés avec un léger retard, pour des gestes fluides
  const q1=new T.Quaternion(),q2=new T.Quaternion(),Y=new T.Vector3(0,1,0),v=new T.Vector3(),bas=new T.Vector3(0,-1,0);
  A.lianes=()=>[...J.values()].map(o=>o.li).filter(Boolean);
  A.anime=(dt,t,montre)=>{const seul=h.nomSeul();for(const o of J.values()){if(o.cache){o.singe.racine.visible=o.lv.visible=false;o.li=null;o.el.style.display='none';}if(o.cache||!o.t.length)continue;o.singe.arme(o.t[0][14]);const m=performance.now()-o.dec-RETARD;while(o.t.length>2&&o.t[1][0]<=m)o.t.shift();const a=o.t[0],b=o.t[1]||a,saut=Math.hypot(b[1]-a[1],b[2]-a[2],b[3]-a[3])>25,k=saut?1:b==a?0:Math.min(1,Math.max(0,(m-a[0])/(b[0]-a[0]))),mi=i=>a[i]+(b[i]-a[i])*k;
      const g=o.singe.racine,neuf=!g.visible,etat=ETATS[a[5]],cap=a[4]+angle(b[4]-a[4])*k,d=Math.hypot(mi(1)-h.j.p.x,mi(3)-h.j.p.z);o.p.set(mi(1),mi(2),mi(3));g.visible=true;g.position.copy(o.p);
      o.li=null;if(etat=='liane'){const x=W.arbres[a[11]];if(x&&Math.hypot(x.x-o.p.x,x.z-o.p.z)<25)o.li=W.appuis(x).li[a[12]]||null;}
      q1.setFromAxisAngle(Y,cap);o.lv.visible=!!o.li;if(o.li){const l=o.li;v.set(o.p.x-l.x,o.p.y-l.y,o.p.z-l.z).normalize();o.lv.position.set(l.x,l.y,l.z);o.lv.quaternion.setFromUnitVectors(bas,v);o.lv.scale.set(1,l.L,1);q2.setFromUnitVectors(Y,v.negate());q1.premultiply(q2);}
      g.quaternion.slerp(q1,neuf?1:Math.min(1,dt*22));const w=Math.max(0,Math.min(12,mi(6)));o.repos=etat=='sol'&&w<.4?o.repos+dt:0;o.cri=Math.max(0,o.cri-dt);if(d<150)o.singe.anime({mode:etat,v:w,dt,t:t+o.id*3.7,repos:o.repos,montee:Math.max(-8,Math.min(8,a[7])),cote:Math.max(-8,Math.min(8,a[8])),elan:Math.max(-1,Math.min(1,a[9])),cri:o.cri,arme:a[14],pit:Math.max(-1.5,Math.min(1.5,mi(13)))});
      v.copy(o.p);v.y+=1.5;v.project(h.cam);const vu=montre&&(seul===undefined||seul===o.id)&&v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05;o.el.style.display=vu?'':'none';if(vu){o.el.style.transform=`translate(${(v.x+1)/2*innerWidth}px,${(1-v.y)/2*innerHeight}px) translate(-50%,-100%)`;const x=d>12?Math.round(d)+' m':'';if(o.loin.textContent!=x)o.loin.textContent=x;}}};
  return A;
};
window.Amis={creer,ETATS};
}
