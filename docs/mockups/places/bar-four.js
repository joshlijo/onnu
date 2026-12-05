// The bar at four times of day: view A, same table, same camera; the light, the crowd and our table change.
// Loaded after bar-evening's pieces (bar-seat.js, bar-food.js, bar-food2.js, bar-food-page.js).
// A tall glass: rum and cola with ice and lime, or fresh lime soda with a straw and mint.
function highball3(pr,X,Y,seed,kind){const r=.03,h=.13,soda=kind==='soda',q=rng(seed);let g=tableShadow(pr,X,Y,r*1.1,seed,.24)+cyl(pr,X,Y,r,r*1.08,0,h,'#f0e8dc',seed+1,'opacity=".35"')
 g+=cyl(pr,X,Y,r*.94,r*1.02,.008,h*.82,soda?'#e6eec0':'#6e2c12',seed+2,soda?'opacity=".85"':'')+cyl(pr,X,Y,r*.94,r*.96,.008,.02,'#ffffff',seed+3,'opacity=".25"')
 const a=ell(pr,X,Y,.01,r),b=ell(pr,X,Y,h*.8,r);g+=S(`M${f(a.cx+a.rx*.45)} ${f(a.cy)}L${f(b.cx+b.rx*.5)} ${f(b.cy)}`,soda?'#c8d890':'#a8501c',a.rx*.3,'opacity=".6"')+S(`M${f(a.cx-a.rx*.6)} ${f(a.cy)}L${f(b.cx-b.rx*.65)} ${f(ell(pr,X,Y,h-.005,r).cy)}`,'#ffffff',a.rx*.16,'opacity=".7"')
 for(let k=0;k<10;k++){const e=ell(pr,X,Y,.02+q()*h*.7,r*.6);g+=`<circle cx="${f(e.cx+(q()-.5)*e.rx*1.6)}" cy="${f(e.cy)}" r="${f(1+q()*1.4)}" fill="#ffffff" opacity=".7"/>`}
 g+=disc(pr,X,Y,h*.82,r*1.0,soda?'#f2f6d8':'#8e3c16',seed+4)
 for(let i=0;i<3;i++){const p=pr(X+(i-1)*.012,Y+(i%2)*.008,h*.84),s=sc(pr,X,Y)*.011;g+=P(rough([[p[0]-s,p[1]-s*.6],[p[0]+s,p[1]-s*.7],[p[0]+s*.9,p[1]+s*.5],[p[0]-s*.9,p[1]+s*.6]],s*.1,seed+10+i,true,200),'#f4f2ee','opacity=".7"')}
 if(soda){const p=pr(X+.008,Y,h*.84),t=pr(X+.03,Y+.01,h+.07);g+=S(`M${f(p[0])} ${f(p[1])}L${f(t[0])} ${f(t[1])}`,'#e8e2d8',sc(pr,X,Y)*.006)+S(`M${f(p[0])} ${f(p[1])}L${f(t[0])} ${f(t[1])}`,'#3a9a5a',sc(pr,X,Y)*.006,`stroke-dasharray="${f(sc(pr,X,Y)*.01)} ${f(sc(pr,X,Y)*.01)}"`)
  const m=pr(X-.01,Y+.005,h*.86),s=sc(pr,X,Y)*.009;g+=P(blob(m[0],m[1],s,s*.6,s*.1,seed+20),'#3a8a2a')+P(blob(m[0]+s*.9,m[1]-s*.4,s*.8,s*.5,s*.1,seed+21),'#4aa03a')}
 const L=pr(X+r*.8,Y-r*.5,h),s=sc(pr,X,Y)*.022;g+=`<g transform="translate(${f(L[0])},${f(L[1])})">`+P(blob(0,0,s,s*.95,s*.06,seed+30,14),'#6aa83a')+P(blob(0,0,s*.82,s*.78,s*.05,seed+31,14),'#dcec9a')+S(`M0 0L${f(-s*.7)} 0M0 0L${f(s*.35)} ${f(-s*.6)}M0 0L${f(s*.35)} ${f(s*.6)}M0 0L${f(-s*.35)} ${f(-s*.6)}M0 0L${f(-s*.35)} ${f(s*.6)}M0 0L${f(s*.7)} 0`,'#b8d070',1.2)+`</g>`
 return g+S(wob(ring(pr,X,Y,h,r*1.08),.4,seed+5),'#ffffff',1.8,'opacity=".7"')}
