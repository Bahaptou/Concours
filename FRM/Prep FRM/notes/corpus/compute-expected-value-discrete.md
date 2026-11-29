---
type: brique
titre: Compute Expected Value (Discrete)
readings: [13]
---
Computes [[expected-value-discrete]].

```python
from briques.compute_expected_value_discrete import expected_value_discrete

die = expected_value_discrete([1, 2, 3, 4, 5, 6], [1/6] * 6)  # 3.5
```

## Code

```python
"""Expected value of a discrete random variable."""
from collections.abc import Sequence

import numpy as np
from numpy.typing import NDArray


def expected_value_discrete(
    outcomes: Sequence[float] | NDArray[np.float64],
    probabilities: Sequence[float] | NDArray[np.float64],
) -> float:
    """E(X): the outcomes weighted by their probabilities."""
    x = np.asarray(outcomes, dtype=float)
    p = np.asarray(probabilities, dtype=float)
    if x.shape != p.shape:
        raise ValueError("outcomes and probabilities must have the same length")
    if np.any(p < 0) or not np.isclose(p.sum(), 1.0):
        raise ValueError("probabilities must be non-negative and sum to 1")
    return float(np.dot(x, p))


if __name__ == "__main__":
    print(expected_value_discrete([1, 2, 3, 4, 5, 6], [1 / 6] * 6))
```
