import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About Toolora | Browser-Based PDF, Image & Utility Tools',
  description:
    'Learn about Toolora, a fast, privacy-focused web suite offering PDF tools, image utilities, and everyday calculators.',
};

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 text-slate-800">
      <h1 className="text-3xl font-bold text-slate-900">About Toolora</h1>
      <p className="mt-4 leading-relaxed text-slate-600">
        Toolora is a browser-based utility suite built to help people work with PDFs,
        images, and everyday calculations quickly without installing heavy desktop software.
      </p>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">Local Browser Processing</h2>
        <p className="leading-relaxed text-slate-600">
          Many of Toolora&apos;s PDF and image utilities run directly inside your web
          browser using modern web standards, keeping your files under your control while
          delivering fast results.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">Built for Speed &amp; Clarity</h2>
        <p className="leading-relaxed text-slate-600">
          Each tool is designed with straightforward controls, clear output previews, and
          no unnecessary account sign-ups for routine tasks.
        </p>
      </section>

      <div className="mt-10 flex flex-wrap gap-4 border-t border-slate-200 pt-6 text-sm font-medium">
        <Link href="/contact" className="text-indigo-600 hover:underline">
          Contact Us
        </Link>
        <Link href="/privacy" className="text-indigo-600 hover:underline">
          Privacy Policy
        </Link>
        <Link href="/terms" className="text-indigo-600 hover:underline">
          Terms of Service
        </Link>
      </div>
    </main>
  );
}