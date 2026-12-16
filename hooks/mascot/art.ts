// Mochi, the mascot: an original little coral blob with a sparkle antenna.
// Two drawings of the same character, one per theme: soft vector for Pastel
// Cloud and a 16x16 pixel sprite for Pixel Retro. Every mood is built once.

import type { MoodKind } from '../../types'

export type { MoodKind }

export const MOODS: readonly MoodKind[] = ['idle', 'thinking', 'tool', 'done', 'error', 'sleepy', 'hungry', 'sick']

// ── Pastel: soft vector ─────────────────────────────────────────────

const INK = '#3b2a3f'

const PASTEL_FACE: Record<MoodKind, string> = {
  idle:
    `<ellipse cx="46" cy="72" rx="4.5" ry="5.5" fill="${INK}"/><ellipse cx="74" cy="72" rx="4.5" ry="5.5" fill="${INK}"/>` +
    `<circle cx="47.5" cy="70" r="1.6" fill="#ffffff"/><circle cx="75.5" cy="70" r="1.6" fill="#ffffff"/>` +
    `<path d="M54 85 Q60 91 66 85" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
  thinking:
    `<ellipse cx="49" cy="68" rx="4" ry="5" fill="${INK}"/><ellipse cx="77" cy="68" rx="4" ry="5" fill="${INK}"/>` +
    `<circle cx="50.5" cy="66" r="1.4" fill="#ffffff"/><circle cx="78.5" cy="66" r="1.4" fill="#ffffff"/>` +
    `<circle cx="62" cy="88" r="3.2" fill="${INK}"/>` +
    `<circle class="dot d1" cx="94" cy="34" r="3" fill="#c9b6f2"/>` +
    `<circle class="dot d2" cx="103" cy="23" r="4" fill="#c9b6f2"/>` +
    `<circle class="dot d3" cx="113" cy="10" r="5.5" fill="#c9b6f2"/>`,
  tool:
    `<path d="M39 64 L52 67" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path d="M81 64 L68 67" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` +
    `<ellipse cx="46" cy="73" rx="4" ry="4.5" fill="${INK}"/><ellipse cx="74" cy="73" rx="4" ry="4.5" fill="${INK}"/>` +
    `<path d="M55 87 H65" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path class="sweat" d="M97 46 Q101 53 97 56 Q93 53 97 46 Z" fill="#9ad4ff"/>`,
  done:
    `<path d="M40 74 L46 68 L52 74" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M68 74 L74 68 L80 74" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M50 83 Q60 97 70 83 Z" fill="${INK}"/><path d="M55 89 Q60 94 65 89 Z" fill="#ff8fb1"/>` +
    `<path class="spark s1" d="M18 30 Q19.5 36 26 37.5 Q19.5 39 18 45 Q16.5 39 10 37.5 Q16.5 36 18 30 Z" fill="#ffd36b"/>` +
    `<path class="spark s2" d="M104 44 Q105 48 109 49 Q105 50 104 54 Q103 50 99 49 Q103 48 104 44 Z" fill="#ffb3d1"/>` +
    `<path class="spark s3" d="M98 14 Q99 18 103 19 Q99 20 98 24 Q97 20 93 19 Q97 18 98 14 Z" fill="#c9b6f2"/>`,
  error:
    `<path d="M41 67 L51 72 L41 77" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M79 67 L69 72 L79 77" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M50 89 Q55 84 60 89 Q65 94 70 89" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>` +
    `<path class="swirl" d="M60 10 a5 5 0 1 1 -5 5 a8 8 0 1 1 8 8" stroke="#b5a3bc" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  sleepy:
    `<path d="M40 73 Q46 77 52 73" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>` +
    `<path d="M68 73 Q74 77 80 73" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>` +
    `<ellipse cx="60" cy="88" rx="3" ry="3.6" fill="${INK}"/>` +
    `<path class="zz z1" d="M88 40 h7 l-7 7 h7" stroke="#8a6cc9" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path class="zz z2" d="M98 26 h9 l-9 9 h9" stroke="#8a6cc9" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path class="zz z3" d="M106 8 h11 l-11 11 h11" stroke="#8a6cc9" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  hungry:
    `<ellipse cx="46" cy="70" rx="5" ry="6" fill="${INK}"/><ellipse cx="74" cy="70" rx="5" ry="6" fill="${INK}"/>` +
    `<circle cx="47.8" cy="67.5" r="2" fill="#ffffff"/><circle cx="75.8" cy="67.5" r="2" fill="#ffffff"/>` +
    `<circle cx="44.5" cy="72.5" r="1" fill="#ffffff"/><circle cx="72.5" cy="72.5" r="1" fill="#ffffff"/>` +
    `<path d="M53 85 Q60 93 67 85 Z" fill="${INK}"/>` +
    `<path class="drool" d="M65 88 Q67 94 65 96 Q63 94 65 88 Z" fill="#9ad4ff"/>` +
    `<circle cx="95" cy="38" r="2.5" fill="#ffffff" opacity="0.9"/>` +
    `<circle cx="101" cy="30" r="3.5" fill="#ffffff" opacity="0.9"/>` +
    `<circle class="dream" cx="106" cy="14" r="12" fill="#ffffff" opacity="0.95"/>` +
    `<path class="dream" d="M106 6 L114 19 H98 Z" fill="#fffaf3" stroke="#d8c8dc" stroke-width="1" stroke-linejoin="round"/>` +
    `<rect class="dream" x="102" y="14" width="8" height="5" fill="#3b2a3f"/>`,
  sick:
    `<path d="M40 72 H52" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path d="M68 72 H80" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path d="M42 66 L50 69" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="M78 66 L70 69" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="M52 89 Q56 86 60 89 Q64 92 68 89" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
    `<ellipse cx="60" cy="74" rx="38" ry="30" fill="#9fd8b4" opacity="0.22"/>` +
    `<g transform="rotate(-30 80 50)"><rect x="70" y="46" width="20" height="8" rx="3" fill="#ffe3c8" stroke="#e0b89a" stroke-width="1"/>` +
    `<rect x="77" y="46" width="6" height="8" fill="#f5cba8"/></g>` +
    `<path class="sweat" d="M30 50 Q33 56 30 58 Q27 56 30 50 Z" fill="#9ad4ff"/>`,
}

