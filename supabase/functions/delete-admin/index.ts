// @ts-nocheck
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      return jsonResponse(
        { error: "Server configuration missing Supabase environment keys." },
        500,
      );
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return jsonResponse({ error: "Missing authorization header." }, 401);
    }

    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user: caller },
      error: userError,
    } = await callerClient.auth.getUser();

    if (userError || !caller) {
      return jsonResponse({ error: "Invalid or expired session." }, 401);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    // 1. Verify caller is Super Admin
    const { data: callerRole, error: roleError } = await adminClient
      .from("portal_roles")
      .select("role")
      .eq("user_id", caller.id)
      .maybeSingle();

    if (roleError || callerRole?.role !== "super_admin") {
      return jsonResponse(
        { error: "Forbidden: Only the Super Admin can delete Admin accounts." },
        403,
      );
    }

    const body = await req.json();
    const targetUserId = String(body?.user_id ?? "").trim();

    if (!targetUserId) {
      return jsonResponse({ error: "Target user ID is required." }, 400);
    }

    if (targetUserId === caller.id) {
      return jsonResponse(
        { error: "Super Admin account cannot be deleted." },
        403,
      );
    }

    // 2. Verify target account exists and is strictly 'admin' (never 'super_admin')
    const { data: targetRole, error: targetRoleErr } = await adminClient
      .from("portal_roles")
      .select("user_id, email, role")
      .eq("user_id", targetUserId)
      .maybeSingle();

    if (targetRoleErr || !targetRole) {
      return jsonResponse({ error: "Target Admin account not found." }, 404);
    }

    if (targetRole.role === "super_admin") {
      return jsonResponse(
        { error: "Forbidden: Super Admin accounts cannot be deleted or modified." },
        403,
      );
    }

    // 3. Remove from portal_roles and delete from Supabase Auth
    const { error: deleteRoleError } = await adminClient
      .from("portal_roles")
      .delete()
      .eq("user_id", targetUserId)
      .eq("role", "admin");

    if (deleteRoleError) {
      return jsonResponse({ error: deleteRoleError.message }, 400);
    }

    const { error: deleteAuthError } =
      await adminClient.auth.admin.deleteUser(targetUserId);

    if (deleteAuthError) {
      return jsonResponse({ error: deleteAuthError.message }, 400);
    }

    return jsonResponse(
      {
        success: true,
        deleted_user_id: targetUserId,
        deleted_email: targetRole.email,
      },
      200,
    );
  } catch (err) {
    return jsonResponse(
      {
        error: err instanceof Error ? err.message : "Unexpected server error.",
      },
      500,
    );
  }
});