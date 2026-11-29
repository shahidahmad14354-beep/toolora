'use client';

import React, { useMemo, useState } from 'react';
import { Copy, Check } from 'lucide-react';

const SAMPLE_NOTES = `Project Overview & Goal
Reduce onboarding time from 5 days to 1 day
Automate welcome checklist and document collection

Current Bottlenecks
Manual email back-and-forth across HR and IT
Missing signatures delay account setup

Proposed Solution
Single self-serve onboarding portal
Automated reminders at 24h and 48h

Next Steps & Timeline
Finalize template by Wednesday
Pilot with 20 new hires next Monday`;

export default function SlideOutlineBuilder() {
  const [notes, setNotes] = useState(SAMPLE_NOTES);
  const [maxBullets, setMaxBullets] = useState(4);
  const [copied, setCopied] = useState(false);

  const deckOutline = useMemo(() => {
    const blocks = notes
      .split(/\n\s*\n/)
      .map((b) => b.split(/\r?\n/).map((l) => l.trim()).filter(Boolean))
      .filter((lines) => lines.length > 0);

    return blocks.map((lines, idx) => {
      const title = lines[0].replace(/^#+\s*/, '');
      const bullets = lines
        .slice(1, 1 + maxBullets)
        .map((b) => b.replace(/^([-*•]|\d+[.)])\s+/, ''));
      return {
        slideNumber: idx + 1,
        title,
        bullets,
      };
    });
  }, [notes, maxBullets]);

  const formattedText = useMemo(() => {
    return deckOutline
      .map(
        (s) =>
          `Slide ${s.slideNumber}: ${s.title}\n` +
          (s.bullets.length ? s.bullets.map((b) => `  • ${b}`).join('\n') : '  • Key takeaway')
      )
      .join('\n\n');
  }, [deckOutline]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(formattedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center gap-3">
          <label htmlFor="ppt-max-bullets" className="text-xs font-bold text-slate-700">
            Max Bullets / Slide:
          </label>
          <select
            id="ppt-max-bullets"
            value={maxBullets}
            onChange={(e) => setMaxBullets(Number(e.target.value))}
            className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-900"
          >
            <option value={3}>3 bullets (concise)</option>
            <option value={4}>4 bullets</option>
            <option value={5}>5 bullets</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Outline Copied' : 'Copy Slide Outline'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Section Notes (Separate Slides With a Blank Line; First Line = Slide Title)
          </label>
          <textarea
            rows={14}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-2xl border border-slate-300 bg-white p-3.5 text-xs text-slate-900"
          />
        </div>

        <div className="space-y-3">
          <span className="block text-xs font-bold text-slate-700">
            Slide Preview ({deckOutline.length} slides)
          </span>
          <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
            {deckOutline.map((slide) => (
              <div
                key={slide.slideNumber}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-1.5"
              >
                <div className="text-[11px] font-bold uppercase tracking-wide text-indigo-600">
                  Slide {slide.slideNumber}
                </div>
                <div className="text-sm font-black text-slate-900">{slide.title}</div>
                <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                  {slide.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}