// The filter coffee's evening on the phone, drawn for the phone (8 Dec 2026). One scene, the options
// A35 has to settle. Loaded after the coffee-four.html scripts (common.js ... coffee.js), which supply
// rough, wob, blob, P, S, gBand, gTree, roofs, windows, rainSheet, ripples, steelPair, pairSteam,
// a2Lamp, aJasmine and aCurtainLive.

const TALL_W = 390
const TALL_H = 844

// The wide evening's city, as kEvening draws it (coffee.js), in wide coordinates.
function eveningCity(u) {
  let out =
    `<rect width="1600" height="900" fill="#5e5a7e"/>` +
    gBand([[0, 240], [1600, 230], [1600, 700], [0, 700]], '#7a7092', 2, 8) +
    gBand([[0, 380], [1600, 370], [1600, 700], [0, 700]], '#9a8296', 3, 6)
  out +=
    roofs(470, 81, '#6a6080', '#4a4460', 40, 140) +
    windows(380, 500, 82, 40, '#ffcf6b', 0.7) +
    roofs(540, 83, '#4a4462', '#2e2a40', 40, 160, '#3a4a4a') +
    windows(420, 560, 84, 50, '#ffcf6b')
  out +=
    P(wob([[0, 560], [1600, 552], [1600, 700], [0, 700]], 4, 85), '#3e3a52') +
    S(marks(0, 566, 1600, 130, 40, 86, 70, 0, 0.03), '#6a6488', 3, 'opacity=".6"')
  for (let i = 0; i < 4; i++) {
    const x = 260 + i * 360
    out +=
      S(`M${x} 600V420q0 -16 18 -16`, '#2a2838', 6) +
      P(blob(x + 22, 404, 60, 60, 4, 87 + i), '#ffcf6b', 'opacity=".2"') +
      P(blob(x + 22, 406, 9, 6, 1, 91 + i), '#fff0b8') +
      S(`M${x + 22} 570v120`, '#ffcf6b', 10, 'opacity=".35" stroke-dasharray="14 10"')
  }
  return out + rainSheet(u, '#e4e0f4') + ripples(98, 600, 690)
}

// R1: the same parts, laid out again. The city slides so its street ends at the sill.
function reLaid(u, base, pair) {
  const ty = base - 690
  let art = `<g transform="translate(-605,${ty})">${eveningCity(u)}</g>`
  art += S(`M6 0V${base}`, '#6a4436', 14) + S(`M384 0V${base}`, '#6a4436', 14)
  art += aJasmine(26, -10, '#fff0dc', '#5d7a40')
  art += sill(base) + steelPair(34, base - 4, pair, STEEL.rain) + a2Lamp(262, base - 4, 0.85)
  const life =
    `<g transform="translate(${TALL_W - 1596 * 0.4},${base - 640}) scale(.4,1)">` +
    aCurtainLive('#9a6a7a', '#865a6a', '#5a3a48', '#7a4a5a', 20) +
    `</g>` +
    pairSteam(34, base - 4, pair, '#fff0dc')
  return { art, life }
}

// R2: tall-only pieces added to the same parts: a lit block on the right, a rain tree down the left
// edge and a wire of festival bulbs across the top, all drawn for 390 x 844.
function withFresh(u, base, pair) {
  const { art, life } = reLaid(u, base, pair)
  let more = ''
  const top = Math.max(base - 330, 40)
  more += P(rough([[262, base], [262, top], [392, top - 6], [392, base]], 1.6, 301), '#3a3550')
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 3; c++)
      more += P(
        rough([[272 + c * 40, top + 22 + r * 46], [296 + c * 40, top + 22 + r * 46], [296 + c * 40, top + 50 + r * 46], [272 + c * 40, top + 50 + r * 46]], 1, 310 + r * 3 + c),
        (r * 3 + c) % 4 ? '#ffcf6b' : '#7a7092',
        ((r * 3 + c) % 4 ? 'opacity=".8"' : ''),
      )
  more += gTree(18, base - 4, 120, '#2a2a30', '#2f4440', 95)
  more += S(`M0 26Q195 70 390 20`, '#2a2838', 3)
  for (let i = 0; i < 7; i++) {
    const x = 28 + i * 55
    const y = 26 + Math.sin((i / 6) * Math.PI) * 38 - (i === 6 ? 4 : 0)
    more += P(blob(x, y + 8, 7, 8, 1, 330 + i), '#ffcf6b', 'opacity=".95"') + P(blob(x, y + 8, 18, 18, 1, 340 + i), '#ffcf6b', 'opacity=".18"')
  }
  return { art: art.replace(/(<g transform="translate\(-605)/, '$1') + more, life }
}

// The sill and the wall under it, down to the bottom of the screen.
function sill(base) {
  return (
    `<rect y="${base + 20}" width="390" height="${TALL_H - base}" fill="#8a6a62"/>` +
    P(rough([[0, base + 2], [390, base - 3], [390, base + 22], [0, base + 26]], 2, 12), '#946a50') +
    P(rough([[0, base - 4], [390, base - 8], [390, base + 8], [0, base + 10]], 2, 13), '#c8a07a')
  )
}

function tallSvg(u, parts) {
  return (
    `<svg viewBox="0 0 ${TALL_W} ${TALL_H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">` +
    `<defs>${grainDef(u, 3, 1.2)}${edgeDef(u, 2)}</defs>` +
    `<g filter="url(#${u}e)">${parts.art}</g>${parts.life}` +
    `<rect width="${TALL_W}" height="${TALL_H}" filter="url(#${u}g)" opacity=".26"/></svg>`
  )
}

// Screen y (of the 740 phone shown here) to scene y: the scene is sliced to fit, scale 0.9231.
const toScene = (screenY) => Math.round((screenY + 19.5) / 0.9231)

const TALL_OPTIONS = {
  // Hero zone: H1 free strip under the piles, H2 behind the opponent, H3 behind the piles.
  strip: { base: toScene(470), pair: 0.78 },
  top: { base: toScene(170), pair: 0.78 },
  piles: { base: toScene(370), pair: 0.78 },
  // With the slim table the gap above the piles is large.
  slimTop: { base: toScene(280), pair: 0.9 },
}

function tallScene(id, optionKey, fresh) {
  const o = TALL_OPTIONS[optionKey]
  return tallSvg(id, (fresh ? withFresh : reLaid)(id, o.base, o.pair))
}
