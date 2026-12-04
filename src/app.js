const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const roles = ['Admin', 'Technician', 'Academic'];
app.use('/api', (req, res, next) => {
  const role = req.header('x-user-role') || 'Academic';
  req.userRole = roles.includes(role) ? role : 'Academic';
  next();
});

function requireRole(...allowed) {
  return (req, res, next) => {
    if (!allowed.includes(req.userRole)) {
      return res.status(403).json({ error: 'You do not have permission to perform this action.' });
    }
    next();
  };
}
function validText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}
function getEquipment(id) {
  return db.prepare('SELECT * FROM equipment WHERE id = ?').get(id);
}

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'laboratory-management' }));

app.get('/api/dashboard', (req, res) => {
  const equipment = db.prepare('SELECT COUNT(*) AS total FROM equipment').get().total;
  const openFaults = db.prepare("SELECT COUNT(*) AS total FROM faults WHERE status != 'resolved'").get().total;
  const upcomingMaintenance = db.prepare("SELECT COUNT(*) AS total FROM maintenance WHERE status = 'scheduled'").get().total;
  const available = db.prepare("SELECT COUNT(*) AS total FROM equipment WHERE status = 'available'").get().total;
  res.json({ equipment, available, openFaults, upcomingMaintenance });
});

app.get('/api/equipment', (req, res) => {
  const search = (req.query.search || '').trim();
  const rows = search
    ? db.prepare(`SELECT * FROM equipment WHERE code LIKE ? OR name LIKE ? OR location LIKE ? ORDER BY id DESC`)
      .all(`%${search}%`, `%${search}%`, `%${search}%`)
    : db.prepare('SELECT * FROM equipment ORDER BY id DESC').all();
  res.json(rows);
});

app.get('/api/equipment/:id', (req, res) => {
  const row = getEquipment(req.params.id);
  if (!row) return res.status(404).json({ error: 'Equipment not found.' });
  res.json(row);
});

app.post('/api/equipment', requireRole('Admin'), (req, res) => {
  const { code, name, description = '', location, status = 'available' } = req.body;
  if (![code, name, location].every(validText)) {
    return res.status(400).json({ error: 'Code, name and location are required.' });
  }
  try {
    const result = db.prepare(`INSERT INTO equipment (code,name,description,location,status)
      VALUES (?,?,?,?,?)`).run(code.trim(), name.trim(), description, location.trim(), status);
    res.status(201).json(getEquipment(result.lastInsertRowid));
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') return res.status(409).json({ error: 'Equipment code already exists.' });
    return res.status(400).json({ error: 'Invalid equipment data.' });
  }
});

app.put('/api/equipment/:id', requireRole('Admin', 'Technician'), (req, res) => {
  const current = getEquipment(req.params.id);
  if (!current) return res.status(404).json({ error: 'Equipment not found.' });
  const allowedStatuses = ['available', 'booked', 'under maintenance', 'out of service'];
  const name = req.body.name ?? current.name;
  const location = req.body.location ?? current.location;
  const description = req.body.description ?? current.description;
  const status = req.body.status ?? current.status;
  if (!validText(name) || !validText(location) || !allowedStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid equipment fields or status.' });
  }
  db.prepare('UPDATE equipment SET name=?,description=?,location=?,status=? WHERE id=?')
    .run(name.trim(), description, location.trim(), status, req.params.id);
  res.json(getEquipment(req.params.id));
});

app.delete('/api/equipment/:id', requireRole('Admin'), (req, res) => {
  const result = db.prepare('DELETE FROM equipment WHERE id=?').run(req.params.id);
  if (!result.changes) return res.status(404).json({ error: 'Equipment not found.' });
  res.status(204).send();
});

app.get('/api/bookings', (req, res) => {
  res.json(db.prepare(`SELECT b.*, e.code AS equipment_code, e.name AS equipment_name
    FROM bookings b JOIN equipment e ON e.id=b.equipment_id ORDER BY b.id DESC`).all());
});

