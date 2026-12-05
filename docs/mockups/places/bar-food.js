// Bar food through the seated camera: four chicken dishes and masala papad, plus things that fill a busy table.
// Sizes are metres on the table; sc() turns metres into pixels at a spot, so pieces shrink with distance.
const sc=(pr,x,y,z=0)=>ell(pr,x,y,z,.01).rx*100
const at=(pr,x,y,z=0)=>pr(x,y,z)
function steelPlate(pr,X,Y,r,seed){return tableShadow(pr,X,Y,r,seed,.24)+disc(pr,X,Y,.004,r,'#c6ccd0',seed+1)+disc(pr,X,Y,.007,r*.82,'#a4acb2',seed+2)+S(smooth(arcPts(ell(pr,X,Y,.007,r*.92),Math.PI*1.05,Math.PI*1.65,6),false),'#ffffff',3,'opacity=".75"')+S(smooth(arcPts(ell(pr,X,Y,.004,r*.98),Math.PI*.1,Math.PI*.6,6),false),'#7d868c',2,'opacity=".5"')}
function onionRings(pr,X,Y,seed){const q=rng(seed);let g='';for(let i=0;i<3;i++){const e=ell(pr,X+(q()-.5)*.03,Y+(q()-.5)*.02,.012,.012+q()*.006);g+=`<ellipse cx="${f(e.cx)}" cy="${f(e.cy)}" rx="${f(e.rx)}" ry="${f(e.ry)}" fill="none" stroke="#f2dcea" stroke-width="${f(e.rx*.32)}"/><ellipse cx="${f(e.cx)}" cy="${f(e.cy)}" rx="${f(e.rx)}" ry="${f(e.ry)}" fill="none" stroke="#c88aa8" stroke-width="${f(e.rx*.08)}" opacity=".6"/>`}return g}
function lemon(pr,X,Y,seed,ang=0){const e=ell(pr,X,Y,.014,.02),w=e.rx*1.2;return `<g transform="translate(${f(e.cx)},${f(e.cy)}) rotate(${ang})">`+P(wob([[-w,0],[-w*.7,-w*.55],[0,-w*.75],[w*.7,-w*.55],[w,0]],.6,seed),'#f2d040')+P(wob([[-w*.8,-w*.05],[-w*.55,-w*.45],[0,-w*.6],[w*.55,-w*.45],[w*.8,-w*.05]],.4,seed+1),'#fff3b0')+S(`M0 ${f(-w*.05)}L${f(-w*.45)} ${f(-w*.4)}M0 ${f(-w*.05)}L0 ${f(-w*.55)}M0 ${f(-w*.05)}L${f(w*.45)} ${f(-w*.4)}`,'#f2d040',1.4)+P(wob([[-w,0],[w,0],[w*.9,w*.16],[-w*.9,w*.16]],.4,seed+2),'#e8b820')+`</g>`}
function sprig(pr,X,Y,seed){const q=rng(seed),s=sc(pr,X,Y);let g='';for(let i=0;i<5;i++){const p=at(pr,X+(q()-.5)*.02,Y+(q()-.5)*.014,.012);g+=P(blob(p[0],p[1],s*.006,s*.0045,.3,seed+i,8),i%2?'#3a8a2a':'#4aa03a')}return g}
function sauceBowl(pr,X,Y,col,seed){return tableShadow(pr,X,Y,.03,seed,.22)+cyl(pr,X,Y,.026,.032,0,.018,'#b8c0c6',seed+1)+disc(pr,X,Y,.018,.032,'#d8dee2',seed+2)+disc(pr,X,Y,.019,.026,col,seed+3)+P(blob(at(pr,X-.008,Y+.004,.02)[0],at(pr,X-.008,Y+.004,.02)[1],sc(pr,X,Y)*.006,sc(pr,X,Y)*.003,.3,seed+4),'#ffffff','opacity=".5"')}
// Chicken lollipop: glazed drumettes standing on the plate, their bones sticking up and out.
function lollipop3(pr,X,Y,seed){const q=rng(seed);let g=steelPlate(pr,X,Y,.11,seed),pops=[]
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.3,rr=i===5?0:.048;pops.push([X+Math.cos(a)*rr,Y+Math.sin(a)*rr,a,i===5])}
 pops[5][0]=X+.004;pops.sort((a,b)=>b[1]-a[1]).forEach(([x,y,a,mid],i)=>{const s=sc(pr,x,y,.02),b=at(pr,x,y,.012),w=s*.021,h=s*.038,out=mid?[0,-1]:[Math.cos(a),-Math.sin(a)*.45-0.6]
  const L=Math.hypot(out[0],out[1]),ux=out[0]/L,uy=out[1]/L,tipx=b[0]+ux*h,tipy=b[1]+uy*h,bx=tipx+ux*s*.04,by=tipy+uy*s*.04
  g+=S(`M${f(tipx)} ${f(tipy)}L${f(bx)} ${f(by)}`,'#efe2c8',s*.009)+S(`M${f(tipx)} ${f(tipy)}L${f(bx)} ${f(by)}`,'#ffffff',s*.003,'opacity=".6"')+`<circle cx="${f(bx)}" cy="${f(by)}" r="${f(s*.007)}" fill="#fbf2e2"/>`
  const rot=Math.atan2(uy,ux)*180/Math.PI+90;g+=`<g transform="translate(${f(b[0])},${f(b[1])}) rotate(${f(rot)})">`+P(wob([[-w,0],[-w*.95,-h*.45],[-w*.45,-h*.95],[w*.45,-h*.95],[w*.95,-h*.45],[w,0],[w*.6,w*.7],[-w*.6,w*.7]],w*.08,seed+10+i),'#8e2012')+P(wob([[-w*.7,-h*.1],[-w*.6,-h*.6],[-w*.2,-h*.85],[w*.1,-h*.6],[-w*.1,-h*.1]],w*.06,seed+20+i),'#c8401e','opacity=".85"')
  g+=S(marks(-w*.8,-h*.8,w*1.6,h*.9,10,seed+30+i,w*.18,0,3),'#5a1006',w*.08,'opacity=".55"')+P(blob(-w*.35,-h*.55,w*.22,w*.12,.2,seed+40+i),'#ffd8c0','opacity=".75"')+`</g>`})
 g+=onionRings(pr,X+.06,Y-.07,seed+50)+lemon(pr,X-.07,Y-.075,seed+51,-12)+sprig(pr,X-.03,Y-.09,seed+52)+sauceBowl(pr,X+.13,Y-.02,'#c0301a',seed+53)
 const e=ell(pr,X+.13,Y-.02,.02,.02);g+=S(marks(e.cx-e.rx*.6,e.cy-e.ry*.4,e.rx*1.2,e.ry*.8,8,seed+54,2,0,3),'#f0b060',2)
 return g}
