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
