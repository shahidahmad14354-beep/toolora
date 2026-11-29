'use client';

import React, { useMemo, useState } from 'react';
import { Copy, Check, BookOpen, Sparkles, HelpCircle } from 'lucide-react';

type FormulaCategory =
  | 'All'
  | 'Lookup & Match'
  | 'Math & Totals'
  | 'Logic & Status'
  | 'Text & Cleaning'
  | 'Dates & Finance';

type FormulaId =
  | 'xlookup'
  | 'vlookup'
  | 'index-match'
  | 'sumifs'
  | 'countifs'
  | 'averageifs'
  | 'if-status'
  | 'ifs-tier'
  | 'iferror'
  | 'textjoin'
  | 'trim-clean'
  | 'extract-domain'
  | 'margin'
  | 'vat-tax'
  | 'days-between';

interface FormulaConfig {
  id: FormulaId;
  name: string;
  category: Exclude<FormulaCategory, 'All'>;
  summary: string;
  exampleResult: string;
  whereToPaste: string;
  tips: string[];
}

const FORMULAS: FormulaConfig[] = [
  {
    id: 'xlookup',
    name: 'XLOOKUP (Modern Match & Return)',
    category: 'Lookup & Match',
    summary: 'Finds an ID, SKU, or email in one column and pulls the matching value from another column.',
    exampleResult: 'If A2 = "SKU-104", returns "$45.00" (or "Not Found" if missing).',
    whereToPaste: 'Paste in the first empty helper column (e.g., D2) and drag down.',
    tips: [
      'Works in Excel 365, Excel 2021+, and Excel for the Web.',
      'Keep $ signs on ranges (e.g., $A$2:$A$100) so dragging down does not shift the table.',
    ],
  },
  {
    id: 'vlookup',
    name: 'VLOOKUP (Classic Table Lookup)',
    category: 'Lookup & Match',
    summary: 'Searches the first column of a table and returns a value from a column number to the right.',
    exampleResult: 'Looks up A2 in Sheet2!A2:D100 and returns column 3.',
    whereToPaste: 'Paste in your target cell (e.g., C2) and double-click the bottom-right corner to fill down.',
    tips: [
      'The lookup column MUST be the leftmost column of your selected table range.',
      'FALSE at the end enforces an exact match.',
    ],
  },
  {
    id: 'index-match',
    name: 'INDEX + MATCH (Two-Way / Left Lookup)',
    category: 'Lookup & Match',
    summary: 'Looks up values in any direction (even to the left) and works in all Excel versions.',
    exampleResult: 'Matches A2 in B2:B100 and returns the corresponding value from A2:A100.',
    whereToPaste: 'Paste in your result column and drag down.',
    tips: [
      'Safer than VLOOKUP when columns are inserted or reordered later.',
      'Make sure the return range and lookup range have the exact same row numbers.',
    ],
  },
  {
    id: 'sumifs',
    name: 'SUMIFS (Sum With Multiple Conditions)',
    category: 'Math & Totals',
    summary: 'Adds up numbers only when rows match one or two criteria (e.g., Status = "Paid" and Region = "Riyadh").',
    exampleResult: 'Sums D2:D100 where B2:B100 is "Paid" and C2:C100 is "Riyadh".',
    whereToPaste: 'Paste in a summary cell at the top or bottom of your report.',
    tips: [
      'Wrap text criteria in double quotes like "Paid", or point to a cell like F2.',
      'You can use operators inside quotes like ">1000" or "<>Cancelled".',
    ],
  },
  {
    id: 'countifs',
    name: 'COUNTIFS (Count Matching Rows)',
    category: 'Math & Totals',
    summary: 'Counts how many rows meet your condition (e.g., overdue invoices or active orders).',
    exampleResult: 'Counts rows in B2:B100 equal to "Pending".',
    whereToPaste: 'Paste in a KPI card or summary row.',
    tips: [
      'Use "*" & F2 & "*" as criteria to count partial text matches.',
      'Great for checking duplicate IDs by pointing criteria to the current row cell.',
    ],
  },
  {
    id: 'averageifs',
    name: 'AVERAGEIFS (Conditional Average)',
    category: 'Math & Totals',
    summary: 'Calculates the average value only for rows that match your filter condition.',
    exampleResult: 'Averages order amounts in D2:D100 where B2:B100 is "Completed".',
    whereToPaste: 'Paste in your KPI summary block.',
    tips: [
      'Ignores blank cells automatically, unlike dividing SUM by total rows.',
      'Wrap with IFERROR(..., 0) if there is a chance zero rows match.',
    ],
  },
  {
    id: 'if-status',
    name: 'IF (Pass/Fail or Profit/Loss Check)',
    category: 'Logic & Status',
    summary: 'Compares two cells or a threshold and labels each row automatically.',
    exampleResult: 'Shows "Approved" if C2 >= B2, otherwise "Review".',
    whereToPaste: 'Paste in a Status column on row 2 and fill down.',
    tips: [
      'Text labels must be wrapped in double quotes; numbers do not need quotes.',
      'Check for blank cells first if you want empty rows to stay clean.',
    ],
  },
  {
    id: 'ifs-tier',
    name: 'IFS (Multi-Tier Grading / Commission)',
    category: 'Logic & Status',
    summary: 'Assigns High, Medium, or Low tiers based on numeric thresholds without nested IFs.',
    exampleResult: '≥ 10000 → "Gold", ≥ 5000 → "Silver", otherwise "Standard".',
    whereToPaste: 'Paste in your Tier / Grade column on row 2.',
    tips: [
      'Always order rules from highest threshold to lowest threshold.',
      'TRUE at the end acts as the default fallback for everything else.',
    ],
  },
  {
    id: 'iferror',
    name: 'IFERROR (Hide #N/A and #DIV/0! Errors)',
    category: 'Logic & Status',
    summary: 'Wraps any calculation or lookup so broken rows show 0 or "-" instead of ugly Excel errors.',
    exampleResult: 'Evaluates A2/B2; if B2 is 0 or empty, displays 0.',
    whereToPaste: 'Paste in any calculated column where denominators or lookups might be empty.',
    tips: [
      'Use 0 as fallback if the column will be summed later; use "-" for display-only text.',
    ],
  },
  {
    id: 'textjoin',
    name: 'TEXTJOIN (Combine Columns With Separator)',
    category: 'Text & Cleaning',
    summary: 'Joins First Name, Last Name, City, or Tags with a delimiter and skips empty cells.',
    exampleResult: 'Combines A2:C2 into "Sara - Riyadh - VIP" without double dashes if a cell is blank.',
    whereToPaste: 'Paste in a new Full Label / Address column.',
    tips: [
      'Setting the second argument to TRUE automatically skips blank cells.',
    ],
  },
  {
    id: 'trim-clean',
    name: 'TRIM + CLEAN + PROPER (Fix Messy Names)',
    category: 'Text & Cleaning',
    summary: 'Removes extra spaces, hidden line breaks, and fixes ALL CAPS or lowercase text to Title Case.',
    exampleResult: '"  sara   AHMED  " → "Sara Ahmed".',
    whereToPaste: 'Paste in a helper column next to imported CSV/CRM text, then Copy → Paste Values.',
    tips: [
      'After dragging down, copy the clean column and use Paste Special → Values to replace the messy column.',
    ],
  },
  {
    id: 'extract-domain',
    name: 'Extract Email Domain / Text After "@"',
    category: 'Text & Cleaning',
    summary: 'Pulls the company domain from an email address or text after any delimiter character.',
    exampleResult: '"ali@company.com" → "company.com".',
    whereToPaste: 'Paste next to your Email column to group leads by company.',
    tips: [
      'Works in every version of Excel (uses RIGHT, LEN, and FIND).',
    ],
  },
  {
    id: 'margin',
    name: 'Gross Profit Margin %',
    category: 'Dates & Finance',
    summary: 'Calculates net margin percentage from Selling Price and Unit Cost safely.',
    exampleResult: 'If Cost = 60 and Price = 100, returns 0.40 (format cell as % to see 40.0%).',
    whereToPaste: 'Paste in your Margin % column, then click the % icon on Excel’s Home ribbon.',
    tips: [
      'Format the result column as Percentage (Ctrl + Shift + %) in Excel.',
    ],
  },
  {
    id: 'vat-tax',
    name: 'Add or Extract VAT / Tax (e.g., 15%)',
    category: 'Dates & Finance',
    summary: 'Calculates total price including tax, or extracts the pre-tax base amount from a tax-inclusive price.',
    exampleResult: '100 with 15% tax → 115.00.',
    whereToPaste: 'Paste in your Total With Tax column.',
    tips: [
      'Change mode between "Add Tax" (Amount * (1 + Rate)) and "Extract Base" (Total / (1 + Rate)).',
    ],
  },
  {
    id: 'days-between',
    name: 'Days Between Dates / SLA Countdown',
    category: 'Dates & Finance',
    summary: 'Counts calendar days or business working days (excluding weekends) between two dates.',
    exampleResult: 'Start 2026-11-01 to End 2026-11-10 → 9 days (or 7 working days).',
    whereToPaste: 'Paste in a Duration / Days Open column and format the cell as General/Number.',
    tips: [
      'If Excel shows a date like 1900-01-09 instead of 9, change the cell format from Date to General.',
    ],
  },
];

