"""Graphical abstract: Verbal vs Deictic scene + the primary-results figure from run_all.py.

python analysis/abstract.py --figures report/figures     # after run_all.py on REAL data
"""
import argparse
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

ap = argparse.ArgumentParser()
ap.add_argument('--figures', default='report/figures')
f = Path(ap.parse_args().figures)
fig = plt.figure(figsize=(7, 5.2))
for k, (img, title, say) in enumerate([('scene_verbal.jpg', 'Verbal confirmation', '"Do you mean the pulley?"'),
                                       ('scene_deictic.jpg', 'Deictic confirmation', '(looks + points, then explains)')]):
    ax = fig.add_axes([0.01 + 0.5 * k, 0.45, 0.48, 0.5])
    ax.imshow(plt.imread(Path('report/figures') / img)[40:520])
    ax.set_title(title, fontsize=12, weight='bold')
    ax.text(0.5, 0.04, say, transform=ax.transAxes, ha='center', fontsize=10, bbox=dict(fc='white', ec='grey', boxstyle='round'))
    ax.axis('off')
ax = fig.add_axes([0.01, 0.0, 0.98, 0.42])
ax.axis('off')
res = f / 'primary.png'
if res.exists():
    ax.imshow(plt.imread(res))
else:
    ax.text(0.5, 0.5, 'Results figure appears here after run_all.py on real data', ha='center', va='center', color='red')
fig.savefig(f / 'graphical_abstract.png', dpi=200)
print('wrote', f / 'graphical_abstract.png')
