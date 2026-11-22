import { describe, expect, it } from "vitest";

import { responseSchema } from "@/lib/rsvp";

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