// The bar at four times of day, at eye level (A34): camera A, the square marble table, the empty chair close across.
// Same seat all day; the light, the crowd, the neighbours and our table change, as on bar-four.html.
// Needs bar-four.js (highball3, rumBottle3, colaBottle3, paper3, cloth3, papadCrumbs3, mopper) and bar-eye-parts.js.
const CAM_EYE=EYES.A,CHAIR=[.06,1]
// Positions on our table, from bar-four's layout pulled back so the front row sits in the strip we can see.
// The two plates come closer still, to the front of the strip (Joshua, 5 Dec).
const pull=([x,y])=>[x,y>-.3&&y<=-.2?-.14:+(.08+y*.8).toFixed(3)]
function eyeBandTable(pr,band){const sd=61,items=[[[.3,.24],p=>caddy3(pr,p[0],p[1],sd+32)]]
 if(band==='dawn')items.push([[-.3,.02],p=>paper3(pr,p[0],p[1],-.2,sd+70)],[[.33,.06],p=>jug3(pr,p[0],p[1],sd+33)],[[.25,.1],p=>tumbler3(pr,p[0],p[1],sd+34)],[[.3,-.22],p=>cloth3(pr,p[0],p[1],.35,sd+71)])
 if(band==='day')items.push([[-.31,.04],p=>highball3(pr,p[0],p[1],sd+80,'soda')],[[-.248,.03],p=>highball3(pr,p[0],p[1],sd+81,'soda')],[[-.25,-.21],p=>papad3(pr,p[0],p[1],sd+31)],[[.33,.06],p=>jug3(pr,p[0],p[1],sd+33)],[[.25,.1],p=>tumbler3(pr,p[0],p[1],sd+34)])
 if(band==='eve')items.push([[-.29,.17],p=>tower3(pr,p[0],p[1],sd+1)],[[-.31,.01],p=>mug3(pr,p[0],p[1],sd+10,-1)],[[-.226,-.01],p=>mug3(pr,p[0],p[1],sd+17,1)],[[-.25,-.21],p=>chicken65(pr,p[0],p[1],sd+30)],[[.27,-.21],p=>papad3(pr,p[0],p[1],sd+31)],[[.35,.08],p=>jug3(pr,p[0],p[1],sd+33)],[[.27,.1],p=>tumbler3(pr,p[0],p[1],sd+34)],[[.36,-.02],p=>folder3(pr,p[0],p[1],.3,sd+35)],[[-.12,.33],p=>phone3(pr,p[0],p[1],-.25,sd+36)],[[.14,-.36],p=>napkin3(pr,p[0],p[1],sd+37)],[[-.12,-.37],p=>napkin3(pr,p[0],p[1],sd+38)])
 if(band==='night')items.push([[-.33,.2],p=>rumBottle3(pr,p[0],p[1],sd+90)],[[-.24,.23],p=>colaBottle3(pr,p[0],p[1],sd+91)],[[-.31,.02],p=>highball3(pr,p[0],p[1],sd+92,'rum')],[[-.248,.01],p=>highball3(pr,p[0],p[1],sd+93,'rum')],[[-.25,-.21],p=>chicken65(pr,p[0],p[1],sd+30,.55)],[[.27,-.21],p=>papadCrumbs3(pr,p[0],p[1],sd+94)],[[.36,-.02],p=>folder3(pr,p[0],p[1],.3,sd+35)],[[.14,-.36],p=>napkin3(pr,p[0],p[1],sd+37)],[[-.12,-.37],p=>napkin3(pr,p[0],p[1],sd+38)])
 const caps={dawn:[],day:[[.34,-.15]],eve:[[-.06,.3],[.08,.34],[.34,-.15],[-.38,.1],[.02,-.3],[-.16,.3],[.2,.32],[-.05,-.2]],night:[[-.06,.3],[.08,.34],[.34,-.15],[-.38,.1],[.02,-.3],[.2,.32]]}[band]
 const rings={dawn:[],day:[[0,-.08,.05]],eve:[[0,-.08,.05],[.12,.1,.046],[-.1,.15,.048],[.18,-.12,.044],[-.04,.24,.045]],night:[[0,-.08,.05],[.12,.1,.046],[-.1,.15,.048],[.18,-.12,.044]]}[band]
 let g=caps.map((p,i)=>cap3(pr,...pull(p),sd+40+i)).join('')+rings.map(([x,y,r],i)=>stain3(pr,...pull([x,y]),r,sd+50+i)).join('')
 items.map(([p,draw])=>[pull(p),draw]).sort((a,b)=>b[0][1]-a[0][1]).forEach(([p,draw])=>g+=draw(p));return g}
