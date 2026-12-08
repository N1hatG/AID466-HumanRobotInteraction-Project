# Slides — 9 slides, 10 min, 3 speakers (≤ 10 MB; link the video, don't embed it)

Red `[…]` = fill from `report/figures/results.md` (real data only). Speakers: **S** = Sezai, **D** = Deniz, **N** = Nihat (swap as you like).

---
### 1. Title (N · 0:40)
**Deictic Gesture vs. Verbal Confirmation for Resolving "This One" in HRI — a pilot study**
Group 5 · Deniz Güran · Sezai Emre Konuk · Nihat Guliyev. Visual: graphical abstract (top half).
> Notes: "When you point and say *this one*, how should a robot show what it understood — by asking, or by pointing back? We tested both with 5 people. In one sentence: [finding]."

### 2. Problem (N · 1:00)
- "This one" is ambiguous; a wrong guess = a confident answer about the wrong thing.
- Robot must *confirm* before acting. Two ways: ask ("Do you mean the gear?") or show (look + point).
- Prior work: gaze/pointing feels more human-like (Maniscalco 2024; Huang 2024) — but used to *direct* attention, not to *confirm* understanding.
> Notes: stress the gap — gesture as a confirmation backchannel.

### 3. Research questions & hypotheses (S · 1:00)
- RQ1 → **H1a** Anthropomorphism, **H1b** Perceived Intelligence: Deictic > Verbal (Godspeed).
- RQ2 → **H2** shorter query→explanation latency with Deictic.
- RQ3 (exploratory): wrong-object trials — who catches the error?
- Trade-off: verbal **blocks** until you answer; deictic **proceeds unless interrupted**.
> Notes: H2 partly follows from the design (one fewer turn); we say so up front.

### 4. System (N · 1:10)
Diagram: participant ↔ webcam (MediaPipe hand → nearest-centroid pointing classifier) → logs; wizard panel → state machine → robot (three.js) + TTS.
- Browser sim (no robot available; exact timing). Identical robot, voice, 2.0 s "thinking", equal-length explanations — only the confirmation differs.
- Perception first, Wizard-of-Oz fallback: the pointing estimate is used when confident (≥ 0.6) and the wizard agrees; otherwise the wizard's target. Every trial logs which one → fallback rate. Wizard also marks end of question and yes/no.
- Changes from proposal: browser sim instead of Gazebo; hand pointing instead of eye gaze; corrected power analysis; consent-based ethics.

### 5. Demo (N · 0:50)
Video link + 1 GIF/screenshot pair (verbal / deictic). [video URL]
> Notes: narrate one verbal trial, one deictic trial, the pointing overlay (green ✓ = perception used), one WoZ fallback (orange label + wizard panel).

### 6. Method (S · 1:10)
- Within-subjects, 2 blocks × 5 trials; order × object set counterbalanced (4 sequences); random trial order.
- N = [5] ([age], [fields], robot experience [median]/5). Consent → calibration → practice → block → questionnaire ×2 → preference → debrief (WoZ + deliberate errors disclosed).
- Measures: Godspeed (24 items), RTLX, manipulation check, latency from logs, preference.
- Pre-registered in the repo (tag `prereg-v1`).
- **Why N = 5:** schedule (2 weeks, 20-min sessions, 3 people) → feasibility pilot; within-subjects = both conditions per person; effect sizes + CIs size the real study.
- **Power:** d_z = 0.5 needs N = 34; at N = 5 p < .05 is impossible (min exact p = .0625) → descriptive pilot: effect sizes + CIs.

### 7. Results — perception of the robot (S · 1:20)
Visual: `primary.png` (paired dots).
- Manipulation check: [x/10] correct.
- Anthropomorphism: Δ = [ ] [CI], r = [ ], d_z = [ ].
- Perceived Intelligence: Δ = [ ] [CI], r = [ ], d_z = [ ].
- Preference: [k/5] look & point.
> Notes: read effect sizes and CIs, not p. "Direction is [..], CIs are wide — consistent with [..]."

### 8. Results — fluidity & pointing (D · 1:20)
Visual: latency box plot + confusion matrix (`confusion_benchmark.png`).
- Latency: Verbal [ ] s vs Deictic [ ] s (d_z [ ]).
- Error trials: detected [x/5] verbal vs [y/5] deictic.
- **Pointing accuracy** (answers the proposal feedback): benchmark [ ]% (3 people × 50 points), in-study [ ]%; most confused: neighbouring objects [ ].
- **WoZ fallback needed:** [ ]% of trials (no hand [ ]%, low confidence [ ]%, wrong [ ]%).

### 9. Discussion, limitations, contributions (D · 1:30)
- Takeaway: [ ]. Design guideline: gesture by default, verbal when perception confidence is low.
- Limitations: N = 5 pilot (inconclusive ≠ no effect); students, mostly CS/AI; on-screen sim, one short session (novelty); wizard reaction time only in Verbal latency; order not fully balanced.
- Next: N ≥ 34, physical robot, perception-driven (no wizard) condition.
- Contributions: S — [ ]; D — [ ]; N — [ ]. Code: [repo URL].

---
## Likely questions (short answers)
1. **Why only 5 participants? Can you conclude anything?** Time. It's a pilot: we report effect sizes + CIs; with N = 5 p < .05 is impossible, so nothing confirmatory. Power analysis says N = 34 for d_z = 0.5.
2. **Isn't H2 trivially true?** Partly — Verbal has an extra turn by design. H2 checks whether the advantage holds with real human response times; we flag it as a design-driven result.
3. **What did the wizard control, and is that a confound?** End of question, true target, yes/no. Same wizard script in both conditions; wizard key latency enters only Verbal latency (stated as a limitation).
4. **Did you check the success rate of the pointing estimation? How often was the WoZ fallback needed?** Benchmark [ ]%, in-study [ ]% against wizard ground truth, confusion matrix; fallback on [ ]% of trials, logged per trial with the reason. The wizard verifies every target, so perception errors never reached participants.
5. **Why a simulated robot?** No physical robot; the browser gives exact timing control; the question is about interaction design. Limitation: generalisation to physical robots.
6. **Why within-subjects, and how did you handle order effects?** Less noise with few people; order × set counterbalanced; order check reported.
7. **Ethics, given deception?** Minimal-risk course study: written consent, no audio/video stored, anonymous IDs, full debrief of WoZ and deliberate errors, right to withdraw.
8. **Did participants notice the manipulation?** Manipulation check: [x/10] blocks correct; exclusion rule pre-registered.
