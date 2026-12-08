/* Optional, cookieless Vercel Web Analytics: production page views only. */
(function(root){
'use strict';
const key='gearex-analytics-opt-out';
function privateUrl(value,origin){
 try{const u=new URL(value,origin);return u.origin!==origin||u.search!==''||!['/','/index.html'].includes(u.pathname)||/access_token|refresh_token|id_token|provider_token|(?:^|[&#])code=|error_description|token_hash/i.test(u.hash);}catch{return true;}
}
function filter(event,origin,disabled){
 if(disabled||!event||event.type!=='pageview'||privateUrl(event.url,origin))return null;
 // Deliberately aggregate all hash-based routes at the public homepage.
 return {type:'pageview',url:origin+'/'};
}
if(typeof module==='object'&&module.exports)module.exports={privateUrl,filter};
if(!root||!root.document)return;
const doc=root.document,origin=root.location.origin;
let disabled=true;
try{disabled=root.localStorage.getItem(key)==='1';}catch{}
const preference=doc.getElementById('gxAnalyticsOptOut');
if(preference){preference.checked=disabled;preference.addEventListener('change',()=>{
 disabled=preference.checked;
 try{root.localStorage.setItem(key,disabled?'1':'0');}catch{disabled=true;preference.checked=true;}
 if(!disabled)start();
});}
let loaded=false;
function start(){
 if(loaded||disabled||root.location.hostname!=='gearex.vercel.app'||root.location.protocol!=='https:'||!root.navigator.onLine||privateUrl(root.location.href,origin))return;
 loaded=true;
 root.va=root.va||function(){(root.vaq=root.vaq||[]).push(arguments);};
 root.va('beforeSend',event=>filter(event,origin,disabled||privateUrl(root.location.href,origin)));
 const script=doc.createElement('script');
 script.src='/_vercel/insights/script.js';
 script.defer=true;
 script.referrerPolicy='no-referrer';
 doc.head.appendChild(script);
}
start();
})(typeof window==='undefined'?null:window);
