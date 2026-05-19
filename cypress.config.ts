import { defineConfig } from "cypress";
import { addCucumberPreprocessorPlugin } from "@badeball/cypress-cucumber-preprocessor";
import createBundler from "@bahmutov/cypress-esbuild-preprocessor";
import createEsbuildPlugin from "@badeball/cypress-cucumber-preprocessor/esbuild";
import fs from 'fs';
import path from "path";
// Define HTTP method priority order
const METHOD_PRIORITY = ["post", "put", "patch", "get", "delete"];

async function setupNodeEvents(
  on: Cypress.PluginEvents,
  config: Cypress.PluginConfigOptions
): Promise<Cypress.PluginConfigOptions> {
  await addCucumberPreprocessorPlugin(on, config);
  on(
    "file:preprocessor",
    createBundler({
      plugins: [createEsbuildPlugin(config)],
    })
  );
  // ✅ THIS is what controls JSON output location
  config.env.cucumberJson = {
    enabled: true,
    outputFolder: "reports",  // 👈 change here
    filePrefix: "",
    fileSuffix: ".json",
  };
  return config;
}

export default defineConfig({
  env: {
    stepDefinitions: "cypress/steps/**/*.ts",
  },
  chromeWebSecurity: false,
  e2e: {
    setupNodeEvents,
    //reset config
    specPattern: sortFeatureFilesByPriority("cypress/test-cases/endpoints"),
    screenshotOnRunFailure: false,
    video: false,
    //if the experimentalInteractiveRunEvents flag is enabled.
    experimentalInteractiveRunEvents: true,
  },
});


/**
 * Recursively collects all .feature files from a directory.
 * Files are sorted so that HTTP method prefixes come first in the order:
 * post, put, patch, get, delete, then others alphabetically.
 *
 * @param {string} dir - Directory to scan
 * @param {string[]} files - Accumulator array (optional)
 * @returns {string[]} - Array of full paths to .feature files
 */
function sortFeatureFilesByPriority(dirPath: string, files = []): string[] {
  // Read directory contents and get file type information
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  // Sort entries by HTTP method prefix first, then alphabetically
  entries.sort((currentEntry, nextEntry) => {
    const currentRank = setFilePriority(currentEntry.name);
    const nextRank = setFilePriority(nextEntry.name);
    return currentRank - nextRank || currentEntry.name.localeCompare(nextEntry.name);
  });
  for (const entry of entries) {
    // Build the full path for the current entry
    const fullPath = path.join(dirPath, entry.name);
    // If entry is a directory, recurse into it
    if (entry.isDirectory()) {
      sortFeatureFilesByPriority(fullPath, files);
      // If entry is a .feature file, add it to the list
    } else if (entry.isFile() && entry.name.endsWith(".feature")) {
      files.push(fullPath);
    }
  }
  // Return the collected feature files
  return files;
}

/**
 * Compute a numeric rank for sorting a filename by HTTP method prefix.
 * Lower rank = higher priority. Files with no prefix get the lowest priority.
 */
function setFilePriority(fileName: string) {
  const lower = fileName.toLowerCase();
  const index = METHOD_PRIORITY.findIndex(method => lower.startsWith(method));
  return index === -1 ? METHOD_PRIORITY.length : index;
}