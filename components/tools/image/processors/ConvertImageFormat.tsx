'use client';

import React, { useEffect, useState } from 'react';
import { RefreshCw, Loader2 } from 'lucide-react';
import DownloadImagePreview from '../DownloadImagePreview';
import { canvasToBlob, getBaseFileName, loadImageFromFile } from '../imageUtils';

type ConvertFormat = 'jpeg' | 'png' | 'webp';

export default function ConvertImageFormat() {
  const [file, setFile] = useState<File | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string | null>(null);
  const [format, setFormat] = useState<ConvertFormat>('webp');
  const [quality, setQuality] = useState<number>(0.9);
  const [maxWidth, setMaxWidth] = useState<number>(0);
  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [error, setError] = useState('');
  const [output, setOutput] = useState<{
    fileName: string;
    blob: Blob;
    previewUrl: string;
    dimensions: { width: number; height: number };
  } | null>(null);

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

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0] ?? null;
    if (sourcePreviewUrl) URL.revokeObjectURL(sourcePreviewUrl);
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setOutput(null);
    setError('');
    setFile(picked);
    setSourcePreviewUrl(picked ? URL.createObjectURL(picked) : null);
  };

  const convert = async () => {
    if (!file) return;
    setError('');
    setIsConverting(true);
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setOutput(null);

    try {
      const image = await loadImageFromFile(file);
      const natW = image.naturalWidth;
      const natH = image.naturalHeight;
      const targetW = maxWidth > 0 && natW > maxWidth ? Math.round(maxWidth) : natW;
      const targetH =
        maxWidth > 0 && natW > maxWidth
          ? Math.max(1, Math.round((natH * targetW) / natW))
          : natH;

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Image conversion is not supported in this browser.');

      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';

      if (format === 'jpeg') {
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
      context.drawImage(image, 0, 0, targetW, targetH);

      const mime = `image/${format}`;
      const blob = await canvasToBlob(canvas, mime, format === 'png' ? undefined : quality);
      if (!blob || blob.type !== mime) {
        throw new Error(`This browser cannot create ${format.toUpperCase()} images.`);
      }

      const extension = format === 'jpeg' ? 'jpg' : format;
      const filename = `${getBaseFileName(file.name, 'converted-image')}.${extension}`;
      setOutput({
        fileName: filename,
        blob,
        previewUrl: URL.createObjectURL(blob),
        dimensions: { width: targetW, height: targetH },
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Image conversion failed.');
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Source Image</label>
          <input
            type="file"
            accept="image/*"
            className="block w-full text-xs text-slate-700 file:mr-2 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-indigo-700 hover:file:bg-indigo-100"
            onChange={handleFileChange}
          />
        </div>

        <div>
          <label htmlFor="conv-out-fmt" className="block text-xs font-bold text-slate-700 mb-1">
            Output Format
          </label>
          <select
            id="conv-out-fmt"
            value={format}
            onChange={(event) => {
              setFormat(event.target.value as ConvertFormat);
              if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
              setOutput(null);
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
          >
            <option value="webp">WebP (.webp)</option>
            <option value="jpeg">JPG (.jpg)</option>
            <option value="png">PNG (.png)</option>
          </select>
        </div>

        <div>
          <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
            <label htmlFor="conv-q">JPG / WebP Quality</label>
            <span>{Math.round(quality * 100)}%</span>
          </div>
          <input
            id="conv-q"
            type="range"
            min={0.3}
            max={1}
            step={0.02}
            disabled={format === 'png'}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full accent-indigo-600 disabled:opacity-40 mt-1 cursor-pointer"
          />
        </div>

        <div>
          <label htmlFor="conv-max-w" className="block text-xs font-bold text-slate-700 mb-1">
            Max Width Cap (px)
          </label>
          <select
            id="conv-max-w"
            value={maxWidth}
            onChange={(e) => setMaxWidth(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
          >
            <option value={0}>Keep Original Width</option>
            <option value={1920}>Max 1920 px</option>
            <option value={1280}>Max 1280 px</option>
            <option value={800}>Max 800 px</option>
          </select>
        </div>
      </div>

      {sourcePreviewUrl && (
        <div className="rounded-xl border border-slate-200 bg-slate-900/95 p-4 flex flex-col items-center">
          <p className="text-xs text-slate-300 mb-3">
            Source Preview &bull; Target: <strong>{format.toUpperCase()}</strong>
          </p>
          <img
            src={sourcePreviewUrl}
            alt="Image conversion source preview"
            className="max-h-64 max-w-full object-contain rounded-lg"
          />
        </div>
      )}

      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={convert}
          disabled={!file || isConverting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {isConverting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Converting...</span>
            </>
          ) : (
            <>
              <RefreshCw className="h-5 w-5" />
              <span>Convert &amp; Preview Download</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-red-600 text-center">
          {error}
        </p>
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