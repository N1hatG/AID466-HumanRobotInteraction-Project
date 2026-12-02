import * as THREE from 'three'
import { createScene } from './scene/scene.ts'
import type { SetName } from './study/config.ts'

const world = createScene(document.querySelector<HTMLCanvasElement>('#c')!)
world.setObjects('S1')

// ?debug=1: 1-5 select, g gaze, p point, d deixis, t think, r reset, s/S2/P swap sets
if (new URLSearchParams(location.search).has('debug')) {
  let i = 0
  const sets: SetName[] = ['S1', 'S2', 'P']
  let si = 0
  addEventListener('keydown', e => {
    const p = () => world.targetPoint(i)
    if (/^[1-5]$/.test(e.key)) world.cue((i = Math.min(+e.key - 1, world.names().length - 1)), 1000)
    if (e.key === 'g') world.robot.gazeAt(p())
    if (e.key === 'p') world.robot.pointAt(p())
    if (e.key === 'd') world.robot.deixis(p())
    if (e.key === 't') world.robot.think(2000)
    if (e.key === 'r') world.robot.resetPose()
    if (e.key === 's') world.setObjects(sets[(si = (si + 1) % 3)])
  })
  Object.assign(window, { world, THREE })
}
