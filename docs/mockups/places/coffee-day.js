// Filter coffee, the two daylight scenes: a darshini counter at 7 am, and junction traffic from a balcony at midday.
// A crown of leaves built from overlapping dabs.
function crown(x,y,rx,ry,cols,seed,n=26){const r=rng(seed);let g=P(blob(x,y,rx,ry,rx*.06,seed,20),cols[0]);for(let i=0;i<n;i++){const a=r()*Math.PI*2,d=Math.sqrt(r()),bx=x+Math.cos(a)*rx*.8*d,by=y+Math.sin(a)*ry*.75*d;g+=P(blob(bx,by,rx*(.18+r()*.14),ry*(.18+r()*.14),rx*.02,seed+i+1,10),cols[1+Math.floor(r()*(cols.length-1))],`opacity="${(.75+r()*.25).toFixed(2)}"`)}return g}
function crow(x,y,s){return `<g transform="translate(${x},${y}) scale(${s})">${P(blob(0,-18,20,13,1,880),'#26242a')}${P(blob(17,-30,9,9,.6,881),'#26242a')}${P('M25 -31l12 3-12 3z','#3a363c')}${P('M-18 -16l-22 8 4 -12z','#26242a')}${S('M-2 -6v10M6 -6v10','#3a363c',2.4)}<circle cx="19" cy="-32" r="1.6" fill="#e8e4d8"/></g>`}
// A steel counter: bright top edge, brushed front.
function steelCounter(y,lit){return P(rough([[0,y+16],[1600,y+10],[1600,y+130],[0,y+136]],2,301),'#a2a9ae')+S(marks(0,y+24,1600,100,90,302,90,Math.PI/2,.02),'#c4cacd',3,'opacity=".6"')+P(rough([[0,y-6],[1600,y-12],[1600,y+18],[0,y+24]],1.5,303),'#dde2e4')+S(`M0 ${y-4}L1600 ${y-10}`,'#ffffff',4,'opacity=".8"')+P(rough([[120,y-4],[900,y-10],[1000,y+16],[180,y+22]],2,304),lit,'opacity=".5"')+`<rect y="${y+130}" width="1600" height="${900-y-130}" fill="#5e5654"/>`}
// Upside-down tumblers stacked in a pyramid, ready for the next customers.
function tumblerStack(x,y,seed){let g='';const rows=[4,3,2,1];rows.forEach((n,k)=>{for(let i=0;i<n;i++){const cx=x+(i-(n-1)/2)*40,cy=y-k*36;g+=P(wob([[cx-18,cy],[cx-15,cy-34],[cx+15,cy-34],[cx+18,cy]],.6,seed+k*9+i),'#b9c0c4')+P(wob([[cx-16,cy-2],[cx-13,cy-32],[cx-6,cy-32],[cx-8,cy-2]],.4,seed+k*9+i+50),'#eef2f2')+S(`M${cx-18} ${cy}H${cx+18}`,'#7d878c',2.4)}});return g}
// The big brass coffee boiler with its tap.
function boiler(x,y,seed){return P(wob([[x-58,y],[x-64,y-60],[x-56,y-150],[x+56,y-150],[x+64,y-60],[x+58,y]],1.4,seed),'#c8902e')+P(wob([[x-50,y-6],[x-56,y-60],[x-48,y-144],[x-24,y-144],[x-28,y-60],[x-24,y-6]],1,seed+1),'#f0c868','opacity=".85"')+P(wob([[x+26,y-6],[x+30,y-60],[x+26,y-144],[x+48,y-144],[x+56,y-60],[x+50,y-6]],1,seed+2),'#9a6a20','opacity=".8"')+P(blob(x,y-152,60,10,1,seed+3),'#e0b048')+P(wob([[x-30,y-158],[x,y-186],[x+30,y-158]],1,seed+4),'#d8a040')+P(blob(x,y-190,8,6,.5,seed+5),'#7a5a2a')+S(`M${x-64} ${y-40}h-18v12`,'#9a6a20',8)+P(blob(x-82,y-24,5,4,.4,seed+6),'#7a5a2a')+S(`M${x-60} ${y-100}H${x+60}`,'#9a6a20',3,'opacity=".6"')}
function bananas(x,y,seed){let g=S(`M${x} 0V${y}`,'#5a4a30',4)+S(`M${x} ${y}v130`,'#6a7a3a',9);for(let k=0;k<5;k++)for(let i=-2;i<=2;i++){const by=y+18+k*24,bx=x+i*9,c=k<1?'#b8c850':'#f2cc3a';g+=P(`M${bx} ${by}q${i*7-4} 6 ${i*12-2} 26q3 2 6 0q${-i*3+2} -14 ${-i*8+4} -26z`,c)+P(blob(bx+i*12-1,by+26,2.4,2.4,.2,seed+k*5+i+2),'#5a4a2a')}return g}
// 5 am to 10 am: a darshini counter at opening time, the street outside in low gold sun, buses passing.
function kMorning(){const u='k1',open=rough([[130,100],[800,96],[1470,100],[1476,380],[1470,636],[800,640],[124,636],[120,380]],2,310)
 let s=`<rect width="1600" height="900" fill="#ece6d8"/>`+S(Array.from({length:30},(_,i)=>`M${i*56} 0V900`).join('')+Array.from({length:17},(_,i)=>`M0 ${i*56}H1600`).join(''),'#d4ccbc',2,'opacity=".8"')
 let out=`<rect width="1600" height="900" fill="#b8d0e2"/>`+gBand([[0,190],[1600,180],[1600,640],[0,640]],'#ecdcc8',2,8)+gBand([[0,300],[1600,292],[1600,640],[0,640]],'#f8cf98',3,6)
 out+=P(blob(330,300,180,170,4,311,18),'#ffe0a0','opacity=".5"')+P(blob(330,302,58,58,1,312,20),'#fff2c8')+roofs(330,313,'#d8c4b8','#8a7c80',40,120)
 out+=shops(60,1560,480,250,314)+`<rect x="0" y="200" width="1600" height="280" fill="#ffcf8a" opacity=".12"/>`
 out+=S(marks(40,250,1500,230,10,315,260,.35,.02),'#ffe2a8',30,'opacity=".08"')
 out+=P(rough([[0,480],[1600,476],[1600,496],[0,500]],1,316),'#d2c0a2')+P(wob([[0,496],[1600,492],[1600,604],[0,608]],3,317),'#8a8288')+S('M0 550H1600','#f4ead6',4,'stroke-dasharray="70 50" opacity=".6"')+P(rough([[0,604],[1600,600],[1600,640],[0,640]],1,318),'#d8c4a4')
 out+=S('M1250 600Q1240 480 1262 330',  '#5e4a3c',34)+crown(1280,250,230,120,['#3f6e4c','#4f8258','#5f9464','#77a874'],319,34)
 out+=wires(170,320)+crow(560,198,.8)+crow(640,204,.8)+crow(980,200,.75)
 out+=drive(700,560,.95,1,38,cityBus(330))+drive(1180,598,1,-1,26,autoRick(340))+drive(360,578,1,1,20,bike(350,'#2f6a9a'))+drive(260,598,1,-1,30,autoRick(360))
 out+=person(1010,632,1.25,'#f2ead6','#4a4a5a',370)+person(1080,630,1.2,'#c0392b','#3a3a48',375)+person(560,630,1.15,'#3f7a6a','#2e2e3a',380,false)
 s+=gClip(u,open,out)+S(open,'#5a4636',18)+P(rough([[110,84],[1490,80],[1490,124],[110,128]],1.5,321),'#8a868c')+S(Array.from({length:5},(_,i)=>`M114 ${90+i*8}H1486`).join(''),'#6e6a70',2)
 s+=P(wob([[380,96],[1100,96],[900,640],[180,640]],6,322),'#ffd890','opacity=".14"')
 s+=steelCounter(640,'#fff0c8')+tumblerStack(1150,640,330)+boiler(1370,640,340)+steelPair(190,642,.88,STEEL.fog)
 const life=bananas(240,130,350)+pairSteam(190,642,.88,'#ffffff')+`<g class="steam">${S('M1370 460C1356 430 1384 410 1370 380','#ffffff',8,'opacity=".7"')}</g>`
 return svg('wide',u,grainDef(u,3,1.2)+edgeDef(u,3),s,life,`<rect width="1600" height="900" filter="url(#${u}g)" opacity=".24"/>`)}
