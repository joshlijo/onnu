// Kerala temple procession, three elephants in a row, at all four times of day. Each band has its own light.
const PR_BASE={...PR}
const PRT={
 am:{sky:'#a8c4dc',sky2:'#f4d2b4',sky3:'#fbe6c4',sun:'#fff2cc',halo:'#ffe6bc',cloud:'#ffffff',far:'#a6b6a6',far2:'#b8c6b2',ground:'#d4a070',ground2:'#c08a60',dust:'#ecc89a',ele:'#6a5c60',eleD:'#544850',eleL:'#867478',sunAt:[260,420,70],bg:'#f6e6cc',mo:'#e8cca4'},
 mid:{sky:'#78bae2',sky2:'#b8dcef',sky3:'#eaf4f0',sun:'#ffffff',halo:'#ffffff',cloud:'#ffffff',far:'#6e9e6c',far2:'#8ab482',ground:'#e2b67c',ground2:'#cf9c68',dust:'#f4d6a2',ele:'#6e6266',eleD:'#584c52',eleL:'#8a7a7e',sunAt:[1300,110,52],bg:'#eef2e4',mo:'#cfdcc0'},
 eve:{sunAt:[1380,470,82],bg:'#f4c58e',mo:'#e2a070'},
 night:{sky:'#121736',sky2:'#1c2350',sky3:'#2a2a52',far:'#1c2830',far2:'#26323a',ground:'#3e2c2a',ground2:'#302224',dust:'#6a4a40',ele:'#3e3640',eleD:'#2e2830',eleL:'#544a54',wallG:'#cdb48c',wallS:'#a88a66',roof:'#6a3428',roofD:'#4a241c',trunk:'#2a2420',leaf:'#1e3424',leaf2:'#16281c',mundu:'#e8dcc4',sunAt:null,bg:'#1e2450',mo:'#343c72'}}
function procSkyT(t,p){let s=`<rect width="1600" height="900" fill="${PR.sky}"/>`+gBand([[0,240],[1600,226],[1600,700],[0,700]],PR.sky2,2,8)+gBand([[0,420],[1600,410],[1600,700],[0,700]],PR.sky3,3,6)
 if(p.sunAt){const[x,y,r]=p.sunAt;s+=P(blob(x,y,r*2.1,r*2.1,4,3,18),PR.halo,'opacity=".45"')+P(blob(x,y+2,r,r,1,4,20),PR.sun)}
 else s+=stars(120,0,0,1600,420,8,'#fff3d8',2.4)+P(blob(1240,150,40,40,.8,3,18),'#f3e6c4')+P(blob(1256,140,36,36,.8,4,18),PR.sky)+P(blob(1240,150,96,96,3,5,18),'#f3e6c4','opacity=".07"')
 return s}
// Flaming torches on poles at night, flickering.
function torch(x,y,h){return S(`M${x} ${y}V${y-h}`,'#3a2a1e',5)+P(blob(x,y-h-10,40,46,4,x),'#ffb347','opacity=".18"')+`<g class="flick">${P(`M${x} ${y-h}q-12 -20 0 -40q12 20 0 40z`,'#ffcf5a')}${P(`M${x} ${y-h-4}q-5 -9 0 -20q5 10 0 20z`,'#fff3c4')}</g>`}
function procScene(t){Object.assign(PR,PR_BASE,PRT[t]);const p=PRT[t],n=t==='night',lit=t==='night'||t==='eve'
 let s=procSkyT(t,p)+farPalms(21)+procGround(22)
 s+=keralaGate(330,720,.95,30,n)+lampTower(560,730,1,lit,40)+gPalm(40,760,420,40,PR.trunk,PR.leaf,3)+gPalm(1590,760,380,-50,PR.trunk,PR.leaf,4,.9)
 if(t==='mid')s+=P(blob(1300,800,300,14,3,41),'#7a4a30','opacity=".35"')+P(blob(330,724,170,8,2,42),'#7a4a30','opacity=".3"')
 if(t==='am')s+=S(marks(0,300,1600,300,6,43,600,.35,.02),'#fff4d8',60,'opacity=".07"')
 s+=crowd(470,1060,740,50,40,.9)
 s+=eleFront(1130,782,.6,UMB[1],60)+eleFront(1300,792,.66,UMB[0],70)+eleFront(1475,802,.72,UMB[2],80)
 for(let i=0;i<9;i++)s+=drummer(1040+i*62,872-(i%2)*6,1.05,90+i,i%2)
 s+=stall(150,846,1.05,120)
 if(n)s+=torch(1010,860,150)+torch(1590,860,150)+torch(620,760,110)
 const life=(n?`<g class="shoot">${S('M420 120l34 -18','#fff',2)}</g>`:cloud(560,150,1.1,PR.cloud,3,60,.8)+cloud(1040,110,.8,PR.cloud,6,70,.7))+(t==='night'?'':[[700,220],[736,238],[770,214]].map(([x,y],i)=>`<g class="drift" style="animation-duration:${30+i*3}s;animation-delay:-${i*2}s">${S(`M${x} ${y}q8 -8 16 0q8 -8 16 0`,t==='mid'?'#3a3a40':'#4a3048',3)}</g>`).join(''))
 const art=s;Object.assign(PR,PR_BASE);return {art,life}}
function procTallT(u,art,p){const frame=aArch(55,70,280,350,2),k=280/520
 const inner=`<g transform="translate(${f(195-1300*k)},${f(250-600*k)}) scale(${f(k*1000)/1000})">${art}</g>`
 const s=`<rect width="390" height="844" fill="${p.bg}"/>`+patternField(11,(x,y)=>P(wob([[x-12,y+2],[x-8,y-6],[x,y-9],[x+8,y-6],[x+12,y+2]],1,Math.floor(x*3+y)),p.mo)+S(`M${x} ${y+2}v12`,p.mo,2))+gClip(u,frame,inner)+S(frame,'#6a3e26',10)+P(rough([[50,412],[340,410],[340,430],[50,432]],1.5,9),'#6a3e26')
 return gSvg('tall',u,s,'',.26)}
const PT=[['am','Morning, 5 am to 10 am: cool first light, dew on the ground, the procession setting out'],['mid','Midday, 10 am to 4 pm: hard sun, short shadows, colours at full strength'],['eve','Evening, 4 pm to 9 pm: golden hour, the lamp tower being lit'],['night','Night, 9 pm to 5 am: torches and the lit lamp tower, gold glowing in firelight, stars']]
document.title='Kerala: temple procession'
document.body.innerHTML=`<header><a href="index.html">all visions</a><h1>Kerala: temple procession, four times of day</h1><p>Three caparisoned elephants in a row, chenda drummers at their feet, the gate and lamp tower on the left, the snack stall at the far left. Moving parts: the umbrellas twirl and the white whisks wave on every elephant; flames flicker at night.</p><label><input type="checkbox" id="t" checked> Show table stand-in (opponent chips, two piles, action pill, hand)</label></header><main>`+
 PT.map(([t,h],i)=>{const {art,life}=procScene(t);return `<section><h2>${h}</h2><div class="wide">${gSvg('wide','pq'+i,art,life,.26)}</div><div class="tall">${procTallT('pr'+i,art,PRT[t])}</div></section>`}).join('')+`</main>`
document.getElementById('t').onchange=e=>document.body.classList.toggle('hide-standin',!e.target.checked)
