# PneumaGe Data Model Management System

**Version:** 1.9.0  
**Last Updated:** June 2, 2026

## Overview

This repository contains the **single source of truth** for the PneumaGe data model and automated code generation tools. It ensures consistency between the Flutter mobile application and Arduino microcontroller firmware by generating platform-specific code from a unified JSON Schema.

## Key Features

- 📋 **Dual Schema System** - Measurement records (v1.9.0) + Device descriptors (v1.0.0)
- 🎯 **Automated Code Generation** - Generate Dart, C++, and Python code from schemas
- ✅ **Validation Testing** - Verify generated code matches schema requirements
- 🔥 **Firebase Integration** - Firestore security rules and indexes
- 🔄 **Version Control** - Semantic versioning with changelog tracking
- 🔌 **Type Safety** - Enums and structs ensure cross-platform compatibility

## Project Structure

```
pneuma-datamodel/
├── schema/                                # Single source of truth
│   ├── pneumage-schema-v1.9.0.json        # Measurement record schema
│   ├── device-descriptor-v1.0.0.json      # Device hardware descriptor schema
│   └── descriptor-to-provenance-mapping.json # Schema mapping specification
├── generators/                            # Code generation scripts
│   ├── generate-dart.js                   # Dart/Flutter models (measurements)
│   ├── generate-cpp.js                    # C++ structs (measurements)
│   ├── generate-python.js                 # Python models (measurements) ⭐ NEW
│   ├── generate-device-descriptor-dart.js # Dart classes (device info)
│   ├── generate-device-descriptor-cpp.js  # C++ structs (device info)
│   ├── generate-device-descriptor-python.js # Python models (device info) ⭐ NEW
│   ├── generate-mapper-dart.js            # Dart mapper (descriptor→provenance)
│   ├── generate-mapper-cpp.js             # C++ mapper (descriptor→provenance)
│   ├── generate-mapper-typescript.js      # TypeScript mapper (descriptor→provenance)
│   └── generate-mapper-python.js          # Python mapper (descriptor→provenance)
├── generated/                             # Generated output (gitignored)
│   ├── dart/                              # Dart models
│   │   ├── pneumage_models.dart           # Measurement record models
│   │   ├── device_descriptor.dart         # Device descriptor classes
│   │   └── descriptor_mapper.dart         # Descriptor→Provenance mapper
│   ├── cpp/                               # C++ headers
│   │   ├── pneumage_types.h               # Measurement record structs
│   │   ├── device_descriptor.h            # Device descriptor structs
│   │   └── descriptor_mapper.h            # Descriptor→Provenance mapper
│   ├── typescript/                        # TypeScript modules
│   │   └── descriptor-mapper.ts           # Descriptor→Provenance mapper
│   └── python/                            # Python modules ⭐ NEW
│       ├── pneumage_models.py             # Measurement record models
│       ├── device_descriptor.py           # Device descriptor models
│       └── descriptor_mapper.py           # Descriptor→Provenance mapper
├── firebase/                              # Firebase configuration
│   ├── firestore.rules                    # Security rules
│   ├── firestore.indexes.json             # Index definitions
│   └── README.md                          # Firebase documentation
├── validation/                            # Testing and validation
│   ├── schema-validator.js                # Schema compliance checker
│   └── example-record.json                # Example valid record
├── scripts/                               # Workflow automation
│   ├── generate-all.js                    # Master generation script
│   └── generate-all.sh                    # Shell wrapper
├── package.json                           # Node.js dependencies
├── README.md                              # This file
└── CHANGELOG.md                           # Version history
```

## Quick Start

### Prerequisites

- Node.js (v18 or higher)
- npm (comes with Node.js)

### Installation

```bash
# Navigate to the data model directory
cd pneuma-datamodel

# Install dependencies
npm install
```

### Generate Code

