// Kerala temple procession parts: elephants (front and side), riders with umbrella, fans and whisks, drummers, gate, lamp tower, stall.
const PR={sky:'#8a6a9e',sky2:'#f2a37a',sky3:'#fbd29a',sun:'#ffbf66',halo:'#ffd99a',cloud:'#f6b9a6',far:'#b07c80',far2:'#c48a7e',ground:'#c98a5a',ground2:'#b27250',dust:'#e8b07a',
 ele:'#5e5054',eleD:'#4a3e44',eleL:'#7a676a',tusk:'#f4ead6',gold:'#f2c14e',goldD:'#c38a2a',red:'#b8322a',cloth:'#a42a3a',skin:'#8a5a3c',skinD:'#6e4630',mundu:'#f6efe0',munduD:'#d8ccb4',hair:'#2a1e1a',
 roof:'#9a4a32',roofD:'#7a3626',wallG:'#efd9b0',wallS:'#d9bb8a',wood:'#6a3e26',trunk:'#5a3e2e',leaf:'#3f6a44',leaf2:'#2f5838',brass:'#e0a83a',lamp:'#ffd36b'}
const UMB=['#c0392b','#2f8a5a','#e0a020','#3a5fa8','#8e3a8a','#d9534f','#1f7a7a']
// Muthukuda: a tiered silk umbrella with a gold rim and hanging fringe, on a pole.
function umbrellaArt(x,y,r,col,seed){let s=S(`M${x} ${y+r*.2}V${y+r*1.9}`,PR.wood,r*.09)+P(wob([[x-r,y+r*.35],[x-r*.82,y-r*.12],[x-r*.45,y-r*.42],[x,y-r*.52],[x+r*.45,y-r*.42],[x+r*.82,y-r*.12],[x+r,y+r*.35]],r*.03,seed),col)
 s+=P(wob([[x-r*.62,y-r*.08],[x-r*.3,y-r*.32],[x,y-r*.38],[x+r*.3,y-r*.32],[x+r*.62,y-r*.08],[x+r*.3,y-r*.02],[x-r*.3,y-r*.02]],r*.02,seed+1),PR.gold,'opacity=".85"')+P(blob(x,y-r*.56,r*.12,r*.14,r*.01,seed+2),PR.gold)
 let fr='';for(let i=0;i<=10;i++){const fx=x-r+i*r*.2;fr+=`M${f(fx)} ${f(y+r*.35-Math.sin(i/10*Math.PI)*r*.05)}v${f(r*.22)}`}return s+S(fr,PR.gold,r*.06)+S(`M${x-r} ${y+r*.35}H${x+r}`,PR.goldD,r*.05)}
