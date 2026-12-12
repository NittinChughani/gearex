'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const Account=require('../assets/gearex-account-data.js');
const at=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');

test('guest progress is detected but an untouched new workspace is not',()=>{
 assert.equal(Account.hasLearning({}),false);
 assert.equal(Account.hasLearning({core:{completed:['c-variables']}}),true);
 assert.equal(Account.hasLearning({checks:{'c-variables':{best:4,attempts:1}}}),true);
 assert.equal(Account.hasLearning({core:{drafts:{'scratch:cpp':'int main(){}'}}}),true);
});
test('merge keeps all completed lessons, quizzes, challenges, projects and certificates',()=>{
 const remote={
  core:{completed:['c-intro'],passed:['ch-1'],projects:['proj-1'],quizAttempts:3,
   best:{percent:82,lang:'C'},drafts:{'scratch:c':'printf("hi");'}},
  checks:{'c-intro':{best:5,attempts:2,date:'2026-11-01'}},
  certificates:{c:{score:88,total:20,date:'2026-11-01'}},certificateName:'Alex'
 };
 const local={
  core:{completed:['cpp-intro'],passed:['ch-2'],projects:['proj-2'],quizAttempts:4,
   best:{percent:90,lang:'C++'},drafts:{'scratch:cpp':'int main(){}'}},
  checks:{'c-intro':{best:4,attempts:3,date:'2026-11-05'},
   'cpp-intro':{best:5,attempts:1,date:'2026-11-05'}},
  certificates:{c:{score:89,total:20,date:'2026-11-05'}}};
 const m=Account.merge(remote,local);
 assert.deepEqual(m.core.completed,['c-intro','cpp-intro']);
 assert.deepEqual(m.core.passed,['ch-1','ch-2']);
 assert.deepEqual(m.core.projects,['proj-1','proj-2']);
 assert.equal(m.core.best.percent,90);
 assert.equal(m.core.quizAttempts,4);
 assert.equal(m.checks['c-intro'].best,5);
 assert.equal(m.checks['c-intro'].attempts,3);
 assert.equal(m.certificates.c.score,89);
 assert.equal(m.certificateName,'Alex');
 assert.equal(m.core.drafts['scratch:c'],'printf("hi");');
 assert.equal(m.core.drafts['scratch:cpp'],'int main(){}');
});
test('different versions of a draft are kept, not silently overwritten',()=>{
 const m=Account.merge({core:{drafts:{'saved:cpp:hello':'REMOTE CODE'}}},
                       {core:{drafts:{'saved:cpp:hello':'LOCAL CODE'}}});
 assert.equal(m.core.drafts['saved:cpp:hello'],'LOCAL CODE');
 const backups=Object.keys(m.core.drafts).filter(k=>k.includes('::backup-'));
 assert.equal(backups.length,1);
 assert.equal(m.core.drafts[backups[0]],'REMOTE CODE');
 assert.deepEqual(Account.merge(m,m).core.drafts,m.core.drafts);
});
test('untrusted progress fields are normalized and oversized code is rejected from sync data',()=>{
 const a=Account.clean({core:{
  theme:'javascript:alert(1)',mode:'invalid',completed:['ok',true,'ok'],
  quizAttempts:-20,drafts:{'safe':'hello','bad':17,'long':'a'.repeat(100001)}},
  checks:{'item':{best:999,attempts:3}}});
 assert.equal(a.core.theme,'none');
 assert.equal(a.core.mode,'light');
 assert.deepEqual(a.core.completed,['ok','ok']);
 assert.equal(a.core.quizAttempts,0);
 assert.equal('bad' in a.core.drafts,false);
 assert.equal('long' in a.core.drafts,false);
 assert.equal(a.checks.item.best,5);
});
test('static frontend contains no Supabase secret keys',()=>{
 const config=at('assets/supabase-config.js');
 assert.match(config,/publishableKey:/);
 assert.match(config,/url:/);
 assert.doesNotMatch(config,/service_role\s*:/);
 assert.doesNotMatch(config,/sb_secret_[A-Za-z0-9]{12,}/);
});
test('profile, login, save-code and privacy view are present in markup',()=>{
 const html=at('index.html');
 for(const id of ['accountLaunch','profileAvatarButton','profileAvatarInput','profileName',
  'authDialog','authEmailForm','authGoogle','accountDelete','nextLesson','savedProgramsList',
  'saveCurrentProgram','privacy'])
   assert.match(html,new RegExp('id="'+id+'"'),id+' missing');
 assert.match(html,/gearex-account-data\.js/);
 assert.match(html,/gearex-accounts\.js/);
});


