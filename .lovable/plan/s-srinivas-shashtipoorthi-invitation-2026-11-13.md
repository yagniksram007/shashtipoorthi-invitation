# S Srinivas Shashtipoorthi Invitation

## Outcome
Build a mobile-first, bilingual digital invitation and RSVP website, with an organizer dashboard and a real spreadsheet-backed RSVP setup.

## Work
1. Create the invitation at `/` with English/Kannada switching, the supplied celebration details, a live countdown, schedule, directions, calendar download, WhatsApp sharing, validated conditional RSVP fields, and an accessible confirmation state.
2. Add a password-gated organizer view with response/headcount summaries, searchable guests, and an Excel download.
3. Include deployable Google Apps Script + Google Sheet source as the primary RSVP service, using phone-number upserts and server-checked admin access; document sheet connection, deployment, frontend connection, and `.xlsx` export. Include the requested separate Express + ExcelJS alternative, clearly labeled as self-hosted.
4. Match the traditional Udupi/Karnataka palette and motifs, use the generated lamp image, and validate routing, the RSVP calculation/validation, build, and the live preview.

## Technical details
- Keep the deployed website on the existing TanStack Start application.
- Call the Google Apps Script web app through same-origin server functions, keeping the Apps Script URL in server configuration; the spreadsheet is the source of truth, avoiding local-only RSVP records.
- Provide the Apps Script and the optional Node/Express implementation as setup-ready files; do not invent a spreadsheet ID, admin password, or live deployment URL.
- The live storage and admin dashboard require the organizer to deploy the Apps Script and configure its web-app URL. Until configured, the site must not claim an RSVP was stored.
