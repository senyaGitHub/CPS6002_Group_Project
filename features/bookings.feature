Feature: Equipment booking management

  @REQ-03 @BDD-01
  Scenario: Successfully create a booking
    Given equipment is available for booking
    When a user requests a valid booking
    Then the booking should be accepted

  @REQ-04 @BDD-02
  Scenario: Reject an overlapping booking
    Given equipment already has a booking
    When a user requests an overlapping booking
    Then the booking should be rejected