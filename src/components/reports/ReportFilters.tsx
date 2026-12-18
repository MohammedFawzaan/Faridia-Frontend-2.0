import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'

const CONTROL =
  'h-9 w-full rounded border border-gray-500 bg-white px-2 text-sm text-black focus:border-black focus:outline-none'

interface FieldProps {
  label: string
  error?: string
  hint?: string
  wide?: boolean
}

function Field({ id, label, error, hint, wide, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className={`flex w-full flex-col gap-1 ${wide ? 'sm:w-72' : 'sm:w-48'}`}>
      <label htmlFor={id} className="text-sm font-semibold text-black">
        {label}
      </label>
      {children}
      {(error || hint) && (
        <p role={error ? 'alert' : undefined} className={`text-sm ${error ? 'font-medium text-error' : 'text-black'}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  )
}

export function FilterBar({ children }: { children: ReactNode }) {
  return <div className="no-print flex flex-wrap items-start gap-3 bg-white pb-1">{children}</div>
}

export function FilterInput({
  label,
  error,
  hint,
  wide,
  ...rest
}: FieldProps & Omit<InputHTMLAttributes<HTMLInputElement>, 'id'>) {
  const id = useId()
  return (
    <Field id={id} label={label} error={error} hint={hint} wide={wide}>
      <input id={id} className={CONTROL} aria-invalid={Boolean(error)} {...rest} />
    </Field>
  )
}

interface FilterSelectProps extends FieldProps, Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  options: { value: string; label: string }[]
  placeholder?: string
}

export function FilterSelect({ label, error, hint, wide, options, placeholder, ...rest }: FilterSelectProps) {
  const id = useId()
  return (
    <Field id={id} label={label} error={error} hint={hint} wide={wide}>
      <select id={id} className={CONTROL} {...rest}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  )
}

interface FilterDateRangeProps {
  from: string
  to: string
  error: string | null
  onChange: (range: { from: string; to: string }) => void
}

export function FilterDateRange({ from, to, error, onChange }: FilterDateRangeProps) {
  return (
    <>
      <FilterInput
        label="From"
        type="date"
        value={from}
        error={error ?? undefined}
        onChange={(event) => onChange({ from: event.target.value, to })}
      />
      <FilterInput label="To" type="date" value={to} onChange={(event) => onChange({ from, to: event.target.value })} />
    </>
  )
}
