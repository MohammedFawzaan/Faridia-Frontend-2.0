import { Salad } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { FormModal } from '@/components/ui/FormModal'
import { Section } from '@/components/ui/Section'
import { SelectField } from '@/components/ui/SelectField'
import { TextField } from '@/components/ui/TextField'
import { useResource } from '@/hooks/useResource'
import { dietService } from '@/services/dietService'
import { toast } from '@/stores/toastStore'
import type { Admission } from '@/types/admission'
import type { UserRole } from '@/types/auth'
import type { DietCode, DietDay, DietMeals } from '@/types/ipd'
import { dateKey, formatShortDate, todayKey } from '@/utils/date'
import { DIET_CODES, DIET_MEALS } from '@/utils/diet'
import { DIET_ROLES } from '@/utils/roles'

interface DietModalProps {
  admission: Admission
  latest: DietDay | undefined
  onSaved: () => void
  onClose: () => void
}

function DietModal({ admission, latest, onSaved, onClose }: DietModalProps) {
  const [date, setDate] = useState(todayKey)
  const [meals, setMeals] = useState<DietMeals>({
    breakfast: latest?.breakfast ?? '-',
    lunch: latest?.lunch ?? '-',
    dinner: latest?.dinner ?? '-',
  })

  return (
    <FormModal
      title="Change diet"
      submitLabel="Save diet"
      pendingLabel="Saving…"
      onClose={onClose}
      onSubmit={async () => {
        await dietService.save(admission.id, date, meals)
        onSaved()
      }}
    >
      <TextField
        label="Date"
        type="date"
        min={dateKey(admission.createdAt)}
        max={todayKey()}
        value={date}
        onChange={(event) => setDate(event.target.value || todayKey())}
        required
      />
      <div className="grid gap-4 sm:grid-cols-3">
        {DIET_MEALS.map(({ key, label }) => (
          <SelectField
            key={key}
            label={label}
            options={DIET_CODES.map((code) => ({ value: code, label: code }))}
            value={meals[key]}
            onChange={(event) => setMeals((current) => ({ ...current, [key]: event.target.value as DietCode }))}
          />
        ))}
      </div>
    </FormModal>
  )
}

interface DietTabProps {
  admission: Admission
  role: UserRole
}

export function DietTab({ admission, role }: DietTabProps) {
  const days = useResource(dietService.listForAdmission, admission.id)
  const [changing, setChanging] = useState(false)
  const canChange = DIET_ROLES.includes(role) && admission.status === 'ADMITTED'

  const columns: Column<DietDay>[] = [
    {
      key: 'date',
      header: 'Date',
      render: (row) => <span className="font-semibold">{formatShortDate(row.date)}</span>,
    },
    ...DIET_MEALS.map(({ key, label }) => ({ key, header: label, render: (row: DietDay) => row[key] })),
    { key: 'by', header: 'Set by', mobileHidden: true, render: (row) => row.createdByName },
  ]

  return (
    <Section
      title="Diet"
      description="The diet set for this patient each day. LD, SLD and PD are the hospital’s own diet codes."
    >
      {canChange && (
        <div>
          <Button onClick={() => setChanging(true)}>
            <Salad className="size-5" aria-hidden="true" />
            Change diet
          </Button>
        </div>
      )}
      <DataTable
        columns={columns}
        rows={days.data ?? []}
        rowKey={(row) => row.id}
        status={days.status}
        errorMessage={days.error?.message}
        onRetry={days.reload}
        emptyTitle="No diet set yet"
        emptyDescription="The dietician sets the diet day by day and it appears here."
      />
      {changing && (
        <DietModal
          admission={admission}
          latest={days.data?.[0]}
          onClose={() => setChanging(false)}
          onSaved={() => {
            setChanging(false)
            toast.success('The diet was saved')
            days.reload()
          }}
        />
      )}
    </Section>
  )
}
