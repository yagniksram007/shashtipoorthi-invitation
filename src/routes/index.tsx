import { useServerFn } from "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  CalendarPlus,
  Check,
  ExternalLink,
  Heart,
  Leaf,
  LoaderCircle,
  MapPin,
  Share2,
} from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";

import lampImage from "@/assets/shashtipoorthi-lamp.jpg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  calculateTotalGuests,
  eventDetails,
  eventProgram,
  responseSchema,
  toSpreadsheetRow,
  type RsvpInput,
} from "@/lib/rsvp";
import {
  submitRsvp,
} from "@/lib/rsvp.functions";

type Language = "en" | "kn";
type FieldKey = keyof RsvpInput;

const COPY = {
  en: {
    //badge: "Welcome to our family celebration",
    invocation: "Shri Lakshmi Venkateshwara Prasanna",
    title: "Shashthipurthi\nSamarambha",
    date: "Sunday · 24 January 2027",
    location: "Sri Subrahmanya Matha, Basavanagudi",
    days: "Days",
    hours: "Hours",
    minutes: "Minutes",
    seconds: "Seconds",
    countLabel: "A new chapter begins in",
    invitationGrace: "With the grace of Sri Hari Vayu Guru",
    invitationHeading: "Cordially invite you for",
    invitationEvent: "Shashthipurthi Samarambha",
    personName: "Srinivas (Cheeni) with Veena Srinivas",
    brother: "of our youngest brother",
    invitationBlessing: "Please grace this traditional ceremony and bless “Cheeni” for a long, healthy, happy peaceful life.",
    invitationDate: "Sunday · 24 January 2027",
    invitationLocation: "Sri Subrahmanya Matha · Basavanagudi, Bengaluru",
    couple: "S.Sunanda Murthy · Lakshmi Murthy · Venkata Krishna",
    programme: "Program",
    familyInvitation: "Your presence will make our joy complete",
    familyNames: "Best wishes from Bhagyalakshmi Venatakrishna, Rashmi Murthy, Chinmaya S Ram and Yagnik S Ram",
    venueName: "Sri Subrahmanya Matha",
    address: "Mallikarjuna Temple Street · Near APS College · Basavanagudi, Bengaluru",
    directions: "Get directions",
    rsvpTitle: "Please let us know your auspicious presence",
    rsvpDescription: "Kindly share these details, one response from each family is appreciated.",
    name: "Name",
    namePlaceholder: "Your name",
    gotra: "Gotra",
    gotraPlaceholder: "Your Gotra",
    phone: "Phone number (WhatsApp)",
    phonePlaceholder: "+91 98765 43210",
    relationship: "Your relationship to the family",
    choose: "Please select",
    family: "Family / Relative",
    friend: "Friend",
    neighbour: "Neighbour",
    colleague: "Colleague",
    messageNoAttendance: "Unable to attend? Please leave a blessing message for Cheeni.",
    messageRequired: "Please write a blessing message before submitting.",
    attending: "Please confirm your graceful presence",
    yes: "Yes",
    no: "No",
    guestsHeading: "Guests in your party",
    adults: "Adults",
    children: "Children",
    seniors: "Senior citizens",
    total: "Total guests",
    message: "A blessing message for Cheeni",
    messagePlaceholder: "Write a few heartfelt words…",
    submit: "Send my RSVP",
    saving: "Saving your RSVP…",
    savedUpdated: "Your RSVP has been updated. We look forward to celebrating with you.",
    savedNew: "Your RSVP is with us. Thank you for sharing this special day.",
    savedTitle: "Thank you for your reply",
    saveError: "Your RSVP was not saved. Please check your connection and try again.",
    required: "Please complete this field.",
    gotraRequired: "Please enter your Gotra.",
    gotraTooLong: "Please keep your Gotra under 100 characters.",
    invalidPhone: "Please enter a valid phone number",
    invalidCount: "Please enter a whole number from 0 to 40.",
    guestsRequired: "Please add at least one guest.",
    back: "Back to the invitation",
    familyFooter: "With best compliments from Rashmi Murthy, Chinmaya S Ram and Yagnik S Ram",
    calendar: "Add to calendar",
    share: "Share on WhatsApp",
    shareInvite: "Shashthi Purthi Samarambha of S Srinivas · Sunday, 24 January 2027 · Sri Subrahmanya Matha, Basavanagudi, Bangalore",
    readMore: "Continue to the invitation",
    reserved: "Sunday, 24 January 2027 · Basavanagudi, Bangalore",
  },
  kn: {
    //badge: "ನಮ್ಮ ಕುಟುಂಬದ ಸಂಭ್ರಮಾಚರಣೆಗೆ ಸ್ವಾಗತ",
    invocation: "ಶ್ರೀಲಕ್ಷ್ಮೀವೆಂಕಟೇಶ್ವರ ಪ್ರಸನ್ನ",
    title: "ಷಷ್ಠಿಪೂರ್ತಿ ಸಮಾರಂಭ", 
    personName: "ಎಸ್. ಶ್ರೀನಿವಾಸ್ (ಚೀಣಿ) ಹಾಗೂ ಪತ್ನಿ ವೀಣಾ",
    date: "ಭಾನುವಾರ · 24 ಜನವರಿ 2027",
    location: "ಶ್ರೀ ಸುಬ್ರಹ್ಮಣ್ಯ ಮಠ, ಬಸವನಗುಡಿ",
    days: "ದಿನಗಳು",
    hours: "ಗಂಟೆಗಳು",
    minutes: "ನಿಮಿಷಗಳು",
    seconds: "ಸೆಕೆಂಡುಗಳು",
    countLabel: "ಹೊಸ ಅಧ್ಯಾಯಕ್ಕೆ ಕ್ಷಣಗಣನೆ",
    invitationGrace: "ಶ್ರೀಹರಿವಾಯು ಗುರುಗಳ ಅನುಗ್ರಹದೊಂದಿಗೆ",
    invitationEvent: "ಷಷ್ಠಿಪೂರ್ತಿ ಸಮಾರಂಭ",
    invitationMessage: "ತಮಗೆಲ್ಲರಿಗೂ ಆದರ ಪೂರ್ವಕ ಸ್ವಾಗತ",
    brother: "ನಮ್ಮ ಮುದ್ದಿನ ಕಿರಿಯ ತಮ್ಮ",
    invitationDate: "ಭಾನುವಾರ · 24 ಜನವರಿ 2027",
    invitationLocation: "ಶ್ರೀ ಸುಬ್ರಹ್ಮಣ್ಯ ಮಠ · ಬಸವನಗುಡಿ, ಬೆಂಗಳೂರು",
    couple: "ಎಸ್. ಸುನಂದಾ ಮೂರ್ತಿ · ಲಕ್ಷ್ಮೀ ಮೂರ್ತಿ · ವೆಂಕಟ ಕೃಷ್ಣ ಇವರು ಮಾಡುವ ಸವಿನಯ ವಿಜ್ಞಾಪನೆಗಳು",
    programme: "ಸಮಾರಂಭದ ಕಾರ್ಯಕ್ರಮ",
    familyInvitation: "ನಿಮ್ಮ ಉಪಸ್ಥಿತಿಯನ್ನು ಎದುರು ನೋಡುತ್ತಿದ್ದೇವೆ",
    familyNames:"ಭಾಗ್ಯಲಕ್ಷ್ಮಿ ವೆಂಕಟಕೃಷ್ಣ, ರಶ್ಮಿ ಮೂರ್ತಿ, ಚಿನ್ಮಯ ಎಸ್ ರಾಮ್ ಮತ್ತು ಯಾಜ್ಞಿಕ್ ಎಸ್  ರಾಮ್ ಅವರಿಂದ ಶುಭಾಶಯಗಳು",
    programmeNote: "ಒಟ್ಟಾಗಿ ಸಂಭ್ರಮಿಸಲು ಎದುರುನೋಡುತ್ತಿದ್ದೇವೆ",
    venueName: "ಶ್ರೀ ಸುಬ್ರಹ್ಮಣ್ಯ ಮಠ",
    address: "ಮಲ್ಲಿಕಾರ್ಜುನ ಟೆಂಪಲ್ ಸ್ಟ್ರೀಟ್ · ಎಪಿಎಸ್ ಕಾಲೇಜು ಹತ್ತಿರ · ಬಸವನಗುಡಿ, ಬೆಂಗಳೂರು",
    directions: "ಸ್ಥಳದ ನಕ್ಷೆ",
    rsvpTitle: "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಆಗಮನದ ವಿವರವನ್ನು ನಮಗಾಗಿ ಹಂಚಿಕೊಳ್ಳಿ",
    rsvpDescription: "ಈ ವಿವರಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಿ; ",
    name: "ಹೆಸರು",
    namePlaceholder: "ನಿಮ್ಮ ಹೆಸರು",
    gotra: "ಗೋತ್ರ",
    gotraPlaceholder: "ನಿಮ್ಮ ಗೋತ್ರ",
    phone: "ದೂರವಾಣಿ ಸಂಖ್ಯೆ (ವಾಟ್ಸಾಪ್)",
    phonePlaceholder: "+91 98765 43210",
    relationship: "ಕುಟುಂಬದೊಂದಿಗೆ ನಿಮ್ಮ ಸಂಬಂಧ",
    choose: "ಆಯ್ಕೆಮಾಡಿ",
    family: "ಕುಟುಂಬ / ಬಂಧುಗಳು",
    friend: "ಸ್ನೇಹಿತರು",
    neighbour: "ನೆರೆಹೊರೆಯವರು",
    colleague: "ಸಹೋದ್ಯೋಗಿಗಳು",
    messageNoAttendance: "ಬರಲು ಸಾಧ್ಯವಾಗದಿದ್ದರೆ, ದಯವಿಟ್ಟು ಚೀನಿ ಅವರಿಗೆ ಆಶೀರ್ವಾದದ ಸಂದೇಶವನ್ನು ಬರೆಯಿರಿ.",
    messageRequired: "ದಯವಿಟ್ಟು ಆಶೀರ್ವಾದದ ಸಂದೇಶವನ್ನು ಬರೆಯಿರಿ.",
    attending: "ನಿಮ್ಮ ಶುಭ ಆಗಮನವನ್ನು ಖಚಿತ ಪಡಿಸಿ",
    yes: "ಹೌದು",
    no: "ಇಲ್ಲ",
    guestsHeading: "ನಿಮ್ಮೊಂದಿಗೆ ಬರುವವರು",
    adults: "ವಯಸ್ಕರು",
    children: "ಮಕ್ಕಳು",
    seniors: "ಹಿರಿಯ ನಾಗರಿಕರು",
    total: "ಒಟ್ಟು ಅತಿಥಿಗಳು",
    message: "ತಮ್ಮ ಶುಭ ಹಾರೈಕೆಯ / ಆಶೀರ್ವಾದದ ಸಂದೇಶ",
    messagePlaceholder: "ಮನದ ಮಾತನ್ನು ಬರೆಯಿರಿ…",
    submit: "ನನ್ನ ಉತ್ತರ ಕಳುಹಿಸಿ",
    saving: "ನಿಮ್ಮ ಉತ್ತರ ಉಳಿಸಲಾಗುತ್ತಿದೆ…",
    savedUpdated: "ನಿಮ್ಮ ಉತ್ತರವನ್ನು ನವೀಕರಿಸಿದ್ದೇವೆ. ನಿಮ್ಮೊಂದಿಗೆ ಸಂಭ್ರಮಿಸಲು ಎದುರುನೋಡುತ್ತೇವೆ.",
    savedNew: "ನಿಮ್ಮ ಉತ್ತರ ನಮಗೆ ತಲುಪಿದೆ. ಈ ಶುಭ ದಿನದಲ್ಲಿ ಪಾಲ್ಗೊಳ್ಳಲು ಧನ್ಯವಾದಗಳು.",
    savedTitle: "ಉತ್ತರಿಸಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು",
    saveError: "ನಿಮ್ಮ ಉತ್ತರ ಉಳಿಸಲಾಗಲಿಲ್ಲ. ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    required: "ದಯವಿಟ್ಟು ಈ ವಿವರವನ್ನು ತುಂಬಿ.",
    gotraRequired: "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಗೋತ್ರವನ್ನು ನಮೂದಿಸಿ.",
    gotraTooLong: "ಗೋತ್ರವನ್ನು 100 ಅಕ್ಷರಗಳೊಳಗೆ ನಮೂದಿಸಿ.",
    invalidPhone: "ದೇಶದ ಕೋಡ್ ಸೇರಿಸಿ ಸರಿಯಾದ ದೂರವಾಣಿ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.",
    invalidCount: "ದಯವಿಟ್ಟು 0 ರಿಂದ 40 ರವರೆಗಿನ ಪೂರ್ಣ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.",
    guestsRequired: "ದಯವಿಟ್ಟು ಕನಿಷ್ಠ ಒಬ್ಬ ಅತಿಥಿಯನ್ನು ಸೇರಿಸಿ.",
    back: "ಆಮಂತ್ರಣಕ್ಕೆ ಹಿಂತಿರುಗಿ",
    familyFooter: "ತಮ್ಮ ಆಗಮನದ ನಿರೀಕ್ಷೆಯೊಂದಿಗೆ ರಶ್ಮಿ ಮೂರ್ತಿ, ಚಿನ್ಮಯ ಎಸ್. ರಾಮ್ ಮತ್ತು ಯಾಜ್ಞಿಕ್ ಎಸ್. ರಾಮ್ ಅವರ ಶುಭಾಶಯಗಳೊಂದಿಗೆ.",
    calendar: "ದಿನಚರಿಗೆ ಸೇರಿಸಿ",
    share: "ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಹಂಚಿಕೊಳ್ಳಿ",
    shareInvite: "ಎಸ್. ಶ್ರೀನಿವಾಸ್ ಅವರ ಷಷ್ಟಿ ಪೂರ್ತಿ ಸಂಭ್ರಮ · ಭಾನುವಾರ, 24 ಜನವರಿ 2027 · ಶ್ರೀ ಸುಬ್ರಹ್ಮಣ್ಯ ಮಠ, ಬಸವನಗುಡಿ, ಬೆಂಗಳೂರು",
    readMore: "ಆಮಂತ್ರಣವನ್ನು ಮುಂದುವರಿಸಿ",
    reserved: "ಭಾನುವಾರ, 24 ಜನವರಿ 2027 · ಬಸವನಗುಡಿ, ಬೆಂಗಳೂರು",
  },
} as const;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Shashthi Purthi Samarambha · S Srinivas" },
      { name: "description", content: "Join the Shashthi Purthi Samarambha of S Srinivas on 24 January 2027 at Sri Subrahmanya Matha, Basavanagudi, Bangalore." },
      { property: "og:title", content: "Shashthi Purthi Samarambha · S Srinivas" },
      { property: "og:description", content: "A family celebration on Sunday, 24 January 2027 at Sri Subrahmanya Matha, Basavanagudi, Bangalore." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: InvitationPage,
});

