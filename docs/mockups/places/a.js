// Vision A: gouache memory. Soft opaque paint, grain, wobbly edges, dry-brush marks.
// The ledge: two tender coconuts touching, one striped straw each (5 Dec: no filter coffee in Chennai).
function seaCoconut(x,seed,straw,mono){const c=k=>mono||k;let g=P(blob(x,646,62,8,1,seed),'#5a3a20','opacity=".25"')+P(wob([[x-58,600],[x-50,548],[x-24,520],[x+24,520],[x+50,548],[x+58,600],[x+36,640],[x-36,640]],2,seed+1),c('#6fa23a'))
 g+=P(wob([[x+18,524],[x+48,550],[x+54,600],[x+32,636],[x+16,636],[x+30,596],[x+28,552]],1.5,seed+2),c('#4f8228'))+P(wob([[x-44,560],[x-34,536],[x-24,540],[x-36,590]],1.2,seed+3),c('#a6d070'),'opacity=".8"')
 g+=P(blob(x,522,26,9,1,seed+4),c('#f4ecd0'))+P(blob(x,522,20,6,.8,seed+5),c('#e2d6ae'))+P(blob(x+4,522,6,2.5,.3,seed+6),c('#6a5a3a'))
 return g+S(`M${x+4} 522L${x+straw} 446`,c('#f2f2ee'),7)+S(`M${x+4} 522L${x+straw} 446`,c(straw>0?'#d9534f':'#3a8ac0'),7,'stroke-dasharray="10 10"')+S(`M${x+straw} 446l${straw>0?14:-14} -8`,c('#f2f2ee'),7)}
const SEA_DIM={'#3b2314':.45,'#6b3a1c':.15}
function aVessels(p){const pair=m=>seaCoconut(275,700,36,m)+seaCoconut(390,710,-30,m),dim=SEA_DIM[p.coffee]||0
 return pair()+(dim?`<g opacity="${dim}">${pair('#1a1530')}</g>`:'')}
// The mover that replaced the steam: a slow wave line rolling along the shore.
function aSteam(c){return `<g class="wave">${S('M470 612q40 -12 80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0',c,5,'opacity=".75"')}</g>`}
const seaWaveTall=c=>`<g class="wave">${S('M112 296q12 -5 24 0t24 0t24 0t24 0t24 0t24 0t24 0',c,2.5,'opacity=".8"')}</g>`
// The phone pattern: little coconuts with a straw.
const seaIcon=(x,y,mo,k)=>P(blob(x,y+4,10,11,1,100+k),mo)+S(`M${x+1} ${y-6}l5 -12`,mo,2.5)
const wcss=document.createElement('style');wcss.textContent='.wave{animation:wv 7s ease-in-out infinite alternate}@keyframes wv{from{transform:translateX(-36px);opacity:.45}to{transform:translateX(36px);opacity:1}}';document.head.appendChild(wcss)
function aJasmine(x,y,c,leaf){let s=S(`M${x} ${y}q8 70 -4 150`,leaf,3);const r=rng(5);for(let i=0;i<8;i++)s+=P(blob(x+(i%2?5:-3),y+12+i*18,7,5,1,40+i),c);return s}
function aCurtain(fill,pleat,top,seed){let pl='';for(let i=0;i<9;i++){const x=1415+i*18;pl+=`M${x} 70L${x+(i%2?14:-4)} 650`}
 return `<path d="${rough([[1400,60],[1580,56],[1590,650],[1400,650]],2,seed)}" fill="#1a1020" opacity=".26" transform="translate(6,8)"/>`+P(rough([[1400,60],[1580,56],[1590,650],[1400,650]],2,seed),fill)+S(pl,pleat,9)+P(rough([[1400,60],[1580,56],[1580,80],[1400,84]],1,seed+1),top)}
