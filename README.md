# Deictic Gesture vs. Verbal Confirmation — AID466 HRI term project (Group 5)

A participant points at one of 5 objects in front of an on-screen robot and asks "What does this one do?".
Before explaining, the robot confirms which object it inferred: **Verbal** ("Do you mean the gear?") or
**Deictic** (looks and points at it). Within-subjects user study (Godspeed, latency) + a webcam pointing
module evaluated for accuracy. Design: `docs/03-system-design.md`. Protocol: `docs/04-study-protocol.md`.

## Run the app (Chrome, no backend)
Needs Node ≥ 22.18.
```bash
cd app && npm install && npm run dev
```
- Participant view: http://localhost:5173/ (fullscreen on the participant's screen)
- Wizard panel: http://localhost:5173/wizard.html (separate **window** on a second monitor; same Chrome profile)
- Tests: `npm test`

## Run the analysis (Python 3.11)
```bash
cd analysis && python3.11 -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt
python analysis/run_all.py --data data/fake --out /tmp/fake-check        # pipeline check on synthetic data
python analysis/run_all.py --data data/anonymized --out report/figures   # real results
```

## Layout
`app/` study app · `analysis/` stats + figures · `data/` (`raw/` private, `anonymized/` public, `fake/` synthetic test data only) ·
`materials/` consent, debrief, scripts · `report/` report + slides · `docs/` design and pre-registration.

## Team
Deniz Güran (perception, benchmark, recruitment) · Nihat Guliyev (scene, robot, video) · Sezai Emre Konuk (dialogue, wizard, logging, questionnaires, statistics, report).
