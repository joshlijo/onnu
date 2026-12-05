// Bangalore: Namma Metro, purple line, with the skyline. Morning: cool first light. Night: lit windows, the train glowing.
const MTD={uw:'x1',ut:'x3',t:'am',lit:false,litf:1,sx:300,sy:420,sr:44,halo:'#fff0c4',sun:'#fff8e0',cloud:'#fff6ee',bg:'#f4d6c2',mo:'#e6c3b2',b1:'#6fa06a',b2:'#5f8f5a',f1:'#e89ab0',f2:'#f2c84a',sky:'#f4d6c2',sky2:'#f8e6d2',far:'#d4bcc0',near:'#b4a2b0',track:'#8a8294',pillar:'#a59cae',tree:'#5f8f5a',trunk:'#5b4636',road:'#7a7684',train:'#7a3b95',stripe:'#d8d0e4',win:'#cfe0f0',litc:'#cfe0f0'}
const MTN={uw:'x2',ut:'x4',t:'night',lit:true,litf:1,cloud:'#fff6ee',bg:'#1a1740',mo:'#2b2458',sun:'#fff8e0',b1:'#14222c',b2:'#0e1a24',f1:'#2b2458',f2:'#2b2458',sky:'#1a1740',sky2:'#3b2f70',far:'#2e2458',near:'#241c48',track:'#3a3260',pillar:'#2b2350',tree:'#0e1a24',trunk:'#0a1218',road:'#1c1a30',train:'#5b2a78',stripe:'#9a88c0',win:'#ffe3a0',litc:'#ffd36b'}
function mtCity(p,n,y0,seed){const r=rng(seed);let s='';for(let x=-20,i=0;x<1640;i++){const w=50+r()*80,h=60+r()*200,y=y0-h;s+=P(rough([[x,y0],[x,y],[x+w,y+(r()-.5)*6],[x+w,y0]],1.4,seed+i),i%2?p.near:p.far)
  if(p.lit)for(let k=0;k<Math.floor(w*h/1600*p.litf);k++)s+=`<rect x="${f(x+6+r()*(w-16))}" y="${f(y+8+r()*(h-16))}" width="5" height="6" fill="${p.litc}" opacity="${f(.5+r()*.5)}"/>`
  x+=w+r()*10}return s}
function mtTrain(p,n,x,y){let s='';for(let c=0;c<3;c++){const cx=x+c*186;s+=P(rough([[cx,y+64],[cx,y+8],[cx+8,y],[cx+172,y],[cx+180,y+8],[cx+180,y+64]],1.5,40+c),p.train)+P(rough([[cx,y+40],[cx+180,y+40],[cx+180,y+50],[cx,y+50]],1,50+c),p.stripe)
  for(let k=0;k<5;k++)s+=P(rough([[cx+10+k*33,y+14],[cx+36+k*33,y+14],[cx+36+k*33,y+34],[cx+10+k*33,y+34]],1,60+c*9+k),p.win)}
 return s+(p.lit?P(rough([[x,y+68],[x+560,y+68],[x+620,y+170],[x-60,y+170]],3,70),'#ffe3a0','opacity=".08"'):'')}
