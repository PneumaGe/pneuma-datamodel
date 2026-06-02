# Quick Start Shell Script for PneumaGe Data Model
# This script provides a quick way to generate all code artifacts and run tests for the PneumaGe Data Model.
# It assumes you have Node.js installed and are in the root directory of the pneuma-d

# Generate all code artifacts
npm run generate:mapper
npm run generate:mapper:cpp
npm run generate:mapper:ts
# Run validation tests to ensure generated code is correct
npm test