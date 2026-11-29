export type OfficeToolId =
  | 'media-extractor'
  | 'office-compressor'
  | 'excel-csv-cleaner'
  | 'excel-formula-helper'
  | 'word-text-cleaner'
  | 'word-list-formatter'
  | 'slide-pacing-calc'
  | 'slide-outline-builder';

export interface OfficeToolMeta {
  id: OfficeToolId;
  slug: string;
  name: string;
  shortName: string;
  suite: 'Excel' | 'Word' | 'PowerPoint' | 'All Office';
  description: string;
}

export const OFFICE_TOOLS: OfficeToolMeta[] = [
  {
    id: 'media-extractor',
    slug: 'office-image-extractor',
    name: 'Excel & Word Image Extractor',
    shortName: 'Image Extractor',
    suite: 'All Office',
    description: 'Extract embedded images from .xlsx, .xlsm, and .docx files in your browser and download individually or together.',
  },
  {
    id: 'office-compressor',
    slug: 'office-media-compressor',
    name: 'Office Image & Media Compressor',
    shortName: 'Media Compressor',
    suite: 'All Office',
    description: 'Compress and resize images before inserting into Excel, Word, or PowerPoint.',
  },
  {
    id: 'excel-csv-cleaner',
    slug: 'excel-csv-cleaner',
    name: 'Excel CSV / TSV Cleaner & Converter',
    shortName: 'CSV / Excel Cleaner',
    suite: 'Excel',
    description: 'Clean messy rows, trim spaces, deduplicate records, normalize numbers/dates, and convert CSV ↔ TSV ↔ JSON.',
  },
  {
    id: 'excel-formula-helper',
    slug: 'excel-formula-helper',
    name: 'Excel Formula Builder & Helper',
    shortName: 'Formula Builder',
    suite: 'Excel',
    description: 'Generate ready-to-copy Excel formulas for XLOOKUP, SUMIFS, IF checks, profit margin, and date differences.',
  },
  {
    id: 'word-text-cleaner',
    slug: 'word-text-cleaner',
    name: 'Word Document Text Cleaner & Stats',
    shortName: 'Word Text Cleaner',
    suite: 'Word',
    description: 'Strip broken line breaks, normalize quotes/spaces, and check word, character, paragraph & reading stats.',
  },
  {
    id: 'word-list-formatter',
    slug: 'word-list-formatter',
    name: 'Word List, Case & Prefix Formatter',
    shortName: 'List & Case Tool',
    suite: 'Word',
    description: 'Sort lines, remove duplicates, change text case, and add prefixes, suffixes, bullets, or numbers for Word.',
  },
  {
    id: 'slide-pacing-calc',
    slug: 'slide-pacing-calculator',
    name: 'PowerPoint Slide & Pacing Calculator',
    shortName: 'Slide Pacing',
    suite: 'PowerPoint',
    description: 'Calculate seconds per slide, presentation timing, and 16:9 / 4:3 / custom slide pixel dimensions.',
  },
  {
    id: 'slide-outline-builder',
    slug: 'slide-outline-builder',
    name: 'PowerPoint Slide Outline & Bullets',
    shortName: 'Slide Outline',
    suite: 'PowerPoint',
    description: 'Turn rough notes into clean slide-by-slide titles, concise bullets, and speaker note prompts.',
  },
];