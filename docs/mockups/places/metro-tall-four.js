// The metro's four bands drawn tall for the phone (8 Dec 2026, A35 D138-D144). Same parts as the wide
// scenes (p5.js, p5b.js): the skyline, the viaduct deck and pillars, the hedge and road, the purple
// train, laid out again for 390 x 844 with the train in the free strip under the piles (D139).
// Loaded after p5.js, p5b.js and coffee-tall-options.js (tallSvg, toScene).

const METRO_BASE = toScene(470)
const TRAIN_SCALE = 0.8
const TRAIN_X = -40
const TALL_SUN = {
  am: { x: 290, y: 330, r: 50 },
  mid: { x: 320, y: 90, r: 44 },
  eve: { x: 100, y: 440, r: 80 },
}

function metroTall(p) {
  const n = p.t === 'night'
  const u = 'mt' + p.t
  const b = METRO_BASE
  const sun = TALL_SUN[p.t]
  let s = `<rect width="390" height="844" fill="${p.sky}"/>` + gBand([[-20, 260], [410, 250], [410, b], [-20, b]], p.sky2, 2, 8)
  s += n
    ? stars(50, 0, 0, 390, 330, 8, '#fff3d8', 2)
    : P(blob(sun.x, sun.y, sun.r * 2.2, sun.r * 2.2, 3, 3, 18), p.halo, 'opacity=".5"') + P(blob(sun.x, sun.y, sun.r, sun.r, 0.8, 4, 20), p.sun)
  // the skyline, taller than the wide one, standing behind the deck
  s += `<g transform="translate(-520,0) scale(1.3)">${mtCity(p, n, (b + 24) / 1.3, 11)}</g>`
  s += `<rect y="${b}" width="390" height="22" fill="${p.track}"/>` + S(`M0 ${b - 4}H390`, p.stripe, 3, 'opacity=".7"')
  for (let x = 60; x < 420; x += 130)
    s += P(rough([[x - 16, b + 22], [x + 16, b + 22], [x + 12, 844], [x - 12, 844]], 1.5, x), p.pillar) + P(rough([[x - 34, b + 22], [x + 34, b + 22], [x + 18, b + 62], [x - 18, b + 62]], 1.5, x + 1), p.pillar)
  const rb = rng(31)
  for (let x = -30; x < 430; x += 36) {
    const rr = 40 + rb() * 22
    s += P(blob(x, 660 + rb() * 14, rr, rr * 0.8, 3, x + 40, 14), p.b1)
  }
  for (let x = -20; x < 430; x += 34) {
    const rr = 36 + rb() * 20
    s += P(blob(x, 700 + rb() * 12, rr, rr * 0.7, 2, x + 49, 12), p.b2)
  }
  for (let k = 0; k < 12; k++) s += `<circle cx="${f(rb() * 390)}" cy="${f(640 + rb() * 60)}" r="${f(2.5 + rb() * 3)}" fill="${k % 2 ? p.f1 : p.f2}" opacity="${n ? 0.6 : 0.85}"/>`
  s += `<rect y="770" width="390" height="74" fill="${p.road}"/>` + S('M0 800H390', n ? '#6a5a8a' : '#d8d0c0', 4, 'stroke-dasharray="40 30"')
  if (p.t === 'mid') s += `<rect y="${b + 22}" width="390" height="22" fill="#2a2440" opacity=".2"/>`
  if (p.lit)
    s += Array.from({ length: 8 }, (_, i) => `<circle class="${i % 3 ? '' : 'tw'}" cx="${24 + i * 50}" cy="${b - 2}" r="3.4" fill="#ffd36b"/>`).join('') +
      Array.from({ length: 4 }, (_, i) => `<rect x="${30 + i * 95}" y="785" width="18" height="4" fill="${i % 2 ? '#ff6a6a' : '#ffe9a0'}" opacity=".9"/>`).join('')
  const train = `<g class="glide3"><g transform="translate(0,${b - 4 - 64 * TRAIN_SCALE}) scale(${TRAIN_SCALE})">${mtTrain(p, n, TRAIN_X, 0)}</g></g>`
  const life = train + (n ? '' : cloud(110, 120, 0.5, p.cloud, 3, 60, 0.85) + cloud(300, 200, 0.4, p.cloud, 6, 50, 0.8))
  return tallSvg(u, { art: s, life })
}

const trainCss = document.createElement('style')
// The train starts where it is drawn, glides off to the right, and returns from the left unseen.
trainCss.textContent = '.glide3{animation:glide3 36s linear infinite}@keyframes glide3{0%{transform:translateX(0)}50%{transform:translateX(520px)}50.1%{transform:translateX(-520px)}100%{transform:translateX(0)}}'
document.head.appendChild(trainCss)
const metroTallScene = (id, band) => metroTall({ morning: MTD, day: MTM, evening: MTE, night: MTN }[band])
