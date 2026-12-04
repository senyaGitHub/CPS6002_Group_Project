const request = require('supertest');
const path = require('path');
const fs = require('fs');

const tempDb = path.join(__dirname, '..', '..', 'data', 'test-smoke.db');
process.env.DB_PATH = tempDb;
const { app, db } = require('../../src/app');

afterAll(() => {
  db.close();
  for (const suffix of ['', '-shm', '-wal']) {
    try { fs.unlinkSync(tempDb + suffix); } catch (_) {}
  }
});

describe('API smoke tests', () => {
  test('health endpoint responds successfully', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  test('equipment list includes seeded sample equipment', async () => {
    const response = await request(app).get('/api/equipment');
    expect(response.status).toBe(200);
    expect(response.body.length).toBeGreaterThan(0);
  });

  test('academic role cannot create equipment', async () => {
    const response = await request(app)
      .post('/api/equipment')
      .set('x-user-role', 'Academic')
      .send({ code: 'TEST-999', name: 'Test item', location: 'Lab 1' });
    expect(response.status).toBe(403);
  });
});
