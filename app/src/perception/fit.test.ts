import { test } from 'node:test'
import assert from 'node:assert/strict'
import { accuracy, heldOutAcc, isIndexExtended, mean, medianPoint, nearest, pose, recentVote, spread, vote, type P, type Pt3 } from './fit.ts'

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

test('medianPoint: resists single outlier frame during calibration', () => {
  const m = medianPoint([[0.2, 0.5], [0.21, 0.51], [0.19, 0.49], [0.95, 0.95], [0.2, 0.5]])
  assert.deepEqual(m, [0.2, 0.5])
})

test('isIndexExtended: accepts pointing (incl. toward camera in 3D), rejects curled finger', () => {
  assert.equal(isIndexExtended({ x: 0.5, y: 0.8, z: 0 }, { x: 0.5, y: 0.6, z: 0 }, { x: 0.5, y: 0.45, z: 0 }), true)
  assert.equal(isIndexExtended({ x: 0.5, y: 0.6, z: 0 }, { x: 0.5, y: 0.58, z: -0.05 }, { x: 0.5, y: 0.58, z: -0.11 }), true)
  assert.equal(isIndexExtended({ x: 0.5, y: 0.8, z: 0 }, { x: 0.5, y: 0.6, z: 0 }, { x: 0.5, y: 0.66, z: 0 }), false)
})

// ---- P01 fixes (docs/06: in-study pointing 2/10, right-most slot at vote share 1.0) ----

/** Hand model in MediaPipe landmark order: palm in the image plane, fingers up (−y), flexion bends toward the camera (−z).
 *  flex[f] = [MCP, PIP, DIP] in degrees for index, middle, ring, pinky. Thumb (1–4) unused. */
function hand(flex: number[][]): Pt3[] {
  const lm: Pt3[] = Array.from({ length: 21 }, () => ({ x: 0, y: 0, z: 0 }))
  const bones = [[0.40, 0.24, 0.14, 0.11], [0.38, 0.27, 0.17, 0.12], [0.36, 0.25, 0.16, 0.12], [0.33, 0.20, 0.12, 0.11]] // metacarpal → distal
  flex.forEach((angles, f) => {
    const x = -0.06 + 0.04 * f
    let p = { x, y: -bones[f][0], z: 0 }, a = 0
    lm[5 + 4 * f] = p
    angles.forEach((deg, j) => {
      a += (deg * Math.PI) / 180
      p = { x, y: p.y - bones[f][j + 1] * Math.cos(a), z: p.z - bones[f][j + 1] * Math.sin(a) }
      lm[6 + 4 * f + j] = p
    })
  })
  return lm
}
const RELAXED = [35, 50, 20], CURLED = [80, 100, 60], STRAIGHT = [0, 0, 0]

test('H2: the old index-only check accepts a relaxed (resting) hand; pose() does not', () => {
  const relaxed = hand([RELAXED, RELAXED, RELAXED, RELAXED])
  assert.equal(isIndexExtended(relaxed[0], relaxed[6], relaxed[8]), true) // P01: a resting hand counted as pointing
  assert.equal(pose(relaxed), 'indexOnly')
  assert.equal(pose(hand([STRAIGHT, STRAIGHT, STRAIGHT, STRAIGHT])), 'indexOnly') // open flat hand
  assert.equal(pose(hand([STRAIGHT, CURLED, CURLED, CURLED])), 'pointing')
  assert.equal(pose(hand([[10, 10, 5], [60, 80, 40], CURLED, RELAXED])), 'pointing') // lazy point: 2 of 3 curled is enough
  assert.equal(pose(hand([CURLED, CURLED, CURLED, CURLED])), 'hand') // fist
  assert.equal(pose(undefined), 'none')
  assert.equal(pose(relaxed, 0), 'pointing') // ?curl=0 restores the old check
})

/** 30 fps picks: [from ms, to ms, slot or null]. */
const picks = (...runs: [number, number, number | null][]) =>
  runs.flatMap(([a, b, i]) => Array.from({ length: Math.round((b - a) / 33) }, (_, k) => ({ t: a + k * 33, i })))

test('H1: recentVote finds the pointing before the hand dropped; the last-1-s rule does not', () => {
  const dropped = picks([0, 1500, 1], [1500, 3000, null]) // pointed at slot 1, then hand down (rejected) for 1.5 s
  assert.equal(recentVote(dropped, 3000, 1000, 0, 0.6).guess, null) // old rule (lookback 0) → "no hand" → WoZ
  const v = recentVote(dropped, 3000, 1000, 3000, 0.6)
  assert.equal(v.guess, 1)
  assert.equal(v.conf, 1)
  assert.ok(3000 - v.end > 1400 && 3000 - v.end < 1600) // window ends at the last pointing frame
})

test('recentVote: still pointing = old rule; flicker falls back to last 1 s; nothing older than lookback', () => {
  const still = picks([0, 3000, 2])
  const gc = ({ guess, conf }: { guess: number | null; conf: number }) => ({ guess, conf })
  assert.deepEqual(gc(recentVote(still, 3000, 1000, 3000, 0.6)), gc(recentVote(still, 3000, 1000, 0, 0.6))) // bench case
  // resting hand that still passes the gesture check (H2 not fixed): the newest stable run is the rest pose → slot 4
  assert.equal(recentVote(picks([0, 1500, 1], [1500, 3000, 4]), 3000, 1000, 3000, 0.6).guess, 4)
  const flicker = Array.from({ length: 90 }, (_, k) => ({ t: k * 33, i: k % 2 }))
  const f = recentVote(flicker, 3000, 1000, 3000, 0.6)
  assert.ok(f.conf < 0.6 && f.end === 3000)
  assert.equal(recentVote(picks([0, 500, 1], [500, 4000, null]), 4000, 1000, 3000, 0.6).guess, null)
})

test('H3: held-out calibration accuracy is below resubstitution when the hand drifts', () => {
  const at = (xs: number[]): P[] => xs.map(x => [x, 0.5])
  const drift = [at([0.30, 0.31, 0.29, 0.46, 0.47, 0.45]), at([0.50, 0.51, 0.52, 0.53, 0.54, 0.52])]
  assert.ok(heldOutAcc(drift) < accuracy(drift, drift))
  const clean = [at([0.30, 0.31, 0.29, 0.30]), at([0.60, 0.61, 0.59, 0.60])]
  assert.equal(accuracy(clean, clean), 1)
  assert.equal(heldOutAcc(clean), 1)
})

test('nearest maxD: a resting hand past the right-most centroid is no prediction, not slot 4 (review 16 Dec)', () => {
  const c: P[] = [[0.332, 0.776], [0.441, 0.777], [0.576, 0.732], [0.681, 0.728], [0.848, 0.649]] // P01 calibration medians
  const s: P = [0.015, 0.04] // plausible pooled SD (P01 did not log it)
  assert.equal(nearest(c, [0.95, 0.92], s), 4) // P01 signature: everything right of slot 4 wins slot 4
  assert.equal(nearest(c, [0.95, 0.92], s, 3), null)
  assert.equal(nearest(c, [0.585, 0.75], s, 3), 2) // real pointing near a centroid is kept
})
