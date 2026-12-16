// Mochi's stats: pure rules first, then what is kept across sessions.
//
//   ⚡ Energy  = 100 - the 5-hour limit's use; on a plan with no 5-hour
//                limit, the weekly one's (and Food is then left out)
//   🍙 Food    = 100 - the weekly limit's use
//   ❤️ Health  = the context window's room, less a little per recent error
//   😊 Happy   = goes up with finished tasks, passing tests and commits,
//                and drifts down slowly while nothing happens (never below 30)
//
// Mochi never dies and never scolds: the lowest it goes is sleepy, hungry or sick.

import type { MoodKind, Stats } from '../../types'

export type RateLimit = { kind: string; percentUsed: number; resetsAt?: string }

/** One day's work, kept in the store under `day`. */
export type Day = {
  date: string
  tasks: number
  edits: number
  testsPassed: number
  testsFailed: number
  commits: number
  errors: number
  firstAt: number
  lastAt: number
}

export const HAPPY_START = 60
export const HAPPY_FLOOR = 30
/** Happy points lost per idle hour. */
const HAPPY_DECAY_PER_HOUR = 1
/** Where context fill starts to cost health, and how steeply. */
const CONTEXT_EASY = 60
const CONTEXT_COST = 2
const ERROR_COST = 10
const ERROR_COST_MAX = 30
export const WARN_AT = [80, 95] as const

export const HAPPY = {
  task: 3,
  error: -3,
  testPassed: 4,
  testFailed: -2,
  commit: 8,
  streakPerDay: 2,
  streakMax: 10,
} as const

export const clamp = (n: number, lo = 0, hi = 100): number => Math.min(hi, Math.max(lo, n))

/** A 10-cell bar: ███████░░░ */
export function bar(pct: number | undefined): string {
  if (pct === undefined) return '░░░░░░░░░░'
  const filled = Math.round(clamp(pct) / 10)
  return '█'.repeat(filled) + '░'.repeat(10 - filled)
}

export function healthOf(contextPct: number | undefined, errors: number): number {
  const fill = contextPct ?? 0
  const contextCost = fill > CONTEXT_EASY ? (fill - CONTEXT_EASY) * CONTEXT_COST : 0
  const errorCost = Math.min(ERROR_COST_MAX, errors * ERROR_COST)
  return Math.round(clamp(100 - contextCost - errorCost))
}

export function decayHappy(value: number, at: number, now: number): number {
  const hours = Math.max(0, now - at) / 3_600_000
  return Math.max(HAPPY_FLOOR, value - hours * HAPPY_DECAY_PER_HOUR)
}

/** Stats from a usage reading, keeping what the reading leaves out. */
export function fromUsage(prev: Stats, rateLimits: readonly RateLimit[], contextPct: number | undefined): Stats {
  const five = rateLimits.find(r => r.kind === 'five_hour')
  const week = rateLimits.find(r => r.kind === 'seven_day')
  const next: Stats = { ...prev }

  if (five !== undefined) {
    next.energy = Math.round(clamp(100 - five.percentUsed))
    next.energyResetsAt = five.resetsAt
    next.energyFrom = 'five_hour'
    if (week !== undefined) {
      next.food = Math.round(clamp(100 - week.percentUsed))
      next.foodResetsAt = week.resetsAt
    }
  } else if (week !== undefined) {
    // No 5-hour limit on this plan: energy reads the weekly one, and food,
    // which would only repeat it, is left out.
    next.energy = Math.round(clamp(100 - week.percentUsed))
    next.energyResetsAt = week.resetsAt
    next.energyFrom = 'seven_day'
    delete next.food
    delete next.foodResetsAt
  }
  if (contextPct !== undefined) {
    next.contextPct = Math.round(clamp(contextPct))
  }
  next.health = healthOf(next.contextPct, next.errors)
  return next
}

/** How Mochi rests when no turn is running: the most pressing need wins. */
export function restingMood(s: Stats): MoodKind {
  if (s.health < 40) return 'sick'
  if (s.energy !== undefined && s.energy <= 15) return 'sleepy'
  if (s.food !== undefined && s.food <= 15) return 'hungry'
  return 'idle'
}

/** Toasts due for the usage limits, and the thresholds now warned. */
export function warningsFor(
  rateLimits: readonly RateLimit[],
  warned: Readonly<Record<string, number>>,
): { messages: string[]; warned: Record<string, number> } {
  const out: Record<string, number> = { ...warned }
  const messages: string[] = []
  // With no 5-hour limit the weekly one is Mochi's energy, so it warns as such.
  const weekIsEnergy = !rateLimits.some(r => r.kind === 'five_hour')

  for (const r of rateLimits) {
    const name = r.kind === 'five_hour' ? 'five' : r.kind === 'seven_day' ? 'week' : undefined
    if (name === undefined) continue

    const key = `${r.kind}@${r.resetsAt ?? ''}`
    const due = WARN_AT.filter(t => r.percentUsed >= t && (out[key] ?? 0) < t).at(-1)
    if (due === undefined) continue

    out[key] = due
    const when = r.resetsAt === undefined ? '' : ` (isi ulang ${name === 'five' ? clockTime(r.resetsAt) : dayAndTime(r.resetsAt)})`
    messages.push(
      name === 'five'
        ? `⚡ Mochi mulai ngantuk: limit 5 jam sudah ${Math.round(r.percentUsed)}%${when}`
        : weekIsEnergy
          ? `⚡ Mochi mulai ngantuk: limit mingguan sudah ${Math.round(r.percentUsed)}%${when}`
          : `🍙 Mochi mulai lapar: jatah mingguan sudah ${Math.round(r.percentUsed)}%${when}`,
    )
  }

  // Forget windows that have reset, so the map stays small.
  const live = new Set(rateLimits.map(r => `${r.kind}@${r.resetsAt ?? ''}`))
  for (const key of Object.keys(out)) {
    if (!live.has(key)) delete out[key]
  }

  return { messages, warned: out }
}

