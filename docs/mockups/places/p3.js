// Thanjavur Big Temple (Brihadeeswarar), no Nandi. Day: awe and stillness. Night: floodlit stone and a ring of oil lamps.
const TMD={uw:'m1',ut:'m3',t:'am',lit:false,lamps:false,sx:260,sy:470,sr:56,halo:'#fff0c4',sun:'#fff6d8',cloud:'#fff6e0',bg:'#f2d9a8',mo:'#e2c288',disc:'#f6e2b0',sky:'#f0b98c',sky2:'#f8d8aa',st1:'#d9b27a',st2:'#c49a62',dark:'#6e5030',dome:'#d3ab6c',base:'#a98558',ground:'#c9a874',wall:'#a98558',palm:'#5f7a3c',trunk:'#6b4a2e'}
const TMN={uw:'m2',ut:'m4',t:'night',lit:true,lamps:true,cloud:'#fff6e0',bg:'#14183a',mo:'#222a58',disc:'#222a58',sun:'#fff6d8',sky:'#14183a',sky2:'#222a58',st1:'#e8b66b',st2:'#d09550',dark:'#4a3220',dome:'#f2c97a',base:'#c98e4a',ground:'#2a2236',wall:'#4a3a48',palm:'#10201a',trunk:'#1a1a16'}
// Devotees walking slowly across the courtyard, legs stepping. Each loops off one side and back in at the other;
// the delay puts each at x0 at time zero so a still frame shows them where they are drawn.
const wcss=document.createElement('style');wcss.textContent='.stroll{animation:stroll linear infinite}@keyframes stroll{from{transform:translateX(var(--a))}to{transform:translateX(var(--b))}}.legf,.legb{transform-box:fill-box;transform-origin:50% 0;animation:step .9s ease-in-out infinite alternate}.legb{animation-delay:-.9s}@keyframes step{from{transform:rotate(-16deg)}to{transform:rotate(16deg)}}';document.head.appendChild(wcss)
function walker(cloth,top,skin,basket,seed){return `<g class="legb">${S('M-2 -30L-2 0','#3a2a20',4)}</g><g class="legf">${S('M2 -30L2 0','#3a2a20',4)}</g>`+P(wob([[-8,-28],[8,-28],[7,-62],[-7,-62]],.8,seed),top)+P(wob([[-9,-14],[9,-14],[7,-36],[-7,-36]],.8,seed+1),cloth)+P(blob(0,-70,6,7,.4,seed+2,8),skin)+S('M5 -54L12 -40','#6b4a2e',3.4)
 +(basket?P(rough([[-10,-76],[10,-76],[8,-86],[-8,-86]],.6,seed+3),'#a8743c')+P(blob(-4,-88,4,3,.3,seed+4,8),'#f2c230')+P(blob(4,-89,4,3,.3,seed+5,8),'#e85a3a'):'')}
function stroll(x0,y,k,dir,dur,lo,hi,art){const a=dir>0?lo-x0:hi-x0,b=dir>0?hi-x0:lo-x0,d=(-a/(b-a))*dur
 return `<g class="stroll" style="--a:${f(a)}px;--b:${f(b)}px;animation-duration:${dur}s;animation-delay:-${f(d)}s"><g transform="translate(${x0},${y}) scale(${dir>0?k:-k},${k})">${art}</g></g>`}
function tmWalkers(n){const sk='#6b4a2e';return stroll(380,850,1.25,1,70,-100,1700,walker('#f4efe6','#f4efe6',sk,false,1))+stroll(430,856,1.2,1,74,-100,1700,walker('#c0392b','#e8a33a',sk,true,2))
 +stroll(1180,872,1.35,-1,82,-100,1700,walker('#2e6fa3','#f4efe6',sk,false,3))+stroll(1460,862,1.25,-1,66,-100,1700,walker('#7a3b95','#e85a9a',sk,true,4))+(n?'':stroll(760,846,1.15,1,90,-100,1700,walker('#f4efe6','#d9534f',sk,false,5)))}
