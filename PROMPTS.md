# Prompts for Claude Code (AID466)

Start Claude Code in this folder (`cd ".../AID466" && claude`). It reads `CLAUDE.md` automatically. Teammates can use the same prompts from their own clones. Prompts follow PLAN.md order; replace `<...>` where present.

**Any time:**
> Read PLAN.md and the repo. What's done, what's late, what are the next 3 tasks for <me / Deniz / Nihat>? Be brief.

---
**P1 — Kickoff (2 Dec)**
> Explain this project to me in 8 bullets, as if I'll present it: the question, conditions, what we measure, why each design choice exists (use Lecture 8 terms from docs/02). Then set up git, .gitignore (data/raw, node_modules, .venv, .DS_Store), and scaffold app/ (Vite + TypeScript + three.js + @mediapipe/tasks-vision) and analysis/ (requirements.txt with pandas, scipy, pingouin, matplotlib) per CLAUDE.md. Commit.

**P2 — Scene + robot (3 Dec, Nihat/agent)**
> Build the three.js participant view per docs/03-system-design.md: room, table, object sets S1/S2/practice at fixed arc positions (config file), and a primitive humanoid robot with a pan/tilt head (visible eyes) and a right arm. Implement gazeAt(obj), pointAt(obj), think(), resetPose() with the fixed durations from the doc, plus a debug panel to trigger each. Verbal mode must keep a neutral pose.

**P3 — Dialogue + wizard + logging (3 Dec, Sezai/agent)**
> Implement the trial state machine from docs/03 (Verbal, Deictic, repair, optional error trials), the wizard panel (wizard.html, keyboard shortcuts, state display, perception guess, missing-target warning), BroadcastChannel sync, and the event logger (exact schema + event names from docs/03; IndexedDB backup + JSON download at BLOCK_END/SESSION_END). Session config: PID → counterbalancing sequence (table in docs/04) + per-block randomized trial order, saved to the log. Write unit tests for the state machine timings.

**P4 — Perception (3–4 Dec, Deniz/agent)**
> Implement perception per docs/03: MediaPipe HandLandmarker in the browser, fingertip/MCP pointing feature, 5-point affine calibration (store residual), raycast to objects, majority vote over the last 1 s at QUERY_END → log perceptionGuess + confidence. Add a demoMode where perception drives the robot and a debug overlay showing the pointing cursor. Never store frames.

**P5 — Questionnaires + TTS + materials (4 Dec)**
> Add the in-app screens: consent, demographics, calibration, practice, per-block questionnaire (Godspeed 24 items with randomized order, RTLX 6, manipulation check), final preference + why, debrief. Item lists are in docs/04. TTS: one fixed English voice and rate, with onstart/onend logged. Write materials/: consent form, debrief, experimenter script, wizard script, recruitment message (English + Turkish).

**P6 — Analysis pipeline on FAKE data (4 Dec)**
> Write analysis/: load logs → per-trial and per-participant tables → descriptives, Cronbach's α, Wilcoxon + rank-biserial + bootstrap CI + d_z for H1a/H1b with Holm, H2 paired test on log-latency, order check, manipulation-check rate, pointing accuracy + confusion matrix, exploratory tests (labelled), figures (paired plots, box plots, confusion heat map), results.md. Generate data/fake/FAKE_* logs that match the schema to test it end to end. Also write analysis/power.py reproducing the sample-size table in docs/04.

**P7 — Benchmark (5 Dec)**
> Help me run the pointing benchmark: a small benchmark mode in the app (target highlights → person points → record guess vs target), then analysis/benchmark.py producing accuracy, per-target precision/recall, a confusion matrix, and a short paragraph for the report.

**P8 — Pilot review + freeze (5 Dec)**
> Here are the pilot notes/logs: <paste or path>. List problems that would threaten validity (timing differences between conditions, manipulation not noticed, wizard delays, confusing instructions), propose fixes, apply them, then update docs/04 and tell me the exact commands to tag prereg-v1.

**P9 — Daily data check (6–9 Dec)**
> I copied today's logs to data/raw/. Run the session sanity check: completeness per participant, sequence balance so far, any timing anomalies or technical failures, exclusion-rule flags. Anonymize into data/anonymized/. Don't analyse hypotheses yet.

**P10 — Analysis on real data (10 Dec)**
> Run analysis/run_all.py on data/anonymized (NOT fake). Give me results.md and the figures. Report exactly what the numbers say, including null or opposite results, with effect sizes and CIs. Flag any deviation from the pre-registered plan.

**P11 — Report (11–12 Dec)**
> Write the report in report/ per docs/05 (IEEEtran, ≤ 3 pages excluding references): graphical abstract, changes from the proposal, method, results (only numbers from results.md), discussion, limitations (Lecture 8 terms), contributions (<who did what>), links (<repo>, <video>, <slides>). Then check the page count and every number against results.md.

**P12 — Slides + rehearsal (11–12 Dec)**
> Make a 9-slide outline per docs/05 with speaker notes for a 10-minute talk, split between 3 speakers. Keep the file under 10 MB (no embedded video). Then give me 8 likely questions from the instructor (methods, power, WoZ, ethics, pointing accuracy) with short answers.
