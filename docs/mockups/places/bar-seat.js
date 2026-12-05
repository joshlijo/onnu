// The bar, seated: we sit at our own marble table, looking down at it as if about to play.
// The table and everything on it go through a real camera (metres, table top at z 0); the room beyond is painted flat.
const wcss=document.createElement('style');wcss.textContent=`.walk{animation:walk 28s linear infinite}@keyframes walk{from{transform:translateX(-1500px)}to{transform:translateX(560px)}}
.bob{animation:bob .55s ease-in-out infinite alternate}@keyframes bob{to{transform:translateY(-4px)}}`;document.head.appendChild(wcss)
// A camera: th is the pitch down in degrees, E the eye height above the table, ty the table centre's distance ahead, rot the table's turn.
function camera(o){const th=o.th*Math.PI/180,ct=Math.cos(th),st=Math.sin(th),c=Math.cos(o.rot||0),s=Math.sin(o.rot||0)
 // Uprights stay upright, as in a flat painting: a point's height lifts it straight up, scaled by its depth.
 return (X,Y,Z)=>{const x=X*c-Y*s+(o.tx||0),y=X*s+Y*c+o.ty,dz=-o.E,d=y*ct-dz*st,u=y*st+dz*ct;return [800+o.F*x/d,o.cy-o.F*u/d-Z*o.F/d*ct*1.15]}}
// A circle lying flat at height Z, as screen points; and its bounding ellipse.
function ring(pr,X,Y,Z,r,n=20){return Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return pr(X+Math.cos(a)*r,Y+Math.sin(a)*r,Z)})}
function ell(pr,X,Y,Z,r){const p=ring(pr,X,Y,Z,r,16),xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);return {cx:(Math.min(...xs)+Math.max(...xs))/2,cy:(Math.min(...ys)+Math.max(...ys))/2,rx:(Math.max(...xs)-Math.min(...xs))/2,ry:(Math.max(...ys)-Math.min(...ys))/2}}
const disc=(pr,X,Y,Z,r,fill,seed,extra='')=>P(wob(ring(pr,X,Y,Z,r),.5,seed),fill,extra)
const arcPts=(E,t0,t1,n=10)=>Array.from({length:n+1},(_,i)=>{const t=t0+(t1-t0)*i/n;return [E.cx+Math.cos(t)*E.rx,E.cy+Math.sin(t)*E.ry]})
// An upright cylinder (glass, tube, bottle body): two sides and the front of its foot. Its top is drawn separately.
function cyl(pr,X,Y,r0,r1,z0,z1,fill,seed,extra=''){const a=ell(pr,X,Y,z0,r0),b=ell(pr,X,Y,z1,r1);return P(wob([[b.cx-b.rx,b.cy],...arcPts(a,Math.PI,0),[b.cx+b.rx,b.cy],...arcPts(b,0,-Math.PI).slice(1,-1)],.4,seed),fill,extra)}
const tableShadow=(pr,X,Y,r,seed,op=.26)=>P(wob(ring(pr,X-r*.35,Y+r*.15,0,r*1.15),.6,seed),'#2a1a2a',`opacity="${op}"`)
// A glass beer mug, full, foam over the rim, handle out to one side.
function mug3(pr,X,Y,seed,side=-1){const r=.042,h=.14,q=rng(seed);let g=tableShadow(pr,X,Y,r*1.1,seed)
 const hp=[[0,.03],[.035,.05],[.04,.1],[0,.12]].map(([o,z])=>pr(X+side*(r+o),Y,z));g+=S(smooth(hp,false),'#e8d8b8',13,'opacity=".85"')+S(smooth(hp,false),'#ffffff',3,'opacity=".7"')
 g+=cyl(pr,X,Y,r,r*1.06,0,h,'#e3982a',seed+1)+cyl(pr,X,Y,r,r*1.02,0,.018,'#b8701a',seed+2,'opacity=".45"')
 const L=ell(pr,X,Y,h*.5,r);g+=S(`M${f(L.cx-L.rx*.62)} ${f(ell(pr,X,Y,.02,r).cy)}L${f(L.cx-L.rx*.66)} ${f(ell(pr,X,Y,h-.01,r).cy)}`,BAR.glow2,L.rx*.18,'opacity=".65"')+S(`M${f(L.cx+L.rx*.55)} ${f(ell(pr,X,Y,.02,r).cy)}L${f(L.cx+L.rx*.6)} ${f(ell(pr,X,Y,h-.01,r).cy)}`,'#b86a14',L.rx*.22,'opacity=".5"')
 for(let k=0;k<3;k++)for(let i=0;i<3;i++){const e=ell(pr,X,Y,.035+k*.035,r);g+=P(blob(e.cx+(i-1)*e.rx*.5,e.cy+e.ry,e.rx*.13,e.rx*.2,.4,seed+10+k*3+i),'#fff2c8','opacity=".22"')}
 g+=dew(L.cx-L.rx*.8,ell(pr,X,Y,h,r).cy,L.rx*1.6,ell(pr,X,Y,0,r).cy-ell(pr,X,Y,h,r).cy,22,seed+20)
 g+=disc(pr,X,Y,h,r*1.06,'#f8efd8',seed+3)+P(wob(ring(pr,X+.004,Y+.004,h+.012,r*.8),.6,seed+4),'#fffaf0')+S(wob(ring(pr,X,Y,h,r*1.06),.4,seed+5),'#ffffff',1.6,'opacity=".7"')
 return g}
