import type { ThemeMessageRule } from 'claude-code'

import { COLOR_PROBLEMS, COLORS } from './pastel-colors'
import { SCENE, SCENE_ALT } from './pastel-scene'
import type { ThemeDef } from './types'

// Round, soft bubbles. Colors are the mode-aware message names from pastel-colors.ts.
const userBubble: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  fontFamily: ['cursive'],
  fontSize: 16,
  lineHeight: 24,
  radius: [20, 20, 6, 20], // the small corner reads as a speech-bubble tail
  padding: 14,
  paddingX: 18,
  shadow: { y: 3, blur: 10, color: '#c2569b33' },
}

export const PASTEL: ThemeDef = {
  id: 'pastel',
  label: '☁️ Pastel Cloud',
  base: {
    colors: COLORS,
    backdrop: { scene: 'pastel-sky', glass: { blur: 18 } },
  },
  style: {
    Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 24 },
    Heading: { fontFamily: ['cursive'], fontWeight: 'bold', color: 'text-accent' },
    UserMessage: [
      { ...userBubble, rotate: -0.8 },
      { ...userBubble, rotate: 0.6 },
    ],
    AssistantMessage: {
      color: 'text-assistant-message',
      backgroundColor: 'bg-assistant-message',
      radius: 18,
      padding: 16,
      borderColor: 'border-pro',
      borderWidth: 1,
      shadow: { y: 2, blur: 8, color: '#8a6cc922' },
    },
    ToolUse: { color: 'text-secondary', backgroundColor: 'surface-1', radius: 12, paddingX: 10 },
  },
  // Quiet and sparse: a faint breeze, a rare chime, and small cues.
  sound: {
    ambience: {
      layers: [
        { wave: 'pink', drone: true, gain: 0.06, filter: { type: 'lowpass', hz: 500, to: 900 } },
        { wave: 'bell', notes: ['C6', 'E6', 'G6', 'A6', 'C7'], scatter: 0.05, gain: 0.1, release: 2.5 },
      ],
      reverb: 0.4,
    },
    cues: {
      send: { layers: [{ wave: 'sine', notes: [660], glide: 7, attack: 0.002, release: 0.12, gain: 0.3 }] },
      tool: { layers: [{ wave: 'sine', notes: ['A6'], release: 0.06, gain: 0.06 }] },
      done: { layers: [{ wave: 'bell', notes: ['C6', 'E6', 'G6'], step: 0.09, release: 1.2, gain: 0.3 }], reverb: 0.3 },
      ask: { layers: [{ wave: 'triangle', notes: ['G5', 'C6'], step: 0.12, release: 0.4, gain: 0.25 }] },
      error: { layers: [{ wave: 'triangle', notes: ['E5', 'C5'], step: 0.15, release: 0.5, gain: 0.25 }] },
      click: { layers: [{ wave: 'bell', notes: ['C6', 'D6', 'E6', 'G6', 'A6', 'C7'], release: 1, gain: 0.2 }] },
    },
  },
  scene: { name: 'pastel-sky', svg: SCENE, alt: SCENE_ALT },
  problems: COLOR_PROBLEMS,
}
