#!/usr/bin/env node
// Copyright 2026 PneumaGe Contributors
// Unit tests for descriptor mapper validation functions

import { strict as assert } from 'assert';

// Test suite for validation logic
class ValidationTests {
  constructor() {
    this.passed = 0;
    this.failed = 0;
  }

  test(name, fn) {
    try {
      fn();
      console.log(`✓ ${name}`);
      this.passed++;
    } catch (error) {
      console.error(`✗ ${name}`);
      console.error(`  ${error.message}`);
      this.failed++;
    }
  }

  report() {
    const total = this.passed + this.failed;
    console.log('\n' + '='.repeat(60));
    console.log(`Tests: ${this.passed}/${total} passed`);
    if (this.failed > 0) {
      console.log(`❌ ${this.failed} test(s) failed`);
      process.exit(1);
    } else {
      console.log('✅ All tests passed!');
      process.exit(0);
    }
  }
}

// Mock validation functions (matching generated code logic)
function validateUserFields(creator, organization, project) {
  if (!creator || creator.length === 0) return false;
  if (!organization || organization.length === 0) return false;
  if (!project || project.length === 0) return false;
  return true;
}

function validateDescriptor(descriptor) {
  if (!descriptor.deviceId || descriptor.deviceId.length === 0) return false;
  if (!descriptor.firmwareVersion || descriptor.firmwareVersion.length === 0) return false;
  if (!descriptor.sensors || descriptor.sensors.length === 0) return false;
  return true;
}

function validateWithErrors(descriptor, creator, organization, project) {
  const errors = [];
  
  // Validate user fields
  if (!creator || creator.length === 0) errors.push('Creator is required');
  if (!organization || organization.length === 0) errors.push('Organization is required');
  if (!project || project.length === 0) errors.push('Project is required');
  
  // Validate descriptor fields
  if (!descriptor.deviceId || descriptor.deviceId.length === 0) {
    errors.push('Device ID is required');
  }
  if (!descriptor.firmwareVersion || descriptor.firmwareVersion.length === 0) {
    errors.push('Firmware version is required');
  }
  if (!descriptor.sensors || descriptor.sensors.length === 0) {
    errors.push('At least one sensor is required');
  }
  
  // Validate sensor details
  if (descriptor.sensors) {
    descriptor.sensors.forEach((sensor, i) => {
      if (!sensor.model || sensor.model.length === 0) {
        errors.push(`Sensor ${i}: Model is required`);
      }
    });
  }
  
  return errors;
}

// Run tests
const tests = new ValidationTests();

console.log('Descriptor Mapper Validation Tests\n');

// Test: validateUserFields with valid inputs
tests.test('validateUserFields accepts valid inputs', () => {
  const result = validateUserFields('Dr. Jane Smith', 'University Lab', 'Study 2026');
  assert.equal(result, true);
});

// Test: validateUserFields rejects empty creator
tests.test('validateUserFields rejects empty creator', () => {
  const result = validateUserFields('', 'University Lab', 'Study 2026');
  assert.equal(result, false, 'Should reject empty creator');
});

// Test: validateUserFields rejects null creator
tests.test('validateUserFields rejects null creator', () => {
  const result = validateUserFields(null, 'University Lab', 'Study 2026');
  assert.equal(result, false, 'Should reject null creator');
});

// Test: validateUserFields rejects empty organization
tests.test('validateUserFields rejects empty organization', () => {
  const result = validateUserFields('Dr. Jane Smith', '', 'Study 2026');
  assert.equal(result, false, 'Should reject empty organization');
});

// Test: validateUserFields rejects empty project
tests.test('validateUserFields rejects empty project', () => {
  const result = validateUserFields('Dr. Jane Smith', 'University Lab', '');
  assert.equal(result, false, 'Should reject empty project');
});

// Test: validateDescriptor accepts valid descriptor
tests.test('validateDescriptor accepts valid descriptor', () => {
  const descriptor = {
    deviceId: 'A1B2C3D4E5F6',
    firmwareVersion: '1.2.0',
    sensors: [{ model: 'SprintIR-W' }]
  };
  const result = validateDescriptor(descriptor);
  assert.equal(result, true);
});

