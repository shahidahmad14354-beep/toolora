import Link from 'next/link';
import type { Metadata } from 'next';
import { tools } from '@/data/tools';
import { toolSEO } from '@/data/toolSEO';
import AgeDateCalculator from '@/components/tools/calculators/processors/AgeDateCalculator';
import BmiCalorieCalculator from '@/components/tools/calculators/processors/BmiCalorieCalculator';
import PercentageDiscountCalculator from '@/components/tools/calculators/processors/PercentageDiscountCalculator';
import LoanEmiCalculator from '@/components/tools/calculators/processors/LoanEmiCalculator';
import CompoundInterestCalculator from '@/components/tools/calculators/processors/CompoundInterestCalculator';
import SalaryHourlyCalculator from '@/components/tools/calculators/processors/SalaryHourlyCalculator';
import AverageUnitConverter from '@/components/tools/calculators/processors/AverageUnitConverter';

export const instant = false;

export function generateStaticParams() {
  return tools.map((tool) => ({
    slug: tool.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const seo = toolSEO[slug as keyof typeof toolSEO];
  const tool = tools.find((t) => t.slug === slug);

  return {
    title:
      seo?.title ||
      (tool ? `${tool.name} — Free Online Tool | Toolora` : 'Toolora - Free Online Tools'),
    description:
      seo?.description ||
      tool?.description ||
      'Toolora provides fast and useful online tools for everyone.',
  };
}

function renderToolProcessor(slug: string) {
  switch (slug) {
    case 'age-calculator':
    case 'age-date':
      return <AgeDateCalculator />;
    case 'bmi-calculator':
    case 'bmi-calorie':
      return <BmiCalorieCalculator />;
    case 'percentage-calculator':
    case 'discount-calculator':
    case 'percentage-discount':
      return <PercentageDiscountCalculator />;
    case 'loan-calculator':
    case 'emi-calculator':
    case 'loan-emi':
      return <LoanEmiCalculator />;
    case 'compound-interest':
      return <CompoundInterestCalculator />;
    case 'salary-hourly':
      return <SalaryHourlyCalculator />;
    case 'average-calculator':
    case 'unit-converter':
    case 'average-units':
      return <AverageUnitConverter />;
    default:
      return (
        <div className="mt-10 p-10 bg-slate-100 rounded-2xl text-center">
          <h2 className="text-2xl font-bold text-slate-900">Tool Coming Soon 🚀</h2>
          <p className="mt-3 text-slate-600">
            We are building this tool for Toolora. Explore our ready-to-use calculators in the{' '}
            <Link href="/calculators" className="font-bold text-indigo-600 underline">
              Calculator Studio
            </Link>
            .
          </p>
        </div>
      );
  }
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = tools.find((t) => t.slug === slug);

  if (!tool) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50 p-6">
        <h1 className="text-3xl font-bold text-slate-900">Tool Not Found</h1>
        <Link
          href="/calculators"
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
        >
          Back to Calculator Studio
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-xl p-8 md:p-12">
        {/* Title */}
        <h1 className="text-4xl md:text-5xl font-black text-slate-900">
          {tool.name}
        </h1>

        <p className="mt-5 text-lg text-slate-600">
          {tool.description}
        </p>

        {/* Tool Area */}
        <div className="mt-8">{renderToolProcessor(tool.slug)}</div>

        {/* How It Works */}
        <section className="mt-16">
          <h2 className="text-3xl font-bold text-slate-900">
            How It Works
          </h2>

          <p className="mt-4 text-slate-600 leading-7">
            Toolora tools are designed to be fast, simple and easy to use. Enter your
            information, adjust the values, and get your result instantly right in your browser.
          </p>
        </section>

        {/* FAQ */}
        <section className="mt-16">
          <h2 className="text-3xl font-bold text-slate-900">
            Frequently Asked Questions
          </h2>

          <div className="mt-6 space-y-4">
            <div className="bg-slate-50 rounded-xl p-5">
              <h3 className="font-bold text-slate-900">
                Is this tool free?
              </h3>

              <p className="mt-2 text-slate-600">
                Yes. Toolora provides free online tools for everyone.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-5">
              <h3 className="font-bold text-slate-900">
                Does Toolora save my data?
              </h3>

              <p className="mt-2 text-slate-600">
                Most Toolora tools process information directly in your browser.
              </p>
            </div>
          </div>
        </section>

        {/* Related Tools */}
        <section className="mt-16">
          <h2 className="text-3xl font-bold text-slate-900">
            Related Tools
          </h2>

          <div className="grid md:grid-cols-3 gap-5 mt-6">
            {tools
              .filter((item) => item.slug !== slug)
              .slice(0, 3)
              .map((item) => (
                <Link
                  key={item.slug}
                  href={`/tools/${item.slug}`}
                  className="block bg-slate-50 hover:bg-slate-100 transition-colors p-5 rounded-xl"
                >
                  <h3 className="font-bold text-slate-900">
                    {item.name}
                  </h3>

                  <p className="text-sm text-slate-500 mt-2">
                    {item.description}
                  </p>
                </Link>
              ))}
          </div>
        </section>
      </div>
    </main>
  );
}