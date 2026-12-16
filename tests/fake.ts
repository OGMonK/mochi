import type { TestBody } from 'claude-code/testing'
import type { ThemeSetArgs } from 'claude-code'

type RateLimit = { kind: string; percentUsed: number; resetsAt?: string }

/** 16 Dec 2026, 10:00 local time. */
export const NOW = new Date(2026, 11, 16, 10, 0).getTime()

/**
 * Hooks that stand for the engine: an in-memory store, a fixed clock, a usage
 * reading, and records of every look, pane and toast the mod asks for.
 */
export function fakeEngine(
  on: Parameters<TestBody>[1],
  options: { stored?: Record<string, unknown>; rateLimits?: RateLimit[]; contextPct?: number } = {},
) {
  const store = new Map<string, unknown>(Object.entries(options.stored ?? {}))
  const looks: ThemeSetArgs[] = []
  const commands: string[] = []
  const opened: string[] = []
  const closed: string[] = []
  const toasts: string[] = []
  let clears = 0

  on('store.get', (_, e) => ({ value: store.get(e.key) }))
  on('store.set', (_, e) => {
    store.set(e.key, e.value)
    return { value: undefined }
  })
  on('store.delete', (_, e) => {
    store.delete(e.key)
    return { value: undefined }
  })
  on('theme.set', (_, e) => {
    looks.push(e)
    return { value: { isDrawn: true, requestId: 'look' } }
  })
  on('theme.clear', () => {
    clears++
    return { value: { isDrawn: false, reason: 'cleared' } }
  })
  on('command.register', (_, e) => {
    commands.push(e.name)
    return { value: { command: e.name } }
  })
  on('ui.toast', (_, e) => {
    if (e.text !== undefined) toasts.push(e.text)
    return { value: undefined }
  })
  on('ui.log', () => ({ value: undefined }))
  on('ui.open', (_, e) => {
    opened.push(e.id)
    return { value: { isPlaced: true } }
  })
  on('ui.close', (_, e) => {
    closed.push(e.id)
    return { value: undefined }
  })
  on('clock.now', () => ({ value: NOW }))
  on('session.usage', () => ({
    value: {
      startedAt: NOW,
      context: { window: 200_000, percent: options.contextPct ?? 20 },
      rateLimits: options.rateLimits ?? [],
    },
  }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('tool.call', () => ({ result: {} }))

  return { store, looks, commands, opened, closed, toasts, clears: () => clears }
}

export const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const

/** A slash command typed at the prompt. */
export const typed = (command: string, args: string) =>
  ({ command, args, origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } }) as const

/** Mochi's pane on a surface. */
export const PANE = (surface: 'desktop' | 'terminal') =>
  ({
    plugin: 'cute-themes',
    surface,
    component: 'Pane',
    requestId: 'mochi',
    props: { title: 'Mochi', isFocused: false, bodyColumns: 40, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} },
  }) as const
