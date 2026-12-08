// The Big Temple's four bands drawn tall for the phone (8 Dec 2026, A35 D138-D144). Same parts as the
// wide scenes (p3.js, p3b.js): the thirteen-tier tower, the gopuram, the long wall with its arcade and
// the walking pilgrims, laid out again for 390 x 844. The hero (the wall, the arcade and the pilgrims
// walking) sits in the free strip under the piles (D139); the tower rises behind the piles and the
// opponent, its crown clear in the gap above the piles. No pigeons, no flag (A32).
// Loaded after p3.js, p3b.js and coffee-tall-options.js (tallSvg, toScene).

const TEMPLE_BASE = toScene(470)
const TEMPLE_TOWER_X = 262
const TEMPLE_WALL_H = 56
const TEMPLE_SUN = {
  am: { x: 74, y: 330, r: 40 },
  mid: { x: 70, y: 96, r: 36 },
  eve: { x: 84, y: 372, r: 58 },
}

function templeArcade(p, n, b) {
  let s = ''
  for (let x = 6; x < 400; x += 38)
    s += P(rough([[x, b + 46], [x, b + 22], [x + 7, b + 12], [x + 15, b + 22], [x + 15, b + 46]], 0.5, x), n ? '#ffcf6b' : p.dark, `opacity="${n ? 0.34 : 0.42}"`)
  return s
}

function templeTall(p) {
  const n = p.t === 'night'
  const u = 'tt' + p.t
  const b = TEMPLE_BASE
  const sun = TEMPLE_SUN[p.t]
  let s = `<rect width="390" height="844" fill="${p.sky}"/>` + gBand([[-20, 150], [410, 140], [410, b], [-20, b]], p.sky2, 2, 8)
  s += n
    ? stars(60, 0, 0, 390, 300, 8, '#fff3d8', 2) + P(blob(60, 120, 22, 22, 0.8, 3, 18), '#f3e6c4') + P(blob(68, 114, 20, 20, 0.8, 4, 18), p.sky) + P(blob(60, 120, 50, 50, 3, 5, 18), '#f3e6c4', 'opacity=".07"')
    : P(blob(sun.x, sun.y, sun.r * 2.3, sun.r * 2.3, 3, 3, 18), p.halo, 'opacity=".5"') + P(blob(sun.x, sun.y, sun.r, sun.r, 0.8, 4, 20), p.sun)
  // the tower, taller than wide-scaled, standing behind the wall
  s += n ? P(`M${TEMPLE_TOWER_X - 40} ${b - 40}L${TEMPLE_TOWER_X - 150} ${b + 60}h60zM${TEMPLE_TOWER_X + 40} ${b - 40}L${TEMPLE_TOWER_X + 150} ${b + 60}h-60z`, '#ffe3a0', 'opacity=".08"') : ''
  s += tmTower(TEMPLE_TOWER_X, b - 52, 170, 56, 330, p, n, 10)
  // the small gopuram on the left, wide coordinates scaled down
  s += `<g transform="translate(${f(60 - 330 * 0.4)},${f(b - 52 - 700 * 0.4)}) scale(0.4)">${tmGopuram(p, p.lit)}</g>`
  // the long wall and its arcade
  s += P(rough([[-10, b - 52], [400, b - 56], [400, b + TEMPLE_WALL_H], [-10, b + TEMPLE_WALL_H]], 2, 40), p.wall) + templeArcade(p, p.lit, b - 40)
  // courtyard
  s += `<rect y="${b + TEMPLE_WALL_H}" width="390" height="${844 - b - TEMPLE_WALL_H}" fill="${p.ground}"/>` + S(marks(0, b + 70, 390, 250, 24, 4, 70, 0, 0.02), n ? '#3a3048' : '#c9a96f', 3, 'opacity=".6"')
  for (let k = 0; k < 6; k++) s += S(`M0 ${b + 90 + k * 46}H390`, n ? '#3a3048' : '#c9a96f', 2, 'opacity=".35"')
  if (p.t === 'mid') s += P(blob(TEMPLE_TOWER_X, b + 6, 150, 8, 2, 40), '#6a4a2a', 'opacity=".4"')
  if (p.lamps)
    s += `<g fill="#ffcf6b">` + Array.from({ length: 16 }, (_, i) => `<circle class="${i % 3 ? '' : 'tw'}" style="animation-delay:-${(i * 0.37) % 3}s" cx="${12 + i * 24}" cy="${b + 66 + (i % 2) * 6}" r="3.4"/>`).join('') + '</g>'
  const SK = '#6b4a2e'
  const walkers =
    stroll(60, b + 36, 0.62, 1, 60, -60, 450, walker('#f4efe6', '#f4efe6', SK, false, 1)) +
    stroll(150, b + 44, 0.64, 1, 66, -60, 450, walker('#c0392b', '#e8a33a', SK, true, 2)) +
    stroll(300, b + 52, 0.7, -1, 70, -60, 450, walker('#2e6fa3', '#f4efe6', SK, false, 3)) +
    stroll(380, b + 40, 0.62, -1, 58, -60, 450, walker('#7a3b95', '#e85a9a', SK, true, 4))
  const life = walkers + (n ? `<g class="shoot">${S('M320 70l30 -16', '#fff', 2)}</g>` : cloud(90, 200, 0.5, p.cloud, 3, 60, 0.85) + cloud(110, 270, 0.4, p.cloud, 6, 50, 0.8))
  return tallSvg(u, { art: s, life })
}

const templeTallScene = (id, band) => templeTall({ morning: TMD, day: TMM, evening: TME, night: TMN }[band])
