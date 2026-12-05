// Bangalore cafe parts: a generic scooter, helmet, steel tumbler and davara, plastic stool, street-front cafe, rain trees.
const CF={sky:'#9a7aa6',sky2:'#f3ac84',sky3:'#fcd9a4',sun:'#ffc06a',halo:'#ffdca0',cloud:'#f6c0aa',wall:'#efd2a4',wallS:'#d8b07e',trim:'#8a5a3a',awn:'#3f7a6a',awn2:'#f4ead6',door:'#ffd98a',doorD:'#c98a4a',glass:'#f6c47a',road:'#8e7c80',road2:'#7a6a70',kerb:'#cdb08e',path:'#d9b88c',
 trunk:'#5e4232',leaf:'#4f7a46',leaf2:'#3e6a3e',pink:'#f0a4b8',pink2:'#e58aa2',body:'#3f8f8a',bodyD:'#2f6f6c',bodyL:'#6fb3a8',seat:'#2e2426',tyre:'#262026',rim:'#bdb4b4',chrome:'#e8e2da',helm:'#f2c24a',helmD:'#c8962a',visor:'#3a3036',steel:'#c9d0d3',steelD:'#9aa3a8',steelL:'#f4f6f6',coffee:'#7a4a2a',froth:'#e9cd9e',stool:'#c8423a',stoolD:'#9e2f2a',plant:'#4a8a50',pot:'#b8643e',bulb:'#fff0b8'}
// A step-through scooter facing right, origin on the ground between the wheels. No badge, no real model.
function scooter(x,y,s,c=CF,seed=1,flip=false){const w=(px)=>P(blob(px,-30,30,30,1.2,seed+Math.round(px)),c.tyre)+P(blob(px,-30,15,15,.8,seed+Math.round(px)+3),c.rim)+P(blob(px,-30,5,5,.4,seed+5),c.tyre)
 let g=w(-88)+w(98)
 g+=P(wob([[-138,-52],[-140,-88],[-118,-112],[-60,-122],[-4,-116],[22,-96],[20,-60],[-10,-50],[-56,-56],[-110,-58]],2.4,seed+10),c.body)+P(wob([[-130,-90],[-100,-110],[-40,-114],[-60,-100],[-112,-92]],1.5,seed+11),c.bodyL,'opacity=".7"')
 g+=P(wob([[16,-40],[74,-40],[78,-30],[12,-30]],1.2,seed+12),c.bodyD)
 g+=P(wob([[60,-38],[70,-90],[84,-142],[102,-150],[110,-120],[112,-70],[104,-44]],2,seed+13),c.body)+P(wob([[76,-120],[88,-142],[98,-140],[90,-110]],1,seed+14),c.bodyL,'opacity=".6"')
 g+=P(wob([[68,-54],[96,-70],[126,-56],[128,-44],[70,-44]],1.5,seed+15),c.bodyD)
 g+=P(wob([[-122,-116],[-110,-132],[-24,-132],[-2,-118],[-30,-112],[-116,-112]],1.6,seed+16),c.seat)
 g+=S('M98 -150L94 -170',c.seat,7)+S('M74 -172H120',c.seat,8)+S('M78 -172l-8 -22M116 -172l6 -22',c.seat,3)+P(blob(68,-196,7,5,.6,seed+17),c.chrome)+P(blob(124,-196,7,5,.6,seed+18),c.chrome)
 g+=P(blob(110,-160,13,10,1,seed+19),c.bulb)+P(blob(-140,-80,6,8,.6,seed+20),'#d9443a')+S('M-60 -36H8',c.chrome,4,'opacity=".7"')
 return `<g transform="translate(${x},${y}) scale(${flip?-s:s},${s})">${g}</g>`}