// The beer tower: black foot, tall clear tube of beer with an ice core, foam, a black cap, a chrome tap at the front.
function tower3(pr,X,Y,seed,h=.34){let g=tableShadow(pr,X,Y,.1,seed,.3)+cyl(pr,X,Y,.085,.085,0,.03,'#1e1a1c',seed+1)+disc(pr,X,Y,.03,.085,'#2e2a2c',seed+2)
 g+=cyl(pr,X,Y,.046,.046,.03,h,'#f0e6d0',seed+3,'opacity=".45"')+cyl(pr,X,Y,.042,.042,.032,h*.84,'#e3982a',seed+4)
 const a=ell(pr,X,Y,.04,.042),b=ell(pr,X,Y,h*.82,.042);g+=S(`M${f(a.cx)} ${f(a.cy)}L${f(b.cx)} ${f(b.cy)}`,'#f6dca0',a.rx*.32,'opacity=".7"')+S(`M${f(a.cx-a.rx*.6)} ${f(a.cy)}L${f(b.cx-b.rx*.6)} ${f(b.cy)}`,BAR.glow2,a.rx*.14,'opacity=".7"')
 for(let k=0;k<14;k++){const e=ell(pr,X,Y,.06+k*(h*.75)/14,.042),q=rng(seed+k);g+=`<circle cx="${f(e.cx+(q()-.5)*e.rx*1.4)}" cy="${f(e.cy+e.ry*.5)}" r="${f(1.2+q()*1.6)}" fill="#fff4d0" opacity=".7"/>`}
 g+=cyl(pr,X,Y,.043,.043,h*.84,h*.9,'#f8efd8',seed+5)+cyl(pr,X,Y,.05,.05,h,h+.03,'#1e1a1c',seed+6)+disc(pr,X,Y,h+.03,.05,'#3a3436',seed+7)+S(`M${f(ell(pr,X,Y,h,.046).cx-ell(pr,X,Y,h,.046).rx)} ${f(ell(pr,X,Y,h,.046).cy)}V${f(ell(pr,X,Y,.03,.046).cy)}`,'#ffffff',2,'opacity=".5"')
 const t0=pr(X,Y-.06,.05),t1=pr(X,Y-.1,.05),t2=pr(X,Y-.1,.11);g+=S(`M${f(t0[0])} ${f(t0[1])}L${f(t1[0])} ${f(t1[1])}`,'#c8ccd0',7)+S(`M${f(t1[0])} ${f(t1[1])}L${f(t1[0])} ${f(t1[1]+10)}`,'#c8ccd0',5)+S(`M${f(t1[0])} ${f(t1[1])}L${f(t2[0])} ${f(t2[1])}`,'#1e1a1c',6)
 return g}
