const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('node:assert/strict');

const BASE_URL = 'http://localhost:3000';

Given('the booking API is available', async function () {
    const response = await fetch(BASE_URL + '/api/health');
    assert.equal(response.status, 200);
});

When('the user requests all bookings', async function () {
    this.response = await fetch(BASE_URL + '/api/bookings');
});

Then('the booking request should succeed', async function () {
    assert.equal(this.response.status, 200);
    const data = await this.response.json();
    assert.ok(Array.isArray(data));
});

When('the user submits an empty booking', async function () {
    this.response = await fetch(BASE_URL + '/api/bookings', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-user-role': 'Academic'
        },
        body: JSON.stringify({})
    });
});

Then('the booking request should be rejected', function () {
    assert.equal(this.response.status, 400);
});