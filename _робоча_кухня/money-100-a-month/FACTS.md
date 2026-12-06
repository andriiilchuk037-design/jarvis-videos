# FACTS — every number on screen and in the narration

All figures are **arithmetic from a stated assumption**, not published statistics and not a forecast.

## Assumption (shown on screen in the source line and the slab inlay)
- Deposit: **$100 at the end of every month** for **40 years** (480 deposits).
- Return: **7% a year, compounded monthly** (0.07 / 12 per month), constant. 7% is an illustrative round rate; real returns vary year to year and can be negative.

## Formula
Future value of an ordinary annuity: FV = P × ((1 + r)^n − 1) / r, with P = 100, r = 0.07/12, n = months.
Anyone can reproduce it with the U.S. SEC's compound interest calculator (investor.gov → Financial Tools → Compound Interest Calculator: initial $0, monthly $100, 7%, compounded monthly).

Computed in Python (loop: balance = balance × (1 + r) + 100 each month):

| Years | Months | Balance | Deposited | Earned | Coins (1 = $1,000, rounded) | copper / gold |
|---|---|---|---|---|---|---|
| 10 | 120 | $17,308 | $12,000 | $5,308 | 17 | 12 / 5 |
| 20 | 240 | $52,093 | $24,000 | $28,093 | 52 | 24 / 28 |
| 30 | 360 | $121,997 | $36,000 | $85,997 | 122 | 36 / 86 |
| 40 | 480 | $262,481 | $48,000 | $214,481 | 262 | 48 / 214 |

- "Year 19: it earns more than you add": the first year-end where total earnings exceed total deposits is **year 19** (balance $47,425 = deposits $22,800 + earnings $24,625; at year 18: $43,072 = $21,600 + $21,472, earnings still below).
- Narration rounds: "seventeen thousand", "fifty-two thousand", "a hundred and twenty-two thousand", "two hundred and sixty-two thousand"; the readings show exact values.
- Rounding to whole coins changes no comparison (all gaps are many coins).

## Disclaimer
On the end card: "Education only — not financial advice". No product, fund or provider is named.