function mtWide(t){const p=t===true?MTN:t===false?MTD:t,n=p===MTN,u=p.uw
 let s=`<rect width="1600" height="900" fill="${p.sky}"/>`+gBand([[0,300],[1600,290],[1600,560],[0,560]],p.sky2,2,8)+(n?stars(80,0,0,1600,300,8,'#fff3d8',2):P(blob(p.sx,p.sy,p.sr*2.2,p.sr*2.2,3,3,18),p.halo,'opacity=".5"')+P(blob(p.sx,p.sy,p.sr,p.sr,.8,4,20),p.sun))
 s+=mtCity(p,n,610,11)+`<rect y="560" width="1600" height="22" fill="${p.track}"/>`+S('M0 556H1600',p.stripe,3,'opacity=".7"')
 for(let x=140;x<1700;x+=300)s+=P(rough([[x-26,582],[x+26,582],[x+16,900],[x-16,900]],1.5,x),p.pillar)+P(rough([[x-48,582],[x+48,582],[x+26,640],[x-26,640]],1.5,x+1),p.pillar)
 s+=``
 const rb=rng(31);for(let x=-40;x<1680;x+=44){const rr=48+rb()*30;s+=P(blob(x,770+rb()*20,rr,rr*.8,3,x,14),p.b1)}
 for(let x=-20;x<1680;x+=38){const rr=40+rb()*24;s+=P(blob(x,812+rb()*14,rr,rr*.7,2,x+9,12),p.b2)}
 for(let k=0;k<26;k++){const x=rb()*1600,y=770+rb()*60;s+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(2.5+rb()*3)}" fill="${(k%2?p.f1:p.f2)}" opacity="${n?.6:.85}"/>`}
 s+=`<rect y="858" width="1600" height="42" fill="${p.road}"/>`+S('M0 880H1600',n?'#6a5a8a':'#d8d0c0',4,'stroke-dasharray="60 40"')
 if(p.t==='mid')s+=`<rect y="582" width="1600" height="28" fill="#2a2440" opacity=".2"/>`
 if(p.lit)s+=Array.from({length:14},(_,i)=>`<circle class="${i%3?'':'tw'}" cx="${60+i*115}" cy="${560}" r="3.4" fill="#ffd36b"/>`).join('')+Array.from({length:8},(_,i)=>`<rect x="${100+i*190}" y="874" width="22" height="4" fill="${i%2?'#ff6a6a':'#ffe9a0'}" opacity=".9"/>`).join('')
 const life=`<g class="glide">${mtTrain(p,n,1100,492)}</g>`+(n?'':cloud(560,170,1.1,p.cloud,3,60,.85)+``)
 return gSvg('wide',u,s,life,.26)}
function mtTall(t){const p=t===true?MTN:t===false?MTD:t,n=p===MTN,u=p.ut,bg=p.bg,mo=p.mo;let s=`<rect width="390" height="844" fill="${bg}"/>`;const r=rng(6)
 for(let row=0;row<20;row++)for(let col=0;col<8;col++){const x=10+col*48,y=10+row*42,lit=p.lit&&(row*5+col*7)%9===0;s+=P(rough([[x,y],[x+34,y],[x+34,y+26],[x,y+26]],1,row*9+col),lit?'#ffd36b':mo,lit?'opacity=".4"':'opacity=".85"')}
 const win=rough([[96,110],[294,110],[294,300],[96,300]],2,5)
 s+=gClip(u,win,`<rect x="90" y="100" width="210" height="210" fill="${p.sky}"/>`+gBand([[90,190],[300,186],[300,320],[90,320]],p.sky2,2,3)+(n?stars(16,100,105,190,70,5,'#fff3d8',1.6):P(blob(130,170,14,14,.5,3,16),p.sun))+`<g transform="translate(90,150) scale(.55)">${mtCity(p,n,150,21)}</g>`+`<rect x="90" y="232" width="210" height="10" fill="${p.track}"/>`+`<g class="glide2">${'<g transform="translate(40,184) scale(.55)">'+mtTrain(p,n,0,0)+'</g>'}</g>`+`<rect x="90" y="270" width="210" height="50" fill="${p.tree}"/>`)+S(win,n?'#4a3a6a':'#7a3b95',9)
 const life=(n?stars(10,20,12,350,70,11,'#fff3d8',1.6):cloud(320,150,.45,p.cloud,3,40)+``)
 return gSvg('tall',u,s,life,.26)}
const mcss=document.createElement('style');mcss.textContent='.glide2{animation:glide2 24s linear infinite}@keyframes glide2{from{transform:translateX(-340px)}to{transform:translateX(340px)}}';document.head.appendChild(mcss)
gPage('Bangalore: Namma Metro','The purple line gliding along its viaduct in front of the skyline, trees and a road below. Morning: cool first light, empty and calm. Night: the skyline full of lit windows, the train glowing, headlights on the road. The train glides slowly across and leaves, now and then. Phone stamp: a Metro window with the train passing through.',mtWide(false),mtWide(true),mtTall(false),mtTall(true))
