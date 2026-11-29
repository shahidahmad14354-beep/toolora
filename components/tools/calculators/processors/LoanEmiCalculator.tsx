'use client';

import React, { useMemo, useState } from 'react';
import { Copy, Check, RotateCcw } from 'lucide-react';
import { CurrencyCode, copyTextToClipboard, formatMoney } from '../calcUtils';

export default function LoanEmiCalculator() {
  const [principal, setPrincipal] = useState<number>(50000);
  const [annualRate, setAnnualRate] = useState<number>(7.5);
  const [tenureYears, setTenureYears] = useState<number>(5);
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [copied, setCopied] = useState<boolean>(false);

  const stats = useMemo(() => {
    const p = Math.max(0, principal);
    const months = Math.max(1, Math.round(tenureYears * 12));
    const monthlyRate = Math.max(0, annualRate) / 100 / 12;

    let emi = 0;
    if (p > 0) {
      if (monthlyRate === 0) {
        emi = p / months;
      } else {
        const factor = Math.pow(1 + monthlyRate, months);
        emi = (p * monthlyRate * factor) / (factor - 1);
      }
    }

    const totalPayment = emi * months;
    const totalInterest = Math.max(0, totalPayment - p);
    const principalPct = totalPayment > 0 ? Math.min(100, Math.max(0, (p / totalPayment) * 100)) : 100;

    return { emi, totalPayment, totalInterest, principalPct, months };
  }, [principal, annualRate, tenureYears]);

  const handleCopySummary = async () => {
    const summary = `Monthly EMI: ${formatMoney(stats.emi, currency)} | Total Interest: ${formatMoney(
      stats.totalInterest,
      currency
    )} | Total Payable: ${formatMoney(stats.totalPayment, currency)}`;
    const ok = await copyTextToClipboard(summary);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const handleReset = () => {
    setPrincipal(50000);
    setAnnualRate(7.5);
    setTenureYears(5);
    setCurrency('USD');
    setCopied(false);
  };

  return (
    <div className="w-full space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
        <div>
          <label htmlFor="loan-amt" className="block text-xs font-bold text-slate-700 mb-1">
            Loan Amount
          </label>
          <input
            id="loan-amt"
            type="number"
            min={0}
            step={500}
            value={principal}
            onChange={(e) => setPrincipal(Math.max(0, Number(e.target.value) || 0))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="loan-rate" className="block text-xs font-bold text-slate-700 mb-1">
            Annual Interest Rate (%)
          </label>
          <input
            id="loan-rate"
            type="number"
            min={0}
            max={60}
            step={0.1}
            value={annualRate}
            onChange={(e) => setAnnualRate(Math.max(0, Number(e.target.value) || 0))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="loan-yrs" className="block text-xs font-bold text-slate-700 mb-1">
            Loan Term (Years)
          </label>
          <input
            id="loan-yrs"
            type="number"
            min={0.5}
            max={40}
            step={0.5}
            value={tenureYears}
            onChange={(e) => setTenureYears(Math.max(0.5, Number(e.target.value) || 1))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="loan-curr" className="block text-xs font-bold text-slate-700 mb-1">
            Currency
          </label>
          <select
            id="loan-curr"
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

      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">
              Estimated Monthly Payment ({stats.months} months)
            </p>
            <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
              {formatMoney(stats.emi, currency)}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Summary'}</span>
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
            <p className="text-xs text-slate-500 font-semibold">Total Interest</p>
            <p className="text-lg font-extrabold text-rose-600 mt-0.5">
              {formatMoney(stats.totalInterest, currency)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500 font-semibold">Total Payable Amount</p>
            <p className="text-lg font-extrabold text-slate-900 mt-0.5">
              {formatMoney(stats.totalPayment, currency)}
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-slate-600">
            <span>Principal ({stats.principalPct.toFixed(0)}%)</span>
            <span>Interest ({(100 - stats.principalPct).toFixed(0)}%)</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-rose-200">
            <div
              style={{ width: `${stats.principalPct}%` }}
              className="h-full bg-indigo-600 transition-all duration-150"
            />
          </div>
        </div>
      </div>
    </div>
  );
}