```bash
# Generate measurement record types
npm run generate

# Generate device descriptors
npm run generate:descriptor

# Generate schema mappers
npm run generate:mapper            # Dart mapper
npm run generate:mapper:cpp        # C++ mapper
npm run generate:mapper:ts         # TypeScript mapper
npm run generate:mapper:python     # Python mapper

# Or use the shell script
./scripts/generate-all.sh

# Or run individual generators
npm run generate:dart              # Measurement models (Dart)
npm run generate:cpp               # Measurement structs (C++)
npm run generate:python            # Measurement models (Python) ⭐ NEW
npm run generate:descriptor:dart   # Device descriptor (Dart)
npm run generate:descriptor:cpp    # Device descriptor (C++)
npm run generate:descriptor:python # Device descriptor (Python) ⭐ NEW
npm run generate:mapper            # Descriptor→Provenance (Dart)
npm run generate:mapper:cpp        # Descriptor→Provenance (C++)
npm run generate:mapper:ts         # Descriptor→Provenance (TypeScript)
npm run generate:mapper:python     # Descriptor→Provenance (Python)
```

### Validate

```bash
# Run validation tests
npm run validate

# Test Python models
npm run test:python:models
```

## The JSON Schema

The master schema is defined in [`schema/pneumage-schema-v1.9.0.json`](schema/pneumage-schema-v1.9.0.json). It describes the complete PneumaGe measurement record structure including:

- **Provenance** - Research attribution, hardware identification, sensor specifications
- **Site Context** - GPS coordinates, environmental data, domain-specific metadata
- **Measurement Cycle** - Multi-channel time series data with calibration and QA/QC
- **System Vitals** - Battery, pump, accelerometer readings
- **Flux Calculations** - RANSAC results with uncertainty estimates

### Key Design Principles

1. **Semantic Versioning** - Schema follows semver (currently 1.9.0)
2. **Required Fields** - Critical fields are marked as required
3. **Type Safety** - Strong typing with validation constraints
4. **Extensibility** - Domain-specific fields support custom metadata
5. **Standards Compliance** - Based on ISO and ASTM measurement standards

## Code Generation

### Dart Generation

The Dart generator (`generators/generate-dart.js`) produces:

- Classes with `@HiveType` annotations for local persistence
- `@HiveField` annotations with preserved typeIDs (22-34)
- `fromJson` and `toJson` methods for serialization
- Null-safe Dart code (requires Dart 3.x)

**Output:** `generated/dart/pneumage_models.dart`

### C++ Generation

The C++ generator (`generators/generate-cpp.js`) produces:

- Packed structs with `__attribute__((packed))` for BLE compatibility
- Fixed-size arrays suitable for embedded systems
- Type definitions using stdint.h (uint32_t, int32_t, etc.)
- Header guards and version macros

**Output:** `generated/cpp/pneumage_types.h`

### Python Generation ⭐ NEW

The Python generator (`generators/generate-python.js`) produces:

- Dataclasses with full type hints
- Enum classes using `str, Enum`
- `to_dict()` methods for JSON serialization
- Python 3.8+ compatibility
- No external dependencies (standard library only)

**Output:** `generated/python/pneumage_models.py`

### Array Size Limits

C++ generation uses fixed array sizes defined in the generator:

```javascript
MAX_STRING_LENGTH: 64
MAX_SENSORS: 8
MAX_CHANNELS: 8
MAX_SAMPLES: 2000
MAX_COEFFICIENTS: 8
```

Adjust these constants in `generators/generate-cpp.js` based on your hardware constraints.

## Workflow

### Making Schema Changes

1. **Edit the Schema**
   ```bash
   # Edit schema/pneumage-schema-v1.9.0.json
   # Update version number if needed
   ```

2. **Regenerate Code**
   ```bash
   npm run generate
   ```

3. **Validate**
   ```bash
   npm run validate
   ```

4. **Review Generated Code**
   ```bash
   # Check generated/dart/pneumage_models.dart
   # Check generated/cpp/pneumage_types.h
   ```

