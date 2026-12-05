// The bar table up close: what sits on the white marble, from the side (looking in) and from above.
// No words on any label. Origins are the foot of each thing on the table, or its centre from above.
if(typeof crown==='undefined')window.crown=function(x,y,rx,ry,cols,seed,n=26){const r=rng(seed);let g=P(blob(x,y,rx,ry,rx*.06,seed,20),cols[0]);for(let i=0;i<n;i++){const a=r()*Math.PI*2,d=Math.sqrt(r()),bx=x+Math.cos(a)*rx*.8*d,by=y+Math.sin(a)*ry*.75*d;g+=P(blob(bx,by,rx*(.18+r()*.14),ry*(.18+r()*.14),rx*.02,seed+i+1,10),cols[1+Math.floor(r()*(cols.length-1))],`opacity="${(.75+r()*.25).toFixed(2)}"`)}return g}
const G=(x,y,s,inner)=>`<g transform="translate(${f(x)},${f(y)}) scale(${s})">${inner}</g>`
const dew=(x,y,w,h,n,seed)=>{const r=rng(seed);let g='';for(let i=0;i<n;i++)g+=`<circle cx="${f(x+r()*w)}" cy="${f(y+r()*h)}" r="${f(1+r()*1.8)}" fill="#fff6e0" opacity="${(.4+r()*.5).toFixed(2)}"/>`;return g}
// A big brown beer bottle, the 650 ml kind: plain cream label, gold foil on the neck.
function beerBottle(x,y,s,seed){let g=P(blob(0,2,40,6,1,seed),'#000','opacity=".28"')+P(wob(bottlePts(0,0,58,224,22,.56),.8,seed),'#4a2410')
 g+=P(wob([[8,-6],[8,-120],[22,-128],[24,-8]],.6,seed+1),'#8a4a1a','opacity=".8"')+S('M-18 -14V-118',BAR.glow2,5,'opacity=".55"')+S('M-6 -150V-196',BAR.glow2,3,'opacity=".5"')
 g+=P(rough([[-29,-56],[29,-56],[29,-110],[-29,-110]],.6,seed+2),'#e8dcc0')+P(rough([[-29,-96],[29,-96],[29,-104],[-29,-104]],.4,seed+3),'#b8402a')+P(blob(0,-78,12,10,.5,seed+4),'#c89a4a','opacity=".7"')
 g+=P(rough([[-12,-178],[12,-178],[12,-218],[-12,-218]],.4,seed+5),'#c8a040')+S('M-7 -182V-214',BAR.glow2,2,'opacity=".7"')+P(rough([[-13,-218],[13,-218],[12,-226],[-12,-226]],.4,seed+6),'#a88028')
 return G(x,y,s,g+dew(-26,-150,52,140,26,seed+7))}
// A dimpled glass beer mug, cold and full, foam over the rim.
function beerMug(x,y,s,seed){let g=P(blob(0,2,44,6,1,seed),'#000','opacity=".28"')+S('M34 -112C70 -112 72 -34 34 -34',`#efe2c8`,11,'opacity=".75"')+S('M34 -112C70 -112 72 -34 34 -34','#fffaf0',3,'opacity=".6"')
 g+=P(wob([[-36,0],[-40,-136],[40,-136],[36,0]],.8,seed+1),'#e8a030')+P(wob([[-36,0],[-38,-16],[38,-16],[36,0]],.5,seed+2),'#f4d48a')
 g+=P(wob([[14,-20],[18,-130],[34,-130],[32,-20]],.5,seed+3),'#c07a1a','opacity=".6"')
 for(let k=0;k<4;k++)for(let i=0;i<3;i++)g+=P(blob(-20+i*18+(k%2)*6,-36-k*24,6,9,.4,seed+10+k*3+i),'#fff2c8','opacity=".35"')
 g+=S('M-28 -24V-128',BAR.glow2,5,'opacity=".6"')+P(wob([[-42,-128],[-40,-146],[-20,-152],[0,-148],[20,-154],[42,-146],[42,-130],[30,-122],[26,-130],[0,-128]],1,seed+4),'#fbf2dc')+S('M-40 -140Q0 -150 40 -140','#ffffff',2,'opacity=".8"')
 return G(x,y,s,g+dew(-32,-120,64,100,34,seed+5))}
