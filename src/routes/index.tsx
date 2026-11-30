import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2 } from "lucide-react";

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
import { registerRafeeq } from "@/lib/rafeeq.functions";
import {
  PROFESSIONS,
  QUALIFICATIONS,
  rafeeqSchema,
  type RafeeqFormInput,
} from "@/lib/rafeeq.schema";

const INITIAL_VALUES: RafeeqFormInput = {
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
  profession: "Student",
  qualification: "Undergraduate (BA / BSc / BCom / BCA / BBA / BE / BTech)",
  willingToContribute: "Yes",
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Rafeeq Registration — Jamiat Ulama-i-Hind" },
      {
        name: "description",
        content: "Register as a Rafeeq volunteer with Jamiat Ulama-i-Hind.",
      },
      { property: "og:title", content: "Rafeeq Registration — Jamiat Ulama-i-Hind" },
      {
        property: "og:description",
        content: "Register as a Rafeeq volunteer with Jamiat Ulama-i-Hind.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const submitRegistration = useServerFn(registerRafeeq);
  const [values, setValues] = useState<RafeeqFormInput>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof RafeeqFormInput, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  function updateField<K extends keyof RafeeqFormInput>(key: K, value: RafeeqFormInput[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError(null);

    const parsed = rafeeqSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof RafeeqFormInput, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof RafeeqFormInput | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      await submitRegistration({ data: parsed.data });
      setSubmittedName(parsed.data.fullName);
      setValues(INITIAL_VALUES);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Something went wrong while saving your registration. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-background px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-2xl">
        <header className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Jamiat Ulama-i-Hind
          </p>
          <h1
            className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Rafeeq Volunteer Registration
          </h1>
          <p className="mt-2 text-base text-muted-foreground">
            Join as a Rafeeq to support community welfare, relief, and service initiatives.
          </p>
        </header>

        <section className="rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
          {submittedName ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto size-11 text-primary" aria-hidden="true" />
              <h2
                className="mt-4 text-2xl font-semibold text-foreground"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Registration Received
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Thank you, {submittedName}. Your Rafeeq volunteer details have been recorded.
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-6"
                onClick={() => setSubmittedName(null)}
              >
                Register another Rafeeq
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {/* Personal & Contact Details */}
              <div className="space-y-4">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Personal & Contact Details
                </h2>

                <div className="space-y-1.5">
                  <Label htmlFor="fullName">Name *</Label>
                  <Input
                    id="fullName"
                    name="fullName"
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={values.fullName}
                    onChange={(e) => updateField("fullName", e.target.value)}
                    aria-invalid={Boolean(fieldErrors.fullName)}
                  />
                  {fieldErrors.fullName && (
                    <p className="text-sm text-destructive">{fieldErrors.fullName}</p>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="name@example.com"
                      value={values.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      aria-invalid={Boolean(fieldErrors.email)}
                    />
                    {fieldErrors.email && (
                      <p className="text-sm text-destructive">{fieldErrors.email}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="dob">DOB *</Label>
                    <Input
                      id="dob"
                      name="dob"
                      type="date"
                      max={new Date().toISOString().split("T")[0]}
                      value={values.dob}
                      onChange={(e) => updateField("dob", e.target.value)}
                      aria-invalid={Boolean(fieldErrors.dob)}
                    />
                    {fieldErrors.dob && (
                      <p className="text-sm text-destructive">{fieldErrors.dob}</p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="callingPhone">Phone No (Calling) *</Label>
                    <Input
                      id="callingPhone"
                      name="callingPhone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+91 98765 43210"
                      value={values.callingPhone}
                      onChange={(e) => updateField("callingPhone", e.target.value)}
                      aria-invalid={Boolean(fieldErrors.callingPhone)}
                    />
                    {fieldErrors.callingPhone && (
                      <p className="text-sm text-destructive">{fieldErrors.callingPhone}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="whatsappPhone">Phone No (Whatsapp) *</Label>
                      {values.callingPhone && values.whatsappPhone !== values.callingPhone && (
                        <button
                          type="button"
                          onClick={() => updateField("whatsappPhone", values.callingPhone)}
                          className="text-xs font-medium text-primary hover:underline"
                        >
                          Same as calling
                        </button>
                      )}
                    </div>
                    <Input
                      id="whatsappPhone"
                      name="whatsappPhone"
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={values.whatsappPhone}
                      onChange={(e) => updateField("whatsappPhone", e.target.value)}
                      aria-invalid={Boolean(fieldErrors.whatsappPhone)}
                    />
                    {fieldErrors.whatsappPhone && (
                      <p className="text-sm text-destructive">{fieldErrors.whatsappPhone}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Address & Mosque */}
              <div className="space-y-4 border-t border-border pt-5">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Address & Nearest Mosque
                </h2>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="state">State *</Label>
                    <Input
                      id="state"
                      name="state"
                      autoComplete="address-level1"
                      placeholder="e.g. Karnataka"
                      value={values.state}
                      onChange={(e) => updateField("state", e.target.value)}
                      aria-invalid={Boolean(fieldErrors.state)}
                    />
                    {fieldErrors.state && (
                      <p className="text-sm text-destructive">{fieldErrors.state}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      name="city"
                      autoComplete="address-level2"
                      placeholder="e.g. Bengaluru"
                      value={values.city}
                      onChange={(e) => updateField("city", e.target.value)}
                      aria-invalid={Boolean(fieldErrors.city)}
                    />
                    {fieldErrors.city && (
                      <p className="text-sm text-destructive">{fieldErrors.city}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="pincode">Pincode *</Label>
                    <Input
                      id="pincode"
                      name="pincode"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="560001"
                      value={values.pincode}
                      onChange={(e) => updateField("pincode", e.target.value.replace(/\D/g, ""))}
                      aria-invalid={Boolean(fieldErrors.pincode)}
                    />
                    {fieldErrors.pincode && (
                      <p className="text-sm text-destructive">{fieldErrors.pincode}</p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="areaName">Area Name *</Label>
                    <Input
                      id="areaName"
                      name="areaName"
                      placeholder="e.g. Frazer Town"
                      value={values.areaName}
                      onChange={(e) => updateField("areaName", e.target.value)}
                      aria-invalid={Boolean(fieldErrors.areaName)}
                    />
                    {fieldErrors.areaName && (
                      <p className="text-sm text-destructive">{fieldErrors.areaName}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="streetName">Street Name *</Label>
                    <Input
                      id="streetName"
                      name="streetName"
                      placeholder="e.g. Mosque Road"
                      value={values.streetName}
                      onChange={(e) => updateField("streetName", e.target.value)}
                      aria-invalid={Boolean(fieldErrors.streetName)}
                    />
                    {fieldErrors.streetName && (
                      <p className="text-sm text-destructive">{fieldErrors.streetName}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="nearestMosque">Mosque Name (Nearest) *</Label>
                  <Input
                    id="nearestMosque"
                    name="nearestMosque"
                    placeholder="Enter nearest mosque name"
                    value={values.nearestMosque}
                    onChange={(e) => updateField("nearestMosque", e.target.value)}
                    aria-invalid={Boolean(fieldErrors.nearestMosque)}
                  />
                  {fieldErrors.nearestMosque && (
                    <p className="text-sm text-destructive">{fieldErrors.nearestMosque}</p>
                  )}
                </div>
              </div>

              {/* Background & Welfare */}
              <div className="space-y-4 border-t border-border pt-5">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Background & Welfare Commitment
                </h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="profession">Profession *</Label>
                    <Select
                      value={values.profession}
                      onValueChange={(val) =>
                        updateField("profession", val as RafeeqFormInput["profession"])
                      }
                    >
                      <SelectTrigger id="profession" aria-invalid={Boolean(fieldErrors.profession)}>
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
                      <p className="text-sm text-destructive">{fieldErrors.profession}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="qualification">Qualifications *</Label>
                    <Select
                      value={values.qualification}
                      onValueChange={(val) =>
                        updateField("qualification", val as RafeeqFormInput["qualification"])
                      }
                    >
                      <SelectTrigger
                        id="qualification"
                        aria-invalid={Boolean(fieldErrors.qualification)}
                      >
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
                      <p className="text-sm text-destructive">{fieldErrors.qualification}</p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Are you existing member of JUH? *</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {(["Yes", "No"] as const).map((option) => (
                        <Button
                          key={option}
                          type="button"
                          variant={values.isExistingJuhMember === option ? "default" : "outline"}
                          onClick={() => updateField("isExistingJuhMember", option)}
                          className="w-full"
                        >
                          {option}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Are you willing to contribute your time for the welfare? *</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {(["Yes", "No"] as const).map((option) => (
                        <Button
                          key={option}
                          type="button"
                          variant={values.willingToContribute === option ? "default" : "outline"}
                          onClick={() => updateField("willingToContribute", option)}
                          className="w-full"
                        >
                          {option}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {submitError && (
                <p
                  role="alert"
                  className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
                >
                  {submitError}
                </p>
              )}

              <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                {submitting ? "Submitting..." : "Register as Rafeeq"}
              </Button>
            </form>
          )}
        </section>
        
        <footer className="mt-6 flex items-center justify-between text-xs text-muted-foreground">
          <span>Jamiat Ulama-i-Hind — Rafeeq Initiative</span>
          <Link
            to="/login"
            className="font-medium hover:text-foreground underline-offset-4 hover:underline"
          >
            Member Login
          </Link>
        </footer>
      </div>
    </main>
  );
}