'use strict';
/* router.js — hash routes (#/constellations …). One view is visible at a time; links are real anchors. */
const R={'':'home',constellations:'sky',simulator:'solar',gallery:'gallery',astronaut:'avatar',facts:'facts',store:'store',contact:'contact',ideas:'ideas',socials:'socials',help:'help',about:'about'};
const T={sky:'Constellations',solar:'Simulator',gallery:'Gallery',avatar:'Astronaut',facts:'Facts',store:'Store',contact:'Contact',ideas:'Ideas',socials:'Socials',help:'Help',about:'About'};
const go=id=>{location.hash='#/'+Object.keys(R).find(k=>R[k]===id);route()};
let curView=null,lastHash='#/';
function route(){const id=R[location.hash.replace(/^#\/?/,'').split(/[/?]/)[0]]||'home';if(id!=='help')lastHash=location.hash||'#/';
 $$('main>.view').forEach(v=>{v.hidden=v.id!==id;v.classList.remove('view-active');if(v.id===id)v.classList.add('view-active')});
 $$('#links a').forEach(a=>{const on=R[a.getAttribute('href').slice(2)]===id;a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 document.title=(id==='home'?'':T[id]+' · ')+"Lyrastria · Space Observatory";
 $('#links').classList.remove('open');
 if(curView!==id){scrollTo(0,0);if(curView){const h=$('#'+id+' h1,#'+id+' h2');h&&(h.tabIndex=-1,h.focus({preventScroll:true}))}curView=id;dispatchEvent(new Event('resize'));dispatchEvent(new Event('lyrastria:viewchange'))}}
// No repeated Home/back links on content pages; primary navigation is the page switcher.

addEventListener('hashchange',route);route();
/* Help is a normal page: the Close button, Escape key and any nav link all leave it. */
function closeHelp(){location.hash=lastHash&&lastHash!=='#/help'?lastHash:'#/'}
document.getElementById('helpClose')?.addEventListener('click',closeHelp);
addEventListener('keydown',e=>{if(e.key==='Escape'&&curView==='help'&&!document.querySelector('dialog[open]'))closeHelp()});
/* Live observatory clock: UTC, Julian Date and Greenwich mean sidereal time (low-precision formula, error < 0.1 s). */
const sx=h=>{const m=((h%24)+24)%24,H=Math.floor(m),M=Math.floor((m-H)*60),S=Math.floor(((m-H)*60-M)*60);return[H,M,S].map(n=>String(n).padStart(2,'0')).join(':')};
setInterval(function t(){const n=Date.now(),jd=n/864e5+2440587.5,d=jd-2451545;if(!$('#clk'))return;
 $('#clk').innerHTML=`UTC ${new Date(n).toISOString().slice(11,19)}<br>JD ${jd.toFixed(4)}<br>GMST ${sx(18.697374558+24.06570982441908*d)}`;return t}(),1000);
