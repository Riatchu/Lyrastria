/* JPL "Keplerian Elements for Approximate Positions of the Major Planets", Table 1 (valid 1800-2050 AD).
   Each row: a(AU), e, I(deg), L(deg), long.peri(deg), long.node(deg), then per-century rates in the same order. Earth = EM barycentre. */
(function(g){'use strict';
const P=[
['Mercury',[0.38709927,0.20563593,7.00497902,252.25032350,77.45779628,48.33076593],[0.00000037,0.00001906,-0.00594749,149472.67411175,0.16047689,-0.12534081],'#a5a39e',4,'Smallest planet; its solar day lasts about 176 Earth days.'],
['Venus',[0.72333566,0.00677672,3.39467605,181.97909950,131.60246718,76.67984255],[0.00000390,-0.00004107,-0.00078890,58517.81538729,0.00268329,-0.27769418],'#d9bc8b',7,'A dense CO2 atmosphere makes it the hottest planet; it spins backwards.'],
['Earth',[1.00000261,0.01671123,-0.00001531,100.46457166,102.93768193,0],[0.00000562,-0.00004392,-0.01294668,35999.37244981,0.32327364,0],'#438ddd',7,'Our home planet, the only world known to host life.'],
['Mars',[1.52371034,0.09339410,1.84969142,-4.55343205,-23.94362959,49.55953891],[0.00001847,0.00007882,-0.00813131,19140.30268499,0.44441088,-0.29257343],'#d87551',5,'A cold desert world with the tallest volcano known, Olympus Mons.'],
['Jupiter',[5.20288700,0.04838624,1.30439695,34.39644051,14.72847983,100.47390909],[-0.00011607,-0.00013253,-0.00183714,3034.74612775,0.21252668,0.20469106],'#d3a77e',12,'The largest planet; its Great Red Spot is a storm wider than Earth.'],
['Saturn',[9.53667594,0.05386179,2.48599187,49.95424423,92.59887831,113.66242448],[-0.00125060,-0.00050991,0.00193609,1222.49362201,-0.41897216,-0.28867794],'#ddc58f',10,'A gas giant with broad icy rings; less dense than water.'],
['Uranus',[19.18916464,0.04725744,0.77263783,313.23810451,170.95427630,74.01692503],[-0.00196176,-0.00004397,-0.00242939,428.48202785,0.40805281,0.04240589],'#85d8dc',8,'An ice giant that rotates on its side (axial tilt about 98°).'],
['Neptune',[30.06992276,0.00859048,1.77004347,-55.12002969,44.96476227,131.78422574],[0.00026291,0.00005105,0.00035372,218.45945325,-0.32241464,-0.00508664],'#5275eb',8,'The windiest world, with supersonic storms; farthest planet from the Sun.']];
const R=Math.PI/180,mod=(x,m)=>((x%m)+m)%m;
function jd(ms){return ms/86400000+2440587.5}
/* Heliocentric ecliptic J2000 position in AU for planet row p at Julian date J. */
function pos(p,J){const T=(J-2451545)/36525,v=p[1].map((x,i)=>x+p[2][i]*T),a=v[0],e=v[1],I=v[2]*R,L=v[3],w=v[4],O=v[5]*R;
let M=mod(L-w+180,360)-180;M*=R;let E=M+e*Math.sin(M);for(let i=0;i<30;i++){const d=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));E-=d;if(Math.abs(d)<1e-12)break}
const xp=a*(Math.cos(E)-e),yp=a*Math.sqrt(1-e*e)*Math.sin(E),om=(w-v[5])*R,co=Math.cos(om),so=Math.sin(om),cO=Math.cos(O),sO=Math.sin(O),cI=Math.cos(I),sI=Math.sin(I);
return{x:(co*cO-so*sO*cI)*xp+(-so*cO-co*sO*cI)*yp,y:(co*sO+so*cO*cI)*xp+(-so*sO+co*cO*cI)*yp,z:(so*sI)*xp+(co*sI)*yp,a,e,I:v[2],E}}
/* Orbit outline at epoch J, sampled in eccentric anomaly. */
function path(p,J,n=180){const o=[],q=JSON.parse(JSON.stringify(p));for(let i=0;i<=n;i++){const E=i/n*2*Math.PI,T=(J-2451545)/36525,v=p[1].map((x,k)=>x+p[2][k]*T),a=v[0],e=v[1],I=v[2]*R,w=v[4],Om=v[5]*R,om=(w-v[5])*R,xp=a*(Math.cos(E)-e),yp=a*Math.sqrt(1-e*e)*Math.sin(E),co=Math.cos(om),so=Math.sin(om),cO=Math.cos(Om),sO=Math.sin(Om),cI=Math.cos(I);o.push([(co*cO-so*sO*cI)*xp+(-so*cO-co*sO*cI)*yp,(co*sO+so*cO*cI)*xp+(-so*sO+co*cO*cI)*yp])}return o}
g.LYRA_ORBITS={planets:P,jd,pos,path}})(typeof window!=='undefined'?window:globalThis);
