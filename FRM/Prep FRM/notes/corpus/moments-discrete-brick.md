---
type: brique
titre: Moments (Discrete)
readings: [13]
---
Computes [[central-moment-formula]], [[variance-formula]], [[standard-deviation-formula]], [[skewness-formula]] and [[kurtosis-formula]] for a [[discrete-random-variable]].

```python
from briques.moments_discrete_brick import variance_discrete

die = variance_discrete([1, 2, 3, 4, 5, 6], [1/6] * 6)  # 2.917
```

## Code

```python
"""Moments of a discrete random variable."""
from collections.abc import Sequence

import numpy as np
from numpy.typing import NDArray

from briques.expected_value_discrete_brick import expected_value_discrete

Values = Sequence[float] | NDArray[np.float64]


def central_moment_discrete(outcomes: Values, probabilities: Values, order: int) -> float:
    """E[(X - E(X)) ** order]."""
    x = np.asarray(outcomes, dtype=float)
    expected = expected_value_discrete(x, probabilities)
    return expected_value_discrete((x - expected) ** order, probabilities)


def variance_discrete(outcomes: Values, probabilities: Values) -> float:
    return central_moment_discrete(outcomes, probabilities, 2)


def std_discrete(outcomes: Values, probabilities: Values) -> float:
    return float(np.sqrt(variance_discrete(outcomes, probabilities)))


def skewness_discrete(outcomes: Values, probabilities: Values) -> float:
    sigma = std_discrete(outcomes, probabilities)
    if np.isclose(sigma, 0.0):
        raise ValueError("skewness is undefined when the standard deviation is zero")
    return central_moment_discrete(outcomes, probabilities, 3) / sigma**3


def kurtosis_discrete(outcomes: Values, probabilities: Values) -> float:
    sigma = std_discrete(outcomes, probabilities)
    if np.isclose(sigma, 0.0):
        raise ValueError("kurtosis is undefined when the standard deviation is zero")
    return central_moment_discrete(outcomes, probabilities, 4) / sigma**4
```
