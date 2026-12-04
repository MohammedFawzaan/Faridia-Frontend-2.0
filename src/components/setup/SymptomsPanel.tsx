import { symptomSchema } from '@/schemas/setup'
import { symptomsService } from '@/services/symptomsService'
import type { SymptomAdmin } from '@/types/setup'
import { SetupList, type SetupFormConfig } from './SetupList'

const FORM: SetupFormConfig<SymptomAdmin> = {
  fields: [{ name: 'name', label: 'Symptom', maxLength: 255 }],
  schema: symptomSchema,
  initialValues: (row) => ({ name: row?.name ?? '' }),
  save: (values, _isActive, row) => {
    const payload = { name: String(values.name) }
    return row ? symptomsService.update(row.id, payload) : symptomsService.create(payload)
  },
}

const COLUMNS = [
  {
    key: 'name',
    header: 'Symptom',
    sortKey: 'name',
    render: (row: SymptomAdmin) => <span className="font-semibold text-secondary">{row.name}</span>,
  },
]

export function SymptomsPanel() {
  return (
    <SetupList<SymptomAdmin>
      noun="symptom"
      nounPlural="Symptoms"
      searchPlaceholder="Symptom"
      columns={COLUMNS}
      fetcher={symptomsService.listManage}
      defaultSort="name"
      rowLabel={(row) => row.name}
      form={FORM}
      remove={(row) => symptomsService.remove(row.id)}
    />
  )
}
