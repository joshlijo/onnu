const D = "#2c2038"
const q = (d, f, x = "") => `<path d="${d}" fill="${f}" ${x}/>`
const l = (d, col = D, w = 2.4) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const c = (x, y, r, f, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`
const e = (x, y, rx, ry, f, extra = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${extra}/>`

// Faces. "plain" is B as drawn before, "cute" is bigger eyes set low with blush, "lively" adds an expression.
const eye = (x, y, r = 4.2) => e(x, y, r, r * 1.25, D) + c(x + 1.4, y - 2, 1.4, "#fff")
const big = (x, y) => c(x, y, 6.6, D) + c(x + 2.2, y - 2.4, 2.3, "#fff") + c(x - 2.4, y + 2.6, 1.1, "#fff")
const arc = (x, y) => l(`M${x - 7} ${y + 2} q7 -9 14 0`, D, 3.2)
const blush = (y) => e(24, y, 6.5, 4, "#e8766f", 'opacity=".45"') + e(76, y, 6.5, 4, "#e8766f", 'opacity=".45"')
const eyes = {
  plain: { cat: eye(35, 55) + eye(65, 55), fox: eye(35, 51, 4) + eye(65, 51, 4), panda: c(36, 52, 3.4, "#f7f1e6") + c(64, 52, 3.4, "#f7f1e6") },
  cute: { cat: big(33, 59) + big(67, 59) + blush(69), fox: big(34, 54) + big(66, 54) + blush(63), panda: c(36, 55, 5.6, "#f7f1e6") + c(64, 55, 5.6, "#f7f1e6") + c(37, 56, 3.6, D) + c(63, 56, 3.6, D) + c(38.4, 54.4, 1.3, "#fff") + c(64.4, 54.4, 1.3, "#fff") + blush(72) },
  lively: { cat: arc(33, 57) + big(67, 58) + blush(69), fox: arc(34, 53) + arc(66, 53) + blush(63), panda: c(36, 54, 5.6, "#f7f1e6") + c(64, 54, 5.6, "#f7f1e6") + c(37, 55, 3.6, D) + c(63, 55, 3.6, D) + blush(72) },
}
const mouth = {
  cat: (lv) => q("M45 66 h10 l-5 5 Z", "#8a3f34") + l("M50 71 q-2 6 -8 5 M50 71 q2 6 8 5", "#7a4a30", 1.8),
  fox: (lv) => e(50, 74, 7, 5.2, D) + l("M44 83 q6 5 13 -1", "#7a4a30", 2),
  panda: (lv) => e(50, 67, 6, 4.4, D) + (lv === "lively" ? q("M42 75 q8 13 16 0 Z", "#8a3f48") + e(50, 80, 4, 2.4, "#e8766f") : l("M43 76 q7 6 14 0", "#2f2836")),
}
const skull = {
  cat: () => q("M19 48 L16 12 L43 28 Z M81 48 L84 12 L57 28 Z", "#c97b3d") + q("M22 22 L25 37 L36 29 Z M78 22 L75 37 L64 29 Z", "#e2a089")
    + q("M50 25 C76 25 88 41 87 60 C86 78 70 88 50 88 C30 88 14 78 13 60 C12 41 24 25 50 25 Z", "#d99152")
    + q("M50 25 C76 25 88 41 87 60 C86 78 70 88 50 88 C68 80 76 68 75 54 C74 40 66 29 50 25 Z", "#c97b3d")
    + q("M43 27 l5 14 l2 -15 Z M55 27 l1 14 l7 -12 Z", "#a85f2c") + e(50, 73, 16, 11, "#f4dfc0"),
  fox: () => q("M16 50 L13 9 L46 30 Z M84 50 L87 9 L54 30 Z", "#b5502b") + q("M19 21 L23 37 L34 30 Z M81 21 L77 37 L66 30 Z", "#3d2430")
    + q("M50 25 C73 25 85 42 85 55 L95 67 L78 70 C70 83 61 92 50 92 C39 92 30 83 22 70 L5 67 L15 55 C15 42 27 25 50 25 Z", "#d0643a")
    + q("M5 67 Q34 52 50 76 Q66 52 95 67 L78 70 C70 83 61 92 50 92 C39 92 30 83 22 70 Z", "#f1e3cd"),
  panda: () => c(22, 29, 14, "#2f2836") + c(78, 29, 14, "#2f2836")
    + q("M50 21 C77 21 90 40 89 58 C88 77 71 88 50 88 C29 88 12 77 11 58 C10 40 23 21 50 21 Z", "#eee6d8")
    + q("M50 21 C77 21 90 40 89 58 C88 77 71 88 50 88 C70 80 79 68 78 53 C77 37 67 25 50 21 Z", "#d8cdbd")
    + e(33, 54, 11, 13, "#2f2836", 'transform="rotate(32 33 54)"') + e(67, 54, 11, 13, "#2f2836", 'transform="rotate(-32 67 54)"'),
}
const head = (a, lv) => skull[a]() + eyes[lv][a] + mouth[a](lv)

const body = (col, shade) => q("M18 108 C18 77 33 70 50 70 C67 70 82 77 82 108 Z", col) + q("M50 70 C67 70 82 77 82 108 L62 108 C66 90 62 76 50 70 Z", shade)
const SHIRT = { cat: ["#3f7c7a", "#346866"], fox: ["#c9a05a", "#b38a48"], panda: ["#7a5b86", "#684c73"] }
const DISC = { cat: "#9fbcae", fox: "#8fa6c4", panda: "#e3bd7a" }

// Backdrops behind the same character.
const backs = {
  disc: (a) => c(50, 50, 50, DISC[a]),
  place: (a) => ({
    cat: q("M0 0H100V100H0Z", "#6d5a94") + q("M0 44H100V60H0Z", "#d98a72") + q("M0 58H100V100H0Z", "#9a6e93") + c(80, 24, 9, "#f4e7c8") + c(84, 21, 8, "#6d5a94") + l("M8 68h16 M70 74h20 M16 80h10", "#f0c27e", 2),
    fox: q("M0 0H100V100H0Z", "#bcd6de") + q("M0 56 Q30 30 60 54 T100 46 V100H0Z", "#7fa877") + q("M0 72 Q40 50 100 70 V100H0Z", "#4f8558") + c(20, 20, 9, "#f7ecc4"),
    panda: q("M0 0H100V100H0Z", "#4a2c33") + q("M0 30h100v4H0Z M0 56h100v4H0Z", "#6e4640") + [8, 20, 78, 90].map((x, i) => q(`M${x} 30v-13h3v-5h2v5h3v13Z`, ["#4e7a54", "#b07a3c", "#8a4a44", "#c9a05a"][i])).join("") + c(50, 6, 14, "#f2c879", 0.45),
  })[a],
  none: () => "",
}

// What each one wears or holds.
const flower = (x, y) => [0, 72, 144, 216, 288].map((a) => c((x + 4.4 * Math.cos(a * Math.PI / 180)).toFixed(1), (y + 4.4 * Math.sin(a * Math.PI / 180)).toFixed(1), 3.7, "#f8f3e8")).join("") + c(x, y, 2.6, "#e8b23a")
const ring = (x, y) => `<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="#b5502b" stroke-width="2.8"/>`
const tumbler = q("M63 77 h17 l-3 20 h-11 Z", "#c3cbce") + q("M72 77 h8 l-3 20 h-5 Z", "#9aa5aa") + e(71.5, 77, 8.5, 2.8, "#b98a5e") + l("M68 70 q-4 -5 0 -9 M76 70 q-4 -5 0 -9", "#f8f3e8", 2) + c(63, 90, 5, "#d0643a")
const coconut = e(72, 90, 14, 13, "#5f8c4a") + e(72, 80, 8, 3, "#d9d2a8") + l("M73 79 l9 -18 l7 2", "#d9534f", 3)
const umbrella = q("M54 22 C54 -2 98 -2 98 22 Q91 17 87 22 Q82 17 76 22 Q71 17 65 22 Q59 17 54 22 Z", "#b83a35") + l("M76 4v-4 M76 22 L82 94", "#e8b23a", 3)
const wear = {
  places: { cat: flower(75, 34) + flower(83, 45), fox: tumbler, panda: coconut },
  everyday: {
    cat: q("M28 82 Q50 94 72 82 L70 92 Q50 102 30 92 Z", "#b5502b") + q("M62 92 l9 14 l-13 -2 Z", "#b5502b"),
    fox: l("M15 50 C10 4 90 4 85 50", "#2f2836", 5) + e(15, 54, 7, 11, "#3f7c7a") + e(85, 54, 7, 11, "#3f7c7a"),
    panda: ring(36, 55) + ring(64, 55) + l("M47 54 q3 -3 6 0", "#b5502b", 2.6),
  },
  dressup: {
    cat: q("M30 26 L50 -2 L70 26 Q50 18 30 26 Z", "#3f7c7a") + c(50, -2, 4.5, "#e8b23a"),
    fox: q("M28 30 C28 6 72 6 72 30 Q50 22 28 30 Z", "#5d6b3f") + q("M62 27 Q84 24 88 34 Q74 36 62 31 Z", "#49542f"),
    panda: e(50, 22, 38, 8, "#c9a05a") + q("M30 22 C30 -2 70 -2 70 22 Q50 28 30 22 Z", "#d8b56c") + q("M30 17 Q50 23 70 17 L70 22 Q50 28 30 22 Z", "#8a4a44"),
  },
}
let n = 0
function art(a, { lv = "lively", back = "disc", set = "places" } = {}, size) {
  const id = "k" + n++
  const inner = `${backs[back](a)}${body(...SHIRT[a])}<g transform="translate(13 8) scale(.74)">${head(a, lv)}</g>`
  const worn = set === "places" && a !== "cat" ? wear[set][a] : `<g transform="translate(13 8) scale(.74)">${wear[set][a]}</g>`
  const held = set === "everyday" && a === "cat" ? wear[set][a] : worn
  if (back === "none") return `<svg viewBox="-2 -6 104 114" width="${size}" height="${size}"><g filter="url(#paint)">${inner}${held}</g></svg>`
  return `<svg viewBox="-2 -2 104 104" width="${size}" height="${size}"><clipPath id="${id}"><circle cx="50" cy="50" r="50"/></clipPath><g filter="url(#paint)"><g clip-path="url(#${id})">${inner}${held}</g></g></svg>`
}
const filt = `<svg width="0" height="0"><filter id="paint" x="-10%" y="-10%" width="120%" height="120%">
<feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="4" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="2.6" result="d"/>
<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 1.1 -.35" result="g"/>
<feComposite in="g" in2="d" operator="in" result="gc"/><feBlend in="gc" in2="d" mode="soft-light"/></filter></svg>`
// five more animals, then moods
const AT = { cat: [33, 67, 58, 50, 77], fox: [34, 66, 53, 50, 83], panda: [36, 64, 54, 50, 76], dog: [35, 65, 54, 50, 77], owl: [33, 67, 50, 50, 68], frog: [28, 72, 29, 50, 66], bear: [34, 66, 52, 50, 74], bunny: [35, 65, 58, 50, 73] }
Object.assign(skull, {
  dog: () => q("M50 23 C74 23 85 40 84 60 C83 78 68 90 50 90 C32 90 17 78 16 60 C15 40 26 23 50 23 Z", "#e9d3ac") + q("M50 23 C74 23 85 40 84 60 C83 78 68 90 50 90 C66 82 74 68 73 53 C72 38 64 28 50 23 Z", "#d9c093")
    + q("M27 27 C8 26 2 52 10 70 C16 80 26 70 27 54 Z M73 27 C92 26 98 52 90 70 C84 80 74 70 73 54 Z", "#8d5f3c") + e(50, 72, 17, 13, "#f7ead0"),
  owl: () => q("M14 14 L34 26 Q50 20 66 26 L86 14 L84 42 C90 70 74 90 50 90 C26 90 10 70 16 42 Z", "#8b6f9e") + q("M84 42 C90 70 74 90 50 90 C72 76 78 56 72 30 L86 14 Z", "#765c89")
    + c(33, 50, 17, "#eee0c8") + c(67, 50, 17, "#eee0c8") + l("M40 80 l4 4 4 -4 M52 80 l4 4 4 -4", "#c9b6d6", 2.4),
  frog: () => c(28, 30, 15, "#7fa85a") + c(72, 30, 15, "#7fa85a") + e(50, 60, 40, 30, "#7fa85a") + q("M50 30 C78 30 90 44 90 60 C90 77 72 90 50 90 C70 82 82 70 80 56 C78 42 66 32 50 30 Z", "#6c954b") + e(50, 74, 26, 13, "#c9d79a") + c(28, 29, 9.5, "#f3eedc") + c(72, 29, 9.5, "#f3eedc"),
  bear: () => c(20, 28, 14, "#8d5f3c") + c(80, 28, 14, "#8d5f3c") + c(20, 28, 7, "#c99a74") + c(80, 28, 7, "#c99a74")
    + q("M50 22 C76 22 89 40 88 59 C87 77 71 89 50 89 C29 89 13 77 12 59 C11 40 24 22 50 22 Z", "#a9764c") + q("M50 22 C76 22 89 40 88 59 C87 77 71 89 50 89 C70 81 78 68 77 53 C76 38 66 27 50 22 Z", "#96663f") + e(50, 71, 19, 15, "#e6cca5"),
  bunny: () => e(34, 22, 10, 22, "#efe6da", 'transform="rotate(-8 34 16)"') + e(66, 22, 10, 22, "#efe6da", 'transform="rotate(8 66 16)"') + e(34, 23, 4.5, 15, "#dd9d9a", 'transform="rotate(-8 34 17)"') + e(66, 23, 4.5, 15, "#dd9d9a", 'transform="rotate(8 66 17)"')
    + q("M50 33 C75 33 86 47 85 63 C84 80 69 90 50 90 C31 90 16 80 15 63 C14 47 25 33 50 33 Z", "#efe6da") + q("M50 33 C75 33 86 47 85 63 C84 80 69 90 50 90 C68 83 75 72 74 60 C73 46 65 37 50 33 Z", "#ded2c2"),
})
Object.assign(SHIRT, { dog: ["#b5654a", "#9c543c"], owl: ["#4f7a6a", "#41665a"], frog: ["#e0b23e", "#c2982f"], bear: ["#5a7396", "#4a607f"], bunny: ["#8aa06a", "#758a58"] })
Object.assign(DISC, { dog: "#a9c1c9", owl: "#e0a98a", frog: "#c7a9c4", bear: "#c9c08a", bunny: "#d99c9c" })
const V = { tooth: "t3", tongue: "g3", glasses: "#2f7f7a", fox: "e1", panda: "flower" }
const INKW = "#f7f1e6"
function face(a, mood) {
  const [x1, x2, y, mx, my] = AT[a]
  const dark = a === "panda"
  const col = dark ? INKW : D
  const open = (x) => dark ? c(x, y, 5.6, INKW) + c(x + 1, y + 1, 3.6, D) + c(x + 2.4, y - .6, 1.3, "#fff") : big(x, y)
  const up = (x) => l(`M${x - 6.5} ${y + 2} q6.5 -9 13 0`, col, 3.2)
  const down = (x) => l(`M${x - 6.5} ${y} q6.5 7 13 0`, col, 3.2)
  const squeeze = (x, d) => l(`M${x - 6 * d} ${y - 5} L${x + 5 * d} ${y} L${x - 6 * d} ${y + 5}`, col, 3)
  const nose = { cat: q("M45 66 h10 l-5 5 Z", "#8a3f34"), fox: e(50, 74, 7, 5.2, D), panda: e(50, 67, 6, 4.4, D), dog: e(50, 66, 8, 6, D), owl: q("M43 58 h14 l-7 11 Z", "#e09a3a"), frog: c(44, 50, 1.8, D) + c(56, 50, 1.8, D), bear: e(50, 65, 7.5, 5.5, D), bunny: q("M45 66 h10 l-5 5 Z", "#c96a75") }[a]
  const smile = a === "owl" ? "" : l(a === "frog" ? "M32 62 q18 15 36 0" : `M${mx - 9} ${my - 2} q4.5 6 9 0 q4.5 6 9 0`, "#4a2c24", 2.4)
  const wide = q(`M${mx - 9} ${my - 3} q9 17 18 0 Z`, "#8a3f48") + e(mx, my + 3.5, 4, 2.4, "#e8766f")
  const frown = l(`M${mx - 8} ${my + 4} q8 -9 16 0`, "#4a2c24", 2.6)
  const lid = (x, side) => q(`M${x - 7.5} ${y} h15 q-1 8 -7.5 8 q-6.5 0 -7.5 -8 Z`, D) + l(`M${x - 8.5} ${y - side * 1.5} L${x + 8.5} ${y + side * 1.5}`, D, 3) + c(x + 2.4, y + 3, 1.5, "#fff")
  const amber = (x) => c(x, y, 10, "#e09a3a") + c(x, y, 6.2, D) + c(x + 2.2, y - 2.4, 2.2, "#fff")
  const wideEye = (x) => c(x, y, 7.6, "#e9b93a") + e(x, y, 6, 3.6, D) + c(x + 2.4, y - 1.4, 1.5, "#fff")
  const lashes = (x, d) => big(x, y) + l(`M${x + 5.5 * d} ${y - 4} l${5 * d} -4 M${x + 6.8 * d} ${y} l${6 * d} -1.5`, D, 2)
  const upward = (x) => c(x, y, 6.6, INKW) + c(x + 2.2, y - 2.2, 3.6, D) + c(x + 3.4, y - 3.6, 1.3, "#fff")
  const almond = (x, s) => q(`M${x - 8 * s} ${y + 3} q${3 * s} -11 ${11 * s} -9 q${6 * s} 0 ${6 * s} -4 q${1 * s} 15 ${-9 * s} 15 q${-6 * s} 1 ${-8 * s} -2 Z`, D) + c(x + 2.4, y - 2, 2.1, "#fff")
  const side = (x) => c(x, y, 7, "#f7f1e6") + c(x + 2.4, y, 4.6, D) + c(x + 3.8, y - 1.8, 1.5, "#fff")
  const star = (x) => c(x, y, 7.4, D) + q(`M${x} ${y - 5.5} l1.6 3.9 3.9 1.6 -3.9 1.6 -1.6 3.9 -1.6 -3.9 -3.9 -1.6 3.9 -1.6 Z`, "#fff")
  const brow = (x, s) => big(x, y + 1) + l(`M${x - 7} ${y - 9 + s * 2.5} L${x + 7} ${y - 9 - s * 2.5}`, D, 2.6)
  const foxEyes = { e1: almond, e2: side, e3: star, e4: brow }[V.fox]
  const resting = { cat: up(x1) + open(x2), fox: foxEyes(x1, -1) + foxEyes(x2, 1), panda: upward(x1) + upward(x2), dog: open(x1) + open(x2), owl: amber(x1) + amber(x2), frog: wideEye(x1) + wideEye(x2), bear: up(x1) + up(x2), bunny: lashes(x1, -1) + lashes(x2, 1) }
  const hang = smile + q(`M45 ${my - .5} h10 v4.5 a5 5 0 0 1 -10 0 Z`, "#e8766f") + l(`M50 ${my + .5} v5`, "#b84f56", 1.3)
  const panting = q(`M40 ${my - 3} q10 3 20 0 q-1 13 -10 13 q-9 0 -10 -13 Z`, "#6b2b30") + q(`M44 ${my + 5} q6 -4 12 0 q-1 5 -6 5 q-5 0 -6 -5 Z`, "#e8766f")
  const blep = smile + e(mx + 6, my + 1.5, 3.6, 3.8, "#e8766f")
  const tongue = { g1: hang, g2: panting, g3: blep, g4: smile, g5: q(`M46 ${my - 4} h8 v4 a4 4 0 0 1 -8 0 Z`, "#e8766f") + l(`M50 ${my - 3} v4`, "#b84f56", 1.1) }[V.tongue]
  const tooth = (x) => q(`M${x} ${my - .5} h5 v4 q0 2 -2 2 h-1 q-2 0 -2 -2 Z`, "#fdfaf4", 'stroke="#c9b9a6" stroke-width=".7"')
  const teeth = { t1: smile + tooth(44.6) + tooth(50.4), t2: smile, t3: q(`M42 ${my - 3} q8 2 16 0 q-1 10 -8 10 q-7 0 -8 -10 Z`, "#6b2b30") + tooth(44.8) + tooth(50.2), t4: `<g transform="translate(0 -2)">${tooth(44.6)}${tooth(50.4)}</g>` }[V.tooth]
  const restMouth = { panda: wide, dog: tongue, bunny: teeth }
  const bl = a === "dog" ? (v) => e(32, v, 4.8, 3.4, "#e8766f", 'opacity=".5"') + e(68, v, 4.8, 3.4, "#e8766f", 'opacity=".5"') : blush
  const by = a === "frog" ? 56 : Math.min(y + 11, 70)
  const tear = (x) => q(`M${x} ${y + 7} q-6 9 0 13 q6 -4 0 -13 Z`, "#6fb0d6")
  if (mood === "eager") return open(x1) + open(x2) + l(`M${x1 - 6} ${y - 11} q6 -5 12 0 M${x2 - 6} ${y - 11} q6 -5 12 0`, col, 2.2) + nose + wide + bl(by)
  if (mood === "crying") return squeeze(x1, 1) + squeeze(x2, -1) + nose + frown + tear(x1) + tear(x2) + bl(by)
  if (mood === "asleep") return down(x1) + down(x2) + nose + e(mx, my + 2, 3.5, 4, "#4a2c24") + bl(by)
  if (mood === "party") return up(x1) + up(x2) + nose + wide + bl(by)
  return resting[a] + nose + (restMouth[a] ?? smile) + bl(by)
}
const acc = { ...wear.everyday,
  dog: q("M20 36 C20 8 80 8 80 36 Q50 26 20 36 Z", "#3f7c7a") + q("M28 33 Q50 24 72 33 L74 41 Q50 33 26 41 Z", "#2f6362"),
  owl: q("M50 96 l-17 -9 v18 Z M50 96 l17 -9 v18 Z", "#c9a05a") + c(50, 96, 4.5, "#a57f3f"),
  frog: q("M14 78 Q50 104 86 78 L92 96 Q50 122 8 96 Z", "#e0b23e") + c(50, 98, 3.5, "#8a5a2c") + c(50, 108, 3.5, "#8a5a2c"),
  bear: q("M18 34 C18 2 82 2 82 34 Z", "#b5502b") + q("M15 30 Q50 22 85 30 L85 40 Q50 32 15 40 Z", "#8f3d20") + c(50, 8, 7, "#f4e7c8"),
  bunny: q("M72 30 l-16 -10 q-3 9 0 19 Z M72 30 l16 -10 q3 9 0 19 Z", "#b83a35") + c(72, 30, 5, "#8f2a26"),
}
acc.panda = () => 0
const glasses = () => `<circle cx="36" cy="55" r="11" fill="none" stroke="${V.glasses}" stroke-width="2.8"/><circle cx="64" cy="55" r="11" fill="none" stroke="${V.glasses}" stroke-width="2.8"/>` + l("M47 54 q3 -3 6 0", V.glasses, 2.6)
const PANDA = {
  glasses: () => glasses(),
  none: () => "",
  bamboo: () => l("M72 98 L84 62", "#6f9a4a", 4.5) + l("M76 86 l5 1.6 M80 74 l5 1.6", "#4f7434", 2) + e(90, 62, 8, 3.4, "#8bb45c", 'transform="rotate(-30 90 62)"') + e(79, 55, 8, 3.4, "#8bb45c", 'transform="rotate(-105 79 55)"'),
  flower: () => flower(72, 28),
  scarf: () => q("M28 80 Q50 92 72 80 L70 90 Q50 100 30 90 Z", "#3f7c7a") + q("M36 90 l-8 14 l13 -3 Z", "#3f7c7a"),
}
const HATS = new Set(["dog", "bear"])
const partyHat = q("M32 30 L50 -6 L68 30 Q50 22 32 30 Z", "#d9534f") + l("M40 15 l18 8 M45 5 l9 4", "#f4e7c8", 3) + c(50, -6, 5, "#e8b23a")
function draw(a, mood, size) {
  const id = "m" + n++
  const g = (x) => `<g transform="translate(13 8) scale(.74)">${x}</g>`
  const worn = mood === "party" && HATS.has(a) ? "" : a === "panda" ? PANDA[V.panda]() : acc[a]
  const low = a === "cat" ? worn : g(worn)
  const over = (mood === "party" ? g(partyHat) + [[12, 34, "#d9534f"], [88, 40, "#e8b23a"], [18, 16, "#3f7c7a"], [84, 18, "#7a5b86"]].map(([x, y, f]) => q(`M${x} ${y}h6v4h-6Z`, f, `transform="rotate(30 ${x} ${y})"`)).join("") : "")
    + (mood === "asleep" ? l("M76 38h8l-8 8h8 M83 27h6l-6 6h6", "#3a2d57", 2.4) : "")
    + (mood === "eager" ? l("M10 34l7 4 M90 34l-7 4 M14 20l6 7 M86 20l-6 7", "#3a2d57", 2.8) : "")
  const disc = mood === "asleep" ? "#8c8a99" : DISC[a]
  return `<svg viewBox="-2 -2 104 104" width="${size}" height="${size}"><clipPath id="${id}"><circle cx="50" cy="50" r="50"/></clipPath><g filter="url(#paint)"><g clip-path="url(#${id})">${c(50, 50, 50, disc)}${body(...SHIRT[a])}${g(skull[a]() + face(a, mood))}${low}${over}</g></g></svg>`
}

export { draw, filt, V }
