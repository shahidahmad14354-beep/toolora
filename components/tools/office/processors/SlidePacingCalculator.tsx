'use client';

import React, { useMemo, useState } from 'react';
import { Presentation } from 'lucide-react';

type SlideRatioPreset = '16:9-1920' | '16:9-1280' | '16:9-3840' | '4:3-1024' | 'custom';

export default function SlidePacingCalculator() {
  const [slides, setSlides] = useState<number>(12);
  const [totalMinutes, setTotalMinutes] = useState<number>(15);
  const [qaMinutes, setQaMinutes] = useState<number>(3);
  const [wordsPerMinute, setWordsPerMinute] = useState<number>(130);
  const [ratioPreset, setRatioPreset] = useState<SlideRatioPreset>('16:9-1920');
  const [customWidth, setCustomWidth] = useState<number>(1920);
  const [customHeight, setCustomHeight] = useState<number>(1080);

  const calc = useMemo(() => {
    const safeSlides = Math.max(1, slides);
    const speakingMinutes = Math.max(0.5, totalMinutes - Math.max(0, qaMinutes));
    const totalSeconds = speakingMinutes * 60;
    const secondsPerSlide = Math.round(totalSeconds / safeSlides);
    const mins = Math.floor(secondsPerSlide / 60);
    const secs = secondsPerSlide % 60;
    const suggestedWordsPerSlide = Math.max(
      15,
      Math.round((speakingMinutes * wordsPerMinute) / safeSlides)
    );

    let width = customWidth;
    let height = customHeight;
    if (ratioPreset === '16:9-1920') {
      width = 1920;
      height = 1080;
    } else if (ratioPreset === '16:9-1280') {
      width = 1280;
      height = 720;
    } else if (ratioPreset === '16:9-3840') {
      width = 3840;
      height = 2160;
    } else if (ratioPreset === '4:3-1024') {
      width = 1024;
      height = 768;
    }

    const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
    const divisor = gcd(Math.max(1, width), Math.max(1, height));

    return {
      speakingMinutes,
      secondsPerSlide,
      paceFormatted: mins > 0 ? `${mins}m ${secs}s` : `${secs}s`,
      suggestedWordsPerSlide,
      width,
      height,
      aspectRatio: `${Math.round(width / divisor)}:${Math.round(height / divisor)}`,
    };
  }, [slides, totalMinutes, qaMinutes, wordsPerMinute, ratioPreset, customWidth, customHeight]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <label htmlFor="ppt-slides" className="block text-xs font-bold text-slate-700 mb-1">
            Number of Slides
          </label>
          <input
            id="ppt-slides"
            type="number"
            min={1}
            max={500}
            value={slides}
            onChange={(e) => setSlides(Number(e.target.value) || 1)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="ppt-mins" className="block text-xs font-bold text-slate-700 mb-1">
            Total Slot (Minutes)
          </label>
          <input
            id="ppt-mins"
            type="number"
            min={1}
            max={480}
            value={totalMinutes}
            onChange={(e) => setTotalMinutes(Number(e.target.value) || 1)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="ppt-qa" className="block text-xs font-bold text-slate-700 mb-1">
            Q&amp;A / Buffer (Minutes)
          </label>
          <input
            id="ppt-qa"
            type="number"
            min={0}
            max={120}
            value={qaMinutes}
            onChange={(e) => setQaMinutes(Number(e.target.value) || 0)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="ppt-wpm" className="block text-xs font-bold text-slate-700 mb-1">
            Speaking Pace (WPM)
          </label>
          <input
            id="ppt-wpm"
            type="number"
            min={60}
            max={240}
            value={wordsPerMinute}
            onChange={(e) => setWordsPerMinute(Number(e.target.value) || 130)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-900"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5">
          <div className="text-xs font-bold uppercase tracking-wide text-indigo-700">
            Target Time / Slide
          </div>
          <div className="mt-1 text-3xl font-black text-slate-900">{calc.paceFormatted}</div>
          <p className="mt-1 text-xs text-slate-600">
            Across {calc.speakingMinutes} min of active talking
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
            Script Budget / Slide
          </div>
          <div className="mt-1 text-3xl font-black text-slate-900">
            ~{calc.suggestedWordsPerSlide} words
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Keep on-slide bullets shorter (~25–40 words)
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
            Slide Canvas
          </div>
          <div className="mt-1 text-3xl font-black text-slate-900">
            {calc.width}&times;{calc.height}
          </div>
          <p className="mt-1 text-xs text-slate-600">Aspect ratio {calc.aspectRatio}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
          <Presentation className="h-4 w-4 text-indigo-600" />
          <span>PowerPoint Slide Dimensions Preset</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={ratioPreset}
            onChange={(e) => setRatioPreset(e.target.value as SlideRatioPreset)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
          >
            <option value="16:9-1920">Widescreen 16:9 Full HD (1920×1080)</option>
            <option value="16:9-1280">Widescreen 16:9 HD (1280×720)</option>
            <option value="16:9-3840">Widescreen 16:9 4K (3840×2160)</option>
            <option value="4:3-1024">Standard 4:3 (1024×768)</option>
            <option value="custom">Custom Dimensions</option>
          </select>

          {ratioPreset === 'custom' && (
            <>
              <input
                type="number"
                min={100}
                max={10000}
                value={customWidth}
                onChange={(e) => setCustomWidth(Number(e.target.value) || 1920)}
                placeholder="Width (px)"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
              />
              <input
                type="number"
                min={100}
                max={10000}
                value={customHeight}
                onChange={(e) => setCustomHeight(Number(e.target.value) || 1080)}
                placeholder="Height (px)"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}