// Aalavattam: a round fan of peacock feathers on a pole.
function fan(x,y,r,seed){return S(`M${x} ${y}V${y+r*2.6}`,PR.wood,r*.12)+P(blob(x,y,r,r,r*.05,seed,16),'#2f6a5a')+P(blob(x,y,r*.75,r*.75,r*.04,seed+1,14),'#3f8a6a')+P(blob(x,y,r*.5,r*.5,r*.03,seed+2,12),PR.gold)+P(blob(x,y,r*.24,r*.24,r*.02,seed+3,10),'#2a4a8a')}
// Venchamaram: a white yak-tail whisk.
function whiskArt(x,y,h,seed,lean=0){return S(`M${x} ${y}L${x-lean*.2} ${y+h*1.4}`,PR.goldD,h*.08)+P(wob([[x,y+h*.1],[x-h*.24+lean,y-h*.4],[x+lean*.6,y-h*.95],[x+h*.24+lean,y-h*.4]],h*.04,seed),'#fbf6ea')+S(marks(x-h*.12+lean*.3,y-h*.8,h*.24,h*.8,6,seed+5,h*.3,-Math.PI/2,.3),'#e8dcc4',h*.04)}
// A rider sitting on the elephant, seen to the waist.
function rider(x,y,s,seed){return P(wob([[x-10*s,y],[x+10*s,y],[x+8*s,y-26*s],[x-8*s,y-26*s]],1*s,seed),PR.skin)+P(wob([[x-12*s,y-4*s],[x+12*s,y-4*s],[x+12*s,y+6*s],[x-12*s,y+6*s]],1*s,seed+1),PR.mundu)+P(blob(x,y-34*s,7*s,8*s,.6*s,seed+2,10),PR.skin)+P(blob(x,y-39*s,7*s,4*s,.5*s,seed+3,8),PR.hair)}
// Three riders on the back: umbrella in the middle, fan and whisk at the sides.
function riders(x,y,s,col,seed){return fan(x-30*s,y-74*s,14*s,seed)+whisk(x+30*s,y-60*s,26*s,seed+1,6*s)+umbrella(x,y-118*s,50*s,col,seed+2)+rider(x-30*s,y,s*.9,seed+3)+rider(x+30*s,y,s*.9,seed+4)+rider(x,y-2*s,s,seed+5)}
// Nettipattam: the gold forehead plate, front view, with rows of bosses and a fringe of bells.
function nettiFront(x,y,s,seed){const top=y-250*s,bot=y-96*s;let d=P(wob([[x-56*s,top+26*s],[x-30*s,top+4*s],[x,top],[x+30*s,top+4*s],[x+56*s,top+26*s],[x+34*s,top+70*s],[x+20*s,bot],[x,bot+10*s],[x-20*s,bot],[x-34*s,top+70*s]],1.2*s,seed),PR.red)
 d+=P(wob([[x-48*s,top+28*s],[x-26*s,top+10*s],[x,top+6*s],[x+26*s,top+10*s],[x+48*s,top+28*s],[x+28*s,top+70*s],[x+15*s,bot-6*s],[x,bot+2*s],[x-15*s,bot-6*s],[x-28*s,top+70*s]],1*s,seed+1),PR.gold)
 const r=rng(seed);let b='';for(let row=0;row<9;row++){const yy=top+18*s+row*15*s,half=row<3?36-row*2:30-row*3;for(let k=-half;k<=half;k+=12){if(Math.abs(k)>half)continue;b+=`<circle cx="${f(x+k*s)}" cy="${f(yy)}" r="${f(3.6*s)}" fill="${row%2?'#fff0b0':PR.goldD}"/>`}}
 let fr='';for(let i=-3;i<=3;i++)fr+=`<circle cx="${f(x+i*7*s)}" cy="${f(bot+16*s+Math.abs(i)*-2*s)}" r="${f(3.2*s)}" fill="${PR.gold}"/>`
 return d+b+fr+P(blob(x,top+22*s,10*s,10*s,.6*s,seed+3),'#fff0b0')}
