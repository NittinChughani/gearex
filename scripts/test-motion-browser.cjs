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

  // Capture actual rendered trace panels for documentation, using only local public demo code.
  // CI log chunks are retrieved by the documentation maintainer and committed as JPEG blobs.
  async function captureTrace(name,source,when,expected){
    await page.locator('#traceLanguage').selectOption('cpp');
    await page.locator('#traceSource').fill(source);
    await page.locator('#traceStart').click();
    await page.locator('.trace-live-badge').waitFor({state:'visible'});
    let capture=null;
    for(let i=0;i<160;i++){
      const info=await page.locator('.trace-explanation').innerText();
      if(!capture&&when.test(info)){
        await page.locator('#traceSteps').scrollIntoViewIfNeeded();
        capture=await page.locator('#traceSteps').screenshot({type:'jpeg',quality:72,animations:'disabled',scale:'css'});
      }
      if(!await page.locator('#traceNext').isEnabled())break;
      await page.locator('#traceNext').click();
    }
    assert.ok(capture,name+' representative step not found');
    assert.equal(await page.locator('#traceNext').isEnabled(),false,name+' did not finish');
    assert.match(await page.locator('.runtime-console').innerText(),expected);
    if(process.env.GEAREX_CAPTURE_README==='1'){
      const b64=capture.toString('base64'),parts=b64.match(/.{1,3000}/g);
      parts.forEach((chunk,index)=>console.log('GEAREX_CAPTURE '+name+' '+index+'/'+parts.length+' '+chunk));
    }
  }
  await page.setViewportSize({width:1440,height:1000});
  await page.emulateMedia({reducedMotion:'reduce'});
  await captureTrace('preprocessor','#include <iostream>\n#define SIZE 5\n#define SCALE(x) ((x) * SIZE)\n#if SIZE == 5\ntemplate<class T> T scale(T x) {\n  return SCALE(x);\n}\n#else\n#error wrong size\n#endif\nint main() { std::cout << scale(10); }',/Expand macro tokens on line 6/,/50/);
  await captureTrace('exception','#include <iostream>\n#include <stdexcept>\nstruct Guard {\n  Guard() { std::cout << "Acquire\\n"; }\n  ~Guard() { std::cout << "Release\\n"; }\n};\nvoid work() {\n  Guard g;\n  throw std::runtime_error("Failed");\n}\nint main() {\n  try { work(); }\n  catch (const std::exception& e) {\n    std::cout << e.what();\n  }\n}',/Stack unwinding: destroy g/,/Acquire\s+Release\s+Failed/);
  await captureTrace('traits-stl','#include <iostream>\n#include <vector>\n#include <type_traits>\ntemplate<class T> T total() {\n  static_assert(std::is_integral_v<T>);\n  std::vector<T> values{2, 4};\n  values.push_back(6);\n  return values[0] + values[1] + values[2];\n}\nint main() { std::cout << total<int>(); }',/Append a vector element/,/12/);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.setViewportSize({width:1280,height:900});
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
