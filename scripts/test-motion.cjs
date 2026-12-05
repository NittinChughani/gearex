'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
test('copper workbench keeps original diagrams and purposeful motion',()=>{
 const h=read('index.html'),css=read('assets/editorial-system.css'),cert=read('assets/certificate-themes.css');
 assert.equal(h.split('assets/editorial-system.css?v=2').length-1,1);
 assert.equal(h.split('assets/motion-studio.css?v=3').length-1,1);
 assert.equal(h.split('assets/motion-studio.js?v=1').length-1,1);
 assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'));
 assert.ok(cert.includes('@media print'));
 assert.ok(css.includes('--gx-copper:#B7754A'));
 assert.ok(css.includes('--gx-ground:#FAFAF9'));
 assert.ok(css.includes('--gx-ground:#111214'));
 const motion=read('assets/motion-studio.css');
 for(const key of ['gx-simulator','gx-pencil','gx-data-packet','gx-arrive','gx-technical-settle'])assert.ok(motion.includes(key),key+' missing');
 assert.ok(!css.includes('main>[data-active]{animation:none!important}'),'Navigation animation should be restored');
});
test('only actual changed rendered trace values get motion; reduced motion cancels',()=>{
 const calls=[],observers=[],listeners={};
 const node=(textContent,tag)=>({textContent,isConnected:true,getClientRects:()=>[{}],classList:{contains:()=>false},animate(frames){calls.push({tag,frames});return{cancel(){calls.push({tag:'cancel'});},addEventListener(){}};}});
 let step=node('Step 00 / 04','step'),value=node('1','value'),other=node('8','unchanged'),output=node('No output yet.','output');
 const row=(name,get)=>({querySelector:s=>s==='.memory-key'?{textContent:name}:get()});
 const card={querySelector:()=>({textContent:'global'}),querySelectorAll:()=>[row('x',()=>value),row('y',()=>other)]};
 const trace={querySelector:s=>s==='.trace-live-counter'?step:s==='.runtime-console'?output:null,querySelectorAll:s=>s==='.stack-card'?[card]:[]};
 const reduce={matches:false,addEventListener(n,cb){listeners[n]=cb;}};
 const document={hidden:false,getElementById:id=>id==='traceSteps'?trace:null,addEventListener(){}};
 const window={MutationObserver:true,addEventListener(){}};
 vm.runInNewContext(read('assets/motion-studio.js'),{document,window,matchMedia:q=>q==='print'?{matches:false,addEventListener(){}}:reduce,MutationObserver:class{constructor(cb){observers.push(cb);}observe(){}},setTimeout,clearTimeout});
 observers[0]();assert.deepEqual(calls,[]);
 step.textContent='Step 01 / 04';value=node('2','value');observers[0]();
 assert.deepEqual(calls.map(x=>x.tag),['value']);assert.equal(value.textContent,'2');assert.equal(other.textContent,'8');
 observers[0]();assert.equal(calls.length,1);
 reduce.matches=true;listeners.change();assert.equal(calls[1].tag,'cancel');
 step.textContent='Step 02 / 04';value=node('3','value');observers[0]();assert.equal(calls.length,2);
});

test('interaction recipes preserve native controls and reduced-motion policy',()=>{
 const html=read('index.html'),css=read('assets/interaction-design.css'),js=read('assets/interaction-design.js'),app=read('assets/app.js');
 assert.ok(html.includes('assets/interaction-design.css?v=2')&&html.includes('assets/interaction-design.js?v=2'));
 assert.ok(html.includes('gx-mode-sun')&&html.includes('gx-mode-moon')&&html.includes('id="compilerExtraOptions"'));
 for(const term of ['gx-confirm-pulse','gx-mask-reveal','gx-stage-focus','min-height:44px','prefers-reduced-motion'])assert.ok(css.includes(term),term);
 assert.ok(js.includes("document.addEventListener('toggle'")&&js.includes('Math.exp')&&js.includes('passive:true'));
 assert.ok(app.includes('if(button.disabled)return;')&&app.includes("button.setAttribute('aria-busy','true')"));
 new vm.Script(js,{filename:'interaction-design.js'});
});

