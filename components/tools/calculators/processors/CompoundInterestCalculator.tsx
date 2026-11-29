'use client';

import React, { useMemo, useState } from 'react';
import { Copy, Check, RotateCcw } from 'lucide-react';
import { CurrencyCode, copyTextToClipboard, formatMoney } from '../calcUtils';

export default function CompoundInterestCalculator() {
  const [initialDeposit, setInitialDeposit] = useState<number>(10000);
  const [monthlyContribution, setMonthlyContribution] = useState<number>(500);
  const [annualRate, setAnnualRate] = useState<number>(8);
  const [years, setYears] = useState<number>(10);
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    const start = Math.max(0, initialDeposit);
    const monthlyAdd = Math.max(0, monthlyContribution);
    const r = Math.max(0, annualRate) / 100 / 12;
    const n = Math.max(1, Math.round(years * 12));

    let balance = start;
    let totalContributed = start;

    for (let m = 0; m < n; m++) {
      balance = (balance + monthlyAdd) * (1 + r);
      totalContributed += monthlyAdd;
    }

    const totalEarned = Math.max(0, balance - totalContributed);
    return { balance, totalContributed, totalEarned };
  }, [initialDeposit, monthlyContribution, annualRate, years]);

  const handleCopy = async () => {
    const text = `Projected Balance (${years} yrs): ${formatMoney(
      result.balance,
      currency
    )} | Contributions: ${formatMoney(result.totalContributed, currency)} | Growth Earned: ${formatMoney(
      result.totalEarned,
      currency
    )}`;
    if (await copyTextToClipboard(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const handleReset = () => {
    setInitialDeposit(10000);
    setMonthlyContribution(500);
    setAnnualRate(8);
    setYears(10);
    setCurrency('USD');
    setCopied(false);
  };

  return (
    <div className="w-full space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
        <div>
          <label htmlFor="ci-start" className="block text-xs font-bold text-slate-700 mb-1">
            Initial Amount
          </label>
          <input
            id="ci-start"
            type="number"
            min={0}
            step={250}
            value={initialDeposit}
            onChange={(e) => setInitialDeposit(Math.max(0, Number(e.target.value) || 0))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="ci-monthly" className="block text-xs font-bold text-slate-700 mb-1">
            Monthly Addition
          </label>
          <input
            id="ci-monthly"
            type="number"
            min={0}
            step={50}
            value={monthlyContribution}
            onChange={(e) => setMonthlyContribution(Math.max(0, Number(e.target.value) || 0))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="ci-rate" className="block text-xs font-bold text-slate-700 mb-1">
            Annual Return (%)
          </label>
          <input
            id="ci-rate"
            type="number"
            min={0}
            max={50}
            step={0.25}
            value={annualRate}
            onChange={(e) => setAnnualRate(Math.max(0, Number(e.target.value) || 0))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="ci-yrs" className="block text-xs font-bold text-slate-700 mb-1">
            Time Period (Years)
          </label>
          <input
            id="ci-yrs"
            type="number"
            min={1}
            max={60}
            value={years}
            onChange={(e) => setYears(Math.max(1, Number(e.target.value) || 1))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="ci-curr" className="block text-xs font-bold text-slate-700 mb-1">
            Currency
          </label>
          <select
            id="ci-curr"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900"
          >
            <option value="USD">USD ($)</option>
            <option value="SAR">SAR (﷼)</option>
            <option value="EUR">EUR (€)</option>
          </select>
        </div>
      </div>

      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Projected Value After {years} {years === 1 ? 'Year' : 'Years'}
            </p>
            <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
              {formatMoney(result.balance, currency)}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Result'}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500 font-semibold">Total Contributions</p>
            <p className="text-lg font-extrabold text-slate-900 mt-0.5">
              {formatMoney(result.totalContributed, currency)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500 font-semibold">Compound Growth Earned</p>
            <p className="text-lg font-extrabold text-emerald-700 mt-0.5">
              {formatMoney(result.totalEarned, currency)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}