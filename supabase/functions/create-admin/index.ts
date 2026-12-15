// @ts-nocheck
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const PRODUCTION_SITE_URL = "https://rafiq.org.in";

const BLOCKED_EMAIL_DOMAINS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "invalid.com",
  "localhost",
  "mailinator.com",
  "guerrillamail.com",
  "tempmail.com",
  "10minutemail.com",
  "yopmail.com",
  "trashmail.com",
]);

function isValidVerifiedEmail(email: string): boolean {
  if (!email || email.length > 254 || email.includes("..")) return false;
  const emailRegex =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  if (!emailRegex.test(email)) return false;

  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  const tld = domain.split(".").pop() ?? "";
  if (tld.length < 2 || BLOCKED_EMAIL_DOMAINS.has(domain)) return false;

  return true;
}

function resolveSafeRedirectUrl(requestedRedirect: string): string {
  try {
    const parsed = new URL(requestedRedirect);
    if (
      parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1" ||
      parsed.hostname === "rafiq.org.in" ||
      parsed.hostname === "www.rafiq.org.in"
    ) {
      return `${parsed.origin}/set-password`;
    }
  } catch {
    // Fall through to production URL
  }
  return `${PRODUCTION_SITE_URL}/set-password`;
}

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

    const { data: callerRole, error: roleError } = await adminClient
      .from("portal_roles")
      .select("role")
      .eq("user_id", caller.id)
      .maybeSingle();

    if (roleError || callerRole?.role !== "super_admin") {
      return jsonResponse(
        { error: "Forbidden: Only the Super Admin can manage Admin users." },
        403,
      );
    }

    const body = await req.json();
    const action = String(body?.action ?? "invite").trim();

    // --- DELETE ADMIN ACTION (Super Admin protected) ---
    if (action === "delete") {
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
          { error: "Forbidden: Super Admin accounts are protected." },
          403,
        );
      }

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
    }

    // --- INVITE ADMIN ACTION ---
    const email = String(body?.email ?? "")
      .trim()
      .toLowerCase();
    const redirectTo = resolveSafeRedirectUrl(
      String(body?.redirectTo ?? "").trim(),
    );

    if (!isValidVerifiedEmail(email)) {
      return jsonResponse(
        {
          error:
            "Please enter a real, valid email address (disposable or test domains are not allowed).",
        },
        400,
      );
    }

    const { data: invited, error: inviteError } =
      await adminClient.auth.admin.inviteUserByEmail(email, {
        redirectTo,
      });

    if (inviteError || !invited.user) {
      return jsonResponse(
        { error: inviteError?.message || "Failed to send Admin invite email." },
        400,
      );
    }

    const { error: upsertRoleError } = await adminClient
      .from("portal_roles")
      .upsert(
        {
          user_id: invited.user.id,
          email,
          role: "admin",
        },
        { onConflict: "user_id" },
      );

    if (upsertRoleError) {
      return jsonResponse({ error: upsertRoleError.message }, 400);
    }

    return jsonResponse(
      {
        success: true,
        user_id: invited.user.id,
        email,
        role: "admin",
        redirectTo,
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