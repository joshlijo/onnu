// The bar at eye level: shared pieces for bar-eye.js (the camera options) and bar-eye-four.js (the four bands, A34).
// We sit at our marble table, eyes about 40 cm above it. Everything near is projected through
// the camera, so the people at the next tables have their heads on our eye line.
// Loaded after bar-evening's pieces (bar-parts, bar-table, bar-seat, bar-seated, bar-food, bar-food2, bar-food-page).
const EYES={
 A:{th:12,E:.42,ty:1,F:900,H:400,food:-.1},
 B:{th:15,E:.45,ty:.92,F:900,H:360,food:-.1},
 C:{th:10,E:.4,ty:1.1,F:1000,H:440,food:-.06}}
const eyeCam=o=>camera({...o,cy:o.H+o.F*Math.tan(o.th*Math.PI/180)})
const FLOOR=-.75,SEAT=-.3,CEIL=2.4,WALL=9
// Pixels per metre at a point on the table plane's depth.
const ppm=(pr,X,Y)=>sc(pr,X,Y)
// One seated person at (X,Y): origin at the seat, scaled so the head sits on our eye line.
// onChair: someone facing us sits on an iron chair: its posts and seat show beside the hips, the thighs come
// towards us with the knees at seat height, the shins go down to the floor. Nobody floats or stands in front of it.
const frontChair=(seed)=>S('M-25 -32V40M25 -32V40',BAR.iron,2.6)+P(wob([[-27,-31],[0,-36],[27,-31],[27,-26],[0,-30],[-27,-26]],.4,seed),BAR.iron)+P(rough([[-28,2],[28,2],[30,10],[-30,10]],.4,seed+1,true,200),BAR.iron)+S('M-25 18L25 40M25 18L-25 40',BAR.iron,2.2)
const LAP='#4e4a5c',SHIN='#2a2630'
const thighs=(o)=>{const sd=o.seed||1;return P(rough([[-21,2],[21,2],[22,14],[-22,14]],.6,sd+84,true,200),LAP)+[-1,1].map((k,i)=>P(blob(k*11,15,10,5,.4,sd+86+i),LAP)+S(`M${k*3} 4L${k*2} 14`,SHIN,1.6,'opacity=".6"')).join('')}
const shins=(o)=>{const sd=o.seed||1;return [-1,1].map((k,i)=>P(rough([[k*5,16],[k*15,16],[k*14,40],[k*7,40]],.5,sd+80+i,true,200),SHIN)+P(blob(k*11,42,7,3,.3,sd+82+i),'#1e1614')).join('')}
const sitter=(pr,X,Y,o)=>{const p=pr(X,Y,SEAT),s=ppm(pr,X,Y)*.0125
 if(!o.onChair)return seat(p[0],p[1],s,o)
 return `<g transform="translate(${f(p[0])},${f(p[1])}) scale(${f(s)})">${frontChair((o.seed||1)+70)}${shins(o)}</g>`+seat(p[0],p[1],s,o)+`<g transform="translate(${f(p[0])},${f(p[1])}) scale(${f(s)})">${thighs(o)}</g>`}
const stander=(pr,X,Y,o)=>{const p=pr(X,Y,FLOOR);return stand(p[0],p[1],ppm(pr,X,Y)*.0128,o)}
const ironChair=(pr,X,Y,seed)=>{const p=pr(X,Y,SEAT);return chairBack(p[0],p[1],ppm(pr,X,Y)*.0125,seed)}
// A marble table at eye level: a thin slab seen nearly edge-on, an iron stem, things on it.
const SLAB_DRINKS={beer:['#e0a030','#fff4dc'],rum:['#6e2c12','#c8a070'],soda:['#e6eec0','#f6fae6']}
function eyeSlab(pr,X,Y,w,seed,drinks='beer'){const a=pr(X-w/2,Y-w/2,0),b=pr(X+w/2,Y-w/2,0),c=pr(X+w/2,Y+w/2,0),d=pr(X-w/2,Y+w/2,0),k=ppm(pr,X,Y),lip=.04*k
 let g=P(rough([d,c,b,a],1,seed,true,200),BAR.marble)+P(rough([a,b,[b[0],b[1]+lip],[a[0],a[1]+lip]],.6,seed+1,true,200),BAR.marbleSh)
 const m=pr(X,Y-w/2,0);g+=S(`M${f(m[0])} ${f(m[1]+lip)}V${f(pr(X,Y,FLOOR)[1])}`,BAR.iron,.05*k)
 if(drinks){const q=rng(seed+5),[dc,top]=SLAB_DRINKS[drinks],bottle=drinks==='rum'?'#2a140a':'#3a5a2a';[[-.18,dc],[.1,dc],[-.04,bottle],[.2,dc]].forEach(([dx,col],i)=>{const p=pr(X+dx*w,Y+(q()-.5)*w*.4,0),s=k*.01
  g+=i===2?P(wob(bottlePts(p[0],p[1],7*s,26*s,3*s),.3,seed+30),col):P(rough([[p[0]-3.4*s,p[1]-12*s],[p[0]+3.4*s,p[1]-12*s],[p[0]+3*s,p[1]],[p[0]-3*s,p[1]]],.3,seed+20+i,true,200),col)+P(blob(p[0],p[1]-12*s,3.8*s,1.6*s,.2,seed+25+i),top)})}
 return g}
