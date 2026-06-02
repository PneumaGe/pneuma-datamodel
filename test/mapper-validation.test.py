#!/usr/bin/env python3
# Copyright 2026 PneumaGe Contributors
# Licensed under the Apache License, Version 2.0

"""
Validation tests for Python descriptor mapper

Tests the 3-tier validation system:
1. Quick user field validation
2. Descriptor field validation
3. Comprehensive error reporting
"""

import sys
from pathlib import Path

# Add generated directory to path
sys.path.insert(0, str(Path(__file__).parent.parent / 'generated' / 'python'))

from descriptor_mapper import (
    DescriptorMapper,
    DeviceDescriptor,
    DeviceCapability,
    SensorType,
    SensorDescriptor,
    ChannelDescriptor
)


class TestRunner:
    """Simple test runner with assertion tracking"""
    
    def __init__(self):
        self.tests_run = 0
        self.tests_passed = 0
        self.tests_failed = 0
        
    def test(self, name: str, condition: bool):
        """Run a single test assertion"""
        self.tests_run += 1
        if condition:
            self.tests_passed += 1
            print(f"✓ {name}")
        else:
            self.tests_failed += 1
            print(f"✗ {name}")
            
    def report(self):
        """Print test summary"""
        print("\n" + "=" * 60)
        print(f"Tests: {self.tests_passed}/{self.tests_run} passed")
        if self.tests_failed == 0:
            print("✅ All tests passed!")
        else:
            print(f"❌ {self.tests_failed} test(s) failed")
        return self.tests_failed == 0


def create_valid_descriptor() -> DeviceDescriptor:
    """Create a valid descriptor for testing"""
    return DeviceDescriptor(
        device_id="PNEUMA-001",
        device_name="Test Device",
        descriptor_version="1.0.0",
        mac_address="AA:BB:CC:DD:EE:FF",
        processor_make="Arduino",
        processor_model="Nano 33 BLE",
        firmware_version="2.1.0",
        data_model_version="1.9.0",
        capabilities=[DeviceCapability.RANSAC_ONBOARD],
        sensors=[
            SensorDescriptor(
                id="sensor_0",
                make="SensorCorp",
                model="CO2-MAX",
                serial_number="SN12345",
                sensor_type=SensorType.NDIR,
                channels=[
                    ChannelDescriptor(
                        id="ch0",
                        name="CO2",
                        unit="ppm",
                        precision=2.0
                    )
                ]
            )
        ]
    )


