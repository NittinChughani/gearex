'use strict';
// Server-only Turnstile validation. Never return Cloudflare's raw response or secret.
const PRODUCTION='gearex.vercel.app';
function allowedHosts(env){
 return new Set([PRODUCTION,env.VERCEL_URL,env.VERCEL_BRANCH_URL].filter(x=>typeof x==='string'&&/^[a-z0-9-]+\.vercel\.app$/.test(x)));
}
async function verify(req,{env=process.env,fetcher=fetch}={}){
 if(req.method!=='POST')return {status:405,body:{error:'Method not allowed.'}};
 const hosts=allowedHosts(env);
 let origin;try{origin=new URL(req.headers.origin||'');}catch{return {status:403,body:{error:'Invalid request origin.'}};}
 if(origin.protocol!=='https:'||origin.origin!==req.headers.origin||!hosts.has(origin.hostname)||origin.port)return {status:403,body:{error:'Invalid request origin.'}};
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return {status:415,body:{error:'JSON required.'}};
 let body=req.body;
 if(typeof body==='string'){if(body.length>4096)return {status:400,body:{error:'Invalid verification request.'}};try{body=JSON.parse(body);}catch{return {status:400,body:{error:'Invalid verification request.'}};}}
 if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).some(k=>k!=='captcha')||typeof body.captcha!=='string'||!body.captcha.trim()||body.captcha.length>2048)return {status:400,body:{error:'Complete security verification first.'}};
 if(!env.GEAREX_TURNSTILE_SECRET)return {status:503,body:{error:'Security verification is temporarily unavailable.'}};
 try{
  const r=await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({secret:env.GEAREX_TURNSTILE_SECRET,response:body.captcha}),signal:AbortSignal.timeout(8000)});
  if(!r.ok)return {status:503,body:{error:'Security verification is temporarily unavailable.'}};
  const result=await r.json();
  if(result.success!==true||result.action!=='gearex-login'||result.hostname!==origin.hostname)return {status:403,body:{error:'Verification failed or expired. Please try again.'}};
  return {status:200,body:{ok:true}};
 }catch{return {status:503,body:{error:'Security verification is temporarily unavailable.'}};}
}
async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='POST')res.setHeader('Allow','POST');
 const {status,body}=await verify(req);res.status(status).json(body);
}
module.exports=handler;
module.exports.verify=verify;
