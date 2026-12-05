// Options page: each option as one wide scene and its phone version, side by side, golden hour.
function renderOptions(title,desc,opts){document.title=title
 document.body.innerHTML=`<header><a href="index.html">all visions</a><h1>${title}</h1><p>${desc}</p><label><input type="checkbox" id="t" checked> Show table stand-in (opponent chips, two piles, action pill, hand)</label></header><main class="opts">`+
 opts.map((o,i)=>`<section><h2>${i+1}. ${o.label}</h2><p>${o.desc}</p><div class="row"><div class="wide">${o.wide}</div><div class="tall">${o.tall}</div></div></section>`).join('')+`</main>`
 document.getElementById('t').onchange=e=>document.body.classList.toggle('hide-standin',!e.target.checked)}
const ocss=document.createElement('style');ocss.textContent='main.opts{display:block}main.opts section{margin-bottom:34px}main.opts .row{display:flex;gap:20px;align-items:flex-start}main.opts .wide{flex:1}main.opts .tall{margin-top:0}main.opts .tall svg{width:220px}main.opts h2{font-size:17px;margin:0 0 2px}';document.head.appendChild(ocss)
// A phone stamp: a pattern field with a framed window onto part of the wide art.
function stampTall(u,bg,pattern,frame,frameCol,inner,life=''){const s=`<rect width="390" height="844" fill="${bg}"/>`+pattern+gClip(u,frame,inner)+S(frame,frameCol,10)
 return gSvg('tall',u,s,life,.26)}
function patternField(seed,draw,rows=14,cols=6){const r=rng(seed);let s='';for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){const x=24+col*66+(row%2?33:0)+(r()-.5)*8,y=24+row*60+(r()-.5)*8;s+=draw(x,y,row,col)}return s}
