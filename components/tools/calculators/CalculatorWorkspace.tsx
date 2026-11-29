"use client";

import React, { useEffect, useState } from "react";
import { Maximize2, Minimize2, Monitor } from "lucide-react";
import { CALCULATOR_TOOLS, CalculatorToolId, CalculatorToolMeta } from "./types";
import AgeDateCalculator from "./processors/AgeDateCalculator";
import BmiCalorieCalculator from "./processors/BmiCalorieCalculator";
import PercentageDiscountCalculator from "./processors/PercentageDiscountCalculator";
import AverageUnitConverter from "./processors/AverageUnitConverter";
import LoanEmiCalculator from "./processors/LoanEmiCalculator";
import CompoundInterestCalculator from "./processors/CompoundInterestCalculator";
import SalaryHourlyCalculator from "./processors/SalaryHourlyCalculator";

type ScreenMode = "auto" | "compact" | "fullscreen";

export interface CalculatorWorkspaceProps {
  initialTool?: string;
  defaultTool?: string;
}

export default function CalculatorWorkspace({
  initialTool,
  defaultTool,
}: CalculatorWorkspaceProps) {
  const startingTool = initialTool ?? defaultTool;

  const resolveId = (val?: string): CalculatorToolId => {
    const match = CALCULATOR_TOOLS.find(
      (t: CalculatorToolMeta) => t.id === val || t.slug === val
    );
    return match ? match.id : "age-date";
  };

  const [activeId, setActiveId] = useState<CalculatorToolId>(() =>
    resolveId(startingTool)
  );
  const [screenMode, setScreenMode] = useState<ScreenMode>("auto");
  const [deviceLabel, setDeviceLabel] = useState<"mobile" | "laptop" | "desktop">(
    "laptop"
  );
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qTool = params.get("tool") ?? params.get("slug");
    if (qTool) {
      setActiveId(resolveId(qTool));
    } else if (startingTool) {
      setActiveId(resolveId(startingTool));
    }
  }, [startingTool]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const detectDevice = () => {
      const w = window.innerWidth;
      if (w < 768) {
        setDeviceLabel("mobile");
      } else if (w < 1440) {
        setDeviceLabel("laptop");
      } else {
        setDeviceLabel("desktop");
      }
    };
    detectDevice();
    window.addEventListener("resize", detectDevice);
    return () => window.removeEventListener("resize", detectDevice);
  }, []);

  const selectTool = (id: CalculatorToolId) => {
    setActiveId(id);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tool", id);
      window.history.replaceState({}, "", url.toString());
    }
  };

  const currentTool =
    CALCULATOR_TOOLS.find((t: CalculatorToolMeta) => t.id === activeId) ||
    CALCULATOR_TOOLS[0];

  const effectiveMode: "compact" | "fullscreen" =
    screenMode === "auto" ? "fullscreen" : screenMode;

  const outerWrapperClass =
    effectiveMode === "compact"
      ? "w-full min-h-[100dvh] bg-slate-50 px-3 py-3 sm:px-6 sm:py-5"
      : "w-full min-h-[100dvh] bg-slate-100/80 p-1.5 sm:p-3 lg:p-4";

  const frameClass =
    effectiveMode === "compact"
      ? "mx-auto w-full max-w-[1440px] min-h-[calc(100dvh-2.5rem)] rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col md:flex-row"
      : "w-full min-h-[calc(100dvh-1.5rem)] sm:min-h-[calc(100dvh-2rem)] rounded-xl sm:rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col md:flex-row";

  return (
    <div className={outerWrapperClass}>
      <div className={frameClass}>
        <aside className="w-full md:w-64 lg:w-72 xl:w-80 shrink-0 border-b md:border-b-0 md:border-r border-slate-200 bg-slate-50/90 p-3 sm:p-4 flex flex-col justify-between gap-3 sm:gap-5">
          <div className="space-y-2.5 sm:space-y-3">
            <div className="px-1 sm:px-2 pb-2 border-b border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-900">
                  Calculator Studio
                </p>
                <p className="text-[11px] sm:text-xs text-slate-500">
                  Finance &bull; Math &bull; Daily
                </p>
              </div>
              <span className="rounded-lg bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-700">
                {CALCULATOR_TOOLS.length}
              </span>
            </div>

            <nav
              aria-label="Calculator tools"
              className="flex md:flex-col gap-1.5 overflow-x-auto md:overflow-visible pb-1 md:pb-0"
            >
              {CALCULATOR_TOOLS.map((tool: CalculatorToolMeta) => {
                const active = tool.id === activeId;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => selectTool(tool.id)}
                    className={`shrink-0 md:shrink md:w-full text-left rounded-xl px-3.5 py-2.5 transition cursor-pointer ${
                      active
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "bg-white/70 md:bg-transparent text-slate-700 hover:bg-white hover:text-slate-900"
                    }`}
                  >
                    <div className="text-xs sm:text-sm font-bold leading-snug whitespace-nowrap md:whitespace-normal">
                      {tool.shortName}
                    </div>
                    <div
                      className={`text-[11px] mt-0.5 whitespace-nowrap md:whitespace-normal ${
                        active ? "text-indigo-100" : "text-slate-500"
                      }`}
                    >
                      {tool.category}
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="hidden sm:block rounded-xl border border-slate-200 bg-white p-2.5 sm:p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 px-0.5">
              <span>Screen Fit</span>
              <span
                className="text-indigo-600 uppercase"
                suppressHydrationWarning
              >
                {screenMode === "auto"
                  ? mounted
                    ? `Auto (${deviceLabel})`
                    : "Auto"
                  : effectiveMode}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <button
                type="button"
                onClick={() => setScreenMode("auto")}
                className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold cursor-pointer ${
                  screenMode === "auto"
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                <span>Auto</span>
              </button>
              <button
                type="button"
                onClick={() => setScreenMode("compact")}
                className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold cursor-pointer ${
                  screenMode === "compact"
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Minimize2 className="h-3.5 w-3.5" />
                <span>Boxed</span>
              </button>
              <button
                type="button"
                onClick={() => setScreenMode("fullscreen")}
                className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold cursor-pointer ${
                  screenMode === "fullscreen"
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Full</span>
              </button>
            </div>
          </div>
        </aside>

        <main className="flex-1 min-w-0 bg-white flex flex-col">
          <header className="border-b border-slate-200 px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-bold text-indigo-700">
                {currentTool.category}
              </span>
              <span className="text-xs font-medium text-slate-500">
                Instant Calculation
              </span>
            </div>
            <h1 className="mt-1.5 text-xl sm:text-2xl lg:text-3xl font-black text-slate-900">
              {currentTool.name}
            </h1>
            <p className="mt-1 text-xs sm:text-sm lg:text-base text-slate-600">
              {currentTool.description}
            </p>
          </header>

          <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
            {activeId === "age-date" && <AgeDateCalculator />}
            {activeId === "bmi-calorie" && <BmiCalorieCalculator />}
            {activeId === "percentage-discount" && (
              <PercentageDiscountCalculator />
            )}
            {activeId === "average-unit" && <AverageUnitConverter />}
            {activeId === "loan-emi" && <LoanEmiCalculator />}
            {activeId === "compound-interest" && (
              <CompoundInterestCalculator />
            )}
            {activeId === "salary-hourly" && <SalaryHourlyCalculator />}
          </div>
        </main>
      </div>
    </div>
  );
}