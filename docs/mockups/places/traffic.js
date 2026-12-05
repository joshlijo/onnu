// Bangalore street life: autos, a city bus, bikes, a car, people, shopfronts. All generic, no signs or text.
const tcss=document.createElement('style');tcss.textContent='.drive{animation:drive linear infinite}@keyframes drive{from{transform:translateX(var(--a))}to{transform:translateX(var(--b))}}';document.head.appendChild(tcss)
function wheel(x,y,r,seed){return P(blob(x,y,r,r,r*.06,seed,12),'#26222a')+P(blob(x,y,r*.45,r*.45,r*.04,seed+1,10),'#9a969c')}
// An auto rickshaw facing right, origin on the road under its middle: green tub, yellow band, black canvas hood, one front wheel.
function autoRick(seed){return P(blob(0,2,60,6,1,seed),'#000','opacity=".22"')
 +P(wob([[-52,-14],[-54,-46],[22,-46],[40,-40],[52,-24],[54,-14]],1.2,seed+1),'#3f8a4a')+P(wob([[-54,-46],[22,-46],[24,-38],[-54,-38]],.8,seed+2),'#f2c230')
 +P(wob([[-56,-44],[-56,-80],[-44,-96],[10,-98],[30,-92],[34,-46],[22,-46],[20,-84],[-40,-86],[-46,-44]],1.2,seed+3),'#2a2a2e')
 +P(wob([[22,-84],[32,-88],[46,-50],[36,-46]],1,seed+4),'#bfe0ea','opacity=".8"')+S('M34 -46L50 -24',  '#2a2a2e',3)+P(blob(52,-30,5,4,.4,seed+5),'#fff2b8')
 +P(wob([[-40,-46],[-8,-46],[-10,-64],[-38,-64]],.8,seed+6),'#5a3a2a','opacity=".8"')+wheel(-38,-12,12,seed+7)+wheel(42,-12,12,seed+8)}
// A city bus facing right.
function cityBus(seed,col='#3a6ea8'){let g=P(blob(0,2,190,8,2,seed),'#000','opacity=".22"')+P(rough([[-180,-18],[-182,-132],[170,-132],[184,-96],[184,-18]],1.6,seed+1),col)+P(rough([[-180,-60],[184,-60],[184,-46],[-180,-46]],1,seed+2),'#f2ead6')
 for(let i=0;i<7;i++)g+=P(rough([[-168+i*46,-122],[-130+i*46,-122],[-130+i*46,-72],[-168+i*46,-72]],1,seed+3+i),'#2e3a4a','opacity=".85"')+P(blob(-156+i*46,-106,5,6,.5,seed+20+i),'#d8a070')
 g+=P(rough([[158,-122],[180,-100],[180,-72],[158,-72]],1,seed+12),'#bfe0ea','opacity=".85"')+P(blob(178,-36,5,4,.5,seed+13),'#fff2b8')
 return g+wheel(-120,-14,18,seed+14)+wheel(120,-14,18,seed+15)}