function helmet(x,y,s,c=CF,seed=1,col){col=col||c.helm;return `<g transform="translate(${x},${y}) scale(${s})">`+P(wob([[-30,0],[-30,-22],[-16,-38],[6,-40],[26,-28],[32,-6],[30,4],[-28,4]],1.5,seed),col)+P(wob([[4,-26],[30,-18],[32,-2],[6,-4]],1,seed+1),c.visor,'opacity=".85"')+P(blob(-12,-28,8,5,.6,seed+2),'#fff8e0','opacity=".55"')+S('M-28 2H30',col===c.helm?c.helmD:'#2a2a3a',4)+`</g>`}
// A steel tumbler standing in its davara, coffee frothed to the brim.
function tumbler(x,y,s,c=CF,seed=1,steam=true){let g=P(wob([[-46,0],[-40,-22],[40,-22],[46,0],[38,8],[-38,8]],1.2,seed),c.steelD)+P(wob([[-40,-20],[40,-20],[34,-8],[-34,-8]],1,seed+1),c.steel)
 g+=P(wob([[-26,-14],[26,-14],[32,-92],[-32,-92]],1.2,seed+2),c.steel)+P(wob([[12,-14],[26,-14],[32,-92],[16,-92]],1,seed+3),c.steelD,'opacity=".6"')+P(wob([[-20,-20],[-12,-20],[-14,-86],[-22,-86]],.8,seed+4),c.steelL,'opacity=".8"')
 g+=P(blob(0,-92,32,6,.6,seed+5),c.coffee)+P(blob(-2,-93,22,4,.5,seed+6),c.froth)
 const st=steam?`<g class="steam">${S('M0 -104C-14 -130 14 -150 -4 -176S10 -210 -4 -236','#fff8ea',6,'opacity=".8"')}</g>`:''
 return `<g transform="translate(${x},${y}) scale(${s})">${g}${st}</g>`}
// A red plastic stool, the kind outside every small cafe.
function stool(x,y,s,c=CF,seed=1){return `<g transform="translate(${x},${y}) scale(${s})">`+P(wob([[-40,0],[-30,-70],[30,-70],[40,0],[28,0],[20,-40],[-20,-40],[-28,0]],1.2,seed),c.stool)+P(blob(0,-72,44,9,.8,seed+1),c.stool)+P(blob(0,-74,34,5,.6,seed+2),c.stoolD,'opacity=".6"')+`</g>`}
// A small street-front cafe: cream wall, striped awning, glowing open door, a window, plants. No signboard text.
function cafeFront(x,y,w,h,c=CF,seed=1,glow=.9){let g=P(rough([[x,y],[x+w,y],[x+w,y-h],[x,y-h]],2,seed),c.wall)+P(rough([[x,y-h],[x+w,y-h],[x+w,y-h-26],[x,y-h-26]],1.5,seed+1),c.trim)
 g+=P(rough([[x+w*.12,y-h*.52],[x+w*.88,y-h*.52],[x+w*.88,y-h*.62],[x+w*.12,y-h*.62]],1,seed+2),c.wallS,'opacity=".6"')
 let st='';const n=10;for(let i=0;i<n;i++){const ax=x-14+i*(w+28)/n;st+=P(rough([[ax,y-h*.66],[ax+(w+28)/n,y-h*.66],[ax+(w+28)/n+4,y-h*.5],[ax+4,y-h*.5]],.8,seed+10+i),i%2?c.awn2:c.awn)}
 g+=st+P(rough([[x-14,y-h*.5],[x+w+18,y-h*.5],[x+w+18,y-h*.47],[x-14,y-h*.47]],.6,seed+30),c.awn)
 g+=P(rough([[x+w*.14,y],[x+w*.14,y-h*.44],[x+w*.42,y-h*.44],[x+w*.42,y]],1.2,seed+3),c.door,`opacity="${glow}"`)+S(rough([[x+w*.14,y],[x+w*.14,y-h*.44],[x+w*.42,y-h*.44],[x+w*.42,y]],1.2,seed+3,false),c.trim,6)
 g+=P(rough([[x+w*.54,y-h*.12],[x+w*.88,y-h*.12],[x+w*.88,y-h*.42],[x+w*.54,y-h*.42]],1,seed+4),c.glass,`opacity="${glow}"`)+S(`M${x+w*.71} ${y-h*.12}V${y-h*.42}M${x+w*.54} ${y-h*.27}H${x+w*.88}`,c.trim,5)+S(rough([[x+w*.54,y-h*.12],[x+w*.88,y-h*.12],[x+w*.88,y-h*.42],[x+w*.54,y-h*.42]],1,seed+4),c.trim,6)
 g+=P(blob(x+w*.6,y-h*.2,10,12,.8,seed+5),'#8a5a3a','opacity=".5"')+P(blob(x+w*.78,y-h*.2,10,12,.8,seed+6),'#8a5a3a','opacity=".5"')
 for(let i=0;i<5;i++)g+=S(`M${x+w*(.1+i*.2)} ${y-h*.5}v14`,c.seat,1.4)+`<circle class="tw" style="animation-delay:-${i*.6}s" cx="${f(x+w*(.1+i*.2))}" cy="${f(y-h*.5+18)}" r="5" fill="${c.bulb}"/>`
 g+=P(wob([[x+w*.44,y],[x+w*.46,y-30],[x+w*.52,y-30],[x+w*.54,y]],1,seed+7),c.pot)+P(blob(x+w*.49,y-48,22,24,3,seed+8),c.plant)+P(wob([[x+w*.92,y],[x+w*.93,y-26],[x+w*.99,y-26],[x+w*1,y]],1,seed+9),c.pot)+P(blob(x+w*.96,y-44,18,22,3,seed+11),c.plant)
 return g}
