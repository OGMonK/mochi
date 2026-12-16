// The Pixel Retro backdrop: a low-resolution night drawn in square pixels,
// scaled up with crisp edges. A banded sky, twinkling stars, a striped
// pixel sun, two rows of stepped mountains, a scrolling grid floor,
// drifting pixel clouds and CRT scanlines over it all.
// Movement uses steps() so it moves like an old game, and stays slow.
// To stay light, every change lands on a shared one-second beat: the
// twinkling stars move as two groups, not one by one, and the clouds step
// every two seconds, so the window repaints about once a second rather than
// many times a second.

const W = 320
const H = 200
const HORIZON = 132

// Sky bands, darkest at the top, like a dithered gradient.
const SKY = ['#0f0e24', '#141332', '#1a1740', '#221d55', '#2e2166', '#3d2572', '#55297a']
const bandH = Math.ceil(HORIZON / SKY.length)
const sky = SKY.map((c, i) => `<rect x="0" y="${i * bandH}" width="${W}" height="${bandH}" fill="${c}"/>`).join('')

// Stars: fixed pseudo-random spots, so the scene is the same every time.
let seed = 7
const rand = () => {
  seed = (seed * 9301 + 49297) % 233280
  return seed / 233280
}
// Steady stars, plus two twinkling groups that take turns, so only two
// things animate.
const stars: string[] = []
const twinkleA: string[] = []
const twinkleB: string[] = []
for (let i = 0; i < 46; i++) {
  const x = Math.floor(rand() * W)
  const y = Math.floor(rand() * (HORIZON - 40))
  const big = rand() > 0.85
  const tw = rand() > 0.6
  const group = rand() > 0.5 ? twinkleA : twinkleB
  const star = `<rect x="${x}" y="${y}" width="${big ? 2 : 1}" height="${big ? 2 : 1}" fill="${big ? '#ffd23f' : '#f2f0e6'}"/>`
  ;(tw ? group : stars).push(star)
}

// A striped pixel sun, cut from rows of rects.
const SUN_X = 232
const SUN_Y = 118
const SUN_R = 30
const sunRows: string[] = []
for (let dy = -SUN_R; dy <= 0; dy++) {
  const half = Math.round(Math.sqrt(SUN_R * SUN_R - dy * dy))
  const depth = (dy + SUN_R) / SUN_R
  // Gaps grow toward the bottom, the classic striped sun.
  if (depth > 0.55 && Math.abs(dy) % 4 === 0) continue
  const color = depth < 0.35 ? '#ffd23f' : depth < 0.7 ? '#ff9f43' : '#ff4d6d'
  sunRows.push(`<rect x="${SUN_X - half}" y="${SUN_Y + dy}" width="${half * 2}" height="1" fill="${color}"/>`)
}

// Stepped mountains: columns 4 pixels wide with heights from a sum of waves.
const mountains = (base: number, amp: number, freq: number, phase: number, color: string) => {
  const cols: string[] = []
  for (let x = 0; x < W; x += 4) {
    const h = Math.round((Math.sin(x * freq + phase) * 0.6 + Math.sin(x * freq * 2.3 + phase * 1.7) * 0.4 + 1) * amp)
    cols.push(`<rect x="${x}" y="${base - h}" width="4" height="${h}" fill="${color}"/>`)
  }
  return cols.join('')
}

// The grid floor: fixed vertical rays and horizontal lines that scroll toward
// the viewer in steps.
const rays: string[] = []
for (let i = -10; i <= 10; i++) {
  const x2 = W / 2 + i * 40
  rays.push(`<line x1="${W / 2 + i * 6}" y1="${HORIZON}" x2="${x2}" y2="${H}"/>`)
}
const rows: string[] = []
for (let y = HORIZON + 4; y < H + 8; y += 8) {
  rows.push(`<rect x="0" y="${y}" width="${W}" height="1"/>`)
}

// Pixel clouds: a few stacked rects each.
const cloud = (x: number, y: number, s: number, dur: number, delay: number) =>
  `<g transform="translate(${x} ${y})"><g class="drift d${dur}" style="animation-duration:${dur}s;animation-delay:${delay}s">` +
  `<rect x="${4 * s}" y="0" width="${10 * s}" height="${2 * s}"/>` +
  `<rect x="${2 * s}" y="${2 * s}" width="${16 * s}" height="${2 * s}"/>` +
  `<rect x="0" y="${4 * s}" width="${22 * s}" height="${2 * s}"/>` +
  `</g></g>`

// Each cloud takes one step every two seconds (duration / steps = 2), on the beat.
const clouds = [cloud(30, 30, 2, 80, 0), cloud(150, 54, 1, 60, -20), cloud(260, 20, 1, 70, -46)].join('')

const STYLE = `
.tw { animation: twinkle 4s steps(1) infinite; }
.twb { animation-delay: -2s; }
.drift { animation-name: drift; animation-timing-function: steps(30); animation-iteration-count: infinite; animation-direction: alternate; }
.drift.d80 { animation-timing-function: steps(40); }
.drift.d70 { animation-timing-function: steps(35); }
.clouds rect { fill: #6b4fa8; opacity: 0.55; }
.floor line { stroke: #b46cff; stroke-width: 1; opacity: 0.55; }
.floor rect { fill: #b46cff; opacity: 0.45; }
.scroll { animation: scroll 4s steps(4) infinite; }
@keyframes twinkle { 0% { opacity: 1; } 50% { opacity: 0.25; } 100% { opacity: 0.25; } }
@keyframes drift { from { transform: translateX(-30px); } to { transform: translateX(30px); } }
@keyframes scroll { from { transform: translateY(0px); } to { transform: translateY(8px); } }
`

export const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges">
<style>${STYLE}</style>
<defs>
<pattern id="scan" width="4" height="2" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000000" opacity="0.22"/></pattern>
<clipPath id="ground"><rect x="0" y="${HORIZON}" width="${W}" height="${H - HORIZON}"/></clipPath>
</defs>
<!-- sky -->
${sky}
<!-- stars -->
${stars.join('')}
<g class="tw">${twinkleA.join('')}</g>
<g class="tw twb">${twinkleB.join('')}</g>
<!-- sun -->
${sunRows.join('')}
<!-- clouds -->
<g class="clouds">${clouds}</g>
<!-- mountains -->
${mountains(HORIZON, 14, 0.035, 1.2, '#2b1b5e')}
${mountains(HORIZON, 8, 0.06, 3.4, '#1a1240')}
<!-- floor -->
<rect x="0" y="${HORIZON}" width="${W}" height="${H - HORIZON}" fill="#0b0a1c"/>
<g class="floor" clip-path="url(#ground)">
${rays.join('')}
<g class="scroll">${rows.join('')}</g>
</g>
<rect x="0" y="${HORIZON}" width="${W}" height="1" fill="#ff4d6d"/>
<!-- scanlines -->
<rect width="${W}" height="${H}" fill="url(#scan)"/>
</svg>`

export const SCENE_ALT = 'A pixel art night: banded purple sky, twinkling stars, a striped sun over stepped mountains and a glowing grid floor'
