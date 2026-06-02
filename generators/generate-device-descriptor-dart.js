#!/usr/bin/env node
// Copyright 2026 PneumaGe Contributors
// Licensed under the Apache License, Version 2.0

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Paths
const SCHEMA_PATH = path.join(__dirname, '../schema/device-descriptor-v1.0.0.json');
const OUTPUT_DIR = path.join(__dirname, '../generated/dart');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'device_descriptor.dart');

/**
 * Convert JSON Schema type to Dart type
 */
function jsonTypeToDart(schemaProperty) {
  const type = schemaProperty.type;
  
  if (type === 'string') return 'String';
  if (type === 'integer') return 'int';
  if (type === 'number') return 'double';
  if (type === 'boolean') return 'bool';
  if (type === 'array') {
    if (schemaProperty.items.$ref) {
      const refType = schemaProperty.items.$ref.split('/').pop();
      return `List<${refType}>`;
    }
    if (schemaProperty.items.type === 'string') {
      return 'List<String>';
    }
  }
  
  return 'dynamic';
}

/**
 * Convert snake_case to camelCase
 */
function toCamelCase(str) {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}

/**
 * Generate Dart enum
 */
function generateEnum(name, values) {
  let output = `enum ${name} {\n`;
  values.forEach((value, idx) => {
    const enumName = toCamelCase(value);
    output += `  ${enumName}`;
    if (idx < values.length - 1) output += ',';
    output += '\n';
  });
  output += `}\n\n`;
  
  // Add extension for JSON serialization
  output += `extension ${name}Extension on ${name} {\n`;
  output += `  String toJson() {\n`;
  output += `    return name.replaceAllMapped(\n`;
  output += `      RegExp(r'([A-Z])'),\n`;
  output += `      (match) => '_\${match.group(0)!.toLowerCase()}'\n`;
  output += `    ).substring(1);\n`;
  output += `  }\n\n`;
  output += `  static ${name} fromJson(String value) {\n`;
  output += `    final camelCase = value.replaceAllMapped(\n`;
  output += `      RegExp(r'_([a-z])'),\n`;
  output += `      (match) => match.group(1)!.toUpperCase()\n`;
  output += `    );\n`;
  output += `    return ${name}.values.firstWhere((e) => e.name == camelCase);\n`;
  output += `  }\n`;
  output += `}\n\n`;
  
  return output;
}

/**
 * Generate Dart class from schema definition
 */
