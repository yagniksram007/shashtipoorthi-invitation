import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { responseSchema, toSpreadsheetRow, type RsvpInput } from "@/lib/rsvp";

function deployedScriptUrl() {
  const configured = process.env["RSVP_APPS_SCRIPT_URL"];
  if (!configured) {
    throw new Error(
      "RSVPs are not connected yet. The organizer must deploy the Google Sheet setup and connect its web-app address.",
    );
  }

  const url = new URL(configured);
  if (url.protocol !== "https:" || url.hostname !== "script.google.com" || !url.pathname.startsWith("/macros/s/") || !url.pathname.endsWith("/exec")) {
    throw new Error("The Google Sheets RSVP connection is not configured correctly.");
  }
  return url;
}

async function requestScript(url: URL, method: "GET" | "POST", payload?: string) {
  const init: RequestInit = {
    method,
    signal: AbortSignal.timeout(20_000),
    redirect: "follow",
  };
  if (method === "POST") {
    init.headers = { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" };
    init.body = new URLSearchParams({ payload: payload ?? "" });
  }
  const result = await fetch(url, {
    ...init,
  });
  const body = await result.text();
  if (!result.ok) {
    throw new Error(`The spreadsheet could not be reached (${result.status}). Please try again.`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    throw new Error("The spreadsheet returned an unreadable response. Check the Apps Script deployment.");
  }

  const envelope = z.object({ ok: z.boolean(), error: z.string().optional() }).passthrough().safeParse(parsed);
  if (!envelope.success || !envelope.data.ok) {
    throw new Error(envelope.success ? envelope.data.error ?? "The spreadsheet request did not succeed." : "The spreadsheet returned an invalid response.");
  }
  return envelope.data;
}

export const submitRsvp = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => responseSchema.parse(input))
  .handler(async ({ data }) => {
    const result = await requestScript(
      deployedScriptUrl(),
      "POST",
      JSON.stringify(toSpreadsheetRow(data)),
    );
    const submission = z.object({ updated: z.boolean() }).parse(result);
    return { updated: submission.updated };
  });

const organizerCredentials = z.object({ password: z.string().trim().min(1).max(128) });

export type SpreadsheetGuest = {
  timestamp: string;
  name: string;
  phone: string;
  relationship: RsvpInput["relationship"];
  attending: RsvpInput["attending"];
  adults: number;
  children: number;
  seniors: number;
  totalGuests: number;
  dietaryNote: string;
  travellingFrom: string;
  accommodationNeeded: boolean;
  arrival: string;
  message: string;
};

export const readOrganizerGuests = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => organizerCredentials.parse(input))
  .handler(async ({ data }) => {
    const url = deployedScriptUrl();
    url.searchParams.set("action", "list");
    url.searchParams.set("password", data.password);
    const result = await requestScript(url, "GET");
    const guests = z.array(
      z.object({
        timestamp: z.string(), name: z.string(), phone: z.string(),
        relationship: z.string(), attending: z.string(), adults: z.coerce.number(),
        children: z.coerce.number(), seniors: z.coerce.number(), totalGuests: z.coerce.number(),
        dietaryNote: z.string(), travellingFrom: z.string(), accommodationNeeded: z.coerce.boolean(),
        arrival: z.string(), message: z.string(),
      }),
    ).parse(result["guests"]);
    return guests.map((guest) => ({
      ...guest,
      relationship: guest.relationship as SpreadsheetGuest["relationship"],
      attending: guest.attending as SpreadsheetGuest["attending"],
    })) satisfies SpreadsheetGuest[];
  });

export const downloadOrganizerWorkbook = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => organizerCredentials.parse(input))
  .handler(async ({ data }) => {
    const url = deployedScriptUrl();
    url.searchParams.set("action", "export");
    url.searchParams.set("password", data.password);
    const result = await requestScript(url, "GET");
    return z.object({ filename: z.string(), base64: z.string().min(1) }).parse({
      filename: result["filename"],
      base64: result["base64"],
    });
  });