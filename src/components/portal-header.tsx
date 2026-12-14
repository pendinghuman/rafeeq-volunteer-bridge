import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Menu, X } from "lucide-react";

import { useLanguage } from "@/lib/language";
import type { SiteSettings } from "@/lib/site-settings";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Button } from "@/components/ui/button";
import { PortalBrand } from "@/components/portal-brand";

export interface PortalHeaderNavItem {
  key: string;
  label: string;
  badge?: string | number | undefined;
  icon?: ReactNode | undefined;
  active?: boolean | undefined;
  onClick: () => void;
}

interface PortalHeaderProps {
  settings: SiteSettings;
  navItems?: PortalHeaderNavItem[];
  desktopCenterNav?: ReactNode;
  primaryAction?:
    | {
        type: "link";
        to: "/" | "/register" | "/login" | "/dashboard" | "/set-password";
        label: string;
        mobileLabel?: string;
        direction?: "forward" | "back";
      }
    | {
        type: "button";
        label: string;
        variant?: "default" | "destructive" | "outline";
        icon?: ReactNode;
        onClick: () => void;
      };
}

export function PortalHeader({
  settings,
  navItems = [],
  desktopCenterNav,
  primaryAction,
}: PortalHeaderProps) {
  const { t } = useLanguage();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur shadow-xs">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3 lg:px-8">
          {/* Left Side: Mobile Drawer Trigger + Full Visible Brand Icon & Text */}
          <div className="flex min-w-0 items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={t("Open navigation menu")}
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden h-9 w-9 shrink-0 rounded-lg border-slate-300 bg-white text-slate-800 hover:bg-[#E3F3E5] hover:text-[#115E19]"
            >
              <Menu className="size-4" />
            </Button>
            <div className="min-w-0 [&_img]:shrink-0 [&_span]:whitespace-normal [&_p]:whitespace-normal">
              <PortalBrand settings={settings} />
            </div>
          </div>

          {/* Optional Desktop Center Navigation */}
          {desktopCenterNav && (
            <div className="hidden xl:flex items-center">{desktopCenterNav}</div>
          )}

          {/* Desktop Right Controls */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <LanguageSwitcher />
            {primaryAction &&
              (primaryAction.type === "link" ? (
                <Button
                  asChild
                  className="h-10 shrink-0 rounded-lg bg-[#197A22] px-4 text-sm font-semibold text-white hover:bg-[#13691B]"
                >
                  <Link to={primaryAction.to}>
                    {primaryAction.direction === "back" && (
                      <ArrowLeft className="mr-1.5 size-4 shrink-0" />
                    )}
                    <span>{t(primaryAction.label)}</span>
                    {primaryAction.direction !== "back" && (
                      <ArrowRight className="ml-1.5 size-4 shrink-0" />
                    )}
                  </Link>
                </Button>
              ) : (
                <Button
                  type="button"
                  variant={primaryAction.variant ?? "default"}
                  onClick={primaryAction.onClick}
                  className="h-10 shrink-0 rounded-lg px-4 text-sm font-semibold"
                >
                  {primaryAction.icon}
                  {t(primaryAction.label)}
                </Button>
              ))}
          </div>
        </div>
      </header>

      {/* Left Slide-Out Side Drawer for Mobile & Tablet */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label={t("Close navigation menu")}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
          />

          <aside className="relative z-10 flex h-full w-[82vw] max-w-xs flex-col justify-between overflow-y-auto border-r border-slate-200 bg-white shadow-2xl">
            <div className="space-y-4 p-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#14651C]">
                  {t("Menu")}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={t("Close navigation menu")}
                  onClick={() => setDrawerOpen(false)}
                  className="h-8 w-8 rounded-lg text-slate-600 hover:bg-slate-100"
                >
                  <X className="size-4" />
                </Button>
              </div>

              {navItems.length > 0 && (
                <nav
                  aria-label={t("Drawer navigation")}
                  className="flex flex-col gap-1"
                >
                  {navItems.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        item.onClick();
                        setDrawerOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
                        item.active
                          ? "bg-[#197A22] text-white shadow-xs"
                          : "text-slate-700 hover:bg-[#E3F3E5] hover:text-[#115E19]"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        {item.icon}
                        <span className="truncate">{t(item.label)}</span>
                      </span>
                      {item.badge !== undefined && (
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${
                            item.active
                              ? "bg-white/20 text-white"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </nav>
              )}

              <div className="flex items-center justify-between gap-2 border-t border-slate-200 pt-3.5">
                <span className="text-xs font-semibold text-slate-600">
                  {t("Language")}
                </span>
                <LanguageSwitcher />
              </div>
            </div>

            {primaryAction && (
              <div className="border-t border-slate-200 bg-slate-50 p-4">
                {primaryAction.type === "link" ? (
                  <Button
                    asChild
                    onClick={() => setDrawerOpen(false)}
                    className="h-10 w-full justify-center rounded-lg bg-[#197A22] px-4 text-sm font-semibold text-white hover:bg-[#13691B]"
                  >
                    <Link to={primaryAction.to}>
                      {primaryAction.direction === "back" && (
                        <ArrowLeft className="mr-1.5 size-4 shrink-0" />
                      )}
                      <span>
                        {t(primaryAction.mobileLabel ?? primaryAction.label)}
                      </span>
                      {primaryAction.direction !== "back" && (
                        <ArrowRight className="ml-1.5 size-4 shrink-0" />
                      )}
                    </Link>
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant={primaryAction.variant ?? "default"}
                    onClick={() => {
                      setDrawerOpen(false);
                      primaryAction.onClick();
                    }}
                    className="h-10 w-full justify-center rounded-lg px-4 text-sm font-semibold"
                  >
                    {primaryAction.icon}
                    {t(primaryAction.label)}
                  </Button>
                )}
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}