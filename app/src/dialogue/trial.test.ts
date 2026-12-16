import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Trial, neighbour, type Fx, type TrialCfg } from './trial.ts'
import { EXPLANATIONS, SETS, T } from '../study/config.ts'

const SAY_MS = 1000 // fake TTS duration for every utterance

/** Fake effects on a virtual clock: timers fire only when the test advances time. */
function harness(cfg: Partial<TrialCfg> = {}) {
  let now = 0
  const timers: { at: number; fire: () => void }[] = []
  const after = (ms: number, fn: () => void = () => {}) =>
    new Promise<void>(r => timers.push({ at: now + ms, fire: () => (fn(), r()) }))
  const log: { event: string; t: number; data?: Record<string, unknown> }[] = []
  const fx: Fx = {
    log: (event, data) => log.push({ event, t: now, data }),
    say: (_text, onStart) => (onStart?.(), after(SAY_MS)),
    stopSpeech: () => {},
    think: ms => after(ms),
    deixis: () => after(T.POINT),
    reset: () => after(T.RESET),
    wait: ms => after(ms),
  }
  const trial = new Trial({ condition: 'verbal', names: SETS.S1, cued: 1, error: false, ...cfg }, fx)
  const settle = () => new Promise(r => setImmediate(r))
  /** Run timers in order until pred() holds (or nothing is left). */
  async function until(pred: () => boolean) {
    for (;;) {
      await settle()
      if (pred() || !timers.length) return
      timers.sort((a, b) => a.at - b.at)
      const tm = timers.shift()!
      now = tm.at
      tm.fire()
    }
  }
  const t = (ev: string) => log.find(l => l.event === ev)!.t
  const events = () => log.map(l => l.event)
  return { trial, until, t, events, log }
}

test('explanations of study objects have equal length (±2 words)', () => {
  const n = [...SETS.S1, ...SETS.S2].map(o => EXPLANATIONS[o].split(/\s+/).length)
  assert.ok(Math.max(...n) - Math.min(...n) <= 4, String(n))
})

test('neighbour stays inside the arc', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(i => neighbour(i, 5)), [1, 2, 3, 4, 3])
})

test('verbal: query → think 2 s → question → yes → explain', async () => {
  const h = harness({ condition: 'verbal' })
  h.trial.key(' ')
  await h.until(() => h.trial.state === 'WAIT_REPLY')
  assert.equal(h.t('PROCESSING_END') - h.t('QUERY_END'), T.PROCESSING)
  h.trial.key('y')
  await h.until(() => h.trial.state === 'DONE')
  assert.deepEqual(h.events(), [
    'QUERY_END', 'PROCESSING_END', 'CONFIRM_START', 'CONFIRM_END', 'REPLY_YES', 'EXPLAIN_START', 'EXPLAIN_END', 'TRIAL_END',
  ])
  assert.equal(h.log.find(l => l.event === 'CONFIRM_START')!.data!.robotTarget, 'pulley')
})

test('deictic: no reply needed; latency = processing + point + hold', async () => {
  const h = harness({ condition: 'deictic' })
  h.trial.key(' ')
  await h.until(() => h.trial.state === 'DONE')
  assert.equal(h.t('EXPLAIN_START') - h.t('QUERY_END'), T.PROCESSING + T.POINT + T.HOLD)
  assert.ok(!h.events().includes('REPLY_YES'))
})

test('same think, explanation and reset timing in both conditions', async () => {
  const spans = []
  for (const condition of ['verbal', 'deictic'] as const) {
    const h = harness({ condition })
    h.trial.key(' ')
    await h.until(() => h.trial.state === 'WAIT_REPLY' || h.trial.state === 'DONE')
    h.trial.key('y')
    await h.until(() => h.trial.state === 'DONE')
    spans.push([h.t('PROCESSING_END') - h.t('QUERY_END'), h.t('TRIAL_END') - h.t('EXPLAIN_START')])
  }
  assert.deepEqual(spans[0], spans[1])
})

test('wizard target overrides the cue', async () => {
  const h = harness({ condition: 'verbal' })
  h.trial.key('4')
  h.trial.key(' ')
  await h.until(() => h.trial.state === 'WAIT_REPLY')
  assert.equal(h.log[0].data!.wizardTarget, 'lever')
  assert.equal(h.log[0].data!.wizardPressed, true)
})

