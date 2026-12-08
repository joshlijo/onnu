// The beach's four bands drawn tall for the phone (8 Dec 2026, A35 D138-D144). Same parts as the wide
// scenes (a.js, a2.js): the sea window's sky, sea, boats, jasmine, curtain, kite, wave line, fan, lamp,
// bulb and the two tender coconuts, laid out again for 390 x 844 with the coconuts in the free strip
// (D139). Loaded after coffee-tall-options.js (tallSvg, toScene) and the scripts of beach-tall-four.html.

const BEACH_BASE = toScene(470)
const COCONUT_SCALE = 0.78
const HORIZON = 250
const COCONUT_X = 170

// The two coconuts and their straws, centred on COCONUT_X, standing on the ledge.
function heroCoconuts(coffee) {
  const tx = COCONUT_X - 332.5 * COCONUT_SCALE
  return `<g transform="translate(${tx},${BEACH_BASE - 4 - 646 * COCONUT_SCALE}) scale(${COCONUT_SCALE})">${aVessels({ coffee })}</g>`
}

// The rolling wave line along the shore, 390 wide plus the slide.
const beachWave = (colour, y) =>
  `<g class="wave">${S(`M-40 ${y}` + 'q20 -7 40 0t40 0'.repeat(1) + 't40 0'.repeat(11), colour, 3, 'opacity=".8"')}</g>`

// The curtain on the right edge, the wide scene's live curtain squeezed to the phone.
const beachCurtain = (fill, pleat, back, top, seed) =>
  `<g transform="translate(${390 - 1596 * 0.25},${BEACH_BASE - 640}) scale(.25,1)">${aCurtainLive(fill, pleat, back, top, seed)}</g>`

const kite = (x, y, fill, string) =>
  `<g class="sway" style="transform-origin:${x}px ${y}px"><path d="M${x} ${y - 14}l12 11-12 19-12-19z" fill="${fill}"/>${S(`M${x} ${y + 8}q-8 16 3 28t-4 24`, string, 2.5)}</g>`

// The ledge and the wall under it, down to the bottom of the screen.
function beachLedge(top, face, wall, lit, litOp) {
  const b = BEACH_BASE
  return (
    `<rect y="${b + 20}" width="390" height="${844 - b}" fill="${wall}"/>` +
    P(rough([[0, b + 2], [390, b - 3], [390, b + 22], [0, b + 26]], 2, 12), face) +
    P(rough([[0, b - 4], [390, b - 8], [390, b + 8], [0, b + 10]], 2, 13), top) +
    P(rough([[20, b - 4], [300, b - 6], [330, b + 6], [40, b + 8]], 2, 50), lit, `opacity="${litOp}"`)
  )
}

// Sky bands, sea bands and the shore line for one time of day.
function seaScene(sky, sea, extra) {
  const b = BEACH_BASE
  let s = ''
  sky.forEach(([colour, to], i) => {
    const from = i === 0 ? 0 : sky[i - 1][1]
    s += P(wob([[-20, from - 6], [410, from - 10], [410, to], [-20, to + 6]], 5, 400 + i), colour)
  })
  s += extra.sky
  sea.forEach(([colour, from], i) => {
    s += P(wob([[-20, from], [200, from - 5], [410, from + 2], [410, b + 10], [-20, b + 10]], 4, 420 + i), colour)
  })
  return s + extra.sea
}

function windowFrame(wood, hi) {
  return S(`M6 0V${BEACH_BASE}`, wood, 14) + S(`M384 0V${BEACH_BASE}`, wood, 14) + S(`M6 0V${BEACH_BASE}`, hi, 4, 'stroke-dasharray="60 30"')
}