function generateClass(className, definition, required = []) {
  const properties = definition.properties;
  
  let output = `class ${className} {\n`;
  
  // Generate fields
  for (const [fieldName, fieldSchema] of Object.entries(properties)) {
    const isRequired = required.includes(fieldName);
    const dartType = jsonTypeToDart(fieldSchema);
    const camelFieldName = toCamelCase(fieldName);
    
    // Handle references
    let finalType = dartType;
    if (fieldSchema.$ref) {
      finalType = fieldSchema.$ref.split('/').pop();
    }
    
    // Add description as comment
    if (fieldSchema.description) {
      output += `  /// ${fieldSchema.description}\n`;
    }
    
    output += `  final ${finalType}${isRequired ? '' : '?'} ${camelFieldName};\n`;
  }
  
  output += `\n`;
  
  // Generate constructor
  output += `  const ${className}({\n`;
  for (const [fieldName, fieldSchema] of Object.entries(properties)) {
    const isRequired = required.includes(fieldName);
    const camelFieldName = toCamelCase(fieldName);
    output += `    ${isRequired ? 'required ' : ''}this.${camelFieldName},\n`;
  }
  output += `  });\n\n`;
  
  // Generate fromJson
  output += `  factory ${className}.fromJson(Map<String, dynamic> json) => ${className}(\n`;
  for (const [fieldName, fieldSchema] of Object.entries(properties)) {
    const camelFieldName = toCamelCase(fieldName);
    const dartType = jsonTypeToDart(fieldSchema);
    
    if (fieldSchema.$ref) {
      const refType = fieldSchema.$ref.split('/').pop();
      output += `    ${camelFieldName}: json['${fieldName}'] != null\n`;
      output += `      ? ${refType}.fromJson(json['${fieldName}'])\n`;
      output += `      : null,\n`;
    } else if (fieldSchema.type === 'array') {
      if (fieldSchema.items.$ref) {
        const itemType = fieldSchema.items.$ref.split('/').pop();
        output += `    ${camelFieldName}: (json['${fieldName}'] as List<dynamic>?)\n`;
        output += `      ?.map((e) => ${itemType}.fromJson(e))\n`;
        output += `      .toList() ?? [],\n`;
      } else if (fieldSchema.items.type === 'string') {
        if (fieldSchema.items.enum) {
          // Handle enum arrays (like capabilities)
          const enumName = className === 'DeviceDescriptor' && fieldName === 'capabilities' 
            ? 'DeviceCapability' 
            : 'String';
          if (enumName !== 'String') {
            output += `    ${camelFieldName}: (json['${fieldName}'] as List<dynamic>?)\n`;
            output += `      ?.map((e) => DeviceCapabilityExtension.fromJson(e as String))\n`;
            output += `      .toList() ?? [],\n`;
          } else {
            output += `    ${camelFieldName}: (json['${fieldName}'] as List<dynamic>?)\n`;
            output += `      ?.map((e) => e as String)\n`;
            output += `      .toList() ?? [],\n`;
          }
        } else {
          output += `    ${camelFieldName}: (json['${fieldName}'] as List<dynamic>?)\n`;
          output += `      ?.map((e) => e as String)\n`;
          output += `      .toList() ?? [],\n`;
        }
      }
    } else if (fieldSchema.type === 'string' && fieldSchema.enum) {
      // Handle enum fields
      const enumName = `${className}${fieldName.charAt(0).toUpperCase() + toCamelCase(fieldName.slice(1))}`
        .replace(/Descriptor/g, '');
      output += `    ${camelFieldName}: json['${fieldName}'] != null\n`;
      output += `      ? SensorTypeExtension.fromJson(json['${fieldName}'])\n`;
      output += `      : null,\n`;
    } else {
      output += `    ${camelFieldName}: json['${fieldName}'],\n`;
    }
  }
  output += `  );\n\n`;
  
  // Generate toJson
  output += `  Map<String, dynamic> toJson() => {\n`;
  for (const [fieldName, fieldSchema] of Object.entries(properties)) {
    const camelFieldName = toCamelCase(fieldName);
    
    if (fieldSchema.$ref) {
      output += `    '${fieldName}': ${camelFieldName}?.toJson(),\n`;
    } else if (fieldSchema.type === 'array') {
      if (fieldSchema.items.$ref) {
        output += `    '${fieldName}': ${camelFieldName}.map((e) => e.toJson()).toList(),\n`;
      } else if (fieldSchema.items.enum) {
        output += `    '${fieldName}': ${camelFieldName}.map((e) => e.toJson()).toList(),\n`;
      } else {
        output += `    '${fieldName}': ${camelFieldName},\n`;
      }
    } else if (fieldSchema.type === 'string' && fieldSchema.enum) {
      output += `    '${fieldName}': ${camelFieldName}?.toJson(),\n`;
    } else {
      output += `    '${fieldName}': ${camelFieldName},\n`;
    }
  }
  output += `  };\n`;
  
  output += `}\n\n`;
  
  return output;
}

/**
 * Generate complete Dart file
 */
function generateDartCode(schema) {
  const version = schema.version;
  const timestamp = new Date().toISOString();
  
  let output = `// Copyright 2026 PneumaGe Contributors
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

// Generated from PneumaGe Device Descriptor Schema v${version}
// DO NOT EDIT THIS FILE MANUALLY
// Generated on: ${timestamp}

`;

  // Generate enums
  const capabilityEnum = schema.properties.capabilities.items.enum;
  output += generateEnum('DeviceCapability', capabilityEnum);
  
  const sensorTypeEnum = schema.definitions.SensorDescriptor.properties.sensorType.enum;
  output += generateEnum('SensorType', sensorTypeEnum);
  
  // Generate classes (in dependency order)
  output += generateClass(
    'ChannelDescriptor',
    schema.definitions.ChannelDescriptor,
    schema.definitions.ChannelDescriptor.required || []
  );
  
  output += generateClass(
    'SensorDescriptor',
    schema.definitions.SensorDescriptor,
    schema.definitions.SensorDescriptor.required || []
  );
  
  output += generateClass(
    'PumpDescriptor',
    schema.definitions.PumpDescriptor,
    schema.definitions.PumpDescriptor.required || []
  );
  
  output += generateClass(
    'DeviceDescriptor',
    schema,
    schema.required || []
  );
  
  return output;
}

/**
 * Main execution
 */
function main() {
  console.log('🔧 Generating Dart Device Descriptor...');
  
  // Read schema
  const schemaContent = fs.readFileSync(SCHEMA_PATH, 'utf8');
  const schema = JSON.parse(schemaContent);
  
  // Generate code
  const dartCode = generateDartCode(schema);
  
  // Ensure output directory exists
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }
  
  // Write output
  fs.writeFileSync(OUTPUT_FILE, dartCode);
  
  const stats = fs.statSync(OUTPUT_FILE);
  console.log(`✅ Generated: ${OUTPUT_FILE} (${stats.size} bytes)`);
}

main();
