// Contenu qui fait durer le jeu : difficultés, objectif du jour, histoires du quartier, décoration, badges.
// Tous les textes sont des listes [français, turc, anglais]. Sans affichage : marche aussi dans node.
{
const M=typeof module!='undefined'?require('./moteur.js'):window.Moteur;
const VERSION='2.0.0';

const MODES={ // les réglages (patience, loyer, caisse) sont dans moteur.js
  calme: {n:['Tranquille','Sakin','Relaxed'], d:['Clients patients, loyers plus doux.','Müşteriler sabırlı, kiralar daha düşük.','Patient customers, lower rents.']},
  normal:{n:['Normal','Normal','Normal'], d:['L’équilibre prévu pour une première partie.','İlk oyun için ideal denge.','The right balance for a first game.']},
  dur:   {n:['Difficile','Zor','Hard'], d:['Clients pressés, loyers plus chers.','Müşteriler aceleci, kiralar daha yüksek.','Customers in a hurry, higher rents.']},
};

// ---- Objectif du jour. ok(j,b) : j = compteurs de la journée, b = bilan du soir
const BUTS={
  servir:{t:n=>[`Sers ${n} clients.`,`${n} müşteriye hizmet et.`,`Serve ${n} customers.`], n:S=>Math.max(3,Math.round(M.visiteurs(S)*.65)), v:j=>j.servis},
  ventes:{t:(n,L)=>[`Vends pour ${L(n)}.`,`${L(n)} satış yap.`,`Sell ${L(n)} worth of goods.`], n:S=>{ const l=M.vendus(S), w=l.reduce((a,k)=>a+M.P[k].w,0), m=l.reduce((a,k)=>a+M.P[k].w*S.price[k],0)/w; return Math.max(100,Math.round(M.visiteurs(S)*m*1.15/50)*50); }, v:j=>j.ventes},
  vendre:{t:(n,L,k)=>[`Vends ${n} × ${M.P[k].n}.`,`${n} adet ${M.P[k].n} sat.`,`Sell ${n} × ${M.P[k].n}.`], n:(S,k)=>{ const l=M.vendus(S), w=l.reduce((a,x)=>a+M.poids(S,x),0); return Math.max(2,Math.min(M.cap(S),Math.round(M.visiteurs(S)*2*M.poids(S,k)/w*.75))); }, v:(j,b,k)=>j.vendus?.[k]||0},
  juste:{t:n=>[`Rends ${n} fois la monnaie juste, sans erreur.`,`Para üstünü ${n} kez hatasız ver.`,`Give the right change ${n} times without a mistake.`], n:S=>S.up.pos?2:3, v:j=>j.juste},
  the:{t:n=>[`Offre ${n} tournées de thé.`,`${n} kez çay ikram et.`,`Serve ${n} rounds of tea.`], n:()=>2, v:j=>j.the},
  panier:{t:()=>['Remplis le panier de Fatma Nine.','Fatma Nine’nin sepetini doldur.','Fill Fatma Nine’s basket.'], n:()=>1, v:j=>j.panier},
  calme:{t:n=>[`Pas plus de ${n} clients repartis sans rien.`,`En fazla ${n} müşteri eli boş gitsin.`,`No more than ${n} customers leaving empty-handed.`], n:()=>2, max:1, v:j=>j.partis},
  propre:{t:()=>['Ferme avec un comptoir sans tache.','Günü tertemiz bir tezgâhla kapat.','Close with a spotless counter.'], n:()=>0, max:1, v:j=>j.taches},
  frais:{t:n=>[`Ne jette pas plus de ${n} produits ce soir.`,`Bu akşam en fazla ${n} ürün çöpe gitsin.`,`Throw away no more than ${n} products tonight.`], n:()=>2, max:1, v:(j,b)=>b?b.jete:0},
};
const tireBut=(S,r=Math.random)=>{ // un objectif par jour, jamais le même que la veille
  if(S.but?.j===S.day) return S.but;
  const l=S.day==1?['servir']:Object.keys(BUTS).filter(k=>k!=S.but?.k), k=l[r()*l.length|0]; let p=null;
  if(k=='vendre'){ const v=M.vendus(S).filter(x=>M.P[x].w>=3).sort((a,b)=>M.poids(S,b)-M.poids(S,a)).slice(0,6); p=v[r()*v.length|0]; }
  return S.but={j:S.day,k,p,n:BUTS[k].n(S,p),prime:Math.min(250,40+Math.round(S.day*6/5)*5)}; };
const butTexte=(b,L)=>BUTS[b.k].t(b.n,L,b.p);
const butVal=(b,j,bil)=>BUTS[b.k].v(j,bil,b.p)||0;
const butOk=(b,j,bil)=>{ const v=butVal(b,j,bil); return BUTS[b.k].max?v<=b.n:v>=b.n; };
const compte=b=>!BUTS[b.k].max; // objectif qui avance pendant la journée

// ---- Histoires du quartier : un matin, un choix. e(S) applique le choix.
const arg=(S,n)=>{ S.cash+=n; }, rep=(S,n)=>{ S.rep=Math.max(0,Math.min(100,S.rep+n)); };
const RECITS=[
 {id:'ballon',j:2,qui:'mehmet',t:['Le ballon de Mehmet','Mehmet’in topu','Mehmet’s football'],
  x:['Un tir trop fort, et une caisse de bouteilles par terre. Mehmet regarde ses chaussures.','Sert bir şut, yerde bir kasa şişe. Mehmet gözlerini ayakkabılarından ayıramıyor.','One shot too hard, and a crate of bottles on the ground. Mehmet stares at his shoes.'],
  c:[{b:['« Ce n’est rien, champion. »','“Canın sağ olsun şampiyon.”','“No harm done, champ.”'],r:['Il file raconter à toute la rue que tu es le meilleur bakkal d’Istanbul.','Koşup bütün sokağa İstanbul’un en iyi bakkalı olduğunu anlatıyor.','He runs off to tell the whole street you’re the best bakkal in Istanbul.'],cash:-30,rep:2.5},
     {b:['« Ta tirelire va payer. »','“Kumbaran öder artık.”','“Your piggy bank will pay.”'],r:['Il revient avec 20 ₺ en petites pièces. Sa mère te salue un peu froidement.','Bozuk paralarla 20 ₺ getiriyor. Annesi sana biraz soğuk selam veriyor.','He comes back with 20 ₺ in small coins. His mother’s greeting is a little cold.'],cash:20,rep:-2}]},
 {id:'affiche',j:4,qui:'elif',t:['L’affiche d’Elif','Elif’in ilanı','Elif’s poster'],
  x:['Elif donne des cours de maths pour payer ses études. Elle voudrait coller une affiche sur ta vitrine.','Elif okul masrafları için matematik dersi veriyor. Vitrinine bir ilan asmak istiyor.','Elif teaches maths to pay for her studies. She’d like to put a poster in your window.'],
  c:[{b:['La coller avec elle','Birlikte asalım','Put it up together'],r:['Deux élèves dès le lendemain. Elif ne passera plus jamais devant ta porte sans entrer.','Ertesi gün iki öğrenci bulmuş. Elif artık kapının önünden selamsız geçmez.','Two pupils by the next day. Elif will never walk past your door again.'],rep:2},
     {b:['Demander 40 ₺ pour la place','Yer için 40 ₺ iste','Ask 40 ₺ for the space'],r:['Elle paie en comptant ses pièces. L’affiche est un peu de travers.','Bozukluklarını sayıp ödüyor. İlan biraz yamuk duruyor.','She pays, counting her coins. The poster hangs a little crooked.'],cash:40,rep:-1}]},
 {id:'tele',j:6,qui:'burak',t:['Une télé pour le derby','Derbi için televizyon','A TV for the derby'],
  x:['Burak a trouvé une télé à louer. « Mets-la dans la vitrine, tout le quartier viendra voir le match ici ! »','Burak kiralık bir televizyon bulmuş. “Vitrine koy, bütün mahalle maçı burada izler!”','Burak has found a TV to rent. “Put it in the window, the whole neighbourhood will watch the match here!”'],
  c:[{b:['Louer la télé (80 ₺)','Televizyonu kirala (80 ₺)','Rent the TV (80 ₺)'],r:['La nouvelle fait le tour du quartier. Prépare-toi : il y aura foule aujourd’hui.','Haber mahalleye yayıldı. Hazır ol, bugün dükkân dolacak.','Word gets around. Get ready: it’ll be crowded today.'],cash:-80,rep:1,foule:1},
     {b:['« La radio suffira. »','“Radyo yeter.”','“The radio will do.”'],r:['Burak hausse les épaules. La journée sera plus calme.','Burak omuz silkiyor. Gün daha sakin geçecek.','Burak shrugs. The day will be calmer.']}]},
 {id:'petition',j:9,qui:'nuri',t:['La pétition du muhtar','Muhtarın dilekçesi','The headman’s petition'],
  x:['Le muhtar fait signer le quartier contre UCUZMAR. Dans ta boîte aux lettres, une enveloppe : 300 ₺ si tu ne signes pas.','Muhtar, UCUZMAR’a karşı mahalleden imza topluyor. Posta kutunda bir zarf var: İmzalamazsan 300 ₺ senin.','The headman is collecting signatures against UCUZMAR. In your letterbox, an envelope: 300 ₺ if you don’t sign.'],
  c:[{b:['Signer, et rendre l’enveloppe','İmzala, zarfı geri ver','Sign, and return the envelope'],r:['Ton nom est le premier de la liste. Les voisins l’ont remarqué.','Listenin başında senin adın var. Komşular bunu gördü.','Your name is first on the list. The neighbours noticed.'],rep:4},
     {b:['Garder l’argent','Parayı al','Keep the money'],r:['300 ₺ de plus. Mais dans une petite rue, tout finit par se savoir.','Kasada 300 ₺ fazla var. Ama küçük sokakta sır saklanmaz.','300 ₺ richer. But on a small street, everything comes out in the end.'],cash:300,rep:-7}]},
 {id:'portefeuille',j:11,qui:'kemal',t:['Un portefeuille oublié','Unutulan cüzdan','A forgotten wallet'],
  x:['Sous le journal, un vieux portefeuille en cuir : 250 ₺ et une photo jaunie. C’est celui de Kemal Dede.','Gazetenin altında eski bir deri cüzdan: 250 ₺ ve sararmış bir fotoğraf. Kemal Dede’nin.','Under the newspaper, an old leather wallet: 250 ₺ and a yellowed photo. It’s Kemal Dede’s.'],
  c:[{b:['Courir le lui rendre','Koşup geri ver','Run and give it back'],r:['« L’argent, passe encore. Mais la photo de ma femme… » Il te serre longuement la main.','“Para neyse de, hanımın fotoğrafı…” Elini uzun uzun sıkıyor.','“Never mind the money. But my wife’s photo…” He shakes your hand for a long time.'],rep:4},
     {b:['Garder les billets','Paraları al','Keep the cash'],r:['Il retrouve son portefeuille vide sur le banc. Il ne dit rien, mais il a compris.','Cüzdanını bankta boş buluyor. Bir şey demiyor, ama anlıyor.','He finds his wallet empty on the bench. He says nothing, but he knows.'],cash:250,rep:-7}]},
 {id:'duman',j:13,qui:'selin',h:'bof',t:['Duman boite','Duman topallıyor','Duman is limping'],
  x:['Selin est en larmes : le chat s’est fait mal à la patte.','Selin ağlıyor: Kedinin patisi incinmiş.','Selin is in tears: the cat has hurt his paw.'],
  c:[{b:['L’emmener chez le vétérinaire (120 ₺)','Veterinere götür (120 ₺)','Take him to the vet (120 ₺)'],r:['Un petit bandage bleu. Duman prend des airs de héros et Selin lui apporte du lait.','Mavi bir bandaj. Duman kahraman havalarında, Selin de ona süt getiriyor.','A little blue bandage. Duman acts like a hero and Selin brings him milk.'],cash:-120,rep:3},
     {b:['« Il se remettra. »','“Kendi iyileşir.”','“He’ll get over it.”'],r:['Il s’en remet, oui. Mais Selin te regarde autrement.','İyileşiyor, evet. Ama Selin sana artık başka bakıyor.','He does. But Selin looks at you differently now.'],rep:-2}]},
 {id:'colis',j:16,qui:'ayse',t:['Les colis du ramazan','Ramazan kolileri','Ramazan parcels'],
  x:['Ayşe Teyze prépare des colis pour les familles qui ont du mal. « Tu mettras bien quelque chose ? »','Ayşe Teyze zor durumdaki aileler için koli hazırlıyor. “Sen de bir şeyler koyarsın, değil mi?”','Ayşe Teyze is making up parcels for families who are struggling. “You’ll add something, won’t you?”'],
  c:[{b:['Remplir trois colis (180 ₺)','Üç koli doldur (180 ₺)','Fill three parcels (180 ₺)'],r:['Personne ne saura de qui ils viennent. Sauf Ayşe Teyze, donc tout le monde.','Kimden geldiğini kimse bilmeyecek. Ayşe Teyze hariç, yani herkes bilecek.','Nobody will know who they came from. Except Ayşe Teyze, so everybody will.'],cash:-180,rep:5},
     {b:['Donner un peu (50 ₺)','Biraz destek ol (50 ₺)','Give a little (50 ₺)'],r:['« Chaque geste compte, mon enfant. »','“Azı çoğu olmaz evladım.”','“Every little helps, my child.”'],cash:-50,rep:1.5}]},
 {id:'toit',j:18,qui:'cemal',t:['Une fuite au plafond','Tavandaki sızıntı','A leak in the ceiling'],
  x:['Cemal Usta lève les yeux. « Ce plafond ne passera pas la semaine. Je peux le réparer ce matin, prix d’ami. »','Cemal Usta tavana bakıyor. “Bu tavan haftayı çıkarmaz. Bu sabah hallederim, sana dost fiyatı.”','Cemal Usta looks up. “That ceiling won’t last the week. I can fix it this morning, friend’s price.”'],
  c:[{b:['Le laisser faire (110 ₺)','Yapsın (110 ₺)','Let him do it (110 ₺)'],r:['En une heure, c’est réglé. Il refuse le thé, puis en boit trois.','Bir saatte tamam. Çayı reddediyor, sonra üç bardak içiyor.','Done within the hour. He turns down the tea, then drinks three.'],cash:-110,rep:1},
     {b:['Mettre un seau','Altına kova koy','Put a bucket under it'],r:['Le seau déborde dans la nuit. Une partie des paquets de pâtes et de biscuits est perdue.','Gece kova taşıyor. Makarna ve bisküvilerin bir kısmı ıslanıp bozuluyor.','The bucket overflows overnight. Some of the pasta and biscuits are ruined.'],perd:['makarna','biskuvi'],n:3}]},
 {id:'table',j:20,qui:'zeynep',t:['Une table dans la rue','Sokak iftarı','A table in the street'],
  x:['Ce soir, toute la rue dîne dehors à une seule grande table. Zeynep Hanım cherche quelqu’un pour le thé.','Bu akşam bütün sokak tek bir uzun sofrada iftar açacak. Zeynep Hanım çay için birini arıyor.','Tonight the whole street eats outside at one long table. Zeynep Hanım needs someone to do the tea.'],
  c:[{b:['Offrir le thé pour tous (90 ₺)','Çaylar benden (90 ₺)','Tea for everyone, on me (90 ₺)'],r:['Soixante verres, et autant de sourires. On t’a gardé la place du milieu.','Altmış bardak, altmış tebessüm. Ortadaki yeri sana ayırmışlar.','Sixty glasses, sixty smiles. They saved you the seat in the middle.'],cash:-90,rep:4},
     {b:['« Je garde la boutique. »','“Ben dükkândayım.”','“I’ll mind the shop.”'],r:['Tu entends les rires depuis ton comptoir.','Gülüşmeleri tezgâhtan duyuyorsun.','You can hear the laughter from behind your counter.'],rep:-1}]},
 {id:'taxi',j:23,qui:'hasan',t:['Le taxi en panne','Bozulan taksi','The broken-down taxi'],
  x:['Le taxi de Hasan ne démarre plus, à deux jours du Bayram. Il lui faut 200 ₺ pour la pièce.','Bayrama iki gün kala Hasan’ın taksisi bozuldu. Parça için 200 ₺ lazım.','Hasan’s taxi won’t start, two days before Bayram. He needs 200 ₺ for the part.'],
  c:[{b:['Lui prêter 200 ₺','200 ₺ borç ver','Lend him 200 ₺'],r:['C’est écrit dans ton carnet. Il repart en klaxonnant.','Deftere yazdın. Korna çala çala gidiyor.','It’s in your credit book. He drives off honking.'],cash:-200,rep:3,dette:['hasan',200]},
     {b:['« Je ne peux pas. »','“Elimde yok.”','“I can’t.”'],r:['Il comprend. Il prendra le bus pendant les fêtes.','Anlıyor. Bayramda otobüse binecek.','He understands. He’ll take the bus over the holiday.'],rep:-1.5}]},
 {id:'bonbons',j:25,qui:'derya',t:['Les enfants du Bayram','Bayram çocukları','The Bayram children'],
  x:['Les enfants de Derya, en habits neufs, frappent à ta porte pour souhaiter une bonne fête. La tradition veut un petit cadeau.','Derya’nın çocukları bayramlıklarını giymiş, bayramını kutlamaya gelmiş. Âdettendir, küçük bir hediye beklerler.','Derya’s children, in new clothes, knock at your door to wish you a happy holiday. Tradition calls for a small gift.'],
  c:[{b:['Une pièce et un lokum chacun (80 ₺)','Harçlık ve lokum (80 ₺)','A coin and a lokum each (80 ₺)'],r:['Dix minutes plus tard, vingt autres enfants font la queue. Tu l’as bien cherché.','On dakika sonra kapıda yirmi çocuk daha var. Bunu sen istedin.','Ten minutes later, twenty more children are queuing. You asked for it.'],cash:-80,rep:4},
     {b:['« Bonne fête, les enfants ! »','“İyi bayramlar çocuklar!”','“Happy holidays, children!”'],r:['Ils attendent encore un peu, puis s’en vont.','Biraz daha bekleyip gidiyorlar.','They wait a little longer, then leave.'],rep:-1}]},
 {id:'photo',j:27,qui:'fatma',t:['La photo de Fatma Nine','Fatma Nine’nin fotoğrafı','Fatma Nine’s photo'],
  x:['Dans son panier, pas de liste de courses, mais une photo de 1962 : la même boutique, le même comptoir, et elle, à vingt ans.','Sepette bu kez liste yok, 1962’den bir fotoğraf var: Aynı dükkân, aynı tezgâh ve yirmi yaşındaki Fatma Nine.','No shopping list in her basket this time, but a photo from 1962: the same shop, the same counter, and her, aged twenty.'],
  c:[{b:['L’encadrer sur le comptoir','Çerçeveletip tezgâha koy','Frame it on the counter'],r:['Chaque client s’arrête pour la regarder. La boutique a retrouvé sa mémoire.','Her müşteri durup bakıyor. Dükkân hafızasına kavuştu.','Every customer stops to look. The shop has its memory back.'],rep:3,deco:'cadre'},
     {b:['Lui porter des loukoums','Ona lokum götür','Take her some lokum'],r:['Vous parlez du quartier jusqu’à midi. Elle te raconte trois mariages et un tremblement de terre.','Öğlene kadar mahalleyi konuşuyorsunuz. Üç düğün, bir deprem anlatıyor.','You talk about the neighbourhood until noon. She tells you about three weddings and an earthquake.'],rep:3}]},
];
const recit=S=>RECITS.find(r=>r.j==S.day&&!S.recits?.[r.id])||null;
const choisit=(S,r,i)=>{ const c=r.c[i]; (S.recits??={})[r.id]=i+1; if(c.cash) arg(S,c.cash); if(c.rep) rep(S,c.rep); if(c.foule) S.foule=S.day; if(c.dette) M.inscrit(S,...c.dette); if(c.deco) (S.deco??={})[c.deco]=1;
  for(const k of c.perd||[]) for(let i=0;i<c.n&&M.qte(S,k);i++) M.prend(S,k); return c; };
const peut=(S,c)=>!(c.cash<0)||S.cash+c.cash>=0;

// ---- Décoration
const STORES={rouge:{c:'#d8352a',n:['Rouge','Kırmızı','Red']},vert:{c:'#1d7a45',n:['Vert','Yeşil','Green'],p:150},bleu:{c:'#1f5fa8',n:['Bleu','Mavi','Blue'],p:150},ocre:{c:'#d98a12',n:['Ocre','Hardal','Ochre'],p:150},prune:{c:'#7a3a72',n:['Prune','Mürdüm','Plum'],p:150}};
const DECO={
  nazar: {p:120,n:['Œil bleu','Nazar boncuğu','Blue eye charm'],d:['Suspendu à la vitrine, contre le mauvais œil.','Vitrinde asılı durur, kem gözlerden korur.','Hangs in the window and keeps the evil eye away.']},
  plante:{p:100,n:['Pot de basilic','Fesleğen','Pot of basil'],d:['Sur le comptoir. Il sent bon quand on le frôle.','Tezgâhın üstünde. Dokununca mis gibi kokar.','On the counter. Smells lovely when you brush past.']},
  lampe: {p:250,n:['Lanterne en verre','Cam fener','Glass lantern'],d:['Des couleurs qui dansent à la tombée du jour.','Akşam olunca renkleri dans eder.','Colours that dance as evening falls.']},
};

// ---- Badges, gardés d'une partie à l'autre. R = palmarès, b = bilan du soir
const BADGES=[
  {k:'premier',i:'ekmek',n:['Rideau levé','Kepenk açıldı','Shutter up'],d:['Termine ta première journée.','İlk gününü tamamla.','Finish your first day.'],ok:()=>true},
  {k:'loyer',i:'gazete',n:['Premier loyer','İlk kira','First rent'],d:['Paie le loyer du septième jour.','Yedinci günün kirasını öde.','Pay the rent on day seven.'],ok:(R,S,b)=>b.loyer>0&&!b.fini},
  {k:'plein',i:'biskuvi',n:['Personne n’attend','Kimse beklemedi','No one kept waiting'],d:['Sers au moins 12 clients en une journée sans en perdre un seul.','Bir günde en az 12 müşteriye bak, hiçbirini kaçırma.','Serve at least 12 customers in a day without losing one.'],ok:(R,S,b)=>b.servis>=12&&!b.partis},
  {k:'the',i:'cay',n:['Çay ocağı','Çay ocağı','Çay ocağı'],d:['Offre 25 tournées de thé.','25 kez çay ikram et.','Serve 25 rounds of tea.'],ok:R=>R.the>=25,v:R=>[R.the,25]},
  {k:'juste',i:'kasa',n:['Calcul mental','Kafadan hesap','Mental arithmetic'],d:['Rends 50 fois la monnaie juste.','Para üstünü 50 kez doğru ver.','Give the right change 50 times.'],ok:R=>R.juste>=50,v:R=>[R.juste,50]},
  {k:'nine',i:'panier',n:['Le panier de Nine','Nine’nin sepeti','Nine’s basket'],d:['Remplis 10 fois le panier de Fatma Nine.','Fatma Nine’nin sepetini 10 kez doldur.','Fill Fatma Nine’s basket 10 times.'],ok:R=>R.panier>=10,v:R=>[R.panier,10]},
  {k:'propre',i:'eponge',n:['Comptoir impeccable','Tertemiz tezgâh','Spotless counter'],d:['Frotte 30 taches.','30 lekeyi sil.','Scrub away 30 stains.'],ok:R=>R.frotte>=30,v:R=>[R.frotte,30]},
  {k:'duman',i:'chat',n:['L’ami de Duman','Duman’ın dostu','Duman’s friend'],d:['Caresse le chat 10 jours.','Kediyi 10 gün sev.','Stroke the cat on 10 days.'],ok:R=>R.chat>=10,v:R=>[R.chat,10]},
  {k:'buts',i:'seker',n:['Parole tenue','Sözünün eri','True to your word'],d:['Réussis 10 objectifs du jour.','10 günlük hedefi tamamla.','Complete 10 daily goals.'],ok:R=>R.buts>=10,v:R=>[R.buts,10]},
  {k:'carnet',i:'elif',n:['Page tournée','Temiz sayfa','A clean page'],d:['Efface la dette d’un client.','Bir müşterinin borcunu sil.','Cancel a customer’s debt.'],ok:(R,S)=>S.efface},
  {k:'coeurs',i:'mehmet',n:['Oreille du quartier','Mahallenin kulağı','A good listener'],d:['Vis les douze histoires du quartier.','Mahallenin on iki hikâyesini yaşa.','Live all twelve neighbourhood stories.'],ok:(R,S)=>Object.keys(S.recits||{}).length>=RECITS.length},
  {k:'iftar',i:'pide',n:['Pide chaude','Sıcak pide','Hot pide'],d:['Tiens la boutique pendant tout le Ramazan.','Ramazan boyunca dükkânı açık tut.','Keep the shop open right through Ramazan.'],ok:(R,S,b)=>b.jour>=24&&!b.fini},
  {k:'deco',i:'kolonya',n:['Boutique de charme','Şirin dükkân','Charming shop'],d:['Achète les trois décorations.','Üç süsün hepsini al.','Buy all three decorations.'],ok:(R,S)=>Object.keys(DECO).every(k=>S.deco?.[k])},
  {k:'boutik',i:'yag',n:['Rien ne manque','Eksiksiz dükkân','Fully equipped'],d:['Achète toutes les améliorations.','Bütün yenilikleri al.','Buy every upgrade.'],ok:(R,S)=>Object.keys(M.UP).every(k=>S.up[k])},
  {k:'rep',i:'coeur',n:['Aimé de tous','Herkesin sevdiği','Loved by all'],d:['Atteins 90 % de réputation.','%90 itibara ulaş.','Reach 90% reputation.'],ok:(R,S)=>S.rep>=90},
  {k:'riche',i:'billet',n:['Caisse pleine','Dolu kasa','Full till'],d:['Garde 10 000 ₺ en caisse.','Kasada 10.000 ₺ biriktir.','Have 10,000 ₺ in the till.'],ok:(R,S)=>S.cash>=10000},
  {k:'cinq',i:'simit',n:['500 clients','500 müşteri','500 customers'],d:['Sers 500 clients, toutes parties confondues.','Bütün oyunlarda toplam 500 müşteriye bak.','Serve 500 customers across all your games.'],ok:R=>R.servis>=500,v:R=>[R.servis,500]},
  {k:'mois',i:'lokum',n:['Un mois entier','Tam bir ay','A whole month'],d:['Termine les 28 jours.','28 günü tamamla.','Complete the 28 days.'],ok:(R,S,b)=>b.jour>=M.FIN&&!b.fini},
  {k:'coeur',i:'ayse',n:['Le cœur du quartier','Mahallenin kalbi','Heart of the neighbourhood'],d:['Obtiens la plus belle fin.','En güzel sona ulaş.','Reach the best ending.'],ok:(R,S,b)=>b.jour==M.FIN&&!b.fini&&S.rep>=85&&S.cash>=2000},
  {k:'dur',i:'cemal',n:['Dur en affaires','Çetin ceviz','Hard bargain'],d:['Termine les 28 jours en mode difficile.','28 günü zor modda tamamla.','Complete the 28 days on hard.'],ok:(R,S,b)=>S.mode=='dur'&&b.jour>=M.FIN&&!b.fini},
];
const vide=()=>({b:{},jours:0,servis:0,the:0,juste:0,panier:0,frotte:0,chat:0,buts:0,mois:0,cash:0,rep:0,vente:0});
// Fin de journée : prime de l'objectif, palmarès et nouveaux badges. Complète le bilan b.
const soir=(S,b,R)=>{
  const but=S.but; if(but?.j===b.jour){ const ok=butOk(but,b,b); b.but={...but,ok,v:butVal(but,b,b)}; if(ok){ S.cash+=but.prime; M.aime(S,2); R.buts++; if(b.fini&&S.cash>=0) b.fini=false; } b.cash=S.cash; }
  R.jours++; for(const k of ['servis','the','juste','panier','frotte','chat']) R[k]+=b[k]||0;
  R.cash=Math.max(R.cash,S.cash); R.rep=Math.max(R.rep,Math.round(S.rep)); R.vente=Math.max(R.vente,b.ventes); if(b.jour==M.FIN&&!b.fini) R.mois++;
  b.badges=BADGES.filter(x=>!R.b[x.k]&&x.ok(R,S,b)).map(x=>(R.b[x.k]=1,x.k)); return b; };

const X={VERSION,MODES,BUTS,tireBut,butTexte,butVal,butOk,compte,RECITS,recit,choisit,peut,STORES,DECO,BADGES,vide,soir};
if(typeof module!='undefined') module.exports=X; else window.Plus=X;
}
