// Per-participant pointing classifier (docs/03 §Perception 3): nearest calibration centroid.
export type P = [number, number]

/** Index of the nearest centroid, or null when there is no feature or no calibration. */
export function nearest(centroids: P[] | null, f: P | null): number | null {
  if (!centroids?.length || !f) return null
  let best = 0
  centroids.forEach((c, i) => {
    if (Math.hypot(c[0] - f[0], c[1] - f[1]) < Math.hypot(centroids[best][0] - f[0], centroids[best][1] - f[1])) best = i
  })
  return best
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
