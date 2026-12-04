# Test plan

## Objective
Evaluate whether the Laboratory Equipment and Maintenance Management System meets its implemented requirements and handles invalid, boundary and unauthorised actions appropriately.

## Scope
Equipment inventory, bookings, faults, maintenance, dashboard, persistence and demo-role permissions.

## Test levels and tools
- Unit/component: Jest.
- Functional/integration: Postman and Supertest.
- Acceptance/browser: Cucumber, Gherkin and Playwright.
- Exploratory/usability/accessibility: documented manual sessions and browser checks.
- Non-functional: JMeter performance experiments and focused security checks.

## Test design
Use positive, negative and boundary-value cases. Prioritise booking conflicts, permissions, required fields and data integrity because failures in these areas have high impact.

## Evidence
For each test record an ID, requirement, preconditions, steps, expected result, actual result, pass/fail, date, tester and evidence path.

## Limitations
This is a small student test environment with synthetic data and demo roles. Performance results must be interpreted in that context.
