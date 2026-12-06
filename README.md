# Shashthi Purthi Sambhrama invitation

Bilingual invitation and RSVP site for S Srinivas's celebration on Sunday, 24 January 2027.

## RSVP spreadsheet

The hosted invitation saves each response directly to the connected Google Sheet, **Shasthipoorthi Appa**, on the `Sheet1` tab. No Apps Script deployment, spreadsheet URL setting, or organiser password is needed. The sheet's first row contains these columns:

`Timestamp`, `Name`, `Gotra`, `Phone`, `Relationship`, `Attending`, `Adults`, `Children`, `Seniors`, `Total Guests`, `Blessing Message`.

Submitting again with the same phone number updates that family's existing response. To download an Excel copy, open the Sheet and choose **File → Download → Microsoft Excel (.xlsx)**.

The hosted invitation does not show an organiser page or guest list. Its spreadsheet connection is handled by the server; connection credentials are never placed in the browser.

## Optional self-hosted alternatives

`google-apps-script/Code.gs` and `express-alternative/server.cjs` are standalone alternatives and are not used by the hosted invitation. The Express service stores submissions in a local workbook and requires Node.js, Express, and ExcelJS:

```sh
cd express-alternative
npm init -y
npm install express exceljs
RSVP_ADMIN_PASSWORD='choose-a-strong-password' RSVP_FILE='./rsvp.xlsx' node server.cjs
```

It listens on port `3001` by default (`RSVP_PORT` changes the port). Keep a self-hosted server private, use HTTPS if exposed, and back up its workbook.

## Local development

Install dependencies with Bun and start the development server:

```sh
bun install
bun run dev
```