// The squat dimpled rum bottle, cream cap, a cream label with no words.
function rumBottle3(pr,X,Y,seed){let g=tableShadow(pr,X,Y,.05,seed,.3)+cyl(pr,X,Y,.046,.046,0,.1,'#2a140a',seed+1)+cyl(pr,X,Y,.046,.017,.1,.135,'#2a140a',seed+2)+cyl(pr,X,Y,.016,.016,.135,.165,'#2a140a',seed+3)+cyl(pr,X,Y,.018,.018,.165,.19,'#e8dcc0',seed+4)+disc(pr,X,Y,.19,.018,'#f4ecd8',seed+5)
 const q=rng(seed+6);for(let k=0;k<4;k++)for(let i=0;i<5;i++){const e=ell(pr,X,Y,.015+k*.022,.046);g+=P(blob(e.cx+(i-2)*e.rx*.38,e.cy+e.ry*.85,e.rx*.1,e.rx*.13,.3,seed+20+k*5+i),'#6a3a1c','opacity=".6"')}
 const a=ell(pr,X,Y,.03,.046),b=ell(pr,X,Y,.075,.046);g+=P(rough([[a.cx-a.rx*.5,a.cy+a.ry],[a.cx+a.rx*.5,a.cy+a.ry],[b.cx+b.rx*.5,b.cy+b.ry],[b.cx-b.rx*.5,b.cy+b.ry]],1,seed+7,true,200),'#e6d6b0')+S(rough([[a.cx-a.rx*.42,a.cy+a.ry-3],[a.cx+a.rx*.42,a.cy+a.ry-3],[b.cx+b.rx*.42,b.cy+b.ry+3],[b.cx-b.rx*.42,b.cy+b.ry+3]],.6,seed+8,true,200),'#8a2a1a',1.4)
 return g+S(`M${f(a.cx-a.rx*.75)} ${f(ell(pr,X,Y,.01,.046).cy+a.ry)}L${f(a.cx-a.rx*.75)} ${f(ell(pr,X,Y,.095,.046).cy+a.ry)}`,BAR.glow2,a.rx*.1,'opacity=".5"')}
// A cola in the ridged glass bottle: dark drink, red band, red cap.
function colaBottle3(pr,X,Y,seed){let g=tableShadow(pr,X,Y,.03,seed,.28)+cyl(pr,X,Y,.026,.024,0,.06,'#3a1a10',seed+1)+cyl(pr,X,Y,.024,.027,.06,.11,'#3a1a10',seed+2)+cyl(pr,X,Y,.027,.012,.11,.16,'#4a2a1a',seed+3)+cyl(pr,X,Y,.012,.012,.16,.2,'#7a9a8a',seed+4,'opacity=".7"')+cyl(pr,X,Y,.013,.013,.2,.21,'#d02a20',seed+5)+disc(pr,X,Y,.21,.013,'#e84a3a',seed+6)
 g+=cyl(pr,X,Y,.0255,.0255,.07,.095,'#c8281e',seed+7);const a=ell(pr,X,Y,.01,.026);g+=S(`M${f(a.cx-a.rx*.55)} ${f(a.cy)}L${f(a.cx-a.rx*.6)} ${f(ell(pr,X,Y,.15,.026).cy)}`,'#ffffff',a.rx*.14,'opacity=".5"')
 return g}
