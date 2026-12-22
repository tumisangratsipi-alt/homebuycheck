import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Calculator from "@/app/Calculator";
import { SiteFooter, SiteHeader } from "@/app/components/SiteChrome";
import { formatCurrency, STATE_PROPERTY_TAX_RATES } from "@/lib/affordability-data";
import {
  incomeRequiredForPayment,
  monthlyHousingForHomePrice,
  monthlyHousingForMortgage,
} from "@/lib/housing-math";
import {
  CALCMONEY_HOME_AFFORDABILITY,
  MORTGAGE_INTENT_AMOUNTS,
  NETPAYTOOL_URL,
  PRICE_AMOUNTS,
  PRICE_PAGE_META,
  REFERENCE_RATE_DATE,
  REFERENCE_RATE_LABEL,
} from "@/lib/site-constants";

export const dynamic = "force-static";
export const dynamicParams = false;

function parsePriceSlug(slug: string): number | null {
  const n = parseInt(slug, 10);
  if (Number.isNaN(n) || !(PRICE_AMOUNTS as readonly number[]).includes(n)) {
    return null;
  }
  return n;
}

function isMortgageIntent(amount: number): boolean {
  return (MORTGAGE_INTENT_AMOUNTS as readonly number[]).includes(amount);
}

function casesFor(amount: number, taxRate: number) {
  const mortgage = isMortgageIntent(amount);
  return [0.1, 0.2].map((pct) => {
    const housing = mortgage
      ? monthlyHousingForMortgage({
          loanAmount: amount,
          downPaymentPct: pct,
          propertyTaxRate: taxRate,
        })
      : monthlyHousingForHomePrice({
          homePrice: amount,
          downPaymentPct: pct,
          propertyTaxRate: taxRate,
        });
    const income = incomeRequiredForPayment(housing.total);
    return { pct, housing, income };
  });
}

