'use client';

import React, { useMemo, useState } from 'react';
import { formatNumber } from '../calcUtils';

type UnitMode = 'km-miles' | 'kg-lbs' | 'cm-inches';

export default function AverageUnitConverter() {
  const [numbersInput, setNumbersInput] = useState<string>('12, 18, 24, 30, 16');
  const [unitMode, setUnitMode] = useState<UnitMode>('km-miles');
  const [unitValue, setUnitValue] = useState<number>(10);

  const avgStats = useMemo(() => {
    const parsed = numbersInput
      .split(/[\s,]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && numbersInput.trim().length > 0);

    if (parsed.length === 0) return { count: 0, sum: 0, mean: 0 };
    const sum = parsed.reduce((acc, v) => acc + v, 0);
    return { count: parsed.length, sum, mean: sum / parsed.length };
  }, [numbersInput]);

  const unitConverted = useMemo(() => {
    if (unitMode === 'km-miles') {
      return {
        labelA: `${formatNumber(unitValue, 2)} km`,
        labelB: `${formatNumber(unitValue * 0.621371, 2)} miles`,
      };
    }
    if (unitMode === 'kg-lbs') {
      return {
        labelA: `${formatNumber(unitValue, 2)} kg`,
        labelB: `${formatNumber(unitValue * 2.20462, 2)} lbs`,
      };
    }
    return {
      labelA: `${formatNumber(unitValue, 2)} cm`,
      labelB: `${formatNumber(unitValue / 2.54, 2)} inches`,
    };
  }, [unitMode, unitValue]);

  return (
    <div className="w-full space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="text-base font-extrabold text-slate-900">Average &amp; Sum</h2>
          <div>
            <label htmlFor="avg-nums" className="block text-xs font-bold text-slate-700 mb-1">
              Numbers (comma or space separated)
            </label>
            <input
              id="avg-nums"
              type="text"
              value={numbersInput}
              onChange={(e) => setNumbersInput(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <p className="text-lg font-extrabold text-slate-900">{avgStats.count}</p>
              <p className="text-[11px] text-slate-500 font-semibold">Count</p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <p className="text-lg font-extrabold text-slate-900">{formatNumber(avgStats.sum, 2)}</p>
              <p className="text-[11px] text-slate-500 font-semibold">Sum</p>
            </div>
            <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3">
              <p className="text-lg font-extrabold text-indigo-700">{formatNumber(avgStats.mean, 2)}</p>
              <p className="text-[11px] text-indigo-700 font-semibold">Average</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="text-base font-extrabold text-slate-900">Quick Unit Conversion</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="unit-type" className="block text-xs font-bold text-slate-700 mb-1">
                Conversion Type
              </label>
              <select
                id="unit-type"
                value={unitMode}
                onChange={(e) => setUnitMode(e.target.value as UnitMode)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
              >
                <option value="km-miles">Kilometers &rarr; Miles</option>
                <option value="kg-lbs">Kilograms &rarr; Pounds</option>
                <option value="cm-inches">Centimeters &rarr; Inches</option>
              </select>
            </div>
            <div>
              <label htmlFor="unit-val" className="block text-xs font-bold text-slate-700 mb-1">
                Input Value
              </label>
              <input
                id="unit-val"
                type="number"
                value={unitValue}
                onChange={(e) => setUnitValue(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
            <p className="text-xs font-semibold text-emerald-800">{unitConverted.labelA}</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{unitConverted.labelB}</p>
          </div>
        </div>
      </div>
    </div>
  );
}