// Chicken 65: a heap of deep red fried pieces, curry leaves, slit green chillies, onion rings, lemon.
function chicken65(pr,X,Y,seed){const q=rng(seed);let g=steelPlate(pr,X,Y,.11,seed),pcs=[]
 for(let i=0;i<34;i++){const a=q()*Math.PI*2,d=Math.pow(q(),.8)*.065;pcs.push([X+Math.cos(a)*d,Y+Math.sin(a)*d,(1-d/.065)*.035])}
 pcs.sort((a,b)=>b[1]-a[1]).forEach(([x,y,z],i)=>{const s=sc(pr,x,y,z),p=at(pr,x,y,.012+z),w=s*(.014+q()*.006);g+=P(rough(Array.from({length:7},(_,k)=>[p[0]+Math.cos(k/7*6.28)*w*(.75+q()*.45),p[1]+Math.sin(k/7*6.28)*w*.7*(.75+q()*.45)]),w*.08,seed+10+i,true,200),['#b8341a','#a42a12','#c84422'][i%3])+S(marks(p[0]-w*.6,p[1]-w*.4,w*1.2,w*.8,6,seed+60+i,w*.2,0,3),'#e8803a',w*.1,'opacity=".7"')+P(blob(p[0]-w*.3,p[1]-w*.35,w*.25,w*.12,.2,seed+90+i),'#ffc8a0','opacity=".6"')})
 for(let i=0;i<9;i++){const a=q()*Math.PI*2,d=Math.sqrt(q())*.05,p=at(pr,X+Math.cos(a)*d,Y+Math.sin(a)*d,.03),s=sc(pr,X,Y),ang=q()*180;g+=`<g transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(ang)})">`+P(wob([[-s*.014,0],[0,-s*.006],[s*.014,0],[0,s*.006]],.3,seed+120+i),'#24501a')+S(`M${f(-s*.012)} 0H${f(s*.012)}`,'#5a8a3a',1.2)+`</g>`}
 for(let i=0;i<3;i++){const p=at(pr,X+(q()-.5)*.08,Y+(q()-.5)*.06,.03),s=sc(pr,X,Y),ang=q()*180;g+=`<g transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(ang)})">`+P(wob([[-s*.026,0],[-s*.02,-s*.005],[s*.024,-s*.003],[s*.028,0],[s*.022,s*.004],[-s*.02,s*.005]],.3,seed+140+i),'#4a9a2a')+S(`M${f(-s*.018)} 0H${f(s*.02)}`,'#bce07a',1.4)+`</g>`}
 return g+onionRings(pr,X+.07,Y-.06,seed+150)+lemon(pr,X-.075,Y-.065,seed+151,8)}
