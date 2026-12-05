// Vision A, midday and evening. Appended under the morning and night scenes.
const a2css=document.createElement('style');a2css.textContent='.spin{transform-box:fill-box;transform-origin:center;animation:spin 2.4s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}.flick{transform-box:fill-box;transform-origin:50% 100%;animation:fl 1.3s ease-in-out infinite alternate}@keyframes fl{from{transform:scale(1,1)}to{transform:scale(.88,1.13) rotate(2.5deg)}}';document.head.appendChild(a2css)
const WIN=[[170,70],[800,58],[1430,72],[1442,350],[1436,650],[800,660],[160,654],[154,360]]
function a2Fan(x,y,k){let b='';for(let a=0;a<360;a+=90)b+=`<ellipse cx="${70*k}" cy="0" rx="${64*k}" ry="${17*k}" fill="#7a5a42" transform="rotate(${a})"/>`
 return S(`M${x} 0V${y}`,'#5b4636',4)+`<g transform="translate(${x},${y}) scale(1,.26)"><g class="spin">${b}<circle r="${14*k}" fill="#4d3828"/></g></g>`}
function a2Frame(u,col,hi){return S(rough(WIN,3,3),col,30)+S(rough(WIN,3,3),hi,8,'stroke-dasharray="90 40 30 60"')}
function a2Ledge(top,face,wall,lit,litOp){return P(rough([[0,642],[1600,636],[1600,716],[0,722]],2,12),face)+P(rough([[0,636],[1600,630],[1600,652],[0,658]],2,13),top)+P(rough([[160,640],[860,634],[960,652],[220,660]],2,50),lit,`opacity="${litOp}"`)+`<rect y="722" width="1600" height="178" fill="${wall}" opacity=".5"/>`}
function a2Boat(x,y,hull,sail){return P(rough([[x,y],[x+100,y-6],[x+92,y+8],[x+8,y+12]],1,21),hull)+(sail?P(rough([[x+50,y-6],[x+54,y-52],[x+84,y-8]],1,22),sail):'')}
function a2WideMid(){const u='a5'
 let s=`<rect width="1600" height="900" fill="#eed8a8"/>`+S(marks(0,0,1600,900,110,11,60,-.15,.4),'#e4c98f',5,'opacity=".55"')+
  `<clipPath id="${u}c"><path d="${rough(WIN,3,3)}"/></clipPath><g clip-path="url(#${u}c)">`+
  P(wob([[60,70],[1600,70],[1600,250],[60,262]],8,4),'#bfe0e4')+P(wob([[60,250],[1600,244],[1600,350],[60,358]],8,41),'#d8eeee')+P(wob([[60,350],[1600,356],[1600,436],[60,430]],6,42),'#f3f9f1')+
  P(blob(1400,100,150,100,3,5,20),'#fff','opacity=".6"')+
  P(wob([[60,432],[600,426],[1000,434],[1600,428],[1600,700],[60,700]],4,7),'#58bdb6')+P(wob([[60,500],[700,494],[1600,504],[1600,700],[60,700]],5,43),'#43a8a8')+P(wob([[60,572],[800,566],[1600,576],[1600,700],[60,700]],5,44),'#3a98a0')+
  S(marks(100,440,1400,230,170,9,30,0,.08),'#fff',3,'opacity=".85"')+a2Boat(1240,468,'#5b4636','#fff6e6')+a2Boat(380,452,'#6b5442','')+`</g>`+
  a2Frame(u,'#8b5a38','#a97444')+aJasmine(205,92,'#fffdf2','#6c8a4a')+a2Ledge('#e9c48c','#c08a58','#e6cc98','#fff6d8',.9)+
  P(blob(372,648,58,7,2,91),'#7a4a2a','opacity=".5"')+`<g transform="translate(-20,0)">${aVessels({body:'#d3dbde',shade:'#aab3b8',tum:'#e2e8ea',hi:'#fff',coffee:'#7a4a2a',froth:'#e9d2a6'})}</g>`+aCurtain('#e29a78','#c97d5c','#d08868',18)
 const life=cloud(760,190,.7,'#fff',3,70,.9)+`<g class="sway" style="transform-origin:610px 250px">${P('M610 236l16 14-16 24-16-24z','#d9534f')}${S('M610 274q-10 20 4 36t-6 30','#b3402f',3)}</g><g transform="translate(-20,0)" opacity=".6">${aSteam('#fff')}</g>`
 return svg('wide',u,grainDef(u,3,1.2)+edgeDef(u,3),s,life,`<rect width="1600" height="900" filter="url(#${u}g)" opacity=".26"/>`)}
