/* Landing page uses the existing catalog, router and account UI; no external runtime dependencies. */
'use strict';
(()=>{
 const nav=document.querySelector('.gx-grouped-nav');
 const groups=[...nav.querySelectorAll('.gx-nav-group')];
 function closeGroups(except){for(const group of groups)if(group!==except)group.open=false;}
 function markGroup(){for(const group of groups)group.classList.toggle('gx-current-group',!!group.querySelector('a[aria-current="page"]'));const brand=document.querySelector('.topbar .brand');if(nav.querySelector('.gx-nav-home[aria-current="page"]'))brand.setAttribute('aria-current','page');else brand.removeAttribute('aria-current');}
 for(const group of groups){
   group.querySelector('summary').addEventListener('click',()=>{if(!group.open)closeGroups(group);});
   group.addEventListener('keydown',event=>{
     if(event.key==='Escape'&&group.open){event.preventDefault();group.open=false;group.querySelector('summary').focus();}
   });
 }
 nav.addEventListener('click',event=>{
   const link=event.target.closest('a[href^="#"]');
   if(!link)return;
   const summary=link.closest('details')?.querySelector('summary');
   if(event.detail===0&&summary)summary.focus({preventScroll:true});
   closeGroups();
 });
 document.addEventListener('pointerdown',event=>{if(!nav.contains(event.target))closeGroups();});
 nav.addEventListener('focusout',event=>{if(event.relatedTarget&&!nav.contains(event.relatedTarget))closeGroups();});
 window.addEventListener('gearex:viewchange',()=>{closeGroups();markGroup();});
 markGroup();
 for(const link of document.querySelectorAll('[data-home-language]')){
   const lang=link.dataset.homeLanguage;
   link.querySelector('[data-language-count]').textContent=LESSONS.filter(lesson=>lesson.lang===lang).length+' lessons';
   link.addEventListener('click',event=>{
     if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return;
     state.roadmap=lang;renderRoadmap();
   });
 }
 // Show excerpts from the actual catalog rather than duplicating invented marketing data.
 const lesson=LESSONS.find(item=>item.id==='py-gearex-2');
 if(lesson){text('#gxSampleLessonTitle',lesson.title);text('#gxSampleLessonDescription',lesson.description);text('#gxSampleCode',lesson.code);text('#gxSampleOutput',lesson.output);document.getElementById('gxSampleLessonLink').href='#lesson/'+lesson.id;}
 const challenge=CHALLENGES.find(item=>item.lang==='c');
 if(challenge){text('#gxChallengeTitle',challenge.title);text('#gxChallengeDescription',challenge.description||'Solve a real C programming problem using the provided samples.');const link=document.getElementById('gxChallengeLink');link.href='#challenge/'+challenge.id;link.firstChild.nodeValue='Try the challenge ';}
 const project=PROJECTS.find(item=>item.id==='c-calculator');
 if(project){text('#gxProjectTitle',project.title);text('#gxProjectDescription',project.description);document.getElementById('gxProjectLink').href='#project/'+project.id;}
})();

/* Pointer-only signature interaction; touch, reduced-motion and hidden routes stay still. */
(()=>{
 const copy=document.querySelector('#home .hero-copy');
 if(!copy)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 let frame=0,point=null;
 const reset=()=>{
   if(frame)cancelAnimationFrame(frame);
   frame=0;point=null;copy.classList.remove('gx-signature-active');
   for(const name of ['x','y','dx','dy','rx','ry'])copy.style.removeProperty('--gx-hero-'+name);
 };
 const render=()=>{
   frame=0;
   if(!point||motion.matches||!fine.matches||!copy.closest('#home')?.hasAttribute('data-active')){reset();return;}
   const r=copy.getBoundingClientRect();
   if(!r.width||!r.height){reset();return;}
   const x=Math.max(0,Math.min(1,(point.x-r.left)/r.width)),y=Math.max(0,Math.min(1,(point.y-r.top)/r.height));
   const values={x:(x*100).toFixed(1)+'%',y:(y*100).toFixed(1)+'%',dx:((x-.5)*14).toFixed(2)+'px',dy:((y-.5)*10).toFixed(2)+'px',rx:((.5-y)*8).toFixed(2)+'deg',ry:((x-.5)*10).toFixed(2)+'deg'};
   for(const [name,value] of Object.entries(values))copy.style.setProperty('--gx-hero-'+name,value);
   copy.classList.add('gx-signature-active');
 };
 copy.addEventListener('pointermove',e=>{
   if(e.pointerType==='touch'||motion.matches||!fine.matches)return;
   point={x:e.clientX,y:e.clientY};if(!frame)frame=requestAnimationFrame(render);
 },{passive:true});
 copy.addEventListener('pointerleave',reset);
 copy.addEventListener('pointercancel',reset);
 motion.addEventListener('change',reset);fine.addEventListener('change',reset);
 window.addEventListener('gearex:viewchange',reset);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
})();

/* Pause the looping demo on request and while the page is hidden or offscreen. */
(()=>{
 const demo=document.querySelector('#home .hero-simulator');
 const toggle=demo?.querySelector('.gx-demo-toggle');
 if(!toggle)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let inView=true;
 const sync=()=>{
   demo.toggleAttribute('data-demo-suspended',document.hidden||!inView);
   toggle.hidden=reduced.matches;
 };
 toggle.addEventListener('click',()=>{
   const paused=demo.toggleAttribute('data-demo-paused');
   toggle.setAttribute('aria-pressed',String(paused));
   toggle.title=paused?'Resume animation':'Pause animation';
 });
 document.addEventListener('visibilitychange',sync);
 reduced.addEventListener('change',sync);
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
   inView=entries[0].isIntersecting;sync();
 }).observe(demo);
 sync();
})();
