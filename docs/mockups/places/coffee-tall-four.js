// The filter coffee's four bands drawn tall for the phone (8 Dec 2026, A35 D138-D144). Same parts as
// the wide scenes, laid out again for 390 x 844 with the two tumblers in the free strip (D139).
// Loaded after coffee-four.html's scripts and coffee-tall-options.js (eveningCity, reLaid, sill,
// tallSvg, toScene).

const STRIP_BASE = toScene(470)
const PAIR_AT = 34
const PAIR_SCALE = 0.78

// The tumblers and their steam, the same in every band.
const heroPair = (palette) =>
  steelPair(PAIR_AT, STRIP_BASE - 4, PAIR_SCALE, palette)
const heroSteam = (steam) => pairSteam(PAIR_AT, STRIP_BASE - 4, PAIR_SCALE, steam)

function morningTall(u) {
  const base = STRIP_BASE
  const wall =
    `<rect width="390" height="844" fill="#ece6d8"/>` +
    S(
      Array.from({ length: 8 }, (_, i) => `M${i * 56} 0V844`).join('') +
        Array.from({ length: 16 }, (_, i) => `M0 ${i * 56}H390`).join(''),
      '#d4ccbc',
      2,
      'opacity=".8"'
    )
  const open = rough([[14, 40], [195, 36], [376, 40], [378, base / 2], [376, base - 2], [195, base], [14, base - 2], [12, base / 2]], 2, 310)
  // the street the wide morning draws, slid so the bus and the shops fill the window
  let out =
    `<rect width="1600" height="900" fill="#b8d0e2"/>` +
    gBand([[0, 190], [1600, 180], [1600, 640], [0, 640]], '#ecdcc8', 2, 8) +
    gBand([[0, 300], [1600, 292], [1600, 640], [0, 640]], '#f8cf98', 3, 6)
  out +=
    P(blob(330, 300, 180, 170, 4, 311, 18), '#ffe0a0', 'opacity=".5"') +
    P(blob(330, 302, 58, 58, 1, 312, 20), '#fff2c8') +
    roofs(330, 313, '#d8c4b8', '#8a7c80', 40, 120) +
    shops(60, 1560, 480, 250, 314) +
    `<rect x="0" y="200" width="1600" height="280" fill="#ffcf8a" opacity=".12"/>`
  out +=
    P(rough([[0, 480], [1600, 476], [1600, 496], [0, 500]], 1, 316), '#d2c0a2') +
    P(wob([[0, 496], [1600, 492], [1600, 604], [0, 608]], 3, 317), '#8a8288') +
    S('M0 550H1600', '#f4ead6', 4, 'stroke-dasharray="70 50" opacity=".6"') +
    P(rough([[0, 604], [1600, 600], [1600, 640], [0, 640]], 1, 318), '#d8c4a4')
  out += wires(170, 320) + crow(560, 198, 0.8) + crow(640, 204, 0.8)
  out +=
    drive(700, 560, 0.95, 1, 38, cityBus(330)) +
    drive(1180, 598, 1, -1, 26, autoRick(340)) +
    person(560, 630, 1.15, '#3f7a6a', '#2e2e3a', 380, false)
  const ty = base - 640
  let art = wall + gClip(u, open, `<g transform="translate(-470,${ty})">${out}</g>`)
  art += S(open, '#5a4636', 14)
  art += steelCounter(base - 2, '#fff0c8')
  // boiler and the tumbler stack on the counter, beside the pair
  art += `<g transform="translate(318,${base - 2}) scale(.8)">${boiler(0, 0, 340)}</g>`
  art += `<g transform="translate(292,${base - 2}) scale(.55)">${tumblerStack(0, 0, 330)}</g>`
  art += heroPair(STEEL.fog)
  const life =
    bananas(250, 96, 350) +
    heroSteam('#ffffff') +
    `<g class="steam" transform="translate(318,${base - 2}) scale(.8) translate(-1370,-640)">${S('M1370 460C1356 430 1384 410 1370 380', '#ffffff', 8, 'opacity=".7"')}</g>`
  return { art, life }
}

