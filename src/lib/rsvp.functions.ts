
import { createServerFn } from "@tanstack/react-start";

import {
  responseSchema,
  toSpreadsheetRow,
} from "@/lib/rsvp";

export const submitRsvp = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => responseSchema.parse(input))
  .handler(async ({ data }) => {
    const webAppUrl = process.env["GOOGLE_SHEETS_WEB_APP_URL"];

    if (!webAppUrl) {
      throw new Error("Google Sheets connection is not configured.");
    }

    const guest = toSpreadsheetRow(data);

    const payload = {
      action: "submit",
      guest,
    };

    const response = await fetch(webAppUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      },
      body: new URLSearchParams({
        payload: JSON.stringify(payload),
      }).toString(),
      redirect: "follow",
    });

    if (!response.ok) {
      console.error("Google Sheets HTTP error:", response.status);
      throw new Error("Unable to save your RSVP. Please try again.");
    }

    const result = await response.json() as {
      ok: boolean;
      updated?: boolean;
      error?: string;
    };

    if (!result.ok) {
      console.error("Google Sheets error:", result.error);
      throw new Error(result.error || "Unable to save your RSVP.");
    }

    return {
      success: true,
      updated: Boolean(result.updated),
    };
  });
