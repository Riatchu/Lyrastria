/* Solar system simulator: top-down ecliptic view using JPL approximate Keplerian elements (orbits.js). */
(()=>{'use strict';const cv=document.querySelector('#solCanvas');if(!cv||!window.LYRA_ORBITS)return;
const O=window.LYRA_ORBITS,ctx=cv.getContext('2d'),$=s=>document.querySelector(s);
const info=$('#solInfo'),dateEl=$('#simDate'),rateEl=$('#simRate'),scaleEl=$('#simScale'),playBtn=$('#simPlay'),list=$('#simList');
const MAXAU=31;let W=1,H=1,D=1,t=Date.now(),playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,sel=2,zoom=1,px=0,py=0,hit=[],last=performance.now(),acc=0;
const fmt=ms=>new Date(ms).toISOString().replace('T',' ').slice(0,16)+' UTC';
const rr=r=>{const R=Math.min(W,H)*.46*zoom;return scaleEl.value==='linear'?r/MAXAU*R:Math.log1p(r*4)/Math.log1p(MAXAU*4)*R};
const toS=(x,y)=>{const r=Math.hypot(x,y)||1e-9,k=rr(r)/r;return[W/2+px+x*k,H/2+py-y*k]};
function fit(){const r=cv.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);D=Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*D);cv.height=Math.round(H*D);draw()}
function stars(){for(let i=0;i<120;i++){const x=(i*7919%997)/997*W,y=(i*104729%991)/991*H;ctx.fillStyle=`rgba(244,246,255,${.08+(i%5)*.05})`;ctx.fillRect(x,y,1.2,1.2)}}
function draw(){const J=O.jd(t);ctx.setTransform(D,0,0,D,0,0);ctx.fillStyle='#02040b';ctx.fillRect(0,0,W,H);stars();hit=[];
O.planets.forEach((p,i)=>{const pts=O.path(p,J);ctx.strokeStyle=i===sel?'rgba(255,184,77,.8)':'rgba(194,199,221,.22)';ctx.lineWidth=i===sel?1.6:1;ctx.beginPath();pts.forEach((q,k)=>{const s=toS(q[0],q[1]);k?ctx.lineTo(s[0],s[1]):ctx.moveTo(s[0],s[1])});ctx.stroke()});
const sun=toS(0,0);const g=ctx.createRadialGradient(sun[0],sun[1],0,sun[0],sun[1],22);g.addColorStop(0,'#fff6d0');g.addColorStop(.35,'#FFB84D');g.addColorStop(1,'rgba(255,184,77,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(sun[0],sun[1],22,0,6.283);ctx.fill();hit.push({i:-1,x:sun[0],y:sun[1],r:18});
ctx.font='12px Inter,system-ui';O.planets.forEach((p,i)=>{const q=O.pos(p,J),s=toS(q.x,q.y),r=p[4]*.75+2;ctx.fillStyle=p[3];ctx.beginPath();ctx.arc(s[0],s[1],r,0,6.283);ctx.fill();
if(p[0]==='Saturn'){ctx.strokeStyle='rgba(221,197,143,.8)';ctx.beginPath();ctx.ellipse(s[0],s[1],r*1.9,r*.6,-.4,0,6.283);ctx.stroke()}
if(i===sel){ctx.strokeStyle='#FFB84D';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(s[0],s[1],r+5,0,6.283);ctx.stroke()}
ctx.fillStyle='#F4F6FF';const lw=ctx.measureText(p[0]).width,flip=s[0]+r+6+lw>W-4;ctx.fillText(p[0],flip?s[0]-r-6-lw:s[0]+r+6,s[1]+4);hit.push({i,x:s[0],y:s[1],r:Math.max(14,r+8)})});
ctx.fillStyle='#c2c7dd';ctx.fillText('Ecliptic plane, north-pole view · planet sizes not to scale',12,H-12);
dateEl.textContent=fmt(t);telemetry(J)}
function telemetry(J){if(sel<0){info.textContent='Sun — G-type star holding 99.86% of the Solar System’s mass.';return}
const p=O.planets[sel],q=O.pos(p,J),r=Math.hypot(q.x,q.y,q.z),lon=(Math.atan2(q.y,q.x)*180/Math.PI+360)%360,lat=Math.asin(q.z/r)*180/Math.PI,yrs=Math.pow(q.a,1.5);
info.replaceChildren();const b=document.createElement('b');b.textContent=p[0];const m=document.createElement('p');m.className='mono';m.textContent=`Distance from Sun ${r.toFixed(3)} AU · helio. longitude ${lon.toFixed(2)}° · latitude ${lat.toFixed(2)}° · period ${yrs<2?(yrs*365.25).toFixed(0)+' d':yrs.toFixed(2)+' yr'} · e ${q.e.toFixed(4)} · i ${q.I.toFixed(2)}°`;const f=document.createElement('p');f.textContent=p[5];info.append(b,m,f)}
function pick(i){sel=i;[...list.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k-1===i)));draw()}
list.replaceChildren(...['Sun',...O.planets.map(p=>p[0])].map((n,k)=>{const b=document.createElement('button');b.className='btn';b.type='button';b.textContent=n;b.setAttribute('aria-pressed',String(k-1===sel));b.onclick=()=>pick(k-1);return b}));
/* One finger/mouse pans, two fingers pinch-zoom, a tap selects a body. */
let drag=null;const ptr=new Map();let pinch=0;const clampZ=z=>Math.min(40,Math.max(.5,z));
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===2){const [a,b]=[...ptr.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);drag=null}else drag={x:e.clientX,y:e.clientY,m:false}});
cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,[e.clientX,e.clientY]);
 if(ptr.size===2){const [a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch>0){zoom=clampZ(zoom*d/pinch);draw()}pinch=d;return}
 if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>6)drag.m=true;if(drag.m){px+=dx;py+=dy;drag.x=e.clientX;drag.y=e.clientY;draw()}});
