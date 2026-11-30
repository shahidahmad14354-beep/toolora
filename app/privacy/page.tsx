import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy | Toolora',
  description:
    'Read the Toolora Privacy Policy covering local browser processing, cookies, analytics, and advertising.',
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 text-slate-800">
      <h1 className="text-3xl font-bold text-slate-900">Privacy Policy</h1>
      <p className="mt-2 text-xs text-slate-500">Last updated: November 30, 2026</p>

      <p className="mt-6 leading-relaxed text-slate-600">
        Toolora respects your privacy. This Privacy Policy explains how information is
        handled when you visit and use Toolora.
      </p>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">1. File &amp; Tool Processing</h2>
        <p className="leading-relaxed text-slate-600">
          Toolora&apos;s client-side PDF, image, and calculator utilities are designed to
          process files and inputs locally in your browser rather than storing your
          documents on our servers.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">2. Log Data &amp; Analytics</h2>
        <p className="leading-relaxed text-slate-600">
          Like most websites, hosting and analytics services may automatically record
          standard technical data such as browser type, referring pages, approximate
          region, and access timestamps to maintain reliability and security.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">3. Cookies &amp; Advertising</h2>
        <p className="leading-relaxed text-slate-600">
          Toolora may use cookies or similar browser storage for basic site functionality,
          analytics, and advertising. Third-party advertising partners, including Google
          AdSense, may use cookies or web beacons to serve ads based on visits to this
          site or other sites across the web. You can manage ad personalization settings
          through Google&apos;s ad settings or adjust cookie controls in your browser.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">4. Contact</h2>
        <p className="leading-relaxed text-slate-600">
          If you have questions about this Privacy Policy, visit our{' '}
          <Link href="/contact" className="text-indigo-600 hover:underline">
            Contact page
          </Link>
          .
        </p>
      </section>

      <div className="mt-10 flex flex-wrap gap-4 border-t border-slate-200 pt-6 text-sm font-medium">
        <Link href="/about" className="text-indigo-600 hover:underline">
          About Toolora
        </Link>
        <Link href="/contact" className="text-indigo-600 hover:underline">
          Contact Us
        </Link>
        <Link href="/terms" className="text-indigo-600 hover:underline">
          Terms of Service
        </Link>
      </div>
    </main>
  );
}