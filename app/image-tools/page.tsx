import type { Metadata } from 'next';
import ImageWorkspace from '@/components/tools/image/ImageWorkspace';

export const metadata: Metadata = {
  title: 'Image Tools — Compress, Resize, Convert & Crop Images Online | Toolora',
  description:
    'Free browser-based image compressor, resizer, format converter, and cropper. No server uploads.',
};

export default function ImageToolsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <ImageWorkspace defaultTool="compress" />
    </div>
  );
}