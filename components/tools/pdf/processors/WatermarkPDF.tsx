'use client';

import React, { useState } from 'react';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import {
  FileText,
  Stamp,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import PDFUploader from '../PDFUploader';

type WatermarkLayout = 'diagonal' | 'center';
type WatermarkColor = 'gray' | 'red' | 'blue';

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

const getColorRgb = (palette: WatermarkColor) => {
  switch (palette) {
    case 'red':
      return rgb(0.82, 0.15, 0.18);
    case 'blue':
      return rgb(0.12, 0.35, 0.72);
    case 'gray':
    default:
      return rgb(0.45, 0.48, 0.54);
  }
};

export default function WatermarkPDF() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [watermarkText, setWatermarkText] = useState<string>('CONFIDENTIAL');
  const [layout, setLayout] = useState<WatermarkLayout>('diagonal');
  const [color, setColor] = useState<WatermarkColor>('gray');
  const [fontSize, setFontSize] = useState<number>(48);
  const [opacity, setOpacity] = useState<number>(0.22);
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
    setWatermarkText('CONFIDENTIAL');
    setLayout('diagonal');
    setColor('gray');
    setFontSize(48);
    setOpacity(0.22);
    setErrorMsg(null);
    setDoneFileName(null);
    setIsProcessing(false);
  };

  const handleApplyWatermark = async () => {
    if (!file) return;

    const cleanText = watermarkText.trim();
    if (!cleanText) {
      setErrorMsg('Please enter watermark text before applying.');
      return;
    }

    setIsProcessing(true);
    setErrorMsg(null);
    setDoneFileName(null);

    try {
      const buffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(buffer);
      const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const pages = pdfDoc.getPages();
      const textColor = getColorRgb(color);
      const safeSize = Math.min(140, Math.max(16, fontSize));
      const safeOpacity = Math.min(0.85, Math.max(0.05, opacity));

      const textWidth = font.widthOfTextAtSize(cleanText, safeSize);
      const textHeight = font.heightAtSize(safeSize);

      pages.forEach((page) => {
        const { width, height } = page.getSize();

        if (layout === 'diagonal') {
          const angleDeg = 35;
          const rad = (angleDeg * Math.PI) / 180;
          const cos = Math.cos(rad);
          const sin = Math.sin(rad);

          // Center the rotated text block on the page
          const cx = width / 2;
          const cy = height / 2;
          const startX = cx - (textWidth / 2) * cos + (textHeight / 2) * sin;
          const startY = cy - (textWidth / 2) * sin - (textHeight / 2) * cos;

          page.drawText(cleanText, {
            x: startX,
            y: startY,
            size: safeSize,
            font,
            color: textColor,
            opacity: safeOpacity,
            rotate: degrees(angleDeg),
          });
        } else {
          page.drawText(cleanText, {
            x: (width - textWidth) / 2,
            y: (height - textHeight) / 2,
            size: safeSize,
            font,
            color: textColor,
            opacity: safeOpacity,
          });
        }
      });

      const outputBytes = await pdfDoc.save();
      const baseName = getCleanBaseName(file.name, 'watermarked-pdf');
      const outputName = `${baseName}-watermarked.pdf`;

      downloadProcessedFile(outputBytes, outputName, 'application/pdf');
      setDoneFileName(outputName);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to apply watermark.';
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
        buttonLabel="Select PDF to Watermark"
        helperText="Drag and drop a PDF file here to stamp a text watermark"
        onFilesChange={handleFileSelected}
      />
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {/* File Info */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-100 text-cyan-700">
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

      {/* Watermark Settings */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div>
          <label htmlFor="watermark-text-input" className="block text-sm font-semibold text-slate-800 mb-1.5">
            Watermark Text
          </label>
          <input
            id="watermark-text-input"
            type="text"
            value={watermarkText}
            onChange={(e) => setWatermarkText(e.target.value)}
            placeholder="e.g. CONFIDENTIAL, DRAFT, SAMPLE"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-cyan-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {['CONFIDENTIAL', 'DRAFT', 'SAMPLE', 'COPY'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setWatermarkText(preset)}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="watermark-layout" className="block text-xs font-bold text-slate-700 mb-1">
              Placement
            </label>
            <select
              id="watermark-layout"
              value={layout}
              onChange={(e) => setLayout(e.target.value as WatermarkLayout)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="diagonal">Diagonal Across Center</option>
              <option value="center">Horizontal Center</option>
            </select>
          </div>

          <div>
            <label htmlFor="watermark-color" className="block text-xs font-bold text-slate-700 mb-1">
              Text Color
            </label>
            <select
              id="watermark-color"
              value={color}
              onChange={(e) => setColor(e.target.value as WatermarkColor)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="gray">Slate Gray</option>
              <option value="red">Alert Red</option>
              <option value="blue">Navy Blue</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <label htmlFor="watermark-size">Font Size</label>
              <span>{fontSize} pt</span>
            </div>
            <input
              id="watermark-size"
              type="range"
              min={20}
              max={110}
              step={2}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-full accent-cyan-600 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <label htmlFor="watermark-opacity">Opacity</label>
              <span>{Math.round(opacity * 100)}%</span>
            </div>
            <input
              id="watermark-opacity"
              type="range"
              min={0.08}
              max={0.75}
              step={0.02}
              value={opacity}
              onChange={(e) => setOpacity(Number(e.target.value))}
              className="w-full accent-cyan-600 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Action */}
      <div className="flex flex-col items-center pt-1">
        <button
          type="button"
          onClick={handleApplyWatermark}
          disabled={isProcessing}
          className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-cyan-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-cyan-700 disabled:opacity-50 transition-all cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Applying Watermark...</span>
            </>
          ) : (
            <>
              <Stamp className="h-5 w-5" />
              <span>Watermark &amp; Download PDF</span>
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
          <span>Stamped watermark and downloaded {doneFileName}.</span>
        </div>
      )}
    </div>
  );
}