function tmTower(cx,baseY,w0,w1,h,p,n,seed,T=13){const th=h/T;let s=P(rough([[cx-w0*.78,baseY],[cx+w0*.78,baseY],[cx+w0*.72,baseY-40],[cx-w0*.72,baseY-40]],2,seed),p.base)
 for(let i=0;i<T;i++){const w=(w0-(w0-w1)*i/(T-1)),y=baseY-40-i*th,wt=w-(w0-w1)/(T-1);s+=P(rough([[cx-w/2,y],[cx+w/2,y],[cx+wt/2,y-th],[cx-wt/2,y-th]],1.4,seed+i+1),i%2?p.st2:p.st1)
  const k=Math.max(2,Math.floor(w/42));for(let j=0;j<k;j++){const nx=cx-w/2+(j+.5)*w/k;s+=P(rough([[nx-6,y-th*.12],[nx+6,y-th*.12],[nx+6,y-th*.62],[nx,y-th*.74],[nx-6,y-th*.62]],.6,seed+50+i*9+j),p.dark,`opacity="${n?.75:.55}"`)}}
 const ty=baseY-40-T*th;return s+P(blob(cx,ty-14,w1*.62,w1*.5,1,seed+80,16),p.dome)+S(`M${cx} ${ty-60}V${ty-96}`,p.dark,5)+P(blob(cx,ty-100,7,10,.5,seed+81),p.dome)}
function tmArcade(p,n){let s='';for(let x=20;x<1600;x+=64)s+=P(rough([[x,772],[x,738],[x+10,722],[x+22,738],[x+22,772]],.6,x),n?'#ffcf6b':p.dark,`opacity="${n?.34:.42}"`);return s}
function tmGopuram(p,n){const cx=330,by=700,T=5;let s=P(rough([[cx-130,by],[cx+130,by],[cx+130,by-26],[cx-130,by-26]],1.2,60),p.base)
 for(let i=0;i<T;i++){const w=232-i*16,y=by-26-i*38;s+=P(rough([[cx-w/2,y],[cx+w/2,y],[cx+w/2,y-38],[cx-w/2,y-38]],1.2,61+i),i%2?p.st2:p.st1)+P(rough([[cx-w/2-5,y-34],[cx+w/2+5,y-34],[cx+w/2+5,y-40],[cx-w/2-5,y-40]],.8,70+i),p.base)
  const k=Math.floor(w/26);for(let j=0;j<k;j++){const nx=cx-w/2+(j+.5)*w/k;s+=P(rough([[nx-5,y-6],[nx+5,y-6],[nx+5,y-28],[nx,y-33],[nx-5,y-28]],.5,80+i*9+j),p.dark,`opacity="${n?.75:.55}"`)}}
 const ty=by-26-T*38,w=232-T*16
 s+=P(wob([[cx-w/2+4,ty],[cx-w/2+14,ty-26],[cx-w/4,ty-44],[cx,ty-48],[cx+w/4,ty-44],[cx+w/2-14,ty-26],[cx+w/2-4,ty]],1.2,90),p.st1)+S(`M${cx-w/2+16} ${ty-22}Q${cx} ${ty-52} ${cx+w/2-16} ${ty-22}`,p.dark,3,'opacity=".45"')
 for(let j=0;j<7;j++){const fx=cx-w/2+16+j*(w-32)/6;s+=P(wob([[fx-4,ty-40],[fx,ty-60],[fx+4,ty-40]],.4,100+j),p.dome)}
 return s+P(rough([[cx-24,by],[cx-24,by-52],[cx,by-74],[cx+24,by-52],[cx+24,by]],1,61),n?'#ffcf6b':p.dark,`opacity="${n?.55:.8}"`)}
