// The backdrop: a pastel sky with slow drifting clouds, soft twinkling
// sparkles and a few tiny floating hearts. Pure vector, built once.
// Each moving part has a resting place in plain markup, so it still looks
// finished when the person asked for reduced motion.

const CLOUD = 'M10 80 A30 30 0 0 1 40 45 A42 42 0 0 1 115 35 A30 30 0 0 1 165 60 A20 20 0 0 1 172 80 Z'
const SPARKLE = 'M0 -10 Q2 -2 10 0 Q2 2 0 10 Q-2 2 -10 0 Q-2 -2 0 -10 Z'
const HEART = 'M0 7 C-13 -3 -7 -14 0 -7 C7 -14 13 -3 0 7 Z'

type Cloud = { x: number; y: number; scale: number; speed: number; delay: number }

const CLOUDS: Cloud[] = [
  { x: 120, y: 120, scale: 1.6, speed: 70, delay: 0 },
  { x: 980, y: 80, scale: 1.2, speed: 90, delay: -20 },
  { x: 560, y: 300, scale: 0.9, speed: 60, delay: -35 },
  { x: 1280, y: 380, scale: 1.4, speed: 80, delay: -10 },
  { x: 220, y: 620, scale: 1.1, speed: 75, delay: -50 },
  { x: 860, y: 760, scale: 1.7, speed: 100, delay: -30 },
  { x: 1380, y: 860, scale: 0.8, speed: 65, delay: -5 },
]

const SPARKLES: [number, number, number, number][] = [
  // x, y, size, delay
  [300, 240, 1.0, 0],
  [760, 160, 0.7, -1.2],
  [1180, 230, 1.2, -2.4],
  [1480, 140, 0.8, -0.6],
  [440, 470, 0.6, -3.1],
  [1040, 540, 0.9, -1.8],
  [140, 880, 0.8, -2.9],
  [640, 900, 1.1, -0.9],
  [1220, 700, 0.7, -3.6],
  [1520, 600, 1.0, -1.5],
]

const HEARTS: [number, number, number][] = [
  // x, y, delay
  [420, 760, 0],
  [1120, 860, -6],
  [1460, 300, -11],
  [80, 380, -15],
]

const clouds = CLOUDS.map(
  (c, i) =>
    `<g transform="translate(${c.x} ${c.y}) scale(${c.scale})">` +
    `<g class="drift" style="animation-duration:${c.speed}s;animation-delay:${c.delay}s">` +
    `<path class="cloud cloud${i % 2}" d="${CLOUD}"/>` +
    `</g></g>`,
).join('')

const sparkles = SPARKLES.map(
  ([x, y, s, d]) =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    `<path class="sparkle" style="animation-delay:${d}s" d="${SPARKLE}"/>` +
    `</g>`,
).join('')

const hearts = HEARTS.map(
  ([x, y, d]) =>
    `<g transform="translate(${x} ${y})">` +
    `<path class="heart" style="animation-delay:${d}s" d="${HEART}"/>` +
    `</g>`,
).join('')

const STYLE = `
.sky0 { stop-color: #fde2ef; }
.sky1 { stop-color: #ece2fb; }
.sky2 { stop-color: #dff3ee; }
.cloud0 { fill: #ffffff; opacity: 0.85; }
.cloud1 { fill: #fff4fa; opacity: 0.8; }
.sparkle { fill: #f7b6d6; opacity: 0.7; animation: twinkle 4.5s ease-in-out infinite; }
.heart { fill: #f49cc4; opacity: 0.55; animation: float 18s ease-in-out infinite; }
.drift { animation-name: drift; animation-timing-function: ease-in-out; animation-iteration-count: infinite; animation-direction: alternate; }
@keyframes drift { from { transform: translateX(-120px); } to { transform: translateX(120px); } }
@keyframes twinkle { 0%, 100% { opacity: 0.35; } 50% { opacity: 0.9; } }
@keyframes float { 0%, 100% { transform: translateY(0px); opacity: 0.55; } 50% { transform: translateY(-40px); opacity: 0.25; } }
@media (prefers-color-scheme: dark) {
  .sky0 { stop-color: #2a2040; }
  .sky1 { stop-color: #1e1828; }
  .sky2 { stop-color: #1b2233; }
  .cloud0 { fill: #b9a6e0; opacity: 0.13; }
  .cloud1 { fill: #e7b3d3; opacity: 0.1; }
  .sparkle { fill: #fff2c9; }
  .heart { fill: #e68ab8; opacity: 0.35; }
}
`

export const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<style>${STYLE}</style>
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0.4" y2="1">
<stop offset="0" class="sky0"/>
<stop offset="0.55" class="sky1"/>
<stop offset="1" class="sky2"/>
</linearGradient>
</defs>
<rect width="1600" height="1000" fill="url(#sky)"/>
<!-- clouds -->
${clouds}
<!-- sparkles -->
${sparkles}
<!-- hearts -->
${hearts}
</svg>`

export const SCENE_ALT = 'A pastel sky with soft clouds drifting slowly, tiny sparkles and little hearts'