5. **Deploy to Workspace** (manual step for safety)
   ```bash
   # Copy Dart models to Flutter app
   cp generated/dart/pneumage_models.dart ../pneuma-flow/lib/models/
   
   # Copy C++ structs to firmware
   cp generated/cpp/pneumage_types.h ../pneuma-core/
   
   # Regenerate Hive adapters in Flutter
   cd ../pneuma-flow
   flutter pub run build_runner build --delete-conflicting-outputs
   ```

6. **Update Changelog**
   ```bash
   # Document changes in CHANGELOG.md
   ```

### Version Bumping

Follow semantic versioning:

- **MAJOR** (x.0.0) - Breaking changes to schema structure
- **MINOR** (1.x.0) - New optional fields or non-breaking additions
- **PATCH** (1.9.x) - Bug fixes, documentation, validation improvements

When bumping version:
1. Update version in `schema/pneumage-schema-v1.9.0.json`
2. Rename schema file to match new version
3. Update references in generator scripts
4. Add entry to CHANGELOG.md
5. Tag the commit: `git tag v1.9.0`

## Device Descriptor Schema

The Device Descriptor Schema (`schema/device-descriptor-v1.0.0.json`) defines the hardware capabilities and metadata that devices transmit at BLE connection. This is separate from the measurement record schema.

### Managing Device Capabilities

To add new device capabilities (e.g., GPS, additional sensors):

1. **Update the Schema**
   
   Edit `schema/device-descriptor-v1.0.0.json` to add the new capability:
   
   ```json
   "capabilities": {
     "items": {
       "enum": [
         "ransac_onboard",
         "ransac_remote",
         "multi_channel",
         "imu_stabilization",
         "gps",
         "bluetooth_5",        // New capability
         "data_compression"    // Another new capability
       ]
     }
   }
   ```

2. **Regenerate Code**
   
   ```bash
   npm run generate:descriptor
   ```
   
   This generates:
   - `generated/cpp/device_descriptor.h` - C++ enums and structs
   - `generated/dart/device_descriptor.dart` - Dart enums and classes
   - `generated/python/device_descriptor.py` - Python enums and dataclasses ⭐ NEW

3. **Deploy to Firmware**
   
   ```bash
   # Copy header to firmware
   cp generated/cpp/device_descriptor.h ../pneuma-core/
   ```
   
   Update the helper function in `pneuma-core.ino`:
   
   ```cpp
   const char* capabilityToString(DeviceCapability cap) {
     switch (cap) {
       case DeviceCapability::RANSAC_ONBOARD: return "ransac_onboard";
       case DeviceCapability::RANSAC_REMOTE: return "ransac_remote";
       case DeviceCapability::MULTI_CHANNEL: return "multi_channel";
       case DeviceCapability::IMU_STABILIZATION: return "imu_stabilization";
       case DeviceCapability::GPS: return "gps";
       case DeviceCapability::BLUETOOTH_5: return "bluetooth_5";           // New
       case DeviceCapability::DATA_COMPRESSION: return "data_compression"; // New
       default: return "unknown";
     }
   }
   ```
   
   Use the new capability:
   
   ```cpp
   capabilities.add(capabilityToString(DeviceCapability::BLUETOOTH_5));
   ```

4. **Deploy to Flutter App**
   
   ```bash
   # Copy Dart classes to app
   cp generated/dart/device_descriptor.dart ../pneuma-flow/lib/models/
   ```
   
   The app can now handle the new capabilities automatically:
   
   ```dart
   import 'package:pneumage_app/models/device_descriptor.dart';
   
   final descriptor = DeviceDescriptor.fromJson(json);
   if (descriptor.capabilities.contains(DeviceCapability.bluetooth5)) {
     // Use Bluetooth 5 features
   }
   ```

### Adding Sensor Types

To add new sensor types (e.g., ultrasonic, radar):

1. **Update Schema**
   
   Edit the `SensorType` enum in `schema/device-descriptor-v1.0.0.json`:
   
   ```json
   "sensorType": {
     "enum": [
       "NDIR",
       "MEMS",
       "Electrochemical",
       "PID",
       "Thermocouple",
       "RTD",
       "Ultrasonic",    // New
       "Radar"          // New
     ]
   }
   ```

