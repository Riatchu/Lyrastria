'use strict';
/* library.js — config, astronomy data, product catalog and the modular database layer.
   Every adapter exposes the same small interface, so swapping localStorage for Supabase/Firestore/Redis/R2
   only means calling DB.use('sql', yourAdapter). See README.md. */
const CONFIG={contactEmail:'not0isaw@gmail.com',hq:'Online observatory · we reply within 2 business days',
 social:[['Star atlas','#/constellations'],['Gallery','#/gallery'],['Collectibles','#/store']]};

/* Catalog. Each svg() is a hand-built, structurally different illustration (no recolored templates). */
const svg=(label,body)=>`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">${body}</svg>`;
const hexes=()=>{let o='';[[60,60],[60,40],[60,80],[43,50],[77,50],[43,70],[77,70]].forEach(([x,y],i)=>{const p=[0,1,2,3,4,5].map(k=>(x+16*Math.cos(k*Math.PI/3+Math.PI/6)).toFixed(1)+','+(y+16*Math.sin(k*Math.PI/3+Math.PI/6)).toFixed(1)).join(' ');o+=`<polygon points="${p}" fill="url(#g${i%2})" stroke="#7a5a10" stroke-width="1.2"/>`});return o};
const CATALOG=[
{id:'s2',type:'Sticker',name:'Lunar mission patch',usd:4.49,cr:450,desc:'Brushed-titanium patch with metallic thread stitching.',
 svg:()=>svg('Titanium mission patch',`<defs><linearGradient id="m1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9edf2"/><stop offset=".5" stop-color="#7d8794"/><stop offset="1" stop-color="#d4dae2"/></linearGradient><path id="arc" d="M22 62A38 38 0 0 1 98 62"/></defs><circle cx="60" cy="60" r="55" fill="url(#m1)" stroke="#2a3340" stroke-width="3"/><circle cx="60" cy="60" r="49" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 2.5"/><circle cx="60" cy="68" r="22" fill="#0c1424"/><circle cx="68" cy="62" r="9" fill="#cfd6e0"/><path d="M30 86Q60 74 90 86" stroke="#ffcf6b" stroke-width="3" fill="none"/><text font-family="Space Grotesk,sans-serif" font-size="10" font-weight="700" fill="#101722" letter-spacing="1.5"><textPath href="#arc" startOffset="50%" text-anchor="middle">LUNAR OUTPOST</textPath></text>`)},
{id:'s3',type:'Sticker',name:'Rover blueprint',usd:3.49,cr:350,desc:'Isometric technical decal with callouts.',
 svg:()=>svg('Mars rover blueprint',`<rect x="4" y="12" width="112" height="96" rx="6" fill="#0d3a66"/><path d="M4 36H116M4 60H116M4 84H116M32 12V108M60 12V108M88 12V108" stroke="#5fa8e8" stroke-width=".5" opacity=".5"/><g fill="none" stroke="#e8f4ff" stroke-width="1.6"><path d="M34 62L62 48L92 62L64 76Z"/><path d="M34 62V70L64 84L92 70V62"/><path d="M64 76V84"/><circle cx="40" cy="76" r="7"/><circle cx="64" cy="90" r="7"/><circle cx="90" cy="76" r="7"/><path d="M62 48V28L74 22"/><circle cx="76" cy="21" r="3"/></g><path d="M76 21L104 24M92 62L106 54" stroke="#ffcf6b" stroke-width="1"/><text x="80" y="102" fill="#ffcf6b" font-family="JetBrains Mono,monospace" font-size="6">6 WHEELS</text>`)},
{id:'s4',type:'Sticker',name:'Nebula specimen jar',usd:4.99,cr:500,desc:'Translucent acrylic jar of drifting stardust.',
 svg:()=>svg('Nebula specimen jar',`<defs><radialGradient id="j1" cx=".5" cy=".6"><stop offset="0" stop-color="#ff6fb0"/><stop offset=".5" stop-color="#6a3cff"/><stop offset="1" stop-color="#0a0f33"/></radialGradient><linearGradient id="j2"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect x="38" y="8" width="44" height="14" rx="3" fill="#b9c2d0"/><rect x="30" y="22" width="60" height="92" rx="16" fill="url(#j1)" stroke="#dbe9ff" stroke-width="2.5"/><rect x="30" y="22" width="60" height="92" rx="16" fill="url(#j2)"/><g fill="#fff"><circle cx="48" cy="50" r="1.6"/><circle cx="70" cy="42" r="1"/><circle cx="62" cy="78" r="1.8"/><circle cx="76" cy="96" r="1.2"/><circle cx="46" cy="94" r="1"/><circle cx="58" cy="60" r="1"/></g><rect x="42" y="64" width="36" height="16" rx="3" fill="#fff" opacity=".85"/><text x="60" y="76" text-anchor="middle" font-size="7" font-family="JetBrains Mono,monospace" fill="#222">M42</text>`)},
{id:'b1',type:'Badge',name:'Trajectory monitor',usd:2.49,cr:250,desc:'Orbital waveform readout in a glass module.',
 svg:()=>svg('Orbital waveform badge',`<rect x="4" y="30" width="112" height="60" rx="10" fill="#07131d" stroke="#2fe6a0" stroke-opacity=".5"/><path d="M12 45H108M12 60H108M12 75H108M36 36V84M60 36V84M84 36V84" stroke="#2fe6a0" stroke-opacity=".18"/><polyline fill="none" stroke="#6dffb0" stroke-width="2" points="10,60 22,42 34,60 46,78 58,60 70,42 82,60 94,78 110,60"/><text x="10" y="40" font-size="5.5" fill="#6dffb0" font-family="JetBrains Mono,monospace">ORB-TRAJ  T+142:07</text>`)},
{id:'b2',type:'Badge',name:'Webb mirror module',usd:2.99,cr:300,desc:'Gold-foil hexagonal segments.',
 svg:()=>svg('Gold hexagonal mirror badge',`<defs><linearGradient id="g0" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset="1" stop-color="#c8921a"/></linearGradient><linearGradient id="g1" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#9a6b0c"/></linearGradient></defs><circle cx="60" cy="60" r="56" fill="#12141b" stroke="#6b7280" stroke-width="2"/>${hexes()}`)},
{id:'b3',type:'Badge',name:'Mission-control toggle',usd:2.49,cr:250,desc:'Modern spacecraft power-control switch on a brushed metal panel.',
 svg:()=>svg('Analog toggle switch',`<defs><linearGradient id="t1" x1="0" x2="1"><stop offset="0" stop-color="#8b929c"/><stop offset=".5" stop-color="#d9dde3"/><stop offset="1" stop-color="#7d848e"/></linearGradient></defs><rect x="22" y="14" width="76" height="92" rx="8" fill="url(#t1)" stroke="#444b55" stroke-width="2"/><circle cx="30" cy="22" r="2.5" fill="#444b55"/><circle cx="90" cy="22" r="2.5" fill="#444b55"/><circle cx="30" cy="98" r="2.5" fill="#444b55"/><circle cx="90" cy="98" r="2.5" fill="#444b55"/><circle cx="60" cy="56" r="17" fill="#2b3038"/><rect x="55" y="22" width="10" height="38" rx="5" fill="#e04b3a" stroke="#7a1d12"/><text x="60" y="94" text-anchor="middle" font-size="8" font-weight="700" fill="#2b3038" font-family="Space Grotesk,sans-serif">MAIN BUS</text>`)},
{id:'b4',type:'Badge',name:'Interferometer pulse',usd:2.99,cr:300,desc:'Radio array pulse bar with antenna nodes.',
 svg:()=>svg('Radio interferometer pulse bar',`<rect x="4" y="38" width="112" height="44" rx="22" fill="#0c0f24" stroke="#8f7bff" stroke-opacity=".6"/>${[0,1,2,3,4,5,6,7,8,9].map(i=>`<rect x="${16+i*9}" y="${60-[6,14,9,20,12,18,8,15,10,5][i]}" width="5" height="${[6,14,9,20,12,18,8,15,10,5][i]*2}" rx="2.5" fill="#b4a5ff"/>`).join('')}<circle cx="14" cy="60" r="3" fill="#ffcf6b"/><circle cx="106" cy="60" r="3" fill="#ffcf6b"/>`)}];

