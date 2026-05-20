import { FieldDefinition, FieldType } from '@/shared/types'
import { textFieldDefinition } from './text-field'
import { numberFieldDefinition } from './number-field'
import { textareaFieldDefinition } from './textarea-field'
import { singleSelectFieldDefinition } from './single-select-field'
import { dateFieldDefinition } from './date-field'
import { multiSelectFieldDefinition } from './multi-select-field'
import { sectionHeaderFieldDefinition } from './section-header-field'
import { fileUploadFieldDefinition } from './file-upload-field'
import { calculationFieldDefinition } from './calculation-field'

class FieldRegistry {
  private static instance: FieldRegistry
  private definitions = new Map<FieldType, FieldDefinition>()

  // Private constructor - registers all field definitions on initialization
  private constructor() {
    this.registerAll()
  }

  // Register all field definitions
  private registerAll() {
    this.register(textFieldDefinition as FieldDefinition)
    this.register(numberFieldDefinition as FieldDefinition)
    this.register(textareaFieldDefinition as FieldDefinition)
    this.register(singleSelectFieldDefinition as FieldDefinition)
    this.register(dateFieldDefinition as FieldDefinition)
    this.register(multiSelectFieldDefinition as FieldDefinition)
    this.register(sectionHeaderFieldDefinition as FieldDefinition)
    this.register(fileUploadFieldDefinition as FieldDefinition)
    this.register(calculationFieldDefinition as FieldDefinition)
  }

  // Get singleton instance
  public static getInstance(): FieldRegistry {
    if (!FieldRegistry.instance) {
      FieldRegistry.instance = new FieldRegistry()
    }
    return FieldRegistry.instance
  }

  private register(definition: FieldDefinition) {
    this.definitions.set(definition.type, definition)
  }

  get(type: FieldType): FieldDefinition | undefined {
    return this.definitions.get(type)
  }

  getAll(): FieldDefinition[] {
    return Array.from(this.definitions.values())
  }
}

// Export singleton instance
export const fieldRegistry = FieldRegistry.getInstance()
