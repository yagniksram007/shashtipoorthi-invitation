/**
 * Google Sheets RSVP service for the S Srinivas Shashtipoorthi invitation.
 * Deploy as a Web app running as the spreadsheet owner, with access set to Anyone.
 * The SPREADSHEET_ID and ADMIN_PASSWORD values are supplied in Script Properties.
 */
const HEADERS = [
  'Timestamp', 'Name', 'Gotra', 'Phone', 'Relationship', 'Attending', 'Adults',
  'Children', 'Seniors', 'Total Guests', 'Blessing Message',
];
const SHEET_NAME = 'RSVPs';
const MAX_BODY_LENGTH = 6000;

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSecret_(key) {
  const value = PropertiesService.getScriptProperties().getProperty(key);
  if (!value) throw new Error('Missing script property: ' + key);
  return value;
}

function getSheet_() {
  const spreadsheet = SpreadsheetApp.openById(getSecret_('SPREADSHEET_ID'));
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0 || sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getDisplayValues()[0].every(function (value) { return !value; })) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
    return sheet;
  }

  const oldHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  if (HEADERS.every(function (header, index) { return oldHeaders[index] === header; }) && oldHeaders.length === HEADERS.length) return sheet;

  const oldRows = sheet.getLastRow() > 1
    ? sheet.getRange(2, 1, sheet.getLastRow() - 1, oldHeaders.length).getValues()
    : [];
  const oldIndex = function (header) { return oldHeaders.indexOf(header); };
  const oldValue = function (row, header, fallback) {
    const index = oldIndex(header);
    if (index >= 0) return row[index];
    const fallbackIndex = fallback ? oldIndex(fallback) : -1;
    return fallbackIndex >= 0 ? row[fallbackIndex] : '';
  };
  const migratedRows = oldRows.filter(function (row) { return oldValue(row, 'Name'); }).map(function (row) {
    return [
      oldValue(row, 'Timestamp'), oldValue(row, 'Name'), oldValue(row, 'Gotra'), oldValue(row, 'Phone'),
      oldValue(row, 'Relationship'), oldValue(row, 'Attending'), oldValue(row, 'Adults'),
      oldValue(row, 'Children'), oldValue(row, 'Seniors'), oldValue(row, 'Total Guests'),
      oldValue(row, 'Blessing Message', 'Message'),
    ];
  });
  sheet.clearContents();
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  if (migratedRows.length) sheet.getRange(2, 1, migratedRows.length, HEADERS.length).setValues(migratedRows);
  sheet.setFrozenRows(1);
  return sheet;
}

function validateRsvp_(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid RSVP.');
  const text = function (key, max) {
    const value = data[key];
    if (typeof value !== 'string' || value.length > max) throw new Error('Invalid ' + key + '.');
    return value.trim();
  };
  const name = text('name', 100);
  const gotra = text('gotra', 100);
  const phone = text('phone', 24);
  const relationship = text('relationship', 30);
  const attending = text('attending', 8);
  if (name.length < 2 || gotra.length < 2 || phone.length < 7 || !/^\+?[\d\s().-]+$/.test(phone)) throw new Error('Check your name, Gotra, and phone number.');
  if (!['Family / Relative', 'Friend', 'Neighbour', 'Colleague'].includes(relationship)) throw new Error('Invalid relationship.');
  if (!['Yes', 'No'].includes(attending)) throw new Error('Invalid attendance response.');
  const counts = ['adults', 'children', 'seniors'].map(function (key) {
    const value = data[key];
    if (!Number.isInteger(value) || value < 0 || value > 40) throw new Error('Invalid guest count.');
    return value;
  });
  const message = text('message', 1000);
  const activeCounts = attending === 'No' ? [0, 0, 0] : counts;
  if (attending !== 'No' && activeCounts.every(function (count) { return count === 0; })) throw new Error('Add at least one adult, child, or senior guest.');
  return [
    new Date(), name, gotra, phone, relationship, attending, activeCounts[0], activeCounts[1], activeCounts[2],
    activeCounts[0] + activeCounts[1] + activeCounts[2], message,
  ];
}

function encodeWorkbook_(sheet) {
  const file = DriveApp.getFileById(sheet.getParent().getId());
  const blob = file.getAs(MimeType.MICROSOFT_EXCEL);
  return Utilities.base64Encode(blob.getBytes());
}

function listGuests_(sheet) {
  const values = sheet.getDataRange().getValues();
  return values.slice(1).filter(function (row) { return row[1]; }).map(function (row) {
    const timestamp = row[0] instanceof Date ? row[0].toISOString() : String(row[0] || '');
    return {
      timestamp: timestamp, name: String(row[1]), gotra: String(row[2] || ''), phone: String(row[3]).replace(/^'/, ''),
      relationship: String(row[4]), attending: String(row[5]), adults: Number(row[6]) || 0,
      children: Number(row[7]) || 0, seniors: Number(row[8]) || 0, totalGuests: Number(row[9]) || 0,
      message: String(row[10] || ''),
    };
  });
}

function doPost(event) {
  const lock = LockService.getScriptLock();
  try {
    const encoded = event && event.parameter ? event.parameter.payload : '';
    if (typeof encoded !== 'string' || encoded.length > MAX_BODY_LENGTH) throw new Error('Request is too long.');
    const payload = JSON.parse(encoded);

    if (payload.action === 'submit') {
      const row = validateRsvp_(payload.guest);
      const sheet = getSheet_();
      const phoneKey = row[3].replace(/\D/g, '');
      lock.waitLock(10000);
      const lastRow = sheet.getLastRow();
      let existingRow = 0;
      if (lastRow > 1) {
        const phones = sheet.getRange(2, 4, lastRow - 1, 1).getDisplayValues();
        for (let index = phones.length - 1; index >= 0; index--) {
          if (phones[index][0].replace(/\D/g, '') === phoneKey) {
            existingRow = index + 2;
            break;
          }
        }
      }
      row[3] = "'" + row[3];
      if (existingRow) {
        row[0] = sheet.getRange(existingRow, 1).getValue() || row[0];
        sheet.getRange(existingRow, 1, 1, HEADERS.length).setValues([row]);
      } else {
        sheet.appendRow(row);
      }
      return jsonResponse({ ok: true, updated: Boolean(existingRow) });
    }

    if (payload.action !== 'list' && payload.action !== 'export') throw new Error('Unknown action.');
    const suppliedPassword = typeof payload.password === 'string' ? payload.password : '';
    const actualPassword = getSecret_('ADMIN_PASSWORD');
    if (suppliedPassword.length !== actualPassword.length || suppliedPassword !== actualPassword) {
      throw new Error('Organizer password is incorrect.');
    }
    const sheet = getSheet_();
    if (payload.action === 'list') return jsonResponse({ ok: true, guests: listGuests_(sheet) });
    return jsonResponse({
      ok: true,
      filename: 'shashtipoorthi-rsvps.xlsx',
      base64: encodeWorkbook_(sheet),
    });
  } catch (error) {
    return jsonResponse({ ok: false, error: error && error.message ? error.message : 'Could not process the RSVP request.' });
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function doGet() {
  return jsonResponse({ ok: false, error: 'Send RSVP requests using POST.' });
}