2. **Regenerate & Deploy** (same as above)

3. **Update Firmware Helper**
   
   ```cpp
   const char* sensorTypeToString(SensorType type) {
     switch (type) {
       case SensorType::NDIR: return "NDIR";
       case SensorType::MEMS: return "MEMS";
       case SensorType::ELECTROCHEMICAL: return "Electrochemical";
       case SensorType::PID: return "PID";
       case SensorType::THERMOCOUPLE: return "Thermocouple";
       case SensorType::RTD: return "RTD";
       case SensorType::ULTRASONIC: return "Ultrasonic";  // New
       case SensorType::RADAR: return "Radar";            // New
       default: return "unknown";
     }
   }
   ```

### Versioning Device Descriptors

When making breaking changes to the device descriptor:

1. Increment `descriptorVersion` field in firmware
2. Update schema version (e.g., v1.0.0 → v2.0.0)
3. Create new schema file: `device-descriptor-v2.0.0.json`
4. Update generator scripts to point to new schema
5. Flutter app can check `descriptorVersion` for compatibility

### Benefits of Schema-Driven Descriptors

✅ **Type Safety** - Compiler catches invalid capabilities/sensor types  
✅ **Documentation** - Schema serves as API contract between firmware and app  
✅ **Consistency** - Same enums on both platforms, generated from single source  
✅ **Validation** - JSON validator ensures firmware sends valid descriptors  
✅ **Extensibility** - Add new capabilities without breaking existing code  

## Schema Mapping System

**Problem:** Device descriptors (hardware metadata) and measurement records (research data) are separate schemas. When creating measurement records, we need to populate the Provenance section with information from the device descriptor.

**Solution:** A declarative mapping system that generates type-safe transformation code for both platforms.

### Architecture

The mapping system consists of three components:

1. **Mapping Specification** (`schema/descriptor-to-provenance-mapping.json`)
   - Declarative JSON document defining field transformations
   - Similar to XSLT for XML, but for JSON schemas
   - Documents which fields map between schemas

2. **Code Generators** (`generators/generate-mapper-*.js`)
   - Dart generator: Creates `DescriptorMapper` class for Flutter
   - C++ generator: Creates `mapDescriptorToProvenance()` function for Arduino
   - TypeScript generator: Creates `DescriptorMapper` class for Node.js backend
   - Python generator: Creates `DescriptorMapper` class for Python backend
   - Read mapping spec and generate type-safe transformation code

3. **Generated Mappers** (`generated/*/descriptor_mapper.*`)
   - Dart: Static methods for Flutter app (5.1 KB)
   - C++: Inline functions for Arduino firmware (10.7 KB)
   - TypeScript: ES modules for Node.js/Express backends (7.4 KB)
   - Python: Dataclasses and static methods for FastAPI/Flask backends (10.7 KB)
   - Compile-time type safety ensures correctness

### Mapping Rules

The mapping specification defines four types of transformations:

#### Direct Mappings
```json
{
  "source": "firmwareVersion",
  "target": "firmware_version"
}
```
Direct field copy with no transformation.

#### Computed Mappings
```json
{
  "target": "system_id",
  "expression": "deviceId"
},
{
  "target": "compute_platform",
  "expression": "processorMake + ' ' + processorModel"
}
```
Fields computed from one or more source fields.

#### User-Provided Fields
```json
{
  "target": "creator",
  "description": "Researcher name (not in device descriptor)",
  "required": true
}
```
Fields that must be provided by the user (research context).

#### Array Transformations
```json
{
  "source": "sensors",
  "target": "sensor_payload",
  "field_mappings": [
    {"source": "sensorType", "target": "type", "transform": "enum_to_string"},
    {"source": "model", "target": "model", "transform": "direct"},
    {"source": "serialNumber", "target": "serial", "transform": "direct"}
  ]
}
```
Transform arrays with per-field mappings (e.g., sensors[] → sensor_payload[]).

