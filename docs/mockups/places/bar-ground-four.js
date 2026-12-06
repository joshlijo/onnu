// The bar seated on the floor, four times of day (A34 candidate): Joshua's pick L2-H350 from bar-ground.html.
// Our table: the L2 camera (28 degrees, eyes 76 cm up) with today's approved band tables (bandTable, fillTable).
// The room: its own eye-level camera with the eye line at y 350; every seated head sits on that line.
// The close neighbours follow the crowd: none in the morning, one quiet man at midday, both tables in the
// evening with the two backs at the frame's edges, both tables with rum at night.
const G4_H=350,G4_TABLE=GROUND_TABLES.L2[1]
const G4_DRINKS={day:'soda',eve:'beer',night:'rum'}
const G4_SHIRTS={day:['#5a8ab0'],eve:['#e8c46a','#b8466a','#2f8a5a','#d87a4a'],night:['#46505a','#5a3a4a','#3a4a5a','#6a4a3a']}
// A flank table with nobody at it, at the same place and size as the people's tables.
const bareFlank=c=>`<g transform="translate(${c.x},${c.y}) scale(${c.k})">${tableSide(c.table[0],c.table[1],4100+c.x)}</g>`
function g4Flanks(band){if(band==='dawn')return groundFlanks(G4_H).filter(c=>c.table).map(bareFlank).join('')
 const dr=G4_DRINKS[band],shirts=G4_SHIRTS[band],cast=groundFlanks(G4_H).map((c,i)=>({...c,o:{...c.o,shirt:shirts[i]||c.o.shirt},drink:[dr==='beer'&&c.kind==='threeQ'?'soda':dr,c.drink[1]]}))
 if(band==='day')return placeFig(cast[0],'faces',3000)+bareFlank(cast[2])
 return cast.map((c,i)=>placeFig(c,'faces',3000+i*41)).join('')}
