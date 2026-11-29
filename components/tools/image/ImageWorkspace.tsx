'use client';

import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Zap,
  Sparkles,
  Image as ImageIcon,
  Smartphone,
  Monitor,
  Minimize2,
  Maximize2,
  RefreshCw,
  Crop,
  RotateCw,
  Stamp,
  FileDown,
  FileArchive,
  UserSquare2,
  Type,
  Pipette,
  Eraser,
} from 'lucide-react';
import { useScreenMode } from '../pdf/useScreenMode';
import { ImageToolId, ImageToolMeta } from './types';
import DownloadImagePreview from './DownloadImagePreview';
import CompressImage from './processors/CompressImage';
import ResizeImage from './processors/ResizeImage';
import CropImage from './processors/CropImage';
import RotateFlipImage from './processors/RotateFlipImage';
import WatermarkImage from './processors/WatermarkImage';
import ImageToPDF from './processors/ImageToPDF';
import BulkCompressImage from './processors/BulkCompressImage';
import PassportPhotoMaker from './processors/PassportPhotoMaker';
import MemeCaptionImage from './processors/MemeCaptionImage';
import ColorPickerImage from './processors/ColorPickerImage';
import BackgroundRemoverImage from './processors/BackgroundRemoverImage';

export const IMAGE_TOOL_LIST: ImageToolMeta[] = [
  {
    id: 'compress',
    name: 'Image Compressor',
    shortName: 'Compress',
    category: 'Optimize & Resize',
    badge: 'High SEO',
    description: 'Compress JPG, PNG, or WebP images by quality percentage or target KB size.',
  },
  {
    id: 'resize',
    name: 'Image Resizer',
    shortName: 'Resize',
    category: 'Optimize & Resize',
    description: 'Resize images to custom dimensions or social/ID presets with aspect ratio control.',
  },
  {
    id: 'bulk-compress',
    name: 'Bulk Image Compressor',
    shortName: 'Bulk ZIP',
    category: 'Batch & Specialty',
    badge: 'Pro Ready',
    description: 'Compress multiple images at once and download all results inside one ZIP folder.',
  },
  {
    id: 'passport-photo',
    name: 'Passport / ID Photo Maker',
    shortName: 'ID Photo',
    category: 'Batch & Specialty',
    description: 'Generate single ID portraits, square IDs, or 4x6 print sheets.',
  },
  {
    id: 'convert',
    name: 'Format Converter',
    shortName: 'Convert',
    category: 'Convert & Crop',
    description: 'Convert images between JPG, PNG, and WebP formats right in your browser.',
  },
  {
    id: 'crop',
    name: 'Image Cropper',
    shortName: 'Crop',
    category: 'Convert & Crop',
    description: 'Drag the crop box directly on the picture or adjust ratio and pixel dimensions.',
  },
  {
    id: 'image-to-pdf',
    name: 'Image to PDF',
    shortName: 'Img to PDF',
    category: 'Convert & Crop',
    description: 'Combine multiple JPG, PNG, or WebP images into a single PDF document.',
  },
  {
    id: 'rotate-flip',
    name: 'Rotate & Flip Image',
    shortName: 'Rotate/Flip',
    category: 'Edit & Enhance',
    description: 'Rotate images by 90°, 180°, or 270° or mirror horizontally and vertically.',
  },
  {
    id: 'watermark',
    name: 'Watermark Image',
    shortName: 'Watermark',
    category: 'Edit & Enhance',
    description: 'Add tiled diagonal, centered, or corner text watermarks with custom opacity.',
  },
  {
    id: 'meme-caption',
    name: 'Meme & Caption Maker',
    shortName: 'Captions',
    category: 'Edit & Enhance',
    description: 'Add bold top and bottom captions with crisp outlines to any image.',
  },
  {
    id: 'color-picker',
    name: 'Image Color Picker',
    shortName: 'Color Picker',
    category: 'Edit & Enhance',
    description: 'Click any pixel on a photo to copy its HEX and RGB color values.',
  },
  {
    id: 'background-remover',
    name: 'Background Remover',
    shortName: 'Remove BG',
    category: 'Batch & Specialty',
    badge: 'Pro Ready',
    description: 'Remove image backgrounds in the browser and export transparent PNGs.',
  },
];

const IMAGE_ICONS: Record<ImageToolId, React.ComponentType<{ className?: string }>> = {
  compress: Minimize2,
  resize: Maximize2,
  convert: RefreshCw,
  crop: Crop,
  'rotate-flip': RotateCw,
  watermark: Stamp,
  'image-to-pdf': FileDown,
  'bulk-compress': FileArchive,
  'passport-photo': UserSquare2,
  'meme-caption': Type,
  'color-picker': Pipette,
  'background-remover': Eraser,
};

