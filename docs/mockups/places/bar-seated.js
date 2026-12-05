// The bar, seated at our table, 4 pm to 9 pm: five variations for Joshua to compare.
// What changes: what is across the table, the table's turn, and indoors or out under the rain tree.
const CAM={th:40,E:1,ty:1.15,F:2100,cy:560}
// Everything on our table for the busy evening: the beer tower, our two mugs touching, food, the caddy, caps.
function ourTable(pr,seed,o={}){const items=[]
 items.push([o.tower||[-.29,.2],p=>tower3(pr,p[0],p[1],seed+1)])
 ;(o.mugs||[[-.3,-.06],[-.214,-.08]]).forEach((p,i)=>items.push([p,q=>mug3(pr,q[0],q[1],seed+10+i*7,i?1:-1)]))
 items.push([o.nuts||[-.27,-.25],p=>plate3(pr,p[0],p[1],.1,'nuts',seed+30)])
 items.push([o.chicken||[.29,-.24],p=>plate3(pr,p[0],p[1],.1,'chicken',seed+31)])
 items.push([o.caddy||[.3,.24],p=>caddy3(pr,p[0],p[1],seed+32)])
 ;(o.extra||[]).forEach(e=>items.push(e))
 let g=[[-.06,.3],[.08,.34],[.34,.02],[-.38,.1]].map(([x,y],i)=>cap3(pr,x,y,seed+40+i)).join('')+[[0,-.08,.05],[.12,.1,.046],[-.1,.15,.048]].map(([x,y,r],i)=>stain3(pr,x,y,r,seed+50+i)).join('')
 items.sort((a,b)=>b[0][1]-a[0][1]).forEach(([p,draw])=>g+=draw(p));return g}
// The far chair, empty, waiting: a black folding iron chair seen from the front.
const emptyChair=(x,y,s,seed)=>`<g transform="translate(${x},${y}) scale(${s})">${S('M-21 -44V60M21 -44V60',BAR.iron,2.4)}${S('M-23 -44Q0 -49 23 -44',BAR.iron,3.4)}${S('M-21 -32H21M-21 -24H21M-21 -16H21M-21 -8H21',BAR.iron,2)}${P(rough([[-22,4],[22,4],[24,12],[-24,12]],.4,seed+1),BAR.iron)}${S('M-20 12L20 60M20 12L-20 60',BAR.iron,2.4)}</g>`
// A friend across the table: shirt and shoulders, the head out of frame, one arm reaching to a mug.
function friend(pr,seed){const m=pr(.16,.3,0),t=pr(.16,.3,.14);let g=P(wob([[770,-20],[830,-20],[834,40],[766,40]],1.5,seed+2),'#8a5a3c')+P(wob([[660,300],[648,150],[670,80],[736,46],[774,24],[800,52],[826,24],[864,46],[930,80],[952,150],[940,300]],3,seed),'#2f6a9a')+P(wob([[774,24],[800,52],[826,24],[812,22],[800,38],[788,22]],1,seed+1),'#8a5a3c')+S('M800 52V296','#24557e',3,'opacity=".7"')+[90,150,210,270].map(y=>`<circle cx="806" cy="${y}" r="3.4" fill="#e8e4dc"/>`).join('')+P(wob([[660,300],[652,160],[690,100],[700,300]],2,seed+3),'#24557e','opacity=".6"')+halo(800,120,240,200,BAR.glow2,.2)
 g+=S(`M930 90Q1060 170 ${f(m[0]+40)} ${f(t[1]+30)}`,'#2f6a9a',46)+S(`M${f(m[0]+60)} ${f(t[1]+10)}L${f(m[0]+38)} ${f(t[1]+40)}`,'#8a5a3c',30)
 return g}
const fingers=(pr,X,Y,skin,seed)=>{const e=ell(pr,X,Y,.08,.045);return [0,1,2,3].map(k=>P(blob(e.cx+e.rx*.95,e.cy-e.rx*.5+k*e.rx*.32,e.rx*.26,e.rx*.15,.4,seed+k),skin)).join('')+P(blob(e.cx+e.rx*.7,e.cy-e.rx*.75,e.rx*.3,e.rx*.16,.4,seed+9),skin)}
function seatScene(u,cam,bg,across,tableOpts={},life=''){const pr=camera(cam);let s=bg
 if(across)s+=across(pr)
 s+=marble3(pr,u.length*7+3)+halo(800,pr(0,.4,0)[1]+60,700,160,BAR.glow,.32)+halo(300,780,360,220,'#5a4a8a',.16)+halo(800,1000,1100,260,'#2a1420',.45)
 s+=ourTable(pr,61,tableOpts)
 return gSvg('wide',u,s,life)}