function morningBeach() {
  const b = BEACH_BASE
  let art = `<rect width="390" height="844" fill="#e6c48f"/>`
  art += seaScene(
    [['#eeb98f', 150], ['#f6d3a4', 205], ['#fbe4b8', HORIZON]],
    [['#7db4ae', HORIZON], ['#6aa5a3', 330], ['#5b979a', 420]],
    {
      sky: P(blob(250, HORIZON, 120, 110, 3, 410, 20), '#fbe0a0', 'opacity=".5"') + P(blob(250, HORIZON - 2, 56, 56, 1, 411, 20), '#fff3c9'),
      sea:
        S(marks(10, HORIZON + 10, 370, b - HORIZON - 20, 70, 9, 28, 0, 0.08), '#8fc4bd', 3, 'opacity=".7"') +
        S(marks(190, HORIZON + 6, 120, 150, 30, 8, 24, 0, 0.05), '#fff0c2', 4, 'opacity=".85"') +
        a2Boat(300, HORIZON + 24, '#5b4636', '#f4e7c8') + a2Boat(60, HORIZON + 40, '#6b5442', ''),
    }
  )
  art += windowFrame('#8b5a38', '#a97444') + aJasmine(26, -10, '#fffdf2', '#6c8a4a')
  art += beachLedge('#d9ab78', '#b98655', '#dcb783', '#f4cf98', 0.7) + P(blob(COCONUT_X + 4, b - 2, 70, 6, 2, 91), '#9a6a3f', 'opacity=".4"')
  art += heroCoconuts('#7a4a2a')
  const life = cloud(120, 130, 0.7, '#fff2dc', 3, 50) + cloud(250, 100, 0.5, '#fff2dc', 6, 64) + kite(250, 170, '#d9534f', '#b3402f') + beachWave('#fff8e8', b - 22) + beachCurtain('#d98c6a', '#c47a5a', '#9c553b', '#b9694c', 18)
  return { art, life }
}

function dayBeach() {
  const b = BEACH_BASE
  let art = `<rect width="390" height="844" fill="#eed8a8"/>`
  art += seaScene(
    [['#bfe0e4', 150], ['#d8eeee', 215], ['#f3f9f1', HORIZON]],
    [['#58bdb6', HORIZON], ['#43a8a8', 320], ['#3a98a0', 410]],
    {
      sky: P(blob(300, 70, 90, 50, 3, 5, 20), '#fff', 'opacity=".6"'),
      sea: S(marks(10, HORIZON + 10, 370, b - HORIZON - 20, 90, 9, 24, 0, 0.08), '#fff', 3, 'opacity=".85"') + a2Boat(250, HORIZON + 22, '#5b4636', '#fff6e6') + a2Boat(50, HORIZON + 36, '#6b5442', ''),
    }
  )
  art += windowFrame('#8b5a38', '#a97444') + aJasmine(26, -10, '#fffdf2', '#6c8a4a')
  art += beachLedge('#e9c48c', '#c08a58', '#e6cc98', '#fff6d8', 0.9) + P(blob(COCONUT_X + 6, b - 2, 84, 7, 2, 91), '#7a4a2a', 'opacity=".5"')
  art += heroCoconuts('#7a4a2a')
  const life = a2Fan(250, 72, 0.5) + cloud(110, 140, 0.6, '#fff', 3, 70, 0.9) + kite(60, 190, '#d9534f', '#b3402f') + beachWave('#fff', b - 22) + beachCurtain('#e29a78', '#c97d5c', '#d08868', '#e29a78', 18)
  return { art, life }
}

