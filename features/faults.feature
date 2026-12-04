Feature: Fault management

  @REQ-05 @BDD-03
  Scenario: Retrieve existing fault reports
    Given the fault API is available
    When the user requests all fault reports
    Then the fault request should succeed

  @REQ-05 @BDD-04
  Scenario: Reject an incomplete fault report
    Given the fault API is available
    When the user submits an empty fault report
    Then the fault request should be rejected