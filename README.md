# Dividend Cashflow

Compare taking dividends in cash with buying fractional shares at each payment.
This dependency-free ES module runs in a browser or Node. It needs no account,
quotes, network access or portfolio data. An educational illustration only.

Download the [v1.1.0 source](https://github.com/TheFutureEdge/dividend-cashflow/releases/tag/v1.1.0)
or install from a checkout with `npm install ./dividend-cashflow`. From the source directory,
run `npm test` or `python3 -m http.server 8000 --bind 127.0.0.1` and open
[the local demo](http://127.0.0.1:8000/demo.html). The
[iPulse AI calculator](https://ipulseai.com/tools/dividend-calculator) uses this model.

```js
import { projectDividends } from './index.js';
const input = { shares: 100, price: 50, annualDividend: 2, paymentsPerYear: 4,
  years: 1, taxPct: 0, fee: 0, priceGrowthPct: 0, dividendGrowthPct: 0, reinvestPct: 100 };
const payments = projectDividends(input);
console.log(payments.at(-1).shares); // approximately 104.060401
```

The first quarter pays 100 × $0.50 = $50, buying one share at $50.
Quarter two pays $50.50. After four quarters the position is worth $5,203.02.
At 0% reinvestment the position stays at $5,000 and cash reaches $200.

### Conventions

Use one currency, numeric inputs and percentages in points (15 means 15%).
Shares may be fractional. Payments occur at the end of equal periods, 1, 2,
4 or 12 per year for 1–50 whole years. The first annual dividend per share is
split equally. It changes once per subsequent year by dividendGrowthPct.
Price compounds each period at the equivalent rate for priceGrowthPct.
The opening shares earn the dividend. Withholding applies before reinvestment.
A fixed fee is deducted from the reinvestment budget only when the budget exceeds
it. Otherwise the entire net payment becomes cash. Cash earns no interest.
New shares earn dividends from the next payment. There is no automatic
ex-dividend price adjustment, trading spread, FX, tax credit or sale.

Each returned row gives one payment, cumulative cash, shares and total value
(shares at payment price plus accumulated cash). See [types](index.d.ts).
Calculations use JavaScript numbers without intermediate rounding.
Round only for display. Invalid, missing or extreme inputs raise RangeError.
A real dividend can be cut or suspended. This is neither a forecast nor a tax model.

### Reproduction

Save the input and the software version with results. Use `projectDividends(input)`
to reproduce the full schedule. Include a synthetic failing case and a test with
any proposed change. See [maintenance and security](SECURITY.md). MIT licensed.

## Estimate a monthly income goal

Call `dividendIncomeGoal(scenario, 100)` for a monthly average of $100.
At $2 per share annually with 25% withheld, that takes 800 shares.
With 100 shares already held and a $50 price, the gap is 700 shares
or $35,000 before transaction costs. This assumes fractional shares and
a constant dividend paid entirely in cash. Actual payment dates can vary.
A null share requirement indicates an unreachable or out-of-range goal.
