'use client';

import React, { useState } from 'react';
import {
  Image as ImageIcon,
  Download,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import PDFUploader from '../PDFUploader';

interface ConvertedPageImage {
  pageNumber: number;
  dataUrl: string;
  fileName: string;
}

const getCleanBaseName = (fileName: string, fallback = 'document'): string => {
  const cleaned = fileName.replace(/\.pdf$/i, '').trim();
  return cleaned.length > 0 ? cleaned : fallback;
};

const formatFileSize = (size: number): string => {
  if (!Number.isFinite(size) || size <= 0) return '0 B';
  if (size < 1024) return `${size} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = size / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(1)} ${units[unitIndex]}`;
};

const triggerDataUrlDownload = (dataUrl: string, fileName: string) => {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

async function loadClientPdfJs() {
  if (typeof window === 'undefined') {
    throw new Error('PDF rendering can only run in the browser.');
  }
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
  return pdfjs;
}

export default function PDFToJPG() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<ConvertedPageImage[]>([]);
  const [scale, setScale] = useState<number>(1.5);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const convertPdfToImages = async (targetFile: File, renderScale: number) => {
    setIsProcessing(true);
    setErrorMsg(null);
    setStatusMsg(null);
    setPages([]);

    try {
      const pdfjs = await loadClientPdfJs();
      const bytes = new Uint8Array(await targetFile.arrayBuffer());
      const pdfDoc = await pdfjs.getDocument({ data: bytes }).promise;
      const baseName = getCleanBaseName(targetFile.name, 'pdf-page');
      const rendered: ConvertedPageImage[] = [];

      for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale: renderScale });

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D context is not available.');

        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));

        // White background prevents transparent areas from rendering black in JPG
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({ canvasContext: ctx, canvas, viewport }).promise;

        rendered.push({
          pageNumber: pageNum,
          dataUrl: canvas.toDataURL('image/jpeg', 0.92),
          fileName: `${baseName}-page-${pageNum}.jpg`,
        });

        page.cleanup();
      }

      setPages(rendered);
      setStatusMsg(`Converted ${rendered.length} ${rendered.length === 1 ? 'page' : 'pages'} to JPG.`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to render PDF pages.';
      setErrorMsg(
        message.toLowerCase().includes('password') || message.toLowerCase().includes('encrypt')
          ? 'This PDF is password-protected. Please unlock it first.'
          : `Could not convert PDF to JPG: ${message}`
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileSelected = async (incoming: File[]) => {
    const selected = incoming[0];
    if (!selected) return;
    setFile(selected);
    await convertPdfToImages(selected, scale);
  };

  const handleScaleChange = async (newScale: number) => {
    setScale(newScale);
    if (file) {
      await convertPdfToImages(file, newScale);
    }
  };

  const handleDownloadAll = async () => {
    for (const item of pages) {
      triggerDataUrlDownload(item.dataUrl, item.fileName);
      await new Promise((resolve) => setTimeout(resolve, 140));
    }
  };

  const handleReset = () => {
    setFile(null);
    setPages([]);
    setScale(1.5);
    setErrorMsg(null);
    setStatusMsg(null);
    setIsProcessing(false);
  };

  if (!file) {
    return (
      <PDFUploader
        accept="application/pdf,.pdf"
        multiple={false}
        buttonLabel="Select PDF for JPG Conversion"
        helperText="Drag and drop a PDF file here to convert pages into JPG images"
        onFilesChange={handleFileSelected}
      />
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Top Info & Quality Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-slate-900">{file.name}</p>
          <p className="text-xs text-slate-500">
            {formatFileSize(file.size)} &bull; {pages.length} {pages.length === 1 ? 'page' : 'pages'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
            <button
              type="button"
              onClick={() => handleScaleChange(1)}
              className={`rounded-md px-2.5 py-1 font-semibold cursor-pointer ${
                scale === 1 ? 'bg-sky-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Normal
            </button>
            <button
              type="button"
              onClick={() => handleScaleChange(1.5)}
              className={`rounded-md px-2.5 py-1 font-semibold cursor-pointer ${
                scale === 1.5 ? 'bg-sky-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              High (1.5x)
            </button>
            <button
              type="button"
              onClick={() => handleScaleChange(2)}
              className={`rounded-md px-2.5 py-1 font-semibold cursor-pointer ${
                scale === 2 ? 'bg-sky-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Ultra (2x)
            </button>
          </div>

          {pages.length > 1 && (
            <button
              type="button"
              onClick={handleDownloadAll}
              disabled={isProcessing}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-sky-700 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download All ({pages.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Change File</span>
          </button>
        </div>
      </div>

      {/* Loading Indicator */}
      {isProcessing && (
        <div className="flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white py-10 text-sm font-semibold text-slate-700">
          <Loader2 className="h-5 w-5 animate-spin text-sky-600" />
          <span>Rendering PDF pages into JPG images...</span>
        </div>
      )}

      {/* Rendered Pages Grid */}
      {!isProcessing && pages.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {pages.map((page) => (
            <div
              key={page.pageNumber}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
            >
              <div className="flex h-52 items-center justify-center overflow-hidden rounded-lg bg-slate-100 p-2">
                <img
                  src={page.dataUrl}
                  alt={`Page ${page.pageNumber}`}
                  className="max-h-full max-w-full object-contain shadow-xs"
                />
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <ImageIcon className="h-3.5 w-3.5 text-sky-600" />
                  Page {page.pageNumber}
                </span>

                <button
                  type="button"
                  onClick={() => triggerDataUrlDownload(page.dataUrl, page.fileName)}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>JPG</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {statusMsg && !isProcessing && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{statusMsg}</span>
        </div>
      )}
    </div>
  );
}