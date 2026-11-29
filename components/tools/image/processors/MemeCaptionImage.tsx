'use client';

import React, { useEffect, useState } from 'react';
import {
  Type,
  RotateCcw,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import PDFUploader from '../../pdf/PDFUploader';
import DownloadImagePreview from '../DownloadImagePreview';
import { canvasToBlob, formatBytes, getBaseFileName, loadImageFromFile } from '../imageUtils';

interface OutputState {
  fileName: string;
  blob: Blob;
  previewUrl: string;
  dimensions: { width: number; height: number };
}

export default function MemeCaptionImage() {
  const [file, setFile] = useState<File | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string | null>(null);
  const [topText, setTopText] = useState<string>('WHEN YOUR CODE WORKS');
  const [bottomText, setBottomText] = useState<string>('ON THE FIRST TRY');
  const [textColor, setTextColor] = useState<string>('#ffffff');
  const [fontScale, setFontScale] = useState<number>(7.5);
  const [uppercase, setUppercase] = useState<boolean>(true);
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

  const handleFileSelected = (incoming: File[]) => {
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
    setTopText('WHEN YOUR CODE WORKS');
    setBottomText('ON THE FIRST TRY');
    setTextColor('#ffffff');
    setFontScale(7.5);
    setUppercase(true);
    setErrorMsg(null);
    setOutput(null);
    setIsProcessing(false);
  };

  const formatLine = (raw: string) => (uppercase ? raw.trim().toUpperCase() : raw.trim());

  const handleGenerate = async () => {
    if (!file) return;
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

      const fontSize = Math.max(22, Math.round(canvas.height * (fontScale / 100)));
      const padY = Math.max(20, Math.round(canvas.height * 0.08));

      ctx.font = `900 ${fontSize}px Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = textColor;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = Math.max(3, Math.round(fontSize * 0.12));
      ctx.lineJoin = 'round';

      const topFormatted = formatLine(topText);
      const bottomFormatted = formatLine(bottomText);

      if (topFormatted) {
        ctx.textBaseline = 'top';
        ctx.strokeText(topFormatted, canvas.width / 2, padY * 0.4);
        ctx.fillText(topFormatted, canvas.width / 2, padY * 0.4);
      }

      if (bottomFormatted) {
        ctx.textBaseline = 'bottom';
        ctx.strokeText(bottomFormatted, canvas.width / 2, canvas.height - padY * 0.4);
        ctx.fillText(bottomFormatted, canvas.width / 2, canvas.height - padY * 0.4);
      }

      const blob = await canvasToBlob(canvas, 'image/jpeg', 0.92);
      const outName = `${getBaseFileName(file.name, 'meme')}-captioned.jpg`;
      const previewUrl = URL.createObjectURL(blob);

      setOutput({
        fileName: outName,
        blob,
        previewUrl,
        dimensions: { width: canvas.width, height: canvas.height },
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to create meme.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!file) {
    return (
      <PDFUploader
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple={false}
        buttonLabel="Select Image for Caption"
        helperText="Add bold top and bottom meme or social captions to any image"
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

      {/* Live On-Image Caption Preview */}
      {sourcePreviewUrl && (
        <div className="rounded-xl border border-slate-200 bg-slate-900/95 p-4 flex flex-col items-center">
          <div className="relative inline-block max-w-full overflow-hidden rounded-lg">
            <img
              src={sourcePreviewUrl}
              alt="Caption preview"
              className="block max-h-72 max-w-full object-contain"
            />
            {formatLine(topText) && (
              <div
                style={{ color: textColor, textShadow: '0 2px 6px rgba(0,0,0,0.9)' }}
                className="pointer-events-none absolute inset-x-3 top-3 text-center font-black tracking-wide text-lg sm:text-xl"
              >
                {formatLine(topText)}
              </div>
            )}
            {formatLine(bottomText) && (
              <div
                style={{ color: textColor, textShadow: '0 2px 6px rgba(0,0,0,0.9)' }}
                className="pointer-events-none absolute inset-x-3 bottom-3 text-center font-black tracking-wide text-lg sm:text-xl"
              >
                {formatLine(bottomText)}
              </div>
            )}
          </div>
        </div>
      )}

      {/* All Caption Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <div>
          <label htmlFor="meme-top" className="block text-xs font-bold text-slate-700 mb-1">
            Top Caption
          </label>
          <input
            id="meme-top"
            type="text"
            value={topText}
            onChange={(e) => setTopText(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="meme-bottom" className="block text-xs font-bold text-slate-700 mb-1">
            Bottom Caption
          </label>
          <input
            id="meme-bottom"
            type="text"
            value={bottomText}
            onChange={(e) => setBottomText(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="meme-color" className="block text-xs font-bold text-slate-700 mb-1">
            Text Color
          </label>
          <input
            id="meme-color"
            type="color"
            value={textColor}
            onChange={(e) => setTextColor(e.target.value)}
            className="h-[38px] w-full rounded-lg border border-slate-300 bg-white px-1 py-1 cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
            <label htmlFor="meme-scale">Font Size</label>
            <span>{fontScale}%</span>
          </div>
          <input
            id="meme-scale"
            type="range"
            min={4}
            max={13}
            step={0.5}
            value={fontScale}
            onChange={(e) => setFontScale(Number(e.target.value))}
            className="w-full accent-indigo-600 mt-2 cursor-pointer"
          />
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={() => setUppercase((u) => !u)}
            className={`w-full rounded-lg border px-3 py-2 text-xs font-bold cursor-pointer ${
              uppercase
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            {uppercase ? 'ALL CAPS: ON' : 'ALL CAPS: OFF'}
          </button>
        </div>
      </div>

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
              <span>Generating Image...</span>
            </>
          ) : (
            <>
              <Type className="h-5 w-5" />
              <span>Create &amp; Preview Download</span>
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