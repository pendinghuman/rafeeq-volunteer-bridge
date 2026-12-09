import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle2,
  Globe,
  Loader2,
  MapPin,
} from "lucide-react";

import { registerRafeeq } from "@/lib/rafeeq.functions";
import {
  PROFESSIONS,
  QUALIFICATIONS,
  rafeeqSchema,
} from "@/lib/rafeeq.schema";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      {
        title: "Volunteer Registration — Rafiq | Jamiat Ulama-i-Hind",
      },
      {
        name: "description",
        content:
          "Complete the Rafeeq volunteer registration form to connect with your local Jamiat Ulama-i-Hind unit for community service and relief.",
      },
      {
        property: "og:title",
        content: "Volunteer Registration — Rafeeq | Jamiat Ulama-i-Hind",
      },
      {
        property: "og:description",
        content:
          "Complete the Rafeeq volunteer registration form to connect with your local Jamiat Ulama-i-Hind unit for community service and relief.",
      },
      { property: "og:url", content: "https://rafiq.org.in/register" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://rafiq.org.in/register" }],
  }),
  component: RafeeqRegisterPage,
});

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
] as const;

interface RafeeqFormDraft {
  fullName: string;
  email: string;
  dob: string;
  callingPhone: string;
  whatsappPhone: string;
  state: string;
  city: string;
  pincode: string;
  areaName: string;
  streetName: string;
  nearestMosque: string;
  isExistingJuhMember: "Yes" | "No";
  profession: string;
  qualification: string;
  willingToContributeTime: "Yes" | "No";
  willingToContributeFinancially: "Yes" | "No";
}

interface RafeeqFieldErrors {
  fullName?: string;
  email?: string;
  dob?: string;
  callingPhone?: string;
  whatsappPhone?: string;
  state?: string;
  city?: string;
  pincode?: string;
  areaName?: string;
  streetName?: string;
  nearestMosque?: string;
  isExistingJuhMember?: string;
  profession?: string;
  qualification?: string;
  willingToContributeTime?: string;
  willingToContributeFinancially?: string;
}

const INITIAL_FORM: RafeeqFormDraft = {
  fullName: "",
  email: "",
  dob: "",
  callingPhone: "",
  whatsappPhone: "",
  state: "",
  city: "",
  pincode: "",
  areaName: "",
  streetName: "",
  nearestMosque: "",
  isExistingJuhMember: "No",
  profession: "",
  qualification: "",
  willingToContributeTime: "Yes",
  willingToContributeFinancially: "No",
};

