import { Link } from "@tanstack/react-router";
import { useLanguage } from "@/lib/language";
import type { SiteSettings } from "@/lib/site-settings";

interface PortalBrandProps {
  settings: SiteSettings;
}

export function PortalBrand({ settings }: PortalBrandProps) {
  const { t } = useLanguage();

  return (
    <Link to="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
      <img
        src={settings.logoUrl || "/rafiq-logo.png"}
        alt={`${t(settings.portalTitle)} — ${t(settings.orgSubtitle)}`}
        className="h-10 w-auto max-w-[145px] shrink-0 object-contain sm:h-12 sm:max-w-[185px]"
      />
      <div className="min-w-0 border-l border-slate-200 pl-2.5 sm:pl-3">
        <p className="truncate text-[10px] font-bold uppercase tracking-[0.12em] text-[#0B4F32] sm:text-xs sm:tracking-[0.16em]">
          {t(settings.orgSubtitle)}
        </p>
        <p className="truncate text-xs font-medium text-slate-600 sm:text-sm">
          {t(settings.portalTagline)}
        </p>
      </div>
    </Link>
  );
}