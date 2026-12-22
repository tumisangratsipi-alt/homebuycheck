import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Calculator from "@/app/Calculator";
import { SiteFooter, SiteHeader } from "@/app/components/SiteChrome";
import {
  calculateAffordability,
  formatCurrency,
  STATE_PROPERTY_TAX_RATES,
} from "@/lib/affordability-data";
import { dtiLimits } from "@/lib/housing-math";
import {
  CALCMONEY_HOME_AFFORDABILITY,
  NETPAYTOOL_URL,
  REFERENCE_RATE,
  REFERENCE_RATE_DATE,
  REFERENCE_RATE_LABEL,
  SALARY_AMOUNTS,
} from "@/lib/site-constants";
import { estimateMonthlyTakeHomeTexasSingle } from "@/lib/take-home";

export const dynamic = "force-static";
export const dynamicParams = false;

function parseIncomeSlug(slug: string): number | null {
  const n = parseInt(slug, 10);
  if (Number.isNaN(n) || !(SALARY_AMOUNTS as readonly number[]).includes(n)) {
    return null;
  }
  return n;
}

function scenario(income: number, downPct: number) {
  return calculateAffordability({
    grossAnnualIncome: income,
    monthlyDebts: 0,
    downPayment: Math.round(income * downPct),
    interestRate: REFERENCE_RATE,
    loanTermYears: 30,
    stateCode: "TX",
  });
}

