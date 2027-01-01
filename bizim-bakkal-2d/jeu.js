// Affichage et boucle de jeu. Les règles sont dans moteur.js.
{
const M=Moteur, D=Dessins, X=Sons, PL=Plus, $=i=>document.getElementById(i), {P,G,UP}=M, B=()=>window.Boutique; // Boutique : pub et achat, seulement dans l'appli
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`), L=n=>Math.round(n).toLocaleString({fr:'fr-FR',tr:'tr-TR',en:'en-GB'}[reg.lang]).replace('-','− ')+' ₺', au=l=>l[Math.random()*l.length|0];
const DUREE=210, CLE='bizim-bakkal', NOTES=[5,10,20,50,100,200];
const lire=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}, ecrire=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const LANGUES={fr:'Français',tr:'Türkçe',en:'English'}, optLang=()=>Object.entries(LANGUES).map(([k,n])=>`<option value="${k}" lang="${k}"${k==reg.lang?' selected':''}>${n}</option>`).join('');
const Y=(f,t,e)=>reg.lang=='tr'?t:reg.lang=='en'?e:f, nomUp=k=>Y(UP[k].n,TR.up[k][0],EN.up[k][0]), txtUp=k=>Y(UP[k].t,TR.up[k][1],EN.up[k][1]), perso=k=>Y(G[k].d,TR.gens[k],EN.gens[k]), evT=e=>Y(e.t,TR.jours[e.t]?.[0],EN.jours[e.t]?.[0]), evD=e=>Y(e.d,TR.jours[e.t]?.[1],EN.jours[e.t]?.[1]), sous=k=>Y(`<small>${P[k].fr}</small>`,'',`<small>${EN.prod[k]}</small>`), dire=m=>`${Y('« ','“','“')}${m[0]}${Y(' »','”','”')}${Y(' '+m[1],'',' '+m[2])}`, pc=n=>Y(n+' %','%'+n,n+'%');
const TACT=matchMedia('(pointer:coarse)').matches; // au doigt : « Touche » plutôt que « Clique », pas d'aide clavier
let vue=null;
let S=null, J=null, pause=false, cmd={}, onglet='cmd', nouv=[];
const reg={son:true, mus:60, eff:80, vib:true, anim:!matchMedia('(prefers-reduced-motion: reduce)').matches, lang:(navigator.languages||[navigator.language||'']).map(l=>l.slice(0,2)).find(l=>['fr','tr','en'].includes(l))||'en', ...lire(CLE+'-reglages')};
const sauve=(phase,plus)=>{ ecrire(CLE,{S,phase,nouv,plus}); dispatchEvent(new Event('bakkal-sauve')); };
const palmares=()=>({...PL.vide(),...lire(CLE+'-palmares')}), SITE='https://naiker03.github.io/bizim-bakkal-2d/';
let bil=null, videoHier=false, occupe=false, modeT='normal', nomT='';
// Écrans posés par-dessus (réglages, aide, badges…) : le dernier ouvert est visible, « fermer » revient au précédent
let pile=[]; const ouvre=f=>{ pile.push(f); f(); }, revoit=()=>(pile.at(-1)||(J?vuePause:vue))(), ferme=()=>{ pile.pop(); if(location.hash=='#app') history.replaceState(null,'',location.pathname+location.search); revoit(); };
// Pub : silence pendant qu'elle est à l'écran, et jamais deux à la fois
const pub=async f=>{ if(occupe) return false; occupe=true; X.veille(true); try{ return await f(); }catch(e){ return false; }finally{ occupe=false; X.veille(document.hidden); } };

// Phrases : turc, puis traduction
const T={
  salut:[['Kolay gelsin!','Bon courage !','Good luck with work!'],['Selam usta!','Salut patron !','Hi boss!'],['Hayırlı işler!','Bonnes affaires !','Good business!'],['Merhaba, nasılsın?','Bonjour, ça va ?','Hello, how are you?']],
  matin:[['Günaydın!','Bonjour !','Good morning!']], soir:[['İyi akşamlar!','Bonsoir !','Good evening!']], ram:[['Hayırlı Ramazanlar!','Bon ramadan !','Blessed Ramadan!']], bay:[['İyi bayramlar!','Bonne fête !','Happy holidays!']],
  merci:[['Sağ ol!','Merci !','Thanks!'],['Teşekkürler, kolay gelsin!','Merci, bon courage !','Thanks, take it easy!'],['Hadi eyvallah!','Allez, merci !','Right, cheers!'],['Eline sağlık!','Merci pour ta peine !','Thanks for your trouble!']],
  part:[['Yeter, gidiyorum!','Ça suffit, je m’en vais !','That’s enough, I’m off!']], faux:[['Onu istemedim ki.','Je n’ai pas demandé ça.','I didn’t ask for that.']], yok:[['Yok mu? Neyse…','Il n’y en a pas ? Tant pis…','None left? Never mind…']],
  exact:[['Buyur, tam para.','Voilà, le compte est bon.','Here you go, exact money.']], carte:[['Kartla ödeyeyim.','Je paie par carte.','I’ll pay by card.']], tarti:[['Eksik tarttın!','Il n’y a pas le poids !','That’s underweight!']], lourd:[['Aman, ezildi!','Oh non, c’est écrasé !','Oh no, it’s squashed!']],
  billet:[['Buyur, üstü lazım.','Voilà, il me faut la monnaie.','Here you go, I need change.']], eksik:[['Para üstü eksik!','Il manque de la monnaie !','The change is short!']], fazla:[['Fazla verdin!','Tu m’en as trop rendu !','You gave me too much!']],
  credit:[['Deftere yaz, ay başında öderim.','Écris-le au carnet, je paie en début de mois.','Put it in the book, I’ll pay at the start of the month.']], court:[['Param yetmiyor…','Je n’ai pas assez…','I don’t have enough…']],
  the:[['Çay mı? Eyvallah!','Un thé ? Merci !','Tea? Thank you!']], panier:[['Sepeti sarkıttım evladım!','J’ai descendu le panier, mon petit !','I’ve lowered the basket, dear!']], sakiz:[['Yine mi sakız?','Encore du chewing-gum ?','Chewing gum again?']],
};

// ---- Bandeau du haut
const hud=()=>{ $('hud').hidden=!S; if(!S) return; const e=M.evenement(S.day);
  $('h-jour').textContent=Y('Jour '+S.day,S.day+'. gün','Day '+S.day); $('h-evt').textContent=evT(e); $('h-cash').textContent=L(S.cash+enMain()); $('h-rep').textContent=pc(Math.round(S.rep)); };
const reglages=()=>{ $('b-son').textContent=reg.son?Y('Son : oui','Ses: açık','Sound: on'):Y('Son : non','Ses: kapalı','Sound: off'); $('b-anim').textContent=reg.anim?Y('Animations : oui','Animasyon: açık','Animations: on'):Y('Animations : non','Animasyon: kapalı','Animations: off'); X.actif(reg.son); document.documentElement.lang=reg.lang; for(const s of document.querySelectorAll('[data-langue]')) s.value=reg.lang; $('b-pause').textContent=Y('Pause','Duraklat','Pause'); $('b-titre').textContent=Y('Menu','Menü','Menu'); $('b-chat').ariaLabel=Y('Caresser le chat','Kediyi sev','Stroke the cat'); $('scene').ariaLabel=Y('La boutique','Dükkân','The shop'); $('cote').ariaLabel=Y('Étagères et caisse','Raflar ve kasa','Shelves and till'); $('h-cash').parentNode.title=Y('Caisse','Kasa','Cash'); $('h-rep').parentNode.title=Y('Réputation dans le quartier','Mahalledeki itibarın','Reputation in the neighbourhood'); document.body.classList.toggle('anim',reg.anim);
  X.volume(reg.mus/100,reg.eff/100); };
const ecran=(h,sous)=>{ const E=$('ecran'); E.innerHTML=h||''; E.className=h?(sous?'v sous':'v'):''; E.scrollTop=0; document.body.classList.toggle('menu',!J); E.style.setProperty('--hh',$('hud').offsetHeight+'px'); };

const E=Ecrans({Y,L,D,X,M,PL,ecran:(...a)=>ecran(...a),reg,optLang,palmares,etat:()=>({S,J}),pc});

// ---- Écran titre
const titre=()=>{ vue=titre; pile=[]; S=null;J=null;X.musique('menu');hud(); const g=lire(CLE), R=palmares(), n=g?.S.nom||'Bizim Bakkal';
  ecran(`<div id="titre">${D.devanture(PL.STORES[g?.S.store||'rouge'].c)}<div class="menu-t"><p>${Y('Le bakkal du quartier est à toi. Tiens 28 jours, et gagne le cœur de la rue.','Mahallenin bakkalı artık sensin. 28 gün dayan, sokağın gönlünü kazan.','The corner shop is yours. Last 28 days and win the heart of the street.')}</p>
  <div class="lig">${g?`<button class="bt go" data-a="reprendre" type="button">${Y(`Continuer, jour ${+g.S.day}`,`Devam et, ${+g.S.day}. gün`,`Continue, day ${+g.S.day}`)}</button>`:''}<button class="bt ${g?'':'go'}" data-a="nouveau" type="button">${Y("Nouvelle partie","Yeni oyun",'New game')}</button></div>
  <div class="lig"><button class="bt" data-a="badges" type="button">${Y('Badges','Rozetler','Badges')} ${Object.keys(R.b).length}/${PL.BADGES.length}</button><button class="bt" data-a="reglages" type="button">${Y('Réglages','Ayarlar','Settings')}</button>${B().actif&&B().vente!==false&&!B().sansPub?`<button class="bt" data-a="sanspub" type="button">${Y('Sans pub','Reklamsız','No ads')}</button>`:''}${B().web?`<button class="bt" data-a="appli" type="button">${Y('Installer','Yükle','Install')}</button>`:''}<select class="bt" id="l-titre" data-langue aria-label="Dil, langue, language">${optLang()}</select></div></div></div>`);
  const e=$('ens'); e.textContent=n; e.setAttribute('font-size',Math.min(66,1000/Math.max(n.length,10),(640*innerWidth/innerHeight-30)/(.58*n.length))); reglages(); };

// ---- Matin
const prixEtat=k=>{const x=S.price[k]/P[k].p; return x>(S.day>=8?1.15:1.3)?Y('<small class="al">trop cher</small>','<small class="al">çok pahalı</small>','<small class="al">too expensive</small>'):x<1?Y('<small>bon marché</small>','<small>ucuz</small>','<small>cheap</small>'):x>1?Y('<small>un peu cher</small>','<small>biraz pahalı</small>','<small>a bit pricey</small>'):Y('<small>prix habituel</small>','<small>normal fiyat</small>','<small>usual price</small>');};
const ligne=k=>{ const q=M.qte(S,k), per=S.stock[k].filter(l=>l.e<=S.day&&P[k].j<99).reduce((a,l)=>a+l.q,0);
  return `<div class="art">${D.produit(k)}<div><b>${P[k].n}</b>${sous(k)}<small>${Y('En stock : ','Stok: ','In stock: ')}${q}${P[k].j==1?Y(', se garde 1 jour',', 1 gün dayanır',', keeps 1 day'):''}</small>${per?`<small class="al">${Y(`${per} à vendre aujourd’hui`,`${per} tanesi bugün satılmalı`,`${per} to sell today`)}</small>`:''}</div>
  <div class="prix"><button type="button" id="pm-${k}" data-a="prix" data-k="${k}" data-v="-5" aria-label="${P[k].n} : ${Y("baisser le prix","fiyatı düşür",'lower the price')}">−</button><b>${S.price[k]} ₺${prixEtat(k)}</b><button type="button" id="pp-${k}" data-a="prix" data-k="${k}" data-v="5" aria-label="${P[k].n} : ${Y("augmenter le prix","fiyatı artır",'raise the price')}">+</button></div>
  <div class="cmd"><input type="range" id="c-${k}" data-k="${k}" min="0" max="${Math.max(0,M.cap(S)-q)}" value="${cmd[k]||0}" aria-label="${P[k].n} : ${Y("quantité à commander","sipariş miktarı",'quantity to order')}"><output id="o-${k}">${cmd[k]||0}</output><small>${Y(`Achat : ${P[k].c} ₺ pièce`,`Alış: tanesi ${P[k].c} ₺`,`Cost: ${P[k].c} ₺ each`)}</small></div></div>`; };
const pied=()=>{ const t=M.cout(cmd); $('pied').innerHTML=`<span>${Y('Commande :','Sipariş:','Order:')} <b>${L(t)}</b></span><span>${Y('Il te restera :','Kalacak para:','You’ll have left:')} <b>${L(S.cash-t)}</b></span><button class="bt" data-a="ouvrir" type="button">${Y('Ouvrir la boutique','Dükkânı aç','Open the shop')}</button>`; };
const ajuste=()=>{ // la commande ne dépasse jamais la caisse ni la place
  const v=M.vendus(S); for(const k in cmd) if(!v.includes(k)) delete cmd[k];
  for(const k of Object.keys(cmd).sort((a,b)=>P[b].c-P[a].c)){ cmd[k]=Math.min(cmd[k],M.cap(S)-M.qte(S,k)); while(cmd[k]>0&&M.cout(cmd)>S.cash) cmd[k]--; if(cmd[k]<=0) delete cmd[k]; } };
const decoVol=()=>`<h2 class="sep">${Y('Décoration','Süsleme','Decoration')}</h2><p>${Y('Le quartier aime les jolies boutiques : chaque nouveauté améliore ta réputation.','Mahalle güzel dükkânları sever: Her yenilik itibarını artırır.','The neighbourhood loves a pretty shop: each new touch improves your reputation.')}</p><div class="amel">${Object.entries(PL.DECO).map(([k,d])=>`<div class="obj ${S.deco?.[k]?'eu':''}"><span>${D.deco[k]}</span><div><h3>${Y(...d.n)}</h3><p>${Y(...d.d)}</p></div>${S.deco?.[k]?`<b>${Y('Installé','Alındı','Installed')}</b>`:`<button class="bt oui" type="button" data-a="deco" data-k="${k}" ${S.cash<d.p?'disabled':''}>${Y('Acheter','Satın al:','Buy for')} ${L(d.p)}</button>`}</div>`).join('')}<div><h3>${Y('Couleur du store','Tente rengi','Awning colour')}</h3><div class="stores">${Object.entries(PL.STORES).map(([k,x])=>{const a=!x.p||S.stores?.[k];return `<button type="button" data-a="store" data-k="${k}" aria-pressed="${k==(S.store||'rouge')}" ${!a&&S.cash<x.p?'disabled':''}><i style="--k:${x.c}"></i>${Y(...x.n)}<small>${a?'':L(x.p)}</small></button>`;}).join('')}</div></div></div>`;
const VOL={
  cmd:()=>`<div class="outil"><p>${Y('Le conseil du grossiste vaut pour un jour ordinaire. À toi d’ajouter ce que demande la journée.','Toptancının önerisi sıradan bir gün içindir. Günün gerektirdiğini sen ekle.','The wholesaler’s advice is for an ordinary day. It’s up to you to add what today calls for.')}</p><button class="bt" data-a="conseil" type="button">${Y('Conseil du grossiste','Toptancının önerisi','Wholesaler’s advice')}</button><button class="bt" data-a="hier" type="button" ${Object.keys(S.hier).length?'':'disabled'}>${Y('Comme hier','Dünkü gibi','Same as before')}</button><button class="bt" data-a="vider" type="button">${Y('Tout à zéro','Sıfırla','Clear all')}</button></div><div class="gros">${M.vendus(S).map(ligne).join('')}</div>`,
  up:()=>`<div class="amel">${Object.entries(UP).filter(([,u])=>!u.q||S.up[u.q]).map(([k,u])=>`<div class="${S.up[k]?'eu':''}"><h3>${nomUp(k)}</h3><p>${txtUp(k)}</p>${S.up[k]?`<b>${Y('Installé','Alındı','Installed')}</b>`:`<button class="bt oui" type="button" data-a="achat" data-k="${k}" ${S.cash<u.c?'disabled':''}>${Y('Acheter','Satın al:','Buy for')} ${L(u.c)}</button>`}</div>`).join('')}</div>${decoVol()}`,
  def:()=>{ const l=Object.entries(S.dettes).sort((a,b)=>b[1].a-a[1].a), t=l.reduce((a,x)=>a+x[1].a,0);
    return `<div class="outil"><p>${Y(`<b>Le quartier te doit ${L(t)}.</b> Certains remboursent d’eux-mêmes. Relancer un client peut le vexer.`,`<b>Mahallenin sana borcu: ${L(t)}.</b> Bazıları kendiliğinden öder. Borcunu hatırlatmak müşteriyi kırabilir.`,`<b>The neighbourhood owes you ${L(t)}.</b> Some pay back on their own. Reminding a customer may offend them.`)}</p></div>`+(l.map(([k,d])=>`<div class="dette">${D.personne(k,d.a?'bof':'ok')}<div><b>${G[k].n}</b><br>${perso(k)}. ${d.ok?Y(`A déjà remboursé ${d.ok} fois.`,`Şimdiye kadar ${d.ok} kez ödedi.`,`Has paid back ${d.ok==1?'once':d.ok+' times'} so far.`):Y('N’a encore jamais remboursé.','Henüz hiç ödemedi.','Has never paid back yet.')}<br><strong>${d.a?L(d.a):Y('Rien à payer','Borcu yok','Nothing owed')}</strong>${d.a?Y(` depuis le jour ${d.j}`,`, ${d.j}. günden beri`,` since day ${d.j}`):''}</div>${d.a?`<div class="rang"><button class="bt oui" type="button" data-a="relance" data-k="${k}" ${d.rappel==S.day?'disabled':''}>${d.rappel==S.day?Y('Déjà relancé','Hatırlatıldı','Reminded'):Y('Relancer','Borcunu hatırlat','Remind')}</button><button class="bt" type="button" data-a="efface" data-k="${k}">${Y('Effacer la dette','Borcu sil','Cancel the debt')}</button></div>`:''}</div>`).join('')||Y('<p>Le carnet est vide. Des clients te demanderont bientôt de noter leurs achats (veresiye).</p>','<p>Defter boş. Yakında bazı müşteriler veresiye isteyecek.</p>','<p>The book is empty. Customers will soon ask you to put their shopping on credit (veresiye).</p>')); },
  cal:()=>{ const b=Math.floor((S.day-1)/M.FIN)*M.FIN; return `<div class="cal">${[...Array(M.FIN)].map((_,i)=>{const j=b+i+1,e=M.evenement(j),l=M.loyer(j,S);return `<div class="${j<S.day?'pas':j==S.day?'auj':''}"><b>${j}</b>${M.CAL[i+1]?evT(e):Y('Ordinaire','Sıradan','Ordinary')}${l?`<span class="l">${Y('Loyer','Kira','Rent')} ${L(l)}</span>`:''}</div>`}).join('')}</div>`; },
};
const matin=()=>{ vue=refait; J=null; bil=null; X.musique('menu'); PL.tireBut(S); ajuste(); hud(); const e=M.evenement(S.day), pl=M.prochainLoyer(S.day), d=pl-S.day;
  const noms={cmd:Y('Commande et prix','Sipariş ve fiyat','Order and prices'),up:Y('Améliorations','Yenilikler','Upgrades'),def:Y('Carnet de crédit','Veresiye defteri','Credit book'),cal:Y('Calendrier','Takvim','Calendar')};
  ecran(`<div class="mat"><div class="une"><div><h1>${evT(e)}</h1><p>${evD(e)}</p></div><div class="ly">${d?Y(`Loyer dans ${d} jour${d>1?'s':''}`,`Kiraya ${d} gün var`,`Rent due in ${d} day${d>1?'s':''}`):Y('Loyer ce soir','Kira bu akşam','Rent due tonight')}<b>${L(M.loyer(pl,S))}</b></div></div>
  <p class="but"><b>${Y('Objectif','Hedef','Goal')}</b> ${Y(...PL.butTexte(S.but,L))} <span>+${L(S.but.prime)}</span></p>
  ${nouv.length?`<ul class="nouv">${nouv.map(([q,a])=>`<li>${q=='zimem'?Y(`Un bienfaiteur anonyme a payé tout ton carnet : ${L(a)}. C’est la tradition du zimem defteri.`,`Bir hayırsever defterindeki bütün borçları kapattı: ${L(a)}. Zimem defteri geleneği yaşıyor.`,`An anonymous benefactor paid off your whole credit book: ${L(a)}. This is the zimem defteri tradition.`):q=='zimem0'?Y('Un bienfaiteur est passé payer le carnet, mais il était vide.','Bir hayırsever defteri kapatmaya geldi, ama defter boştu.','A benefactor came to pay off the credit book, but it was empty.'):q=='msg'?a:Y(`${G[q].n} a remboursé ${L(a)}`,`${G[q].n} borcunu ödedi: ${L(a)}`,`${G[q].n} paid back ${L(a)}`)}</li>`).join('')}</ul>`:''}
  <div class="ong" role="tablist">${Object.entries(noms).map(([k,n])=>`<button type="button" role="tab" id="t-${k}" data-a="onglet" data-k="${k}" aria-selected="${k==onglet}">${n}</button>`).join('')}</div><div class="vol">${VOL[onglet]()}</div></div><div class="pied" id="pied"></div>`,true);
  pied(); S.cmd=cmd; sauve('matin'); };
// Une histoire du quartier, avant la commande du matin
let choixFait=null; const recit=()=>{ const r=PL.RECITS.find(x=>x.id==recId); vue=recit; J=null; bil=null; X.musique('menu'); hud(); E.recit(S,r,choixFait); }; let recId=null;
const debutJour=()=>{ const r=PL.recit(S); if(!r){ matin(); return; } recId=r.id; choixFait=null; sauve('recit'); recit(); };
const refait=()=>{ const f=document.activeElement?.id, y=$('ecran').scrollTop; matin(); $('ecran').scrollTop=y; if(f) $(f)?.focus({preventScroll:true}); };

// ---- Journée
const FACE=6; // articles visibles en rayon ; le reste attend dans son carton
const LOURD=new Set(['yag','deterjan','salca','seker','gazoz','su','kolonya']), FRAGILE=new Set(['yumurta','domates']), PESE={domates:500,peynir:300}; // grammes par unité vendue
const ouvrir=()=>{ S.cash-=M.cout(cmd); for(const k in cmd) M.ajoute(S,k,cmd[k]); S.hier={...cmd}; cmd={}; S.guide??={};
  J={t:0, arr:M.arrivees(S), pan:M.paniers(S), file:[], p:null, sel:'file', the:S.up.semaver?6:3, cir:0, stats:{ventes:0,servis:0,partis:0,manque:0,credit:0,cout:0,the:0,juste:0,panier:0,frotte:0,chat:0,vendus:{}}, chat:false, fin:false, bas:null, taches:[], ray:{}, volet:'ouvrir'};
  for(const k of M.vendus(S)) J.ray[k]=Math.min(FACE,M.qte(S,k));
  pause=false; ecran(''); const s=$('scene'), e=M.evenement(S.day); s.className='matin '+(e.pluie?'mouille ':'')+(S.day>=8?'face ':'')+(e.bay||e.ram?'fete':''); J.ph='matin';
  $('b-chat').innerHTML=D.chat(true); $('astuce').hidden=true; $('gens').replaceChildren(); $('mains').replaceChildren(); mode=''; $('volet').dataset.c=''; X.musique(''); decor(); tout(); $('volet').focus({preventScroll:true}); };
const decor=()=>{ const o=S.deco||{}; $('scene').style.setProperty('--k',PL.STORES[S.store||'rouge'].c); peint($('deco'),['nazar','lampe'].filter(k=>o[k]).map(k=>`<div class="d-${k}">${D.deco[k]}</div>`).join('')); peint($('deco2'),['cadre','plante'].filter(k=>o[k]).map(k=>`<div class="d-${k}">${D.deco[k]}</div>`).join('')); };
let ast=0; const astuce=(m,d=4)=>{ const a=$('astuce'); a.textContent=m; a.hidden=!m; ast=d; };
const flot=(m,mal)=>{ const b=document.createElement('b'); b.textContent=m; b.className='v'+(mal?' mal':''); $('flot').replaceChildren(b); setTimeout(()=>b.remove(),1300); };
// Chaque geste est expliqué une seule fois par partie
const GUIDE={
  poser:()=>Y((TACT?'Touche':'Clique sur')+' l’article demandé pour le poser sur le comptoir.','İstenen ürünü tezgâha koymak için '+(TACT?'dokun.':'tıkla.'),(TACT?'Tap':'Click')+' the item they want to put it on the counter.'),
  ensac:()=>Y('Maintenant, glisse l’article du comptoir dans le sac.','Şimdi ürünü tezgâhtan poşete sürükle.','Now drag the item from the counter into the bag.'),
  argent:()=>Y('Le client a posé l’argent. Glisse-le dans la caisse.','Müşteri parayı bıraktı. Parayı kasaya sürükle.','The customer has put the money down. Drag it into the till.'),
  monnaie:()=>Y('Glisse la monnaie de la caisse vers le comptoir, puis donne le sac.','Para üstünü kasadan tezgâha sürükle, sonra poşeti ver.','Drag the change from the till to the counter, then hand over the bag.'),
  donner:()=>Y('Tout est prêt : glisse le sac vers le client.','Her şey hazır: Poşeti müşteriye sürükle.','All set: drag the bag to the customer.'),
  carte:()=>Y('Glisse la carte du client jusqu’au terminal.','Müşterinin kartını POS cihazına sürükle.','Drag the customer’s card to the card reader.'),
  carton:()=>Y('Le rayon est vide, mais il reste un carton. '+(TACT?'Touche-le':'Clique dessus')+' pour l’ouvrir.','Raf boş ama kolide ürün var. Açmak için koliye '+(TACT?'dokun.':'tıkla.'),'The shelf is empty, but there’s a box left. '+(TACT?'Tap':'Click')+' it to open it.'),
  peser:()=>Y('Ce produit se vend au poids. Approche-toi de la quantité demandée.','Bu ürün tartıyla satılır. İstenen miktara yaklaş.','This one is sold by weight. Get close to the amount they want.'),
  tache:()=>Y('Le comptoir est sale. Frotte les taches avec l’éponge.','Tezgâh kirlendi. Lekeleri süngerle ov.','The counter is dirty. Rub the stains with the sponge.'),
  panier:()=>Y('Le panier est rempli. Glisse-le vers le haut pour le remonter.','Sepet doldu. Çekmek için yukarı sürükle.','The basket is full. Drag it upwards to send it back up.'),
};
const guide=k=>{ if(S.guide[k]) return; S.guide[k]=1; astuce(GUIDE[k](),8); };
const actif=()=>J.sel=='pan'&&J.p?J.p:J.file[0]||null;
const fini=i=>i.got>=i.q;
const barre=c=>`<div class="pat ${c.pat<30?'b':c.pat<60?'m':''}"><i style="width:${Math.max(0,c.pat)}%"></i></div>`;
const humeur=c=>c.pat>55?'ok':c.pat>25?'bof':'non';
const peint=(e,h)=>{ if(e._h!==h){ e._h=h; e.innerHTML=h; return true; } }; // ne touche à rien si le dessin est déjà le bon

const LEFT=[30,60,75,87,97];
const gens=()=>{ const Z=$('gens'); // on garde les éléments déjà là, pour que les clients avancent sans clignoter
  const vus=new Set(); J.file.forEach((c,i)=>{ let e=c.el; if(!e){ e=c.el=document.createElement('div'); e.className='cl neuf'; Z.append(e); e.onanimationend=v=>{if(v.target==e)e.classList.remove('neuf')}; }
    vus.add(e); const h=humeur(c); if(c.h!=h){ c.h=h; e.innerHTML=D.personne(c.qui,h)+'<div class="pat"><i></i></div>'; }
    e.style.left=LEFT[i]+'%'; e.style.height=i?'66%':''; e.style.zIndex=9-i; e.querySelector('.pat').style.display=i?'':'none'; });
  for(const e of [...Z.children]) if(!vus.has(e)&&!e.dataset.part) e.remove(); };
const bulle=()=>{ const c=actif(), B=$('bulle'); B.hidden=!c; if(!c) return; const manq=c.etat=='commande'&&!c.pese&&c.items.some(i=>!fini(i)&&!M.qte(S,i.k));
  peint(B,`<div class="tete"><b>${c.g.n}</b><div class="pat"><i></i></div></div><p class="dit"><b>${c.dit[0]}</b> <i>${Y(c.dit[1],'',c.dit[2])}</i></p><div class="dem">${c.items.map(i=>`<span class="${fini(i)?'ok':M.qte(S,i.k)?'':'vide'}">${D.produit(i.k)}${P[i.k].n}${PESE[i.k]?` ${gr(PESE[i.k]*i.q)}`:i.q>1?` ×${i.q}`:''}${!PESE[i.k]&&i.got&&!fini(i)?` (${i.got})`:''}</span>`).join('')}${manq?`<button class="bt" type="button" data-a="yok">${Y('Dire « Yok », il n’y en a plus','“Yok” de, kalmadı','Say “Yok”, there’s none left')}</button>`:''}</div>`); majPat($('bulle').querySelector('.pat'),c); };
const gr=g=>g%1000?g+' g':g/1000+' kg';
const majPat=(e,c)=>{ if(!e) return; e.className='pat '+(c.pat<30?'b':c.pat<60?'m':''); e.firstChild.style.width=Math.max(0,c.pat)+'%'; };
const decoupe=n=>{const l=[];for(const b of [...NOTES].reverse()) while(n>=b){l.push(b);n-=b;} return l;};
const pret=c=>c.etat=='paie'&&c.encaisse&&(c.pay.type!='billet'||S.up.kasa&&somme(c)>=c.pay.donne-M.total(S,c));

// Le comptoir : sac ouvert, articles posés, argent du client, monnaie rendue
const comptoir=()=>{ const c=actif(), sac=$('sac'), T=$('tapis'), dehors=!c||c==J.p;
  sac.hidden=dehors; if(!dehors){ peint(sac,D.sac(c.sac,c.etat!='commande')); sac.classList.toggle('cible',!!pret(c)); sac.ariaLabel=Y('Donner le sac','Poşeti ver','Hand over the bag'); }
  let h='';
  if(c?.etat=='commande') h=c.pose.map((x,i)=>`<button type="button" class="pose" data-g="pose" data-a="ensac" data-k="${i}" aria-label="${Y('Mettre dans le sac :','Poşete koy:','Put in the bag:')} ${P[x.k].n}">${D.produit(x.k)}${x.g?`<small>${x.g} g</small>`:''}</button>`).join('');
  else if(c&&c.pay&&c.etat=='paie'&&c!=J.p){ const ty=c.pay.type;
    if(!c.encaisse) h=`<button type="button" id="argent" class="cible ${ty=='carte'?'cb':''}" data-g="argent" data-a="encaisse" aria-label="${Y('Encaisser','Parayı al','Take the payment')}">${ty=='carte'?D.carte:decoupe(c.pay.donne).map((n,i)=>`<span class="m${n==5?' p5':''}" style="--i:${i}">${D.argent(n)}</span>`).join('')}</button>`;
    if(ty=='billet') h+=`<div id="coupelle" class="${c.rendu.length>6?'serre':''}">${c.rendu.map((n,i)=>`<button type="button" class="m${n==5?' p5':''}" data-g="rendu" data-a="reprend" data-k="${i}" data-n="${n}" aria-label="${Y('Reprendre','Geri al','Take back')} ${n} ₺">${D.argent(n)}</button>`).join('')}${c.gum?`<span class="m p5">${D.produit('sakiz')}</span>`:''}</div>`; }
  else if(c&&(c.etat=='court')) h=`<div id="argent">${decoupe(c.pay.donne).map((n,i)=>`<span class="m${n==5?' p5':''}" style="--i:${i}">${D.argent(n)}</span>`).join('')}</div>`;
  peint(T,h);
  peint($('taches'),J.taches.map(t=>`<div id="ta-${t.id}" style="left:${t.x}%;top:${t.y}%;opacity:${t.s/90}">${D.tache(t.id)}</div>`).join('')); };
const panier=()=>{ const b=$('panier'); b.hidden=!J.p; $('scene').classList.toggle('avecpan',!!J.p); if(!J.p) return; b.className=(J.sel=='pan'?'on':'')+(J.p.etat=='paie'?' cible':''); peint(b,`${D.panier(J.p.sac)}<div class="pat"><i></i></div><span>${J.p.etat=='paie'?Y('Remonte-le','Yukarı çek','Send it up'):J.sel=='pan'?Y('En cours','Sırada','Serving'):Y('Panier !','Sepet!','Basket!')}</span>`); majPat(b.querySelector('.pat'),J.p); };
const volet=()=>{ const v=$('volet'); v.hidden=!J.volet; if(!J.volet) return; const o=J.volet=='ouvrir'; peint(v,`<i class="nom">${esc(S.nom)}</i><b>${o?Y('Glisse le rideau vers le haut pour ouvrir','Açmak için kepengi yukarı sürükle','Drag the shutter up to open'):Y('Glisse le rideau vers le bas pour fermer','Kapatmak için kepengi aşağı sürükle','Drag the shutter down to close')}</b>`); if(v.dataset.c!=J.volet){ v.dataset.c=J.volet; v.style.transform=o?'':'translateY(-86%)'; } };

let mode='';
const grille=()=>{ const Z=$('cote'), R=Z.firstElementChild; if(!R?.classList.contains('ray')) return; const n=R.children.length, w=Z.clientWidth-12, h=Z.clientHeight-12; let m=0,co=4; for(let c=3;c<9;c++){ if(c>3&&w/c<69) break;  const v=Math.min(w/c,h/Math.ceil(n/c)*.82); if(v>m){m=v;co=c;} } R.style.gridTemplate=`repeat(${Math.ceil(n/co)},minmax(0,1fr))/repeat(${co},minmax(0,1fr))`; };
const cote=()=>{ const c=actif(), m=!c||c.etat=='commande'&&!c.pese?'ray':c.pese?'pese'+c.id:c.etat+c.id, Z=$('cote');
  if(m=='ray'){ if(mode!='ray'){ Z._h=''; Z.innerHTML=`<div class="ray">${M.vendus(S).map(k=>`<button type="button" class="prod" id="r-${k}" data-g="prod" data-a="prend" data-k="${k}"><span class="fac"></span><b>${P[k].n}</b>${sous(k)}<em>${S.price[k]} ₺</em><u></u></button>`).join('')}</div>`; grille(); }
    for(const k of M.vendus(S)){ const q=M.qte(S,k), b=$('r-'+k), v=J.ray[k]=Math.min(J.ray[k],q), car=!v&&q>0; peint(b.firstChild,car?D.carton:Array(Math.max(1,Math.min(3,v))).fill(D.produit(k)).join('')); b.firstChild.dataset.n=car?1:Math.min(3,v);
      b.classList.toggle('zero',!q); b.classList.toggle('peu',q>0&&q<4); b.classList.toggle('carton',car); b.classList.toggle('veut',S.day==1&&!!c&&c.items.some(i=>i.k==k&&!fini(i))); b.lastChild.textContent=q; } }
  else { const f=document.activeElement?.id, h=c.pese?vuePese(c):vuePaie(c); if(peint(Z,h)&&f) $(f)?.focus({preventScroll:true}); }
  mode=m; };
const vuePese=c=>{ const x=c.pese, ok=x.g>=x.but*.95&&x.g<=x.but*1.3, tom=x.k=='domates';
  return `<div class="boite pesee"><h2>${P[x.k].n}${Y(' : ',': ',': ')}${gr(x.but)}</h2>`+(tom?`<button type="button" id="balance" data-a="otetomate" aria-label="${Y('Enlever une tomate','Bir domates çıkar','Remove a tomato')}">${D.balance(x.g,ok,x.sur.map((g,i)=>D.tomate(62+(i%5)*29,48-(i/5|0)*22,.7+g/500)).join(''))}</button><div class="cageot">${x.cag.map((g,i)=>`<button type="button" id="to-${i}" data-g="tomate" data-a="tomate" data-k="${i}">${D.tomate()}<small>${g} g</small></button>`).join('')}</div>`
    :`<div class="planche"><div id="from">${D.fromage(x.g/5)}</div><input type="range" id="couteau" min="0" max="1000" step="10" value="${x.v0}" aria-label="${Y('Place le couteau','Bıçağı yerleştir','Place the knife')}"></div><div id="balance">${D.balance(x.g,ok,'')}</div>`)
    +`<div class="rang"><button class="bt" id="pe-n" type="button" data-a="repose">${Y('Remettre en rayon','Rafa geri koy','Put it back')}</button><button class="bt oui" id="pe-o" type="button" data-a="emballe">${tom?Y('Emballer','Paketle','Wrap it up'):Y('Couper','Kes','Cut')}</button></div></div>`; };
const vuePaie=c=>{ const t=M.total(S,c), don=(n,v,cl='')=>`<div class="${cl}"><span>${n}</span><b>${v}</b></div>`;
  if(c==J.p) return `<div class="boite"><h2>${Y('Le panier est prêt','Sepet hazır','The basket is ready')}</h2><p>${Y('L’argent est au fond du panier. Fais-le remonter chez Fatma Nine.','Para sepetin dibinde. Sepeti Fatma Nine’ye çek.','The money is at the bottom of the basket. Send it back up to Fatma Nine.')}</p><div class="cpt">${don(Y('Total','Toplam','Total'),L(t))}</div><button class="bt oui" id="n-ok" type="button" data-a="lever">${Y('Remonter le panier','Sepeti çek','Send the basket up')}</button></div>`;
  if(c.etat=='paie'){ const ty=c.pay.type, du=c.pay.donne-t, bil=ty=='billet';
    const titre=!c.encaisse?ty=='carte'?Y('Paiement par carte','Kartla ödeme','Card payment'):Y('Range l’argent dans la caisse','Parayı kasaya koy','Put the money in the till'):bil?Y('Rends la monnaie','Para üstünü ver','Give the change'):Y('Donne le sac','Poşeti ver','Hand over the bag');
    return `<div class="boite caisse ${c.encaisse?'':'attend'}"><h2>${titre}</h2><div class="cpt">${don(Y('Total','Toplam','Total'),L(t))}${ty=='credit'?don(Y('Noté au carnet','Deftere yazıldı','Written in the book'),L(t)):don(Y(`${c.g.n} donne`,`${c.g.n} verdi`,`${c.g.n} gives`),L(c.pay.donne))}${bil&&S.up.kasa?don(Y('À rendre','Para üstü','Change due'),L(du)):''}${bil?don(Y('Tu rends','Senin verdiğin','You give'),L(somme(c)),'gr'):''}</div>
    ${ty=='carte'?`<div class="tpe">${D.terminal(c.encaisse)}</div>`:ty=='credit'?'':`<div class="tiroir">${NOTES.map((n,i)=>`<button type="button" id="n-${n}" class="${n==5?'p5':''}" data-g="note" data-a="note" data-k="${n}" aria-label="${n} ₺" title="${Y("Touche","Tuş",'Key')} ${i+1}" ${bil?'':'disabled'}>${D.argent(n)}${D.argent(n)}</button>`).join('')}</div>`}
    <div class="rang">${bil?`<button class="bt" id="n-gum" type="button" data-a="gum" ${c.gum||!M.qte(S,'sakiz')?'disabled':''}>${Y('Un sakız au lieu de 5 ₺','5 ₺ yerine sakız','A sakız instead of 5 ₺')}</button>`:''}${c.encaisse?`<button class="bt oui" id="n-ok" type="button" data-a="donner">${Y('Donner le sac','Poşeti ver','Hand over the bag')}</button>`:`<button class="bt oui" id="n-ok" type="button" data-a="encaisse">${ty=='carte'?Y('Passer la carte','Kartı okut','Run the card'):Y('Encaisser','Kasaya koy','Put it in the till')}</button>`}</div></div>`; }
  if(c.etat=='credit'){ const d=S.dettes[c.qui];
    return `<div class="boite carnet"><div class="port">${D.personne(c.qui)}<div><h2>Veresiye</h2><p>${Y(`${c.g.n} veut payer plus tard.`,`${c.g.n} sonra ödemek istiyor.`,`${c.g.n} wants to pay later.`)}</p></div></div><div class="cpt">${don(Y('Cet achat','Bu alışveriş','This purchase'),L(t))}${don(Y('Dette actuelle','Şimdiki borcu','Current debt'),L(d?.a||0))}</div><p>${perso(c.qui)}. ${d?.ok?Y(`A déjà remboursé ${d.ok} fois.`,`Şimdiye kadar ${d.ok} kez ödedi.`,`Has paid back ${d.ok==1?'once':d.ok+' times'} so far.`):d?Y('N’a encore jamais remboursé.','Henüz hiç ödemedi.','Has never paid back yet.'):Y('Première demande de crédit.','İlk kez veresiye istiyor.','First time asking for credit.')}</p><div class="rang"><button class="bt oui" id="cr-o" type="button" data-a="credit">${Y('Noter au carnet','Deftere yaz','Put it in the book')}</button><button class="bt" id="cr-n" type="button" data-a="refus">${Y('Refuser','Veresiye yok','Refuse')}</button></div></div>`; }
  return `<div class="boite"><div class="port">${D.personne(c.qui,'bof')}<div><h2>${Y('Il manque 5 ₺','5 ₺ eksik','5 ₺ short')}</h2><p>${Y(`${c.g.n} a ${L(c.pay.donne)}, il faut ${L(t)}.`,`${c.g.n}: cebinde ${L(c.pay.donne)} var, tutar ${L(t)}.`,`${c.g.n} has ${L(c.pay.donne)}, the total is ${L(t)}.`)}</p></div></div><div class="rang"><button class="bt oui" id="co-o" type="button" data-a="offrir">${Y('Offrir les 5 ₺','5 ₺ benden olsun','Let the 5 ₺ go')}</button><button class="bt" id="co-n" type="button" data-a="tantpis">${Y('Refuser la vente','Satma','Refuse the sale')}</button></div></div>`; };
const plusThe=()=>!J.the&&B().actif&&!J.recharge;
const divers=()=>{ peint($('b-the'),`${D.the}<span>${Y('Thé : ','Çay: ','Tea: ')}${plusThe()?'+2':J.the}</span>`); $('b-the').disabled=!J.the&&!plusThe(); peint($('eponge'),D.eponge); $('eponge').ariaLabel=Y('Nettoyer le comptoir','Tezgâhı sil','Clean the counter'); };
const viseBut=()=>{ const b=S.but; if(J.butDit||!b||!PL.compte(b)||!PL.butOk(b,J.stats)) return; J.butDit=1; X.fete(); astuce(Y(`Objectif du jour réussi : +${L(b.prime)} ce soir.`,`Günün hedefi tamam: Bu akşam +${L(b.prime)}.`,`Daily goal reached: +${L(b.prime)} tonight.`),4); };
const tout=()=>{ viseBut(); hud(); gens(); bulle(); comptoir(); panier(); cote(); divers(); volet(); };
const somme=c=>c.rendu.reduce((a,b)=>a+b,0)+(c.gum?5:0);
const enMain=()=>{ const c=J?.file[0]; return c?.etat=='paie'&&c.encaisse&&c.pay.type!='credit'?c.pay.donne-c.rendu.reduce((a,b)=>a+b,0):0; }; // argent déjà dans le tiroir, vente pas encore conclue

let num=0;
const neuf=c=>Object.assign(c,{id:++num,pose:[],sac:[],rendu:[]});
const accueil=c=>{ if(c.vu) return; c.vu=1; const e=M.evenement(S.day); c.dit=au(c.qui=='fatma'?T.panier:e.bay?T.bay:e.ram&&Math.random()<.4?T.ram:J.t<.2?T.matin:J.t>.8?T.soir:T.salut); };
const arrive=()=>{ let c; do c=M.client(S); while(J.file.some(x=>x.qui==c.qui)); neuf(c); // jamais deux fois la même personne dans la file
  if(!c.items.length){ J.stats.partis++; M.aime(S,-.6); astuce(Y(`${c.g.n} : « Çok pahalı! » Trop cher, ${P[c.cher].n}.`,`${c.g.n}: “${P[c.cher].n} çok pahalı!”`,`${c.g.n}: “Çok pahalı!” Too expensive, ${P[c.cher].n}.`)); X.non(); return; }
  if(J.file.length>=5){ J.stats.partis++; M.aime(S,-.5); astuce(Y('La file est trop longue : quelqu’un est reparti.','Kuyruk çok uzun, biri beklemeden gitti.','The queue is too long: someone left.')); return; }
  if(c.cher) astuce(Y(`${c.g.n} trouve ${P[c.cher].n} trop cher et n’en prend pas.`,`${c.g.n}: “${P[c.cher].n} pahalıymış, kalsın.”`,`${c.g.n} finds ${P[c.cher].n} too expensive and skips it.`));
  J.file.push(c); accueil(J.file[0]); X.porte(); tout(); guide('poser');
  if(S.day==1&&num==4) astuce(Y('Un thé offert redonne de la patience à toute la file.','Çay ikram edersen bütün kuyruk daha sabırlı olur.','A free tea gives the whole queue more patience.'),7); };
// Le client s'en va, avec ou sans son sac
const depart=(c,avec)=>{ const e=c.el; if(!e?.isConnected) return; e.dataset.part=1; e.style.zIndex=12; if(avec) e.insertAdjacentHTML('beforeend',`<div class="porte">${D.sac(c.sac,true)}</div>`);
  e.animate([{transform:'translateX(-50%)'},{transform:'translateX(-50%)',offset:.25},{transform:'translateX(-290%)'}],{duration:850,easing:'ease-in'}).onfinish=()=>e.remove(); };
const sort=c=>{ if(c==J.p){ J.p=null; J.sel='file'; } else J.file.shift(); if(J.file[0]) accueil(J.file[0]); tout(); };
const pars=(c,m)=>{ for(const i of c.items){ for(const e of i.lots) M.rend(S,i.k,e); J.ray[i.k]=Math.min(FACE,J.ray[i.k]+i.lots.length); } if(c.gum) M.rend(S,'sakiz',c.gum); J.stats.partis++; if(m) astuce(m); if(c==J.p){J.p=null;J.sel='file';} else { depart(c); J.file.splice(J.file.indexOf(c),1); } if(J.file[0]) accueil(J.file[0]); X.non(); tout(); };
const vend=(c,recu,msg)=>{ const t=M.total(S,c); S.cash+=recu; J.stats.ventes+=t; J.stats.servis++; for(const i of c.items){ J.stats.cout+=i.q*P[i.k].c; J.stats.vendus[i.k]=(J.stats.vendus[i.k]||0)+i.q; } B().vibre('vente'); M.satisfait(S,c); const m=au(T.merci); if(msg) flot(msg); else astuce(`${c.g.n}: ${dire(m)}`,2.5); X.sac(); if(c!=J.p) depart(c,true);
  if(J.taches.length<5&&Math.random()<(M.evenement(S.day).pluie?.5:.28)){ J.taches.push({id:++num,x:6+Math.random()*78,y:14+Math.random()*52,s:90}); if(J.taches.length>=2) guide('tache'); }
  sort(c); };

// Prendre un article sur l'étagère : il est posé sur le comptoir, puis on le glisse dans le sac
const prend=k=>{ if(!actif()&&J.p){ J.sel='pan'; accueil(J.p); tout(); } const c=actif(); // personne au comptoir : on sert le panier
  if(!M.qte(S,k)){ X.non(); if(c) astuce(Y(`Plus de ${P[k].n} en stock. Dis « Yok » au client.`,`${P[k].n} bitti. Müşteriye “Yok” de.`,`${P[k].n}: out of stock. Say “Yok” to the customer.`)); return; }
  if(!J.ray[k]){ J.ray[k]=Math.min(FACE,M.qte(S,k)); X.carton(); cote(); return true; }
  if(!c){ astuce(Y('Personne au comptoir pour le moment.','Şu an tezgâhta kimse yok.','Nobody at the counter right now.'),2); return; } if(c.etat!='commande'||c.pese) return;
  const i=c.items.find(i=>i.k==k&&!fini(i));
  if(!i){ c.pat-=7; c.dit=T.faux[0]; X.non(); const b=$('r-'+k); b.classList.remove('faux'); void b.offsetWidth; b.classList.add('faux'); bulle(); return; }
  if(PESE[k]){ const n=Math.min(i.q-i.got,M.qte(S,k)); c.pese={k,n,but:PESE[k]*n,g:0,v0:0,sur:[],cag:Array.from({length:8},tomate)}; X.pose(); guide('peser'); tout(); return true; }
  tire(i,1); X.pose(); c.pose.push({k,n:1}); suite(c); if(c!=J.p) guide('ensac'); return true; };
const tomate=()=>100+(Math.random()*10|0)*10;
const tire=(i,n)=>{ while(n--){ i.lots.push(M.prend(S,i.k)); i.got++; J.ray[i.k]=Math.max(0,J.ray[i.k]-1); } if(!J.ray[i.k]&&M.qte(S,i.k)) guide('carton'); };
const range=(c,k)=>{ if(LOURD.has(k)&&!c.casse&&c.sac.some(x=>FRAGILE.has(x))){ c.casse=1; M.aime(S,-.4); c.pat-=5; const f=c.sac.find(x=>FRAGILE.has(x)); c.dit=T.lourd[0]; astuce(Y(`${P[k].n} a écrasé ${P[f].n}. Mets toujours le plus lourd au fond du sac.`,`${P[k].n}, altındaki ürünü ezdi: ${P[f].n}. Ağır olanı hep en alta koy.`,`${P[k].n} squashed ${P[f].n}. Always put the heaviest at the bottom of the bag.`),6); X.non(); }
  c.sac.push(k); X.sac(); };
const suite=c=>{ if(!c.items.every(fini)||c.pose.length||c.pese){ tout(); return; }
  if(c==J.p){ c.pay={type:'exact',donne:M.total(S,c)}; c.encaisse=true; c.etat='paie'; tout(); guide('panier'); return; }
  const p=c.pay=M.paiement(S,c); if(p.type=='credit'||p.type=='court'){ c.etat=p.type; c.dit=T[p.type][0]; if(p.type=='court') paye(c); tout(); return; }
  c.dit=T[p.type][0]; regle(c); };
const regle=c=>{ c.etat='paie'; c.encaisse=false; paye(c); tout(); guide(c.pay.type=='carte'?'carte':'argent'); };
// Le bras du client pose l'argent sur le comptoir
const paye=c=>{ const q=D.QUI[c.qui], Z=$('mains'), b=document.createElement('div'); b.className='bras'; b.innerHTML=D.bras(q.s,q.v); Z.replaceChildren(b);
  const s=$('scene'), W=s.offsetWidth, H=s.offsetHeight, hc=$('comptoir').offsetHeight, x=W*.385, y=H-hc-H*.06, dx=W*.69-x, dy=H-hc*.6-y, a=-Math.atan2(dx,dy)*57.3, R=k=>`rotate(${a}deg) scaleY(${k})`; // de l'épaule jusqu'au tapis
  b.style.cssText=`left:${x}px;top:${y}px;height:${Math.hypot(dx,dy)}px`; b.animate([{transform:R(.2),opacity:0},{transform:R(.45),opacity:1,offset:.12},{transform:R(1),offset:.42},{transform:R(1),offset:.6},{transform:R(.45),opacity:1,offset:.9},{transform:R(.2),opacity:0}],{duration:950,easing:'ease-in-out'}).onfinish=()=>b.remove();
  const l=c.pay.type=='carte'?[0]:decoupe(c.pay.donne).slice(0,6); l.forEach((n,i)=>setTimeout(()=>{ if(J&&!pause) n==5?X.piece():X.billet(); },330+i*90)); };
const vuePause=()=>{ ecran(`<div class="centre"><div class="carte"><h2>${Y('Pause','Mola','Pause')}</h2>${TACT?'':`<p>${Y('Quand un client paie, Entrée encaisse, les touches 1 à 6 posent la monnaie, Retour arrière reprend la dernière et Entrée donne le sac. T sert le thé, C ouvre le panier, P met en pause.','Müşteri para verince Enter parayı kasaya koyar, 1-6 tuşları para üstünü sayar, Backspace sonuncuyu geri alır, Enter poşeti verir. T çay ikram eder, C sepete geçer, P oyunu duraklatır.','When a customer pays, Enter puts the money in the till, keys 1 to 6 count out change, Backspace takes the last one back and Enter hands over the bag. T serves tea, C switches to the basket, P pauses.')}</p>`}${S.but?`<p class="but"><b>${Y('Objectif','Hedef','Goal')}</b> ${Y(...PL.butTexte(S.but,L))}${PL.compte(S.but)?` <span>${Math.min(S.but.n,PL.butVal(S.but,J.stats))} / ${S.but.n}</span>`:''}</p>`:''}<p>${Y('La partie est enregistrée chaque matin. Si tu quittes maintenant, tu recommenceras cette journée.','Oyun her sabah kaydedilir. Şimdi çıkarsan bu güne baştan başlarsın.','The game is saved every morning. If you quit now, you’ll start this day again.')}</p><div class="rang"><button class="bt go" data-a="pause" type="button">${Y("Reprendre","Devam et",'Resume')}</button><button class="bt" data-a="titre" type="button">${Y('Quitter vers le titre','Ana ekrana dön','Quit to title')}</button></div><div class="rang"><button class="bt" data-a="reglages" type="button">${Y('Réglages','Ayarlar','Settings')}</button><button class="bt" data-a="aide" type="button">${Y('Comment jouer','Nasıl oynanır?','How to play')}</button></div></div></div>`,true); $('ecran').querySelector('.go').focus(); };
// Plus de thé : une vidéo contre deux tournées, une fois par jour
const demandeThe=rate=>{ pause=true; X.musique(''); ecran(`<div class="centre"><div class="carte"><h2>${Y('La théière est vide','Demlik boşaldı','The teapot is empty')}</h2><p>${rate?Y('Aucune vidéo disponible pour le moment.','Şu an video yok.','No video available right now.'):B().sansPub?Y('Ton pack Sans pub t’offre deux tournées de plus.','Reklamsız paketin sana iki tur çay daha veriyor.','Your No Ads pack gives you two more rounds.'):Y('Regarde une courte pub et reçois deux tournées de thé.','Kısa bir reklam izle, iki tur çay kazan.','Watch a short ad and get two rounds of tea.')}</p><div class="rang">${rate?'':`<button class="bt oui" data-a="recharge" type="button">${B().sansPub?'':E.film}${Y('Remplir la théière','Demliği doldur','Refill the teapot')}</button>`}<button class="bt" data-a="pause" type="button">${Y('Reprendre la journée','Güne devam et','Back to the day')}</button></div></div></div>`,true); };
const ACT={
  prend,
  ensac(i){ const c=actif(), x=c?.pose[i]; if(!x||c.etat!='commande') return; c.pose.splice(i,1); for(let n=0;n<x.n;n++) range(c,x.k); suite(c); return true; },
  // article posé sur le comptoir, remis en rayon
  retour(i){ const c=actif(), x=c?.pose[i]; if(!x) return; c.pose.splice(i,1); const it=c.items.find(y=>y.k==x.k); for(let n=0;n<x.n;n++) M.rend(S,x.k,it.lots.pop()); it.got-=x.n; J.ray[x.k]=Math.min(FACE,J.ray[x.k]+x.n); X.pose(); tout(); return true; },
  tomate(i){ const x=actif()?.pese; if(!x||x.sur.length>14) return; x.sur.push(x.cag[i]); x.g+=x.cag[i]; x.cag[i]=tomate(); X.pose(); cote(); return true; },
  otetomate(){ const x=actif()?.pese; if(!x?.sur.length) return; x.g-=x.sur.pop(); X.pose(); cote(); },
  repose(){ const c=actif(); if(c?.pese){ c.pese=null; X.pose(); tout(); } },
  emballe(){ const c=actif(), x=c?.pese; if(!x) return; if(x.g<x.but*.95){ if(x.g){ c.pat-=6; c.dit=T.tarti[0]; bulle(); } X.non(); return; }
    const trop=x.g/x.but-1; if(trop>.3){ const p=Math.round(trop*x.n*P[x.k].c); S.cash-=p; J.stats.cout+=p; M.aime(S,.3); astuce(Y(`Tu as offert ${x.g-x.but} g de trop : ${L(p)} de marchandise en moins.`,`${x.g-x.but} g fazla verdin: ${L(p)} zarar.`,`You gave ${x.g-x.but} g too much: ${L(p)} of goods lost.`)); }
    c.pese=null; tire(c.items.find(i=>i.k==x.k),x.n); c.pose.push({k:x.k,n:x.n,g:x.g}); X.the(); suite(c); },
  yok(){ const c=actif(); let n=0; for(const i of c.items) if(!fini(i)&&!M.qte(S,i.k)){ i.q=i.got; n++; } J.stats.manque+=n; M.aime(S,-.4*n); c.pat-=6; c.items=c.items.filter(i=>i.q); c.dit=T.yok[0];
    if(!c.items.length) pars(c,Y(`${c.g.n} repart les mains vides.`,`${c.g.n} eli boş dönüyor.`,`${c.g.n} leaves empty-handed.`)); else suite(c); },
  encaisse(){ const c=actif(); if(c?.etat!='paie'||c.encaisse) return; c.encaisse=true; const ty=c.pay.type; if(ty=='carte') X.bip(); else X.caisse(); flot('+'+L(c.pay.donne)); tout(); guide(ty=='billet'?'monnaie':'donner'); return true; },
  note(k){ const c=actif(); if(c?.etat!='paie'||c.pay.type!='billet'||c.rendu.length>14) return; if(!c.encaisse){ guide('argent'); X.non(); return; } c.rendu.push(+k); k==5?X.piece():X.billet(); hud(); comptoir(); cote(); return true; },
  reprend(i){ const c=actif(); if(c?.etat!='paie'||!c.rendu.length) return; c.rendu.splice(i??-1,1); X.billet(); hud(); comptoir(); cote(); return true; },
  gum(){ const c=actif(), e=c?.etat=='paie'&&!c.gum&&M.prend(S,'sakiz'); if(e){ c.gum=e; X.pose(); comptoir(); cote(); } },
  // donner le sac au client : la vente est conclue
  donner(){ const c=actif(); if(!c||c==J.p) return; if(c.etat=='commande'){ astuce(c.pose.length?Y('Mets d’abord dans le sac ce qui est sur le comptoir.','Önce tezgâhtakileri poşete koy.','First put what’s on the counter in the bag.'):Y('Il manque encore des articles dans le sac.','Poşette eksik ürün var.','Some items are still missing from the bag.'),3); return; }
    if(c.etat!='paie') return; if(!c.encaisse){ astuce(Y('Range d’abord l’argent du client.','Önce müşterinin parasını kasaya koy.','Take the customer’s payment first.'),3); X.non(); return; }
    const p=c.pay; if(p.type=='credit'){ vend(c,0,Y(L(p.t)+' au carnet','Deftere: '+L(p.t),L(p.t)+' on credit')); return true; } if(p.type!='billet'){ vend(c,p.donne); return true; }
    const du=p.donne-M.total(S,c), s=somme(c), n=s-(c.gum?5:0);
    if(s<du){ c.rate=1; c.pat-=12; B().vibre('non'); c.dit=T.eksik[0]; X.non(); bulle(); return; }
    if(s==du&&!c.rate) J.stats.juste++; let r=p.donne-n, m=''; if(s>du){ if(Math.random()<.5){ r+=s-du; m=`${c.g.n}: ${dire(T.fazla[0])} ${Y('L’argent t’est rendu.','Fazlasını geri verdi.','You get the extra money back.')}`; } else m=Y(`Tu as rendu ${L(s-du)} de trop.`,`${L(s-du)} fazla verdin.`,`You gave ${L(s-du)} too much.`); }
    if(c.gum&&!c.g.enfant){ M.aime(S,-.5); m||=`${c.g.n}: ${dire(T.sakiz[0])}`; }
    vend(c,r); if(m) astuce(m,5); return true; },
  lever(){ const c=J?.p; if(c?.etat!='paie') return; const b=$('panier').cloneNode(true); b.removeAttribute('id'); b.className='monte'; $('scene').append(b); b.animate([{},{transform:'translateY(-110%)'}],{duration:600,easing:'ease-in',fill:'forwards'}).onfinish=()=>b.remove();
    vend(c,c.pay.donne+5,'+'+L(c.pay.donne+5)); J&&J.stats.panier++; X.panier(); astuce(Y('Fatma Nine a laissé 5 ₺ de pourboire dans le panier.','Fatma Nine sepete 5 ₺ bahşiş bırakmış.','Fatma Nine left a 5 ₺ tip in the basket.')); return true; },
  eponge(){ const t=J?.taches[0]; if(!t||pause) return; frotte(t,99); },
  volet(){ if(!J?.volet||pause) return; const o=J.volet=='ouvrir', v=$('volet'); X.volet(); v.style.transform=o?'translateY(-101%)':'none';
    if(o){ J.volet=null; setTimeout(()=>{ if(J&&!J.volet) v.hidden=true; },420); X.porte(); X.musique(S.up.radyo?'radio':''); if(S.day==1) astuce(Y('Bienvenue ! Ton premier client arrive.','Hoş geldin! İlk müşterin geliyor.','Welcome! Your first customer is on the way.')); }
    else { const j=J.stats; J.volet=null; setTimeout(()=>{ v.hidden=true; },420); j.taches=J.taches.length; J=null; const R=palmares(), b=PL.soir(S,M.soir(S,j),R); b.bonus=Math.max(30,Math.round(b.ventes*.12/5)*5); ecrire(CLE+'-palmares',R); if(b.badges.length||b.but?.ok) X.fete(); bilan(b);
      // Pub entre deux jours : à la fermeture, avant le bouton « Jour suivant » (règle d'AdMob), et jamais le lendemain d'une vidéo regardée
      if(B().actif&&!B().sansPub&&b.jour>2&&b.jour%2==0&&!b.fini&&!videoHier) pub(()=>B().entre()); } return true; },
  credit(){ const c=actif(), t=M.total(S,c); if(c.etat!='credit') return; M.inscrit(S,c.qui,t); J.stats.credit+=t; M.aime(S,.5); c.pay={type:'credit',donne:0,t}; c.etat='paie'; c.encaisse=true; X.crayon(); tout(); guide('donner'); },
  refus(){ const c=actif(); if(Math.random()<.5){ astuce(Y(`${c.g.n} soupire, puis trouve l’argent.`,`${c.g.n} iç çekti, sonra parayı buldu.`,`${c.g.n} sighs, then finds the money.`)); c.pay={type:'exact',donne:M.total(S,c)}; c.dit=T.exact[0]; regle(c); } else { M.aime(S,-1*(c.g.vexe||1)); pars(c,Y(`${c.g.n} repart en boudant.`,`${c.g.n} küsüp gitti.`,`${c.g.n} leaves in a huff.`)); } },
  offrir(){ const c=actif(); M.aime(S,1.2); c.pay={type:'exact',donne:c.pay.donne}; c.etat='paie'; c.encaisse=false; c.dit=T.merci[0]; tout(); astuce(Y('Un petit geste que tout le quartier va raconter.','Bu iyiliğini bütün mahalle konuşacak.','A small kindness the whole neighbourhood will talk about.')); },
  tantpis(){ const c=actif(); M.aime(S,-.8); pars(c,Y(`${c.g.n} repart tête basse.`,`${c.g.n} başını eğip gitti.`,`${c.g.n} walks away sadly.`)); },
  the(){ if(!J||pause) return; if(plusThe()){ demandeThe(); return; } if(!J.the) return; if(!J.file.length){ astuce(Y('Garde ton thé pour quand il y aura du monde.','Çayı müşteri varken ikram et.','Save your tea for when there are customers.'),2); return; } J.the--; J.stats.the++; for(const c of J.file) c.pat=Math.min(100,c.pat+40); J.file[0].dit=T.the[0]; X.the(); tout(); },
  async recharge(){ const j=J; if(!j||j.recharge) return; const ok=B().sansPub||await pub(()=>B().video()); if(J!=j) return; if(ok){ j.recharge=1; j.the=2; X.the(); if(pause) ACT.pause(); tout(); } else demandeThe(true); },
  chat(){ if(!J||pause) return; X.chat(); $('b-chat').innerHTML=D.chat(false); $('b-chat').animate([{},{transform:'translateY(-6px) scale(1.04)'},{}],260); if(!J.chat){ J.chat=true; S.chat=1; J.stats.chat=1; M.aime(S,.6); astuce(Y('Duman ronronne. Cette nuit, il surveillera les souris.','Duman mırlıyor. Bu gece fareleri o kollayacak.','Duman purrs. Tonight he’ll keep an eye out for mice.')); } },
  panier(){ if(!J?.p||pause) return; if(J.sel=='pan'&&J.p.etat=='paie') return ACT.lever(); J.sel=J.sel=='pan'?'file':'pan'; accueil(actif()||J.p); X.pose(); tout(); },
  // menus
  plein(){ window.PC?.plein(); }, quitter(){ window.PC?.quitter(); }, appli(){ ouvre(E.appli); if(location.hash!='#app') history.replaceState(null,'','#app'); }, ferme, reglages(){ ouvre(E.reglages); }, aide(){ ouvre(E.aide); }, badges(){ ouvre(E.badges); }, sanspub(){ ouvre(()=>E.sanspub()); },
  confid(){ B().lien(SITE+'confidentialite.html#'+reg.lang); }, revoir(){ B().revoir(); }, vib(){ reg.vib=!reg.vib; ecrire(CLE+'-reglages',reg); B().vibre('vente'); revoit(); },
  async acheter(){ if(occupe) return; const r=await pub(()=>B().acheter()); if(r=='ok'){ X.fete(); revoit(); } else if(r=='attente') E.sanspub(Y('Paiement en attente. Le pack s’activera dès qu’il sera validé.','Ödeme bekleniyor. Onaylanınca paket açılacak.','Payment pending. The pack will switch on once it’s approved.')); else if(r!='annule') E.sanspub(Y('L’achat n’a pas abouti. Rien ne t’a été débité par le jeu.','Satın alma tamamlanamadı. Oyun senden para çekmedi.','The purchase didn’t go through. The game has not charged you.')); },
  async restaurer(){ if(occupe) return; const ok=await pub(()=>B().restaurer()); ok?revoit():E.sanspub(Y('Aucun achat trouvé sur ce compte.','Bu hesapta satın alma bulunamadı.','No purchase found on this account.')); },
  deco(k){ const d=PL.DECO[k]; if(S.deco?.[k]||S.cash<d.p) return; S.cash-=d.p; (S.deco??={})[k]=1; M.aime(S,3); X.caisse(); refait(); },
  store(k){ const x=PL.STORES[k]; if(x.p&&!S.stores?.[k]){ if(S.cash<x.p) return; S.cash-=x.p; (S.stores??={})[k]=1; M.aime(S,2); X.caisse(); } else X.pose(); S.store=k; refait(); },
  choix(i){ const r=PL.RECITS.find(x=>x.id==recId), c=r.c[i]; if(S.recits?.[r.id]||!PL.peut(S,c)) return; choixFait=+i; PL.choisit(S,r,choixFait); c.rep<0?X.non():X.fete(); sauve('matin'); recit(); },
  suiterecit(){ cmd=M.conseils(S); matin(); },
  // Bonus du soir et deuxième chance : une vidéo, ou offert avec le pack
  async bonus(){ const b=bil; if(!b||b.pris||occupe) return; const v=!B().sansPub, ok=!v||await pub(()=>B().video()); if(bil!=b||!S) return; if(ok){ b.pris=1; b.vu=v; S.cash+=b.bonus; b.cash=S.cash; X.caisse(); b.rate=0; } else b.rate=1; bilan(b); },
  async secours(){ const b=bil; if(!b||S.sauve||occupe) return; const v=!B().sansPub, ok=!v||await pub(()=>B().video()); if(bil!=b||!S) return; if(!ok){ fin(true,true,true); return; } S.sauve=1; b.vu=v; b.secours=Math.ceil((500-S.cash)/100)*100; S.cash+=b.secours; b.cash=S.cash; b.fini=false; X.caisse(); bilan(b); },
  onglet(k){ onglet=k; refait(); }, conseil(){ cmd=M.conseils(S); refait(); }, hier(){ cmd={...S.hier}; refait(); }, vider(){ cmd={}; refait(); },
  prix(k,v){ S.price[k]=Math.max(Math.ceil(P[k].c/5)*5,Math.min(P[k].p*2,S.price[k]+ +v)); refait(); },
  achat(k){ if(S.up[k]||S.cash<UP[k].c) return; S.cash-=UP[k].c; S.up[k]=1; X.caisse(); refait(); },
  relance(k){ const a=M.relance(S,k); nouv=[['msg',a?Y(`${G[k].n} a payé ses ${L(a)}.`,`${G[k].n} borcunu ödedi: ${L(a)}.`,`${G[k].n} paid the ${L(a)}.`):Y(`${G[k].n} n’a rien payé et l’a mal pris.`,`${G[k].n} ödemedi, üstelik alındı.`,`${G[k].n} paid nothing and took it badly.`)]]; a?X.caisse():X.non(); refait(); },
  efface(k){ const d=S.dettes[k]; M.aime(S,Math.min(8,d.a/35)); nouv=[['msg',Y(`Tu as effacé la dette de ${G[k].n}. Le quartier t’admire.`,`${G[k].n} artık borçlu değil. Mahalle seni takdir ediyor.`,`You cancelled the debt of ${G[k].n}. The neighbourhood admires you.`)]]; d.a=0; S.efface=1; refait(); },
  ouvrir, demain(){ if(occupe) return; const suite=()=>{ nouv=M.matin(S); cmd=M.conseils(S); onglet='cmd'; if(S.day==15&&!reg.avis&&S.rep>=50){ reg.avis=1; ecrire(CLE+'-reglages',reg); B().avis(); } debutJour(); };
    // une pub un soir sur deux, jamais les deux premiers jours ni juste après une vidéo choisie
    videoHier=!!bil?.vu; suite(); },
  nouveau(){ nomT=lire(CLE)?.S.nom||'Bizim Bakkal'; ouvre(()=>{ nomT=$('nom')?.value??nomT; E.nouvelle(esc(nomT),modeT,!!lire(CLE)); }); }, mode(k){ modeT=k; revoit(); },
  lancer(){ pile=[]; videoHier=false; S=M.nouveau($('nom').value.trim(),modeT); cmd=M.conseils(S); nouv=[]; onglet='cmd'; matin(); },
  reprendre(){ const g=lire(CLE); S=g.S; nouv=g.nouv||[]; cmd=S.cmd||{}; if(g.phase=='bilan') bilan(g.plus); else if(g.phase=='recit'&&PL.recit(S)) debutJour(); else matin(); },
  titre, anim(){ reg.anim=!reg.anim; ecrire(CLE+'-reglages',reg); reglages(); if(pile.length) revoit(); }, son(){ reg.son=!reg.son; ecrire(CLE+'-reglages',reg); reglages(); if(pile.length) revoit(); },
  pause(){ if(!J||occupe) return; pile=[]; pause=!pause; X.musique(!pause&&S.up.radyo?'radio':''); if(!pause){ ecran(''); return; } vuePause(); },
  lang(l){ if(!LANGUES[l]) return; reg.lang=l; ecrire(CLE+'-reglages',reg); reglages(); if(J){ mode=''; tout(); if(pause) revoit(); } else if(pile.length) revoit(); else vue?.(); },
  suitefin(){ fin($('ecran').dataset.f=='1'); }, libre(){ ACT.demain(); },
  recommence(){ try{localStorage.removeItem(CLE)}catch(e){} titre(); },
};

// ---- Soir
const bilan=b=>{ vue=()=>bilan(b); J=null; bil=b; X.musique('menu'); hud(); sauve('bilan',b); const l=(n,v)=>`<div><span>${n}</span><b>${v}</b></div>`, net=b.ventes-b.cout-b.perte-b.salaire-b.loyer;
  ecran(`<div class="centre"><div class="carte"><h2>${Y(`La boutique ferme, jour ${b.jour}`,`Dükkân kapandı, ${b.jour}. gün`,`The shop closes, day ${b.jour}`)}</h2><div class="big">${Y(`${L(b.ventes)} de ventes`,`${L(b.ventes)} satış`,`${L(b.ventes)} in sales`)}</div><div class="cpt">${l(Y('Clients servis','Hizmet verilen müşteri','Customers served'),b.servis)}${b.partis?l(Y('Clients repartis sans rien','Eli boş giden müşteri','Customers who left with nothing'),b.partis):''}${b.manque?l(Y('Produits manquants','Eksik çıkan ürün','Missing products'),b.manque):''}${l(Y('Achat des produits vendus','Satılan malın maliyeti','Cost of goods sold'),'− '+L(b.cout))}${b.perte?l(Y(`Périmé, jeté (${b.jete})`,`Bozulup atılan (${b.jete})`,`Expired, thrown away (${b.jete})`),'− '+L(b.perte)):''}${b.salaire?l(Y('Salaire de l’apprenti','Çırağın yevmiyesi','Apprentice’s wage'),'− '+L(b.salaire)):''}${b.loyer?l(Y('Loyer','Kira','Rent'),'− '+L(b.loyer)):''}<div class="gr"><span>${Y('Résultat du jour','Günün kârı','Today’s result')}</span><span>${L(net)}</span></div>${b.credit?l(Y('Dont noté au carnet','Deftere yazılan','Of which on credit'),L(b.credit)):''}${l(Y('En caisse','Kasada','Cash in hand'),L(b.cash))}</div>
  ${b.souris?`<p>${Y(`<b>Des souris ont mangé ${b.souris.q} ${P[b.souris.k].n}.</b> Caresse Duman demain pour qu’il monte la garde.`,`<b>Fareler ${b.souris.q} ${P[b.souris.k].n} yemiş.</b> Yarın Duman’ı sev de nöbet tutsun.`,`<b>Mice ate ${b.souris.q} ${P[b.souris.k].n}.</b> Stroke Duman tomorrow so he stands guard.`)}</p>`:''}${b.pret?`<p>${Y(`<b>La caisse était vide.</b> Ton oncle te prête ${L(b.pret)} pour tenir. Il ne le fera qu’une fois.`,`<b>Kasa boşalmıştı.</b> Amcan sana destek oldu: ${L(b.pret)}. Bunu yalnızca bir kez yapar.`,`<b>The till was empty.</b> Your uncle lends you ${L(b.pret)} to keep going. He’ll only do it once.`)}</p>`:''}
  ${b.but?`<p class="but ${b.but.ok?'oui':'rate'}"><b>${b.but.ok?Y('Objectif réussi','Hedef tamam','Goal reached'):Y('Objectif manqué','Hedef kaçtı','Goal missed')}</b> ${Y(...PL.butTexte(b.but,L))}${b.but.ok?` <span>+${L(b.but.prime)}</span>`:''}</p>`:''}${(b.badges||[]).map(k=>PL.BADGES.find(x=>x.k==k)).map(x=>`<div class="gagne"><span class="med">${E.icone(x.i)}</span><div><small>${Y('Nouveau badge','Yeni rozet','New badge')}</small><b>${Y(...x.n)}</b></div></div>`).join('')}${b.secours?`<p>${Y(`<b>Le quartier s’est cotisé : ${L(b.secours)}.</b> Cette fois, garde le loyer de côté.`,`<b>Mahalle aralarında para topladı: ${L(b.secours)}.</b> Bu sefer kirayı kenara ayır.`,`<b>The neighbourhood chipped in: ${L(b.secours)}.</b> This time, set the rent aside.`)}</p>`:''}
  ${B().actif&&b.jour>1&&!b.fini&&b.bonus?b.pris?`<p class="but oui"><b>${Y('Pourboires','Bahşişler','Tips')}</b> +${L(b.bonus)}</p>`:`<button class="bt oui" type="button" data-a="bonus">${B().sansPub?'':E.film}${B().sansPub?Y(`Pourboires du quartier : +${L(b.bonus)}`,`Mahallenin bahşişi: +${L(b.bonus)}`,`Neighbourhood tips: +${L(b.bonus)}`):Y(`Regarder une pub : +${L(b.bonus)}`,`Reklam izle: +${L(b.bonus)}`,`Watch an ad: +${L(b.bonus)}`)}</button>${b.rate?`<p class="petit">${Y('Aucune vidéo disponible pour le moment.','Şu an video yok.','No video available right now.')}</p>`:''}`:''}
  <button class="bt go" type="button" data-a="${b.fini||b.jour==M.FIN?'suitefin':'demain'}">${b.fini||b.jour==M.FIN?Y('Voir la suite','Sonucu gör','See what happens'):Y('Jour suivant','Ertesi gün','Next day')}</button></div></div>`,true); $('ecran').dataset.f=b.fini?1:0; };
const fin=(perdu,muet,rate)=>{ vue=()=>fin(perdu,1); const r=Math.round(S.rep), n=r>=85&&S.cash>=2000?[Y('Le cœur du quartier','Mahallenin kalbi','The heart of the neighbourhood'),Y('UCUZMAR ferme son magasin d’en face. Ici, on vient chez toi.','Karşıdaki UCUZMAR kepenk indirdi. Bu mahalle senden alışveriş ediyor.','UCUZMAR is closing its shop opposite. Around here, people come to you.')]:r>=60?[Y('Une adresse de confiance','Güvenilir bir esnaf','A shop people trust'),Y('Les voisins te saluent par ton prénom. La boutique est à toi.','Komşular seni adınla selamlıyor. Bu dükkân artık senin.','The neighbours greet you by name. The shop is yours.')]:[Y('Tu as tenu bon','Ayakta kaldın','You held on'),Y('Le mois a été dur, mais le rideau se lèvera encore demain.','Zor bir aydı, ama kepenk yarın yine açılacak.','It was a hard month, but the shutter will go up again tomorrow.')];
  if(!muet) perdu?X.non():X.fete();
  ecran(perdu?`<div class="centre"><div class="carte"><h2>${Y('Le rideau est baissé','Kepenk indi','The shutter is down')}</h2><p>${Y(`Tu as tenu ${S.day} jours, mais la caisse est vide et ton oncle ne peut plus t’aider. Conseil : garde de quoi payer le loyer avant d’acheter une amélioration.`,`${S.day} gün dayandın, ama kasa boş ve amcan artık yardım edemiyor. Tavsiye: Yenilik almadan önce kira parasını ayır.`,`You lasted ${S.day} days, but the till is empty and your uncle can’t help any more. Tip: set the rent money aside before buying an upgrade.`)}</p>${B().actif&&!S.sauve?`${rate?`<p class="petit">${Y('Aucune vidéo disponible pour le moment.','Şu an video yok.','No video available right now.')}</p>`:''}<button class="bt oui" type="button" data-a="secours">${B().sansPub?'':E.film}${Y('Deuxième chance : le quartier t’aide','İkinci şans: Mahalle yardım etsin','Second chance: the neighbourhood helps')}</button>`:''}<button class="bt go" type="button" data-a="recommence">${Y('Recommencer','Baştan başla','Start again')}</button></div></div>`
  :`<div class="centre"><div class="carte"><h2>${n[0]}</h2><p>${n[1]}</p><div class="cpt"><div><span>${Y('En caisse','Kasada','Cash in hand')}</span><b>${L(S.cash)}</b></div><div><span>${Y('Réputation','İtibar','Reputation')}</span><b>${pc(r)}</b></div><div><span>${Y('Ventes du mois','Bu ayki satış','Sales this month')}</span><b>${L(S.hist.slice(-M.FIN).reduce((a,h)=>a+h.v,0))}</b></div></div>${E.courbe(S.hist)}<div class="rang"><button class="bt go" type="button" data-a="libre">${Y('Continuer en mode libre','Serbest modda devam et','Continue in free mode')}</button><button class="bt" type="button" data-a="recommence">${Y("Nouvelle partie","Yeni oyun",'New game')}</button></div></div></div>`,true); };

// ---- Boucle
const tick=dt=>{ if(J.volet) return; J.t+=dt/DUREE; const calme=S.day==1?.55:S.day<4?.8:1;
  while(J.arr.length&&J.arr[0]<=J.t&&J.t<1){ J.arr.shift(); arrive(); }
  if(!J.p&&J.pan.length&&J.pan[0]<=J.t&&J.t<.97){ J.pan.shift(); J.p=M.client(S,Math.random,'fatma'); if(J.p.items.length){ neuf(J.p); accueil(J.p); X.panier(); astuce(Y('Fatma Nine descend son panier. '+(TACT?'Touche-le':'Clique dessus')+' pour le remplir.','Fatma Nine sepetini sarkıttı. Doldurmak için sepete '+(TACT?'dokun.':'tıkla.'),'Fatma Nine lowers her basket. '+(TACT?'Tap':'Click')+' it to fill it.'),5); tout(); } else J.p=null; }
  const v=calme*M.mode(S).pat*(S.up.radyo?.8:1)*(J.taches.length>2?1.15:1); let red=false;
  for(const c of [...J.file]){ const i=J.file.indexOf(c); c.pat-=dt*v*(i?1.2:c.pese?.9:c.etat=='commande'?1.7:1.1)*(c.g.vite||1); if(c.pat<=0){ M.aime(S,-1.2); pars(c,`${c.g.n}: ${dire(T.part[0])}`); } else if(humeur(c)!=c.h) red=true; }
  if(J.p){ J.p.pat-=dt*v*(J.sel=='pan'?.9:1.3); if(J.p.pat<=0){ M.aime(S,-1); pars(J.p,Y('Fatma Nine a remonté son panier, vide.','Fatma Nine sepetini boş çekti.','Fatma Nine pulled her basket back up, empty.')); } }
  if(S.up.cirak&&(J.cir+=dt)>2.4){ J.cir=0; const c=actif(), rang=i=>FRAGILE.has(i.k)?1:LOURD.has(i.k)?-1:0; if(c?.etat=='commande'&&!c.pese){ if(c.pose.length) ACT.ensac(0); else { const i=c.items.filter(i=>!fini(i)&&M.qte(S,i.k)).sort((a,b)=>rang(a)-rang(b))[0]; if(i){ if(!J.ray[i.k]) J.ray[i.k]=Math.min(FACE,M.qte(S,i.k)); tire(i,1); range(c,i.k); suite(c); } } } }
  if(red) gens();
  for(const c of J.file) majPat(c.el?.querySelector('.pat'),c); if(actif()) majPat($('bulle').querySelector('.pat'),actif()); if(J.p) majPat($('panier').querySelector('.pat'),J.p);
  if(ast>0&&(ast-=dt)<=0) $('astuce').hidden=true;
  const m=Math.min(780,J.t*780), hh=8+Math.floor(m/60), h=String(hh).padStart(2,'0')+':'+String(Math.floor(m%60/10)*10).padStart(2,'0'); if($('h-heure').textContent!=h) $('h-heure').textContent=h; $('h-barre').style.width=Math.min(100,J.t*100)+'%';
  const ph=J.t<.18?'matin':J.t<.68?'midi':J.t<.86?'soir':'nuitee'; if(J.ph!=ph){ $('scene').classList.remove('matin','midi','soir','nuitee'); $('scene').classList.add(J.ph=ph); }
  if(J.t>=1){ if(!J.fin){ J.fin=true; J.arr=[]; if(J.file.length||J.p) astuce(Y('21 h, c’est la fermeture. Sers les derniers clients.','Saat 21.00, kapanış vakti. Son müşterilere bak.','9 pm, closing time. Serve the last customers.'),6); } if(!J.file.length&&!J.p){ X.musique(''); J.volet='fermer'; $('astuce').hidden=true; volet(); } } };
let av=0; const boucle=n=>{ const dt=Math.min(.1,(n-av)/1000); av=n; if(J&&!pause) tick(dt); requestAnimationFrame(boucle); };

// ---- Gestes : ce qu'on peut attraper, et où on peut le lâcher
const dans=(e,x,y,m=0)=>{ if(!e||e.hidden) return false; const r=e.getBoundingClientRect(); return x>r.left-m&&x<r.right+m&&y>r.top-m&&y<r.bottom+m; };
const auClient=(x,y)=>dans($('scene'),x,y)&&y<$('comptoir').getBoundingClientRect().top+12;
const frotte=(t,px)=>{ t.s-=px; if(t.s>0){ const e=$('ta-'+t.id); if(e) e.style.opacity=t.s/90; return; } J.taches.splice(J.taches.indexOf(t),1); J.stats.frotte++; X.frotte(); if(!J.taches.length){ M.aime(S,.2); flot(Y('Tout propre !','Tertemiz!','All clean!')); } comptoir(); };
const gestes=Gestes({
  prendre(e){ const el=e.target.closest('[data-g]'); if(!J||pause||!el||el.disabled) return null; X.reveil(); const type=el.dataset.g, k=el.dataset.k, c=actif(), id=c?.id;
    if((type=='volet')!=!!J.volet) return null;
    const lar=$('sac').offsetWidth||90, o={el,type,k,id};
    if(type=='prod') return e.pointerType=='touch'?{...o,fixe:true}:null; // l'étagère se clique, elle ne se glisse pas
    else if(type=='note'||type=='rendu'){ const n=el.dataset.n||k; o.html=D.argent(n); o.w=lar*(n==5?.42:.85); }
    else if(type=='tomate'){ o.html=D.tomate(); o.w=60; }
    else if(type=='sac'||type=='argent'||type=='pose'||type=='eponge') o.html=el.innerHTML;
    else if(type=='the') o.html=D.the;
    return o; },
  bouger(p,x,y,x0,y0){ if(!J) return; if(p.type=='volet'){ const h=$('scene').offsetHeight, v=J.volet=='ouvrir'?Math.max(-1,Math.min(0,(y-y0)/h)):Math.max(-.86,Math.min(0,-.86+(y-y0)/h)); p.v=v; p.el.classList.add('tenu'); p.el.style.transform=`translateY(${v*100}%)`; if(Math.abs(v-(p.s??v))>.06||p.s==null){ p.s=v; X.maille(); } }
    else if(p.type=='panier'){ if(J.p?.etat=='paie'&&y0-y>40&&!p.fait) p.fait=ACT.lever(); }
    else if(p.type=='eponge'){ const d=Math.hypot(x-(p.x??x),y-(p.y??y)); p.x=x; p.y=y; for(const t of [...J.taches]){ const r=$('ta-'+t.id)?.getBoundingClientRect(); if(r&&Math.hypot(r.x+r.width/2-x,r.y+r.height/2-y)<r.width*.5+26) frotte(t,d); } } },
  lacher(p,x,y){ if(!J) return false; const c=actif(), pan=c&&c==J.p, but=pan?$('panier'):$('sac'), m=pan?26:34;
    if(p.type=='volet'){ p.el.classList.remove('tenu'); const o=J.volet=='ouvrir'; if(o?p.v<-.35:p.v>-.5) return ACT.volet(); p.el.style.transform=o?'':'translateY(-86%)'; return false; }
    if(p.type=='the'){ if(auClient(x,y)) ACT.the(); return false; }
    if(!c||c.id!=p.id) return false;
    if(p.type=='pose') return dans(but,x,y,m)?ACT.ensac(p.k):dans($('cote'),x,y)&&ACT.retour(p.k);
    if(p.type=='argent') return dans($('cote'),x,y)&&ACT.encaisse();
    if(p.type=='note') return dans($('scene'),x,y)&&ACT.note(p.k);
    if(p.type=='rendu') return dans($('cote'),x,y)&&ACT.reprend(p.k);
    if(p.type=='sac') return auClient(x,y)&&ACT.donner();
    if(p.type=='tomate') return dans($('balance'),x,y,20)&&ACT.tomate(p.k);
    return false; },
});

// ---- Entrées
document.addEventListener('click',e=>{ X.reveil(); const b=e.target.closest('[data-a]'); if(b&&!b.disabled) ACT[b.dataset.a](b.dataset.k,b.dataset.v); });
$('b-the').onclick=()=>ACT.the(); $('b-chat').onclick=()=>ACT.chat(); $('panier').onclick=()=>ACT.panier(); $('b-pause').onclick=()=>{X.reveil();ACT.pause()}; $('b-titre').onclick=()=>titre(); $('b-son').onclick=()=>ACT.son(); $('b-anim').onclick=()=>ACT.anim(); $('b-lang').innerHTML=optLang();
document.addEventListener('change',e=>{ if('langue' in e.target.dataset) ACT.lang(e.target.value); });
$('ecran').addEventListener('input',e=>{ const rg=e.target.dataset?.reg; if(rg){ reg[rg]=+e.target.value; X.volume(reg.mus/100,reg.eff/100); return; } const k=e.target.dataset?.k; if(!k) return; cmd[k]=0; const reste=S.cash-M.cout(cmd), q=Math.min(+e.target.value,Math.floor(reste/P[k].c)); if(q>0) cmd[k]=q; else delete cmd[k]; e.target.value=q; $('o-'+k).textContent=q; pied(); });
$('ecran').addEventListener('change',e=>{ if(e.target.dataset?.reg){ ecrire(CLE+'-reglages',reg); if(e.target.id=='eff') X.caisse(); } if(e.target.dataset?.k) sauve('matin'); });
document.addEventListener('keydown',e=>{ if(e.key=='Escape'&&pile.length){ ferme(); return; } if(pile.length||!J||e.ctrlKey||e.altKey||e.metaKey||e.repeat) return; if(e.key=='p'||e.key=='P'||e.key=='Escape'){ ACT.pause(); return; } if(pause) return;
  const n=/^(?:Digit|Numpad)([1-6])$/.exec(e.code), c=actif(); // touches physiques : marche aussi en AZERTY, sans Maj
  if(n) ACT.note(NOTES[n[1]-1]); else if(e.key=='Enter'&&c?.etat=='paie'){ e.preventDefault(); c==J.p?ACT.lever():c.encaisse?ACT.donner():ACT.encaisse(); } else if(e.key=='Backspace') ACT.reprend(); else if(e.key=='t'||e.key=='T') ACT.the(); else if(e.key=='c'||e.key=='C') ACT.panier(); });
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&J&&!pause) ACT.pause(); if(!occupe) X.veille(document.hidden); });

$('cote').addEventListener('input',e=>{ const x=J&&actif()?.pese; if(e.target.id!='couteau'||!x) return; x.g=+e.target.value; $('from').innerHTML=D.fromage(x.g/5); $('balance').innerHTML=D.balance(x.g,x.g>=x.but*.95&&x.g<=x.but*1.3,''); X.maille(); });
$('vitre').innerHTML=D.rue(); $('guir').innerHTML=D.drapeaux; $('h-coeur').innerHTML=D.coeur;
// Touche Retour du téléphone. Rend faux s'il n'y a plus rien à fermer.
const retour=()=>{ if(occupe) return true; if(pile.length){ ferme(); return true; } if(J){ ACT.pause(); return true; } if(S){ titre(); return true; } return false; };
window.Jeu={retour,revoit,PL,E,reg,sauve,palmares,get S(){return S},get J(){return J},ACT,tick,actif};
addEventListener('resize',()=>{ if(J) grille(); });
addEventListener('resize',()=>$('ecran').style.setProperty('--hh',$('hud').offsetHeight+'px'));
reglages(); titre(); requestAnimationFrame(boucle);
// L'adresse du site suivie de #app ouvre directement les téléchargements
const versAppli=()=>{ if(B().web&&location.hash=='#app'&&!J&&!$('ecran').querySelector('.tels')) ACT.appli(); }; versAppli(); addEventListener('hashchange',versAppli);
}
