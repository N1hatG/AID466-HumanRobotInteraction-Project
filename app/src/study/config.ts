// Every controlled variable of the study lives here (docs/04 §Variables).
import explanations from './explanations.json' with { type: 'json' }

/** Fixed durations in ms (docs/03 §Robot). Identical in both conditions. */
export const T = {
  PROCESSING: 2000, // think() before confirmation
  GAZE: 600,
  POINT: 800,
  HOLD: 1000, // deictic: hold the point before explaining
  RESET: 600, // resetPose() after the explanation
  CUE: 2500, // trial cue ring under the object to ask about
} as const

/** Scripted wrong-object trials (RQ3). Trial 4 of each study block. */
export const ERROR_TRIALS = true
export const ERROR_TRIAL = 4

export const SETS = {
  S1: ['gear', 'pulley', 'spring', 'lever', 'valve'],
  S2: ['battery', 'magnet', 'lens', 'bulb', 'compass'],
  P: ['cube', 'ball'],
  C: ['ball', 'ball', 'ball', 'ball', 'ball'], // calibration markers at the 5 study slots
} as const
export type SetName = keyof typeof SETS
export type Condition = 'verbal' | 'deictic' | 'practice'

export const EXPLANATIONS: Record<string, string> = explanations
export const SAY = {
  confirm: (name: string) => `Do you mean the ${name}?`,
  repair: 'Sorry, which one did you mean?',
}

/** Counterbalancing (docs/04 §Design): PID mod 4 → [block1, block2]. */
const SEQ: Record<number, [string, Condition, SetName][]> = {
  1: [['A', 'verbal', 'S1'], ['B', 'deictic', 'S2']],
  2: [['B', 'deictic', 'S1'], ['A', 'verbal', 'S2']],
  3: [['A', 'verbal', 'S2'], ['B', 'deictic', 'S1']],
  0: [['B', 'deictic', 'S2'], ['A', 'verbal', 'S1']],
}

/** Deterministic PRNG so a PID always gets the same trial order. */
function mulberry32(a: number) {
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface Block { condition: Condition; set: SetName; order: number[] }

/** Session config for "P07": sequence label (e.g. "AB-S1") + 2 blocks with a shuffled trial order. */
export function session(pid: string) {
  const n = parseInt(pid.replace(/\D/g, ''), 10)
  if (!(n > 0)) throw new Error(`bad PID ${pid}`)
  const rnd = mulberry32(n)
  const blocks: Block[] = SEQ[n % 4].map(([, condition, set]) => {
    const order = [0, 1, 2, 3, 4]
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1))
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    return { condition, set, order }
  })
  const seq = SEQ[n % 4].map(b => b[0]).join('') + '-' + blocks[0].set
  return { pid, seq, blocks }
}
