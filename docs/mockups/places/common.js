const f = n => Math.round(n * 10) / 10
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function smooth(pts,closed){const n=pts.length;let d=`M${f(pts[0][0])} ${f(pts[0][1])}`;const g=i=>closed?pts[(i+n)%n]:pts[Math.max(0,Math.min(n-1,i))];const last=closed?n:n-1;
 for(let i=0;i<last;i++){const p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);
  d+=`C${f(p1[0]+(p2[0]-p0[0])/6)} ${f(p1[1]+(p2[1]-p0[1])/6)} ${f(p2[0]-(p3[0]-p1[0])/6)} ${f(p2[1]-(p3[1]-p1[1])/6)} ${f(p2[0])} ${f(p2[1])}`}
 return d+(closed?'Z':'')}
function wob(pts,j,seed,closed=true){const r=rng(seed);return smooth(pts.map(p=>[p[0]+(r()-.5)*2*j,p[1]+(r()-.5)*2*j]),closed)}
function rough(pts,j,seed,closed=true,step=40){const r=rng(seed),out=[],n=pts.length,m=closed?n:n-1
 for(let i=0;i<m;i++){const a=pts[i],b=pts[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.round(L/step))
  for(let s=0;s<k;s++){const t=s/k;out.push([a[0]+(b[0]-a[0])*t+(r()-.5)*2*j,a[1]+(b[1]-a[1])*t+(r()-.5)*2*j])}}
 if(!closed)out.push(pts[n-1]);return 'M'+out.map(p=>f(p[0])+' '+f(p[1])).join('L')+(closed?'Z':'')}
