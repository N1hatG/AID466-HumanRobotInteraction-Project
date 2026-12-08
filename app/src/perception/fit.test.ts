import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mean, nearest, spread, vote } from './fit.ts'

test('nearest: closest calibration centroid, null without data', () => {
  const c = [mean([[0.1, 0.5], [0.3, 0.5]]), [0.5, 0.5], [0.8, 0.4]] as [number, number][]
  assert.deepEqual(c[0], [0.2, 0.5])
  assert.equal(nearest(c, [0.25, 0.6]), 0)
  assert.equal(nearest(c, [0.75, 0.45]), 2)
  assert.equal(nearest(null, [0.5, 0.5]), null)
  assert.equal(nearest(c, null), null)
})

test('vote: majority + share, nulls count against confidence', () => {
  assert.deepEqual(vote([1, 1, 2, null]), { guess: 1, conf: 0.5 })
  assert.deepEqual(vote([]), { guess: null, conf: 0 })
})

test('spread: noisy y axis is down-weighted', () => {
  const frames: [number, number][][] = [[[0.2, 0.3], [0.2, 0.7]], [[0.4, 0.3], [0.4, 0.7]]]
  const c = frames.map(mean)
  const s = spread(frames, c)
  assert.equal(s[0], 1e-3) // no x spread -> floor
  assert.ok(Math.abs(s[1] - 0.2) < 1e-9)
  const c2: [number, number][] = [[0.2, 0.5], [0.4, 0.9]]
  assert.equal(nearest(c2, [0.38, 0.55]), 0) // unscaled: y gap wins
  assert.equal(nearest(c2, [0.38, 0.55], [0.05, 1]), 1) // y noisy: x decides
})
