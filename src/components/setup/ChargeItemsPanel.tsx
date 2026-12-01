import { useMemo } from 'react'
import { ErrorState } from '@/components/ui/StateMessage'
import { useResource } from '@/hooks/useResource'
import { chargeItemSchema } from '@/schemas/setup'
import { chargeCategoriesService } from '@/services/chargeCategoriesService'
import { chargeItemsService } from '@/services/chargeItemsService'
import type { ChargeItem } from '@/types/setup'
import { formatMoney } from '@/utils/money'
import { SetupList, type SetupFilter, type SetupFormConfig } from './SetupList'

const COLUMNS = [
  {
    key: 'name',
    header: 'Charge item',
    sortKey: 'name',
    render: (row: ChargeItem) => (
      <div>
        <p className="font-semibold text-secondary">{row.name}</p>
        <p className="text-sm sm:hidden">{row.categoryName}</p>
      </div>
    ),
  },
  {
    key: 'category',
    header: 'Category',
    sortKey: 'category',
    mobileHidden: true,
    render: (row: ChargeItem) => row.categoryName,
  },
  { key: 'amount', header: 'Amount', sortKey: 'amount', render: (row: ChargeItem) => formatMoney(row.amount) },
]

export function ChargeItemsPanel() {
  const categories = useResource(chargeCategoriesService.list, undefined)

  const categoryOptions = useMemo(
    () => (categories.data ?? []).map((category) => ({ value: String(category.id), label: category.name })),
    [categories.data],
  )
  const filters = useMemo<SetupFilter[]>(
    () => [{ name: 'categoryId', label: 'Category', placeholder: 'All categories', options: categoryOptions }],
    [categoryOptions],
  )
  const form = useMemo<SetupFormConfig<ChargeItem>>(
    () => ({
      fields: [
        {
          name: 'categoryId',
          label: 'Category',
          type: 'select',
          placeholder: 'Choose a category',
          options: categoryOptions,
        },
        { name: 'name', label: 'Charge item name', maxLength: 100 },
        { name: 'amount', label: 'Amount (₹)', type: 'number' },
      ],
      schema: chargeItemSchema,
      activeLabel: 'Active (inactive items cannot be added as charges)',
      initialValues: (row) => ({
        categoryId: row ? String(row.categoryId) : '',
        name: row?.name ?? '',
        amount: row ? String(Number(row.amount)) : '',
      }),
      save: (values, isActive, row) => {
        const payload = {
          categoryId: Number(values.categoryId),
          name: String(values.name),
          amount: Number(values.amount),
        }
        return row ? chargeItemsService.update(row.id, { ...payload, isActive }) : chargeItemsService.create(payload)
      },
    }),
    [categoryOptions],
  )

  if (categories.status === 'error') {
    return (
      <ErrorState
        description={categories.error?.message ?? 'The charge categories could not be loaded.'}
        onRetry={categories.reload}
      />
    )
  }

  return (
    <SetupList<ChargeItem>
      noun="charge item"
      nounPlural="Charge items"
      searchPlaceholder="Charge item name"
      columns={COLUMNS}
      fetcher={chargeItemsService.listManage}
      defaultSort="name"
      rowLabel={(row) => row.name}
      form={form}
      filters={filters}
      addDisabled={categories.status !== 'success'}
    />
  )
}
