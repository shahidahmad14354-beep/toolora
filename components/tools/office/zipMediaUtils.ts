export interface ExtractedMediaItem {
  id: string;
  archivePath: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  previewUrl: string;
}

const MIME_BY_EXT: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  bmp: 'image/bmp',
  svg: 'image/svg+xml',
  emf: 'image/x-emf',
  wmf: 'image/x-wmf',
};

function readUint16(view: DataView, offset: number): number {
  return view.getUint16(offset, true);
}

function readUint32(view: DataView, offset: number): number {
  return view.getUint32(offset, true);
}

async function inflateRaw(bytes: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('Browser decompression is not supported for compressed archive entries.');
  }
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  await writer.write(bytes as unknown as BufferSource);
  await writer.close();

  const reader = ds.readable.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    total += value.length;
  }

  const out = new Uint8Array(total);
  let pos = 0;
  for (const chunk of chunks) {
    out.set(chunk, pos);
    pos += chunk.length;
  }
  return out;
}

export async function extractImagesFromOfficeFile(file: File): Promise<ExtractedMediaItem[]> {
  const buffer = await file.arrayBuffer();
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  // Locate End of Central Directory record (0x06054b50)
  let eocdOffset = -1;
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (readUint32(view, i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error('Invalid Office archive (.docx / .xlsx). Make sure it is not password-protected or an old binary .doc/.xls file.');
  }

  const totalEntries = readUint16(view, eocdOffset + 10);
  let cdOffset = readUint32(view, eocdOffset + 16);

  const decoder = new TextDecoder();
  const results: ExtractedMediaItem[] = [];

  for (let entryIdx = 0; entryIdx < totalEntries; entryIdx++) {
    if (cdOffset + 46 > bytes.length || readUint32(view, cdOffset) !== 0x02014b50) {
      break;
    }

    const compressionMethod = readUint16(view, cdOffset + 10);
    const compressedSize = readUint32(view, cdOffset + 20);
    const fileNameLen = readUint16(view, cdOffset + 28);
    const extraLen = readUint16(view, cdOffset + 30);
    const commentLen = readUint16(view, cdOffset + 32);
    const localHeaderOffset = readUint32(view, cdOffset + 42);

    const nameBytes = bytes.subarray(cdOffset + 46, cdOffset + 46 + fileNameLen);
    const archivePath = decoder.decode(nameBytes).replace(/\\/g, '/');

    cdOffset += 46 + fileNameLen + extraLen + commentLen;

    const isMedia =
      (archivePath.startsWith('word/media/') || archivePath.startsWith('xl/media/')) &&
      !archivePath.endsWith('/');

    if (!isMedia) continue;

    if (localHeaderOffset + 30 > bytes.length || readUint32(view, localHeaderOffset) !== 0x04034b50) {
      continue;
    }

    const localNameLen = readUint16(view, localHeaderOffset + 26);
    const localExtraLen = readUint16(view, localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const rawSlice = bytes.subarray(dataStart, dataStart + compressedSize);

    let fileBytes: Uint8Array;
    if (compressionMethod === 0) {
      fileBytes = new Uint8Array(rawSlice);
    } else if (compressionMethod === 8) {
      fileBytes = await inflateRaw(rawSlice);
    } else {
      continue;
    }

    const baseName = archivePath.split('/').pop() || `image-${entryIdx + 1}`;
    const ext = baseName.includes('.') ? baseName.split('.').pop()!.toLowerCase() : '';
    const mimeType = MIME_BY_EXT[ext] || 'application/octet-stream';

    const blob = new Blob([fileBytes as unknown as BlobPart], { type: mimeType });
    results.push({
      id: `${archivePath}-${entryIdx}`,
      archivePath,
      fileName: baseName,
      mimeType,
      sizeBytes: blob.size,
      previewUrl: URL.createObjectURL(blob),
    });
  }

  return results;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}