---
type: brique
titre: Compute Expected Value (Continuous)
readings: [13]
---
Computes [[expected-value-continuous]].

```python
from briques.compute_expected_value_continuous import expected_value_continuous

uniform = expected_value_continuous(lambda x: 0.1, 0.0, 10.0)  # 5.0
```

## Code

```python
"""Expected value of a continuous random variable."""
from collections.abc import Callable

import numpy as np
from scipy.integrate import quad


def expected_value_continuous(
    density: Callable[[float], float],
    low: float = -np.inf,
    high: float = np.inf,
) -> float:
    """E(X): integral of x * density(x) between low and high."""
    total, _ = quad(density, low, high)
    if not np.isclose(total, 1.0, atol=1e-6):
        raise ValueError("the density must integrate to 1 between low and high")
    value, _ = quad(lambda x: x * density(x), low, high)
    return float(value)


if __name__ == "__main__":
    print(expected_value_continuous(lambda x: 0.1, 0.0, 10.0))
```
