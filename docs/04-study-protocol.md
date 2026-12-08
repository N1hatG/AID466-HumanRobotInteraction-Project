# Study protocol (pre-registration)

**Status: DRAFT.** Freeze it (git tag `prereg-v1`, optionally upload to osf.io) **after the pilot and before the first real participant**. Changes after that go into a dated "Deviations" list at the bottom and get reported. This is what makes the study confirmatory (Lecture 8).

## Research questions & hypotheses
- **RQ1** — How does the confirmation modality (verbal vs deictic gesture) affect how human-like and intelligent the robot is perceived to be?
  - **H1a** — Deictic confirmation gives higher Godspeed **Anthropomorphism** scores than verbal confirmation.
  - **H1b** — Deictic confirmation gives higher Godspeed **Perceived Intelligence** scores than verbal confirmation.
  - *Reasoning:* gaze and pointing are human joint-attention cues (Maniscalco et al. 2024; Huang et al. 2024), and showing understanding non-verbally signals situated competence.
- **RQ2** — Does deictic confirmation make the exchange more fluid?
  - **H2** — Query-to-explanation latency is shorter with deictic confirmation.
  - *Honest note:* the verbal condition has an extra conversational turn by design, so H2 checks whether this design advantage holds once real human response times are included. Say this in the discussion.
- **RQ3 (exploratory, only if error trials are enabled)** — When the robot picks the wrong object, which modality lets people notice and repair the error, and how fast? Verbal confirmation *blocks* until the person answers; deictic confirmation *proceeds unless interrupted*. That is an efficiency-versus-error-catching trade-off. No directional hypothesis.
- **Exploratory:** workload (RTLX), preference, open comments, Animacy / Likeability / Safety subscales.

## Design
- **Within-subjects**, 1 factor (confirmation modality: Verbal vs Deictic), 2 blocks.
- **Counterbalancing:** condition order × object set → 4 sequences, assigned in rotation by participant ID:
  | PID mod 4 | Block 1 | Block 2 |
  |---|---|---|
  | 1 | Verbal · Set 1 | Deictic · Set 2 |
  | 2 | Deictic · Set 1 | Verbal · Set 2 |
  | 3 | Verbal · Set 2 | Deictic · Set 1 |
  | 0 | Deictic · Set 2 | Verbal · Set 1 |
- **Trials:** 5 per block (each object once), in a pseudo-random order generated per PID and saved in the session config.
- **Error trials (decide by 3 Dec; recommended ON):** trial 4 of each block. The robot confirms the object adjacent to the true one. Only these trials feed RQ3, and they're excluded from H2.

## Variables
| Role | Variable | Operationalization | Control |
|---|---|---|---|
| IV | Confirmation modality | Verbal: "Do you mean the {name}?" with a neutral pose. Deictic: head turn + arm point at the object, 1 s hold, then the explanation. | Dialogue state machine (`condition` flag) |
| DV primary | Anthropomorphism, Perceived Intelligence | Godspeed subscale means (1–5) | Asked right after each block |
| DV secondary | Interaction fluidity | `EXPLAIN_START − QUERY_END` (s), mean of normal trials per block | Logged timestamps |
| DV exploratory | Workload | Raw NASA-TLX mean (0–100) | After each block |
| DV exploratory | Error detection & repair | detected (yes/no); `REPLY_NO − CONFIRM_START`; repair duration | Error trials only |
| Controlled | Object layout, robot, voice, explanations | Fixed positions; same TTS voice and rate; explanations of equal length | Config files |
| Controlled | Processing delay | Exactly 2.0 s `think()` before confirmation | Timer |
| Controlled | Animation timing | Fixed gaze, point and hold durations | Code constants |
| Controlled | Wizard | Same trained wizard script; RT measured in the pilot | Script below |
| Counterbalanced | Order, object set | 4 sequences | PID rotation |
| Covariates (recorded) | Field of study, prior robot experience, calibration error | Questionnaire / log | Reported descriptively |
| Possible confound | Wizard reaction time (Verbal "yes" keypress) | Included only in Verbal latency | Pilot estimate; stated as a limitation |

