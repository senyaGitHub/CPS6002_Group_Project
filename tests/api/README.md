# API integration tests

Use Supertest to exercise the Express API. Suggested cases:
- Health endpoint returns 200.
- Equipment list returns seeded data.
- Academic role cannot create or delete equipment.
- Admin can create equipment.
- Missing required fields return 400.
- Duplicate equipment code returns 409.
- Overlapping bookings return 409.
- Unknown equipment returns 404.
