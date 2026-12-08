// Per-participant pointing classifier (docs/03 §Perception 3): nearest calibration centroid.
export type P = [number, number]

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

/** Majority vote over recent picks; conf = vote share. */
export function vote(picks: (number | null)[]): { guess: number | null; conf: number } {
  const c = new Map<number, number>()
  for (const p of picks) if (p !== null) c.set(p, (c.get(p) ?? 0) + 1)
  let guess: number | null = null, best = 0
  for (const [k, v] of c) if (v > best) (guess = k), (best = v)
  return { guess, conf: picks.length ? best / picks.length : 0 }
}
