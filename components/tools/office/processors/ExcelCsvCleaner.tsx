'use client';

import React, { useMemo, useState } from 'react';
import { Copy, Check, Download, Sparkles } from 'lucide-react';

type DelimiterMode = 'auto' | 'comma' | 'tab' | 'semicolon';
type OutputFormat = 'csv' | 'tsv' | 'json';

function detectDelimiter(text: string): string {
  const firstLines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 5);
  if (firstLines.length === 0) return ',';

  const candidates = ['\t', ';', ','];
  let best = ',';
  let bestScore = -1;

  for (const delim of candidates) {
    const counts = firstLines.map((line) => line.split(delim).length);
    const minCount = Math.min(...counts);
    const maxCount = Math.max(...counts);
    if (minCount > 1) {
      const consistency = minCount === maxCount ? minCount * 10 : minCount * 2;
      if (consistency > bestScore) {
        bestScore = consistency;
        best = delim;
      }
    }
  }
  return best;
}

function parseDelimited(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function cleanNumberCell(val: string): string {
  const trimmed = val.trim();
  if (/^[$€£¥﷼]?\s*-?[\d,]+\.\d+$/.test(trimmed) || /^[$€£¥﷼]?\s*-?[\d,]+$/.test(trimmed)) {
    const stripped = trimmed.replace(/^[$€£¥﷼]\s*/, '').replace(/,/g, '');
    if (!Number.isNaN(Number(stripped))) return stripped;
  }
  return trimmed;
}

function formatCell(val: string, delim: string): string {
  const needsQuote =
    val.includes(delim) || val.includes('"') || val.includes('\n') || val.includes('\r');
  if (!needsQuote) return val;
  return `"${val.replace(/"/g, '""')}"`;
}

const SAMPLE_DATA = `Name\tEmail\tAmount\tStatus
  Sara Ahmed  \tsara@example.com\t$1,250.00\tPaid
Sara Ahmed\tsara@example.com\t$1,250.00\tPaid
  Omar Ali \tOmar@Example.com\t$890.50\tPending

  Lina Hassan\tlina@example.com\t$2,400.00\tPaid`;

export default function ExcelCsvCleaner() {
  const [rawInput, setRawInput] = useState(SAMPLE_DATA);
  const [delimiterMode, setDelimiterMode] = useState<DelimiterMode>('auto');
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('tsv');
  const [trimCells, setTrimCells] = useState(true);
  const [collapseSpaces, setCollapseSpaces] = useState(true);
  const [removeEmptyRows, setRemoveEmptyRows] = useState(true);
  const [dedupeRows, setDedupeRows] = useState(true);
  const [cleanNumbers, setCleanNumbers] = useState(true);
  const [copied, setCopied] = useState(false);

  const processed = useMemo(() => {
    const activeDelim =
      delimiterMode === 'auto'
        ? detectDelimiter(rawInput)
        : delimiterMode === 'tab'
        ? '\t'
        : delimiterMode === 'semicolon'
        ? ';'
        : ',';

    let rows = parseDelimited(rawInput, activeDelim);

    rows = rows.map((r) =>
      r.map((cell) => {
        let out = cell;
        if (trimCells) out = out.trim();
        if (collapseSpaces) out = out.replace(/\s{2,}/g, ' ');
        if (cleanNumbers) out = cleanNumberCell(out);
        return out;
      })
    );

    if (removeEmptyRows) {
      rows = rows.filter((r) => r.some((c) => c.trim() !== ''));
    }

    const beforeDedupeCount = rows.length;
    if (dedupeRows) {
      const seen = new Set<string>();
      rows = rows.filter((r) => {
        const key = JSON.stringify(r);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }

    const removedCount = Math.max(0, beforeDedupeCount - rows.length);

    let outputText = '';
    if (outputFormat === 'json') {
      const headers = rows[0] ?? [];
      const dataRows = rows.slice(1);
      const objs = dataRows.map((r) => {
        const obj: Record<string, string> = {};
        headers.forEach((h, idx) => {
          obj[h || `column_${idx + 1}`] = r[idx] ?? '';
        });
        return obj;
      });
      outputText = JSON.stringify(objs, null, 2);
    } else {
      const outDelim = outputFormat === 'tsv' ? '\t' : ',';
      outputText = rows.map((r) => r.map((c) => formatCell(c, outDelim)).join(outDelim)).join('\n');
    }

    return {
      outputText,
      rowCount: rows.length,
      removedCount,
      detectedLabel: activeDelim === '\t' ? 'Tab (Excel paste)' : `"${activeDelim}"`,
    };
  }, [
    rawInput,
    delimiterMode,
    outputFormat,
    trimCells,
    collapseSpaces,
    removeEmptyRows,
    dedupeRows,
    cleanNumbers,
  ]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(processed.outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const ext = outputFormat === 'json' ? 'json' : outputFormat === 'tsv' ? 'tsv' : 'csv';
    const mime =
      outputFormat === 'json' ? 'application/json' : 'text/plain;charset=utf-8';
    const blob = new Blob([processed.outputText], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cleaned-office-data.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div>
          <label htmlFor="csv-in-delim" className="block text-xs font-bold text-slate-700 mb-1">
            Input Delimiter
          </label>
          <select
            id="csv-in-delim"
            value={delimiterMode}
            onChange={(e) => setDelimiterMode(e.target.value as DelimiterMode)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
          >
            <option value="auto">Auto-Detect ({processed.detectedLabel})</option>
            <option value="tab">Tab (Copied from Excel)</option>
            <option value="comma">Comma (,)</option>
            <option value="semicolon">Semicolon (;)</option>
          </select>
        </div>

        <div>
          <label htmlFor="csv-out-fmt" className="block text-xs font-bold text-slate-700 mb-1">
            Output Format
          </label>
          <select
            id="csv-out-fmt"
            value={outputFormat}
            onChange={(e) => setOutputFormat(e.target.value as OutputFormat)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
          >
            <option value="tsv">TSV (Paste Directly Into Excel)</option>
            <option value="csv">CSV (.csv)</option>
            <option value="json">JSON (.json)</option>
          </select>
        </div>

        <div className="sm:col-span-2 flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 lg:pt-5 text-xs font-semibold text-slate-700">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={trimCells}
              onChange={(e) => setTrimCells(e.target.checked)}
              className="rounded accent-indigo-600"
            />
            <span>Trim spaces</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={collapseSpaces}
              onChange={(e) => setCollapseSpaces(e.target.checked)}
              className="rounded accent-indigo-600"
            />
            <span>Collapse double spaces</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={removeEmptyRows}
              onChange={(e) => setRemoveEmptyRows(e.target.checked)}
              className="rounded accent-indigo-600"
            />
            <span>Drop empty rows</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={dedupeRows}
              onChange={(e) => setDedupeRows(e.target.checked)}
              className="rounded accent-indigo-600"
            />
            <span>Remove duplicates</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={cleanNumbers}
              onChange={(e) => setCleanNumbers(e.target.checked)}
              className="rounded accent-indigo-600"
            />
            <span>Strip currency/commas</span>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="csv-raw-input" className="text-xs font-bold text-slate-700">
              Paste Excel Rows, CSV, or TSV
            </label>
            <button
              type="button"
              onClick={() => setRawInput('')}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Clear
            </button>
          </div>
          <textarea
            id="csv-raw-input"
            rows={11}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder="Paste spreadsheet data here..."
            className="w-full rounded-2xl border border-slate-300 bg-white p-3.5 font-mono text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              Cleaned Output ({processed.rowCount} rows &bull; {processed.removedCount} duplicates removed)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-slate-200 px-2.5 py-1 text-xs font-bold text-slate-800 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-2.5 py-1 text-xs font-bold text-white cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>
          <textarea
            readOnly
            rows={11}
            value={processed.outputText}
            className="w-full rounded-2xl border border-slate-200 bg-slate-900 p-3.5 font-mono text-xs text-emerald-300 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}