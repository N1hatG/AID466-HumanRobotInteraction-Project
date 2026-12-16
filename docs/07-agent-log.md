# Improvement log: AI agents and sessions (for the presentation)

We used Claude Code agents as reviewers and as parallel "pivot" sessions after the first participant (P01).
Each entry: why it was started, what it found or changed, where the result is. Humans decided what was merged.
The study data were never generated or edited by an agent (synthetic data only in `data/fake/`, never reported).

| # | Started | Agent / session | Trigger (evidence) | Goal | Result | Merged? |
|---|---|---|---|---|---|---|
| 1 | 16 Dec | Main session (Claude Code) | P01 logs (13 Dec) + instructor's final-project post | Move logs, run `prep.py` + `run_all.py`, read the event timeline, update deadlines | P01 findings in `docs/06-session-notes.md`; docs moved to the 23 Dec / 30 Dec dates | yes |
| 2 | 16 Dec | Reviewer agent (Claude Opus 5.5, high effort, read-only) | Instructor's rubric (docs/00 §Final phase) | General audit: manipulation validity, questionnaires vs published instruments, statistics, perception, logging, ethics, rubric gaps, likely exam questions | → `docs/reviews/2026-12-16-opus-review.md` | (running) |
| 3 | 16 Dec | Session `perception-fix` (branch `perception-p01-fix`) | P01: pointing 2/10 in-study vs 91 % calibration; 8/10 guesses = right-most slot | Root cause; per-trial pointing diagnostics in the log; robust pointing window; held-out calibration accuracy | (running) | |
| 4 | 16 Dec | Session `procedure-survey` (branch `procedure-survey-p01`) | P01: wizard picked the wrong base object on an error trial; unscripted repair; 7 s first verbal reply | Wizard-panel safeguards, condition-neutral instruction, questionnaire usability, automatic QA warnings in `prep.py` | (running) | |
| 5 | 16 Dec | Session `qa-prep` (branch `qa-prep`) | Instructor's Week 1 questions: what did related work do, how were the numbers computed, how was the set-up built | `report/qa-prep.md` (verified related-work table, number provenance, set-up, per-member Q&A) + real-data trial-timeline figure | (running) | |

## How to show this in the talk (suggestion)
One backup slide: "Pilot → corrections → re-run". Left: what P01 revealed (numbers from `docs/06-session-notes.md`). Middle: the parallel fixes (rows 3–5) with the evidence that triggered each. Right: what we re-checked before the next participant (benchmark, `prep.py` warnings, prereg-v1 tag). Say clearly: the agents wrote code and drafts; the team reviewed and decided every merge; no data were generated or changed.
