import { useMemo } from 'react'
import { Field } from '@/shared/types'
import { ConditionalEngine } from './ConditionalEngine'

export function useConditionalEngine(
  fields: Field[],
  formValues: Record<string, unknown>
) {
  const engine = useMemo(() => new ConditionalEngine(fields), [fields])

  return useMemo(
    () => engine.evaluate(formValues),
    [engine, formValues]
  )
}
