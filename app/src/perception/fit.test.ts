import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mean, nearest, vote } from './fit.ts'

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
