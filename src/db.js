const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'lab-management.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new Database(dbPath);
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS equipment (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  location TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'available'
    CHECK(status IN ('available','booked','under maintenance','out of service')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  equipment_id INTEGER NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  booked_by TEXT NOT NULL,
  start_at TEXT NOT NULL,
  end_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed'
    CHECK(status IN ('confirmed','cancelled')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS faults (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  equipment_id INTEGER NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  reported_by TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open'
    CHECK(status IN ('open','in progress','resolved')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS maintenance (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  equipment_id INTEGER NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  technician TEXT NOT NULL,
  scheduled_at TEXT NOT NULL,
  notes TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'scheduled'
    CHECK(status IN ('scheduled','completed','overdue')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`);

const count = db.prepare('SELECT COUNT(*) AS n FROM equipment').get().n;
if (count === 0) {
  const insert = db.prepare(`INSERT INTO equipment (code,name,description,location,status)
    VALUES (@code,@name,@description,@location,@status)`);
  const seed = db.transaction((rows) => rows.forEach((row) => insert.run(row)));
  seed([
    { code: 'MIC-001', name: 'Digital Microscope', description: 'Teaching microscope with camera', location: 'Lab 1', status: 'available' },
    { code: 'OSC-002', name: 'Oscilloscope', description: 'Dual-channel digital oscilloscope', location: 'Electronics Lab', status: 'available' },
    { code: 'LAP-003', name: 'Research Laptop', description: 'Portable research workstation', location: 'Lab 2', status: 'under maintenance' },
    { code: '3DP-004', name: '3D Printer', description: 'FDM teaching printer', location: 'Design Lab', status: 'available' },
    { code: 'CAM-005', name: 'Thermal Camera', description: 'Infrared inspection camera', location: 'Lab 1', status: 'out of service' }
  ]);
}
module.exports = db;