function a2Lamp(x,y,sc){return `<g transform="translate(${x},${y}) scale(${sc})">${P(blob(0,-30,40,46,3,3),'#ffcf6b','opacity=".25"')}${P(blob(0,-30,80,90,6,4),'#ffcf6b','opacity=".11"')}${P(wob([[-20,0],[20,0],[12,-26],[-12,-26]],1.5,5),'#c8923a')}${P(blob(0,-30,26,9,1,6),'#d9a84a')}${P(wob([[-4,-34],[4,-34],[3,-40],[-3,-40]],.5,7),'#8a5a2a')}<g class="flick">${P('M0 -42q-9 -16 0 -34q9 18 0 34z','#ffd36b')}${P('M0 -42q-4 -8 0 -18q4 10 0 18z','#fff3c4')}</g></g>`}
function a2WideEve(){const u='a6'
 let s=`<rect width="1600" height="900" fill="#d9a070"/>`+S(marks(0,0,1600,900,110,11,60,-.15,.4),'#c98e5f',5,'opacity=".7"')+
  `<clipPath id="${u}c"><path d="${rough(WIN,3,3)}"/></clipPath><g clip-path="url(#${u}c)">`+
  P(wob([[60,70],[1600,70],[1600,232],[60,240]],8,4),'#6d5a98')+P(wob([[60,224],[1600,230],[1600,328],[60,322]],8,41),'#a96a8e')+P(wob([[60,320],[1600,326],[1600,392],[60,386]],6,42),'#e08a6a')+P(wob([[60,384],[1600,390],[1600,440],[60,434]],6,45),'#f6b872')+
  P(blob(1190,430,210,120,3,6,20),'#fbd48a','opacity=".5"')+P(blob(560,170,26,26,.8,70,18),'#f6e7c8')+P(blob(574,164,24,24,.8,71,18),'#6d5a98')+stars(8,300,90,600,80,9,'#fff0d0',1.6)+
  P(wob([[60,432],[600,426],[1000,434],[1600,428],[1600,700],[60,700]],4,7),'#c98a8a')+P(wob([[60,505],[700,498],[1600,508],[1600,700],[60,700]],5,43),'#b0748e')+P(wob([[60,575],[800,568],[1600,578],[1600,700],[60,700]],5,44),'#8a6a96')+
  S(marks(100,440,1400,230,80,9,30,0,.08),'#d8a0a0',3,'opacity=".6"')+S(marks(1020,440,340,200,70,8,28,0,.05),'#ffe3a0',4,'opacity=".85"')+a2Boat(1300,470,'#3b2a45','#4a3550')+a2Boat(420,456,'#3b2a45','')+`<circle cx="1350" cy="462" r="3.5" fill="#ffcf6b"/></g>`+
  a2Frame(u,'#7a4a36','#9c6246')+aJasmine(205,92,'#fff0dc','#5d7a40')+a2Ledge('#e0a868','#a8714a','#c88c5e','#f6c27a',.75)+
  `<g transform="translate(-20,0)">${aVessels({body:'#c9b8b0',shade:'#a08c8e',tum:'#d8c8c0',hi:'#fff0d8',coffee:'#6b3a1c',froth:'#e3c79c'})}</g>`+a2Lamp(1185,640,1.15)
 const birds=[[900,190],[945,214],[985,180]].map(([x,y],i)=>`<g class="drift" style="animation-duration:${22+i*4}s;animation-delay:-${i*5}s">${S(`M${x} ${y}q9 -9 18 0q9 -9 18 0`,'#4a2f45',3.5)}</g>`).join('')
 const life=aCurtainLive('#c4735a','#ad5f4a','#7d3f35','#9a5240',20)+cloud(430,140,.9,'#f2b8a8',3,56,.85)+cloud(980,300,.7,'#f6c4a0',6,70,.8)+birds+`<g transform="translate(-20,0)">${aSteam('#fff0dc')}</g>`
 return svg('wide',u,grainDef(u,3,1.2)+edgeDef(u,3),s,life,`<rect width="1600" height="900" filter="url(#${u}g)" opacity=".28"/>`)}
