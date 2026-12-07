import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fitAffine, vote, type P } from './fit.ts'

test('fitAffine recovers a known affine map', () => {
  const f = ([x, y]: P): P => [1200 * x - 80 * y + 30, 40 * x + 900 * y - 10]
  const src: P[] = [[0.5, 0.5], [0.2, 0.2], [0.8, 0.2], [0.2, 0.8], [0.8, 0.8]]
  const { map, residual } = fitAffine(src, src.map(f))
  assert.ok(residual < 1e-6)
  const [x, y] = map([0.3, 0.6])
  assert.ok(Math.abs(x - f([0.3, 0.6])[0]) < 1e-6 && Math.abs(y - f([0.3, 0.6])[1]) < 1e-6)
})

test('vote: majority + share, nulls count against confidence', () => {
  assert.deepEqual(vote([1, 1, 2, null]), { guess: 1, conf: 0.5 })
  assert.deepEqual(vote([]), { guess: null, conf: 0 })
})
