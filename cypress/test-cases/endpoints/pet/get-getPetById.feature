@dataFile:cypress/fixtures/endpoints/pet/get-getPetById.json
@api @pet @getPetById
Feature: get pet by id
"""<b>GET</b> /pet/{petId}<br>
"""
  @sunny @smoke
  Scenario: get a pet by id
    Given I make a "GET" request to "/pet/{petId}"
    Then the response status should be 200
    And the response body should contain the expected data
    And the response header should contain the expected data

  @cloudy
  Scenario: get a pet by invalid id
    Given I make a "GET" request to "/pet/{petId}"
    Then the response status should be 404
    And the response body should contain the expected data
    And the response header should contain the expected data
