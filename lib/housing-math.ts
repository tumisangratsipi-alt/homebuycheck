import {
  BACK_END_DTI,
  FRONT_END_DTI,
  INSURANCE_RATE,
  PMI_RATE,
  REFERENCE_RATE,
  REFERENCE_TERM_YEARS,
} from "@/lib/site-constants";

export interface MonthlyHousing {
  principalInterest: number;
  tax: number;
  insurance: number;
  pmi: number;
  total: number;
  loanAmount: number;
  downPayment: number;
  homePrice: number;
}

function monthlyPI(principal: number, annualRate: number, years: number): number {
  if (principal <= 0) return 0;
  const r = annualRate / 100 / 12;
  const n = years * 12;
  if (r === 0) return principal / n;
  return (principal * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
}

export function monthlyHousingForHomePrice(opts: {
  homePrice: number;
  downPaymentPct: number;
  annualRate?: number;
  propertyTaxRate: number;
  termYears?: number;
}): MonthlyHousing {
  const annualRate = opts.annualRate ?? REFERENCE_RATE;
  const termYears = opts.termYears ?? REFERENCE_TERM_YEARS;
  const downPayment = Math.round(opts.homePrice * opts.downPaymentPct);
  const loanAmount = Math.max(0, opts.homePrice - downPayment);
  const principalInterest = monthlyPI(loanAmount, annualRate, termYears);
  const tax = (opts.homePrice * opts.propertyTaxRate) / 12;
  const insurance = (opts.homePrice * INSURANCE_RATE) / 12;
  const pmi =
    opts.downPaymentPct < 0.2 ? (loanAmount * PMI_RATE) / 12 : 0;
  return {
    principalInterest: Math.round(principalInterest),
    tax: Math.round(tax),
    insurance: Math.round(insurance),
    pmi: Math.round(pmi),
    total: Math.round(principalInterest + tax + insurance + pmi),
    loanAmount,
    downPayment,
    homePrice: opts.homePrice,
  };
}

export function monthlyHousingForMortgage(opts: {
  loanAmount: number;
  downPaymentPct: number;
  annualRate?: number;
  propertyTaxRate: number;
  termYears?: number;
}): MonthlyHousing {
  const homePrice = Math.round(opts.loanAmount / (1 - opts.downPaymentPct));
  return monthlyHousingForHomePrice({
    homePrice,
    downPaymentPct: opts.downPaymentPct,
    annualRate: opts.annualRate,
    propertyTaxRate: opts.propertyTaxRate,
    termYears: opts.termYears,
  });
}

export function incomeRequiredForPayment(
  monthlyPayment: number,
  monthlyDebts = 0
): { frontEnd: number; backEnd: number; binding: number } {
  const frontEnd = Math.round((monthlyPayment / FRONT_END_DTI) * 12);
  const backEnd = Math.round(
    ((monthlyPayment + monthlyDebts) / BACK_END_DTI) * 12
  );
  return {
    frontEnd,
    backEnd,
    binding: Math.max(frontEnd, backEnd),
  };
}

export function dtiLimits(grossAnnualIncome: number): {
  monthlyGross: number;
  maxHousing: number;
  maxTotalDebt: number;
} {
  const monthlyGross = grossAnnualIncome / 12;
  return {
    monthlyGross,
    maxHousing: monthlyGross * FRONT_END_DTI,
    maxTotalDebt: monthlyGross * BACK_END_DTI,
  };
}