// The squat dimpled rum bottle with its cream cap and an oval label with no words.
function rumBottle(x,y,s,seed){let g=P(blob(0,2,46,6,1,seed),'#000','opacity=".3"')+P(wob([[-42,0],[-46,-22],[-46,-82],[-36,-104],[-14,-116],[-12,-140],[12,-140],[14,-116],[36,-104],[46,-82],[46,-22],[42,0]],1,seed),'#2a140a')
 for(let k=0;k<4;k++)for(let i=0;i<5;i++)g+=P(blob(-32+i*16+(k%2)*8,-16-k*22,4.5,6,.3,seed+10+k*5+i),'#6a3a1c','opacity=".55"')
 g+=P(rough([[-26,-38],[26,-38],[26,-80],[-26,-80]],.8,seed+1),'#e6d6b0')+S(rough([[-22,-42],[22,-42],[22,-76],[-22,-76]],.6,seed+2),'#8a2a1a',1.6,'opacity=".7"')
 g+=S('M-32 -20V-90',BAR.glow2,4,'opacity=".45"')+P(rough([[-13,-138],[13,-138],[13,-162],[-13,-162]],.4,seed+4),'#e8dcc0')+S('M-13 -146H13',BAR.wood,1.4,'opacity=".4"')
 return G(x,y,s,g)}
// A cola in the old ridged glass bottle: dark drink, red cap, plain red band.
function colaBottle(x,y,s,seed){let g=P(blob(0,2,22,4,.6,seed),'#000','opacity=".28"')+P(wob([[-17,0],[-21,-30],[-16,-62],[-21,-92],[-14,-122],[-8,-150],[-8,-172],[8,-172],[8,-150],[14,-122],[21,-92],[16,-62],[21,-30],[17,0]],.6,seed),'#3a1a10')
 g+=S('M-12 -80V-20M-4 -80V-20M4 -80V-20M12 -80V-20','#7a9a8a',1.4,'opacity=".6"')+P(rough([[-20,-92],[20,-92],[19,-108],[-19,-108]],.4,seed+1),'#c8281e')+S('M-12 -12V-140',BAR.glow2,3,'opacity=".5"')
 g+=P(rough([[-9,-170],[9,-170],[9,-180],[-9,-180]],.3,seed+2),'#d02a20')+P(wob([[-8,-150],[-8,-168],[8,-168],[8,-150]],.3,seed+3),'#8aa898','opacity=".45"')
 return G(x,y,s,g)}
// A short glass of rum and cola: ice, a lime wedge on the rim, bubbles rising.
function rumGlass(x,y,s,seed){let g=P(blob(0,2,30,5,.6,seed),'#000','opacity=".28"')+P(wob([[-24,0],[-27,-128],[27,-128],[24,0]],.6,seed+1),'#f0e4d4','opacity=".3"')+S('M-27 -128L-24 0M27 -128L24 0','#fff6e8',2,'opacity=".6"')
 g+=P(wob([[-23,-8],[-25,-100],[25,-100],[23,-8]],.6,seed+2),'#7a3214')+P(wob([[8,-10],[10,-98],[23,-98],[21,-10]],.4,seed+3),'#b8561e','opacity=".6"')+P(blob(0,-100,25,4,.4,seed+4),'#a8582a')
 g+=P(rough([[-19,-112],[-2,-114],[0,-94],[-17,-92]],1,seed+5),'#f4ece4','opacity=".6"')+P(rough([[2,-104],[18,-106],[18,-88],[4,-88]],1,seed+6),'#f4ece4','opacity=".5"')+P(rough([[-12,-80],[4,-82],[4,-66],[-10,-64]],1,seed+11),'#f4ece4','opacity=".3"')
 g+=dew(-18,-96,36,84,12,seed+7)+P(wob([[6,-128],[14,-148],[32,-144],[34,-128]],.6,seed+8),'#6aa03a')+P(wob([[12,-130],[17,-142],[29,-139],[30,-130]],.4,seed+9),'#d8e890')
 g+=S('M-27 -128H27',`#ffffff`,2,'opacity=".6"')+S('M-18 -12V-120',BAR.glow2,3,'opacity=".5"')+P(wob([[-24,0],[-24,-8],[24,-8],[24,0]],.4,seed+10),'#f0e4d4','opacity=".55"')
 return G(x,y,s,g)}
