import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Calculator from "@/app/Calculator";
import { SiteFooter, SiteHeader } from "@/app/components/SiteChrome";
import { formatCurrency } from "@/lib/affordability-data";
import { CITY_DATA, CITY_SLUGS, calcRequiredIncome } from "@/lib/city-data";
import { monthlyHousingForHomePrice } from "@/lib/housing-math";
import { CITY_MONTHLY_RENT, RENT_AS_OF, RENT_SOURCE } from "@/lib/rent-data";
import {
  CALCMONEY_HOME_AFFORDABILITY,
  CALCMONEY_RENT_VS_BUY,
  EVIDENCED_CITY_SLUGS,
  NETPAYTOOL_URL,
  PAGE_ONE_CITY_META,
  REFERENCE_RATE,
  REFERENCE_RATE_DATE,
  REFERENCE_RATE_LABEL,
  RENT_VS_BUY_CITY_SLUGS,
} from "@/lib/site-constants";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return CITY_SLUGS.map((city) => ({ city }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city: slug } = await params;
  const city = CITY_DATA[slug];
  if (!city) return {};

  const override = PAGE_ONE_CITY_META[slug];
  const requiredIncome = calcRequiredIncome(city);
  const title =
    override?.title ??
    `${city.name} Home Affordability Calculator (2026 Income & PITI)`;
  const description =
    override?.description ??
    `Median home price in ${city.name} is ${formatCurrency(city.medianHomePrice)}. At ${REFERENCE_RATE_LABEL} you need about ${formatCurrency(requiredIncome)} a year. See tax, PITI, and rent vs buy.`;

  return {
    title,
    description: description.slice(0, 155),
    alternates: { canonical: `https://homebuycheck.com/city/${slug}` },
    openGraph: {
      title,
      description,
      url: `https://homebuycheck.com/city/${slug}`,
    },
  };
}

function siblingSlugs(slug: string): string[] {
  const evidenced = EVIDENCED_CITY_SLUGS.filter((s) => s !== slug);
  const sameState = CITY_SLUGS.filter(
    (s) => s !== slug && CITY_DATA[s].stateCode === CITY_DATA[slug].stateCode
  );
  const pool = [...sameState, ...evidenced];
  return [...new Set(pool)].slice(0, 4);
}

