import { createServerFn } from "@tanstack/react-start";
import { rafeeqSchema } from "./rafeeq.schema";
import { supabase } from "@/integrations/supabase/client";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export interface RafeeqRegistration {
  id: string;
  full_name: string;
  email: string | null;
  dob: string | null;
  phone: string;
  whatsapp_phone: string | null;
  state: string;
  city: string;
  pincode: string | null;
  area_name: string | null;
  street_name: string | null;
  nearest_mosque: string | null;
  is_existing_juh_member: boolean;
  profession: string | null;
  qualification: string | null;
  willing_to_contribute_time: boolean;
  willing_to_contribute_financially: boolean;
  created_at: string;
}

export const registerRafeeq = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => rafeeqSchema.parse(input))
  .handler(async ({ data }) => {
    const { error } = await (
      supabase.from("rafeeq_registrations") as any
    ).insert({
    const id = crypto.randomUUID();
    const { error } = await (supabase.from("rafeeq_registrations") as any).insert({
      id,
      full_name: data.fullName,
      email: data.email || null,
      dob: data.dob || null,
      phone: data.callingPhone,
      whatsapp_phone: data.whatsappPhone || null,
      state: data.state,
      city: data.city,
      service_area: data.city,
      pincode: data.pincode || null,
      area_name: data.areaName || null,
      street_name: data.streetName || null,
      nearest_mosque: data.nearestMosque || null,
      is_existing_juh_member: data.isExistingJuhMember === "Yes",
      profession: data.profession || null,
      qualification: data.qualification || null,
      willing_to_contribute_time: data.willingToContributeTime === "Yes",
      willing_to_contribute_financially:
        data.willingToContributeFinancially === "Yes",
      willing_to_contribute_financially: data.willingToContributeFinancially === "Yes",
    });

    if (error) {
      console.error("[registerRafeeq] insert failed:", error);
      throw new Error(
        error.message ||
          "We could not save your registration right now. Please try again.",
      );
    }

    return { ok: true };
      throw new Error(error.message || "We could not save your registration right now. Please try again.");
    }

    return { ok: true as const, id };
  });

export const getRafeeqRegistrations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await (context.supabase.from("rafeeq_registrations") as any)
      .select(
        "id, full_name, email, dob, phone, whatsapp_phone, state, city, pincode, area_name, street_name, nearest_mosque, is_existing_juh_member, profession, qualification, willing_to_contribute_time, willing_to_contribute_financially, created_at",
      )
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[getRafeeqRegistrations] fetch failed:", error);
      throw new Error("Failed to load volunteer registrations.");
    }

    return (data ?? []) as RafeeqRegistration[];
  });