// Deterministic mocked transport: exercise the real browser account controller without
// real credentials, database writes, network calls or arbitrary sleep-based assertions.
const vm=require('node:vm');
const defer=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};};
const flush=async()=>{for(let i=0;i<4;i++)await new Promise(setImmediate);};
function controller({progress,profile,avatar,initialOwner='user:alpha'}={}){
 const initial=Account.clean({core:{completed:['alpha-lesson']}});
 const guest=Account.clean({core:{completed:['guest-lesson']}});
 const storage=new Map([
  ['gearex-active-progress-owner-v1',initialOwner],
  ['codelab-academy-complete-v2',JSON.stringify(initial.core)],
  ['gearex-lesson-checks-v1',JSON.stringify(initial.checks)],
  ['gearex-certificates-v2',JSON.stringify(initial.certificates)],
  ['gearex-guest-snapshot-v1',JSON.stringify(guest)]
 ]);
 const events=new Map(),timers=new Map(),calls=[],writes=[];
 let authChange,reloads=0,seq=0;
 const account={id:'alpha',email:'alpha@example.test'};
 const nodes=new Map(),controls=['cloudStatus','profileLoadStatus','photoLoadStatus','profileLoading','photoLoading','retryProfile','retryPhoto','retryProgress','profileName','saveProfile','profileAvatarButton','clearAvatar','welcomeName'];
 const document={readyState:'complete',getElementById:id=>{
  if(!controls.includes(id))return null;
  if(!nodes.has(id)){const handlers=new Map();nodes.set(id,{hidden:true,disabled:false,dataset:{},textContent:'',value:'',addEventListener:(name,fn)=>handlers.set(name,fn),click(){if(!this.disabled)handlers.get('click')?.();}});}
  return nodes.get(id);
 }};
 const location={hash:'',reload:()=>{reloads++;}};
 const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
 const sdk={
  auth:{onAuthStateChange:fn=>{authChange=fn;},getSession:async()=>({data:{session:{user:account}}})},
  from:table=>({
   select:()=>({eq:(_field,id)=>({maybeSingle:()=>{
    calls.push([table,id]);
    return table==='gearex_progress'?(progress?progress(id):Promise.resolve({data:{payload:initial}})):(profile?profile(id):Promise.resolve({data:{display_name:'Alpha',avatar_path:null}}));
   }})}),
   upsert:async row=>{writes.push({table,row});return {error:null};}
  }),
  storage:{from:()=>({createSignedUrl:p=>{calls.push(['avatar',p]);return avatar?avatar(p):Promise.resolve({data:{signedUrl:'https://example.test/photo'}});}})}
 };
 const window={GearExAccountData:Account,GearExSupabaseConfig:{url:'https://example.supabase.co',publishableKey:'sb_publishable_test'},supabase:{createClient:()=>sdk},
  addEventListener:(name,fn)=>events.set(name,fn),confirm:()=>false};
 vm.runInNewContext(at('assets/gearex-accounts.js'),{window,document,location,localStorage,Blob,
  setTimeout:(fn,ms)=>{const id=++seq;if(ms===0)queueMicrotask(fn);else timers.set(id,fn);return id;},
  clearTimeout:id=>timers.delete(id)});
 return {window,storage,calls,writes,initial,events,node:id=>document.getElementById(id),get reloads(){return reloads;},
  change:(event,user)=>authChange(event,user?{user}:null),
  runTimers:()=>{for(const [id,fn] of [...timers]){timers.delete(id);fn();}}};
}
test('progress and profile start together, and photo follows profile without waiting for progress',async()=>{
 const p=defer(),q=defer(),a=defer();
 const h=controller({progress:()=>p.promise,profile:()=>q.promise,avatar:()=>a.promise});
 await flush();
 assert.deepEqual(h.calls,[['gearex_progress','alpha'],['gearex_profiles','alpha']]);
 q.resolve({data:{display_name:'Alpha',avatar_path:'alpha/avatar.webp'}});
 await flush();
 assert.deepEqual(h.calls[2],['avatar','alpha/avatar.webp']);
 a.resolve({data:{signedUrl:'https://example.test/avatar'}});
 p.resolve({data:{payload:h.initial}});
 await flush();
 assert.equal(h.window.GearExAccounts.getUser()?.id,'alpha');
 assert.equal(h.reloads,0);
});
test('profile failure does not prevent learning progress from loading',async()=>{
 const h=controller({profile:async()=>({error:new Error('offline profile')})});
 await flush();
 assert.equal(h.window.GearExAccounts.getUser()?.id,'alpha');
 assert.equal(h.reloads,0);
 assert.equal(h.writes.length,0);
});
test('avatar failure preserves the loaded account and progress',async()=>{
 const h=controller({profile:async()=>({data:{display_name:'Alpha',avatar_path:'alpha/avatar.webp'}}),avatar:async()=>({error:new Error('photo unavailable')})});
 await flush();
 assert.equal(h.window.GearExAccounts.getUser()?.id,'alpha');
 assert.equal(h.reloads,0);
});
test('sign-out during parallel loading discards stale reads and restores guest workspace',async()=>{
 const p=defer(),q=defer();
 const h=controller({progress:()=>p.promise,profile:()=>q.promise});
 await flush();
 h.change('SIGNED_OUT');
 await flush();
 p.resolve({data:{payload:h.initial}});q.resolve({data:{display_name:'Alpha',avatar_path:'alpha/avatar.webp'}});
 await flush();
 assert.equal(h.window.GearExAccounts.getUser(),null);
 assert.equal(h.storage.get('gearex-active-progress-owner-v1'),'guest');
 assert.deepEqual(JSON.parse(h.storage.get('codelab-academy-complete-v2')).completed,['guest-lesson']);
 assert.equal(h.calls.some(c=>c[0]==='avatar'),false);
 assert.equal(h.writes.length,0);
});
test('sign-out invalidates a pending sync before its old response can trigger a write',async()=>{
 const p=defer();let n=0;
 const h=controller({progress:()=>++n===1?Promise.resolve({data:{payload:Account.clean({core:{completed:['alpha-lesson']}})}}):p.promise});
 await flush();
 assert.equal(h.window.GearExAccounts.getUser()?.id,'alpha');
 h.events.get('gearex:progresschange')();h.runTimers();
 await flush();
 assert.equal(n,2);
 h.change('SIGNED_OUT');
 await flush();
 p.resolve({data:{payload:h.initial}});
 await flush();
 assert.equal(h.writes.length,0);
 assert.equal(h.storage.get('gearex-active-progress-owner-v1'),'guest');
});
test('failed progress read never treats a previous account workspace as guest data',async()=>{
 const h=controller({progress:async()=>({error:new Error('offline')})});
 await flush();
 assert.equal(h.window.GearExAccounts.getUser(),null);
 assert.equal(h.storage.get('gearex-active-progress-owner-v1'),'guest');
 assert.deepEqual(JSON.parse(h.storage.get('codelab-academy-complete-v2')).completed,['guest-lesson']);
 assert.deepEqual(JSON.parse(h.storage.get('gearex-account-cache:alpha')).core.completed,['alpha-lesson']);
});

