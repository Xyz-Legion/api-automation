@dataFile:cypress/fixtures/endpoints/pet/post-addPet.json
@api @pet @addPet
Feature: add pet
"""<b>POST</b> /pet<br><b>Accepts:</b> Pet 
"""
  @sunny @smoke
  Scenario: add a new pet
    Given I make a "POST" request to "/pet"
    Then the response status should be 201
    And the response body should contain the expected data
    And the response header should contain the expected data

  @sunny @smoke
  Scenario: add anther new pet
    Given I make a "POST" request to "/pet"
    Then the response status should be 201
    And the response body should contain the expected data
    And the response header should contain the expected data

  @cloudy
  Scenario: add a pet with duplicate id
    Given I make a "POST" request to "/pet"
    Then the response status should be 400
    And the response body should contain the expected data
    And the response header should contain the expected data

  @cloudy
  Scenario: add a pet with invaid body
    Given I make a "POST" request to "/pet"
    Then the response status should be 422
    And the response body should contain the expected data
    And the response header should contain the expected data
