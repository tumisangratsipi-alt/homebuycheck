// 2026 federal income tax and FICA estimate for a single W-2 filer.
// Sources:
//   IRS, tax year 2026 inflation adjustments (Rev. Proc. 2025-32):
//     standard deduction $16,100 single; brackets 10/12/22/24/32/35/37.
//   SSA, 2026 COLA fact sheet: employee FICA 7.65%, OASDI wage base $184,500,
//     additional Medicare 0.9% on wages over $200,000.
// Salary pages already assume Texas, which has no state income tax.

const STANDARD_DEDUCTION_SINGLE_2026 = 16_100;
const SS_WAGE_BASE_2026 = 184_500;
const SS_RATE = 0.062;
const MEDICARE_RATE = 0.0145;
const ADDITIONAL_MEDICARE_RATE = 0.009;
const ADDITIONAL_MEDICARE_THRESHOLD = 200_000;

const BRACKETS_SINGLE_2026: Array<{ upTo: number; rate: number }> = [
  { upTo: 12_400, rate: 0.1 },
  { upTo: 50_400, rate: 0.12 },
  { upTo: 105_700, rate: 0.22 },
  { upTo: 201_775, rate: 0.24 },
  { upTo: 256_225, rate: 0.32 },
  { upTo: 640_600, rate: 0.35 },
  { upTo: Number.POSITIVE_INFINITY, rate: 0.37 },
];

export function federalIncomeTaxSingle2026(grossAnnual: number): number {
  const taxable = Math.max(0, grossAnnual - STANDARD_DEDUCTION_SINGLE_2026);
  let remaining = taxable;
  let lower = 0;
  let tax = 0;
  for (const bracket of BRACKETS_SINGLE_2026) {
    const width = bracket.upTo - lower;
    const slice = Math.min(remaining, width);
    if (slice <= 0) break;
    tax += slice * bracket.rate;
    remaining -= slice;
    lower = bracket.upTo;
  }
  return tax;
}

export function ficaTax2026(grossAnnual: number): number {
  const socialSecurity = Math.min(grossAnnual, SS_WAGE_BASE_2026) * SS_RATE;
  const medicare = grossAnnual * MEDICARE_RATE;
  const additional =
    Math.max(0, grossAnnual - ADDITIONAL_MEDICARE_THRESHOLD) *
    ADDITIONAL_MEDICARE_RATE;
  return socialSecurity + medicare + additional;
}

export function estimateMonthlyTakeHomeTexasSingle(grossAnnual: number): {
  annualTakeHome: number;
  monthlyTakeHome: number;
  federalTax: number;
  fica: number;
} {
  const federalTax = federalIncomeTaxSingle2026(grossAnnual);
  const fica = ficaTax2026(grossAnnual);
  const annualTakeHome = Math.max(0, grossAnnual - federalTax - fica);
  return {
    annualTakeHome: Math.round(annualTakeHome),
    monthlyTakeHome: Math.round(annualTakeHome / 12),
    federalTax: Math.round(federalTax),
    fica: Math.round(fica),
  };
}
