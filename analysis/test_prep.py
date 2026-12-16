"""Self-check of prep.qa() on the SYNTHETIC logs (data/fake/, else generated in memory by fake.py).

python analysis/test_prep.py      (from the repo root; also runs under pytest)
"""
import copy, json, random
from pathlib import Path

import fake, prep


def sessions():
    files = sorted(Path('data/fake').glob('FAKE_P*_session.json'))
    return [json.loads(f.read_text()) for f in files] or [fake.session(n, random.Random(n))[1] for n in range(1, 6)]


def test_qa():
    for ev in sessions():  # clean synthetic sessions: no warnings
        assert prep.qa(ev)[1] == [], prep.qa(ev)
    ev = copy.deepcopy(sessions()[0])
    q = [e for e in ev if e['event'] == 'QUERY_END' and e['block'] > 0]
    other = lambda e: next(o for o in prep.SETS[e['objectSet']] if o != e['data']['cued'])
    err, normal = [e for e in q if e['data']['errorTrial']], [e for e in q if not e['data']['errorTrial']]
    err[0]['data']['wizardTarget'] = other(err[0])  # P01: verbal error trial built on the wrong object
    normal[0]['data']['wizardTarget'] = other(normal[0])
    no = {**normal[1], 'event': 'REPLY_NO', 'data': {'during': 'EXPLAIN'}}  # P01: unscripted repair on a normal trial
    ev.insert(ev.index(normal[1]) + 1, no)
    for e in q:  # P01: every prediction on the right-most slot
        e['data']['perceptionGuess'] = prep.SETS[e['objectSet']][4]
    v = next(e for e in normal if e['condition'] == 'verbal')
    es = [e for e in ev if (e['block'], e['trial']) == (v['block'], v['trial'])]
    next(e for e in es if e['event'] == 'REPLY_YES')['t'] = next(e for e in es if e['event'] == 'CONFIRM_END')['t'] + 7100
    warn = prep.qa(ev)[1]
    for text, count in [('ERROR TRIAL target≠cue', 1), ('target≠cue', 2), ('REPLY_NO on a normal trial', 1),
                        ('slot 5 got', 1), ('slow first reply', 1)]:
        assert sum(text in w for w in warn) == count, (text, warn)
    assert len(warn) == 5, warn


def test_strip():
    ev = copy.deepcopy(sessions()[0])
    demo = next(e for e in ev if e['data'].get('form') == 'demographics')
    demo['data']['gender'] = 'Other'
    rows = prep.strip('P01', ev)
    assert {'field', 'gender'} <= {r['field'] for r in rows}, rows
    assert all('wall' not in e and not prep.PRIVATE & e['data'].keys() for e in ev)
    assert all('t' in e for e in ev)


def test_withdrawn():
    ev = copy.deepcopy(sessions()[0])
    assert not prep.withdrawn(ev)
    debrief = {**ev[-1], 'event': 'QUESTIONNAIRE_SUBMIT', 'data': {'form': 'debrief', 'useData': 'No, please delete my data'}}
    assert prep.withdrawn(ev + [debrief])
    assert not prep.withdrawn(ev + [{**debrief, 'data': {'form': 'debrief', 'useData': 'Yes'}}])


if __name__ == '__main__':
    test_qa()
    test_withdrawn()
    test_strip()
    print('prep.qa self-check OK')