// A small steel plate of bar food, seen low: peanut masala or chilli chicken.
function sidePlate(x,y,rx,kind,seed){const r=rng(seed),ry=rx*.28;let g=P(blob(x,y+4,rx*1.02,ry,1,seed),'#000','opacity=".25"')+P(blob(x,y,rx,ry,1,seed+1),'#c6ccd0')+P(blob(x,y-1,rx*.8,ry*.72,1,seed+2),'#9aa2a8')+S(`M${x-rx*.9} ${y-ry*.3}Q${x} ${y-ry*1.2} ${x+rx*.9} ${y-ry*.3}`,'#ffffff',2,'opacity=".6"')
 g+=P(blob(x,y-ry*.35,rx*.62,ry*.7,2,seed+3),kind==='nuts'?'#c89a5a':'#7a2410')
 const cols=kind==='nuts'?['#e0b878','#d8a860','#c0392b','#4a8a3a','#efe0ec','#e0b878']:['#9a2e14','#b8461e','#7a1e0e','#3a8a2a','#efe0ec','#b8461e']
 for(let i=0;i<(kind==='nuts'?60:22);i++){const a=r()*Math.PI*2,d=Math.sqrt(r()),bx=x+Math.cos(a)*rx*.58*d,by=y-ry*.4+Math.sin(a)*ry*.6*d-(1-d)*ry*.35,c=cols[Math.floor(r()*cols.length)],sz=kind==='nuts'?(c.startsWith('#e0')||c.startsWith('#d8')?5:3):(c==='#3a8a2a'||c==='#efe0ec'?5:9)
  g+=P(blob(bx,by,sz,sz*.7,sz*.12,seed+10+i,8),c);if(kind!=='nuts'&&sz>6)g+=P(blob(bx-2,by-2,sz*.35,sz*.2,.2,seed+80+i,6),'#ffd0a0','opacity=".6"')}
 return g}
// The small yellow caddy: paper napkins standing up, a pot of toothpicks.
function caddy(x,y,s,seed){let g=P(blob(0,2,40,5,.6,seed),'#000','opacity=".25"')
 for(let i=0;i<5;i++)g+=P(rough([[-26+i*5,-40],[-6+i*5,-40],[-10+i*5,-70-i*2],[-24+i*5,-66-i*2]],.6,seed+i),i%2?'#ffffff':'#efe8e0')
 g+=S('M16 -40V-74M20 -40V-78M24 -40V-72M18 -40V-80',`#d8b880`,1.6)+P(rough([[-34,0],[34,0],[34,-44],[-34,-44]],.8,seed+9),BAR.yellow)+P(rough([[-34,-44],[34,-44],[30,-50],[-30,-50]],.6,seed+10),'#f8d860')+S('M-34 -22H34','#c89a10',1.6,'opacity=".6"')+S('M-30 -40V-4','#fff4b0',3,'opacity=".6"')
 return G(x,y,s,g)}
