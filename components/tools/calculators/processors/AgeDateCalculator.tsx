'use client';

import React, { useEffect, useMemo, useState } from 'react';

function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function AgeDateCalculator() {
  const [birthDate, setBirthDate] = useState('1998-01-15');
  const [targetDate, setTargetDate] = useState('2026-01-01');

  useEffect(() => {
    const today = formatIsoDate(new Date());
    setTargetDate(today);
  }, []);

  const breakdown = useMemo(() => {
    const start = new Date(`${birthDate}T00:00:00`);
    const end = new Date(`${targetDate}T00:00:00`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
      return null;
    }

    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();

    if (days < 0) {
      const prevMonthLastDay = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
      days += prevMonthLastDay;
      months -= 1;
    }
    if (months < 0) {
      months += 12;
      years -= 1;
    }

    const totalDays = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return { years, months, days, totalDays };
  }, [birthDate, targetDate]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Birth Date</label>
          <input
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Target / As-Of Date</label>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          />
        </div>
      </div>

      {breakdown ? (
        <div className="rounded-2xl bg-slate-900 text-white p-5 space-y-2">
          <div className="text-xs uppercase tracking-wider text-slate-400 font-bold">Calculated Age</div>
          <div className="text-2xl font-black text-emerald-300">
            {breakdown.years} Years, {breakdown.months} Months, {breakdown.days} Days
          </div>
          <div className="text-xs text-slate-300">Total elapsed days: {breakdown.totalDays.toLocaleString()}</div>
        </div>
      ) : (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs font-semibold text-amber-900">
          Enter a valid target date on or after the birth date.
        </div>
      )}
    </div>
  );
}