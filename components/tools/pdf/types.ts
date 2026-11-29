export type PDFToolId =
  | 'merge'
  | 'split'
  | 'compress'
  | 'rotate'
  | 'remove-pages'
  | 'pdf-to-jpg'
  | 'jpg-to-pdf'
  | 'pdf-to-text'
  | 'protect'
  | 'unlock'
  | 'add-page-numbers'
  | 'watermark'
  | 'organize'
  | 'pdf-to-png'
  | 'grayscale'
  | 'extract-images';

export type PDFToolCategory = 'Organize & Edit' | 'Convert' | 'Security & Polish';

export interface PDFToolMeta {
  id: PDFToolId;
  name: string;
  shortName: string;
  description: string;
  category: PDFToolCategory;
  badge?: string;
}