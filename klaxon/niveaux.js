// Les niveaux. xs, ys : position des rues ; coupe : rues absentes au bord ('carrefour:sens', sens 0 est, 1 sud, 2 ouest, 3 nord).
// debit : véhicules par minute au début et à la fin ; cible : véhicules à faire passer ; theme : voir decor.js.
const NIVEAUX=[
 {nom:'n1',xs:[0],ys:[0],coupe:[],debit:[26,40],cible:30,theme:'jour',pietons:5,graine:11,tuto:1},
 {nom:'n2',xs:[0,46],ys:[0],coupe:['1:3'],debit:[28,44],cible:45,theme:'jour',pietons:9,graine:23,tuto:2},
 {nom:'n3',xs:[0],ys:[0,46],coupe:[],debit:[34,50],cible:60,theme:'matin',pietons:6,graine:35},
 {nom:'n4',xs:[0],ys:[0],coupe:[],debit:[40,56],cible:65,theme:'jour',pietons:6,ambu:32,graine:41,tuto:3},
 {nom:'n5',xs:[0,46],ys:[0],coupe:[],debit:[40,56],cible:75,theme:'pluie',pietons:5,ambu:45,graine:52},
 {nom:'n6',xs:[0,44,88],ys:[0],coupe:['1:1'],debit:[44,64],cible:85,theme:'jour',pietons:5,ambu:45,graine:67},
 {nom:'n7',xs:[0,46],ys:[0,46],coupe:['0:3','3:1'],debit:[40,58],cible:90,theme:'soir',pietons:5,ambu:45,graine:71},
 {nom:'n8',xs:[0,46],ys:[0,46],coupe:[],debit:[52,74],cible:110,theme:'jour',pietons:5,ambu:40,graine:88},
 {nom:'n9',xs:[0,46],ys:[0,46],coupe:['1:0','2:2'],debit:[38,54],cible:110,theme:'neige',pietons:4,ambu:40,graine:93},
 {nom:'n10',xs:[0,46],ys:[0,46],coupe:[],debit:[58,80],cible:125,theme:'nuit',pietons:4,ambu:35,graine:104},
 {nom:'n11',xs:[0,46,92],ys:[0,46],coupe:['1:3'],debit:[62,88],cible:145,theme:'matin',pietons:4,ambu:35,graine:115},
 {nom:'n12',xs:[0,46,92],ys:[0,46],coupe:[],debit:[68,96],cible:165,theme:'orage',pietons:3,ambu:30,graine:126},
];
// ---- mode libre : une ville au hasard, toujours la même pour un même numéro ----
const TAILLES={petite:[[2,1],[1,2],[2,2]],moyenne:[[2,2],[3,1],[3,2],[2,3]],grande:[[3,2],[3,3],[4,2],[2,4]]},METEOS=['jour','matin','soir','nuit','pluie','orage','neige'],DEBITS={calme:.6,normal:1,dense:1.45};
function generer(graine,o={}){
 let a=(graine*2654435761)>>>0;const rnd=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},un=L=>L[rnd()*L.length|0],ecart=()=>42+(rnd()*17|0);
 const[nx,ny]=un(TAILLES[o.taille]||TAILLES.moyenne),n=nx*ny,xs=[0],ys=[0];while(xs.length<nx)xs.push(xs[xs.length-1]+ecart());while(ys.length<ny)ys.push(ys[ys.length-1]+ecart());
 const voisin=(c,d)=>{const i=c%nx+[1,0,-1,0][d],j=(c/nx|0)+[0,1,0,-1][d];return i<0||j<0||i>=nx||j>=ny?-1:j*nx+i},B=Array.from({length:n},()=>[1,1,1,1]),somme=c=>B[c].reduce((x,y)=>x+y);
 const relie=()=>{const vu=new Set([0]),f=[0];while(f.length){const c=f.pop();for(let d=0;d<4;d++){const v=voisin(c,d);if(B[c][d]&&v>=0&&!vu.has(v)){vu.add(v);f.push(v)}}}return vu.size==n},bords=()=>{let k=0;for(let c=0;c<n;c++)for(let d=0;d<4;d++)if(B[c][d]&&voisin(c,d)<0)k++;return k};
 const R=[];for(let c=0;c<n;c++)for(let d=0;d<4;d++)if(voisin(c,d)<0||d<2)R.push([c,d]);for(let i=R.length-1;i>0;i--){const j=rnd()*(i+1)|0;[R[i],R[j]]=[R[j],R[i]]}
 for(const[c,d]of R){if(rnd()>.45)continue;const v=voisin(c,d),e=(d+2)%4;if(somme(c)<4||v>=0&&somme(v)<4)continue;B[c][d]=0;if(v>=0)B[v][e]=0;if(!relie()||bords()<4){B[c][d]=1;if(v>=0)B[v][e]=1}}
 const coupe=[];B.forEach((b,c)=>b.forEach((x,d)=>x||coupe.push(c+':'+d)));
 const hasardTheme=un(METEOS),f=DEBITS[o.debit]||1,base=(18+n*5.5)*f;
 return{nom:'libre',xs,ys,coupe,debit:[base,base*(o.perdre===false?1.15:2)],duree:300,cible:Infinity,theme:METEOS.includes(o.theme)?o.theme:hasardTheme,pietons:o.pietons===false?0:5,ambu:42,graine,perdre:o.perdre!==false}}
if(typeof module!='undefined')module.exports={NIVEAUX,generer,TAILLES,METEOS,DEBITS};
