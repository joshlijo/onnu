// Munnar tea hills. Day: cool, misty, endless. Night: cold clear stars over dark rows, one hut window.
const THD={uw:'t1',ut:'t3',t:'am',lit:false,mistOp:.92,sx:1250,sy:330,sr:64,halo:'#ffc8a8',sun:'#ffe0b0',cloud:'#fff',bg:'#e6e4ea',mo:'#c8ccd4',sky:'#d6dcea',sky2:'#f4dcd2',hills:['#b7d2c6','#9cc2b0','#7fb097','#5f9a7c','#3f8264'],row:'#9fd1ae',mist:'#fff',wall:'#e7d3b0',roof:'#b4503c',win:'#6b4a2e',tree:'#2f5a45'}
const THN={uw:'t2',ut:'t4',t:'night',lit:true,mistOp:.16,cloud:'#fff',bg:'#0d1634',mo:'#1d2f5c',sun:'#fffbea',sky:'#0d1634',sky2:'#1d2f5c',hills:['#223564','#1b2c58','#152349','#101c3c','#0b152e'],row:'#2f4f7a',mist:'#9fb8e8',wall:'#2a2f4a',roof:'#1a2038',win:'#ffcf6b',tree:'#0a1226'}
const rcss=document.createElement('style');rcss.textContent='.roll{animation:roll ease-in-out infinite alternate}@keyframes roll{from{transform:translateX(-260px)}to{transform:translateX(260px)}}';document.head.appendChild(rcss)
// Lumpy mist so the drift is visible: puffs along the top edge pass by as the band rolls.
function mistBand(by,i,p,n){const r=rng(300+i),deep=p.mistOp>.6;let g=P(wob([[-500,by+44],[2100,by+40],[2100,by+(deep?150:96)],[-500,by+(deep?156:100)]],6,310+i),p.mist)
 for(let x=-500;x<2100;x+=70+r()*60)g+=P(blob(x,by+40-r()*(deep?26:12),50+r()*60,(deep?28:18)+r()*16,4,320+i*50+Math.floor(x),12),p.mist)
 return `<g class="roll" style="animation-duration:${(deep?20:30)+i*5}s;animation-delay:-${i*6}s"><g opacity="${p.mistOp}">${g}</g></g>`}
// A tea plucker in a sari, side-on, with the basket on her back.
function plucker(x,y,s,sari,seed){return `<g transform="translate(${f(x)},${f(y)}) scale(${s})">`+P(wob([[-9,0],[-6,-30],[6,-30],[9,0]],1,seed),sari)+P(blob(0,-36,5,6,.4,seed+1,8),'#6b4a2e')+P(rough([[-16,-34],[-4,-34],[-5,-14],[-15,-14]],.8,seed+2),'#a8743c')+S('M-6 -40L-10 -32','#5a3a22',1.6)+`</g>`}
// Cloud shadows sliding over the slopes; clipped below the far ridge so the sky stays clear.
function cloudShadows(u){const id=u+'cs';let g=`<clipPath id="${id}"><rect x="0" y="420" width="1600" height="480"/></clipPath><g clip-path="url(#${id})">`
 ;[[300,560,260,60,0],[900,680,340,80,18],[1400,500,220,46,34]].forEach(([x,y,rx,ry,d],k)=>{g+=`<g class="cshade" style="animation-delay:-${d}s">${P(blob(x,y,rx,ry,10,500+k,16),'#1e4a32','opacity=".22"')}</g>`})
 return g+'</g>'}
