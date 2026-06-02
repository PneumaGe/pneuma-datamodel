#!/usr/bin/env node
// Copyright 2026 PneumaGe Contributors
// Licensed under the Apache License, Version 2.0

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Paths
const SCHEMA_PATH = path.join(__dirname, '../schema/pneumage-schema-v1.9.0.json');
const OUTPUT_DIR = path.join(__dirname, '../generated/python');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'pneumage_models.py');

/**
 * Convert JSON Schema type to Python type
 */
function jsonTypeToPython(schemaProperty) {
  const type = schemaProperty.type;
  
  if (type === 'string') return 'str';
  if (type === 'integer') return 'int';
  if (type === 'number') return 'float';
  if (type === 'boolean') return 'bool';
  if (type === 'array') {
    if (schemaProperty.items.$ref) {
      const refType = schemaProperty.items.$ref.split('/').pop();
      return `List[${refType}]`;
    }
    if (schemaProperty.items.type === 'string') {
      return 'List[str]';
    }
    if (schemaProperty.items.type === 'number') {
      return 'List[float]';
    }
  }
  if (type === 'object') {
    return 'Dict[str, Any]';
  }
  
  return 'Any';
}

/**
 * Convert snake_case to PascalCase
 */
function toPascalCase(str) {
  return str.split('_').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join('');
}

/**
 * Convert camelCase to snake_case
 */
function toSnakeCase(str) {
  return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
}

/**
 * Get Python type from schema property
 */
function getPythonType(fieldName, fieldSchema, definitions) {
  if (fieldSchema.$ref) {
    return fieldSchema.$ref.split('/').pop();
  }
  
  if (fieldSchema.enum) {
    // Special handling for 'type' field to avoid Python keyword conflict
    if (fieldName === 'type') {
      return 'str';  // Use string, enum validation done elsewhere
    }
    // Return enum type name
    const enumName = toPascalCase(fieldName);
    return enumName;
  }
  
  if (fieldSchema.type === 'array') {
    if (fieldSchema.items.$ref) {
      const refType = fieldSchema.items.$ref.split('/').pop();
      return `List[${refType}]`;
    }
    if (fieldSchema.items.enum) {
      return 'List[str]';
    }
  }
  
  return jsonTypeToPython(fieldSchema);
}

/**
 * Generate Python enum
 */
function generateEnum(name, values, description) {
  let output = [];
  
  output.push(`class ${name}(str, Enum):`);
  output.push(`    """${description || `${name} enumeration`}"""`);
  
  values.forEach(value => {
    const enumName = value.toUpperCase().replace(/-/g, '_').replace(/\s+/g, '_');
    output.push(`    ${enumName} = "${value}"`);
  });
  
  output.push('');
  return output.join('\n');
}

/**
 * Generate Python dataclass from schema definition
 */
function generateClass(className, definition, definitions, required = []) {
  const properties = definition.properties;
  let output = [];
  
  output.push('@dataclass');
  output.push(`class ${className}:`);
  output.push(`    """${definition.description || className}"""`);
  
  // Generate required fields first
  for (const [fieldName, fieldSchema] of Object.entries(properties)) {
    if (required.includes(fieldName)) {
      const pythonType = getPythonType(fieldName, fieldSchema, definitions);
      const comment = fieldSchema.description ? `  # ${fieldSchema.description}` : '';
      output.push(`    ${fieldName}: ${pythonType}${comment}`);
    }
  }
  
  // Generate optional fields
  for (const [fieldName, fieldSchema] of Object.entries(properties)) {
    if (!required.includes(fieldName)) {
      const pythonType = getPythonType(fieldName, fieldSchema, definitions);
      const comment = fieldSchema.description ? `  # ${fieldSchema.description}` : '';
      output.push(`    ${fieldName}: Optional[${pythonType}] = None${comment}`);
    }
  }
  
  // Add to_dict method
  output.push('');
  output.push('    def to_dict(self) -> Dict[str, Any]:');
  output.push('        """Convert to dictionary, omitting None values"""');
  output.push('        result = asdict(self)');
  output.push('        return {k: v for k, v in result.items() if v is not None}');
  
  output.push('');
  return output.join('\n');
}

