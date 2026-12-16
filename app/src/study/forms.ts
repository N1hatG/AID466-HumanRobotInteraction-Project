// In-app screens and questionnaires (item lists: docs/04 §Measures).
type Answers = Record<string, string>

const GODSPEED: [string, string, string][] = [
  ['ANT1', 'Fake', 'Natural'], ['ANT2', 'Machinelike', 'Humanlike'], ['ANT3', 'Unconscious', 'Conscious'],
  ['ANT4', 'Artificial', 'Lifelike'], ['ANT5', 'Moving rigidly', 'Moving elegantly'],
  ['ANI1', 'Dead', 'Alive'], ['ANI2', 'Stagnant', 'Lively'], ['ANI3', 'Mechanical', 'Organic'],
  ['ANI4', 'Artificial', 'Lifelike'], ['ANI5', 'Inert', 'Interactive'], ['ANI6', 'Apathetic', 'Responsive'],
  ['LIK1', 'Dislike', 'Like'], ['LIK2', 'Unfriendly', 'Friendly'], ['LIK3', 'Unkind', 'Kind'],
  ['LIK4', 'Unpleasant', 'Pleasant'], ['LIK5', 'Awful', 'Nice'],
  ['INT1', 'Incompetent', 'Competent'], ['INT2', 'Ignorant', 'Knowledgeable'], ['INT3', 'Irresponsible', 'Responsible'],
  ['INT4', 'Unintelligent', 'Intelligent'], ['INT5', 'Foolish', 'Sensible'],
  ['SAF1', 'Anxious', 'Relaxed'], ['SAF2', 'Agitated', 'Calm'], ['SAF3', 'Quiescent', 'Surprised'],
]
// NASA-TLX rating-scale questions and anchors verbatim (NASA Task Load Index form; Hart 2006 for the raw, unweighted use).
const TLX: [string, string, string, string][] = [
  ['TLX_MENTAL', 'Mental Demand: How mentally demanding was the task?', 'Very Low', 'Very High'],
  ['TLX_PHYSICAL', 'Physical Demand: How physically demanding was the task?', 'Very Low', 'Very High'],
  ['TLX_TEMPORAL', 'Temporal Demand: How hurried or rushed was the pace of the task?', 'Very Low', 'Very High'],
  ['TLX_PERFORMANCE', 'Performance: How successful were you in accomplishing what you were asked to do?', 'Perfect', 'Failure'],
  ['TLX_EFFORT', 'Effort: How hard did you have to work to accomplish your level of performance?', 'Very Low', 'Very High'],
  ['TLX_FRUSTRATION', 'Frustration: How insecure, discouraged, irritated, stressed, and annoyed were you?', 'Very Low', 'Very High'],
]

const radios = (name: string, opts: string[]) =>
  opts.map(o => `<label class="opt"><input type="radio" name="${name}" value="${o}" required> ${o}</label>`).join('')

/** Show a form card; resolves with its answers when submitted. Every required item and every slider (moved at least once)
 * must be answered: the browser's own validation jumps to the first gap, and all gaps get highlighted. */
export function page(host: HTMLElement, html: string, button = 'Continue'): Promise<Answers> {
  host.innerHTML = `<form class="card"><div class="progress" hidden></div>${html}<button>${button}</button></form>`
  const form = host.querySelector('form')!
  const shown = performance.now()
  form.querySelectorAll<HTMLInputElement>('input[type=range]').forEach(r => {
    r.setCustomValidity('Please move this slider (any position is fine).')
    r.addEventListener('input', () => r.setCustomValidity(''))
  })
  // Progress on long forms: a question counts as answered when nothing in its fieldset is invalid.
  const qs = [...form.querySelectorAll('fieldset')].filter(f => f.querySelector('[required], input[type=range]'))
  const prog = form.querySelector<HTMLElement>('.progress')!
  const update = () => (prog.textContent = `Answered ${qs.filter(f => f.matches(':valid')).length} of ${qs.length}`)
  if (qs.length > 5) {
    prog.hidden = false
    update()
    form.addEventListener('input', update)
  }
  form.addEventListener('invalid', () => form.classList.add('tried'), true)
  // No accidental submit: Enter on a radio, checkbox or slider does not send the form (text fields keep Enter).
  form.addEventListener('keydown', e => e.key === 'Enter' && (e.target as Element).matches('input:not([type=text])') && e.preventDefault())
  return new Promise(resolve =>
    form.addEventListener('submit', e => {
      e.preventDefault()
      if (performance.now() - shown < 1000) return // the second click of a double click on the previous page's button
      const a = Object.fromEntries(new FormData(form)) as Answers
      host.innerHTML = ''
      resolve(a)
    }),
  )
}

export const consent = (h: HTMLElement) =>
  page(h, `<h1>Welcome</h1><p>In this study you will talk to an on-screen robot about some objects on a table.
  It takes about 20 minutes. Your webcam is used live to follow your hand; no video, photo or audio is recorded.
  You may stop at any time without giving a reason.</p>
  <label class="opt"><input type="checkbox" name="consent" value="yes" required> I have read and signed the consent form and agree to take part.</label>`, 'Start')

