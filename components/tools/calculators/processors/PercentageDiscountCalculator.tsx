'use client';

import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { formatNumber } from '../calcUtils';

export default function PercentageDiscountCalculator() {
  const [partValue, setPartValue] = useState<number>(45);
  const [wholeValue, setWholeValue] = useState<number>(200);
  const [price, setPrice] = useState<number>(120);
  const [discountPct, setDiscountPct] = useState<number>(25);

  const pctResult = useMemo(() => {
    if (wholeValue === 0) return 0;
    return (partValue / wholeValue) * 100;
  }, [partValue, wholeValue]);

  const discountResult = useMemo(() => {
    const saved = (Math.max(0, price) * Math.max(0, discountPct)) / 100;
    const finalPrice = Math.max(0, price - saved);
    return { saved, finalPrice };
  }, [price, discountPct]);

  const handleReset = () => {
    setPartValue(45);
    setWholeValue(200);
    setPrice(120);
    setDiscountPct(25);
  };

  return (
    <div className="w-full space-y-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Values</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="text-base font-extrabold text-slate-900">What % Is X of Y?</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="pct-x" className="block text-xs font-bold text-slate-700 mb-1">
                Value (X)
              </label>
              <input
                id="pct-x"
                type="number"
                value={partValue}
                onChange={(e) => setPartValue(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="pct-y" className="block text-xs font-bold text-slate-700 mb-1">
                Total (Y)
              </label>
              <input
                id="pct-y"
                type="number"
                value={wholeValue}
                onChange={(e) => setWholeValue(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>
          <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-4">
            <p className="text-xs font-semibold text-indigo-700">Result</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
              {formatNumber(pctResult, 2)}%
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="text-base font-extrabold text-slate-900">Discount &amp; Final Price</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="disc-price" className="block text-xs font-bold text-slate-700 mb-1">
                Original Price
              </label>
              <input
                id="disc-price"
                type="number"
                min={0}
                value={price}
                onChange={(e) => setPrice(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="disc-pct" className="block text-xs font-bold text-slate-700 mb-1">
                Discount (%)
              </label>
              <input
                id="disc-pct"
                type="number"
                min={0}
                max={100}
                value={discountPct}
                onChange={(e) => setDiscountPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>
          <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-emerald-800">Final Price</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
                {formatNumber(discountResult.finalPrice, 2)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold text-slate-500">You Save</p>
              <p className="text-base font-extrabold text-emerald-700">
                {formatNumber(discountResult.saved, 2)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}