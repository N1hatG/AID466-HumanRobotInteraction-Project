// Least-squares affine map image feature (fx, fy) → screen (sx, sy) (docs/03 §Perception 3).
export type P = [number, number]
export type Affine = (p: P) => P

export function fitAffine(src: P[], dst: P[]): { map: Affine; residual: number } {
  // normal equations: (XᵀX) a = Xᵀy with X rows [fx, fy, 1], solved per output axis
  const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]
  const bx = [0, 0, 0], by = [0, 0, 0]
  src.forEach(([x, y], k) => {
    const r = [x, y, 1]
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) M[i][j] += r[i] * r[j]
      bx[i] += r[i] * dst[k][0]
      by[i] += r[i] * dst[k][1]
    }
  })
  const det = (m: number[][]) =>
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
  const D = det(M)
  if (Math.abs(D) < 1e-12) throw new Error('calibration points are degenerate')
  // Cramer's rule
  const solve = (b: number[]) => [0, 1, 2].map(c => det(M.map((row, i) => row.map((v, j) => (j === c ? b[i] : v)))) / D)
  const ax = solve(bx), ay = solve(by)
  const map: Affine = ([x, y]) => [ax[0] * x + ax[1] * y + ax[2], ay[0] * x + ay[1] * y + ay[2]]
  const residual = src.reduce((s, p, k) => s + Math.hypot(map(p)[0] - dst[k][0], map(p)[1] - dst[k][1]), 0) / src.length
  return { map, residual }
}

/** Majority vote over recent picks; conf = vote share. */
export function vote(picks: (number | null)[]): { guess: number | null; conf: number } {
  const c = new Map<number, number>()
  for (const p of picks) if (p !== null) c.set(p, (c.get(p) ?? 0) + 1)
  let guess: number | null = null, best = 0
  for (const [k, v] of c) if (v > best) (guess = k), (best = v)
  return { guess, conf: picks.length ? best / picks.length : 0 }
}
