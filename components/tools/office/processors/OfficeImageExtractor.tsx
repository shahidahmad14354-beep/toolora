'use client';

import React, { useEffect, useState } from 'react';
import { Download, FolderArchive, Image as ImageIcon, Loader2 } from 'lucide-react';
import {
  ExtractedMediaItem,
  extractImagesFromOfficeFile,
  formatBytes,
} from '../zipMediaUtils';

export default function OfficeImageExtractor() {
  const [file, setFile] = useState<File | null>(null);
  const [items, setItems] = useState<ExtractedMediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      items.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, [items]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0] ?? null;
    items.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setItems([]);
    setError('');
    setFile(picked);

    if (!picked) return;
    setLoading(true);
    try {
      const extracted = await extractImagesFromOfficeFile(picked);
      setItems(extracted);
      if (extracted.length === 0) {
        setError('No embedded images were found inside word/media or xl/media for this file.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to read Office file.');
    } finally {
      setLoading(false);
    }
  };

  const downloadSingle = (item: ExtractedMediaItem) => {
    const a = document.createElement('a');
    a.href = item.previewUrl;
    a.download = item.fileName;
    a.click();
  };

  const downloadAllSequentially = () => {
    items.forEach((item, idx) => {
      setTimeout(() => downloadSingle(item), idx * 140);
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <label htmlFor="office-extract-input" className="block text-sm font-bold text-slate-900">
            Select Excel (.xlsx, .xlsm) or Word (.docx) File
          </label>
          <p className="text-xs text-slate-500">
            Processed locally in your browser—files are never uploaded.
          </p>
        </div>

        <input
          id="office-extract-input"
          type="file"
          accept=".xlsx,.xlsm,.docx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleFileChange}
          className="block text-xs text-slate-700 file:mr-3 file:rounded-xl file:border-0 file:bg-indigo-600 file:px-4 file:py-2.5 file:font-bold file:text-white hover:file:bg-indigo-700 cursor-pointer"
        />
      </div>

      {loading && (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-8 text-sm font-semibold text-slate-700">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
          <span>Scanning Office archive for embedded images...</span>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {items.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-900 text-white px-5 py-3.5">
            <div className="flex items-center gap-2 text-sm font-bold">
              <FolderArchive className="h-4 w-4 text-indigo-400" />
              <span>
                {file?.name} &bull; {items.length} image{items.length > 1 ? 's' : ''} found
              </span>
            </div>
            <button
              type="button"
              onClick={downloadAllSequentially}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download All ({items.length})</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((item) => {
              const isBrowserPreviewable =
                item.mimeType.startsWith('image/') &&
                !item.mimeType.includes('emf') &&
                !item.mimeType.includes('wmf');

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col justify-between gap-3 shadow-sm"
                >
                  <div className="h-40 rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden">
                    {isBrowserPreviewable ? (
                      <img
                        src={item.previewUrl}
                        alt={item.fileName}
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-slate-500 text-xs">
                        <ImageIcon className="h-7 w-7" />
                        <span>{item.fileName}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">{item.fileName}</p>
                      <p className="text-[11px] text-slate-500">{formatBytes(item.sizeBytes)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadSingle(item)}
                      className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-slate-900 hover:bg-slate-800 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Save</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}