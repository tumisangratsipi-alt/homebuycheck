import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { calculateAffordability } from "../lib/affordability-data";
import { normalizeCapturePayload } from "../lib/email-capture";
import {
  incomeRequiredForPayment,
  monthlyHousingForHomePrice,
  monthlyHousingForMortgage,
} from "../lib/housing-math";
import { CITY_MONTHLY_RENT } from "../lib/rent-data";
import {
  EVIDENCED_CITY_SLUGS,
  PAGE_ONE_CITY_META,
  PRICE_AMOUNTS,
  PRICE_PAGE_META,
  SALARY_AMOUNTS,
} from "../lib/site-constants";
import { estimateMonthlyTakeHomeTexasSingle } from "../lib/take-home";

describe("salary pages", () => {
  it("covers the ten live salaries plus 90000", () => {
    assert.deepEqual(
      [...SALARY_AMOUNTS],
      [50000, 60000, 75000, 80000, 90000, 100000, 120000, 150000, 200000, 250000, 300000]
    );
  });

  it("produces unique max prices and PITI figures", () => {
    const rows = SALARY_AMOUNTS.map((income) => {
      const ten = calculateAffordability({
        grossAnnualIncome: income,
        monthlyDebts: 0,
        downPayment: Math.round(income * 0.1),
        interestRate: 7.15,
        loanTermYears: 30,
        stateCode: "TX",
      });
      const twenty = calculateAffordability({
        grossAnnualIncome: income,
        monthlyDebts: 0,
        downPayment: Math.round(income * 0.2),
        interestRate: 7.15,
        loanTermYears: 30,
        stateCode: "TX",
      });
      return `${income}:${ten.maxHomePrice}:${Math.round(ten.monthlyPayment)}:${twenty.maxHomePrice}:${Math.round(twenty.monthlyPayment)}`;
    });
    assert.equal(new Set(rows).size, rows.length);
  });

  it("estimates a lower monthly take-home than gross monthly pay", () => {
    for (const income of SALARY_AMOUNTS) {
      const takeHome = estimateMonthlyTakeHomeTexasSingle(income);
      assert.ok(takeHome.monthlyTakeHome < income / 12);
      assert.ok(takeHome.monthlyTakeHome > 0);
    }
  });
});

describe("price pages", () => {
  it("covers the six evidenced price URLs", () => {
    assert.deepEqual([...PRICE_AMOUNTS], [200000, 250000, 300000, 500000, 700000, 1200000]);
  });

  it("computes unique income, payment, and down payment figures", () => {
    const rows = PRICE_AMOUNTS.map((amount) => {
      const mortgage = amount === 200000 || amount === 250000;
      const housing = mortgage
        ? monthlyHousingForMortgage({
            loanAmount: amount,
            downPaymentPct: 0.2,
            propertyTaxRate: 0.014,
          })
        : monthlyHousingForHomePrice({
            homePrice: amount,
            downPaymentPct: 0.2,
            propertyTaxRate: 0.014,
          });
      const income = incomeRequiredForPayment(housing.total);
      return `${amount}:${housing.total}:${housing.downPayment}:${income.binding}`;
    });
    assert.equal(new Set(rows).size, rows.length);
  });

  it("keeps specified titles", () => {
    assert.equal(PRICE_PAGE_META[200000].title, "Income Needed for a $200,000 Mortgage");
    assert.equal(PRICE_PAGE_META[700000].title, "Income Needed to Afford a $700,000 House");
    assert.equal(PRICE_PAGE_META[1200000].title, "Income Needed to Afford a $1.2 Million House");
  });
});

describe("city pages", () => {
  it("has sourced rent for all 25 evidenced cities", () => {
    assert.equal(EVIDENCED_CITY_SLUGS.length, 25);
    for (const slug of EVIDENCED_CITY_SLUGS) {
      assert.ok(CITY_MONTHLY_RENT[slug] > 0, slug);
    }
  });

  it("keeps page-one titles at or under 60 characters", () => {
    for (const meta of Object.values(PAGE_ONE_CITY_META)) {
      assert.ok(meta.title.length <= 60, meta.title);
      assert.ok(meta.description.length <= 155, meta.description);
    }
  });
});

describe("email capture", () => {
  it("tags homebuycheck and the page path", () => {
    const payload = normalizeCapturePayload({
      email: "Buyer@Example.com",
      site: "ignored",
      pagePath: "/salary/90000",
    });
    assert.deepEqual(payload, {
      email: "buyer@example.com",
      site: "homebuycheck",
      pagePath: "/salary/90000",
    });
  });
});

describe("sitemap source", () => {
  it("lists the seven new URLs", () => {
    const source = readFileSync(new URL("../app/sitemap.ts", import.meta.url), "utf8");
    for (const path of [
      "/salary/${income}",
      "90000",
      "/price/${price}",
      "200000, 250000, 300000, 500000, 700000, 1200000",
    ]) {
      assert.ok(source.includes(path), path);
    }
  });
});