### Usage in Dart (Flutter App)

```dart
import 'device_descriptor.dart';
import 'descriptor_mapper.dart';

// Device connects via BLE
final descriptor = DeviceDescriptor.fromJson(bleJson);

// User provides research context via UI
final provenance = DescriptorMapper.toProvenance(
  descriptor: descriptor,
  creator: 'Dr. Jane Smith',
  organization: 'University Research Lab',
  project: 'Soil Carbon Study 2026',
  operatorId: 'field-tech-01',  // Optional
);

// Validate before using
if (!DescriptorMapper.validate(
  creator: provenance['creator'],
  organization: provenance['organization'],
  project: provenance['project'],
)) {
  // Handle validation error
}

// Use in measurement record
final record = PneumaGeRecord(
  version: '1.9.0',
  recordUuid: Uuid().v4(),
  provenance: provenance,  // ✅ Auto-populated from device
  siteContext: SiteContext(...),
  measurementCycle: MeasurementCycle(...),
);
```

### Usage in C++ (Arduino Firmware)

```cpp
#include "device_descriptor.h"
#include "descriptor_mapper.h"

DeviceDescriptor deviceDesc;
Provenance provenance;

// ... populate deviceDesc from hardware ...

// Map to provenance
mapDescriptorToProvenance(
  deviceDesc,
  provenance,
  "Dr. Jane Smith",              // Creator (user input)
  "University Research Lab",     // Organization (user input)
  "Soil Carbon Study 2026",      // Project (user input)
  nullptr                         // Optional operator ID
);

// Generate JSON for transmission
char jsonBuffer[2048];
int length = provenanceToJson(provenance, jsonBuffer, sizeof(jsonBuffer));
Serial.println(jsonBuffer);
```

### Usage in TypeScript (Node.js Backend)

```typescript
import { DescriptorMapper, DeviceDescriptor, Provenance } from './descriptor-mapper';
import express from 'express';

const app = express();

app.post('/api/measurements', (req, res) => {
  const descriptor: DeviceDescriptor = req.body.descriptor;
  const { creator, organization, project } = req.body.metadata;
  
  // Validate inputs
  const errors = DescriptorMapper.validateWithErrors(
    descriptor,
    creator,
    organization,
    project
  );
  
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }
  
  // Map to provenance
  const provenance = DescriptorMapper.toProvenance(
    descriptor,
    creator,
    organization,
    project
  );
  
  // Create measurement record
  const record = {
    version: '1.9.0',
    record_uuid: uuidv4(),
    provenance,
    site_context: req.body.siteContext,
    measurement_cycle: req.body.measurementCycle
  };
  
  // Save to database
  await db.collection('measurements').insertOne(record);
  res.status(201).json({ id: record.record_uuid });
});
```

### Usage in Python (FastAPI/Flask Backend)

```python
from descriptor_mapper import DescriptorMapper, DeviceDescriptor, Provenance
from fastapi import FastAPI, HTTPException
import uuid

app = FastAPI()

@app.post("/api/measurements")
async def create_measurement(request_data: dict):
    # Parse device descriptor
    descriptor = DeviceDescriptor(**request_data['descriptor'])
    creator = request_data['metadata']['creator']
    organization = request_data['metadata']['organization']
    project = request_data['metadata']['project']
    
    # Validate inputs
    errors = DescriptorMapper.validate_with_errors(
        descriptor,
        creator,
        organization,
        project
    )
    
    if errors:
        error_details = [{"field": e.field, "message": e.message} for e in errors]
        raise HTTPException(status_code=400, detail=error_details)
    
    # Map to provenance
    provenance = DescriptorMapper.to_provenance(
        descriptor,
        creator,
        organization,
        project
    )
    
    # Create measurement record
    record = {
        "version": "1.9.0",
        "record_uuid": str(uuid.uuid4()),
        "provenance": provenance.to_dict(),
        "site_context": request_data['site_context'],
        "measurement_cycle": request_data['measurement_cycle']
    }
    
    # Save to database
    await db.measurements.insert_one(record)
    return {"id": record["record_uuid"]}
```

