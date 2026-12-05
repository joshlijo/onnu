// Round 2 of the two chosen plates: chicken 65 and masala papad, drawn to read as real food.
// Loaded after bar-food.js; these replace its chicken65 and papad3.
// One fried chicken piece: dark crust underneath, red body, a lit crisp top, crumbs and a little shine.
function c65Piece(x,y,w,seed){const q=rng(seed),pts=Array.from({length:11},(_,k)=>{const a=k/11*Math.PI*2+q()*.3,r=w*(.55+q()*.7);return [x+Math.cos(a)*r,y+Math.sin(a)*r*.74]})
 let g=P(rough(pts,w*.06,seed,true,400),'#6a1608')+P(rough(pts.map(([px,py])=>[x+(px-x)*.88-w*.07,y+(py-y)*.84-w*.1]),w*.06,seed+1,true,400),'#c43e1a')+P(rough(pts.map(([px,py])=>[x+(px-x)*.5-w*.25,y+(py-y)*.45-w*.28]),w*.08,seed+2,true,400),'#ea7036','opacity=".9"')+S(marks(x-w*.7,y-w*.4,w*1.3,w*.8,4,seed+4,w*.45,.3,2),'#6a1608',Math.max(.8,w*.09),'opacity=".7"')
 for(let i=0;i<9;i++)g+=`<circle cx="${f(x+(q()-.5)*w*1.2)}" cy="${f(y+(q()-.6)*w*.8)}" r="${f(w*(.05+q()*.05))}" fill="${i%2?'#f6a464':'#4a1006'}" opacity=".85"/>`
 return g+P(blob(x-w*.35,y-w*.38,w*.18,w*.08,.2,seed+3),'#ffe6cc','opacity=".75"')}
// A fried curry leaf: pointed, glossy dark green, the lit half lighter, a pale midrib.
function curryLeaf(x,y,L,ang,seed){const W=L*.36;return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(ang)})">`+P(wob([[-L,0],[-L*.45,-W],[L*.35,-W*.9],[L,0],[L*.35,W*.85],[-L*.45,W]],L*.04,seed),'#1d4614')+P(wob([[-L*.9,-W*.05],[-L*.4,-W*.85],[L*.3,-W*.75],[L*.9,-W*.05]],L*.03,seed+1),'#3b7a28','opacity=".9"')+S(`M${f(-L*.9)} 0L${f(L*.9)} 0`,'#7aa85a',Math.max(.8,L*.06))+`</g>`}
// A fried green chilli slit down its length, with its stem.
function slitChilli(x,y,L,ang,seed){const W=L*.17;return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(ang)})">`+P(wob([[-L,0],[-L*.8,-W*.8],[L*.5,-W],[L,-W*.3],[L,W*.3],[L*.5,W],[-L*.8,W*.8]],L*.02,seed),'#3e9a26')+P(wob([[-L*.75,-W*.15],[L*.7,-W*.2],[L*.7,W*.15],[-L*.75,W*.1]],L*.01,seed+1),'#b8e27a')+S(`M${f(-L*.6)} ${f(-W*.55)}L${f(L*.5)} ${f(-W*.7)}`,'#7ed04a',Math.max(.8,W*.25),'opacity=".8"')+S(`M${f(L)} 0l${f(L*.18)} ${f(-W*.6)}`,'#6a8a3a',Math.max(1,W*.4))+`</g>`}
function chicken65(pr,X,Y,seed,amt=1){const q=rng(seed),R=.064;let g=steelPlate(pr,X,Y,.11,seed)+disc(pr,X,Y,.008,.078,'#a8300e',seed+1,'opacity=".35"'),pcs=[]
 for(let i=0;i<30*amt;i++){const a=q()*Math.PI*2,d=Math.sqrt(q())*R*(amt<1?.8:1);pcs.push([X+Math.cos(a)*d,Y+Math.sin(a)*d,Math.pow(1-d/R,.9)*.012])}
 for(let i=0;i<34*amt*amt;i++){const a=q()*Math.PI*2,d=Math.pow(q(),.8)*R*.75;pcs.push([X+Math.cos(a)*d,Y+Math.sin(a)*d,.012+Math.pow(1-d/(R*.75),.9)*.035])}
 pcs.sort((a,b)=>(b[1]-b[2]*.6)-(a[1]-a[2]*.6)).forEach(([x,y,z],i)=>{const s=sc(pr,x,y),p=at(pr,x,y,.012+z);g+=c65Piece(p[0],p[1],s*(.011+q()*.011),seed+10+i*5)})
 for(let i=0;i<11*amt;i++){const a=q()*Math.PI*2,d=Math.pow(q(),.7)*R*.9,z=Math.pow(1-d/R,.9)*.05+.016,p=at(pr,X+Math.cos(a)*d,Y+Math.sin(a)*d,z);g+=curryLeaf(p[0],p[1],sc(pr,X,Y)*(.01+q()*.003),q()*180,seed+200+i)}
 for(let i=0;i<3;i++){const a=i/3*Math.PI*2+.6,d=R*(.35+q()*.4),z=Math.pow(1-d/R,.9)*.05+.018,p=at(pr,X+Math.cos(a)*d,Y+Math.sin(a)*d,z);g+=slitChilli(p[0],p[1],sc(pr,X,Y)*.019,q()*160-80,seed+300+i)}
 return g+onionRings(pr,X+.07,Y-.068,seed+150)+lemon(pr,X-.078,Y-.06,seed+151,8)+lemon(pr,X-.05,Y-.083,seed+152,-20)}
