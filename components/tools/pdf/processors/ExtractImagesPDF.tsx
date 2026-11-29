'use client';

import React, { useState } from 'react';
import JSZip from 'jszip';
import {
  Images,
  Download,
  FileArchive,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import PDFUploader from '../PDFUploader';

interface ExtractedEmbeddedImage {
  id: string;
  pageNumber: number;
  width: number;
  height: number;
  dataUrl: string;
  fileName: string;
}

const getCleanBaseName = (fileName: string, fallback = 'document'): string => {
  const cleaned = fileName.replace(/\.pdf$/i, '').trim();
  return cleaned.length > 0 ? cleaned : fallback;
};

const formatFileSize = (size: number): string => {
  if (!Number.isFinite(size) || size <= 0) return '0 B';
  if (size < 1024) return `${size} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = size / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(1)} ${units[unitIndex]}`;
};

const triggerDataUrlDownload = (dataUrl: string, fileName: string) => {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] || '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function loadClientPdfJs() {
  if (typeof window === 'undefined') {
    throw new Error('Image extraction can only run in the browser.');
  }
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
  return pdfjs;
}

function resolvePdfObject(
  objs: { get: (id: string, cb?: (obj: unknown) => void) => unknown },
  objId: string
): Promise<unknown> {
  return new Promise((resolve) => {
    try {
      const existing = objs.get(objId, (resolved) => {
        resolve(resolved ?? null);
      });
      if (existing) {
        resolve(existing);
      }
    } catch {
      resolve(null);
    }
  });
}

