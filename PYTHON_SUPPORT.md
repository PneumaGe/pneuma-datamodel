# Python Support for Schema Mapping System

**Added:** June 2, 2026  
**Status:** ✅ Complete and Tested

## Overview

Python support has been added to the PneumaGe schema mapping system, bringing the total to **4 supported platforms**:

1. **Dart** - Flutter mobile app (5.1 KB)
2. **C++** - Arduino firmware (10.7 KB)
3. **TypeScript** - Node.js/Express backends (7.4 KB)
4. **Python** - FastAPI/Flask backends (10.7 KB) ⭐ NEW

## What Was Added

### 1. Python Generator

**File:** `generators/generate-mapper-python.js`

Generates a complete Python module with:
- Enums using `enum.Enum` (DeviceCapability, SensorType)
- Dataclasses using `@dataclass` decorator
- Type hints for type safety
- Static methods for transformation and validation
- Example usage in `if __name__ == "__main__"` block

**Output:** `generated/python/descriptor_mapper.py` (10.7 KB, 335 lines)

### 2. Python Tests

**File:** `test/mapper-validation.test.py`

Comprehensive test suite with:
- **19 test cases** (5 more than JavaScript version)
- User field validation tests
- Descriptor field validation tests
- Comprehensive error reporting tests
- Mapping transformation tests ⭐ NEW
- Device summary generation tests ⭐ NEW
- Custom `TestRunner` class for assertion tracking

**Status:** ✅ All 19 tests passing (100%)

### 3. Updated Scripts

#### package.json
```json
{
  "scripts": {
    "generate:mapper:python": "node generators/generate-mapper-python.js",
    "test": "npm run test:validation && npm run test:python",
    "test:python": "python3 test/mapper-validation.test.py"
  }
}
```

#### scripts/generate-all.js
- Added Python mapper generation in Step 3
- Updated console output to list Python files
- Generates all 4 platforms in sequence

#### scripts/generate-all.sh
- Updated banner to mention Python support

### 4. Documentation Updates

#### README.md
- Added Python to code generator descriptions
- Added Python usage example (FastAPI)
- Updated platform consistency mentions (now 4 platforms)
- Updated project structure to show Python files
- Added Python to npm scripts documentation

#### test/README.md
- Added Python test documentation
- Updated test statistics (19 Python tests)
- Added Python test output examples

## Generated Python Code Features

### Type Safety

```python
from dataclasses import dataclass
from enum import Enum
from typing import List, Optional

class SensorType(str, Enum):
    NDIR = "NDIR"
    MEMS = "MEMS"
    # ... more types

@dataclass
class DeviceDescriptor:
    device_id: str
    device_name: str
    # ... with full type hints
```

### Static Mapper Methods

```python
class DescriptorMapper:
    @staticmethod
    def to_provenance(...) -> Provenance:
        """Main transformation"""
        
    @staticmethod
    def validate(...) -> bool:
        """Quick validation"""
        
    @staticmethod
    def validate_descriptor(...) -> bool:
        """Descriptor validation"""
        
    @staticmethod
    def validate_with_errors(...) -> List[ValidationError]:
        """Detailed error reporting"""
```

### 3-Tier Validation System

1. **Quick Validation** - Boolean check for required user fields
2. **Descriptor Validation** - Boolean check for hardware metadata
3. **Comprehensive Validation** - Returns list of `ValidationError` objects

## Usage Examples

### FastAPI Backend

```python
from descriptor_mapper import DescriptorMapper, DeviceDescriptor
from fastapi import FastAPI, HTTPException

app = FastAPI()

@app.post("/api/measurements")
async def create_measurement(request_data: dict):
    descriptor = DeviceDescriptor(**request_data['descriptor'])
    
    # Validate
    errors = DescriptorMapper.validate_with_errors(
        descriptor,
        request_data['creator'],
        request_data['organization'],
        request_data['project']
    )
    
    if errors:
        raise HTTPException(status_code=400, detail=errors)
    
    # Map to provenance
    provenance = DescriptorMapper.to_provenance(
        descriptor,
        request_data['creator'],
        request_data['organization'],
        request_data['project']
    )
    
    return {"provenance": provenance.to_dict()}
```

### Flask Backend

