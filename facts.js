'use strict';
/* facts.js — astronomy knowledge base. Records are seeded into DB.doc collection 'facts' (Mongo/Firestore slot),
   then every view reads them back through the database interface. Figures are rounded published values. */
const FACTS=[
{id:'comet-anatomy',cat:'Comets',name:'Comet anatomy',sum:'A comet nucleus is a few-km "dirty snowball" of water ice, frozen CO and CO₂, dust and silicates. Near the Sun, ice sublimates into a coma and two tails form.',
 stats:{Nucleus:'0.1–50 km',Coma:'up to ~10⁶ km',Tails:'up to ~10⁸ km'},
 notes:['Both tails point away from the Sun, not backward along the orbit: the ion (plasma) tail is pushed straight by the solar wind, the dust tail is pushed by radiation pressure and curves along the orbit.','Short-period comets (<200 yr) come mostly from the Kuiper belt and scattered disk; long-period comets arrive from the Oort cloud, thought to reach ~2,000–100,000+ AU.','The Oort cloud has never been imaged directly; it is inferred from comet orbits.']},
{id:'halley',cat:'Comets',name:'1P/Halley',sum:'The best-known short-period comet, visible to the naked eye every 75–76 years.',
 stats:{Period:'≈75–76 yr',Nucleus:'≈15 × 8 km','Last perihelion':'9 Feb 1986','Next perihelion':'2061'},
 notes:['Giotto (ESA) flew within about 600 km of the nucleus in 1986 and found it darker than coal.','Its orbit is retrograde: it circles the Sun opposite to the planets.']},
{id:'hale-bopp',cat:'Comets',name:'C/1995 O1 Hale–Bopp',sum:'A long-period comet with an unusually large nucleus, visible to the naked eye for about 18 months.',
 stats:{Period:'≈2,500 yr',Nucleus:'≈40–80 km (estimated)',Perihelion:'1 Apr 1997 (0.91 AU)'},
 notes:['It showed distinct white dust and blue ion tails and was one of the first comets with sodium tail detected.']},
{id:'67p',cat:'Comets',name:'67P/Churyumov–Gerasimenko',sum:'Jupiter-family comet visited by ESA\'s Rosetta, the first mission to orbit a comet and land on one.',
 stats:{Period:'6.45 yr',Nucleus:'≈4.3 km long, two lobes','Rosetta arrival':'Aug 2014','Philae landing':'12 Nov 2014'},
 notes:['Its two-lobed shape likely came from a low-speed merger of two bodies.','Rosetta measured water with a deuterium ratio different from Earth\'s oceans, complicating the idea that comets alone delivered Earth\'s water.']},
{id:'asteroid-classes',cat:'Asteroids',name:'Asteroid classes and zones',sum:'Most asteroids orbit between Mars and Jupiter (2.1–3.3 AU). Spectral types trace composition.',
 stats:{'C-type':'carbonaceous, dark, ~75% of known','S-type':'silicaceous (stony), ~17%','M-type':'metal-rich, rarer',Belt:'2.1–3.3 AU'},
 notes:['Near-Earth asteroids (NEAs) have perihelion under 1.3 AU; subgroups include Atira, Aten, Apollo and Amor.','Jupiter Trojans share Jupiter\'s orbit near the L4 and L5 points; NASA\'s Lucy mission is visiting them.','The belt\'s total mass is under 1/20 of the Moon\'s. It is mostly empty space.','Most small asteroids are rubble piles covered by regolith, loose broken rock and dust.']},
{id:'ceres',cat:'Asteroids',name:'1 Ceres',sum:'The largest object in the main belt and the only dwarf planet in the inner solar system.',
 stats:{Diameter:'≈940 km',Orbit:'2.77 AU · 4.6 yr',Type:'C-like dwarf planet','Visited by':'Dawn (2015–2018)'},
 notes:['Bright spots in Occator Crater are sodium carbonate and other salts left from briny liquid that reached the surface.']},
{id:'vesta',cat:'Asteroids',name:'4 Vesta',sum:'A differentiated protoplanet with a metal core, mantle and basaltic crust.',
 stats:{'Mean diameter':'≈525 km',Orbit:'2.36 AU · 3.63 yr',Type:'V (basaltic)','Visited by':'Dawn (2011–2012)'},
 notes:['The Rheasilvia impact basin is about 500 km wide. Debris from it is the likely source of HED meteorites found on Earth.']},
{id:'eros',cat:'Asteroids',name:'433 Eros',sum:'The first near-Earth asteroid discovered (1898) and the first orbited and landed on by a spacecraft.',
 stats:{Size:'≈34 × 11 × 11 km',Orbit:'1.46 AU · 1.76 yr',Type:'S-type (Amor)','NEAR Shoemaker landing':'12 Feb 2001'}, notes:['Its orbit crosses Mars\'s but does not currently reach Earth\'s.']},
{id:'bennu',cat:'Asteroids',name:'101955 Bennu',sum:'A carbonaceous near-Earth asteroid shaped like a spinning top, sampled by OSIRIS-REx.',
 stats:{Diameter:'≈490 m',Orbit:'1.126 AU · 1.2 yr',Type:'B (carbonaceous)','Sample returned':'24 Sep 2023'},
 notes:['Returned material contains carbon-rich compounds and hydrated minerals, including amino acids.','It has a small chance of Earth impact in the 2180s, roughly 1 in 2,700 cumulatively.']},
{id:'ryugu',cat:'Asteroids',name:'162173 Ryugu',sum:'A dark, carbon-rich near-Earth asteroid explored by JAXA\'s Hayabusa2.',
 stats:{Diameter:'≈900 m',Orbit:'1.19 AU · 1.3 yr',Type:'Cb (C-type)','Sample returned':'Dec 2020 (≈5.4 g)'}, notes:['Hayabusa2 fired a copper impactor to expose subsurface material for sampling.']},
{id:'lifecycle',cat:'Stars',name:'Stellar lifecycle',sum:'A star forms from a collapsing gas cloud and spends most of its life fusing hydrogen into helium in its core.',
 stats:{Protostar:'contracts, not yet fusing H','Main sequence':'core hydrogen fusion',Low_mass_end:'red giant → white dwarf','High_mass_end':'supergiant → supernova → neutron star or black hole'},
 notes:['Mass sets destiny. Stars below ~8 solar masses end as white dwarfs; heavier stars explode, leaving a neutron star or, above roughly 20–25 solar masses, usually a black hole.','Lifetime shrinks sharply with mass: the Sun lives ~10 billion years, a 20-solar-mass star only a few million.','On the Hertzsprung–Russell diagram, luminosity is plotted against temperature. Main-sequence stars form a diagonal band, giants sit upper right, white dwarfs lower left.','Luminosity follows L = 4πR²σT⁴: a cool star can still be extremely bright if it is huge.']},
{id:'sun',cat:'Stars',name:'The Sun',sum:'A G2V main-sequence star about halfway through its hydrogen-burning life.',
 stats:{Class:'G2 V','Surface temp':'5,772 K',Mass:'1 M☉ (1.989×10³⁰ kg)',Age:'≈4.6 billion yr',Light_travel:'8 min 20 s to Earth'},
 notes:['It converts roughly 4 million tonnes of mass to energy every second.','In ~5 billion years it will become a red giant, then shed its envelope as a planetary nebula, leaving a white dwarf.']},
{id:'sirius',cat:'Stars',name:'Sirius',sum:'The brightest star in the night sky and a binary system.',
 stats:{Magnitude:'−1.46',Class:'A1 V + DA white dwarf',Distance:'8.6 ly',Luminosity:'≈25 L☉',Binary_period:'≈50 yr'},
 notes:['Sirius B was among the first white dwarfs identified: roughly 1 solar mass squeezed to about Earth\'s size.']},
{id:'betelgeuse',cat:'Stars',name:'Betelgeuse',sum:'A red supergiant in Orion that will end as a core-collapse supernova.',
 stats:{Class:'M1–M2 Ia–Iab',Distance:'≈550–700 ly',Radius:'≈700–900 R☉',Variability:'semi-regular, mag 0.0–1.6'},
 notes:['It dimmed sharply in 2019–2020 (the "Great Dimming"), attributed to a cooler dust cloud ejected from its surface.','It is expected to explode within roughly 100,000 years; it poses no danger to Earth.']},
{id:'polaris',cat:'Stars',name:'Polaris',sum:'The current north pole star and a Cepheid variable in a multiple system.',
 stats:{Magnitude:'≈1.98 (varies ~0.03)',Class:'F7 Ib',Distance:'≈430–445 ly',Pulsation:'≈3.97 d'},
 notes:['It sits within a degree of the north celestial pole. Precession will bring it closest around the year 2100 and then carry the pole away over millennia.','It is not the brightest star in the sky, a common misconception.']},
{id:'proxima',cat:'Stars',name:'Proxima Centauri',sum:'The closest known star to the Sun, a small flare-prone red dwarf.',
 stats:{Class:'M5.5 Ve',Distance:'4.246 ly',Mass:'≈0.12 M☉',Magnitude:'11.1 (not naked-eye)'},
 notes:['It orbits the Alpha Centauri A/B pair. Its planet Proxima b has a minimum mass of ~1.07 Earth masses and a 11.2-day orbit in the habitable zone, but flares may strip its atmosphere.']},
{id:'trappist1',cat:'Exoplanets',name:'TRAPPIST-1',sum:'An ultracool red dwarf with seven roughly Earth-sized planets, three in the habitable zone.',
 stats:{Distance:'≈40 ly',Planets:'7 (b–h)',Star_mass:'≈0.09 M☉','Orbits':'1.5 to 19 days'},
 notes:['The inner planets are in a resonant chain. JWST observations of planets b and c suggest thin or absent atmospheres.']},
{id:'orion-nebula',cat:'Nebulae',name:'Orion Nebula (M42)',sum:'The nearest massive star-forming region, visible to the naked eye as the middle "star" of Orion\'s sword.',
 stats:{Distance:'≈1,340 ly',Width:'≈24 ly',Type:'Emission nebula',Cluster:'Trapezium'},
 notes:['Ultraviolet from the Trapezium stars ionizes the hydrogen, producing the red Hα glow. Hundreds of protoplanetary discs have been imaged in it.']},
{id:'galactic-center',cat:'Cosmology',name:'Galactic Center & Sagittarius A*',sum:'The Milky Way\'s core lies toward Sagittarius, hidden from optical view by dust.',
 stats:{Distance:'≈26,000 ly','Sgr A* mass':'≈4.3 million M☉',Direction:'RA 17h 46m · Dec −29°'},
 notes:['Stars orbiting Sgr A* were tracked for decades, earning the 2020 Nobel Prize in Physics for Genzel and Ghez. The Event Horizon Telescope imaged its shadow in 2022.','The Sagittarius "teapot" points roughly toward this direction.']},
{id:'universe',cat:'Cosmology',name:'Age and expansion of the universe',sum:'The universe is about 13.8 billion years old and expanding.',
 stats:{Age:'≈13.8 Gyr','Hubble constant':'≈67–73 km/s/Mpc',CMB_temp:'2.725 K',Composition:'~5% matter, ~27% dark matter, ~68% dark energy'},
 notes:['Early-universe (CMB) and local distance-ladder measurements of the Hubble constant disagree: the "Hubble tension" remains unresolved.']}];