// A. Room beyond, an empty chair across.
function seatA(){return seatScene('bs1',CAM,roomBeyond(500)+waiter(400,1.7,520),pr=>emptyChair(800,pr(0,.4,0)[1]+10,3.2,530))}
// B. Just the room: people at the next tables, the waiter between.
function seatB(){return seatScene('bs2',CAM,roomBeyond(600)+tableGroup(560,300,1.35,610,4)+tableGroup(1060,296,1.35,611,3)+waiter(420,1.75,620),null)}
// C. A friend across: shoulders and one arm reaching for a mug; no face.
function seatC(){const pr=camera(CAM);return seatScene('bs3',CAM,roomBeyond(700)+waiter(400,1.7,720),pr=>friend(pr,730),{extra:[[[.16,.3],p=>mug3(pr,p[0],p[1],740,1)+fingers(pr,p[0],p[1],'#8a5a3c',745)]]})}
// D. A corner seat: the table turned, its corner pointing at us, the chair across on the far corner.
function seatD(){const cam={...CAM,rot:.62,cy:540};return seatScene('bs4',cam,roomBeyond(800)+waiter(360,1.6,820),pr=>emptyChair(f(pr(.4,.4,0)[0]),pr(.4,.4,0)[1]+6,3,830),{tower:[-.3,.3],mugs:[[-.3,.08],[-.24,.02]],nuts:[-.16,-.18],chicken:[.3,-.3],caddy:[.1,.3]})}
// E. Out under the rain tree at dusk: the mesh railing, the city lights, roots hanging over the table, the bar glowing behind.
function outBeyond(seed){let g=duskSky(0,1600,0,260,seed)+[[0,230],[180,200],[320,240],[470,190],[640,220],[820,200],[1000,236],[1150,186],[1330,226],[1480,204]].map(([x,y],i)=>P(rough([[x,260],[x+170,260],[x+170,y],[x,y]],1,seed+i),i%2?'#4a3e62':'#3e3456')).join('')+windows(190,255,seed+20,70,'#ffcf6b')
 g+=P(rough([[0,256],[1600,256],[1600,900],[0,900]],1,seed+30),'#8a7a76')+S(marks(0,270,1600,630,90,seed+31,60,0,.05),'#a8988e',4,'opacity=".6"')+mesh(0,1600,236,292,seed+32)
 g+=P(wob([[1330,330],[1350,160],[1380,-10],[1470,-10],[1480,160],[1500,330]],3,seed+33),'#3e3028')+S(marks(1350,0,130,330,20,seed+34,60,Math.PI/2,.08),'#2a2018',4,'opacity=".7"')
 g+=[[300,330,1.25,seed+40,3],[1120,326,1.2,seed+41,4]].map(([x,y,k,sd,n])=>tableGroup(x,y,k,sd,n)).join('')
 g+=canopy(800,-30,900,110,seed+50)+hangRoots(60,1560,20,250,46,seed+51)
 const ar=aArch(20,70,190,240,2);g+=halo(115,200,300,220,BAR.glow,.55)+P(ar,'#2e1a14')+`<clipPath id="oa${seed}"><path d="${ar}"/></clipPath><g clip-path="url(#oa${seed})">${backBar(20,210,110,262,3,seed+53)}${stand(120,330,1,{shirt:'#1e1e22',seed:seed+54,legs:'#1e1e22'})}</g>`+S(ar,'#7e3424',14)
 return g}
function seatE(){const cam=CAM;return seatScene('bs5',cam,outBeyond(900)+waiter(420,1.7,920),pr=>emptyChair(800,pr(0,.4,0)[1]+10,3.2,930))+''}
const SV=[['A. Empty chair across (recommended)','Sitting at our marble table, looking down as if about to deal. Beer tower, our two mugs touching, peanut masala, chilli chicken, the yellow caddy, bottle caps and rings on the marble. Across: an empty iron chair. Beyond: the glowing bar, bartenders, the mezzanine; the waiter crosses with a tray.',seatA(),370,520,.4],
 ['B. Just the room across','The same seat, nothing across: the next tables full of people, the waiter passing between them and us.',seatB(),370,520,.4],
 ['C. A friend across','Someone sits across, head out of frame: blue shirt, one arm reaching for a mug on their side.',seatC(),370,520,.4],
 ['D. Corner seat','The table turned so a corner points at us; the empty chair at the far corner. Same food and drinks along the left edge.',seatD(),360,500,.4],
 ['E. Outside under the rain tree','The open-air side at dusk: the mesh railing, city lights, hanging roots over the table, the bar glowing at the left, an empty chair across, the waiter crossing.',seatE(),370,520,.4]]
renderOptions('Bangalore: the bar, seated at our table (4 to 9 pm)','Variations of the looking-down view: we are sitting at our own marble table, the game is played on it. No hands of ours. The waiter crossing with a tray is the moving element. Beer tower and beer for this band; Old Monk and cola will be the 9 pm to 5 am table.',
 SV.map(([label,desc,w,cx,cy,k],i)=>({label,desc,wide:w,tall:seatTall('st'+i,w,i===4?'#3a3050':'#3a2030',i===4?'#54486e':'#4e3448',cx,cy,k)})))