// An old rain tree trunk: thick, grooved bark, roots spreading into the ground.
function oldTrunk(x,y,w,h,seed,lean=0){let g=P(wob([[x-w*.9,y+10],[x-w*.5,y-20],[x-w*.42,y-h*.5],[x-w*.5+lean,y-h],[x+w*.5+lean,y-h],[x+w*.42,y-h*.5],[x+w*.5,y-20],[x+w,y+12]],3,seed),'#4a3a32')
 g+=P(wob([[x-w*.3,y-10],[x-w*.28,y-h*.6],[x-w*.32+lean,y-h],[x-w*.12+lean,y-h],[x-w*.08,y-h*.6],[x-w*.1,y-10]],2,seed+1),'#6a564a','opacity=".7"')
 return g+S(marks(x-w*.4,y-h,w*.8,h,30,seed+2,h*.2,-Math.PI/2,.08),'#2e241e',3,'opacity=".6"')}
// An Indian palm squirrel: grey-brown, three pale stripes, bushy tail.
function squirrel(){return P(blob(0,-8,16,8,.6,951),'#8a7462')+S('M-8 -12h14M-8 -9h14','#e8dcc4',1.4)+P(blob(15,-11,6,5,.4,952),'#8a7462')+P('M20 -12l5 1-5 2z','#5a4a3e')+P(wob([[-14,-8],[-30,-20],[-38,-34],[-30,-30],[-18,-14]],1,953),'#9a8472')+S('M-6 -2l-3 5M8 -2l3 5','#5a4a3e',2)}
function sunSpots(x0,y0,w,h,n,seed,col,op){const r=rng(seed);let g='';for(let i=0;i<n;i++)g+=P(blob(x0+r()*w,y0+r()*h,10+r()*34,3+r()*7,2,seed+i,10),col,`opacity="${(op*(.6+r()*.4)).toFixed(2)}"`);return g}
function gazebo(x,y){return P(rough([[x-60,y],[x+60,y],[x+60,y-10],[x-60,y-10]],1,961),'#e8e0d0')+S(`M${x-48} ${y-10}V${y-70}M${x-16} ${y-10}V${y-70}M${x+16} ${y-10}V${y-70}M${x+48} ${y-10}V${y-70}`,'#f4eee2',7)+P(wob([[x-66,y-68],[x,y-112],[x+66,y-68]],1,962),'#b4503c')+P(blob(x,y-114,5,7,.4,963),'#e0b048')}
const SHADE={lt:'#dde6dc',md:'#a4b0a6',dk:'#66726a',hi:'#fbfff0',warm:'#e8f0b0',coffee:'#5a3420',froth:'#dcc49a'}
// 10 am to 4 pm: a stone bench in deep shade under old rain trees; the park blazes in the sun beyond.
function kMidday(){const u='k2';let s=`<rect width="1600" height="900" fill="#e6f0d6"/>`
 const far=rng(501);for(let x=-60;x<1700;x+=90+far()*60)s+=crown(x,330-far()*50,110+far()*60,80+far()*30,['#9cbc8c','#aac89a','#8eb07e'],520+Math.floor(x),10)
 s+=P(wob([[0,400],[1600,392],[1600,640],[0,640]],5,502),'#c4dc84')+P(blob(900,470,520,90,10,503),'#e2ee9e','opacity=".7"')
 s+=P('M640 640C760 560 860 500 930 430L970 430C930 500 880 580 840 640Z','#e0b080')+P('M700 640C800 570 880 510 940 440L956 440C910 510 860 580 800 640Z','#f2cc98','opacity=".7"')
 s+=gazebo(1200,440)+S('M720 540V420','#2e2e30',5)+P(blob(720,412,10,14,1,504),'#2e2e30')+P(blob(720,414,5,8,.5,505),'#f4f0d8')
 s+=person(880,470,.55,'#e8e0d0','#4a5a6a',506,false)+person(560,500,.6,'#c0392b','#3a3a48',507,false)
 s+=S('M980 450V330M500 470V340','#5a4a3e',16)+crown(980,300,150,80,['#5f9a5e','#6faa66','#4f8a54'],508,22)+crown(500,310,140,80,['#5f9a5e','#6faa66','#4f8a54'],509,22)+P(blob(980,452,90,8,2,513),'#6a8a4a','opacity=".5"')+P(blob(500,472,80,8,2,514),'#6a8a4a','opacity=".5"')
 s+=P(wob([[0,620],[1600,612],[1600,900],[0,900]],4,510),'#4a6a44')+sunSpots(600,620,1000,120,26,511,'#d8e89a',.55)+S(marks(0,640,1600,260,60,512,24,0,.6),'#6a5a3a',3,'opacity=".5"')
 s+=oldTrunk(110,640,110,640,520,30)+oldTrunk(1440,640,140,640,530,-40)
 s+=S('M140 270Q400 200 700 230',  '#4a3a32',24)+S('M1400 230Q1180 170 960 200',  '#4a3a32',22)+S('M700 230q60 -4 110 20M960 200q-70 -10 -120 10','#4a3a32',10)
 s+=crown(300,90,420,170,['#2f5a38','#3f6e44','#4f8250','#2a4e32'],540,60)+crown(1300,80,460,170,['#2f5a38','#3f6e44','#4f8250','#2a4e32'],541,60)+crown(800,30,380,110,['#2f5a38','#3f6e44','#4f8250'],542,40)
 s+=sunSpots(0,0,1600,240,40,543,'#f4fac8',.5)
 s+=P(rough([[60,780],[90,780],[90,660],[60,660]],1,550),'#6e6862')+P(rough([[480,780],[510,780],[510,660],[480,660]],1,551),'#6e6862')+P(rough([[30,652],[560,648],[560,700],[30,704]],1.5,552),'#8e8780')+P(rough([[24,632],[566,628],[566,654],[24,658]],1.5,553),'#bdb6ae')+S('M30 634L560 630','#e6e2dc',3,'opacity=".7"')+P(blob(290,800,280,16,4,554),'#24341f','opacity=".5"')
 s+=sunSpots(40,628,500,24,6,555,'#f6fac8',.55)+steelPair(190,642,.88,SHADE)+P(blob(400,644,38,7,2,556),'#f6fac8','opacity=".6"')
 const leaves=rng(560);let fall='';for(let i=0;i<8;i++){const x=200+leaves()*1200,y=120+leaves()*100;fall+=`<g class="fall" style="animation-duration:${(10+leaves()*6).toFixed(1)}s;animation-delay:-${(leaves()*14).toFixed(1)}s">${P(wob([[x-6,y],[x,y-4],[x+6,y],[x,y+4]],1,570+i),i%2?'#c8b050':'#8aa050')}</g>`}
 const sq=`<g class="scurry"><g transform="translate(300,236) rotate(-10) scale(1.7)">${squirrel()}</g></g>`
 return svg('wide',u,grainDef(u,3,1.2)+edgeDef(u,3),s,sq+fall+pairSteam(190,642,.88,'#ffffff'),`<rect width="1600" height="900" filter="url(#${u}g)" opacity=".22"/>`)}
const pcss=document.createElement('style');pcss.textContent='.scurry{animation:scurry 9s ease-in-out infinite}@keyframes scurry{0%,12%{transform:translate(0,0)}40%,55%{transform:translate(330px,-26px)}85%,100%{transform:translate(0,0)}}';document.head.appendChild(pcss)