// The morning paper folded in half: grey columns, a photo block, nothing readable.
const paper3=(pr,X,Y,ang,seed)=>flat3(pr,X,Y,.2,.28,ang,'#e8e4da',seed,C=>P(rough([C(-.08,.04),C(-.01,.04),C(-.01,.11),C(-.08,.11)],.6,seed+3,true,200),'#9a968e')+S([...Array(9)].map((_,i)=>`M${C(.01,.11-i*.012).map(f).join(' ')}L${C(.085,.11-i*.012).map(f).join(' ')}`).join('')+[...Array(7)].map((_,i)=>`M${C(-.085,.02-i*.014).map(f).join(' ')}L${C(.085,.02-i*.014).map(f).join(' ')}`).join(''),'#a8a49c',1.4)+S(`M${C(-.09,.125).map(f).join(' ')}L${C(.09,.125).map(f).join(' ')}`,'#3a3a3a',2.6))
// A blue-checked cleaning cloth.
const cloth3=(pr,X,Y,ang,seed)=>flat3(pr,X,Y,.12,.1,ang,'#dfe6ee',seed,C=>S([...Array(5)].map((_,i)=>`M${C(-.06+i*.025+.01,-.05).map(f).join(' ')}L${C(-.06+i*.025+.01,.05).map(f).join(' ')}M${C(-.06,-.05+i*.022+.01).map(f).join(' ')}L${C(.06,-.05+i*.022+.01).map(f).join(' ')}`).join(''),'#5a7aa8',2,'opacity=".7"'))
// The papad plate late at night: a few shards and crumbs left.
function papadCrumbs3(pr,X,Y,seed){const q=rng(seed);let g=steelPlate(pr,X,Y,.1,seed);for(let i=0;i<5;i++){const a=q()*Math.PI*2,d=q()*.05,p=at(pr,X+Math.cos(a)*d,Y+Math.sin(a)*d,.01),s=sc(pr,X,Y)*(.012+q()*.016);g+=P(wob([[p[0]-s,p[1]+s*.1],[p[0]-s*.5,p[1]-s*.45],[p[0]+s*.2,p[1]-s*.3],[p[0]+s*.9,p[1]-s*.5],[p[0]+s*.6,p[1]+s*.2],[p[0]-s*.1,p[1]+s*.35]],s*.06,seed+10+i),'#efd398')+S(`M${f(p[0]-s*.9)} ${f(p[1]+s*.15)}L${f(p[0]-s*.1)} ${f(p[1]+s*.4)}L${f(p[0]+s*.6)} ${f(p[1]+s*.25)}`,'#c99a58',1.4)+`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(s*.2)}" ry="${f(s*.12)}" fill="#fbeac4" stroke="#d6ae6a" stroke-width=".8"/>`}
 for(let i=0;i<30;i++){const a=q()*Math.PI*2,d=q()*.07,p=at(pr,X+Math.cos(a)*d,Y+Math.sin(a)*d,.009),s=sc(pr,X,Y)*.003;g+=P(blob(p[0],p[1],s,s*.7,.2,seed+50+i,6),['#f4e4ee','#d8321e','#3a8a2a','#f0b42a'][i%4])}
 return g}
// Another table with nobody at it; up: chairs turned upside down on top, as at opening time.
function emptyTable(x,y,s,seed,up){let g=P(rough([[x-54*s,y-6*s],[x+54*s,y-6*s],[x+60*s,y+10*s],[x-60*s,y+10*s]],1,seed+1),BAR.marble)+P(rough([[x-60*s,y+10*s],[x+60*s,y+10*s],[x+60*s,y+16*s],[x-60*s,y+16*s]],.8,seed+2),BAR.marbleSh)+S(`M${x} ${f(y+16*s)}V${f(y+62*s)}M${f(x-18*s)} ${f(y+64*s)}H${f(x+18*s)}`,BAR.iron,4*s)
 if(up)return g+[-26,26].map((dx,i)=>`<g transform="translate(${f(x+dx*s)},${f(y-8*s)}) scale(${f(s)},${f(-s)})">${chairBack(0,-40,1,seed+5+i)}</g>`).join('')
 return chairBack(x-30*s,y+46*s,s*1.06,seed+5)+g+chairBack(x+30*s,y+46*s,s*1.06,seed+6)}
