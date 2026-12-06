'use strict';
/* script.js — utilities, security helpers, auth, store, navigation, help, search palette, contact. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=s=>String(s).replace(/[\u0000-\u001f<>]/g,'').trim();            // strips control chars and angle brackets from stored input
const rnd=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>b.toString(16).padStart(2,'0')).join('');
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),3200)};
const busy=async(b,fn)=>{b.disabled=true;b.classList.add('spin');try{return await fn()}finally{b.disabled=false;b.classList.remove('spin')}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const PHP_RATE=58.2;const php=n=>'₱'+Math.round(n*PHP_RATE).toLocaleString('en-PH');const money=n=>php(n);

/* ---- Session, CSRF, hashing ---- */
const Sess={
 get(){const id=sessionStorage.getItem('sid');return id?DB.kv.get('sess:'+id):null},
 user(){const s=this.get();return s?DB.sql.select('users',{id:s.uid})[0]||null:null},
 start(u){const id=rnd(16);DB.kv.set('sess:'+id,{uid:u.id,csrf:rnd(16)},3600);DB.kv.set('refresh:'+u.id,rnd(24),604800);sessionStorage.setItem('sid',id)}, // refresh token mirrors a JWT refresh token held in Redis
 end(){const id=sessionStorage.getItem('sid');if(id)DB.kv.del('sess:'+id);sessionStorage.removeItem('sid')},
 csrf(){const s=this.get();if(s)return s.csrf;let t=sessionStorage.getItem('pcsrf');if(!t){t=rnd(16);sessionStorage.setItem('pcsrf',t)}return t}};
const stampCsrf=()=>$$('input[name=csrf]').forEach(i=>i.value=Sess.csrf());
const csrfOk=f=>f.querySelector('input[name=csrf]').value===Sess.csrf();
async function hashPw(pw,saltHex){
 const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);
 const salt=Uint8Array.from(saltHex.match(/../g).map(h=>parseInt(h,16)));
 const b=await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},k,256);
 return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}

/* ---- Dialogs ---- */
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d||e.target.hasAttribute('data-close'))d.close()}));

/* ---- Auth ---- */
let mode='login';
const setMode=m=>{mode=m;$('#authT').textContent=m==='login'?'Log in':'Create account';$('#authGo').textContent=m==='login'?'Log in':'Sign up';$('#authSw').textContent=m==='login'?'Create account':'I have an account';$('#aP').autocomplete=m==='login'?'current-password':'new-password';$('#authErr').textContent=''};
function paintAuth(){const u=Sess.user();const adm=!!(u&&window.LyraAuth&&LyraAuth.isAdmin());$('#adminLink').hidden=!adm;$('#authBtn').textContent=u?'Log out':'Log in';$('#storeLock').hidden=!!u;$('#storeApp').hidden=!u;stampCsrf();if(u){renderShop()}status()}
document.addEventListener('click',e=>{if(e.target.closest('[data-auth]'))openAuth()});
function openAuth(){if(Sess.user()){window.LyraAuth&&LyraAuth.logout();Sess.end();window.lyrastriaServerSignedIn=false;window.dispatchEvent(new Event('lyrastria:authchange'));paintAuth();toast('Logged out');return}setMode('login');$('#authD').showModal();$('#aE').focus()}
$('#authBtn').onclick=openAuth;$('#authSw').onclick=()=>setMode(mode==='login'?'register':'login');
$('#oauth').onclick=async e=>busy(e.currentTarget,async()=>{await wait(700);await finishAuth('demo.pilot@oauth.example',null)});
async function finishAuth(email,pw){
 let u=DB.sql.select('users',{email})[0];const isNew=!u;
 if(!u){const salt=rnd(16);u={id:rnd(8),email,salt,hash:pw?await hashPw(pw,salt):'oauth',credits:500};DB.sql.insert('users',u)}
 Sess.start(u);window.LyraTrack&&LyraTrack.log(isNew?'signup':'login',{email});$('#authD').close();paintAuth();toast('Welcome aboard, '+clean(email.split('@')[0]))}
