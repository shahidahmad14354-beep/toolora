'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Crop,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Maximize,
} from 'lucide-react';
import PDFUploader from '../../pdf/PDFUploader';
import {
  canvasToBlob,
  downloadBlob,
  formatBytes,
  getBaseFileName,
  loadImageFromFile,
} from '../imageUtils';

interface CropBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

type AspectPreset = 'free' | '1:1' | '4:3' | '16:9';

export default function CropImage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [origSize, setOrigSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [cropBox, setCropBox] = useState<CropBox>({ x: 0, y: 0, width: 100, height: 100 });
  const [aspect, setAspect] = useState<AspectPreset>('free');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [doneFileName, setDoneFileName] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    startClientX: number;
    startClientY: number;
    initialBox: CropBox;
    stageWidth: number;
    stageHeight: number;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const makeInitialBox = (natW: number, natH: number, preset: AspectPreset): CropBox => {
    if (natW <= 0 || natH <= 0) return { x: 0, y: 0, width: 1, height: 1 };

    let ratio: number | null = null;
    if (preset === '1:1') ratio = 1;
    else if (preset === '4:3') ratio = 4 / 3;
    else if (preset === '16:9') ratio = 16 / 9;

    if (!ratio) {
      const w = Math.max(1, Math.round(natW * 0.8));
      const h = Math.max(1, Math.round(natH * 0.8));
      return {
        x: Math.round((natW - w) / 2),
        y: Math.round((natH - h) / 2),
        width: w,
        height: h,
      };
    }

    let boxW = natW * 0.75;
    let boxH = boxW / ratio;
    if (boxH > natH * 0.75) {
      boxH = natH * 0.75;
      boxW = boxH * ratio;
    }

    const w = Math.max(1, Math.round(boxW));
    const h = Math.max(1, Math.round(boxH));
    return {
      x: Math.max(0, Math.round((natW - w) / 2)),
      y: Math.max(0, Math.round((natH - h) / 2)),
      width: w,
      height: h,
    };
  };

  const handleFileSelected = async (incoming: File[]) => {
    const selected = incoming[0];
    if (!selected) return;

    setErrorMsg(null);
    setDoneFileName(null);

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    try {
      const img = await loadImageFromFile(selected);
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const nextPreviewUrl = URL.createObjectURL(selected);

      setFile(selected);
      setPreviewUrl(nextPreviewUrl);
      setOrigSize({ w, h });
      setAspect('free');
      setCropBox(makeInitialBox(w, h, 'free'));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to read image.');
    }
  };

  const handleAspectChange = (nextAspect: AspectPreset) => {
    setAspect(nextAspect);
    if (origSize.w > 0 && origSize.h > 0) {
      setCropBox(makeInitialBox(origSize.w, origSize.h, nextAspect));
    }
  };

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setOrigSize({ w: 0, h: 0 });
    setCropBox({ x: 0, y: 0, width: 100, height: 100 });
    setAspect('free');
    setErrorMsg(null);
    setDoneFileName(null);
    setIsProcessing(false);
  };

  const handlePointerDownBox = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current || origSize.w <= 0 || origSize.h <= 0) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);

    const rect = stageRef.current.getBoundingClientRect();
    dragStateRef.current = {
      startClientX: e.clientX,
      startClientY: e.clientY,
      initialBox: { ...cropBox },
      stageWidth: Math.max(1, rect.width),
      stageHeight: Math.max(1, rect.height),
    };
  };

  const handlePointerMoveBox = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || origSize.w <= 0 || origSize.h <= 0) return;

    const deltaStageX = e.clientX - drag.startClientX;
    const deltaStageY = e.clientY - drag.startClientY;

    const scaleX = origSize.w / drag.stageWidth;
    const scaleY = origSize.h / drag.stageHeight;

    const deltaNatX = deltaStageX * scaleX;
    const deltaNatY = deltaStageY * scaleY;

    const maxX = Math.max(0, origSize.w - drag.initialBox.width);
    const maxY = Math.max(0, origSize.h - drag.initialBox.height);

    const nextX = Math.max(0, Math.min(maxX, Math.round(drag.initialBox.x + deltaNatX)));
    const nextY = Math.max(0, Math.min(maxY, Math.round(drag.initialBox.y + deltaNatY)));

    setCropBox({
      ...drag.initialBox,
      x: nextX,
      y: nextY,
    });
  };

  const handlePointerUpBox = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragStateRef.current = null;
  };

  const handleCrop = async () => {
    if (!file || origSize.w <= 0 || origSize.h <= 0) return;

    setIsProcessing(true);
    setErrorMsg(null);
    setDoneFileName(null);

    try {
      const img = await loadImageFromFile(file);
      const sx = Math.max(0, Math.min(img.naturalWidth - 1, Math.round(cropBox.x)));
      const sy = Math.max(0, Math.min(img.naturalHeight - 1, Math.round(cropBox.y)));
      const sw = Math.max(1, Math.min(img.naturalWidth - sx, Math.round(cropBox.width)));
      const sh = Math.max(1, Math.min(img.naturalHeight - sy, Math.round(cropBox.height)));

      const canvas = document.createElement('canvas');
      canvas.width = sw;
      canvas.height = sh;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context is not available.');

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

      const isPng = file.type === 'image/png';
      const isWebp = file.type === 'image/webp';
      const mime = isPng ? 'image/png' : isWebp ? 'image/webp' : 'image/jpeg';
      const ext = isPng ? 'png' : isWebp ? 'webp' : 'jpg';

      const blob = await canvasToBlob(canvas, mime, isPng ? undefined : 0.92);
      const baseName = getBaseFileName(file.name, 'cropped-image');
      const outputName = `${baseName}-${sw}x${sh}.${ext}`;

      downloadBlob(blob, outputName);
      setDoneFileName(outputName);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to crop image.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!file || !previewUrl) {
    return (
      <PDFUploader
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple={false}
        buttonLabel="Select Image to Crop"
        helperText="Drag and drop an image to see the picture and position your crop area"
        onFilesChange={handleFileSelected}
      />
    );
  }

  const leftPct = origSize.w > 0 ? (cropBox.x / origSize.w) * 100 : 0;
  const topPct = origSize.h > 0 ? (cropBox.y / origSize.h) * 100 : 0;
  const widthPct = origSize.w > 0 ? (cropBox.width / origSize.w) * 100 : 100;
  const heightPct = origSize.h > 0 ? (cropBox.height / origSize.h) * 100 : 100;

  return (
    <div className="w-full space-y-5">
      {/* Top File Info + Reset */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div>
          <p className="truncate text-sm font-bold text-slate-900">{file.name}</p>
          <p className="text-xs text-slate-500">
            {formatBytes(file.size)} &bull; Original: {origSize.w} &times; {origSize.h} px &bull;
            Crop: <strong className="text-slate-700">{cropBox.width} &times; {cropBox.height} px</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Change Image</span>
        </button>
      </div>

      {/* Crop Toolbar: Ratio Presets + Exact Pixel Inputs */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['free', '1:1', '4:3', '16:9'] as AspectPreset[]).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handleAspectChange(preset)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  aspect === preset
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {preset === 'free' ? 'Free Ratio' : preset}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleAspectChange(aspect)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Maximize className="h-3.5 w-3.5" />
            <span>Center Crop Box</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label htmlFor="crop-x" className="block text-[11px] font-bold text-slate-600 mb-1">
              Left X (px)
            </label>
            <input
              id="crop-x"
              type="number"
              min={0}
              max={Math.max(0, origSize.w - cropBox.width)}
              value={cropBox.x}
              onChange={(e) => {
                const maxX = Math.max(0, origSize.w - cropBox.width);
                const val = Math.max(0, Math.min(maxX, Number(e.target.value) || 0));
                setCropBox((prev) => ({ ...prev, x: val }));
              }}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs sm:text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="crop-y" className="block text-[11px] font-bold text-slate-600 mb-1">
              Top Y (px)
            </label>
            <input
              id="crop-y"
              type="number"
              min={0}
              max={Math.max(0, origSize.h - cropBox.height)}
              value={cropBox.y}
              onChange={(e) => {
                const maxY = Math.max(0, origSize.h - cropBox.height);
                const val = Math.max(0, Math.min(maxY, Number(e.target.value) || 0));
                setCropBox((prev) => ({ ...prev, y: val }));
              }}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs sm:text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="crop-w" className="block text-[11px] font-bold text-slate-600 mb-1">
              Width (px)
            </label>
            <input
              id="crop-w"
              type="number"
              min={1}
              max={Math.max(1, origSize.w - cropBox.x)}
              value={cropBox.width}
              onChange={(e) => {
                const maxW = Math.max(1, origSize.w - cropBox.x);
                const val = Math.max(1, Math.min(maxW, Number(e.target.value) || 1));
                setCropBox((prev) => ({ ...prev, width: val }));
              }}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs sm:text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="crop-h" className="block text-[11px] font-bold text-slate-600 mb-1">
              Height (px)
            </label>
            <input
              id="crop-h"
              type="number"
              min={1}
              max={Math.max(1, origSize.h - cropBox.y)}
              value={cropBox.height}
              onChange={(e) => {
                const maxH = Math.max(1, origSize.h - cropBox.y);
                const val = Math.max(1, Math.min(maxH, Number(e.target.value) || 1));
                setCropBox((prev) => ({ ...prev, height: val }));
              }}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs sm:text-sm text-slate-900"
            />
          </div>
        </div>
      </div>

      {/* Interactive Picture Stage with Draggable Crop Box */}
      <div className="rounded-xl border border-slate-200 bg-slate-900/95 p-3 sm:p-5 flex flex-col items-center">
        <p className="text-xs text-slate-300 mb-3">
          Drag the highlighted crop box directly on the picture to position your cut
        </p>

        <div className="w-full flex items-center justify-center overflow-hidden">
          <div
            ref={stageRef}
            className="relative inline-block max-w-full select-none touch-none"
            style={{
              aspectRatio:
                origSize.w > 0 && origSize.h > 0 ? `${origSize.w} / ${origSize.h}` : undefined,
              maxHeight: '420px',
            }}
          >
            <img
              src={previewUrl}
              alt="Crop preview"
              draggable={false}
              className="block h-full w-full max-h-[420px] object-contain pointer-events-none"
            />

            {/* Darkened Outside Mask */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-black/50"
            />

            {/* Interactive Crop Window */}
            <div
              role="slider"
              aria-label="Drag crop region"
              aria-valuenow={cropBox.x}
              tabIndex={0}
              onPointerDown={handlePointerDownBox}
              onPointerMove={handlePointerMoveBox}
              onPointerUp={handlePointerUpBox}
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
                width: `${widthPct}%`,
                height: `${heightPct}%`,
              }}
              className="absolute cursor-move border-2 border-white shadow-[0_0_0_9999px_rgba(15,23,42,0.55)] ring-1 ring-indigo-500 flex items-center justify-center"
            >
              {/* Rule-of-thirds grid lines */}
              <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                <div className="border-r border-b border-white/25" />
                <div className="border-r border-b border-white/25" />
                <div className="border-b border-white/25" />
                <div className="border-r border-b border-white/25" />
                <div className="border-r border-b border-white/25" />
                <div className="border-b border-white/25" />
                <div className="border-r border-white/25" />
                <div className="border-r border-white/25" />
                <div />
              </div>

              <span className="pointer-events-none rounded bg-slate-950/80 px-2 py-0.5 text-[10px] font-bold text-white whitespace-nowrap">
                {cropBox.width} &times; {cropBox.height}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="flex flex-col items-center pt-1">
        <button
          type="button"
          onClick={handleCrop}
          disabled={isProcessing}
          className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-indigo-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-indigo-700 disabled:opacity-50 transition-all cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Cropping Image...</span>
            </>
          ) : (
            <>
              <Crop className="h-5 w-5" />
              <span>Crop &amp; Download</span>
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

      {doneFileName && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>Cropped and downloaded {doneFileName}.</span>
        </div>
      )}
    </div>
  );
}