"""Sample size for a paired t-test (noncentral t), reproduces the table in docs/04.

python analysis/power.py
"""
import numpy as np
from scipy import stats


def power(n, dz, alpha=.05, sides=2):
    df, nc = n - 1, dz * np.sqrt(n)
    t = stats.t.ppf(1 - alpha / sides, df)
    return 1 - stats.nct.cdf(t, df, nc) + (stats.nct.cdf(-t, df, nc) if sides == 2 else 0)


if __name__ == '__main__':
    for dz in (0.5, 0.6, 0.7, 0.8, 1.0, 1.5):
        n = next(n for n in range(3, 200) if power(n, dz) >= .8)
        print(f'd_z = {dz}: N = {n} (power at N=5: {power(5, dz):.2f})')