test('verbal error trial: wrong name → no → repair → re-point → correct', async () => {
  const h = harness({ condition: 'verbal', error: true, cued: 1 })
  h.trial.key(' ')
  await h.until(() => h.trial.state === 'WAIT_REPLY')
  assert.equal(h.log.find(l => l.event === 'CONFIRM_START')!.data!.robotTarget, 'spring')
  h.trial.key('n')
  await h.until(() => h.trial.state === 'REPAIR')
  h.trial.key('2')
  await h.until(() => h.trial.state === 'WAIT_REPLY')
  h.trial.key('y')
  await h.until(() => h.trial.state === 'DONE')
  const confirms = h.log.filter(l => l.event === 'CONFIRM_START').map(l => l.data!.robotTarget)
  assert.deepEqual(confirms, ['spring', 'pulley'])
  assert.equal(h.log.find(l => l.event === 'EXPLAIN_START')!.data!.object, 'pulley')
  assert.equal(h.log.at(-1)!.data!.detected, true)
})

test('deictic error trial: objection during hold stops the wrong explanation', async () => {
  const h = harness({ condition: 'deictic', error: true, cued: 4 })
  h.trial.key(' ')
  await h.until(() => h.trial.state === 'HOLD')
  h.trial.key('n')
  await h.until(() => h.trial.state === 'REPAIR')
  h.trial.key(' ')
  await h.until(() => h.trial.state === 'DONE')
  const explained = h.log.filter(l => l.event === 'EXPLAIN_START').map(l => l.data!.object)
  assert.deepEqual(explained, ['valve']) // never explained the wrong 'lever'
  assert.equal(h.log.find(l => l.event === 'REPLY_NO')!.data!.during, 'HOLD')
})

test('deictic error trial not noticed: explains the wrong object, detected = false', async () => {
  const h = harness({ condition: 'deictic', error: true, cued: 0 })
  h.trial.key(' ')
  await h.until(() => h.trial.state === 'DONE')
  assert.equal(h.log.find(l => l.event === 'EXPLAIN_START')!.data!.object, 'pulley')
  assert.equal(h.log.at(-1)!.data!.detected, false)
})

test('error object comes from the cue, not a wizard mis-key (P01)', async () => {
  const h = harness({ condition: 'verbal', error: true, cued: 0 }) // cue = gear
  h.trial.key('2') // wizard presses pulley by mistake
  h.trial.key(' ')
  await h.until(() => h.trial.state === 'WAIT_REPLY')
  assert.equal(h.log.find(l => l.event === 'CONFIRM_START')!.data!.robotTarget, 'pulley') // neighbour of gear
})

test('N during the deictic gesture counts as an objection', async () => {
  const h = harness({ condition: 'deictic', error: true, cued: 1 })
  h.trial.key(' ')
  await h.until(() => h.trial.state === 'CONFIRM')
  h.trial.key('n')
  await h.until(() => h.trial.state === 'REPAIR')
  assert.equal(h.log.find(l => l.event === 'REPLY_NO')!.data!.during, 'CONFIRM')
  h.trial.key('n') // ignored while waiting for the re-point
  h.trial.key(' ')
  await h.until(() => h.trial.state === 'DONE')
  assert.equal(h.log.filter(l => l.event === 'REPLY_NO').length, 1)
})

test('practice: no confirmation, N ignored', async () => {
  const h = harness({ condition: 'practice', names: SETS.P, cued: 0 })
  h.trial.key(' ')
  await h.until(() => h.trial.state === 'EXPLAIN')
  h.trial.key('n')
  await h.until(() => h.trial.state === 'DONE')
  assert.deepEqual(h.events(), ['QUERY_END', 'PROCESSING_END', 'EXPLAIN_START', 'EXPLAIN_END', 'TRIAL_END'])
})

test('E aborts mid-trial and late timers do nothing', async () => {
  const h = harness({ condition: 'verbal' })
  h.trial.key(' ')
  await h.until(() => h.trial.state === 'PROCESSING')
  h.trial.key('e')
  await h.until(() => false)
  assert.deepEqual(h.events(), ['QUERY_END', 'TRIAL_END'])
  assert.equal(h.trial.aborted, true)
})
