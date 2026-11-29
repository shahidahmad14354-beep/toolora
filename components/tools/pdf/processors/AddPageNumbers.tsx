'use client';

import React, { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  FileText,
  Hash,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import PDFUploader from '../PDFUploader';

type NumberPosition = 'bottom-center' | 'bottom-right' | 'top-right';
type NumberFormat = 'number' | 'page-of-total';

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

export default function AddPageNumbers() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [position, setPosition] = useState<NumberPosition>('bottom-center');
  const [format, setFormat] = useState<NumberFormat>('page-of-total');
  const [startNumber, setStartNumber] = useState<number>(1);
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
      setFile(selected);
      setPageCount(pdfDoc.getPageCount());
      setStartNumber(1);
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
    setPosition('bottom-center');
    setFormat('page-of-total');
    setStartNumber(1);
    setErrorMsg(null);
    setDoneFileName(null);
    setIsProcessing(false);
  };

  const handleAddNumbers = async () => {
    if (!file) return;

    const safeStart = Number.isInteger(startNumber) && startNumber >= 1 ? startNumber : 1;

    setIsProcessing(true);
    setErrorMsg(null);
    setDoneFileName(null);

    try {
      const buffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(buffer);
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const pages = pdfDoc.getPages();
      const total = pages.length;
      const fontSize = 11;
      const margin = 28;

      pages.forEach((page, index) => {
        const { width, height } = page.getSize();
        const displayNum = safeStart + index;
        const label =
          format === 'page-of-total'
            ? `Page ${displayNum} of ${safeStart + total - 1}`
            : `${displayNum}`;

        const textWidth = font.widthOfTextAtSize(label, fontSize);

        let x = (width - textWidth) / 2;
        let y = margin;

        if (position === 'bottom-right') {
          x = width - textWidth - margin;
          y = margin;
        } else if (position === 'top-right') {
          x = width - textWidth - margin;
          y = height - margin - fontSize;
        }

        page.drawText(label, {
          x,
          y,
          size: fontSize,
          font,
          color: rgb(0.3, 0.33, 0.39),
        });
      });

      const outputBytes = await pdfDoc.save();
      const baseName = getCleanBaseName(file.name, 'numbered-pdf');
      const outputName = `${baseName}-numbered.pdf`;

      downloadProcessedFile(outputBytes, outputName, 'application/pdf');
      setDoneFileName(outputName);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add page numbers.';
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
        buttonLabel="Select PDF to Number Pages"
        helperText="Drag and drop a PDF file here to add page numbers"
        onFilesChange={handleFileSelected}
      />
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {/* File Info */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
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

      {/* Options */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
          <label htmlFor="page-num-position" className="block text-xs font-bold text-slate-700">
            Position
          </label>
          <select
            id="page-num-position"
            value={position}
            onChange={(e) => setPosition(e.target.value as NumberPosition)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          >
            <option value="bottom-center">Bottom Center</option>
            <option value="bottom-right">Bottom Right</option>
            <option value="top-right">Top Right</option>
          </select>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
          <label htmlFor="page-num-format" className="block text-xs font-bold text-slate-700">
            Number Format
          </label>
          <select
            id="page-num-format"
            value={format}
            onChange={(e) => setFormat(e.target.value as NumberFormat)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          >
            <option value="page-of-total">Page 1 of N</option>
            <option value="number">1, 2, 3...</option>
          </select>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
          <label htmlFor="page-num-start" className="block text-xs font-bold text-slate-700">
            Start At
          </label>
          <input
            id="page-num-start"
            type="number"
            min={1}
            value={startNumber}
            onChange={(e) => setStartNumber(Math.max(1, Number(e.target.value) || 1))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>
      </div>

      {/* Action */}
      <div className="flex flex-col items-center pt-1">
        <button
          type="button"
          onClick={handleAddNumbers}
          disabled={isProcessing}
          className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-blue-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-blue-700 disabled:opacity-50 transition-all cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Adding Page Numbers...</span>
            </>
          ) : (
            <>
              <Hash className="h-5 w-5" />
              <span>Add Page Numbers &amp; Download</span>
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
          <span>Added page numbers and downloaded {doneFileName}.</span>
        </div>
      )}
    </div>
  );
}