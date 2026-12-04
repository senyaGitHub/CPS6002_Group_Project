# Laboratory Equipment and Maintenance Management System

CPS6002 Software Testing and Quality Assurance — group assessment project.

## 1. Project overview

A small web application for managing university laboratory equipment, equipment bookings, reported faults and maintenance activities. The application is the system under test for our software testing project.

## 2. Scope and features

- Equipment inventory: create, view, update, delete and search equipment.
- Equipment status: available, booked, under maintenance and out of service.
- Bookings: create bookings and reject overlapping reservations for the same equipment.
- Fault reporting: report faults and update their status.
- Maintenance: schedule maintenance and record the assigned technician.
- Dashboard: view equipment totals, open faults and upcoming/overdue maintenance.
- Demonstration roles: Admin, Technician and Academic.

## 3. Technology

- Node.js and Express
- SQLite via better-sqlite3
- HTML, CSS and browser JavaScript
- Jest and Supertest (planned unit/API tests)
- Cucumber, Gherkin and Playwright (planned acceptance/browser tests)
- Apache JMeter (planned performance tests)
- GitHub Actions (planned continuous integration)

## 4. Requirements

Install Node.js 20 or later and npm.

## 5. Run locally

```bash
git clone YOUR_REPOSITORY_URL
cd CPS6002-Lab-Management-Starter
npm install
cp .env.example .env
npm start
```

Open http://localhost:3000.

The SQLite database and demonstration records are created automatically on first start.

For development with automatic server restart:

```bash
npm run dev
```

## 6. Demonstration roles

Choose a role in the top-right selector:

- Admin: manage equipment, bookings, faults and maintenance.
- Technician: manage faults and maintenance.
- Academic: view equipment and create bookings/report faults.

This is a teaching/demo role selector, not production authentication. Do not use real personal data or deploy this application as a secure production service.

## 7. API overview

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/dashboard` | Dashboard summary |
| GET | `/api/equipment` | List/search equipment |
| GET | `/api/equipment/:id` | Get equipment |
| POST | `/api/equipment` | Create equipment (Admin) |
| PUT | `/api/equipment/:id` | Update equipment (Admin/Technician) |
| DELETE | `/api/equipment/:id` | Delete equipment (Admin) |
| GET | `/api/bookings` | List bookings |
| POST | `/api/bookings` | Create booking |
| PUT | `/api/bookings/:id/cancel` | Cancel booking |
| GET | `/api/faults` | List faults |
| POST | `/api/faults` | Report fault |
| PUT | `/api/faults/:id` | Update fault (Technician/Admin) |
| GET | `/api/maintenance` | List maintenance |
| POST | `/api/maintenance` | Schedule maintenance (Technician/Admin) |
| PUT | `/api/maintenance/:id` | Update maintenance (Technician/Admin) |

Pass the demo role using the `x-user-role` header (`Admin`, `Technician`, or `Academic`) for API requests that require a role.

## 8. Testing plan

Testing is to be implemented by the team in the following areas:

1. Unit/component testing: Jest tests for validation and business rules.
2. Functional/integration testing: Postman collection and API tests using Supertest/Newman where feasible.
3. Exploratory/usability/accessibility testing: manual exploratory checklist and Playwright browser journeys.
4. Non-functional testing: JMeter performance experiments, security checks and compatibility review.

Do not report planned tests as completed. Record actual test execution, results, defects and regression runs.

## 9. Repository workflow

- Create a branch for each issue/task.
- Commit logical changes with descriptive messages.
- Open a pull request to `main`.
- Request at least one teammate review.
- Link the PR to its GitHub Issue.
- Do not push directly to `main`.

Example commit messages:

- `feat: add equipment inventory API`
- `feat: prevent overlapping equipment bookings`
- `test: cover equipment validation`
- `docs: record exploratory testing results`

## 10. Known limitations

- Demo role selection is not real authentication.
- The application uses synthetic sample data.
- The UI is intentionally minimal; testing and evidence are the main assessment focus.
- Accessibility, security, performance and browser compatibility must be evaluated rather than assumed.

## 11. AI use

AI assistance was used to help scaffold parts of the application. Team members must review, understand, test and adapt generated code. Record the tools used, the changes made by the team, and any generated-code limitations discovered. Follow university guidance for acknowledging AI assistance.

## 12. Team contributions

| Team member | Assigned responsibility | Evidence |
|---|---|---|
| Team leader | Integration, Jest, CI and risk-based testing | Add name, issues, commits and PRs |
| Member 2 | API and Postman testing | Add name, collection and results |
| Member 3 | Cucumber, Gherkin and Playwright | Add name, features and reports |
| Member 4 | JMeter, exploratory and accessibility testing | Add name, plans and results |