def main():
    """Run all validation tests"""
    print("Python Descriptor Mapper Validation Tests\n")
    
    tests = TestRunner()
    
    # Create test data
    valid_descriptor = create_valid_descriptor()
    
    # ========================================
    # Tier 1: User Field Validation
    # ========================================
    
    # Test 1: Valid inputs
    result = DescriptorMapper.validate("Dr. Smith", "University", "Study 2026")
    tests.test("validate accepts valid inputs", result == True)
    
    # Test 2: Empty creator
    result = DescriptorMapper.validate("", "University", "Study")
    tests.test("validate rejects empty creator", result == False)
    
    # Test 3: Empty organization
    result = DescriptorMapper.validate("Dr. Smith", "", "Study")
    tests.test("validate rejects empty organization", result == False)
    
    # Test 4: Empty project
    result = DescriptorMapper.validate("Dr. Smith", "University", "")
    tests.test("validate rejects empty project", result == False)
    
    # ========================================
    # Tier 2: Descriptor Validation
    # ========================================
    
    # Test 5: Valid descriptor
    result = DescriptorMapper.validate_descriptor(valid_descriptor)
    tests.test("validate_descriptor accepts valid descriptor", result == True)
    
    # Test 6: Missing device ID
    invalid_descriptor = create_valid_descriptor()
    invalid_descriptor.device_id = ""
    result = DescriptorMapper.validate_descriptor(invalid_descriptor)
    tests.test("validate_descriptor rejects missing deviceId", result == False)
    
    # Test 7: Missing firmware version
    invalid_descriptor = create_valid_descriptor()
    invalid_descriptor.firmware_version = ""
    result = DescriptorMapper.validate_descriptor(invalid_descriptor)
    tests.test("validate_descriptor rejects missing firmwareVersion", result == False)
    
    # Test 8: Empty sensors array
    invalid_descriptor = create_valid_descriptor()
    invalid_descriptor.sensors = []
    result = DescriptorMapper.validate_descriptor(invalid_descriptor)
    tests.test("validate_descriptor rejects empty sensors array", result == False)
    
    # ========================================
    # Tier 3: Comprehensive Validation
    # ========================================
    
    # Test 9: Valid inputs return empty errors
    errors = DescriptorMapper.validate_with_errors(
        valid_descriptor,
        "Dr. Smith",
        "University",
        "Study"
    )
    tests.test("validate_with_errors returns empty list for valid inputs", len(errors) == 0)
    
    # Test 10: All user field errors
    errors = DescriptorMapper.validate_with_errors(
        valid_descriptor,
        "",  # Empty creator
        "",  # Empty organization
        ""   # Empty project
    )
    has_creator_error = any(e.field == "creator" for e in errors)
    has_org_error = any(e.field == "organization" for e in errors)
    has_project_error = any(e.field == "project" for e in errors)
    tests.test(
        "validate_with_errors reports all user field errors",
        has_creator_error and has_org_error and has_project_error
    )
    
    # Test 11: All descriptor errors
    bad_descriptor = DeviceDescriptor(
        device_id="",  # Empty
        device_name="Test",
        descriptor_version="1.0.0",
        mac_address="AA:BB:CC:DD:EE:FF",
        firmware_version="",  # Empty
        data_model_version="1.9.0",
        capabilities=[],
        sensors=[]  # Empty
    )
    errors = DescriptorMapper.validate_with_errors(
        bad_descriptor,
        "Dr. Smith",
        "University",
        "Study"
    )
    has_device_id_error = any(e.field == "deviceId" for e in errors)
    has_firmware_error = any(e.field == "firmwareVersion" for e in errors)
    has_sensors_error = any(e.field == "sensors" for e in errors)
    tests.test(
        "validate_with_errors reports all descriptor errors",
        has_device_id_error and has_firmware_error and has_sensors_error
    )
    
    # Test 12: Sensor model errors
    bad_sensor_descriptor = create_valid_descriptor()
    bad_sensor_descriptor.sensors[0].model = ""  # Empty model
    errors = DescriptorMapper.validate_with_errors(
        bad_sensor_descriptor,
        "Dr. Smith",
        "University",
        "Study"
    )
    has_sensor_model_error = any("sensors[0].model" in e.field for e in errors)
    tests.test("validate_with_errors reports sensor model errors", has_sensor_model_error)
    
    # Test 13: Combined errors
    errors = DescriptorMapper.validate_with_errors(
        bad_descriptor,
        "",  # Empty creator
        "University",
        "Study"
    )
    has_creator = any(e.field == "creator" for e in errors)
    has_device_id = any(e.field == "deviceId" for e in errors)
    tests.test(
        "validate_with_errors reports combined errors",
        has_creator and has_device_id and len(errors) >= 2
    )
    
    # ========================================
    # Mapping Tests
    # ========================================
    
    # Test 14: Successful mapping
    provenance = DescriptorMapper.to_provenance(
        valid_descriptor,
        "Dr. Smith",
        "University",
        "Study 2026"
    )
    tests.test("to_provenance creates valid provenance", provenance.creator == "Dr. Smith")
    tests.test("to_provenance maps system_id correctly", provenance.system_id == "PNEUMA-001")
    tests.test("to_provenance computes platform", "Arduino" in provenance.compute_platform)
    tests.test("to_provenance maps sensors", len(provenance.sensor_payload) == 1)
    
    # Test 15: Device summary
    summary = DescriptorMapper.get_device_summary(valid_descriptor)
    tests.test("get_device_summary includes device name", "Test Device" in summary)
    tests.test("get_device_summary includes system ID", "PNEUMA-001" in summary)
    
    # Print results
    success = tests.report()
    sys.exit(0 if success else 1)


if __name__ == "__main__":
    main()
