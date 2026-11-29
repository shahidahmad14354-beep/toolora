'use client';

import React, { useState } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import {
  FileText,
  RotateCw,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import PDFUploader from '../PDFUploader';

type RotateAngle = 90 | 180 | 270;
type RotateScope = 'all' | 'custom';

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

function parsePageList(input: string, totalPages: number): Set<number> {
  const indices = new Set<number>();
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
        throw new Error(`Invalid range "${part}". Enter pages between 1 and ${totalPages}.`);
      }
      for (let p = start; p <= end; p++) {
        indices.add(p - 1);
      }
    } else {
      const pageNum = Number(part);
      if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > totalPages) {
        throw new Error(`Invalid page "${part}". Enter pages between 1 and ${totalPages}.`);
      }
      indices.add(pageNum - 1);
    }
  }

  return indices;
}

export default function RotatePDF() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [angle, setAngle] = useState<RotateAngle>(90);
  const [scope, setScope] = useState<RotateScope>('all');
  const [customPages, setCustomPages] = useState<string>('1');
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
      setFile(selected);
      setPageCount(pdfDoc.getPageCount());
      setCustomPages('1');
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
    setAngle(90);
    setScope('all');
    setCustomPages('1');
    setErrorMsg(null);
    setStatusMsg(null);
    setIsProcessing(false);
  };

  const handleRotate = async () => {
    if (!file || pageCount === 0) return;

    setIsProcessing(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const buffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(buffer);
      const pages = pdfDoc.getPages();

      const targetIndices =
        scope === 'all'
          ? new Set<number>(pages.map((_, idx) => idx))
          : parsePageList(customPages, pages.length);

      if (targetIndices.size === 0) {
        throw new Error('Please specify at least one page to rotate.');
      }

      targetIndices.forEach((index) => {
        const page = pages[index];
        const currentRotation = page.getRotation().angle;
        page.setRotation(degrees((currentRotation + angle) % 360));
      });

      const bytes = await pdfDoc.save();
      const baseName = getCleanBaseName(file.name, 'rotated-pdf');
      downloadProcessedFile(bytes, `${baseName}-rotated-${angle}deg.pdf`, 'application/pdf');
      setStatusMsg(
        `Rotated ${targetIndices.size} ${targetIndices.size === 1 ? 'page' : 'pages'} by ${angle}° clockwise.`
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to rotate PDF.';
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
        buttonLabel="Select PDF to Rotate"
        helperText="Drag and drop a PDF file here to rotate pages"
        onFilesChange={handleFileSelected}
      />
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* File Info */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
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

      {/* Angle Selector */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <p className="text-sm font-semibold text-slate-800">Rotation Angle (Clockwise)</p>
        <div className="grid grid-cols-3 gap-3">
          {([90, 180, 270] as RotateAngle[]).map((deg) => (
            <button
              key={deg}
              type="button"
              onClick={() => setAngle(deg)}
              className={`rounded-xl border py-3 text-sm font-bold transition-all cursor-pointer ${
                angle === deg
                  ? 'border-teal-600 bg-teal-50 text-teal-700 ring-2 ring-teal-500/20'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {deg}&deg;
            </button>
          ))}
        </div>
      </div>

      {/* Scope Selector */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <p className="text-sm font-semibold text-slate-800">Which Pages?</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setScope('all')}
            className={`rounded-xl border p-3 text-left text-sm font-semibold transition-all cursor-pointer ${
              scope === 'all'
                ? 'border-teal-600 bg-teal-50/60 text-teal-900'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            All Pages ({pageCount})
          </button>
          <button
            type="button"
            onClick={() => setScope('custom')}
            className={`rounded-xl border p-3 text-left text-sm font-semibold transition-all cursor-pointer ${
              scope === 'custom'
                ? 'border-teal-600 bg-teal-50/60 text-teal-900'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Specific Pages or Ranges
          </button>
        </div>

        {scope === 'custom' && (
          <div className="pt-2">
            <label htmlFor="rotate-pages-input" className="block text-xs font-semibold text-slate-600 mb-1">
              Pages to Rotate (1 to {pageCount}, e.g., 1, 3-5)
            </label>
            <input
              id="rotate-pages-input"
              type="text"
              value={customPages}
              onChange={(e) => setCustomPages(e.target.value)}
              placeholder="e.g. 1, 3-5"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
          </div>
        )}
      </div>

      {/* Action Button */}
      <div className="flex flex-col items-center pt-1">
        <button
          type="button"
          onClick={handleRotate}
          disabled={isProcessing}
          className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-teal-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-teal-700 disabled:opacity-50 transition-all cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Rotating PDF...</span>
            </>
          ) : (
            <>
              <RotateCw className="h-5 w-5" />
              <span>Rotate &amp; Download PDF</span>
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