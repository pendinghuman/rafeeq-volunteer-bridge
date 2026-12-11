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
        lang="en"
        onClick={() => setLanguage("en")}
        className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
          lang === "en"
            ? "bg-[#197A22] text-white"
            : "text-slate-700 hover:text-slate-900"
        }`}
      >
        English
      </button>
      <span className="text-slate-300">|</span>
      <button
        type="button"
        lang="ur"
        onClick={() => setLanguage("ur")}
        className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
          lang === "ur"
            ? "bg-[#197A22] text-white"
            : "text-slate-700 hover:text-slate-900"
        }`}
      >
        اردو
      </button>
    </div>
  );
}
