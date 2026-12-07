// Webcam pointing estimate (docs/03 §Perception). Frames stay in memory; nothing is stored.
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision'
import { fitAffine, vote, type Affine, type P } from './fit.ts'

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm'
const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'
/** MCP→TIP extrapolation factor; tune in the pilot with ?k=. */
const K = +(new URLSearchParams(location.search).get('k') ?? 1)

let feature: P | null = null // latest pointing feature, mirrored image coords 0..1
let map: Affine | null = null
let picks: { t: number; i: number | null }[] = []
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

export const perception = {
  ok: false,
  /** Start webcam + HandLandmarker. pick maps a screen point to an object index. Resolves false if unavailable. */
  async start(pick: (x: number, y: number) => number | null, cursor?: HTMLElement) {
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
        const pt = feature && map ? map(feature) : null
        picks.push({ t: now, i: pt ? pick(pt[0], pt[1]) : null })
        picks = picks.filter(p => now - p.t < 2000)
        if (cursor) {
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

  /** 5-dot calibration: participant points at each dot for 2 s. Returns the mean residual in px. */
  async calibrate(host: HTMLElement, log: (e: string, d: Record<string, unknown>) => void) {
    const W = innerWidth, H = innerHeight
    const dots: P[] = [[0.5, 0.5], [0.2, 0.25], [0.8, 0.25], [0.2, 0.75], [0.8, 0.75]].map(([x, y]) => [x * W, y * H])
    const src: P[] = [], dst: P[] = []
    const el = document.createElement('div')
    el.id = 'dot'
    host.append(el)
    for (const [i, [x, y]] of dots.entries()) {
      el.style.left = x + 'px'
      el.style.top = y + 'px'
      await sleep(500) // time to move the hand
      const got: P[] = []
      for (let k = 0; k < 15; k++, await sleep(100)) if (feature) got.push(feature)
      if (!got.length) continue
      const f: P = [got.reduce((s, p) => s + p[0], 0) / got.length, got.reduce((s, p) => s + p[1], 0) / got.length]
      src.push(f), dst.push([x, y])
      log('CALIB_POINT', { i, screen: [x, y], feature: f, frames: got.length })
    }
    el.remove()
    if (src.length < 4) return null
    const fit = fitAffine(src, dst)
    map = fit.map
    return fit.residual
  },
}
