// The bar on the phone, full-bleed (6 Dec 2026): Joshua found the cropped wide bar "in your face".
// The same parts as bar-ground-four.js, laid out for 390 x 844: the eye-level room fills the phone,
// and our table is drawn smaller and lower, so the drinks sit in the gap between the piles and the hand.
// Each way: rk the room's scale, E where the room's eye line lands, tk the table's scale, tx where its
// centre lands, ty where its far edge lands.
const BAR_TALL_WAYS={
 A:{name:'A. Pulled back',rk:1.4,E:470,tk:.55,tx:195,ty:470},
 B:{name:'B. Further back, more room',rk:1.25,E:430,tk:.4,tx:195,ty:500},
 C:{name:'C. Further back, drinks to the right',rk:1.25,E:430,tk:.4,tx:120,ty:500},
 D:{name:'D. B with the evening beers brought in',rk:1.25,E:430,tk:.4,tx:195,ty:500,gather:true},
}
// Joshua (6 Dec): on B the evening beers sat at the table's left edge, under the chappal. The phone
// table moves the beer tower and both mugs in towards the middle; everything else as fillTable.
function evePhoneTable(pr,seed){const items=[[[-.13,.17],p=>tower3(pr,p[0],p[1],seed+1)],[[-.15,.01],p=>mug3(pr,p[0],p[1],seed+10,-1)],[[-.066,-.01],p=>mug3(pr,p[0],p[1],seed+17,1)],[[-.25,-.21],p=>DISHES.c65(pr,p[0],p[1],seed+30)],[[.27,-.21],p=>papad3(pr,p[0],p[1],seed+31)],[[.3,.24],p=>caddy3(pr,p[0],p[1],seed+32)],
 [[.35,.08],p=>jug3(pr,p[0],p[1],seed+33)],[[.27,.1],p=>tumbler3(pr,p[0],p[1],seed+34)],[[.36,-.02],p=>folder3(pr,p[0],p[1],.3,seed+35)],[[-.12,.33],p=>phone3(pr,p[0],p[1],-.25,seed+36)],[[.14,-.36],p=>napkin3(pr,p[0],p[1],seed+37)],[[-.12,-.37],p=>napkin3(pr,p[0],p[1],seed+38)]]
 let g=[[-.06,.3],[.08,.34],[.34,-.15],[-.38,.1],[.02,-.3],[-.16,.3],[.2,.32],[-.05,-.2]].map(([x,y],i)=>cap3(pr,x,y,seed+40+i)).join('')+[[0,-.08,.05],[.12,.1,.046],[-.1,.15,.048],[.18,-.12,.044],[-.04,.24,.045]].map(([x,y,r],i)=>stain3(pr,x,y,r,seed+50+i)).join('')
 items.sort((a,b)=>b[0][1]-a[0][1]).forEach(([p,draw])=>g+=draw(p));return g}
const BAR_TALL_BG={dawn:'#dfe6ee',day:'#eee4cc',eve:'#3a2030',night:'#1e1428'}
// groundBand split in two: the room (everything behind our marble) and our table.
function barTallParts(u,band,gather){const pr=camera(G4_TABLE),far=pr(0,.4,0)[1],pb=eyeCam({...EYES.A,H:G4_H,ty:2.6}),ch=pb(1.7,4.6,1.9)
 let room=eyeRoom(pb,1000,{H:G4_H,bartenders:band!=='dawn'})+atBar(pb,1200,CROWD[band].bar)+chandelier(f(ch[0]),f(ch[1]),f(ppm(pb,1.7,4.6)*.0062),1010)+roomTables(pb,band)
 if(band==='dawn')room+=(p=>mopper(f(p[0]),f(p[1]),ppm(pb,1.2,3.4)*.0128,1105))(pb(1.2,3.4,FLOOR))
 room+=waiter(pb(0,2.9,FLOOR)[1],ppm(pb,0,2.9)*.0128,1020,...TRAY[band])+g4Flanks(band)+eyeLight(pb,band)+g4Edges(band)
 let table=emptyChair(800,far+10,3.2,1030)+marble3(pr,u.length*7+3)
 if(band==='eve')table+=halo(800,far+60,700,160,BAR.glow,.32)+halo(800,1000,1100,260,'#2a1420',.45)+(gather?evePhoneTable(pr,61):fillTable(pr,61,'c65',true))
 else table+=TABLE_LIGHT[band]+(band==='night'?g4NightTable(pr):bandTable(pr,band))
 return {room,table,far}}
function barTall(u,band,w){const {room,table,far}=barTallParts(u,band,w.gather)
 const room_=`<g transform="translate(${f(195-800*w.rk)},${f(w.E-G4_H*w.rk)}) scale(${w.rk})">${room}</g>`
 const table_=`<g transform="translate(${f(w.tx-800*w.tk)},${f(w.ty-far*w.tk)}) scale(${w.tk})">${table}</g>`
 return gSvg('tall',u,`<rect width="390" height="844" fill="${BAR_TALL_BG[band]}"/>`+room_+table_,'')}
