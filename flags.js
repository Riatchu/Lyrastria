'use strict';
/* flags.js: vector flags for the astronaut studio. Every flag is drawn in a 30 x 20 box, so any flag can be added in one line.
   FLAG_LIST is [code, name, drawing]. 'none' has no drawing. Simplified but recognisable; colours follow the official flags. */
const FLAG_LIST=(()=>{
const R=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`,
 C=(x,y,r,f,s)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${s?` stroke="${s[0]}" stroke-width="${s[1]}"`:''}/>`,
 P=(pts,f)=>`<polygon points="${pts}" fill="${f}"/>`,
 L=(d,s,w)=>`<path d="${d}" stroke="${s}" stroke-width="${w}" fill="none"/>`,
 f2=n=>Math.round(n*100)/100,
 ST=(cx,cy,r,f,n=5,ratio=.382,stroke)=>{const p=[];for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,rr=i%2?r*ratio:r;p.push(f2(cx+rr*Math.cos(a))+','+f2(cy+rr*Math.sin(a)))}return `<polygon points="${p.join(' ')}" fill="${f}"${stroke?` stroke="${stroke[0]}" stroke-width="${stroke[1]}"`:''}/>`},
 PENTA=(cx,cy,r,s,w)=>{const p=[0,2,4,1,3].map(i=>{const a=-Math.PI/2+i*2*Math.PI/5;return f2(cx+r*Math.cos(a))+','+f2(cy+r*Math.sin(a))});return `<polygon points="${p.join(' ')}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linejoin="miter"/>`},
 bands=(ws,cols,vert)=>{const t=ws.reduce((a,b)=>a+b,0);let o=0;return cols.map((c,i)=>{const s=ws[i]/t*(vert?30:20),r=vert?R(f2(o),0,f2(s+.05),20,c):R(0,f2(o),30,f2(s+.05),c);o+=s;return r}).join('')},
 H=(...c)=>bands(c.map(()=>1),c,false),V=(...c)=>bands(c.map(()=>1),c,true),
 crescent=(x,y,r,f,bg,dx,dy,r2)=>C(x,y,r,f)+C(x+dx,y+dy,r2,bg),
 UJ=(x,y,w,h)=>`<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 30 20" preserveAspectRatio="none">${R(0,0,30,20,'#012169')+L('M0 0L30 20M30 0L0 20','#fff',4)+L('M0 0L30 20M30 0L0 20','#c8102e',1.5)+R(12,0,6,20,'#fff')+R(0,7,30,6,'#fff')+R(13,0,4,20,'#c8102e')+R(0,8,30,4,'#c8102e')}</svg>`,
 cross=(bg,x,c1,t1,c2,t2)=>R(0,0,30,20,bg)+R(x,0,t1,20,c1)+R(0,10-t1/2,30,t1,c1)+(c2?R(x+(t1-t2)/2,0,t2,20,c2)+R(0,10-t2/2,30,t2,c2):''),
 ring=(cx,cy,r,n,fn)=>Array.from({length:n},(_,i)=>{const a=-Math.PI/2+i*2*Math.PI/n;return fn(f2(cx+r*Math.cos(a)),f2(cy+r*Math.sin(a)),a)}).join('');
const us=Array.from({length:13},(_,i)=>R(0,f2(i*20/13),30,f2(20/13+.05),i%2?'#fff':'#b22234')).join('')+R(0,0,13,f2(7*20/13),'#3c3b6e')+Array.from({length:20},(_,i)=>C(f2(1.6+(i%5)*2.4),f2(1.5+Math.floor(i/5)*2.1),.55,'#fff')).join('');
const my=Array.from({length:14},(_,i)=>R(0,f2(i*20/14),30,f2(20/14+.05),i%2?'#fff':'#cc0001')).join('')+R(0,0,15,f2(8*20/14),'#010066')+crescent(5.3,4.6,3.2,'#fc0','#010066',1,0,2.6)+ST(10,4.6,2.1,'#fc0',14,.5);
const sg=H('#ef3340','#fff')+crescent(6,5,3.8,'#fff','#ef3340',1.5,0,3.5)+ring(10.6,5.2,2.3,5,(x,y)=>ST(x,y,.9,'#fff'));
const in_=H('#ff9933','#fff','#138808')+C(15,10,2.7,'none',['#000080',.5])+ring(15,10,2.7,12,(x,y,a)=>L(`M15 10L${x} ${y}`,'#000080',.25))+C(15,10,.5,'#000080');
const kr=R(0,0,30,20,'#fff')+`<path d="M10 10A5 5 0 0 1 20 10Z" fill="#cd2e3a"/><path d="M10 10A5 5 0 0 0 20 10Z" fill="#0047a0"/>`+C(12.5,10,2.5,'#cd2e3a')+C(17.5,10,2.5,'#0047a0')+[[4.6,3.8,-34],[25.4,3.8,34],[4.6,16.2,34],[25.4,16.2,-34]].map(([x,y,r])=>`<g transform="translate(${x} ${y}) rotate(${r})">${R(-2.2,-1.5,4.4,.7,'#000')+R(-2.2,-.35,4.4,.7,'#000')+R(-2.2,.8,4.4,.7,'#000')}</g>`).join('');
const za=R(0,0,30,10,'#e03c31')+R(0,10,30,10,'#001489')+L('M0 0L11 10L0 20M11 10H30','#fff',6.2)+P('0,1.2 0,18.8 10.8,10','#ffb81c')+L('M0 0L11 10L0 20M11 10H30','#007749',3.4)+P('0,3.4 0,16.6 7.8,10','#000');
const gr=Array.from({length:9},(_,i)=>R(0,f2(i*20/9),30,f2(20/9+.05),i%2?'#fff':'#0d5eaf')).join('')+R(0,0,f2(5*20/9),f2(5*20/9),'#0d5eaf')+R(f2(5*20/9/2-1.1),0,2.2,f2(5*20/9),'#fff')+R(0,f2(5*20/9/2-1.1),f2(5*20/9),2.2,'#fff');
const eu=R(0,0,30,20,'#003399')+ring(15,10,6.4,12,(x,y)=>ST(x,y,1.1,'#fc0'));
const un=R(0,0,30,20,'#5b92e5')+C(15,10,6.3,'none',['#fff',1.2])+C(15,10,3.2,'none',['#fff',.7])+L('M15 3.7V16.3M8.7 10H21.3','#fff',.7);
const list=[
['none','No flag',null],
['ph','Philippines',H('#0038a8','#ce1126')+P('0,0 17,10 0,20','#fff')+C(5.2,10,2.4,'#fcd116')+ring(5.2,10,3.6,8,(x,y)=>L(`M5.2 10L${x} ${y}`,'#fcd116',.5))+ST(1.9,2.8,1.4,'#fcd116')+ST(1.9,17.2,1.4,'#fcd116')+ST(13,10,1.4,'#fcd116')],
['us','United States',us],
['gb','United Kingdom',UJ(0,0,30,20)],
['ca','Canada',R(0,0,30,20,'#fff')+R(0,0,7.5,20,'#d80621')+R(22.5,0,7.5,20,'#d80621')+P('15,3.5 16.4,7 19.5,6 18.4,9.6 21,10.5 17.2,13 17.6,14.6 15.6,14.2 15.6,17 14.4,17 14.4,14.2 12.4,14.6 12.8,13 9,10.5 11.6,9.6 10.5,6 13.6,7','#d80621')],
['au','Australia',R(0,0,30,20,'#012169')+UJ(0,0,15,10)+ST(7.5,15.2,3,'#fff',7,.5)+ST(22.5,3.4,1.5,'#fff',7,.5)+ST(19.6,8.4,1.5,'#fff',7,.5)+ST(25.6,8.8,1.5,'#fff',7,.5)+ST(22.5,16,1.5,'#fff',7,.5)+ST(23.6,11.8,.8,'#fff')],
['nz','New Zealand',R(0,0,30,20,'#012169')+UJ(0,0,15,10)+ST(22.3,4,1.7,'#cc142b',5,.4,['#fff',.4])+ST(18.2,9,1.7,'#cc142b',5,.4,['#fff',.4])+ST(25.8,8.6,1.7,'#cc142b',5,.4,['#fff',.4])+ST(22.3,15.8,1.9,'#cc142b',5,.4,['#fff',.4])],
['jp','Japan',R(0,0,30,20,'#fff')+C(15,10,6,'#bc002d')],
['kr','South Korea',kr],
['cn','China',R(0,0,30,20,'#de2910')+ST(5.4,5.2,3.3,'#ffde00')+ST(10.8,2,1.1,'#ffde00')+ST(12.8,4.3,1.1,'#ffde00')+ST(12.8,7.2,1.1,'#ffde00')+ST(10.8,9.4,1.1,'#ffde00')],
['in','India',in_],
['id','Indonesia',H('#ce1126','#fff')],
['sg','Singapore',sg],
['my','Malaysia',my],
['th','Thailand',bands([1,1,2,1,1],['#a51931','#f4f5f8','#2d2a4a','#f4f5f8','#a51931'])],
['vn','Vietnam',R(0,0,30,20,'#da251d')+ST(15,10.4,6.2,'#ff0')],
['pk','Pakistan',R(0,0,30,20,'#01411c')+R(0,0,7.5,20,'#fff')+crescent(18.6,10,5.3,'#fff','#01411c',1.5,-.9,4.5)+ST(22.4,6.6,1.9,'#fff')],
['bd','Bangladesh',R(0,0,30,20,'#006a4e')+C(13.5,10,6,'#f42a41')],
['fr','France',V('#0055a4','#fff','#ef4135')],
['de','Germany',H('#000','#dd0000','#ffce00')],
['it','Italy',V('#009246','#fff','#ce2b37')],
['es','Spain',bands([1,2,1],['#aa151b','#f1bf00','#aa151b'])],
['pt','Portugal',R(0,0,12,20,'#006600')+R(12,0,18,20,'#ff0000')+C(12,10,3.6,'#ffe000')+C(12,10,2.4,'#ff0000')+C(12,10,1.2,'#fff')],
['nl','Netherlands',H('#ae1c28','#fff','#21468b')],
['be','Belgium',V('#000','#fdda24','#ef3340')],
['ch','Switzerland',R(0,0,30,20,'#d52b1e')+R(13,4,4,12,'#fff')+R(9,8,12,4,'#fff')],
['at','Austria',H('#ed2939','#fff','#ed2939')],
['se','Sweden',cross('#006aa7',9,'#fecc00',4)],
['no','Norway',cross('#ba0c2f',8,'#fff',6,'#00205b',3)],
['dk','Denmark',cross('#c8102e',9,'#fff',3)],
['fi','Finland',cross('#fff',8,'#003580',4)],
['is','Iceland',cross('#02529c',7,'#fff',5,'#dc1e35',2.4)],
['ie','Ireland',V('#169b62','#fff','#ff883e')],
['pl','Poland',H('#fff','#dc143c')],
['cz','Czechia',H('#fff','#d7141a')+P('0,0 15,10 0,20','#11457e')],
['hu','Hungary',H('#ce2939','#fff','#477050')],
['ro','Romania',V('#002b7f','#fcd116','#ce1126')],
['ua','Ukraine',H('#0057b7','#ffd700')],
['ru','Russia',H('#fff','#0039a6','#d52b1e')],
['tr','Türkiye',R(0,0,30,20,'#e30a17')+crescent(11.2,10,5,'#fff','#e30a17',1.4,0,4)+ST(16.4,10,2.4,'#fff')],
['gr','Greece',gr],
['il','Israel',R(0,0,30,20,'#fff')+R(0,2,30,2.8,'#0038b8')+R(0,15.2,30,2.8,'#0038b8')+`<polygon points="15,5.4 19.4,13 10.6,13" fill="none" stroke="#0038b8" stroke-width=".7"/><polygon points="15,14.6 10.6,7 19.4,7" fill="none" stroke="#0038b8" stroke-width=".7"/>`],
['ae','United Arab Emirates',R(0,0,8,20,'#ff0000')+R(8,0,22,6.7,'#00732f')+R(8,6.7,22,6.7,'#fff')+R(8,13.4,22,6.7,'#000')],
['eg','Egypt',H('#ce1126','#fff','#000')+C(15,10,1.9,'#c09300')],
['za','South Africa',za],
['ng','Nigeria',V('#008751','#fff','#008751')],
['ma','Morocco',R(0,0,30,20,'#c1272d')+PENTA(15,10.4,4.4,'#006233',.8)],
['br','Brazil',R(0,0,30,20,'#009b3a')+P('15,1.6 28,10 15,18.4 2,10','#fedf00')+C(15,10,4.4,'#002776')+L('M10.7 9Q15 7.6 19.3 11','#fff',.8)],
['ar','Argentina',H('#74acdf','#fff','#74acdf')+C(15,10,1.9,'#f6b40e')+ring(15,10,2.9,16,(x,y)=>L(`M15 10L${x} ${y}`,'#f6b40e',.2))],
['mx','Mexico',V('#006847','#fff','#ce1126')+C(15,10,2.6,'#8c6d3f')+C(15,10,1.5,'#6b8e3a')],
['cl','Chile',R(0,0,30,20,'#fff')+R(0,10,30,10,'#d52b1e')+R(0,0,10,10,'#0039a6')+ST(5,5,3,'#fff')],
['co','Colombia',bands([2,1,1],['#fcd116','#003893','#ce1126'])],
['pe','Peru',V('#d91023','#fff','#d91023')],
['cu','Cuba',Array.from({length:5},(_,i)=>R(0,i*4,30,4.05,i%2?'#fff':'#002a8f')).join('')+P('0,0 13,10 0,20','#cf142b')+ST(4.4,10,2.6,'#fff')],
['jm','Jamaica',R(0,0,30,20,'#000')+P('0,0 30,0 15,10','#009b3a')+P('0,20 30,20 15,10','#009b3a')+L('M0 0L30 20M30 0L0 20','#fed100',3.2)],
['eu','European Union',eu],
['un','United Nations',un]
];
return list.sort((a,b)=>a[0]==='none'?-1:b[0]==='none'?1:a[1].localeCompare(b[1],'en'))})();
