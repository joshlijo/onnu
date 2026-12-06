// The bar brought down to the floor (Task 9, before A34): Joshua liked L2-c2 but it "feels like levitating".
// Why: seated heads around us sat well below our eye line, so we looked down on them. Here the room keeps its
// own eye-level camera and every seated head (room tables, flank tables, the backs at the edges) sits on our
// eye line H, as it does when you are seated too; our table keeps a steeper camera so the food stays readable.
// Loaded after bar-lower.js (lowCam, placeFig, ceiling pieces) and its sources.
const GROUND_TABLES={L2:['table at 28°',lowCam(28,.76)],L3:['table at 22°',lowCam(22,.64)],L4:['table at 16°',lowCam(16,.52)]}
const GROUND_EYES={H300:300,H350:350,H400:400}
const FL_K=1.1,EDGE_K=1.5,HEAD=188
// Seat y for a figure whose head centre should sit on the eye line.
const onEye=(H,k)=>H+HEAD*k
const groundFlanks=H=>[
 {kind:'side',x:30,y:onEye(H,FL_K),k:FL_K,o:{skin:BAR.skins[0],shirt:'#e8c46a',trousers:'#2e2a34',hair:'short'},drink:['beer',84],table:[40,268]},
 {kind:'side',x:30+303*FL_K,y:onEye(H,FL_K),k:FL_K,flip:true,o:{skin:BAR.skins[3],shirt:'#b8466a',trousers:'#4e4a5c',hair:'long',woman:true,sleeve:'short'},drink:['beer',84]},
 {kind:'threeQ',x:1600-300*FL_K-20,y:onEye(H,FL_K),k:FL_K,o:{skin:BAR.skins[1],shirt:'#2f8a5a',trousers:'#3a3a46',hair:'long',woman:true},drink:['soda',100],table:[62,232]},
 {kind:'side',x:1600-300*FL_K-20+294*FL_K,y:onEye(H,FL_K),k:FL_K,flip:true,o:{skin:BAR.skins[4],shirt:'#d87a4a',trousers:'#2e2a34',hair:'short'},drink:['beer',84]}]
const groundEdges=H=>[{kind:'back',x:20,y:onEye(H,EDGE_K),k:EDGE_K,o:{skin:BAR.skins[0],shirt:'#c0392b',trousers:'#2e2a34',hair:'short'}},{kind:'back',x:1585,y:onEye(H,EDGE_K)+8,k:EDGE_K,o:{skin:BAR.skins[4],shirt:'#2f8a5a',trousers:'#2e2a34',hair:'bun'}}]
function groundScene(u,tk,hk){const pr=camera(GROUND_TABLES[tk][1]),far=pr(0,.4,0)[1],H=GROUND_EYES[hk],pb=eyeCam({...EYES.A,H,ty:2.6}),ch=pb(1.7,4.6,1.9)
 let s=eyeRoom(pb,1000,{H,bartenders:true})+atBar(pb,1200,CROWD.eve.bar)+chandelier(f(ch[0]),f(ch[1]),f(ppm(pb,1.7,4.6)*.0062),1010)+roomTables(pb,'eve')+waiter(pb(0,2.9,FLOOR)[1],ppm(pb,0,2.9)*.0128,1020)
 s+=groundFlanks(H).map((c,i)=>placeFig(c,'faces',3000+i*41)).join('')+emptyChair(800,far+10,3.2,1030)+groundEdges(H).map((c,i)=>placeFig(c,'faces',3400+i*41)).join('')
 s+=marble3(pr,u.length*7+3)+halo(800,far+60,700,160,BAR.glow,.32)+halo(300,780,360,220,'#5a4a8a',.16)+halo(800,1000,1100,260,'#2a1420',.45)+fillTable(pr,61,'c65',true)
 // A faint line at the eye line, only on this page, so the heads-on-the-line idea can be checked.
 s+=`<path class="eyeline" d="M0 ${H}H1600" stroke="#7fd4ff" stroke-width="2" stroke-dasharray="8 10" opacity=".7"/>`
 return gSvg('wide',u,s,'')}
// The grid page; bar-ground-four.html sets GROUND_FOUR and only borrows the pieces above.
if(!window.GROUND_FOUR){delete document.body.innerHTML
document.title='Bangalore: the bar, seated on the floor'
document.body.innerHTML=`<header><a href="index.html">all places</a><h1>The bar, 4 pm to 9 pm: seated on the floor</h1>
<p>From L2-c2. Every seated head (the room's tables, the flank tables, the two backs at the edges) now sits on our eye line, the dashed blue line, as when we are seated too. The table keeps a steeper camera so the beer, chicken and papad stay readable. Rows: how steep the table is. Columns: how high the eye line sits in the frame.</p>
<label><input type="checkbox" id="t" checked> Show table stand-in</label> <label><input type="checkbox" id="e" checked> Show the eye line</label></header><main class="grid">`+
 Object.entries(GROUND_TABLES).map(([t,[tl]])=>`<section><h2>${t}: ${tl}</h2><div class="cells3">`+Object.entries(GROUND_EYES).map(([h,y])=>`<figure><figcaption><b>${t}-${h}</b> eye line at y ${y} of 900</figcaption><div class="wide">${groundScene('gr'+t+h,t,h)}</div></figure>`).join('')+'</div></section>').join('')+'</main>'
document.getElementById('t').onchange=e=>document.body.classList.toggle('hide-standin',!e.target.checked)
document.getElementById('e').onchange=e=>document.body.classList.toggle('hide-eye',!e.target.checked)
const groundCss=document.createElement('style');groundCss.textContent='main.grid{display:block}.cells3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}figcaption{font-size:13px;color:#e8c27a;margin:4px 0}figure{margin:0}.hide-eye .eyeline{display:none}'
document.head.appendChild(groundCss)}
