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
  assert.equal(await page.locator('#home .hero-simulator').evaluate(n=>getComputedStyle(n).animationName),'gx-simulator');
  await page.locator('a[href="#learn"]').first().click();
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
  assert.deepEqual(errors,[]);
  console.log('Motion Studio browser checks passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
