'use client';

import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import {
  FileDown,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import PDFUploader from '../../pdf/PDFUploader';
import { downloadBlob, formatBytes, getBaseFileName, loadImageFromFile } from '../imageUtils';

function canvasToPngBytes(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(async (blob) => {
      if (!blob) {
        reject(new Error('Could not encode image to PNG.'));
        return;
      }
      try {
        const buffer = await blob.arrayBuffer();
        resolve(new Uint8Array(buffer));
      } catch (err) {
        reject(err);
      }
    }, 'image/png');
  });
}

export default function ImageToPDF() {
  const [files, setFiles] = useState<File[]>([]);
  const [pageMode, setPageMode] = useState<'fit' | 'a4'>('fit');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [doneFileName, setDoneFileName] = useState<string | null>(null);

  const handleFilesSelected = (incoming: File[]) => {
    if (incoming.length === 0) return;
    setFiles((prev) => [...prev, ...incoming]);
    setErrorMsg(null);
    setDoneFileName(null);
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= files.length) return;
    const copy = [...files];
    const [picked] = copy.splice(idx, 1);
    copy.splice(target, 0, picked);
    setFiles(copy);
  };

  const removeItem = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleReset = () => {
    setFiles([]);
    setPageMode('fit');
    setErrorMsg(null);
    setDoneFileName(null);
    setIsProcessing(false);
  };

  const handleBuildPdf = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    setErrorMsg(null);
    setDoneFileName(null);

    try {
      const pdfDoc = await PDFDocument.create();

      for (const item of files) {
        const img = await loadImageFromFile(item);
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D context is not available.');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);

        const pngBytes = await canvasToPngBytes(canvas);
        const embedded = await pdfDoc.embedPng(pngBytes);

        if (pageMode === 'a4') {
          const a4W = 595.28;
          const a4H = 841.89;
          const page = pdfDoc.addPage([a4W, a4H]);
          const scale = Math.min(a4W / embedded.width, a4H / embedded.height);
          const drawW = embedded.width * scale;
          const drawH = embedded.height * scale;
          page.drawImage(embedded, {
            x: (a4W - drawW) / 2,
            y: (a4H - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        } else {
          const page = pdfDoc.addPage([embedded.width, embedded.height]);
          page.drawImage(embedded, {
            x: 0,
            y: 0,
            width: embedded.width,
            height: embedded.height,
          });
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const outputName = `${getBaseFileName(files[0].name, 'images')}-bundle.pdf`;
      downloadBlob(blob, outputName);
      setDoneFileName(outputName);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to create PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (files.length === 0) {
    return (
      <PDFUploader
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple={true}
        maxFiles={30}
        buttonLabel="Select Images for PDF"
        helperText="Select one or more JPG, PNG, or WebP images to combine into a PDF"
        onFilesChange={handleFilesSelected}
      />
    );
  }

  return (
    <div className="w-full space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-bold text-slate-900">
            {files.length} {files.length === 1 ? 'image' : 'images'} queued
          </span>
          <select
            aria-label="PDF Page Layout"
            value={pageMode}
            onChange={(e) => setPageMode(e.target.value as 'fit' | 'a4')}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800"
          >
            <option value="fit">Fit Image Size</option>
            <option value="a4">A4 Portrait Pages</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Clear All</span>
        </button>
      </div>

      <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
        {files.map((f, idx) => (
          <div
            key={`${f.name}-${idx}`}
            className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5"
          >
            <div className="min-w-0">
              <p className="truncate text-xs sm:text-sm font-semibold text-slate-800">
                {idx + 1}. {f.name}
              </p>
              <p className="text-[11px] text-slate-500">{formatBytes(f.size)}</p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => moveItem(idx, -1)}
                disabled={idx === 0}
                aria-label="Move up"
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => moveItem(idx, 1)}
                disabled={idx === files.length - 1}
                aria-label="Move down"
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => removeItem(idx)}
                aria-label="Remove image"
                className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={handleBuildPdf}
          disabled={isProcessing}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Building PDF...</span>
            </>
          ) : (
            <>
              <FileDown className="h-5 w-5" />
              <span>Create &amp; Download PDF</span>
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
          <span>Downloaded {doneFileName}.</span>
        </div>
      )}
    </div>
  );
}