// Tandoori chicken: two charred orange legs crossed, onion rings, lemon, a bowl of green chutney.
function tandoori3(pr,X,Y,seed){let g=steelPlate(pr,X,Y,.11,seed);[[-.03,.028,-32,0],[.03,-.02,22,1]].forEach(([dx,dy,ang,i])=>{const p=at(pr,X+dx,Y+dy,.02),s=sc(pr,X+dx,Y+dy),L=s*.1,W=s*.034
  g+=`<g transform="translate(${f(p[0])},${f(p[1])}) rotate(${ang})">`+P(wob([[-L*.55,0],[-L*.5,-W*.7],[-L*.15,-W*.85],[L*.15,-W*.5],[L*.32,-W*.2],[L*.32,W*.2],[L*.15,W*.5],[-L*.15,W*.85],[-L*.5,W*.7]],W*.06,seed+i*9),'#c84a1e')
  g+=P(wob([[-L*.45,-W*.15],[-L*.35,-W*.6],[-L*.05,-W*.62],[L*.15,-W*.3],[-L*.1,-W*.1]],W*.04,seed+i*9+1),'#ee7a3a','opacity=".85"')+S(marks(-L*.42,-W*.45,L*.5,W*.9,8,seed+i*9+2,W*.22,.6,.3),'#3a120a',W*.08,'opacity=".7"')+P(wob([[-L*.55,0],[-L*.5,W*.7],[-L*.15,W*.85],[L*.15,W*.5],[L*.32,W*.2],[L*.1,W*.25],[-L*.3,W*.45]],W*.04,seed+i*9+5),'#8e2a10','opacity=".5"')+P(blob(-L*.25,-W*.4,W*.2,W*.1,.2,seed+i*9+3),'#ffd0a0','opacity=".7"')
  g+=S(`M${f(L*.3)} 0H${f(L*.55)}`,'#efe2c8',W*.26)+`<circle cx="${f(L*.58)}" cy="0" r="${f(W*.2)}" fill="#fbf2e2"/></g>`})
 return g+onionRings(pr,X+.065,Y-.065,seed+30)+lemon(pr,X-.07,Y-.07,seed+31,-6)+sprig(pr,X,Y-.08,seed+32)+sauceBowl(pr,X+.13,Y-.03,'#5a9a3a',seed+33)}
