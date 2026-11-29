'use client';

import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import {
  FileText,
  ArrowUp,
  ArrowDown,
  Copy,
  Trash2,
  FolderKanban,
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

export default function OrganizePDF() {
  const [file, setFile] = useState<File | null>(null);
  // Each item stores the 0-based original page index
  const [pageOrder, setPageOrder] = useState<number[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [doneFileName, setDoneFileName] = useState<string | null>(null);

  const handleFileSelected = async (incoming: File[]) => {
    const selected = incoming[0];
    if (!selected) return;

    setErrorMsg(null);
    setDoneFileName(null);

    try {
      const buffer = await selected.arrayBuffer();
      const pdfDoc = await PDFDocument.load(buffer);
      const count = pdfDoc.getPageCount();
      setFile(selected);
      setPageOrder(Array.from({ length: count }, (_, idx) => idx));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to read PDF.';
      setErrorMsg(
        message.toLowerCase().includes('encrypt') || message.toLowerCase().includes('password')
          ? 'This PDF is password-protected. Please unlock it first.'
          : `Could not open PDF: ${message}`
      );
    }
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= pageOrder.length) return;
    setPageOrder((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[target];
      copy[target] = temp;
      return copy;
    });
  };

  const duplicateItem = (index: number) => {
    setPageOrder((prev) => {
      const copy = [...prev];
      copy.splice(index + 1, 0, prev[index]);
      return copy;
    });
  };

  const removeItem = (index: number) => {
    if (pageOrder.length <= 1) {
      setErrorMsg('A PDF must keep at least 1 page.');
      return;
    }
    setErrorMsg(null);
    setPageOrder((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleReset = () => {
    setFile(null);
    setPageOrder([]);
    setErrorMsg(null);
    setDoneFileName(null);
    setIsProcessing(false);
  };

  const handleSaveOrganized = async () => {
    if (!file || pageOrder.length === 0) return;

    setIsProcessing(true);
    setErrorMsg(null);
    setDoneFileName(null);

    try {
      const buffer = await file.arrayBuffer();
      const sourcePdf = await PDFDocument.load(buffer);
      const outputPdf = await PDFDocument.create();

      const copiedPages = await outputPdf.copyPages(sourcePdf, pageOrder);
      copiedPages.forEach((p) => outputPdf.addPage(p));

      const outputBytes = await outputPdf.save();
      const baseName = getCleanBaseName(file.name, 'organized-pdf');
      const outputName = `${baseName}-organized.pdf`;

      downloadProcessedFile(outputBytes, outputName, 'application/pdf');
      setDoneFileName(outputName);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to organize PDF pages.';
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
        buttonLabel="Select PDF to Organize"
        helperText="Drag and drop a PDF file here to reorder, duplicate, or remove pages"
        onFilesChange={handleFileSelected}
      />
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {/* File Info */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
            <FileText className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">{file.name}</p>
            <p className="text-xs text-slate-500">
              {formatFileSize(file.size)} &bull; {pageOrder.length}{' '}
              {pageOrder.length === 1 ? 'page' : 'pages'} in output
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

      {/* Page Sequence List */}
      <div className="space-y-2">
        {pageOrder.map((origIndex, posIndex) => (
          <div
            key={`${origIndex}-${posIndex}`}
            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-2xs"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-50 text-xs font-bold text-teal-700">
                {posIndex + 1}
              </span>
              <span className="text-sm font-semibold text-slate-800">
                Original Page {origIndex + 1}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => moveItem(posIndex, -1)}
                disabled={posIndex === 0}
                title="Move up"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => moveItem(posIndex, 1)}
                disabled={posIndex === pageOrder.length - 1}
                title="Move down"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => duplicateItem(posIndex)}
                title="Duplicate page"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-teal-50 hover:text-teal-700 cursor-pointer"
              >
                <Copy className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => removeItem(posIndex)}
                title="Remove page"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Save Button */}
      <div className="flex flex-col items-center pt-1">
        <button
          type="button"
          onClick={handleSaveOrganized}
          disabled={isProcessing}
          className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-teal-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-teal-700 disabled:opacity-50 transition-all cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Saving Organized PDF...</span>
            </>
          ) : (
            <>
              <FolderKanban className="h-5 w-5" />
              <span>Save &amp; Download PDF</span>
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

      {doneFileName && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>Saved and downloaded {doneFileName}.</span>
        </div>
      )}
    </div>
  );
}