## Participants
- **Target N = 24** (6 per sequence); **minimum N = 16**. *Revised 7 Dec: realistic N = 5 before the deadline — see Deviations.*
- Inclusion: ≥ 18, fluent in English (study language), normal or corrected vision, can point with either hand.
- Exclusion before participation: people who have read our proposal or know the hypotheses (AID466 classmates in our team's circle). Prefer students outside the HRI course.
- Recruitment: personal and department channels (e.g. the Hacettepe CS/AI WhatsApp community), in-person after lectures. Compensation: none (or snacks). Record field of study: Lecture 8 warns that CS/AI students are more positive toward robots.

## Sample size (answering the instructor's question)
Paired test, α = .05, two-sided, power .80:
| d_z | N needed |
|---|---|
| 0.5 | 34 (27 one-sided) |
| 0.6 | 24 |
| 0.7 | 19 |
| 0.8 | 15 |

At N = 24 the power for d_z = 0.5 is ≈ .65. **We can reliably detect only medium-to-large effects (d_z ≥ 0.6).** Report this, and treat non-significant results as inconclusive rather than "no effect". (Computed with the noncentral t; reproducible via `analysis/power.py`, or G*Power: t-tests → Means: difference between two dependent means.)

## Procedure (~20–25 min per session; roles: experimenter, wizard, tech monitor)
1. **Welcome + consent** (2 min). Read the consent sheet; sign; assign PID. *Script:* "You'll talk to a robot about some objects on a table. Point at the object you mean and ask about it."
2. **Demographics** (1 min, in-app).
3. **Calibration** (1 min): point at 5 dots.
4. **Practice** (2 min): practice set, 2 queries, condition-neutral (the robot just answers). This reduces novelty effects.
5. **Block 1** (~3 min): 5 queries. *Instruction:* "Point at an object and ask what it is or what it does, in your own words. Wait for the robot."
6. **Questionnaire 1** (~4 min): Godspeed (24 items) + RTLX (6) + manipulation check.
7. **Block 2** (~3 min) with the other condition and object set.
8. **Questionnaire 2** (~4 min).
9. **Final** (1 min): preference + "Why?" + comments.
10. **Debriefing** (2 min): disclose that a person controlled parts of the robot's behaviour (WoZ), that the wrong-object trials were deliberate, the purpose of the study, and the right to withdraw their data. Ask them not to tell other potential participants.

Wizard script: press SPACE the instant the participant's question ends; select the target (1–5) as soon as the pointing is clear (before SPACE if possible); in Verbal, press Y/N the instant the answer starts; never press during robot speech unless the participant objects. Use the same wizard for all sessions if possible; otherwise log the wizard ID.

## Measures (full item lists)
**Godspeed** (Bartneck, Kulić, Croft & Zoghbi, 2009), 5-point semantic differential:
- Anthropomorphism: Fake–Natural · Machinelike–Humanlike · Unconscious–Conscious · Artificial–Lifelike · Moving rigidly–Moving elegantly
- Animacy: Dead–Alive · Stagnant–Lively · Mechanical–Organic · Artificial–Lifelike · Inert–Interactive · Apathetic–Responsive
- Likeability: Dislike–Like · Unfriendly–Friendly · Unkind–Kind · Unpleasant–Pleasant · Awful–Nice
- Perceived Intelligence: Incompetent–Competent · Ignorant–Knowledgeable · Irresponsible–Responsible · Unintelligent–Intelligent · Foolish–Sensible
- Perceived Safety: Anxious–Relaxed · Agitated–Calm · Quiescent–Surprised

**Raw NASA-TLX** (Hart, 2006), 0–100: Mental demand, Physical demand, Temporal demand, Performance (reverse: 0 = perfect), Effort, Frustration.
**Manipulation check:** "How did the robot show which object it thought you meant?" → It said the object's name / It looked and pointed at it / I didn't notice.
**Final:** "Which robot behaviour did you prefer?" (Name / Look & point / No preference) + "Why?" (free text).

## Analysis plan
1. **Descriptives first:** N, exclusions with reasons, demographics, mean/SD/median/IQR per condition for every DV, Cronbach's α per Godspeed subscale per condition, calibration error, perception accuracy.
2. **H1a/H1b:** per participant, subscale mean (Deictic − Verbal). Wilcoxon signed-rank (ordinal-ish scores) → report V/Z, exact p, matched rank-biserial r, the mean difference with a 95 % bootstrap CI, and d_z. **Holm correction across H1a and H1b.** Directional prediction, but tested two-sided (conservative).
3. **H2:** per participant, mean latency over normal trials per condition. Paired t-test on log-latency if the differences look normal (Shapiro–Wilk + Q-Q plot), else Wilcoxon. Report the CI and d_z.
4. **Order/carry-over check:** compare difference scores between the order groups (Mann–Whitney); report it, but don't let it drive conclusions.
5. **RQ3 / exploratory:** detection rate per condition (McNemar if N allows, else descriptive), repair times descriptive. RTLX and the other subscales with Wilcoxon, labelled exploratory and uncorrected. Preference: binomial test vs 50/50 (excluding "no preference"). Open comments: 2 coders tag themes; report agreement %.
6. **System study:** pointing accuracy = correct / trials with a valid prediction (also report the share of trials with no prediction); per-object precision/recall; confusion matrix; accuracy by position (edge vs centre). Benchmark results reported separately from in-study accuracy.
7. **Figures:** paired dot/line plot per participant for each primary DV; box plot of latencies; confusion matrix heat map; graphical abstract.

**Exclusion rules (pre-registered):** wrong manipulation-check answers in both blocks · > 2 trials lost to technical failure in a block · participant knew the hypotheses · withdrew. Pilot participants are never analysed.
**Missing data:** pairwise per analysis; report counts.

## Ethics, safety & data
- Informed consent before any data. Voluntary; withdraw any time without giving a reason; data can be withdrawn until anonymized aggregation (13 Dec).
- **Ethics review:** minimal-risk, screen-only course study, so there is no formal ethics-committee review. The report says: *"Minimal-risk course study; written informed consent, Wizard-of-Oz debriefing, no audio/video recorded, anonymous IDs."* This replaces the proposal's board-approval promise; mention the change under "Changes from the proposal". (If the team later wants to publish, note that formal approval would have been needed before data collection.)
- WoZ and deliberate-error deception → full debriefing (Lecture 8).
- No physical risk (screen only). Webcam frames are processed live and never stored; no audio is recorded.
- Data: anonymized PIDs; raw logs on one team laptop + a private team drive; the public repo gets only anonymized data (no free-text that could identify someone); delete raw files after grading.

## Deviations log
_(date — change — reason)_
- 2026-12-07 — Sample reduced to **N = 5** (P01–P05; sequences AB-S1, BA-S1, AB-S2, BA-S2, AB-S1) — 6 days left before submission. Consequences, stated in the report: the smallest exact two-sided Wilcoxon p at N = 5 is .0625, so H1a/H1b/H2 **cannot reach significance**; power for d_z = 0.8 is .28 (`analysis/power.py`). Results are reported as a **pilot / feasibility study**: descriptives, effect sizes (r_rb, d_z) with bootstrap CIs, no confirmatory claims. Order is not fully balanced (AB-S1 twice).
- 2026-12-07 — Pilot and `prereg-v1` tag merged with the first session day: run 1 non-team pilot, fix only blocking bugs, then tag before P01.
- 2026-12-08 — Perception is used when confident (≥ 0.6) and matching the wizard, else WoZ fallback (logged as `source`); classifier axes scaled by calibration spread; calibration repeated up to 3× until ≥ 80 % — Robot behaviour seen by participants is unchanged (always a wizard-verified target). Fallback rate added as a reported measure (instructor feedback).
