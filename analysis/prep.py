"""Daily check + anonymize: data/raw/*.json → data/anonymized/ (docs/04 §Ethics).

python analysis/prep.py            # after each session day
Prints completeness per participant, procedure QA warnings (qa(), lessons from P01 in docs/06) and the sequence
balance so far. Free text (why/comments/field), the browser user agent and gender are moved to data/raw/open_text.csv
(private) and removed from the public copy, as are wall-clock times (t stays). Self-check of qa(): python analysis/test_prep.py
"""
import csv, json
from collections import Counter
from pathlib import Path

RAW, ANON = Path('data/raw'), Path('data/anonymized')
PRIVATE = {'why', 'comments', 'field', 'ua', 'gender'}  # report gender only in aggregate
SETS = {'S1': ['gear', 'pulley', 'spring', 'lever', 'valve'], 'S2': ['battery', 'magnet', 'lens', 'bulb', 'compass']}  # = app config.ts
SLOW_REPLY_MS, TOP_SLOT_MAX = 6000, 0.6


def qa(ev):
    """Procedure QA for one session's study trials → (summary line, list of warnings)."""
    trials, warn = {}, []
    for e in ev:
        if e['block'] > 0 and e['trial'] > 0:
            trials.setdefault((e['block'], e['trial']), []).append(e)
    slots, correct, used, n = Counter(), 0, 0, 0
    for (b, t), es in sorted(trials.items()):
        q = next((e for e in es if e['event'] == 'QUERY_END'), None)
        if q is None:
            continue
        d, at, err = q['data'], f"b{b} t{t} ({q['condition']})", q['data'].get('errorTrial')
        if d.get('cued') not in (None, d['wizardTarget']):
            robot = next((e['data']['robotTarget'] for e in es if e['event'] == 'CONFIRM_START'), '?')
            warn.append(f"{'ERROR TRIAL ' if err else ''}target≠cue {at}: cue {d['cued']}, wizard {d['wizardTarget']}, robot confirmed {robot}")
        if not err:
            warn += [f"REPLY_NO on a normal trial {at}, during {e['data'].get('during')}" for e in es if e['event'] == 'REPLY_NO']
        n += 1
        used += d.get('source') == 'perception'
        if d.get('perceptionGuess') is not None:
            slots[SETS[q['objectSet']].index(d['perceptionGuess']) + 1] += 1
            correct += d['perceptionGuess'] == d['wizardTarget']
        asked = next((e['t'] for e in es if e['event'] == 'CONFIRM_END'), None)
        reply = next((e['t'] for e in es if e['event'] in ('REPLY_YES', 'REPLY_NO')), None)
        if q['condition'] == 'verbal' and None not in (asked, reply) and reply - asked > SLOW_REPLY_MS:
            warn.append(f"slow first reply {at}: {(reply - asked) / 1000:.1f} s after the robot's question")
    m = sum(slots.values())
    top, k = slots.most_common(1)[0] if m else (None, 0)
    if m and k / m > TOP_SLOT_MAX:
        warn.append(f'pointing estimate stuck: slot {top} got {k}/{m} predictions (> {TOP_SLOT_MAX:.0%})')
    summary = (f'pointing {correct}/{m} correct ({correct / m:.0%}) of trials with a prediction, no prediction {n - m}/{n}, '
               f'perception used {used}/{n}, top slot {top} {k}/{m}' if m else f'pointing: no prediction on {n} trials')
    return summary, warn


def strip(pid, ev):
    """Make ev public in place: drop wall-clock times (keep t) and move PRIVATE fields to rows for the private CSV."""
    rows = []
    for e in ev:
        e.pop('wall', None)  # date + time + a small department sample can identify someone
        rows += [{'pid': pid, 'field': k, 'text': e['data'].pop(k)} for k in sorted(PRIVATE & e['data'].keys())]
    return rows


def withdrawn(ev):
    """True if the participant asked at the debriefing (after the WoZ disclosure) to delete their data."""
    return any(e['event'] == 'QUESTIONNAIRE_SUBMIT' and e['data'].get('form') == 'debrief' and e['data'].get('useData') != 'Yes' for e in ev)


def main():
    ANON.mkdir(parents=True, exist_ok=True)
    best = {}
    for f in sorted(RAW.glob('*.json')):
        ev = json.loads(f.read_text())
        key = (ev[0]['pid'], f.name.endswith('_bench.json')) if ev else None
        if ev and ev[0]['data'].get('simcam'):
            print(f'SKIPPED {f.name}: simulated camera (?simcam=1), test run only')
            continue
        if key and len(ev) > len(best.get(key, [])):
            best[key] = ev
    text, seqs = [], Counter()
    for (pid, is_bench), ev in sorted(best.items()):
        if withdrawn(ev):
            (ANON / f'{pid}_session.json').unlink(missing_ok=True)
            print(f'WITHDRAWN {pid}: asked at the debriefing to delete the data → not copied; delete its raw files and backups')
            continue
        text += strip(pid, ev)
        (ANON / f"{pid}_{'bench' if is_bench else 'session'}.json").write_text(json.dumps(ev))
        if is_bench:
            print(f'{pid}: benchmark, {sum(e["event"] == "BENCH" for e in ev)} points')
            continue
        names = [e['event'] for e in ev]
        trials = Counter(e['block'] for e in ev if e['event'] == 'TRIAL_END' and e['block'] > 0)
        aborted = sum(1 for e in ev if e['event'] == 'TRIAL_END' and e['data'].get('aborted'))
        calib = next((e['data'] for e in ev if e['event'] == 'CALIB_DONE'), {})
        seqs[ev[0]['seq']] += 1
        flags = [w for w, bad in [('INCOMPLETE', 'SESSION_END' not in names), ('missing trials', trials != Counter({1: 5, 2: 5})),
                                  (f'{aborted} aborted', aborted > 0), ('no camera', calib.get('skipped'))] if bad]
        print(f"{pid} {ev[0]['seq']}: trials {dict(trials)}, questionnaires {names.count('QUESTIONNAIRE_SUBMIT')}, "
              f"calib acc {calib.get('calibAcc')}  {' | '.join(flags) or 'OK'}")
        summary, warn = qa(ev)
        print(f'    QA {summary}', *(f'\n    WARNING {w}' for w in warn), sep='')
    with open(RAW / 'open_text.csv', 'w', newline='') as f:
        w = csv.DictWriter(f, ['pid', 'field', 'text'])
        w.writeheader()
        w.writerows(text)
    print('sequence balance:', dict(seqs))


if __name__ == '__main__':
    main()
