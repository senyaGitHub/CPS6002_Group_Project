# Initial risk register

| ID | Risk | Impact | Likelihood | Priority | Planned mitigation |
|---|---|---|---|---|---|
| R-01 | Overlapping bookings accepted | High | Medium | High | Test time overlap and boundary cases |
| R-02 | Unauthorised user changes records | High | Medium | High | Test API role enforcement |
| R-03 | Invalid equipment data stored | Medium | High | High | Required-field and boundary tests |
| R-04 | Related records lost unexpectedly | High | Medium | High | Test persistence and delete behaviour |
| R-05 | API performance degrades under load | Medium | Medium | Medium | JMeter experiments |
| R-06 | UI inaccessible or confusing | Medium | Medium | Medium | Keyboard, labels and usability checks |
| R-07 | Integration breaks shared main branch | High | Medium | High | Feature branches, PR reviews and CI |

Review likelihood and impact after execution; record evidence and residual risk.
