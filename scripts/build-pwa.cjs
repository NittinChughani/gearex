'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {buildIcons}=require('./pwa-icons.cjs');
function buildPwa(root,out){
 buildIcons(out);
 fs.copyFileSync(path.join(root,'manifest.webmanifest'),path.join(out,'manifest.webmanifest'));
 const htmlPath=path.join(out,'index.html');
 let html=fs.readFileSync(htmlPath,'utf8');
 html=html.replace('<meta name="gearex-pwa-build" content="development">','<meta name="gearex-pwa-build" content="production">');
 fs.writeFileSync(htmlPath,html);
 const urls=new Set(['/index.html','/manifest.webmanifest','/assets/pwa/icon-180.png','/assets/pwa/icon-192.png','/assets/pwa/icon-512.png']);
 const origin='https://gearex.invalid';
 function add(raw,base='/index.html'){
  let url;try{url=new URL(raw,new URL(base,origin));}catch{return;}
  if(url.origin!==origin||!url.pathname.startsWith('/assets/')||url.hash)return;
  if(!/\.(js|css|svg|png|jpe?g|gif|webp|ico|woff2?|ttf|otf|avif)$/i.test(url.pathname))return;
  const key=url.pathname+url.search;if(urls.has(key))return;
  const file=path.join(out,url.pathname.slice(1));if(!fs.existsSync(file)||!fs.statSync(file).isFile())throw Error('Missing PWA asset: '+key);
  urls.add(key);
  if(url.pathname.endsWith('.css')){
   const css=fs.readFileSync(file,'utf8');
   for(const m of css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g))add(m[1].trim(),key);
  }
 }
 for(const m of html.matchAll(/(?:src|href)="([^"]+)"/g))add(m[1]);
 // Error views and docs are deliberately not cached. Assets are exact paths including version queries.
 const list=[...urls].sort(),hash=crypto.createHash('sha256');
 const template=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 hash.update(template);
 for(const key of list){hash.update(key);hash.update(fs.readFileSync(path.join(out,new URL(key,origin).pathname.slice(1))));}
 const version=hash.digest('hex').slice(0,20);
 fs.writeFileSync(path.join(out,'sw.js'),template.replace('__BUILD_VERSION__',version).replace('__PRECACHE_URLS__',JSON.stringify(list)));
 console.log('PWA precache: '+list.length+' public assets; version '+version);
}
module.exports={buildPwa};
