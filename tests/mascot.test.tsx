import { expect, test } from 'claude-code/testing'

import { NOW, PANE, START, fakeEngine, typed } from './fake'

// Narrowed by hand: the full union of tool inputs is too deep for tsc here.
type BashCall = (input: { tool: 'Bash'; command: string }) => Promise<unknown>
const bash = ($: { tool: unknown }) => ($.tool as { call: BashCall }).call

test('Mochi opens with a new session', async ($, on) => {
  const fake = fakeEngine(on)
  await $.session.start(START)

  expect(fake.opened).toContain('mochi')
  expect(fake.commands).toEqual(['tema', 'maskot', 'mochi'])
})

test('Mochi stays hidden once the person said /maskot off', async ($, on) => {
  const fake = fakeEngine(on)
  await $.session.start(START)
  await $.command.run(typed('maskot', 'off'))

  expect(fake.closed).toContain('mochi')
  expect(fake.store.get('mascot')).toBe('off')

  fake.opened.length = 0
  await $.session.start(START)
  expect(fake.opened).not.toContain('mochi')
})

test('Mochi thinks, then works on a tool, on both surfaces', async ($, on) => {
  fakeEngine(on)
  await $.session.start(START)
  await $.turn.start({ text: 'hi', turnId: 't1' })

  for (const surface of ['desktop', 'terminal'] as const) {
    const ui = await $.ui.mount(PANE(surface))
    expect((await ui.find({ type: 'Text', text: /mikir/ }))?.text).toBe('Hmm, lagi mikir...')
    await ui.unmount()
  }

  await bash($)({ tool: 'Bash', command: 'ls' })

  const ui = await $.ui.mount(PANE('desktop'))
  expect((await ui.find({ type: 'Text', text: /kerja/ }))?.text).toBe('Lagi kerja: Bash')
  await ui.unmount()
})

test('a subagent does not move Mochi', async ($, on) => {
  fakeEngine(on)
  await $.session.start(START)
  await $.turn.start({ text: '', turnId: 't2', agentId: 'a1' })

  const ui = await $.ui.mount(PANE('desktop'))
  expect((await ui.find({ type: 'Text', text: /santai/ }))?.text).toBe('Lagi santai~')
  await ui.unmount()
})

test('the stat rows follow the usage limits, and low energy makes Mochi sleepy', async ($, on) => {
  fakeEngine(on, {
    rateLimits: [
      { kind: 'five_hour', percentUsed: 90, resetsAt: '2026-12-16T15:00:00Z' },
      { kind: 'seven_day', percentUsed: 30 },
    ],
  })
  await $.session.start(START)

  for (const surface of ['desktop', 'terminal'] as const) {
    const ui = await $.ui.mount(PANE(surface))
    expect((await ui.find({ type: 'Text', text: /Energi/ }))?.text).toContain('10%')
    expect((await ui.find({ type: 'Text', text: /Kenyang/ }))?.text).toContain('70%')
    expect((await ui.find({ type: 'Text', text: /Ngantuk/ }))?.text).toBe('Ngantuk… energi tinggal 10%')
    await ui.unmount()
  }
})

test('a full context window makes Mochi sick', async ($, on) => {
  fakeEngine(on, { contextPct: 95 })
  await $.session.start(START)

  const ui = await $.ui.mount(PANE('desktop'))
  expect((await ui.find({ type: 'Text', text: /Sesak/ }))?.text).toBe('Sesak… coba /compact')
  await ui.unmount()
})

test('a passing test and a commit show up in /mochi and start the streak', async ($, on) => {
  const fake = fakeEngine(on)
  await $.session.start(START)
  await bash($)({ tool: 'Bash', command: 'npm test' })
  await bash($)({ tool: 'Bash', command: 'git commit -m "feat: mochi"' })

  const ran = await $.command.run(typed('mochi', ''))
  expect(ran.text).toContain('🧪 Test: 1 lolos, 0 gagal')
  expect(ran.text).toContain('📦 Commit: 1')
  expect(ran.text).toContain('🔥 Streak: 1 hari')
  expect(fake.store.get('streak')).toEqual({ last: '2026-12-16', count: 1 })
  // 60 to start, +2 streak, +4 test, +8 commit.
  expect(fake.store.get('happy')).toEqual({ value: 74, at: NOW })
})

test('on a plan with only a weekly limit, Energi reads it and Kenyang is hidden', async ($, on) => {
  fakeEngine(on, { rateLimits: [{ kind: 'seven_day', percentUsed: 25 }] })
  await $.session.start(START)

  for (const surface of ['desktop', 'terminal'] as const) {
    const ui = await $.ui.mount(PANE(surface))
    expect((await ui.find({ type: 'Text', text: /Energi/ }))?.text).toContain('75%')
    expect(await ui.find({ type: 'Text', text: /Kenyang/ })).toBe(undefined)
    await ui.unmount()
  }

  const ran = await $.command.run(typed('mochi', ''))
  expect(ran.text).toContain('limit mingguan')
  expect(ran.text).not.toContain('Kenyang')
})