const g4Edges=band=>band==='eve'?groundEdges(G4_H).map((c,i)=>placeFig(c,'faces',3400+i*41)).join(''):''
// Rum and cola in a short, wide, heavy glass (Joshua's photo): thick base and rim, amber rum and cola.
// shape 'oct' is the eight-sided rocks glass (facet edges on the side facing us); 'round' a plain heavy tumbler.
// fill is how full above the base; ice adds three cubes at the top; lime a wedge on the rim. Sizes in metres.
const GLASS={oct:{r:.046,h:.075,base:.017,fill:.55},round:{r:.042,h:.08,base:.022,fill:.75}}
function rocks3(pr,X,Y,seed,o={}){const G={...GLASS[o.shape||'oct'],...o},r=G.r,h=G.h,k=sc(pr,X,Y),top=G.base+(h-G.base)*G.fill
 let g=tableShadow(pr,X,Y,r*1.1,seed,.26)+cyl(pr,X,Y,r,r*1.04,0,h,'#f0e8dc',seed+1,'opacity=".3"')
 g+=cyl(pr,X,Y,r*.96,r*.97,0,G.base,'#eef4f2',seed+2,'opacity=".6"')
 g+=cyl(pr,X,Y,r*.86,r*.88,G.base,top,'#c0662a',seed+3)+cyl(pr,X,Y,r*.86,r*.87,G.base,G.base+.008,'#8a3e16',seed+4,'opacity=".45"')+disc(pr,X,Y,top,r*.88,'#e0954e',seed+5)
 {const m=ell(pr,X,Y,(G.base+top)/2,r*.8);g+=P(blob(m.cx+m.rx*.35,m.cy+m.ry*.4,m.rx*.35,(top-G.base)*k*.45,.3,seed+8),'#f0a860','opacity=".5"')}
 if(o.ice)[[-.012,.006,0],[.014,-.004,.004],[0,.016,.009]].forEach(([dx,dy,dz],i)=>{const c=pr(X+dx,Y+dy,top+dz),q=k*.011;g+=P(rough([[c[0]-q,c[1]-q*.7],[c[0]+q,c[1]-q*.8],[c[0]+q*1.05,c[1]+q*.6],[c[0]-q*.95,c[1]+q*.7]],q*.12,seed+20+i,true,200),'#f2f6f6','opacity=".8"')+S(`M${f(c[0]-q*.6)} ${f(c[1]-q*.4)}L${f(c[0]+q*.3)} ${f(c[1]-q*.5)}`,'#ffffff',q*.25,'opacity=".9"')})
 if((o.shape||'oct')==='oct')g+=[-157.5,-112.5,-67.5,-22.5].map(d=>{const a=d*Math.PI/180,b=pr(X+Math.cos(a)*r,Y+Math.sin(a)*r,.004),t=pr(X+Math.cos(a)*r*1.04,Y+Math.sin(a)*r*1.04,h);return S(`M${f(b[0])} ${f(b[1])}L${f(t[0])} ${f(t[1])}`,'#ffffff',k*.0035,'opacity=".45"')}).join('')
 else{const q=rng(seed+30);for(let i=0;i<14;i++){const a=Math.PI*(1.1+q()*.8),z=.012+q()*(h-.02),p=pr(X+Math.cos(a)*r*1.02,Y+Math.sin(a)*r*1.02,z);g+=`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(k*.0018)}" fill="#ffffff" opacity=".6"/>`}}
 const L0=ell(pr,X,Y,.006,r),L1=ell(pr,X,Y,h-.006,r);g+=S(`M${f(L0.cx-L0.rx*.72)} ${f(L0.cy+L0.ry*.6)}L${f(L1.cx-L1.rx*.74)} ${f(L1.cy+L1.ry*.6)}`,'#ffffff',k*.007,'opacity=".55"')
 g+=S(wob(ring(pr,X,Y,h,r*1.04),.3,seed+6),'#ffffff',k*.007,'opacity=".75"')+S(wob(ring(pr,X,Y,h,r*.9),.3,seed+7),'#ffffff',k*.003,'opacity=".4"')
 if(o.lime){const p=pr(X+r*.95,Y-r*.25,h),q=k*.018;g+=`<g transform="translate(${f(p[0])},${f(p[1])}) rotate(-20)">`+P(`M${-q} 0A${q} ${q} 0 0 0 ${q} 0Z`,'#5a9a2e')+P(`M${-q*.8} 0A${q*.8} ${q*.8} 0 0 0 ${q*.8} 0Z`,'#d8ea98')+S(`M0 0L${f(-q*.5)} ${f(q*.55)}M0 0L0 ${f(q*.75)}M0 0L${f(q*.5)} ${f(q*.55)}`,'#b8d070',q*.08)+'</g>'}
 return g}
// A small squat rum bottle as in Joshua's photo: dark red-brown glass, black cap, a dark label with a thin
// gold border and no words.
function miniRum3(pr,X,Y,seed){const k=sc(pr,X,Y);let g=tableShadow(pr,X,Y,.026,seed,.28)+cyl(pr,X,Y,.024,.024,0,.065,'#7a2410',seed+1)+cyl(pr,X,Y,.024,.011,.065,.085,'#7a2410',seed+2)+cyl(pr,X,Y,.0105,.0105,.085,.105,'#6a2a18',seed+3,'opacity=".85"')+cyl(pr,X,Y,.012,.012,.105,.122,'#1a1414',seed+4)
 g+=cyl(pr,X,Y,.0245,.0245,.014,.05,'#2a1214',seed+5)+S(wob(ring(pr,X,Y,.016,.0247).slice(11,20),.2,seed+6,false),'#c8a050',k*.0016)+S(wob(ring(pr,X,Y,.048,.0247).slice(11,20),.2,seed+7,false),'#c8a050',k*.0016)
 const a=ell(pr,X,Y,.006,.024);return g+S(`M${f(a.cx-a.rx*.6)} ${f(a.cy+a.ry*.5)}L${f(a.cx-a.rx*.6)} ${f(ell(pr,X,Y,.07,.024).cy+a.ry*.5)}`,'#f0a080',a.rx*.12,'opacity=".55"')}
