'use client';

import React, { useEffect, useState } from 'react';
import {
  Eraser,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Download,
} from 'lucide-react';
import PDFUploader from '../../pdf/PDFUploader';
import { downloadBlob, formatBytes, getBaseFileName } from '../imageUtils';

export default function BackgroundRemoverImage() {
  const [file, setFile] = useState<File | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultPreviewUrl, setResultPreviewUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusText, setStatusText] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [doneFileName, setDoneFileName] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setSourcePreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setSourcePreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!resultBlob) {
      setResultPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(resultBlob);
    setResultPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [resultBlob]);

  const handleFileSelected = (incoming: File[]) => {
    const selected = incoming[0];
    if (!selected) return;
    setFile(selected);
    setResultBlob(null);
    setErrorMsg(null);
    setDoneFileName(null);
    setStatusText(null);
  };

  const handleReset = () => {
    setFile(null);
    setSourcePreviewUrl(null);
    setResultBlob(null);
    setResultPreviewUrl(null);
    setErrorMsg(null);
    setDoneFileName(null);
    setStatusText(null);
    setIsProcessing(false);
  };

  const handleRemoveBg = async () => {
    if (!file) return;
    setIsProcessing(true);
    setErrorMsg(null);
    setDoneFileName(null);
    setStatusText('Loading AI background model...');

    try {
      const bgMod = await import('@imgly/background-removal');
      const removeBackgroundFn = bgMod.removeBackground;

      if (typeof removeBackgroundFn !== 'function') {
        throw new Error('removeBackground function was not found in @imgly/background-removal.');
      }

      const outBlob = await removeBackgroundFn(file, {
        model: 'isnet_fp16',
        output: {
          format: 'image/png',
          quality: 1,
        },
        progress: (key, current, total) => {
          if (total > 0) {
            const pct = Math.min(100, Math.round((current / total) * 100));
            setStatusText(
              key.includes('fetch') || key.includes('model')
                ? `Preparing AI engine (${pct}%)...`
                : `Removing background (${pct}%)...`
            );
          }
        },
      });

      const outName = `${getBaseFileName(file.name, 'image')}-no-bg.png`;
      setResultBlob(outBlob);
      downloadBlob(outBlob, outName);
      setDoneFileName(outName);
      setStatusText(null);
    } catch (err) {
      const rawMessage =
        err instanceof Error ? err.message : 'Background removal failed in browser.';
      setErrorMsg(rawMessage);
      setStatusText(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadAgain = () => {
    if (!file || !resultBlob) return;
    const outName = `${getBaseFileName(file.name, 'image')}-no-bg.png`;
    downloadBlob(resultBlob, outName);
    setDoneFileName(outName);
  };

  if (!file) {
    return (
      <PDFUploader
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple={false}
        buttonLabel="Select Image to Remove Background"
        helperText="Cut out image backgrounds in the browser and export transparent PNG"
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

      {(sourcePreviewUrl || resultPreviewUrl) && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {sourcePreviewUrl && (
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                Original
              </p>
              <img
                src={sourcePreviewUrl}
                alt="Original image"
                className="max-h-64 w-full rounded-lg object-contain"
              />
            </div>
          )}

          {resultPreviewUrl && (
            <div className="rounded-xl border border-slate-200 bg-slate-100 p-3">
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                Background Removed
              </p>
              <img
                src={resultPreviewUrl}
                alt="Background removed preview"
                className="max-h-64 w-full rounded-lg object-contain"
              />
            </div>
          )}
        </div>
      )}

      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={handleRemoveBg}
          disabled={isProcessing}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>{statusText ?? 'Removing Background...'}</span>
            </>
          ) : (
            <>
              <Eraser className="h-5 w-5" />
              <span>Remove Background &amp; Download PNG</span>
            </>
          )}
        </button>

        {resultBlob && !isProcessing && (
          <button
            type="button"
            onClick={handleDownloadAgain}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-2 text-sm font-bold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Download PNG Again</span>
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {doneFileName && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>Downloaded {doneFileName}.</span>
        </div>
      )}
    </div>
  );
}