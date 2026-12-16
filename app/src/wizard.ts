// Wizard panel: sends keys to the participant view and shows its state (docs/03 §Trial state machine).
// Keys or the on-screen buttons (a phone or second laptop works too, see src/bus.ts).
import { listen, send } from './bus.ts'
import { session } from './study/config.ts'

const CONF_MIN = 0.6 // = perception.ts CONF_MIN
const KEYS: [string, string][] = [
  [' ', 'Space · question ended'], ['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'],
  ['y', 'Y · yes'], ['n', 'N · no / objects'], ['r', 'R · repeat'], ['e', 'E · end block'],
]
/** What the wizard does next, per trial state. */
const HINT: Record<string, string> = {
  IDLE: 'Press <b>1–5</b> for the object they point at, then <b>Space</b> the instant their question ends.',
  PROCESSING: 'Robot is thinking (2 s). Wait.',
  CONFIRM: 'Robot is confirming. Wait.',
  WAIT_REPLY: 'Robot asked "Do you mean…?" Press <b>Y</b> as soon as they say yes, <b>N</b> if they say no.',
  HOLD: 'Robot is pointing. Press <b>N</b> only if they object ("no, the other one").',
  EXPLAIN: 'Robot is explaining. Press <b>N</b> only if they object.',
  REPAIR: 'Robot asked "Which one?" When they point again press <b>1–5</b> (or <b>Space</b> if the green object is already right).',
  DONE: 'Trial finished. Wait for the next ring.',
}
/** What N does right now (trial.ts key()); anything not listed: nothing. N cannot be undone. */
const N_NOW: Record<string, string> = {
  WAIT_REPLY: 'robot asks "Sorry, which one did you mean?"',
  HOLD: 'robot stops pointing and asks "Sorry, which one did you mean?"',
  EXPLAIN: '<b>robot stops the explanation</b> and asks "Sorry, which one did you mean?" Only for a clear spoken "no".',
}
/** Between trials: what the participant is doing. */
const SCREEN: Record<string, string> = {
  start: 'Experimenter types the PID and clicks Begin.',
  consent: 'Participant reads the consent screen.',
  demographics: 'Participant fills in "About you".',
  calibration: 'Calibration: participant points at each ringed ball.',
  instructions: 'Participant reads the instructions and clicks Start.',
  trials: 'Next trial starts in a moment.',
  questionnaire: 'Participant fills in the questionnaire. Stay silent.',
  final: 'Participant answers the last questions.',
  debrief: 'Debriefing on screen.',
  done: 'Session complete. Logs were downloaded on the participant laptop.',
  bench: 'Pointing benchmark running.',
}

const w = document.querySelector<HTMLElement>('#w')!
const logEl = document.querySelector<HTMLElement>('#log')!
const pad = document.querySelector<HTMLElement>('#pad')!
let lastStatus = 0
const lines: string[] = []
const mirror: Record<string, unknown[]> = {} // second log backup, on this device, one per run
const run: Record<string, string> = {} // PID → its current run: PID + wall time of its first event, so a restart never overwrites

for (const [k, label] of KEYS) {
  const b = Object.assign(document.createElement('button'), { textContent: label })
  b.addEventListener('click', () => (send({ type: 'key', k }), b.blur()))
  pad.append(b)
}
addEventListener('keydown', e => {
  const k = e.key.toLowerCase()
  if (!KEYS.some(([key]) => key === k) || e.repeat) return
  e.preventDefault()
  send({ type: 'key', k })
})

