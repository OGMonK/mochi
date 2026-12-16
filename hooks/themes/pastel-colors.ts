import type { ThemeColors } from 'claude-code'

import { makeColors } from '../make-colors.js'

// Pink cream by day, lavender night by night.
const made = makeColors({
  label: 'Pastel Cloud',
  roles: {
    accent: '#c2569b', // candy pink
    danger: '#d0505f', // soft red
    success: '#4f9a78', // mint
    warning: '#c98a2e', // honey
    pro: '#8a6cc9', // lavender
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#fbeff4',
        'surface-1': '#fdf5f8',
        'surface-2': '#fffafc',
        'text-primary': '#3b2a3f',
        'text-secondary': '#5e4a63',
        'text-muted': '#76627c',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1e1828',
        'surface-1': '#251e31',
        'surface-2': '#2b2338',
        'surface-3': '#30283e',
        'text-primary': '#f6ecf7',
        'text-secondary': '#d8c8dc',
        'text-muted': '#b5a3bc',
      },
    },
  },
})

// Message colors that follow light and dark. makeColors doesn't take these,
// so they are added to its result.
const light = made.theme.inputs.light ?? {}
const dark = made.theme.inputs.dark ?? {}

export const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: {
      ...light,
      'bg-user-message': '#ffd6e7',
      'text-user-message': '#3b2a3f',
      'bg-assistant-message': '#fffaf3',
      'text-assistant-message': '#3b2a3f',
    },
    dark: {
      ...dark,
      'bg-user-message': '#4a2f4f',
      'text-user-message': '#fbe9f3',
      'bg-assistant-message': '#2a2236',
      'text-assistant-message': '#f6ecf7',
    },
  },
}

export const COLOR_PROBLEMS: string[] = made.problems