function ConvertImageFormat() {
  const [file, setFile] = useState<File | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string | null>(null);
  const [format, setFormat] = useState<'jpeg' | 'png' | 'webp'>('webp');
  const [quality, setQuality] = useState<number>(0.9);
  const [maxWidth, setMaxWidth] = useState<number>(0);
  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [error, setError] = useState('');
  const [output, setOutput] = useState<{
    fileName: string;
    blob: Blob;
    previewUrl: string;
    dimensions: { width: number; height: number };
  } | null>(null);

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

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0] ?? null;
    if (sourcePreviewUrl) URL.revokeObjectURL(sourcePreviewUrl);
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setOutput(null);
    setError('');
    setFile(picked);
    setSourcePreviewUrl(picked ? URL.createObjectURL(picked) : null);
  };

  const convert = async () => {
    if (!file) return;
    setError('');
    setIsConverting(true);
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setOutput(null);
    const source = URL.createObjectURL(file);

    try {
      const image = new Image();
      image.src = source;
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error('Unable to load this image.'));
      });

      const natW = image.naturalWidth;
      const natH = image.naturalHeight;
      const targetW =
        maxWidth > 0 && natW > maxWidth ? Math.round(maxWidth) : natW;
      const targetH =
        maxWidth > 0 && natW > maxWidth
          ? Math.max(1, Math.round((natH * targetW) / natW))
          : natH;

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Image conversion is not supported in this browser.');

      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';

      if (format === 'jpeg') {
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
      context.drawImage(image, 0, 0, targetW, targetH);

      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(
          resolve,
          `image/${format}`,
          format === 'png' ? undefined : quality
        );
      });
      if (!blob || blob.type !== `image/${format}`) {
        throw new Error(`This browser cannot create ${format.toUpperCase()} images.`);
      }

      const extension = format === 'jpeg' ? 'jpg' : format;
      const filename = `${file.name.replace(/\.[^.]+$/, '')}.${extension}`;
      setOutput({
        fileName: filename,
        blob,
        previewUrl: URL.createObjectURL(blob),
        dimensions: { width: targetW, height: targetH },
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Image conversion failed.');
    } finally {
      URL.revokeObjectURL(source);
      setIsConverting(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Source Image
          </label>
          <input
            type="file"
            accept="image/*"
            className="block w-full text-xs text-slate-700 file:mr-2 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-indigo-700 hover:file:bg-indigo-100"
            onChange={handleFileChange}
          />
        </div>

        <div>
          <label htmlFor="conv-out-fmt" className="block text-xs font-bold text-slate-700 mb-1">
            Output Format
          </label>
          <select
            id="conv-out-fmt"
            value={format}
            onChange={(event) => {
              setFormat(event.target.value as 'jpeg' | 'png' | 'webp');
              if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
              setOutput(null);
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
          >
            <option value="webp">WebP (.webp)</option>
            <option value="jpeg">JPG (.jpg)</option>
            <option value="png">PNG (.png)</option>
          </select>
        </div>

        <div>
          <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
            <label htmlFor="conv-q">JPG / WebP Quality</label>
            <span>{Math.round(quality * 100)}%</span>
          </div>
          <input
            id="conv-q"
            type="range"
            min={0.3}
            max={1}
            step={0.02}
            disabled={format === 'png'}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full accent-indigo-600 disabled:opacity-40 mt-1 cursor-pointer"
          />
        </div>

        <div>
          <label htmlFor="conv-max-w" className="block text-xs font-bold text-slate-700 mb-1">
            Max Width Cap (px)
          </label>
          <select
            id="conv-max-w"
            value={maxWidth}
            onChange={(e) => setMaxWidth(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
          >
            <option value={0}>Keep Original Width</option>
            <option value={1920}>Max 1920 px</option>
            <option value={1280}>Max 1280 px</option>
            <option value={800}>Max 800 px</option>
          </select>
        </div>
      </div>

      {sourcePreviewUrl && (
        <div className="rounded-xl border border-slate-200 bg-slate-900/95 p-4 flex flex-col items-center">
          <p className="text-xs text-slate-300 mb-3">
            Source Preview &bull; Target: <strong>{format.toUpperCase()}</strong>
          </p>
          <img
            src={sourcePreviewUrl}
            alt="Image conversion source preview"
            className="max-h-64 max-w-full object-contain rounded-lg"
          />
        </div>
      )}

      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={convert}
          disabled={!file || isConverting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          <span>{isConverting ? 'Converting...' : 'Convert & Preview Download'}</span>
        </button>
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-red-600 text-center">
          {error}
        </p>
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

export default function ImageWorkspace({
  defaultTool = 'compress',
}: {
  defaultTool?: ImageToolId;
}) {
  const [selectedTool, setSelectedTool] = useState<ImageToolId>(defaultTool);
  const { screenMode, isMobile } = useScreenMode();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const param = new URLSearchParams(window.location.search).get('tool') as ImageToolId | null;
    if (param && IMAGE_TOOL_LIST.some((t) => t.id === param)) {
      setSelectedTool(param);
    }
  }, []);

  const handleSelect = (toolId: ImageToolId) => {
    setSelectedTool(toolId);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('tool', toolId);
      window.history.replaceState({}, '', url.toString());
    }
  };

  const activeMeta =
    IMAGE_TOOL_LIST.find((t) => t.id === selectedTool) || IMAGE_TOOL_LIST[0];

  const renderProcessor = () => {
    switch (selectedTool) {
      case 'compress':
        return <CompressImage key="compress" />;
      case 'resize':
        return <ResizeImage key="resize" />;
      case 'convert':
        return <ConvertImageFormat key="convert" />;
      case 'crop':
        return <CropImage key="crop" />;
      case 'rotate-flip':
        return <RotateFlipImage key="rotate-flip" />;
      case 'watermark':
        return <WatermarkImage key="watermark" />;
      case 'image-to-pdf':
        return <ImageToPDF key="image-to-pdf" />;
      case 'bulk-compress':
        return <BulkCompressImage key="bulk-compress" />;
      case 'passport-photo':
        return <PassportPhotoMaker key="passport-photo" />;
      case 'meme-caption':
        return <MemeCaptionImage key="meme-caption" />;
      case 'color-picker':
        return <ColorPickerImage key="color-picker" />;
      case 'background-remover':
        return <BackgroundRemoverImage key="background-remover" />;
      default:
        return <CompressImage key="compress" />;
    }
  };

  return (
    <section className="w-full px-2.5 sm:px-5 lg:px-7 py-4 sm:py-6 overflow-x-clip">
      <div className="mb-4 sm:mb-6 rounded-2xl border border-slate-200 bg-white px-4 sm:px-6 py-3.5 sm:py-4 shadow-sm flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
        <div className="flex items-center justify-between xl:justify-start gap-3 min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <ImageIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm sm:text-base font-extrabold text-slate-900">
                  Toolora Image Studio
                </span>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  100% Browser-Based
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate">
                {IMAGE_TOOL_LIST.length} image utilities &bull; Zero server uploads
              </p>
            </div>
          </div>

          <span
            data-screen-mode={screenMode}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-600 capitalize shrink-0"
          >
            {isMobile ? (
              <Smartphone className="h-3.5 w-3.5 text-indigo-600" />
            ) : (
              <Monitor className="h-3.5 w-3.5 text-indigo-600" />
            )}
            <span>{screenMode} Fit</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 xl:pb-0">
          {IMAGE_TOOL_LIST.slice(0, 7).map((item) => {
            const active = selectedTool === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700'
                }`}
              >
                {item.shortName}
              </button>
            );
          })}
        </div>
      </div>

      <div
        data-layout-mode={screenMode}
        className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-5 lg:gap-6 items-start w-full"
      >
        <aside className="w-full lg:w-72 lg:min-w-[18rem] lg:max-w-[18rem] shrink-0 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm lg:sticky lg:top-6">
          <p className="px-2.5 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            Image Tools ({IMAGE_TOOL_LIST.length})
          </p>
          <nav className="space-y-1 max-h-[340px] lg:max-h-[calc(100vh-220px)] overflow-y-auto pr-0.5">
            {IMAGE_TOOL_LIST.map((tool) => {
              const Icon = IMAGE_ICONS[tool.id];
              const isActive = tool.id === selectedTool;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => handleSelect(tool.id)}
                  className={`w-full flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                    <span className="truncate">{tool.name}</span>
                  </span>
                  {tool.badge && (
                    <span
                      className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                      }`}
                    >
                      {tool.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 w-full rounded-2xl border border-slate-200 bg-white p-4 sm:p-8 lg:p-10 shadow-sm min-h-[540px] flex flex-col justify-between relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500" />

          <div className="w-full min-w-0">
            <div className="text-center max-w-4xl mx-auto mb-7 sm:mb-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-xs font-bold text-slate-700 mb-3">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                <span>{activeMeta.category}</span>
                <span className="text-slate-300">&bull;</span>
                <span className="text-indigo-600">{activeMeta.shortName}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900">
                {activeMeta.name}
              </h1>

              <p className="mt-2 text-sm sm:text-base text-slate-600">
                {activeMeta.description}
              </p>
            </div>

            <div className="w-full min-w-0">{renderProcessor()}</div>
          </div>

          <div className="mt-10 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Private Browser Processing</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-amber-500 shrink-0" />
              <span>Instant Local Execution</span>
            </span>
          </div>
        </main>
      </div>
    </section>
  );
}