// A caparisoned elephant seen from the front, origin between the front feet.
function eleFront(x,y,s,col,seed,orn=true){const e=PR.ele,ed=PR.eleD,el=PR.eleL;let g=''
 g+=P(blob(x,y-170*s,128*s,86*s,3*s,seed,18),ed)
 g+=P(rough([[x-122*s,y],[x-122*s,y-110*s],[x-80*s,y-110*s],[x-80*s,y]],1.4*s,seed+1),ed)+P(rough([[x+80*s,y],[x+80*s,y-110*s],[x+122*s,y-110*s],[x+122*s,y]],1.4*s,seed+2),ed)
 g+=P(rough([[x-78*s,y],[x-80*s,y-128*s],[x-30*s,y-128*s],[x-30*s,y]],1.4*s,seed+3),e)+P(rough([[x+30*s,y],[x+30*s,y-128*s],[x+80*s,y-128*s],[x+78*s,y]],1.4*s,seed+4),e)
 g+=S(`M${x-74*s} ${y-6*s}h40M${x+36*s} ${y-6*s}h40`,'#f0e6d0',4*s,'opacity=".6"')
 g+=P(blob(x-84*s,y-172*s,52*s,70*s,3*s,seed+5,16),e)+P(blob(x+84*s,y-172*s,52*s,70*s,3*s,seed+6,16),e)+P(blob(x-92*s,y-168*s,34*s,50*s,2*s,seed+7,14),el,'opacity=".4"')+P(blob(x+92*s,y-168*s,34*s,50*s,2*s,seed+8,14),el,'opacity=".4"')
 g+=P(blob(x,y-196*s,66*s,64*s,2*s,seed+9,16),e)+P(blob(x-28*s,y-246*s,30*s,22*s,1.5*s,seed+13,12),e)+P(blob(x+28*s,y-246*s,30*s,22*s,1.5*s,seed+14,12),e)+P(wob([[x-36*s,y-170*s],[x+36*s,y-170*s],[x+20*s,y-90*s],[x+16*s,y-30*s],[x+26*s,y-12*s],[x+8*s,y-6*s],[x-14*s,y-28*s],[x-20*s,y-90*s]],1.5*s,seed+10),e)
 g+=S(`M${x-6*s} ${y-80*s}h12M${x-7*s} ${y-64*s}h14M${x-6*s} ${y-48*s}h12`,ed,2.4*s,'opacity=".7"')
 g+=S(`M${x-24*s} ${y-128*s}Q${x-48*s} ${y-110*s} ${x-46*s} ${y-86*s}`,PR.tusk,9*s)+S(`M${x+24*s} ${y-128*s}Q${x+48*s} ${y-110*s} ${x+46*s} ${y-86*s}`,PR.tusk,9*s)
 g+=P(blob(x-34*s,y-196*s,4*s,3*s,.3*s,seed+11),'#1e1416')+P(blob(x+34*s,y-196*s,4*s,3*s,.3*s,seed+12),'#1e1416')
 if(orn){g+=nettiFront(x,y,s,seed+20)+S(`M${x-128*s} ${y-150*s}Q${x-136*s} ${y-196*s} ${x-118*s} ${y-238*s}`,col,9*s)+S(`M${x+128*s} ${y-150*s}Q${x+136*s} ${y-196*s} ${x+118*s} ${y-238*s}`,col,9*s)
  let bells='';for(let i=-4;i<=4;i++)bells+=`<circle cx="${f(x+i*15*s)}" cy="${f(y-140*s+Math.abs(i)*-3*s)}" r="${f(4.6*s)}" fill="${PR.gold}"/>`;g+=S(`M${x-62*s} ${y-128*s}Q${x} ${y-146*s} ${x+62*s} ${y-128*s}`,PR.goldD,3*s)+bells
  g+=riders(x,y-262*s,s,col,seed+40)}
 return g}
// An elephant from the side, facing right (flip for left). Origin between the feet.
function eleSide(x,y,s,col,seed,flip=false,orn=true){const e=PR.ele,ed=PR.eleD;let g=''
 g+=P(rough([[-100,0],[-102,-110],[-62,-110],[-64,0]],1.4,seed+1),ed)+P(rough([[56,0],[56,-110],[94,-110],[94,0]],1.4,seed+2),ed)
 g+=P(blob(0,-158,140,88,3,seed,20),e)+P(blob(-40,-208,60,30,2,seed+3,12),PR.eleL,'opacity=".35"')
 g+=P(rough([[-78,0],[-80,-118],[-38,-118],[-40,0]],1.4,seed+4),e)+P(rough([[76,0],[74,-118],[116,-118],[118,0]],1.4,seed+5),e)+S('M-76 -5h34M78 -5h36','#f0e6d0',4,'opacity=".6"')
 g+=S('M-136 -176Q-150 -130 -142 -84','#4a3e44',6)+P(blob(-142,-80,5,9,1,seed+6),'#2a2224')
 g+=P(blob(128,-196,58,56,2,seed+7,16),e)+P(blob(108,-232,30,22,2,seed+8,10),e)
 g+=P(wob([[150,-200],[178,-176],[186,-120],[184,-60],[190,-24],[206,-14],[198,-4],[176,-16],[166,-64],[158,-130],[136,-160]],2,seed+9),e)+S('M174 -100h12M176 -80h12M178 -60h12',ed,2.4,'opacity=".7"')
 g+=P(blob(96,-180,36,52,2,seed+10,14),ed)+S('M150 -134Q178 -120 196 -96',PR.tusk,9)+P(blob(146,-206,4,3,.3,seed+11),'#1e1416')
 if(orn){g+=P(wob([[118,-250],[152,-236],[176,-196],[186,-140],[176,-110],[160,-150],[140,-208]],1.2,seed+20),PR.red)+P(wob([[124,-244],[150,-230],[170,-196],[178,-146],[170,-124],[158,-158],[140,-210]],1,seed+21),PR.gold)
  let b='';for(let i=0;i<8;i++){const t=i/7;b+=`<circle cx="${f(132+t*42)}" cy="${f(-236+t*102)}" r="3.6" fill="${i%2?'#fff0b0':PR.goldD}"/>`};g+=b
  g+=P(rough([[-110,-226],[60,-226],[64,-150],[-114,-150]],2,seed+22),col,'opacity=".95"')+P(rough([[-110,-160],[64,-160],[64,-148],[-110,-148]],1,seed+23),PR.gold)
  let bells='';for(let i=0;i<9;i++)bells+=`<circle cx="${-104+i*20}" cy="-140" r="4.2" fill="${PR.gold}"/>`;g+=bells+S('M60 -150Q92 -128 120 -150',PR.goldD,3)}
 let top=orn?riders(-20,-232,1,col,seed+40):''
 return `<g transform="translate(${x},${y}) scale(${flip?-s:s},${s})">${g}${top}</g>`}
