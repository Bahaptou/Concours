---
type: definition
titre: Marginal Distribution
readings: [15]
---
A marginal distribution is the distribution of a **single component** of a [[bivariate-random-variable]], that is of a univariate [[random-variable]].

In a [[probability-matrix]], **summing across the columns** gives the marginal distribution of the row variable, and **summing across the rows** that of the column variable :

| | $X_1 = a$ | $X_1 = b$ | $f_{X_2}(x_2)$ |
|---|---|---|---|
| $X_2 = u$ | $f(a, u)$ | $f(b, u)$ | $f(a, u) + f(b, u)$ |
| $X_2 = v$ | $f(a, v)$ | $f(b, v)$ | $f(a, v) + f(b, v)$ |
| $f_{X_1}(x_1)$ | $f(a, u) + f(a, v)$ | $f(b, u) + f(b, v)$ | **1** |
