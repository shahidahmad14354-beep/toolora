'use client';

import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import {
  Image as ImageIcon,
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  FileDown,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import PDFUploader from '../PDFUploader';

type PageFitMode = 'fit-image' | 'a4';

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

export default function JPGToPDF() {
  const [images, setImages] = useState<File[]>([]);
  const [pageFit, setPageFit] = useState<PageFitMode>('fit-image');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [donePages, setDonePages] = useState<number | null>(null);

  const handleAddImages = (incoming: File[]) => {
    setErrorMsg(null);
    setDonePages(null);
    setImages((prev) => {
      const existing = new Set(prev.map((f) => `${f.name}-${f.size}-${f.lastModified}`));
      const unique = incoming.filter(
        (f) => !existing.has(`${f.name}-${f.size}-${f.lastModified}`)
      );
      return [...prev, ...unique];
    });
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[target];
      copy[target] = temp;
      return copy;
    });
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleReset = () => {
    setImages([]);
    setPageFit('fit-image');
    setErrorMsg(null);
    setDonePages(null);
    setIsProcessing(false);
  };

  const handleConvert = async () => {
    if (images.length === 0) return;

    setIsProcessing(true);
    setErrorMsg(null);
    setDonePages(null);

    try {
      const pdfDoc = await PDFDocument.create();

      for (const imgFile of images) {
        const bytes = new Uint8Array(await imgFile.arrayBuffer());
        const lowerName = imgFile.name.toLowerCase();
        const isPng = imgFile.type === 'image/png' || lowerName.endsWith('.png');

        const embeddedImage = isPng
          ? await pdfDoc.embedPng(bytes)
          : await pdfDoc.embedJpg(bytes);

        const imgDims = embeddedImage.scale(1);

        if (pageFit === 'fit-image') {
          const page = pdfDoc.addPage([imgDims.width, imgDims.height]);
          page.drawImage(embeddedImage, {
            x: 0,
            y: 0,
            width: imgDims.width,
            height: imgDims.height,
          });
        } else {
          // A4 portrait in PDF points (595.28 x 841.89) with padding
          const a4Width = 595.28;
          const a4Height = 841.89;
          const margin = 28;
          const maxW = a4Width - margin * 2;
          const maxH = a4Height - margin * 2;
          const scale = Math.min(maxW / imgDims.width, maxH / imgDims.height, 1);
          const drawW = imgDims.width * scale;
          const drawH = imgDims.height * scale;

          const page = pdfDoc.addPage([a4Width, a4Height]);
          page.drawImage(embeddedImage, {
            x: (a4Width - drawW) / 2,
            y: (a4Height - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        }
      }

      const pdfBytes = await pdfDoc.save();
      downloadProcessedFile(pdfBytes, 'toolora-images.pdf', 'application/pdf');
      setDonePages(pdfDoc.getPageCount());
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to convert images to PDF.';
      setErrorMsg(
        `Could not embed image: ${message}. Make sure the file is a valid JPG or PNG image.`
      );
    } finally {
      setIsProcessing(false);
    }
  };

  if (images.length === 0) {
    return (
      <PDFUploader
        accept="image/jpeg,image/jpg,image/png,.jpg,.jpeg,.png"
        multiple
        maxFiles={40}
        buttonLabel="Select JPG / PNG Images"
        helperText="Drag and drop JPG or PNG images here to convert to PDF"
        onFilesChange={handleAddImages}
      />
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
        <div className="text-sm font-semibold text-slate-800">
          {images.length} {images.length === 1 ? 'image' : 'images'} ready
        </div>

        <div className="flex items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
            <Plus className="h-3.5 w-3.5" />
            <span>Add Images</span>
            <input
              type="file"
              accept="image/jpeg,image/jpg,image/png,.jpg,.jpeg,.png"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files) {
                  handleAddImages(Array.from(e.target.files));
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

      {/* Page Sizing Mode */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setPageFit('fit-image')}
          className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
            pageFit === 'fit-image'
              ? 'border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-500/20'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <p className="text-sm font-bold text-slate-900">Match Image Size</p>
          <p className="mt-0.5 text-xs text-slate-500">
            Each PDF page matches the exact dimensions of the image.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setPageFit('a4')}
          className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
            pageFit === 'a4'
              ? 'border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-500/20'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <p className="text-sm font-bold text-slate-900">A4 Portrait Pages</p>
          <p className="mt-0.5 text-xs text-slate-500">
            Centers each image neatly inside a standard A4 page.
          </p>
        </button>
      </div>

      {/* Ordered Image List */}
      <div className="space-y-2.5">
        {images.map((img, idx) => (
          <div
            key={`${img.name}-${img.size}-${img.lastModified}-${idx}`}
            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-600">
                {idx + 1}
              </span>
              <ImageIcon className="h-5 w-5 shrink-0 text-indigo-500" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{img.name}</p>
                <p className="text-xs text-slate-500">{formatFileSize(img.size)}</p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => moveImage(idx, -1)}
                disabled={idx === 0}
                title="Move up"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => moveImage(idx, 1)}
                disabled={idx === images.length - 1}
                title="Move down"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => removeImage(idx)}
                title="Remove image"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Convert Button */}
      <div className="flex flex-col items-center pt-1">
        <button
          type="button"
          onClick={handleConvert}
          disabled={isProcessing}
          className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-indigo-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-indigo-700 disabled:opacity-50 transition-all cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Creating PDF...</span>
            </>
          ) : (
            <>
              <FileDown className="h-5 w-5" />
              <span>Convert to PDF &amp; Download</span>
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

      {donePages !== null && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>Created PDF with {donePages} {donePages === 1 ? 'page' : 'pages'} and started download.</span>
        </div>
      )}
    </div>
  );
}