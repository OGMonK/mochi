/** Mochi's moods: the first five follow Claude's turn, the last three its stats. */
export type MoodKind = 'idle' | 'thinking' | 'tool' | 'done' | 'error' | 'sleepy' | 'hungry' | 'sick'

/** What Mochi is doing now; `seq` tells a newer mood from an older one. */
export type Mood = { kind: MoodKind; tool?: string; seq: number }

/** The theme the mascot is drawn for: a theme id, or 'off'. */
export type ThemeId = string

/**
 * Mochi's stats, 0 to 100. Energy and food are absent until the account
 * reports a usage-limit reading (subscription only).
 */
export type Stats = {
  /** 100 minus the 5-hour limit's use, or the weekly one's on a plan with no 5-hour limit. */
  energy?: number
  energyResetsAt?: string
  /** Which limit energy reads: absent or 'five_hour', else 'seven_day'. */
  energyFrom?: 'five_hour' | 'seven_day'
  /** 100 minus the weekly limit's use; absent when energy already reads it. */
  food?: number
  foodResetsAt?: string
  /** The context window's fill, 0 to 100. */
  contextPct?: number
  /** Errors not yet made up for by a good turn. */
  errors: number
  health: number
  happy: number
}

declare module 'claude-code' {
  interface PluginState {
    'cute-themes': {
      mood: Shaped<Mood>
      theme: Shaped<ThemeId>
      stats: Shaped<Stats>
    }
  }
}
