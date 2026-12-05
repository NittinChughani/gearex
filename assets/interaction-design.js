/* Reusable interaction recipes. No learning-state mutation, no remote dependencies. */
'use strict';
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),printing=matchMedia('print');
 const allowed=()=>!reduced.matches&&!printing.matches&&!document.hidden;
 const motion=new Map(),edgeStates=new Map();
 function cancel(node){const a=motion.get(node);if(a){motion.delete(node);a.cancel();}}
 function animate(node,frames,duration){
   if(!allowed()||!node?.isConnected||!node.getClientRects().length||!node.animate)return;
   cancel(node);
   const effect=node.animate(frames,{duration,easing:'cubic-bezier(.22,1,.36,1)',fill:'none'});
   motion.set(node,effect);
   const done=()=>{if(motion.get(node)===effect)motion.delete(node);};
   effect.addEventListener('finish',done,{once:true});effect.addEventListener('cancel',done,{once:true});
   return effect;
 }
 function confirm(node){
   // A single pulse only after an actual completed action.
   animate(node,[{scale:'1'},{scale:'1.045',offset:.45},{scale:'1'}],280);
 }
 // Native disclosure retains the same DOM, semantics, inputs and keyboard behavior.
 document.addEventListener('toggle',event=>{
   const node=event.target;
   if(!node.matches?.('details.reveal'))return;
   cancel(node);
   if(!node.open||!allowed()||!node.getClientRects().length)return;
   const summary=node.querySelector(':scope > summary');
   if(!summary)return;
   const style=getComputedStyle(node),full=node.offsetHeight;
   const closed=Math.ceil(summary.getBoundingClientRect().bottom-node.getBoundingClientRect().top+parseFloat(style.paddingBottom||0)+parseFloat(style.borderBottomWidth||0));
   if(full>closed+4)animate(node,[{height:closed+'px',clipPath:'inset(0)'},{height:full+'px',clipPath:'inset(0)'}],240);
 },true);
 document.addEventListener('focusin',event=>{
   const detail=event.target.closest?.('details.reveal');
   if(detail)cancel(detail);
 });
 // Diminishing elastic feedback only for real horizontal overflow at a real edge.
 // No preventDefault, wheel-to-horizontal remapping, page bounce, or navigation changes.
 const resist=distance=>Math.sign(distance)*10*(1-Math.exp(-Math.abs(distance)/38));
 function clearEdge(node,settle=false){
   const state=edgeStates.get(node);if(!state)return;
   clearTimeout(state.timer);
   const offset=state.offset||0;
   state.distance=0;state.offset=0;node.style.removeProperty('translate');node.removeAttribute('data-gx-edge');
   if(settle&&offset&&allowed())animate(node,[{translate:offset+'px 0'},{translate:'0 0'}],220);
 }
 function nudge(node,delta){
   if(!allowed()||!Number.isFinite(delta)||!delta)return;
   const max=node.scrollWidth-node.clientWidth;
   if(max<2)return;
   const start=node.scrollLeft<=1,end=node.scrollLeft>=max-1;
   if(!(start&&delta<0)&&!(end&&delta>0)){clearEdge(node);return;}
   const state=edgeStates.get(node);cancel(node);
   state.distance=Math.max(-180,Math.min(180,state.distance-delta));
   state.offset=resist(state.distance);
   node.style.translate=state.offset.toFixed(2)+'px 0';
   node.dataset.gxEdge=start?'start':'end';
   clearTimeout(state.timer);state.timer=setTimeout(()=>clearEdge(node,true),100);
 }
 for(const node of document.querySelectorAll('.topbar nav,.roadmap-controls .tabs,.controls .tabs,.gx-language-rail')){
   const state={distance:0,offset:0,timer:null,touch:null};edgeStates.set(node,state);
   node.addEventListener('wheel',e=>{if(!e.ctrlKey&&Math.abs(e.deltaX)>Math.abs(e.deltaY))nudge(node,e.deltaX*(e.deltaMode===1?16:e.deltaMode===2?node.clientWidth:1));},{passive:true});
   node.addEventListener('touchstart',e=>{clearEdge(node);state.touch=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;},{passive:true});
   node.addEventListener('touchmove',e=>{
     if(!state.touch||e.touches.length!==1)return;
     const t=e.touches[0],dx=state.touch.x-t.clientX,dy=state.touch.y-t.clientY;
     state.touch={x:t.clientX,y:t.clientY};if(Math.abs(dx)>Math.abs(dy))nudge(node,dx);
   },{passive:true});
   for(const event of ['touchend','touchcancel'])node.addEventListener(event,()=>{state.touch=null;clearEdge(node,true);},{passive:true});
   node.addEventListener('scroll',()=>{if(node.scrollLeft>1&&node.scrollLeft<node.scrollWidth-node.clientWidth-1)clearEdge(node);},{passive:true});
 }
 function reset(){for(const node of motion.keys())cancel(node);for(const node of edgeStates.keys())clearEdge(node);}
 reduced.addEventListener?.('change',reset);printing.addEventListener?.('change',reset);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
 window.addEventListener('beforeprint',reset);window.addEventListener('pagehide',reset);
 window.addEventListener('gearex:viewchange',reset);
 window.GearExInteraction=Object.freeze({confirm});
})();