/* Admin: the username (isaw) or an admin email signs in here and opens the admin console. */
async function adminEntry(email,pw){const u=DB.sql.select('users',{email:LyraAuth.ADMIN_USER})[0]||DB.sql.insert('users',{id:'admin',email:LyraAuth.ADMIN_USER,salt:'',hash:'admin',credits:9999});
 Sess.start(u);window.lyrastriaServerSignedIn=true;window.dispatchEvent(new Event('lyrastria:authchange'));if((LyraAuth.session()||{}).mode==='local'&&window.LyraTrack)LyraTrack.log('admin-login',{email:'admin@'+LyraAuth.ADMIN_USER+'.local'});$('#authD').close();paintAuth();toast('Welcome back, admin');setTimeout(()=>{location.href='console.html'},350)}
$('#authF').onsubmit=async e=>{e.preventDefault();const err=$('#authErr');err.textContent='';
 if(!csrfOk(e.target)){err.textContent='Security token expired. Reload the page.';return}
 const email=$('#aE').value.trim().toLowerCase(),pw=$('#aP').value;
 if(mode==='login'&&email&&pw&&(LyraAuth.isAdminName(email)||email.includes('@'))){let ok=false;
  try{await busy($('#authGo'),async()=>{ok=await LyraAuth.tryAdmin(email,pw)})}catch(x){err.textContent=x.message;return}
  if(ok){await adminEntry(email,pw);return}
  if(LyraAuth.isAdminName(email)){err.textContent='Incorrect username or password.';return}}
 if(LyraAuth.isAdminName(email)){err.textContent='That username is reserved for the site admin.';return}
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){err.textContent='Enter a valid email address.';return}
 if(pw.length<8){err.textContent='Password needs at least 8 characters.';return}
 if(DB.kv.incr('rl:auth:'+email,60)>5){err.textContent='Too many attempts. Wait a minute and try again.';return}   // rate limit: 5 per minute
 await busy($('#authGo'),async()=>{const u=DB.sql.select('users',{email})[0];
  if(mode==='register'){if(u){err.textContent='That email already has an account. Log in instead.';return}await finishAuth(email,pw)}
  else if(!u||u.hash==='oauth'||u.hash==='admin'||await hashPw(pw,u.salt)!==u.hash){err.textContent='Email or password is incorrect.'}
  else await finishAuth(email,pw)})};

/* ---- Store ---- */
const inv=u=>DB.sql.select('user_stickers',{uid:u.id}).map(r=>r.pid);
const cartGet=u=>(DB.kv.get('cart:'+u.id)||[]).filter(id=>CATALOG.some(p=>p.id===id));
function renderShop(){const u=Sess.user();if(!u)return;const own=inv(u),cart=cartGet(u);
 $('#bal').textContent=u.credits+' credits';$('#cartBtn').textContent=`Cart (${cart.length})`;
 $('#shop').innerHTML=CATALOG.map(p=>{const o=own.includes(p.id),c=cart.includes(p.id);
  return `<article class="panel card">${p.svg()}<h3>${esc(p.name)} <span class="chip">${p.type}</span></h3><p>${esc(p.desc)}</p><div class="price"><span>${money(p.usd)}</span><b>${p.cr} cr</b></div>
  <button class="btn ${c?'':'pri'}" data-add="${p.id}">${c?'In cart':'Add to cart'}</button></article>`}).join('')}
$('#shop').onclick=async e=>{const u=Sess.user();if(!u)return;const a=e.target.closest('[data-add]'),d=e.target.closest('[data-dl]');
 if(a){const c=cartGet(u);if(!c.includes(a.dataset.add)){c.push(a.dataset.add);DB.kv.set('cart:'+u.id,c,86400)}renderShop();toast(c.includes(a.dataset.add)?'Added to cart':'Already in cart')}
 if(d)busy(d,async()=>{await wait(250);await download(CATALOG.find(p=>p.id===d.dataset.dl),d.dataset.f)})};
async function download(p,f){const s=p.svg();let url,name=p.id+'-'+p.name.toLowerCase().replace(/\W+/g,'-');
 if(f==='svg'){url=DB.blob.put(name+'.svg',s,'image/svg+xml');name+='.svg'}
 else{const img=new Image();await new Promise(r=>{img.onload=r;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.replace('<svg ','<svg width="1024" height="1024" '))});
  const c=document.createElement('canvas');c.width=c.height=1024;c.getContext('2d').drawImage(img,0,0,1024,1024);
  url=await new Promise(r=>c.toBlob(b=>r(URL.createObjectURL(b))));name+='.png'}
 const a=document.createElement('a');a.href=url;a.download=name;a.click()}
