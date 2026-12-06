'use strict';
/* Admin console. Same tabs and functions in both modes:
   server mode  -> every call goes to /api/admin/* (server checks the admin session + CSRF)
   browser mode -> the same calls are answered from this browser's localStorage (demo / static hosting) */
(()=>{
const $=s=>document.querySelector(s);
const keys=['activity','people','purchases','ideas','gallery','users','messages','about'],VIEW=['activity','people','purchases'];
let tab='activity',sess=null;
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>LyraAuth.rnd(8);
const OFFICIAL=['nasa.gov','esa.int','esahubble.org','jpl.nasa.gov'],VIDEO_OK=[...OFFICIAL,'youtube.com','youtu.be'];
const hostOk=(u,list)=>{try{const h=new URL(u).hostname;return list.some(d=>h===d||h.endsWith('.'+d))}catch{return false}};

/* ---------- browser-mode data (localStorage) ---------- */
const LS={g(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch{return d}},s(k,v){localStorage.setItem(k,JSON.stringify(v))}};
const store=()=>LS.g('lyra-local-db',{content:{ideas:[],gallery:[]},messages:[]});
const putStore=d=>LS.s('lyra-local-db',d);
const localUsers=()=>LS.g('sql:users',[]);
function checkGallery(b){for(const f of ['sourceUrl','videoUrl','posterUrl'])if(b[f]&&!/^https:\/\//.test(String(b[f])))throw Error('Video and source links must use HTTPS');
 if(b.videoUrl&&(!hostOk(b.videoUrl,VIDEO_OK)||!new URL(b.videoUrl).pathname.toLowerCase().endsWith('.mp4')))throw Error('Video URL must be an official HTTPS direct MP4 from NASA, ESA, Hubble or JPL');
 if(b.sourceUrl&&!hostOk(b.sourceUrl,OFFICIAL))throw Error('Source URL must be an official NASA, ESA, Hubble or JPL domain')}
async function localApi(path,method,body){
 const u=new URL(path,location.href),p=u.pathname.replace(/^.*\/api\//,''),id=u.searchParams.get('id'),d=store();
 if(p==='admin/dashboard'){const c={...Object.fromEntries(Object.entries(d.content).map(([k,v])=>[k,v.length])),users:localUsers().length+1};return{counts:c,messages:d.messages.length,activity:LS.g('lyra-activity',[]).length,csrf:sess.csrf}}
 if(p==='admin/activity')return{items:[...LS.g('lyra-activity',[])].reverse()};
 if(p==='admin/messages'){if(method==='DELETE'){const i=Number(id);d.messages.splice(i,1);putStore(d);return{ok:true}}return{items:d.messages.map((m,i)=>({id:String(i),...m}))}}
 if(p==='admin/users'){let us=localUsers();
  if(method==='GET')return{items:[{id:'admin',email:LyraAuth.ADMIN_USER,role:'admin'},...us.map(x=>({id:x.id,email:x.email,role:'guest'}))]};
  if(method==='POST'){const email=String(body.email||'').toLowerCase(),pw=String(body.password||'');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||pw.length<8)throw Error('Valid email and 8+ character password required');if(us.some(x=>x.email===email))throw Error('Email exists');const salt=LyraAuth.rnd(16);us.push({id:uid(),email,salt,hash:await LyraAuth.pbkdf2(pw,salt),credits:500});LS.s('sql:users',us);return{ok:true}}
  if(method==='PATCH'){if(id==='admin')throw Error('The admin account is fixed in this mode');const t=us.find(x=>x.id===id);if(!t)throw Error('User not found');if(body.email)t.email=String(body.email).toLowerCase();if(body.password){if(String(body.password).length<8)throw Error('Password must be 8+ characters');t.salt=LyraAuth.rnd(16);t.hash=await LyraAuth.pbkdf2(String(body.password),t.salt)}LS.s('sql:users',us);return{ok:true}}
  if(method==='DELETE'){if(id==='admin')throw Error('Cannot delete your active admin account');LS.s('sql:users',us.filter(x=>x.id!==id));return{ok:true}}}
 const m=p.match(/^admin\/(ideas|gallery)$/);
 if(m){const k=m[1],list=d.content[k];
  if(method==='GET')return{items:list};
  if(method==='POST'){if(k==='gallery')checkGallery(body);const rec={id:uid(),...body,created:Date.now()};list.push(rec);putStore(d);return{item:rec}}
  if(method==='PATCH'){const t=list.find(x=>x.id===id);if(!t)throw Error('Record not found');if(k==='gallery')checkGallery(body);Object.assign(t,body);putStore(d);return{item:t}}
  if(method==='DELETE'){d.content[k]=list.filter(x=>x.id!==id);putStore(d);return{ok:true}}}
 throw Error('Admin route not found')}

async function api(path,opts={}){
 const method=(opts.method||'GET').toUpperCase(),body=opts.body?JSON.parse(opts.body):{};
 if(sess.mode==='local')return localApi(path,method,body);
 const r=await LyraAuth.call(path,opts,sess.csrf);
 if(r.offline)throw Error('The server did not answer. Start it again, or sign in once more.');
 if(!r.ok)throw Error(r.json.error||'HTTP '+r.status);return r.json}

/* ---------- screens ---------- */
const forms={users:'<label>Email<input name="email" type="email" required></label><label>Initial password<input name="password" type="password" minlength="8" required></label><label>Role<select name="role"><option value="guest">Guest</option><option value="admin">Admin</option></select></label><button class="btn pri">Create account</button>',
 gallery:'<label>Video title<input name="title" maxlength="120" required></label><label>Credit / caption<textarea name="description" maxlength="3000"></textarea></label><label>Official source page URL<input name="sourceUrl" type="url" required placeholder="https://..."></label><label>Direct MP4 video URL<input name="videoUrl" type="url" placeholder="https://...mp4"></label><label>Poster image URL<input name="posterUrl" type="url" placeholder="https://...jpg"></label><button class="btn pri">Add video record</button>',
 default:'<label>Content title<input name="title" maxlength="120" required></label><label>Text / URL<textarea name="description" maxlength="3000"></textarea></label><button class="btn pri">Create record</button>'};
const when=t=>new Date(t).toLocaleString();
async function showDash(){
 const d=await api('/api/admin/dashboard');if(d.csrf)sess.csrf=d.csrf;
 $('#dash').hidden=false;
 $('#counts').innerHTML=Object.entries({...d.counts,messages:d.messages,activity:d.activity}).map(([k,v])=>`<article class="panel"><b>${esc(k)}</b><h2>${esc(v)}</h2></article>`).join('');
 $('#tabs').innerHTML=keys.map(k=>`<button class="btn ${k===tab?'pri':''}" data-tab="${k}" type="button">${k}</button>`).join('');
 await load()}
async function loadView(){
 const d=await api('/api/admin/activity'),rows=d.items;$('#createForm').hidden=true;$('#createForm').innerHTML='';let html='';
 if(tab==='activity')html=rows.map(r=>`<div class="admin-item"><b>${esc(r.email)}</b><p>${esc(r.event==='purchase'?'purchase: '+((r.details&&r.details.items)||''):r.event)}</p><small>${esc(when(r.at))}</small></div>`).join('');
 if(tab==='people'){const m=new Map();rows.forEach(r=>{const p=m.get(r.email)||{email:r.email,first:r.at,last:r.at,logins:0,buys:0};p.first=Math.min(p.first,r.at);p.last=Math.max(p.last,r.at);if(r.event==='purchase')p.buys++;else p.logins++;m.set(r.email,p)});
  html=[...m.values()].sort((x,y)=>y.last-x.last).map(p=>`<div class="admin-item"><b>${esc(p.email)}</b><p>${p.logins} sign-in(s) · ${p.buys} purchase(s)</p><small>First seen ${esc(when(p.first))} · Last seen ${esc(when(p.last))}</small></div>`).join('')}
 if(tab==='purchases')html=rows.filter(r=>r.event==='purchase').map(r=>{const x=r.details||{},paid=x.amount==null?'':(x.currency==='credits'?x.amount+' credits':'₱'+Number(x.amount).toLocaleString('en-PH'));return `<div class="admin-item"><b>${esc(r.email)}</b><p>${esc(x.items||'')} · ${esc(x.method||'')} · ${esc(paid)} · ${esc(x.order||'')}</p><small>${esc(when(r.at))}</small></div>`}).join('');
 $('#items').innerHTML=html||'<p class="mut">Nothing recorded yet.</p>'}

/* ---------- About tab: what the site is, and every link it uses ---------- */
const PAGES=[['Home','#/'],['Constellations','#/constellations'],['Simulator','#/simulator'],['Gallery','#/gallery'],['Mission identity','#/astronaut'],['Space facts (encyclopedia)','#/facts'],['Store','#/store'],['Ideas','#/ideas'],['Socials','#/socials'],['Contact','#/contact'],['Help','#/help']];
const LINKS=[['NASA Image and Video Library (encyclopedia and gallery pictures)','https://images.nasa.gov/'],['NASA Image and Video Library API','https://images.nasa.gov/docs/images.nasa.gov_api_docs.pdf'],['NASA Live schedule','https://www.nasa.gov/live/'],['NASA official live HD stream (Earth from orbit)','https://www.youtube.com/watch?v=ROboUHfPUrU'],['NASA/JPL approximate planet positions (simulator)','https://ssd.jpl.nasa.gov/planets/approx_pos.html'],['JPL Horizons (precise positions)','https://ssd.jpl.nasa.gov/horizons/'],['HYG star database (constellation check)','https://github.com/astronexus/HYG-Database'],['Google Fonts (Inter, JetBrains Mono, Space Grotesk)','https://fonts.google.com/']];
const a=(h,t)=>`<a href="${esc(h)}" target="_blank" rel="noopener noreferrer">${esc(t||h)}</a>`;
const CREDITS=()=>typeof FACT_IMAGES!=='undefined'?Object.values(FACT_IMAGES):[];
function loadAbout(){
 $('#createForm').hidden=true;$('#createForm').innerHTML='';
 let social={};try{social=JSON.parse(localStorage.getItem('lyrastria-social-links')||'{}')}catch{}
 const names={instagram:'Instagram',youtube:'YouTube',x:'X / Twitter',other:'Other'},mine=Object.entries(social).map(([k,v])=>`<li>${esc(names[k]||k)}: ${a(v)}</li>`).join('')||'<li class="mut">No social links saved yet. Add them on the Socials page of the site.</li>';
 $('#items').innerHTML=`<div class="about">
 <h3>About this website</h3>
 <p><b>This website is for my school project.</b></p>
 <p>Lyrastria is a space observatory website: a star atlas of all 88 constellations, a solar system simulator, a gallery, an astronomy encyclopedia with NASA pictures, an astronaut mission-identity studio, a demo collectibles store, an ideas notebook, help and contact pages. Store payments are demo only and no real money is taken.</p>
 <h3>Contact</h3><ul><li>Email: ${a('mailto:not0isaw@gmail.com','not0isaw@gmail.com')}</li></ul>
 <h3>Pages of the site</h3><ul>${PAGES.map(([t,h])=>`<li>${a('index.html'+h,t)}</li>`).join('')}</ul>
 <h3>Admin links</h3><ul><li>${a('admin.html','Admin sign-in')}</li><li>${a('console.html','Admin console (this page)')}</li></ul>
 <h3>Social links</h3><ul>${mine}</ul>
 <h3>Encyclopedia picture credits</h3><p class="mut">All 20 encyclopedia pictures are NASA images. Public credits page: ${a('index.html#/about','index.html#/about')}</p><ul>${CREDITS().map(r=>`<li>${esc(r.t)} — ${esc(r.c)} — ${a(r.page,'NASA page')}</li>`).join('')}</ul>
 <h3>Sources and credits</h3><ul>${LINKS.map(([t,h])=>`<li>${a(h,t)}</li>`).join('')}</ul>
 <p class="mut">Pictures and video are credited to NASA. Planet positions use NASA/JPL approximate orbital elements.</p></div>`}
async function load(){
 if(VIEW.includes(tab))return loadView();
 if(tab==='about')return loadAbout();
 const d=await api('/api/admin/'+tab);
 $('#createForm').innerHTML=tab==='messages'?'':(forms[tab]||forms.default);$('#createForm').hidden=tab==='messages';
 $('#items').innerHTML=d.items.map(x=>`<div class="admin-item">${tab==='messages'?'':`<button class="btn" data-edit="${esc(x.id)}" type="button">Edit</button>`}<button class="btn" data-del="${esc(x.id)}" type="button">Delete</button><b>${esc(x.title||x.email||x.name||x.id)}</b><p>${esc(x.description||x.role||x.message||'')}</p>${tab==='messages'?`<small>${esc(x.email)} · ${esc(when(x.created))}</small>`:''}</div>`).join('')||'<p class="mut">No records.</p>'}

$('#tabs').onclick=async e=>{const b=e.target.closest('[data-tab]');if(b){tab=b.dataset.tab;try{await showDash()}catch(x){alert(x.message)}}};
$('#createForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);
 const payload=tab==='users'?{email:f.get('email'),password:f.get('password'),role:f.get('role')}:tab==='gallery'?{title:f.get('title'),description:f.get('description'),sourceUrl:f.get('sourceUrl'),videoUrl:f.get('videoUrl'),posterUrl:f.get('posterUrl')}:{title:f.get('title'),description:f.get('description')};
 try{await api('/api/admin/'+tab,{method:'POST',body:JSON.stringify(payload)});e.target.reset();await showDash()}catch(x){alert(x.message)}};
$('#items').onclick=async e=>{const edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-del]');
 if(edit){const id=edit.dataset.edit;try{const list=await api('/api/admin/'+tab),item=list.items.find(x=>x.id===id);
  if(tab==='users'){const email=prompt('Email address',item.email);if(email===null)return;const role=prompt('Role: guest or admin',item.role);if(role===null)return;const password=prompt('New password (leave blank to keep unchanged)');await api('/api/admin/users?id='+encodeURIComponent(id),{method:'PATCH',body:JSON.stringify({email,role,...(password?{password}:{})})})}
  else{const title=prompt('Title',item.title||'');if(title===null)return;const description=prompt('Description / credit',item.description||'');if(description===null)return;const update={title,description};
   if(tab==='gallery'){const sourceUrl=prompt('Official source URL',item.sourceUrl||'');if(sourceUrl===null)return;const videoUrl=prompt('Direct MP4 URL (blank to remove)',item.videoUrl||'');if(videoUrl===null)return;const posterUrl=prompt('Poster image URL (optional)',item.posterUrl||'');if(posterUrl===null)return;Object.assign(update,{sourceUrl,videoUrl,posterUrl})}
   await api('/api/admin/'+tab+'?id='+encodeURIComponent(id),{method:'PATCH',body:JSON.stringify(update)})}
  await showDash()}catch(x){alert(x.message)}}
 else if(del&&confirm('Delete this record?')){try{await api('/api/admin/'+tab+'?id='+encodeURIComponent(del.dataset.del),{method:'DELETE'});await showDash()}catch(x){alert(x.message)}}};
$('#logout').onclick=async()=>{try{await LyraAuth.logout()}finally{location.href='admin.html'}};

(async()=>{
 sess=await LyraAuth.check();
 if(!sess){location.replace('admin.html');return}
 $('#who').textContent='Signed in as administrator "'+sess.user+'".';
 $('#modeNote').textContent=sess.mode==='server'?'Connected to the Lyrastria server. All changes are saved on the server.':'Browser-only mode: the Lyrastria server is not running, so records are kept in this browser. Run node server.js to store them on a server.';
 try{await showDash()}catch(x){$('#modeNote').textContent=x.message}
})();
})();
