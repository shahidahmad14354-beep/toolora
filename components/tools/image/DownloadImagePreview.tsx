'use client';

import React from 'react';
import { Download, CheckCircle2, FileArchive } from 'lucide-react';
import { downloadBlob, formatBytes } from './imageUtils';

interface DownloadImagePreviewProps {
  fileName: string;
  blob: Blob;
  previewUrl: string;
  dimensions?: { width: number; height: number } | null;
  extraNote?: string;
  isZip?: boolean;
}

export default function DownloadImagePreview({
  fileName,
  blob,
  previewUrl,
  dimensions,
  extraNote,
  isZip = false,
}: DownloadImagePreviewProps) {
  const handleTriggerDownload = () => {
    downloadBlob(blob, fileName);
  };

  return (
    <div className="w-full rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-emerald-900">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <div>
            <p className="text-sm font-extrabold">Ready to Download: {fileName}</p>
            <p className="text-xs text-emerald-800/80">
              Size: <strong>{formatBytes(blob.size)}</strong>
              {dimensions ? ` • ${dimensions.width} × ${dimensions.height} px` : ''}
              {extraNote ? ` • ${extraNote}` : ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleTriggerDownload}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-emerald-700 transition-colors cursor-pointer"
        >
          {isZip ? <FileArchive className="h-4 w-4" /> : <Download className="h-4 w-4" />}
          <span>{isZip ? 'Download ZIP Again' : 'Download Image'}</span>
        </button>
      </div>

      {!isZip && previewUrl && (
        <div className="rounded-xl border border-emerald-200/80 bg-white p-3 sm:p-4 flex items-center justify-center">
          <img
            src={previewUrl}
            alt={`Output preview for ${fileName}`}
            className="max-h-72 max-w-full object-contain rounded-lg shadow-2xs"
          />
        </div>
      )}
    </div>
  );
}