```python
from flask import Flask, request, jsonify
from descriptor_mapper import DescriptorMapper, DeviceDescriptor

app = Flask(__name__)

@app.route('/api/measurements', methods=['POST'])
def create_measurement():
    data = request.get_json()
    descriptor = DeviceDescriptor(**data['descriptor'])
    
    # Validate and map
    errors = DescriptorMapper.validate_with_errors(
        descriptor,
        data['creator'],
        data['organization'],
        data['project']
    )
    
    if errors:
        return jsonify({'errors': [
            {'field': e.field, 'message': e.message} 
            for e in errors
        ]}), 400
    
    provenance = DescriptorMapper.to_provenance(
        descriptor,
        data['creator'],
        data['organization'],
        data['project']
    )
    
    return jsonify({'provenance': provenance.to_dict()})
```

## Running Tests

```bash
# Run all tests (JavaScript + Python)
npm test

# Run Python tests only
npm run test:python

# Or run directly
python3 test/mapper-validation.test.py
```

## Test Output

```
Python Descriptor Mapper Validation Tests

✓ validate accepts valid inputs
✓ validate rejects empty creator
✓ validate rejects empty organization
✓ validate rejects empty project
✓ validate_descriptor accepts valid descriptor
✓ validate_descriptor rejects missing deviceId
✓ validate_descriptor rejects missing firmwareVersion
✓ validate_descriptor rejects empty sensors array
✓ validate_with_errors returns empty list for valid inputs
✓ validate_with_errors reports all user field errors
✓ validate_with_errors reports all descriptor errors
✓ validate_with_errors reports sensor model errors
✓ validate_with_errors reports combined errors
✓ to_provenance creates valid provenance
✓ to_provenance maps system_id correctly
✓ to_provenance computes platform
✓ to_provenance maps sensors
✓ get_device_summary includes device name
✓ get_device_summary includes system ID

============================================================
Tests: 19/19 passed
✅ All tests passed!
```

## Generating Python Code

```bash
# Generate Python mapper
npm run generate:mapper:python

# Or generate all platforms
npm run generate
# (uses scripts/generate-all.js which includes Python)
```

## File Sizes

| Platform | File | Size | Lines |
|----------|------|------|-------|
| Python | descriptor_mapper.py | 10.7 KB | 335 |
| Python | mapper-validation.test.py | 9.5 KB | 252 |
| Python Generator | generate-mapper-python.js | 18 KB | 450+ |

## Benefits of Python Support

✅ **Backend Flexibility** - Choose FastAPI, Flask, Django, or any Python framework  
✅ **Type Safety** - Full type hints with mypy compatibility  
✅ **Dataclasses** - Clean, immutable data structures  
✅ **String Enums** - Type-safe with JSON serialization  
✅ **Validation** - 3-tier system matching other platforms  
✅ **Testing** - Comprehensive test suite with 100% pass rate  
✅ **Documentation** - Docstrings for all classes and methods  
✅ **Example Code** - Runnable example in generated file  

## Platform Comparison

| Feature | Dart | C++ | TypeScript | Python |
|---------|------|-----|------------|--------|
| **Type System** | Null-safe | Static | Strict mode | Type hints |
| **Data Structures** | Classes | Structs | Interfaces | Dataclasses |
| **Enums** | Enum | Enum | String enum | String Enum |
| **Validation** | 3-tier | 3-tier | 3-tier | 3-tier |
| **Array Handling** | Lists | Fixed arrays | Arrays | Lists |
| **JSON Support** | Built-in | Manual | Built-in | Built-in |
| **Tests** | 14 | N/A | 14 | 19 ⭐ |
| **Use Case** | Mobile app | Firmware | Backend | Backend |

## Next Steps

1. **Integration Testing** - Test Python mapper with real BLE data
2. **Performance Benchmarks** - Compare validation speed across platforms
3. **CI/CD Integration** - Add Python tests to GitHub Actions
4. **API Examples** - Create full FastAPI/Flask example projects
5. **Type Checking** - Add mypy to test pipeline
6. **Documentation** - Add Python API reference to docs

## Compatibility

- **Python Version:** 3.8+ (dataclasses, type hints)
- **Dependencies:** None (uses only standard library)
- **Frameworks:** FastAPI, Flask, Django, Tornado, etc.
- **Deployment:** Any Python environment (containers, serverless, etc.)

---

**Implementation Complete:** June 2, 2026  
**Total Test Coverage:** 33 tests (14 JS + 19 Python)  
**All Tests:** ✅ Passing (100%)
