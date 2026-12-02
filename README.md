# Shashthi Purthi Sambhrama invitation

Mobile-friendly bilingual invitation and RSVP site for S Srinivas's celebration on Sunday, 24 January 2027.

## Connect RSVP responses to Google Sheets

The site sends RSVP submissions to a Google Apps Script web app. The spreadsheet is the source of truth; until the web app URL is configured, the site reports that an RSVP was not saved.

1. Create a Google Sheet for the guest list.
2. In the sheet, open **Extensions → Apps Script** and replace the editor contents with `google-apps-script/Code.gs`.
3. In Apps Script, open **Project Settings → Script properties** and add:
   - `SPREADSHEET_ID`: the value between `/d/` and `/edit` in the Sheet URL.
   - `ADMIN_PASSWORD`: a strong password for the organizer view.
4. Choose **Deploy → New deployment → Web app**. Set **Execute as** to your account and **Who has access** to **Anyone**, then deploy and authorize the requested Google permissions.
5. Copy the deployment URL ending in `/exec`. Add it to the app's server environment as `RSVP_APPS_SCRIPT_URL`, then publish the app again.
6. Submit a test RSVP and confirm it appears in the sheet. Use the **Organiser** link in the invitation footer and the password from step 3 to review responses or download the `.xlsx` file.

The RSVP sheet stores Timestamp, Name, Gotra, Phone, Relationship, Attending, Adults, Children, Seniors, Total Guests, and Blessing Message. The Apps Script updates an existing RSVP sheet to these columns when it next receives a request; redeploy the Apps Script after replacing its code.

The public app only accepts the organizer password for guest-list and export requests. Keep the Apps Script deployment URL in server configuration; do not put it in browser code.

## Optional self-hosted Express + ExcelJS service

The separate `express-alternative/server.cjs` service stores responses in a local `rsvp.xlsx` file. It is an alternative to Google Sheets and is not connected to the hosted invitation automatically.

```sh
cd express-alternative
npm init -y
npm install express exceljs
RSVP_ADMIN_PASSWORD='choose-a-strong-password' RSVP_FILE='./rsvp.xlsx' node server.cjs
```

It listens on port `3001` by default (`RSVP_PORT` changes the port). Its RSVP endpoint is `POST /api/rsvp`; organizer routes are `GET /api/admin/guests` and `GET /api/admin/export`, protected by the `x-organizer-password` request header. Keep the server private, use HTTPS when exposed, and back up the workbook.

## Local development

The website uses TanStack Start, React, TypeScript, and Tailwind CSS. Install dependencies with Bun and start the development server:

```sh
bun install
bun run dev
```
