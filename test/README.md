# Validation Test Suite

This directory contains unit tests for the schema mapping validation functions.

## Test Files

### `mapper-validation.test.js`

JavaScript test suite for descriptor-to-provenance mapping validation logic.

**Test Coverage:**
- ✅ User field validation (creator, organization, project)
- ✅ Descriptor field validation (deviceId, firmwareVersion, sensors)
- ✅ Sensor detail validation (model requirements)
- ✅ Combined error reporting
- ✅ Edge cases (empty strings, null values, empty arrays)

**Test Statistics:**
- **14 test cases** covering all validation scenarios
- **100% pass rate** on validation logic

### `mapper-validation.test.py`

Python test suite for descriptor-to-provenance mapping validation logic.

**Test Coverage:**
- ✅ User field validation (creator, organization, project)
- ✅ Descriptor field validation (deviceId, firmwareVersion, sensors)
- ✅ Sensor detail validation (model requirements)
- ✅ Combined error reporting
- ✅ Mapping transformation tests
- ✅ Device summary generation

**Test Statistics:**
- **19 test cases** covering validation and mapping scenarios
- **100% pass rate** on all tests

## Running Tests

```bash
# Run all tests (JavaScript + Python)
npm test

# Run JavaScript tests only
npm run test:validation

# Run Python tests only
npm run test:python

# Or run directly
node test/mapper-validation.test.js
python3 test/mapper-validation.test.py
```

## Test Output Example

### JavaScript Tests
```
Descriptor Mapper Validation Tests

✓ validateUserFields accepts valid inputs
✓ validateUserFields rejects empty creator
...
============================================================
Tests: 14/14 passed
✅ All tests passed!
```

### Python Tests
```
Python Descriptor Mapper Validation Tests

✓ validate accepts valid inputs
✓ validate rejects empty creator
...
============================================================
Tests: 19/19 passed
✅ All tests passed!
```

## Adding New Tests

To add new test cases, follow this pattern:

```javascript
tests.test('description of what is being tested', () => {
  // Arrange
  const input = { ... };
  
  // Act
  const result = functionUnderTest(input);
  
  // Assert
  assert.equal(result, expectedValue);
});
```code (all platforms)
- Performance benchmarks for validation functions
- Fuzz testing for edge cases
- End-to-end tests with mock BLE data
- C++ mapper tests (requires Arduino test harness)
- TypeScript mapper integration tests
Planned additions:
- Integration tests with actual generated TypeScript/Dart code
- Performance benchmarks for validation functions
- Fuzz testing for edge cases
- End-to-end tests with mock BLE data
