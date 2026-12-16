# AID466 Human–Robot Interaction — project requirements

## Final phase (Piazza announcement, pasted by Sezai on 16 Dec 2026) — SUPERSEDES the dates and rubric below
**Dates:** presentations Week 1 Wed 16 Dec / **Week 2 Wed 23 Dec (Group 5 = slot 7 of 10)** · final report + slides + code + video **Wed 30 Dec 2026, 23:59** on HADİ (one member uploads). Late: −1 point per started day; > 3 days late = not graded.

**Project grade = 25 course points:** proposal 5 (done) · stay in own session to the end 2 · attend the other week's full session 1 · presentation 10 · report 7. Members can get different grades.

**Presentation (10 pts):** 15-min slot = 10 min talk (incl. demo video) + 5 min questions (oral exam: each member about their own part and the whole project — code, experiment, numbers). 3 members ≈ 3:20 each, equal time. Cut-off at 12:00. Set-up counts: slides + MP4 on a USB stick and a second device.
| Item | Pts | What |
|---|---|---|
| P1 group | 1.0 | Question, hypotheses, closest previous work, what is new |
| P2 group | 1.5 | How the robot is controlled (ROS/sim/WoZ/autonomy), architecture, what we built |
| P3 group | 1.0 | Conditions, participants, procedure, measures; **pilot, corrections, re-run** |
| P4 group | 1.0 | Numbers with statistics + figures; honest interpretation; corrections to the method |
| P5 group | 1.5 | Clarity: structure, readable slides, every result explained |
| I1 indiv. | 1.5 | Own part delivered clearly within the time share, says what they did |
| I2 indiv. | 2.5 | Questions: own part + whole project |
Deductions: no working demo video −2.0 (group); individual overtime over own share: 31 s–1:30 −0.5, –2:30 −1.0, –3:30 −1.5, more −2.0. Absent without excuse = 0 individual.

**Must present:** RQ + hypotheses · robot implementation and control · demo video · experiment (design, conditions, participants, procedure, measures) · pilot → corrections → re-run · results with numbers, discussion, limitations · how we addressed the proposal feedback · contribution slide. **No ROS → explain in slides and report how the robot is controlled and why.**

**Demo video (required):** 1–2 min in the talk (a ≤ 5 min version may go with the report), MP4 on two devices, sound checked. Team member as the participant, or consent + blur. No names/personal data on screen.
**Group 5 checklist (Appendix A):** video must show (1) a team member pointing at the screen and asking an ambiguous question; (2) the simulated robot resolving the referent with (a) verbal confirmation and (b) head turn + pointing; (3) the pointing/gaze-estimation overlay and **when the WoZ fallback is used**. Also address: the **measured success rate** of pointing estimation, **how often the WoZ fallback was needed**, and **justify the number of participants**.

**Final report (7 pts):** course LaTeX template (Overleaf OK; download it from Piazza Resources), **≤ 8 pages main text** (Sections 1–8 of the template); references, contribution statement, availability statement and appendices don't count; don't change font/margins/spacing. PDF only. Must include a **"Response to Presentation Feedback"** section (questions/comments received at the talk + what we changed) and a contribution statement matching the slide.
Rubric: R1 abstract/intro/RQs/related work 1.0 · R2 method + system, reproducible (versions, architecture, control) 1.5 · R3 design, participants, measures, procedure, pilot + corrections, ethics 1.0 · R4 results (statistics, effect sizes, figures) 1.5 · R5 discussion, limitations, Response to Presentation Feedback 1.0 · R6 writing, template, page limit, references, contribution, files submitted 1.0.
**Upload:** `Group05_Report.pdf` · `Group05_Slides.pdf/.pptx` · `Group05_Code.zip` (≤ 20 MB, no data/venv/node_modules/dist; else a GitHub link in the report) · `Group05_Video.mp4` (≤ 50 MB, else a Drive link). **No personal data anywhere** (names, student numbers, e-mails, signed forms, faces/voices without consent); participant codes only; no API keys.

