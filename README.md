# API Automation Test Framework

This project is designed for API endpoint automation testing, built with Cypress + Cucumber.
Test reports are generated using multiple-cucumber-html-reporter.

The framework follows a data-driven + reusable steps approach, where only test data needs to be maintained, significantly reducing maintenance effort.

## Key Features
- API automation testing using Cypress
- BDD style with Cucumber (Gherkin syntax)
- Shared reusable step definitions
- Data-driven testing (minimal maintenance effort)
- Automated test report generation (HTML report)
- Supports full API lifecycle testing (POST / PUT / PATCH / GET / DELETE)

# Workflow

### 1. Fetch API Documentation
```
npm run api-fetch
```
### 2. Build or Update Test Data

If API path or query parameters change, update or maintain test data:

```
npm run data-builder
```

This step will automatically generate or update feature files.

### 3. Run Tests

Execute all API tests:
```
npx cypress run
```
Test execution order:

    POST → PUT → PATCH → GET → DELETE
### 4. Generate Test Report

    Generate HTML report:
```
npm run report
```
## Design Philosophy
Keep step definitions unified and reusable
Only maintain test data instead of test logic
Automatically generate feature files from structured data
Reduce regression maintenance cost