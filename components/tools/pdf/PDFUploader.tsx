'use client';

import React, { useCallback, useId, useRef, useState } from 'react';
import { UploadCloud, AlertCircle, FilePlus2 } from 'lucide-react';

interface PDFUploaderProps {
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  buttonLabel?: string;
  helperText?: string;
  onFilesChange: (files: File[]) => void;
}

function matchesAcceptedType(file: File, accept: string): boolean {
  if (!accept || accept.trim() === '' || accept.trim() === '*') {
    return true;
  }

  const tokens = accept
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  if (tokens.length === 0) return true;

  const fileName = file.name.toLowerCase();
  const fileMime = (file.type || '').toLowerCase();

  return tokens.some((token) => {
    if (token.startsWith('.')) {
      return fileName.endsWith(token);
    }
    if (token.endsWith('/*')) {
      const prefix = token.slice(0, token.length - 1);
      return fileMime.startsWith(prefix);
    }
    return fileMime === token;
  });
}

export default function PDFUploader({
  accept = 'application/pdf,.pdf',
  multiple = false,
  maxFiles,
  buttonLabel = 'Select PDF File',
  helperText = 'Drag and drop your file here or choose from your device',
  onFilesChange,
}: PDFUploaderProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const processIncomingFiles = useCallback(
    (rawList: FileList | File[] | null) => {
      if (!rawList) return;
      const items = Array.from(rawList);
      if (items.length === 0) return;

      const validFiles = items.filter((f) => matchesAcceptedType(f, accept));
      const rejectedCount = items.length - validFiles.length;

      if (validFiles.length === 0) {
        setValidationError(
          `Unsupported file format. Please select a valid file (${accept}).`
        );
        return;
      }

      if (!multiple) {
        setValidationError(
          rejectedCount > 0
            ? `Skipped ${rejectedCount} unsupported file(s) and loaded ${validFiles[0].name}.`
            : null
        );
        onFilesChange([validFiles[0]]);
        return;
      }

      let selectedBatch = validFiles;
      let truncatedCount = 0;

      if (typeof maxFiles === 'number' && maxFiles > 0 && validFiles.length > maxFiles) {
        truncatedCount = validFiles.length - maxFiles;
        selectedBatch = validFiles.slice(0, maxFiles);
      }

      const notices: string[] = [];
      if (rejectedCount > 0) {
        notices.push(
          `skipped ${rejectedCount} unsupported ${rejectedCount === 1 ? 'file' : 'files'}`
        );
      }
      if (truncatedCount > 0) {
        notices.push(
          `capped at the first ${maxFiles} ${maxFiles === 1 ? 'file' : 'files'} (${truncatedCount} extra skipped)`
        );
      }

      setValidationError(
        notices.length > 0
          ? `Loaded ${selectedBatch.length} valid ${
              selectedBatch.length === 1 ? 'file' : 'files'
            } (${notices.join('; ')}).`
          : null
      );

      onFilesChange(selectedBatch);
    },
    [accept, multiple, maxFiles, onFilesChange]
  );

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    processIncomingFiles(e.dataTransfer?.files ?? null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    processIncomingFiles(e.target.files);
    e.target.value = '';
  };

  const handleButtonClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="w-full space-y-4">
      <div
        role="region"
        aria-label="File upload dropzone"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`w-full rounded-2xl border-2 border-dashed transition-all px-4 sm:px-8 py-10 sm:py-14 text-center ${
          isDragging
            ? 'border-rose-500 bg-rose-50/60 scale-[1.005]'
            : 'border-slate-300 bg-slate-50/60 hover:border-rose-400 hover:bg-rose-50/20'
        }`}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleInputChange}
          className="sr-only"
        />

        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 shadow-xs">
          <UploadCloud className="h-7 w-7" />
        </div>

        <p className="text-base sm:text-lg font-extrabold text-slate-900">
          {isDragging
            ? multiple
              ? 'Drop your files here to load'
              : 'Drop your file here to load'
            : multiple
            ? 'Drag and drop multiple files here or choose files'
            : 'Drag and drop a file here or choose from your device'}
        </p>

        <p className="mt-1.5 text-xs sm:text-sm text-slate-500 max-w-2xl mx-auto">
          {helperText} &bull; Processed locally in your browser.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleButtonClick}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-6 sm:px-7 py-3 text-sm sm:text-base font-bold text-white shadow-sm hover:bg-rose-700 active:scale-[0.99] transition-all cursor-pointer"
          >
            <FilePlus2 className="h-4 w-4 sm:h-5 sm:w-5" />
            <span>{buttonLabel}</span>
          </button>
        </div>

        <p className="mt-4 text-[11px] font-medium text-slate-400">
          Accepted formats: <span className="font-semibold text-slate-500">{accept}</span>
          {multiple ? ' • Multiple files supported' : ' • Single file'}
          {typeof maxFiles === 'number' && maxFiles > 0 ? ` • Up to ${maxFiles} files` : ''}
        </p>
      </div>

      {validationError && (
        <div
          role="alert"
          className="w-full flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>{validationError}</span>
        </div>
      )}
    </div>
  );
}