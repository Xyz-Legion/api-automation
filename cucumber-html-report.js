const report = require("multiple-cucumber-html-reporter");

report.generate({
  jsonDir: "./reports/",
  reportPath: "./reports/",
  metadata: {
    browser: {
      name: "chrome",
      version: "latest",
    },
    device: "Local test machine",
    platform: {
      name: "osx",
      version: "Sonoma",
    },
  },
  customData: {
    title: "Run info",
    data: [
      { label: "Project", value: "API Automation Project" },
      { label: "Release", value: "1.0.0" },
    ],
  },
});