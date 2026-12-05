'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {scan}=require('./scan-secrets.cjs');
const root=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
test('production policy blocks inline JS, framing and objects',()=>{
 const config=JSON.parse(read('vercel.json'));
 assert.equal(config.outputDirectory,'dist');
 const headers=Object.fromEntries(config.headers[0].headers.map(h=>[h.key,h.value]));
 const csp=headers['Content-Security-Policy'];
 assert.match(csp,/script-src 'self'/);
 assert.ok(!/script-src[^;]*unsafe-inline|script-src[^;]*unsafe-eval/.test(csp));
 assert.match(csp,/frame-ancestors 'none'/);
 assert.match(csp,/object-src 'none'/);
 assert.equal(headers['X-Frame-Options'],'DENY');
 assert.equal(headers['X-Content-Type-Options'],'nosniff');
 assert.ok(headers['Permissions-Policy']&&headers['Referrer-Policy']);
 for(const m of read('index.html').matchAll(/<script\b([^>]*)>/g))assert.match(m[1],/\bsrc=/);
 assert.ok(!/\son[a-z]+\s*=/i.test(read('index.html')));
});
test('secret scan distinguishes private credentials from browser-public keys',()=>{
 assert.deepEqual(scan('sb_'+'secret_'+'x'.repeat(32)),['Supabase secret']);
 assert.deepEqual(scan('sb_publishable_'+'x'.repeat(32)),[]);
 const jwt='eyJhbGciOiJIUzI1NiJ9.'+Buffer.from(JSON.stringify({role:'service_role'})).toString('base64url')+'.'+'x'.repeat(32);
 assert.deepEqual(scan(jwt),['Supabase service-role JWT']);
});
test('deployment excludes development files and includes referenced runtime assets',()=>{
 for(const name of ['supabase','docs','scripts','.github','.env','.git','README.md'])assert.ok(!fs.existsSync(path.join(root,'dist',name)),name);
 for(const m of read('dist/index.html').matchAll(/(?:src|href)="(assets\/[^"?#]+)(?:[?#][^"]*)?"/g))assert.ok(fs.existsSync(path.join(root,'dist',m[1])),m[1]);
});