/* ---------- Database layer ---------- */
const LS={g:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},s:(k,v)=>localStorage.setItem(k,JSON.stringify(v))};
const LocalSQL={ // relational: users, products, orders, transactions, user_stickers. `where` is an object matched by strict equality (the parameterised-query equivalent: values are never concatenated into a query string).
 t:n=>LS.g('sql:'+n,[]),
 insert(n,r){const a=this.t(n);a.push(r);LS.s('sql:'+n,a);return r},
 select(n,w={}){return this.t(n).filter(r=>Object.entries(w).every(([k,v])=>r[k]===v))},
 update(n,w,p){const a=this.t(n).map(r=>Object.entries(w).every(([k,v])=>r[k]===v)?{...r,...p}:r);LS.s('sql:'+n,a)}};
const LocalKV={ // Redis-style: sessions, refresh tokens, rate limits, carts. TTL in seconds.
 set(k,v,ttl){LS.s('kv:'+k,{v,e:ttl?Date.now()+ttl*1000:0})},
 get(k){const o=LS.g('kv:'+k,null);if(!o)return null;if(o.e&&o.e<Date.now()){this.del(k);return null}return o.v},
 del(k){localStorage.removeItem('kv:'+k)},
 incr(k,ttl){const o=LS.g('kv:'+k,null);const live=o&&(!o.e||o.e>Date.now());const n=(live?o.v:0)+1;LS.s('kv:'+k,{v:n,e:live?o.e:Date.now()+ttl*1000});return n}};
const LocalDoc={ // Mongo/Firestore-style: the facts encyclopedia.
 put(c,id,d){const a=LS.g('doc:'+c,{});a[id]=d;LS.s('doc:'+c,a)},get(c,id){return LS.g('doc:'+c,{})[id]||null}};
const LocalBlob={ // S3/R2-style: returns a URL for a stored object. Production: presigned URL.
 m:new Map(),put(key,data,mime){const u=URL.createObjectURL(new Blob([data],{type:mime}));this.m.set(key,u);return u}};
const DB={sql:LocalSQL,kv:LocalKV,doc:LocalDoc,blob:LocalBlob,local:LS,use(slot,adapter){this[slot]=adapter}};
