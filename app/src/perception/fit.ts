// Per-participant pointing classifier (docs/03 §Perception 3): nearest calibration centroid.
export type P = [number, number]
export interface Pt3 { x: number; y: number; z?: number }

/** Index of the nearest centroid (distance per axis divided by s), or null when there is no feature, no calibration,
 *  or the frame is farther than maxD (scaled units, i.e. SDs) from every centroid, e.g. a resting hand off to the side. */
export function nearest(centroids: P[] | null, f: P | null, s: P = [1, 1], maxD = Infinity): number | null {
  if (!centroids?.length || !f) return null
  const d = (c: P) => Math.hypot((c[0] - f[0]) / s[0], (c[1] - f[1]) / s[1])
  let best = 0
  centroids.forEach((c, i) => d(c) < d(centroids[best]) && (best = i))
  return d(centroids[best]) <= maxD ? best : null
}

/** Pooled within-slot SD per axis: noisy axes (usually vertical) count less in nearest(). */
export function spread(frames: P[][], centroids: P[]): P {
  const sd = (a: 0 | 1) => Math.sqrt(frames.flatMap((f, i) => f.map(p => (p[a] - centroids[i][a]) ** 2)).reduce((x, y) => x + y, 0) / frames.flat().length) || 1e-3
  return [sd(0), sd(1)]
}

export const mean = (ps: P[]): P => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length]

export function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

/** Component-wise median centroid (resists hand-transition outliers during calibration). */
export const medianPoint = (ps: P[]): P => [median(ps.map(p => p[0])), median(ps.map(p => p[1]))]

const dist3 = (a: Pt3, b: Pt3) => Math.hypot(a.x - b.x, a.y - b.y, (a.z ?? 0) - (b.z ?? 0))

/** True when the index finger is extended rather than curled/resting (3D handles camera-axis foreshortening). */
export function isIndexExtended(wrist: Pt3, pip: Pt3, tip: Pt3): boolean {
  return dist3(wrist, tip) > dist3(wrist, pip) * 1.03
}

export type Pose = 'none' | 'hand' | 'indexOnly' | 'pointing'
/** Hand pose from MediaPipe landmarks: no hand · hand (index not extended) · indexOnly (index extended but fewer than
 *  curlMin of middle/ring/pinky curled, e.g. a relaxed resting hand) · pointing. The index-only check alone accepted
 *  a relaxed hand (P01, docs/06). curlMin = 0 restores it. A finger is curled when its tip is nearer the wrist than its PIP. */
export function pose(lm: Pt3[] | undefined, curlMin = 2): Pose {
  if (!lm) return 'none'
  if (!isIndexExtended(lm[0], lm[6], lm[8])) return 'hand'
  const curled = [[10, 12], [14, 16], [18, 20]].filter(([pip, tip]) => dist3(lm[0], lm[tip]) < dist3(lm[0], lm[pip])).length
  return curled >= curlMin ? 'pointing' : 'indexOnly'
}

/** Majority vote over recent picks; conf = vote share. */
export function vote(picks: (number | null)[]): { guess: number | null; conf: number } {
  const c = new Map<number, number>()
  for (const p of picks) if (p !== null) c.set(p, (c.get(p) ?? 0) + 1)
  let guess: number | null = null, best = 0
  for (const [k, v] of c) if (v > best) (guess = k), (best = v)
  return { guess, conf: picks.length ? best / picks.length : 0 }
}

/**
 * Vote over the most recent `win`-ms window that ends on a pointing frame within the last `lookback` ms and reaches vote
 * share `min`; if none does, the window ending now (the old fixed rule; lookback 0 = old rule). SPACE comes at the end of
 * the question, often after the hand has dropped, so the window ending at SPACE can hold no pointing at all (P01).
 */
export function recentVote(picks: { t: number; i: number | null }[], now: number, win: number, lookback: number, min: number) {
  const inWin = (end: number) => vote(picks.filter(p => p.t > end - win && p.t <= end).map(p => p.i))
  for (let j = picks.length - 1; j >= 0 && now - picks[j].t <= lookback; j--) {
    if (picks[j].i === null || picks[j].t - win < picks[0].t) continue // a window needs a full win of history
    const v = inWin(picks[j].t)
    if (v.guess !== null && v.conf >= min) return { ...v, end: picks[j].t }
  }
  return { ...inWin(now), end: now }
}

/** Share of test frames classified as their own slot by centroids + spread fitted on train (rejected frames count as wrong). */
export function accuracy(train: P[][], test: P[][], maxD = Infinity): number {
  const c = train.map(medianPoint), s = spread(train, c)
  const hits = test.flatMap((f, i) => f.map(p => nearest(c, p, s, maxD) === i))
  return hits.filter(Boolean).length / hits.length
}

/** Calibration accuracy without resubstitution: fit on the first half (in time) of each slot's frames, test on the second, and vice versa. */
export function heldOutAcc(frames: P[][], maxD = Infinity): number {
  const a = frames.map(f => f.slice(0, f.length >> 1)), b = frames.map(f => f.slice(f.length >> 1))
  return (accuracy(a, b, maxD) + accuracy(b, a, maxD)) / 2
}
