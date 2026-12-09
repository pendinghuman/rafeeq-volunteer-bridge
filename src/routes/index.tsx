import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Building2,
  Globe,
  HandHeart,
  HeartHandshake,
  MapPin,
  Phone,
  Scale,
  ShieldCheck,
  Users,
} from "lucide-react";

import {
  DEFAULT_SITE_SETTINGS,
  loadSiteSettings,
  type SiteSettings,
} from "@/lib/site-settings";
import { useLanguage } from "@/lib/language";
import { LanguageSwitcher } from "@/components/language-switcher";
import { InstitutionalUtilityMarquee } from "@/components/institutional-utility-marquee";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        title: "Rafiq — National Volunteer Network | Jamiat Ulama-i-Hind",
      },
      {
        name: "description",
        content:
          "Join Rafiq, the nationwide community service and volunteer initiative of Jamiat Ulama-i-Hind.",
      },
      {
        property: "og:title",
        content: "Rafeeq — National Volunteer Network | Jamiat Ulama-i-Hind",
      },
      {
        property: "og:description",
        content:
          "Join Rafeeq, the nationwide community service and volunteer initiative of Jamiat Ulama-i-Hind.",
      },
      { property: "og:url", content: "https://rafiq.org.in/" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://rafiq.org.in/" }],
  }),
  component: RafeeqLandingPage,
});

const SERVICE_PILLARS = [
  {
    icon: HandHeart,
    title: "Disaster Relief & Rehabilitation",
    description:
    "Immediate ground response, emergency food kits, medical aid, and housing rehabilitation across affected districts.",
  },
  {
    icon: BookOpen,
    title: "Education & Youth Empowerment",
    description:
      "Scholarships, career guidance, literacy drives, and community learning centers supporting underserved students.",
  },
  {
    icon: Scale,
    title: "Legal Aid & Civic Guidance",
    description:
      "Constitutional awareness, documentation assistance, and grassroots legal support for marginalized citizens.",
  },
  {
    icon: HeartHandshake,
    title: "Social Harmony & Healthcare",
    description:
      "Interfaith peace initiatives, blood donation drives, and free medical camps coordinated at the mohalla and mosque level.",
  },
];

