"use client";

import React, { useEffect, useState } from "react";
import { Maximize2, Minimize2, Monitor } from "lucide-react";
import { toolRegistry } from "@/lib/toolRegistry";

type Tool = {
  name: string;
  slug: string;
  description: string;
};

type ScreenMode = "auto" | "compact" | "fullscreen";

export default function SuiteLayout({
  title,
  tools,
}: {
  title: string;
  tools: Tool[];
}) {
  const [active, setActive] = useState<Tool>(tools[0]);
  const [screenMode, setScreenMode] = useState<ScreenMode>("auto");
  const [deviceLabel, setDeviceLabel] = useState<"mobile" | "laptop" | "desktop">(
    "laptop"
  );
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!tools || tools.length === 0) return;
    setActive((prev) => {
      const stillExists = tools.find((t) => t.slug === prev?.slug);
      return stillExists ?? tools[0];
    });
  }, [tools]);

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

  if (!tools || tools.length === 0) {
    return null;
  }

  const ToolComponent = toolRegistry[active.slug];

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

  const mainContainerClass =
    effectiveMode === "compact"
      ? "max-w-6xl mx-auto w-full space-y-8"
      : "w-full space-y-8";

  return (
    <div className={outerWrapperClass}>
      <div className={frameClass}>
        <aside className="w-full md:w-64 lg:w-72 xl:w-80 shrink-0 border-b md:border-b-0 md:border-r border-slate-200 bg-slate-50/90 p-3 sm:p-4 flex flex-col justify-between gap-4">
          <div className="space-y-2.5 sm:space-y-3">
            <div className="px-1 sm:px-2 pb-2.5 border-b border-slate-200 flex items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-black text-slate-900 leading-tight">
                {title}
              </h2>
              <span className="rounded-lg bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-700 shrink-0">
                {tools.length}
              </span>
            </div>

            <nav
              aria-label="Suite tools"
              className="flex md:flex-col gap-1.5 overflow-x-auto md:overflow-visible pb-1 md:pb-0"
            >
              {tools.map((tool) => {
                const isSelected = active.slug === tool.slug;
                return (
                  <button
                    key={tool.slug}
                    type="button"
                    onClick={() => setActive(tool)}
                    className={`shrink-0 md:shrink md:w-full text-left rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer whitespace-nowrap md:whitespace-normal ${
                      isSelected
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "bg-white/70 md:bg-transparent text-slate-700 hover:bg-white hover:text-slate-900"
                    }`}
                  >
                    {tool.name}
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

        <main className="flex-1 min-w-0 bg-white p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <div className={mainContainerClass}>
            <header className="border-b border-slate-200 pb-5">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900">
                {active.name}
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                {active.description}
              </p>
            </header>

            <div>
              {ToolComponent ? (
                <ToolComponent />
              ) : (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 sm:p-10 text-center">
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                    🚀 Coming Soon
                  </h2>
                  <p className="mt-2 text-sm text-slate-500">
                    This tool is currently being built.
                  </p>
                </div>
              )}
            </div>

            <section className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-5 sm:p-7">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                Frequently Asked Questions
              </h2>
              <div className="mt-4 space-y-4">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">
                    Is this tool free?
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    Yes, Toolora tools are free to use.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">
                    Does Toolora save my data?
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    Most tools work directly in your browser.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                More Tools
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                {tools
                  .filter((t) => t.slug !== active.slug)
                  .slice(0, 3)
                  .map((tool) => (
                    <button
                      key={tool.slug}
                      type="button"
                      onClick={() => setActive(tool)}
                      className="text-left bg-white border border-slate-200 hover:border-indigo-300 p-4 sm:p-5 rounded-2xl shadow-xs transition cursor-pointer"
                    >
                      <h3 className="text-sm font-bold text-slate-900">
                        {tool.name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1.5">
                        {tool.description}
                      </p>
                    </button>
                  ))}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}