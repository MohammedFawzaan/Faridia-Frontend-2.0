import { paymentMethodSchema } from '@/schemas/setup'
import { paymentMethodsService } from '@/services/paymentMethodsService'
import type { PaymentMethodAdmin } from '@/types/setup'
import { SetupList, type SetupFormConfig } from './SetupList'

const FORM: SetupFormConfig<PaymentMethodAdmin> = {
  fields: [{ name: 'name', label: 'Payment method', maxLength: 30, placeholder: 'Cash, UPI, Card…' }],
  schema: paymentMethodSchema,
  activeLabel: 'Active (inactive methods cannot be chosen for new payments)',
  initialValues: (row) => ({ name: row?.name ?? '' }),
  save: (values, isActive, row) => {
    const payload = { name: String(values.name) }
    return row ? paymentMethodsService.update(row.id, { ...payload, isActive }) : paymentMethodsService.create(payload)
  },
}

const COLUMNS = [
  {
    key: 'name',
    header: 'Payment method',
    sortKey: 'name',
    render: (row: PaymentMethodAdmin) => <span className="font-semibold text-secondary">{row.name}</span>,
  },
]

export function PaymentMethodsPanel() {
  return (
    <SetupList<PaymentMethodAdmin>
      noun="payment method"
      nounPlural="Payment methods"
      searchPlaceholder="Payment method"
      columns={COLUMNS}
      fetcher={paymentMethodsService.listManage}
      defaultSort="name"
      rowLabel={(row) => row.name}
      form={FORM}
    />
  )
}