// A table of people further off: the far ones face us, the near ones show their backs on iron chairs.
function eyeTable(pr,X,Y,seed,n=4,w=.7,chairs=false){const r=rng(seed),pick=a=>a[Math.floor(r()*a.length)];let g=''
 const far=n>=2?[-.18,.18]:[0],near=n>=3?(n>=4?[-.2,.2]:[.2]):[]
 far.forEach((dx,i)=>g+=sitter(pr,X+dx,Y+w*.6,{shirt:pick(BAR.shirts),seed:seed+i*13,long:r()<.4,raise:r()<.4&&!chairs,left:dx<0,onChair:chairs}))
 g+=eyeSlab(pr,X,Y,w,seed+1)
 near.forEach((dx,i)=>g+=sitter(pr,X+dx,Y-w*.62,{shirt:pick(BAR.shirts),seed:seed+50+i*7,back:true,long:r()<.4,left:dx<0})+ironChair(pr,X+dx,Y-w*.62,seed+60+i))
 return g}
// The far end of the room, painted flat at the back wall's depth: ceiling, the backlit bar, the counter.
function eyeRoom(pr,seed,o){const top=pr(0,WALL,CEIL)[1],shelfTop=pr(0,WALL,1.55)[1],cTop=pr(0,WALL-.6,.35)[1],floor=pr(0,WALL-.6,FLOOR)[1],xs=X=>pr(X,WALL,0)[0]
 let g=`<rect width="1600" height="900" fill="${BAR.wall}"/>`+`<rect width="1600" height="${f(top)}" fill="${BAR.ceil}"/>`
 // Ceiling beams coming towards us, so the upper half reads as a room, not a sky.
 g+=[1.6,2.4,3.4,4.8,6.6].map((Y,i)=>{const a=pr(-9,Y,CEIL),b=pr(9,Y,CEIL),t=Math.max(3,ppm(pr,0,Y)*.12);return P(rough([[a[0],a[1]-t],[b[0],b[1]-t],[b[0],b[1]],[a[0],a[1]]],1,seed+i),BAR.woodDk)+S(`M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`,'#6a4024',2,'opacity=".7"')}).join('')
 g+=bricks(0,top,1600,shelfTop-top+20,seed+9,.25,1)
 g+=backBar(xs(-5.6),xs(5.6),shelfTop,cTop-8,3,seed+2)
 if(o.bartenders)g+=[-2.4,1.9].map((X,i)=>{const p=pr(X,WALL-.3,FLOOR);return stand(p[0],p[1],ppm(pr,X,WALL-.3)*.0128,{shirt:'#1e1e22',seed:seed+3+i,legs:'#1e1e22'})}).join('')
 g+=barCounter(xs(-6.4),xs(6.4),cTop,floor,seed+5)
 g+=octFloor(o.H,800,floor,.82,seed+6)+`<rect y="${f(floor)}" width="1600" height="${f(900-floor)}" fill="#3a2418" opacity=".32"/>`
 g+=[-3.6,-1.2,1.2,3.6].map((X,i)=>{const a=pr(X,WALL-1.2,CEIL),b=pr(X,WALL-1.2,1.75);return pendant(f(a[0]),f(a[1]),f(b[1]),ppm(pr,X,WALL-1.2)*.009,seed+10+i,110)}).join('')
 // Brick pillars at the sides, nearer than the bar.
 g+=[[-4.4,1],[4.4,-1]].map(([X,side],i)=>{const a=pr(X,6.2,CEIL),b=pr(X,6.2,FLOOR),w=ppm(pr,X,6.2)*.5;return pillar(f(a[0]-w/2),f(a[1]),f(b[1]),f(w),seed+7+i,.35,side)}).join('')
 return g}
