import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Building2,
  CheckCircle2,
  Download,
  ExternalLink,
  Globe,
  GraduationCap,
  ImagePlus,
  KeyRound,
  LogOut,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";

import {
  getRafeeqRegistrations,
  type RafeeqRegistration,
} from "@/lib/rafeeq.functions";
import {
  getCurrentAuthorizedRole,
  type PortalRole,
} from "@/lib/portal-auth";
import {
  DEFAULT_SITE_SETTINGS,
  loadSiteSettings,
  resetSiteSettings,
  saveSiteSettings,
  type SiteSettings,
} from "@/lib/site-settings";
import { useLanguage } from "@/lib/language";
import { LanguageSwitcher } from "@/components/language-switcher";
import { InstitutionalUtilityMarquee } from "@/components/institutional-utility-marquee";
import { supabase as supabaseClient } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PortalBrand } from "@/components/portal-brand";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      {
        title: "Member Dashboard — Rafiq | Jamiat Ulama-i-Hind",
      },
      {
        name: "description",
        content:
          "Manage Rafeeq volunteer registrations, filter local unit records, and update portal settings.",
      },
      {
        property: "og:title",
        content: "Member Dashboard — Rafeeq | Jamiat Ulama-i-Hind",
      },
      {
        property: "og:description",
        content:
          "Manage Rafeeq volunteer registrations, filter local unit records, and update portal settings.",
      },
      { property: "og:url", content: "https://rafiq.org.in/dashboard" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://rafiq.org.in/dashboard" }],
  }),
  component: RafeeqDashboardPage,
});

const UNION_TERRITORIES = new Set<string>([
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
]);

type RafeeqRegistrationRow = RafeeqRegistration;

interface PortalAdminEntry {
  user_id: string;
  email: string;
  role: PortalRole;
  created_at: string;
}

function RafeeqDashboardPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [authChecking, setAuthChecking] = useState(true);
  const [userRole, setUserRole] = useState<PortalRole | null>(null);
  const [memberEmail, setMemberEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Super Admin: Add Admin state
  const [portalAdmins, setPortalAdmins] = useState<PortalAdminEntry[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [adminStatus, setAdminStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [activeTab, setActiveTab] = useState<"volunteers" | "settings">(
    "volunteers",
  );
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [draftSettings, setDraftSettings] = useState<SiteSettings>(
    DEFAULT_SITE_SETTINGS,
  );
  const [settingsMessage, setSettingsMessage] = useState<string | null>(null);
  const [logoUploadError, setLogoUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [rows, setRows] = useState<RafeeqRegistrationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [stateFilter, setStateFilter] = useState("ALL");
  const [professionFilter, setProfessionFilter] = useState("ALL");
  const [memberFilter, setMemberFilter] = useState<
    "ALL" | "EXISTING" | "NON_EXISTING"
  >("ALL");

  useEffect(() => {
    const loaded = loadSiteSettings();
    setSettings(loaded);
    setDraftSettings(loaded);

    const onUpdate = () => {
      const fresh = loadSiteSettings();
      setSettings(fresh);
      setDraftSettings(fresh);
    };
    window.addEventListener("rafeeq-settings-updated", onUpdate);
    return () => window.removeEventListener("rafeeq-settings-updated", onUpdate);
  }, []);

  async function fetchPortalAdmins() {
    const { data, error: rolesErr } = await (supabaseClient as any)
      .from("portal_roles")
      .select("user_id, email, role, created_at")
      .order("created_at", { ascending: true });

    if (!rolesErr && Array.isArray(data)) {
      setPortalAdmins(data as PortalAdminEntry[]);
    }
  }

  async function fetchRegistrations() {
    setLoading(true);
    setError(null);
    try {
      const data = await getRafeeqRegistrations();
      setRows(
        (data ?? []).map((row) => ({
          ...row,
          willing_to_contribute: Boolean(
            row.willing_to_contribute_time ||
              row.willing_to_contribute_financially,
          ),
        })),
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t("Unable to load volunteer registrations from Supabase."),
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function verifyAuth() {
      const { data, error: userError } = await supabaseClient.auth.getUser();
      if (!active) return;
      if (userError || !data.user) {
        await supabaseClient.auth.signOut();
        void navigate({ to: "/login", replace: true });
        return;
      }

      const role = await getCurrentAuthorizedRole(data.user.id);
      if (!active) return;

      if (!role) {
        await supabaseClient.auth.signOut();
        void navigate({ to: "/login", replace: true });
        return;
      }

      setUserRole(role);
      setMemberEmail(data.user.email ?? "");
      setAuthChecking(false);
      void fetchRegistrations();
      if (role === "super_admin") {
        void fetchPortalAdmins();
      }
    }

    void verifyAuth();

    const {
      data: { subscription },
    } = supabaseClient.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || !session) {
        void navigate({ to: "/login", replace: true });
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [navigate]);

  async function handleSignOut() {
    await supabaseClient.auth.signOut({ scope: "global" });
    void navigate({ to: "/login", replace: true });
  }

  async function handleAddAdmin(e: React.FormEvent) {
    e.preventDefault();
    setAdminStatus(null);

    if (userRole !== "super_admin") {
      setAdminStatus({
        type: "error",
        message: t("Only the Super Admin can add new Admin accounts."),
      });
      return;
    }

    const trimmedEmail = newAdminEmail.trim().toLowerCase();
    if (!trimmedEmail || newAdminPassword.length < 8) {
      setAdminStatus({
        type: "error",
        message: t(
          "Please enter a valid Admin email and a password of at least 8 characters.",
        ),
      });
      return;
    }

    setCreatingAdmin(true);
    try {
      const { data: sessionData } = await supabaseClient.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      
      const { data, error: fnError } = await supabaseClient.functions.invoke(
            "create-admin",
            {
              body: { email: trimmedEmail, password: newAdminPassword },
              ...(accessToken
                ? { headers: { Authorization: `Bearer ${accessToken}` } }
                : {}),
            },
          );

      if (fnError || data?.error) {
        setAdminStatus({
          type: "error",
          message:
            data?.error ||
            fnError?.message ||
            t("Failed to create Admin account."),
        });
        return;
      }

      setNewAdminEmail("");
      setNewAdminPassword("");
      setAdminStatus({
        type: "success",
        message: `${t("Admin account created for ")}${trimmedEmail}.`,
      });
      void fetchPortalAdmins();
    } catch (err) {
      setAdminStatus({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : t("Failed to create Admin account."),
      });
    } finally {
      setCreatingAdmin(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError(null);

    if (newPassword.length < 8) {
      setPasswordError(t("New password must be at least 8 characters long."));
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(t("Passwords do not match."));
      return;
    }

    setUpdatingPassword(true);
    try {
      const { error: updateErr } = await supabaseClient.auth.updateUser({
        password: newPassword,
      });
      if (updateErr) {
        setPasswordError(updateErr.message);
        return;
      }
      await supabaseClient.auth.signOut({ scope: "global" });
      void navigate({ to: "/login", replace: true });
    } catch (err) {
      setPasswordError(
        err instanceof Error ? t(err.message) : t("Failed to update password."),
      );
    } finally {
      setUpdatingPassword(false);
    }
  }

  const availableRegions = useMemo(() => {
    const set = new Set<string>();
    for (const r of rows) {
      if (!r.state) continue;
      set.add(r.state);
    }
    return Array.from(set).sort();
  }, [rows]);

  const availableProfessions = useMemo(() => {
    const set = new Set<string>();
    for (const r of rows) {
      if (r.profession) set.add(r.profession);
    }
    return Array.from(set).sort();
  }, [rows]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    stateFilter !== "ALL" ||
    professionFilter !== "ALL" ||
    memberFilter !== "ALL";

  function handleResetFilters() {
    setSearchQuery("");
    setStateFilter("ALL");
    setProfessionFilter("ALL");
    setMemberFilter("ALL");
  }

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((r) => {
      if (stateFilter !== "ALL" && r.state !== stateFilter) return false;
      if (professionFilter !== "ALL" && (r.profession ?? "") !== professionFilter)
        return false;
      if (memberFilter === "EXISTING" && !r.is_existing_juh_member) return false;
      if (memberFilter === "NON_EXISTING" && r.is_existing_juh_member)
        return false;

      if (!q) return true;
      return (
        r.full_name.toLowerCase().includes(q) ||
        (r.email ?? "").toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        (r.whatsapp_phone ?? "").toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.state.toLowerCase().includes(q) ||
        (r.pincode ?? "").toLowerCase().includes(q) ||
        (r.nearest_mosque ?? "").toLowerCase().includes(q) ||
        (r.profession ?? "").toLowerCase().includes(q)
      );
    });
  }, [rows, searchQuery, stateFilter, professionFilter, memberFilter]);

  function handleLocalLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    setLogoUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setLogoUploadError(
        t("Please select a valid image file (PNG, JPG, SVG, or WebP)."),
      );
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      setLogoUploadError(t("Please choose an image smaller than 1.5 MB."));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (result) {
        setDraftSettings((prev) => ({ ...prev, logoUrl: result }));
      }
    };
    reader.readAsDataURL(file);
  }

  function handleExportCsv() {
    const headers = [
      "Full Name",
      "Email",
      "DOB",
      "Calling Phone",
      "WhatsApp Phone",
      "Region Type",
      "State / UT",
      "City",
      "Pincode",
      "Area",
      "Street",
      "Nearest Mosque",
      "Existing JUH Member",
      "Profession",
      "Qualification",
      "Willing to Contribute Time",
      "Willing to Contribute Financially",
      "Registered At",
    ];

    const escapeCsv = (val: unknown) => {
      const str = String(val ?? "");
      return `"${str.replace(/"/g, '""')}"`;
    };

    const lines = [
      headers.join(","),
      ...filteredRows.map((r) =>
        [
          r.full_name,
          r.email ?? "",
          r.dob ?? "",
          r.phone,
          r.whatsapp_phone ?? "",
          UNION_TERRITORIES.has(r.state) ? "Union Territory" : "State",
          r.state,
          r.city,
          r.pincode ?? "",
          r.area_name ?? "",
          r.street_name ?? "",
          r.nearest_mosque ?? "",
          r.is_existing_juh_member ? "Yes" : "No",
          r.profession ?? "",
          r.qualification ?? "",
          r.willing_to_contribute_time ? "Yes" : "No",
          r.willing_to_contribute_financially ? "Yes" : "No",
          r.created_at,
        ]
          .map(escapeCsv)
          .join(","),
      ),
    ];

    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `rafiq-volunteers-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    saveSiteSettings(draftSettings);
    const savedSettings = loadSiteSettings();
    setSettings(savedSettings);
    setDraftSettings(savedSettings);
    setSettingsMessage("Website logo & footer settings saved.");
    setTimeout(() => setSettingsMessage(null), 3500);
  }

  function handleResetSettings() {
    const defaults = resetSiteSettings();
    setSettings(defaults);
    setDraftSettings(defaults);
    setLogoUploadError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setSettingsMessage("Reset to default Jamiat Ulama-i-Hind settings.");
    setTimeout(() => setSettingsMessage(null), 3500);
  }

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF9F5] text-slate-700 text-sm font-medium">
        {t("Verifying member credentials...")}
      </div>
    );
  }

  const stateCount = new Set(
    rows.filter((r) => !UNION_TERRITORIES.has(r.state)).map((r) => r.state),
  ).size;
  const utCount = new Set(
    rows.filter((r) => UNION_TERRITORIES.has(r.state)).map((r) => r.state),
  ).size;
  const juhMemberCount = rows.filter((r) => r.is_existing_juh_member).length;
  const nonMemberCount = rows.filter((r) => !r.is_existing_juh_member).length;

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
          <span className="text-[#FFB067] font-semibold">
            {t("Member Administration Portal")}
          </span>
        </div>
      </div>

      {/* Main Sticky Institutional Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-3 py-2 sm:flex sm:justify-between sm:gap-3 sm:px-6 sm:py-3 lg:px-8">
          <PortalBrand settings={settings} />

          <div className="flex shrink-0 justify-self-end sm:order-2">
            <LanguageSwitcher />
          </div>
          <nav className="col-span-2 grid grid-cols-3 gap-2 sm:order-3 sm:flex sm:items-center sm:justify-end sm:gap-2">
            <Button
              variant="outline"
              asChild
              className="h-9 w-full justify-center rounded-lg border-slate-300 bg-white px-2 text-xs hover:bg-[#E3F3E5] hover:text-[#115E19] hover:border-[#197A22]/40 sm:h-10 sm:w-auto sm:px-4 sm:text-sm"
            >
              <Link to="/">{t("Home")}</Link>
            </Button>
            <Button
              variant="outline"
              asChild
              className="h-9 w-full justify-center rounded-lg border-slate-300 bg-white px-2 text-xs hover:bg-[#E3F3E5] hover:text-[#115E19] hover:border-[#197A22]/40 sm:h-10 sm:w-auto sm:px-4 sm:text-sm"
            >
              <Link to="/register">
                {t("Form")}
                <ExternalLink className="ml-1.5 size-3.5" />
              </Link>
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void handleSignOut()}
              className="h-9 w-full justify-center rounded-lg px-2 text-xs font-medium sm:h-10 sm:w-auto sm:px-4 sm:text-sm"
            >
              <LogOut className="mr-1.5 size-3.5" />
              {t("Logout")}
            </Button>
          </nav>
        </div>
      </header>

      {/* Hero Welcome Banner */}
      <section className="bg-gradient-to-br from-[#238E2C] via-[#197A22] to-[#115E19] text-white border-b border-[#197A22]">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2.5 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFB067]">
              {t("National Volunteer Coordination")}
            </p>
            <h1
              className="mt-1 text-2xl sm:text-3xl font-bold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {t("Rafiq Volunteer Directory & Settings")}
            </h1>
          </div>
          {memberEmail && (
            <div className="inline-flex flex-wrap items-center gap-2 self-start sm:self-auto rounded-full border border-[#FFB067]/45 bg-[#0E5215]/75 px-3.5 py-1.5 text-xs sm:text-sm text-[#F1F8EF]">
              <ShieldCheck className="size-4 shrink-0 text-[#F57C1F]" />
              <span className="truncate max-w-[240px] sm:max-w-none">
                {t("Signed in as ")}
                <strong>{memberEmail}</strong>
              </span>
              {userRole && (
                <span className="rounded-full bg-[#F57C1F] px-2 py-0.5 text-[11px] font-bold uppercase text-white">
                  {userRole === "super_admin" ? "Super Admin" : "Admin"}
                </span>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {/* Section Switcher Tabs & Actions */}
        <div className="mb-6 flex flex-col gap-3 border-b border-slate-200 pb-4 md:flex-row md:items-center md:justify-between">
          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <Button
              type="button"
              variant={activeTab === "volunteers" ? "default" : "outline"}
              className={`h-10 px-4 text-sm font-semibold justify-center sm:justify-start rounded-lg ${
                activeTab === "volunteers"
                  ? "bg-[#197A22] hover:bg-[#115E19] text-white shadow-xs"
                  : "bg-white text-slate-700 hover:bg-[#E3F3E5] hover:text-[#115E19]"
              }`}
              onClick={() => setActiveTab("volunteers")}
            >
              <Users className="mr-2 size-4 shrink-0" />
              {t("Registered Volunteers")} ({rows.length})
            </Button>
            <Button
              type="button"
              variant={activeTab === "settings" ? "default" : "outline"}
              className={`h-10 px-4 text-sm font-semibold justify-center sm:justify-start rounded-lg ${
                activeTab === "settings"
                  ? "bg-[#197A22] hover:bg-[#115E19] text-white shadow-xs"
                  : "bg-white text-slate-700 hover:bg-[#E3F3E5] hover:text-[#115E19]"
              }`}
              onClick={() => setActiveTab("settings")}
            >
              <Settings className="mr-2 size-4 shrink-0" />
              {t("Website Settings")}
            </Button>
          </div>

          {activeTab === "volunteers" && (
            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
              <Button
                type="button"
                variant="outline"
                onClick={() => void fetchRegistrations()}
                disabled={loading}
                className="h-10 px-3.5 text-sm border-slate-300 bg-white hover:bg-[#E3F3E5] hover:text-[#115E19] justify-center rounded-lg"
              >
                <RefreshCw
                  className={`mr-1.5 size-4 ${loading ? "animate-spin" : ""}`}
                />
                {t("Refresh")}
              </Button>
              <Button
                type="button"
                onClick={handleExportCsv}
                disabled={filteredRows.length === 0}
                className="h-10 px-4 text-sm bg-[#F57C1F] hover:bg-[#E06B12] text-white font-bold justify-center rounded-lg shadow-xs"
              >
                <Download className="mr-1.5 size-4" />
                {t("Export CSV")} ({filteredRows.length})
              </Button>
            </div>
          )}
        </div>

        {activeTab === "volunteers" ? (
          <div className="space-y-5">
            {/* Stat Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              <div className="rounded-xl border border-[#197A22]/20 border-t-4 border-t-[#197A22] bg-white p-3.5 shadow-xs sm:p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {t("Total Volunteers")}
                  </p>
                  <span className="flex size-8 items-center justify-center rounded-lg bg-[#D8F0DB] text-[#14651C]">
                    <Users className="size-4" />
                  </span>
                </div>
                <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#197A22]">
                  {rows.length}
                </p>
              </div>

              <div className="rounded-xl border border-[#197A22]/20 border-t-4 border-t-[#238E2C] bg-white p-3.5 shadow-xs sm:p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {t("States")}
                  </p>
                  <span className="flex size-8 items-center justify-center rounded-lg bg-[#D8F0DB] text-[#14651C]">
                    <MapPin className="size-4" />
                  </span>
                </div>
                <p className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
                  {stateCount}
                </p>
              </div>

              <div className="rounded-xl border border-[#197A22]/20 border-t-4 border-t-[#F57C1F] bg-white p-3.5 shadow-xs sm:p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {t("Union Territories")}
                  </p>
                  <span className="flex size-8 items-center justify-center rounded-lg bg-[#FFF3E8] text-[#F57C1F]">
                    <Globe className="size-4" />
                  </span>
                </div>
                <p className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
                  {utCount}
                </p>
              </div>

              <div className="rounded-xl border border-[#197A22]/20 border-t-4 border-t-[#197A22] bg-white p-3.5 shadow-xs sm:p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {t("JUH Members")}
                  </p>
                  <span className="flex size-8 items-center justify-center rounded-lg bg-[#D8F0DB] text-[#14651C]">
                    <UserCheck className="size-4" />
                  </span>
                </div>
                <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#197A22]">
                  {juhMemberCount}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/90 border-t-4 border-t-slate-400 bg-white p-3.5 shadow-xs sm:p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {t("Non-Members")}
                  </p>
                  <span className="flex size-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                    <ShieldCheck className="size-4" />
                  </span>
                </div>
                <p className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
                  {nonMemberCount}
                </p>
              </div>
            </div>

            {/* Search + Filter Controls */}
            <div className="rounded-xl border border-[#197A22]/20 bg-white p-3 shadow-xs sm:p-4">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    placeholder={t(
                      "Search by name, phone, WhatsApp, city, pincode, mosque, or profession...",
                    )}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`h-10 rounded-lg pl-9 text-sm ${hasActiveFilters ? "pr-28" : ""}`}
                  />
                  {hasActiveFilters && (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={handleResetFilters}
                      className="absolute right-1 top-1 h-8 px-2 text-[10px] text-slate-600"
                    >
                      <X className="mr-1 size-3.5" />
                      {t("Clear Filters")}
                    </Button>
                  )}
                </div>

                <select
                  aria-label={t("Select specific State or Union Territory")}
                  value={stateFilter}
                  onChange={(e) => setStateFilter(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-slate-800"
                >
                  <option value="ALL">
                    {t("All States & UTs")} ({availableRegions.length})
                  </option>
                  {availableRegions.map((region) => (
                    <option key={region} value={region}>
                      {t(region)}
                    </option>
                  ))}
                </select>

                <select
                  aria-label={t("Filter by Profession")}
                  value={professionFilter}
                  onChange={(e) => setProfessionFilter(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-slate-800"
                >
                  <option value="ALL">
                    {t("All Professions")} ({availableProfessions.length})
                  </option>
                  {availableProfessions.map((prof) => (
                    <option key={prof} value={prof}>
                      {t(prof)}
                    </option>
                  ))}
                </select>

                <select
                  aria-label={t("Filter by Membership Status")}
                  value={memberFilter}
                  onChange={(e) =>
                    setMemberFilter(
                      e.target.value as "ALL" | "EXISTING" | "NON_EXISTING",
                    )
                  }
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-slate-800"
                >
                  <option value="ALL">
                    {t("All Membership Status")} ({rows.length})
                  </option>
                  <option value="EXISTING">
                    {t("Existing JUH Members")} ({juhMemberCount})
                  </option>
                  <option value="NON_EXISTING">
                    {t("Non-Existing Members")} ({nonMemberCount})
                  </option>
                </select>
              </div>
            </div>

            {/* Registrations Table */}
            {error ? (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                {t(error)}
              </div>
            ) : (
              <>
                <div className="space-y-3 md:hidden">
                  {loading ? (
                    <div className="rounded-xl border border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500">
                      {t("Loading volunteer registrations...")}
                    </div>
                  ) : filteredRows.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500">
                      {t(
                        "No volunteer registrations match your current filters.",
                      )}
                    </div>
                  ) : (
                    filteredRows.map((row) => {
                      const isUt = UNION_TERRITORIES.has(row.state);
                      return (
                        <article
                          key={row.id}
                          className="space-y-4 rounded-xl border border-[#197A22]/20 bg-white p-4 shadow-xs"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h2 className="break-words font-bold text-slate-900">
                                {row.full_name}
                              </h2>
                              <p className="mt-1 text-xs text-slate-500">
                                {t("Registered: ")}
                                {new Date(row.created_at).toLocaleDateString()}
                              </p>
                            </div>
                            <Badge
                              variant={
                                row.is_existing_juh_member
                                  ? "default"
                                  : "secondary"
                              }
                              className={`max-w-full whitespace-normal text-xs font-semibold ${
                                row.is_existing_juh_member
                                  ? "bg-[#197A22] text-white"
                                  : "bg-slate-100 text-slate-800"
                              }`}
                            >
                              {row.is_existing_juh_member
                                ? t("Existing JUH Member")
                                : t("Non-Existing Member")}
                            </Badge>
                          </div>

                          <div className="space-y-1.5 border-t border-slate-100 pt-3 text-sm">
                            <a
                              href={`tel:${row.phone.replace(/[^\d+]/g, "")}`}
                              className="flex items-center gap-2 font-semibold text-slate-800 hover:text-[#197A22]"
                            >
                              <Phone className="size-4 shrink-0 text-slate-500" />
                              <span className="break-all">{row.phone}</span>
                            </a>
                            {row.whatsapp_phone && (
                              <a
                                href={`https://wa.me/${row.whatsapp_phone.replace(/\D/g, "")}`}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-2 text-sm font-medium text-[#14651C] hover:underline"
                              >
                                <span className="w-4 shrink-0 text-center text-xs font-bold">
                                  WA
                                </span>
                                <span className="break-all">
                                  {row.whatsapp_phone}
                                </span>
                              </a>
                            )}
                            {row.email && (
                              <p className="flex items-start gap-2 break-all text-xs text-slate-600">
                                <Mail className="mt-0.5 size-3.5 shrink-0 text-slate-400" />
                                {row.email}
                              </p>
                            )}
                          </div>

                          <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 text-sm">
                            <div>
                              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                                {t("Locality")}
                              </p>
                              <p className="mt-0.5 break-words text-slate-800">
                                {[row.street_name, row.area_name]
                                  .filter(Boolean)
                                  .join(", ") || "—"}
                              </p>
                            </div>
                            <div>
                              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                                {t("Nearest Mosque")}
                              </p>
                              <p className="mt-0.5 flex items-start gap-1.5 break-words text-slate-800">
                                <Building2 className="mt-0.5 size-4 shrink-0 text-[#197A22]" />
                                {row.nearest_mosque || "—"}
                              </p>
                            </div>
                            <div>
                              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                                {t("City / State / UT / Pincode")}
                              </p>
                              <p className="mt-0.5 break-words font-medium text-slate-800">
                                {row.city}, {t(row.state)}
                                {row.pincode ? ` - ${row.pincode}` : ""}
                                <Badge
                                  variant="outline"
                                  className="ml-2 border-slate-300 px-2 py-0.5 text-xs font-semibold"
                                >
                                  {t(isUt ? "UT" : "State")}
                                </Badge>
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 text-sm sm:grid-cols-2">
                            <div>
                              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                                {t("Profession & Education")}
                              </p>
                              <p className="mt-0.5 font-semibold text-slate-900">
                                {row.profession ? t(row.profession) : "—"}
                              </p>
                              <p className="mt-0.5 flex items-start gap-1.5 text-slate-600">
                                <GraduationCap className="mt-0.5 size-4 shrink-0 text-slate-400" />
                                {row.qualification
                                  ? t(row.qualification)
                                  : "—"}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-col gap-2 border-t border-slate-100 pt-3">
                            <Badge
                              variant="outline"
                              className="w-fit whitespace-normal border-[#197A22]/25 bg-[#D8F0DB]/60 text-xs text-[#14651C]"
                            >
                              {t("Willing to Contribute Time")}:{" "}
                              {t(row.willing_to_contribute_time ? "Yes" : "No")}
                            </Badge>
                            <Badge
                              variant="outline"
                              className="w-fit whitespace-normal border-[#F57C1F]/30 bg-[#FFF3E8] text-xs text-[#E06B12]"
                            >
                              {t("Willing to Contribute Financially")}:{" "}
                              {t(
                                row.willing_to_contribute_financially
                                  ? "Yes"
                                  : "No",
                              )}
                            </Badge>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>

                <div className="hidden overflow-hidden rounded-xl border border-[#197A22]/20 bg-white shadow-xs md:block">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[1400px] border-collapse text-left text-sm">
                      <thead className="border-b border-[#197A22]/20 bg-[#D8F0DB]/55 text-xs font-bold uppercase tracking-wider text-[#14651C]">
                        <tr>
                          <th className="px-4 py-3">{t("Volunteer")}</th>
                          <th className="px-4 py-3">
                            {t("Contact & WhatsApp")}
                          </th>
                          <th className="px-4 py-3">
                            {t("Location & Region")}
                          </th>
                          <th className="px-4 py-3">{t("Nearest Mosque")}</th>
                          <th className="px-4 py-3">
                            {t("Profession & Education")}
                          </th>
                          <th className="px-4 py-3">
                            {t("Membership Status")}
                          </th>
                          <th className="px-4 py-3">
                            {t("Willing to Contribute Time")}
                          </th>
                          <th className="px-4 py-3">
                            {t("Willing to Contribute Financially")}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 text-sm">
                        {loading ? (
                          <tr>
                            <td
                              colSpan={8}
                              className="px-4 py-10 text-center text-sm text-slate-500"
                            >
                              {t("Loading volunteer registrations...")}
                            </td>
                          </tr>
                        ) : filteredRows.length === 0 ? (
                          <tr>
                            <td
                              colSpan={8}
                              className="px-4 py-10 text-center text-sm text-slate-500"
                            >
                              {t(
                                "No volunteer registrations match your current filters.",
                              )}
                            </td>
                          </tr>
                        ) : (
                          filteredRows.map((row) => {
                            const isUt = UNION_TERRITORIES.has(row.state);
                            return (
                              <tr
                                key={row.id}
                                className="transition-colors hover:bg-[#D8F0DB]/30"
                              >
                                <td className="px-4 py-3.5 align-top">
                                  <p className="font-bold text-slate-900">
                                    {row.full_name}
                                  </p>
                                  {row.email && (
                                    <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs sm:text-sm text-slate-600 break-all">
                                      <Mail className="size-3.5 shrink-0 text-slate-400" />
                                      {row.email}
                                    </p>
                                  )}
                                  {row.dob && (
                                    <p className="mt-0.5 text-xs text-slate-500">
                                      {t("DOB: ")}
                                      {row.dob}
                                    </p>
                                  )}
                                </td>

                                <td className="px-4 py-3.5 align-top whitespace-nowrap space-y-1">
                                  <p className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                                    <Phone className="size-3.5 shrink-0 text-slate-500" />
                                    {row.phone}
                                  </p>
                                  {row.whatsapp_phone && (
                                    <p className="text-xs sm:text-sm font-medium text-[#14651C]">
                                      {t("WA: ")}
                                      {row.whatsapp_phone}
                                    </p>
                                  )}
                                </td>

                                <td className="px-4 py-3.5 align-top">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="font-semibold text-slate-900">
                                      {row.city}, {t(row.state)}
                                      {row.pincode ? ` - ${row.pincode}` : ""}
                                    </span>
                                    <Badge
                                      variant="outline"
                                      className="text-xs px-2 py-0.5 font-semibold border-slate-300"
                                    >
                                      {t(isUt ? "UT" : "State")}
                                    </Badge>
                                  </div>
                                  {(row.area_name || row.street_name) && (
                                    <p className="mt-1 text-xs sm:text-sm text-slate-600">
                                      {[row.street_name, row.area_name]
                                        .filter(Boolean)
                                        .join(", ")}
                                    </p>
                                  )}
                                </td>

                                <td className="px-4 py-3.5 align-top text-slate-800">
                                  <span className="inline-flex items-start gap-1.5 font-medium">
                                    <Building2 className="size-4 shrink-0 mt-0.5 text-[#197A22]" />
                                    <span>{row.nearest_mosque || "—"}</span>
                                  </span>
                                </td>

                                <td className="px-4 py-3.5 align-top space-y-1">
                                  <p className="font-semibold text-slate-900">
                                    {row.profession ? t(row.profession) : "—"}
                                  </p>
                                  <p className="inline-flex items-start gap-1.5 text-xs sm:text-sm text-slate-600">
                                    <GraduationCap className="size-3.5 shrink-0 mt-1 text-slate-400" />
                                    <span>
                                      {row.qualification
                                        ? t(row.qualification)
                                        : "—"}
                                    </span>
                                  </p>
                                </td>

                                <td className="px-4 py-3.5 align-top whitespace-nowrap">
                                  <Badge
                                    variant={
                                      row.is_existing_juh_member
                                        ? "default"
                                        : "secondary"
                                    }
                                    className={`text-xs px-2.5 py-0.5 font-semibold ${
                                      row.is_existing_juh_member
                                        ? "bg-[#197A22] text-white"
                                        : "bg-slate-100 text-slate-800"
                                    }`}
                                  >
                                    {row.is_existing_juh_member
                                      ? t("Existing JUH Member")
                                      : t("Non-Existing Member")}
                                  </Badge>
                                </td>

                                <td className="px-4 py-3.5 align-top whitespace-nowrap">
                                  {t(
                                    row.willing_to_contribute_time
                                      ? "Yes"
                                      : "No",
                                  )}
                                </td>

                                <td className="px-4 py-3.5 align-top whitespace-nowrap">
                                  {row.willing_to_contribute_financially
                                    ? t("Yes")
                                    : t("No")}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          /* Settings, Super Admin User Management & Credentials */
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-[#197A22]/20 bg-white shadow-xs">
              <div className="border-b border-[#197A22]/30 bg-gradient-to-br from-[#238E2C] via-[#197A22] to-[#115E19] px-5 py-5 sm:px-6 text-white">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFB067]">
                  {t("Portal Customization")}
                </p>
                <h2
                  className="mt-1 text-xl sm:text-2xl font-bold"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {t("Logo, Header & Footer Settings")}
                </h2>
                <p className="mt-1 text-sm text-[#F1F8EF]">
                  {t(
                    "Upload a logo directly from your computer and customize the organization titles, contact details, and footer description.",
                  )}
                </p>
              </div>

              <form
                onSubmit={handleSaveSettings}
                className="space-y-5 p-5 sm:p-6 text-sm"
              >
                <div className="rounded-xl border border-[#197A22]/20 bg-[#D8F0DB]/35 p-4">
                  <Label className="text-sm font-bold text-slate-900">
                    {t("Institutional Logo (Upload from Computer)")}
                  </Label>
                  <div className="mt-3 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                    {draftSettings.logoUrl ? (
                      <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-[#197A22] p-1.5 shadow-xs">
                        <img
                          src={
                            draftSettings.logoUrl ||
                            DEFAULT_SITE_SETTINGS.logoUrl
                          }
                          alt={t("Logo preview")}
                          className="h-full w-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-[#197A22] text-[#FFB067] font-bold text-xl">
                        JUH
                      </div>
                    )}

                    <div className="flex-1 space-y-1.5">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        onChange={handleLocalLogoUpload}
                        className="hidden"
                      />
                      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => fileInputRef.current?.click()}
                          className="h-10 px-3.5 text-sm border-slate-300 bg-white hover:bg-[#E3F3E5] hover:text-[#115E19] justify-center"
                        >
                          <ImagePlus className="mr-1.5 size-4" />
                          {t("Choose Logo File")}
                        </Button>

                        {draftSettings.logoUrl && (
                          <Button
                            type="button"
                            variant="ghost"
                            className="h-10 px-3.5 text-sm text-destructive hover:text-destructive justify-center"
                            onClick={() => {
                              setDraftSettings((prev) => ({
                                ...prev,
                                logoUrl: "",
                              }));
                              if (fileInputRef.current) {
                                fileInputRef.current.value = "";
                              }
                            }}
                          >
                            <Trash2 className="mr-1.5 size-4" />
                            {t("Remove Logo")}
                          </Button>
                        )}
                      </div>
                      <p className="text-xs text-slate-600">
                        {t("Supports PNG, JPG, SVG, or WebP up to 1.5 MB.")}
                      </p>
                      {logoUploadError && (
                        <p className="text-xs text-destructive">
                          {t(logoUploadError)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="orgSubtitle"
                      className="text-sm font-semibold"
                    >
                      {t("Organization Name")}
                    </Label>
                    <Input
                      id="orgSubtitle"
                      value={draftSettings.orgSubtitle}
                      onChange={(e) =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          orgSubtitle: e.target.value,
                        }))
                      }
                      className="h-10 text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="portalTitle"
                      className="text-sm font-semibold"
                    >
                      {t("Portal Main Title")}
                    </Label>
                    <Input
                      id="portalTitle"
                      value={draftSettings.portalTitle}
                      onChange={(e) =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          portalTitle: e.target.value,
                        }))
                      }
                      className="h-10 text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="portalTagline"
                      className="text-sm font-semibold"
                    >
                      {t("Portal Subtitle / Tagline")}
                    </Label>
                    <Input
                      id="portalTagline"
                      value={draftSettings.portalTagline}
                      onChange={(e) =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          portalTagline: e.target.value,
                        }))
                      }
                      className="h-10 text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="officialWebsite"
                      className="text-sm font-semibold"
                    >
                      {t("Official Website URL")}
                    </Label>
                    <Input
                      id="officialWebsite"
                      type="url"
                      value={draftSettings.officialWebsite}
                      onChange={(e) =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          officialWebsite: e.target.value,
                        }))
                      }
                      className="h-10 text-sm"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="address" className="text-sm font-semibold">
                      {t("Office Location & Address (Top Bar & Footer)")}
                    </Label>
                    <Input
                      id="address"
                      value={draftSettings.address}
                      onChange={(e) =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          address: e.target.value,
                        }))
                      }
                      className="h-10 text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="contactPhone"
                      className="text-sm font-semibold"
                    >
                      {t("Official Contact Phone")}
                    </Label>
                    <Input
                      id="contactPhone"
                      type="tel"
                      value={draftSettings.contactPhone}
                      onChange={(e) =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          contactPhone: e.target.value,
                        }))
                      }
                      placeholder="011 23766599"
                      className="h-10 text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="contactEmail"
                      className="text-sm font-semibold"
                    >
                      {t("Official Contact Email")}
                    </Label>
                    <Input
                      id="contactEmail"
                      type="email"
                      value={draftSettings.contactEmail}
                      onChange={(e) =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          contactEmail: e.target.value,
                        }))
                      }
                      placeholder="info@jamiatulamaihind.org"
                      className="h-10 text-sm"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <Label
                      htmlFor="footerAbout"
                      className="text-sm font-semibold"
                    >
                      {t("Footer About Description")}
                    </Label>
                    <textarea
                      id="footerAbout"
                      rows={3}
                      value={draftSettings.footerAbout}
                      onChange={(e) =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          footerAbout: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    />
                  </div>
                </div>

                {settingsMessage && (
                  <div className="flex items-center gap-2 rounded-lg bg-[#D8F0DB]/70 border border-[#197A22]/25 px-3.5 py-2.5 text-sm font-medium text-[#14651C]">
                    <CheckCircle2 className="size-4 shrink-0" />
                    {t(settingsMessage)}
                  </div>
                )}

                <div className="flex flex-col-reverse gap-2.5 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleResetSettings}
                    className="h-10 px-4 text-sm border-slate-300 hover:bg-[#E3F3E5] hover:text-[#115E19] justify-center"
                  >
                    <RotateCcw className="mr-1.5 size-4" />
                    {t("Reset to Defaults")}
                  </Button>

                  <Button
                    type="submit"
                    className="h-10 px-5 text-sm bg-[#F57C1F] hover:bg-[#E06B12] text-white font-bold justify-center"
                  >
                    <Save className="mr-1.5 size-4" />
                    {t("Save Website Settings")}
                  </Button>
                </div>
              </form>
            </div>

            <div className="lg:col-span-5 space-y-6">
              {userRole === "super_admin" && (
                <div className="overflow-hidden rounded-2xl border border-[#197A22]/20 bg-white shadow-xs">
                  <div className="border-b border-[#197A22]/30 bg-gradient-to-br from-[#238E2C] via-[#197A22] to-[#115E19] px-5 py-5 sm:px-6 text-white">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFB067]">
                      Super Admin Control
                    </p>
                    <h3 className="mt-1 text-lg sm:text-xl font-bold flex items-center gap-2">
                      <UserPlus className="size-4 text-[#FFB067]" />
                      Add New Admin User
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-[#F1F8EF]">
                      Create a separate Admin login with its own email and
                      password.
                    </p>
                  </div>

                  <form
                    onSubmit={handleAddAdmin}
                    className="space-y-4 p-5 sm:p-6 text-sm"
                  >
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="newAdminEmail"
                        className="text-sm font-semibold"
                      >
                        Admin Email Address
                      </Label>
                      <Input
                        id="newAdminEmail"
                        type="email"
                        placeholder="admin@rafiq.org.in"
                        value={newAdminEmail}
                        onChange={(e) => setNewAdminEmail(e.target.value)}
                        className="h-10 text-sm"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label
                        htmlFor="newAdminPassword"
                        className="text-sm font-semibold"
                      >
                        Admin Password
                      </Label>
                      <Input
                        id="newAdminPassword"
                        type="password"
                        placeholder={t("Minimum 8 characters")}
                        value={newAdminPassword}
                        onChange={(e) => setNewAdminPassword(e.target.value)}
                        className="h-10 text-sm"
                      />
                    </div>

                    {adminStatus && (
                      <p
                        className={`rounded-lg px-3.5 py-2.5 text-xs sm:text-sm font-medium ${
                          adminStatus.type === "success"
                            ? "bg-[#D8F0DB]/70 border border-[#197A22]/25 text-[#14651C]"
                            : "bg-destructive/10 text-destructive"
                        }`}
                      >
                        {adminStatus.message}
                      </p>
                    )}

                    <Button
                      type="submit"
                      disabled={creatingAdmin}
                      className="h-10 px-5 text-sm bg-[#F57C1F] hover:bg-[#E06B12] text-white font-bold w-full justify-center"
                    >
                      {creatingAdmin ? "Creating Admin..." : "Create Admin User"}
                    </Button>

                    {portalAdmins.length > 0 && (
                      <div className="border-t border-slate-200 pt-3 space-y-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Authorized Portal Accounts ({portalAdmins.length})
                        </p>
                        <ul className="space-y-1.5 text-xs">
                          {portalAdmins.map((account) => (
                            <li
                              key={account.user_id}
                              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                            >
                              <span className="truncate font-medium text-slate-800">
                                {account.email}
                              </span>
                              <Badge
                                variant="outline"
                                className={
                                  account.role === "super_admin"
                                    ? "border-[#F57C1F]/40 bg-[#FFF3E8] text-[#E06B12]"
                                    : "border-[#197A22]/30 bg-[#D8F0DB] text-[#14651C]"
                                }
                              >
                                {account.role === "super_admin"
                                  ? "Super Admin"
                                  : "Admin"}
                              </Badge>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </form>
                </div>
              )}

              <div className="overflow-hidden rounded-2xl border border-[#197A22]/20 bg-white shadow-xs">
                <div className="border-b border-[#197A22]/30 bg-[#0E5215] px-5 py-5 sm:px-6 text-white">
                  <h3 className="text-lg sm:text-xl font-bold flex items-center gap-2">
                    <KeyRound className="size-4 text-[#F57C1F]" />
                    {t("Member Credentials")}
                  </h3>
                  <p className="mt-1 text-xs text-[#FFB067] break-all">
                    {memberEmail}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#E2F2DE]">
                    {t(
                      "Updating your password will sign you out immediately and require you to log in again with the new credentials.",
                    )}
                  </p>
                </div>

                <form
                  onSubmit={handleChangePassword}
                  className="space-y-4 p-5 sm:p-6 text-sm"
                >
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="newPassword"
                      className="text-sm font-semibold"
                    >
                      {t("New Password")}
                    </Label>
                    <Input
                      id="newPassword"
                      type="password"
                      placeholder={t("Minimum 8 characters")}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="h-10 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="confirmPassword"
                      className="text-sm font-semibold"
                    >
                      {t("Confirm New Password")}
                    </Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder={t("Re-enter new password")}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="h-10 text-sm"
                    />
                  </div>

                  {passwordError && (
                    <p className="text-xs sm:text-sm font-medium text-destructive">
                      {t(passwordError)}
                    </p>
                  )}

                  <Button
                    type="submit"
                    disabled={updatingPassword}
                    className="h-10 px-5 text-sm bg-[#197A22] hover:bg-[#115E19] text-white font-semibold w-full justify-center"
                  >
                    {updatingPassword
                      ? t("Updating...")
                      : t("Update Password & Re-Login")}
                  </Button>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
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