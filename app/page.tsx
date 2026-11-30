"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  FileText,
  Home,
  Image as ImageIcon,
  Briefcase,
  Sparkles,
  Monitor,
  Minimize2,
  Maximize2,
} from "lucide-react";
import CalculatorWorkspace from "@/components/tools/calculators/CalculatorWorkspace";
import PDFWorkspace from "@/components/tools/pdf/PDFWorkspace";
import OfficeWorkspace from "@/components/tools/office/OfficeWorkspace";
import ImageWorkspace from "@/components/tools/image/ImageWorkspace";

type SuiteKey = "home" | "calculators" | "pdf" | "office" | "image";
type ScreenFitMode = "auto" | "boxed" | "full";
type ViewportKind = "mobile" | "laptop" | "desktop";

function TooloraLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span className="relative flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-sky-500 shadow-sm ring-1 ring-indigo-500/20">
        <svg
          viewBox="0 0 36 36"
          className="h-5 w-5 sm:h-6 sm:w-6 text-white"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M7 10.5H29M18 10.5V27.5"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="26.5" cy="24.5" r="3.2" fill="#67e8f9" />
          <path
            d="M11.5 18.5H15.5M20.5 18.5H24.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none text-left">
        <span
          className={`${
            compact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"
          } font-black tracking-tight text-slate-900`}
        >
          Tool<span className="text-indigo-600">ora</span>
        </span>
        {!compact && (
          <span className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Studio Suite
          </span>
        )}
      </span>
    </span>
  );
}

const STUDIO_CARDS: {
  id: Exclude<SuiteKey, "home">;
  title: string;
  badge: string;
  description: string;
  popularTools: string[];
  defaultTool: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "calculators",
    title: "Calculator Studio",
    badge: "High Search Demand",
    description:
      "Fast finance, salary/hourly pay, loan/EMI, compound growth, percentage, BMI, and date calculators.",
    popularTools: [
      "Salary / Hourly",
      "Loan & EMI",
      "Percentage & Discount",
      "Age & Date",
    ],
    defaultTool: "age-date",
    icon: Calculator,
  },
  {
    id: "pdf",
    title: "PDF Studio",
    badge: "Browser Document Suite",
    description:
      "Organize, edit, and process PDF files locally in your browser with responsive studio controls.",
    popularTools: ["PDF Editor", "Page Tools", "Fast Export"],
    defaultTool: "",
    icon: FileText,
  },
  {
    id: "office",
    title: "Office Studio",
    badge: "Productivity & Text",
    description:
      "Streamline everyday office tasks, text formatting, and presentation/document workflows.",
    popularTools: ["Slide Pacing", "Text Utilities", "Quick Formatting"],
    defaultTool: "",
    icon: Briefcase,
  },
  {
    id: "image",
    title: "Image Studio",
    badge: "Canvas Processing",
    description:
      "Compress, resize, convert formats, crop aspect ratios, apply filters, and stamp watermarks.",
    popularTools: [
      "Compress & Resize",
      "Format Converter",
      "Crop & Ratio",
      "Filters",
    ],
    defaultTool: "image-compressor",
    icon: ImageIcon,
  },
];

const FEATURED_SHORTCUTS: {
  label: string;
  category: string;
  suite: Exclude<SuiteKey, "home">;
  tool: string;
}[] = [
  {
    label: "Salary & Hourly Calculator",
    category: "Calculators",
    suite: "calculators",
    tool: "salary-hourly",
  },
  {
    label: "Loan & EMI Calculator",
    category: "Calculators",
    suite: "calculators",
    tool: "loan-emi",
  },
  {
    label: "Compound Interest & Growth",
    category: "Calculators",
    suite: "calculators",
    tool: "compound-interest",
  },
  {
    label: "Image Compressor & Resizer",
    category: "Image Studio",
    suite: "image",
    tool: "image-compressor",
  },
  {
    label: "Image Format Converter",
    category: "Image Studio",
    suite: "image",
    tool: "image-converter",
  },
  {
    label: "Age & Date Calculator",
    category: "Calculators",
    suite: "calculators",
    tool: "age-date",
  },
];

