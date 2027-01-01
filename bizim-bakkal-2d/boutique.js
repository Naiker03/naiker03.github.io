// Pub, achat « Sans pub » et vibrations. Ici, la version web : rien de tout cela n'existe et le jeu cache les boutons.
// Dans l'appli de téléphone, appli/mobile.js remplace ces fonctions par les vraies.
window.Boutique??={
  web:true,         // vrai sur le site : le jeu propose alors de télécharger les applis Windows et Android
  actif:false,      // vrai si l'appareil peut montrer des pubs et vendre le pack
  vente:false,      // vrai si le pack « Sans pub » peut s'acheter (seulement par le Play Store ou l'App Store)
  sansPub:false,    // vrai si le pack est acheté
  prix:'',          // prix affiché par la boutique du téléphone, dans la monnaie du joueur
  choixPub:false,   // vrai s'il faut proposer de revoir ses choix de confidentialité
  async video(){return false}, async entre(){}, async acheter(){return 'erreur'}, async restaurer(){return false}, async revoir(){}, vibre(){}, avis(){}, lien(u){ window.open(u,'_blank','noopener'); },
};
