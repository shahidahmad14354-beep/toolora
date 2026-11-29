import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CheckCircle2, HelpCircle, ShieldCheck } from 'lucide-react';
import PDFWorkspace from '@/components/tools/pdf/PDFWorkspace';
import type { PDFToolId } from '@/components/tools/pdf/types';

interface SEOPageConfig {
  slug: string;
  toolId: PDFToolId;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  summary: string;
  benefits: string[];
  steps: string[];
  faqs: { q: string; a: string }[];
}

const SEO_PAGES: Record<string, SEOPageConfig> = {
  'merge-pdf-online': {
    slug: 'merge-pdf-online',
    toolId: 'merge',
    metaTitle: 'Merge PDF Online — Combine Multiple PDFs Free | Toolora',
    metaDescription:
      'Merge multiple PDF files into one single PDF directly in your browser. Reorder pages and download fast with Toolora.',
    h1: 'Merge Multiple PDFs Into One Document',
    summary:
      'Combine reports, invoices, contracts, or scans into a single PDF file in seconds—processed locally in your browser.',
    benefits: [
      'Reorder PDF files up or down before merging',
      'Runs locally in your browser with no file upload wait',
      'Clean single-file PDF output ready for sharing or printing',
    ],
    steps: [
      'Select two or more PDF files from your device.',
      'Arrange their order using the up and down controls.',
      'Click Merge & Download PDF to save your combined file.',
    ],
    faqs: [
      {
        q: 'Can I merge more than two PDF files at once?',
        a: 'Yes, you can add multiple PDFs, adjust their order, and combine them into a single PDF.',
      },
      {
        q: 'Are my PDF files uploaded to a remote server?',
        a: 'No. Merging runs directly in your browser using client-side PDF processing.',
      },
    ],
  },
  'split-pdf-pages': {
    slug: 'split-pdf-pages',
    toolId: 'split',
    metaTitle: 'Split PDF Pages — Extract Ranges or ZIP Every Page | Toolora',
    metaDescription:
      'Extract specific page ranges or split every page of a PDF into a single ZIP folder right in your browser.',
    h1: 'Split PDF Pages or Extract Custom Ranges',
    summary:
      'Pull out exact pages like 1-3, 5 or split every page into individual PDFs packed neatly inside one ZIP folder.',
    benefits: [
      'Extract exact page numbers or comma-separated ranges',
      'Export every page into a single organized ZIP folder',
      'Instant browser-based execution',
    ],
    steps: [
      'Upload the PDF file you want to split.',
      'Choose Extract Page Range or Split Every Page (ZIP Folder).',
      'Download your extracted PDF or ZIP archive.',
    ],
    faqs: [
      {
        q: 'How does splitting every page work?',
        a: 'Each page becomes its own PDF file and is bundled inside a single .zip folder download.',
      },
      {
        q: 'Can I extract non-consecutive pages?',
        a: 'Yes, enter comma-separated pages and ranges such as 1-2, 6, 9-10.',
      },
    ],
  },
  'organize-pdf-pages': {
    slug: 'organize-pdf-pages',
    toolId: 'organize',
    metaTitle: 'Organize PDF Pages — Reorder, Duplicate & Delete | Toolora',
    metaDescription:
      'Reorder PDF pages, duplicate important pages, or remove unwanted pages directly in your browser.',
    h1: 'Organize & Reorder PDF Pages',
    summary:
      'Arrange pages in your exact order, duplicate pages, or remove extra pages and export a clean PDF.',
    benefits: [
      'Move pages up or down, duplicate, or delete with one click',
      'Live output page counter before saving',
      'Runs locally in your browser',
    ],
    steps: [
      'Upload the PDF you want to organize.',
      'Reorder, duplicate, or delete pages in the sequence list.',
      'Click Save & Download PDF.',
    ],
    faqs: [
      {
        q: 'Can I duplicate a page inside my PDF?',
        a: 'Yes, click the duplicate icon on any page item to insert an extra copy right below it.',
      },
    ],
  },
  'compress-pdf-size': {
    slug: 'compress-pdf-size',
    toolId: 'compress',
    metaTitle: 'Compress PDF File Size Online | Toolora',
    metaDescription:
      'Optimize and reduce PDF file size in your browser with Toolora. Compare original and output sizes instantly.',
    h1: 'Compress & Optimize PDF File Size',
    summary:
      'Rebuild and optimize PDF structure in your browser with standard or aggressive cleanup options.',
    benefits: [
      'See original vs. output file size right after processing',
      'Choose Standard Optimization or Aggressive Cleanup',
      'No server upload required',
    ],
    steps: [
      'Select the PDF file you want to optimize.',
      'Pick your preferred optimization level.',
      'Click Compress & Download PDF and check the size result.',
    ],
    faqs: [
      {
        q: 'Does compression change my page count?',
        a: 'No, all pages are preserved while optimizing the PDF document structure.',
      },
    ],
  },
  'rotate-pdf-pages': {
    slug: 'rotate-pdf-pages',
    toolId: 'rotate',
    metaTitle: 'Rotate PDF Pages 90, 180, or 270 Degrees | Toolora',
    metaDescription:
      'Rotate all PDF pages or specific page ranges clockwise by 90°, 180°, or 270° in your browser.',
    h1: 'Rotate PDF Pages Cleanly',
    summary:
      'Fix sideways or upside-down PDF pages across your whole document or on selected pages.',
    benefits: [
      'Rotate clockwise by 90°, 180°, or 270°',
      'Apply to all pages or specific ranges like 1, 3-5',
      'Fast local processing',
    ],
    steps: [
      'Upload your PDF document.',
      'Choose the rotation angle and target pages.',
      'Click Rotate & Download PDF.',
    ],
    faqs: [
      {
        q: 'Can I rotate only one page in a multi-page PDF?',
        a: 'Yes, select Specific Pages or Ranges and enter the page number you want to rotate.',
      },
    ],
  },
  'remove-pdf-pages': {
    slug: 'remove-pdf-pages',
    toolId: 'remove-pages',
    metaTitle: 'Remove Pages from PDF Online | Toolora',
    metaDescription:
      'Delete unwanted pages or ranges from a PDF file quickly in your browser with Toolora.',
    h1: 'Delete Unwanted Pages From a PDF',
    summary:
      'Remove blank, duplicate, or extra pages from any PDF and download the updated document.',
    benefits: [
      'Delete single pages or ranges like 2, 4-6',
      'Prevents accidentally removing every page',
      'Instant download',
    ],
    steps: [
      'Upload your PDF file.',
      'Enter the page numbers or ranges to delete.',
      'Click Remove Pages & Download.',
    ],
    faqs: [
      {
        q: 'Can I delete multiple ranges at once?',
        a: 'Yes, separate pages and ranges with commas, such as 1, 4-6, 12.',
      },
    ],
  },
  'add-page-numbers-to-pdf': {
    slug: 'add-page-numbers-to-pdf',
    toolId: 'add-page-numbers',
    metaTitle: 'Add Page Numbers to PDF Online | Toolora',
    metaDescription:
      'Add page numbers like Page 1 of N or 1, 2, 3 to your PDF pages in your browser with Toolora.',
    h1: 'Add Page Numbers to Any PDF',
    summary:
      'Number PDF pages cleanly with custom start numbers, formats, and positions right in your browser.',
    benefits: [
      'Choose Page 1 of N or simple numbers',
      'Set custom starting page numbers and placement',
      'Runs locally in your browser',
    ],
    steps: [
      'Upload your PDF document.',
      'Select position, format, and starting number.',
      'Click Add Page Numbers & Download.',
    ],
    faqs: [
      {
        q: 'Can I start numbering from a number higher than 1?',
        a: 'Yes, set the Start At field to any positive integer.',
      },
    ],
  },
  'watermark-pdf-online': {
    slug: 'watermark-pdf-online',
    toolId: 'watermark',
    metaTitle: 'Watermark PDF Online — Add Text Watermarks | Toolora',
    metaDescription:
      'Stamp diagonal or centered text watermarks like CONFIDENTIAL or DRAFT onto PDF pages in your browser.',
    h1: 'Add Text Watermarks to PDF Pages',
    summary:
      'Brand or label PDFs with custom watermark text, color, size, opacity, and diagonal or centered placement.',
    benefits: [
      'Quick presets for CONFIDENTIAL, DRAFT, SAMPLE, and COPY',
      'Adjust font size, color, opacity, and diagonal or center layout',
      'Private client-side execution',
    ],
    steps: [
      'Select the PDF file you want to watermark.',
      'Enter watermark text and adjust placement, size, and opacity.',
      'Click Watermark & Download PDF.',
    ],
    faqs: [
      {
        q: 'Does the watermark apply to every page of the PDF?',
        a: 'Yes, it stamps the configured watermark across all pages in the document.',
      },
    ],
  },
  'grayscale-pdf-online': {
    slug: 'grayscale-pdf-online',
    toolId: 'grayscale',
    metaTitle: 'Grayscale PDF Converter — Black & White PDFs | Toolora',
    metaDescription:
      'Convert color PDF pages into grayscale / black-and-white PDFs right in your browser with Toolora.',
    h1: 'Convert Color PDFs to Grayscale',
    summary:
      'Turn colorful PDF pages into clean grayscale documents with selectable rendering clarity.',
    benefits: [
      'Choose Standard, High, or Sharp rendering clarity',
      'Preserves page dimensions across all pages',
      'Runs locally in your browser',
    ],
    steps: [
      'Upload your color PDF file.',
      'Select rendering clarity.',
      'Click Convert to Grayscale & Download.',
    ],
    faqs: [
      {
        q: 'Why convert a PDF to grayscale?',
        a: 'Grayscale documents are useful for black-and-white printing, proofing, and consistent monochrome styling.',
      },
    ],
  },
  'pdf-to-jpg-converter': {
    slug: 'pdf-to-jpg-converter',
    toolId: 'pdf-to-jpg',
    metaTitle: 'PDF to JPG Converter — Render PDF Pages as Images | Toolora',
    metaDescription:
      'Convert PDF pages into high-quality JPG images in your browser with Normal, High, or Ultra resolution.',
    h1: 'Convert PDF Pages to JPG Images',
    summary:
      'Turn every page of a PDF into a clean JPG image with selectable rendering resolution.',
    benefits: [
      'Choose Normal (1x), High (1.5x), or Ultra (2x) scale',
      'Preview every page before downloading',
      'Download individual JPGs or all pages',
    ],
    steps: [
      'Select a PDF file to convert.',
      'Choose your preferred image quality scale.',
      'Download individual JPGs or click Download All.',
    ],
    faqs: [
      {
        q: 'Why do converted JPG pages have a white background?',
        a: 'A white canvas background is applied so transparent PDF elements do not render black in JPG.',
      },
    ],
  },
  'pdf-to-png-converter': {
    slug: 'pdf-to-png-converter',
    toolId: 'pdf-to-png',
    metaTitle: 'PDF to PNG Converter — Lossless Page Images | Toolora',
    metaDescription:
      'Convert PDF pages into lossless PNG images directly in your browser with Toolora.',
    h1: 'Convert PDF Pages to PNG Images',
    summary:
      'Export PDF pages as crisp PNG images with selectable scale and batch download support.',
    benefits: [
      'Lossless PNG output with 1x, 1.5x, and 2x scale options',
      'Instant browser preview grid',
      'Zero server upload',
    ],
    steps: [
      'Upload your PDF file.',
      'Choose your desired resolution scale.',
      'Download individual PNGs or click Download All.',
    ],
    faqs: [
      {
        q: 'When should I choose PNG instead of JPG?',
        a: 'Choose PNG when you want lossless image encoding for crisp graphics, diagrams, or UI previews.',
      },
    ],
  },
  'extract-images-from-pdf': {
    slug: 'extract-images-from-pdf',
    toolId: 'extract-images',
    metaTitle: 'Extract Images from PDF to PNG, JPG, or ZIP | Toolora',
    metaDescription:
      'Extract PDF page visuals as PNG or JPG images and download them individually or in one ZIP archive.',
    h1: 'Extract Images From PDF Pages',
    summary:
      'Preview extracted page visuals in PNG or JPG format and bundle them into a single ZIP folder.',
    benefits: [
      'Switch between PNG and JPG formats',
      'Download a single ZIP archive containing all extracted images',
      'Fast local rendering',
    ],
    steps: [
      'Select your PDF file.',
      'Choose output format (PNG or JPG) and resolution.',
      'Download individual images or click Download ZIP.',
    ],
    faqs: [
      {
        q: 'Are all extracted images bundled into one ZIP file?',
        a: 'Yes, clicking Download ZIP packs all extracted images into a single folder inside a .zip archive.',
      },
    ],
  },
  'jpg-to-pdf-converter': {
    slug: 'jpg-to-pdf-converter',
    toolId: 'jpg-to-pdf',
    metaTitle: 'JPG to PDF Converter — Turn Images Into a PDF | Toolora',
    metaDescription:
      'Combine JPG or PNG images into a single PDF document in your browser. Match image size or use A4 pages.',
    h1: 'Convert JPG & PNG Images to PDF',
    summary:
      'Arrange photos, receipts, or scanned images in order and export them as one PDF.',
    benefits: [
      'Reorder images up or down before generating the PDF',
      'Choose Match Image Size or A4 Portrait Pages',
      'Supports JPG, JPEG, and PNG files',
    ],
    steps: [
      'Select one or more JPG/PNG images.',
      'Arrange image order and pick page sizing.',
      'Click Convert to PDF & Download.',
    ],
    faqs: [
      {
        q: 'Can I mix JPG and PNG files in the same PDF?',
        a: 'Yes, you can add both JPG/JPEG and PNG images into the same list.',
      },
    ],
  },
  'pdf-to-text-extractor': {
    slug: 'pdf-to-text-extractor',
    toolId: 'pdf-to-text',
    metaTitle: 'PDF to Text Extractor — Copy or Download .TXT | Toolora',
    metaDescription:
      'Extract selectable text from PDF pages directly in your browser. Copy with one click or download as a .TXT file.',
    h1: 'Extract Text From PDF Documents',
    summary:
      'Pull readable text from PDF pages, preview it on screen, copy to clipboard, or download as a .TXT file.',
    benefits: [
      'Organized page-by-page text output',
      'One-click Copy Text or Download .TXT',
      'Runs locally in your browser',
    ],
    steps: [
      'Upload a PDF containing selectable text.',
      'Review the extracted text per page.',
      'Copy to clipboard or download the .TXT file.',
    ],
    faqs: [
      {
        q: 'Does this extract text from scanned image-only PDFs?',
        a: 'It extracts embedded selectable text from PDFs; scanned image-only PDFs without an OCR text layer may show no selectable text.',
      },
    ],
  },
  'protect-pdf-password': {
    slug: 'protect-pdf-password',
    toolId: 'protect',
    metaTitle: 'Protect PDF With Password Online | Toolora',
    metaDescription:
      'Add password protection to your PDF files in your browser with Toolora.',
    h1: 'Password-Protect Your PDF File',
    summary:
      'Set a password and download a protected copy of your PDF document.',
    benefits: [
      'Password input with show/hide toggle and confirmation check',
      'Client-side workflow without external server storage',
      'Clean download output',
    ],
    steps: [
      'Select the PDF file you want to protect.',
      'Enter and confirm your password (minimum 4 characters).',
      'Click Encrypt & Download PDF.',
    ],
    faqs: [
      {
        q: 'What happens if I forget the password I set?',
        a: 'Keep a safe note of your password—without it, opening a password-protected PDF later can be difficult.',
      },
    ],
  },
  'unlock-pdf-file': {
    slug: 'unlock-pdf-file',
    toolId: 'unlock',
    metaTitle: 'Unlock PDF Restrictions & Files | Toolora',
    metaDescription:
      'Remove restrictions or unlock supported PDF documents in your browser with Toolora.',
    h1: 'Unlock PDF Restrictions & Documents',
    summary:
      'Process restricted or supported PDF files in your browser and download an unlocked copy.',
    benefits: [
      'Simple one-click unlock workflow',
      'Clear error feedback for strongly encrypted files',
      'Fast browser execution',
    ],
    steps: [
      'Upload the PDF file you want to unlock.',
      'Click Unlock & Download PDF.',
      'Save the resulting PDF file.',
    ],
    faqs: [
      {
        q: 'Why might a strongly password-encrypted PDF not unlock in the browser?',
        a: 'Some strong open-password encryption formats cannot be decrypted client-side without the password or specialized decryption tools.',
      },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(SEO_PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const config = SEO_PAGES[slug];

  if (!config) {
    return {
      title: 'Tool Not Found | Toolora',
    };
  }

  return {
    title: config.metaTitle,
    description: config.metaDescription,
    alternates: {
      canonical: `/seo/${config.slug}`,
    },
  };
}

export default async function SEOToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const config = SEO_PAGES[slug];

  if (!config) {
    notFound();
  }

  const allSeoLinks = Object.values(SEO_PAGES);

  return (
    <div className="min-h-screen bg-slate-50">
      <section className="border-b border-slate-200 bg-white">
        <div className="w-full px-4 sm:px-6 lg:px-10 py-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-rose-600 mb-2">
                <Link href="/" className="hover:underline">
                  Home
                </Link>
                <span>/</span>
                <span>SEO Pages</span>
                <span>/</span>
                <span className="text-slate-500">{config.slug}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">{config.h1}</h2>
              <p className="mt-1 text-sm text-slate-600 max-w-3xl">{config.summary}</p>
            </div>

            <Link
              href="/pdf-tools"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition-colors"
            >
              <span>All 16 PDF Tools</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <PDFWorkspace defaultTool={config.toolId} />

      <section className="w-full px-4 sm:px-6 lg:px-10 pb-14 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              <span>Why Use This Tool on Toolora</span>
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {config.benefits.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h3 className="text-lg font-bold text-slate-900 mb-4">How It Works</h3>
            <ol className="space-y-2.5 text-sm text-slate-700 list-decimal list-inside">
              {config.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
            <HelpCircle className="h-5 w-5 text-rose-600" />
            <span>Frequently Asked Questions</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {config.faqs.map((faq) => (
              <div key={faq.q} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-sm font-bold text-slate-900">{faq.q}</p>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <h3 className="text-base font-bold text-slate-900 mb-3">More Toolora SEO Pages</h3>
          <div className="flex flex-wrap gap-2">
            {allSeoLinks.map((item) => (
              <Link
                key={item.slug}
                href={`/seo/${item.slug}`}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
                  item.slug === config.slug
                    ? 'border-rose-600 bg-rose-50 text-rose-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.slug}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}