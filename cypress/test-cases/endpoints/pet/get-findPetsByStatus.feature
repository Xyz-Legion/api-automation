@dataFile:cypress/fixtures/endpoints/pet/get-findPetsByStatus.json
@api @pet @findPetsByStatus
Feature: find pets by status
"""<b>GET</b> /pet/findByStatus<br><b>Query Params</b>: status<br>
"""
  @sunny @smoke
  Scenario: get all available pets
    Given I make a "GET" request to "/pet/findByStatus"
    Then the response status should be 200
    And the response body should contain the expected data
    And the response header should contain the expected data

  @sunny
  Scenario: no pet found for sepcific status
    Given I make a "GET" request to "/pet/findByStatus"
    Then the response status should be 200
    And the response body should contain the expected data
    And the response header should contain the expected data

  @cloudy
  Scenario: get pets by invalid status
    Given I make a "GET" request to "/pet/findByStatus"
    Then the response status should be 422
    And the response body should contain the expected data
    And the response header should contain the expected data
