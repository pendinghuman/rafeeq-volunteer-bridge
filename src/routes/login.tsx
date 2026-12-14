import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle2,
  Globe,
  Loader2,
  LockKeyhole,
  Mail,
  MapPin,
  ShieldCheck,
} from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { getCurrentAuthorizedRole } from "@/lib/portal-auth";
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
import { PortalBrand } from "@/components/portal-brand";

export const Route = createFileRoute("/login")({
  head: () => ({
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

  const [forgotMode, setForgotMode] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [resetNotice, setResetNotice] = useState<string | null>(null);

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
      if (!active || !data.user) return;

      const role = await getCurrentAuthorizedRole(data.user.id);
      if (!active) return;

      if (role) {
        void navigate({ to: "/dashboard", replace: true });
      } else {
        await supabase.auth.signOut();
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
    setResetNotice(null);

    if (!email.trim() || !password) {
      setError(t("Please enter both your email address and password."));
      return;
    }

    setSubmitting(true);
    try {
      const { data: signInData, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (signInError || !signInData.user) {
        setError(
          t(
            signInError?.message ||
              "Unable to sign in. Please check your credentials.",
          ),
        );
        return;
      }

      const role = await getCurrentAuthorizedRole(signInData.user.id);
      if (!role) {
        await supabase.auth.signOut();
        setError(
          t(
            "This account is not authorized for dashboard access. Contact the Super Admin.",
          ),
        );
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

  async function handleForgotPassword() {
    setError(null);
    setResetNotice(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError(
        t("Enter your registered email address first to receive a reset link."),
      );
      return;
    }

    setSendingReset(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        trimmedEmail,
        {
          redirectTo: `${window.location.origin}/set-password`,
        },
      );

      if (resetError) {
        setError(resetError.message);
        return;
      }

      setResetNotice(
        `${t("A password reset link has been sent to ")}${trimmedEmail}. ${t("Open your inbox and click the link to create a new password.")}`,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? t(err.message)
          : t("Unable to send password reset email."),
      );
    } finally {
      setSendingReset(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-slate-900 text-sm sm:text-base overflow-x-clip">
      {/* Top Institutional Bar */}
      <div className="bg-[#0E5215] text-[#F1F8EF] text-xs sm:text-sm border-b border-[#197A22]/60">
        <InstitutionalUtilityMarquee
          address={settings.address}
          website={settings.officialWebsite}
          websiteLabel={settings.officialWebsiteLabel}
        />
        <div className="mx-auto hidden w-full max-w-7xl flex-col gap-1 px-4 py-2 sm:flex sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5 shrink-0 text-[#F57C1F]" />
              <span className="line-clamp-1">{settings.address}</span>
            </span>
            <a
              href={settings.officialWebsite}
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Globe className="size-3.5 shrink-0 text-[#F57C1F]" />
              {settings.officialWebsiteLabel}
            </a>
          </div>
          <span className="font-semibold text-[#FFB067] shrink-0">
            {t("Authorized Member Access")}
          </span>
        </div>
      </div>

      {/* Main Sticky Institutional Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:gap-3 sm:px-6 sm:py-3 lg:px-8">
          <PortalBrand settings={settings} />

          <div className="flex shrink-0 items-center gap-3">
            <LanguageSwitcher />
            <Button
              asChild
              variant="outline"
              className="h-12 sm:h-10 shrink-0 border-slate-300 bg-white px-3 sm:px-4 text-sm font-semibold hover:bg-[#E3F3E5] hover:text-[#115E19] hover:border-[#197A22]/40 rounded-lg"
            >
              <Link to="/">
                <ArrowLeft className="mr-1.5 size-4" />
                {t("Back to Home")}
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Login & Password Recovery Card */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#197A22]/20 bg-white shadow-sm">
          <div className="border-b border-[#197A22]/30 bg-gradient-to-br from-[#238E2C] via-[#197A22] to-[#115E19] px-6 py-6 text-white">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FFB067]/45 bg-[#0E5215]/75 px-3 py-1 text-xs font-medium text-[#FFD09B]">
              <ShieldCheck className="size-3.5 text-[#F57C1F]" />
              <span>{t("Coordinator & Member Portal")}</span>
            </div>
            <h1
              className="mt-2.5 text-2xl font-bold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {forgotMode ? t("Reset Password") : t("Sign in to Dashboard")}
            </h1>
            <p className="mt-1 text-sm text-[#F1F8EF]">
              {forgotMode
                ? t(
                    "Enter your registered email address to receive a verification link to set a new password.",
                  )
                : t(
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

            {!forgotMode && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-sm font-semibold">
                    {t("Password")}
                  </Label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(true);
                      setError(null);
                      setResetNotice(null);
                    }}
                    className="text-xs font-semibold text-[#197A22] hover:underline"
                  >
                    {t("Forgot password?")}
                  </button>
                </div>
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
            )}

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-destructive/10 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-destructive"
              >
                {t(error)}
              </p>
            )}

            {resetNotice && (
              <p className="flex items-start gap-2 rounded-lg border border-[#197A22]/25 bg-[#D8F0DB]/70 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#14651C]">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                <span>{resetNotice}</span>
              </p>
            )}

            {forgotMode ? (
              <div className="space-y-2.5">
                <Button
                  type="button"
                  disabled={sendingReset}
                  onClick={() => void handleForgotPassword()}
                  className="h-10 w-full bg-[#F57C1F] hover:bg-[#E06B12] text-white font-semibold text-sm rounded-lg"
                >
                  {sendingReset ? (
                    <>
                      <Loader2 className="mr-2 size-4 animate-spin" />
                      {t("Sending reset link...")}
                    </>
                  ) : (
                    <>
                      <Mail className="mr-2 size-4" />
                      {t("Send Password Reset Link")}
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setForgotMode(false);
                    setError(null);
                    setResetNotice(null);
                  }}
                  className="h-10 w-full border-slate-300 text-sm font-semibold rounded-lg"
                >
                  {t("Back to Sign In")}
                </Button>
              </div>
            ) : (
              <Button
                type="submit"
                disabled={submitting}
                className="h-10 w-full bg-[#197A22] hover:bg-[#115E19] text-white font-semibold text-sm rounded-lg"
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
            )}
          </form>
        </div>
      </main>

      {/* Institutional Footer */}
      <footer className="mt-auto bg-[#0E5215] text-[#F1F8EF] border-t border-[#197A22]">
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
                className="text-[#FFB067] hover:underline"
              >
                {settings.contactPhone}
              </a>
            )}
            {settings.contactEmail && (
              <a
                href={`mailto:${settings.contactEmail}`}
                className="text-[#FFB067] hover:underline"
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