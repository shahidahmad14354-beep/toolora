'use client';

import React, { useMemo, useState } from 'react';

type PayFrequency = 'hourly' | 'monthly' | 'annual';

export default function SalaryHourlyCalculator() {
  const [inputMode, setInputMode] = useState<PayFrequency>('hourly');
  const [rateOrSalary, setRateOrSalary] = useState<number>(35);
  const [hoursPerWeek, setHoursPerWeek] = useState<number>(40);
  const [weeksPerYear, setWeeksPerYear] = useState<number>(52);
  const [overtimeHoursPerWeek, setOvertimeHoursPerWeek] = useState<number>(0);
  const [overtimeMultiplier, setOvertimeMultiplier] = useState<number>(1.5);
  const [currencySymbol, setCurrencySymbol] = useState<string>('$');

  const breakdown = useMemo(() => {
    const safeRate = Math.max(0, Number(rateOrSalary) || 0);
    const safeHours = Math.max(0.5, Number(hoursPerWeek) || 40);
    const safeWeeks = Math.max(1, Math.min(53, Number(weeksPerYear) || 52));
    const safeOtHours = Math.max(0, Number(overtimeHoursPerWeek) || 0);
    const safeMultiplier = Math.max(1, Number(overtimeMultiplier) || 1.5);

    let hourlyRate = 0;
    let baseAnnual = 0;

    if (inputMode === 'hourly') {
      hourlyRate = safeRate;
      baseAnnual = hourlyRate * safeHours * safeWeeks;
    } else if (inputMode === 'monthly') {
      baseAnnual = safeRate * 12;
      hourlyRate = baseAnnual / (safeHours * safeWeeks);
    } else {
      baseAnnual = safeRate;
      hourlyRate = baseAnnual / (safeHours * safeWeeks);
    }

    const overtimeHourlyRate = hourlyRate * safeMultiplier;
    const annualOvertimePay = overtimeHourlyRate * safeOtHours * safeWeeks;
    const annualTotal = baseAnnual + annualOvertimePay;
    const monthlyTotal = annualTotal / 12;
    const biweeklyTotal = annualTotal / 26;
    const weeklyTotal = annualTotal / safeWeeks;
    const dailyTotal = weeklyTotal / 5;

    return {
      hourlyRate,
      overtimeHourlyRate,
      dailyTotal,
      weeklyTotal,
      biweeklyTotal,
      monthlyTotal,
      annualTotal,
      annualOvertimePay,
    };
  }, [
    inputMode,
    rateOrSalary,
    hoursPerWeek,
    weeksPerYear,
    overtimeHoursPerWeek,
    overtimeMultiplier,
  ]);

  const fmt = (val: number) =>
    `${currencySymbol}${val.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Enter Pay As</label>
          <select
            value={inputMode}
            onChange={(e) => setInputMode(e.target.value as PayFrequency)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900"
          >
            <option value="hourly">Hourly Rate</option>
            <option value="monthly">Monthly Salary</option>
            <option value="annual">Annual Salary</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            {inputMode === 'hourly'
              ? 'Hourly Rate'
              : inputMode === 'monthly'
              ? 'Monthly Salary'
              : 'Annual Salary'}
          </label>
          <input
            type="number"
            min={0}
            step="any"
            value={rateOrSalary}
            onChange={(e) => setRateOrSalary(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-mono text-slate-900"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Currency Symbol</label>
          <select
            value={currencySymbol}
            onChange={(e) => setCurrencySymbol(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900"
          >
            <option value="$">$ (USD / CAD / AUD)</option>
            <option value="SAR ">SAR (Saudi Riyal)</option>
            <option value="€">€ (EUR)</option>
            <option value="£">£ (GBP)</option>
            <option value="AED ">AED (UAE Dirham)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Hours / Week</label>
          <input
            type="number"
            min={1}
            max={120}
            value={hoursPerWeek}
            onChange={(e) => setHoursPerWeek(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-mono text-slate-900"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Weeks / Year</label>
          <input
            type="number"
            min={1}
            max={53}
            value={weeksPerYear}
            onChange={(e) => setWeeksPerYear(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-mono text-slate-900"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Overtime Hours / Week (Optional)
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              min={0}
              max={80}
              value={overtimeHoursPerWeek}
              onChange={(e) => setOvertimeHoursPerWeek(Number(e.target.value))}
              className="w-1/2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-mono text-slate-900"
            />
            <select
              value={overtimeMultiplier}
              onChange={(e) => setOvertimeMultiplier(Number(e.target.value))}
              className="w-1/2 rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900"
              aria-label="Overtime multiplier"
            >
              <option value={1.25}>1.25x</option>
              <option value={1.5}>1.5x</option>
              <option value={2}>2.0x</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        <StatCard label="Hourly Rate" value={fmt(breakdown.hourlyRate)} highlight />
        <StatCard label="Monthly Pay" value={fmt(breakdown.monthlyTotal)} highlight />
        <StatCard label="Annual Pay (Total)" value={fmt(breakdown.annualTotal)} highlight />
        <StatCard label="Daily (÷ 5 days)" value={fmt(breakdown.dailyTotal)} />
        <StatCard label="Weekly Pay" value={fmt(breakdown.weeklyTotal)} />
        <StatCard label="Bi-Weekly (Every 2 wks)" value={fmt(breakdown.biweeklyTotal)} />
      </div>

      {breakdown.annualOvertimePay > 0 && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs sm:text-sm text-emerald-950 font-medium">
          Includes <strong>{fmt(breakdown.annualOvertimePay)}/yr</strong> in overtime at{' '}
          <strong>{fmt(breakdown.overtimeHourlyRate)}/hr</strong> ({overtimeMultiplier}x).
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 ${
        highlight
          ? 'border-blue-200 bg-blue-50/60'
          : 'border-slate-200 bg-white'
      }`}
    >
      <div className="text-xs font-bold text-slate-500">{label}</div>
      <div
        className={`mt-1 text-xl sm:text-2xl font-black ${
          highlight ? 'text-blue-700' : 'text-slate-900'
        }`}
      >
        {value}
      </div>
    </div>
  );
}