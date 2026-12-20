## Day 1 — 2026-12-18

**Hours worked:** 0
**Shipped today:** None. I didn't manage to fit in a work session that day.
**Learned:** —
**Stuck on:** —
**Tomorrow:** —

## Day 2 — 2026-12-19

**Hours worked:** 0.1
**Shipped today:** A function to calculate monthly input and output costs, plus five tests. Used Codex to help write both.
**Learned:** In the test example a request costs $0.0036. Rounding that to cents before multiplying by 10,000 would turn a $36 bill into $0.
**Stuck on:** The tests use sample prices. I still need to check the actual rates for each model.
**Tomorrow:** Get one real model working in a form and check the result by hand.

## Day 3 — 2026-12-20

**Hours worked:** 6
**Shipped today:** A form for multiple workloads, provider prices and a monthly cost breakdown. The form remembers changes on reload. Added batch pricing, a switch for the 20% commitment and a test for how the two discounts combine.
**Learned:** Half of a $240 workload at half price saves $60. That leaves $180, so the commitment saves another $36. Taking 20% off the original bill would overstate savings by $12 a month.
**Stuck on:** DeepSeek lists two models. The older Flash names point to the same one, so the dropdown only shows two. A repeated prefix alone also doesn't tell me how often the cache will hit.
**Tomorrow:** Work out when caching is worth it, compare models by task and connect the plain-English form.
