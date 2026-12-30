# Portfolio de NaikeR

Mes jeux, logiciels et sites : **https://naiker03.github.io/**

Site statique, sans étape de construction : projets solo dans `index.html`, projets d'équipe dans `equipe.html`, page de RGB PC avec sa démonstration dans `rgb-pc.html` (`rgb-pc.css`, `rgb-pc.js`), apparence dans `style.css`, textes en six langues dans `langues.js`, images dans `img/`. Un push sur `main` met le site à jour.

Pour ajouter un projet : dans la bonne page, copier une `<section class="projet">`, changer son `id` et ses couleurs (`--fond`, `--texte`, `--bouton`, `--sur`), puis ajouter sa vignette dans `<nav class="mur">`.

Chaque texte traduit a une clé (`data-t`, `data-alt`) : l'ajouter dans toutes les langues, puis lancer `node outils/test-langues.js`. Un lien peut imposer la langue : `?lang=tr`.

La police Archivo est sous licence SIL Open Font License.
