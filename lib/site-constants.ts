export const SITE_NAME = "homebuycheck.com";
export const SITE_TAG = "homebuycheck";

export const REFERENCE_RATE = 7.15;
export const REFERENCE_RATE_LABEL = "7.15%";
export const REFERENCE_RATE_DATE = "December 17, 2026";
export const REFERENCE_RATE_SOURCE =
  "Freddie Mac Primary Mortgage Market Survey, 30-year fixed";
export const REFERENCE_RATE_SOURCE_URL = "https://www.freddiemac.com/pmms";

export const REFERENCE_TERM_YEARS = 30;
export const INSURANCE_RATE = 0.005;
export const PMI_RATE = 0.005;
export const FRONT_END_DTI = 0.28;
export const BACK_END_DTI = 0.36;

export const SALARY_AMOUNTS = [
  50000, 60000, 75000, 80000, 90000, 100000, 120000, 150000, 200000, 250000,
  300000,
] as const;

export const PRICE_AMOUNTS = [
  200000, 250000, 300000, 500000, 700000, 1200000,
] as const;

export const MORTGAGE_INTENT_AMOUNTS = [200000, 250000] as const;

export const EVIDENCED_CITY_SLUGS = [
  "new-york-city",
  "seattle",
  "phoenix",
  "rochester",
  "fort-worth",
  "portland",
  "houston",
  "san-jose",
  "fort-lauderdale",
  "idaho-falls",
  "naperville",
  "greenville-sc",
  "cleveland",
  "fresno",
  "san-francisco",
  "jacksonville",
  "salt-lake-city",
  "detroit",
  "columbus",
  "louisville",
  "st-louis",
  "cranston",
  "chattanooga",
  "buffalo",
  "kansas-city",
] as const;

export const RENT_VS_BUY_CITY_SLUGS = ["new-york-city", "seattle"] as const;

export const CALCMONEY_HOME_AFFORDABILITY =
  "https://calcmoney.io/calculators/home-affordability";
export const CALCMONEY_RENT_VS_BUY =
  "https://calcmoney.io/calculators/rent-vs-buy";
export const NETPAYTOOL_URL = "https://netpaytool.com";

export const PAGE_ONE_CITY_META: Record<
  string,
  { title: string; description: string }
> = {
  atlanta: {
    title: "Atlanta Home Affordability Calculator (2026 Income & PITI)",
    description:
      "See the salary needed to buy a home in Atlanta in 2026. Compare median prices, Fulton County property taxes, down payments, and monthly PITI.",
  },
  augusta: {
    title: "Augusta Home Affordability Calculator (2026 Income & PITI)",
    description:
      "Find out how much house you can afford in Augusta, GA. Local median prices, Georgia property tax estimates, down payment options, and DTI math.",
  },
  "aurora-il": {
    title: "Aurora, IL Home Affordability Calculator (2026 Income & Tax)",
    description:
      "Calculate the income needed to buy in Aurora, Illinois. Includes local property tax rates, monthly PITI breakdown, and 28/36 DTI limits.",
  },
  "bellevue-wa": {
    title: "Bellevue, WA Home Affordability Calculator (2026 Prices)",
    description:
      "Check the salary needed to afford a home in Bellevue, WA. Compare King County taxes, jumbo down payments, monthly PITI, and rent vs buy math.",
  },
  seattle: {
    title: "Seattle Home Affordability & Rent vs Buy Calculator (2026)",
    description:
      "Compare buying vs renting in Seattle and see the income needed at current mortgage rates. Includes local tax, insurance, and monthly PITI math.",
  },
  "new-york-city": {
    title: "NYC Home Affordability & Rent vs Buy Calculator (2026)",
    description:
      "See the salary needed to buy in New York City or Queens and compare renting vs buying. Includes local tax, common charges, and monthly PITI.",
  },
};

export const PRICE_PAGE_META: Record<
  number,
  { title: string; description: string; kind: "home" | "mortgage" }
> = {
  200000: {
    title: "Income Needed for a $200,000 Mortgage",
    description:
      "See the income, monthly payment, and down payment needed for a $200,000 mortgage at the December 17, 2026 Freddie Mac 7.15% rate.",
    kind: "mortgage",
  },
  250000: {
    title: "Income Needed for a $250,000 Mortgage",
    description:
      "See the income, monthly payment, and down payment needed for a $250,000 mortgage at the December 17, 2026 Freddie Mac 7.15% rate.",
    kind: "mortgage",
  },
  300000: {
    title: "Salary Needed to Afford a $300,000 House",
    description:
      "See the salary, monthly PITI, and down payment needed for a $300,000 house using the 28/36 DTI rule and the December 17, 2026 7.15% rate.",
    kind: "home",
  },
  500000: {
    title: "Can You Afford a $500,000 House? Income Needed by Down Payment",
    description:
      "See the income needed for a $500,000 house at 10% and 20% down, with monthly PITI and 28/36 DTI math at the December 17, 2026 7.15% rate.",
    kind: "home",
  },
  700000: {
    title: "Income Needed to Afford a $700,000 House",
    description:
      "See the income needed for a $700,000 house, including a New York City tax case for Queens buyers, monthly PITI, and down payment options.",
    kind: "home",
  },
  1200000: {
    title: "Income Needed to Afford a $1.2 Million House",
    description:
      "See the income needed for a $1.2 million house, including a New York City tax case for Queens buyers, monthly PITI, and jumbo down payments.",
    kind: "home",
  },
};
