import fs from 'fs';
import path from 'path';
import _ from "lodash"
import { FileUtils } from '@helpers/file-utils';
import { Core } from '@helpers/common';
import { EndpointFeature, TestCase } from '@helpers/endpoint';
import demoApiSpec from '@demo-openapi';

const toUnderscore = (str: string): string => {
  return str
    .trim()
    .replace(/\s+/g, '_');
};
const currentDataFiles = []
// function to generate the feature files
const generateFeatureFile = (jsonPath: string, outputPath: string, category: string): void => {
  const data: EndpointFeature = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
  const categoryTag = `@${toUnderscore(category)}`;
  let featureContent = `@dataFile:${jsonPath}\n`;
  // Use the operationId as the feature name, formatted in lowercase
  // Example: getPetById -> get pet by id
  const featureName = data.operationId.replace(/_\d+$/, '').replace(/([A-Z])/g, ' $1').trim().toLowerCase()
  featureContent += `@api ${categoryTag} @${data.operationId}\nFeature: ${featureName}\n`;
  // To Do: Add a debug flag to optionally add this
  featureContent += `"""`;
  featureContent += `<b>${data.method.toUpperCase()}</b> ${data.path}<br>`;
  if (data.accepts) featureContent += `<b>Accepts:</b> ${data.accepts} `;
  if (data.query) {
    const queryNames = data.query.map((item: { name: string }) => item.name);
    featureContent += `<b>Query Params</b>: ${queryNames}<br>`;
  }
  featureContent += `\n"""`;
  data.tests.forEach((test: TestCase) => {
    const tags = test.tags.map((tag: string) => `@${tag}`).join(' ');
    featureContent += `\n  ${tags}\n`;
    featureContent += `  Scenario: ${test.description}\n`;
    featureContent += `    Given I make a "${data.method.toUpperCase()}" request to "${data.path}"\n`;
    featureContent += `    Then the response status should be ${test.response.statuscode}\n`;
    featureContent += `    And the response body should contain the expected data\n`;
    featureContent += `    And the response header should contain the expected data\n`;
  });

  fs.writeFileSync(outputPath, featureContent, 'utf-8');
  // console.log(`Feature file generated: ${outputPath}`);
};

const isDescriptionValid = (description: string): boolean => {
  //returns true if description is null, undefined, or an empty string ""
  const hasMarkdownOrHTML = !description || /#|\n|<[^>]*>/g.test(description);
  return !hasMarkdownOrHTML;  // Returns true if valid, false if invalid or missing
};

/**
   * We use accessSync instead of existsSync because existsSync can return false
   * if the file exists but the process lacks permissions to see it.
   * accessSync will throw a specific error, allowing us to distinguish between
   * "file missing" (ENOENT) and "permission denied" (EACCES).
   */

const checkFile = (path: string): boolean => {
  try {
    /**
     * accessSync is used over existsSync to distinguish between
     * a missing file and a permission/access issue.
     */
    fs.accessSync(path, fs.constants.F_OK);
    return true; // If no error was thrown, the file exists
  } catch (err) {
    if (err.code === 'ENOENT') {
      // Specifically handle "File Not Found"
      console.error(`Error: The file at ${path} does not exist.`);
    } else if (err.code === 'EACCES' || err.code === 'EPERM') {
      // Specifically handle "Permission Denied"
      console.error(`---------------Error: Permission denied. The process cannot access this file ${path}.`);
    } else {
      // Handle other unexpected system errors (e.g., disk issues)
      console.error(`*******************Unexpected error ${path}: ${err.message}`);
    }
    return false; // If an error was thrown, it doesn't exist or isn't accessible
  }
}

// Function to get the query params for an endpoint from the OpenAPI spec
const getQueryParamsForOperation = (operation: any): any[] => {
  if (!operation.parameters) return [];
  return operation.parameters
    .filter((param: any) => param.in === 'query')
    .map((param: any) => {
      const result: any = {
        name: param.name,
        type: param.schema?.type || 'unknown'
      };
      if (param.required) {
        result.required = true;
      }
      if (param.description) {
        result.description = param.description;
      }
      return result;
    });
};

// Function to get the requestBody DTO name from the OpenAPI spec
const getRequestDTO = (operation) => {
  if (operation.requestBody && operation.requestBody.content) {
    const jsonContent = operation.requestBody.content['application/json'];
    if (jsonContent && jsonContent.schema && jsonContent.schema.$ref) {
      // Extract the DTO name from the $ref (e.g., "#/components/schemas/AuthenticatedUser" -> "AuthenticatedUser")
      const dtoName = jsonContent.schema.$ref.split('/').pop();
      return dtoName;
    }
  }
  return null;
};