export function generateStaticParams() {
  return PRICE_AMOUNTS.map((price) => ({ price: String(price) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ price: string }>;
}): Promise<Metadata> {
  const { price: slug } = await params;
  const amount = parsePriceSlug(slug);
  if (!amount) return {};
  const meta = PRICE_PAGE_META[amount];
  return {
    title: meta.title,
    description: meta.description.slice(0, 155),
    alternates: { canonical: `https://homebuycheck.com/price/${slug}` },
    openGraph: {
      title: meta.title,
      description: meta.description,
      url: `https://homebuycheck.com/price/${slug}`,
    },
  };
}

export default async function PriceAffordabilityPage({
  params,
}: {
  params: Promise<{ price: string }>;
}) {
  const { price: slug } = await params;
  const amount = parsePriceSlug(slug);
  if (!amount) notFound();

  const meta = PRICE_PAGE_META[amount];
  const mortgage = isMortgageIntent(amount);
  const txCases = casesFor(amount, STATE_PROPERTY_TAX_RATES.TX);
  const nyCases =
    amount === 700000 || amount === 1200000
      ? casesFor(amount, STATE_PROPERTY_TAX_RATES.NY)
      : null;
  const ten = txCases[0];
  const twenty = txCases[1];
  const label = formatCurrency(amount);
  const siblings = PRICE_AMOUNTS.filter((n) => n !== amount).slice(0, 4);

  const intro = mortgage
    ? `A ${label} mortgage is the loan, not the house price. At ${REFERENCE_RATE_LABEL} on ${REFERENCE_RATE_DATE}, principal and interest on ${label} is ${formatCurrency(ten.housing.principalInterest)} a month before tax and insurance. With 10% down the implied home price is ${formatCurrency(ten.housing.homePrice)}, monthly PITI is ${formatCurrency(ten.housing.total)}, and the 28% rule needs about ${formatCurrency(ten.income.frontEnd)} a year. With 20% down the implied price is ${formatCurrency(twenty.housing.homePrice)}, PITI is ${formatCurrency(twenty.housing.total)}, and required income is about ${formatCurrency(twenty.income.frontEnd)}. These figures use the Texas effective property tax rate of ${(STATE_PROPERTY_TAX_RATES.TX * 100).toFixed(2)}% and 0.5% insurance.`
    : `A ${label} house at ${REFERENCE_RATE_LABEL} on ${REFERENCE_RATE_DATE} needs ${formatCurrency(ten.housing.downPayment)} down at 10% or ${formatCurrency(twenty.housing.downPayment)} at 20%. Monthly PITI is ${formatCurrency(ten.housing.total)} with 10% down, including PMI, and ${formatCurrency(twenty.housing.total)} with 20% down. The 28% housing rule then needs about ${formatCurrency(ten.income.frontEnd)} a year at 10% down and ${formatCurrency(twenty.income.frontEnd)} at 20% down. The 36% total-debt rule needs ${formatCurrency(ten.income.backEnd)} and ${formatCurrency(twenty.income.backEnd)}. Tax uses the Texas effective rate of ${(STATE_PROPERTY_TAX_RATES.TX * 100).toFixed(2)}%. Insurance is 0.5% of price. These figures assume no other monthly debts and a 30-year fixed loan.`;

  const faqItems = [
    {
      q: mortgage
        ? `What income do I need for a ${label} mortgage?`
        : `What income do I need for a ${label} house?`,
      a: `At 20% down, about ${formatCurrency(twenty.income.binding)} a year keeps the payment inside the 28/36 rule under the Texas tax case on this page. At 10% down the figure is about ${formatCurrency(ten.income.binding)}.`,
    },
    {
      q: `What is the monthly payment on ${label}?`,
      a: mortgage
        ? `Principal and interest on a ${label} loan at ${REFERENCE_RATE_LABEL} is ${formatCurrency(ten.housing.principalInterest)} a month. Full PITI depends on the home price implied by the down payment.`
        : `Monthly PITI on a ${label} house is ${formatCurrency(ten.housing.total)} with 10% down and ${formatCurrency(twenty.housing.total)} with 20% down at ${REFERENCE_RATE_LABEL}.`,
    },
    {
      q: `How much down payment does ${label} need?`,
      a: `This page shows 10% and 20% cases. Twenty percent removes PMI. Ten percent lowers cash to close and adds PMI at 0.5% of the loan.`,
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: meta.title,
    description: intro,
    url: `https://homebuycheck.com/price/${slug}`,
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "homebuycheck.com", item: "https://homebuycheck.com" },
      { "@type": "ListItem", position: 2, name: meta.title, item: `https://homebuycheck.com/price/${slug}` },
    ],
  };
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
          <span>{label}</span>
        </nav>

        <h1 className="font-semibold mb-3 leading-tight" style={{ fontSize: "clamp(22px, 5vw, 36px)" }}>
          {meta.title}
          <span className="block text-gradient-1">
            About {formatCurrency(twenty.income.binding)} a year at 20% down
          </span>
        </h1>
        <p className="text-base leading-relaxed mb-8" style={{ color: "var(--text-muted)" }}>
          {intro}
        </p>

        <section className="mb-10">
          <h2 className="text-lg font-bold mb-4">Run your exact numbers</h2>
          <Calculator defaultIncome={twenty.income.binding} />
        </section>

        <section className="mb-10">
          <h2 className="text-lg font-bold mb-4">Income, payment, and down payment</h2>
          <div className="overflow-x-auto rounded-xl" style={{ border: "1px solid var(--border-subtle)" }}>
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: "rgba(255,255,255,0.04)", borderBottom: "1px solid var(--border-subtle)" }}>
                  <th className="text-left px-4 py-3 terminal-label">Down payment</th>
                  <th className="text-right px-4 py-3 terminal-label">Cash down</th>
                  <th className="text-right px-4 py-3 terminal-label">Monthly PITI</th>
                  <th className="text-right px-4 py-3 terminal-label">Income needed</th>
                </tr>
              </thead>
              <tbody>
                {txCases.map((row, i) => (
                  <tr key={row.pct} style={{ borderBottom: i === 0 ? "1px solid var(--border-subtle)" : "none" }}>
                    <td className="px-4 py-3 text-xs">{Math.round(row.pct * 100)}% down</td>
                    <td className="px-4 py-3 text-right font-mono text-xs">{formatCurrency(row.housing.downPayment)}</td>
                    <td className="px-4 py-3 text-right font-mono text-sm">{formatCurrency(row.housing.total)}/mo</td>
                    <td className="px-4 py-3 text-right tabular-gold font-mono font-bold text-sm">{formatCurrency(row.income.binding)}/yr</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm mt-4 leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Check your after-tax take-home pay first at{" "}
            <a href={NETPAYTOOL_URL} target="_blank" rel="noopener noreferrer" style={{ color: "var(--amber-500)", textDecoration: "none" }}>
              netpaytool.com
            </a>
            . Rate {REFERENCE_RATE_LABEL} dated {REFERENCE_RATE_DATE}.
          </p>
        </section>

        {nyCases && (
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-4">New York City tax case</h2>
            <p className="text-sm mb-4 leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Queens buyers often compare a {label} house with New York City prices. This case keeps the same {REFERENCE_RATE_LABEL} rate and 0.5% insurance, and uses the New York State effective property tax rate of {(STATE_PROPERTY_TAX_RATES.NY * 100).toFixed(2)}%. Common charges are not included.
            </p>
            <div className="overflow-x-auto rounded-xl mb-4" style={{ border: "1px solid var(--border-subtle)" }}>
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ background: "rgba(255,255,255,0.04)", borderBottom: "1px solid var(--border-subtle)" }}>
                    <th className="text-left px-4 py-3 terminal-label">Down payment</th>
                    <th className="text-right px-4 py-3 terminal-label">Monthly PITI</th>
                    <th className="text-right px-4 py-3 terminal-label">Income needed</th>
                  </tr>
                </thead>
                <tbody>
                  {nyCases.map((row, i) => (
                    <tr key={row.pct} style={{ borderBottom: i === 0 ? "1px solid var(--border-subtle)" : "none" }}>
                      <td className="px-4 py-3 text-xs">{Math.round(row.pct * 100)}% down</td>
                      <td className="px-4 py-3 text-right font-mono text-sm">{formatCurrency(row.housing.total)}/mo</td>
                      <td className="px-4 py-3 text-right tabular-gold font-mono font-bold text-sm">{formatCurrency(row.income.binding)}/yr</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Link href="/city/new-york-city" style={{ color: "var(--amber-500)", textDecoration: "none" }}>
              New York City affordability and rent vs buy
            </Link>
          </section>
        )}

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
          <h2 className="text-lg font-bold mb-4">Related pages</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {siblings.map((n) => (
              <a key={n} href={`/price/${n}`} className="rounded-lg p-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-subtle)", textDecoration: "none" }}>
                <p className="text-xs font-bold" style={{ color: "var(--text-secondary)" }}>{PRICE_PAGE_META[n].title}</p>
              </a>
            ))}
            {(amount === 700000 || amount === 1200000) && (
              <Link href="/city/new-york-city" className="rounded-lg p-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-subtle)", textDecoration: "none" }}>
                <p className="text-xs font-bold" style={{ color: "var(--text-secondary)" }}>New York City</p>
              </Link>
            )}
            <a href="/methodology" className="rounded-lg p-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-subtle)", textDecoration: "none" }}>
              <p className="text-xs font-bold" style={{ color: "var(--text-secondary)" }}>Methodology</p>
            </a>
            <a href={CALCMONEY_HOME_AFFORDABILITY} target="_blank" rel="noopener noreferrer" className="rounded-lg p-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-subtle)", textDecoration: "none" }}>
              <p className="text-xs font-bold" style={{ color: "var(--text-secondary)" }}>CalcMoney affordability hub</p>
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