// Test: validateDescriptor rejects missing deviceId
tests.test('validateDescriptor rejects missing deviceId', () => {
  const descriptor = {
    deviceId: '',
    firmwareVersion: '1.2.0',
    sensors: [{ model: 'SprintIR-W' }]
  };
  const result = validateDescriptor(descriptor);
  assert.equal(result, false);
});

// Test: validateDescriptor rejects missing firmwareVersion
tests.test('validateDescriptor rejects missing firmwareVersion', () => {
  const descriptor = {
    deviceId: 'A1B2C3D4E5F6',
    firmwareVersion: '',
    sensors: [{ model: 'SprintIR-W' }]
  };
  const result = validateDescriptor(descriptor);
  assert.equal(result, false);
});

// Test: validateDescriptor rejects empty sensors array
tests.test('validateDescriptor rejects empty sensors array', () => {
  const descriptor = {
    deviceId: 'A1B2C3D4E5F6',
    firmwareVersion: '1.2.0',
    sensors: []
  };
  const result = validateDescriptor(descriptor);
  assert.equal(result, false);
});

// Test: validateWithErrors returns empty array for valid inputs
tests.test('validateWithErrors returns empty array for valid inputs', () => {
  const descriptor = {
    deviceId: 'A1B2C3D4E5F6',
    firmwareVersion: '1.2.0',
    sensors: [{ model: 'SprintIR-W' }]
  };
  const errors = validateWithErrors(descriptor, 'Dr. Jane Smith', 'University Lab', 'Study 2026');
  assert.equal(errors.length, 0);
});

// Test: validateWithErrors reports all user field errors
tests.test('validateWithErrors reports all user field errors', () => {
  const descriptor = {
    deviceId: 'A1B2C3D4E5F6',
    firmwareVersion: '1.2.0',
    sensors: [{ model: 'SprintIR-W' }]
  };
  const errors = validateWithErrors(descriptor, '', '', '');
  assert.equal(errors.length, 3);
  assert(errors.includes('Creator is required'));
  assert(errors.includes('Organization is required'));
  assert(errors.includes('Project is required'));
});

// Test: validateWithErrors reports all descriptor errors
tests.test('validateWithErrors reports all descriptor errors', () => {
  const descriptor = {
    deviceId: '',
    firmwareVersion: '',
    sensors: []
  };
  const errors = validateWithErrors(descriptor, 'Dr. Jane Smith', 'University Lab', 'Study 2026');
  assert.equal(errors.length, 3);
  assert(errors.includes('Device ID is required'));
  assert(errors.includes('Firmware version is required'));
  assert(errors.includes('At least one sensor is required'));
});

// Test: validateWithErrors reports sensor model errors
tests.test('validateWithErrors reports sensor model errors', () => {
  const descriptor = {
    deviceId: 'A1B2C3D4E5F6',
    firmwareVersion: '1.2.0',
    sensors: [
      { model: '' },
      { model: 'SprintIR-W' },
      { model: '' }
    ]
  };
  const errors = validateWithErrors(descriptor, 'Dr. Jane Smith', 'University Lab', 'Study 2026');
  assert.equal(errors.length, 2);
  assert(errors.includes('Sensor 0: Model is required'));
  assert(errors.includes('Sensor 2: Model is required'));
});

// Test: validateWithErrors reports combined errors
tests.test('validateWithErrors reports combined errors', () => {
  const descriptor = {
    deviceId: '',
    firmwareVersion: '1.2.0',
    sensors: [{ model: '' }]
  };
  const errors = validateWithErrors(descriptor, '', 'University Lab', 'Study 2026');
  assert.equal(errors.length, 3);
  assert(errors.includes('Creator is required'));
  assert(errors.includes('Device ID is required'));
  assert(errors.includes('Sensor 0: Model is required'));
});

tests.report();
