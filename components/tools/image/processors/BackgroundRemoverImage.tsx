'use client';

import React, { useState } from 'react';
import {
  Eraser,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import PDFUploader from '../../pdf/PDFUploader';
import { downloadBlob, formatBytes, getBaseFileName } from '../imageUtils';

export default function BackgroundRemoverImage() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [doneFileName, setDoneFileName] = useState<string | null>(null);

  const handleFileSelected = (incoming: File[]) => {
    const selected = incoming[0];
    if (!selected) return;
    setFile(selected);
    setErrorMsg(null);
    setDoneFileName(null);
  };

  const handleReset = () => {
    setFile(null);
    setErrorMsg(null);
    setDoneFileName(null);
    setIsProcessing(false);
  };

  const handleRemoveBg = async () => {
    if (!file) return;
    setIsProcessing(true);
    setErrorMsg(null);
    setDoneFileName(null);

    try {
      const moduleName = '@imgly/background-removal';
      const bgMod = (await import(/* webpackIgnore: true */ moduleName)) as {
        removeBackground?: (input: File | Blob) => Promise<Blob>;
        default?: (input: File | Blob) => Promise<Blob>;
      };

      const fn = bgMod.removeBackground ?? bgMod.default;
      if (typeof fn !== 'function') {
        throw new Error('Background removal handler not found.');
      }

      const outBlob = await fn(file);
      const outName = `${getBaseFileName(file.name, 'image')}-no-bg.png`;
      downloadBlob(outBlob, outName);
      setDoneFileName(outName);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Background removal failed.';
      setErrorMsg(
        msg.toLowerCase().includes('fetch') ||
          msg.toLowerCase().includes('module') ||
          msg.toLowerCase().includes('cannot find')
          ? 'Optional package @imgly/background-removal is not installed yet. Run "npm install @imgly/background-removal" to enable AI background removal.'
          : msg
      );
    } finally {
      setIsProcessing(false);
    }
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

      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={handleRemoveBg}
          disabled={isProcessing}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Removing Background...</span>
            </>
          ) : (
            <>
              <Eraser className="h-5 w-5" />
              <span>Remove Background &amp; Download PNG</span>
            </>
          )}
        </button>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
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