const CATEGORIES: FormulaCategory[] = [
  'All',
  'Lookup & Match',
  'Math & Totals',
  'Logic & Status',
  'Text & Cleaning',
  'Dates & Finance',
];

function Field({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  hint: string;
}) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-700 mb-1">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={hint}
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
      />
      <span className="block text-[11px] text-slate-400 mt-0.5">{hint}</span>
    </div>
  );
}

export default function ExcelFormulaHelper() {
  const [selectedCategory, setSelectedCategory] = useState<FormulaCategory>('All');
  const [kind, setKind] = useState<FormulaId>('xlookup');
  const [copied, setCopied] = useState(false);

  const [cellA, setCellA] = useState('A2');
  const [cellB, setCellB] = useState('B2');
  const [cellC, setCellC] = useState('C2');
  const [range1, setRange1] = useState('Sheet2!$A$2:$A$100');
  const [range2, setRange2] = useState('Sheet2!$C$2:$C$100');
  const [range3, setRange3] = useState('D2:D100');
  const [criteria1, setCriteria1] = useState('"Paid"');
  const [criteria2, setCriteria2] = useState('"Riyadh"');
  const [colIndex, setColIndex] = useState('3');
  const [thresholdHigh, setThresholdHigh] = useState('10000');
  const [thresholdMid, setThresholdMid] = useState('5000');
  const [labelHigh, setLabelHigh] = useState('"Approved"');
  const [labelLow, setLabelLow] = useState('"Review"');
  const [delimiter, setDelimiter] = useState('" - "');
  const [taxRate, setTaxRate] = useState('0.15');
  const [taxMode, setTaxMode] = useState<'add' | 'extract'>('add');
  const [workdaysOnly, setWorkdaysOnly] = useState(false);

  const visibleFormulas = useMemo(() => {
    if (selectedCategory === 'All') return FORMULAS;
    return FORMULAS.filter((f) => f.category === selectedCategory);
  }, [selectedCategory]);

  const activeConfig = useMemo(
    () => FORMULAS.find((f) => f.id === kind) ?? FORMULAS[0],
    [kind]
  );

  const selectFormula = (id: FormulaId) => {
    setKind(id);
    if (id === 'xlookup') {
      setCellA('A2');
      setRange1('Sheet2!$A$2:$A$100');
      setRange2('Sheet2!$C$2:$C$100');
    } else if (id === 'vlookup') {
      setCellA('A2');
      setRange1('Sheet2!$A$2:$D$100');
      setColIndex('3');
    } else if (id === 'index-match') {
      setCellA('A2');
      setRange1('Sheet2!$A$2:$A$100');
      setRange2('Sheet2!$B$2:$B$100');
    } else if (id === 'sumifs' || id === 'averageifs') {
      setRange3('D2:D100');
      setRange1('B2:B100');
      setCriteria1('"Paid"');
      setRange2('C2:C100');
      setCriteria2('"Riyadh"');
    } else if (id === 'countifs') {
      setRange1('B2:B100');
      setCriteria1('"Pending"');
      setRange2('C2:C100');
      setCriteria2('">0"');
    } else if (id === 'if-status') {
      setCellA('C2');
      setCellB('B2');
      setLabelHigh('"Approved"');
      setLabelLow('"Review"');
    } else if (id === 'ifs-tier') {
      setCellA('D2');
      setThresholdHigh('10000');
      setThresholdMid('5000');
    } else if (id === 'iferror') {
      setCellA('A2');
      setCellB('B2');
      setLabelLow('0');
    } else if (id === 'textjoin') {
      setRange1('A2:C2');
      setDelimiter('" - "');
    } else if (id === 'trim-clean' || id === 'extract-domain') {
      setCellA('A2');
    } else if (id === 'margin') {
      setCellA('B2');
      setCellB('C2');
    } else if (id === 'vat-tax') {
      setCellA('B2');
      setTaxRate('0.15');
    } else if (id === 'days-between') {
      setCellA('A2');
      setCellB('B2');
    }
  };

  const formula = useMemo(() => {
    switch (kind) {
      case 'xlookup':
        return `=XLOOKUP(${cellA}, ${range1}, ${range2}, "Not Found", 0)`;
      case 'vlookup':
        return `=IFERROR(VLOOKUP(${cellA}, ${range1}, ${colIndex}, FALSE), "Not Found")`;
      case 'index-match':
        return `=IFERROR(INDEX(${range1}, MATCH(${cellA}, ${range2}, 0)), "Not Found")`;
      case 'sumifs':
        return criteria2.trim()
          ? `=SUMIFS(${range3}, ${range1}, ${criteria1}, ${range2}, ${criteria2})`
          : `=SUMIFS(${range3}, ${range1}, ${criteria1})`;
      case 'countifs':
        return criteria2.trim()
          ? `=COUNTIFS(${range1}, ${criteria1}, ${range2}, ${criteria2})`
          : `=COUNTIFS(${range1}, ${criteria1})`;
      case 'averageifs':
        return criteria2.trim()
          ? `=IFERROR(AVERAGEIFS(${range3}, ${range1}, ${criteria1}, ${range2}, ${criteria2}), 0)`
          : `=IFERROR(AVERAGEIFS(${range3}, ${range1}, ${criteria1}), 0)`;
      case 'if-status':
        return `=IF(${cellA}>=${cellB}, ${labelHigh}, ${labelLow})`;
      case 'ifs-tier':
        return `=IFS(${cellA}>=${thresholdHigh}, "Gold", ${cellA}>=${thresholdMid}, "Silver", TRUE, "Standard")`;
      case 'iferror':
        return `=IFERROR(${cellA}/${cellB}, ${labelLow})`;
      case 'textjoin':
        return `=TEXTJOIN(${delimiter}, TRUE, ${range1})`;
      case 'trim-clean':
        return `=PROPER(TRIM(CLEAN(${cellA})))`;
      case 'extract-domain':
        return `=IFERROR(RIGHT(${cellA}, LEN(${cellA}) - FIND("@", ${cellA})), "")`;
      case 'margin':
        return `=IFERROR((${cellB}-${cellA})/${cellB}, 0)`;
      case 'vat-tax':
        return taxMode === 'add'
          ? `=ROUND(${cellA}*(1+${taxRate}), 2)`
          : `=ROUND(${cellA}/(1+${taxRate}), 2)`;
      case 'days-between':
        return workdaysOnly
          ? `=MAX(0, NETWORKDAYS(${cellA}, ${cellB})-1)`
          : `=MAX(0, ${cellB}-${cellA})`;
    }
  }, [
    kind,
    cellA,
    cellB,
    range1,
    range2,
    range3,
    criteria1,
    criteria2,
    colIndex,
    thresholdHigh,
    thresholdMid,
    labelHigh,
    labelLow,
    delimiter,
    taxRate,
    taxMode,
    workdaysOnly,
  ]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(formula);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  const firstInCat =
                    cat === 'All' ? FORMULAS[0] : FORMULAS.find((f) => f.category === cat);
                  if (firstInCat) selectFormula(firstInCat.id);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {visibleFormulas.map((item) => {
            const active = item.id === kind;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectFormula(item.id)}
                className={`text-left rounded-xl border p-3.5 transition cursor-pointer ${
                  active
                    ? 'border-indigo-600 bg-indigo-50/70 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-indigo-600">
                    {item.category}
                  </span>
                </div>
                <div className="mt-1 text-sm font-extrabold text-slate-900">{item.name}</div>
                <p className="mt-1 text-xs text-slate-600 line-clamp-2">{item.summary}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            <span>Step 2: Customize Your Cell &amp; Range Names</span>
          </h2>
          <button
            type="button"
            onClick={() => selectFormula(kind)}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
          >
            Reset Sample Cells
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {kind === 'xlookup' && (
            <>
              <Field label="Lookup Cell (ID / SKU)" value={cellA} onChange={setCellA} hint="e.g. A2" />
              <Field
                label="Search Column Range"
                value={range1}
                onChange={setRange1}
                hint="e.g. Sheet2!$A$2:$A$100"
              />
              <Field
                label="Return Column Range"
                value={range2}
                onChange={setRange2}
                hint="e.g. Sheet2!$C$2:$C$100"
              />
            </>
          )}

          {kind === 'vlookup' && (
            <>
              <Field label="Lookup Cell" value={cellA} onChange={setCellA} hint="e.g. A2" />
              <Field
                label="Full Table Range"
                value={range1}
                onChange={setRange1}
                hint="e.g. Sheet2!$A$2:$D$100"
              />
              <Field
                label="Column Number to Return"
                value={colIndex}
                onChange={setColIndex}
                hint="e.g. 3 (3rd col)"
              />
            </>
          )}

          {kind === 'index-match' && (
            <>
              <Field label="Lookup Cell" value={cellA} onChange={setCellA} hint="e.g. A2" />
              <Field
                label="Return Column Range"
                value={range1}
                onChange={setRange1}
                hint="e.g. Sheet2!$A$2:$A$100"
              />
              <Field
                label="Match Column Range"
                value={range2}
                onChange={setRange2}
                hint="e.g. Sheet2!$B$2:$B$100"
              />
            </>
          )}

          {(kind === 'sumifs' || kind === 'averageifs') && (
            <>
              <Field
                label="Numbers Range to Calculate"
                value={range3}
                onChange={setRange3}
                hint="e.g. D2:D100"
              />
              <Field label="Condition 1 Range" value={range1} onChange={setRange1} hint="e.g. B2:B100" />
              <Field
                label="Condition 1 Value"
                value={criteria1}
                onChange={setCriteria1}
                hint='e.g. "Paid" or F2'
              />
              <Field
                label="Condition 2 Range (Optional)"
                value={range2}
                onChange={setRange2}
                hint="e.g. C2:C100"
              />
              <Field
                label="Condition 2 Value (Optional)"
                value={criteria2}
                onChange={setCriteria2}
                hint="Leave blank if 1 rule"
              />
            </>
          )}

          {kind === 'countifs' && (
            <>
              <Field label="Condition 1 Range" value={range1} onChange={setRange1} hint="e.g. B2:B100" />
              <Field
                label="Condition 1 Value"
                value={criteria1}
                onChange={setCriteria1}
                hint='e.g. "Pending"'
              />
              <Field
                label="Condition 2 Range (Optional)"
                value={range2}
                onChange={setRange2}
                hint="e.g. C2:C100"
              />
              <Field
                label="Condition 2 Value (Optional)"
                value={criteria2}
                onChange={setCriteria2}
                hint="Leave blank if 1 rule"
              />
            </>
          )}

          {kind === 'if-status' && (
            <>
              <Field label="Actual / Score Cell" value={cellA} onChange={setCellA} hint="e.g. C2" />
              <Field
                label="Target / Minimum Cell"
                value={cellB}
                onChange={setCellB}
                hint="e.g. B2 or 100"
              />
              <Field label="Text if True" value={labelHigh} onChange={setLabelHigh} hint='e.g. "Approved"' />
              <Field label="Text if False" value={labelLow} onChange={setLabelLow} hint='e.g. "Review"' />
            </>
          )}

          {kind === 'ifs-tier' && (
            <>
              <Field label="Amount / Score Cell" value={cellA} onChange={setCellA} hint="e.g. D2" />
              <Field
                label="Gold Tier Minimum"
                value={thresholdHigh}
                onChange={setThresholdHigh}
                hint="e.g. 10000"
              />
              <Field
                label="Silver Tier Minimum"
                value={thresholdMid}
                onChange={setThresholdMid}
                hint="e.g. 5000"
              />
            </>
          )}

          {kind === 'iferror' && (
            <>
              <Field label="Top Number (Numerator)" value={cellA} onChange={setCellA} hint="e.g. A2" />
              <Field
                label="Bottom Number (Denominator)"
                value={cellB}
                onChange={setCellB}
                hint="e.g. B2"
              />
              <Field
                label="Fallback if Error"
                value={labelLow}
                onChange={setLabelLow}
                hint='e.g. 0 or "-"'
              />
            </>
          )}

          {kind === 'textjoin' && (
            <>
              <Field label="Cells Range to Combine" value={range1} onChange={setRange1} hint="e.g. A2:C2" />
              <Field label="Separator" value={delimiter} onChange={setDelimiter} hint='e.g. " - " or ", "' />
            </>
          )}

          {(kind === 'trim-clean' || kind === 'extract-domain') && (
            <Field label="Source Text / Email Cell" value={cellA} onChange={setCellA} hint="e.g. A2" />
          )}

          {kind === 'margin' && (
            <>
              <Field label="Unit Cost Cell" value={cellA} onChange={setCellA} hint="e.g. B2" />
              <Field label="Selling Price Cell" value={cellB} onChange={setCellB} hint="e.g. C2" />
            </>
          )}

          {kind === 'vat-tax' && (
            <>
              <Field label="Amount Cell" value={cellA} onChange={setCellA} hint="e.g. B2" />
              <Field
                label="Tax Rate (Decimal)"
                value={taxRate}
                onChange={setTaxRate}
                hint="0.15 = 15% VAT"
              />
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Calculation Mode</label>
                <select
                  value={taxMode}
                  onChange={(e) => setTaxMode(e.target.value as 'add' | 'extract')}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
                >
                  <option value="add">Add Tax to Base Price</option>
                  <option value="extract">Extract Base Price From Tax-Inclusive Total</option>
                </select>
              </div>
            </>
          )}

          {kind === 'days-between' && (
            <>
              <Field label="Start Date Cell" value={cellA} onChange={setCellA} hint="e.g. A2" />
              <Field label="End Date Cell" value={cellB} onChange={setCellB} hint="e.g. B2" />
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={workdaysOnly}
                    onChange={(e) => setWorkdaysOnly(e.target.checked)}
                    className="rounded accent-indigo-600"
                  />
                  <span>Count working days only (skip weekends)</span>
                </label>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="rounded-2xl bg-slate-900 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Step 3: Copy &amp; Paste Into Excel Formula Bar
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Copied to Clipboard!' : 'Copy Excel Formula'}</span>
          </button>
        </div>

        <code className="block rounded-xl bg-slate-950/80 border border-slate-800 px-4 py-3.5 text-sm sm:text-base font-mono text-emerald-300 break-all">
          {formula}
        </code>

        <div className="text-xs text-slate-300 flex items-start gap-2">
          <HelpCircle className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
          <span>
            <strong className="text-white">Example Result:</strong> {activeConfig.exampleResult}
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
          <BookOpen className="h-4 w-4 text-indigo-600" />
          <span>How to Use This Formula in Excel (3 Quick Steps)</span>
        </div>

        <ol className="list-decimal pl-5 space-y-1.5 text-xs sm:text-sm text-slate-700">
          <li>
            <strong>Click &ldquo;Copy Excel Formula&rdquo;</strong> above, then open your Excel sheet and click the destination cell (for example{' '}
            <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs border border-slate-200">
              {cellC}
            </code>
            ).
          </li>
          <li>
            <strong>Paste into the top Formula Bar</strong> (
            <kbd className="rounded bg-white px-1.5 py-0.5 text-xs border border-slate-200">Ctrl + V</kbd>) and press{' '}
            <kbd className="rounded bg-white px-1.5 py-0.5 text-xs border border-slate-200">Enter</kbd>.{' '}
            {activeConfig.whereToPaste}
          </li>
          <li>
            <strong>Apply to all rows:</strong> Double-click the small green square at the bottom-right corner of the selected cell to auto-fill down your entire table.
          </li>
        </ol>

        <div className="pt-2 border-t border-indigo-100 space-y-1">
          <div className="text-xs font-bold text-indigo-900">Pro Tips for {activeConfig.name}:</div>
          <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
            {activeConfig.tips.map((tip, idx) => (
              <li key={idx}>{tip}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}