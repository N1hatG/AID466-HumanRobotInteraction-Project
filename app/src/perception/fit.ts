// Per-participant pointing classifier (docs/03 §Perception 3): nearest calibration centroid.
export type P = [number, number]
export interface Pt3 { x: number; y: number; z?: number }

/** Index of the nearest centroid (distance per axis divided by s), or null when there is no feature or no calibration. */
export function nearest(centroids: P[] | null, f: P | null, s: P = [1, 1]): number | null {
  if (!centroids?.length || !f) return null
  const d = (c: P) => Math.hypot((c[0] - f[0]) / s[0], (c[1] - f[1]) / s[1])
  let best = 0
  centroids.forEach((c, i) => d(c) < d(centroids[best]) && (best = i))
  return best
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

/** Majority vote over recent picks; conf = vote share. */
export function vote(picks: (number | null)[]): { guess: number | null; conf: number } {
  const c = new Map<number, number>()
  for (const p of picks) if (p !== null) c.set(p, (c.get(p) ?? 0) + 1)
  let guess: number | null = null, best = 0
  for (const [k, v] of c) if (v > best) (guess = k), (best = v)
  return { guess, conf: picks.length ? best / picks.length : 0 }
}
