(()=>{const $=s=>document.querySelector(s);const err=t=>{$('#loginError').textContent=t};
(async()=>{try{if(await LyraAuth.check())location.replace('console.html')}catch{}})();
$('#adminLogin').onsubmit=async e=>{e.preventDefault();err('');const f=new FormData(e.target),b=e.target.querySelector('button');b.disabled=true;
 try{await LyraAuth.login(f.get('email'),f.get('password'));location.href='console.html'}catch(x){err(x.message)}finally{b.disabled=false}};
})();
