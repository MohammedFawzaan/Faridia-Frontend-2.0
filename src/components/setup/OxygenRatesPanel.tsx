import { oxygenRateSchema } from '@/schemas/setup'
import { oxygenRatesService } from '@/services/oxygenRatesService'
import type { OxygenRate } from '@/types/setup'
import { formatMoney } from '@/utils/money'
import { SetupList, type SetupFormConfig } from './SetupList'

const FORM: SetupFormConfig<OxygenRate> = {
  fields: [
    {
      name: 'label',
      label: 'Name',
      maxLength: 100,
      placeholder: 'Oxygen (<3lph) - 1 Hour',
      hint: 'Shown when oxygen is added to a patient.',
    },
    { name: 'price', label: 'Price (₹)', type: 'number' },
  ],
  schema: oxygenRateSchema,
  activeLabel: 'Active (inactive rates cannot be added to patients)',
  initialValues: (row) => ({ label: row?.label ?? '', price: row ? String(Number(row.price)) : '' }),
  save: (values, isActive, row) => {
    const payload = { label: String(values.label), price: Number(values.price) }
    return row ? oxygenRatesService.update(row.id, { ...payload, isActive }) : oxygenRatesService.create(payload)
  },
}

const COLUMNS = [
  {
    key: 'label',
    header: 'Name',
    sortKey: 'label',
    render: (row: OxygenRate) => <span className="font-semibold text-secondary">{row.label}</span>,
  },
  { key: 'price', header: 'Price', sortKey: 'price', render: (row: OxygenRate) => formatMoney(row.price) },
]

export function OxygenRatesPanel() {
  return (
    <SetupList<OxygenRate>
      noun="oxygen rate"
      nounPlural="Oxygen rates"
      searchPlaceholder="Rate name"
      columns={COLUMNS}
      fetcher={oxygenRatesService.listManage}
      defaultSort="label"
      rowLabel={(row) => row.label}
      form={FORM}
    />
  )
}
