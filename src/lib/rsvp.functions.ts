import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import {
  findExistingRsvpRow,
  responseSchema,
  spreadsheetHeaders,
  toSpreadsheetRow,
} from "@/lib/rsvp";

const spreadsheetId = "1iVcyalqpwY_4OJB9TO00Sgz3Ly_XUhAMPf1J3NL-HZY";
const gatewayUrl = "https://connector-gateway.lovable.dev/google_sheets/v4";
const sheetRange = "Sheet1!A:K";

type GatewayMethod = "GET" | "PUT" | "POST";

async function requestSheets(
  method: GatewayMethod,
  path: string,
  credentials: { lovableApiKey: string; sheetsApiKey: string },
  body?: { values: unknown[][] },
) {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${credentials.lovableApiKey}`,
    "X-Connection-Api-Key": credentials.sheetsApiKey,
  };
  if (body) headers["Content-Type"] = "application/json";

  const request: RequestInit = {
    method,
    headers,
    signal: AbortSignal.timeout(20_000),
    redirect: "follow",
  };
  if (body) request.body = JSON.stringify(body);

  const response = await fetch(`${gatewayUrl}${path}`, request);
  const responseBody = await response.text();
  if (!response.ok) {
    console.error(`Google Sheets request failed [${response.status}]: ${responseBody}`);
    throw new Error(`The RSVP could not be saved to the spreadsheet (error ${response.status}). Please try again.`);
  }

  try {
    return JSON.parse(responseBody) as unknown;
  } catch {
    throw new Error("The spreadsheet returned an unreadable response. Please try again.");
  }
}

export const submitRsvp = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => responseSchema.parse(input))
  .handler(async ({ data }) => {
    const lovableApiKey = process.env["LOVABLE_API_KEY"];
    const sheetsApiKey = process.env["GOOGLE_SHEETS_API_KEY"];
    if (!lovableApiKey || !sheetsApiKey) {
      throw new Error("The spreadsheet connection is not available. Please try again later.");
    }
    const credentials = { lovableApiKey, sheetsApiKey };

    const result = await requestSheets(
      "GET",
      `/spreadsheets/${spreadsheetId}/values/${sheetRange}`,
      credentials,
    );
    const values = z.object({ values: z.array(z.array(z.unknown())).optional() }).parse(result).values ?? [];
    const header = values[0];
    const headersMatch = header?.length === spreadsheetHeaders.length
      && spreadsheetHeaders.every((expected, index) => header[index] === expected);
    if (!headersMatch) {
      throw new Error("The spreadsheet columns are missing or have changed. Please contact the family.");
    }

    const guest = toSpreadsheetRow(data);
    const existingRow = findExistingRsvpRow(values, guest.phone);
    const existingTimestamp = existingRow === undefined ? undefined : values[existingRow - 1]?.[0];
    const timestamp = typeof existingTimestamp === "string" && existingTimestamp.trim()
      ? existingTimestamp
      : new Date().toISOString();
    const row = [[
      timestamp,
      guest.name,
      guest.gotra,
      guest.phone,
      guest.relationship,
      guest.attending,
      guest.adults,
      guest.children,
      guest.seniors,
      guest.totalGuests,
      guest.message,
    ]];

    const path = existingRow === undefined
      ? `/spreadsheets/${spreadsheetId}/values/${sheetRange}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`
      : `/spreadsheets/${spreadsheetId}/values/Sheet1!A${existingRow}:K${existingRow}?valueInputOption=RAW`;
    const method = existingRow === undefined ? "POST" : "PUT";
    await requestSheets(method, path, credentials, { values: row });
    return { updated: existingRow !== undefined };
  });