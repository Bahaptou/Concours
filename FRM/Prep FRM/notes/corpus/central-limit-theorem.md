---
type: theoreme
titre: Central Limit Theorem
readings: [14]
---
Take n **independent** observations of a [[random-variable]] X, all with the same distribution, with a finite [[expected-value]] $E(X)$ and a finite [[variance]] $\sigma^2$.

As n gets large, the distribution of their average $\bar{X}$ approaches a [[normal-distribution]], **whatever the distribution of X** :

$$\bar{X} \approx N\left(E(X), \frac{\sigma^2}{n}\right)$$

In practice, $n \geq 30$ is usually considered large enough.
