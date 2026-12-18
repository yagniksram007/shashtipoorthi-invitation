import { z } from "zod";

const guestCount = z.coerce.number().int().min(0, "countInvalid").max(40, "countInvalid");

export const responseSchema = z
  .object({
    name: z.string().trim().min(2, "nameRequired").max(100, "nameTooLong"),
    gotra: z.string().trim().min(2, "gotraRequired").max(100, "gotraTooLong"),
    phone: z
      .string()
      .trim()
      .min(7, "phoneInvalid")
      .max(24, "phoneInvalid")
      .regex(/^\+?[\d\s().-]+$/, "phoneInvalid"),
    relationship: z.enum(["Family / Relative", "Friend", "Neighbour", "Colleague"]),
    attending: z.enum(["Yes", "No"]),
    adults: guestCount,
    children: guestCount,
    seniors: guestCount,
    message: z.string().trim().max(1000, "messageTooLong"),
  })
  .superRefine((response, context) => {
    if (response.attending !== "No" && response.adults + response.children + response.seniors === 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["adults"],
        message: "guestRequired",
      });
    }
  });

export type RsvpInput = z.infer<typeof responseSchema>;

export const spreadsheetHeaders = [
  "Timestamp",
  "Name",
  "Gotra",
  "Phone",
  "Relationship",
  "Attending",
  "Adults",
  "Children",
  "Seniors",
  "Total Guests",
  "Blessing Message",
] as const;

export function calculateTotalGuests(guest: Pick<RsvpInput, "adults" | "children" | "seniors">) {
  return guest.adults + guest.children + guest.seniors;
}

export function normalizePhone(phone: string) {
  return phone.replace(/\D/g, "");
}

export function findExistingRsvpRow(rows: readonly (readonly unknown[])[], phone: string) {
  const phoneKey = normalizePhone(phone);
  for (let index = rows.length - 1; index >= 1; index -= 1) {
    const row = rows[index];
    const storedPhone = row?.[3];
    if ((typeof storedPhone === "string" || typeof storedPhone === "number") && normalizePhone(String(storedPhone)) === phoneKey) {
      return index + 1;
    }
  }
  return undefined;
}

export function toSpreadsheetRow(guest: RsvpInput) {
  const isAttending = guest.attending === "Yes";
  return {
    name: guest.name.trim(),
    gotra: guest.gotra.trim(),
    phone: guest.phone.trim(),
    relationship: guest.relationship,
    attending: guest.attending,
    adults: isAttending ? guest.adults : 0,
    children: isAttending ? guest.children : 0,
    seniors: isAttending ? guest.seniors : 0,
    totalGuests: isAttending ? calculateTotalGuests(guest) : 0,
    message: guest.message.trim(),
  };
}

export const eventDetails = {
  startUtc: Date.UTC(2027, 0, 24, 3, 30),
  dateLabel: "Sunday, 24 January 2027",
  venue: "Sri Subrahmanya Matha, Mallikarjuna Temple Street, Near APS College, N R Colony, Basavanagudi, Bangalore 560 004",
  title: "Shashthi Purthi Sambhrama — S Srinivas",
};

export const eventProgram = [
  { time: "07:30 ", meridiem: "AM Onwards", title: { en: "Puja followed by Markandeya Homa", kn: "ಪೂಜಾರಂಭ, ಮಾರ್ಕಂಡೇಯ ಹೋಮ" } },
  { time: "10:00", meridiem: "AM", title: { en: "Avabhrutha Snana / Mangala Snana", kn: "ಅವಭೃತ ಸ್ನಾನ / ಮಂಗಳ ಸ್ನಾನ" } },
  { time: "11:15", meridiem: "AM", title: { en: "Mangalya Dharane", kn: "ಮಾಂಗಲ್ಯ ಧಾರಣೆ" } },
  { time: "12:30", meridiem: "PM", title: { en: "Traditional Bhojana Prasada", kn: "ಭೋಜನ ಪ್ರಸಾದ" } },
] as const;