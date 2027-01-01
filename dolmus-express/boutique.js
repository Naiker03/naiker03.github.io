// Pub et téléchargement. Ici, sans pub : le site et la version Windows n'en ont jamais.
// Dans l'appli Android avec pub, appli/mobile.js remplace ces fonctions par les vraies.
window.Boutique={
  web:!window.fenetre&&!window.Capacitor?.isNativePlatform?.(), // vrai sur le site : le jeu propose alors de télécharger l'appli
  pubAndroid:document.documentElement.dataset.pub=='1',        // vrai si l'appli donnée sur le site a de la pub (placé par appli/preparer.js)
  actif:false,    // vrai si l'appareil peut montrer des pubs
  choixPub:false, // vrai s'il faut proposer de revoir ses choix de confidentialité
  async video(){return false}, async entre(){return false}, async revoir(){},
};