// Chilli chicken, redrawn: glossy dark pieces in sauce, big green capsicum and onion squares, spring onion on top.
function chilli3(pr,X,Y,seed){const q=rng(seed);let g=steelPlate(pr,X,Y,.11,seed)+disc(pr,X,Y,.009,.07,'#4a1208',seed+1,'opacity=".9"'),pcs=[]
 for(let i=0;i<34;i++){const a=q()*Math.PI*2,d=Math.sqrt(q())*.062,k=i%5<3?0:i%5-2;pcs.push([X+Math.cos(a)*d,Y+Math.sin(a)*d,k,(1-d/.062)*.016])}
 pcs.sort((a,b)=>b[1]-a[1]).forEach(([x,y,k,z],i)=>{const s=sc(pr,x,y),p=at(pr,x,y,.012+z),ang=q()*90
  if(k===0){const w=s*.017;g+=P(blob(p[0],p[1],w,w*.78,w*.12,seed+10+i,10),'#7a2210')+P(blob(p[0]-w*.2,p[1]-w*.15,w*.62,w*.42,w*.08,seed+40+i,8),'#a8401c','opacity=".85"')+S(marks(p[0]-w*.6,p[1]-w*.4,w*1.2,w*.8,4,seed+150+i,w*.25,0,3),'#4a1006',w*.1,'opacity=".6"')+P(blob(p[0]-w*.35,p[1]-w*.35,w*.28,w*.13,.2,seed+70+i),'#ffffff','opacity=".7"')}
  else{const w=s*.012,col=k===1?'#3aa02a':'#f2e2ea';g+=`<g transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(ang)})">`+P(rough([[-w,-w*.75],[w,-w*.75],[w,w*.75],[-w,w*.75]],w*.08,seed+100+i,true,200),col,k===2?'opacity=".92"':'')+S(`M${f(-w)} ${f(-w*.75)}H${f(w)}`,k===1?'#8ad85a':'#ffffff',w*.18,'opacity=".7"')+`</g>`}})
 for(let i=0;i<16;i++){const a=q()*Math.PI*2,d=Math.sqrt(q())*.07,p=at(pr,X+Math.cos(a)*d,Y+Math.sin(a)*d,.03),s=sc(pr,X,Y);g+=`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(s*.004)}" fill="none" stroke="#7ac04a" stroke-width="${f(s*.0022)}"/>`}
 return g}
// Masala papad: a big blistered papad on a plate, topped with onion, tomato, coriander, chilli and sev.
function papad3(pr,X,Y,seed){const q=rng(seed);let g=steelPlate(pr,X,Y,.1,seed)+P(wob(ring(pr,X,Y,.012,.118,26).map(([x,y])=>[x+(q()-.5)*6,y+(q()-.5)*4]),1.4,seed+1),'#e8c48a')+S(wob(ring(pr,X,Y,.012,.112,26),1,seed+2),'#c89a5a',2,'opacity=".6"')
 for(let i=0;i<60;i++){const a=q()*Math.PI*2,d=Math.sqrt(q())*.11,p=at(pr,X+Math.cos(a)*d,Y+Math.sin(a)*d,.013),s=sc(pr,X,Y);g+=P(blob(p[0],p[1],s*(.003+q()*.005),s*(.002+q()*.003),.2,seed+10+i,7),q()<.6?'#f6dcaa':'#b8864a',`opacity="${(.5+q()*.4).toFixed(2)}"`)}
 g+=S(marks(at(pr,X-.09,Y,.013)[0],at(pr,X,Y+.09,.013)[1],sc(pr,X,Y)*.18,sc(pr,X,Y)*.12,6,seed+5,sc(pr,X,Y)*.03,.3,2),'#b8864a',1.6,'opacity=".6"')
 const top=[['#f4e4ee',70,.0045],['#d8301e',45,.0045],['#3a8a2a',55,.0032],['#f0c040',80,0],['#c0381a',60,.0016]]
 top.forEach(([c,n,sz],k)=>{for(let i=0;i<n;i++){const a=q()*Math.PI*2,d=Math.sqrt(q())*.075,p=at(pr,X+Math.cos(a)*d,Y+Math.sin(a)*d,.016),s=sc(pr,X,Y)
  g+=sz?P(rough([[p[0]-s*sz,p[1]-s*sz*.7],[p[0]+s*sz,p[1]-s*sz*.7],[p[0]+s*sz,p[1]+s*sz*.7],[p[0]-s*sz,p[1]+s*sz*.7]],s*sz*.15,seed+200+k*100+i,true,200),c):S(`M${f(p[0])} ${f(p[1])}l${f((q()-.5)*s*.02)} ${f((q()-.5)*s*.008)}`,c,s*.0022)}})
 return g}
