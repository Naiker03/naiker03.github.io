# NaikeR, jeux et logiciels gratuits

Le site : **https://naiker03.github.io/**

Site statique, sans étape de construction : accueil dans `index.html`, les trois jeux créés en équipe dans `equipe.html`, page de RGB PC avec sa démonstration et son téléchargement dans `rgb-pc.html` (`rgb-pc.css`, `rgb-pc.js`), apparence dans `style.css` et `accueil.css`, textes en six langues dans `langues.js`, images dans `img/`. Les scènes 3D : `fond3d.js` (moteur commun), `accueil-3d.js` (8 227 cubes qui prennent la forme de chaque projet), `equipe-3d.js` (station en anneau, avec des modèles copiés des jeux dans `3d/jeux/`). Three.js est dans `3d/`, avec sa licence MIT. Un push sur `main` met le site à jour.

Le ton : des textes de produit qui vouvoient le visiteur, sans « je », et rien qui ne soit vérifié. Pour ajouter un projet à l'accueil : copier une `<section class="projet" data-vue>`, changer son `id`, ajouter son lien dans `#index`, puis sa forme, sa couleur et sa pose dans `accueil-3d.js`, dans le même ordre.

Chaque texte traduit a une clé (`data-t`, `data-alt`) : l'ajouter dans toutes les langues, puis lancer `node outils/test-langues.js`. Un lien peut imposer la langue : `?lang=tr`.

La police Archivo est sous licence SIL Open Font License.
