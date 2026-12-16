import { expect, test } from 'claude-code/testing'

import {
  bar,
  fromUsage,
  decayHappy,
  healthOf,
  isCommitCommand,
  isTestCommand,
  nextStreak,
  restingMood,
  warningsFor,
} from '../hooks/mascot/stats'

test('bars fill by tens', () => {
  expect(bar(0)).toBe('░░░░░░░░░░')
  expect(bar(72)).toBe('███████░░░')
  expect(bar(100)).toBe('██████████')
  expect(bar(undefined)).toBe('░░░░░░░░░░')
})

test('health drops past 60% context and with errors, never below 0', () => {
  expect(healthOf(50, 0)).toBe(100)
  expect(healthOf(80, 0)).toBe(60)
  expect(healthOf(80, 1)).toBe(50)
  expect(healthOf(95, 0)).toBe(30)
  expect(healthOf(100, 9)).toBe(0)
})

test('happiness drifts down an hour at a time but never under 30', () => {
  expect(decayHappy(80, 0, 2 * 3_600_000)).toBe(78)
  expect(decayHappy(35, 0, 100 * 3_600_000)).toBe(30)
})

test('Mochi rests by the most pressing need', () => {
  expect(restingMood({ errors: 0, health: 30, happy: 60, energy: 5 })).toBe('sick')
  expect(restingMood({ errors: 0, health: 90, happy: 60, energy: 10, food: 5 })).toBe('sleepy')
  expect(restingMood({ errors: 0, health: 90, happy: 60, energy: 50, food: 5 })).toBe('hungry')
  expect(restingMood({ errors: 0, health: 90, happy: 60 })).toBe('idle')
})

test('each limit warns once at 80% and once at 95% per window', () => {
  const window = { kind: 'five_hour', percentUsed: 82, resetsAt: '2026-12-16T15:00:00Z' }
  const first = warningsFor([window], {})
  expect(first.messages.length).toBe(1)
  expect(first.messages[0]).toContain('82%')

  expect(warningsFor([window], first.warned).messages.length).toBe(0)

  const later = warningsFor([{ ...window, percentUsed: 96 }], first.warned)
  expect(later.messages[0]).toContain('96%')

  // A new window starts fresh.
  const next = warningsFor([{ ...window, percentUsed: 85, resetsAt: '2026-12-16T20:00:00Z' }], later.warned)
  expect(next.messages.length).toBe(1)
})

test('test and commit commands are recognised', () => {
  expect(isTestCommand('npm test')).toBe(true)
  expect(isTestCommand('pnpm run test -- --watch=false')).toBe(true)
  expect(isTestCommand('pytest -q')).toBe(true)
  expect(isTestCommand('npm install')).toBe(false)
  expect(isCommitCommand('git commit -m "x"')).toBe(true)
  expect(isCommitCommand('git -C repo commit -am x')).toBe(true)
  expect(isCommitCommand('git status')).toBe(false)
})

test('the streak grows on consecutive days and restarts after a gap', () => {
  expect(nextStreak(undefined, '2026-12-16')).toEqual({ last: '2026-12-16', count: 1 })
  expect(nextStreak({ last: '2026-12-15', count: 3 }, '2026-12-16')).toEqual({ last: '2026-12-16', count: 4 })
  expect(nextStreak({ last: '2026-12-16', count: 4 }, '2026-12-16')).toEqual({ last: '2026-12-16', count: 4 })
  expect(nextStreak({ last: '2026-12-10', count: 9 }, '2026-12-16')).toEqual({ last: '2026-12-16', count: 1 })
})

test('with no 5-hour limit, energy reads the weekly one and food is left out', () => {
  const s = fromUsage({ errors: 0, health: 100, happy: 60 }, [{ kind: 'seven_day', percentUsed: 40, resetsAt: '2026-12-21T08:00:00Z' }], 20)
  expect(s.energy).toBe(60)
  expect(s.energyFrom).toBe('seven_day')
  expect(s.food).toBe(undefined)

  const both = fromUsage(s, [{ kind: 'five_hour', percentUsed: 10 }, { kind: 'seven_day', percentUsed: 40 }], 20)
  expect(both.energy).toBe(90)
  expect(both.food).toBe(60)
})

test('with no 5-hour limit, the weekly limit warns as sleepiness', () => {
  const due = warningsFor([{ kind: 'seven_day', percentUsed: 81 }], {})
  expect(due.messages[0]).toContain('⚡ Mochi mulai ngantuk: limit mingguan sudah 81%')
})
