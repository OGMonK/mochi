import { expect, test } from 'claude-code/testing'

import { START, fakeEngine, typed } from './fake'

const RETRO_DEFAULT = { options: { defaultTheme: 'retro', showMascot: false } }

test('defaultTheme retro starts every new session in Pixel Retro', RETRO_DEFAULT, async ($, on) => {
  const fake = fakeEngine(on)
  await $.session.start(START)

  expect(fake.looks.at(-1)?.backdrop).toEqual({ scene: 'retro-night', glass: { blur: 6, opacity: 0.75 } })
})

test('showMascot false keeps Mochi closed until /maskot', RETRO_DEFAULT, async ($, on) => {
  const fake = fakeEngine(on)
  await $.session.start(START)
  expect(fake.opened).not.toContain('mochi')

  await $.command.run(typed('maskot', ''))
  expect(fake.opened).toContain('mochi')
  expect(fake.store.get('mascot')).toBe('on')
})

test('a /tema pick wins over the default, and /tema default goes back', RETRO_DEFAULT, async ($, on) => {
  const fake = fakeEngine(on, { stored: { theme: 'pastel' } })
  await $.session.start(START)
  expect(fake.looks.at(-1)?.backdrop).toEqual({ scene: 'pastel-sky', glass: { blur: 18 } })

  const ran = await $.command.run(typed('tema', 'default'))
  expect(ran.text).toContain('Pixel Retro')
  expect(fake.store.has('theme')).toBe(false)
  expect(fake.looks.at(-1)?.overrideColorScheme).toBe('dark')
})

test('with no options set, Pastel and Mochi are the defaults', async ($, on) => {
  const fake = fakeEngine(on)
  await $.session.start(START)

  expect(fake.looks.at(-1)?.backdrop).toEqual({ scene: 'pastel-sky', glass: { blur: 18 } })
  expect(fake.opened).toContain('mochi')
})
