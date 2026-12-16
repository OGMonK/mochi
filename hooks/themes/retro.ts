import type { ThemeColors, ThemeMessageRule } from 'claude-code'

import { makeColors } from '../make-colors.js'
import { SCENE, SCENE_ALT } from './retro-scene'
import type { ThemeDef } from './types'

// A dark-only arcade palette: night navy, neon green, coin yellow.
const made = makeColors({
  label: 'Pixel Retro',
  only: 'dark',
  codeTheme: { dark: 'dracula' },
  roles: {
    accent: '#3ee08f', // neon green
    danger: '#ff4d6d', // arcade red
    success: '#7cf05a', // 1-up green
    warning: '#ffd23f', // coin yellow
    pro: '#b46cff', // grid purple
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0f0e24',
        'surface-1': '#16153a',
        'surface-2': '#1b1a44',
        'surface-3': '#201f4c',
        'text-primary': '#f2f0e6',
        'text-secondary': '#c9c6e0',
        'text-muted': '#a29fc4',
      },
    },
  },
})

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    dark: {
      ...(made.theme.inputs.dark ?? {}),
      'bg-user-message': '#2b1b5e',
      'text-user-message': '#f2f0e6',
      'bg-assistant-message': '#101030',
      'text-assistant-message': '#f2f0e6',
    },
  },
}

// Square boxes with thick borders and a hard shadow, like an RPG dialog box.
const box: ThemeMessageRule = {
  radius: 0,
  borderWidth: 3,
  padding: 14,
  shadow: { x: 4, y: 4, blur: 0, color: '#000000' },
}

export const RETRO: ThemeDef = {
  id: 'retro',
  label: '👾 Pixel Retro',
  base: {
    colors: COLORS,
    overrideColorScheme: 'dark',
    backdrop: { scene: 'retro-night', glass: { blur: 6, opacity: 0.75 } },
  },
  style: {
    Text: { fontFamily: ['mono'], fontSize: 14, lineHeight: 22 },
    Heading: { fontFamily: ['mono'], fontWeight: 'bold', color: 'text-warning', letterSpacing: 1 },
    UserMessage: {
      ...box,
      color: 'text-user-message',
      backgroundColor: 'bg-user-message',
      borderColor: '#3ee08f',
    },
    AssistantMessage: {
      ...box,
      color: 'text-assistant-message',
      backgroundColor: 'bg-assistant-message',
      borderColor: '#ffd23f',
    },
    ToolUse: {
      color: 'text-accent',
      fontFamily: ['mono'],
      backgroundColor: 'surface-1',
      borderColor: 'border-accent',
      borderWidth: 2,
      radius: 0,
      paddingX: 10,
    },
  },
  // Chiptune: square waves, short and dry. The ambience is a faint CRT hum
  // and a rare arcade note.
  sound: {
    ambience: {
      layers: [
        { wave: 'brown', drone: true, gain: 0.03, filter: { type: 'lowpass', hz: 220 } },
        {
          wave: 'square',
          notes: ['C5', 'D5', 'E5', 'G5', 'A5'],
          scatter: 0.04,
          gain: 0.05,
          release: 0.25,
          filter: { type: 'lowpass', hz: 1800 },
        },
      ],
    },
    cues: {
      send: { layers: [{ wave: 'square', notes: ['C6'], glide: 12, release: 0.08, gain: 0.18 }] },
      tool: { layers: [{ wave: 'square', notes: ['E7'], release: 0.03, gain: 0.04 }] },
      done: { layers: [{ wave: 'square', notes: ['C5', 'E5', 'G5', 'C6'], step: 0.07, release: 0.15, gain: 0.2 }] },
      ask: { layers: [{ wave: 'square', notes: ['A5', 'A5'], step: 0.12, release: 0.08, gain: 0.18 }] },
      error: { layers: [{ wave: 'square', notes: ['C4'], glide: -12, release: 0.3, gain: 0.2 }] },
      compact: { layers: [{ wave: 'triangle', notes: ['G5', 'E5', 'C5'], step: 0.06, release: 0.12, gain: 0.2 }] },
      click: { layers: [{ wave: 'square', notes: ['C5', 'D5', 'E5', 'G5', 'A5', 'C6'], release: 0.1, gain: 0.14 }] },
    },
  },
  scene: { name: 'retro-night', svg: SCENE, alt: SCENE_ALT },
  problems: made.problems,
}
