'use strict';
/* URL hygiene regression tests: preserve app navigation and auth callbacks. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
assert.ok(html.includes('<script data-gearex-url-cleanup src="assets/url-cleanup.js"></script>'),'URL cleanup must execute in the document head');
const script=new vm.Script(fs.readFileSync(path.join(__dirname,'..','assets/url-cleanup.js'),'utf8'),{filename:'gearex-url-cleanup'});

function visit(href){
  const calls=[];
  const state={accountSession:'keep',route:'preserve'};
  const window={
    location:{href},
    history:{state,replaceState(nextState,title,nextUrl){calls.push({state:nextState,title,url:nextUrl});}}
  };
  script.runInNewContext({URL,window});
  return calls;
}

test('remove assistant campaign parameters without altering the GearEx hash route',()=>{
  const result=visit('https://gearex.vercel.app/?utm_source=chatgpt.com&utm_medium=referral&utm_campaign=assistant#learn');
  assert.equal(result.length,1);
  assert.equal(result[0].url,'/#learn');
  assert.deepEqual(result[0].state,{accountSession:'keep',route:'preserve'});
});

test('keep OAuth callback parameters and route intact while cleaning only referral data',()=>{
  const result=visit('https://gearex.vercel.app/?code=abc%2B123&state=opaque-123&utm_source=ChatGPT.com&utm_medium=referral#dashboard');
  assert.equal(result.length,1);
  assert.equal(result[0].url,'/?code=abc%2B123&state=opaque-123#dashboard');
});

test('preserve GitHub Pages subpath and deep link',()=>{
  const result=visit('https://nittinchughani.github.io/gearex/?utm_source=chat.openai.com&utm_content=shared#lesson/c-hello');
  assert.equal(result.length,1);
  assert.equal(result[0].url,'/gearex/#lesson/c-hello');
});

test('clean an assistant referrer without discarding unrelated query values',()=>{
  const result=visit('https://gearex.vercel.app/?ref=chatgpt.com&keep=1#trace');
  assert.equal(result.length,1);
  assert.equal(result[0].url,'/?keep=1#trace');
});

test('do not erase other referrers or normal campaign tracking',()=>{
  const result=visit('https://gearex.vercel.app/?utm_source=github&utm_medium=social&keep=1#projects');
  assert.equal(result.length,0);
});

test('an assistant ref alongside unrelated marketing tags removes only that ref',()=>{
  const result=visit('https://gearex.vercel.app/?utm_source=github&ref=chatgpt.com&utm_medium=social#quiz');
  assert.equal(result.length,1);
  assert.equal(result[0].url,'/?utm_source=github&utm_medium=social#quiz');
});

test('normal hash navigation does not trigger a URL rewrite',()=>{
  assert.equal(visit('https://gearex.vercel.app/#home').length,0);
  assert.equal(visit('https://gearex.vercel.app/#trace').length,0);
});

test('regular third-party OAuth query parameters remain untouched',()=>{
  assert.equal(visit('https://gearex.vercel.app/?code=abc&state=xyz#error').length,0);
});
