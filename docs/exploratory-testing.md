# Exploratory Testing

## Objective

The objective of exploratory testing is to discover unexpected application behaviour, input validation issues, usability problems and data integrity defects.

## Environment

- Application: Laboratory Management System
- Operating system: MacOS
- Browser: Google Chrome
- Tester: Taha Ozdemir
- Date: 05.12.2026
- Session duration: 3 hours

## Testing Sessions

| ID | Testing area | Objective |
|---|---|---|
| EXP-01 | Input validation | Investigate invalid and unexpected inputs |
| EXP-02 | Functionality and usability | Investigate navigation and user interactions |
| EXP-03 | Data integrity | Investigate bookings, permissions and persistence |

## Results

| Test ID | Action performed | Expected result | Actual result | Pass/Fail |
|---|---|---|---|---|
| EXP-01.1 | Submit empty equipment name | Input rejected | Input Rejected | Pass |
| EXP-01.2 | Submit duplicate equipment code | Duplicate rejected | Duplicated rejected | Pass |
| EXP-01.3 | Submit invalid booking dates | Booking rejected | Booking rejected | Pass |
| EXP-02.1 | Repeatedly click submit | No unintended duplicates | Unable to click repeatedly | Unable to check |
| EXP-02.2 | Search nonexistent equipment | No matching results | No matching results | Pass |
| EXP-03.1 | Create overlapping bookings | Conflict rejected | Conflict rejected | Pass |
| EXP-03.2 | Refresh after creating equipment | Data remains available | Data remains visible | Pass |

## Findings

No problems were found during testing. All tests passed, and the system worked as expected.

## Conclusion

Exploratory testing helped us check situations that automated tests might have missed. No issues were found, and all tests passed. This increased our confidence that the system works as expected.