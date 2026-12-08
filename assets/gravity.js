/* Gravity — independent, dependency-free error-page artwork.
   Projected 3D copper cuboids with bounded two-dimensional collision physics.
   No account session, network request, external libraries, or executable user input. */
(function(root){
'use strict';
const GLYPHS={
 0:['01110','11011','11011','11011','11011','11011','01110'],
 1:['00100','01100','00100','00100','00100','00100','01110'],
 2:['01110','10001','00001','00010','00100','01000','11111'],
 3:['11110','00001','00001','01110','00001','00001','11110'],
 4:['10010','10010','10010','11111','00010','00010','00010'],
 5:['11111','10000','10000','11110','00001','00001','11110'],
 6:['01110','10000','10000','11110','10001','10001','01110'],
 7:['11111','00001','00010','00100','01000','01000','01000'],
 8:['01110','10001','10001','01110','10001','10001','01110'],
 9:['01110','10001','10001','01111','00001','00001','01110']
};
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
function layout(code,w,h){
 const u=Math.min(w/20.2,h/13.5),total=17*u,x0=(w-total)/2+u/2,y0=h*.405-3*u;
 const parts=[];
 [...code].forEach((n,k)=>GLYPHS[n].forEach((row,y)=>[...row].forEach((bit,x)=>{
  if(bit!=='1')return;
  const ox=x0+(k*6+x)*u,oy=y0+y*u;
  const seed=(parts.length*71+37)%101/101;
  parts.push({x:ox,y:oy,ox,oy,r:u*.43,vx:0,vy:0,rx:-.23,ry:-.39,rz:0,spin:0,seed});
 })));
 return parts;
}
function release(parts,w,h,reduced){
 for(const p of parts){
  const s=p.seed-.5;
  p.vx=s*180+(p.x-w/2)*.32;p.vy=-35-p.seed*120;p.spin=s*3.8;
  if(reduced){p.x=clamp(p.ox+s*w*.31,p.r*1.5,w-p.r*1.5);p.y=h*.78-p.r*(1+(Math.floor(p.seed*7)%3)*1.8);p.vx=p.vy=p.spin=0;p.rz=s*.75;}
 }
}
function step(parts,w,h,dt,held){
 const floor=h*.83;
 for(const p of parts){
  if(p===held)continue;
  p.vy+=720*dt;p.vx*=Math.pow(.99,dt*60);p.x+=p.vx*dt;p.y+=p.vy*dt;
  p.rz+=p.spin*dt;p.rx+=p.spin*.55*dt;p.ry+=p.spin*.72*dt;
  const pad=p.r*1.14;
  if(p.y>floor-pad){p.y=floor-pad;p.vy=-Math.abs(p.vy)*.31;p.vx*=.82;p.spin*=.75;if(Math.abs(p.vy)<18)p.vy=0;}
  if(p.x<pad||p.x>w-pad){p.x=clamp(p.x,pad,w-pad);p.vx*=-.45;p.spin*=-.65;}
  if(p.y<pad){p.y=pad;p.vy=Math.abs(p.vy)*.5;}
 }
 // Fixed-count small scene; bounded collision resolution and no unbounded allocations.
 for(let iter=0;iter<3;iter++)for(let a=0;a<parts.length;a++)for(let b=a+1;b<parts.length;b++){
  const p=parts[a],q=parts[b],dx=q.x-p.x,dy=q.y-p.y,d2=dx*dx+dy*dy,limit=(p.r+q.r)*1.11;
  if(d2>=limit*limit)continue;
  const d=Math.sqrt(d2),nx=d>.01?dx/d:1,ny=d>.01?dy/d:0,overlap=limit-d;
  const pm=p===held?0:1,qm=q===held?0:1,weight=pm+qm;if(!weight)continue;
  const push=overlap/weight;
  p.x-=nx*push*pm;p.y-=ny*push*pm;q.x+=nx*push*qm;q.y+=ny*push*qm;
  const relative=(q.vx-p.vx)*nx+(q.vy-p.vy)*ny;
  if(relative<0){const impulse=-relative*.62/weight;p.vx-=nx*impulse*pm;p.vy-=ny*impulse*pm;q.vx+=nx*impulse*qm;q.vy+=ny*impulse*qm;}
 }
 for(const p of parts){const pad=p.r*1.14;p.x=clamp(p.x,pad,w-pad);p.y=clamp(p.y,pad,floor-pad);}
}
const api={layout,release,step};
if(typeof module==='object'&&module.exports)module.exports=api;
if(!root||!root.document)return;
const doc=root.document,stage=doc.getElementById('gravityStage'),canvas=doc.getElementById('gravityCanvas');
const controls=doc.getElementById('gravityControls'),hint=doc.getElementById('gravityHint'),releaseButton=doc.getElementById('gravityRelease'),resetButton=doc.getElementById('gravityReset'),themeButton=doc.getElementById('gravityTheme'),retry=doc.getElementById('gravityRetry');
const code=/^(400|401|403|404|408|429|500|502|503|504)$/.test(doc.body.dataset.errorCode)?doc.body.dataset.errorCode:'404';
let redrawTheme=()=>{};
if(themeButton){
 function syncTheme(){themeButton.setAttribute('aria-label',doc.documentElement.dataset.mode==='light'?'Switch to dark mode':'Switch to light mode');}
 syncTheme();themeButton.addEventListener('click',()=>{doc.documentElement.dataset.gravityThemeAnimated='true';doc.documentElement.dataset.mode=doc.documentElement.dataset.mode==='light'?'dark':'light';syncTheme();redrawTheme();});
}
if(retry)retry.addEventListener('click',()=>root.location.reload());
let ctx;
try{ctx=canvas.getContext('2d',{alpha:true});}catch{}
if(!ctx)return;
const media=root.matchMedia('(prefers-reduced-motion: reduce)');
let w=0,h=0,parts=[],mode='assembled',held=null,pointer=null,raf=0,last=0,rebuild=0,visible=true,lightX=0,lightY=0,desiredX=0,desiredY=0,themeUntil=0,themeMix=doc.documentElement.dataset.mode==='light'?1:0;
redrawTheme=()=>{themeUntil=performance.now()+(media.matches?0:470);if(media.matches)draw();else wake();};
function themeBlend(dark,light){return 'rgba('+dark.map((v,i)=>i===3?(v+(light[i]-v)*themeMix).toFixed(3):Math.round(v+(light[i]-v)*themeMix)).join(',')+')';}
// Vertices transformed in actual 3D, then projected orthographically.
const vertices=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
const faces=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[3,7,6,2],[0,4,7,3],[1,2,6,5]];
function project(v,ax,ay,az,r){
 const x=v[0]*r,y=v[1]*r,z=v[2]*r*.68;
 const c=Math.cos(ax),s=Math.sin(ax),y1=y*c-z*s,z1=y*s+z*c;
 const c2=Math.cos(ay),s2=Math.sin(ay),x2=x*c2+z1*s2,z2=-x*s2+z1*c2;
 const c3=Math.cos(az),s3=Math.sin(az);
 return [x2*c3-y1*s3,x2*s3+y1*c3,z2];
}
function rgb(c){return 'rgb('+c.map(v=>Math.round(clamp(v,0,255))).join(',')+')';}
function tint(value,seed){
 const base=[185+seed*20,119+seed*15,76+seed*12];
 return rgb(base.map((v,i)=>v*value+(value>1?(value-1)*[24,32,42][i]:0)));
}
function drawCube(p,t){
 const idle=mode==='assembled'&&!media.matches;
 const ax=p.rx+(idle?lightY*.08:0),ay=p.ry+(idle?lightX*.10:0),az=p.rz;
 const y=p.y+(idle&&t>0?Math.sin(t*.0018+p.seed*2.4)*1.8:0);
 const vs=vertices.map(v=>project(v,ax,ay,az,p.r));
 const polys=faces.map(f=>{
  const pts=f.map(i=>vs[i]),a=pts[0],b=pts[1],c=pts[2],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,mag=Math.hypot(nx,ny,nz)||1;
  return {pts,nz,depth:pts.reduce((s,v)=>s+v[2],0)/4,shine:clamp((nx*(-.33+lightX*.21)+ny*(-.5+lightY*.16)+nz*.8)/mag,0,1)};
 }).filter(f=>f.nz>0).sort((a,b)=>a.depth-b.depth);
 ctx.save();ctx.translate(p.x,y);
 for(const f of polys){
  const pts=f.pts;ctx.beginPath();pts.forEach((v,i)=>i?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1]));ctx.closePath();
  const intensity=.51+f.shine*.91;
  const g=ctx.createLinearGradient(-p.r,-p.r,p.r,p.r);g.addColorStop(0,tint(intensity*1.22,p.seed));g.addColorStop(.23,tint(intensity*1.06,p.seed));g.addColorStop(.57,tint(intensity*.88,p.seed));g.addColorStop(.86,tint(intensity,p.seed));g.addColorStop(1,tint(intensity*.78,p.seed));ctx.fillStyle=g;ctx.fill();
  ctx.save();ctx.clip();ctx.strokeStyle='rgba(255,230,201,.055)';ctx.lineWidth=.55;for(let q=-p.r*1.6;q<p.r*1.6;q+=2.2){ctx.beginPath();ctx.moveTo(-p.r*2,q);ctx.lineTo(p.r*2,q+p.r*.18);ctx.stroke();}ctx.restore();
  ctx.strokeStyle='rgba(240,193,154,'+(.12+f.shine*.45)+')';ctx.lineWidth=.65;ctx.stroke();
 }
 ctx.restore();
}
function draw(t=0){
 if(!ctx||!w||!h)return;
 ctx.clearRect(0,0,w,h);
 const mix=Number.parseFloat(root.getComputedStyle(doc.documentElement).getPropertyValue('--gravity-light'));
 themeMix=Number.isFinite(mix)?clamp(mix,0,1):doc.documentElement.dataset.mode==='light'?1:0;
 const floor=h*.83;
 ctx.save();ctx.strokeStyle=themeBlend([193,150,115,.10],[119,91,66,.14]);ctx.lineWidth=.7;
 for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(w/2,h*.48,w*(.26+i*.061),h*(.24+i*.042),-.15,0,Math.PI*2);ctx.stroke();}
 for(let i=0;i<13;i++){const x=w*(.11+i*.065);ctx.beginPath();ctx.moveTo(x,floor);ctx.lineTo(x+((i-6)*w*.016),floor+h*.083);ctx.stroke();}
 for(let i=0;i<4;i++){const y=floor+i*h*.025;ctx.beginPath();ctx.moveTo(w*.11-i*w*.026,y);ctx.lineTo(w*.89+i*w*.026,y);ctx.stroke();}
 ctx.restore();
 // Cast soft contact shadows separately, with no filters or external textures.
 for(const p of parts){
  const height=Math.max(0,floor-p.y),radius=p.r*(1.5+height/h*.65),sy=floor+2;
  const grad=ctx.createRadialGradient(p.x,sy,0,p.x,sy,radius);
  grad.addColorStop(0,themeBlend([0,0,0,.31],[83,54,31,.16]));grad.addColorStop(1,'rgba(0,0,0,0)');
  ctx.save();ctx.translate(p.x,sy);ctx.scale(1,.3);ctx.translate(-p.x,-sy);ctx.fillStyle=grad;ctx.fillRect(p.x-radius,sy-radius,radius*2,radius*2);ctx.restore();
 }
 for(const p of parts.slice().sort((a,b)=>a.y-b.y))drawCube(p,t);
}
function state(next){
 mode=next;stage.dataset.state=next;
 releaseButton.disabled=next==='released'||next==='rebuilding';
 resetButton.disabled=next==='assembled';
 hint.textContent=next==='assembled'?'Click to release gravity. Drag to play.':next==='released'?'Drag the pieces. Make something new.':'Reassembling the sculpture…';
}
function wake(){if(!raf&&visible&&!doc.hidden)raf=root.requestAnimationFrame(tick);}
function tick(t){
 raf=0;
 const dt=last?Math.min(.025,(t-last)/1000):1/60;last=t;
 lightX+=(desiredX-lightX)*.09;lightY+=(desiredY-lightY)*.09;
 if(mode==='released'&&!media.matches)step(parts,w,h,dt,held);
 if(mode==='rebuilding'){
  const elapsed=t-rebuild;
  let done=true;
  for(let i=0;i<parts.length;i++){
   const p=parts[i],fraction=clamp((elapsed-(i%12)*16)/720,0,1),ease=1-Math.pow(1-fraction,3);
   p.x=p.fromX+(p.ox-p.fromX)*ease;p.y=p.fromY+(p.oy-p.fromY)*ease;
   p.rx=p.fromRX+(-.23-p.fromRX)*ease;p.ry=p.fromRY+(-.39-p.fromRY)*ease;p.rz=p.fromRZ*(1-ease);
   if(fraction<1)done=false;
  }
  if(done)state('assembled');
 }
 draw(t);
 const moving=mode==='rebuilding'||(mode==='released'&&!media.matches&&parts.some(p=>Math.abs(p.vx)>2||Math.abs(p.vy)>2||Math.abs(p.spin)>.04||p.y<h*.83-p.r*1.15-2));
 if(visible&&!doc.hidden&&(!media.matches&&(mode==='assembled'||moving||held||t<themeUntil)))wake();
 else last=0;
}
function resize(){
 const rect=stage.getBoundingClientRect();if(rect.width<1||rect.height<1)return;
 if(Math.abs(w-rect.width)<.5&&Math.abs(h-rect.height)<.5)return;
 w=rect.width;h=rect.height;const dpr=Math.min(root.devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
 parts=layout(code,w,h);held=null;pointer=null;state('assembled');draw();stage.dataset.ready='true';controls.hidden=false;wake();
}
function drop(){if(mode!=='assembled')return;release(parts,w,h,media.matches);state('released');draw();wake();}
function reset(){
 if(mode==='assembled')return;
 held=null;pointer=null;
 if(media.matches){parts=layout(code,w,h);state('assembled');draw();return;}
 for(const p of parts){p.fromX=p.x;p.fromY=p.y;p.fromRX=p.rx;p.fromRY=p.ry;p.fromRZ=p.rz;p.vx=p.vy=p.spin=0;}
 rebuild=performance.now();state('rebuilding');wake();
}
function point(e){const r=canvas.getBoundingClientRect();return {x:clamp(e.clientX-r.left,0,w),y:clamp(e.clientY-r.top,0,h)};}
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0&&e.pointerType==='mouse')return;if(mode==='rebuilding'||pointer!==null)return;
 const q=point(e);if(mode==='assembled')drop();
 if(mode!=='released')return;
 let best=null,d=Infinity;for(const p of parts){const n=Math.hypot(p.x-q.x,p.y-q.y);if(n<d&&n<p.r*1.8){best=p;d=n;}}
 if(!best)return;
 held=best;pointer=e.pointerId;held.grabX=held.x-q.x;held.grabY=held.y-q.y;held.vx=held.vy=0;held.prevTime=performance.now();
 try{canvas.setPointerCapture(e.pointerId);}catch{}wake();
});
canvas.addEventListener('pointermove',e=>{
 const q=point(e);desiredX=clamp((q.x/w-.5)*2,-1,1);desiredY=clamp((q.y/h-.5)*2,-1,1);
 if(!held||pointer!==e.pointerId){if(!media.matches)wake();return;}
 const now=performance.now(),dt=Math.max(.012,(now-held.prevTime)/1000),x=clamp(q.x+held.grabX,held.r*1.14,w-held.r*1.14),y=clamp(q.y+held.grabY,held.r*1.14,h*.83-held.r*1.14);
 held.vx=clamp((x-held.x)/dt,-950,950);held.vy=clamp((y-held.y)/dt,-950,950);held.x=x;held.y=y;held.prevTime=now;held.spin=clamp(held.vx/230,-4,4);draw();wake();
});
function end(e){if(pointer!==e.pointerId)return;if(held&&performance.now()-held.prevTime>110){held.vx=held.vy=held.spin=0;}held=null;pointer=null;wake();}
canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
canvas.addEventListener('pointerleave',()=>{desiredX=desiredY=0;});
releaseButton.addEventListener('click',drop);resetButton.addEventListener('click',reset);
doc.addEventListener('visibilitychange',()=>{if(doc.hidden){if(raf)root.cancelAnimationFrame(raf);raf=0;last=0;}else wake();});
if(typeof IntersectionObserver==='function')new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)wake();else{if(raf)root.cancelAnimationFrame(raf);raf=0;last=0;}}).observe(stage);
if(media.addEventListener)media.addEventListener('change',()=>{parts=layout(code,w,h);held=null;pointer=null;state('assembled');draw();wake();});
if(typeof ResizeObserver==='function')new ResizeObserver(resize).observe(stage);else root.addEventListener('resize',resize);
resize();
})(typeof window==='undefined'?null:window);