// A steel plate of bar food lying on the marble: peanut masala or chilli chicken.
function plate3(pr,X,Y,r,kind,seed){const q=rng(seed);let g=tableShadow(pr,X,Y,r,seed,.22)+disc(pr,X,Y,.004,r,'#c6ccd0',seed+1)+disc(pr,X,Y,.006,r*.8,'#a2aab0',seed+2)+S(smooth(arcPts(ell(pr,X,Y,.006,r*.92),Math.PI*1.05,Math.PI*1.6,6),false),'#ffffff',2.4,'opacity=".7"')
 g+=disc(pr,X,Y,.008,r*.6,kind==='nuts'?'#c89a5a':'#7a2410',seed+3)
 const cols=kind==='nuts'?['#e0b878','#d8a860','#e0b878','#c0392b','#4a8a3a','#efe0ec']:['#9a2e14','#b8461e','#7a1e0e','#9a2e14','#3a8a2a','#efe0ec']
 const pcs=[];for(let i=0;i<(kind==='nuts'?190:34);i++){const a=q()*Math.PI*2,d=Math.sqrt(q())*r*.58,c=cols[Math.floor(q()*cols.length)],big=kind==='nuts'?(c==='#e0b878'||c==='#d8a860'):!(c==='#3a8a2a'||c==='#efe0ec');pcs.push([X+Math.cos(a)*d,Y+Math.sin(a)*d,c,big,(1-d/r)*.02])}
 pcs.sort((a,b)=>b[1]-a[1]).forEach(([px,py,c,big,z],i)=>{const e=ell(pr,px,py,.01+z,kind==='nuts'?(big?.0065:.0045):(big?.016:.009));g+=P(blob(e.cx,e.cy,e.rx,Math.max(e.ry,e.rx*.6),e.rx*.15,seed+10+i,8),c);if(kind!=='nuts'&&big)g+=P(blob(e.cx-e.rx*.3,e.cy-e.ry*.4,e.rx*.35,e.rx*.2,.2,seed+200+i,6),'#ffd0a0','opacity=".6"')})
 return g}
// The yellow caddy: a little box with napkins standing in it and a pot of toothpicks.
function caddy3(pr,X,Y,seed){const w=.11,d=.065,h=.06,C=(x,y,z)=>pr(X+x,Y+y,z),poly=(pts,fill,sd,ex='')=>P(rough(pts,.6,sd,true,200),fill,ex)
 let g=P(rough([C(-w/2-.02,-d/2+.01,0),C(w/2-.02,-d/2+.01,0),C(w/2-.02,d/2+.02,0),C(-w/2-.02,d/2+.02,0)],1,seed,true,200),'#2a1a2a','opacity=".25"')
 for(let i=0;i<5;i++){const x=-w/2+.012+i*.009;g+=poly([C(x,-.006,h),C(x+.04,-.006,h),C(x+.03,-.004,h+.06+i*.004),C(x+.004,-.004,h+.055+i*.004)],i%2?'#ffffff':'#efe8e0',seed+i)}
 g+=poly([C(-w/2,-d/2,0),C(w/2,-d/2,0),C(w/2,-d/2,h),C(-w/2,-d/2,h)],BAR.yellow,seed+8)+poly([C(-w/2,-d/2,h),C(w/2,-d/2,h),C(w/2,d/2,h),C(-w/2,d/2,h)],'#f8d860',seed+9)
 const sideX=pr(X,Y,0)[0]>800?-w/2:w/2;g+=poly([C(sideX,-d/2,0),C(sideX,d/2,0),C(sideX,d/2,h),C(sideX,-d/2,h)],'#d8a818',seed+10)
 const tp=ell(pr,X+.03,Y,h,.016);g+=P(blob(tp.cx,tp.cy,tp.rx,tp.ry,.4,seed+11),'#b88a10')+S(marks(tp.cx-tp.rx*.6,tp.cy-tp.rx*2.4,tp.rx*1.2,tp.rx*2.2,8,seed+12,tp.rx*2,-Math.PI/2,.3),'#f0d8a0',1.6)
 return g}