// Chenda drummer: white mundu, a tall drum hung at the hip, sticks raised.
function drummer(x,y,s,seed,up=0){const r=rng(seed),arm=up?-30:-12;return P(wob([[x-11*s,y],[x+11*s,y],[x+9*s,y-36*s],[x-9*s,y-36*s]],1*s,seed),PR.mundu)+P(wob([[x-10*s,y-36*s],[x+10*s,y-36*s],[x+8*s,y-66*s],[x-8*s,y-66*s]],1*s,seed+1),PR.skin)+S(`M${x-8*s} ${y-60*s}L${x+9*s} ${y-36*s}`,PR.mundu,4*s)+P(blob(x,y-74*s,7*s,8*s,.5*s,seed+2,10),PR.skin)+P(blob(x,y-79*s,7*s,4*s,.4*s,seed+3,8),PR.hair)
 +P(rough([[x+4*s,y-52*s],[x+22*s,y-52*s],[x+22*s,y-14*s],[x+4*s,y-14*s]],.8*s,seed+4),'#c08a4a')+P(blob(x+13*s,y-52*s,9*s,3*s,.3*s,seed+5),'#f4e4c0')+S(`M${x+4*s} ${y-40*s}h18M${x+4*s} ${y-28*s}h18`,PR.red,2*s)
 +S(`M${x+8*s} ${y-58*s}l${f(6*s)} ${f(arm*s)}M${x-6*s} ${y-58*s}l${f(16*s)} ${f((arm+6)*s)}`,'#4a2a1a',2.4*s)}
// Kerala temple gate: white walls, two tiers of sloping tiled roofs with curled eaves, a wooden door.
function keralaGate(x,y,s,seed,lit=false){let g=P(rough([[x-150*s,y],[x+150*s,y],[x+150*s,y-130*s],[x-150*s,y-130*s]],1.5*s,seed),PR.wallG)+P(rough([[x-150*s,y-10*s],[x+150*s,y-10*s],[x+150*s,y],[x-150*s,y]],1*s,seed+1),PR.wallS)
 g+=P(rough([[x-40*s,y],[x-40*s,y-96*s],[x,y-114*s],[x+40*s,y-96*s],[x+40*s,y]],1*s,seed+2),lit?PR.lamp:PR.wood,lit?'opacity=".85"':'')
 const roof=(w,yy,h,sd)=>P(wob([[x-w*s-20*s,yy+6*s],[x-w*s,yy],[x-w*s*.55,yy-h*s],[x,yy-h*s*1.25],[x+w*s*.55,yy-h*s],[x+w*s,yy],[x+w*s+20*s,yy+6*s],[x+w*s,yy+14*s],[x-w*s,yy+14*s]],1.5*s,sd),PR.roof)+S(marks(x-w*s,yy-h*s,w*2*s,h*s,22,sd+3,14*s,Math.PI/2.4,.2),PR.roofD,3*s,'opacity=".6"')
 g+=roof(180,y-130,60,seed+3)+P(rough([[x-100*s,y-190*s],[x+100*s,y-190*s],[x+100*s,y-238*s],[x-100*s,y-238*s]],1*s,seed+4),PR.wallS)+roof(120,y-238,52,seed+5)
 g+=P(blob(x,y-312*s,8*s,12*s,.4*s,seed+6),PR.brass)+S(`M${x-170*s} ${y-128*s}q-10 -10 -4 -22M${x+170*s} ${y-128*s}q10 -10 4 -22`,PR.roofD,5*s)
 return g}