export function generateStaticParams() {
  return SALARY_AMOUNTS.map((income) => ({ income: String(income) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ income: string }>;
}): Promise<Metadata> {
  const { income: slug } = await params;
  const income = parseIncomeSlug(slug);
  if (!income) return {};

  const ten = scenario(income, 0.1);
  const gross = formatCurrency(income);
  const title = `How Much House Can I Afford on a ${gross} Salary?`;
  const description = `On a ${gross} salary, a 10% down payment at ${REFERENCE_RATE_LABEL} supports about ${formatCurrency(ten.maxHomePrice)}. See monthly PITI, 28/36 DTI, and a second down payment case.`;

  return {
    title,
    description: description.slice(0, 155),
    alternates: { canonical: `https://homebuycheck.com/salary/${slug}` },
    openGraph: {
      title,
      description,
      url: `https://homebuycheck.com/salary/${slug}`,
    },
  };
}

export default async function SalaryAffordabilityPage({
  params,
}: {
  params: Promise<{ income: string }>;
}) {
  const { income: slug } = await params;
  const income = parseIncomeSlug(slug);
  if (!income) notFound();

  const gross = formatCurrency(income);
  const dti = dtiLimits(income);
  const ten = scenario(income, 0.1);
  const twenty = scenario(income, 0.2);
  const takeHome = estimateMonthlyTakeHomeTexasSingle(income);
  const monthlyGross = Math.round(income / 12);

  const idx = SALARY_AMOUNTS.indexOf(income as (typeof SALARY_AMOUNTS)[number]);
  const siblings = SALARY_AMOUNTS.filter((_, i) => Math.abs(i - idx) === 1 || Math.abs(i - idx) === 2);

  const intro = `On a ${gross} salary, gross pay is ${formatCurrency(monthlyGross)} a month. The 28% housing limit is ${formatCurrency(dti.maxHousing)} a month and the 36% total-debt limit is ${formatCurrency(dti.maxTotalDebt)} a month. Using the Texas effective property tax rate of ${(STATE_PROPERTY_TAX_RATES.TX * 100).toFixed(2)}%, a ${REFERENCE_RATE_LABEL} 30-year rate dated ${REFERENCE_RATE_DATE}, and no other debts, 10% down supports a home near ${formatCurrency(ten.maxHomePrice)} with a monthly PITI of ${formatCurrency(ten.monthlyPayment)}. The same income with 20% down supports about ${formatCurrency(twenty.maxHomePrice)} and drops PMI. Estimated monthly take-home for a single Texas filer is ${formatCurrency(takeHome.monthlyTakeHome)} after 2026 federal tax and FICA.`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `How much house can I afford on a ${gross} salary`,
    description: intro,
    url: `https://homebuycheck.com/salary/${slug}`,
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "homebuycheck.com", item: "https://homebuycheck.com" },
      { "@type": "ListItem", position: 2, name: `${gross} salary`, item: `https://homebuycheck.com/salary/${slug}` },
    ],
  };

  const faqItems = [
    {
      q: `How much house can I afford on a ${gross} salary?`,
      a: `With 10% down, no other debts, Texas property tax, and a ${REFERENCE_RATE_LABEL} rate dated ${REFERENCE_RATE_DATE}, the 28/36 rule supports about ${formatCurrency(ten.maxHomePrice)}. With 20% down the same income supports about ${formatCurrency(twenty.maxHomePrice)}.`,
    },
    {
      q: `What monthly payment fits a ${gross} salary?`,
      a: `The 28% front-end limit is ${formatCurrency(dti.maxHousing)} a month. The 10% down case on this page produces a PITI of ${formatCurrency(ten.monthlyPayment)}. The 20% down case produces ${formatCurrency(twenty.monthlyPayment)}.`,
    },
    {
      q: `How much is ${gross} a year per month after tax?`,
      a: `${gross} a year is ${formatCurrency(monthlyGross)} a month before tax. For a single filer in Texas, estimated 2026 take-home is ${formatCurrency(takeHome.monthlyTakeHome)} a month after federal income tax and FICA. Use netpaytool.com for other states and filing statuses.`,
    },
  ];

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <SiteHeader />
      <main className="max-w-2xl mx-auto px-4 py-10 flex-1">
        <nav className="text-xs mb-6" style={{ color: "var(--text-muted)" }}>
          <Link href="/" style={{ color: "var(--amber-500)", textDecoration: "none" }}>homebuycheck.com</Link>
          {" / "}
          <span>{gross} salary</span>
        </nav>

        <h1 className="font-semibold mb-3 leading-tight" style={{ fontSize: "clamp(22px, 5vw, 36px)" }}>
          How much house can I afford on {gross}?
          <span className="block text-gradient-1">About {formatCurrency(ten.maxHomePrice)} at 10% down</span>
        </h1>
        <p className="text-base leading-relaxed mb-8" style={{ color: "var(--text-muted)" }}>
          {intro}
        </p>

        <section className="mb-10">
          <h2 className="text-lg font-bold mb-4">Run your exact numbers</h2>
          <Calculator defaultIncome={income} />
        </section>

        <div className="gradient-border-result rounded-xl p-6 mb-8">
          <p className="terminal-label mb-4">
            {gross} salary at {REFERENCE_RATE_LABEL} on {REFERENCE_RATE_DATE}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { label: "Max home price, 10% down", value: formatCurrency(ten.maxHomePrice) },
              { label: "Monthly PITI, 10% down", value: `${formatCurrency(ten.monthlyPayment)}/mo` },
              { label: "Max home price, 20% down", value: formatCurrency(twenty.maxHomePrice) },
              { label: "Monthly PITI, 20% down", value: `${formatCurrency(twenty.monthlyPayment)}/mo` },
              { label: "28% housing limit", value: `${formatCurrency(dti.maxHousing)}/mo` },
              { label: "36% total debt limit", value: `${formatCurrency(dti.maxTotalDebt)}/mo` },
            ].map((row) => (
              <div
                key={row.label}
                className="flex justify-between items-center px-4 py-3 rounded-lg"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-subtle)" }}
              >
                <span className="terminal-label text-xs">{row.label}</span>
                <span className="tabular-gold font-mono font-bold text-sm">{row.value}</span>
              </div>
            ))}
          </div>
          <p className="text-sm mt-4 leading-relaxed" style={{ color: "var(--text-muted)" }}>
            {gross} a year is {formatCurrency(monthlyGross)} a month before tax. Estimated monthly take-home for a single Texas filer is {formatCurrency(takeHome.monthlyTakeHome)}. Check your after-tax take-home pay first at{" "}
            <a href={NETPAYTOOL_URL} target="_blank" rel="noopener noreferrer" style={{ color: "var(--amber-500)", textDecoration: "none" }}>
              netpaytool.com
            </a>
            .
          </p>
        </div>

        <section className="mb-10">
          <h2 className="text-lg font-bold mb-4">Two down payment cases</h2>
          <div className="overflow-x-auto rounded-xl" style={{ border: "1px solid var(--border-subtle)" }}>
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: "rgba(255,255,255,0.04)", borderBottom: "1px solid var(--border-subtle)" }}>
                  <th className="text-left px-4 py-3 terminal-label">Case</th>
                  <th className="text-right px-4 py-3 terminal-label">Down payment</th>
                  <th className="text-right px-4 py-3 terminal-label">Max price</th>
                  <th className="text-right px-4 py-3 terminal-label">Monthly PITI</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { label: "10% down", down: Math.round(income * 0.1), result: ten },
                  { label: "20% down, no PMI", down: Math.round(income * 0.2), result: twenty },
                ].map((row, i) => (
                  <tr key={row.label} style={{ borderBottom: i === 0 ? "1px solid var(--border-subtle)" : "none" }}>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--text-secondary)" }}>{row.label}</td>
                    <td className="px-4 py-3 text-right font-mono text-xs">{formatCurrency(row.down)}</td>
                    <td className="px-4 py-3 text-right tabular-gold font-mono font-bold text-sm">{formatCurrency(row.result.maxHomePrice)}</td>
                    <td className="px-4 py-3 text-right font-mono text-sm">{formatCurrency(row.result.monthlyPayment)}/mo</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>
            Rate {REFERENCE_RATE_LABEL} from Freddie Mac PMMS on {REFERENCE_RATE_DATE}. Property tax {(STATE_PROPERTY_TAX_RATES.TX * 100).toFixed(2)}% Texas effective rate, Tax Foundation 2026. Insurance 0.5% of price. PMI 0.5% of the loan when down payment is under 20%. No other monthly debts.
          </p>
        </section>

        <section className="mb-12">
          <h2 className="text-xl font-bold mb-6">Frequently asked questions</h2>
          <div className="space-y-4">
            {faqItems.map((item) => (
              <div key={item.q} className="aura-panel p-5">
                <h3 className="font-semibold mb-2" style={{ fontSize: 15 }}>{item.q}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-lg font-bold mb-4">Nearby salary pages</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {siblings.map((tier) => (
              <a
                key={tier}
                href={`/salary/${tier}`}
                className="rounded-lg p-3"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-subtle)", textDecoration: "none" }}
              >
                <p className="text-xs font-bold" style={{ color: "var(--text-secondary)" }}>{formatCurrency(tier)} salary</p>
              </a>
            ))}
            <a
              href="/methodology"
              className="rounded-lg p-3"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-subtle)", textDecoration: "none" }}
            >
              <p className="text-xs font-bold" style={{ color: "var(--text-secondary)" }}>Methodology</p>
            </a>
            <a
              href={CALCMONEY_HOME_AFFORDABILITY}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg p-3"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-subtle)", textDecoration: "none" }}
            >
              <p className="text-xs font-bold" style={{ color: "var(--text-secondary)" }}>CalcMoney affordability hub</p>
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