// A Bangalore rain tree with a pink-flowering tabebuia beside it.
function rainTree(x,y,r,c=CF,seed=1,pink=false){let g=S(`M${x} ${y}Q${x-10} ${y-r*.8} ${x+6} ${y-r*1.3}`,c.trunk,r*.16)+S(`M${x+2} ${y-r*1.1}Q${x-r*.5} ${y-r*1.4} ${x-r*.9} ${y-r*1.5}M${x+4} ${y-r*1.15}Q${x+r*.5} ${y-r*1.45} ${x+r*.9} ${y-r*1.55}`,c.trunk,r*.07)
 const a=pink?c.pink:c.leaf,b=pink?c.pink2:c.leaf2;g+=P(blob(x,y-r*1.6,r*1.3,r*.55,r*.06,seed,20),b)+P(blob(x-r*.5,y-r*1.75,r*.75,r*.4,r*.04,seed+1,16),a)+P(blob(x+r*.55,y-r*1.7,r*.7,r*.38,r*.04,seed+2,16),a)
 return g+S(marks(x-r*1.1,y-r*2,r*2.2,r*.6,30,seed+3,r*.1,0,.8),pink?'#fbd0dc':'#7aa060',3,'opacity=".7"')}
function cafeSky(){return `<rect width="1600" height="900" fill="${CF.sky}"/>`+gBand([[0,230],[1600,220],[1600,700],[0,700]],CF.sky2,2,8)+gBand([[0,400],[1600,392],[1600,700],[0,700]],CF.sky3,3,6)+P(blob(1240,520,180,180,4,3,18),CF.halo,'opacity=".45"')+P(blob(1240,524,84,84,1,4,20),CF.sun)}
// Far city: soft low blocks and a few water tanks, in haze.
function farCity(y,seed){const r=rng(seed);let g='';for(let x=-20;x<1640;){const w=60+r()*90,h=50+r()*110;g+=P(rough([[x,y],[x+w,y],[x+w,y-h],[x,y-h]],1.5,seed+Math.floor(x)),r()<.5?'#c79a92':'#b88a8c','opacity=".9"');if(r()<.3)g+=P(rough([[x+w*.3,y-h],[x+w*.6,y-h],[x+w*.6,y-h-18],[x+w*.3,y-h-18]],1,seed+Math.floor(x)+1),'#a87a80');x+=w-6}return g}
function cafeLife(){return cloud(560,150,1.1,CF.cloud,3,60,.8)+cloud(1060,110,.8,CF.cloud,6,70,.7)+[[720,230],[756,248],[790,224]].map(([x,y],i)=>`<g class="drift" style="animation-duration:${30+i*3}s;animation-delay:-${i*2}s">${S(`M${x} ${y}q8 -8 16 0q8 -8 16 0`,'#5a3a4a',3)}</g>`).join('')}
