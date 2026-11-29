'use client';

import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import {
  FileText,
  Unlock,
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

export default function UnlockPDF() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [doneFileName, setDoneFileName] = useState<string | null>(null);

  const handleFileSelected = (incoming: File[]) => {
    const selected = incoming[0];
    if (!selected) return;
    setFile(selected);
    setErrorMsg(null);
    setDoneFileName(null);
  };

  const handleReset = () => {
    setFile(null);
    setErrorMsg(null);
    setDoneFileName(null);
    setIsProcessing(false);
  };

  const handleUnlock = async () => {
    if (!file) return;

    setIsProcessing(true);
    setErrorMsg(null);
    setDoneFileName(null);

    try {
      const buffer = await file.arrayBuffer();
      const loadedDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
      const indices = loadedDoc.getPageIndices();

      if (indices.length === 0) {
        throw new Error('No pages could be read from this PDF.');
      }

      const unlockedDoc = await PDFDocument.create();
      const copiedPages = await unlockedDoc.copyPages(loadedDoc, indices);
      copiedPages.forEach((p) => unlockedDoc.addPage(p));

      const outputBytes = await unlockedDoc.save();
      const baseName = getCleanBaseName(file.name, 'unlocked-pdf');
      const outputName = `${baseName}-unlocked.pdf`;

      downloadProcessedFile(outputBytes, outputName, 'application/pdf');
      setDoneFileName(outputName);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to unlock PDF.';
      setErrorMsg(
        message.toLowerCase().includes('encrypt') || message.toLowerCase().includes('password')
          ? 'This file uses strong open-password encryption that browser-only pdf-lib cannot decrypt.'
          : `Could not unlock PDF: ${message}`
      );
    } finally {
      setIsProcessing(false);
    }
  };

  if (!file) {
    return (
      <PDFUploader
        accept="application/pdf,.pdf"
        multiple={false}
        buttonLabel="Select PDF to Unlock"
        helperText="Drag and drop a restricted or protected PDF file here"
        onFilesChange={handleFileSelected}
      />
    );
  }

  return (
    <div className="w-full max-w-xl mx-auto space-y-6">
      {/* File Info */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-700">
            <FileText className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">{file.name}</p>
            <p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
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

      {/* Action Button */}
      <div className="flex flex-col items-center pt-1">
        <button
          type="button"
          onClick={handleUnlock}
          disabled={isProcessing}
          className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-orange-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-orange-700 disabled:opacity-50 transition-all cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Unlocking PDF...</span>
            </>
          ) : (
            <>
              <Unlock className="h-5 w-5" />
              <span>Unlock &amp; Download PDF</span>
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
          <span>Processed and downloaded {doneFileName}.</span>
        </div>
      )}
    </div>
  );
}