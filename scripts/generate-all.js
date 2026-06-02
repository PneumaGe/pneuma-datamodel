#!/usr/bin/env node
// Copyright 2026 PneumaGe Contributors
// Licensed under the Apache License, Version 2.0

import { execSync } from 'child_process';
import { readFileSync, copyFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

console.log('🚀 PneumaGe Data Model Code Generation Pipeline');
console.log('================================================\n');

// Check if schema exists
const schemaPath = join(rootDir, 'schema', 'pneumage-schema-v1.9.0.json');
if (!existsSync(schemaPath)) {
  console.error('❌ Schema file not found:', schemaPath);
  process.exit(1);
}

const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
console.log(`📋 Schema Version: ${schema.version}`);
console.log(`📋 Schema Title: ${schema.title}\n`);

try {
  // Step 1: Generate Dart code
  console.log('🎯 Step 1: Generating Dart models...');
  execSync('node generators/generate-dart.js', { 
    cwd: rootDir,
    stdio: 'inherit' 
  });

  // Step 2: Generate C++ code
  console.log('\n🎯 Step 2: Generating C++ structs...');
  execSync('node generators/generate-cpp.js', { 
    cwd: rootDir,
    stdio: 'inherit' 
  });

  // Step 2a: Generate Python models
  console.log('\n🎯 Step 2a: Generating Python models...');
  execSync('node generators/generate-python.js', { 
    cwd: rootDir,
    stdio: 'inherit' 
  });

  // Step 2b: Generate device descriptors
  console.log('\n🎯 Step 2b: Generating device descriptors...');
  execSync('node generators/generate-device-descriptor-dart.js', { 
    cwd: rootDir,
    stdio: 'inherit' 
  });
  execSync('node generators/generate-device-descriptor-cpp.js', { 
    cwd: rootDir,
    stdio: 'inherit' 
  });
  execSync('node generators/generate-device-descriptor-python.js', { 
    cwd: rootDir,
    stdio: 'inherit' 
  });

  // Step 3: Generate mappers
  console.log('\n🎯 Step 3: Generating mappers (Dart, C++, TypeScript, Python)...');
  execSync('node generators/generate-mapper-dart.js', { 
    cwd: rootDir,
    stdio: 'inherit' 
  });
  execSync('node generators/generate-mapper-cpp.js', { 
    cwd: rootDir,
    stdio: 'inherit' 
  });
  execSync('node generators/generate-mapper-typescript.js', { 
    cwd: rootDir,
    stdio: 'inherit' 
  });
  execSync('node generators/generate-mapper-python.js', { 
    cwd: rootDir,
    stdio: 'inherit' 
  });

  // Step 4: Validate outputs
  console.log('\n🎯 Step 4: Validating generated code...');
  execSync('node validation/schema-validator.js', { 
    cwd: rootDir,
    stdio: 'inherit' 
  });

  // Step 5: Copy files to workspace locations (optional)
  console.log('\n🎯 Step 5: Copying generated files to workspace...');
  
  const dartSource = join(rootDir, 'generated', 'dart', 'pneumage_models.dart');
  const cppSource = join(rootDir, 'generated', 'cpp', 'pneumage_types.h');
  
  // Note: These are commented out by default to prevent accidental overwrites
  // Uncomment when ready to deploy generated code
  
  // const dartDest = join(rootDir, '..', 'pneuma-flow', 'lib', 'models', 'measurement_generated.dart');
  // const cppDest = join(rootDir, '..', 'pneuma-core', 'pneumage_types.h');
  
  // if (existsSync(dartSource)) {
  //   copyFileSync(dartSource, dartDest);
  //   console.log(`   ✓ Copied Dart models to: ${dartDest}`);
  // }
  
  // if (existsSync(cppSource)) {
  //   copyFileSync(cppSource, cppDest);
  //   console.log(`   ✓ Copied C++ structs to: ${cppDest}`);
  // }
  
  console.log('   ⚠️  File copying is disabled by default.');
  console.log('   ⚠️  Review generated files before deploying to workspace.');

  console.log('\n✅ Code generation pipeline complete!');
  console.log('\n📦 Generated files:');
  console.log(`   - Dart:       ${dartSource}`);
  console.log(`   - C++:        ${cppSource}`);
  console.log(`   - Python:     generated/python/pneumage_models.py`);
  console.log(`   - Descriptors: generated/{dart,cpp,python}/device_descriptor.*`);
  console.log(`   - Mappers:    generated/dart/descriptor_mapper.dart`);
  console.log(`                 generated/cpp/descriptor_mapper.h`);
  console.log(`                 generated/typescript/descriptor-mapper.ts`);
  console.log(`                 generated/python/descriptor_mapper.py`);
  console.log('\n💡 Next steps:');
  console.log('   1. Review generated code in generated/ directory');
  console.log('   2. Run tests if available');
  console.log('   3. Manually copy to workspace when ready');
  console.log('   4. Run build_runner for Dart: cd ../pneuma-flow && flutter pub run build_runner build');

} catch (error) {
  console.error('\n❌ Code generation pipeline failed:', error.message);
  process.exit(1);
}
