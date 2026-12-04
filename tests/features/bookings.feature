Feature: Equipment booking

  Scenario: A user books available equipment
    Given equipment is available
    When a user submits a valid booking
    Then the booking is created

  Scenario: Overlapping bookings are rejected
    Given equipment already has a confirmed booking
    When another user requests an overlapping time period
    Then the booking is rejected