const rcss2=document.createElement('style');rcss2.textContent='.cshade{animation:cshade 48s linear infinite}@keyframes cshade{from{transform:translateX(-900px)}to{transform:translateX(1500px)}}';document.head.appendChild(rcss2)
function thHut(x,y,s,p,n){return P(rough([[x,y],[x+120*s,y],[x+120*s,y-70*s],[x,y-70*s]],1.5,3),p.wall)+P(rough([[x-14*s,y-68*s],[x+60*s,y-128*s],[x+134*s,y-68*s]],1.5,4),p.roof)+P(rough([[x+16*s,y],[x+16*s,y-44*s],[x+44*s,y-44*s],[x+44*s,y]],1,5),n?'#1a1428':p.win)+P(rough([[x+72*s,y-52*s],[x+102*s,y-52*s],[x+102*s,y-26*s],[x+72*s,y-26*s]],1,6),n?p.win:'#9ec4d0')+(n?P(blob(x+87*s,y-39*s,50*s,44*s,3,7),'#ffcf6b','opacity=".18"'):'')}
function thWide(t){const p=t===true?THN:t===false?THD:t,n=p===THN,u=p.uw
 let s=`<rect width="1600" height="900" fill="${p.sky}"/>`+gBand([[0,260],[1600,250],[1600,520],[0,520]],p.sky2,2,8)
 s+=n?stars(190,0,0,1600,420,8,'#eaf2ff',2.6)+S(marks(300,60,1000,300,260,9,3,-.45,.2),'#c9d8ff',2.5,'opacity=".35"')+`<g class="shoot">${S('M1260 120l50 -26','#fff',3)}</g>`:P(blob(p.sx,p.sy,p.sr*2.4,p.sr*2.4,3,3,18),p.halo,'opacity=".45"')+P(blob(p.sx,p.sy,p.sr,p.sr,.8,4,20),p.sun)
 const tops=[[330,.9],[420,1.2],[510,1.4],[610,1.6],[720,1.8]]
 tops.forEach(([by,amp],i)=>{const pts=[[-40,900]];for(let x=-40;x<=1640;x+=160)pts.push([x,by+Math.sin(x/260+i*1.7)*34*amp+(rng(i*9+x)()-.5)*14]);pts.push([1640,900]);s+=P(smooth(pts,true),p.hills[i])
  if(i<4){const rr=rng(40+i);for(let x=20;x<1600;x+=38+rr()*40){if(rr()<.3)continue;const yy=by+Math.sin(x/260+i*1.7)*34*amp,k=5+rr()*6+i*1.4;s+=P(blob(x,yy-k*.5,k,k*.85,.8,x+i,10),p.tree,`opacity="${.28+i*.1}"`)}}
  if(i>=1&&i<3)s+=gLayerRows(by,34*amp,i*5+2,8,110,15,p.row,2.5,n?.3:.32)
  if(i===2)s+=S('M940 560q50 -12 30 -34t60 -26t-20 -30t50 -24',n?'#6a84b0':'#f2ead0',3,n?'opacity=".4"':'opacity=".7"')+(n?'<circle cx="1133" cy="440" r="2.6" fill="#ffcf6b"/><circle cx="1341" cy="462" r="2.6" fill="#ffcf6b"/>':'')+P(rough([[1120,448],[1146,448],[1146,430],[1133,420],[1120,430]],.5,70),p.wall)+P(rough([[1330,470],[1352,470],[1352,454],[1341,446],[1330,454]],.5,71),p.wall)+P(rough([[1112,430],[1133,414],[1154,430]],.5,72),p.roof)
  if(!n&&i===1)s+=[[300,300],[360,288],[420,300]].map(([x,y],k)=>`<g class="drift" style="animation-duration:${34+k*6}s">${S(`M${x} ${y}q7 -7 14 0q7 -7 14 0`,'#6e8a80',2.5)}</g>`).join('')
  if(i>=3)s+=gLayerRows(by,34*amp,i*5,16,200,26,p.row,5,n?.5:.7).replace(/<path/g,`<path clip-path="url(#${u}h${i})"`)
  if(i<4&&p.mistOp)s+=mistBand(by,i,p,n)
  if(i>=3)s=s.replace(`<path clip-path="url(#${u}h${i})"`,`<path`)})
 if(p.t==='mid'){const sar=['#c0392b','#e8a33a','#7a3b95','#2e6fa3','#d9534f','#e85a9a','#f2c230'],r=rng(77);[[3,560],[3,700],[3,1340],[3,1470],[4,620],[4,760],[4,1060],[4,1220],[4,1400]].forEach(([li,x],k)=>{const[by,amp]=tops[li];s+=plucker(x,by+Math.sin(x/260+li*1.7)*34*amp+(li===4?52:36),li===4?1.25:.9,sar[k%sar.length],600+k)});s+=cloudShadows(u)}
 s+=thHut(170,676,1.4,p,p.lit)+gTree(380,690,42,'#3a2a20',p.tree,5)+gTree(120,700,30,'#3a2a20',p.tree,8)
 const life=n?'':cloud(560,150,1,p.cloud,3,60,.9)+(p.t==='mid'?cloud(1010,110,1.3,p.cloud,7,70,.95)+cloud(220,90,.9,p.cloud,9,64,.9):'')+``+`<g class="steam">${S('M210 548q-8 -20 4 -40t-4 -36','#fff',5,'opacity=".7"')}</g>`
 return gSvg('wide',u,s,life,.24)}
