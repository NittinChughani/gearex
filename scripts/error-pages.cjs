'use strict';
const {poster}=require('./gravity-poster.cjs');
// Error copy is fixed at build time; never reflect a URL or a request value in HTML.
const errors=Object.freeze({
 400:{label:'Bad request',heading:'Something got<br>mixed up.',description:'The request could not be understood. Start again from GearEx.'},
 401:{label:'Unauthorized',heading:'A little<br>out of reach.',description:'This area requires sign-in. Return to GearEx to continue with your account.'},
 403:{label:'Forbidden',heading:'Not quite<br>your path.',description:'You do not have permission to access this page. There is plenty more to explore.'},
 404:{label:'Not found',heading:'Things fall<br>apart.',description:"This page couldn't be found. But there's still something here to explore."},
 408:{label:'Request timeout',heading:'A moment<br>too long.',description:'The request took too long to complete. Try again when you are ready.',retry:true},
 429:{label:'Too many requests',heading:'Time to<br>slow down.',description:'There have been too many requests. Give it a moment before trying again.',retry:true},
 500:{label:'Internal server error',heading:'A small<br>setback.',description:'Something went wrong on our side. You can try again or return to GearEx.',retry:true},
 502:{label:'Bad gateway',heading:'Lost in<br>the middle.',description:'A service could not return a valid response. Try again in a little while.',retry:true},
 503:{label:'Service unavailable',heading:'On a short<br>break.',description:'The service is temporarily unavailable. Please try again later.',retry:true},
 504:{label:'Gateway timeout',heading:'Out of<br>time.',description:'A connected service took too long to respond. Please try again later.',retry:true}
});
function renderError(template,status){
 const copy=errors[status];
 if(!copy)throw new Error('Unsupported error status');
 const artwork=poster(status);
 const page=template.replace(/<svg class="gravity-poster"[\s\S]*?<\/svg>/,()=>artwork);
 if(Number(status)===404)return page;
 return page
  .replace('<title>404 — Page not found · GearEx</title>','<title>'+status+' — '+copy.label+' · GearEx</title>')
  .replace('data-error-code="404"','data-error-code="'+status+'"')
  .replace('HTTP 404 / NOT FOUND','HTTP '+status+' / '+copy.label.toUpperCase())
  .replace('Things fall<br>apart.',copy.heading)
  .replace("This page couldn't be found. But there's still something here to explore.",copy.description)
  .replace('OBJECT / 404','OBJECT / '+status)
  .replace('id="gravityRetry" hidden','id="gravityRetry"'+(copy.retry?'':' hidden'));
}
module.exports={errors,renderError};