function aCurtainLive(fill,pleat,back,top,seed){const r=rng(seed);let strips='';const n=9,x0=1398,w=22
 for(let i=0;i<n;i++){const x=x0+i*w*.98,hem=640+r()*22,dur=(3.2+r()*2.2).toFixed(2),del=(-r()*5).toFixed(2),c=i%2?pleat:fill
  strips+=`<g class="pleat" style="animation-duration:${dur}s;animation-delay:${del}s">${P(rough([[x,62],[x+w+3,60],[x+w+3,hem],[x+w*.5,hem+9],[x,hem]],1.2,seed+i),c)}${i%2?'':S(`M${x+w*.55} 90L${x+w*.5} ${hem-30}`,'#fff',3,'opacity=".12"')}</g>`}
 return `<path d="${rough([[1396,60],[1592,56],[1596,660],[1396,660]],2,seed)}" fill="${back}"/>`+strips+P(rough([[1394,56],[1594,52],[1594,82],[1394,86]],1,seed+30),top)}
function aWideDay(){const u='a1',win=rough([[170,70],[800,58],[1430,72],[1442,350],[1436,650],[800,660],[160,654],[154,360]],3,3)
 let s=`<rect width="1600" height="900" fill="#e6c48f"/>`+S(marks(0,0,1600,900,120,11,60,-.15,.4),'#d9b377',5,'opacity=".7"')
 s+=`<clipPath id="${u}c"><path d="${win}"/></clipPath><g clip-path="url(#${u}c)">`+
  P(wob([[60,70],[1600,70],[1600,240],[800,226],[60,244]],8,4),'#eeb98f')+P(wob([[60,236],[1600,222],[1600,340],[60,330]],8,41),'#f6d3a4')+P(wob([[60,326],[1600,336],[1600,440],[60,432]],6,42),'#fbe4b8')+
  P(blob(1190,392,150,150,3,6,20),'#fbe0a0','opacity=".5"')+P(blob(1190,396,82,82,.8,5,20),'#fff3c9')+
  P(wob([[60,432],[600,426],[1000,434],[1600,428],[1600,700],[60,700]],4,7),'#7db4ae')+P(wob([[60,505],[700,498],[1600,508],[1600,700],[60,700]],5,43),'#6aa5a3')+P(wob([[60,575],[800,568],[1600,578],[1600,700],[60,700]],5,44),'#5b979a')+
  S(marks(100,440,1400,230,90,9,34,0,.08),'#8fc4bd',3,'opacity=".7"')+S(marks(1090,440,200,210,44,8,26,0,.05),'#fff0c2',4,'opacity=".85"')+
  P(rough([[1280,470],[1380,464],[1372,478],[1288,482]],1,21),'#5b4636')+P(rough([[1330,464],[1334,418],[1364,462]],1,22),'#f4e7c8')+`</g>`
 s+=S(win,'#8b5a38',30)+S(win,'#a97444',8,'stroke-dasharray="90 40 30 60"')+aJasmine(205,92,'#fffdf2','#6c8a4a')
 s+=P(rough([[0,642],[1600,636],[1600,716],[0,722]],2,12),'#b98655')+P(rough([[0,636],[1600,630],[1600,652],[0,658]],2,13),'#d9ab78')+P(rough([[300,636],[900,634],[1000,650],[380,656]],2,50),'#f4cf98','opacity=".7"')+
  P(blob(470,696,16,7,2,51),'#9a6a3f')+P(blob(1050,690,22,7,2,52),'#9a6a3f')+S(marks(0,725,1600,175,70,53,50,-.1,.3),'#d4ae78',5,'opacity=".6"')+`<rect y="722" width="1600" height="178" fill="#dcb783" opacity=".5"/>`
 s+=`<g transform="translate(-20,0)">${aVessels({body:'#c3cbcf',shade:'#a2abb0',tum:'#d2d8db',hi:'#f5f7f7',coffee:'#7a4a2a',froth:'#e3c79c'})}</g>`
  const life=`${aCurtainLive('#d98c6a','#c47a5a','#9c553b','#b9694c',18)}`+cloud(480,170,1.1,'#fff2dc',3,50)+cloud(930,135,.8,'#fff2dc',6,64)+`<g class="sway" style="transform-origin:610px 250px">${P('M610 236l16 14-16 24-16-24z','#d9534f')}${S('M610 274q-10 20 4 36t-6 30','#b3402f',3)}</g><g transform="translate(-20,0)">${aSteam('#fff8e8')}</g>`
 return svg('wide',u,grainDef(u,3,1.2)+edgeDef(u,2),s,life,`<rect width="1600" height="900" filter="url(#${u}g)" opacity=".28"/>`)}
