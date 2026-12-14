// @ts-nocheck
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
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
      return jsonResponse({ error: "Server configuration missing Supabase environment keys." }, 500);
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
      return jsonResponse({ error: "Forbidden: Only the Super Admin can create Admin users." }, 403);
    }

    const body = await req.json();
    const email = String(body?.email ?? "")
      .trim()
      .toLowerCase();
    const password = String(body?.password ?? "");

    if (!email || !email.includes("@") || password.length < 8) {
      return jsonResponse(
        {
          error: "A valid email and a password of at least 8 characters are required.",
        },
        400,
      );
    }

    const { data: created, error: createError } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (createError || !created.user) {
      return jsonResponse({ error: createError?.message || "Failed to create Auth user." }, 400);
    }

    const { error: upsertRoleError } = await adminClient.from("portal_roles").upsert(
      {
        user_id: created.user.id,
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
        user_id: created.user.id,
        email,
        role: "admin",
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
