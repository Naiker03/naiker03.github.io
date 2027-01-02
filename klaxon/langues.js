// Tous les textes du jeu. %1, %2 = valeurs ; dans les aides, %1 = « Touche » ou « Clique sur ». Bulles : 60 signes au plus. outils/test-langues.js vérifie qu'il ne manque rien.
const LANGUES={fr:'Français',tr:'Türkçe',en:'English'};
const TEXTES={
fr:{
 installer:"Installer le jeu",appSans:"Gratuit, sans pub, et jouable sans internet.",appAvec:"Gratuit, et jouable sans internet. Sans pub sur Windows, avec pub sur Android.",winD:"Windows 10 ou plus récent",andD:"Android 8 ou plus récent",winA:"Windows : si un avertissement s'affiche, choisis « Informations complémentaires », puis « Exécuter quand même ».",andA:"Android : ouvre le fichier sur ton téléphone et autorise ton navigateur à installer des applis s'il le demande.",appPartie:"L'appli commence une nouvelle partie : ta progression d'ici reste dans ce navigateur. Sur iPhone, joue directement sur cette page.",confid:"Confidentialité",plein:"Plein écran (F11)",quitter:"Quitter le jeu",choixPub:"Mes choix de pub",videoPub:"Regarder une pub",videoGain:"Continue la partie, patience à 60 %",pubAttend:"La pub arrive…",pubRate:"Pas de pub disponible, ou pas vue en entier. Réessaie plus tard.",
 sousTitre:'À toi les feux rouges',
 jouer:'Jouer',reprendre:'Reprendre',options:'Options',niveaux:'Carrefours',retour:'Retour',
 recommencer:'Recommencer',menu:'Menu',suivant:'Suivant',
 record:'Record : %1',
 etoiles:'%1 étoiles sur %2',verrou:'Termine le niveau précédent',
 niveau:'Niveau %1',
 langue:'Langue',sons:'Sons',musique:'Musique',anim:'Animations',flou:'Flou de profondeur',oui:'Oui',non:'Non',effacer:'Effacer ma progression',effacerSur:'Touche encore pour effacer',
 passes:'Passés',humeur:'Patience de la ville',serie:'Onde verte ×%1',points:'Points',sifflet:'Sifflet',siffletPret:'Sifflet prêt',
 gagne:'Ça roule !',perdu:'Bouchon total',perduD:'La ville a perdu patience.',nouveauRecord:'Nouveau record !',
 bilan:'%1 véhicules passés, %2 passages sans s\'arrêter',bilanChoc:'Accidents : %1',
 choc:'Accident !',grille:'Feu grillé !',ambuOk:'Ambulance passée !',ambuTard:'Ambulance bloquée !',
 n1:'Place du Marché',n2:'Rue des Écoles',n3:'Avenue des Tilleuls',n4:'Heure de pointe',n5:'Averse',n6:'Les Trois Feux',n7:'Coucher de soleil',n8:'Le Grand Carré',n9:'Première neige',n10:'Nuit blanche',n11:'Centre-ville',n12:'Orage sur la ville',
 fin:'Tu as dompté toute la ville. Le mode libre t\'attend.',
 libre:'Mode libre',libreS:'Des villes au hasard, sans fin',ville:'Ville n°',autreVille:'Autre ville',taille:'Taille',petite:'Petite',moyenne:'Moyenne',grande:'Grande',meteo:'Météo',m_hasard:'Au hasard',m_jour:'Plein jour',m_matin:'Matin',m_soir:'Coucher de soleil',m_nuit:'Nuit',m_pluie:'Pluie',m_orage:'Orage',m_neige:'Neige',circulation:'Circulation',calme:'Calme',normal:'Normale',dense:'Dense',pietons:'Piétons',
 touche:"Touche",clique:"Clique sur",tuto1:"%1 ce feu rouge : il passe au vert",tuto2:"Chaque feu se règle seul. %1 celui d'en face",tuto3:"Bravo, les voitures passent !",tuto4:"L'autre rue attend. %1 le milieu pour tout arrêter",tuto5:"Tout est rouge. %1 ce feu pour ouvrir l'autre rue",tuto6:"Encore un ! %1 celui d'en face",tutoRappel:"%1 l'endroit montré par la flèche",tutoBravo:"Bravo, tu sais jouer !",
 objectif:"Fais passer %1 voitures",objectif3:"Garde la patience au-dessus de %1 % pour 3 étoiles",objLibre:"Tiens le plus longtemps possible !",objZen:"Aucune limite : fais rouler la ville",atteint:"Objectif atteint !",
 danger:"Danger ! Ces rues se croisent : remets-en une au rouge",colere:"Conducteur en colère ! Ouvre-lui, ou il grille le feu",onde:"Passer sans s'arrêter fait une onde verte : plus de points",tutoSifflet:"Ils s'énervent ! %1 le sifflet pour les calmer",tutoPaire:"Ce bouton change 1 feu, ou les 2 face à face",tutoAmbu:"Une ambulance arrive : ouvre-lui la route",tutoClavier:"Chiffre : carrefour. %1 %2 %4 %3 : ses feux. R : 1 ou 2",clavierPlus:"E : tout au rouge. Espace : sifflet. P : pause.",zoom:"Pince pour zoomer, glisse pour bouger",zoomS:"Molette pour zoomer, glisse pour bouger",
 unFeu:"1 feu",deuxFeux:"2 feux",paire:"Changer 2 feux à la fois",pause:"Pause",perdre:"On peut perdre",
 quitte:"Belle tournée !",conseilVerts:"Conseil : mets une rue au rouge avant d'ouvrir celle qui la croise.",conseilColere:"Conseil : ouvre d'abord la rue où les visages rougissent.",conseil:"Conseil : change les feux plus souvent, sans laisser grandir une file.",aide:"On t'aide un peu : les conducteurs seront plus patients.",etoilesPlus:"Patience à la fin : %1 %. Il en faut %2 pour %3 étoiles."
},
tr:{
 installer:"Oyunu yükle",appSans:"Ücretsiz, reklamsız ve internetsiz oynanır.",appAvec:"Ücretsiz ve internetsiz oynanır. Windows'ta reklamsız, Android'de reklamlı.",winD:"Windows 10 veya üstü",andD:"Android 8 veya üstü",winA:"Windows: Bir uyarı çıkarsa önce “Ek bilgi”, sonra “Yine de çalıştır” seçeneğine tıkla.",andA:"Android: Dosyayı telefonunda aç. Sorarsa tarayıcının uygulama yüklemesine izin ver.",appPartie:"Uygulama yeni bir oyunla başlar: Buradaki ilerlemen bu tarayıcıda kalır. iPhone'da doğrudan bu sayfada oyna.",confid:"Gizlilik",plein:"Tam ekran (F11)",quitter:"Oyundan çık",choixPub:"Reklam tercihlerim",videoPub:"Reklam izle",videoGain:"Kaldığın yerden devam et, sabır 60",pubAttend:"Reklam geliyor…",pubRate:"Reklam yok ya da sonuna kadar izlenmedi. Sonra tekrar dene.",
 sousTitre:'Trafik ışıkları sende',
 jouer:'Oyna',reprendre:'Devam et',options:'Ayarlar',niveaux:'Kavşaklar',retour:'Geri',
 recommencer:'Baştan başla',menu:'Menü',suivant:'Sonraki',
 record:'Rekor: %1',
 etoiles:'%2 üzerinden %1 yıldız',verrou:'Önce önceki bölümü bitir',
 niveau:'Bölüm %1',
 langue:'Dil',sons:'Sesler',musique:'Müzik',anim:'Animasyonlar',flou:'Derinlik bulanıklığı',oui:'Açık',non:'Kapalı',effacer:'İlerlememi sil',effacerSur:'Silmek için tekrar dokun',
 passes:'Geçen',humeur:'Şehrin sabrı',serie:'Yeşil dalga ×%1',points:'Puan',sifflet:'Düdük',siffletPret:'Düdük hazır',
 gagne:'Yollar açık!',perdu:'Trafik kilitlendi',perduD:'Şehrin sabrı taştı.',nouveauRecord:'Yeni rekor!',
 bilan:'%1 araç geçti, %2 kez durmadan geçildi',bilanChoc:'Kaza: %1',
 choc:'Kaza!',grille:'Kırmızıda geçti!',ambuOk:'Ambulans geçti!',ambuTard:'Ambulans sıkıştı!',
 n1:'Pazar Meydanı',n2:'Okul Caddesi',n3:'Ihlamur Caddesi',n4:'İş çıkışı',n5:'Sağanak',n6:'Üç Işıklar',n7:'Gün batımı',n8:'Büyük Meydan',n9:'İlk kar',n10:'Uykusuz gece',n11:'Şehir merkezi',n12:'Şehirde fırtına',
 fin:'Bütün şehri dize getirdin. Serbest mod seni bekliyor.',
 libre:'Serbest mod',libreS:'Rastgele şehirler, sınırsız',ville:'Şehir no',autreVille:'Başka şehir',taille:'Boyut',petite:'Küçük',moyenne:'Orta',grande:'Büyük',meteo:'Hava',m_hasard:'Rastgele',m_jour:'Gündüz',m_matin:'Sabah',m_soir:'Gün batımı',m_nuit:'Gece',m_pluie:'Yağmur',m_orage:'Fırtına',m_neige:'Kar',circulation:'Trafik',calme:'Sakin',normal:'Normal',dense:'Yoğun',pietons:'Yayalar',
 touche:"dokun",clique:"tıkla",tuto1:"Bu kırmızı ışığa %1: yeşile dönsün",tuto2:"Her ışık ayrı çalışır. Karşıdakine de %1",tuto3:"Harika, arabalar geçiyor!",tuto4:"Sıra öbür yolda. Hepsini durdurmak için ortaya %1",tuto5:"Hepsi kırmızı. Öbür yolu açmak için bu ışığa %1",tuto6:"Bir tane daha! Karşıdakine de %1",tutoRappel:"Okun gösterdiği yere %1",tutoBravo:"Bravo, oyunu kaptın!",
 objectif:"%1 araba geçir",objectif3:"3 yıldız için sabrı en az %%1 seviyesinde tut",objLibre:"Dayanabildiğin kadar dayan!",objZen:"Sınır yok: şehri akıt, keyfine bak",atteint:"Hedef tamam!",
 danger:"Dikkat! Bu yollar kesişiyor: birini kırmızıya çevir",colere:"Sürücü çok kızdı! Yol ver, yoksa kırmızıda geçecek",onde:"Durmadan geçen araçlar yeşil dalga yapar: daha çok puan",tutoSifflet:"Sinirleniyorlar! Sakinleştirmek için düdüğe %1",tutoPaire:"Bu düğme tek ışığı ya da karşılıklı 2 ışığı değiştirir",tutoAmbu:"Ambulans geliyor: yolunu aç",tutoClavier:"Rakam: kavşak. %1 %2 %4 %3: ışıkları. R: 1 ya da 2",clavierPlus:"E: hepsi kırmızı. Boşluk: düdük. P: duraklat.",zoom:"İki parmakla yakınlaştır, sürükleyerek gez",zoomS:"Fare tekerleğiyle yakınlaştır, sürükleyerek gez",
 unFeu:"1 ışık",deuxFeux:"2 ışık",paire:"2 ışığı birden değiştir",pause:"Duraklatıldı",perdre:"Kaybetme",
 quitte:"Güzel iş çıkardın!",conseilVerts:"İpucu: bir yolu açmadan önce onunla kesişen yolu kırmızıya çevir.",conseilColere:"İpucu: önce yüzlerin kızardığı yolu aç.",conseil:"İpucu: ışıkları daha sık değiştir, kuyruk uzamasın.",aide:"Sana biraz yardım ediyoruz: sürücüler daha sabırlı olacak.",etoilesPlus:"Sondaki sabır: %%1. %3 yıldız için en az %%2 gerek."
},
en:{
 installer:"Install the game",appSans:"Free, no ads, and playable offline.",appAvec:"Free and playable offline. No ads on Windows, ads on Android.",winD:"Windows 10 or later",andD:"Android 8 or later",winA:"Windows: if a warning appears, choose “More info”, then “Run anyway”.",andA:"Android: open the file on your phone and allow your browser to install apps if asked.",appPartie:"The app starts a new game: your progress here stays in this browser. On iPhone, play right here on this page.",confid:"Privacy",plein:"Full screen (F11)",quitter:"Quit the game",choixPub:"My ad choices",videoPub:"Watch an ad",videoGain:"Carry on, patience back to 60%",pubAttend:"The ad is on its way…",pubRate:"No ad available, or not watched to the end. Try again later.",
 sousTitre:'You run the lights',
 jouer:'Play',reprendre:'Resume',options:'Options',niveaux:'Junctions',retour:'Back',
 recommencer:'Restart',menu:'Menu',suivant:'Next',
 record:'Best: %1',
 etoiles:'%1 stars out of %2',verrou:'Finish the previous level first',
 niveau:'Level %1',
 langue:'Language',sons:'Sounds',musique:'Music',anim:'Animations',flou:'Depth blur',oui:'On',non:'Off',effacer:'Erase my progress',effacerSur:'Tap again to erase',
 passes:'Through',humeur:'City patience',serie:'Green wave ×%1',points:'Points',sifflet:'Whistle',siffletPret:'Whistle ready',
 gagne:'Smooth traffic!',perdu:'Gridlock',perduD:'The city ran out of patience.',nouveauRecord:'New best!',
 bilan:'%1 vehicles through, %2 non-stop crossings',bilanChoc:'Crashes: %1',
 choc:'Crash!',grille:'Ran the red!',ambuOk:'Ambulance through!',ambuTard:'Ambulance stuck!',
 n1:'Market Square',n2:'School Street',n3:'Linden Avenue',n4:'Rush hour',n5:'Downpour',n6:'Three Lights',n7:'Sundown',n8:'The Big Square',n9:'First snow',n10:'Up all night',n11:'City centre',n12:'Storm over the city',
 fin:'You tamed the whole city. Free play is waiting.',
 libre:'Free play',libreS:'Random cities, no end',ville:'City no.',autreVille:'Another city',taille:'Size',petite:'Small',moyenne:'Medium',grande:'Large',meteo:'Weather',m_hasard:'Random',m_jour:'Daylight',m_matin:'Morning',m_soir:'Sunset',m_nuit:'Night',m_pluie:'Rain',m_orage:'Storm',m_neige:'Snow',circulation:'Traffic',calme:'Light',normal:'Normal',dense:'Heavy',pietons:'Pedestrians',
 touche:"Tap",clique:"Click",tuto1:"%1 this red light to turn it green",tuto2:"Each light works on its own. %1 the one opposite",tuto3:"Nice, the cars are moving!",tuto4:"Now the other street. %1 the middle to stop everyone",tuto5:"All red. %1 this light to open the other street",tuto6:"One more! %1 the light opposite",tutoRappel:"%1 where the arrow points",tutoBravo:"Great, you know how to play!",
 objectif:"Get %1 cars through",objectif3:"Keep patience above %1% for 3 stars",objLibre:"Hold on as long as you can!",objZen:"No limit: keep the city moving",atteint:"Goal reached!",
 danger:"Danger! These streets cross: turn one of them red",colere:"Angry driver! Let them go, or they'll run the light",onde:"Cars that never stop make a green wave: more points",tutoSifflet:"They're getting angry! %1 the whistle to calm them",tutoPaire:"This button switches 1 light or 2 facing lights",tutoAmbu:"An ambulance is coming: clear its way",tutoClavier:"Number: junction. %1 %2 %4 %3: its lights. R: 1 or 2",clavierPlus:"E: all red. Space: whistle. P: pause.",zoom:"Pinch to zoom, drag to move around",zoomS:"Scroll to zoom, drag to move around",
 unFeu:"1 light",deuxFeux:"2 lights",paire:"Switch 2 lights at once",pause:"Paused",perdre:"You can lose",
 quitte:"Nice shift!",conseilVerts:"Tip: turn a street red before you open the one that crosses it.",conseilColere:"Tip: first open the street where faces are turning red.",conseil:"Tip: switch the lights more often and don't let a queue grow.",aide:"Here's a little help: drivers will be more patient.",etoilesPlus:"Patience at the end: %1%. You need %2 for %3 stars."
}
};
let langue='fr';
function choisirLangue(l){langue=LANGUES[l]?l:'en'}
function t(cle,...v){let s=(TEXTES[langue]||TEXTES.en)[cle];if(s===undefined)s=TEXTES.fr[cle]??cle;s=s.replace(/%(\d)/g,(_,i)=>v[i-1]??'').replace(/(\d) (?=\p{L})/gu,'$1\u00a0');return langue=='fr'?s.replace(/ (?=[:!?;%»])/g,'\u00a0').replace(/« /g,'«\u00a0'):s}
function nombre(n){return new Intl.NumberFormat(langue).format(n)}