cv.addEventListener('pointercancel',e=>{ptr.delete(e.pointerId);drag=null;pinch=0});
cv.addEventListener('pointerup',e=>{ptr.delete(e.pointerId);if(ptr.size<2)pinch=0;if(drag&&!drag.m){const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,h=hit.filter(h=>Math.hypot(h.x-x,h.y-y)<=h.r).sort((a,c)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(c.x-x,c.y-y))[0];if(h)pick(h.i)}drag=null});
cv.addEventListener('wheel',e=>{e.preventDefault();zoom=clampZ(zoom*(e.deltaY<0?1.12:.89));draw()},{passive:false});
$('#simIn').onclick=()=>{zoom=Math.min(40,zoom*1.4);draw()};$('#simOut').onclick=()=>{zoom=Math.max(.5,zoom/1.4);draw()};$('#simReset').onclick=()=>{zoom=1;px=py=0;t=Date.now();draw()};$('#todayBtn').onclick=()=>{t=Date.now();draw()};
playBtn.onclick=()=>{playing=!playing;playBtn.textContent=playing?'Pause':'Play';playBtn.setAttribute('aria-pressed',String(!playing))};playBtn.textContent=playing?'Pause':'Play';
scaleEl.onchange=draw;$('#simDateIn').onchange=e=>{const v=Date.parse(e.target.value+'T00:00:00Z');if(!isNaN(v)){t=v;draw()}};
function loop(n){const dt=Math.min(.1,(n-last)/1000);last=n;if(playing&&!document.hidden&&!$('#solar').hidden){t+=dt*Number(rateEl.value)*1000;acc+=dt;if(acc>1/30){acc=0;draw()}}requestAnimationFrame(loop)}
new ResizeObserver(fit).observe(cv);addEventListener('lyrastria:viewchange',fit);fit();requestAnimationFrame(loop)})();