function RafeeqLandingPage() {
  const { t } = useLanguage();
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  useEffect(() => {
    setSettings(loadSiteSettings());
    const onUpdate = () => setSettings(loadSiteSettings());
    window.addEventListener("rafeeq-settings-updated", onUpdate);
    return () => window.removeEventListener("rafeeq-settings-updated", onUpdate);
  }, []);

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
            {t("Est. 1919 • Service to Humanity")}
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

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-700">
            <a
              href="#why-rafeeq"
              className="hover:text-[#0B4F32] transition-colors whitespace-nowrap"
            >
              {t("Why Rafiq")}
            </a>
            <a
              href="#about"
              className="hover:text-[#0B4F32] transition-colors whitespace-nowrap"
            >
              {t("About Rafiq")}
            </a>
            <a
              href="#initiatives"
              className="hover:text-[#0B4F32] transition-colors whitespace-nowrap"
            >
              {t("Areas of Service")}
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[#0B4F32] transition-colors whitespace-nowrap"
            >
              {t("How It Works")}
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            <LanguageSwitcher />
            <Button
              asChild
              className="h-12 sm:h-10 shrink-0 bg-[#0B4F32] hover:bg-[#083D26] text-white font-semibold text-sm px-3 sm:px-4 rounded-lg"
            >
              <Link to="/register">
                <span className="sm:hidden">{t("Join Now")}</span>
                <span className="hidden sm:inline">
                  {t("Join as Volunteer")}
                </span>
                <ArrowRight className="ml-1.5 size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0B4F32] via-[#094229] to-[#052919] text-white">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-12 sm:gap-10 sm:px-6 sm:py-16 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-20">
          <div className="space-y-5 sm:space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#073822]/80 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-[#F0D678]">
              <ShieldCheck className="size-4 shrink-0 text-[#D4AF37]" />
              <span>
                {t("Official Grassroots Volunteer Initiative • ")}
                {t(settings.orgSubtitle)}
              </span>
            </div>

            <h1
              className="text-3xl sm:text-5xl font-bold leading-[1.15] tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {t("Be a Rafiq in Service of Your Community & Nation")}
            </h1>

            <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-emerald-100/95">
              {t(
                "Rafiq connects dedicated citizens, professionals, students, and social workers with local ",
              )}
              {t(settings.orgSubtitle)}
              {t(
                " units across every state, city, and neighbourhood mosque for rapid humanitarian relief, education, and civic welfare.",
              )}
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
              <Button
                asChild
                size="lg"
                className="bg-[#D4AF37] hover:bg-[#C29D2B] text-slate-950 font-bold text-sm sm:text-base h-11 px-6 w-full sm:w-auto justify-center rounded-lg"
              >
                <Link to="/register">
                  {t("Register as a Volunteer")}
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-emerald-300/50 bg-transparent text-white hover:bg-white/10 hover:text-white text-sm sm:text-base h-11 px-6 w-full sm:w-auto justify-center rounded-lg"
              >
                <a href="#why-rafeeq">{t("Why Rafiq?")}</a>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-emerald-700/60 bg-[#073822]/90 p-6 sm:p-8 shadow-xl backdrop-blur">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E6C65C]">
                {t("Legacy & Reach")}
              </p>
              <h2
                className="mt-1.5 text-xl sm:text-2xl font-bold text-white"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {t("Organised at the Mohalla & Mosque Level")}
              </h2>
              <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-emerald-100/85">
                {t(
                  "By mapping volunteers by pincode, area, and nearest mosque, local coordinators can mobilize trained hands within minutes during emergencies and welfare drives.",
                )}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-5 border-t border-emerald-800/80 pt-6">
                <div>
                  <p className="text-2xl sm:text-3xl font-bold text-[#E6C65C]">
                    {t("100+ Yrs")}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-emerald-200/85">
                    {t("National Service Heritage")}
                  </p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-bold text-[#E6C65C]">
                    {t("28+ States")}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-emerald-200/85">
                    {t("& Union Territories Covered")}
                  </p>
                </div>
                <div>
                  <p className="text-lg sm:text-xl font-bold text-[#E6C65C]">
                    {t("Mosque-Linked")}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-emerald-200/85">
                    {t("Hyper-local Neighbourhood Units")}
                  </p>
                </div>
                <div>
                  <p className="text-lg sm:text-xl font-bold text-[#E6C65C]">
                    {t("Skill-Based")}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-emerald-200/85">
                    {t("Doctors, Lawyers, Teachers & Youth")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Rafiq & Meaning of Rafiq */}
      <section
        id="why-rafeeq"
        className="border-b border-slate-200 bg-white py-12 sm:py-16"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
            <div className="lg:col-span-6 space-y-3.5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0B4F32]">
                {t("Meaning & Purpose")}
              </p>
              <h2
                className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {t("Why Rafiq? The Meaning of a True Friend")}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {t(
                  "The word Rafiq literally means Friend or Companion—someone who stands beside people in need rather than watching from afar.",
                )}
              </p>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                <strong>{t(settings.portalTitle)}</strong>{" "}
                {t(
                  "exists to turn everyday compassion into timely, organized action across",
                )}{" "}
                {t(settings.orgSubtitle)}{" "}
                {t("’s local network so help reaches families quickly and reliably.")}
              </p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-[#F8F9F7] p-5">
                <div className="mb-2.5 flex size-9 items-center justify-center rounded-lg bg-emerald-100 text-[#0B4F32] font-bold text-xs">
                  01
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {t("A Friend in Crisis")}
                </h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  {t(
                    "Stands with communities during emergencies, relief drives, and urgent local needs with dependable support.",
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F8F9F7] p-5">
                <div className="mb-2.5 flex size-9 items-center justify-center rounded-lg bg-emerald-100 text-[#0B4F32] font-bold text-xs">
                  02
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {t("Organized Action")}
                </h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  {t(
                    "Channels willing volunteers into structured tasks so efforts stay coordinated instead of scattered.",
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F8F9F7] p-5">
                <div className="mb-2.5 flex size-9 items-center justify-center rounded-lg bg-emerald-100 text-[#0B4F32] font-bold text-xs">
                  03
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {t("Local Reach")}
                </h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  {t(
                    "Connects volunteers close to their own neighborhoods so help arrives fast without long delays.",
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F8F9F7] p-5">
                <div className="mb-2.5 flex size-9 items-center justify-center rounded-lg bg-emerald-100 text-[#0B4F32] font-bold text-xs">
                  04
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {t("Shared Responsibility")}
                </h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  {t(
                    "Encourages practical civic care, service, and solidarity for everyone in the community.",
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section
        id="about"
        className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="grid gap-8 sm:gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0B4F32]">
              {t("About the Initiative")}
            </p>
            <h2
              className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 leading-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {t(
                "Strengthening Community Resilience Through Organized Volunteering",
              )}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {t(
                "Rafiq (meaning Friend) is Jamiat Ulama-i-Hind’s structured volunteer registry designed to bring together compassionate individuals from every walk of life.",
              )}
            </p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {t(
                "Every registration links your residential area, pincode, and nearest mosque with regional coordinators so relief work, educational mentoring, and community welfare reach the last mile without delay.",
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex size-10 items-center justify-center rounded-lg bg-[#0B4F32]/10 text-[#0B4F32]">
                <Building2 className="size-5" />
              </div>
              <h3 className="mt-3.5 text-base font-bold text-slate-900">
                {t("Local Unit Coordination")}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                {t(
                  "Connect directly with your nearest mosque committee and city-level volunteers.",
                )}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex size-10 items-center justify-center rounded-lg bg-[#0B4F32]/10 text-[#0B4F32]">
                <Users className="size-5" />
              </div>
              <h3 className="mt-3.5 text-base font-bold text-slate-900">
                {t("Open to All Citizens")}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                {t(
                  "Students, educators, healthcare workers, engineers, and business owners are all welcome.",
                )}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex size-10 items-center justify-center rounded-lg bg-[#0B4F32]/10 text-[#0B4F32]">
                <Phone className="size-5" />
              </div>
              <h3 className="mt-3.5 text-base font-bold text-slate-900">
                {t("Direct WhatsApp Alerts")}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                {t(
                  "Receive timely local welfare and relief mobilization updates in your district.",
                )}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex size-10 items-center justify-center rounded-lg bg-[#0B4F32]/10 text-[#0B4F32]">
                <ShieldCheck className="size-5" />
              </div>
              <h3 className="mt-3.5 text-base font-bold text-slate-900">
                {t("Verified & Protected Records")}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                {t(
                  "Volunteer contact details are used strictly for welfare coordination.",
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Areas of Service */}
      <section
        id="initiatives"
        className="border-y border-slate-200 bg-white py-12 sm:py-16"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0B4F32]">
              {t("Key Pillars of Service")}
            </p>
            <h2
              className="mt-1.5 text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {t("Where Rafiq Volunteers Serve")}
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-xl border border-slate-200 bg-[#F8F9F7] p-6 transition-shadow hover:shadow-md"
                >
                  <div className="flex size-11 items-center justify-center rounded-lg bg-[#0B4F32]/10 text-[#0B4F32]">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mt-4 text-base sm:text-lg font-bold text-slate-900">
                    {t(pillar.title)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {t(pillar.description)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works + CTA Banner */}
      <section
        id="how-it-works"
        className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="rounded-2xl border border-emerald-900/15 bg-emerald-50/70 p-6 sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0B4F32]">
            {t("Simple 3-Step Onboarding")}
          </p>
          <h2
            className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900"
            style={{ fontFamily: "var(--font-display)" }}
          >
            How to Join the Rafeeq Volunteer Network
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="flex gap-3.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#0B4F32] text-sm font-bold text-white">
                1
              </span>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {t("Complete the Volunteer Form")}
                </h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  {t(
                    "Open the registration page and fill in your contact details, locality, nearest mosque, and background.",
                  )}
                </p>
              </div>
            </div>
            <div className="flex gap-3.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#0B4F32] text-sm font-bold text-white">
                2
              </span>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {t("Local Unit Mapping")}
                </h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  {t(
                    "Your profile is mapped to your city, pincode, and nearest mosque coordination circle.",
                  )}
                </p>
              </div>
            </div>
            <div className="flex gap-3.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#0B4F32] text-sm font-bold text-white">
                3
              </span>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {t("Serve in Local Drives")}
                </h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  {t(
                    "Participate in relief efforts, educational guidance, and community service initiatives near you.",
                  )}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-4 border-t border-emerald-900/10 pt-6">
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                {t("Ready to join the Rafiq network?")}
              </h3>
              <p className="mt-0.5 text-sm text-slate-600">
                {t(
                  "It takes less than 2 minutes to complete your volunteer profile.",
                )}
              </p>
            </div>
            <Button
              asChild
              size="lg"
              className="bg-[#0B4F32] hover:bg-[#083D26] text-white font-semibold text-sm sm:text-base h-11 px-6 w-full sm:w-auto justify-center rounded-lg"
            >
              <Link to="/register">
                {t("Open Volunteer Registration Form")}
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Institutional Footer */}
      <footer className="mt-auto bg-[#073822] text-emerald-100/90 border-t border-emerald-900">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E6C65C]">
              {t(settings.orgSubtitle)}
            </p>
            <h3
              className="mt-1 text-lg sm:text-xl font-bold text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {t(settings.portalTitle)} {t("Volunteer Network")}
            </h3>
            <p className="mt-2.5 text-sm text-emerald-200/85 leading-relaxed">
              {t(settings.footerAbout)}
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              {t("Quick Links")}
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a href="#why-rafeeq" className="hover:text-white">
                  {t("Why Rafiq? (Meaning)")}
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-white">
                  {t("About Rafiq")}
                </a>
              </li>
              <li>
                <a href="#initiatives" className="hover:text-white">
                  {t("Areas of Service")}
                </a>
              </li>
              <li>
                <Link to="/register" className="hover:text-white">
                  {t("Volunteer Registration Form")}
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard"
                  className="font-semibold text-[#E6C65C] hover:underline"
                >
                  {t("Member Portal →")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              {t("Central Office & Official Portal")}
            </h4>
            <p className="mt-3 text-sm text-emerald-200/85 leading-relaxed">
              {settings.address}
            </p>
            {settings.contactPhone && (
              <p className="mt-2 text-sm text-emerald-200/85">
                <span className="font-semibold text-white">{t("Phone: ")}</span>
                <a
                  href={`tel:${settings.contactPhone.replace(/\s+/g, "")}`}
                  className="hover:text-white hover:underline"
                >
                  {settings.contactPhone}
                </a>
              </p>
            )}
            {settings.contactEmail && (
              <p className="mt-1 text-sm text-emerald-200/85">
                <span className="font-semibold text-white">{t("Email: ")}</span>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="hover:text-white hover:underline break-all"
                >
                  {settings.contactEmail}
                </a>
              </p>
            )}
            <a
              href={settings.officialWebsite}
              target="_blank"
              rel="noreferrer"
              className="mt-2.5 inline-block text-sm font-semibold text-[#E6C65C] hover:underline"
            >
              {t("Visit Official Website (")}
              {settings.officialWebsiteLabel}
              {t(") →")}
            </a>
          </div>
        </div>
        <div className="border-t border-emerald-900/80 py-4 text-center text-xs sm:text-sm text-emerald-300/75 px-4">
          © {new Date().getFullYear()} {t(settings.orgSubtitle)} —{" "}
          {t(settings.portalTitle)}
          {t(" Volunteer Initiative. All rights reserved.")}
        </div>
      </footer>
    </div>
  );
}