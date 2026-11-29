'use client';

import React, { useEffect, useState } from 'react';
import {
  Stamp,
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

type WatermarkPos = 'center' | 'bottom-right' | 'diagonal-grid';

interface OutputState {
  fileName: string;
  blob: Blob;
  previewUrl: string;
  dimensions: { width: number; height: number };
}

export default function WatermarkImage() {
  const [file, setFile] = useState<File | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string | null>(null);
  const [text, setText] = useState<string>('TOOLORA SAMPLE');
  const [opacity, setOpacity] = useState<number>(0.35);
  const [fontSizeRatio, setFontSizeRatio] = useState<number>(0.05);
  const [color, setColor] = useState<string>('#ffffff');
  const [position, setPosition] = useState<WatermarkPos>('diagonal-grid');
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
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setOutput(null);
    if (sourcePreviewUrl) URL.revokeObjectURL(sourcePreviewUrl);

    setFile(selected);
    setSourcePreviewUrl(URL.createObjectURL(selected));
    setErrorMsg(null);
  };

  const handleReset = () => {
    if (sourcePreviewUrl) URL.revokeObjectURL(sourcePreviewUrl);
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setFile(null);
    setSourcePreviewUrl(null);
    setText('TOOLORA SAMPLE');
    setOpacity(0.35);
    setFontSizeRatio(0.05);
    setColor('#ffffff');
    setPosition('diagonal-grid');
    setErrorMsg(null);
    setOutput(null);
    setIsProcessing(false);
  };

  const handleWatermark = async () => {
    if (!file || !text.trim()) return;
    setIsProcessing(true);
    setErrorMsg(null);
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setOutput(null);

    try {
      const img = await loadImageFromFile(file);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context is not available.');

      ctx.drawImage(img, 0, 0);

      const pxSize = Math.max(
        16,
        Math.round(Math.min(canvas.width, canvas.height) * fontSizeRatio * 1.6)
      );
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.fillStyle = color;
      ctx.font = `800 ${pxSize}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = Math.max(2, Math.round(pxSize * 0.12));

      if (position === 'center') {
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(-Math.PI / 8);
        ctx.fillText(text.trim(), 0, 0);
      } else if (position === 'bottom-right') {
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        const pad = Math.max(16, Math.round(pxSize * 0.6));
        ctx.fillText(text.trim(), canvas.width - pad, canvas.height - pad);
      } else {
        const stepX = Math.max(180, Math.round(pxSize * 6.5));
        const stepY = Math.max(120, Math.round(pxSize * 4));
        ctx.rotate(-Math.PI / 6);
        for (let y = -canvas.height; y < canvas.height * 2; y += stepY) {
          for (let x = -canvas.width; x < canvas.width * 2; x += stepX) {
            ctx.fillText(text.trim(), x, y);
          }
        }
      }
      ctx.restore();

      const isPng = file.type === 'image/png';
      const isWebp = file.type === 'image/webp';
      const mime = isPng ? 'image/png' : isWebp ? 'image/webp' : 'image/jpeg';
      const ext = isPng ? 'png' : isWebp ? 'webp' : 'jpg';

      const blob = await canvasToBlob(canvas, mime, isPng ? undefined : 0.92);
      const outputName = `${getBaseFileName(file.name, 'watermarked')}-watermarked.${ext}`;
      const previewUrl = URL.createObjectURL(blob);

      setOutput({
        fileName: outputName,
        blob,
        previewUrl,
        dimensions: { width: canvas.width, height: canvas.height },
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to apply watermark.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!file) {
    return (
      <PDFUploader
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple={false}
        buttonLabel="Select Image to Watermark"
        helperText="Stamp custom text or brand watermarks onto your image"
        onFilesChange={handleFileSelected}
      />
    );
  }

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
          <span>Change Image</span>
        </button>
      </div>

      {/* Live On-Image Watermark Overlay */}
      {sourcePreviewUrl && (
        <div className="rounded-xl border border-slate-200 bg-slate-900/95 p-4 flex flex-col items-center">
          <p className="text-xs text-slate-300 mb-3">Live Watermark Preview on Image</p>
          <div className="relative inline-block max-w-full overflow-hidden rounded-lg">
            <img
              src={sourcePreviewUrl}
              alt="Watermark preview"
              className="block max-h-72 max-w-full object-contain"
            />
            {position === 'center' && (
              <div
                style={{ opacity, color }}
                className="pointer-events-none absolute inset-0 flex items-center justify-center font-extrabold tracking-wider text-xl sm:text-2xl -rotate-12 drop-shadow"
              >
                {text}
              </div>
            )}
            {position === 'bottom-right' && (
              <div
                style={{ opacity, color }}
                className="pointer-events-none absolute bottom-3 right-3 font-extrabold tracking-wider text-sm sm:text-base drop-shadow"
              >
                {text}
              </div>
            )}
            {position === 'diagonal-grid' && (
              <div
                style={{ opacity, color }}
                className="pointer-events-none absolute inset-0 grid grid-cols-2 sm:grid-cols-3 place-items-center -rotate-12 font-extrabold tracking-wider text-xs sm:text-sm drop-shadow"
              >
                <span>{text}</span>
                <span>{text}</span>
                <span>{text}</span>
                <span>{text}</span>
                <span>{text}</span>
                <span>{text}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* All Watermark Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <div>
          <label htmlFor="wm-text" className="block text-xs font-bold text-slate-700 mb-1">
            Watermark Text
          </label>
          <input
            id="wm-text"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="wm-pos" className="block text-xs font-bold text-slate-700 mb-1">
            Placement
          </label>
          <select
            id="wm-pos"
            value={position}
            onChange={(e) => setPosition(e.target.value as WatermarkPos)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          >
            <option value="diagonal-grid">Tiled Diagonal</option>
            <option value="center">Center Angled</option>
            <option value="bottom-right">Bottom Right</option>
          </select>
        </div>

        <div>
          <label htmlFor="wm-color" className="block text-xs font-bold text-slate-700 mb-1">
            Text Color
          </label>
          <input
            id="wm-color"
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-[38px] w-full rounded-lg border border-slate-300 bg-white px-1 py-1 cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
            <label htmlFor="wm-op">Opacity</label>
            <span>{Math.round(opacity * 100)}%</span>
          </div>
          <input
            id="wm-op"
            type="range"
            min={0.1}
            max={0.95}
            step={0.05}
            value={opacity}
            onChange={(e) => setOpacity(Number(e.target.value))}
            className="w-full accent-indigo-600 mt-1 cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-slate-500 mt-2">
            <label htmlFor="wm-size">Scale</label>
            <span>{Math.round(fontSizeRatio * 100)}%</span>
          </div>
          <input
            id="wm-size"
            type="range"
            min={0.02}
            max={0.14}
            step={0.01}
            value={fontSizeRatio}
            onChange={(e) => setFontSizeRatio(Number(e.target.value))}
            className="w-full accent-indigo-600 cursor-pointer"
          />
        </div>
      </div>

      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={handleWatermark}
          disabled={isProcessing || !text.trim()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Applying Watermark...</span>
            </>
          ) : (
            <>
              <Stamp className="h-5 w-5" />
              <span>Apply &amp; Preview Download</span>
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