// A table nobody is at: chairs behind it, none (bare, for the near tables), or (up) turned over on top as at opening time.
function eyeEmpty(pr,X,Y,seed,up,w=.7){const cs=ppm(pr,X,Y)*.0125
 if(up==='bare')return eyeSlab(pr,X,Y,w,seed+1,false)
 if(!up)return [-.2,.2].map((dx,i)=>ironChair(pr,X+dx,Y+w*.62,seed+5+i)).join('')+eyeSlab(pr,X,Y,w,seed+1,false)
 return eyeSlab(pr,X,Y,w,seed+1,false)+[-.18,.18].map((dx,i)=>{const p=pr(X+dx,Y,0);return `<g transform="translate(${f(p[0])},${f(p[1])}) scale(1,-1)">${chairBack(0,0,cs,seed+5+i)}</g>`}).join('')}
// The room's tables: [X, Y, people] at two depths; 0 people is an empty table.
const ROOM_TABLES={far:[[-3.4,6.2],[-1,6.4],[2.2,6],[4,6.6]],mid:[[-2.6,4.2],[2.8,4],[.4,4.6]]}
const CROWD={dawn:{far:[0,0,0,0],mid:[0,0,0],bar:[]},day:{far:[0,2,0,0],mid:[2,0,0],bar:[1.3]},
 eve:{far:[4,3,4,3],mid:[4,4,2],bar:[-3.9,-3.2,-2.1,-.9,.4,1.3,2.6,3.4,4.1]},night:{far:[3,0,4,2],mid:[4,3,0],bar:[-2.1,-.9,.4,2.6,3.4]}}
function roomTables(pr,band){const c=CROWD[band],up=band==='dawn';let g=''
 ;['far','mid'].forEach(row=>ROOM_TABLES[row].forEach(([X,Y],i)=>{const n=c[row][i],sd=(row==='far'?1300:1400)+i*17;g+=n?eyeTable(pr,X,Y,sd,n,.7,true):eyeEmpty(pr,X,Y,sd,up)}))
 return g}
// A person seen side-on, sitting on an iron chair in profile: thigh level, knee bent, foot on the floor, one hand on the table.
// Drawn facing left; face 'right' mirrors it. Origin at the seat, same units as seat() (about 1.25 cm each).
function sideSitter(pr,X,Y,o){const p=pr(X,Y,SEAT),s=ppm(pr,X,Y)*.0125,sd=o.seed||1,sk=o.skin||BAR.skins[sd%5],hr='#1e1614',m=o.face==='right'?-1:1
 let g=S('M15 6L18 -34M-13 8L-15 40M14 8L16 40M-13 24H14',BAR.iron,2.6)+P(rough([[-16,0],[17,0],[17,7],[-16,7]],.4,sd+1,true,200),BAR.iron)
 g+=P(rough([[-27,2],[-15,2],[-14,38],[-25,38]],.5,sd+2,true,200),SHIN)+P(blob(-27,40,9,3.4,.3,sd+3),'#1e1614')
 g+=P(rough([[12,-7],[-26,-7],[-28,4],[12,5]],.5,sd+4,true,200),LAP)+P(blob(-24,-1,6,6,.3,sd+5),LAP)
 g+=P(wob([[-8,-3],[13,-3],[13,-26],[9,-42],[-3,-44],[-9,-30]],1,sd+6),o.shirt)+P(rough([[-1,-50],[5,-50],[5,-42],[-1,-42]],.4,sd+7,true,200),sk)
 g+=P(blob(1,-57,10,12,.6,sd+8),sk)+(o.long?P(wob([[0,-70],[11,-66],[13,-48],[16,-30],[6,-34],[4,-56]],1,sd+9),hr):P(wob([[-8,-64],[4,-70],[12,-62],[11,-52],[5,-56],[-6,-60]],.6,sd+9),hr))+P(blob(-9,-56,2,2.4,.2,sd+10),sk)
 g+=S('M3 -38L-6 -18L-24 -24',o.shirt,7.5)+P(blob(-27,-25,4.2,3.4,.3,sd+11),sk)
 return `<g transform="translate(${f(p[0])},${f(p[1])}) scale(${f(m*s)},${f(s)})">${g}</g>`}
