@dataFile:cypress/fixtures/endpoints/pet/delete-deletePet.json
@api @pet @deletePet
Feature: delete pet
"""<b>DELETE</b> /pet/{petId}<br>
"""
  @sunny @smoke
  Scenario: remove a pet
    Given I make a "DELETE" request to "/pet/{petId}"
    Then the response status should be 200
    And the response body should contain the expected data
    And the response header should contain the expected data

  @cloudy
  Scenario: pet is not found
    Given I make a "DELETE" request to "/pet/{petId}"
    Then the response status should be 404
    And the response body should contain the expected data
    And the response header should contain the expected data
