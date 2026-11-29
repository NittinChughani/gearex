/* GearEx Motion Studio: animate actual rendered changes, not the learning state. */
'use strict';
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),printing=matchMedia('print');
 const running=new Map();
 const allowed=()=>!reduced.matches&&!printing.matches&&!document.hidden;
 const cancel=()=>{for(const a of running.values())a.cancel();running.clear();};
 const animate=(node,frames,duration=260)=>{
   if(!allowed()||!node?.isConnected||!node.getClientRects().length||typeof node.animate!=='function')return;
   running.get(node)?.cancel();
   const effect=node.animate(frames,{duration,easing:'cubic-bezier(.22,1,.36,1)',fill:'none'});
   running.set(node,effect);
   const clear=()=>{if(running.get(node)===effect)running.delete(node);};
   effect.addEventListener('finish',clear,{once:true});effect.addEventListener('cancel',clear,{once:true});
 };
 const stopIfNeeded=()=>{if(!allowed())cancel();};
 reduced.addEventListener?.('change',stopIfNeeded);printing.addEventListener?.('change',stopIfNeeded);
 document.addEventListener('visibilitychange',stopIfNeeded);
 window.addEventListener('beforeprint',cancel);window.addEventListener('pagehide',cancel);
 const lift=[{translate:'0 5px',scale:'.985'},{translate:'0 0',scale:'1'}];
 const reference=[{translate:'-4px 2px',rotate:'-2deg'},{translate:'2px -2px',rotate:'1deg',offset:.6},{translate:'0 0',rotate:'0deg'}];
 // Each render replaces the DOM. Compare semantic row keys, never reconstruct values.
 let previous=new Map(),previousLine='',previousOutput='',lastCounter='';
 const trace=document.getElementById('traceSteps');
 const traceUpdate=()=>{
   const counter=trace.querySelector('.trace-live-counter');
   if(!counter){previous.clear();previousLine='';previousOutput='';lastCounter='';return;}
   const fresh=new Map(),step=counter.textContent;
   const first=!lastCounter||step===lastCounter||/^Step 00\b/.test(step);
   let animated=0;
   const stack=[...trace.querySelectorAll('.stack-card')].reverse();
   const heap=[...trace.querySelectorAll('.heap-card')];
   [...stack,...heap].forEach((card,i)=>{
     const title=card.querySelector('.stack-card-title')?.textContent||'';
     card.querySelectorAll('.memory-row').forEach(row=>{
       const key=(i<stack.length?'stack:'+i:'heap')+':'+title+':'+(row.querySelector('.memory-key')?.textContent||'');
       const value=row.querySelector('.memory-value');if(!value)return;
       const text=value.textContent;fresh.set(key,text);
       if(!first&&previous.get(key)!==text&&animated<24){animated++;animate(value,value.classList.contains('is-reference')?reference:lift,320);}
     });
   });
   const active=trace.querySelector('.trace-code-row.active'),line=active?.querySelector('.trace-code-gutter')?.textContent||'';
   if(line!==previousLine)animate(active,[{translate:'3px 0'},{translate:'0 0'}],220);
   const output=trace.querySelector('.runtime-console'),text=output?.textContent||'';
   if(!first&&text!==previousOutput)animate(output,lift,260);
   previous=fresh;previousLine=line;previousOutput=text;lastCounter=step;
 };
 if(trace&&'MutationObserver' in window)new MutationObserver(traceUpdate).observe(trace,{childList:true});
 // Real completed values only, with no count-up through fabricated intermediate scores.
 const ids=['completedCount','dashboardLessons','dashboardChallenges','dashboardBookmarks','dashboardBest','dashboardProjects','dashboardQuizRuns','quizProgress'];
 for(const id of ids){
   const node=document.getElementById(id);if(!node)continue;let old=node.textContent;
   new MutationObserver(()=>{const next=node.textContent;if(next!==old){old=next;animate(node,lift,220);}}).observe(node,{childList:true,characterData:true,subtree:true});
 }
 // Accent a real pointer model change (no fake dereference or memory movement).
 const visual=document.getElementById('visualContent');let priorPointer='';
 if(visual)new MutationObserver(()=>{
   const model=visual.querySelector('.pointer-model'),value=model?.querySelector('.pointer-block strong')?.textContent||'';
   if(value&&priorPointer&&value!==priorPointer){animate(model.querySelector('.pointer-arrow'),reference,320);model.querySelectorAll('.pointer-block strong').forEach(n=>animate(n,lift,260));}
   priorPointer=value;
 }).observe(visual,{childList:true,subtree:true,characterData:true});
 let previousResult=null;
 const results=document.getElementById('runResult');
 if(results)new MutationObserver(()=>{
   // Only accent output when a genuine final success/error indicator is added.
   const result=results.querySelector('.run-success,.run-error');
   if(result&&result!==previousResult){previousResult=result;animate(document.getElementById('compilerOutput'),lift,250);}
   else if(!result)previousResult=null;
 }).observe(results,{childList:true});
 let timer;
 const theme=()=>{if(!allowed())return;document.body.classList.add('gx-theme-motion');clearTimeout(timer);timer=setTimeout(()=>document.body.classList.remove('gx-theme-motion'),260);};
 document.addEventListener('click',event=>{if(event.target.closest?.('[data-palette],label[for="modeSwitch"],#modeSwitch'))theme();},true);
 document.addEventListener('change',event=>{if(event.target.id==='modeSwitch')theme();},true);
 window.addEventListener('gearex:viewchange',cancel);
})();
