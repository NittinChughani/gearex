'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});
 await page.evaluate(()=>document.fonts.ready);
 assert.equal(await page.evaluate(()=>document.fonts.check('600 24px "IBM Plex Sans"')),true);
 assert.equal(await page.evaluate(()=>[...document.fonts].some(f=>f.family==='IBM Plex Sans'&&f.status==='loaded')),true);
 async function emit(name,buf){const data=buf.toString('base64'),parts=data.match(/.{1,3000}/g);parts.forEach((part,i)=>console.log('GX_REVIEW '+name+' '+(i+1)+'/'+parts.length+' '+part));}
 await emit('desktop-light',await page.screenshot({type:'jpeg',quality:73,fullPage:true}));
 await page.locator('.mode-control').click();
 await page.evaluate(()=>document.fonts.ready);
 await emit('desktop-dark',await page.screenshot({type:'jpeg',quality:73,fullPage:true}));
 await page.setViewportSize({width:390,height:844});
 await emit('mobile-dark',await page.screenshot({type:'jpeg',quality:73,fullPage:true}));
 await page.locator('[data-nav-group="workbench"] summary').click();
 await emit('mobile-menu',await page.screenshot({type:'jpeg',quality:75}));
 await page.locator('[data-nav-group="workbench"] summary').click();
 await page.setViewportSize({width:320,height:844});
 await emit('narrow-mobile',await page.screenshot({type:'jpeg',quality:75}));
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
