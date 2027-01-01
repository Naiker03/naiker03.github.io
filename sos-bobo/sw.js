// Garde le jeu sur le téléphone pour jouer sans internet. VERSION est remplie par outils/publier.mjs.
// Le site partage son adresse avec d'autres jeux : ne toucher qu'aux réserves « sosbobo- ».
const VERSION='48b738a37f',NOM='sosbobo-'+VERSION,FICHIERS=["./","index.html","style.css","langues.js","sons.js","three.min.js","modeles.js","ville.js","jeu.js","manifest.webmanifest","icones/apple-180.png","icones/icone-192.png","icones/icone-512.png","icones/masque-512.png","polices/baloo-2-latin-600-normal.woff2","polices/baloo-2-latin-800-normal.woff2","polices/baloo-2-latin-ext-600-normal.woff2","polices/baloo-2-latin-ext-800-normal.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(NOM).then(c=>c.addAll(FICHIERS.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(L=>Promise.all(L.filter(n=>n.startsWith('sosbobo-')&&n!=NOM).map(n=>caches.delete(n))))));
self.addEventListener('fetch',e=>{if(e.request.method!='GET'||!e.request.url.startsWith(self.registration.scope))return;
  e.respondWith(caches.open(NOM).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
