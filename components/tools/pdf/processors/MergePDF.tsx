'use client';

import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import {
  FileText,
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  Download,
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

const formatFileSize = (size: number) => {
  if (size <= 0) return '0 B';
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

export default function MergePDF() {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [doneCount, setDoneCount] = useState<number | null>(null);

  const handleAddFiles = (incoming: File[]) => {
    setErrorMsg(null);
    setDoneCount(null);
    setFiles((prev) => {
      const existingKeys = new Set(prev.map((f) => `${f.name}-${f.size}-${f.lastModified}`));
      const uniqueNew = incoming.filter(
        (f) => !existingKeys.has(`${f.name}-${f.size}-${f.lastModified}`)
      );
      return [...prev, ...uniqueNew];
    });
  };

  const moveFile = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= files.length) return;
    setFiles((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[target];
      copy[target] = temp;
      return copy;
    });
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleReset = () => {
    setFiles([]);
    setErrorMsg(null);
    setDoneCount(null);
    setIsProcessing(false);
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      setErrorMsg('Please add at least 2 PDF files to merge.');
      return;
    }

    setIsProcessing(true);
    setErrorMsg(null);
    setDoneCount(null);

    try {
      const mergedPdf = await PDFDocument.create();

      for (const file of files) {
        const buffer = await file.arrayBuffer();
        const sourcePdf = await PDFDocument.load(buffer, { ignoreEncryption: false });
        const pageIndices = sourcePdf.getPageIndices();
        const copiedPages = await mergedPdf.copyPages(sourcePdf, pageIndices);
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }

      const outputBytes = await mergedPdf.save();
      downloadProcessedFile(outputBytes, 'toolora-merged.pdf', 'application/pdf');
      setDoneCount(mergedPdf.getPageCount());
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to merge PDF files.';
      setErrorMsg(
        message.toLowerCase().includes('encrypt') || message.toLowerCase().includes('password')
          ? 'One of the PDFs is password-protected. Please unlock it first before merging.'
          : `Could not merge PDFs: ${message}`
      );
    } finally {
      setIsProcessing(false);
    }
  };

  if (files.length === 0) {
    return (
      <PDFUploader
        accept="application/pdf,.pdf"
        multiple
        maxFiles={30}
        buttonLabel="Select PDF Files to Merge"
        helperText="Drag and drop multiple PDFs here or choose files"
        onFilesChange={handleAddFiles}
      />
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
        <div className="text-sm font-semibold text-slate-800">
          {files.length} PDF {files.length === 1 ? 'file' : 'files'} selected
        </div>

        <div className="flex items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
            <Plus className="h-3.5 w-3.5" />
            <span>Add More PDFs</span>
            <input
              type="file"
              accept="application/pdf,.pdf"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files) {
                  handleAddFiles(Array.from(e.target.files));
                }
                e.target.value = '';
              }}
            />
          </label>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Ordered File List */}
      <div className="space-y-2.5">
        {files.map((file, idx) => (
          <div
            key={`${file.name}-${file.size}-${file.lastModified}-${idx}`}
            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-xs font-bold text-rose-600">
                {idx + 1}
              </span>
              <FileText className="h-5 w-5 shrink-0 text-rose-500" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{file.name}</p>
                <p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => moveFile(idx, -1)}
                disabled={idx === 0}
                title="Move up"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => moveFile(idx, 1)}
                disabled={idx === files.length - 1}
                title="Move down"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => removeFile(idx)}
                title="Remove file"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Merge Trigger */}
      <div className="pt-2 flex flex-col items-center">
        <button
          type="button"
          onClick={handleMerge}
          disabled={isProcessing || files.length < 2}
          className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-rose-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-rose-700 disabled:opacity-50 transition-all cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Merging PDFs...</span>
            </>
          ) : (
            <>
              <Download className="h-5 w-5" />
              <span>Merge &amp; Download PDF</span>
            </>
          )}
        </button>
        {files.length < 2 && (
          <p className="mt-2 text-xs text-slate-500">Add at least 2 PDF files to enable merging.</p>
        )}
      </div>

      {/* Feedback Banners */}
      {errorMsg && (
        <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {doneCount !== null && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>Merged {files.length} PDFs ({doneCount} total pages) and started download.</span>
        </div>
      )}
    </div>
  );
}