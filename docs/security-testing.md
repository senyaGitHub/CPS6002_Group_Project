# Security Testing

## Objective

The objective of security testing is to evaluate the application's access restrictions and handling of potentially unsafe input.

## Threat Analysis

| Threat | Potential impact | Risk |
|---|---|---|
| Unauthorised equipment modification | Loss of data integrity | High |
| User role impersonation | Unauthorised administrative access | High |
| Unsafe HTML input | Incorrect or unsafe browser rendering | Medium |
| SQL injection | Unauthorised database access | High |

## Test Results

| Test ID | Test description | Expected result | Actual result | Pass/Fail |
|---|---|---|---|---|
| SEC-01 | Academic creates equipment | Rejected | Unable | Pass |
| SEC-02 | Academic deletes equipment | Rejected | Unable | Pass |
| SEC-03 | Admin creates equipment | Accepted | Accepted | Pass |
| SEC-04 | HTML input validation | Safely handled | Safely handled | Pass |
| SEC-05 | SQL input validation | Safely handled | Safely handled | Pass |
| SEC-06 | Role impersonation | Rejected | Rejected | Pass |

## Limitations

The application uses simulated user roles rather than a complete authentication system. Client-supplied role information represents a potential security risk.

## Recommendations

Implement server-side authentication and authorisation before deploying the application in a production environment.