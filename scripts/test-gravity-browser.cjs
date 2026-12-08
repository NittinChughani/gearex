'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'no-preference'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
  const base='http://127.0.0.1:8765';
  // No renderer available: first paint must already be copper blocks.
  const fallbackPage=await browser.newPage({viewport:{width:390,height:844},javaScriptEnabled:false});
  for(const code of ['404','503']){
   await fallbackPage.goto(base+'/dist/'+code+'.html');
   const poster=fallbackPage.locator('.gravity-poster');
   assert.equal(await poster.isVisible(),true);
   assert.equal(await poster.getAttribute('data-poster-code'),code);
   assert.ok(await poster.locator('use').count()>30);
   assert.equal(await fallbackPage.locator('#gravityCanvas').isVisible(),false);
   assert.equal(await fallbackPage.locator('#gravityFallback').textContent(),'');
   assert.equal(await fallbackPage.locator('.gravity-primary').isVisible(),true);
  }
  await fallbackPage.close();
  await page.goto(base+'/404.html',{waitUntil:'domcontentloaded'});
  const stage=page.locator('#gravityStage'),canvas=page.locator('#gravityCanvas');
  await stage.locator('canvas').waitFor({state:'visible'});
  await page.waitForFunction(()=>document.getElementById('gravityStage').dataset.ready==='true');
  assert.equal(await stage.getAttribute('data-state'),'assembled');
  assert.equal(await page.locator('#gravityFallback').isVisible(),false);
  assert.equal(await canvas.isVisible(),true);
  assert.equal(await page.locator('#gravityReset').isDisabled(),true);
  assert.equal(await canvas.evaluate(c=>c.width>100&&c.height>100),true);
  assert.equal(await canvas.evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)),true);
  await page.locator('#gravityRelease').focus();await page.keyboard.press('Enter');
  assert.equal(await stage.getAttribute('data-state'),'released');
  assert.equal(await page.locator('#gravityRelease').isDisabled(),true);
  const r=await canvas.boundingBox();
  await page.mouse.move(r.x+r.width*.5,r.y+r.height*.65);
  await page.mouse.down();await page.mouse.move(r.x+r.width*.65,r.y+r.height*.4,{steps:10});await page.mouse.up();
  await page.locator('#gravityReset').click();
  await page.waitForFunction(()=>document.getElementById('gravityStage').dataset.state==='assembled');
  const old=await page.locator('html').getAttribute('data-mode');
  await page.locator('#gravityTheme').click();
  assert.notEqual(await page.locator('html').getAttribute('data-mode'),old);
  await page.waitForFunction(()=>{const mix=Number(getComputedStyle(document.documentElement).getPropertyValue('--gravity-light'));return mix>0&&mix<1;});
  await page.waitForFunction(()=>Number(getComputedStyle(document.documentElement).getPropertyValue('--gravity-light'))===(document.documentElement.dataset.mode==='light'?1:0));
  await page.locator('#gravityRelease').click();
  await page.locator('#gravityTheme').click();
  assert.equal(await stage.getAttribute('data-state'),'released');
  await page.waitForFunction(()=>Number(getComputedStyle(document.documentElement).getPropertyValue('--gravity-light'))===(document.documentElement.dataset.mode==='light'?1:0));
  assert.equal(await stage.getAttribute('data-state'),'released');
  for(const code of ['400','401','403','408','429','500','502','503','504']){
   await page.goto(base+'/dist/'+code+'.html',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>document.getElementById('gravityStage').dataset.ready==='true');
   assert.equal(await page.locator('body').getAttribute('data-error-code'),code);
   assert.match(await page.title(),new RegExp('^'+code));
   assert.equal(await page.locator('.gravity-primary').getAttribute('href'),'/');
  }
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(base+'/404.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.getElementById('gravityStage').dataset.ready==='true');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await page.locator('#gravityTheme').click();
  assert.equal(await page.evaluate(()=>Number(getComputedStyle(document.documentElement).getPropertyValue('--gravity-light'))===(document.documentElement.dataset.mode==='light'?1:0)),true);
  await page.locator('#gravityRelease').click();
  assert.equal(await stage.getAttribute('data-state'),'released');
  await page.locator('#gravityReset').click();
  assert.equal(await stage.getAttribute('data-state'),'assembled');
  await page.locator('.gravity-primary').click();
  await page.waitForURL(base+'/');
  assert.deepEqual(errors,[]);
  console.log('Gravity browser checks passed (desktop, error variants, controls, reduced motion, mobile and home recovery).');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