// Soft moves, drawn in small steps on an 8-a-second beat rather than every
// frame: they still read as a gentle bounce and cost far less to draw.
const PASTEL_MOTION: Record<MoodKind, string> = {
  idle: 'animation: bob 3.2s steps(13) infinite;',
  thinking: 'animation: tilt 2.8s steps(11) infinite;',
  tool: 'animation: bob 1.1s steps(4) infinite;',
  done: 'animation: hop 1.4s steps(4) infinite;',
  error: 'animation: wobble 2.4s steps(6) infinite;',
  sleepy: 'animation: bob 5s steps(20) infinite;',
  hungry: 'animation: tilt 3.6s steps(14) infinite;',
  sick: 'animation: wobble 4.5s steps(12) infinite;',
}

const PASTEL_STYLE = (mood: MoodKind) => `
.body { ${PASTEL_MOTION[mood]} transform-origin: 60px 100px; }
.spark-top { animation: glow 2.4s steps(10) infinite; transform-origin: 60px 16px; }
.dot { opacity: 0.25; animation: think 2.4s steps(10) infinite; }
.d2 { animation-delay: 0.375s; }
.d3 { animation-delay: 0.75s; }
.spark { animation: glow 1.6s steps(6) infinite; }
.s2 { animation-delay: 0.5s; }
.s3 { animation-delay: 1s; }
.sweat { animation: drip 1.8s steps(14) infinite; }
.swirl { animation: spin 3s steps(24) infinite; transform-origin: 60px 16px; }
.zz { opacity: 0; animation: snooze 3.6s steps(14) infinite; }
.z2 { animation-delay: 1.25s; }
.z3 { animation-delay: 2.375s; }
.drool { animation: drip 2.6s steps(21) infinite; }
.dream { animation: think 3s steps(12) infinite; }
@keyframes snooze { 0% { opacity: 0; transform: translateY(4px); } 40% { opacity: 1; } 100% { opacity: 0; transform: translateY(-6px); } }
@keyframes bob { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4px); } }
@keyframes hop { 0%, 100% { transform: translateY(0px); } 30% { transform: translateY(-10px); } 60% { transform: translateY(0px); } }
@keyframes tilt { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-5deg); } }
@keyframes wobble { 0%, 100% { transform: rotate(0deg); } 25% { transform: rotate(-4deg); } 75% { transform: rotate(4deg); } }
@keyframes glow { 0%, 100% { opacity: 0.6; transform: scale(0.9); } 50% { opacity: 1; transform: scale(1.1); } }
@keyframes think { 0%, 100% { opacity: 0.25; } 50% { opacity: 1; } }
@keyframes drip { 0% { transform: translateY(0px); opacity: 1; } 100% { transform: translateY(10px); opacity: 0; } }
@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
`

