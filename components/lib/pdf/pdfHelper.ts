'use client';

/**
 * Triggers a clean browser download from a Uint8Array or Blob.
 */
export function downloadProcessedFile(
  data: Uint8Array | Blob,
  fileName: string,
  mimeType = 'application/pdf'
): void {
  if (typeof window === 'undefined') return;

  const blob =
    data instanceof Blob
      ? data
      : new Blob([new Uint8Array(data)], { type: mimeType });

  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 1500);
}

/**
 * Formats a base filename safely (removes .pdf extension and trims spaces).
 */
export function getCleanBaseName(fileName: string, fallback = 'document'): string {
  const cleaned = fileName.replace(/\.pdf$/i, '').trim();
  return cleaned.length > 0 ? cleaned : fallback;
}

/**
 * Formats bytes into readable file sizes (e.g., 1.25 MB).
 */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / Math.pow(1024, index);
  return `${value.toFixed(index === 0 ? 0 : 2)} ${units[index]}`;
}