app.post('/api/bookings', (req, res) => {
  const { equipmentId, bookedBy, startAt, endAt } = req.body;
  if (!equipmentId || !validText(bookedBy) || !validText(startAt) || !validText(endAt)) {
    return res.status(400).json({ error: 'Equipment, booker, start and end are required.' });
  }
  const start = Date.parse(startAt);
  const end = Date.parse(endAt);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end) {
    return res.status(400).json({ error: 'Booking start must be a valid date before the end date.' });
  }
  const equipment = getEquipment(equipmentId);
  if (!equipment) return res.status(404).json({ error: 'Equipment not found.' });
  if (equipment.status !== 'available') return res.status(409).json({ error: 'Equipment is not currently available.' });
  const conflict = db.prepare(`SELECT id FROM bookings
    WHERE equipment_id=? AND status='confirmed' AND start_at < ? AND end_at > ?`)
    .get(equipmentId, endAt, startAt);
  if (conflict) return res.status(409).json({ error: 'This equipment already has an overlapping booking.' });
  const result = db.prepare(`INSERT INTO bookings (equipment_id,booked_by,start_at,end_at)
    VALUES (?,?,?,?)`).run(equipmentId, bookedBy.trim(), startAt, endAt);
  res.status(201).json(db.prepare('SELECT * FROM bookings WHERE id=?').get(result.lastInsertRowid));
});

app.put('/api/bookings/:id/cancel', (req, res) => {
  const result = db.prepare("UPDATE bookings SET status='cancelled' WHERE id=? AND status='confirmed'").run(req.params.id);
  if (!result.changes) return res.status(404).json({ error: 'Active booking not found.' });
  res.json(db.prepare('SELECT * FROM bookings WHERE id=?').get(req.params.id));
});

app.get('/api/faults', (req, res) => {
  res.json(db.prepare(`SELECT f.*, e.code AS equipment_code, e.name AS equipment_name
    FROM faults f JOIN equipment e ON e.id=f.equipment_id ORDER BY f.id DESC`).all());
});

app.post('/api/faults', (req, res) => {
  const { equipmentId, reportedBy, description } = req.body;
  if (!equipmentId || !validText(reportedBy) || !validText(description)) {
    return res.status(400).json({ error: 'Equipment, reporter and description are required.' });
  }
  if (!getEquipment(equipmentId)) return res.status(404).json({ error: 'Equipment not found.' });
  const result = db.prepare('INSERT INTO faults (equipment_id,reported_by,description) VALUES (?,?,?)')
    .run(equipmentId, reportedBy.trim(), description.trim());
  res.status(201).json(db.prepare('SELECT * FROM faults WHERE id=?').get(result.lastInsertRowid));
});

app.put('/api/faults/:id', requireRole('Technician', 'Admin'), (req, res) => {
  const status = req.body.status;
  if (!['open', 'in progress', 'resolved'].includes(status)) return res.status(400).json({ error: 'Invalid fault status.' });
  const result = db.prepare('UPDATE faults SET status=? WHERE id=?').run(status, req.params.id);
  if (!result.changes) return res.status(404).json({ error: 'Fault not found.' });
  res.json(db.prepare('SELECT * FROM faults WHERE id=?').get(req.params.id));
});

app.get('/api/maintenance', (req, res) => {
  res.json(db.prepare(`SELECT m.*, e.code AS equipment_code, e.name AS equipment_name
    FROM maintenance m JOIN equipment e ON e.id=m.equipment_id ORDER BY m.scheduled_at`).all());
});

app.post('/api/maintenance', requireRole('Technician', 'Admin'), (req, res) => {
  const { equipmentId, technician, scheduledAt, notes = '' } = req.body;
  if (!equipmentId || !validText(technician) || !validText(scheduledAt) || !Number.isFinite(Date.parse(scheduledAt))) {
    return res.status(400).json({ error: 'Valid equipment, technician and scheduled date are required.' });
  }
  if (!getEquipment(equipmentId)) return res.status(404).json({ error: 'Equipment not found.' });
  const result = db.prepare('INSERT INTO maintenance (equipment_id,technician,scheduled_at,notes) VALUES (?,?,?,?)')
    .run(equipmentId, technician.trim(), scheduledAt, notes);
  db.prepare("UPDATE equipment SET status='under maintenance' WHERE id=?").run(equipmentId);
  res.status(201).json(db.prepare('SELECT * FROM maintenance WHERE id=?').get(result.lastInsertRowid));
});

app.put('/api/maintenance/:id', requireRole('Technician', 'Admin'), (req, res) => {
  const status = req.body.status;
  if (!['scheduled', 'completed', 'overdue'].includes(status)) return res.status(400).json({ error: 'Invalid maintenance status.' });
  const result = db.prepare('UPDATE maintenance SET status=? WHERE id=?').run(status, req.params.id);
  if (!result.changes) return res.status(404).json({ error: 'Maintenance record not found.' });
  const item = db.prepare('SELECT * FROM maintenance WHERE id=?').get(req.params.id);
  if (status === 'completed') db.prepare("UPDATE equipment SET status='available' WHERE id=? AND status='under maintenance'").run(item.equipment_id);
  res.json(item);
});

module.exports = { app, db };
