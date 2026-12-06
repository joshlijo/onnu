// The bar, 4 pm to 9 pm, at eye level: three cameras and two table shapes for Joshua to pick (A34). Needs bar-eye-parts.js.
function eyeScene(u,key,o){const c=EYES[key],pr=eyeCam(c),far=pr(0,.4,0)
 let s=eyeRoom(pr,1000,{H:c.H,bartenders:true})+atBar(pr,1200,[-3.9,-3.2,-2.1,-.9,.4,1.3,2.6,3.4,4.1])
 s+=chandelier(...(p=>[f(p[0]),f(p[1])])(pr(1.7,4.6,1.9)),f(ppm(pr,1.7,4.6)*.0062),1010)
 // The middle of the room: full tables at three depths.
 s+=[[-3.4,6.2,4],[-1,6.4,3],[2.2,6,4],[4,6.6,3]].map(([X,Y,n],i)=>eyeTable(pr,X,Y,1300+i*17,n)).join('')
 s+=[[-2.6,4.2,4],[2.8,4,4],[.4,4.6,2]].map(([X,Y,n],i)=>eyeTable(pr,X,Y,1400+i*17,n)).join('')
 s+=waiter(pr(0,2.9,FLOOR)[1],ppm(pr,0,2.9)*.0128,1020)
 s+=o.near(pr)
 // The empty chair across, its back rising above the far edge.
 const ch=pr(0,.4+.32,SEAT);s+=emptyChair(f(ch[0]),f(ch[1]),f(ppm(pr,0,.72)*.0094),1030)
 s+=eyeMarble(pr,u.length*7+3,o.square?.4:.8)+halo(800,far[1]+40,700,140,BAR.glow,.3)+halo(800,1000,1100,220,'#2a1420',.4)+eyeTableTop(pr,61,c.food)
 return gSvg('wide',u,s,'')}
// The waiter walks at a fixed depth; his class moves him across, so his x here is only the start.
const NEAR={
 A:pr=>sitter(pr,-2.15,2.4,{shirt:'#e8c46a',seed:1509,left:false})+neighbour(pr,-1.55,1.7,{shirt:'#c0392b',raise:true,left:false},1501)+neighbour(pr,1.6,1.6,{shirt:'#2f8a5a',back:true,left:true},1505),
 B:pr=>neighbour(pr,-1.5,1.8,{shirt:'#c0392b',raise:true,left:false},1501)+neighbour(pr,1.55,1.7,{shirt:'#2f8a5a',back:true,left:true},1505),
 C:pr=>sitter(pr,-1.95,2,{shirt:'#e8c46a',seed:1509,left:false})+sitter(pr,2,1.95,{shirt:'#5a8ab0',seed:1511,long:true,left:true})+neighbour(pr,-1.3,1.35,{shirt:'#c0392b',raise:true,left:false},1501)+neighbour(pr,1.35,1.25,{shirt:'#2f8a5a',back:true,left:true},1505)}
const EYE_OPTS=[['A. Eye level, 12° down (recommended)','A',"Horizon a little above the middle. The neighbours at the next tables sit with their heads on our eye line, a raised mug on the left; the room's tables fill the middle; the table is a strip along the bottom with the tower, mugs, chicken 65 and masala papad."],
 ['B. A touch higher, 15° down','B','The same room from a slightly taller seat: more of the table and the food, the neighbours a little lower in the frame, the horizon higher.'],
 ['C. Lowest, 10° down, neighbours closest','C','The horizon at the middle and the table at its thinnest; the next tables pulled in so the neighbours crowd the edges, as on a packed night.']]
EYE_OPTS.push(['D. Camera A with the square table (for the table-shape question)','A','The same as A, but our table is the approved 0.8 m square instead of the 1.6 m strip: a smaller shape in the middle, floor showing on both sides.',true])
renderOptions('Bangalore: the bar at eye level, 4 to 9 pm','Three cameras for the bar evening, seated at our table with the people around us at our height. Same room, same food and drinks, same waiter crossing with a tray. Pick one, and a table shape (A against D); it replaces bar-evening.html as the approved picture (A34), then the other three bands follow it.',
 EYE_OPTS.map(([label,key,desc,square],i)=>{const w=eyeScene('be'+i,key,{near:NEAR[key],square});return {label,desc,wide:w,tall:seatTall('bet'+i,w,'#3a2030','#4e3448',560,560,.42)}}))
