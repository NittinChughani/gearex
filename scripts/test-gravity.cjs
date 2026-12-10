'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {layout,release,step}=require('../assets/gravity.js');
const {errors,renderError}=require('./error-pages.cjs');
const root=path.resolve(__dirname,'..'),template=fs.readFileSync(path.join(root,'404.html'),'utf8');
test('every supported error gets correctly labelled, noindex static content and same-origin assets',()=>{
 for(const code of Object.keys(errors)){
  const html=renderError(template,code);
  assert.match(html,new RegExp('data-error-code="'+code+'"'));
  assert.ok(html.includes('<title>'+code+' | '+(code==='404'?'Page not found':errors[code].label)+' · GearEx</title>'),'Generated browser title must match error status');
  assert.ok(html.includes('HTTP '+code+' / '+errors[code].label.toUpperCase()));
  assert.ok(html.includes('OBJECT / '+code));
  assert.ok(html.includes('data-poster-code="'+code+'"'));
  assert.equal((html.match(/<use href="#gx-poster-cube/g)||[]).length,layout(code,20.2,13.5).length);
  assert.ok(!html.includes('aria-hidden="true">'+code+'</div>'));
  assert.ok(html.includes('name="robots" content="noindex, nofollow"'));
  assert.ok(html.includes('href="/"'));
  for(const m of html.matchAll(/<script\b([^>]*)>/g))assert.match(m[1],/\bsrc="\/assets\//);
  assert.ok(!/\son[a-z]+\s*=/i.test(html));
  assert.equal(fs.readFileSync(path.join(root,'dist',code+'.html'),'utf8'),html);
 }
 assert.throws(()=>renderError(template,'999'),/Unsupported/);
 assert.equal(renderError(template,'404'),template,'checked-in fallback must match the generated poster');
});
test('each sculpture fits desktop and mobile, stays within the simulation bounds',()=>{
 for(const [w,h] of [[900,540],[340,300],[260,255]]){
  for(const code of Object.keys(errors)){
   const parts=layout(code,w,h);
   assert.ok(parts.length>30&&parts.length<110);
   for(const p of parts){assert.ok(p.x>p.r&&p.x<w-p.r&&p.y>p.r&&p.y<h*.83-p.r);}
   release(parts,w,h,false);
   for(let i=0;i<240;i++)step(parts,w,h,1/60,null);
   for(const p of parts){assert.ok([p.x,p.y,p.vx,p.vy,p.rx,p.ry,p.rz].every(Number.isFinite));assert.ok(p.x>=p.r&&p.x<=w-p.r);assert.ok(p.y>=p.r&&p.y<=h*.83-p.r);}
   assert.ok(parts.some(p=>Math.abs(p.y-p.oy)>10));
  }
 }
});
test('reduced motion releases the sculpture without throwing pieces',()=>{
 const parts=layout('404',360,300);release(parts,360,300,true);
 assert.ok(parts.every(p=>p.vx===0&&p.vy===0&&p.spin===0));
 assert.ok(parts.some(p=>p.x!==p.ox||p.y!==p.oy));
});
