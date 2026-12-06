/* Gallery: real space photographs. Every card says exactly what its picture shows, using the caption that
   belongs to that image. No credits or outbound links; images only (no video). */
(()=>{
const grid=$('#galGrid');if(!grid)return;
const topics=['earth from space','aurora from space','nebula Hubble','spiral galaxy','Saturn Cassini','Jupiter Juno','Mars rover','Moon Apollo','Sun solar flare','star cluster Hubble','comet','James Webb telescope'];
const cards=topics.map((t,i)=>{const a=document.createElement('article');a.className='panel image-card';a.hidden=false;
 a.innerHTML=`<button type="button" class="gal-image-btn" data-idx="${i}" aria-label="View picture ${i+1} larger"><div class="gal-placeholder">Loading picture…</div></button><h3></h3><p class="gal-meta"></p><p class="gal-fact"></p>`;grid.append(a);return a});
const records=[],used=new Set();

/* Captions arrive as HTML with credit lines and "read more" tails. Keep only the sentences that describe the picture. */
function tidy(html){const d=new DOMParser().parseFromString(String(html||''),'text/html');const text=(d.body.textContent||'').replace(/\s+/g,' ').trim();
 const drop=/^(image |photo |video )?credits?\b|^(›|»)|read more|full (image|caption)|for more information|^learn more|https?:|www\./i;
 return (text.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g)||[]).map(x=>x.trim()).filter(x=>x&&!drop.test(x)).join(' ')}
const cut=(t,n)=>{if(t.length<=n)return t;const part=t.slice(0,n),end=Math.max(part.lastIndexOf('. '),part.lastIndexOf('! '),part.lastIndexOf('? '));return end>n*.5?part.slice(0,end+1):part.replace(/\s+\S*$/,'')+'…'};

async function load(topic,i){const card=cards[i];
 try{const r=await fetch('https://images-api.nasa.gov/search?q='+encodeURIComponent(topic)+'&media_type=image&page_size=12');if(!r.ok)throw 0;
  const items=((await r.json()).collection?.items||[]).filter(x=>x.links?.some(l=>l.rel==='preview')&&x.data?.[0]);
  const withText=items.filter(x=>tidy(x.data[0].description).length>=60);
  const fresh=x=>!used.has(x.data[0].nasa_id),chosen=withText.find(fresh)||items.find(fresh);if(!chosen)throw 0;
  const d=chosen.data[0];used.add(d.nasa_id);const thumb=chosen.links.find(l=>l.rel==='preview').href,fact=tidy(d.description),year=(d.date_created||'').slice(0,4),title=tidy(d.title)||topic;
  records[i]={thumb,full:thumb.replace('~thumb','~medium'),title,fact,year};
  card.querySelector('h3').textContent=title;
  card.querySelector('.gal-meta').textContent=year?'Taken or released in '+year:'';
  card.querySelector('.gal-fact').textContent=cut(fact,230)||'';
  const img=new Image();img.alt=title;img.loading='lazy';img.decoding='async';img.src=thumb;
  card.querySelector('.gal-image-btn').replaceChildren(img);
  card.querySelector('.gal-image-btn').setAttribute('aria-label','View “'+title+'” larger');
 }catch{card.hidden=true;if(cards.every(c=>c.hidden))grid.innerHTML='<p class="mut">Pictures could not be loaded right now. Check your connection and reload the page.</p>'}}
/* A few at a time, so a dozen downloads don't compete with the rest of the page. */
let next=0;const worker=async()=>{while(next<topics.length){const i=next++;await load(topics[i],i)}};Promise.all([worker(),worker(),worker()]);

let dlg=document.querySelector('#galleryLightbox');
if(!dlg){dlg=document.createElement('dialog');dlg.id='galleryLightbox';dlg.className='gallery-lightbox';dlg.setAttribute('aria-label','Picture viewer');
 dlg.innerHTML='<div class="gal-modal"><button type="button" class="btn gal-close">Close</button><img class="gal-full" alt=""><h3 class="gal-title"></h3><p class="gal-meta"></p><p class="gal-description"></p></div>';document.body.append(dlg);
 dlg.querySelector('.gal-close').onclick=()=>dlg.close();dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()})}
grid.addEventListener('click',e=>{const btn=e.target.closest('.gal-image-btn');const rec=btn&&records[Number(btn.dataset.idx)];if(!rec)return;
 const im=dlg.querySelector('.gal-full');im.onerror=()=>{im.onerror=null;im.src=rec.thumb};im.src=rec.full;im.alt=rec.title;
 dlg.querySelector('.gal-title').textContent=rec.title;dlg.querySelector('.gal-meta').textContent=rec.year?'Taken or released in '+rec.year:'';
 dlg.querySelector('.gal-description').textContent=cut(rec.fact,1200);dlg.showModal()});
})();