### Field Mapping Reference

| Source (Device Descriptor) | Target (Provenance) | Transformation |
|---------------------------|---------------------|----------------|
| `deviceId` | `system_id` | Direct copy |
| `processorMake` + `processorModel` | `compute_platform` | Concatenate with space |
| `firmwareVersion` | `firmware_version` | Direct copy |
| `sensors[].sensorType` | `sensor_payload[].type` | Enum → String |
| `sensors[].model` | `sensor_payload[].model` | Direct copy |
| `sensors[].serialNumber` | `sensor_payload[].serial` | Direct copy |
| `sensors[].channels[0].precision` | `sensor_payload[].precision` | double → String |
| *(user input)* | `creator` | Required from user |
| *(user input)* | `organization` | Required from user |
| *(user input)* | `project` | Required from user |
| *(user input)* | `operator_id` | Optional from user |

### Separation of Concerns

The mapping system enforces a clean separation:

| **Device Descriptor** | **User Context** | **Provenance Output** |
|---------------------|-----------------|---------------------|
| Hardware metadata (automatic) | Research metadata (manual) | Complete attribution |
| System ID, firmware version | Creator, organization | Ready for measurement record |
| Sensor specifications | Project, operator | Includes both sources |

### Benefits

✅ **Single Source of Truth** - Mapping rules documented in JSON  
✅ **Type Safety** - Compile-time validation of transformations  
✅ **Platform Consistency** - Same mapping logic on Dart, C++, TypeScript, and Python  
✅ **Maintainability** - Update mapping spec, regenerate code  
✅ **Documentation** - Mapping spec serves as transformation guide  
✅ **Validation** - Generated validators ensure required fields present  

### Comparison to XSLT

This mapping system is inspired by XSLT (XML transformations):

| XSLT Concept | Our Implementation |
|--------------|-------------------|
| Template rules | Mapping specification JSON |
| `<xsl:value-of>` | Direct field mappings |
| `<xsl:for-each>` | Array transformations |
| `<xsl:template>` | Generated functions |
| XPath expressions | Field path expressions |
| XSLT processor | Code generators |

**Key Difference:** XSLT transforms at **runtime**, our system generates transformation code at **build time** for better performance and type safety.

## Validation

The validator (`validation/schema-validator.js`) checks:

- ✅ Schema is valid JSON Schema Draft 7
- ✅ Generated Dart file exists and contains required classes
- ✅ Generated C++ file exists and contains required structs
- ✅ Hive annotations are present in Dart code
- ✅ Packed struct attributes are present in C++ code
- ✅ Example data validates against schema

Example output:

```
🔍 Validating PneumaGe Schema and Generated Code
================================================

✅ Schema loaded: v1.9.0
✅ Schema is valid JSON Schema Draft 7
✅ Dart models generated (45231 bytes)
   ✓ All required classes present
   ✓ Hive annotations present
✅ C++ structs generated (12847 bytes)
   ✓ Header guard present
   ✓ Packed struct attributes present
   ✓ All required structs present
✅ Example data is valid

==================================================
✅ All validations passed!
```

## Firebase Integration

Firebase rules and indexes are stored in the [`firebase/`](firebase/) directory. See [`firebase/README.md`](firebase/README.md) for details on synchronization and deployment.

## Platform-Specific Notes

### Flutter / Dart

- Generated code uses `package:hive` for persistence
- Requires running `build_runner` to generate `.g.dart` files
- TypeIDs are preserved to maintain backward compatibility
- Supports null safety (Dart 3.x)

### Arduino / C++

- Structs use `__attribute__((packed))` for BLE transmission
- Fixed-size arrays require careful memory management
- String fields are null-terminated char arrays
- Array count fields track actual element usage

### BLE Protocol Mapping

The current firmware uses custom BLE characteristics. Future work includes:

