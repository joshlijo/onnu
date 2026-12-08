// The Kerala procession's four bands drawn tall for the phone (8 Dec 2026, A35 D138-D144). Same parts as
// the wide scene (proc-parts.js, proc4.js): three caparisoned elephants in a row with their riders, the
// umbrellas that twirl and the whisks that wave, the chenda drummers, the gate and the lamp tower, the
// torches at night. Laid out again for 390 x 844: the three elephants walk in a row in the free strip
// under the piles (D139), small enough that their umbrellas stay clear of the piles, with the drummers
// in front, the gate and the lamp tower on the horizon behind them.
// Loaded after common.js, g.js, opt.js, proc-parts.js, proc4.js and coffee-tall-options.js (tallSvg, toScene).

const PROC_HORIZON = 458
const PROC_FEET = toScene(470) - 14
const PROC_SKY_SUN = {
  am: { x: 300, y: 340, r: 40 },
  mid: { x: 70, y: 96, r: 34 },
  eve: { x: 296, y: 372, r: 58 },
}
const PROC_ELEPHANTS = [
  { x: 118, dy: 0, s: 0.3, col: UMB[1], seed: 60 },
  { x: 205, dy: 4, s: 0.31, col: UMB[0], seed: 70 },
  { x: 292, dy: 8, s: 0.32, col: UMB[2], seed: 80 },
]

function procTallSky(t, p) {
  let s =
    `<rect width="390" height="844" fill="${PR.sky}"/>` +
    gBand([[-20, 120], [410, 110], [410, PROC_HORIZON], [-20, PROC_HORIZON]], PR.sky2, 2, 8) +
    gBand([[-20, 250], [410, 242], [410, PROC_HORIZON], [-20, PROC_HORIZON]], PR.sky3, 3, 6)
  if (t === 'night')
    s += stars(60, 0, 0, 390, 300, 8, '#fff3d8', 2) + P(blob(300, 100, 20, 20, 0.7, 3, 16), '#f3e6c4') + P(blob(308, 94, 18, 18, 0.7, 4, 16), PR.sky) + P(blob(300, 100, 48, 48, 3, 5, 16), '#f3e6c4', 'opacity=".07"')
  else {
    const { x, y, r } = PROC_SKY_SUN[t]
    s += P(blob(x, y, r * 2.1, r * 2.1, 3, 3, 18), PR.halo, 'opacity=".45"') + P(blob(x, y + 1, r, r, 0.8, 4, 20), PR.sun)
  }
  return s
}

function procTallFar() {
  const r = rng(21)
  let s = ''
  for (let x = -10; x < 410; x += 40 + r() * 30) s += gPalm(x, PROC_HORIZON + 14, 60 + r() * 50, (r() - 0.5) * 30, PR.far, PR.far, 21 + Math.floor(x), 0.3)
  for (let x = -10; x < 420; x += 30 + r() * 30) s += P(blob(x, PROC_HORIZON + 14 - r() * 8, 26 + r() * 20, 14 + r() * 7, 3, 921 + Math.floor(x), 12), PR.far2)
  return s + gBand([[-20, PROC_HORIZON + 14], [410, PROC_HORIZON + 12], [410, PROC_HORIZON + 40], [-20, PROC_HORIZON + 40]], PR.far2, 28, 3)
}

function procTallGround() {
  return (
    P(wob([[-20, PROC_HORIZON + 8], [200, PROC_HORIZON + 4], [410, PROC_HORIZON + 8], [410, 860], [-20, 860]], 3, 22), PR.ground) +
    gBand([[-20, 580], [410, 572], [410, 860], [-20, 860]], PR.ground2, 23, 5) +
    S(marks(0, PROC_HORIZON + 20, 390, 380, 40, 24, 40, 0, 0.04), PR.dust, 3, 'opacity=".5"')
  )
}

function procTallScene(t) {
  Object.assign(PR, PR_BASE, PRT[t])
  const p = PRT[t]
  const n = t === 'night'
  const lit = n || t === 'eve'
  let s = procTallSky(t, p) + procTallFar() + procTallGround()
  s += `<g transform="translate(58,${PROC_HORIZON + 12}) scale(0.3)">${keralaGate(0, 0, 1, 30, n)}</g>` + lampTower(350, PROC_HORIZON + 14, 0.5, lit, 40)
  s += gPalm(10, PROC_FEET - 4, 150, 24, PR.trunk, PR.leaf, 3, 0.45) + gPalm(384, PROC_FEET - 4, 130, -28, PR.trunk, PR.leaf, 4, 0.42)
  if (t === 'mid') PROC_ELEPHANTS.forEach((e) => (s += P(blob(e.x, PROC_FEET + e.dy + 3, 42, 5, 2, 41), '#7a4a30', 'opacity=".35"')))
  if (t === 'am') s += S(marks(0, 380, 390, 200, 5, 43, 300, 0.35, 0.02), '#fff4d8', 30, 'opacity=".07"')
  PROC_ELEPHANTS.forEach((e) => (s += eleFront(e.x, PROC_FEET + e.dy, e.s, e.col, e.seed)))
  for (let i = 0; i < 7; i++) s += drummer(48 + i * 49, PROC_FEET + 34 + (i % 2) * 4, 0.5, 90 + i, i % 2)
  if (n) s += torch(18, PROC_FEET + 44, 70) + torch(372, PROC_FEET + 44, 70) + torch(196, PROC_FEET + 46, 54)
  const life = n
    ? `<g class="shoot">${S('M320 80l30 -16', '#fff', 2)}</g>`
    : cloud(90, 120, 0.5, PR.cloud, 3, 60, 0.8) +
      cloud(250, 190, 0.45, PR.cloud, 6, 70, 0.7) +
      [[40, 230], [72, 244], [102, 226]].map(([x, y], i) => `<g class="drift" style="animation-duration:${30 + i * 3}s;animation-delay:-${i * 2}s">${S(`M${x} ${y}q5 -5 10 0q5 -5 10 0`, t === 'mid' ? '#3a3a40' : '#4a3048', 2)}</g>`).join('')
  Object.assign(PR, PR_BASE)
  return tallSvg('pt' + t, { art: s, life })
}

const procTallBand = (band) => procTallScene({ morning: 'am', day: 'mid', evening: 'eve', night: 'night' }[band])