/**
 * Main generation function
 */
function generatePythonCode() {
  console.log('🔧 Generating Python models from JSON Schema...');
  
  // Read schema
  const schemaContent = fs.readFileSync(SCHEMA_PATH, 'utf8');
  const schema = JSON.parse(schemaContent);
  
  const lines = [];
  
  // Header
  lines.push('# Copyright 2026 PneumaGe Contributors');
  lines.push('#');
  lines.push('# Licensed under the Apache License, Version 2.0 (the "License");');
  lines.push('# you may not use this file except in compliance with the License.');
  lines.push('# You may obtain a copy of the License at');
  lines.push('#');
  lines.push('#     http://www.apache.org/licenses/LICENSE-2.0');
  lines.push('#');
  lines.push('# Unless required by applicable law or agreed to in writing, software');
  lines.push('# distributed under the License is distributed on an "AS IS" BASIS,');
  lines.push('# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.');
  lines.push('# See the License for the specific language governing permissions and');
  lines.push('# limitations under the License.');
  lines.push('');
  lines.push(`# Generated from PneumaGe Master Schema v${schema.version}`);
  lines.push('# DO NOT EDIT THIS FILE MANUALLY');
  lines.push(`# Generated on: ${new Date().toISOString()}`);
  lines.push('');
  lines.push('"""');
  lines.push('PneumaGe Data Models');
  lines.push('');
  lines.push('Complete data model for PneumaGe soil gas flux measurements with');
  lines.push('comprehensive provenance, multi-channel architecture, and domain-specific metadata.');
  lines.push('Generated from JSON Schema to ensure consistency across platforms.');
  lines.push('"""');
  lines.push('');
  lines.push('from dataclasses import dataclass, field, asdict');
  lines.push('from enum import Enum');
  lines.push('from typing import List, Optional, Dict, Any');
  lines.push('from uuid import UUID');
  lines.push('');
  lines.push('');
  
  const definitions = schema.definitions || {};
  
  // Generate enums first
  const enumDefinitions = [];
  
  // Active domain enum from SiteContext
  enumDefinitions.push(generateEnum(
    'ActiveDomain',
    ['NONE', 'AGRICULTURE', 'ARCTIC', 'MARITIME', 'VOLCANOLOGY'],
    'Active scientific domain for domain-specific metadata'
  ));
  
  // Sensor type enum from SensorPayload
  if (definitions.SensorPayload && definitions.SensorPayload.properties.type && definitions.SensorPayload.properties.type.enum) {
    enumDefinitions.push(generateEnum(
      'SensorType',
      definitions.SensorPayload.properties.type.enum,
      'Sensor category'
    ));
  }
  
  lines.push(...enumDefinitions);
  
  // Generate dataclasses in dependency order
  const classOrder = [
    'SensorPayload',
    'Provenance',
    'Coordinates',
    'EnvironmentalData',
    'DomainSpecifics',
    'SiteContext',
    'SystemVitals',
    'CalibrationData',
    'CalculatedFlux',  // Must come before ChannelData
    'ChannelData',
    'FluxChannel',
    'MeasurementCycle',
    'PneumaGeRecord'
  ];
  
  classOrder.forEach(className => {
    if (className === 'PneumaGeRecord') {
      // Generate top-level record class from root properties
      lines.push('@dataclass');
      lines.push('class PneumaGeRecord:');
      lines.push(`    """${schema.description}"""`);
      
      const rootProps = schema.properties;
      const rootRequired = schema.required || [];
      
      // Required fields
      for (const [fieldName, fieldSchema] of Object.entries(rootProps)) {
        if (rootRequired.includes(fieldName)) {
          const pythonType = getPythonType(fieldName, fieldSchema, definitions);
          const comment = fieldSchema.description ? `  # ${fieldSchema.description}` : '';
          lines.push(`    ${fieldName}: ${pythonType}${comment}`);
        }
      }
      
      // Optional fields
      for (const [fieldName, fieldSchema] of Object.entries(rootProps)) {
        if (!rootRequired.includes(fieldName)) {
          const pythonType = getPythonType(fieldName, fieldSchema, definitions);
          const comment = fieldSchema.description ? `  # ${fieldSchema.description}` : '';
          lines.push(`    ${fieldName}: Optional[${pythonType}] = None${comment}`);
        }
      }
      
      lines.push('');
      lines.push('    def to_dict(self) -> Dict[str, Any]:');
      lines.push('        """Convert to dictionary, omitting None values"""');
      lines.push('        result = asdict(self)');
      lines.push('        return {k: v for k, v in result.items() if v is not None}');
      lines.push('');
    } else if (definitions[className]) {
      const def = definitions[className];
      const required = def.required || [];
      lines.push(generateClass(className, def, definitions, required));
    }
  });
  
  // Add example usage
  lines.push('');
  lines.push('# Example usage');
  lines.push('if __name__ == "__main__":');
  lines.push('    from uuid import uuid4');
  lines.push('    ');
  lines.push('    # Create a minimal measurement record');
  lines.push('    record = PneumaGeRecord(');
  lines.push('        version="1.9.0",');
  lines.push('        record_uuid=str(uuid4()),');
  lines.push('        provenance=Provenance(');
  lines.push('            creator="Dr. Jane Smith",');
  lines.push('            organization="University Lab",');
  lines.push('            project="Soil Study 2026",');
  lines.push('            system_id="PNEUMA-001"');
  lines.push('        ),');
  lines.push('        site_context=SiteContext(');
  lines.push('            coordinates=Coordinates(');
  lines.push('                lat=45.0,');
  lines.push('                lon=-93.0,');
  lines.push('                elevation_m=280.0');
  lines.push('            ),');
  lines.push('            environmental_data=EnvironmentalData()');
  lines.push('        ),');
  lines.push('        measurement_cycle=MeasurementCycle(');
  lines.push('            cycle_id="cycle_001",');
  lines.push('            timestamp_start="2026-06-02T12:00:00Z",');
  lines.push('            system_vitals=SystemVitals(');
  lines.push('                battery_mv=3700,');
  lines.push('                pump_pwm_duty_pct=75');
  lines.push('            ),');
  lines.push('            channels=[]');
  lines.push('        )');
  lines.push('    )');
  lines.push('');
  lines.push('    print("✅ PneumaGe Record Created:")');
  lines.push('    print(f"  Version: {record.version}")');
  lines.push('    print(f"  UUID: {record.record_uuid}")');
  lines.push('    print(f"  Creator: {record.provenance.creator}")');
  lines.push('    print(f"  Location: ({record.site_context.coordinates.lat}, {record.site_context.coordinates.lon})")');
  lines.push('    print(f"  Battery: {record.measurement_cycle.system_vitals.battery_mv}mV")');
  const pythonCode = lines.join('\n');
  
  // Ensure output directory exists
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }
  
  // Write output
  fs.writeFileSync(OUTPUT_FILE, pythonCode);
  
  const stats = fs.statSync(OUTPUT_FILE);
  console.log(`✅ Generated: ${OUTPUT_FILE} (${stats.size} bytes)`);
  console.log('');
  console.log('Usage:');
  console.log('  from pneumage_models import PneumaGeRecord, Provenance, SiteContext');
  console.log('');
  console.log('  record = PneumaGeRecord(');
  console.log('      version="1.9.0",');
  console.log('      record_uuid=str(uuid4()),');
  console.log('      provenance=Provenance(...),');
  console.log('      site_context=SiteContext(...),');
  console.log('      measurement_cycle=MeasurementCycle(...)');
  console.log('  )');
}

// Execute
generatePythonCode();
