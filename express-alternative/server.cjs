/** Optional self-hosted alternative. Configure RSVP_PORT and RSVP_ADMIN_PASSWORD. */
const express = require('express');
const ExcelJS = require('exceljs');
const path = require('node:path');
const fs = require('node:fs/promises');
const { randomUUID, timingSafeEqual } = require('node:crypto');

const app = express();
const filePath = path.resolve(process.env.RSVP_FILE || 'rsvp.xlsx');
const port = Number(process.env.RSVP_PORT) || 3001;
const adminPassword = process.env.RSVP_ADMIN_PASSWORD;
const MAX_JSON_BYTES = 8192;
const MAX_ROWS = 50000;
let fileQueue = Promise.resolve();
if (!adminPassword) throw new Error('Set RSVP_ADMIN_PASSWORD before starting the organizer server.');

const headers = ['Timestamp', 'Name', 'Phone', 'Relationship', 'Attending', 'Adults', 'Children', 'Seniors', 'Total Guests', 'Dietary Note', 'Travelling From', 'Accommodation Needed', 'Arrival', 'Message'];
app.use(express.json({ limit: MAX_JSON_BYTES }));

function safeEqual(candidate, expected) {
  const a = Buffer.from(candidate || '', 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}
function admin(req, res, next) {
  if (!safeEqual(req.get('x-organizer-password') || '', adminPassword)) return res.status(401).json({ error: 'Organizer password is incorrect.' });
  next();
}
function normalizePhone(value) { return value.replace(/\D/g, ''); }

function validate(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Enter a valid RSVP.');
  const text = (key, max) => {
    if (typeof input[key] !== 'string' || input[key].trim().length > max) throw new Error('Check ' + key + '.');
    return input[key].trim();
  };
  const name = text('name', 100);
  const phone = text('phone', 24);
  const relationship = text('relationship', 30);
  const attending = text('attending', 8);
  if (name.length < 2 || phone.length < 7 || !/^\+?[\d\s().-]+$/.test(phone)) throw new Error('Check your name and phone number.');
  if (!['Family / Relative', 'Friend', 'Neighbour', 'Colleague'].includes(relationship)) throw new Error('Select a relationship.');
  if (!['Yes', 'No', 'Maybe'].includes(attending)) throw new Error('Select an attendance response.');
  const counts = ['adults', 'children', 'seniors'].map(key => {
    if (!Number.isSafeInteger(input[key]) || input[key] < 0 || input[key] > 40) throw new Error('Guest counts must be from 0 to 40.');
    return input[key];
  });
  const outside = input.outsideUdupi === true;
  const travellingFrom = outside ? text('travellingFrom', 100) : '';
  if (outside && travellingFrom.length < 2) throw new Error('Add the place you are travelling from.');
  const activeCounts = attending === 'No' ? [0, 0, 0] : counts;
  if (attending !== 'No' && activeCounts.every(count => count === 0)) throw new Error('Add at least one guest.');
  const arrival = attending === 'No' ? 'Not attending' : text('arrival', 30);
  if (attending !== 'No' && !['Morning ceremony', 'Only lunch'].includes(arrival)) throw new Error('Select an arrival time.');
  return {
    timestamp: new Date().toISOString(), name, phone, relationship, attending,
    adults: activeCounts[0], children: activeCounts[1], seniors: activeCounts[2],
    totalGuests: activeCounts.reduce((sum, count) => sum + count, 0),
    dietaryNote: text('dietaryNote', 300), travellingFrom,
    accommodationNeeded: outside && input.accommodationNeeded === true,
    arrival, message: text('message', 1000),
  };
}

async function withWorkbook(action) {
  const operation = fileQueue.then(action);
  fileQueue = operation.then(() => {}, () => {});
  return operation;
}
async function loadWorkbook() {
  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.readFile(filePath);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    const worksheet = workbook.addWorksheet('RSVPs');
    worksheet.addRow(headers);
    worksheet.getRow(1).font = { bold: true };
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await workbook.xlsx.writeFile(filePath);
  }
  const worksheet = workbook.getWorksheet('RSVPs') || workbook.worksheets[0];
  return { workbook, worksheet };
}
function rowToGuest(row) {
  return {
    timestamp: row.getCell(1).value instanceof Date ? row.getCell(1).value.toISOString() : String(row.getCell(1).value || ''),
    name: String(row.getCell(2).value || ''), phone: String(row.getCell(3).value || ''),
    relationship: String(row.getCell(4).value || ''), attending: String(row.getCell(5).value || ''),
    adults: Number(row.getCell(6).value) || 0, children: Number(row.getCell(7).value) || 0,
    seniors: Number(row.getCell(8).value) || 0, totalGuests: Number(row.getCell(9).value) || 0,
    dietaryNote: String(row.getCell(10).value || ''), travellingFrom: String(row.getCell(11).value || ''),
    accommodationNeeded: row.getCell(12).value === true, arrival: String(row.getCell(13).value || ''),
    message: String(row.getCell(14).value || ''),
  };
}

app.post('/api/rsvp', async (req, res) => {
  try {
    const guest = validate(req.body);
    const updated = await withWorkbook(async () => {
      const { workbook, worksheet } = await loadWorkbook();
      if (worksheet.rowCount > MAX_ROWS) throw new Error('The RSVP sheet has reached its row limit.');
      const key = normalizePhone(guest.phone);
      let existing;
      for (let index = 2; index <= worksheet.rowCount; index++) {
        if (normalizePhone(String(worksheet.getRow(index).getCell(3).value || '')) === key) existing = worksheet.getRow(index);
      }
      const rowValues = [existing?.getCell(1).value || guest.timestamp, guest.name, "'" + guest.phone, guest.relationship, guest.attending, guest.adults, guest.children, guest.seniors, guest.totalGuests, guest.dietaryNote, guest.travellingFrom, guest.accommodationNeeded ? 'Yes' : 'No', guest.arrival, guest.message];
      const target = existing || worksheet.addRow([]);
      target.values = rowValues;
      await workbook.xlsx.writeFile(filePath);
      return Boolean(existing);
    });
    res.json({ ok: true, updated });
  } catch (error) { res.status(400).json({ ok: false, error: error.message || 'Could not save RSVP.' }); }
});

app.get('/api/admin/guests', admin, async (_req, res) => {
  try {
    const guests = await withWorkbook(async () => {
      const { worksheet } = await loadWorkbook();
      return worksheet.getRows(2, Math.max(worksheet.rowCount - 1, 0))?.map(rowToGuest).filter(guest => guest.name) || [];
    });
    res.json({ ok: true, guests });
  } catch (error) { res.status(500).json({ error: 'Could not read the RSVP workbook.' }); }
});

app.get('/api/admin/export', admin, async (_req, res) => {
  try {
    await withWorkbook(async () => {
      const { worksheet } = await loadWorkbook();
      const bytes = await worksheet.workbook.xlsx.writeBuffer();
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="shashtipoorthi-rsvps.xlsx"');
      res.send(Buffer.from(bytes));
    });
  } catch (error) { res.status(500).json({ error: 'Could not export the RSVP workbook.' }); }
});

app.listen(port, () => console.log('Shashtipoorthi RSVP server listening on port ' + port));