- Mapping JSON Schema fields to BLE characteristics
- Defining MTU-aware chunking for large data structures
- Version negotiation during BLE handshake

## Testing

### Manual Testing

```bash
# Generate code
npm run generate

# Validate
npm run validate

# Test with example data
node -e "
const schema = require('./schema/pneumage-schema-v1.9.0.json');
const example = require('./validation/example-record.json');
console.log('Schema version:', schema.version);
console.log('Example record ID:', example.record_uuid);
"
```

### Integration Testing

1. **Firmware → App**
   - Firmware creates measurement
   - Transmits via BLE
   - App deserializes into Dart models
   - Validates against schema

2. **App → Firebase**
   - App creates measurement
   - Serializes to JSON
   - Uploads to Firestore
   - Security rules validate structure

3. **Round-Trip**
   - Create C++ struct
   - Serialize to JSON
   - Validate against schema
   - Deserialize to Dart
   - Compare values

### Testing Generated Models in Flutter

After generating new Dart models, test them in the pneuma-flow Flutter app:

#### 1. Backup & Replace Models

```bash
cd ../pneuma-flow

# Backup existing models
cp lib/models/measurement.dart lib/models/measurement.dart.backup

# Copy generated models
cp ../pneuma-datamodel/generated/dart/pneumage_models.dart lib/models/measurement.dart
```

#### 2. Regenerate Hive Adapters

```bash
flutter pub run build_runner build --delete-conflicting-outputs
```

This generates `lib/models/measurement.g.dart` with Hive type adapters.

#### 3. Verify Compilation

```bash
flutter analyze lib/models/measurement.dart
```

#### 4. Run the App

```bash
flutter run
```

#### ⚠️ TypeId Compatibility

The generated models use TypeIds 22-34 (defined in `HIVE_TYPE_IDS` in `generators/generate-dart.js`). Your [main.dart](../pneuma-flow/lib/main.dart) already registers these adapters correctly.

**If you have existing Hive data** stored with different TypeIds, you'll need to either:

1. **Delete existing Hive data** (simplest for testing):
   ```dart
   // In main.dart, before registering adapters
   await Hive.deleteBoxFromDisk('measurements');
   await Hive.deleteBoxFromDisk('projects');
   ```

2. **Migrate data** by reading with old adapters and writing with new ones

#### Sample Integration Test

Create `test/models/measurement_test.dart`:

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:pneumage_app/models/measurement.dart';
import 'dart:convert';

