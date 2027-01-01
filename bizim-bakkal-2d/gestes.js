// Glisser et déposer, à la souris comme au doigt. Un simple appui reste un clic normal.
// Gestes({prendre(e) -> prise ou null (fixe : s'appuie, ne se glisse pas), bouger(prise,x,y), lacher(prise,x,y) -> vrai si déposé})
window.Gestes=({prendre,bouger,lacher})=>{
  let d=null, bloque=false;
  const poser=(x,y)=>{ const f=d.fant; if(!f) return; const v=Math.max(-14,Math.min(14,(x-d.px)*.9)); d.r=(d.r||0)*.8+v*.2; d.px=x; f.style.transform=`translate(${x-d.w/2}px,${y-d.h*d.haut}px) rotate(${d.r}deg)`; };
  const debut=(x,y)=>{ d.actif=true; const s=d.prise.el, R=s.getBoundingClientRect(); document.body.dataset.glisse=d.prise.type;
    if(d.prise.html){ const f=d.fant=document.createElement('div'); f.className='fantome '+d.prise.type; f.innerHTML=d.prise.html; d.w=d.prise.w||R.width; f.style.width=d.w+'px'; document.body.append(f); d.h=f.offsetHeight; d.haut=d.doigt?.85:.5; s.classList.add('pris'); }
    d.R=R; d.px=x; poser(x,y); };
  const fin=(x,y,annule)=>{ const g=d; d=null; if(!g) return; if(!g.actif){ if(g.doigt&&!annule&&(!g.prise.fixe||g.prise.el.contains(document.elementFromPoint(x,y)))) g.prise.el.click(); return; } delete document.body.dataset.glisse;
    if(!g.doigt) bloque=true; setTimeout(()=>bloque=false,60); // le clic qui suit un glissement ne compte pas
    g.prise.el.classList.remove('pris'); const ok=!annule&&lacher(g.prise,x,y);
    if(g.fant){ if(ok) g.fant.remove(); else g.fant.animate([{},{transform:`translate(${g.R.x+g.R.width/2-g.w/2}px,${g.R.y+g.R.height/2-g.h/2}px)`,opacity:.4}],{duration:170,easing:'ease-out'}).onfinish=()=>g.fant.remove(); } };
  document.addEventListener('pointerdown',e=>{ if(d||e.button||!e.isPrimary) return; const p=prendre(e); if(p) d={prise:p,x:e.clientX,y:e.clientY,id:e.pointerId,doigt:e.pointerType=='touch'}; });
  // au doigt, on gère tout nous-mêmes : sinon le navigateur avale l'appui qui suit de près un glissement
  document.addEventListener('touchstart',e=>{ if(d?.doigt&&e.touches.length==1) e.preventDefault(); },{passive:false});
  document.addEventListener('pointermove',e=>{ if(!d||e.pointerId!=d.id) return; if(d.prise.fixe) return; if(!d.actif){ if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<7) return; debut(d.x,d.y); } poser(e.clientX,e.clientY); bouger(d.prise,e.clientX,e.clientY,d.x,d.y); });
  document.addEventListener('pointerup',e=>{ if(d&&e.pointerId==d.id) fin(e.clientX,e.clientY); });
  document.addEventListener('pointercancel',e=>{ if(d&&e.pointerId==d.id) fin(0,0,true); });
  document.addEventListener('click',e=>{ if(bloque&&e.isTrusted){ e.stopPropagation(); e.preventDefault(); bloque=false; } },true);
  document.addEventListener('dragstart',e=>e.preventDefault());
  return {annule(){ if(d) fin(0,0,true); }};
};
