'use client';

import React, { useMemo, useState } from 'react';
import { Copy, Check, FileText } from 'lucide-react';

type CaseMode = 'keep' | 'title' | 'sentence' | 'upper' | 'lower';
type ListMode = 'none' | 'bullets' | 'numbered';

function toTitleCase(str: string): string {
  return str.replace(/\b\w+/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}

function toSentenceCase(str: string): string {
  return str
    .toLowerCase()
    .replace(/(^\s*|[.!?]\s+)([a-z])/g, (_, prefix, letter) => `${prefix}${letter.toUpperCase()}`);
}

const SAMPLE_WORD_TEXT = `Quarterly   report   summary  for   the   team.
This   paragraph   was   copied   from   a   PDF   with
broken   line   wraps   and   “smart   quotes”   —   ready   for   Word.


-   Review   budget   variance   by   Friday
-   Confirm   headcount   plan   with   finance`;

export default function WordTextCleaner() {
  const [text, setText] = useState(SAMPLE_WORD_TEXT);
  const [fixLineBreaks, setFixLineBreaks] = useState(true);
  const [normalizePunctuation, setNormalizePunctuation] = useState(true);
  const [collapseBlankLines, setCollapseBlankLines] = useState(true);
  const [caseMode, setCaseMode] = useState<CaseMode>('keep');
  const [listMode, setListMode] = useState<ListMode>('none');
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    let out = text;

    if (normalizePunctuation) {
      out = out
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u2013\u2014]/g, '-')
        .replace(/\u2026/g, '...');
    }

    if (fixLineBreaks) {
      // Preserve paragraph breaks (2+ newlines), join single mid-paragraph wraps
      out = out.replace(/\r\n/g, '\n').replace(/([^\n])\n(?!\n)/g, '$1 ');
    }

    out = out.replace(/[ \t]{2,}/g, ' ');

    if (collapseBlankLines) {
      out = out.replace(/\n{3,}/g, '\n\n');
    }

    if (caseMode === 'title') out = toTitleCase(out);
    if (caseMode === 'sentence') out = toSentenceCase(out);
    if (caseMode === 'upper') out = out.toUpperCase();
    if (caseMode === 'lower') out = out.toLowerCase();

    if (listMode !== 'none') {
      let idx = 1;
      out = out
        .split('\n')
        .map((line) => {
          const trimmed = line.trim();
          if (!trimmed) return line;
          const stripped = trimmed.replace(/^([-*•]|\d+[.)])\s+/, '');
          if (listMode === 'bullets') return `• ${stripped}`;
          return `${idx++}. ${stripped}`;
        })
        .join('\n');
    }

    out = out.trim();

    const words = out ? out.trim().split(/\s+/).length : 0;
    const charsNoSpaces = out.replace(/\s+/g, '').length;
    const sentences = out
      ? out.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean).length
      : 0;
    const paragraphs = out
      ? out.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).length
      : 0;
    const readMinutes = Math.max(1, Math.ceil(words / 220));
    const speakMinutes = Math.max(1, Math.ceil(words / 130));

    return {
      cleaned: out,
      words,
      chars: out.length,
      charsNoSpaces,
      sentences,
      paragraphs,
      readMinutes,
      speakMinutes,
    };
  }, [text, fixLineBreaks, normalizePunctuation, collapseBlankLines, caseMode, listMode]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(result.cleaned);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="text-[11px] font-semibold text-slate-500">Words</div>
          <div className="text-lg font-black text-slate-900">{result.words}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="text-[11px] font-semibold text-slate-500">Characters</div>
          <div className="text-lg font-black text-slate-900">{result.chars}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="text-[11px] font-semibold text-slate-500">No Spaces</div>
          <div className="text-lg font-black text-slate-900">{result.charsNoSpaces}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="text-[11px] font-semibold text-slate-500">Paragraphs</div>
          <div className="text-lg font-black text-slate-900">{result.paragraphs}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="text-[11px] font-semibold text-slate-500">Read Time</div>
          <div className="text-lg font-black text-indigo-600">~{result.readMinutes} min</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="text-[11px] font-semibold text-slate-500">Speaking Time</div>
          <div className="text-lg font-black text-slate-900">~{result.speakMinutes} min</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div>
          <label htmlFor="word-case" className="block text-xs font-bold text-slate-700 mb-1">
            Text Case
          </label>
          <select
            id="word-case"
            value={caseMode}
            onChange={(e) => setCaseMode(e.target.value as CaseMode)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
          >
            <option value="keep">Keep Original Case</option>
            <option value="sentence">Sentence case</option>
            <option value="title">Title Case</option>
            <option value="upper">UPPERCASE</option>
            <option value="lower">lowercase</option>
          </select>
        </div>

        <div>
          <label htmlFor="word-list" className="block text-xs font-bold text-slate-700 mb-1">
            List Formatting
          </label>
          <select
            id="word-list"
            value={listMode}
            onChange={(e) => setListMode(e.target.value as ListMode)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
          >
            <option value="none">Plain Paragraphs</option>
            <option value="bullets">Bullet List (•)</option>
            <option value="numbered">Numbered List (1. 2. 3.)</option>
          </select>
        </div>

        <div className="flex flex-col justify-center gap-1.5 text-xs font-semibold text-slate-700">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={fixLineBreaks}
              onChange={(e) => setFixLineBreaks(e.target.checked)}
              className="rounded accent-indigo-600"
            />
            <span>Unwrap broken PDF/email line breaks</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={normalizePunctuation}
              onChange={(e) => setNormalizePunctuation(e.target.checked)}
              className="rounded accent-indigo-600"
            />
            <span>Normalize smart quotes &amp; dashes</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={collapseBlankLines}
              onChange={(e) => setCollapseBlankLines(e.target.checked)}
              className="rounded accent-indigo-600"
            />
            <span>Collapse extra blank lines</span>
          </label>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="word-raw-input" className="text-xs font-bold text-slate-700 flex items-center gap-1">
            <FileText className="h-3.5 w-3.5 text-indigo-600" />
            <span>Draft / Copied Document Text</span>
          </label>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Cleaned Text Copied' : 'Copy Cleaned Text for Word'}</span>
          </button>
        </div>
        <textarea
          id="word-raw-input"
          rows={8}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full rounded-2xl border border-slate-300 bg-white p-4 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <div className="space-y-1.5">
        <span className="block text-xs font-bold text-slate-700">Preview Ready for Word</span>
        <div className="whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800">
          {result.cleaned || 'Nothing to display.'}
        </div>
      </div>
    </div>
  );
}