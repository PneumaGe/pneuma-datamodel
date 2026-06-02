# Firebase Integration

This folder contains Firebase configuration files that enforce schema validation and access control for PneumaGe measurements.

## Files

- **firestore.rules** - Security rules for Firestore database
- **firestore.indexes.json** - Index definitions for query optimization

## Firestore Rules

The security rules enforce:

1. **Authentication Requirements**
   - Guests (anonymous users) can read shared projects
   - Authenticated users (non-guest) can create/update/delete

2. **Schema Validation**
   - Measurements must include `record_uuid` (string)
   - Measurements must include `version` (string)
   - Measurements must include `project_id` (string)

3. **Access Control**
   - Project owners have full access
   - Collaborators (by email) have read access
   - Non-authenticated users have no access

## Synchronization

These files are copied from the main Flutter app workspace. To update:

```bash
# Copy from Flutter app to data model
cp ../pneuma-flow/firestore.rules firebase/
cp ../pneuma-flow/firestore.indexes.json firebase/

# Or copy from data model to Flutter app
cp firebase/firestore.rules ../pneuma-flow/
cp firebase/firestore.indexes.json ../pneuma-flow/
```

## Schema-Driven Validation (Future)

A future enhancement would be to generate Firestore validation rules directly from the JSON Schema. This would ensure that:

- All required fields are present
- Field types match the schema
- Value constraints are enforced (e.g., lat/lon ranges)
- Enum values are validated

Example of generated validation:

```javascript
function isValidPneumaGeRecord(data) {
  return data.version is string &&
         data.record_uuid is string &&
         data.provenance is map &&
         data.site_context is map &&
         data.measurement_cycle is map &&
         data.site_context.coordinates.lat >= -90 &&
         data.site_context.coordinates.lat <= 90;
}
```

## Deployment

To deploy rules to Firebase:

```bash
cd ../pneuma-flow
firebase deploy --only firestore:rules,firestore:indexes
```

Make sure you're authenticated with Firebase CLI first:

```bash
firebase login
firebase use <your-project-id>
```
