'use strict';
// Local, dependency-isolated browser checks; never execute remote code or sign in.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'no-preference'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
  await page.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});
  await page.locator('#home h1').waitFor({state:'visible'});
  // Incoming shared links must never persist third-party assistant attribution
  // when a user navigates between GearEx's own sections.
  await page.goto('http://127.0.0.1:8765/?utm_source=chatgpt.com&utm_medium=referral&keep=1#learn',{waitUntil:'domcontentloaded'});
  await page.locator('#lessonGrid .lesson-card').first().waitFor({state:'visible'});
  assert.equal(new URL(page.url()).search,'?keep=1');
  assert.equal(new URL(page.url()).hash,'#learn');
  await page.locator('.topbar nav a[href="#trace"]').click();
  assert.equal(new URL(page.url()).search,'?keep=1');
  assert.equal(new URL(page.url()).hash,'#trace');
  await page.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});
  await page.locator('#home h1').waitFor({state:'visible'});

  // The product preview moves, but the large surfaces remain neutral.
  assert.equal(await page.locator('#home .hero-simulator').evaluate(n=>getComputedStyle(n).animationName),'gx-simulator');
  assert.equal(await page.locator('.gx-flow-rail .gx-art-draw').evaluate(n=>getComputedStyle(n).animationName),'gx-pencil');
  assert.equal(await page.locator('.hero .button.primary').evaluate(n=>getComputedStyle(n).borderRadius),'8px');
  assert.equal(await page.locator('body').evaluate(n=>getComputedStyle(n).getPropertyValue('--gx-hit').trim()),'#985633');
  assert.equal(await page.locator('body').getAttribute('data-theme'),'none');
  assert.equal(await page.locator('#themeLauncher').count(),0);
  assert.equal(await page.locator('#themeMenu').count(),0);
  // Light and dark keep the same brand, and saved obsolete palettes never return.
  await page.locator('.mode-control').click();
  assert.equal(await page.locator('body').getAttribute('data-mode'),'dark');
  assert.equal(await page.locator('body').evaluate(n=>getComputedStyle(n).getPropertyValue('--gx-hit').trim()),'#DEA781');
  await page.reload();
  assert.equal(await page.locator('body').getAttribute('data-theme'),'none');
  assert.equal(await page.locator('body').getAttribute('data-mode'),'dark');
  await page.locator('.mode-control').click();
  assert.equal(await page.locator('body').getAttribute('data-mode'),'light');
  await page.locator('a[href="#learn"]').first().click();
  assert.equal(await page.locator('#learn .gx-section-art').evaluate(n=>getComputedStyle(n).display),'block');
  assert.equal(await page.locator('#learn .gx-section-art .gx-art-draw').evaluate(n=>getComputedStyle(n).animationName),'gx-pencil');
  await page.locator('#lessonGrid .lesson-card').first().waitFor({state:'visible'});
  assert.equal(await page.locator('#home').isVisible(),false);
  await page.locator('a[href="#trace"]').first().click();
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

    // A small animated GIF of actual local playback, not a synthetic screen or page recording.
    // Capture a fixed rectangular feature region so frames are stable despite changing stack height.
    {
      const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
      const {PNG}=require('pngjs');
      const {GIFEncoder,quantize,applyPalette}=require('gifenc');
      const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gearex-readme-motion-'));
      try{
        // The actual home product preview has a short execution/memory animation.
        await page.evaluate(()=>location.hash='home');
        await page.emulateMedia({reducedMotion:'no-preference'});
        const panel=page.locator('#home .hero-simulator');
        await panel.waitFor({state:'visible'});
        await panel.scrollIntoViewIfNeeded();
        await panel.evaluate(el=>{
          // Restart the genuine CSS animations in their natural state.
          for(const a of el.getAnimations({subtree:true})){a.pause();a.currentTime=0;}
        });
        // Wait for fonts, then sample the native animation timeline.
        await page.evaluate(()=>document.fonts.ready);
        const times=[220,500,750,1000,1250,1500,1800,2100];
        for(let i=0;i<times.length;i++){
          await panel.evaluate((el,t)=>{for(const a of el.getAnimations({subtree:true})){a.pause();a.currentTime=t;}},times[i]);
          await panel.screenshot({path:path.join(dir,'frame-'+String(i).padStart(2,'0')+'.png'),scale:'css'});
        }
        // Encode real PNG captures with small, capture-only JavaScript dependencies.
        const frames=times.map((_,i)=>PNG.sync.read(fs.readFileSync(path.join(dir,'frame-'+String(i).padStart(2,'0')+'.png'))));
        const width=Math.max(...frames.map(f=>f.width)),height=Math.max(...frames.map(f=>f.height));
        const encoder=GIFEncoder();
        for(let i=0;i<frames.length;i++){
          const f=frames[i],rgba=new Uint8Array(width*height*4);
          for(let k=0;k<rgba.length;k+=4){rgba[k]=17;rgba[k+1]=18;rgba[k+2]=20;rgba[k+3]=255;}
          const x=Math.floor((width-f.width)/2),y=Math.floor((height-f.height)/2);
          for(let row=0;row<f.height;row++)rgba.set(f.data.subarray(row*f.width*4,(row+1)*f.width*4),((row+y)*width+x)*4);
          const palette=quantize(rgba,96);
          encoder.writeFrame(applyPalette(rgba,palette),width,height,{palette,delay:i===frames.length-1?1400:300,repeat:0});
        }
        encoder.finish();
        const gif=Buffer.from(encoder.bytes());
        assert.equal(gif.subarray(0,6).toString(),'GIF89a');
        assert.ok(gif.includes(Buffer.from([0x21,0xff,0x0b,...Buffer.from('NETSCAPE2.0'),0x03,0x01,0x00,0x00,0x00])),'GIF must loop forever');
        assert.ok(gif.length<350000,'Keep the README animation compact');
        emit('feature-motion',gif);
      }finally{fs.rmSync(dir,{recursive:true,force:true});}
      await page.emulateMedia({reducedMotion:'reduce'});
    }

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

    // Show real product states in a fresh, isolated guest session. No account data,
    // certificate artwork, full-page shots or simulated compiler responses.
    await page.evaluate(()=>location.hash='path');
    await page.locator('#roadmapGrid .roadmap-step').first().waitFor({state:'visible'});
    await page.locator('[data-roadmap="py"]').click();
    await page.locator('#roadmapGrid .roadmap-step').first().waitFor({state:'visible'});
    // Only the first few roadmap steps, plus the real language tabs.
    const crop=async(name,first,last)=>{
      const a=page.locator(first).first(),b=page.locator(last).last();
      await a.waitFor({state:'visible'});await b.waitFor({state:'visible'});await a.scrollIntoViewIfNeeded();
      const box=await page.evaluate(({first,last})=>{const x=document.querySelector(first).getBoundingClientRect(),all=document.querySelectorAll(last),y=all[all.length-1].getBoundingClientRect();return {x:Math.floor(x.left+scrollX),y:Math.floor(x.top+scrollY),width:Math.ceil(x.width),height:Math.ceil(y.bottom-x.top)};},{first,last});
      assert.ok(box.height>0&&box.height<1200,name+' invalid feature crop');
      emit(name,await page.screenshot({type:'jpeg',quality:82,animations:'disabled',scale:'css',clip:box}));
    };
    // Use the roadmap's real width and the first three visible items.
    await crop('feature-roadmaps','.roadmap-controls','#roadmapGrid .roadmap-step:nth-child(-n+3)');
    await page.evaluate(()=>location.hash='learn');
    await page.locator('#lessonGrid .lesson-card').first().waitFor({state:'visible'});
    await page.locator('[data-filter="py"]').click();
    await page.locator('#lessonGrid .bookmark-button').first().click();
    const lessonLink=page.locator('#lessonGrid .card-link').first();
    await lessonLink.click();
    await page.locator('#lessonContent .lesson-teaching').waitFor({state:'visible'});
    await crop('feature-lessons','#lessonContent .lesson-body','#lessonContent .lesson-teaching-segment:nth-of-type(2)');
    await page.evaluate(()=>location.hash='practice');
    await page.locator('#challengeGrid .challenge-card').first().waitFor({state:'visible'});
    await page.locator('[data-cfilter="cpp"]').click();
    await page.locator('#challengeGrid .card-link').first().click();
    await page.locator('#challengeContent .samples').waitFor({state:'visible'});
    await crop('feature-challenges','#challengeContent .lesson-body','#challengeContent .lesson-actions');
    await page.evaluate(()=>location.hash='projects');
    await page.locator('#projectsGrid .card-link').first().waitFor({state:'visible'});
    await page.locator('#projectsGrid .card-link').first().click();
    await page.locator('#projectContent .milestone-list').waitFor({state:'visible'});
    await crop('feature-projects','#projectContent .lesson-body','#projectContent .milestone-list');
    await page.evaluate(()=>location.hash='quiz');
    await page.locator('#quizContent .option').first().waitFor({state:'visible'});
    await page.locator('#quizLanguage').selectOption('py');
    await page.locator('#quizContent .option').first().click();
    await page.locator('#quizContent .feedback').waitFor({state:'visible'});
    await shot('feature-quizzes','.quiz-shell');
    await page.locator('#quizContent .quiz-next').click();
    await page.evaluate(()=>location.hash='playground');
    await page.locator('#editorLanguage').waitFor({state:'visible'});
    await page.locator('#editorLanguage').selectOption('py');
    await page.locator('#codeEditor').fill('values = [2, 4, 6]\nprint(sum(values))');
    await page.evaluate(()=>location.hash='dashboard');
    await page.locator('#saveCurrentProgram').waitFor({state:'visible'});
    page.once('dialog',d=>d.accept('List totals'));
    await page.locator('#saveCurrentProgram').click();
    await page.locator('#savedProgramsList .saved-program').first().waitFor({state:'visible'});
    await shot('feature-saved-programs','.saved-programs');
    await crop('feature-dashboard','.dashboard-continue','.dashboard-progress');
    // Reset quiz to its untouched first question for the regular checks below.
    await page.locator('a[href="#quiz"]').first().click();
    await page.locator('#restartQuiz').click();

    // Restore normal browser test state.
    await page.locator('.mode-control').click();
    assert.equal(await page.locator('body').getAttribute('data-mode'),'light');
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.setViewportSize({width:1280,height:900});
  }
  await page.locator('a[href="#quiz"]').first().click();
  await page.locator('#quizContent .option').first().click();
  await page.locator('#quizContent .feedback').waitFor({state:'visible'});
  await page.locator('#quizContent .quiz-next').click();
  await page.locator('#quizContent .option').first().waitFor({state:'visible'});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('a[href="#home"]').first().click();
  await page.locator('#home h1').waitFor({state:'visible'});
  assert.equal(await page.locator('#home .hero-simulator').evaluate(n=>getComputedStyle(n).animationName),'none');
  assert.equal(await page.locator('#home h1').isVisible(),true);
  await page.setViewportSize({width:390,height:844});
  await page.locator('#home .hero-simulator').waitFor({state:'visible'});
  assert.equal(await page.locator('#home .hero-simulator').isVisible(),true);
  assert.equal(await page.locator('.gx-flow-rail .gx-art-draw').evaluate(n=>getComputedStyle(n).animationName),'none');
  for(const width of [390,768,1280]){
   await page.setViewportSize({width,height:844});
   for(const view of ['home','path','learn','practice','playground','quiz','visualize','projects','dashboard','trace','certificate','privacy']){
    await page.evaluate(v=>location.hash=v,view);
    await page.locator('#'+view).waitFor({state:'visible'});
    const scrollWidth=await page.evaluate(()=>document.documentElement.scrollWidth);
    assert.ok(scrollWidth<=width+2,view+' overflows at '+width+': '+scrollWidth);
   }
  }
  assert.deepEqual(errors,[]);
  console.log('GearEx copper and restored motion browser checks passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
