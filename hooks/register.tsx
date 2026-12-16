import type { Hook, Register, ThemeSetArgs } from 'claude-code'

import { dressFor, mascot, startMascot } from './mascot/pane'
import { PASTEL } from './themes/pastel'
import { still } from './still'
import { RETRO } from './themes/retro'
import type { ThemeDef } from './themes/types'

type Engine = Parameters<Hook<'session.start'>>[0]

const THEMES: readonly ThemeDef[] = [PASTEL, RETRO]
const OFF = 'off'
const DEFAULT_WORD = 'default'
// The person's last /tema pick, kept across sessions; unset, the defaultTheme option stands.
const STORE_KEY = 'theme'
// The defaultTheme option, read in register.
let defaultId: string = PASTEL.id
// The motion option: 'off' draws the backdrop and Mochi still.
let isStill = false

const byId = (id: string): ThemeDef | undefined => THEMES.find(t => t.id === id)
const byScene = (name: string): ThemeDef | undefined => THEMES.find(t => t.scene.name === name)

const usage = (current: string): string =>
  [
    `Tema sekarang: ${byId(current)?.label ?? 'off (tampilan bawaan)'}`,
    '',
    'Pilihan:',
    ...THEMES.map(t => `  /tema ${t.id}  →  ${t.label}`),
    `  /tema ${OFF}  →  kembali ke tampilan bawaan`,
    `  /tema ${DEFAULT_WORD}  →  kembali ke default (${byId(defaultId)?.label ?? 'off'})`,
  ].join('\n')

/** Sets a look, falling back step by step when an older build refuses style or sound. */
async function apply($: Engine, theme: ThemeDef): Promise<boolean> {
  const unpainted = theme.problems.find(line => line.startsWith("Desktop won't paint"))

  if (unpainted !== undefined) {
    $.ui.log(`cute-themes (${theme.id}): ${unpainted}`)
  }

  const attempts: ThemeSetArgs[] = [
    { ...theme.base, style: theme.style, sound: theme.sound },
    { ...theme.base, style: theme.style },
    theme.base,
  ]

  for (const look of attempts) {
    try {
      const set = await $.theme.set(look)

      return set.isDrawn
    } catch (error) {
      $.ui.log(`cute-themes (${theme.id}): ${String(error)}`)
    }
  }

  return false
}

async function saved($: Engine): Promise<string> {
  const value = await $.store.get(STORE_KEY)

  return typeof value === 'string' && (value === OFF || byId(value) !== undefined) ? value : defaultId
}

export const register: Register = (on, options) => {
  const chosen = options.defaultTheme
  defaultId = typeof chosen === 'string' && (chosen === OFF || byId(chosen) !== undefined) ? chosen : PASTEL.id
  isStill = options.motion === 'off'
  mascot(on, options.showMascot !== false, isStill)

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'tema',
      description: 'Ganti tema tampilan: pastel, retro, atau off',
      argumentHint: '[pastel|retro|off]',
      immediate: true,
    })

    const pick = await saved($)
    const theme = byId(pick)
    await dressFor($, pick)

    if (theme !== undefined && (await apply($, theme))) {
      $.ui.toast(`${theme.label} aktif ✨  (ganti: /tema)`)
    }

    // After the theme, so a mascot failure never costs the look.
    await startMascot($).catch(error => $.ui.log(`cute-themes (mochi): ${String(error)}`))

    return next(e)
  })

  on('command.run', { command: 'tema' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    const current = await saved($)

    if (arg === '') {
      return { text: usage(current), isTextDisplayOnly: true }
    }

    if (arg === DEFAULT_WORD) {
      await $.store.delete(STORE_KEY)
      const theme = byId(defaultId)
      await dressFor($, defaultId)

      if (theme === undefined) {
        await $.theme.clear()
        return { text: 'Kembali ke default: tampilan bawaan.', isTextDisplayOnly: true }
      }

      await apply($, theme)
      return { text: `Kembali ke default: ${theme.label}`, isTextDisplayOnly: true }
    }

    if (arg === OFF) {
      await $.store.set(STORE_KEY, OFF)
      await $.theme.clear()
      await dressFor($, OFF)

      return { text: 'Tema dimatikan. Ketik /tema pastel atau /tema retro untuk menyalakan lagi.', isTextDisplayOnly: true }
    }

    const theme = byId(arg)

    if (theme === undefined) {
      return { text: `Tema "${arg}" tidak ada.\n\n${usage(current)}`, isTextDisplayOnly: true }
    }

    await $.store.set(STORE_KEY, theme.id)
    await dressFor($, theme.id)
    const isDrawn = await apply($, theme)

    return {
      text: isDrawn
        ? `Tema diganti ke ${theme.label}`
        : `${theme.label} tersimpan, tapi tidak tampil di sini (terminal/editor tidak menggambar tema).`,
      isTextDisplayOnly: true,
    }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    const theme = byScene(e.props.scene)

    if (theme === undefined || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={isStill ? still(theme.scene.svg) : theme.scene.svg} alt={theme.scene.alt} isInteractive />
  })
}
