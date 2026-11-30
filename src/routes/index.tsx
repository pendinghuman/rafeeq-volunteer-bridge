import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { registerRafeeq } from "@/lib/rafeeq.functions";
import { rafeeqSchema, SERVICE_AREAS, type RafeeqFormInput } from "@/lib/rafeeq.schema";

const INITIAL_VALUES: RafeeqFormInput = {
  fullName: "",
  phone: "",
  email: "",
  city: "",
  state: "",
  serviceArea: "General Volunteer (Rafeeq)",
  notes: "",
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
    <main className="min-h-screen bg-background px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-xl">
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
            <div className="py-6 text-center">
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
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  name="fullName"
                  autoComplete="name"
                  placeholder="e.g. Mohammad Tariq"
                  value={values.fullName}
                  onChange={(e) => updateField("fullName", e.target.value)}
                  aria-invalid={Boolean(fieldErrors.fullName)}
                />
                {fieldErrors.fullName && (
                  <p className="text-sm text-destructive">{fieldErrors.fullName}</p>
                )}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Mobile Number *</Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+91 98765 43210"
                    value={values.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    aria-invalid={Boolean(fieldErrors.phone)}
                  />
                  {fieldErrors.phone && (
                    <p className="text-sm text-destructive">{fieldErrors.phone}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="email">Email Address (Optional)</Label>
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
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="city">City / District *</Label>
                  <Input
                    id="city"
                    name="city"
                    autoComplete="address-level2"
                    placeholder="e.g. New Delhi"
                    value={values.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    aria-invalid={Boolean(fieldErrors.city)}
                  />
                  {fieldErrors.city && (
                    <p className="text-sm text-destructive">{fieldErrors.city}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="state">State *</Label>
                  <Input
                    id="state"
                    name="state"
                    autoComplete="address-level1"
                    placeholder="e.g. Delhi"
                    value={values.state}
                    onChange={(e) => updateField("state", e.target.value)}
                    aria-invalid={Boolean(fieldErrors.state)}
                  />
                  {fieldErrors.state && (
                    <p className="text-sm text-destructive">{fieldErrors.state}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="serviceArea">Area of Service *</Label>
                <Select
                  value={values.serviceArea}
                  onValueChange={(val) =>
                    updateField("serviceArea", val as RafeeqFormInput["serviceArea"])
                  }
                >
                  <SelectTrigger id="serviceArea" aria-invalid={Boolean(fieldErrors.serviceArea)}>
                    <SelectValue placeholder="Select an area of service" />
                  </SelectTrigger>
                  <SelectContent>
                    {SERVICE_AREAS.map((area) => (
                      <SelectItem key={area} value={area}>
                        {area}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldErrors.serviceArea && (
                  <p className="text-sm text-destructive">{fieldErrors.serviceArea}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="notes">Skills or Availability (Optional)</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  rows={3}
                  placeholder="Share any relevant skills, languages, or days you are available."
                  value={values.notes}
                  onChange={(e) => updateField("notes", e.target.value)}
                  aria-invalid={Boolean(fieldErrors.notes)}
                />
                {fieldErrors.notes && (
                  <p className="text-sm text-destructive">{fieldErrors.notes}</p>
                )}
              </div>

              {submitError && (
                <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {submitError}
                </p>
              )}

              <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                {submitting ? "Submitting..." : "Register as Rafeeq"}
              </Button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
