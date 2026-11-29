'use client';

import React, { useEffect, useState } from 'react';
import {
  RotateCw,
  RotateCcw,
  FlipHorizontal,
  FlipVertical,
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

type RotateOutputMime = 'image/jpeg' | 'image/png' | 'image/webp';

interface OutputState {
  fileName: string;
  blob: Blob;
  previewUrl: string;
  dimensions: { width: number; height: number };
}

export default function RotateFlipImage() {
  const [file, setFile] = useState<File | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string | null>(null);
  const [origSize, setOrigSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [outputMime, setOutputMime] = useState<RotateOutputMime>('image/jpeg');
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

    if (sourcePreviewUrl) URL.revokeObjectURL(sourcePreviewUrl);
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setOutput(null);
    setErrorMsg(null);

    try {
      const img = await loadImageFromFile(selected);
      setFile(selected);
      setSourcePreviewUrl(URL.createObjectURL(selected));
      setOrigSize({ w: img.naturalWidth, h: img.naturalHeight });
      setRotation(0);
      setFlipH(false);
      setFlipV(false);
      if (selected.type === 'image/png') setOutputMime('image/png');
      else if (selected.type === 'image/webp') setOutputMime('image/webp');
      else setOutputMime('image/jpeg');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load image.');
    }
  };

  const handleReset = () => {
    if (sourcePreviewUrl) URL.revokeObjectURL(sourcePreviewUrl);
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setFile(null);
    setSourcePreviewUrl(null);
    setOrigSize({ w: 0, h: 0 });
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setOutputMime('image/jpeg');
    setQuality(0.92);
    setErrorMsg(null);
    setOutput(null);
    setIsProcessing(false);
  };

  const handleSave = async () => {
    if (!file) return;
    setIsProcessing(true);
    setErrorMsg(null);
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setOutput(null);

    try {
      const img = await loadImageFromFile(file);
      const swapDims = rotation === 90 || rotation === 270;
      const outW = swapDims ? img.naturalHeight : img.naturalWidth;
      const outH = swapDims ? img.naturalWidth : img.naturalHeight;

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context is not available.');

      if (outputMime === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      ctx.save();
      ctx.translate(outW / 2, outH / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      ctx.restore();

      const ext =
        outputMime === 'image/png' ? 'png' : outputMime === 'image/webp' ? 'webp' : 'jpg';
      const blob = await canvasToBlob(
        canvas,
        outputMime,
        outputMime === 'image/png' ? undefined : quality
      );
      const outputName = `${getBaseFileName(file.name, 'rotated-image')}-rot${rotation}.${ext}`;
      const previewUrl = URL.createObjectURL(blob);

      setOutput({
        fileName: outputName,
        blob,
        previewUrl,
        dimensions: { width: outW, height: outH },
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to rotate or flip image.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!file) {
    return (
      <PDFUploader
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple={false}
        buttonLabel="Select Image to Rotate or Flip"
        helperText="Rotate 90°/180°/270° or mirror horizontally and vertically"
        onFilesChange={handleFileSelected}
      />
    );
  }

  const swapDims = rotation === 90 || rotation === 270;
  const nextW = swapDims ? origSize.h : origSize.w;
  const nextH = swapDims ? origSize.w : origSize.h;
  const transformCss = `rotate(${rotation}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`;

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div>
          <p className="truncate text-sm font-bold text-slate-900">{file.name}</p>
          <p className="text-xs text-slate-500">
            {formatBytes(file.size)} &bull; Angle: <strong>{rotation}&deg;</strong> &bull;
            Output: <strong>{nextW} &times; {nextH} px</strong>
            {flipH ? ' • Flipped H' : ''}
            {flipV ? ' • Flipped V' : ''}
          </p>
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

      {/* All Rotate, Flip & Export Options */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => setRotation((r) => (r + 270) % 360)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4 text-indigo-600" />
            <span>Rotate -90&deg;</span>
          </button>

          <button
            type="button"
            onClick={() => setRotation((r) => (r + 90) % 360)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCw className="h-4 w-4 text-indigo-600" />
            <span>Rotate +90&deg;</span>
          </button>

          <button
            type="button"
            onClick={() => setFlipH((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold cursor-pointer ${
              flipH
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            <FlipHorizontal className="h-4 w-4" />
            <span>Flip Horizontal</span>
          </button>

          <button
            type="button"
            onClick={() => setFlipV((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold cursor-pointer ${
              flipV
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            <FlipVertical className="h-4 w-4" />
            <span>Flip Vertical</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
          <div>
            <label htmlFor="rot-angle-select" className="block text-xs font-bold text-slate-700 mb-1">
              Exact Angle
            </label>
            <select
              id="rot-angle-select"
              value={rotation}
              onChange={(e) => setRotation(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
            >
              <option value={0}>0&deg; (Original)</option>
              <option value={90}>90&deg; Clockwise</option>
              <option value={180}>180&deg; Upside Down</option>
              <option value={270}>270&deg; (90&deg; Counter-Clockwise)</option>
            </select>
          </div>

          <div>
            <label htmlFor="rot-fmt-select" className="block text-xs font-bold text-slate-700 mb-1">
              Output Format
            </label>
            <select
              id="rot-fmt-select"
              value={outputMime}
              onChange={(e) => setOutputMime(e.target.value as RotateOutputMime)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
            >
              <option value="image/jpeg">JPG (.jpg)</option>
              <option value="image/png">PNG (.png)</option>
              <option value="image/webp">WebP (.webp)</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <label htmlFor="rot-quality">JPG / WebP Quality</label>
              <span>{Math.round(quality * 100)}%</span>
            </div>
            <input
              id="rot-quality"
              type="range"
              min={0.3}
              max={1}
              step={0.02}
              disabled={outputMime === 'image/png'}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-indigo-600 disabled:opacity-40 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Live On-Image Preview Stage */}
      {sourcePreviewUrl && (
        <div className="rounded-xl border border-slate-200 bg-slate-900/95 p-6 flex flex-col items-center justify-center min-h-[260px]">
          <p className="text-xs text-slate-300 mb-3">Live Transform Preview on Image</p>
          <img
            src={sourcePreviewUrl}
            alt="Rotate and flip preview"
            style={{ transform: transformCss }}
            className="max-h-60 max-w-full object-contain transition-transform duration-150 rounded-lg shadow-md"
          />
        </div>
      )}

      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={handleSave}
          disabled={isProcessing}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Applying Transform...</span>
            </>
          ) : (
            <span>Apply &amp; Preview Download</span>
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