function a2Tall(eve){const u=eve?'a8':'a7',bg=eve?'#e8b98a':'#f6e8c4',mo=eve?'#cf9467':'#e3cc94';let s=`<rect width="390" height="844" fill="${bg}"/>`;const r=rng(9)
 for(let row=0;row<14;row++)for(let col=0;col<6;col++){const x=24+col*66+(row%2?33:0)+(r()-.5)*8,y=22+row*60+(r()-.5)*8
  s+=seaIcon(x,y,mo,row*7+col)}
 const arch=aArch(110,105,170,200,2)
 s+=`<clipPath id="${u}c"><path d="${arch}"/></clipPath><g clip-path="url(#${u}c)">`+(eve?
   `<rect x="100" y="95" width="190" height="220" fill="#6d5a98"/>`+P(wob([[100,150],[290,146],[290,200],[100,204]],3,82),'#a96a8e')+P(wob([[100,196],[290,192],[290,232],[100,236]],3,83),'#e08a6a')+P(blob(215,236,70,34,2,84,16),'#fbd48a','opacity=".5"')+P(blob(150,135,10,10,.5,85,16),'#f6e7c8')+P(wob([[100,232],[290,228],[290,320],[100,320]],3,86),'#b0748e')+S('M200 244h30M190 256h50M196 268h36','#ffe3a0',3)
   :`<rect x="100" y="95" width="190" height="220" fill="#bfe0e4"/>`+P(wob([[100,190],[290,186],[290,236],[100,240]],3,82),'#d8eeee')+P(wob([[100,214],[290,210],[290,236],[100,240]],3,87),'#f3f9f1')+P(blob(220,135,34,34,3,88,16),'#fffbe8','opacity=".6"')+P(blob(220,135,19,19,.5,89,16),'#fff')+P(wob([[100,232],[290,228],[290,320],[100,320]],3,84),'#58bdb6')+S(marks(105,240,180,60,24,86,22,0,.06),'#fff',2.5))+`</g>`+
  S(arch,eve?'#7a4a36':'#8b5a38',14)+P(rough([[96,300],[294,298],[294,318],[96,320]],2,87),eve?'#e0a868':'#e9c48c')+
  `<g transform="translate(160,262) scale(.2)">${aVessels(eve?{body:'#c9b8b0',shade:'#a08c8e',tum:'#d8c8c0',hi:'#fff0d8',coffee:'#6b3a1c',froth:'#e3c79c'}:{body:'#d3dbde',shade:'#aab3b8',tum:'#e2e8ea',hi:'#fff',coffee:'#7a4a2a',froth:'#e9d2a6'})}</g>`
 const life=(eve?a2Lamp(262,300,.45)+[[60,190],[88,204]].map(([x,y],i)=>`<g class="drift" style="animation-duration:${20+i*4}s">${S(`M${x} ${y}q5 -5 10 0q5 -5 10 0`,'#4a2f45',2.5)}</g>`).join(''):`<g transform="translate(318,176) scale(.5,.5)">${(()=>{let b='';for(let a=0;a<360;a+=90)b+=`<ellipse cx="40" cy="0" rx="36" ry="10" fill="#7a5a42" transform="rotate(${a})"/>`;return `<g transform="scale(1,.3)"><g class="spin">${b}<circle r="8" fill="#4d3828"/></g></g>`})()}</g>${S('M318 40V172','#5b4636',2)}`)+
  `${seaWaveTall(eve?'#fff0dc':'#fff')}`+(eve?'':cloud(150,124,.4,'#fff',3,40,.8))
 return svg('tall',u,grainDef(u,3,1.2)+edgeDef(u,2),s,life,`<rect width="390" height="844" filter="url(#${u}g)" opacity=".26"/>`)}
document.querySelector('main').insertAdjacentHTML('beforeend',`<section><h2>Midday, 10 am to 4 pm</h2><div class="wide">${a2WideMid()}</div><div class="tall">${a2Tall(false)}</div></section><section><h2>Evening, 4 pm to 9 pm</h2><div class="wide">${a2WideEve()}</div><div class="tall">${a2Tall(true)}</div></section>`)
document.querySelector('p').textContent='Chosen vision. All four scenes, each with its own light. Midday: hot, bleached, a ceiling fan turning, a hard short shadow under the two coconuts. Evening: violet and rose sky, a crescent moon, copper sea, the first oil lamp lit on the ledge, birds going home.'
