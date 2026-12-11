import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Globe,
  HandHeart,
  HeartHandshake,
  MapPin,
  Menu,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
  X,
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
import { PortalBrand } from "@/components/portal-brand";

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

const NAV_ITEMS = [
  { id: "inspiration", label: "Spirit of Service" },
  { id: "categories", label: "Four Categories" },
  { id: "initiatives", label: "Areas of Service" },
  { id: "purpose", label: "Why Rafiq" },
  { id: "how-it-works", label: "Principles" },
] as const;

function RafeeqLandingPage() {
  const { t } = useLanguage();
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [activeSection, setActiveSection] = useState<string>("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setSettings(loadSiteSettings());
    const onUpdate = () => setSettings(loadSiteSettings());
    window.addEventListener("rafeeq-settings-updated", onUpdate);
    return () => window.removeEventListener("rafeeq-settings-updated", onUpdate);
  }, []);

  useEffect(() => {
    document.documentElement.style.scrollBehavior = "smooth";
    const sectionElements = NAV_ITEMS.map((item) =>
      document.getElementById(item.id),
    ).filter((el): el is HTMLElement => el !== null);

    if (sectionElements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.15, 0.4, 0.7] },
    );

    sectionElements.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      document.documentElement.style.scrollBehavior = "";
    };
  }, []);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string,
  ) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    e.preventDefault();
    setActiveSection(sectionId);
    setMobileMenuOpen(false);
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 text-sm sm:text-base overflow-x-clip">
      {/* Top Institutional Bar */}
      <div className="bg-[#0E5215] text-[#F1F8EF] text-xs sm:text-sm border-b border-[#197A22]/60">
        <InstitutionalUtilityMarquee
          address={settings.address}
          website={settings.officialWebsite}
          websiteLabel={settings.officialWebsiteLabel}
        />
        <div className="mx-auto hidden w-full max-w-7xl flex-col gap-1 px-4 py-2 sm:flex sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <MapPin className="size-3.5 shrink-0 text-[#F57C1F]" />
              <span className="truncate">{settings.address}</span>
            </span>
            <a
              href={settings.officialWebsite}
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex shrink-0 items-center gap-1.5 hover:text-white transition-colors"
            >
              <Globe className="size-3.5 shrink-0 text-[#F57C1F]" />
              {settings.officialWebsiteLabel}
            </a>
          </div>
          <span className="shrink-0 text-[#E2F2DE]">
            {t("Est. 1919 • Service to Humanity")}
          </span>
        </div>
      </div>

      {/* Main Sticky Interactive Institutional Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur shadow-xs">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:gap-3 sm:px-6 sm:py-3 lg:px-8">
          <div className="min-w-0 flex-1 lg:flex-initial">
            <PortalBrand settings={settings} />
          </div>

          {/* Desktop Interactive Section Pills */}
          <nav
            aria-label="Page sections"
            className="hidden xl:flex items-center gap-1 rounded-full border border-slate-200/80 bg-[#FAF9F5] p-1 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => handleNavClick(e, item.id)}
                  className={`relative rounded-full px-3.5 py-1.5 whitespace-nowrap transition-all duration-200 active:scale-95 ${
                    isActive
                      ? "bg-[#197A22] text-white font-semibold shadow-xs"
                      : "text-slate-700 hover:bg-[#E3F3E5] hover:text-[#115E19]"
                  }`}
                >
                  {t(item.label)}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="ml-1.5 inline-block size-1.5 rounded-full bg-[#FFB067] align-middle"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <div className="scale-90 origin-right sm:scale-100">
              <LanguageSwitcher />
            </div>
            <Button
              asChild
              className="h-9 sm:h-10 shrink-0 rounded-lg bg-[#197A22] px-2.5 sm:px-4 text-xs sm:text-sm font-semibold text-white hover:bg-[#13691B] transition-transform active:scale-95"
            >
              <Link to="/register">
                <span className="sm:hidden">{t("Join")}</span>
                <span className="hidden sm:inline">
                  {t("Join as Volunteer")}
                </span>
                <ArrowRight className="ml-1 size-3.5 sm:ml-1.5 sm:size-4" />
              </Link>
            </Button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle section menu"
              className="inline-flex xl:hidden size-9 sm:size-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-[#FAF9F5] text-slate-700 hover:bg-[#E3F3E5] hover:text-[#197A22] transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="size-4 sm:size-5" />
              ) : (
                <Menu className="size-4 sm:size-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Interactive Section Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile page sections"
            className="xl:hidden border-t border-slate-200 bg-white px-4 py-3 sm:px-6 shadow-md"
          >
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-1.5 sm:grid-cols-2 md:grid-cols-3">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => handleNavClick(e, item.id)}
                    className={`flex min-h-11 items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-[#197A22] text-white font-semibold"
                        : "bg-[#FAF9F5] text-slate-700 hover:bg-[#E3F3E5] hover:text-[#115E19]"
                    }`}
                  >
                    <span>{t(item.label)}</span>
                    <ArrowRight
                      className={`size-3.5 shrink-0 ${isActive ? "text-[#FFB067]" : "text-slate-400"}`}
                    />
                  </a>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* SECTION 1 (ODD — HERO RAFIQ GREEN): Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#238E2C] via-[#197A22] to-[#115E19] text-white">
        <div className="mx-auto grid w-full max-w-7xl gap-7 px-4 pt-6 pb-11 sm:gap-9 sm:px-6 sm:pt-9 sm:pb-14 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-8 lg:pt-12 lg:pb-18">
          <div className="min-w-0 space-y-4 sm:space-y-6 lg:col-span-7">
            <div className="inline-flex max-w-full items-start sm:items-center gap-2 rounded-2xl sm:rounded-full border border-[#FFB067]/45 bg-[#0E5215]/70 px-3 py-1.5 sm:px-3.5 text-xs sm:text-sm font-medium text-[#FFD09B]">
              <ShieldCheck className="mt-0.5 sm:mt-0 size-4 shrink-0 text-[#F57C1F]" />
              <span className="leading-snug">
                {t("Official Grassroots Volunteer Initiative • ")}
                {t(settings.orgSubtitle)}
              </span>
            </div>

            <h1
              className="text-2xl sm:text-4xl lg:text-5xl font-bold leading-[1.16] tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {t("Be a Rafiq in Service of Your Community & Nation")}
            </h1>

            <p className="max-w-2xl text-sm sm:text-base lg:text-lg leading-relaxed text-[#F1F8EF]">
              {t(
                "An organised system connecting dedicated individuals—according to their interest, ability, time, and resources—with the masjid, ",
              )}
              {t(settings.orgSubtitle)}
              {t(", and religious, communal, social, and welfare services.")}
            </p>

            {/* Central Vision & Four Guiding Ideas */}
            <div className="max-w-2xl space-y-3 rounded-xl border border-white/20 bg-[#0E5215]/75 p-4 sm:p-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FFB067]">
                {t("Central Vision")}
              </p>
              <p className="text-sm sm:text-base font-medium leading-relaxed text-white">
                {t(
                  "Every individual becomes a Rafiq, every ability a strength, and every relationship a means of service.",
                )}
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-4">
                {(
                  ["Companionship", "Welfare", "Unity", "Leadership"] as const
                ).map((pillar) => (
                  <span
                    key={pillar}
                    className="rounded-lg border border-white/20 bg-[#197A22]/85 px-2 py-2 text-center text-xs sm:text-sm font-semibold text-[#FFD09B] break-words"
                  >
                    {t(pillar)}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
              <Button
                asChild
                size="lg"
                className="bg-[#F57C1F] hover:bg-[#E06B12] text-white font-bold text-sm sm:text-base h-11 sm:h-12 px-6 w-full sm:w-auto justify-center rounded-lg"
              >
                <Link to="/register">
                  {t("Register as a Volunteer")}
                  <ArrowRight className="ml-2 size-4 shrink-0" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/45 bg-transparent text-white hover:bg-white/10 hover:text-white text-sm sm:text-base h-11 sm:h-12 px-6 w-full sm:w-auto justify-center rounded-lg"
              >
                <a
                  href="#purpose"
                  onClick={(e) => handleNavClick(e, "purpose")}
                >
                  {t("Why Rafiq?")}
                </a>
              </Button>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <div className="rounded-2xl border border-white/20 bg-[#0E5215]/80 p-5 sm:p-7 lg:p-8 shadow-xl backdrop-blur">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFB067]">
                {t("Model Masjid • Local Reach")}
              </p>
              <h2
                className="mt-1.5 text-lg sm:text-2xl font-bold text-white leading-snug"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {t("Organised at the Mohalla & Masjid Level")}
              </h2>
              <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#E2F2DE]">
                {t(
                  "Organising Rafiqs of every locality through the nearest masjid so every person can take part in service with their time, ability, and resources.",
                )}
              </p>

              <div className="mt-5 sm:mt-6 grid grid-cols-2 gap-3.5 sm:gap-5 border-t border-white/15 pt-5 sm:pt-6">
                <div className="min-w-0">
                  <p className="text-xl sm:text-3xl font-bold text-[#FFB067]">
                    {t("100+ Yrs")}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#E2F2DE] leading-snug">
                    {t("National Service Heritage")}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-xl sm:text-3xl font-bold text-[#FFB067]">
                    {t("28+ States")}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#E2F2DE] leading-snug">
                    {t("& Union Territories Covered")}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-base sm:text-xl font-bold text-[#FFB067]">
                    {t("Masjid-Linked")}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#E2F2DE] leading-snug">
                    {t("Hyper-local Neighbourhood Units")}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-base sm:text-xl font-bold text-[#FFB067]">
                    {t("4 Categories")}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#E2F2DE] leading-snug">
                    {t("Workers, Students, Experts & Supporters")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 (EVEN — WHITE BG): Cooperation, Unity & Reward of Service */}
      <section
        id="inspiration"
        className="scroll-mt-20 border-b border-slate-200 bg-white py-11 sm:py-16"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-7 sm:space-y-8">
          <div className="max-w-3xl space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#197A22]">
              {t("Cooperation, Unity & Reward of Service")}
            </p>
            <h2
              className="text-xl sm:text-3xl font-bold text-slate-900 leading-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {t("Standing Together in Righteousness & Community Support")}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {t(
                "The nature of a Rafiq is goodwill, mutual help, and service—giving every individual the opportunity to be of benefit to others according to their capacity.",
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="min-w-0 rounded-2xl border border-slate-200 border-l-4 border-l-[#197A22] bg-[#FAF9F5] p-5 sm:p-6 space-y-3">
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-[#D8F0DB] px-3 py-1 text-xs font-bold text-[#14651C]">
                <Sparkles className="size-3.5 shrink-0" />
                <span className="leading-snug">
                  {t("Qur'anic Guidance • Surah Al-Ma'idah: 2 & At-Tawbah: 71")}
                </span>
              </span>
              <p
                dir="rtl"
                lang="ar"
                className="text-right text-lg sm:text-2xl font-bold leading-loose text-slate-900"
              >
                وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ
              </p>
              <p className="text-sm sm:text-base font-semibold text-slate-800">
                {t("“Help one another in righteousness and piety.”")}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {t(
                  "Connect people with good deeds, improve one another's abilities, and build the spirit of working together for a shared purpose.",
                )}
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-slate-200 border-l-4 border-l-[#F57C1F] bg-[#FAF9F5] p-5 sm:p-6 space-y-3">
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-[#FFF3E8] px-3 py-1 text-xs font-bold text-[#E06B12]">
                <HeartHandshake className="size-3.5 shrink-0" />
                <span className="leading-snug">
                  {t("Prophetic Guidance • Sahih Muslim: 2699 & Bukhari: 481")}
                </span>
              </span>
              <p
                dir="rtl"
                lang="ar"
                className="text-right text-lg sm:text-2xl font-bold leading-loose text-slate-900"
              >
                وَاللَّهُ فِي عَوْنِ الْعَبْدِ مَا كَانَ الْعَبْدُ فِي عَوْنِ أَخِيهِ
              </p>
              <p className="text-sm sm:text-base font-semibold text-slate-800">
                {t(
                  "“Allah helps His servant as long as the servant helps his brother.”",
                )}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {t(
                  "A believer is to another believer like a building, each part strengthening the other—turning individual sincerity into collective strength.",
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 (ODD — RICHER HERO RAFIQ GREEN): Model Masjid & Four Categories of Rafiqs */}
      <section
        id="categories"
        className="scroll-mt-20 border-b border-[#197A22]/30 bg-gradient-to-br from-[#BDE3C2] via-[#CBEAD0] to-[#B6DFBC] py-11 sm:py-16"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-3xl space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0E5215]">
                {t("Model Masjid • Four Categories of Rafiqs")}
              </p>
              <h2
                className="text-xl sm:text-3xl lg:text-4xl font-bold text-slate-900 leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {t("Every Role Has a Place in")}{" "}
                <span className="whitespace-nowrap">{t("Shoba-e-Rafiq")}</span>
              </h2>
              <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
                {t(
                  "Organised through your local masjid so every person can take part with their time, ability, and resources:",
                )}
              </p>
            </div>
            <Button
              asChild
              className="h-11 bg-[#197A22] hover:bg-[#115E19] text-white font-semibold shrink-0 w-full sm:w-auto justify-center rounded-lg shadow-xs"
            >
              <Link to="/register">
                {t("Choose Your Category")}
                <ArrowRight className="ml-1.5 size-4 shrink-0" />
              </Link>
            </Button>
          </div>

          <div className="mt-7 sm:mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col justify-between rounded-xl border border-[#197A22]/25 bg-white p-5 shadow-sm">
              <div>
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#D8F0DB] text-[#14651C]">
                  <Building2 className="size-5" />
                </div>
                <h3 className="mt-3.5 text-base font-bold text-slate-900">
                  {t("Organisational Rafiqs")}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {t(
                    "Organisational workers, office-bearers, and people associated with local units and departments.",
                  )}
                </p>
              </div>
              <p className="mt-4 pt-2 border-t border-slate-100 text-xs font-semibold text-[#14651C]">
                {t("Focus: Regular ground & unit service")}
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#197A22]/25 bg-white p-5 shadow-sm">
              <div>
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#D8F0DB] text-[#14651C]">
                  <Users className="size-5" />
                </div>
                <h3 className="mt-3.5 text-base font-bold text-slate-900">
                  {t("Educational Rafiqs")}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {t(
                    "Students, ulama, graduates, and people with scholarly ability contributing fresh energy and guidance.",
                  )}
                </p>
              </div>
              <p className="mt-4 pt-2 border-t border-slate-100 text-xs font-semibold text-[#14651C]">
                {t("Focus: Youth & academic engagement")}
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#197A22]/25 bg-white p-5 shadow-sm">
              <div>
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#D8F0DB] text-[#14651C]">
                  <HeartHandshake className="size-5" />
                </div>
                <h3 className="mt-3.5 text-base font-bold text-slate-900">
                  {t("Professional Rafiqs")}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {t(
                    "Doctors, engineers, lawyers, IT experts, journalists, teachers, traders, and specialists offering skilled help.",
                  )}
                </p>
              </div>
              <p className="mt-4 pt-2 border-t border-slate-100 text-xs font-semibold text-[#14651C]">
                {t("Focus: Skill & domain expertise")}
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#197A22]/25 bg-white p-5 shadow-sm">
              <div>
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#FFF3E8] text-[#F57C1F]">
                  <HandHeart className="size-5" />
                </div>
                <h3 className="mt-3.5 text-base font-bold text-slate-900">
                  {t("Financial Supporter Rafiqs")}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {t(
                    "People who give financial support to religious, communal, social, and welfare services.",
                  )}
                </p>
              </div>
              <p className="mt-4 pt-2 border-t border-slate-100 text-xs font-semibold text-[#E06B12]">
                {t("Focus: Sustainable welfare funding")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4 (EVEN — WHITE BG): Areas of Community Service */}
      <section
        id="initiatives"
        className="scroll-mt-20 border-b border-slate-200 bg-white py-11 sm:py-16"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#197A22]">
              {t("Key Pillars of Service")}
            </p>
            <h2
              className="text-xl sm:text-3xl lg:text-4xl font-bold text-slate-900 leading-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {t("Where Rafiq Volunteers Serve")}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {t(
                "Putting knowledge, experience, profession, time, and resources to work across vital community needs:",
              )}
            </p>
          </div>

          <div className="mt-7 sm:mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-xl border border-slate-200 bg-[#FAF9F5] p-5"
                >
                  <div className="flex size-10 items-center justify-center rounded-lg bg-[#D8F0DB] text-[#14651C]">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mt-3.5 text-base font-bold text-slate-900">
                    {t(pillar.title)}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    {t(pillar.description)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5 (ODD — RICHER HERO RAFIQ GREEN): Purpose, Need & Priorities */}
      <section
        id="purpose"
        className="scroll-mt-20 border-b border-[#197A22]/30 bg-gradient-to-br from-[#BDE3C2] via-[#CBEAD0] to-[#B6DFBC] py-11 sm:py-16"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
            <div className="min-w-0 lg:col-span-5 space-y-3.5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0E5215]">
                {t("Purpose & Need")}
              </p>
              <h2
                className="text-xl sm:text-3xl font-bold text-slate-900 leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {t("Why")}{" "}
                <span className="whitespace-nowrap">{t("Shoba-e-Rafiq")}</span>
                {t("? Turning Goodwill Into Collective Strength")}
              </h2>
              <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
                {t(
                  "Many people have the spirit of service but lack organised contact. ",
                )}
                <span className="whitespace-nowrap font-semibold text-slate-900">
                  {t("Shoba-e-Rafiq")}
                </span>
                {t(
                  " turns scattered individuals into an organised collective force—strengthening every person's bond with the masjid and ",
                )}
                {t(settings.orgSubtitle)}
                {t(".")}
              </p>
              <ul className="space-y-2.5 pt-1 text-sm text-slate-800">
                {(
                  [
                    "Connects students, scholars, professionals, and supporters with suitable local service.",
                    "Builds lasting ties between every individual, the masjid, and community welfare.",
                    "Ensures service work gains continuity, order, and mutual trust.",
                  ] as const
                ).map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#0E5215]" />
                    <span>{t(item)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="min-w-0 lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[#197A22]/25 bg-white p-5 shadow-sm">
                <div className="mb-2.5 flex size-9 items-center justify-center rounded-lg bg-[#D8F0DB] text-[#14651C] font-bold text-xs">
                  01
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {t("Strengthen Connections")}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {t(
                    "Build a lasting bond between every individual, the masjid, and structured service.",
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-[#197A22]/25 bg-white p-5 shadow-sm">
                <div className="mb-2.5 flex size-9 items-center justify-center rounded-lg bg-[#D8F0DB] text-[#14651C] font-bold text-xs">
                  02
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {t("Recognise Abilities")}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {t(
                    "Put knowledge, profession, experience, time, and financial resources to collective use.",
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-[#197A22]/25 bg-white p-5 shadow-sm">
                <div className="mb-2.5 flex size-9 items-center justify-center rounded-lg bg-[#FFF3E8] text-[#F57C1F] font-bold text-xs">
                  03
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {t("Practical Outcome")}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {t(
                    "Organised individuals, strong ties, and effective services suited to local needs.",
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6 (EVEN — WHITE BG): Voluntary Principles & Registration CTA */}
      <section
        id="how-it-works"
        className="scroll-mt-20 mx-auto w-full max-w-7xl bg-white px-4 py-11 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="rounded-2xl border border-[#197A22]/25 bg-[#D8F0DB]/55 p-5 sm:p-8 lg:p-10 space-y-6 sm:space-y-7">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#197A22]">
              {t("Voluntary Principles & Trust")}
            </p>
            <h2
              className="mt-1.5 text-xl sm:text-3xl font-bold text-slate-900 leading-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {t("Voluntary, Respectful & Transparent by Design")}
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {(
                [
                  "Voluntary service—not employment, and never an undue financial or administrative burden.",
                  "Respect for every associate's dignity, time, interests, and personal capacity.",
                  "Clear association with your local masjid, unit, and relevant service departments.",
                  "Transparent accounting and regular receipts for every financial contribution.",
                ] as const
              ).map((point) => (
                <div
                  key={point}
                  className="flex items-start gap-2.5 rounded-xl border border-[#197A22]/15 bg-white p-4 text-sm text-slate-700"
                >
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#197A22]" />
                  <span>{t(point)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-t border-[#197A22]/15 pt-6">
            <div className="min-w-0">
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                {t("Ready to join the Rafiq network?")}
              </h3>
              <p className="mt-0.5 text-sm text-slate-600">
                {t(
                  "Connect every individual, make use of every ability—complete your profile in under 2 minutes.",
                )}
              </p>
            </div>
            <Button
              asChild
              size="lg"
              className="bg-[#F57C1F] hover:bg-[#E06B12] text-white font-bold text-sm sm:text-base h-11 sm:h-12 px-6 w-full sm:w-auto shrink-0 justify-center rounded-lg"
            >
              <Link to="/register">
                {t("Open Volunteer Registration Form")}
                <ArrowRight className="ml-2 size-4 shrink-0" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Institutional Footer */}
      <footer className="mt-auto bg-[#0E5215] text-[#F1F8EF] border-t border-[#197A22]">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFB067]">
              {t(settings.orgSubtitle)}
            </p>
            <h3
              className="mt-1 text-lg sm:text-xl font-bold text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {t(settings.portalTitle)} {t("Volunteer Network")}
            </h3>
            <p className="mt-2.5 text-sm text-[#E2F2DE] leading-relaxed">
              {t(settings.footerAbout)}
            </p>
          </div>

          <div className="min-w-0">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              {t("Quick Links")}
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a
                  href="#inspiration"
                  onClick={(e) => handleNavClick(e, "inspiration")}
                  className="inline-block py-0.5 hover:text-white"
                >
                  {t("Spirit of Service")}
                </a>
              </li>
              <li>
                <a
                  href="#categories"
                  onClick={(e) => handleNavClick(e, "categories")}
                  className="inline-block py-0.5 hover:text-white"
                >
                  {t("Four Categories")}
                </a>
              </li>
              <li>
                <a
                  href="#initiatives"
                  onClick={(e) => handleNavClick(e, "initiatives")}
                  className="inline-block py-0.5 hover:text-white"
                >
                  {t("Areas of Service")}
                </a>
              </li>
              <li>
                <Link to="/register" className="inline-block py-0.5 hover:text-white">
                  {t("Volunteer Registration Form")}
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard"
                  className="inline-block py-0.5 font-semibold text-[#FFB067] hover:underline"
                >
                  {t("Member Portal →")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="min-w-0">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              {t("Central Office & Official Portal")}
            </h4>
            <p className="mt-3 text-sm text-[#E2F2DE] leading-relaxed">
              {settings.address}
            </p>
            {settings.contactPhone && (
              <p className="mt-2 text-sm text-[#E2F2DE]">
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
              <p className="mt-1 text-sm text-[#E2F2DE]">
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
              className="mt-2.5 inline-block text-sm font-semibold text-[#FFB067] hover:underline"
            >
              {t("Visit Official Website (")}
              {settings.officialWebsiteLabel}
              {t(") →")}
            </a>
          </div>
        </div>
        <div className="border-t border-white/15 py-4 text-center text-xs sm:text-sm text-[#D6EAD1] px-4">
          © {new Date().getFullYear()} {t(settings.orgSubtitle)} —{" "}
          {t(settings.portalTitle)}
          {t(" Volunteer Initiative. All rights reserved.")}
        </div>
      </footer>
    </div>
  );
}