const DISHES={lollipop:lollipop3,c65:chicken65,tandoori:tandoori3,chilli:chilli3}
// Things that make a busy table: a steel water jug and tumbler, the bill folder, a phone face down, crumpled napkins.
function jug3(pr,X,Y,seed){const h=.14;let g=tableShadow(pr,X,Y,.05,seed,.26)+cyl(pr,X,Y,.045,.05,0,h,'#aeb6bc',seed+1);const e=ell(pr,X,Y,h*.5,.047)
 g+=S(`M${f(e.cx-e.rx*.55)} ${f(ell(pr,X,Y,.01,.045).cy)}L${f(e.cx-e.rx*.6)} ${f(ell(pr,X,Y,h-.01,.05).cy)}`,'#ffffff',e.rx*.22,'opacity=".7"')+S(`M${f(e.cx+e.rx*.5)} ${f(ell(pr,X,Y,.01,.045).cy)}L${f(e.cx+e.rx*.55)} ${f(ell(pr,X,Y,h-.01,.05).cy)}`,'#6e787e',e.rx*.25,'opacity=".6"')
 const hp=[[0,.03],[.03,.05],[.032,.13],[0,.15]].map(([o,z])=>pr(X+.05+o,Y,z));g+=S(smooth(hp,false),'#8e979d',7)
 return g+disc(pr,X,Y,h,.05,'#d8dee2',seed+2)+disc(pr,X,Y,h+.001,.042,'#cfe0ea',seed+3,'opacity=".8"')+P(wob([[...pr(X-.05,Y,h)],[...pr(X-.07,Y,h+.01)],[...pr(X-.045,Y+.01,h)]],.4,seed+4),'#aeb6bc')}
function tumbler3(pr,X,Y,seed){return tableShadow(pr,X,Y,.03,seed,.24)+cyl(pr,X,Y,.026,.032,0,.1,'#b9c0c4',seed+1)+S(`M${f(ell(pr,X,Y,0,.026).cx-ell(pr,X,Y,0,.026).rx*.5)} ${f(ell(pr,X,Y,0,.026).cy)}V${f(ell(pr,X,Y,.1,.032).cy)}`,'#ffffff',3,'opacity=".7"')+disc(pr,X,Y,.1,.032,'#dde2e4',seed+2)+disc(pr,X,Y,.1,.027,'#cfe0ea',seed+3)}
function flat3(pr,X,Y,w,d,ang,fill,seed,inner){const c=Math.cos(ang),s=Math.sin(ang),C=(u,v)=>pr(X+u*c-v*s,Y+u*s+v*c,.003);let g=P(rough([[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([u,v])=>{const p=pr(X+u*c-v*s-.008,Y+u*s+v*c+.006,0);return p}),1,seed,true,200),'#2a1a2a','opacity=".25"')+P(rough([[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([u,v])=>C(u,v)),1,seed+1,true,200),fill)
 return g+(inner?inner(C):'')}
const folder3=(pr,X,Y,ang,seed)=>flat3(pr,X,Y,.1,.16,ang,'#3a2216',seed,C=>P(rough([C(-.04,.05),C(.04,.05),C(.04,.1),C(-.04,.1)],1,seed+5,true,200),'#f4ecdc')+S(`M${C(-.03,.065).map(f).join(' ')}L${C(.02,.065).map(f).join(' ')}M${C(-.03,.08).map(f).join(' ')}L${C(.03,.08).map(f).join(' ')}`,'#b8ae9a',1.4)+S(`M${C(-.045,-.075).map(f).join(' ')}L${C(.045,-.075).map(f).join(' ')}`,'#c89a4a',1.6,'opacity=".6"'))
const phone3=(pr,X,Y,ang,seed)=>flat3(pr,X,Y,.075,.155,ang,'#1e2024',seed,C=>P(rough([C(-.02,.05),C(-.005,.05),C(-.005,.065),C(-.02,.065)],.5,seed+5,true,200),'#3a3c42')+S(`M${C(-.03,-.07).map(f).join(' ')}L${C(.03,-.07).map(f).join(' ')}`,'#ffffff',1.4,'opacity=".3"'))
function napkin3(pr,X,Y,seed){const p=at(pr,X,Y,.008),s=sc(pr,X,Y),q=rng(seed);return P(blob(p[0]-s*.006,p[1]+s*.006,s*.03,s*.018,s*.004,seed,12),'#2a1a2a','opacity=".2"')+P(wob(Array.from({length:12},(_,k)=>[p[0]+Math.cos(k/12*6.28)*s*.028*(.7+q()*.5),p[1]+Math.sin(k/12*6.28)*s*.017*(.7+q()*.5)]),s*.002,seed+1),'#f6f2ec')+S(marks(p[0]-s*.02,p[1]-s*.01,s*.04,s*.02,5,seed+2,s*.012,0,2),'#cfc6bc',1.4)}
