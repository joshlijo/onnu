// The tea hills' four bands drawn tall for the phone (8 Dec 2026, A35 D138-D144). Same parts as the wide
// scene (p2.js, p2b.js): five ridges, rows of tea, the hut, the pluckers in saris, the mist band and the
// sliding cloud shadows, laid out again for 390 x 844. The hero (the hut on its hill, the pluckers on the
// front slope, or the hilltops poking out of the mist sea at dawn) sits in the free strip under the piles,
// scene y 430-530 (D139). Loaded after p2.js, p2b.js and coffee-tall-options.js (tallSvg, toScene).

const TEA_BASES = [250, 310, 370, 430, 490]
const TEA_AMPS = [10, 14, 16, 20, 22]
const TEA_SUN = { am: { x: 290, y: 236, r: 34 }, mid: { x: 300, y: 84, r: 30 }, eve: { x: 292, y: 250, r: 54 } }
const TEA_SARIS = ['#c0392b', '#e8a33a', '#7a3b95', '#2e6fa3', '#d9534f', '#e85a9a']
const TEA_HUT = { x: 36, y: 512, s: 0.78 }

const teaRidgeY = (i, x) => TEA_BASES[i] + Math.sin(x / 90 + i * 1.7) * TEA_AMPS[i]

function teaRidge(i, p) {
  const pts = [[-30, 860]]
  for (let x = -30; x <= 420; x += 50) pts.push([x, teaRidgeY(i, x) + (rng(i * 9 + x + 99)() - 0.5) * 6])
  pts.push([420, 860])
  return P(smooth(pts, true), p.hills[i])
}

function teaTrees(i, p) {
  const r = rng(40 + i)
  let s = ''
  for (let x = 6; x < 400; x += 18 + r() * 22) {
    if (r() < 0.3) continue
    const k = 3 + r() * 3 + i * 0.9
    s += P(blob(x, teaRidgeY(i, x) - k * 0.5, k, k * 0.85, 0.6, x + i, 10), p.tree, `opacity="${0.3 + i * 0.1}"`)
  }
  return s
}

function teaRows(i, from, to, step, stroke, w, op) {
  const r = rng(i * 5 + 2)
  let s = ''
  for (let k = from; k <= to; k += step) {
    const pts = []
    for (let x = -20; x <= 420; x += 70) pts.push([x, teaRidgeY(i, x) + k + (r() - 0.5) * 4])
    s += S(smooth(pts, false), stroke, w, `opacity="${op}"`)
  }
  return s
}

function teaMist(by, i, p, deep) {
  const r = rng(300 + i)
  let g = P(wob([[-300, by + 44], [700, by + 40], [700, by + (deep ? 150 : 96)], [-300, by + (deep ? 156 : 100)]], 6, 310 + i), p.mist)
  for (let x = -300; x < 700; x += 44 + r() * 40)
    g += P(blob(x, by + 40 - r() * (deep ? 24 : 12), 36 + r() * 40, (deep ? 26 : 16) + r() * 14, 4, 320 + i * 50 + Math.floor(x), 12), p.mist)
  return `<g class="roll" style="animation-duration:${(deep ? 20 : 30) + i * 5}s;animation-delay:-${i * 6}s"><g opacity="${p.mistOp}">${g}</g></g>`
}

// The dawn sea of mist: it fills everything below the high ridges; a few hilltops, the hut hill among them, stand out of it.
function teaMistSea(p) {
  // three tinted layers so the sea has depth; its top edge sits just under the hut hill, the far ridges stay clear above it
  let s = P(wob([[-20, 446], [410, 440], [410, 860], [-20, 860]], 5, 330), p.mist, 'opacity=".95"')
  s += P(wob([[-20, 446], [410, 440], [410, 464], [-20, 470]], 3, 331), p.halo, 'opacity=".32"')
  const tops = [[40, 486, 74, 36], [196, 470, 52, 26], [330, 494, 66, 30]]
  tops.forEach(([x, y, rx, ry], k) => {
    s += P(blob(x, y + ry * 0.6, rx, ry, 2, 340 + k, 12), p.hills[3 + (k % 2)]) + P(blob(x - rx * 0.2, y + ry * 0.3, rx * 0.5, ry * 0.4, 1, 345 + k, 10), p.tree, 'opacity=".5"')
  })
  s += P(wob([[-20, 560], [410, 552], [410, 860], [-20, 860]], 6, 332), '#dfe4ee', 'opacity=".8"')
  s += P(wob([[-20, 690], [410, 680], [410, 860], [-20, 860]], 6, 333), '#cfd7e6', 'opacity=".75"')
  ;[[120, 520, 80, 10], [300, 610, 90, 12], [90, 730, 100, 14]].forEach(([x, y, rx, ry], k) => (s += P(blob(x, y, rx, ry, 3, 350 + k, 12), '#fff', 'opacity=".7"')))
  return s
}

