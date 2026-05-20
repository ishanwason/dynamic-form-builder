---
name: field-registry
description: Design and implement extensible field type registry system
---

# Field Registry Skill

## Objective
Create a plugin-based field registry where adding new field types requires minimal core modifications.

## Pattern: Singleton Registry

```typescript
class FieldRegistry {
  private static instance: FieldRegistry
  private definitions = new Map<FieldType, FieldDefinition>()

  private constructor() {
    this.registerAll()  // Auto-register all fields
  }

  static getInstance(): FieldRegistry {
    if (!this.instance) {
      this.instance = new FieldRegistry()
    }
    return this.instance
  }

  register(definition: FieldDefinition) {
    this.definitions.set(definition.type, definition)
  }

  get(type: FieldType): FieldDefinition | undefined {
    return this.definitions.get(type)
  }
}

export const fieldRegistry = FieldRegistry.getInstance()
```

## Field Definition Contract

Each field must export:
```typescript
interface FieldDefinition<T extends Field = Field> {
  type: FieldType
  label: string
  icon: React.ComponentType
  category: 'input' | 'content' | 'logic'
  defaultConfig: T['config']
  BuilderPreview: React.ComponentType<{ field: T }>
  ConfigPanel: React.ComponentType<{
    field: T
    onChange: (config: Partial<T['config']>) => void
  }>
  FillComponent: React.ComponentType<{
    field: T
    control: Control<any>
    isVisible: boolean
  }>
  validate: (value: unknown, field: T, isRequired: boolean) => string | null
  supportedOperators?: ConditionalOperator[]
  evaluateCondition?: (value: unknown, operator: string, compareValue: unknown) => boolean
}
```

## Steps to Add New Field Type

1. **Create field definition file**
   ```bash
   src/features/fields/registry/my-field.tsx
   ```

2. **Implement FieldDefinition**
   - Export const `myFieldDefinition: FieldDefinition<MyField>`
   - Implement all required components and functions

3. **Register in FieldRegistry**
   ```typescript
   // FieldRegistry.ts
   import { myFieldDefinition } from './my-field'

   private registerAll() {
     this.register(textFieldDefinition as FieldDefinition)
     this.register(myFieldDefinition as FieldDefinition)  // Add here
     // ...
   }
   ```

4. **Add to discriminated union**
   ```typescript
   // types/field.ts
   type Field = TextField | NumberField | MyField
   ```

## Verification

Test that new field:
- [ ] Appears in builder sidebar
- [ ] Can be dragged to canvas
- [ ] Config panel shows when selected
- [ ] Renders correctly in fill mode
- [ ] Validation works
- [ ] Conditional logic works (if applicable)
- [ ] TypeScript narrows type correctly

## Success Criteria

- Adding 11th field type touches exactly 3 files
- No modifications to core rendering logic
- TypeScript catches invalid field configurations at compile time
- All 10 existing field types continue to work
