const request = require('supertest');

// Use a temporary in-memory database.
process.env.DB_PATH = ':memory:';

const { app, db } = require('../../src/app');

let equipmentId;

const equipment = {
    code: 'TEST-001',
    name: 'Test Microscope',
    description: 'Equipment for integration testing',
    location: 'Lab 1',
    status: 'available'
};

// Create fresh test data before every test.
beforeEach(async () => {
    db.exec(`
        DELETE FROM bookings;
        DELETE FROM faults;
        DELETE FROM maintenance;
        DELETE FROM equipment;
    `);

    const response = await request(app)
        .post('/api/equipment')
        .set('x-user-role', 'Admin')
        .send(equipment);

    expect(response.status).toBe(201);
    equipmentId = response.body.id;
});

afterAll(() => {
    db.close();
});

describe('Equipment API integration tests', () => {

    test('INT-01: Admin can create equipment', async () => {
        const response = await request(app)
            .post('/api/equipment')
            .set('x-user-role', 'Admin')
            .send({
                ...equipment,
                code: 'TEST-002'
            });

        expect(response.status).toBe(201);
        expect(response.body.name).toBe('Test Microscope');

        const saved = db.prepare(
            'SELECT * FROM equipment WHERE id = ?'
        ).get(response.body.id);

        expect(saved).toBeDefined();
        expect(saved.code).toBe('TEST-002');
    });

    test('INT-02: Equipment without a name is rejected', async () => {
        const response = await request(app)
            .post('/api/equipment')
            .set('x-user-role', 'Admin')
            .send({
                code: 'TEST-002',
                location: 'Lab 1'
            });

        expect(response.status).toBe(400);
        expect(response.body.error).toBeDefined();
    });

    test('INT-03: Equipment search returns matching results', async () => {
        const response = await request(app)
            .get('/api/equipment')
            .query({ search: 'Microscope' });

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(1);
        expect(response.body[0].name).toBe('Test Microscope');
    });

    test('INT-04: Duplicate equipment code is rejected', async () => {
        const response = await request(app)
            .post('/api/equipment')
            .set('x-user-role', 'Admin')
            .send(equipment);

        expect(response.status).toBe(409);
    });

    test('INT-05: Nonexistent equipment returns 404', async () => {
        const response = await request(app)
            .get('/api/equipment/999999');

        expect(response.status).toBe(404);
    });

    test('INT-06: Admin can delete equipment', async () => {
        const response = await request(app)
            .delete(`/api/equipment/${equipmentId}`)
            .set('x-user-role', 'Admin');

        expect(response.status).toBe(204);

        const result = await request(app)
            .get(`/api/equipment/${equipmentId}`);

        expect(result.status).toBe(404);
    });

    test('INT-07: Technician can update equipment', async () => {
        const response = await request(app)
            .put(`/api/equipment/${equipmentId}`)
            .set('x-user-role', 'Technician')
            .send({
                status: 'out of service'
            });

        expect(response.status).toBe(200);
        expect(response.body.status).toBe('out of service');

        const saved = db.prepare(
            'SELECT * FROM equipment WHERE id = ?'
        ).get(equipmentId);

        expect(saved.status).toBe('out of service');
    });

});

describe('Booking API integration tests', () => {

    function bookingData() {
        return {
            equipmentId,
            bookedBy: 'Test Student',
            startAt: '2026-12-10T10:00:00Z',
            endAt: '2026-12-10T11:00:00Z'
        };
    }

    test('INT-08: Valid booking is created', async () => {
        const response = await request(app)
            .post('/api/bookings')
            .send(bookingData());

        expect(response.status).toBe(201);
        expect(response.body.equipment_id).toBe(equipmentId);
        expect(response.body.status).toBe('confirmed');

        const saved = db.prepare(
            'SELECT * FROM bookings WHERE id = ?'
        ).get(response.body.id);

        expect(saved).toBeDefined();
        expect(saved.booked_by).toBe('Test Student');
    });

    test('INT-09: Overlapping booking is rejected', async () => {
        const first = await request(app)
            .post('/api/bookings')
            .send(bookingData());

        expect(first.status).toBe(201);

        const second = await request(app)
            .post('/api/bookings')
            .send({
                ...bookingData(),
                bookedBy: 'Another Student',
                startAt: '2026-12-10T10:30:00Z',
                endAt: '2026-12-10T11:30:00Z'
            });

        expect(second.status).toBe(409);

        const count = db.prepare(
            'SELECT COUNT(*) AS total FROM bookings'
        ).get();

        expect(count.total).toBe(1);
    });

    test('INT-10: Back-to-back bookings are accepted', async () => {
        const first = await request(app)
            .post('/api/bookings')
            .send(bookingData());

        expect(first.status).toBe(201);

        const second = await request(app)
            .post('/api/bookings')
            .send({
                ...bookingData(),
                startAt: '2026-12-10T11:00:00Z',
                endAt: '2026-12-10T12:00:00Z'
            });

        expect(second.status).toBe(201);
    });

    test('INT-11: Invalid booking duration is rejected', async () => {
        const response = await request(app)
            .post('/api/bookings')
            .send({
                ...bookingData(),
                endAt: '2026-12-10T09:00:00Z'
            });

        expect(response.status).toBe(400);
    });

    test('INT-12: Booking nonexistent equipment is rejected', async () => {
        const response = await request(app)
            .post('/api/bookings')
            .send({
                ...bookingData(),
                equipmentId: 999999
            });

        expect(response.status).toBe(404);
    });

    test('INT-13: Booking can be cancelled', async () => {
        const booking = await request(app)
            .post('/api/bookings')
            .send(bookingData());

        expect(booking.status).toBe(201);

        const response = await request(app)
            .put(`/api/bookings/${booking.body.id}/cancel`);

        expect(response.status).toBe(200);
        expect(response.body.status).toBe('cancelled');
    });

    test('INT-14: Unavailable equipment cannot be booked', async () => {
        const update = await request(app)
            .put(`/api/equipment/${equipmentId}`)
            .set('x-user-role', 'Admin')
            .send({ status: 'out of service' });

        expect(update.status).toBe(200);

        const response = await request(app)
            .post('/api/bookings')
            .send(bookingData());

        expect(response.status).toBe(409);
    });

});