function dayTall(u) {
  const base = STRIP_BASE
  // the wide day scene, slid so the bench, its old trunk and the squirrel's branch fill the screen
  let s = `<rect width="1600" height="900" fill="#e6f0d6"/>`
  const far = rng(501)
  for (let x = -60; x < 1700; x += 90 + far() * 60)
    s += crown(x, 330 - far() * 50, 110 + far() * 60, 80 + far() * 30, ['#9cbc8c', '#aac89a', '#8eb07e'], 520 + Math.floor(x), 10)
  s +=
    P(wob([[0, 400], [1600, 392], [1600, 640], [0, 640]], 5, 502), '#c4dc84') +
    P(blob(900, 470, 520, 90, 10, 503), '#e2ee9e', 'opacity=".7"') +
    P('M640 640C760 560 860 500 930 430L970 430C930 500 880 580 840 640Z', '#e0b080')
  s +=
    P(wob([[0, 620], [1600, 612], [1600, 900], [0, 900]], 4, 510), '#4a6a44') +
    sunSpots(0, 620, 1000, 120, 26, 511, '#d8e89a', 0.55) +
    S(marks(0, 640, 1600, 260, 60, 512, 24, 0, 0.6), '#6a5a3a', 3, 'opacity=".5"')
  s += oldTrunk(110, 640, 110, 640, 520, 30)
  s += S('M140 270Q400 200 700 230', '#4a3a32', 24) + S('M700 230q60 -4 110 20', '#4a3a32', 10)
  s += crown(300, 90, 420, 170, ['#2f5a38', '#3f6e44', '#4f8250', '#2a4e32'], 540, 60)
  s += sunSpots(0, 0, 900, 240, 24, 543, '#f4fac8', 0.5)
  s +=
    P(rough([[60, 780], [90, 780], [90, 660], [60, 660]], 1, 550), '#6e6862') +
    P(rough([[480, 780], [510, 780], [510, 660], [480, 660]], 1, 551), '#6e6862') +
    P(rough([[30, 652], [560, 648], [560, 700], [30, 704]], 1.5, 552), '#8e8780') +
    P(rough([[24, 632], [566, 628], [566, 654], [24, 658]], 1.5, 553), '#bdb6ae') +
    S('M30 634L560 630', '#e6e2dc', 3, 'opacity=".7"') +
    P(blob(290, 800, 280, 16, 4, 554), '#24341f', 'opacity=".5"')
  s += sunSpots(40, 628, 500, 24, 6, 555, '#f6fac8', 0.55) + steelPair(190, 642, 0.88, SHADE)
  const leaves = rng(560)
  let fall = ''
  for (let i = 0; i < 8; i++) {
    const x = 120 + leaves() * 260,
      y = 90 + leaves() * 100
    fall += `<g class="fall" style="animation-duration:${(10 + leaves() * 6).toFixed(1)}s;animation-delay:-${(leaves() * 14).toFixed(1)}s">${P(wob([[x - 6, y], [x, y - 4], [x + 6, y], [x, y + 4]], 1, 570 + i), i % 2 ? '#c8b050' : '#8aa050')}</g>`
  }
  const ty = base - 640
  const shift = `translate(-90,${ty})`
  const art =
    `<rect width="390" height="844" fill="#24341f"/><g transform="${shift}">${s}</g>`
  const life = `<g transform="${shift}">${fall}</g><g transform="${shift}">${pairSteam(190, 642, 0.88, '#ffffff')}</g>`
  return { art, life }
}

