import { describe, expect, it } from "vitest";

import { eventProgram, findExistingRsvpRow, responseSchema, spreadsheetHeaders, toSpreadsheetRow } from "@/lib/rsvp";

const validRsvp = {
  name: "Yagnik",
  gotra: "Bharadwaja",
  phone: "+91 98765 43210",
  relationship: "Family / Relative",
  attending: "Yes",
  adults: 1,
  children: 0,
  seniors: 0,
  message: "",
};

describe("RSVP attendance choices", () => {
  it("accepts Yes and No but rejects Maybe", () => {
    expect(responseSchema.safeParse({ ...validRsvp, attending: "Yes" }).success).toBe(true);
    expect(responseSchema.safeParse({ ...validRsvp, attending: "No" }).success).toBe(true);
    expect(responseSchema.safeParse({ ...validRsvp, attending: "Maybe" }).success).toBe(false);
  });

  it("requires a Gotra", () => {
    expect(responseSchema.safeParse({ ...validRsvp, gotra: "" }).success).toBe(false);
  });

  it("requires guest counts for a Yes response", () => {
    expect(responseSchema.safeParse({ ...validRsvp, adults: 0 }).success).toBe(false);
  });

  it("keeps the blessing message and clears guest counts for a No response", () => {
    const parsed = responseSchema.parse({ ...validRsvp, attending: "No", message: "Blessings to Cheeni" });
    expect(toSpreadsheetRow(parsed)).toMatchObject({
      gotra: "Bharadwaja",
      attending: "No",
      adults: 0,
      children: 0,
      seniors: 0,
      totalGuests: 0,
      message: "Blessings to Cheeni",
    });
  });
});

describe("Google Sheets RSVP rows", () => {
  it("uses the requested response columns", () => {
    expect(spreadsheetHeaders).toEqual([
      "Timestamp", "Name", "Gotra", "Phone", "Relationship", "Attending", "Adults",
      "Children", "Seniors", "Total Guests", "Blessing Message",
    ]);
  });

  it("finds the existing family response by phone number to update it", () => {
    const rows = [
      [...spreadsheetHeaders],
      ["2026-12-01T10:00:00.000Z", "Yagnik", "Bharadwaja", "+91 98765 43210"],
    ];
    expect(findExistingRsvpRow(rows, "919876543210")).toBe(2);
    expect(findExistingRsvpRow(rows, "+1 555 0100")).toBeUndefined();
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