function thTall(t){const p=t===true?THN:t===false?THD:t,n=p===THN,u=p.ut,bg=p.bg,mo=p.mo;let s=`<rect width="390" height="844" fill="${bg}"/>`;const r=rng(5)
 for(let row=0;row<14;row++)for(let col=0;col<6;col++){const x=26+col*66+(row%2?33:0)+(r()-.5)*8,y=30+row*62+(r()-.5)*8;s+=P(wob([[x,y+10],[x-12,y-2],[x-3,y-12]],1,row*9+col),mo)+P(wob([[x+2,y+10],[x+14,y-2],[x+5,y-12]],1,row*9+col+90),mo)+P(blob(x,y-14,3.5,5,.5,3),mo)}
 const hill=wob([[110,308],[110,250],[140,196],[195,150],[250,196],[280,250],[280,308]],2,5)
 s+=gClip(u,hill,`<rect x="100" y="140" width="190" height="180" fill="${p.sky}"/>`+(n?stars(30,105,150,180,70,9,'#eaf2ff',1.6):P(blob(240,190,14,14,.5,3,16),p.sun))+[0,1,2,3].map(i=>gBand([[90,220+i*20],[200,206+i*20],[300,226+i*20],[300,330],[90,330]],p.hills[i+1],i+3,3)).join('')+gLayerRows(250,6,3,6,60,11,p.row,2,.7).replace(/(<path )/g,'$1')+(p.mistOp>.6?[[236,0],[262,1],[288,2]].map(([y,k])=>`<g class="roll" style="animation-duration:${14+k*4}s;animation-delay:-${k*5}s">${P(wob([[20,y],[110,y-8],[200,y+2],[290,y-6],[370,y],[370,y+22],[20,y+24]],4,700+k),p.mist,'opacity=".85"')}</g>`).join(''):'')+`<g transform="translate(170,300) scale(.38)">${thHut(0,0,1,p,p.lit).replace(/translate\(0,-2\)/g,'')}</g>`)+S(hill,n?'#2a2f4a':'#5f7a6c',9)
 const life=n?`<g class="shoot">${S('M320 120l30 -16','#fff',2)}</g>`+stars(10,20,12,350,70,11,'#eaf2ff',1.6):cloud(320,150,.45,p.cloud,3,40)+`<g class="steam" transform="translate(178,0)">${S('M0 264q-4 -10 2 -20t-2 -16','#fff',3,'opacity=".8"')}</g>`
 return gSvg('tall',u,s,life,.24)}
gPage('Kerala: Munnar tea hills','Day: cool, misty, endless, with pale layers of hills going back and mist drifting between them; a small hut with a tin roof and a thread of smoke. Night: huge cold sky of stars, dark rows, one hut window glowing, a rare shooting star. Phone stamp: a hill shape, field of two-leaves-and-a-bud.',thWide(false),thWide(true),thTall(false),thTall(true))
