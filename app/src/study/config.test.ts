import { test } from 'node:test'
import assert from 'node:assert/strict'
import { session } from './config.ts'

test('session: counterbalancing by PID mod 4, stable per-PID order', () => {
  assert.equal(session('P01').seq, 'AB-S1')
  assert.equal(session('P02').seq, 'BA-S1')
  assert.equal(session('P03').seq, 'AB-S2')
  assert.equal(session('P04').seq, 'BA-S2')
  assert.deepEqual(session('P07'), session('P07'))
  for (const b of session('P05').blocks) assert.deepEqual([...b.order].sort(), [0, 1, 2, 3, 4])
  assert.throws(() => session('X'))
})