// Deepastambham: a tiered brass lamp tower, lit at dusk.
function lampTower(x,y,s,lit,seed){let g=S(`M${x} ${y}V${y-150*s}`,PR.brass,10*s)+P(blob(x,y-4*s,22*s,8*s,1*s,seed),PR.goldD)
 for(let i=0;i<7;i++){const yy=y-24*s-i*20*s,w=34*s-i*3.4*s;g+=P(blob(x,yy,w,4*s,.5*s,seed+i+1,10),PR.brass);if(lit)for(let k=-2;k<=2;k++)g+=`<circle class="${(i+k)%3?'':'tw'}" cx="${f(x+k*w*.42)}" cy="${f(yy-5*s)}" r="${f(2.6*s)}" fill="${PR.lamp}"/>`}
 return (lit?P(blob(x,y-90*s,60*s,90*s,4*s,seed+20),PR.lamp,'opacity=".18"'):'')+g}
// The snack stall at the crowd edge: striped awning, glass jars, a hanging bulb, the seller.
function stall(x,y,s,seed){let g=S(`M${x-60*s} ${y}V${y-110*s}M${x+60*s} ${y}V${y-110*s}`,PR.wood,5*s)+P(rough([[x-66*s,y-50*s],[x+66*s,y-50*s],[x+66*s,y],[x-66*s,y]],1*s,seed),'#8a5a3a')
 let st='';for(let i=0;i<6;i++)st+=P(rough([[x-74*s+i*25*s,y-110*s],[x-49*s+i*25*s,y-110*s],[x-46*s+i*25*s,y-84*s],[x-71*s+i*25*s,y-84*s]],.6*s,seed+i),i%2?'#f6efe0':'#2f6a9a')
 g+=st;const jc=['#f2a0a0','#f6c860','#e88a4a','#f2a0a0'];for(let i=0;i<4;i++)g+=P(rough([[x-52*s+i*28*s,y-50*s],[x-32*s+i*28*s,y-50*s],[x-32*s+i*28*s,y-76*s],[x-52*s+i*28*s,y-76*s]],.6*s,seed+10+i),jc[i],'opacity=".9"')+P(rough([[x-54*s+i*28*s,y-76*s],[x-30*s+i*28*s,y-76*s],[x-30*s+i*28*s,y-81*s],[x-54*s+i*28*s,y-81*s]],.4*s,seed+20+i),'#d8d0c0')
 g+=S(`M${x} ${y-84*s}v8`,'#3a2a20',1.5*s)+`<circle class="tw" cx="${x}" cy="${f(y-72*s)}" r="${f(4*s)}" fill="#fff2b8"/>`+P(blob(x,y-70*s,22*s,18*s,2*s,seed+30),PR.lamp,'opacity=".25"')
 return g+drummerless(x+86*s,y,s*.9,seed+40)}
function drummerless(x,y,s,seed){return P(wob([[x-11*s,y],[x+11*s,y],[x+9*s,y-36*s],[x-9*s,y-36*s]],1*s,seed),'#3a6a8a')+P(wob([[x-10*s,y-36*s],[x+10*s,y-36*s],[x+8*s,y-64*s],[x-8*s,y-64*s]],1*s,seed+1),'#e8d4a8')+P(blob(x,y-72*s,7*s,8*s,.5*s,seed+2,10),PR.skin)+P(blob(x,y-77*s,7*s,4*s,.4*s,seed+3,8),PR.hair)}
// A crowd of small figures: heads and shoulders in many colours.
function crowd(x0,x1,y,seed,n,s=1){const r=rng(seed),cols=['#c0392b','#f6efe0','#e8a33a','#2e6fa3','#f6efe0','#7a3b95','#2f8a5a','#d9534f'];let g=''
 for(let i=0;i<n;i++){const x=x0+r()*(x1-x0),yy=y+r()*10*s,c=cols[Math.floor(r()*cols.length)];g+=P(rough([[x-7*s,yy],[x+7*s,yy],[x+5*s,yy-22*s],[x-5*s,yy-22*s]],.5*s,seed+i),c)+P(blob(x,yy-28*s,5*s,6*s,.4*s,seed+100+i,8),PR.skin)+P(blob(x,yy-31*s,5*s,3*s,.3*s,seed+200+i,8),PR.hair)}return g}
