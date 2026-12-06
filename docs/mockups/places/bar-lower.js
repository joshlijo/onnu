// The bar, 4 pm to 9 pm, brought down (Task 9, before A34): today's approved scene (view A, 40 degrees down)
// with the camera lowered, every combination of camera x room x people drawn for Joshua to pick one.
// Loaded after bar-evening's pieces, bar-eye-parts, bar-eye-four (roomTables, CROWD) and figures (the figure styles).
// Lowered cameras keep the near edge of our table where it is today (x 110 to 1490 at y 1050),
// so the table stays as big along the bottom; only the far edge comes down and the view flattens.
function lowCam(th,E,ty=1.15){const t=th*Math.PI/180,d=(ty-.4)*Math.cos(t)+E*Math.sin(t),c={th,E,ty,F:Math.round(1380*d/.8),cy:0}
 c.cy=Math.round(1050-camera(c)(0,-.4,0)[1]);return c}
const LOW_CAMS={
 T:['Today: 40° down, eyes 1 m up',CAM],
 L1:['Lower: 34°, eyes 88 cm up',lowCam(34,.88)],
 L2:['Lower: 28°, eyes 76 cm up',lowCam(28,.76)],
 L3:['Lower: 22°, eyes 64 cm up',lowCam(22,.64)],
 U:['Tilted up: 32°, same height',{...CAM,th:32}],
 M:['Same view, moved down 150 px',{...CAM,shift:150}]}
const LOW_ROOMS={a:'today\'s room, moved down (ceiling beams fill the top)',b:'today\'s room, scaled up to fill the space',c:'the eye-level room (beams, bar, tables in depth)'}
const LOW_PEOPLE={1:'today\'s people',2:'simple faces on the close people'}
// Today's packed room without the two near flank tables (those belong to the people layer).
const roomBack=seed=>roomBeyond(seed)+[430,520,610,700,900,990,1080,1170].map((x,i)=>stand(x,250,.95+(i%3)*.05,{shirt:BAR.shirts[(i*5+1)%12],seed:seed+60+i,back:true,legs:i%2?'#3a4a6a':'#2e2a34'})).join('')+[[520,262,.75,seed+70,4],[1080,262,.75,seed+72,4]].map(([x,y,k,sd,n])=>tableGroup(x,y,k,sd,n)).join('')
// Dark ceiling with wooden beams, for the space a lower camera opens above the room.
function ceilingTop(h,seed){let g=`<rect width="1600" height="${f(h+42)}" fill="${BAR.ceil}"/>`
 for(let y=18;y<h+30;y+=52)g+=P(rough([[0,y],[1600,y],[1600,y+16],[0,y+16]],1,seed+y,true,200),BAR.woodDk)+S(`M0 ${y+16}H1600`,'#6a4024',2,'opacity=".7"')
 return g}
// One figure from the figure sheet, placed and scaled; table and drink as on the sheet.
function placeFig(c,mode,sd){const t=`translate(${c.x},${c.y}) scale(${c.flip?-c.k:c.k},${c.k})`,draw=FIG[c.kind]
 const table=c.table?tableSide(c.table[0],c.table[1],sd+60):'',drink=c.drink?DRINK[c.drink[0]](c.drink[1],-78,sd+70):''
 if(c.kind==='back')return `<g transform="${t}">${table}${drink}${draw(mode,c.o,sd)}</g>`
 return `<g transform="${t}">${table}${draw(mode,c.o,sd)}${drink}${c.drink?hand(mode,c.drink[1]-11,-96,c.o,sd+80):''}</g>`}