$('#daily').onclick=()=>{const u=Sess.user();if(DB.kv.get('daily:'+u.id)){toast('Already claimed. Come back tomorrow.');return}
 DB.sql.update('users',{id:u.id},{credits:u.credits+50});DB.kv.set('daily:'+u.id,1,86400);renderShop();toast('+50 Star Credits')};
$('#cartBtn').onclick=()=>{drawCart();setPay($('#payM').value);$('#cartD').showModal()};
$('#txnBtn').onclick=()=>{const u=Sess.user(),orders=DB.sql.select('orders',{uid:u.id}),tx=DB.sql.select('transactions').filter(t=>orders.some(o=>o.id===t.oid)).sort((a,b)=>{const oa=orders.find(o=>o.id===a.oid),ob=orders.find(o=>o.id===b.oid);return (ob?.at||0)-(oa?.at||0)});const box=$('#txnList');box.innerHTML=tx.length?tx.map(t=>{const o=orders.find(o=>o.id===t.oid),items=(o?.items||[]).map(id=>CATALOG.find(p=>p.id===id)?.name||id).join(', ');return `<article class="panel txn-record"><h3>${o?.at?new Date(o.at).toLocaleString():'Transaction'}</h3><p>${esc(items)}</p><p class="mono">${esc(t.method)} · ${esc(t.status)} · ${['card','gcash','maya'].includes(t.method)?money(t.amount):`${t.amount} credits`}</p></article>`}).join(''):'<p class="mut">No transactions yet. Complete a demo checkout to see it here.</p>';$('#txnD').showModal()};
/* Payment picker: the tiles and the dropdown stay in sync (demo only, nothing is charged). */
const PAY_INFO={credits:'Star Credits: spends your in-site balance. Nothing leaves your device.',gcash:'GCash (demo): shows how a wallet checkout would feel. No GCash account is contacted and no money moves.',maya:'Maya (demo): shows how a wallet checkout would feel. No Maya account is contacted and no money moves.',card:'Visa / Mastercard (demo): no card number is asked for or stored. A real gateway is needed for card payments.'};
function setPay(m,fromTile){const sel=$('#payM');if(![...sel.options].some(o=>o.value===m))m='credits';sel.value=m;
 $$('#paymentMarks .pay-opt').forEach(b=>{const on=(b.dataset.pay==='credits'&&m==='credits')||(b.dataset.pay==='gcash'&&m==='gcash')||(b.dataset.pay==='maya'&&m==='maya')||(m==='card'&&b.dataset.pay===(setPay.card||'card-visa'));b.setAttribute('aria-checked',String(on));b.tabIndex=on?0:-1});
 $('#payInfo').textContent=PAY_INFO[m];$('#payGo').textContent=m==='credits'?'Pay with Star Credits':'Pay with '+({gcash:'GCash',maya:'Maya',card:setPay.card==='card-mc'?'Mastercard':'Visa'}[m])+' (demo)';$('#payF').hidden=true;$('#payErr').textContent=''}
