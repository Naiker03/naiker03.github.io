// node outils/test-langues.js : clés manquantes, en trop, vides ou inconnues, et français des trois pages identique à langues.js
const fs=require('fs'),p=require('path').join(__dirname,'..'),{LANGUES,TEXTES}=require(p+'/langues.js'),h=['index','equipe','rgb-pc'].map(f=>fs.readFileSync(p+'/'+f+'.html','utf8')).join('');let n=0;const non=m=>{n++;console.log('RATÉ',m)};
const K=Object.keys(TEXTES.fr);for(const l in LANGUES){for(const k of K)if(!TEXTES[l]?.[k]?.trim())non(l+' manque '+k);for(const k in TEXTES[l]){if(!K.includes(k))non(l+' en trop '+k);const c=s=>(s.match(/\d/g)||[]).sort().join('');if(c(TEXTES[l][k])!=c(TEXTES.fr[k]))non(l+' chiffres différents '+k)}}
const vus=new Set();for(const m of h.matchAll(/data-t="(\w+)">([^<]*)</g)){vus.add(m[1]);if(TEXTES.fr[m[1]]!==m[2])non('page '+m[1])}for(const m of h.matchAll(/data-(alt|label)="(\w+)" (?:alt|aria-label)="([^"]*)"/g)){vus.add(m[2]);if(TEXTES.fr[m[2]]!==m[3])non('page '+m[2])}
for(const m of h.matchAll(/data-m="(\w+)" content="([^"]*)"/g)){vus.add(m[1]);if(TEXTES.fr[m[1]]!==m[2])non('page '+m[1])}
for(const m of h.matchAll(/data-titre="(\w+)">([^<]*)</g)){vus.add(m[1]);if(TEXTES.fr[m[1]]!==m[2])non('page '+m[1])}
for(const m of h.matchAll(/src="(img[^"]+)"/g))if(!fs.existsSync(p+'/'+m[1]))non('image '+m[1]);
for(const k of K)if(!vus.has(k))non('inutilisé '+k);
for(const m of h.matchAll(/<(p|h1|h2|a|span)([^>]*)>([^<]+)</g))if(!m[2].includes('data-t'))console.log('non traduit (normal pour un nom) :',m[3].trim());
console.log(n?n+' raté(s)':Object.keys(LANGUES).length+' langues, '+K.length+' textes : tout est bon');process.exit(n?1:0);
