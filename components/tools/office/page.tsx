import type { Metadata } from 'next';
import React from 'react';
import OfficeWorkspace from '@/components/tools/office/OfficeWorkspace';

export const metadata: Metadata = {
  title: 'Microsoft Office Tools — Extract Images, Compress Media, Clean CSV & Format Docs',
  description:
    'Use Toolora Microsoft Office Tools online to extract images from Word and Excel files, compress images for docs and slides, clean CSV/TSV data, format Word text, and plan slide pacing.',
};

export default async function OfficeToolsPage({
  searchParams,
}: {
  searchParams?: Promise<{ tool?: string; slug?: string }>;
}) {
  const resolved = searchParams ? await searchParams : undefined;
  const initialTool = resolved?.tool ?? resolved?.slug;

  return (
    <div className="min-h-screen bg-slate-50">
      <OfficeWorkspace initialTool={initialTool} />
    </div>
  );
}