'use client';

import React, { useMemo, useState } from 'react';
import {
  Files,
  Scissors,
  FileArchive,
  RotateCw,
  Trash2,
  Image as ImageIcon,
  FileDown,
  FileText,
  Lock,
  Unlock,
  Hash,
  Stamp,
  FolderKanban,
  Images,
  Contrast,
  Search,
} from 'lucide-react';
import { PDFToolCategory, PDFToolId, PDFToolMeta } from './types';

export const PDF_TOOL_LIST: PDFToolMeta[] = [
  {
    id: 'merge',
    name: 'Merge PDF',
    shortName: 'Merge',
    category: 'Organize & Edit',
    description: 'Combine multiple PDF files into one single ordered PDF document.',
  },
  {
    id: 'split',
    name: 'Split PDF',
    shortName: 'Split',
    category: 'Organize & Edit',
    description: 'Extract page ranges or split every page into a single ZIP folder.',
  },
  {
    id: 'organize',
    name: 'Organize PDF',
    shortName: 'Organize',
    category: 'Organize & Edit',
    badge: 'New',
    description: 'Reorder pages, duplicate key sheets, or delete pages before exporting.',
  },
  {
    id: 'rotate',
    name: 'Rotate PDF',
    shortName: 'Rotate',
    category: 'Organize & Edit',
    description: 'Rotate all PDF pages or specific page ranges by 90°, 180°, or 270°.',
  },
  {
    id: 'remove-pages',
    name: 'Remove Pages',
    shortName: 'Remove Pages',
    category: 'Organize & Edit',
    description: 'Delete unwanted pages or custom page ranges from any PDF.',
  },
  {
    id: 'compress',
    name: 'Compress PDF',
    shortName: 'Compress',
    category: 'Security & Polish',
    description: 'Optimize and reduce PDF file size directly in your browser.',
  },
  {
    id: 'watermark',
    name: 'Watermark PDF',
    shortName: 'Watermark',
    category: 'Security & Polish',
    badge: 'New',
    description: 'Stamp diagonal or centered text watermarks with custom opacity & color.',
  },
  {
    id: 'add-page-numbers',
    name: 'Add Page Numbers',
    shortName: 'Page Numbers',
    category: 'Security & Polish',
    badge: 'New',
    description: 'Add clean page numbers with custom start index, format, and position.',
  },
  {
    id: 'grayscale',
    name: 'Grayscale PDF',
    shortName: 'Grayscale',
    category: 'Security & Polish',
    badge: 'New',
    description: 'Convert color PDF pages into crisp black-and-white / grayscale.',
  },
  {
    id: 'protect',
    name: 'Protect PDF',
    shortName: 'Protect',
    category: 'Security & Polish',
    description: 'Add password protection to your PDF document.',
  },
  {
    id: 'unlock',
    name: 'Unlock PDF',
    shortName: 'Unlock',
    category: 'Security & Polish',
    description: 'Remove restrictions or unlock supported PDF files.',
  },
  {
    id: 'pdf-to-jpg',
    name: 'PDF to JPG',
    shortName: 'PDF to JPG',
    category: 'Convert',
    description: 'Render PDF pages into downloadable JPG images at selectable quality.',
  },
  {
    id: 'pdf-to-png',
    name: 'PDF to PNG',
    shortName: 'PDF to PNG',
    category: 'Convert',
    badge: 'New',
    description: 'Convert PDF pages into sharp lossless PNG images.',
  },
  {
    id: 'extract-images',
    name: 'Extract Images',
    shortName: 'Extract Images',
    category: 'Convert',
    badge: 'New',
    description: 'Extract page visuals as PNG or JPG and download as a ZIP archive.',
  },
  {
    id: 'jpg-to-pdf',
    name: 'JPG to PDF',
    shortName: 'JPG to PDF',
    category: 'Convert',
    description: 'Combine JPG and PNG images into a single clean PDF document.',
  },
  {
    id: 'pdf-to-text',
    name: 'PDF to Text',
    shortName: 'PDF to Text',
    category: 'Convert',
    description: 'Extract readable text from PDFs to copy or download as a .TXT file.',
  },
];

const TOOL_ICONS: Record<PDFToolId, React.ComponentType<{ className?: string }>> = {
  merge: Files,
  split: Scissors,
  compress: FileArchive,
  rotate: RotateCw,
  'remove-pages': Trash2,
  'pdf-to-jpg': ImageIcon,
  'jpg-to-pdf': FileDown,
  'pdf-to-text': FileText,
  protect: Lock,
  unlock: Unlock,
  'add-page-numbers': Hash,
  watermark: Stamp,
  organize: FolderKanban,
  'pdf-to-png': ImageIcon,
  grayscale: Contrast,
  'extract-images': Images,
};

const CATEGORY_ORDER: PDFToolCategory[] = [
  'Organize & Edit',
  'Convert',
  'Security & Polish',
];

interface PDFSidebarProps {
  selectedTool: PDFToolId;
  onSelectTool: (toolId: PDFToolId) => void;
}

export default function PDFSidebar({ selectedTool, onSelectTool }: PDFSidebarProps) {
  const [filter, setFilter] = useState('');

  const groupedTools = useMemo(() => {
    const q = filter.trim().toLowerCase();
    const matching = q
      ? PDF_TOOL_LIST.filter(
          (t) =>
            t.name.toLowerCase().includes(q) ||
            t.description.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q)
        )
      : PDF_TOOL_LIST;

    return CATEGORY_ORDER.map((category) => ({
      category,
      items: matching.filter((t) => t.category === category),
    })).filter((group) => group.items.length > 0);
  }, [filter]);

  return (
    <aside className="w-full lg:w-72 lg:min-w-[18rem] lg:max-w-[18rem] shrink-0 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm lg:sticky lg:top-6">
      {/* Mobile Quick Dropdown */}
      <div className="lg:hidden mb-3">
        <label htmlFor="mobile-pdf-tool-select" className="block text-xs font-bold text-slate-500 mb-1.5">
          Jump to PDF Tool
        </label>
        <select
          id="mobile-pdf-tool-select"
          value={selectedTool}
          onChange={(e) => onSelectTool(e.target.value as PDFToolId)}
          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-bold text-slate-900"
        >
          {PDF_TOOL_LIST.map((tool) => (
            <option key={tool.id} value={tool.id}>
              {tool.name} ({tool.category})
            </option>
          ))}
        </select>
      </div>

      {/* Filter Input */}
      <div className="px-1 pt-0.5 pb-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            Tools ({PDF_TOOL_LIST.length})
          </span>
          <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600">
            Local
          </span>
        </div>

        <div className="relative">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search 16 tools..."
            aria-label="Filter PDF tools"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:border-rose-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/15"
          />
        </div>
      </div>

      {/* Categorized Tool List */}
      <div className="space-y-4 max-h-[300px] lg:max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
        {groupedTools.length === 0 ? (
          <p className="px-3 py-6 text-center text-xs text-slate-500">
            No tools match &ldquo;{filter}&rdquo;.
          </p>
        ) : (
          groupedTools.map((group) => (
            <div key={group.category}>
              <p className="px-2.5 pb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                {group.category}
              </p>
              <nav className="space-y-1">
                {group.items.map((tool) => {
                  const Icon = TOOL_ICONS[tool.id];
                  const isActive = tool.id === selectedTool;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => onSelectTool(tool.id)}
                      className={`w-full flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-rose-600 text-white shadow-sm'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-white' : 'text-slate-500'
                          }`}
                        />
                        <span className="truncate">{tool.name}</span>
                      </span>

                      {tool.badge && (
                        <span
                          className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {tool.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}