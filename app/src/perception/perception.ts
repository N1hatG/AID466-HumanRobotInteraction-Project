// Webcam pointing estimate (docs/03 §Perception). Frames stay in memory; nothing is stored.
// Calibration: the participant points at each of the 5 object slots; afterwards each frame is
// classified as the slot with the nearest median calibration centroid (scaled by calibration spread).
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision'
import { accuracy, heldOutAcc, medianPoint, nearest, pose, recentVote, spread, type P, type Pose } from './fit.ts'

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm'
const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'
/** MCP→TIP extrapolation factor; tune in the pilot with ?k=. */
const K = +(new URLSearchParams(location.search).get('k') ?? 0.25)
/** How many of middle/ring/pinky must be curled for a pointing pose; ?curl=0 = the old index-only check (P01 fix, 16 Dec). */
const CURL = +(new URLSearchParams(location.search).get('curl') ?? 2)
/** ?simcam=1: no webcam, the mouse position stands in for the fingertip. For testing the flow only; logged as delegate 'SIM'. */
const SIM = new URLSearchParams(location.search).has('simcam')
/** Frames farther than this many pooled calibration SDs from every slot give no prediction; ?rej=0 = off (review 16 Dec).
 *  Off by default in SIM: a still mouse calibrates to SD ≈ 0, so any later offset would be rejected. */
const REJ = +(new URLSearchParams(location.search).get('rej') ?? (SIM ? 0 : 3)) || Infinity
/** Vote share needed to accept the estimate; below it (or no hand) the wizard's target is used: WoZ fallback. */
export const CONF_MIN = 0.6
/** Vote window, and how far before QUERY_END it may end (the hand often drops before the question ends). */
const WIN = 1000
const LOOKBACK = 3000

let feature: P | null = null // latest pointing feature, mirrored image coords 0..1
let frameSeq = 0
let centroids: P[] | null = null
let scale: P = [1, 1]
let picks: { t: number; i: number | null; f: P | null; pose: Pose }[] = []
let previewEl: HTMLElement | null = null
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

async function createLandmarker() {
  const vision = await FilesetResolver.forVisionTasks(WASM)
  for (const delegate of ['GPU', 'CPU'] as const) {
    try {
      const hl = await HandLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: MODEL, delegate },
        runningMode: 'VIDEO',
        numHands: 1,
      })
      return { hl, delegate }
    } catch (e) {
      console.warn(`HandLandmarker ${delegate} delegate failed`, e)
    }
  }
  throw new Error('HandLandmarker failed on both GPU and CPU delegates')
}

