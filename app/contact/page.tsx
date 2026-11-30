import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Contact Toolora | Support, Feedback & Inquiries',
  description:
    'Get in touch with Toolora for tool support, bug reports, feature suggestions, or policy questions.',
};

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 text-slate-800">
      <h1 className="text-3xl font-bold text-slate-900">Contact Toolora</h1>
      <p className="mt-4 leading-relaxed text-slate-600">
        Have a question about a PDF, image, or calculator tool, spotted a bug, or want to
        share feedback? Reach out using the contact details below.
      </p>

      <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Email Support</h2>
          <p className="mt-1 text-sm text-slate-600">
            Send bug reports, feedback, and general inquiries to{' '}
            <a
              href="mailto:shahidahmad14354@gmail.com"
              className="font-medium text-indigo-600 hover:underline"
            >
              shahidahmad14354@gmail.com
            </a>
            .
          </p>
        </div>

        <div>
          <h2 className="text-base font-semibold text-slate-900">Helpful Details to Include</h2>
          <p className="mt-1 text-sm text-slate-600">
            When reporting an issue with a tool, include the tool name, your browser and
            device type, and a brief description of what happened. Please do not email
            confidential or sensitive personal documents.
          </p>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-4 border-t border-slate-200 pt-6 text-sm font-medium">
        <Link href="/about" className="text-indigo-600 hover:underline">
          About Toolora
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