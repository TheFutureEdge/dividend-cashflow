/** @param {import('./index.js').Scenario} s A single-currency illustration. */
export function projectDividends(s) {
  function number(key, min, max) {
    const value = s?.[key];
    if (!Number.isFinite(value) || value < min || value > max) {
      throw new RangeError(key + ' must be between ' + min + ' and ' + max);
    }
    return value;
  }

  const frequency = number('paymentsPerYear', 1, 12);
  const years = number('years', 1, 50);
  if (![1, 2, 4, 12].includes(frequency) || !Number.isInteger(years)) {
    throw new RangeError('Use 1, 2, 4 or 12 payments and a whole number of years');
  }
  let shares = number('shares', 0, 1e9);
  const price = number('price', 0.01, 1e6);
  const annualDividend = number('annualDividend', 0, 1e6);
  const payoutFactor = 1 + number('dividendGrowthPct', -100, 100) / 100;
  const priceFactor = 1 + number('priceGrowthPct', -99, 100) / 100;
  const withholding = number('taxPct', 0, 100) / 100;
  const reinvest = number('reinvestPct', 0, 100) / 100;
  const fee = number('fee', 0, 1e6);

  const payments = [];
  let cash = 0;
  for (let period = 1; period <= frequency * years; period++) {
    const year = Math.ceil(period / frequency);
    const openingShares = shares;
    const priceAtPayment = price * priceFactor ** (period / frequency);
    const perShare = annualDividend * payoutFactor ** (year - 1) / frequency;
    const gross = openingShares * perShare;
    const tax = gross * withholding;
    const net = gross - tax;
    const budget = net * reinvest;
    const feePaid = budget > fee ? fee : 0;
    const invested = budget > fee ? budget - fee : 0;
    const paidOut = budget > fee ? net - budget : net;
    cash += paidOut;
    shares += invested / priceAtPayment;
    const value = shares * priceAtPayment + cash;
    if (!Number.isFinite(value) || Math.max(value, shares, gross) > 1e13 || priceAtPayment < 0.000001) {
      throw new RangeError('Scenario exceeds numeric limits. Reduce the horizon or growth assumptions.');
    }
    payments.push({ period, year, month: period * 12 / frequency, openingShares, priceAtPayment,
      perShare, gross, tax, feePaid, invested, paidOut, shares, cash, value });
  }
  return payments;
}
