import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PortalBrand } from "@/components/portal-brand";

export const Route = createFileRoute("/set-password")({
  head: () => ({
    meta: [
      { title: "Set Password — Rafiq | Jamiat Ulama-i-Hind" },
      {
        name: "description",
        content:
          "Set or reset your password for the Rafiq coordinator and member portal.",
      },
    ],
  }),
  component: SetPasswordPage,
});

function SetPasswordPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [sessionReady, setSessionReady] = useState(false);
  const [checkingLink, setCheckingLink] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    setSettings(loadSiteSettings());
    const onUpdate = () => setSettings(loadSiteSettings());
    window.addEventListener("rafeeq-settings-updated", onUpdate);
    return () => window.removeEventListener("rafeeq-settings-updated", onUpdate);
  }, []);

  useEffect(() => {
    let active = true;

    async function initRecoverySession() {
      try {
        const searchParams = new URLSearchParams(window.location.search);
        const code = searchParams.get("code");
        if (code) {
          await supabase.auth.exchangeCodeForSession(code);
        }

        const { data } = await supabase.auth.getSession();
        if (!active) return;

        if (data.session?.user) {
          setSessionReady(true);
        } else {
          setError(
            t(
              "Invalid or expired link. Please request a fresh invite or password reset email.",
            ),
          );
        }
      } catch {
        if (active) {
          setError(
            t(
              "Unable to verify your email link. Please request a new link and try again.",
            ),
          );
        }
      } finally {
        if (active) {
          setCheckingLink(false);
        }
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (
        (event === "PASSWORD_RECOVERY" ||
          event === "SIGNED_IN" ||
          event === "USER_UPDATED") &&
        session?.user
      ) {
        setSessionReady(true);
        setCheckingLink(false);
        setError(null);
      }
    });

    void initRecoverySession();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [t]);

  async function handleSetPassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (password.length < 8) {
      setError(t("Password must be at least 8 characters long."));
      return;
    }
    if (password !== confirmPassword) {
      setError(t("Passwords do not match."));
      return;
    }

    setSubmitting(true);
    try {
      const { data: updated, error: updateError } =
        await supabase.auth.updateUser({ password });

      if (updateError || !updated.user) {
        setError(
          updateError?.message || t("Failed to set password. Please try again."),
        );
        return;
      }

      // Activate invited admin in portal_roles only after they accept the invite and set a password
      if (updated.user.user_metadata?.["portal_role"] === "admin") {
        const { data: sessionData } = await supabase.auth.getSession();
        const accessToken = sessionData.session?.access_token;

        const { data: activateData, error: activateErr } =
          await supabase.functions.invoke("create-admin", {
            body: { action: "activate" },
            ...(accessToken
              ? { headers: { Authorization: `Bearer ${accessToken}` } }
              : {}),
          });

        if (activateErr || activateData?.error) {
          let detailedMessage =
            activateData?.error || activateErr?.message || "";
          if (activateErr && "context" in activateErr && activateErr.context) {
            try {
              const errJson = await (activateErr.context as Response).json();
              if (errJson?.error) {
                detailedMessage = errJson.error;
              }
            } catch {
              // Keep fallback message if response isn't JSON
            }
          }

          setError(
            detailedMessage || t("Failed to activate Admin account."),
          );
          return;
        }
      }

      const role = await getCurrentAuthorizedRole(updated.user.id);
      setSuccessMessage(
        t("Your password has been set successfully. Redirecting..."),
      );

      setTimeout(() => {
        if (role) {
          void navigate({ to: "/dashboard", replace: true });
        } else {
          void navigate({ to: "/login", replace: true });
        }
      }, 1000);
    } catch (err) {
      setError(
        err instanceof Error
          ? t(err.message)
          : t("Failed to set password. Please try again."),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-slate-900 text-sm sm:text-base overflow-x-clip">
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <PortalBrand settings={settings} />
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <Button
              asChild
              variant="outline"
              className="h-10 border-slate-300 bg-white px-4 text-sm font-semibold hover:bg-[#E3F3E5] hover:text-[#115E19] rounded-lg"
            >
              <Link to="/login">
                <ArrowLeft className="mr-1.5 size-4" />
                {t("Back to Login")}
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#197A22]/20 bg-white shadow-sm">
          <div className="border-b border-[#197A22]/30 bg-gradient-to-br from-[#238E2C] via-[#197A22] to-[#115E19] px-6 py-6 text-white">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FFB067]/45 bg-[#0E5215]/75 px-3 py-1 text-xs font-medium text-[#FFD09B]">
              <ShieldCheck className="size-3.5 text-[#F57C1F]" />
              <span>{t("Email Verification & Password Setup")}</span>
            </div>
            <h1
              className="mt-2.5 text-2xl font-bold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {t("Set Your Password")}
            </h1>
            <p className="mt-1 text-sm text-[#F1F8EF]">
              {t(
                "Create a new password of at least 8 characters to activate or recover your portal account.",
              )}
            </p>
          </div>

          {checkingLink ? (
            <div className="p-8 text-center text-sm text-slate-600">
              {t("Verifying your email link...")}
            </div>
          ) : (
            <form
              onSubmit={handleSetPassword}
              className="space-y-4 p-6"
              noValidate
            >
              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-sm font-semibold">
                  {t("New Password")}
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder={t("Minimum 8 characters")}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={!sessionReady || submitting}
                  className="h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="confirmPassword"
                  className="text-sm font-semibold"
                >
                  {t("Confirm Password")}
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder={t("Re-enter new password")}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={!sessionReady || submitting}
                  className="h-10 text-sm"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-destructive/10 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-destructive"
                >
                  {error}
                </p>
              )}

              {successMessage && (
                <p className="flex items-center gap-2 rounded-lg border border-[#197A22]/25 bg-[#D8F0DB]/70 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#14651C]">
                  <CheckCircle2 className="size-4 shrink-0" />
                  {successMessage}
                </p>
              )}

              <Button
                type="submit"
                disabled={!sessionReady || submitting}
                className="h-10 w-full bg-[#197A22] hover:bg-[#115E19] text-white font-semibold text-sm rounded-lg"
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    {t("Saving password...")}
                  </>
                ) : (
                  <>
                    <KeyRound className="mr-2 size-4" />
                    {t("Save Password & Continue")}
                  </>
                )}
              </Button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}