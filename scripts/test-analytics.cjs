'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const {privateUrl,filter}=require('../assets/gearex-analytics.js');
const origin='https://gearex.vercel.app';
test('only anonymous page views are accepted and routes are redacted',()=>{
 assert.deepEqual(filter({type:'pageview',url:origin+'/#learn'},origin,false),{type:'pageview',url:origin+'/'});
 for(const url of [origin+'/?email=test',origin+'/#access_token=example',origin+'/#refresh_token=example',origin+'/#code=example',origin+'/private', 'https://other.example/'])assert.equal(filter({type:'pageview',url},origin,false),null);
 assert.equal(filter({type:'event',url:origin},origin,false),null);
 assert.equal(filter({type:'pageview',url:origin},origin,true),null);
});
test('bootstrap is production-only and respects opt-out and offline mode',()=>{
 const source=fs.readFileSync(path.join(__dirname,'../assets/gearex-analytics.js'),'utf8');
 function run(url,preference,online=true){
  let scripts=[],listeners={},store=preference;
  const input={checked:false,addEventListener:(n,fn)=>listeners[n]=fn};
  const window={location:new URL(url),navigator:{onLine:online},localStorage:{getItem:()=>store,setItem:(k,v)=>{store=v;}},document:{getElementById:()=>input,createElement:()=>({}),head:{appendChild:s=>scripts.push(s)}}};
  vm.runInNewContext(source,{window,URL});
  return {window,scripts,input,listeners};
 }
 for(const url of ['http://localhost:8000/','https://preview.vercel.app/','https://gearex.vercel.app/?code=abc','https://gearex.vercel.app/#access_token=abc'])assert.equal(run(url,null).scripts.length,0);
 assert.equal(run(origin,'1').scripts.length,0);
 assert.equal(run(origin,null,false).scripts.length,0);
 const live=run(origin,null);assert.equal(live.scripts.length,1);assert.equal(live.scripts[0].src,'/_vercel/insights/script.js');
 const before=live.window.vaq[0][1];
 assert.equal(before({type:'pageview',url:origin}).url,origin+'/');
 live.input.checked=true;live.listeners.change();
 assert.equal(before({type:'pageview',url:origin}),null);
});