const pastel = (mood: MoodKind) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
<style>${PASTEL_STYLE(mood)}</style>
<defs>
<radialGradient id="skin" cx="0.4" cy="0.35" r="0.75">
<stop offset="0" stop-color="#ffd2bf"/>
<stop offset="1" stop-color="#f4977a"/>
</radialGradient>
</defs>
<ellipse cx="60" cy="112" rx="30" ry="4" fill="#3b2a3f" opacity="0.12"/>
<g class="body">
<path d="M60 38 Q58 28 60 20" stroke="#f4977a" stroke-width="3" fill="none" stroke-linecap="round"/>
<path class="spark-top" d="M60 8 Q61.6 14.4 68 16 Q61.6 17.6 60 24 Q58.4 17.6 52 16 Q58.4 14.4 60 8 Z" fill="#ffd36b"/>
<ellipse cx="45" cy="106" rx="9" ry="5" fill="#e98468"/>
<ellipse cx="75" cy="106" rx="9" ry="5" fill="#e98468"/>
<ellipse cx="20" cy="80" rx="7" ry="5.5" fill="#f4977a" transform="rotate(-25 20 80)"/>
<ellipse cx="100" cy="80" rx="7" ry="5.5" fill="#f4977a" transform="rotate(25 100 80)"/>
<path d="M60 36 C88 36 100 56 100 74 C100 94 84 106 60 106 C36 106 20 94 20 74 C20 56 32 36 60 36 Z" fill="url(#skin)"/>
<ellipse cx="44" cy="52" rx="9" ry="5" fill="#ffffff" opacity="0.55" transform="rotate(-20 44 52)"/>
<ellipse cx="36" cy="82" rx="7" ry="4" fill="#ff8fb1" opacity="0.7"/>
<ellipse cx="84" cy="82" rx="7" ry="4" fill="#ff8fb1" opacity="0.7"/>
${PASTEL_FACE[mood]}
</g>
</svg>`

// ── Retro: 16x16 pixel sprite ───────────────────────────────────────

// O outline, B body, W shine, F foot shade, Y spark.
const SPRITE = [
  '........Y.......',
  '.......YYY......',
  '........Y.......',
  '........O.......',
  '.....OOOOOOO....',
  '....OBBBBBBBO...',
  '...OBWWBBBBBBO..',
  '...OBWBBBBBBBO..',
  '..OBBBBBBBBBBBO.',
  '..OBBBBBBBBBBBO.',
  '..OBBBBBBBBBBBO.',
  '..OBBBBBBBBBBBO.',
  '...OBBBBBBBBBO..',
  '....OOBBBBBOO...',
  '....OFFO.OFFO...',
  '.....OO...OO....',
]

const RETRO_COLORS: Record<string, string> = {
  O: '#1a1240',
  B: '#ff8a65',
  W: '#ffd0bd',
  F: '#d9623f',
  Y: '#ffd23f',
}

type Px = readonly [number, number, string]

const E = '#0f0e24' // eyes and mouth
const K = '#ff4d6d' // cheeks
const cheeks: Px[] = [[4, 11, K], [12, 11, K]]

const RETRO_FACE: Record<MoodKind, { face: Px[]; extra: string }> = {
  idle: {
    face: [[6, 8, E], [6, 9, E], [10, 8, E], [10, 9, E], [7, 11, E], [8, 12, E], [9, 11, E], ...cheeks],
    extra: '',
  },
  thinking: {
    face: [[7, 8, E], [11, 8, E], [8, 11, E], ...cheeks],
    extra: '<g class="dots"><rect class="d1" x="12" y="3" width="1" height="1" fill="#b46cff"/><rect class="d2" x="13" y="1" width="1" height="1" fill="#b46cff"/><rect class="d3" x="14" y="0" width="2" height="1" fill="#b46cff"/></g>',
  },
  tool: {
    face: [[5, 9, E], [6, 9, E], [10, 9, E], [11, 9, E], [5, 8, E], [11, 8, E], [7, 11, E], [8, 11, E], [9, 11, E], ...cheeks],
    extra: '<rect class="sweat" x="13" y="5" width="1" height="2" fill="#7fd6ff"/>',
  },
  done: {
    face: [[5, 9, E], [6, 8, E], [7, 9, E], [9, 9, E], [10, 8, E], [11, 9, E], [6, 11, E], [7, 12, E], [8, 12, E], [9, 12, E], [10, 11, E], ...cheeks],
    extra: '<g class="spark"><rect x="1" y="2" width="1" height="1" fill="#ffd23f"/><rect x="14" y="6" width="1" height="1" fill="#3ee08f"/><rect x="0" y="9" width="1" height="1" fill="#b46cff"/></g>',
  },
  error: {
    face: [[5, 8, E], [7, 8, E], [6, 9, E], [5, 10, E], [7, 10, E], [9, 8, E], [11, 8, E], [10, 9, E], [9, 10, E], [11, 10, E], [6, 12, E], [7, 11, E], [8, 12, E], [9, 11, E], [10, 12, E]],
    extra: '',
  },
  sleepy: {
    face: [[5, 9, E], [6, 9, E], [10, 9, E], [11, 9, E], [8, 11, E], ...cheeks],
    extra:
      '<g class="zz"><rect x="12" y="2" width="3" height="1" fill="#b46cff"/><rect x="13" y="3" width="1" height="1" fill="#b46cff"/><rect x="12" y="4" width="3" height="1" fill="#b46cff"/></g>',
  },
  hungry: {
    face: [[6, 8, E], [6, 9, E], [10, 8, E], [10, 9, E], [7, 11, E], [8, 11, E], [9, 11, E], [8, 12, E], ...cheeks],
    extra: '<rect class="sweat" x="9" y="12" width="1" height="2" fill="#7fd6ff"/>',
  },
  sick: {
    face: [[5, 9, E], [6, 9, E], [10, 9, E], [11, 9, E], [6, 12, E], [7, 11, E], [8, 12, E], [9, 11, E], [10, 12, E]],
    extra:
      '<rect x="3" y="5" width="11" height="8" fill="#7cf05a" opacity="0.18"/><rect x="11" y="4" width="3" height="1" fill="#ffe3c8"/><rect x="12" y="3" width="1" height="3" fill="#ffe3c8"/>',
  },
}

const RETRO_MOTION: Record<MoodKind, string> = {
  idle: 'animation: rbob 2s steps(1) infinite;',
  thinking: 'animation: rbob 3s steps(1) infinite;',
  tool: 'animation: rbob 1s steps(1) infinite;',
  done: 'animation: rhop 1.2s steps(1) infinite;',
  error: 'animation: rshake 1.6s steps(1) infinite;',
  sleepy: 'animation: rbob 4s steps(1) infinite;',
  hungry: 'animation: rbob 2.4s steps(1) infinite;',
  sick: 'animation: rshake 3s steps(1) infinite;',
}

const RETRO_STYLE = (mood: MoodKind) => `
.body { ${RETRO_MOTION[mood]} }
.d1, .d2, .d3 { opacity: 0.2; animation: rthink 2.4s steps(1) infinite; }
.d2 { animation-delay: 0.6s; }
.d3 { animation-delay: 1.2s; }
.sweat { animation: rdrip 2s steps(2) infinite; }
.spark { animation: rspark 1.6s steps(1) infinite; }
.zz { animation: rspark 2.4s steps(1) infinite; }
@keyframes rbob { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-1px); } }
@keyframes rhop { 0%, 100% { transform: translateY(0px); } 40% { transform: translateY(-2px); } }
@keyframes rshake { 0%, 100% { transform: translateX(0px); } 50% { transform: translateX(1px); } }
@keyframes rthink { 0%, 100% { opacity: 0.2; } 40% { opacity: 1; } }
@keyframes rdrip { from { transform: translateY(0px); } to { transform: translateY(2px); } }
@keyframes rspark { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
`

const pixels = (list: readonly Px[]) =>
  list.map(([x, y, c]) => `<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"/>`).join('')

const spritePixels: Px[] = SPRITE.flatMap((row, y) =>
  [...row].flatMap((ch, x) => {
    const color = RETRO_COLORS[ch]
    return color === undefined ? [] : [[x, y, color] as const]
  }),
)

const retro = (mood: MoodKind) => {
  const { face, extra } = RETRO_FACE[mood]
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 18 18" width="120" height="120" shape-rendering="crispEdges">
<style>${RETRO_STYLE(mood)}</style>
<rect x="3" y="16" width="10" height="1" fill="#000000" opacity="0.35"/>
<g class="body">${pixels(spritePixels)}${pixels(face)}</g>
${extra}
</svg>`
}

// Built once: two themes times five moods.
const build = (draw: (mood: MoodKind) => string) =>
  Object.fromEntries(MOODS.map(mood => [mood, draw(mood)])) as Record<MoodKind, string>

export const ART: Record<'pastel' | 'retro', Record<MoodKind, string>> = {
  pastel: build(pastel),
  retro: build(retro),
}

// The terminal draws no Svg: a face in text instead.
export const TEXT_FACE: Record<MoodKind, string> = {
  idle: '(｡•ᴗ•｡)',
  thinking: '(｡•_•｡)?..',
  tool: '(•̀ᴗ•́)و',
  done: '(＾▽＾)✧',
  error: '(×﹏×)',
  sleepy: '(－_－) zzZ',
  hungry: '(｡◕ᴗ◕｡)🍙?',
  sick: '(＞﹏＜)🤒',
}
