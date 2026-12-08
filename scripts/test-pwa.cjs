'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..','dist');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('manifest and icons support standalone and maskable installation',()=>{
 const m=JSON.parse(read('manifest.webmanifest'));
 assert.equal(m.display,'standalone');assert.equal(m.start_url,'/');assert.equal(m.scope,'/');assert.equal(m.id,'/');
 for(const size of [180,192,512]){
  const icon=fs.readFileSync(path.join(root,'assets/pwa/icon-'+size+'.png'));
  assert.equal(icon.readUInt32BE(16),size);assert.equal(icon.readUInt32BE(20),size);
 }
 assert.ok(m.icons.some(i=>i.sizes==='512x512'&&i.purpose.includes('maskable')));
});
test('build produces versioned public precache only',()=>{
 const sw=read('sw.js'),html=read('index.html');
 assert.match(sw,/gearex-pwa-[0-9a-f]{20}/);assert.ok(!sw.includes('__PRECACHE_URLS__'));assert.ok(!sw.includes('__BUILD_VERSION__'));
 const list=JSON.parse(sw.match(/const PUBLIC=(\[[^\n]+\]);/)[1]);
 assert.ok(list.includes('/index.html'));assert.ok(list.includes('/assets/gearex-engine.js'));assert.ok(list.includes('/assets/gearex-features.js?v=3'));
 assert.ok(list.every(p=>p==='/index.html'||p==='/manifest.webmanifest'||p.startsWith('/assets/')));
 assert.ok(list.every(p=>fs.existsSync(path.join(root,p.split('?')[0]))));
 assert.ok(html.includes('content="production"'));assert.ok(html.includes('rel="manifest"'));
 assert.ok(!/plausible\.io|google-analytics\.com|googletagmanager\.com/.test(html));
 assert.ok(!list.some(p=>p.startsWith('/_vercel/')));
});
test('worker handles only exact public URLs and plain home navigations',()=>{
 const handlers={},self={location:{origin:'https://gearex.example'},addEventListener:(name,fn)=>handlers[name]=fn};
 vm.runInNewContext(read('sw.js'),{self,URL,Set,caches:{open:async()=>({match:async()=>({ok:true})})}});
 const intercepted=(url,method='GET',mode='cors',headers=[])=>{
  let handled=false;
  // respondWith catches the promise created by handler; no browser network is used.
  handlers.fetch({request:{url,method,mode,headers:new Map(headers)},respondWith:p=>{handled=true;p.catch(()=>{});}});
  return handled;
 };
 assert.equal(intercepted('https://gearex.example/assets/gearex-engine.js'),true);
 assert.equal(intercepted('https://gearex.example/', 'GET','navigate'),true);
 for(const u of ['https://other.example/assets/gearex-engine.js','https://gearex.example/api/private','https://gearex.example/?code=callback','https://gearex.example/assets/gearex-engine.js?other=1','https://gearex.example/unknown'])assert.equal(intercepted(u,'GET','navigate'),false);
 assert.equal(intercepted('https://gearex.example/index.html','POST','navigate'),false);
 assert.equal(intercepted('https://gearex.example/assets/gearex-engine.js','GET','cors',[['authorization','test']]),false);
});
