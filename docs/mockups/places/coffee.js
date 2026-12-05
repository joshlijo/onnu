// Filter coffee, Bangalore: the tumbler is the main character, one setting and weather per time band.
// Loaded after a.js, a2.js, steel.js and coffee-day.js, which supply steelPair, pairSteam, aJasmine, aCurtainLive, a2Frame, a2Ledge, a2Lamp and WIN.
const kcss=document.createElement('style');kcss.textContent=`
.fall{transform-box:fill-box;transform-origin:center;animation:fall linear infinite}@keyframes fall{0%{transform:translate(0,0) rotate(0);opacity:0}8%{opacity:1}50%{transform:translate(-50px,330px) rotate(260deg)}90%{opacity:1}100%{transform:translate(-20px,660px) rotate(520deg);opacity:0}}
.rain{animation:rain linear infinite}@keyframes rain{from{transform:translate(0,0)}to{transform:translate(-200px,800px)}}
.ripple{transform-box:fill-box;transform-origin:center;animation:ripple 3.2s ease-out infinite}@keyframes ripple{from{transform:scale(.2);opacity:.9}to{transform:scale(1.5);opacity:0}}
.fog{animation:fog ease-in-out infinite alternate}@keyframes fog{from{transform:translateX(-90px)}to{transform:translateX(90px)}}
.fly{animation:fly 70s linear infinite}@keyframes fly{from{transform:translate(0,0)}to{transform:translate(2000px,-120px)}}`;document.head.appendChild(kcss)
// Rooftops of Bangalore: flat roofs, black water tanks, a stair room, the odd palm or rain tree.
function roofs(y,seed,col,tank,h0=50,h1=150,palm){const r=rng(seed);let g='';for(let x=-30;x<1640;){const w=90+r()*140,h=h0+r()*(h1-h0);g+=P(rough([[x,y+40],[x+w,y+40],[x+w,y-h],[x,y-h]],1.6,seed+Math.floor(x)),col)
 if(r()<.55){const tx=x+12+r()*(w-60);g+=P(rough([[tx,y-h],[tx+34,y-h],[tx+32,y-h-36],[tx+2,y-h-36]],1,seed+Math.floor(x)+1),tank)+P(blob(tx+17,y-h-37,17,5,1,seed+Math.floor(x)+2),tank)}
 if(r()<.3)g+=P(rough([[x+w-60,y-h],[x+w-14,y-h],[x+w-14,y-h-40],[x+w-60,y-h-40]],1,seed+Math.floor(x)+3),col)
 if(palm&&r()<.25)g+=gPalm(x+w*.5,y-h+10,150+r()*60,(r()-.5)*40,palm,palm,seed+Math.floor(x)+4,.7)
 x+=w-4}return g}
