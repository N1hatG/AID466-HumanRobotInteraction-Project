# AID466 Human–Robot Interaction — project requirements (from Piazza, read 2 Dec 2026)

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
Deniz Güran (2230765045) · Sezai Emre Konuk (2220765026) · Nihat Guliyev (2230765064)
Title: *Deictic Gesture vs. Verbal Confirmation for Spatial Context Resolution in Multi-Turn HRI* (the group sheet still shows an older title, "Towards a more anthropomorphic interaction with robots in museum settings").

## Other useful Piazza items
- ROS 2 video lectures (Turkish, subtitles): https://www.youtube.com/watch?v=K4_xDWumqsE&list=PLWohy78tsY50wIeT2cYXjsGtH5n4bXW4F (@16)
- Proposal template: Resources → Project Related → `proposal-template.pdf`, `AID466_HRI_Proposal_Template.zip`. No report template has been posted (see @22).
- The constraint "no real robot available" is fine: the proposal already chose an on-screen simulation study, and other groups do the same.