// The neighbours' drinks are the same glasses as ours, through the same camera: beer mugs, fresh lime sodas, rum and cola.
function nearDrinks(pr,X,Y,drinks,seed){const at=[[X-.08,Y+.06],[X+.07,Y-.04]]
 if(drinks==='beer')return at.map(([x,y],i)=>mug3(pr,x,y,seed+i*7,i?1:-1)).join('')
 if(drinks==='soda')return at.map(([x,y],i)=>highball3(pr,x,y,seed+i*7,'soda')).join('')
 return colaBottle3(pr,X+.02,Y+.14,seed+20)+at.map(([x,y],i)=>highball3(pr,x,y,seed+i*7,'rum')).join('')}
const nearTable=(pr,X,Y,seed,drinks)=>eyeSlab(pr,X,Y,.6,seed,false)+(drinks?nearDrinks(pr,X,Y,drinks,seed+10):'')
// The two neighbours' tables. Left: a pair side-on, facing each other across their table (one at midday).
// Right: one person with their back to us on an iron chair. Nobody near us cheers; morning has nobody.
const LEFT_TABLE=[-1.85,1.75],RIGHT=[1.6,1.6]
// Which neighbours: 'side' (side-on pair, close), 'far' (the same pair further off, the size of the room's people), 'backs' (shoulders and backs of heads at the frame's edges, as on the approved seated view).
let NEIGHBOURS='side'
function neighbours(pr,band){if(NEIGHBOURS==='far')return farNeighbours(pr,band);if(NEIGHBOURS==='backs')return backNeighbours(pr,band)
 const [lx,ly]=LEFT_TABLE
 if(band==='dawn')return eyeEmpty(pr,lx,ly,1501,'bare')+eyeEmpty(pr,RIGHT[0],RIGHT[1]+.5,1505,'bare')
 const night=band==='night',dr={day:'soda',eve:'beer',night:'rum'}[band]
 const far=band==='day'?'':sideSitter(pr,lx-.48,ly+.02,{shirt:night?'#5a3a4a':'#e8c46a',seed:1509,long:true,face:'right'})
 const near=sideSitter(pr,lx+.46,ly-.02,{shirt:{day:'#5a8ab0',eve:'#c0392b',night:'#46505a'}[band],seed:1501})
 const right=band==='day'?eyeEmpty(pr,RIGHT[0],RIGHT[1]+.5,1505,'bare'):nearTable(pr,RIGHT[0],RIGHT[1]+.5,1506,dr)+sitter(pr,...RIGHT,{shirt:'#2f8a5a',back:true,left:true,seed:1505})+ironChair(pr,...RIGHT,1507)
 return far+near+nearTable(pr,lx,ly,1502,dr)+right}

function farNeighbours(pr,band){if(band==='dawn')return ''
 const dr={day:'soda',eve:'beer',night:'rum'}[band],night=band==='night',lx=-2.1,ly=2.7
 return (band==='day'?'':sideSitter(pr,lx-.48,ly,{shirt:night?'#5a3a4a':'#e8c46a',seed:1509,long:true,face:'right'}))+sideSitter(pr,lx+.46,ly,{shirt:{day:'#5a8ab0',eve:'#c0392b',night:'#46505a'}[band],seed:1501})+nearTable(pr,lx,ly,1502,dr)
  +(band==='day'?'':nearTable(pr,2,3.1,1506,dr)+sitter(pr,2,2.6,{shirt:'#2f8a5a',back:true,left:true,seed:1505})+ironChair(pr,2,2.6,1507))}
