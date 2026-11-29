'use client';

import React, { useEffect, useState } from 'react';
import { ShieldCheck, Zap, Sparkles, Layers, Smartphone, Monitor } from 'lucide-react';
import PDFSidebar, { PDF_TOOL_LIST } from './PDFSidebar';
import { PDFToolId } from './types';
import { useScreenMode } from './useScreenMode';

import MergePDF from './processors/MergePDF';
import SplitPDF from './processors/SplitPDF';
import CompressPDF from './processors/CompressPDF';
import RotatePDF from './processors/RotatePDF';
import RemovePages from './processors/RemovePages';
import PDFToJPG from './processors/PDFToJPG';
import JPGToPDF from './processors/JPGToPDF';
import PDFToText from './processors/PDFToText';
import ProtectPDF from './processors/ProtectPDF';
import UnlockPDF from './processors/UnlockPDF';
import AddPageNumbers from './processors/AddPageNumbers';
import WatermarkPDF from './processors/WatermarkPDF';
import OrganizePDF from './processors/OrganizePDF';
import PDFToPNG from './processors/PDFToPNG';
import GrayscalePDF from './processors/GrayscalePDF';
import ExtractImagesPDF from './processors/ExtractImagesPDF';

interface PDFWorkspaceProps {
  defaultTool?: PDFToolId;
}

export default function PDFWorkspace({ defaultTool = 'merge' }: PDFWorkspaceProps) {
  const [selectedTool, setSelectedTool] = useState<PDFToolId>(defaultTool);
  const { screenMode, isMobile } = useScreenMode();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const paramTool = params.get('tool') as PDFToolId | null;
    if (paramTool && PDF_TOOL_LIST.some((item) => item.id === paramTool)) {
      setSelectedTool(paramTool);
    }
  }, []);

  const handleSelectTool = (toolId: PDFToolId) => {
    setSelectedTool(toolId);
    if (typeof window !== 'undefined') {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set('tool', toolId);
      window.history.replaceState({}, '', nextUrl.toString());
    }
  };

  const activeToolMeta =
    PDF_TOOL_LIST.find((item) => item.id === selectedTool) || PDF_TOOL_LIST[0];

  const renderActiveProcessor = () => {
    switch (selectedTool) {
      case 'merge':
        return <MergePDF key="merge" />;
      case 'split':
        return <SplitPDF key="split" />;
      case 'compress':
        return <CompressPDF key="compress" />;
      case 'rotate':
        return <RotatePDF key="rotate" />;
      case 'remove-pages':
        return <RemovePages key="remove-pages" />;
      case 'pdf-to-jpg':
        return <PDFToJPG key="pdf-to-jpg" />;
      case 'jpg-to-pdf':
        return <JPGToPDF key="jpg-to-pdf" />;
      case 'pdf-to-text':
        return <PDFToText key="pdf-to-text" />;
      case 'protect':
        return <ProtectPDF key="protect" />;
      case 'unlock':
        return <UnlockPDF key="unlock" />;
      case 'add-page-numbers':
        return <AddPageNumbers key="add-page-numbers" />;
      case 'watermark':
        return <WatermarkPDF key="watermark" />;
      case 'organize':
        return <OrganizePDF key="organize" />;
      case 'pdf-to-png':
        return <PDFToPNG key="pdf-to-png" />;
      case 'grayscale':
        return <GrayscalePDF key="grayscale" />;
      case 'extract-images':
        return <ExtractImagesPDF key="extract-images" />;
      default:
        return <MergePDF key="merge" />;
    }
  };

  return (
    <section className="w-full px-2.5 sm:px-5 lg:px-7 py-4 sm:py-6 overflow-x-clip">
      {/* Top Studio Header */}
      <div className="mb-4 sm:mb-6 rounded-2xl border border-slate-200 bg-white px-4 sm:px-6 py-3.5 sm:py-4 shadow-sm flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
        <div className="flex items-center justify-between xl:justify-start gap-3 min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white shadow-sm">
              <Layers className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm sm:text-base font-extrabold text-slate-900">
                  Toolora PDF Studio
                </span>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  100% Browser-Based
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate">
                {PDF_TOOL_LIST.length} tools &bull; Zero server uploads
              </p>
            </div>
          </div>

          {/* Automatic Screen Fit Badge */}
          <span
            data-screen-mode={screenMode}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-600 capitalize shrink-0"
          >
            {isMobile ? (
              <Smartphone className="h-3.5 w-3.5 text-rose-600" />
            ) : (
              <Monitor className="h-3.5 w-3.5 text-indigo-600" />
            )}
            <span>{screenMode} Fit</span>
          </span>
        </div>

        {/* Quick Popular Tool Switcher */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 xl:pb-0">
          {(
            ['merge', 'split', 'compress', 'watermark', 'add-page-numbers', 'pdf-to-jpg'] as PDFToolId[]
          ).map((quickId) => {
            const meta = PDF_TOOL_LIST.find((item) => item.id === quickId);
            if (!meta) return null;
            const active = selectedTool === quickId;
            return (
              <button
                key={quickId}
                type="button"
                onClick={() => handleSelectTool(quickId)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-600'
                }`}
              >
                {meta.shortName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Edge-to-Edge Grid: Fixed 280px Sidebar + Full Fluid Main Panel */}
      <div
        data-layout-mode={screenMode}
        className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-5 lg:gap-6 items-start w-full"
      >
        <PDFSidebar selectedTool={selectedTool} onSelectTool={handleSelectTool} />

        <main className="min-w-0 w-full rounded-2xl border border-slate-200 bg-white p-4 sm:p-8 lg:p-10 shadow-sm min-h-[540px] flex flex-col justify-between relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-500 via-amber-500 to-indigo-500" />

          <div className="w-full min-w-0">
            <div className="text-center max-w-4xl mx-auto mb-7 sm:mb-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-xs font-bold text-slate-700 mb-3">
                <Sparkles className="h-3.5 w-3.5 text-rose-600" />
                <span>{activeToolMeta.category}</span>
                <span className="text-slate-300">&bull;</span>
                <span className="text-rose-600">{activeToolMeta.shortName}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900">
                {activeToolMeta.name}
              </h1>

              <p className="mt-2 text-sm sm:text-base text-slate-600">
                {activeToolMeta.description}
              </p>
            </div>

            {/* Full-Width Processor Container */}
            <div className="w-full min-w-0">{renderActiveProcessor()}</div>
          </div>

          <div className="mt-10 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Private Browser Processing</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-amber-500 shrink-0" />
              <span>Instant Local Execution</span>
            </span>
          </div>
        </main>
      </div>
    </section>
  );
}