describe('Role permission integration tests', () => {

    test.each([
        ['Admin', true, 201],
        ['Admin', false, 400],
        ['Academic', true, 403],
        ['Academic', false, 403],
        ['Technician', true, 403],
        ['Technician', false, 403]
    ])(
        'INT-15: Role %s, valid input %s, expected status %i',
        async (role, validInput, expectedStatus) => {

            const data = {
                ...equipment,
                code: 'TEST-002'
            };

            if (!validInput) {
                delete data.name;
            }

            const response = await request(app)
                .post('/api/equipment')
                .set('x-user-role', role)
                .send(data);

            expect(response.status).toBe(expectedStatus);
        }
    );

});

describe('Fault API integration tests', () => {

    test('INT-16: User can submit a fault report', async () => {
        const response = await request(app)
            .post('/api/faults')
            .send({
                equipmentId,
                reportedBy: 'Test Student',
                description: 'Microscope does not turn on'
            });

        expect(response.status).toBe(201);
        expect(response.body.status).toBe('open');
        expect(response.body.equipment_id).toBe(equipmentId);
    });

    test('INT-17: Empty fault description is rejected', async () => {
        const response = await request(app)
            .post('/api/faults')
            .send({
                equipmentId,
                reportedBy: 'Test Student',
                description: ''
            });

        expect(response.status).toBe(400);
    });

    test('INT-18: Technician can resolve a fault', async () => {
        const fault = await request(app)
            .post('/api/faults')
            .send({
                equipmentId,
                reportedBy: 'Test Student',
                description: 'Power failure'
            });

        expect(fault.status).toBe(201);

        const response = await request(app)
            .put(`/api/faults/${fault.body.id}`)
            .set('x-user-role', 'Technician')
            .send({
                status: 'resolved'
            });

        expect(response.status).toBe(200);
        expect(response.body.status).toBe('resolved');
    });

});

describe('Maintenance API integration tests', () => {

    test('INT-19: Scheduling maintenance updates equipment', async () => {
        const response = await request(app)
            .post('/api/maintenance')
            .set('x-user-role', 'Technician')
            .send({
                equipmentId,
                technician: 'Test Technician',
                scheduledAt: '2026-12-12T10:00:00Z',
                notes: 'Routine maintenance'
            });

        expect(response.status).toBe(201);
        expect(response.body.status).toBe('scheduled');

        const item = await request(app)
            .get(`/api/equipment/${equipmentId}`);

        expect(item.body.status).toBe('under maintenance');
    });

    test('INT-20: Completing maintenance makes equipment available', async () => {
        const maintenance = await request(app)
            .post('/api/maintenance')
            .set('x-user-role', 'Technician')
            .send({
                equipmentId,
                technician: 'Test Technician',
                scheduledAt: '2026-12-12T10:00:00Z'
            });

        expect(maintenance.status).toBe(201);

        const response = await request(app)
            .put(`/api/maintenance/${maintenance.body.id}`)
            .set('x-user-role', 'Technician')
            .send({
                status: 'completed'
            });

        expect(response.status).toBe(200);
        expect(response.body.status).toBe('completed');

        const item = await request(app)
            .get(`/api/equipment/${equipmentId}`);

        expect(item.body.status).toBe('available');
    });

});

describe('Dashboard API integration tests', () => {

    test('INT-21: Dashboard reflects database contents', async () => {
        const response = await request(app)
            .get('/api/dashboard');

        expect(response.status).toBe(200);
        expect(response.body.equipment).toBe(1);
        expect(response.body.available).toBe(1);
        expect(response.body.openFaults).toBe(0);
        expect(response.body.upcomingMaintenance).toBe(0);
    });

});