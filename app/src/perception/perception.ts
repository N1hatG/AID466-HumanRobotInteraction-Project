// Webcam pointing estimate (docs/03 §Perception). Frames stay in memory; nothing is stored.
// Calibration: the participant points at each of the 5 object slots; afterwards each frame is
// classified as the slot with the nearest calibration feature (robust to noisy, foreshortened pointing).
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision'
import { mean, nearest, spread, vote, type P } from './fit.ts'

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm'
const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'
/** MCP→TIP extrapolation factor; tune in the pilot with ?k=. */
const K = +(new URLSearchParams(location.search).get('k') ?? 0.5)
/** Vote share needed to accept the estimate; below it (or no hand) the wizard's target is used: WoZ fallback. */
export const CONF_MIN = 0.6

let feature: P | null = null // latest pointing feature, mirrored image coords 0..1
let centroids: P[] | null = null
let scale: P = [1, 1]
let picks: { t: number; i: number | null }[] = []
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

export const perception = {
  ok: false,
  /** Start webcam + HandLandmarker. screenOf(i) places the debug cursor on slot i. Resolves false if unavailable. */
  async start(cursor?: HTMLElement, screenOf?: (i: number) => [number, number] | null) {
    try {
      const video = document.createElement('video')
      video.srcObject = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } })
      video.muted = true
      await video.play()
      const hl = await HandLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(WASM), {
        baseOptions: { modelAssetPath: MODEL, delegate: 'GPU' },
        runningMode: 'VIDEO',
        numHands: 1,
      })
      const loop = () => {
        const now = performance.now()
        const lm = hl.detectForVideo(video, now).landmarks[0]
        feature = lm ? [1 - (lm[8].x + K * (lm[8].x - lm[5].x)), lm[8].y + K * (lm[8].y - lm[5].y)] : null
        const i = nearest(centroids, feature, scale)
        picks.push({ t: now, i })
        picks = picks.filter(p => now - p.t < 2000)
        if (cursor) {
          const pt = i === null ? null : screenOf?.(i)
          cursor.style.display = pt ? 'block' : 'none'
          if (pt) cursor.style.transform = `translate(${pt[0]}px, ${pt[1]}px)`
        }
        requestAnimationFrame(loop)
      }
      loop()
      return (this.ok = true)
    } catch (e) {
      console.warn('perception unavailable', e)
      return false
    }
  },

  /** Majority vote over the last ms (docs/03: 1 s before QUERY_END). */
  guess(ms = 1000) {
    const now = performance.now()
    return vote(picks.filter(p => now - p.t < ms).map(p => p.i))
  },

  /** Cue each of n slots; the participant points at it for ~2 s. Returns training accuracy (share of frames classified right). */
  async calibrate(n: number, cue: (i: number) => void, log: (e: string, d: Record<string, unknown>) => void) {
    const frames: P[][] = []
    for (let i = 0; i < n; i++) {
      cue(i)
      await sleep(800) // time to move the hand
      const got: P[] = []
      for (let k = 0; k < 20; k++, await sleep(100)) if (feature) got.push(feature)
      frames.push(got)
      log('CALIB_POINT', { i, feature: got.length ? mean(got) : null, frames: got.length })
    }
    if (frames.some(f => f.length < 3)) return null
    centroids = frames.map(mean)
    scale = spread(frames, centroids)
    const all = frames.flatMap((f, i) => f.map(p => nearest(centroids, p, scale) === i))
    return all.filter(Boolean).length / all.length
  },
}
