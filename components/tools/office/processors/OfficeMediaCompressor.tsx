'use client';

import React, { useEffect, useState } from 'react';
import { Download, Loader2, Minimize2 } from 'lucide-react';
import { formatBytes } from '../zipMediaUtils';

type TargetFormat = 'image/jpeg' | 'image/webp' | 'image/png';

export default function OfficeMediaCompressor() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<TargetFormat>('image/jpeg');
  const [quality, setQuality] = useState<number>(0.78);
  const [maxDimension, setMaxDimension] = useState<number>(1600);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    url: string;
    fileName: string;
    size: number;
    width: number;
    height: number;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  const handleCompress = async () => {
    if (!file) return;
    setLoading(true);
    if (result?.url) URL.revokeObjectURL(result.url);
    setResult(null);

    try {
      const bitmap = await createImageBitmap(file);
      let w = bitmap.width;
      let h = bitmap.height;

      if (maxDimension > 0 && Math.max(w, h) > maxDimension) {
        if (w >= h) {
          h = Math.max(1, Math.round((h * maxDimension) / w));
          w = maxDimension;
        } else {
          w = Math.max(1, Math.round((w * maxDimension) / h));
          h = maxDimension;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (format === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(bitmap, 0, 0, w, h);
      bitmap.close();

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, format, format === 'image/png' ? undefined : quality)
      );
      if (!blob) return;

      const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      const base = file.name.replace(/\.[^.]+$/, '');

      setResult({
        url: URL.createObjectURL(blob),
        fileName: `${base}-office-ready.${ext}`,
        size: blob.size,
        width: w,
        height: h,
      });
    } finally {
      setLoading(false);
    }
  };

  const savingsPct =
    file && result && file.size > 0
      ? Math.round(((file.size - result.size) / file.size) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">Image File</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              setFile(e.target.files?.[0] ?? null);
              if (result?.url) URL.revokeObjectURL(result.url);
              setResult(null);
            }}
            className="block w-full text-xs text-slate-700 file:mr-2 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:font-bold file:text-indigo-700 cursor-pointer"
          />
        </div>

        <div>
          <label htmlFor="office-comp-fmt" className="block text-xs font-bold text-slate-700 mb-1.5">
            Format
          </label>
          <select
            id="office-comp-fmt"
            value={format}
            onChange={(e) => setFormat(e.target.value as TargetFormat)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
          >
            <option value="image/jpeg">JPEG (.jpg — best for Docs/Slides)</option>
            <option value="image/webp">WebP (.webp)</option>
            <option value="image/png">PNG (.png — lossless/transparency)</option>
          </select>
        </div>

        <div>
          <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
            <label htmlFor="office-comp-q">Quality</label>
            <span>{Math.round(quality * 100)}%</span>
          </div>
          <input
            id="office-comp-q"
            type="range"
            min={0.35}
            max={0.98}
            step={0.01}
            disabled={format === 'image/png'}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full accent-indigo-600 disabled:opacity-40 cursor-pointer"
          />
        </div>

        <div>
          <label htmlFor="office-comp-max" className="block text-xs font-bold text-slate-700 mb-1.5">
            Max Side (px)
          </label>
          <select
            id="office-comp-max"
            value={maxDimension}
            onChange={(e) => setMaxDimension(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
          >
            <option value={0}>Original Size</option>
            <option value={1920}>1920px (Full HD Slide)</option>
            <option value={1600}>1600px (Doc / Report)</option>
            <option value={1080}>1080px (Compact)</option>
          </select>
        </div>
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={handleCompress}
          disabled={!file || loading}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 px-7 py-3 text-sm font-bold text-white shadow cursor-pointer"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Minimize2 className="h-4 w-4" />}
          <span>{loading ? 'Compressing...' : 'Compress Image for Office'}</span>
        </button>
      </div>

      {file && result && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-900">{result.fileName}</p>
            <p className="text-xs text-slate-600">
              {formatBytes(file.size)} &rarr; <strong>{formatBytes(result.size)}</strong> (
              {savingsPct >= 0 ? `${savingsPct}% smaller` : `${Math.abs(savingsPct)}% larger`}) &bull;{' '}
              {result.width}&times;{result.height}px
            </p>
          </div>
          <a
            href={result.url}
            download={result.fileName}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white"
          >
            <Download className="h-4 w-4" />
            <span>Download</span>
          </a>
        </div>
      )}
    </div>
  );
}