function eveningBeach() {
  const b = BEACH_BASE
  let art = `<rect width="390" height="844" fill="#d9a070"/>`
  art += seaScene(
    [['#6d5a98', 120], ['#a96a8e', 185], ['#e08a6a', 225], ['#f6b872', HORIZON]],
    [['#c98a8a', HORIZON], ['#b0748e', 330], ['#8a6a96', 415]],
    {
      sky: P(blob(250, HORIZON, 130, 80, 3, 6, 20), '#fbd48a', 'opacity=".5"') + P(blob(90, 100, 18, 18, 0.8, 70, 18), '#f6e7c8') + P(blob(100, 95, 17, 17, 0.8, 71, 18), '#6d5a98') + stars(6, 20, 20, 340, 70, 9, '#fff0d0', 1.6),
      sea: S(marks(10, HORIZON + 10, 370, b - HORIZON - 20, 50, 9, 24, 0, 0.08), '#d8a0a0', 3, 'opacity=".6"') + S(marks(160, HORIZON + 6, 160, 140, 36, 8, 26, 0, 0.05), '#ffe3a0', 4, 'opacity=".85"') + a2Boat(280, HORIZON + 24, '#3b2a45', '#4a3550') + a2Boat(40, HORIZON + 38, '#3b2a45', '') + `<circle cx="326" cy="${HORIZON + 18}" r="3.5" fill="#ffcf6b"/>`,
    }
  )
  art += windowFrame('#7a4a36', '#9c6246') + aJasmine(26, -10, '#fff0dc', '#5d7a40')
  art += beachLedge('#e0a868', '#a8714a', '#c88c5e', '#f6c27a', 0.75)
  art += heroCoconuts('#6b3a1c') + a2Lamp(302, b - 4, 0.8)
  const birds = [[60, 190], [96, 210], [130, 182]].map(([x, y], i) => `<g class="drift" style="animation-duration:${22 + i * 4}s;animation-delay:-${i * 5}s">${S(`M${x} ${y}q6 -6 12 0q6 -6 12 0`, '#4a2f45', 2.6)}</g>`).join('')
  const life = cloud(120, 150, 0.6, '#f2b8a8', 3, 56, 0.85) + cloud(240, 215, 0.5, '#f6c4a0', 6, 70, 0.8) + birds + beachWave('#fff0dc', b - 22) + beachCurtain('#c4735a', '#ad5f4a', '#7d3f35', '#9a5240', 20)
  return { art, life }
}

function nightBeach() {
  const b = BEACH_BASE
  let art = `<rect width="390" height="844" fill="#2e2a4f"/>`
  art += seaScene(
    [['#141c3d', 140], ['#1d2a55', 205], ['#2a3b6e', HORIZON]],
    [['#14284a', HORIZON], ['#0f2040', 330]],
    {
      sky: P(blob(130, 100, 56, 56, 3, 61, 20), '#f6efd0', 'opacity=".13"') + P(blob(130, 100, 27, 27, 0.8, 62, 20), '#f6efd0') + P(blob(140, 94, 6, 5, 1, 63), '#e6dcb4') + stars(40, 10, 10, 370, 220, 66, '#fff7d6', 2.4),
      sea:
        S(marks(102, HORIZON + 6, 56, 160, 22, 65, 24, 0, 0.04), '#f6efd0', 3, 'opacity=".7"') +
        `<g fill="#ffcf6b">${Array.from({ length: 22 }, (_, i) => `<circle class="${i % 4 ? '' : 'tw'}" cx="${14 + i * 17 + ((i * 37) % 7)}" cy="${HORIZON + 2 + ((i * 13) % 4)}" r="${1.2 + (i % 3) * 0.6}" opacity="${0.5 + (i % 4) * 0.12}"/>`).join('')}</g>` +
        P(rough([[60, HORIZON + 30], [130, HORIZON + 26], [124, HORIZON + 38], [66, HORIZON + 40]], 1, 21), '#0a1530') + `<circle cx="96" cy="${HORIZON + 22}" r="3.5" fill="#ffcf6b"/>`,
    }
  )
  art += windowFrame('#4d3328', '#8a5a3b') + aJasmine(26, -10, '#fff6dc', '#4d6a3a')
  art += beachLedge('#6b4a3a', '#4d352c', '#241f42', '#f0b866', 0.5) + heroCoconuts('#3b2314')
  const bulb = `<g class="sway" style="transform-origin:290px 0px"><path d="M290 0V118" stroke="#1a1530" stroke-width="3"/>${P(blob(290, 136, 18, 22, 1, 72), '#ffe19a')}${P(blob(290, 136, 54, 58, 4, 73), '#ffcf6b', 'opacity=".25"')}${P(blob(290, 136, 100, 104, 6, 74), '#ffcf6b', 'opacity=".12"')}</g>`
  const life = bulb + beachWave('#ffe9c4', b - 22) + beachCurtain('#6f4a6a', '#573a55', '#4a2f48', '#7d5a78', 18)
  return { art, life }
}

const BEACH_TALL = { morning: morningBeach, day: dayBeach, evening: eveningBeach, night: nightBeach }
const beachTallScene = (id, band) => tallSvg(id, BEACH_TALL[band]())
