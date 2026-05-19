import { Given, Then, attach, Before } from "@badeball/cypress-cucumber-preprocessor";
import { HTTPUtils } from '@helpers/http-utils';
import { EndpointFeature, TestCase, Endpoint } from '@helpers/endpoint';
import { Core } from '@helpers/common';
import { DataCompareUtils } from '@helpers/data-compare';
import { makeApiCall } from '@helpers/api-client';

Before(({ pickle }) => {
  // 1. Get the unique name of the current running scenario
  const scenarioName = pickle.name;
  // 2. Find the @dataFile tag
  const tags = pickle.tags ? pickle.tags.map((t) => t.name) : [];
  const dataFileTag = tags.find((tag) => tag.startsWith("@dataFile:"));

  if (dataFileTag) {
    const fullPath = dataFileTag.replace("@dataFile:", "");
    const cleanedPath = fullPath
      .replace(/^cypress\/fixtures\//, "")
      .replace(/\.json$/, "");

    // 3. Read the file and filter by scenario name immediately
    cy.fixture(cleanedPath).then((entireData) => {

      const scenarioSpecificData = entireData['tests'].find(
        (item) => item.description === scenarioName
      );

      // Safe guard: throw an explicit error if you forgot to add data for this scenario
      if (!scenarioSpecificData) {
        throw new Error(
          `[Data Error] Missing mock data for scenario: "${scenarioName}" in ${cleanedPath}.json`
        );
      }

      // 4. Save the specific block to the alias 'currentData'
      cy.wrap(scenarioSpecificData).as("currentData");
      cy.wrap(entireData).as("loadedData");
    });
  }

});

Given('I make a {string} request to {string}', function (
  method: Core.HttpMethod,
  url: string
) {
  const testCase = this.currentData as TestCase;
  const requestDTO = (this.loadedData as EndpointFeature).accepts;

  const endpoint: Endpoint = {
    method,
    path: url,
    request: {
      body: testCase.request.body,
      path: testCase.request.path,
      query: testCase.request.query,
      headers: testCase.request.headers,
      maxRedirects: testCase.request.maxRedirects,
    },
  };

  try {

    const fullUrl = HTTPUtils.resolvePathParams(url, endpoint.request.path || {});
    const queryString = endpoint.request.query
      ? HTTPUtils.buildQueryString(endpoint.request.query)
      : '';

    attach(`${method} ${fullUrl}${queryString}`);

    if (requestDTO) {
      attach(`Request Body:\n${JSON.stringify(endpoint.request.body, null, 2)}`);
    }
    makeApiCall(endpoint).then((response) => {
      this.responseStatus = response.status as Core.HttpStatusCodeType;
      this.responseBody = response.body;
      this.responseHeaders = response.headers;
    });

  } catch (error) {
    this.hasError = true;
    if (error.response) {
      this.responseStatus = error.response.status as Core.HttpStatusCodeType;
      this.responseBody = error.response.body;
    } else {
      throw new Error('Request failed');
    }
  }
});

Then('the response status should be {int}', function (
  statusCode: number
) {

  if (this.responseStatus !== statusCode) {
    // Attach the error message if the request fails and the response code does not match the expected value
    if (this.responseBody && this.responseStatus >= 400) {
      attach(`Error message:\n${JSON.stringify(this.responseBody, null, 2)}`);
    }
    assert.equal(statusCode, this.responseStatus, 'Unexpected response code')
  }
});

Then('the response body should contain the expected data', function () {
  const testCase = this.currentData as TestCase;

  if (testCase.response.body) {
    const compareResult = DataCompareUtils.isSubsetMatch(
      this.responseBody,
      testCase.response.body,
      testCase.response.comparisonStrategy
    );

    if (!compareResult.result) {
      expect(
        compareResult.error,
        `Unexpected response body: ${compareResult.error.join("\n")}`
      ).to.deep.equal([]);

    }
  }

  if (this.responseBody) {
    attach(`Response:\n${JSON.stringify(this.responseBody, null, 2)}`);
  }
});

Then('the response header should contain the expected data', function () {
  const testCase = this.currentData as TestCase;
  if (testCase.response.headers) {
    const headerValidation = HTTPUtils.validateResponseHeaders(
      testCase.response.headers,
      this.responseHeaders
    );
    if (!headerValidation) {
      attach(`Expected Headers:\n${JSON.stringify(testCase.response.headers, null, 2)}`);
      assert.isTrue(headerValidation, `Unexpected headers: ${JSON.stringify(this.responseHeaders, null, 2) }`)
    }
  }
});