$('#paymentMarks').onclick=e=>{const b=e.target.closest('[data-pay]');if(!b)return;const k=b.dataset.pay;if(k.startsWith('card')){setPay.card=k;setPay('card',true)}else setPay(k,true)};
$('#paymentMarks').onkeydown=e=>{const tiles=$$('#paymentMarks .pay-opt'),i=tiles.indexOf(document.activeElement);if(i<0)return;let n=-1;if(e.key==='ArrowRight'||e.key==='ArrowDown')n=(i+1)%tiles.length;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')n=(i-1+tiles.length)%tiles.length;if(n<0)return;e.preventDefault();tiles[n].focus();tiles[n].click()};
$('#payM').onchange=()=>setPay($('#payM').value);setPay('credits');
function drawCart(){const u=Sess.user(),c=cartGet(u).map(id=>CATALOG.find(p=>p.id===id)).filter(Boolean);$('#payErr').textContent='';
 const usd=c.reduce((a,p)=>a+p.usd,0),cr=c.reduce((a,p)=>a+p.cr,0);
 $('#cartL').innerHTML=c.length?c.map(p=>`<div class="row"><span>${esc(p.name)}</span><span class="mono">${money(p.usd)} · ${p.cr} credits</span><button class="btn" data-rm="${p.id}">Remove</button></div>`).join('')+`<p class="mono"><b>Total ${money(usd)} or ${cr} Star Credits</b></p>`:'<p class="mut">Your cart is empty. Add something from the collection.</p>';
 $('#payGo').disabled=!c.length}
$('#cartL').onclick=e=>{const r=e.target.closest('[data-rm]');if(!r)return;const u=Sess.user();DB.kv.set('cart:'+u.id,cartGet(u).filter(i=>i!==r.dataset.rm),86400);drawCart();renderShop()};
$('#payGo').onclick=e=>busy(e.currentTarget,async()=>{const u=Sess.user(),err=$('#payErr');err.textContent='';if(!csrfOk($('#payF'))){err.textContent='Security token expired. Reload the page.';return}
 const items=cartGet(u).map(id=>CATALOG.find(p=>p.id===id)).filter(Boolean);if(!items.length){err.textContent='Your cart is empty. Add items before checkout.';$('#payGo').disabled=true;return}const phpTotal=items.reduce((a,p)=>a+Math.round(p.usd*PHP_RATE),0),cr=items.reduce((a,p)=>a+p.cr,0),method=$('#payM').value;
 if(method==='credits'&&u.credits<cr){err.textContent=`You need ${cr-u.credits} more credits. Claim daily credits or select a demo payment method.`;return}
 await wait(450);const oid='ord_'+rnd(5);DB.sql.insert('orders',{id:oid,uid:u.id,items:items.map(p=>p.id),usd:items.reduce((a,p)=>a+p.usd,0),peso:phpTotal,at:Date.now()});
 DB.sql.insert('transactions',{id:'txn_'+rnd(5),oid,method,amount:method==='credits'?cr:phpTotal,status:'demo-complete'});items.forEach(p=>DB.sql.insert('user_stickers',{uid:u.id,pid:p.id}));window.LyraTrack&&LyraTrack.log('purchase',{email:u.email,items:items.map(p=>p.name).join(', '),method,amount:method==='credits'?cr:phpTotal,currency:method==='credits'?'credits':'PHP',order:oid});if(method==='credits')DB.sql.update('users',{id:u.id},{credits:u.credits-cr});DB.kv.del('cart:'+u.id);$('#cartD').close();renderShop();toast('Demo checkout complete · '+items.map(p=>p.name).join(', ')+' · '+oid+' · no real payment was taken')});
/* ---- Navigation ---- */
$('#burger').onclick=()=>{const o=$('#links').classList.toggle('open');$('#burger').setAttribute('aria-expanded',o)};

/* ---- Search palette v2: page navigation + constellation selection, keyboard accessible ---- */
const routeItems=[['Home','home'],['Constellations','sky'],['Solar system simulator','solar'],['Gallery','gallery'],['Mission identity studio','avatar'],['Astronomy encyclopedia','facts'],['Collectibles store','store'],['Ideas notebook','ideas'],['Contact','contact'],['Socials','socials'],['Help & support','help'],['Log in / out','auth']];
const factItems=()=>typeof FACTS!=='undefined'?FACTS.map(f=>['Astronomy · '+f.name,'fact',f.name]):[];
const constellationItems=["Andromeda", "Antlia", "Apus", "Aquarius", "Aquila", "Ara", "Aries", "Auriga", "Boötes", "Caelum", "Camelopardalis", "Cancer", "Canes Venatici", "Canis Major", "Canis Minor", "Capricornus", "Carina", "Cassiopeia", "Centaurus", "Cepheus", "Cetus", "Chamaeleon", "Circinus", "Columba", "Coma Berenices", "Corona Australis", "Corona Borealis", "Corvus", "Crater", "Crux", "Cygnus", "Delphinus", "Dorado", "Draco", "Equuleus", "Eridanus", "Fornax", "Gemini", "Grus", "Hercules", "Horologium", "Hydra", "Hydrus", "Indus", "Lacerta", "Leo", "Leo Minor", "Lepus", "Libra", "Lupus", "Lynx", "Lyra", "Mensa", "Microscopium", "Monoceros", "Musca", "Norma", "Octans", "Ophiuchus", "Orion", "Pavo", "Pegasus", "Perseus", "Phoenix", "Pictor", "Pisces", "Piscis Austrinus", "Puppis", "Pyxis", "Reticulum", "Sagitta", "Sagittarius", "Scorpius", "Sculptor", "Scutum", "Serpens", "Sextans", "Taurus", "Telescopium", "Triangulum", "Triangulum Australe", "Tucana", "Ursa Major", "Ursa Minor", "Vela", "Virgo", "Volans", "Vulpecula"].map(n=>[n,'constellation',n]);
function palDraw(){const q=$('#palQ').value.trim().toLowerCase(),items=[...routeItems,...constellationItems.map(c=>['Constellation · '+c[0],c[1],c[2]]),...factItems()];$('#palL').replaceChildren();items.filter(c=>c[0].toLowerCase().includes(q)).slice(0,12).forEach(c=>{const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=c[0];b.onclick=()=>{$('#pal').close();if(c[1]==='auth')openAuth();else if(c[1]==='constellation'){go('sky');const sel=$('#skyZ');if(sel){sel.value=c[2];sel.dispatchEvent(new Event('change'));}}else if(c[1]==='fact'){go('facts');const q=$('#fQ');if(q){q.value=c[2];q.dispatchEvent(new Event('input'));}}else go(c[1]);};li.append(b);$('#palL').append(li);});if(!$('#palL').children.length){const li=document.createElement('li');li.textContent='No matching page or constellation';$('#palL').append(li);}}
function openPal(){$('#palQ').value='';palDraw();$('#pal').showModal();$('#palQ').focus();}
$('#palQ').oninput=palDraw;$('#palQ').onkeydown=e=>{if(e.key==='Enter')$('#palL button')?.click();if(e.key==='ArrowDown')$('#palL button')?.focus();};$('#kbd').onclick=openPal;addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPal();}});
// Social destination buttons: each user-configurable destination is saved locally and opens on click.
(()=>{const labels={instagram:'Instagram',youtube:'YouTube',x:'X / Twitter',other:'Other'};const key='lyrastria-social-links';let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
 document.querySelectorAll('[data-social]').forEach(btn=>{const id=btn.dataset.social,link=saved[id];btn.textContent=link?'Open '+labels[id]:'Set '+labels[id]+' link';btn.onclick=()=>{const current=saved[id]||'',input=prompt(`Enter the ${labels[id]} URL. Leave blank to clear it.`,current);if(input===null)return;if(!input.trim()){delete saved[id];localStorage.setItem(key,JSON.stringify(saved));btn.textContent='Set '+labels[id]+' link';return}let url;try{url=new URL(input.trim())}catch{toast('Please enter a complete URL starting with https://');return}if(!['https:','http:'].includes(url.protocol)){toast('Only web links are allowed.');return}saved[id]=url.href;localStorage.setItem(key,JSON.stringify(saved));btn.textContent='Open '+labels[id];window.open(url.href,'_blank','noopener,noreferrer')}})
})();
const status=()=>{const online=!!navigator.onLine&&(!!Sess.user()||!!window.lyrastriaServerSignedIn);const dot=$('#statusDot');dot?.classList.toggle('online',online);dot?.classList.toggle('offline',!online);$('#stat').textContent=online?'Observatory online · signed in':'Offline · log in to connect';};addEventListener('online',status);addEventListener('offline',status);addEventListener('lyrastria:authchange',status);status();

