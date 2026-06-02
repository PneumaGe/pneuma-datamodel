# Changelog

All notable changes to the PneumaGe data model will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.9.0] - 2026-05-26

### Added
- Initial JSON Schema definition (PneumaGe Master Schema v1.9.0)
- Automated code generation system for Dart and C++
- Dart generator with Hive annotations
- C++ generator with packed structs for embedded systems
- Schema validation system using AJV
- Example record for testing
- Firebase rules and indexes integration
- Complete documentation and README
- Workflow automation scripts
- Version control and changelog tracking

### Schema Structure
- **Provenance** - Research attribution, hardware ID, sensor specs
- **SiteContext** - GPS, environmental data, domain metadata
- **MeasurementCycle** - Multi-channel time series with calibration
- **SystemVitals** - Battery, pump, accelerometer readings
- **FluxChannel** - Gas measurements with raw/filtered data
- **CalculatedFlux** - RANSAC results with QA/QC flags

### Technical Details
- JSON Schema Draft 7 compliance
- Semantic versioning support
- Type safety with validation constraints
- Domain-specific extensibility (Agriculture, Arctic, Maritime, Volcanology)
- Fixed array sizes for embedded systems (MAX_SAMPLES: 2000)
- Hive TypeIDs: 22-34 (preserved from existing implementation)

### Documentation
- Comprehensive README with quick start guide
- Firebase integration documentation
- Troubleshooting guide
- Code generation workflow
- Version bumping guidelines

## [1.0.0] - 2026-05-15

### Historical Note
Prior to the data model management system, the schema was maintained manually across:
- Flutter app: `lib/models/measurement.dart`
- Firmware: `pneuma-core.ino` structs
- Documentation: `DATA_MODEL_STATUS.md`

This version marks the transition to automated code generation and schema-driven development.

---

## Version History Summary

| Version | Date       | Description                                   |
|---------|------------|-----------------------------------------------|
| 1.9.0   | 2026-05-26 | Initial schema-driven system with generators  |
| 1.0.0   | 2026-05-15 | Manual implementation baseline                |

---

## Migration Guide

### From Manual to Generated Code

When migrating from manually-written models to generated code:

1. **Backup existing code**
   ```bash
   cp lib/models/measurement.dart lib/models/measurement_backup.dart
   ```

2. **Generate new models**
   ```bash
   cd pneuma-datamodel
   npm run generate
   ```

3. **Compare structures**
   - Verify all fields are present
   - Check TypeID mappings match
   - Confirm serialization compatibility

4. **Test thoroughly**
   - Unit tests for serialization
   - BLE communication tests
   - Firebase sync tests
   - Round-trip validation

5. **Deploy incrementally**
   - Test on development devices first
   - Verify data compatibility
   - Monitor for migration issues

---

## Future Versions

### Planned for 2.0.0
- [ ] Protobuf schema generation
- [ ] Automated Firebase rules generation
- [ ] BLE characteristic mapping
- [ ] Migration scripts for breaking changes

### Planned for 1.10.0
- [ ] Additional domain-specific fields
- [ ] Enhanced calibration metadata
- [ ] Accelerometer data integration
- [ ] Standards compliance validation

---

For detailed technical information, see [README.md](README.md).
