@dataFile:cypress/fixtures/endpoints/pet/get-getAllPets.json
@api @pet @getAllPets
Feature: get all pets
"""<b>GET</b> /pet<br><b>Query Params</b>: id,name,category.name,tag.name,status,limit,offset<br>
"""
  @sunny @smoke
  Scenario: get all pets
    Given I make a "GET" request to "/pet"
    Then the response status should be 200
    And the response body should contain the expected data
    And the response header should contain the expected data

  @sunny
  Scenario: get pet by id
    Given I make a "GET" request to "/pet"
    Then the response status should be 200
    And the response body should contain the expected data
    And the response header should contain the expected data

  @sunny
  Scenario: get pets by name
    Given I make a "GET" request to "/pet"
    Then the response status should be 200
    And the response body should contain the expected data
    And the response header should contain the expected data

  @sunny
  Scenario: get pets with panitial result
    Given I make a "GET" request to "/pet"
    Then the response status should be 206
    And the response body should contain the expected data
    And the response header should contain the expected data

  @sunny
  Scenario: get pets by unknown name
    Given I make a "GET" request to "/pet"
    Then the response status should be 200
    And the response body should contain the expected data
    And the response header should contain the expected data

  @cloudy
  Scenario: get pets by invalid range
    Given I make a "GET" request to "/pet"
    Then the response status should be 416
    And the response body should contain the expected data
    And the response header should contain the expected data
