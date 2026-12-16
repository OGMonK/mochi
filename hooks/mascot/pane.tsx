import { atom, read, update } from 'claude-code'
import type { Hook, On } from 'claude-code'

import type { Mood, MoodKind, Stats } from '../../types'
import { ART, TEXT_FACE } from './art'
import {
  HAPPY,
  HAPPY_FLOOR,
  HAPPY_START,
  bar,
  clamp,
  dateKey,
  decayHappy,
  emptyDay,
  fromUsage,
  healthOf,
  isCommitCommand,
  isTestCommand,
  nextStreak,
  recap,
  restingMood,
  warningsFor,
} from './stats'
import type { Day } from './stats'
import { still } from '../still'

type Engine = Parameters<Hook<'session.start'>>[0]

export const PANE = 'mochi'
const TITLE = 'Mochi'
// How long a done or error face stays before Mochi rests again.
const SETTLE_MS = 6000
const EDIT_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit'])

// Kept across sessions in $.store.
const KEY = {
  shown: 'mascot', // 'off' once the person hides Mochi
  day: 'day', // today's Day
  happy: 'happy', // { value, at }
  streak: 'streak', // { last, count }
  warned: 'warned', // usage-limit thresholds already toasted
} as const

const START_STATS: Stats = { errors: 0, health: 100, happy: HAPPY_START }

const mood = atom({ plugin: 'cute-themes', key: 'mood' } as const, { kind: 'idle', seq: 0 }, { shape: 'mood-1' })
const theme = atom({ plugin: 'cute-themes', key: 'theme' } as const, 'pastel', { shape: 'theme-1' })
const stats = atom({ plugin: 'cute-themes', key: 'stats' } as const, START_STATS, { shape: 'stats-1' })

const LABEL: Record<MoodKind, (m: Mood, s: Stats) => string> = {
  idle: () => 'Lagi santai~',
  thinking: () => 'Hmm, lagi mikir...',
  tool: m => `Lagi kerja: ${m.tool ?? 'tool'}`,
  done: () => 'Yay, selesai! ✨',
  error: () => 'Ups, ada error…',
  sleepy: (_, s) => `Ngantuk… energi tinggal ${s.energy ?? 0}%`,
  hungry: (_, s) => `Laper… jatah mingguan ${s.food ?? 0}%`,
  sick: (_, s) => ((s.contextPct ?? 0) >= 85 ? 'Sesak… coba /compact' : 'Kurang enak badan…'),
}

// ── Small store helpers ─────────────────────────────────────────────

// Store writes run one at a time, so two tool calls can't lose each other's count.
let queue: Promise<unknown> = Promise.resolve()
const serial = <T,>(work: () => Promise<T>): Promise<T> => {
  const run = queue.then(work, work)
  queue = run.catch(() => undefined)
  return run
}

const isDay = (v: unknown): v is Day =>
  typeof v === 'object' && v !== null && typeof (v as Day).date === 'string' && typeof (v as Day).tasks === 'number'

const isHappy = (v: unknown): v is { value: number; at: number } =>
  typeof v === 'object' && v !== null && typeof (v as { value: unknown }).value === 'number'

const isStreak = (v: unknown): v is { last: string; count: number } =>
  typeof v === 'object' && v !== null && typeof (v as { last: unknown }).last === 'string'

async function loadHappy($: Engine, now: number): Promise<number> {
  const held = await $.store.get(KEY.happy)
  return isHappy(held) ? decayHappy(held.value, held.at, now) : HAPPY_START
}

async function changeHappy($: Engine, delta: number): Promise<void> {
  const now = await $.clock.now()
  const value = clamp((await loadHappy($, now)) + delta, HAPPY_FLOOR, 100)
  await $.store.set(KEY.happy, { value, at: now })
  await update($, stats, s => ({ ...s, happy: value }))
}

/** Changes today's record; the first activity of a day also moves the streak. */
async function changeDay($: Engine, change: (d: Day) => Day): Promise<void> {
  const now = await $.clock.now()
  const today = dateKey(now)
  const held = await $.store.get(KEY.day)
  let day = isDay(held) && held.date === today ? held : undefined

  if (day === undefined) {
    day = emptyDay(today, now)
    const prev = await $.store.get(KEY.streak)
    const streak = nextStreak(isStreak(prev) ? prev : undefined, today)
    await $.store.set(KEY.streak, streak)
    await changeHappy($, Math.min(HAPPY.streakMax, streak.count * HAPPY.streakPerDay))
  }

  await $.store.set(KEY.day, { ...change(day), lastAt: now })
}

