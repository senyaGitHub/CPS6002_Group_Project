Feature: Booking management

  @REQ-03 @BDD-01
  Scenario: Retrieve existing bookings
    Given the booking API is available
    When the user requests all bookings
    Then the booking request should succeed

  @REQ-03 @BDD-02
  Scenario: Reject an incomplete booking
    Given the booking API is available
    When the user submits an empty booking
    Then the booking request should be rejected