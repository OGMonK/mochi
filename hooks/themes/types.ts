import type { ThemeSetArgs, ThemeSound, ThemeStyle } from 'claude-code'

/** One look the /tema command can switch to. */
export type ThemeDef = {
  /** What the person types after /tema. */
  id: string
  /** The name shown in messages and the toast. */
  label: string
  /** Colors, backdrop and color scheme: the part every build takes. */
  base: ThemeSetArgs
  /** Message bubbles; an older build may refuse it. */
  style: ThemeStyle
  /** Ambience and cues; an older build may refuse it. */
  sound: ThemeSound
  /** The backdrop scene's name, its SVG and its description. */
  scene: { name: string; svg: string; alt: string }
  /** makeColors' contrast notes, to catch a palette Desktop won't paint. */
  problems: string[]
}
