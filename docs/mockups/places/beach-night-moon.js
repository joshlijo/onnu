// Beach night, tall: the hanging bulb's glow reads as a second sun and the moon sits behind the
// opponent panel (9 Dec 2026, Joshua's S23 look at W10). Options: the bulb's light goes and the moon
// takes its place on the right, beside the panel. Loaded after beach-tall-four.js (its helpers).

function nightMoonBeach(o) {
  const b = BEACH_BASE
  const { mx, my, r, track, unlit } = o
  let art = `<rect width="390" height="844" fill="#2e2a4f"/>`
  art += seaScene(
    [['#141c3d', 140], ['#1d2a55', 205], ['#2a3b6e', HORIZON]],
    [['#14284a', HORIZON], ['#0f2040', 330]],
    {
      sky: P(blob(mx, my, r * 2.1, r * 2.1, 3, 61, 20), '#f6efd0', 'opacity=".13"') + P(blob(mx, my, r, r, 0.8, 62, 20), '#f6efd0') + P(blob(mx + 10, my - 6, r * 0.22, r * 0.19, 1, 63), '#e6dcb4') + stars(40, 10, 10, 370, 220, 66, '#fff7d6', 2.4),
      sea:
        (track ? S(marks(mx - 28, HORIZON + 6, 56, 160, 22, 65, 24, 0, 0.04), '#f6efd0', 3, 'opacity=".7"') : '') +
        `<g fill="#ffcf6b">${Array.from({ length: 22 }, (_, i) => `<circle class="${i % 4 ? '' : 'tw'}" cx="${14 + i * 17 + ((i * 37) % 7)}" cy="${HORIZON + 2 + ((i * 13) % 4)}" r="${1.2 + (i % 3) * 0.6}" opacity="${0.5 + (i % 4) * 0.12}"/>`).join('')}</g>` +
        P(rough([[60, HORIZON + 30], [130, HORIZON + 26], [124, HORIZON + 38], [66, HORIZON + 40]], 1, 21), '#0a1530') + `<circle cx="96" cy="${HORIZON + 22}" r="3.5" fill="#ffcf6b"/>`,
    }
  )
  art += windowFrame('#4d3328', '#8a5a3b') + aJasmine(26, -10, '#fff6dc', '#4d6a3a')
  art += beachLedge('#6b4a3a', '#4d352c', '#241f42', '#f0b866', 0.5) + heroCoconuts('#3b2314')
  const bulb = unlit
    ? `<g class="sway" style="transform-origin:290px 0px"><path d="M290 0V118" stroke="#1a1530" stroke-width="3"/>${P(blob(290, 136, 14, 18, 1, 72), '#3a3350')}</g>`
    : ''
  const life = bulb + beachWave('#ffe9c4', b - 22) + beachCurtain('#6f4a6a', '#573a55', '#4a2f48', '#7d5a78', 18)
  return { art, life }
}
const MOON_OPTIONS = [
  ['A', 'Bulb gone. A smaller moon exactly where the glow was, beside the panel, with a moon track on the sea.', { mx: 305, my: 118, r: 20, track: true, unlit: false }],
  ['B', 'Bulb gone. The moon lower, in the open sky under the panel, a little bigger, with the track under it.', { mx: 300, my: 205, r: 25, track: true, unlit: false }],
  ['C', 'The bulb stays on its cord but unlit, no glow. Moon as A, with the track.', { mx: 305, my: 118, r: 20, track: true, unlit: true }],
]
