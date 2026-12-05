// The bar, 4 pm to 9 pm, polished: view A, chicken 65 and masala papad, the packed room, the fuller table.
document.title='Bangalore: the bar, 4 to 9 pm'
const EVE=fillScene('be1','c65',true,true)
document.body.innerHTML=`<header><a href="index.html">all visions</a><h1>Bangalore: the bar, 4 pm to 9 pm (view A, polished)</h1><p>Our marble table, the empty chair across, the packed room; the waiter crosses with a tray. Chicken 65 and masala papad, the beer tower, our two mugs touching, the water jug, the bill folder.</p><label><input type="checkbox" id="t" checked> Show table stand-in (opponent chips, two piles, action pill, hand)</label></header><main class="opts">
<section><div class="row"><div class="wide">${EVE}</div><div class="tall">${seatTall('bet',EVE,'#3a2030','#4e3448',370,500,.4)}</div></div></section>
<section><h2>The two plates up close</h2><div class="dishes"><div class="close">${closeUp('bc1',pr=>chicken65(pr,0,0,850))}</div><div class="close">${closeUp('bc2',pr=>papad3(pr,0,0,990))}</div></div></section></main>`
document.getElementById('t').onchange=e=>document.body.classList.toggle('hide-standin',!e.target.checked)
