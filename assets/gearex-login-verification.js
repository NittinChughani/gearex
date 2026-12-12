/* GearEx login-only Cloudflare Turnstile. Public sitekey, never the secret. */
(function(){
'use strict';
const SITEKEY='0x4AAAAAAGsCphUxCcCxg4Hk',ACTION='gearex-login';
let loader=null,widget=null,token='',generation=0,verifying=false,mounting=false;
const $=id=>document.getElementById(id);
function paint(message){
 const status=$('loginCaptchaStatus');if(status)status.textContent=message||'';
 for(const b of [$('authGoogle'),$('authEmailSubmit')])if(b)b.disabled=verifying||!token;
}
function sdk(){
 if(loader)return loader;
 if(typeof window.turnstile?.render==='function')return Promise.resolve(window.turnstile);
 const task=new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.async=true;
  const fail=()=>{clearTimeout(timer);s.remove();reject(Error('Security verification unavailable. Retry verification.'));};
  const timer=setTimeout(fail,15000);
  s.onload=()=>{clearTimeout(timer);typeof window.turnstile?.render==='function'?resolve(window.turnstile):fail();};s.onerror=fail;document.head.append(s);
 });
 loader=task;task.catch(()=>{if(loader===task)loader=null;});return task;
}
// Warm only the SDK, not a challenge/token. Desktop login intent and idle
// time share the same in-flight request. No polling or blocking page startup.
function prepare(){
 if(window.GearExAccounts?.getUser?.()||window.navigator?.onLine===false)return;
 return sdk().catch(()=>{}); // a failed speculative request is retriable on open
}
function prepareOnDesktop(){
 if(!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches)return;
 const connection=window.navigator?.connection;
 if(connection?.saveData||/^(slow-)?2g$/.test(connection?.effectiveType||''))return;
 for(const id of ['accountLaunch','accountSignIn']){
  const button=$(id);
  for(const event of ['pointerenter','focus','pointerdown'])button?.addEventListener(event,prepare,{passive:true});
 }
 const warm=()=>{if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(prepare,{timeout:1500});else setTimeout(prepare,0);};
 // DOM is already initialized here; do not wait for unrelated images or account APIs.
 warm();
}
function close(){
 generation++;mounting=false;token='';verifying=false;
 if(widget!==null){try{window.turnstile?.remove(widget);}catch{}widget=null;}
 paint('Complete security verification to sign in.');
}
async function mount(){
 if(mounting||widget!==null||!$('authDialog')?.open)return;
 mounting=true;const epoch=++generation;
 paint('Connecting to Cloudflare…');
 try{
  const api=await sdk();if(epoch!==generation||!$('authDialog')?.open)return;
  paint('Running security verification…');
  widget=api.render($('loginCaptcha'),{sitekey:SITEKEY,action:ACTION,theme:'auto',size:'flexible','response-field':false,
   callback:value=>{if(epoch===generation){token=typeof value==='string'?value:'';paint(token?'Security verification complete.':'Complete security verification.');}},
   'expired-callback':()=>{if(epoch===generation){token='';paint('Verification expired. Retry verification.');}},
   'timeout-callback':()=>{if(epoch===generation){token='';paint('Verification timed out. Retry verification.');}},
   'error-callback':()=>{if(epoch===generation){token='';paint('Verification unavailable. Retry verification.');}}
  });
 }catch(e){if(epoch===generation)paint(e.message||'Verification unavailable. Retry verification.');}
 finally{if(epoch===generation)mounting=false;}
}
function reset(){
 token='';verifying=false;
 paint('Complete security verification to sign in.');
 if(widget!==null){try{window.turnstile.reset(widget);}catch{close();void mount();}}
 else void mount();
}
async function verify(){
 if(verifying||!token)throw Error('Complete security verification before signing in.');
 const captcha=token,epoch=generation;token='';verifying=true;paint('Checking security verification…');
 try{
  const r=await fetch('/api/login-check',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({captcha}),credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(12000)});
  const result=await r.json();
  if(epoch!==generation||!$('authDialog')?.open)throw Error('Sign-in window closed.');
  if(!r.ok||result.ok!==true)throw Error(result.error||'Security verification failed.');
 }catch(e){if(epoch===generation)reset();throw e;}
}
function init(){
 $('authDialog')?.addEventListener('close',close);
 $('retryLoginCaptcha')?.addEventListener('click',()=>{if(!verifying){close();void mount();}});
 paint('Complete security verification to sign in.');
 prepareOnDesktop();
}
window.GearExLoginVerification=Object.freeze({mount,verify,reset});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
