import { TextField } from '@/components/ui/TextField'

interface DateRangeFieldsProps {
  from: string
  to: string
  error: string | null
  onChange: (range: { from: string; to: string }) => void
}

export function DateRangeFields({ from, to, error, onChange }: DateRangeFieldsProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <TextField
        label="From"
        type="date"
        value={from}
        onChange={(event) => onChange({ from: event.target.value, to })}
        error={error ?? undefined}
      />
      <TextField label="To" type="date" value={to} onChange={(event) => onChange({ from, to: event.target.value })} />
    </div>
  )
}