void main() {
  group('PneumaGe Schema Tests', () {
    test('Create record from JSON', () {
      final jsonStr = '''
      {
        "version": "1.9.0",
        "record_uuid": "123e4567-e89b-12d3-a456-426614174000",
        "provenance": {
          "creator": "Test User",
          "organization": "Test Org",
          "project": "Test Project",
          "system_id": "TEST-001",
          "sensor_payload": []
        },
        "site_context": {
          "active_domain": "agriculture",
          "standards_compliance": [],
          "coordinates": {
            "lat": 45.0,
            "lon": -93.0,
            "elevation_m": 280.0
          },
          "environmental_data": {
            "ambient_temp_c": 22.0,
            "barometric_pressure_pa": 101325.0,
            "relative_humidity_pct": 60.0
          },
          "domain_specifics": {}
        },
        "measurement_cycle": {
          "cycle_id": "test-cycle-001",
          "timestamp_start": "2026-06-01T12:00:00Z",
          "chamber_volume_m3": 0.5,
          "system_volume_m3": 0.52,
          "system_vitals": {
            "battery_mv": 3700,
            "pump_pwm_duty_pct": 75,
            "shock_detected": false
          },
          "channels": []
        }
      }
      ''';
      
      final json = jsonDecode(jsonStr);
      final record = PneumaGeRecord.fromJson(json);
      
      expect(record.version, '1.9.0');
      expect(record.provenance.creator, 'Test User');
      expect(record.siteContext.coordinates.lat, 45.0);
    });
    
    test('Round-trip JSON serialization', () {
      final record = PneumaGeRecord(
        version: '1.9.0',
        recordUuid: '123e4567-e89b-12d3-a456-426614174000',
        provenance: Provenance(
          creator: 'Test',
          organization: 'Test Org',
          project: 'Test Project',
          systemId: 'TEST-001',
          sensorPayload: [],
        ),
        // ... other required fields
      );
      
      final json = record.toJson();
      final decoded = PneumaGeRecord.fromJson(json);
      
      expect(decoded.version, record.version);
      expect(decoded.recordUuid, record.recordUuid);
      expect(decoded.provenance.creator, record.provenance.creator);
    });
  });
}
```

#### What the Generated Code Provides

- ✅ **13 classes** with proper Hive annotations (@HiveType with TypeIds 22-34)
- ✅ **Manual fromJson/toJson** methods for Firebase/API integration
- ✅ **Const constructors** for compile-time optimization
- ✅ **Optional field handling** (operatorId, computePlatform, etc.)
- ✅ **Nested object serialization** (recursive fromJson/toJson)
- ✅ **Single part file** (`pneumage_models.g.dart`)
- ✅ **No external dependencies** beyond Hive

#### Post-Testing Checklist

After successful testing:

1. ✅ Update code that creates `PneumaGeRecord` instances
2. ✅ Test Firebase sync with new JSON serialization
3. ✅ Verify BLE data transmission with C++ structs
4. ✅ Update example data files if needed
5. ✅ Run full test suite
6. ✅ Update documentation with any API changes

#### Common Integration Issues

**Compilation errors about missing types:**
- Ensure `build_runner` completed successfully
- Check that `measurement.g.dart` was generated
- Verify all imports are correct

**JSON deserialization failures:**
- Validate JSON structure matches schema
- Check field name mapping (snake_case in JSON, camelCase in Dart)
- Ensure nested objects are properly constructed

**Hive adapter registration errors:**
- Verify all 13 adapters are registered in `main.dart`
- Check for TypeId conflicts with other Hive types
- Ensure adapters are registered before opening boxes

## Troubleshooting

### Schema Validation Errors

```
Error: Schema validation failed: data.version should match pattern
```

**Solution:** Ensure version follows semantic versioning pattern (e.g., "1.9.0")

### Missing Generated Files

```
Error: Dart models not found
```

**Solution:** Run `npm run generate` before validation

### Hive TypeID Conflicts

```
Error: TypeID 22 is already used by another adapter
```

**Solution:** Check HIVE_TYPE_IDS mapping in `generators/generate-dart.js`

### Node.js Module Errors

```
Error: Cannot find module 'quicktype-core'
```

**Solution:** Run `npm install` to install dependencies

## Future Enhancements

- [ ] Automated schema-to-Firebase rules generation
- [ ] BLE characteristic mapping generator
- [ ] Protobuf schema generation for binary serialization
- [ ] GraphQL schema generation for API endpoints
- [ ] CI/CD integration (GitHub Actions)
- [ ] Automated versioning and changelog generation
- [ ] Migration scripts for schema updates
- [ ] Cross-platform test harness

## Contributing

When contributing schema changes:

1. Discuss breaking changes before implementation
2. Follow semantic versioning guidelines
3. Add validation tests for new fields
4. Update documentation
5. Test with real hardware when possible

## References

- [JSON Schema](https://json-schema.org/) - Schema specification
- [QuickType](https://quicktype.io/) - Code generation library
- [Hive](https://docs.hivedb.dev/) - Flutter local database
- [Arduino BLE](https://www.arduino.cc/reference/en/libraries/arduinoble/) - BLE library
- [PneumaGe Documentation](../pneuma-flow/README.md) - Main project docs

## License

Copyright 2026 PneumaGe Contributors

Licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE) file for details.

## Authors

- PneumaGe Development Team
- Schema design based on ISO-11083:2020 and ASTM D8252-19

---

For questions or issues, please open an issue in the main PneumaGe repository.
