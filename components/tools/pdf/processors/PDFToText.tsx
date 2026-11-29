'use client';

import React, { useState } from 'react';
import {
  FileText,
  Download,
  Copy,
  Check,
  RotateCcw,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import PDFUploader from '../PDFUploader';

const downloadTextFile = (text: string, fileName: string) => {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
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

async function loadClientPdfJs() {
  if (typeof window === 'undefined') {
    throw new Error('Text extraction can only run in the browser.');
  }
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
  return pdfjs;
}

export default function PDFToText() {
  const [file, setFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState<string>('');
  const [pageCount, setPageCount] = useState<number>(0);
  const [copied, setCopied] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileSelected = async (incoming: File[]) => {
    const selected = incoming[0];
    if (!selected) return;

    setFile(selected);
    setExtractedText('');
    setPageCount(0);
    setCopied(false);
    setErrorMsg(null);
    setIsProcessing(true);

    try {
      const pdfjs = await loadClientPdfJs();
      const bytes = new Uint8Array(await selected.arrayBuffer());
      const pdfDoc = await pdfjs.getDocument({ data: bytes }).promise;
      setPageCount(pdfDoc.numPages);

      const pageChunks: string[] = [];

      for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
        const page = await pdfDoc.getPage(pageNum);
        const content = await page.getTextContent();

        const lines: string[] = [];
        let currentLine = '';

        for (const item of content.items) {
          if ('str' in item) {
            currentLine += item.str;
            if ('hasEOL' in item && item.hasEOL) {
              lines.push(currentLine.trim());
              currentLine = '';
            } else if (!currentLine.endsWith(' ') && item.str.length > 0) {
              currentLine += ' ';
            }
          }
        }

        if (currentLine.trim().length > 0) {
          lines.push(currentLine.trim());
        }

        const pageText = lines.filter(Boolean).join('\n');
        pageChunks.push(`--- Page ${pageNum} ---\n${pageText || '[No selectable text on this page]'}`);
        page.cleanup();
      }

      setExtractedText(pageChunks.join('\n\n'));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to extract text from PDF.';
      setErrorMsg(
        message.toLowerCase().includes('password') || message.toLowerCase().includes('encrypt')
          ? 'This PDF is password-protected. Please unlock it first.'
          : `Could not extract text: ${message}`
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopy = async () => {
    if (!extractedText) return;
    try {
      await navigator.clipboard.writeText(extractedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMsg('Clipboard permission denied. You can select and copy directly from the text box.');
    }
  };

  const handleDownloadTxt = () => {
    if (!file || !extractedText) return;
    const baseName = getCleanBaseName(file.name, 'extracted-text');
    downloadTextFile(extractedText, `${baseName}.txt`);
  };

  const handleReset = () => {
    setFile(null);
    setExtractedText('');
    setPageCount(0);
    setCopied(false);
    setErrorMsg(null);
    setIsProcessing(false);
  };

  if (!file) {
    return (
      <PDFUploader
        accept="application/pdf,.pdf"
        multiple={false}
        buttonLabel="Select PDF to Extract Text"
        helperText="Drag and drop a PDF file here to extract its text"
        onFilesChange={handleFileSelected}
      />
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-5">
      {/* Header Summary & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
            <FileText className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">{file.name}</p>
            <p className="text-xs text-slate-500">
              {formatFileSize(file.size)} &bull; {pageCount} {pageCount === 1 ? 'page' : 'pages'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!extractedText || isProcessing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Text</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadTxt}
            disabled={!extractedText || isProcessing}
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-violet-700 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download .TXT</span>
          </button>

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

      {/* Loading State */}
      {isProcessing && (
        <div className="flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white py-12 text-sm font-semibold text-slate-700">
          <Loader2 className="h-5 w-5 animate-spin text-violet-600" />
          <span>Extracting text from PDF pages...</span>
        </div>
      )}

      {/* Extracted Text Preview */}
      {!isProcessing && extractedText && (
        <textarea
          readOnly
          value={extractedText}
          rows={14}
          aria-label="Extracted PDF Text"
          className="w-full rounded-xl border border-slate-300 bg-white p-4 font-mono text-xs sm:text-sm text-slate-800 leading-relaxed focus:border-violet-500 focus:outline-none"
        />
      )}

      {errorMsg && (
        <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}