const P_TOP=334,P_K=.64,P_SEAT=P_TOP+78*P_K
// The close tables on both flanks, in figure-sheet style: a pair facing each other on the left; a woman turned
// three-quarters and her friend side-on on the right; one person with their back to us in front of each.
const FLANKS=[
 {kind:'side',x:40,y:P_SEAT,k:P_K,o:{skin:BAR.skins[0],shirt:'#e8c46a',trousers:'#2e2a34',hair:'short'},drink:['beer',84],table:[40,268]},
 {kind:'side',x:234,y:P_SEAT,k:P_K,flip:true,o:{skin:BAR.skins[3],shirt:'#b8466a',trousers:'#4e4a5c',hair:'long',woman:true,sleeve:'short'},drink:['beer',84]},
 {kind:'back',x:150,y:P_SEAT+92,k:.74,o:{skin:BAR.skins[2],shirt:'#5a8ab0',trousers:'#2e2a34',hair:'short'}},
 {kind:'threeQ',x:1330,y:P_SEAT,k:P_K,o:{skin:BAR.skins[1],shirt:'#2f8a5a',trousers:'#3a3a46',hair:'long',woman:true},drink:['soda',100],table:[62,232]},
 {kind:'side',x:1522,y:P_SEAT,k:P_K,flip:true,o:{skin:BAR.skins[4],shirt:'#d87a4a',trousers:'#2e2a34',hair:'short'},drink:['beer',84]},
 {kind:'back',x:1440,y:P_SEAT+96,k:.74,o:{skin:BAR.skins[1],shirt:'#8e3a8a',trousers:'#2e2a34',hair:'bun'}}]
// The two neighbours right beside us at the frame's edges, backs to us, no raised glasses.
const EDGES=[{kind:'back',x:40,y:805,k:1.5,o:{skin:BAR.skins[0],shirt:'#c0392b',trousers:'#2e2a34',hair:'short'}},{kind:'back',x:1572,y:825,k:1.5,o:{skin:BAR.skins[4],shirt:'#2f8a5a',trousers:'#2e2a34',hair:'bun'}}]
const flankPeople=p=>p==='2'?FLANKS.map((c,i)=>placeFig(c,'faces',3000+i*41)).join(''):tableGroup(150,340,1.45,1073,4)+tableGroup(1460,346,1.5,1074,4)
const edgePeople=p=>p==='2'?EDGES.map((c,i)=>placeFig(c,'faces',3400+i*41)).join(''):shoulder(40,700,3.2,'#c0392b',1040,false)+shoulder(1570,720,3.3,'#2f8a5a',1045,true)
// The room behind our table's far edge, in one of three ways; the flank people go with the room.
// The eye-level room has its own camera, set 1.6 m further back than in bar-eye so its tables stay smaller than the flanks.
function lowRoom(room,people,farY){const dy=Math.max(0,farY-296)
 if(room==='c'){const H=farY-110,pb=eyeCam({...EYES.A,H,ty:2.6}),ch=pb(1.7,4.6,1.9)
  return eyeRoom(pb,1000,{H,bartenders:true})+atBar(pb,1200,CROWD.eve.bar)+chandelier(f(ch[0]),f(ch[1]),f(ppm(pb,1.7,4.6)*.0062),1010)+roomTables(pb,'eve')+waiter(pb(0,2.9,FLOOR)[1],ppm(pb,0,2.9)*.0128,1020)+`<g transform="translate(0,${f(dy)})">${flankPeople(people)}</g>`}
 const inner=roomBack(1000)+chandelier(1170,66,.6,1010)+waiter(400,1.7,1020)+flankPeople(people)
 if(room==='b'){const k=farY/296;return `<rect width="1600" height="900" fill="${BAR.wall}"/><g transform="translate(800,0) scale(${f(k*100)/100}) translate(-800,0)">${inner}</g>`}
 return ceilingTop(dy,1090)+`<g transform="translate(0,${f(dy)})">${inner}</g>`}
function lowScene(u,camKey,room,people){const cam=LOW_CAMS[camKey][1],pr=camera(cam),far=pr(0,.4,0)[1]
 let s=lowRoom(room,people,far)+emptyChair(800,far+10,3.2,1030)+edgePeople(people)
 s+=marble3(pr,u.length*7+3)+halo(800,far+60,700,160,BAR.glow,.32)+halo(300,780,360,220,'#5a4a8a',.16)+halo(800,1000,1100,260,'#2a1420',.45)+fillTable(pr,61,'c65',true)
 if(cam.shift)s=ceilingTop(cam.shift,1095)+`<g transform="translate(0,${cam.shift})">${s}</g>`
 return gSvg('wide',u,s,'')}
