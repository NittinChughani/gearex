/* GearEx interaction feedback: accessible toasts, blocking progress state and guided focus. */
(function(){
'use strict';
const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let toastTimer=null,highlightTimer=null,focusFrame=null,overlay=null;
const loadingLeases=new WeakMap();
// Scoped, reference-counted placeholders. Nested account requests cannot hide
// an outer request's skeleton. No timers or simulated minimum loading duration.
function loading(target){
 const node=typeof target==='string'?document.querySelector(target):target;
 if(!node)return ()=>{};
 const count=loadingLeases.get(node)||0;
 loadingLeases.set(node,count+1);node.hidden=false;
 let ended=false;
 return ()=>{if(ended)return;ended=true;const remaining=(loadingLeases.get(node)||1)-1;
  if(remaining>0)loadingLeases.set(node,remaining);
  else{loadingLeases.delete(node);node.hidden=true;}
 };
}
function ensure(){
 let region=document.getElementById('gearexToast');
 if(!region){
  region=document.createElement('div');region.id='gearexToast';region.className='gearex-toast';
  region.setAttribute('role','status');region.setAttribute('aria-live','polite');
  region.setAttribute('aria-atomic','true');region.hidden=true;
  document.body.append(region);
 }
 if(!overlay){
  overlay=document.createElement('div');overlay.id='gearexBusy';overlay.className='gearex-busy';overlay.hidden=true;
  overlay.innerHTML='<div class="gearex-busy-card" role="status" aria-live="polite"><div class="gx-skeleton gx-busy-loading" aria-hidden="true"><span class="gx-skeleton-bar"></span><span class="gx-skeleton-bar"></span><span class="gx-skeleton-bar"></span></div><strong id="gearexBusyTitle">Working…</strong><span id="gearexBusyDetail">Please keep this page open.</span></div>';
  document.body.append(overlay);
 }
 return region;
}
function toast(message,type='success',duration=3800){
 if(!document.body)return;
 const region=ensure();
 clearTimeout(toastTimer);
 region.replaceChildren();
 const mark=document.createElement('span');mark.className='gearex-toast-icon';
 mark.textContent=type==='error'?'!':type==='info'?'i':'✓';
 const text=document.createElement('span');text.textContent=String(message||'');
 region.append(mark,text);
 region.dataset.type=type;region.hidden=false;
 toastTimer=setTimeout(()=>{region.hidden=true;},Math.max(1900,duration));
}
function busy(message,detail='Please keep this page open.'){
 if(!document.body)return;
 ensure();overlay.hidden=false;
 document.getElementById('gearexBusyTitle').textContent=String(message||'Working…');
 document.getElementById('gearexBusyDetail').textContent=String(detail);
}
function idle(){if(overlay)overlay.hidden=true;}
function focus(target,options={}){
 const element=typeof target==='string'?document.querySelector(target):target;
 if(!element||element.hidden||!element.isConnected)return;
 const pane=options.pane||element,anchor=options.anchor||pane;
 if(!pane.isConnected||!pane.getClientRects().length||!anchor.isConnected||!anchor.getClientRects().length)return;
 if(focusFrame!==null)cancelAnimationFrame(focusFrame);
 const doFocus=()=>{
  focusFrame=null;
  if(!pane.isConnected||!pane.getClientRects().length||!anchor.isConnected||!anchor.getClientRects().length||(options.guard&&!options.guard()))return;
  const previous=document.querySelector('.gearex-spotlight');
  if(previous&&previous!==pane)previous.classList.remove('gearex-spotlight');
  pane.classList.remove('gearex-spotlight');
  // Trigger the accent even when focusing the same output in consecutive runs.
  void pane.offsetWidth;
  pane.classList.add('gearex-spotlight');
  clearTimeout(highlightTimer);
  highlightTimer=setTimeout(()=>pane.classList.remove('gearex-spotlight'),2400);
  if((options.input||options.focusControl)&&!element.disabled&&typeof element.focus==='function'){
   try{element.focus({preventScroll:true});}catch{element.focus();}
  }
  // Focus first, then stage the viewport; focus must not cancel a pending scroll.
  anchor.scrollIntoView({behavior:reduced()?'instant':'smooth',block:options.block||'center',inline:'nearest'});
 };
 focusFrame=requestAnimationFrame(doFocus);
}
function flash(message,type='success'){
 try{sessionStorage.setItem('gearex:one-time-feedback',JSON.stringify({message,type,at:Date.now()}));}catch{}
}
function restore(){
 let data;
 try{data=JSON.parse(sessionStorage.getItem('gearex:one-time-feedback')||'null');sessionStorage.removeItem('gearex:one-time-feedback');}catch{}
 if(data&&Date.now()-data.at<25000)toast(data.message,data.type,5400);
}
window.addEventListener('gearex:viewchange',()=>{if(focusFrame!==null)cancelAnimationFrame(focusFrame);focusFrame=null;clearTimeout(highlightTimer);document.querySelectorAll('.gearex-spotlight').forEach(n=>n.classList.remove('gearex-spotlight'));});
window.GearExFeedback=Object.freeze({toast,busy,idle,focus,flash,loading});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',restore,{once:true});
else restore();
})();
