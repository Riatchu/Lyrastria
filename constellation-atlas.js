/* Constellation atlas: stereographic projection (conformal, so shapes stay true even for very wide figures) of J2000 catalogue positions; north up, east LEFT (as seen in the sky). */
(()=>{'use strict';const cv=document.querySelector('#skyCanvas'),sel=document.querySelector('#skyZ');if(!cv||!sel)return;
const ctx=cv.getContext('2d'),T=document.querySelector('#loreT'),L=document.querySelector('#lore'),S=document.querySelector('#atlasStatus');
const A=window.LYRA_ATLAS||{};
const ALL=["Andromeda","Antlia","Apus","Aquarius","Aquila","Ara","Aries","Auriga","Boötes","Caelum","Camelopardalis","Cancer","Canes Venatici","Canis Major","Canis Minor","Capricornus","Carina","Cassiopeia","Centaurus","Cepheus","Cetus","Chamaeleon","Circinus","Columba","Coma Berenices","Corona Australis","Corona Borealis","Corvus","Crater","Crux","Cygnus","Delphinus","Dorado","Draco","Equuleus","Eridanus","Fornax","Gemini","Grus","Hercules","Horologium","Hydra","Hydrus","Indus","Lacerta","Leo","Leo Minor","Lepus","Libra","Lupus","Lynx","Lyra","Mensa","Microscopium","Monoceros","Musca","Norma","Octans","Ophiuchus","Orion","Pavo","Pegasus","Perseus","Phoenix","Pictor","Pisces","Piscis Austrinus","Puppis","Pyxis","Reticulum","Sagitta","Sagittarius","Scorpius","Sculptor","Scutum","Serpens","Sextans","Taurus","Telescopium","Triangulum","Triangulum Australe","Tucana","Ursa Major","Ursa Minor","Vela","Virgo","Volans","Vulpecula"];
const have=ALL.filter(n=>A[n]);
const opt=(n,t)=>{const o=document.createElement('option');o.value=n;o.textContent=t;return o};
const g1=document.createElement('optgroup');g1.label=`Charted (${have.length})`;have.forEach(n=>g1.append(opt(n,n)));
sel.replaceChildren(g1);sel.value='Orion';
function setC(n){sel.value=n;draw()}
let W=1,H=1,D=1;
function fit(){const r=cv.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);D=Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*D);cv.height=Math.round(H*D);draw()}
function draw(){ctx.setTransform(D,0,0,D,0,0);ctx.fillStyle='#02040b';ctx.fillRect(0,0,W,H);
const n=sel.value,f=A[n];T.textContent=n;
if(!f)return;
const st=f.stars.map(([id,name,ra,dec,mag])=>({id,name,ra:ra*Math.PI/12,dec:dec*Math.PI/180,mag}));
const ra0=Math.atan2(st.reduce((a,s)=>a+Math.sin(s.ra),0),st.reduce((a,s)=>a+Math.cos(s.ra),0)),d0=st.reduce((a,s)=>a+s.dec,0)/st.length;
const pr=s=>{const da=s.ra-ra0,k=1+Math.sin(d0)*Math.sin(s.dec)+Math.cos(d0)*Math.cos(s.dec)*Math.cos(da);return{x:2*Math.cos(s.dec)*Math.sin(da)/k,y:2*(Math.cos(d0)*Math.sin(s.dec)-Math.sin(d0)*Math.cos(s.dec)*Math.cos(da))/k}};
st.forEach(s=>s.p=pr(s));const xs=st.map(s=>s.p.x),ys=st.map(s=>s.p.y),mnx=Math.min(...xs),mxx=Math.max(...xs),mny=Math.min(...ys),mxy=Math.max(...ys),pad=Math.min(W,H)*.16,sc=Math.min((W-2*pad)/Math.max(mxx-mnx,.01),(H-2*pad)/Math.max(mxy-mny,.01)),cx=(mnx+mxx)/2,cy=(mny+mxy)/2;
const pos=s=>[W/2-(s.p.x-cx)*sc,H/2-(s.p.y-cy)*sc];const by=new Map(st.map(s=>[s.id,s]));
ctx.strokeStyle='rgba(46,196,182,.75)';ctx.lineWidth=1.5;ctx.beginPath();for(const [a,b] of f.lines){const A1=by.get(a),B1=by.get(b);if(!A1||!B1)continue;const p=pos(A1),q=pos(B1);ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1])}ctx.stroke();
ctx.font='12px Inter,system-ui';for(const s of st){const p=pos(s),r=Math.max(2,5.6-s.mag*.95);const gr=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],r*3);gr.addColorStop(0,'rgba(244,246,255,.9)');gr.addColorStop(1,'rgba(244,246,255,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(p[0],p[1],r*3,0,6.283);ctx.fill();ctx.fillStyle='#F4F6FF';ctx.beginPath();ctx.arc(p[0],p[1],r,0,6.283);ctx.fill();}
/* Labels: brightest stars first; try four positions around each star and skip any that would overlap another label. */
const placed=[],hit=(x,y,w,h)=>placed.some(q=>x<q[0]+q[2]&&x+w>q[0]&&y<q[1]+q[3]&&y+h>q[1]);
for(const s of [...st].sort((a,b)=>a.mag-b.mag)){const p=pos(s),r=Math.max(2,5.6-s.mag*.95),nm=s.name,mg='mag '+s.mag,w=Math.max(ctx.measureText(nm).width,ctx.measureText(mg).width);
 const opts=[[p[0]+r+5,p[1]-r-15],[p[0]+r+5,p[1]+r+2],[p[0]-r-5-w,p[1]-r-15],[p[0]-r-5-w,p[1]+r+2]];
 const ok=(x,y,h)=>x>=2&&x+w<=W-2&&y>=2&&y+h<=H-20&&!hit(x,y,w,h);let done=false;
 for(const[x,y]of opts)if(ok(x,y,26)){placed.push([x,y,w,26]);ctx.fillStyle='#FFB84D';ctx.fillText(nm,x,y+11);ctx.fillStyle='#c2c7dd';ctx.fillText(mg,x,y+24);done=true;break}
 if(!done)for(const[x,y]of opts)if(ok(x,y,13)){placed.push([x,y,w,13]);ctx.fillStyle='#FFB84D';ctx.fillText(nm,x,y+11);break}}
let span=0;for(const a of st)for(const b of st){const c=Math.sin(a.dec)*Math.sin(b.dec)+Math.cos(a.dec)*Math.cos(b.dec)*Math.cos(a.ra-b.ra);span=Math.max(span,Math.acos(Math.min(1,Math.max(-1,c)))*180/Math.PI)}
ctx.fillStyle='#c2c7dd';ctx.fillText(`N ↑  E ←  · J2000 · figure spans about ${span.toFixed(0)}°`,12,H-12);
L.textContent=`${n} (${f.iau}) — ${f.note}`}
sel.addEventListener('change',()=>setC(sel.value));new ResizeObserver(fit).observe(cv);addEventListener('lyrastria:viewchange',fit);
S.textContent=`${have.length} of 88 constellations charted from J2000 catalogue positions. Stick figures follow common Western conventions and vary slightly between sources; the IAU defines constellation regions, not figures. Educational use.`;S.dataset.state='verified';setC('Orion');fit()})();
