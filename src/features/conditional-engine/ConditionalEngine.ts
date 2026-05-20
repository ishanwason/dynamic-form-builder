import { Field, Condition } from '@/shared/types'
import { fieldRegistry } from '@/features/fields/registry'

export type ConditionalState = {
  visibility: Map<string, boolean>
  required: Map<string, boolean>
}

export class ConditionalEngine {
  private fields: Field[]
  private dependencyGraph: Map<string, Set<string>>
  private sortedFieldIds: string[]

  constructor(fields: Field[]) {
    this.fields = fields
    this.dependencyGraph = this.buildDependencyGraph(fields)
    this.sortedFieldIds = this.topologicalSort(fields)
  }

  private buildDependencyGraph(fields: Field[]): Map<string, Set<string>> {
    const graph = new Map<string, Set<string>>()

    fields.forEach((field) => {
      field.conditions.forEach((condition) => {
        if (!graph.has(condition.targetFieldId)) {
          graph.set(condition.targetFieldId, new Set())
        }
        graph.get(condition.targetFieldId)!.add(field.id)
      })
    })

    return graph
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
      const field = this.fields.find((f) => f.id === fieldId)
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
        const conditionMet = this.evaluateCondition(
          condition,
          targetValue,
          condition.targetFieldId
        )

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
    const targetField = this.fields.find((f) => f.id === targetFieldId)
    if (!targetField) return false

    const definition = fieldRegistry.get(targetField.type)
    if (!definition) return false

    return definition.evaluateCondition(
      targetValue,
      condition.operator,
      condition.value
    )
  }
}
