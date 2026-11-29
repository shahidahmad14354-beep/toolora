import type { Metadata } from 'next';
import React from 'react';
import PDFWorkspace from '@/components/tools/pdf/PDFWorkspace';

export const metadata: Metadata = {
  title: 'Online PDF Tools — Merge, Split, Compress, Rotate & Convert PDFs',
  description:
    'Use Toolora PDF Tools online to merge, split, compress, rotate, remove pages, convert PDF to JPG or JPG to PDF, extract text, and manage PDF passwords.',
};

export default function PDFToolsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PDFWorkspace defaultTool="merge" />
    </div>
  );
}