import { createServerFn } from "@tanstack/react-start";
import { rafeeqSchema } from "./rafeeq.schema";

export const registerRafeeq = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => rafeeqSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: inserted, error } = await supabaseAdmin
      .from("rafeeq_registrations")
      .insert({
        full_name: data.fullName,
        phone: data.phone,
        email: data.email || null,
        city: data.city,
        state: data.state,
        service_area: data.serviceArea,
        notes: data.notes || null,
      })
      .select("id")
      .single();

    if (error || !inserted) {
      console.error("[registerRafeeq] insert failed:", error);
      throw new Error("We could not save your registration right now. Please try again.");
    }

    return { id: inserted.id };
  });