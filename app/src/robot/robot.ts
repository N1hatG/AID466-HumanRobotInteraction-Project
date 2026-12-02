// Primitive humanoid: torso, pan/tilt head with glowing eyes (visible gaze), two arms.
// All motions have fixed durations (study/config.ts T) and resolve on a timer, not on
// animation frames, so timing is identical even if rendering stutters.
import * as THREE from 'three'
import { T } from '../study/config.ts'

const Z = new THREE.Vector3(0, 0, 1)
const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms))
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)

const mat = (color: number, emissive = 0) =>
  new THREE.MeshStandardMaterial({ color, emissive, roughness: 0.5, metalness: 0.1 })
const WHITE = mat(0xe9ecef)
const GREY = mat(0x6c757d)
const DARK = mat(0x1f2933)

function limb(len: number, r: number) {
  // cylinder along +z starting at the pivot, so quaternion aims it
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 16), WHITE)
  m.rotation.x = Math.PI / 2
  m.position.z = len / 2
  return m
}

export class Robot {
  root = new THREE.Group()
  private body = new THREE.Group()
  private neck = new THREE.Group() // gaze rotation
  private tilt = new THREE.Group() // think() head tilt
  private arms: THREE.Group[] = [] // [right, left]
  private rest = new Map<THREE.Object3D, THREE.Quaternion>()
  private eyes = mat(0x111111, 0x33d6ff)
  private chest = mat(0x111111, 0x3388ff)
  private tweens = new Set<(now: number) => void>()
  thinking = false
  speaking = false

  constructor(pos: THREE.Vector3) {
    this.root.position.copy(pos)
    this.root.add(this.body)

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.3, 8, 24), WHITE)
    torso.scale.z = 0.65
    torso.position.y = 0.3
    const light = new THREE.Mesh(new THREE.CircleGeometry(0.035, 24), this.chest)
    light.position.set(0, 0.38, 0.132)
    const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 16), GREY)
    neckMesh.position.y = 0.6
    this.body.add(torso, light, neckMesh)

    this.neck.position.y = 0.62
    this.body.add(this.neck)
    this.neck.add(this.tilt)
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.24, 0.24), WHITE)
    head.position.y = 0.14
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.13), DARK)
    face.position.set(0, 0.15, 0.121)
    this.tilt.add(head, face)
    for (const x of [-0.06, 0.06]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), this.eyes)
      eye.position.set(x, 0.15, 0.125)
      this.tilt.add(eye)
    }

    // right arm at -x (robot faces +z, towards the participant), left arm at +x
    for (const x of [-0.27, 0.27]) {
      const s = new THREE.Group()
      s.position.set(x, 0.5, 0)
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), GREY)
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 12), GREY)
      hand.position.z = 0.48
      const finger = limb(0.07, 0.012)
      finger.position.z += 0.5
      s.add(shoulder, limb(0.48, 0.035), hand, finger)
      s.quaternion.setFromUnitVectors(Z, new THREE.Vector3(Math.sign(x) * 0.12, -1, 0.08).normalize())
      this.arms.push(s)
      this.body.add(s)
    }
    for (const o of [this.neck, ...this.arms]) this.rest.set(o, o.quaternion.clone())
  }

  /** Rotate o so its +z axis points at world point p, over ms. */
  private aim(o: THREE.Object3D, p: THREE.Vector3, ms: number) {
    const from = o.getWorldPosition(new THREE.Vector3())
    return this.turn(o, new THREE.Quaternion().setFromUnitVectors(Z, p.clone().sub(from).normalize()), ms)
  }

  private turn(o: THREE.Object3D, to: THREE.Quaternion, ms: number) {
    const from = o.quaternion.clone()
    const t0 = performance.now()
    const step = (now: number) => o.quaternion.slerpQuaternions(from, to, ease(Math.min(1, (now - t0) / ms)))
    this.tweens.add(step)
    return sleep(ms).then(() => {
      this.tweens.delete(step)
      o.quaternion.copy(to)
    })
  }

  gazeAt(p: THREE.Vector3) {
    return this.aim(this.neck, p, T.GAZE)
  }

  /** Points with the arm on the object's side (right arm for the centre). */
  pointAt(p: THREE.Vector3) {
    return this.aim(this.arms[p.x <= this.root.position.x + 0.01 ? 0 : 1], p, T.POINT)
  }

  /** Deictic confirmation: look and point together (ends after T.POINT). */
  deixis(p: THREE.Vector3) {
    return Promise.all([this.gazeAt(p), this.pointAt(p)]).then(() => {})
  }

  think(ms: number) {
    this.thinking = true
    return sleep(ms).then(() => void (this.thinking = false))
  }

  resetPose() {
    return Promise.all([...this.rest].map(([o, q]) => this.turn(o, q, T.RESET))).then(() => {})
  }

  /** Call every frame. Idle bob, think tilt and speech glow are identical in all conditions. */
  update(now: number) {
    for (const step of this.tweens) step(now)
    const s = now / 1000
    this.body.position.y = Math.sin(s * 1.6) * 0.004
    const target = this.thinking ? 0.18 : 0
    this.tilt.rotation.z += (target - this.tilt.rotation.z) * 0.1
    this.chest.emissiveIntensity = this.thinking ? 0.6 + 0.4 * Math.sin(s * 9) : 0.6
    this.eyes.emissiveIntensity = this.speaking ? 0.75 + 0.25 * Math.sin(s * 14) : 1
  }
}