// drinks: the rum and cola set as [[x,y], draw] items; the default is Joshua's pick B without the lime:
// the eight-sided rocks glasses with ice, today's rum bottle and the cola.
const G4_DRINKS_SET=pr=>[[[-.33,.2],p=>rumBottle3(pr,p[0],p[1],151)],[[-.24,.23],p=>colaBottle3(pr,p[0],p[1],152)],[[-.31,.03],p=>rocks3(pr,p[0],p[1],153,{ice:true})],[[-.2,0],p=>rocks3(pr,p[0],p[1],154,{ice:true})]]
function g4NightTable(pr,drinks=G4_DRINKS_SET){const sd=61,items=[[[.3,.24],p=>caddy3(pr,p[0],p[1],sd+32)],...drinks(pr),[[-.25,-.21],p=>chicken65(pr,p[0],p[1],sd+30,.55)],[[.27,-.21],p=>papadCrumbs3(pr,p[0],p[1],sd+94)],[[.36,-.02],p=>folder3(pr,p[0],p[1],.3,sd+35)],[[.14,-.36],p=>napkin3(pr,p[0],p[1],sd+37)],[[-.12,-.37],p=>napkin3(pr,p[0],p[1],sd+38)]]
 let g=[[-.06,.3],[.08,.34],[.34,-.15],[-.38,.1],[.02,-.3],[.2,.32]].map(([x,y],i)=>cap3(pr,x,y,sd+40+i)).join('')+[[0,-.08,.05],[.12,.1,.046],[-.1,.15,.048],[.18,-.12,.044]].map(([x,y,r],i)=>stain3(pr,x,y,r,sd+50+i)).join('')
 items.sort((a,b)=>b[0][1]-a[0][1]).forEach(([p,draw])=>g+=draw(p));return g}
function groundBand(u,band,o={}){const pr=camera(G4_TABLE),far=pr(0,.4,0)[1],pb=eyeCam({...EYES.A,H:G4_H,ty:2.6}),ch=pb(1.7,4.6,1.9)
 let s=eyeRoom(pb,1000,{H:G4_H,bartenders:band!=='dawn'})+atBar(pb,1200,CROWD[band].bar)+chandelier(f(ch[0]),f(ch[1]),f(ppm(pb,1.7,4.6)*.0062),1010)+roomTables(pb,band)
 if(band==='dawn')s+=(p=>mopper(f(p[0]),f(p[1]),ppm(pb,1.2,3.4)*.0128,1105))(pb(1.2,3.4,FLOOR))
 s+=waiter(pb(0,2.9,FLOOR)[1],ppm(pb,0,2.9)*.0128,1020,...TRAY[band])+g4Flanks(band)+eyeLight(pb,band)+emptyChair(800,far+10,3.2,1030)+g4Edges(band)
 s+=marble3(pr,u.length*7+3)
 if(band==='eve')s+=halo(800,far+60,700,160,BAR.glow,.32)+halo(300,780,360,220,'#5a4a8a',.16)+halo(800,1000,1100,260,'#2a1420',.45)+fillTable(pr,61,'c65',true)
 else s+=TABLE_LIGHT[band]+(band==='night'?g4NightTable(pr,o.drinks):bandTable(pr,band))
 return gSvg('wide',u,s,'')}
// The four-band page; rum-glasses.html sets GROUND_FOUR_PAGE false and only borrows the pieces above.
if(window.GROUND_FOUR_PAGE!==false){delete document.body.innerHTML
document.title='Bangalore: the bar seated on the floor, four times of day'
document.body.innerHTML=`<header><a href="index.html">all places</a><h1>The bar seated on the floor, four times of day (L2-H350, A34)</h1><p>Your pick from the grid: our table at 28°, every seated head on our eye line. The table in each band is today's approved one; the room, its light and its crowd are the eye-level ones; the close neighbours have simple faces and follow the crowd.</p><label><input type="checkbox" id="t" checked> Show table stand-in</label></header><main>`+
 BANDS.map(([h,band,d,bg,mo],i)=>{const w=groundBand('gf'+i,band);return `<section><h2>${h}</h2><div class="wide">${w}</div><div class="tall">${seatTall('gft'+i,w,bg,mo,480,560,.42)}</div></section>`}).join('')+'</main>'
document.getElementById('t').onchange=e=>document.body.classList.toggle('hide-standin',!e.target.checked)}