// Shared golden-hour sky, far palms and sandy ground.
function procSky(n){let s=`<rect width="1600" height="900" fill="${PR.sky}"/>`+gBand([[0,240],[1600,226],[1600,700],[0,700]],PR.sky2,2,8)+gBand([[0,420],[1600,410],[1600,700],[0,700]],PR.sky3,3,6)
 return s+P(blob(1380,470,170,170,4,3,18),PR.halo,'opacity=".45"')+P(blob(1380,474,82,82,1,4,20),PR.sun)}
function farPalms(seed,y=600){const r=rng(seed);let s='';for(let x=-20;x<1640;x+=90+r()*70)s+=gPalm(x,y+20,130+r()*110,(r()-.5)*60,PR.far,PR.far,seed+Math.floor(x),.62);for(let x=-40;x<1680;x+=60+r()*50)s+=P(blob(x,y+40-r()*16,50+r()*40,30+r()*14,4,seed+Math.floor(x)+900,12),PR.far2);return s+gBand([[0,y+40],[1600,y+36],[1600,y+90],[0,y+90]],PR.far2,seed+7,4)}
function procGround(seed,y=690){return P(wob([[0,y],[800,y-6],[1600,y],[1600,900],[0,900]],4,seed),PR.ground)+gBand([[0,y+90],[1600,y+80],[1600,900],[0,900]],PR.ground2,seed+1,6)+S(marks(0,y+10,1600,900-y,60,seed+2,60,0,.04),PR.dust,3,'opacity=".5"')}
function procLife(){return cloud(560,150,1.1,PR.cloud,3,60,.8)+cloud(1040,110,.8,PR.cloud,6,70,.7)+[[700,220],[736,238],[770,214]].map(([x,y],i)=>`<g class="drift" style="animation-duration:${30+i*3}s;animation-delay:-${i*2}s">${S(`M${x} ${y}q8 -8 16 0q8 -8 16 0`,'#4a3048',3)}</g>`).join('')}
function procPattern(bg,mo){return `<rect width="390" height="844" fill="${bg}"/>`+patternField(11,(x,y)=>P(wob([[x-12,y+2],[x-8,y-6],[x,y-9],[x+8,y-6],[x+12,y+2]],1,Math.floor(x*3+y)),mo)+S(`M${x} ${y+2}v12`,mo,2))}
// Riders twirl the umbrellas and wave the whisks: each turns on its own pole, at its own pace.
function umbrella(x,y,r,col,seed){return `<g class="twirl" style="animation-duration:${(2.6+(seed%4)*.5).toFixed(1)}s;animation-delay:-${((seed%7)*.6).toFixed(1)}s">${umbrellaArt(x,y,r,col,seed)}</g>`}
function whisk(x,y,h,seed,lean=0){return `<g class="wave" style="animation-delay:-${((seed%5)*.5).toFixed(1)}s">${whiskArt(x,y,h,seed,lean)}</g>`}
const prcss=document.createElement('style');prcss.textContent='.twirl{transform-box:fill-box;transform-origin:50% 100%;animation:twirl ease-in-out infinite alternate}@keyframes twirl{from{transform:rotate(-6deg) scaleX(.92)}to{transform:rotate(6deg) scaleX(1)}}.wave{transform-box:fill-box;transform-origin:50% 100%;animation:wave 1.8s ease-in-out infinite alternate}@keyframes wave{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}';document.head.appendChild(prcss)