function tmPilgrims(){const cols=['#c0392b','#e8a33a','#f4efe6','#2e6fa3','#d9534f','#f4efe6','#7a3b95'];return [236,272,430,1118,1184,1236,1498].map((x,i)=>P(rough([[x-6,790],[x+6,790],[x+4,764],[x-4,764]],.6,x),cols[i])+P(blob(x,758,4.6,5,.3,i,8),'#6b4a2e')+S(`M${x-2} 790v6M${x+2} 790v6`,'#3a2a20',2)).join('')}
function tmWide(t){const p=t===true?TMN:t===false?TMD:t,n=p===TMN,u=p.uw
 let s=`<rect width="1600" height="900" fill="${p.sky}"/>`+gBand([[0,300],[1600,290],[1600,640],[0,640]],p.sky2,2,8)
 s+=n?stars(110,0,0,1600,420,8,'#fff3d8',2.4)+P(blob(420,190,40,40,.8,3,18),'#f3e6c4')+P(blob(436,180,36,36,.8,4,18),p.sky)+P(blob(420,190,90,90,3,5,18),'#f3e6c4','opacity=".07"')
  :P(blob(p.sx,p.sy,p.sr*2.3,p.sr*2.3,3,3,18),p.halo,'opacity=".5"')+P(blob(p.sx,p.sy,p.sr,p.sr,.8,4,20),p.sun)
 s+=`<rect y="700" width="1600" height="200" fill="${p.ground}"/>`+S(marks(0,760,1600,140,40,4,160,0,.02),n?'#3a3048':'#c9a96f',3,'opacity=".6"')
 s+=n?P('M1180 760L1030 900h160zM1380 760L1580 900h-200z','#ffe3a0','opacity=".1"'):''
 s+=tmTower(1290,700,420,120,430,p,n,10)
 s+=P(rough([[0,700],[1600,696],[1600,770],[0,774]],2,40),p.wall)+tmArcade(p,p.lit)
 if(p.t==='mid')s+=P(blob(1290,708,300,9,2,40),'#6a4a2a','opacity=".4"')+P(blob(330,706,150,7,2,41),'#6a4a2a','opacity=".4"')
 s+=tmGopuram(p,p.lit)+(n?'':tmPilgrims())
 if(p.lamps)s+=`<g fill="#ffcf6b">`+Array.from({length:44},(_,i)=>`<circle class="${i%3?'':'tw'}" style="animation-delay:-${(i*.37)%3}s" cx="${700+i*21}" cy="${694+(i%2)*6}" r="3.2"/>`).join('')+`</g>`+Array.from({length:6},(_,i)=>`<circle cx="${1090+i*40}" cy="760" r="4" fill="#ffcf6b" class="tw" style="animation-delay:-${i*.5}s"/>`).join('')
 const birds=[[760,250],[800,272],[842,240],[872,282]].map(([x,y],i)=>`<g class="drift" style="animation-duration:${26+i*4}s;animation-delay:-${i*3}s">${S(`M${x} ${y}q8 -8 16 0q8 -8 16 0`,n?'#cbbf9f':'#6e5030',3)}</g>`).join('')
 const life=(n?'':cloud(600,170,1,p.cloud,3,60,.85))+birds+tmWalkers(n)
 return gSvg('wide',u,s,life,.26)}
function tmTall(t){const p=t===true?TMN:t===false?TMD:t,n=p===TMN,u=p.ut,bg=p.bg,mo=p.mo;let s=`<rect width="390" height="844" fill="${bg}"/>`;const r=rng(4)
 for(let row=0;row<15;row++)for(let col=0;col<7;col++){const x=18+col*56+(row%2?28:0)+(r()-.5)*4,y=24+row*56+(r()-.5)*4;s+=P(blob(x,y,3.4,3.4,.4,row*9+col,8),mo)+(((row+col)%3===0)?S(`M${x-14} ${y}q14 -18 28 0q-14 18 -28 0`,mo,2):'')}
 s+=P(blob(195,205,98,98,2,3,18),p.disc)+(n?P(blob(238,158,16,16,.6,4,16),'#f3e6c4')+P(blob(246,153,14,14,.6,5,16),'#222a58')+stars(14,110,120,160,60,5,'#fff3d8',1.6):P(blob(140,165,18,18,.6,4,16),p.sun))+tmTower(195,296,150,46,170,p,p.lit,30)+P(rough([[100,296],[290,294],[290,308],[100,310]],1.5,6),p.wall)
 const life=`<clipPath id="${u}wc"><rect x="100" y="200" width="190" height="140"/></clipPath><g clip-path="url(#${u}wc)">`+stroll(150,307,.42,1,40,80,310,walker('#c0392b','#e8a33a','#6b4a2e',true,2))+stroll(250,309,.42,-1,46,80,310,walker('#f4efe6','#f4efe6','#6b4a2e',false,1))+'</g>'+(p.lamps?Array.from({length:10},(_,i)=>`<circle class="tw" style="animation-delay:-${i*.4}s" cx="${112+i*18}" cy="302" r="2.4" fill="#ffcf6b"/>`).join(''):'')+(n?`<g class="shoot">${S('M320 120l30 -16','#fff',2)}</g>`:cloud(320,150,.45,p.cloud,3,40)+[[76,160],[100,178]].map(([x,y],i)=>`<g class="drift" style="animation-duration:${24+i*4}s">${S(`M${x} ${y}q5 -5 10 0q5 -5 10 0`,'#6e5030',2.5)}</g>`).join(''))
 return gSvg('tall',u,s,life,.26)}
gPage('Thanjavur: Big Temple','The Brihadeeswarar tower, thirteen tiers and a stone dome, no Nandi. Day: awe and stillness, a low sun, a long wall, swifts overhead. Night: the stone floodlit gold, a ring of oil lamps along the wall, a moon and stars. Phone stamp: the tower on a round disc, in a field of kolam dots.',tmWide(false),tmWide(true),tmTall(false),tmTall(true))