test('learning progress becomes available while profile metadata remains pending',async()=>{
 const profile=defer(),h=controller({profile:()=>profile.promise});
 await flush();
 assert.equal(h.window.GearExAccounts.getUser()?.id,'alpha');
 assert.equal(h.node('cloudStatus').dataset.state,'ready');
 assert.equal(h.node('profileLoading').hidden,false);
 assert.equal(h.node('saveProfile').disabled,true);
 assert.equal(h.reloads,0);
 profile.resolve({data:{display_name:'Personal name',avatar_path:null}});
 await flush();
 assert.equal(h.node('profileLoading').hidden,true);
 assert.equal(h.node('profileName').value,'Personal name');
 assert.equal(h.node('saveProfile').disabled,false);
 assert.equal(h.node('cloudStatus').dataset.state,'ready');
});
test('profile name and learning become ready before a slow avatar; only the photo is retried',async()=>{
 const avatar=defer();let attempts=0;
 const h=controller({profile:async()=>({data:{display_name:'Personal name',avatar_path:'alpha/avatar.webp'}}),avatar:()=>++attempts===1?avatar.promise:Promise.resolve({data:{signedUrl:'https://example.test/recovered'}})});
 await flush();
 assert.equal(h.window.GearExAccounts.getUser()?.id,'alpha');
 assert.equal(h.node('profileName').value,'Personal name');
 assert.equal(h.node('saveProfile').disabled,false);
 assert.equal(h.node('profileAvatarButton').disabled,true);
 assert.equal(h.node('photoLoading').hidden,false);
 avatar.resolve({error:Error('photo offline')});await flush();
 assert.equal(h.node('retryPhoto').hidden,false);
 assert.equal(h.node('cloudStatus').dataset.state,'ready');
 h.node('retryPhoto').click();await flush();
 assert.equal(h.node('retryPhoto').hidden,true);
 assert.equal(h.node('photoLoadStatus').dataset.state,'ready');
 assert.equal(h.calls.filter(c=>c[0]==='gearex_progress').length,1);
 assert.equal(h.calls.filter(c=>c[0]==='gearex_profiles').length,1);
 assert.equal(attempts,2);
});
test('profile failure supports targeted recovery without restarting progress',async()=>{
 let attempts=0;
 const h=controller({profile:async()=>++attempts===1?{error:Error('profile offline')}:{data:{display_name:'Recovered',avatar_path:null}}});
 await flush();
 assert.equal(h.node('retryProfile').hidden,false);
 assert.equal(h.node('saveProfile').disabled,true);
 h.node('retryProfile').click();await flush();
 assert.equal(h.node('profileName').value,'Recovered');
 assert.equal(h.node('retryProfile').hidden,true);
 assert.equal(h.node('saveProfile').disabled,false);
 assert.equal(h.calls.filter(c=>c[0]==='gearex_progress').length,1);
});
test('failed synchronization retains local progress and can be retried separately',async()=>{
 let attempts=0;
 const initial=Account.clean({core:{completed:['alpha-lesson']}});
 const h=controller({progress:async()=>++attempts===2?{error:Error('offline')}:{data:{payload:initial}}});
 await flush();h.events.get('gearex:progresschange')();h.runTimers();await flush();
 assert.equal(h.node('retryProgress').hidden,false);
 assert.equal(h.node('cloudStatus').dataset.state,'error');
 assert.equal(h.window.GearExAccounts.getUser()?.id,'alpha');
 h.node('retryProgress').click();await flush();
 assert.equal(h.node('retryProgress').hidden,true);
 assert.equal(h.node('cloudStatus').dataset.state,'ready');
 assert.equal(h.writes.length,1);
 assert.equal(h.calls.filter(c=>c[0]==='gearex_profiles').length,1);
});
test('sign-out after progress readiness invalidates the still-pending avatar',async()=>{
 const avatar=defer();
 const h=controller({profile:async()=>({data:{display_name:'Private account',avatar_path:'alpha/avatar.webp'}}),avatar:()=>avatar.promise});
 await flush();assert.equal(h.window.GearExAccounts.getUser()?.id,'alpha');
 h.change('SIGNED_OUT');await flush();
 avatar.resolve({data:{signedUrl:'https://example.test/stale'}});await flush();
 assert.equal(h.window.GearExAccounts.getUser(),null);
 assert.equal(h.node('photoLoading').hidden,true);
 assert.equal(h.node('retryPhoto').hidden,true);
 assert.equal(h.storage.get('gearex-active-progress-owner-v1'),'guest');
});

