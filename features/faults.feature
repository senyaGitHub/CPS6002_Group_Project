Feature: Fault management

  @REQ-06 @BDD-03
  Scenario: Update a reported fault
    Given a fault has been reported
    When a technician updates the fault status
    Then the updated status should be saved
