// The bar, Bangalore: shared pieces. Brick, octagon tiles, the backlit bar, the mezzanine,
// the iron chandelier, fans, pendant lamps, the rain tree with hanging roots, and people at marble tables.
const BAR={wall:'#3e2620',wall2:'#4a2c22',ceil:'#24160f',wood:'#5a3420',woodLt:'#8a5432',woodDk:'#33190f',glow:'#f6c46c',glow2:'#ffe2a4',
 brick:'#9a4430',brickLt:'#b85e40',mortar:'#6a2c20',marble:'#eee8e0',marbleSh:'#c9c0b8',vein:'#b4aca6',iron:'#1c1819',
 tile:'#e2d6c2',tileDk:'#1e1a1a',grout:'#b4a690',yellow:'#f2c230',
 skins:['#8a5a3c','#a8704a','#6e4630','#c08a60','#7a4e34'],shirts:['#2f6a9a','#c0392b','#e8c46a','#2f8a5a','#ece6da','#8e3a8a','#3a3a46','#d87a4a','#5a8ab0','#b8466a','#46505a','#e0a020']}
const bcss=document.createElement('style');bcss.textContent=`
.bspin{transform-box:fill-box;transform-origin:center;animation:bspin 1.8s linear infinite}@keyframes bspin{to{transform:rotate(360deg)}}
.bglow{animation:bglow 4s ease-in-out infinite alternate}@keyframes bglow{from{opacity:.9}to{opacity:.6}}
.bfall{transform-box:fill-box;transform-origin:center;animation:bfall 16s linear infinite}@keyframes bfall{0%{transform:translate(0,0) rotate(0);opacity:0}6%{opacity:1}50%{transform:translate(-60px,300px) rotate(200deg)}88%{opacity:1}100%{transform:translate(-10px,620px) rotate(420deg);opacity:0}}
.broot{transform-box:fill-box;transform-origin:50% 0;animation:broot 7s ease-in-out infinite alternate}@keyframes broot{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg)}}`;document.head.appendChild(bcss)
const lerp=(a,b,t)=>a+(b-a)*t
// A soft glow: a radial gradient that fades to nothing, so lamps do not leave flat discs.
let HALO=0
function halo(x,y,rx,ry,col,op,extra=''){const id='bh'+(HALO++);return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset=".45" stop-color="${col}" stop-opacity="${op*.45}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#${id})" ${extra}/>`}
// A run of brick: mortar courses, staggered joints, a few lighter bricks, warm light from one side.
function bricks(x,y,w,h,seed,lit=.35,litSide=1){const r=rng(seed),ch=13;let g=P(rough([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],1.2,seed),BAR.brick),d=''
 for(let k=1;k*ch<h;k++){const yy=y+k*ch;d+=`M${x} ${f(yy)}H${x+w}`;const off=k%2?0:17;for(let jx=x+off+34;jx<x+w;jx+=34)d+=`M${f(jx)} ${f(yy)}v${ch}`}
 for(let i=0;i<w*h/900;i++){const bx=x+Math.floor(r()*w/34)*34+(r()<.5?0:17),by=y+Math.floor(r()*h/ch)*ch;if(bx+30<x+w&&by+ch<y+h)g+=P(rough([[bx+2,by+2],[bx+31,by+2],[bx+31,by+ch-1],[bx+2,by+ch-1]],.6,seed+i),r()<.5?BAR.brickLt:'#7e3424',`opacity="${(.4+r()*.4).toFixed(2)}"`)}
 g+=S(d,BAR.mortar,1.8,'opacity=".75"')
 g+=P(rough(litSide>0?[[x+w*.62,y],[x+w,y],[x+w,y+h],[x+w*.62,y+h]]:[[x,y],[x+w*.38,y],[x+w*.38,y+h],[x,y+h]],1,seed+99),BAR.glow,`opacity="${lit}"`)
 return g+P(rough(litSide>0?[[x,y],[x+w*.16,y],[x+w*.16,y+h],[x,y+h]]:[[x+w*.84,y],[x+w,y],[x+w,y+h],[x+w*.84,y+h]],1,seed+98),'#2a1410','opacity=".45"')}
function pillar(x,y0,y1,w,seed,lit,litSide){return bricks(x,y0,w,y1-y0,seed,lit,litSide)+P(rough([[x-6,y0],[x+w+6,y0],[x+w+6,y0+14],[x-6,y0+14]],1,seed+7),'#7e3424')+P(rough([[x-5,y1-16],[x+w+5,y1-16],[x+w+5,y1],[x-5,y1]],1,seed+8),'#6a2c20')}
// Black-and-white octagon tiles in one-point perspective: white octagons, small black squares where four meet.
// hy is the horizon, vx the vanishing x, h the eye height in tiles; F is the focal length in pixels.
function octFloor(hy,vx,yTop,h,seed,rot=0){const F=1400,Fh=F*h,z0=Fh/(900-hy),z1=Fh/(yTop-hy),r=rng(seed);let g=`<rect x="0" y="${yTop}" width="1600" height="${900-yTop}" fill="${BAR.tile}"/>`,gr='',dots=''
 const pr=(X,Z)=>[vx+F*X/Z,hy+Fh/Z],xMax=Math.ceil(1100*z1/F)
 for(let Z=Math.floor(z0);Z<=z1;Z++){const y=hy+Fh/Z;if(y<=900&&Fh/Z-Fh/(Z+1)>2.5)gr+=`M0 ${f(y)}H1600`}
 for(let X=-xMax;X<=xMax;X++){const a=pr(X+rot,Math.max(z0,1)),b=pr(X+rot,z1);gr+=`M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`}
 for(let Z=Math.ceil(z0);Z<=z1;Z++){const sz=F/Z;if(sz<13)break;const d=.2,xm=Math.ceil(900*Z/F)
  for(let X=-xm;X<=xm;X++){const p=[pr(X+rot-d,Z),pr(X+rot,Z-d),pr(X+rot+d,Z),pr(X+rot,Z+d)],j=sz*.03;if(p[0][1]>910||p[1][1]<yTop-2)continue;dots+='M'+p.map(q=>f(q[0]+(r()-.5)*j)+' '+f(q[1]+(r()-.5)*j)).join('L')+'Z'}}
 g+=S(gr,BAR.grout,1.4,'opacity=".8"')+P(dots,BAR.tileDk)
 const fid='bf'+(HALO++);return g+S(marks(0,yTop+20,1600,900-yTop,70,seed+5,40,0,.08),'#ffffff',3,'opacity=".25"')+`<linearGradient id="${fid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a3a" stop-opacity=".75"/><stop offset="1" stop-color="#8a5a3a" stop-opacity="0"/></linearGradient><rect x="0" y="${yTop}" width="1600" height="${f((900-yTop)*.45)}" fill="url(#${fid})"/>`}
// The same floor straight down: a square grid, black squares turned on their corners.
function octTop(x0,y0,x1,y1,step,seed){const r=rng(seed);let g=`<rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="${BAR.tile}"/>`,gr='',dots=''
 for(let x=x0;x<=x1;x+=step)gr+=`M${x} ${y0}V${y1}`;for(let y=y0;y<=y1;y+=step)gr+=`M${x0} ${y}H${x1}`
 for(let x=x0;x<=x1;x+=step)for(let y=y0;y<=y1;y+=step){const d=step*.17;dots+=rough([[x-d,y],[x,y-d],[x+d,y],[x,y+d]],step*.02,seed+x*7+y,true,200)}
 return g+S(gr,BAR.grout,2,'opacity=".8"')+P(dots,BAR.tileDk)+S(marks(x0,y0,x1-x0,y1-y0,40,seed+3,50,.6,.2),'#ffffff',4,'opacity=".18"')}
// A bottle seen from the side: body, shoulder, neck. Used on the back shelves and on far tables.
function bottlePts(x,y,w,h,nw,sh=.58){return [[x-w/2,y],[x-w/2,y-h*sh],[x-nw/2,y-h*.78],[x-nw/2,y-h],[x+nw/2,y-h],[x+nw/2,y-h*.78],[x+w/2,y-h*sh],[x+w/2,y]]}
const SHELF=['#6a3a1a','#2f5a3a','#c8963a','#8a2a2a','#d8d4c0','#4a3a5a','#b06a2a','#3a2a1a','#7a8a3a']
// Backlit bottle shelves: a glowing wall, wooden shelves, rows of bottles in silhouette with lit edges.
function backBar(x0,x1,y0,y1,rows,seed){const r=rng(seed);let g=P(rough([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],1.5,seed),'#d89848')
 for(let i=0;i<7;i++)g+=halo(x0+(i+.5)*(x1-x0)/7,(y0+y1)/2,(x1-x0)/11,(y1-y0)*.45,BAR.glow2,.7)
 const sh=(y1-y0)/rows
 for(let k=1;k<=rows;k++){const ys=y0+k*sh-6
  for(let x=x0+8;x<x1-12;){const w=9+r()*9,h=sh*(.5+r()*.32),c=SHELF[Math.floor(r()*SHELF.length)];g+=P(wob(bottlePts(x+w/2,ys,w,h,w*.36),.4,seed+k*400+Math.floor(x)),c,'opacity=".92"')+S(`M${f(x+w*.78)} ${f(ys-2)}V${f(ys-h*.56)}`,BAR.glow2,1.6,'opacity=".7"');x+=w+2+r()*5}
  g+=P(rough([[x0,ys],[x1,ys],[x1,ys+7],[x0,ys+7]],.8,seed+k),BAR.woodDk)+S(`M${x0} ${ys}H${x1}`,BAR.glow2,1.4,'opacity=".8"')}
 return g+P(rough([[x0-10,y0-12],[x1+10,y0-12],[x1+10,y0+2],[x0-10,y0+2]],1,seed+9),BAR.woodDk)}
// The dark wooden counter: lit top edge, panelled front, a brass foot rail.
function barCounter(x0,x1,yt,yb,seed){let g=P(rough([[x0,yt+10],[x1,yt+10],[x1,yb],[x0,yb]],1.5,seed),BAR.wood)
 let d='';for(let x=x0+40;x<x1;x+=90)d+=`M${x} ${yt+22}V${yb-14}`;g+=S(d,BAR.woodDk,4,'opacity=".7"')+S(marks(x0,yt+14,x1-x0,yb-yt-20,60,seed+1,30,Math.PI/2,.05),BAR.woodLt,2,'opacity=".4"')
 g+=P(rough([[x0-8,yt],[x1+8,yt],[x1+8,yt+12],[x0-8,yt+12]],1,seed+2),BAR.woodDk)+S(`M${x0-8} ${yt+1}H${x1+8}`,BAR.glow2,2.4,'opacity=".85"')
 return g+S(`M${x0} ${yb-18}H${x1}`,'#c89a4a',4,'opacity=".8"')}
// The wooden mezzanine: a slab, balusters, a top rail, people upstairs leaning on it.
function mezzanine(x0,x1,y,seed,people=[]){let g='';people.forEach(([x,sh,sk,lng],i)=>{g+=seat(x,y-6,.95,{shirt:sh,skin:sk,long:lng,seed:seed+i*11,raise:i%3===0})})
 let d='';for(let x=x0+8;x<x1;x+=20)d+=`M${x} ${y-56}V${y}`;g+=S(d,BAR.wood,6)+S(d,BAR.woodLt,1.6,'opacity=".5" transform="translate(-1.5,0)"')
 g+=P(rough([[x0,y-66],[x1,y-66],[x1,y-54],[x0,y-54]],1,seed+1),BAR.woodLt)+P(rough([[x0,y-4],[x1,y-4],[x1,y+4],[x0,y+4]],1,seed+2),BAR.wood)
 return g+P(rough([[x0,y+4],[x1,y+4],[x1,y+34],[x0,y+34]],1.2,seed+3),BAR.woodDk)+S(`M${x0} ${y+6}H${x1}`,BAR.woodLt,2,'opacity=".6"')}
// The black iron chandelier: a ring on a chain, curled arms, globe bulbs; the back bulbs dimmer.
function chandelier(x,y,s,seed,n=8){const pts=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;pts.push([x+Math.cos(a)*90*s,y+Math.sin(a)*16*s,Math.sin(a)])}
 const bulb=([bx,by,z])=>{const yy=by-30*s;return S(`M${f(bx)} ${f(by)}q${f(-10*s)} ${f(-8*s)} 0 ${f(-22*s)}`,BAR.iron,3*s)+halo(bx,yy-6*s,30*s,30*s,'#ffcf6b',z<0?.35:.6)+`<circle cx="${f(bx)}" cy="${f(yy-6*s)}" r="${f(9*s)}" fill="${z<0?'#f6d48a':'#fff4cc'}"/>`}
 let g=halo(x,y-20*s,260*s,190*s,'#ffcf6b',.22,'class="bglow"')+S(`M${x} 0V${f(y-56*s)}`,BAR.iron,3*s,'stroke-dasharray="6 3"')
 pts.filter(p=>p[2]<0).forEach(p=>g+=bulb(p))
 g+=pts.map(([px,py])=>S(`M${x} ${f(y-56*s)}L${f(px)} ${f(py)}`,BAR.iron,1.6*s,'opacity=".8"')).join('')
 g+=`<ellipse cx="${x}" cy="${y}" rx="${f(90*s)}" ry="${f(16*s)}" fill="none" stroke="${BAR.iron}" stroke-width="${f(5*s)}"/>`+`<ellipse cx="${x}" cy="${f(y-56*s)}" rx="${f(14*s)}" ry="${f(4*s)}" fill="${BAR.iron}"/>`
 pts.filter(p=>p[2]>=0).forEach(p=>g+=bulb(p));return g}
// A ceiling fan seen from below and to the side: the blades are flattened, the turning is real.
function ceilFan(x,y,s,drop=40,dur=1.8){let b='';for(let a=0;a<360;a+=90)b+=`<ellipse cx="${f(62*s)}" cy="0" rx="${f(58*s)}" ry="${f(20*s)}" fill="#7a5038" transform="rotate(${a})"/>`
 return S(`M${x} ${y-drop}V${y}`,BAR.iron,3*s)+`<g transform="translate(${x},${y}) scale(1,.32)"><g class="bspin" style="animation-duration:${dur}s">${b}<circle r="${f(14*s)}" fill="#2a1a12"/></g></g>`+P(blob(x,y+4*s,14*s,8*s,.5,x),'#2a1a12')}
// A pendant lamp: cord, dome shade, a soft cone of light.
function pendant(x,y0,y1,s,seed,cone=180){return P(wob([[x-12*s,y1+8*s],[x+12*s,y1+8*s],[x+70*s,y1+cone*s],[x-70*s,y1+cone*s]],2,seed),'#ffd98a','opacity=".09"')+halo(x,y1+12*s,40*s,22*s,'#fff0c0',.5)+S(`M${x} ${y0}V${y1-12*s}`,BAR.iron,2)+P(wob([[x-22*s,y1+8*s],[x-18*s,y1-4*s],[x,y1-14*s],[x+18*s,y1-4*s],[x+22*s,y1+8*s]],.6,seed+1),'#2a2422')+P(blob(x,y1+9*s,12*s,4*s,.3,seed+2),'#fff4cc')}
// One person sitting, from the waist up. y is the hips. back: seen from behind. raise: glass lifted.
function seat(x,y,s,o){const sd=o.seed||1,sk=o.skin||BAR.skins[sd%5],hr='#1e1614';let g=''
 if(o.long&&!o.back)g+=P(wob([[-13,-56],[-12,-74],[0,-78],[12,-74],[13,-56],[15,-32],[-15,-32]],1,sd+5),hr)
 g+=P(wob([[-19,8],[-22,-20],[-16,-42],[16,-42],[22,-20],[19,8]],1.2,sd),o.shirt)+P(rough([[-4,-48],[4,-48],[4,-40],[-4,-40]],.4,sd+1),sk)
 g+=P(blob(0,-56,10,12,.6,sd+2),sk)
 if(o.back)g+=o.long?P(wob([[-11,-62],[-11,-70],[0,-72],[11,-70],[11,-60],[14,-30],[-14,-30]],1,sd+6),hr):P(blob(0,-60,11,10,.6,sd+6),hr)
 else g+=o.long?P(wob([[-11,-58],[-11,-68],[0,-71],[11,-68],[11,-58],[7,-64],[-7,-64]],.6,sd+7),hr):P(blob(0,-64,10.5,6.5,.5,sd+3),hr)
 const side=o.left?-1:1
 if(o.raise){g+=S(`M${16*side} -36L${24*side} -56L${22*side} -70`,o.shirt,7)+P(blob(22*side,-72,4,4,.3,sd+8),sk)+P(rough([[22*side-5,-90],[22*side+5,-90],[22*side+4,-70],[22*side-4,-70]],.4,sd+9),'#e0a030')+P(blob(22*side,-90,5.5,2.5,.3,sd+10),'#fff4dc')}
 else g+=S(`M${16*side} -36L${22*side} -12L${12*side} 2`,o.shirt,7)
 g+=S(`M${-16*side} -36L${-22*side} -12L${-12*side} 2`,o.shirt,7)
 return `<g transform="translate(${f(x)},${f(y)}) scale(${s})">${g}</g>`}
// One person standing. tray: a waiter's tray of beers held up on one hand.
function stand(x,y,s,o){const sd=o.seed||1,sk=o.skin||BAR.skins[sd%5],hr='#1e1614';let g=P(wob([[-12,0],[-8,-58],[8,-58],[12,0]],1,sd),o.legs||'#2e2a34')+S('M0 -50V-2',o.legs?'#00000033':'#1a1820',1.4)
 g+=P(wob([[-17,-54],[-19,-84],[-14,-102],[14,-102],[19,-84],[17,-54]],1.2,sd+1),o.shirt)+P(blob(0,-115,10,12,.6,sd+2),sk)+(o.back?P(blob(0,-119,11,10,.6,sd+3),hr):P(blob(0,-123,10.5,6.5,.5,sd+3),hr))
 if(o.tray)g+=S('M15 -96L30 -116L28 -130',o.shirt,7)+P(blob(28,-132,26,5,.6,sd+4),'#9aa0a6')+[-14,-2,10,22].map((dx,i)=>P(rough([[28+dx-5,-158],[28+dx+5,-158],[28+dx+4,-136],[28+dx-4,-136]],.4,sd+10+i),o.trayCol||'#e0a030')+P(blob(28+dx,-158,5.5,2.5,.3,sd+20+i),o.trayTop||'#fff4dc')).join('')
 else g+=S('M15 -96L20 -70L18 -52',o.shirt,7)
 g+=S('M-15 -96L-20 -70L-18 -52',o.shirt,7)
 return `<g transform="translate(${f(x)},${f(y)}) scale(${s})">${g}</g>`}
// A black folding iron chair, the back and legs only, origin at the seat.
function chairBack(x,y,s,seed){return `<g transform="translate(${f(x)},${f(y)}) scale(${s})">`+S('M-15 -30V40M15 -30V40M-15 6L15 40M15 6L-15 40',BAR.iron,2.6)+P(wob([[-17,-28],[0,-33],[17,-28],[17,-23],[0,-27],[-17,-23]],.4,seed),BAR.iron)+S('M-15 -17H15M-15 -10H15M-15 -3H15',BAR.iron,2.6)+`</g>`}
// A small square marble table further off, with two to four people round it, glasses and a bottle.
function tableGroup(x,y,s,seed,crowd=3){const r=rng(seed),pick=a=>a[Math.floor(r()*a.length)];let back='',front=''
 const far=crowd>=2?[-26,26]:[0],near=crowd>=3?(crowd>=4?[-30,30]:[r()<.5?-30:30]):[]
 far.forEach((dx,i)=>{back+=seat(x+dx*s,y+4*s,s*.95,{shirt:pick(BAR.shirts),seed:seed+i*13,long:r()<.4,raise:r()<.35,left:dx<0})})
 let g=back+P(rough([[x-54*s,y-6*s],[x+54*s,y-6*s],[x+60*s,y+10*s],[x-60*s,y+10*s]],1,seed+1),BAR.marble)+P(rough([[x-60*s,y+10*s],[x+60*s,y+10*s],[x+60*s,y+16*s],[x-60*s,y+16*s]],.8,seed+2),BAR.marbleSh)
 g+=S(`M${x} ${f(y+16*s)}V${f(y+62*s)}M${f(x-18*s)} ${f(y+64*s)}H${f(x+18*s)}`,BAR.iron,4*s)
 const items=[[-28,'#e0a030'],[22,'#e0a030'],[-6,'#3a2a1a']]
 items.forEach(([dx,c],i)=>{const ix=x+dx*s,iy=y+2*s;g+=i===2?P(wob(bottlePts(ix,iy,9*s,34*s,4*s),.3,seed+30),'#3a5a2a'):P(rough([[ix-4*s,iy-14*s],[ix+4*s,iy-14*s],[ix+3.4*s,iy],[ix-3.4*s,iy]],.3,seed+20+i),c)+P(blob(ix,iy-14*s,4.4*s,1.8*s,.2,seed+25+i),'#fff4dc')})
 g+=P(rough([[x+30*s,y-6*s],[x+42*s,y-6*s],[x+42*s,y+1*s],[x+30*s,y+1*s]],.3,seed+40),BAR.yellow)+P(blob(x+10*s,y+5*s,13*s,3*s,.3,seed+41),'#c8ccd0')
 near.forEach((dx,i)=>{front+=seat(x+dx*s,y+46*s,s*1.06,{shirt:pick(BAR.shirts),seed:seed+50+i*7,back:true,long:r()<.4,left:dx<0})+chairBack(x+dx*s,y+46*s,s*1.06,seed+60+i)})
 return g+front}
// A rain tree's hanging aerial roots: thin brown strands that sway a little.
function hangRoots(x0,x1,ytop,ybot,n,seed,col='#5a4232'){const r=rng(seed);let g='';for(let i=0;i<n;i++){const x=x0+r()*(x1-x0),len=(ybot-ytop)*(.35+r()*.65),pts=[];for(let k=0;k<=5;k++)pts.push([x+(r()-.5)*14+k*2,ytop+len*k/5])
 g+=`<g class="broot" style="animation-delay:-${(r()*7).toFixed(1)}s">`+S(smooth(pts,false),col,1.6+r()*2.6,`opacity="${(.6+r()*.4).toFixed(2)}"`)+`</g>`}return g}
// A rain tree canopy: dark wide leaves with lighter flecks catching light.
function canopy(x,y,rx,ry,seed,cols=['#2a3a2a','#344a30','#3e5a36','#4a6a3c'],fleck='#8aa060'){return crown(x,y,rx,ry,cols,seed,34)+S(marks(x-rx,y-ry,rx*2,ry*2,50,seed+3,rx*.05,0,.9),fleck,3,'opacity=".5"')}
// The mesh railing on the open-air side: posts, a top rail, a fine diamond mesh.
function mesh(x0,x1,y0,y1,seed,col='#2a2a30'){let d='';for(let x=x0-(y1-y0);x<x1;x+=14)d+=`M${x} ${y1}L${x+(y1-y0)} ${y0}M${x} ${y0}L${x+(y1-y0)} ${y1}`
 return `<clipPath id="mc${seed}"><rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}"/></clipPath><g clip-path="url(#mc${seed})">${S(d,col,1,'opacity=".55"')}</g>`+S(`M${x0} ${y0}H${x1}M${x0} ${y1}H${x1}`,col,4)+S(Array.from({length:Math.ceil((x1-x0)/160)+1},(_,i)=>`M${x0+i*160} ${y0-4}V${y1+30}`).join(''),col,5)}
// Dusk over Bangalore: violet above, orange low, roofs and the first lit windows.
function duskSky(x0,x1,y0,y1,seed){const h=y1-y0;return ['#5a4a80','#7a5288','#a8648a','#d47a62','#f2a865'].map((c,k)=>P(rough([[x0,y0+h*k*.17],[x1,y0+h*k*.17],[x1,y1],[x0,y1]],1.5,seed+k),c)).join('')}
// Copied from the coffee pages (they render on load): lit windows far off, and soft dapples of light or shade.
function windows(y0,y1,seed,n,col,op=1){const r=rng(seed);let g='';for(let i=0;i<n;i++){const x=r()*1600,y=y0+r()*(y1-y0);g+=`<rect class="${i%7?'':'tw'}" x="${f(x)}" y="${f(y)}" width="${f(5+r()*6)}" height="${f(5+r()*5)}" fill="${col}" opacity="${(op*(.6+r()*.4)).toFixed(2)}"/>`}return g}
function sunSpots(x0,y0,w,h,n,seed,col,op){const r=rng(seed);let g='';for(let i=0;i<n;i++)g+=P(blob(x0+r()*w,y0+r()*h,10+r()*34,3+r()*7,2,seed+i,10),col,`opacity="${(op*(.6+r()*.4)).toFixed(2)}"`);return g}

// A tall iron bar stool, origin at the seat.
function stool(x,y,s,seed){return `<g transform="translate(${f(x)},${f(y)}) scale(${s})">`+S('M-14 4L-20 70M14 4L20 70M-16 44H16',BAR.iron,3)+P(blob(0,2,20,6,.5,seed),BAR.wood)+`</g>`}