const initialValues: RsvpInput = {
  name: "",
  gotra: "",
  phone: "",
  relationship: "Family / Relative",
  attending: "Yes",
  adults: 1,
  children: 0,
  seniors: 0,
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
  const t = COPY[language];
  const changeLanguage = (next: Language) => setLanguage(next);

  useEffect(() => {
    const timer = window.setInterval(() => setRemaining(getCountdown(eventDetails.startUtc)), 1000);
    return () => window.clearInterval(timer);
  }, []);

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
    // Blessing message if said NO
    if (values.attending == "No" && !values.message.trim()) {
      setErrors({message: "messageRequired"});
      setSubmitError(t.messageRequired);

      document.getElementById("guest-message")?.focus();
      return;
    }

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
          <div className="flex items-center gap-2 text-sm text-primary"></div>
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
            {/* <p className="font-serif text-3xl leading-tight text-foreground sm:text-5xl">{t.personName}</p> */}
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
        changeField={changeField}
        sendRsvp={sendRsvp}
      />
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
  changeField: <K extends FieldKey>(key: K, value: RsvpInput[K]) => void;
  sendRsvp: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  const isAttending = values.attending === "Yes";

  return (
    <>
      <section id="invitation" className="scroll-mt-12 border-b border-border/60 bg-background px-6 py-16 sm:py-24">
       <div className="mx-auto max-w-3xl text-center">  
          <p className="mx-auto inline-block border-y border-secondary/80 px-6 py-3 font-serif text-base leading-relaxed tracking-wide text-accent sm:text-lg">{t.invitationGrace}</p>
          <p className="mt-10 whitespace-pre-line font-serif text-lg leading-relaxed text-foreground sm:text-xl md:text-2xl">{t.couple}</p>
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-accent sm:text-sm">{t.invitationHeading}</p>
          <h2 className=" font-serif text-3xl font-semibold leading-snug text-primary sm:text-4xl md:text-5xl">{t.invitationEvent}</h2>

          <div className="mx-auto my-9 max-w-xl rounded-2xl border border-secondary/80 bg-secondary/15 px-5 py-8 shadow-sm sm:my-12 sm:px-10 sm:py-10">
            <p className=" text-[0.65rem] font-medium uppercase tracking-[0.35em] text-accent sm:text-xs">{t.brother}</p>
            <h2 className="font-serif text-4xl font-bold leading-tight tracking-wide text-primary sm:text-5xl md:text-6xl">{t.personName}</h2>
            <div className="mx-auto flex items-center justify-center gap-3">
              <span className="h-px w-10 bg-secondary" />
              <span className="text-lg text-accent">✦</span>
              <span className="h-px w-10 bg-secondary" />
            </div>
          </div>

          <p className="mx-auto max-w-2xl text-base leading-8 text-muted-foreground sm:text-3xl">{t.invitationMessage}</p>
          <p className="mx-auto max-w-2xl font-serif text-base leading-8 text-accent sm:text-lg">{t.invitationBlessing}</p>
          <div className="ceremonial-rule mt-7 text-xl text-secondary" aria-hidden="true">✧</div>
          <p className="mt-5 text-sm text-foreground sm:text-2xl">{t.invitationDate}</p>
          <p className="mt-1 text-sm text-muted-foreground sm:text-2xl">{t.invitationLocation}</p>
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
            {eventProgram.map((item) => <ScheduleEntry key={item.time} time={item.time} meridiem={item.meridiem} title={item.title[language]} />)}
          </div>

          <div className="ceremonial-rule mt-12 text-secondary">
            <Heart aria-hidden="true" className="size-4" />
          </div>
          
          <h3 className="mt-5 font-serif text-2xl leading-relaxed text-primary sm:text-3xl">
            {t.familyInvitation}
          </h3>

          <p className="mx-auto mt-4 max-w-3xl font-serif text-lg leading-relaxed text-foreground sm:text-xl">
            {t.familyNames}
          </p>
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
                <FormTextField id="guest-gotra" label={t.gotra} name="gotra" value={values.gotra} placeholder={t.gotraPlaceholder} required error={errors.gotra ? getFieldError(errors.gotra, t) : undefined} onChange={(value) => changeField("gotra", value)} />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <FormTextField id="guest-phone" label={t.phone} name="phone" value={values.phone} placeholder={t.phonePlaceholder} autoComplete="tel" type="tel" required error={errors.phone ? getFieldError(errors.phone, t) : undefined} onChange={(value) => changeField("phone", value)} />
                <SelectField id="guest-relationship" label={t.relationship} value={values.relationship} options={[["Family / Relative", t.family], ["Friend", t.friend], ["Neighbour", t.neighbour], ["Colleague", t.colleague]]} onChange={(value) => changeField("relationship", value as RsvpInput["relationship"])} />
              </div>

              <SelectField id="guest-attending" label={t.attending} value={values.attending} options={[["Yes", t.yes], ["No", t.no]]} onChange={(value) => changeField("attending", value as RsvpInput["attending"])} />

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

                          <div>
                <label className="mb-2 block text-sm font-medium" htmlFor="guest-message">
                  {isAttending ? t.message : t.messageNoAttendance}
                </label>

                <Textarea
                  id="guest-message"
                  name="message"
                  value={values.message}
                  onChange={(event) => changeField("message", event.currentTarget.value)}
                  maxLength={1000}
                  placeholder={t.messagePlaceholder}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? "guest-message-error" : undefined}
                  className="invitation-input min-h-24 resize-y"
                />

                {errors.message && (
                  <FieldError
                    id="guest-message-error"
                    text={errors.message === "messageRequired" ? t.messageRequired : t.required}
                  />
                )}
              </div>
                <Button
                type="submit"
                disabled={submitting}
                className="w-full gap-2 rounded-full py-6"
              >
                {submitting ? t.saving : t.submit}
              </Button>
            </form>
          )}
        </div>
      </section>

      <PageFooter t={t} />
    </>
  );
}


