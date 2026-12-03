import { Salad } from 'lucide-react'
import { useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import { TextField } from '@/components/ui/TextField'
import { useResource } from '@/hooks/useResource'
import { toApiError } from '@/services/apiError'
import { dietService } from '@/services/dietService'
import { toast } from '@/stores/toastStore'
import type { DietCode, DietMeals, DietRow } from '@/types/ipd'
import { todayKey } from '@/utils/date'
import { DIET_CODES, DIET_MEALS } from '@/utils/diet'

interface DietCellsProps {
  row: DietRow
  date: string
}

function DietCells({ row, date }: DietCellsProps) {
  const [meals, setMeals] = useState<DietMeals>(row.diet ?? { breakfast: '-', lunch: '-', dinner: '-' })
  const [saved, setSaved] = useState<DietMeals | null>(row.diet)
  const [pending, setPending] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const dirty = !saved || DIET_MEALS.some(({ key }) => saved[key] !== meals[key])

  const save = async () => {
    setPending(true)
    setFailure(null)
    try {
      setSaved(await dietService.save(row.ipdId, date, meals))
      toast.success(`Diet saved for ${row.patient.name}`)
    } catch (error) {
      setFailure(toApiError(error).message)
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-end gap-2">
        {DIET_MEALS.map(({ key, label }) => (
          <label key={key} className="flex flex-col gap-1 text-sm font-semibold">
            {label}
            <select
              className="select select-sm w-24 border-base-content/60 bg-base-100"
              value={meals[key]}
              disabled={pending}
              aria-label={`${label} for ${row.patient.name}`}
              onChange={(event) => {
                setMeals((current) => ({ ...current, [key]: event.target.value as DietCode }))
                setFailure(null)
              }}
            >
              {DIET_CODES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </label>
        ))}
        <Button
          className="btn-sm"
          onClick={() => void save()}
          loading={pending}
          loadingText="Saving…"
          disabled={!dirty}
          aria-label={`Save diet for ${row.patient.name}`}
        >
          {saved && !dirty ? 'Saved' : 'Save'}
        </Button>
      </div>
      {failure && (
        <p role="alert" className="text-sm font-medium text-error">
          {failure}
        </p>
      )}
    </div>
  )
}

export default function DietPage() {
  const [date, setDate] = useState(todayKey)
  const census = useResource(dietService.census, date)

  const columns: Column<DietRow>[] = [
    {
      key: 'patient',
      header: 'Patient',
      render: (row) => (
        <div>
          <p className="font-semibold text-secondary">{row.patient.name}</p>
          <p className="text-sm">
            IPD {row.yearIpdId} · {row.bed ? `${row.bed.wardName} ${row.bed.bed}` : 'No bed'}
          </p>
        </div>
      ),
    },
    { key: 'diet', header: 'Diet', render: (row) => <DietCells key={`${row.ipdId}-${date}`} row={row} date={date} /> },
  ]

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={Salad}
        title="Diet"
        description="Set the breakfast, lunch and dinner diet of the patients in the wards."
      />
      <Alert kind="info" title="Diet codes">
        Pick “-” for no meal. LD, SLD and PD are the hospital’s own diet codes.
      </Alert>
      <Card>
        <div className="max-w-xs">
          <TextField
            label="Date"
            type="date"
            max={todayKey()}
            value={date}
            onChange={(event) => setDate(event.target.value || todayKey())}
          />
        </div>
      </Card>
      <DataTable
        columns={columns}
        rows={census.data ?? []}
        rowKey={(row) => row.ipdId}
        status={census.status}
        errorMessage={census.error?.message}
        onRetry={census.reload}
        emptyTitle="No patients in the wards"
        emptyDescription="Nobody was admitted on this day. Pick another date."
      />
    </div>
  )
}
