import { z } from "zod";

export const PROFESSIONS = [
  "Student",
  "Teacher / Professor / Lecturer",
  "Islamic Scholar / Imam / Aalima",
  "Doctor / Medical Professional",
  "Nurse / Paramedic / Healthcare Worker",
  "Engineer / IT Professional",
  "Advocate / Legal Professional",
  "Chartered Accountant / Finance",
  "Business Owner / Entrepreneur",
  "Shopkeeper / Trader",
  "Government / Public Sector Employee",
  "Private Sector Employee",
  "Social Worker / NGO",
  "Journalist / Media",
  "Architect / Civil Contractor",
  "Skilled Technician / Artisan / Driver",
  "Farmer / Agriculture",
  "Homemaker",
  "Retired",
  "Other",
] as const;

export const QUALIFICATIONS = [
  "Below 10th",
  "10th (SSLC / Matriculation)",
  "12th (PUC / Higher Secondary)",
  "ITI / Polytechnic Diploma",
  "Madrasa Education (Hafiz / Aalim / Fazil / Mufti)",
  "Undergraduate (BA / BSc / BCom / BCA / BBA / BE / BTech)",
  "Postgraduate (MA / MSc / MCom / MCA / MBA / ME / MTech)",
  "Medical / Law Graduate (MBBS / BAMS / BDS / LLB)",
  "Doctorate (PhD)",
  "Other",
] as const;

export const YES_NO_OPTIONS = ["Yes", "No"] as const;

const phoneRegex = /^[+\d][\d\s-]{8,19}$/;

export const rafeeqSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(120, "Full name must be 120 characters or fewer."),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email address.")
    .max(255, "Email must be 255 characters or fewer.")
    .email("Please enter a valid email address."),
  dob: z
    .string()
    .trim()
    .min(1, "Please select your date of birth.")
    .refine((val) => !Number.isNaN(Date.parse(val)), {
      message: "Please enter a valid date of birth.",
    }),
  callingPhone: z
    .string()
    .trim()
    .regex(phoneRegex, "Please enter a valid calling phone number (at least 10 digits)."),
  whatsappPhone: z
    .string()
    .trim()
    .regex(phoneRegex, "Please enter a valid WhatsApp phone number (at least 10 digits)."),
  state: z
    .string()
    .trim()
    .min(2, "Please enter your state.")
    .max(100, "State must be 100 characters or fewer."),
  city: z
    .string()
    .trim()
    .min(2, "Please enter your city or district.")
    .max(100, "City must be 100 characters or fewer."),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Please enter a valid 6-digit pincode."),
  areaName: z
    .string()
    .trim()
    .min(2, "Please enter your area or locality name.")
    .max(120, "Area name must be 120 characters or fewer."),
  streetName: z
    .string()
    .trim()
    .min(2, "Please enter your street name.")
    .max(150, "Street name must be 150 characters or fewer."),
  nearestMosque: z
    .string()
    .trim()
    .min(2, "Please enter your nearest mosque name.")
    .max(150, "Mosque name must be 150 characters or fewer."),
  isExistingJuhMember: z.enum(YES_NO_OPTIONS, {
    error: "Please select Yes or No.",
  }),
  profession: z.enum(PROFESSIONS, {
    error: "Please select your profession.",
  }),
  qualification: z.enum(QUALIFICATIONS, {
    error: "Please select your qualification.",
  }),
  willingToContributeTime: z.enum(YES_NO_OPTIONS, {
    error: "Please select Yes or No.",
  }),
  willingToContributeFinancially: z.enum(YES_NO_OPTIONS, {
    error: "Please select Yes or No.",
  }),
});

export type RafeeqFormInput = z.infer<typeof rafeeqSchema>;