const TEST = /\b(npm|pnpm|yarn|bun)\s+(run\s+)?test\b|\bpytest\b|\bjest\b|\bvitest\b|\bgo\s+test\b|\bcargo\s+test\b|\bplugin\s+test\b|\bphpunit\b|\brspec\b|\bmvn\s+test\b|\bgradlew?\s+test\b/
// git, any options (some with an argument, as -C repo), then commit.
const COMMIT = /\bgit(\s+-\S+(\s+(?!commit\b)[^-\s]\S*)?)*\s+commit\b/

export const isTestCommand = (command: string): boolean => TEST.test(command)
export const isCommitCommand = (command: string): boolean => COMMIT.test(command)

// ── Dates, in the machine's local time ──────────────────────────────

const pad = (n: number) => String(n).padStart(2, '0')
const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

export function dateKey(ms: number): string {
  const d = new Date(ms)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function clockTime(iso: string | number): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '?' : `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function dayAndTime(iso: string | number): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime())
    ? '?'
    : `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${clockTime(iso)}`
}

export const emptyDay = (date: string, now: number): Day => ({
  date,
  tasks: 0,
  edits: 0,
  testsPassed: 0,
  testsFailed: 0,
  commits: 0,
  errors: 0,
  firstAt: now,
  lastAt: now,
})

/** The streak after activity on `today`, given the last active day. */
export function nextStreak(prev: { last: string; count: number } | undefined, today: string): { last: string; count: number } {
  if (prev === undefined) return { last: today, count: 1 }
  if (prev.last === today) return prev

  const yesterday = dateKey(new Date(`${today}T12:00:00`).getTime() - 86_400_000)
  return { last: today, count: prev.last === yesterday ? prev.count + 1 : 1 }
}

/** The /mochi recap. */
export function recap(s: Stats, day: Day | undefined, streak: number, now: number): string {
  const pct = (n: number | undefined) => (n === undefined ? ' — ' : `${String(n).padStart(3)}%`)
  const isWeekly = s.energyFrom === 'seven_day'
  const energyReset = s.energyResetsAt === undefined ? '' : isWeekly ? `reset ${dayAndTime(s.energyResetsAt)}` : `isi ulang ${clockTime(s.energyResetsAt)}`
  const energyNote = s.energy === undefined ? 'belum ada data limit' : isWeekly ? `limit mingguan${energyReset ? ` · ${energyReset}` : ''}` : energyReset
  const foodNote = s.food === undefined ? 'belum ada data limit' : s.foodResetsAt ? `reset ${dayAndTime(s.foodResetsAt)}` : ''
  const healthNote = s.contextPct === undefined ? '' : `context ${s.contextPct}%${s.errors > 0 ? ` · ${s.errors} error` : ''}`
  const d = new Date(now)

  const lines = [
    `🧡 Mochi — ${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`,
    '',
    `⚡ Energi   ${bar(s.energy)} ${pct(s.energy)}  ${energyNote}`,
    ...(isWeekly ? [] : [`🍙 Kenyang  ${bar(s.food)} ${pct(s.food)}  ${foodNote}`]),
    `❤️ Sehat    ${bar(s.health)} ${pct(s.health)}  ${healthNote}`,
    `😊 Bahagia  ${bar(s.happy)} ${pct(Math.round(s.happy))}`,
    '',
    'Hari ini:',
  ]

  if (day === undefined || day.date !== dateKey(now)) {
    lines.push('  Belum ada aktivitas. Yuk mulai! (｡•ᴗ•｡)')
  } else {
    lines.push(
      `  ✅ Tugas selesai: ${day.tasks}`,
      `  ✏️ File diedit: ${day.edits}`,
      `  🧪 Test: ${day.testsPassed} lolos, ${day.testsFailed} gagal`,
      `  📦 Commit: ${day.commits}`,
      `  ⏱️ Aktif: ${clockTime(day.firstAt)} – ${clockTime(day.lastAt)}`,
    )
  }
  lines.push(`  🔥 Streak: ${streak} hari`)
  lines.push('', 'Angka ini perkiraan kasar dari aktivitas di Claude, bukan nilai kerjamu. 💛')

  return lines.join('\n')
}