function aWideNight(){const u='a2',win=rough([[170,70],[800,58],[1430,72],[1442,350],[1436,650],[800,660],[160,654],[154,360]],3,3)
 let s=`<rect width="1600" height="900" fill="#2e2a4f"/>`+S(marks(0,0,1600,900,120,11,60,-.15,.4),'#3a3562',5,'opacity=".8"')+P(blob(380,380,330,360,14,60),'#f0b866','opacity=".13"')
 s+=`<clipPath id="${u}c"><path d="${win}"/></clipPath><g clip-path="url(#${u}c)">`+
  P(wob([[60,70],[1600,70],[1600,260],[60,250]],8,4),'#141c3d')+P(wob([[60,246],[1600,256],[1600,350],[60,342]],8,41),'#1d2a55')+P(wob([[60,340],[1600,348],[1600,440],[60,432]],6,42),'#2a3b6e')+
  P(blob(1240,236,128,128,3,61,20),'#f6efd0','opacity=".13"')+P(blob(1240,236,62,62,.8,62,20),'#f6efd0')+P(blob(1262,224,14,12,1,63),'#e6dcb4')+P(blob(1224,258,10,8,1,64),'#e6dcb4')+
  P(wob([[60,432],[600,426],[1000,434],[1600,428],[1600,700],[60,700]],4,7),'#14284a')+P(wob([[60,520],[700,514],[1600,524],[1600,700],[60,700]],5,43),'#0f2040')+
  S(marks(1180,440,120,210,36,65,34,0,.04),'#f6efd0',4,'opacity=".7"')+S(marks(100,445,1400,220,70,9,30,0,.08),'#233f66',3,'opacity=".8"')+
  `<g fill="#ffcf6b">`+Array.from({length:46},(_,i)=>`<circle class="${i%4?'':'tw'}" cx="${700+i*18+(i*37%11)}" cy="${429+(i*13%5)}" r="${1.4+(i%3)*.7}" opacity="${.5+(i%4)*.12}"/>`).join('')+`</g>`+
  P(rough([[1010,472],[1110,466],[1102,480],[1018,484]],1,21),'#0a1530')+`<circle cx="1062" cy="460" r="4" fill="#ffcf6b"/>`+stars(70,60,70,1500,300,66,'#fff7d6',2.4)+`</g>`
 s+=S(win,'#4d3328',30)+S(rough([[170,70],[160,654]],2,70,false),'#8a5a3b',12,'opacity=".8"')+aJasmine(205,92,'#fff6dc','#4d6a3a')
 s+=P(rough([[0,642],[1600,636],[1600,716],[0,722]],2,12),'#4d352c')+P(rough([[0,636],[1600,630],[1600,652],[0,658]],2,13),'#6b4a3a')+P(rough([[100,640],[560,638],[640,722],[40,724]],2,71),'#f0b866','opacity=".5"')+`<rect y="722" width="1600" height="178" fill="#241f42" opacity=".6"/>`
 s+=`<g transform="translate(-20,0)">${aVessels({body:'#8f9aa3',shade:'#5d6772',tum:'#a4aeb6',hi:'#ffe3b0',coffee:'#3b2314',froth:'#c9a77a'})}</g>`
 s+=aCurtain('#6f4a6a','#573a55','#7d5a78',18)+S('M1402 70L1400 640','#b9b2d6',4,'opacity=".7"')
 const life=`<g class="sway" style="transform-origin:380px 0px"><path d="M380 0V118" stroke="#1a1530" stroke-width="3"/>${P(blob(380,136,20,24,1,72),'#ffe19a')}${P(blob(380,136,60,64,4,73),'#ffcf6b','opacity=".25"')}${P(blob(380,136,110,114,6,74),'#ffcf6b','opacity=".12"')}</g><g transform="translate(-20,0)">${aSteam('#ffe9c4')}</g>`
 return svg('wide',u,grainDef(u,3,1.2)+edgeDef(u,2),s,life,`<rect width="1600" height="900" filter="url(#${u}g)" opacity=".28"/>`)}