function ScheduleEntry({ time, meridiem, title }: { time: string; meridiem: string; title: string }) {
  return <article className="flex items-center gap-4 border-y border-border/80 px-1 py-5 sm:gap-6 sm:py-7">
    <div className="min-w-24 border-r border-border/80 pr-4 text-center sm:min-w-32 sm:pr-6"><p className="font-serif text-3xl text-primary">{time}</p><span className="text-xs text-muted-foreground">{meridiem}</span></div>
    <div className="min-w-0"><h3 className="font-serif text-2xl text-foreground sm:text-3xl">{title}</h3></div>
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

function FieldError({ id, text }: { id?: string; text: string }) {
  return <p id={id} role="alert" className="mt-1 text-xs text-destructive">{text}</p>;
}

function PageFooter({ t }: { t: (typeof COPY)[Language] }) {
  return <footer className="border-t border-secondary/45 bg-primary px-6 py-9 text-center text-primary-foreground">
    <div className="ceremonial-rule text-secondary"><Heart aria-hidden="true" className="size-4" /></div>
    <p className="mx-auto mt-5 max-w-2xl font-serif text-xl leading-relaxed sm:text-2xl">{t.familyFooter}</p>
    <p className="mt-2 text-sm text-primary-foreground/80">{t.reserved}</p>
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
  event.searchParams.set("details", "Join us for the Shashthi Purthi Samarambha of S Srinivas.");
  event.searchParams.set("location", eventDetails.venue);
  event.searchParams.set("ctz", "Asia/Kolkata");
  const icsContent = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//S Srinivas Shashtipoorthi//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
    "DTSTART;TZID=Asia/Kolkata:20270124T090000", "DTEND;TZID=Asia/Kolkata:20270124T143000",
    "SUMMARY:Shashthi Purthi Samarambha — S Srinivas", "LOCATION:Sri Subrahmanya Matha\\, Mallikarjuna Temple Street\\, Near APS College\\, N R Colony\\, Basavanagudi\\, Bangalore 560 004",
    "DESCRIPTION:Join us for the Shashthi Purthi Samarambha of S Srinivas.", "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const file = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  if (typeof window === "undefined") return event.href;
  return URL.createObjectURL(file);
}

function getFieldError(message: string, t: (typeof COPY)[Language]) {
  switch (message) {
    case "nameRequired":
    case "nameTooLong":
    case "gotraRequired":
      return message === "gotraRequired" ? t.gotraRequired : t.required;
    case "gotraTooLong":
      return t.gotraTooLong;
    case "messageTooLong":
      return t.required;
    case "phoneInvalid":
      return t.invalidPhone;
    case "countInvalid":
      return t.invalidCount;
    case "guestRequired":
      return t.guestsRequired;
    default:
      return t.required;
  }
}