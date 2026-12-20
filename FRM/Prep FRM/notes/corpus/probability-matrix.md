---
type: definition
titre: Probability Matrix
readings: [15]
---
A probability matrix is a table that expresses the [[bivariate-pmf-formula|PMF]] of a discrete [[bivariate-random-variable]] defined over a **finite** set of values : each cell gives the probability of the coordinates $(x_1, x_2)$.

- Each probability lies between 0 and 1.
- The sum across all possible outcomes of $X_1$ and $X_2$ **equals 1**.

For instance, with three outcomes for $X_1$ and two for $X_2$, $f$ being the PMF :

| | $X_1 = a$ | $X_1 = b$ | $X_1 = c$ |
|---|---|---|---|
| $X_2 = u$ | $f(a, u)$ | $f(b, u)$ | $f(c, u)$ |
| $X_2 = v$ | $f(a, v)$ | $f(b, v)$ | $f(c, v)$ |