function blob(cx,cy,rx,ry,j,seed,n=14){const p=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;p.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry])}return wob(p,j,seed)}
function marks(x,y,w,h,n,seed,len,ang=0,jit=.3){const r=rng(seed);let d='';for(let i=0;i<n;i++){const px=x+r()*w,py=y+r()*h,l=len*(.5+r()),a=ang+(r()-.5)*jit;d+=`M${f(px)} ${f(py)}l${f(Math.cos(a)*l)} ${f(Math.sin(a)*l)}`}return d}
function P(d,fill,extra=''){return `<path d="${d}" fill="${fill}" ${extra}/>`}
function S(d,stroke,w,extra=''){return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`}
function cloud(x,y,s,fill,seed,dur=50,op=.95){return `<g class="drift" style="animation-duration:${dur}s;animation-delay:-${seed*3}s" opacity="${op}">${P(blob(x,y,60*s,24*s,3,seed),fill)}${P(blob(x-40*s,y+6*s,40*s,19*s,3,seed+1),fill)}${P(blob(x+44*s,y+7*s,44*s,19*s,3,seed+2),fill)}</g>`}
function star4(x,y,r){return `M${x} ${y-r}L${x+r*.28} ${y-r*.28}L${x+r} ${y}L${x+r*.28} ${y+r*.28}L${x} ${y+r}L${x-r*.28} ${y+r*.28}L${x-r} ${y}L${x-r*.28} ${y-r*.28}Z`}
function stars(n,x,y,w,h,seed,fill,rmax=3.2){const r=rng(seed);let s='';for(let i=0;i<n;i++){const px=x+r()*w,py=y+r()*h,rr=1+r()*rmax;s+=`<circle class="${i%3?'':'tw'}" style="animation-delay:-${(r()*3).toFixed(1)}s" cx="${f(px)}" cy="${f(py)}" r="${f(rr)}" fill="${fill}"/>`}return s}
function scallop(cx,cy,r,n,amp){const p=[];for(let i=0;i<n*2;i++){const a=i/(n*2)*Math.PI*2,rr=r+(i%2?amp:-amp);p.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr])}return p}
const CARDS=['#f19a8d','#f6d57a','#8fcf9a','#8cb8ee','#f19a8d','#f6d57a','#8fcf9a']
function standin(kind){
 if(kind==='wide'){let h='';for(let i=-3;i<=3;i++)h+=`<rect x="745" y="735" width="110" height="160" rx="12" fill="${CARDS[i+3]}" stroke="#3a2b1f" stroke-opacity=".6" stroke-width="3" transform="rotate(${i*7} 800 1060)"/>`
  return `<g class="standin"><rect x="520" y="0" width="560" height="900" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-dasharray="10 10"/>`+
  [590,735,880].map(x=>`<rect x="${x}" y="30" width="130" height="54" rx="27" fill="#fffdf6" fill-opacity=".92" stroke="#3a2b1f" stroke-opacity=".5" stroke-width="3"/>`).join('')+
  `<rect x="690" y="300" width="110" height="156" rx="12" fill="#f6e9cf" stroke="#3a2b1f" stroke-opacity=".6" stroke-width="3"/><rect x="810" y="300" width="110" height="156" rx="12" fill="#f19a8d" stroke="#3a2b1f" stroke-opacity=".6" stroke-width="3"/><rect x="700" y="590" width="200" height="48" rx="24" fill="#fffdf6" fill-opacity=".92" stroke="#3a2b1f" stroke-opacity=".5" stroke-width="3"/>${h}</g>`}
 let h='';for(let i=-3;i<=3;i++)h+=`<rect x="160" y="690" width="70" height="104" rx="9" fill="${CARDS[i+3]}" stroke="#3a2b1f" stroke-opacity=".6" stroke-width="2" transform="rotate(${i*8} 195 960)"/>`
 return `<g class="standin">`+[14,141,268].map(x=>`<rect x="${x}" y="18" width="108" height="44" rx="22" fill="#fffdf6" fill-opacity=".92" stroke="#3a2b1f" stroke-opacity=".5" stroke-width="2"/>`).join('')+
  `<rect x="90" y="330" width="96" height="134" rx="10" fill="#f6e9cf" stroke="#3a2b1f" stroke-opacity=".6" stroke-width="2"/><rect x="204" y="330" width="96" height="134" rx="10" fill="#f19a8d" stroke="#3a2b1f" stroke-opacity=".6" stroke-width="2"/><rect x="105" y="545" width="180" height="40" rx="20" fill="#fffdf6" fill-opacity=".92" stroke="#3a2b1f" stroke-opacity=".5" stroke-width="2"/>${h}</g>`}
function grainDef(u,k=3,c=1.3,freq=.9,rgb='.1 .07 .05'){const[r,g,b]=rgb.split(' ');return `<filter id="${u}g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="7"/><feColorMatrix type="matrix" values="0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} ${k} 0 0 0 ${-c}"/></filter>`}
function edgeDef(u,scale=6,freq=.03){return `<filter id="${u}e"><feTurbulence type="turbulence" baseFrequency="${freq}" numOctaves="2" seed="2" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/></filter>`}
function svg(kind,u,defs,art,life,over=''){const[w,h]=kind==='wide'?[1600,900]:[390,844];
 return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs><g filter="url(#${u}e)">${art}</g>${life}${over}${standin(kind)}</svg>`}
function renderPage(v){document.title=v.name
 document.body.innerHTML=`<header><a href="index.html">all visions</a><h1>${v.name}</h1><p>${v.desc}</p><label><input type="checkbox" id="t" checked> Show table stand-in (opponent chips, two piles, action pill, hand)</label></header><main>
 <section><h2>Morning, 5 am to 10 am</h2><div class="wide">${v.wideDay}</div><div class="tall">${v.tallDay}</div></section>
 <section><h2>Night, 9 pm to 5 am</h2><div class="wide">${v.wideNight}</div><div class="tall">${v.tallNight}</div></section></main>`
 document.getElementById('t').onchange=e=>document.body.classList.toggle('hide-standin',!e.target.checked)}
const css=document.createElement('style');css.textContent=`
body{margin:0;background:#1d1b19;color:#eee;font:15px/1.5 system-ui,sans-serif}header{padding:16px 24px}header a{color:#9cf;float:right}h1{margin:0 0 4px;font-size:22px}p{max-width:780px;margin:4px 0 10px;color:#cbc}
main{display:grid;grid-template-columns:1fr 1fr;gap:20px;padding:0 24px 40px}h2{font-size:15px;color:#e8c27a}.wide svg{width:100%;display:block;aspect-ratio:16/9;border-radius:6px}.tall{margin-top:14px}.tall svg{width:240px;aspect-ratio:390/844;border-radius:10px;display:block}
.hide-standin .standin{display:none}.drift{animation:drift 40s ease-in-out infinite alternate}@keyframes drift{to{transform:translateX(110px)}}
.sway{transform-box:fill-box;transform-origin:50% 0;animation:sway 4s ease-in-out infinite alternate}@keyframes sway{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}
.steam{animation:steam 5s ease-in-out infinite alternate}@keyframes steam{from{transform:translateY(0);opacity:.85}to{transform:translateY(-14px);opacity:.45}}
.tw{animation:tw 3s ease-in-out infinite alternate}@keyframes tw{to{opacity:.2}}.blink{animation:tw 1.1s steps(2) infinite}
.beam{transform-box:fill-box;transform-origin:50% 100%;animation:sweep 9s ease-in-out infinite alternate}@keyframes sweep{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}@media(max-width:1000px){main{grid-template-columns:1fr}}`;document.head.appendChild(css)
function aArch(x,y,w,h,j){return rough([[x,y+h],[x,y+w/2],[x+w*.07,y+w*.17],[x+w*.25,y+w*.03],[x+w/2,y],[x+w*.75,y+w*.03],[x+w*.93,y+w*.17],[x+w,y+w/2],[x+w,y+h]],j,80,true,25)}
