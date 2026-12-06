'use strict';
/* auth-core.js — one admin sign-in used by the main "Log in" box, /admin and the admin console.
   1. If the Lyrastria server is running, the server checks the password (scrypt, HttpOnly cookie, CSRF).
   2. If there is no server (file:// or plain static hosting), the password is checked in the browser
      against a salted PBKDF2 hash, so admin login still works. Browser-only mode is for demos:
      run the server (node server.js) for real protection. */
(()=>{
const ADMIN_USER='isaw';
const SALT='02056171325f101078c48f41706eeb38',HASH='ee6a00f516d13b83075f2ce3beaba94f4340ad29fdccfca99883d1bce0427a5d',ITER=150000;
const KEY='lyra-admin',MAX_AGE=8*3600*1000;
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function pbkdf2(pw,saltHex){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:Uint8Array.from(saltHex.match(/../g).map(h=>parseInt(h,16))),iterations:ITER,hash:'SHA-256'},k,256))}
const rnd=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const read=()=>{try{const s=JSON.parse(sessionStorage.getItem(KEY)||'null');return s&&s.exp>Date.now()?s:null}catch{return null}};
const write=s=>{try{sessionStorage.setItem(KEY,JSON.stringify(s))}catch{}};
/* Talk to the server. Returns {offline:true} when there is no Lyrastria server behind this page. */
async function call(url,opts={},csrf=''){
 let r;try{r=await fetch(url,{...opts,headers:{'Content-Type':'application/json',...(csrf?{'X-CSRF-Token':csrf}:{}),...(opts.headers||{})}})}catch{return{offline:true}}
 if(!(r.headers.get('content-type')||'').includes('json'))return{offline:true};
 const j=await r.json().catch(()=>null);if(j===null)return{offline:true};return{ok:r.ok,status:r.status,json:j}}
function isAdminName(u){u=String(u||'').trim().toLowerCase();return u===ADMIN_USER}
async function login(user,pw){
 user=String(user||'').trim().toLowerCase();pw=String(pw||'');
 if(!user||!pw)throw Error('Enter the admin username and password.');
 const s=await call('/api/login',{method:'POST',body:JSON.stringify({email:user,password:pw})});
 if(!s.offline){
  if(!s.ok)throw Error(s.status===429?(s.json.error||'Too many attempts. Wait a minute.'):'Incorrect username or password.');
  if(s.json.user.role!=='admin'){await call('/api/logout',{method:'POST'},s.json.csrf);throw Error('That account is not an administrator.')}
  write({mode:'server',user:s.json.user.email,csrf:s.json.csrf,exp:Date.now()+MAX_AGE});return read()}
 /* no server: browser-only admin */
 if(user!==ADMIN_USER||await pbkdf2(pw,SALT)!==HASH)throw Error('Incorrect username or password.');
 write({mode:'local',user:ADMIN_USER,csrf:rnd(16),exp:Date.now()+MAX_AGE});return read()}
/* For the main Log in box: true = signed in as admin, false = not an admin attempt (carry on as guest). */
async function tryAdmin(user,pw){
 const u=String(user||'').trim().toLowerCase();
 if(isAdminName(u)){await login(u,pw);return true}
 if(u.includes('@')){const s=await call('/api/login',{method:'POST',body:JSON.stringify({email:u,password:pw})});
  if(!s.offline&&s.ok&&s.json.user.role==='admin'){write({mode:'server',user:s.json.user.email,csrf:s.json.csrf,exp:Date.now()+MAX_AGE});return true}
  if(!s.offline&&s.ok)await call('/api/logout',{method:'POST'},s.json.csrf)}
 return false}
async function logout(){const s=read();try{sessionStorage.removeItem(KEY)}catch{}if(s&&s.mode==='server')await call('/api/logout',{method:'POST'},s.csrf)}
/* Server sessions are re-checked with the server so a dead cookie never leaves a half signed-in admin. */
async function check(){const s=read();if(!s)return null;
 if(s.mode==='server'){const r=await call('/api/session');if(r.offline||!r.ok||!r.json.loggedIn||r.json.user.role!=='admin'){try{sessionStorage.removeItem(KEY)}catch{}return null}s.csrf=r.json.csrf||s.csrf;write(s)}
 return s}
window.LyraAuth={ADMIN_USER,login,tryAdmin,logout,check,session:read,isAdmin:()=>!!read(),isAdminName,call,pbkdf2,rnd};
})();