const cap3=(pr,X,Y,seed)=>{const e=ell(pr,X,Y,.002,.014);return P(wob(scallop(e.cx,e.cy,e.rx,10,e.rx*.12).map(([x,y])=>[x,e.cy+(y-e.cy)*e.ry/e.rx]),.3,seed),'#c8a040')+P(blob(e.cx,e.cy,e.rx*.7,e.ry*.7,.3,seed+1),'#a88028')}
const stain3=(pr,X,Y,r,seed)=>S(wob(ring(pr,X,Y,0,r),.6,seed),'#c89a5a',2,'opacity=".35"')
// The marble top through the camera: the slab, its veins, a front lip, the bar's warm light across it.
function marble3(pr,seed,half=.4,lightX=1300){const q=rng(seed),c=[[-half,-half],[half,-half],[half,half],[-half,half]];let g=P(rough(c.map(([x,y])=>pr(x,y,-.035)),1,seed,true,200),'#a8a098')+P(rough(c.map(([x,y])=>pr(x,y,0)),1,seed+1,true,200),BAR.marble)
 for(let i=0;i<10;i++){const x0=-half+q()*half*2,y0=-half+q()*half*2,pts=[];for(let k=0;k<6;k++)pts.push(pr(Math.max(-half,Math.min(half,x0+k*.08+(q()-.5)*.04)),Math.max(-half,Math.min(half,y0+(q()-.5)*.12+k*.015)),0));g+=S(smooth(pts,false),BAR.vein,.8+q()*2,`opacity="${(.35+q()*.4).toFixed(2)}"`)}
 g+=P(rough(c.map(([x,y])=>pr(x,y,0)),1,seed+2,true,200),'#d8a070','opacity=".12"');return g+S(`M${c.slice(2).concat([c[0]]).map(([x,y])=>pr(x,y,0).map(f).join(' ')).join('L')}`,BAR.glow2,2.4,'opacity=".5"')}
// The room past the far edge, painted flat: the glowing bar, bartenders, the mezzanine, chandeliers, tables full of people.
function roomBeyond(seed,floorY=230,o={}){const staff=o.bartenders!==false,folk=o.people!==false;let g=`<rect width="1600" height="900" fill="${BAR.wall}"/>`+P(rough([[0,0],[1600,0],[1600,40],[0,40]],1,seed),BAR.ceil)
 g+=mezzanine(0,1600,40,seed+1,[])+backBar(60,1540,78,190,3,seed+2)+(staff?stand(420,250,1.1,{shirt:'#1e1e22',seed:seed+3,legs:'#1e1e22'})+stand(1180,250,1.05,{shirt:'#1e1e22',seed:seed+4,legs:'#1e1e22'}):'')
 g+=barCounter(40,1560,196,floorY,seed+5)+[240,640,1000,1380].map((x,i)=>pendant(x,74,96,.8,seed+10+i,110)).join('')
 g+=octFloor(150,800,floorY,4,seed+6)+`<rect y="${floorY}" width="1600" height="${900-floorY}" fill="#3a2418" opacity=".32"/>`+pillar(150,40,floorY+20,52,seed+7,.35,1)+pillar(1410,40,floorY+20,52,seed+8,.35,-1)
 if(folk)g+=[[90,floorY+22,.75],[300,floorY+30,.8],[1290,floorY+26,.8],[1520,floorY+34,.85]].map(([x,y,k],i)=>stand(x,y,k,{shirt:BAR.shirts[(i*3+2)%12],seed:seed+20+i,back:i%2===0})).join('')
 return g}
// The waiter crossing behind our table with a tray of beers: the bar's one clear moving element.
const waiter=(y,s,seed,trayCol,trayTop)=>`<g class="walk"><g class="bob">${stand(1250,y,s,{shirt:'#1e1e22',seed,tray:true,legs:'#1e1e22',trayCol,trayTop})}</g></g>`
// Phone: a field of little mugs, an arch onto the hero corner of the table.
function seatTall(u,wide,bg,mo,cx,cy,k){const inner=wide.replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'').replace(/<g class="standin">[\s\S]*$/,'')
 let s=`<rect width="390" height="844" fill="${bg}"/>`+patternField(19,(x,y,row,col)=>P(wob([[x-9,y-10],[x+7,y-10],[x+6,y+10],[x-8,y+10]],1,300+row*7+col),mo)+S(`M${x+7} ${y-5}q8 0 8 6t-8 6`,mo,3)+P(blob(x-1,y-12,10,4,1,400+row*7+col),mo))
 const frame=aArch(55,70,280,350,2);s+=gClip(u+'s',frame,`<g transform="translate(${f(195-cx*k)},${f(250-cy*k)}) scale(${k})">${inner}</g>`)+S(frame,'#5a3420',10)
 return `<svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${s}${standin('tall')}</svg>`}
