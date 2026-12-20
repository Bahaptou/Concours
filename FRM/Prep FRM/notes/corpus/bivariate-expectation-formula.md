---
type: formule
titre: Expectation of a Bivariate Function
readings: [15]
---
The [[expected-value]] of a function $g(X_1, X_2)$ of a discrete [[bivariate-random-variable]] : the **probability-weighted average** of its outcomes, with the weights given by the [[bivariate-pmf-formula|bivariate PMF]]. g may depend on only one of the components.

$$E[g(X_1, X_2)] = \sum_{x_1 \in R(X_1)} \sum_{x_2 \in R(X_2)} g(x_1, x_2) \, f_{X_1, X_2}(x_1, x_2)$$