test('trace focus and selected button recipes preserve navigation and input priority',()=>{
 const html=read('index.html'),css=read('assets/interaction-design.css'),trace=read('assets/gearex-trace-ui.js'),feedback=read('assets/gearex-feedback.js'),guide=read('docs/INTERACTION_DESIGN.md');
 for(const key of ['gx-arrow-shift','gx-arrow-reveal','gx-fast-forward'])assert.ok(html.includes(key)&&css.includes(key));
 assert.ok(trace.includes('stagePlayback(next)')&&trace.includes('stagePlayback(play)'));
 assert.ok(trace.includes('sourceRows.scrollTop')&&!trace.includes('active.scrollIntoView'));
 assert.ok(feedback.includes('options.anchor')&&feedback.includes('options.guard'));
 for(const pattern of ['Fast forward','Liquid arrow','Bouncy','Pixel dissolve','Arrow reveal','Side swap','Arrow shift','Rollover','View finder','Dock'])assert.ok(guide.includes('| '+pattern+' |'),pattern);
});

test('skeleton states are scoped to real loading and honor motion settings',()=>{
 const html=read('index.html'),css=read('assets/gearex-feedback.css'),feedback=read('assets/gearex-feedback.js'),app=read('assets/app.js'),accounts=read('assets/gearex-accounts.js'),trace=read('assets/gearex-trace-ui.js');
 for(const id of ['gearexBootLoading','compilerLoading','accountLoading'])assert.ok(html.includes('id="'+id+'"'));
 assert.ok(css.includes('gx-skeleton-shimmer')&&css.includes('prefers-reduced-motion:reduce')&&css.includes('.gx-skeleton[hidden]'));
 assert.ok(feedback.includes('loadingLeases')&&app.includes('endLoading?.()')&&accounts.includes('endLoading?.()'));
 assert.ok(trace.includes('stageCheckFeedback()')&&trace.includes('focusSourceLine(issue.line)'));
 new vm.Script(feedback,{filename:'gearex-feedback.js'});
});

test('editorial landing uses real routes, contextual stats and preserves the animated demo',()=>{
 const html=read('index.html'),css=read('assets/landing-editorial.css'),js=read('assets/landing-editorial.js');
 assert.equal((html.match(/data-nav-group="/g)||[]).length,4);
 assert.equal((html.match(/data-home-language="/g)||[]).length,7);
 assert.ok(html.includes('id="gxSampleLessonLink"')&&html.includes('id="projectCount"')&&!html.includes('id="completedCount"'));
 assert.ok(html.includes('other.append(6)')&&html.includes('Both names refer to the same list'));
 assert.ok(css.includes('IBM Plex Sans')&&css.includes('prefers-reduced-motion'));
 new vm.Script(js,{filename:'landing-editorial.js'});
});

test('signature hero preserves the exact tagline and simulator without conventional hero CTAs',()=>{
 const html=read('index.html'),css=read('assets/landing-editorial.css'),js=read('assets/landing-editorial.js');
 const hero=html.split('<div class="hero-copy">')[1].split('<div class="hero-simulator"')[0];
 assert.ok(hero.includes('Write a line.</span> <span class="gx-signature-line">See what <span class="gx-signature-accent">changes</span>'));
 assert.ok(!hero.includes('hero-intro')&&!hero.includes('class="actions"'));
 assert.ok(hero.includes('gx-signature-art" aria-hidden="true"')&&hero.includes('gx-signature-ribbon'));
 assert.ok(read('README.md').includes('<strong>Write a line. See what changes</strong>'));
 assert.ok(css.includes('prefers-reduced-motion:reduce')&&js.includes("copy.addEventListener('pointerleave',reset)")&&js.includes('cancelAnimationFrame'));
 new vm.Script(js,{filename:'landing-editorial.js'});
});

test('Python hero replays a synchronized timeline with pause and reduced motion',()=>{
 const html=read('index.html'),css=read('assets/motion-studio.css'),js=read('assets/landing-editorial.js');
 for(const name of ['gx-demo-pencil','gx-demo-packet','gx-demo-arrive','gx-demo-focus'])assert.ok(css.includes('animation:'+name+' 6s linear infinite'),name);
 assert.ok(css.includes('animation-play-state:paused')&&css.includes('data-demo-suspended'));
 assert.ok(html.includes('aria-label="Pause Python demonstration animation"')&&html.includes('other.append(6)'));
 assert.ok(js.includes("demo.toggleAttribute('data-demo-paused')")&&js.includes('IntersectionObserver'));
 new vm.Script(js,{filename:'landing-editorial.js'});
});
