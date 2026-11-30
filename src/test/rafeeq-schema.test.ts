import { describe, expect, it } from "vitest";
import { rafeeqSchema } from "@/lib/rafeeq.schema";

describe("rafeeqSchema", () => {
  it("accepts a valid volunteer registration", () => {
    const result = rafeeqSchema.safeParse({
      fullName: "Mohammad Tariq",
      phone: "+91 98765 43210",
      email: "tariq@example.com",
      city: "New Delhi",
      state: "Delhi",
      serviceArea: "Relief & Humanitarian Aid",
      notes: "Available on weekends",
    });
    expect(result.success).toBe(true);
  });

  it("accepts an empty optional email and notes", () => {
    const result = rafeeqSchema.safeParse({
      fullName: "Amina Begum",
      phone: "9876543210",
      email: "",
      city: "Lucknow",
      state: "Uttar Pradesh",
      serviceArea: "General Volunteer (Rafeeq)",
      notes: "",
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing required fields and invalid phone or email", () => {
    const result = rafeeqSchema.safeParse({
      fullName: " ",
      phone: "123",
      email: "not-an-email",
      city: "",
      state: "",
      serviceArea: "General Volunteer (Rafeeq)",
      notes: "",
    });
    expect(result.success).toBe(false);
  });
});