import { expect, test } from 'claude-code/testing'

import { START, fakeEngine, typed } from './fake'

test('a new session gets Pastel Cloud and the /tema command', async ($, on) => {
  const fake = fakeEngine(on)
  await $.session.start(START)

  expect(fake.commands).toContain('tema')
  expect(fake.looks.at(-1)?.backdrop).toEqual({ scene: 'pastel-sky', glass: { blur: 18 } })
})

test('the last pick comes back in the next session', async ($, on) => {
  const fake = fakeEngine(on, { stored: { theme: 'retro' } })
  await $.session.start(START)

  expect(fake.looks.at(-1)?.overrideColorScheme).toBe('dark')
  expect(fake.looks.at(-1)?.backdrop).toEqual({ scene: 'retro-night', glass: { blur: 6, opacity: 0.75 } })
})

test('/tema retro switches and remembers', async ($, on) => {
  const fake = fakeEngine(on)
  await $.session.start(START)
  const ran = await $.command.run(typed('tema', ' Retro '))

  expect(fake.store.get('theme')).toBe('retro')
  expect(fake.looks.at(-1)?.style?.Text?.fontFamily).toEqual(['mono'])
  expect(ran.text).toContain('Pixel Retro')
})

test('/tema off clears the look and stays off next session', async ($, on) => {
  const fake = fakeEngine(on)
  await $.session.start(START)
  await $.command.run(typed('tema', 'off'))

  expect(fake.clears()).toBe(1)
  expect(fake.store.get('theme')).toBe('off')

  const before = fake.looks.length
  await $.session.start(START)
  expect(fake.looks.length).toBe(before)
})

test('/tema alone lists the choices, and an unknown name says so', async ($, on) => {
  fakeEngine(on)
  const list = await $.command.run(typed('tema', ''))
  expect(list.text).toContain('/tema retro')

  const bad = await $.command.run(typed('tema', 'neon'))
  expect(bad.text).toContain('tidak ada')
})
