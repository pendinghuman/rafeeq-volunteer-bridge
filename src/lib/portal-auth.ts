import { supabase } from "@/integrations/supabase/client";

export type PortalRole = "super_admin" | "admin";

interface PortalRoleRow {
  role: string;
}

export async function getCurrentAuthorizedRole(
  userId: string,
): Promise<PortalRole | null> {
  const { data, error } = await (supabase as any)
    .from("portal_roles")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();

  const row = data as PortalRoleRow | null;

  if (error || !row) {
    return null;
  }

  if (row.role === "super_admin" || row.role === "admin") {
    return row.role;
  }

  return null;
}