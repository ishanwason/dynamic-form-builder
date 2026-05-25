import { fieldRegistry } from '@/features/fields/registry'
import { Condition, Field } from '@/shared/types'

export type ConditionalState = {
  visibility: Map<string, boolean>
  required: Map<string, boolean>
}

export class ConditionalEngine {
  private fieldMap: Map<string, Field>
  private sortedFieldIds: string[]

  constructor(fields: Field[]) {
    this.fieldMap = new Map(fields.map((f) => [f.id, f]))
    this.sortedFieldIds = this.topologicalSort(fields)
  }

  private topologicalSort(fields: Field[]): string[] {
    const inDegree = new Map<string, number>()
    const adjList = new Map<string, string[]>()

    // Initialize
    fields.forEach((field) => {
      inDegree.set(field.id, 0)
      adjList.set(field.id, [])
    })

    // Build adjacency list and in-degrees
    fields.forEach((field) => {
      field.conditions.forEach((condition) => {
        const target = condition.targetFieldId
        const dependent = field.id

        if (adjList.has(target)) {
          adjList.get(target)!.push(dependent)
        }

        inDegree.set(dependent, (inDegree.get(dependent) || 0) + 1)
      })
    })

    // Kahn's algorithm
    const queue: string[] = []
    inDegree.forEach((degree, fieldId) => {
      if (degree === 0) {
        queue.push(fieldId)
      }
    })

    const sorted: string[] = []

    while (queue.length > 0) {
      const fieldId = queue.shift()!
      sorted.push(fieldId)

      const neighbors = adjList.get(fieldId) || []
      neighbors.forEach((neighbor) => {
        const newDegree = (inDegree.get(neighbor) || 0) - 1
        inDegree.set(neighbor, newDegree)

        if (newDegree === 0) {
          queue.push(neighbor)
        }
      })
    }

    // Detect cycles
    if (sorted.length !== fields.length) {
      console.warn('Circular dependency detected in conditional logic')
      return fields.map((f) => f.id)
    }

    return sorted
  }

  evaluate(formValues: Record<string, unknown>): ConditionalState {
    const visibility = new Map<string, boolean>()
    const required = new Map<string, boolean>()

    // Evaluate in topological order
    this.sortedFieldIds.forEach((fieldId) => {
      const field = this.fieldMap.get(fieldId)
      if (!field) return
      let isVisible = field.defaultVisible !== undefined ? field.defaultVisible : true
      let isRequired = 'required' in field.config ? field.config.required : false

      // Apply conditions
      field.conditions.forEach((condition) => {
        const targetValue = formValues[condition.targetFieldId]
        // Use already-computed visibility from topological sort
        const targetIsVisible = visibility.get(condition.targetFieldId) ?? true

        // If target is hidden, condition doesn't apply
        if (!targetIsVisible) return

        // Evaluate condition
        const conditionMet = this.evaluateCondition(condition, targetValue, condition.targetFieldId)

        if (conditionMet) {
          if (condition.effect === 'show') isVisible = true
          if (condition.effect === 'hide') isVisible = false
          if (condition.effect === 'require') isRequired = true
          if (condition.effect === 'unrequire') isRequired = false
        }
      })

      // CRITICAL: Hidden fields can NEVER be required
      if (!isVisible) {
        isRequired = false
      }

      visibility.set(field.id, isVisible)
      required.set(field.id, isRequired)
    })

    return { visibility, required }
  }

  private evaluateCondition(
    condition: Condition,
    targetValue: unknown,
    targetFieldId: string
  ): boolean {
    const targetField = this.fieldMap.get(targetFieldId)
    if (!targetField) return false

    const definition = fieldRegistry.get(targetField.type)
    if (!definition) return false

    return definition.evaluateCondition(targetValue, condition.operator, condition.value)
  }
}
