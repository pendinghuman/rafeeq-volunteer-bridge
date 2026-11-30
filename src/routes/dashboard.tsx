import { useEffect, useMemo, useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { format } from "date-fns";
import {
  Download,
  ExternalLink,
  Loader2,
  LogOut,
  MapPin,
  RefreshCw,
  Search,
  UserCheck,
  Users,
} from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { getRafeeqRegistrations, type RafeeqRegistration } from "@/lib/rafeeq.functions";
import { PROFESSIONS } from "@/lib/rafeeq.schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [{ title: "Member Dashboard — Rafeeq (Jamiat Ulama-i-Hind)" }],
  }),
  component: MemberDashboardPage,
});

function MemberDashboardPage() {
  const navigate = useNavigate();
  const [memberEmail, setMemberEmail] = useState<string | null>(null);
  const [registrations, setRegistrations] = useState<RafeeqRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [professionFilter, setProfessionFilter] = useState<string>("ALL");
  const [juhFilter, setJuhFilter] = useState<string>("ALL");

  async function loadData() {
    setLoading(true);
    setErrorMsg(null);
    try {
      const rows = await getRafeeqRegistrations();
      setRegistrations(rows);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load registrations.";
      if (message.toLowerCase().includes("unauthorized")) {
        await supabase.auth.signOut();
        navigate({ to: "/login" });
        return;
      }
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return;
      if (!session) {
        navigate({ to: "/login" });
        return;
      }
      setMemberEmail(session.user.email ?? "Member");
      loadData();
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        navigate({ to: "/login" });
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [navigate]);

  const filteredRegistrations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return registrations.filter((item) => {
      if (professionFilter !== "ALL" && item.profession !== professionFilter) return false;
      if (juhFilter === "YES" && !item.is_existing_juh_member) return false;
      if (juhFilter === "NO" && item.is_existing_juh_member) return false;
      if (!q) return true;

      return (
        item.full_name.toLowerCase().includes(q) ||
        (item.email ?? "").toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        (item.whatsapp_phone ?? "").toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.state.toLowerCase().includes(q) ||
        (item.pincode ?? "").toLowerCase().includes(q) ||
        (item.area_name ?? "").toLowerCase().includes(q) ||
        (item.nearest_mosque ?? "").toLowerCase().includes(q)
      );
    });
  }, [registrations, searchQuery, professionFilter, juhFilter]);

  const stats = useMemo(() => {
    const existingMembers = registrations.filter((r) => r.is_existing_juh_member).length;
    const citiesCount = new Set(registrations.map((r) => r.city.trim().toLowerCase())).size;
    return { existingMembers, citiesCount };
  }, [registrations]);

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate({ to: "/login" });
  }

  function handleExportCsv() {
    if (filteredRegistrations.length === 0) return;

    const headers = [
      "Name",
      "Email",
      "DOB",
      "Calling Phone",
      "WhatsApp Phone",
      "State",
      "City",
      "Pincode",
      "Area Name",
      "Street Name",
      "Nearest Mosque",
      "Existing JUH Member",
      "Profession",
      "Qualification",
      "Willing to Contribute",
      "Submitted At",
    ];

    const escapeCsv = (val: string | null | undefined) =>
      `"${(val ?? "").replace(/"/g, '""')}"`;

    const csvRows = [
      headers.join(","),
      ...filteredRegistrations.map((r) =>
        [
          escapeCsv(r.full_name),
          escapeCsv(r.email),
          escapeCsv(r.dob),
          escapeCsv(r.phone),
          escapeCsv(r.whatsapp_phone),
          escapeCsv(r.state),
          escapeCsv(r.city),
          escapeCsv(r.pincode),
          escapeCsv(r.area_name),
          escapeCsv(r.street_name),
          escapeCsv(r.nearest_mosque),
          escapeCsv(r.is_existing_juh_member ? "Yes" : "No"),
          escapeCsv(r.profession),
          escapeCsv(r.qualification),
          escapeCsv(r.willing_to_contribute ? "Yes" : "No"),
          escapeCsv(format(new Date(r.created_at), "yyyy-MM-dd HH:mm")),
        ].join(","),
      ),
    ];

    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `rafeeq-volunteers-${format(new Date(), "yyyy-MM-dd")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Jamiat Ulama-i-Hind
            </p>
            <h1
              className="text-xl font-semibold text-foreground sm:text-2xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Rafeeq Member Dashboard
            </h1>
            <p className="text-xs text-muted-foreground">Signed in as {memberEmail}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link to="/" target="_blank">
                <ExternalLink className="mr-1.5 size-4" />
                Public Form
              </Link>
            </Button>
            <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
              <RefreshCw className={`mr-1.5 size-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button variant="destructive" size="sm" onClick={handleLogout}>
              <LogOut className="mr-1.5 size-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Total Registrations</span>
              <Users className="size-4 text-primary" />
            </div>
            <p className="mt-2 text-3xl font-semibold text-foreground">{registrations.length}</p>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Existing JUH Members</span>
              <UserCheck className="size-4 text-primary" />
            </div>
            <p className="mt-2 text-3xl font-semibold text-foreground">{stats.existingMembers}</p>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Cities Covered</span>
              <MapPin className="size-4 text-primary" />
            </div>
            <p className="mt-2 text-3xl font-semibold text-foreground">{stats.citiesCount}</p>
          </div>
        </div>

        <section className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                <Input
                  placeholder="Search name, phone, city, pincode, area, or mosque..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              <Select value={professionFilter} onValueChange={setProfessionFilter}>
                <SelectTrigger className="w-full sm:w-[220px]">
                  <SelectValue placeholder="All Professions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Professions</SelectItem>
                  {PROFESSIONS.map((prof) => (
                    <SelectItem key={prof} value={prof}>
                      {prof}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={juhFilter} onValueChange={setJuhFilter}>
                <SelectTrigger className="w-full sm:w-[190px]">
                  <SelectValue placeholder="JUH Membership" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All (JUH Member)</SelectItem>
                  <SelectItem value="YES">Existing JUH: Yes</SelectItem>
                  <SelectItem value="NO">Existing JUH: No</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              variant="secondary"
              onClick={handleExportCsv}
              disabled={filteredRegistrations.length === 0}
            >
              <Download className="mr-1.5 size-4" />
              Export CSV ({filteredRegistrations.length})
            </Button>
          </div>

          {errorMsg && (
            <p className="mb-4 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {errorMsg}
            </p>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="mr-2 size-5 animate-spin" />
              Loading volunteer details...
            </div>
          ) : filteredRegistrations.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              No volunteer records found.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name & DOB</TableHead>
                    <TableHead>Calling / WhatsApp</TableHead>
                    <TableHead>Address & Pincode</TableHead>
                    <TableHead>Nearest Mosque</TableHead>
                    <TableHead>Profession & Qualification</TableHead>
                    <TableHead>JUH Member</TableHead>
                    <TableHead>Willing to Contribute</TableHead>
                    <TableHead>Submitted</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRegistrations.map((person) => {
                    const waDigits = (person.whatsapp_phone || person.phone).replace(/\D/g, "");
                    return (
                      <TableRow key={person.id}>
                        <TableCell className="align-top whitespace-nowrap">
                          <div className="font-medium text-foreground">{person.full_name}</div>
                          {person.email && (
                            <div className="text-xs text-muted-foreground">{person.email}</div>
                          )}
                          {person.dob && (
                            <div className="text-xs text-muted-foreground">DOB: {person.dob}</div>
                          )}
                        </TableCell>

                        <TableCell className="align-top whitespace-nowrap">
                          <div className="text-sm">Call: {person.phone}</div>
                          {person.whatsapp_phone && (
                            <a
                              href={`https://wa.me/${waDigits}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs font-medium text-primary hover:underline"
                            >
                              WA: {person.whatsapp_phone}
                            </a>
                          )}
                        </TableCell>

                        <TableCell className="align-top min-w-[200px]">
                          <div className="text-sm">
                            {[person.street_name, person.area_name].filter(Boolean).join(", ")}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {person.city}, {person.state}
                            {person.pincode ? ` - ${person.pincode}` : ""}
                          </div>
                        </TableCell>

                        <TableCell className="align-top whitespace-nowrap">
                          {person.nearest_mosque || "—"}
                        </TableCell>

                        <TableCell className="align-top min-w-[180px]">
                          <div className="text-sm font-medium">{person.profession || "—"}</div>
                          <div className="text-xs text-muted-foreground">
                            {person.qualification || "—"}
                          </div>
                        </TableCell>

                        <TableCell className="align-top">
                          <Badge variant={person.is_existing_juh_member ? "default" : "secondary"}>
                            {person.is_existing_juh_member ? "Yes" : "No"}
                          </Badge>
                        </TableCell>

                        <TableCell className="align-top">
                          <Badge variant={person.willing_to_contribute ? "default" : "outline"}>
                            {person.willing_to_contribute ? "Yes" : "No"}
                          </Badge>
                        </TableCell>

                        <TableCell className="align-top whitespace-nowrap text-xs text-muted-foreground">
                          {format(new Date(person.created_at), "dd MMM yyyy, hh:mm a")}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}