const mopper=(x,y,s,seed)=>stand(x,y,s,{shirt:'#5a7a9a',seed,legs:'#3a3a44'})+S(`M${x+16*s} ${y-90*s}L${x+44*s} ${y}`,'#8a6a4a',3*s)+P(blob(x+48*s,y+2*s,16*s,5*s,1,seed+1),'#d8d4cc')
// Each band's light over the room, laid on the painted room before our table is drawn.
function bandLight(band){if(band==='dawn')return `<rect width="1600" height="900" fill="#b8c8dc" opacity=".22"/><rect x="40" y="70" width="1520" height="130" fill="#4a5060" opacity=".5"/>`+[[1080,1300,620,840],[860,1040,420,560],[1380,1560,900,1060]].map(([a,b,c,d],i)=>P(rough([[a,0],[b,0],[d,900],[c,900]],2,1500+i),'#fff2cc','opacity=".16"')).join('')+stars(40,300,0,1300,320,1510,'#fff6dc',1.4)
 if(band==='day')return `<rect width="1600" height="900" fill="#fff6e0" opacity=".12"/>`+halo(800,120,900,200,'#fff6dc',.25)
 if(band==='night')return `<rect width="1600" height="900" fill="#120818" opacity=".58"/>`+halo(800,140,820,120,BAR.glow,.45)+[240,640,1000,1380].map(x=>halo(x,110,70,60,'#ffe0a0',.7)).join('')+halo(1170,66,160,110,'#ffcf6b',.6)
 return ''}
function bandRoom(band){const S0=1000
 if(band==='dawn')return roomBeyond(S0,230,{people:false,bartenders:false})+emptyTable(520,262,.75,1101,true)+emptyTable(1080,262,.75,1102,true)+emptyTable(150,340,1.45,1103,true)+emptyTable(1460,346,1.5,1104,true)+mopper(1010,300,1.05,1105)+chandelier(1170,66,.6,1010)+bandLight('dawn')+waiter(400,1.7,1020,'#e8eef2','#ffffff')
 if(band==='day')return roomBeyond(S0,230,{people:false})+stand(980,250,1,{shirt:BAR.shirts[3],seed:1110,back:true,legs:'#3a4a6a'})+emptyTable(520,262,.75,1111,false)+tableGroup(1080,262,.75,1112,2)+tableGroup(150,340,1.45,1113,2)+emptyTable(1460,346,1.5,1114,false)+chandelier(1170,66,.6,1010)+bandLight('day')+waiter(400,1.7,1020,'#e6eec0','#f6fae6')
 if(band==='night')return roomBeyond(S0)+[520,610,990,1080,1170].map((x,i)=>stand(x,250,.95+(i%3)*.05,{shirt:BAR.shirts[(i*5+3)%12],seed:1120+i,back:true,legs:i%2?'#3a4a6a':'#2e2a34'})).join('')+tableGroup(1080,262,.75,1126,3)+tableGroup(150,340,1.45,1127,4)+tableGroup(1460,346,1.5,1128,3)+shoulder(40,700,3.2,'#46505a',1129,false)+chandelier(1170,66,.6,1010)+bandLight('night')+waiter(400,1.7,1020,'#6e2c12','#c8a070')
 return roomBusy(S0)+chandelier(1170,66,.6,1010)+waiter(400,1.7,1020)+shoulder(40,700,3.2,'#c0392b',1040,false)+shoulder(1570,720,3.3,'#2f8a5a',1045,true)}
// Our table in each band. Hero things sit on the left, the middle stays clear for the cards.
function bandTable(pr,band){const sd=61,items=[[[.3,.24],p=>caddy3(pr,p[0],p[1],sd+32)]]
 if(band==='dawn')items.push([[-.3,.02],p=>paper3(pr,p[0],p[1],-.2,sd+70)],[[.33,.06],p=>jug3(pr,p[0],p[1],sd+33)],[[.25,.1],p=>tumbler3(pr,p[0],p[1],sd+34)],[[.3,-.22],p=>cloth3(pr,p[0],p[1],.35,sd+71)])
 if(band==='day')items.push([[-.31,.04],p=>highball3(pr,p[0],p[1],sd+80,'soda')],[[-.248,.03],p=>highball3(pr,p[0],p[1],sd+81,'soda')],[[-.25,-.21],p=>papad3(pr,p[0],p[1],sd+31)],[[.33,.06],p=>jug3(pr,p[0],p[1],sd+33)],[[.25,.1],p=>tumbler3(pr,p[0],p[1],sd+34)])
 if(band==='night')items.push([[-.33,.2],p=>rumBottle3(pr,p[0],p[1],sd+90)],[[-.24,.23],p=>colaBottle3(pr,p[0],p[1],sd+91)],[[-.31,.02],p=>highball3(pr,p[0],p[1],sd+92,'rum')],[[-.248,.01],p=>highball3(pr,p[0],p[1],sd+93,'rum')],[[-.25,-.21],p=>chicken65(pr,p[0],p[1],sd+30,.55)],[[.27,-.21],p=>papadCrumbs3(pr,p[0],p[1],sd+94)],[[.36,-.02],p=>folder3(pr,p[0],p[1],.3,sd+35)],[[.14,-.36],p=>napkin3(pr,p[0],p[1],sd+37)],[[-.12,-.37],p=>napkin3(pr,p[0],p[1],sd+38)])
 const caps={dawn:[],day:[[.34,-.15]],night:[[-.06,.3],[.08,.34],[.34,-.15],[-.38,.1],[.02,-.3],[.2,.32]]}[band],rings={dawn:[],day:[[0,-.08,.05]],night:[[0,-.08,.05],[.12,.1,.046],[-.1,.15,.048],[.18,-.12,.044]]}[band]
 let g=caps.map(([x,y],i)=>cap3(pr,x,y,sd+40+i)).join('')+rings.map(([x,y,r],i)=>stain3(pr,x,y,r,sd+50+i)).join('')
 items.sort((a,b)=>b[0][1]-a[0][1]).forEach(([p,draw])=>g+=draw(p));return g}