function backNeighbours(pr,band){if(band==='dawn')return ''
 const night=band==='night'
 return backAt(80,610,4.8,{day:'#5a8ab0',eve:'#c0392b',night:'#46505a'}[band],1040,false)+(band==='day'?'':backAt(1530,625,5,'#2f8a5a',1045,true))}
// A neighbour's back at the frame's edge: shoulders, the back of the head, their chair; hands down, nobody cheering.
const backAt=(x,y,s,shirt,seed,flip)=>`<g transform="translate(${x},${y}) scale(${flip?-s:s},${s})">${seat(0,0,1,{shirt,seed,back:true,left:true})}${chairBack(0,0,1,seed+1)}</g>`
// Each band's light, laid over the room before our table: placed from the camera so it lands on the bar and the lamps.
function eyeLight(pr,band){const sh=pr(0,WALL,1.55)[1],ct=pr(0,WALL-.6,.35)[1],xs=X=>pr(X,WALL,0)[0],floorNear=pr(0,1.4,FLOOR)[1]
 if(band==='dawn')return `<rect width="1600" height="900" fill="#b8c8dc" opacity=".22"/><rect x="${f(xs(-5.6))}" y="${f(sh)}" width="${f(xs(5.6)-xs(-5.6))}" height="${f(ct-sh)}" fill="#4a5060" opacity=".55"/>`+[[1080,1300,700,960],[860,1040,500,660],[1380,1560,1000,1180]].map(([a,b,c,d],i)=>P(rough([[a,0],[b,0],[d,floorNear],[c,floorNear]],2,1500+i),'#fff2cc','opacity=".16"')).join('')+stars(40,300,sh,1300,floorNear-sh,1510,'#fff6dc',1.4)
 if(band==='day')return `<rect width="1600" height="900" fill="#fff6e0" opacity=".12"/>`+halo(800,(sh+ct)/2,900,200,'#fff6dc',.25)
 if(band==='night')return `<rect width="1600" height="900" fill="#120818" opacity=".58"/>`+halo(800,(sh+ct)/2,820,120,BAR.glow,.45)+[-3.6,-1.2,1.2,3.6].map(X=>{const p=pr(X,WALL-1.2,1.75);return halo(f(p[0]),f(p[1]),60,50,'#ffe0a0',.7)}).join('')+(p=>halo(f(p[0]),f(p[1]),190,130,'#ffcf6b',.6))(pr(1.7,4.6,1.9))
 return ''}
const EYE_TABLE_LIGHT={dawn:halo(1300,700,900,300,'#fff2cc',.3)+halo(300,850,500,200,'#9ab0d0',.2),day:halo(800,760,900,300,'#fffaf0',.3),eve:'',night:halo(800,780,700,260,'#ffcf6b',.32)+halo(800,1000,1200,300,'#120818',.6)+halo(0,900,500,400,'#120818',.5)+halo(1600,900,500,400,'#120818',.5)}
const TRAY={dawn:['#e8eef2','#ffffff'],day:['#e6eec0','#f6fae6'],eve:[],night:['#6e2c12','#c8a070']}
function eyeBandScene(u,band){const pr=eyeCam(CAM_EYE),far=pr(0,.4,0),busy=band==='eve'||band==='night'
 let s=eyeRoom(pr,1000,{H:CAM_EYE.H,bartenders:band!=='dawn'})+atBar(pr,1200,CROWD[band].bar)
 s+=chandelier(...(p=>[f(p[0]),f(p[1])])(pr(1.7,4.6,1.9)),f(ppm(pr,1.7,4.6)*.0062),1010)+roomTables(pr,band)
 if(band==='dawn')s+=(p=>mopper(f(p[0]),f(p[1]),ppm(pr,1.2,3.4)*.0128,1105))(pr(1.2,3.4,FLOOR))
 // The waiter walks behind the neighbours (he is 3 m away, they are under 2 m); the band's light falls on all of them.
 s+=waiter(pr(0,2.9,FLOOR)[1],ppm(pr,0,2.9)*.0128,1020,...TRAY[band])+neighbours(pr,band)+eyeLight(pr,band)
 // The empty chair across, pulled back from the far edge, as if someone just got up: most of its slatted back shows above the marble.
 const ch=pr(...CHAIR,SEAT);s+=emptyChair(f(ch[0]),f(ch[1]),f(ppm(pr,...CHAIR)*.0094),1030)
 s+=eyeMarble(pr,u.length*7+3,.4)+(busy?halo(800,far[1]+40,700,140,BAR.glow,.3):'')+(band==='eve'?halo(800,1000,1100,220,'#2a1420',.4):'')+EYE_TABLE_LIGHT[band]+eyeBandTable(pr,band)
 return gSvg('wide',u,s,'')}