function RafeeqRegisterPage() {
  const { t } = useLanguage();
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [form, setForm] = useState<RafeeqFormDraft>(INITIAL_FORM);
  const [sameAsCalling, setSameAsCalling] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<RafeeqFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    setSettings(loadSiteSettings());
    const onUpdate = () => setSettings(loadSiteSettings());
    window.addEventListener("rafeeq-settings-updated", onUpdate);
    return () => window.removeEventListener("rafeeq-settings-updated", onUpdate);
  }, []);

  function updateField<K extends keyof RafeeqFormDraft>(
    key: K,
    value: RafeeqFormDraft[K],
  ) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "callingPhone" && sameAsCalling) {
        next.whatsappPhone = String(value);
      }
      return next;
    });
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  }

  function handleSameAsCallingToggle(checked: boolean) {
    setSameAsCalling(checked);
    if (checked) {
      updateField("whatsappPhone", form.callingPhone);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError(null);
    setFieldErrors({});

    const parsed = rafeeqSchema.safeParse(form);
    if (!parsed.success) {
      const errs: RafeeqFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const pathKey = issue.path[0] as keyof RafeeqFieldErrors | undefined;
        if (pathKey && !errs[pathKey]) {
          errs[pathKey] = t(issue.message);
        }
      }
      setFieldErrors(errs);
      return;
    }

    setSubmitting(true);
    try {
      const res = await registerRafeeq({ data: parsed.data });
      setSubmittedId(res.id);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? t(err.message)
          : t("Unable to submit your registration. Please try again."),
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleResetForAnother() {
    setForm(INITIAL_FORM);
    setSameAsCalling(false);
    setFieldErrors({});
    setSubmitError(null);
    setSubmittedId(null);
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
          <span className="text-emerald-200/90">
            {t("Volunteer Enrollment • Jamiat Ulama-i-Hind")}
          </span>
        </div>
      </div>

      {/* Main Sticky Institutional Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:gap-3 sm:px-6 sm:py-3 lg:px-8">
          <Link to="/" className="flex items-center gap-3 min-w-0">
            {settings.logoUrl ? (
              <div className="flex size-11 sm:size-11 shrink-0 items-center justify-center rounded-xl bg-[#0B4F32] p-1.5 shadow-xs">
                <img
                  src={settings.logoUrl || "/favicon.png"}
                  alt={t(settings.orgSubtitle)}
                  className="h-full w-full object-contain"
                />
              </div>
            ) : (
              <div className="flex size-11 sm:size-11 shrink-0 items-center justify-center rounded-xl bg-[#0B4F32] text-[#E6C65C] font-bold text-base shadow-xs">
                JUH
              </div>
            )}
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

      {/* Registration Form Section */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 bg-[#0B4F32] px-5 py-6 sm:px-8 sm:py-7 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E6C65C]">
              {t("Volunteer Enrollment")}
            </p>
            <h1
              className="mt-1 text-2xl sm:text-3xl font-bold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {t("Rafiq Volunteer Registration Form")}
            </h1>
            <p className="mt-1 text-sm sm:text-base text-emerald-100/90">
              {t(
                "Please fill in all 15 details accurately so our local unit can connect with you.",
              )}
            </p>
          </div>

          <div className="p-5 sm:p-8">
            {submittedId ? (
              <div className="space-y-4 py-8 text-center">
                <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-[#0B4F32]">
                  <CheckCircle2 className="size-8" />
                </div>
                <h2
                  className="text-2xl font-bold text-slate-900"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {t("JazakAllah Khair! Registration Received")}
                </h2>
                <p className="mx-auto max-w-xl text-sm sm:text-base text-slate-600">
                  {t("Thank you, ")}
                  <strong>{form.fullName}</strong>
                  {t(". Your details have been registered with the ")}
                  {t(settings.orgSubtitle)} {t("Rafiq Volunteer Network for ")}
                  <strong>
                    {form.city}, {form.state}
                  </strong>
                  .
                </p>
                <p className="text-xs text-slate-500">
                  {t("Reference ID: ")}
                  <span className="font-mono">{submittedId}</span>
                </p>
                <div className="pt-3 flex flex-col sm:flex-row justify-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleResetForAnother}
                    className="h-10 px-5 text-sm justify-center rounded-lg"
                  >
                    {t("Register Another Volunteer")}
                  </Button>
                  <Button
                    asChild
                    className="h-10 px-5 text-sm bg-[#0B4F32] hover:bg-[#083D26] text-white justify-center rounded-lg"
                  >
                    <Link to="/">{t("Return to Home Page")}</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-8" noValidate>
                {/* Group 1 */}
                <div className="space-y-4">
                  <h2 className="border-b border-slate-200 pb-2 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0B4F32]">
                    {t("1. Personal & Contact Information")}
                  </h2>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
                      <Label htmlFor="fullName" className="text-sm font-semibold">
                        {t("1. Full Name *")}
                      </Label>
                      <Input
                        id="fullName"
                        placeholder={t("Enter your full name")}
                        value={form.fullName}
                        onChange={(e) => updateField("fullName", e.target.value)}
                        className="h-10 text-sm"
                      />
                      {fieldErrors.fullName && (
                        <p className="text-xs text-destructive">
                          {t(fieldErrors.fullName)}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="email" className="text-sm font-semibold">
                        {t("2. Email Address *")}
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder={t("name@example.com")}
                        value={form.email}
                        onChange={(e) => updateField("email", e.target.value)}
                        className="h-10 text-sm"
                      />
                      {fieldErrors.email && (
                        <p className="text-xs text-destructive">
                          {t(fieldErrors.email)}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="dob" className="text-sm font-semibold">
                        {t("3. Date of Birth *")}
                      </Label>
                      <Input
                        id="dob"
                        type="date"
                        value={form.dob}
                        onChange={(e) => updateField("dob", e.target.value)}
                        className="h-10 text-sm"
                      />
                      {fieldErrors.dob && (
                        <p className="text-xs text-destructive">
                          {t(fieldErrors.dob)}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label
                        htmlFor="callingPhone"
                        className="text-sm font-semibold"
                      >
                        {t("4. Calling Phone Number *")}
                      </Label>
                      <Input
                        id="callingPhone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={form.callingPhone}
                        onChange={(e) =>
                          updateField("callingPhone", e.target.value)
                        }
                        className="h-10 text-sm"
                      />
                      {fieldErrors.callingPhone && (
                        <p className="text-xs text-destructive">
                          {t(fieldErrors.callingPhone)}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5 sm:col-span-2 lg:col-span-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Label
                          htmlFor="whatsappPhone"
                          className="text-sm font-semibold"
                        >
                          {t("5. WhatsApp Number *")}
                        </Label>
                        <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-600 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={sameAsCalling}
                            onChange={(e) =>
                              handleSameAsCallingToggle(e.target.checked)
                            }
                            className="size-4 rounded border-slate-300"
                          />
                          {t("Same as calling number")}
                        </label>
                      </div>
                      <Input
                        id="whatsappPhone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={form.whatsappPhone}
                        onChange={(e) => {
                          setSameAsCalling(false);
                          updateField("whatsappPhone", e.target.value);
                        }}
                        className="h-10 text-sm"
                      />
                      {fieldErrors.whatsappPhone && (
                        <p className="text-xs text-destructive">
                          {t(fieldErrors.whatsappPhone)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Group 2 */}
                <div className="space-y-4">
                  <h2 className="border-b border-slate-200 pb-2 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0B4F32]">
                    {t("2. Residential Address & Nearest Mosque")}
                  </h2>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="space-y-1.5">
                      <Label className="text-sm font-semibold">
                        {t("6. State / Union Territory *")}
                      </Label>
                      <Select
                        value={form.state}
                        onValueChange={(val) => updateField("state", val)}
                      >
                        <SelectTrigger className="h-10 w-full text-sm">
                          <SelectValue placeholder={t("Select your state")} />
                        </SelectTrigger>
                        <SelectContent>
                          {INDIAN_STATES.map((st) => (
                            <SelectItem key={st} value={st} className="text-sm">
                              {t(st)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {fieldErrors.state && (
                        <p className="text-xs text-destructive">
                          {t(fieldErrors.state)}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="city" className="text-sm font-semibold">
                        {t("7. City / District *")}
                      </Label>
                      <Input
                        id="city"
                        placeholder={t(
                          "e.g., Bengaluru, New Delhi, Lucknow",
                        )}
                        value={form.city}
                        onChange={(e) => updateField("city", e.target.value)}
                        className="h-10 text-sm"
                      />
                      {fieldErrors.city && (
                        <p className="text-xs text-destructive">
                          {t(fieldErrors.city)}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label
                        htmlFor="pincode"
                        className="text-sm font-semibold"
                      >
                        {t("8. Pincode *")}
                      </Label>
                      <Input
                        id="pincode"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder={t("6-digit pincode")}
                        value={form.pincode}
                        onChange={(e) => updateField("pincode", e.target.value)}
                        className="h-10 text-sm"
                      />
                      {fieldErrors.pincode && (
                        <p className="text-xs text-destructive">
                          {t(fieldErrors.pincode)}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label
                        htmlFor="areaName"
                        className="text-sm font-semibold"
                      >
                        {t("9. Area / Locality Name *")}
                      </Label>
                      <Input
                        id="areaName"
                        placeholder={t("e.g., Shivajinagar, Okhla")}
                        value={form.areaName}
                        onChange={(e) =>
                          updateField("areaName", e.target.value)
                        }
                        className="h-10 text-sm"
                      />
                      {fieldErrors.areaName && (
                        <p className="text-xs text-destructive">
                          {t(fieldErrors.areaName)}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label
                        htmlFor="streetName"
                        className="text-sm font-semibold"
                      >
                        {t("10. Street / Mohalla Name *")}
                      </Label>
                      <Input
                        id="streetName"
                        placeholder={t("House / Street / Landmark")}
                        value={form.streetName}
                        onChange={(e) =>
                          updateField("streetName", e.target.value)
                        }
                        className="h-10 text-sm"
                      />
                      {fieldErrors.streetName && (
                        <p className="text-xs text-destructive">
                          {t(fieldErrors.streetName)}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label
                        htmlFor="nearestMosque"
                        className="text-sm font-semibold"
                      >
                        {t("11. Nearest Mosque *")}
                      </Label>
                      <Input
                        id="nearestMosque"
                        placeholder={t("Name of your nearest Masjid")}
                        value={form.nearestMosque}
                        onChange={(e) =>
                          updateField("nearestMosque", e.target.value)
                        }
                        className="h-10 text-sm"
                      />
                      {fieldErrors.nearestMosque && (
                        <p className="text-xs text-destructive">
                          {t(fieldErrors.nearestMosque)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Group 3 */}
                <div className="space-y-4">
                  <h2 className="border-b border-slate-200 pb-2 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0B4F32]">
                    {t("3. Membership, Profession & Contribution")}
                  </h2>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="space-y-1.5">
                      <Label className="text-sm font-semibold">
                        {t("12. Are you an existing JUH Member? *")}
                      </Label>
                      <Select
                        value={form.isExistingJuhMember}
                        onValueChange={(val: "Yes" | "No") =>
                          updateField("isExistingJuhMember", val)
                        }
                      >
                        <SelectTrigger className="h-10 w-full text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Yes" className="text-sm">
                            {t("Yes")}
                          </SelectItem>
                          <SelectItem value="No" className="text-sm">
                            {t("No")}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      {fieldErrors.isExistingJuhMember && (
                        <p className="text-xs text-destructive">
                          {t(fieldErrors.isExistingJuhMember)}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-sm font-semibold">
                        {t("13. Profession *")}
                      </Label>
                      <Select
                        value={form.profession}
                        onValueChange={(val) => updateField("profession", val)}
                      >
                        <SelectTrigger className="h-10 w-full text-sm">
                          <SelectValue placeholder={t("Select profession")} />
                        </SelectTrigger>
                        <SelectContent>
                          {PROFESSIONS.map((prof) => (
                            <SelectItem
                              key={prof}
                              value={prof}
                              className="text-sm"
                            >
                              {t(prof)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {fieldErrors.profession && (
                        <p className="text-xs text-destructive">
                          {t(fieldErrors.profession)}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-sm font-semibold">
                        {t("14. Highest Qualification *")}
                      </Label>
                      <Select
                        value={form.qualification}
                        onValueChange={(val) =>
                          updateField("qualification", val)
                        }
                      >
                        <SelectTrigger className="h-10 w-full text-sm">
                          <SelectValue
                            placeholder={t("Select qualification")}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {QUALIFICATIONS.map((qual) => (
                            <SelectItem
                              key={qual}
                              value={qual}
                              className="text-sm"
                            >
                              {t(qual)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {fieldErrors.qualification && (
                        <p className="text-xs text-destructive">
                          {t(fieldErrors.qualification)}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2 sm:col-span-2 lg:col-span-3 pt-1">
                      <p className="text-sm font-semibold text-slate-900">
                        {t("15. Willingness to Contribute *")}
                      </p>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="rounded-xl border border-slate-200 bg-[#F8F9F7] p-4 space-y-1.5">
                          <Label className="text-sm font-semibold text-slate-800">
                            {t("Willing to contribute your time?")}
                          </Label>
                          <Select
                            value={form.willingToContributeTime}
                            onValueChange={(val: "Yes" | "No") =>
                              updateField("willingToContributeTime", val)
                            }
                          >
                            <SelectTrigger className="h-10 w-full bg-white text-sm">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Yes" className="text-sm">
                                {t("Yes")}
                              </SelectItem>
                              <SelectItem value="No" className="text-sm">
                                {t("No")}
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          {fieldErrors.willingToContributeTime && (
                            <p className="text-xs text-destructive">
                              {t(fieldErrors.willingToContributeTime)}
                            </p>
                          )}
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-[#F8F9F7] p-4 space-y-1.5">
                          <Label className="text-sm font-semibold text-slate-800">
                            {t(
                              "Willing to contribute financially? (Minimum ₹50/month)",
                            )}
                          </Label>
                          <Select
                            value={form.willingToContributeFinancially}
                            onValueChange={(val: "Yes" | "No") =>
                              updateField("willingToContributeFinancially", val)
                            }
                          >
                            <SelectTrigger className="h-10 w-full bg-white text-sm">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Yes" className="text-sm">
                                {t("Yes (Minimum ₹50/month)")}
                              </SelectItem>
                              <SelectItem value="No" className="text-sm">
                                {t("No")}
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          {fieldErrors.willingToContributeFinancially && (
                            <p className="text-xs text-destructive">
                              {t(fieldErrors.willingToContributeFinancially)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {submitError && (
                  <p
                    role="alert"
                    className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive"
                  >
                    {t(submitError)}
                  </p>
                )}

                <div className="flex justify-end pt-1">
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="h-11 w-full sm:w-auto sm:min-w-[260px] px-6 bg-[#0B4F32] hover:bg-[#083D26] text-white font-semibold text-sm sm:text-base rounded-lg"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="mr-2 size-4 animate-spin" />
                        {t("Submitting Registration...")}
                      </>
                    ) : (
                      t("Submit Rafiq Volunteer Registration")
                    )}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto bg-[#073822] text-emerald-100/85 border-t border-emerald-900">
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
            <Link
              to="/dashboard"
              className="font-semibold text-[#E6C65C] hover:underline"
            >
              {t("Member Portal →")}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}