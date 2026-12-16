"""Generate SYNTHETIC session logs (schema of docs/03) to test the pipeline. Never report these.

python analysis/fake.py --n 5 --out data/fake
"""
import argparse, json, random
from pathlib import Path

S1 = ['gear', 'pulley', 'spring', 'lever', 'valve']
S2 = ['battery', 'magnet', 'lens', 'bulb', 'compass']
SEQ = {1: [('verbal', 'S1'), ('deictic', 'S2')], 2: [('deictic', 'S1'), ('verbal', 'S2')],
       3: [('verbal', 'S2'), ('deictic', 'S1')], 0: [('deictic', 'S2'), ('verbal', 'S1')]}
GS = ['ANT', 'ANI', 'LIK', 'INT', 'SAF']
N_ITEMS = {'ANT': 5, 'ANI': 6, 'LIK': 5, 'INT': 5, 'SAF': 3}


def session(n, rnd):
    pid = f'P{n:02d}'
    seq = ('AB' if SEQ[n % 4][0][0] == 'verbal' else 'BA') + '-' + SEQ[n % 4][0][1]
    t, ev = 0.0, []
    ctx = dict(pid=pid, seq=seq, block=0, condition='', objectSet='', trial=0)

    def log(event, dt=0.0, **data):
        nonlocal t
        t += dt
        ev.append({**ctx, 'event': event, 't': round(t, 2), 'wall': 'FAKE', 'data': data})

    log('SESSION_START', mode='study', fake=True)
    log('QUESTIONNAIRE_SUBMIT', 5000, form='demographics', age='21-23', field='FAKE', robotExp=str(rnd.randint(1, 5)))
    acc = round(rnd.uniform(0.6, 1), 2)
    log('CALIB_DONE', 30000, calibAcc=acc, calibAccHeldOut=round(acc - rnd.uniform(0, 0.2), 2), skipped=False)
    lift = rnd.gauss(0.5, 0.6)  # synthetic per-person deictic effect
    for b, (cond, s) in enumerate(SEQ[n % 4], 1):
        names = S1 if s == 'S1' else S2
        ctx.update(block=b, condition=cond, objectSet=s)
        order = rnd.sample(range(5), 5)
        log('BLOCK_START', 5000, order=[names[i] for i in order])
        for k, i in enumerate(order, 1):
            ctx['trial'] = k
            err = k == 4
            guess = names[i] if rnd.random() < 0.7 else rnd.choice(names + [None])
            log('QUERY_END', 6000, wizardTarget=names[i], cued=names[i], wizardPressed=True, errorTrial=err,
                perceptionGuess=guess, perceptionConf=0.8 if guess else 0)
            log('PROCESSING_END', 2000)
            robot = names[min(i + 1, 3) if i == 4 else i + 1] if err else names[i]
            log('CONFIRM_START', 0, robotTarget=robot, wizardTarget=names[i])
            if cond == 'verbal':
                log('CONFIRM_END', 1300)
                if err:
                    log('REPLY_NO', rnd.uniform(500, 1500), during='WAIT_REPLY')
                    log('REPAIR_START'); log('CONFIRM_START', 3000, robotTarget=names[i], wizardTarget=names[i]); log('CONFIRM_END', 1300)
                log('REPLY_YES', rnd.uniform(400, 1400))
                log('EXPLAIN_START', 150, object=names[i])
            else:
                log('CONFIRM_END', 800)
                detected = err and rnd.random() < 0.6
                if detected:
                    log('REPLY_NO', rnd.uniform(300, 2500), during='HOLD')
                    log('REPAIR_START'); log('CONFIRM_START', 3000, robotTarget=names[i], wizardTarget=names[i]); log('CONFIRM_END', 800)
                log('EXPLAIN_START', 1000 + 150, object=names[i])
            log('EXPLAIN_END', 9000)
            log('TRIAL_END', 600, wizardTarget=names[i], errorTrial=err,
                detected=(cond == 'verbal' or detected) if err else None, repairs=int(err and (cond == 'verbal' or detected)), aborted=False)
        ctx['trial'] = 0
        base = 3.2 + (lift if cond == 'deictic' else 0)
        ans = {f'{g}{j}': str(min(5, max(1, round(rnd.gauss(base, 0.8))))) for g in GS for j in range(1, N_ITEMS[g] + 1)}
        ans.update({f'TLX_{x}': str(rnd.randrange(0, 101, 5)) for x in ['MENTAL', 'PHYSICAL', 'TEMPORAL', 'PERFORMANCE', 'EFFORT', 'FRUSTRATION']})
        ans['manip'] = "It said the object's name" if cond == 'verbal' else 'It looked and pointed at it'
        log('QUESTIONNAIRE_SUBMIT', 120000, form='block', **ans)
        log('BLOCK_END')
    ctx.update(block=0, condition='', objectSet='')
    log('QUESTIONNAIRE_SUBMIT', 30000, form='final', preference=rnd.choice(['Name', 'Look & point', 'Look & point', 'No preference']), why='FAKE')
    log('SESSION_END', 60000)
    return pid, ev


def bench(n, rnd):
    ev = [{'pid': f'B{n}', 'event': 'BENCH', 'data': {'target': t, 'guess': t if rnd.random() < 0.7 else rnd.choice(S1 + [None]), 'conf': 0.7}}
          for _ in range(10) for t in S1]
    return ev


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--n', type=int, default=5)
    ap.add_argument('--out', default='data/fake')
    ap.add_argument('--seed', type=int, default=1)
    a = ap.parse_args()
    rnd = random.Random(a.seed)
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    for n in range(1, a.n + 1):
        pid, ev = session(n, rnd)
        (out / f'FAKE_{pid}_session.json').write_text(json.dumps(ev))
    for n in range(1, 4):
        (out / f'FAKE_B{n}_bench.json').write_text(json.dumps(bench(n, rnd)))
    print(f'wrote {a.n} FAKE sessions + 3 FAKE benchmarks to {out}')
