'use strict';
// Small dependency-free rasterizer for the existing GearEx exchange-gear emblem.
// A solid charcoal square with the emblem inside the maskable safe zone.
const zlib=require('node:zlib'),fs=require('node:fs'),path=require('node:path');
const gear=[[42,7],[54,7],[59,17],[70,20],[80,14],[89,23],[83,34],[87,45],[95,50],[92,62],[80,64],[72,74],[75,85],[64,92],[53,84],[41,84],[30,92],[19,85],[22,73],[14,63],[3,61],[1,49],[12,44],[16,33],[10,23],[20,14],[30,19],[40,16]];
const hex=[[48,23],[69,36],[69,59],[48,73],[27,60],[27,36]];
const mark=[[31,48],[42,37],[49,44],[41,52],[49,59],[64,43]];
function distance(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t);}
function near(x,y,points,r,closed){for(let i=0;i<points.length-(closed?0:1);i++)if(distance(x,y,points[i],points[(i+1)%points.length])<=r)return true;return false;}
function inside(x,y,points){let yes=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const a=points[i],b=points[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
function mix(a,b,t){return a.map((v,i)=>Math.round(v+(b[i]-v)*t));}
function sample(x,y){
 const bg=[27,28,31];if(x<0||x>96||y<0||y>96)return bg;
 const t=Math.max(0,Math.min(1,(x+y)/192)),copper=t<.52?mix([152,86,51],[183,117,74],t/.52):mix([183,117,74],[217,195,176],(t-.52)/.48);
 if(Math.hypot(x-64,y-43)<=4.5)return [222,167,129];
 if(Math.hypot(x-31,y-48)<=4)return [246,241,236];
 if(near(x,y,mark,3,false))return mix([246,241,236],[222,167,129],Math.max(0,Math.min(1,(x+96-y)/192)));
 if(near(x,y,hex,2.5,true)||near(x,y,gear,1.6,true))return copper;
 if(inside(x,y,gear))return [32,33,36];
 return bg;
}
function crc32(buf){let c=0xffffffff;for(const b of buf){c^=b;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
function chunk(type,data){const name=Buffer.from(type),length=Buffer.alloc(4),crc=Buffer.alloc(4);length.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(Buffer.concat([name,data])));return Buffer.concat([length,name,data,crc]);}
function png(size){
 const stride=1+size*3,raw=Buffer.alloc(size*stride),scale=size*.73/96,offset=(size-96*scale)/2;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  let c=[0,0,0];for(const dy of [.25,.75])for(const dx of [.25,.75]){const q=sample((x+dx-offset)/scale,(y+dy-offset)/scale);c=c.map((v,i)=>v+q[i]);}
  for(let i=0;i<3;i++)raw[y*stride+1+x*3+i]=Math.round(c[i]/4);
 }
 const header=Buffer.alloc(13);header.writeUInt32BE(size,0);header.writeUInt32BE(size,4);header[8]=8;header[9]=2;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]);
}
function buildIcons(out){const dir=path.join(out,'assets','pwa');fs.mkdirSync(dir,{recursive:true});for(const size of [180,192,512])fs.writeFileSync(path.join(dir,'icon-'+size+'.png'),png(size));}
module.exports={buildIcons};