export default function TooloraHubPage() {
  const [activeSuite, setActiveSuite] = useState<SuiteKey>("home");
  const [selectedTool, setSelectedTool] = useState<string>("age-date");
  const [fitMode, setFitMode] = useState<ScreenFitMode>("auto");
  const [viewport, setViewport] = useState<ViewportKind>("laptop");
  const [mounted, setMounted] = useState(false);
  const [currentYear, setCurrentYear] = useState<number>(2026);

  useEffect(() => {
    setMounted(true);
    setCurrentYear(new Date().getFullYear());
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const qSuite = params.get("suite") as SuiteKey | null;
    const qTool = params.get("tool");
    if (
      qSuite &&
      (qSuite === "home" || STUDIO_CARDS.some((s) => s.id === qSuite))
    ) {
      setActiveSuite(qSuite);
    }
    if (qTool) {
      setSelectedTool(qTool);
    }

    const updateViewport = () => {
      const w = window.innerWidth;
      if (w < 768) {
        setViewport("mobile");
      } else if (w < 1440) {
        setViewport("laptop");
      } else {
        setViewport("desktop");
      }
    };

    updateViewport();
    window.addEventListener("resize", updateViewport);
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  const syncUrl = (suite: SuiteKey, tool?: string) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (suite === "home") {
      url.searchParams.delete("suite");
      url.searchParams.delete("tool");
    } else {
      url.searchParams.set("suite", suite);
      if (tool) {
        url.searchParams.set("tool", tool);
      } else {
        url.searchParams.delete("tool");
      }
    }
    window.history.replaceState({}, "", url.toString());
  };

  const handleSelectSuite = (suite: SuiteKey) => {
    setActiveSuite(suite);
    if (suite === "home") {
      setSelectedTool("");
      syncUrl("home");
      return;
    }
    const meta = STUDIO_CARDS.find((s) => s.id === suite);
    const nextTool = meta?.defaultTool ?? "";
    setSelectedTool(nextTool);
    syncUrl(suite, nextTool);
  };

  const handleOpenShortcut = (
    suite: Exclude<SuiteKey, "home">,
    tool: string
  ) => {
    setActiveSuite(suite);
    setSelectedTool(tool);
    syncUrl(suite, tool);
  };

  const navItems: { id: SuiteKey; label: string }[] = [
    { id: "home", label: "Home" },
    ...STUDIO_CARDS.map((s) => ({ id: s.id, label: s.title })),
  ];

  const resolvedLayout: "boxed" | "full" =
    fitMode === "auto"
      ? viewport === "desktop"
        ? "full"
        : "boxed"
      : fitMode;

  const containerWidthClass =
    resolvedLayout === "full"
      ? "w-full max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-8"
      : "w-full max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8";

  return (
    <div className="min-h-[100dvh] w-full bg-slate-100/90 flex flex-col overflow-x-clip">
      <header className="sticky top-0 z-20 w-full border-b border-slate-200 bg-white/95 backdrop-blur py-2.5">
        <div
          className={`${containerWidthClass} flex flex-wrap items-center justify-between gap-2.5 sm:gap-4`}
        >
          <button
            type="button"
            onClick={() => handleSelectSuite("home")}
            className="cursor-pointer focus:outline-none"
          >
            <TooloraLogo compact />
          </button>

          <nav
            aria-label="Toolora Navigation"
            className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-0.5 sm:pb-0"
          >
            {navItems.map((item) => {
              const isCurrent = activeSuite === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSuite(item.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-bold transition cursor-pointer ${
                    isCurrent
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {item.id === "home" && <Home className="h-3.5 w-3.5" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="hidden sm:flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => setFitMode("auto")}
              title="Automatic screen fit"
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold cursor-pointer ${
                fitMode === "auto"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              <Monitor className="h-3 w-3" />
              <span suppressHydrationWarning>
                {mounted ? `Auto (${viewport})` : "Auto"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setFitMode("boxed")}
              title="Centered compact container"
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold cursor-pointer ${
                fitMode === "boxed"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              <Minimize2 className="h-3 w-3" />
              <span>Center</span>
            </button>
            <button
              type="button"
              onClick={() => setFitMode("full")}
              title="Wide screen fit"
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold cursor-pointer ${
                fitMode === "full"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              <Maximize2 className="h-3 w-3" />
              <span>Wide</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 w-full flex flex-col">
        {activeSuite === "home" && (
          <main
            className={`flex-1 ${containerWidthClass} py-5 sm:py-8 lg:py-10 space-y-8 sm:space-y-10`}
          >
            <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 lg:p-10 shadow-xs">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-7">
                <div className="max-w-3xl space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <TooloraLogo />
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Created by Shahid Ahmad</span>
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-black tracking-tight text-slate-900 leading-tight">
                    Smart Calculators, PDF, Office &amp; Image Studios in One Place.
                  </h1>

                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    Designed to fit mobile, laptop, and wide screens cleanly—run fast browser-based tools with zero clutter and instant results.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => handleSelectSuite("calculators")}
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-3 text-sm font-bold text-white shadow-xs transition cursor-pointer"
                    >
                      <span>Open Calculator Studio</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectSuite("image")}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-5 py-3 text-sm font-bold text-slate-800 transition cursor-pointer"
                    >
                      <span>Open Image Studio</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:w-88 shrink-0">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-2xl font-black text-slate-900">4</p>
                    <p className="text-xs font-bold text-slate-600 mt-1">
                      Unified Studios
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-2xl font-black text-indigo-600">Auto</p>
                    <p className="text-xs font-bold text-slate-600 mt-1">
                      Mobile &amp; Laptop Fit
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-2xl font-black text-slate-900">Fast</p>
                    <p className="text-xs font-bold text-slate-600 mt-1">
                      Browser Processing
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700">
                      Creator
                    </p>
                    <p className="text-sm font-black text-slate-900 mt-1">
                      Shahid Ahmad
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  Choose a Studio
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Switch between workspaces anytime from the top bar or cards below.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {STUDIO_CARDS.map((studio) => {
                  const Icon = studio.icon;
                  return (
                    <div
                      key={studio.id}
                      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-5 hover:border-indigo-300 transition"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                            <Icon className="h-5 w-5" />
                          </div>
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-700">
                            {studio.badge}
                          </span>
                        </div>

                        <h3 className="text-lg sm:text-xl font-black text-slate-900">
                          {studio.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {studio.description}
                        </p>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {studio.popularTools.map((toolName) => (
                            <span
                              key={toolName}
                              className="rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                            >
                              {toolName}
                            </span>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectSuite(studio.id)}
                        className="inline-flex items-center justify-between w-full rounded-xl bg-slate-900 hover:bg-indigo-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white transition cursor-pointer"
                      >
                        <span>Launch {studio.title}</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="space-y-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  Popular Quick Tools
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Open high-demand tools directly in one click.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {FEATURED_SHORTCUTS.map((item) => (
                  <button
                    key={`${item.suite}-${item.tool}`}
                    type="button"
                    onClick={() => handleOpenShortcut(item.suite, item.tool)}
                    className="text-left rounded-2xl border border-slate-200 bg-white hover:border-indigo-400 p-4 sm:p-5 shadow-xs transition cursor-pointer group"
                  >
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                      {item.category}
                    </span>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-indigo-600 transition">
                        {item.label}
                      </h3>
                      <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-indigo-600 shrink-0 transition" />
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </main>
        )}

        {activeSuite === "calculators" && (
          <div className="w-full flex-1">
            <CalculatorWorkspace initialTool={selectedTool || "age-date"} />
          </div>
        )}
        {activeSuite === "pdf" && (
          <div className="w-full flex-1">
            <PDFWorkspace />
          </div>
        )}
        {activeSuite === "office" && (
          <div className="w-full flex-1">
            <OfficeWorkspace />
          </div>
        )}
        {activeSuite === "image" && (
          <div className="w-full flex-1">
            <ImageWorkspace
              defaultTool={
                (selectedTool || "image-compressor") as import("@/components/tools/image/types").ImageToolId
              }
            />
          </div>
        )}
      </div>

      <footer className="w-full border-t border-slate-200 bg-white py-4">
        <div
          className={`${containerWidthClass} flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 text-center sm:text-left`}
        >
          <p>
            &copy;{" "}
            <span suppressHydrationWarning>{currentYear}</span>{" "}
            <strong className="text-slate-800">Toolora</strong>. Built by{" "}
            <strong className="text-slate-800">Shahid Ahmad</strong>.
          </p>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-center gap-4 font-medium text-slate-600"
          >
            <Link href="/about" className="hover:text-indigo-600 hover:underline">
              About
            </Link>
            <Link href="/contact" className="hover:text-indigo-600 hover:underline">
              Contact
            </Link>
            <Link href="/privacy" className="hover:text-indigo-600 hover:underline">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-indigo-600 hover:underline">
              Terms of Service
            </Link>
          </nav>

          <p>
            All-in-One Browser Tools &bull; Calculators, PDF, Office &amp; Image
          </p>
        </div>
      </footer>
    </div>
  );
}