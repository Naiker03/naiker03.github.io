// Règles du jeu, sans affichage : produits, clients, calendrier, argent.
// Fonctionne dans le navigateur (window.Moteur) et dans node (outils/simuler.js).
{
// n: nom turc, fr: français, c: prix d'achat, p: prix conseillé, w: demande, j: jours de conservation, g: rayon
const P = {
  ekmek:    {n:'Ekmek',    fr:'pain',            c:8,  p:15,  w:10,  j:1,  g:'base'},
  simit:    {n:'Simit',    fr:'pain au sésame',  c:7,   p:15,  w:6,   j:1,  g:'base'},
  su:       {n:'Su',       fr:'eau',             c:4,   p:10,  w:6,   j:99, g:'base'},
  gazoz:    {n:'Gazoz',    fr:'limonade',        c:16,  p:30,  w:4,   j:99, g:'base'},
  biskuvi:  {n:'Bisküvi',  fr:'biscuits',        c:11,  p:20,  w:4,   j:99, g:'base'},
  sakiz:    {n:'Sakız',    fr:'chewing-gum',     c:2,   p:5,   w:4,   j:99, g:'base'},
  makarna:  {n:'Makarna',  fr:'pâtes',           c:14,  p:25,  w:3,   j:99, g:'base'},
  cay:      {n:'Çay',      fr:'thé',             c:70,  p:115, w:2.4, j:99, g:'base'},
  cekirdek: {n:'Çekirdek', fr:'graines à croquer',c:22, p:40,  w:4,   j:99, g:'epicerie'},
  seker:    {n:'Şeker',    fr:'sucre',           c:31,  p:55,  w:2.5, j:99, g:'epicerie'},
  salca:    {n:'Salça',    fr:'concentré de tomate',c:51,p:90, w:2,   j:99, g:'epicerie'},
  yag:      {n:'Yağ',      fr:'huile',           c:67,  p:115, w:1.6, j:99, g:'epicerie'},
  sut:      {n:'Süt',      fr:'lait',            c:25,  p:45,  w:4,   j:4,  g:'frais'},
  yumurta:  {n:'Yumurta',  fr:'œufs',            c:44,  p:75,  w:3.5, j:8,  g:'frais'},
  yogurt:   {n:'Yoğurt',   fr:'yaourt',          c:47,  p:80,  w:3,   j:6,  g:'frais'},
  ayran:    {n:'Ayran',    fr:'yaourt à boire',  c:10,  p:20,  w:3.5, j:6,  g:'frais'},
  peynir:   {n:'Peynir',   fr:'fromage blanc',   c:111, p:185, w:2.2, j:9,  g:'frais'},
  sucuk:    {n:'Sucuk',    fr:'saucisson épicé', c:148, p:245, w:1.2, j:15, g:'frais'},
  domates:  {n:'Domates',  fr:'tomates',         c:24,  p:45,  w:3.5, j:3,  g:'frais'},
  gazete:   {n:'Gazete',   fr:'journal',         c:8,  p:15,  w:4,   j:1,  g:'maison'},
  deterjan: {n:'Deterjan', fr:'lessive',         c:80,  p:140, w:1.3, j:99, g:'maison'},
  kolonya:  {n:'Kolonya',  fr:'eau de Cologne',  c:59,  p:110, w:1.2, j:99, g:'maison'},
  dondurma: {n:'Dondurma', fr:'glace',           c:20,  p:40,  w:4,   j:30, g:'glace'},
  pide:     {n:'Pide',     fr:'pain du ramadan', c:17,  p:35,  w:14,  j:1,  g:'ramazan'},
  lokum:    {n:'Lokum',    fr:'loukoums',        c:70,  p:130, w:7,   j:99, g:'bayram'},
};

// h: honnêteté (chance de rembourser), cr: tendance à demander crédit, enfant, f: goûts
const G = {
  ayse:   {n:'Ayşe Teyze',  d:'La tante de tout le quartier',      h:.95, cr:.3,  f:{ekmek:3,yogurt:2,cay:2,salca:2}},
  kemal:  {n:'Kemal Dede',  d:'Retraité, lit le journal ici',      h:.9,  cr:.25, f:{gazete:5,cay:3,ekmek:2}},
  elif:   {n:'Elif',        d:'Étudiante, finit le mois aux pâtes', h:.7,  cr:.4,  f:{makarna:5,cay:2,ayran:2}},
  hasan:  {n:'Taksici Hasan',d:'Chauffeur de taxi toujours pressé', h:.55, cr:.3,  f:{simit:4,su:3,gazoz:2}, vite:1.35},
  zeynep: {n:'Zeynep Hanım',d:'Médecin, paie toujours',            h:1,   cr:.05, f:{peynir:3,sut:2,domates:3,gazete:2}},
  cemal:  {n:'Cemal Usta',  d:'Maçon du chantier voisin',          h:.8,  cr:.35, f:{ekmek:3,domates:3,ayran:3,su:2}},
  burak:  {n:'Burak',       d:'Supporter, promet beaucoup',        h:.25, cr:.5,  f:{cekirdek:5,gazoz:3}},
  nuri:   {n:'Muhtar Nuri', d:'Le maire du quartier, très susceptible', h:.4, cr:.5, f:{cay:3,seker:2,kolonya:3,gazete:3}, vexe:2.5},
  derya:  {n:'Derya',       d:'Mère de trois enfants',             h:.85, cr:.3,  f:{sut:4,yumurta:3,biskuvi:2,deterjan:3}},
  mehmet: {n:'Mehmet',      d:'9 ans, compte ses pièces',          h:1, cr:0, enfant:1, f:{sakiz:6,biskuvi:4,dondurma:6,gazoz:2,cekirdek:2}},
  selin:  {n:'Selin',       d:'7 ans, envoyée par sa mère',        h:1, cr:0, enfant:1, f:{ekmek:4,sakiz:5,sut:2,dondurma:5,lokum:3}},
};
const FATMA = {n:'Fatma Nine', d:'Descend son panier du 2e étage', h:1, cr:0, f:{ekmek:4,yogurt:2,sut:2,cay:2}};

const UP = {
  kasa:     {n:'Caisse enregistreuse', c:400,  t:'Elle affiche la monnaie à rendre : plus de calcul mental.'},
  epicerie: {n:'Rayon épicerie',       c:500,  t:'Nouveaux produits : çekirdek, şeker, salça, yağ.'},
  frais:    {n:'Vitrine réfrigérée',   c:1300, t:'Nouveaux produits : lait, œufs, yaourt, ayran, fromage, sucuk, tomates.'},
  maison:   {n:'Rayon maison et presse', c:700, t:'Nouveaux produits : journal, lessive, eau de Cologne.'},
  glace:    {n:'Bac à glaces',         c:1000, t:'Nouveau produit : dondurma. Les enfants en raffolent.'},
  raf1:     {n:'Grandes étagères',     c:600,  t:'Tu stockes jusqu’à 24 pièces par produit, au lieu de 14.'},
  raf2:     {n:'Réserve à l’arrière',  c:1500, t:'Tu stockes jusqu’à 40 pièces par produit.', q:'raf1'},
  semaver:  {n:'Samovar',              c:350,  t:'6 tournées de thé par jour au lieu de 3.'},
  radyo:    {n:'Vieille radio',        c:300,  t:'De la musique : les clients s’impatientent moins vite.'},
  tabela:   {n:'Enseigne lumineuse',   c:900,  t:'Environ 15 % de clients en plus.'},
  pos:      {n:'Terminal de carte',    c:1000, t:'Plus de la moitié des clients paient par carte, sans monnaie.'},
  cirak:    {n:'Un apprenti (çırak)',  c:1200, t:'Il va chercher des articles pour toi. Salaire : 120 ₺ par jour.'},
};
const SALAIRE = 120, FIN = 28;

const dimanche = {t:'Dimanche, petit-déjeuner', d:'Toute la rue prépare le kahvaltı : pain, simit, œufs, fromage et sucuk partent vite.', m:{ekmek:1.6,simit:2.2,yumurta:2.2,peynir:2,sucuk:2.5,domates:1.7}, a:1.1};
const chaud = {t:'Canicule', d:'38 degrés à l’ombre. Prévois de l’eau, des boissons et des glaces.', m:{su:3.2,gazoz:2.4,ayran:3,dondurma:3,cay:.6}, a:1.05};
const pluie = {t:'Pluie toute la journée', d:'Moins de passage, mais on se réchauffe : thé, pâtes, biscuits.', m:{cay:2.4,makarna:2,biskuvi:1.7,dondurma:.2,su:.5}, a:.8, pluie:1};
const derby = {t:'Soir de derby', d:'Le quartier regarde le match : gazoz et graines à croquer, surtout le soir.', m:{cekirdek:4,gazoz:3,biskuvi:1.8}, a:1.2, h:'soir'};
const ramazan = {t:'Ramazan', d:'Journée calme, puis la foule avant l’iftar. Commande beaucoup de pide.', m:{simit:.4,su:.8,cay:1.5,seker:1.6,yogurt:1.6,sakiz:.5}, a:1.05, h:'iftar', ram:1};
const bayram = {t:'Bayram', d:'C’est la fête ! Loukoums et eau de Cologne pour les visites, chewing-gums pour les enfants.', m:{kolonya:4,sakiz:2,biskuvi:1.5,cay:1.5}, a:1.3, bay:1};
const CAL = {
  1:{t:'Premier jour', d:'Le quartier vient voir qui reprend la boutique. Journée douce.', a:.75},
  3:chaud, 5:pluie, 6:derby, 7:dimanche,
  8:{t:'UCUZMAR ouvre en face', d:'La chaîne de supermarchés casse les prix. Désormais, les clients acceptent moins les prix élevés.', a:.85},
  10:{t:'Rentrée des classes', d:'Les enfants passent avant et après l’école : biscuits, chewing-gums, eau.', m:{biskuvi:2.6,sakiz:2.6,su:1.6}, a:1.15},
  12:chaud, 13:derby, 14:dimanche,
  15:{t:'Jour de paie', d:'Les salaires tombent : beaucoup de monde, et des dettes remboursées ce matin.', a:1.25, paie:1},
  16:ramazan,17:ramazan,18:ramazan,19:ramazan,20:ramazan,21:ramazan,
  22:{...ramazan, zimem:1}, 23:ramazan, 24:ramazan, 25:bayram, 26:bayram, 27:bayram,
  28:{t:'Dernier jour du mois', d:'Le dernier loyer tombe ce soir. Tout le quartier parle de ta boutique.', a:1.2},
};
const rang = j => (j-1)%FIN+1;
const evenement = j => CAL[rang(j)] || {t:'Journée ordinaire', d:'Rien de spécial : le pain le matin, le reste au fil de la journée.', a:1};
const LOYERS = [600,1100,1700,2400];
// Difficultés : pat = vitesse à laquelle les clients s'impatientent, loyer = facteur, cash = caisse de départ
const MODE = {calme:{pat:.72, loyer:.8, cash:1000}, normal:{pat:1, loyer:1, cash:800}, dur:{pat:1.22, loyer:1.25, cash:700}};
const mode = S => MODE[S?.mode] || MODE.normal;
const loyer = (j,S) => j%7 ? 0 : Math.round(LOYERS[(rang(j)/7)-1] * (1+.35*Math.floor((j-1)/FIN)) * mode(S).loyer / 10) * 10;
const prochainLoyer = j => { while(j%7) j++; return j; };

const nouveau = (nom,m) => {
  const S = {v:1, nom:nom||'Bizim Bakkal', mode:MODE[m]?m:'normal', day:1, cash:mode({mode:m}).cash, rep:35, stock:{}, price:{}, up:{}, dettes:{}, pret:0, hier:{}, hist:[], chat:1};
  for (const k in P) { S.stock[k]=[]; S.price[k]=P[k].p; }
  S.stock.su=[{q:8,e:99}]; S.stock.sakiz=[{q:10,e:99}]; S.stock.biskuvi=[{q:5,e:99}]; S.stock.makarna=[{q:4,e:99}];
  return S;
};
const vendus = S => Object.keys(P).filter(k => { const g=P[k].g, e=evenement(S.day);
  return g=='base' || S.up[g] || (g=='ramazan'&&e.ram) || (g=='bayram'&&e.bay); });
const cap = S => S.up.raf2 ? 40 : S.up.raf1 ? 24 : 14;
const qte = (S,k) => S.stock[k].reduce((a,b)=>a+b.q,0);
const ajoute = (S,k,q) => { if(q>0) S.stock[k].push({q, e:S.day+P[k].j-1}); };
const prend = (S,k) => { const l=S.stock[k]; if(!l.length) return 0; l.sort((a,b)=>a.e-b.e); const e=l[0].e; if(--l[0].q<=0) l.shift(); return e; }; // renvoie la date limite
const rend = (S,k,e) => S.stock[k].push({q:1,e});
const poids = (S,k) => P[k].w * (evenement(S.day).m?.[k] ?? 1);
const visiteurs = S => Math.round((11 + S.rep*.13) * evenement(S.day).a * (S.up.tabela?1.15:1) * (S.foule==S.day?1.25:1));

// Quantité habituelle d'un jour ordinaire (ne tient pas compte de l'évènement du jour).
const conseil = (S,k) => {
  const l=vendus(S), tot=l.reduce((a,x)=>a+P[x].w,0), v=11+S.rep*.13;
  const besoin = v*2.6*P[k].w/tot * (P[k].j==1?1.1:1.6) + 1;
  return Math.max(0, Math.min(cap(S), Math.round(besoin)) - qte(S,k));
};
const conseils = S => { // reste dans le budget, en gardant une petite réserve de pièces
  const o={}; let b=Math.max(0,S.cash-50);
  for (const k of vendus(S).sort((a,b)=>P[b].w-P[a].w)) { const q=Math.min(conseil(S,k), Math.floor(b/P[k].c)); if(q>0){o[k]=q;b-=q*P[k].c;} }
  return o;
};
const cout = o => Object.entries(o).reduce((a,[k,q])=>a+q*P[k].c,0);

const pige = (l,f,r) => { let t=l.reduce((a,x)=>a+f(x),0)*r(); for(const x of l) if((t-=f(x))<=0) return x; return l[l.length-1]; };
const heures = S => { const h=evenement(S.day).h;
  return h=='iftar' ? [.3,.3,.4,.4,.5,.6,.8,1.3,2,2.6,2.6,1,.6] : h=='soir' ? [1.2,1,.7,.7,1,.7,.6,.9,1.3,1.8,2.2,2,1] : [1.6,1.3,.8,.7,1.1,.8,.6,.9,1.3,1.3,1.3,1,.5]; };
// Heures d'arrivée, en fraction de journée (0 = 8 h, 1 = 21 h).
const arrivees = (S,r=Math.random) => { const h=heures(S), n=visiteurs(S), l=[];
  for(let i=0;i<n;i++){ const x=pige(h.map((_,i)=>i),i=>h[i],r); l.push((x+r())/13); }
  l.sort((a,b)=>a-b); l[0]=.01; for(let i=1;i<n;i++) l[i]=Math.max(l[i],l[i-1]+.012); return l; };
const paniers = (S,r=Math.random) => S.day==1 ? [.55] : Array.from({length:2+(r()<.5)},(_,i)=>.12+i*.3+r()*.18);

const client = (S, r=Math.random, qui) => {
  const e=evenement(S.day), g = qui=='fatma' ? FATMA : G[qui ??= pige(Object.keys(G), k=>G[k].enfant?(e.bay||S.day==10?2:.8):1, r)];
  const l=vendus(S).slice(), seuil=S.day>=8?1.15:1.3, items=[]; let cher=null;
  let n = 1 + (r()<.62) + (r()<.3); if(g.enfant) n=1+(r()<.35);
  while(n-- && l.length) {
    const k=pige(l, k=>poids(S,k)*(g.f[k]||1)*(g.enfant&&P[k].p>60&&!g.f[k]?.1:1)*Math.min(1.3,P[k].p/S.price[k]), r);
    l.splice(l.indexOf(k),1);
    const x=S.price[k]/P[k].p;
    if(x>seuil && r()<.3+(x-seuil)*2){ cher=k; continue; }
    items.push({k, q: P[k].p<=45 && r()<.38 ? 2 : (P[k].p<=20 && r()<.12 ? 3 : 1), got:0, lots:[]});
  }
  return {qui, g, items, cher, pat:100, etat:'commande'};
};
const total = (S,c) => c.items.reduce((a,i)=>a+i.q*S.price[i.k],0);

// Comment le client paie : exact, carte, billet (monnaie à rendre), credit, court (enfant à qui il manque 5 ₺)
const paiement = (S,c,r=Math.random) => {
  const t=total(S,c);
  if(c.qui=='fatma') return {type:'exact', donne:t};
  if(c.g.enfant && t>=10 && r()<.28) return {type:'court', donne:t-5};
  if(S.day>1 && t>=30 && r()<c.g.cr*.45) return {type:'credit', donne:0};
  if(S.up.pos && !c.g.enfant && r()<.6) return {type:'carte', donne:t};
  if(r()<.3) return {type:'exact', donne:t};
  const l=[10,20,50,100,200,300,400,500,600,800,1000,1500,2000].filter(x=>x>t);
  return {type:'billet', donne: r()<.65||!l[1] ? l[0] : l[1]};
};
const aime = (S,x) => { S.rep=Math.max(0,Math.min(100, S.rep + (x>0 ? x*(1.05-S.rep/100)*.75 : x))); };
const satisfait = (S,c) => aime(S, c.pat>60?.95:c.pat>25?.6:.2);
const inscrit = (S,qui,t) => { const d=S.dettes[qui] ??= {a:0,j:S.day,ok:0,rappel:0}; if(!d.a) d.j=S.day; d.a+=t; };
const relance = (S,qui,r=Math.random) => { const d=S.dettes[qui]; d.rappel=S.day;
  if(r()<G[qui].h*.75){ const a=d.a; S.cash+=a; d.a=0; d.ok++; return a; } aime(S,-(G[qui].vexe||1)); return 0; };

// Nuit : pertes, salaires, loyer. Renvoie le bilan. j = compteurs de la journée
const soir = (S,j) => {
  const b={...j, jour:S.day, jete:0, perte:0, salaire:0, loyer:loyer(S.day,S), souris:null, pret:0, fini:false};
  for(const k in P){ S.stock[k]=S.stock[k].filter(l=>{ if(l.e<=S.day && P[k].j<99){ b.jete+=l.q; b.perte+=l.q*P[k].c; return false; } return true; }); }
  if(!S.chat){ const l=['biskuvi','makarna','cekirdek','seker'].filter(k=>qte(S,k)>1); if(l.length && Math.random()<.5){ const k=l[0]; const q=Math.min(3,qte(S,k)); for(let i=0;i<q;i++) prend(S,k); b.souris={k,q}; } }
  S.chat=0;
  if(S.up.cirak){ b.salaire=SALAIRE; S.cash-=SALAIRE; }
  S.cash-=b.loyer;
  if(S.cash<0){ if(!S.pret){ S.pret=1; b.pret=Math.ceil((-S.cash+400)/100)*100; S.cash+=b.pret; } else b.fini=true; }
  b.cash=S.cash; b.rep=S.rep; S.hist.push({j:S.day,v:b.ventes,c:S.cash,r:Math.round(S.rep)});
  return b;
};
// Matin : nouveau jour, remboursements. Renvoie les nouvelles du matin.
const matin = (S,r=Math.random) => {
  S.day++; const e=evenement(S.day), n=[];
  if(e.zimem){ let t=0; for(const q in S.dettes){ t+=S.dettes[q].a; S.dettes[q].a=0; } S.cash+=t;
    n.push(t ? ['zimem',t] : ['zimem0',0]); }
  for(const q in S.dettes){ const d=S.dettes[q]; if(d.a>0 && r()<G[q].h*(e.paie?.95:.22)){ S.cash+=d.a; n.push([q,d.a]); d.a=0; d.ok++; } }
  return n;
};
const M = {P,G,FATMA,UP,FIN,SALAIRE,CAL,MODE,mode,poids,evenement,loyer,prochainLoyer,nouveau,vendus,cap,qte,ajoute,prend,rend,visiteurs,conseil,conseils,cout,arrivees,paniers,client,total,paiement,aime,satisfait,inscrit,relance,soir,matin};
if (typeof module!='undefined') module.exports=M; else window.Moteur=M;
}
