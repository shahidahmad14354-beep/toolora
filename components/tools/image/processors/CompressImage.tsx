'use client';

import React, { useEffect, useState } from 'react';
import {
  Image as ImageIcon,
  Minimize2,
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

type CompressMode = 'quality' | 'target-kb';
type OutputMime = 'image/jpeg' | 'image/webp' | 'image/png';

interface OutputState {
  fileName: string;
  blob: Blob;
  previewUrl: string;
  dimensions: { width: number; height: number };
}

export default function CompressImage() {
  const [file, setFile] = useState<File | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [scalePct, setScalePct] = useState<number>(100);
  const [mode, setMode] = useState<CompressMode>('quality');
  const [quality, setQuality] = useState<number>(0.78);
  const [targetKb, setTargetKb] = useState<number>(100);
  const [outputMime, setOutputMime] = useState<OutputMime>('image/jpeg');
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
      const nextSourceUrl = URL.createObjectURL(selected);
      setFile(selected);
      setSourcePreviewUrl(nextSourceUrl);
      setDimensions({ w: img.naturalWidth, h: img.naturalHeight });
      setScalePct(100);

      if (selected.type === 'image/webp') {
        setOutputMime('image/webp');
      } else {
        setOutputMime('image/jpeg');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to read image.');
    }
  };

  const handleReset = () => {
    if (sourcePreviewUrl) URL.revokeObjectURL(sourcePreviewUrl);
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setFile(null);
    setSourcePreviewUrl(null);
    setDimensions({ w: 0, h: 0 });
    setScalePct(100);
    setMode('quality');
    setQuality(0.78);
    setTargetKb(100);
    setOutputMime('image/jpeg');
    setErrorMsg(null);
    setOutput(null);
    setIsProcessing(false);
  };

  const handleCompress = async () => {
    if (!file) return;

    setIsProcessing(true);
    setErrorMsg(null);
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setOutput(null);

    try {
      const img = await loadImageFromFile(file);
      const factor = Math.max(0.1, Math.min(1, scalePct / 100));
      const outW = Math.max(1, Math.round(img.naturalWidth * factor));
      const outH = Math.max(1, Math.round(img.naturalHeight * factor));

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context is not available.');

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      if (outputMime === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0, outW, outH);

      let finalBlob: Blob;

      if (outputMime === 'image/png') {
        finalBlob = await canvasToBlob(canvas, 'image/png');
      } else if (mode === 'quality') {
        finalBlob = await canvasToBlob(canvas, outputMime, quality);
      } else {
        const maxBytes = Math.max(10, targetKb) * 1024;
        let low = 0.08;
        let high = 0.96;
        let bestBlob = await canvasToBlob(canvas, outputMime, 0.5);

        for (let step = 0; step < 7; step++) {
          const mid = (low + high) / 2;
          const candidate = await canvasToBlob(canvas, outputMime, mid);
          if (candidate.size <= maxBytes) {
            bestBlob = candidate;
            low = mid;
          } else {
            high = mid;
          }
        }
        finalBlob = bestBlob;
      }

      const ext =
        outputMime === 'image/png' ? 'png' : outputMime === 'image/webp' ? 'webp' : 'jpg';
      const baseName = getBaseFileName(file.name, 'compressed-image');
      const outputName = `${baseName}-compressed.${ext}`;
      const previewUrl = URL.createObjectURL(finalBlob);

      setOutput({
        fileName: outputName,
        blob: finalBlob,
        previewUrl,
        dimensions: { width: outW, height: outH },
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to compress image.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!file) {
    return (
      <PDFUploader
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple={false}
        buttonLabel="Select Image to Compress"
        helperText="Drag and drop a JPG, PNG, or WebP image to reduce file size"
        onFilesChange={handleFileSelected}
      />
    );
  }

  const savingsPct =
    output && file.size > 0
      ? Math.round(((file.size - output.blob.size) / file.size) * 100)
      : 0;

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
            <ImageIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">{file.name}</p>
            <p className="text-xs text-slate-500">
              {formatBytes(file.size)} &bull; {dimensions.w} &times; {dimensions.h} px
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Change Image</span>
        </button>
      </div>

      {/* Live On-Image Stage */}
      {sourcePreviewUrl && (
        <div className="rounded-xl border border-slate-200 bg-slate-100 p-4 flex flex-col items-center">
          <p className="text-xs font-semibold text-slate-600 mb-2.5">
            Source Preview &bull; Output Scale: <strong>{scalePct}%</strong> (
            {Math.max(1, Math.round((dimensions.w * scalePct) / 100))} &times;{' '}
            {Math.max(1, Math.round((dimensions.h * scalePct) / 100))} px)
          </p>
          <img
            src={sourcePreviewUrl}
            alt="Source image preview"
            className="max-h-60 max-w-full object-contain rounded-lg shadow-2xs"
          />
        </div>
      )}

      {/* All Compression Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <label className="block text-xs font-bold text-slate-700">Compression Mode</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode('quality')}
              className={`rounded-lg border px-3 py-2 text-xs font-bold cursor-pointer ${
                mode === 'quality'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              Quality (%)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('target-kb');
                if (outputMime === 'image/png') setOutputMime('image/jpeg');
              }}
              className={`rounded-lg border px-3 py-2 text-xs font-bold cursor-pointer ${
                mode === 'target-kb'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              Target KB
            </button>
          </div>

          {outputMime === 'image/png' ? (
            <p className="text-xs text-slate-500">
              PNG is lossless. Choose JPG or WebP for quality or target KB control.
            </p>
          ) : mode === 'quality' ? (
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                <label htmlFor="img-quality-range">Quality</label>
                <span>{Math.round(quality * 100)}%</span>
              </div>
              <input
                id="img-quality-range"
                type="range"
                min={0.15}
                max={0.96}
                step={0.01}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
          ) : (
            <div>
              <label htmlFor="img-target-kb" className="block text-xs font-bold text-slate-700 mb-1">
                Target Max Size (KB)
              </label>
              <input
                id="img-target-kb"
                type="number"
                min={10}
                value={targetKb}
                onChange={(e) => setTargetKb(Math.max(10, Number(e.target.value) || 100))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <label htmlFor="img-output-format" className="block text-xs font-bold text-slate-700">
            Output Format
          </label>
          <select
            id="img-output-format"
            value={outputMime}
            onChange={(e) => setOutputMime(e.target.value as OutputMime)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          >
            <option value="image/jpeg">JPG (.jpg)</option>
            <option value="image/webp">WebP (.webp)</option>
            <option value="image/png">PNG (.png)</option>
          </select>
          <p className="text-xs text-slate-500">
            Original: <strong className="text-slate-700">{formatBytes(file.size)}</strong>
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="flex justify-between text-xs font-bold text-slate-700">
            <label htmlFor="img-scale-pct">Dimension Scale</label>
            <span>{scalePct}%</span>
          </div>
          <input
            id="img-scale-pct"
            type="range"
            min={25}
            max={100}
            step={5}
            value={scalePct}
            onChange={(e) => setScalePct(Number(e.target.value))}
            className="w-full accent-indigo-600 cursor-pointer"
          />
          <p className="text-xs text-slate-500">
            Optional downscaling helps hit strict KB limits on large photos.
          </p>
        </div>
      </div>

      <div className="flex flex-col items-center pt-1">
        <button
          type="button"
          onClick={handleCompress}
          disabled={isProcessing}
          className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-indigo-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-indigo-700 disabled:opacity-50 transition-all cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Compressing Image...</span>
            </>
          ) : (
            <>
              <Minimize2 className="h-5 w-5" />
              <span>Compress &amp; Preview Download</span>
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
          extraNote={savingsPct > 0 ? `${savingsPct}% smaller than original` : undefined}
        />
      )}
    </div>
  );
}