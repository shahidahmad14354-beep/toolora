'use client';

import React, { useMemo, useState } from 'react';
import { formatNumber } from '../calcUtils';

export default function BmiCalorieCalculator() {
  const [weightKg, setWeightKg] = useState<number>(72);
  const [heightCm, setHeightCm] = useState<number>(175);
  const [age, setAge] = useState<number>(28);
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [activityFactor, setActivityFactor] = useState<number>(1.375);

  const metrics = useMemo(() => {
    const hMeters = Math.max(0.5, heightCm / 100);
    const bmi = Math.max(0, weightKg) / (hMeters * hMeters);

    let category = 'Normal Weight';
    if (bmi < 18.5) category = 'Underweight';
    else if (bmi >= 25 && bmi < 30) category = 'Overweight';
    else if (bmi >= 30) category = 'Obesity';

    // Mifflin-St Jeor equation
    const baseBmr =
      sex === 'male'
        ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
        : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;

    const maintenanceCalories = Math.max(0, baseBmr * activityFactor);
    return { bmi, category, maintenanceCalories };
  }, [weightKg, heightCm, age, sex, activityFactor]);

  return (
    <div className="w-full space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
        <div>
          <label htmlFor="bmi-w" className="block text-xs font-bold text-slate-700 mb-1">
            Weight (kg)
          </label>
          <input
            id="bmi-w"
            type="number"
            min={20}
            max={350}
            value={weightKg}
            onChange={(e) => setWeightKg(Math.max(1, Number(e.target.value) || 0))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="bmi-h" className="block text-xs font-bold text-slate-700 mb-1">
            Height (cm)
          </label>
          <input
            id="bmi-h"
            type="number"
            min={80}
            max={260}
            value={heightCm}
            onChange={(e) => setHeightCm(Math.max(1, Number(e.target.value) || 0))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="bmi-age" className="block text-xs font-bold text-slate-700 mb-1">
            Age (years)
          </label>
          <input
            id="bmi-age"
            type="number"
            min={10}
            max={120}
            value={age}
            onChange={(e) => setAge(Math.max(1, Number(e.target.value) || 1))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="bmi-sex" className="block text-xs font-bold text-slate-700 mb-1">
            Biological Sex
          </label>
          <select
            id="bmi-sex"
            value={sex}
            onChange={(e) => setSex(e.target.value as 'male' | 'female')}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900"
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>

        <div>
          <label htmlFor="bmi-act" className="block text-xs font-bold text-slate-700 mb-1">
            Activity Level
          </label>
          <select
            id="bmi-act"
            value={activityFactor}
            onChange={(e) => setActivityFactor(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900"
          >
            <option value={1.2}>Sedentary (1.2x)</option>
            <option value={1.375}>Light Exercise (1.375x)</option>
            <option value={1.55}>Moderate (1.55x)</option>
            <option value={1.725}>Active (1.725x)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">Body Mass Index</p>
          <p className="text-3xl font-extrabold text-slate-900 mt-1">{formatNumber(metrics.bmi, 1)}</p>
          <p className="text-xs font-semibold text-slate-600 mt-1">{metrics.category}</p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
            Estimated Daily Maintenance
          </p>
          <p className="text-3xl font-extrabold text-slate-900 mt-1">
            {formatNumber(metrics.maintenanceCalories, 0)} kcal
          </p>
          <p className="text-xs font-semibold text-slate-600 mt-1">Per day (Mifflin-St Jeor)</p>
        </div>
      </div>
    </div>
  );
}