listen(d => {
  if (d.type === 'log') {
    const e = d.e
    if (e.event === 'SESSION_START' || !run[e.pid]) run[e.pid] = `${e.pid}-${e.wall.slice(0, 19).replace(/\D/g, '')}`
    ;(mirror[run[e.pid]] ??= []).push(e)
    try {
      localStorage.setItem(`aid466-wizard-${run[e.pid]}`, JSON.stringify(mirror[run[e.pid]]))
    } catch {} // storage full: the participant laptop's downloads are the main record
    lines.unshift(`${(e.t / 1000).toFixed(2).padStart(9)}  b${e.block} t${e.trial}  ${e.event.padEnd(20)} ${JSON.stringify(e.data).slice(0, 90)}`)
    logEl.textContent = lines.slice(0, 14).join('\n')
    return
  }
  if (d.type !== 'status') return
  lastStatus = performance.now()
  const names: string[] = d.names
  const target = names.indexOf(d.target)
  const ok = d.perceptionGuess != null && d.perceptionGuess === d.target && d.perceptionConf >= CONF_MIN
  const inTrial = d.state !== '-'
  // The ringed object, from the same per-PID order the participant view uses (practice: main.ts runBlock(0, [0, 1])).
  const cued = inTrial ? (d.block ? session(d.pid).blocks[d.block - 1].order : [0, 1])[d.trial - 1] : -1
  const key = (i: number) => `<b>${i + 1} ${names[i]}</b>`
  const early = d.state === 'IDLE' || d.state === 'PROCESSING' // the target can still change what the robot confirms
  const off = inTrial && target !== cued
    ? d.errorTrial && early
      ? `<div class="warn">ERROR TRIAL: you selected ${key(target)}, the ring was on ${key(cued)}. The wrong object will be built on ${names[target]}. Press <b>${cued + 1}</b> now unless they clearly pointed at ${names[target]}.</div>`
      : `<div class="caution">Selected ${key(target)} ≠ ringed ${key(cued)}. Fine only if they really pointed there${early ? `; else press <b>${cued + 1}</b>` : ''}.</div>`
    : ''
  w.innerHTML = `
    <table><tr><td>PID</td><td><b>${d.pid || '-'}</b> (${d.seq || '-'})</td><td>Screen</td><td>${d.screen}</td><td>Camera</td><td>${d.cam}</td></tr>
    <tr><td>Block</td><td>${d.block} · <b>${d.condition || '-'}</b> · ${d.objectSet || '-'}</td><td>Trial</td><td>${d.trial || '-'}</td></tr></table>
    ${d.cam === 'off' ? '<div class="warn">Camera off: every trial uses your target (WoZ). The study still works.</div>' : ''}
    ${d.backupOk === false ? '<div class="warn">Participant laptop backup storage is full: make sure the downloads arrive.</div>' : ''}
    <div class="state">${d.state}</div>
    <div class="hint">${inTrial ? HINT[d.state] ?? '' : SCREEN[d.screen] ?? ''}</div>
    ${d.errorTrial && inTrial && d.robot !== d.target ? `<div class="err">Error trial (on purpose): the robot will confirm <b>${d.robot}</b>, not their object. Just react to what they say.</div>` : ''}
    ${off}
    ${d.state === 'IDLE' && !d.wizardPressed && !off ? `<div class="note">Pre-filled: ${key(cued)} (ringed). Press 1–5 only if they point at another object.</div>` : ''}
    ${inTrial ? `<div class="nline">N now → ${(d.condition !== 'practice' && N_NOW[d.state]) || 'nothing'}</div>` : ''}
    <div>${names.map((n, i) => `<span class="obj ${i === target ? 't' : ''} ${i === cued ? 'c' : ''}">${i + 1} ${n}${i === cued ? ' ◯' : ''}</span>`).join('')}</div>
    ${inTrial ? `<p>Perception guess: <b>${d.perceptionGuess ?? '—'}</b> (${d.perceptionConf}) ·
      ${ok ? '<b style="color:#4ade80">perception OK</b>' : '<b style="color:#fb923c">WoZ fallback: check target</b>'}</p>` : ''}`
})

setInterval(() => {
  if (performance.now() - lastStatus > 1500)
    w.innerHTML = '<div class="off">Participant window not connected. Same laptop: open it in this same Chrome profile, same address. Other device: same Wi-Fi, laptop running <code>npm run dev</code>.</div>'
}, 500)

document.querySelector('#backup')!.addEventListener('click', () => {
  for (const k of Object.keys(localStorage).filter(k => k.startsWith('aid466-'))) {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([localStorage[k]], { type: 'application/json' }))
    a.download = `${k.slice(7)}_backup.json`
    a.click()
  }
})
