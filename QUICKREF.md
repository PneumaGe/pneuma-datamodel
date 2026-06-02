# Quick Reference Guide

## Common Commands

```bash
# Generate all code (Dart + C++)
npm run generate
./scripts/generate-all.sh

# Generate Dart only
npm run generate:dart

# Generate C++ only
npm run generate:cpp

# Validate schema and generated code
npm run validate

# Run all tests
npm test
```

## File Locations

| Purpose | File Path |
|---------|-----------|
| JSON Schema | `schema/pneumage-schema-v1.9.0.json` |
| Generated Dart | `generated/dart/pneumage_models.dart` |
| Generated C++ | `generated/cpp/pneumage_types.h` |
| Dart Generator | `generators/generate-dart.js` |
| C++ Generator | `generators/generate-cpp.js` |
| Validation | `validation/schema-validator.js` |
| Example Data | `validation/example-record.json` |
| Firebase Rules | `firebase/firestore.rules` |

## Workflow Cheat Sheet

### 1. Modify Schema
```bash
vim schema/pneumage-schema-v1.9.0.json
# Edit fields, add types, update constraints
```

### 2. Generate Code
```bash
npm run generate
```

### 3. Review Generated Files
```bash
# Dart models
cat generated/dart/pneumage_models.dart

# C++ structs
cat generated/cpp/pneumage_types.h
```

### 4. Deploy to Projects
```bash
# Dart to Flutter
cp generated/dart/pneumage_models.dart ../pneuma-flow/lib/models/

# C++ to Firmware
cp generated/cpp/pneumage_types.h ../pneuma-core/

# Run Hive code generation
cd ../pneuma-flow
flutter pub run build_runner build --delete-conflicting-outputs
```

## Schema Editing Tips

### Adding a New Field

```json
{
  "properties": {
    "new_field": {
      "type": "string",
      "description": "Description of the field"
    }
  }
}
```

### Making a Field Required

```json
{
  "required": ["existing_field", "new_required_field"],
  "properties": {
    ...
  }
}
```

### Adding an Enum

```json
{
  "type": "string",
  "enum": ["OPTION_A", "OPTION_B", "OPTION_C"]
}
```

### Adding Validation Constraints

```json
{
  "type": "number",
  "minimum": 0,
  "maximum": 100
}
```

## C++ Array Size Configuration

Edit `generators/generate-cpp.js`:

```javascript
const ARRAY_SIZES = {
  MAX_STRING_LENGTH: 64,    // Character array size
  MAX_SENSORS: 8,            // Sensor array size
  MAX_CHANNELS: 8,           // Channel array size
  MAX_SAMPLES: 2000,         // Sample array size
  MAX_COEFFICIENTS: 8,       // Calibration coefficients
};
```

## Hive TypeID Management

Edit `generators/generate-dart.js`:

```javascript
const HIVE_TYPE_IDS = {
  PneumaGeRecord: 22,
  Provenance: 23,
  SensorPayload: 24,
  // Add new types here with unique IDs
  NewType: 35,
};
```

## Version Bumping

### Patch Version (Bug Fixes)
```bash
# Update schema version
sed -i 's/"version": "1.9.0"/"version": "1.9.1"/' schema/pneumage-schema-v1.9.0.json

# Rename file
mv schema/pneumage-schema-v1.9.0.json schema/pneumage-schema-v1.9.1.json

# Update package.json
npm version patch
```

### Minor Version (New Features)
```bash
npm version minor
# Update schema file accordingly
```

### Major Version (Breaking Changes)
```bash
npm version major
# Update schema file and create migration guide
```

## Troubleshooting

### "Cannot find module 'quicktype-core'"
```bash
npm install
```

### "Schema validation failed"
```bash
# Check schema syntax
cat schema/pneumage-schema-v1.9.0.json | jq .
```

### "Dart models not found"
```bash
# Ensure generation completed
npm run generate:dart
ls -lh generated/dart/
```

### "TypeID conflict in Hive"
```bash
# Check HIVE_TYPE_IDS in generators/generate-dart.js
# Ensure all IDs are unique
```

## Integration Testing

### Test Complete Workflow
```bash
# 1. Clean generated files
rm -rf generated/dart/* generated/cpp/*

# 2. Generate fresh code
npm run generate

# 3. Validate
npm run validate

# 4. Check file sizes
ls -lh generated/dart/pneumage_models.dart
ls -lh generated/cpp/pneumage_types.h
```

### Test Example Data
```bash
node -e "
const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const schema = require('./schema/pneumage-schema-v1.9.0.json');
const example = require('./validation/example-record.json');

const ajv = new Ajv();
addFormats(ajv);

const validate = ajv.compile(schema);
const valid = validate(example);

console.log('Valid:', valid);
if (!valid) console.log('Errors:', validate.errors);
"
```

## Firebase Deployment

```bash
# Login to Firebase
firebase login

# Set project
firebase use your-project-id

# Deploy rules
cd ../pneuma-flow
firebase deploy --only firestore:rules,firestore:indexes
```

## Git Workflow

```bash
# Add schema changes
git add schema/ CHANGELOG.md

# Commit with descriptive message
git commit -m "feat: add new field to SystemVitals"

# Tag version
git tag v1.9.1

# Push with tags
git push origin main --tags
```

## Resources

- [JSON Schema Documentation](https://json-schema.org/)
- [QuickType Documentation](https://quicktype.io/)
- [Hive Documentation](https://docs.hivedb.dev/)
- [Arduino BLE Reference](https://www.arduino.cc/reference/en/libraries/arduinoble/)

---

For detailed documentation, see [README.md](README.md)
