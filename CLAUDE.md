# AID466 HRI term project — Deictic Gesture vs. Verbal Confirmation

You are helping **Sezai** (4th-year AI Engineering, Hacettepe) and his team finish the AID466 Human–Robot Interaction term project. Sezai is new to HRI research methods, so explain decisions in one or two lines using the course's Lecture 8 vocabulary. He prefers short, direct answers.

Team (Group 5): **Deniz Güran** (perception: MediaPipe pointing, calibration, accuracy benchmark; recruitment) · **Nihat Guliyev** (3D scene, robot, gestures; demo video) · **Sezai Emre Konuk** (dialogue state machine, wizard panel, logging, questionnaires, statistics, report editing). Everyone runs sessions and writes.

## The project in one paragraph
A participant points at one of 5 objects on a table in a **simulated, on-screen robot** scene and asks "What does this one do?". Before explaining, the robot confirms which object it inferred. In the **Verbal** condition it says "Do you mean the X?" and waits for a reply; in the **Deictic** condition it turns its head and points at X, then explains. This is a within-subjects user study (target N = 24) measuring Godspeed Anthropomorphism and Perceived Intelligence (primary) and query→explanation latency (secondary). A webcam hand-tracking module estimates the pointing target and is evaluated for accuracy. A hidden wizard marks speech turns and ground truth. **There is no physical robot.**

## Read first
1. `docs/00-course-requirements.md` — rubric, deadline, instructor feedback (what we must answer)
2. `docs/03-system-design.md` — architecture, state machine, perception, log schema
3. `docs/04-study-protocol.md` — hypotheses, design, procedure, measures, analysis (pre-registration)
4. `docs/02-lecture8-methods.md` — Lecture 8 methods and how we apply them
5. `docs/05-report-and-presentation.md` — deliverable structure
6. `PLAN.md` — day-by-day plan; keep the checkboxes updated
`docs/01-proposal-original.md` is the old proposal (reference only; the docs above supersede it). `Lecture8.pdf` is the source lecture.

## Hard deadline
*Updated 16 Dec from the instructor's final-project post (full text in `docs/00-course-requirements.md` §Final phase; it supersedes the old 13 Dec deadline).*
- **Presentation: Wed 23 Dec 2026, in class (Week 2, slot 7 of 10).** 10 min talk incl. a 1–2 min demo video + 5 min oral-exam questions; every member presents ≈ 3:20; stopped at 12:00. Stay to the end of the session (+2), attend Week 1 on 16 Dec fully (+1).
- **Final report + slides + code + video: Wed 30 Dec 2026, 23:59** (HADİ). Course LaTeX template, ≤ 8 pages main text, PDF only. Late = −1 point per started day; > 3 days late = not graded.
Every plan choice must fit these. When in doubt, cut scope (the tiers are in PLAN.md), never the deadline.

## Repository layout (target)
```
AID466/
├── CLAUDE.md PLAN.md PROMPTS.md README.md
├── docs/            (design + protocol + methods; edit these when decisions change)
├── app/             Vite + TypeScript + three.js + @mediapipe/tasks-vision (participant view + wizard panel)
├── analysis/        Python 3.11+ (pandas, scipy, matplotlib); scripts run end-to-end on data/
├── data/
│   ├── raw/         real session logs (gitignored, private)
│   ├── anonymized/  cleaned real data (can be public)
│   └── fake/        SYNTHETIC data for testing scripts only, clearly marked
├── materials/       consent form, debrief text, experimenter & wizard scripts, recruitment message
└── report/          LaTeX (IEEEtran) or Markdown → PDF, figures/, slides/
```

## Commands (once created)
```bash
cd app && npm install && npm run dev        # participant view http://localhost:5173/  wizard http://localhost:5173/wizard.html
cd analysis && python -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt
python analysis/run_all.py --data data/anonymized --out report/figures   # all stats + figures
python analysis/run_all.py --data data/fake --out /tmp/fake-check        # test the pipeline on synthetic data
```

## Rules
- **Research integrity first.** Never invent, alter, or "fill in" data or results. Synthetic data lives only in `data/fake/`, every file is named `FAKE_*`, and it never goes into the report or slides. Report numbers come from script outputs on real data. If a result is null or bad, report it honestly.
- **Ethics:** this is a minimal-risk course study. Written informed consent before any data; debriefing that discloses the WoZ and the deliberate errors; no audio or video stored; anonymous IDs. There is no formal ethics-committee review: the report says this in one line, replacing the proposal's "board approval" promise.
- **The protocol is frozen** after the pilot (git tag `prereg-v1`). After that, changes go into the Deviations log in `04-study-protocol.md`.
- **Conditions must differ only in the confirmation modality.** Same delay (2.0 s), same voice, same animations otherwise, same explanation lengths. In Verbal, the robot must *not* glance at the object.
- **Privacy:** never store webcam frames or audio. Participant IDs only (P01…). No names in logs or the repo.
- Use the timing definitions and event names from `03-system-design.md`, so the analysis scripts and the app agree.
- The app must run on a normal laptop in Chrome with no backend (BroadcastChannel between the two windows; logs auto-download + localStorage backup).
- Report: course LaTeX template, ≤ 8 pages main text, fonts/margins unchanged. Required: "Response to Presentation Feedback" section, contribution statement matching the contribution slide, why no ROS, code/video links, no personal data in any file.
- When a step needs a human (running sessions, recording video, uploading to HADİ, messaging people), give Sezai a short checklist instead of guessing.
- Commit after each finished task with a clear message. Tick the PLAN.md checkboxes.
- **Log every improvement for the presentation.** Any change to the project (bug fix, method correction, protocol change, new analysis, review finding acted on, decision) gets one row in `docs/07-agent-log.md`: date · who (person/agent/session) · trigger (the evidence) · change · result · commit hash. Data-quality findings from a session also go in `docs/06-session-notes.md`. These logs feed the "pilot → corrections → re-run" slide and the report, so write them for an audience: evidence first, no jargon.
