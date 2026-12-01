import { useState, type ChangeEvent, type FormEvent } from 'react'
import type { ZodType } from 'zod'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { CheckboxField } from '@/components/ui/CheckboxField'
import { Modal } from '@/components/ui/Modal'
import { SelectField, type SelectOption } from '@/components/ui/SelectField'
import { TextField } from '@/components/ui/TextField'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { toApiError, type ApiError } from '@/services/apiError'
import type { FieldErrors } from '@/types/api'
import type { SetupValues } from '@/types/setup'
import { validate } from '@/utils/forms'

export interface SetupField {
  name: string
  label: string
  type?: 'text' | 'number' | 'select' | 'checkbox'
  options?: SelectOption[]
  placeholder?: string
  hint?: string
  maxLength?: number
  lockOnEdit?: boolean
}

interface SetupFormModalProps<T> {
  title: string
  noun: string
  fields: SetupField[]
  schema: ZodType<SetupValues>
  initialValues: SetupValues
  editing: boolean
  initialActive: boolean
  activeLabel: string
  onSave: (values: SetupValues, isActive: boolean) => Promise<T>
  onSaved: (saved: T) => void
  onClose: () => void
}

export function SetupFormModal<T>({
  title,
  noun,
  fields,
  schema,
  initialValues,
  editing,
  initialActive,
  activeLabel,
  onSave,
  onSaved,
  onClose,
}: SetupFormModalProps<T>) {
  const online = useOnlineStatus()
  const [values, setValues] = useState<SetupValues>(initialValues)
  const [isActive, setIsActive] = useState(initialActive)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [failure, setFailure] = useState<ApiError | null>(null)
  const [pending, setPending] = useState(false)

  const handleChange = (field: SetupField) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const value = field.type === 'checkbox' ? (event.target as HTMLInputElement).checked : event.target.value
    setValues((current) => ({ ...current, [field.name]: value }))
    setErrors((current) => {
      const next = { ...current }
      delete next[field.name]
      return next
    })
    setFailure(null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const result = validate(schema, values)
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    setPending(true)
    try {
      onSaved(await onSave(result.values, isActive))
    } catch (error) {
      const apiError = toApiError(error)
      setErrors(apiError.fieldErrors)
      setFailure(Object.keys(apiError.fieldErrors).length ? null : apiError)
      setPending(false)
    }
  }

  return (
    <Modal title={title} onClose={onClose} busy={pending}>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        {failure && (
          <Alert kind="error" title={`Could not save the ${noun}`}>
            {failure.message}
          </Alert>
        )}
        {fields.map((field, index) => {
          const disabled = pending || (editing && field.lockOnEdit === true)
          if (field.type === 'select') {
            return (
              <SelectField
                key={field.name}
                label={field.label}
                name={field.name}
                placeholder={field.placeholder}
                options={field.options ?? []}
                value={String(values[field.name] ?? '')}
                onChange={handleChange(field)}
                error={errors[field.name]}
                disabled={disabled}
                required
              />
            )
          }
          if (field.type === 'checkbox') {
            return (
              <CheckboxField
                key={field.name}
                label={field.label}
                checked={values[field.name] === true}
                onChange={handleChange(field)}
                disabled={disabled}
              />
            )
          }
          const numeric = field.type === 'number'
          return (
            <TextField
              key={field.name}
              label={field.label}
              name={field.name}
              type={numeric ? 'number' : 'text'}
              inputMode={numeric ? 'decimal' : undefined}
              min={numeric ? 0 : undefined}
              step={numeric ? '0.01' : undefined}
              placeholder={field.placeholder}
              maxLength={field.maxLength}
              hint={field.hint}
              value={String(values[field.name] ?? '')}
              onChange={handleChange(field)}
              error={errors[field.name]}
              disabled={disabled}
              required
              autoFocus={index === 0}
            />
          )
        })}
        {editing && (
          <CheckboxField
            label={activeLabel}
            checked={isActive}
            onChange={(event) => setIsActive(event.target.checked)}
            disabled={pending}
          />
        )}
        {!online && <p className="text-sm font-medium text-error">You are offline. Connect to the internet to save.</p>}
        <div className="modal-action mt-0">
          <Button variant="ghost" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" loading={pending} loadingText="Saving…" disabled={!online}>
            {editing ? 'Save changes' : `Add ${noun}`}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
