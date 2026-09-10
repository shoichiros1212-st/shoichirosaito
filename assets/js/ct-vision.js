(() => {

'use strict';
const viewer=document.getElementById('ctv-viewer');
const region=document.getElementById('ctv-region');
const reveals=document.getElementById('ctv-reveals');
const status=document.getElementById('ctv-status');
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const animations=new Set();
document.getElementById('ctv-loading').hidden=false;
let ready=false,complete=false,pointerStart=null;
function reveal(x,y,radius=85){
  if(!ready||complete)return;
  const circle=document.createElementNS('http://www.w3.org/2000/svg','circle');
  circle.setAttribute('cx',x);circle.setAttribute('cy',y);
  circle.setAttribute('fill','url(#ctv-feather)');reveals.append(circle);
  const start=performance.now();
  function frame(now){
    const progress=reducedMotion.matches?1:Math.min(1,(now-start)/850);
    circle.setAttribute('r',radius*(1-Math.pow(1-progress,3)));
    if(progress<1){const next=requestAnimationFrame(time=>{animations.delete(next);frame(time)});animations.add(next)}
  }
  frame(start);
  status.textContent='The area around your tap has changed. Try another point within either lung.';
}
function clearAnimations(){animations.forEach(cancelAnimationFrame);animations.clear()}
function showAll(){
  if(!ready)return;
  complete=false;clearAnimations();reveals.replaceChildren();reveal(245,405,610);reveal(735,460,560);complete=true;
  status.textContent='Both lung fields are revealed. Select Reset to compare with the original CT.';
}
viewer.addEventListener('pointerdown',event=>{pointerStart={x:event.clientX,y:event.clientY,id:event.pointerId}});
viewer.addEventListener('pointercancel',()=>{pointerStart=null});
viewer.addEventListener('pointerup',event=>{
  if(!pointerStart||pointerStart.id!==event.pointerId)return;
  const moved=Math.hypot(event.clientX-pointerStart.x,event.clientY-pointerStart.y);pointerStart=null;
  if(moved>12||!ready)return;
  const matrix=viewer.getScreenCTM();if(!matrix)return;
  const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
  if(region.isPointInFill(point)){reveal(point.x,point.y)}
  else status.textContent='Tap anywhere within either lung. Select Show tap areas to see the locations.';
});
viewer.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();showAll()}});
document.getElementById('ctv-reset').addEventListener('click',()=>{
  clearAnimations();reveals.replaceChildren();complete=false;
  status.textContent='Original CT restored. Tap anywhere within either lung to explore again.';
});
document.getElementById('ctv-hint').addEventListener('click',event=>{
  const shown=event.currentTarget.getAttribute('aria-pressed')!=='true';
  event.currentTarget.setAttribute('aria-pressed',String(shown));
  event.currentTarget.textContent=shown?'Hide tap areas':'Show tap areas';
  document.getElementById('ctv-guide').setAttribute('visibility',shown?'visible':'hidden');
});
Promise.all(['ctv-before','ctv-after'].map(id=>new Promise((resolve,reject)=>{
  const probe=new Image();probe.onload=resolve;probe.onerror=reject;
  probe.src=document.getElementById(id).getAttribute('href');
}))).then(()=>{ready=true;document.getElementById('ctv-loading').hidden=true;document.querySelectorAll('#ct-vision button').forEach(button=>button.disabled=false)}).catch(()=>{
  document.getElementById('ctv-loading').textContent='The CT images could not load. Please reload the page.';
});

})();
