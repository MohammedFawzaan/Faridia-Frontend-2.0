import { procedureSchema } from '@/schemas/setup'
import { proceduresService } from '@/services/proceduresService'
import type { Procedure } from '@/types/setup'
import { formatMoney } from '@/utils/money'
import { SetupList, type SetupFilter, type SetupFormConfig } from './SetupList'

const BILLING_UNITS = [
  { value: 'per kind', label: 'Per kind' },
  { value: 'per day', label: 'Per day' },
  { value: 'per hour', label: 'Per hour' },
  { value: 'per visit', label: 'Per visit' },
  { value: 'unit', label: 'Per unit' },
]

const VISIBILITY = [
  { value: 'all', label: 'Everyone' },
  { value: 'receptionist', label: 'Receptionist' },
  { value: 'nurse', label: 'Nurse' },
]

const labelOf = (options: { value: string; label: string }[], value: string) =>
  options.find((option) => option.value === value)?.label ?? value

const FILTERS: SetupFilter[] = [
  { name: 'billingUnit', label: 'Fee counted', placeholder: 'All', options: BILLING_UNITS },
  { name: 'visibleTo', label: 'Added by', placeholder: 'All', options: VISIBILITY },
]

const FORM: SetupFormConfig<Procedure> = {
  fields: [
    { name: 'name', label: 'Procedure name', maxLength: 70 },
    { name: 'fee', label: 'Fee (₹)', type: 'number' },
    { name: 'billingUnit', label: 'Fee counted', type: 'select', placeholder: 'Choose', options: BILLING_UNITS },
    {
      name: 'visibleTo',
      label: 'Who can add it to a patient',
      type: 'select',
      placeholder: 'Choose',
      options: VISIBILITY,
    },
  ],
  schema: procedureSchema,
  activeLabel: 'Active (inactive procedures cannot be added to patients)',
  initialValues: (row) => ({
    name: row?.name ?? '',
    fee: row ? String(Number(row.fee)) : '',
    billingUnit: row?.billingUnit ?? '',
    visibleTo: row?.visibleTo ?? '',
  }),
  save: (values, isActive, row) => {
    const payload = {
      name: String(values.name),
      fee: Number(values.fee),
      billingUnit: String(values.billingUnit),
      visibleTo: String(values.visibleTo),
    }
    return row ? proceduresService.update(row.id, { ...payload, isActive }) : proceduresService.create(payload)
  },
}

const COLUMNS = [
  {
    key: 'name',
    header: 'Procedure',
    sortKey: 'name',
    render: (row: Procedure) => (
      <div>
        <p className="font-semibold text-secondary">{row.name}</p>
        <p className="text-sm sm:hidden">
          {labelOf(BILLING_UNITS, row.billingUnit)} · {labelOf(VISIBILITY, row.visibleTo)}
        </p>
      </div>
    ),
  },
  { key: 'fee', header: 'Fee', sortKey: 'fee', render: (row: Procedure) => formatMoney(row.fee) },
  {
    key: 'billingUnit',
    header: 'Fee counted',
    mobileHidden: true,
    render: (row: Procedure) => labelOf(BILLING_UNITS, row.billingUnit),
  },
  {
    key: 'visibleTo',
    header: 'Added by',
    mobileHidden: true,
    render: (row: Procedure) => labelOf(VISIBILITY, row.visibleTo),
  },
]

export function ProceduresPanel() {
  return (
    <SetupList<Procedure>
      noun="procedure"
      nounPlural="Procedures"
      searchPlaceholder="Procedure name"
      columns={COLUMNS}
      fetcher={proceduresService.listManage}
      defaultSort="name"
      rowLabel={(row) => row.name}
      form={FORM}
      filters={FILTERS}
    />
  )
}
