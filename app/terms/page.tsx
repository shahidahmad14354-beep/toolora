import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Service | Toolora',
  description:
    'Review the Terms of Service for using Toolora PDF tools, image utilities, and calculators.',
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 text-slate-800">
      <h1 className="text-3xl font-bold text-slate-900">Terms of Service</h1>
      <p className="mt-2 text-xs text-slate-500">Last updated: November 30, 2026</p>

      <p className="mt-6 leading-relaxed text-slate-600">
        By accessing or using Toolora, you agree to these Terms of Service. If you do not
        agree with any part of these terms, please do not use the site.
      </p>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">1. Permitted Use</h2>
        <p className="leading-relaxed text-slate-600">
          You may use Toolora&apos;s tools for lawful personal or business tasks. You agree
          not to misuse the site, attempt to disrupt service availability, or use automated
          abuse against the platform.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">2. No Warranty &amp; Accuracy</h2>
        <p className="leading-relaxed text-slate-600">
          Toolora is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo;
          basis without warranties of any kind. Always keep backup copies of important files
          and independently verify financial, loan, tax, health, or engineering calculations
          before relying on them.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">3. Limitation of Liability</h2>
        <p className="leading-relaxed text-slate-600">
          To the fullest extent permitted by law, Toolora and its creators are not liable
          for any indirect, incidental, special, or consequential damages, or any loss of
          data or files resulting from your use of the site or its tools.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">4. Changes to Terms</h2>
        <p className="leading-relaxed text-slate-600">
          We may update these Terms of Service from time to time. Continued use of Toolora
          after changes are published constitutes acceptance of the revised terms.
        </p>
      </section>

      <div className="mt-10 flex flex-wrap gap-4 border-t border-slate-200 pt-6 text-sm font-medium">
        <Link href="/about" className="text-indigo-600 hover:underline">
          About Toolora
        </Link>
        <Link href="/contact" className="text-indigo-600 hover:underline">
          Contact Us
        </Link>
        <Link href="/privacy" className="text-indigo-600 hover:underline">
          Privacy Policy
        </Link>
      </div>
    </main>
  );
}