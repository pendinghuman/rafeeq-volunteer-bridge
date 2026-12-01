import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Globe,
  HandHeart,
  HeartHandshake,
  Loader2,
  MapPin,
  Phone,
  Scale,
  ShieldCheck,
  Users,
} from "lucide-react";

import { registerRafeeq } from "@/lib/rafeeq.functions";
import {
  PROFESSIONS,
  QUALIFICATIONS,
  rafeeqSchema,
} from "@/lib/rafeeq.schema";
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

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        title: "Rafeeq — National Volunteer Network | Jamiat Ulama-i-Hind",
      },
      {
        name: "description",
        content:
          "Join Rafeeq, the nationwide community service and volunteer initiative of Jamiat Ulama-i-Hind.",
      },
    ],
  }),
  component: RafeeqLandingPage,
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
  willingToContribute: "Yes" | "No";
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
  willingToContribute?: string;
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
  willingToContribute: "Yes",
};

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
  const [form, setForm] = useState<RafeeqFormDraft>(INITIAL_FORM);
  const [sameAsCalling, setSameAsCalling] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<RafeeqFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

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
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const pathKey = String(issue.path[0] ?? "");
        if (pathKey && !errs[pathKey]) {
          errs[pathKey] = issue.message;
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
          ? err.message
          : "Unable to submit your registration. Please try again.",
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
    <div className="min-h-screen flex flex-col bg-[#F8F9F7] text-slate-900">
      {/* Top Institutional Bar */}
      <div className="bg-[#073822] text-emerald-100 text-xs border-b border-emerald-900/60">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5 text-[#D4AF37]" />
              1, Bahadur Shah Zafar Marg, New Delhi - 110002
            </span>
            <a
              href="https://jamiat.org.in/"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1 hover:text-white transition-colors"
            >
              <Globe className="size-3.5 text-[#D4AF37]" />
              jamiat.org.in
            </a>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-emerald-200/90">Est. 1919 • Service to Humanity</span>
            <Link
              to="/dashboard"
              className="font-medium text-[#E6C65C] hover:underline"
            >
              Member Portal →
            </Link>
          </div>
        </div>
      </div>

      {/* Main Institutional Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#0B4F32] text-[#E6C65C] font-bold text-lg shadow-xs">
              JUH
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0B4F32]">
                Jamiat Ulama-i-Hind
              </p>
              <p
                className="text-lg font-bold leading-tight text-slate-900 sm:text-xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                RAFEEQ <span className="font-normal text-slate-500">| Volunteer Bridge</span>
              </p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-700">
            <a href="#about" className="hover:text-[#0B4F32] transition-colors">
              About Rafeeq
            </a>
            <a href="#initiatives" className="hover:text-[#0B4F32] transition-colors">
              Areas of Service
            </a>
            <a href="#how-it-works" className="hover:text-[#0B4F32] transition-colors">
              How It Works
            </a>
            <Link to="/dashboard" className="hover:text-[#0B4F32] transition-colors">
              Dashboard
            </Link>
          </nav>

          <a href="#register">
            <Button className="bg-[#0B4F32] hover:bg-[#083D26] text-white font-medium">
              Join as Volunteer
              <ArrowRight className="ml-1.5 size-4" />
            </Button>
          </a>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0B4F32] via-[#094229] to-[#052919] text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-20">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#073822]/80 px-3.5 py-1.5 text-xs font-medium text-[#F0D678]">
              <ShieldCheck className="size-4 text-[#D4AF37]" />
              Official Grassroots Volunteer Initiative • Jamiat Ulama-i-Hind
            </div>

            <h1
              className="text-3xl font-bold leading-tight tracking-tight sm:text-5xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Be a <span className="text-[#E6C65C]">Rafeeq</span> in Service of
              Your Community &amp; Nation
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-emerald-100/90 sm:text-lg">
              Rafeeq connects dedicated citizens, professionals, students, and
              social workers with local Jamiat Ulama-i-Hind units across every
              state, city, and neighbourhood mosque for rapid humanitarian relief,
              education, and civic welfare.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a href="#register">
                <Button
                  size="lg"
                  className="bg-[#D4AF37] hover:bg-[#C29D2B] text-slate-950 font-semibold px-6"
                >
                  Register as a Volunteer
                  <ArrowRight className="ml-2 size-4" />
                </Button>
              </a>
              <a href="#about">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-emerald-300/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
                >
                  Learn About the Mission
                </Button>
              </a>
            </div>
          </div>

          {/* Institutional Highlights Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-emerald-700/60 bg-[#073822]/90 p-6 shadow-xl backdrop-blur sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E6C65C]">
                Legacy &amp; Reach
              </p>
              <h2
                className="mt-1 text-xl font-semibold text-white"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Organised at the Mohalla &amp; Mosque Level
              </h2>
              <p className="mt-2 text-sm text-emerald-100/80">
                By mapping volunteers by pincode, area, and nearest mosque, local
                coordinators can mobilize trained hands within minutes during
                emergencies and welfare drives.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-emerald-800/80 pt-6">
                <div>
                  <p className="text-2xl font-bold text-[#E6C65C]">100+ Yrs</p>
                  <p className="text-xs text-emerald-200/80">
                    National Service Heritage
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#E6C65C]">28+ States</p>
                  <p className="text-xs text-emerald-200/80">
                    &amp; Union Territories Covered
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#E6C65C]">Mosque-Linked</p>
                  <p className="text-xs text-emerald-200/80">
                    Hyper-local Neighbourhood Units
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#E6C65C]">Skill-Based</p>
                  <p className="text-xs text-emerald-200/80">
                    Doctors, Lawyers, Teachers &amp; Youth
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B4F32]">
              About the Initiative
            </p>
            <h2
              className="text-2xl font-bold text-slate-900 sm:text-3xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Strengthening Community Resilience Through Organized Volunteering
            </h2>
            <p className="text-slate-600 leading-relaxed">
              <strong>Rafeeq</strong> (meaning <em>Companion</em>) is Jamiat
              Ulama-i-Hind’s structured volunteer registry designed to bring
              together compassionate individuals from every walk of life. Whether
              you are already an active JUH member or joining for the first time,
              your local presence and professional skills make a measurable
              difference.
            </p>
            <p className="text-slate-600 leading-relaxed">
              Every registration links your residential area, pincode, and
              nearest mosque with regional coordinators so relief work,
              educational mentoring, and community welfare reach the last mile
              without delay.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <Building2 className="size-6 text-[#0B4F32]" />
              <h3 className="mt-3 font-semibold text-slate-900">
                Local Unit Coordination
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Connect directly with your nearest mosque committee and city-level
                Jamiat volunteers.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <Users className="size-6 text-[#0B4F32]" />
              <h3 className="mt-3 font-semibold text-slate-900">
                Open to All Citizens
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Students, educators, healthcare workers, engineers, and business
                owners are all welcome.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <Phone className="size-6 text-[#0B4F32]" />
              <h3 className="mt-3 font-semibold text-slate-900">
                Direct WhatsApp Alerts
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Receive timely local welfare and relief mobilization updates in
                your district.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <ShieldCheck className="size-6 text-[#0B4F32]" />
              <h3 className="mt-3 font-semibold text-slate-900">
                Verified &amp; Protected Records
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Volunteer contact details are used strictly for Jamiat
                Ulama-i-Hind welfare coordination.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Areas of Service */}
      <section
        id="initiatives"
        className="border-y border-slate-200 bg-white py-14 lg:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B4F32]">
              Key Pillars of Service
            </p>
            <h2
              className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Where Rafeeq Volunteers Serve
            </h2>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
                  <h3 className="mt-4 text-base font-semibold text-slate-900">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-emerald-900/15 bg-emerald-50/60 p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B4F32]">
            Simple 3-Step Onboarding
          </p>
          <div className="mt-4 grid gap-6 md:grid-cols-3">
            <div className="flex gap-3.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#0B4F32] text-sm font-bold text-white">
                1
              </span>
              <div>
                <h3 className="font-semibold text-slate-900">
                  Complete the Volunteer Form
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Fill in your contact details, locality, nearest mosque, and
                  academic/professional background below.
                </p>
              </div>
            </div>
            <div className="flex gap-3.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#0B4F32] text-sm font-bold text-white">
                2
              </span>
              <div>
                <h3 className="font-semibold text-slate-900">
                  Local Unit Mapping
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Your profile is mapped to your city, pincode, and nearest
                  mosque coordination circle.
                </p>
              </div>
            </div>
            <div className="flex gap-3.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#0B4F32] text-sm font-bold text-white">
                3
              </span>
              <div>
                <h3 className="font-semibold text-slate-900">
                  Serve in Local Drives
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Participate in relief efforts, educational guidance, and
                  community service initiatives near you.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Volunteer Registration Form Section */}
      <section id="register" className="mx-auto w-full max-w-4xl px-4 pb-16 pt-4 sm:px-6">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
          <div className="border-b border-slate-200 bg-[#0B4F32] px-6 py-6 text-white sm:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E6C65C]">
              Volunteer Enrollment
            </p>
            <h2
              className="mt-1 text-2xl font-bold sm:text-3xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Rafeeq Volunteer Registration Form
            </h2>
            <p className="mt-1 text-sm text-emerald-100/90">
              Please fill in all 15 details accurately so our local unit can
              connect with you.
            </p>
          </div>

          <div className="p-6 sm:p-8">
            {submittedId ? (
              <div className="space-y-4 py-8 text-center">
                <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-[#0B4F32]">
                  <CheckCircle2 className="size-8" />
                </div>
                <h3
                  className="text-2xl font-bold text-slate-900"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  JazakAllah Khair! Registration Received
                </h3>
                <p className="mx-auto max-w-md text-sm text-slate-600">
                  Thank you, <strong>{form.fullName}</strong>. Your details have
                  been registered with the Jamiat Ulama-i-Hind Rafeeq Volunteer
                  Network for <strong>{form.city}, {form.state}</strong>.
                </p>
                <p className="text-xs text-slate-400">
                  Reference ID: <span className="font-mono">{submittedId}</span>
                </p>
                <div className="pt-3 flex flex-wrap justify-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleResetForAnother}
                  >
                    Register Another Volunteer
                  </Button>
                  <Link to="/dashboard">
                    <Button className="bg-[#0B4F32] hover:bg-[#083D26] text-white">
                      View Volunteer Dashboard
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-8" noValidate>
                {/* Group 1: Personal & Contact Information */}
                <div className="space-y-4">
                  <h3 className="border-b border-slate-200 pb-2 text-sm font-semibold uppercase tracking-wider text-[#0B4F32]">
                    1. Personal &amp; Contact Information
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="fullName">1. Full Name *</Label>
                      <Input
                        id="fullName"
                        placeholder="Enter your full name"
                        value={form.fullName}
                        onChange={(e) => updateField("fullName", e.target.value)}
                      />
                      {fieldErrors.fullName && (
                        <p className="text-xs text-destructive">{fieldErrors.fullName}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="email">2. Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="name@example.com"
                        value={form.email}
                        onChange={(e) => updateField("email", e.target.value)}
                      />
                      {fieldErrors.email && (
                        <p className="text-xs text-destructive">{fieldErrors.email}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="dob">3. Date of Birth *</Label>
                      <Input
                        id="dob"
                        type="date"
                        value={form.dob}
                        onChange={(e) => updateField("dob", e.target.value)}
                      />
                      {fieldErrors.dob && (
                        <p className="text-xs text-destructive">{fieldErrors.dob}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="callingPhone">4. Calling Phone Number *</Label>
                      <Input
                        id="callingPhone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={form.callingPhone}
                        onChange={(e) => updateField("callingPhone", e.target.value)}
                      />
                      {fieldErrors.callingPhone && (
                        <p className="text-xs text-destructive">
                          {fieldErrors.callingPhone}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="whatsappPhone">5. WhatsApp Number *</Label>
                        <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={sameAsCalling}
                            onChange={(e) =>
                              handleSameAsCallingToggle(e.target.checked)
                            }
                            className="rounded border-slate-300"
                          />
                          Same as calling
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
                      />
                      {fieldErrors.whatsappPhone && (
                        <p className="text-xs text-destructive">
                          {fieldErrors.whatsappPhone}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Group 2: Location & Nearest Mosque */}
                <div className="space-y-4">
                  <h3 className="border-b border-slate-200 pb-2 text-sm font-semibold uppercase tracking-wider text-[#0B4F32]">
                    2. Residential Address &amp; Nearest Mosque
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label>6. State / Union Territory *</Label>
                      <Select
                        value={form.state}
                        onValueChange={(val) => updateField("state", val)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select your state" />
                        </SelectTrigger>
                        <SelectContent>
                          {INDIAN_STATES.map((st) => (
                            <SelectItem key={st} value={st}>
                              {st}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {fieldErrors.state && (
                        <p className="text-xs text-destructive">{fieldErrors.state}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="city">7. City / District *</Label>
                      <Input
                        id="city"
                        placeholder="e.g., Bengaluru, New Delhi, Lucknow"
                        value={form.city}
                        onChange={(e) => updateField("city", e.target.value)}
                      />
                      {fieldErrors.city && (
                        <p className="text-xs text-destructive">{fieldErrors.city}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="pincode">8. Pincode *</Label>
                      <Input
                        id="pincode"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="6-digit pincode"
                        value={form.pincode}
                        onChange={(e) => updateField("pincode", e.target.value)}
                      />
                      {fieldErrors.pincode && (
                        <p className="text-xs text-destructive">{fieldErrors.pincode}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="areaName">9. Area / Locality Name *</Label>
                      <Input
                        id="areaName"
                        placeholder="e.g., Shivajinagar, Okhla"
                        value={form.areaName}
                        onChange={(e) => updateField("areaName", e.target.value)}
                      />
                      {fieldErrors.areaName && (
                        <p className="text-xs text-destructive">{fieldErrors.areaName}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="streetName">10. Street / Mohalla Name *</Label>
                      <Input
                        id="streetName"
                        placeholder="House / Street / Landmark"
                        value={form.streetName}
                        onChange={(e) => updateField("streetName", e.target.value)}
                      />
                      {fieldErrors.streetName && (
                        <p className="text-xs text-destructive">
                          {fieldErrors.streetName}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="nearestMosque">11. Nearest Mosque *</Label>
                      <Input
                        id="nearestMosque"
                        placeholder="Name of your nearest Masjid"
                        value={form.nearestMosque}
                        onChange={(e) =>
                          updateField("nearestMosque", e.target.value)
                        }
                      />
                      {fieldErrors.nearestMosque && (
                        <p className="text-xs text-destructive">
                          {fieldErrors.nearestMosque}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Group 3: Membership, Profession & Contribution */}
                <div className="space-y-4">
                  <h3 className="border-b border-slate-200 pb-2 text-sm font-semibold uppercase tracking-wider text-[#0B4F32]">
                    3. Membership, Profession &amp; Contribution
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label>12. Are you an existing JUH Member? *</Label>
                      <Select
                        value={form.isExistingJuhMember}
                        onValueChange={(val: "Yes" | "No") =>
                          updateField("isExistingJuhMember", val)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Yes">Yes</SelectItem>
                          <SelectItem value="No">No</SelectItem>
                        </SelectContent>
                      </Select>
                      {fieldErrors.isExistingJuhMember && (
                        <p className="text-xs text-destructive">
                          {fieldErrors.isExistingJuhMember}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label>13. Profession *</Label>
                      <Select
                        value={form.profession}
                        onValueChange={(val) => updateField("profession", val)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select your profession" />
                        </SelectTrigger>
                        <SelectContent>
                          {PROFESSIONS.map((prof) => (
                            <SelectItem key={prof} value={prof}>
                              {prof}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {fieldErrors.profession && (
                        <p className="text-xs text-destructive">
                          {fieldErrors.profession}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label>14. Highest Qualification *</Label>
                      <Select
                        value={form.qualification}
                        onValueChange={(val) => updateField("qualification", val)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select your qualification" />
                        </SelectTrigger>
                        <SelectContent>
                          {QUALIFICATIONS.map((qual) => (
                            <SelectItem key={qual} value={qual}>
                              {qual}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {fieldErrors.qualification && (
                        <p className="text-xs text-destructive">
                          {fieldErrors.qualification}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label>15. Willing to Contribute Time / Skills? *</Label>
                      <Select
                        value={form.willingToContribute}
                        onValueChange={(val: "Yes" | "No") =>
                          updateField("willingToContribute", val)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Yes">Yes</SelectItem>
                          <SelectItem value="No">No</SelectItem>
                        </SelectContent>
                      </Select>
                      {fieldErrors.willingToContribute && (
                        <p className="text-xs text-destructive">
                          {fieldErrors.willingToContribute}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {submitError && (
                  <p
                    role="alert"
                    className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive"
                  >
                    {submitError}
                  </p>
                )}

                <Button
                  type="submit"
                  size="lg"
                  disabled={submitting}
                  className="w-full bg-[#0B4F32] hover:bg-[#083D26] text-white font-semibold text-base"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 size-4 animate-spin" />
                      Submitting Registration...
                    </>
                  ) : (
                    "Submit Rafeeq Volunteer Registration"
                  )}
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Institutional Footer */}
      <footer className="mt-auto bg-[#073822] text-emerald-100/85 border-t border-emerald-900">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E6C65C]">
              Jamiat Ulama-i-Hind
            </p>
            <h3
              className="mt-1 text-lg font-bold text-white"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Rafeeq Volunteer Network
            </h3>
            <p className="mt-2 text-sm text-emerald-200/80">
              Dedicated to peace, national integration, disaster relief,
              education, and grassroots community service across India.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Quick Links</h4>
            <ul className="mt-2 space-y-1.5 text-sm">
              <li>
                <a href="#about" className="hover:text-white">
                  About Rafeeq
                </a>
              </li>
              <li>
                <a href="#initiatives" className="hover:text-white">
                  Areas of Service
                </a>
              </li>
              <li>
                <a href="#register" className="hover:text-white">
                  Volunteer Registration
                </a>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white">
                  Volunteer Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">
              Central Office &amp; Official Portal
            </h4>
            <p className="mt-2 text-sm text-emerald-200/80">
              1, Bahadur Shah Zafar Marg,
              <br />
              New Delhi - 110002, India
            </p>
            <a
              href="https://jamiat.org.in/"
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-block text-sm font-medium text-[#E6C65C] hover:underline"
            >
              Visit Official Website (jamiat.org.in) →
            </a>
          </div>
        </div>
        <div className="border-t border-emerald-900/80 py-4 text-center text-xs text-emerald-300/70">
          © {new Date().getFullYear()} Jamiat Ulama-i-Hind — Rafeeq Volunteer
          Initiative. All rights reserved.
        </div>
      </footer>
    </div>
  );
}