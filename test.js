import { test } from 'node:test';
import assert from 'node:assert/strict';
import { projectDividends } from './index.js';

const base = Object.freeze({ shares: 100, price: 50, annualDividend: 2, paymentsPerYear: 4,
  years: 1, taxPct: 0, fee: 0, priceGrowthPct: 0, dividendGrowthPct: 0, reinvestPct: 100 });
const run = overrides => projectDividends({ ...base, ...overrides });
const near = (a,b) => assert.ok(Math.abs(a-b) < 1e-8, a + ' != ' + b);

test('fractional reinvestment begins earning next quarter', () => {
  const rows = run({});
  assert.deepEqual(rows.map(p => p.month), [3,6,9,12]);
  assert.equal(rows[0].shares, 101);
  assert.equal(rows[1].gross, 50.5);
  near(rows[3].shares, 104.060401);
  near(rows[3].value, 5203.02005);
  assert.equal(rows[3].cash, 0);
});
test('cash, growth, cuts and full suspension', () => {
  const p = run({ years: 2, reinvestPct: 0, dividendGrowthPct: -50, priceGrowthPct: 10 });
  assert.equal(p[3].cash, 200);
  assert.equal(p[4].gross, 25);
  near(p[7].value, 6350);
  assert.equal(run({dividendGrowthPct:-100,years:2})[4].gross, 0);
  near(run({dividendGrowthPct:10,years:2,reinvestPct:0})[4].gross,55);
});
test('withholding before allocation, fee charged only on actual purchase', () => {
  const p = run({ taxPct:20, reinvestPct:50, fee:1 })[0];
  assert.equal(p.tax,10);
  assert.equal(p.invested,19);
  assert.equal(p.paidOut,20);
  near(p.shares,100.38);
  for (const fee of [50,51]) {
    const row = run({ fee })[0];
    assert.equal(row.feePaid,0);
    assert.equal(row.cash,50);
  }
});
test('zero rates, no positions, full withholding and missing fields', () => {
  assert.equal(run({ annualDividend:0 })[3].value, 5000);
  assert.equal(run({ shares:0 })[3].value, 0);
  assert.equal(run({ taxPct:100 })[3].value, 5000);
  for (const key of Object.keys(base)) for (const value of [null,undefined,'',NaN,Infinity]) {
    assert.throws(() => run({[key]:value}), RangeError);
  }
  for (const x of [{years:1.2},{years:51},{price:0},{taxPct:101},{fee:-1},{paymentsPerYear:3},
    {priceGrowthPct:-100},{years:50,dividendGrowthPct:100}]) assert.throws(() => run(x),RangeError);
});
test('every distribution reconciles at each supported cadence', () => {
  for (const paymentsPerYear of [1,2,4,12]) {
    const rows = run({paymentsPerYear, years:10, fee:2.25, taxPct:17.5, reinvestPct:75, shares:9.5});
    assert.equal(rows.length, paymentsPerYear * 10);
    for (const p of rows) {
      near(p.gross, p.tax+p.feePaid+p.invested+p.paidOut);
      near(p.shares,p.openingShares+p.invested/p.priceAtPayment);
    }
  }
});

import { dividendIncomeGoal } from './index.js';
test('income goals reflect withholding, current holdings and cash-only payments', () => {
  const result = dividendIncomeGoal({...base,taxPct:25},100);
  assert.equal(result.annual,1200);
  assert.equal(result.available,150);
  assert.equal(result.shares,800);
  assert.equal(result.extra,700);
  assert.equal(result.capital,35000);
  assert.equal(result.shortfall,1050);
  assert.equal(dividendIncomeGoal(base,1).capital,0);
  assert.equal(dividendIncomeGoal({...base,annualDividend:0},1).shares,null);
  assert.equal(dividendIncomeGoal({...base,taxPct:100},0).extra,0);
  assert.throws(()=>dividendIncomeGoal(base,-1), RangeError);
});
