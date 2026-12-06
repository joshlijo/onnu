// Page: every combination of camera x room x people for the lowered evening bar, a picker with one big
// picture at the top and the full numbered grid below (drawn as it scrolls into view).
delete document.body.innerHTML
const LOW_SEL={cam:'L2',room:'a',people:'2'}
const lowCode=(c,r,p)=>`${c}-${r}${p}`
const btnRow=(key,opts)=>`<div class="pick"><b>${{cam:'Camera',room:'Room',people:'People'}[key]}</b>`+Object.entries(opts).map(([k,v])=>`<button data-k="${key}" data-v="${k}">${k}: ${Array.isArray(v)?v[0]:v}</button>`).join('')+'</div>'
document.title='Bangalore: the bar brought down, every combination'
document.body.innerHTML=`<header><a href="index.html">all places</a><h1>The bar, 4 pm to 9 pm, brought down: every combination</h1>
<p>Today's evening scene (your screenshot) with the camera lowered. Each picture has a code: camera, room letter, people number, e.g. <b>L2-a2</b>. Pick with the buttons for one big picture, or scroll the full grid. The table, food, beer tower and jug are the same in all of them.</p>
<div class="ref"><div><h3>Reference: today, as live (T-a1)</h3><div class="wide">${lowScene('lref','T','a','1')}</div></div><div><h3>Reference: eye level, as drawn before (bar-eye-four, evening)</h3><div class="wide">${eyeBandScene('eref','eve')}</div></div></div>
${btnRow('cam',LOW_CAMS)}${btnRow('room',LOW_ROOMS)}${btnRow('people',LOW_PEOPLE)}<h2 id="bigcode"></h2><div class="wide big" id="big"></div></header>
<main class="grid">`+Object.entries(LOW_CAMS).map(([c,[label]])=>`<section><h2>${c}: ${label}</h2><div class="cells">`+Object.keys(LOW_ROOMS).flatMap(r=>Object.keys(LOW_PEOPLE).map(p=>`<figure><figcaption><b>${lowCode(c,r,p)}</b> ${LOW_ROOMS[r]}; ${LOW_PEOPLE[p]}</figcaption><div class="wide lazy" data-c="${c}" data-r="${r}" data-p="${p}"></div></figure>`)).join('')+'</div></section>').join('')+'</main>'
function showBig(){const {cam,room,people}=LOW_SEL;document.getElementById('bigcode').textContent=`${lowCode(cam,room,people)}: ${LOW_CAMS[cam][0]}; ${LOW_ROOMS[room]}; ${LOW_PEOPLE[people]}`
 document.getElementById('big').innerHTML=lowScene('lbig',cam,room,people)
 document.querySelectorAll('.pick button').forEach(b=>b.classList.toggle('on',LOW_SEL[b.dataset.k]===b.dataset.v))}
document.querySelectorAll('.pick button').forEach(b=>b.onclick=()=>{LOW_SEL[b.dataset.k]=b.dataset.v;showBig()})
showBig()
const lazyDraw=el=>{const {c,r,p}=el.dataset;el.innerHTML=lowScene('lw'+c+r+p,c,r,p);el.classList.remove('lazy')}
if(new URLSearchParams(location.search).has('all'))document.querySelectorAll('.lazy').forEach(lazyDraw)
else{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);lazyDraw(e.target)}}),{rootMargin:'600px'});document.querySelectorAll('.lazy').forEach(el=>io.observe(el))}
const lcss=document.createElement('style');lcss.textContent='.ref{display:grid;grid-template-columns:1fr 1fr;gap:16px}.ref h3,figcaption{font-size:13px;color:#e8c27a;margin:4px 0}.pick{margin:8px 0}.pick b{display:inline-block;width:70px}.pick button{margin:2px 4px 2px 0;background:#2c2724;color:#eee;border:1px solid #555;border-radius:14px;padding:4px 10px;cursor:pointer}.pick button.on{background:#e8c27a;color:#1d1b19;border-color:#e8c27a}.big svg{max-width:1200px}main.grid{display:block}.cells{display:grid;grid-template-columns:1fr 1fr;gap:14px}.lazy{aspect-ratio:16/9;background:#2c2724;border-radius:6px}figure{margin:0}'
document.head.appendChild(lcss)