// Function to create or update the JSON file
const createOrUpdateFile = (
  dataFilePath: string,
  description: string | null,
  summary: string | null,
  operationId: string,
  method: Core.HttpMethod,
  pathKey: string,
  queryParams: any[],
  accepts: Core.TypeDTO | null
): void => {
  const queryData = queryParams.length > 0 ? queryParams : null;
  //create data with the default structure
  const data: EndpointFeature = {
    description: isDescriptionValid(description) ? description : `${!description ? 'Missing' : 'Invalid'} descrption for ${operationId}`,
    summary: isDescriptionValid(summary) ? summary : `${!summary ? 'Missing' : 'Invalid'} summary for ${operationId}`,
    operationId: operationId,
    method: method,
    path: pathKey,
    query: queryData,
    accepts: accepts || null,  // Initialize with requestDTO or null
    tests: []  // Initialize with an empty 'tests' array
  };
  // Check if the file exists
  if (checkFile(dataFilePath)) {
    // Read the existing file content
    const existingData = JSON.parse(fs.readFileSync(dataFilePath, 'utf-8'));

    // Preserve the 'test' array and update other fields
    data.tests = existingData.tests || []  // Preserve the existing 'tests' array

    // Update the existing file with new data if data is changed
    if (!_.isEqual(existingData, data)) {
      fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2), 'utf-8');
      console.log(`Updated file with new data: ${dataFilePath}`);
    }
  } else {
    // Write the initial structure to the file
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2), 'utf-8');
    console.log(`Created new file with initial data: ${dataFilePath}`);
  }
};

const dataBuilder = (openApiSpec) => {
  // Loop through all paths in the OpenAPI JSON
  console.log(`starting build data for demo: ${openApiSpec.info.version}`);

  Object.keys(openApiSpec.paths).forEach((pathKey) => {
    const pathItem = openApiSpec.paths[pathKey];

    // Loop through HTTP methods (GET, POST, PUT, DELETE, etc.)
    Object.keys(pathItem).forEach((method: Core.HttpMethod) => {
      const operation = pathItem[method];

      //Skip rest steps if the endpoint is deprecated
      if (operation.deprecated) return

      // Extract requestDTO
      const requestDTO = getRequestDTO(operation);
      // console.log(`Request Body DTO: ${requestDTO ? requestDTO : 'No request body DTO'}`);

      // Extract query parameters in a presentable way.
      const queryParameters = getQueryParamsForOperation(operation);

      // Construct the filename as 'method-operationId.json' (e.g., 'post-addPet.json')
      const fileName = `${method.toLowerCase()}-${operation.operationId}`;

      // Construct the relative directory path under 'fixtures/endpoints/<folder>'
      const categoryName = operation.tags ? operation.tags[0] : 'default'; // Use first tag as folder name
      const dataFileDir = path.join('cypress', 'fixtures', 'endpoints', toUnderscore(categoryName));

      /* DATA FILES */
      // Create the necessary directory at the specified location
      FileUtils.createDirectory(dataFileDir);
      // Create the full file path
      const dataFilePath = path.join(dataFileDir, `${fileName}.json`);
      // Create or update the file with initial or updated structure
      createOrUpdateFile(dataFilePath, operation.description, operation.summary, operation.operationId, method, pathKey, queryParameters, requestDTO);
      // Add valid api to collection
      currentDataFiles.push(dataFilePath)
      /* FEATURE FILES */
      // Create Feature File
      const featureFileDir = path.join('cypress', 'test-cases', 'endpoints', toUnderscore(categoryName));
      // Create the necessary directory at the specified location
      FileUtils.createDirectory(featureFileDir);
      const featureFilePath = path.join(featureFileDir, `${fileName}.feature`);
      generateFeatureFile(dataFilePath, featureFilePath, categoryName);
    });
  });
};

const featurePath = path.join('cypress', 'test-cases', 'endpoints')
FileUtils.deleteDir(featurePath)
dataBuilder(demoApiSpec)
console.log(`finished build data for demo: ${demoApiSpec.info.version}`);
//Remove test data if the associated endpoints have been deprecated
const existingDataFiles = FileUtils.listAllFiles(path.join('cypress', 'fixtures', 'endpoints'))
const difference = existingDataFiles.filter(dataFile => !currentDataFiles.includes(dataFile));
for (const filePath of difference) {
  FileUtils.deleteFile(filePath)
}
