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
} as const
export type SetName = keyof typeof SETS
export type Condition = 'verbal' | 'deictic' | 'practice'

export const EXPLANATIONS: Record<string, string> = explanations
export const SAY = {
  confirm: (name: string) => `Do you mean the ${name}?`,
  repair: 'Sorry, which one did you mean?',
}