/* ---- Encyclopedia pictures: fixed, hand-matched NASA images (see fact-images.js). Image credits are listed on the About page. ---- */
function loadImg(box,rec,alt,onOk){let i=0;const im=new Image();im.alt=alt;im.decoding='async';im.referrerPolicy='no-referrer';
 im.onload=()=>onOk(im);im.onerror=()=>{i++;if(i<rec.src.length)im.src=rec.src[i];else box.remove()};im.src=rec.src[0]}
function hydrateFactImages(){document.querySelectorAll('#fGrid [data-fimg]:not([data-done])').forEach(n=>{n.dataset.done='1';const rec=FACT_IMAGES[n.dataset.fimg];if(!rec){n.remove();return}
 loadImg(n,rec,rec.t,im=>{im.loading='lazy';n.replaceChildren(im)})})}

(()=>{DB.doc.all=DB.doc.all||(c=>Object.values(LS.g('doc:'+c,{})));
 if(DB.kv.get('facts:v')!==3){FACTS.forEach(f=>DB.doc.put('facts',f.id,f));DB.kv.set('facts:v',3)}
 const all=()=>DB.doc.all('facts'),lab=k=>k.replace(/_/g,' '),pick=new Set(),cats=['All',...new Set(FACTS.map(f=>f.cat))];
 $('#fC').innerHTML=cats.map(c=>`<option>${c}</option>`).join('');
 const dl=o=>'<dl class="stats">'+Object.entries(o).map(([k,v])=>`<dt>${esc(lab(k))}</dt><dd>${esc(v)}</dd>`).join('')+'</dl>';
 function draw(){const q=$('#fQ').value.toLowerCase(),c=$('#fC').value,r=all().filter(f=>(c==='All'||f.cat===c)&&JSON.stringify(f).toLowerCase().includes(q));
  $('#fGrid').innerHTML=r.length?r.map(f=>`<article class="panel card"><div class="fact-img" data-fimg="${f.id}" aria-hidden="true"></div><span class="chip">${f.cat}</span><h3>${esc(f.name)}</h3><p>${esc(f.sum)}</p><div class="row"><button class="btn" data-open="${f.id}">Fact sheet</button><label class="cmp"><input type="checkbox" data-cmp="${f.id}" ${pick.has(f.id)?'checked':''}> Compare</label></div></article>`).join(''):'<p class="mut">No entries match.</p>';
  $('#fCmp').textContent=`Compare selected (${pick.size})`;$('#fCmp').disabled=pick.size<2;hydrateFactImages()}
 $('#fQ').oninput=$('#fC').onchange=draw;
 $('#fGrid').onclick=e=>{const o=e.target.closest('[data-open]');if(!o)return;const f=DB.doc.get('facts',o.dataset.open);
  $('#fDc').innerHTML=`<div class="fact-hero" id="factHero"></div><h2>${esc(f.name)}</h2><span class="chip">${f.cat}</span><p class="fact-sum">${esc(f.sum)}</p>${dl(f.stats)}<ul class="notes">${f.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`;$('#fD').showModal();const rec=FACT_IMAGES[f.id],h=$('#factHero');if(rec&&h)loadImg(h,rec,rec.t,im=>{const c=document.createElement('div');c.textContent=rec.t;h.replaceChildren(im,c)})};
 $('#fGrid').onchange=e=>{const c=e.target.closest('[data-cmp]');if(!c)return;if(c.checked){if(pick.size>=3){c.checked=false;toast('Compare up to three entries.');return}pick.add(c.dataset.cmp)}else pick.delete(c.dataset.cmp);draw()};
 $('#fCmp').onclick=()=>{const fs=[...pick].map(id=>DB.doc.get('facts',id)),keys=[...new Set(fs.flatMap(f=>Object.keys(f.stats)))];
  $('#fDc').innerHTML=`<h2>Comparison</h2><div class="table-scroll"><table class="cmpT"><thead><tr><th></th>${fs.map(f=>`<th>${esc(f.name)}</th>`).join('')}</tr></thead><tbody>${keys.map(k=>`<tr><th>${esc(lab(k))}</th>${fs.map(f=>`<td>${esc(f.stats[k]??'—')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;$('#fD').showModal()};
 draw();
 const hf=FACTS[Math.floor(Math.random()*FACTS.length)];if($('#homeFact'))$('#homeFact').innerHTML=`<span class="chip">${hf.cat}</span><h3>${esc(hf.name)}</h3><p>${esc(hf.sum)}</p><a class="btn" href="#/facts">Open encyclopedia</a>`})();
