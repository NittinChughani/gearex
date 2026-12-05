'use strict';
// Scan committed text in reachable Git history. Never print matched values.
const {execFileSync}=require('node:child_process');
const rules=[
 ['Supabase secret',/\bsb_secret_[A-Za-z0-9_-]{20,}\b/g],
 ['Google OAuth secret',/\bGOCSPX-[A-Za-z0-9_-]{20,}\b/g],
 ['GitHub token',/\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})\b/g],
 ['Private key',/-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----/g],
 ['AWS access key',/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g],
 ['Database URI credentials',/\bpostgres(?:ql)?:\/\/[^\s:'"<>]+:[^\s@'"<>]+@[^\s'"<>]+/gi],
 ['Private API key',/\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{32,}\b/g]
];
function scan(text){
 const hits=new Set();
 for(const [name,regex] of rules){
  regex.lastIndex=0;
  for(const m of text.matchAll(regex)){
   if(/YOUR_|EXAMPLE|REPLACE|PLACEHOLDER|<password>|\[password\]|:password@|:pass@|:db_password@|:your_password@/i.test(m[0]))continue;
   hits.add(name);
  }
 }
 for(const m of text.matchAll(/\beyJ[A-Za-z0-9_-]+\.([A-Za-z0-9_-]+)\.[A-Za-z0-9_-]+\b/g)){
  try{if(JSON.parse(Buffer.from(m[1],'base64url').toString()).role==='service_role')hits.add('Supabase service-role JWT');}catch{}
 }
 return [...hits];
}
if(require.main===module){
 const git=(args,options={})=>execFileSync('git',args,{maxBuffer:64*1024*1024,...options});
 const entries=git(['rev-list','--objects','--all'],{encoding:'utf8'}).trim().split('\n');
 const objects=entries.map(line=>line.split(' ')[0]).filter(id=>/^[a-f0-9]{40,64}$/.test(id));
 const meta=git(['cat-file','--batch-check'],{input:objects.join('\n')+'\n',encoding:'utf8'}).trim().split('\n');
 let scanned=0,findings=0,skipped=0;
 for(const line of meta){
  const [id,type,size]=line.split(' ');
  if(type!=='blob')continue;
  if(Number(size)>10*1024*1024){skipped++;continue;}
  const bytes=git(['cat-file','blob',id]);
  if(bytes.includes(0))continue;
  scanned++;
  const hits=scan(bytes.toString('utf8'));
  if(hits.length){findings++;console.error('Credential pattern in blob '+id.slice(0,12)+': '+hits.join(', '));}
 }
 console.log('Secret scan: '+scanned+' text blobs; '+skipped+' large blobs skipped; '+findings+' flagged blobs.');
 if(findings)process.exitCode=1;
}
module.exports={scan};