test('login verification rejects invalid origins, methods, payloads and missing server configuration',async()=>{
 const {verify}=require('../api/login-check.js');
 const req={method:'POST',headers:{origin:'https://gearex.vercel.app','content-type':'application/json'},body:{captcha:'test-token'}};
 const env={GEAREX_TURNSTILE_SECRET:'test-only'};
 const fetcher=()=>{throw Error('unexpected outbound request');};
 for(const [input,status] of [[{...req,method:'GET'},405],[{...req,headers:{...req.headers,origin:'https://other.vercel.app'}},403],[{...req,body:{captcha:''}},400],[{...req,body:{captcha:'x'.repeat(2049)}},400],[{...req,body:{captcha:'token',password:'not allowed'}},400]]){
  assert.equal((await verify(input,{env,fetcher})).status,status);
 }
 assert.equal((await verify(req,{env:{},fetcher})).status,503);
});
test('login gate validates server-side action, hostname, success and single-use token response',async()=>{
 const {verify}=require('../api/login-check.js');
 const req={method:'POST',headers:{origin:'https://gearex.vercel.app','content-type':'application/json'},body:{captcha:'test-token'}};
 const env={GEAREX_TURNSTILE_SECRET:'test-only'};
 let calls=0;
 const result=await verify(req,{env,fetcher:async(url,opts)=>{
  calls++;assert.equal(url,'https://challenges.cloudflare.com/turnstile/v0/siteverify');
  assert.equal(opts.method,'POST');assert.deepEqual(JSON.parse(opts.body),{secret:'test-only',response:'test-token'});
  return {ok:true,json:async()=>({success:true,action:'gearex-login',hostname:'gearex.vercel.app',secret:'must-not-return'})};
 }});
 assert.deepEqual(result,{status:200,body:{ok:true}});assert.equal(calls,1);
 for(const response of [{success:false,'error-codes':['timeout-or-duplicate']},{success:true,action:'other',hostname:'gearex.vercel.app'},{success:true,action:'gearex-login',hostname:'other.vercel.app'}]){
  const denied=await verify(req,{env,fetcher:async()=>({ok:true,json:async()=>response})});assert.equal(denied.status,403);
 }
 assert.equal((await verify(req,{env,fetcher:async()=>{throw Error('network');}})).status,503);
});
test('login verification lifecycle requires a fresh challenge and clears closed dialog requests',async()=>{
 const nodes=new Map(),make=id=>{const listeners={};return {id,open:true,disabled:false,textContent:'',addEventListener:(n,fn)=>listeners[n]=fn,fire:n=>listeners[n]?.()};};
 for(const id of ['authDialog','authGoogle','authEmailSubmit','loginCaptcha','loginCaptchaStatus','retryLoginCaptcha'])nodes.set(id,make(id));
 let callbacks,requests=0,removed=0;const gate=defer();
 const window={turnstile:{render:(_host,opts)=>{callbacks=opts;return 'widget';},reset:()=>{},remove:()=>removed++}};
 vm.runInNewContext(at('assets/gearex-login-verification.js'),{window,document:{readyState:'complete',getElementById:id=>nodes.get(id)},AbortSignal,fetch:async(_url,opts)=>{requests++;assert.equal(JSON.parse(opts.body).captcha,'fresh');return gate.promise;}});
 const v=window.GearExLoginVerification;
 await v.mount();assert.equal(nodes.get('authGoogle').disabled,true);
 await assert.rejects(v.verify(),/Complete security verification/);assert.equal(requests,0);
 callbacks.callback('fresh');assert.equal(nodes.get('authGoogle').disabled,false);
 const attempt=v.verify();assert.equal(nodes.get('authGoogle').disabled,true);assert.equal(requests,1);
 nodes.get('authDialog').open=false;nodes.get('authDialog').fire('close');gate.resolve({ok:true,json:async()=>({ok:true})});
 await assert.rejects(attempt,/closed/);assert.equal(removed,1);
 callbacks.callback('stale');assert.equal(nodes.get('authGoogle').disabled,true);
});
test('both login methods await the server gate before starting Supabase authentication',()=>{
 const source=at('assets/gearex-accounts.js'),html=at('index.html'),csp=JSON.parse(at('vercel.json')).headers[0].headers.find(h=>h.key==='Content-Security-Policy').value;
 for(const method of ['signInWithOtp','signInWithOAuth']){
  const i=source.indexOf('client.auth.'+method);assert.ok(i>0);
  assert.ok(source.slice(i-250,i).includes('await window.GearExLoginVerification.verify()'));
 }
 assert.match(html,/id="loginCaptcha"/);assert.match(html,/id="authGoogle" disabled/);assert.match(html,/id="authEmailSubmit"[^>]*disabled/);
 assert.match(csp,/frame-src https:\/\/challenges.cloudflare.com/);
});

