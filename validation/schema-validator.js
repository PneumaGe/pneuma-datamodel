#!/usr/bin/env node
// Copyright 2026 PneumaGe Contributors
// Licensed under the Apache License, Version 2.0

import { readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

console.log('🔍 Validating PneumaGe Schema and Generated Code');
console.log('================================================\n');

let hasErrors = false;

// Load schema
const schemaPath = join(rootDir, 'schema', 'pneumage-schema-v1.9.0.json');
if (!existsSync(schemaPath)) {
  console.error('❌ Schema file not found:', schemaPath);
  process.exit(1);
}

const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
console.log(`✅ Schema loaded: v${schema.version}\n`);

// Validate schema is valid JSON Schema
const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

try {
  ajv.compile(schema);
  console.log('✅ Schema is valid JSON Schema Draft 7\n');
} catch (error) {
  console.error('❌ Schema validation failed:', error.message);
  hasErrors = true;
}

// Check generated files exist
console.log('📋 Checking generated files...');

const dartFile = join(rootDir, 'generated', 'dart', 'pneumage_models.dart');
const cppFile = join(rootDir, 'generated', 'cpp', 'pneumage_types.h');

if (existsSync(dartFile)) {
  const dartContent = readFileSync(dartFile, 'utf8');
  console.log(`✅ Dart models generated (${dartContent.length} bytes)`);
  
  // Basic validation checks
  const requiredClasses = [
    'PneumaGeRecord',
    'Provenance',
    'SensorPayload',
    'SiteContext',
    'MeasurementCycle',
    'SystemVitals',
    'FluxChannel',
  ];
  
  let missingClasses = [];
  requiredClasses.forEach(className => {
    if (!dartContent.includes(`class ${className}`)) {
      missingClasses.push(className);
    }
  });
  
  if (missingClasses.length > 0) {
    console.error(`❌ Dart: Missing classes: ${missingClasses.join(', ')}`);
    hasErrors = true;
  } else {
    console.log('   ✓ All required classes present');
  }
  
  // Check for Hive annotations
  if (!dartContent.includes('@HiveType')) {
    console.warn('   ⚠️  Warning: No Hive annotations found (expected for persistence)');
  } else {
    console.log('   ✓ Hive annotations present');
  }
} else {
  console.error('❌ Dart models not found:', dartFile);
  hasErrors = true;
}

if (existsSync(cppFile)) {
  const cppContent = readFileSync(cppFile, 'utf8');
  console.log(`✅ C++ structs generated (${cppContent.length} bytes)`);
  
  // Basic validation checks
  if (!cppContent.includes('#ifndef PNEUMAGE_TYPES_H')) {
    console.error('❌ C++: Missing header guard');
    hasErrors = true;
  } else {
    console.log('   ✓ Header guard present');
  }
  
  if (!cppContent.includes('struct __attribute__((packed))')) {
    console.warn('   ⚠️  Warning: No packed structs found');
  } else {
    console.log('   ✓ Packed struct attributes present');
  }
  
  const requiredStructs = [
    'PneumaGeRecord',
    'Provenance',
    'SystemVitals',
    'MeasurementCycle',
  ];
  
  let missingStructs = [];
  requiredStructs.forEach(structName => {
    if (!cppContent.includes(`struct __attribute__((packed)) ${structName}`)) {
      missingStructs.push(structName);
    }
  });
  
  if (missingStructs.length > 0) {
    console.error(`❌ C++: Missing structs: ${missingStructs.join(', ')}`);
    hasErrors = true;
  } else {
    console.log('   ✓ All required structs present');
  }
} else {
  console.error('❌ C++ structs not found:', cppFile);
  hasErrors = true;
}

// Validate example data (if exists)
console.log('\n📋 Validating example data...');
const examplePath = join(rootDir, 'validation', 'example-record.json');
if (existsSync(examplePath)) {
  try {
    const example = JSON.parse(readFileSync(examplePath, 'utf8'));
    const validate = ajv.compile(schema);
    const valid = validate(example);
    
    if (valid) {
      console.log('✅ Example data is valid');
    } else {
      console.error('❌ Example data validation failed:');
      console.error(validate.errors);
      hasErrors = true;
    }
  } catch (error) {
    console.error('❌ Failed to validate example:', error.message);
    hasErrors = true;
  }
} else {
  console.log('   ℹ️  No example data found (optional)');
}

// Summary
console.log('\n' + '='.repeat(50));
if (hasErrors) {
  console.error('❌ Validation completed with errors');
  process.exit(1);
} else {
  console.log('✅ All validations passed!');
  process.exit(0);
}
