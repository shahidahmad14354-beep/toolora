'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Pipette, RotateCcw, Copy, Check } from 'lucide-react';
import PDFUploader from '../../pdf/PDFUploader';
import { formatBytes } from '../imageUtils';

function toHex(n: number): string {
  return Math.max(0, Math.min(255, Math.round(n)))
    .toString(16)
    .padStart(2, '0')
    .toUpperCase();
}

export default function ColorPickerImage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [pickedHex, setPickedHex] = useState<string>('#4F46E5');
  const [pickedRgb, setPickedRgb] = useState<string>('rgb(79, 70, 229)');
  const [copied, setCopied] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgElRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileSelected = (incoming: File[]) => {
    const selected = incoming[0];
    if (!selected) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = URL.createObjectURL(selected);
    setFile(selected);
    setPreviewUrl(url);
    setCopied(false);
  };

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setPickedHex('#4F46E5');
    setPickedRgb('rgb(79, 70, 229)');
    setCopied(false);
  };

  const handlePickFromClick = (e: React.MouseEvent<HTMLImageElement>) => {
    const img = imgElRef.current;
    if (!img || img.naturalWidth === 0 || img.naturalHeight === 0) return;

    const rect = img.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
    const relY = (e.clientY - rect.top) / Math.max(1, rect.height);

    const px = Math.max(0, Math.min(img.naturalWidth - 1, Math.floor(relX * img.naturalWidth)));
    const py = Math.max(0, Math.min(img.naturalHeight - 1, Math.floor(relY * img.naturalHeight)));

    let offscreen = canvasRef.current;
    if (!offscreen) {
      offscreen = document.createElement('canvas');
      canvasRef.current = offscreen;
    }
    offscreen.width = img.naturalWidth;
    offscreen.height = img.naturalHeight;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(px, py, 1, 1).data;
    const r = data[0];
    const g = data[1];
    const b = data[2];

    setPickedHex(`#${toHex(r)}${toHex(g)}${toHex(b)}`);
    setPickedRgb(`rgb(${r}, ${g}, ${b})`);
    setCopied(false);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(pickedHex);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  if (!file || !previewUrl) {
    return (
      <PDFUploader
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple={false}
        buttonLabel="Select Image to Pick Colors"
        helperText="Click anywhere on an image to inspect its exact HEX and RGB color"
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

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-3">
          <span
            style={{ backgroundColor: pickedHex }}
            className="h-11 w-11 rounded-xl border border-slate-300 shadow-xs shrink-0"
          />
          <div>
            <p className="text-sm font-extrabold font-mono text-slate-900">{pickedHex}</p>
            <p className="text-xs font-mono text-slate-500">{pickedRgb}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Copied HEX' : 'Copy HEX'}</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-100 p-4 flex flex-col items-center">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-3">
          <Pipette className="h-3.5 w-3.5 text-indigo-600" />
          <span>Click anywhere on the picture to sample a color</span>
        </p>
        <img
          ref={imgElRef}
          src={previewUrl}
          alt="Color sampler target"
          onClick={handlePickFromClick}
          className="max-h-80 max-w-full object-contain rounded-lg cursor-crosshair shadow-xs"
        />
      </div>
    </div>
  );
}