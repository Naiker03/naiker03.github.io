// Numéro affiché sur l'accueil et dans le nom de l'appli Android : l'augmenter ici, et seulement ici, à chaque nouvelle version.
const VERSION='3.0';
// Tous les textes du jeu, en trois langues. %1 = valeur. outils/test-langues.js vérifie qu'il ne manque rien.
const LANGUES={fr:'Français',tr:'Türkçe',en:'English'};
const TEXTES={
fr:{titre:'Plouf Pompiers',balade:'Garde libre',caserne:'POMPIERS',depart:'Au feu ! En route !',ordre:'De garde : va partout où ça fume !',astuce:'Suis les flèches et arrête-toi devant la fumée',vide:'Plus d\'eau ! Va à une borne rouge',pleinEau:'Glou glou, le plein !',eau:'Eau : %1',
 sauves:'Missions réussies : %1',places:'Eau',ef_eau:'Vise les flammes avec l\'eau !',ef_hoquet:'Le dragon a le hoquet ! Éteins ses flammes',ef_echelle:'Tire l\'échelle jusqu\'en haut !',ef_toile:'Glisse la toile juste dessous !',ef_boire:'Donne-lui à boire !',e_eau:'Lance à eau',e_echelle:'Échelle',
 e_toile:'Toile pour sauter',e_boire:'Faire boire le dragon',rire:'Hi hi !',nananere:'Nananère !',youpi:'Youpi !',hic:'Hic !',rot:'Aaah, merci !',v_camion:'Camion de pompiers',v_elephant:'Éléphantmobile',
 v_echelle:'Grande échelle',v_monstre:'Camion géant',a_lance:'Lance plus forte',c_chien:'Pastille, chien pompier',d_chien:'Avec lui, chaque mission rapporte plus',z_village:'Le village au soleil',z_farwest:'Le Far West',z_jouets:'Le pays des jouets',z_dragons:'L\'île aux dragons',
 ou:'Où veux-tu être de garde ?',jouer:'Jouer',garage:'Garage',options:'Réglages',fermer:'Fermer',langue:'Langue',sons:'Bruits',musique:'Musique',vibre:'Vibrations',
 oui:'Oui',non:'Non',retour:'Retour',pause:'Pause',reprendre:'Continuer',accueil:'Accueil',mission:'Mission %1',astuceDoigt:'Glisse ton doigt pour conduire',astuceClavier:'Conduis avec les flèches ou la souris',
 astuceTurbo:'Sirène : les voitures te laissent passer !',aie:'Oups !',merci:'Merci !',bravo:'Bravo !',suivante:'Mission suivante',nouveau:'Nouvel endroit : %1',turbo:'Sirène turbo',vehicules:'Véhicules',atelier:'Atelier',
 copains:'Copains',peinture:'Peinture',acheter:'Acheter',choisir:'Choisir',choisi:'C\'est le tien !',manque:'Il te manque %1 pièces',vitesse:'Vitesse',precedent:'Précédent',apres:'Suivant',
 complet:'Au maximum !',niveau:'Niveau %1',a_moteur:'Moteur plus rapide',a_turbo:'Sirène plus longue',c_drone:'Bip, petit drone',d_drone:'Il attrape les pièces de loin',p_rouge:'Rouge',p_bleu:'Bleu',p_vert:'Vert',
 p_rose:'Rose',p_orange:'Orange',p_violet:'Violet',p_menthe:'Menthe',p_or:'Or',v_moto:'Side-car',v_quatre:'Tout-terrain',v_bolide:'Bolide',v_helico:'Hélicoptère',
 bloque:'Encore fermé : joue les missions',achete:'Super, c\'est à toi !',etoiles:'Étoiles : %1 sur 3',argent:'Argent : %1'},
tr:{titre:'Foş Foş İtfaiye',balade:'Serbest nöbet',caserne:'İTFAİYE',depart:'Yangın var! Haydi yola!',ordre:'Nöbettesin: duman çıkan her yere git!',astuce:'Okları takip et, dumanın önünde dur',vide:'Su bitti! Kırmızı musluğa git',pleinEau:'Lıkır lıkır, depo dolu!',eau:'Su: %1',
 sauves:'Başarılan görev: %1',places:'Su',ef_eau:'Suyu alevlere tut!',ef_hoquet:'Ejderhayı hıçkırık tuttu! Alevlerini söndür',ef_echelle:'Merdiveni yukarı kadar çek!',ef_toile:'Brandayı tam altına kaydır!',ef_boire:'Ona su içir!',e_eau:'Su hortumu',e_echelle:'Merdiven',
 e_toile:'Atlama brandası',e_boire:'Ejderhaya su içir',rire:'Hi hi!',nananere:'Tutamazsın ki!',youpi:'Yaşasın!',hic:'Hık!',rot:'Oooh, teşekkürler!',v_camion:'İtfaiye kamyonu',v_elephant:'Filmobil',
 v_echelle:'Uzun merdivenli kamyon',v_monstre:'Dev itfaiye kamyonu',a_lance:'Daha güçlü hortum',c_chien:'İtfaiyeci köpek Benek',d_chien:'Onunla her görev daha çok kazandırır',z_village:'Güneşli köy',z_farwest:'Vahşi Batı',z_jouets:'Oyuncak diyarı',z_dragons:'Ejderha adası',
 ou:'Nerede nöbet tutmak istersin?',jouer:'Oyna',garage:'Garaj',options:'Ayarlar',fermer:'Kapat',langue:'Dil',sons:'Sesler',musique:'Müzik',vibre:'Titreşim',
 oui:'Açık',non:'Kapalı',retour:'Geri',pause:'Mola',reprendre:'Devam et',accueil:'Ana sayfa',mission:'Görev %1',astuceDoigt:'Sürmek için parmağını kaydır',astuceClavier:'Ok tuşlarıyla ya da fareyle sür',
 astuceTurbo:'Siren: arabalar sana yol verir!',aie:'Hop!',merci:'Teşekkürler!',bravo:'Aferin!',suivante:'Sonraki görev',nouveau:'Yeni yer: %1',turbo:'Turbo siren',vehicules:'Araçlar',atelier:'Atölye',
 copains:'Dostlar',peinture:'Boya',acheter:'Satın al',choisir:'Seç',choisi:'Bu senin!',manque:'%1 altın daha lazım',vitesse:'Hız',precedent:'Önceki',apres:'Sonraki',
 complet:'En üst seviye!',niveau:'Seviye %1',a_moteur:'Daha hızlı motor',a_turbo:'Daha uzun siren',c_drone:'Minik dron Bip',d_drone:'Altınları uzaktan toplar',p_rouge:'Kırmızı',p_bleu:'Mavi',p_vert:'Yeşil',
 p_rose:'Pembe',p_orange:'Turuncu',p_violet:'Mor',p_menthe:'Nane yeşili',p_or:'Altın',v_moto:'Sepetli motosiklet',v_quatre:'Arazi aracı',v_bolide:'Yarış arabası',v_helico:'Helikopter',
 bloque:'Henüz kapalı: görevleri oyna',achete:'Harika, artık senin!',etoiles:'Yıldız: 3 üzerinden %1',argent:'Para: %1'},
en:{titre:'Splash Fire Crew',balade:'Free duty',caserne:'FIRE STATION',depart:'Fire! Let\'s go!',ordre:'On duty: go wherever you see smoke!',astuce:'Follow the arrows and stop by the smoke',vide:'No more water! Go to a red hydrant',pleinEau:'Glug glug, all full!',eau:'Water: %1',
 sauves:'Jobs done: %1',places:'Water',ef_eau:'Spray the flames!',ef_hoquet:'The dragon has hiccups! Put out the flames',ef_echelle:'Pull the ladder all the way up!',ef_toile:'Slide the trampoline right below!',ef_boire:'Give the dragon a drink!',e_eau:'Water hose',e_echelle:'Ladder',
 e_toile:'Trampoline',e_boire:'Give the dragon a drink',rire:'Hee hee!',nananere:'Can\'t catch me!',youpi:'Yippee!',hic:'Hic!',rot:'Aaah, thank you!',v_camion:'Fire engine',v_elephant:'Elephantmobile',
 v_echelle:'Ladder truck',v_monstre:'Monster fire truck',a_lance:'Stronger hose',c_chien:'Dot the fire dog',d_chien:'Every job earns more with this dog',z_village:'Sunny village',z_farwest:'The Wild West',z_jouets:'Toy land',z_dragons:'Dragon island',
 ou:'Where do you want to be on duty?',jouer:'Play',garage:'Garage',options:'Settings',fermer:'Close',langue:'Language',sons:'Sounds',musique:'Music',vibre:'Vibration',
 oui:'On',non:'Off',retour:'Back',pause:'Break time',reprendre:'Keep going',accueil:'Home',mission:'Mission %1',astuceDoigt:'Slide your finger to drive',astuceClavier:'Drive with the arrow keys or the mouse',
 astuceTurbo:'Siren: cars let you through!',aie:'Oops!',merci:'Thank you!',bravo:'Well done!',suivante:'Next mission',nouveau:'New place: %1',turbo:'Turbo siren',vehicules:'Vehicles',atelier:'Workshop',
 copains:'Friends',peinture:'Paint',acheter:'Buy',choisir:'Choose',choisi:'This one is yours!',manque:'You need %1 more coins',vitesse:'Speed',precedent:'Previous',apres:'Next',
 complet:'Fully upgraded!',niveau:'Level %1',a_moteur:'Faster engine',a_turbo:'Longer siren',c_drone:'Beep the little drone',d_drone:'Grabs coins from far away',p_rouge:'Red',p_bleu:'Blue',p_vert:'Green',
 p_rose:'Pink',p_orange:'Orange',p_violet:'Purple',p_menthe:'Mint',p_or:'Gold',v_moto:'Sidecar',v_quatre:'Off-roader',v_bolide:'Racing car',v_helico:'Helicopter',
 bloque:'Still closed: play the missions',achete:'Great, it\'s yours!',etoiles:'Stars: %1 out of 3',argent:'Money: %1'}};
let langue='en';
const t=(k,v)=>(TEXTES[langue][k]??k).replace('%1',v),nombre=n=>n.toLocaleString(langue);
