'use client';

import React, { useEffect, useState } from 'react';
import {
  Maximize2,
  RotateCcw,
  AlertCircle,
  Loader2,
  Lock,
  Unlock,
} from 'lucide-react';
import PDFUploader from '../../pdf/PDFUploader';
import DownloadImagePreview from '../DownloadImagePreview';
import {
  canvasToBlob,
  formatBytes,
  getBaseFileName,
  loadImageFromFile,
} from '../imageUtils';

const PRESETS = [
  { label: 'Instagram (1080×1080)', w: 1080, h: 1080 },
  { label: 'YouTube Thumb (1280×720)', w: 1280, h: 720 },
  { label: 'Full HD (1920×1080)', w: 1920, h: 1080 },
  { label: 'Passport / ID (600×800)', w: 600, h: 800 },
];

type ResizeFormat = 'image/jpeg' | 'image/png' | 'image/webp';

interface OutputState {
  fileName: string;
  blob: Blob;
  previewUrl: string;
  dimensions: { width: number; height: number };
}

export default function ResizeImage() {
  const [file, setFile] = useState<File | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string | null>(null);
  const [origSize, setOrigSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [width, setWidth] = useState<number>(1280);
  const [height, setHeight] = useState<number>(720);
  const [keepRatio, setKeepRatio] = useState<boolean>(true);
  const [outputFormat, setOutputFormat] = useState<ResizeFormat>('image/jpeg');
  const [quality, setQuality] = useState<number>(0.92);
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

    setErrorMsg(null);
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setOutput(null);
    if (sourcePreviewUrl) URL.revokeObjectURL(sourcePreviewUrl);

    try {
      const img = await loadImageFromFile(selected);
      const nextUrl = URL.createObjectURL(selected);
      setFile(selected);
      setSourcePreviewUrl(nextUrl);
      setOrigSize({ w: img.naturalWidth, h: img.naturalHeight });
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
      if (selected.type === 'image/png') setOutputFormat('image/png');
      else if (selected.type === 'image/webp') setOutputFormat('image/webp');
      else setOutputFormat('image/jpeg');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to read image.');
    }
  };

  const handleWidthChange = (nextW: number) => {
    const safeW = Math.max(1, nextW);
    setWidth(safeW);
    if (keepRatio && origSize.w > 0 && origSize.h > 0) {
      setHeight(Math.max(1, Math.round((safeW * origSize.h) / origSize.w)));
    }
  };

  const handleHeightChange = (nextH: number) => {
    const safeH = Math.max(1, nextH);
    setHeight(safeH);
    if (keepRatio && origSize.w > 0 && origSize.h > 0) {
      setWidth(Math.max(1, Math.round((safeH * origSize.w) / origSize.h)));
    }
  };

  const applyPreset = (w: number, h: number) => {
    setKeepRatio(false);
    setWidth(w);
    setHeight(h);
  };

  const handleReset = () => {
    if (sourcePreviewUrl) URL.revokeObjectURL(sourcePreviewUrl);
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setFile(null);
    setSourcePreviewUrl(null);
    setOrigSize({ w: 0, h: 0 });
    setWidth(1280);
    setHeight(720);
    setKeepRatio(true);
    setOutputFormat('image/jpeg');
    setQuality(0.92);
    setErrorMsg(null);
    setOutput(null);
    setIsProcessing(false);
  };

  const handleResize = async () => {
    if (!file || width < 1 || height < 1) return;

    setIsProcessing(true);
    setErrorMsg(null);
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setOutput(null);

    try {
      const img = await loadImageFromFile(file);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(width);
      canvas.height = Math.round(height);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context is not available.');

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      if (outputFormat === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const ext =
        outputFormat === 'image/png' ? 'png' : outputFormat === 'image/webp' ? 'webp' : 'jpg';
      const blob = await canvasToBlob(
        canvas,
        outputFormat,
        outputFormat === 'image/png' ? undefined : quality
      );
      const baseName = getBaseFileName(file.name, 'resized-image');
      const outputName = `${baseName}-${canvas.width}x${canvas.height}.${ext}`;
      const previewUrl = URL.createObjectURL(blob);

      setOutput({
        fileName: outputName,
        blob,
        previewUrl,
        dimensions: { width: canvas.width, height: canvas.height },
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to resize image.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!file) {
    return (
      <PDFUploader
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple={false}
        buttonLabel="Select Image to Resize"
        helperText="Drag and drop an image to resize pixels or use social presets"
        onFilesChange={handleFileSelected}
      />
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div>
          <p className="truncate text-sm font-bold text-slate-900">{file.name}</p>
          <p className="text-xs text-slate-500">
            {formatBytes(file.size)} &bull; Original: {origSize.w} &times; {origSize.h} px &bull;
            Target: <strong className="text-slate-700">{width} &times; {height} px</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Change Image</span>
        </button>
      </div>

      {/* Live On-Image Stage with Target Aspect Frame */}
      {sourcePreviewUrl && (
        <div className="rounded-xl border border-slate-200 bg-slate-900/95 p-4 flex flex-col items-center">
          <p className="text-xs text-slate-300 mb-3">
            Target Aspect Ratio Preview ({width} &times; {height} px)
          </p>
          <div
            style={{ aspectRatio: `${Math.max(1, width)} / ${Math.max(1, height)}` }}
            className="max-h-60 max-w-full overflow-hidden rounded-lg border-2 border-indigo-400 bg-slate-950 flex items-center justify-center"
          >
            <img
              src={sourcePreviewUrl}
              alt="Resize preview"
              className="h-full w-full object-fill"
            />
          </div>
        </div>
      )}

      {/* All Resize Options */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => applyPreset(p.w, p.h)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label htmlFor="resize-w" className="block text-xs font-bold text-slate-700 mb-1">
              Width (px)
            </label>
            <input
              id="resize-w"
              type="number"
              min={1}
              max={10000}
              value={width}
              onChange={(e) => handleWidthChange(Number(e.target.value) || 1)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="resize-h" className="block text-xs font-bold text-slate-700 mb-1">
              Height (px)
            </label>
            <input
              id="resize-h"
              type="number"
              min={1}
              max={10000}
              value={height}
              onChange={(e) => handleHeightChange(Number(e.target.value) || 1)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <button
            type="button"
            onClick={() => setKeepRatio((prev) => !prev)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold cursor-pointer ${
              keepRatio
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            {keepRatio ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
            <span>{keepRatio ? 'Ratio Locked' : 'Ratio Free'}</span>
          </button>

          <div>
            <label htmlFor="resize-fmt" className="block text-xs font-bold text-slate-700 mb-1">
              Format
            </label>
            <select
              id="resize-fmt"
              value={outputFormat}
              onChange={(e) => setOutputFormat(e.target.value as ResizeFormat)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900"
            >
              <option value="image/jpeg">JPG</option>
              <option value="image/png">PNG</option>
              <option value="image/webp">WebP</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <label htmlFor="resize-q">Quality</label>
              <span>{Math.round(quality * 100)}%</span>
            </div>
            <input
              id="resize-q"
              type="range"
              min={0.3}
              max={1}
              step={0.02}
              disabled={outputFormat === 'image/png'}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-indigo-600 disabled:opacity-40 cursor-pointer"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center pt-1">
        <button
          type="button"
          onClick={handleResize}
          disabled={isProcessing}
          className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-indigo-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-indigo-700 disabled:opacity-50 transition-all cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Resizing Image...</span>
            </>
          ) : (
            <>
              <Maximize2 className="h-5 w-5" />
              <span>Resize &amp; Preview Download</span>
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
        />
      )}
    </div>
  );
}