export const perception = {
  ok: false,
  delegate: null as 'GPU' | 'CPU' | 'SIM' | null,

  setPreview(visible: boolean) {
    if (previewEl) previewEl.style.display = visible ? 'block' : 'none'
  },

  /** Start webcam + HandLandmarker. screenOf(i) places the debug cursor on slot i. Resolves false if unavailable. */
  async start(cursor?: HTMLElement, screenOf?: (i: number) => [number, number] | null) {
    /** Classify the latest feature and keep LOOKBACK + WIN of picks for the vote and the diagnostics. */
    const track = (now: number, ps: Pose) => {
      const i = nearest(centroids, feature, scale, REJ)
      picks.push({ t: now, i, f: feature, pose: ps })
      picks = picks.filter(p => now - p.t < LOOKBACK + WIN)
      if (cursor) {
        const pt = i === null ? null : screenOf?.(i)
        cursor.style.display = pt ? 'block' : 'none'
        if (pt) cursor.style.transform = `translate(${pt[0]}px, ${pt[1]}px)`
      }
    }
    if (SIM) {
      let m: P | null = null
      addEventListener('pointermove', e => (m = [e.clientX / innerWidth, e.clientY / innerHeight]))
      document.documentElement.addEventListener('pointerleave', () => (m = null)) // mouse off the page = no hand
      setInterval(() => ((feature = m), frameSeq++, track(performance.now(), m ? 'pointing' : 'none')), 33) // ~30 fps like the webcam
      this.delegate = 'SIM'
      return (this.ok = true)
    }
    try {
      const video = document.createElement('video')
      video.srcObject = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } })
      video.muted = true
      video.playsInline = true
      await video.play()

      // Live mirrored preview (never recorded or stored); shown during calibration and overlay modes.
      previewEl = document.createElement('div')
      previewEl.id = 'cam-preview'
      const box = document.createElement('div')
      box.className = 'cam-box'
      const dot = document.createElement('div')
      dot.className = 'cam-dot'
      box.append(video, dot)
      const status = document.createElement('div')
      status.className = 'cam-status'
      status.textContent = 'Starting hand tracker…'
      previewEl.append(box, status)
      document.body.append(previewEl)

      const { hl, delegate } = await createLandmarker()
      this.delegate = delegate
      status.textContent = 'No hand in camera view'

      let lastVideoTime = -1
      let lastTs = 0
      let errCount = 0
      const loop = () => {
        try {
          const now = performance.now()
          if (video.readyState >= 2 && video.videoWidth > 0 && video.currentTime !== lastVideoTime) {
            lastVideoTime = video.currentTime
            const ts = Math.max(Math.floor(now), lastTs + 1)
            lastTs = ts
            const lm = hl.detectForVideo(video, ts).landmarks[0]
            const ps = pose(lm, CURL)
            feature = ps === 'pointing' ? [1 - (lm[8].x + K * (lm[8].x - lm[5].x)), lm[8].y + K * (lm[8].y - lm[5].y)] : null
            frameSeq++
            status.textContent = feature ? 'Pointing hand detected' : lm ? 'Extend index finger' : 'No hand in camera view'
            status.dataset.ok = feature ? '1' : '0'
            dot.style.display = feature ? 'block' : 'none'
            if (lm && feature) {
              dot.style.left = `${(1 - lm[8].x) * 100}%`
              dot.style.top = `${lm[8].y * 100}%`
            }
            track(now, ps)
          }
        } catch (e) {
          if (++errCount <= 3) console.warn('perception frame error', e)
        } finally {
          requestAnimationFrame(loop)
        }
      }
      requestAnimationFrame(loop)
      return (this.ok = true)
    } catch (e) {
      previewEl?.remove()
      previewEl = null
      console.warn('perception unavailable', e)
      return false
    }
  },

  /** Majority vote over the newest confident 1-s window ending within `lookback` ms; lookback 0 = the last 1 s (docs/03). */
  guess(lookback = LOOKBACK) {
    return recentVote(picks, performance.now(), WIN, lookback, CONF_MIN)
  },

  /** Per-trial pointing diagnostics for the log (QUERY_END, BENCH). Slots are indices 0–4, left → right. */
  diag(lookback = LOOKBACK) {
    const now = performance.now()
    const recent = picks.filter(p => now - p.t < LOOKBACK)
    const g = this.guess(lookback), old = this.guess(0)
    const fs = picks.filter(p => p.f && p.t > g.end - WIN && p.t <= g.end).map(p => p.f!)
    const last = [...picks].reverse().find(p => p.f)
    return {
      pickHist3s: [0, 1, 2, 3, 4].map(i => recent.filter(p => p.i === i).length), // frames per slot, last 3 s
      poses3s: Object.fromEntries((['none', 'hand', 'indexOnly', 'pointing'] as const).map(k => [k, recent.filter(p => p.pose === k).length])),
      msSincePointing: last ? Math.round(now - last.t) : null,
      voteEndMsAgo: Math.round(now - g.end), // 0 = window ends at QUERY_END (the old rule)
      voteFeature: fs.length ? medianPoint(fs).map(x => +x.toFixed(3)) : null, // median pointing feature in the vote window
      last1s: { guess: old.guess, conf: +old.conf.toFixed(2) }, // the pre-16-Dec rule, for comparison
    }
  },

  /** Held-out accuracy of the last calibration (heldOutAcc), or null. */
  calibHeldOut: null as number | null,
  params: { k: K, curlMin: CURL, rejectSD: REJ === Infinity ? null : REJ, winMs: WIN, lookbackMs: LOOKBACK, confMin: CONF_MIN },

  /** Cue each of n slots; participant points at it for ~2 s. Returns training accuracy (share of frames classified right); sets calibHeldOut. */
  async calibrate(
    n: number,
    cue: (i: number) => void,
    clearCue: () => void,
    log: (e: string, d: Record<string, unknown>) => void,
    onProgress?: (step: number, total: number, msg: string) => void,
  ) {
    centroids = null
    scale = [1, 1]
    picks = []
    this.calibHeldOut = null
    const frames: P[][] = []
    for (let i = 0; i < n; i++) {
      cue(i)
      onProgress?.(i + 1, n, 'Point at the ball with the yellow ring…')
      await sleep(900) // time to move the hand
      const waitEnd = performance.now() + 2000
      while (!feature && performance.now() < waitEnd) await sleep(50)
      onProgress?.(i + 1, n, feature ? 'Hold steady…' : 'Hand not seen — raise finger into camera view')
      const got: P[] = []
      let lastSeq = -1
      const collectEnd = performance.now() + 1600
      while (got.length < 20 && performance.now() < collectEnd) {
        if (feature && frameSeq !== lastSeq) {
          got.push(feature)
          lastSeq = frameSeq
        }
        await sleep(50)
      }
      frames.push(got)
      log('CALIB_POINT', { i, feature: got.length ? medianPoint(got) : null, frames: got.length })
    }
    clearCue()
    if (frames.some(f => f.length < 3)) return null
    centroids = frames.map(medianPoint)
    scale = spread(frames, centroids)
    this.calibHeldOut = heldOutAcc(frames, REJ) // the in-study classifier, incl. distance rejection
    return accuracy(frames, frames) // resubstitution, no rejection (unchanged ≥ 80 % repeat rule); optimistic, see calibHeldOut
  },
}