function aTall(night){const u=night?'a4':'a3',bg=night?'#2b2750':'#efdcb4',mo=night?'#4b4886':'#d3b073'
 let s=`<rect width="390" height="844" fill="${bg}"/>`;const r=rng(9)
 for(let row=0;row<14;row++)for(let col=0;col<6;col++){const x=24+col*66+(row%2?33:0)+(r()-.5)*8,y=22+row*60+(r()-.5)*8
  s+=night?(row%2?P(wob([[x-7,y-10],[x+3,y-12],[x+9,y-2],[x+1,y+9],[x-8,y+4]],1.2,100+row*7+col),mo):`<path d="${star4(x,y,7)}" fill="${mo}"/>`)
  :(seaIcon(x,y,mo,row*7+col))}
 const arch=aArch(110,105,170,200,2)
 s+=night?P(blob(195,205,130,140,8,81),'#f0b866','opacity=".18"'):''
 s+=`<clipPath id="${u}c"><path d="${arch}"/></clipPath><g clip-path="url(#${u}c)">`+(night?
   `<rect x="100" y="95" width="190" height="220" fill="#141c3d"/>`+P(wob([[100,190],[290,184],[290,230],[100,236]],3,82),'#1d2a55')+P(blob(235,150,22,22,.5,83,20),'#f6efd0')+P(wob([[100,232],[290,228],[290,320],[100,320]],3,84),'#14284a')+S('M228 240h14M222 252h26M226 264h18M230 276h12','#f6efd0',3)+stars(18,110,110,170,80,85,'#fff7d6',2)
   :`<rect x="100" y="95" width="190" height="220" fill="#f6d3a4"/>`+P(wob([[100,215],[290,210],[290,230],[100,236]],3,82),'#fbe4b8')+P(blob(200,232,32,32,.5,83,20),'#fff3c9')+P(wob([[100,232],[290,228],[290,320],[100,320]],3,84),'#7db4ae')+S('M196 244h16M188 256h32M194 268h20','#fff0c2',3)+S(marks(105,240,180,60,14,86,22,0,.06),'#8fc4bd',2.5))+`</g>`+
  S(arch,night?'#4d3328':'#8b5a38',14)+P(rough([[96,300],[294,298],[294,318],[96,320]],2,87),night?'#6b4a3a':'#d9ab78')+
  `<g transform="translate(160,262) scale(.2)">${aVessels(night?{body:'#8f9aa3',shade:'#5d6772',tum:'#a4aeb6',hi:'#ffe3b0',coffee:'#3b2314',froth:'#c9a77a'}:{body:'#c3cbcf',shade:'#a2abb0',tum:'#d2d8db',hi:'#f5f7f7',coffee:'#7a4a2a',froth:'#e3c79c'})}</g>`
 const life=night?stars(14,20,20,350,90,88,'#fff7d6',2)+`${seaWaveTall('#fff')}<g class="sway" style="transform-origin:330px 130px"><path d="M330 130v20" stroke="#1a1530" stroke-width="2"/>${P(blob(330,160,11,14,1,89),'#ec6a3c')}${P(blob(330,160,30,34,3,90),'#ffcf6b','opacity=".25"')}</g>`
  :cloud(150,124,.5,'#fff2dc',3,40)+`<g class="sway" style="transform-origin:330px 190px"><path d="M330 178l9 8-9 14-9-14z" fill="#d9534f"/>${S('M330 200q-6 12 2 20t-3 18','#b3402f',2)}</g>${seaWaveTall('#fff8e8')}`
 return svg('tall',u,grainDef(u,3,1.2)+edgeDef(u,2),s,life,`<rect width="390" height="844" filter="url(#${u}g)" opacity=".28"/>`)}
renderPage({name:'A. Gouache memory',desc:'Soft opaque paint with grain, hand-cut wobbly edges, dry-brush streaks and a jasmine string on the frame. The window is the threshold. Morning: sun just clear of the sea, light across the ledge. Night: a hanging bulb lights the ledge, the moon lays a track on the sea, the far shore twinkles.',wideDay:aWideDay(),wideNight:aWideNight(),tallDay:aTall(false),tallNight:aTall(true)})

const cs=document.createElement('style');cs.textContent='.pleat{transform-box:fill-box;transform-origin:50% 0;animation:pl 4s ease-in-out infinite alternate}@keyframes pl{from{transform:skewX(-.6deg)}to{transform:skewX(-6.5deg)}}';document.head.appendChild(cs)
