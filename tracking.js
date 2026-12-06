// Records sign-ins and demo purchases so the admin can see them.
// With the server running they go to /api/track; without it they are kept in this browser (admin console reads both).
(()=>{
const KEY='lyra-activity';
function local(event,email,details){try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');a.push({event,email,details:{...details,source:'browser'},at:Date.now()});localStorage.setItem(KEY,JSON.stringify(a.slice(-500)))}catch(e){}}
function log(event,info){
  const o=info||{},email=String(o.email||'').slice(0,200),details={};
  for(const k of Object.keys(o))if(k!=='email')details[k]=typeof o[k]==='string'?o[k].slice(0,300):o[k];
  try{fetch('/api/track',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({event,email,details}),keepalive:true})
    .then(r=>{if(!r.ok||!(r.headers.get('content-type')||'').includes('json'))local(event,email,details)}).catch(()=>local(event,email,details))}catch(e){local(event,email,details)}
}
window.LyraTrack={log};
})();
