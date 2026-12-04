# Software Testing Plan

## 1. Objective

The objective of this testing process is to evaluate the functionality, reliability, security and overall quality of the Laboratory Equipment and Maintenance Management System.

## 2. Scope

Testing will cover equipment management, equipment bookings, fault reporting, maintenance management, role-based permissions, dashboard functionality and data persistence.

## 3. Testing Strategy

- Unit testing using Jest.
- Integration testing using Jest, Supertest and Postman.
- Functional testing using Playwright and Cucumber.
- Exploratory testing using structured testing sessions.
- Regression testing using automated test suites.
- Performance testing using Apache JMeter.
- Basic security testing of input validation and role permissions.

## 4. Test Design Techniques

Boundary value analysis, equivalence partitioning and decision table testing will be used where appropriate to identify representative and potentially problematic inputs.

## 5. Test Environment

- Node.js 22
- Express.js
- SQLite
- Chromium
- Local application server
- GitHub Actions

Exact environment versions and hardware specifications will be recorded during testing.

## 6. Entry Criteria

- The application can be installed and executed.
- Core application functionality is implemented.
- Requirements are identified.
- Testing tools are available.

## 7. Exit Criteria

- All high-priority requirements have been tested.
- Critical defects have been resolved or explicitly documented.
- Automated tests have been executed.
- Test results and outstanding risks have been recorded.
- A release recommendation has been produced.

## 8. Responsibilities

Each team member is responsible for their assigned testing area, recording results, investigating defects and contributing to the final evaluation.