const TABLE_LIGHT={dawn:halo(1300,300,900,400,'#fff2cc',.3)+halo(300,800,500,300,'#9ab0d0',.2),day:halo(800,450,900,500,'#fffaf0',.3),night:halo(800,560,700,380,'#ffcf6b',.32)+halo(800,1000,1200,300,'#120818',.6)+halo(0,900,500,400,'#120818',.5)+halo(1600,900,500,400,'#120818',.5)}
function bandScene(u,band){if(band==='eve')return fillScene(u,'c65',true,true);const pr=camera(CAM);let s=bandRoom(band)+emptyChair(800,pr(0,.4,0)[1]+10,3.2,1030)
 s+=marble3(pr,u.length*7+3)+(band==='dawn'?P(rough([[620,296],[760,296],[560,900],[300,900]],2,1599),'#fff2cc','opacity=".16"'):'')+TABLE_LIGHT[band]+bandTable(pr,band)
 return gSvg('wide',u,s,'')}
const BANDS=[['Morning, 5 am to 10 am: opening up','dawn','Empty: chairs upside down on the other tables, the bar lights off, sunbeams and dust across the room, someone mopping. On our table the water jug, a folded paper, a cloth. The waiter carries a tray of clean glasses.','#dfe6ee','#c4ceda'],
 ['Midday, 10 am to 4 pm: a few people','day','Daylight, a few people at two tables and one at the bar. Masala papad and two fresh lime sodas side by side, the water jug. The waiter brings more sodas.','#eee4cc','#d8c8a4'],
 ['Evening, 4 pm to 9 pm: very busy','eve','Packed: the beer tower, our mugs touching, chicken 65 and masala papad, the water jug and the bill folder. The waiter brings beers.','#3a2030','#4e3448'],
 ['Night, 9 pm to 5 am: busy','night','Busy but quieter, the room dark and the lamps glowing. Old Monk and cola, two glasses side by side, half the chicken 65 gone, the papad down to crumbs. The waiter brings rum and cola.','#1e1428','#3a2a48']]
document.title='Bangalore: the bar, four times of day'
document.body.innerHTML=`<header><a href="index.html">all visions</a><h1>Bangalore: the bar, four times of day</h1><p>Seated at our marble table (view A), the empty chair across. Same spot all day; the light, the crowd and the table change. The waiter crossing with a tray is the moving element in every band.</p><label><input type="checkbox" id="t" checked> Show table stand-in (opponent chips, two piles, action pill, hand)</label></header><main>`+
 BANDS.map(([h,band,d,bg,mo],i)=>{const w=bandScene('bf'+i,band);return `<section><h2>${h}</h2><p>${d}</p><div class="wide">${w}</div><div class="tall">${seatTall('bft'+i,w,bg,mo,370,500,.4)}</div></section>`}).join('')+`</main>`
document.getElementById('t').onchange=e=>document.body.classList.toggle('hide-standin',!e.target.checked)