function warmupHarness({desktop=true,saveData=false,online=true,user=null}={}){
 const nodes=new Map(),scripts=[],idle=[];
 const make=()=>{const events=new Map();return {open:false,disabled:false,textContent:'',addEventListener:(name,fn)=>events.set(name,fn),fire:name=>events.get(name)?.()};};
 for(const id of ['authDialog','authGoogle','authEmailSubmit','loginCaptcha','loginCaptchaStatus','retryLoginCaptcha','accountLaunch','accountSignIn'])nodes.set(id,make());
 let renders=0,verifies=0,callbacks;
 const api={render:(_host,opts)=>{renders++;callbacks=opts;return 'widget';},remove(){},reset(){}};
 const window={navigator:{onLine:online,connection:{saveData}},matchMedia:()=>({matches:desktop}),requestIdleCallback:fn=>idle.push(fn),GearExAccounts:{getUser:()=>user}};
 const document={readyState:'complete',getElementById:id=>nodes.get(id),createElement:()=>({remove(){this.removed=true;}}),head:{append:script=>scripts.push(script)}};
 vm.runInNewContext(at('assets/gearex-login-verification.js'),{window,document,AbortSignal,setTimeout:()=>1,clearTimeout(){},fetch:async()=>{verifies++;return {ok:true,json:async()=>({ok:true})};}});
 return {window,nodes,scripts,idle,complete(){window.turnstile=api;scripts.at(-1).onload();},get renders(){return renders;},get verifies(){return verifies;},get callbacks(){return callbacks;}};
}
test('desktop idle and login intent warm one SDK request without rendering or solving before opening',async()=>{
 const h=warmupHarness();assert.equal(h.idle.length,1);assert.equal(h.scripts.length,0);
 h.nodes.get('accountLaunch').fire('pointerenter');
 h.idle[0]();h.nodes.get('accountSignIn').fire('focus');
 assert.equal(h.scripts.length,1);assert.equal(h.renders,0);assert.equal(h.verifies,0);
 h.nodes.get('authDialog').open=true;
 const mount=h.window.GearExLoginVerification.mount();assert.equal(h.scripts.length,1);
 h.complete();await mount;
 assert.equal(h.renders,1);assert.equal(h.nodes.get('authGoogle').disabled,true);
 h.callbacks.callback('fresh-token');assert.equal(h.nodes.get('authGoogle').disabled,false);
 await h.window.GearExLoginVerification.verify();assert.equal(h.verifies,1);
});
test('mobile and data-saving connections preserve login-only SDK loading',async()=>{
 for(const options of [{desktop:false},{saveData:true}]){
  const h=warmupHarness(options);
  assert.equal(h.idle.length,0);h.nodes.get('accountLaunch').fire('pointerenter');assert.equal(h.scripts.length,0);
  h.nodes.get('authDialog').open=true;const mount=h.window.GearExLoginVerification.mount();
  assert.equal(h.scripts.length,1);h.complete();await mount;assert.equal(h.renders,1);
 }
});
test('a failed speculative load is retried on opening the login dialog',async()=>{
 const h=warmupHarness();h.idle[0]();h.scripts[0].onerror();await flush();
 assert.equal(h.scripts[0].removed,true);
 h.nodes.get('authDialog').open=true;const mount=h.window.GearExLoginVerification.mount();
 assert.equal(h.scripts.length,2);h.complete();await mount;assert.equal(h.renders,1);
});
test('signed-in and offline desktop visitors skip speculative SDK loading',()=>{
 for(const options of [{user:{id:'alpha'}},{online:false}]){
  const h=warmupHarness(options);h.idle[0]();assert.equal(h.scripts.length,0);
 }
});