function nightTall(u) {
  const base = STRIP_BASE
  let s =
    `<rect width="390" height="844" fill="#121838"/>`
  // the city lights, slid so the towers stand behind the tumblers; the moon moved into the frame
  let world = `<rect width="1600" height="900" fill="#121838"/>` +
    gBand([[0, 300], [1600, 290], [1600, 640], [0, 640]], '#1a2350', 2, 8) +
    gBand([[0, 430], [1600, 420], [1600, 640], [0, 640]], '#26305e', 3, 6) +
    stars(80, 0, 0, 1600, 380, 8, '#fff7d6', 2.2)
  world += P(blob(300, 150, 90, 90, 3, 61, 20), '#f6efd0', 'opacity=".1"') + P(blob(300, 150, 40, 40, 0.8, 62, 20), '#f6efd0') + P(blob(312, 142, 9, 8, 1, 63), '#e6dcb4')
  world += roofs(470, 64, '#202a58', '#1a224a', 20, 90) + windows(400, 500, 65, 140, '#ffcf6b', 0.8)
  const tw = [[250, 210], [330, 260], [170, 180], [80, 240], [20, 280]]
  tw.forEach(([x, h], i) => {
    world += P(rough([[x, 520], [x + 60, 520], [x + 60, 520 - h], [x, 520 - h]], 1.2, 66 + i), '#18204a')
    for (let k = 0; k < Math.floor(h / 26); k++)
      for (let j = 0; j < 3; j++)
        if ((k + j + i) % 3) world += `<rect x="${x + 8 + j * 17}" y="${530 - h + k * 24}" width="9" height="8" fill="#ffd98a" opacity=".75"/>`
    world += `<circle class="blink" style="animation-delay:-${i * 0.3}s" cx="${x + 30}" cy="${520 - h - 8}" r="4" fill="#ff5a4a"/>`
  })
  world +=
    roofs(560, 75, '#141a3c', '#10142e', 40, 150, '#141e2a') +
    windows(430, 580, 76, 90, '#ffcf6b') +
    P(wob([[0, 560], [1600, 552], [1600, 640], [0, 640]], 4, 77), '#101430') +
    S(marks(0, 570, 1600, 60, 70, 78, 40, 0, 0.02), '#ffcf6b', 3, 'opacity=".5"')
  const ty = base - 640
  s += `<g transform="translate(0,${ty})">${world}</g>`
  s += `<rect y="${base + 20}" width="390" height="${844 - base}" fill="#1a1834"/>` +
    P(rough([[0, base + 2], [390, base - 3], [390, base + 22], [0, base + 26]], 2, 12), '#3e3448') +
    P(rough([[0, base - 4], [390, base - 8], [390, base + 8], [0, base + 10]], 2, 13), '#5a4a5a') +
    P(rough([[PAIR_AT - 10, base - 6], [PAIR_AT + 300, base - 10], [PAIR_AT + 320, base + 4], [PAIR_AT, base + 8]], 2, 50), '#f0b866', 'opacity=".45"')
  s += P(blob(340, base - 22, 40, 30, 4, 81), '#1e3a30') + heroPair(STEEL.night)
  const plane = `<g class="fly"><g transform="translate(-200,${200 + ty * 0.2})">${S('M0 0h22', '#cfd4e8', 3)}<circle class="blink" cx="24" cy="0" r="3.4" fill="#ff5a4a"/></g></g>`
  const bulb = `<g class="sway" style="transform-origin:300px 0px">${P(blob(300, 150, 130, 130, 6, 74), '#ffcf6b', 'opacity=".1"')}${P(blob(300, 150, 62, 62, 4, 73), '#ffcf6b', 'opacity=".22"')}<path d="M300 0V100" stroke="#0e0c20" stroke-width="3"/>${P(rough([[292, 98], [308, 98], [309, 122], [291, 122]], 0.6, 75), '#2a2430')}${P(wob([[291, 122], [309, 122], [318, 140], [316, 160], [300, 172], [284, 160], [282, 140]], 0.8, 72), '#ffe9a8')}${P(blob(300, 148, 7, 9, 0.4, 76), '#fffbe8')}</g>`
  return { art: s, life: bulb + plane + heroSteam('#ffe9c4') }
}

const COFFEE_TALL = {
  morning: morningTall,
  day: dayTall,
  night: nightTall,
  evening: (u) => reLaid(u, STRIP_BASE, PAIR_SCALE),
}

function coffeeTallScene(id, band) {
  return tallSvg(id, COFFEE_TALL[band](id))
}
