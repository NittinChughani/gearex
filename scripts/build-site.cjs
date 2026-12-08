'use strict';
// Deploy only runtime files, never the repository root.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),out=path.join(root,'dist');
const assetType=/\.(?:js|css|svg|png|jpe?g|gif|webp|ico|woff2?|ttf|otf|avif)$/i;
function copyAssets(from,to){
 fs.mkdirSync(to,{recursive:true});
 for(const item of fs.readdirSync(from,{withFileTypes:true})){
  if(item.name.startsWith('.')||item.isSymbolicLink())continue;
  const a=path.join(from,item.name),b=path.join(to,item.name);
  if(item.isDirectory())copyAssets(a,b);
  else if(item.isFile()&&assetType.test(item.name))fs.copyFileSync(a,b);
 }
}
fs.rmSync(out,{recursive:true,force:true});
fs.mkdirSync(out,{recursive:true});
for(const name of ['index.html','robots.txt','sitemap.xml'])fs.copyFileSync(path.join(root,name),path.join(out,name));
copyAssets(path.join(root,'assets'),path.join(out,'assets'));
const {errors,renderError}=require('./error-pages.cjs');
const errorTemplate=fs.readFileSync(path.join(root,'404.html'),'utf8');
for(const status of Object.keys(errors))fs.writeFileSync(path.join(out,status+'.html'),renderError(errorTemplate,status));
require('./build-pwa.cjs').buildPwa(root,out);
console.log('Runtime-only GearEx build ready.');
