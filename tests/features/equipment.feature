Feature: Equipment inventory

  Scenario: Admin creates equipment
    Given the application is running
    When an administrator creates valid equipment
    Then the equipment is saved and returned

  Scenario: Academic user cannot create equipment
    Given the application is running
    When an academic user attempts to create equipment
    Then the request is rejected with forbidden status
