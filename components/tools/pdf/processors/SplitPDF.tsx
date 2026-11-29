'use client';

import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';
import {
  FileText,
  Scissors,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import PDFUploader from '../PDFUploader';

type SplitMode = 'range' | 'all-pages';

const downloadProcessedFile = (data: Uint8Array | Blob, filename: string, mimeType: string) => {
  const blob =
    data instanceof Blob
      ? data
      : new Blob([new Uint8Array(data)], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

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

/**
 * Parses a page range string like "1-3, 5, 7-8" into 0-based page indices.
 */
function parsePageRanges(input: string, totalPages: number): number[] {
  const resultSet = new Set<number>();
  const parts = input
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  for (const part of parts) {
    if (part.includes('-')) {
      const [startStr, endStr] = part.split('-').map((s) => s.trim());
      const start = Number(startStr);
      const end = Number(endStr);
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 1 ||
        end < start ||
        end > totalPages
      ) {
        throw new Error(`Invalid range "${part}". Use numbers between 1 and ${totalPages}.`);
      }
      for (let p = start; p <= end; p++) {
        resultSet.add(p - 1);
      }
    } else {
      const pageNum = Number(part);
      if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > totalPages) {
        throw new Error(`Invalid page "${part}". Use numbers between 1 and ${totalPages}.`);
      }
      resultSet.add(pageNum - 1);
    }
  }

  return Array.from(resultSet).sort((a, b) => a - b);
}

export default function SplitPDF() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [mode, setMode] = useState<SplitMode>('range');
  const [rangeInput, setRangeInput] = useState<string>('1-1');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleFileSelected = async (incoming: File[]) => {
    const selected = incoming[0];
    if (!selected) return;

    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const buffer = await selected.arrayBuffer();
      const pdfDoc = await PDFDocument.load(buffer);
      const count = pdfDoc.getPageCount();
      setFile(selected);
      setPageCount(count);
      setRangeInput(count > 1 ? `1-${Math.min(2, count)}` : '1');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to read PDF.';
      setErrorMsg(
        message.toLowerCase().includes('encrypt') || message.toLowerCase().includes('password')
          ? 'This PDF is password-protected. Please unlock it first.'
          : `Could not open PDF: ${message}`
      );
    }
  };

  const handleReset = () => {
    setFile(null);
    setPageCount(0);
    setMode('range');
    setRangeInput('1-1');
    setErrorMsg(null);
    setStatusMsg(null);
    setIsProcessing(false);
  };

  const handleSplit = async () => {
    if (!file || pageCount === 0) return;

    setIsProcessing(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const buffer = await file.arrayBuffer();
      const sourcePdf = await PDFDocument.load(buffer);
      const baseName = getCleanBaseName(file.name, 'split-pdf');

      if (mode === 'range') {
        const indices = parsePageRanges(rangeInput, pageCount);
        if (indices.length === 0) {
          throw new Error('Please enter at least one valid page number or range.');
        }

        const extractedPdf = await PDFDocument.create();
        const copiedPages = await extractedPdf.copyPages(sourcePdf, indices);
        copiedPages.forEach((p) => extractedPdf.addPage(p));

        const bytes = await extractedPdf.save();
        downloadProcessedFile(bytes, `${baseName}-extracted.pdf`, 'application/pdf');
        setStatusMsg(`Extracted ${indices.length} page(s) into ${baseName}-extracted.pdf.`);
      } else {
        const zip = new JSZip();
        const folderName = `${baseName}-pages`;
        const pageFolder = zip.folder(folderName);

        for (let i = 0; i < pageCount; i++) {
          const singlePagePdf = await PDFDocument.create();
          const [copied] = await singlePagePdf.copyPages(sourcePdf, [i]);
          singlePagePdf.addPage(copied);
          const bytes = await singlePagePdf.save();
          const pageFileName = `${baseName}-page-${i + 1}.pdf`;

          if (pageFolder) {
            pageFolder.file(pageFileName, bytes);
          } else {
            zip.file(`${folderName}/${pageFileName}`, bytes);
          }
        }

        const zipBlob = await zip.generateAsync({ type: 'blob' });
        downloadProcessedFile(zipBlob, `${folderName}.zip`, 'application/zip');
        setStatusMsg(
          `Bundled all ${pageCount} PDF pages inside folder "${folderName}" in ${folderName}.zip.`
        );
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to split PDF.';
      setErrorMsg(message);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!file) {
    return (
      <PDFUploader
        accept="application/pdf,.pdf"
        multiple={false}
        buttonLabel="Select PDF to Split"
        helperText="Drag and drop a PDF file here to split pages"
        onFilesChange={handleFileSelected}
      />
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {/* File Summary Bar */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <FileText className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">{file.name}</p>
            <p className="text-xs text-slate-500">
              {formatFileSize(file.size)} &bull; {pageCount} {pageCount === 1 ? 'page' : 'pages'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Change File</span>
        </button>
      </div>

      {/* Mode Selection */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setMode('range')}
          className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
            mode === 'range'
              ? 'border-amber-500 bg-amber-50/50 ring-2 ring-amber-500/20'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <p className="text-sm font-bold text-slate-900">Extract Page Range</p>
          <p className="mt-1 text-xs text-slate-500">
            Save selected pages or ranges (e.g. 1-3, 5) as one PDF.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setMode('all-pages')}
          className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
            mode === 'all-pages'
              ? 'border-amber-500 bg-amber-50/50 ring-2 ring-amber-500/20'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <p className="text-sm font-bold text-slate-900">Split Every Page (ZIP Folder)</p>
          <p className="mt-1 text-xs text-slate-500">
            Put all {pageCount} page PDFs into one folder inside a single .ZIP download.
          </p>
        </button>
      </div>

      {/* Range Input */}
      {mode === 'range' && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
          <label htmlFor="split-range-input" className="block text-sm font-semibold text-slate-800">
            Pages to Extract (1 to {pageCount})
          </label>
          <input
            id="split-range-input"
            type="text"
            value={rangeInput}
            onChange={(e) => setRangeInput(e.target.value)}
            placeholder="Example: 1-3, 5"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          />
          <p className="text-xs text-slate-500">
            Separate individual pages or ranges with commas.
          </p>
        </div>
      )}

      {/* Action Button */}
      <div className="flex flex-col items-center pt-1">
        <button
          type="button"
          onClick={handleSplit}
          disabled={isProcessing}
          className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-amber-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-amber-700 disabled:opacity-50 transition-all cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>{mode === 'all-pages' ? 'Creating ZIP Folder...' : 'Splitting PDF...'}</span>
            </>
          ) : (
            <>
              <Scissors className="h-5 w-5" />
              <span>
                {mode === 'range'
                  ? 'Extract & Download PDF'
                  : 'Split All Pages into ZIP Folder'}
              </span>
            </>
          )}
        </button>
      </div>

      {/* Status / Error */}
      {errorMsg && (
        <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {statusMsg && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{statusMsg}</span>
        </div>
      )}
    </div>
  );
}