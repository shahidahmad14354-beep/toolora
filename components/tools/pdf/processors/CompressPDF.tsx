'use client';

import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import {
  FileText,
  FileArchive,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import PDFUploader from '../PDFUploader';

type CompressionLevel = 'standard' | 'maximum';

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

export default function CompressPDF() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [level, setLevel] = useState<CompressionLevel>('standard');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resultInfo, setResultInfo] = useState<{
    originalSize: number;
    outputSize: number;
  } | null>(null);

  const handleFileSelected = async (incoming: File[]) => {
    const selected = incoming[0];
    if (!selected) return;

    setErrorMsg(null);
    setResultInfo(null);

    try {
      const buffer = await selected.arrayBuffer();
      const pdfDoc = await PDFDocument.load(buffer);
      setFile(selected);
      setPageCount(pdfDoc.getPageCount());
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
    setLevel('standard');
    setErrorMsg(null);
    setResultInfo(null);
    setIsProcessing(false);
  };

  const handleCompress = async () => {
    if (!file) return;

    setIsProcessing(true);
    setErrorMsg(null);
    setResultInfo(null);

    try {
      const buffer = await file.arrayBuffer();
      const sourcePdf = await PDFDocument.load(buffer);

      // Copy pages into a fresh PDFDocument to drop unreferenced objects and rebuild cleanly
      const compressedPdf = await PDFDocument.create();
      const copiedPages = await compressedPdf.copyPages(sourcePdf, sourcePdf.getPageIndices());
      copiedPages.forEach((p) => compressedPdf.addPage(p));

      if (level === 'maximum') {
        compressedPdf.setTitle('');
        compressedPdf.setAuthor('');
        compressedPdf.setSubject('');
        compressedPdf.setKeywords([]);
        compressedPdf.setProducer('Toolora');
        compressedPdf.setCreator('Toolora PDF');
      }

      const outputBytes = await compressedPdf.save({
        useObjectStreams: true,
        addDefaultPage: false,
        objectsPerTick: level === 'maximum' ? 100 : 50,
      });

      const baseName = getCleanBaseName(file.name, 'compressed-pdf');
      downloadProcessedFile(outputBytes, `${baseName}-compressed.pdf`, 'application/pdf');

      setResultInfo({
        originalSize: file.size,
        outputSize: outputBytes.byteLength,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to compress PDF.';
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
        buttonLabel="Select PDF to Compress"
        helperText="Drag and drop a PDF file here to optimize its size"
        onFilesChange={handleFileSelected}
      />
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* File Summary */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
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

      {/* Optimization Level */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setLevel('standard')}
          className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
            level === 'standard'
              ? 'border-emerald-600 bg-emerald-50/50 ring-2 ring-emerald-500/20'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <p className="text-sm font-bold text-slate-900">Standard Optimization</p>
          <p className="mt-1 text-xs text-slate-500">
            Packs object streams cleanly while keeping document metadata intact.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setLevel('maximum')}
          className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
            level === 'maximum'
              ? 'border-emerald-600 bg-emerald-50/50 ring-2 ring-emerald-500/20'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <p className="text-sm font-bold text-slate-900">Aggressive Cleanup</p>
          <p className="mt-1 text-xs text-slate-500">
            Rebuilds page tree and clears extra document metadata fields.
          </p>
        </button>
      </div>

      {/* Compress Button */}
      <div className="flex flex-col items-center pt-1">
        <button
          type="button"
          onClick={handleCompress}
          disabled={isProcessing}
          className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-emerald-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-emerald-700 disabled:opacity-50 transition-all cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Compressing PDF...</span>
            </>
          ) : (
            <>
              <FileArchive className="h-5 w-5" />
              <span>Compress &amp; Download PDF</span>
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

      {resultInfo && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-900">
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>PDF processed and downloaded!</span>
          </div>
          <p className="mt-1 text-xs text-emerald-800">
            Original: <strong>{formatFileSize(resultInfo.originalSize)}</strong> &rarr; Output:{' '}
            <strong>{formatFileSize(resultInfo.outputSize)}</strong>
          </p>
        </div>
      )}
    </div>
  );
}