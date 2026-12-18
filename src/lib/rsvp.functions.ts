
import { createServerFn } from "@tanstack/react-start";

import {
  responseSchema,
  toSpreadsheetRow,
} from "@/lib/rsvp";

export const submitRsvp = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => responseSchema.parse(input))
  .handler(async ({ data }) => {
    const webAppUrl = process.env["GOOGLE_SHEETS_WEB_APP_URL"];
    const secret = process.env["RSVP_SECRET"];

    if (!webAppUrl || !secret) {
      throw new Error("RSVP connection is not configured.");
    }

    const guest = toSpreadsheetRow(data);

    const values = [
      new Date().toISOString(),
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
    ];

    const response = await fetch(webAppUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        secret,
        values,
      }),
      redirect: "follow",
    });

    if (!response.ok) {
      throw new Error("Unable to save your RSVP. Please try again.");
    }

    const result = await response.json() as {
      success: boolean;
      error?: string;
    };

    if (!result.success) {
      console.error("Google Sheets error:", result.error);
      throw new Error("Unable to save your RSVP. Please try again.");
    }

    return { success: true };
  });