**Instructor's questions seen in Week 1 (Sezai's notes, 16 Dec 11:14):** what the studies in the related work actually did · how the numbers on the slides were obtained (the specific computed values) · how the set-up was built. Prepared answers: `report/qa-prep.md`.

---
## Earlier rules (read 2 Dec 2026; dates and the 3-page limit are superseded above)

Instructor: Özgür Erkent. Piazza: https://piazza.com/class/mtve95kkjj1xc · Submissions: HADİ (hadi.hacettepe.edu.tr). Course material uses the AIN 455 slides, including Lecture 8 *Research Methods* (`Lecture8.pdf` in this folder).

## Grading rubric (sheet "HRI Inspiration Papers" → tab "Project Rubic")
| Part | Weight | Requirements |
|---|---|---|
| Proposal | 10 % | done (submitted 28 Oct, group 5) |
| **Report** | **30 %** | **3 pages, excluding references.** Must include: **code to replicate** · **location of the video (max 50 MB)** · **graphical abstract** · **detail on who did which part** · **link to the presentation** |
| **Presentation** | **60 %** | **max 10 MB** · **uploaded together with the report before week 13** · presentations start in week 13 · **10 minutes** |
| Late penalty | | **−30 % per day** |

## Dates
- Week 1 = 21 Sep 2026, so **week 13 starts Mon 14 Dec**.
- **Report + slides + video upload: by Sun 13 Dec 2026, 23:59** (inferred: "uploaded with report before 13th week"). A student asked to confirm this on Piazza (@22, 1 Dec), with no answer yet. Watch @22.
- Presentations: from 14 Dec (week 13), 10 min per group.
- Also open in @22: whether an appendix (protocol, questionnaires) is allowed beyond the 3 pages, and whether there's a report format. Until answered, assume **no appendix credit**: everything essential fits in 3 pages, and supplementary material goes in the code repo.

## Instructor feedback on our proposal (ProposalFeedback.pdf, group 5)
> "Provide pdf next time. Did you check the success rate of gaze estimation? How many participants will you need?"

What we do about each point:
1. **PDF** — every submission is a PDF (report), and slides go in as PDF or PPTX ≤ 10 MB.
2. **Success rate of gaze/pointing estimation** — we measure it two ways. (a) A pre-study **system benchmark**: pointing-target accuracy of the webcam pipeline on 5 targets × repeated trials by several people. (b) **In the study itself**: the perception module logs its predicted object on every trial, and we compare it with the wizard's ground truth. We report accuracy and a confusion matrix (Lecture 8 "system studies"). We estimate **pointing** (hand landmarks), not eye gaze: eye gaze from a webcam is not reliable enough at screen distance. Say so explicitly.
3. **Number of participants** — the proposal's "N = 24 for d = 0.5, α = .05, 80 % power" was **wrong**. A paired design needs **N = 34** (two-sided) or 27 (one-sided) for d_z = 0.5. With N = 24 the minimum detectable effect at 80 % power is **d_z ≈ 0.6**, and power for d_z = 0.5 is ≈ 0.65. Report this honestly (see docs/04-study-protocol.md §Sample size).

## Group 5
Deniz Güran · Sezai Emre Konuk · Nihat Guliyev (student numbers removed: no personal data in uploaded files)
Title: *Deictic Gesture vs. Verbal Confirmation for Spatial Context Resolution in Multi-Turn HRI* (the group sheet still shows an older title, "Towards a more anthropomorphic interaction with robots in museum settings").

## Other useful Piazza items
- ROS 2 video lectures (Turkish, subtitles): https://www.youtube.com/watch?v=K4_xDWumqsE&list=PLWohy78tsY50wIeT2cYXjsGtH5n4bXW4F (@16)
- Proposal template: Resources → Project Related → `proposal-template.pdf`, `AID466_HRI_Proposal_Template.zip`. No report template has been posted (see @22).
- The constraint "no real robot available" is fine: the proposal already chose an on-screen simulation study, and other groups do the same.
