Decision Table Testing
Decision table testing was applied to the equipment creation endpoint to evaluate the interaction between user roles and input validation.

| Condition or action | R1 | R2 | R3 | R4 | R5 | R6 |
|---|---|---|---|---|---|---|
| User role | Admin | Admin | Academic | Academic | Technician | Technician |
| Valid input | Yes | No | Yes | No | Yes | No |
| Creation permitted | Yes | No | No | No | No | No |
| Expected HTTP status | 201 | 400 | 403 | 403 | 403 | 403 |

All six decision rules are implemented as parameterised integration tests under INT-15 in tests/api/integration.test.js.

This technique was selected because equipment creation depends on multiple conditions, including the user's assigned role and the validity of the submitted information.

The tests evaluate the application's simulated role permissions and input validation. They do not establish the security of genuine user authentication, as the application uses a client-supplied role header.

Results
Record the actual results of each decision rule following test execution.