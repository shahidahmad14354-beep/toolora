'use client';

import React, { useState } from 'react';
import JSZip from 'jszip';
import {
  FileArchive,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import PDFUploader from '../../pdf/PDFUploader';
import { canvasToBlob, downloadBlob, formatBytes, getBaseFileName, loadImageFromFile } from '../imageUtils';

export default function BulkCompressImage() {
  const [files, setFiles] = useState<File[]>([]);
  const [quality, setQuality] = useState<number>(0.75);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resultSummary, setResultSummary] = useState<{
    zipName: string;
    totalOut: number;
  } | null>(null);

  const handleFilesSelected = (incoming: File[]) => {
    if (incoming.length === 0) return;
    setFiles((prev) => [...prev, ...incoming]);
    setErrorMsg(null);
    setResultSummary(null);
  };

  const handleReset = () => {
    setFiles([]);
    setQuality(0.75);
    setErrorMsg(null);
    setResultSummary(null);
    setIsProcessing(false);
  };

  const handleBulkCompress = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    setErrorMsg(null);
    setResultSummary(null);

    try {
      const zip = new JSZip();
      const folder = zip.folder('toolora-compressed-images');
      let totalOut = 0;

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

        const blob = await canvasToBlob(canvas, 'image/jpeg', quality);
        totalOut += blob.size;
        const outName = `${getBaseFileName(item.name, 'image')}-compressed.jpg`;
        const buf = new Uint8Array(await blob.arrayBuffer());

        if (folder) {
          folder.file(outName, buf);
        } else {
          zip.file(`toolora-compressed-images/${outName}`, buf);
        }
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const zipName = `toolora-batch-compressed-${files.length}-images.zip`;
      downloadBlob(zipBlob, zipName);
      setResultSummary({ zipName, totalOut });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Bulk compression failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (files.length === 0) {
    return (
      <PDFUploader
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple={true}
        maxFiles={25}
        buttonLabel="Select Multiple Images"
        helperText="Compress up to 25 images at once and download them in one ZIP archive"
        onFilesChange={handleFilesSelected}
      />
    );
  }

  const totalIn = files.reduce((acc, f) => acc + f.size, 0);

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div>
          <p className="text-sm font-bold text-slate-900">
            {files.length} {files.length === 1 ? 'image' : 'images'} selected
          </p>
          <p className="text-xs text-slate-500">Total original size: {formatBytes(totalIn)}</p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
        <div className="flex justify-between text-xs font-bold text-slate-700">
          <label htmlFor="bulk-q">Compression Quality (JPG)</label>
          <span>{Math.round(quality * 100)}%</span>
        </div>
        <input
          id="bulk-q"
          type="range"
          min={0.2}
          max={0.95}
          step={0.05}
          value={quality}
          onChange={(e) => setQuality(Number(e.target.value))}
          className="w-full accent-indigo-600 cursor-pointer"
        />
      </div>

      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={handleBulkCompress}
          disabled={isProcessing}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Compressing Batch...</span>
            </>
          ) : (
            <>
              <FileArchive className="h-5 w-5" />
              <span>Compress All &amp; Download ZIP</span>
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

      {resultSummary && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            Downloaded <strong>{resultSummary.zipName}</strong> (Compressed images total:{' '}
            <strong>{formatBytes(resultSummary.totalOut)}</strong>).
          </span>
        </div>
      )}
    </div>
  );
}