function rawPdfImageToPngDataUrl(
  imgObj: unknown
): { dataUrl: string; width: number; height: number } | null {
  if (!imgObj || typeof imgObj !== 'object') return null;

  const record = imgObj as {
    width?: number;
    height?: number;
    data?: Uint8ClampedArray | Uint8Array | null;
    bitmap?: ImageBitmap | HTMLCanvasElement | HTMLImageElement | null;
    kind?: number;
  };

  const width = Number(record.width) || 0;
  const height = Number(record.height) || 0;

  // Case 1: Already decoded as ImageBitmap / Canvas / HTMLImageElement
  if (record.bitmap) {
    const bmp = record.bitmap;
    const w =
      width ||
      ('width' in bmp && typeof bmp.width === 'number' ? bmp.width : 0);
    const h =
      height ||
      ('height' in bmp && typeof bmp.height === 'number' ? bmp.height : 0);
    if (w <= 0 || h <= 0) return null;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(bmp as CanvasImageSource, 0, 0, w, h);
    return {
      dataUrl: canvas.toDataURL('image/png'),
      width: w,
      height: h,
    };
  }

  // Case 2: Raw pixel buffer (RGB or RGBA)
  if (record.data && width > 0 && height > 0) {
    const pixelCount = width * height;
    const src = record.data;
    const rgba = new Uint8ClampedArray(pixelCount * 4);

    if (src.length === pixelCount * 4) {
      rgba.set(src);
    } else if (src.length === pixelCount * 3) {
      // Expand RGB (3 bytes/pixel) -> RGBA (4 bytes/pixel)
      for (let i = 0, j = 0; i < pixelCount; i++, j += 3) {
        rgba[i * 4] = src[j];
        rgba[i * 4 + 1] = src[j + 1];
        rgba[i * 4 + 2] = src[j + 2];
        rgba[i * 4 + 3] = 255;
      }
    } else if (src.length === pixelCount) {
      // Grayscale (1 byte/pixel) -> RGBA
      for (let i = 0; i < pixelCount; i++) {
        const g = src[i];
        rgba[i * 4] = g;
        rgba[i * 4 + 1] = g;
        rgba[i * 4 + 2] = g;
        rgba[i * 4 + 3] = 255;
      }
    } else {
      return null;
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const imageData = ctx.createImageData(width, height);
    imageData.data.set(rgba);
    ctx.putImageData(imageData, 0, 0);

    return {
      dataUrl: canvas.toDataURL('image/png'),
      width,
      height,
    };
  }

  return null;
}

export default function ExtractImagesPDF() {
  const [file, setFile] = useState<File | null>(null);
  const [images, setImages] = useState<ExtractedEmbeddedImage[]>([]);
  const [minDimension, setMinDimension] = useState<number>(24);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const extractEmbeddedFromPdf = async (targetFile: File, minSizeFilter: number) => {
    setIsProcessing(true);
    setErrorMsg(null);
    setStatusMsg(null);
    setImages([]);

    try {
      const pdfjs = await loadClientPdfJs();
      const { OPS } = pdfjs;
      const bytes = new Uint8Array(await targetFile.arrayBuffer());

      // isOffscreenCanvasSupported: false helps ensure image objects expose bitmap/data cleanly
      const loadingTask = pdfjs.getDocument({
        data: bytes,
        isOffscreenCanvasSupported: false,
      });
      const pdfDoc = await loadingTask.promise;
      const baseName = getCleanBaseName(targetFile.name, 'pdf-image');
      const extracted: ExtractedEmbeddedImage[] = [];
      const seenObjectKeys = new Set<string>();

      for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
        const page = await pdfDoc.getPage(pageNum);
        const opList = await page.getOperatorList();
        const { fnArray, argsArray } = opList;

        let pageImgIndex = 0;

        for (let i = 0; i < fnArray.length; i++) {
          const fn = fnArray[i];
          const args = argsArray[i];

          const opsRecord = OPS as Record<string, number | undefined>;
          const isImageOp =
            fn === OPS.paintImageXObject ||
            fn === OPS.paintImageXObjectRepeat ||
            fn === OPS.paintInlineImageXObject;
            (typeof opsRecord.paintXObject === 'number' && fn === opsRecord.paintXObject) ||
            (typeof opsRecord.paintJpegXObject === 'number' && fn === opsRecord.paintJpegXObject);

          if (!isImageOp || !Array.isArray(args)) continue;

          let imgObj: unknown = null;
          let dedupeKey = '';

          if (fn === OPS.paintInlineImageXObject) {
            imgObj = args[0];
            pageImgIndex += 1;
            dedupeKey = `p${pageNum}-inline-${i}`;
          } else {
            const objId = typeof args[0] === 'string' ? args[0] : '';
            if (!objId) continue;

            dedupeKey = `${objId}`;
            if (seenObjectKeys.has(dedupeKey)) continue;
            seenObjectKeys.add(dedupeKey);

            const store = objId.startsWith('g_') ? page.commonObjs : page.objs;
            imgObj = await resolvePdfObject(store, objId);
            pageImgIndex += 1;
          }

          const converted = rawPdfImageToPngDataUrl(imgObj);
          if (!converted) continue;

          // Skip tiny decorative dots/spacers if user enabled minimum size filter
          if (
            minSizeFilter > 0 &&
            (converted.width < minSizeFilter || converted.height < minSizeFilter)
          ) {
            continue;
          }

          const totalIndex = extracted.length + 1;
          extracted.push({
            id: `${dedupeKey}-${totalIndex}`,
            pageNumber: pageNum,
            width: converted.width,
            height: converted.height,
            dataUrl: converted.dataUrl,
            fileName: `${baseName}-p${pageNum}-img${pageImgIndex}.png`,
          });
        }

        page.cleanup();
      }

      setImages(extracted);
      if (extracted.length === 0) {
        setStatusMsg(
          'No embedded pictures were found in this PDF (or they were smaller than your minimum size filter).'
        );
      } else {
        setStatusMsg(
          `Found and extracted ${extracted.length} embedded ${
            extracted.length === 1 ? 'picture' : 'pictures'
          } from ${pdfDoc.numPages} ${pdfDoc.numPages === 1 ? 'page' : 'pages'}.`
        );
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to extract embedded images.';
      setErrorMsg(
        message.toLowerCase().includes('password') || message.toLowerCase().includes('encrypt')
          ? 'This PDF is password-protected. Please unlock it first.'
          : `Could not extract images: ${message}`
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileSelected = async (incoming: File[]) => {
    const selected = incoming[0];
    if (!selected) return;
    setFile(selected);
    await extractEmbeddedFromPdf(selected, minDimension);
  };

  const handleFilterChange = async (nextMin: number) => {
    setMinDimension(nextMin);
    if (file) {
      await extractEmbeddedFromPdf(file, nextMin);
    }
  };

  const handleDownloadZip = async () => {
    if (!file || images.length === 0) return;

    setIsZipping(true);
    setErrorMsg(null);

    try {
      const zip = new JSZip();
      const baseName = getCleanBaseName(file.name, 'extracted-pictures');
      const folderName = `${baseName}-embedded-images`;
      const folder = zip.folder(folderName);

      for (const item of images) {
        const bytes = dataUrlToUint8Array(item.dataUrl);
        if (folder) {
          folder.file(item.fileName, bytes);
        } else {
          zip.file(`${folderName}/${item.fileName}`, bytes);
        }
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${folderName}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to build ZIP archive.';
      setErrorMsg(message);
    } finally {
      setIsZipping(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setImages([]);
    setMinDimension(24);
    setErrorMsg(null);
    setStatusMsg(null);
    setIsProcessing(false);
    setIsZipping(false);
  };

  if (!file) {
    return (
      <PDFUploader
        accept="application/pdf,.pdf"
        multiple={false}
        buttonLabel="Select PDF to Extract Pictures"
        helperText="Drag and drop a PDF file here to extract only embedded images (not full pages)"
        onFilesChange={handleFileSelected}
      />
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-slate-900">{file.name}</p>
          <p className="text-xs text-slate-500">
            {formatFileSize(file.size)} &bull; {images.length} embedded{' '}
            {images.length === 1 ? 'picture' : 'pictures'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Minimum image size filter"
            value={minDimension}
            onChange={(e) => handleFilterChange(Number(e.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
          >
            <option value={0}>All Sizes (incl. icons)</option>
            <option value={24}>Skip tiny icons (&lt; 24px)</option>
            <option value={80}>Photos &amp; banners (&ge; 80px)</option>
          </select>

          {images.length > 0 && (
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={isProcessing || isZipping}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {isZipping ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FileArchive className="h-3.5 w-3.5" />
              )}
              <span>Download ZIP ({images.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Change File</span>
          </button>
        </div>
      </div>

      {isProcessing && (
        <div className="flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white py-10 text-sm font-semibold text-slate-700">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
          <span>Scanning PDF operators for embedded pictures...</span>
        </div>
      )}

      {!isProcessing && images.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {images.map((img) => (
            <div
              key={img.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs"
            >
              <div className="flex h-48 items-center justify-center overflow-hidden rounded-lg bg-slate-100 p-2">
                <img
                  src={img.dataUrl}
                  alt={`Page ${img.pageNumber} embedded picture`}
                  className="max-h-full max-w-full object-contain"
                />
              </div>

              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 font-bold text-slate-800">
                    <Images className="h-3.5 w-3.5 text-indigo-600" />
                    Page {img.pageNumber}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">
                    {img.width} &times; {img.height}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => triggerDataUrlDownload(img.dataUrl, img.fileName)}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Picture</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {statusMsg && !isProcessing && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{statusMsg}</span>
        </div>
      )}
    </div>
  );
}