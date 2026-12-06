// The figure sheet (A32 Task 9, before A34): the close neighbours drawn three ways, at the size they have
// at about 2 m from our table, in front of the evening room. Every figure is drawn in local units
// (about 2.4 units per cm), origin at the middle of the seat, facing right; a group scales and places it.
// Modes: 'shaped' (gouache shapes, no eyes), 'faces' (the same plus dot eyes, brows, a mouth line),
// 'sil' (dark silhouettes), 'rim' (the silhouette repainted in the rim light, drawn behind 'sil').
const SIL='#1d1416',RIM='#ffd58a',HAIR='#1e1614',HAIR_HI='#3e2c26'
function shade(hex,k){const n=parseInt(hex.slice(1),16),c=[n>>16,n>>8&255,n&255].map(v=>Math.round(k>0?v*(1-k):v+(255-v)*-k))
 return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')}
// One colour for a part of a person in the given mode: silhouettes flatten everything to one tone.
const tone=(m,hex)=>m==='sil'?SIL:m==='rim'?RIM:hex
const iron=m=>m==='rim'?RIM:BAR.iron
// Drinks stand on a table top at (x,y): the base is at y. They are not part of the figure, so the rim skips them.
const DRINK={
 beer:(x,y,sd)=>P(rough([[x-14,y-40],[x+14,y-40],[x+13,y],[x-13,y]],.5,sd,true,200),'#e0a030')+P(blob(x,y-40,14.5,4,.3,sd+1),'#fff4dc')+S(`M${x+14} ${y-32}C${x+26} ${y-30} ${x+26} ${y-10} ${x+13} ${y-8}`,'#f6e6c0',3.4,'opacity=".8"')+S(`M${x-9} ${y-34}V${y-6}`,'#fff4dc',2,'opacity=".45"'),
 soda:(x,y,sd)=>P(rough([[x-9,y-50],[x+9,y-50],[x+8,y],[x-8,y]],.4,sd,true,200),'#e6eec0')+P(blob(x,y-50,9,2.6,.2,sd+1),'#f6fae6')+S(`M${x+2} ${y-48}L${x+9} ${y-66}`,'#d23a3a',2.4)+S(`M${x-5} ${y-44}V${y-6}`,'#ffffff',1.6,'opacity=".5"'),
 rum:(x,y,sd)=>P(rough([[x-12,y-24],[x+12,y-24],[x+11,y],[x-11,y]],.4,sd,true,200),'#6e2c12')+P(rough([[x-8,y-22],[x,y-23],[x,y-15],[x-8,y-14]],.3,sd+1,true,200),'#c8a070','opacity=".55"')+P(blob(x,y-24,12,3,.2,sd+2),'#c8a070')+S(`M${x-8} ${y-20}V${y-4}`,'#ffffff',1.4,'opacity=".35"')}
// A hand closed round a glass: palm blob, a thumb line, a cuff above the wrist.
const hand=(m,x,y,o,sd)=>P(blob(x,y,8,9,.5,sd),tone(m,o.skin))+(m==='shaped'||m==='faces'?S(`M${x-4} ${y-5}L${x+5} ${y-7}`,shade(o.skin,.3),1.4):'')
// A marble table seen from the side at eye level: a thin lit top, the slab's edge, an iron stem and foot.
const tableSide=(x0,x1,sd)=>{const cx=(x0+x1)/2;return S(`M${cx} -64V106M${cx-34} 108H${cx+34}`,BAR.iron,6)+P(rough([[x0,-80],[x1,-80],[x1+2,-74],[x0-2,-74]],.6,sd,true,200),BAR.marble)+P(rough([[x0-2,-74],[x1+2,-74],[x1+2,-66],[x0-2,-66]],.5,sd+1,true,200),BAR.marbleSh)}
// An iron folding chair in profile behind a sitter facing right.
const chairSide=(m,sd)=>S('M-30 4L-40 108M24 4L30 108M-34 56H26',iron(m),4)+S('M-30 4L-38 -96',iron(m),5)+P(rough([[-46,-98],[-34,-98],[-34,-90],[-46,-90]],.4,sd,true,200),iron(m))+P(rough([[-44,-64],[-34,-64],[-34,-58],[-44,-58]],.4,sd+1,true,200),iron(m))+P(rough([[-36,-2],[30,-2],[30,5],[-36,5]],.4,sd+2,true,200),iron(m))
// Legs of a sitter in profile: thigh forward, knee, shin to the floor, shoe.
const legsSide=(m,o,sd)=>P(rough([[-22,-16],[58,-16],[66,-8],[68,8],[-18,10]],.6,sd,true,200),tone(m,o.trousers))+P(blob(62,-2,11,12,.4,sd+1),tone(m,o.trousers))+P(rough([[52,0],[72,0],[70,100],[56,100]],.5,sd+2,true,200),tone(m,shade(o.trousers,.15)))+P(wob([[52,98],[74,96],[90,104],[88,110],[52,110]],.4,sd+3),tone(m,'#1a1210'))
// Head in profile, facing right: skull, forehead, brow, nose, lips, chin, jaw.
const PROFILE=[[-22,-190],[-19,-205],[-8,-213],[6,-212],[16,-204],[20,-194],[21,-188],[19,-183],[26,-174],[21,-170],[22,-166],[20,-163],[21,-160],[18,-157],[19,-153],[13,-150],[2,-153],[-7,-158],[-15,-166],[-21,-176]]
const HAIR_SIDE={
 short:[[-24,-178],[-24,-196],[-14,-212],[2,-217],[15,-211],[21,-200],[14,-200],[4,-203],[-2,-199],[-8,-193],[-12,-183],[-14,-171],[-20,-168]],
 long:[[21,-197],[14,-210],[0,-218],[-16,-212],[-26,-196],[-29,-174],[-31,-148],[-33,-122],[-24,-114],[-16,-126],[-12,-148],[-8,-168],[-3,-186],[5,-196],[14,-200]],
 bun:[[-24,-180],[-24,-198],[-12,-212],[4,-216],[16,-209],[21,-199],[12,-201],[2,-200],[-6,-192],[-10,-180],[-16,-168],[-22,-170]]}
function sideFigure(m,o,sd){const sk=o.skin,face=m==='shaped'||m==='faces',chest=o.woman?27:22
 let g=chairSide(m,sd)+legsSide(m,o,sd+10)
 // The torso: back curving down to the seat, chest forward; a darker strip down the back where the light does not reach.
 g+=P(wob([[-14,-150],[-25,-140],[-31,-114],[-30,-70],[-27,-30],[-22,-6],[-6,8],[16,4],[18,-24],[19,-62],[chest,-100],[21,-128],[12,-146],[2,-152]],.8,sd+20),tone(m,o.shirt))
 if(face)g+=P(wob([[-25,-138],[-31,-112],[-30,-70],[-27,-30],[-22,-6],[-15,-6],[-20,-60],[-20,-118]],.6,sd+21),shade(o.shirt,.22))+S('M4 -96C8 -70 10 -40 8 -14',shade(o.shirt,.2),1.6,'opacity=".7"')
 // Neck, head, ear; the collar sits on the neck.
 g+=P(rough([[-11,-162],[8,-160],[11,-140],[-13,-140]],.4,sd+22,true,200),tone(m,face?shade(sk,.18):sk))+P(wob(PROFILE,.5,sd+23),tone(m,sk))
 if(face)g+=P(wob([[2,-153],[13,-150],[19,-153],[12,-156],[0,-160]],.3,sd+24),shade(sk,.16))+P(wob([[4,-152],[12,-146],[9,-138],[0,-145]],.4,sd+25),shade(o.shirt,-.18))
 if(o.hair!=='long')g+=P(blob(-7,-181,3.6,6,.3,sd+26),tone(m,sk))+(face?S('M-5 -185C-9 -186 -9 -178 -6 -177',shade(sk,.3),1.3):'')
 g+=P(wob(HAIR_SIDE[o.hair],.6,sd+27),tone(m,HAIR))
 if(o.hair==='bun')g+=P(blob(-24,-206,11,11,.6,sd+28),tone(m,HAIR))
 if(face)g+=S(o.hair==='long'?'M-20 -196C-24 -170 -26 -150 -28 -126M-12 -206C-18 -190 -18 -170 -20 -150':'M-16 -204C-10 -210 4 -212 12 -206',HAIR_HI,1.6,'opacity=".8"')
 if(m==='faces')g+=P(blob(13,-186,2.1,2.6,.2,sd+29),'#1a1210')+S('M8 -194C12 -196 16 -196 19 -193',HAIR,2)+S('M16 -162.5L20.5 -162',shade(sk,.4),1.6)
 // The near arm: sleeve to the elbow, forearm along to the glass, hand round it.
 g+=S('M-4 -130L6 -80',tone(m,o.shirt),20)+S('M6 -80L68 -92',tone(m,o.sleeve==='short'?sk:o.shirt),14)
 if(face&&o.sleeve!=='short')g+=S('M60 -91L68 -92',shade(o.shirt,.25),15)
 return g}
// The three-quarter figure: body turned towards our right, face showing, the table on its right.
function threeQFigure(m,o,sd){const sk=o.skin,face=m==='shaped'||m==='faces'
 let g=S('M-40 0L-46 -94M-40 4L-46 108M40 4L44 108',iron(m),4.5)+P(rough([[-50,-98],[-38,-98],[-38,-90],[-50,-90]],.4,sd,true,200),iron(m))
 // Lap and legs coming towards us and to the right, knees apart a little.
 g+=[[10,22],[38,20]].map(([x,y],i)=>P(rough([[x-8,y],[x+8,y],[x+6,104],[x-6,104]],.5,sd+2+i,true,200),tone(m,shade(o.trousers,.15)))+P(wob([[x-10,102],[x+8,100],[x+14,108],[x-10,110]],.3,sd+4+i),tone(m,'#1a1210'))).join('')
 g+=P(wob([[-36,-8],[34,-10],[54,0],[56,16],[30,24],[-24,22],[-38,10]],.6,sd+6),tone(m,o.trousers))+P(blob(46,14,10,10,.4,sd+7),tone(m,o.trousers))+P(blob(18,20,10,9,.4,sd+8),tone(m,o.trousers))
 if(o.hair==='long')g+=P(wob([[-28,-196],[-20,-218],[2,-224],[22,-212],[28,-190],[30,-150],[18,-138],[-24,-138],[-32,-160]],.6,sd+9),tone(m,HAIR))
 g+=P(wob([[-10,-152],[-38,-144],[-48,-124],[-46,-90],[-40,-40],[-36,-4],[34,-8],[36,-50],[38,-96],[42,-126],[30,-144],[10,-152]],.8,sd+10),tone(m,o.shirt))
 if(face)g+=P(wob([[-38,-144],[-48,-124],[-46,-90],[-40,-40],[-36,-4],[-26,-6],[-32,-60],[-36,-118]],.6,sd+11),shade(o.shirt,.22))
 g+=P(rough([[-8,-166],[12,-166],[14,-146],[4,-134],[-6,-146]],.4,sd+12,true,200),tone(m,face?shade(sk,.16):sk))
 g+=P(wob([[-19,-196],[-12,-212],[4,-215],[16,-208],[21,-195],[22,-182],[18,-168],[10,-160],[2,-158],[-8,-162],[-16,-172],[-20,-184]],.5,sd+13),tone(m,sk))
 if(face)g+=S('M12 -192L16 -177L11 -175',shade(sk,.25),1.8)+P(wob([[-16,-172],[-8,-162],[2,-158],[-4,-166],[-14,-178]],.3,sd+14),shade(sk,.12))
 if(o.hair!=='long')g+=P(blob(-19,-184,3.4,6,.3,sd+15),tone(m,sk))
 const top=o.hair==='long'?[[-22,-188],[-18,-212],[0,-220],[18,-213],[24,-198],[16,-201],[8,-208],[0,-201],[-10,-196],[-17,-184],[-19,-168]]:[[-21,-188],[-18,-208],[-4,-218],[12,-216],[22,-204],[22,-196],[14,-200],[2,-201],[-10,-198],[-16,-190]]
 g+=P(wob(top,.5,sd+16),tone(m,HAIR))
 if(o.hair==='long')g+=P(wob([[19,-202],[25,-186],[25,-158],[21,-146],[18,-164],[18,-186]],.4,sd+17),tone(m,HAIR))
 if(face)g+=S('M-12 -206C-4 -212 6 -212 14 -206',HAIR_HI,1.6,'opacity=".8"')
 if(m==='faces')g+=[[-2,-187],[13,-187]].map(([x,y],i)=>P(blob(x,y,2,2.4,.2,sd+18+i),'#1a1210')).join('')+S('M-7 -194C-4 -196 0 -196 2 -194M9 -194C12 -196 15 -196 17 -194',HAIR,1.8)+S('M2 -169C6 -166 10 -166 13 -169',shade(sk,.4),1.6)
 // The far arm rests in the lap; the near arm goes out to the glass on the table.
 g+=S('M-42 -122L-42 -70',tone(m,o.shirt),18)+S('M-42 -70L2 -12',tone(m,o.sleeve==='short'?sk:o.shirt),13)+P(blob(8,-8,8,6,.4,sd+20),tone(m,sk))
 g+=S('M36 -122L50 -80',tone(m,o.shirt),18)+S('M50 -80L88 -92',tone(m,o.sleeve==='short'?sk:o.shirt),13)
 return g}
// From behind: the back of the head, ears, nape, wide shoulders; the chair's slatted back in front of the body.
function backFigure(m,o,sd){const sk=o.skin,face=m==='shaped'||m==='faces',dark=face?shade(o.shirt,.18):o.shirt
 let g=S('M-26 6L-22 100M26 6L22 100',iron(m),3.5)+[-18,18].map((x,i)=>P(wob([[x-8,96],[x+8,96],[x+9,106],[x-9,106]],.3,sd+i),tone(m,'#1a1210'))).join('')
 g+=P(rough([[-38,-8],[38,-8],[36,14],[-36,14]],.5,sd+2,true,200),tone(m,o.trousers))
 g+=S('M48 -124L58 -82',tone(m,dark),19)+S('M-48 -124L-52 -60',tone(m,dark),18)
 g+=P(wob([[-20,-148],[-48,-134],[-53,-110],[-47,-60],[-41,-6],[41,-6],[47,-60],[53,-110],[48,-134],[20,-148]],.8,sd+4),tone(m,dark))
 if(face)g+=S('M0 -140V-20M-28 -128C-20 -120 -12 -118 -4 -120',shade(o.shirt,.32),1.6,'opacity=".6"')+P(wob([[-20,-148],[-48,-134],[-40,-130],[-10,-142],[10,-142],[40,-130],[48,-134],[20,-148]],.4,sd+5),shade(o.shirt,-.12))
 g+=P(rough([[-10,-168],[10,-168],[12,-144],[-12,-144]],.4,sd+6,true,200),tone(m,face?shade(sk,.12):sk))
 g+=[-1,1].map((k,i)=>P(blob(k*20,-184,4.5,7.5,.3,sd+7+i),tone(m,shade(sk,.08)))).join('')+P(blob(0,-188,20,26,.4,sd+9),tone(m,sk))
 const hair=o.hair==='bun'?[[-21,-180],[-20,-204],[-8,-216],[8,-216],[20,-204],[21,-180],[16,-166],[6,-163],[-6,-163],[-16,-166]]:[[-21,-184],[-20,-206],[-8,-217],[8,-217],[20,-206],[21,-184],[17,-172],[8,-168],[-8,-168],[-17,-172]]
 g+=P(wob(hair,.5,sd+10),tone(m,HAIR))
 if(o.hair==='bun')g+=P(blob(0,-218,12,10,.5,sd+11),tone(m,HAIR))+(face?S('M-8 -222C-2 -226 4 -226 9 -221M-14 -200C-6 -192 6 -192 14 -200',HAIR_HI,1.6,'opacity=".8"'):'')
 else if(face)g+=S('M-14 -206C-6 -212 6 -212 14 -206M-16 -190C-8 -184 8 -184 16 -190',HAIR_HI,1.6,'opacity=".7"')
 // The chair back in front: two posts, a curved top rail, two slats.
 g+=S('M-34 8L-37 -92M34 8L37 -92M-40 8L-46 108M40 8L46 108',iron(m),4.5)+P(wob([[-42,-98],[0,-104],[42,-98],[42,-88],[0,-94],[-42,-88]],.4,sd+12),iron(m))+S('M-36 -62H36M-35 -32H35',iron(m),3.4)+P(rough([[-42,0],[42,0],[42,8],[-42,8]],.4,sd+13,true,200),iron(m))
 return g}
const FIG={side:sideFigure,threeQ:threeQFigure,back:backFigure}
// The sheet's cast: two facing each other across one table, one turned three-quarters, two with their backs to us.
// at: [seat x, flip], drink: [kind, local x] on the figure's own table; back figures' table is beyond them.
const CAST=[
 {kind:'side',at:[170,false],o:{skin:BAR.skins[0],shirt:'#c0392b',trousers:'#2e2a34',hair:'short'},drink:['beer',84],table:[40,268],label:'man side-on, beer'},
 {kind:'side',at:[594,true],o:{skin:BAR.skins[3],shirt:'#e8c46a',trousers:'#4e4a5c',hair:'long',woman:true,sleeve:'short'},drink:['beer',84],label:'woman side-on, long hair, beer'},
 {kind:'threeQ',at:[800,false],o:{skin:BAR.skins[1],shirt:'#5a8ab0',trousers:'#3a3a46',hair:'long',woman:true},drink:['soda',100],table:[62,232],label:'woman three-quarter, soda'},
 {kind:'back',at:[1220,false],o:{skin:BAR.skins[2],shirt:'#2f8a5a',trousers:'#2e2a34',hair:'short'},drink:['rum',70],table:[-96,110],label:'man from behind, rum'},
 {kind:'back',at:[1470,false],o:{skin:BAR.skins[4],shirt:'#8e3a8a',trousers:'#2e2a34',hair:'bun'},drink:['beer',-72],table:[-110,90],label:'woman from behind, hair in a bun, beer'}]
const K=1.4,SEAT_Y=689
function castMember(c,i,mode){const [x,flip]=c.at,t=`translate(${x},${SEAT_Y}) scale(${flip?-K:K},${K})`,sd=2000+i*97,draw=FIG[c.kind]
 const [dk,dx]=c.drink,table=c.table?tableSide(c.table[0],c.table[1],sd+60):'',drink=DRINK[dk](dx,-78,sd+70)
 const rim=mode==='sil'?`<g mask="url(#rimfade)"><g filter="url(#rimblur)">${[-2,2].map(k=>`<g transform="translate(${k},-3.5)">${draw('rim',c.o,sd)}</g>`).join('')}</g></g>`:''
 // From behind, the table and the glass are beyond the body; side-on and three-quarter, the table is beside them and a hand closes over the glass.
 if(c.kind==='back')return `<g transform="${t}">${table}${drink}${rim}${draw(mode,c.o,sd)}</g>`
 return `<g transform="${t}">${table}${rim}${draw(mode,c.o,sd)}${drink}${hand(mode,dx-11,-96,c.o,sd+80)}</g>`}
const MODES=[
 ['shaped','1. Shaped, no eyes','Gouache shapes: hairstyles (short, long, a bun), ears, nose and jaw in profile, necks, collars, a shadow down the back, cuffs, hands round the glasses. No eyes or mouths, like the waiter and the far tables now.'],
 ['faces','2. Simple faces','The same shapes plus a dot for each eye, brows and one mouth line. Faces only where we can see them; the backs stay the same.'],
 ['sil','3. Lit silhouettes','Dark figures with a warm rim of bar light round the head and shoulders. Only the drinks keep their colour. The figures fall back and the table stands out.']]
function figureScene(u,mode){const pr=eyeCam(EYES.A)
 let s=eyeRoom(pr,1000,{H:EYES.A.H,bartenders:true})+chandelier(...(p=>[f(p[0]),f(p[1])])(pr(1.7,4.6,1.9)),f(ppm(pr,1.7,4.6)*.0062),1010)
 s+=halo(800,520,900,200,BAR.glow,.25)+`<rect width="1600" height="900" fill="#2a1420" opacity="${mode==='sil'?.35:.15}"/>`
 s+=`<defs><filter id="rimblur" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.3"/></filter><linearGradient id="rimgrad" gradientUnits="userSpaceOnUse" x1="0" y1="-230" x2="0" y2="60"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="rimfade" maskUnits="userSpaceOnUse" x="-260" y="-260" width="520" height="400"><rect x="-260" y="-260" width="520" height="400" fill="url(#rimgrad)"/></mask></defs>`
 s+=CAST.map((c,i)=>castMember(c,i,mode)).join('')
 return gSvg('wide',u,s,'')}
function renderFigures(){document.title='Onnu places: the bar, close neighbours three ways'
 document.body.innerHTML=`<header><a href="index.html">all places</a><h1>The bar at eye level: the close neighbours, three ways</h1><p>Five people at the size they have about 2 m from our table, in the evening room. Left to right: ${CAST.map(c=>c.label).join('; ')}. Pick a style; it then goes into all four bands.</p></header><main class="opts">`+
 MODES.map(([m,h,d],i)=>`<section><h2>${h}</h2><p>${d}</p><div class="wide">${figureScene('fs'+i,m)}</div></section>`).join('')+'</main>'}
renderFigures()
