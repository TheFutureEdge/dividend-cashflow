export interface Scenario {
  shares: number;
  price: number;
  annualDividend: number;
  paymentsPerYear: 1 | 2 | 4 | 12;
  years: number;
  priceGrowthPct: number;
  dividendGrowthPct: number;
  taxPct: number;
  reinvestPct: number;
  fee: number;
}
export interface Payment {
  period: number;
  year: number;
  month: number;
  openingShares: number;
  priceAtPayment: number;
  perShare: number;
  gross: number;
  tax: number;
  feePaid: number;
  invested: number;
  paidOut: number;
  shares: number;
  cash: number;
  value: number;
}
export function projectDividends(input: Scenario): Payment[];

export function dividendIncomeGoal(scenario: Scenario, monthly: number): {
  annual: number; available: number; monthlyAverage: number; shortfall: number;
  shares: number | null; extra: number | null; capital: number | null;
};
