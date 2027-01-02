// Téléchargement de l'appli (#app) et pub, pour Okey Dokey et Le Dernier Phare. Chargé après commun.js, avant jeu.js.
// Le site et Windows n'ont jamais de pub. Dans l'appli Android avec pub, appli/mobile-pub.js remplace les fonctions de Boutique par les vraies.
window.Boutique={
  web:!window.fenetre&&!window.Capacitor?.isNativePlatform?.(), // vrai sur le site : propose de télécharger l'appli
  pubAndroid:document.documentElement.dataset.pub=='1',        // vrai si l'appli donnée sur le site a de la pub (placé par appli/preparer.js)
  actif:false,choixPub:false,                                  // pubs possibles ; proposer de revoir ses choix de confidentialité
  async video(){return false},async entre(){return false},async revoir(){},
};
{
const{S,t,garde,Son}=Commun,CLE=document.documentElement.dataset.jeu,SITE=`https://naiker03.github.io/${CLE}/`,FICHIER={'okey-dokey':'Okey-Dokey-Android-1.1.0.apk','dernier-phare':'Dernier-Phare-Android-1.1.0.apk'}[CLE];
const TX={
fr:{ap_installer:"Installer",ap_titre:"Installer le jeu",ap_sans:"Gratuit, sans pub, et jouable sans internet.",ap_avec:"Gratuit, avec pub, et jouable sans internet.",ap_android:"Télécharger pour Android",ap_ouvrir:"Android 8 ou plus récent. Ouvre le fichier sur ton téléphone. S'il le demande, autorise ton navigateur à installer des applis.",ap_partie:"Ta partie d'ici reste dans ce navigateur : l'appli en commence une nouvelle. Sur PC et iPhone, joue directement sur ce site.",ap_confid:"Confidentialité",ap_attend:"La pub arrive…",ap_rate:"Pas de bonus cette fois : la vidéo n'est pas disponible ou n'a pas été vue en entier.",ap_choix:"Mes choix de pub",ap_video:{'okey-dokey':"Regarder une pub : 2 coups et 2 échanges de plus",'dernier-phare':"Regarder une pub : +%1 éclats"}[CLE],ap_recu:"Éclats doublés : +%1"},
tr:{ap_installer:"Yükle",ap_titre:"Oyunu yükle",ap_sans:"Ücretsiz, reklamsız ve internetsiz oynanır.",ap_avec:"Ücretsiz, reklamlı ve internetsiz oynanır.",ap_android:"Android için indir",ap_ouvrir:"Android 8 veya üstü. Dosyayı telefonunda aç. Sorarsa tarayıcının uygulama yüklemesine izin ver.",ap_partie:"Buradaki oyunun bu tarayıcıda kalır: Uygulama yeni bir oyunla başlar. Bilgisayarda ve iPhone'da doğrudan bu siteden oyna.",ap_confid:"Gizlilik",ap_attend:"Reklam geliyor…",ap_rate:"Bu sefer bonus yok: Video hazır değil ya da sonuna kadar izlenmedi.",ap_choix:"Reklam tercihlerim",ap_video:{'okey-dokey':"Reklam izle: 2 hamle ve 2 değişim daha",'dernier-phare':"Reklam izle: +%1 kıvılcım"}[CLE],ap_recu:"Kıvılcımlar ikiye katlandı: +%1"},
en:{ap_installer:"Install",ap_titre:"Install the game",ap_sans:"Free, no ads, and playable offline.",ap_avec:"Free, with ads, and playable offline.",ap_android:"Download for Android",ap_ouvrir:"Android 8 or later. Open the file on your phone. If asked, allow your browser to install apps.",ap_partie:"Your game here stays in this browser: the app starts a new one. On PC and iPhone, play right here on this site.",ap_confid:"Privacy",ap_attend:"The ad is on its way…",ap_rate:"No bonus this time: the video isn't available or wasn't watched to the end.",ap_choix:"My ad choices",ap_video:{'okey-dokey':"Watch an ad: 2 more plays and 2 more swaps",'dernier-phare':"Watch an ad: +%1 shards"}[CLE],ap_recu:"Shards doubled: +%1"}};
for(const l in TX)Object.assign(TEXTES[l],TX[l]);
const silence=v=>{const c=Son.ctx;if(c)(v?c.suspend():c.resume()).catch(()=>{})};
let bonus=null; // {n, gagne, etat} : vidéo proposée au joueur
window.Appli={
 // Fin d'un niveau. Pub avant l'écran suivant : jamais aux deux premiers niveaux, puis une fois sur deux environ, jamais juste après une vidéo.
 // attente() cache l'écran, suite() l'affiche ; propose = {n, gagne()} : bonus contre une vidéo ; sansPub : ne pas montrer de pub ici.
 fin({attente,suite,propose=null,sansPub=false}){S.finies=(S.finies||0)+1;S.depuis=(S.depuis||0)+1;garde();bonus=propose&&{...propose,etat:'offre'};
  if(!Boutique.actif||sansPub||S.finies<3||S.depuis<2)return suite();
  attente();silence(true);Boutique.entre().catch(()=>false).then(vue=>{silence(false);if(vue){S.depuis=0;garde();bonus=null}suite()})},
 offre(){if(!Boutique.actif||!bonus)return'';const e=bonus.etat;return`<div class="bonus">${e=='recu'?`<p role="status">${t('ap_recu',Commun.nb(bonus.n))}</p>`:e=='attend'?`<button disabled>${t('ap_attend')}</button>`:`<button data-a="video">${t('ap_video',Commun.nb(bonus.n))}</button>`}${e=='rate'?`<p class="petit" role="status">${t('ap_rate')}</p>`:''}</div>`},
 oublie(){bonus=null},
 bouton:()=>Boutique.web?`<button class="inst" data-a="app">${t('ap_installer')}</button>`:'',
 vue:()=>`<div class="carte"><h2>${t('ap_titre')}</h2><p>${t(Boutique.pubAndroid?'ap_avec':'ap_sans')}</p><a class="tele fort" href="https://github.com/Naiker03/naiker03.github.io/releases/latest/download/${FICHIER}">${t('ap_android')}</a><p class="petit">${t('ap_ouvrir')}</p><p class="petit">${t('ap_partie')}</p><div class="rang"><button data-a="titre">${t('retour')}</button><button data-a="confid">${t('ap_confid')}</button></div></div>`,
 options:()=>(Boutique.choixPub?`<button data-a="choixPub">${t('ap_choix')}</button>`:'')+(Boutique.actif?`<button data-a="confid">${t('ap_confid')}</button>`:''),
 // Actions à ajouter à celles du jeu. va(écran) et ecran() viennent du jeu ; vue : écran qui porte le bonus
 actions:({va,ecran,vue})=>({app(){location.hash='app';va('app')},confid(){window.open(SITE+'confidentialite.html#'+S.reg.langue,'_blank','noopener')},choixPub(){Boutique.revoir().then(()=>{if(ecran()=='options')va('options')})},
  async video(){const b=bonus;if(!b||b.etat!='offre'&&b.etat!='rate')return;b.etat='attend';va(vue);silence(true);const ok=await Boutique.video().catch(()=>false);silence(false);if(ok){S.depuis=0;garde()}b.etat=ok?'recu':'rate';if(ok)b.gagne();if(ecran()==vue&&bonus==b)va(vue)}}),
 quitte(e){if(e!='app'&&location.hash=='#app')try{history.replaceState(null,'',location.pathname+location.search)}catch{}},
 // #app ouvre le téléchargement, sauf pendant une partie
 depart({va,ecran,occupe}){va(Boutique.web&&location.hash=='#app'?'app':'titre');addEventListener('hashchange',()=>{if(!Boutique.web)return;if(location.hash!='#app'){if(ecran()=='app')va('titre')}else if(ecran()!='app')occupe()?Appli.quitte():va('app')})},
};
}