const EYE_BANDS=[['Morning, 5 am to 10 am: opening up','dawn','Empty: chairs upside down on the tables across the room, the neighbours\' tables bare; the bar lights off, sunbeams and dust, someone mopping. On our table a folded paper, the water jug and tumbler, a cloth. The waiter carries clean glasses.','#dfe6ee','#c4ceda'],
 ['Midday, 10 am to 4 pm: a few people','day','Daylight, two tables with a pair each, one person at the bar, one quiet neighbour on our left with a fresh lime soda. Masala papad and two fresh lime sodas on our table. The waiter brings sodas.','#eee4cc','#d8c8a4'],
 ['Evening, 4 pm to 9 pm: very busy','eve','Packed: both neighbours with beers; every table full and a crowd at the bar. The beer tower, our mugs touching, chicken 65 and masala papad, the jug, the bill folder. The waiter brings beers.','#3a2030','#4e3448'],
 ['Night, 9 pm to 5 am: busy','night','Busy but quieter, the room dark and the lamps glowing; both neighbours with rum glasses, no one cheering. Old Monk and cola, two glasses side by side, half the chicken 65, the papad down to crumbs. The waiter brings rum and cola.','#1e1428','#3a2a48']]
if(window.PEOPLE_COMPARE||new URLSearchParams(location.search).get('people')==='compare'){const opts=[['side','As now: side-on pair close by (what you saw)'],['far','Further off: the same pair at about 3 m, the size of the people in the room (recommended)'],['backs','Backs at the edges: shoulders and the backs of heads cut by the frame, like the approved seated view']]
 renderOptions('Bangalore: the bar at eye level, the neighbours','The evening three ways. Pick how the people near us are drawn; the other bands follow.',opts.map(([k,label],i)=>{NEIGHBOURS=k;const w=eyeBandScene('bp'+i,'eve');return {label,desc:'',wide:w,tall:seatTall('bpt'+i,w,'#3a2030','#4e3448',560,560,.42)}}))}
else{document.title='Bangalore: the bar at eye level, four times of day'
document.body.innerHTML=`<header><a href="index.html">all visions</a><h1>Bangalore: the bar at eye level, four times of day (A34)</h1><p>Seated at our square marble table at eye level (camera A, 12° down), the empty iron chair pulled out across. Same spot all day; the light, the crowd, the neighbours and our table change. The waiter crossing with a tray is the moving element in every band.</p><label><input type="checkbox" id="t" checked> Show table stand-in (opponent chips, two piles, action pill, hand)</label></header><main>`+
 EYE_BANDS.map(([h,band,d,bg,mo],i)=>{const w=eyeBandScene('bq'+i,band);return `<section><h2>${h}</h2><p>${d}</p><div class="wide">${w}</div><div class="tall">${seatTall('bqt'+i,w,bg,mo,560,560,.42)}</div></section>`}).join('')+`</main>`}
document.getElementById('t').onchange=e=>document.body.classList.toggle('hide-standin',!e.target.checked)