// People standing at the counter with their backs to us, more at the evening.
const atBar=(pr,seed,xs)=>xs.map((X,i)=>stander(pr,X,WALL-1.05,{shirt:BAR.shirts[(i*5+1)%12],seed:seed+i,back:true,legs:i%2?'#3a4a6a':'#2e2a34'})).join('')
// Our table at eye level: hero things on the left, the middle clear for the cards, the food at the front.
function eyeTableTop(pr,seed,fy){const items=[[[-.28,.2],p=>tower3(pr,p[0],p[1],seed+1)],[[-.31,.03],p=>mug3(pr,p[0],p[1],seed+10,-1)],[[-.226,.01],p=>mug3(pr,p[0],p[1],seed+17,1)],[[-.24,fy],p=>chicken65(pr,p[0],p[1],seed+30)],[[.26,fy],p=>papad3(pr,p[0],p[1],seed+31)],[[.3,.24],p=>caddy3(pr,p[0],p[1],seed+32)],[[.35,.08],p=>jug3(pr,p[0],p[1],seed+33)],[[.27,.1],p=>tumbler3(pr,p[0],p[1],seed+34)],[[.12,.3],p=>folder3(pr,p[0],p[1],.3,seed+35)],[[-.1,.33],p=>phone3(pr,p[0],p[1],-.25,seed+36)]]
 let g=[[-.06,.28],[.08,.34],[.34,-.06],[-.38,.12],[.02,-.08],[.2,.3]].map(([x,y],i)=>cap3(pr,x,y,seed+40+i)).join('')+[[0,-.02,.05],[.12,.12,.046],[-.1,.16,.048],[.18,-.06,.044]].map(([x,y,r],i)=>stain3(pr,x,y,r,seed+50+i)).join('')
 items.sort((a,b)=>b[0][1]-a[0][1]).forEach(([p,draw])=>g+=draw(p));return g}
// A neighbour at the next table, close: head and shoulders at our height, cut by the frame's edge.
function neighbour(pr,X,Y,o,seed){const dr=o.drinks||'beer';if(o.back)return eyeSlab(pr,X,Y+.5,.7,seed+1,dr)+sitter(pr,X,Y,{...o,seed})+ironChair(pr,X,Y,seed+2)
 return sitter(pr,X,Y,{...o,seed})+eyeSlab(pr,X,Y-.45,.7,seed+1,dr)}
// Our marble top, wider than it is deep so it runs along the bottom of the frame: veins, a lip, the bar's light.
function eyeMarble(pr,seed,hx=.8,hy=.4){const q=rng(seed),c=[[-hx,-hy],[hx,-hy],[hx,hy],[-hx,hy]];let g=P(rough(c.map(([x,y])=>pr(x,y,-.035)),1,seed,true,200),'#a8a098')+P(rough(c.map(([x,y])=>pr(x,y,0)),1,seed+1,true,200),BAR.marble)
 for(let i=0;i<16;i++){const x0=-hx+q()*hx*2,y0=-hy+q()*hy*2,pts=[];for(let k=0;k<6;k++)pts.push(pr(Math.max(-hx,Math.min(hx,x0+k*.08+(q()-.5)*.04)),Math.max(-hy,Math.min(hy,y0+(q()-.5)*.12+k*.015)),0));g+=S(smooth(pts,false),BAR.vein,.8+q()*2,`opacity="${(.35+q()*.4).toFixed(2)}"`)}
 g+=P(rough(c.map(([x,y])=>pr(x,y,0)),1,seed+2,true,200),'#d8a070','opacity=".12"');return g+S(`M${[c[3],c[2]].map(([x,y])=>pr(x,y,0).map(f).join(' ')).join('L')}`,BAR.glow2,2.4,'opacity=".5"')}