async function setMood($: Engine, kind: MoodKind, tool?: string): Promise<number> {
  let seq = 0
  await update($, mood, m => {
    seq = m.seq + 1
    return tool === undefined ? { kind, seq } : { kind, tool, seq }
  })
  return seq
}

// The showMascot option: whether Mochi opens until /maskot says otherwise.
let showByDefault = true

async function isWanted($: Engine): Promise<boolean> {
  const held = await $.store.get(KEY.shown)
  return held === 'on' ? true : held === 'off' ? false : showByDefault
}

/** Tells Mochi which theme to dress for. */
export async function dressFor($: Engine, id: string): Promise<void> {
  await update($, theme, () => id)
}

/** Called from the mod's one session.start hook: commands, first stats, and the pane unless hidden. */
export async function startMascot($: Engine): Promise<void> {
  await $.command.register({
    name: 'maskot',
    description: 'Tampilkan atau sembunyikan Mochi, maskot kecil di samping chat',
    argumentHint: '[on|off]',
    immediate: true,
  })
  await $.command.register({
    name: 'mochi',
    description: 'Rekap hari ini dan stat Mochi: energi, kenyang, sehat, bahagia',
    immediate: true,
  })

  // Stats are a bonus: a failure here never keeps the pane or the theme away.
  try {
    const now = await $.clock.now()
    const happy = await loadHappy($, now)
    const usage = await $.session.usage()
    await update($, stats, s => fromUsage({ ...s, happy }, usage.rateLimits, usage.context.percent))
  } catch (error) {
    $.ui.log(`cute-themes (mochi stats): ${String(error)}`)
  }

  if (await isWanted($)) {
    void $.ui.open({ id: PANE, title: TITLE })
  }
}

// ── The rows under Mochi ────────────────────────────────────────────

// On a plan with no 5-hour limit, energy reads the weekly one and Kenyang is left out.
const ROWS = (s: Stats): [string, number | undefined][] => [
  ['⚡ Energi ', s.energy],
  ...(s.energyFrom === 'seven_day' ? [] : [['🍙 Kenyang', s.food] as [string, number | undefined]]),
  ['❤️ Sehat  ', s.health],
  ['😊 Bahagia', Math.round(s.happy)],
]

const row = (name: string, pct: number | undefined) =>
  `${name} ${bar(pct)} ${pct === undefined ? '  —' : `${String(pct).padStart(3)}%`}`

// The motion option: 'off' draws Mochi still.
let isStill = false

