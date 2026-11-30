import { z } from "zod";

export const SERVICE_AREAS = [
  "Relief & Humanitarian Aid",
  "Education & Youth Guidance",
  "Community Welfare",
  "Medical & Emergency Support",
  "General Volunteer (Rafeeq)",
] as const;

export const rafeeqSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(120, "Full name must be 120 characters or fewer."),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{8,19}$/, "Please enter a valid phone number (at least 10 digits)."),
  email: z
    .string()
    .trim()
    .max(255, "Email must be 255 characters or fewer.")
    .refine((val) => val === "" || z.string().email().safeParse(val).success, {
      message: "Please enter a valid email address.",
    }),
  city: z
    .string()
    .trim()
    .min(2, "Please enter your city or district.")
    .max(100, "City or district must be 100 characters or fewer."),
  state: z
    .string()
    .trim()
    .min(2, "Please enter your state.")
    .max(100, "State must be 100 characters or fewer."),
  serviceArea: z.enum(SERVICE_AREAS, {
    error: "Please select an area of service.",
  }),
  notes: z
    .string()
    .trim()
    .max(500, "Notes must be 500 characters or fewer."),
});

export type RafeeqFormInput = z.infer<typeof rafeeqSchema>;