export default async function CityAffordabilityPage({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city: slug } = await params;
  const city = CITY_DATA[slug];
  if (!city) notFound();

  const requiredIncome = calcRequiredIncome(city);
  const twenty = monthlyHousingForHomePrice({
    homePrice: city.medianHomePrice,
    downPaymentPct: 0.2,
    annualRate: REFERENCE_RATE,
    propertyTaxRate: city.propertyTaxRate,
  });
  const ten = monthlyHousingForHomePrice({
    homePrice: city.medianHomePrice,
    downPaymentPct: 0.1,
    annualRate: REFERENCE_RATE,
    propertyTaxRate: city.propertyTaxRate,
  });
  const rent = CITY_MONTHLY_RENT[slug];
  const showRentVsBuy = (RENT_VS_BUY_CITY_SLUGS as readonly string[]).includes(slug);
  const evidenced = (EVIDENCED_CITY_SLUGS as readonly string[]).includes(slug);
  const rentGap = rent ? twenty.total - rent : null;
  const siblings = siblingSlugs(slug);

  const intro = rent
    ? `The Zillow median home price in ${city.name}, ${city.stateCode} is ${formatCurrency(city.medianHomePrice)}. At ${REFERENCE_RATE_LABEL} on ${REFERENCE_RATE_DATE}, 20% down, local property tax of ${(city.propertyTaxRate * 100).toFixed(2)}%, and 0.5% insurance, monthly PITI is ${formatCurrency(twenty.total)}. The 28% rule then needs about ${formatCurrency(calcRequiredIncome(city, REFERENCE_RATE, 0.2))} a year. Median household income here is ${formatCurrency(city.medianHouseholdIncome)}. Typical ${city.name} asking rent on the Zillow Observed Rent Index was ${formatCurrency(rent)} in ${RENT_AS_OF}. Buying the median home at 20% down costs ${formatCurrency(Math.abs(rentGap ?? 0))} a month ${ (rentGap ?? 0) >= 0 ? "more" : "less" } than that rent figure, before maintenance and common charges.`
    : `The Zillow median home price in ${city.name}, ${city.stateCode} is ${formatCurrency(city.medianHomePrice)}. At ${REFERENCE_RATE_LABEL} on ${REFERENCE_RATE_DATE}, 20% down, property tax of ${(city.propertyTaxRate * 100).toFixed(2)}%, and 0.5% insurance, buyers need about ${formatCurrency(requiredIncome)} a year under the 28% rule. Median household income is ${formatCurrency(city.medianHouseholdIncome)}. A city-level Zillow rent figure is not in the November 2026 file for this place, so this page compares buying costs only.`;

  const pageTitle =
    PAGE_ONE_CITY_META[slug]?.title ??
    `${city.name} home affordability in 2026`;

  const faqItems = [
    {
      q: `What income do you need to buy a house in ${city.name}?`,
      a: `About ${formatCurrency(requiredIncome)} a year to buy the ${formatCurrency(city.medianHomePrice)} median home at ${REFERENCE_RATE_LABEL} with 20% down, using ${city.name} property tax of ${(city.propertyTaxRate * 100).toFixed(2)}% and 0.5% insurance.`,
    },
    {
      q: `What is the monthly payment on a median home in ${city.name}?`,
      a: `At 20% down and ${REFERENCE_RATE_LABEL}, monthly PITI is ${formatCurrency(twenty.total)}. At 10% down it is ${formatCurrency(ten.total)}, including PMI.`,
    },
    {
      q: `Is it cheaper to rent or buy in ${city.name}?`,
      a: rent
        ? `Zillow typical rent in ${city.name} was ${formatCurrency(rent)} in ${RENT_AS_OF}. Median-home PITI at 20% down is ${formatCurrency(twenty.total)}. Rent is not a full ownership cost, and buying also needs a down payment, maintenance, and any HOA or common charges.`
        : `This page does not have a city-level Zillow rent figure for ${city.name}. Compare the PITI figures here with a current local rent quote.`,
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: pageTitle,
    description: intro,
    url: `https://homebuycheck.com/city/${slug}`,
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "homebuycheck.com", item: "https://homebuycheck.com" },
      { "@type": "ListItem", position: 2, name: city.name, item: `https://homebuycheck.com/city/${slug}` },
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
          <span>{city.name}</span>
        </nav>

        <h1 className="font-semibold mb-3 leading-tight" style={{ fontSize: "clamp(22px, 5vw, 36px)" }}>
          Can I afford a home in {city.name}?
          <span className="block text-gradient-1">
            Median price {formatCurrency(city.medianHomePrice)}
          </span>
        </h1>
        <p className="text-base leading-relaxed mb-8" style={{ color: "var(--text-muted)" }}>
          {intro}
        </p>

        <section className="mb-10">
          <h2 className="text-lg font-bold mb-4">Run your exact numbers for {city.name}</h2>
          <Calculator
            defaultIncome={city.medianHouseholdIncome}
            showRentVsBuy={showRentVsBuy}
          />
        </section>

        <div className="gradient-border-result rounded-xl p-6 mb-8">
          <p className="terminal-label mb-4">{city.name}, {city.stateCode}: sourced snapshot</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { label: "Median home price", value: formatCurrency(city.medianHomePrice) },
              { label: "Required income, 20% down", value: `${formatCurrency(requiredIncome)}/yr` },
              { label: "Monthly PITI, 20% down", value: `${formatCurrency(twenty.total)}/mo` },
              { label: "Property tax rate", value: `${(city.propertyTaxRate * 100).toFixed(2)}%` },
              { label: "Median household income", value: formatCurrency(city.medianHouseholdIncome) },
              { label: rent ? `Typical rent, ${RENT_AS_OF}` : "Typical rent", value: rent ? `${formatCurrency(rent)}/mo` : "Not in city file" },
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
          <p className="text-xs mt-3" style={{ color: "var(--text-muted)" }}>
            Home price: Zillow ZHVI, July 2026, already stored in this repo. Income: HUD FY2026 Section 8 limits. Tax: Tax Foundation 2026 state effective rate, a disclosed stand-in for the city rate. Insurance assumption: 0.5% of price. Rate: Freddie Mac PMMS {REFERENCE_RATE_LABEL} on {REFERENCE_RATE_DATE}.
            {rent ? ` Rent: ${RENT_SOURCE}, ${RENT_AS_OF}.` : ""}
          </p>
        </div>

        {(evidenced || rent) && rent && (
          <section
            className="mb-10 p-5 rounded-xl"
            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-subtle)" }}
          >
            <h2 className="text-lg font-bold mb-3">Rent versus buy in {city.name}</h2>
            <p className="text-sm leading-relaxed mb-3" style={{ color: "var(--text-secondary)" }}>
              Typical asking rent was {formatCurrency(rent)} a month in {RENT_AS_OF}. Buying the median home with 20% down at {REFERENCE_RATE_LABEL} produces PITI of {formatCurrency(twenty.total)} a month. The cash difference is {formatCurrency(Math.abs(rentGap ?? 0))} a month, before maintenance, vacancy, and HOA or common charges. A 20% down payment on the median home is {formatCurrency(twenty.downPayment)}.
            </p>
            {showRentVsBuy && (
              <a
                href={CALCMONEY_RENT_VS_BUY}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "var(--amber-500)", textDecoration: "none" }}
              >
                Open the CalcMoney rent vs buy calculator
              </a>
            )}
          </section>
        )}

        <p className="text-sm mb-10 leading-relaxed" style={{ color: "var(--text-muted)" }}>
          Check your after-tax take-home pay first at{" "}
          <a href={NETPAYTOOL_URL} target="_blank" rel="noopener noreferrer" style={{ color: "var(--amber-500)", textDecoration: "none" }}>
            netpaytool.com
          </a>
          . Then compare the payment with the 28/36 limits on this page.
        </p>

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
          <h2 className="text-lg font-bold mb-4">Nearby and related pages</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {siblings.map((citySlug) => (
              <a
                key={citySlug}
                href={`/city/${citySlug}`}
                className="rounded-lg p-3"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-subtle)", textDecoration: "none" }}
              >
                <p className="text-xs font-bold" style={{ color: "var(--text-secondary)" }}>
                  {CITY_DATA[citySlug].name}, {CITY_DATA[citySlug].stateCode}
                </p>
              </a>
            ))}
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
