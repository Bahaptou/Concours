---
type: brique
titre: Quantiles (Discrete)
readings: [13]
---
Computes the [[quantile-function]], the [[median]] and the [[interquartile-range]] of a [[discrete-random-variable]].

$Q(\alpha)$ is the **smallest outcome** whose cumulative probability reaches $\alpha$.

```python
from briques.quantiles_discrete_brick import median_discrete

die = median_discrete([1, 2, 3, 4, 5, 6], [1/6] * 6)  # 3.0
```

## Code

```python
"""Quantiles of a discrete random variable."""
from collections.abc import Sequence

import numpy as np
from numpy.typing import NDArray

Values = Sequence[float] | NDArray[np.float64]


def quantile_discrete(outcomes: Values, probabilities: Values, alpha: float) -> float:
    """Smallest outcome x with F(x) >= alpha."""
    x = np.asarray(outcomes, dtype=float)
    p = np.asarray(probabilities, dtype=float)
    if x.shape != p.shape:
        raise ValueError("outcomes and probabilities must have the same length")
    if np.any(p < 0) or not np.isclose(p.sum(), 1.0):
        raise ValueError("probabilities must be non-negative and sum to 1")
    if not 0 < alpha < 1:
        raise ValueError("alpha must be strictly between 0 and 1")
    order = np.argsort(x)
    cdf = np.cumsum(p[order])
    index = np.searchsorted(cdf, alpha - 1e-12)  # tolerance for rounding errors
    return float(x[order][index])


def median_discrete(outcomes: Values, probabilities: Values) -> float:
    return quantile_discrete(outcomes, probabilities, 0.5)


def iqr_discrete(outcomes: Values, probabilities: Values) -> float:
    upper = quantile_discrete(outcomes, probabilities, 0.75)
    return upper - quantile_discrete(outcomes, probabilities, 0.25)
```
