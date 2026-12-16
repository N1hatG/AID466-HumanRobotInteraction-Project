"""Event timeline of one Verbal and one Deictic normal trial: how the latency DV (EXPLAIN_START - QUERY_END) is measured.

python analysis/timeline.py data/anonymized/P01_session.json report/figures/trial_timeline.png --verbal 3 --deictic 3
"""
import argparse, json
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

# (from event, to event, label, colour); event names from docs/03, first occurrence in the trial
PHASES = {
    'verbal': [('QUERY_END', 'PROCESSING_END', 'think 2.0 s', '#257de0'),
               ('CONFIRM_START', 'CONFIRM_END', 'asks "Do you mean…?"', '#f47230'),
               ('CONFIRM_END', 'REPLY_YES', 'participant reply + wizard Y', '#00b894'),
               ('REPLY_YES', 'EXPLAIN_START', 'TTS onset', '#9c9c9c')],
    'deictic': [('QUERY_END', 'PROCESSING_END', 'think 2.0 s', '#257de0'),
                ('CONFIRM_START', 'CONFIRM_END', 'look + point', '#f47230'),
                ('CONFIRM_END', 'EXPLAIN_START', 'hold 1 s + TTS onset', '#00b894')],
}


def trial(ev, cond, n):
    """Seconds after QUERY_END of each event's first occurrence in study trial n of this condition."""
    t = [e for e in ev if e['block'] > 0 and e['condition'] == cond and e['trial'] == n]
    q = next(e for e in t if e['event'] == 'QUERY_END')
    if q['data']['errorTrial'] or any(e['event'] == 'REPAIR_START' for e in t):
        raise SystemExit(f'{cond} trial {n} is an error trial or has a repair: pick a normal trial')
    first = {}
    for e in t:
        first.setdefault(e['event'], (e['t'] - q['t']) / 1000)
    first['object'] = next(e['data']['object'] for e in t if e['event'] == 'EXPLAIN_START')
    return first


ap = argparse.ArgumentParser()
ap.add_argument('log')
ap.add_argument('out')
ap.add_argument('--verbal', type=int, default=3)
ap.add_argument('--deictic', type=int, default=3)
a = ap.parse_args()
ev = json.load(open(a.log))
rows = [('deictic', a.deictic), ('verbal', a.verbal)]

fig, ax = plt.subplots(figsize=(8, 3.2))
end = 0
for y, (cond, n) in zip((0, 1.6), rows):
    f = trial(ev, cond, n)
    below = 0
    for s, e, label, c in PHASES[cond]:
        w = f[e] - f[s]
        ax.barh(y, w, left=f[s], height=.45, color=c, edgecolor='white', linewidth=2)
        if w > 1.9:  # label inside wide bars; below narrow ones, staggered so neighbours don't collide
            ax.text(f[s] + w / 2, y, label, ha='center', va='center', fontsize=7.5, color='#1a1a1a')
        else:
            ax.text(f[s] + w / 2, y - .32 - .2 * (below % 2), label, ha='center', va='center', fontsize=7.5, color='#1a1a1a')
            below += 1
    ax.barh(y, f['EXPLAIN_END'] - f['EXPLAIN_START'], left=f['EXPLAIN_START'], height=.45, color='#e4e4e4', edgecolor='white', linewidth=2)
    ax.text(f['EXPLAIN_START'] + .15, y, 'explanation →', va='center', fontsize=7.5, color='#555')
    ax.annotate('', (f['EXPLAIN_START'], y + .34), (0, y + .34), arrowprops=dict(arrowstyle='<->', lw=1, color='#1a1a1a'))
    ax.text(f['EXPLAIN_START'] / 2, y + .37, f'latency = {f["EXPLAIN_START"]:.2f} s', ha='center', va='bottom', fontsize=8)
    ax.text(-0.35, y, f'{cond.capitalize()} · trial {n}\n({f["object"]})', ha='right', va='center', fontsize=8.5)
    end = max(end, f['EXPLAIN_START'])
ax.axvline(0, color='#1a1a1a', lw=1)
ax.text(.08, 2.3, 'QUERY_END (wizard SPACE at end of question)', ha='left', va='top', fontsize=7)
ax.set(xlim=(-.3, end + 2), ylim=(-.8, 2.35), yticks=[], xlabel='seconds after QUERY_END')
ax.set_title(f'{ev[0]["pid"]}: query → explanation latency, one normal trial per condition (worked example, N = 1, not a result)', fontsize=8.5)
for s in ('top', 'right', 'left'):
    ax.spines[s].set_visible(False)
fig.tight_layout()
fig.savefig(a.out, dpi=200)
print('wrote', a.out)