function teaCloudShadows(u) {
  const id = u + 'cs'
  let g = `<clipPath id="${id}"><rect x="0" y="270" width="390" height="574"/></clipPath><g clip-path="url(#${id})">`
  ;[[80, 480, 120, 40, 0], [280, 600, 150, 52, 14], [180, 380, 100, 28, 28]].forEach(([x, y, rx, ry, d], k) => {
    g += `<g class="cshade-t" style="animation-delay:-${d}s">${P(blob(x, y, rx, ry, 8, 500 + k, 16), '#1e4a32', 'opacity=".24"')}</g>`
  })
  return g + '</g>'
}

function teaTall(p) {
  const n = p.t === 'night'
  const morning = p.t === 'am'
  const u = 'tea' + p.t
  const sun = TEA_SUN[p.t]
  let s = `<rect width="390" height="844" fill="${p.sky}"/>` + gBand([[-20, 130], [410, 120], [410, 400], [-20, 400]], p.sky2, 2, 8)
  s += n
    ? stars(70, 0, 0, 390, 280, 8, '#eaf2ff', 2.2) + P(blob(300, 90, 18, 18, 0.7, 3, 16), '#f3ecd0') + P(blob(307, 85, 16, 16, 0.7, 4, 16), p.sky) + P(blob(300, 90, 44, 44, 3, 5, 16), '#f3ecd0', 'opacity=".07"')
    : P(blob(sun.x, sun.y, sun.r * 2.4, sun.r * 2.4, 3, 3, 18), p.halo, 'opacity=".45"') + P(blob(sun.x, sun.y, sun.r, sun.r, 0.8, 4, 20), p.sun)
  const ridgeCount = morning ? 3 : 5
  for (let i = 0; i < ridgeCount; i++) {
    s += teaRidge(i, p) + (i < 4 ? teaTrees(i, p) : '')
    if (i >= 1 && i < 3) s += teaRows(i, 14, 40, 13, p.row, 2, n ? 0.3 : 0.34)
    if (i < 4 && p.mistOp && !morning) s += teaMist(TEA_BASES[i], i, p, false)
  }
  if (morning) {
    // dawn: the first mist bands slide over the far ridges, then the sea covers the rest
    ;[0, 1, 2].forEach((i) => (s += teaMist(TEA_BASES[i] + 20, i, p, false)))
    s += teaMistSea(p)
  } else {
    s += teaRows(3, 12, 90, 22, p.row, 3, n ? 0.45 : 0.62) + teaRows(4, 14, 330, 34, p.row, 4.5, n ? 0.5 : 0.7)
  }
  // the hut, on the front ridge or on a hilltop out of the mist
  const hut = TEA_HUT
  s += `<g transform="translate(${hut.x},${morning ? hut.y - 20 : hut.y}) scale(1)">${thHut(0, 0, hut.s * 1, p, p.lit)}</g>`
  s += gTree(176, morning ? 486 : 500, 22, '#3a2a20', p.tree, 5) + gTree(150, morning ? 494 : 508, 16, '#3a2a20', p.tree, 8)
  if (p.t === 'mid') {
    const front = [[138, 4, 1.05], [218, 4, 1.1], [320, 4, 1.0]]
    const back = [[110, 3, 0.8], [270, 3, 0.8], [350, 3, 0.74]]
    ;[...back, ...front].forEach(([x, li, sc], k) => {
      s += plucker(x, teaRidgeY(li, x) + (li === 4 ? 30 : 22), sc, TEA_SARIS[k % TEA_SARIS.length], 600 + k)
    })
    s += teaCloudShadows(u)
  }
  const smoke = `<g class="steam" transform="translate(${hut.x + 60 * hut.s},${(morning ? hut.y - 20 : hut.y) - 100 * hut.s})">${S('M0 0q-4 -10 2 -20t-2 -16', '#fff', 3, 'opacity=".75"')}</g>`
  const life = n
    ? `<g class="shoot">${S('M310 110l30 -16', '#fff', 2)}</g>` + smoke
    : cloud(90, 110, 0.5, p.cloud, 3, 56, 0.9) + (p.t === 'mid' ? cloud(250, 150, 0.6, p.cloud, 7, 70, 0.95) : '') + smoke +
      (p.t === 'mid' ? [[60, 200], [96, 190], [132, 202]].map(([x, y], k) => `<g class="drift" style="animation-duration:${34 + k * 6}s">${S(`M${x} ${y}q5 -5 10 0q5 -5 10 0`, '#6e8a80', 2)}</g>`).join('') : '')
  return tallSvg(u, { art: s, life })
}

const teaTallScene = (id, band) => teaTall({ morning: THD, day: THM, evening: THE, night: THN }[band])