function windows(y0,y1,seed,n,col,op=1){const r=rng(seed);let g='';for(let i=0;i<n;i++){const x=r()*1600,y=y0+r()*(y1-y0);g+=`<rect class="${i%7?'':'tw'}" x="${f(x)}" y="${f(y)}" width="${f(5+r()*6)}" height="${f(5+r()*5)}" fill="${col}" opacity="${(op*(.6+r()*.4)).toFixed(2)}"/>`}return g}
// 4 pm to 9 pm: the window, Bangalore rain outside, street lights and wet roofs, the oil lamp lit.
// Slow rain: two layers tiled 200 by 800 that slide exactly one tile along the fall line, so the loop never jumps.
function rainLayer(id,col,n,len,w,op,dur,seed){return `<pattern id="${id}" width="200" height="800" patternUnits="userSpaceOnUse">`+S(marks(0,0,200,800,n,seed,len,1.816,.02),col,w,`opacity="${op}"`)+`</pattern><g class="rain" style="animation-duration:${dur}s"><rect x="0" y="-800" width="2000" height="1700" fill="url(#${id})"/></g>`}
function rainSheet(u,col){return rainLayer(u+'r1',col,10,46,1.6,.35,7,77)+rainLayer(u+'r2',col,7,70,2.2,.55,4.6,78)}
function ripples(seed,y0,y1){const r=rng(seed);let g='';for(let i=0;i<9;i++){const x=120+r()*1360,y=y0+r()*(y1-y0);g+=`<ellipse class="ripple" style="animation-delay:-${(r()*3.2).toFixed(1)}s" cx="${f(x)}" cy="${f(y)}" rx="26" ry="5" fill="none" stroke="#d8d4ec" stroke-width="2"/>`}return g}
function kEvening(){const u='k3',win=rough(WIN,3,3);let s=`<rect width="1600" height="900" fill="#8a7a8e"/>`+S(marks(0,0,1600,900,110,11,60,-.15,.4),'#7a6a80',5,'opacity=".7"')
 let out=`<rect width="1600" height="900" fill="#5e5a7e"/>`+gBand([[0,240],[1600,230],[1600,700],[0,700]],'#7a7092',2,8)+gBand([[0,380],[1600,370],[1600,700],[0,700]],'#9a8296',3,6)
 out+=roofs(470,81,'#6a6080','#4a4460',40,140)+windows(380,500,82,40,'#ffcf6b',.7)+roofs(540,83,'#4a4462','#2e2a40',40,160,'#3a4a4a')+windows(420,560,84,50,'#ffcf6b')
 out+=P(wob([[0,560],[1600,552],[1600,700],[0,700]],4,85),'#3e3a52')+S(marks(0,566,1600,130,40,86,70,0,.03),'#6a6488',3,'opacity=".6"')
 for(let i=0;i<4;i++){const x=260+i*360;out+=S(`M${x} 600V420q0 -16 18 -16`,'#2a2838',6)+P(blob(x+22,404,60,60,4,87+i),'#ffcf6b','opacity=".2"')+P(blob(x+22,406,9,6,1,91+i),'#fff0b8')+S(`M${x+22} 570v120`,'#ffcf6b',10,'opacity=".35" stroke-dasharray="14 10"')}
 out+=gTree(120,560,110,'#2a2a30','#2f4440',95)+gTree(1480,560,130,'#2a2a30','#2f4440',96)+rainSheet(u,'#e4e0f4')+ripples(98,600,690)
 s+=gClip(u,win,out)+a2Frame(u,'#6a4436','#8a5a46')+aJasmine(205,92,'#fff0dc','#5d7a40')
 s+=a2Ledge('#c8a07a','#946a50','#9a7a78','#f6c27a',.6)+S(marks(160,640,1300,8,30,97,10,0,.1),'#e8e4f4',2,'opacity=".7"')
 s+=steelPair(190,642,.88,STEEL.rain)+a2Lamp(1185,640,1.15)
 const life=aCurtainLive('#9a6a7a','#865a6a','#5a3a48','#7a4a5a',20)+pairSteam(190,642,.88,'#fff0dc')
 return svg('wide',u,grainDef(u,3,1.2)+edgeDef(u,3),s,life,`<rect width="1600" height="900" filter="url(#${u}g)" opacity=".26"/>`)}