/* ---- Contact details (the form itself is handled in server-client.js) ---- */
$$('.js-mail').forEach(a=>{a.href='mailto:'+CONFIG.contactEmail;a.textContent=CONFIG.contactEmail});$$('.js-hq').forEach(e=>{e.textContent=CONFIG.hq});
$('#soc').innerHTML=CONFIG.social.map(([n,h])=>`<a class="chip" href="${esc(h)}">${esc(n)}</a>`).join('');

/* ---- Lightweight static background star canvas ---- */
(()=>{const c=$('#bg'),x=c.getContext('2d');let S=[];const fit=()=>{const d=Math.min(devicePixelRatio||1,1.25);c.width=Math.round(innerWidth*d);c.height=Math.round(innerHeight*d);c.style.width=innerWidth+'px';c.style.height=innerHeight+'px';x.setTransform(d,0,0,d,0,0);S=Array.from({length:72},(_,i)=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:.25+Math.random()*.8,a:.12+Math.random()*.38}));draw()};const draw=()=>{x.clearRect(0,0,innerWidth,innerHeight);for(const s of S){x.globalAlpha=s.a;x.fillStyle='#dbe5ff';x.beginPath();x.arc(s.x,s.y,s.r,0,Math.PI*2);x.fill()}x.globalAlpha=1};fit();addEventListener('resize',fit,{passive:true})})();
(async()=>{const u=Sess.user();if(u&&u.hash==='admin'&&!(await LyraAuth.check())){Sess.end()}paintAuth()})();