// From above. Shadows fall down and to the left, away from the bar's light.
const sh=(x,y,r,seed)=>P(blob(x-r*.2,y+r*.22,r*1.04,r*1.04,r*.05,seed),'#3a2a3a','opacity=".22"')
function tdMug(x,y,r,seed,ang=0){const hx=x+Math.cos(ang)*r*1.15,hy=y+Math.sin(ang)*r*1.15;return sh(x,y,r,seed)+S(`M${f(x+Math.cos(ang-.5)*r)} ${f(y+Math.sin(ang-.5)*r)}Q${f(hx+Math.cos(ang)*r*.4)} ${f(hy+Math.sin(ang)*r*.4)} ${f(x+Math.cos(ang+.5)*r)} ${f(y+Math.sin(ang+.5)*r)}`,'#efe2c8',r*.2,'opacity=".8"')
 +P(blob(x,y,r,r,r*.02,seed+1),'#e8c890','opacity=".85"')+P(blob(x,y,r*.88,r*.88,r*.02,seed+2),'#d89028')+P(blob(x,y,r*.76,r*.76,r*.06,seed+3),'#f8eed6')+dew(x-r*.5,y-r*.5,r,r,14,seed+4).replace(/#fff6e0/g,'#e8d4a8')+S(`M${f(x-r*.7)} ${f(y-r*.45)}Q${f(x-r*.3)} ${f(y-r*.95)} ${f(x+r*.4)} ${f(y-r*.85)}`,'#ffffff',r*.08,'opacity=".7"')}
function tdBottle(x,y,r,col,seed){return sh(x,y,r,seed)+P(blob(x,y,r,r,r*.02,seed+1),col)+P(blob(x+r*.12,y-r*.1,r*.7,r*.7,r*.02,seed+2),'#ffffff','opacity=".12"')+P(blob(x,y,r*.38,r*.38,r*.02,seed+3),col)+P(wob(scallop(x,y,r*.4,10,r*.04),r*.01,seed+4),'#c8a040')+P(blob(x,y,r*.26,r*.26,r*.02,seed+5),'#e0bc58')+S(`M${f(x-r*.8)} ${f(y-r*.2)}Q${f(x-r*.6)} ${f(y-r*.75)} ${f(x-r*.1)} ${f(y-r*.85)}`,BAR.glow2,r*.08,'opacity=".6"')}
function tdRumBottle(x,y,r,seed){const q=rng(seed);let g=sh(x,y,r,seed)+P(blob(x,y,r,r,r*.02,seed+1),'#2a140a');for(let i=0;i<16;i++){const a=i/16*Math.PI*2;g+=P(blob(x+Math.cos(a)*r*.78,y+Math.sin(a)*r*.78,r*.1,r*.1,.2,seed+10+i),'#6a3a1c','opacity=".6"')}
 return g+P(blob(x,y,r*.5,r*.5,r*.02,seed+2),'#3a1c0e')+P(blob(x,y,r*.32,r*.32,r*.02,seed+3),'#e8dcc0')+S(`M${f(x-r*.85)} ${f(y-r*.1)}Q${f(x-r*.6)} ${f(y-r*.8)} ${f(x)} ${f(y-r*.9)}`,BAR.glow2,r*.07,'opacity=".5"')}
function tdRum(x,y,r,seed){return sh(x,y,r,seed)+P(blob(x,y,r,r,r*.02,seed+1),'#f0e4d4','opacity=".55"')+P(blob(x,y,r*.88,r*.88,r*.02,seed+2),'#5a2410')+P(rough([[x-r*.5,y-r*.4],[x-r*.05,y-r*.5],[x,y-r*.05],[x-r*.45,y+r*.02]],r*.03,seed+3),'#f4ece4','opacity=".5"')+P(rough([[x+r*.05,y+r*.05],[x+r*.5,y],[x+r*.48,y+r*.45],[x+r*.08,y+r*.48]],r*.03,seed+4),'#f4ece4','opacity=".4"')
 +P(wob([[x+r*.55,y-r*.75],[x+r*1.05,y-r*.35],[x+r*.75,y-r*.15]],r*.02,seed+5),'#6aa03a')+P(wob([[x+r*.6,y-r*.6],[x+r*.92,y-r*.36],[x+r*.74,y-r*.26]],r*.01,seed+6),'#d8e890')+S(`M${f(x-r*.8)} ${f(y-r*.3)}Q${f(x-r*.5)} ${f(y-r*.85)} ${f(x+r*.1)} ${f(y-r*.92)}`,'#ffffff',r*.07,'opacity=".6"')}
function tdPlate(x,y,r,kind,seed){const q=rng(seed);let g=sh(x,y,r,seed)+P(blob(x,y,r,r,r*.02,seed+1),'#c6ccd0')+P(blob(x,y,r*.8,r*.8,r*.02,seed+2),'#a4acb2')+S(`M${f(x-r*.9)} ${f(y-r*.3)}Q${f(x-r*.6)} ${f(y-r*.85)} ${f(x+r*.1)} ${f(y-r*.95)}`,'#ffffff',r*.05,'opacity=".7"')
 const cols=kind==='nuts'?['#e0b878','#d8a860','#c0392b','#4a8a3a','#efe0ec','#e0b878','#d8a860']:['#9a2e14','#b8461e','#7a1e0e','#3a8a2a','#efe0ec','#b8461e','#9a2e14']
 g+=P(blob(x,y,r*.62,r*.6,r*.04,seed+3),kind==='nuts'?'#c89a5a':'#7a2410')
 for(let i=0;i<(kind==='nuts'?90:30);i++){const a=q()*Math.PI*2,d=Math.sqrt(q())*r*.6,c=cols[Math.floor(q()*cols.length)],sz=kind==='nuts'?(c==='#e0b878'||c==='#d8a860'?r*.07:r*.04):(c==='#3a8a2a'||c==='#efe0ec'?r*.07:r*.12)
  g+=P(blob(x+Math.cos(a)*d,y+Math.sin(a)*d,sz,sz*.75,sz*.12,seed+10+i,8),c);if(kind!=='nuts'&&sz>r*.1)g+=P(blob(x+Math.cos(a)*d-sz*.3,y+Math.sin(a)*d-sz*.3,sz*.3,sz*.18,.2,seed+90+i,6),'#ffd0a0','opacity=".6"')}
 return g}
function tdCaddy(x,y,w,h,seed){return P(rough([[x-w/2+6,y-h/2+10],[x+w/2+6,y-h/2+10],[x+w/2+6,y+h/2+10],[x-w/2+6,y+h/2+10]],2,seed),'#3a2a3a','opacity=".22"')+P(rough([[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],2,seed+1),BAR.yellow)+P(rough([[x-w/2+8,y-h/2+8],[x+w*.12,y-h/2+8],[x+w*.12,y+h/2-8],[x-w/2+8,y+h/2-8]],1.5,seed+2),'#ffffff')+S(marks(x-w/2+12,y-h/2+12,w*.55,h-24,6,seed+3,w*.4,0,.05),'#e0d8d0',2)+P(blob(x+w*.3,y,w*.14,w*.14,1,seed+4),'#d8a010')+S(marks(x+w*.2,y-w*.1,w*.2,w*.2,10,seed+5,4,.7,1),'#f0d8a0',2.4)}
// A black folding chair from above: slatted seat, the back rail.
function tdChair(x,y,s,ang,seed){const sl=Array.from({length:5},(_,i)=>P(rough([[-40,-44+i*18],[40,-44+i*18],[40,-34+i*18],[-40,-34+i*18]],.8,seed+i),BAR.iron)).join('')
 return `<g transform="translate(${x},${y}) rotate(${ang}) scale(${s})">${P(rough([[-38,-36],[52,-36],[52,60],[-38,60]],2,seed+8),'#3a2a3a','opacity=".22"')}${S('M-46 -50V50M46 -50V50',BAR.iron,6)}${sl}${P(rough([[-48,52],[48,52],[48,66],[-48,66]],1,seed+9),BAR.iron)}</g>`}
// A forearm and hand reaching in from the edge to hold a mug.
function tdArm(x0,y0,x1,y1,w,skin,sleeve,seed,watch){const a=Math.atan2(y1-y0,x1-x0),nx=-Math.sin(a)*w/2,ny=Math.cos(a)*w/2,mx=lerp(x0,x1,.55),my=lerp(y0,y1,.55)
 let g=P(rough([[x0+nx*1.4,y0+ny*1.4],[mx+nx*1.3,my+ny*1.3],[mx-nx*1.3,my-ny*1.3],[x0-nx*1.4,y0-ny*1.4]],1.5,seed),sleeve)+P(wob([[mx+nx,my+ny],[x1+nx*.9,y1+ny*.9],[x1+Math.cos(a)*w*.5,y1+Math.sin(a)*w*.5],[x1-nx*.9,y1-ny*.9],[mx-nx,my-ny]],1.2,seed+1),skin)
 if(watch)g+=P(rough([[mx+nx*1.05,my+ny*1.05],[mx+nx*1.05+Math.cos(a)*14,my+ny*1.05+Math.sin(a)*14],[mx-nx*1.05+Math.cos(a)*14,my-ny*1.05+Math.sin(a)*14],[mx-nx*1.05,my-ny*1.05]],.6,seed+2),'#2a2422')
 for(let i=0;i<4;i++){const t=(i-1.5)/2.2;g+=S(`M${f(x1+nx*t)} ${f(y1+ny*t)}l${f(Math.cos(a)*w*.55)} ${f(Math.sin(a)*w*.55)}`,skin,w*.2)}
 return g+S(`M${f(mx+nx*.6)} ${f(my+ny*.6)}L${f(x1+nx*.5)} ${f(y1+ny*.5)}`,'#ffffff',2,'opacity=".18"')}
// A rain tree leaf: paired leaflets on a stalk, green or turning yellow.
function rtLeaf(x,y,s,ang,col,seed){let g=S('M0 0L0 -60',col==='#c8a040'?'#8a6a2a':'#3a5a2a',2);for(let i=0;i<5;i++)g+=P(blob(-8,-10-i*11,8,4,.3,seed+i,8),col)+P(blob(8,-14-i*11,8,4,.3,seed+10+i,8),col)
 return `<g transform="translate(${x},${y}) rotate(${ang}) scale(${s})">${g}</g>`}
