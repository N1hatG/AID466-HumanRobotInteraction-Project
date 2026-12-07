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
const TLX: [string, string, string, string][] = [
  ['TLX_MENTAL', 'Mental demand: how mentally demanding was the task?', 'Very low', 'Very high'],
  ['TLX_PHYSICAL', 'Physical demand: how physically demanding was the task?', 'Very low', 'Very high'],
  ['TLX_TEMPORAL', 'Temporal demand: how hurried or rushed was the pace?', 'Very low', 'Very high'],
  ['TLX_PERFORMANCE', 'Performance: how successful were you in doing what you were asked?', 'Perfect', 'Failure'],
  ['TLX_EFFORT', 'Effort: how hard did you have to work?', 'Very low', 'Very high'],
  ['TLX_FRUSTRATION', 'Frustration: how insecure, irritated or stressed were you?', 'Very low', 'Very high'],
]

const radios = (name: string, opts: string[]) =>
  opts.map(o => `<label class="opt"><input type="radio" name="${name}" value="${o}" required> ${o}</label>`).join('')

/** Show a form card; resolves with its answers when submitted. Range sliders must be moved at least once. */
export function page(host: HTMLElement, html: string, button = 'Continue'): Promise<Answers> {
  host.innerHTML = `<form class="card">${html}<button>${button}</button></form>`
  const form = host.querySelector('form')!
  form.querySelectorAll<HTMLInputElement>('input[type=range]').forEach(r => r.addEventListener('input', () => (r.dataset.touched = '1')))
  return new Promise(resolve =>
    form.addEventListener('submit', e => {
      e.preventDefault()
      if (form.querySelector('input[type=range]:not([data-touched])')) return alert('Please move every slider.')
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

export function blockQuestionnaire(h: HTMLElement, n: number) {
  const items = [...GODSPEED].sort(() => Math.random() - 0.5) // ponytail: biased shuffle; fine for item order
  const order = items.map(i => i[0]).join(',')
  return page(h, `<h1>About robot ${n}</h1><p>Please rate your impression of the robot you just interacted with.</p>
  ${items.map(([id, l, r]) => `<fieldset class="sd"><span>${l}</span>${[1, 2, 3, 4, 5].map(v => `<input type="radio" name="${id}" value="${v}" required aria-label="${l}–${r}: ${v}">`).join('')}<span>${r}</span></fieldset>`).join('')}
  <h1 style="margin-top:1em">The task</h1>
  ${TLX.map(([id, q, l, r]) => `<fieldset class="tlx"><legend>${q}</legend><input type="range" name="${id}" min="0" max="100" step="5" value="50"><div class="ends"><span>${l}</span><span>${r}</span></div></fieldset>`).join('')}
  <fieldset><legend>How did the robot show which object it thought you meant?</legend>${radios('manip', ['It said the object\'s name', 'It looked and pointed at it', 'I didn\'t notice'])}</fieldset>
  <input type="hidden" name="itemOrder" value="${order}">`)
}

export const final = (h: HTMLElement) =>
  page(h, `<h1>Last questions</h1>
  <fieldset><legend>Robot 1 named the object; robot 2 looked and pointed at it (or the other way round). Which behaviour did you prefer?</legend>${radios('preference', ['Name', 'Look & point', 'No preference'])}</fieldset>
  <fieldset><legend>Why?</legend><textarea name="why" rows="3" required></textarea></fieldset>
  <fieldset><legend>Any other comments? (optional)</legend><textarea name="comments" rows="2"></textarea></fieldset>`, 'Finish')

export const debrief = (h: HTMLElement) =>
  page(h, `<h1>Thank you!</h1>
  <p>This study compares two ways a robot can show which object it understood: saying its name, or looking and pointing at it.
  We measure how human-like and intelligent the robot seems and how smooth the conversation is.</p>
  <p><b>What you didn't know:</b> a researcher controlled parts of the robot's behaviour from another screen (a "Wizard-of-Oz" setup),
  because speech recognition is not reliable enough yet. On one trial per robot, the robot picked the <b>wrong object on purpose</b>,
  to see how people notice and fix errors. It was not your fault.</p>
  <p>Your data is anonymous (ID only). If you want it removed, tell the researcher now or before 13 December.
  Please don't tell other possible participants about the study details. Thank you!</p>`, 'Done')

export const info = (h: HTMLElement, html: string, button = 'Start') => page(h, html, button)
