"use client";

import { useActivityLanguage } from "./ActivityLanguageProvider";

export function ActivityLanguageToggle() {
  const { language, setLanguage } = useActivityLanguage();

  return (
    <div className="flex items-center rounded-full border border-zinc-200 bg-white p-1 shadow-sm">
      <button
        type="button"
        onClick={() => setLanguage("zh")}
        className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
          language === "zh"
            ? "bg-zinc-900 text-white"
            : "text-zinc-600 hover:text-zinc-950"
        }`}
        aria-pressed={language === "zh"}
      >
        中文
      </button>
      <button
        type="button"
        onClick={() => setLanguage("en")}
        className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
          language === "en"
            ? "bg-zinc-900 text-white"
            : "text-zinc-600 hover:text-zinc-950"
        }`}
        aria-pressed={language === "en"}
      >
        English
      </button>
    </div>
  );
}
