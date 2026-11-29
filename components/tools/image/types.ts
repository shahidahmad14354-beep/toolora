export type ImageToolId =
  | 'compress'
  | 'resize'
  | 'convert'
  | 'crop'
  | 'rotate-flip'
  | 'watermark'
  | 'image-to-pdf'
  | 'bulk-compress'
  | 'passport-photo'
  | 'meme-caption'
  | 'color-picker'
  | 'background-remover';

export type ImageToolCategory =
  | 'Optimize & Resize'
  | 'Convert & Crop'
  | 'Edit & Enhance'
  | 'Batch & Specialty';

export interface ImageToolMeta {
  id: ImageToolId;
  name: string;
  shortName: string;
  description: string;
  category: ImageToolCategory;
  badge?: string;
}