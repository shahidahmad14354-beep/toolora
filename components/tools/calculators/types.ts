export type CalculatorToolId =
  | "age-date"
  | "bmi-calorie"
  | "percentage-discount"
  | "average-unit"
  | "loan-emi"
  | "compound-interest"
  | "salary-hourly";

export interface CalculatorToolMeta {
  id: CalculatorToolId;
  slug: string;
  name: string;
  shortName: string;
  category: "Finance" | "Math & Units" | "Health & Date";
  description: string;
}

export const CALCULATOR_TOOLS: CalculatorToolMeta[] = [
  {
    id: "age-date",
    slug: "age-calculator",
    name: "Age & Date Calculator",
    shortName: "Age & Date",
    category: "Health & Date",
    description:
      "Calculate exact age in years, months, days, and total elapsed days between two dates.",
  },
  {
    id: "bmi-calorie",
    slug: "bmi-calculator",
    name: "BMI & Daily Calorie Calculator",
    shortName: "BMI & Calories",
    category: "Health & Date",
    description:
      "Calculate Body Mass Index (BMI) and daily calorie estimates in metric or imperial units.",
  },
  {
    id: "percentage-discount",
    slug: "percentage-calculator",
    name: "Percentage & Discount Calculator",
    shortName: "Percentage & Discount",
    category: "Finance",
    description:
      "Calculate percentages, percentage change, discounts, and final sale prices.",
  },
  {
    id: "average-unit",
    slug: "unit-converter",
    name: "Average, Stats & Unit Converter",
    shortName: "Average & Units",
    category: "Math & Units",
    description:
      "Calculate average/sum/stats from numbers and convert common measurement units.",
  },
  {
    id: "loan-emi",
    slug: "emi-calculator",
    name: "Loan & EMI Calculator",
    shortName: "Loan & EMI",
    category: "Finance",
    description:
      "Calculate monthly EMI/loan payments, total interest, and total repayment cost.",
  },
  {
    id: "compound-interest",
    slug: "profit-calculator",
    name: "Compound Interest & Growth Calculator",
    shortName: "Compound & Growth",
    category: "Finance",
    description:
      "Project investment growth and compound returns over time with contributions.",
  },
  {
    id: "salary-hourly",
    slug: "salary-hourly-calculator",
    name: "Salary & Hourly Pay Calculator",
    shortName: "Salary / Hourly",
    category: "Finance",
    description:
      "Convert between hourly rate, monthly salary, and annual income with optional overtime.",
  },
];