// Masala papad: a thin crisp disc with a wavy edge and blisters, a heaped topping of onion, tomato, coriander and sev.
function papad3(pr,X,Y,seed){const q=rng(seed),ph=q()*6,edge=(z,k=1)=>Array.from({length:40},(_,i)=>{const a=i/40*Math.PI*2,r=.12*k*(1+.045*Math.sin(3*a+ph)+.025*Math.sin(7*a+ph*2));return pr(X+Math.cos(a)*r,Y+Math.sin(a)*r,z)})
 let g=steelPlate(pr,X,Y,.1,seed)+P(wob(edge(.0,1.02),.8,seed+1),'#2a1a2a','opacity=".18"')+P(wob(edge(.008),.6,seed+2),'#c99a58')+P(wob(edge(.012),.6,seed+3),'#f2d69c')+S(wob(edge(.012,.985),.5,seed+4),'#fff0c8',2,'opacity=".7"')
 const s=sc(pr,X,Y)
 for(let i=0;i<110;i++){const a=q()*Math.PI*2,d=Math.sqrt(q())*.112,p=at(pr,X+Math.cos(a)*d,Y+Math.sin(a)*d,.012),k=q()
  g+=k<.55?`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(s*(.0025+q()*.004))}" ry="${f(s*(.0018+q()*.0025))}" fill="#fbeac4" stroke="#d6ae6a" stroke-width=".9"/>`:P(blob(p[0],p[1],s*(.002+q()*.004),s*(.0015+q()*.0025),.3,seed+10+i,7),'#c08a44',`opacity="${(.45+q()*.35).toFixed(2)}"`)}
 g+=S(marks(at(pr,X-.1,Y,.012)[0],at(pr,X,Y+.1,.012)[1],s*.2,s*.14,5,seed+5,s*.025,.4,2),'#c08a44',1.2,'opacity=".5"')
 const M=.08,mound=d=>.014+(1-d/M)*.01
 g+=P(wob(Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2,r=M*(.85+q()*.25);return pr(X+Math.cos(a)*r,Y+Math.sin(a)*r,.014)}),2,seed+6),'#e8a27c','opacity=".55"')
 const bits=[]
 for(let i=0;i<160;i++)bits.push(['onion']);for(let i=0;i<110;i++)bits.push(['tomato']);for(let i=0;i<70;i++)bits.push(['cori'])
 bits.forEach(b=>{const a=q()*Math.PI*2,d=Math.pow(q(),.8)*M;b.push(X+Math.cos(a)*d,Y+Math.sin(a)*d,mound(d))})
 bits.sort((a,b)=>b[2]-a[2]).forEach(([k,x,y,z],i)=>{const p=at(pr,x,y,z),w=s*(k==='cori'?.0036:.0054)*(.8+q()*.5)
  if(k==='onion')g+=P(wob([[p[0]-w,p[1]],[p[0],p[1]-w*.7],[p[0]+w,p[1]-w*.1],[p[0]+w*.2,p[1]+w*.7]],w*.1,seed+400+i),'#f6ebf4')+S(`M${f(p[0]-w)} ${f(p[1])}L${f(p[0]+w*.2)} ${f(p[1]+w*.7)}`,'#c69ac6',Math.max(.8,w*.18))
  else if(k==='tomato')g+=P(blob(p[0],p[1],w,w*.75,w*.12,seed+400+i,8),'#d8321e')+P(blob(p[0]-w*.3,p[1]-w*.25,w*.35,w*.22,.2,seed+600+i,6),'#ff9278','opacity=".8"')
  else g+=[0,1,2].map(j=>P(blob(p[0]+Math.cos(j*2.1)*w*.8,p[1]+Math.sin(j*2.1)*w*.55,w*.7,w*.5,w*.1,seed+800+i*3+j,7),j?'#3a8c2a':'#4ea438')).join('')})
 for(let i=0;i<100;i++){const a=q()*Math.PI*2,d=Math.pow(q(),.7)*M*.85,p=at(pr,X+Math.cos(a)*d,Y+Math.sin(a)*d,mound(d)+.002),L=s*(.006+q()*.008),t=q()*Math.PI
  g+=S(`M${f(p[0]-Math.cos(t)*L/2)} ${f(p[1]-Math.sin(t)*L*.35)}Q${f(p[0]+(q()-.5)*L*.4)} ${f(p[1]+(q()-.5)*L*.4)} ${f(p[0]+Math.cos(t)*L/2)} ${f(p[1]+Math.sin(t)*L*.35)}`,i%4?'#f0b42a':'#e09a1a',Math.max(1,s*.0016))}
 for(let i=0;i<130;i++){const a=q()*Math.PI*2,d=Math.pow(q(),.6)*M,p=at(pr,X+Math.cos(a)*d,Y+Math.sin(a)*d,mound(d)+.003);g+=`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(Math.max(.7,s*.0009))}" fill="${i%3?'#c8401a':'#9a5a30'}" opacity=".85"/>`}
 return g}
DISHES.c65=chicken65
