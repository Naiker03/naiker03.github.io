// Tous les textes du jeu. %1, %2 = valeurs. outils/test-langues.js vérifie qu'il ne manque rien.
const LANGUES={fr:'Français',tr:'Türkçe',en:'English'};
const TEXTES={
fr:{
 installer:"Installer le jeu",appSans:"Gratuit, sans pub, et jouable sans internet.",appAvec:"Gratuit, et jouable sans internet. Sans pub sur Windows, avec pub sur Android.",winD:"Windows 10 ou plus récent",andD:"Android 8 ou plus récent",winA:"Windows : si un avertissement s'affiche, choisis « Informations complémentaires », puis « Exécuter quand même ».",andA:"Android : ouvre le fichier sur ton téléphone et autorise ton navigateur à installer des applis s'il le demande.",appPartie:"L'appli commence une nouvelle partie : ta progression d'ici reste dans ce navigateur. Sur iPhone, joue directement sur cette page.",confid:"Confidentialité",plein:"Plein écran (F11)",quitter:"Quitter le jeu",choixPub:"Mes choix de pub",videoPub:"Regarder une pub",videoGain:"Continue la partie, patience à 60 %",pubAttend:"La pub arrive…",pubRate:"Pas de pub disponible, ou pas vue en entier. Réessaie plus tard.",
 sousTitre:'À toi les feux rouges',
 jouer:'Jouer',reprendre:'Reprendre',options:'Options',niveaux:'Carrefours',retour:'Retour',
 pause:'Pause',recommencer:'Recommencer',menu:'Menu',suivant:'Suivant',
 record:'Record : %1',
 etoiles:'%1 étoiles sur %2',verrou:'Termine le niveau précédent',
 niveau:'Niveau %1',
 langue:'Langue',sons:'Sons',musique:'Musique',anim:'Animations',flou:'Flou de profondeur',oui:'Oui',non:'Non',effacer:'Effacer ma progression',effacerSur:'Touche encore pour effacer',
 passes:'Passés',humeur:'Patience de la ville',serie:'Onde verte ×%1',points:'Points',sifflet:'Sifflet',siffletPret:'Sifflet prêt',
 gagne:'Ça roule !',perdu:'Bouchon total',perduD:'La ville a perdu patience.',nouveauRecord:'Nouveau record !',
 bilan:'%1 véhicules passés, %2 passages sans s\'arrêter',bilanChoc:'Accidents : %1',objectif3:'Garde la patience au-dessus de %1 % pour 3 étoiles',
 
 tuto2:'Les voitures qui passent sans s\'arrêter font une onde verte : plus de points',
 tuto3:'Un conducteur rouge de colère finit par griller le feu. Fais-le passer avant !',
 tutoAmbu:'Une ambulance arrive : ouvre-lui la route',
 tutoSifflet:'Le sifflet calme tout le monde. Il se recharge avec les voitures qui passent',
 
 choc:'Accident !',grille:'Feu grillé !',ambuOk:'Ambulance passée !',ambuTard:'Ambulance bloquée !',
 zoom:'Pince ou roulette pour zoomer, glisse pour bouger',
 n1:'Place du Marché',n2:'Rue des Écoles',n3:'Avenue des Tilleuls',n4:'Heure de pointe',n5:'Averse',n6:'Les Trois Feux',n7:'Coucher de soleil',n8:'Le Grand Carré',n9:'Première neige',n10:'Nuit blanche',n11:'Centre-ville',n12:'Orage sur la ville',
 fin:'Tu as dompté toute la ville. Le mode libre t\'attend.',
 libre:'Mode libre',libreS:'Des villes au hasard, sans fin',ville:'Ville n°',autreVille:'Autre ville',taille:'Taille',petite:'Petite',moyenne:'Moyenne',grande:'Grande',meteo:'Météo',m_hasard:'Au hasard',m_jour:'Plein jour',m_matin:'Matin',m_soir:'Coucher de soleil',m_nuit:'Nuit',m_pluie:'Pluie',m_orage:'Orage',m_neige:'Neige',circulation:'Circulation',calme:'Calme',normal:'Normale',dense:'Dense',pietons:'Piétons',perdre:'On peut perdre',tuto1:'Chaque feu se règle seul : touche celui-ci',tuto1S:'Chaque feu se règle seul : clique sur celui-ci',tutoDanger:'Attention : deux rues qui se croisent au vert, c\'est l\'accident !',tutoCentre:'Touche le milieu du carrefour pour mettre tous ses feux au rouge',tutoClavier:'Au clavier : un chiffre choisit le carrefour, %1 %2 %4 %3 changent ses feux'
},
tr:{
 installer:"Oyunu yükle",appSans:"Ücretsiz, reklamsız ve internetsiz oynanır.",appAvec:"Ücretsiz ve internetsiz oynanır. Windows'ta reklamsız, Android'de reklamlı.",winD:"Windows 10 veya üstü",andD:"Android 8 veya üstü",winA:"Windows: Bir uyarı çıkarsa önce “Ek bilgi”, sonra “Yine de çalıştır” seçeneğine tıkla.",andA:"Android: Dosyayı telefonunda aç. Sorarsa tarayıcının uygulama yüklemesine izin ver.",appPartie:"Uygulama yeni bir oyunla başlar: Buradaki ilerlemen bu tarayıcıda kalır. iPhone'da doğrudan bu sayfada oyna.",confid:"Gizlilik",plein:"Tam ekran (F11)",quitter:"Oyundan çık",choixPub:"Reklam tercihlerim",videoPub:"Reklam izle",videoGain:"Kaldığın yerden devam et, sabır 60",pubAttend:"Reklam geliyor…",pubRate:"Reklam yok ya da sonuna kadar izlenmedi. Sonra tekrar dene.",
 sousTitre:'Trafik ışıkları sende',
 jouer:'Oyna',reprendre:'Devam et',options:'Ayarlar',niveaux:'Kavşaklar',retour:'Geri',
 pause:'Mola',recommencer:'Baştan başla',menu:'Menü',suivant:'Sonraki',
 record:'Rekor: %1',
 etoiles:'%2 üzerinden %1 yıldız',verrou:'Önce önceki bölümü bitir',
 niveau:'Bölüm %1',
 langue:'Dil',sons:'Sesler',musique:'Müzik',anim:'Animasyonlar',flou:'Derinlik bulanıklığı',oui:'Açık',non:'Kapalı',effacer:'İlerlememi sil',effacerSur:'Silmek için tekrar dokun',
 passes:'Geçen',humeur:'Şehrin sabrı',serie:'Yeşil dalga ×%1',points:'Puan',sifflet:'Düdük',siffletPret:'Düdük hazır',
 gagne:'Yollar açık!',perdu:'Trafik kilitlendi',perduD:'Şehrin sabrı taştı.',nouveauRecord:'Yeni rekor!',
 bilan:'%1 araç geçti, %2 kez durmadan geçildi',bilanChoc:'Kaza: %1',objectif3:'3 yıldız için sabrı en az %%1 seviyesinde tut',
 
 tuto2:'Durmadan geçen araçlar yeşil dalga yapar: daha çok puan',
 tuto3:'Öfkeden kızaran sürücü sonunda kırmızıda geçer. Ondan önce yol ver!',
 tutoAmbu:'Ambulans geliyor: yolunu aç',
 tutoSifflet:'Düdük herkesi sakinleştirir. Araçlar geçtikçe yeniden dolar',
 
 choc:'Kaza!',grille:'Kırmızıda geçti!',ambuOk:'Ambulans geçti!',ambuTard:'Ambulans sıkıştı!',
 zoom:'Yakınlaştırmak için iki parmak ya da tekerlek, gezmek için sürükle',
 n1:'Pazar Meydanı',n2:'Okul Caddesi',n3:'Ihlamur Caddesi',n4:'İş çıkışı',n5:'Sağanak',n6:'Üç Işıklar',n7:'Gün batımı',n8:'Büyük Meydan',n9:'İlk kar',n10:'Uykusuz gece',n11:'Şehir merkezi',n12:'Şehirde fırtına',
 fin:'Bütün şehri dize getirdin. Serbest mod seni bekliyor.',
 libre:'Serbest mod',libreS:'Rastgele şehirler, sınırsız',ville:'Şehir no',autreVille:'Başka şehir',taille:'Boyut',petite:'Küçük',moyenne:'Orta',grande:'Büyük',meteo:'Hava',m_hasard:'Rastgele',m_jour:'Gündüz',m_matin:'Sabah',m_soir:'Gün batımı',m_nuit:'Gece',m_pluie:'Yağmur',m_orage:'Fırtına',m_neige:'Kar',circulation:'Trafik',calme:'Sakin',normal:'Normal',dense:'Yoğun',pietons:'Yayalar',perdre:'Kaybedebilirim',tuto1:'Her ışık ayrı ayarlanır: buna dokun',tuto1S:'Her ışık ayrı ayarlanır: buna tıkla',tutoDanger:'Dikkat: kesişen iki yola birden yeşil verirsen kaza olur!',tutoCentre:'Kavşağın ortasına dokun: bütün ışıkları kırmızıya döner',tutoClavier:'Klavyede: rakam kavşağı seçer, %1 %2 %4 %3 ışıklarını değiştirir'
},
en:{
 installer:"Install the game",appSans:"Free, no ads, and playable offline.",appAvec:"Free and playable offline. No ads on Windows, ads on Android.",winD:"Windows 10 or later",andD:"Android 8 or later",winA:"Windows: if a warning appears, choose “More info”, then “Run anyway”.",andA:"Android: open the file on your phone and allow your browser to install apps if asked.",appPartie:"The app starts a new game: your progress here stays in this browser. On iPhone, play right here on this page.",confid:"Privacy",plein:"Full screen (F11)",quitter:"Quit the game",choixPub:"My ad choices",videoPub:"Watch an ad",videoGain:"Carry on, patience back to 60%",pubAttend:"The ad is on its way…",pubRate:"No ad available, or not watched to the end. Try again later.",
 sousTitre:'You run the lights',
 jouer:'Play',reprendre:'Resume',options:'Options',niveaux:'Junctions',retour:'Back',
 pause:'Paused',recommencer:'Restart',menu:'Menu',suivant:'Next',
 record:'Best: %1',
 etoiles:'%1 stars out of %2',verrou:'Finish the previous level first',
 niveau:'Level %1',
 langue:'Language',sons:'Sounds',musique:'Music',anim:'Animations',flou:'Depth blur',oui:'On',non:'Off',effacer:'Erase my progress',effacerSur:'Tap again to erase',
 passes:'Through',humeur:'City patience',serie:'Green wave ×%1',points:'Points',sifflet:'Whistle',siffletPret:'Whistle ready',
 gagne:'Smooth traffic!',perdu:'Gridlock',perduD:'The city ran out of patience.',nouveauRecord:'New best!',
 bilan:'%1 vehicles through, %2 non-stop crossings',bilanChoc:'Crashes: %1',objectif3:'Keep patience above %1% for 3 stars',
 
 tuto2:'Cars that get through without stopping make a green wave: more points',
 tuto3:'A driver red with anger ends up running the light. Let them through first!',
 tutoAmbu:'An ambulance is coming: clear its way',
 tutoSifflet:'The whistle calms everyone down. It recharges as cars get through',
 
 choc:'Crash!',grille:'Ran the red!',ambuOk:'Ambulance through!',ambuTard:'Ambulance stuck!',
 zoom:'Pinch or scroll to zoom, drag to move around',
 n1:'Market Square',n2:'School Street',n3:'Linden Avenue',n4:'Rush hour',n5:'Downpour',n6:'Three Lights',n7:'Sundown',n8:'The Big Square',n9:'First snow',n10:'Up all night',n11:'City centre',n12:'Storm over the city',
 fin:'You tamed the whole city. Free play is waiting.',
 libre:'Free play',libreS:'Random cities, no end',ville:'City no.',autreVille:'Another city',taille:'Size',petite:'Small',moyenne:'Medium',grande:'Large',meteo:'Weather',m_hasard:'Random',m_jour:'Daylight',m_matin:'Morning',m_soir:'Sunset',m_nuit:'Night',m_pluie:'Rain',m_orage:'Storm',m_neige:'Snow',circulation:'Traffic',calme:'Light',normal:'Normal',dense:'Heavy',pietons:'Pedestrians',perdre:'You can lose',tuto1:'Each light works on its own: tap this one',tuto1S:'Each light works on its own: click this one',tutoDanger:'Careful: give two crossing streets a green and they will crash!',tutoCentre:'Tap the middle of a junction to turn all its lights red',tutoClavier:'Keyboard: a number picks the junction, %1 %2 %4 %3 switch its lights'
}
};
let langue='fr';
function choisirLangue(l){langue=LANGUES[l]?l:'en'}
function t(cle,...v){let s=(TEXTES[langue]||TEXTES.en)[cle];if(s===undefined)s=TEXTES.fr[cle]??cle;return s.replace(/%(\d)/g,(_,i)=>v[i-1]??'')}
function nombre(n){return new Intl.NumberFormat(langue).format(n)}
