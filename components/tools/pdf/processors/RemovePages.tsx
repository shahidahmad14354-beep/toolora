'use client';

import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import {
  FileText,
  Trash2,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import PDFUploader from '../PDFUploader';

const downloadProcessedFile = (data: Uint8Array, filename: string, mimeType: string) => {
  const blob = new Blob([new Uint8Array(data)], { type: mimeType });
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

function parsePagesToRemove(input: string, totalPages: number): Set<number> {
  const removeIndices = new Set<number>();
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
        removeIndices.add(p - 1);
      }
    } else {
      const pageNum = Number(part);
      if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > totalPages) {
        throw new Error(`Invalid page "${part}". Use numbers between 1 and ${totalPages}.`);
      }
      removeIndices.add(pageNum - 1);
    }
  }

  return removeIndices;
}

export default function RemovePages() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [pagesInput, setPagesInput] = useState<string>('');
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
      setPagesInput('');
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
    setPagesInput('');
    setErrorMsg(null);
    setStatusMsg(null);
    setIsProcessing(false);
  };

  const handleRemovePages = async () => {
    if (!file || pageCount === 0) return;

    setIsProcessing(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const removeSet = parsePagesToRemove(pagesInput, pageCount);

      if (removeSet.size === 0) {
        throw new Error('Please enter at least one page number or range to remove.');
      }

      if (removeSet.size >= pageCount) {
        throw new Error('You cannot remove every page from a PDF. At least 1 page must remain.');
      }

      const buffer = await file.arrayBuffer();
      const sourcePdf = await PDFDocument.load(buffer);
      const keepIndices = sourcePdf
        .getPageIndices()
        .filter((idx) => !removeSet.has(idx));

      const updatedPdf = await PDFDocument.create();
      const copiedPages = await updatedPdf.copyPages(sourcePdf, keepIndices);
      copiedPages.forEach((p) => updatedPdf.addPage(p));

      const bytes = await updatedPdf.save();
      const baseName = getCleanBaseName(file.name, 'trimmed-pdf');
      downloadProcessedFile(bytes, `${baseName}-pages-removed.pdf`, 'application/pdf');
      setStatusMsg(
        `Removed ${removeSet.size} ${removeSet.size === 1 ? 'page' : 'pages'}. ${keepIndices.length} pages remaining.`
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to remove pages.';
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
        buttonLabel="Select PDF to Remove Pages"
        helperText="Drag and drop a PDF file here to delete pages"
        onFilesChange={handleFileSelected}
      />
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* File Info */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-700">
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
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Change File</span>
        </button>
      </div>

      {/* Pages Input */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
        <label htmlFor="remove-pages-input" className="block text-sm font-semibold text-slate-800">
          Page Numbers to Delete (1 to {pageCount})
        </label>
        <input
          id="remove-pages-input"
          type="text"
          value={pagesInput}
          onChange={(e) => setPagesInput(e.target.value)}
          placeholder="Example: 2, 4-6"
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
        />
        <p className="text-xs text-slate-500">
          Enter individual page numbers or ranges separated by commas. At least 1 page must stay.
        </p>
      </div>

      {/* Action Button */}
      <div className="flex flex-col items-center pt-1">
        <button
          type="button"
          onClick={handleRemovePages}
          disabled={isProcessing}
          className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-red-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-red-700 disabled:opacity-50 transition-all cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Removing Pages...</span>
            </>
          ) : (
            <>
              <Trash2 className="h-5 w-5" />
              <span>Remove Pages &amp; Download</span>
            </>
          )}
        </button>
      </div>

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