export const demographics = (h: HTMLElement) =>
  page(h, `<h1>About you</h1>
  <fieldset><legend>Age</legend><select name="age" required><option value=""></option>${['18-20', '21-23', '24-26', '27-35', '36+'].map(o => `<option>${o}</option>`).join('')}</select></fieldset>
  <fieldset><legend>Gender (optional)</legend><select name="gender"><option value=""></option>${['Female', 'Male', 'Other', 'Prefer not to say'].map(o => `<option>${o}</option>`).join('')}</select></fieldset>
  <fieldset><legend>Field of study / work</legend><input type="text" name="field" required></fieldset>
  <fieldset><legend>How much experience have you had with robots? (1 = none, 5 = a lot)</legend>${radios('robotExp', ['1', '2', '3', '4', '5'])}</fieldset>`)

const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5) // ponytail: biased shuffle; fine for item order
const sd = ([id, l, r]: string[]) =>
  `<fieldset class="sd"><span>${l}</span>${[1, 2, 3, 4, 5].map(v => `<input type="radio" name="${id}" value="${v}" required aria-label="${l}–${r}: ${v}">`).join('')}<span>${r}</span></fieldset>`

export function blockQuestionnaire(h: HTMLElement, n: number) {
  // Godspeed I–IV rate the robot; V (Perceived Safety) rates the participant's own emotional state (Bartneck et al. 2009).
  const robot = shuffle(GODSPEED.filter(i => !i[0].startsWith('SAF')))
  const self = shuffle(GODSPEED.filter(i => i[0].startsWith('SAF')))
  const order = [...robot, ...self].map(i => i[0]).join(',')
  return page(h, `<h1>About robot ${n}</h1><p>Please rate your impression of the robot you just interacted with.</p>
  ${robot.map(sd).join('')}
  <p class="sub">Please rate your emotional state during the interaction with robot ${n}.</p>
  ${self.map(sd).join('')}
  <h1 style="margin-top:1em">The task</h1>
  ${TLX.map(([id, q, l, r]) => `<fieldset class="tlx"><legend>${q}</legend><input type="range" name="${id}" min="0" max="100" step="5" value="50"><div class="ends"><span>${l}</span><span>${r}</span></div></fieldset>`).join('')}
  <fieldset><legend>Before explaining, how did the robot check which object you meant?</legend>${radios('manip', ['It asked me a question', 'It looked and pointed at it', 'Both', "I didn't notice"])}</fieldset>
  <input type="hidden" name="itemOrder" value="${order}">`)
}

/** Per condition: how the final page describes the robot, its short label, and the stored preference value (run_all.py). */
const CHECKED: Record<string, [string, string, string]> = {
  verbal: ['asked you a question to check which object you meant', 'asked a question', 'Name'],
  deictic: ['looked and pointed at the object to check which one you meant', 'looked and pointed', 'Look & point'],
}

/** conditions = the session's block order (config.ts session()), so robot 1 / robot 2 match what the participant saw. */
export const final = (h: HTMLElement, conditions: string[]) =>
  page(h, `<h1>Last questions</h1>
  <fieldset><legend>${conditions.map((c, i) => `${i ? 'robot' : 'Robot'} ${i + 1} ${CHECKED[c][0]}`).join('; ')}. Which behaviour did you prefer?</legend>
  ${conditions.map((c, i) => `<label class="opt"><input type="radio" name="preference" value="${CHECKED[c][2]}" required> Robot ${i + 1} (${CHECKED[c][1]})</label>`).join('')}
  ${radios('preference', ['No preference'])}</fieldset>
  <fieldset><legend>Why?</legend><textarea name="why" rows="3" required></textarea></fieldset>
  <fieldset><legend>Which hand did you point with?</legend>${radios('hand', ['Left', 'Right', 'Both'])}</fieldset>
  <fieldset><legend>Any other comments? (optional)</legend><textarea name="comments" rows="2"></textarea></fieldset>`, 'Finish')

export const debrief = (h: HTMLElement) =>
  page(h, `<h1>Thank you!</h1>
  <p>This study compares two ways a robot can show which object it understood: saying its name, or looking and pointing at it.
  We measure how human-like and intelligent the robot seems and how smooth the conversation is.</p>
  <p><b>What you didn't know:</b> a researcher controlled parts of the robot's behaviour from another screen (a "Wizard-of-Oz" setup),
  because speech recognition is not reliable enough yet. On one trial per robot, the robot picked the <b>wrong object on purpose</b>,
  to see how people notice and fix errors. It was not your fault.</p>
  <fieldset><legend>Given this, are you still happy for us to use your data?</legend>${radios('useData', ['Yes', 'No, please delete my data'])}</fieldset>
  <p>Your data is anonymous (ID only). If you want it removed later, tell the researcher before 27 December 2026.
  Please don't tell other possible participants about the study details. Thank you!</p>`, 'Done')

export const info = (h: HTMLElement, html: string, button = 'Start') => page(h, html, button)