// A bike with its rider, facing right.
function bike(seed,shirt='#c0392b',helm='#2a2a2e'){return P(blob(0,2,34,4,1,seed),'#000','opacity=".2"')+wheel(-26,-12,12,seed+1)+wheel(28,-12,12,seed+2)+S('M-26 -12L-6 -30H18L28 -12M18 -30l6 -16',  '#3a3a40',5)+P(wob([[-16,-34],[8,-34],[4,-64],[-12,-64]],1,seed+3),shirt)+P(blob(-2,-74,10,10,.6,seed+4),helm)+S('M2 -52L22 -46','#8a5a3c',4)}
function car(seed,col='#e8e4dc'){return P(blob(0,2,80,6,1,seed),'#000','opacity=".22"')+P(wob([[-78,-14],[-80,-40],[-40,-44],[-20,-70],[34,-70],[54,-44],[80,-38],[80,-14]],1.4,seed+1),col)+P(wob([[-14,-64],[16,-64],[16,-44],[-30,-44]],1,seed+2),'#5a7a8a')+P(wob([[22,-64],[30,-64],[46,-44],[22,-44]],1,seed+3),'#5a7a8a')+wheel(-46,-12,13,seed+4)+wheel(50,-12,13,seed+5)}
// A vehicle drawn at x0 that drives across and loops: dir 1 goes right, -1 goes left (flipped).
// Offsets are relative to x0, and the delay puts it at x0 at time zero, so a still frame shows it there.
function drive(x0,y,s,dir,dur,art){const a=dir>0?-500-x0:2100-x0,b=dir>0?2100-x0:-500-x0,delay=(-a/(b-a))*dur
 return `<g class="drive" style="--a:${f(a)}px;--b:${f(b)}px;animation-duration:${dur}s;animation-delay:-${f(delay)}s"><g transform="translate(${x0},${y}) scale(${dir>0?s:-s},${s})">${art}</g></g>`}
// A standing person, side-on, holding a tumbler.
function person(x,y,s,shirt,legs,seed,cup=true){return `<g transform="translate(${x},${y}) scale(${s})">`+P(wob([[-9,0],[-5,-56],[7,-56],[10,0]],1,seed),legs)+P(wob([[-12,-54],[12,-54],[10,-100],[-10,-100]],1,seed+1),shirt)+P(blob(0,-112,10,12,.6,seed+2),'#8a5a3c')+P(blob(-1,-119,10,6,.5,seed+3),'#2a1e1a')+(cup?S('M6 -86L18 -98','#8a5a3c',5)+P(rough([[16,-104],[24,-104],[23,-92],[17,-92]],.4,seed+4),'#c8ccd0'):'')+`</g>`}
// A row of shopfronts across the street: colour boards with no words, shutters up or down.
function shops(x0,x1,y,h,seed,lit=false){const r=rng(seed),cols=['#e8c46a','#9fc8b4','#e89a7a','#d8d0c0','#a8b8d8','#e8b4b8'],boards=['#c0392b','#2f6a9a','#e0a020','#2f8a5a','#8e3a8a'];let g=''
 for(let x=x0;x<x1;){const w=120+r()*90,hh=h*(.8+r()*.35),c=cols[Math.floor(r()*cols.length)];g+=P(rough([[x,y],[x+w,y],[x+w,y-hh],[x,y-hh]],1.4,seed+Math.floor(x)),c)
  g+=P(rough([[x+8,y-hh*.56],[x+w-8,y-hh*.56],[x+w-8,y-hh*.44],[x+8,y-hh*.44]],1,seed+Math.floor(x)+1),boards[Math.floor(r()*boards.length)])
  const open=r()<.5;g+=P(rough([[x+10,y],[x+w-10,y],[x+w-10,y-hh*.4],[x+10,y-hh*.4]],1,seed+Math.floor(x)+2),open?(lit?'#ffd98a':'#4a3a32'):'#a8a4a8')
  if(!open)g+=S(Array.from({length:6},(_,i)=>`M${x+12} ${f(y-hh*.4+i*hh*.066)}H${x+w-12}`).join(''),'#8a868c',2)
  for(let k=0;k<2;k++)g+=P(rough([[x+18+k*(w-18)/2,y-hh*.9],[x+(w-18)/2+k*(w-18)/2,y-hh*.9],[x+(w-18)/2+k*(w-18)/2,y-hh*.66],[x+18+k*(w-18)/2,y-hh*.66]],1,seed+Math.floor(x)+3+k),'#5a6a78','opacity=".8"')
  x+=w}return g}
function wires(y,seed,col='#2a2a30'){return S(`M-20 ${y}Q400 ${y+30} 800 ${y+6}T1620 ${y+10}`,col,2)+S(`M-20 ${y+18}Q500 ${y+50} 900 ${y+24}T1620 ${y+30}`,col,2)}
