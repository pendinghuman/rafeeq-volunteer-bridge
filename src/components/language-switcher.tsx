import { useLanguage } from "@/lib/language";

export function LanguageSwitcher() {
  const { lang, setLanguage } = useLanguage();

  return (
    <div
      role="group"
      aria-label={lang === "ur" ? "زبان منتخب کریں" : "Select language"}
      className="inline-flex shrink-0 items-center rounded-lg border border-slate-300 bg-white p-1 text-sm sm:text-xs font-semibold shadow-sm"
    >
      <button
        type="button"
        aria-pressed={lang === "en"}
        onClick={() => setLanguage("en")}
        className={`min-h-11 rounded-md px-3 py-2 transition-colors sm:min-h-0 sm:px-2.5 sm:py-1.5 ${
          lang === "en" ? "bg-[#0B4F32] text-white" : "text-slate-700 hover:bg-slate-100"
        }`}
      >
        English
      </button>
      <span aria-hidden="true" className="px-0.5 text-slate-400">
        |
      </span>
      <button
        type="button"
        lang="ur"
        aria-pressed={lang === "ur"}
        onClick={() => setLanguage("ur")}
        className={`min-h-11 rounded-md px-3 py-2 transition-colors sm:min-h-0 sm:px-2.5 sm:py-1.5 ${
          lang === "ur" ? "bg-[#0B4F32] text-white" : "text-slate-700 hover:bg-slate-100"
        }`}
      >
        اردو
      </button>
    </div>
  );
}
