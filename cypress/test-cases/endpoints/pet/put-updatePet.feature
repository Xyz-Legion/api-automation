@dataFile:cypress/fixtures/endpoints/pet/put-updatePet.json
@api @pet @updatePet
Feature: update pet
"""<b>PUT</b> /pet<br><b>Accepts:</b> Pet 
"""
  @sunny @smoke
  Scenario: update a pet
    Given I make a "PUT" request to "/pet"
    Then the response status should be 200
    And the response body should contain the expected data
    And the response header should contain the expected data

  @cloudy
  Scenario: update a pet by invalid id
    Given I make a "PUT" request to "/pet"
    Then the response status should be 404
    And the response body should contain the expected data
    And the response header should contain the expected data

  @cloudy
  Scenario: update a pet with invaid body
    Given I make a "PUT" request to "/pet"
    Then the response status should be 422
    And the response body should contain the expected data
    And the response header should contain the expected data
