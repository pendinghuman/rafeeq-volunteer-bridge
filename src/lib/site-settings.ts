export interface SiteSettings {
  logoUrl: string;
  orgSubtitle: string;
  portalTitle: string;
  portalTagline: string;
  address: string;
  contactPhone: string;
  contactEmail: string;
  officialWebsite: string;
  officialWebsiteLabel: string;
  footerAbout: string;
}

const STORAGE_KEY = "rafeeq_site_settings_v1";
const DEFAULT_LOGO_URL = "/rafiq-logo.png";

function normalizePortalTitle(title: string): string {
  return title.replace(/\b(?:Rafeeq|Refeeq)\b/gi, (name) => {
    if (name === name.toUpperCase()) return "RAFIQ";
    if (name === name.toLowerCase()) return "rafiq";
    return "Rafiq";
  });
}

function normalizeLogoUrl(logoUrl?: string): string {
  const trimmed = logoUrl?.trim();
  if (
    !trimmed ||
    trimmed === "/favicon.png" ||
    trimmed.startsWith("data:image/")
  ) {
    return DEFAULT_LOGO_URL;
  }
  return trimmed;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  logoUrl: DEFAULT_LOGO_URL,
  orgSubtitle: "Jamiat Ulama-i-Hind",
  portalTitle: "RAFIQ",
  portalTagline: "Volunteer Bridge",
  address: "1, Bahadur Shah Zafar Marg, New Delhi - 110002",
  contactPhone: "011 23766599",
  contactEmail: "info@jamiatulamaihind.org",
  officialWebsite: "https://jamiat.org.in/",
  officialWebsiteLabel: "jamiat.org.in",
  footerAbout:
    "Dedicated to peace, national integration, disaster relief, education, legal aid, and grassroots community service across India.",
};

export function loadSiteSettings(): SiteSettings {
  if (typeof window === "undefined") return DEFAULT_SITE_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SiteSettings>;
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...parsed,
      portalTitle:
        typeof parsed.portalTitle === "string"
          ? normalizePortalTitle(parsed.portalTitle)
          : DEFAULT_SITE_SETTINGS.portalTitle,
      logoUrl: normalizeLogoUrl(parsed.logoUrl),
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export function saveSiteSettings(next: SiteSettings): void {
  if (typeof window === "undefined") return;
  const normalized: SiteSettings = {
    ...next,
    portalTitle: normalizePortalTitle(next.portalTitle),
    logoUrl: normalizeLogoUrl(next.logoUrl),
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  window.dispatchEvent(new Event("rafeeq-settings-updated"));
}

export function resetSiteSettings(): SiteSettings {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event("rafeeq-settings-updated"));
  }
  return DEFAULT_SITE_SETTINGS;
}