export function mascot(on: On, show = true, stillMotion = false): void {
  showByDefault = show
  isStill = stillMotion
  on('command.run', { command: 'maskot' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    const show = arg === 'on' ? true : arg === 'off' ? false : !(await isWanted($))

    await $.store.set(KEY.shown, show ? 'on' : 'off')

    if (show) {
      await $.ui.open({ id: PANE, title: TITLE })
      return { text: 'Mochi muncul! (｡•ᴗ•｡)', isTextDisplayOnly: true }
    }

    await $.ui.close({ id: PANE })
    return { text: 'Mochi bobo dulu. Ketik /maskot untuk memanggilnya lagi.', isTextDisplayOnly: true }
  })

  on('command.run', { command: 'mochi' }, async $ => {
    // Let the counts still being saved land first.
    await serial(async () => undefined)
    const now = await $.clock.now()
    const held = await $.store.get(KEY.day)
    const streak = await $.store.get(KEY.streak)
    const s = { ...(await read($, stats)), happy: await loadHappy($, now) }
    const count = isStreak(streak) ? streak.count : 0

    return { text: recap(s, isDay(held) ? held : undefined, count, now), isTextDisplayOnly: true }
  })

  // The person closed the pane with its own close mark: remember that.
  on('ui.close', async ($, e, next) => {
    if (e.id === PANE && e.origin.kind === 'person') {
      void $.store.set(KEY.shown, 'off').catch(() => undefined)
    }
    return next(e)
  }).catch(($, e, next) => next(e)) // a cosmetic hook: on failure the close goes on

  // Usage pushed by the engine after each turn and as a limit moves a point.
  on('session.measure', async ($, e, next) => {
    await update($, stats, s => fromUsage(s, e.rateLimits, e.context.percent))

    await serial(async () => {
      const held = await $.store.get(KEY.warned)
      const warned = typeof held === 'object' && held !== null ? (held as Record<string, number>) : {}
      const due = warningsFor(e.rateLimits, warned)

      for (const text of due.messages) $.ui.toast(text)
      await $.store.set(KEY.warned, due.warned)
    })

    return next(e)
  }).catch(($, e, next) => next(e))

  // Only the main conversation moves Mochi, not subagents.
  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      void setMood($, 'thinking').catch(() => undefined)
    }
    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    if (e.agentId !== undefined) return next(e)

    // Never holds up the call: the mood is drawn on the side.
    void setMood($, 'tool', e.tool.replace(/^mcp__[^_]+__/, '')).catch(() => undefined)
    const result = await next(e)
    const failed = 'deny' in result || result.isError === true

    if (EDIT_TOOLS.has(e.tool) && !failed) {
      void serial(() => changeDay($, d => ({ ...d, edits: d.edits + 1 }))).catch(() => undefined)
    }

    if (e.tool === 'Bash' && !('deny' in result)) {
      const command = e.command
      if (isTestCommand(command)) {
        void serial(async () => {
          await changeDay($, d => (failed ? { ...d, testsFailed: d.testsFailed + 1 } : { ...d, testsPassed: d.testsPassed + 1 }))
          await changeHappy($, failed ? HAPPY.testFailed : HAPPY.testPassed)
        }).catch(() => undefined)
      } else if (isCommitCommand(command) && !failed) {
        void serial(async () => {
          await changeDay($, d => ({ ...d, commits: d.commits + 1 }))
          await changeHappy($, HAPPY.commit)
        }).catch(() => undefined)
      }
    }

    return result
  }).catch(($, e, next) => next(e)) // a cosmetic hook: on failure the call goes on

  on('turn.complete', async ($, e, next) => {
    const result = await next(e)

    if (e.agentId === undefined) {
      const isGood = e.reason === 'answer'
      const isBad = e.reason === 'error' || e.reason === 'refusal'
      const kind: MoodKind = isGood ? 'done' : isBad ? 'error' : 'idle'

      await update($, stats, s => {
        const errors = isBad ? s.errors + 1 : isGood ? Math.max(0, s.errors - 1) : s.errors
        return { ...s, errors, health: healthOf(s.contextPct, errors) }
      })

      if (isGood || isBad) {
        void serial(async () => {
          await changeDay($, d => (isGood ? { ...d, tasks: d.tasks + 1 } : { ...d, errors: d.errors + 1 }))
          await changeHappy($, isGood ? HAPPY.task : HAPPY.error)
        }).catch(() => undefined)
      }

      const seq = await setMood($, kind)
      const rest: Mood = { kind: 'idle', seq }

      $.clock.after(SETTLE_MS, () => {
        void update($, mood, m => (m.seq === seq ? rest : m))
      })
    }

    return result
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const now = await read($, mood)
    const s = await read($, stats)
    const dress = (await read($, theme)) === 'retro' ? 'retro' : 'pastel'
    const kind = now.kind === 'idle' ? restingMood(s) : now.kind
    const label = LABEL[kind](now, s)
    const rows = ROWS(s)

    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      const { Box, Text } = $.ui.resolve(e)

      return (
        <Box flexDirection="column">
          <Text>{TEXT_FACE[kind]}</Text>
          <Text dimColor>{label}</Text>
          {rows.map(([name, pct]) => (
            <Text>{row(name, pct)}</Text>
          ))}
        </Box>
      )
    }

    const { Box, Svg, Text } = $.ui.resolve(e)
    const isSmall = e.props.placement === 'widget'
    const size = isSmall ? 72 : 120
    const alt = `Mochi the mascot: ${label}`

    return (
      <Box flexDirection="column" alignItems="center">
        <Svg source={isStill ? still(ART[dress][kind]) : ART[dress][kind]} alt={alt} width={size} height={size} isInteractive />
        {!isSmall && <Text dimColor>{label}</Text>}
        {!isSmall && (
          <Box flexDirection="column">
            {rows.map(([name, pct]) => (
              <Text mono>{row(name, pct)}</Text>
            ))}
          </Box>
        )}
      </Box>
    )
  })
}
