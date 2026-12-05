// Two steel tumblers in their davaras, side by side, davaras touching: one for each of you.
// Palettes tint the steel with the light of each scene.
const STEEL={
 fog:{lt:'#eef2f2',md:'#b9c4c6',dk:'#7d8a8e',hi:'#ffffff',warm:'#f6d8c8',coffee:'#6a3e22',froth:'#e2c49a'},
 sun:{lt:'#f6f6f2',md:'#c6c8c4',dk:'#868a88',hi:'#ffffff',warm:'#f6c8d4',coffee:'#6a3e22',froth:'#e9d0a4'},
 rain:{lt:'#d8d4e0',md:'#9a96a8',dk:'#5e5a6e',hi:'#ffe9c4',warm:'#f6c27a',coffee:'#4a2a16',froth:'#d4b086'},
 night:{lt:'#c4ccd6',md:'#7f8a98',dk:'#4a5262',hi:'#ffe3b0',warm:'#f0b866',coffee:'#3b2314',froth:'#c9a77a'}}
// One tumbler in its davara, origin at the davara's foot. The tumbler flares to a rolled rim; the davara is a deep bowl with a lip.
function steelCup(c,seed){let g=''
 g+=P(blob(0,-50,66,10,.8,seed,20),c.dk)
 g+=P(wob([[-32,-46],[-40,-118],[40,-118],[32,-46]],.8,seed+1),c.md)
 g+=P(wob([[-32,-46],[-40,-118],[-18,-118],[-14,-46]],.6,seed+2),c.lt)+P(wob([[-27,-54],[-32,-112],[-26,-112],[-22,-54]],.4,seed+3),c.hi,'opacity=".9"')
 g+=P(wob([[14,-46],[20,-118],[40,-118],[32,-46]],.6,seed+4),c.dk,'opacity=".7"')+P(wob([[23,-56],[28,-108],[32,-108],[27,-56]],.4,seed+5),c.warm,'opacity=".5"')
 g+=S('M-36 -100h72',c.dk,1.6,'opacity=".35"')
 g+=P(blob(0,-120,44,8,.4,seed+6,18),c.lt)+P(blob(0,-120,38,6,.3,seed+7,16),c.coffee)+P(blob(-3,-121,26,4,.3,seed+8,14),c.froth)
 g+=S('M-43 -119Q0 -110 43 -119',c.hi,3.4,'opacity=".75"')
 g+=P(wob([[-66,-50],[-58,-40],[-55,-8],[-48,0],[48,0],[55,-8],[58,-40],[66,-50],[38,-42],[0,-40],[-38,-42]],1,seed+9),c.md)
 g+=P(wob([[-62,-48],[-55,-38],[-51,-8],[-34,-4],[-40,-36],[-47,-45]],.6,seed+10),c.lt)+P(wob([[32,-43],[42,-34],[44,-4],[51,-6],[54,-36],[64,-48]],.6,seed+11),c.dk,'opacity=".8"')
 g+=S('M-66 -50Q0 -35 66 -50',c.hi,3.2,'opacity=".85"')+S('M-55 -18Q0 -11 55 -18',c.dk,1.6,'opacity=".35"')+S('M-48 0H48',c.dk,3,'opacity=".6"')
 return g}
// The pair: x is the left davara's centre, y the surface they stand on.
function steelPair(x,y,s,c){return `<g transform="translate(${x},${y}) scale(${s})">${P(blob(66,4,150,10,2,991),'#3a2a20','opacity=".25"')}${steelCup(c,700)}<g transform="translate(130,2)">${steelCup(c,720)}</g></g>`}
// Two thin curls of steam, one from each cup, leaning together and fading apart.
function pairSteam(x,y,s,col){return `<g transform="translate(${x},${y}) scale(${s})"><g class="steam">${S('M-4 -136C-22 -166 14 -190 -2 -222S20 -266 30 -296',col,8,'opacity=".75"')}</g><g class="steam" style="animation-delay:-2.5s">${S('M132 -134C150 -164 114 -188 128 -220S106 -262 98 -292',col,8,'opacity=".7"')}</g></g>`}
