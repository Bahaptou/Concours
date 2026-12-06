---
type: brique
titre: Quantiles (Continuous)
readings: [13]
---
Computes [[quantile-function-formula]], [[median-formula]] and [[interquartile-range-formula]] for a [[continuous-random-variable]], from its [[cumulative-distribution-function-cdf|CDF]].

`low` and `high` are two values that surround the quantile.

```python
from briques.quantiles_continuous_brick import median_continuous

uniform = median_continuous(lambda x: x / 10, 0.0, 10.0)  # 5.0
```

## Code

```python
"""Quantiles of a continuous random variable."""
from collections.abc import Callable

from scipy.optimize import brentq

CDF = Callable[[float], float]


def quantile_continuous(cdf: CDF, alpha: float, low: float, high: float) -> float:
    """Q(alpha): the x between low and high with cdf(x) = alpha."""
    if not 0 < alpha < 1:
        raise ValueError("alpha must be strictly between 0 and 1")
    if not cdf(low) <= alpha <= cdf(high):
        raise ValueError("the quantile is not between low and high")
    return float(brentq(lambda x: cdf(x) - alpha, low, high))


def median_continuous(cdf: CDF, low: float, high: float) -> float:
    return quantile_continuous(cdf, 0.5, low, high)


def iqr_continuous(cdf: CDF, low: float, high: float) -> float:
    upper = quantile_continuous(cdf, 0.75, low, high)
    return upper - quantile_continuous(cdf, 0.25, low, high)
```
