import { medicineSchema } from '@/schemas/setup'
import { medicinesService } from '@/services/medicinesService'
import type { MedicineAdmin } from '@/types/setup'
import { SetupList, type SetupFilter, type SetupFormConfig } from './SetupList'

const FILTERS: SetupFilter[] = [
  {
    name: 'isFree',
    label: 'Charge',
    placeholder: 'All',
    options: [
      { value: 'true', label: 'Free' },
      { value: 'false', label: 'Paid' },
    ],
  },
]

const FORM: SetupFormConfig<MedicineAdmin> = {
  fields: [
    { name: 'name', label: 'Medicine name', maxLength: 255 },
    { name: 'isFree', label: 'Free medicine (given to the patient without charge)', type: 'checkbox' },
  ],
  schema: medicineSchema,
  initialValues: (row) => ({ name: row?.name ?? '', isFree: row?.isFree ?? false }),
  save: (values, _isActive, row) => {
    const payload = { name: String(values.name), isFree: values.isFree === true }
    return row ? medicinesService.update(row.id, payload) : medicinesService.create(payload)
  },
}

const COLUMNS = [
  {
    key: 'name',
    header: 'Medicine',
    sortKey: 'name',
    render: (row: MedicineAdmin) => <span className="font-semibold text-secondary">{row.name}</span>,
  },
  {
    key: 'isFree',
    header: 'Charge',
    render: (row: MedicineAdmin) => (
      <span className={`badge font-semibold ${row.isFree ? 'badge-accent' : 'badge-outline'}`}>
        {row.isFree ? 'Free' : 'Paid'}
      </span>
    ),
  },
]

export function MedicinesPanel() {
  return (
    <SetupList<MedicineAdmin>
      noun="medicine"
      nounPlural="Medicines"
      searchPlaceholder="Medicine name"
      columns={COLUMNS}
      fetcher={medicinesService.listManage}
      defaultSort="name"
      rowLabel={(row) => row.name}
      form={FORM}
      filters={FILTERS}
      remove={(row) => medicinesService.remove(row.id)}
    />
  )
}
