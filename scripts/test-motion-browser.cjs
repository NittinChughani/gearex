'use strict';
// Local, dependency-isolated browser checks; never execute remote code or sign in.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'no-preference'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const navigate=async route=>{let link=page.locator('.topbar nav a[href="#'+route+'"]');if(route==='home'&&!(await link.isVisible()))link=page.locator('.topbar .brand');const group=link.locator('xpath=ancestor::details');if(await group.count()&&!(await group.evaluate(el=>el.open)))await group.locator('summary').click();await link.click();await page.locator('#'+route+'[data-active]').waitFor({state:'visible'});};
  await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
  await page.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});
  await page.locator('#home h1').waitFor({state:'visible'});
  // Incoming shared links must never persist third-party assistant attribution
  // when a user navigates between GearEx's own sections.
  await page.goto('http://127.0.0.1:8765/?utm_source=chatgpt.com&utm_medium=referral&keep=1#learn',{waitUntil:'domcontentloaded'});
  await page.locator('#lessonGrid .lesson-card').first().waitFor({state:'visible'});
  assert.equal(new URL(page.url()).search,'?keep=1');
  assert.equal(new URL(page.url()).hash,'#learn');
  await navigate('trace');
  assert.equal(new URL(page.url()).search,'?keep=1');
  assert.equal(new URL(page.url()).hash,'#trace');
  await page.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});
  await page.locator('#home h1').waitFor({state:'visible'});

  // New editorial layout: real routes and examples, grouped disclosures, preserved hero.
  assert.equal(await page.locator('.gx-nav-group').count(),4);
  assert.equal(await page.locator('[data-home-language]').count(),7);
  assert.equal((await page.locator('#home h1').innerText()).replace(/\s+/g,' ').trim(),'Write a line. See what changes');
  assert.equal(await page.locator('#home .hero-copy .actions, #home .hero-intro').count(),0);
  assert.equal(await page.locator('.gx-signature-art').getAttribute('aria-hidden'),'true');
  assert.equal(await page.locator('#completedCount').count(),0);
  assert.match(await page.locator('#gxSampleCode').innerText(),/score = 95/);
  assert.match(await page.locator('#gxSampleLessonLink').getAttribute('href'),/#lesson\/py-gearex-2/);
  assert.match(await page.locator('#gxChallengeLink').getAttribute('href'),/#challenge\//);
  assert.equal(await page.locator('#gxProjectLink').getAttribute('href'),'#project/c-calculator');
  assert.equal(await page.locator('.gx-product-image img').evaluate(el=>el.complete&&el.naturalWidth>0||el.loading==='lazy'),true);
  await page.locator('[data-nav-group="learn"] summary').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('[data-nav-group="learn"]').evaluate(el=>el.open),true);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('[data-nav-group="learn"]').evaluate(el=>el.open),false);
  await page.locator('[data-home-language="py"]').click();
  await page.locator('#roadmapGrid .roadmap-step').first().waitFor({state:'visible'});
  assert.equal(await page.locator('[data-roadmap="py"]').getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('[data-nav-group="learn"]').evaluate(el=>el.classList.contains('gx-current-group')),true);
  await navigate('dashboard');
  await page.locator('#dashboard').waitFor({state:'visible'});
  await navigate('certificate');
  await page.locator('#certificate').waitFor({state:'visible'});
  await navigate('home');
  await page.locator('#home h1').waitFor({state:'visible'});
  // The product preview moves, but the large surfaces remain neutral.
  assert.equal(await page.locator('#home .hero-simulator').evaluate(n=>getComputedStyle(n).animationName),'gx-simulator');
  assert.equal(await page.locator('.gx-flow-rail .gx-art-draw').evaluate(n=>getComputedStyle(n).animationName),'gx-demo-pencil');
  const demo=page.locator('#home .hero-simulator');
  const toggle=demo.locator('.gx-demo-toggle');
  await toggle.waitFor({state:'visible'});
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-pressed'),'true');
  assert.equal(await demo.locator('.sim-added').evaluate(el=>getComputedStyle(el).animationPlayState),'paused');
  // Sample the exact same memory cell in successive iterations without waiting in real time.
  const cycle=await demo.locator('.sim-added').evaluate(el=>{
    const animation=el.getAnimations().find(a=>a.animationName==='gx-demo-arrive');
    const time=animation.currentTime;
    const timings=animation.effect.getTiming();
    const samples=[100,2200,6100,8200].map(t=>{animation.currentTime=t;return Number(getComputedStyle(el).opacity);});
    animation.currentTime=time;
    return {infinite:timings.iterations===Infinity,duration:timings.duration,samples};
  });
  assert.deepEqual(cycle,{infinite:true,duration:6000,samples:[0,1,0,1]});
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-pressed'),'false');
  assert.equal(await demo.locator('.sim-added').evaluate(el=>getComputedStyle(el).animationPlayState),'running');
  assert.equal(await page.locator('.gx-signature-ribbon').evaluate(n=>getComputedStyle(n).animationName),'gx-signature-settle');
  assert.equal(await page.locator('body').evaluate(n=>getComputedStyle(n).getPropertyValue('--gx-hit').trim()),'#985633');
  assert.equal(await page.locator('body').getAttribute('data-theme'),'none');
  assert.equal(await page.locator('#themeLauncher').count(),0);
  assert.equal(await page.locator('#themeMenu').count(),0);
  // Google OAuth retains a native button with the full-colour icon, independent of theme.
  async function checkGoogleButton(){
    await page.locator('#accountLaunch').click();
    const google=page.getByRole('button',{name:'Continue with Google',exact:true});
    await google.waitFor({state:'visible'});
    assert.equal(await google.getAttribute('id'),'authGoogle');
    assert.equal(await google.locator('svg[aria-hidden="true"] path').count(),4);
    assert.equal(await google.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(255, 255, 255)');
    assert.equal(await google.evaluate(el=>getComputedStyle(el).color),'rgb(31, 31, 31)');
    // The dialog enters with scale(.985); verify the actual touch target after it settles.
    await page.locator('#authDialog').evaluate(async el=>{
      await Promise.all(el.getAnimations().map(animation=>animation.finished));
    });
    assert.ok(await google.evaluate(el=>el.offsetHeight>=44),'Google button must have a 44px layout height');
    assert.ok(await google.evaluate(el=>el.getBoundingClientRect().height>=44),'Settled Google button must have a 44px rendered height');
    await page.locator('#authClose').click();
  }
  await checkGoogleButton();
  // Light and dark keep the same brand, and saved obsolete palettes never return.
  await page.locator('.mode-control').click();
  assert.equal(await page.locator('body').getAttribute('data-mode'),'dark');
  await checkGoogleButton();
  assert.equal(await page.locator('body').evaluate(n=>getComputedStyle(n).getPropertyValue('--gx-hit').trim()),'#DEA781');
  await page.reload();
  assert.equal(await page.locator('body').getAttribute('data-theme'),'none');
  assert.equal(await page.locator('body').getAttribute('data-mode'),'dark');
  await page.locator('.mode-control').click();
  assert.equal(await page.locator('body').getAttribute('data-mode'),'light');
  await navigate('learn');
  assert.equal(await page.locator('#learn .gx-section-art').evaluate(n=>getComputedStyle(n).display),'block');
  assert.equal(await page.locator('#learn .gx-section-art .gx-art-draw').evaluate(n=>getComputedStyle(n).animationName),'gx-pencil');
  await page.locator('#lessonGrid .lesson-card').first().waitFor({state:'visible'});
  assert.equal(await page.locator('#home').isVisible(),false);
  await navigate('trace');
  await page.locator('#traceSource').waitFor({state:'visible'});
  await page.locator('#traceLanguage').selectOption('py');
  await page.locator('#traceSource').fill('x = 1\nx = 2\nprint(x)');
  await page.locator('#traceStart').click();
  await page.locator('.trace-live-counter').waitFor({state:'visible'});
  const initial=await page.locator('.trace-live-counter').innerText();
  await page.locator('#traceNext').click();
  assert.notEqual(await page.locator('.trace-live-counter').innerText(),initial);
  for(let i=0;i<15&&await page.locator('#traceNext').isEnabled();i++)await page.locator('#traceNext').click();
  assert.match(await page.locator('.runtime-console').innerText(),/2/);
  // A published template lesson must launch the real local template tracer.
  await page.evaluate(()=>location.hash='lesson/cpp-extension-deduction');
  await page.getByRole('button',{name:'◎ Visualize step by step',exact:true}).waitFor({state:'visible'});
  await page.getByRole('button',{name:'◎ Visualize step by step',exact:true}).click();
  await page.locator('#traceSource').waitFor({state:'visible'});
  assert.equal(await page.locator('#traceLanguage').inputValue(),'auto'); // lesson load retains auto-detection
  assert.match(await page.locator('#traceSource').inputValue(),/template<class T>/);
  await page.locator('#traceStart').click();
  await page.locator('.trace-live-badge').waitFor({state:'visible'});
  assert.match(await page.locator('.trace-live-badge').innerText(),/C\+\+ template execution/i);
  let sawInt=false,sawDouble=false;
  for(let i=0;i<80;i++){
    const stack=await page.locator('.runtime-memory').innerText();
    sawInt ||= /template T\s+int\b/i.test(stack);
    sawDouble ||= /template T\s+double\b/i.test(stack);
    if(!await page.locator('#traceNext').isEnabled())break;
    await page.locator('#traceNext').click();
  }
  assert.ok(sawInt&&sawDouble,'Concrete type bindings must appear during playback');
  assert.match(await page.locator('.runtime-console').innerText(),/7\s+4\.5/);
  assert.equal(await page.locator('#traceNext').isEnabled(),false);

  // Exercise advanced C++ behavior without publishing lesson-specific screenshots.
  async function verifyAdvancedTrace(name,source,when,expected){
    await page.locator('#traceLanguage').selectOption('cpp');
    await page.locator('#traceSource').fill(source);
    await page.locator('#traceStart').click();
    await page.locator('.trace-live-badge').waitFor({state:'visible'});
    let observed=false;
    for(let i=0;i<160;i++){
      const info=await page.locator('.trace-explanation').innerText();
      if(when.test(info))observed=true;
      if(!await page.locator('#traceNext').isEnabled())break;
      await page.locator('#traceNext').click();
    }
    assert.ok(observed,name+' representative step not found');
    assert.equal(await page.locator('#traceNext').isEnabled(),false,name+' did not finish');
    assert.match(await page.locator('.runtime-console').innerText(),expected);

  }
  await page.setViewportSize({width:1440,height:1000});
  await page.emulateMedia({reducedMotion:'reduce'});
  await verifyAdvancedTrace('preprocessor','#include <iostream>\n#define SIZE 5\n#define SCALE(x) ((x) * SIZE)\n#if SIZE == 5\ntemplate<class T> T scale(T x) {\n  return SCALE(x);\n}\n#else\n#error wrong size\n#endif\nint main() { std::cout << scale(10); }',/Expand macro tokens on line 6/,/50/);
  await verifyAdvancedTrace('exception','#include <iostream>\n#include <stdexcept>\nstruct Guard {\n  Guard() { std::cout << "Acquire\\n"; }\n  ~Guard() { std::cout << "Release\\n"; }\n};\nvoid work() {\n  Guard g;\n  throw std::runtime_error("Failed");\n}\nint main() {\n  try { work(); }\n  catch (const std::exception& e) {\n    std::cout << e.what();\n  }\n}',/Stack unwinding: destroy g/,/Acquire\s+Release\s+Failed/);
  await verifyAdvancedTrace('traits-stl','#include <iostream>\n#include <vector>\n#include <type_traits>\ntemplate<class T> T total() {\n  static_assert(std::is_integral_v<T>);\n  std::vector<T> values{2, 4};\n  values.push_back(6);\n  return values[0] + values[1] + values[2];\n}\nint main() { std::cout << total<int>(); }',/Append a vector element/,/12/);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.setViewportSize({width:1280,height:900});

  // Optional documentation-only captures: isolated dark-mode product features.
  if(process.env.GEAREX_CAPTURE_README==='1'){
    await page.setViewportSize({width:1440,height:1000});
    await page.emulateMedia({reducedMotion:'reduce'});
    if(await page.locator('body').getAttribute('data-mode')!=='dark')await page.locator('.mode-control').click();
    assert.equal(await page.locator('body').getAttribute('data-mode'),'dark');
    const emit=(name,buffer)=>{
      const chunks=buffer.toString('base64').match(/.{1,3000}/g);
      chunks.forEach((chunk,index)=>console.log('GEAREX_CAPTURE '+name+' '+index+'/'+chunks.length+' '+chunk));
    };
    const shot=async(name,selector)=>{
      const panel=page.locator(selector);
      await panel.waitFor({state:'visible'});
      await panel.scrollIntoViewIfNeeded();
      emit(name,await panel.screenshot({type:'jpeg',quality:82,animations:'disabled',scale:'css'}));
    };
    await page.evaluate(()=>location.hash='trace');
    await page.locator('#traceSource').waitFor({state:'visible'});
    await page.locator('#traceLanguage').selectOption('py');
    await page.locator('#traceSource').fill('values = [2, 4]\nalias = values\nalias.append(6)\nprint(values)');
    await page.locator('#traceStart').click();
    await page.locator('.gear-runtime-grid').waitFor({state:'visible'});
    for(let i=0;i<60;i++){
      if((await page.locator('.runtime-console').innerText()).includes('[2, 4, 6]'))break;
      assert.equal(await page.locator('#traceNext').isEnabled(),true,'Trace should reach output');
      await page.locator('#traceNext').click();
    }
    assert.match(await page.locator('.runtime-console').innerText(),/\[2,\s*4,\s*6\]/);
    assert.ok(await page.locator('.heap-card').count()>0);
    await shot('feature-visualizer','.gear-runtime-grid');

    // Encode actual UI frames, with a fixed canvas and verified infinite-loop metadata.
    const {PNG}=require('pngjs');
    const {GIFEncoder,quantize,applyPalette}=require('gifenc');
    const encodeLoop=(name,images,delays)=>{
      const frames=images.map(buffer=>PNG.sync.read(buffer));
      const width=Math.max(...frames.map(f=>f.width)),height=Math.max(...frames.map(f=>f.height));
      const encoder=GIFEncoder();
      for(let i=0;i<frames.length;i++){
        const f=frames[i],rgba=new Uint8Array(width*height*4);
        for(let k=0;k<rgba.length;k+=4){rgba[k]=17;rgba[k+1]=18;rgba[k+2]=20;rgba[k+3]=255;}
        const x=Math.floor((width-f.width)/2),y=0;
        for(let row=0;row<f.height;row++)rgba.set(f.data.subarray(row*f.width*4,(row+1)*f.width*4),((row+y)*width+x)*4);
        const palette=quantize(rgba,96);
        encoder.writeFrame(applyPalette(rgba,palette),width,height,{palette,delay:delays[i],repeat:0});
      }
      encoder.finish();
      const gif=Buffer.from(encoder.bytes());
      assert.equal(gif.subarray(0,6).toString(),'GIF89a');
      assert.ok(gif.includes(Buffer.from([0x21,0xff,0x0b,...Buffer.from('NETSCAPE2.0'),0x03,0x01,0x00,0x00,0x00])),'GIF must loop forever');
      assert.ok(gif.length<500000,'Keep the README animation compact');
      emit(name,gif);
    };
    // Actual trace controls step through code and memory changes. No fabricated states.
    await page.setViewportSize({width:1100,height:1000});
    await page.locator('#traceStart').click();
    await page.locator('.gear-runtime-grid').waitFor({state:'visible'});
    const traceImages=[],traceDelays=[];
    for(let i=0;i<20;i++){
      const panel=page.locator('.gear-runtime-grid');
      await panel.scrollIntoViewIfNeeded();
      traceImages.push(await panel.screenshot({animations:'disabled',scale:'css'}));
      const more=await page.locator('#traceNext').isEnabled();
      traceDelays.push(more?850:1600);
      if(!more)break;
      await page.locator('#traceNext').click();
    }
    assert.match(await page.locator('.runtime-console').innerText(),/\[2,\s*4,\s*6\]/);
    assert.ok(traceImages.length>=4&&traceImages.length<=20,'Expected multiple meaningful trace frames');
    encodeLoop('feature-trace-motion',traceImages,traceDelays);
    // Record the homepage's original native motion, sampled without decorative effects.
    await page.setViewportSize({width:1440,height:1000});
    await page.evaluate(()=>location.hash='home');
    await page.emulateMedia({reducedMotion:'no-preference'});
    const hero=page.locator('#home .hero-simulator');
    await hero.waitFor({state:'visible'});
    await hero.scrollIntoViewIfNeeded();
    await page.evaluate(()=>document.fonts.ready);
    const times=[220,500,750,1000,1250,1500,1800,2100],heroImages=[];
    for(const time of times){
      await hero.evaluate((el,t)=>{for(const a of el.getAnimations({subtree:true})){a.pause();a.currentTime=t;}},time);
      heroImages.push(await hero.screenshot({scale:'css'}));
    }
    encodeLoop('feature-motion',heroImages,times.map((_,i)=>i===times.length-1?1400:300));
    await page.emulateMedia({reducedMotion:'reduce'});

    await page.evaluate(()=>location.hash='playground');
    await page.locator('#editorLanguage').waitFor({state:'visible'});
    await page.locator('#editorLanguage').selectOption('cpp');
    await page.locator('#codeEditor').fill('#include <iostream>\n\nint main() {\n    int numbers[] = {2, 4, 6};\n    int total = 0;\n\n    for (int n : numbers) {\n        total += n;\n    }\n\n    std::cout << total << "\\n";\n    return 0;\n}');
    await page.locator('.playground-toolbar').scrollIntoViewIfNeeded();
    await page.locator('#codeEditor').blur();
    const toolbar=await page.locator('.playground-toolbar').boundingBox(),bottom=await page.locator('.editor-bottom').boundingBox();
    assert.ok(toolbar&&bottom);
    await page.evaluate(()=>document.activeElement?.blur());
    // Crop the editor and its own controls, not page navigation or unrelated panels.
    const bounds=await page.locator('.playground-card').evaluate(el=>{const a=el.querySelector('.playground-toolbar').getBoundingClientRect(),b=el.querySelector('.editor-bottom').getBoundingClientRect();return {x:Math.round(a.left+scrollX),y:Math.round(a.top+scrollY),width:Math.floor(a.width),height:Math.floor(b.bottom-a.top)};});
    emit('feature-compiler',await page.screenshot({type:'jpeg',quality:82,animations:'disabled',scale:'css',clip:bounds}));
    await page.evaluate(()=>location.hash='visualize');
    await page.locator('.visualizer-panel').waitFor({state:'visible'});
    await page.locator('[data-visual="pointers"]').click();
    await shot('feature-concepts','.visualizer-panel');

    // Actual feature panels, captured at readable gallery-friendly widths.
    await page.setViewportSize({width:1000,height:900});
    await page.evaluate(()=>location.hash='path');
    await page.locator('#roadmapGrid .roadmap-step').first().waitFor({state:'visible'});
    await page.locator('[data-roadmap="py"]').click();
    // Capture the first roadmap cards, not the whole route or a clipped viewport.
    const croppedElement=async(name,selector,maxHeight)=>{
      const panel=page.locator(selector).first();
      await panel.waitFor({state:'visible'});
      const png=PNG.sync.read(await panel.screenshot({animations:'disabled',scale:'css'}));
      const height=Math.min(maxHeight,png.height);
      const cropped=new PNG({width:png.width,height});
      PNG.bitblt(png,cropped,0,0,png.width,height,0,0);
      emit(name,PNG.sync.write(cropped));
    };
    // Capture a changing roadmap, including the actual language tabs and progress.
    // The crop is bounded by the controls and the fourth card, not the full page.
    const roadmapFrames=[];
    for(const lang of ['py','cpp','js']){
      const tab=page.locator('[data-roadmap="'+lang+'"]');
      await tab.click();
      assert.equal(await tab.getAttribute('aria-pressed'),'true');
      await page.locator('#roadmapGrid .roadmap-step').nth(3).waitFor({state:'visible'});
      await page.locator('.roadmap-controls').scrollIntoViewIfNeeded();
      const clip=await page.evaluate(()=>{
        const top=document.querySelector('.roadmap-controls').getBoundingClientRect();
        const grid=document.querySelector('#roadmapGrid').getBoundingClientRect();
        const bottom=document.querySelectorAll('#roadmapGrid .roadmap-step')[3].getBoundingClientRect();
        return {x:Math.floor(grid.left+scrollX),y:Math.floor(top.top+scrollY),width:Math.floor(grid.width),height:Math.ceil(bottom.bottom-top.top)};
      });
      roadmapFrames.push(await page.screenshot({clip,animations:'disabled',scale:'css'}));
    }
    assert.equal(new Set(roadmapFrames.map(b=>b.toString('base64'))).size,3,'Roadmap languages must render distinct states');
    encodeLoop('feature-roadmaps-motion',roadmapFrames,[1700,1700,1700]);
    await page.locator('[data-roadmap="py"]').click();
    // First roadmap row(s) are a contiguous part of the actual grid.
    const roadmap=page.locator('#roadmapGrid');
    const roadmapHeight=await roadmap.locator('.roadmap-step').nth(3).evaluate((el)=>Math.ceil(el.getBoundingClientRect().bottom-el.parentElement.getBoundingClientRect().top));
    await croppedElement('feature-roadmaps','#roadmapGrid',roadmapHeight);
    await page.evaluate(()=>location.hash='learn');
    await page.locator('#lessonGrid .lesson-card').first().waitFor({state:'visible'});
    await page.locator('[data-filter="py"]').click();
    await page.locator('#lessonGrid .bookmark-button').first().click();
    // Limit visible catalog results using the real search control.
    await page.locator('#search').fill('variables');
    await page.locator('#lessonGrid .lesson-card').first().waitFor({state:'visible'});
    const lessonGrid=page.locator('#lessonGrid');
    const lessonCount=await lessonGrid.locator('.lesson-card').count();
    const lessonHeight=await lessonGrid.locator('.lesson-card').nth(Math.min(lessonCount-1,3)).evaluate(el=>Math.ceil(el.getBoundingClientRect().bottom-el.parentElement.getBoundingClientRect().top));
    await croppedElement('feature-lessons','#learn',Math.min(650,await page.locator('#lessonGrid').evaluate((el)=>Math.ceil(el.getBoundingClientRect().top-el.closest('section').getBoundingClientRect().top))+lessonHeight));
    await page.locator('#search').fill('');
    await page.evaluate(()=>location.hash='practice');
    await page.locator('#challengeGrid .challenge-card').first().waitFor({state:'visible'});
    await page.locator('[data-cfilter="cpp"]').click();
    await page.locator('#challengeGrid .card-link').first().click();
    await page.locator('#challengeContent .samples').waitFor({state:'visible'});
    const challengeHeight=await page.locator('#challengeContent .lesson-actions').evaluate(el=>Math.ceil(el.getBoundingClientRect().bottom-el.closest('.lesson-body').getBoundingClientRect().top)+20);
    await croppedElement('feature-challenges','#challengeContent .lesson-body',challengeHeight);
    await page.evaluate(()=>location.hash='projects');
    await page.locator('#projectsGrid .card-link').first().waitFor({state:'visible'});
    await page.locator('#projectsGrid .card-link').first().click();
    await page.locator('#projectContent .milestone-list').waitFor({state:'visible'});
    const projectHeight=await page.locator('#projectContent .milestone-list').evaluate(el=>Math.ceil(el.getBoundingClientRect().bottom-el.closest('.lesson-body').getBoundingClientRect().top)+20);
    await croppedElement('feature-projects','#projectContent .lesson-body',projectHeight);
    await page.evaluate(()=>location.hash='quiz');
    await page.locator('#quizContent .option').first().waitFor({state:'visible'});
    await page.locator('#quizLanguage').selectOption('py');
    const quizPanel=page.locator('.quiz-shell'),quizFrames=[];
    quizFrames.push(await quizPanel.screenshot({animations:'disabled',scale:'css'}));
    const firstQuestion=await page.locator('#quizProgress').innerText();
    await page.locator('#quizContent .option').first().click();
    await page.locator('#quizContent .feedback').waitFor({state:'visible'});
    await shot('feature-quizzes','.quiz-shell');
    quizFrames.push(await quizPanel.screenshot({animations:'disabled',scale:'css'}));
    await page.locator('#quizContent .quiz-next').click();
    await page.locator('#quizContent .option').first().waitFor({state:'visible'});
    assert.notEqual(await page.locator('#quizProgress').innerText(),firstQuestion);
    quizFrames.push(await quizPanel.screenshot({animations:'disabled',scale:'css'}));
    assert.equal(new Set(quizFrames.map(b=>b.toString('base64'))).size,3,'Quiz must show question, feedback and next question');
    encodeLoop('feature-quizzes-motion',quizFrames,[1700,2600,1500]);
    await page.evaluate(()=>location.hash='playground');
    await page.locator('#editorLanguage').waitFor({state:'visible'});
    await page.locator('#editorLanguage').selectOption('py');
    await page.locator('#codeEditor').fill('values = [2, 4, 6]\nprint(sum(values))');
    await page.evaluate(()=>location.hash='dashboard');
    await page.locator('#saveCurrentProgram').waitFor({state:'visible'});
    const savedPanel=page.locator('.saved-programs'),savedFrames=[];
    assert.equal(await page.locator('#savedProgramsList .saved-program').count(),0);
    savedFrames.push(await savedPanel.screenshot({animations:'disabled',scale:'css'}));
    page.once('dialog',d=>d.accept('List totals'));
    await page.locator('#saveCurrentProgram').click();
    await page.locator('#savedProgramsList .saved-program').first().waitFor({state:'visible'});
    assert.equal(await page.locator('#savedProgramsList .saved-program').count(),1);
    savedFrames.push(await savedPanel.screenshot({animations:'disabled',scale:'css'}));
    // Save a second genuine program using the public UI.
    await page.evaluate(()=>location.hash='playground');
    await page.locator('#codeEditor').waitFor({state:'visible'});
    await page.locator('#editorLanguage').selectOption('cpp');
    await page.locator('#codeEditor').fill('#include <iostream>\nint main(){std::cout << "GearEx";}');
    await page.evaluate(()=>location.hash='dashboard');
    await page.locator('#saveCurrentProgram').waitFor({state:'visible'});
    page.once('dialog',d=>d.accept('Console greeting'));
    await page.locator('#saveCurrentProgram').click();
    assert.equal(await page.locator('#savedProgramsList .saved-program').count(),2);
    await shot('feature-saved-programs','.saved-programs');
    savedFrames.push(await savedPanel.screenshot({animations:'disabled',scale:'css'}));
    assert.equal(new Set(savedFrames.map(b=>b.toString('base64'))).size,3,'Saved programs must show real additions');
    encodeLoop('feature-saved-programs-motion',savedFrames,[1500,1800,2300]);
    await shot('feature-dashboard','.dashboard-grid-full');
    // Reset quiz to its untouched first question for the regular checks below.
    await navigate('quiz');
    await page.locator('#restartQuiz').click();

    // Restore normal browser test state.
    await page.locator('.mode-control').click();
    assert.equal(await page.locator('body').getAttribute('data-mode'),'light');
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.setViewportSize({width:1280,height:900});
  }
  await navigate('quiz');
  await page.locator('#quizContent .option').first().click();
  await page.locator('#quizContent .feedback').waitFor({state:'visible'});
  await page.locator('#quizContent .quiz-next').click();
  await page.locator('#quizContent .option').first().waitFor({state:'visible'});
  // Interaction design: verify semantic state, interruption and real input behavior.
  await page.evaluate(()=>location.hash='learn');
  const bookmark=page.locator('#lessonGrid .bookmark-button').first();
  await bookmark.waitFor({state:'visible'});
  // Capture mode may have bookmarked a lesson already. Reset only this real demo action.
  if(await bookmark.getAttribute('aria-pressed')==='true')await bookmark.click();
  const saved=await bookmark.evaluate(el=>{const start=performance.now();el.click();return {same:el.isConnected,pressed:el.getAttribute('aria-pressed'),ms:performance.now()-start,animations:el.getAnimations().length};});
  assert.equal(saved.same,true);assert.equal(saved.pressed,'true');assert.ok(saved.ms<400,'Local bookmark acknowledgment exceeded 400 ms');assert.ok(saved.animations>0,'Successful save should pulse');
  await bookmark.click();assert.equal(await bookmark.getAttribute('aria-pressed'),'false');
  await page.evaluate(()=>location.hash='practice');
  await page.locator('#challengeGrid .card-link').first().click();
  const disclosure=page.locator('#challengeContent details.reveal').first();
  await disclosure.locator('summary').click();
  assert.equal(await disclosure.evaluate(el=>el.open),true);
  await page.waitForFunction(()=>document.querySelector('#challengeContent details.reveal').getAnimations().length>0);
  await disclosure.locator('summary').focus(); // Interrupt in-place animation without losing state.
  assert.equal(await disclosure.evaluate(el=>el.open),true);
  await disclosure.locator('summary').click();
  assert.equal(await disclosure.evaluate(el=>el.open),false);
  await page.evaluate(()=>location.hash='quiz');
  await page.locator('#restartQuiz').click();
  const quizChoice=page.locator('#quizContent .option').first();
  await quizChoice.focus();await page.keyboard.press('Enter');
  await page.locator('#quizContent .feedback').waitFor({state:'visible'});
  assert.equal(await page.locator('#quizContent .feedback').evaluate(el=>document.activeElement===el),true);
  await page.locator('#quizContent .quiz-next').focus();await page.keyboard.press('Enter');
  assert.equal(await page.locator('#quizContent h3').evaluate(el=>document.activeElement===el),true);
  await page.locator('.mode-control').click();
  assert.equal(await page.locator('body').getAttribute('data-mode'),'dark');
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('.gx-mode-moon')).opacity==='1');
  await page.locator('.mode-control').click();
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('.gx-mode-sun')).opacity==='1');
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>location.hash='home');
  const nav=page.locator('.gx-language-rail');
  await nav.waitFor({state:'visible'});
  const edge=await nav.evaluate(el=>{
    el.scrollLeft=0;
    const event=new WheelEvent('wheel',{deltaX:-80,deltaY:0,bubbles:true,cancelable:true});
    el.dispatchEvent(event);
    return {overflow:el.scrollWidth>el.clientWidth,edge:el.dataset.gxEdge,offset:el.style.translate,prevented:event.defaultPrevented};
  });
  assert.equal(edge.overflow,true);assert.equal(edge.edge,'start');assert.ok(parseFloat(edge.offset)>0&&parseFloat(edge.offset)<=10);assert.equal(edge.prevented,false);
  await page.waitForFunction(()=>!document.querySelector('.gx-language-rail').hasAttribute('data-gx-edge'));
  assert.equal(await nav.evaluate(el=>el.style.translate),'');
  await page.setViewportSize({width:1280,height:900});
  await page.evaluate(()=>location.hash='playground');
  await page.locator('#runCode').waitFor({state:'visible'});
  assert.ok(await page.locator('#runCode').evaluate(el=>el.getBoundingClientRect().height)>=44);
  assert.equal(await page.locator('#compilerExtraOptions').evaluate(el=>el.open),false);
  // Isolated local browser: substitute a controlled pending response to verify UI
  // acknowledgment and keyboard duplicate prevention, never call the real provider.
  const pending=await page.evaluate(async()=>{
    const original=window.GearExCompiler;
    let complete,calls=0;const promise=new Promise(resolve=>complete=resolve);
    window.GearExCompiler={isConfigured:()=>true,findInputRequests:()=>[],compile:()=>{calls++;return promise;}};
    const run=document.getElementById('runCode'),start=performance.now();
    document.getElementById('codeEditor').value='print(2)';document.getElementById('editorLanguage').value='py';
    run.click();const busy=run.getAttribute('aria-busy'),disabled=run.disabled,ms=performance.now()-start;
    const skeleton=document.getElementById('compilerLoading'),loadingVisible=!skeleton.hidden&&skeleton.getClientRects().length>0;
    const shimmer=getComputedStyle(skeleton.firstElementChild).animationName;
    document.getElementById('codeEditor').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',ctrlKey:true,bubbles:true,cancelable:true}));
    complete({output:'2',success:true,stdout:'2',backend:'local test double'});
    await promise;await Promise.resolve();window.GearExCompiler=original;
    return {busy,disabled,ms,calls,done:!run.disabled,output:document.getElementById('compilerOutput').textContent,loadingVisible,shimmer,loadingEnded:skeleton.hidden};
  });
  assert.equal(pending.busy,'true');assert.equal(pending.disabled,true);assert.ok(pending.ms<400);assert.equal(pending.calls,1);assert.equal(pending.done,true);assert.equal(pending.output,'2');
  assert.equal(pending.loadingVisible,true);assert.equal(pending.shimmer,'gx-skeleton-shimmer');assert.equal(pending.loadingEnded,true);
  // Real pending and rejected compiler requests must settle without leaving placeholders.
  const rejected=await page.evaluate(async()=>{
    const original=window.GearExCompiler;
    let reject;const task=new Promise((_,fail)=>reject=fail);
    window.GearExCompiler={isConfigured:()=>true,findInputRequests:()=>[],compile:()=>task};
    document.getElementById('runCode').click();
    const skeleton=document.getElementById('compilerLoading'),started=!skeleton.hidden;
    reject(new Error('Local test rejection'));
    try{await task;}catch{}await Promise.resolve();window.GearExCompiler=original;
    return {started,ended:skeleton.hidden,output:document.getElementById('compilerOutput').textContent};
  });
  assert.equal(rejected.started,true);assert.equal(rejected.ended,true);assert.match(rejected.output,/Local test rejection/);
  // A real validation result is focused and scrolled to, not the source editor.
  await page.evaluate(()=>location.hash='trace');
  await page.locator('#traceSource').waitFor({state:'visible'});
  await page.locator('#traceLanguage').selectOption('py');
  await page.locator('#traceSource').fill('x =');
  await page.locator('#traceStart').click();
  await page.waitForFunction(()=>{const el=document.querySelector('#traceCheckFeedback'),r=el.getBoundingClientRect();return el.classList.contains('has-errors')&&el.classList.contains('gearex-spotlight')&&document.activeElement===el&&r.top>=0&&r.top<innerHeight;});
  assert.ok(await page.locator('#traceCheckFeedback .trace-check-line').count()>0);
  await page.locator('#traceCheckFeedback .trace-check-line').first().click();
  assert.equal(await page.locator('#traceSource').evaluate(el=>document.activeElement===el),true);
  await page.locator('#traceSource').fill('print(7)');
  await page.locator('#traceStart').click();
  await page.waitForFunction(()=>{const el=document.querySelector('#traceCheckFeedback'),r=el.getBoundingClientRect();return el.classList.contains('is-ready')&&el.classList.contains('gearex-spotlight')&&document.activeElement===el&&r.top>=0&&r.bottom<=innerHeight;});
  assert.match(await page.locator('#traceCheckFeedback').innerText(),/Ready for Tracing/);
  // Scoped account placeholders support nested requests without hiding local content.
  await page.evaluate(()=>location.hash='dashboard');
  await page.locator('#dashboard').waitFor({state:'visible'});
  const leases=await page.evaluate(()=>{
    const node=document.querySelector('#accountLoading'),a=GearExFeedback.loading(node),b=GearExFeedback.loading(node);
    const active=!node.hidden;a();const nested=!node.hidden;b();return {active,nested,ended:node.hidden};
  });
  assert.deepEqual(leases,{active:true,nested:true,ended:true});
  await page.evaluate(()=>{GearExFeedback.busy('Local test loading');});
  await page.locator('#gearexBusy .gx-skeleton').waitFor({state:'visible'});
  await page.evaluate(()=>GearExFeedback.idle());
  assert.equal(await page.locator('#gearexBusy').isVisible(),false);
  // Both explicit playback choices stage the workspace, retaining controls.
  await page.evaluate(()=>location.hash='trace');
  await page.locator('#traceSource').waitFor({state:'visible'});
  await page.locator('#traceLanguage').selectOption('py');
  await page.locator('#traceSource').fill('value = 1\nvalue = value + 2\nprint(value)');
  await page.locator('#traceStart').click();
  await page.locator('#tracePlay').click();
  await page.locator('#traceManualMode').click();
  await page.waitForFunction(()=>{const panel=document.querySelector('#traceSteps'),controls=document.querySelector('#trace .trace-controls'),r=controls.getBoundingClientRect(),head=panel.querySelector('.trace-live-heading').getBoundingClientRect();return panel.classList.contains('gearex-spotlight')&&document.activeElement.id==='traceNext'&&r.top>=-2&&r.top<100&&head.top>=0&&head.top<innerHeight;});
  const nextArrow=page.locator('#traceNext .gx-action-icon');
  // Verify the keyboard handoff directly, without locator auto-scrolling.
  await page.waitForFunction(()=>new Promise(resolve=>{const first=scrollY;let stable=0;const sample=()=>{if(Math.abs(scrollY-first)>1){resolve(false);return;}if(++stable===8)resolve(true);else requestAnimationFrame(sample);};requestAnimationFrame(sample);}));
  const beforeGeometry=await page.evaluate(()=>({y:scrollY,top:document.querySelector('#trace .trace-controls').getBoundingClientRect().top,focus:document.activeElement.id}));
  assert.equal(beforeGeometry.focus,'traceNext');
  assert.ok(beforeGeometry.top>=-2&&beforeGeometry.top<100,'Stage must settle near the playback controls: '+JSON.stringify(beforeGeometry));
  const beforeStep=await page.locator('.trace-live-counter').innerText();
  await page.keyboard.press('Enter');
  assert.notEqual(await page.locator('.trace-live-counter').innerText(),beforeStep);
  const afterScroll=await page.evaluate(()=>scrollY);
  assert.ok(Math.abs(afterScroll-beforeGeometry.y)<24,'Stepping should not jump the page: '+beforeGeometry.y+' → '+afterScroll);
  // Independently verify the hover effect; locator hover may position its target.
  await page.locator('#traceNext').hover();
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('#traceNext .gx-action-icon')).translate==='4px');
  await page.locator('#tracePlay').click();
  await page.locator('#traceAutoMode').hover();
  assert.equal(await page.locator('#traceAutoMode .gx-fast-icon path').first().evaluate(el=>getComputedStyle(el).animationName),'gx-fast-arrow');
  await page.locator('#traceAutoMode').click();
  await page.waitForFunction(()=>document.querySelector('#traceSteps').classList.contains('gearex-spotlight')&&document.activeElement.id==='tracePlay'&&document.querySelector('#tracePlay').getAttribute('aria-pressed')==='true');
  const beforeAuto=await page.locator('.trace-live-counter').innerText();
  await page.waitForFunction(before=>document.querySelector('.trace-live-counter').textContent!==before,beforeAuto,{timeout:6000});
  if(await page.locator('#tracePlay').getAttribute('aria-pressed')==='true')await page.locator('#tracePlay').click();
  // On mobile the same stage keeps controls and the trace header in the viewport.
  await page.setViewportSize({width:390,height:844});
  await page.locator('#traceStart').click();
  await page.locator('#tracePlay').click();
  await page.locator('#traceManualMode').click();
  await page.waitForFunction(()=>{const c=document.querySelector('#trace .trace-controls').getBoundingClientRect(),h=document.querySelector('.trace-live-heading').getBoundingClientRect();return document.activeElement.id==='traceNext'&&c.top>=-2&&c.top<100&&h.top<innerHeight&&h.bottom>0;});
  await page.locator('#tracePlay').click();
  await page.locator('#traceAutoMode').click();
  await page.waitForFunction(()=>document.activeElement.id==='tracePlay'&&document.querySelector('#traceSteps').classList.contains('gearex-spotlight'));
  // Leaving the route stops playback and cancels the staged spotlight.
  await page.evaluate(()=>location.hash='home');
  await page.locator('#home h1').waitFor({state:'visible'});
  assert.equal(await page.locator('#tracePlay').getAttribute('aria-pressed'),'false');
  assert.equal(await page.locator('#traceSteps').evaluate(el=>el.classList.contains('gearex-spotlight')),false);
  await page.setViewportSize({width:1280,height:900});
  const signature=page.locator('#home .hero-copy');
  await signature.hover({position:{x:24,y:30}});
  await page.waitForFunction(()=>document.querySelector('#home .hero-copy').classList.contains('gx-signature-active'));
  assert.notEqual(await signature.evaluate(el=>el.style.getPropertyValue('--gx-hero-dx')),'0px');
  await page.locator('#home .hero-simulator').hover();
  await page.waitForFunction(()=>!document.querySelector('#home .hero-copy').classList.contains('gx-signature-active'));
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.evaluate(()=>location.hash='trace');
  await page.locator('#traceSource').waitFor({state:'visible'});
  await page.locator('#traceStart').click();
  await page.waitForFunction(()=>document.activeElement.id==='traceCheckFeedback'&&document.querySelector('#traceCheckFeedback').classList.contains('is-ready'));
  await page.locator('#tracePlay').click();await page.locator('#traceManualMode').click();
  await page.waitForFunction(()=>document.activeElement.id==='traceNext'&&document.querySelector('#traceSteps').classList.contains('gearex-spotlight'));
  assert.equal(await nextArrow.evaluate(el=>getComputedStyle(el).animationName),'none');
  assert.equal(await nextArrow.evaluate(el=>getComputedStyle(el).translate),'none');
  await page.evaluate(()=>location.hash='dashboard');
  await page.locator('#dashboard').waitFor({state:'visible'});
  const reducedSkeleton=await page.evaluate(()=>{const n=document.querySelector('#accountLoading'),end=GearExFeedback.loading(n);const result={visible:!n.hidden,animation:getComputedStyle(n.firstElementChild).animationName};end();return result;});
  assert.deepEqual(reducedSkeleton,{visible:true,animation:'none'});
  await page.evaluate(()=>location.hash='learn');
  await bookmark.waitFor({state:'visible'});
  const reducedSave=await bookmark.evaluate(el=>{el.click();return {pressed:el.getAttribute('aria-pressed'),animations:el.getAnimations().length};});
  assert.equal(reducedSave.pressed,'true');assert.equal(reducedSave.animations,0);
  await bookmark.click();
  await navigate('home');
  await page.locator('#home h1').waitFor({state:'visible'});
  assert.equal(await page.locator('#home .hero-simulator').evaluate(n=>getComputedStyle(n).animationName),'none');
  assert.equal(await page.locator('.gx-signature-ribbon').evaluate(n=>getComputedStyle(n).animationName),'none');
  await page.locator('#home .hero-copy').hover();
  assert.equal(await page.locator('#home .hero-copy').evaluate(el=>el.classList.contains('gx-signature-active')),false);
  assert.equal(await page.locator('#home h1').isVisible(),true);
  await page.setViewportSize({width:390,height:844});
  await page.locator('#home .hero-simulator').waitFor({state:'visible'});
  assert.equal(await page.locator('#home .hero-simulator').isVisible(),true);
  assert.equal(await page.locator('.gx-flow-rail .gx-art-draw').evaluate(n=>getComputedStyle(n).animationName),'none');
  assert.equal(await page.locator('.gx-demo-toggle').isVisible(),false);
  assert.equal(await page.locator('.sim-added').evaluate(n=>getComputedStyle(n).opacity),'1');
  for(const width of [390,768,1280]){
   await page.setViewportSize({width,height:844});
   for(const view of ['home','path','learn','practice','playground','quiz','visualize','projects','dashboard','trace','certificate','privacy']){
    await page.evaluate(v=>location.hash=v,view);
    await page.locator('#'+view).waitFor({state:'visible'});
    const scrollWidth=await page.evaluate(()=>document.documentElement.scrollWidth);
    assert.ok(scrollWidth<=width+2,view+' overflows at '+width+': '+scrollWidth);
   }
  }
  // Check every grouped destination, and no clipping on narrow screens.
  await page.setViewportSize({width:320,height:844});
  await navigate('home');
  for(const route of ['path','learn','visualize','practice','quiz','projects','playground','trace','dashboard','certificate']){
    await navigate(route);
    await page.locator('#'+route).waitFor({state:'visible'});
    assert.equal(await page.locator('.gx-nav-group[open]').count(),0);
    assert.equal(await page.locator('.topbar nav a[href="#'+route+'"]').getAttribute('aria-current'),'page');
  }
  await navigate('home');
  const narrow=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('header *,main *')].filter(el=>el.getBoundingClientRect().right>innerWidth+2&&el.getBoundingClientRect().width>0&& !el.closest('.gx-language-rail')).slice(0,12).map(el=>({tag:el.tagName,cls:el.className,right:el.getBoundingClientRect().right}))}));
  assert.ok(narrow.scrollWidth<=narrow.width+2,'Narrow home overflow: '+JSON.stringify(narrow));
  const startup=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'});
  try{
    let release;const gate=new Promise(resolve=>release=resolve);
    await startup.route('**/*',async r=>{
      const u=new URL(r.request().url());
      if(u.hostname!=='127.0.0.1')return r.abort();
      if(u.pathname==='/assets/data.js')await gate;
      return r.continue();
    });
    const navigation=startup.goto('http://127.0.0.1:8765/#learn',{waitUntil:'domcontentloaded'});
    await startup.locator('#gearexBootLoading').waitFor({state:'visible'});
    assert.equal(await startup.locator('#gearexBootLoading .gx-skeleton-bar').first().evaluate(n=>getComputedStyle(n).animationName),'gx-skeleton-shimmer');
    assert.equal(await startup.locator('#home').isVisible(),false);
    release();await navigation;
    await startup.locator('#lessonGrid .lesson-card').first().waitFor({state:'visible'});
    assert.equal(await startup.locator('#gearexBootLoading').isVisible(),false);
  }finally{await startup.close();}
  assert.deepEqual(errors,[]);
  console.log('GearEx copper and restored motion browser checks passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
