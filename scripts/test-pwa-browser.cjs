'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const context=await browser.newContext({viewport:{width:1280,height:900}});
  const page=await context.newPage(),base='http://127.0.0.1:8766';
  await page.goto(base+'/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:60000});
  await page.locator('#gxInstallApp').waitFor({state:'visible'});
  const manifest=await page.evaluate(async()=>await (await fetch('/manifest.webmanifest')).json());
  assert.equal(manifest.display,'standalone');
  const keys=await page.evaluate(async()=>{const names=await caches.keys();const cache=await caches.open(names.find(n=>n.startsWith('gearex-pwa-')));return (await cache.keys()).map(r=>r.url);});
  assert.ok(keys.some(u=>u.endsWith('/assets/gearex-engine.js')));
  assert.ok(keys.every(u=>new URL(u).origin===base&&!u.includes('/api/')));
  await context.setOffline(true);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('#gxOfflineNotice').waitFor({state:'visible'});
  assert.match(await page.locator('#gxOfflineNotice').textContent(),/Offline/);
  await page.evaluate(()=>location.hash='learn');
  await page.locator('#learn[data-active="true"]').waitFor({state:'visible'});
  await page.evaluate(()=>location.hash='trace');
  await page.locator('#trace[data-active="true"]').waitFor({state:'visible'});
  await context.setOffline(false);
  await page.locator('#gxOfflineNotice').waitFor({state:'hidden'});
  await context.close();
  console.log('PWA browser checks passed: service worker, cache, installation entry and offline routes.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
