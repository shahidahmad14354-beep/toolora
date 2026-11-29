import type { Metadata } from 'next';
import React from 'react';
import CalculatorWorkspace from './CalculatorWorkspace';

export const metadata: Metadata = {
  title: 'Calculator Tools — Age, BMI, Percentage, EMI, Compound Interest & Salary',
  description:
    'Use Toolora Calculators online for age & date math, BMI & calories, percentages & discounts, averages & unit conversion, loans & EMI, compound interest, and salary/hourly pay.',
};

export default function CalculatorsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <CalculatorWorkspace initialTool="age-date" />
    </div>
  );
}