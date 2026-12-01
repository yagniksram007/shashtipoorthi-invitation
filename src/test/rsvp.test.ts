import { describe, expect, it } from "vitest";

import { eventProgram, responseSchema } from "@/lib/rsvp";

const validRsvp = {
  name: "Yagnik",
  phone: "+91 98765 43210",
  relationship: "Family / Relative",
  attending: "Yes",
  adults: 1,
  children: 0,
  seniors: 0,
  dietaryNote: "",
  outsideUdupi: false,
  travellingFrom: "",
  accommodationNeeded: false,
  arrival: "Morning ceremony",
  message: "",
};

describe("RSVP attendance choices", () => {
  it("accepts Yes and No but rejects Maybe", () => {
    expect(responseSchema.safeParse({ ...validRsvp, attending: "Yes" }).success).toBe(true);
    expect(responseSchema.safeParse({ ...validRsvp, attending: "No" }).success).toBe(true);
    expect(responseSchema.safeParse({ ...validRsvp, attending: "Maybe" }).success).toBe(false);
  });
});

describe("celebration program", () => {
  it("includes the four supplied ceremony times and events", () => {
    expect(eventProgram.map(({ time, meridiem, title }) => `${time} ${meridiem} — ${title.en}`)).toEqual([
      "07:30 AM — Puja, Markandeya Homa",
      "10:00 AM — Avabhrutha Snana / Mangala Snana",
      "11:15 AM — Mangalya Dharane",
      "12:30 PM — Bhojana Prasada",
    ]);
  });
});