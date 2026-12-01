import { chargeCategorySchema } from '@/schemas/setup'
import { chargeCategoriesService } from '@/services/chargeCategoriesService'
import type { ChargeCategory } from '@/types/setup'
import { SetupList, type SetupFormConfig } from './SetupList'

const FORM: SetupFormConfig<ChargeCategory> = {
  fields: [
    {
      name: 'name',
      label: 'Category name',
      maxLength: 40,
      hint: 'The short code is made from the name when the category is added and never changes.',
    },
  ],
  schema: chargeCategorySchema,
  activeLabel: 'Active (inactive categories cannot be chosen when adding charges)',
  initialValues: (row) => ({ name: row?.name ?? '' }),
  save: (values, isActive, row) => {
    const payload = { name: String(values.name) }
    return row
      ? chargeCategoriesService.update(row.id, { ...payload, isActive })
      : chargeCategoriesService.create(payload)
  },
}

const COLUMNS = [
  {
    key: 'name',
    header: 'Category',
    sortKey: 'name',
    render: (row: ChargeCategory) => <span className="font-semibold text-secondary">{row.name}</span>,
  },
  {
    key: 'slug',
    header: 'Short code',
    mobileHidden: true,
    render: (row: ChargeCategory) => <span className="badge badge-outline font-semibold">{row.slug}</span>,
  },
]

export function ChargeCategoriesPanel() {
  return (
    <SetupList<ChargeCategory>
      noun="charge category"
      nounPlural="Charge categories"
      searchPlaceholder="Category name"
      columns={COLUMNS}
      fetcher={chargeCategoriesService.listManage}
      defaultSort="name"
      rowLabel={(row) => row.name}
      form={FORM}
    />
  )
}
