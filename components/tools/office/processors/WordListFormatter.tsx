'use client';

import React, { useMemo, useState } from 'react';
import { Copy, Check } from 'lucide-react';

type SortMode = 'none' | 'asc' | 'desc';
type CaseMode = 'none' | 'title' | 'upper' | 'lower';
type StyleMode = 'plain' | 'bullet' | 'number';

const SAMPLE_LINES = `design system review
budget approval
q4 roadmap deck
design system review
client onboarding checklist`;

export default function WordListFormatter() {
  const [input, setInput] = useState(SAMPLE_LINES);
  const [dedupe, setDedupe] = useState(true);
  const [sortMode, setSortMode] = useState<SortMode>('none');
  const [caseMode, setCaseMode] = useState<CaseMode>('title');
  const [styleMode, setStyleMode] = useState<StyleMode>('bullet');
  const [prefix, setPrefix] = useState('');
  const [suffix, setSuffix] = useState('');
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    let lines = input
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => l.replace(/^([-*•]|\d+[.)])\s+/, ''));

    if (dedupe) {
      const seen = new Set<string>();
      lines = lines.filter((l) => {
        const key = l.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }

    if (sortMode === 'asc') {
      lines = [...lines].sort((a, b) => a.localeCompare(b));
    } else if (sortMode === 'desc') {
      lines = [...lines].sort((a, b) => b.localeCompare(a));
    }

    lines = lines.map((l) => {
      let item = l;
      if (caseMode === 'title') {
        item = item.replace(/\b\w+/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
      } else if (caseMode === 'upper') {
        item = item.toUpperCase();
      } else if (caseMode === 'lower') {
        item = item.toLowerCase();
      }
      return `${prefix}${item}${suffix}`;
    });

    if (styleMode === 'bullet') {
      return lines.map((l) => `• ${l}`).join('\n');
    }
    if (styleMode === 'number') {
      return lines.map((l, i) => `${i + 1}. ${l}`).join('\n');
    }
    return lines.join('\n');
  }, [input, dedupe, sortMode, caseMode, styleMode, prefix, suffix]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">List Style</label>
          <select
            value={styleMode}
            onChange={(e) => setStyleMode(e.target.value as StyleMode)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
          >
            <option value="bullet">Bullets (•)</option>
            <option value="number">Numbered (1. 2. 3.)</option>
            <option value="plain">Plain Lines</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Sort Order</label>
          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
          >
            <option value="none">Keep Order</option>
            <option value="asc">A → Z</option>
            <option value="desc">Z → A</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Case</label>
          <select
            value={caseMode}
            onChange={(e) => setCaseMode(e.target.value as CaseMode)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
          >
            <option value="title">Title Case</option>
            <option value="none">Keep Case</option>
            <option value="upper">UPPERCASE</option>
            <option value="lower">lowercase</option>
          </select>
        </div>

        <div className="flex items-end pb-2">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={dedupe}
              onChange={(e) => setDedupe(e.target.checked)}
              className="rounded accent-indigo-600"
            />
            <span>Remove duplicates</span>
          </label>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Prefix</label>
          <input
            value={prefix}
            onChange={(e) => setPrefix(e.target.value)}
            placeholder="e.g. [Task] "
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Suffix</label>
          <input
            value={suffix}
            onChange={(e) => setSuffix(e.target.value)}
            placeholder="e.g. — Done"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea
          rows={9}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="w-full rounded-2xl border border-slate-300 bg-white p-3.5 text-xs text-slate-900"
        />
        <div className="space-y-2">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy List'}</span>
            </button>
          </div>
          <textarea
            readOnly
            rows={8}
            value={output}
            className="w-full rounded-2xl border border-slate-200 bg-slate-900 p-3.5 text-xs text-emerald-300"
          />
        </div>
      </div>
    </div>
  );
}