'use strict';
// Inline first-paint SVG generated from the interactive layout.
const {layout}=require('../assets/gravity.js');
function renderPoster(code,parts){
 const ax=-.23,ay=-.39,r=.43;
 const verts=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(v=>{
  const x=v[0]*r,y=v[1]*r,z=v[2]*r*.68,y1=y*Math.cos(ax)-z*Math.sin(ax),z1=y*Math.sin(ax)+z*Math.cos(ax);
  return [x*Math.cos(ay)+z1*Math.sin(ay),y1,-x*Math.sin(ay)+z1*Math.cos(ay)];
 });
 const faces=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[3,7,6,2],[0,4,7,3],[1,2,6,5]].map(f=>{
  const pts=f.map(i=>verts[i]),a=pts[0],b=pts[1],c=pts[2],u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);
  const nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];
  return {pts,nz,shine:Math.max(0,Math.min(1,(nx*(-.33)+ny*(-.5)+nz*.8)/(Math.hypot(nx,ny,nz)||1))),depth:pts.reduce((s,v)=>s+v[2],0)/4};
 }).filter(f=>f.nz>0).sort((a,b)=>a.depth-b.depth);
 const n=x=>String(Number(x.toFixed(4)));
 const tint=(value,seed)=>'rgb('+[185+seed*20,119+seed*15,76+seed*12].map((v,i)=>Math.round(Math.max(0,Math.min(255,v*value+(value>1?(value-1)*[24,32,42][i]:0))))).join(',')+')';
 let defs='',uses='';
 for(let k=0;k<4;k++){
  const seed=(k+.5)/4;let polys='';
  for(let i=0;i<faces.length;i++){
   const f=faces[i],id='gx-poster-g'+k+'-'+i,intensity=.51+f.shine*.91;
   defs+='<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="-.43" y1="-.43" x2=".43" y2=".43">'+[[0,1.22],[.23,1.06],[.57,.88],[.86,1],[1,.78]].map(([at,m])=>'<stop offset="'+at+'" stop-color="'+tint(intensity*m,seed)+'"/>').join('')+'</linearGradient>';
   polys+='<polygon points="'+f.pts.map(p=>n(p[0])+','+n(p[1])).join(' ')+'" fill="url(#'+id+')" stroke="#f0c19a" stroke-opacity="'+n(.12+f.shine*.45)+'" stroke-width=".022"/>';
  }
  defs+='<g id="gx-poster-cube'+k+'">'+polys+'</g>';
 }
 for(const p of parts)uses+='<use href="#gx-poster-cube'+Math.min(3,Math.floor(p.seed*4))+'" x="'+n(p.ox)+'" y="'+n(p.oy)+'"/>';
 return '<svg class="gravity-poster" viewBox="0 -1.2825 20.2 13.5" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false" data-poster-code="'+code+'"><defs>'+defs+'</defs>'+uses+'</svg>';
}
function poster(code){return renderPoster(String(code),layout(String(code),20.2,13.5));}
module.exports={poster};
