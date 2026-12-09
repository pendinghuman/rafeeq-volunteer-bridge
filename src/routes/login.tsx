import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Globe,
  Loader2,
  LockKeyhole,
  MapPin,
  ShieldCheck,
} from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import {
  DEFAULT_SITE_SETTINGS,
  loadSiteSettings,
  type SiteSettings,
} from "@/lib/site-settings";
import { useLanguage } from "@/lib/language";
import { LanguageSwitcher } from "@/components/language-switcher";
import { InstitutionalUtilityMarquee } from "@/components/institutional-utility-marquee";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [{ title: "Member Login – Rafiq (Jamiat Ulama-i-Hind)" }],
    meta: [
      { title: "Member Login — Rafeeq | Jamiat Ulama-i-Hind" },
      {
        name: "description",
        content:
          "Sign in to the Rafeeq coordinator and member portal to access volunteer records and manage portal settings.",
      },
      {
        property: "og:title",
        content: "Member Login — Rafeeq | Jamiat Ulama-i-Hind",
      },
      {
        property: "og:description",
        content:
          "Sign in to the Rafeeq coordinator and member portal to access volunteer records and manage portal settings.",
      },
      { property: "og:url", content: "https://rafiq.org.in/login" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://rafiq.org.in/login" }],
  }),
  component: MemberLoginPage,
});

function MemberLoginPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setSettings(loadSiteSettings());
    const onUpdate = () => setSettings(loadSiteSettings());
    window.addEventListener("rafeeq-settings-updated", onUpdate);
    return () => window.removeEventListener("rafeeq-settings-updated", onUpdate);
  }, []);

  useEffect(() => {
    let active = true;
    async function checkSession() {
      const { data } = await supabase.auth.getUser();
      if (active && data.user) {
        void navigate({ to: "/dashboard", replace: true });
      }
    }
    void checkSession();
    return () => {
      active = false;
    };
  }, [navigate]);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError(
        t("Please enter both your email address and password."),
      );
      return;
    }

    setSubmitting(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(t(signInError.message));
        return;
      }

      void navigate({ to: "/dashboard", replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? t(err.message)
          : t("Unable to sign in. Please check your credentials."),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9F7] text-slate-900 text-sm sm:text-base overflow-x-clip">
      {/* Top Institutional Bar */}
      <div className="bg-[#073822] text-emerald-100 text-xs sm:text-sm border-b border-emerald-900/60">
        <InstitutionalUtilityMarquee
          address={settings.address}
          website={settings.officialWebsite}
          websiteLabel={settings.officialWebsiteLabel}
        />
        <div className="mx-auto hidden w-full max-w-7xl flex-col gap-1 px-4 py-2 sm:flex sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5 shrink-0 text-[#D4AF37]" />
              <span className="line-clamp-1">{settings.address}</span>
            </span>
            <a
              href={settings.officialWebsite}
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Globe className="size-3.5 shrink-0 text-[#D4AF37]" />
              {settings.officialWebsiteLabel}
            </a>
          </div>
          <span className="font-semibold text-[#E6C65C] shrink-0">
            {t("Authorized Member Access")}
          </span>
        </div>
      </div>

      {/* Main Sticky Institutional Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:gap-3 sm:px-6 sm:py-3 lg:px-8">
          <Link to="/" className="flex items-center gap-3 min-w-0">
            <div className="flex size-11 sm:size-11 shrink-0 items-center justify-center rounded-xl bg-[#0B4F32] p-1.5 shadow-xs">
              <img
                src={settings.logoUrl || "/favicon.png"}
                alt={t(settings.orgSubtitle)}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="text-base sm:text-xs font-bold uppercase tracking-[0.16em] text-[#0B4F32] whitespace-nowrap truncate">
                {t(settings.orgSubtitle)}
              </p>
              <p
                className="text-lg sm:text-xl font-bold leading-tight text-slate-900 truncate"
                style={{ fontFamily: "var(--font-display)" }}
              >
                <span className="whitespace-nowrap">
                  {t(settings.portalTitle)}
                </span>{" "}
                <span className="font-normal text-slate-500 text-base sm:text-lg whitespace-nowrap">
                  | {t(settings.portalTagline)}
                </span>
              </p>
            </div>
          </Link>

          <div className="flex shrink-0 items-center gap-3">
            <LanguageSwitcher />
            <Button
              asChild
              variant="outline"
              className="h-12 sm:h-10 shrink-0 border-slate-300 bg-white px-3 sm:px-4 text-sm font-semibold rounded-lg"
            >
              <Link to="/">
                <ArrowLeft className="mr-1.5 size-4" />
                {t("Back to Home")}
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Login Card */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 bg-[#0B4F32] px-6 py-6 text-white">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#073822]/80 px-3 py-1 text-xs font-medium text-[#F0D678]">
              <ShieldCheck className="size-3.5 text-[#D4AF37]" />
              <span>{t("Coordinator & Member Portal")}</span>
            </div>
            <h1
              className="mt-2.5 text-2xl font-bold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {t("Sign in to Dashboard")}
            </h1>
            <p className="mt-1 text-sm text-emerald-100/90">
              {t(
                "Enter your authorized credentials to view volunteer registrations and manage portal settings.",
              )}
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4 p-6" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-semibold">
                {t("Email Address")}
              </Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder={t("Email Address")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-sm font-semibold">
                {t("Password")}
              </Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder={t("Enter your password")}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-10 text-sm"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-destructive/10 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-destructive"
              >
                {t(error)}
              </p>
            )}

            <Button
              type="submit"
              disabled={submitting}
              className="h-10 w-full bg-[#0B4F32] hover:bg-[#083D26] text-white font-semibold text-sm rounded-lg"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  {t("Signing in...")}
                </>
              ) : (
                <>
                  <LockKeyhole className="mr-2 size-4" />
                  {t("Sign In to Member Dashboard")}
                </>
              )}
            </Button>
          </form>
        </div>
      </main>

      {/* Institutional Footer */}
      <footer className="mt-auto bg-[#073822] text-emerald-100/90 border-t border-emerald-900">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-5 text-xs sm:text-sm sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4 sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} {t(settings.orgSubtitle)} —{" "}
            {t(settings.portalTitle)}
            {t(" All rights reserved.")}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>{settings.address}</span>
            {settings.contactPhone && (
              <a
                href={`tel:${settings.contactPhone.replace(/\s+/g, "")}`}
                className="text-[#E6C65C] hover:underline"
              >
                {settings.contactPhone}
              </a>
            )}
            {settings.contactEmail && (
              <a
                href={`mailto:${settings.contactEmail}`}
                className="text-[#E6C65C] hover:underline"
              >
                {settings.contactEmail}
              </a>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}