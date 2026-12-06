---
type: brique
titre: Moments (Continuous)
readings: [13]
---
Computes [[central-moment-formula]], [[variance-formula]], [[standard-deviation-formula]], [[skewness-formula]] and [[kurtosis-formula]] for a [[continuous-random-variable]].

```python
from briques.moments_continuous_brick import variance_continuous

uniform = variance_continuous(lambda x: 0.1, 0.0, 10.0)  # 8.333
```

## Code

```python
"""Moments of a continuous random variable."""
from collections.abc import Callable

import numpy as np
from scipy.integrate import quad

from briques.expected_value_continuous_brick import expected_value_continuous

Density = Callable[[float], float]


def central_moment_continuous(
    density: Density, order: int, low: float = -np.inf, high: float = np.inf
) -> float:
    """E[(X - E(X)) ** order]."""
    expected = expected_value_continuous(density, low, high)
    value, _ = quad(lambda x: (x - expected) ** order * density(x), low, high)
    return float(value)


def variance_continuous(density: Density, low: float = -np.inf, high: float = np.inf) -> float:
    return central_moment_continuous(density, 2, low, high)


def std_continuous(density: Density, low: float = -np.inf, high: float = np.inf) -> float:
    return float(np.sqrt(variance_continuous(density, low, high)))


def skewness_continuous(density: Density, low: float = -np.inf, high: float = np.inf) -> float:
    sigma = std_continuous(density, low, high)
    return central_moment_continuous(density, 3, low, high) / sigma**3


def kurtosis_continuous(density: Density, low: float = -np.inf, high: float = np.inf) -> float:
    sigma = std_continuous(density, low, high)
    return central_moment_continuous(density, 4, low, high) / sigma**4
```
