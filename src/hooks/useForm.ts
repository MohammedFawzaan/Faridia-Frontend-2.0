import { useState, type ChangeEvent } from 'react'
import type { ZodType } from 'zod'
import type { FieldErrors } from '@/types/api'
import { validate } from '@/utils/forms'

type Values = Record<string, string>
type FieldEvent = ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>

export const useForm = <V extends Values, S>(initial: V, schema: ZodType<S> | ((values: V) => ZodType<S>)) => {
  const [values, setValues] = useState<V>(initial)
  const [errors, setErrors] = useState<FieldErrors>({})

  const change = (name: keyof V & string, value: string) => {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => {
      if (!(name in current)) return current
      const next = { ...current }
      delete next[name]
      return next
    })
  }

  const bind = (name: keyof V & string) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event: FieldEvent) => change(name, event.target.value),
  })

  const check = (): S | null => {
    const resolved = typeof schema === 'function' ? schema(values) : schema
    const result = validate(resolved, values)
    if (result.ok) return result.values
    setErrors(result.errors)
    return null
  }

  return { values, errors, bind, change, setErrors, check }
}
