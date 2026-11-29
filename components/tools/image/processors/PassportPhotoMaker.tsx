'use client';

import React, { useEffect, useState } from 'react';
import {
  UserSquare2,
  RotateCcw,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import PDFUploader from '../../pdf/PDFUploader';
import DownloadImagePreview from '../DownloadImagePreview';
import {
  canvasToBlob,
  formatBytes,
  getBaseFileName,
  loadImageFromFile,
} from '../imageUtils';

type SheetLayout = '4x6-sheet' | 'single' | 'square-id';
type BgTone = '#ffffff' | '#f1f5f9' | '#e0f2fe';

interface OutputState {
  fileName: string;
  blob: Blob;
  previewUrl: string;
  dimensions: { width: number; height: number };
  extraNote?: string;
}

export default function PassportPhotoMaker() {
  const [file, setFile] = useState<File | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string | null>(null);
  const [layout, setLayout] = useState<SheetLayout>('4x6-sheet');
  const [copies, setCopies] = useState<number>(6);
  const [bgTone, setBgTone] = useState<BgTone>('#ffffff');
  const [showCutGuides, setShowCutGuides] = useState<boolean>(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [output, setOutput] = useState<OutputState | null>(null);

  useEffect(() => {
    return () => {
      if (sourcePreviewUrl) URL.revokeObjectURL(sourcePreviewUrl);
    };
  }, [sourcePreviewUrl]);

  useEffect(() => {
    return () => {
      if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    };
  }, [output]);

  const handleFileSelected = async (incoming: File[]) => {
    const selected = incoming[0];
    if (!selected) return;

    if (sourcePreviewUrl) URL.revokeObjectURL(sourcePreviewUrl);
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setOutput(null);
    setErrorMsg(null);

    setFile(selected);
    setSourcePreviewUrl(URL.createObjectURL(selected));
  };

  const handleReset = () => {
    if (sourcePreviewUrl) URL.revokeObjectURL(sourcePreviewUrl);
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setFile(null);
    setSourcePreviewUrl(null);
    setLayout('4x6-sheet');
    setCopies(6);
    setBgTone('#ffffff');
    setShowCutGuides(true);
    setErrorMsg(null);
    setOutput(null);
    setIsProcessing(false);
  };

  const drawPortraitCrop = (
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    dx: number,
    dy: number,
    dw: number,
    dh: number,
    targetRatio: number
  ) => {
    const natW = img.naturalWidth;
    const natH = img.naturalHeight;

    let srcW = natW;
    let srcH = srcW / targetRatio;
    if (srcH > natH) {
      srcH = natH;
      srcW = srcH * targetRatio;
    }

    const sx = Math.max(0, Math.round((natW - srcW) / 2));
    const sy = Math.max(0, Math.round((natH - srcH) * 0.25));

    ctx.fillStyle = bgTone;
    ctx.fillRect(dx, dy, dw, dh);
    ctx.drawImage(img, sx, sy, srcW, srcH, dx, dy, dw, dh);

    if (showCutGuides) {
      ctx.save();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.strokeRect(dx, dy, dw, dh);
      ctx.restore();
    }
  };

  const handleGenerate = async () => {
    if (!file) return;
    setIsProcessing(true);
    setErrorMsg(null);
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setOutput(null);

    try {
      const img = await loadImageFromFile(file);
      const base = getBaseFileName(file.name, 'passport-photo');

      if (layout === 'single') {
        const canvas = document.createElement('canvas');
        canvas.width = 600;
        canvas.height = 800;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D context is not available.');
        drawPortraitCrop(ctx, img, 0, 0, canvas.width, canvas.height, 0.75);

        const blob = await canvasToBlob(canvas, 'image/jpeg', 0.94);
        const outName = `${base}-id-600x800.jpg`;
        setOutput({
          fileName: outName,
          blob,
          previewUrl: URL.createObjectURL(blob),
          dimensions: { width: canvas.width, height: canvas.height },
          extraNote: '1 ID portrait',
        });
      } else if (layout === 'square-id') {
        const canvas = document.createElement('canvas');
        canvas.width = 600;
        canvas.height = 600;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D context is not available.');
        drawPortraitCrop(ctx, img, 0, 0, canvas.width, canvas.height, 1);

        const blob = await canvasToBlob(canvas, 'image/jpeg', 0.94);
        const outName = `${base}-square-id-600x600.jpg`;
        setOutput({
          fileName: outName,
          blob,
          previewUrl: URL.createObjectURL(blob),
          dimensions: { width: canvas.width, height: canvas.height },
          extraNote: '1:1 square ID',
        });
      } else {
        // 4x6 inch at 300 DPI => 1200 x 1800 px
        const canvas = document.createElement('canvas');
        canvas.width = 1200;
        canvas.height = 1800;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D context is not available.');

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const cols = 2;
        const rows = copies === 4 ? 2 : 3;
        const gap = 36;
        const cellW = Math.floor((canvas.width - gap * (cols + 1)) / cols);
        const cellH = Math.floor((canvas.height - gap * (rows + 1)) / rows);

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = gap + c * (cellW + gap);
            const y = gap + r * (cellH + gap);
            drawPortraitCrop(ctx, img, x, y, cellW, cellH, cellW / cellH);
          }
        }

        const blob = await canvasToBlob(canvas, 'image/jpeg', 0.94);
        const outName = `${base}-4x6-print-sheet.jpg`;
        setOutput({
          fileName: outName,
          blob,
          previewUrl: URL.createObjectURL(blob),
          dimensions: { width: canvas.width, height: canvas.height },
          extraNote: `${cols * rows} copies on 4×6" (300 DPI)`,
        });
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to generate ID photo.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!file) {
    return (
      <PDFUploader
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple={false}
        buttonLabel="Select Portrait for ID Photo"
        helperText="Create a single ID portrait, square ID, or 4x6 print sheet"
        onFilesChange={handleFileSelected}
      />
    );
  }

  const previewAspect =
    layout === 'square-id' ? '1 / 1' : layout === 'single' ? '3 / 4' : '2 / 3';

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div>
          <p className="truncate text-sm font-bold text-slate-900">{file.name}</p>
          <p className="text-xs text-slate-500">{formatBytes(file.size)}</p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Change Photo</span>
        </button>
      </div>

      {/* All ID Photo Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <div>
          <label htmlFor="id-layout" className="block text-xs font-bold text-slate-700 mb-1">
            Layout Mode
          </label>
          <select
            id="id-layout"
            value={layout}
            onChange={(e) => setLayout(e.target.value as SheetLayout)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
          >
            <option value="4x6-sheet">4&times;6 Print Sheet (300 DPI)</option>
            <option value="single">Single ID Portrait (600&times;800)</option>
            <option value="square-id">Square ID (600&times;600)</option>
          </select>
        </div>

        <div>
          <label htmlFor="id-copies" className="block text-xs font-bold text-slate-700 mb-1">
            Sheet Copies (4&times;6)
          </label>
          <select
            id="id-copies"
            value={copies}
            disabled={layout !== '4x6-sheet'}
            onChange={(e) => setCopies(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 disabled:opacity-40"
          >
            <option value={6}>6 Copies (2&times;3 Grid)</option>
            <option value={4}>4 Copies (2&times;2 Grid)</option>
          </select>
        </div>

        <div>
          <label htmlFor="id-bg" className="block text-xs font-bold text-slate-700 mb-1">
            Backdrop Fill
          </label>
          <select
            id="id-bg"
            value={bgTone}
            onChange={(e) => setBgTone(e.target.value as BgTone)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
          >
            <option value="#ffffff">Pure White</option>
            <option value="#f1f5f9">Soft Light Gray</option>
            <option value="#e0f2fe">Light Sky Blue</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={() => setShowCutGuides((g) => !g)}
            className={`w-full rounded-lg border px-3 py-2 text-xs font-bold cursor-pointer ${
              showCutGuides
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            {showCutGuides ? 'Cut Border: ON' : 'Cut Border: OFF'}
          </button>
        </div>
      </div>

      {/* Live On-Image Framing Preview */}
      {sourcePreviewUrl && (
        <div className="rounded-xl border border-slate-200 bg-slate-900/95 p-4 flex flex-col items-center">
          <p className="text-xs text-slate-300 mb-3">Live Portrait Framing Preview</p>
          <div
            style={{ aspectRatio: previewAspect, backgroundColor: bgTone }}
            className={`max-h-64 max-w-full overflow-hidden rounded-lg flex items-center justify-center ${
              showCutGuides ? 'border-2 border-white/80' : ''
            }`}
          >
            <img
              src={sourcePreviewUrl}
              alt="Passport portrait preview"
              className="h-full w-full object-cover object-top"
            />
          </div>
        </div>
      )}

      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={handleGenerate}
          disabled={isProcessing}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Generating ID Photo...</span>
            </>
          ) : (
            <>
              <UserSquare2 className="h-5 w-5" />
              <span>Generate &amp; Preview Download</span>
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

      {output && (
        <DownloadImagePreview
          fileName={output.fileName}
          blob={output.blob}
          previewUrl={output.previewUrl}
          dimensions={output.dimensions}
          extraNote={output.extraNote}
        />
      )}
    </div>
  );
}