// 9 pm to 5 am: a terrace wall over the city lights, a plane crossing slowly.
function kNight(){const u='k4';let s=`<rect width="1600" height="900" fill="#121838"/>`+gBand([[0,300],[1600,290],[1600,640],[0,640]],'#1a2350',2,8)+gBand([[0,430],[1600,420],[1600,640],[0,640]],'#26305e',3,6)+stars(80,0,0,1600,380,8,'#fff7d6',2.2)
 s+=P(blob(1300,150,90,90,3,61,20),'#f6efd0','opacity=".1"')+P(blob(1300,150,40,40,.8,62,20),'#f6efd0')+P(blob(1312,142,9,8,1,63),'#e6dcb4')
 s+=roofs(470,64,'#202a58','#1a224a',20,90)+windows(400,500,65,140,'#ffcf6b',.8)
 const tw=[[980,210],[1100,260],[1240,180],[1380,240],[880,280]];tw.forEach(([x,h],i)=>{s+=P(rough([[x,520],[x+60,520],[x+60,520-h],[x,520-h]],1.2,66+i),'#18204a')+windows(530-h,510,70+i,0,'#ffcf6b');for(let k=0;k<Math.floor(h/26);k++)for(let j=0;j<3;j++)if((k+j+i)%3)s+=`<rect x="${x+8+j*17}" y="${530-h+k*24}" width="9" height="8" fill="#ffd98a" opacity=".75"/>`;s+=`<circle class="blink" style="animation-delay:-${i*.3}s" cx="${x+30}" cy="${520-h-8}" r="4" fill="#ff5a4a"/>`})
 s+=roofs(560,75,'#141a3c','#10142e',40,150,'#141e2a')+windows(430,580,76,90,'#ffcf6b')+P(wob([[0,560],[1600,552],[1600,640],[0,640]],4,77),'#101430')+S(marks(0,570,1600,60,70,78,40,0,.02),'#ffcf6b',3,'opacity=".5"')
 s+=a2Ledge('#5a4a5a','#3e3448','#1a1834','#f0b866',.45)+P(wob([[1310,636],[1324,590],[1380,590],[1394,636]],1.5,80),'#3a2a30')+P(blob(1352,566,46,34,4,81),'#1e3a30')
 s+=steelPair(190,642,.88,STEEL.night)
 const plane=`<g class="fly"><g transform="translate(-200,200)">${S('M0 0h22','#cfd4e8',3)}<circle class="blink" cx="24" cy="0" r="3.4" fill="#ff5a4a"/><circle class="blink" style="animation-delay:-.5s" cx="-2" cy="0" r="2.6" fill="#ffffff"/></g></g>`
 const bulb=`<g class="sway" style="transform-origin:380px 0px">${P(blob(380,150,130,130,6,74),'#ffcf6b','opacity=".1"')}${P(blob(380,150,62,62,4,73),'#ffcf6b','opacity=".22"')}<path d="M380 0V100" stroke="#0e0c20" stroke-width="3"/>${P(rough([[372,98],[388,98],[389,122],[371,122]],.6,75),'#2a2430')}${S('M371 106h18M371 114h18','#4a4250',1.6)}${P(wob([[371,122],[389,122],[398,140],[396,160],[380,172],[364,160],[362,140]],.8,72),'#ffe9a8')}${P(blob(380,148,7,9,.4,76),'#fffbe8')}</g>`
 return svg('wide',u,grainDef(u,3,1.2)+edgeDef(u,2),s,bulb+plane+pairSteam(190,642,.88,'#ffe9c4'),`<rect width="1600" height="900" filter="url(#${u}g)" opacity=".28"/>`)}
// Phone: a pattern of small tumblers and an arch onto the scene around the coffee.
function kTall(u,wide,bg,mo){const inner=wide.replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'').replace(/<g class="standin">[\s\S]*$/,'')
 let s=`<rect width="390" height="844" fill="${bg}"/>`+patternField(9,(x,y,row,col)=>P(wob([[x-12,y+6],[x+12,y+6],[x+9,y+14],[x-9,y+14]],1,100+row*7+col),mo)+P(wob([[x-7,y-8],[x+7,y-8],[x+5,y+6],[x-5,y+6]],1,200+row*7+col),mo))
 const frame=aArch(55,70,280,350,2),k=.36
 s+=gClip(u+'s',frame,`<g transform="translate(${f(195-500*k)},${f(250-470*k)}) scale(${k})">${inner}</g>`)+S(frame,'#6a4436',10)
 return `<svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${s}${standin('tall')}</svg>`}
const K=[['Morning, 5 am to 10 am: a darshini counter at opening time',kMorning(),'#efe4d0','#dcc8a8'],['Midday, 10 am to 4 pm: a park bench under old trees',kMidday(),'#e4ecd8','#b8cca8'],['Evening, 4 pm to 9 pm: rain at the window',kEvening(),'#b8a8b8','#9a8aa0'],['Night, 9 pm to 5 am: a terrace over the city',kNight(),'#1e2450','#323a70']]
document.title='Bangalore: filter coffee'
document.body.innerHTML=`<header><a href="index.html">all visions</a><h1>Bangalore: filter coffee, four settings</h1><p>Two steel tumblers in their davaras, side by side, in every scene, steam rising from both. Each time of day has its own Bangalore setting and weather. Moving parts: buses, autos and bikes passing, steam from the boiler; a squirrel running along a branch and leaves falling in the park; slow rain with puddle ripples, the curtain and the lamp flame; a plane crossing with blinking lights.</p><label><input type="checkbox" id="t" checked> Show table stand-in (opponent chips, two piles, action pill, hand)</label></header><main>`+
 K.map(([h,w,bg,mo],i)=>`<section><h2>${h}</h2><div class="wide">${w}</div><div class="tall">${kTall('kt'+i,w,bg,mo)}</div></section>`).join('')+`</main>`
document.getElementById('t').onchange=e=>document.body.classList.toggle('hide-standin',!e.target.checked)
