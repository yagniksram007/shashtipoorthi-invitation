import { useServerFn } from "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowLeft,
  CalendarPlus,
  Check,
  Clock,
  Download,
  ExternalLink,
  Heart,
  KeyRound,
  Leaf,
  LoaderCircle,
  MapPin,
  MessageCircle,
  Search,
  Share2,
  UsersRound,
} from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";

import lampImage from "@/assets/shashtipoorthi-lamp.jpg";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  calculateTotalGuests,
  eventDetails,
  responseSchema,
  toSpreadsheetRow,
  type RsvpInput,
} from "@/lib/rsvp";
import {
  downloadOrganizerWorkbook,
  readOrganizerGuests,
  submitRsvp,
  type SpreadsheetGuest,
} from "@/lib/rsvp.functions";

type Language = "en" | "kn";
type FieldKey = keyof RsvpInput;

const COPY = {
  en: {
    badge: "A family gathering to cherish",
    invocation: "Shri Lakshmi Venkateshwara Prasanna",
    title: "Shashthi Purthi\nSambhrama",
    guestOfHonour: "A family celebration honouring",
    date: "Sunday · 24 January 2027",
    location: "Sri Subrahmanya Matha, Basavanagudi",
    days: "Days",
    hours: "Hours",
    minutes: "Minutes",
    seconds: "Seconds",
    countLabel: "A new chapter begins in",
    inviteLabel: "With love & blessings",
    invitationGrace: "With the grace of Shri Hari Vayu Guru",
    invitationHeading: "Cordially invite you to celebrate",
    invitationEvent: "Shashthi Purthi Sambhrama",
    invitationMessage: "of our youngest brother, S Srinivas, along with Veena Srinivas",
    invitationDate: "Sunday · 24 January 2027",
    invitationLocation: "Sri Subrahmanya Matha · Basavanagudi, Bengaluru",
    couple: "S Sunanda Murthy · Lakshmi Murthy · Venkata Krishna",
    programme: "The day's programme",
    programmeNote: "We look forward to celebrating together",
    ceremony: "Pooja & ceremony",
    ceremonyHint: "Join us for the morning rituals",
    lunch: "Lunch",
    lunchHint: "A festive meal with family & friends",
    scheduleExtra: "There is room here for more programme details.",
    place: "A place close to our hearts",
    venueName: "Sri Subrahmanya Matha",
    address: "Mallikarjuna Temple Street · Near APS College · Basavanagudi, Bengaluru",
    directions: "Get directions",
    rsvpPrompt: "Please let us know",
    rsvpTitle: "Will you join us?",
    rsvpDescription: "Your reply helps our family prepare a warm welcome. To help us plan smoothly, we kindly ask one member of each family to submit a single RSVP on behalf of the household.",
    name: "Full name",
    namePlaceholder: "Your name",
    phone: "Phone number (WhatsApp)",
    phonePlaceholder: "+91 98765 43210",
    relationship: "Your relationship to the family",
    choose: "Please select",
    family: "Family / Relative",
    friend: "Friend",
    neighbour: "Neighbour",
    colleague: "Colleague",
    attending: "Will you be attending?",
    yes: "Yes",
    no: "No",
    maybe: "Maybe",
    guestsHeading: "Guests in your party",
    adults: "Adults",
    children: "Children",
    seniors: "Senior citizens",
    total: "Total guests",
    dietary: "Dietary note",
    dietaryPlaceholder: "Vegetarian or any special requirements",
    traveling: "Are you travelling from outside Bangalore?",
    travelingFrom: "Travelling from",
    travelingFromPlaceholder: "Town or city",
    accommodation: "We may need help with accommodation",
    arrival: "Expected arrival",
    morning: "Morning ceremony · 9:00 AM",
    lunchOnly: "Lunch only · 12:30 PM",
    message: "A blessing or message for S Srinivas (optional)",
    messagePlaceholder: "Write a few heartfelt words…",
    submit: "Send my RSVP",
    saving: "Saving your RSVP…",
    savedUpdated: "Your RSVP has been updated. We look forward to celebrating with you.",
    savedNew: "Your RSVP is with us. Thank you for sharing this special day.",
    savedTitle: "Thank you for your reply",
    saveError: "Your RSVP was not saved. Please check your connection and try again.",
    required: "Please complete this field.",
    invalidPhone: "Please enter a valid phone number, including your country code.",
    invalidCount: "Please enter a whole number from 0 to 40.",
    guestsRequired: "Please add at least one guest.",
    travelRequired: "Please tell us where you are travelling from.",
    back: "Back to the invitation",
    familyFooter: "With best compliments from S Srinivas, Veena Srinivas and family.",
    calendar: "Add to calendar",
    share: "Share on WhatsApp",
    shareInvite: "Shashthi Purthi Sambhrama of S Srinivas · Sunday, 24 January 2027 · Sri Subrahmanya Matha, Basavanagudi, Bangalore",
    readMore: "Continue to the invitation",
    adminLink: "Organiser",
    adminTitle: "Family gathering · organiser",
    adminDescription: "A private view of the family's guest responses.",
    adminPassword: "Organiser password",
    adminSignIn: "Open guest list",
    adminLoading: "Loading responses…",
    adminError: "Could not load the guest list. Check the password and spreadsheet connection.",
    statsResponses: "Responses",
    statsConfirmed: "Confirmed guests",
    statsPeople: "Adults · children · seniors",
    statsStays: "Need accommodation",
    guestList: "Guest responses",
    searchGuests: "Search by name, phone, or town",
    noGuests: "No matching guests.",
    export: "Download Excel file",
    exportError: "The Excel file could not be prepared. Please try again.",
    reserved: "Sunday, 24 January 2027 · Basavanagudi, Bangalore",
  },
  kn: {
    badge: "ಕುಟುಂಬದ ಪ್ರೀತಿಯ ಸಮ್ಮಿಲನ",
    invocation: "ಶ್ರೀ ಲಕ್ಷ್ಮೀ ವೆಂಕಟೇಶ್ವರ ಪ್ರಸನ್ನ",
    title: "ಷಷ್ಟಿ ಪೂರ್ತಿ\nಸಂಭ್ರಮ",
    guestOfHonour: "ಕುಟುಂಬದ ಸಂಭ್ರಮದ ಗೌರವಾನ್ವಿತರು",
    date: "ಭಾನುವಾರ · 24 ಜನವರಿ 2027",
    location: "ಶ್ರೀ ಸುಬ್ರಹ್ಮಣ್ಯ ಮಠ, ಬಸವನಗುಡಿ",
    days: "ದಿನಗಳು",
    hours: "ಗಂಟೆಗಳು",
    minutes: "ನಿಮಿಷಗಳು",
    seconds: "ಸೆಕೆಂಡುಗಳು",
    countLabel: "ಹೊಸ ಅಧ್ಯಾಯಕ್ಕೆ ಕ್ಷಣಗಣನೆ",
    inviteLabel: "ಪ್ರೀತಿ ಮತ್ತು ಆಶೀರ್ವಾದದೊಂದಿಗೆ",
    invitationGrace: "ಶ್ರೀ ಹರಿವಾಯು ಗುರುವಿನ ಅನುಗ್ರಹದೊಂದಿಗೆ",
    invitationHeading: "ನಿಮ್ಮನ್ನು ಆತ್ಮೀಯವಾಗಿ ಆಹ್ವಾನಿಸುತ್ತಾರೆ",
    invitationEvent: "ಷಷ್ಟಿ ಪೂರ್ತಿ ಸಂಭ್ರಮ",
    invitationMessage: "ತಮ್ಮ ಕಿರಿಯ ಸಹೋದರರಾದ ಎಸ್. ಶ್ರೀನಿವಾಸ್ ಹಾಗೂ ವೀಣಾ ಶ್ರೀನಿವಾಸ್ ಅವರ",
    invitationDate: "ಭಾನುವಾರ · 24 ಜನವರಿ 2027",
    invitationLocation: "ಶ್ರೀ ಸುಬ್ರಹ್ಮಣ್ಯ ಮಠ · ಬಸವನಗುಡಿ, ಬೆಂಗಳೂರು",
    couple: "ಎಸ್. ಸುನಂದಾ ಮೂರ್ತಿ · ಲಕ್ಷ್ಮೀ ಮೂರ್ತಿ · ವೆಂಕಟ ಕೃಷ್ಣ",
    programme: "ಸಮಾರಂಭದ ಕಾರ್ಯಕ್ರಮ",
    programmeNote: "ಒಟ್ಟಾಗಿ ಸಂಭ್ರಮಿಸಲು ಎದುರುನೋಡುತ್ತಿದ್ದೇವೆ",
    ceremony: "ಪೂಜೆ ಮತ್ತು ಸಮಾರಂಭ",
    ceremonyHint: "ಬೆಳಗಿನ ಪೂಜಾ ಕಾರ್ಯಕ್ರಮದಲ್ಲಿ ಪಾಲ್ಗೊಳ್ಳಿ",
    lunch: "ಮಧ್ಯಾಹ್ನದ ಊಟ",
    lunchHint: "ಬಂಧುಮಿತ್ರರೊಂದಿಗೆ ಹಬ್ಬದ ಊಟ",
    scheduleExtra: "ಇಲ್ಲಿ ಹೆಚ್ಚಿನ ಕಾರ್ಯಕ್ರಮ ವಿವರಗಳನ್ನು ಸೇರಿಸಬಹುದು.",
    place: "ನಮ್ಮ ಮನದ ಹತ್ತಿರದ ಸ್ಥಳ",
    venueName: "ಶ್ರೀ ಸುಬ್ರಹ್ಮಣ್ಯ ಮಠ",
    address: "ಮಲ್ಲಿಕಾರ್ಜುನ ಟೆಂಪಲ್ ಸ್ಟ್ರೀಟ್ · ಎಪಿಎಸ್ ಕಾಲೇಜು ಹತ್ತಿರ · ಬಸವನಗುಡಿ, ಬೆಂಗಳೂರು",
    directions: "ದಾರಿ ನೋಡಿ",
    rsvpPrompt: "ದಯವಿಟ್ಟು ತಿಳಿಸಿ",
    rsvpTitle: "ನೀವು ನಮ್ಮೊಂದಿಗೆ ಸೇರುವಿರಾ?",
    rsvpDescription: "ನಿಮ್ಮ ಉತ್ತರ ನಮ್ಮ ಕುಟುಂಬವು ಆತ್ಮೀಯ ಸ್ವಾಗತಕ್ಕೆ ಸಿದ್ಧರಾಗಲು ನೆರವಾಗುತ್ತದೆ. ವ್ಯವಸ್ಥೆ ಸುಗಮವಾಗಲು ಮತ್ತು ಗೊಂದಲ ತಪ್ಪಿಸಲು, ಪ್ರತಿ ಕುಟುಂಬದಿಂದ ಒಬ್ಬರು ಮಾತ್ರ ಎಲ್ಲರ ಪರವಾಗಿ ಒಂದೇ ಉತ್ತರವನ್ನು ಕಳುಹಿಸಬೇಕಾಗಿ ವಿನಂತಿಸುತ್ತೇವೆ.",
    name: "ಪೂರ್ಣ ಹೆಸರು",
    namePlaceholder: "ನಿಮ್ಮ ಹೆಸರು",
    phone: "ದೂರವಾಣಿ ಸಂಖ್ಯೆ (ವಾಟ್ಸಾಪ್)",
    phonePlaceholder: "+91 98765 43210",
    relationship: "ಕುಟುಂಬದೊಂದಿಗೆ ನಿಮ್ಮ ಸಂಬಂಧ",
    choose: "ಆಯ್ಕೆಮಾಡಿ",
    family: "ಕುಟುಂಬ / ಬಂಧುಗಳು",
    friend: "ಸ್ನೇಹಿತರು",
    neighbour: "ನೆರೆಹೊರೆಯವರು",
    colleague: "ಸಹೋದ್ಯೋಗಿಗಳು",
    attending: "ನೀವು ಸಮಾರಂಭಕ್ಕೆ ಬರುವಿರಾ?",
    yes: "ಹೌದು",
    no: "ಇಲ್ಲ",
    maybe: "ಬಹುಶಃ",
    guestsHeading: "ನಿಮ್ಮೊಂದಿಗೆ ಬರುವವರು",
    adults: "ವಯಸ್ಕರು",
    children: "ಮಕ್ಕಳು",
    seniors: "ಹಿರಿಯ ನಾಗರಿಕರು",
    total: "ಒಟ್ಟು ಅತಿಥಿಗಳು",
    dietary: "ಆಹಾರದ ಸೂಚನೆ",
    dietaryPlaceholder: "ಸಸ್ಯಾಹಾರ ಅಥವಾ ವಿಶೇಷ ಅವಶ್ಯಕತೆ",
    traveling: "ನೀವು ಬೆಂಗಳೂರಿನ ಹೊರಗಿನಿಂದ ಪ್ರಯಾಣಿಸುತ್ತೀರಾ?",
    travelingFrom: "ಎಲ್ಲಿಂದ ಬರುತ್ತೀರಿ",
    travelingFromPlaceholder: "ಊರು ಅಥವಾ ನಗರ",
    accommodation: "ವಸತಿಗೆ ಸಹಾಯ ಬೇಕಾಗಬಹುದು",
    arrival: "ನಿರೀಕ್ಷಿತ ಆಗಮನ",
    morning: "ಬೆಳಗಿನ ಸಮಾರಂಭ · ಬೆಳಗ್ಗೆ 9:00",
    lunchOnly: "ಮಧ್ಯಾಹ್ನದ ಊಟ ಮಾತ್ರ · 12:30",
    message: "ಶ್ರೀನಿವಾಸ್ ಅವರಿಗೆ ನಿಮ್ಮ ಶುಭಾಶಯ (ಐಚ್ಛಿಕ)",
    messagePlaceholder: "ಮನದ ಮಾತನ್ನು ಬರೆಯಿರಿ…",
    submit: "ನನ್ನ ಉತ್ತರ ಕಳುಹಿಸಿ",
    saving: "ನಿಮ್ಮ ಉತ್ತರ ಉಳಿಸಲಾಗುತ್ತಿದೆ…",
    savedUpdated: "ನಿಮ್ಮ ಉತ್ತರವನ್ನು ನವೀಕರಿಸಿದ್ದೇವೆ. ನಿಮ್ಮೊಂದಿಗೆ ಸಂಭ್ರಮಿಸಲು ಎದುರುನೋಡುತ್ತೇವೆ.",
    savedNew: "ನಿಮ್ಮ ಉತ್ತರ ನಮಗೆ ತಲುಪಿದೆ. ಈ ಶುಭ ದಿನದಲ್ಲಿ ಪಾಲ್ಗೊಳ್ಳಲು ಧನ್ಯವಾದಗಳು.",
    savedTitle: "ಉತ್ತರಿಸಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು",
    saveError: "ನಿಮ್ಮ ಉತ್ತರ ಉಳಿಸಲಾಗಲಿಲ್ಲ. ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    required: "ದಯವಿಟ್ಟು ಈ ವಿವರವನ್ನು ತುಂಬಿ.",
    invalidPhone: "ದೇಶದ ಕೋಡ್ ಸೇರಿಸಿ ಸರಿಯಾದ ದೂರವಾಣಿ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.",
    invalidCount: "ದಯವಿಟ್ಟು 0 ರಿಂದ 40 ರವರೆಗಿನ ಪೂರ್ಣ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.",
    guestsRequired: "ದಯವಿಟ್ಟು ಕನಿಷ್ಠ ಒಬ್ಬ ಅತಿಥಿಯನ್ನು ಸೇರಿಸಿ.",
    travelRequired: "ನೀವು ಪ್ರಯಾಣಿಸುವ ಊರನ್ನು ತಿಳಿಸಿ.",
    back: "ಆಮಂತ್ರಣಕ್ಕೆ ಹಿಂತಿರುಗಿ",
    familyFooter: "ಎಸ್. ಶ್ರೀನಿವಾಸ್, ವೀಣಾ ಶ್ರೀನಿವಾಸ್ ಮತ್ತು ಕುಟುಂಬದವರ ಶುಭಾಶಯಗಳೊಂದಿಗೆ.",
    calendar: "ದಿನಚರಿಗೆ ಸೇರಿಸಿ",
    share: "ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಹಂಚಿಕೊಳ್ಳಿ",
    shareInvite: "ಎಸ್. ಶ್ರೀನಿವಾಸ್ ಅವರ ಷಷ್ಟಿ ಪೂರ್ತಿ ಸಂಭ್ರಮ · ಭಾನುವಾರ, 24 ಜನವರಿ 2027 · ಶ್ರೀ ಸುಬ್ರಹ್ಮಣ್ಯ ಮಠ, ಬಸವನಗುಡಿ, ಬೆಂಗಳೂರು",
    readMore: "ಆಮಂತ್ರಣವನ್ನು ಮುಂದುವರಿಸಿ",
    adminLink: "ಸಂಘಟಕರು",
    adminTitle: "ಕುಟುಂಬ ಸಮಾರಂಭ · ಸಂಘಟಕರು",
    adminDescription: "ಕುಟುಂಬದ ಅತಿಥಿಗಳ ಪ್ರತಿಕ್ರಿಯೆಗಳಿಗೆ ಖಾಸಗಿ ನೋಟ.",
    adminPassword: "ಸಂಘಟಕರ ಗುಪ್ತಪದ",
    adminSignIn: "ಅತಿಥಿ ಪಟ್ಟಿಯನ್ನು ತೆರೆಯಿರಿ",
    adminLoading: "ಪ್ರತಿಕ್ರಿಯೆಗಳನ್ನು ನೋಡಲಾಗುತ್ತಿದೆ…",
    adminError: "ಪಟ್ಟಿ ತೆರೆಯಲಾಗಲಿಲ್ಲ. ಗುಪ್ತಪದ ಮತ್ತು ಸ್ಪ್ರೆಡ್‌ಶೀಟ್ ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ.",
    statsResponses: "ಪ್ರತಿಕ್ರಿಯೆಗಳು",
    statsConfirmed: "ದೃಢಪಡಿಸಿದ ಅತಿಥಿಗಳು",
    statsPeople: "ವಯಸ್ಕರು · ಮಕ್ಕಳು · ಹಿರಿಯರು",
    statsStays: "ವಸತಿ ಬೇಕಾದವರು",
    guestList: "ಅತಿಥಿಗಳ ಪ್ರತಿಕ್ರಿಯೆ",
    searchGuests: "ಹೆಸರು, ಸಂಖ್ಯೆ ಅಥವಾ ಊರನ್ನು ಹುಡುಕಿ",
    noGuests: "ಹೊಂದುವ ಅತಿಥಿಗಳಿಲ್ಲ.",
    export: "ಎಕ್ಸೆಲ್ ಫೈಲ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
    exportError: "ಎಕ್ಸೆಲ್ ಫೈಲ್ ತಯಾರಿಸಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    reserved: "ಭಾನುವಾರ, 24 ಜನವರಿ 2027 · ಬಸವನಗುಡಿ, ಬೆಂಗಳೂರು",
  },
} as const;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Shashthi Purthi Sambhrama · S Srinivas" },
      { name: "description", content: "Join the Shashthi Purthi Sambhrama of S Srinivas on 24 January 2027 at Sri Subrahmanya Matha, Basavanagudi, Bangalore." },
      { property: "og:title", content: "Shashthi Purthi Sambhrama · S Srinivas" },
      { property: "og:description", content: "A family celebration on Sunday, 24 January 2027 at Sri Subrahmanya Matha, Basavanagudi, Bangalore." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: InvitationPage,
});

