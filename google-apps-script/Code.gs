/**
 * Google Sheets RSVP service for the S Srinivas Shashtipoorthi invitation.
 * Deploy as a Web app running as the spreadsheet owner, with access set to Anyone.
 * The SPREADSHEET_ID and ADMIN_PASSWORD values are supplied in Script Properties.
 */
const HEADERS = [
  'Timestamp', 'Name', 'Phone', 'Relationship', 'Attending', 'Adults', 'Children',
  'Seniors', 'Total Guests', 'Dietary Note', 'Travelling From',
  'Accommodation Needed', 'Arrival', 'Message',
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
  const firstRow = sheet.getRange(1, 1, 1, HEADERS.length).getDisplayValues()[0];
  if (firstRow.every(function (value) { return !value; })) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
  }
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
  const phone = text('phone', 24);
  const relationship = text('relationship', 30);
  const attending = text('attending', 8);
  if (name.length < 2 || phone.length < 7 || !/^\+?[\d\s().-]+$/.test(phone)) throw new Error('Check your name and phone number.');
  if (!['Family / Relative', 'Friend', 'Neighbour', 'Colleague'].includes(relationship)) throw new Error('Invalid relationship.');
  if (!['Yes', 'No', 'Maybe'].includes(attending)) throw new Error('Invalid attendance response.');
  const counts = ['adults', 'children', 'seniors'].map(function (key) {
    const value = data[key];
    if (!Number.isInteger(value) || value < 0 || value > 40) throw new Error('Invalid guest count.');
    return value;
  });
  const outside = data.outsideUdupi === true;
  const travelingFrom = outside ? text('travellingFrom', 100) : '';
  if (outside && travelingFrom.length < 2) throw new Error('Add the place you are travelling from.');
  const message = text('message', 1000);
  const dietaryNote = text('dietaryNote', 300);
  const accommodationNeeded = outside && data.accommodationNeeded === true;
  const arrival = attending === 'No' ? 'Not attending' : text('arrival', 30);
  if (attending !== 'No' && !['Morning ceremony', 'Only lunch'].includes(arrival)) throw new Error('Select when you plan to arrive.');
  const activeCounts = attending === 'No' ? [0, 0, 0] : counts;
  if (attending !== 'No' && activeCounts.every(function (count) { return count === 0; })) throw new Error('Add at least one adult, child, or senior guest.');
  return [
    new Date(), name, phone, relationship, attending, activeCounts[0], activeCounts[1], activeCounts[2],
    activeCounts[0] + activeCounts[1] + activeCounts[2], dietaryNote, travelingFrom,
    accommodationNeeded ? 'Yes' : 'No', arrival, message,
  ];
}

function encodeWorkbook_(sheet) {
  const exported = SpreadsheetApp.getActiveSpreadsheet();
  const blob = DriveApp.getFileById(exported.getId()).getBlob().getBytes();
  return Utilities.base64Encode(blob);
}

function doPost(event) {
  const lock = LockService.getScriptLock();
  try {
    const encoded = event && event.parameter ? event.parameter.payload : '';
    if (typeof encoded !== 'string' || encoded.length > MAX_BODY_LENGTH) throw new Error('RSVP is too long.');
    const payload = JSON.parse(encoded);
    const row = validateRsvp_(payload);
    const sheet = getSheet_();
    const phoneKey = row[2].replace(/\D/g, '');
    lock.waitLock(10000);
    const lastRow = sheet.getLastRow();
    let existingRow = 0;
    if (lastRow > 1) {
      const phones = sheet.getRange(2, 3, lastRow - 1, 1).getDisplayValues();
      for (let index = phones.length - 1; index >= 0; index--) {
        if (phones[index][0].replace(/\D/g, '') === phoneKey) {
          existingRow = index + 2;
          break;
        }
      }
    }
    row[2] = "'" + row[2];
    if (existingRow) {
      row[0] = sheet.getRange(existingRow, 1).getValue() || row[0];
      sheet.getRange(existingRow, 1, 1, HEADERS.length).setValues([row]);
    } else {
      sheet.appendRow(row);
    }
    return jsonResponse({ ok: true, updated: Boolean(existingRow) });
  } catch (error) {
    return jsonResponse({ ok: false, error: error && error.message ? error.message : 'Could not save RSVP.' });
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function doGet(event) {
  try {
    const action = event && event.parameter ? event.parameter.action : '';
    if (action !== 'list' && action !== 'export') return jsonResponse({ ok: false, error: 'Unknown action.' });
    const suppliedPassword = event.parameter.password || '';
    const actualPassword = getSecret_('ADMIN_PASSWORD');
    if (suppliedPassword.length !== actualPassword.length || suppliedPassword !== actualPassword) {
      return jsonResponse({ ok: false, error: 'Organizer password is incorrect.' });
    }
    const sheet = getSheet_();
    if (action === 'list') {
      const values = sheet.getDataRange().getValues();
      const guests = values.slice(1).filter(function (row) { return row[1]; }).map(function (row) {
        const timestamp = row[0] instanceof Date ? row[0].toISOString() : String(row[0] || '');
        return {
          timestamp: timestamp, name: String(row[1]), phone: String(row[2]).replace(/^'/, ''),
          relationship: String(row[3]), attending: String(row[4]), adults: Number(row[5]) || 0,
          children: Number(row[6]) || 0, seniors: Number(row[7]) || 0, totalGuests: Number(row[8]) || 0,
          dietaryNote: String(row[9] || ''), travellingFrom: String(row[10] || ''),
          accommodationNeeded: row[11] === true || row[11] === 'Yes', arrival: String(row[12] || ''), message: String(row[13] || ''),
        };
      });
      return jsonResponse({ ok: true, guests: guests });
    }
    const filename = 'shashtipoorthi-rsvps.xlsx';
    const base64 = encodeWorkbook_(sheet);
    return jsonResponse({ ok: true, filename: filename, base64: base64 });
  } catch (error) {
    return jsonResponse({ ok: false, error: error && error.message ? error.message : 'Could not read RSVPs.' });
  }
}