const initialValues: RsvpInput = {
  name: "",
  phone: "",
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

function InvitationPage() {
  const sendRsvpRequest = useServerFn(submitRsvp);
  const [language, setLanguage] = useState<Language>("en");
  const [values, setValues] = useState<RsvpInput>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [wasUpdated, setWasUpdated] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [remaining, setRemaining] = useState(() => getCountdown(eventDetails.startUtc));
  const [organizerMode, setOrganizerMode] = useState(false);
  const t = COPY[language];
  const changeLanguage = (next: Language) => setLanguage(next);

  useEffect(() => {
    const timer = window.setInterval(() => setRemaining(getCountdown(eventDetails.startUtc)), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const syncPath = () => setOrganizerMode(window.location.pathname === "/organizer");
    window.addEventListener("popstate", syncPath);
    return () => window.removeEventListener("popstate", syncPath);
  }, []);

  function navigate(path: "/" | "/organizer") {
    window.history.pushState({}, "", path);
    setOrganizerMode(path === "/organizer");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function changeField<K extends FieldKey>(key: K, value: RsvpInput[K]) {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
    setSubmitError("");
  }

  async function sendRsvp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = responseSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: Partial<Record<FieldKey, string>> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as FieldKey | undefined;
        if (field && !nextErrors[field]) nextErrors[field] = issue.message;
      }
      setErrors(nextErrors);
      setSubmitError(t.required);
      const first = event.currentTarget.querySelector<HTMLElement>("[aria-invalid='true']");
      first?.focus();
      return;
    }
    setErrors({});
    setSubmitError("");
    setSubmitting(true);
    try {
      const result = await sendRsvpRequest({ data: parsed.data });
      setWasUpdated(result.updated);
      setSubmitted(true);
      document.getElementById("rsvp")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : t.saveError);
    } finally {
      setSubmitting(false);
    }
  }

  const directions = "https://www.google.com/maps/search/?api=1&query=Sri+Subrahmanya+Matha%2C+Mallikarjuna+Temple+Street%2C+Near+APS+College%2C+N+R+Colony%2C+Basavanagudi%2C+Bangalore+560+004";
  const calendarLink = useMemo(() => getCalendarUrl(), []);
  const shareUrl = typeof window === "undefined" ? "" : window.location.href;
  const whatsappLink = `https://wa.me/?text=${encodeURIComponent(`${t.shareInvite}${shareUrl ? ` — ${shareUrl}` : ""}`)}`;

  return (
    <main className="min-h-screen overflow-hidden bg-background text-foreground">
      <section className="relative isolate min-h-[740px] border-b border-border/60 bg-background sm:min-h-[800px]">
        <img src={lampImage} alt="A traditional brass oil lamp beside marigolds, jasmine and a kalash" className="absolute inset-y-0 right-0 -z-20 h-full w-full object-cover object-[62%_center]" fetchPriority="high" width={1600} height={1200} />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-background/98 via-background/90 to-background/25 sm:from-background/96 sm:via-background/82 sm:to-background/12" />
        <div className="absolute inset-x-5 top-4 bottom-4 -z-10 border border-secondary/70 sm:inset-x-10 sm:top-7 sm:bottom-7" />

        <header className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-8 pt-7 sm:px-14 sm:pt-10">
          <div className="flex items-center gap-2 text-sm text-primary">
            <Leaf aria-hidden="true" className="size-4" />
            <span className="tracking-widest">{t.badge}</span>
          </div>
          <div className="flex items-center gap-1 rounded-full border border-secondary/70 bg-background/85 p-1" aria-label="Select language">
            <Button type="button" variant={language === "en" ? "default" : "ghost"} size="sm" className="h-8 rounded-full px-3" aria-pressed={language === "en"} onClick={() => changeLanguage("en")}>English</Button>
            <Button type="button" variant={language === "kn" ? "default" : "ghost"} size="sm" className="h-8 rounded-full px-3" aria-pressed={language === "kn"} onClick={() => changeLanguage("kn")}>ಕನ್ನಡ</Button>
          </div>
        </header>

        <div className="mx-auto flex min-h-[650px] max-w-7xl items-center px-8 pb-24 pt-8 sm:min-h-[700px] sm:px-16 sm:pt-10 lg:px-24">
          <div className="reveal-in w-full max-w-2xl">
            <div className="ceremonial-rule mb-8 whitespace-pre-line text-[0.68rem] uppercase tracking-[0.25em] text-accent sm:mb-10 sm:text-xs"><span>{t.invocation}</span></div>
            <p className="text-sm text-accent sm:text-base">{t.inviteLabel}</p>
            <p className="mt-2 text-sm text-muted-foreground">{t.guestOfHonour}</p>
            <h1 className="mt-1 font-serif text-4xl leading-[1.1] font-semibold whitespace-pre-line text-primary sm:text-6xl sm:leading-[1.06] md:text-7xl">{t.title}</h1>
            <div className="ceremonial-rule my-6 text-secondary sm:my-7"><span aria-hidden="true" className="text-xl">✦</span></div>
            <p className="font-serif text-3xl leading-tight text-foreground sm:text-5xl">S Srinivas</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground sm:text-base">
              <span className="inline-flex items-center gap-2"><CalendarPlus aria-hidden="true" className="size-4 text-primary" />{t.date}</span>
              <span className="hidden text-secondary sm:inline" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-2"><MapPin aria-hidden="true" className="size-4 text-primary" />{t.location}</span>
            </div>

            <div className="mt-7 max-w-xl border-l-2 border-secondary pl-4" aria-live="polite">
              <p className="mb-2 text-xs uppercase text-muted-foreground">{t.countLabel}</p>
              <div className="grid grid-cols-4 gap-2 sm:max-w-[330px]">
                {([
                  [remaining.days, t.days], [remaining.hours, t.hours], [remaining.minutes, t.minutes], [remaining.seconds, t.seconds],
                ] as const).map(([value, label]) => (
                  <div className="min-w-0" key={label}>
                    <span className="block font-serif text-2xl leading-none tabular-nums text-primary sm:text-3xl">{String(value).padStart(2, "0")}</span>
                    <span className="mt-1 block text-[0.65rem] text-muted-foreground">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            <Button asChild className="mt-7 gap-2 rounded-full px-5 shadow-none"><a href="#invitation">{t.readMore}<ArrowDown aria-hidden="true" className="size-4" /></a></Button>
          </div>
        </div>
      </section>

      {!organizerMode ? (
        <InvitationContent
          language={language}
          t={t}
          values={values}
          errors={errors}
          submitError={submitError}
          submitted={submitted}
          wasUpdated={wasUpdated}
          submitting={submitting}
          whatsappLink={whatsappLink}
          calendarLink={calendarLink}
          directions={directions}
          navigate={navigate}
          changeField={changeField}
          sendRsvp={sendRsvp}
        />
      ) : (
        <OrganizerContent language={language} t={t} onBack={() => navigate("/")} />
      )}
    </main>
  );
}

function InvitationContent({
  language,
  t,
  values,
  errors,
  submitError,
  submitted,
  wasUpdated,
  submitting,
  whatsappLink,
  calendarLink,
  directions,
  navigate,
  changeField,
  sendRsvp,
}: {
  language: Language;
  t: (typeof COPY)[Language];
  values: RsvpInput;
  errors: Partial<Record<FieldKey, string>>;
  submitError: string;
  submitted: boolean;
  wasUpdated: boolean;
  submitting: boolean;
  whatsappLink: string;
  calendarLink: string;
  directions: string;
  navigate: (path: "/" | "/organizer") => void;
  changeField: <K extends FieldKey>(key: K, value: RsvpInput[K]) => void;
  sendRsvp: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  const isAttending = values.attending !== "No";

  return (
    <>
      <section id="invitation" className="scroll-mt-12 border-b border-border/60 bg-background px-6 py-16 sm:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mx-auto mb-7 inline-flex border-y border-secondary/80 px-5 py-3 font-serif text-lg leading-relaxed text-accent sm:text-xl">{t.invitationGrace}</p>
          <p className="font-serif text-xl leading-relaxed text-foreground sm:text-2xl">{t.couple}</p>
          <p className="mt-5 text-sm text-accent sm:text-base">{t.invitationHeading}</p>
          <h2 className="mt-2 font-serif text-3xl leading-tight text-primary sm:text-5xl">{t.invitationEvent}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">{t.invitationMessage}</p>
          <div className="ceremonial-rule mt-7 text-xl text-secondary" aria-hidden="true">✧</div>
          <p className="mt-5 text-sm text-foreground sm:text-base">{t.invitationDate}</p>
          <p className="mt-1 text-sm text-muted-foreground sm:text-base">{t.invitationLocation}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild variant="outline" className="gap-2 rounded-full bg-background/70"><a href={calendarLink} download="s-srinivas-shashtipoorthi.ics"><CalendarPlus aria-hidden="true" className="size-4" />{t.calendar}</a></Button>
            <Button asChild variant="secondary" className="gap-2 rounded-full"><a href={whatsappLink} target="_blank" rel="noreferrer"><Share2 aria-hidden="true" className="size-4" />{t.share}<ExternalLink aria-hidden="true" className="size-3.5" /></a></Button>
          </div>
        </div>
      </section>

      <section aria-labelledby="schedule-heading" className="border-b border-border/60 bg-secondary/15 px-6 py-14 sm:py-20">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-sm text-accent">{t.programmeNote}</p>
          <h2 id="schedule-heading" className="mt-2 font-serif text-3xl text-primary sm:text-4xl">{t.programme}</h2>
          <div className="mt-9 grid gap-5 text-left sm:grid-cols-2">
            <ScheduleEntry time="9:00" meridiem="AM" title={t.ceremony} description={t.ceremonyHint} />
            <ScheduleEntry time="12:30" meridiem="PM" title={t.lunch} description={t.lunchHint} />
          </div>
          <p className="mt-5 text-sm text-muted-foreground">{t.scheduleExtra}</p>
        </div>
      </section>

      <section aria-labelledby="venue-heading" className="border-b border-border/60 px-6 py-14 sm:py-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-7 text-center">
            <p className="text-sm text-accent">{t.place}</p>
            <h2 id="venue-heading" className="mt-2 font-serif text-3xl text-primary sm:text-4xl">{t.venueName}</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">{t.address}</p>
          </div>
          <div className="ceremonial-frame bg-card p-3 sm:p-4">
            <iframe title={t.venueName} src="https://maps.google.com/maps?q=Sri%20Subrahmanya%20Matha%2C%20Mallikarjuna%20Temple%20Street%2C%20Near%20APS%20College%2C%20N%20R%20Colony%2C%20Basavanagudi%2C%20Bangalore%20560%20004&t=&z=15&ie=UTF8&iwloc=&output=embed" className="h-64 w-full border-0 sm:h-80" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
          <div className="mt-5 text-center">
            <Button asChild variant="outline" className="gap-2 rounded-full"><a href={directions} target="_blank" rel="noreferrer"><MapPin aria-hidden="true" className="size-4" />{t.directions}<ExternalLink aria-hidden="true" className="size-3.5" /></a></Button>
          </div>
        </div>
      </section>

      <section id="rsvp" aria-labelledby="rsvp-title" className="scroll-mt-5 bg-secondary/12 px-5 py-14 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <div className="mb-8 text-center">
            <p className="text-sm text-accent">{t.rsvpPrompt}</p>
            <h2 id="rsvp-title" className="mt-2 font-serif text-4xl text-primary">{t.rsvpTitle}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{t.rsvpDescription}</p>
          </div>
          {submitted ? (
            <ConfirmationScreen t={t} wasUpdated={wasUpdated} onBack={() => document.getElementById("invitation")?.scrollIntoView({ behavior: "smooth" })} />
          ) : (
            <form className="ceremonial-frame space-y-6 bg-card p-6 sm:p-10" onSubmit={sendRsvp} noValidate aria-describedby={submitError ? "rsvp-submit-error" : undefined}>
              <div className="grid gap-5 sm:grid-cols-2">
                <FormTextField id="guest-name" label={t.name} name="name" value={values.name} placeholder={t.namePlaceholder} autoComplete="name" required error={errors.name ? getFieldError(errors.name, t) : undefined} onChange={(value) => changeField("name", value)} />
                <FormTextField id="guest-phone" label={t.phone} name="phone" value={values.phone} placeholder={t.phonePlaceholder} autoComplete="tel" type="tel" required error={errors.phone ? getFieldError(errors.phone, t) : undefined} onChange={(value) => changeField("phone", value)} />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <SelectField id="guest-relationship" label={t.relationship} value={values.relationship} options={[["Family / Relative", t.family], ["Friend", t.friend], ["Neighbour", t.neighbour], ["Colleague", t.colleague]]} onChange={(value) => changeField("relationship", value as RsvpInput["relationship"])} />
                <SelectField id="guest-attending" label={t.attending} value={values.attending} options={[["Yes", t.yes], ["No", t.no]]} onChange={(value) => changeField("attending", value as RsvpInput["attending"])} />
              </div>

              {isAttending && (
                <fieldset className="border-t border-border/70 pt-5">
                  <legend className="pb-3 font-medium">{t.guestsHeading}</legend>
                  <div className="grid grid-cols-3 gap-3 sm:gap-5">
                    <CountField id="guest-adults" label={t.adults} value={values.adults} error={errors.adults ? getFieldError(errors.adults, t) : undefined} onChange={(value) => changeField("adults", value)} />
                    <CountField id="guest-children" label={t.children} value={values.children} error={errors.children ? getFieldError(errors.children, t) : undefined} onChange={(value) => changeField("children", value)} />
                    <CountField id="guest-seniors" label={t.seniors} value={values.seniors} error={errors.seniors ? getFieldError(errors.seniors, t) : undefined} onChange={(value) => changeField("seniors", value)} />
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3 font-medium">
                    <span>{t.total}</span>
                    <output aria-live="polite" className="min-w-9 text-right font-serif text-2xl text-primary">{calculateTotalGuests(values)}</output>
                  </div>
                  {errors.adults === "guestRequired" && <p role="alert" className="mt-2 text-sm text-destructive">{t.guestsRequired}</p>}
                </fieldset>
              )}

              {isAttending && (
                <>
                  <FormTextField id="guest-dietary" label={t.dietary} name="dietaryNote" value={values.dietaryNote} placeholder={t.dietaryPlaceholder} error={errors.dietaryNote ? t.required : undefined} onChange={(value) => changeField("dietaryNote", value)} />
                  <fieldset>
                    <legend className="mb-3 font-medium">{t.traveling}</legend>
                    <div className="flex gap-2" role="group" aria-label={t.traveling}>
                      <ChoiceButton text={t.no} pressed={!values.outsideUdupi} onClick={() => changeField("outsideUdupi", false)} />
                      <ChoiceButton text={t.yes} pressed={values.outsideUdupi} onClick={() => changeField("outsideUdupi", true)} />
                    </div>
                    {values.outsideUdupi && <div className="mt-4 space-y-4"><FormTextField id="guest-travelling-from" label={t.travelingFrom} name="travellingFrom" value={values.travellingFrom} placeholder={t.travelingFromPlaceholder} required error={errors.travellingFrom ? getFieldError(errors.travellingFrom, t) : undefined} onChange={(value) => changeField("travellingFrom", value)} /><CheckField id="guest-accommodation" text={t.accommodation} checked={values.accommodationNeeded} onChange={(checked) => changeField("accommodationNeeded", checked)} /></div>}
                  </fieldset>
                  <SelectField id="guest-arrival" label={t.arrival} value={values.arrival} options={[["Morning ceremony", t.morning], ["Only lunch", t.lunchOnly]]} onChange={(value) => changeField("arrival", value as RsvpInput["arrival"])} />
                </>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium" htmlFor="guest-message">{t.message}</label>
                <Textarea id="guest-message" name="message" value={values.message} onChange={(event) => changeField("message", event.currentTarget.value)} maxLength={1000} placeholder={t.messagePlaceholder} aria-invalid={Boolean(errors.message)} className="invitation-input min-h-24 resize-y" />
                {errors.message && <FieldError text={t.required} />}
              </div>

              {submitError && <p id="rsvp-submit-error" role="alert" className="border-l-2 border-destructive pl-3 text-sm text-destructive">{submitError}</p>}
              <Button type="submit" disabled={submitting} className="w-full gap-2 rounded-full py-6">
                {submitting ? <><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />{t.saving}</> : <><Heart aria-hidden="true" className="size-4" />{t.submit}</>}
              </Button>
            </form>
          )}
        </div>
      </section>

      <PageFooter t={t} openOrganizer={() => navigate("/organizer")} />
    </>
  );
}

function OrganizerContent({ language, t, onBack }: { language: Language; t: (typeof COPY)[Language]; onBack: () => void }) {
  const [password, setPassword] = useState("");
  const [guests, setGuests] = useState<SpreadsheetGuest[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const readGuests = useServerFn(readOrganizerGuests);
  const downloadWorkbook = useServerFn(downloadOrganizerWorkbook);

  const filteredGuests = useMemo(() => {
    const query = search.toLocaleLowerCase().trim();
    if (!query) return guests ?? [];
    return (guests ?? []).filter((guest) => `${guest.name} ${guest.phone} ${guest.travellingFrom}`.toLocaleLowerCase().includes(query));
  }, [guests, search]);

  const summary = useMemo(() => {
    const rows = guests ?? [];
    return {
      confirmed: rows.filter((guest) => guest.attending === "Yes").reduce((sum, guest) => sum + guest.totalGuests, 0),
      adults: rows.filter((guest) => guest.attending === "Yes").reduce((sum, guest) => sum + guest.adults, 0),
      children: rows.filter((guest) => guest.attending === "Yes").reduce((sum, guest) => sum + guest.children, 0),
      seniors: rows.filter((guest) => guest.attending === "Yes").reduce((sum, guest) => sum + guest.seniors, 0),
      stays: rows.filter((guest) => guest.accommodationNeeded).length,
    };
  }, [guests]);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await readGuests({ data: { password } });
      setGuests(result);
    } catch {
      setError(t.adminError);
    } finally {
      setBusy(false);
    }
  }

  async function exportWorkbook() {
    setBusy(true);
    setError("");
    try {
      const result = await downloadWorkbook({ data: { password } });
      const bytes = Uint8Array.from(window.atob(result.base64), (character) => character.charCodeAt(0));
      const blob = new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      const href = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = href;
      link.download = result.filename;
      link.click();
      URL.revokeObjectURL(href);
    } catch {
      setError(t.exportError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section className="mx-auto min-h-[610px] max-w-7xl px-6 py-14 sm:px-12 sm:py-20">
        <Button variant="ghost" className="mb-7 gap-2" onClick={onBack}><ArrowLeft aria-hidden="true" className="size-4" />{t.back}</Button>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div><p className="text-sm text-accent">{t.adminDescription}</p><h2 className="mt-2 font-serif text-3xl text-primary sm:text-5xl">{t.adminTitle}</h2></div>
          {guests && <Button variant="outline" disabled={busy} className="gap-2 rounded-full" onClick={exportWorkbook}><Download aria-hidden="true" className="size-4" />{t.export}</Button>}
        </div>
        {guests === null ? (
          <form className="ceremonial-frame mx-auto max-w-lg space-y-5 bg-card p-7 sm:p-10" onSubmit={signIn}>
            <KeyRound aria-hidden="true" className="size-7 text-secondary-foreground" />
            <FormTextField id="organizer-password" label={t.adminPassword} name="password" type="password" autoComplete="current-password" value={password} onChange={setPassword} required />
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={busy || password.length === 0} className="w-full rounded-full">{busy ? t.adminLoading : t.adminSignIn}</Button>
          </form>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatBlock icon={<UsersRound aria-hidden="true" className="size-5" />} label={t.statsResponses} value={guests.length} />
              <StatBlock icon={<Heart aria-hidden="true" className="size-5" />} label={t.statsConfirmed} value={summary.confirmed} />
              <StatBlock icon={<Clock aria-hidden="true" className="size-5" />} label={t.statsPeople} value={`${summary.adults} · ${summary.children} · ${summary.seniors}`} />
              <StatBlock icon={<MapPin aria-hidden="true" className="size-5" />} label={t.statsStays} value={summary.stays} />
            </div>
            <div className="mt-8 border-b border-border/60 pb-5 sm:mt-10">
              <label className="relative block max-w-md"><Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input type="search" aria-label={t.searchGuests} placeholder={t.searchGuests} value={search} onChange={(event) => setSearch(event.currentTarget.value)} className="invitation-input pl-10" /></label>
            </div>
            <h3 className="mt-6 font-serif text-2xl text-primary">{t.guestList}</h3>
            <div className="mt-4 grid gap-4 sm:hidden">
              {filteredGuests.map((guest) => <GuestCard key={`${guest.phone}-${guest.timestamp}`} guest={guest} />)}
              {filteredGuests.length === 0 && <p className="py-8 text-center text-muted-foreground">{t.noGuests}</p>}
            </div>
            <div className="mt-4 hidden overflow-x-auto sm:block">
              <table className="w-full min-w-[850px] border-collapse text-left text-sm">
                <thead><tr className="border-b border-border/80 text-muted-foreground">{["Name", "Phone", "Attending", "Guests", "From", "Arrival", "Accommodation"].map((header) => <th key={header} scope="col" className="px-3 py-3 font-medium">{header}</th>)}</tr></thead>
                <tbody>{filteredGuests.map((guest) => <tr key={`${guest.phone}-${guest.timestamp}`} className="border-b border-border/60 align-top"><td className="px-3 py-4 font-medium">{guest.name}</td><td className="px-3 py-4" dir="ltr">{guest.phone}</td><td className="px-3 py-4">{localizedAttending(guest.attending, language)}</td><td className="px-3 py-4">{guest.totalGuests} <span className="text-xs text-muted-foreground">({guest.adults} · {guest.children} · {guest.seniors})</span></td><td className="px-3 py-4">{guest.travellingFrom || "—"}</td><td className="px-3 py-4">{localizedArrival(guest.arrival, language)}</td><td className="px-3 py-4">{guest.accommodationNeeded ? t.yes : t.no}</td></tr>)}</tbody>
              </table>
              {filteredGuests.length === 0 && <p className="py-8 text-center text-muted-foreground">{t.noGuests}</p>}
            </div>
            {error && <p role="alert" className="mt-5 text-sm text-destructive">{error}</p>}
          </>
        )}
      </section>
      <PageFooter t={t} openOrganizer={onBack} />
    </>
  );
}

function ScheduleEntry({ time, meridiem, title, description }: { time: string; meridiem: string; title: string; description: string }) {
  return <article className="flex items-center gap-4 border-y border-border/80 px-1 py-5 sm:gap-6 sm:py-7">
    <div className="min-w-24 border-r border-border/80 pr-4 text-center sm:min-w-32 sm:pr-6"><p className="font-serif text-3xl text-primary">{time}</p><span className="text-xs text-muted-foreground">{meridiem}</span></div>
    <div><h3 className="font-serif text-2xl text-foreground sm:text-3xl">{title}</h3><p className="mt-1 text-sm text-muted-foreground">{description}</p></div>
  </article>;
}

function ConfirmationScreen({ t, wasUpdated, onBack }: { t: (typeof COPY)[Language]; wasUpdated: boolean; onBack: () => void }) {
  return <div role="status" aria-live="polite" className="ceremonial-frame bg-card px-6 py-12 text-center sm:px-12 sm:py-16">
    <div className="mx-auto grid size-14 place-items-center rounded-full bg-accent/15 text-accent"><Check aria-hidden="true" className="size-7" /></div>
    <h3 className="mt-5 font-serif text-3xl text-primary">{t.savedTitle}</h3>
    <p className="mx-auto mt-3 max-w-lg leading-7 text-muted-foreground">{wasUpdated ? t.savedUpdated : t.savedNew}</p>
    <Button variant="outline" className="mt-7 rounded-full" onClick={onBack}>{t.back}</Button>
  </div>;
}

function FormTextField({
  id,
  label,
  name,
  value,
  placeholder,
  autoComplete,
  type = "text",
  required = false,
  error,
  onChange,
}: {
  id: string; label: string; name: string; value: string; placeholder?: string; autoComplete?: string;
  type?: string; required?: boolean; error?: string | undefined; onChange: (value: string) => void;
}) {
  return <div>
    <label className="mb-2 block text-sm font-medium" htmlFor={id}>{label}</label>
    <Input id={id} name={name} type={type} value={value} onChange={(event) => onChange(event.currentTarget.value)} placeholder={placeholder} autoComplete={autoComplete} maxLength={type === "tel" ? 24 : 100} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} required={required} className="invitation-input" />
    {error && <FieldError id={`${id}-error`} text={error} />}
  </div>;
}

function CountField({ id, label, value, error, onChange }: { id: string; label: string; value: number; error?: string | undefined; onChange: (value: number) => void }) {
  return <div>
    <label className="mb-2 block min-h-10 text-xs leading-snug text-muted-foreground sm:text-sm" htmlFor={id}>{label}</label>
    <Input id={id} type="number" inputMode="numeric" min={0} max={40} step={1} value={value} aria-invalid={Boolean(error)} onChange={(event) => onChange(event.currentTarget.value === "" ? 0 : Number(event.currentTarget.value))} className="invitation-input" />
    {error && <FieldError text={error} />}
  </div>;
}

function SelectField({ id, label, value, options, onChange }: { id: string; label: string; value: string; options: ReadonlyArray<readonly [string, string]>; onChange: (value: string) => void }) {
  const inputId = useId();
  const selectId = `${id}-${inputId}`;
  return <div>
    <label className="mb-2 block text-sm font-medium" htmlFor={selectId}>{label}</label>
    <select id={selectId} value={value} onChange={(event) => onChange(event.currentTarget.value)} className="invitation-select">
      {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  </div>;
}

function ChoiceButton({ text, pressed, onClick }: { text: string; pressed: boolean; onClick: () => void }) {
  return <Button type="button" variant={pressed ? "default" : "outline"} aria-pressed={pressed} onClick={onClick} className="min-w-20 rounded-full">{text}</Button>;
}

function CheckField({ id, text, checked, onChange }: { id: string; text: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm leading-6">
    <Checkbox id={id} checked={checked} onCheckedChange={(value) => onChange(value === true)} className="mt-1" />{text}
  </label>;
}

function FieldError({ id, text }: { id?: string; text: string }) {
  return <p id={id} role="alert" className="mt-1 text-xs text-destructive">{text}</p>;
}

function StatBlock({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return <div className="flex min-h-28 items-start gap-4 border-y border-border/80 px-4 py-5 sm:py-6">
    <span className="mt-1 text-accent">{icon}</span><div className="min-w-0"><p className="text-sm leading-5 text-muted-foreground">{label}</p><p className="mt-1 break-words font-serif text-2xl text-primary">{value}</p></div>
  </div>;
}

function GuestCard({ guest }: { guest: SpreadsheetGuest }) {
  return <article className="border-y border-border/80 py-4" dir="auto">
    <div className="flex items-start justify-between gap-3"><h4 className="font-medium text-foreground">{guest.name}</h4><span className="shrink-0 text-sm text-primary">{guest.attending}</span></div>
    <p className="mt-1 text-sm text-muted-foreground" dir="ltr">{guest.phone}</p>
    <p className="mt-2 text-sm text-muted-foreground">{guest.totalGuests} guests · {guest.adults} adults · {guest.children} children · {guest.seniors} seniors</p>
    <p className="mt-1 text-sm text-muted-foreground">{guest.travellingFrom || guest.arrival}{guest.accommodationNeeded ? " · Accommodation" : ""}</p>
  </article>;
}

function PageFooter({ t, openOrganizer }: { t: (typeof COPY)[Language]; openOrganizer: () => void }) {
  return <footer className="border-t border-secondary/45 bg-primary px-6 py-9 text-center text-primary-foreground">
    <div className="ceremonial-rule text-secondary"><Heart aria-hidden="true" className="size-4" /></div>
    <p className="mx-auto mt-5 max-w-2xl font-serif text-xl leading-relaxed sm:text-2xl">{t.familyFooter}</p>
    <p className="mt-2 text-sm text-primary-foreground/80">{t.reserved}</p>
    <div className="mt-5"><Button variant="ghost" size="sm" onClick={openOrganizer} className="gap-2 text-primary-foreground/75 hover:text-primary-foreground"><KeyRound aria-hidden="true" className="size-3.5" />{t.adminLink}</Button></div>
  </footer>;
}

function getCountdown(eventUtc: number) {
  const milliseconds = Math.max(0, eventUtc - Date.now());
  const totalSeconds = Math.floor(milliseconds / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

function getCalendarUrl() {
  const event = new URL("https://calendar.google.com/calendar/render");
  event.searchParams.set("action", "TEMPLATE");
  event.searchParams.set("text", eventDetails.title);
  event.searchParams.set("dates", "20270124T090000/20270124T143000");
  event.searchParams.set("details", "Join us for the Shashthi Purthi Sambhrama of S Srinivas.");
  event.searchParams.set("location", eventDetails.venue);
  event.searchParams.set("ctz", "Asia/Kolkata");
  const icsContent = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//S Srinivas Shashtipoorthi//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
    "DTSTART;TZID=Asia/Kolkata:20270124T090000", "DTEND;TZID=Asia/Kolkata:20270124T143000",
    "SUMMARY:Shashthi Purthi Sambhrama — S Srinivas", "LOCATION:Sri Subrahmanya Matha\\, Mallikarjuna Temple Street\\, Near APS College\\, N R Colony\\, Basavanagudi\\, Bangalore 560 004",
    "DESCRIPTION:Join us for the Shashthi Purthi Sambhrama of S Srinivas.", "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const file = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  if (typeof window === "undefined") return event.href;
  return URL.createObjectURL(file);
}

function localizedAttending(status: string, language: Language) {
  if (language !== "kn") return status;
  if (status === "Yes") return "ಹೌದು";
  if (status === "No") return "ಇಲ್ಲ";
  if (status === "Maybe") return "ಬಹುಶಃ";
  return status;
}

function localizedArrival(arrival: string, language: Language) {
  if (language !== "kn") return arrival;
  if (arrival === "Morning ceremony") return "ಬೆಳಗಿನ ಸಮಾರಂಭ";
  if (arrival === "Only lunch") return "ಮಧ್ಯಾಹ್ನದ ಊಟ ಮಾತ್ರ";
  return arrival;
}

function getFieldError(message: string, t: (typeof COPY)[Language]) {
  switch (message) {
    case "nameRequired":
    case "nameTooLong":
    case "noteTooLong":
    case "messageTooLong":
    case "placeTooLong":
      return t.required;
    case "phoneInvalid":
      return t.invalidPhone;
    case "countInvalid":
      return t.invalidCount;
    case "guestRequired":
      return t.guestsRequired;
    case "placeRequired":
      return t.travelRequired;
    default:
      return t.required;
  }
}